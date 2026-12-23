// Small stitched patches. The same 40 × 40 drawing goes on the tab, clothes
// and matching accessories. All coordinates are local to the patch centre.
export const ink = "#68465e",
  milk = "#fff5dc",
  gold = "#ffc860",
  rose = "#ef7c8c",
  leaf = "#68bba0",
  ice = "#a3e3ec";
export const path = (d, fill = "none", stroke = ink, width = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const dot = (x, y, r, fill = ink, stroke = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/>`;
export const at = (x, y, k, drawing) =>
  `<g transform="translate(${x} ${y}) scale(${k})" stroke-linejoin="round" stroke-linecap="round">${drawing}</g>`;
export const pair = (drawing) =>
  drawing + `<g transform="scale(-1 1)">${drawing}</g>`;
export const glint = (x, y, r, color = milk) =>
  at(
    x,
    y,
    r / 10,
    path("M0-10Q2-1 8 0Q1 2 0 10Q-1 2-8 0Q-1-2 0-10Z", color, "none"),
  );
const eyes = pair(dot(6, 2, 1.8));
const fawn =
  pair(
    path("M7-4Q14-11 10-17M12-12L17-15", "none", ink, 2.8) +
      path("M7-3Q18-13 18-5Q17 2 8 3Z", "#e6996b"),
  ) +
  path("M-12 5Q-14-9 0-9Q14-9 12 5Q14 15 0 16Q-14 15-12 5Z", "#e4a05e") +
  pair(dot(5, -4, 1.6, milk)) +
  eyes +
  path("M-8 11Q0-2 8 11Q3 17-6 14Z", milk, "none") +
  dot(0, 7, 3, "#c74659");

const snow = "#fffefa",
  violet = "#a194ed",
  pink = "#ffb2c9",
  cocoa = "#a46649";
const stroke = (d, c = ink, w = 2) => path(d, "none", c, w);
const smile = eyes + path("M-3 6Q0 10 3 6");
const rabbit = (color, treasure) =>
  pair(
    path("M2-6Q2-21 8-18Q15-16 9-5Z", color) + stroke("M7-12L6-7", pink, 2.6),
  ) +
  path("M-14 6Q-14-7 0-7Q14-7 14 6Q14 16 0 16Q-14 16-14 6Z", color) +
  eyes +
  dot(0, 6, 1.8, rose) +
  at(11, 10, 0.54, treasure);
const crystal =
  path("M-12-5L-6-11H6L12-5L0 11Z", ice) +
  stroke("M-12-5H12M-5-5L0 11L5-5L0-11Z", snow, 1.8);
const snowman =
  dot(0, 7, 10, snow, ink) +
  dot(0, -5, 10, snow, ink) +
  stroke("M-11-10L11-12M-6-13L-7-16L5-17L6-13", ink, 4) +
  dot(-4, -5, 1.5) +
  dot(4, -5, 1.5) +
  path("M0-3L8-2L0 0Z", gold, "#ce764a", 1.2) +
  path("M-9 1Q0 4 10 0L12 5L16 11L10 14L7 6H-8Z", rose) +
  dot(0, 11, 1.7);
const sleigh =
  stroke("M-11 7L-7 14M7 7L10 14M-14 14H12Q19 13 17 9", ink, 2.8) +
  path("M-17-9Q-9-14-5-5Q-2 2 11-3Q18-6 16 0L12 9H-13Z", rose) +
  path("M-3-4V-13H11V-4Z", leaf) +
  stroke("M4-13V-5", milk, 2.7) +
  glint(-6, 2, 5);
const holly =
  pair(path("M0 3Q7 2 10 9L13 3L18 0L13-5L12-10L6-6L0-8Z", "#54ad81")) +
  dot(-5, 1, 4.5, rose, ink) +
  dot(4, -1, 5, rose, ink) +
  dot(1, 7, 5, "#ef5166", ink);
const sock =
  path("M-7-13L8-9L3 1Q19 5 10 14Q4 20-11 9Q-16 7-11 0Z", rose) +
  path("M-8-16L10-12L8-6L-10-10Z", milk) +
  path("M7 3Q19 7 10 14Q6 14 4 11Z", milk) +
  at(4, -9, 0.54, holly) +
  glint(-4, 2, 4);
const unicorn =
  path("M-9-6L-14-15L-3-11L0-18L4-9L15-12L12-4Q18 14 0 15Q-16 14-9-6Z", snow) +
  path("M-10-8L-15-6L-11 1L-18 8L-8 12L-3-7L12-2L10-9Z", violet) +
  path("M-2-8L1-18L6-8Z", gold) +
  eyes +
  path("M-7 9Q0 2 7 9Q8 15 0 15Q-8 15-7 9Z", pink) +
  pair(dot(3, 10, 1));
const dragon =
  pair(path("M-6-10L-14-17L-12-4L-18-5L-13 3L-16 10L-6 10Z", gold)) +
  path("M-12-4Q-15-13-5-10L0-15L5-10Q14-13 12-2L14 9Q0 21-14 9Z", "#62cfbe") +
  eyes +
  path("M-10 9Q-10 3 0 5Q10 3 10 9Q10 17 0 15Q-10 17-10 9Z", milk) +
  pair(dot(5, 9, 1.6));
const starCat =
  path("M-14-14L-4-8H4L14-14L16 3Q13 16 0 14Q-15 15-16 3Z", "#51457b") +
  pair(
    path("M7-7L12-10L11-4Z", pink, "none") +
      dot(7, 2, 2.1, gold) +
      stroke("M2 6Q3 11 6 7", milk, 1.5),
  ) +
  glint(0, -4, 5, gold) +
  dot(0, 5, 2, pink);
const castle =
  path("M-14-1H-6V-8H6V-1H14V14H-14Z", milk) +
  path("M-9-6L0-17L9-6Z", violet) +
  pair(path("M7-1H16V14H7Z", pink) + path("M5 1L11-8L18 1Z", rose)) +
  path("M-4 14V9Q0 2 4 9V14Z", violet) +
  dot(0, -1, 2);
const comet =
  path("M-13 1Q-14-13 16-15L11-8L18-8Q4 8-10 9Z", rose) +
  stroke("M-3 2L9-8", milk, 3) +
  path("M-7-7L-2 0L6 1L0 7L1 15L-7 11L-15 15L-13 7L-18 0L-10 0Z", gold) +
  glint(13, 10, 6, violet);

const ringCake =
  dot(0, 0, 16, "#d99758", ink) +
  path("M-15 1Q-17-15 0-16Q17-15 15 1Q15 13 7 9Q0 18-6 8Q-16 12-15 1Z", pink) +
  dot(0, 0, 5, milk, ink) +
  stroke("M-10-4L-7-8M6 7L10 4M3-10L8-9", snow, 3) +
  dot(-9, 4, 2, rose);
const cakeCup =
  path("M-13 1H13L9 15H-9Z", "#7ed4c1") +
  stroke("M-6 4L-4 12M6 4L4 12", milk, 2.5) +
  path(
    "M-14 3Q-18-5-10-6Q-6-15 2-11Q13-12 11-4Q20 0 13 5Q7 9 4 4Q0 10-5 4Q-14 9-14 3Z",
    pink,
  ) +
  stroke("M0-12L6-18", leaf) +
  dot(-1, -12, 4, rose, ink);
const croissant =
  path("M-16 11Q-19-14 0-14Q19-14 16 11L11 14Q0 1-11 14Z", "#e8a052") +
  path("M-13-6Q0-17 13-6L8 10Q0 5-8 10Z", gold) +
  path("M-7-10Q0-17 7-10L4 5H-4Z", "#ee9b48") +
  stroke("M-3-8L2-10M-9-1L-8 3M11 5L14 8", milk, 2.5);
const tea =
  stroke("M4-6L12-17", ink, 4) +
  path("M-12-8H12L9 16H-9Z", "#efb67a") +
  path("M-14-4Q-10-15 0-13Q10-15 14-4Z", milk) +
  stroke("M-13-3H13", rose, 3) +
  dot(-5, 10, 2.6) +
  dot(3, 11, 2.6) +
  dot(6, 5, 2.6) +
  dot(-4, 4, 2.2) +
  stroke("M-6-1V1", snow, 2);
const candy =
  pair(path("M7-4L17-10L15 1L17 10L7 5Z", leaf)) +
  dot(0, 0, 10, rose, ink) +
  stroke("M-8 1Q-3 1-1-8M0 8Q0 1 8-1", milk, 3);
const lotus =
  pair(
    path("M-15-6Q-9-5-1 1L0 12Q-18 12-15-6Z", "#ee7ea5") +
      path("M-18 9Q-4 8 0 16Q-17 17-18 9Z", leaf),
  ) +
  path("M0-16Q16 0 0 10Q-16 0 0-16Z", pink) +
  stroke("M0-6V6", milk, 2.6);
const peach =
  path("M0-9C-24-15-19 11 0 15C23 6 20-14 0-9Z", "#ff9a98") +
  path("M-3-9Q-4-19 12-15Q6-6-3-9Z", leaf) +
  stroke("M-2-7Q5-2 0 9", "#be4e6b", 1.9) +
  glint(-9, -3, 5);
const sunPetals = Array.from(
  { length: 8 },
  (_, i) =>
    `<g transform="rotate(${45 * i})">${path("M0-6Q-11-16 0-18Q11-16 0-6", gold)}</g>`,
).join("");
const sunflower =
  sunPetals +
  dot(0, 0, 9, cocoa, ink) +
  pair(dot(4, -2, 1.6, milk)) +
  stroke("M-2 3Q0 6 2 3", milk);
const lily =
  stroke("M-10 15C-14-10 0-19 11-7M-5-7Q-4-1 0 1", ink, 2.4) +
  path("M-11 16Q-2 4 12 9Q4 19-11 16Z", leaf) +
  [
    [10, -5],
    [0, 2],
  ]
    .map(([x, y]) =>
      at(
        x,
        y,
        0.9,
        path("M-8 4Q-5 0-5-5Q2-12 6-3L8 5L3 4Q0 9-4 4Z", snow) +
          dot(1, 7, 2, gold, ink),
      ),
    )
    .join("");
const clover =
  [0, 90, 180, 270]
    .map(
      (angle) =>
        `<g transform="rotate(${angle})">${path("M0 0C-17-7-7-19 0-13C7-19 17-7 0 0Z", leaf)}</g>`,
    )
    .join("") + dot(0, 0, 4, gold, ink);

const lionDance =
  pair(dot(12, -9, 6, rose, ink)) +
  path("M-16 6Q-20-9 0-12Q20-9 16 6L10 10Q0 21-10 10Z", "#e94e4c") +
  pair(dot(9, -2, 6, milk, ink) + dot(9, -1, 3) + dot(9, -2, 1, snow)) +
  path("M-8 8Q0 4 8 8Q0 17-8 8Z", milk) +
  dot(0, -11, 5, gold, ink) +
  dot(0, 5, 3, gold, ink);
const lantern =
  stroke("M0-17V17", gold, 4) +
  path("M-7-11L-9-14H9L7-11V10L9 13H-9L-7 10Z", gold) +
  path("M-7-11C-20-9-20 7-7 10H7C20 7 20-9 7-11Z", "#f55052") +
  pair(stroke("M4-9Q11 1 4 9", gold, 1.8)) +
  glint(0, 0, 6, gold);
const treasure =
  dot(0, -3, 10, gold, ink) +
  path("M-17-6Q0 5 17-6L11 11Q0 17-11 11Z", "#efad35") +
  stroke("M-12 0Q0 6 12 0", milk, 2.6) +
  glint(-1, 7, 4) +
  glint(14, -12, 6, rose);
const carp =
  path("M-15-8Q-5-18 6-9Q12-1 9 6L17 7L9 10L4 17L2 8Q-16 5-15-8Z", snow) +
  path("M-14-7Q-9-17-4-11L-7-3Z M-2 3Q6-8 10-1L8 5L4 8Z", "#eb6042", "none") +
  path("M1-11L10-15L9-4M-2 5L-8 10L-9 3", gold) +
  dot(-9, -5, 2.5) +
  stroke("M-14-3L-18 1M-15-7L-18-7", ink, 1.6);
const fan =
  stroke("M-2 3L5 17", ink, 4) +
  dot(-3, -4, 13, "#ffd8d6", ink) +
  stroke("M-9-11Q-7-8-12 0M-10-6L1-8", cocoa, 1.8) +
  dot(-2, -8, 4, rose) +
  dot(-10, 1, 3, rose) +
  glint(4, 1, 5, "#e84a54") +
  stroke("M5 11Q11 10 12 16", rose, 3);
const squirrel =
  path("M4 14Q20 10 17-6Q15-17 6-13Q1-11 6-5Q13 2 3 6Z", "#db8347") +
  path(
    "M-14-12L-6-9L2-14L4-6Q10 3 2 6Q9 16-4 16Q-16 15-11 6Q-21 4-14-12Z",
    "#efa057",
  ) +
  dot(-10, -3, 1.6) +
  dot(-1, -3, 1.6) +
  dot(-6, 3, 4, milk) +
  dot(-6, 1, 1.8) +
  path("M-4 8L-2 6L4 8L1 14L-4 12Z", cocoa);
const hedgehog =
  path(
    "M-14-3L-9-13L-3-10L3-16L7-11L14-13L13-7L18-3L14 0L16 7L9 12H-11Z",
    "#b77753",
  ) +
  path("M-17 5Q-11-11-2-2Q10 8 8 12H-8Q-14 12-17 5Z", milk) +
  dot(-16, 4, 2.5) +
  dot(-8, 3, 2) +
  stroke("M1-5L3-7M8-1L10-3", milk, 2.3);
const acorn =
  stroke("M-1-10Q1-18 6-17", ink, 3) +
  path("M-11-3Q-15 12 0 17Q15 12 11-3Z", "#efa45b") +
  path("M-14-1Q-14-13 0-12Q14-13 14-1Q0 3-14-1Z", cocoa) +
  stroke("M-8-6L-4-4M0-8L4-6M7-6L9-4", gold, 2) +
  dot(-5, 7, 1.7) +
  dot(5, 7, 1.7);
const raccoon =
  pair(path("M-10 0L-15-15L-2-10Z", "#8b7e91")) +
  path("M-17 4Q0-26 17 4Q7 16 0 15Q-7 16-17 4Z", "#b8b3bd") +
  pair(path("M-15 4Q-3-4 0 5L-8 10Z", ink) + dot(-7, 4, 1.8, snow)) +
  dot(0, 10, 5, milk) +
  dot(0, 8, 2.6);
const redPanda =
  pair(dot(11, -8, 6, milk, ink)) +
  path("M-15 5Q-15-12 0-12Q15-12 15 5Q0 24-15 5Z", "#db7747") +
  pair(
    path("M-13 2Q-9-1-6 5L-5 11L-12 7Z", milk, "none") +
      stroke("M-8-4L-5-5", snow, 3),
  ) +
  eyes +
  dot(0, 8, 5, milk) +
  dot(0, 6, 2.5);

const jelly =
  [-9, -3, 3, 9]
    .map((x, i) =>
      stroke(`M${x} 3q6 4 0 ${i % 2 ? 6 : 9}t1 5`, i % 2 ? violet : rose, 3.4),
    )
    .join("") +
  path("M-16 3Q-15-15 0-15Q15-15 16 3Q11 9 6 4Q0 9-6 4Q-12 9-16 3Z", pink) +
  dot(-6, -2, 1.9) +
  dot(6, -2, 1.9) +
  glint(-5, -9, 4);
const turtle =
  pair(path("M-6-6Q-21-14-15-3Q-12 3-6 5Q-20 8-10 15L-3 9Z", leaf)) +
  dot(0, -10, 7, "#90d9a1", ink) +
  pair(dot(3, -11, 1.5)) +
  dot(0, 5, 11, "#358881", ink) +
  path("M-6 3L0-2L6 3L4 10H-4Z", leaf) +
  glint(0, 5, 4);
const starfish =
  path(
    "M0-17Q3-18 6-6Q23-8 11 2L7 5Q15 20 3 12L0 10Q-17 22-9 5L-15-1Q-22-7-5-6Q-2-18 0-17Z",
    "#fb906c",
  ) +
  smile +
  dot(0, -8, 2, milk) +
  pair(dot(10, -2, 1.3, milk));
const octopus =
  path(
    "M-10 1Q-18-15 0-16Q18-15 10 1Q13 8 17 3C20 11 15 17 8 11Q4 19 0 12Q-5 20-9 11Q-18 16-17 3Q-13 9-10 1Z",
    "#da86cd",
  ) +
  dot(-6, -4, 1.9) +
  dot(6, -4, 1.9) +
  dot(0, 2, 3.6, pink, ink) +
  glint(-5, -10, 4);
const dolphin =
  path(
    "M-16-6Q-10-13 1-11L6-16L8-8Q15-2 11 6L17 12L11 11L6 17L5 8Q1 0-12 0Q-22-1-16-6Z",
    "#71b8ed",
  ) +
  path("M-11 0Q0-8 8 8L6 8L-2 4L-7 6L-6 2Z", milk) +
  dot(-9, -6, 2) +
  glint(-1, -6, 3);
const drum =
  path("M-14-6H14V11Q0 18-14 11Z", rose) +
  stroke("M-13-3L-7 11L0-2L7 11L13-3", milk, 2.5) +
  path("M-14-6C-14-13 14-13 14-6C14 1-14 1-14-6Z", gold) +
  pair(stroke("M-3-5L-14-15", ink, 3) + dot(-14, -15, 3, rose, ink));
const keyboard =
  path("M-17-11H17V12H-17Z", milk) +
  stroke("M-10-7V12M-3-7V12M4-7V12M11-7V12", ink, 1.4) +
  stroke("M-10-8V1M-3-8V1M11-8V1", ink, 4) +
  path("M-17-13H17V-7H-17Z", rose) +
  glint(4, -10, 5);
const record =
  dot(0, 0, 16, "#53466d", ink) +
  dot(0, 0, 8, rose) +
  dot(0, 0, 3, milk) +
  stroke("M-12 3Q-13-6-6-10M7 10L11 6", ice, 2.7) +
  glint(12, -11, 7, gold);
const headphones =
  stroke("M-14 5Q-14-15 0-15Q14-15 14 5", ink, 6) +
  stroke("M-14 4Q-14-14 0-14Q14-14 14 4", ice, 3) +
  pair(path("M-17 3Q-13-3-7 1V12Q-15 16-17 9Z", rose)) +
  glint(0, -2, 5, gold);
const guitar =
  path("M-4-7Q-13-10-11-1C-28 4-9 26-3 13Q10 16 4 3Q8-7-4-7Z", "#efa15a") +
  path("M-2-2L11-15L16-10L2 4Z", gold) +
  dot(-5, 4, 4) +
  stroke("M-12 6L-7 11", milk, 2.8) +
  path("M7-12L12-17L18-12L13-7Z", rose);

// Five subjects per scarf shelf. Each has a dark, a bright and a contrasting
// fabric so the five silhouettes also work as separates.
export const stories = [
  [
    "chime-deer",
    "雪铃鹿",
    fawn,
    "#c44364",
    "#508a96",
    "#f5bc6b",
    "#8bd4c8",
    "#e79098",
  ],
  [
    "snow-pal",
    "雪人",
    snowman,
    "#6094d8",
    "#be5062",
    "#ffc578",
    "#a9dbe8",
    "#a68acf",
  ],
  [
    "crystal-bun",
    "冰晶兔",
    rabbit(snow, crystal),
    "#807ede",
    "#4885a7",
    "#ed93bc",
    "#80cfdf",
    "#ceace7",
  ],
  [
    "sleigh",
    "雪橇",
    sleigh,
    "#bc4662",
    "#236c70",
    "#eeac61",
    "#99d8c7",
    "#f1857d",
  ],
  [
    "stocking",
    "冬青袜",
    sock,
    "#22766d",
    "#c44951",
    "#ffd66c",
    "#99d4a9",
    "#ec9194",
  ],
  [
    "unicorn",
    "月角兽",
    unicorn,
    "#ac73cc",
    "#62b8ce",
    "#f7bf63",
    "#aeccec",
    "#ec98c0",
  ],
  [
    "jade-dragon",
    "星云龙",
    dragon,
    "#30696f",
    "#75549f",
    "#ffc66b",
    "#69cdba",
    "#938ee1",
  ],
  [
    "nocturne",
    "夜星猫",
    starCat,
    "#40355f",
    "#aa62ae",
    "#ffcc6a",
    "#7774c1",
    "#e784a7",
  ],
  [
    "castle",
    "宝石塔",
    castle,
    "#9c5ba0",
    "#707bd9",
    "#ef9fbe",
    "#8ccbd8",
    "#efb660",
  ],
  [
    "comet",
    "彗星",
    comet,
    "#454b96",
    "#e5768a",
    "#ffbd63",
    "#7aaad6",
    "#b880dc",
  ],
  [
    "sugar-ring",
    "甜甜圈",
    ringCake,
    "#ea6992",
    "#92556f",
    "#ffd78a",
    "#74c9c2",
    "#f099b6",
  ],
  [
    "cake-cup",
    "纸杯糕",
    cakeCup,
    "#b96789",
    "#598e96",
    "#f8ab7b",
    "#98dab9",
    "#e28fca",
  ],
  [
    "croissant",
    "牛角包",
    croissant,
    "#ce804b",
    "#89545d",
    "#ffcf72",
    "#9bb981",
    "#ee9983",
  ],
  [
    "boba-tea",
    "珍珠奶茶",
    tea,
    "#98635e",
    "#406c78",
    "#ffc17b",
    "#bf8cb1",
    "#d8a185",
  ],
  [
    "taffy-bun",
    "糖果兔",
    rabbit(milk, candy),
    "#e56ca3",
    "#578caf",
    "#ffd073",
    "#8bd7b8",
    "#ac82d3",
  ],
  [
    "lotus",
    "荷花",
    lotus,
    "#da6696",
    "#387e70",
    "#ffd282",
    "#8be0b3",
    "#e292bf",
  ],
  [
    "peach-bun",
    "蜜桃兔",
    rabbit(milk, peach),
    "#f78381",
    "#7eb174",
    "#ffd288",
    "#a9dfbf",
    "#d26d8d",
  ],
  [
    "sun-seed",
    "向日葵",
    sunflower,
    "#e59336",
    "#417a65",
    "#ffda69",
    "#8bd2a4",
    "#de7b61",
  ],
  [
    "lily-bells",
    "铃兰",
    lily,
    "#418e80",
    "#6371b6",
    "#a9dfbd",
    "#809cd6",
    "#e79cb3",
  ],
  [
    "clover",
    "四叶草",
    clover,
    "#459674",
    "#5771a4",
    "#eaca63",
    "#8bdaba",
    "#adba72",
  ],
  [
    "lucky-lion",
    "醒狮",
    lionDance,
    "#c82945",
    "#268978",
    "#f7bb57",
    "#e78965",
    "#c97f97",
  ],
  [
    "lantern-bun",
    "灯笼兔",
    rabbit(milk, lantern),
    "#e24146",
    "#7a456a",
    "#ffd05e",
    "#ec8874",
    "#dd6b91",
  ],
  [
    "ingot",
    "元宝",
    treasure,
    "#bd3a37",
    "#346a74",
    "#ffbf3e",
    "#ff7b61",
    "#ad79c7",
  ],
  [
    "brocade",
    "锦鲤",
    carp,
    "#e76a48",
    "#427c98",
    "#ffd174",
    "#aecee0",
    "#ef8c8e",
  ],
  ["fan", "团扇", fan, "#b54b78", "#76417d", "#eb9b9c", "#82c3b7", "#b58ace"],
  [
    "squirrel",
    "小松鼠",
    squirrel,
    "#bc7049",
    "#5c7166",
    "#ffc65a",
    "#db9a68",
    "#b3685b",
  ],
  [
    "prickle",
    "刺猬",
    hedgehog,
    "#8d5946",
    "#4b7f8a",
    "#e89945",
    "#b4c48a",
    "#e19784",
  ],
  [
    "acorn",
    "橡果",
    acorn,
    "#6d784b",
    "#ac5c43",
    "#eab666",
    "#9182ad",
    "#dc974f",
  ],
  [
    "raccoon",
    "浣熊",
    raccoon,
    "#575e77",
    "#7d638f",
    "#e7a079",
    "#80b9b4",
    "#929bdb",
  ],
  [
    "rust-tail",
    "小熊猫",
    redPanda,
    "#c44e44",
    "#596052",
    "#f4bd73",
    "#86b38c",
    "#f29260",
  ],
  [
    "jelly",
    "水母",
    jelly,
    "#9960b7",
    "#4273b3",
    "#fb9bc7",
    "#88dedc",
    "#d789b1",
  ],
  [
    "turtle",
    "海龟",
    turtle,
    "#287e82",
    "#437ca7",
    "#ffcb79",
    "#96d3a0",
    "#69c1c2",
  ],
  [
    "starfish",
    "海星",
    starfish,
    "#e66562",
    "#5368a3",
    "#ffa769",
    "#60c7bb",
    "#e9a682",
  ],
  [
    "octopus",
    "八爪鱼",
    octopus,
    "#8b57a1",
    "#36839b",
    "#fa9fc9",
    "#8a92eb",
    "#d497d9",
  ],
  [
    "dolphin",
    "海豚",
    dolphin,
    "#4079bc",
    "#146d76",
    "#f4c274",
    "#79cfe8",
    "#b8b1f2",
  ],
  [
    "drummer",
    "小鼓手",
    drum,
    "#ab354d",
    "#374f94",
    "#ffbf56",
    "#63ada8",
    "#ee8782",
  ],
  [
    "piano",
    "钢琴",
    keyboard,
    "#393044",
    "#bf4465",
    "#ffc267",
    "#8c74b8",
    "#de90b1",
  ],
  [
    "vinyl",
    "唱片",
    record,
    "#43335c",
    "#297687",
    "#ff7c75",
    "#77c6cd",
    "#c06cbf",
  ],
  [
    "phones-bun",
    "耳机兔",
    rabbit(snow, headphones),
    "#6356a4",
    "#283f68",
    "#6be1de",
    "#ff87b3",
    "#a773d8",
  ],
  [
    "guitar",
    "吉他",
    guitar,
    "#a84448",
    "#51396a",
    "#ffc055",
    "#80a1dc",
    "#ea8e69",
  ],
].map(([key, name, icon, ...colors], i) => ({
  key,
  name,
  icon,
  colors,
  index: 50 + i,
  base: colors[0],
  trim: colors[1],
  family: Math.floor(i / 5),
  detail: i % 5,
}));
