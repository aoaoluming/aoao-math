import {
  at,
  group,
  line,
  stroke,
  soft,
  dot,
  oval,
  rect,
  many,
  ink,
  cream,
  smile,
  glint,
  shadow,
  ring,
  burst,
  arrow,
  heart,
  star,
  leafShape,
  palette,
  gradientSky,
  lake,
  cloud,
  flower,
  turn,
} from "./art.js";
import {
  toy,
  clamp,
  near,
  tap,
  crossed,
  mix,
  sec,
  choose,
  segment,
  ease,
} from "./play.js";

const kelp = (x, y, k, a) =>
  at(
    x,
    y,
    k,
    stroke("M0 0Q-28-68 2-156", "#3b94a1", 9) +
      many(5, (i) =>
        leafShape(
          (i % 2 ? 1 : -1) * 31,
          -25 - i * 26,
          0.98,
          i % 2 ? -25 : 234,
          i % 2 ? "#54c49f" : "#87d488",
        ),
      ),
    a,
  );
const reef =
  gradientSky("fair-deep", ["#83dbe0", "#39aaca", "#425f99"]) +
  soft(
    "M98 0H220L43 492H-140ZM256 0H318L178 422H90ZM655 0H845L641 452H375Z",
    "#c9ffff27",
  ) +
  many(25, (i) =>
    dot(
      33 + ((i * 67) % 929),
      45 + ((i * 53) % 405),
      4 + (i % 7),
      "#bff9ff21",
      "#c2fbfc73",
    ),
  ) +
  kelp(24, 497, 0.9, 10) +
  kelp(982, 443, 0.8, -13) +
  kelp(269, 484, 0.72, 14) +
  soft(
    "M-10 437Q120 391 343 445T711 438Q847 381 1010 437V542H-10Z",
    "#e8c597",
  ) +
  soft("M0 471Q160 436 386 476T743 471Q850 427 1000 452V520H0Z", "#f6db9f") +
  many(24, (i) =>
    oval((i * 89) % 998, 449 + ((i * 29) % 66), (i % 6) + 4, 3, "#bb81795a"),
  ) +
  star(106, 464, 0.83, "#ff9176") +
  star(654, 491, 0.51, "#fd9083");

function sub(x, y, k, r, s) {
  return at(
    x,
    y,
    k,
    stroke("M-33-57V-99H-5", ink, 25) +
      stroke("M-33-57V-99H-5", "#ff986a", 14) +
      line("M-68-14L-124-42 -120 36-66 10", "#ff865f", ink) +
      rect(-108, -66, 222, 137, 68, "#ffc84f", ink, 6) +
      soft("M-93 38Q-15 61 103 34Q70 98-65 62Z", "#d37d4a74") +
      stroke("M-75-43Q-63-52-40-51", cream, 8) +
      rect(-84, 59, 130, 17, 9, "#fc936a", ink) +
      dot(85, -6, 22, "#fff3a7", "#bf794a") +
      dot(1, -6, 62, "#6e8baa", ink) +
      dot(1, -6, 53, "#adf2f1", ink) +
      (r
        ? r(0, -6, 0.34, s.turn * 6, s.turn * 5, s.open.every(Boolean))
        : smile(1, -5, 1.13)) +
      many(3, (i) => dot(-77, -8 + 15 * i, 4, "#ba764a")),
    s?.tilt || 0,
  );
}
function shell(x, y, i, open) {
  const c = ["#fc9eb0", "#b7acf8", "#ffae7c"][i];
  return group(
    x,
    y,
    shadow(0, 35, 70) +
      group(
        0,
        open ? -23 : 0,
        line(
          "M-41 22Q-94-16-53-38Q-46-59-20-51Q0-73 18-51Q40-61 50-39Q91-18 41 22Z",
          c,
          ink,
        ) +
          stroke(
            "M-50-29L-27 13M-21-43L-10 14M20-43L10 14M48-29L28 13",
            "#fff0d7",
            6,
          ),
      ) +
      line("M-68 6Q0-12 68 6Q49 55 0 47Q-54 49-68 6Z", c, ink) +
      (open
        ? dot(0, -1, 31, "#fff9ec", "#aa6687") +
          dot(-8, -7, 16, "#e7defd") +
          glint(-12, -13) +
          glint(49, -43)
        : ""),
  );
}
function swim(s, g, x, y) {
  if (x !== s.x) s.turn = Math.sign(x - s.x);
  s.tilt = clamp((y - s.y) * 0.46, -11, 11);
  s.shells.forEach(([cx, cy], i) => {
    if (
      !g.passed.includes(i) &&
      (g.target === i ||
        (!near(cx, cy, s.x, s.y, 112) &&
          segment(cx, cy, s.x, s.y, x, y) <= 112))
    ) {
      g.passed.push(i);
      s.open[i] = !s.open[i];
      g.sound?.(s.open[i] ? "moon-note-" + i : "pop");
    }
  });
  s.x = x;
  s.y = y;
}
export const dive = toy(
  "dive",
  "珊瑚潜艇",
  "sea",
  at(0, -1, 0.66, sub(0, 0, 1)) +
    dot(-83, -30, 8, "#fff8", cream) +
    dot(-70, -50, 5, "#fff8", cream),
  {
    backdrop: reef,
    init: (n) => ({
      x: 161,
      y: 232,
      turn: 1,
      open: [false, false, false],
      shells:
        n % 2
          ? [
              [376, 346],
              [597, 132],
              [855, 351],
            ]
          : [
              [374, 139],
              [620, 380],
              [864, 162],
            ],
    }),
    hint(s) {
      const [x, y] = s.shells[s.open.indexOf(false)] ?? s.shells[0];
      return [s.x, s.y, x - s.x, y - s.y];
    },
    hit: (s, x, y) => y > 26,
    begin(s, g) {
      g.passed = [];
      g.grab = near(g.x, g.y, s.x, s.y, 128, 101);
      s.active = true;
    },
    move(s, g) {
      if (g.distance < 6) return;
      swim(
        s,
        g,
        clamp(g.grab ? g.base.x + g.dx : g.x, 119, 881),
        clamp(g.grab ? g.base.y + g.dy : g.y, 108, 431),
      );
    },
    release(s, g) {
      if (tap(g)) {
        const i = choose(g.x, g.y, s.shells, 111, 108);
        const [a, b] = s.shells[i] || [g.x, g.y];
        g.target = i;
        swim(s, g, clamp(a, 119, 881), clamp(b, 108, 431));
      }
      if (!g.passed.length && near(s.x, s.y, g.base.x, g.base.y, 7))
        return false;
      s.complete = s.open.every(Boolean);
      s.cue = +s.complete;
      s.result = g.passed.length ? "pearl" : "swim";
      s.sound = s.complete ? "sparkle" : "water";
      s.active = false;
      s.tilt = 0;
      const i = choose(s.x, s.y, s.shells, 135);
      if (i >= 0) {
        const [cx, cy] = s.shells[i];
        s.x = cx - 196;
        s.y = cy;
        s.turn = 1;
      }
      return true;
    },
    paint(s, r) {
      return (
        group(
          s.x,
          s.y,
          soft("M53-6L346-110V103Z", "#fff59840"),
          `scale(${s.turn} 1)`,
        ) +
        s.shells.map(([x, y], i) => shell(x, y, i, s.open[i])).join("") +
        group(s.x, s.y, sub(0, 0, 0.93, r, s), `scale(${s.turn} 1)`) +
        many(4, (i) =>
          dot(
            s.x - (120 + i * 21) * s.turn,
            s.y - 10 - (i % 2) * 15 - 48 * s.p,
            5 + i * 2,
            "#e6fffe7d",
            "#effffc",
          ),
        ) +
        s.shells
          .map(([x, y], i) =>
            s.open[i] && near(x, y, s.x, s.y, 133)
              ? at(x, y - 72, 0.9, star(0, 0, 0.62) + glint(22, -13, 0.7))
              : "",
          )
          .join("")
      );
    },
  },
);

const beach =
  gradientSky("fair-shore", ["#91d9f5", "#ffe2b5"]) +
  cloud(121, 99, 0.75) +
  cloud(821, 99, 0.9) +
  dot(672, 98, 61, "#fff6b3") +
  rect(0, 193, 1000, 327, 0, "#5bc5ce") +
  stroke("M0 268Q81 238 187 254T465 252T760 251T1000 263", "#e9ffec", 14) +
  soft("M-6 298Q209 239 502 301T1010 246V525H-6Z", "#ffdd9f") +
  many(55, (i) =>
    oval((i * 137) % 994, 328 + ((i * 39) % 183), 3 + (i % 3), 2, "#c4795545"),
  );
const shovel = (x, y, k, full) =>
  at(
    x,
    y,
    k,
    stroke("M0 0l64-102", ink, 25) +
      stroke("M0 0l64-102", "#d68d62", 15) +
      line("M41-137Q64-136 102-100Q93-71 62-84Q22-105 41-137", "#72d1d0", ink) +
      stroke("M56-118L82-98", cream, 9) +
      line("M-28-41L43 2Q21 52-25 52Q-66 25-28-41", "#f27e65", ink) +
      (full
        ? oval(-7, 15, 41, 28, "#efb15e", "#bc7757", 4) + dot(-23, 5, 5, cream)
        : ""),
  );
const castle =
  rect(-102, -85, 204, 109, 5, "#ecb56f", "#b67854", 6) +
  many(3, (i) =>
    group(
      i * 94 - 94,
      i === 1 ? -58 : 0,
      line(
        "M-44 27V-102H-22V-85H-9V-102H9V-85H23V-102H44V27Z",
        "#ffd18b",
        "#b37553",
        6,
      ) +
        (i === 1
          ? stroke("M0-102v-81", ink, 5) +
            line("M0-180L54-160 0-143Z", "#fa8276", ink) +
            star(0, -42, 0.62)
          : rect(-10, -55, 20, 37, 10, "#bf7857")),
    ),
  ) +
  line("M-23 27V-5A23 23 0 0 1 23-5V27", "#995955", "#b37652");
const bucket = (x, y, n) =>
  group(
    x,
    y,
    stroke("M-84-84C-77-190 77-190 84-84", ink, 10) +
      line("M-99-76H99L74 63H-74Z", "#77c7ce", ink, 6) +
      oval(0, -72, 103, 25, "#477d9d", ink) +
      (n ? oval(0, -67 - n * 9, 87, 4 + 13 * n, "#f9c374", "#bf845d") : "") +
      star(0, 7, 0.88) +
      stroke("M-79-33l9 54", "#d5fff9", 8),
  );
export const dig = toy(
  "dig",
  "沙滩城堡",
  "gold",
  at(0, 40, 0.42, castle) + shovel(51, 18, 0.31, true),
  {
    backdrop: beach,
    init: (n) => ({
      loads: 0,
      x: 374 + (n % 3) * 25,
      y: 381,
      full: false,
      height: 0,
    }),
    hit: (s, x, y) =>
      s.cue >= 2
        ? near(x, y, 771, 309, 165, 182)
        : near(x, y, s.x + 27, s.y - 31, 168, 168) ||
          (near(x, y, 761, 310, 136, 160) && s.full),
    hint(s) {
      if (s.cue === 3) return [771, 344, 0, 0, true];
      if (s.cue === 2) return [771, 310, 0, -179];
      if (s.full) return [s.x, s.y, 765 - s.x, 255 - s.y];
      return [s.x + 35, s.y - 60, 0, 83];
    },
    begin(s, g) {
      g.bucket = s.cue === 2;
      s.grab = s.cue < 2;
    },
    move(s, g) {
      if (g.bucket) {
        s.height = clamp(-g.dy, 0, 182);
        return;
      }
      if (!s.grab) return;
      if (!s.full && g.distance >= 16) {
        s.full = true;
        g.sound?.("pickup");
      }
      s.x = clamp(g.base.x + g.dx, 200, 846);
      s.y = clamp(g.base.y + g.dy, 157, 446);
      s.over = s.full && near(s.x, s.y, 765, 277, 147, 116);
    },
    release(s, g) {
      s.grab = false;
      if (s.cue === 3 && tap(g)) {
        Object.assign(s, dig.init(s.round + 1), {
          complete: false,
          result: "new-sand",
        });
        return true;
      }
      if (g.bucket) {
        if (!tap(g) && s.height < 56) return false;
        s.complete = true;
        s.cue = 3;
        s.result = "castle";
        s.height = 0;
        return true;
      }
      if (s.cue === 3) return false;
      if (s.over || (g.base.full && tap(g))) {
        s.loads++;
        s.full = false;
        s.cue = s.loads === 2 ? 2 : 0;
        s.result = "pour";
        s.sound = "unload";
      } else if (!g.base.full) {
        s.full = true;
        s.cue = 1;
        s.result = "dig";
        s.sound = "pickup";
      } else return false;
      s.over = false;
      s.x = 374 + (s.round % 3) * 25;
      s.y = 381;
      return true;
    },
    paint(s, r) {
      return (
        r(137, 298, 0.87, 5, 6, s.complete) +
        oval(399, 426, 149, 31, "#d99c60") +
        at(
          386,
          405,
          1 - s.loads * 0.15 - (s.full ? 0.15 : 0),
          line(
            "M-159 14Q-109-25-78-67Q-19-116 64-66Q104-18 156 14Z",
            "#f7bc6a",
            "#c78852",
            5,
          ) + stroke("M-98-16Q-44-87 53-51", "#ffdf94", 9),
        ) +
        shadow(771, 421, 155) +
        (s.complete
          ? group(771, 391, castle) + burst(771, 280, s.p, cream, 9, 158)
          : (s.height ? at(771, 401, s.height / 200, castle) : "") +
            bucket(771, 355 - s.height, s.loads)) +
        (s.full ? ring(771, 283, 106, s.over ? "#fffb7a" : cream, 7) : "") +
        (s.cue === 2 ? arrow(907, 204, -90, 1) : "") +
        shovel(s.x, s.y, 1, s.full)
      );
    },
  },
);

function waterleaf(x, y, k, c = "#8bcd77") {
  return at(
    x,
    y,
    k,
    oval(0, 13, 103, 40, "#3b7e9a7d") +
      line("M-91-8A95 44 0 1 1-71 27L-19 6Z", c, "#3c8a70", 5) +
      stroke("M-21 6L43 17M-20 6L35-20M-20 6L71-5", "#afdf8d", 5),
  );
}
const frog = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    oval(-27, 26, 21, 12, "#6cb66e", ink) +
      oval(27, 26, 21, 12, "#6cb66e", ink) +
      oval(0, 9, 40, 28, "#95d662", ink) +
      dot(-21, -12, 17, "#b6e677", ink) +
      dot(21, -12, 17, "#b6e677", ink) +
      dot(-20, -12, 7, ink) +
      dot(20, -12, 7, ink) +
      dot(-22, -14, 2.5, "white") +
      dot(18, -14, 2.5, "white") +
      stroke("M-12 11q13 13 25 0", ink, 4) +
      oval(-24, 11, 6, 4, "#ffa48a") +
      oval(24, 11, 6, 4, "#ffa48a"),
  );
function pondJump(a, b, p, lag = 0) {
  const t = clamp((p - lag) / (1 - lag), 0, 1);
  return [mix(a[0], b[0], t), mix(a[1], b[1], t) - 80 * Math.sin(Math.PI * t)];
}
export const lily = toy(
  "lily",
  "青蛙接力",
  "sea",
  waterleaf(0, 30, 0.8) + frog(-14, -9, 1.11) + flower(46, 9, 0.49),
  {
    backdrop: lake,
    duration: 580,
    init: (n) => ({
      pads: [
        [133, 385],
        [321, 270],
        [493, 430],
        [682, 262],
        [856, 399],
      ],
      rabbit: n % 2 ? 4 : 0,
      frog: n % 2 ? 3 : 1,
      bloom: [],
    }),
    hit: (s, x, y) => choose(x, y, s.pads, 117, 93) >= 0,
    hint(s) {
      const next = s.pads.findIndex(
        (a, i) => !s.bloom.includes(i) && i !== s.rabbit,
      );
      const [x, y] = s.pads[next >= 0 ? next : (s.rabbit + 1) % 5];
      return [x + 49, y + 13, 0, 0];
    },
    begin(s, g) {
      s.selected = choose(g.x, g.y, s.pads, 117, 93);
    },
    move(s, g) {
      s.selected = choose(g.x, g.y, s.pads, 117, 93);
    },
    release(s, g) {
      const to = s.selected;
      delete s.selected;
      if (to < 0 || to === s.rabbit) return false;
      if (s.complete) s.bloom = [];
      s.prev = s.rabbit;
      s.from = s.frog;
      s.frog = s.rabbit;
      s.rabbit = to;
      if (!s.bloom.includes(to)) s.bloom.push(to);
      s.complete = s.bloom.length === 5;
      s.cue = +s.complete;
      s.result = s.complete ? "garden" : "hop";
      s.sound = "family-note-" + to;
      return true;
    },
    paint(s, r) {
      const { pads, rabbit, p } = s;
      const [x, y] = pondJump(pads[s.prev ?? rabbit], pads[rabbit], p);
      const [a, b] = pondJump(pads[s.from ?? s.frog], pads[s.frog], p, 0.28);
      return (
        pads
          .map(
            ([x, y], i) =>
              (i !== rabbit && !s.bloom.includes(i)
                ? oval(x, y, 101, 51, "#fff5a642", "#fff9bd", 6)
                : "") +
              waterleaf(x, y, 1, s.selected === i ? "#ffdf79" : "#87ca76") +
              (s.bloom.includes(i)
                ? flower(
                    x + 62,
                    y - 23,
                    0.58,
                    ["#ff91a5", "#fff0c7", "#ffbd6c"][i % 3],
                  )
                : ""),
          )
          .join("") +
        (p < 1
          ? oval(x, y + 10, 90 + 57 * p, 47 + 28 * p, "none", "#dfffffaf", 5)
          : "") +
        frog(a, b - 45, 0.92) +
        r(
          x,
          y - 103,
          0.67,
          Math.sin(p * Math.PI) * 12,
          x < a ? 4 : -4,
          p < 1 || s.complete,
        ) +
        (s.complete ? heart(x + 67, y - 136, 0.76) : "")
      );
    },
  },
);

const stone = (x, y, k = 1, a = 0) =>
  at(
    x,
    y,
    k,
    oval(0, 0, 58, 32, "#8b95b6", ink, 5) +
      soft("M-54 6Q-22 21 19 4Q31-2 56-4Q52 30 4 29Q-45 32-54 6", "#657495") +
      stroke("M-35-9Q-21-23 11-20", "#e0e5f4", 7),
    a,
  );
function skipSteps(s) {
  let x = 197;
  const steps = [[x, 385]];
  const count = clamp(Math.round(s.power / 120) + 1, 2, 5);
  const total = clamp(s.power * 1.12 + 148, 240, 712);
  for (let i = 1; i <= count; i++)
    steps.push([
      x + (total * (1 - 0.68 ** i)) / (1 - 0.68 ** count),
      385 + (s.aim * i) / count,
    ]);
  return steps;
}
export const skip = toy(
  "skip",
  "水上跳石",
  "sea",
  oval(-15, 29, 68, 14, "none", "#fff6dd", 5) +
    stone(-9, -6, 0.84, -14) +
    stroke("M-59-42L-50-30M-76-23L-62-17M50 4l14-18", cream, 5),
  {
    backdrop: lake,
    duration: 1470,
    init: (n) => ({
      target: [803, 692, 883][n % 3],
      power: 0,
      aim: 0,
      steps: [],
    }),
    hit: (s, x, y) => near(x, y, 198, 376, 142, 111) || (x >= 320 && y >= 214),
    hint: (s) => [192, 377, clamp((s.target - 322) / 1.12, 157, 516), -46],
    begin(s) {
      s.flight = false;
      s.steps = [];
      s.power = 0;
    },
    move(s, g) {
      s.power = clamp(g.dx, 0, 505);
      s.aim = clamp(g.dy * 0.56, -111, 52);
      if (s.power > 30) s.steps = skipSteps(s);
    },
    release(s, g) {
      if (tap(g) && g.x >= 320) {
        s.power = clamp((g.x - 345) / 1.12, 70, 505);
        s.aim = clamp(g.y - 385, -109, 52);
      }
      if (s.power <= 30) return false;
      s.steps = skipSteps(s);
      s.flower = s.steps.some(([x, y]) => near(x, y, s.target, 356, 106, 92));
      s.cue = 1;
      s.complete = s.flight = true;
      s.sound = "water";
      s.result = s.flower ? "lotus" : "skips";
      s.beat = 0;
      return true;
    },
    animate(s, p, sound) {
      const i = Math.floor(p * (s.steps.length - 1));
      if (i > s.beat) {
        sound?.("water");
        s.beat = i;
      }
    },
    paint(s, r) {
      const { steps, p } = s;
      let air = "",
        waves = "";
      if (steps.length > 1) {
        const u = p * (steps.length - 1),
          i = Math.floor(u),
          t = u - i;
        waves = steps
          .slice(1)
          .map(([x, y], j) =>
            j >= i && s.flight
              ? ""
              : oval(
                  x,
                  y,
                  37 + 12 * j,
                  14,
                  "none",
                  s.flight ? "#ccffff" : cream,
                  4,
                ) +
                (s.flight
                  ? oval(x, y, 21 + 7 * j, 8, "none", "#e5ffffa6", 4)
                  : ""),
          )
          .join("");
        if (s.flight && i + 1 < steps.length) {
          const [x, y] = steps[i],
            [a, b] = steps[i + 1];
          air = stone(
            mix(x, a, t),
            mix(y, b, t) - (110 - i * 17) * Math.sin(Math.PI * t),
            0.69,
            u * 190,
          );
        }
      }
      return (
        soft("M0 346Q84 316 169 346L290 522H0Z", "#dbb078") +
        r(111, 255, 0.7, 6, 6, s.flower) +
        waterleaf(s.target, 356, 0.78) +
        waves +
        (s.flower && s.flight && p > 0.84 ? flower(s.target, 322, 0.85) : "") +
        (air || stone(197, 384, 1, -12)) +
        (!air ? arrow(334, 366, -9, 0.85) : "")
      );
    },
  },
);
