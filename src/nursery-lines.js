import {
  varieties,
  flowers,
  seedAnnouncement,
  housePrice,
} from "./seed-catalog.js";

export const words = {
  found: seedAnnouncement,
  plant: "把种子袋拖进空花盆吧！",
  pick: "点一个空花盆，种下去。",
  water: "点一下水壶，给大家浇水。",
  single: "点一下小水滴，也能浇水。",
  sleep: "小花喝饱了，明天再来吧！",
  grow: "发芽啦！明天再来浇水吧。",
  bloom: "花开啦！点开看看吧。",
  ripe: "点开花朵，看看长出了几根胡萝卜。",
  gather: "点小篮子收胡萝卜。想留着，就点叉叉。",
  gathered: "胡萝卜进篮子啦！又有空花盆了。",
  full: "花盆住满啦！可以先看看开好的花。",
  explore: "闯过一关，有机会拿到花种。",
  tomorrow: "今天的花种收齐啦，明天再去找吧！",
  wrong: "这里有小花了，换个空花盆吧。",
  stand: "先找找空花盆。",
  back: "还没浇水，点弯箭头可以拿回种子。",
  returned: "种子放回去啦！",
  arrange: "拖动花盆，给它换个位置。",
  album: "点一朵花，听听它叫什么。",
  bookmarks: "点下面的小花换一页，点大花听名字。",
  chooseFlower: "喜欢这朵花？点种子袋，再选一个空花盆。",
  watch: "点点花朵，看看会发生什么。",
  pond: "小水盆里有荷叶啦！点水壶浇水吧。",
  trellis: "小藤蔓有架子爬啦！",
  sand: "仙人掌住在沙子里。",
  blow: "点一下蒲公英，吹一吹！",
  ripple: "点一点水面，看水波圈。",
  visitor: "点点花，看看谁来采花蜜。",
  hearts: "轻轻碰一碰，送你小爱心。",
  chime: "碰一碰，小铃铛摇一摇。",
  buy2: "要用两根胡萝卜，买一个花盆吗？",
  buy4: "要用四根胡萝卜，买一个花盆吗？",
  buy6: "要用六根胡萝卜，买一个花盆吗？",
  short: "先给月团团留好饭，再攒些胡萝卜吧。",
  bought: "新花盆到啦！",
  buyHouse: `花${numeral(housePrice)}根胡萝卜，买一间带八个花盆的新花房吗？`,
  shortHouse: `新花房要${numeral(housePrice)}根胡萝卜，再攒一攒吧！`,
  newHouse: "新花房里有八个空花盆！",
  switchHouse: "点上面的小屋，换一间花房。",
  waterHouse: "点水壶，只浇这间花房。",
  otherThirsty: "还有花要浇水，点带水滴的小屋吧。",
  house1: "第一间花房。",
  house2: "第二间花房。",
  house3: "第三间花房。",
  house4: "第四间花房。",
  wishes: "点一点，看看花盆里长出了什么。",
  fruit: "果子熟啦！点开看看吧。",
  fruitReady: "点点果子，看看能收几根胡萝卜。",
  fruitSleep: "今天喝饱啦，果子还在长。",
  rainbow: "摸摸彩虹，看看光跑到哪儿去。",
  moon: "摇摇月亮，叫醒小星星。",
  banana: "点点香蕉，排队弯弯腰。",
  apple: "点苹果，看看谁先跳。",
  strawberry: "摸摸草莓，小黄点亮起来。",
  grape: "碰一碰葡萄，一颗一颗摇起来。",
  bubbles: "戳个泡泡，再吹一个。",
  pinwheel: "点点风车，转起来吧！",
  umbrella: "点一下收伞，再点一下撑开。",
  lantern: "点亮小灯笼吧！",
  boat: "点一点，让小纸船摇一摇。",
  icecream: "点一下，换个口味加颗糖。",
  numbers: "挑一朵数字花，听听它是几。",
  fireflies: "点点花，或者摸摸萤火虫。",
  rows: "每排十只，用手划一划。",
  shortRow: "最后一排有九只，划一划吧！",
  pondEmpty: "没有萤火虫，划一划水面吧！",
  zero: "零，一只也没有。",
  asleep: "萤火虫都睡着了。",
  another: "点月亮，让萤火虫睡觉吧。",
};
export const flavors = [
  "草莓味。",
  "香草味。",
  "芒果味。",
  "薄荷味。",
  "巧克力味。",
];
export function numeral(n, afterHundreds = false) {
  const digits = "零一二三四五六七八九";
  if (n >= 100) {
    const rest = n % 100;
    return (
      digits[Math.floor(n / 100)] +
      "百" +
      (rest ? (rest < 10 ? "零" : "") + numeral(rest, true) : "")
    );
  }
  if (n < 10) return digits[n];
  return (
    (n < 20 && !afterHundreds ? "" : digits[Math.floor(n / 10)]) +
    "十" +
    (n % 10 ? digits[n % 10] : "")
  );
}
export const nameOf = Object.fromEntries(
  varieties.map((k) => {
    const { number, name } = flowers[k];
    return [
      k,
      number == null ? `这是${name}。` : `这是数字${numeral(number)}。`,
    ];
  }),
);
// A 99 pond can also light its short row first (9, 19, ... 99).
export const fireflyCounts = Object.fromEntries(
  Array.from({ length: 100 }, (_, i) => i + 1)
    .filter((n) => n <= 10 || n % 10 === 0 || n % 10 === 9)
    .map((n) => [n, `亮了${n === 2 ? "两" : numeral(n)}只。`]),
);
