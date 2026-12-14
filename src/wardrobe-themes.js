// Each theme contributes five pieces per category. Keep these keys and cut numbers stable in saves.
const cream = "#fff4d7",
  ink = "#72576a",
  gold = "#efbd62",
  pink = "#ed918d",
  mint = "#81b7a0",
  sky = "#8ac6d6";
const path = (d, fill = "none", stroke = ink, width = 2) =>
  '<path d="' +
  d +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  width +
  '"/>';
const dot = (x, y, r, fill = ink, stroke = "none") =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="2"/>';
const place = (x, y, k, art) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") scale(" +
  k +
  ')" stroke-linejoin="round" stroke-linecap="round">' +
  art +
  "</g>";
const eyes = dot(-6, 1, 1.9) + dot(6, 1, 1.9);
const smile = eyes + path("M-3 6Q0 9 3 6");
const bear =
  dot(-11, -10, 6, gold, ink) +
  dot(11, -10, 6, gold, ink) +
  dot(0, 1, 14, "#dfad7f", ink) +
  eyes +
  dot(0, 7, 5, cream) +
  dot(0, 5, 2);
const fox =
  path("M-16 -13L-5 -9Q0 -11 5 -9L16 -13L14 5L0 15L-14 5Z", "#ee9561") +
  path("M-13 4Q-6 2 0 9Q6 2 13 4L0 14Z", cream, "none") +
  eyes +
  dot(0, 9, 2.5);
const panda =
  dot(-11, -11, 6, ink) +
  dot(11, -11, 6, ink) +
  dot(0, 1, 15, "#fff9ee", ink) +
  [-1, 1]
    .map((d) => dot(7 * d, 1, 5, ink) + dot(6 * d, 0, 1.5, "white"))
    .join("") +
  dot(0, 7, 2.5);
const kitten =
  path("M-15 0V-15L-6 -9H6L15 -15V2Q15 15 0 14Q-16 14 -15 0Z", cream) +
  path("M-18 5H-10M10 5H18M0 -8V-4") +
  eyes +
  dot(0, 5, 2, pink);
const frog =
  dot(-9, -8, 7, "#97c680", ink) +
  dot(9, -8, 7, "#97c680", ink) +
  path("M-15 -4Q-22 14 0 14Q22 14 15 -4", "#97c680") +
  dot(-8, -8, 2.5) +
  dot(8, -8, 2.5) +
  path("M-7 4Q0 10 7 4");
const duck =
  path("M-7 0A9 9 0 1 1 8 -2Q12 1 17 -4Q17 15 -3 13Q-18 11 -7 0Z", "#ffdb79") +
  path("M-9 -7L-18 -4L-9 0Z", "#f69357") +
  dot(-4, -7, 2) +
  path("M0 4Q6 9 10 2");
const ladybug =
  path("M-4 -11L-11 -17M4 -11L11 -17") +
  dot(0, -8, 7, ink) +
  dot(0, 3, 13, pink, ink) +
  path("M0 -9V16") +
  [-7, 7].map((x) => dot(x, 1, 3) + dot(x, 8, 2)).join("");
const whale =
  path(
    "M-16 4Q-16 -12 -2 -8Q7 -7 9 1Q10 -9 17 -11Q20 13 -2 13Q-15 13 -16 4Z",
    sky,
  ) +
  path("M-13 7Q-3 11 3 6M-4 -11L-9 -16M0 -11L4 -16") +
  dot(-8, 0, 2);
const crab =
  path(
    "M-8 3L-16 -2L-17 -10L-13 -7L-9 -12L-9 -3M8 3L16 -2L17 -10L13 -7L9 -12L9 -3",
    pink,
  ) +
  path("M-16 6L0 2L16 6M-14 13L0 4L14 13") +
  dot(0, 3, 10, pink, ink) +
  dot(-4, 0, 2) +
  dot(4, 0, 2);
const fish =
  path("M-17 0Q-4 -21 10 -5L17 -11V11L10 5Q-4 21 -17 0Z", "#f2a36a") +
  dot(-9, -1, 2.4) +
  path("M-3 -9Q3 0 -3 9", "none", cream, 4);
const apple =
  path("M0 -6C-22 -16 -17 17 -3 14H3C17 17 22 -16 0 -6Z", "#ea7577") +
  path("M0 -6L-2 -15M0 -9Q3 -18 12 -15Q9 -8 0 -9", mint) +
  path("M-9 0L-10 4", "none", cream, 3);
const pear =
  path("M-6 -5Q-4 -15 4 -9L10 0Q21 16 0 15Q-19 15 -11 1Z", "#d0d977") +
  path("M0 -9V-15Q-12 -18 -10 -11L0 -9", mint) +
  smile;
const melon =
  path("M-17 -6H17A17 17 0 0 1 -17 -6Z", mint) +
  path("M-13 -6H13A13 13 0 0 1 -13 -6Z", "#f47d82", cream) +
  dot(-6, -2, 1.6) +
  dot(6, -2, 1.6) +
  dot(0, 2, 1.6);
const pudding =
  path("M-14 9L-10 -8H10L14 9Q0 15 -14 9Z", "#ffd47c") +
  path("M-11 -4L-10 -8H10L11 -3Q6 -6 3 -1Q0 -7 -11 -4", "#c28862") +
  dot(0, -12, 4, pink, ink) +
  smile;
const ice =
  path("M-10 0H10L0 17Z", "#ecb26b") +
  path("M-4 4L3 10M5 4L-2 11") +
  path("M-12 3Q-17 -2 -10 -5A10 10 0 0 1 10 -5Q17 3 9 4L2 2L-4 5Z", "#ebadc3") +
  path("M-5 -9L-8 -6", "none", cream, 3);
const house =
  path("M-12 -3H12V13H-12Z", cream) +
  path("M-17 -3L0 -16L17 -3Z", pink) +
  path("M-3 13V4H3V13", sky);
const tulip =
  path("M0 -3V16M0 14Q-10 14 -13 3Q-2 3 0 14Q1 4 13 3Q10 14 0 14", mint) +
  path("M-11 -15L-4 -9L0 -16L4 -9L11 -15Q13 3 0 3Q-13 3 -11 -15Z", pink);
const mushroom =
  path("M-5 -2L-8 11Q0 17 8 11L5 -2Z", cream) +
  path("M-16 1Q-12 -18 0 -15Q13 -17 16 1Q0 6 -16 1Z", "#de7569") +
  dot(-7, -4, 3, cream) +
  dot(5, -9, 4, cream);
const planet =
  dot(0, 0, 12, "#bb9add", ink) +
  path("M-12 0Q-26 17 2 6Q25 -6 11 -6", "none", ink, 5) +
  path("M-12 0Q-26 17 2 6Q25 -6 11 -6", "none", gold, 2.5) +
  dot(12, -13, 3, gold);
const balloon =
  path("M0 5V12Q8 12 6 17") +
  dot(0, -4, 12, pink, ink) +
  path("M-3 11L0 7L3 11Z", gold) +
  path("M-7 -5L-5 -9", "none", cream, 3);
const koala =
  dot(-13, -5, 7, "#b3b2c9", ink) +
  dot(13, -5, 7, "#b3b2c9", ink) +
  dot(0, 0, 13, "#c6c5d6", ink) +
  eyes +
  path("M-3 6Q-3 -3 0 -3Q4 -3 3 6Z", ink);
const pig =
  path("M-10 0L-17 -12Q-5 -17 -4 -8M10 0L17 -12Q5 -17 4 -8", pink) +
  dot(0, 1, 14, "#f6b2ad", ink) +
  eyes +
  path("M-7 7Q-7 2 0 2Q7 2 7 7Q7 12 0 12Q-7 12 -7 7Z", pink) +
  dot(-3, 7, 1.5) +
  dot(3, 7, 1.5);
const owl =
  path("M-15 -14L0 -9L15 -14V0Q14 16 0 16Q-14 16 -15 0Z", "#bb9adb") +
  dot(-6, -1, 7, cream, ink) +
  dot(6, -1, 7, cream, ink) +
  eyes +
  path("M-3 6H3L0 10Z", gold);
const chick =
  path("M0 -9L-5 -17L3 -13L7 -16L4 -9", pink) +
  dot(0, 2, 14, "#ffe18a", ink) +
  eyes +
  path("M-5 6L0 3L5 6L0 10Z", "#f89356");
const dog =
  dot(0, 1, 14, cream, ink) +
  path(
    "M-10 -10Q-21 -16 -18 5Q-14 13 -10 -10M10 -10Q21 -16 18 5Q14 13 10 -10",
    "#c68c71",
  ) +
  eyes +
  dot(0, 6, 3);
const lion =
  Array.from({ length: 10 }, (_, i) =>
    dot(
      13 * Math.cos((i * Math.PI) / 5),
      13 * Math.sin((i * Math.PI) / 5),
      5,
      "#e69352",
    ),
  ).join("") +
  dot(0, 0, 12, gold, ink) +
  eyes +
  dot(0, 6, 3);
const penguin =
  path("M-14 4Q-14 -16 0 -16Q14 -16 14 4Q14 15 0 15Q-14 15 -14 4Z", "#677493") +
  dot(-5, 1, 6, cream) +
  dot(5, 1, 6, cream) +
  dot(0, 7, 7, cream) +
  eyes +
  path("M-4 5L0 9L4 5Z", gold);
const sheep =
  [
    [-10, 4],
    [10, 4],
    [0, 10],
    [-11, -6],
    [11, -6],
    [0, -10],
  ]
    .map(([x, y]) => dot(x, y, 7, cream, ink))
    .join("") +
  dot(0, 2, 10, "#bc8773", ink) +
  dot(-4, 1, 2, "white") +
  dot(4, 1, 2, "white") +
  path("M-2 6H2");
const kite =
  path("M0 -16L15 -6L0 11L-15 -6Z", gold) +
  path("M0 -16V11L-15 -6Z", pink) +
  path("M-15 -6H15M0 11Q2 17 10 16");
const boat =
  path("M-17 5H17L10 14H-10Z", pink) +
  path("M-2 3V-16L-14 3Z", cream) +
  path("M2 -12V3H13Z", sky);
const train =
  path("M-16 8V-5H-2V-13H12V8Z", mint) +
  path("M-12 -5V-11H-7V-5M2 -9H8V-3H2Z", gold) +
  dot(-9, 10, 5, ink) +
  dot(7, 10, 5, ink);
const car =
  path("M-17 8V-1L-11 -3L-5 -11H6L12 -3L17 -1V8Z", pink) +
  path("M-7 -3L-3 -9H5L8 -3Z", sky) +
  dot(-10, 9, 5, ink) +
  dot(10, 9, 5, ink);
const rocket =
  path("M-6 0L-15 12L0 6L15 12L6 0Z", pink) +
  path("M-6 7Q-10 -7 0 -17Q10 -7 6 7Z", cream) +
  dot(0, -3, 4, sky, ink) +
  path("M-3 10L0 17L3 10Z", gold);
const bell =
  dot(0, 11, 5, gold, ink) +
  path("M-14 9Q-10 5 -10 -3Q-10 -12 0 -12Q10 -12 10 -3Q10 5 14 9Z", gold) +
  dot(0, -13, 3, gold, ink) +
  path("M-6 0L-4 -6", "none", cream, 3);
const cherry =
  path("M-9 5Q0 0 1 -15Q9 -10 9 6M1 -13Q-13 -18 -14 -9Z", mint) +
  dot(-9, 6, 8, "#eb6b72", ink) +
  dot(9, 7, 7, "#fa8e89", ink);
const orange =
  dot(0, 2, 14, "#f6a556", ink) +
  path("M0 -11Q-8 -20 -15 -13Q-11 -8 0 -11", mint) +
  eyes +
  dot(-8, 6, 2, cream) +
  dot(8, 6, 2, cream);
const grape =
  path("M0 -9Q-14 -8 -14 -16Q-4 -18 0 -9L7 -17", mint) +
  [
    [-9, -5],
    [9, -5],
    [0, 11],
    [-5, 3],
    [5, 3],
    [0, -5],
  ]
    .map(([x, y]) => dot(x, y, 6, "#ad92ce", ink))
    .join("");
const cake =
  path("M-14 14V-2H14V14Z", gold) +
  path("M-14 3V-4H14V3L7 1L0 4L-7 1Z", cream) +
  path("M0 -4V-10") +
  dot(0, -13, 3, pink, ink) +
  path("M-12 9H12", "none", pink, 3);
const bun =
  path("M-17 5Q-16 -13 0 -13Q16 -13 17 5Q16 14 0 14Q-16 14 -17 5Z", "#e5af78") +
  path("M-6 -9L-10 -4M2 -10L-2 -5M10 -8L6 -3", "none", cream, 3) +
  eyes +
  path("M-3 7Q0 10 3 7");
const flower =
  Array.from({ length: 6 }, (_, i) =>
    dot(
      10 * Math.cos((i * Math.PI) / 3),
      10 * Math.sin((i * Math.PI) / 3),
      7,
      "#fff9e9",
      ink,
    ),
  ).join("") + dot(0, 0, 8, gold, ink);
const bunny =
  path(
    "M-11 -3C-20 -21 -8 -26 -4 -7H4C8 -26 20 -21 11 -3C23 16 -23 16 -11 -3Z",
    "#fff6e6",
    ink,
    2.3,
  ) +
  path("M-9 -7L-12 -14M9 -7L12 -14", "none", "#f49bab", 2.7) +
  eyes +
  dot(-9, 5, 2, pink) +
  dot(9, 5, 2, pink) +
  path("M-3 4Q0 8 3 4", "none", ink, 1.6);
const wingHeart =
  path(
    "M-4 -6Q-14 -13 -20 -11L-16 -2L-12 -3L-9 4L-3 3M4 -6Q14 -13 20 -11L16 -2L12 -3L9 4L3 3",
    "#443661",
    "#392f54",
  ) +
  path(
    "M0 13C-22 -4 -7 -15 0 -6C7 -15 22 -4 0 13Z",
    "#ff94ba",
    "#55326a",
    2.2,
  ) +
  path("M-6 -3L-4 -5", "none", "#fff9d6", 2.5) +
  path("M0 -20L2 -16L6 -14L2 -13L0 -9L-2 -13L-6 -14L-2 -16Z", gold, ink, 1);
// Each row pairs a garment, a different jewelry slot and matching footwear.
// Keep cuts and colors paired in this order to preserve purchases and prices.
const berry =
  path("M-13-6Q0-12 13-6Q17 1 0 16Q-17 1-13-6Z", "#f65f70") +
  path("M-12-10L-4-10L0-16L4-10H12L4-6L0-2L-4-6Z", "#85c586") +
  dot(-6, 0, 1.6, cream) +
  dot(5, 0, 1.6, cream) +
  dot(0, 7, 1.6, cream);
const shell =
  path(
    "M-7 12L-17-3Q-19-10-11-9Q-8-17 0-13Q8-17 11-9Q19-10 17-3L7 12Z",
    "#ffaabd",
  ) +
  path("M-11-8L-3 7M0-12V6M11-8L3 7", "none", cream, 2.5) +
  dot(0, 10, 5, cream, ink);
const honey =
  path("M-8-14H8L16 0L8 14H-8L-16 0Z", "#ffbe47") +
  path("M-9-5L-6-10H4", "none", cream, 3) +
  path("M-6 4Q0-13 6 4A6 6 0 1 1-6 4Z", "#ff8a4e");
const blossom =
  path(
    "M0-11C9-23 18-10 10-5C26-6 20 12 9 7C16 21-3 21 0 10C-8 23-20 10-10 4C-25 3-14-16-5-6Q-5-13 0-11Z",
    "#ffadc8",
  ) +
  dot(0, 0, 5, cream, ink) +
  dot(0, 0, 2.6, gold);
const crescent =
  path("M6-16C-24-15-19 23 8 14Q15 10 16 3C1 15-11-6 6-16Z", "#ffda70") +
  path("M9-14L12-8L18-6L12-4L9 2L6-4L0-6L6-8Z", "#ffc1de");
const roseBud =
  path(
    "M-12 5Q-21-8-10-9Q-3-20 6-13Q22-12 13 4Q11 15 0 14Q-13 14-12 5Z",
    "#f75981",
  ) +
  path(
    "M-10-8Q5-12 7-3Q7 5-2 3Q-7-3 1-4M-12 3Q5 15 13-3",
    "none",
    "#922d62",
    2.6,
  ) +
  path("M-4-10L1-10", "none", cream, 2);
const bolt =
  path("M-2-17H13L4-4H15L-7 18L-3 4H-15Z", "#ffda52") +
  path("M1-12L-4-4", "none", cream, 3);
const butterfly =
  path(
    "M0-3Q-23-26-17-3L-11 3Q-18 20-3 12L0 7L3 12Q18 20 11 3L17-3Q23-26 0-3Z",
    "#68e1d9",
  ) +
  path("M-13-6L-5 0L-9 6M13-6L5 0L9 6", "none", "#7655bd", 3) +
  dot(0, 1, 4, cream, ink);
const bunCharm = (symbol) =>
  place(-2, 1, 0.88, bunny) + place(10, 8, 0.55, symbol);
const bloom = [
  {
    key: "berry-bun",
    name: "草莓兔",
    icon: bunCharm(berry),
    detail: berry,
    colors: ["#ef6477", "#94c995", "#ff996e", "#f58899", "#fdb3bf"],
    accent: "#9fd496",
    cuts: [0, 7, 2, 1, 9],
    dress: "奶霜裙",
    hat: "果蒂帽",
    boots: "草莓靴",
  },
  {
    key: "wish-moon",
    name: "许愿星",
    icon: crescent,
    detail: crescent,
    colors: ["#50458e", "#af9dec", "#6377be", "#40396a", "#d19ce0"],
    accent: "#ffd275",
    cuts: [5, 3, 6, 8, 4],
    dress: "流星裙",
    hat: "魔法帽",
    boots: "星芒靴",
  },
  {
    key: "tide-bun",
    name: "海盐兔",
    icon: bunCharm(shell),
    detail: shell,
    colors: ["#53bfcd", "#ffb3ac", "#87d6e6", "#5589b8", "#a9ebda"],
    accent: "#ffc7b6",
    cuts: [0, 5, 9, 2, 3],
    dress: "浪花裙",
    hat: "水手帽",
    boots: "贝壳靴",
  },
  {
    key: "ruby-rose",
    name: "绯红玫瑰",
    icon: roseBud,
    detail: roseBud,
    colors: ["#a83660", "#e47a98", "#653657", "#cb536e", "#efadbd"],
    accent: "#ffd59a",
    cuts: [5, 4, 8, 7, 6],
    dress: "舞会裙",
    hat: "花冠帽",
    boots: "金边靴",
  },
  {
    key: "honey-bun",
    name: "蜂蜜兔",
    icon: bunCharm(honey),
    detail: honey,
    colors: ["#ffbc4d", "#f79653", "#f3b96c", "#eaa155", "#ffda79"],
    accent: "#a86a4c",
    cuts: [0, 2, 7, 3, 4],
    dress: "蜜糖裙",
    hat: "触角帽",
    boots: "蜂巢靴",
  },
  {
    key: "spark-band",
    name: "闪电乐队",
    icon: bolt,
    detail: bolt,
    colors: ["#424058", "#ffcd4b", "#e16c99", "#ce5677", "#705398"],
    accent: "#ffce46",
    cuts: [5, 1, 2, 7, 9],
    dress: "摇滚裙",
    hat: "闪电帽",
    boots: "铆钉靴",
  },
  {
    key: "petal-bun",
    name: "樱花兔",
    icon: bunCharm(blossom),
    detail: blossom,
    colors: ["#ffadcb", "#9bd9c4", "#bb6498", "#bea4e0", "#ffcfcd"],
    accent: "#91d4bd",
    cuts: [0, 6, 4, 9, 7],
    dress: "落樱裙",
    hat: "花簪帽",
    boots: "花瓣靴",
  },
  {
    key: "polar-moth",
    name: "极光蝶",
    icon: butterfly,
    detail: butterfly,
    colors: ["#246781", "#6dd9cb", "#8b76cc", "#435c96", "#87bded"],
    accent: "#81f1d9",
    cuts: [5, 9, 3, 6, 4],
    dress: "蝶翼裙",
    hat: "蝶冠帽",
    boots: "蝶羽靴",
  },
];
export const themes = [
  ["bear", "小熊", bear, "#e5ad74", "#89b5b1"],
  ["fox", "赤狐", fox, "#efab87", "#91bb9a"],
  ["panda", "熊猫", panda, "#98c7ae", "#e5aa9d"],
  ["cat", "奶猫", kitten, "#daa2bb", "#91a5d2"],
  ["frog", "青蛙", frog, "#a9c77e", "#f4b279"],
  ["duck", "小鸭", duck, "#8fc7de", "#f6cb72"],
  ["ladybug", "瓢虫", ladybug, "#e88c86", "#a9cf9e"],
  ["whale", "鲸鱼", whale, "#8faed3", "#75c0bc"],
  ["crab", "螃蟹", crab, "#f3a289", "#8dc9d2"],
  ["fish", "金鱼", fish, "#8acdc7", "#f5bd7d"],
  ["apple", "苹果", apple, "#ec939b", "#b1c985"],
  ["pear", "香梨", pear, "#c6d583", "#8ebbbc"],
  ["melon", "西瓜", melon, "#e79098", "#77bca2"],
  ["pudding", "布丁", pudding, "#efc875", "#e99c9c"],
  ["ice", "甜筒", ice, "#e8afce", "#91c7dc"],
  ["house", "木屋", house, "#d8a87d", "#8bb6bf"],
  ["tulip", "郁金香", tulip, "#e996b8", "#97c3aa"],
  ["mushroom", "蘑菇", mushroom, "#d98883", "#c9acd2"],
  ["planet", "行星", planet, "#a499d8", "#8cbad4"],
  ["balloon", "气球", balloon, "#ec99b3", "#edbd71"],
  ["koala", "考拉", koala, "#c2b4d2", "#96beaf"],
  ["pig", "小猪", pig, "#efacb4", "#a7accf"],
  ["owl", "猫头鹰", owl, "#aca3d8", "#f1b176"],
  ["chick", "小鸡", chick, "#eec370", "#f49d90"],
  ["pup", "小狗", dog, "#d6a685", "#81b1c4"],
  ["lion", "狮子", lion, "#edaf73", "#ad91c3"],
  ["penguin", "企鹅", penguin, "#859bc7", "#9bcac6"],
  ["sheep", "绵羊", sheep, "#d9bb9c", "#d89cb4"],
  ["kite", "风筝", kite, "#e2a2a7", "#78b2cb"],
  ["boat", "帆船", boat, "#82b4d7", "#e18c7a"],
  ["train", "火车", train, "#8ebca6", "#efac6f"],
  ["car", "汽车", car, "#e48780", "#76b9b5"],
  ["rocket", "火箭", rocket, "#818ac6", "#f8ad95"],
  ["bell", "铃铛", bell, "#e4bc6b", "#d7888c"],
  ["cherries", "樱桃", cherry, "#e18396", "#a2be91"],
  ["orange", "橘子", orange, "#ffbb78", "#99c4b0"],
  ["grape", "葡萄", grape, "#b09aca", "#acc377"],
  ["cake", "蛋糕", cake, "#e5a9bd", "#eac679"],
  ["bun", "面包", bun, "#dba779", "#90bdb7"],
  ["daisy", "小白花", flower, "#8abfac", "#ebbc76"],
  ["milk-bun", "雪绒兔", bunny, "#f393ac", "#8dcecb"],
  ["plum-wings", "夜莓翼", wingHeart, "#51416e", "#c598ec"],
  ...bloom.map(({ key, name, icon, colors, accent }) => [
    key,
    name,
    icon,
    colors[0],
    accent,
  ]),
].map(([key, name, icon, base, trim], index) => ({
  bloom: bloom.find((row) => row.key === key),
  index,
  key,
  name,
  icon,
  base,
  trim,
}));
export function motifIcon(theme) {
  return (
    '<svg viewBox="-21 -21 42 42" aria-hidden="true">' +
    place(0, 0, 1, theme.icon) +
    "</svg>"
  );
}
const styles = {
  clothes: [
    "百褶裙",
    "棒球衫",
    "背带裤",
    "小斗篷",
    "花瓣裙",
    "水手裙",
    "睡袍",
    "背带裙",
    "双排扣外套",
    "泡泡裙",
  ],
  jewelry: ["帽", "耳夹", "项链", "胸针", "手环"],
  shoes: [
    "卷边靴",
    "搭扣鞋",
    "跑鞋",
    "软拖鞋",
    "绑带舞鞋",
    "雨靴",
    "蝴蝶结鞋",
    "高帮鞋",
    "绒拖鞋",
    "凉鞋",
  ],
};
const hatNames = [
  "贝雷帽",
  "遮阳帽",
  "绒球帽",
  "礼帽",
  "渔夫帽",
  "鸭舌帽",
  "睡帽",
  "草帽",
  "厨师帽",
  "尖尖帽",
];
const slots = ["head", "ear", "neck", "chest", "wrist"];
// These two themes are displayed first but retain chapter numbers 40 and 41.
// Old cut numbers determine saved IDs; never renumber the original collections.
const frontCollections = {
  "milk-bun": {
    colors: ["#f393ac", "#8dcecb", "#ffcd83", "#b8a2e6", "#ffb7c5"],
    clothes: ["绒花裙", "棒球衫", "背带裤", "云朵斗篷", "花瓣裙"],
    jewelry: ["奶油帽", "耳夹", "珍珠链", "丝带胸针", "绒球手环"],
    shoes: ["绒靴", "搭扣鞋", "跑鞋", "棉拖鞋", "舞鞋"],
  },
  "plum-wings": {
    colors: ["#51416e", "#c598ec", "#e897ba", "#413556", "#9773d0"],
    clothes: ["星夜裙", "睡袍", "背带裙", "小礼服", "蓬蓬裙"],
    jewelry: ["星月帽", "耳夹", "心锁链", "胸针", "手环"],
    shoes: ["星雨靴", "缎带鞋", "高帮鞋", "绒鞋", "凉鞋"],
  },
};
export function collection(category) {
  return themes.flatMap((theme, i) =>
    slots.map((slot, j) => {
      const b = theme.bloom;
      const cut = category === "jewelry" ? j : (b?.cuts[j] ?? j + (i % 2) * 5);
      const feature = frontCollections[theme.key];
      const colors = b?.colors ??
        feature?.colors ?? [
          theme.base,
          theme.trim,
          "#f6dfbc",
          theme.base,
          theme.trim,
        ];
      const trim = b
        ? [b.accent, b.colors[0], cream, b.accent, b.colors[3]][j]
        : feature
          ? (theme.key === "milk-bun"
              ? [cream, cream, "#fa92a7", cream, "#91d4b4"]
              : ["#f99fcb", "#513766", "#48345f", "#ed9bca", "#473667"])[j]
          : [theme.trim, cream, theme.base, cream, theme.base][j];
      return {
        chapter: theme.index,
        featured: !!feature || !!b,
        id: category + "-" + theme.key + "-" + cut,
        category,
        theme,
        cut,
        slot: category === "jewelry" ? slot : category,
        name:
          theme.name +
          ((b && j === 0
            ? { clothes: b.dress, shoes: b.boots, jewelry: b.hat }[category]
            : undefined) ??
            feature?.[category][j] ??
            (category === "jewelry" && !cut
              ? hatNames[i % hatNames.length]
              : styles[category][cut])),
        color: colors[j],
        trim,
        price:
          category === "jewelry"
            ? j % 2
              ? 2
              : 3
            : (category === "clothes" ? 4 : 3) + (j === 0 || j === 4 ? 1 : 0),
      };
    }),
  );
}
// Folded ribbon, with a lit upper edge and a crease on either side.
function ribbon(x, y, k, c) {
  return place(
    x,
    y,
    k,
    path(
      "M-6 0Q-10 9-20 16L-9 14L-6 21L1 3L7 21L10 14L20 16L7 0Z",
      c,
      ink,
      1.6,
    ) +
      path(
        "M0 0C-30-24-29-8-23 6Q-21 15 0 3Q21 15 23 6C29-8 30-24 0 0Z",
        c,
        ink,
        1.6,
      ) +
      path("M-21-8Q-17-9-8-3M21-8Q17-9 8-3", "none", "#fff4d6", 2) +
      path("M-17 3L-3 0M17 3L3 0", "none", "#9c587b", 1.7) +
      dot(0, 1, 5, gold, ink) +
      dot(-1, 0, 2, "#fffdf4"),
  );
}
function bloomHat(t, c, a) {
  const jewel = place(130, 80, 0.82, t.detail);
  const band = path("M88 84Q130 76 172 84L170 97Q130 89 90 97Z", a);
  const dome = path("M87 88Q90 53 130 53Q170 53 173 88Z", c);
  switch (t.key) {
    case "berry-bun":
      return (
        dome +
        path(
          "M130 55Q95 40 100 62Q115 58 126 60Q131 79 136 59L161 64Q157 43 130 55Z",
          a,
        ) +
        [101, 112, 148, 159].map((x) => dot(x, 72, 2.4, cream)).join("") +
        band +
        ribbon(130, 87, 0.63, cream)
      );
    case "wish-moon":
      return (
        path("M88 85Q116 68 128 28L170 45L142 48L169 87Z", c) +
        path("M101 75L160 68L167 84H95Z", a) +
        path("M68 96Q121 69 193 92Q178 105 68 96Z", c) +
        path(
          "M164 37L167 45L175 48L167 51L164 60L161 51L153 48L161 45Z",
          gold,
        ) +
        place(130, 65, 0.86, crescent)
      );
    case "tide-bun":
      return (
        path("M90 88Q60 54 112 57Q131 42 149 56Q197 55 170 88Z", cream) +
        path("M90 79Q130 70 170 79V94Q130 85 90 94Z", c) +
        ribbon(166, 87, 0.59, a) +
        jewel
      );
    case "ruby-rose":
      return (
        path("M92 90L79 55L111 71L130 37L149 71L181 55L168 90Z", a) +
        path("M89 78L111 84L130 56L149 84L171 78L167 95Q130 88 93 95Z", c) +
        [80, 130, 180]
          .map((x) => dot(x, x === 130 ? 37 : 55, 5, cream, ink))
          .join("") +
        jewel
      );
    case "honey-bun":
      return (
        path("M117 62L99 40M143 62L161 40", "none", ink, 5) +
        dot(99, 40, 8, c, ink) +
        dot(161, 40, 8, c, ink) +
        dome +
        band +
        place(130, 77, 0.8, t.icon)
      );
    case "spark-band":
      return (
        dome +
        path("M89 82L170 78Q201 85 192 98Q141 88 89 97Z", a) +
        path("M98 69L103 65M108 61L113 57", "none", cream, 4) +
        place(137, 75, 1.04, bolt)
      );
    case "petal-bun":
      return (
        path("M85 97Q130 28 175 97Q128 85 85 97Z", a) +
        ribbon(130, 77, 1.3, c) +
        [92, 166, 130]
          .map((x, i) =>
            place(x, i === 2 ? 75 : 89, i === 2 ? 1.03 : 0.64, blossom),
          )
          .join("")
      );
    case "polar-moth":
      return (
        path(
          "M130 91Q67 95 77 49Q110 58 130 77Q150 58 183 49Q193 95 130 91Z",
          c,
        ) +
        path("M86 61L104 79L82 74M174 61L156 79L178 74", "none", a, 4) +
        place(130, 76, 1.45, butterfly)
      );
  }
}
function bloomSkirt(t, c, a) {
  const edge = (d, color = a, w = 4) => path(d, "none", color, w);
  const pair = (art) =>
    art + '<g transform="translate(260 0) scale(-1 1)">' + art + "</g>";
  const swags = pair(
    path("M88 216Q111 232 130 221Q106 258 55 243Q69 224 88 216Z", a),
  );
  const wave =
    "M53 242Q70 257 89 244Q104 264 130 249Q156 264 171 244Q190 257 207 242";
  switch (t.key) {
    case "berry-bun":
      return (
        path(wave + "Q187 216 130 219Q73 216 53 242Z", cream) +
        pair(
          path("M66 237Q94 214 117 225Q91 248 66 237Z", a) +
            dot(94, 234, 3.5, cream),
        )
      );
    case "wish-moon":
      return (
        pair(
          path("M89 216Q73 228 45 233L83 238L78 254L117 224Z", "#8572ca") +
            edge("M56 233L89 236L83 248", a, 2) +
            dot(95, 234, 3.5, cream),
        ) + edge("M104 248Q130 259 156 248", gold, 2)
      );
    case "tide-bun":
      return (
        path(wave + "Q183 221 161 238Q139 220 115 236Q93 215 53 242Z", cream) +
        pair(
          path(
            "M56 240Q80 213 105 235Q87 226 89 244Q72 254 56 240Z",
            "#78dfe2",
          ) + dot(81, 235, 3, cream),
        )
      );
    case "ruby-rose":
      return (
        swags +
        pair(
          path("M88 216Q104 222 125 222Q98 248 60 237Z", c) +
            dot(93, 233, 3.5, cream),
        ) +
        edge("M85 248Q130 262 175 248", cream, 2)
      );
    case "honey-bun":
      return (
        edge("M67 235Q130 262 193 235", a, 8) +
        edge("M73 226Q130 248 187 226", cream, 4) +
        pair(dot(92, 236, 3.5, cream))
      );
    case "spark-band":
      return (
        pair(
          path("M90 213L43 246L85 241L81 255L119 222Z", c) +
            path("M90 219L57 240L93 231L88 245L113 224Z", a) +
            dot(100, 241, 3, cream),
        ) + edge("M107 251L130 255L153 251", a)
      );
    case "petal-bun":
      return pair(
        path("M89 219Q61 222 47 245Q66 256 87 242Q77 253 101 258L124 223Z", a) +
          path("M90 215Q70 224 62 241Q97 246 119 222Z", cream) +
          place(93, 235, 0.58, blossom),
      );
    case "polar-moth":
      return pair(
        path(
          "M112 222Q78 196 41 211Q42 236 72 239Q51 262 100 255L121 225Z",
          "#9073ca",
        ) +
          path(
            "M108 226Q82 209 52 216Q64 237 108 226M108 231Q79 232 78 249Q95 248 108 231Z",
            a,
          ) +
          dot(64, 221, 3, cream),
      );
  }
}
function hat({ theme: t, color: c, trim: a }) {
  if (t.bloom) return bloomHat(t.bloom, c, a);
  if (t.key === "milk-bun")
    return (
      path(
        "M88 92Q77 79 91 71Q85 58 103 56Q108 42 126 50Q142 38 153 55Q175 52 171 71Q187 84 170 94Z",
        cream,
      ) +
      path("M86 86Q130 76 174 86L171 99Q130 91 89 99Z", c) +
      place(124, 72, 0.98, t.icon) +
      ribbon(165, 88, 0.7, c)
    );
  if (t.key === "plum-wings")
    return (
      path("M90 90L85 49Q114 40 145 54L148 90Z", c) +
      path("M90 69Q116 65 148 77V89L90 83Z", a) +
      path("M72 90Q100 74 166 89Q187 95 158 98Q96 92 72 90Z", c) +
      path("M103 49A10 10 0 1 0 114 63A12 12 0 0 1 103 49Z", gold, "none") +
      ribbon(149, 81, 0.79, a) +
      place(113, 78, 0.66, t.icon)
    );
  const edge = (d) => path(d, "none", ink, 8) + path(d, "none", a, 4);
  const silhouettes = [
    () =>
      path("M90 97C60 64 160 50 170 84Q175 102 155 102Z", c) +
      path("M116 65L113 57", "none", ink, 5) +
      edge("M92 96L161 101"),
    () =>
      path("M93 93Q98 41 155 73L166 93Z", c) +
      path("M65 96Q96 79 167 88Q213 95 188 102Q135 107 72 101Z", a),
    () =>
      path("M90 98Q87 61 129 53Q170 58 170 98Z", c) +
      dot(130, 50, 10, a, ink) +
      path("M87 87H173V101H87Z", a) +
      path("M106 80L110 66M150 66L154 80"),
    () =>
      path("M98 94L92 52H168L162 94Z", c) +
      path("M97 80H163V91H97Z", a) +
      edge("M76 93Q127 104 184 93"),
    () =>
      path("M96 82L106 56Q130 49 154 56L164 82Z", c) +
      path("M96 81L78 100Q127 108 182 100L164 81Z", a),
    () =>
      path("M83 94Q85 59 125 58Q166 56 169 94Z", c) +
      path("M108 59Q135 67 132 93") +
      dot(123, 57, 5, a, ink) +
      path("M119 91Q161 86 193 97Q163 114 119 91Z", a),
    () =>
      path("M89 94Q106 28 168 64L189 81Q153 65 165 94Z", c) +
      dot(187, 81, 9, cream, ink) +
      edge("M90 95H166"),
    () =>
      path("M93 87Q88 48 129 56Q169 51 167 87Z", "#f3d693") +
      path("M94 76H166V88H94Z", a) +
      path(
        "M64 96Q65 85 130 86Q196 85 196 96Q192 105 130 100Q64 105 64 96Z",
        "#f8d99d",
      ),
    () =>
      path(
        "M96 90Q64 78 86 59Q84 38 110 46Q133 23 150 45Q178 37 176 60Q194 84 164 90Z",
        cream,
      ) + path("M95 81H165V100H95Z", c),
    () =>
      path("M92 94L130 32L168 94Z", c) +
      dot(130, 33, 7, a, ink) +
      edge("M89 96H171") +
      path("M112 62L154 74", "none", a, 5),
  ];
  return (
    silhouettes[t.index % silhouettes.length]() +
    ribbon(153, 82, 0.64, a) +
    '<g class="hat-emblem">' +
    place(116, 77, 0.52, t.icon) +
    "</g>"
  );
}
// Matching faceted settings keep necklaces and cuffs distinct at small sizes.
function setting(t, x, y, k) {
  const shape = {
    "berry-bun": "M0 9C-18-5-5-13 0-6C5-13 18-5 0 9Z",
    "wish-moon": "M0-11L3-3L10 0L3 3L0 11L-3 3L-10 0L-3-3Z",
    "tide-bun": "M0-11Q-16 7 0 10Q16 7 0-11Z",
    "ruby-rose": "M0-10L8-4L6 6L0 10L-6 6L-8-4Z",
    "honey-bun": "M-9 0L-5-8H5L9 0L5 8H-5Z",
    "spark-band": "M-9-6L0-2L9-6V2L0 9L-9 2Z",
    "petal-bun": "M0-5Q10-14 7-3Q16 6 5 5Q0 16-5 5Q-16 6-7-3Q-10-14 0-5Z",
    "polar-moth": "M-10-8L0-3L10-8L7 0L10 8L0 4L-10 8L-7 0Z",
  }[t.key];
  return place(
    x,
    y,
    k,
    path(shape, t.base, cream, 1.7) + dot(-2, -2, 1.9, cream),
  );
}
function jewel(o) {
  const { slot, color: c, trim: a, theme: t } = o;
  const charm = (x, y, k) => place(x, y, k, t.bloom?.detail ?? t.icon);
  switch (slot) {
    case "head":
      return hat(o);
    case "ear":
      return (
        ribbon(78, 41, 0.76, c) +
        path("M61 43L94 38", "none", ink, 8) +
        path("M61 43L94 38", "none", a, 6) +
        charm(78, 41, t.bloom ? 0.94 : 0.66)
      );
    case "neck":
      return (
        path("M97 196Q130 224 163 196", "none", "#b77e55", 3) +
        [101, 108, 116, 123, 137, 144, 152, 159]
          .map((x) => dot(x, 210 - (x - 130) ** 2 / 76, 3, cream, "#bc8565"))
          .join("") +
        dot(130, 212, 9, gold, ink) +
        dot(130, 212, 7, c) +
        (t.bloom ? setting(t, 130, 212, 0.83) : charm(130, 212, 0.42))
      );
    case "chest":
      return (
        path("M150 220L145 231L152 228L157 232L160 220", a) +
        dot(154, 215, 10, gold, ink) +
        dot(154, 215, 8, cream) +
        charm(154, 215, 0.46)
      );
    case "wrist":
      return (
        path("M67 218Q78 229 94 220", "none", ink, 11) +
        path("M67 218Q78 229 94 220", "none", c, 7) +
        dot(68, 217, 4, cream, ink) +
        dot(91, 219, 4, cream, ink) +
        (t.bloom ? "" : dot(79, 222, 11, gold, ink)) +
        (t.bloom
          ? ribbon(79, 221, 0.65, t.bloom.accent) + setting(t, 79, 221, 0.8)
          : charm(79, 222, 0.55))
      );
  }
}
function garment({ theme: t, cut, color: c, trim: a }) {
  const band = (d, w = 5) => path(d, "none", a, w);
  // Leave a band under the chin for a necklace and the right shoulder for a pin.
  const mark = (x, y, k) =>
    place(Math.min(x, 132), Math.max(y, 233), Math.min(k, 0.73), t.icon);
  const hem = path(
    "M54 241Q65 260 82 251Q92 268 109 257Q130 273 151 257Q168 268 178 251Q195 260 206 241Q130 204 54 241Z",
    cream,
    ink,
    1.65,
  );
  const sash = path(
    "M88 213Q130 225 172 213L175 221Q130 233 85 221Z",
    a,
    ink,
    1.6,
  );
  const stitch = path("M65 242Q130 261 195 242", "none", cream, 2.5);
  const top = "M82 196Q90 188 104 194Q130 210 156 194Q170 188 178 196";
  const collar = path(
    "M95 194Q112 199 130 200Q148 199 165 194C164 211 141 218 130 203C119 218 96 211 95 194Z",
    cream,
    ink,
    1.4,
  );
  const pearls = [105, 117, 130, 143, 155]
    .map((x, i) => dot(x, [216, 218, 219, 218, 216][i], 2, cream))
    .join("");
  const bib = path("M102 194V216H158V194H148V208H112V194Z", a);
  const buttons = [110, 151].map((x) => dot(x, 211, 4, gold, ink)).join("");
  const flared = path(
    top + "L171 218Q193 225 207 243Q130 267 53 243Q67 225 89 218Z",
    c,
  );
  const folds =
    '<g stroke="none" opacity=".23"><path fill="#78465a" d="M102 220L83 250L96 252ZM119 223L108 256L118 257ZM141 223L142 257L152 256ZM158 220L164 252L177 250Z"/><path fill="#fff" d="M108 222L98 252L105 253ZM131 224L124 255H136ZM152 222L155 253L162 252Z"/></g>';
  const shirt = path(top + "Q184 222 183 245Q130 263 77 245Q76 222 82 196Z", c);
  if (t.bloom && cut === t.bloom.cuts[0])
    return (
      hem +
      flared +
      folds +
      bloomSkirt(t.bloom, c, a) +
      collar +
      sash +
      ribbon(130, 220, 0.58, a) +
      place(130, 239, 0.88, t.icon)
    );
  if (t.key === "milk-bun" && cut === 0)
    return (
      hem +
      flared +
      folds +
      path(
        "M86 216Q99 232 130 225Q160 232 174 216Q189 228 206 242Q177 253 159 234Q130 263 101 234Q83 253 54 242Z",
        "#ffdfdf",
        ink,
        1.5,
      ) +
      path("M91 214Q132 229 169 214", "none", cream, 6) +
      collar +
      ribbon(130, 219, 0.67, c) +
      place(130, 239, 0.73, t.icon) +
      dot(88, 237, 4, cream) +
      dot(172, 237, 4, cream)
    );
  if (t.key === "plum-wings" && cut === 5)
    return (
      hem +
      flared +
      path(
        "M87 215Q65 217 42 240Q68 234 80 249Q85 239 97 244L111 220ZM173 215Q195 217 218 240Q192 234 180 249Q175 239 163 244L149 220Z",
        c,
      ) +
      path(
        "M86 221Q130 227 174 221L185 244Q157 235 130 256Q103 235 75 244Z",
        "#aa83e0",
      ) +
      path(
        "M99 194Q130 221 161 194L163 202Q151 216 130 221Q109 216 97 202Z",
        a,
      ) +
      path("M84 221Q130 232 176 221", "none", gold, 3) +
      ribbon(130, 221, 0.61, a) +
      place(130, 238, 0.77, t.icon) +
      [67, 99, 161, 193]
        .map((x) =>
          path(`M${x} 229l2 5 4 1-4 1-2 5-2-5-4-1 4-1Z`, cream, "none"),
        )
        .join("")
    );
  switch (cut) {
    case 0:
      return (
        hem +
        flared +
        folds +
        collar +
        band("M88 215Q128 224 172 215", 7) +
        pearls +
        stitch +
        path("M91 226L76 242M169 226L184 242", "none", a, 3) +
        mark(130, 235, 0.78)
      );
    case 1:
      return (
        shirt +
        path("M94 194Q130 222 166 194", "none", cream, 9) +
        path("M97 227L108 232M163 227L152 232", "none", cream, 4) +
        band("M79 239Q130 256 181 239") +
        band("M98 195Q130 225 162 195") +
        path("M116 199L119 245") +
        dot(111, 214, 3, cream) +
        dot(112, 226, 3, cream) +
        mark(142, 223, 1.06)
      );
    case 2:
      return (
        path(
          "M82 210Q130 216 178 210Q195 231 181 249L137 255L130 247L123 255L79 249Q65 231 82 210Z",
          c,
        ) +
        bib +
        buttons +
        band("M80 242L118 248M142 248L180 242", 6) +
        path("M109 219H151V235Q130 255 109 235Z", a) +
        mark(130, 230, 0.8)
      );
    case 3:
      return (
        path(
          top +
            "Q189 216 217 229Q195 248 161 240L130 226L99 240Q65 248 43 229Q71 216 82 196Z",
          c,
        ) +
        collar +
        band("M53 229Q76 241 100 234L130 221L160 234Q184 241 207 229") +
        ribbon(130, 209, 0.55, a) +
        place(130, 225, 0.48, t.icon)
      );
    case 4:
      return (
        hem +
        flared +
        path(
          "M89 218Q130 229 171 218Q194 225 207 243Q182 247 169 237Q166 257 147 239Q130 270 113 239Q94 257 91 237Q78 247 53 243Q66 225 89 218Z",
          a,
          ink,
          1.65,
        ) +
        collar +
        pearls +
        mark(130, 231, 0.78)
      );
    case 5:
      return (
        hem +
        flared +
        path("M92 192L130 222L168 192L171 204L130 235L89 204Z", a) +
        band("M63 240Q130 261 197 240", 4) +
        ribbon(130, 213, 0.54, cream) +
        mark(130, 229, 0.98)
      );
    case 6:
      return (
        path(top + "L184 249Q130 267 76 249Z", c) +
        band("M103 195L158 254M157 195L129 224M86 224H174", 8) +
        ribbon(155, 224, 0.5, t.base) +
        mark(108, 231, 0.83)
      );
    case 7:
      return (
        hem +
        path("M84 210H176Q185 228 205 242Q130 268 55 242Q75 228 84 210Z", c) +
        sash +
        bib +
        buttons +
        stitch +
        mark(130, 233, 1.1)
      );
    case 8:
      return (
        shirt +
        band("M81 241Q130 256 179 241", 4) +
        path("M97 193L115 223L130 201L145 223L163 194Q130 209 97 193Z", a) +
        [110, 151]
          .map((x) => dot(x, 229, 3, gold, ink) + dot(x, 240, 3, gold, ink))
          .join("") +
        mark(130, 231, 0.79)
      );
    case 9:
      return (
        path(
          top +
            "L166 218C213 215 216 255 175 250Q160 266 130 254Q100 266 85 250C44 255 47 215 94 218Z",
          c,
        ) +
        collar +
        band("M96 216Q130 223 164 216") +
        pearls +
        path(
          "M100 221Q80 232 90 251M160 221Q180 232 170 251",
          "none",
          ink,
          1.6,
        ) +
        path(
          "M71 235Q73 227 83 226M172 228Q182 230 183 237",
          "none",
          cream,
          3,
        ) +
        ribbon(160, 222, 0.5, t.base) +
        mark(130, 239, 0.95)
      );
  }
}
function footwear({ theme: t, color: c, trim: a, cut }) {
  const stripe = (d, w = 4) => path(d, "none", a, w);
  const low = path(
    "M-24 -8Q-20 -17 -13 -12Q-8 -5 6 -11C19 -15 32 -2 27 9Q12 15 -23 10Q-29 6 -24 -8Z",
    c,
  );
  const sole = path(
    "M-23 8Q2 12 27 7Q29 14 18 15H-17Q-24 15 -23 8Z",
    cream,
    ink,
    1.6,
  );
  const glint = path("M17 -6Q21 -5 23 -2", "none", "#fff9e7", 2.2);
  const boot = path(
    "M-21 -23Q-3 -19 16 -23L15 -11Q33 -6 27 10H-24Q-28 3 -21 -8Z",
    c,
  );
  const lace = path("M-16 -13L2 -9M-17 -7L0 -3", "none", cream, 3);
  let shoe;
  switch (cut) {
    case 0:
      shoe = boot + path("M-23 -24Q-4 -20 19 -24V-17Q-5 -13 -23 -17Z", a);
      break;
    case 1:
      shoe = low + path("M-16 -11L-7 3L8 -10L1 -13L-5 -7L-9 -14Z", a);
      break;
    case 2:
      shoe = low + stripe("M-21 -4L-11 6L24 4") + lace;
      break;
    case 3:
      shoe =
        path("M-24 0Q-13 -18 8 -15Q30 -13 28 7Q24 15 -18 12Q-28 10 -24 0Z", c) +
        stripe("M-13 -6Q-5 -1 -8 8", 6);
      break;
    case 4:
      shoe =
        low +
        stripe("M-16 -25L9 -8M-13 -9L7 -25") +
        path("M-17 -26Q-3 -22 9 -26", "none", ink, 2);
      break;
    case 5:
      shoe = boot + stripe("M-15 -19H14M-19 6H25");
      break;
    case 6:
      shoe = low + path("M-4 -9Q-30 -28 -20 -5L-4 -8Q7 4 8 -18Z", a);
      break;
    case 7:
      shoe =
        path("M-20 -22L9 -17L17 -8Q32 -3 27 11H-21Z", c) +
        lace +
        stripe("M-18 -19L6 -15");
      break;
    case 8:
      shoe =
        low +
        path(
          "M-22 -8Q-27 -20 -13 -16Q-7 -24 1 -16Q16 -21 18 -9Q-2 -4 -22 -8Z",
          cream,
        );
      break;
    case 9:
      shoe =
        path("M-25 1Q0 8 26 0L25 12H-22Z", c) +
        path("M-16 7L-11 -13L-4 -11L-7 7M7 6L12 -9L21 -7L16 7Z", a);
      break;
  }
  if (t.key === "milk-bun" && cut === 0)
    shoe =
      boot +
      path(
        "M-20 -13Q-30 -23 -16 -22Q-8 -27 -1 -22Q6 -26 12 -21Q25 -22 18 -13Q10 -10 2 -13Q-10 -9 -20 -13Z",
        cream,
      );
  if (t.key === "plum-wings" && cut === 5)
    shoe =
      boot +
      path("M-17 -10L-32 -15L-30 -6L-25 -8L-24 -2L-15 -3Z", "#b68ae0") +
      stripe("M-19 -22Q0 -17 14 -22", 4);
  const shortBoot = t.bloom && cut === t.bloom.cuts[0];
  if (shortBoot) {
    const cuff = {
      "berry-bun": "M-23-24Q-15-14-5-22Q5-14 18-24L17-12H-22Z",
      "wish-moon": "M-22-25L-8-18L0-26L10-18L17-24V-13H-22Z",
      "tide-bun": "M-22-21Q-13-30-2-21Q7-12 18-23V-14H-22Z",
      "ruby-rose": "M-23-25Q-2-17 18-25V-18Q-2-11-23-18Z",
      "honey-bun": "M-24-23H19V-17H-24Z",
      "spark-band": "M-23-22L18-26V-18L-23-13Z",
      "petal-bun": "M-23-23Q-20-9-8-19Q-1-6 6-18Q18-10 18-24Z",
      "polar-moth": "M-19-9L-31-24L-15-19L-9-27L-5-15L15-23V-14Z",
    }[t.key];
    shoe =
      '<g transform="translate(0 3) scale(1 .76)">' +
      boot +
      path(cuff, a) +
      "</g>";
  }
  const [x, y] = [0, 5].includes(cut)
    ? [0, shortBoot ? -5 : -11]
    : cut === 7
      ? [11, 0]
      : [13, -1];
  return [85, 171]
    .map(
      (cx, i) =>
        '<g transform="translate(' +
        cx +
        " 262) scale(" +
        (i ? 1 : -1) +
        ' 1)">' +
        shoe +
        sole +
        (cut === 9 ? "" : glint) +
        (i === 0
          ? ribbon(3, [0, 5].includes(cut) && !shortBoot ? -8 : -4, 0.38, a)
          : place(
              x,
              y,
              [0, 5].includes(cut) ? 0.52 : 0.45,
              t.bloom?.detail ?? t.icon,
            )) +
        "</g>",
    )
    .join("");
}
export function themedArt(item) {
  return item.category === "clothes"
    ? garment(item)
    : item.category === "shoes"
      ? footwear(item)
      : jewel(item);
}
