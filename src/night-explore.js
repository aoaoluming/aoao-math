// This is the child's collection, not a question. Only the arrangement
// and cloud change here. The lower toy always owns the six-bit selection.
export const nightInvitation = "点小兔，换个摆法。";
export const parkedCloud = 886;
export function positions(n, form = 0) {
  return Array.from({ length: n }, (_, i) => {
    if (form === 1) {
      const first = Math.ceil(n / 2);
      const row = i >= first ? 1 : 0;
      const number = row ? n - first : first;
      return [480 + ((i % first) - (number - 1) / 2) * 130, row ? 108 : 45];
    }
    if (form === 2)
      return [480 + (i - (n - 1) / 2) * 97, i % 2 === 0 ? 52 : 104];
    return [480 + (i - (n - 1) / 2) * 98, 79];
  });
}
export function playWithCloud(d, g, dx, n) {
  if (d.phase !== "free" || n < 2) return;
  if (g.role === "rearrange" && !g.moved) {
    d.formation = ((d.formation ?? 0) + 1) % 3;
  } else if (g.role === "veil") {
    const old = d.cloudX ?? parkedCloud;
    d.cloudX = g.moved
      ? Math.round(Math.min(parkedCloud, Math.max(269, old + dx)))
      : old < 790
        ? parkedCloud
        : positions(n, d.formation).at(-1)[0];
  }
}
