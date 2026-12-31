import test from "node:test";
import assert from "node:assert/strict";
import { dayKey, feed, initial, validBackup } from "../src/model.js";
import {
  awardSeed,
  gardenSeeds,
  canExpand,
  houseCount,
  housePots,
  housePrice,
  newNursery,
  numberSeeds,
  potCount,
  validNursery,
  varieties,
  wishSeeds,
} from "../src/seed-catalog.js";
import {
  arrange,
  buyHouse,
  buyPot,
  harvest,
  nursery,
  potPrice,
  quoteHouse,
  quotePot,
  sow,
  takeBackSeed,
  waterPlants,
} from "../src/nursery-model.js";
import { nurseryEntry } from "../src/seed-entry.js";
import { houseOffer, houseTabs } from "../src/nursery-view.js";
import { words } from "../src/nursery-lines.js";

const now = new Date("2031-01-15T15:59:59Z");
const midnight = new Date("2031-01-15T16:00:00Z");
const today = dayKey(now),
  tomorrow = dayKey(midnight);
function profile(balance = 800, owned = 32) {
  const s = initial();
  s.pet.day = today;
  s.ledger.push({ id: "test", amount: balance - s.balance });
  s.balance = balance;
  const g = (s.pet.nursery = newNursery());
  g.pots = Array(32).fill(false).fill(null, 0, owned);
  g.album = [];
  return s;
}
function check(s) {
  const restored = JSON.parse(JSON.stringify(s));
  assert.ok(validBackup(restored));
  assert.equal(
    s.balance,
    s.ledger.reduce((n, e) => n + e.amount, 0),
  );
  assert.equal(s.ledger.length, new Set(s.ledger.map((e) => e.id)).size);
  assert.deepEqual(s.events, []);
  return restored;
}
function fill(s, house) {
  const g = nursery(s);
  for (let i = potCount(g, house); i < 32; i++) {
    assert.equal(quoteHouse(s, today), null);
    assert.equal(quotePot(s, today, house).price, potPrice(i));
    assert.ok(buyPot(s, i, potPrice(i), now, house));
    assert.equal(s.ledger.at(-1).house, house + 1);
  }
}
const buy = (s, n) => buyHouse(s, n, 128, now);
const hasDoor = (g) => houseTabs(g, 0, today).includes('data-grow="add-house"');

test("the last 32nd pot, even empty or moved, reveals one offer regardless of wallet or bloom", () => {
  const s = profile(177, 31),
    g = nursery(s);
  assert.equal(canExpand(g), false);
  assert.equal(hasDoor(g), false);
  assert.equal(quoteHouse(s, today), null);
  assert.equal(buy(s, 2), false);
  assert.ok(arrange(s, 0, 31));
  assert.equal(buy(s, 2), false);
  assert.ok(buyPot(s, 0, 6, now));
  assert.ok(g.pots.every((p) => p === null));
  assert.ok(hasDoor(g));
  assert.deepEqual(quoteHouse(s, today), {
    price: 128,
    number: 2,
    balance: 171,
    available: 169,
    reserve: 2,
    canBuy: true,
  });
  const before = structuredClone(s);
  for (const [n, cost] of [
    [1, 128],
    [3, 128],
    [2, 64],
    [2, 127],
    [2, "128"],
    [2.5, 128],
    [4, 128],
  ])
    assert.equal(buyHouse(s, n, cost, now), false);
  assert.deepEqual(s, before);
  assert.ok(buy(s, 2));
  assert.equal(s.balance, 43);
  assert.equal(housePrice, 128);
  assert.match(words.buyHouse, /一百二十八根/);
  assert.match(words.shortHouse, /一百二十八根/);
  assert.equal(houseCount(g), 2);
  assert.deepEqual(g.pots, before.pet.nursery.pots);
  assert.deepEqual(g.extraRooms, [Array(32).fill(false).fill(null, 0, 8)]);
  assert.equal(hasDoor(g), false);
  assert.equal(buy(s, 2), false);
  assert.equal(buy(s, 3), false);
  assert.equal(quotePot(s, today, 0).price, null);
  assert.equal(quotePot(s, today, 1).price, 2);
  check(s);
});

test("three extra rooms cost 384, four independent sets of pots cost 384, the fifth is impossible", () => {
  let s = profile(770, 8);
  for (let i = 0; i < 4; i++) {
    assert.equal(houseCount(nursery(s)), i + 1);
    assert.equal(potCount(nursery(s), i), 8);
    const balance = s.balance;
    fill(s, i);
    assert.equal(s.balance, balance - 96);
    if (i < 3) {
      assert.equal(hasDoor(nursery(s)), true);
      assert.ok(buy(s, i + 2));
      assert.equal(s.balance, balance - 224);
      assert.equal(buy(s, i + 2), false);
    }
    s = check(s);
  }
  const g = nursery(s);
  assert.equal(s.balance, 2);
  assert.equal(s.ledger.filter((e) => e.kind === "flower-pot").length, 96);
  assert.deepEqual(
    s.ledger
      .filter((e) => e.kind === "flower-room")
      .map((e) => [e.house, e.amount]),
    [
      [2, -128],
      [3, -128],
      [4, -128],
    ],
  );
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => potCount(g, i)),
    [32, 32, 32, 32],
  );
  s.balance += 200;
  s.ledger.push({ id: "second", amount: 200 });
  const before = check(s);
  assert.equal(hasDoor(g), false);
  assert.equal(quoteHouse(s, today), null);
  assert.equal(buy(s, 5), false);
  assert.deepEqual(s, before);
});

test("the original 73 species can still be kept together for 450 carrots, without buying a fourth house", () => {
  const s = profile(452);
  const g = (s.pet.nursery = newNursery());
  fill(s, 0);
  assert.ok(buy(s, 2));
  fill(s, 1);
  assert.ok(buy(s, 3));
  assert.ok(buyPot(s, 8, 2, now, 2));
  assert.equal(s.balance, 2);
  assert.equal(canExpand(g), false);
  const day = (i) => dayKey(new Date(now.valueOf() + 86400000 * i));
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 4; j++)
      assert.ok(awardSeed(s, "first", day(i), () => 0));
    assert.equal(
      awardSeed(s, "first", day(i), () => 0),
      null,
    );
  }
  const originals = varieties.filter((k) => !gardenSeeds.includes(k));
  const seeds = Object.keys(g.seeds).filter((k) => originals.includes(k));
  for (let h = 0; h < 3; h++) {
    housePots(g, h).forEach((p, i) => {
      if (p === null) assert.ok(sow(s, i, seeds.shift(), h));
    });
  }
  assert.equal(seeds.length, 0);
  for (let i = 9; i < 14; i++)
    for (let h = 0; h < 3; h++) waterPlants(s, "all", day(i), h);
  assert.deepEqual(new Set(g.album), new Set(originals));
  for (const k of gardenSeeds) assert.equal(g.seeds[k], 1);
  assert.match(nurseryEntry(g, day(14)), /73盆可以收获/);
  assert.equal(s.balance, 2);
  check(s);
});

test("reserve today's food, recompute at midnight, allow exactly 128 after feeding", () => {
  for (const fed of [0, 1, 2]) {
    for (const extra of [-1, 0, 1]) {
      const s = profile(130 + extra);
      for (let i = 0; i < fed; i++) assert.ok(feed(s));
      const q = quoteHouse(s, today);
      assert.equal(q.reserve, 2 - fed);
      assert.equal(q.available, 128 + extra);
      assert.equal(q.canBuy, extra >= 0);
      const view = houseOffer(q);
      assert.equal(
        view.line,
        extra < 0
          ? s.balance >= 128
            ? words.short
            : words.shortHouse
          : words.buyHouse,
      );
      assert.equal(view.html.includes("disabled"), extra < 0);
      assert.ok(hasDoor(nursery(s)));
      const before = check(s);
      assert.equal(buy(s, 2), extra >= 0);
      if (extra < 0) assert.deepEqual(s, before);
      else assert.equal(s.balance, 2 - fed + extra);
      check(s);
    }
  }
  const s = profile(130);
  feed(s);
  feed(s);
  const q = quoteHouse(s, today);
  assert.ok(q.canBuy);
  assert.equal(quoteHouse(s, tomorrow).canBuy, false);
  const before = check(s);
  assert.equal(buyHouse(s, q.number, q.price, midnight), false);
  assert.deepEqual(s, before);
  assert.ok(buy(s, 2));
  assert.equal(s.balance, 0);
});

test("old saves get the same upgrades once and keep inventory, pity, draw order and all 32 pots", () => {
  for (const version of [1, 2, 3]) {
    const s = profile();
    const old = s.pet.nursery;
    old.version = version;
    delete old.gardenGift;
    for (const k of gardenSeeds) delete old.seeds[k];
    if (version < 3) for (const k of numberSeeds) delete old.seeds[k];
    if (version < 2) for (const k of wishSeeds) delete old.seeds[k];
    old.seeds.gold = 0;
    old.day = today;
    old.misses = 2;
    old.drops = 3;
    old.newest = "lotus";
    old.pots[19] = { id: "prior", seed: "gold", water: 2, last: today };
    old.album = ["gold"];
    const expected = structuredClone(nursery(s));
    const before = check(s);
    assert.equal(quoteHouse(s, today).number, 2);
    assert.deepEqual(s, before);
    assert.ok(buy(s, 2));
    assert.deepEqual(nursery(s), {
      ...expected,
      version: 4,
      extraRooms: [Array(32).fill(false).fill(null, 0, 8)],
    });
    assert.ok(sow(s, 1, "number100", 1));
    assert.ok(sow(s, 2, "rainbow", 1));
    fill(s, 1);
    assert.ok(buy(s, 3));
    const copy = check(s);
    assert.equal(nursery(copy).seeds.number100, 0);
    assert.equal(nursery(copy).seeds.rainbow, 0);
    assert.equal(nursery(copy).seeds.gold, 0);
    assert.equal(
      awardSeed(copy, "repeat", today, () => 0),
      expected.pool[0],
    );
    assert.equal(
      awardSeed(copy, "repeat", today, () => 0),
      null,
    );
    assert.equal(nursery(copy).drops, 4);
    check(copy);
  }
});

test("one watering can covers exactly one room, even with 128 identical thirsty plants", () => {
  let s = profile();
  for (let i = 1; i < 4; i++) {
    assert.ok(buy(s, i + 1));
    fill(s, i);
  }
  nursery(s).seeds.gold = 128;
  for (let h = 0; h < 4; h++)
    for (let i = 0; i < 32; i++) assert.ok(sow(s, i, "gold", h));
  s = check(s);
  const g = nursery(s);
  assert.match(nurseryEntry(g, today), /128盆可以浇水/);
  for (const h of [2, 0, 3, 1]) {
    const prev = structuredClone(g);
    assert.ok(waterPlants(s, "all", today, h));
    const after = check(s);
    assert.equal(waterPlants(s, "all", today, h), false);
    assert.deepEqual(s, after);
    for (let j = 0; j < 4; j++) {
      if (j !== h) assert.deepEqual(housePots(g, j), housePots(prev, j));
      else
        assert.ok(
          housePots(g, j).every((p) => p.last === today && p.water === 1),
        );
    }
    if (h === 2) assert.match(nurseryEntry(g, today), /96盆可以浇水/);
  }
  assert.deepEqual(g.album, []);
  assert.ok(waterPlants(s, 2, tomorrow, 1));
  assert.equal(housePots(g, 1)[2].water, 2);
  assert.deepEqual(g.album, ["gold"]);
  assert.match(nurseryEntry(g, tomorrow), /127盆可以浇水/);
  assert.equal(waterPlants(s, "all", today, 3), false);
  assert.ok(waterPlants(s, "all", tomorrow, 1));
  assert.equal(housePots(g, 3)[2].water, 1);
  assert.equal(housePots(g, 0)[2].water, 1);
  assert.deepEqual(g.album, ["gold"]);
  const token = housePots(g, 1)[2].id;
  assert.ok(arrange(s, 2, 24, 1));
  assert.equal(harvest(s, 24, token, midnight, 0), false);
  assert.ok(harvest(s, 24, token, midnight, 1));
  assert.equal(harvest(s, 24, token, midnight, 1), false);
  assert.equal(s.ledger.at(-1).house, 2);
  assert.equal(s.ledger.at(-1).amount, 1);
  check(s);
});

test("no operation can fall back to a real room for an invalid page, and invalid multi-room backups are rejected", () => {
  const s = profile();
  assert.ok(buy(s, 2));
  assert.ok(sow(s, 0, "moon", 1));
  const g = nursery(s);
  for (const n of [-1, 1.5, 2, 3, 4, NaN, null, "1"]) {
    const before = check(s);
    assert.equal(quotePot(s, today, n).canBuy, false);
    assert.equal(buyPot(s, 8, 2, now, n), false);
    assert.equal(sow(s, 1, "apple", n), false);
    assert.equal(arrange(s, 0, 1, n), false);
    assert.equal(takeBackSeed(s, 0, n), false);
    assert.equal(waterPlants(s, "all", today, n), false);
    assert.equal(harvest(s, 0, g.extraRooms[0][0].id, now, n), false);
    assert.deepEqual(s, before);
  }
  for (const corrupt of [
    (x) => (x.version = 3),
    (x) => (x.version = 5),
    (x) => delete x.extraRooms,
    (x) => (x.extraRooms = []),
    (x) => (x.extraRooms = null),
    (x) => (x.extraRooms = [{}]),
    (x) =>
      (x.extraRooms = Array.from({ length: 4 }, () => Array(32).fill(null))),
    (x) => (x.pots[0] = false),
    (x) => (x.extraRooms[0][4] = false),
    (x) => x.extraRooms[0].pop(),
    (x) => (x.extraRooms[0][0].water = 6),
    (x) => (x.pots[0] = x.extraRooms[0][0]),
    (x) => (x.extraRooms[0][0].seed = "unknown"),
    (x) => x.extraRooms.push(Array(32).fill(null)),
  ]) {
    const clone = structuredClone(g);
    corrupt(clone);
    assert.equal(validNursery(clone), false);
  }
});

test("128 stands suffice to grow all 137 varieties in batches and keep every album entry", () => {
  const s = profile(770, 8),
    g = nursery(s);
  for (let h = 0; h < 4; h++) {
    if (h) assert.ok(buy(s, h + 1));
    fill(s, h);
  }
  assert.equal(s.balance, 2);
  assert.equal(canExpand(g), false);
  const date = (offset) => new Date(now.getTime() + offset * 86400000);
  const grow = (start) => {
    for (let d = 0; d < 5; d++)
      for (let h = 0; h < 4; h++)
        waterPlants(s, "all", dayKey(date(start + d)), h);
  };
  for (const [n, k] of varieties.entries()) {
    g.seeds[k] = 1;
    if (n < 128) assert.ok(sow(s, n % 32, k, Math.floor(n / 32)));
  }
  grow(1);
  assert.equal(g.album.length, 128);
  assert.equal(quoteHouse(s), null);
  for (const [i, k] of varieties.slice(128).entries()) {
    assert.ok(harvest(s, i, g.pots[i].id, date(6)));
    assert.ok(sow(s, i, k));
  }
  grow(7);
  const restored = check(s);
  assert.deepEqual(new Set(nursery(restored).album), new Set(varieties));
  assert.equal(s.ledger.filter((e) => e.kind === "flower-harvest").length, 9);
  assert.equal(houseCount(nursery(restored)), 4);
});
