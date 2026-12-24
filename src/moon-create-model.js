export const widths = [1, 1, 2, 3, 1, 2, 1];
export const columns = 12,
  rows = 6;
// Each brick rests on the highest stud under its footprint. Replay in
// placement order so removing a support settles all dependent bricks.
export function settle(pieces) {
  const top = Array(columns).fill(0),
    out = [];
  for (const p of pieces) {
    if (!p || !Number.isInteger(p.kind) || !Number.isInteger(p.x)) continue;
    const { x, kind } = p,
      w = widths[kind];
    if (!w || x < 0 || x + w > columns) continue;
    const y = Math.max(...top.slice(x, x + w));
    if (y >= rows) continue;
    top.fill(y + 1, x, x + w);
    out.push({ x, y, kind });
  }
  return out;
}
export function place(pieces, kind, column, remove = -1) {
  const rest = pieces.filter((_, i) => i !== remove);
  const x = Math.max(
    0,
    Math.min(columns - widths[kind], Math.round(column - widths[kind] / 2)),
  );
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
        [10, 26, 48].includes(s.w) &&
        Array.isArray(s.p) &&
        s.p.length >= 2 &&
        s.p.length % 2 === 0 &&
        s.p.every((n) => Number.isInteger(n) && n >= 0 && n <= 1200),
    );
  });
}
