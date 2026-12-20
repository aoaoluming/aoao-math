import { clamp, choose, near, tap, toy } from "./play.js";
import {
  at,
  burst,
  cream,
  dot,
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
  soft,
  stroke,
  studio,
  turn,
  twilight,
} from "./art.js";

const swatches = Array.from({ length: 5 }, (_, i) => [868, 69 + i * 95]);
const paints = ["#ff93aa", "#ffe075", "#69ebe5", "#c9b3ff", "#fffce6"];
const tray = (x, y, c, selected) =>
  group(
    x,
    y,
    dot(0, 4, 39, "#a77686", ink) +
      dot(0, 0, 40, cream, ink) +
      dot(0, 0, 32, c) +
      stroke("M-20-10q6-14 23-12", "white", 6) +
      (selected ? oval(0, 0, 46, 46, "none", "#fff5ac", 6) : ""),
  );

function penPoint(g) {
  const x = g.x - 500,
    y = g.y - 259;
  const k = 209 / Math.max(209, Math.hypot(x, y));
  return [Math.round(x * k), Math.round(y * k)];
}
// Six identical rotations maintain a continuous line, even across a spoke.
function petals({ color, points }) {
  const c = paints[color];
  const d =
    points.length === 1
      ? dot(...points[0], 12, c)
      : stroke(path(points), c, 14) + stroke(path(points), "#ffffff50", 5);
  return many(6, (i) => turn(i * 60, d));
}
const mirror = (r) =>
  dot(0, 0, r + 16, "#f9ba76", ink) +
  dot(0, 0, r + 8, "#ffe798", ink) +
  dot(0, 0, r, "#37366b", ink);
const rosette =
  mirror(43) +
  many(6, (i) =>
    turn(
      i * 60,
      line(
        "M0-4Q-23-31 0-39Q23-31 0-4",
        i % 2 ? "#61eae6" : "#f891b6",
        "#fff3be",
        3,
      ),
    ),
  ) +
  dot(0, 0, 8, "#ffe783");
export const prism = toy("prism", "万花镜", "night", rosette, {
  backdrop:
    twilight +
    group(
      500,
      259,
      mirror(224) +
        many(6, (i) =>
          turn(
            i * 60,
            stroke("M0 0V-221", "#fff8c329", 3) + dot(0, -232, 5, "#fff7cd"),
          ),
        ) +
        ring(0, 0, 144, "#a6eaf422", 3),
    ) +
    rect(813, 9, 110, 500, 54, "#8e72ad", "#f9c8ac", 6),
  init: (n) => ({ color: n % paints.length, marks: [] }),
  hint(s) {
    return s.cue ? [...swatches[(s.color + 1) % 5], 0, 0] : [529, 180, 65, -96];
  },
  hit: (s, x, y) =>
    near(x, y, 500, 259, 239) || choose(x, y, swatches, 65, 51) >= 0,
  begin(s, g) {
    g.ink = choose(g.x, g.y, swatches, 65, 51);
    if (g.ink < 0) s.pen = { color: s.color, points: [penPoint(g)] };
  },
  move(s, g) {
    if (!s.pen) return;
    const pt = penPoint(g),
      a = s.pen.points;
    if (near(...pt, ...a.at(-1), 6)) return;
    if (a.length >= 96) s.pen.points = a.filter((_, i) => i % 2 === 0);
    s.pen.points.push(pt);
  },
  release(s, g) {
    if (!s.pen) {
      if (!tap(g) || g.ink === s.color) return false;
      s.color = g.ink;
      s.cue = 0;
      s.sound = "tap";
      s.result = "ink";
    } else {
      s.marks.push(s.pen);
      if (s.marks.length > 24) s.marks.shift();
      delete s.pen;
      s.cue = 1;
      s.complete = true;
      s.sound = "sparkle";
      s.result = "petals";
    }
    return true;
  },
  paint(s, r) {
    return (
      r(133, 343, 0.91, 5, 6, s.complete) +
      swatches
        .map(([x, y], i) => tray(x, y, paints[i], i === s.color))
        .join("") +
      group(
        500,
        259,
        (s.marks.length || s.pen
          ? ""
          : many(6, (i) =>
              turn(i * 60, stroke("M12-48Q64-127 17-185", "#f3d8e42e", 12)),
            )) +
          s.marks.map(petals).join("") +
          (s.pen ? petals(s.pen) : "") +
          (s.result === "petals"
            ? burst(0, 0, s.p, paints[s.color], 12, 227)
            : ""),
      ) +
      at(165, 127, 0.84, rosette, -12)
    );
  },
});

const jars = [
  [888, 95],
  [888, 241],
  [888, 387],
];
// A pair can be combined in either order. After painting, start a new mix.
const tint = [
  "#faf9e6",
  "#fb767d",
  "#ffda46",
  "#ff9c45",
  "#61acf3",
  "#b479df",
  "#65d589",
];
const glass = (n, colors) => {
  const step = (2 * Math.PI) / n,
    a = step / 2,
    x = 201 * Math.sin(a),
    y = 201 * Math.cos(a);
  return (
    dot(0, 0, 228, "#eaaa66", ink) +
    dot(0, 0, 218, "#ffdf8d", ink) +
    many(n, (i) =>
      turn(
        (i * 360) / n,
        line(
          "M0 0L" + -x + " " + -y + "A201 201 0 0 1 " + x + " " + -y + "Z",
          tint[colors[i] || 0],
          ink,
          9,
        ) +
          stroke("M-25-172Q-10-181 26-171", "#ffffffa6", 13) +
          soft("M-16-126L0-155 16-126 0-98Z", "#ffffff6e"),
      ),
    ) +
    dot(0, 0, 73, "#ffc96b", ink) +
    dot(0, 0, 61, tint[colors[n] || 0], ink) +
    stroke("M-38-25Q-19-49 4-44", "#fff9d7", 8) +
    many(n, (i) => turn(((i + 0.5) * 360) / n, dot(0, -214, 7, cream, ink)))
  );
};
function pane(s, x, y) {
  if (near(x, y, 533, 255, 73)) return s.n;
  return (
    (s.n + Math.round((Math.atan2(x - 533, 255 - y) * s.n) / (Math.PI * 2))) %
    s.n
  );
}
function paneCenter(s, i) {
  if (i === s.n) return [533, 255];
  const a = (i * 2 * Math.PI) / s.n;
  return [533 + 138 * Math.sin(a), 255 - 138 * Math.cos(a)];
}
const bowl = (x, y, k, c) =>
  at(
    x,
    y,
    k,
    line("M-77-6Q-71 52-23 53H23Q71 52 77-6Z", "#d2bbdf", ink, 6) +
      stroke("M-64 21Q0 55 64 21", cream, 8) +
      oval(0, -9, 77, 39, cream, ink, 5) +
      oval(0, -6, 64, 29, c) +
      stroke("M-45-10Q-29-24 4-24", "#ffffffab", 9) +
      glint(40, -10, 0.95),
  );
export const paint = toy(
  "paint",
  "玻璃花窗",
  "mint",
  at(-13, -3, 0.25, glass(6, [1, 3, 2, 6, 4, 5, 2])) +
    bowl(44, 25, 0.41, tint[1]),
  {
    backdrop:
      studio +
      rect(800, 16, 175, 461, 64, "#fed397", ink, 6) +
      shadow(537, 473, 222, 26),
    init: (n) => ({
      n: 6 + (n % 3),
      parts: Array(7 + (n % 3)).fill(0),
      pigment: 0,
      applied: false,
    }),
    hint(s) {
      const i = s.parts.indexOf(0);
      return s.pigment && !s.applied
        ? [...paneCenter(s, Math.max(0, i)), 0, 0]
        : [...jars[(s.round + s.parts.filter(Boolean).length) % 3], 0, 0];
    },
    hit: (s, x, y) =>
      near(x, y, 533, 255, 230) || choose(x, y, jars, 94, 75) >= 0,
    begin(s, g) {
      g.jar = choose(g.x, g.y, jars, 94, 75);
    },
    move(s, g) {
      if (!near(g.x, g.y, 533, 255, 218)) delete s.over;
      else if (s.pigment || g.jar >= 0) s.over = pane(s, g.x, g.y);
    },
    release(s, g) {
      const bit = g.jar < 0 ? 0 : 1 << g.jar;
      if (bit) {
        const pair = bit | s.pigment;
        s.pigment = s.applied || pair === s.pigment || pair === 7 ? bit : pair;
        s.applied = false;
        s.cue = 1;
      }
      if (s.over != null && s.pigment) {
        s.parts[s.over] = s.pigment;
        s.last = s.over;
        s.applied = true;
        s.cue = 0;
        s.complete = true;
        s.result = "stain";
        s.sound = "sparkle";
        delete s.over;
      } else if (bit && tap(g)) {
        s.result = s.pigment === bit ? "dip" : "blend";
        s.sound = "water";
      } else return false;
      return true;
    },
    paint(s, r) {
      const current = s.over ?? s.last;
      return (
        group(533, 255, glass(s.n, s.parts)) +
        r(142, 245, 1.05, 4, 6, s.complete) +
        shadow(153, 475, 112) +
        bowl(152, 407, 1.29, tint[s.pigment]) +
        jars
          .map(
            ([x, y], i) =>
              bowl(x, y, 0.91, tint[1 << i]) +
              (s.pigment & (1 << i)
                ? oval(x, y, 80, 63, "none", "#fffceb", 7)
                : ""),
          )
          .join("") +
        (current == null
          ? ""
          : s.over != null
            ? ring(...paneCenter(s, current), 45, "#de8c67", 6)
            : s.result === "stain"
              ? burst(...paneCenter(s, current), s.p, "#ffe582", 7, 78)
              : "")
      );
    },
  },
);
