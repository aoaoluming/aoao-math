import {
  line,
  stroke,
  dot,
  oval,
  rect,
  group,
  at,
  star,
  heart,
  flower,
  note,
  crescent,
  ink,
  cream,
  glint,
  burst,
  twilight,
} from "./art.js";
import { toy, tap, choose } from "./play.js";

const places = Array.from({ length: 8 }, (_, i) => [
  323 + (i % 4) * 171,
  i < 4 ? 150 : 361,
]);
const lantern = (x, y, k, lit, matched, icon = "", width = 1) =>
  group(
    x,
    y,
    stroke("M0-117V-58", "#c67786", 5) +
      stroke("M0 57v25m-6-9v12m12-12v12", "#ffa56c", 6) +
      dot(0, 67, 6, cream) +
      group(
        0,
        0,
        (matched
          ? oval(0, 0, 84, 87, "#ffdc6940") +
            glint(-55, -45, 1.4) +
            glint(58, 39, 1.25)
          : "") +
          rect(-31, -74, 62, 21, 8, "#f3b078", ink) +
          rect(-29, 53, 58, 15, 7, "#e9907a", ink) +
          rect(
            -68,
            -58,
            136,
            119,
            49,
            matched ? "#fff5be" : lit ? "#effcfe" : "#d96587",
            matched ? "#ffce54" : lit ? "#67ccc9" : "#8e416e",
            matched ? 9 : 5,
          ) +
          (lit
            ? icon
            : oval(0, 1, 45, 58, "#f67e83", "#ffae8e", 3) +
              oval(0, 1, 22, 58, "#ff9988", "#ffba97", 3) +
              at(
                0,
                0,
                1,
                line("M0-22L20 0 0 22-20 0Z", "#ffda8a", "#ae5671", 3) +
                  dot(0, 0, 6, "#fff6ca"),
              )) +
          stroke("M-44-32q10-10 22-10", "#fffcde91", 6),
        `scale(${width} 1)`,
      ),
    `scale(${k})`,
  );
const symbols = [
  star(0, 0, 1.2),
  heart(0, 0, 1.32),
  flower(0, 0, 0.89, "#c590fb"),
  note(1, 4, 1.37, "#72d6ca"),
];
const decks = [
  [2, 0, 3, 1, 0, 1, 2, 3],
  [1, 2, 1, 0, 3, 0, 3, 2],
  [0, 1, 2, 3, 2, 3, 1, 0],
  [3, 0, 1, 3, 2, 1, 0, 2],
];
function next(s) {
  // Help a child remember pictures they've already uncovered. Never point
  // at a hidden match just because the game knows the deck.
  const seen = s.seen.filter((i) => !s.paired.includes(i));
  const mateOf = (i) => seen.find((j) => i !== j && s.deck[i] === s.deck[j]);
  const known =
    s.open.length === 1
      ? mateOf(s.open[0])
      : seen.find((i) => mateOf(i) !== undefined);
  return known ?? places.findIndex((_, i) => !s.seen.includes(i));
}
export const pairs = toy(
  "pairs",
  "翻翻灯笼",
  "night",
  at(-37, 1, 0.61, lantern(0, 0, 1, false, false), -9) +
    at(36, -3, 0.68, lantern(0, 0, 1, true, true, star(0, 0)), 7),
  {
    backdrop: twilight,
    init: (n) => ({
      deck: decks[n % decks.length],
      open: [],
      paired: [],
      seen: [],
      last: -1,
      match: false,
    }),
    hint(s) {
      return [...places[s.complete ? 0 : Math.max(0, next(s))], 0, 0];
    },
    hit(s, x, y) {
      const i = choose(x, y, places, 90, 108);
      return (
        i >= 0 &&
        (s.complete ||
          (!s.paired.includes(i) &&
            (s.open.length === 2 || !s.open.includes(i))))
      );
    },
    begin(s, g) {
      s.selected = choose(g.x, g.y, places, 90, 108);
    },
    release(s, g) {
      const i = s.selected;
      if (!tap(g) || choose(g.x, g.y, places, 90, 108) !== i) return false;
      delete s.selected;
      if (s.complete) {
        Object.assign(s, pairs.init(s.round + 1), {
          complete: false,
          result: "shuffle",
        });
        return true;
      }
      if (s.open.length === 2) s.open = [];
      if (!s.seen.includes(i)) s.seen.push(i);
      s.open.push(i);
      s.match = false;
      s.last = i;
      if (s.open.length === 2 && s.deck[s.open[0]] === s.deck[i]) {
        s.paired.push(...s.open);
        s.open = [];
        s.match = true;
      }
      s.sound = s.match ? "sparkle" : "pop";
      s.result = s.match ? "pair" : "peek";
      s.complete = s.paired.length === 8;
      s.cue = s.complete ? 1 : 0;
      return true;
    },
    paint(s, r) {
      return (
        stroke("M203 37H947M203 248H947", "#ffcd8e", 7) +
        r(
          131,
          344 - (s.match ? 18 * Math.sin(s.p * Math.PI) : 0),
          0.81,
          7,
          5,
          s.match,
        ) +
        (s.match ? heart(197, 218, 0.76) : crescent(128, 189, 0.54)) +
        places
          .map(([x, y], i) => {
            const matched = s.paired.includes(i);
            const lit = matched || s.open.includes(i);
            const pulse =
              i === s.last && s.p < 0.55
                ? Math.abs(Math.cos((s.p * Math.PI) / 0.55))
                : 1;
            return (
              lantern(
                x,
                y,
                s.selected === i ? 0.92 : 1,
                lit,
                matched,
                symbols[s.deck[i]],
                Math.max(0.18, pulse),
              ) + (i === s.last && s.match ? burst(x, y, s.p, "#ffce61") : "")
            );
          })
          .join("")
      );
    },
  },
);
