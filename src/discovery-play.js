import {
  fitted,
  laneY,
  measured,
  ropeLeft,
  ropeY,
  spreadBeads,
  unitWidth,
} from "./discovery-model.js";

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const inside = (p, x, y, w, h) =>
  p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
const result = (name, effect) => ({ name, effect });

export const beadHandle = (row) => row.at(-1) + 37;
export const beadChoices = [280, 730, 505].map((x) => ({ x, y: 451 }));
export const ropeMouth = { x: 851, y: ropeY[0] };
export const beadBin = { x: 257, y: 451 };
export const beadBell = { x: 912, y: 453 };

export function beadPreview(d, held) {
  const rows = d.beads.map((row) => row.slice());
  if (!held?.moved || !["field-bead", "rope-pull"].includes(held.role))
    return rows;
  const row = Math.floor(held.index / 10);
  const n = held.index % 10;
  const points = rows[row];
  if (held.role === "rope-pull") {
    const intervals = Math.max(1, points.length - 1);
    const oldGap = (points.at(-1) - points[0]) / intervals;
    const gap = clamp(
      oldGap + (held.point.x - held.start.x) / intervals,
      37,
      Math.min(87, (804 - ropeLeft) / intervals),
    );
    rows[row] = spreadBeads(
      points.length,
      Math.min(points[0], 804 - (points.length - 1) * gap),
      gap,
    );
  } else {
    points[n] = clamp(
      held.point.x,
      (points[n - 1] ?? ropeLeft - 37) + 37,
      (points[n + 1] ?? 841) - 37,
    );
  }
  return rows;
}

function moveBeads(q, d, h, p) {
  if (h.role === "bead-bell" && !h.moved) return { submit: true };
  if (h.role === "rope-align" && !h.moved) {
    d.beads = d.beads.map((points) => spreadBeads(points.length, 285, 65));
    d.linked = true;
    return result("bead_align", "slide");
  }
  if (h.role === "bead-choice" && !h.moved) {
    d.selected = h.index;
    return result("bead_compare", "tap");
  }
  if (
    h.role === "bead-stock" &&
    h.moved &&
    inside(p, 716, 166, 199, 112) &&
    d.beads[0].length < 8
  ) {
    d.beads[0] = spreadBeads(d.beads[0].length + 1, 285, 58);
    return result("bead_thread", "place");
  }
  if (
    h.role === "field-bead" &&
    h.moved &&
    q.mode === "thread" &&
    h.index === d.beads[0].length - 1 &&
    inside(p, 161, 383, 207, 132)
  ) {
    if (d.beads[0].length <= 1) return null;
    d.beads[0].pop();
    return result("bead_unthread", "return");
  }
  if (h.moved && ["field-bead", "rope-pull"].includes(h.role)) {
    h.point = p;
    d.beads = beadPreview(d, h);
    d.linked = false;
    return result("bead_slide", "slide");
  }
  return null;
}

export const shoeGate = { x: 910, y: 466 };
export const shoeBox = { x: 910, y: 355 };

export function shoePerson(q, i) {
  return q.profiles.length === 3 ? 276 + i * 237 : 354 + i * 318;
}
export function shoeSlot(q, i) {
  const center = shoePerson(q, Math.floor(i / 2));
  return { x: center + (i % 2 ? 42 : -42), y: 284 };
}

export function shoeStockPoint(d, i) {
  const placed = d.shoes[i];
  if (placed === "box") {
    const count = d.shoes.slice(0, i).filter((place) => place === "box").length;
    const boxed = d.shoes.filter((place) => place === "box").length;
    return { x: shoeBox.x + (count - (boxed - 1) / 2) * 31, y: shoeBox.y + 4 };
  }
  const slot = d.shoes.slice(0, i).filter((place) => place === null).length;
  return { x: 211 + slot * 69, y: 421 };
}

function moveShoe(q, d, h, p) {
  if (h.role === "shoe-gate" && !h.moved) {
    if (!d.free) return { submit: true };
    d.exited = !d.exited;
    return result("shoe_open", "sparkle");
  }
  if (h.role !== "field-shoe") return null;
  const i = h.index,
    place = d.shoes[i],
    shoe = q.stock[i];
  if (!h.moved) {
    if (
      q.mode === "count" &&
      place === null &&
      fitted(d) === q.slots.length &&
      !d.counted.includes(i)
    ) {
      d.counted.push(i);
      return result("shoe_count", "tap");
    }
    return null;
  }
  const next = q.slots.findIndex((_, index) => {
    const at = shoeSlot(q, index);
    return Math.abs(p.x - at.x) <= 42 && Math.abs(p.y - at.y) <= 61;
  });
  if (next >= 0 && place !== next) {
    const slot = q.slots[next];
    if (
      slot.owner !== shoe.owner ||
      slot.foot !== shoe.foot ||
      d.shoes.includes(next)
    ) {
      return { effect: "return", hint: "shoe-bounce" };
    }
    d.shoes[i] = next;
    d.counted = [];
    d.exited = false;
    return {
      ...result("shoe_fit", d.shoes.includes(next ^ 1) ? "sparkle" : "place"),
      motion: {
        role: "shoe-family",
        index: Math.floor(next / 2),
        lift: d.shoes.includes(next ^ 1) ? 35 : 12,
        start: performance.now(),
        duration: 450,
      },
    };
  }
  if (
    q.mode === "box" &&
    shoe.owner === 3 &&
    place === null &&
    inside(p, 836, 304, 133, 86)
  ) {
    d.shoes[i] = "box";
    d.counted = [];
    return result("shoe_box", "place");
  }
  if (place !== null && inside(p, 143, 383, 676, 122)) {
    d.shoes[i] = null;
    d.counted = [];
    d.exited = false;
    return result("shoe_return", "return");
  }
  return null;
}

export const unitSource = [
  { x: 225, y: 454 },
  { x: 368, y: 454 },
];
export const matCar = { x: 907, y: 450 };
export const matChoices = [521, 773, 647].map((x) => ({ x, y: 451 }));
export const unitChoices = [
  { x: 555, y: 451 },
  { x: 715, y: 451 },
];

export function measureEnd(q, d, lane) {
  return q.starts[lane] + d.pieces[lane] * q.units[lane] * unitWidth;
}
export function pieceLanding(q, d, kind, p) {
  return q.lanes.findIndex((n, lane) => {
    const x = measureEnd(q, d, lane);
    const w = kind * unitWidth;
    return (
      q.units[lane] === kind &&
      (d.pieces[lane] + 1) * kind <= n &&
      p.x >= x - 42 &&
      p.x <= x + w + 31 &&
      Math.abs(p.y - laneY(lane, q.lanes.length)) <= 64
    );
  });
}

function moveUnits(q, d, h, p) {
  if (h.role === "mat-car" && !h.moved) {
    if (!d.free) return { submit: true };
    d.drove = true;
    return result("measure_test_drive", measured(q, d) ? "roll" : "tap");
  }
  if (h.role === "mat-choice" && !h.moved && measured(q, d)) {
    d.selected = h.index;
    return result("measure_compare", "tap");
  }
  if (h.role === "unit-stock" && h.moved) {
    const lane = pieceLanding(q, d, h.index, p);
    if (lane < 0) return null;
    d.pieces[lane]++;
    d.drove = false;
    d.selected = null;
    return result("measure_add_unit", "place");
  }
  if (h.role === "unit-piece" && h.moved && inside(p, 119, 384, 340, 134)) {
    d.pieces[Math.floor(h.index / 10)]--;
    d.drove = false;
    d.selected = null;
    return result("measure_return_unit", "return");
  }
  return null;
}

export function releaseDiscovery(q, d, h, p) {
  if (q.type === "rope-beads") return moveBeads(q, d, h, p);
  if (q.type === "shoe-pairs") return moveShoe(q, d, h, p);
  return moveUnits(q, d, h, p);
}

export function discoveryAnimation(q, d, motion) {
  return [
    { transform: "translateY(0)" },
    { transform: `translateY(${-motion.lift}px)`, offset: 0.34 },
    { transform: "translateY(0)" },
  ];
}
