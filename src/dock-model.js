const cards = [
  [
    "宾果的小鸭水梯",
    "舀水升降 · 靠近码头",
    "bingo",
    "同单位量水位差",
    "把水勺拖到大池子，小鸭升起来！",
    "拉着小鸭，游到木码头去！",
    "从水面开始，数数到木码头隔了几层。",
    "让水面跟木码头一样高。",
    "把勺子拖进大池加水。从池里往小桶拖，能舀回来。",
  ],
  [
    "布鲁伊接雨管",
    "转管口 · 送纸叶",
    "bluey",
    "空间方向与连通",
    "点一下水管，让管口转一转。",
    "把小纸叶往右拖，送到另一头！",
    "从纸叶那头看，每个管口都能接得上吗？",
    "把三节水管接好，让纸叶能从一头到另一头。",
    "点一下转一格，还能再转。",
  ],
  [
    "月团团捞叶船",
    "捞起放回 · 数剩下",
    "rabbit",
    "离开与剩余",
    "拖着叶船进网筐，还能放回水里。",
    "拉着小网，把水里的叶船一起推到右岸。",
    "网里的是离开的。只数水面上的。",
    "把有圆点的叶船捞进网筐。水上还剩几条？点一点。",
    "往上捞，往下放。点水里的船做记号，向下拉能擦掉记号。",
  ],
  [
    "爸爸搭浮台",
    "塞软木 · 推车上台",
    "dad",
    "分组一一对应",
    "把软木拖到台板下面，看看台板怎么动。",
    "推着小车，过浮台。",
    "从每个箱子往下看，给它找一块软木。",
    "左右两边，每个箱子都要有一块软木托着。",
    "拖软木到台板下面。拖回沙滩能拿下来。",
  ],
  [
    "宾果的水声墙",
    "拨轮听音 · 接好节奏",
    "bingo",
    "两拍和三拍规律",
    "推着把手绕圈，听听木槌怎么响。",
    "转动水轮，奏出你排的声音。",
    "从最左边开始，看看哪几把木槌一直在重复。",
    "看木槌大小的规律，接好最后两把。",
    "点空木座装木槌，再点能换大小。往下拖能拿掉。",
  ],
  [
    "妈妈的送汤船",
    "挪汤碗 · 牵船靠岸",
    "chilli",
    "有限物品按人数分配",
    "把汤碗放上小船，想换船就拖回来。",
    "拉两只船靠岸，把汤送给小客人！",
    "看看每张桌子旁都有几位小客人。",
    "每位小客人一碗汤。把汤分到他们面前的两只船上。",
    "把碗拖到船上，也能换船，或者拿回托盘。",
  ],
  [
    "爸爸捉水纹",
    "拍池看波纹 · 摆叶敲鼓",
    "dad",
    "事件观察与记录",
    "拍一拍池子，看水纹碰岸。",
    "照着树叶拍两面鼓，和爸爸合奏吧！",
    "水纹碰一次，岸边就留一朵水花。可以再拍一遍看。",
    "拍两个池子。水纹每碰一次岸，就在下面放一片叶子。",
    "点池子可以再看。把叶子拖到池子下，拖回篮里就拿掉。",
  ],
];
export const dockStories = Object.fromEntries(
  cards.map(
    (
      [title, subtitle, character, tag, free, action, hint, prompt, gesture],
      i,
    ) => [
      81 + i,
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
        ending: "水边的伙伴到齐啦！",
      },
    ],
  ),
);
export const dockAudio = () =>
  Object.values(dockStories).flatMap(
    ({ free, action, hint, prompt, gesture }) => [
      free,
      action,
      hint,
      prompt,
      gesture,
    ],
  );
export function dockVariants(level) {
  const { tag, prompt, gesture } = dockStories[level];
  return Array.from({ length: 4 }, (_, variant) => {
    const q = {
      level,
      id: `A${level}-Q1`,
      version: 1,
      variant,
      tag,
      prompt,
      gesture,
    };
    const a = variant % 2,
      b = variant >> 1;
    switch (level) {
      case 81:
        return [
          {
            ...q,
            initial: [1, 2, 4, 5][variant],
            answer: [3, 5, 2, 4][variant],
          },
        ];
      case 82:
        return [
          { ...q, inlet: a, outlet: b, answer: [a ? 1 : 0, 0, b ? 2 : 3] },
        ];
      case 83: {
        const n = 4 + a + b,
          dotted = [1, 1, 3, 2][variant];
        const spots = Array.from(
          { length: n },
          (_, i) => (i * (n - 1) + variant) % n < dotted,
        );
        return [{ ...q, spots, answer: { out: spots, remaining: n - dotted } }];
      }
      case 84:
      case 86: {
        const counts = (
          level === 84
            ? [
                [1, 2],
                [2, 1],
                [2, 2],
                [1, 3],
              ]
            : [
                [2, 2],
                [3, 1],
                [2, 3],
                [1, 2],
              ]
        )[variant];
        return [{ ...q, counts, total: counts[0] + counts[1], answer: counts }];
      }
      case 85: {
        const cycle = [
          [1, 2],
          [2, 1],
          [1, 1, 2],
          [2, 2, 1],
        ][variant];
        const pattern = Array.from(
          { length: cycle.length * 3 },
          (_, i) => cycle[i % cycle.length],
        );
        return [
          { ...q, pattern: pattern.slice(0, -2), answer: pattern.slice(-2) },
        ];
      }
      case 87: {
        const hits = [
          [1, 3],
          [3, 1],
          [2, 4],
          [4, 2],
        ][variant];
        return [{ ...q, hits, answer: { seen: [true, true], leaves: hits } }];
      }
    }
  });
}
export function dockDraft(q) {
  return {
    kind: "dock",
    questionId: q.id,
    variant: q.variant,
    version: 1,
    phase: "free",
    attempts: 0,
    operations: 0,
    activeMs: 0,
    actions: 0,
    hint: 0,
    water: 2,
    travel: 0,
    turns: [1, 1, 2],
    out: q.spots?.map(() => false) || [],
    marks: [],
    places: Array(q.total || 0).fill(-1),
    mallets: [0, 0],
    rotation: 0,
    boats: [0, 0],
    seen: [false, false],
    pulse: 0,
    pool: -1,
    beats: [0, 0],
  };
}
export function dockAnswer(q, d) {
  switch (q.level) {
    case 81:
      return d.water;
    case 82:
      return d.turns;
    case 83:
      return { out: d.out, remaining: d.marks.length };
    case 84:
    case 86:
      return counts(d);
    case 85:
      return d.mallets;
    case 87:
      return { seen: d.seen, leaves: counts(d) };
  }
}
export function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    d.phase = "math";
    d.travel = 0;
    if (q.level === 81) d.water = q.initial;
    if (q.level === 82)
      d.turns = [(q.answer[0] + 1) % 4, 1, (q.answer[2] + 3) % 4];
    if (q.level === 83) {
      d.out.fill(false);
      d.marks = [];
    }
    if (q.level === 84 || q.level === 86) {
      d.places.fill(-1);
      if (q.variant > 1) d.places[0] = q.variant % 2;
    }
    if (q.level === 85) d.rotation = 0;
    if (q.level === 87) {
      d.places = Array(8).fill(-1);
      d.pool = -1;
      d.seen = [false, false];
    }
  } else if (d.phase === "math") {
    const key = JSON.stringify(dockAnswer(q, d));
    if (d.lastSubmission === key) return false;
    d.lastSubmission = key;
    d.attempts++;
    if (key === JSON.stringify(q.answer)) {
      d.phase = "action";
      d.travel = 0;
    }
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
export const counts = (d) =>
  [0, 1].map((side) => d.places.filter((v) => v === side).length);
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function previewMove(q, original, grip, p) {
  const d = structuredClone(original),
    dx = p.x - grip.start.x,
    dy = p.y - grip.start.y;
  const g = {
    ...grip,
    x: clamp(grip.ox + dx, 56, 944),
    y: clamp(grip.oy + dy - 32, 45, 427),
  };
  if (!g.moved) return { d, g };
  const i = g.index;
  switch (g.role) {
    case "scoop":
      if (g.x > 399 && g.x < 804 && g.y > 74 && g.y < 432)
        d.water = Math.min(6, d.water + 1);
      break;
    case "return":
      if (g.x > 140 && g.x < 390 && g.y > 196 && g.y < 439)
        d.water = Math.max(0, d.water - 1);
      break;
    case "duck":
      d.travel = clamp(d.travel + dx, -80, 291);
      break;
    case "pipe":
      if (Math.abs(dx) > 32 || Math.abs(dy) > 32)
        d.turns[i] = (d.turns[i] + (dx + dy < 0 ? 3 : 1)) % (i === 1 ? 2 : 4);
      break;
    case "paper":
    case "net":
    case "car":
      d.travel = clamp(d.travel + dx, 0, 510);
      break;
    case "boatLeaf":
      if (g.y < 193 && g.x > 175 && g.x < 941) {
        d.out[i] = true;
        d.marks = d.marks.filter((m) => m !== i);
      } else if (g.y >= 232 && g.x > 165 && g.x < 945) {
        d.out[i] = false;
        if (dy > 45) d.marks = d.marks.filter((m) => m !== i);
      }
      break;
    case "cork":
    case "bowl":
    case "record": {
      const min = { cork: 162, bowl: 153, record: 220 }[g.role];
      const max = { cork: 307, bowl: 310, record: 325 }[g.role];
      if (g.x > 153 && g.x < 966 && g.y >= min && g.y < max) {
        const side = g.x < 558 ? 0 : 1;
        if (counts(d)[side] < 4 || d.places[i] === side) d.places[i] = side;
      } else if (g.y >= 332 && g.x > 152 && g.x < 957) d.places[i] = -1;
      break;
    }
    case "wheel": {
      const a = (t) => Math.atan2(t.y - 233, t.x - 503);
      if (Math.hypot(p.x - 503, p.y - 233) > 42) {
        const delta = a(p) - (grip.lastAngle ?? a(grip.start));
        grip.lastAngle = a(p);
        grip.degrees =
          (grip.degrees || 0) +
          (Math.atan2(Math.sin(delta), Math.cos(delta)) * 180) / Math.PI;
        d.rotation = original.rotation + grip.degrees;
      }
      break;
    }
    case "spare": {
      const first = 564 + ((q.pattern.length - 1) / 2) * 85;
      const index = Math.round((g.x - first) / 85);
      if (index >= 0 && index <= 1 && g.y >= 145 && g.y <= 323) {
        d.mallets[index] = i + 1;
        g.x = first + index * 85;
        g.snapped = true;
        g.y = 229;
      }
      break;
    }
    case "mallet":
      if (dy > 42) d.mallets[i] = 0;
      break;
    case "boat":
      d.boats[i] = clamp(d.boats[i] - dy, 0, 191);
      break;
  }
  return { d, g };
}
export function release(q, original, d, g) {
  if (!g.moved) {
    const i = g.index;
    if (g.role === "pipe") d.turns[i] = (d.turns[i] + 1) % (i === 1 ? 2 : 4);
    if (
      g.role === "boatLeaf" &&
      d.phase === "math" &&
      !d.out[i] &&
      !d.marks.includes(i)
    )
      d.marks.push(i);
    if (g.role === "mallet") d.mallets[i] = (d.mallets[i] % 2) + 1;
    if (g.role === "pool") {
      d.pool = i;
      d.pulse++;
      d.seen[i] = true;
    }
    if (g.role === "drum") {
      if (d.beats.every((n, j) => n === q.hits[j]))
        d.encore = (d.encore || 0) + 1;
      d.beats[i] = Math.min(d.beats[i] + 1, q.hits[i]);
      if (d.beats.every((n, j) => n === q.hits[j])) d.actions++;
    }
  }
  if (d.phase === "action" && g.moved) {
    if ([82, 83, 84].includes(q.level) && d.travel >= 440) d.actions++;
    if (q.level === 85 && Math.abs(d.rotation - original.rotation) > 24)
      d.actions++;
    if (q.level === 86 && d.boats.every((x) => x >= 145)) d.actions++;
    if (q.level === 81 && d.travel > 210) d.actions++;
  }
  if (JSON.stringify(d) === JSON.stringify(original)) return false;
  d.operations++;
  return true;
}

export function restoreDock(q, saved) {
  const blank = dockDraft(q);
  if (!saved) return blank;
  if (
    saved.kind !== "dock" ||
    saved.version !== 1 ||
    (saved.questionId && saved.questionId !== q.id) ||
    (saved.variant !== undefined && saved.variant !== q.variant)
  )
    throw Error("码头存档与题目不一致，请保留备份。");
  const d = { ...blank, ...saved };
  for (const key of [
    "turns",
    "out",
    "places",
    "mallets",
    "boats",
    "seen",
    "beats",
  ]) {
    const length =
      q.level === 87 && key === "places" && d.phase !== "free"
        ? 8
        : blank[key].length;
    if (!Array.isArray(d[key]) || d[key].length !== length)
      throw Error("码头草稿缺少物件，请保留备份。");
  }
  return d;
}
