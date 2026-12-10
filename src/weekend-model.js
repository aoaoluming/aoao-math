export const weekendTitles = [
  "苹果雨野餐",
  "玩具洗澡日",
  "后院小工程",
  "饼干分享工坊",
  "阳台绳子剧场",
];
const word = (n) => (n === 2 ? "两" : "零一二三四五六七八九十"[n]);
export const weekendIntros = [
  "爸爸铺好野餐布，等着我们带苹果来。移动篮子接苹果。漏掉也没关系，苹果还会来。把篮子里的苹果拖到篮子外，可以放回去。",
  "宾果想抱着干净的玩具玩。用手指擦擦泥巴，帮玩具洗澡。把右边的泥巴拖到玩具上，可以再玩泥巴。",
  "爸爸的花坛缺一圈围边。点积木装车，把小车拖到花坛，再掀起车斗，也可以点车斗倾倒。把花坛里的积木拖回左边，可以拿回。",
  "全家等着分享你做的饼干。按住盘子上的压模，压出一块饼干。把饼干拖回面团盆，也可以拖到另一只盘子。",
  "宾果的小熊剧场开演啦。划过绳子，让小熊落进软篮。把篮子里的小熊拖回绳子上，可以重新挂起来。",
];
export const weekendBridges = [
  "第一篮苹果送到野餐布上啦！再接着玩一会儿，下一篮留给全家分享。",
  "洗好的玩具送到架子上晾干啦！再玩一会儿，等会儿帮爸爸安排明天洗的玩具。",
  "花坛修好一边，花儿开啦！再开一会儿小车，另一边也等着我们。",
  "两盘饼干端给家人啦！再压几个玩一玩，下一次三位家人一起分享。",
  "小熊安全落在软篮里，演出开始啦！还可以重新挂起来，下一场换一队小熊。",
];
export function weekendVariants(level) {
  return Array.from({ length: 8 }, (_, variant) =>
    [0, 1].map((index) => {
      const a = 2 + ((variant + index) % 3),
        b = 1 + ((Math.floor(variant / 3) + index) % 3),
        total = a + b;
      let prompt,
        answer,
        initial = 0,
        bowls = 0,
        kind;
      if (level === 4) {
        kind = "catch";
        initial = index ? a : 0;
        answer = total;
        prompt = index
          ? `篮子里有${word(a)}个苹果，准备到${word(total)}个吧。`
          : `爸爸要${word(a)}个苹果，宾果要${word(b)}个。一共接多少个？`;
      }
      if (level === 5) {
        kind = "wash";
        initial = 8;
        answer = index ? 8 - b : total;
        prompt = index
          ? `八个玩具，留下${word(b)}个明天洗，今天洗干净其余的。`
          : `爸爸要洗${word(a)}个玩具，宾果要洗${word(b)}个。一共洗干净多少个？`;
      }
      if (level === 6) {
        kind = "truck";
        initial = a;
        answer = Math.min(10, total + index);
        prompt = `花坛已经有${word(a)}块积木，运来一些，补到${word(answer)}块吧。`;
      }
      if (level === 7) {
        kind = "press";
        bowls = index ? 3 : 2;
        answer = 1 + ((variant + index) % 3);
        initial = bowls * answer;
        prompt = `${word(initial)}份面团，做饼干分给${word(bowls)}个盘子，每盘一样多。`;
      }
      if (level === 8) {
        kind = "rope";
        initial = total + 2;
        answer = initial - b;
        prompt = `挂着${word(initial)}只小熊，送${word(b)}只到下面的软篮。绳子上留下其余的小熊。`;
      }
      return {
        id: `A${level}-Q${index + 1}`,
        version: 1,
        variant,
        type: kind,
        tag:
          level === 7
            ? "等量分配"
            : level === 8
              ? "减法变化"
              : level === 6
                ? "补足"
                : "数量关系",
        title: weekendTitles[level - 4],
        prompt,
        answer,
        initial,
        bowls,
        a,
        b,
      };
    }),
  );
}
export function weekendDraft(q, free = false) {
  return {
    items: Array(
      q.type === "wash" ? 8 : q.type === "rope" ? q.initial : 0,
    ).fill(0),
    count: free ? 0 : q.type === "catch" || q.type === "truck" ? q.initial : 0,
    load: 0,
    truckX: 260,
    basketX: 500,
    plates: Array(q.bowls || 2).fill(0),
    attempts: 0,
    operations: 0,
    solved: false,
    activeMs: 0,
  };
}
export function weekendAnswer(q, d) {
  return q.type === "wash"
    ? d.items.filter((x) => x >= 1).length
    : q.type === "rope"
      ? d.items.filter((x) => !x).length
      : q.type === "press"
        ? [...d.plates]
        : d.count;
}
export function weekendCorrect(q, d) {
  const v = weekendAnswer(q, d);
  return Array.isArray(v)
    ? v.length === q.bowls && v.every((n) => n === q.answer)
    : v === q.answer;
}

export const weekendEndings = [
  "苹果送到野餐布上，全家可以一起野餐啦！",
  "玩具洗干净了，宾果抱着小熊回家啦！",
  "积木围好花坛，爸爸的小花园开花啦！",
  "每位家人都有一样多的饼干，一起开动吧！",
  "小熊落在软篮里，阳台演出成功啦！",
];
