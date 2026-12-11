export const familyStories = Object.fromEntries(
  [
    ["小池塘钓鱼", "跟鱼提钩 · 数数渔获", "fish", "add", "条小鱼"],
    ["草地手推球", "持续推球 · 撞瓶数剩下", "bowl", "subtract", "个球瓶"],
    ["纸飞机邮局", "拉风带滑翔 · 补齐邮包", "plane", "missing", "封信"],
    ["早餐翻煎饼", "锅铲翻面 · 两人一样多", "pan", "equal", "块煎饼"],
    ["弹珠斜坡", "拨动木板 · 弹珠滚进盒", "ramp", "add", "颗弹珠"],
    ["月光手电筒", "光锥带路 · 比较伙伴", "light", "difference", "只小动物"],
    ["旋旋果汁机", "绕圈摇柄 · 补足水果", "crank", "missing", "颗水果"],
    ["串珠小手链", "穿珠调位 · 部分与整体", "bead", "partition", "颗珠子"],
    ["积木小高塔", "轻放叠搭 · 合起来几块", "tower", "add", "块积木"],
    ["雨天音乐屋", "点敲滑奏 · 合并音块", "music", "add", "块音块"],
  ].map(([title, subtitle, route, type, material], i) => [
    64 + i,
    {
      title,
      subtitle,
      route,
      type,
      material,
      character: "bluey",
      ending: "和家人一起玩好啦！回家看看月团团吧。",
    },
  ]),
);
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
  "十一",
  "十二",
];
export const familyLines = {
  fish: "抓住大浮标，带鱼钩靠近小鱼。小鱼咬钩后，提起来，移到大木桶上方松手吧！",
  bowl: "按住大滚球，一直推着走！左右调一调，撞倒前面的球瓶。松手会慢慢停，再抓住就能接着推。",
  plane:
    "抓住飞机后面的大风带，按住就往前飞。上下拖，让飞机升高或降低，送到门廊吧！",
  pan: "握住锅铲，推到煎饼下面，往上挑翻个面。变金黄后，再铲起来，移到盘子上松手！",
  ramp: "抓住木板右边的大把手，上下拨，弹珠会顺着斜坡滚。反着拨还能滚回来！",
  light:
    "拿住长柄手电筒，找找眨眼睛的伙伴。照亮它，再慢慢把光往门廊带，让伙伴跟着光回家！",
  crank:
    "握住大圆球摇柄，绕着中间转圈圈。顺着转、反着转都可以，手停下来，果汁也停啦！",
  bead: "抓一颗大珠子，拖到绳头穿进去。沿绳子可以调位置，往下拖回珠盘，就能换一颗！",
  tower:
    "抓积木，跟着下面的小影子，轻轻放到塔顶。歪了会摇一摇，倒了也能拿起来重新搭！",
  music: "点点彩色音条，或者按住横着滑，弹一段自己的小曲子吧！",
  freeNext: "想继续玩就接着试。准备好了，点小脚印，帮家人做个小任务吧。",
  stock:
    "抓一件小实物，放进大垫子。轻点可以数，拖回小篮子可以调整。摆好后，按大门铃告诉爸爸！",
  equal:
    "把煎饼拖到爸爸和孩子的两个盘子里。轻点可以数，拖回去可以调整。分好后按大门铃！",
  wrong: "再看看实物，可以拖回去调整。准备好了，再按大门铃吧。",
  correct: "做好啦！实物已经准备好，接着和家人一起玩吧！",
  actionDone: "玩好啦！还可以接着试，或者点小脚印，继续故事。",
  ending: "和家人一起完成啦！赢来的胡萝卜，带回家给月团团吧！",
};
export function familyQuestion(level, variant, episode) {
  const story = familyStories[level],
    t = (variant + episode * 3) % 8;
  let a, b, answer, prompt;
  if (story.type === "add") {
    a = 1 + (t % 3);
    b = 1 + (Math.floor(t / 3) % 3);
    answer = a + b;
    prompt = `这边${words[a]}${story.material}，那边${words[b]}${story.material}，一共有几${story.material.slice(0, 1)}？`;
  }
  if (story.type === "subtract") {
    a = 5 + (t % 4);
    b = 1 + (Math.floor(t / 2) % 3);
    answer = a - b;
    prompt = `原来有${words[a]}个球瓶，倒下${words[b]}个，还站着几个？`;
  }
  if (story.type === "missing") {
    b = 5 + (t % 3);
    a = 1 + (Math.floor(t / 3) % 3);
    answer = b - a;
    prompt = `一共需要${words[b]}${story.material}，已经有${words[a]}${story.material}，还要放几${story.material.slice(0, 1)}？`;
  }
  if (story.type === "equal") {
    answer = 2 + (t % 2);
    a = answer * 2;
    b = 2;
    prompt = `${words[a]}块煎饼，分到爸爸和孩子的两个盘子里，每人一样多。`;
  }
  if (story.type === "difference") {
    a = 4 + (t % 3);
    b = 1 + (Math.floor(t / 3) % 3);
    answer = a - b;
    prompt = `上面${words[a]}只小猫，下面${words[b]}只小兔。小猫比小兔多几只？`;
  }
  if (story.type === "partition") {
    a = 5 + (t % 3);
    b = 1 + (Math.floor(t / 3) % 3);
    answer = a - b;
    prompt = `手链一共${words[a]}颗珠子，粉色有${words[b]}颗，蓝色有几颗？`;
  }
  return {
    id: `F${level}-${variant}-${episode}`,
    version: 1,
    variant,
    episode,
    route: story.route,
    type: story.type,
    a,
    b,
    answer,
    material: story.material,
    tag: {
      add: "实物合并加法",
      subtract: "倒下与剩下的减法",
      missing: "补足与部分整体",
      equal: "两人等量分配",
      difference: "一一对应比较差值",
      partition: "颜色部分与整体",
    }[story.type],
    prompt,
  };
}
export const familyVariants = (level) =>
  Array.from({ length: 8 }, (_, v) =>
    [0, 1].map((i) => familyQuestion(level, v, i)),
  );
export const newFamilyState = () => ({
  version: 1,
  episode: 0,
  phase: "free",
  actions: {},
  math: {},
});
export const familyState = (run) => (run.adventure.family ??= newFamilyState());
export function familyMathDraft(q) {
  return {
    values: [],
    split: Array(q.a).fill(-1),
    attempts: 0,
    solved: false,
    activeMs: 0,
    operations: 0,
  };
}
export function familyMathAnswer(q, d) {
  return q.type === "equal"
    ? [0, 1].map((k) => d.split.filter((v) => v === k).length)
    : d.values.length;
}
export function familyMathCorrect(q, d) {
  const answer = familyMathAnswer(q, d);
  return q.type === "equal"
    ? answer.every((v) => v === q.answer)
    : answer === q.answer;
}
export function familyActionDraft(q, free = false) {
  const goal = free
    ? 3
    : ["crank", "plane"].includes(q.route) && q.type === "missing"
      ? q.b
      : q.answer;
  return {
    version: 1,
    route: q.route,
    newBatch: !free,
    palette: q.variant + q.episode + (free ? 0 : 1),
    goal,
    count: 0,
    operations: 0,
    done: false,
    hook: { x: 450, y: 185 },
    taken: [],
    caught: -1,
    contact: 0,
    ball: { x: 600, y: 445, vx: 0, vy: 0 },
    pins: Array(goal).fill(false),
    plane: { x: 310, y: 325, vy: 0 },
    delivered: false,
    cooked: false,
    pancakes: [0, 0],
    spatula: { x: 650, y: 480 },
    ramp: 0,
    balls: Array.from({ length: goal }, (_, i) => ({
      x: 390 + i * 40,
      v: 0,
      done: false,
    })),
    beam: { x: 450, y: 220 },
    animals: Array.from({ length: Math.min(5, goal) }, (_, i) => ({
      x: 420 + (i % 3) * 130,
      y: 180 + Math.floor(i / 3) * 125,
      awake: false,
      done: false,
      wake: 0,
    })),
    angle: 0,
    juice: 0,
    beads: [],
    blocks: [],
    fallen: [],
    notes: [],
    lastNote: -1,
    wobble: 0,
  };
}
export function familyAudioLines() {
  return [
    ...Object.values(familyLines),
    ...new Set(
      Object.keys(familyStories).flatMap((id) =>
        familyVariants(+id)
          .flat()
          .map((q) => q.prompt),
      ),
    ),
  ];
}
