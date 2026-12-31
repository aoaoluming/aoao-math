import http from "node:http";
import { publicAssets } from "./web-assets.mjs";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, extname } from "node:path";
import { isIPv4 } from "node:net";
import { fail, openAccounts, parentTTL, userTTL } from "./accounts.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const mime = {
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mp3": "audio/mpeg",
};
const publicFiles =
  /^\/(?:index\.html|style\.css|src\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.js|assets\/audio\/(?:manifest\.json|[a-z0-9_-]+\.mp3))$/;
const forwarded =
  /^(?:x-forwarded(?:-.+)?|forwarded|via|x-real-ip|cf-.+|x-aoao-edge)$/;
const loop = (ip) => ip === "127.0.0.1" || ip === "::1";
const normalize = (ip) => ip?.replace(/^::ffff:/, "");
// Only direct connections to the literal LAN address qualify. Proxy headers never grant access.
export function localRequest(req, lanHost) {
  const ip = normalize(req.socket.remoteAddress);
  const host = req.headers.host?.toLowerCase();
  if (!host || Object.keys(req.headers).some((k) => forwarded.test(k)))
    return false;
  if (loop(ip))
    return ["localhost", "127.0.0.1", "[::1]"].some(
      (n) => host === n + ":" + req.socket.localPort,
    );
  if (
    !lanHost ||
    !isIPv4(ip) ||
    !/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(ip)
  )
    return false;
  const [addr, port] = lanHost.split(":");
  return (
    isIPv4(addr) &&
    port &&
    ip.split(".").slice(0, 3).join(".") ===
      addr.split(".").slice(0, 3).join(".") &&
    host === lanHost
  );
}
function json(res, data, status = 200) {
  res.writeHead(status, { "content-type": mime[".json"] });
  res.end(JSON.stringify(data));
}
function cookie(req, name) {
  return (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(name + "="))
    ?.slice(name.length + 1);
}
function setCookie(res, name, value, ttl) {
  res.setHeader(
    "Set-Cookie",
    name +
      "=" +
      value +
      "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
      ttl +
      (name.startsWith("__Host-") ? "; Secure" : ""),
  );
}
async function body(req, max = 4096) {
  if (Number(req.headers["content-length"]) > max)
    fail(413, "存档太大，请先导出备份。");
  let length = 0;
  const chunks = [];
  for await (const chunk of req) {
    length += chunk.length;
    if (length > max) fail(413, "存档太大，请先导出备份。");
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    fail(400, "请求格式错误。");
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    fail(400, "请求格式错误。");
  return data;
}
async function serve(req, res, path, web) {
  const file = join(root, path);
  if (web && !path.endsWith(".mp3"))
    return web(req, res, path, file, mime[extname(file)]);
  const { size } = await stat(file);
  const audio = path.endsWith(".mp3");
  let start = 0,
    end = size - 1,
    status = 200;
  if (audio) res.setHeader("Accept-Ranges", "bytes");
  if (audio && req.headers.range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (parts && (parts[1] || parts[2])) {
      start = parts[1]
        ? Number(parts[1])
        : Math.max(0, size - Number(parts[2]));
      end = parts[1] && parts[2] ? Math.min(end, Number(parts[2])) : end;
    } else start = size;
    if (start > end) {
      res.writeHead(416, { "Content-Range": "bytes */" + size });
      return res.end();
    }
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    status = 206;
  }
  res.writeHead(status, {
    "Content-Type": mime[extname(file)],
    "Content-Length": end - start + 1,
    "Cache-Control": path.startsWith("/parent/")
      ? "private, no-store"
      : audio
        ? "public, max-age=86400"
        : "no-cache",
  });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file, { start, end });
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
// Bound password derivation work and throttle unsuccessful guesses without persisting client IPs.
function limiter() {
  const tries = new Map();
  let active = 0;
  return async (keys, fn) => {
    const now = Date.now();
    for (const [k, v] of tries) if (v.until <= now) tries.delete(k);
    if (
      active >= 3 ||
      tries.size > 4096 ||
      keys.some(([key, limit]) => (tries.get(key)?.n || 0) >= limit)
    )
      fail(429, "尝试次数较多，请稍后再试。");
    active++;
    try {
      return await fn();
    } catch (e) {
      if (e.status === 401 || e.status === 403)
        for (const [key] of keys) {
          const v = tries.get(key) || { n: 0, until: now + 60000 };
          v.n++;
          tries.set(key, v);
        }
      throw e;
    } finally {
      active--;
    }
  };
}

export function createGameServer({
  database = ":memory:",
  setupDigest = "",
  lanHost = "",
  external = "https://aoao-nas.pages.dev",
  dev = false,
  browserAssets,
} = {}) {
  const web = publicAssets(browserAssets);
  const db = openAccounts(database, setupDigest);
  const limited = limiter();
  const server = http.createServer(
    { requestTimeout: 45000, headersTimeout: 12000 },
    async (req, res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Referrer-Policy", "no-referrer");
      res.setHeader("X-Frame-Options", "DENY");
      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; media-src 'self' blob: data:; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      );
      try {
        const path = req.url.split("?")[0];
        const method = req.method;
        if (
          (method === "GET" || method === "HEAD") &&
          (path === "/" || publicFiles.test(path))
        )
          return await serve(
            req,
            res,
            path === "/" ? "/index.html" : path,
            web,
          );
        const lan = localRequest(req, lanHost);
        const edge = req.headers["x-aoao-edge"] === "1";
        const admin =
          path.startsWith("/manage/") || path.startsWith("/parent/");
        if (admin && !lan) return res.writeHead(404).end();
        if (!admin && !path.startsWith("/api/"))
          return res.writeHead(404).end();
        if (!lan && !edge) return res.writeHead(404).end();
        const origin = lan ? "http://" + req.headers.host : external;
        if (req.headers.origin && req.headers.origin !== origin)
          fail(403, "请从游戏原网址访问。");
        if (
          req.headers["sec-fetch-site"] &&
          req.headers["sec-fetch-site"] !== "same-origin"
        )
          fail(403, "请从游戏原网址访问。");
        if (
          method !== "GET" &&
          (req.headers.origin !== origin ||
            req.headers["x-aoao-request"] !== "game" ||
            !/^application\/json(?:;|$)/i.test(
              req.headers["content-type"] || "",
            ))
        )
          fail(403, "请求来源不正确。");
        const playerKey = lan ? "aoao-player" : "__Host-aoao";
        const parentKey = "aoao-parent";
        const token = cookie(req, playerKey);
        const ptoken = cookie(req, parentKey);
        const client = lan
          ? req.socket.remoteAddress
          : req.headers["x-aoao-client"] || "public";
        if (admin) {
          if (path === "/manage/open" && method === "POST") {
            const data = await body(req);
            const localSetup = dev && loop(normalize(req.socket.remoteAddress));
            const t = await limited(
              [
                ["parent:" + client, 6],
                ["parent", 30],
              ],
              () => db.openParent(data, ptoken, localSetup),
            );
            setCookie(res, parentKey, t, parentTTL);
            return json(res, { ttl: parentTTL });
          }
          if (path === "/manage/close" && method === "POST") {
            db.invalidate(ptoken);
            setCookie(res, parentKey, "", 0);
            return json(res, { ok: true });
          }
          if (!db.session(ptoken, true)) fail(401, "请重新进入家长页面。");
          if (path === "/parent/room.js" && method === "GET")
            return await serve(req, res, path);
          if (path === "/manage/users" && ["GET", "POST"].includes(method)) {
            if (method === "POST") {
              const data = await body(req);
              await limited([], () => db.manage(data, ptoken));
            }
            return json(res, { users: db.list() });
          }
          return res.writeHead(404).end();
        }
        if (path === "/api/session" && method === "GET")
          return json(res, {
            user: db.session(token),
            lan,
            ...(lan ? { setup: db.setup(), needsCode: db.needsCode } : {}),
          });
        if (path === "/api/login" && method === "POST") {
          const data = await body(req);
          const name = String(data.name ?? "")
            .trim()
            .normalize("NFKC")
            .toLowerCase()
            .slice(0, 64);
          const t = await limited(
            [
              ["ip:" + client, 18],
              ["name:" + name, 10],
              ["all", 120],
            ],
            () => db.login(data, token),
          );
          setCookie(res, playerKey, t, userTTL);
          return json(res, { user: db.session(t) });
        }
        if (path === "/api/logout" && method === "POST") {
          db.invalidate(token);
          setCookie(res, playerKey, "", 0);
          return json(res, { ok: true });
        }
        if (!["/api/save", "/api/revision", "/api/friends"].includes(path))
          return res.writeHead(404).end();
        const player = db.session(token);
        if (!player) fail(401, "请重新登录，待同步进度仍在本机。");
        if (path === "/api/friends") {
          if (method !== "POST") return res.writeHead(405).end();
          // A gift can include the IDs of all 128 plants, no profile data.
          const data = await body(req, 8192);
          if (db.session(token)?.id !== player.id)
            fail(401, "账号已退出，请重新登录。");
          return json(res, db.visit(player, data));
        }
        if (method === "GET")
          return json(res, db.read(player.id, path === "/api/revision"));
        if (path === "/api/save" && method === "PUT") {
          const data = await body(req, 20 * 1024 * 1024);
          if (db.session(token)?.id !== player.id)
            fail(401, "账号已退出，请重新登录。");
          return json(res, db.save(player.id, data));
        }
        return res.writeHead(405).end();
      } catch (error) {
        if (res.headersSent) return res.destroy();
        if (error.code === "ENOENT") return res.writeHead(404).end();
        json(
          res,
          {
            error: error.status
              ? error.message
              : "游戏服务暂时不可用，请稍后重试。",
          },
          error.status || 500,
        );
      }
    },
  );
  server.on("close", () => db.close());
  return server;
}
