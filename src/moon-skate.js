import { skateLines } from "./companion-lines.js";
import { clamp, group, line, oval, dot } from "./moon-art.js";
import { segment } from "./moon-outdoor.js";
import {
  star,
  gradient,
  winterHills,
  glint,
  crescent,
  flurries,
} from "./moon-winter-art.js";

const sky =
  `<defs>
  ${gradient("rink-sky", ["#393677", "#8866a0", "#f2a6b5"])}
  ${gradient("rink-ice", ["#91bfed", "#afe8f1", "#7bcbdc"])}
</defs>` +
  winterHills("url(#rink-sky)", "#756ba0", 171) +
  line(
    "M-24 120C210-80 320 103 560 38Q689 0 749-18L546-20C400 46 170-86-24 89Z",
    "#92f1df29",
    "none",
  ) +
  line(
    "M1060 3Q895-47 781 35C596 158 483 11 273 86C476 27 591 187 814 47Q905-9 1060 60Z",
    "#edabe432",
    "none",
  ) +
  crescent(341, 58, 0.99) +
  flurries() +
  line(
    "M90 178Q467 137 932 182Q1012 204 1012 287L1012 523H-12L-14 275Q-13 190 90 178",
    "url(#rink-ice)",
    "#629acd",
    5,
  ) +
  line(
    "M-7 393Q142 446 461 404T1010 394M-9 285Q158 254 363 277T730 277Q948 232 1000 280",
    "none",
    "#ffffff42",
    11,
  ) +
  line(
    "M76 209Q235 170 590 188M774 191Q914 195 944 217M249 478Q405 467 488 479M765 433L902 458",
    "none",
    "#e6faff99",
    6,
  ) +
  [
    [35, 344],
    [297, 264],
    [703, 362],
    [941, 301],
    [67, 447],
    [562, 478],
  ]
    .map(([x, y]) => glint(x, y, 0.72, "#ecffff"))
    .join("");

const tracks = [
  [
    [400, 275],
    [614, 413],
    [830, 238],
  ],
  [
    [699, 329],
    [453, 424],
    [192, 261],
  ],
  [
    [295, 398],
    [519, 229],
    [797, 370],
  ],
];
const ribbon = ["#ed6b98", "#805ed5", "#1686b6"];
const lit = (n) =>
  tracks[n % 3].map(([x, y], i) => ({ x, y, note: i, lit: false }));
function nextBells(s) {
  const bells = lit(s.round + 1);
  for (const b of bells) {
    if (Math.abs(b.x - s.x) < 109 && b.y > s.y - 203 && b.y < s.y + 65)
      b.y = s.y < 395 ? 460 : 220;
  }
  return bells;
}
const leftStart = (n) => n % 3 !== 1;
const inside = (x, y) => [clamp(x, 80, 920), clamp(y, 220, 472)];
const path = (ps) =>
  "M" + ps.map(([x, y]) => Math.round(x) + " " + Math.round(y)).join("L");

function glide(s, g, x, y) {
  const d = Math.hypot(x - s.x, y - s.y);
  if (d < 0.1) return;
  for (const bell of s.bells) {
    if (!bell.lit && segment(bell.x, bell.y, s.x, s.y, x, y) <= 60) {
      bell.lit = true;
      g.sound?.("moon-note-" + bell.note);
      s.joy = 1;
    }
  }
  const dx = x - s.x;
  s.lean = clamp(s.lean * 0.48 + dx * 1.15, -14, 14);
  s.turn = dx === 0 ? s.turn : Math.sign(dx);
  s.distance += d;
  const last = s.trace.at(-1);
  if (Math.hypot(last[0] - x, last[1] - y) >= 5) {
    s.trace.push([x, y]);
    if (s.trace.length > 180) s.trace.shift();
  }
  s.x = x;
  s.y = y;
  s.moving = true;
}

const blade = (x, y) =>
  group(
    x,
    y,
    line("M-15-6v9M12-6v9M-23 3Q21 8 23 0", "none", "#4e6692", 5) +
      line("M-21 2H17", "none", "#e6ffff", 2),
  );
const skating = (s, r) => {
  const tilt = s.lean,
    up = s.joy * 24,
    stride = s.moving ? Math.sin(s.distance / 34) : 0;
  return (
    oval(s.x, s.y + 5, 52 - 9 * s.joy, 10, "#58648c42") +
    group(
      s.x,
      s.y - up,
      `<g style="--flutter:${-tilt * 0.8}deg;--spread:${s.moving ? 55 + stride * 21 : 9}deg">${r(0, -88, 0.6, 0, s.turn * 5, s.joy > 0.2)}</g>` +
        blade(-26, -2) +
        blade(25, -2),
      `rotate(${tilt * 0.68})`,
    ) +
    (s.joy > 0.1
      ? glint(s.x - 58, s.y - 57, s.joy) +
        glint(s.x + 58, s.y - 79, s.joy * 1.1)
      : "")
  );
};

export const skate = {
  name: "星光滑冰",
  icon: group(
    -58,
    -38,
    line("M-10 61Q70 100 121 16", "none", "#f37d99", 10) +
      line("M8 77Q77 115 127 35", "none", "#fffbea", 6) +
      star(110, 6, 0.96) +
      line(
        "M-5 8L32 5Q34 33 54 36Q82 39 73 56L-2 56Z",
        "#fff3de",
        "#6a5887",
        5,
      ) +
      line("M20 20h18M25 31h18", "none", "#ee809a", 6) +
      group(31, 68, blade(0, 0), "scale(1.55)"),
  ),
  ...skateLines,
  autoAfter: true,
  outcome: (s) => (s.done ? "constellation" : "glide"),
  backdrop: sky,
  init(n) {
    const x = leftStart(n) ? 166 : 847,
      y = n % 3 === 2 ? 262 : 362;
    return {
      x,
      y,
      bells: lit(n),
      round: n,
      trace: [[x, y]],
      distance: 0,
      turn: leftStart(n) ? 1 : -1,
      lean: 0,
      joy: 0,
    };
  },
  hint(s) {
    const next = s.bells.find((b) => !b.lit) || nextBells(s)[0];
    return [s.x, s.y - 64, next.x - s.x, next.y - s.y + 64];
  },
  hit: (s, x, y) => y >= 162 || (Math.abs(x - s.x) < 85 && y >= s.y - 186),
  begin(s, g) {
    if (s.done) {
      s.bells = nextBells(s);
      s.round++;
      s.done = false;
      s.trace = [[s.x, s.y]];
    }
    g.grab = Math.abs(g.x - s.x) < 94 && g.y > s.y - 185 && g.y < s.y + 36;
    if (!g.grab) s.aim = inside(g.x, g.y);
  },
  move(s, g) {
    if (g.distance < 6) return;
    // A stroke may also begin on open ice. Never join the gap to a distant
    // start with a fake swipe that could switch on stars along the way.
    if (!s.moving && !g.grab) {
      [s.x, s.y] = inside(g.startX, g.startY);
      s.trace = [[s.x, s.y]];
    }
    const grip = g.grab ? clamp(1 - g.distance / 172, 0, 1) : 0;
    const [x, y] = inside(
      g.x + (g.base.x - g.startX) * grip,
      g.y + (g.base.y - g.startY) * grip,
    );
    s.aim = null;
    glide(s, g, x, y);
  },
  hold(s, g, t) {
    const dt = clamp(t - (g.last ?? t), 0, 80);
    g.last = t;
    if (g.painted && !s.joy && !s.lean) return "idle";
    g.painted = true;
    s.joy = Math.max(0, s.joy - dt / 450);
    s.lean *= Math.exp(-dt / 192);
    if (Math.abs(s.lean) < 0.2) s.lean = 0;
    return true;
  },
  release(s, g) {
    s.aim = null;
    const bell = s.bells.find(
      (b) => !b.lit && Math.hypot(b.x - g.x, b.y - g.y) <= 60,
    );
    if (!s.moving && (!g.grab || bell) && g.distance < 6) {
      const [x, y] = bell ? [bell.x, bell.y] : inside(g.x, g.y);
      const k = Math.min(1, 115 / (Math.hypot(x - s.x, y - s.y) || 1));
      glide(s, g, s.x + (x - s.x) * k, s.y + (y - s.y) * k);
    }
    s.moving = false;
    s.takeoff = s.joy;
    s.tilt = s.lean;
    return s.distance - g.base.distance >= 6;
  },
  goal: (s) => s.bells.every((b) => b.lit),
  animate(s, t) {
    const p = clamp(t / 380, 0, 1);
    s.joy = s.takeoff * (1 - p);
    s.lean = s.tilt * (1 - p) ** 2;
    return p < 1 && (s.joy > 0 || Math.abs(s.lean) > 0.1);
  },
  paint(s, r) {
    const d = path([...s.trace, [s.x, s.y]]);
    return (
      (s.trace.length > 1
        ? (s.done ? '<g opacity=".37">' : "") +
          line(d, "none", "#ffffffce", 21) +
          line(d, "none", ribbon[s.round % 3], 12) +
          line(d, "none", "#fff4ee", 3) +
          (s.done ? "</g>" : "")
        : "") +
      (s.done && s.joy < 0.1 ? nextBells(s) : s.bells)
        .map(({ x, y, lit }) =>
          group(
            x,
            y,
            lit
              ? glint(-8, -5, 1.45) + glint(14, 7, 0.8) + glint(10, -26, 0.6)
              : oval(0, 27, 39, 7, "#49669f3a") +
                  dot(0, 0, 44, "#fff9cd55", "#fffbe4") +
                  star(0, 0, 1.04) +
                  glint(40, -29, 0.68),
          ),
        )
        .join("") +
      (s.aim ? oval(...s.aim, 36, 17, "none", "#fffdf0", 5) : "") +
      skating(s, r)
    );
  },
};
