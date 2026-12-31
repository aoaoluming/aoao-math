// Only the catalogue and drop rule travel with the menu. The room, gesture
// controller and botanical drawings are loaded together on first visit.
// Keep IDs stable in saves even if the shelves or album are rearranged.
const seasons = [
  [
    2,
    1,
    {
      gold: "金线菊",
      daisy: "雏菊",
      pansy: "三色堇",
      mossrose: "太阳花",
      cosmos: "波斯菊",
      plumbago: "蓝雪花",
      cornflower: "矢车菊",
      primrose: "月见草",
      dandelion: "蒲公英",
      buttercup: "毛茛花",
      flax: "蓝亚麻",
      forget: "勿忘我",
    },
  ],
  [
    3,
    2,
    {
      tulip: "郁金香",
      sunflower: "向日葵",
      glory: "牵牛花",
      violet: "紫罗兰",
      pink: "石竹",
      bells: "铃兰",
      poppy: "虞美人",
      daffodil: "水仙花",
      freesia: "小苍兰",
      zinnia: "百日菊",
      balloon: "桔梗",
      clover: "红三叶",
    },
  ],
  [
    4,
    2,
    {
      hyacinth: "风信子",
      lily: "百合花",
      lavender: "薰衣草",
      rose: "玫瑰",
      calla: "马蹄莲",
      hydrangea: "绣球花",
      iris: "鸢尾花",
      snapdragon: "金鱼草",
      cactus: "仙人掌花",
      clematis: "铁线莲",
      fuchsia: "倒挂金钟",
      lupine: "鲁冰花",
    },
  ],
  [
    5,
    3,
    {
      peony: "牡丹",
      orchid: "蝴蝶兰",
      lotus: "荷花",
      camellia: "山茶花",
      hibiscus: "扶桑花",
      bird: "天堂鸟",
      dahlia: "大丽花",
      cyclamen: "仙客来",
      wisteria: "紫藤",
      hearts: "荷包牡丹",
      waterlily: "睡莲",
      protea: "帝王花",
    },
  ],
];
// The new wishes include fruit. Keep the old IDs, their order and the
// unfinished draw bag intact. A full new cycle still averages two carrots.
const wishes = [
  ["rainbow", "彩虹花", 3, 2],
  ["moon", "月亮花", 3, 2],
  ["banana", "香蕉", 4, 2],
  ["apple", "苹果", 4, 2],
  ["strawberry", "草莓", 2, 1],
  ["grape", "葡萄", 5, 3],
  ["bubbles", "泡泡花", 2, 1],
  ["pinwheel", "风车花", 3, 2],
  ["umbrella", "小伞花", 4, 2],
  ["lantern", "灯笼花", 4, 2],
  ["boat", "纸船花", 3, 2],
  ["icecream", "冰淇淋花", 5, 3],
];
export const wishSeeds = wishes.map(([id]) => id);
export const fruitSeeds = ["banana", "apple", "strawberry", "grape"];
// The numeral belongs to the blossom. Its water and harvest use the same
// four tiers as the other flowers, including zero and one hundred.
const numbers = [
  [1, 2],
  [2, 2],
  [3, 3],
  [4, 3],
  [5, 3],
  [6, 4],
  [7, 4],
  [8, 4],
  [9, 4],
  [0, 2],
  [20, 5],
  [99, 5],
  [100, 5],
].map(([number, days]) => ({
  id: "number" + number,
  number,
  name: "数字花 " + number,
  days,
  yieldCount: days === 2 ? 1 : days === 5 ? 3 : 2,
}));
export const numberSeeds = numbers.map((f) => f.id);
// Album order is independent of the old seed IDs and of any in-progress
// shuffle bag. Each sheet has equal numbers of 2, 3, 4 and 5 day plants.
const garden = [
  [
    "枝头春花",
    [
      ["cherry", "樱花", 3],
      ["magnolia", "玉兰花", 5],
      ["winterjasmine", "迎春花", 2],
      ["peach", "桃花", 3],
      ["pear", "梨花", 4],
      ["redbud", "紫荆花", 5],
      ["plum", "梅花", 2],
      ["lilac", "丁香花", 4],
      ["crabapple", "海棠花", 4],
      ["forsythia", "连翘", 2],
      ["azalea", "杜鹃花", 5],
      ["apricot", "杏花", 3],
    ],
  ],
  [
    "小院花香",
    [
      ["osmanthus", "桂花", 2],
      ["jasmine", "茉莉花", 3],
      ["gardenia", "栀子花", 4],
      ["wintersweet", "腊梅", 2],
      ["kapok", "木棉花", 5],
      ["silktree", "合欢花", 4],
      ["frangipani", "鸡蛋花", 3],
      ["pomegranate", "石榴花", 5],
      ["crape", "紫薇花", 4],
      ["sharon", "木槿花", 5],
      ["michelia", "含笑花", 3],
      ["murraya", "九里香", 2],
    ],
  ],
  [
    "花店花束",
    [
      ["carnation", "康乃馨", 4],
      ["gypsophila", "满天星", 2],
      ["gerbera", "非洲菊", 3],
      ["lisianthus", "洋桔梗", 5],
      ["anthurium", "红掌", 4],
      ["gladiolus", "剑兰", 5],
      ["paeonia", "芍药花", 5],
      ["gomphrena", "千日红", 2],
      ["echinacea", "松果菊", 3],
      ["alstroemeria", "六出花", 4],
      ["delphinium", "飞燕草", 2],
      ["chrysanthemum", "菊花", 3],
    ],
  ],
  [
    "田野花丛",
    [
      ["rapeseed", "油菜花", 2],
      ["balsam", "凤仙花", 3],
      ["cockscomb", "鸡冠花", 4],
      ["pea", "豌豆花", 2],
      ["pumpkin", "南瓜花", 5],
      ["sesame", "芝麻花", 3],
      ["eggplant", "茄子花", 4],
      ["cotton", "棉花", 5],
      ["salvia", "一串红", 3],
      ["hollyhock", "蜀葵", 5],
      ["marigold", "万寿菊", 4],
      ["milkvetch", "紫云英", 2],
    ],
  ],
  [
    "阳台花盆",
    [
      ["clivia", "君子兰", 5],
      ["amaryllis", "朱顶红", 4],
      ["geranium", "天竺葵", 3],
      ["kalanchoe", "长寿花", 2],
      ["schlumbergera", "蟹爪兰", 4],
      ["chinarose", "月季花", 5],
      ["nasturtium", "旱金莲", 3],
      ["rainlily", "风雨兰", 2],
    ],
  ],
  [
    "爬藤花架",
    [
      ["bougainvillea", "三角梅", 3],
      ["honeysuckle", "金银花", 2],
      ["campsis", "凌霄花", 4],
      ["multiflora", "蔷薇花", 5],
      ["flamevine", "炮仗花", 4],
      ["cypressvine", "茑萝花", 2],
      ["banksia", "木香花", 3],
      ["passionflower", "西番莲", 5],
    ],
  ],
];
export const gardenSheets = garden.map(([title, entries]) => ({
  title,
  seeds: entries.map(([id]) => id),
}));
export const gardenSeeds = gardenSheets.flatMap(({ seeds }) => seeds);
const packets = (keys) => Object.fromEntries(keys.map((id) => [id, 1]));
const wishPackets = packets(wishSeeds);
const numberPackets = packets(numberSeeds);
const gardenPackets = packets(gardenSeeds);
const starterPackets = {
  ...wishPackets,
  lotus: 1,
  gold: 1,
  tulip: 1,
  hyacinth: 1,
  glory: 1,
  ...numberPackets,
  ...gardenPackets,
};
export const starterCount = Object.keys(starterPackets).length;
export const flowers = Object.fromEntries([
  ...wishes.map(([id, name, days, yieldCount]) => [
    id,
    { id, name, days, yieldCount },
  ]),
  ...seasons.flatMap(([days, yieldCount, group]) =>
    Object.entries(group).map(([id, name]) => [
      id,
      { id, name, days, yieldCount },
    ]),
  ),
  ...numbers.map((f) => [f.id, f]),
  ...garden.flatMap(([, entries]) =>
    entries.map(([id, name, days]) => [
      id,
      { id, name, days, yieldCount: days === 2 ? 1 : days === 5 ? 3 : 2 },
    ]),
  ),
]);
export const varieties = Object.keys(flowers);
export const rackSize = 32;
export const freePots = 8;
export const maxHouses = 4; // One original and at most three purchases.
export const housePrice = 128;
export const dropPolicy = { first: 0.6, repeat: 0.4, maxMisses: 2, daily: 4 };
export const seedAnnouncement = "找到花种啦，去大花房种花吧！";

// Preserve the original pots field. Additional rooms have no inventory,
// watering clock or gifts of their own. false = stand, null = empty pot.
export const emptyHouse = () =>
  Array(rackSize).fill(false).fill(null, 0, freePots);
export const houseCount = (g) => 1 + (g.extraRooms?.length || 0);
export function housePots(g, house = 0) {
  if (!Number.isInteger(house) || house < 0 || house >= houseCount(g))
    return null;
  return house === 0 ? g.pots : g.extraRooms[house - 1];
}
export function newNursery() {
  // Only the first house gets the welcome plants and seed packets.
  const pots = emptyHouse();
  const gift = (seed, water) => ({
    id: "welcome-" + seed,
    seed,
    water,
    last: "",
  });
  pots[0] = gift("sunflower", 3);
  pots[2] = gift("rose", 2);
  pots[5] = gift("dandelion", 1);
  const seeds = { ...starterPackets };
  const supplied = [
    ...Object.keys(seeds),
    ...pots.filter(Boolean).map((p) => p.seed),
  ];
  return {
    version: 3,
    gardenGift: true,
    pots,
    seeds,
    album: ["sunflower"],
    pool: varieties.filter((k) => !supplied.includes(k)),
    day: "",
    drops: 0,
    misses: 0,
    newest: null,
  };
}

// Visiting a room must not dirty a guest profile. Commit the upgrade with
// the first real action or level settlement, just like the original gifts.
// An explicit zero in a seed inventory means it has already been used.
export function upgradedSeeds(g) {
  if (g.version >= 3 && g.gardenGift) return g.seeds;
  return {
    ...(g.version === 1 ? wishPackets : {}),
    ...(g.version < 3 ? numberPackets : {}),
    ...(!g.gardenGift ? gardenPackets : {}),
    ...g.seeds,
  };
}
export function nursery(s) {
  const old = s.pet.nursery;
  if (!old) return newNursery();
  if (old.version >= 3 && old.gardenGift) return old;
  const next = structuredClone(old);
  next.seeds = upgradedSeeds(old);
  // v4 denotes extra houses, independently of which packet sets were given.
  next.version = Math.max(old.version, 3);
  next.gardenGift = true;
  return next;
}

const isVariety = (k) => typeof k === "string" && Object.hasOwn(flowers, k);
const sender = (name) =>
  typeof name === "string" && /^[\p{Script=Han}A-Za-z0-9_-]{1,24}$/u.test(name);
const date = (d) =>
  typeof d === "string" && (!d || /^\d{4}-\d\d-\d\d$/.test(d));
const within = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const unique = (a) =>
  Array.isArray(a) &&
  a.length <= varieties.length &&
  a.every(isVariety) &&
  new Set(a).size === a.length;
export const potCount = (g, house = 0) =>
  housePots(g, house)?.filter((p) => p !== false).length ?? 0;
export const canExpand = (g) =>
  houseCount(g) < maxHouses && potCount(g, houseCount(g) - 1) === rackSize;
export const ripe = (p) => !!p && p.water === flowers[p.seed].days;
export const thirsty = (p, day) => !!p && !ripe(p) && p.last < day;

export function validNursery(g) {
  if (g === undefined) return true; // Backups made before this room existed.
  if (
    !g ||
    ![1, 2, 3, 4].includes(g.version) ||
    (g.gardenGift !== undefined && g.gardenGift !== true) ||
    (g.version === 4
      ? !Array.isArray(g.extraRooms) ||
        !g.extraRooms.length ||
        g.extraRooms.length >= maxHouses
      : g.extraRooms !== undefined) ||
    !date(g.day) ||
    !within(g.drops, dropPolicy.daily) ||
    !within(g.misses, dropPolicy.maxMisses) ||
    !unique(g.pool) ||
    !unique(g.album) ||
    (g.newest != null && !isVariety(g.newest)) ||
    !g.seeds ||
    typeof g.seeds !== "object" ||
    Array.isArray(g.seeds)
  )
    return false;
  for (const [k, n] of Object.entries(g.seeds))
    if (!isVariety(k) || !within(n, Number.MAX_SAFE_INTEGER)) return false;
  const ids = new Set();
  if (g.gifts !== undefined) {
    if (!Array.isArray(g.gifts)) return false;
    for (const p of g.gifts) {
      if (
        !p ||
        typeof p.id !== "string" ||
        !/^gift-[1-9]\d*$/.test(p.id) ||
        ids.has(p.id) ||
        !isVariety(p.seed) ||
        !sender(p.from)
      )
        return false;
      ids.add(p.id);
    }
  }
  for (let house = 0; house < houseCount(g); house++) {
    const pots = housePots(g, house);
    if (
      !Array.isArray(pots) ||
      pots.length !== rackSize ||
      potCount(g, house) < (house === houseCount(g) - 1 ? freePots : rackSize)
    )
      return false;
    for (const p of pots) {
      if (p === false || p === null) continue;
      if (
        !p ||
        !isVariety(p.seed) ||
        !within(p.water, flowers[p.seed].days) ||
        !date(p.last) ||
        typeof p.id !== "string" ||
        !p.id ||
        (p.from !== undefined && (!sender(p.from) || !ripe(p))) ||
        ids.has(p.id)
      )
        return false;
      ids.add(p.id);
    }
  }
  return true;
}

// Called inside the existing successful run settlement, never by a render,
// pending level, failed defence or replay of a receipt. No extra wallet row.
export function awardSeed(s, kind, day, random = Math.random) {
  const g = nursery(s);
  if (day < g.day || day < s.pet.day) return null;
  s.pet.nursery = g;
  const firstVisit = !g.day;
  if (day > g.day) {
    g.day = day;
    g.drops = 0;
  }
  if (g.drops >= dropPolicy.daily) return null;
  if (
    !firstVisit &&
    g.misses < dropPolicy.maxMisses &&
    random() >= dropPolicy[kind]
  ) {
    g.misses++;
    return null;
  }
  if (!g.pool.length) g.pool = [...varieties];
  const [seed] = g.pool.splice(Math.floor(random() * g.pool.length), 1);
  g.seeds[seed] = (g.seeds[seed] || 0) + 1;
  g.newest = seed;
  g.misses = 0;
  g.drops++;
  return seed;
}
