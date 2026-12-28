import { ECONOMY } from "./economy.js";
import { dayKey, rollDay, uid } from "./model.js";
import { reserveForPet } from "./pet-budget.js";
import {
  flowers,
  potCount,
  rackSize,
  ripe,
  thirsty,
  newNursery,
} from "./seed-catalog.js";

// Reading the room should not turn an untouched guest into a played profile.
export const nursery = (s) => s.pet.nursery ?? newNursery();
const inRack = (i) => Number.isInteger(i) && i >= 0 && i < rackSize;
export const potPrice = (count) =>
  count >= rackSize ? null : count < 16 ? 2 : count < 24 ? 4 : 6;
export function quotePot(s, day = dayKey()) {
  const count = potCount(nursery(s));
  const price = potPrice(count);
  const reserve = day > s.pet.day ? ECONOMY.dailyFood : reserveForPet(s);
  const available = Math.max(0, s.balance - reserve);
  return {
    count,
    price,
    reserve,
    available,
    canBuy: price !== null && available >= price,
  };
}

function wallet(s, entry, now) {
  s.balance += entry.amount;
  s.ledger.push({
    ...entry,
    at: now.toISOString(),
    day: dayKey(now),
    economyVersion: ECONOMY.version,
  });
}

// Confirm exactly the price and place the player saw, even across midnight.
export function buyPot(s, index, price, now = new Date()) {
  if (!inRack(index)) return false;
  const day = dayKey(now);
  const g = nursery(s);
  const offer = quotePot(s, day);
  if (g.pots[index] !== false || !offer.canBuy || offer.price !== price)
    return false;
  rollDay(s, day);
  g.pots[index] = null;
  s.pet.nursery = g;
  wallet(
    s,
    {
      id: uid(),
      amount: -price,
      kind: "flower-pot",
      slot: index,
      reason: `大花房 · 第${offer.count + 1}个花盆`,
    },
    now,
  );
  return true;
}

export function sow(s, index, seed) {
  const g = nursery(s);
  if (
    !inRack(index) ||
    g.pots[index] !== null ||
    !Object.hasOwn(flowers, seed) ||
    !g.seeds[seed]
  )
    return false;
  g.seeds[seed]--;
  if (g.newest === seed) g.newest = null;
  g.pots[index] = { id: uid(), seed, water: 0, last: "" };
  s.pet.nursery = g;
  return true;
}

export function takeBackSeed(s, index) {
  const g = nursery(s);
  const p = g.pots[index];
  if (!inRack(index) || !p || p.water !== 0) return false;
  g.seeds[p.seed] = (g.seeds[p.seed] || 0) + 1;
  g.pots[index] = null;
  s.pet.nursery = g;
  return true;
}

// A pot can be carried to a bare stand or swapped with another pot.
// Ownership, the plant's last drink and its receipt identity travel together.
export function arrange(s, from, to) {
  const g = nursery(s);
  const pots = g.pots;
  if (
    !inRack(from) ||
    !inRack(to) ||
    from === to ||
    pots[from] === false ||
    pots[from] === pots[to]
  )
    return false;
  [pots[from], pots[to]] = [pots[to], pots[from]];
  s.pet.nursery = g;
  return true;
}

// One press, one dated change, one save regardless of the number of flowers.
// Skipping days never kills a flower and never grants additional water.
export function waterPlants(s, target = "all", day = dayKey()) {
  const g = nursery(s);
  if (day < s.pet.day || day < g.day) return false;
  let changed = false;
  g.pots.forEach((p, i) => {
    if ((target !== "all" && i !== target) || !thirsty(p, day)) return;
    p.water++;
    p.last = day;
    changed = true;
    if (ripe(p) && !g.album.includes(p.seed)) g.album.push(p.seed);
  });
  if (changed) {
    rollDay(s, day);
    s.pet.nursery = g;
  }
  return changed;
}

export function harvest(s, index, plantId, now = new Date()) {
  const g = nursery(s);
  const p = g.pots[index];
  if (!inRack(index) || !ripe(p) || p.id !== plantId) return false;
  const id = "flower:" + plantId;
  if (s.ledger.some((e) => e.id === id)) return false;
  const flower = flowers[p.seed];
  wallet(
    s,
    {
      id,
      amount: flower.yieldCount,
      kind: "flower-harvest",
      seed: p.seed,
      reason: `大花房 · 采收${flower.name}`,
    },
    now,
  );
  g.pots[index] = null;
  s.pet.nursery = g;
  return true;
}
