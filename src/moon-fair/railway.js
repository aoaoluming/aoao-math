import {
  at,
  line,
  stroke,
  dot,
  rect,
  group,
  path,
  ink,
  cream,
  glint,
  shadow,
  ring,
  burst,
  arrow,
  star,
  cloud,
  fairground,
} from "./art.js";
import { toy, clamp, near, tap, mix, sec, choose } from "./play.js";

// Sample by distance so a single fast move and a slow winding line both
// give the locomotive a continuous track. Closer segments win at crossings.
const engine = (color, spin = 0, driver = "") =>
  rect(-56, -35, 57, 58, 9, color, ink) +
  rect(-46, -28, 37, 31, 8, cream, ink) +
  (driver || rect(-68, -46, 82, 17, 8, "#ffcb64", ink)) +
  rect(27, -35, 18, 34, 5, "#9973ab", ink) +
  rect(21, -44, 31, 13, 4, "#ffa767", ink) +
  rect(-5, -16, 66, 42, 13, "#66c7c6", ink) +
  stroke("M9-5h31", "#effce7", 6) +
  dot(56, 6, 13, "#ffd35d", ink) +
  rect(-65, 17, 135, 17, 7, color, ink) +
  [-35, 14, 48]
    .map((x, i) =>
      at(
        x,
        34,
        i ? 0.78 : 1,
        dot(0, 0, 18, ink) +
          dot(0, 0, 11, "#fec86e") +
          stroke("M0-9V9M-9 0H9", cream, 4),
        spin,
      ),
    )
    .join("");
const station = (x, y, c) =>
  group(
    x,
    y,
    shadow(0, 43, 64) +
      rect(-41, -27, 82, 71, 8, cream, "#946474", 4) +
      line("M-56-21L0-68 56-21 40-14 0-44-40-14Z", c, ink) +
      rect(-19, -4, 38, 48, 12, "#947796", ink, 4) +
      dot(7, 22, 4, "#ffda8b") +
      star(0, -29, 0.4),
  );
const start = [118, 343];
function extend(s, x, y) {
  const [a, b] = s.rail.at(-1);
  const d = Math.hypot(x - a, y - b);
  if (d < 5) return;
  const steps = Math.ceil(d / 10);
  for (let i = 1; i <= steps && s.rail.length < 390; i++) {
    s.rail.push([mix(a, x, i / steps), mix(b, y, i / steps)]);
  }
}
function drive(s, g, index) {
  const next = clamp(index, 0, s.rail.length - 1);
  if (next === s.pos) return;
  const dir = Math.sign(next - s.pos);
  const delta = Math.abs(next - s.pos);
  for (let i = s.pos + dir; i !== next + dir; i += dir) {
    if (near(...s.rail[i], ...s.station, 95, 90) && !s.visited) {
      s.visited = true;
      g.sound?.("horn");
    }
  }
  s.spin += dir * delta * 16;
  s.ride += delta;
  s.pos = next;
  s.reverse = s.pos === s.rail.length - 1 || (s.pos > 0 && dir < 0);
  g.sound?.("roll");
}
export const train = toy(
  "train",
  "手绘小火车",
  "hill",
  at(0, 0, 0.91, engine("#f47d75"), -6) +
    dot(44, -52, 8, cream) +
    dot(62, -56, 5, cream) +
    stroke("M-87 50Q-28 59 88 36", ink, 5),
  {
    backdrop: fairground,
    init: (n) => ({
      station: [792, [237, 350, 189][n % 3]],
      rail: [start],
      pos: 0,
      ride: 0,
      spin: 0,
    }),
    hit: (s, x, y) => y >= 72,
    hint(s) {
      const [x, y] = s.rail[s.pos];
      if (s.rail.length === 1)
        return [x, y, s.station[0] - x, s.station[1] - y];
      // Trace the child's route, including a partial return trip. The rail
      // has already been sampled at close to equal distances.
      const end = s.reverse ? 0 : s.rail.length - 1;
      const turns = Array.from({ length: 8 }, (_, i) => {
        const [a, b] = s.rail[Math.round(mix(s.pos, end, (i + 1) / 8))];
        return [a - x, b - y];
      });
      return [x, y, ...turns.at(-1), true, turns];
    },
    begin(s, g) {
      const [x, y] = s.rail[s.pos];
      g.drive =
        s.rail.length > 1 &&
        (near(g.x, g.y, x, y, 97, 87) ||
          choose(g.x, g.y, s.rail, 54) >= 0 ||
          near(g.x, g.y, ...s.station, 83));
      if (!g.drive) {
        s.rail = [start];
        s.ride = s.pos = 0;
        s.reverse = s.visited = false;
        s.drawing = true;
        if (!near(g.x, g.y, ...start, 90))
          extend(s, clamp(g.x, 82, 792), clamp(g.y, 117, 446));
      }
    },
    move(s, g) {
      if (!g.drive) {
        extend(s, clamp(g.x, 82, 792), clamp(g.y, 117, 446));
        if (g.distance > 10) g.sound?.("slide");
        return;
      }
      if (g.distance < 12) return;
      const target = choose(g.x, g.y, s.rail, 130);
      if (target >= 0) drive(s, g, target);
    },
    hold(s, g, now) {
      if (!g.drive || g.distance > 15) return false;
      if (now - g.time < 220) return "idle";
      g.ticks = (g.ticks ?? 0) + sec(g, now) * 31;
      const n = Math.floor(g.ticks);
      if (!n) return "idle";
      g.ticks -= n;
      drive(s, g, s.pos + (g.base.reverse ? -n : n));
      return s.pos !== 0 && s.pos !== s.rail.length - 1;
    },
    release(s, g) {
      delete s.drawing;
      if (!g.drive) {
        if (s.rail.length < 7) return false;
        s.cue = 1;
        s.result = "lay-track";
        s.complete = false;
        return true;
      }
      if (g.base.ride === s.ride && tap(g)) {
        const target = choose(g.x, g.y, s.rail, 99);
        drive(
          s,
          g,
          target >= 0 && Math.abs(target - s.pos) > 5
            ? target
            : s.pos + (s.reverse ? -11 : 11),
        );
      }
      if (g.base.ride === s.ride) return false;
      s.result = s.visited ? "station" : "ride";
      s.complete = true;
      s.sound = s.visited ? "horn" : "roll";
      return true;
    },
    paint(s, r) {
      const [x, y] = s.rail[s.pos],
        [a, b] = s.station;
      const rail = path(s.rail);
      return (
        cloud(479, 155, 0.4, "#fff3d7a8") +
        station(924, b - 17, s.visited ? "#8fd58a" : "#ff7978") +
        (s.visited
          ? glint(869, b - 74, 1.5) + burst(919, b - 23, s.p, cream, 8, 74)
          : ring(a, b, 58, "#fffbd1", 6)) +
        (s.rail.length > 1
          ? stroke(rail, "#775176", 39) +
            stroke(rail, "#ffc57c", 29) +
            `<path d="${rail}" fill="none" stroke="#ab6e58" stroke-width="24" stroke-dasharray="7 20"/>` +
            stroke(rail, "#fff6ce", 7)
          : ring(x, y, 90, "#fff7c5", 8) + arrow(x + 137, y, -11)) +
        shadow(x, y + 46, 74) +
        group(
          x,
          y,
          engine(
            ["#fa8075", "#e390c4", "#8fc279"][s.round % 3],
            s.spin,
            r(-26, -46, 0.405, -5, s.reverse ? -5 : 5, s.visited),
          ),
        ) +
        dot(x + 34, y - 60, 10, "#fffdefd1") +
        dot(x + 49, y - 84, 14, "#fffdefbd") +
        (s.rail.length > 1 && !s.drawing
          ? glint(...s.rail[s.reverse ? 0 : s.rail.length - 1], 1.32)
          : "") +
        (s.reverse
          ? arrow(x > 109 ? x - 90 : x + 90, y + 21, x > 109 ? 180 : 0, 0.74)
          : "")
      );
    },
  },
);
