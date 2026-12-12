const cards = [
  [
    "宾果的野餐路",
    "压泥 · 铺转角",
    "bingo",
    "方砖覆盖与守恒",
    "把方石压进泥里，再拿起来看看。",
    "牵着宾果沿着石头走，去篮子那里野餐！",
    "看看哪里还露着泥。没用完的石头留在岸上。",
    "把泥路全铺上方石，一块压一块可不行。",
    "把石头拖到泥路，拿回来就能重摆。",
  ],
  [
    "布鲁伊扳道岔",
    "扳轨道 · 分车",
    "bluey",
    "两路分配",
    "上下扳道岔，推车过去，还能倒回来。",
    "把栏杆向上拉，让小车去接伙伴！",
    "一只小熊要坐一辆车。推错了，把车拉回来。",
    "给两边的小熊分车，每只熊都要有一辆。",
    "选好道岔，再把左边的小车往前推。",
  ],
  [
    "宾果滚车轮",
    "滚轮胎 · 比轮迹",
    "bingo",
    "同单位求差",
    "来回滚车轮，看看轮子留下的印。",
    "把轮子往前滚，让两排轮印一样长！",
    "从短的一排末尾开始，看看还差几格。",
    "短的这排要追上去，还要滚几格？",
    "在下面滚小轮子，用新轮印表示差几格。",
  ],
  [
    "爸爸的拱门",
    "搭拱 · 试车",
    "dad",
    "镜像与净空",
    "把拱块放到石墩上，换高的矮的试一试。",
    "把大车推到拱门另一头！",
    "看看车顶的高度，还有拱块弯向哪边。",
    "搭一对弯向中间的高拱块，让大车也能通过。",
    "拖拱块上石墩，换一块试试。",
  ],
  [
    "宾果的磁力拖车",
    "接挂 · 比车厢",
    "bingo",
    "数量差与长度辨析",
    "拖车头靠近车厢，吸住了再拉回来！",
    "拉走多出来的车厢，去接小熊！",
    "先一上一下配成对，再挪多的。",
    "把上面多的车厢挂到小车头后面，让两排一样多。",
    "把上排车厢拖到下面的车头旁。还能放回去。",
  ],
  [
    "妈妈的停车台",
    "转车头 · 开进车库",
    "chilli",
    "旋转与方向",
    "捏住盘边的小把手，转一转小车。",
    "往车头灯的方向推，开进车库！",
    "看看车灯在哪一头，再找打开门的车库。",
    "转动圆台，让车头对着开门的车库。",
    "抓紧圆台边的小把手，绕着圆心转。",
  ],
  [
    "月团团的倒牌路",
    "扶牌 · 推倒",
    "bingo",
    "等距与接续",
    "推一下第一块牌。倒下了，还能拉回来。",
    "推第一块，看木牌能不能一路倒到小兔那儿！",
    "相邻两块隔一小段，量量空档够放几块。",
    "把空档补好，让木牌隔得一样远。",
    "把下面的木牌拖上来。小木尺也能挪。",
  ],
];
export const trackStories = Object.fromEntries(
  cards.map(
    (
      [title, subtitle, character, tag, free, action, hint, prompt, gesture],
      i,
    ) => [
      95 + i,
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
        ending: "小车道通了！",
      },
    ],
  ),
);
export const trackAudio = () => cards.flatMap((c) => c.slice(4));
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const compass = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export function trackVariants(level) {
  const { tag, prompt, gesture } = trackStories[level];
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
      case 95: {
        const rows = [
          [0, 0, 0, 1, 1],
          [1, 1, 0, 0, 0],
          [0, 0, 1, 1],
          [1, 1, 1, 0],
        ][v];
        const spots = [];
        rows.forEach((row, i) => {
          if (i && row !== rows[i - 1])
            spots.push([277 + (i - 1) * 109, 111 + row * 109]);
          spots.push([277 + i * 109, 111 + row * 109]);
        });
        return [{ ...q, spots, answer: spots.length }];
      }
      case 96: {
        const orders = [
          [1, 2],
          [2, 1],
          [3, 2],
          [2, 3],
        ][v];
        return [{ ...q, orders, answer: orders }];
      }
      case 97: {
        const sizes = [
          [5, 3],
          [6, 2],
          [4, 3],
          [5, 2],
        ][v];
        return [{ ...q, sizes, reverse: v % 2, answer: sizes[0] - sizes[1] }];
      }
      case 98: {
        const blocks = [
          [1, 0, 3, 2],
          [2, 3, 0, 1],
          [0, 2, 1, 3],
          [3, 1, 2, 0],
        ][v];
        return [
          { ...q, blocks, answer: [blocks.indexOf(2), blocks.indexOf(3)] },
        ];
      }
      case 99: {
        const counts = [
          [4, 2],
          [5, 4],
          [6, 3],
          [5, 2],
        ][v];
        return [{ ...q, counts, answer: counts[0] - counts[1] }];
      }
      case 100:
        return [{ ...q, initial: [1, 3, 0, 2][v], answer: v }];
      case 101: {
        const initial = [
          [0, 1, 2, 4, 5, 6, 7],
          [0, 1, 4, 5, 6, 7],
          [0, 1, 2, 6, 7],
          [0, 1, 2, 3, 4, 7],
        ][v];
        return [
          {
            ...q,
            initial,
            answer: Array.from({ length: 8 }, (_, i) => i).filter(
              (i) => !initial.includes(i),
            ),
          },
        ];
      }
    }
  });
}
export function trackDraft(q) {
  return {
    kind: "track",
    version: 1,
    questionId: q.id,
    variant: q.variant,
    phase: "free",
    operations: 0,
    attempts: 0,
    actions: 0,
    hint: 0,
    activeMs: 0,
    places: Array(
      {
        95: 7,
        96: q.orders?.[0] + q.orders?.[1],
        98: 4,
        99: q.counts?.[0],
        101: 4,
      }[q.level] || 0,
    ).fill(-1),
    imprints: [],
    order: Array.from({ length: q.counts?.[0] || 0 }, (_, i) => i),
    side: 0,
    units: 0,
    angle: q.initial && q.level === 100 ? q.initial : 0,
    ruler: 320,
    travel: 0,
    gates: [0, 0],
    step: 0,
  };
}
export function restoreTrack(q, saved) {
  const blank = trackDraft(q);
  if (!saved) return blank;
  if (
    ["kind", "version", "questionId", "variant"].some(
      (k) => saved[k] !== blank[k],
    ) ||
    !Array.isArray(saved.places) ||
    saved.places.length !== blank.places.length ||
    !Array.isArray(saved.imprints)
  )
    throw Error("车道记录不一致，请保留备份。");
  return { ...blank, ...saved };
}
export const capture = ({
  order,
  travel,
  places,
  imprints,
  side,
  units,
  angle,
  ruler,
}) => ({
  order,
  travel,
  places,
  imprints,
  side,
  units,
  angle,
  ruler,
});
export function trackAnswer(q, d) {
  switch (q.level) {
    case 95:
    case 99:
      return d.places.filter((n) => n >= 0).length;
    case 96:
      return [0, 1].map((s) => d.places.filter((k) => k === s).length);
    case 97:
      return d.units;
    case 98:
      return [0, 1].map((j) => d.places.indexOf(j));
    case 100:
      return d.angle;
    case 101:
      return d.places.filter((n) => n >= 0).sort((a, b) => a - b);
  }
}
export function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    const blank = trackDraft(q);
    Object.assign(d, capture(blank), { travel: 0, phase: "math" });
  } else if (d.phase === "math") {
    const k = JSON.stringify(trackAnswer(q, d));
    if (d.lastSubmission === k) return false;
    d.lastSubmission = k;
    if (q.level === 101) d.travel = 0;
    d.attempts++;
    if (k === JSON.stringify(q.answer)) d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
export const trail = (q) => [
  [168, q.spots[0][1]],
  ...q.spots,
  [q.spots.at(-1)[0] + 109, q.spots.at(-1)[1]],
];
export function wagonX(q, d, i) {
  const k = d.order.filter(
    (rank, j) => d.places[j] < 0 && rank < d.order[i],
  ).length;
  const paired = q.counts[1] - 1;
  return 233 + 177 * Math.min(k, paired) + 105 * Math.max(k - paired, 0);
}
// Approximate a falling row with hinged boards. A 1.5 step gap (150)
// exceeds a 134-unit board. Shorter gaps transmit the motion sooner.
export function fallAngles(line, progress) {
  const deg = Math.PI / 180;
  const angles = {};
  let start = 0;
  line.forEach((x, i) => {
    if (i && x - line[i - 1] > 1) start = Infinity;
    angles[x] = Math.min(x === 7 ? 35 : 67, Math.max(0, progress - start) * 67);
    if (i + 1 < line.length) start += line[i + 1] - x;
  });
  // Bound the leading edge by the next board's current tilt and thickness.
  for (let i = line.length - 2; i >= 0; i--) {
    const x = line[i],
      y = line[i + 1],
      next = angles[y] * deg;
    if (y - x > 1) continue;
    const bound = next + Math.asin(((y - x) * 100 * Math.cos(next) - 30) / 134);
    angles[x] = Math.max(0, Math.min(angles[x], bound / deg));
  }
  return angles;
}
export const postX = (i) => 196 + i * 100;
export const turnPoint = (angle, r) => [
  539 + Math.cos((angle * Math.PI) / 2) * r,
  237 + Math.sin((angle * Math.PI) / 2) * r,
];
export function previewMove(q, old, grip, p) {
  const d = { ...old, places: [...old.places], imprints: [...old.imprints] },
    g = { ...grip };
  if (!g.moved) return { d, g };
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y,
    i = g.index;
  const x = g.ox + dx,
    y = g.oy + dy;
  g.x = x;
  g.y = y - 24;
  switch (g.role) {
    case "stone": {
      const j = q.spots.findIndex(
        ([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - g.y)) <= 54.5,
      );
      if (j >= 0 && !d.places.includes(j)) g.slot = j;
      break;
    }
    case "walk": {
      const route = trail(q);
      const j = route.findIndex(
        ([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) <= 54.5,
      );
      const prev = grip.lastStep ?? d.step;
      if (j >= 0 && Math.abs(prev - j) <= 1) grip.lastStep = j;
      d.step = grip.lastStep ?? d.step;
      if (j < 0) g.splash = true;
      d.actions = Number(d.step === route.length - 1);
      break;
    }
    case "lever":
      d.side = clamp(old.side + dy / 150, 0, 1);
      break;
    case "car":
      if (d.places[i] < 0 && dx > 130) g.slot = d.side;
      else if (d.places[i] >= 0 && dx < -110) g.slot = -1;
      break;
    case "tire":
      d.units = clamp(
        old.units + (dx / 88) * (q.reverse ? -1 : 1),
        0,
        d.phase === "free" ? 7 : 7 - q.sizes[1],
      );
      break;
    case "probe": {
      const sample = q.variant < 2 ? [2, 3, 1, 0] : [0, 1, 3, 2];
      const clear = [0, 1].every(
        (side) => (sample[d.places.indexOf(side)] ?? 2) >= 2,
      );
      d.probe = clamp((old.probe || 0) - dy, 0, clear ? 161 : 48);
      break;
    }
    case "arch":
      if (g.y >= 86 && g.y < 301 && x >= 249 && x <= 825)
        g.slot = x < 537 ? 0 : 1;
      break;
    case "magnet":
      d.travel = clamp(old.travel + dx, 0, 258);
      d.linked = d.travel === 258 || !!old.linked;
      break;
    case "wagon":
      if (g.y > 303 && g.y < 466 && x > 154 && x < 915) g.slot = 1;
      else if (g.y > 22 && g.y < 170) {
        const other = old.places.findIndex(
          (n, j) => n < 0 && Math.abs(wagonX(q, old, j) - x) < 53,
        );
        if (x > 145 && x < 960) {
          g.slot = -1;
          if (other >= 0 && old.places[i] < 0) {
            d.order = [...old.order];
            d.order[other] = old.order[i];
            d.order[i] = old.order[other];
          }
        }
      }
      break;
    case "turn": {
      const angle = (a) => (Math.atan2(a.y - 237, a.x - 539) * 2) / Math.PI;
      if (Math.hypot(p.x - 539, p.y - 237) > 43)
        d.angle = (old.angle + angle(p) - angle(g.start) + 8) % 4;
      break;
    }
    case "domino": {
      const j = Math.round((x - 196) / 50) / 2;
      if (
        j >= 0 &&
        j <= 7 &&
        j >= q.answer[0] - 0.5 &&
        j <= q.answer.at(-1) + 0.5 &&
        Math.abs(g.y - 184) < 91 &&
        !q.initial.includes(j) &&
        !d.places.includes(j)
      )
        g.slot = j;
      break;
    }
    case "ruler":
      d.ruler = clamp(old.ruler + dx, 191, 835);
      break;
    case "trial":
    case "cascade":
      d.travel = clamp(old.travel + dx, 0, old.phase === "free" ? 88 : 176);
      break;
    case "drive": {
      if (q.level === 96) {
        d.gates = [...old.gates];
        d.gates[i] = clamp(old.gates[i] - dy, 0, 148);
        if (d.gates[i] >= 140) d.gates[i] = 148;
        break;
      }
      const [u, v] =
        q.level === 100
          ? compass[q.answer]
          : [96, 98].includes(q.level)
            ? [0, -1]
            : [q.level === 97 && q.reverse ? -1 : 1, 0];
      d.travel = clamp(old.travel + u * dx + v * dy, 0, driveLength(q));
      break;
    }
  }
  if (
    ["domino", "stone", "arch"].includes(g.role) &&
    g.y > 348 &&
    g.y < 466 &&
    x > 120 &&
    x < 985
  )
    g.slot = -1;
  return { d, g };
}
export function driveLength(q) {
  return (
    { 96: 148, 97: q.answer * 88, 98: 168, 99: 295, 100: 168 }[q.level] || 176
  );
}
export function release(q, old, d, g) {
  if (!g.moved) return false;
  const i = g.index;
  if (["stone", "car", "arch", "wagon", "domino"].includes(g.role)) {
    if (g.slot == null) return false;
    if (g.role === "arch" && g.slot >= 0) {
      const j = d.places.indexOf(g.slot);
      if (j >= 0) d.places[j] = d.places[i];
    }
    d.places[i] = g.slot;
    if (g.role === "domino") d.travel = 0;
    if (g.role === "stone" && g.slot >= 0 && !d.imprints.includes(g.slot))
      d.imprints.push(g.slot);
  }
  d.side = Math.round(d.side);
  d.units = Math.round(d.units);
  d.angle = Math.round(d.angle) % 4;
  if (d.phase === "action" && g.role !== "walk") {
    const limit = driveLength(q);
    if (d.travel >= limit * 0.9) d.travel = limit;
    d.actions =
      q.level === 96
        ? Number(d.gates.every((x) => x === 148))
        : Number(d.travel === limit);
  }
  if (JSON.stringify(d) === JSON.stringify(old)) return false;
  d.operations++;
  return true;
}
