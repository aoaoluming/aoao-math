import { pinPoint, ballHome, balanceY } from "./playroom-art.js";
import { playroomAnswer } from "./playroom-model.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const offer = (name, effect, motion = null) => ({ name, effect, motion });
const travel = (role, from, to) => ({
  role,
  from,
  to,
  start: performance.now(),
  duration: 440,
});
const inside = (p, left, top, right, bottom) =>
  p.x >= left && p.x <= right && p.y >= top && p.y <= bottom;

export function beginPlayroom(q, event, p, target) {
  const role = target?.dataset.workshop;
  return role
    ? {
        role,
        index: Number(target.dataset.index),
        point: p,
        start: p,
        id: event.pointerId,
        moved: false,
      }
    : null;
}

export function movePlayroom(q, d, held, p) {
  held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 11;
  held.point = p;
  if (held.role === "ball" && held.moved && held.start.y - p.y > 25)
    held.aim = { x: clamp(p.x, 160, 840), y: 223 };
  if (held.role === "lamp") held.point = { x: clamp(p.x, 207, 800), y: 482 };
}

export function releasePlayroom(q, d, held, p) {
  if (held.moved) movePlayroom(q, d, held, p);
  if (held.role === "ball") {
    if (!held.aim) return null;
    const x = held.aim.x;
    const match = d.items
      .map((place, i) => ({ i, place, p: pinPoint(q, i) }))
      .filter((pin) => pin.place !== "down" && Math.abs(pin.p.x - x) <= 44)
      .sort((a, b) => Math.abs(a.p.x - x) - Math.abs(b.p.x - x))[0];
    if (match) d.items[match.i] = "down";
    return offer(
      match ? "bowling_hit" : "bowling_roll",
      match ? "pop" : "roll",
      { ...travel("ball", held.point, match?.p ?? held.aim), pin: match?.i },
    );
  }
  if (held.role === "drum-stock") return { effect: "tap", hint: "drum" };
  if (held.role === "drum" && !held.moved) {
    const i = d.items.indexOf("stock"),
      side = held.index === 1 ? "right" : "left";
    if (i < 0) return { effect: side === "left" ? "press" : "pop" };
    d.items[i] = side;
    return offer("drum_beat", side === "left" ? "press" : "pop", {
      index: i,
      start: performance.now(),
      duration: 300,
    });
  }
  if (
    held.role === "lamp" &&
    held.moved &&
    Math.abs(d.lamp - held.point.x) > 3
  ) {
    d.lamp = held.point.x;
    return offer("shadow_light", "slide");
  }
  if (held.role !== "item" || !held.moved) return null;
  const i = held.index,
    place = d.items[i];
  if (q.type === "pins") {
    const point = pinPoint(q, i);
    if (
      place === "down" &&
      Math.abs(point.x - p.x) < 64 &&
      Math.abs(point.y - p.y) < 72
    ) {
      d.items[i] = "stock";
      return offer("bowling_stand", "return");
    }
  }
  if (
    q.type === "drums" &&
    inside(
      p,
      place === "right" ? 544 : 151,
      161,
      place === "right" ? 860 : 464,
      352,
    )
  ) {
    d.items[i] = "stock";
    return offer("drum_take_back", "return");
  }
  if (q.type === "bridge") {
    const slot = d.planks.indexOf(i);
    if (slot >= 0 && p.y > 354) {
      d.planks.splice(slot, 1);
      return offer("bridge_take_back", "return");
    }
    if (
      slot < 0 &&
      inside(p, 281, 182, 313 + q.capacity * 53 + 35, 334) &&
      playroomAnswer(q, d)[0] + q.parts[i] <= q.capacity
    ) {
      d.planks.push(i);
      return offer("bridge_fit", "place");
    }
  }
  if (q.type === "shadow") {
    if (place === "stage" && inside(p, 143, 377, 860, 488)) {
      d.items[i] = "stock";
      delete d.clips[i];
      return offer("shadow_take_down", "return");
    }
    if (place === "stock" && inside(p, 180, 282, 825, 374)) {
      d.items[i] = "stage";
      const proposed = Math.round((p.x - 226) / 77);
      const taken = Object.values(d.clips);
      d.clips[i] = Array.from({ length: q.initial }, (_, n) => n)
        .filter((n) => !taken.includes(n))
        .sort((a, b) => Math.abs(a - proposed) - Math.abs(b - proposed))[0];
      return offer("shadow_hang", "place");
    }
  }
  if (q.type === "scales") {
    const side =
      p.y >= 432
        ? "stock"
        : inside(p, 98, 190, 418, 433)
          ? "left"
          : inside(p, 581, 190, 901, 433)
            ? "right"
            : null;
    if (side && side !== place) {
      const from = [balanceY(d, 0), balanceY(d, 1)];
      d.items[i] = side;
      return offer("balance_move", side === "stock" ? "return" : "place", {
        role: "balance",
        from,
        start: performance.now(),
        duration: 360,
      });
    }
  }
  return null;
}

export function playroomAnimation(q, d, motion) {
  if (motion.role === "ball") {
    const move = ({ x, y }) =>
      `translate(${x - ballHome.x}px,${y - ballHome.y}px)`;
    return [
      { transform: move(motion.from), offset: 0 },
      { transform: move(motion.to), offset: 1 },
    ];
  }
  const side = d.items[motion.index] === "right" ? 1 : 0;
  return [
    { transform: `translate(${side ? 43 : -43}px,-119px)` },
    { transform: `translate(${side ? 20 : -20}px,-36px)`, offset: 0.65 },
    { transform: "translate(0,0)" },
  ];
}

export function animatePlayroomDetails(board, draft, motion, time) {
  const run = (node, frames) => {
    if (!node) return;
    const anim = node.animate(frames, {
      duration: motion.duration,
      easing: "ease-out",
    });
    anim.currentTime = Math.max(0, time - motion.start);
  };
  if (motion.pin !== undefined) {
    const fallen = board.querySelector(
      `[data-workshop="item"][data-index="${motion.pin}"]`,
    );
    run(fallen, [
      { transform: "translate(-14px,-63px)" },
      { transform: "translate(-14px,-63px)", offset: 0.68 },
      { transform: "translate(0,0)" },
    ]);
    run(fallen?.querySelector("g g"), [
      { transform: "rotate(0deg)" },
      { transform: "rotate(0deg)", offset: 0.68 },
      { transform: "rotate(70deg)" },
    ]);
  }
  if (motion.role !== "balance") return;
  for (const side of [0, 1]) {
    const shift = motion.from[side] - balanceY(draft, side);
    for (const node of board.querySelectorAll(`[data-scale-side="${side}"]`))
      run(node, [
        { transform: `translateY(${shift}px)` },
        { transform: "translateY(0)" },
      ]);
  }
  const beam = board.querySelector(".playroom-beam");
  if (beam) {
    beam.style.transformOrigin = "500px 215px";
    const slope = (a, b) => (Math.atan2(b - a, 482) * 180) / Math.PI;
    const delta =
      slope(...motion.from) - slope(balanceY(draft, 0), balanceY(draft, 1));
    run(beam, [
      { transform: `rotate(${delta}deg)` },
      { transform: "rotate(0deg)" },
    ]);
  }
}
