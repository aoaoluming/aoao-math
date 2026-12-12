import { boxEntry, mountBox } from "./moon-box.js";
import { hangerIcon, basketIcon, bowlIcon } from "./wardrobe-ui-art.js";
import { wandArt } from "./bubble-wand-art.js";
import { BUBBLE_LINE } from "./pet-bubbles.js";
import { mountBubbles } from "./pet-bubble-garden.js";
import {
  wardrobe,
  wardrobeItems,
  itemArt,
  itemIcon,
  sleeveArt,
} from "./wardrobe-art.js";
import {
  reserveForPet,
  hasOutfit,
  keepOutfit,
  equipped,
  removeWear,
  buyBubbleToy,
} from "./wardrobe-model.js";
export { reserveForPet, hasOutfit, keepOutfit } from "./wardrobe-model.js";
import { rabbit } from "./art.js";
import { companionLines } from "./companion-lines.js";
import { actionArt, carrotArt } from "./interaction-art.js";
import { rollDay } from "./model.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";

const outfits = {
  bare: { name: "原本的样子", price: 0, color: "#fff1d7" },
  ...wardrobeItems,
};
const modes = {
  walk: {
    title: "陪月团团去散步",
    icon: "👣",
    words: companionLines.walk,
  },
  clothes: {
    title: "月团团的衣柜",
    icon: "🧣",
    words: companionLines.clothes,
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
    .querySelectorAll("[data-pet-outfit],[data-pet-wear],[data-pet-sleeve]")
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
  add(svg, wear.shoes);
  for (const [slot, id] of Object.entries(wear.accessories || {}))
    add(
      slot === "head" || slot === "ear"
        ? svg.querySelector(".bunny-head")
        : svg,
      id,
    );
}
const outfitIcon = (id) => (id === "bare" ? rabbit() : itemIcon(id));
const bubbleWand = wandArt();
const categories = { clothes: "衣服", jewelry: "首饰", shoes: "鞋子" };
const categoryIcon = {
  clothes: itemIcon("berry"),
  jewelry: itemIcon("jewelry-crown"),
  shoes: itemIcon("shoes-boots"),
};
export const companionEntries = () =>
  `<div class="companion-links">${Object.entries(modes)
    .map(
      ([id, m]) =>
        `<button data-act="pet-${id}" aria-label="${m.title}"><span aria-hidden="true">${m.icon}</span> ${{ walk: "散步", clothes: "试衣", music: "合奏", bubbles: "泡泡" }[id]}</button>`,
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
        ? `<div class="companion-dress"><div class="dressing-mirror"><button data-pose aria-label="和月团团摆姿势">${rabbitAt("data-dress-rabbit")}</button><div class="wear-slots" aria-label="身上搭配"></div><div class="mirror-caption" data-preview-label></div></div><div class="wardrobe-browser"><nav class="wardrobe-tabs">${Object.keys(
            categories,
          )
            .map(
              (c) =>
                `<button data-category="${c}" aria-label="${categories[c]}">${categoryIcon[c]}<span>${categories[c]}</span></button>`,
            )
            .join(
              "",
            )}<button data-owned-only aria-label="只看已有装扮">✓<span>我的</span></button></nav><div class="outfit-rack"></div><nav class="wardrobe-pages"><button data-page="-1" aria-label="前一页">◀</button><button data-bare data-outfit="bare" aria-label="脱下当前部位">${hangerIcon()}<span>放回</span></button><span data-page-label></span><button data-page="1" aria-label="后一页">▶</button></nav></div><aside class="outfit-action"><div class="food-reserve"></div><div class="spending-basket"></div><button data-keep-outfit></button><p data-outfit-hint aria-live="polite"></p></aside></div>`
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
    selected = activeOutfit(state),
    buying = false;
  function repeat() {
    sound.unlock();
    sound.say(modes[mode].words);
  }
  bindTap(board.querySelector("[data-companion-repeat]"), repeat);
  sound.say(modes[mode].words);
  function update() {
    void save();
  }
  function bounce(mode = "contented") {
    art.classList.remove("contented", "face-react", "ear-react");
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
    const list = () =>
      wardrobe[category].filter((o) => !ownedOnly || hasOutfit(state, o.id));
    const preview = () => {
      const p = structuredClone(state.pet),
        o = outfits[selected];
      if (selected === "bare") p.outfit = "bare";
      else if (o.category === "clothes") p.outfit = selected;
      else if (o.category === "shoes") p.shoes = selected;
      else p.accessories = { ...p.accessories, [o.slot]: selected };
      return p;
    };
    function render() {
      rollDay(state);
      const items = list(),
        pages = Math.max(1, Math.ceil(items.length / 6));
      page = Math.min(page, pages - 1);
      rack.innerHTML =
        items
          .slice(page * 6, page * 6 + 6)
          .map(
            (o) =>
              `<button data-outfit="${o.id}" class="outfit-swatch ${hasOutfit(state, o.id) ? "owned" : ""}" aria-label="试穿${o.name}" aria-pressed="${selected === o.id}" style="--cloth:${o.color}">${itemIcon(o.id)}<i class="outfit-owned" aria-hidden="true">✓</i><strong>${o.name}</strong></button>`,
          )
          .join("") ||
        '<div class="empty-wardrobe">衣架还空着，点上方实物试穿</div>';
      rack.querySelectorAll("[data-outfit]").forEach((b) =>
        bindTap(b, () => {
          if (buying) return;
          selected = b.dataset.outfit;
          sound.effect("tap");
          render();
        }),
      );
      board
        .querySelectorAll("[data-category]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(b.dataset.category === category),
          ),
        );
      board
        .querySelector("[data-owned-only]")
        .setAttribute("aria-pressed", String(ownedOnly));
      board.querySelector("[data-page-label]").textContent =
        `${page + 1} / ${pages}`;
      board.querySelector('[data-page="-1"]').disabled = page === 0;
      board.querySelector('[data-page="1"]').disabled = page === pages - 1;
      const owned = hasOutfit(state, selected),
        item = outfits[selected],
        wearing =
          selected === "bare"
            ? activeOutfit(state) === "bare"
            : equipped(state, selected),
        available = Math.max(0, state.balance - reserveForPet(state));
      board.querySelector(".food-reserve").innerHTML =
        `<span aria-hidden="true">🔒</span> ${bowlIcon()} ${Array.from({ length: reserveForPet(state) }, carrotArt).join("")}<small>饭碗</small>`;
      board.querySelector(".spending-basket").innerHTML =
        `${basketIcon()} ${available} ${carrotArt()}<small>零花篮</small>`;
      confirm.innerHTML = `${outfitIcon(selected)}<span>${owned ? (wearing ? "✓ 已穿上" : "✓ 穿上") : `留下这一件 ${Array.from({ length: item.price }, () => carrotArt()).join("")}`}</span>`;
      if (!owned && available < item.price)
        confirm.insertAdjacentHTML(
          "beforeend",
          '<i class="budget-lock" aria-hidden="true">🔒</i>',
        );
      confirm.hidden = selected === "bare";
      confirm.toggleAttribute("data-wearing", owned && wearing);
      confirm.disabled =
        buying ||
        failed ||
        (owned && wearing) ||
        (!owned && available < item.price);
      board
        .querySelector(".outfit-action")
        .classList.toggle("reserve-limited", !owned && available < item.price);
      tip.textContent = failed
        ? "衣柜暂时无法存档"
        : owned
          ? "衣柜里的装扮"
          : available < item.price
            ? "先把饭碗里的口粮留给月团团"
            : "免费试穿，留下才花胡萝卜";
      bunny.classList.toggle("previewing", !owned);
      board.querySelector("[data-preview-label]").innerHTML = !owned
        ? `<button data-cancel-preview class="try-on-chip" aria-label="放回试穿，恢复原来的搭配">${hangerIcon()}${outfitIcon(selected)}<span aria-hidden="true">×</span></button><span>${item.name}</span>`
        : selected === "bare"
          ? `${hangerIcon()} 挑一件试试`
          : `✓ ${item.name}`;
      board.querySelector("[data-cancel-preview]") &&
        bindTap(board.querySelector("[data-cancel-preview]"), () => {
          selected = activeOutfit(state);
          sound.effect("return");
          render();
        });
      dressRabbit(art, preview());
      const slots = [
        ["clothes", state.pet.outfit],
        ...Object.entries(state.pet.accessories || {}),
        ["shoes", state.pet.shoes],
      ].filter(([, id]) => wardrobeItems[id]);
      board.querySelector(".wear-slots").innerHTML = slots
        .map(
          ([slot, id]) =>
            `<button data-remove-slot="${slot}" class="${!owned && outfits[selected].slot === slot ? "temporarily-stored" : ""}" aria-label="脱下${outfits[id].name}">${itemIcon(id)}<span aria-hidden="true">×</span></button>`,
        )
        .join("");
      board.querySelectorAll("[data-remove-slot]").forEach((b) =>
        bindTap(b, async () => {
          if (
            await transaction(
              () => {
                removeWear(state, b.dataset.removeSlot);
                return true;
              },
              {
                part: "wardrobe",
                action: "remove",
                slot: b.dataset.removeSlot,
              },
            )
          ) {
            selected = activeOutfit(state);
          }
          if (!dead) render();
        }),
      );
    }
    board.querySelectorAll("[data-category]").forEach((b) =>
      bindTap(b, () => {
        if (buying) return;
        category = b.dataset.category;
        page = 0;
        selected = list()[0]?.id || "bare";
        render();
      }),
    );
    board.querySelectorAll("[data-page]").forEach((b) =>
      bindTap(b, () => {
        if (buying) return;
        page += Number(b.dataset.page);
        render();
      }),
    );
    bindTap(board.querySelector("[data-owned-only]"), () => {
      if (buying) return;
      ownedOnly = !ownedOnly;
      page = 0;
      render();
    });
    bindTap(board.querySelector("[data-bare]"), async () => {
      const o = outfits[selected];
      if (
        await transaction(
          () => {
            removeWear(state, o.slot || "clothes");
            return true;
          },
          { part: "wardrobe", action: "remove", slot: o.slot || "clothes" },
        )
      )
        selected = activeOutfit(state);
      if (!dead) render();
    });
    bindTap(board.querySelector("[data-pose]"), () => {
      bounce("contented");
      sound.effect("bunny-face");
    });
    bindTap(confirm, async () => {
      if (confirm.disabled) return;
      const id = selected;
      const pending = transaction(() => keepOutfit(state, id), {
        part: "wardrobe",
        action: hasOutfit(state, id) ? "wear" : "buy",
        outfit: id,
      });
      render();
      await pending;
      if (!dead) render();
    });
    render();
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
