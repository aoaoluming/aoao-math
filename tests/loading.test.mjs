import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { browserBuild } from "../scripts/browser-build.mjs";
import { createGameServer } from "../server/http.mjs";
import { levels as full } from "../src/content.js";
import { levels, levelKind, coverKind } from "../src/level-kind.js";
import { loadBank } from "../src/activity-loaders.js";
import {
  adventureQuestionVariants,
  newAdventure,
  adventureQuestions,
} from "../src/adventure-model.js";

test("menu labels, question content, replay rotation and initial layouts agree for all 250 IDs", async () => {
  assert.equal(levels.length, 250);
  const seen = new Set();
  for (const [index, level] of levels.entries()) {
    const { id } = level;
    assert.equal(full[index].id, id);
    assert(levelKind(id) && coverKind(id));
    seen.add(levelKind(id));
    for (const key of [
      "title",
      "subtitle",
      "topics",
      "chapter",
      "skill",
      "story",
      "color",
      "character",
      "reward",
      "ending",
    ])
      assert.deepEqual(level[key], full[index][key]);
    const bank = await loadBank(id);
    const variants = adventureQuestionVariants(id);
    assert(variants.length);
    assert.deepEqual(bank.adventureQuestionVariants(id), variants);
    assert.deepEqual(bank.newAdventure(id), newAdventure(id));
    assert.deepEqual(
      bank.adventureQuestions(id, variants[0], () => 0.41),
      adventureQuestions(id, variants[0], () => 0.41),
    );
  }
  assert.equal(seen.size, 12);
});

const build = browserBuild();
test("only the menu and its library are initial downloads and all lazy dependencies ship together", async () => {
  const assets = await build;
  const html = assets.get("/index.html").toString();
  const links = [
    ...html.matchAll(
      /(?:src|href)="\.(\/src\/packs\/[a-f0-9]{16}\/[\w-]+\.js)"/g,
    ),
  ].map((m) => m[1]);
  assert.equal(links.length, 2);
  assert.match(links[0], /library\.js$/);
  assert.match(links[1], /app-[a-z0-9]{8}\.js$/);
  assert(!html.includes("audio/mpeg") && !html.includes("manifest.json"));
  const seen = new Set();
  function walk(file, dynamic) {
    if (seen.has(file)) return;
    assert(assets.has(file), file);
    seen.add(file);
    const body = assets.get(file).toString();
    for (const m of body.matchAll(
      /(import\(|from|import)"(\.\/[\w-]+\.js)"/g,
    )) {
      if (dynamic || m[1] !== "import(")
        walk(new URL(m[2], "https://example.invalid" + file).pathname, dynamic);
    }
  }
  for (const entry of links) walk(entry, false);
  assert.deepEqual([...seen].sort(), links.sort());
  seen.clear();
  for (const entry of links) walk(entry, true);
  assert.deepEqual(
    [...seen].sort(),
    [...assets.keys()].filter((p) => p.endsWith(".js")).sort(),
  );
  for (const room of [
    "dew",
    "moon-create",
    "companion-duet",
    "pet-bubble-garden",
    "pet-companion",
    "moon-box",
    "lantern",
    "adventure",
    "garden-challenge",
    "party-play",
  ]) {
    const part = [...seen].find((f) =>
      new RegExp("/" + room + "-[a-z0-9]{8}\\.js$").test(f),
    );
    assert(part && !links.includes(part), room);
  }
});

async function serve(t) {
  const assets = await build;
  const server = createGameServer({ browserAssets: assets, dev: true });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const ask = (path, headers = {}, method = "GET") =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      headers,
      method,
    });
  return { ask, assets };
}

test("compressed and plain public responses are equivalent, versioned code can be reused, private data stays uncached", async (t) => {
  const { ask, assets } = await serve(t);
  const library = [...assets.keys()].find((f) => f.endsWith("/library.js"));
  for (const path of [
    "/",
    "/style.css",
    "/assets/audio/manifest.json",
    library,
  ]) {
    const compressed = await ask(path, { "Accept-Encoding": "gzip" });
    assert.equal(compressed.status, 200, path);
    assert.equal(compressed.headers.get("content-encoding"), "gzip");
    assert.equal(compressed.headers.get("vary"), "Accept-Encoding");
    const expected =
      assets.get(path === "/" ? "/index.html" : path) ??
      readFileSync("." + path);
    assert.deepEqual(Buffer.from(await compressed.arrayBuffer()), expected);
    const tag = compressed.headers.get("etag");
    assert(tag);
    const plain = await ask(path, { "Accept-Encoding": "gzip;q=0, identity" });
    assert.equal(plain.headers.get("content-encoding"), null);
    assert.deepEqual(Buffer.from(await plain.arrayBuffer()), expected);
    assert.equal(tag, plain.headers.get("etag"));
    const warm = await ask(path, { "If-None-Match": tag });
    assert.equal(warm.status, 304);
    assert.equal((await warm.arrayBuffer()).byteLength, 0);
    assert.equal(
      warm.headers.get("cache-control"),
      path === library ? "public, max-age=31536000, immutable" : "no-cache",
    );
    const changed = await ask(path, { "If-None-Match": 'W/"other"' }, "HEAD");
    assert.equal(changed.status, 200);
    assert.equal(changed.headers.get("etag"), tag);
  }
  assert.equal(
    (await ask("/api/session")).headers.get("cache-control"),
    "private, no-store",
  );
  assert.equal(
    (await ask("/api/save")).headers.get("cache-control"),
    "private, no-store",
  );
  const missing = await ask(library.replace("library", "absent"));
  assert.equal(missing.status, 404);
  assert(!missing.headers.get("cache-control")?.includes("immutable"));
  const voice = Object.values(
    JSON.parse(readFileSync("assets/audio/manifest.json", "utf8")),
  )[0];
  const clip = await ask("/assets/audio/" + voice, { Range: "bytes=5-17" });
  assert.equal(clip.status, 206);
  assert.equal(clip.headers.get("content-encoding"), null);
  assert.equal((await clip.arrayBuffer()).byteLength, 13);
});
