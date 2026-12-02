export const ECONOMY = {
  version: 2,
  dailyFood: 2,
  welcome: 3,
  paidRepeatsPerLevelPerDay: 2,
  levels: {
    1: { first: 3, repeat: 1 },
    2: { first: 5, repeat: 1 },
    3: { first: 8, repeat: 2 },
  },
  activities: {
    dinner: {
      name: "请朋友吃晚饭",
      cost: 6,
      portion: 2,
      description: "团团请两位兔子朋友来做客，每位准备 2 根胡萝卜。",
    },
    birthday: {
      name: "月亮生日会",
      cost: 12,
      portion: 4,
      description: "给兔子朋友办一场生日会，每位准备 4 根胡萝卜，留下合影！",
    },
  },
};
export function quoteReward(s, level, day) {
  const conf = ECONOMY.levels[level];
  if (!s.completed[level])
    return { amount: conf.first, kind: "first", label: "首次通关" };
  const count = s.ledger.filter(
    (e) => e.kind === "repeat" && e.level === level && e.day === day,
  ).length;
  return {
    amount: count < ECONOMY.paidRepeatsPerLevelPerDay ? conf.repeat : 0,
    kind: "repeat",
    label:
      count < ECONOMY.paidRepeatsPerLevelPerDay ? "复习奖励" : "今天继续练习",
    remaining: Math.max(0, ECONOMY.paidRepeatsPerLevelPerDay - count),
  };
}
