import {
  beginMoreAction,
  moveMoreAction,
  tickMoreAction,
  finishMoreAction,
} from "./family-games-more.js";
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const TAU = Math.PI * 2;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const crankCenter = { x: 650, y: 245 };
export function fishSpots(q, time, count) {
  return Array.from({ length: count }, (_, i) => ({
    x: 425 + (i % 3) * 128 + Math.sin(time * 0.75 + i * 1.7 + q.variant) * 24,
    y: 340 + Math.floor(i / 3) * 77 + Math.sin(time * 0.9 + i) * 9,
  }));
}
export function beginFamilyAction(q, d, h) {
  h.changed = false;
  beginMoreAction(q, d, h);
  if (q.route === "fish" && d.taken.length >= d.goal) {
    d.taken = [];
    d.caught = -1;
  }
  if (q.route === "ramp" && d.balls.every((b) => b.done))
    d.balls = d.balls.map((b, i) => ({ x: 390 + i * 40, v: 0, done: false }));
  if (q.route === "crank") {
    if (d.juice >= d.goal * TAU - 0.001) {
      d.juice = 0;
      d.count = 0;
      d.palette++;
    }
    const r = dist(h.point, crankCenter);
    h.lastAngle =
      r > 40
        ? Math.atan2(h.point.y - crankCenter.y, h.point.x - crankCenter.x)
        : null;
  }
}
export function moveFamilyAction(q, d, h, p) {
  moveMoreAction(q, d, h, p);
  if (q.route === "fish") {
    d.hook = { x: clamp(p.x, 320, 945), y: clamp(p.y, 100, 335) };
    h.changed ||= h.moved;
  }
  if (q.route === "ramp") {
    d.ramp = clamp((p.y - 285) / 280, -0.22, 0.22);
    h.changed ||= h.moved;
  }
  if (q.route === "crank") {
    const radius = dist(p, crankCenter);
    if (radius < 40) {
      h.lastAngle = null;
      return;
    }
    const angle = Math.atan2(p.y - crankCenter.y, p.x - crankCenter.x);
    if (h.lastAngle !== null) {
      const raw = ((angle - h.lastAngle + Math.PI * 3) % TAU) - Math.PI,
        delta = clamp(raw, -0.65, 0.65);
      d.angle += delta;
      d.juice = Math.min(d.goal * TAU, d.juice + Math.abs(delta));
      d.count = Math.floor((d.juice + 0.001) / TAU);
      h.changed ||= Math.abs(delta) > 0.025;
    }
    h.lastAngle = angle;
  }
}
export function tickFamilyAction(q, d, h, dt, time) {
  if (q.route === "fish" && h && d.caught < 0) {
    const tip = { x: d.hook.x, y: d.hook.y + 120 },
      spots = fishSpots(q, time, d.goal),
      near = spots.findIndex(
        (f, i) => !d.taken.includes(i) && dist(f, tip) < 50,
      );
    if (near >= 0) {
      d.contact += dt;
      if (d.contact > 0.28) {
        d.caught = near;
        d.contact = 0;
        h.newCatch = true;
      }
    } else d.contact = 0;
  }
  if (q.route === "ramp") {
    if (!h) d.ramp *= Math.exp(-5 * dt);
    for (const b of d.balls) {
      if (b.done) continue;
      b.v = clamp(
        (b.v + d.ramp * 900 * dt) * Math.exp(-(h ? 0.5 : 2.5) * dt),
        -180,
        180,
      );
      b.x += b.v * dt;
      if (b.x < 350) {
        b.x = 350;
        b.v = Math.abs(b.v) * 0.3;
      }
      if (b.x > 883) {
        b.done = true;
        b.v = 0;
        d.count++;
      }
    }
  }
  tickMoreAction(q, d, h, dt, time);
  checkFamilyGoal(q, d);
}
export function finishFamilyAction(q, d, h) {
  if (q.route === "fish") {
    const tip = { x: d.hook.x, y: d.hook.y + 120 };
    if (
      d.caught >= 0 &&
      tip.x >= 820 &&
      tip.x <= 965 &&
      tip.y >= 280 &&
      tip.y <= 440
    ) {
      d.taken.push(d.caught);
      d.count++;
      h.success = true;
    }
    d.caught = -1;
    d.contact = 0;
  }
  finishMoreAction(q, d, h);
  if (h.changed || h.success) d.operations++;
  checkFamilyGoal(q, d);
  return h.changed || h.success;
}
export function checkFamilyGoal(q, d) {
  d.done ||=
    q.route === "pan"
      ? d.pancakes.every((n) => n >= d.goal)
      : q.route === "crank"
        ? d.juice >= d.goal * TAU - 0.001
        : d.count >= d.goal;
  return d.done;
}
