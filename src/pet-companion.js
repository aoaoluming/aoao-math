import { dressRabbit } from "./dressed-rabbit.js";
export { dressRabbit };
import { studioEntry, mountStudio, windLines } from "./starlight/studio.js";
import { fittingGestures } from "./starlight/gestures.js";
import { fittingLines } from "./starlight/lines.js";
import {
  createStudio,
  studioLook,
  tryPiece,
  wornLook,
} from "./starlight/studio-model.js";
import { fittingRoom, runway, fittingCue } from "./fitting-room.js";
import { hangerIcon, basketIcon, bowlIcon } from "./wardrobe-ui-art.js";
import { wardrobeItems, itemIcon } from "./wardrobe-art.js";
import {
  reserveForPet,
  hasOutfit,
  keepOutfit,
  equipped,
  removeWear,
  wardrobePages,
} from "./wardrobe-model.js";
export { reserveForPet, hasOutfit, keepOutfit } from "./wardrobe-model.js";
import { companionRoom, rabbitAt, react } from "./companion-room.js";
import { purchaseGate } from "./companion-purchase.js";
import { carrotArt } from "./interaction-art.js";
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
  shop: fittingLines.shop,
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
const closet = { title: "月团团的衣柜", words: lines.shop };
const activeOutfit = (state) =>
  hasOutfit(state, state.pet.outfit) ? state.pet.outfit : "bare";
const categories = {
  clothes: "衣服",
  jewelry: "首饰",
  shoes: "鞋子",
  scarves: "围巾",
};
const categoryIcon = {
  clothes: itemIcon("berry"),
  jewelry: itemIcon("jewelry-crown"),
  shoes: itemIcon("shoes-boots"),
  scarves: itemIcon("scarves-chime-deer-0"),
};
export function companionView(mode, state) {
  const body = `<div class="companion-dress"><div class="dressing-mirror">${fittingRoom}<button data-pose aria-label="和月团团摆姿势">${runway}${rabbitAt("data-dress-rabbit")}${windLines}</button><div class="wear-slots" aria-label="身上搭配"></div><div class="mirror-caption" data-preview-label></div></div><div class="wardrobe-browser"><nav class="wardrobe-tabs">${Object.keys(
    categories,
  )
    .map(
      (c) =>
        `<button data-category="${c}" aria-label="${categories[c]}">${categoryIcon[c]}<span>${categories[c]}</span></button>`,
    )
    .join(
      "",
    )}<button data-owned-only aria-label="我，切换已买和未买">${faceIcon}<span>我</span></button></nav><div class="outfit-rack"></div><nav class="wardrobe-pages"><button data-page="-1" aria-label="前一页">◀</button><button data-bare data-outfit="bare" aria-label="取消试穿">${hangerIcon()}<span>放回</span></button><button data-atlas aria-label="打开或收起图册">${bookIcon}<span>图册</span></button><span data-page-label></span><button data-page="1" aria-label="后一页">▶</button></nav></div><aside class="outfit-action"><div class="food-reserve"></div><div class="spending-basket"></div><button data-keep-outfit></button><p data-outfit-hint aria-live="polite"></p></aside></div>`;
  return companionRoom(
    mode,
    state,
    closet,
    studioEntry,
    body,
    activeOutfit(state),
  );
}

export function mountCompanion(root, mode, state, options) {
  const board = root.querySelector(".companion-shell");
  const bunny = board.querySelector(".companion-rabbit");
  const art = bunny.querySelector("svg");
  dressRabbit(art, state.pet);
  let dead = false,
    selected = null,
    hint = closet.words;
  let studio = null,
    releaseFitting,
    repeatFitting;
  function repeat() {
    studio?.repeat();
    sound.unlock();
    if (repeatFitting) repeatFitting();
    else sound.say(hint);
  }
  bindTap(board.querySelector("[data-companion-repeat]"), repeat);
  const bounce = (mode) => react(art, mode);
  const gate = purchaseGate(board, state, options, () => dead);
  const { transaction } = gate;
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
      if (gate.buying || gate.failed) return;
      sound.effect("return");
      changeView(page);
    }
    bindTap(bare, cancel);
    function changeView(next, talk = false) {
      selected = null;
      page = next;
      render();
      say(hint, talk || !!rack.querySelector(".empty-wardrobe"));
    }
    function toggleMine() {
      if (gate.buying || gate.failed) return;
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
            if (gate.buying || gate.failed) return;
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
      confirm.disabled =
        gate.buying || gate.failed || !item || wearing || limited;
      confirm.toggleAttribute("data-wearing", wearing);
      board
        .querySelector(".outfit-action")
        .classList.toggle("reserve-limited", !!limited);
      tip.hidden = empty || album;
      tip.textContent = gate.failed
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
            : limited
              ? fittingLines.locked
              : item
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
      dressRabbit(
        art,
        trying ? wornLook(tryPiece(studioLook(state.pet), item)) : state.pet,
      );
      board.querySelector(".wear-slots").innerHTML = slots
        .map(
          ([slot, id]) =>
            `<button data-remove-slot="${slot}" class="${trying && item.slot === slot ? "temporarily-stored" : ""}" aria-label="脱下${wardrobeItems[id].name}">${itemIcon(id)}<span aria-hidden="true">×</span></button>`,
        )
        .join("");
      async function remove(slot) {
        if (studio || gate.buying || gate.failed) return;
        await transaction(
          () => {
            removeWear(state, slot);
            return true;
          },
          { part: "wardrobe", action: "remove", slot },
        );
        if (!dead) changeView(page);
      }
      board.querySelectorAll("[data-remove-slot]").forEach((b) =>
        bindTap(b, () => remove(b.dataset.removeSlot), {
          requireInside: true,
        }),
      );
    }
    board.querySelectorAll("[data-category]").forEach((b) =>
      bindTap(b, () => {
        if (gate.buying || gate.failed) return;
        category = b.dataset.category;
        album = false;
        shopPage = 0;
        changeView(0);
      }),
    );
    board.querySelectorAll("[data-page]").forEach((b) =>
      bindTap(b, () => {
        if (gate.buying || gate.failed || b.disabled) return;
        if (album) sheet += Number(b.dataset.page);
        changeView(album ? page : page + Number(b.dataset.page));
      }),
    );
    bindTap(mineButton, toggleMine);
    bindTap(book, () => {
      if (gate.buying || gate.failed) return;
      album = !album;
      sheet = Math.floor(page / 20);
      changeView(page, album);
    });
    function present(chosen) {
      art.classList.remove("contented", "trying-on");
      art.querySelector(".fitting-cue")?.remove();
      art.dataset.fit = chosen.slot;
      art.insertAdjacentHTML("beforeend", fittingCue(chosen.slot));
      for (const o of chosen.pieces || [chosen]) {
        art
          .querySelector(`[data-wear-item="${o.id}"]`)
          ?.setAttribute("data-spotlight", "");
      }
      art.classList.toggle(
        "show-shoes",
        chosen.category === "shoes" || !!chosen.pieces,
      );
      art.classList.toggle("alternate-pose");
      // Feet and face stay mounted when the outfit changes. End the last
      // animation before triggering another tap on those same elements.
      void art.getBoundingClientRect();
      art.classList.add("trying-on");
    }
    const room = board.querySelector(".companion-dress");
    const door = board.querySelector("[data-studio]");
    const title = board.querySelector("h1");
    const entrance = door.innerHTML;
    // A trip to inspect just one piece may return to this fitting. It lasts
    // only inside this room and is never part of a purchase or a save.
    let draft = null;
    // Keep the first spoken instruction playing through a run of taps.
    // A changed instruction, a long pause, or an explicit replay can speak.
    let spoken = null;
    let lastAction = 0;
    function say(words, speak = true, replay = false) {
      hint = words;
      board.querySelector(".companion-line").textContent = hint;
      if (!speak) {
        if (spoken !== null && spoken !== words) {
          sound.stopSpeech();
          spoken = null;
        }
        return;
      }
      const now = performance.now();
      if (replay || words !== spoken || now - lastAction > 12000) {
        if (words === lines.shop)
          door
            .querySelector(".fitting-demo")
            ?.setAttribute("data-gesture", "tap");
        sound.say(words, { preserveEffects: true });
      }
      spoken = words;
      lastAction = now;
    }
    repeatFitting = () => say(hint, true, true);
    function preview(look) {
      art.classList.remove("trying-on", "show-shoes", "contented");
      art.querySelector(".fitting-cue")?.remove();
      delete art.dataset.fit;
      dressRabbit(art, look);
    }
    function exitStudio(piece) {
      if (!piece) draft = null;
      studio.destroy();
      studio = null;
      room.classList.remove("in-studio");
      door.innerHTML = entrance;
      door.setAttribute("aria-pressed", "false");
      title.textContent = closet.title;
      board.querySelector("[data-companion-balance]").hidden = false;
      if (!piece) return changeView(page, true);
      category = piece.category;
      ownedOnly = hasOutfit(state, piece.id);
      const groups = wardrobePages(state, category, ownedOnly);
      page = groups.findIndex((g) => g.some((o) => o.id === piece.id));
      shopPage = ownedOnly ? 0 : page;
      selected = piece.id;
      render();
      present(piece);
      say(hint);
    }
    bindTap(
      door,
      () => {
        if (gate.buying || gate.failed || dead) return;
        if (studio) return exitStudio();
        const piece = wardrobeItems[selected];
        album = false;
        changeView(page);
        room.classList.add("in-studio");
        title.textContent = "月团团的搭配间";
        door.innerHTML = hangerIcon() + "<b>回衣柜</b>";
        door.setAttribute("aria-pressed", "true");
        board.querySelector("[data-companion-balance]").hidden = true;
        if (!draft) draft = createStudio(state.pet, piece);
        else if (piece && draft.look[piece.slot] !== piece.id)
          draft.choose(piece);
        studio = mountStudio(room, draft, {
          categories,
          icons: categoryIcon,
          book: bookIcon,
          dress: preview,
          present,
          say,
          find: exitStudio,
        });
      },
      { requireInside: true },
    );
    releaseFitting = fittingGestures(board, {
      blocked: () => gate.buying || gate.failed || dead,
      start: () => {
        door.querySelector(".fitting-demo")?.removeAttribute("data-gesture");
        studio?.stopDemo();
      },
      finish: () => studio?.showDemo(5500),
      pose: () => {
        bounce("contented");
        sound.effect("bunny-face");
        studio?.pose();
      },
      hover: (b) => {
        if (studio) return studio.hover(b);
        const item = wardrobeItems[b?.dataset.outfit ?? selected];
        preview(
          item ? wornLook(tryPiece(studioLook(state.pet), item)) : state.pet,
        );
      },
      choose: (b, dragged) => {
        sound.effect(dragged ? "place" : "tap");
        if (studio) return studio.choose(b);
        const piece = wardrobeItems[b.dataset.outfit];
        if (!piece) return;
        selected = piece.id;
        render();
        present(piece);
        say(
          hint,
          hint === lines.buy ||
            hint === lines.wear ||
            hint === fittingLines.locked,
        );
      },
    });
    bindTap(
      confirm,
      async () => {
        if (
          studio ||
          confirm.disabled ||
          !selected ||
          gate.buying ||
          gate.failed ||
          dead
        )
          return;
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
        spoken = null;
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
          say(hint);
        }
      },
      { requireInside: true },
    );
    render();
    say(hint);
  }
  return () => {
    dead = true;
    releaseFitting?.();
    studio?.destroy();
  };
}
