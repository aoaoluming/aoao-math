export const adventureTitles = [
  "",
  "公园里的小鱼",
  "宾果的巴士旅行",
  "花园里的生日会",
];
export function adventureQuestions(level) {
  const specs =
    level === 1
      ? [
          [
            "fill",
            "备齐鱼食",
            "下一盒要八份，这里有五份。补到八份吧！",
            "补足与部分整体",
            8,
            5,
          ],
          [
            "split",
            "两边都照顾",
            "八份鱼食，分到两个碗里一样多。",
            "等量分配",
            4,
            8,
            2,
          ],
        ]
      : level === 2
        ? [
            [
              "number",
              "第一站上车",
              "车上原来有四位，又上来两位。现在有几位？",
              "加法变化",
              6,
              4,
            ],
            [
              "number",
              "森林站下车",
              "六位乘客里，两位到站啦。还剩几位？",
              "减法变化",
              4,
              6,
            ],
            [
              "fill",
              "回程准备",
              "车上有四位，还能邀请朋友。凑够七位再出发！",
              "补足",
              7,
              4,
            ],
          ]
        : [
            [
              "hidden",
              "蛋糕师的小魔术",
              "一共九块点心，外面有六块。盖子下面有几块？",
              "部分与整体",
              3,
              6,
            ],
            [
              "split",
              "给朋友分点心",
              "九块点心，三个盘子要一样多。",
              "等量分配",
              3,
              9,
              3,
            ],
          ];
  return specs.map(([type, title, prompt, tag, answer, initial, bowls], i) => ({
    id: `A${level}-Q${i + 1}`,
    version: 3,
    type,
    title,
    prompt,
    tag,
    answer,
    initial,
    bowls: bowls || 0,
  }));
}
export function newAdventure(level) {
  return {
    version: 2,
    flowVersion: 3,
    beat: 0,
    node: 0,
    choice: 0,
    decor: [],
    tasks: {},
    rides: 0,
    exploration: 0,
  };
}
export function taskDraft(q) {
  return {
    value: q.type === "fill" ? q.initial : 0,
    bowls: Array(q.bowls).fill(0),
    attempts: 0,
    hint: 0,
    solved: false,
    activeMs: 0,
    operations: 0,
  };
}
export function isCorrect(q, d) {
  return q.type === "split"
    ? d.bowls.length === q.bowls && d.bowls.every((n) => n === q.answer)
    : d.value === q.answer;
}
export function taskAnswer(q, d) {
  return q.type === "split" ? [...d.bowls] : d.value;
}
export function operate(q, d, action, index = 0) {
  if (d.solved) return false;
  if (q.type === "split") {
    const total = d.bowls.reduce((a, b) => a + b, 0);
    if (
      action === "add" &&
      total < q.initial &&
      index >= 0 &&
      index < d.bowls.length
    )
      d.bowls[index]++;
    else if (action === "remove" && d.bowls[index] > 0) d.bowls[index]--;
    else return false;
  } else {
    const next = d.value + (action === "add" ? 1 : -1);
    if (next < 0 || next > 12) return false;
    d.value = next;
  }
  d.operations++;
  return true;
}
export const parkNodes = [
  [100, 550],
  [160, 440],
  [350, 410],
  [465, 295],
  [700, 295],
  [820, 180],
  [310, 220],
  [155, 170],
  [570, 470],
  [805, 470],
];
export const parkEdges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [2, 6],
  [6, 7],
  [3, 8],
  [8, 9],
];
export function neighbors(n) {
  return parkEdges.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : []));
}
