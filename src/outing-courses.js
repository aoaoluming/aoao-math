export const outingRoutes = ["sweep", "catch", "turn", "trail"];
const titles = [
  "院子里的落叶路",
  "帮宾果找回花砖",
  "风吹树叶堆",
  "找齐两排脚印",
  "花园的两条小路",
  "果园接小果",
  "帽子里的红果",
  "给野餐篮添果",
  "给两个果篮比一比",
  "果园分两袋",
  "转灯照花坛",
  "给小路留几盏灯",
  "帮走廊补灯",
  "长短花灯架",
  "门前两串灯",
  "踩星星去看湖",
  "河边的星星石",
  "把小径星光补齐",
  "对一对两条星路",
  "月亮湖畔星图",
];
const labels = [
  "擦过叶堆 · 露出路面",
  "横移篮子 · 接住落果",
  "拖灯把转向 · 点亮路标",
  "沿步点滑动 · 随时续走",
];
export const newStoryCards = titles.map((title, i) => [
  title,
  labels[Math.floor(i / 5)],
  outingRoutes[Math.floor(i / 5)],
]);
export const outingLines = {
  sweep:
    "手指来回擦过小路上的叶子。扫把会跟着你，露出下面的亮花砖。漏了一处可以回来扫。",
  catch:
    "在下方宽宽的滑道上左右拖篮子，慢慢接果子。没接到还有下一颗，想再试就继续拖。",
  turn: "抓住圆灯的黄色把手，往旁边拉，让光转到路标上。亮过的路标会留下光点。",
  trail: "从亮亮的起点沿着小路滑向脚印。松手也能从最后亮起来的脚印再接着走。",
};

const stages = [
  [
    [295, 210],
    [490, 302],
    [670, 190],
    [790, 320],
  ],
  [
    [305, 320],
    [445, 170],
    [635, 300],
    [790, 212],
  ],
  [
    [285, 165],
    [430, 280],
    [610, 165],
    [760, 281],
  ],
  [
    [270, 320],
    [420, 218],
    [600, 315],
    [765, 185],
  ],
];
export const turnCenter = { x: 500, y: 266 };
export const fromAngle = (angle, r = 155) => {
  const a = (angle * Math.PI) / 180;
  return {
    x: turnCenter.x + Math.cos(a) * r,
    y: turnCenter.y + Math.sin(a) * r,
  };
};
export function outingCourse(route, level, variant, episode) {
  const v = (variant + episode) % 4,
    k = (level - 43) % 5;
  if (route === "sweep")
    return {
      patches: stages[v].slice(0, k === 0 ? 3 : 4).map(([x, y]) => ({ x, y })),
      strokes: k === 2 ? 2 : 1,
    };
  if (route === "catch")
    return {
      lanes: [
        [344, 655, 473],
        [696, 383, 571],
        [429, 698, 309],
        [600, 320, 731],
      ][v],
      count: k === 0 || k === 1 ? 2 : 3,
      speed: 140 + k * 11,
      sway: k === 3 ? 49 : k === 4 ? 29 : 0,
    };
  if (route === "turn")
    return {
      stops: [
        [-135, -40, 45],
        [-155, -75, 25],
        [-110, -25, 65],
        [-175, -90, 0],
      ][v].slice(0, k === 0 ? 2 : 3),
      start: v % 2 ? 90 : 120,
    };
  return {
    nodes: [
      { x: 170, y: 390 },
      ...stages[v]
        .slice(0, k === 0 ? 3 : 4)
        .map(([x, y], i) => ({ x, y: k === 3 && i === 1 ? y + 45 : y })),
      { x: 860, y: v % 2 ? 345 : 191 },
    ],
  };
}
export function outingDraft(q) {
  const c = q.course;
  return {
    progress: 0,
    marks: Array(c.patches?.length ?? c.stops?.length ?? 0).fill(0),
    cursor: { x: 180, y: 395 },
    x: 490,
    angle: c.start ?? 0,
    caught: 0,
  };
}
