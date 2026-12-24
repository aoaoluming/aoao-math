const cards = [
  [
    "陪宾果记来客",
    "移栖木 · 记来鸟",
    "bingo",
    "两类数据记录",
    "捏住鸟架，慢慢拉，看看谁来了。",
    "把小桌子推上来，让鸟儿吃饭！",
    "从最左边再看一次。每来一只，翻一片。",
    "两种小鸟各来了几只？每只鸟翻一片同色的叶子。",
    "移动鸟架，一次停一个位置。点木叶翻面，再点能翻回来。",
  ],
  [
    "布鲁伊穿谷穗",
    "穿穗 · 拉绳",
    "bluey",
    "一一对应与数量守恒",
    "拉绳头，看看谷穗怎么挨近、分开。",
    "拉一拉绳头，看看小鸟啄谷子！",
    "绳子拉长了，谷穗还是那些。看看谁还没吃到。",
    "每只小鸟脚下都要有一串谷穗。",
    "捏住谷穗，挂到绳上，还能拿回来。",
  ],
  [
    "爸爸铺鸟巢",
    "绕巢 · 拼软垫",
    "dad",
    "整片和半片",
    "推着草叶，绕鸟窝转一转。",
    "把小鸟放进铺好的窝，轻轻摇。",
    "两片半圆合起来，和一整片一样大。",
    "把两个窝底都盖好，垫子不要叠起来。",
    "把垫子拖进窝，半片可以放在左边或右边。",
  ],
  [
    "妈妈的避雨篷",
    "拉雨篷 · 喂鸟",
    "chilli",
    "移出与剩余",
    "拉开雨篷，看看哪些鸟飞走了。还能拉回来。",
    "把食盘推上去，喂给留下的小鸟。",
    "看看原来那根树枝，每只留下的鸟要一粒。",
    "还留在左边的鸟，每只要吃一粒。请你准备好。",
    "把谷子放到盘里，多了可以拖回来。",
  ],
  [
    "宾果的木鸟门",
    "试门洞 · 量宽窄",
    "bingo",
    "比较宽度与最小可行量",
    "推着小木鸟试试门，卡住了能拉回来。",
    "推开小门，接住过来的木鸟。",
    "能过去的门里，再找空隙最小的那扇。",
    "给木鸟选一扇刚好能过去的门。",
    "把小木鸟拖到一扇门前，放下看看。",
  ],
  [
    "月团团送鸟信",
    "拉绳结 · 送信",
    "bingo",
    "路线与次序",
    "拉一拉绳结，小鸟也跟着走。",
    "拖着小鸟，沿着绳子回家。",
    "从小兔这头出发。看看先遇到哪种脚印。",
    "照着脚印的先后，把两封信排好。",
    "把信放进下面的小袋子。两封可以交换。",
  ],
  [
    "全家的观鸟画",
    "推取景框 · 盖章",
    "bluey",
    "按花纹分类计数",
    "拉着窗框，看看树上藏了哪些鸟。",
    "往右拉开画卷，给家人看看你的画。",
    "看清每只鸟翅膀上的花纹，印多了可以拿掉。",
    "每只鸟盖一个一样花纹的印章。",
    "把印章拉到纸上，拖回来能擦掉一个。",
  ],
];
export const nestStories = Object.fromEntries(
  cards.map(
    (
      [title, subtitle, character, tag, free, action, hint, prompt, gesture],
      i,
    ) => [
      102 + i,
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
        ending: "小鸟吃饱啦！",
      },
    ],
  ),
);
export const nestAudio = () => cards.flatMap((c) => c.slice(4));
const countByKind = (items) =>
  [0, 1].map((i) => items.filter((x) => x === i).length);
export function nestVariants(level) {
  const { tag, prompt, gesture } = nestStories[level];
  return [0, 1, 2, 3].map((v) => {
    const q = {
      id: "A" + level + "-Q1",
      level,
      version: 1,
      variant: v,
      tag,
      prompt,
      gesture,
    };
    switch (level) {
      case 102:
      case 108: {
        const visitors = (
          level === 102
            ? [
                [0, 1, 0],
                [1, 1, 0, 1],
                [0, 1, 0, 1, 0],
                [1, 0, 0, 1, 1],
              ]
            : [
                [1, 0, 1, 0],
                [0, 0, 1, 0],
                [1, 1, 0, 1, 0],
                [0, 1, 1, 1],
              ]
        )[v];
        return [{ ...q, visitors, answer: countByKind(visitors) }];
      }
      case 103: {
        const seats = [
          [0, 2, 4],
          [1, 2, 3],
          [0, 1, 3, 4],
          [0, 1, 2, 3, 4],
        ][v];
        return [{ ...q, seats, answer: seats }];
      }
      case 104: {
        const pads = [
          [2, 1, 1, 1],
          [1, 2, 1, 2],
          [1, 1, 1, 1],
          [1, 1, 2, 1],
        ][v];
        return [{ ...q, pads, answer: [3, 3] }];
      }
      case 105: {
        const birds = [
          [1, 0, 0, 1],
          [0, 1, 0, 0, 1],
          [0, 0, 1, 0, 1, 0],
          [1, 0, 1, 0, 1],
        ][v];
        return [{ ...q, birds, answer: birds.filter((a) => !a).length }];
      }
      case 106: {
        const widths = [
            [73, 133, 185],
            [185, 73, 133],
            [133, 185, 73],
            [133, 73, 185],
          ][v],
          span = [119, 62, 155, 112][v];
        return [
          {
            ...q,
            widths,
            span,
            answer: widths.indexOf(
              Math.min(...widths.filter((n) => n >= span)),
            ),
          },
        ];
      }
      case 107: {
        const route = [
          [0, 2],
          [2, 1],
          [0, 1],
          [1, 2],
        ][v];
        return [
          {
            ...q,
            route,
            backward: v > 1,
            answer: v > 1 ? [...route].reverse() : route,
          },
        ];
      }
    }
  });
}
export function nestDraft(q) {
  return {
    kind: "nest",
    version: 1,
    questionId: q.id,
    variant: q.variant,
    phase: "free",
    operations: 0,
    actions: 0,
    attempts: 0,
    hint: 0,
    activeMs: 0,
    stop: 0,
    stretch: 0,
    lift: 0,
    angle: 0,
    trial: 0,
    flipped: Array(10).fill(false),
    places:
      q.level === 103
        ? [1, 3, -1, -1, -1, -1]
        : Array({ 104: 4, 105: 6, 106: 1, 107: 3 }[q.level] || 0).fill(-1),
    stamps: [],
    knots: [0, 0],
  };
}
export function restoreNest(q, saved) {
  const blank = nestDraft(q);
  if (!saved) return blank;
  if (
    ["kind", "version", "questionId", "variant"].some(
      (k) => saved[k] !== blank[k],
    ) ||
    ["places", "knots", "flipped"].some(
      (k) => !Array.isArray(saved[k]) || saved[k].length !== blank[k].length,
    ) ||
    !Array.isArray(saved.stamps) ||
    saved.stamps.length > 6
  )
    throw Error("观鸟记录不一致，请保留备份。");
  return { ...blank, ...saved };
}
export const capture = ({
  stop,
  stretch,
  flipped,
  places,
  stamps,

  knots,
}) => ({ stop, stretch, flipped, places, stamps, knots });
export const padMask = (n, j) => (j < 0 ? 0 : n === 2 ? 3 : 1 << (j % 2));
export function nestAnswer(q, d) {
  switch (q.level) {
    case 102:
      return [0, 1].map(
        (i) => d.flipped.slice(i * 5, i * 5 + 5).filter(Boolean).length,
      );
    case 103:
      return d.places.filter((n) => n >= 0).sort((a, b) => a - b);
    case 104:
      return [0, 1].map((j) =>
        d.places.reduce(
          (mask, k, i) =>
            Math.floor(k / 2) === j ? mask | padMask(q.pads[i], k) : mask,
          0,
        ),
      );
    case 105:
      return d.places.filter((n) => n >= 0).length;
    case 106:
      return d.places[0];
    case 107:
      return [0, 1].map((j) => d.places.indexOf(j));
    case 108:
      return countByKind(d.stamps);
  }
}
export function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    const fresh = nestDraft(q);
    fresh.places.fill(-1);
    Object.assign(d, capture(fresh), { phase: "math", lift: 0, trial: 0 });
  } else if (d.phase === "math") {
    const k = JSON.stringify(nestAnswer(q, d));
    if (d.lastSubmission === k) return false;
    d.lastSubmission = k;
    d.attempts++;
    if (k === JSON.stringify(q.answer)) d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const seatX = (i, t) => 219 + i * (115 + t / 4);
export const gateX = (i) => 279 + i * 269;
export const bowlX = (i) => 223 + i * 122;
export const nestX = (i) => 347 + i * 373;
export const mailX = (i) => 394 + i * 290;
export function previewMove(q, old, grip, p) {
  const d = {
      ...old,
      places: [...old.places],
      flipped: [...old.flipped],
      stamps: [...old.stamps],
      knots: [...old.knots],
    },
    g = { ...grip };
  if (!g.moved) return { d, g };
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y,
    i = g.index;
  g.x = g.ox + dx;
  g.y = g.oy + dy - 25;
  const x = g.x,
    y = g.y;
  switch (g.role) {
    case "perch":
      d.stop = clamp(d.stop + dx / 124, 0, q.visitors.length);
      break;
    case "string":
      d.stretch = clamp(d.stretch + dx, 0, 155);
      break;
    case "vine": {
      const a = (p) => Math.atan2(p.y - 202, p.x - 531);
      if (Math.hypot(p.x - 531, p.y - 202) > 36)
        d.angle =
          (old.angle + ((a(p) - a(g.start)) * 180) / Math.PI + 360) % 360;
      break;
    }
    case "shade":
      d.lift = clamp(old.lift - dy, 0, 170);
      break;
    case "frame":
      d.trial = clamp(old.trial + dx, 0, 514);
      break;
    case "knot":
      d.knots[i] = clamp(old.knots[i] + dy, -68, 115);
      break;
    case "grain": {
      const j = Math.round((x - 219) / (115 + d.stretch / 4));
      if (j >= 0 && j < 5 && Math.abs(y - 211) < 98 && !d.places.includes(j))
        g.slot = j;
      break;
    }
    case "pad": {
      const n = x < 534 ? 0 : 1,
        c = nestX(n);
      if (Math.hypot(x - c, y - 166) <= 133) {
        const j = n * 2 + Number(x > c && q.pads[i] === 1);
        if (
          !d.places.some(
            (k, h) =>
              h !== i &&
              Math.floor(k / 2) === n &&
              padMask(q.pads[h], k) & padMask(q.pads[i], j),
          )
        )
          g.slot = j;
      }
      break;
    }
    case "seed": {
      const j = Math.round((x - 223) / 122);
      if (j >= 0 && j < 6 && Math.abs(y - 274) < 63 && !d.places.includes(j))
        g.slot = j;
      break;
    }
    case "wood": {
      const j = Math.round((x - 279) / 269);
      if (
        j >= 0 &&
        j <= 2 &&
        Math.abs(y - 196) < 140 &&
        Math.abs(x - gateX(j)) < 121
      ) {
        g.slot = j;
        if (d.phase === "free" && q.span > q.widths[j]) {
          g.blocked = true;
          g.y = Math.max(y, 277);
        }
      }
      break;
    }
    case "mail": {
      const j = Math.round((x - 394) / 290);
      if (
        j >= 0 &&
        j <= 1 &&
        Math.abs(x - mailX(j)) < 118 &&
        Math.abs(y - 258) < 78
      )
        g.slot = j;
      break;
    }
    case "stamp":
      if (
        x >= 176 &&
        x <= 924 &&
        Math.abs(y - 250) < 67 &&
        d.stamps.length < 6
      ) {
        // Insert at the pointer. The ribbon packs impressions together without overwriting them.
        g.insert = clamp(Math.round((x - 246) / 119), 0, d.stamps.length);
      }
      break;
    case "print":
      g.erase = y > 341 && y < 462 && x >= 153 && x <= 950;
      break;
    case "finish": {
      const delta =
        q.level === 103 || q.level === 108
          ? dx
          : q.level === 107
            ? q.backward
              ? dx
              : -dx
            : q.level === 104 || q.level === 106
              ? dy
              : -dy;
      d.lift = clamp(old.lift + delta, 0, finishLength(q));
      break;
    }
  }
  if (
    ["grain", "pad", "seed", "wood", "mail"].includes(g.role) &&
    y > 342 &&
    y < 462 &&
    x >= 131 &&
    x <= 960
  )
    g.slot = -1;
  return { d, g };
}
export function finishLength(q) {
  return {
    102: 170,
    103: 155,
    104: 191,
    105: 116,
    106: 190,
    107: 590,
    108: 510,
  }[q.level];
}
export function release(q, old, d, g) {
  const i = g.index;
  if (!g.moved) {
    if (g.role !== "leaf") return false;
    d.flipped[i] = !d.flipped[i];
  } else {
    if (g.role === "perch") d.stop = Math.round(d.stop);
    if (g.role === "stamp" && g.insert != null) d.stamps.splice(g.insert, 0, i);
    if (g.role === "print" && g.erase) d.stamps.splice(i, 1);
    if (["grain", "pad", "seed", "wood", "mail"].includes(g.role)) {
      if (g.slot == null || g.blocked) return false;
      const other = d.places.indexOf(g.slot);
      if (g.role === "mail" && other >= 0 && g.slot >= 0)
        d.places[other] = d.places[i];
      d.places[i] = g.slot;
    }
    if (d.phase === "action") {
      if (d.lift >= finishLength(q) * 0.9) d.lift = finishLength(q);
      d.actions = Number(d.lift === finishLength(q));
    }
  }
  if (JSON.stringify(old) === JSON.stringify(d)) return false;
  d.operations++;
  return true;
}
