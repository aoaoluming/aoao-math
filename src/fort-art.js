import { box, circle, oval, path, at, glint, bird } from "./parade-cast.js";
import { fork, fortTimbers } from "./fort-physics.js";
const ink = "#553c4a";
const dark = "#713f38";
const tile = ["#db5944", "#358d99", "#865eaa"];
const bright = ["#ff9970", "#81ded3", "#d59fdb"];
const paintWood = ["#f2b658", "#d48349", "#f2a257"];

function board(piece, n, tint) {
  const { x, y, w, h, type } = piece;
  const brick = type === "tile" || type === "eaves";
  const edge = brick ? ink : dark,
    c = brick ? tile[tint] : paintWood[n % 3];
  let skin =
    box(0, 0, w, h, 5, c, edge, 3.3) +
    path(`M4 ${h - 5}H${w - 4}`, "none", brick ? "#4e385f70" : "#9b572777", 5) +
    path(`M5 5H${w - 6}`, "none", brick ? bright[tint] : "#ffe295", 3.5);
  if (brick) {
    for (let i = 21; i < w - 8; i += 30)
      skin += path(`M${i} 3l-4 ${h - 7}`, "none", edge, 2);
  } else if (type === "crate") {
    skin +=
      box(6, 6, w - 12, h - 12, 3, "#b7663b", "#894938", 2) +
      path(
        `M5 5L${w - 5} ${h - 5}M5 ${h - 5}L${w - 5} 5`,
        "none",
        "#ffcc72",
        6,
      );
  } else if (type === "post") {
    skin +=
      path(
        `M9 8Q5 41 11 ${h * 0.53}T9 ${h - 9}M23 16L23 ${h * 0.35}`,
        "none",
        "#ffdc94",
        3,
      ) + oval(18, h * 0.68, 4, 9, "#9b5127aa");
    for (const dy of [5, h - 23])
      skin +=
        box(1, dy, w - 2, 16, 2, "#875767", ink, 2) +
        circle(w / 2, dy + 8, 3.3, "#fff1b3");
  } else {
    for (let x = 15; x < w - 6; x += 53)
      skin += circle(x, 12, 3.5, "#733e36") + circle(x - 1, 11, 1.4, "#ffffc9");
    skin += path(
      `M28 13q14 3 27 0M${w / 2} 12q24-4 42 0`,
      "none",
      "#af5a3b",
      2,
    );
  }
  return `<g data-timber="${n}" data-part="${type}" transform="translate(${x} ${y})">${skin}</g>`;
}
export function fortArt(s) {
  return fortTimbers(s)
    .map((wood, i) => board(wood, i, s.tint))
    .join("");
}

// Pieces originate at the plank they belonged to. The impulse is stronger
// near the actual impact. After one bounce they settle, then fade.
export function splinters(s, age, contact) {
  const cx = (contact?.x ?? s.x) - s.x,
    cy = (contact?.y ?? s.y) - s.y;
  const t = Math.min(age, 1.42);
  let result = "";
  for (const [n, b] of fortTimbers(s).entries()) {
    const long = b.w >= b.h;
    const count = Math.max(1, Math.ceil(Math.max(b.w, b.h) / 57));
    for (let i = 0; i < count; i++) {
      const len = (long ? b.w : b.h) / count;
      const x = b.x + (long ? len * (i + 0.5) : b.w / 2),
        y = b.y + (long ? b.h / 2 : len * (i + 0.5));
      const k = 1 + n * 7 + i * 3;
      const theta = Math.atan2(y - cy, x - cx);
      const force = 155 / (1 + Math.hypot(x - cx, y - cy) / 130);
      const vx = force * Math.cos(theta) + Math.sin(k * 17) * 75;
      const vy = force * Math.sin(theta) * 0.56 - 80 - (k % 5) * 20;
      const a = 580;
      const base = s.base - s.y - 6;
      const floorTime =
        (-vy + Math.sqrt(vy * vy + 4 * a * Math.max(0, base - y))) / (2 * a);
      const since = Math.max(0, t - floorTime);
      const px =
        x + vx * (Math.min(t, floorTime) + 0.24 * Math.min(since, 0.32));
      const py = since
        ? base +
          Math.min(
            0,
            a * since * since - 0.24 * (vy + 2 * a * floorTime) * since,
          )
        : y + vy * t + a * t * t;
      const angle =
        (long ? 0 : 90) +
        (k % 2 ? 1 : -1) * Math.min(t, floorTime + 0.22) * (215 + (k % 5) * 90);
      const w = len * 0.82,
        h = Math.min(18, (long ? b.h : b.w) * 0.78);
      const c = ["eaves", "tile"].includes(b.type)
        ? tile[s.tint]
        : paintWood[k % 3];
      result += at(
        px,
        py,
        box(-w / 2, -h / 2, w, h, 3, c, dark, 2.5) +
          path(`M${-w * 0.32} -3h${w * 0.57}`, "none", "#ffeeaa", 2.5),
        1 - 0.3 * Math.min(1, since * 4),
        angle,
      );
    }
  }
  return `<g opacity="${Math.max(0, 1 - Math.max(0, t - 0.83) * 1.8)}">${result}</g>`;
}

export function forkStand() {
  const wood = (d, w) =>
    path(d, "none", dark, w + 7) +
    path(d, "none", "#c67c46", w) +
    path(d, "none", "#eaaa63", w * 0.52);
  return at(
    fork.x,
    fork.y,

    wood("M0 241L-1 62Q-35 40-43-12", 26) +
      wood("M-2 60Q30 44 43-12", 26) +
      box(-29, 212, 57, 35, 8, "#8b5054", dark, 4) +
      path("M-16 76l32 6m-33 4 33 6m-33 4 33 6", "none", "#743e38", 8) +
      path("M-16 76l32 6m-33 4 33 6m-33 4 33 6", "none", "#ffdb84", 4) +
      [-43, 43]
        .map((x) =>
          at(
            x,
            -11,
            box(-15, -12, 30, 28, 8, "#83515c", ink, 3) +
              path("M-12-5H12M-12 7H12", "none", "#ffdc8e", 4),
          ),
        )
        .join(""),
  );
}
export function forkBend(pos, progress = 0) {
  return (
    21 *
    (pos.tension || 0) ** 1.55 *
    (1 - progress) *
    Math.min(1, Math.max(0, (fork.x - pos.x) / 52))
  );
}
function band(x, y, birdX, birdY, tension = 0) {
  const d = `M${x} ${y}Q${(x + birdX) / 2} ${(y + birdY) / 2 + 16 * Math.max(0, 1 - tension * 5)} ${birdX} ${birdY}`;
  const width = 13 - 3 * tension;
  const color = `rgb(${234 - 60 * tension} ${142 - 89 * tension} ${72 - 22 * tension})`;
  return (
    path(d, "none", "#4c2232", width + 6) +
    path(d, "none", color, width) +
    path(d, "none", "#ffc774", width * 0.3)
  );
}
export function aimingBird(pos, releaseProgress = 0) {
  const tension = (pos.tension || 0) * (1 - releaseProgress);
  const bend = forkBend(pos, releaseProgress);
  const tilt =
    ((Math.atan2(fork.y - pos.y, Math.max(1, fork.x - pos.x)) * 180) /
      Math.PI) *
    Math.min(1, Math.max(0, fork.x - pos.x) / 34);
  const angle = pos.angle ?? tilt;
  const size = 0.93 - 0.15 * releaseProgress;
  const squeeze = 0.1 * tension;
  return (
    band(fork.x + 43 - bend, fork.y - 10, pos.x + 4, pos.y + 10, tension) +
    band(fork.x - 43 - bend, fork.y - 10, pos.x - 6, pos.y + 12, tension) +
    `<g data-bird-at="${pos.x},${pos.y}">${at(pos.x, pos.y, `<g transform="scale(${1 - squeeze} ${1 + squeeze})">${bird()}</g>`, size, angle)}</g>` +
    at(
      pos.x,
      pos.y,
      path(
        "M-31 9Q-18 35 3 30Q20 29 29 13Q17 37-9 37Q-32 32-31 9Z",
        "#a75645",
        ink,
        3,
      ),
      size,
      angle,
    )
  );
}
export function relaxedBand(dy = 0) {
  const d = `M-43-10Q0 ${57 + 2 * dy} 43-10`;
  return `<g data-slack>${at(
    fork.x,
    fork.y,
    path(d, "none", "#492833", 17) +
      path(d, "none", "#c67340", 10) +
      path(d, "none", "#ffbb6a", 3) +
      box(-12, 16 + dy, 24, 14, 6, "#974931", "#532d37", 3),
  )}</g>`;
}
export function landing(p, t) {
  if (!p || t > 0.54) return "";
  const f = t / 0.54;
  const wet = p.type === "water";
  const spray = Array.from({ length: 11 }, (_, i) => {
    const dx = (i - 5) * (11 + (i % 4)) * f;
    const dy = -(42 + ((i * 29) % 53)) * 4 * f * (1 - f);
    return at(
      dx,
      dy,
      oval(
        0,
        0,
        7,
        wet ? 17 : 8,
        wet ? (i % 2 ? "#fffcda" : "#71e1ec") : i % 2 ? "#ffe494" : "#be7546",
        wet ? "#f3fffa" : "#a0684d",
        3,
      ),
      1 - f * 0.73,
      (i - 5) * 13,
    );
  }).join("");
  const burst = wet
    ? oval(0, 1, 18 + 84 * f, 6 + 14 * f, "none", "#ebffff", 6)
    : at(
        0,
        -18 * f,
        path(
          "M-56 0Q-94-21-61-42Q-38-55-23-33Q-24-78 8-72Q35-69 30-40Q63-62 77-28Q85-5 48 1Z",
          "#ffe3ae",
          "#b6774a",
          4,
        ) +
          path("M-58-27Q-52-38-40-32M-10-51Q-3-67 11-58", "none", "#fff5d6", 6),
        Math.sin(Math.PI * Math.min(1, 1.2 * f)) ** 0.6,
      );
  return `<g data-fort-landing="${p.type}" transform="translate(${p.x} ${p.y})" opacity="${1 - f * f}">${burst + spray}</g>`;
}

export function blastSpot(p, t) {
  if (!p || t > 0.52) return "";
  const f = Math.min(1, t / 0.52);
  const grow = Math.max(0.05, Math.sin(Math.PI * Math.pow(f, 0.63)));
  const star = (radius, c, offset = 0) => {
    const points = Array.from({ length: 22 }, (_, i) => {
      const a = (i * Math.PI) / 11 + offset;
      const r = radius * (i % 2 ? 0.5 : 1) * (0.88 + 0.19 * Math.sin(i * 7.3));
      return [Math.cos(a) * r, Math.sin(a) * r].join(" ");
    });
    return path("M" + points.join("L") + "Z", c, "none");
  };
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const l = 24 + f * (i % 2 ? 78 : 61);
    return at(
      Math.cos(a) * l,
      Math.sin(a) * l,
      path("M8 0L26 0", "none", i % 2 ? "#ff9649" : "#fff1a2", 6) +
        glint(31, 0, 0.45),
      1 - f * 0.43,
      i * 45,
    );
  }).join("");
  const flash =
    star(92 * grow, "#f77936") +
    star(69 * grow, "#ffca42", 0.12) +
    star(42 * grow, "#fff8bd") +
    circle(0, 0, 12 + 54 * f, "none", "#fff4af", 4);
  return `<g data-fort-boom data-x="${p.x}" data-y="${p.y}" transform="translate(${p.x} ${p.y})" opacity="${1 - f * f}">${rays}${flash}</g>`;
}
