import { rabbit } from "./art.js";
import { bindTap } from "./direct-drag.js";
import * as sound from "./audio.js";

const wandArt =
  '<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M25 92L44 46" stroke="#ac839f" stroke-width="10" stroke-linecap="round"/><circle cx="47" cy="28" r="22" fill="#d6ebee99" stroke="#ac839f" stroke-width="7"/><path d="M34 24Q36 12 48 13" fill="none" stroke="#fff5ea" stroke-width="4"/><path d="M9 75H38L34 99H13Z" fill="#a7bbc9"/></svg>';
export const BUBBLE_LINE =
  "摇摇泡泡棒，慢慢划也会有泡泡！松手后，点点泡泡，和月团团一起玩吧！";
export function mountPetBubbles(stage, { log, canPlay, prepare }) {
  const launch = document.createElement("button");
  launch.className = "pet-bubble-launch";
  launch.ariaLabel = "和月团团玩泡泡";
  launch.innerHTML = wandArt;
  stage.append(launch);
  let overlay,
    held,
    frame,
    guideTimer,
    idleTimer,
    bubbles = [],
    last = 0,
    dead = false,
    stats;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function close() {
    if (overlay && stats)
      log("pet_interact", { part: "bubbles", action: "session", ...stats });
    stats = null;
    held = null;
    cancelAnimationFrame(frame);
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    bubbles = [];
    overlay?.remove();
    overlay = null;
    last = 0;
  }
  function open() {
    if (dead || overlay || !canPlay()) return;
    prepare();
    stats = { waves: 0, created: 0, popped: 0 };
    sound.unlock();
    overlay = document.createElement("section");
    overlay.className = "pet-bubble-room";
    overlay.setAttribute("data-play-surface", "");
    overlay.innerHTML = `<header><button class="secondary" data-bubble-close aria-label="回月亮小家">⌂</button><span>和月团团玩泡泡</span><button class="secondary" data-bubble-guide aria-label="重听和重看摇泡泡棒">☝ 🔊</button></header><div class="bubble-sky"><div class="bubble-rabbit">${stage.querySelector(".rabbit-button svg")?.outerHTML || rabbit()}</div><div class="bubble-layer"></div><div class="bubble-bottle"><button data-bubble-wand aria-label="点一下或拖动泡泡棒">${wandArt}</button></div><svg class="bubble-trail" viewBox="0 0 60 70" aria-hidden="true"><path d="M10 35V10Q10 0 20 6L23 28Q32 20 36 29Q49 22 50 39L48 56Q24 72 10 35Z" fill="#fff1df" stroke="#9b7b8e" stroke-width="3"/></svg></div>`;
    document.querySelector("#app").append(overlay);
    bindTap(overlay.querySelector("[data-bubble-close]"), close);
    bindTap(overlay.querySelector("[data-bubble-guide]"), () => {
      sound.say(BUBBLE_LINE);
      guide();
    });
    for (const [name, fn] of Object.entries({
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: cancel,
      lostpointercapture: cancel,
    }))
      overlay.addEventListener(name, fn);
    guide();
    sound.say(BUBBLE_LINE);
    frame = requestAnimationFrame(tick);
  }
  function area() {
    return overlay.querySelector(".bubble-sky").getBoundingClientRect();
  }
  function local(e) {
    const r = area();
    return {
      x: clamp(e.clientX - r.left, 30, r.width - 30),
      y: clamp(e.clientY - r.top, 30, r.height - 30),
    };
  }
  function guide() {
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    if (!overlay) return;
    overlay.querySelector(".bubble-trail").style.display = bubbles.length ? "none" : "";
    guideTimer = setTimeout(() => {
      if (overlay) overlay.querySelector(".bubble-trail").style.display = "none";
    }, 4500);
    idleTimer = setTimeout(() => {
      if (overlay && !held && !document.hidden) guide();
    }, 13000);
  }
  function spawn(q) {
    if (bubbles.length >= 14) return;
    const bounds = area(),
      radius = 27 + Math.random() * 7;
    let spot;
    // Keep every bubble out of the bottle dock and leave room to tap each one.
    for (let i = 0; i < 40; i++) {
      const x = clamp(
        q.x + (stats.created % 4) * 140 + Math.cos(i * 2.4) * i * 17,
        210,
        bounds.width - 45,
      );
      const y = clamp(
        q.y + Math.sin(i * 2.4) * i * 15,
        65,
        bounds.height - 240,
      );
      if (
        bubbles.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + radius + 10)
      ) {
        spot = { x, y };
        break;
      }
    }
    if (!spot) return;
    const el = document.createElement("button");
    el.className = "pet-soap-bubble";
    el.ariaLabel = "点破泡泡";
    el.style.width = el.style.height = `${radius * 2}px`;
    overlay.querySelector(".bubble-layer").append(el);
    bubbles.push({
      el,
      x: spot.x,
      y: spot.y,
      age: 0,
      r: radius,
      seed: Math.random() * 6,
    });
    stats.created++;
    el.style.left = `${spot.x}px`;
    el.style.top = `${spot.y}px`;
  }
  function down(e) {
    if (held || !e.isPrimary || e.button !== 0 || !canPlay()) return;
    const bubble = e.target.closest(".pet-soap-bubble"),
      wand = e.target.closest("[data-bubble-wand]");
    if (!bubble && !wand) return;
    e.preventDefault();
    sound.unlock();
    const q = local(e);
    held = {
      id: e.pointerId,
      mode: bubble ? "pop" : "wand",
      el: bubble,
      start: q,
      last: q,
      distance: 0,
      travel: 0,
      count: 0,
    };
    overlay.setPointerCapture(e.pointerId);
    overlay.querySelector(".bubble-trail").style.display = "none";
    clearTimeout(idleTimer);
    if (wand) overlay.classList.add("holding-wand");
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    const h = held,
      q = local(e),
      step = Math.hypot(q.x - h.last.x, q.y - h.last.y);
    h.distance += step;
    h.travel += step;
    h.last = q;
    if (h.mode !== "wand") return;
    const wand = overlay.querySelector("[data-bubble-wand]");
    const r = area();
    wand.style.left = `${q.x}px`;
    wand.style.top = `${q.y}px`;
    wand.style.bottom = "auto";
    if (h.travel >= 28) {
      h.travel = 0;
      spawn({ x: q.x, y: Math.max(40, q.y - 48) });
      h.count++;
    }
    const bunny = overlay.querySelector(".bubble-rabbit");
    bunny.style.left = `${clamp((q.x / r.width) * 100, 38, 75)}%`;
    bunny.querySelector("svg").classList.add("toy-paw");
  }
  function resetWand() {
    if (!overlay) return;
    overlay.classList.remove("holding-wand");
    const w = overlay.querySelector("[data-bubble-wand]");
    w.removeAttribute("style");
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    move(e);
    const h = held;
    held = null;
    overlay.releasePointerCapture(e.pointerId);
    resetWand();
    if (h.mode === "wand") {
      if (h.distance < 12) {
        const r = area();
        for (let i = 0; i < 3; i++)
          spawn({
            x: Math.min(r.width - 40, h.start.x + 35 + i * 45),
            y: Math.max(45, h.start.y - 85 - i * 35),
          });
      }
      stats.waves++;
    } else if (h.distance < 20 && h.el?.isConnected) {
      const b = bubbles.find((b) => b.el === h.el);
      if (b) {
        b.el.remove();
        bubbles = bubbles.filter((x) => x !== b);
        sound.effect("pop");
        const bunny = overlay.querySelector(".bubble-rabbit");
        bunny.style.left = `${clamp((b.x / area().width) * 100, 38, 75)}%`;
        const art = bunny.querySelector("svg");
        art.classList.remove("toy-paw");
        void art.getBoundingClientRect();
        art.classList.add("toy-paw");
        stats.popped++;
      }
    }
    guide();
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    held = null;
    resetWand();
    if (overlay?.hasPointerCapture(e.pointerId))
      overlay.releasePointerCapture(e.pointerId);
    guide();
  }
  function tick(now) {
    if (!overlay) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    for (const b of bubbles) {
      if (held?.el === b.el) continue;
      b.age += dt;
      b.y -= dt * 19;
      b.x = Math.min(
        area().width - b.r - 5,
        b.x + (12 + Math.sin(b.age + b.seed) * 5) * dt,
      );
      b.el.style.left = `${b.x}px`;
      b.el.style.top = `${b.y}px`;
      if (b.age > 13 || b.y < 25) {
        b.el.remove();
      }
    }
    bubbles = bubbles.filter((b) => b.el.isConnected);
    frame = requestAnimationFrame(tick);
  }
  const hide = () => {
    if (document.hidden) {
      if (held) cancel({ pointerId: held.id });
      last = 0;
    }
  };
  document.addEventListener("visibilitychange", hide);
  bindTap(launch, open);
  return {
    busy: () => !!overlay,
    pointerActive: () => !!held,
    stop: close,
    destroy() {
      dead = true;
      close();
      launch.remove();
      document.removeEventListener("visibilitychange", hide);
    },
  };
}
