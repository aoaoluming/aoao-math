import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { openAccounts } from "../server/accounts.mjs";
import { initial, validBackup, dayKey, feed } from "../src/model.js";
import { newNursery } from "../src/seed-catalog.js";
import { applyChanges, placeGift } from "../src/friend-changes.js";
import { avatar, avatarColour } from "../src/friend-avatar.js";
import { reconcile } from "../src/cloud.js";
import { harvest, arrange } from "../src/nursery-model.js";
import { readFileSync } from "node:fs";
import { voicePlan } from "../src/voice-plan.js";
import {
  friendWords as w,
  spokenName,
  giftGroups,
  giftArrival,
  visitGreeting,
} from "../src/friend-lines.js";
import {
  giftSentence,
  pickSentence,
  bouquetLine,
  reportVoice,
} from "../src/flower-names.js";
import { nameOf, words } from "../src/nursery-lines.js";

test("a bunch is all or nothing, with one flower per receipt across houses and senders", async (t) => {
  const { a, b, c, read, put, visit } = await home(t);
  const s = initial(),
    g = (s.pet.nursery = newNursery());
  const full = (h) =>
    Array.from({ length: 32 }, (_, i) => ({
      seed: i % 2 ? "moon" : "tulip",
      id: h + "-" + randomUUID(),
      water: 3,
      last: "",
    }));
  g.pots = full(0);
  g.extraRooms = [full(1), full(2), full(3)];
  g.version = 4;
  const ids = [g.pots, ...g.extraRooms].flat().map((p) => p.id);
  put(a, s);
  for (const plants of [[], [ids[0], ids[0]], ids.concat("extra"), [null]]) {
    assert.throws(() => visit(a, "garden.give", b, { plants }), error(400));
  }
  assert.throws(
    () => visit(a, "garden.give", b, { plants: [ids[0], "moved-away"] }),
    error(409),
  );
  assert.deepEqual(read(a), s);
  assert.equal(read(b), undefined);
  const batch = { plants: ids, op: randomUUID() };
  const first = visit(a, "garden.give", b, batch);
  assert.equal(first.changes.length, 128);
  assert.deepEqual(visit(a, "garden.give", b, batch), first);
  assert.throws(
    () => visit(a, "garden.give", b, { ...batch, op: randomUUID() }),
    error(409),
  );
  visit(c, "garden.give", b, defaultGift);
  const received = read(b),
    after = read(a).pet.nursery;
  assert.ok([after.pots, ...after.extraRooms].flat().every((p) => p === null));
  const inbox = received.pet.nursery.gifts;
  assert.equal(inbox.length, 129);
  assert.ok(validBackup(received));
  assert.equal(new Set(inbox.map((p) => p.id)).size, 129);
  assert.deepEqual(
    giftGroups(inbox).map((items) => [items[0].from, items.length]),
    [
      [a.name, 128],
      [c.name, 1],
    ],
  );
  assert.equal(read(a).balance, 3);
  assert.equal(received.balance, 3);
  assert.equal(visit(b, "list").reports.length, 0);
  assert.ok(placeGift(received, inbox[0].id, 0, 1));
  put(b, received);
  assert.equal(read(b).pet.nursery.gifts.length, 128);
});
test("the display name is independent of the pronounced alias, variety, units and short recap", () => {
  assert.equal(spokenName("YOYO"), "呦呦");
  assert.equal(spokenName("YoYo"), "呦呦");
  assert.equal(spokenName("yoyo2"), "yoyo2");
  assert.equal(spokenName("小花"), "小花");
  assert.equal(giftSentence("妈妈", "moon"), "妈妈送你一朵月亮花！");
  assert.equal(giftSentence("爸爸", "grape"), "爸爸送你一串葡萄！");
  assert.equal(giftSentence("yoyo", "strawberry"), "呦呦送你一颗草莓！");
  assert.equal(
    giftSentence("yoyo", "number100"),
    "呦呦送你一朵写着一百的数字花！",
  );
  assert.equal(pickSentence("爸爸", "banana"), "爸爸来摘了一根香蕉！");
  assert.equal(pickSentence("妈妈", "moon"), "妈妈来摘了一朵月亮花！");
  assert.equal(bouquetLine("yoyo", 2), "呦呦送你两朵花！");
  assert.equal(
    reportVoice({ name: "妈妈", water: 0, picked: 1, flowers: { moon: 1 } })
      .localText,
    "妈妈来摘了一朵月亮花！",
  );
  assert.equal(
    reportVoice({
      name: "妈妈",
      water: 0,
      picked: 2,
      flowers: { moon: 1, sunflower: 1 },
    }).localText,
    "妈妈来摘了月亮花和向日葵！",
  );
  assert.ok(
    reportVoice({
      name: "yoyo",
      water: 20,
      picked: 0,
      flowers: {},
    }).localText.includes("呦呦帮你浇了20次水"),
  );
  assert.equal(
    reportVoice({
      name: "妈妈",
      water: 20,
      picked: 20,
      flowers: { moon: 10, rose: 10 },
    }).localText,
    "妈妈来摘了二十朵花！里面有月亮花。还帮你浇了水！",
  );
});

test("unboxing, names, second gifts and new-room guidance use complete Mandarin clips", () => {
  const m = JSON.parse(
    readFileSync(new URL("../assets/audio/manifest.json", import.meta.url)),
  );
  const check = (...text) =>
    assert.deepEqual(
      voicePlan(text.join(""), m),
      text.map((k) => m[k]),
    );
  for (const line of Object.values(w)) {
    assert.ok(m[line]);
    check(line);
  }
  for (const name of Object.values(nameOf)) {
    check(w.surprise, name);
    check(w.surprise, name, w.full);
    check(w.ribbon, name);
    check(w.two, name);
    check(w.three, name, w.full);
  }
  check(w.placed, w.oneLeft);
  check(w.placed, w.moreGifts);
  check(w.take, w.onlyLook);
  check(w.place, w.tapPot);
  check(words.house2, w.visit);
  check(words.house3, w.arrived);
  assert.deepEqual(voicePlan(w.placed + "未收录的这一句。", m), []);
});

test("bundled voices name every gift and picked flower without relying on device TTS", () => {
  const m = JSON.parse(
    readFileSync(new URL("../assets/audio/manifest.json", import.meta.url)),
  );
  const check = (line) => assert.ok(voicePlan(line, m).length, line);
  assert.equal(m["妈妈送你一朵月亮花！"], "6d490c11bf010ec2.mp3");
  assert.equal(m["妈妈来摘了一朵月亮花！"], "f74873cf0bd327a7.mp3");
  for (const name of ["妈妈", "爸爸", "yoyo", "YOYO"]) {
    check(giftArrival(name));
    check(visitGreeting(name, true, false));
    for (const seed of Object.keys(nameOf)) {
      check(giftSentence(name, seed) + w.full);
      check(pickSentence(name, seed));
      for (const picked of [1, 2, 3, 5, 20, 22, 100, 128]) {
        const second = seed === "moon" ? "apple" : "moon";
        const v = reportVoice({
          name,
          water: 20,
          picked,
          flowers:
            picked === 1 ? { [seed]: 1 } : { [second]: 1, [seed]: picked - 1 },
        });
        check(v.recording || v.localText);
      }
    }
    for (const n of [2, 3, 4, 5, 6, 7, 8, 10, 20, 50, 100, null])
      check(bouquetLine(name, n));
  }
});

async function home(t) {
  const db = openAccounts(":memory:");
  t.after(() => db.close());
  const password = randomUUID(),
    token = await db.openParent({ password }, null, true);
  for (const name of ["yoyo", "乐乐", "团团"])
    await db.manage({ action: "create", password, name }, token);
  const [a, b, c] = ["yoyo", "乐乐", "团团"].map((name) =>
    db.list().find((u) => u.name === name),
  );
  const read = (u) => db.read(u.id).state;
  const put = (u, state) =>
    db.save(u.id, {
      id: u.id,
      rev: db.read(u.id, true).rev,
      op: randomUUID(),
      state,
    });
  const visit = (u, action, target, data = {}) =>
    db.visit(u, {
      action,
      id: u.id,
      after: 0,
      rev: db.read(u.id, true).rev,
      op: randomUUID(),
      target: target?.id,
      ...data,
    });
  return { db, a, b, c, read, put, visit, token };
}
const error = (n) => (e) => e.status === n;
const defaultGift = { house: 0, index: 0, plant: "welcome-sunflower" };

test("circle badges preserve a four-letter name and distinguish the family", () => {
  assert.match(avatar("yoyo"), />yoyo</);
  assert.equal(avatarColour("yoyo"), "#ffc400");
  assert.match(avatar("小花"), />小花</);
  assert.match(avatar("月团团"), />月团团</);
  assert.match(avatar("yoyo2"), />yoyo2</);
  assert.notEqual(avatarColour("小花"), avatarColour("yoyo"));
  assert.equal(
    new Set(["yoyo", "乐乐", "团团", "妈妈", "爸爸"].map(avatarColour)).size,
    5,
  );
  assert.doesNotMatch(avatar("<xss>"), /<xss>/);
});
test("all enabled peers and only a public garden are visible, with revocation at use", async (t) => {
  const { db, a, b, c, visit, put, token } = await home(t);
  const s = initial();
  const g = (s.pet.nursery = newNursery());
  g.pots[0].extra = "private";
  s.events.push({ type: "attempt", secret: "private" });
  put(b, s);
  const result = visit(a, "list");
  assert.deepEqual(
    result.friends.map((u) => u.name),
    ["乐乐", "团团"],
  );
  assert.deepEqual(Object.keys(result.friends[0]).sort(), [
    "dry",
    "id",
    "name",
    "ripe",
  ]);
  const v = visit(a, "garden.view", b);
  assert.deepEqual(Object.keys(v.garden).sort(), ["day", "extraRooms", "pots"]);
  assert.doesNotMatch(
    JSON.stringify(v),
    /private|balance|ledger|seeds|album|attempt|welcome-sunflower/,
  );
  assert.throws(() => visit(a, "garden.view", a), error(404));
  assert.throws(() => visit(a, "list", null, { id: b.id }), error(409));
  assert.throws(() => visit(a, "garden.feed", c), error(400));
  await db.manage({ action: "disable", id: c.id }, token);
  assert.equal(visit(a, "list").friends.length, 1);
  assert.throws(() => visit(a, "garden.give", c, defaultGift), error(404));
});
test("water exactly the chosen room or plant, merge by identity into a moving offline rack and preserve a game", async (t) => {
  const { a, b, c, put, visit, read } = await home(t);
  const old = initial(),
    g = (old.pet.nursery = newNursery());
  g.pots.fill(null, 8);
  g.version = 4;
  g.extraRooms = [
    newNursery().pots.map((p) => p && { ...p, id: "two-" + p.id }),
  ];
  old.pet.day = "2024-01-01";
  old.pet.fed = 2;
  put(b, old);
  const draft = structuredClone(old);
  const v = visit(a, "garden.view", b);
  const action = { house: 1, index: 2, plant: v.garden.extraRooms[0][2].id };
  assert.throws(() => visit(a, "garden.pick", b, action), error(409));
  assert.throws(
    () => visit(a, "garden.water", b, { ...action, house: 0 }),
    error(409),
  );
  visit(a, "garden.water", b, action);
  assert.throws(() => visit(c, "garden.water", b, action), error(409));
  const r = visit(c, "garden.water", b, { house: 1, index: "all" });
  assert.equal(r.garden.extraRooms[0][2].water, 3);
  assert.equal(r.garden.extraRooms[0][5].water, 2);
  assert.equal(read(b).pet.nursery.pots[2].water, 2);
  assert.equal(read(b).pet.fed, 2);
  assert.equal(read(b).pet.day, "2024-01-01");
  assert.throws(
    () => visit(a, "garden.water", b, { house: 1, index: "all" }),
    error(409),
  );
  assert.ok(arrange(draft, 2, 3, 1));
  draft.events.push({ type: "attempt", id: "own-progress" });
  draft.runs.local = { level: 1, questions: [] };
  put(b, draft);
  const s = read(b);
  assert.ok(validBackup(s));
  assert.equal(s.pet.nursery.extraRooms[0][3].water, 3);
  assert.equal(s.pet.nursery.extraRooms[0][3].last, dayKey());
  assert.ok(s.pet.nursery.album.includes("dandelion"));
  assert.deepEqual(s.events, draft.events);
  assert.deepEqual(s.runs, draft.runs);
  assert.deepEqual(s.ledger, old.ledger);
  assert.equal(visit(b, "list").reports.length, 2);
});
test("first picker wins, a lost response can replay, no stale slot or duplicate reward", async (t) => {
  const { a, b, c, put, visit, read } = await home(t);
  const old = initial();
  put(b, old);
  const v = visit(a, "garden.view", b);
  const d = {
    house: 0,
    index: 0,
    plant: v.garden.pots[0].id,
    op: randomUUID(),
  };
  const first = visit(a, "garden.pick", b, d);
  assert.equal(first.garden.pots[0], null);
  assert.deepEqual(visit(a, "garden.pick", b, d), first);
  assert.throws(() => visit(a, "garden.pick", c, d), error(409));
  assert.throws(
    () => visit(c, "garden.pick", b, { ...d, op: randomUUID() }),
    error(409),
  );
  assert.equal(read(a).balance, 5);
  assert.equal(read(b).balance, 3);
  assert.equal(
    read(a).ledger.filter((r) => r.kind === "friend-harvest").length,
    1,
  );
  const local = initial();
  feed(local);
  assert.ok(applyChanges(local, a.id, first.changes));
  assert.equal(applyChanges(local, a.id, first.changes), false);
  assert.equal(local.balance, 4);
  put(a, local);
  assert.equal(read(a).balance, 4);
  assert.equal(
    visit(a, "inbox", null, { after: local.friendCursor.seq }).changes.length,
    0,
  );
  assert.ok(harvest(old, 0, "welcome-sunflower"));
  put(b, old);
  assert.equal(read(b).balance, 3);
  assert.equal(read(b).ledger.at(-1).kind, "flower-return");
  assert.equal(
    read(b).ledger.reduce((n, x) => n + x.amount, 0),
    3,
  );
  const changed = read(b);
  changed.pet.nursery.pots[0] = {
    seed: "sunflower",
    id: "another",
    water: 3,
    last: "",
  };
  put(b, changed);
  assert.throws(
    () => visit(c, "garden.pick", b, { ...d, op: randomUUID() }),
    error(409),
  );
  assert.equal(read(b).pet.nursery.pots[0].id, "another");
});
test("gift arrives unopened on a full rack, follows its pot and pays exactly once", async (t) => {
  const { a, b, c, put, visit, read } = await home(t);
  const s = initial(),
    g = (s.pet.nursery = newNursery());
  g.pots = Array.from({ length: 32 }, (_, i) => ({
    seed: "gold",
    id: "gold-" + i,
    water: 2,
    last: "",
  }));
  put(b, s);
  const spec = { ...defaultGift, op: randomUUID() };
  const given = visit(a, "garden.give", b, spec);
  assert.deepEqual(visit(a, "garden.give", b, spec), given);
  assert.throws(() => visit(a, "garden.give", c, defaultGift), error(409));
  assert.equal(read(a).pet.nursery.pots[0], null);
  assert.equal(read(a).balance, 3);
  const next = read(b),
    [gift] = next.pet.nursery.gifts;
  assert.equal(gift.from, "yoyo");
  assert.equal(next.pet.nursery.gifts.length, 1);
  assert.ok(!placeGift(next, gift.id, 0, 2));
  assert.ok(harvest(next, 2, "gold-2"));
  assert.ok(placeGift(next, gift.id, 0, 2));
  assert.ok(!placeGift(next, gift.id, 0, 2));
  assert.ok(arrange(next, 2, 3));
  assert.ok(validBackup(next));
  put(b, next);
  const restored = read(b);
  assert.equal(restored.pet.nursery.pots[3].from, "yoyo");
  assert.equal(restored.pet.nursery.pots[3].water, 3);
  assert.equal(restored.pet.nursery.gifts.length, 0);
  assert.equal(restored.balance, 4);
  assert.ok(harvest(restored, 3, gift.id));
  assert.ok(!harvest(restored, 3, gift.id));
  put(b, restored);
  assert.equal(read(b).balance, 6);
  assert.deepEqual(read(b).events, []);
});
test("untrusted backup fields cannot supply gift markup, non-flowers or colliding ids", () => {
  const s = initial(),
    g = (s.pet.nursery = newNursery());
  const p = { id: "gift-2", from: "花花", seed: "moon" };
  for (const bad of [
    { ...p, id: "x" },
    { ...p, from: "<script>" },
    { ...p, seed: "constructor" },
  ]) {
    g.gifts = [bad];
    assert.ok(!validBackup(s));
  }
  g.gifts = [p, p];
  assert.ok(!validBackup(s));
  g.gifts = [p];
  assert.ok(validBackup(s));
  g.pots[0].from = 'bad"attr';
  assert.ok(!validBackup(s));
});

test("a restored unopened gift cannot reappear once picked or given on to someone else", () => {
  const s = initial();
  const gift = { seq: 1, kind: "garden.gift", seed: "moon", name: "小花" };
  const old = { seq: 2, kind: "garden.sent", id: "gift-1", seed: "moon" };
  assert.ok(applyChanges(s, "me", [gift, old]));
  assert.equal(s.pet.nursery.gifts.length, 0);
  assert.deepEqual(s.balance, 3);
  assert.ok(validBackup(s));
});

test("a spent offline harvest never partially merges or overwrites the child's local progress", () => {
  const s = initial();
  assert.ok(harvest(s, 0, "welcome-sunflower"));
  s.ledger.push({ amount: -5, id: "spent", reason: "synthetic" });
  s.balance = 0;
  const snapshot = structuredClone(s);
  const moves = [
    { seq: 7, kind: "garden.gift", name: "小花", seed: "sunflower" },
    {
      seq: 8,
      kind: "garden.picked",
      seed: "sunflower",
      id: "welcome-sunflower",
      day: dayKey(),
      at: new Date().toISOString(),
    },
  ];
  assert.throws(() => applyChanges(s, "me", moves), error(409));
  assert.deepEqual(s, snapshot);
  assert.equal(
    reconcile(
      { id: "me", dirty: true, rev: 3, conflicted: true, op: "local" },
      { id: "me", rev: 3, op: "prior" },
    ),
    "conflict",
  );
});

test("a visit cursor cannot skip earnings or future arrivals and a stale actor cannot send", async (t) => {
  const { put, visit, a, b, read } = await home(t);
  const bad = initial();
  bad.friendCursor = { account: a.id, seq: 812 };
  assert.throws(() => put(a, bad), error(400));
  assert.equal(read(a), undefined);
  put(a, initial());
  assert.throws(
    () => visit(a, "garden.give", b, { ...defaultGift, rev: 0 }),
    error(409),
  );
  assert.equal(read(b), undefined);
  assert.ok(!read(a).pet.nursery);
});

test("three days of 6+8+6 taps make one visit, read once across sessions, followed by only 3", async (t) => {
  const { a, b, c, visit, put, read } = await home(t);
  t.mock.timers.enable({
    apis: ["Date"],
    now: Date.parse("2031-01-01T03:00:00Z"),
  });
  const s = initial(),
    g = (s.pet.nursery = newNursery());
  for (let i = 0; i < 8; i++)
    g.pots[i] = { id: "three-" + i, seed: "lotus", water: 0, last: "" };
  g.pots[8] = { seed: "tulip", id: "one", last: "", water: 3 };
  g.pots[9] = { seed: "gold", id: "two", last: "", water: 2 };
  put(b, s);
  const ids = visit(a, "garden.view", b).garden.pots;
  const day = 86400000;
  const water = (i, player = a) =>
    visit(player, "garden.water", b, { index: i, house: 0, plant: ids[i].id });
  const tap = (n) => {
    for (let i = 0; i < n; i++) water(i);
  };
  tap(6);
  assert.throws(() => water(0), error(409));
  t.mock.timers.tick(day);
  tap(8);
  t.mock.timers.tick(day);
  tap(6);
  for (const i of [8, 9])
    visit(a, "garden.pick", b, { index: i, house: 0, plant: ids[i].id });
  const list = () => visit(b, "list").reports;
  const [first] = list();
  const badge = visit(b, "inbox").notice;
  assert.equal(badge.water, 1);
  assert.equal(badge.picked, 1);
  assert.equal(list().length, 1);
  assert.deepEqual(
    [first.water, first.pots, first.picked, first.unread],
    [20, 20, 2, true],
  );
  assert.deepEqual(first.flowers, { gold: 1, tulip: 1 });
  assert.deepEqual(
    read(b)
      .pet.nursery.pots.slice(0, 8)
      .map((p) => p.water),
    [3, 3, 3, 3, 3, 3, 1, 1],
  );
  // Reading profile, page refresh, or reconnect does not reset the batch.
  put(b, read(b));
  t.mock.timers.tick(day);
  assert.deepEqual(list(), [first]);
  const ack = (report) => visit(b, "seen", a, { through: report.through });
  assert.throws(
    () => visit(c, "seen", a, { through: first.through }),
    error(400),
  );
  assert.equal(ack(first).notice, null);
  assert.equal(list()[0].unread, false);
  assert.equal(list()[0].water, 20);
  tap(3);
  ack(first);
  const next = list()[0];
  assert.deepEqual([next.unread, next.water, next.picked], [true, 3, 0]);
  water(3, c);
  water(4);
  ack(next);
  assert.deepEqual(
    list().map((r) => [r.id, r.water, r.unread]),
    [
      [a.id, 1, true],
      [c.id, 1, true],
    ],
  );
  t.mock.timers.tick(day);
  visit(c, "garden.water", b, { house: 0, index: "all" });
  const more = list().find((r) => r.id === c.id);
  assert.deepEqual([more.water, more.pots], [2, 9]);
});
