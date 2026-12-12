const cards = [
  [
    "宾果的手帕绳",
    "推撑杆 · 夹布角 · 摇绳",
    "bingo",
    "一对一与补足",
    "拉一拉右边的木杆，看看手帕！",
    "抓住绳环，上下摇！和宾果玩躲猫猫。",
    "从一条手帕开始，看看它左右两个上角。",
  ],
  [
    "会喝水的海绵",
    "压海绵 · 调水珠 · 冲架子",
    "dad",
    "补成等量",
    "把海绵拉到杯子上，按一下挤水。",
    "把杯口拉向木架，冲掉泥点吧！",
    "从两杯的底下开始，一排一排比。",
  ],
  [
    "袜子卷起来",
    "翻袜口 · 配花纹 · 滚袜卷",
    "bluey",
    "配对与剩余",
    "捏住袜口向上翻，看看里面的花纹。",
    "推一推袜子卷，滚给家人！",
    "看看袜子上的花纹，条纹和小圆点一样吗？",
  ],
  [
    "妈妈的浴巾",
    "沿杆拉布 · 量宽窄 · 遮雨",
    "chilli",
    "同单位测量",
    "拉着浴巾边，左右铺开又收起。",
    "把浴巾拉开，帮妈妈挡住雨！",
    "从木杆的一头开始，一小段一小段数。",
  ],
  [
    "布鲁伊的口袋",
    "转布贴 · 补缺口 · 逗手偶",
    "bluey",
    "旋转与覆盖",
    "抓着布贴的耳朵，绕着中心转。",
    "拉开口袋，让小手偶探头！",
    "看看布贴的尖角和破洞的尖角，朝着哪边？",
  ],
  [
    "月团团看风旗",
    "吹风 · 记方向 · 拉凉帘",
    "bingo",
    "观察与记录",
    "左右拨风扇，看看旗子往哪边飘。",
    "把帘子往下拉，让月团团乘凉。",
    "回想每次旗尖指向哪边，先看第一次。",
  ],
  [
    "推着衣篮过门",
    "推车 · 换方向 · 数衣物",
    "dad",
    "数量守恒",
    "推车试试。碰到门帘，轻拨衣服换方向。",
    "把自己的衣篮推过门，送去野餐！",
    "把衣服从左到右点一遍。转方向会拿走衣服吗？",
  ],
];
export const courtyardStories = Object.fromEntries(
  cards.map(([title, subtitle, character, tag, free, action, hint], i) => [
    74 + i,
    {
      title,
      subtitle,
      character,
      tag,
      free,
      action,
      hint,
      ending: "衣院收拾好啦，去看看月团团吧！",
    },
  ]),
);
const numbers = ["零", "一", "两", "三", "四", "五", "六", "七", "八"];
export const courtyardLines = {
  undo: "想退回上一步，就点弯箭头。",
  retry: "再试试看。东西都在，可以挪回去。",
  play: "还可以接着玩。准备好了，点小脚印吧！",
  check: "摆好了，就点对勾。想改一改，可以拿回来。",
  end: "好啦！点小房子回家，或者再玩一次。",
  gust: "点风车看风，再把树叶放到旗子飘去的那边。",
  peg: "捏木夹，往上夹。想拿下来，就拖回木盘。",
  sponge: "把海绵拉到杯子上方。按一下挤水，往上拉杯里的水珠能吸回来。",
  roll: "把花纹一样的袜子叠在一起，单只的放进小篮。拖回来能拆开。",
  length: "沿着木杆拉布尺，再点想用的那根木杆。",
  patch: "抓着小耳朵转，两个布贴都要盖住破洞。",
  cart: "横着拨一拨，再一件一件点衣服。往下拉能拿掉小标记。",
};
function question(level, variant) {
  const story = courtyardStories[level];
  const gesture =
    courtyardLines[
      ["peg", "sponge", "roll", "length", "patch", "gust", "cart"][level - 74]
    ];
  const q = {
    gesture,
    id: `A${level}-Q1`,
    level,
    variant,
    version: 1,
    tag: story.tag,
  };
  const flip = variant % 2;
  switch (level) {
    case 74: {
      const count = 2 + flip;
      const clipped = variant < 2 ? [] : [variant % (count * 2)];
      return {
        ...q,
        count,
        clipped,
        answer: count * 2,
        prompt: `这里有${numbers[count]}条手帕。每条手帕的两个上角，各夹一个木夹吧。`,
      };
    }
    case 75: {
      const n = 2 + Math.floor(variant / 2);
      const cups = flip ? [n, 1] : [0, n];
      return {
        ...q,
        cups,
        answer: "两杯各有水珠，一样多",
        prompt: "帮爸爸给两杯都装上水珠，让两边一样多。",
      };
    }
    case 76: {
      const socks = [
        [0, 1, 0],
        [1, 0, 0],
        [1, 0, 1],
        [0, 1, 1],
      ][variant];
      return {
        ...q,
        socks,
        answer: socks.findIndex(
          (x) => socks.indexOf(x) === socks.lastIndexOf(x),
        ),
        prompt: "两只花纹一样的袜子卷成一双。单只的放到小篮里。",
      };
    }
    case 77: {
      const n = 4 + Math.floor(variant / 2);
      const lengths = flip ? [n, n - 1] : [n - 1, n];
      return {
        ...q,
        lengths,
        answer: flip ? 0 : 1,
        prompt: `浴巾有${numbers[n]}小段宽。选一根刚好能挂下它的杆吧。`,
      };
    }
    case 78:
      return {
        ...q,
        answer: [variant, (variant + 1) % 4],
        prompt: "帮布鲁伊转一转两块布贴，盖好两个破洞。",
      };
    case 79:
      return {
        ...q,
        answer: [Math.floor(variant / 2), flip],
        prompt: "看两次风。每次用一片树叶，记下旗子往哪边飘。",
      };
    case 80: {
      const count = 2 + variant;
      return {
        ...q,
        count,
        answer: count,
        prompt: "把衣服拨正，再点一件数一件。篮子里有几件？",
      };
    }
  }
}
export const courtyardVariants = (level) =>
  Array.from({ length: 4 }, (_, index) => [question(level, index)]);
export function courtyardDraft(q) {
  return {
    version: 3,
    phase: "free",
    attempts: 0,
    hint: 0,
    operations: 0,
    actions: 0,
    activeMs: 0,
    spread: 30,
    placements: [...(q.clipped || [])],
    cups: [0, 0],
    side: 0,
    exposed: [],
    pair: [],
    single: null,
    widths: [0, 0],
    choice: null,
    angles: [2, 3],
    gust: 0,
    seen: 0,
    records: [null, null],
    turned: false,
    marks: [],
    distance: 0,
    opening: 0,
  };
}
export function restoreCourtyard(q, saved) {
  // Keep local pilot drafts and attempts. Never mark a shirt for the child.
  if (!q.gesture) q.gesture = question(q.level, q.variant).gesture;
  const draft = { ...courtyardDraft(q), ...saved };
  if (q.level === 74 && draft.phase === "math")
    draft.spread = Math.max(42, draft.spread);
  // Placing leaves does not prove the second gust was played.
  if (q.level === 79) draft.seen = Math.max(draft.seen, draft.gust);
  draft.version = 3;
  if (saved && !saved.version) {
    if (q.level === 80 && draft.phase === "math") draft.choice = null;
    delete draft.lastSubmission;
  }
  return draft;
}
export function beginCourtyardMath(q, d) {
  d.phase = "math";
  if (q.level === 74) d.spread = Math.max(42, d.spread);
  if (q.level === 75) d.cups = [...q.cups];
  if (q.level === 76) d.exposed = [0, 1, 2];
  if (q.level === 77) d.widths = [0, 0];
  if (q.level === 78)
    d.angles = q.answer.map((angle, i) => (angle + 1 + i) % 4);
  if (q.level === 79) d.gust = 0;
  if (q.level === 80) {
    d.turned = false;
    d.distance = 0;
  }
}
export function courtyardAnswer(q, d) {
  switch (q.level) {
    case 74:
      return new Set(
        d.placements.filter(
          (slot) => Number.isInteger(slot) && slot >= 0 && slot < q.answer,
        ),
      ).size;
    case 75:
      return d.cups;
    case 76:
      return d.pair.length === 2 &&
        !d.pair.includes(d.single) &&
        q.socks[d.pair[0]] === q.socks[d.pair[1]]
        ? d.single
        : null;
    case 77:
      return d.choice;
    case 78:
      return d.angles;
    case 79:
      return d.records;
    case 80:
      return d.turned ? new Set(d.marks).size : null;
  }
}
export function courtyardCorrect(q, d) {
  if (q.level === 75) return d.cups[0] > 0 && d.cups[0] === d.cups[1];
  if (q.level === 79 && d.seen < 2) return false;
  return JSON.stringify(courtyardAnswer(q, d)) === JSON.stringify(q.answer);
}
export function courtyardAudio() {
  const lines = new Set(Object.values(courtyardLines));
  for (const [id, story] of Object.entries(courtyardStories)) {
    for (const key of ["free", "hint", "action"]) lines.add(story[key]);
    for (const [q] of courtyardVariants(+id)) lines.add(q.prompt);
  }
  return [...lines];
}
