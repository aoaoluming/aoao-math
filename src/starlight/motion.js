const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function dropPosition(x, y, mirror, width, height) {
  // Offset the lifted sample above a finger. Both that visible sample and
  // the fingertip count. The highlighted area is also the release target.
  const cx = clamp(x, 60, width - 60);
  const cy = clamp(y - 52, 54, height - 54);
  const inside = (px, py, margin) =>
    px >= mirror.left - margin &&
    px <= mirror.right + margin &&
    py >= mirror.top - margin &&
    py <= mirror.bottom + margin;
  const onscreen = x >= 0 && x < width && y >= 0 && y < height;
  return { cx, cy, hit: onscreen && (inside(cx, cy, 14) || inside(x, y, 0)) };
}

// Reverse immediately when a little hand changes direction.
export function strokeAfter(previous = 0, delta) {
  if (!delta) return previous;
  const sameDirection = Math.sign(delta) === Math.sign(previous);
  return clamp((sameDirection ? previous : 0) + delta, -96, 96);
}
