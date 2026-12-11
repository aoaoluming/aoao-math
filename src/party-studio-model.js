import { startParty, rollDay } from "./model.js";
import { ECONOMY } from "./economy.js";
export function savedParty(s, kind, partyId = null) {
  if (s.party?.kind === kind && (!partyId || s.party.id === partyId))
    return s.party;
  if (
    s.partyShelves?.[kind] &&
    (!partyId || s.partyShelves[kind].id === partyId)
  )
    return s.partyShelves[kind];
  if (partyId && s.partyAlbums?.[partyId]?.kind === kind)
    return structuredClone(s.partyAlbums[partyId]);
  const memory = (s.memories || [])
    .slice()
    .reverse()
    .find(
      (m) =>
        m.kind === kind &&
        (!partyId || m.id === partyId) &&
        s.ledger.some(
          (e) => e.id === m.id && e.kind === "activity" && e.amount < 0,
        ),
    );
  if (!memory) return null;
  if (s.partyAlbums?.[memory.id]?.kind === kind)
    return structuredClone(s.partyAlbums[memory.id]);
  if (memory.partySnapshot?.kind === kind)
    return structuredClone(memory.partySnapshot);
  return {
    id: memory.id,
    kind,
    version: 2,
    cost: ECONOMY.activities[kind]?.cost,
    served: [0, 0, 0],
    finished: true,
    theme: memory.theme || 0,
    play: {
      version: 1,
      phase: "done",
      fruit: structuredClone(memory.fruit || []),
      icing: structuredClone(memory.icing || []),
      creamColor: 0,
      giftOpen: memory.giftOpen ?? (memory.gifts || []).some((v) => v !== null),
      gifts: structuredClone(memory.gifts || [null, null, null]),
      out: [0, 1, 2],
      stirred: 700,
      bowls: [true, true, true],
    },
  };
}
export function openParty(s, kind, fresh = false, partyId = null) {
  if (!Object.hasOwn(ECONOMY.activities, kind)) return false;
  // Selecting a saved work is always a restore, even with a stale fresh flag.
  if (partyId) fresh = false;
  const found = savedParty(s, kind, partyId);
  if (partyId && !found) return false;
  if (
    found &&
    (!fresh ||
      !found.finished ||
      (found.play?.phase && found.play.phase !== "done"))
  ) {
    if (s.party !== found) {
      const old = s.party;
      s.partyShelves = { ...s.partyShelves };
      if (old) {
        s.partyShelves[old.kind] = old;
        s.partyAlbums = { ...s.partyAlbums, [old.id]: structuredClone(old) };
      }
      s.party = found;
      if (s.partyShelves[kind]?.id === found.id) delete s.partyShelves[kind];
    }
    return { paid: 0, resumed: true };
  }
  rollDay(s);
  const cost = ECONOMY.activities[kind].cost;
  if (s.balance < cost + Math.max(0, ECONOMY.dailyFood - s.pet.fed))
    return false;
  const old = s.party,
    shelves = s.partyShelves;
  const next = { ...shelves };
  if (old) next[old.kind] = old;
  delete s.party;
  s.partyShelves = next;
  if (!startParty(s, kind)) {
    if (old) s.party = old;
    else delete s.party;
    if (shelves === undefined) delete s.partyShelves;
    else s.partyShelves = shelves;
    return false;
  }
  if (found) {
    s.partyAlbums = { ...s.partyAlbums, [found.id]: structuredClone(found) };
    delete s.partyShelves[kind];
  }
  return { paid: cost, resumed: false };
}
export const creamColors = ["#fff5e3", "#e8b4c8", "#b3876e"];
export const cakePoint = (q) =>
  ((q.x - 510) / 184) ** 2 + ((q.y - 330) / 57) ** 2 <= 1;
export function addCream(d, points, color) {
  d.icing ??= [];
  for (const p of points) {
    if (!cakePoint(p)) continue;
    const x = Math.round(p.x / 12) * 12,
      y = Math.round(p.y / 12) * 12;
    const i = d.icing.findIndex((v) => v.x === x && v.y === y);
    const mark = { x, y, color: Math.max(0, Math.min(2, color | 0)) };
    if (i >= 0) d.icing[i] = mark;
    else if (d.icing.length < 320) d.icing.push(mark);
  }
}
export function moveGift(d, kind, to) {
  if (
    !Number.isInteger(kind) ||
    kind < 0 ||
    kind > 2 ||
    (to !== null && (!Number.isInteger(to) || to < 0 || to > 2))
  )
    return false;
  d.gifts ??= [null, null, null];
  if (to !== null)
    for (let i = 0; i < 3; i++) if (d.gifts[i] === to) d.gifts[i] = null;
  d.gifts[kind] = to;
  return true;
}
