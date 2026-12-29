// Coordinates are in the 1000 x 540 playfield. Seconds, never frame counts.
export const fork = { x: 244, y: 319 };
export const ground = 484;
export const pullLimit = 155;
const gravity = 1040,
  spring = 6.5;
export const returnTime = Math.PI / (2 * spring);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const onBird = (pt) => Math.hypot(pt.x - fork.x, pt.y - fork.y) <= 66;

// Save where the finger first landed. A grip on the beak must not yank
// the centre of the bird into the finger on the first move.
export function stretch(start, pt) {
  const dx = start.x - pt.x,
    dy = pt.y - start.y;
  // Vertical movement must be continuous even when the finger crosses
  // the fork. Only the forward (wrong-way) stretch has extra resistance.
  const back = dx < 0 ? 24 * Math.tanh(dx / 24) : dx;
  const down = clamp(dy, -99, 96);
  const k = Math.min(1, pullLimit / Math.max(1, Math.hypot(back, down)));
  const x = fork.x - back * k,
    y = fork.y + down * k;
  return { x, y, ready: fork.x - x >= 22 };
}

const topY = [255, 252, 249];
export function fortStorey(wave, seed, i, fallen) {
  const drift = ((seed % 5) - 2) * 7;
  const side = (seed + wave) % 2 ? 1 : -1;
  const centre = [618, 692, 764][wave] + drift;
  const offset = [21 * side, side > 0 ? 18 : -36, side > 0 ? -39 : -53][wave];
  const upper = i === 0;
  return {
    wave,
    i,
    fallen,
    flipped: side,
    x: centre + (upper ? offset : 0),
    y: upper && !fallen ? topY[wave] : 399,
    drop: 399 - topY[wave],
    half: (upper ? [123, 105, 84] : [158, 142, 108])[wave],
    tint: (seed + wave) % 3,
  };
}

// Every beam is its own visible object. Open windows have no invisible
// back wall. Colour and length can change without altering a second hit map.
export function fortTimbers(s) {
  const w = s.half,
    upper = s.i === 0,
    pieces = [];
  const piece = (type, x, y, width, height) =>
    pieces.push({ type, x, y, w: width, h: height });
  const joint = topY[s.wave] + 85 - 399;
  const pillar = (x, y = joint, bottom = 61) =>
    piece("post", x - 15, y, 30, bottom - y);
  const crate = (x, y, size) => piece("crate", x, y, size, size);
  const plank = (x, y, width) => piece("beam", x, y, width, 24);
  plank(-w - 17, 61, 2 * w + 34);
  if (!upper) {
    if (s.wave === 0) {
      pillar(99);
      pillar(-99);
      crate(-w - 7, 12, 49);
    } else if (s.wave === 1) {
      // A low breakwater leaves a real opening to the wolf's face.
      crate(-w - 6, 17, 44);
      pillar(w - 8, joint + 24);
      pillar(67, joint + 24);
      plank(-w - 9, joint, 2 * w + 18);
    } else {
      pillar(w - 8, joint + 24);
      pillar(-w + 7, joint + 24);
      crate(w - 51, 24, 37);
      plank(-w - 8, joint, 2 * w + 16);
    }
    return pieces;
  }
  const top = [-54, -58, -60][s.wave];
  pillar(w - 9, top);
  if (s.wave === 1) {
    pillar(-w + 9, top);
    crate(w - 68, 18, 43);
  } else if (s.wave === 2) {
    crate(-w - 11, 25, 36);
  } else {
    crate(w - 77, 9, 52);
  }
  piece("eaves", -w - 15, top - 19, 2 * w + 30, 19);
  const n = [1, 2, 3][s.wave];
  for (let i = 0; i < n; i++) {
    const r = (w + 5) * (1 - (i + 0.35) / n);
    piece("tile", -r, top - 19 - 12 * (i + 1), 2 * r, 12);
  }
  return pieces;
}

const wolfShapes = [
  [-6, -8, 34],
  [-34, -2, 12],
  [0, 28, 31],
  [-16, 54, 12],
  [10, 54, 12],
  [36, 40, 13],
  [49, 29, 9],
];
export function fortSolids(slots) {
  const solids = [];
  for (const s of slots) {
    if (s.gone) continue;
    fortTimbers(s).forEach((piece, n) => {
      solids.push({
        ...piece,
        slot: s.i,
        n,
        left: s.x + piece.x,
        top: s.y + piece.y,
        r: 4,
      });
    });
    wolfShapes.forEach(([x, y, r]) =>
      solids.push({ type: "wolf", slot: s.i, x: s.x + x, y: s.y + y, r }),
    );
    solids.push({
      type: "hat",
      slot: s.i,
      left: s.x - 37,
      top: s.y - 52,
      w: 62,
      h: 22,
      r: 4,
    });
  }
  return solids;
}
// Closest point on a ball or a timber with rounded corners. A hit records
// the actual surface contact, not the bird or the building's centre.
function contact(b, solid) {
  const r = solid.r;
  const x = solid.w
    ? clamp(b.x, solid.left + r, solid.left + solid.w - r)
    : solid.x;
  const y = solid.h
    ? clamp(b.y, solid.top + r, solid.top + solid.h - r)
    : solid.y;
  const dx = b.x - x,
    dy = b.y - y,
    rr = b.r + r;
  if (dx * dx + dy * dy > rr * rr) return null;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    x: x + (dx * r) / dist,
    y: y + (dy * r) / dist,
    type: solid.type,
    slot: solid.slot,
    n: solid.n,
  };
}
export function fortTouch(slots, pt) {
  const area = { ...pt, r: 13 };
  return fortSolids(slots).find((o) => contact(area, o))?.slot;
}

// Elastic recoil from the actual release point. At the fork, position
// AND velocity are continuous as gravity takes over.
export function birdAt(release, time) {
  const dx = fork.x - release.x,
    dy = fork.y - release.y;
  if (time < returnTime) {
    const k = Math.cos(spring * time);
    return {
      x: fork.x - dx * k,
      y: fork.y - dy * k,
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
    };
  }
  const t = time - returnTime,
    vx = dx * spring,
    vy = dy * spring;
  return {
    x: fork.x + vx * t,
    y: fork.y + vy * t + (gravity * t * t) / 2,
    angle: (Math.atan2(vy + gravity * t, vx) * 180) / Math.PI,
  };
}

function collision(p, solids) {
  const a = (p.angle * Math.PI) / 180;
  const centres = [
    { x: p.x, y: p.y, r: 26 },
    { x: p.x + 32 * Math.cos(a), y: p.y + 32 * Math.sin(a), r: 5 },
  ];
  for (const b of centres) {
    for (const o of solids) {
      const c = contact(b, o);
      if (c) return c;
    }
    if (b.y + b.r >= ground) return { x: b.x, y: ground, type: "grass" };
  }
  if (p.x > 1027) return { x: 1000, y: p.y, type: "out" };
  return null;
}
export function flightFor(release, solids) {
  if (!release.ready) return null;
  // Samples are less than one beak-width apart at maximum speed. Refine
  // the first contact before drawing the preview, independently of RAF.
  const step = 1 / 240;
  for (let i = 1; i <= 540; i++) {
    let hi = returnTime + i * step;
    const c = collision(birdAt(release, hi), solids);
    if (!c) continue;
    let lo = hi - step,
      impact = c;
    for (let j = 0; j < 13; j++) {
      const mid = (hi + lo) / 2;
      const hit = collision(birdAt(release, mid), solids);
      if (hit) {
        hi = mid;
        impact = hit;
      } else lo = mid;
    }
    return { release, duration: hi, impact, stop: birdAt(release, hi) };
  }
  throw Error("Unbounded fort shot");
}
export function dottedPath(plan) {
  const points = [];
  let last = fork;
  for (let t = returnTime; t < plan.duration; t += 1 / 90) {
    const p = birdAt(plan.release, t);
    if (p.x > 972 || p.y > ground - 4) break;
    if (Math.hypot(last.x - p.x, last.y - p.y) >= 20) {
      points.push(p);
      last = p;
    }
  }
  return points;
}
