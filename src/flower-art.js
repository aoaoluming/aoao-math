import { dot, oval, group as at, line } from "./moon-art.js";
const edge = "#285856",
  cream = "#fffae3";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const fill = (d, c) => line(d, c, "none", 0);
const stroke = (d, c, w = 4) => line(d, "none", c, w);
export const palette = [
  ["#ff938c", "#db556e", "#953e57", "#ffdfaa"],
  ["#ffca57", "#f3943d", "#994e34", "#fff3ba"],
  ["#84bbfe", "#6783d4", "#534882", "#dbedff"],
];

export function beadArt(full = true) {
  return (
    line(
      "M0-21C-5-14-17-2-17 6C-17 26 17 26 17 6C17-2 5-14 0-21Z",
      full ? "#31d5f2" : "#e7f2de",
      full ? "#13548b" : "#879e97",
      3.6,
    ) +
    (full
      ? fill("M-13 3Q-5 17 13 2Q13 19 0 18Q-15 17-13 3", "#2392dc") +
        oval(-5, -2, 4, 7, "white") +
        dot(6, 11, 2.7, "#ccffff")
      : "")
  );
}
export function flowerArt(k, amount = 2) {
  const [light, deep, ink] = palette[k];
  const bloom =
    k === 0
      ? line(
          "M-34-26Q-17-24-12-10Q-8-25 0-36Q14-26 16-9Q24-23 35-26C43 40-41 41-34-26Z",
          light,
          ink,
          4,
        ) +
        fill("M-31-19Q-4-6 1 13Q4-7 31-17C32 31-30 33-31-19", deep) +
        stroke("M-24-8Q-17 4-8 9", "#ffd9bc", 5)
      : k === 1
        ? many(
            10,
            (j) =>
              `<g transform="rotate(${36 * j})">${oval(0, -26, 11, 17, "#ffd75e", "#cc7735", 3)}</g>`,
          ) +
          dot(0, 0, 24, "#ad623f", "#90432d") +
          dot(-5, -5, 12, "#dc8b45")
        : line(
            "M0-31Q30-33 32-7L41 13Q29 29 14 15Q0 31-14 15Q-26 28-40 15Q-28-3-27-9Q-22-29 0-31Z",
            light,
            ink,
            4,
          ) +
          fill("M0-28Q-18-8-12 12Q0 24 12 11Q21-12 0-28", deep) +
          stroke("M-18-11L-21 0", "#ecf7ff", 5) +
          dot(0, 26, 7, "#ffdc68", "#9f652e");
  const bud =
    oval(0, -1, 18, 23, light, ink) +
    fill("M-21-6Q1 0 7 21Q-20 24-21-6", "#6fc276") +
    fill("M22-5Q-1-1-6 22Q14 30 22-5", "#438e68");
  return !amount ? bud : bloom;
}
