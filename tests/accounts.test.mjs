import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGameServer, localRequest } from "../server/http.mjs";
import { openAccounts } from "../server/accounts.mjs";
import { initial, feed } from "../src/model.js";
import { createSync, hasPlay, reconcile } from "../src/cloud.js";

const setup = randomUUID(),
  password = randomUUID();
const hash = createHash("sha256").update(setup).digest("hex");
const serverOpts = { setupDigest: hash, lanHost: "192.168.1.5:8088" };
const pub = "https://aoao-nas.pages.dev";

async function harness(t) {
  const s = createGameServer(serverOpts);
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  t.after(() => new Promise((r) => s.close(r)));
  const base = "http://127.0.0.1:" + s.address().port;
  return async (
    path,
    { data, token, edge, method = data ? "POST" : "GET", headers = {} } = {},
  ) => {
    const r = await fetch(base + path, {
      method,
      headers: {
        ...(edge ? { "X-Aoao-Edge": "1" } : {}),
        ...(data
          ? {
              "Content-Type": "application/json",
              "X-Aoao-Request": "game",
              Origin: edge ? pub : base,
            }
          : {}),
        ...(token ? { Cookie: token } : {}),
        ...headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    const response = await r.text();
    return {
      status: r.status,
      headers: r.headers,
      cookie: r.headers.get("set-cookie")?.split(";")[0],
      value: r.headers.get("content-type")?.includes("application/json")
        ? JSON.parse(response)
        : response,
    };
  };
}

test("LAN requires both direct socket and exact local authority, proxy markers always revoke it", () => {
  const lan = serverOpts.lanHost;
  const ok = (ip, host = lan, headers = {}) =>
    localRequest(
      {
        socket: { remoteAddress: ip, localPort: 8088 },
        headers: { host, ...headers },
      },
      lan,
    );
  assert.ok(ok("192.168.1.55"));
  assert.ok(ok("::ffff:192.168.1.42"));
  assert.ok(!ok("192.168.50.1"));
  assert.ok(!ok("172.18.0.1"));
  assert.ok(!ok("192.168.1.5", "aoao-game.internal"));
  assert.ok(!ok("192.168.1.5", "192.168.1.5:8089"));
  for (const h of [
    "x-aoao-edge",
    "cf-connecting-ip",
    "x-forwarded-for",
    "forwarded",
    "x-real-ip",
    "via",
  ])
    assert.ok(!ok("192.168.1.5", lan, { [h]: "192.168.1.5" }));
  assert.ok(!ok("127.0.0.1", "aoao-game.internal"));
});
test("static server only publishes the app, no deployment files, parent module or database", async (t) => {
  const ask = await harness(t);
  for (const path of [
    "/",
    "/index.html",
    "/style.css",
    "/src/moon-fair/index.js",
    "/assets/audio/manifest.json",
  ])
    assert.equal((await ask(path)).status, 200, path);
  for (const path of [
    "/server/http.mjs",
    "/.env",
    "/compose.yaml",
    "/release/index.html",
    "/data/game.sqlite",
    "/assets/audio/lines.json",
    "/docs/DEVELOPMENT.md",
    "/api/unknown",
  ])
    assert.equal((await ask(path)).status, 404, path);
  assert.equal((await ask("/parent/room.js")).status, 401);
  assert.equal((await ask("/manage/users")).status, 401);
  const sample = Object.values(
    (await ask("/assets/audio/manifest.json")).value,
  )[0];
  const clip = await ask("/assets/audio/" + sample, {
    headers: { range: "bytes=0-15" },
  });
  assert.equal(clip.status, 206);
  assert.equal(clip.headers.get("content-length"), "16");
});
test("parent first-use proof, LAN registration, two players, public account sessions and revocation", async (t) => {
  const ask = await harness(t);
  const edge = true;
  assert.deepEqual((await ask("/api/session", { edge })).value, {
    user: null,
    lan: false,
  });
  assert.equal((await ask("/api/save", { edge })).status, 401);
  assert.equal((await ask("/manage/open", { data: { password } })).status, 403);
  assert.equal(
    (
      await ask("/manage/open", {
        data: { password, setup },
        headers: { origin: pub },
      })
    ).status,
    403,
  );
  const parent = await ask("/manage/open", { data: { password, setup } });
  assert.equal(parent.status, 200);
  const token = parent.cookie;
  assert.equal((await ask("/api/session")).value.setup, false);
  assert.equal((await ask("/parent/room.js", { token })).status, 200);
  assert.equal((await ask("/parent/room.js", { token, edge })).status, 404);
  assert.equal((await ask("/manage/users", { token, edge })).status, 404);
  assert.equal(
    (await ask("/manage/open", { edge, data: { password } })).status,
    404,
  );
  assert.equal((await ask("/api/save", { token })).status, 401);
  const add = (name) =>
    ask("/manage/users", { token, data: { action: "create", name, password } });
  assert.equal((await add("月团团")).status, 200);
  assert.equal((await add("小兔子")).status, 200);
  assert.equal((await add("月团团")).status, 409);
  assert.equal((await add("<b>")).status, 400);
  const login = (name) => ask("/api/login", { edge, data: { name, password } });
  const p = await login("月团团");
  const q = await login("小兔子");
  assert.equal(p.status, 200);
  assert.match(
    p.headers.get("set-cookie"),
    /^__Host-aoao=.+; Path=\/; HttpOnly; SameSite=Strict; .+; Secure$/,
  );
  const a = { edge, token: p.cookie },
    b = { edge, token: q.cookie };
  assert.equal((await ask("/api/session", a)).value.user.name, "月团团");
  assert.equal((await ask("/api/save", a)).value.rev, 0);
  const state = initial();
  feed(state);
  const id = p.value.user.id;
  const data = { id, state, rev: 0, op: randomUUID() };
  const write = (ctx, data, headers) =>
    ask("/api/save", { ...ctx, method: "PUT", data, headers });
  assert.equal((await write(b, data)).status, 409);
  assert.equal(
    (await write(a, data, { origin: "https://invalid.test" })).status,
    403,
  );
  assert.equal((await write(a, data, { "x-aoao-request": "" })).status, 403);
  assert.equal((await write(a, { ...data, state: {} })).status, 400);
  const first = await write(a, data);
  assert.equal(first.value.rev, 1);
  assert.equal((await write(a, data)).value.rev, 1);
  assert.equal((await write(a, { ...data, op: randomUUID() })).status, 409);
  assert.equal((await ask("/api/save", b)).value.rev, 0);
  assert.deepEqual((await ask("/api/save", a)).value.state, state);
  assert.equal((await ask("/api/revision", a)).value.state, undefined);
  const manage = (action) =>
    ask("/manage/users", { token, data: { id, action, password } });
  assert.equal((await manage("reset")).status, 200);
  assert.equal((await ask("/api/save", a)).status, 401);
  const login2 = await login("月团团");
  assert.equal(login2.status, 200);
  assert.equal((await manage("disable")).status, 200);
  assert.equal((await login("月团团")).status, 401);
  assert.equal((await manage("enable")).status, 200);
  assert.equal(
    (await ask("/api/save", { edge, token: login2.cookie })).status,
    401,
  );
  const login3 = await login("月团团");
  assert.equal(
    (await ask("/api/save", { edge, token: login3.cookie })).value.rev,
    1,
  );
  assert.equal((await ask("/api/logout", { ...b, data: {} })).status, 200);
  assert.equal((await ask("/api/save", b)).status, 401);
  assert.equal((await ask("/manage/close", { token, data: {} })).status, 200);
  assert.equal((await ask("/manage/users", { token })).status, 401);
});
test("SQLite persists through restart and never exports account passwords", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "aoao-test-"));
  const file = join(dir, "test.sqlite");
  const db = openAccounts(file, hash);
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const token = await db.openParent({ setup, password });
  const name = "小朋友";
  await db.manage({ action: "create", name, password }, token);
  assert.ok(!JSON.stringify(db.list()).includes(password));
  const session = await db.login({ name, password });
  const id = db.session(session).id;
  const state = initial();
  for (let rev = 0; rev < 10; rev++)
    db.save(id, { id, rev, state, op: randomUUID() });
  db.close();
  const again = openAccounts(file, hash);
  assert.equal(again.setup(), false);
  assert.equal(again.read(id).rev, 10);
  assert.deepEqual(again.read(id).state, state);
  again.close();
});
test("guest migration excludes idle sessions and resolves delayed acknowledgements", () => {
  const state = initial();
  assert.equal(hasPlay(state), false);
  state.events.push({ type: "page_hidden" });
  assert.equal(hasPlay(state), false);
  feed(state);
  assert.ok(hasPlay(state));
  const local = {
    id: "A",
    rev: 1,
    op: "latest",
    dirty: true,
    inflight: "earlier",
  };
  const remote = { id: "A", rev: 2, op: "earlier" };
  assert.equal(reconcile(local, remote), "local");
  assert.equal(reconcile(local, { ...remote, op: "latest" }), "remote");
  assert.equal(reconcile(local, { ...remote, op: "unknown" }), "conflict");
  assert.throws(() => reconcile(local, { ...remote, id: "B" }));
  assert.equal(
    reconcile({ ...local, dirty: false }, { ...remote, rev: 0 }),
    "conflict",
  );
  assert.ok(createSync({}).available === false);
});
