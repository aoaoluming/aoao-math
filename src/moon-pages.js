// Play history is already part of each backup. Never move a toy on entry,
// guide replay, a preview or a cancelled gesture. Old saves need no migration.
export const pageSize = 12;

export function toyGroups(keys, events = []) {
  const remaining = new Set(keys);
  const played = [];
  for (let i = events.length - 1; i >= 0 && remaining.size; i--) {
    const e = events[i];
    if (
      e?.type === "pet_interact" &&
      e.part === "moon-box" &&
      e.action === "play" &&
      remaining.delete(e.toy)
    )
      played.push(e.toy);
  }
  return { fresh: [...remaining], played };
}

export function shelfPage(groups, { archive = false, index = 0 } = {}) {
  const { fresh, played } = groups;
  archive = !fresh.length || (archive && played.length > 0);
  const items = archive ? played : fresh;
  const count = Math.ceil(items.length / pageSize);
  index = Math.max(0, Math.min(index, count - 1));
  const previous =
    index > 0
      ? { archive, index: index - 1 }
      : archive && fresh.length
        ? { archive: false, index: Math.ceil(fresh.length / pageSize) - 1 }
        : null;
  const next =
    index + 1 < count
      ? { archive, index: index + 1 }
      : !archive && played.length
        ? { archive: true, index: 0 }
        : null;
  return {
    archive,
    index,
    count,
    previous,
    next,
    keys: items.slice(index * pageSize, (index + 1) * pageSize),
    fresh: fresh.length,
    played: played.length,
  };
}
