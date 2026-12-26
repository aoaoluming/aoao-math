// A bead follows the actual leaf, including when its slope changes in transit.
// World units are shared with the SVG. Positive tilt drains to the right.
export const capacity = 6;
export const slope = 0.235;
export const leaves = [
  { x: 600, y: 193, length: 204 },
  { x: 398, y: 337, length: 155 },
  { x: 802, y: 337, length: 155 },
];
export const pots = [220, 600, 980];
export const wishes = [
  [2, 2, 2],
  [1, 3, 2],
  [3, 1, 2],
  [1, 2, 3],
  [2, 3, 1],
  [2, 1, 3],
  [3, 2, 1],
  [1, 4, 1],
  [4, 1, 1],
  [1, 1, 4],
];
export const tick = 1 / 120;
const center = 600,
  cloudY = 103,
  lip = 502,
  bead = 18;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const triple = (a, test) => Array.isArray(a) && a.length === 3 && a.every(test);
const total = (a) => a[0] + a[1] + a[2];
export const inCloud = (b) => capacity - total(b.water) - Number(!!b.drop);
export function matched(b) {
  return !b.drop && wishes[b.goal]?.every((n, i) => n === b.water[i]) === true;
}
export const currentBoard = (g) => g[g.mode];
// Use one layout for painting the water and counting individual beads.
export function beadSlots(b, i) {
  const want = wishes[b.goal]?.[i];
  const count = Math.max(b.water[i], want || 0);
  const pitch = Math.min(56, 174 / Math.max(count - 1, 1));
  return Array.from({ length: count }, (_, k) => ({
    x: (k - (count - 1) / 2) * pitch,
    filled: k < b.water[i],
    extra: k >= want,
  }));
}
// Keep adjoining targets continuous as the row packs down to six beads.
// An empty wish ring must never count as its filled neighbour.
export function countBead(slots, offset) {
  if (!slots.length) return -1;
  const reach = slots.length > 1 ? (slots[1].x - slots[0].x) / 2 : 30;
  return slots.findIndex(
    ({ x, filled }) => filled && Math.abs(x - offset) <= reach,
  );
}
export function newBed(goal = -1) {
  return {
    goal,
    water: [0, 0, 0],
    side: [-1, -1, 1],
    spring: [false, false, false],
    drop: null,
    queue: 0,
    history: [],
  };
}
function pose(b) {
  return {
    goal: b.goal,
    water: [...b.water],
    side: [...b.side],
    spring: [...b.spring],
  };
}
function validPose(b, wish) {
  return (
    !!b &&
    (wish
      ? Number.isInteger(b.goal) && b.goal >= 0 && b.goal < wishes.length
      : b.goal === -1) &&
    triple(b.water, (x) => Number.isInteger(x) && x >= 0) &&
    total(b.water) <= capacity &&
    triple(b.side, (x) => x === 1 || x === -1) &&
    triple(b.spring, (x) => typeof x === "boolean")
  );
}
function dropData(d) {
  if (!d || !Number.isInteger(d.row) || d.row < 0 || d.row > 2) return null;
  const { row, u, v, y, rolling } = d;
  const l = leaves[row];
  if (
    ![u, v, y].every(Number.isFinite) ||
    typeof rolling !== "boolean" ||
    Math.abs(v) > 1100
  )
    return null;
  if (rolling && Math.abs(u) > l.length) return null;
  if (
    !rolling &&
    (Math.abs(u) > l.length + 3 || y < cloudY || y > lip || v < 0)
  )
    return null;
  return { row, u, v, y, rolling };
}
function restoreBed(raw, wish) {
  if (!validPose(raw, wish)) return newBed(wish ? 0 : -1);
  const bed = { ...newBed(), ...pose(raw) };
  if (inCloud(bed) > 0) bed.drop = dropData(raw.drop);
  if (bed.drop && Number.isInteger(raw.queue))
    bed.queue = clamp(raw.queue, 0, inCloud(bed));
  if (Array.isArray(raw.history))
    bed.history = raw.history
      .slice(-18)
      .filter((s) => validPose(s, wish))
      .map(pose);
  return bed;
}
export function restoreGarden(raw) {
  const g = raw?.version === 1 ? raw : {};
  const flowers =
    Number.isInteger(g.flowers) &&
    g.flowers > 0 &&
    g.flowers < 1 << wishes.length
      ? g.flowers
      : 0;
  const pick =
    Number.isInteger(g.pick) &&
    g.pick >= 0 &&
    g.pick < wishes.length &&
    flowers & (1 << g.pick)
      ? g.pick
      : wishes.findIndex((_, i) => flowers & (1 << i));
  return {
    version: 1,
    mode: g.mode === "wish" ? "wish" : "free",
    free: restoreBed(g.free, false),
    wish: restoreBed(g.wish, true),
    flowers,
    pick,
    seen: Number.isInteger(g.seen) ? g.seen & 63 : 0,
  };
}
function remember(b) {
  b.history.push(pose(b));
  if (b.history.length > 18) b.history.shift();
}
export function undo(b) {
  const prev = b.history.pop();
  if (!prev) return false;
  Object.assign(b, prev, { drop: null, queue: 0 });
  return true;
}
export function newWish(g) {
  const b = g.wish;
  if (!matched(b)) return false;
  remember(b);
  b.goal = (b.goal + 1) % wishes.length;
  b.water = [0, 0, 0];
  return true;
}
export function steer(b, i, dir) {
  if (!leaves[i] || Math.abs(dir) !== 1 || b.side[i] === dir) return false;
  // Steering a moving droplet belongs to its launch, so undo never restores
  // an orphaned droplet that would immediately water a pot again.
  if (!b.drop) remember(b);
  if (b.drop?.rolling && b.drop.row === i) b.drop.v = 0;
  b.side[i] = dir;
  return true;
}
export function flipMode(b, i) {
  if (!leaves[i]) return false;
  if (!b.drop) remember(b);
  b.spring[i] = !b.spring[i];
  return true;
}
export function takeBack(b, i) {
  if (!b.water[i]) return false;
  if (!b.drop) remember(b);
  b.queue = 0;
  b.water[i]--;
  return true;
}
export function refill(b) {
  if (b.drop || !total(b.water)) return false;
  remember(b);
  b.water = [0, 0, 0];
  b.queue = 0;
  return true;
}
export function pour(b) {
  if (inCloud(b) <= b.queue) return false;
  if (!b.drop) launch(b);
  else b.queue++;
  return true;
}
function launch(b) {
  remember(b);
  b.drop = { row: 0, u: 0, y: cloudY, v: 0, rolling: false };
}
// A wet bead sticks to the lip and then drips vertically, rather than
// flying across the lower leaf. Landing is based on that same lip.
export function tip(i, dir) {
  const l = leaves[i];
  return [
    l.x + dir * l.length * Math.cos(slope),
    l.y + l.length * Math.sin(slope),
  ];
}
export function beadPoint(b, angles = b.side.map((s) => s * slope)) {
  const d = b.drop;
  if (!d) return null;
  const l = leaves[d.row];
  return d.rolling
    ? [
        l.x + d.u * Math.cos(angles[d.row]),
        l.y + d.u * Math.sin(angles[d.row]) - bead,
      ]
    : [l.x + d.u, d.y];
}
const fallG = 2910,
  rollG = 4560;
// At 120 Hz the rolling bead moves less than half its radius
// between contact checks. Never step over a transfer or an automatic turn.
export function step(g) {
  const b = currentBoard(g),
    d = b.drop;
  if (!d) return;
  const i = d.row,
    l = leaves[i],
    theta = b.side[i] * slope;
  if (!d.rolling) {
    d.v += fallG * tick;
    d.y += d.v * tick;
    const out = i !== 0 && Math.abs(d.u) > 100;
    if (out) {
      if (d.y < lip) return;
      const x = l.x + d.u;
      const pot = x < 400 ? 0 : x < 800 ? 1 : 2;
      b.water[pot]++;
      g.seen |= 1;
      b.drop = null;
      const bloom = matched(b);
      if (bloom) {
        if (g.pick < 0) g.pick = b.goal;
        g.flowers |= 1 << b.goal;
      }
      if (b.queue > 0) {
        b.queue--;
        launch(b);
      }
      return { type: "water", pot, bloom };
    }
    if (d.y + bead < l.y + d.u * Math.tan(theta)) return;
    d.rolling = true;
    d.u /= Math.cos(theta);
    d.v = 0;
    return { type: "touch", i };
  }
  d.v += (rollG * Math.sin(theta) - d.v * 0.38) * tick;
  d.u += d.v * tick;
  if (Math.abs(d.u) < l.length) return;
  const to = Math.sign(d.u);
  const x = l.x + to * l.length * Math.cos(theta);
  d.y = l.y + to * l.length * Math.sin(theta) - bead;
  if (!i) d.row = to < 0 ? 1 : 2;
  d.u = x - leaves[d.row].x;
  d.v = 0;
  d.rolling = false;
  if (b.spring[i]) b.side[i] *= -1;
  return { type: "drip", i, flip: b.spring[i] };
}
export function aimLeaf(i, initial, from, to) {
  const l = leaves[i],
    dx = to.x - from.x,
    dy = to.y - from.y;
  // Follow the touched end; a child can also slide across the blade.
  if (Math.abs(dx) > Math.max(34, Math.abs(dy) * 1.3))
    return clamp((to.x - l.x) / 65, -1, 1);
  const arm = from.x < l.x ? -1 : 1;
  return clamp(initial + (arm * dy) / 39, -1, 1);
}
export function hitGarden(b, p) {
  const { x, y } = p;
  if (Math.abs(x - center) <= 175 && y >= 4 && y <= 130)
    return { part: "cloud" };
  for (const [i, l] of leaves.entries()) {
    const dx = x - l.x,
      dy = y - l.y;
    if (Math.abs(dx) <= 43 && dy >= 15 && dy <= 82)
      return { part: "spring", i };
    if (
      Math.abs(dx) <= l.length + 32 &&
      Math.abs(dy - dx * Math.tan(b.side[i] * slope)) < 48
    )
      return { part: "leaf", i };
  }
  for (const [i, cx] of pots.entries()) {
    if (Math.abs(x - cx) <= 139 && y >= 415 && y <= 620)
      return { part: "pot", i };
  }
  if (x >= 20 && x <= 250 && y >= 53 && y <= 310) return { part: "rabbit" };
  if (x >= 947 && x <= 1140 && y >= 48 && y <= 261) return { part: "album" };
}
