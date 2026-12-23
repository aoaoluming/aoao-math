import { itemIcon, wardrobeItems } from "../wardrobe-art.js";
import { motifIcon } from "../wardrobe-themes.js";
import { bindTap } from "../direct-drag.js";
import * as sound from "../audio.js";
import { slots, tryPiece, wornLook } from "./studio-model.js";
import { fittingLines as lines } from "./lines.js";

const arrow =
  '<path d="M8 22H45M33 10L46 22L33 34" stroke="#456c73" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const undoIcon =
  '<svg viewBox="0 0 54 46" aria-hidden="true"><path d="M22 6L7 19L22 32M9 19H33Q53 19 44 35Q40 41 26 40" stroke="#43767a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrowIcon = `<svg viewBox="0 0 54 46" aria-hidden="true">${arrow}</svg>`;
const fitIcon =
  '<svg viewBox="0 0 86 64" aria-hidden="true"><g stroke="#714968" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M29 15Q23 6 34 6Q44 6 36 18L8 32H64L36 18" fill="none"/><path d="M22 19L36 25L47 19L58 28L50 36L46 33L57 47Q36 57 13 47L24 33L18 37L11 28Z" fill="#d4729e"/><path d="M19 42Q36 51 52 42" stroke="#ffe19c" fill="none"/><path d="M65 2L69 11L80 12L72 20L74 30L65 25L56 30L58 20L50 12L61 11Z" fill="#ffce65"/><path d="M53 45Q76 38 82 53Q79 62 52 57Z" fill="#89b8ee"/></g></svg>';
export const windLines =
  '<svg class="fitting-wind" viewBox="0 0 260 290" fill="none" aria-hidden="true"><path d="M15 151Q58 146 42 136Q32 132 33 141M10 165L52 159Q67 157 63 166Q62 171 57 168M26 177L45 174M193 190Q257 190 243 173Q233 168 234 178M202 201Q247 195 231 212" stroke="#77bdcc" stroke-width="3.5" stroke-linecap="round"/></svg>';
const hand =
  '<svg viewBox="0 0 54 68" aria-hidden="true"><path d="M14 33V9C14 1 25 1 25 9V24C27 18 35 20 35 26C37 21 44 23 44 29C49 26 53 31 51 40L45 60Q27 68 17 61L3 40Q-1 29 9 30Z" fill="#fff0c5" stroke="#86515b" stroke-width="3" stroke-linejoin="round"/><path d="M25 23V31M35 25V33M44 27V34" stroke="#c88c75" stroke-width="2" stroke-linecap="round"/></svg>';

export const studioEntry = `<button data-studio aria-pressed="false">${fitIcon}<b>新款搭配</b><i class="fitting-demo" aria-hidden="true">${hand}</i></button>`;

// Lay out the actual three pieces, including sleeves, without a second rabbit.
function arrange(item, x, y, width, height) {
  return itemIcon(item.id).replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${width}" height="${height}" `,
  );
}
function lookIcon([dress, jewel, shoes]) {
  return `<svg viewBox="0 0 150 146" aria-hidden="true">${arrange(jewel, 29, 0, 92, 44)}${arrange(dress, 0, 37, 150, 73)}${arrange(shoes, 15, 100, 120, 46)}</svg>`;
}

export function mountStudio(
  room,
  model,
  { categories, icons, book, dress, present, say, find },
) {
  const tabs = { sets: "整套", ...categories };
  const names = { ...icons, sets: fitIcon };
  const browser = document.createElement("div");
  const rail = document.createElement("aside");
  const demo = document.createElement("div");
  browser.className = "wardrobe-browser studio-browser";
  rail.className = "studio-rail";
  demo.className = "fitting-demo";
  demo.setAttribute("aria-hidden", "true");
  demo.innerHTML = hand;
  browser.innerHTML = `<nav class="wardrobe-tabs">${Object.keys(tabs)
    .map(
      (c) =>
        `<button data-studio-tab="${c}" aria-label="${tabs[c]}">${names[c]}<span>${tabs[c]}</span></button>`,
    )
    .join("")}</nav>
    <div class="outfit-rack"></div>
    <nav class="wardrobe-pages">
      <button data-step="-1" aria-label="前一页">◀</button>
      <button data-studio-book>${book}<span>图册</span><span data-page-label></span></button>
      <button data-step="1" aria-label="后一页">▶</button>
    </nav>`;
  rail.innerHTML = `<div class="trial-rail" aria-label="正在试穿，点一件选中"></div>
    <button data-back-one>${undoIcon}退一步</button>
    <div class="piece-actions">
      <button data-take-off aria-label="脱下选中的这一件"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12L36 36M36 12L12 36" stroke="#a6576a" stroke-width="7" stroke-linecap="round"/></svg>脱下</button>
      <button data-find-piece></button>
    </div>`;
  room.append(browser, rail, demo);
  const rack = browser.querySelector(".outfit-rack");
  const atlas = browser.querySelector("[data-studio-book]");
  const undo = rail.querySelector("[data-back-one]");
  const goto = rail.querySelector("[data-find-piece]");
  const takeOff = rail.querySelector("[data-take-off]");
  const tray = rail.querySelector(".trial-rail");
  let album = false,
    sheet = 0,
    timer,
    gesture = "give";
  const objectFor = (b) =>
    model.groups[model.page].find((o) => o.id === b.dataset.trial);
  const focus = () => model.focus?.pieces?.[0] ?? model.focus;
  function guide() {
    if (album) return lines.atlas;
    if (gesture === "remove") return lines.remove;
    if (gesture === "stroke")
      return model.focus?.slot === "scarf" ? lines.scarf : lines.wear;
    return model.category === "sets" ? lines.studio : lines.switch;
  }
  function stopDemo() {
    clearTimeout(timer);
    demo.removeAttribute("data-gesture");
  }
  function showDemo(delay = 2400) {
    stopDemo();
    timer = setTimeout(() => {
      const from = album
        ? rack.firstElementChild
        : gesture === "remove"
          ? takeOff
          : rack.querySelector(".outfit-swatch");
      if (!from || document.hidden || !room.isConnected) return;
      const { left, top } = room.getBoundingClientRect();
      const r = room.querySelector("[data-pose]").getBoundingClientRect();
      const f = from.getBoundingClientRect();
      const stroke = !album && gesture === "stroke";
      const x = stroke ? r.left + r.width * 0.28 : f.left + f.width * 0.45;
      const y = stroke ? r.top + r.height * 0.61 : f.top + f.height * 0.45;
      demo.style.left = `${x - left}px`;
      demo.style.top = `${y - top}px`;
      demo.style.setProperty(
        "--dx",
        `${r.left + r.width * (stroke ? 0.65 : 0.6) - x}px`,
      );
      demo.style.setProperty("--dy", `${r.top + r.height * 0.61 - y}px`);
      demo.dataset.gesture = album || gesture === "remove" ? "tap" : gesture;
    }, delay);
  }
  function render(next = "give") {
    gesture = next;
    const { groups, category, page, look } = model;
    const index = album ? sheet : page;
    const count = album ? Math.ceil(groups.length / 20) : groups.length;
    const group = groups[page];
    const theme = group.find((o) => o.theme)?.theme;
    for (const b of browser.querySelectorAll("[data-studio-tab]"))
      b.setAttribute("aria-pressed", b.dataset.studioTab === category);
    atlas.setAttribute("aria-pressed", album);
    atlas.querySelector("span").textContent = album ? "收起" : "图册";
    browser.querySelector("[data-page-label]").textContent =
      `${index + 1} / ${count}`;
    for (const b of browser.querySelectorAll("[data-step]"))
      b.disabled = b.dataset.step === "1" ? index === count - 1 : index === 0;
    rack.classList.toggle("wardrobe-atlas", album);
    rack.classList.toggle("showcase", !album && group.length === 5);
    rack.classList.toggle("whole-looks", !album && category === "sets");
    if (album) {
      rack.innerHTML = groups
        .slice(sheet * 20, sheet * 20 + 20)
        .map((g, i) => {
          const t = g.find((o) => o.theme).theme;
          const pos = sheet * 20 + i;
          return `<button data-studio-index="${pos}" aria-label="${t.name}" aria-pressed="${pos === page}" style="--paper:${t.colors?.[3] || "#fbe5ef"}">${motifIcon(t)}</button>`;
        })
        .join("");
      for (const b of rack.children)
        bindTap(
          b,
          () => {
            model.turn(Number(b.dataset.studioIndex));
            album = false;
            render();
          },
          { requireInside: true },
        );
    } else {
      rack.innerHTML = group
        .map((o) => {
          const wearing = (o.pieces || [o]).every((p) => look[p.slot] === p.id);
          return `<button class="outfit-swatch" data-trial="${o.id}" aria-pressed="${wearing}" aria-label="试穿${o.name}${o.pieces ? "整套" : ""}" style="--cloth:${o.color}">${o.pieces ? lookIcon(o.pieces) : itemIcon(o.id)}<strong>${o.name}</strong></button>`;
        })
        .join("");
    }
    const item = focus();
    tray.innerHTML = slots
      .filter((k) => look[k])
      .map(
        (k) =>
          `<button data-trial-slot="${k}" aria-pressed="${item?.id === look[k]}" aria-label="选中${wardrobeItems[look[k]].name}">${itemIcon(look[k])}</button>`,
      )
      .join("");
    if (!tray.childElementCount)
      tray.innerHTML = `<div class="empty-rail">${fitIcon}试穿架</div>`;
    for (const b of tray.querySelectorAll("button"))
      bindTap(
        b,
        () => {
          model.focusSlot(b.dataset.trialSlot);
          sound.effect("tap");
          album = false;
          render("remove");
          present(focus());
          say(guide());
          showDemo(620);
        },
        { requireInside: true },
      );
    undo.disabled = !model.canUndo;
    goto.parentElement.hidden = !item;
    goto.innerHTML = item
      ? `<span>${itemIcon(item.id)}${arrowIcon}</span>去衣柜`
      : "";
    if (item) goto.setAttribute("aria-label", `去衣柜看${item.name}`);
    room.querySelector("[data-preview-label]").innerHTML = album
      ? book
      : `${theme ? motifIcon(theme) : ""}<b>${category === "scarves" ? "围巾架" : theme?.name || ""}</b> · 免费试穿`;
    dress(wornLook(look));
    say(guide(), false);
    showDemo();
  }
  for (const b of browser.querySelectorAll("[data-studio-tab]"))
    bindTap(
      b,
      () => {
        album = false;
        model.browse(b.dataset.studioTab);
        render();
        say(guide());
      },
      { requireInside: true },
    );
  for (const b of browser.querySelectorAll("[data-step]"))
    bindTap(
      b,
      () => {
        if (b.disabled) return;
        if (album) sheet += Number(b.dataset.step);
        else model.turn(model.page + Number(b.dataset.step));
        sound.effect("silk");
        render();
      },
      { requireInside: true },
    );
  bindTap(
    atlas,
    () => {
      sheet = Math.floor(model.page / 20);
      album = !album;
      render();
      say(guide());
    },
    { requireInside: true },
  );
  bindTap(
    undo,
    () => {
      if (!model.canUndo) return;
      model.undo();
      sound.effect("return");
      render();
    },
    { requireInside: true },
  );
  bindTap(
    goto,
    () => {
      if (focus()) find(focus());
    },
    { requireInside: true },
  );
  bindTap(
    takeOff,
    () => {
      if (!focus()) return;
      model.remove(focus().slot);
      sound.effect("return");
      render();
    },
    { requireInside: true },
  );
  render();
  say(guide());
  showDemo(700);
  return {
    choose(b) {
      const item = objectFor(b);
      if (!item) return;
      model.choose(item);
      render("stroke");
      present(item);
      say(guide());
    },
    hover(b) {
      const item = b && objectFor(b);
      dress(wornLook(item ? tryPiece(model.look, item) : model.look));
    },
    pose() {
      if (album || !focus()) return;
      gesture = "stroke";
      say(guide());
      showDemo(1300);
    },
    repeat() {
      showDemo(50);
    },
    stopDemo,
    showDemo,
    destroy() {
      stopDemo();
      browser.remove();
      rail.remove();
      demo.remove();
    },
  };
}
