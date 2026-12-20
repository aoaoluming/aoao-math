import { clamp, group, line, oval } from "../moon-art.js";
import { glint } from "../moon-winter-art.js";
import { segment } from "../moon-outdoor.js";
import { lines } from "./lines.js";
export { clamp, segment };
export const near = (x, y, a, b, r = 74, h = r) =>
  ((x - a) / r) ** 2 + ((y - b) / h) ** 2 <= 1;
export const tap = (g) => g.distance < 18;
export const crossed = (g, x, y, r) =>
  segment(x, y, g.prevX ?? g.x, g.prevY ?? g.y, g.x, g.y) <= r;
export const mix = (a, b, p) => a + (b - a) * p;
export const ease = (p) => 1 - (1 - p) ** 3;
export const sec = (g, now) => {
  const dt = clamp(now - (g.lastTime ?? g.time), 0, 80) / 1000;
  g.lastTime = now;
  return dt;
};
export function angleStep(g, cx, cy, r = 32) {
  const x = g.x - cx,
    y = g.y - cy;
  if (Math.hypot(x, y) < r) {
    g.angle = null;
    return 0;
  }
  const a = Math.atan2(y, x);
  const d =
    g.angle === null
      ? 0
      : a - (g.angle ?? Math.atan2(g.startY - cy, g.startX - cx));
  g.angle = a;
  return Math.atan2(Math.sin(d), Math.cos(d));
}
export function choose(x, y, spots, rx, ry = rx) {
  let index = -1,
    best = 1;
  spots.forEach(([a, b], i) => {
    const d = ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2;
    if (d <= best) {
      best = d;
      index = i;
    }
  });
  return index;
}
export const themes = {
  peach: ["#ffa7ac", "#ffe5b0", "#ffcf9d"],
  mint: ["#78dacc", "#ffefbf", "#a0d4a3"],
  sea: ["#90dbf3", "#c9f1d9", "#75cad5"],
  night: ["#494777", "#9379c2", "#665492"],
  hill: ["#8ad1ea", "#f9e9b4", "#a1d686"],
  iris: ["#a5aaef", "#ffd1cc", "#c694bd"],
  gold: ["#ffbf79", "#ffeaa5", "#e9a379"],
  rose: ["#df99cb", "#ffd7b6", "#e8a1ab"],
};

// Share the runner's touch lifecycle, undo and save policy. Only a toy's own
// release method decides whether a particular gesture changed its world.
export function toy(id, name, theme, mini, config) {
  const colors = themes[theme];
  return {
    name,
    colors,
    icon: group(
      0,
      0,
      line("M-280 41Q-150 6 0 40T280 34V168H-280Z", colors[2], "none") +
        oval(0, 45, 76, 10, "#55336d26") +
        glint(-79, -35, 0.76) +
        glint(79, -17, 0.91) +
        mini,
    ),
    prompt: (s) => lines[id][s.cue ?? 0],
    move() {},
    goal: (s) => s.complete,
    outcome: (s) => s.result || (s.done ? id : "try"),
    response: (s) => s.sound || (s.done ? "bunny-content" : "place"),
    ...config,
    init(round = 0) {
      return { round, cue: 0, p: 1, ...config.init(round) };
    },
    begin(s, g) {
      s.p = 1;
      delete s.silent;
      delete s.sound;
      delete s.result;
      config.begin?.(s, g);
    },
    animate(s, t, sound) {
      s.p = clamp(t / (s.duration ?? config.duration ?? 460), 0, 1);
      const more = config.animate?.(s, s.p, sound);
      return more ?? s.p < 1;
    },
  };
}
