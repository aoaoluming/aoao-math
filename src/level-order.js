// Storage IDs never change: existing learning, progress and ledgers remain attached.
export const GARDEN_LEVEL = 63;
export const displayLevel = (id) =>
  id === GARDEN_LEVEL ? 35 : id >= 35 && id <= 62 ? id + 1 : id;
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

// Keep the original page capacities. The boundaries now count card positions
// rather than permanent level IDs, so every vacancy is filled across pages.
export function adventurePageStarts(count) {
  const starts = [0, 8, 15, 20, 23, 29, 32];
  for (let index = 37; index < count; index += 5) starts.push(index);
  return starts.filter((index) => index < count);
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
