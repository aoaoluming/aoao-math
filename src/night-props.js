// Single-piece silhouettes are reused in the shelf, in the sky collection
// and under the finger. Strokes stay legible when a gift shrinks to 60%.
const edge = "#342e53",
  cream = "#fff6dc",
  gold = "#ffca48",
  rose = "#ff859e";
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const path = (d, c, s = edge, w = 4) =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const stroke = (d, c, w = 3) => path(d, "none", c, w);
const rect = (x, y, w, h, r, c, s = edge, t = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${t}"/>`;
const oval = (x, y, a, b, c, s = "none", w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const at = (x, y, art, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
const face =
  oval(-10, 0, 2.9, 4, edge) +
  oval(10, 0, 2.9, 4, edge) +
  stroke("M-4 5Q0 10 4 5", edge, 2.6);
const wheel = (x) =>
  oval(x, 25, 11, 11, "#765779", edge, 4) + oval(x, 25, 5, 5, "#ffde9f");
const petals = many(
  7,
  (i) =>
    `<g transform="rotate(${(i * 360) / 7})">${oval(0, -25, 15, 19, "#ff718c", "#a44565", 2.2) + oval(0, -31, 9, 8, "#ffa5a6")}</g>`,
);
const flower =
  petals +
  oval(0, 0, 22, 22, gold, "#c25547") +
  oval(-5, -5, 14, 12, "#ffe790") +
  face;
export const stem =
  path(
    "M0 42Q-55 39-46 11Q-16 11 0 42M0 76Q12 36 45 41Q44 72 0 76",
    "#62d18e",
    "#175c55",
    4,
  ) +
  stroke("M-7 108Q8 65-2 2", "#17464d", 12) +
  stroke("M-5 104Q7 65-1 0", "#8ee6a0", 6);
export const bud =
  path("M-9 21C-38 4-13-29 1-38C19-29 41 0 8 24Z", "#feb5a9", "#973957") +
  path(
    "M-31-6Q-14-3 1 14Q15-5 31-6Q26 30 1 30Q-26 31-31-6Z",
    "#6be0a3",
    "#264857",
  ) +
  stroke("M-9-9Q-11-18 1-27", cream, 5);
const lamp =
  path("M-30-15L-20 21H20L30-15Z", gold, "#744567", 4) +
  path("M-20-11L-11 12H12L20-11Z", "#fff3a7", "none") +
  stroke("M-16-12L-11 19M16-12L10 19", "#d77042", 4) +
  rect(-22, 20, 44, 10, 4, "#f67e52") +
  oval(0, -34, 6, 7, gold, edge) +
  path("M-37-13L-14-31H14L37-13Z", "#ff7789") +
  stroke("M-19-20L-11-26H1", "#ffc98d");
export const darkLamp =
  path("M-30-15L-20 21H20L30-15Z", "#5b5785", "#342d53") +
  stroke("M-17-10L-11 18M17-10L11 18", "#918ab4") +
  path("M-37-13L-14-31H14L37-13Z", "#7778af") +
  rect(-21, 18, 42, 10, 4, "#68759e");
export const lampPost =
  stroke("M0 18V62", "#39304b", 11) +
  stroke("M0 24V59", "#ac8290", 4) +
  rect(-16, 56, 32, 9, 3, "#a07984");
const bow =
  path(
    "M-8 3L-31 37L-14 34L-9 46L1 14L19 40L22 27L35 27L9-1Z",
    "#e55976",
    cream,
    2.6,
  ) +
  path("M0-5C-52-52-51 33-4 13C45 34 54-53 0-5Z", rose, cream, 4) +
  stroke("M-22-2L-7 4M22-2L7 4", "#bf426f", 5) +
  oval(0, 3, 12, 12, gold, "#ad4a4e");
const mushroom =
  rect(-22, -5, 44, 43, 18, cream) +
  at(0, 16, face) +
  path("M-43 4C-41-55 35-61 43 4Q-1 18-43 4Z", "#ef667b") +
  oval(-13, -20, 11, 9, cream) +
  oval(13, -27, 6, 6, "#fff1c8") +
  oval(23, -8, 8, 6, cream) +
  stroke("M-28-10Q-21-28-6-30", "#ffb398", 4);
export const sleepingCap =
  oval(0, 29, 41, 9, "#14254288") +
  rect(-22, 1, 44, 28, 13, "#f7dac9") +
  stroke("M-14 16q4 5 8 0M6 16q4 5 8 0", edge) +
  path("M-38 7Q-19-27 0-24Q24-28 38 7Q1 15-38 7", "#9586c9") +
  oval(-12, -9, 7, 5, "#dfcaf5") +
  oval(11, -8, 5, 5, "#dfcaf5");
const shell =
  path(
    "M-15 27L-39-1Q-50-18-30-20Q-33-35-14-31Q-7-49 11-33Q30-37 32-21Q52-15 36 3L15 27Z",
    "#ffacaf",
    "#793f6a",
  ) +
  stroke("M-26-14L-9 22M-12-23L-3 22M10-24L3 21M24-13L8 22", cream, 5) +
  rect(-16, 18, 32, 13, 6, "#ed8286", "#97456c", 3) +
  oval(0, 18, 11, 11, "#d4ffff", "#ac76a7", 3) +
  oval(-3, 14, 4, 4, "white");
const fish =
  path("M-21 0L-49-24Q-56-4-45 3Q-54 15-48 25L-18 9Z", "#ff9789", cream, 3) +
  path("M-14-16Q-11-45 15-29L25-14Z", "#ed765a", cream, 3) +
  path("M-31 0C-10-47 50-26 42 5Q28 42-21 18Z", "#ffb538", "#9e493f", 4) +
  path("M-21 10Q13 23 38 3Q31 31-2 23Z", "#ffe899", "none") +
  path("M-15-21Q-3-5-11 20M1-26Q17-8 6 22", "none", "#fff0b4", 5) +
  oval(25, -5, 8, 9, cream) +
  oval(26, -5, 4, 5, edge) +
  stroke("M31 5Q35 8 39 5", edge, 2.7) +
  path("M-3 0Q-21-3-21 13Q-1 15-3 0", "#ef7957", "#bd5346", 2.5);
export const coolFish = fish
  .replaceAll("#ffb538", "#7fcde5")
  .replaceAll("#ffe899", "#cdf8ee")
  .replaceAll("#fff0b4", "#bbfff7")
  .replaceAll("#9e493f", "#324b78");
const fruit =
  path(
    "M-3-21Q-46-40-35 4Q-25 45 0 32Q26 45 36 5Q45-36-3-21Z",
    "#fa5c62",
    "#702950",
  ) +
  path("M-28 10Q-6 32 30 8Q18 38 2 28Q-22 37-28 10", "#ca3652", "none") +
  stroke("M-2-20Q2-34-6-42", "#753b3a", 6) +
  path("M1-25Q6-46 30-41Q24-20 1-25", "#87dc79", "#2c6e58", 3) +
  stroke("M-24-4Q-26-14-15-15", "#ffd5c1", 6) +
  at(3, 3, face, 0.88);
const windowCar =
  rect(-42, -31, 84, 52, 10, "#e57069") +
  rect(-38, -36, 76, 8, 4, "#ffc06c") +
  rect(-29, -23, 58, 31, 6, "#ffe47e", "#923d4b", 3) +
  stroke("M-22 2L-8-14M-10 2L5-14", "#fff9c5", 5) +
  wheel(-26) +
  wheel(26);
export const carriage =
  rect(-40, -20, 80, 42, 11, "#3996bc") +
  rect(-40, -39, 47, 38, 6, "#6cd5da") +
  rect(-31, -32, 28, 19, 4, "#d8f3fa", edge, 3) +
  stroke("M-44-40H11", "#ffac66", 7) +
  rect(19, -37, 13, 28, 3, "#567aa3") +
  rect(14, -42, 23, 9, 3, "#73c2ce") +
  oval(34, 0, 8, 9, "#ffdf85", cream) +
  stroke("M-37 11H35", "#94dddb", 4) +
  wheel(-24) +
  wheel(21);
export const truck =
  rect(-44, -17, 89, 37, 9, "#ff8a72") +
  path("M-25-17V-35Q-24-40-14-40H11L29-17Z", "#75d9e8") +
  stroke("M-16-33H-5", cream, 4) +
  rect(31, -8, 13, 10, 4, gold, "#ae5452", 3) +
  stroke("M-37-8H-19", "#ffdda5", 5) +
  wheel(-26) +
  wheel(25);
export const kiteProp =
  path("M0-49L44-13L0 47L-44-13Z", "#ff8e89", cream, 4) +
  path("M0-46V46L42-12H-42Z", "#ffda5c", "none") +
  stroke("M0-46V46M-42-12H42", "#fffbde", 3) +
  at(0, -8, face) +
  stroke("M0 43Q9 53 24 43", "#ffdac3", 4);
export function nightPieces(star) {
  return [flower, lamp, bow, mushroom, shell, star, fish, fruit, windowCar];
}
