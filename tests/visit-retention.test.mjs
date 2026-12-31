import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openAccounts } from "../server/accounts.mjs";
import { initial, validBackup } from "../src/model.js";
import { flowers, newNursery } from "../src/seed-catalog.js";
import { applyChanges, placeGift } from "../src/friend-changes.js";

function accountFile(t, prepare) {
  const dir = mkdtempSync(join(tmpdir(), "visits-"));
  const path = join(dir, "synthetic.sqlite");
  openAccounts(path).close();
  const sql = new DatabaseSync(path);
  const users = Array.from({ length: 12 }, (_, i) => ({
    id: randomUUID(),
    name: ["小花", "yoyo", "爸爸", "妈妈"][i] || "访客" + i,
  }));
  for (const { id, name } of users)
    sql
      .prepare("INSERT INTO users(id,name,password,created) VALUES(?,?,?,0)")
      .run(id, name, "unused");
  prepare?.(sql, users);
  let db = openAccounts(path);
  t.after(() => {
    db.close();
    sql.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const restart = () => {
    db.close();
    db = openAccounts(path);
  };
  const rev = (u) => db.read(u.id, true).rev;
  const save = (u, state) =>
    db.save(u.id, { id: u.id, rev: rev(u), op: randomUUID(), state });
  const read = (u) => db.read(u.id).state;
  const visit = (u, action, target, options = {}) =>
    db.visit(u, {
      id: u.id,
      rev: rev(u),
      op: randomUUID(),
      after: 0,
      action,
      target: target?.id,
      ...options,
    });
  const list = (u) => visit(u, "list").reports;
  const mark = (u, r) => visit(u, "seen", r, { through: r.through });
  const count = (u) =>
    sql.prepare("SELECT COUNT(*) n FROM interactions WHERE target=?").get(u.id)
      .n;
  return { sql, users, save, read, visit, list, mark, count, restart };
}

function planted(seed = "lotus", water = 0) {
  const s = initial();
  s.pet.nursery = newNursery();
  s.pet.nursery.pots = Array.from({ length: 32 }, (_, i) => ({
    id: "plant-" + i,
    seed,
    water,
    last: "",
  }));
  return s;
}

test("the ninth opened visit removes only the oldest picture, per owner, including across restarts", (t) => {
  const {
    users: [a, b, c],
    save,
    read,
    visit,
    list,
    mark,
    count,
    sql,
    restart,
  } = accountFile(t);
  save(b, planted());
  save(c, planted());
  const water = (u, i) =>
    visit(a, "garden.water", u, {
      house: 0,
      index: i,
      plant: visit(a, "garden.view", u).garden.pots[i].id,
    });
  water(c, 0);
  const ids = [];
  for (let i = 0; i < 12; i++) {
    water(b, i);
    const { reports, history } = visit(b, "list");
    assert.equal(reports.length, 1);
    assert.equal(reports[0].water, 1);
    assert.equal(history.length, Math.min(7, i));
    ids.unshift(reports[0].through);
    assert.equal(mark(b, reports[0]).notice, null);
    assert.equal(count(b), Math.min(i + 1, 8));
    assert.deepEqual(
      list(b).map((r) => r.through),
      ids.slice(0, 8),
    );
    assert.equal(count(c), 1);
  }
  restart();
  assert.deepEqual(
    list(b).map((r) => r.through),
    ids.slice(0, 8),
  );
  assert.ok(list(b).every((r) => !r.unread && r.water === 1));
  assert.equal(list(c)[0].unread, true);
  assert.equal(
    sql.prepare("SELECT COUNT(*) n FROM friend_ops WHERE actor=?").get(a.id).n,
    8,
  );
  const state = read(b);
  assert.equal(state.pet.nursery.pots.filter((p) => p.water === 1).length, 12);
  save(b, state);
  assert.equal(
    sql.prepare("SELECT pending FROM friend_progress WHERE uid=?").get(b.id)
      .pending,
    "[]",
  );
  water(b, 12);
  assert.deepEqual(
    list(b).map((r) => [r.water, r.unread]),
    [[1, true]],
  );
  assert.equal(
    read(b).pet.nursery.pots.filter((p) => p.water === 1).length,
    13,
  );
});

test("a gap between watering actions never validates another account's cursor", (t) => {
  const {
    users: [a, b, c],
    save,
    read,
    visit,
  } = accountFile(t);
  save(b, planted());
  save(c, planted());
  const water = (u, i) =>
    visit(a, "garden.water", u, {
      house: 0,
      index: i,
      plant: visit(a, "garden.view", u).garden.pots[i].id,
    });
  water(b, 0);
  const earlier = read(b);
  water(c, 0);
  water(b, 1);
  const forged = structuredClone(earlier);
  forged.friendCursor.seq = read(c).friendCursor.seq;
  assert.throws(
    () => save(b, forged),
    (e) => e.status === 400,
  );
  const actual = read(b);
  save(b, actual);
  assert.throws(
    () => save(b, earlier),
    (e) => e.status === 409,
  );
  assert.deepEqual(read(b), actual);
});

test("failed ninth writes leave the eight pictures and both sides of a pick intact", (t) => {
  const {
    users: [a, b],
    save,
    read,
    visit,
    mark,
    list,
    sql,
  } = accountFile(t);
  save(a, initial());
  save(b, planted("moon", flowers.moon.days));
  const pots = visit(a, "garden.view", b).garden.pots;
  const pick = (i, op = randomUUID()) =>
    visit(a, "garden.pick", b, { house: 0, index: i, plant: pots[i].id, op });
  for (let i = 0; i < 8; i++) {
    pick(i);
    mark(b, list(b)[0]);
  }
  const prior = [list(b), read(a), read(b)];
  const op = randomUUID();
  sql.exec(`CREATE TRIGGER fail_trim BEFORE DELETE ON interactions
    BEGIN SELECT RAISE(ABORT,'test rollback'); END`);
  assert.throws(() => pick(8, op), /test rollback/);
  assert.deepEqual([list(b), read(a), read(b)], prior);
  sql.exec("DROP TRIGGER fail_trim");
  pick(8, op);
  assert.equal(read(b).pet.nursery.pots[8], null);
  assert.equal(read(a).balance, prior[1].balance + flowers.moon.yieldCount);
  assert.deepEqual(
    list(b).map((r) => r.picked),
    [1],
  );
});

test("only unopened actions merge, even if another device looks before the original acknowledgment", (t) => {
  const {
    users: [a, b],
    save,
    read,
    visit,
    list,
    mark,
    count,
  } = accountFile(t);
  save(b, planted());
  const { pots } = visit(a, "garden.view", b).garden;
  const water = (i) =>
    visit(a, "garden.water", b, { house: 0, index: i, plant: pots[i].id });
  water(0);
  const [first] = list(b);
  const offline = read(b);
  water(1);
  const [second] = list(b);
  assert.equal(second.water, 2);
  water(2);
  assert.ok(mark(b, first).notice);
  assert.deepEqual(
    list(b).map((r) => r.water),
    [2],
  );
  mark(b, second);
  mark(b, first);
  assert.deepEqual(
    list(b).map((r) => r.water),
    [1],
  );
  mark(b, list(b)[0]);
  assert.deepEqual(
    list(b).map((r) => [r.water, r.unread]),
    [
      [1, false],
      [1, false],
      [1, false],
    ],
  );
  assert.equal(count(b), 3);
  offline.events.push({ type: "attempt", id: "local-only" });
  save(b, offline);
  const updated = read(b);
  assert.equal(updated.events.at(-1).id, "local-only");
  assert.deepEqual(
    updated.pet.nursery.pots.slice(0, 3).map((p) => p.water),
    [1, 1, 1],
  );
  save(b, updated);
  assert.equal(visit(b, "inbox").changes.length, 0);
});

test("eight slots are shared across visitors and updating an unread batch makes it recent", (t) => {
  const {
    users: [b, ...guests],
    save,
    read,
    visit,
    list,
    count,
  } = accountFile(t);
  save(b, planted());
  const { pots } = visit(guests[0], "garden.view", b).garden;
  const water = (who, i) =>
    visit(who, "garden.water", b, { house: 0, index: i, plant: pots[i].id });
  for (let i = 0; i < 8; i++) water(guests[i], i);
  water(guests[0], 8);
  water(guests[8], 9);
  assert.equal(count(b), 8);
  assert.deepEqual(
    list(b).map((r) => r.id),
    [8, 0, 7, 6, 5, 4, 3, 2].map((i) => guests[i].id),
  );
  assert.equal(list(b)[1].water, 2);
  assert.equal(read(b).pet.nursery.pots.filter((p) => p.water).length, 10);
});

test("eviction cannot resurrect a picked plant, lose a gift, replay a reward or reuse IDs", (t) => {
  const {
    users: [a, b, c],
    save,
    read,
    visit,
    list,
    mark,
    count,
    sql,
    restart,
  } = accountFile(t);
  const host = planted("moon", flowers.moon.days);
  save(b, host);
  save(c, planted("tulip", flowers.tulip.days));
  const give = {
    plants: Array.from({ length: 18 }, (_, i) => "plant-" + i),
    op: randomUUID(),
  };
  visit(c, "garden.give", b, give);
  const { pots } = visit(a, "garden.view", b).garden;
  let last;
  for (let i = 0; i < 15; i++) {
    last = { house: 0, index: i, plant: pots[i].id, op: randomUUID() };
    visit(a, "garden.pick", b, last);
    mark(b, list(b)[0]);
  }
  assert.equal(count(b), 8);
  restart();
  visit(a, "garden.pick", b, last);
  visit(c, "garden.give", b, give);
  const earned = read(a);
  assert.equal(earned.balance, 3 + 15 * flowers.moon.yieldCount);
  assert.equal(
    earned.ledger.filter((r) => r.kind === "friend-harvest").length,
    15,
  );
  const received = read(b);
  assert.equal(received.pet.nursery.gifts.length, 18);
  assert.equal(received.pet.nursery.pots.filter((p) => !p).length, 15);
  assert.equal(applyChanges(host, b.id, visit(b, "inbox").changes), true);
  assert.deepEqual(host.pet.nursery, received.pet.nursery);
  assert.ok(placeGift(received, "gift-1", 0, 0));
  save(b, received);
  save(a, earned);
  save(c, read(c));
  assert.ok(
    sql
      .prepare("SELECT pending FROM friend_progress")
      .all()
      .every((r) => r.pending === "[]"),
  );
  visit(c, "garden.give", b, { plants: ["plant-18"] });
  restart();
  const done = read(b);
  assert.equal(done.pet.nursery.pots[0].from, c.name);
  assert.equal(done.pet.nursery.gifts.at(-1).id, "gift-34");
  assert.equal(done.pet.nursery.gifts.length, 18);
  assert.equal(read(a).balance, earned.balance);
  assert.ok(validBackup(done));
  assert.equal(count(b), 8);
});

test("migration drops old tap details, preserves opened batches, pending progress and a bouquet retry", (t) => {
  const op = randomUUID();
  const {
    users: [a, b, c],
    read,
    save,
    visit,
    list,
    mark,
    count,
    sql,
    restart,
  } = accountFile(t, (db, [a, b, c]) => {
    db.exec(`DROP TABLE interactions;
      DROP TABLE friend_ops;
      DROP TABLE friend_progress;
      CREATE TABLE interactions(seq INTEGER PRIMARY KEY,actor TEXT NOT NULL REFERENCES users(id),
        target TEXT NOT NULL REFERENCES users(id),op TEXT NOT NULL,kind TEXT NOT NULL,
        data TEXT NOT NULL,shown INTEGER NOT NULL DEFAULT 0,UNIQUE(actor,op));
      CREATE INDEX visits_to ON interactions(target,seq);
      CREATE INDEX visits_by ON interactions(actor,seq);`);
    const garden = planted();
    const day = "2025-01-01";
    garden.pet.nursery.pots[0].water = 1;
    garden.pet.nursery.pots[0].last = day;
    garden.friendCursor = { account: b.id, seq: 1 };
    db.prepare("INSERT INTO saves VALUES(?,1,?,?,0)").run(
      b.id,
      randomUUID(),
      JSON.stringify(garden),
    );
    const insert = db.prepare("INSERT INTO interactions VALUES(?,?,?,?,?,?,?)");
    for (let i = 1; i <= 22; i++) {
      const data = { day, plants: [{ id: "plant-" + (i - 1), seed: "lotus" }] };
      insert.run(
        i,
        a.id,
        b.id,
        randomUUID(),
        "garden.water",
        JSON.stringify(data),
        i <= 18 ? Math.ceil(i / 2) * 2 : 0,
      );
    }
    for (let i = 0; i < 2; i++)
      insert.run(
        23 + i,
        c.id,
        b.id,
        i ? op + ":1" : op,
        "garden.give",
        JSON.stringify({
          day,
          at: day + "T00:00:00Z",
          seed: "moon",
          id: "old-" + i,
        }),
        0,
      );
  });
  assert.equal(count(b), 8);
  assert.equal(
    sql.prepare("SELECT 1 FROM sqlite_master WHERE name='legacy_visits'").get(),
    undefined,
  );
  assert.equal(
    sql.prepare("SELECT COUNT(*) n FROM friend_ops WHERE actor=?").get(a.id).n,
    8,
  );
  const [fresh] = list(b);
  assert.equal(fresh.water, 4);
  assert.equal(fresh.through, 22);
  mark(b, fresh);
  assert.deepEqual(
    list(b).map((r) => r.water),
    [4, 2, 2, 2, 2, 2, 2, 2],
  );
  visit(c, "garden.give", b, { op, plants: ["old-0", "old-1"] });
  const s = read(b);
  assert.equal(s.pet.nursery.pots.filter((p) => p.water === 1).length, 22);
  assert.deepEqual(
    s.pet.nursery.gifts.map((g) => g.id),
    ["gift-23", "gift-24"],
  );
  save(b, s);
  restart();
  assert.deepEqual(read(b), s);
  visit(a, "garden.give", b, {
    house: 0,
    index: 0,
    plant: "welcome-sunflower",
  });
  assert.equal(read(b).pet.nursery.gifts.at(-1).id, "gift-25");
  assert.equal(visit(b, "inbox").notice, null);
});

test("steady play keeps exactly eight small reports and retry keys, with no archived tap payloads", (t) => {
  const {
    users: [a, b],
    save,
    read,
    visit,
    list,
    mark,
    sql,
    restart,
  } = accountFile(t);
  let state = planted();
  save(b, state);
  for (let i = 0; i < 256; i++) {
    // Stand in for new planting between visits. Every save is based on
    // the state that actually reached the player.
    state.pet.nursery.pots[0] = {
      id: "new-plant-" + i,
      seed: "lotus",
      last: "",
      water: 0,
    };
    save(b, state);
    visit(a, "garden.water", b, { house: 0, index: "all" });
    mark(b, list(b)[0]);
    state = read(b);
    if (i === 127) restart();
  }
  save(b, state);
  const counts = sql
    .prepare(
      `SELECT
    (SELECT count(*) FROM interactions) AS pictures,
    (SELECT count(*) FROM friend_ops) AS retries,
    (SELECT count(*) FROM saves) AS saves,
    (SELECT SUM(json_array_length(pending)) FROM friend_progress) AS pending`,
    )
    .get();
  assert.deepEqual(
    { ...counts },
    { pictures: 8, retries: 8, saves: 8, pending: 0 },
  );
  for (const { data } of sql.prepare("SELECT data FROM interactions").all()) {
    assert.ok(data.length < 200);
    assert.doesNotMatch(data, /plant|202[0-9]-|lotus-/);
  }
  assert.equal(
    sql.prepare("PRAGMA integrity_check").get().integrity_check,
    "ok",
  );
});
