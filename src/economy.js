export const ECONOMY = {
  version: 3,
  dailyFood: 2,
  dailyRepeatBudget: 8,
  welcome: 3,
  paidRepeatsPerLevelPerDay: 2,
  levels: {
    ...Object.fromEntries(Array.from({length:177},(_,i)=>[74+i,{first:4,repeat:2}])),
    64: { first: 4, repeat: 2 },
    65: { first: 4, repeat: 2 },
    66: { first: 4, repeat: 2 },
    67: { first: 4, repeat: 2 },
    68: { first: 4, repeat: 2 },
    69: { first: 4, repeat: 2 },
    70: { first: 4, repeat: 2 },
    71: { first: 4, repeat: 2 },
    72: { first: 4, repeat: 2 },
    73: { first: 4, repeat: 2 },

    63: { first: 4, repeat: 2 },
    1: { first: 3, repeat: 1 },
    2: { first: 5, repeat: 1 },
    3: { first: 8, repeat: 2 },
    4: { first: 3, repeat: 1 },
    5: { first: 3, repeat: 1 },
    6: { first: 4, repeat: 2 },
    7: { first: 4, repeat: 2 },
    8: { first: 4, repeat: 2 },
    9: { first: 4, repeat: 2 },
    10: { first: 4, repeat: 2 },
    11: { first: 4, repeat: 2 },
    12: { first: 4, repeat: 2 },
    13: { first: 4, repeat: 2 },
    14: { first: 4, repeat: 2 },
    15: { first: 4, repeat: 2 },
    16: { first: 4, repeat: 2 },
    17: { first: 4, repeat: 2 },
    18: { first: 4, repeat: 2 },
    19: { first: 4, repeat: 2 },
    20: { first: 4, repeat: 2 },
    21: { first: 4, repeat: 2 },
    22: { first: 4, repeat: 2 },
    23: { first: 4, repeat: 2 },
    24: { first: 4, repeat: 2 },
    25: { first: 4, repeat: 2 },
    26: { first: 4, repeat: 2 },
    27: { first: 4, repeat: 2 },
    28: { first: 4, repeat: 2 },
    29: { first: 4, repeat: 2 },
    30: { first: 4, repeat: 2 },
    31: { first: 4, repeat: 2 },
    32: { first: 4, repeat: 2 },
    33: { first: 4, repeat: 2 },
    34: { first: 4, repeat: 2 },
    35: { first: 4, repeat: 2 },
    36: { first: 4, repeat: 2 },
    37: { first: 4, repeat: 2 },
    38: { first: 4, repeat: 2 },
    39: { first: 4, repeat: 2 },
    40: { first: 4, repeat: 2 },
    41: { first: 4, repeat: 2 },
    42: { first: 4, repeat: 2 },
    ...Object.fromEntries(Array.from({length:20},(_,i)=>[43+i,{first:4,repeat:2}])),

  },
  activities: {
    dinner: {
      name: "请朋友吃晚饭",
      cost: 6,
      portion: 2,
      description: "把胡萝卜煮成香香的汤，搅汤、舀汤，请三只兔子一起喝。",
    },
    birthday: {
      name: "月亮生日会",
      cost: 12,
      portion: 4,
      description: "一起装饰水果蛋糕、划灭蜡烛，留下生日合影！",
    },
  },
};
export function quoteReward(s, level, day) {
  const conf = ECONOMY.levels[level];
  if (!s.completed[level])
    return { amount: conf.first, kind: "first", label: "首次通关" };
  const remainingBudget = Math.max(
    0,
    ECONOMY.dailyRepeatBudget -
      s.ledger
        .filter((e) => e.kind === "repeat" && e.day === day)
        .reduce((sum, e) => sum + Math.max(0, e.amount), 0),
  );
  const count = s.ledger.filter(
    (e) => e.kind === "repeat" && e.level === level && e.day === day,
  ).length;
  return {
    amount:
      count < ECONOMY.paidRepeatsPerLevelPerDay
        ? Math.min(conf.repeat, remainingBudget)
        : 0,
    kind: "repeat",
    label:
      remainingBudget > 0 && count < ECONOMY.paidRepeatsPerLevelPerDay
        ? "复习奖励" : "今天继续练习",
    remaining: remainingBudget > 0 ? Math.max(0, ECONOMY.paidRepeatsPerLevelPerDay - count) : 0,
  };
}
