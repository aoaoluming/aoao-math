// One saved encounter per new checkpoint. The old mode can still earn a
// mark, so occupying a slot is part of the hit, not an animation callback.
export const newParade = (kind) => ({
  kind,
  wave: 0,
  cleared: [],
  time: 0,
  intro: true,
});
export const groupSize = (p) => (p.kind === "fort" ? 2 : 3);
export const ids = (n) => Array.from({ length: n }, (_, i) => i);
export const remaining = (p) =>
  ids(groupSize(p)).filter((i) => !p.cleared.includes(i));
export function clearParadeTarget(p, slot = remaining(p)[0]) {
  if (!remaining(p).includes(slot)) return false;
  p.hitTime = p.time;
  p.cleared.push(slot);
  return true;
}
export function nextParadeWave(p) {
  delete p.hitTime;
  if (p.cleared.length !== groupSize(p)) return;
  p.cleared = [];
  p.time = 0;
  p.wave++;
  p.intro = true;
}
export function followThrough(p, age) {
  // A refresh may replay the tumble, but it must not advance the other
  // lanes by another stride each time the already saved hit is shown.
  if (p.kind === "fort" || !Number.isFinite(p.hitTime)) return;
  p.time = Math.max(p.time, Math.min(p.hitTime + Math.min(1.24, age), 60));
}

export const lanes = [167, 310, 453];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const unit = (x) => clamp(x, 0, 1);
export const origin = {
  march: { x: 62, y: 310 },
  fort: { x: 160, y: 379 },
  fleet: { x: 137, y: 448 },
  sky: { x: 500, y: 467 },
};
export const instructions = {
  march: "把萝卜弹拖到路上，轰走一排狼！",
  fort: "把小鸟拖向狼堡。松手，飞过去！",
  fleet: "把水花弹拖到海盗船上！",
  sky: "左右移动小炮，松手打气球！",
};
export const shortRules = {
  march: "狼来了！答对拿萝卜弹，一次炸一排。守住六排就赢啦！",
  fort: "答对拿炸弹鸟，一起拆掉三座狼堡！",
  fleet: "答对拿水花弹，赶跑六艘海盗船！",
  sky: "答对装好冲天炮，打破六个大气球！",
};
export const paradeLines = {
  sent: "打中啦！",
  done: "大灰狼都被赶跑了！",
  classic: "换成经典投弹啦。答对一题，投一次。",
};
export const seedFor = (run) => run.level * 7 + run.questions[0].variant * 5;

// World-space positions are shared by painting, guides, pickup, preview
// and release. A moving wolf's y-coordinate is always its own lane centre.
export function formation(p, seed, replayHit = false) {
  const { kind, wave, time: t, cleared } = p;
  const gone = replayHit ? cleared.slice(0, -1) : cleared;
  const variation = seed + wave * 7;
  return ids(groupSize(p)).map((i) => {
    const rank = (i + variation) % 3;
    const phase = t * 2.6 + rank * 1.93;
    const base = {
      i,
      gone: gone.includes(i),
      phase,
      scale: 1,
      hat: (variation + i) % 3,
      count: 1,
    };
    if (kind === "march") {
      const count =
        wave === 0
          ? 1
          : 2 + Number(rank === 1 || (rank === 0 && seed % 2 === 0));
      // A shuffling gait holds a foot down without reversing course.
      const walk =
        t * (wave === 0 ? 46 : 34) -
        5 * (Math.sin(phase * 2) - Math.sin(rank * 3.86));
      const start = wave === 0 ? 631 + rank * 129 : 558 + rank * 60;
      const x = Math.max(354, start - walk);
      return { ...base, x, y: lanes[i], count, arrived: x === 354 };
    }
    if (kind === "fort") {
      const flipped = variation % 2 === 0 ? 1 : -1;
      const fallen = gone.includes(1);
      return {
        ...base,
        x: 607 + (i ? 0 : flipped * (21 + 15 * wave)),
        y: i === 1 ? 398 : fallen ? 400 : 220,
        fallen,
        flipped,
      };
    }
    if (kind === "fleet") {
      const advance = unit((t + rank * 2.1) / 14);
      const scale = 0.76 + 0.29 * advance;
      return {
        ...base,
        scale,
        x:
          332 + i * 251 - (89 - 16 * i) * advance + Math.sin(phase * 0.62) * 14,
        y: 188 + 153 * advance + 8 * Math.cos(phase),
        arrived: advance === 1,
      };
    }
    const y = Math.min(348, 239 + rank * 31 + t * (11 + rank * 0.6));
    return {
      ...base,
      x: 225 + 275 * i + 15 * Math.sin(phase * 0.6),
      y,
      arrived: y === 348,
    };
  });
}

export function byLauncher(kind, point) {
  const o = origin[kind];
  return Math.hypot(point.x - o.x, point.y - o.y) <= 65;
}
export function targetAt(kind, slots, point, dragging = false) {
  const { x, y } = point;
  if (x < 12 || x > 988 || y < 88 || y > 530 || byLauncher(kind, point))
    return null;
  let distance = Infinity,
    selected = null;
  for (const s of slots) {
    if (s.gone) continue;
    const dx = Math.abs(s.x - x),
      dy = Math.abs(s.y - y);
    let valid;
    if (kind === "march")
      valid = (x >= 291 && dy <= 70) || (x <= 112 && dy <= 44);
    else if (kind === "fort")
      valid =
        (dx <= (s.i ? 247 : 203) || (dragging && x >= 309 && x < s.x)) &&
        dy <= 95;
    else if (kind === "fleet")
      valid = dx <= 105 * s.scale + 12 && dy <= 91 * s.scale + 13;
    else
      valid =
        dx <= 96 &&
        ((y >= s.y - 158 && y <= s.y + 83) || (dragging && y >= 385));
    const d =
      kind === "march"
        ? dy
        : kind === "sky"
          ? dx
          : kind === "fort"
            ? dy
            : Math.hypot(dx, dy);
    if (valid && d < distance) {
      distance = d;
      selected = s;
    }
  }
  return selected;
}
export function pathPoint(kind, slot, u) {
  const source = origin[kind];
  // The rail selects a gate. The projectile emerges on the garden side,
  // never travelling over the rabbit inside the fence.
  const startX = kind === "sky" ? slot.x : kind === "march" ? 321 : source.x;
  const startY = kind === "march" ? slot.y : source.y;
  const h =
    kind === "fort" ? Math.min(137, slot.y * 0.46) : kind === "fleet" ? 65 : 0;
  return {
    x: startX + (slot.x - startX) * u,
    y: startY + (slot.y - startY) * u - h * 4 * u * (1 - u),
  };
}
export const airTime = { march: 0.29, fort: 0.57, fleet: 0.47, sky: 0.31 };
export const impactDuration = (kind) => (kind === "march" ? 1.96 : 1.76);
