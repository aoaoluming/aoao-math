import { playroomStories, playroomQuestion } from "./playroom-model.js";
import { homeWorkshopStories, workshopQuestion } from "./workshop-model.js";
import { studioStories, studioQuestion } from "./math-studio-model.js";
import { discoveryStories, discoveryQuestion } from "./discovery-model.js";

export const tooBigLine = "这块放不下。看看油箱里还有多少空位。";

export const bonusStories = {
  ...discoveryStories,
  ...studioStories,
  ...playroomStories,
  9: {
    title: "巴士加油站",
    subtitle: "手控巴士 · 整块加油",
    character: "bingo",
    intro: "开巴士去加油站。拖着巴士，可以换车道。",
    bridge: "油加满啦！开巴士去找宾果，再到下一站。",
    ending: "油箱加满了！巴士带着全家到家啦。",
  },
  ...homeWorkshopStories,
  15: {
    title: "后院磁钓鱼",
    subtitle: "拖磁铁 · 钓玩具鱼",
    character: "dad",
    intro: "拖拖红蓝磁铁，碰到鱼就会吸住。把鱼带进桶，或放回水里。",
    bridge: "爸爸看到你钓的鱼啦！我们把玩具鱼放回去，再钓一轮。",
    ending: "玩具鱼收拾好啦！爸爸和宾果一起把桶带回家。",
  },
};

const number = (n) => ["零", "一", "两", "三", "四", "五", "六", "七", "八"][n];

export function bonusVariants(level) {
  return [0, 1, 2, 3].map((variant) =>
    [0, 1].map((index) => {
      let spec;
      if (level === 9) {
        const [initial, capacity] = [
          [2, 3],
          [2, 4],
          [3, 5],
          [1, 4],
        ][(variant + index) % 4];
        const gap = capacity - initial;
        const sizes = [gap, gap === 1 ? 4 : gap - 1, 6];
        const order = (variant + index) % sizes.length;
        spec = {
          type: "fuel",
          tag: "容量补足",
          initial,
          capacity,
          sizes: sizes.slice(order).concat(sizes.slice(0, order)),
          answer: capacity,
          prompt: `油箱有${number(capacity)}格，已经有${number(initial)}格油。拖一块油块，刚好加满。`,
        };
      } else if (level === 15) {
        const initial = 5 + (variant % 3);
        const target = 2 + (variant % 2);
        spec = {
          type: index ? "fish-remaining" : "fish-caught",
          tag: index ? "减法变化" : "对应数量",
          initial,
          answer: target,
          prompt: index
            ? `池里有${number(initial)}条玩具鱼。钓走一些，池里留下${number(target)}条鱼。`
            : `宾果想看看${number(target)}条玩具鱼。钓${number(target)}条放进桶吧。`,
        };
      } else if (discoveryStories[level]) {
        spec = { ...discoveryQuestion(level, variant, index), layoutKey: variant };
      } else {
        spec =
          level >= 21
            ? studioQuestion(level, variant, index)
            : level >= 16
            ? playroomQuestion(level, variant, index)
            : workshopQuestion(level, variant, index);
      }
      return {
        id: `A${level}-Q${index + 1}`,
        title: bonusStories[level].title,
        version: 1,
        variant,
        ...spec,
      };
    }),
  );
}

export function bonusDraft(q) {
  return {
    ...(q.type === "fuel"
      ? { cartridge: null }
      : { inBucket: Array(q.initial).fill(false) }),
    solved: false,
    attempts: 0,
    operations: 0,
    activeMs: 0,
  };
}

export function bonusAnswer(q, draft) {
  if (q.type === "fuel") return q.initial + (q.sizes[draft.cartridge] ?? 0);
  const caught = draft.inBucket.filter(Boolean).length;
  return q.type === "fish-remaining" ? q.initial - caught : caught;
}

export function fitCartridge(q, draft, index) {
  if (draft.solved || draft.cartridge === index) return false;
  if (
    index !== null &&
    (draft.cartridge !== null ||
      !q.sizes[index] ||
      q.initial + q.sizes[index] > q.capacity)
  )
    return false;
  draft.cartridge = index;
  return true;
}
