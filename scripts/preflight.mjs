// Runs in the new image without publishing a port or writing real account data.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { createGameServer } from "../server/http.mjs";

const testFile = join(
  process.env.AOAO_DATA || ".local",
  "probe-" + randomUUID() + ".sqlite",
);
const db = new DatabaseSync(testFile);
try {
  db.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE probe (ok int); INSERT INTO probe VALUES(1)",
  );
  assert.equal(db.prepare("SELECT ok FROM probe").get().ok, 1);
} finally {
  db.close();
  rmSync(testFile);
}
const server = createGameServer({ dev: true });
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const url = "http://127.0.0.1:" + server.address().port;
  for (const p of [
    "/",
    "/style.css",
    "/src/app.js",
    "/src/cloud.js",
    "/src/moon-fair/index.js",
    "/assets/audio/manifest.json",
  ]) {
    assert.equal((await fetch(url + p, { method: "HEAD" })).status, 200, p);
  }
  const edge = { headers: { "X-Aoao-Edge": "1" } };
  assert.equal(
    (await fetch(url + "/api/session", edge).then((r) => r.json())).lan,
    false,
  );
  assert.equal((await fetch(url + "/api/save", edge)).status, 401);
  assert.equal((await fetch(url + "/parent/room.js", edge)).status, 404);
  assert.equal((await fetch(url + "/manage/users", edge)).status, 404);
  console.log("PREFLIGHT OK: SQLite WAL, game assets, session, private routes");
} finally {
  server.close();
}
