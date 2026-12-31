import { actionArt } from "./interaction-art.js";
import { rabbit } from "./art.js";
import {
  flowers,
  ripe,
  thirsty,
  varieties,
  dropPolicy,
  wishSeeds,
  numberSeeds,
  gardenSeeds,
  gardenSheets,
  fruitSeeds,
  houseCount,
  housePots,
  housePrice,
  freePots,
  canExpand,
} from "./seed-catalog.js";
import {
  plantArt,
  specimenIcon,
  stand,
  waterIcon,
  glassHouse,
  carrotIcon,
  plusIcon,
  nextIcon,
  envelope,
  wateringCan,
  albumArt,
  basket,
  flowerIcon,
  habitat,
  undoIcon,
  emptyPotArt,
} from "./nursery-art.js";
import { packetIcon } from "./seed-entry.js";
import { words } from "./nursery-lines.js";
import { pondView } from "./nursery-fireflies.js";
import { nurserySkin } from "./nursery-skin.js";
import { friendsArt, ribbon } from "./friend-art.js";
import { avatar } from "./friend-avatar.js";

export const pageSize = 6,
  albumSize = 12;
const newFlowers = new Set(gardenSeeds);
const ordinary = varieties.filter(
  (k) => !numberSeeds.includes(k) && !newFlowers.has(k),
);
const sheets = Array.from(
  { length: Math.ceil(ordinary.length / albumSize) },
  (_, i) => ordinary.slice(i * albumSize, (i + 1) * albumSize),
);
export const numberPage = sheets.length;
sheets.push(numberSeeds, ...gardenSheets.map(({ seeds }) => seeds));
export const albumCount = sheets.length;
// The front five sheets and the numeral shortcut keep their old positions.
const tabs = [
  "rainbow",
  "primrose",
  "tulip",
  "hyacinth",
  "lotus",
  "number8",
  ...gardenSheets.map(({ seeds }) => seeds[0]),
];
const pageTitle = (i) =>
  i === 0
    ? "心愿花果"
    : i === numberPage
      ? "数字花"
      : gardenSheets[i - numberPage - 1]?.title || "花图鉴";
const btn = (part, name, body, extra = "") =>
  `<button data-grow="${part}" aria-label="${name}" ${extra}>${body}</button>`;
const repeat = (n, art) => art.repeat(n);
const shut = btn("close", "收起来", "×");
const replay = btn("listen", "再听一次", actionArt("listen"));
const rabbitFace = `<svg viewBox="-25 -38 50 61" aria-hidden="true">
  <g stroke="#825848" stroke-width="2.5" stroke-linecap="round">
    <path d="M-13-7C-29-44-9-49-3-12H3C9-49 29-44 13-7" fill="#fff8e6"/>
    <path d="M-10-12L-15-29M10-12L15-29" stroke="#f6b4a7" stroke-width="4"/>
    <ellipse rx="22" ry="17" cy="3" fill="#fffaeb"/>
    <path d="M-9 1v2M9 1v2M-4 8Q0 13 4 8" fill="none" stroke="#573d3d" stroke-width="3.3"/>
    <path d="M-16 7h3M13 7h3" stroke="#ffb0a2" stroke-width="4"/>
  </g>
</svg>`;
const backArrow = `<svg viewBox="0 0 56 52" class="house-back" aria-hidden="true">
  <path d="M25 9L8 25L25 41M9 25H34Q47 25 47 38" stroke="#256958" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
export const nurseryView = () => `<section class="nursery">
  <style>${nurserySkin}</style>
  ${glassHouse()}
  <div class="nursery-base">
    <header>
      ${btn("home", "回家", actionArt("home") + backArrow)}
      <h1>月团团的花房</h1>
      <div class="visit-title"></div>
      <nav class="house-tray" aria-label="我的花房"></nav>
      <span class="nursery-capacity"></span>
      <button data-visit="friends" aria-label="好友花房" hidden>${friendsArt}<span>好友</span></button>
      <button data-visit="gifts" hidden></button>
      ${btn("numbers", "看数字花", flowerIcon("number8") + "<span>数字花</span>")}
      ${btn("album", "看花图鉴", albumArt + "<span>花图鉴</span>")}
      <div class="nursery-wallet">${basket}<b></b></div>
      ${replay}
    </header>
    <main class="garden-aisle">
    ${[0, 1]
      .map(
        (side) => `<div class="flower-rack">
    ${Array.from(
      { length: 4 },
      (_, row) => `<div class="planter-row">
       ${Array.from({ length: 4 }, (_, col) => `<button data-slot="${row * 8 + side * 4 + col}"></button>`).join("")}
    </div>`,
    ).join("")}</div>`,
      )
      .join("")}
    </main>
    <footer>
      ${btn("water", "一键浇水", wateringCan + '<span>全浇水</span><i></i><b class="can-house"></b>')}
      <div class="seed-tray">
        ${btn("prev", "上一页花种", nextIcon)}
        <div class="seed-packets"></div>
        ${btn("next", "下一页花种", nextIcon)}
      </div>
      ${btn("undo", "拿回还没浇水的种子，或撤回移盆", undoIcon + "<span>撤回</span>")}
      <div class="visit-tools"></div>
      <div class="nursery-bunny">${rabbit()}</div>
    </footer>
    <p class="nursery-line" aria-live="polite"></p>
  </div>
  <div class="greenhouse-effects"></div>
  <svg class="grow-demo" aria-hidden="true"></svg>
 </section>`;

// The large numbered roofs are independent of the packet paging arrows.
export function roof(n) {
  return `<svg viewBox="0 0 76 64" aria-hidden="true" class="house-roof roof-${n}">
    <path d="M9 27L38 7L67 27V54Q67 60 61 60H15Q9 60 9 54Z" fill="#ffefb5" stroke="#644539" stroke-width="3"/>
    <path d="M13 30H23V52H13ZM53 30H63V52H53Z" fill="#91ddd2" stroke="#378080" stroke-width="2"/>
    <path d="M8 52H68V59H8Z" fill="var(--roof)" stroke="#644539" stroke-width="2.6"/>
    <path d="M4 26L33 5Q38 1 43 5L72 26Q76 30 71 34Q68 36 64 33L38 15L12 33Q7 36 4 32Q1 29 4 26" fill="var(--roof)" stroke="#644539" stroke-width="3" stroke-linejoin="round"/>
    <path d="M13 24L33 10" stroke="#fff6cf" stroke-width="3" stroke-linecap="round"/>
    <rect x="22" y="22" width="32" height="37" rx="12" fill="#fff9e2" stroke="#734931" stroke-width="2.6"/>
    <text x="38" y="51" text-anchor="middle" font-size="30" font-weight="900" fill="#50352f">${n}</text>
  </svg>`;
}

export function houseTabs(g, active, day, visiting = false) {
  const count = houseCount(g),
    add = !visiting && canExpand(g);
  if (count === 1 && !add) return "";
  const roofs = Array.from({ length: count }, (_, i) => {
    const dry = housePots(g, i).filter((p) => thirsty(p, day)).length;
    const status = dry ? `，${dry}盆要浇水` : "";
    return `<button data-house="${i + 1}" data-dry="${dry}" aria-label="第${i + 1}间花房${status}" aria-pressed="${active === i}">${roof(i + 1)}${dry ? `<i>${waterIcon}</i>` : ""}</button>`;
  }).join("");
  return (
    roofs +
    (add
      ? btn(
          "add-house",
          `添第${count + 1}间花房，${housePrice}根胡萝卜`,
          `<span>${roof(count + 1)}${plusIcon}</span>${housePrice}${carrotIcon}`,
        )
      : "")
  );
}

export function placeView(p, index, day, plus, price) {
  const flower = p && flowers[p.seed];
  const kind =
    p === false
      ? "stand"
      : !p
        ? "empty"
        : ripe(p)
          ? "ripe"
          : thirsty(p, day)
            ? "dry"
            : "rest";
  const state = {
    stand: `可添花盆，${price}根胡萝卜`,
    empty: "空花盆",
    ripe: `${flower?.name}${fruitSeeds.includes(p?.seed) ? "成熟了" : "开花了"}，${flower?.yieldCount}根胡萝卜`,
    dry: `${flower?.name}，可以浇水`,
    rest: `${flower?.name}，今天已经浇过水`,
  };
  const watered =
    p && kind !== "ripe" ? `，已浇${p.water}天，共${flower.days}天` : "";
  const art =
    p === false
      ? stand +
        (plus
          ? `<b class="new-pot">${plusIcon}<small>${price}${carrotIcon}</small></b>`
          : "")
      : plantArt(p, { today: day, rest: kind === "rest" });
  const signature = p?.from
    ? `<span class="pot-sender">${ribbon}${avatar(p.from)}</span>`
    : "";
  return {
    kind,
    art: art + signature,
    name: `位置${index + 1}，${state[kind]}${watered}${p?.from ? "，" + p.from + "送的" : ""}`,
  };
}

export function bagKeys(g) {
  const ids = Object.keys(g.seeds).filter((k) => g.seeds[k]);
  if (!g.newest || !g.seeds[g.newest]) return ids;
  return [g.newest, ...ids.filter((k) => k !== g.newest)];
}
// A packet stays with its neighbours even when another page is used up.
const numberGroups = [
  numberSeeds.slice(0, 5),
  numberSeeds.slice(5, 10),
  numberSeeds.slice(10),
];
const gardenGroups = gardenSheets.flatMap(({ seeds }) => [
  seeds.slice(0, seeds.length / 2),
  seeds.slice(seeds.length / 2),
]);
export function seedPages(g) {
  const groups = [[], [], []];
  for (const key of bagKeys(g)) {
    if (numberSeeds.includes(key) || newFlowers.has(key)) continue;
    const i = wishSeeds.indexOf(key);
    groups[i < 0 ? 2 : Math.floor(i / pageSize)].push(key);
  }
  const pages = [];
  for (const group of groups) {
    for (let i = 0; i < group.length; i += pageSize)
      pages.push(group.slice(i, i + pageSize));
  }
  for (const group of [...gardenGroups, ...numberGroups]) {
    const items = group.filter((key) => g.seeds[key]);
    if (items.length) pages.push(items);
  }
  const latest = pages.findIndex((items) => items.includes(g.newest));
  if (latest > 0) pages.unshift(...pages.splice(latest, 1));
  return pages;
}
export function bagView(g, page, selected, day) {
  const groups = seedPages(g);
  const pages = groups.length;
  page = Math.max(0, Math.min(page, pages - 1));
  const buttons = (groups[page] || [])
    .map((key) => {
      const f = flowers[key];
      return `<button data-seed="${key}" data-new="${g.newest === key}" aria-label="${f.name}种子，${g.seeds[key]}包，浇${f.days}天，收${f.yieldCount}根胡萝卜" aria-pressed="${key === selected}">
        ${envelope(key)}<span>${f.number == null ? f.name : f.number + " 花"}</span>${g.seeds[key] > 1 ? `<b>${g.seeds[key]}</b>` : ""}</button>`;
    })
    .join("");
  const maxed = g.day === day && g.drops >= dropPolicy.daily;
  const empty = btn(
    "hunt",
    maxed ? "今天的花种已收齐" : "回家闯关拿花种",
    packetIcon + (maxed ? "明天再找花种" : "闯关找花种") + actionArt("home"),
  );
  return { page, pages, html: buttons || empty };
}

export function dialog(title, content, line, kind = "", art = "") {
  return `<div class="nursery-modal">
   <section role="dialog" aria-modal="true" aria-label="${title}" class="${kind}">
    <div class="grow-head">${replay}<h2>${art}${title}</h2>${shut}</div>
    ${content}
    <p class="grow-instruction">${line}</p>
   </section>
  </div>`;
}

export function potOffer(q) {
  const line = words[q.canBuy ? "buy" + q.price : "short"];
  const cards = `<div class="buy-budgets">
      <span>饭碗　${q.reserve ? repeat(q.reserve, carrotIcon) : "吃饱啦"}</span>
      <span>零花篮　${carrotIcon} ${q.available}</span>
    </div>
    <div class="grow-price">${plantArt(null)}<strong>＝</strong><div>${repeat(q.price, carrotIcon)}</div></div>
    <div class="grow-choices">
     ${btn("no", "不买花盆", "×")}
     ${btn("buy", "确认买一个花盆，花" + q.price + "根胡萝卜", actionArt("confirm") + carrotIcon + " −" + q.price, q.canBuy ? "" : "disabled")}
    </div>`;
  return { html: dialog("添一个新花盆", cards, line, "grow-shop"), line };
}

export function houseOffer(q) {
  const line = q.canBuy
    ? words.buyHouse
    : q.balance >= q.price
      ? words.short
      : words.shortHouse;
  const remaining = q.balance - q.price;
  const missing = q.price + q.reserve - q.balance;
  const amount = (n, icon = carrotIcon) => `<strong>${icon}${n}</strong>`;
  const showReserve = !q.canBuy && q.reserve > 0 && q.balance >= q.reserve;
  const money = q.canBuy
    ? `<div class="room-money"><span>现在${amount(q.balance, basket)}</span><b>→</b><span>买完${amount(remaining, basket)}</span></div>
      <div class="room-spend" aria-hidden="true"><i style="width:${(100 * remaining) / q.balance}%"></i></div>`
    : `<div class="room-money">${
        showReserve
          ? `<span>现在${amount(q.balance, basket)}</span><b>−</b><span>留饭${amount(q.reserve, rabbitFace)}</span><b>＝</b>`
          : ""
      }<span>可用${amount(q.available, basket)}</span></div>
      <span class="missing-carrots">还差 ${missing} 根${missing <= 3 ? repeat(missing, carrotIcon) : carrotIcon}</span>`;
  const content = `<div class="room-offer">
    <div class="room-gift roof-${q.number}">${roof(q.number)}
      <div class="empty-row">${repeat(freePots, emptyPotArt)}</div>
      <b>带 ${freePots} 个空花盆</b>
    </div>
    <div class="room-budget">
      <div class="room-cost">花费${amount(q.price)}</div>
      ${money}
      ${showReserve ? "" : `<span class="room-reserve">${rabbitFace}${q.reserve ? "给小兔留 " + q.reserve + " 根" + repeat(q.reserve, carrotIcon) : "小兔吃饱啦"}</span>`}
    </div>
  </div>
  <div class="grow-choices">
    ${btn("no", "先不买花房", "×　先不买")}
    ${btn("buy-house", `确认花${q.price}根胡萝卜买第${q.number}间花房`, actionArt("confirm") + " −" + q.price + carrotIcon, q.canBuy ? "" : "disabled")}
  </div>`;
  return {
    html: dialog(
      `添第 ${q.number} 间花房`,
      content,
      line,
      "grow-shop room-shop",
    ),
    line,
  };
}

export function albumPage(g, page) {
  const items = sheets[page];
  const numbers = page === numberPage;
  const className = numbers
    ? "number-page"
    : page === 0
      ? "wish-page"
      : items.length === 8
        ? "botanical-page double-row"
        : "botanical-page";
  const picture = numbers || page === 0 ? flowerIcon : specimenIcon;
  const found = numbers
    ? numberSeeds.filter((k) => g.album.includes(k)).length
    : g.album.length;
  const total = numbers ? numberSeeds.length : varieties.length;
  const line = numbers
    ? words.numbers
    : page === 0
      ? words.bookmarks
      : words.album;
  const content = `<div class="flora-pages">
     ${btn("album-prev", "上一页图鉴", nextIcon, page === 0 ? "disabled" : "")}
     <div class="flora-page ${className}">
       ${items.map((k) => `<button data-specimen="${k}" data-grown="${g.album.includes(k)}" aria-label="${flowers[k].name}，${g.album.includes(k) ? "已经种出" : "还没种出"}">${picture(k)}<span>${flowers[k].name}</span>${g.album.includes(k) ? "<i>✓</i>" : ""}</button>`).join("")}
     </div>
     ${btn("album-next", "下一页图鉴", nextIcon, page + 1 === sheets.length ? "disabled" : "")}
    </div>
    <nav class="flower-tabs" aria-label="花图鉴书签">${tabs
      .map((id, i) =>
        btn(
          "bookmark",
          `第${i + 1}页，${pageTitle(i)}，${flowers[id].name}`,
          flowerIcon(id),
          `data-bookmark="${i}" aria-pressed="${i === page}"`,
        ),
      )
      .join("")}</nav>`;
  return {
    html: dialog(
      `${pageTitle(page)}　${found} / ${total}`,
      content,
      line,
      "grow-book",
    ),
    line,
  };
}

function flowerAction(seed, example) {
  if (wishSeeds.includes(seed) && ripe(example)) return words[seed];
  if (habitat(seed) === "pond") return words.ripple;
  if (!ripe(example)) return words.watch;
  if (seed === "dandelion") return words.blow;
  if (seed === "hearts") return words.hearts;
  if (
    [
      "sunflower",
      "daisy",
      "lavender",
      "clover",
      "cherry",
      "pear",
      "osmanthus",
      "silktree",
      "echinacea",
      "rapeseed",
      "milkvetch",
      "geranium",
      "honeysuckle",
    ].includes(seed)
  )
    return words.visitor;
  if (["bells", "fuchsia", "sesame", "campsis", "flamevine"].includes(seed))
    return words.chime;
  return words.watch;
}

function albumChoices(id, canSelect) {
  return (
    (canSelect
      ? btn(
          "choose",
          "选取" + flowers[id].name + "种子",
          envelope(id) + "种一盆",
        )
      : "") + btn("book-back", "回图鉴", albumArt + "回图鉴")
  );
}

export function specimenView(seed, plant, day, garden) {
  const f = flowers[seed],
    preview = !plant;
  const example = plant || { seed, water: f.days, last: "" };
  const canPick = !!plant && ripe(plant);
  if (f.number != null && ripe(example))
    return numberView(f, example, canPick, garden);
  const kind = habitat(seed);
  const message = flowerAction(seed, example);
  const canSelect =
    preview && garden?.seeds[seed] && garden.pots.includes(null);
  const line = canPick
    ? words.gather
    : preview
      ? canSelect && message === words.watch
        ? words.chooseFlower
        : message
      : fruitSeeds.includes(seed)
        ? words.fruitSleep
        : words.sleep;
  const art = plantArt(example, { detail: true, today: day });
  const content = `<div class="specimen-body">
     ${btn("touch", message, art, `data-species="${seed}" data-bed="${kind}"`)}
     <div class="specimen-side">
      <div class="specimen-stats">
       <span>${repeat(f.days, waterIcon)}</span><b>${f.days} 天</b>
       <span>${repeat(f.yieldCount, carrotIcon)}</span><b>${f.yieldCount} 根</b>
      </div>
      ${
        canPick
          ? btn(
              "harvest",
              "采收" + f.yieldCount + "根胡萝卜",
              basket + "采收 +" + f.yieldCount,
            )
          : preview
            ? albumChoices(seed, canSelect)
            : `<span class="water-progress">浇水 ${plant.water} / ${f.days}</span>`
      }
     </div>
   </div>`;
  return {
    html: dialog(
      f.name,
      content,
      line,
      canSelect ? "grow-look with-seed" : "grow-look",
      ripe(example) ? "" : flowerIcon(seed),
    ),
    line,
    message,
  };
}

function numberView(f, example, canPick, garden) {
  const { id, number, days, yieldCount } = f;
  const message =
    number === 0
      ? words.pondEmpty
      : number === 99
        ? words.shortRow
        : number >= 20
          ? words.rows
          : words.fireflies;
  const canSelect = !canPick && garden?.seeds[id] && garden.pots.includes(null);
  const pair =
    !canPick && (number === 99 || number === 100)
      ? number === 99
        ? "number100"
        : "number99"
      : null;
  const choices = canPick
    ? btn(
        "harvest",
        `采收${yieldCount}根胡萝卜`,
        basket + "采收 +" + yieldCount,
      )
    : albumChoices(id, canSelect);
  const body = `<div class="specimen-body number-body${canPick ? " picking" : ""}">
      <div class="number-bloom">
        ${btn("touch", message, plantArt(example, { detail: true }), `data-species="${id}"`)}
        <div class="number-care"><span>${waterIcon}${days} 天</span><span>${carrotIcon}${yieldCount} 根</span></div>
        <div class="specimen-side">${choices}</div>
      </div>
      ${pondView(number, pair ? btn("compare", "对比" + flowers[pair].name, flowerIcon(pair) + nextIcon, `data-pair="${pair}"`) : "")}
    </div>`;
  return {
    html: dialog(f.name, body, message, "grow-look number-look"),
    line: message,
    message,
  };
}
