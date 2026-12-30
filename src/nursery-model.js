import { ECONOMY } from "./economy.js";
import { dayKey, rollDay, uid } from "./model.js";
import { reserveForPet } from "./pet-budget.js";
import {
  flowers,
  canExpand,
  emptyHouse,
  housePrice,
  houseCount,
  housePots,
  potCount,
  rackSize,
  ripe,
  thirsty,
  nursery,
} from "./seed-catalog.js";

export { nursery };
const inRack = (i) => Number.isInteger(i) && i >= 0 && i < rackSize;
export const potPrice = (count) =>
  count >= rackSize ? null : count < 16 ? 2 : count < 24 ? 4 : 6;
function budget(s, day, price) {
  const reserve = day > s.pet.day ? ECONOMY.dailyFood : reserveForPet(s);
  const available = Math.max(0, s.balance - reserve);
  return {
    price,
    reserve,
    available,
    canBuy: price !== null && available >= price,
  };
}
export function quotePot(s, day = dayKey(), house = 0) {
  const count = potCount(nursery(s), house);
  return { count, ...budget(s, day, count ? potPrice(count) : null) };
}

export function quoteHouse(s, day = dayKey()) {
  const g = nursery(s);
  if (!canExpand(g)) return null;
  return {
    number: houseCount(g) + 1,
    balance: s.balance,
    ...budget(s, day, housePrice),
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
export function buyHouse(s, number, price, now = new Date()) {
  const day = dayKey(now);
  const offer = quoteHouse(s, day);
  if (!offer?.canBuy || number !== offer.number || price !== offer.price)
    return false;
  const id = "flower-room:" + number;
  if (s.ledger.some((e) => e.id === id)) return false;
  const g = nursery(s);
  rollDay(s, day);
  (g.extraRooms ??= []).push(emptyHouse());
  g.version = 4;
  s.pet.nursery = g;
  wallet(
    s,
    {
      id,
      amount: -price,
      kind: "flower-room",
      house: number,
      reason: `大花房 · 第${number}间花房`,
    },
    now,
  );
  return true;
}

export function buyPot(s, index, price, now = new Date(), house = 0) {
  if (!inRack(index)) return false;
  const day = dayKey(now);
  const g = nursery(s);
  const pots = housePots(g, house);
  const offer = quotePot(s, day, house);
  if (pots?.[index] !== false || !offer.canBuy || offer.price !== price)
    return false;
  rollDay(s, day);
  pots[index] = null;
  s.pet.nursery = g;
  wallet(
    s,
    {
      id: uid(),
      amount: -price,
      kind: "flower-pot",
      house: house + 1,
      slot: index,
      reason: `大花房 · 第${house + 1}间第${offer.count + 1}个花盆`,
    },
    now,
  );
  return true;
}

export function sow(s, index, seed, house = 0) {
  const g = nursery(s);
  const pots = housePots(g, house);
  if (
    !inRack(index) ||
    pots?.[index] !== null ||
    !Object.hasOwn(flowers, seed) ||
    !g.seeds[seed]
  )
    return false;
  g.seeds[seed]--;
  if (g.newest === seed) g.newest = null;
  pots[index] = { id: uid(), seed, water: 0, last: "" };
  s.pet.nursery = g;
  return true;
}

export function takeBackSeed(s, index, house = 0) {
  const g = nursery(s);
  const pots = housePots(g, house);
  const p = pots?.[index];
  if (!inRack(index) || !p || p.water !== 0) return false;
  g.seeds[p.seed] = (g.seeds[p.seed] || 0) + 1;
  pots[index] = null;
  s.pet.nursery = g;
  return true;
}

// A pot can be carried to a bare stand or swapped with another pot.
// Ownership, the plant's last drink and its receipt identity travel together.
export function arrange(s, from, to, house = 0) {
  const g = nursery(s);
  const pots = housePots(g, house);
  if (
    !pots ||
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

// "all" always means the selected house, including on an old single-room save.
// Skipping days never kills a flower and never grants additional water.
export function waterPlants(s, target = "all", day = dayKey(), house = 0) {
  const g = nursery(s);
  const pots = housePots(g, house);
  if (!pots || day < s.pet.day || day < g.day) return false;
  let changed = false;
  pots.forEach((p, i) => {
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

export function harvest(s, index, plantId, now = new Date(), house = 0) {
  const g = nursery(s);
  const pots = housePots(g, house);
  const p = pots?.[index];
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
      house: house + 1,
      seed: p.seed,
      reason: `大花房 · 第${house + 1}间采收${flower.name}`,
    },
    now,
  );
  pots[index] = null;
  s.pet.nursery = g;
  return true;
}
