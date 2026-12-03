export const homeWorkshopStories = {
  10: {
    title: "水果坡道",
    subtitle: "拨坡口 · 接水果",
    character: "bingo",
    intro: "拨一拨坡道下的把手，水果会滑进篮子。也能把水果拖到另一边。",
    bridge: "第一篮水果送去野餐布啦！换两个篮子，再玩一次。",
    ending: "水果都放好啦！爸爸和宾果一起把篮子端上野餐桌。",
  },
  11: {
    title: "花盆水渠",
    subtitle: "拨水闸 · 浇两盆花",
    character: "dad",
    intro: "把水闸拨向一边，再按一下水泵，看看水流到哪盆。",
    bridge: "这一对花喝好水啦！换两盆花，再来看看哪一盆需要水。",
    ending: "两边的花喝得一样多，一起开花啦！",
  },
  12: {
    title: "小车送货",
    subtitle: "拖车 · 抬车斗",
    character: "dad",
    intro: "把木箱拖进车斗。开到门口，掀起车斗卸一箱。",
    bridge: "星星门收到木箱啦！下一趟，月亮门也要送到。",
    ending: "木箱都送到啦！我们开着空车回家。",
  },
  13: {
    title: "滚印饼干",
    subtitle: "推滚轮 · 分饼干",
    character: "bingo",
    intro: "拖着带把手的滚轮，在面团上来回滚。压出来的饼干可以分给爸爸和宾果。",
    bridge: "第一盘饼干端去茶桌了！再滚一批，这次爸爸想多吃两块。",
    ending: "烤好的饼干上桌啦！一起开动吧。",
  },
  14: {
    title: "玩具升降台",
    subtitle: "拉升降台 · 搬小熊",
    character: "bingo",
    intro: "把小熊装进升降台。拖把手，上下同向走。到站后把小熊送到地毯上。",
    bridge: "小熊已经上台啦！下一场要留一些小熊在楼上等一等。",
    ending: "两层的小熊都到位啦，玩具剧场开演！",
  },
};

const say = (n) =>
  ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"][n];

export function workshopQuestion(level, variant, index) {
  const alt = (variant + index) % 4;
  if (level === 10) {
    const left = index ? 2 + (alt % 3) : 4 + (alt % 2);
    const right = index ? 1 + (alt % 2) : null;
    const starting = index ? 0 : 1 + (alt % 2);
    return {
      type: "chute",
      tag: index ? "分配数量" : "补足",
      initial: 8,
      starting,
      answer: [left, right],
      prompt: index
        ? `给爸爸的篮子放${say(left)}个水果，给宾果的篮子放${say(right)}个。`
        : `爸爸的篮子已经有${say(starting)}个水果。把这个篮子补到${say(left)}个。`,
    };
  }
  if (level === 11) {
    const amount = [3, 4, 5, 4][alt];
    const starting = index ? [amount - 1, 0] : [1, amount - 1];
    return {
      type: "channel",
      tag: "等量与补足",
      initial: amount * 2,
      starting,
      answer: [amount, amount],
      prompt: `用完这些水，让两盆花喝得一样多。左边已经有${say(starting[0])}滴，右边有${say(starting[1])}滴。`,
    };
  }
  if (level === 12) {
    const left = 2 + (alt % 2),
      right = index ? 1 + (variant % 3) : 0;
    return {
      type: "delivery",
      tag: "分配数量",
      initial: left + right + 2,
      answer: [left, right],
      single: !index,
      prompt: index
        ? `给星星门送${say(left)}箱，给月亮门送${say(right)}箱。`
        : `星星门在等${say(left)}个木箱。把木箱送到门口。`,
    };
  }
  if (level === 13) {
    const right = index ? 1 + (alt % 3) : 2 + (alt % 3);
    const left = right + (index ? 2 : 0);
    return {
      type: "roller",
      tag: index ? "相差数量" : "等量分配",
      initial: left + right,
      answer: [left, right],
      difference: index ? 2 : 0,
      prompt: index
        ? `把${say(left + right)}块饼干都分完。爸爸要比宾果多两块。`
        : `把${say(left + right)}块饼干都分完。爸爸和宾果要一样多。`,
    };
  }
  const initial = 5 + (alt % 3),
    down = 2 + (alt % 2);
  return {
    type: "lift",
    tag: index ? "减法变化" : "对应数量",
    initial,
    answer: [initial - down, down],
    remaining: !!index,
    prompt: index
      ? `楼上一共有${say(initial)}只小熊。送一些到楼下，楼上留下${say(initial - down)}只。`
      : `把${say(down)}只小熊从楼上送到楼下的地毯上。`,
  };
}

export function workshopDraft(q, stage) {
  const free = stage % 2 === 0;
  const starting = q.type === "chute" ? [q.starting, 0] : q.starting || [0, 0];
  const size = q.type === "lift" && free && stage === 0 ? 1 : q.initial;
  const items = Array.from({ length: size }, (_, i) => {
    if (q.type === "roller") return "raw";
    if (q.type === "lift") return "left";
    if (!free && i < starting[0]) return "left";
    if (!free && i < starting[0] + starting[1]) return "right";
    return "stock";
  });
  return {
    items,
    side: 0,
    truckX: 338,
    liftY: 229,
    solved: false,
    attempts: 0,
    operations: 0,
    activeMs: 0,
  };
}

export const workshopAnswer = (draft) =>
  ["left", "right"].map(
    (place) => draft.items.filter((item) => item === place).length,
  );

export const workshopCorrect = (q, answer) =>
  q.answer.every((n, i) => n === null || n === answer[i]);
