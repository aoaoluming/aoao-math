export const widths = [1, 1, 2, 3, 1, 2, 1];
export const columns = 18,
  rows = 9;
// Each brick rests on the highest stud under its footprint. Replay in
// placement order so removing a support settles all dependent bricks.
export function settle(pieces) {
  const top = new Map(),
    out = [];
  for (const p of pieces) {
    if (!p || !Number.isInteger(p.kind) || !Number.isSafeInteger(p.x)) continue;
    const { x, kind } = p,
      w = widths[kind];
    if (!w) continue;
    let y = 0;
    for (let i = 0; i < w; i++) y = Math.max(y, top.get(x + i) || 0);
    for (let i = 0; i < w; i++) top.set(x + i, y + 1);
    out.push({ x, y, kind });
  }
  return out;
}
export function place(pieces, kind, column, remove = -1) {
  const rest = pieces.filter((_, i) => i !== remove);
  const x = Math.round(column - widths[kind] / 2);
  const next = settle([...rest, { kind, x }]);
  return next.length === rest.length + 1 ? next : null;
}
export const ink = [
  "#523b65",
  "#ed526a",
  "#ff9046",
  "#f7ca36",
  "#34bb90",
  "#4196ec",
  "#9863dd",
];
export function book(raw) {
  return Array.from({ length: 3 }, (_, i) => {
    const page = raw?.[i];
    if (!Array.isArray(page)) return [];
    return page.filter(
      (s) =>
        s &&
        Number.isInteger(s.c) &&
        ink[s.c] &&
        [8, 10, 19, 26, 48].includes(s.w) &&
        Array.isArray(s.p) &&
        s.p.length >= 2 &&
        s.p.length % 2 === 0 &&
        s.p.every((n) => Number.isInteger(n) && n >= 0 && n <= 1200),
    );
  });
}

// The camera moves after release only. Signed columns preserve old coordinates.
export function follow(list, left = -3, bottom = 0) {
  if (!list.length) return { left: -3, bottom: 0 };
  const { x, y, kind } = list.at(-1);
  if (x <= left) left = x - 2;
  else if (x + widths[kind] >= left + columns)
    left = x + widths[kind] + 2 - columns;
  if (y < bottom) bottom = Math.max(0, y - 2);
  else if (y >= bottom + rows - 1) bottom = y + 2 - rows;
  return { left, bottom };
}

// Never recover an in-progress drag, destructive tool or an empty stale viewport.
export function workView(list, raw) {
  if (
    Number.isSafeInteger(raw?.left) &&
    Number.isSafeInteger(raw.bottom) &&
    raw.bottom >= 0 &&
    list.some(
      ({ kind, x, y }) =>
        x + widths[kind] > raw.left &&
        x < raw.left + columns &&
        y >= raw.bottom &&
        y < raw.bottom + rows,
    )
  ) {
    return { left: raw.left, bottom: raw.bottom };
  }
  return follow(list);
}

export function brush(raw) {
  return {
    color: Number.isInteger(raw?.color) && ink[raw.color] ? raw.color : 1,
    size: raw?.size === 8 ? 8 : 19,
    mirror: raw?.mirror === true,
    stamp: raw?.stamp === true,
  };
}
