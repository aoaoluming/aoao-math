import { clamp } from "./moon-art.js";
import { segment } from "./moon-outdoor.js";

// Feet, not the centre of the rabbit, are the anchor on the path.
export const stops = [
  [251, 363],
  [499, 283],
  [790, 303],
];
export const parking = [
  [157, 409],
  [413, 321],
  [693, 329],
];
export const blooms = [
  [84, 217],
  [187, 181],
  [290, 229],
];
export const caps = [
  [406, 407],
  [521, 433],
  [632, 394],
];
export const butterflyHome = [553, 146];
export const sun = [877, 85];
export const at = (x, y, [cx, cy], rx, ry = rx) =>
  Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1;
export const inPond = (x, y) => at(x, y, [865, 421], 183, 88);
function waterContact([x, y], b) {
  if (inPond(...b)) return b;
  // Project in unit-circle space so fast glancing strokes hit the same
  // ellipse as a slow stroke, including those crossing only the narrow edge.
  const dx = (b[0] - x) / 183,
    dy = (b[1] - y) / 88;
  const t = clamp(
    (((865 - x) * dx) / 183 + ((421 - y) * dy) / 88) / (dx * dx + dy * dy || 1),
    0,
    1,
  );
  const p = [x + (b[0] - x) * t, y + (b[1] - y) * t];
  return inPond(...p) ? p : null;
}
export function feet(x, y) {
  const bottom = clamp(y, 223, 468);
  // Ease into the narrower space occupied by the raft near the right shore.
  return [clamp(x, 83, 917 - clamp(bottom - 284, 0, 51)), bottom];
}
export function onEar([x, y]) {
  // Try each ear before lifting the butterfly. At the edge of the garden,
  // keep the visible wings inside the board and away from other controls.
  const anchors = [...stops, sun, ...blooms];
  let best,
    high = -Infinity;
  for (const [dx, dy] of [
    [43, 154],
    [-43, 154],
    [34, 180],
    [-34, 180],
    [63, 169],
    [-63, 169],
    [30, 206],
    [-30, 206],
  ]) {
    const p = [x + dx, y - dy];
    if (p[0] < 66 || p[0] > 912 || p[1] < 55) continue;
    const space = Math.min(
      ...anchors.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])),
    );
    const score =
      Math.min(96, space) -
      Math.abs(dy - 154) * 0.35 -
      Math.abs(Math.abs(dx) - 43) * 0.26;
    if (score > high) {
      best = p;
      high = score;
    }
  }
  return best;
}
export const wingPosition = (s) => (s.friend ? onEar(s.pos) : s.wing);
// Search within the actual water ellipse. Keep space around the touch,
// the rabbit's feet and the other fish, even at the right edge of the pond.
const waterPoints = [];
for (let y = 360; y <= 484; y += 8)
  for (let x = 714; x <= 930; x += 8)
    if (at(x, y, [865, 421], 151, 66)) waterPoints.push([x, y]);
export function schoolPositions(pos, target) {
  const [x, y] = pos;
  const afloat = inPond(x, y);
  const available = waterPoints.filter(
    (p) =>
      !at(...p, [x, y - 72], 85, 108) && !(afloat && at(...p, pos, 109, 49)),
  );
  const avoid = (p) =>
    (!afloat && at(...p, [800, 417], 92, 39)) || at(...p, [915, 374], 65, 38);
  const preferred = [
    [760, 385],
    [880, 466],
    [918, 427],
  ];
  const slots = [];
  const dir = target?.[0] < 846 ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    const [a, b] = target
      ? [target[0] + dir * [59, 112, 53][i], target[1] + [-36, 4, 44][i]]
      : preferred[i];
    let best,
      low = Infinity;
    for (const p of available) {
      const score =
        Math.hypot(a - p[0], b - p[1]) +
        (target && at(...p, target, 56, 43) ? 430 : 0) +
        (avoid(p) ? 650 : 0) +
        (p[0] > 910 ? 44 : 0) +
        slots.reduce((total, [x, y]) => {
          const separation = Math.hypot((p[0] - x) / 65, (p[1] - y) / 36);
          return total + Math.max(0, 1 - separation) * 8000;
        }, 0);
      if (score < low) {
        best = p;
        low = score;
      }
    }
    slots.push(best);
  }
  // In a narrow strip near the bank an attractive first spot can leave
  // too little room for the last fish. Spread the group from the far bank.
  const separated = (p, q) => !at(...p, q, 60, 31);
  if (slots.some((p, i) => !separated(p, slots[(i + 1) % 3]))) {
    const spread = [];
    for (const p of available) {
      if (spread.every((q) => separated(p, q))) spread.push(p);
      if (spread.length === 3) return spread;
    }
  }
  return slots;
}
const safePoint = (p) =>
  Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const flowerIndex = (i) => Number.isInteger(i) && i >= 0 && i < 3;

export function recallWalk(pet) {
  const w = pet.gardenWalk?.version === 1 ? pet.gardenWalk : {};
  const spot = flowerIndex(pet.lastStop) ? pet.lastStop : null;
  const pos = safePoint(w.pos) ? feet(...w.pos) : parking[spot] || [101, 439];
  return {
    version: 1,
    pos: [...pos],
    night: w.night === true,
    open: Number.isInteger(w.open) ? w.open & 7 : 0,
    flower: flowerIndex(w.flower) ? w.flower : null,
    friend: w.friend === true,
    wing: safePoint(w.wing) ? restWing(...w.wing) : [...butterflyHome],
  };
}

function restWing(x, y) {
  // A resting butterfly must not take over a flower, footprint or the sun.
  const p = [clamp(x, 78, 917), clamp(y, 67, 255)];
  if (at(...p, sun, 115)) return [743, 112];
  const bud = blooms.find((f) => at(...p, f, 90, 89));
  if (bud) return [bud[0], bud[1] - 93];
  const mark = stops.find((f) => at(...p, f, 103, 98));
  if (mark) return [mark[0], mark[1] - 110];
  return p;
}
export function targetAt(s, x, y) {
  const [bx, by] = s.pos;
  if (at(x, y, wingPosition(s), s.friend ? 42 : 63, s.friend ? 40 : 54))
    return "wing";
  if (at(x, y, [bx, by - 83], 47, 38)) return "bunny";
  if (at(x, y, sun, 60)) return "sky";
  const foot = stops.findIndex((p) => at(x, y, p, 49, 43));
  if (foot >= 0) return "stop" + foot;
  if (blooms.some((p) => at(x, y, p, 56, 59))) return "flower";
  if (caps.some((p) => at(x, y, p, 54, 54))) return "music";
  if (at(x, y, [bx, by - 78], 69, 98)) return "bunny";
  if (inPond(x, y)) return "pond";
  return y < 223 ? "empty" : "path";
}
export function beginWalk(s, x, y) {
  return {
    base: s,
    next: structuredClone(s),
    kind: targetAt(s, x, y),
    start: [x, y],
    previous: [x, y],
    hit: new Set(),
    activeCap: -1,
    notes: 0,
    moved: false,
    lastStop: null,
    events: [],
    water: null,
  };
}

function encounter(g, kind, i = null) {
  const s = g.next;
  const key = kind + i;
  if (kind !== "note" && g.hit.has(key)) return;
  g.hit.add(key);
  if (kind === "petal") {
    s.open ^= 1 << i;
    // The garden can close and bloom again. The picked colour stays in hand.
    s.flower = i;
    g.lastStop = 0;
  }
  if (kind === "friend") {
    s.friend = true;
    g.lastStop = 1;
  }
  if (kind === "note") {
    g.notes++;
    g.activeCap = i;
  }
  if (kind === "splash") g.lastStop = 2;
  g.events.push({ kind, i });
}

// Test the complete segment, including sparse and very quick touch streams.
function sweep(g, a, b) {
  const s = g.next;
  const crosses = (p, r) => segment(...p, ...a, ...b) <= r;
  const byTravel = (hits) =>
    hits.sort(
      (p, q) =>
        Math.hypot(p[0] - a[0], p[1] - a[1]) -
        Math.hypot(q[0] - a[0], q[1] - a[1]),
    );
  if (g.kind !== "music")
    for (const p of byTravel(blooms.filter((p) => crosses(p, 57))))
      encounter(g, "petal", blooms.indexOf(p));
  if (g.kind !== "flower")
    for (const p of byTravel(caps.filter((p) => crosses(p, 54)))) {
      const i = caps.indexOf(p);
      if (g.activeCap !== i) encounter(g, "note", i);
    }
  if (g.activeCap !== -1 && !at(...b, caps[g.activeCap], 64)) g.activeCap = -1;
  if (g.kind === "flower" || g.kind === "music" || g.kind === "pond") return;
  if (
    !s.friend &&
    (crosses(s.wing, 64) ||
      segment(...s.wing, a[0], a[1] - 109, b[0], b[1] - 109) < 65)
  )
    encounter(g, "friend");
  const contact = waterContact(a, b);
  if (contact) {
    g.water = [clamp(contact[0], 706, 966), clamp(contact[1], 359, 475)];
    encounter(g, "splash");
  }
}
export function moveWalk(g, x, y) {
  const s = g.next,
    [a, b] = g.start;
  const d = Math.hypot(x - a, y - b);
  if (!g.moved && d < 8) return;
  g.moved = true;
  if (g.kind === "empty") return;
  if (g.kind === "sky") {
    if (!at(x, y, sun, 67) || d > 27) g.leftSun = true;
    return;
  }
  if (g.kind === "wing") {
    s.friend = false;
    s.wing = [clamp(x, 57, 943), clamp(y - 36, 49, 454)];
    g.nearEar = at(...s.wing, onEar(s.pos), 104, 110);
    g.lastStop = 1;
  } else if (g.kind === "pond") {
    g.water = [clamp(x, 711, 966), clamp(y, 357, 477)];
    encounter(g, "splash");
  } else if (g.kind === "flower" || g.kind === "music") {
    sweep(g, g.previous, [x, y]);
  } else {
    const from = s.pos;
    // The first few pixels lift the rabbit out from under the finger.
    const grip = g.kind === "bunny" ? Math.max(0, 1 - d / 109) : 0;
    s.pos = feet(
      x + (g.base.pos[0] - a) * grip,
      y + (g.base.pos[1] - b) * grip,
    );
    sweep(g, g.kind === "bunny" || g.walking ? from : g.start, s.pos);
    g.walking = true;
    g.nearStop = stops.findIndex((p) => at(x, y, p, 86, 68));
    if (g.nearStop >= 0) g.lastStop = g.nearStop;
  }
  g.previous = [x, y];
}

export function endWalk(g, x, y) {
  moveWalk(g, x, y);
  const s = g.next,
    k = g.kind;
  let action = "walk";
  if (k === "empty" || g.leftSun) return null;
  if (k === "sky") {
    s.night = !s.night;
    action = s.night ? "night" : "day";
  } else if (k === "wing") {
    s.friend = g.moved ? g.nearEar : !g.base.friend;
    const flower = blooms.findIndex((p) => at(x, y, p, 69, 67));
    if (g.moved && !s.friend && flower >= 0) {
      if (!(s.open & (1 << flower))) encounter(g, "petal", flower);
      else s.flower = flower;
    }
    s.wing = g.moved && !s.friend ? restWing(...s.wing) : [...butterflyHome];
    g.lastStop = 1;
    action = s.friend ? "friend" : "fly";
  } else if (!g.moved && k.startsWith("stop")) {
    const index = Number(k.at(-1));
    s.pos = [...parking[index]];
    g.lastStop = index;
    action = "visit";
  } else if (k === "pond" || k === "music" || k === "flower") {
    if (!g.moved && k !== "pond") sweep(g, g.start, g.start);
    if (k === "pond") {
      g.water ??= [x, y];
      g.lastStop = 2;
      action = g.moved ? "swim" : "look";
    } else if (k === "music") action = "music";
    else action = "bloom";
  } else if (!g.moved) {
    if (k === "bunny") action = "hop";
    else {
      s.pos = feet(x, y);
      sweep(g, [x, y], [x, y]);
    }
  }
  return { action, stop: g.lastStop };
}
