import {chapters,reviewTitle,skillLabels,course} from "./course.js";
import {lanternStories} from "./lantern-model.js";
import {nestStories} from "./nest-model.js";
import {trackStories} from "./track-model.js";
import {windowStories} from "./window-model.js";
import {dockStories} from "./dock-model.js";
import { courtyardStories } from "./courtyard-model.js";
import { familyStories } from './family-games-model.js';
import { GARDEN_TITLE } from "./garden-challenge-model.js";
import { orderLevels } from "./level-order.js";
import { storyMathStories } from "./story-math-model.js";
import { bonusStories } from "./bonus-model.js";

export const levels = [
  {
    id: 1,
    title: "公园里的小鱼",
    subtitle: "自己带路 · 自由喂鱼 · 分一分",
    skill: "数量关系",
    reward: 1,
    color: "peach",
    icon: "🧺",
    character: "dad",
    story: [
      ["dad", "我把饼干排得长长的！看，超级大份！"],
      ["bingo", "长一点，就会多一点吗？"],
      ["bluey", "来帮我们检查一下，再一起准备野餐吧！"],
    ],
    ending: "点心准备好啦！爸爸说，你是最棒的野餐小帮手！",
  },
  {
    id: 2,
    title: "宾果的巴士旅行",
    subtitle: "上车啦 · 下车啦 · 数一数",
    skill: "加减变化",
    reward: 2,
    color: "mint",
    icon: "🚌",
    character: "bingo",
    story: [
      ["dad", "嘟嘟！纸箱巴士出发啦！"],
      ["bingo", "乘客上来又下去，爸爸又数糊涂啦！"],
      ["bluey", "你来当小车长，看看车上还有几位乘客！"],
    ],
    ending: "叮咚，到站啦！小车长把每位乘客都送到了家！",
  },
  {
    id: 3,
    title: "花园里的生日会",
    subtitle: "放气球 · 变魔术 · 分点心",
    skill: "部分与整体",
    reward: 3,
    color: "lavender",
    icon: "🍪",
    character: "bluey",
    story: [
      ["bluey", "咦？饼干怎么少了？"],
      ["dad", "我可没偷吃！也许它们去月亮旅行了！"],
      ["bingo", "爸爸，你的帽子下面怎么有饼干呀？我们来猜猜！"],
    ],
    ending: "谜底揭开啦！藏起来的和看得见的，合起来刚刚好！",
  },
];
levels.push(...[
  ['苹果雨野餐','移动篮子 · 接苹果','bingo'],
  ['玩具洗澡日','擦掉泥巴 · 露出颜色','dad'],
  ['后院小工程','装车倾倒 · 修花坛','dad'],
  ['饼干分享工坊','压出饼干 · 分享给家人','bluey'],
  ['阳台绳子剧场','划断绳子 · 小熊落软篮','bingo'],
].map(([title,subtitle,character],i)=>({id:i+4,title,subtitle,character,color:['peach','mint','lavender'][i%3],ending:'全家一起准备好啦！'})));
levels.push(...Object.entries(bonusStories).map(([id, story]) => ({
  id: Number(id), ...story, color: ["peach", "mint", "lavender"][(Number(id) - 9) % 3],
})));
levels.push(...Object.entries(storyMathStories).map(([id,story])=>({id:+id,...story,color:["peach","mint","lavender"][(+id-33)%3]})));
levels.push({id:63,title:GARDEN_TITLE,subtitle:"答题造炸弹 · 四根守园粮 · 炸中六次",character:"bluey",color:"mint",ending:"菜园守住啦！"});
levels.push(...Object.entries(familyStories).map(([id,story])=>({id:+id,...story,color:["peach","mint","lavender"][(+id-64)%3]})));
levels.push(...Object.entries(trackStories).map(([id,story])=>({id:+id,...story,color:["mint","lavender","peach"][+id%3]})));
levels.push(...Object.entries(windowStories).map(([id,story])=>({id:+id,...story,color:["mint","lavender","peach"][+id%3]})));
levels.push(...Object.entries(dockStories).map(([id,story])=>({id:+id,...story,color:["mint","lavender","peach"][+id%3]})));
levels.push(...Object.entries(courtyardStories).map(([id,story])=>({id:+id,...story,color:["peach","mint","lavender"][+id%3]})));
levels.push(...Object.entries(nestStories).map(([id,story])=>({id:+id,...story,color:["mint","lavender","peach"][+id%3]})));
levels.push(...Object.entries(lanternStories).map(([id,story])=>({id:+id,...story,color:["mint","lavender","peach"][+id%3]})));
for (const {gate:id} of chapters) {
  if (id === 63) continue;
  levels.push({id,title:reviewTitle(id),subtitle:skillLabels(id).join(" · "),color:"peach",character:"rabbit",ending:"大家一起守住了！"});
}
for (const l of levels) {
  l.chapter=course.get(l.id).chapter;
  l.topics=skillLabels(l.id);
}
levels.splice(0,levels.length,...orderLevels(levels));
export function questions(level, random = Math.random) {
  const pick = (a) => a[Math.floor(random() * a.length)];
  let n = pick([5, 6, 7]),
    a = pick([3, 4, 5]);
  if (level === 1)
    return [
      {
        type: "compare",
        tag: "数量守恒",
        prompt: "两排饼干，一样多吗？",
        a: n,
        b: n,
        answer: "same",
      },
      {
        type: "compare",
        tag: "数量比较",
        prompt: "哪一排饼干更多？",
        a: n,
        b: n + 1,
        answer: "bottom",
      },
      {
        type: "fill",
        tag: "补足",
        prompt: `一共需要${n + 2}块饼干。已经有${n}块，还要放几块？`,
        a: n,
        total: n + 2,
        answer: 2,
      },
      {
        type: "fill",
        tag: "合成",
        prompt: `准备${a + 3}块饼干。盘里有${a}块，请补齐。`,
        a,
        total: a + 3,
        answer: 3,
      },
    ];
  if (level === 2)
    return [
      { a: 4, delta: 2 },
      { a: 7, delta: -2 },
      { a: 5, delta: 3 },
      { a: 8, delta: -3 },
    ].map((v, i) => {
      if (i === 0) v.a = pick([3, 4, 5]);
      return {
        type: "bus",
        tag: v.delta > 0 ? "加法变化" : "减法变化",
        ...v,
        answer: v.a + v.delta,
        prompt: `车上有${v.a}位乘客，${v.delta > 0 ? "上来" : "下去"}${Math.abs(v.delta)}位。现在有几位？`,
      };
    });
  return [
    { total: 6, a: 4 },
    { total: 8, a: 5 },
    { total: pick([7, 8, 9]), a: 4 },
    { total: 10, a: 6 },
  ].map((v, i) => ({
    type: "hidden",
    tag: i === 3 ? "数的分解" : "求未知部分",
    ...v,
    answer: v.total - v.a,
    prompt:
      i === 3
        ? `一共${v.total}块饼干，布鲁伊拿了${v.a}块，宾果能拿几块？`
        : `一共${v.total}块饼干，看得见${v.a}块。帽子下面藏了几块？`,
  }));
}
export function choices(q) {
  const a = q.answer;
  if (typeof a !== "number") return [];
  const out = [a];
  for (const x of [q.a, a + 1, a - 1, a + 2, a - 2])
    if (x >= 0 && x <= 12 && !out.includes(x) && out.length < 3) out.push(x);
  return out.sort(() => Math.random() - 0.5);
}
export function allAudioLines() {
  const lines = [
    "朋友们来啦！点点盘子，给每只兔子分胡萝卜吧！",
    "谢谢你请我们吃饭！一起拍张照片吧！",
    "欢迎来到月团团的小家！点点兔子，或者去找布鲁伊玩吧！",
    "谢谢你！胡萝卜真好吃！",
    "今天吃饱啦，谢谢你照顾我！",
    "今天吃饱啦，剩下的存起来吧！",
    "篮子空啦。先一起玩一会儿吧！",
    "再想一想，我们可以摆一摆。",
    "答对啦！",
    "我们一起来数一数。",
    "看看每一块饼干，试着一一配对。",
    "点一下小饼干，就能放进盘子。",
    "看看乘客是上车，还是下车。",
    "看得见的和藏起来的，合起来就是全部。",
    ...Array.from({ length: 21 }, (_, i) => String(i)),
  ];
  for (const l of levels) {
    // Later adventures publish their own scripts through the room generators.
    if (l.story) lines.push(...l.story.map((x) => x[1]), l.ending);
  }
  for (let level = 1; level <= 3; level++)
    // Each variable prompt uses a single choice among three values.
    for (const choice of [0, 1, 2])
      lines.push(...questions(level, () => choice / 3).map((q) => q.prompt));
  return [...new Set(lines)];
}
