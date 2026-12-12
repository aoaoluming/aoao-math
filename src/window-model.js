const cards = [
  [
    "宾果开花窗",
    "推花片 · 拉帘",
    "bingo",
    "平移拼合",
    "抓住木把手，来回推一推，看看两种颜色。",
    "把窗帘向上拉，让小兔探出头！",
    "看看花心，两条直边能贴在一起吗？",
    "把两半朵花推到一起，拼成一朵完整的花。",
    "推一推上面和下面的木把手。",
  ],
  [
    "布鲁伊的大与小",
    "推灯 · 量影子",
    "bluey",
    "等长与单位",
    "来回推灯，看看影子怎么变。",
    "把灯推到右边，照亮小舞台！",
    "从左边开始，一格一格量。",
    "把下面的影子变得跟上面一样宽。",
    "左右推灯脚，影子就会变。",
  ],
  [
    "给爸爸安座位",
    "拉布条 · 摆折椅",
    "dad",
    "一一对应",
    "拉拉布条，打开小椅子。",
    "把演员往上推，从空出来的路登台吧！",
    "一只小熊坐一把椅子，看看有没有多的。",
    "每只小熊都要坐下。把空椅子折起来。",
    "拉布条开合椅子，把小熊拖到椅子上。",
  ],
  [
    "宾果的两扇门",
    "推门 · 猜木鸟",
    "bingo",
    "整体与隐藏部分",
    "来回推小门，看看两边的小鸟。",
    "把关着的门推开，让小鸟跳舞！",
    "打开看看，每只藏起来的鸟放一块木牌。",
    "每只鸟都有一个小窝。门后藏了几只鸟？",
    "把小鸟木牌推到长盘里，多了可以拖回来。",
  ],
  [
    "月团团的镜屋",
    "走格子 · 照镜子",
    "bingo",
    "轴对称",
    "拖着小兔走，镜子里也有一只！",
    "把两只小兔往中间推，让它们碰一碰！",
    "两只小兔离镜子一样远，还要面对面。",
    "把纸兔放到对面，就像照镜子一样。",
    "捏住纸兔，拖到另一块地砖上。",
  ],
  [
    "爸爸换幕布",
    "卷帘 · 量高度",
    "dad",
    "同长与单位换算",
    "拉住布环，上下卷一卷。",
    "拉着太阳，让它从屋后升起来！",
    "看看窗台下面有几层，再看看每层有多高。",
    "把布边拉到和窗台一样高。",
    "拉住布环，上下调一调。",
  ],
  [
    "宾果的影子来信",
    "照轮廓 · 投影信",
    "bingo",
    "形状与方向",
    "把玩具推到灯光下，看看影子！",
    "把木板向上推，让玩具穿过影子幕！",
    "看看尖尖的地方，朝哪一边呢？",
    "每封影子信，都要找到自己的玩具。",
    "把玩具拖到信封上，也能换回来。",
  ],
];
export const windowStories = Object.fromEntries(
  cards.map(
    (
      [title, subtitle, character, tag, free, action, hint, prompt, gesture],
      i,
    ) => [
      88 + i,
      {
        title,
        subtitle,
        character,
        tag,
        free,
        action,
        hint,
        prompt,
        gesture,
        ending: "窗边的小剧场开演啦！",
      },
    ],
  ),
);
export const windowAudio = () => cards.flatMap((c) => c.slice(4));
export function windowVariants(level) {
  const { tag, prompt, gesture } = windowStories[level];
  return [0, 1, 2, 3].map((v) => {
    const q = {
      id: "A" + level + "-Q1",
      level,
      variant: v,
      version: 1,
      tag,
      prompt,
      gesture,
    };
    const side = v % 2;
    switch (level) {
      case 88:
        return [
          {
            ...q,
            flipped: side,
            start: [
              [0, 4],
              [4, 0],
              [3, 1],
              [1, 2],
            ][v],
            answer: 0,
          },
        ];
      case 89:
        return [
          {
            ...q,
            start: [2, 5, 1, 6][v],
            answer: [5, 3, 4, 2][v],
            pointed: v > 1,
          },
        ];
      case 90: {
        const count = [3, 4, 5, 4][v];
        return [
          {
            ...q,
            start: [5, 2, 6, 3][v],
            count,
            split: [1, 2, 2, 3][v],
            answer: count,
          },
        ];
      }
      case 91: {
        const birds = [
          [2, 3],
          [4, 2],
          [3, 4],
          [2, 4],
        ][v];
        return [{ ...q, birds, side, answer: birds[side] }];
      }
      case 92:
        return [
          {
            ...q,
            horizontal: v > 1,
            source: [
              [0, 1],
              [1, 0],
              [2, 1],
              [0, 0],
            ][v],
            answer: [
              [3, 1],
              [2, 0],
              [2, 2],
              [0, 3],
            ][v],
          },
        ];
      case 93:
        return [
          {
            ...q,
            start: [1, 5, 2, 3][v],
            unit: v > 1 ? 2 : 1,
            answer: [3, 2, 6, 4][v],
          },
        ];
      case 94:
        return [
          {
            ...q,
            forms: v > 1 ? [0, 2, 3] : [0, 1, 2],
            answer: [
              [1, 2, 0],
              [2, 0, 1],
              [2, 1, 0],
              [1, 0, 2],
            ][v],
          },
        ];
    }
  });
}
export function windowDraft(q) {
  return {
    kind: "window",
    version: 1,
    questionId: q.id,
    variant: q.variant,
    phase: "free",
    operations: 0,
    actions: 0,
    attempts: 0,
    hint: 0,
    activeMs: 0,
    panels: [1, 3],
    travel: 0,
    units: q.level === 90 ? 2 : 3,
    places: Array(q.level === 90 ? q.count : q.level === 91 ? 5 : 3).fill(-1),
    doors: [0, 0],
    cell: q.horizontal ? [1, 0] : [0, 0],
    light: 0,
  };
}
export function restoreWindow(q, saved) {
  const blank = windowDraft(q);
  if (!saved) return blank;
  if (
    ["kind", "version", "questionId", "variant"].some(
      (k) => saved[k] !== blank[k],
    ) ||
    ["panels", "places", "doors", "cell"].some(
      (k) => !Array.isArray(saved[k]) || saved[k].length !== blank[k].length,
    )
  )
    throw Error("花窗存档不一致，请保留备份。");
  return { ...blank, ...saved };
}
export const capture = ({ panels, units, places, cell }) => ({
  panels,
  units,
  places,
  cell,
});
export function windowAnswer(q, d) {
  switch (q.level) {
    case 88:
      return Math.abs(d.panels[1] - d.panels[0]);
    case 89:
    case 93:
      return d.units;
    case 90:
      return d.units === q.count
        ? d.places.filter((n) => n >= 0).length
        : { open: d.units, seated: d.places.filter((n) => n >= 0).length };
    case 91:
      return d.places.filter((n) => n >= 0).length;
    case 92:
      return d.cell;
    case 94:
      return d.places;
  }
}
export const submissionKey = (d) => JSON.stringify(capture(d));
export function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    d.phase = "math";
    d.travel = 0;
    d.places.fill(-1);
    if (q.level === 88) d.panels = [...q.start];
    if ([89, 90, 93].includes(q.level)) d.units = q.start;
    if (q.level === 91) d.doors = q.side ? [0, 1] : [1, 0];
    if (q.level === 92) d.cell = q.horizontal ? [1, 3] : [3, 2];
  } else if (d.phase === "math") {
    const k = submissionKey(d);
    if (k === d.lastSubmission) return false;
    d.lastSubmission = k;
    d.attempts++;
    if (JSON.stringify(windowAnswer(q, d)) === JSON.stringify(q.answer))
      d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const railX = (v) => 318 + v * 93;
export const chairX = (i) => 220 + i * 122;
export const slotX = (i) => 305 + i * 142;
export const mailX = (i) => 292 + i * 265;
export function cellCenter(q, [x, y]) {
  return q.horizontal
    ? [334 + x * 202, 75 + y * 110]
    : [274 + x * 177, 97 + y * 143];
}
export function previewMove(q, old, grip, p) {
  const d = {
      ...old,
      panels: [...old.panels],
      doors: [...old.doors],
      places: [...old.places],
    },
    g = { ...grip };
  if (!g.moved) return { d, g };
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y,
    i = g.index;
  const x = g.ox + dx,
    y = g.oy + dy;
  switch (g.role) {
    case "rail":
      d.panels[i] = clamp(old.panels[i] + dx / 93, 0, 4);
      break;
    case "lamp":
      d.units = clamp(old.units + dx / 93, 1, 6);
      break;
    case "ribbon":
      d.units = clamp(old.units + dx / 122, 0, 6);
      break;
    case "ring":
      d.units = clamp(old.units - dy / 56, 0, 6);
      break;
    case "door":
      d.doors[i] = clamp(old.doors[i] + (dx * (i ? -1 : 1)) / 288, 0, 1);
      break;
    case "puppet":
    case "token":
    case "letter": {
      const [cx, spacing, cy, n] =
        g.role === "puppet"
          ? [chairX(0), 122, 253, Math.round(d.units)]
          : g.role === "token"
            ? [slotX(0), 142, 280, 5]
            : [mailX(0), 265, 221, 3];
      g.x = x;
      g.y = y - 26;
      const j = Math.round((x - cx) / spacing);
      if (
        Math.abs(g.y - cy) < 68 &&
        j >= 0 &&
        j < n &&
        Math.abs(x - (cx + j * spacing)) <= Math.min(100, spacing / 2)
      )
        g.slot = j;
      if (g.y >= 349 && g.y <= 468 && x >= 150 && x <= 960) g.slot = -1;
      break;
    }
    case "bunny": {
      const col = q.horizontal ? 3 : 4,
        row = q.horizontal ? 4 : 3;
      const [a, b] = cellCenter(q, [0, 0]);
      const low = d.phase === "math" ? 2 : 0;
      d.cell = [
        clamp(
          Math.round((x - a) / (q.horizontal ? 202 : 177)),
          q.horizontal ? 0 : low,
          q.horizontal ? 2 : d.phase === "free" ? 1 : col - 1,
        ),
        clamp(
          Math.round((y - b) / (q.horizontal ? 110 : 143)),
          q.horizontal ? low : 0,
          q.horizontal && d.phase === "free" ? 1 : row - 1,
        ),
      ];
      break;
    }
    case "light":
      d.light = clamp(old.light + dx, 0, 560);
      break;
    case "finish":
      d.travel = clamp(
        old.travel +
          (q.level === 92 && q.horizontal
            ? dy
            : [89, 91, 92].includes(q.level)
              ? dx * (q.level === 91 && !q.side ? -1 : 1)
              : -dy),
        0,
        200,
      );
      // The paper animals meet physically at the same instant in the preview and the saved scene.
      if (q.level === 92 && d.travel >= 155) d.travel = 200;
      break;
  }
  return { d, g };
}
export function release(q, old, d, g) {
  if (!g.moved) return false;
  const i = g.index;
  if (g.role === "rail") d.panels[i] = Math.round(d.panels[i]);
  if (["ribbon", "lamp", "ring"].includes(g.role)) {
    d.units = Math.round(d.units);
    if (g.role === "ribbon")
      d.places = d.places.map((n) => (n < d.units ? n : -1));
  }
  if (["letter", "token", "puppet"].includes(g.role)) {
    if (g.slot === undefined) return false;
    const j = d.places.indexOf(g.slot);
    if (g.slot >= 0 && j >= 0) d.places[j] = d.places[i];
    d.places[i] = g.slot;
  }
  if (d.phase === "action") {
    if (q.level === 92) d.actions = Number(d.travel === 200);
    else if (d.travel >= 155) d.actions++;
  }
  if (JSON.stringify(d) === JSON.stringify(old)) return false;
  d.operations++;
  return true;
}
