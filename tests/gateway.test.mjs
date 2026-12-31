import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import gate from "../deploy/cloudflare/gateway.js";
import { createGameServer } from "../server/http.mjs";
import { initial, feed } from "../src/model.js";

// Service bindings preserve the Request URL. Each boundary creates its own headers.
const publicSite = "https://aoao-nas.pages.dev";
const mutate = {
  "Content-Type": "application/json",
  "X-Aoao-Request": "game",
  Origin: publicSite,
};
function gateway(GAME) {
  const NAS = {
    fetch: (url, opts) =>
      gate.fetch(new Request(url, { ...opts, duplex: "half" }), { GAME }),
  };
  return (path, opts) =>
    gate.fetch(new Request(publicSite + path, opts), { NAS });
}
test("only game paths, methods and one player cookie cross the two gateways", async () => {
  const seen = [];
  const send = gateway({
    fetch: async (url, opts) => {
      seen.push([url, opts.headers]);
      return new Response("ok", {
        headers: {
          "Set-Cookie": "aoao-parent=secret",
          "content-type": "text/plain",
        },
      });
    },
  });
  for (const path of [
    "/parent/room.js",
    "/manage/users",
    "/api/register",
    "/server/accounts.mjs",
    "/assets/audio/lines.json",
    "/config.js",
    "/private/photos",
    "/src/example.mjs",
  ])
    assert.equal((await send(path)).status, 404, path);
  assert.equal((await send("/api/session", { method: "POST" })).status, 405);
  assert.equal((await send("/api/friends")).status, 405);
  assert.equal((await send("/api/friends", { method: "POST" })).status, 403);
  assert.equal(
    (
      await send("/api/login", {
        method: "POST",
        headers: { ...mutate, origin: "https://example.org" },
      })
    ).status,
    403,
  );
  assert.equal((await send("/api/logout", { method: "POST" })).status, 403);
  assert.equal(seen.length, 0);
  const token = "__Host-aoao=" + "X".repeat(43),
    headers = {
      Cookie: token + "; aoao-parent=private",
      Authorization: "private",
      "X-Forwarded-For": "192.168.1.5",
      "X-Aoao-Client": "192.168.1.22",
    };
  const r = await send("/src/app.js?test", { headers });
  assert.equal(seen[0][0], "http://aoao-game.internal/src/app.js");
  assert.equal([...seen[0][1]].length, 0);
  assert.ok(!r.headers.has("Set-Cookie"));
  const s = await send("/api/session?account=another", { headers });
  assert.equal(seen[1][0], "http://aoao-game.internal/api/session");
  assert.equal(seen[1][1].get("cookie"), token);
  assert.equal(seen[1][1].get("x-aoao-edge"), "1");
  assert.equal(seen[1][1].get("x-aoao-client"), null);
  assert.equal(seen[1][1].get("authorization"), null);
  assert.equal(s.headers.get("cache-control"), "private, no-store");
});
test("real backend behind both gateways: private registration, secure public login, save and logout", async (t) => {
  const server = createGameServer({ dev: true });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => new Promise((r) => server.close(r)));
  const origin = "http://127.0.0.1:" + server.address().port;
  const post = (path, body, cookie) =>
    fetch(origin + path, {
      method: "POST",
      headers: { ...mutate, Origin: origin, ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });
  const p = await post("/manage/open", { password: randomUUID() });
  assert.equal(p.status, 200);
  const c = p.headers.get("Set-Cookie").split(";")[0];
  const login = { name: "兔兔", password: randomUUID() };
  assert.equal(
    (await post("/manage/users", { ...login, action: "create" }, c)).status,
    200,
  );
  const send = gateway({
    // The real service binding can return a 401 for a POST. Node's
    // browser-style fetch refuses that status with a non-replayable stream
    // ("expected non-null body source"). Buffer only this loopback adapter.
    fetch: async (url, opts) =>
      fetch(origin + new URL(url).pathname, {
        ...opts,
        body: opts.body
          ? await new Response(opts.body).arrayBuffer()
          : undefined,
      }),
  });
  const outside = await send("/api/session", { headers: { Cookie: c } });
  assert.deepEqual(await outside.json(), { user: null, lan: false });
  const auth = await send("/api/login", {
    method: "POST",
    headers: mutate,
    body: JSON.stringify(login),
  });
  assert.equal(auth.status, 200);
  const id = (await auth.json()).user.id;
  const token = auth.headers.get("set-cookie").split(";")[0];
  const state = initial();
  feed(state);
  const headers = { ...mutate, Cookie: token };
  const visit = (payload, opts = headers) =>
    send("/api/friends", {
      method: "POST",
      headers: opts,
      body: JSON.stringify({ id, after: 0, ...payload }),
    });
  assert.equal((await visit({ action: "list" }, mutate)).status, 401);
  assert.equal(
    (
      await visit(
        { action: "list" },
        { ...headers, Origin: "https://example.invalid" },
      )
    ).status,
    403,
  );
  const friends = await visit({ action: "list" });
  assert.equal(friends.status, 200);
  assert.equal(friends.headers.get("cache-control"), "private, no-store");
  assert.deepEqual((await friends.json()).friends, []);
  assert.equal(
    (await visit({ action: "garden.view", target: id })).status,
    404,
  );
  assert.equal(
    (await visit({ action: "garden.view", id: randomUUID() })).status,
    409,
  );
  const r = await send("/api/save", {
    method: "PUT",
    headers,
    body: JSON.stringify({ id, state, op: randomUUID(), rev: 0 }),
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).rev, 1);
  assert.deepEqual(
    (await (await send("/api/save", { headers })).json()).state,
    state,
  );
  const logout = await send("/api/logout", {
    method: "POST",
    headers,
    body: "{}",
  });
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await send("/api/save", { headers })).status, 401);
});

test("the two gateways cache only versioned assets and keep update checks private", async () => {
  const tag = 'W/"0123456789abcdef0123456789abcdef"';
  const seen = [];
  const send = gateway({
    async fetch(path, { headers }) {
      seen.push(new Headers(headers));
      if (path.includes("/absent.js"))
        return new Response(null, { status: 404 });
      return new Response(
        headers.has("If-None-Match") ? null : "export const version=1",
        {
          status: headers.has("If-None-Match") ? 304 : 200,
          headers: { ETag: tag, "Content-Type": "text/javascript" },
        },
      );
    },
  });
  const prefix = "/src/packs/badbeef0ff12ff55/";
  const common = await send(prefix + "library.js", {
    headers: { Cookie: "test=value" },
  });
  assert.equal(
    common.headers.get("Cache-Control"),
    "public, max-age=31536000, immutable",
  );
  assert.equal(common.headers.get("ETag"), tag);
  assert(!seen[0].has("Cookie"));
  const same = await send("/style.css", {
    headers: { "If-None-Match": tag, Cookie: "test=value" },
  });
  assert.equal(same.status, 304);
  assert.equal(same.headers.get("Cache-Control"), "no-cache");
  assert.equal(await same.text(), "");
  assert.equal(seen[1].get("If-None-Match"), tag);
  assert(!seen[1].has("Cookie"));
  assert.equal(
    (await send("/src/app.js")).headers.get("Cache-Control"),
    "no-cache",
  );
  assert.equal(
    (await send(prefix + "absent.js")).headers.get("Cache-Control"),
    "no-store",
  );
});
