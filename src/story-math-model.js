import { newStoryCards, outingCourse, outingLines } from "./outing-courses.js";
import { companionLines, walkLines, bathLines, snowLines, skateLines } from "./companion-lines.js";

const cards = [
  ["菜园萝卜保卫战", "看图合并 · 亲手投萝卜弹", "launch"],
  ["大灰狼的飞帽子", "划掉拿走的 · 越障投掷", "launch"],
  ["给伙伴送补给", "补齐原料 · 抛送吊篮", "launch"],
  ["果园喷水队", "合并水滴 · 手控喷水", "spray"],
  ["小河慢慢渡", "乘客离开 · 牵船靠岸", "ferry"],
  ["云朵跳跳台", "对齐找差 · 压云起跳", "jump"],
  ["彩虹充气热气球", "补足气格 · 抽拉打气", "pump"],
  ["草地风筝分果袋", "分出另一袋 · 拉线触铃", "kite"],
  ["野餐小缆车", "实物平分 · 手控运输", "cable"],
  ["月亮游园会", "自己选玩法 · 图片算术", "choose"],
  ...newStoryCards,
];
export const storyMathStories = Object.fromEntries(
  cards.map(([title, subtitle, route], i) => [
    33 + i,
    {
      title,
      subtitle,
      route,
      character: "bluey",
      ending: "花园里的伙伴都准备好啦！带胡萝卜回去看看月团团吧。",
    },
  ]),
);
export const mathWords = [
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
];
export const storyMathLines = {
  ...outingLines,
  launch:
    "抓住布鲁伊旁边的大圆环，上下拖，看虚线往哪里飞。松手就投，没投中还可以再投！",
  spray:
    "抓住喷水把手，按住慢慢拖方向。水柱碰到灰尘，就会把它冲散。松手水就停啦。",
  ferry:
    "抓住小船慢慢拖，绕过浮叶，停到右边的大码头。碰到叶子晃一晃，再试就好！",
  jump: "按住软云垫，左右拖来选落点。看好虚线，松手让布鲁伊跳过去！",
  pump: "抓住气筒的大把手，上下慢慢拉。气球会一点一点鼓起来，升上去碰开彩星！",
  kite: "抓住左下的大线环，上下拉松线，让风筝碰到空中的两只铃铛。",
  cable: "拉下左边的大杆，保持按住，缆车就会走。松手停下来，再拉就能接着运。",
  choose: "你想玩投掷、喷水，还是跳云垫？点一幅画，自己来选吧！",
  answer:
    "把一颗计数珠从珠盒拖进答题盘。要改答案，就把珠子拖回珠盒。摆好后，下拉大绳环确认。",
  split:
    "把点心拖进两个车厢，让两边一样多。点心可以拖回，再重新分。摆好后，下拉大绳环。",
  retry: "还可以再数数。图片都在这里，调整好以后，再拉一下绳环。",
  hint: "这是一次提示。可以照着亮起来的物件，一个一个核对，再自己摆答案。",
  packed:
    "原料准备对啦！它们合成一个补给包。接下来自己动手，刚才的题不用再答啦！",
  actionDone: "送到啦！还可以继续玩一会儿，点小脚印去下一段故事。",
  freeNext: "刚才玩过啦。点小脚印，看看伙伴要准备多少东西。",
  missingChoice: "先选一幅你想玩的画吧。",
};
function makeQuestion(level, v, index, route) {
  const i = (v + index * 3) % 8,
    a = 3 + (i % 4),
    b = 2 + (i % 3);
  const fresh = level >= 43;
  const type = fresh
    ? ["add", "sub", "missing", "difference", "partition"][(level - 43) % 5]
    : level === 42
      ? { launch: "add", spray: "sub", jump: "missing" }[route]
      : {
          33: "add",
          34: "sub",
          35: "missing",
          36: "add",
          37: "sub",
          38: "difference",
          39: "missing",
          40: "partition",
          41: "equal",
        }[level];
  let left = a,
    right = b;
  if (["sub", "difference", "partition"].includes(type)) {
    left = 6 + (i % 4);
    right = 2 + (i % 3);
  }
  if (type === "missing") {
    left = 2 + (i % 4);
    right = left + 2 + (i % 2);
  }
  if (type === "equal") {
    left = 4 + (i % 4) * 2;
    right = 2;
  }
  const answer =
    type === "add"
      ? left + right
      : type === "missing"
        ? right - left
        : type === "equal"
          ? left / 2
          : left - right;
  const material = fresh
    ? { sweep: "片树叶", catch: "颗果子", turn: "盏灯", trail: "颗星星" }[route]
    : route === "spray"
      ? "滴水"
      : route === "ferry"
        ? "位乘客"
        : route === "pump"
          ? "格气"
          : route === "kite"
            ? "颗果子"
            : route === "jump"
              ? "颗星星"
              : route === "cable"
                ? "份点心"
                : "根胡萝卜";
  const n = mathWords;
  const prompt =
    type === "add"
      ? `左边有${n[left]}${material}，右边有${n[right]}${material}。合起来有多少？用计数珠摆出来，再拉绳确认。`
      : type === "sub"
        ? `原来有${n[left]}${material}，${n[right]}${material}离开了，斜线划掉的是离开的。还剩多少？用计数珠摆出来，再拉绳确认。`
        : type === "missing"
          ? `已经有${n[left]}${material}，要准备${n[right]}${material}。还要添多少？用计数珠摆出来，再拉绳确认。`
          : type === "difference"
            ? fresh
              ? `上面有${n[left]}${material}，下面有${n[right]}${material}。拖把手对齐。上面多几个？摆好计数珠，再拉绳。`
              : `上面有${n[left]}颗星星，下面有${n[right]}颗。可以拖大把手把两排对齐。上面比下面多几颗？用计数珠摆出来，再拉绳确认。`
            : type === "partition"
              ? fresh
                ? `一共${n[left]}${material}，这一边有${n[right]}${material}。另一边有几个？摆好计数珠，再拉绳。`
                : `一共${n[left]}颗果子，一袋放了${n[right]}颗。另一袋有几颗？用计数珠摆出来，再拉绳确认。`
              : `这里有${n[left]}份点心。分进两个车厢，让两边一样多。摆好后，拉绳确认。`;
  return {
    id: `S${level}-Q${index + 1}`,
    version: 1,
    variant: v,
    layoutKey: v,
    type,
    initial: left,
    left,
    right,
    answer,
    material,
    route,
    ...(fresh ? { course: outingCourse(route, level, v, index) } : {}),
    title: storyMathStories[level].title,
    tag: {
      add: "合并加法",
      sub: "离开减法",
      missing: "未知补足",
      difference: "一一对应与差值",
      partition: "部分与整体",
      equal: "等量分配",
    }[type],
    prompt,
  };
}
export function storyMathVariants(level) {
  return Array.from({ length: 8 }, (_, v) =>
    [0, 1].map((index) => {
      const route = storyMathStories[level].route;
      if (route !== "choose") return makeQuestion(level, v, index, route);
      const routes = Object.fromEntries(
        ["launch", "spray", "jump"].map((r) => [
          r,
          makeQuestion(level, v, index, r),
        ]),
      );
      return { ...routes.launch, routes };
    }),
  );
}
export function chooseStoryRoute(run, index, route) {
  const base = run.questions[index];
  if (!base.routes?.[route]) return false;
  run.questions[index] = { ...base.routes[route], routes: base.routes };
  return true;
}
export const storyMathDraft = (q) => ({
  beads: 0,
  split: Array(q.left).fill(-1),
  aligned: false,
  hint: false,
  attempts: 0,
  activeMs: 0,
  solved: false,
  operations: 0,
});
export const storyMathAnswer = (q, d) =>
  q.type === "equal"
    ? [0, 1].map((k) => d.split.filter((x) => x === k).length)
    : d.beads;
export const storyMathCorrect = (q, d) =>
  q.type === "equal"
    ? storyMathAnswer(q, d).every((n) => n === q.answer)
    : d.beads === q.answer;
export const actionDraft = () => ({
  aim: 30,
  operations: 0,
  hit: false,
  shots: 0,
  clear: [0, 0, 0],
  boat: { x: 235, y: 405 },
  jumpX: 680,
  pump: 0,
  kiteY: 260,
  cable: 0,
});
export const clampStory = (n, a, b) => Math.max(a, Math.min(b, n));
export function flightPoint(angle, t) {
  const rad = (angle * Math.PI) / 180;
  return {
    x: 220 + 650 * Math.cos(rad) * t,
    y: 390 - 650 * Math.sin(rad) * t + 250 * t * t,
  };
}
export function launchTarget(level, episode, q) {
  return level === 35
    ? { x: 770, y: episode ? 245 : 355, rx: 74, ry: 60 }
    : { x: 795, y: 365, rx: 76, ry: 85 };
}
export function segmentNear(a, b, c, r) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = clampStory(
      ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1),
      0,
      1,
    );
  return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy) <= r;
}
export function allStoryMathLines() {
  return [
    ...new Set([
      ...Object.values(storyMathLines),
      ...Object.values(companionLines),
      ...Object.values(walkLines),
      ...Object.values(bathLines),
      ...Object.values(snowLines),
      ...Object.values(skateLines),
      ...Object.values(storyMathStories).map((s) => s.ending),
      ...Object.keys(storyMathStories).flatMap((level) =>
        storyMathVariants(+level).flatMap((pair) =>
          pair.flatMap((q) =>
            q.routes
              ? Object.values(q.routes).map((x) => x.prompt)
              : [q.prompt],
          ),
        ),
      ),
    ]),
  ];
}
