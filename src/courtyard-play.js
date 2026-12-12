import { beginCourtyardMath, courtyardCorrect } from "./courtyard-model.js";

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const center = (q, d, i) =>
  490 + (i - (q.count - 1) / 2) * (162 + 0.55 * d.spread);
export const corner = (q, d, slot) => ({
  x: center(q, d, Math.floor(slot / 2)) + (slot % 2 ? 56 : -56),
  y: 136,
});
export const tray = (i) => ({ x: 216 + i * 78, y: 362 });
export const sock = (i) => ({ x: 268 + 166 * i, y: 200 });
export const rodStart = (q, i) => 260 + ((q.variant + i) % 2) * 105;
export const cartX = (d) => 310 + d.distance;

function pegMove(q, d, g) {
  let best = 48;
  for (let slot = 0; slot < q.answer; slot++) {
    const dest = corner(q, d, slot);
    const delta = Math.hypot(g.x - dest.x, g.y - dest.y);
    if (delta >= best) continue;
    g.target = slot;
    best = delta;
  }
  if (g.target !== undefined) {
    if (d.placements.some((v, i) => i !== g.index && v === g.target)) return;
    const p = corner(q, d, g.target);
    g.x = p.x;
    g.y = p.y;
    d.placements[g.index] = g.target;
  } else if (g.y >= 292 && g.y <= 440 && g.x >= 145 && g.x <= 784) {
    d.placements[g.index] = null;
  }
}
function sockMove(d, g) {
  if (g.y > 320 && g.x > 730) {
    if (d.single !== null && d.single !== g.index) return;
    if (d.pair.includes(g.index)) d.pair = [];
    d.single = g.index;
    g.x = 833;
    g.y = 354;
  } else if (g.y > 315 && g.x < 700) {
    if (d.pair.includes(g.index)) d.pair = [];
    if (d.single === g.index) d.single = null;
  } else {
    for (let i = 0; i < 3; i++) {
      const p = sock(i);
      if (d.pair.includes(i))
        p.x = sock(d.pair[1]).x + (d.pair[0] === i ? -34 : 34);
      if (
        i === g.index ||
        d.single === i ||
        Math.hypot(g.x - p.x, g.y - p.y) > 76
      )
        continue;
      if (d.single === g.index) d.single = null;
      d.pair = [g.index, i];
      g.x = p.x;
      g.y = p.y;
      return;
    }
  }
}
export function previewMove(q, original, grip, p) {
  const d = structuredClone(original);
  const dx = p.x - grip.start.x,
    dy = p.y - grip.start.y;
  const g = {
    ...grip,
    x: clamp(grip.ox + dx, 36, 964),
    y: clamp(grip.oy + dy - 34, 36, 445),
  };
  if (!grip.moved) return { d, g };
  const i = g.index;
  switch (g.role) {
    case "post":
      d.spread = clamp(original.spread + dx, 0, 112);
      break;
    case "peg":
      pegMove(q, d, g);
      break;
    case "rope":
      d.opening = clamp(dy, -52, 65);
      break;
    case "sponge":
      d.side = clamp(original.side + dx / 320, 0, 1);
      break;
    case "drop":
      if (dy < -36 && d.cups[i] > 0) d.cups[i]--;
      break;
    case "cup":
      d.opening = clamp(-dx, 0, 310);
      break;
    case "cuff":
      if (dy < -24 && !d.exposed.includes(i)) d.exposed.push(i);
      if (dy > 24) d.exposed = d.exposed.filter((v) => v !== i);
      break;
    case "sock":
      sockMove(d, g);
      break;
    case "roll":
      d.distance = clamp(original.distance - dx, 0, 575);
      break;
    case "towel":
      d.widths[i] = clamp(original.widths[i] + dx, 0, q.lengths[i] * 78);
      break;
    case "patch": {
      const x = 352 + i * 322,
        y = 230;
      if (Math.hypot(p.x - x, p.y - y) < 33) break;
      const angle =
        Math.atan2(p.y - y, p.x - x) -
        Math.atan2(grip.start.y - y, grip.start.x - x);
      d.angles[i] = (original.angles[i] + (angle * 2) / Math.PI + 4) % 4;
      break;
    }
    case "puppet":
      d.opening = clamp(-dy, 0, 155);
      break;
    case "fan":
      d.opening = clamp(dx, -120, 120);
      break;
    case "leaf":
      if (g.y >= 270 && g.y <= 395 && g.x >= 175 && g.x <= 825) {
        d.records[i] = g.x < 500 ? 0 : 1;
        g.x = 281 + d.records[i] * 326 + i * 97;
        g.y = 334;
      } else if (g.y < 245) d.records[i] = null;
      break;
    case "shade":
      d.opening = clamp(dy, 0, 200);
      break;
    case "cart":
      d.distance = clamp(original.distance + dx, -35, d.turned ? 490 : 200);
      break;
    case "turn":
      if (Math.abs(dx) > 25 && Math.abs(dx) > Math.abs(dy))
        d.turned = !original.turned;
      else if (dy > 45) d.marks = d.marks.filter((id) => id !== i);
      break;
  }
  return { d, g };
}
export function release(q, original, preview, g) {
  const d = preview;
  if (!g.moved) {
    if (g.role === "sponge" && d.cups[Math.round(d.side)] < 5)
      d.cups[Math.round(d.side)]++;
    if (g.role === "gust") {
      d.gust = (d.gust % 2) + 1;
      d.seen = Math.max(d.seen, d.gust);
    }
    if (
      g.role === "turn" &&
      d.turned &&
      d.phase === "math" &&
      !d.marks.includes(g.index)
    )
      d.marks.push(g.index);
    if ((g.role === "rod" || g.role === "rodSurface") && d.phase === "math")
      d.choice = g.index;
  } else if (g.role === "patch") {
    d.angles[g.index] = Math.round(d.angles[g.index]) % 4;
  } else if (g.role === "sponge") d.side = Math.round(d.side);
  if (d.phase === "action") {
    const achieved = {
      74: Math.abs(d.opening) > 14,
      75: d.opening > 110,
      76: d.distance > 250,
      77: q.level === 77 && d.widths[q.answer] > q.lengths[q.answer] * 78 - 24,
      78: d.opening > 72,
      79: d.opening > 90,
      80: d.distance > 400,
    }[q.level];
    if (achieved) d.actions++;
    if ([74, 75, 78, 79].includes(q.level)) d.opening = 0;
    if (q.level === 76 && d.distance > 470) d.distance = 0;
    if (q.level === 80 && d.distance > 460) d.distance = 465;
  }
  if (JSON.stringify(d) === JSON.stringify(original)) return false;
  d.operations++;
  return true;
}
export function submissionKey(d) {
  return JSON.stringify([
    d.placements,
    d.cups,
    d.pair,
    d.single,
    d.choice,
    d.angles,
    d.records,
    d.turned,
    d.marks,
    d.seen,
  ]);
}
export function progress(q, d) {
  if (d.phase === "free") {
    if (!d.operations) return false;
    beginCourtyardMath(q, d);
  } else if (d.phase === "math") {
    const key = submissionKey(d);
    if (d.lastSubmission === key) return false;
    d.lastSubmission = key;
    d.attempts++;
    if (courtyardCorrect(q, d)) {
      d.phase = "action";
      d.distance = 0;
      d.opening = 0;
      d.widths = [0, 0];
    }
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
