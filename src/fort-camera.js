import { fork, grip, viewScale } from "./fort-physics.js";

export const unit = (v) => Math.max(0, Math.min(1, v));
export const ease = (v) => unit(v) ** 2 * (3 - 2 * unit(v));
const mix = (a, b, t) => a + (b - a) * t;
export const project = (view, point) => ({
  x: view.x + point.x * view.k,
  y: view.y + point.y * view.k,
});
export const unproject = (view, point) => ({
  x: (point.x - view.x) / view.k,
  y: (point.y - view.y) / view.k,
});
export function panorama(s) {
  const k = viewScale(s.wave);
  return { k, x: grip.x - k * fork.x, y: grip.y - k * fork.y };
}
export function blendView(a, b, t) {
  return { k: mix(a.k, b.k, t), x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
}

// Start moving the camera slightly ahead of the top and bottom limits.
// A hard clamp would make a high arc look flat at its apex.
function verticalFrame(y) {
  if (y < 162) return 126 + 36 * Math.exp((y - 162) / 36);
  if (y > 427) return 463 - 36 * Math.exp((427 - y) / 36);
  return y;
}

// Follow only a bird that is already in flight. This curve controls where
// it appears on the screen, never its motion or which object it strikes.
export function chase(s, bird) {
  const home = panorama(s);
  if (bird.x <= fork.x) return home;
  const distance = s.yard - fork.x;
  const t = unit((bird.x - fork.x) / distance);
  const travel = ease(t);
  const extra = Math.max(0, bird.x - s.yard);
  // Keep both the missed castle and a long landing in frame. The camera
  // pulls back only once the bird has actually crossed the roof.
  const k = mix(home.k, 0.68, travel) - 0.245 * ease((extra - 230) / 1020);
  // Hermite interpolation matches the stationary camera at both ends.
  // The bird keeps moving right even while the view is closing in.
  const x =
    grip.x +
    (646 - grip.x) * travel +
    distance * t * (1 - t) * ((1 - t) * home.k - t * 0.68);
  const cameraX = x + 196 * (1 - Math.exp((-extra * 0.68) / 196)) - k * bird.x;
  const focusY = mix(home.y + s.base * home.k, 435, travel);
  const y = verticalFrame(focusY + k * (bird.y - s.base)) - k * bird.y;
  return { k, x: cameraX, y };
}

export function rangeCamera(field, slot) {
  const world = field.querySelector("[data-fort-map]");
  const hills = field.querySelector("[data-fort-hills]");
  const home = panorama(slot);
  let view = home;
  function show(next) {
    view = next;
    world.setAttribute(
      "transform",
      `translate(${view.x} ${view.y}) scale(${view.k})`,
    );
    hills.setAttribute(
      "transform",
      `translate(${0.095 * (view.x - home.x)} ${0.09 * (view.y - home.y)})`,
    );
  }
  show(home);
  return {
    home,
    show,
    current: () => view,
    follow: (bird) => show(chase(slot, bird)),
    rewind: (from, t) => show(blendView(from, home, ease(t))),
  };
}
