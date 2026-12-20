import {
  angleStep,
  choose,
  clamp,
  crossed,
  ease,
  mix,
  near,
  tap,
  toy,
} from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  fairground,
  flower,
  glint,
  group,
  ink,
  line,
  many,
  oval,
  palette,
  path,
  rect,
  ring,
  shadow,
  smile,
  soft,
  star,
  stroke,
  studio,
  turn,
  workshop,
} from "./art.js";

const wool = [
  ...[0, 1, 2, 3].map((i) => [454 + i * 89, 151 + Math.abs(1.5 - i) * 15]),
  ...[0, 1, 2, 3, 4].map((i) => [412 + i * 90, 256]),
  ...[0, 1, 2, 3].map((i) => [448 + i * 89, 364 - Math.abs(1.5 - i) * 14]),
  [258, 145],
  [330, 132],
];
const fleece = ["#fff9dc", "#fbdbed", "#d6f6eb", "#f7e7ca"];
const curl = (x, y, c, k = 1) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 60, c, "#9a7880") +
      stroke(
        "M-38 0C-38-53 48-40 34 9C24 41-22 31-13 5Q-7-11 9 1",
        "#bd948581",
        8,
      ) +
      stroke("M-34-32l14-9", "white", 9),
  );
const sheep = (x, y, k, win) =>
  at(
    x,
    y,
    k,
    oval(-53, -30, 41, 22, "#dfa088", ink) +
      oval(55, -30, 41, 22, "#dfa088", ink) +
      oval(0, 2, 72, 80, "#f5c196", ink, 6) +
      oval(0, 39, 50, 33, "#ffe1ae") +
      smile(0, 8, 1.8, win) +
      soft("M-10 6Q0 1 10 6Q7 15 0 15Q-7 14-10 6", ink),
  );
const drop = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    line(
      "M0-62C-18-30-52-1-48 21A49 49 0 0 0 48 21C52-1 18-30 0-62Z",
      "#70d8f0",
      ink,
      6,
    ) +
      stroke("M-24 3L-13-14", "#fff", 10) +
      smile(0, 28, 0.92),
  );
const comb = (x, y) =>
  at(
    x + 27,
    y + 22,
    0.83,
    many(6, (i) => rect(-44 + i * 15, 0, 12, 39, 6, "#fffbd6", ink, 3)) +
      rect(-55, -25, 111, 37, 13, "#ff9d97", ink, 5) +
      heartBadge,
    -23,
  );
const heartBadge = flower(0, -8, 0.33, cream);
function trim(s, g) {
  wool.forEach(([x, y], i) => {
    if (!s.shorn.includes(i) && crossed(g, x, y, 70)) {
      s.shorn.push(i);
      g.sound?.("rub");
    }
  });
  s.brush = [clamp(g.x, 230, 830), clamp(g.y, 68, 405)];
}
export const salon = toy(
  "salon",
  "绵羊理发",
  "hill",
  curl(22, 6, cream, 0.81) +
    sheep(-21, 11, 0.56, true) +
    curl(-31, -34, cream, 0.4) +
    curl(-3, -34, cream, 0.43) +
    drop(62, -30, 0.42),
  {
    backdrop: fairground + shadow(521, 458, 296, 29),
    init: (n) => ({ shorn: [], tone: n % 4 }),
    hint(s) {
      if (s.complete) return [897, 170, 0, 0];
      const i = wool.findIndex((_, i) => !s.shorn.includes(i));
      const [x, y] = wool[i];
      return [x, y, x > 512 ? -183 : 182, 17];
    },
    hit: (s, x, y) =>
      near(x, y, 897, 170, 96) ||
      (!s.complete && near(x, y, 540, 256, 348, 215)),
    begin(s, g) {
      g.grow = near(g.x, g.y, 897, 170, 96);
      if (!g.grow) trim(s, g);
    },
    move(s, g) {
      if (!g.grow) trim(s, g);
    },
    release(s, g) {
      delete s.brush;
      if (g.grow) {
        if (!s.shorn.length || !tap(g)) return false;
        s.shorn = [];
        s.tone = (s.tone + 1) % 4;
        s.result = "grow";
        s.sound = "water";
      } else {
        if (s.shorn.length === g.base.shorn.length) return false;
        s.result = "trim";
        s.sound = "cut";
      }
      s.complete = s.shorn.length === wool.length;
      s.cue = +s.complete;
      return true;
    },
    paint(s, r) {
      const c = fleece[s.tone],
        k = s.result === "grow" ? 0.19 + 0.81 * ease(s.p) : 1;
      return (
        r(122, 323, 0.84, 6, 6, s.complete) +
        many(4, (i) =>
          group(
            426 + i * 90,
            357,
            rect(-24, 0, 48, 99, 21, "#d79577", ink, 6) +
              rect(-26, 70, 52, 32, 12, ink),
          ),
        ) +
        oval(577, 254, 224, 144, "#fbe2bc", ink, 6) +
        many(6, (i) =>
          stroke("M" + (435 + i * 52) + " 273q10 20 23 0", "#dbad8b", 6),
        ) +
        sheep(285, 240, 1.35, s.complete) +
        wool
          .map(([x, y], i) =>
            s.shorn.includes(i) ? "" : curl(x, y, c, k * (i > 12 ? 0.74 : 1)),
          )
          .join("") +
        (s.shorn.length
          ? many(s.shorn.length, (i) =>
              curl(816 + (i % 5) * 29, 462 - 32 * Math.floor(i / 5), c, 0.39),
            )
          : "") +
        dot(897, 170, 79, s.shorn.length ? cream : "#cbdecd", ink) +
        drop(897, 164, 0.91) +
        (s.complete ? glint(830, 95, 1.66) : "") +
        (s.brush ? comb(...s.brush) : "") +
        (s.result === "grow"
          ? many(6, (i) => drop(352 + 86 * i, 45 + s.p * 139, 0.4 * (1 - s.p)))
          : "")
      );
    },
  },
);

// Both radii and angular speeds use the tooth count. A full turn of the
// driving wheel advances the other wheels by exactly fourteen pitches.
function gear(x, y, n, color, a = 0, k = 1) {
  const radius = n * 10;
  const teeth = [];
  for (let i = 0; i < n; i++) {
    for (const [f, d] of [
      [-0.36, -12],
      [-0.2, 11],
      [0.2, 11],
      [0.36, -12],
    ]) {
      const t = ((i + f) * 2 * Math.PI) / n;
      teeth.push([(radius + d) * Math.cos(t), (radius + d) * Math.sin(t)]);
    }
  }
  return at(
    x,
    y,
    k,
    line(path(teeth) + "Z", color, ink, 5) +
      dot(0, 0, radius - 23, "#fff6c641", "#fff3aa") +
      many(n / 2, (i) =>
        turn(
          (i * 720) / n,
          oval(0, -radius * 0.59, n * 1.3, n * 1.64, "#946473", ink, 4),
        ),
      ) +
      dot(0, 0, 27, "#ffdc92", ink) +
      dot(0, 0, 14, cream, ink) +
      dot(0, 22 - radius, 7, cream),
    a,
  );
}
const chick = (x, y, k, up, a = 0) =>
  at(
    x,
    y,
    k,
    line("M0-37Q-22-73-4-63Q0-71 10-65Q26-69 10-36Z", "#ffb44f", ink, 4) +
      oval(0, 0, 61, 54, "#ffe478", ink, 5) +
      smile(0, -5, 1.45, !up) +
      line("M-14 4L0-5 14 4 0 16Z", "#ff9960", ink, 3) +
      (up ? glint(-68, -40, 1.24) + glint(63, -43, 0.91) : ""),
    a,
  );
const turnHint = stroke(
  "M327 204Q410 161 476 235M450 233L478 235 474 207",
  cream,
  10,
);
export const gears = toy(
  "gears",
  "齿轮工坊",
  "gold",
  gear(-28, 11, 14, palette[1], -11, 0.35) +
    gear(38, 21, 8, palette[2], 0, 0.36) +
    chick(43, -23, 0.56, true),
  {
    backdrop:
      workshop +
      rect(192, 66, 746, 414, 37, "#ba8364", ink, 6) +
      rect(218, 90, 696, 360, 24, "#835d69", ink, 5) +
      many(4, (i) =>
        dot(i % 2 ? 912 : 218, i < 2 ? 88 : 457, 8, "#ffdf94", ink),
      ),
    init: (n) => ({ x: 123, y: 390, turned: 0, dial: (n * 360) / 14 }),
    hit: (s, x, y) =>
      s.fitted ? near(x, y, 380, 292, 182) : near(x, y, s.x, s.y, 118),
    hint: (s) =>
      s.fitted
        ? [380, 181, 0, 0, false, "circle", 111, 111, -Math.PI / 2]
        : [s.x, s.y, 600 - s.x, 292 - s.y],
    begin(s, g) {
      s.moving = true;
      if (s.fitted) angleStep(g, 380, 292, 45);
    },
    move(s, g) {
      if (s.fitted) {
        const change = (angleStep(g, 380, 292, 45) * 180) / Math.PI;
        s.dial += change;
        s.turned += Math.abs(change);
        if (Math.floor(s.turned / 36) !== g.tick && Math.abs(change) > 0) {
          g.tick = Math.floor(s.turned / 36);
          g.sound?.("tap");
        }
      } else {
        s.x = clamp(g.base.x + g.dx, 98, 897);
        s.y = clamp(g.base.y + g.dy, 97, 423);
      }
    },
    release(s, g) {
      delete s.moving;
      if (!s.fitted) {
        if (!near(s.x, s.y, 600, 292, 125)) return false;
        s.x = 600;
        s.y = 292;
        s.fitted = true;
        s.cue = 1;
        s.result = "fit";
        s.sound = "place";
      } else {
        if (tap(g)) {
          s.turned += 37;
          s.dial += 37;
        }
        if (s.turned === g.base.turned) return false;
        s.complete = s.turned >= 60;
        s.result = s.complete ? "hatch" : "turn";
        s.sound = s.complete ? "duck" : "roll";
      }
      return true;
    },
    paint(s, r) {
      const up = s.turned >= 60,
        d = (s.dial * Math.PI) / 180;
      return (
        r(115, 158, 0.88, 5, 6, up) +
        chick(
          787,
          up ? 79 + 7 * Math.sin(d * 3) : 109,
          0.92,
          up,
          up ? Math.sin(d * 2) * 13 : 0,
        ) +
        line(
          "M705 103L732 124 757 104 792 124 825 104 849 124 866 103Q854 170 784 171Q716 169 705 103Z",
          cream,
          ink,
        ) +
        gear(380, 292, 14, palette[1], s.dial) +
        gear(780, 292, 10, palette[0], s.dial * 1.4) +
        (s.fitted
          ? ""
          : ring(600, 292, 80, cream, 6) +
            dot(600, 292, 25, cream, ink) +
            dot(600, 292, 13, "#956f75")) +
        gear(s.x, s.y, 8, palette[2], 22.5 - 1.75 * s.dial) +
        (s.fitted && !s.moving && !up ? turnHint : "") +
        (s.result === "fit" ? burst(600, 292, s.p) : "")
      );
    },
  },
);
