import { clamp, ease, mix, near, sec, toy } from "./play.js";
import {
  at,
  burst,
  cream,
  dot,
  gradientSky,
  group,
  heart,
  ink,
  line,
  many,
  oval,
  palette,
  rect,
  ring,
  shadow,
  soft,
  star,
  stroke,
  turn,
  cloud,
} from "./art.js";

const aims = [323, 803, 518, 738, 416, 661];
const grass =
  gradientSky("fair-goal", ["#72cbec", "#fff9c7"]) +
  cloud(126, 73, 0.61) +
  cloud(921, 67, 0.51) +
  soft("M0 149Q167 57 321 123T625 127Q810 62 1000 137V520H0Z", "#75bb96") +
  soft("M0 149Q510 102 1000 147V520H0Z", "#93d188") +
  many(3, (i) => rect(0, 178 + i * 123, 1000, 61, 0, "#5bba802f")) +
  stroke("M106 470L318 148H806L960 470Z", "#eeffcc", 8) +
  oval(560, 148, 171, 45, "none", "#eeffcc", 7) +
  rect(196, 376, 757, 125, 17, "#59a7bb88", cream, 10) +
  many(14, (i) => stroke("M" + (215 + i * 52) + " 381v112", "#f3fed7a8", 5)) +
  many(3, (i) => stroke("M201 " + (409 + i * 31) + "H949", "#f3fed7a8", 5)) +
  many(2, (i) =>
    group(
      231 + i * 677,
      101,
      stroke("M0-43V61", ink, 8) +
        line("M0-56L65-26 0-5Z", i ? palette[0] : palette[1], ink, 4),
    ),
  );
const ball = (x, y, k, angle, c) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 48, cream, ink) +
      many(5, (i) =>
        turn(
          i * 72,
          stroke("M0-7V-38", ink, 3) +
            line("M-16-44Q0-50 16-44L12-32 0-27-12-32Z", c, ink, 2),
        ),
      ) +
      line("M0-19L19-6 12 17-12 17-19-6Z", c, ink, 3) +
      oval(-21, -16, 7, 13, "#ffffffcc"),
    angle,
  );
const glove = (x, y, k, side, c, raised = 0) =>
  group(
    x,
    y,
    line(
      "M-29 54Q-66 39-72-3Q-86-30-69-35Q-57-40-43-16L-51-53Q-51-72-33-71Q-26-70-22-55L-21-77Q-15-95-1-83Q6-79 6-60Q10-77 23-70Q30-68 30-49Q39-61 49-51Q56-48 55-25L57 39Q58 51 44 58Z",
      cream,
      ink,
      5,
    ) +
      stroke("M-23-54V-26M5-55V-25M30-49V-23", ink, 4) +
      rect(-35, 40, 91, 36, 10, c, ink, 5) +
      star(10, 4, 0.79, c),
    `scale(${k * side} ${k}) rotate(${8 + raised})`,
  );
const gloves = (x, y, c, v) =>
  many(2, (i) => glove(x + (i ? -61 : 61), y, 0.88, i ? -1 : 1, c, v));
function target(s) {
  return aims[(s.round + s.saves) % aims.length];
}
function kickPath(s, t) {
  const start = 483 + 114 * Math.sin((s.round + s.saves) * 3.71);
  return [mix(start, target(s), t) + s.bend * 4 * t * (1 - t), 96 + 236 * t];
}
function check(s, g) {
  if (s.block != null) return;
  s.impact = s.x;
  s.block = Math.abs(s.x - target(s)) <= 136;
  if (s.block) g.sound?.("pickup");
}
export const keeper = toy(
  "keeper",
  "兔兔门将",
  "hill",
  ball(0, -19, 0.79, -18, ink) + at(0, 18, 0.55, gloves(0, 0, palette[0], 7)),
  {
    backdrop: grass,
    init: (n) => ({ x: 559, saves: 0, bend: n % 2 ? -58 : 64, t: 0 }),
    hint: (s) => [s.x, 410, target(s) - s.x, 0],
    hit: (s, x, y) => near(x, y, s.x, 410, 172, 115) || (x >= 202 && y > 311),
    begin(s, g) {
      s.t = 0;
      delete s.block;
      delete s.impact;
      g.offset = near(g.x, g.y, s.x, 410, 157, 118) ? s.x - g.x : 0;
      s.playingShot = true;
    },
    move(s, g) {
      if (!s.impact) s.x = clamp(g.x + g.offset, 269, 864);
    },
    hold(s, g, t) {
      s.t = clamp(s.t + sec(g, t) / 1.75, 0, 1);
      if (s.t === 1) {
        check(s, g);
        return false;
      }
      return true;
    },
    release(s, g) {
      if (s.t < 0.03 && g.distance < 2 && Math.abs(g.base.x - s.x) < 3)
        return false;
      check(s, g);
      s.playingShot = false;
      s.beginAt = s.t;
      s.flight = (1 - s.t) * 760;
      s.duration = 650 + s.flight;
      s.complete = s.block;
      s.cue = +s.block;
      s.sound = "roll";
      s.result = s.block ? "save" : "return";
      return true;
    },
    animate(s, p, sound) {
      const t = p * s.duration;
      s.t = mix(s.beginAt, 1, clamp(t / (s.flight || 1), 0, 1));
      if (t >= s.flight) {
        if (s.back == null) sound?.(s.block ? "bunny-content" : "roll");
        s.back = clamp((t - s.flight) / 650, 0, 1);
      }
      if (p === 1) {
        if (s.block) {
          s.saves++;
          s.bend *= -1;
        }
        s.t = 0;
        delete s.impact;
        delete s.block;
        delete s.back;
      }
    },
    paint(s, r) {
      const [x, y] = kickPath(s, s.t),
        t = s.back || 0;
      const bx = s.block ? mix(x, 555, ease(t)) : x;
      const by = s.block
        ? y - 245 * ease(t) - 55 * Math.sin(t * Math.PI)
        : y + 138 * t;
      const c = palette[(s.round + 3) % 6];
      const pathDots = many(6, (i) => {
        const u = (i + 1) / 6;
        const [dx, dy] = kickPath(s, u);
        return u > s.t ? dot(dx, dy, 6 + i, "#fffbd6cc") : "";
      });
      const hands = gloves(
        s.x,
        410 - (s.block ? Math.sin(t * Math.PI) * 42 : 0),
        c,
        s.block ? 13 : 0,
      );
      return (
        r(111, 304, 0.96, -7, 6, s.complete || s.block) +
        pathDots +
        (s.t < 1 ? ring(target(s), 407, 73, "#fffcd9", 6) : "") +
        shadow(s.x, 475, 129, 18) +
        (s.block ? "" : hands) +
        shadow(bx, Math.min(485, by + 42), 28 + 21 * s.t, 10) +
        ball(
          bx,
          by,
          0.72 + 0.27 * s.t - 0.17 * t,
          (s.t + t) * 367,
          palette[s.round % 6],
        ) +
        (s.block ? hands + burst(s.impact, 335, t, cream, 10, 118) : "") +
        (s.complete ? heart(165, 156, 0.88) : "")
      );
    },
  },
);
