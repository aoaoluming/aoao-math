const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const porch = { x: 875, y: 365 };
export const planeMailbox = (q) => ({ x: 880, y: q.episode ? 335 : 205 });
export function pinSpots(d, q) {
  return Array.from({ length: d.goal }, (_, i) => {
    const points = [
      [650, 170],
      [590, 235],
      [710, 235],
      [530, 300],
      [650, 300],
      [770, 300],
      [650, 365],
    ];
    const p = points[i % 7];
    return { x: p[0] + ((q.variant % 3) - 1) * 10, y: p[1] };
  });
}
export const beadPoint = (u) => ({
  x: 350 + 530 * u,
  y: 260 + 95 * Math.sin(u * Math.PI),
});
export function snapBead(d, u, ignore = -1) {
  const all = Array.from({ length: 10 }, (_, i) => 0.06 + i * 0.097).filter(
    (v) => d.beads.every((b, i) => i === ignore || Math.abs(b.u - v) > 0.075),
  );
  const chosen = all.sort((a, b) => Math.abs(a - u) - Math.abs(b - u))[0];
  return chosen !== undefined && Math.abs(chosen - u) < 0.18
    ? chosen
    : undefined;
}
const carried = (p) => ({
  x: clamp(p.x, 300, 955),
  y: clamp(p.y - 50, 65, 490),
});
function nearSegment(a, b, c, r) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = clamp(
      ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1),
      0,
      1,
    );
  return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy) <= r;
}
export function beginMoreAction(q, d, h) {
  if (q.route === "bowl") {
    h.ballOffset = { x: d.ball.x - h.start.x, y: d.ball.y - h.start.y };
    if (h.role === "bowl-reset") h.changed = d.pins.some(Boolean);
  }
  if (q.route === "plane") {
    h.initialY = d.plane.y;
    h.initialX = d.plane.x;
    d.plane.vx = 0;
  }
  if (q.route === "pan") {
    h.mode =
      h.role === "pancake-existing" ? "existing" : d.cooked ? "serve" : "flip";
    h.picked = h.mode === "existing";
    h.liftY = null;
    h.removed = false;
  }
  if (q.route === "light") {
    h.initialBeam = { ...d.beam };
    if (d.animals.every((a) => a.done))
      d.animals = d.animals.map((a, i) => ({
        x: 420 + (i % 3) * 130,
        y: 180 + Math.floor(i / 3) * 125,
        wake: 0,
        awake: false,
        done: false,
      }));
  }
  if (q.route === "bead") {
    h.color = h.role === "bead-existing" ? d.beads[h.index]?.color : h.index;
    h.originalU = d.beads[h.index]?.u;
  }
  if (q.route === "tower") {
    h.block =
      h.role === "block-existing"
        ? d.blocks[h.index]
        : h.role === "fallen"
          ? d.fallen[h.index]
          : { color: h.index };
    h.removed = false;
  }
  if (q.route === "music") {
    d.lastNote = -1;
    playMusic(d, h, h.point);
  }
}
function playMusic(d, h, p) {
  const index = Math.floor((p.x - 330) / 100);
  if (
    index >= 0 &&
    index < 6 &&
    p.y > 205 &&
    p.y < 440 &&
    index !== d.lastNote
  ) {
    d.lastNote = index;
    d.notes.push(index);
    d.notes = d.notes.slice(-12);
    d.count = Math.min(d.goal, d.count + 1);
    h.note = index;
    h.changed = true;
  }
}
export function moveMoreAction(q, d, h, p) {
  if (q.route === "bowl" && h.role === "bowl") {
    d.ball.target = {
      x: clamp(p.x + h.ballOffset.x, 350, 920),
      y: clamp(p.y + h.ballOffset.y, 135, 465),
    };
    h.changed ||= h.moved;
  }
  if (q.route === "plane") {
    d.plane.targetY = clamp(h.initialY + p.y - h.start.y, 120, 415);
    h.changed ||= h.moved;
  }
  if (q.route === "pan") {
    if (h.mode === "existing") {
      if (h.moved && !h.removed) {
        const side = Math.floor(h.index / 10);
        d.pancakes[side] = Math.max(0, d.pancakes[side] - 1);
        h.removed = true;
      }
      return;
    }
    d.spatula = { x: clamp(p.x, 300, 955), y: clamp(p.y, 220, 490) };
    const tip = { x: d.spatula.x, y: d.spatula.y - 100 };
    if (!h.picked && Math.abs(tip.x - 650) < 85 && Math.abs(tip.y - 320) < 65) {
      h.picked = true;
      h.liftY = p.y;
    }
    if (h.picked && h.mode === "flip") {
      d.flip = clamp((h.liftY - p.y) / 90, 0, 1);
      if (d.flip > 0.65) d.cooked = true;
    }
    h.changed ||= h.moved;
  }
  if (q.route === "light") {
    d.beam = {
      x: clamp(h.initialBeam.x + p.x - h.start.x, 350, 920),
      y: clamp(h.initialBeam.y + p.y - h.start.y, 100, 340),
    };
    h.changed ||= h.moved;
  }
  if (q.route === "bead" && h.moved && h.role === "bead-existing") {
    const u = clamp((carried(p).x - 350) / 530, 0.03, 0.95);
    if (d.beads[h.index]) d.beads[h.index].u = u;
  }
  if (q.route === "tower" && h.moved && !h.removed) {
    if (h.role === "block-existing") d.blocks.splice(h.index, 1);
    if (h.role === "fallen") d.fallen.splice(h.index, 1);
    h.removed = true;
  }
  if (q.route === "music") playMusic(d, h, p);
}
export function tickMoreAction(q, d, h, dt, time) {
  if (q.route === "bowl") {
    const old = { ...d.ball };
    if (h?.role === "bowl" && d.ball.target) {
      const k = 1 - Math.exp(-20 * dt),
        dx = (d.ball.target.x - d.ball.x) * k,
        dy = (d.ball.target.y - d.ball.y) * k;
      d.ball.x += dx;
      d.ball.y += dy;
      d.ball.vx = clamp(dx / (dt || 0.01), -300, 300);
      d.ball.vy = clamp(dy / (dt || 0.01), -300, 300);
    } else {
      d.ball.vx *= Math.exp(-6 * dt);
      d.ball.vy *= Math.exp(-6 * dt);
      d.ball.x = clamp(d.ball.x + d.ball.vx * dt, 350, 920);
      d.ball.y = clamp(d.ball.y + d.ball.vy * dt, 135, 465);
    }
    const spots = pinSpots(d, q);
    for (let i = 0; i < spots.length; i++)
      if (!d.pins[i] && nearSegment(old, d.ball, spots[i], 66)) {
        d.pins[i] = true;
        for (let j = 0; j < spots.length; j++)
          if (distance(spots[i], spots[j]) < 95) d.pins[j] = true;
      }
    d.count = d.pins.filter(Boolean).length;
  }
  if (q.route === "plane" && !d.delivered) {
    if (h) {
      d.plane.x += 108 * dt;
      d.plane.y +=
        ((d.plane.targetY ?? d.plane.y) - d.plane.y) * Math.min(1, dt * 10);
      d.plane.vx = 108;
      h.changed = true;
    } else {
      d.plane.vx = (d.plane.vx || 0) * Math.exp(-2.4 * dt);
      d.plane.x += d.plane.vx * dt;
      d.plane.y = Math.min(430, d.plane.y + 24 * dt);
    }
    const target = planeMailbox(q);
    if (d.plane.x > 810 && Math.abs(d.plane.y - target.y) < 75) {
      d.delivered = true;
      d.count = d.goal;
    }
    if (d.plane.x > 930) d.plane.x = 930;
  }
  if (q.route === "light" && h) {
    for (const a of d.animals) {
      if (a.done) continue;
      const near = distance(a, d.beam);
      if (!a.awake) {
        a.wake = near < 115 ? a.wake + dt : 0;
        if (a.wake > 0.3) {
          a.awake = true;
          h.awoke = true;
          h.changed = true;
        }
      }
      if (a.awake && near < 240) {
        h.changed = true;
        const len = distance(a, porch),
          step = Math.min(len, 115 * dt);
        a.x += ((porch.x - a.x) / (len || 1)) * step;
        a.y += ((porch.y - a.y) / (len || 1)) * step;
        if (len < 65) {
          a.done = true;
          d.count++;
        }
      }
    }
  }
  if (q.route === "tower") d.wobble *= Math.exp(-6 * dt);
}
export function finishMoreAction(q, d, h) {
  if (q.route === "bowl") {
    d.ball.target = null;
    if (h.role === "bowl-reset") {
      d.pins = Array(d.goal).fill(false);
      d.count = 0;
      d.ball = { x: 600, y: 445, vx: 0, vy: 0 };
    }
  }
  if (q.route === "plane") {
    h.changed ||= d.plane.x !== h.initialX;
    if (h.role === "plane-reset") {
      h.changed = !!d.delivered;
      d.delivered = false;
      d.plane = { x: 310, y: 325, vx: 0, vy: 0 };
    }
  }
  if (q.route === "pan") {
    if (h.mode === "flip") {
      d.flip = 0;
      h.success = !!d.cooked;
    } else if (h.picked) {
      const p =
          h.mode === "existing"
            ? carried(h.point)
            : { x: d.spatula.x, y: d.spatula.y - 100 },
        side =
          p.y > 325 && p.y < 485
            ? p.x > 315 && p.x < 545
              ? 0
              : p.x > 745 && p.x < 965
                ? 1
                : -1
            : -1;
      if (side >= 0 && d.pancakes[side] < 6) {
        d.pancakes[side]++;
        d.cooked = false;
        h.success = true;
        h.changed = true;
      } else if (
        h.mode === "existing" &&
        Math.abs(p.x - 650) < 110 &&
        Math.abs(p.y - 320) < 65
      ) {
        d.cooked = true;
        h.changed = true;
      } else if (h.mode === "existing") h.changed = false;
    }
    d.count = d.pancakes[0] + d.pancakes[1];
    d.spatula = { x: 650, y: 480 };
  }
  if (q.route === "bead") {
    const p = carried(h.point),
      u = clamp((p.x - 350) / 530, 0.03, 0.95),
      near = beadPoint(u),
      existing = h.role === "bead-existing";
    h.changed = false;
    if (h.moved && p.y > 390 && existing) {
      d.beads.splice(h.index, 1);
      h.changed = true;
    } else if (h.moved && Math.abs(p.y - near.y) < 72) {
      const value = snapBead(d, u, existing ? h.index : -1);
      if (value !== undefined) {
        if (existing) d.beads[h.index].u = value;
        else if (d.beads.length < 10)
          d.beads.push({ color: h.color, u: value });
        h.changed = true;
        h.success = true;
      }
    }
    d.count = d.beads.length;
  }
  if (q.route === "tower") {
    const p = carried(h.point),
      height = d.blocks.length,
      topY = 436 - height * 46;
    h.changed = false;
    if (h.moved && p.x < 540 && p.y > 350) {
      h.changed = h.removed;
    } else if (
      h.moved &&
      Math.abs(p.x - 700) < 90 &&
      Math.abs(p.y - topY) < 85 &&
      d.blocks.length < 7
    ) {
      if (Math.abs(p.x - 700) > 45) {
        d.fallen = d.blocks
          .concat(h.block || { color: h.index })
          .map((b, i) => ({
            ...b,
            x: 600 + (i % 4) * 83,
            y: 445 + Math.floor(i / 4) * 49,
          }))
          .slice(-8);
        d.blocks = [];
        d.wobble = 1;
      } else {
        d.blocks.push({
          color: h.block?.color ?? h.index,
          x: 700 + clamp(p.x - 700, -28, 28),
        });
        d.wobble = 0.6;
        h.success = true;
      }
      h.changed = true;
    }
    d.count = d.blocks.length;
  }
  if (q.route === "music") d.lastNote = -1;
}
