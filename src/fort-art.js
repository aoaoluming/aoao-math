import { box, circle, oval, path, at, glint, bird } from "./parade-cast.js";
import { fork, fortTimbers, ground } from "./fort-physics.js";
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
      const base = ground - s.y - 6;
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
    oval(0, 161, 82, 12, "#4c5e4255") +
      wood("M0 152L-1 62Q-35 40-43-12", 26) +
      wood("M-2 60Q30 44 43-12", 26) +
      box(-29, 133, 57, 25, 8, "#8b5054", dark, 4) +
      path("M-16 72l32 6m-33 4 33 6m-33 4 33 6", "none", "#743e38", 8) +
      path("M-16 72l32 6m-33 4 33 6m-33 4 33 6", "none", "#ffdb84", 4) +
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
function band(x, y, birdX, birdY, taut) {
  const d = `M${x} ${y}Q${(x + birdX) / 2} ${(y + birdY) / 2 + (taut ? 0 : 13)} ${birdX} ${birdY}`;
  return (
    path(d, "none", "#522c3c", 11) +
    path(d, "none", taut ? "#ee7454" : "#b95956", 6) +
    path(d, "none", "#ffb06d", 1.7)
  );
}
export function aimingBird(pos, releaseProgress = 0) {
  const taut = Math.hypot(pos.x - fork.x, pos.y - fork.y) > 19;
  const tilt = Math.min(18, Math.max(-32, (fork.y - pos.y) * 0.3));
  const angle = tilt + ((pos.angle ?? tilt) - tilt) * releaseProgress;
  return (
    band(fork.x + 43, fork.y - 10, pos.x + 4, pos.y + 10, taut) +
    band(fork.x - 43, fork.y - 10, pos.x - 6, pos.y + 12, taut) +
    `<g data-bird-at="${pos.x},${pos.y}">${at(pos.x, pos.y, bird(), 0.93 - 0.15 * releaseProgress, angle)}</g>` +
    at(
      pos.x,
      pos.y,
      path(
        "M-31 9Q-18 35 3 30Q20 29 29 13Q17 37-9 37Q-32 32-31 9Z",
        "#a75645",
        ink,
        3,
      ),
    )
  );
}
export function relaxedBand(dy = 0) {
  return (
    band(fork.x - 43, fork.y - 10, fork.x, fork.y + 9 + dy, false) +
    band(fork.x + 43, fork.y - 10, fork.x, fork.y + 9 + dy, false)
  );
}
export function impactStar(x, y) {
  return at(
    x,
    y,
    circle(0, 0, 18, "#ffe68a", "#fff6c8", 5) +
      path(
        "M0-23L6-7L22 0L7 6L0 22L-6 7L-22 0L-7-6Z",
        "#ffdd48",
        "#713c2a",
        3.6,
      ) +
      glint(1, -1, 0.7),
  );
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
  const ember = p.type === "grass";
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
  return `<g data-fort-boom data-x="${p.x}" data-y="${p.y}" transform="translate(${p.x} ${p.y}) scale(${ember ? 0.56 : 1})" opacity="${1 - f * f}">${rays}${flash}</g>`;
}
