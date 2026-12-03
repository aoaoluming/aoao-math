export const playroomStories = {
  16: {
    title: "后院软滚球",
    subtitle: "往前推球 · 扶起瓶子",
    intro:
      "用手指把软球往前推，看看它会碰倒哪只瓶子。倒下的瓶子可以拖回脚印扶起来。",
    bridge: "宾果换了一排瓶子。再推推球，这次看看还站着几只。",
    ending: "软滚球玩好啦！爸爸和宾果一起收球。",
  },
  17: {
    title: "爸爸和宾果的鼓",
    subtitle: "敲双鼓 · 数木片",
    intro:
      "想敲哪只鼓都可以。敲一下，鼓旁就滚出一片木片。多了可以把木片拖回原来的鼓。",
    bridge: "刚才的鼓声真好玩！这回两只鼓敲出不一样多的木片。",
    ending: "爸爸和宾果的鼓声合在一起，给全家演了一段！",
  },
  18: {
    title: "雨后搭木桥",
    subtitle: "拖长短木板 · 过河",
    intro: "把长短木板拖到河中间，从岸边接起来。想换木板就拖回岸上的布。",
    bridge: "小车过了第一座桥！第二处缺口也能用几块短板接起来。",
    ending: "桥接得刚刚好，小车带着野餐篮过河啦！",
  },
  19: {
    title: "手影小剧场",
    subtitle: "拖道具上夹子 · 滑灯",
    intro:
      "拖小兔和星星上幕布下的夹子，再滑滑小灯。想撤下哪个，就把下面的小道具拖回布上。",
    bridge: "兔子出场啦！下一场让兔子和星星一起演。",
    ending: "手影节目演完啦！爸爸和宾果一起鼓掌。",
  },
  20: {
    title: "玩具萝卜天平",
    subtitle: "拖玩具萝卜 · 让秤盘平衡",
    intro:
      "把木头玩具萝卜放到一边，看看秤往哪边沉。想再试，就把它拖回下面的布。",
    bridge: "两边一样重啦！这次把布上和秤盘里的萝卜都分好。",
    ending: "天平平平的，两边的玩具萝卜分好啦！",
  },
};

const say = (n) =>
  ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"][n];

export function playroomQuestion(level, variant, index) {
  const alt = (variant + index) % 4;
  if (level === 16) {
    const initial = 5 + alt,
      target = 2 + (variant % 3);
    return {
      type: "pins",
      tag: index ? "剩余数量" : "对应数量",
      initial,
      standing: !!index,
      answer: [target],
      prompt: index
        ? `一共有${say(initial)}只瓶子。推球，让${say(target)}只瓶子还站着。`
        : `推球，碰倒${say(target)}只瓶子。倒多了，可以扶起来。`,
    };
  }
  if (level === 17) {
    const right = 2 + (alt % 3),
      left = right + (index ? 2 : alt % 2);
    return {
      type: "drums",
      tag: index ? "相差数量" : "分组数量",
      initial: left + right,
      answer: [left, right],
      difference: !!index,
      prompt: index
        ? `把${say(left + right)}片木片都敲出来。爸爸的鼓比宾果多两片。`
        : `爸爸的鼓敲出${say(left)}片木片，宾果的鼓敲出${say(right)}片木片。先敲哪只都可以。`,
    };
  }
  if (level === 18) {
    const base = index ? 0 : 1 + (alt % 2),
      capacity = 5 + (alt % 2) + Number(alt === 3);
    const wanted = index ? (alt % 2 ? 3 : 2) : null;
    return {
      type: "bridge",
      tag: index ? "长度与件数" : "补足长度",
      initial: base,
      capacity,
      parts: alt % 2 ? [2, 1, 3, 2, 4, 1] : [1, 3, 2, 4, 2, 1],
      answer: [capacity, wanted],
      prompt: index
        ? `只用${say(wanted)}块木板，把桥从这边搭到对岸。`
        : `河上已经铺了${say(base)}格。把木桥接满，让小车能过河。`,
    };
  }
  if (level === 19) {
    const rabbits = 1 + (alt % 3),
      stars = index ? 1 + (variant % 2) : null;
    return {
      type: "shadow",
      tag: index ? "分组数量" : "对应数量",
      initial: 8,
      answer: [rabbits, stars],
      prompt: index
        ? `让${say(rabbits)}只小兔和${say(stars)}颗星星上台。滑小灯，还能看它们的影子变大变小。`
        : `让${say(rabbits)}只小兔上台。把道具拖到幕布下面的夹子上。`,
    };
  }
  const n = 3 + (alt % 3);
  return {
    type: "scales",
    tag: index ? "总量与等分" : "等量补足",
    initial: index ? n * 2 : n * 2 + 1,
    starts: index ? [0, 0] : [n, 1],
    answer: [n, n],
    total: !!index,
    prompt: index
      ? `把${say(2 * n)}个玩具萝卜都放到秤上，两边要一样重。`
      : `左盘有${say(n)}个玩具萝卜，右盘补到和左盘一样多。`,
  };
}

export function playroomDraft(q, stage) {
  const free = stage % 2 === 0;
  const fixed = free && q.type === "scales" ? [0, 0] : q.starts;
  return {
    items: Array.from({ length: q.initial }, (_, i) =>
      fixed && i < fixed[0]
        ? "left"
        : fixed && i < fixed[0] + fixed[1]
          ? "right"
          : "stock",
    ),
    planks: [],
    clips: {},
    lamp: 500,
    solved: false,
    attempts: 0,
    operations: 0,
    activeMs: 0,
  };
}

export function playroomAnswer(q, d) {
  const count = (place) => d.items.filter((item) => item === place).length;
  if (q.type === "pins")
    return [q.standing ? q.initial - count("down") : count("down")];
  if (q.type === "bridge")
    return [
      q.initial + d.planks.reduce((n, i) => n + q.parts[i], 0),
      d.planks.length,
    ];
  if (q.type === "shadow")
    return [0, 1].map(
      (type) =>
        d.items.filter((p, i) => i % 2 === type && p === "stage").length,
    );
  return ["left", "right"].map(count);
}

export const playroomCorrect = (q, answer) =>
  q.answer.every((n, i) => n === null || n === answer[i]);
