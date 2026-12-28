import { actionArt } from "./interaction-art.js";
import { rabbit } from "./art.js";
import {
  flowers,
  ripe,
  thirsty,
  varieties,
  dropPolicy,
} from "./seed-catalog.js";
import {
  plantArt,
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
} from "./nursery-art.js";
import { packetIcon } from "./seed-entry.js";
import { words } from "./nursery-lines.js";
import { nurserySkin } from "./nursery-skin.js";

export const pageSize = 5,
  albumSize = 12;
const btn = (part, name, body, extra = "") =>
  `<button data-grow="${part}" aria-label="${name}" ${extra}>${body}</button>`;
const repeat = (n, art) => art.repeat(n);
const shut = btn("close", "收起来", "×");
const replay = btn("listen", "再听一次", actionArt("listen"));
export const nurseryView = () => `<section class="nursery">
  <style>${nurserySkin}</style>
  ${glassHouse()}
  <div class="nursery-base">
    <header>
      ${btn("home", "回家", actionArt("home"))}
      <h1>月团团的花房</h1>
      <span class="nursery-capacity"></span>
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
      ${btn("water", "一键浇水", wateringCan + "<span>全浇水</span><i></i>")}
      <div class="seed-tray">
        ${btn("prev", "上一页花种", nextIcon)}
        <div class="seed-packets"></div>
        ${btn("next", "下一页花种", nextIcon)}
      </div>
      ${btn("undo", "拿回还没浇水的种子，或撤回移盆", undoIcon + "<span>撤回</span>")}
      <div class="nursery-bunny">${rabbit()}</div>
    </footer>
    <p class="nursery-line" aria-live="polite"></p>
  </div>
  <div class="greenhouse-effects"></div>
  <svg class="grow-demo" aria-hidden="true"></svg>
 </section>`;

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
    ripe: `${flower?.name}开花了，${flower?.yieldCount}根胡萝卜`,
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
  return { kind, art, name: `位置${index + 1}，${state[kind]}${watered}` };
}

export function bagKeys(g) {
  const ids = Object.keys(g.seeds).filter((k) => g.seeds[k]);
  if (!g.newest || !g.seeds[g.newest]) return ids;
  return [g.newest, ...ids.filter((k) => k !== g.newest)];
}
export function bagView(g, page, selected, day) {
  const ids = bagKeys(g);
  const pages = Math.ceil(ids.length / pageSize);
  page = Math.max(0, Math.min(page, pages - 1));
  const buttons = ids
    .slice(page * pageSize, (page + 1) * pageSize)
    .map((key) => {
      const f = flowers[key];
      return `<button data-seed="${key}" data-new="${g.newest === key}" aria-label="${f.name}种子，${g.seeds[key]}包，浇${f.days}天，收${f.yieldCount}根胡萝卜" aria-pressed="${key === selected}">
        ${envelope(key)}<span>${f.name}</span>${g.seeds[key] > 1 ? `<b>${g.seeds[key]}</b>` : ""}</button>`;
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

function dialog(title, content, line, kind = "", art = "") {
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

export function albumPage(g, page) {
  const items = varieties.slice(page * albumSize, (page + 1) * albumSize);
  const found = g.album.length;
  const line = words.album;
  const content = `<div class="flora-pages">
     ${btn("album-prev", "上一页图鉴", nextIcon, page === 0 ? "disabled" : "")}
     <div class="flora-page">
       ${items.map((k) => `<button data-specimen="${k}" data-grown="${g.album.includes(k)}" aria-label="${flowers[k].name}，${g.album.includes(k) ? "开过花" : "还没开花"}">${flowerIcon(k)}<span>${flowers[k].name}</span>${g.album.includes(k) ? "<i>✓</i>" : ""}</button>`).join("")}
     </div>
     ${btn("album-next", "下一页图鉴", nextIcon, (page + 1) * albumSize >= varieties.length ? "disabled" : "")}
    </div>
    <div class="grow-page-dots">${Array.from({ length: Math.ceil(varieties.length / albumSize) }, (_, i) => (i === page ? "●" : "○")).join(" ")}</div>`;
  return {
    html: dialog(
      `花图鉴　${found} / ${varieties.length}`,
      content,
      line,
      "grow-book",
    ),
    line,
  };
}

function flowerAction(seed, example) {
  if (habitat(seed) === "pond") return words.ripple;
  if (!ripe(example)) return words.watch;
  if (seed === "dandelion") return words.blow;
  if (seed === "hearts") return words.hearts;
  if (["sunflower", "daisy", "lavender", "clover"].includes(seed))
    return words.visitor;
  if (["bells", "fuchsia"].includes(seed)) return words.lantern;
  return words.watch;
}

export function specimenView(seed, plant, day) {
  const f = flowers[seed],
    preview = !plant;
  const example = plant || { seed, water: f.days, last: "" };
  const canPick = !!plant && ripe(plant);
  const kind = habitat(seed);
  const message = flowerAction(seed, example);
  const line = canPick ? words.gather : preview ? message : words.sleep;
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
            ? btn("book-back", "回图鉴", albumArt + "回图鉴")
            : `<span class="water-progress">浇水 ${plant.water} / ${f.days}</span>`
      }
     </div>
   </div>`;
  return {
    html: dialog(
      f.name,
      content,
      line,
      "grow-look",
      ripe(example) ? "" : flowerIcon(seed),
    ),
    line,
    message,
  };
}
