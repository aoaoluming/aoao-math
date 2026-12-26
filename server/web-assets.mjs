import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";

const versioned = /^\/src\/packs\/[a-f0-9]{16}\/[a-z0-9_-]+\.js$/;
const acceptsGzip = (value) =>
  String(value || "")
    .split(",")
    .some((token) => {
      const [name, ...params] = token.trim().toLowerCase().split(";");
      return (
        name.trim() === "gzip" &&
        !params.some((p) => /^\s*q\s*=\s*0(?:\.0*)?\s*$/.test(p))
      );
    });

// This cache receives only public code, CSS and the voice index. Never route
// private profiles, parent resources or range requests through it.
export function publicAssets(build = new Map()) {
  const files = new Map();
  return async (req, res, path, file, mime) => {
    const compiled = build.get(path);
    const info = compiled ? null : await stat(file);
    const stamp = compiled ? "compiled" : info.mtimeMs + ":" + info.size;
    let item = files.get(path);
    if (!item || item.stamp !== stamp) {
      const data = compiled || (await readFile(file));
      const etag =
        'W/"' +
        createHash("sha256").update(data).digest("hex").slice(0, 32) +
        '"';
      item = { data, etag, stamp };
      files.set(path, item);
    }
    res.setHeader("ETag", item.etag);
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader(
      "Cache-Control",
      versioned.test(path) ? "public, max-age=31536000, immutable" : "no-cache",
    );
    const tags =
      req.headers["if-none-match"]?.split(",").map((s) => s.trim()) || [];
    if (tags.includes(item.etag) || tags.includes("*")) {
      res.writeHead(304);
      return res.end();
    }
    let payload = item.data;
    if (payload.length > 512 && acceptsGzip(req.headers["accept-encoding"])) {
      payload = item.gzip ??= gzipSync(item.data, { level: 6 });
      res.setHeader("Content-Encoding", "gzip");
    }
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": payload.length,
    });
    return res.end(req.method === "HEAD" ? undefined : payload);
  };
}
