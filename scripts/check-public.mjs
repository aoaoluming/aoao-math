// Run manually after a NAS or Cloudflare deployment. No credentials, no writes.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const site = "https://aoao-nas.pages.dev";
const local = (path) => readFile(new URL("../" + path, import.meta.url));
const normalize = (text) => text.replaceAll("\r\n", "\n");

async function get(path, status, headers = {}) {
  const response = await fetch(site + path, {
    headers,
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  console.log("GET", path, response.status);
  assert.equal(response.status, status, path + " unexpected status");
  if (status !== 404)
    assert.equal(response.headers.get("x-game-origin"), "nas", path);
  if (path.startsWith("/api/"))
    assert.match(response.headers.get("cache-control") || "", /\bno-store\b/);
  return response;
}

// A working home page alone does not prove the gateway allows player sessions.
const session = await (await get("/api/session", 200)).json();
assert.equal(
  session.lan,
  false,
  "Public requests must never be treated as LAN",
);
assert.ok(session.user === null, "Anonymous client unexpectedly signed in");
for (const path of ["/api/save", "/api/revision"])
  await (await get(path, 401)).body?.cancel();
for (const path of ["/parent/room.js", "/manage/users"])
  await (await get(path, 404)).body?.cancel();

for (const file of [
  "index.html",
  "src/app.js",
  "src/cloud.js",
  "src/account-ui.js",
  "style.css",
]) {
  const response = await get(file === "index.html" ? "/" : "/" + file, 200);
  const text = await response.text();
  assert.ok(
    normalize(text) === normalize((await local(file)).toString("utf8")),
    file + " differs from this checkout",
  );
}
const manifest = JSON.parse(await local("assets/audio/manifest.json"));
const clip = Object.values(manifest)[0];
assert.match(clip, /^[a-zA-Z0-9_-]+\.mp3$/);
const audio = await get("/assets/audio/" + clip, 206, { Range: "bytes=0-15" });
const bytes = Buffer.from(await audio.arrayBuffer());
assert.ok(
  bytes.equals((await local("assets/audio/" + clip)).subarray(0, 16)),
  "Audio range mismatch",
);
console.log("Public gateway OK. No player credentials or progress used.");
