import { fittingRoom, runway, fittingCue } from "./fitting-room.js";
import { boxEntry, mountBox } from "./moon-box.js";
import { hangerIcon, basketIcon, bowlIcon } from "./wardrobe-ui-art.js";
import { wandArt } from "./bubble-wand-art.js";
import { BUBBLE_LINE } from "./pet-bubbles.js";
import { mountBubbles } from "./pet-bubble-garden.js";
import { wardrobeItems, itemArt, itemIcon, sleeveArt } from "./wardrobe-art.js";
import {
  reserveForPet,
  hasOutfit,
  keepOutfit,
  equipped,
  removeWear,
  wardrobePages,
} from "./wardrobe-model.js";
export { reserveForPet, hasOutfit, keepOutfit } from "./wardrobe-model.js";
import { rabbit } from "./art.js";
import { companionLines } from "./companion-lines.js";
import { actionArt, carrotArt } from "./interaction-art.js";
import { rollDay } from "./model.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";

import { motifIcon } from "./wardrobe-themes.js";

const faceIcon =
  '<svg viewBox="0 0 66 60" aria-hidden="true"><g stroke="#876980" stroke-width="3" fill="#fff6da"><path d="M18 35Q-2 -5 16 3Q25 6 28 32M38 32Q42 0 52 3Q63 8 48 35"/><ellipse cx="33" cy="39" rx="25" ry="18"/><path d="M22 36V40M44 36V40M29 46Q33 51 37 46" stroke-linecap="round" fill="none"/></g><path d="M35 23a5 5 0 1 0 5 6q-7 0-5-6" fill="#edb751"/></svg>';
const badge = (back) =>
  '<svg class="wardrobe-badge" viewBox="0 0 30 30" aria-hidden="true">' +
  (back
    ? '<path d="M10 5L3 12L10 19M4 12H19Q28 12 25 20Q24 25 14 24" stroke="#20594d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'
    : '<path d="M15 2L19 10L28 11L21 18L23 27L15 23L7 27L9 18L2 11L11 10Z" fill="#ffc75d" stroke="#a55822" stroke-width="2"/>') +
  "</svg>";
const goArrow =
  '<svg class="wardrobe-go" viewBox="0 0 60 40" aria-hidden="true"><path d="M5 20H53M36 5L53 20L36 35" fill="none" stroke="#527b70" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"/></svg>';
const bookIcon =
  '<svg viewBox="0 0 52 40" aria-hidden="true"><path d="M26 8Q17 1 3 4V33Q14 30 26 37Q38 30 49 33V4Q36 1 26 8V37" fill="#fff8e3" stroke="#876980" stroke-width="3"/><path d="M9 12H19M9 19H17" stroke="#e98a88" stroke-width="4"/><circle cx="37" cy="18" r="6" fill="#86bbac"/></svg>';
const lines = {
  shop: "选一件试试。点小兔头像，看买过的。点小书，翻图册。",
  mine: "这是你的衣柜，穿上不花胡萝卜。再点小兔头像，回去逛逛。",
  complete: "这一类都收好啦！点小兔头像，换一件吧。",
  noOwned: "这里还没有。点小兔头像，回去逛逛。",
  album: "选个喜欢的图案吧。小箭头还能翻页。",
  saved: "收进你的衣柜啦！点小兔头像就能找到。",
  buy: "喜欢这一件，点右边的胡萝卜，买下来。",
  wear: "点右边的勾勾，就穿上啦。",
};
const paper = (i) =>
  [0, 1, 4, 5].includes(Math.floor(i / 5))
    ? "#fff4d7"
    : i >= 30
      ? "#fce5ec"
      : "#ddf2ee";
const modes = {
  walk: {
    title: "陪月团团去散步",
    icon: "👣",
    words: companionLines.walk,
  },
  clothes: {
    title: "月团团的衣柜",
    icon: "🧣",
    words: lines.shop,
  },
  bubbles: { title: "月团团的泡泡花园", icon: "○", words: BUBBLE_LINE },
  music: {
    title: "和月团团一起弹",
    icon: "♪",
    words: companionLines.music,
  },
};
const stops = [
  { x: 25, y: 66, name: "给月团团看花" },
  { x: 50, y: 43, name: "和月团团看蝴蝶" },
  { x: 79, y: 61, name: "和月团团看湖" },
];
const scenery = [
  '<path d="M50 74V43m0 18q-19-16-29-5m29 4q18-16 27-5" stroke="#598366" stroke-width="5" fill="none"/><g fill="#eaa4b2"><circle cx="50" cy="26" r="13"/><circle cx="34" cy="40" r="13"/><circle cx="66" cy="40" r="13"/><circle cx="50" cy="52" r="13"/></g><circle cx="50" cy="40" r="10" fill="#f8d179"/>',
  '<path d="M50 40Q18 6 14 31Q9 56 50 49Q84 12 88 34Q95 58 50 49" fill="#d1a8dc" stroke="#9277a1" stroke-width="4"/><ellipse cx="50" cy="47" rx="6" ry="21" fill="#8f6c7e"/><circle cx="21" cy="18" r="4" fill="#ffd67a"/><circle cx="82" cy="17" r="4" fill="#ffd67a"/>',
  '<ellipse cx="50" cy="50" rx="43" ry="23" fill="#9bc9d2" stroke="#759eab" stroke-width="4"/><path d="M21 54q11-6 22 0t22 0t18 0m-60 8q9-5 18 0" stroke="#e8f4df" stroke-width="4" fill="none"/><path d="M52 39q15-16 27-8l-13 13z" fill="#8ea86c"/>',
];
const attractionArt = (i) =>
  `<svg viewBox="0 0 100 90" aria-hidden="true">${scenery[i]}</svg>`;
const footprints =
  '<svg viewBox="0 0 74 64" aria-hidden="true"><ellipse cx="23" cy="41" rx="11" ry="15" transform="rotate(-20 23 41)" fill="#99755f"/><ellipse cx="51" cy="28" rx="11" ry="15" transform="rotate(18 51 28)" fill="#99755f"/><circle cx="16" cy="23" r="4" fill="#99755f"/><circle cx="25" cy="21" r="4" fill="#99755f"/><circle cx="48" cy="10" r="4" fill="#99755f"/><circle cx="57" cy="12" r="4" fill="#99755f"/></svg>';
const attractionButton = (p, i) => {
  const y = [29, 18, 83][i];
  return `<button class="companion-scenery" style="--land-x:${p.x + (i === 2 ? -4 : 4)}%;--land-y:${y}%" data-scenery="${i}" aria-label="${p.name}，再玩一次">${attractionArt(i)}</button>`;
};

const activeOutfit = (state) =>
  hasOutfit(state, state.pet.outfit) ? state.pet.outfit : "bare";
export function dressRabbit(svg, pet) {
  if (!svg) return;
  const wear = typeof pet === "string" ? { outfit: pet } : pet || {};
  svg
    .querySelectorAll(
      "[data-pet-outfit],[data-pet-wear],[data-pet-sleeve],[data-pet-ankles]",
    )
    .forEach((e) => e.remove());
  const add = (host, id, tag = "data-pet-wear") => {
    if (Object.hasOwn(wardrobeItems, id))
      host?.insertAdjacentHTML(
        "beforeend",
        `<g ${tag} pointer-events="none">${itemArt(id)}</g>`,
      );
  };
  add(svg.querySelector(".bunny-body"), wear.outfit, "data-pet-outfit");
  for (const side of ["left", "right"])
    svg
      .querySelector(`.bunny-arm.${side}`)
      ?.insertAdjacentHTML("beforeend", sleeveArt(wear.outfit, side));
  // Only adjust the fur behind the clothing. The touch hosts stay in place.
  const clothing = wardrobeItems[wear.outfit];
  svg.classList.toggle(
    "tailored",
    clothing?.category === "clothes" &&
      !["scarf", "kerchief", "cape", "rainbow"].includes(clothing.shape),
  );
  const shoes = wardrobeItems[wear.shoes];
  svg.classList.toggle("shod", shoes?.category === "shoes");
  // A short jacket or a raised hem can expose the gap above a low shoe.
  // The ankle sits behind the hem so it cannot cover a skirt or a pocket.
  if (svg.classList.contains("tailored") || svg.classList.contains("shod"))
    svg
      .querySelector(".bunny-body")
      ?.insertAdjacentHTML(
        "beforebegin",
        '<g data-pet-ankles pointer-events="none" fill="url(#moon-fur) #fff5df" stroke="#926f7b" stroke-width="2"><path d="M77 232Q71 243 76 262H101L109 234Z"/><path d="M179 232Q185 243 180 262H155L147 234Z"/></g>',
      );
  add(svg, wear.shoes, "data-pet-wear data-pet-shoes");
  for (const [slot, id] of Object.entries(wear.accessories || {}))
    add(
      slot === "ear" && wardrobeItems[id]?.theme
        ? svg.querySelector(".bunny-ear.left")
        : slot === "head" || slot === "ear"
          ? svg.querySelector(".bunny-head")
          : slot === "wrist" && wardrobeItems[id]?.theme
            ? svg.querySelector(".bunny-arm.left")
            : svg,
      id,
    );
}

const bubbleWand = wandArt();
const categories = { clothes: "衣服", jewelry: "首饰", shoes: "鞋子" };
const categoryIcon = {
  clothes: itemIcon("berry"),
  jewelry: itemIcon("jewelry-crown"),
  shoes: itemIcon("shoes-boots"),
};
const entryArt = {
  clothes: itemIcon("berry"),
  walk: '<svg viewBox="0 0 48 48"><path d="M5 39Q30 34 22 25Q14 17 29 12" fill="none" stroke="#dea271" stroke-width="6" stroke-linecap="round"/><path d="M33 37V17" stroke="#906053" stroke-width="4"/><path d="M33 4L20 21H25L17 29H46L40 21H45Z" fill="#74bea1" stroke="#47796a" stroke-width="2"/></svg>',
  bubbles:
    '<svg viewBox="0 0 48 48"><g stroke="#7573ab" stroke-width="2.5"><circle cx="18" cy="29" r="14" fill="#ade2fa"/><circle cx="34" cy="13" r="9" fill="#edbdde"/></g><path d="M10 27Q11 22 16 21M30 12L33 9" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>',
  music:
    '<svg viewBox="0 0 48 48"><path d="M13 33V9L39 4V30H34V15L18 18V33Z" fill="#815ea3"/><g fill="#ab72b0"><ellipse cx="10" cy="35" rx="9" ry="7"/><ellipse cx="31" cy="31" rx="9" ry="7"/></g></svg>',
};
export const companionEntries = () =>
  `<div class="companion-links">${Object.entries(modes)
    .map(
      ([id, m]) =>
        `<button data-act="pet-${id}" aria-label="${m.title}"><span aria-hidden="true">${entryArt[id] || m.icon}</span> ${{ walk: "散步", clothes: "试衣", music: "合奏", bubbles: "泡泡" }[id]}</button>`,
    )
    .join("")}${boxEntry}</div>`;
export function companionView(mode, state) {
  if (mode === "toys") return '<section class="moon-box"></section>';
  const m = modes[mode],
    equipped = activeOutfit(state);
  const rabbitAt = (tag) =>
    `<div class="companion-rabbit" ${tag}>${rabbit()}</div>`;
  const body =
    mode === "walk"
      ? `<div class="companion-park"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 77Q35 30 50 43T82 61" fill="none" stroke="#f7e3aa" stroke-width="13"/></svg>${stops.map((p, i) => `<button class="companion-stop" style="--land-x:${p.x}%;--land-y:${p.y}%" data-land="${i}" aria-label="${p.name}">${footprints}</button>`).join("")}${stops.map(attractionButton).join("")}${rabbitAt('data-walker role="img" aria-label="可拖动的月团团"')}</div>`
      : mode === "clothes"
        ? `<div class="companion-dress"><div class="dressing-mirror">${fittingRoom}<button data-pose aria-label="和月团团摆姿势">${runway}${rabbitAt("data-dress-rabbit")}</button><div class="wear-slots" aria-label="身上搭配"></div><div class="mirror-caption" data-preview-label></div></div><div class="wardrobe-browser"><nav class="wardrobe-tabs">${Object.keys(
            categories,
          )
            .map(
              (c) =>
                `<button data-category="${c}" aria-label="${categories[c]}">${categoryIcon[c]}<span>${categories[c]}</span></button>`,
            )
            .join(
              "",
            )}<button data-owned-only aria-label="我，切换已买和未买">${faceIcon}<span>我</span></button></nav><div class="outfit-rack"></div><nav class="wardrobe-pages"><button data-page="-1" aria-label="前一页">◀</button><button data-bare data-outfit="bare" aria-label="取消试穿">${hangerIcon()}<span>放回</span></button><button data-atlas aria-label="打开或收起图册">${bookIcon}<span>图册</span></button><span data-page-label></span><button data-page="1" aria-label="后一页">▶</button></nav></div><aside class="outfit-action"><div class="food-reserve"></div><div class="spending-basket"></div><button data-keep-outfit></button><p data-outfit-hint aria-live="polite"></p></aside></div>`
        : mode === "bubbles"
          ? `<div class="bubble-garden"><div class="bubble-field"></div>${rabbitAt("data-bubble-rabbit")}<button data-wand aria-label="拿起泡泡棒，按住挥动">${bubbleWand}<span class="wand-hand" aria-hidden="true">☝</span></button><nav class="bubble-shapes"><button data-bubble-shape="round" aria-label="圆泡泡">○</button><button data-bubble-shape="heart" aria-label="爱心泡泡">♡</button><button data-bubble-shape="flower" aria-label="花朵泡泡">✿</button><button data-bubble-shape="star" aria-label="星星泡泡">☆</button></nav><aside class="bubble-shop"><button data-buy-bubbles></button><p data-bubble-hint></p></aside><div class="bubble-trail" aria-hidden="true"></div></div>`
          : `<div class="companion-band">${rabbitAt("data-music-rabbit")}<span class="companion-echo-mark" aria-hidden="true">♫</span><div class="companion-keys">${["低鼓", "中鼓", "高鼓"].map((n, i) => `<button data-note-pad="${i}" aria-label="${n}"><span aria-hidden="true">${["●", "✿", "✦"][i]}</span></button>`).join("")}</div><div class="companion-phrase" aria-hidden="true"></div></div>`;
  return `<section class="companion-shell" data-companion="${mode}" data-equipped="${equipped}"><header><button data-act="home" aria-label="回家">${actionArt("home")}</button><h1>${m.title}</h1><span data-companion-balance aria-label="胡萝卜库存">🥕 ${state.balance}</span><button data-companion-repeat aria-label="重听玩法">${actionArt("listen")}</button></header>${body}<p class="companion-line">${m.words}</p></section>`;
}

export function mountCompanion(root, mode, state, options) {
  if (mode === "toys") return mountBox(root, state, options, dressRabbit);
  const { save, savePurchase, log } = options;
  const board = root.querySelector(".companion-shell");
  const bunny = board.querySelector(".companion-rabbit");
  const art = bunny.querySelector("svg");
  dressRabbit(art, state.pet);
  let dead = false,
    timer,
    phrase = [],
    beatTimers = [],
    selected = null,
    hint = modes[mode].words,
    buying = false;
  function repeat() {
    sound.unlock();
    sound.say(hint);
  }
  bindTap(board.querySelector("[data-companion-repeat]"), repeat);
  if (mode !== "clothes") sound.say(hint);
  function update() {
    void save();
  }
  function bounce(mode = "contented") {
    art.classList.remove("contented", "face-react", "ear-react", "trying-on");
    void art.getBoundingClientRect();
    art.classList.add(mode);
  }
  // All paid changes use the existing atomic persistence gate. No preview is saved.
  let failed = false;
  async function transaction(change, details) {
    if (buying || failed || dead) return false;
    buying = true;
    const fields = [
      "outfit",
      "wardrobe",
      "accessories",
      "shoes",
      "toys",
      "bubbleStyle",
    ];
    const before = Object.fromEntries(
      fields.map((k) => [k, structuredClone(state.pet[k])]),
    );
    const balance = state.balance,
      ledgerSize = state.ledger.length,
      eventSize = state.events.length;
    if (!change()) {
      buying = false;
      return false;
    }
    log("pet_interact", details);
    const ok = await savePurchase();
    if (!ok) {
      failed = true;
      state.balance = balance;
      for (const k of fields) {
        if (before[k] === undefined) delete state.pet[k];
        else state.pet[k] = before[k];
      }
      state.ledger.splice(ledgerSize);
      state.events.splice(eventSize);
    }
    buying = false;
    if (!dead) {
      board.querySelector("[data-companion-balance]").textContent =
        `🥕 ${state.balance}`;
      if (ok) sound.effect("sparkle");
    }
    return ok;
  }
  if (mode === "clothes") {
    const confirm = board.querySelector("[data-keep-outfit]"),
      tip = board.querySelector("[data-outfit-hint]");
    let category = "clothes",
      page = 0,
      ownedOnly = false;
    const rack = board.querySelector(".outfit-rack");
    const mineButton = board.querySelector("[data-owned-only]"),
      book = board.querySelector("[data-atlas]"),
      bare = board.querySelector("[data-bare]");
    let album = false,
      sheet = 0,
      shopPage = 0;
    const fresh = new Set();
    function cancel() {
      if (buying || failed) return;
      sound.effect("return");
      changeView(page);
    }
    bindTap(bare, cancel);
    function changeView(next, talk = false) {
      selected = null;
      page = next;
      render();
      if (talk || rack.querySelector(".empty-wardrobe")) sound.say(hint);
      else sound.stopSpeech();
    }
    function toggleMine() {
      if (buying || failed) return;
      if (!ownedOnly) shopPage = page;
      ownedOnly = !ownedOnly;
      album = false;
      changeView(ownedOnly ? 0 : shopPage, true);
    }
    function render() {
      art.classList.remove("trying-on", "show-shoes");
      delete art.dataset.fit;
      art.querySelector(".fitting-cue")?.remove();
      rollDay(state);
      const groups = wardrobePages(state, category, ownedOnly);
      page = Math.max(0, Math.min(page, groups.length - 1));
      const current = groups[page] || [];
      const pages = album ? Math.ceil(groups.length / 20) : groups.length;
      const index = album ? sheet : page;
      const empty = !current.length;
      const item = current.find((o) => o.id === selected);
      const owned = !!item && ownedOnly;
      const wearing = owned && equipped(state, item.id);
      const trying = !!item && !wearing;
      const available = Math.max(0, state.balance - reserveForPet(state));
      const limited = item && !owned && available < item.price;
      const slots = [
        ["clothes", state.pet.outfit],
        ...Object.entries(state.pet.accessories || {}),
        ["shoes", state.pet.shoes],
      ].filter(([, id]) => Object.hasOwn(wardrobeItems, id));

      rack.classList.toggle("wardrobe-atlas", album);
      rack.classList.toggle(
        "showcase",
        !album && !ownedOnly && current.length === 5,
      );
      if (album) {
        rack.innerHTML = groups
          .slice(sheet * 20, sheet * 20 + 20)
          .map((group, i) => {
            const o = group[0];
            const theme = group.find((piece) => piece.theme)?.theme;
            const index = o.chapter;
            return `<button data-chapter="${index}" data-position="${sheet * 20 + i}" aria-label="${theme?.name ?? o.name}" aria-pressed="${sheet * 20 + i === page}" style="--paper:${paper(index)}">${theme ? motifIcon(theme) : itemIcon(o.id)}</button>`;
          })
          .join("");
        rack.querySelectorAll("[data-chapter]").forEach((b) =>
          bindTap(b, () => {
            if (buying || failed) return;
            album = false;
            changeView(Number(b.dataset.position));
          }),
        );
      } else if (empty) {
        rack.innerHTML = `<button class="empty-wardrobe"><span class="wardrobe-route">${ownedOnly ? faceIcon : hangerIcon()}${goArrow}${ownedOnly ? hangerIcon() : faceIcon}</span><span>${ownedOnly ? "还没收藏，去逛逛" : "这一类都买啦，去我的衣柜"}</span></button>`;
        bindTap(rack.firstElementChild, toggleMine);
      } else {
        rack.innerHTML = current
          .map(
            (o) =>
              `<button data-outfit="${o.id}" class="outfit-swatch ${ownedOnly ? "owned" : ""}" aria-label="试穿${o.name}" aria-pressed="${selected === o.id}" style="--cloth:${o.color}">${itemIcon(o.id)}<i class="outfit-owned" aria-hidden="true">✓</i><strong>${o.name}</strong></button>`,
          )
          .join("");
        rack.querySelectorAll("[data-outfit]").forEach((b) =>
          bindTap(b, () => {
            if (buying || failed) return;
            const chosen = current.find((o) => o.id === b.dataset.outfit);
            if (!chosen) return;
            selected = chosen.id;
            sound.effect("tap");
            render();
            // Restart via a fresh animation name without forcing layout on every tap.
            art.classList.remove("contented");
            art.dataset.fit = chosen.slot;
            art.insertAdjacentHTML("beforeend", fittingCue(chosen.slot));
            art
              .querySelector(`[data-wear-item="${selected}"]`)
              ?.setAttribute("data-spotlight", "");
            art.classList.toggle("show-shoes", category === "shoes");
            art.classList.toggle("alternate-pose");
            art.classList.add("trying-on");
            if (hint === lines.buy || hint === lines.wear)
              sound.say(hint, { preserveEffects: true });
            else sound.stopSpeech();
          }),
        );
      }
      board
        .querySelectorAll("[data-category]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(b.dataset.category === category),
          ),
        );
      mineButton.setAttribute("aria-pressed", String(ownedOnly));
      book.hidden = ownedOnly || empty;
      book.setAttribute("aria-pressed", String(album));
      book.querySelector("span").textContent = album ? "收起" : "图册";
      bare.hidden = !trying;
      if (ownedOnly) fresh.delete(category);
      mineButton.toggleAttribute("data-fresh", fresh.size > 0);
      mineButton.querySelector(".wardrobe-badge")?.remove();
      if (ownedOnly || fresh.size > 0)
        mineButton.insertAdjacentHTML("beforeend", badge(ownedOnly));
      mineButton.querySelector("span").textContent = ownedOnly
        ? "我 · 返回"
        : "我";
      board
        .querySelector(".wardrobe-pages")
        .classList.toggle("single-page", pages < 2);
      board.querySelector("[data-page-label]").textContent =
        pages < 2 ? "" : `${index + 1} / ${pages}`;
      for (const b of board.querySelectorAll("[data-page]")) {
        b.hidden = pages < 2;
        b.disabled =
          Number(b.dataset.page) > 0 ? index >= pages - 1 : index === 0;
      }
      board.querySelector(".food-reserve").innerHTML =
        `<span aria-hidden="true">🔒</span> ${bowlIcon()} ${Array.from({ length: reserveForPet(state) }, carrotArt).join("")}<small>饭碗</small>`;
      board.querySelector(".spending-basket").innerHTML =
        `${basketIcon()} ${available} ${carrotArt()}<small>零花篮</small>`;
      confirm.innerHTML = item
        ? itemIcon(selected) +
          "<span>" +
          (owned
            ? wearing
              ? "✓ 已穿上"
              : "✓ 穿上"
            : "留下这一件 " +
              Array.from({ length: item.price }, () => carrotArt()).join("")) +
          "</span>"
        : "";
      if (limited)
        confirm.insertAdjacentHTML(
          "beforeend",
          '<i class="budget-lock" aria-hidden="true">🔒</i>',
        );
      confirm.hidden = !item;
      confirm.disabled = buying || failed || !item || wearing || limited;
      confirm.toggleAttribute("data-wearing", wearing);
      board
        .querySelector(".outfit-action")
        .classList.toggle("reserve-limited", !!limited);
      tip.hidden = empty || album;
      tip.textContent = failed
        ? "衣柜暂时无法存档"
        : ownedOnly
          ? "我的装扮，免费穿"
          : limited
            ? "先把饭碗里的口粮留给月团团"
            : "免费试穿，留下才花胡萝卜";
      hint = album
        ? lines.album
        : empty
          ? ownedOnly
            ? lines.noOwned
            : lines.complete
          : ownedOnly
            ? trying
              ? lines.wear
              : lines.mine
            : item && !limited
              ? lines.buy
              : lines.shop;
      board.querySelector(".companion-line").textContent = hint;
      bunny.classList.toggle("previewing", trying);
      board.querySelector("[data-preview-label]").innerHTML = trying
        ? `<button data-cancel-preview class="try-on-chip" aria-label="放回试穿，恢复原来的搭配">${hangerIcon()}${itemIcon(selected)}<span aria-hidden="true">×</span></button><span>${item.name}</span>`
        : wearing
          ? "✓ " + item.name
          : empty
            ? ""
            : hangerIcon() + " 挑一件试试";
      if (trying) bindTap(board.querySelector("[data-cancel-preview]"), cancel);
      const look = structuredClone(state.pet);
      if (trying) {
        if (item.category === "clothes") look.outfit = selected;
        else if (item.category === "shoes") look.shoes = selected;
        else look.accessories = { ...look.accessories, [item.slot]: selected };
      }
      dressRabbit(art, look);
      board.querySelector(".wear-slots").innerHTML = slots
        .map(
          ([slot, id]) =>
            `<button data-remove-slot="${slot}" class="${trying && item.slot === slot ? "temporarily-stored" : ""}" aria-label="脱下${wardrobeItems[id].name}">${itemIcon(id)}<span aria-hidden="true">×</span></button>`,
        )
        .join("");
      async function remove(slot) {
        if (buying || failed) return;
        await transaction(
          () => {
            removeWear(state, slot);
            return true;
          },
          { part: "wardrobe", action: "remove", slot },
        );
        if (!dead) changeView(page);
      }
      board
        .querySelectorAll("[data-remove-slot]")
        .forEach((b) => bindTap(b, () => remove(b.dataset.removeSlot)));
    }
    board.querySelectorAll("[data-category]").forEach((b) =>
      bindTap(b, () => {
        if (buying || failed) return;
        category = b.dataset.category;
        album = false;
        shopPage = 0;
        changeView(0);
      }),
    );
    board.querySelectorAll("[data-page]").forEach((b) =>
      bindTap(b, () => {
        if (buying || failed || b.disabled) return;
        if (album) sheet += Number(b.dataset.page);
        changeView(album ? page : page + Number(b.dataset.page));
      }),
    );
    bindTap(mineButton, toggleMine);
    bindTap(book, () => {
      if (buying || failed) return;
      album = !album;
      sheet = Math.floor(page / 20);
      changeView(page, album);
    });
    bindTap(board.querySelector("[data-pose]"), () => {
      bounce("contented");
      sound.effect("bunny-face");
    });
    bindTap(confirm, async () => {
      if (confirm.disabled || !selected || buying || failed) return;
      const id = selected;
      const purchase = !hasOutfit(state, id);
      if (purchase === ownedOnly) return;
      confirm.disabled = true;
      const ok = await transaction(() => keepOutfit(state, id), {
        part: "wardrobe",
        action: purchase ? "buy" : "wear",
        outfit: id,
      });
      if (dead) return;
      sound.stopSpeech();
      if (ok && purchase) {
        selected = null;
        fresh.add(category);
      }
      render();
      if (ok && purchase) {
        mineButton.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.1)", background: "#ffe18c" },
            { transform: "scale(1)" },
          ],
          { duration: 680 },
        );
        if (rack.querySelector(".outfit-swatch")) hint = lines.saved;
        board.querySelector(".companion-line").textContent = hint;
        sound.say(hint, { preserveEffects: true });
      }
    });
    render();
    sound.say(hint);
  }
  const destroyBubbles =
    mode === "bubbles"
      ? mountBubbles(board, state, { transaction, log })
      : () => {};
  let held;
  if (mode === "walk") {
    const park = board.querySelector(".companion-park");
    const place = (p) => {
      bunny.style.left = p.x - (held ? 0 : 6) + "%";
      bunny.style.top = p.y - (held ? 0 : 4) + "%";
    };
    const start = { x: 12, y: 77 };
    let here =
      (Number.isInteger(state.pet.lastStop) && stops[state.pet.lastStop]) ||
      start;
    place(here);
    function focusScenery(i) {
      park
        .querySelectorAll("[data-scenery]")
        .forEach((el) =>
          el.classList.toggle("current", Number(el.dataset.scenery) === i),
        );
    }
    focusScenery(state.pet.lastStop);
    function visit(i) {
      const p = stops[i];
      if (!p || dead) return;
      here = p;
      place(p);
      state.pet.lastStop = i;
      focusScenery(i);
      const target = park.querySelector(`[data-land="${i}"]`);
      target.classList.remove("visited");
      void target.getBoundingClientRect();
      target.classList.add("visited");
      animateScenery(i);
      bounce(i === 1 ? "ear-react" : "face-react");
      sound.effect(i === 2 ? "water" : "bunny-face");
      log("pet_interact", { part: "outing", action: "visit", stop: i });
      update();
    }
    function animateScenery(i) {
      const object = park.querySelector(`[data-scenery="${i}"]`);
      object.classList.remove("scenery-playing");
      void object.getBoundingClientRect();
      object.classList.add("scenery-playing");
    }
    park.querySelectorAll("[data-scenery]").forEach((b) =>
      bindTap(b, () => {
        sound.unlock();
        const i = Number(b.dataset.scenery);
        if (stops[state.pet.lastStop] !== stops[i]) {
          visit(i);
          return;
        }
        animateScenery(i);
        bounce(i === 1 ? "ear-react" : "face-react");
        sound.effect(i === 2 ? "water" : "pop");
        log("pet_interact", { part: "outing", action: "look", stop: i });
        update();
      }),
    );
    park.querySelectorAll("[data-land]").forEach((b) =>
      bindTap(b, () => {
        sound.unlock();
        visit(Number(b.dataset.land));
      }),
    );
    const point = (e) => {
      const r = park.getBoundingClientRect();
      return {
        x: (100 * (e.clientX - r.x)) / r.width,
        y: (100 * (e.clientY - r.y)) / r.height,
      };
    };
    bunny.onpointerdown = (e) => {
      if (held || e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      sound.unlock();
      held = { id: e.pointerId, start: here };
      bunny.setPointerCapture(e.pointerId);
      bunny.classList.add("dragging");
    };
    bunny.onpointermove = (e) => {
      if (e.pointerId === held?.id) {
        const p = point(e);
        place({
          x: Math.min(92, Math.max(8, p.x)),
          y: Math.min(85, Math.max(20, p.y)),
        });
      }
    };
    bunny.onpointerup = (e) => {
      if (e.pointerId !== held?.id) return;
      const p = point(e),
        i = stops.findIndex((k) => Math.hypot(k.x - p.x, k.y - p.y) < 14);
      bunny.classList.remove("dragging");
      held = null;
      if (i >= 0) visit(i);
      else place(here);
    };
    bunny.onpointercancel = bunny.onlostpointercapture = (e) => {
      if (e.pointerId !== held?.id) return;
      held = null;
      place(here);
      void bunny.getBoundingClientRect();
      bunny.classList.remove("dragging");
    };
  }
  function stopNotes() {
    clearTimeout(timer);
    beatTimers.forEach(clearTimeout);
    beatTimers = [];
  }
  if (mode === "music") {
    const pads = [...board.querySelectorAll("[data-note-pad]")];
    function play(i, echo) {
      const pad = pads[i];
      pad.classList.remove("beat");
      void pad.getBoundingClientRect();
      pad.classList.add("beat");
      sound.effect(`moon-note-${i}`);
      if (echo) bounce("ear-react");
    }
    pads.forEach((pad, i) =>
      bindTap(pad, () => {
        sound.unlock();
        stopNotes();
        board.classList.remove("rabbit-turn");
        play(i, false);
        phrase.push(i);
        if (phrase.length > 3) phrase.shift();
        board.querySelector(".companion-phrase").innerHTML = phrase
          .map((n) => `<i data-pitch="${n}"></i>`)
          .join("");
        timer = setTimeout(() => {
          const reply = phrase.slice();
          phrase = [];
          board.classList.add("rabbit-turn");
          log("pet_interact", {
            part: "music",
            action: "reply",
            notes: reply.length,
          });
          update();
          beatTimers = reply.map((note, n) =>
            setTimeout(() => play(note, true), n * 260),
          );
          beatTimers.push(
            setTimeout(
              () => board.classList.remove("rabbit-turn"),
              reply.length * 260 + 180,
            ),
          );
        }, 850);
      }),
    );
  }
  const visibility = () => {
    if (document.hidden) {
      stopNotes();
      phrase = [];
      board.classList.remove("rabbit-turn");
      if (held) bunny.onpointercancel({ pointerId: held.id });
    }
  };
  document.addEventListener("visibilitychange", visibility);
  return () => {
    dead = true;
    destroyBubbles();
    stopNotes();
    document.removeEventListener("visibilitychange", visibility);
  };
}
