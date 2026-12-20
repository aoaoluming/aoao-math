import {
  choose,
  clamp,
  crossed,
  near,
  mix,
  ease,
  segment,
  tap,
  toy,
} from "./play.js";
import {
  at,
  arrow,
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
  workshop,
} from "./art.js";

const skeins = [
  [910, 101],
  [910, 261],
  [910, 421],
];
const thread = ["#f5738a", "#5ecac4", "#a58bea", "#ffae47"];
const bobbin = (x, y, c, k = 1) =>
  at(
    x,
    y,
    k,
    rect(-37, -48, 74, 96, 18, "#bf7a5f", ink) +
      rect(-46, -51, 92, 16, 8, "#fbd897", ink) +
      rect(-46, 35, 92, 16, 8, "#fbd897", ink) +
      rect(-41, -33, 82, 66, 16, c, ink) +
      stroke(
        "M-30-24L25-11M-32-10L31-1M-32 0L31 16M-28 17L24 26",
        "#fffce261",
        6,
      ),
    -8,
  );
const shuttle = (x, y, c, k = 1) =>
  at(
    x,
    y,
    k,
    line("M-85 0Q-60-38 0-38T85 0Q58 38 0 38T-85 0Z", "#ffcb83", ink, 6) +
      rect(-52, -22, 104, 44, 19, "#b87562", ink) +
      rect(-34, -23, 68, 46, 11, c, ink) +
      many(4, (i) =>
        stroke("M" + (-22 + 12 * i) + " -14l8 27", "#ffffff6f", 4),
      ) +
      dot(-65, 0, 5, "#77536c") +
      dot(65, 0, 5, "#77536c"),
  );
const web = (top, colors) =>
  colors
    .map((c, i) =>
      group(
        292,
        top - i * 64,
        rect(0, -31, 440, 62, 10, c, ink, 3) +
          many(10, (j) =>
            group(
              24 + j * 43,
              0,
              j % 2 === i % 2
                ? rect(-12, -30, 25, 60, 11, "#fff4d98f")
                : soft("M-14 0L0-18 14 0 0 18Z", "#fff5ddad"),
            ),
          ) +
          stroke("M8-22H432", "#ffffff73", 5),
      ),
    )
    .join("");
const empty = () => ({ rows: [], x: 273 });
const loomY = (s) => 394 - s.rows.length * 64;
const loomTarget = (s) => (s.rows.length % 2 ? 273 : 750);
const yarn = (s) => thread[(s.dye + s.round) % 4];

export const weave = toy(
  "weave",
  "彩线织布",
  "peach",
  bobbin(-29, 0, thread[0], 0.94) +
    bobbin(32, -3, thread[1], 0.93) +
    shuttle(0, 32, thread[2], 0.75),
  {
    backdrop:
      studio +
      shadow(509, 470, 310, 22) +
      rect(241, 44, 542, 413, 20, "#885765", ink, 7) +
      rect(275, 61, 474, 379, 10, "#77516b", ink, 5) +
      many(10, (i) =>
        rect(301 + i * 43, 61, 27, 368, 11, "#f9e1b5", "#cda181", 4),
      ) +
      many(2, (i) =>
        group(
          209,
          51 + i * 402,
          rect(0, -25, 609, 50, 19, "#e3a36c", ink, 5) +
            stroke("M26-12H579", "#ffc98f", 6) +
            dot(45, 0, 10, "#aa6262", ink) +
            dot(559, 0, 10, "#aa6262", ink),
        ),
      ),
    init: () => ({ ...empty(), dye: 0 }),
    hit(s, x, y) {
      if (s.complete) return near(x, y, 513, 260, 330, 267);
      return (
        near(x, y, s.x, loomY(s), 120, 86) || choose(x, y, skeins, 72, 79) >= 0
      );
    },
    hint: (s) =>
      s.complete ? [523, 331, 0, 0] : [s.x, loomY(s), loomTarget(s) - s.x, 0],
    begin(s, g) {
      g.dye = choose(g.x, g.y, skeins, 72, 79);
    },
    move(s, g) {
      if (g.dye >= 0 || s.complete) return;
      s.x = clamp(g.base.x + g.dx, 273, 750);
    },
    release(s, g) {
      if (s.complete) {
        if (!tap(g)) return false;
        Object.assign(s, empty(), {
          cue: 0,
          dye: (s.dye + 1) % 3,
          complete: false,
          result: "start",
        });
      } else if (g.dye >= 0) {
        if (!tap(g) || g.dye === s.dye) return false;
        s.dye = g.dye;
        s.result = "thread";
        s.cue = 0;
        s.sound = "tap";
      } else {
        if (Math.abs(loomTarget(s) - s.x) > 129) {
          if (Math.abs(g.base.x - s.x) < 12) return false;
          s.cue = 0;
          s.result = "pull";
          s.sound = "slide";
          return true;
        }
        s.x = loomTarget(s);
        s.rows.push(yarn(s));
        s.dye = (s.dye + 1) % 3;
        s.complete = s.rows.length === 5;
        s.cue = s.complete ? 2 : 1;
        s.result = s.complete ? "blanket" : "weave";
        s.sound = "family-note-" + s.rows.length;
      }
      return true;
    },
    paint(s, r) {
      const y = loomY(s),
        start = s.rows.length % 2 ? 750 : 273;
      if (s.complete)
        return (
          rect(222, 35, 584, 442, 30, "#f8ccad", ink, 6) +
          r(512, 191, 1.16, 0, 0, true) +
          group(
            0,
            31 * (1 - s.p),
            group(0, 12, web(593, s.rows), "translate(56 33) scale(.89 .70)") +
              many(10, (i) =>
                stroke("M" + (342 + i * 42) + " 480l-3 19", cream, 12),
              ),
          ) +
          burst(517, 235, s.p, "#ffe38b", 11, 251)
        );
      return (
        r(105, 323, 0.81, -3, 6, !!s.rows.length) +
        web(394, s.rows) +
        stroke("M" + start + " " + y + "H" + s.x, yarn(s), 21) +
        many(5, (i) =>
          rect(
            301 + i * 86 + (s.rows.length % 2) * 43,
            y - 30,
            27,
            60,
            9,
            "#f9e1b5",
            "#cda181",
            3,
          ),
        ) +
        skeins
          .map(
            ([x, y], i) =>
              bobbin(x, y, thread[(i + s.round) % 4]) +
              (s.dye === i ? oval(x, y, 67, 70, "none", cream, 7) : ""),
          )
          .join("") +
        (Math.abs(s.x - loomTarget(s)) > 129
          ? arrow(loomTarget(s), y, s.rows.length % 2 ? 180 : 0, 1.05)
          : oval(loomTarget(s), y, 86, 50, "#fff3b971", cream, 6)) +
        shuttle(s.x, y, yarn(s))
      );
    },
  },
);

const stamps = [
  [874, 117],
  [874, 262],
  [874, 407],
];
const blossoms = ["#ff8b90", "#72cec2", "#bd95ea"];
const vaseX = 494;
function edges(s, d = 1) {
  return s.widths.map((w, i) => [vaseX + d * w, 85 + i * 40]);
}
function vasePath(s, k = 1) {
  const right = edges(s, k),
    left = edges(s, -k);
  return (
    path(right) +
    " Q494 454 " +
    left.at(-1).join(" ") +
    " L" +
    left
      .slice(0, -1)
      .reverse()
      .map((p) => p.join(" "))
      .join(" ") +
    "Z"
  );
}
function shape(s, g) {
  const y = clamp(g.y, 85, 405),
    w = clamp(Math.abs(g.x - vaseX), 49, 213);
  // Interpolate along a fast finger path so that a long squeeze never skips a band.
  const start = g.previous ?? [g.startY, Math.abs(g.startX - vaseX)];
  const steps = Math.ceil(Math.abs(start[0] - y) / 20) || 1;
  for (let n = 1; n <= steps; n++) {
    const by = mix(start[0], y, n / steps),
      radius = mix(start[1], w, n / steps);
    s.widths = s.widths.map((v, i) => {
      const strength = clamp(1 - Math.abs(85 + 40 * i - by) / 83, 0, 1);
      return Math.round(clamp(mix(v, radius, strength), 49, 213));
    });
  }
  g.previous = [y, w];
  s.touch = y;
}
const wheel = (x, y, k) =>
  at(
    x,
    y,
    k,
    oval(0, 19, 224, 49, "#9889b1", ink, 6) +
      oval(0, 0, 224, 47, "#ffdc9b", ink, 6) +
      oval(0, 0, 173, 32, "#d6997c", ink),
  );
const smallVase =
  line(
    "M-25-45Q-10-15-39 3Q-54 25-30 44Q0 56 30 44Q54 25 39 3Q10-15 25-45Z",
    "#e58965",
    ink,
    5,
  ) +
  oval(0, -45, 30, 10, "#ae6865", ink) +
  flower(0, 13, 0.58, cream);

export const pot = toy(
  "pot",
  "旋转花瓶",
  "gold",
  wheel(0, 43, 0.31) + smallVase + flower(49, -19, 0.57, blossoms[1]),
  {
    backdrop:
      workshop +
      shadow(495, 473, 280, 27) +
      rect(796, 39, 156, 451, 56, "#c99579", ink, 5) +
      wheel(494, 427, 1),
    init: (n) => ({
      widths: [
        [95, 81, 101, 132, 140, 143, 135, 133, 104],
        [139, 124, 89, 78, 118, 161, 157, 129, 98],
        [88, 74, 88, 124, 174, 189, 176, 149, 113],
      ][n % 3],
      flowers: [],
    }),
    hit: (s, x, y) =>
      choose(x, y, stamps, 90, 75) >= 0 ||
      (y >= 42 &&
        y <= 447 &&
        Math.abs(x - vaseX) <=
          s.widths[clamp(Math.round((y - 85) / 40), 0, 8)] + 79),
    hint(s) {
      return s.cue
        ? [...stamps[s.flowers.length % 3], 0, 0]
        : [494 + s.widths[3], 205, s.widths[3] > 103 ? -65 : 66, 12];
    },
    begin(s, g) {
      g.stamp = choose(g.x, g.y, stamps, 90, 75);
    },
    move(s, g) {
      if (g.stamp < 0) {
        if (g.distance > 5) shape(s, g);
      } else if (g.distance > 8) s.hover = [g.x, g.y, g.stamp];
    },
    release(s, g) {
      if (g.stamp < 0) {
        if (!s.touch) return false;
        delete s.touch;
        s.cue = 1;
        s.result = "shape";
        s.sound = "rub";
      } else {
        if (!tap(g) && !near(g.x, g.y, 494, 246, 249, 206)) return false;
        const i = tap(g)
          ? [4, 2, 6, 3, 5][s.flowers.length % 5]
          : clamp(Math.round((g.y - 85) / 40), 1, 7);
        const f = {
          i,
          c: g.stamp,
          x: tap(g) ? 0 : clamp((g.x - 494) / s.widths[i], -0.56, 0.56),
        };
        delete s.hover;
        s.flowers = s.flowers
          .filter((a) => a.i !== i || Math.abs(f.x - a.x) > 0.23)
          .slice(-9);
        s.flowers.push(f);
        s.result = "decorate";
        s.sound = "sparkle";
        s.cue = 0;
      }
      s.complete = true;
      return true;
    },
    paint(s, r) {
      const [mouth] = s.widths;
      return (
        r(154, 318, 1.02, -6, 6, s.complete) +
        line(
          vasePath(s),
          ["#dc8869", "#d88494", "#51b7b3"][s.round % 3],
          ink,
          6,
        ) +
        stroke(path(edges(s, -0.79)), "#ffefb457", 14) +
        stroke(path(edges(s, 0.86)), "#78496842", 12) +
        many(2, (j) => {
          const i = j ? 7 : 1,
            w = s.widths[i],
            y = 85 + i * 40;
          return stroke(
            "M" +
              (494 - w) +
              " " +
              y +
              " Q494 " +
              (y + 29) +
              " " +
              (494 + w) +
              " " +
              y,
            "#ffe6a5",
            11,
          );
        }) +
        oval(494, 85, mouth + 11, 33, "#ffb280", ink, 6) +
        oval(494, 85, mouth - 10, 20, "#9c5b5e", ink, 4) +
        s.flowers
          .map((f) =>
            flower(
              494 + f.x * s.widths[f.i],
              85 + f.i * 40,
              Math.min(1.04, s.widths[f.i] / 86),
              blossoms[f.c],
            ),
          )
          .join("") +
        (s.touch
          ? oval(
              494,
              s.touch,
              s.widths[Math.round((s.touch - 85) / 40)] + 3,
              14,
              "none",
              cream,
              6,
            )
          : "") +
        many(4, (i) =>
          dot(
            494 + 201 * Math.sin(i * 1.57 + s.p * 3.14),
            428 + 42 * Math.cos(i * 1.57 + s.p * 3.14),
            6,
            cream,
          ),
        ) +
        (!s.cue && !s.touch && !s.hover
          ? many(2, (i) => {
              const sign = i ? 1 : -1;
              return arrow(
                494 + sign * (s.widths[3] + 45),
                205,
                s.widths[3] > 103 === !!i ? 180 : 0,
                0.72,
              );
            })
          : "") +
        stamps
          .map(
            ([x, y], i) =>
              (s.cue || s.flowers.at(-1)?.c === i
                ? oval(x, y, 68, 68, "none", "#fff4a5", 6)
                : "") +
              dot(x, y, 62, "#fff4d8", ink) +
              flower(x, y, 1.28, blossoms[i]),
          )
          .join("") +
        (s.hover ? flower(s.hover[0], s.hover[1], 1, blossoms[s.hover[2]]) : "")
      );
    },
  },
);
