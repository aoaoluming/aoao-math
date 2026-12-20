import { sky, clamp } from "../moon-art.js";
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
  handle,
} from "./art.js";
import {
  toy,
  near,
  tap,
  crossed,
  mix,
  sec,
  choose,
  segment,
  ease,
} from "./play.js";

const meadow =
  gradientSky("fair-hills", ["#86cced", "#ffedc6"]) +
  cloud(221, 72, 0.61) +
  cloud(790, 102, 0.69) +
  cloud(510, 193, 0.37) +
  soft("M-30 357Q82 163 311 317T664 312Q841 122 1014 241V544H-30Z", "#90c7b2") +
  soft(
    "M-15 350Q149 276 359 387T783 360Q889 294 1012 369V544H-15Z",
    "#68b1a1",
  ) +
  soft("M0 413Q235 335 481 409T1000 401V520H0Z", "#a5cf7c") +
  many(28, (i) =>
    group(
      35 + ((i * 97) % 950),
      436 + ((i * 47) % 91),
      stroke("M-7-12L0 0 10-15", "#77b465", 5),
    ),
  ) +
  flower(47, 434, 0.5) +
  flower(966, 426, 0.4, cream);
const umbrella = (x, y, k, c, angle = 0) =>
  at(
    x,
    y,
    k,
    many(13, (i) =>
      turn(
        -76 + i * 12.65,
        stroke("M0 0Q-6-41 0-108", "#99746f", 3) +
          oval(0, -112, 13, 22, c, "#fff9ec", 3),
      ),
    ) +
      dot(0, 0, 14, "#ffbf5d", ink) +
      stroke("M0 7v80", "#84546a", 8),
    angle,
  );
const beds = [211, 505, 803];
export const leaf = toy(
  "leaf",
  "蒲公英伞",
  "hill",
  at(
    5,
    19,
    0.57,
    umbrella(0, 0, 1, cream, 12) +
      leafShape(-14, 20, 0.75, 60) +
      leafShape(20, 16, 0.76, -18),
  ),
  {
    backdrop: meadow,
    init: (n) => ({ x: n % 2 ? 692 : 332, y: 304, target: (n + 2) % 3 }),
    hit: (s, x, y) => y > 48,
    hint: (s) => [s.x, 388, beds[s.target] - s.x, 0, true],
    begin(s, g) {
      s.flying = true;
      g.to = g.x;
      s.breeze = [g.x, g.y];
      g.sound?.("slide");
    },
    move(s, g) {
      g.to = clamp(g.x, 130, 870);
      s.breeze = [g.x, clamp(g.y, 120, 462)];
    },
    hold(s, g, t) {
      const dt = sec(g, t);
      s.x = mix(s.x, g.to, 1 - Math.exp(-dt * 6.8));
      s.y = Math.max(173, s.y - dt * 213);
      s.wind = (t - g.time) / 210;
      return true;
    },
    release(s, g) {
      if (tap(g) && s.y > 237) {
        s.x = mix(s.x, g.to, 0.61);
        s.y = 218;
      }
      if (s.y > 290) return false;
      s.complete = Math.abs(s.x - beds[s.target]) <= 110;
      s.fromY = s.y;
      s.flying = false;
      s.duration = 480 + 2 * (304 - s.y);
      s.cue = s.complete ? 2 : 1;
      s.result = s.complete ? "land" : "glide";
      if (s.complete) {
        s.flowered = s.target;
        s.target = (s.target + 2) % 3;
      }
      return true;
    },
    animate(s, p) {
      s.y = mix(s.fromY, 304, p * p);
    },
    paint(s, r) {
      const a = s.flying
        ? Math.sin(s.wind || 0) * 6
        : Math.sin(s.p * 6) * 11 * (1 - s.p);
      return (
        beds
          .map(
            (x, i) =>
              oval(x, 447, 101, 28, s.target === i ? "#ffe291" : "#84bd76") +
              flower(
                x,
                426,
                s.target === i ? 0.98 : 0.71,
                s.target === i ? "#ff9b97" : cream,
              ) +
              (i === s.target ? ring(x, 418, 74, cream) : ""),
          )
          .join("") +
        shadow(s.x, 453, 43 + s.y * 0.1) +
        umbrella(s.x, s.y, 0.98, cream, a) +
        r(s.x - a, s.y + 74, 0.47, a, 3, s.complete && !s.flying) +
        (s.flying
          ? many(4, (i) =>
              at(
                s.breeze[0] + Math.sin(i * 33) * 92,
                455 - ((s.wind * 49 + i * 65) % 184),
                0.75,
                stroke("M-20 25Q-37 0-10-42M-26-24L-9-47 1-23", "#fffbedb3", 6),
              ),
            )
          : "") +
        (s.complete && !s.flying
          ? burst(s.x, 413, clamp((s.p - 0.62) / 0.38, 0, 1))
          : "")
      );
    },
  },
);

const bell = (x, y, k, c = "#ffcd66") =>
  at(
    x,
    y,
    k,
    dot(0, 28, 11, "#ef895f", ink) +
      dot(0, -30, 8, cream, ink) +
      line(
        "M-26 2Q-28-27 0-27Q28-27 26 2Q26 12 40 18V27H-40V18Q-27 14-26 2Z",
        c,
        ink,
      ) +
      stroke("M-14 0l4-13", cream, 6),
  );
const cableY = (s, t) => mix(s.h[0], s.h[1], t) + 66 * t * (1 - t);
const cart = (x, y, k, r, tilt, win) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 24, "#d5e9ee", ink) +
      dot(0, 0, 11, "#94a5c8", ink) +
      stroke("M-56 149L-19 12H19L56 149", "#825573", 7) +
      (r ? r(0, 111, 0.6, 0, tilt * 0.5, win) : star(0, 100, 1.02)) +
      line("M-70 131H70L52 191H-52Z", "#e7837d", ink, 6) +
      rect(-74, 126, 148, 20, 10, "#ffbe71", ink) +
      star(0, 164, 0.48),
    tilt,
  );
export const cable = toy(
  "cable",
  "林间滑索",
  "hill",
  stroke("M-113-62L120-12", ink, 5) +
    cart(-26, -43, 0.52, null, 7) +
    bell(46, 23, 0.79),
  {
    backdrop: meadow,
    duration: 1250,
    init: (n) => ({
      h: n % 2 ? [253, 253] : [230, 230],
      t: n % 2 ? 0.83 : 0.17,
      notes: [],
    }),
    hit: (s, x, y) =>
      choose(
        x,
        y,
        [
          [91, s.h[0]],
          [909, s.h[1]],
        ],
        90,
        95,
      ) >= 0,
    hint(s) {
      const i = s.t < 0.5 ? 0 : 1;
      return [i ? 909 : 91, s.h[i], 0, 78 - s.h[i]];
    },
    begin(s, g) {
      g.side = g.x > 500 ? 1 : 0;
      s.grip = g.side;
    },
    move(s, g) {
      s.h[g.side] = clamp(g.base.h[g.side] + g.dy, 68, 266);
    },
    release(s, g) {
      delete s.grip;
      if (tap(g)) s.h[g.side] = 68;
      if (Math.abs(g.base.h[g.side] - s.h[g.side]) < 6) return false;
      if (s.h[g.side] <= 105) s.h[1 - g.side] = 255;
      const d = s.h[1] - s.h[0];
      s.from = s.t;
      s.end = Math.abs(d) < 35 ? s.t : d > 0 ? 0.83 : 0.17;
      s.notes = [];
      s.complete = s.from !== s.end;
      s.cue = +s.complete;
      s.duration = s.complete ? 1240 : 230;
      s.sound = "rope";
      s.result = s.complete ? "ride" : "lift";
      return true;
    },
    animate(s, p, sound) {
      s.t = mix(s.from, s.end, 0.5 - 0.5 * Math.cos(p * Math.PI));
      for (const i of [0, 1]) {
        const at = 0.38 + i * 0.24;
        if (!s.notes.includes(i) && (s.from - at) * (s.t - at) <= 0) {
          s.notes.push(i);
          sound?.("moon-note-" + (i + 1));
        }
      }
    },
    paint(s, r) {
      const cableLine = `M91 ${s.h[0]}Q500 ${(s.h[0] + s.h[1]) / 2 + 33} 909 ${s.h[1]}`;
      return (
        [91, 909]
          .map(
            (x, i) =>
              rect(x - 21, 43, 42, 417, 18, "#b87b60", "#835666", 6) +
              rect(x - 9, 72, 18, 221, 9, "#794e60") +
              shadow(x, 459, 46),
          )
          .join("") +
        stroke(cableLine, ink, 12) +
        stroke(cableLine, "#f7d391", 5) +
        [0.38, 0.62]
          .map((t, i) => {
            const x = 91 + 818 * t,
              y = cableY(s, t);
            return (
              stroke(`M${x} ${y}v47`, ink, 5) +
              bell(
                x,
                y + 66,
                0.84,
                s.notes.includes(i) ? "#ffed81" : "#f5938b",
              ) +
              (s.notes.includes(i) ? glint(x + 46, y + 52, 1.14) : "")
            );
          })
          .join("") +
        [91, 909]
          .map((x, i) =>
            handle(x, s.h[i], s.grip === i ? 1.53 : 1.3, "#ffbc58", true),
          )
          .join("") +
        cart(
          91 + 818 * s.t,
          cableY(s, s.t),
          0.94,
          r,
          s.p < 1 ? (s.end - s.from) * Math.sin(s.p * 9) * 15 : 0,
          s.complete,
        )
      );
    },
  },
);

function friend(x, y, k, i, blink = false) {
  const coat = ["#f9b470", "#a17568", "#ffe68d"][i];
  return at(
    x,
    y,
    k,
    (i === 0
      ? line("M-50 0L-53-52 -18-32H18L53-52 50 0", coat, ink)
      : i === 1
        ? dot(-42, -33, 21, coat, ink) +
          dot(42, -33, 21, coat, ink) +
          dot(-42, -33, 12, "#ffcba8") +
          dot(42, -33, 12, "#ffcba8")
        : stroke("M0-26Q-15-61-36-47M0-26Q-2-65 21-55", "#d99047", 7)) +
      oval(0, 4, 57, 45, coat, ink, 5) +
      (i < 2 ? oval(0, 17, 37, 26, "#ffeed7") : "") +
      smile(0, 0, 1.48, blink) +
      (i === 2
        ? line("M-12 7L0 1 13 7 0 18Z", "#f59249", ink, 3)
        : dot(0, 2, 5, ink)),
  );
}
const photo = (x, y, i, a, k = 1) =>
  at(
    x,
    y,
    k,
    rect(-61, -61, 122, 135, 7, cream, "#c09485", 4) +
      rect(-51, -51, 102, 102, 4, ["#b7dfeb", "#bde4b5", "#ffd3b5"][i]) +
      friend(0, 8, 0.73, i) +
      heart(0, 62, 0.25),
    a,
  );
const cameraBody =
  rect(-39, -49, 73, 26, 8, "#ffd59c", ink) +
  rect(-72, -33, 144, 94, 21, "#f88679", ink, 6) +
  dot(3, 13, 39, "#ffdf8e", ink) +
  dot(3, 13, 28, "#4d618a", ink) +
  dot(-4, 5, 10, "#acdfee") +
  rect(42, -19, 20, 12, 4, cream);
const hideouts = [
  [380, 172],
  [634, 249],
  [873, 133],
];
export const camera = toy(
  "camera",
  "森林小相机",
  "mint",
  photo(29, -6, 0, 12, 0.72) + at(-22, 10, 0.76, cameraBody, -11),
  {
    backdrop: meadow,
    init: (n) => ({
      photos: [],
      x: 203,
      y: 169,
      faces: [n % 3, (n + 1) % 3, (n + 2) % 3],
    }),
    hint(s) {
      const [x, y] = hideouts[s.photos.length % 3];
      return [s.x, s.y, x - s.x, y - s.y];
    },
    hit: (s, x, y) => y < 385,
    begin(s, g) {
      g.grab = near(g.x, g.y, s.x, s.y, 138, 117);
      s.shooting = true;
    },
    move(s, g) {
      s.x = clamp(g.grab ? g.base.x + g.dx : g.x, 124, 876);
      s.y = clamp(g.grab ? g.base.y + g.dy : g.y, 106, 317);
      s.focus = choose(s.x, s.y, hideouts, 118, 99);
    },
    release(s, g) {
      if (s.focus < 0) return false;
      [s.x, s.y] = hideouts[s.focus];
      s.shooting = false;
      s.photos = [...s.photos, s.faces[s.focus]].slice(-5);
      s.cue = 1;
      s.complete = new Set(s.photos).size === 3;
      s.result = "photo";
      s.sound = "cut";
      return true;
    },
    paint(s, r) {
      return (
        hideouts
          .map(([x, y], i) =>
            group(
              x,
              y,
              oval(0, 44, 109, 57, "#57ac87") +
                friend(
                  0,
                  i === s.focus ? 0 : 15,
                  1.11,
                  s.faces[i],
                  s.p < 0.24 && s.focus === i,
                ) +
                oval(-53, 87, 69, 39, "#87c973") +
                oval(49, 83, 55, 37, "#9ad676") +
                flower(-77, 79, 0.49, palette[i]),
            ),
          )
          .join("") +
        r(112, 383, 0.77, 4, 6, s.photos.length > 0) +
        at(171, 401, 0.57, cameraBody, -8) +
        rect(237, 354, 730, 155, 26, "#71618b8a", "#f6debb", 5) +
        many(5, (i) =>
          i < s.photos.length
            ? photo(320 + 140 * i, 424, s.photos[i], i % 2 ? 5 : -5, 0.9)
            : rect(
                267 + i * 140,
                367,
                109,
                118,
                10,
                "#605a8e52",
                "#fff9d793",
                4,
              ),
        ) +
        group(
          s.x,
          s.y,
          rect(
            -112,
            -89,
            224,
            178,
            31,
            s.shooting ? "#ffffff20" : "none",
            ink,
            8,
          ) +
            rect(-112, -89, 224, 178, 31, "none", "#fff9e2", 4) +
            many(4, (i) =>
              group(
                0,
                0,
                stroke("M-83-26V-60H-53", s.focus >= 0 ? "#fff787" : cream, 10),
                `scale(${i % 2 ? 1 : -1} ${i < 2 ? 1 : -1})`,
              ),
            ) +
            (s.p < 0.26 ? rect(-108, -85, 216, 170, 28, "#fffbdaac") : ""),
        )
      );
    },
  },
);

const bug = (x, y, k, turn, a, c) =>
  group(
    x,
    y,
    oval(-16, -34, 22, 31, "#d7fbff", ink, 4) +
      oval(15, -28, 20, 24, "#b7f6ff", ink, 4) +
      oval(-6, 3, 52, 35, "#ffc749", ink, 5) +
      stroke("M-29-25Q-49 0-27 31M-6-29Q-21 6-6 35", "#775069", 12) +
      dot(32, -3, 33, "#ffd263", ink) +
      smile(34, -4, 0.84) +
      (c ? dot(-44, 28, 19, c, ink) + dot(-49, 22, 6, cream) : ""),
    `rotate(${a}) scale(${k * turn} ${k})`,
  );
const flowers = [
  [340, 326],
  [585, 212],
  [830, 353],
];
const pollen = ["#ff8698", "#ffe477", "#a59dff"];
function pollinate(s, g, x, y) {
  const targets = flowers
    .map(([a, b], i) => ({
      i,
      d: Math.hypot(a - s.x, b - s.y),
      hit: segment(a, b, s.x, s.y, x, y) < 89,
    }))
    .filter((item) => item.hit && !g.seen.includes(item.i))
    .sort((a, b) => a.d - b.d);
  for (const { i } of targets) {
    g.seen.push(i);
    if (s.carry != null && s.carry !== i) {
      s.colors[i] = s.carry;
      s.last = i;
      s.carry = null;
      g.changed = true;
      g.sound?.("sparkle");
    } else if (s.carry == null) {
      s.carry = i;
      g.changed = true;
      g.sound?.("pop");
    }
  }
  if (Math.abs(x - s.x) > 1) s.direction = Math.sign(x - s.x);
  s.x = x;
  s.y = y;
}
export const bee = toy(
  "bee",
  "蜜蜂调花",
  "hill",
  flower(-39, 20, 0.84) + at(28, -8, 0.86, bug(0, 0, 1, -1, 10, "#ffea70")),
  {
    backdrop: sky,
    init: (n) => ({
      x: 246,
      y: 127,
      colors: [null, null, null],
      direction: 1,
      shift: n % 3,
    }),
    hint(s) {
      const i = s.carry == null ? s.shift : (s.carry + 1) % 3;
      return [s.x, s.y, flowers[i][0] - s.x, flowers[i][1] - s.y];
    },
    hit: (s, x, y) => x > 95 && y >= 31 && y < 475,
    begin(s, g) {
      g.seen = flowers.flatMap(([x, y], i) =>
        near(s.x, s.y, x, y, 89) ? [i] : [],
      );
      g.grab = near(g.x, g.y, s.x, s.y, 113, 104);
      s.flying = true;
    },
    move(s, g) {
      if (g.distance < 8) return;
      pollinate(
        s,
        g,
        clamp(g.grab ? g.base.x + g.dx : g.x, 96, 906),
        clamp(g.grab ? g.base.y + g.dy : g.y, 80, 412),
      );
    },
    release(s, g) {
      if (tap(g)) {
        const i = choose(g.x, g.y, flowers, 106);
        if (i < 0) return false;
        pollinate(s, g, ...flowers[i]);
      }
      if (!g.changed && g.distance < 12) return false;
      s.flying = false;
      const i = choose(s.x, s.y, flowers, 92);
      if (i >= 0) {
        s.x = flowers[i][0] + 29;
        s.y = flowers[i][1] - 104;
      }
      s.cue = +(s.carry != null);
      s.complete = s.colors.some((c) => c != null);
      s.result = s.carry == null ? (s.complete ? "mix" : "fly") : "pollen";
      return true;
    },
    paint(s, r) {
      const color = (i) => pollen[(s.shift + i) % 3];
      return (
        r(130, 329, 0.83, 7, 6, s.complete) +
        flowers
          .map(
            ([x, y], i) =>
              stroke(`M${x} ${y}Q${x + 34} 396 ${x - 11} 461`, "#519974", 13) +
              leafShape(x + 35, 425, 1.14, -11) +
              leafShape(x - 29, 403, 0.78, 208) +
              (s.carry != null && i !== s.carry
                ? ring(x, y, 92, cream, 7)
                : "") +
              flower(x, y, 1.82, color(i)) +
              (s.colors[i] == null
                ? ""
                : at(x, y, 1.24, flower(0, 0, 1, color(s.colors[i])), 30)) +
              (i === s.last ? burst(x, y, s.p, cream, 8, 110) : ""),
          )
          .join("") +
        bug(
          s.x,
          s.y,
          1.11,
          s.direction,
          s.flying ? -12 * s.direction : 4,
          s.carry == null ? null : color(s.carry),
        )
      );
    },
  },
);
