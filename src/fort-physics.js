// The hand moves in the 1000 × 540 board. The valley uses world units.
// The grip stays put while the field of view changes between castles.
export const fork = { x: 244, y: 234 };
export const grip = { x: 212, y: 310 };
export const ground = 484;
export const pullLimit = 166;
export const viewScale = (wave) => [0.596, 0.508, 0.445][wave];
const gravity = 1510,
  power = 10.4;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const onBird = (pt) => Math.hypot(pt.x - grip.x, pt.y - grip.y) <= 66;

export function stretch(start, pt, wave = 0) {
  const dx = start.x - pt.x;
  const back = dx < 0 ? 24 * Math.tanh(dx / 24) : dx;
  const down = clamp(pt.y - start.y, -95, 107);
  const len = Math.hypot(back, down);
  const k = Math.min(1, pullLimit / Math.max(1, len));
  const zoom = viewScale(wave);
  // One board unit of movement stays one board unit under the finger.
  // Equal pulls always impart the same velocity in the world.
  const spring = power * zoom;
  return {
    x: fork.x - (back * k) / zoom,
    y: fork.y + (down * k) / zoom,
    ready: back * k >= 22,
    tension: (len * k) / pullLimit,
    spring,
    returnTime: Math.PI / (2 * spring),
  };
}

const topY = [255, 252, 249];
export function fortStorey(wave, seed, i, fallen) {
  const drift = (((seed * 7) % 11) - 5) * 4;
  const side = (seed + wave) % 2 ? 1 : -1;
  const yard = fork.x + [785, 1118, 1460][wave] + drift;
  const base = [ground, 420, 336][wave];
  const offset = [21 * side, side > 0 ? 18 : -36, side > 0 ? -39 : -53][wave];
  const upper = i === 0;
  return {
    wave,
    i,
    fallen,
    flipped: side,
    yard,
    base,
    x: yard + (upper ? offset : 0),
    y: base - ground + (upper && !fallen ? topY[wave] : 399),
    drop: 399 - topY[wave],
    half: (upper ? [123, 105, 84] : [158, 142, 108])[wave],
    tint: (seed + wave) % 3,
  };
}

// The crown of the grass and the water surface are both painted and
// collided against these exact same segments. The far bank rises each wave.
export function valley(slot) {
  const { wave, yard, base } = slot;
  const span = yard - fork.x;
  const water = fork.y + (490 - grip.y) / viewScale(wave);
  const left = fork.x + span * [0.322, 0.25, 0.21][wave];
  const right = fork.x + span * [0.48, 0.5, 0.565][wave];
  const ledge = yard - [206, 191, 177][wave];
  const terrace = (right + ledge) / 2;
  const shelf = base + (water - base) * (wave === 2 ? 0.73 : 0.55);
  const points = [
    [-800, ground + 73],
    [fork.x - 274, ground + 64],
    [fork.x - 110, ground],
    [fork.x + 92, ground],
    [left - 32, water - 8],
    [left, water],
    [right, water],
    [right + 42, water - 19],
    ...(wave === 0
      ? [[terrace, shelf]]
      : [
          [terrace - 72, shelf],
          [terrace + 72, shelf],
        ]),
    [ledge, base],
    [yard + 338, base],
    [yard + 536, ground + 28],
    [3800, ground + 28],
  ];
  return { points, water, left, right, ledge, terrace, shelf };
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
      crate(-w - 6, 17, 44);
      pillar(w - 8, joint + 24);
      pillar(-w + 61, joint + 24);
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
  const { points, water } = valley(slots[1]);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [ex, ey] = points[i];
    const vx = ex - x,
      vy = ey - y;
    solids.push({
      type: y === water && ey === water ? "water" : "grass",
      x,
      y,
      vx,
      vy,
      length2: vx * vx + vy * vy,
    });
  }
  return solids;
}
// Signed surface distance from one bird circle to a piece of wood, a
// character or the riverbank. The closest surface point is the blast centre.
function nearest(b, solids, best) {
  for (const o of solids) {
    let x, y;
    const r = o.r || 0;
    if (o.length2) {
      const u = clamp(
        ((b.x - o.x) * o.vx + (b.y - o.y) * o.vy) / o.length2,
        0,
        1,
      );
      x = o.x + u * o.vx;
      y = o.y + u * o.vy;
    } else if (o.w) {
      x = clamp(b.x, o.left + r, o.left + o.w - r);
      y = clamp(b.y, o.top + r, o.top + o.h - r);
    } else {
      x = o.x;
      y = o.y;
    }
    const dx = b.x - x,
      dy = b.y - y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const gap = dist - (r + b.r);
    if (gap >= best.gap) continue;
    best.gap = gap;
    best.x = x + (dx * r) / (dist || 1);
    best.y = y + (dy * r) / (dist || 1);
    best.type = o.type;
    best.slot = o.slot;
    best.n = o.n;
  }
  return best;
}
export function fortTouch(slots, pt) {
  const near = nearest(
    { ...pt, r: 13 },
    fortSolids(slots).filter((o) => o.slot !== undefined),
    { gap: Infinity },
  );
  return near.gap <= 0 ? near.slot : undefined;
}

// Elastic recoil from the actual release point. At the fork, position
// AND velocity are continuous as gravity takes over.
export function birdAt(release, time) {
  const { spring, returnTime } = release;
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

function clearance(p, solids) {
  const a = (p.angle * Math.PI) / 180;
  const best = nearest({ x: p.x, y: p.y, r: 26 }, solids, { gap: Infinity });
  return nearest(
    { x: p.x + 32 * Math.cos(a), y: p.y + 32 * Math.sin(a), r: 5 },
    solids,
    best,
  );
}

export function flightFor(release, solids) {
  if (!release.ready) return null;
  const { returnTime, spring } = release;
  const vx = (fork.x - release.x) * spring;
  const vy = (fork.y - release.y) * spring;
  // Conservative advancement. Even a glancing contact shorter than one
  // display frame must be found. The speed bound includes the rotating
  // beak (angular speed <= gravity / vx) and gravity over the next step.
  const step = 1 / 30;
  const beakSpeed = (32 * gravity) / vx;
  let t = 0;
  while (t < 2.5) {
    const duration = returnTime + t;
    const stop = birdAt(release, duration);
    const { gap, ...impact } = clearance(stop, solids);
    if (gap < 0.00001) return { release, duration, impact, stop };
    const speed =
      Math.hypot(vx, Math.abs(vy + gravity * t) + gravity * step) + beakSpeed;
    t += Math.min(step, gap / speed);
  }
  throw Error("Unbounded fort shot");
}
