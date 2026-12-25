import {
  checkpoints,
  course,
  skills,
  starCycles,
  patternTarget,
  starPrompt,
  shapePrompt,
  teachesStarCycles,
} from "./course.js";

// The sources are fixed when a run starts, including the order in which
// they are revisited. The first four prompts always cover all four sources.
export const symbols = ["星星", "爱心", "月牙"];
export const directions = ["向上", "向右", "向下", "向左"];
export const pipes = ["横管", "弯管", "竖管"];
export const sizes = ["小号", "中号", "大号"];
export const sides = ["上排", "一样多", "下排"];
import { words, specs } from "./garden-bank.js";
const rotate = (a, n) => a.slice(n).concat(a.slice(0, n));
const layouts = [
  ["catch", "sweep"],
  ["turn", "trail"],
  ["sweep", "turn"],
  ["trail", "catch"],
  ["sweep", "trail"],
  ["turn", "catch"],
  ["trail", "turn"],
  ["catch", "turn"],
  ["sweep", "catch"],
  ["turn", "sweep"],
  ["catch", "trail"],
  ["trail", "sweep"],
];
export function routesFor(level) {
  const n = course.get(level).chapter;
  return [...layouts[(n - 1) % layouts.length], "launch"];
}
export function checkpointQuestion(level, index, variant) {
  const unit = checkpoints.get(level);
  const slot = (variant + index * (variant % 2 ? 3 : 1)) % 4;
  const { id: sourceLevel, skill } = unit.practice[slot];
  const v = (variant + index * 5 + unit.number) % 24;
  const seed = unit.number + index * 5 + variant * 7;
  const pick = (n) => seed % n;
  const high = unit.number >= 16;
  const q = {
    id: `C${level}-V${variant}-Q${index + 1}`,
    level,
    sourceLevel,
    skill,
    chapter: unit.number,
    version: 1,
    variant,
    tag: skills[skill],
    op: skill,
    type: skill,
  };
  let a = 2 + (v % (high ? 6 : 4)),
    b = 1 + pick(3),
    answer,
    choices,
    prompt;
  const shape = symbols[pick(3)];
  const list = (n, f) => Array.from({ length: n }, (_, j) => f(j));
  switch (skill) {
    case "add":
    case "sub": {
      // Reuse the original garden's countable groups and recorded Mandarin.
      const { a: left, b: right } =
        specs[((v + variant * 2) % 12) + (skill === "add" ? 0 : 12)];
      a = left;
      b = right;
      const add = skill === "add";
      answer = add ? a + b : a - b;
      q.op = add ? "add" : "subtract";
      prompt = add
        ? `${words[a]}根胡萝卜，加${words[b]}根，一共有几根？`
        : `${words[a]}根胡萝卜，拿走${words[b]}根，还剩几根？`;
      break;
    }
    case "more":
    case "less": {
      b = 1;
      const add = skill === "more";
      answer = add ? a + 1 : a - 1;
      q.op = add ? "add" : "subtract";
      prompt = add
        ? `${words[a]}根胡萝卜，再添一根，一共有几根？`
        : `${words[a]}根胡萝卜，拿走一根，还剩几根？`;
      break;
    }
    case "count":
      answer = a;
      prompt = "数一数，这里有几颗星星？";
      break;
    case "match":
      answer = a;
      prompt = "一只小兔一份礼物，要准备几份？";
      break;
    case "group":
      a = 2 + (v % 4);
      b = 1 + ((v + 1) % 3);
      answer = a;
      prompt = "只数左边的礼物，有几份？";
      break;
    case "fill":
    case "hidden":
    case "balance":
    case "diff":
      a = 4 + ((variant + index + unit.number) % (high ? 5 : 3));
      b = 1 + (seed % (a - 1));
      answer = a - b;
      prompt = {
        fill: "还有几颗星星，才能把空位填满？",
        hidden: "上面是全部，下面的云藏起了几颗？",
        balance: "下面还要添几颗，才能跟上面一样多？",
        diff: "上面比下面多几颗星星？",
      }[skill];
      break;
    case "share":
    case "double":
    case "halves":
    case "units":
      a = 1 + (v % 4);
      if (skill === "share" && [43, 45].includes(unit.number)) {
        // Adjacent tasks change both the total and the arrangement. Avoid
        // rehearsing 1-2-3-4 in every round, or always giving two equal rows.
        const plan = [
          [2, 4, 1, 3, 4, 2],
          [3, 1, 4, 2, 1, 3],
          [4, 3, 1, 2, 4, 2],
          [1, 3, 2, 4, 2, 3],
          [4, 2, 1, 3, 2, 1],
          [2, 3, 4, 1, 3, 2],
          [3, 2, 4, 1, 2, 4],
          [1, 4, 3, 2, 4, 1],
        ];
        const offset =
          variant + Math.floor(index / 6) + (unit.number === 45 ? 2 : 0);
        a = plan[offset % plan.length][index % 6];
        q.scatter = (variant + index + unit.number) % 3;
        q.version = 2;
      }
      b = 2;
      answer = skill === "double" ? a * 2 : a;
      prompt = {
        share: "把星星平均分给两只小兔，每只分几颗？",
        double: "每颗星星变成两颗，一共有几颗？",
        halves: "两片半圆拼一个圆。这些能拼几个圆？",
        units: "两小格换一块长积木。一共要几块长积木？",
      }[skill];
      break;
    case "measure":
      answer = a;
      prompt = "这条彩带有几个积木那么长？";
      break;
    case "cover":
    case "spacing":
      a = 6;
      b = 1 + (v % 3);
      answer = b;
      q.gaps = rotate([1, 3, 4, 2], pick(4)).slice(0, b);
      prompt =
        skill === "cover"
          ? "把这块地铺满，还要几块地砖？"
          : "每个位置放一块木牌，还缺几块？";
      break;
    case "compare":
      a = 3 + (v % 3);
      b = a + pick(3) - 1;
      choices = sides;
      answer = sides[1 + Math.sign(b - a)];
      prompt = "哪排多？一样多，就点中间。";
      break;
    case "pair":
      choices = symbols;
      q.match = shape;
      answer = q.match;
      prompt = "给这只手套找同样花纹的伙伴。";
      break;
    case "countPairs":
      a = 1 + (v % 4);
      answer = a;
      prompt = "两颗星星一对，这里有几对？";
      break;
    case "extra":
      a = 1 + (v % 3);
      b = pick(3);
      answer = b;
      prompt = "两只一样的手套配成一双。还有几只落单？";
      break;
    case "fit":
    case "longer":
      choices = sizes;
      answer = sizes[skill === "longer" ? 2 : pick(3)];
      q.widths = skill === "longer" ? [2, 3 + (v % 2), 5 + (v % 2)] : [2, 3, 4];
      q.target = choices.indexOf(answer);
      prompt =
        skill === "fit" ? "哪块木板跟这道缺口刚好一样宽？" : "哪一条彩带最长？";
      break;
    case "turn":
    case "mirror": {
      q.dir = skill === "mirror" ? 1 + 2 * (v % 2) : pick(4);
      const dir = skill === "mirror" ? 4 - q.dir : q.dir;
      answer = directions[dir];
      choices = rotate(directions, dir).slice(0, 3);
      if (skill === "mirror")
        choices = [directions[1], directions[3], directions[0]];
      prompt =
        skill === "turn"
          ? "哪支箭头和上面指向同一边？"
          : "照镜子，另一边的箭头该指向哪儿？";
      break;
    }
    case "pipe":
      choices = pipes;
      q.joint = pick(3);
      answer = choices[q.joint];
      prompt = "哪一节能把两边的水管接起来？";
      break;
    case "pattern": {
      if (teachesStarCycles(sourceLevel)) {
        // The first four cards revisit every practice. Then change the
        // representation to shapes, keeping the groups the child has seen.
        const quantity = index < 4;
        const turn = quantity ? index : (index - 2) % starCycles.length;
        const base = starCycles[(variant + turn) % starCycles.length];
        // Apply one symbol key across both shape questions. The sequence
        // and the unknown cell are the same as on the corresponding cards.
        const cycle = quantity
          ? base
          : base.map((value) => symbols[(value + variant) % 3]);
        q.period = cycle.length;
        q.sequence = [...cycle, ...cycle];
        q.quantity = quantity;
        q.tag = quantity ? "数量规律" : "图形规律";
        choices = quantity ? [1, 2, 3] : symbols;
        const target = patternTarget(cycle, variant, turn);
        q.gap = target.gap;
        q.version = 2;
        answer = target.answer;
        prompt = quantity ? starPrompt : shapePrompt;
        break;
      }
      const first = v % 3,
        second = (first + 1 + (seed % 2)) % 3;
      const cycle =
        v % 4 === 0 || v % 4 === 1
          ? [first, second]
          : v % 4 === 2
            ? [first, first, second]
            : [first, second, second];
      const n = cycle.length * 2 + (Math.floor(v / 4) % 2);
      q.period = cycle.length;
      q.sequence = list(n, (j) => symbols[cycle[j % cycle.length]]);
      choices = symbols;
      answer = choices[cycle[n % cycle.length]];
      prompt = "看着前面的花纹，接下来是哪一个？";
      break;
    }
    case "order":
      q.sequence = rotate(symbols, pick(3));
      if (v % 2) q.sequence.reverse();
      q.which = 1 + (v % 3);
      choices = symbols;
      answer = q.sequence[q.which - 1];
      prompt = `从小旗出发，第${["", "一", "二", "三"][q.which]}个图案是什么？`;
      break;
    case "record":
    case "sort":
      a = 1 + (v % 4);
      b = 5 - a;
      q.focus = shape;
      q.sequence = rotate(
        [...Array(a).fill(shape), ...Array(b).fill(symbols[(pick(3) + 1) % 3])],
        seed % 5,
      );
      if (v % 2)
        [q.sequence[1], q.sequence[4]] = [q.sequence[4], q.sequence[1]];
      answer = a;
      prompt = `数一数，有几个${shape}？`;
      break;
    default:
      throw Error("Missing review topic: " + skill);
  }
  if (!choices) {
    // Mix off-by-one answers with visible group sizes; the middle-sized
    // group should not be a reliable shortcut to every correct choice.
    const sign = seed % 2 ? 1 : -1;
    const foils = [
      answer + sign,
      seed % 3 ? answer + 2 * sign : a,
      answer - sign,
      b,
      answer + 2,
      answer - 2,
    ];
    choices = [
      answer,
      ...new Set(foils.filter((n) => n >= 0 && n <= 10 && n !== answer)),
    ].slice(0, 3);
  }
  // Comparison asks the child to use the *middle* card for equality;
  // keep that layout literal. Otherwise balance all three positions.
  const position =
    ([0, 2, 1, 2, 0, 1][(index + variant) % 6] + unit.number + variant) % 3;
  const offset =
    skill === "compare" ? 0 : (choices.indexOf(answer) - position + 3) % 3;
  return { ...q, a, b, answer, prompt, options: rotate(choices, offset) };
}

export const checkpointVariants = (level) =>
  Array.from({ length: 8 }, (_, variant) =>
    Array.from({ length: 6 }, (_, index) =>
      checkpointQuestion(level, index, variant),
    ),
  );
