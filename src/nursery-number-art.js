import { group as at, line, oval } from "./moon-art.js";
import { flowers } from "./seed-catalog.js";

// A round-edged petal stroke, a glint and the place a tiny blossom grows.
// Keep a generous counter in 0, 6, 8 and 9 even on the seed packet.
const shapes = [
  ["M0-31C-28-31-28 30 0 30C28 30 28-31 0-31Z", "M-16-14Q-14-23-6-26", 17, -27],
  ["M-16-16L3-31V29M-15 29H21", "M-15-17L-3-26", 5, -30],
  [
    "M-20-16C-17-37 18-36 19-16Q20-5 6 5L-20 29H22",
    "M-16-18Q-12-26-4-26",
    16,
    -28,
  ],
  [
    "M-18-24C-4-37 18-31 17-16Q17-4 0-2C28-4 28 34-2 30Q-14 30-21 22",
    "M-14-24Q-8-29 0-28",
    16,
    -26,
  ],
  ["M10 30V-31L-23 10H24", "M-18 1L-7-13", 11, -30],
  [
    "M18-30H-14L-17-3C6-16 23-3 19 14Q16 31-3 30Q-15 30-21 22",
    "M-10-31H2",
    19,
    -30,
  ],
  [
    "M11-32Q-22-23-20 12C-16 40 22 34 20 10C18-11-10-13-19 7",
    "M-15-9Q-12-19-4-23",
    12,
    -32,
  ],
  ["M-22-29H22Q-5 2-7 30", "M-17-30H0", 21, -30],
  [
    "M0-2C-25-4-23-31 0-31C23-31 25-4 0-2C-28 0-27 30 0 30C27 30 28 0 0-2Z",
    "M-13-17Q-12-24-5-26",
    16,
    -27,
  ],
  [
    "M-10 31Q20 21 20-12C20-39-21-37-20-11C-19 11 11 11 20-9",
    "M-15-13Q-14-24-5-26",
    16,
    -28,
  ],
];
// Outline, shaded edge, main petal and pollen accent.
const colors = [
  ["#135775", "#158cc1", "#51dcdf", "#ff8fad"],
  ["#934021", "#e56824", "#ffb635", "#ff767c"],
  ["#214997", "#436ad7", "#76caff", "#ffc240"],
  ["#942444", "#d53156", "#ff7982", "#ffcf47"],
  ["#22644b", "#32975c", "#a1dc4a", "#ff9075"],
  ["#65347d", "#924bc2", "#cc96ff", "#ffb848"],
  ["#942c67", "#d14585", "#ff94cd", "#ffcd37"],
  ["#8a4518", "#df8319", "#ffdb43", "#ff7f7b"],
  ["#1d5c6e", "#168e97", "#56dec1", "#ff868e"],
  ["#543587", "#6f5bdd", "#af9fff", "#ffc34c"],
];
const ink = (d, c, w) => line(d, "none", c, w);
const leaf = (x, y, side, s) =>
  at(
    x,
    y,
    line("M0 0Q-20 4-29-16Q-6-21 0 0Z", "#92d957", "#246553", 2.7) +
      ink("M-3-2L-19-11", "#4b9c52", 2.3) +
      ink("M-21-13L-17-13", "#e0f687", 2),
    `scale(${side * s} ${s})`,
  );

function floret(x, y, accent, s) {
  return at(
    x,
    y,
    leaf(2, 1, -1, 0.64) +
      line(
        "M-4-6C-4-15 7-14 6-5C16-7 16 5 6 5C10 14-4 16-4 7C-14 13-17 0-8 0C-16-7-7-13-4-6Z",
        accent,
        "#8b4239",
        2.3,
      ) +
      oval(0, 0, 4.5, 4.5, "#fff19c", "#96452e", 1.7),
    `rotate(-15) scale(${s})`,
  );
}

function petal(digit, compact) {
  const [path, glint, x, y] = shapes[digit];
  const [edge, shade, face, accent] = colors[digit];
  return (
    ink(path, edge, 20) +
    ink(path, shade, 14.5) +
    at(0, -2, ink(path, face, 11)) +
    ink(glint, "#fffedd", 3.5) +
    floret(x + 3, y - 3, accent, compact ? 0.69 : 0.83)
  );
}

function smile(c) {
  return (
    line(
      "M0 3C-19-12-35-8-35-3Q-35 12-17 11Q-15 23 0 16Q15 23 17 11Q35 12 35-3C35-8 19-12 0 3Z",
      c,
      "#9a443d",
      2.6,
    ) +
    oval(0, 7, 18.7, 12, "#ffdf6a", "#a86131", 2) +
    oval(-11, 10, 3, 1.8, "#ff9475") +
    oval(11, 10, 3, 1.8, "#ff9475") +
    ink("M-8 5v2M8 5v2M-3 9Q0 13 3 9", "#693c38", 2.6)
  );
}

export function numberHead(key) {
  const n = flowers[key]?.number;
  if (n == null) return null;
  const digits = String(n).split("");
  const three = digits.length === 3,
    single = digits.length === 1;
  const scale = single
    ? "scale(.95 .94)"
    : three
      ? "scale(.53 .71)"
      : "scale(.76 .83)";
  const [, , face, accent] = colors[digits[0]];
  const stem = digits
    .map((digit, i) => {
      const x = three ? [-36, 0, 36][i] : single ? 0 : i ? 26 : -26;
      const y = three ? [-3, -8, -3][i] : single ? -6 : i ? -4 : -8;
      const foot =
        x + (digit === "4" ? 9 : digit === "7" || digit === "9" ? -6 : 0);
      const branch = `M0 34Q${foot} 31 ${foot} ${y + (three ? 21 : single ? 28 : 25)}`;
      return (
        ink(branch, "#296449", 7) +
        ink(branch, "#8bcc56", 2.8) +
        at(x, y, petal(digit, !single), scale)
      );
    })
    .join("");
  return (
    '<g class="number-head">' +
    leaf(-6, single ? 36 : 41, 1, 1.45) +
    leaf(6, single ? 36 : 41, -1, 1.45) +
    stem +
    at(0, 31, smile(single ? accent : face), "scale(.94)") +
    "</g>"
  );
}

export function numberPlant(plant) {
  const { seed, water } = plant;
  const { number, days } = flowers[seed];
  const crown = numberHead(seed);
  const t = water / days;
  const top = -7 - 40 * t;
  const stem = `M0 5Q-6 ${top * 0.42} 0 ${water === days ? -13 : top}`;
  const base =
    ink(stem, "#286247", 7) +
    ink(stem, "#99d95d", 3) +
    leaf(0, 3, 1, 0.75 + 0.48 * t) +
    leaf(0, 6, -1, 0.65 + 0.6 * t);
  if (water === days) return base + at(0, -49, crown, "scale(1.06 .97)");
  const [, shade, face] = colors[String(number)[0]];
  if (water === days - 1)
    return (
      base +
      at(0, -43, crown, "scale(.71 .62)") +
      line(
        "M-32-31Q-13-32 0-17Q13-32 32-31Q28-7 0-8Q-28-7-32-31Z",
        "#9dd349",
        "#326a48",
        2.6,
      ) +
      ink("M-19-24Q-11-21-8-17M19-24Q11-21 8-17", "#d7f383", 2.5)
    );
  const bud =
    oval(0, 0, 21, 24, face, shade, 3) +
    oval(0, -4, 18, 17, "#fff7d4") +
    at(0, -3, crown, "scale(.32)") +
    line(
      "M-23 1Q-7 2 0 12Q7 2 23 1Q21 25 0 25Q-21 25-23 1Z",
      "#80c654",
      "#326a48",
      2.5,
    );
  const sideBuds =
    water > 1 ? leaf(0, top + 11, 1, 0.84) + leaf(0, top + 12, -1, 0.8) : "";
  return base + sideBuds + at(0, top, bud, `scale(${0.55 + 0.65 * t})`);
}
