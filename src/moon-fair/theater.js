import { choose, clamp, ease, mix, near, tap, toy } from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  flower,
  gradientSky,
  group,
  handle,
  ink,
  line,
  many,
  note,
  oval,
  palette,
  path,
  playButton,
  rect,
  shadow,
  smile,
  soft,
  star,
  stroke,
  studio,
} from "./art.js";

const shades = ["#ef6f86", "#58b7bb", "#a67ad5", "#f08055"];
const fold = ([side, t, d]) => [side * (202 * t - d), -350 * t];
const notchT = [0.26, 0.46, 0.66, 0.86];
function outline(cuts) {
  const points = [[0, 0]];
  const half = (side) =>
    notchT.flatMap((t, i) => {
      const d = cuts[i + (side === 1 ? 4 : 0)];
      if (!d) return [];
      return [
        fold([side, t - 0.073, 0]),
        fold([side, t, d]),
        fold([side, t + 0.073, 0]),
      ];
    });
  return (
    path([
      ...points,
      ...half(-1),
      [-202, -350],
      [202, -350],
      ...half(1).reverse(),
    ]) + "Z"
  );
}
const wedge = (cuts, tint, k = 1) =>
  line(outline(cuts), tint, "#fff2d5", k * 5) +
  stroke("M-170-325H170", "#fffcdd81", 10) +
  soft("M0-271L24-219 0-166-24-219Z", "#fff8d963");
function lace(cuts, tint, t = 1) {
  const paper = wedge(cuts, tint);
  return (
    many(6, (i) =>
      group(
        0,
        0,
        paper,
        "rotate(" + i * 60 * t + ") scale(" + (i % 2 ? -1 : 1) + " 1)",
      ),
    ) + flower(0, 0, 1.34, cream)
  );
}
const scissors = (x, y, k, a) =>
  at(
    x,
    y,
    k,
    line(
      "M-9 1L-75-31Q-97-44-98-58Q-45-32 2-18L42 19 32 38Z",
      "#d7f6fd",
      ink,
      5,
    ) +
      line(
        "M-9-7L-75 18Q-98 23-108 12Q-63-2-8-22L37-44 41-21Z",
        "#e6f5eb",
        ink,
        5,
      ) +
      dot(0, -7, 11, "#ffa262", ink) +
      oval(51, -38, 30, 22, palette[0], ink, 6) +
      oval(48, -38, 13, 8, cream, ink) +
      oval(51, 30, 30, 22, palette[0], ink, 6) +
      oval(51, 30, 13, 8, cream, ink),
    a,
  );
const pullPoint = [795, 85];
const cutIndex = (x, y) => {
  const t = clamp((428 - y) / 350, 0.26, 0.86),
    i = Math.round((t - 0.26) / 0.2);
  return i + (x < 537 ? 0 : 4);
};
const cutPoint = (i) => {
  const [x, y] = fold([i < 4 ? -1 : 1, notchT[i % 4], 0]);
  return [537 + x, 428 + y];
};
export const snip = toy(
  "snip",
  "折纸剪花",
  "rose",
  at(-21, 1, 0.145, lace([21, 42, 62, 107, 28, 57, 81, 38], shades[0])) +
    scissors(51, 7, 0.46, 24),
  {
    backdrop:
      studio +
      rect(239, 19, 702, 483, 36, "#695986", ink, 5) +
      rect(251, 31, 678, 459, 30, "none", "#fff3be69", 4),
    init: (n) => ({ tint: shades[n % 4], cuts: Array(8).fill(0) }),
    hint(s) {
      if (s.complete) return [567, 266, 0, 0];
      if (s.cue) return [...pullPoint, 132, 131];
      return [...cutPoint(2), 93, 3];
    },
    hit(s, x, y) {
      if (s.complete) return near(x, y, 562, 260, 292, 259);
      return (
        (s.cue && near(x, y, ...pullPoint, 97)) ||
        (y >= 45 &&
          y <= 428 &&
          Math.abs(x - 537) < Math.max(120, 0.58 * (428 - y) + 87))
      );
    },
    begin(s, g) {
      g.unfold = s.cue && near(g.x, g.y, ...pullPoint, 97);
      g.i = cutIndex(g.x, g.y);
    },
    move(s, g) {
      if (s.complete) return;
      if (g.unfold) s.pull = clamp(Math.hypot(g.dx, g.dy) / 154, 0, 1);
      else {
        const sign = g.i < 4 ? 1 : -1;
        const depth = clamp(sign * g.dx, 0, notchT[g.i % 4] * 146);
        s.cuts[g.i] = Math.round(Math.max(18, depth));
        const [x, y] = cutPoint(g.i);
        s.tool = [x + depth * sign, y, sign];
      }
    },
    release(s, g) {
      if (s.complete) {
        if (!tap(g)) return false;
        s.complete = false;
        s.cuts.fill(0);
        s.cue = 0;
        s.result = "fold";
        s.tint = shades[(shades.indexOf(s.tint) + 1) % shades.length];
      } else if (g.unfold) {
        s.complete = true;
        s.cue = 2;
        s.result = "open";
        s.sound = "sparkle";
        s.duration = 740;
      } else {
        if (!tap(g) && (g.i < 4 ? 1 : -1) * g.dx < 14) return false;
        if (tap(g))
          s.cuts[g.i] = Math.round(
            notchT[g.i % 4] * (g.base.cuts[g.i] > 68 ? 58 : 102),
          );
        s.cue = 1;
        s.result = "notch";
        s.sound = "cut";
      }
      delete s.tool;
      delete s.pull;
      return true;
    },
    paint(s, r) {
      const t = s.complete ? ease(s.p) : 0;
      return (
        r(122, 326, 0.92, 4, 5, s.complete) +
        (s.complete
          ? at(
              555,
              428 - t * 169,
              1 - 0.424 * t,
              lace(s.cuts, s.tint, t),
              -30 * t,
            )
          : group(
              537,
              428,
              at(0, 0, 1, wedge(s.cuts, "#ae5373"), -4) +
                at(0, 0, 1, wedge(s.cuts, s.tint), 12 * (s.pull || 0)),
            ) +
            (s.cue
              ? stroke("M709 97L783 85", cream, 9) +
                handle(
                  795 + 87 * (s.pull || 0),
                  85 + 94 * (s.pull || 0),
                  1.22,
                ) +
                arrow(867, 158, 47, 0.94)
              : "") +
            many(8, (i) =>
              s.cuts[i] ? "" : dot(...cutPoint(i), 8, "#ffed9e", ink),
            ) +
            (s.tool
              ? scissors(
                  s.tool[0] - 64 * s.tool[2],
                  s.tool[1],
                  0.76,
                  s.tool[2] < 0 ? -9 : 177,
                )
              : scissors(861, 378, 0.79, 44))) +
        (s.complete ? burst(555, 259, s.p, "#fff4a1", 12, 220) : "")
      );
    },
  },
);

const stage =
  gradientSky("fair-show", ["#4a417b", "#a778a3"]) +
  soft("M355 0H690L904 452H151Z", "#fff3a228") +
  oval(519, 456, 430, 44, "#ffd8a660") +
  many(2, (i) =>
    group(
      i * 1000,
      0,
      line(
        "M-10-15H251Q226 176 77 227Q164 252 202 520H-20Z",
        "#bd537d",
        ink,
        6,
      ) +
        stroke(
          "M71-6Q55 133 24 199M157-6Q126 128 52 211M37 271Q97 327 113 517",
          "#db7688",
          25,
        ) +
        rect(-20, 210, 118, 38, 14, "#ffcd72", ink),
      i ? "scale(-1 1)" : "",
    ),
  ) +
  many(8, (i) => star(204 + 89 * i, 12, 0.61));
const strings = [279, 424, 658, 804];
const bulbs = ["#ffa3a3", "#80e4dd", "#ffdd76", "#dbadf6"];
const eyelet = (x, y, c) =>
  dot(x, y, 38, c, ink) +
  dot(x, y, 19, "#5d527c", ink) +
  stroke("M" + (x - 22) + " " + (y - 16) + "l11-9", cream, 6);
const dollFace =
  oval(-36, -61, 16, 47, "#f8be8d", ink, 5) +
  oval(36, -61, 16, 47, "#f8be8d", ink, 5) +
  oval(-36, -61, 7, 36, "#eb8882") +
  oval(36, -61, 7, 36, "#eb8882") +
  oval(0, 0, 78, 66, "#fed7a4", ink, 6) +
  smile(0, 8, 1.89) +
  line("M-11 6Q0 2 11 6Q0 25-11 6Z", ink, ink, 2) +
  flower(49, -52, 0.6);
const lens =
  rect(-30, -36, 52, 19, 7, "#ffb866", ink) +
  rect(-48, -26, 96, 61, 12, "#ef8896", ink) +
  dot(0, 3, 25, "#fff2d4", ink) +
  dot(0, 3, 14, "#699bb4", ink) +
  dot(-4, 0, 5, "white");
function puppetBody(pose, tone) {
  const lift = pose.map((a) => a - 96);
  const hands = lift.map((h, i) => [
    strings[i],
    i === 0 || i === 3 ? 289 + h * 1.18 : 416 + h * 0.52,
  ]);
  const trunk = [
    [500, 293],
    [516, 341],
    [565, 341],
    [581, 293],
  ];
  return (
    shadow(535, 464, 224) +
    hands
      .map(
        ([x, y], i) =>
          stroke("M" + x + " 0V" + y, bulbs[i], 6) +
          stroke(path([trunk[i], [x, y]]), ink, 35) +
          stroke(path([trunk[i], [x, y]]), "#dd975f", 23) +
          oval(x, y, i === 1 || i === 2 ? 43 : 33, 30, "#ffce8f", ink, 5) +
          eyelet(x, pose[i], bulbs[i]),
      )
      .join("") +
    line("M501 237H580L611 353Q554 382 471 353Z", bulbs[tone], ink, 6) +
    stroke("M486 327Q535 358 596 328", cream, 11) +
    star(541, 302, 0.68) +
    at(541, 209, 1.05, dollFace, (lift[0] - lift[3]) * 0.12)
  );
}
const ringsOf = (s) => s.pose.map((height, i) => [strings[i], height]);
const snapPos = [127, 409],
  playPos = [911, 408];
export const puppet = toy(
  "puppet",
  "兔偶剧场",
  "iris",
  stroke("M-48-74V34M48-74V34", ink, 4) +
    at(0, 15, 0.66, dollFace) +
    eyeletSmall(-48) +
    eyeletSmall(48),
  {
    backdrop: stage,
    playCaption: "木偶跳起来啦！点方块可以停下来。",
    init: (n) => ({
      pose: n % 2 ? [104, 131, 92, 79] : [96, 96, 96, 96],
      frames: [],
      tone: n % 4,
    }),
    hit: (s, x, y) =>
      choose(x, y, ringsOf(s), 79, 83) >= 0 ||
      near(x, y, ...snapPos, 85) ||
      (s.frames.length > 0 && near(x, y, ...playPos, 90)),
    hint(s) {
      return s.cue === 2
        ? [...playPos, 0, 0]
        : s.cue === 1
          ? [...snapPos, 0, 0]
          : [279, s.pose[0], 0, s.pose[0] <= 100 ? 68 : -56];
    },
    begin(s, g) {
      g.i = choose(g.x, g.y, ringsOf(s), 79, 83);
      g.record = near(g.x, g.y, ...snapPos, 85);
      s.playing = false;
    },
    move(s, g) {
      if (g.i >= 0) s.pose[g.i] = clamp(g.base.pose[g.i] + g.dy, 74, 166);
    },
    release(s, g) {
      s.duration = 320;
      if (g.i >= 0) {
        if (tap(g)) s.pose[g.i] = g.base.pose[g.i] < 100 ? 157 : 75;
        if (Math.abs(s.pose[g.i] - g.base.pose[g.i]) < 5) return false;
        s.cue = 1;
        s.result = "pose";
        s.sound = "rope";
      } else if (!tap(g)) return false;
      else if (g.record) {
        s.frames.push(s.pose.slice());
        if (s.frames.length > 6) s.frames.shift();
        s.cue = 2;
        s.result = "record";
        s.sound = "tap";
      } else {
        if (g.wasPlaying) {
          g.preview = true;
          s.sound = "tap";
          s.duration = 90;
          return true;
        }
        s.sequence = [[96, 96, 96, 96], ...s.frames];
        s.duration = s.sequence.length * 480;
        s.playing = true;
        s.beat = -1;
        s.complete = true;
        s.result = "dance";
        s.sound = "pickup";
      }
      return true;
    },
    animate(s, p, sound) {
      if (!s.playing) return;
      const t = p * s.sequence.length,
        i = Math.min(s.sequence.length - 1, Math.floor(t));
      const a = s.sequence[Math.max(0, i - 1)],
        b = s.sequence[i];
      if (i !== s.beat) {
        s.beat = i;
        sound?.("family-note-" + ((Math.floor((b[0] + b[2]) / 34) + i) % 6));
      }
      s.pose = a.map((v, j) => mix(v, b[j], ease(clamp((t - i) * 1.4, 0, 1))));
      if (p >= 1) {
        s.playing = false;
        delete s.sequence;
      }
    },
    paint(s, r) {
      return (
        r(121, 230, 0.74, 6, 6, s.complete) +
        puppetBody(s.pose, s.tone) +
        (!s.cue
          ? arrow(335, s.pose[0] + 12, 90, 0.72) +
            arrow(860, s.pose[3] + 12, 90, 0.72)
          : "") +
        many(6, (i) =>
          dot(
            345 + 78 * i,
            494,
            13,
            i < s.frames.length ? bulbs[i % 4] : "#514166",
            "#fff2bc",
          ),
        ) +
        dot(...snapPos, 69, s.cue === 1 ? "#ffec95" : cream, ink) +
        group(...snapPos, lens) +
        playButton(...playPos, 1.16, !!s.frames.length, s.playing) +
        (s.playing ? note(897, 259 + 21 * Math.sin(s.p * 31), 1.6) : "") +
        (s.result === "record" ? burst(...snapPos, s.p, cream, 9, 108) : "")
      );
    },
  },
);
function eyeletSmall(x) {
  return at(x, 26, 0.48, eyelet(0, 0, "#ffbc64"));
}
