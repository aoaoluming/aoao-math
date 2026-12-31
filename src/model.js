import { displayLevel } from "./level-order.js";
import { ECONOMY, quoteReward } from "./economy.js";
import { awardSeed, validNursery } from "./seed-catalog.js";
export const VERSION = 1;
export const uid = () =>
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export function dayKey(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function initial() {
  return {
    schemaVersion: VERSION,
    profileId: uid(),
    createdAt: new Date().toISOString(),
    balance: 3,
    pet: { day: dayKey(), fed: 0, weak: false, boarding: false },
    runs: {},
    active: null,
    completed: {},
    events: [],
    ledger: [
      {
        id: "welcome",
        amount: 3,
        reason: "领养礼物",
        at: new Date().toISOString(),
      },
    ],
    muted: false,
  };
}
export function rollDay(s, day = dayKey()) {
  if (day > s.pet.day) {
    s.pet.weak = s.pet.boarding ? false : s.pet.fed < ECONOMY.dailyFood;
    s.pet.fed = 0;
    s.pet.day = day;
  }
  return s;
}
export function feed(s) {
  rollDay(s);
  if (s.balance < 1 || s.pet.fed >= ECONOMY.dailyFood) return false;
  s.balance--;
  s.pet.fed++;
  if (s.pet.fed >= ECONOMY.dailyFood) s.pet.weak = false;
  s.ledger.push({
    id: uid(),
    amount: -1,
    kind: "food",
    reason: "喂月团团",
    at: new Date().toISOString(),
    day: s.pet.day,
    economyVersion: ECONOMY.version,
  });
  return true;
}
export function finish(s, run) {
  if (run.settled || run.failed || s.ledger.some((e) => e?.id === run.id))
    return 0;
  const now = new Date(),
    day = dayKey(now),
    quote = quoteReward(s, run.level, day),
    amount = quote.amount;
  s.balance += amount;
  s.completed[run.level] = (s.completed[run.level] || 0) + 1;
  run.settled = true;
  run.reward = amount;
  run.rewardKind = quote.kind;
  run.finishedAt = now.toISOString();
  const seed = awardSeed(s, quote.kind, day);
  if (seed) run.seed = seed;
  s.ledger.push({
    id: run.id,
    ...(seed ? { seed } : {}),
    amount,
    reason: `第${displayLevel(run.level)}关${quote.label}`,
    kind: quote.kind,
    level: run.level,
    day,
    at: run.finishedAt,
    economyVersion: ECONOMY.version,
  });
  return amount;
}
export function startParty(s, kind) {
  rollDay(s);
  const activity = ECONOMY.activities[kind];
  if (!activity) return false;
  if (s.party && (!s.party.finished || (s.party.play && s.party.play.phase !== "done"))) return false;
  const reserve = Math.max(0, ECONOMY.dailyFood - s.pet.fed);
  if (s.balance < activity.cost + reserve) return false;
  const id = uid();
  s.balance -= activity.cost;
  s.party = { id, kind, version: 2, cost: activity.cost, served: [0, 0, 0], finished: false };
  s.ledger.push({
    id,
    amount: -activity.cost,
    kind: "activity",
    reason: activity.name,
    at: new Date().toISOString(),
    economyVersion: ECONOMY.version,
  });
  return true;
}
export function serveParty(s, index) {
  const p = s.party;
  if (!p || p.finished || index < 0 || index > 2) return false;
  const target = ECONOMY.activities[p.kind].portion;
  if (p.served[index] >= target) return false;
  p.served[index]++;
  if (p.served.every((n) => n === target)) {
    p.finished = true;
    s.memories ??= [];
    s.memories.push({ id: p.id, kind: p.kind, at: new Date().toISOString() });
  }
  return true;
}
export function classify(attempts, hint) {
  return hint >= 2
    ? "演示后完成"
    : hint > 0
      ? "提示后答对"
      : attempts > 1
        ? "独立重试后答对"
        : "首次独立答对";
}
export function validBackup(s) {
  return (
    s?.schemaVersion === VERSION &&
    typeof s.profileId === "string" &&
    (s.friendCursor === undefined ||
      (typeof s.friendCursor?.account === "string" &&
        Number.isSafeInteger(s.friendCursor.seq) && s.friendCursor.seq > 0)) &&
    Number.isInteger(s.balance) &&
    s.balance >= 0 &&
    s.pet &&
    validNursery(s.pet.nursery) &&
    Number.isInteger(s.pet.fed) &&
    s.pet.fed >= 0 &&
    s.pet.fed <= 3 &&
    typeof s.pet.day === "string" &&
    s.runs &&
    s.completed &&
    Array.isArray(s.events) &&
    Array.isArray(s.ledger) &&
    (!s.active || s.runs[s.active])
  );
}
export function csvCell(x) {
  let t = typeof x === "object" ? JSON.stringify(x) : String(x ?? "");
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return '"' + t.replaceAll('"', '""') + '"';
}
