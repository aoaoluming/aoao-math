// Fixed storage IDs are deliberately independent of the printed numbers.
// A chapter names four real practice scenes and the specific skill to revisit
// in each. A single skill means all four scenes teach that skill.
const plan = [
  ["公园初遇", [1, 2, 3, 4], "fill sub hidden add"],
  ["点点数数", [109, 15, 112, 80], "count count count count"],
  ["加法小队", [64, 118, 68, 43], "add"],
  ["减法小队", [8, 127, 65, 44], "sub"],
  ["彩灯规律", [23, 85, 107, 101], "pattern pattern order spacing"],
  ["空格补满", [6, 9, 136, 45], "fill"],
  ["加减守园", [36, 37, 33, 34], "add sub add sub"],
  ["运送补给", [35, 39, 66, 70], "fill"],
  ["星光点数", [111, 113, 115, 117], "count"],
  ["排排坐", [19, 12, 110, 90], "count group count match"],
  ["多几个", [25, 38, 69, 46], "compare diff diff diff"],
  ["一起分享", [7, 67, 20, 41], "share"],
  ["花纹成双", [27, 76, 28, 29], "pair pair extra extra"],
  ["夜市找花纹", [114, 116, 199, 200], "count count sort sort"],
  ["长短工坊", [30, 31, 32, 18], "measure longer units fill"],
  ["藏在哪里", [21, 40, 71, 47], "hidden"],
  ["节拍乐园", [17, 73, 53, 87], "diff add add record"],
  ["一样多", [24, 26, 75, 11], "compare balance balance balance"],
  ["高塔加法", [72, 119, 121, 124], "add"],
  ["还剩几只", [16, 14, 83, 105], "sub"],
  ["月下减法", [128, 130, 132, 134], "sub"],
  ["分两边", [10, 86, 84, 96], "group match match match"],
  ["量量看", [77, 81, 89, 93], "measure fill measure units"],
  ["转个方向", [78, 82, 94, 100], "turn pipe turn turn"],
  ["小小观察员", [79, 22, 102, 108], "order compare record sort"],
  ["彩窗花边", [123, 151, 162, 171], "pattern"],
  ["镜子戏法", [88, 92, 98, 104], "halves mirror mirror halves"],
  ["两两结伴", [74, 103, 95, 201], "double match cover countPairs"],
  ["桥洞比一比", [106, 145, 147, 149], "fit diff diff diff"],
  ["追上伙伴", [97, 99, 51, 56], "diff"],
  ["寻找另一份", [91, 52, 57, 62], "hidden"],
  ["添一个", [154, 155, 156, 157], "more"],
  ["少一个", [163, 164, 165, 166], "less"],
  ["花灯相遇", [120, 122, 125, 126], "add"],
  ["谁回家了", [129, 131, 133, 135], "sub"],
  ["灯笼补缺", [137, 139, 141, 143], "fill"],
  ["刚刚好", [138, 140, 142, 144], "fill"],
  ["来来去去", [5, 48, 49, 42], "sub add sub add"],
  ["帮手工坊", [13, 50, 54, 55], "share fill sub fill"],
  ["长短与差距", [146, 148, 150, 152], "diff"],
  ["新朋友来啦", [158, 159, 160, 161], "more"],
  ["伙伴先走了", [167, 168, 169, 170], "less"],
  ["平分礼物", [172, 173, 174, 175], "share"],
  ["一变二", [181, 182, 183, 184], "double"],
  ["一人一半", [176, 177, 178, 179], "share"],
  ["镜子里的伙伴", [185, 186, 187, 188], "double"],
  ["云后面", [190, 191, 192, 193], "hidden"],
  ["露出和藏起", [194, 195, 196, 197], "hidden"],
  ["四季星路", [58, 59, 60, 61], "add sub fill diff"],
  ["团团花灯会", [153, 180, 189, 198], "diff share double hidden"],
];

export const skills = {
  count: "点数",
  add: "加法",
  sub: "减法",
  fill: "补足",
  hidden: "部分与整体",
  pattern: "重复规律",
  order: "先后顺序",
  spacing: "等距接续",
  group: "分组",
  match: "一一对应",
  compare: "比较多少",
  diff: "相差几个",
  share: "平均分",
  pair: "找同伴",
  countPairs: "数一数有几对",
  extra: "成双和剩余",
  sort: "分类计数",
  measure: "等长测量",
  longer: "比长短",
  units: "换单位",
  balance: "一样多",
  turn: "方向",
  pipe: "连通",
  record: "观察记录",
  halves: "半片拼合",
  mirror: "镜像",
  double: "一变二",
  cover: "铺满",
  fit: "刚好容纳",
  more: "多一个",
  less: "少一个",
};
export const chapters = plan.map(([title, ids, topics], i) => {
  const keys = topics.split(" ");
  const number = i + 1;
  // Garden 63 was displayed as 35, and still occupies the seventh gate.
  const gate = number === 7 ? 63 : 202 + i - Number(i > 6);
  const practice = ids.map((id, k) => ({ id, skill: keys[k] ?? keys[0] }));
  return { number, title, practice, gate };
});
export const course = new Map();
export const checkpoints = new Map();
for (const unit of chapters) {
  const start = 5 * (unit.number - 1);
  for (const [slot, lesson] of unit.practice.entries()) {
    course.set(lesson.id, {
      number: start + slot + 1,
      chapter: unit.number,
      ...lesson,
    });
  }
  course.set(unit.gate, {
    id: unit.gate,
    number: start + 5,
    chapter: unit.number,
    gate: true,
  });
  checkpoints.set(unit.gate, unit);
}
export const reviewTitle = (id) =>
  id === 63
    ? "算术守菜园"
    : chapters[course.get(id).chapter - 1].title + " · 守护战";
export const hasInterlude = id => id >= 4 && id <= 32 && ![9, 22].includes(id);
export const isCheckpoint = (id) => checkpoints.has(id);
export const isNewCheckpoint = (id) => id !== 63 && isCheckpoint(id);

// Select by chapter, never by the storage ID printed on an older receipt.
export const paradeNames = {
  march: "僵尸狼来了",
  fort: "炸弹鸟拆狼堡",
  fleet: "海盗狼抢滩",
  sky: "气球狼空降",
};
export function paradeKind(id) {
  const chapter = checkpoints.get(id)?.number;
  return chapter >= 8 ? ["march", "fort", "fleet", "sky"][(chapter - 8) % 4] : null;
}
// The night games teach both a repeated quantity and a matching ribbon
// of shapes. Use exactly these cycles again when revisiting those scenes.
export const starCycles = [
  [1, 2],
  [3, 1],
  [2, 2, 1],
  [1, 3, 2],
];
export const teachesStarCycles = (id) =>
  id >= 109 && course.get(id)?.skill === "pattern";
export const skillLabels = (id) => {
  const group = checkpoints.get(id);
  if (group?.practice.every((p) => teachesStarCycles(p.id)))
    return ["数量规律", "图形规律"];
  if (teachesStarCycles(id)) return ["数量规律", "图形规律"];
  if (group) return [...new Set(group.practice.map((p) => skills[p.skill]))];
  const skill = course.get(id)?.skill;
  return skill ? [skills[skill]] : [];
};

// Keep a complete example visible. A saved gap selects one cell in the
// following group, or asks for the next cell after two complete groups.
export const starPrompt = "空格里该放几颗星星？";
export const shapePrompt = "找找规律，空格里该放哪个图案？";
// Each row visits the four cycles, starting at the row number modulo four.
// A slot is in the second group. -1 asks for the next group instead.
// One end gap and three internal gaps per row, covering 1, 2 and 3 stars.
const gaps = [
  [1, -1, 2, 1],
  [-1, 2, 2, 0],
  [-1, 1, 1, 1],
  [-1, 1, 0, 2],
  [1, -1, 2, 2],
  [1, -1, 1, 0],
  [-1, 1, 1, 1],
  [2, -1, 0, 2],
];
export function patternTarget(cycle, deck, card) {
  const p = cycle.length;
  const slot = gaps[deck % gaps.length][card];
  const gap = slot < 0 ? 2 * p : p + slot;
  return { gap, answer: cycle[gap % p] };
}
