import { chapters, course, isCheckpoint } from "./course.js";
// Storage IDs never change: existing learning, progress and ledgers remain attached.
export const GARDEN_LEVEL = 63;
export const formerNumber = (id) =>
  id === GARDEN_LEVEL ? 35 : id >= 35 && id <= 62 ? id + 1 : id;
export const displayLevel = (id) => course.get(Number(id))?.number ?? id;
export const orderLevels = (list) =>
  [...list].sort((a, b) => displayLevel(a.id) - displayLevel(b.id));

// A reward can be spent later, and today's repeat budget can reset. Neither
// changes which adventures have ever given this child carrots.
export function rewardedLevels({ ledger, runs }) {
  const earned = new Set();
  for (const entry of ledger) {
    if (!Number.isFinite(entry?.amount) || entry.amount <= 0) continue;
    if (entry.kind && entry.kind !== "first" && entry.kind !== "repeat")
      continue;
    // The first saves linked a payment via the run ID, without a level field.
    const level = entry.level ?? runs[entry.id]?.level;
    if (Number.isInteger(level)) earned.add(level);
  }
  for (const run of Object.values(runs)) {
    if (
      run?.settled &&
      !run.failed &&
      Number.isFinite(run.reward) &&
      run.reward > 0
    )
      earned.add(run.level);
  }
  return earned;
}

export function orderHomeLevels(list, state) {
  const earned = rewardedLevels(state);
  const fresh = [],
    again = [];
  for (const level of orderLevels(list))
    (earned.has(level.id) ? again : fresh).push(level);
  return [...fresh, ...again];
}

// Chapter view and reward-first view both fit four cards plus a wide fifth.
export function adventurePageStarts(count) {
  return Array.from({ length: Math.ceil(count / 5) }, (_, i) => i * 5);
}

export function resumePage(list, state) {
  const run = state.runs[state.active];
  if (!run || run.settled || run.failed) return 0;
  const index = orderHomeLevels(list, state).findIndex(
    (l) => l.id === run.level,
  );
  return Math.max(
    0,
    adventurePageStarts(list.length).findLastIndex((start) => start <= index),
  );
}

export const themes = {
  chapter: ["分章玩", "📖"],
  rewards: ["未领奖优先", "🥕"],
  challenges: ["守护战", "🛡️"],
  add: ["加法", "＋", ["add", "more"]],
  sub: ["减法", "−", ["sub", "less"]],
  pattern: ["找规律", "🔴🟡🔴", ["pattern", "order", "spacing"]],
  fill: ["补足和隐藏", "🧩", ["fill", "hidden", "balance"]],
  share: ["分一分", "🍒", ["share", "group", "double", "halves"]],
  count: ["数一数", "🎲", ["count", "record", "sort", "match"]],
  diff: ["比一比", "⚖️", ["compare", "diff", "fit"]],
  shape: [
    "方向和配对",
    "🧤",
    ["pair", "countPairs", "extra", "mirror", "turn", "pipe"],
  ],
  measure: ["量一量", "📏", ["measure", "longer", "units", "cover"]],
  night: ["夜游", "🌙"],
};
export function shelfList(levels, state, mode) {
  if (mode === "chapter") return levels;
  // The three focused paths include their own matching checkpoints. Do not
  // put a mixed bus/add-and-remove story in a subtraction-only path.
  const paths = {
    add: [3, 19, 34, 32, 41],
    sub: [4, 21, 35, 33, 42, 20],
    pattern: [5, 26],
  };
  if (paths[mode])
    return paths[mode].flatMap((n) => levels.filter((l) => l.chapter === n));
  const sorted = orderHomeLevels(levels, state);
  if (mode === "rewards") return sorted;
  if (mode === "night") return sorted.filter((l) => l.id >= 109 && l.id <= 201);
  if (mode === "challenges") return sorted.filter((l) => isCheckpoint(l.id));
  return sorted.filter((l) => themes[mode][2].includes(course.get(l.id).skill));
}
// Keep paging independent from the resume shortcut. The current game wins
// until it ends. Earlier profiles only saved a start time.
export function latestAdventure(state) {
  const valid = (r) =>
    r &&
    !r.settled &&
    !r.failed &&
    r.adventure?.version === 2 &&
    course.has(r.level);
  const active = state.runs[state.active];
  if (valid(active)) return active;
  let last = null;
  const date = (r) => r.lastPlayedAt || r.startedAt || "";
  for (const r of Object.values(state.runs)) {
    if (valid(r) && (!last || date(r) >= date(last))) last = r;
  }
  return last;
}
export function firstChapter(levels, state) {
  const r = state.runs[state.active];
  if (r && course.has(r.level)) {
    const current = course.get(r.level).chapter - 1;
    if (!r.settled || r.failed) return current;
    // Keep all five cards together. When a child jumps ahead by map and
    // finishes that chapter, look forward before looping to earlier gaps.
    for (let n = 0; n < chapters.length; n++) {
      const index = (current + n) % chapters.length;
      const chapter = chapters[index];
      if (
        !state.completed[chapter.gate] ||
        chapter.practice.some(({ id }) => !state.completed[id])
      )
        return index;
    }
    return current;
  }
  const earned = rewardedLevels(state);
  const first = levels.find((l) => !earned.has(l.id));
  return first ? course.get(first.id).chapter - 1 : 0;
}
