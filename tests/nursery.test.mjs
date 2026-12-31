import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  finish,
  feed,
  dayKey,
  validBackup,
  rollDay,
} from "../src/model.js";
import { ECONOMY, quoteReward } from "../src/economy.js";
import { hasPlay } from "../src/cloud.js";
import { rewardedLevels } from "../src/level-order.js";
import {
  newNursery,
  wishSeeds,
  gardenSeeds,
  gardenSheets,
  numberSeeds,
  fruitSeeds,
  validNursery,
  flowers,
  varieties,
  potCount,
  awardSeed,
  dropPolicy,
  thirsty,
  ripe,
} from "../src/seed-catalog.js";
import {
  nursery,
  sow,
  quotePot,
  takeBackSeed,
  buyPot,
  arrange,
  waterPlants,
  harvest,
  potPrice,
} from "../src/nursery-model.js";
import { blossom } from "../src/botany.js";
import { habitat, plantArt, envelope } from "../src/nursery-art.js";
import {
  bagKeys,
  bagView,
  seedPages,
  placeView,
  albumPage,
  numberPage,
  specimenView,
  potOffer,
} from "../src/nursery-view.js";
import { nurseryEntry, seedPrize } from "../src/seed-entry.js";
import { words, nameOf, flavors, fireflyCounts } from "../src/nursery-lines.js";
import { readFileSync } from "node:fs";
import { voicePlan } from "../src/voice-plan.js";

const today = dayKey();
function plus(n) {
  const d = new Date(today + "T02:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}
const day = (n) => dayKey(plus(n));
const fixed = (n) => () => n;
const restore = (s) => JSON.parse(JSON.stringify(s));
const wallet = (s) =>
  assert.equal(
    s.ledger.reduce((a, e) => a + e.amount, 0),
    s.balance,
  );
function saved(amount = 200) {
  const s = initial();
  s.ledger.push({ id: "test", amount: amount - s.balance });
  s.balance = amount;
  return s;
}

test("the new room is optional, with three welcome plants and no migration reward", () => {
  const s = initial(),
    old = restore(s);
  assert.equal(hasPlay(s), false);
  assert.equal(potCount(nursery(s)), 8);
  assert.equal(nursery(s).pots.length, 32);
  assert.deepEqual(bagKeys(nursery(s)), [
    ...wishSeeds,
    "lotus",
    "gold",
    "tulip",
    "hyacinth",
    "glory",
    ...numberSeeds,
    ...gardenSeeds,
  ]);
  assert.deepEqual(s, old);
  s.pet.dewGarden = { pick: 3, flowers: 8 };
  const before = restore(s.pet.dewGarden);
  assert.equal(sow(s, 1, "lotus"), true);
  assert.equal(hasPlay(s), true);
  assert.ok(validBackup(restore(s)));
  assert.deepEqual(s.pet.dewGarden, before);
  assert.equal(s.ledger.length, 1);
  assert.equal(s.events.length, 0);
  assert.equal(s.balance, 3);
});

test("first successful completion drops once, even with a cloned run ID; failures never roll", () => {
  const s = initial(),
    fail = { id: "failed", level: 1, failed: true };
  assert.equal(finish(s, fail), 0);
  assert.equal(s.pet.nursery, undefined);
  const r = { id: "1", level: 1 };
  assert.equal(finish(s, r), 3);
  assert.equal(nursery(s).seeds[r.seed], 1);
  assert.equal(s.ledger.at(-1).seed, r.seed);
  assert.ok(seedPrize(r).includes(flowers[r.seed].name));
  assert.equal(bagKeys(nursery(s))[0], r.seed);
  assert.ok(nurseryEntry(nursery(s), today).includes(flowers[r.seed].name));
  assert.equal(r.rewardKind, "first");
  const before = restore(s);
  assert.equal(finish(s, r), 0);
  assert.equal(finish(s, { id: r.id, level: 1 }), 0);
  assert.deepEqual(s, before);
  assert.equal(sow(s, 1, r.seed), true);
  assert.equal(nursery(s).newest, null);
  wallet(s);
});

test("a legacy profile can get its first pack on a zero-carrot replay", () => {
  const s = initial();
  s.completed[1] = 4;
  s.ledger.push({
    id: "previous",
    day: today,
    level: 2,
    amount: 8,
    kind: "repeat",
  });
  s.balance += 8;
  const r = { id: "first-day", level: 1 };
  assert.equal(finish(s, r), 0);
  assert.ok(flowers[r.seed]);
  assert.equal(r.rewardKind, "repeat");
  assert.equal(s.balance, 11);
  assert.equal(s.ledger.length, 3);
  wallet(s);
});

test("drop thresholds, a two-miss safety net across days and a shared four-pack limit", () => {
  const s = initial();
  assert.ok(awardSeed(s, "repeat", today, fixed(0.999)));
  assert.equal(awardSeed(s, "first", today, fixed(0.6)), null);
  assert.equal(awardSeed(s, "repeat", day(1), fixed(0.4)), null);
  assert.ok(awardSeed(s, "repeat", day(1), fixed(0.999)));
  assert.ok(awardSeed(s, "first", day(1), fixed(0.599)));
  assert.ok(awardSeed(s, "repeat", day(1), fixed(0.399)));
  assert.ok(awardSeed(s, "first", day(1), fixed(0)));
  assert.equal(nursery(s).drops, dropPolicy.daily);
  const snapshot = restore(s);
  for (let i = 0; i < 99; i++)
    assert.equal(
      awardSeed(s, "repeat", day(1), () => {
        throw Error("should not roll");
      }),
      null,
    );
  assert.equal(awardSeed(s, "first", today, fixed(0)), null);
  assert.deepEqual(s, snapshot);
  assert.ok(awardSeed(s, "repeat", day(2), fixed(0.01)));
  assert.equal(nursery(s).drops, 1);
});

test("shuffle bag covers all 137 without a duplicate, including all starter packets", () => {
  const s = initial();
  const g = (s.pet.nursery = newNursery());
  const found = new Set([
    ...Object.keys(g.seeds),
    ...g.pots.filter(Boolean).map((p) => p.seed),
  ]);
  assert.equal(found.size, 97);
  for (let i = 0; i < 40; i++) {
    const seed = awardSeed(s, "first", day(Math.floor(i / 4)), fixed(0.53));
    assert.ok(seed && !found.has(seed));
    found.add(seed);
  }
  assert.equal(found.size, 137);
  assert.equal(g.pool.length, 0);
  const secondRound = new Set();
  for (let i = 0; i < 137; i++)
    secondRound.add(
      awardSeed(s, "repeat", day(10 + Math.floor(i / 4)), fixed(0.06)),
    );
  assert.equal(secondRound.size, 137);
  assert.equal(g.pool.length, 0);
  assert.equal(validBackup(restore(s)), true);
});

test("all 250 old first payments stay at 1,002, and replays still share eight", () => {
  const s = initial();
  assert.equal(Object.keys(ECONOMY.levels).length, 250);
  let first = 0,
    again = 0;
  for (let i = 1; i <= 250; i++)
    first += finish(s, { level: i, id: "new" + i });
  for (let i = 1; i <= 250; i++)
    again += finish(s, { level: i, id: "repeat" + i });
  assert.equal(first, 1002);
  assert.equal(again, 8);
  assert.equal(s.ledger.length, 501);
  assert.equal(s.ledger.filter((x) => x.seed).length, 4);
  assert.equal(quoteReward(s, 1, today).amount, 0);
  assert.ok(harvest(s, 0, "welcome-sunflower"));
  assert.equal(quoteReward(s, 1, today).amount, 0);
  assert.equal(s.ledger.at(-1).kind, "flower-harvest");
  assert.equal(rewardedLevels(s).size, 250);
  assert.ok(validBackup(restore(s)));
  wallet(s);
});

test("pots require an empty stand, the displayed price, and unspent pet food", () => {
  const s = initial();
  assert.deepEqual(quotePot(s), {
    count: 8,
    reserve: 2,
    available: 1,
    price: 2,
    canBuy: false,
  });
  assert.equal(buyPot(s, 8, 2), false);
  assert.equal(s.pet.nursery, undefined);
  assert.ok(harvest(s, 0, "welcome-sunflower"));
  assert.equal(s.balance, 5);
  assert.equal(buyPot(s, 1, 2), false);
  assert.equal(buyPot(s, 8, 1), false);
  assert.ok(buyPot(s, 8, 2));
  assert.equal(buyPot(s, 8, 2), false);
  assert.equal(buyPot(s, 9, 2), false);
  assert.ok(feed(s));
  assert.ok(feed(s));
  assert.equal(s.balance, 1);
  assert.equal(s.ledger.filter((x) => x.kind === "flower-pot").length, 1);
  assert.equal(rewardedLevels(s).size, 0);
  wallet(s);
});

test("opening a pot offer before midnight cannot spend the next day's ration", () => {
  const s = saved(4);
  feed(s);
  feed(s);
  assert.equal(quotePot(s).canBuy, true);
  assert.equal(quotePot(s, day(1)).canBuy, false);
  assert.equal(buyPot(s, 8, 2, plus(1)), false);
  assert.equal(s.balance, 2);
  assert.equal(s.pet.nursery, undefined);
});

test("fill all 32 positions for 96; moving a pot retains its receipt and last watering", () => {
  const s = saved(),
    count = s.ledger.length;
  for (let i = 8; i < 32; i++) {
    assert.equal(potPrice(i), i < 16 ? 2 : i < 24 ? 4 : 6);
    assert.equal(buyPot(s, i, potPrice(i)), true);
  }
  assert.equal(s.balance, 104);
  assert.equal(s.ledger.length, count + 24);
  assert.equal(quotePot(s).canBuy, false);
  assert.equal(quotePot(s).price, null);
  assert.equal(buyPot(s, 32, null), false);
  assert.equal(buyPot(s, 0, null), false);
  assert.equal(potCount(nursery(s)), 32);
  assert.ok(sow(s, 31, "hyacinth"));
  assert.ok(waterPlants(s, 31));
  const original = structuredClone(nursery(s).pots[31]);
  assert.ok(arrange(s, 31, 0));
  assert.equal(waterPlants(s, 0), false);
  assert.deepEqual(nursery(s).pots[0], original);
  assert.equal(harvest(s, 0, "welcome-sunflower"), false);
  assert.ok(harvest(s, 31, "welcome-sunflower"));
  assert.ok(validBackup(s));
  wallet(s);
});

test("sowing, rearranging, returning and watering are reversible only until the first drink", () => {
  const s = initial();
  for (const key of ["__proto__", "not-a-flower", "rose", "constructor"])
    assert.equal(sow(s, 1, key), false);
  for (const i of [-1, 1.5, 32, 0, 8, "0", null])
    assert.equal(sow(s, i, "tulip"), false);
  assert.equal(s.pet.nursery, undefined);
  assert.ok(sow(s, 1, "gold"));
  assert.equal(sow(s, 1, "tulip"), false);
  assert.equal(sow(s, 3, "gold"), false);
  assert.ok(arrange(s, 1, 30));
  assert.equal(nursery(s).pots[1], false);
  assert.equal(potCount(nursery(s)), 8);
  assert.ok(takeBackSeed(s, 30));
  assert.equal(takeBackSeed(s, 30), false);
  assert.ok(sow(s, 30, "gold"));
  assert.ok(waterPlants(s, 30));
  assert.equal(takeBackSeed(s, 30), false);
  assert.equal(waterPlants(s, 30), false);
  assert.equal(harvest(s, 30, nursery(s).pots[30].id), false);
  assert.equal(s.ledger.length, 1);
  assert.deepEqual(s.events, []);
});

test("all 137 varieties pass every growth stage, survive a skipped week and harvest only once", () => {
  const s = initial();
  let expected = s.balance;
  const g = (s.pet.nursery = newNursery());
  g.album = [];
  g.pots = g.pots.map((_, i) => (i < 8 ? null : false));
  let offset = 0;
  for (const f of Object.values(flowers)) {
    g.seeds[f.id] = 2;
    assert.ok(sow(s, 1, f.id));
    const token = g.pots[1].id;
    assert.ok(thirsty(g.pots[1], day(offset)));
    assert.ok(waterPlants(s, "all", day(offset)));
    assert.ok(!waterPlants(s, 1, day(offset)));
    assert.equal(g.pots[1].water, 1);
    offset += 7;
    assert.equal(g.pots[1].water, 1);
    assert.equal(harvest(s, 1, token), false);
    for (let n = 2; n <= f.days; n++, offset++) {
      assert.ok(waterPlants(s, 1, day(offset)));
      assert.equal(g.pots[1].water, n);
      assert.ok(!waterPlants(s, 1, day(offset - 1)));
      assert.equal(validBackup(restore(s)), true);
    }
    assert.ok(ripe(g.pots[1]) && g.album.includes(f.id));
    assert.ok(!waterPlants(s, 1, day(offset + 50)));
    assert.ok(harvest(s, 1, token, plus(offset)));
    assert.equal(g.pots[1], null);
    expected += f.yieldCount;
    assert.equal(s.balance, expected);
    assert.equal(s.ledger.at(-1).amount, f.yieldCount);
    assert.equal(harvest(s, 1, token), false);
    assert.ok(sow(s, 1, f.id));
    assert.equal(harvest(s, 1, token), false);
    assert.ok(takeBackSeed(s, 1));
  }
  assert.equal(g.album.length, 137);
  assert.equal(s.ledger.length, 138);
  assert.equal(hasPlay(s), true);
  assert.equal(validBackup(restore(s)), true);
  wallet(s);
});

test("one press covers all 32 without fast-forwarding, including a new plant on harvest day", () => {
  const s = saved();
  for (let i = 8; i < 32; i++) buyPot(s, i, potPrice(i));
  const g = nursery(s);
  g.seeds.gold = 60;
  assert.ok(harvest(s, 0, g.pots[0].id));
  for (let i = 0; i < 32; i++) if (!g.pots[i]) assert.ok(sow(s, i, "gold"));
  assert.ok(waterPlants(s));
  assert.equal(waterPlants(s), false);
  const reloaded = restore(s);
  assert.equal(waterPlants(reloaded, 1, day(-1)), false);
  assert.ok(waterPlants(reloaded, "all", day(1)));
  const old = reloaded.pet.nursery.pots[31].id;
  assert.ok(harvest(reloaded, 31, old, plus(1)));
  assert.ok(sow(reloaded, 31, "gold"));
  assert.ok(waterPlants(reloaded, "all", day(1)));
  assert.equal(waterPlants(reloaded, "all", day(1)), false);
  assert.equal(reloaded.pet.nursery.pots[31].water, 1);
  assert.equal(harvest(reloaded, 31, old, plus(1)), false);
  rollDay(reloaded, day(5));
  assert.equal(waterPlants(reloaded, 31, day(2)), false);
  wallet(reloaded);
});

test("reject malformed backup pots, duplicate plants, invalid flowers, prices and water levels", () => {
  const invalid = [
    (g) => (g.version = 4),
    (g) => g.pots.push(null),
    (g) => (g.pots[0].seed = "unknown"),
    (g) => (g.pots[0].last = 7),
    (g) => (g.pots[2].water = 5),
    (g) => (g.pots[0].id = ""),
    (g) => (g.pots[3] = g.pots[0]),
    (g) => g.album.push("sunflower"),
    (g) => (g.seeds.lotus = -1),
    (g) => (g.seeds.gold = 2.5),
    (g) => (g.seeds.bad = 1),
    (g) => g.pool.push("constructor"),
    (g) => (g.drops = 5),
    (g) => (g.misses = 3),
    (g) => (g.pots[0] = false),
    (g) => (g.newest = "__proto__"),
  ];
  assert.ok(validNursery(undefined));
  assert.equal(validNursery(null), false);
  for (const corrupt of invalid) {
    const s = initial();
    s.pet.nursery = newNursery();
    corrupt(s.pet.nursery);
    assert.equal(validBackup(restore(s)), false);
  }
});

function previousGarden() {
  const s = saved(18);
  const g = (s.pet.nursery = newNursery());
  g.version = 1;
  delete g.gardenGift;
  for (const k of [...wishSeeds, ...numberSeeds, ...gardenSeeds])
    delete g.seeds[k];
  g.seeds.lotus = 3;
  g.seeds.gold = 0;
  g.pots[1] = { id: "older", seed: "gold", water: 1, last: today };
  g.newest = "lotus";
  g.day = today;
  g.drops = 2;
  g.misses = 1;
  g.pool = ["bells", "rose", "orchid"];
  g.album = ["sunflower", "lotus", "gold"];
  return s;
}
test("v1 receives wishes and numbers once without changing the current deck or past growth", () => {
  let s = previousGarden();
  const before = restore(s);
  assert.ok(validBackup(s));
  assert.equal(nursery(s).version, 3);
  assert.equal(nursery(s).seeds.rainbow, 1);
  assert.equal(nursery(s).seeds.moon, 1);
  assert.deepEqual(s, before);
  assert.equal(sow(s, 1, "rainbow"), false);
  assert.deepEqual(s, before);
  assert.equal(sow(s, 3, "rainbow"), true);
  s = restore(s);
  const g = nursery(s);
  assert.ok(validBackup(s));
  assert.equal(g.version, 3);
  for (const k of numberSeeds) assert.equal(g.seeds[k], 1);
  for (const key of ["newest", "pool", "album", "day", "drops", "misses"])
    assert.deepEqual(g[key], before.pet.nursery[key]);
  for (const [k, n] of Object.entries(before.pet.nursery.seeds))
    assert.equal(g.seeds[k], n);
  for (const [i, p] of before.pet.nursery.pots.entries())
    if (i !== 3) assert.deepEqual(g.pots[i], p);
  assert.equal(g.seeds.rainbow, 0);
  for (const k of wishSeeds.slice(1)) assert.equal(g.seeds[k], 1);
  assert.equal(sow(s, 4, "rainbow"), false);
  assert.equal(takeBackSeed(s, 3), true);
  assert.equal(nursery(restore(s)).seeds.rainbow, 1);
  assert.deepEqual(s.ledger, before.ledger);
  assert.deepEqual(s.completed, before.completed);
  assert.deepEqual(s.events, before.events);
});
test("a level completion before visiting the new room upgrades old saves and retains pity and cap", () => {
  let s = previousGarden();
  assert.equal(awardSeed(s, "repeat", today, fixed(0.91)), null);
  assert.equal(s.pet.nursery.version, 3);
  assert.equal(nursery(s).misses, 2);
  assert.equal(awardSeed(s, "repeat", today, fixed(0.99)), "orchid");
  assert.equal(sow(s, 3, "grape"), true);
  s = restore(s);
  assert.equal(awardSeed(s, "first", today, fixed(0.01)), "bells");
  assert.equal(awardSeed(s, "first", today, fixed(0.01)), null);
  assert.equal(s.pet.nursery.seeds.grape, 0);
  assert.equal(s.pet.nursery.seeds.apple, 1);
  assert.equal(s.pet.nursery.drops, 4);
  const g = s.pet.nursery;
  g.pool = [];
  assert.equal(awardSeed(s, "repeat", day(1), fixed(0)), "rainbow");
  assert.equal(g.pool.length, 136);
  assert.equal(g.seeds.rainbow, 2);
  wallet(s);
});

test("v2 adds numbers and garden seeds, retains used wishes and explicit zeros, and never replaces a used gift", () => {
  const s = previousGarden();
  const old = s.pet.nursery;
  old.version = 2;
  old.seeds.rainbow = 0;
  old.seeds.moon = 4;
  const original = restore(s);
  assert.equal(
    Object.keys(nursery(s).seeds).length,
    Object.keys(old.seeds).length + 13 + 64,
  );
  assert.equal(nursery(s).seeds.icecream, undefined);
  assert.equal(nursery(s).seeds.rainbow, 0);
  assert.equal(nursery(s).seeds.moon, 4);
  assert.equal(sow(s, 0, "number0"), false);
  assert.deepEqual(s, original);
  assert.ok(sow(s, 3, "number0"));
  const next = restore(s);
  assert.equal(nursery(next).seeds.number0, 0);
  assert.equal(nursery(next).version, 3);
  assert.equal(sow(next, 4, "number0"), false);
  for (const [key, count] of Object.entries(old.seeds))
    assert.equal(nursery(next).seeds[key], count);
  for (const key of ["album", "day", "drops", "pool", "misses", "newest"])
    assert.deepEqual(next.pet.nursery[key], old[key]);
  assert.deepEqual(next.ledger, original.ledger);
  assert.equal(validBackup(next), true);
  assert.ok(takeBackSeed(next, 3));
  assert.equal(nursery(next).seeds.number0, 1);
  assert.deepEqual(nursery(next).pots, old.pots);
  old.seeds.number1 = 0;
  old.seeds.number2 = 4;
  assert.equal(nursery(original).seeds.number2, 1);
  assert.equal(nursery({ pet: { nursery: old } }).seeds.number1, 0);
  assert.equal(nursery({ pet: { nursery: old } }).seeds.number2, 4);
});

test("numbers form one illustrated page and three stable trays, including zero and the last position in 100", () => {
  const g = newNursery();
  const expected = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 20, 99, 100];
  assert.deepEqual(
    numberSeeds.map((k) => flowers[k].number),
    expected,
  );
  assert.equal(numberPage, 5);
  const { html } = albumPage(g, numberPage);
  assert.deepEqual(
    Array.from(html.matchAll(/data-specimen="([^"]+)"/g), (m) => m[1]),
    numberSeeds,
  );
  assert.equal(
    numberSeeds.reduce((sum, k) => sum + flowers[k].yieldCount, 0),
    26,
  );
  assert.equal(
    numberSeeds.reduce((sum, k) => sum + flowers[k].days, 0),
    46,
  );
  assert.deepEqual(
    seedPages(g)
      .slice(-3)
      .map((page) => page.map((k) => flowers[k].number)),
    [expected.slice(0, 5), expected.slice(5, 10), expected.slice(10)],
  );
  g.seeds.number2 = 0;
  g.newest = "number100";
  assert.deepEqual(seedPages(g)[0], ["number20", "number99", "number100"]);
  assert.deepEqual(seedPages(g).at(-2), [
    "number1",
    "number3",
    "number4",
    "number5",
  ]);
  assert.deepEqual(seedPages(g).at(-1), numberSeeds.slice(5, 10));
  assert.match(nurseryEntry(g, today), /数字花 100/);
  assert.equal(newNursery().pool.length, 40);
  assert.ok(!validNursery({ ...g, album: ["number10"] }));
});

test("each pond actually draws its quantity, in fives and tens for large blooms, with no phantom zero", () => {
  const g = newNursery();
  for (const k of numberSeeds) {
    const f = flowers[k],
      { html } = specimenView(k, null, today, g);
    assert.match(html, /data-grow="choose"/);
    assert.doesNotMatch(html, /data-grow="harvest"/);
    assert.equal((html.match(/class="glow-bug"/g) || []).length, f.number);
    assert.equal(html.includes('class="missing-fly"'), f.number === 99);
    assert.equal(html.includes('class="pond-fish"'), f.number === 0);
    const groups = Array.from(
      html.matchAll(/data-flies="(\d+)"/g),
      (m) => +m[1],
    );
    assert.equal(
      groups.reduce((n, c) => n + c, 0),
      f.number,
    );
    const reachable = new Set([0]);
    for (const group of groups) {
      assert.ok(
        group === (f.number < 10 ? 1 : 10) || (group === 9 && f.number === 99),
      );
      for (const n of [...reachable]) reachable.add(n + group);
    }
    for (const n of reachable) if (n) assert.ok(fireflyCounts[n], k + " " + n);
    const steps = new Set();
    for (let water = 0; water <= f.days; water++) {
      const p = { seed: k, water, last: today };
      steps.add(plantArt(p));
      const view = specimenView(k, p, today, g).html;
      assert.equal(view.includes('data-grow="pond"'), water === f.days);
      assert.equal(view.includes('data-grow="harvest"'), water === f.days);
      assert.doesNotMatch(view, /data-grow="(choose|compare)"/);
    }
    assert.equal(steps.size, f.days + 1);
    g.seeds[k] = 0;
    assert.doesNotMatch(
      specimenView(k, null, today, g).html,
      /data-grow="choose"/,
    );
  }
  assert.equal(fireflyCounts[99], "亮了九十九只。");
  assert.equal(fireflyCounts[100], "亮了一百只。");
  assert.equal(nameOf.number0, "这是数字零。");
});
test("the first two trays and album share the same twelve named plants with distinct mature art and a balanced yield", () => {
  const g = newNursery();
  assert.deepEqual(
    wishSeeds.map((k) => flowers[k].name),
    [
      "彩虹花",
      "月亮花",
      "香蕉",
      "苹果",
      "草莓",
      "葡萄",
      "泡泡花",
      "风车花",
      "小伞花",
      "灯笼花",
      "纸船花",
      "冰淇淋花",
    ],
  );
  assert.deepEqual(fruitSeeds, ["banana", "apple", "strawberry", "grape"]);
  const ids = (html, attr) =>
    Array.from(
      html.matchAll(new RegExp("data-" + attr + '="([a-z]+)"', "g")),
      (m) => m[1],
    );
  assert.deepEqual(ids(albumPage(g, 0).html, "specimen"), wishSeeds);
  assert.deepEqual(
    ids(bagView(g, 0, null, today).html, "seed"),
    wishSeeds.slice(0, 6),
  );
  assert.deepEqual(
    ids(bagView(g, 1, null, today).html, "seed"),
    wishSeeds.slice(6),
  );
  assert.equal(
    wishSeeds.reduce((n, k) => n + flowers[k].yieldCount, 0),
    24,
  );
  assert.equal(
    wishSeeds.reduce((n, k) => n + flowers[k].days, 0),
    42,
  );
  assert.equal(
    varieties.reduce((n, k) => n + flowers[k].yieldCount, 0),
    274,
  );
  assert.equal(habitat("grape"), "vine");
  assert.equal(habitat("boat"), "pond");
  for (const k of wishSeeds) {
    const f = flowers[k],
      seen = new Set();
    assert.equal(specimenView(k, null, today).message, words[k]);
    for (let water = 0; water <= f.days; water++) {
      const p = { seed: k, water, id: "new", last: today };
      const art = plantArt(p, { detail: true });
      seen.add(art);
      if (water === f.days) {
        assert.ok(ripe(p));
        assert.match(specimenView(k, p, today).html, /data-grow="harvest"/);
        if (fruitSeeds.includes(k))
          assert.match(placeView(p, 0, today, false, 2).name, /成熟了/);
      }
    }
    assert.equal(seen.size, f.days + 1, k);
  }
});

test("using one wish keeps the other seed pages stable, with the newest reward easy to find", () => {
  const g = newNursery();
  const [first, toys, original, ...numbers] = seedPages(g);
  g.seeds.rainbow = 0;
  assert.deepEqual(seedPages(g), [first.slice(1), toys, original, ...numbers]);
  g.seeds.daisy = 1;
  g.newest = "daisy";
  const pages = seedPages(g);
  assert.deepEqual(pages[0], ["daisy", ...original]);
  assert.deepEqual(pages[1], first.slice(1));
  assert.deepEqual(pages[2], toys);
  assert.equal(new Set(pages.flat()).size, bagKeys(g).length);
  assert.deepEqual(seedPages({ ...g, seeds: {} }), []);
});

test("the illustrated catalogue covers every stage, packet and album page", () => {
  const g = newNursery(),
    all = new Set();
  assert.equal(varieties.length, 137);
  assert.equal(habitat("lotus"), "pond");
  assert.equal(habitat("waterlily"), "pond");
  assert.equal(habitat("cactus"), "sand");
  for (const k of ["clematis", "wisteria", "glory"])
    assert.equal(habitat(k), "vine");
  for (const [i, k] of varieties.entries()) {
    const f = flowers[k];
    all.add(blossom(k));
    const theme = gardenSheets.findIndex(({ seeds }) => seeds.includes(k));
    const page =
      theme >= 0
        ? numberPage + 1 + theme
        : f.number == null
          ? Math.floor(i / 12)
          : numberPage;
    assert.match(
      albumPage(g, page).html,
      new RegExp('data-specimen="' + k + '"'),
    );
    assert.match(specimenView(k, null, today).html, /data-grow="book-back"/);
    assert.ok(
      !specimenView(k, null, today).html.includes('data-grow="harvest"'),
    );
    for (let n = 0; n <= f.days; n++) {
      const p = { seed: k, water: n, id: "a", last: n ? today : "" };
      const art =
        plantArt(p, { today }) +
        placeView(p, 1, today, false, 2).art +
        envelope(k);
      assert.doesNotMatch(art, /NaN|undefined|Infinity|<script/);
      if (n === f.days)
        assert.match(specimenView(k, p, today).html, /data-grow="harvest"/);
    }
  }
  assert.equal(all.size, varieties.length);
  assert.match(bagView(g, 2, null, today).html, /data-seed="lotus"/);
  assert.match(potOffer(quotePot(initial())).html, /disabled/);
  const files = JSON.parse(
    readFileSync(new URL("../assets/audio/manifest.json", import.meta.url)),
  );
  for (const intro of Object.values(nameOf)) {
    for (const prompt of [
      "gather",
      "full",
      "pick",
      "plant",
      "chooseFlower",
      "watch",
      "ripple",
      "blow",
      "sleep",
      "visitor",
      "hearts",
      "lantern",
      "chime",
      "fruitSleep",
      "fireflies",
      "shortRow",
      "rows",
      "pondEmpty",
      "another",
      ...wishSeeds,
    ])
      assert.ok(
        voicePlan(intro + words[prompt], files).length >= 2,
        intro + words[prompt],
      );
  }
  for (const key of [
    ...Object.values(words),
    ...Object.values(nameOf),
    ...Object.values(fireflyCounts),
    ...flavors,
  ]) {
    const file = files[key];
    assert.ok(file, key);
    assert.ok(
      readFileSync(new URL("../assets/audio/" + file, import.meta.url)).length >
        1400,
    );
  }
});
