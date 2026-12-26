import { basketIcon, bowlIcon } from "./wardrobe-ui-art.js";
import { wandArt } from "./bubble-wand-art.js";
import { bindTap } from "./direct-drag.js";
import { carrotArt } from "./interaction-art.js";
import { reserveForPet, buyBubbleToy } from "./pet-budget.js";
import { BUBBLE_LINE } from "./pet-bubbles.js";
import { companionRoom, rabbitAt } from "./companion-room.js";
import { purchaseGate } from "./companion-purchase.js";
import * as sound from "./audio.js";
export function mountBubbles(board, state, { transaction, log }) {
  const garden = board.querySelector(".bubble-garden"),
    wand = board.querySelector("[data-wand]"),
    field = board.querySelector(".bubble-field"),
    buy = board.querySelector("[data-buy-bubbles]"),
    hint = board.querySelector("[data-bubble-hint]"),
    bunny = board.querySelector(".companion-rabbit svg");
  let held = null,
    dead = false,
    count = 0,
    shape = state.pet.toys?.includes("flower-bubbles")
      ? state.pet.bubbleStyle || "flower"
      : "round";
  const timers = new Set();
  function later(fn, ms) {
    const t = setTimeout(() => {
      timers.delete(t);
      if (!dead) fn();
    }, ms);
    timers.add(t);
    return t;
  }
  function render() {
    wand.querySelector("svg").outerHTML = wandArt(shape);
    board.querySelectorAll("[data-bubble-shape]").forEach((b) => {
      b.setAttribute("aria-pressed", String(shape === b.dataset.bubbleShape));
      b.classList.toggle(
        "trial-shape",
        b.dataset.bubbleShape !== "round" &&
          !state.pet.toys?.includes("flower-bubbles"),
      );
      b.innerHTML = `${{ round: "○", heart: "♡", flower: "✿", star: "☆" }[b.dataset.bubbleShape]}${b.classList.contains("trial-shape") ? `<span class="bubble-trial-badge">${wandArt(b.dataset.bubbleShape)}</span>` : ""}`;
    });
    const owned = state.pet.toys?.includes("flower-bubbles");
    let wallet = board.querySelector(".bubble-wallet");
    if (!wallet) {
      wallet = document.createElement("div");
      wallet.className = "bubble-wallet";
      buy.after(wallet);
    }
    wallet.hidden = !!owned;
    wallet.innerHTML = `<span>🔒 ${bowlIcon()}${Array.from({ length: reserveForPet(state) }, carrotArt).join("")}</span><span>${basketIcon()} ${Math.max(0, state.balance - reserveForPet(state))}${carrotArt()}</span>`;
    buy.innerHTML = `${wandArt(shape)}<span>${owned ? "✓ 我的花式棒" : `♡ ✿ ☆<br>留下花式棒 ${carrotArt()}${carrotArt()}`}</span>`;
    if (!owned && state.balance - 2 < reserveForPet(state))
      buy.insertAdjacentHTML(
        "beforeend",
        '<i class="budget-lock" aria-hidden="true">🔒</i>',
      );
    buy.disabled = owned || state.balance - 2 < reserveForPet(state);
    buy.classList.toggle(
      "reserve-limited",
      !owned && state.balance - 2 < reserveForPet(state),
    );
    hint.textContent = owned
      ? "随时来玩，不再花胡萝卜"
      : "圆泡泡免费 · 花式棒留下后一直拥有";
    garden.classList.toggle("toy-owned", !!owned);
  }
  function pop(el) {
    if (!el.isConnected || el.classList.contains("popped")) return;
    el.classList.add("popped");
    el.disabled = true;
    sound.effect("pop");
    bunny.classList.remove("face-react", "ear-react");
    void bunny.getBoundingClientRect();
    bunny.classList.add(++count % 2 ? "face-react" : "ear-react");
    later(() => el.remove(), 240);
  }
  function bubble(x, y) {
    if (field.children.length >= 20) return;
    const r = garden.getBoundingClientRect();
    const el = document.createElement("button");
    el.className = "soap-bubble";
    el.dataset.shape = shape;
    if (shape !== "round") {
      const d = {
        heart:
          "M50 87C-9 49 7 0 35 15Q47 19 50 30Q60 5 80 14C117 33 88 65 50 87Z",
        flower:
          "M50 23C25-8 5 23 26 41C-9 47 10 82 34 67C40 104 75 93 69 66C101 81 110 45 77 40C97 14 65-3 50 23Z",
        star: "M50 6L62 35L95 37L70 57L78 90L50 73L22 90L30 57L5 37L38 35Z",
      }[shape];
      el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="#e4cce477" stroke="#baa1cc" stroke-width="4"/><path d="M31 30Q39 20 44 26" fill="none" stroke="#fffbee" stroke-width="5"/></svg>`;
    }
    el.setAttribute("aria-label", "戳破泡泡");
    const size = 58 + (count++ % 3) * 13;
    el.style.cssText = `left:${Math.max(size / 2, Math.min(r.width - size / 2, x))}px;top:${Math.max(size / 2, Math.min(r.height - size / 2, y))}px;width:${size}px;height:${size}px;--drift:${count % 2 ? 32 : -32}px;--float:${Math.min(190, Math.max(45, y - 40))}px;`;
    field.append(el);
    bindTap(el, () => pop(el));
    later(() => el.remove(), 6500);
  }
  function point(e) {
    const r = garden.getBoundingClientRect();
    return { x: e.clientX - r.x, y: e.clientY - r.y };
  }
  function reset() {
    held = null;
    wand.classList.remove("wand-held");
    wand.style.transform = "";
    garden.classList.remove("waving");
  }
  wand.onpointerdown = (e) => {
    if (held || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    sound.unlock();
    const p = point(e);
    held = { id: e.pointerId, ...p, start: p, distance: 0 };
    wand.setPointerCapture(e.pointerId);
    wand.classList.add("wand-held");
    garden.classList.add("waving");
    bubble(p.x, p.y - 40);
  };
  wand.onpointermove = (e) => {
    if (held?.id !== e.pointerId) return;
    const p = point(e);
    held.distance += Math.hypot(p.x - held.x, p.y - held.y);
    held.x = p.x;
    held.y = p.y;
    const r = garden.getBoundingClientRect();
    const x = Math.max(45, Math.min(r.width - 45, p.x)),
      y = Math.max(80, Math.min(r.height - 55, p.y));
    wand.style.transform = `translate(${x - held.start.x}px,${y - held.start.y}px) rotate(${Math.sin(p.x / 60) * 15}deg)`;
    if (held.distance >= 24) {
      held.distance = 0;
      bubble(x, y - 45);
      sound.effect("slide");
    }
  };
  wand.onpointerup = (e) => {
    if (held?.id !== e.pointerId) return;
    wand.onpointermove(e);
    log("pet_interact", { part: "flower-bubbles", action: "wave" });
    reset();
  };
  wand.onpointercancel = wand.onlostpointercapture = (e) => {
    if (held?.id === e.pointerId) reset();
  };
  bindTap(buy, async () => {
    if (buy.disabled) return;
    buy.disabled = true;
    const ok = await transaction(() => buyBubbleToy(state, shape), {
      part: "flower-bubbles",
      action: "buy",
    });
    if (dead) return;
    render();
    if (!ok) {
      buy.disabled = true;
      hint.textContent = "暂时无法存档，先免费玩";
    }
  });
  board.querySelectorAll("[data-bubble-shape]").forEach((b) =>
    bindTap(b, async () => {
      const next = b.dataset.bubbleShape;
      if (state.pet.toys?.includes("flower-bubbles")) {
        if (
          await transaction(
            () => {
              state.pet.bubbleStyle = next;
              return true;
            },
            { part: "bubbles", action: "choose-shape", shape: next },
          )
        )
          shape = next;
      } else shape = next;
      if (!dead) render();
    }),
  );
  const hide = () => {
    if (document.hidden) {
      reset();
      field.replaceChildren();
    }
  };
  document.addEventListener("visibilitychange", hide);
  render();
  return () => {
    dead = true;
    reset();
    timers.forEach(clearTimeout);
    field.replaceChildren();
    document.removeEventListener("visibilitychange", hide);
  };
}

export function bubbleRoom(dress) {
  const meta = { title: "月团团的泡泡花园", words: BUBBLE_LINE },
    bubbleWand = wandArt();
  return {
    view: (state) =>
      companionRoom(
        "bubbles",
        state,
        meta,
        "",
        `<div class="bubble-garden"><div class="bubble-field"></div>${rabbitAt("data-bubble-rabbit")}<button data-wand aria-label="拿起泡泡棒，按住挥动">${bubbleWand}<span class="wand-hand" aria-hidden="true">☝</span></button><nav class="bubble-shapes"><button data-bubble-shape="round" aria-label="圆泡泡">○</button><button data-bubble-shape="heart" aria-label="爱心泡泡">♡</button><button data-bubble-shape="flower" aria-label="花朵泡泡">✿</button><button data-bubble-shape="star" aria-label="星星泡泡">☆</button></nav><aside class="bubble-shop"><button data-buy-bubbles></button><p data-bubble-hint></p></aside><div class="bubble-trail" aria-hidden="true"></div></div>`,
      ),
    mount(root, state, options) {
      const board = root.querySelector(".companion-shell");
      dress(board.querySelector(".companion-rabbit svg"), state.pet);
      let closed = false;
      const { transaction } = purchaseGate(board, state, options, () => closed);
      bindTap(board.querySelector("[data-companion-repeat]"), () => {
        sound.unlock();
        sound.say(meta.words);
      });
      sound.say(meta.words);
      const destroy = mountBubbles(board, state, {
        transaction,
        log: options.log,
      });
      return () => {
        closed = true;
        destroy();
      };
    },
  };
}
