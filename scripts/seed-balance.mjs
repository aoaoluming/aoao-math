// Run with node scripts/seed-balance.mjs. All profiles are synthetic.
// Pick each ripe plant, or save some on display. Expansion is on demand.
// Never touches a browser profile or account.
import {
  awardSeed,
  newNursery,
  flowers,
  freePots,
  rackSize,
  dropPolicy,
} from "../src/seed-catalog.js";
import { potPrice } from "../src/nursery-model.js";
import { ECONOMY } from "../src/economy.js";

const days = 30,
  samples = 1000;
let x = 248;
function next() {
  x = (Math.imul(1664525, x) + 1013904223) >>> 0;
  return x / 2 ** 32;
}
const dates = Array.from({ length: days }, (_, i) =>
  new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
);
function trial(runs, kind, display, prices = potPrice) {
  const g = newNursery(),
    profile = { pet: { nursery: g } };
  const queue = Object.keys(g.seeds);
  const shelf = g.pots
    .filter(Boolean)
    .map((p) => ({ seed: p.seed, left: flowers[p.seed].days - p.water }));
  const keep = new Set();
  let balance = ECONOMY.welcome,
    pots = freePots,
    income = 0,
    drops = 0,
    spent = 0;
  let firstBuy = 0,
    packed = 0,
    blooming = 0;
  for (let day = 1; day <= days; day++) {
    // Standard four-carrot levels. Rotate through distinct levels for replays.
    balance +=
      kind === "first"
        ? 4 * runs
        : Math.min(ECONOMY.dailyRepeatBudget, 2 * runs);
    balance -= Math.min(balance, ECONOMY.dailyFood);
    for (let i = 0; i < runs; i++) {
      const seed = awardSeed(profile, kind, dates[day - 1], next);
      if (seed) {
        queue.push(seed);
        drops++;
      }
    }
    function fill() {
      while (queue.length && shelf.length < rackSize) {
        if (pots === shelf.length) {
          const cost = prices(pots);
          if (balance < cost) break;
          pots++;
          balance -= cost;
          spent += cost;
          firstBuy ||= day;
        }
        const seed = queue.shift();
        shelf.push({ seed, left: flowers[seed].days - 1 });
      }
    }
    // Water once. Pick. Fill available pots, buying only when needed.
    // New seeds also have their first watering today.
    for (const p of shelf) if (p.left > 0) p.left--;
    for (let i = shelf.length - 1; i >= 0; i--) {
      const p = shelf[i];
      if (p.left) continue;
      if (p.placed || (keep.size < display && !keep.has(p.seed))) {
        p.placed = true;
        keep.add(p.seed);
        continue;
      }
      const amount = flowers[p.seed].yieldCount;
      income += amount;
      balance += amount;
      shelf.splice(i, 1);
    }
    fill();
    if (shelf.length === rackSize) packed ||= day;
    if (keep.size === rackSize) blooming ||= day;
  }
  return {
    drops,
    income,
    spent,
    balance,
    pots,
    planted: shelf.length,
    waiting: queue.length,
    firstBuy,
    packed,
    blooming,
  };
}

const results = [];
for (const [kind, count] of [
  ["repeat", 1],
  ["repeat", 3],
  ["first", 3],
  ["repeat", 8],
  ["repeat", 15],
]) {
  for (const display of [0, rackSize]) {
    const rows = Array.from({ length: samples }, () =>
      trial(count, kind, display),
    );
    const mean = (key) =>
      +(rows.reduce((a, r) => a + r[key], 0) / samples).toFixed(2);
    results.push({
      kind,
      count,
      display,
      drops: mean("drops"),
      income: mean("income"),
      spent: mean("spent"),
      balance: mean("balance"),
      pots: mean("pots"),
      planted: mean("planted"),
      waiting: mean("waiting"),
      firstPurchaseDay: medianDay(rows, "firstBuy"),
      fullDay: medianDay(rows, "packed"),
      allInBloom: medianDay(rows, "blooming"),
    });
  }
}
// Non-finishers count as later than day 30. A null median means that the
// median simulated player hasn't reached the milestone in this window.
function medianDay(rows, key) {
  const sorted = rows.map((r) => r[key] || Infinity).sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const value = (sorted[mid - 1] + sorted[mid]) / 2;
  return Number.isFinite(value) ? value : null;
}
// Compare the same streams of successful levels across three price lists.
const comparison = [0.5, 1, 2].map((scale) => {
  x = 248;
  const rows = Array.from({ length: samples }, () =>
    trial(3, "repeat", rackSize, (n) => potPrice(n) * scale),
  );
  return {
    prices: [8, 16, 24].map((n) => potPrice(n) * scale),
    fullDay: medianDay(rows, "packed"),
    blooming: medianDay(rows, "blooming"),
    percentFull: (100 * rows.filter((r) => r.packed).length) / samples,
    meanPots: +(rows.reduce((n, r) => n + r.pots, 0) / samples).toFixed(2),
  };
});
const total = Array.from({ length: rackSize - freePots }, (_, i) =>
  potPrice(i + freePots),
).reduce((a, b) => a + b, 0);
console.log(
  JSON.stringify(
    { days, samples, dropPolicy, total, results, comparison },
    null,
    2,
  ),
);
