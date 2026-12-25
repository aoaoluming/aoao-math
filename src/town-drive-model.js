import { place, settle, widths, columns } from "./moon-create-model.js";

export const laneWidth = 90,
  lanes = 12,
  roadStart = 528,
  threshold = 300;
export const distance = roadStart - threshold;
export const vehicleHeight = (tall) => (tall ? 150 : 77);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const sampleBridge = () =>
  settle([
    { kind: 0, x: 2 },
    { kind: 0, x: 4 },
    { kind: 3, x: 2 },
    { kind: 1, x: 7 },
    { kind: 1, x: 9 },
    { kind: 4, x: 7 },
    { kind: 4, x: 9 },
    { kind: 3, x: 7 },
  ]);

// One lane is one stud wide. A long brick spans *every* stud it covers.
// The bottom face of the lowest overlapping brick is the real clearance.
export function opening(pieces, lane) {
  let space = Infinity,
    blocker = -1;
  pieces.forEach(({ x, y, kind }, i) => {
    if (lane >= x && lane < x + widths[kind] && y < space) {
      space = y;
      blocker = i;
    }
  });
  return { space, blocker };
}
export function limits(pieces) {
  let low = Infinity,
    high = -Infinity;
  for (const { x, kind } of pieces) {
    low = Math.min(low, x - 2);
    high = Math.max(high, x + widths[kind] + 1);
  }
  return pieces.length ? { low, high } : { low: 0, high: 11 };
}
function initialLane(pieces, view) {
  const center = view.left + Math.floor(columns / 2);
  // Start close to the area selected on the builder. When possible, put
  // the little car in front of a real opening; the player does all driving.
  const ends = new Set();
  for (const { kind, x, y } of pieces) {
    for (let j = 0; j < widths[kind]; j++) if (y > 0) ends.add(x + j);
  }
  const candidates = [...ends].filter(
    (col) =>
      col >= view.left &&
      col < view.left + columns &&
      opening(pieces, col).space > 0,
  );
  return (
    candidates.sort((x, y) => Math.abs(x - center) - Math.abs(y - center))[0] ??
    center
  );
}
export function driveStart(pieces, view, saved) {
  const { low, high } = limits(pieces);
  const valid =
    Number.isSafeInteger(saved?.lane) &&
    saved.lane >= low - lanes &&
    saved.lane <= high + lanes &&
    Number.isSafeInteger(saved.left) &&
    saved.lane >= saved.left &&
    saved.lane < saved.left + lanes;
  const lane = valid ? saved.lane : clamp(initialLane(pieces, view), low, high);
  const left = valid ? saved.left : lane - Math.floor(lanes / 2);
  const tall = valid && saved.tall === true;
  const travel = valid && Number.isFinite(saved.travel) ? saved.travel : 0;
  const trial = driveAt(pieces, { left, tall }, lane, travel, true);
  if (valid && saved.blocked === true) {
    const hit = driveAt(pieces, { left, tall }, lane, distance, true);
    if (hit.blocked >= 0 && hit.travel === travel) return hit;
  }
  return trial;
}
export const laneX = (left, col) => (col - left + 0.5) * laneWidth;
export function driveAt(pieces, base, column, push, release = false) {
  const { left, tall } = base;
  const lane = clamp(Math.round(column), left, left + lanes - 1);
  const { space, blocker } = opening(pieces, lane);
  const height = vehicleHeight(tall);
  const fits = space * laneWidth >= height;
  const stop = distance - Math.max(0, height - space * laneWidth);
  const blocked = !fits && push >= stop;
  const reached = fits && push >= distance - 12;
  let travel = reached ? distance : clamp(push, 0, stop);
  // On release leave a finger's worth of space between roof and obstruction.
  if (blocked && release) travel = Math.max(0, stop - 39);
  return {
    lane,
    left,
    tall,
    travel,
    blocked: blocked ? blocker : -1,
    reached,
    passed: reached && blocker >= 0,
  };
}
export function driveMove(pieces, base, dx, dy, release = false, last = base) {
  const push = clamp(base.travel - dy, 0, distance);
  const entrance = distance - vehicleHeight(base.tall);
  let column = clamp(
    base.lane + dx / laneWidth,
    base.left,
    base.left + lanes - 1,
  );
  const prev = last.steering ?? last.lane;
  if (push > entrance) {
    // Intersect the whole swept segment with the pillars' front edge.
    // A one-frame diagonal flick and a slow push enter the same lane.
    column =
      last.travel >= entrance
        ? last.lane
        : prev +
          ((column - prev) * (entrance - last.travel)) / (push - last.travel);
  }
  const selected =
    Math.abs(column - last.lane) < 0.56 ? last.lane : Math.round(column);
  const car = driveAt(pieces, base, selected, push, release);
  if (!release) {
    car.steering = column;
    car.previewX =
      laneX(base.left, selected) +
      (column - selected) * laneWidth * clamp((entrance - push) / 52, 0, 1);
  }
  return car;
}
export function followCar(pieces, car) {
  const { low, high } = limits(pieces);
  let left = car.left;
  if (car.lane === left && low < left) left = Math.max(low, left - 3);
  else if (car.lane === left + lanes - 1 && high > car.lane)
    left = Math.min(high - lanes + 1, left + 3);
  return { ...car, left };
}
export function moveRoadBrick(pieces, index, dx, point) {
  const p = pieces[index],
    delta = Math.round(dx / laneWidth);
  if (
    !p ||
    !delta ||
    point.x < 0 ||
    point.x > 1080 ||
    point.y < 0 ||
    point.y > threshold + 69
  )
    return null;
  const next = place(pieces, p.kind, p.x + delta + widths[p.kind] / 2, index);
  return next && next.at(-1).y < 3 ? next : null;
}
