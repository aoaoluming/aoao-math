const cards = [
  [
    "捏紧又拉开的珠子",
    "拨珠 · 看数量变没变",
    "拖拖珠子，再拉绳边的大把手。珠子可以挤在一起，也可以散开。",
    "爸爸把珠子重新排了一次。再试试把短短的一排拉开。",
    "珠子散开又挤紧，颗数还跟刚才一样！",
  ],
  [
    "哪串珠子多",
    "对齐珠串 · 看谁多",
    "试试推拉两串珠子。把两串拉齐，成对的珠子之间会亮起来。",
    "宾果把两根绳换了松紧。再来给它们配对看看。",
    "配成对的珠子找到了伙伴，多出来的也看得见啦。",
  ],
  [
    "给珠串添伙伴",
    "穿进和取下 · 补成等量",
    "粉绳的右头是开着的。可以从珠盒拖一颗进去，也能把末尾的珠子从绳头拿下来。",
    "爸爸换了一串。试着把粉珠增减到和绿珠一样多。",
    "两串珠子一样多了。再松一松绳，配好的伙伴还在！",
  ],
  [
    "帮家人配双鞋",
    "找左右脚 · 配一双",
    "把鞋拖到合适的脚印上。穿对一只就跺一下，配好一双还能跳一下。",
    "这次轮到另一组家人。看一看鞋的样子和脚印的方向。",
    "大家穿好了鞋，试着一起跳了起来！",
  ],
  [
    "鞋篮里的单只鞋",
    "每人一双 · 收起单只",
    "先帮家人穿鞋。配不上脚印的单只鞋可以拖进旁边的小鞋盒。",
    "换一篮鞋再试，这次的单只鞋可能不一样多。",
    "大家穿好了一双，单只鞋也放好啦。",
  ],
  [
    "给单鞋找同伴",
    "找另一只 · 点数余量",
    "脚垫上已经有一只鞋。看看是什么花纹，再给它找方向相反的同伴。",
    "家人换了几只鞋等你配。配齐后，点一点篮里留下的鞋。",
    "同伴都找到了，篮里留下几只鞋也数清楚啦。",
  ],
  [
    "用积木量脚垫",
    "首尾相接 · 让小车过垫",
    "把短积木从垫子左边开始并排摆。靠近边沿会贴住，摆好的积木可以拖回。",
    "宾果换了一块长短不同的脚垫。再从边上开始量。",
    "积木正好排满，小车平平稳稳地开过去啦。",
  ],
  [
    "哪块脚垫长",
    "同样大小的尺 · 比垫长",
    "两块垫子的起点错开了。给它们都铺一样大的积木，再看看哪块更长。",
    "换了摆法，还是可以用同样的积木量一量。",
    "我们用一样大的积木比较出了脚垫的长短！",
  ],
  [
    "给同一块垫换把尺",
    "换长积木 · 比块数",
    "同一块垫可以量两次。上面用短积木，下面用长积木，看看两把尺能排到哪里。",
    "同一块垫子换了长度。再试试用短块和长块各量一次。",
    "垫子的两头都对齐。大积木覆盖得更多，所以用的块数少。",
  ],
];
export const discoveryStories = Object.fromEntries(
  cards.map(([title, subtitle, intro, bridge, ending], i) => [
    i + 24,
    { title, subtitle, intro, bridge, ending },
  ]),
);

export const discoveryLines = {
  chooseBeads:
    "比一比两串珠子。点珠子更多的那一串，一样多就点中间的成对珠子，再确认。",
  fillPairs: "还有空脚印。看看鞋的方向和花纹，给家人配齐一双。",
  boxShoes: "把配不成双的鞋从篮里拖进小鞋盒，再打开小门。",
  countShoes: "点一点还留在篮里的鞋，再打开小门。",
  layUnits: "从左边开始，把积木首尾接起来。排满以后再开车。",
  compareMats: "数数每块垫上用了几块。点更长的那一块，一样长就点中间。",
  compareUnits: "两次量的是同一块垫。数数哪一排用的积木更多，再开车。",
  beadRetry: "再推一推、拉一拉，数数两串的珠子。",
  shoeRetry: "看看篮里还有没有该收起或还没点到的鞋。",
  matRetry: "再数数两排积木，改好以后开车试试。",
};
const words = [
  "零",
  "一",
  "两",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
];
export const whichMore = (a, b) => (a === b ? 2 : Number(a < b));

export function discoveryQuestion(level, variation, index) {
  const v = (variation + index) % 4;
  if (level <= 26) {
    const small = 3 + v;
    const rows =
      level === 24
        ? [small, small]
        : level === 25
          ? v % 2
            ? [small + 1, small]
            : [small, small + 2]
          : [small + [-1, 2, -2, 1][v], small];
    return {
      type: "rope-beads",
      mode: level === 26 ? "thread" : "relate",
      initial: rows[0],
      rows,
      answer: level === 26 ? [rows[1]] : [whichMore(...rows)],
      tag: ["数量守恒", "一一对应", "等量补足"][level - 24],
      prompt:
        level === 26
          ? `绿绳有${words[rows[1]]}颗珠子。给粉绳添一颗或从开口取下一颗，让两串一样多。`
          : level === 24
            ? `这一局有${words[small]}颗粉珠。拉开一串，再比一比两串是不是一样多。`
            : `把上下珠子拉齐看看。这里有一串排得比较松，哪一串的珠子更多？`,
    };
  }
  if (level <= 29) {
    const profiles = [
      [0, 2],
      [1, 2],
      [0, 1, 2],
      [0, 1],
    ][v];
    const slots = profiles.flatMap((owner) =>
      [0, 1].map((foot) => ({ owner, foot })),
    );
    const extras = level === 27 ? 0 : 1 + (v % 3);
    const start =
      level === 29 ? profiles.map((_, i) => i * 2 + ((v + i) % 2)) : [];
    const extrasStock = Array.from({ length: extras }, () => ({
      owner: 3,
      foot: 0,
    }));
    const original = slots
      .map((shoe, i) => ({ ...shoe, slot: start.includes(i) ? i : null }))
      .concat(extrasStock.map((shoe) => ({ ...shoe, slot: null })));
    const stock = original.slice(v).concat(original.slice(0, v));
    const mode = ["pair", "box", "count"][level - 27];
    return {
      type: "shoe-pairs",
      mode,
      initial: stock.length,
      profiles,
      slots,
      stock,
      extras,
      tag: ["多属性匹配", "成对与多余", "部分与剩余"][level - 27],
      answer: [slots.length, mode === "pair" ? 0 : extras],
      prompt:
        level === 27
          ? `帮这${words[profiles.length]}位家人把鞋配成双。看准鞋头和花纹，再把小门打开。`
          : level === 28
            ? `帮${words[profiles.length]}位家人每人穿一双。篮里配不成双的鞋拖进小鞋盒，再打开小门。`
            : `有${words[profiles.length]}位家人已经穿了一只鞋。帮他们找同伴，然后把篮里还剩的鞋每只点一次。`,
    };
  }
  const short = 3 + v;
  const lanes =
    level === 30
      ? [short]
      : level === 31
        ? v === 3
          ? [5, 5]
          : v === 1
            ? [short + 1, short]
            : [short, short + 1]
        : [v % 2 ? 6 : 4, v % 2 ? 6 : 4];
  const units = level === 32 ? [1, 2] : lanes.map(() => 1);
  const starts =
    level === 31 ? (v % 2 ? [263, 382] : [397, 260]) : lanes.map(() => 260);
  return {
    type: "mat-measure",
    mode: ["lay", "longer", "units"][level - 30],
    initial: lanes[0],
    lanes,
    units,
    starts,
    tag: ["单位测量", "同一单位比长度", "换单位保持长度"][level - 30],
    answer: [
      ...lanes,
      level === 30 ? null : level === 31 ? whichMore(...lanes) : 0,
    ],
    prompt:
      level === 30
        ? `把这块垫子从左头量到右头，用一样大的积木排满，再开小车。`
        : level === 31
          ? `这两块垫子是错开放的。用同样大的积木各量一遍，再选更长的一块。一样长就点中间。`
          : `同一块垫子量两次，上面用短块，下面用长块。铺到同样的末端，看看哪排用的积木更多。`,
  };
}

export const ropeY = [224, 331];
export const ropeLeft = 232;
export const spreadBeads = (n, start, gap) =>
  Array.from({ length: n }, (_, i) => start + i * gap);
export const laneY = (i, total) => (total === 1 ? 265 : 202 + i * 121);
export const unitWidth = 58;

export function discoveryDraft(q, stage) {
  const free = stage % 2 === 0;
  let positions;
  if (q.type === "rope-beads") {
    const gaps =
      q.rows[0] < q.rows[1]
        ? [73, 39]
        : q.rows[0] > q.rows[1]
          ? [40, 70]
          : [68, 41];
    positions = {
      beads: q.rows.map((n, i) => spreadBeads(n, 270 + (i ? 118 : 0), gaps[i])),
      linked: false,
      selected: null,
    };
  } else if (q.type === "shoe-pairs") {
    positions = {
      shoes: q.stock.map(({ slot }) => (free ? null : slot)),
      counted: [],
      exited: false,
    };
  } else {
    positions = { pieces: q.lanes.map(() => 0), selected: null, drove: false };
  }
  return {
    ...positions,
    free,
    solved: false,
    attempts: 0,
    operations: 0,
    activeMs: 0,
  };
}

export const fitted = (d) => d.shoes.filter(Number.isInteger).length;
export const measured = (q, d) =>
  q.lanes.every((n, i) => n === d.pieces[i] * q.units[i]);

export function discoveryAnswer(q, d) {
  if (q.type === "rope-beads")
    return [q.mode === "thread" ? d.beads[0].length : d.selected];
  if (q.type === "shoe-pairs")
    return [
      fitted(d),
      q.mode === "box"
        ? d.shoes.filter((place) => place === "box").length
        : q.mode === "count"
          ? d.counted.length
          : 0,
    ];
  return [...d.pieces.map((n, i) => n * q.units[i]), d.selected];
}

export function discoveryNeeds(q, d) {
  if (q.type === "rope-beads")
    return q.mode === "relate" && d.selected === null
      ? discoveryLines.chooseBeads
      : null;
  if (q.type === "shoe-pairs") {
    if (fitted(d) < q.slots.length) return discoveryLines.fillPairs;
    if (
      q.mode === "box" &&
      d.shoes.filter((place) => place === "box").length < q.extras
    )
      return discoveryLines.boxShoes;
    if (q.mode === "count" && d.counted.length < q.extras)
      return discoveryLines.countShoes;
    return null;
  }
  if (!measured(q, d)) return discoveryLines.layUnits;
  return q.mode !== "lay" && d.selected === null
    ? q.mode === "units"
      ? discoveryLines.compareUnits
      : discoveryLines.compareMats
    : null;
}

export const discoveryRetry = {
  "rope-beads": discoveryLines.beadRetry,
  "shoe-pairs": discoveryLines.shoeRetry,
  "mat-measure": discoveryLines.matRetry,
};
