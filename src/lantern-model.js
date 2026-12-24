import { starCycles, teachesStarCycles } from "./course.js";
const games = [
  ["萤花坡", "划过花苞让花开，往左划回去合上。", "开花", "花朵"],
  ["星灯车", "来回推小车，看看路灯。", "推车", "路灯"],
  ["风筝湾", "拉着风筝上下飞，看看尾巴上的蝴蝶结。", "放线", "蝴蝶结"],
  ["蹦菇林", "点蘑菇让它跳，往下拉就收起来。", "弹跳", "蘑菇"],
  ["贝壳印坊", "拿印章盖在空格里，贝壳能拖回印章。", "盖印", "贝壳"],
  ["月牙盘", "抓住月亮，绕着星星转一转。", "转盘", "星星"],
  ["银鱼溪", "把小鱼拖进右边的金池，也能送回去。", "捞鱼", "小鱼"],
  ["苹果岭", "左右摇树干，苹果掉下来。往上拖苹果送回去。", "摇树", "苹果"],
  ["双子列车", "把两边的车头往中间推，拉回来也行。", "挂车", "车窗"],
];
const puzzles = [
  ["结伴", "跟上面的星星一样多。", "一颗星星配一个。"],
  ["相遇", "两群星星合起来有几颗？", "两边连起来数。"],
  ["告别", "划掉的走了，还剩几颗？", "只数没划掉的。"],
  ["补窗", "还差几颗星星能填满？", "数数空圈。"],
  ["追赶", "上面比下面多几颗？", "上下配对，再找多出来的。"],
  ["新朋友", "比星星多一个。", "数完再往后数一个。"],
  ["回家", "比星星少一个。", "用手挡住一颗再数。"],
  ["分享", "星星平分给两只兔子，每只分几颗？", "一对星星，每只兔子拿一颗。"],
  ["照镜子", "每颗星星变成两颗，一共有几颗？", "每颗星星都数两下。"],
  ["躲猫猫", "上面是全部。下面藏了几颗？", "从全部里拿走看得见的。"],
  ["寻星", "只数星星，有几颗？", "跳过圆点。"],
  ["找月", "只数月牙，有几个？", "跳过星星。"],
  ["找伙伴", "有几对星星？", "两个靠在一起算一对。"],
];
// Derive title, hint and gesture from the saved scene, including older
// versions whose theme or action changed when lessons were regrouped.
function storyFor(kind, rule, grouped) {
  const [name, gesture, verb, object] = games[kind],
    [theme, task, hint] = grouped
      ? [
          "星星规律",
          "每格星星的数量在重复，下一格是几颗？",
          "先看前面哪几格一样，再接着数。",
        ]
      : puzzles[rule];
  const prompt =
    task +
    (kind === 6
      ? "让右边的金池里，一共亮起这么多条小鱼。"
      : "让这么多" + object + "亮起来。");
  return {
    title: name + "·" + theme,
    subtitle: verb + " · " + task,
    character: "rabbit",
    free: gesture,
    gesture,
    prompt,
    hint,
    tag: task,
    action: "拖着月团团，带上亮起来的" + object + "去找月亮！",
    ending: "月亮收到啦！",
  };
}
export function lanternStory(q) {
  return storyFor(q.kind, q.rule, !!q.pattern);
}
export function savedLanternQuestion(q) {
  return Number.isInteger(q?.kind) &&
    games[q.kind] &&
    (Array.isArray(q.pattern) || (Number.isInteger(q.rule) && puzzles[q.rule]))
    ? q
    : null;
}
export const lanternStories = {},
  variants = {};
for (let level = 109; level <= 201; level++) {
  const i = level - 109,
    // The two last activities in chapter 26 would otherwise both be
    // the twin train with an identical mathematical deck.
    kind = level === 171 ? 4 : i < 90 ? i % 9 : [4, 5, 8][i - 90],
    rule = i < 90 ? Math.floor(i / 9) : i - 80;
  const grouped = teachesStarCycles(level);
  const story = storyFor(kind, rule, grouped);
  const { prompt, gesture, tag: task } = story;
  lanternStories[level] = story;
  variants[level] = Array.from({ length: 4 }, (_, variant) => {
    const v = (variant + kind + (level === 171 ? 2 : 0)) % 4;
    if (grouped) {
      const pattern = starCycles[v];
      return [
        {
          id: "A" + level + "-Q1",
          version: level === 171 ? 3 : 2,
          level,
          kind,
          rule: 13,
          pattern: [...pattern, ...pattern],
          variant,
          v,
          answer: pattern[0],
          prompt,
          gesture,
          tag: "数量规律",
        },
      ];
    }
    let a = 2 + v,
      b = 0,
      answer = a;
    switch (rule) {
      case 1:
        a = 1 + (v % 2);
        b = 1 + Math.floor(v / 2) * 2;
        answer = a + b;
        break;
      case 2:
      case 3:
      case 9:
        b = 1 + (v % 2);
        a = b + v + 1;
        answer = a - b;
        break;
      case 4:
        b = 2 - (v % 2);
        a = b + v + 1;
        answer = a - b;
        break;
      case 5:
        answer = a + 1;
        break;
      case 6:
        answer = a - 1;
        break;
      case 7:
      case 12:
        a = (v + 1) * 2;
        answer = a / 2;
        break;
      case 8:
        a = [1, 2, 3, 2][v];
        answer = 2 * a;
        break;
      case 10:
      case 11:
        b = 6 - a;
        break;
    }
    return [
      {
        id: "A" + level + "-Q1",
        version: 1,
        level,
        kind,
        rule,
        variant,
        v,
        a,
        b,
        answer,
        prompt,
        gesture,
        tag: task,
      },
    ];
  });
}
export function fresh() {
  return {
    phase: "free",
    mask: 0,
    operations: 0,
    actions: 0,
    attempts: 0,
    hint: 0,
    activeMs: 0,
    travel: 0,
    history: [],
  };
}
export const count = (m) => m.toString(2).split("1").length - 1;
export const capture = (d) => ({ mask: d.mask });
export const answer = (q, d) => count(d.mask);
export const span = (n) => (1 << Math.min(6, Math.max(0, Math.round(n)))) - 1;
export function progress(q, d) {
  if (d.phase === "free" && d.operations) {
    d.phase = "math";
    d.mask = 0;
  } else if (d.phase === "math") {
    const k = JSON.stringify(answer(q, d));
    if (k === d.lastSubmission) return false;
    d.lastSubmission = k;
    d.attempts++;
    if (answer(q, d) === q.answer) d.phase = "action";
  } else if (d.phase === "action" && d.actions) d.phase = "done";
  else return false;
  return true;
}
export const arc = (n) => [
  500 - 295 * Math.cos((n * Math.PI) / 6),
  411 - 195 * Math.sin((n * Math.PI) / 6),
];
export const row = (i) => [200 + i * 120, 315];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function previewMove(q, old, g, p) {
  const d = { ...old },
    i = g.index,
    bit = 1 << i;
  const dx = p.x - g.start.x,
    dy = p.y - g.start.y;
  const x = clamp(g.ox + dx, 48, 952),
    y = clamp(g.oy + dy, 169, 426);
  const grip = { ...g, x, y };
  if (["bloom", "slot"].includes(g.role) && !g.moved) d.mask |= bit;
  if (g.role === "count") return { d, g: grip };
  if (g.role === "ride") d.travel = clamp(x - 110, 0, 780);
  else if (g.role === "cap" && !g.moved) d.mask |= bit;
  else if (g.moved)
    switch (g.role) {
      case "bloom": {
        const j = clamp(Math.round((x - 200) / 120), 0, 5);
        if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy)) {
          if (dx > 0) d.mask |= span(j + 1) & ~span(i);
          else d.mask &= ~(span(i + 1) & ~span(j));
        }
        break;
      }
      case "cart":
        d.mask = span((x - 140) / 120);
        break;
      case "kite":
        d.mask = span((420 - y) / 36);
        break;
      case "cap":
        if (dy > 33) d.mask &= ~bit;
        break;
      case "seal": {
        const j = Math.round((x - 200) / 120);
        if (
          j >= 0 &&
          j < 6 &&
          Math.abs(y - 315) < 86 &&
          Math.abs(x - row(j)[0]) <= 60
        )
          d.mask |= 1 << j;
        break;
      }
      case "shell":
        if (x < 162 && y > 230) d.mask &= ~bit;
        break;
      case "moon": {
        const angle = Math.atan2(Math.max(0, 411 - y) / 195, (500 - x) / 295);
        if (Math.hypot(x - 500, y - 411) > 96)
          d.mask = span((angle * 6) / Math.PI);
        break;
      }
      case "fish":
        if (x > 487 && y >= 186) d.mask |= bit;
        else if (x < 453 && y >= 186) d.mask &= ~bit;
        break;
      case "tree":
        if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy))
          d.mask = (d.mask | (d.mask + 1)) & 63; // Fill the first empty apple position.
        break;
      case "fruit":
        if (dy < -46) d.mask &= ~bit;
        break;
      case "train": {
        const side = i ? 56 : 7,
          k = clamp(
            Math.round(count(old.mask & side) + (i ? -dx : dx) / 104),
            0,
            3,
          );
        d.mask = (old.mask & ~side) | (i ? (7 ^ span(3 - k)) << 3 : span(k));
        break;
      }
    }
  return { d, g: grip };
}
export function release(q, old, d, g) {
  if (g.role === "ride") {
    if (!g.moved || d.travel === old.travel) return false;
    d.actions = Number(d.travel >= 690);
  } else if (old.mask === d.mask) return false;
  d.operations++;
  return true;
}
