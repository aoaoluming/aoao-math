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
].map(([key, name, icon, base, trim], index) => ({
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
export function collection(category) {
  return themes.flatMap((theme, i) =>
    slots.map((slot, j) => {
      const cut = category === "jewelry" ? j : j + (i % 2) * 5;
      const colors = [
        theme.base,
        theme.trim,
        "#f6dfbc",
        theme.base,
        theme.trim,
      ];
      const trim = [theme.trim, cream, theme.base, cream, theme.base][j];
      return {
        chapter: theme.index,
        id: category + "-" + theme.key + "-" + cut,
        category,
        theme,
        cut,
        slot: category === "jewelry" ? slot : category,
        name:
          theme.name +
          (category === "jewelry" && !cut
            ? hatNames[i % hatNames.length]
            : styles[category][cut]),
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
function hat({ theme: t, color: c, trim: a }) {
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
    dot(130, 74, 14, cream) +
    place(130, 74, 0.71, t.icon)
  );
}
function jewel(o) {
  const { slot, color: c, trim: a, theme: t } = o;
  const charm = (x, y, k) => place(x, y, k, t.icon);
  switch (slot) {
    case "head":
      return hat(o);
    case "ear":
      return (
        path("M61 43L94 38", "none", ink, 10) +
        path("M61 43L94 38", "none", a, 6) +
        charm(78, 41, 0.84)
      );
    case "neck":
      return (
        path("M97 196Q130 224 163 196", "none", "#b77e55", 3) +
        [101, 108, 116, 123, 137, 144, 152, 159]
          .map((x) => dot(x, 210 - (x - 130) ** 2 / 76, 3, cream, "#bc8565"))
          .join("") +
        dot(130, 212, 9, gold, ink) +
        dot(130, 212, 7, c) +
        charm(130, 212, 0.42)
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
        dot(79, 222, 12, gold, ink) +
        charm(79, 222, 0.55)
      );
  }
}
function garment({ theme: t, cut, color: c, trim: a }) {
  const band = (d, w = 5) => path(d, "none", a, w);
  // Leave a band under the chin for a necklace and the right shoulder for a pin.
  const mark = (x, y, k) =>
    place(Math.min(x, 132), Math.max(y, 233), Math.min(k, 0.73), t.icon);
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
    top +
      "L171 218Q183 233 193 248Q179 258 165 255Q149 264 130 259Q111 264 95 255Q81 258 67 248Q77 233 89 218Z",
    c,
  );
  const folds =
    '<g stroke="none" opacity=".23"><path fill="#78465a" d="M102 220L83 250L96 252ZM119 223L108 256L118 257ZM141 223L142 257L152 256ZM158 220L164 252L177 250Z"/><path fill="#fff" d="M108 222L98 252L105 253ZM131 224L124 255H136ZM152 222L155 253L162 252Z"/></g>';
  const shirt = path(top + "Q184 222 183 245Q130 263 77 245Q76 222 82 196Z", c);
  switch (cut) {
    case 0:
      return (
        flared +
        folds +
        collar +
        band("M88 215Q128 224 172 215", 7) +
        pearls +
        band("M75 245Q130 264 185 245", 3) +
        mark(130, 235, 0.78)
      );
    case 1:
      return (
        shirt +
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
          "M80 210Q130 216 180 210L185 249L137 259L130 247L123 259L75 249Z",
          c,
        ) +
        bib +
        buttons +
        path("M109 219H151V235Q130 255 109 235Z", a) +
        mark(130, 230, 0.8)
      );
    case 3:
      return (
        path(
          top +
            "Q183 215 195 235Q171 253 145 248L130 235L115 248Q88 253 65 235Q77 215 82 196Z",
          c,
        ) +
        collar +
        band("M79 235Q94 244 112 242L130 228L148 242Q167 245 181 235") +
        mark(130, 215, 0.56)
      );
    case 4:
      return (
        flared +
        path(
          "M88 214Q130 226 172 214L186 243Q164 263 151 239Q131 267 109 239Q95 263 74 243Z",
          a,
        ) +
        collar +
        pearls +
        mark(130, 231, 0.78)
      );
    case 5:
      return (
        flared +
        path("M92 192L130 222L168 192L171 204L130 235L89 204Z", a) +
        band("M88 249Q130 263 172 249", 4) +
        mark(130, 229, 0.98)
      );
    case 6:
      return (
        path(top + "L184 249Q130 267 76 249Z", c) +
        band("M103 195L158 254M157 195L129 224M91 231H169", 8) +
        mark(108, 231, 0.83)
      );
    case 7:
      return (
        path("M84 210H176L191 249Q129 270 69 249Z", c) +
        bib +
        buttons +
        band("M86 249Q129 261 174 249") +
        mark(130, 233, 1.1)
      );
    case 8:
      return (
        shirt +
        path("M97 193L115 223L130 201L145 223L163 194Q130 209 97 193Z", a) +
        [110, 151]
          .map((x) => dot(x, 229, 3, gold, ink) + dot(x, 240, 3, gold, ink))
          .join("") +
        mark(130, 231, 0.79)
      );
    case 9:
      return (
        path(
          top + "L166 218Q200 243 169 257Q130 269 91 257Q60 243 94 218Z",
          c,
        ) +
        collar +
        band("M96 216Q130 223 164 216") +
        pearls +
        path("M100 224Q86 239 101 254M160 224Q174 239 159 254") +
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
    "M-21 -27Q-3 -23 16 -27L15 -11Q33 -6 27 10H-24Q-28 3 -21 -8Z",
    c,
  );
  const lace = path("M-16 -13L2 -9M-17 -7L0 -3", "none", cream, 3);
  let shoe;
  switch (cut) {
    case 0:
      shoe = boot + path("M-23 -29Q-4 -25 19 -29V-21Q-5 -17 -23 -21Z", a);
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
      shoe = boot + stripe("M-15 -22H14M-19 6H25");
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
  const [x, y] = [0, 5].includes(cut)
    ? [0, -11]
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
        place(x, y, [0, 5].includes(cut) ? 0.58 : 0.46, t.icon) +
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
