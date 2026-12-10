import { rabbit } from "./art.js";
import { companionLines } from "./companion-lines.js";
import { actionArt, carrotArt } from "./interaction-art.js";
import { dayKey, rollDay, uid } from "./model.js";
import { ECONOMY } from "./economy.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";

const outfits = {
  bare: { name: "原本的样子", price: 0, color: "#fff1d7" },
  sky: { name: "蓝围巾", price: 2, color: "#8dbbc7" },
  peach: { name: "桃色披肩", price: 3, color: "#e5a29a" },
  plum: { name: "紫领巾", price: 3, color: "#aa97cb" },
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
  return `<button class="companion-scenery" style="--land-x:${p.x + (i===2 ? -4 : 4)}%;--land-y:${y}%" data-scenery="${i}" aria-label="${p.name}，再玩一次">${attractionArt(i)}</button>`;
};

const activeOutfit = (state) =>
  hasOutfit(state, state.pet.outfit) ? state.pet.outfit : "bare";
export const reserveForPet = (state) =>
  Math.max(0, ECONOMY.dailyFood - state.pet.fed);
export const hasOutfit = (state, id) =>
  id === "bare" ||
  (Object.hasOwn(outfits, id) &&
    Array.isArray(state.pet.wardrobe) &&
    state.pet.wardrobe.includes(id));
export function keepOutfit(s, id) {
  const item = Object.hasOwn(outfits, id) && outfits[id];
  if (!item) return false;
  rollDay(s);
  if (!hasOutfit(s, id)) {
    if (s.balance - item.price < reserveForPet(s)) return false;
    s.pet.wardrobe = [
      ...(Array.isArray(s.pet.wardrobe) ? s.pet.wardrobe : []).filter((k) =>
        Object.hasOwn(outfits, k),
      ),
      id,
    ];
    s.balance -= item.price;
    s.ledger.push({
      id: uid(),
      kind: "outfit",
      amount: -item.price,
      reason: "衣柜：" + item.name,
      at: new Date().toISOString(),
      day: dayKey(),
      economyVersion: ECONOMY.version,
    });
  }
  s.pet.outfit = id;
  return true;
}
const clothingShapes = {
  sky: "M88 190Q129 206 171 190L158 213L174 225L159 235L145 214Q129 222 101 213Z",
  peach: "M98 186Q130 205 162 186L177 235Q129 253 83 235Z",
  plum: "M91 192L130 203L171 192L154 216L130 235L104 216Z",
};
const outfitSvg = (id) =>
  Object.hasOwn(clothingShapes, id)
    ? `<g data-pet-outfit pointer-events="none"><path d="${clothingShapes[id]}" fill="${outfits[id].color}" stroke="#85788f" stroke-width="3.5"/></g>`
    : "";
const outfitIcon = (id) =>
  id === "bare"
    ? rabbit()
    : `<svg viewBox="75 179 111 81" aria-hidden="true">${outfitSvg(id)}</svg>`;
export function dressRabbit(svg, id) {
  svg?.querySelector("[data-pet-outfit]")?.remove();
  svg?.insertAdjacentHTML("beforeend", outfitSvg(id));
}
export const companionEntries = () =>
  `<div class="companion-links">${Object.entries(modes)
    .map(
      ([id, m]) =>
        `<button data-act="pet-${id}" aria-label="${m.title}"><span aria-hidden="true">${m.icon}</span> ${{ walk: "散步", clothes: "试衣", music: "合奏" }[id]}</button>`,
    )
    .join("")}</div>`;
export function companionView(mode, state) {
  const m = modes[mode],
    equipped = activeOutfit(state);
  const rabbitAt = (tag) =>
    `<div class="companion-rabbit" ${tag}>${rabbit()}</div>`;
  const body =
    mode === "walk"
      ? `<div class="companion-park"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 77Q35 30 50 43T82 61" fill="none" stroke="#f7e3aa" stroke-width="13"/></svg>${stops.map((p, i) => `<button class="companion-stop" style="--land-x:${p.x}%;--land-y:${p.y}%" data-land="${i}" aria-label="${p.name}">${footprints}</button>`).join("")}${stops.map(attractionButton).join("")}${rabbitAt('data-walker role="img" aria-label="可拖动的月团团"')}</div>`
      : mode === "clothes"
        ? `<div class="companion-dress">${rabbitAt("data-dress-rabbit")}<div class="outfit-rack">${Object.entries(
            outfits,
          )
            .map(
              ([id, o]) =>
                `<button data-outfit="${id}" class="outfit-swatch" aria-label="试穿${o.name}" style="--cloth:${o.color}">${outfitIcon(id)}<i class="outfit-owned" aria-hidden="true">✓</i><strong>${o.name}</strong></button>`,
            )
            .join(
              "",
            )}</div><aside class="outfit-action"><div class="food-reserve" aria-label="保留当天口粮"><span aria-hidden="true">🔒</span> 口粮 ${Array.from({ length: reserveForPet(state) }, carrotArt).join("")}</div><button data-keep-outfit></button><p data-outfit-hint aria-live="polite"></p></aside></div>`
        : `<div class="companion-band">${rabbitAt("data-music-rabbit")}<span class="companion-echo-mark" aria-hidden="true">♫</span><div class="companion-keys">${["低鼓", "中鼓", "高鼓"].map((n, i) => `<button data-note-pad="${i}" aria-label="${n}"><span aria-hidden="true">${["●", "✿", "✦"][i]}</span></button>`).join("")}</div><div class="companion-phrase" aria-hidden="true"></div></div>`;
  return `<section class="companion-shell" data-companion="${mode}" data-equipped="${equipped}"><header><button data-act="home" aria-label="回家">${actionArt("home")}</button><h1>${m.title}</h1><span data-companion-balance aria-label="胡萝卜库存">🥕 ${state.balance}</span><button data-companion-repeat aria-label="重听玩法">${actionArt("listen")}</button></header>${body}<p class="companion-line">${m.words}</p></section>`;
}

export function mountCompanion(root, mode, state, { save, savePurchase, log }) {
  const board = root.querySelector(".companion-shell");
  const bunny = board.querySelector(".companion-rabbit");
  const art = bunny.querySelector("svg");
  dressRabbit(art, activeOutfit(state));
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
  if (mode === "clothes") {
    const confirm = board.querySelector("[data-keep-outfit]");
    const tip = board.querySelector("[data-outfit-hint]");
    let failed = false;
    const render = () => {
      rollDay(state);
      board.querySelector(".food-reserve").innerHTML =
        `<span aria-hidden="true">🔒</span> 口粮 ${Array.from({ length: reserveForPet(state) }, carrotArt).join("")}`;
      const owned = hasOutfit(state, selected),
        item = outfits[selected];
      board.querySelectorAll("[data-outfit]").forEach((b) => {
        b.setAttribute("aria-pressed", String(selected === b.dataset.outfit));
        b.classList.toggle("owned", hasOutfit(state, b.dataset.outfit));
      });
      const available = Math.max(0, state.balance - reserveForPet(state));
      const can = owned || available >= item.price;
      const wearing = owned && selected === activeOutfit(state);
      confirm.innerHTML = owned
        ? wearing ? "✓ 已穿上" : "✓ 穿上"
        : `留下衣服 ${Array.from({ length: item.price }, (_,i)=>`<span class="${i>=available?"carrot-missing":""}">${carrotArt()}</span>`).join("")}`;
      confirm.toggleAttribute("data-wearing", wearing);
      confirm.disabled = buying || failed || wearing || !can;
      tip.textContent = failed
        ? "衣柜暂时无法存档"
        : owned
          ? "衣柜里的衣服"
          : can
            ? "现在是免费试穿"
            : "先把今天的口粮留给月团团";
      bunny.classList.toggle("previewing", !owned);
      dressRabbit(art, selected);
    };
    board.querySelectorAll("[data-outfit]").forEach((b) =>
      bindTap(b, () => {
        if (buying || dead) return;
        selected = b.dataset.outfit;
        sound.effect("tap");
        render();
      }),
    );
    bindTap(confirm, async () => {
      if (buying || dead || confirm.disabled) return;
      buying = true;
      confirm.disabled = true;
      const owned = hasOutfit(state, selected);
      const before = {
        outfit: state.pet.outfit,
        wardrobe: state.pet.wardrobe,
        balance: state.balance,
      };
      if (keepOutfit(state, selected)) {
        const paid = before.balance - state.balance;
        const debit = paid ? state.ledger.at(-1) : null;
        log("pet_interact", {
          part: "wardrobe",
          action: owned ? "wear" : "buy",
          outfit: selected,
        });
        const receipt = state.events.at(-1);
        const ok = await savePurchase();
        if (!ok) {
          failed = true;
          state.balance += paid;
          if (before.outfit === undefined) delete state.pet.outfit;
          else state.pet.outfit = before.outfit;
          if (before.wardrobe === undefined) delete state.pet.wardrobe;
          else state.pet.wardrobe = before.wardrobe;
          if (debit) state.ledger = state.ledger.filter((e) => e !== debit);
          state.events = state.events.filter((e) => e !== receipt);
        }
        if (dead) return;
        board.querySelector("[data-companion-balance]").textContent =
          `🥕 ${state.balance}`;
        if (ok) sound.effect("sparkle");
      }
      buying = false;
      render();
    });
    render();
  }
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
      park.querySelectorAll("[data-scenery]").forEach(el=>el.classList.toggle("current",Number(el.dataset.scenery)===i));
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
    stopNotes();
    document.removeEventListener("visibilitychange", visibility);
  };
}
