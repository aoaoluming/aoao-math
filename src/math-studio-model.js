export const studioStories = {
  21: {
    title: "野餐布下的点心",
    subtitle: "掀手帕 · 猜藏了几块",
    intro:
      "宾果要变个点心魔术。拉手帕的布角，掀开，再盖回去。小篮里的点心也可以摆着玩。",
    bridge: "爸爸换了一盘点心。你可以自己掀布玩，也可以等摆好猜测再摇铃。",
    ending: "魔术揭晓啦，藏起来的点心和看得见的点心一起摆上野餐桌！",
  },
  22: {
    title: "滚球小实验",
    subtitle: "猜落点 · 推球 · 摆记录珠",
    intro:
      "从高处或低处放球，先给你猜的落点插旗，再推球。球停下了，把弹出来的紫珠拖进同样标记的珠管。",
    bridge: "宾果换了坡道上的起点。还是这颗球，我们再试一次！",
    ending: "小实验做完啦！爸爸和宾果把每次滚到哪里都记了下来。",
  },
  23: {
    title: "会亮的彩灯串",
    subtitle: "挂星星和圆灯 · 拉绳点亮",
    intro:
      "把黄星灯和紫圆灯挂上去。怎么挂都可以，拉一下绳子，看灯一颗一颗亮起来！",
    bridge: "宾果又挂了一串。这次看清每一组有几颗，再把后面的灯接起来。",
    ending: "彩灯一颗接一颗亮起来，布鲁伊和宾果一起开了灯光小派对！",
  },
};

const say = (n) => ["零", "一", "两", "三", "四", "五", "六", "七", "八"][n];

export const studioLines = {
  guess: "先碰一下你猜的落点，插上一面小旗。",
  roll: "现在把球往坡下推吧。",
  bead: "球停住了。把紫珠拖进和停球位置标记一样的珠管。",
  compare: "比一比两根珠管。点珠子更多的那边，一样多就点中间，再确认。",
  snack: "从小篮拿点心摆到小碟里。你猜藏了几块，就摆几块，再摇铃。",
  lights: "还空着灯座。把灯都挂上，再拉一下灯绳。",
  snackRetry: "这次猜的数量还不一样。再数一数，摆好以后摇铃。",
  rollRetry: "再数数两根珠管。点珠子更多的那边，一样多就点中间。",
  lightsRetry: "这盏灯闪了一下。换一盏试试，再拉灯绳。",
};

export const studioRetry = {
  cloth: studioLines.snackRetry,
  "roll-trials": studioLines.rollRetry,
  "light-pattern": studioLines.lightsRetry,
};

export function studioQuestion(level, variant, index) {
  if (level === 21) {
    const initial = 4 + variant + index;
    const visible = 1 + ((variant + 2 * index) % 3);
    return {
      type: "cloth",
      tag: "部分与整体",
      initial,
      visible,
      answer: [initial - visible],
      prompt: `盘里一共有${say(initial)}块点心。外面看得见${say(visible)}块，手帕下藏了几块？在小碟摆出你猜的数量，再摇铃。`,
    };
  }
  if (level === 22) {
    const plans = index
      ? [
          [1, 0],
          [0, 0, 1],
          [0, 1, 1, 0],
          [1, 0, 1],
        ]
      : [
          [0, 1, 0],
          [1, 0],
          [1, 0, 1],
          [0, 1, 0, 1],
        ];
    const plan = plans[variant];
    const far = plan.filter(Boolean).length;
    const near = plan.length - far;
    return {
      type: "roll-trials",
      tag: "实物记录与比较",
      initial: plan.length,
      plan,
      answer: [near, far, near === far ? 2 : Number(far > near)],
      prompt: `从亮起来的球托试${say(plan.length)}次。先猜球会停在哪里，再推球，把每次的落点用紫珠记下来。最后看看哪根珠管的珠子更多，还是一样多。`,
    };
  }
  const first = (variant + index) % 2;
  const unit = index ? [first, 1 - first, 1 - first] : [first, 1 - first];
  const firstRow = variant < 2 ? unit.length * 2 : unit.length * 2 - 1;
  const fixed = Array.from(
    { length: firstRow },
    (_, i) => unit[i % unit.length],
  );
  const answer = Array.from(
    { length: unit.length },
    (_, i) => unit[(i + firstRow) % unit.length],
  );
  return {
    type: "light-pattern",
    tag: index ? "三件一组的规律" : "两件一组的规律",
    initial: fixed.length,
    fixed,
    answer,
    prompt: index
      ? "看看灯是怎么三颗三颗重复的。接着往下挂，挂好就拉灯绳。"
      : "看看灯是怎么两颗两颗重复的。接着往下挂，挂好就拉灯绳。",
  };
}

export function studioDraft(q, stage) {
  const free = stage % 2 === 0;
  return {
    ...(q.type === "cloth"
      ? { peek: false, open: false, guess: 0 }
      : q.type === "roll-trials"
        ? {
            start: free ? 1 : q.plan[0],
            prediction: null,
            pending: null,
            records: [],
            comparison: null,
          }
        : {
            sockets: Array(free ? 8 : q.answer.length).fill(null),
            lit: false,
            stopAt: null,
          }),
    free,
    solved: false,
    attempts: 0,
    operations: 0,
    activeMs: 0,
  };
}

export function studioAnswer(q, d) {
  if (q.type === "cloth") return [d.guess];
  if (q.type === "light-pattern") return [...d.sockets];
  return [
    d.records.filter((n) => n === 0).length,
    d.records.filter((n) => n === 1).length,
    d.comparison,
  ];
}

export function studioNeeds(q, d) {
  if (q.type === "cloth") return d.guess ? null : studioLines.snack;
  if (q.type === "light-pattern")
    return d.sockets.includes(null) ? studioLines.lights : null;
  if (d.records.length >= q.plan.length)
    return d.comparison === null ? studioLines.compare : null;
  if (d.pending !== null) return studioLines.bead;
  return d.prediction === null ? studioLines.guess : studioLines.roll;
}

export function finishStudioAttempt(q, d) {
  if (q.type === "cloth" && d.solved) d.open = true;
  if (q.type === "light-pattern") {
    d.lit = true;
    d.stopAt = d.solved
      ? null
      : d.sockets.findIndex((value, i) => value !== q.answer[i]);
    if (!d.solved) d.peek = true;
  }
}
