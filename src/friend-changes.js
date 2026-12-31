import {
  flowers,
  nursery,
  housePots,
  houseCount,
  ripe,
} from "./seed-catalog.js";
import { ECONOMY } from "./economy.js";

// The account still has one writer for ordinary play. Visitors contribute
// small ordered changes, never a second copy of a child's entire save.
export function lastChange(state, account) {
  const cursor = state?.friendCursor;
  return cursor?.account === account ? cursor.seq : 0;
}

function find(g, id, seed) {
  for (let h = 0; h < houseCount(g); h++) {
    const pots = housePots(g, h);
    const i = pots.findIndex(
      (p) => p && p.id === id && (!seed || p.seed === seed),
    );
    if (i >= 0) return { pots, i, plant: pots[i] };
  }
}

function bloom(g, seed) {
  if (!g.album.includes(seed)) g.album.push(seed);
}

function applyFlower(state, e) {
  const g = (state.pet.nursery = nursery(state));
  const f = flowers[e.seed];
  switch (e.kind) {
    case "garden.water":
      for (const { id, seed } of e.plants) {
        const p = find(g, id, seed)?.plant;
        // The owner may already have watered today, moved it or taken it back.
        if (!p || ripe(p) || p.last >= e.day) continue;
        p.last = e.day;
        p.water++;
        if (ripe(p)) bloom(g, seed);
      }
      break;
    case "garden.picked":
    case "garden.sent": {
      const source = find(g, e.id, e.seed);
      if (source) source.pots[source.i] = null;
      // A restored backup can still have this flower in the box even
      // though it was subsequently placed and given away or picked.
      const boxed =
        g.gifts?.findIndex(
          (gift) => gift.id === e.id && gift.seed === e.seed,
        ) ?? -1;
      if (boxed >= 0) g.gifts.splice(boxed, 1);
      // A disconnected device may have harvested the same flower locally.
      // Never silently erase a purchase, a ledger entry, or a learning record.
      const harvest = state.ledger.find((r) => r.id === "flower:" + e.id);
      const correction = "flower-return:" + e.seq;
      if (harvest && !state.ledger.some((r) => r.id === correction)) {
        if (state.balance < harvest.amount)
          throw Object.assign(Error("这朵花已经被摘走，请核对进度。"), {
            status: 409,
          });
        state.balance -= harvest.amount;
        state.ledger.push({
          id: correction,
          amount: -harvest.amount,
          kind: "flower-return",
          seed: e.seed,
          at: e.at,
          day: e.day,
          economyVersion: ECONOMY.version,
          reason: "大花房 · 同一朵花已由朋友先摘走",
        });
      }
      break;
    }
    case "garden.harvest": {
      const id = "friend-harvest:" + e.seq;
      if (state.ledger.some((r) => r.id === id)) break;
      state.balance += f.yieldCount;
      state.ledger.push({
        id,
        amount: f.yieldCount,
        kind: "friend-harvest",
        seed: e.seed,
        at: e.at,
        day: e.day,
        economyVersion: ECONOMY.version,
        reason: "朋友的花房 · 摘走" + f.name,
      });
      break;
    }
    case "garden.gift": {
      const id = "gift-" + e.seq;
      const gifts = (g.gifts ??= []);
      if (
        !gifts.some((p) => p.id === id) &&
        !find(g, id) &&
        !state.ledger.some((r) => r.id === "flower:" + id)
      )
        gifts.push({ id, seed: e.seed, from: e.name });
      break;
    }
    default:
      throw Error("请刷新后再试。");
  }
}

// Replaying a response, or receiving it after a newer one, is harmless.
export function applyChanges(state, account, changes) {
  if (!changes.length) return false;
  // Don't partially acknowledge a batch when the device has already
  // spent a conflicting offline harvest. Other game objects stay live.
  const draft = {
    friendCursor: state.friendCursor,
    pet: { nursery: structuredClone(state.pet.nursery) },
    ledger: state.ledger.slice(),
    balance: state.balance,
  };
  for (const e of changes) {
    if (e.seq <= lastChange(draft, account)) continue;
    applyFlower(draft, e);
    draft.friendCursor = { account, seq: e.seq };
  }
  if (state.friendCursor === draft.friendCursor) return false;
  state.friendCursor = draft.friendCursor;
  state.pet.nursery = draft.pet.nursery;
  state.balance = draft.balance;
  state.ledger = draft.ledger;
  return true;
}

export function placeGift(state, id, house, index) {
  const g = nursery(state);
  const pots = housePots(g, house);
  const at = g.gifts?.findIndex((gift) => gift.id === id) ?? -1;
  if (at < 0 || !Number.isInteger(index) || pots?.[index] !== null)
    return false;
  const [gift] = g.gifts.splice(at, 1);
  pots[index] = { ...gift, water: flowers[gift.seed].days, last: "" };
  bloom(g, gift.seed);
  state.pet.nursery = g;
  return true;
}
