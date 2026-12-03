import * as sound from "./audio.js";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function mountMoonComfort(
  stage,
  rabbit,
  { act, clearReaction, canPlay, log, onTap },
) {
  const art = rabbit.querySelector("svg");
  const nook = document.createElement("div");
  nook.className = "moon-curtain";
  nook.innerHTML = `
    <span class="moon-curtain-rod" aria-hidden="true"></span>
    <span class="moon-curtain-fabric" aria-hidden="true"></span>
    <button type="button" class="moon-curtain-ring" aria-label="拉开或拉上月团团的小帘" aria-expanded="true">
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2v10" stroke="#917487" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="27" r="13" fill="none" stroke="#916f62" stroke-width="7"/><circle cx="24" cy="27" r="13" fill="none" stroke="#edc785" stroke-width="4"/></svg>
    </button>`;
  stage.append(nook);
  const ring = nook.querySelector("button");
  let closed = false,
    held;
  const geometry = () => {
    const home = stage.getBoundingClientRect();
    const box = art.getBoundingClientRect();
    nook.style.setProperty(
      "--curtain-x",
      `${box.left - home.left + box.width * 0.207}px`,
    );
    nook.style.setProperty(
      "--curtain-y",
      `${box.top - home.top + box.height * 0.023}px`,
    );
    nook.style.setProperty("--curtain-w", `${box.width * 0.594}px`);
    nook.style.setProperty("--curtain-h", `${box.height * 0.389}px`);
  };
  const observer = new ResizeObserver(geometry);
  observer.observe(stage);
  observer.observe(art);
  geometry();

  function show(progress) {
    nook.style.setProperty("--curtain-fold", 0.09 + progress * 0.91);
    nook.style.setProperty("--curtain-slide", `${progress * 72}%`);
    nook.style.setProperty("--curtain-drop", `${progress * 24}%`);
    nook.classList.toggle("has-peek", progress > 0.75);
  }
  show(0);
  function setClosed(next, record) {
    const changed = next !== closed;
    closed = next;
    show(Number(closed));
    ring.setAttribute("aria-expanded", String(!closed));
    if (!record || !changed) return;
    act(closed ? "pet-peeking" : "pet-surprise", closed ? 960 : 1240);
    sound.effect(closed ? "slide" : "bunny-face");
    log("pet_interact", {
      part: "curtain",
      action: closed ? "hide" : "reveal",
    });
  }

  function down(e) {
    if (held || e.button !== 0 || !canPlay()) return;
    const curtain = e.currentTarget === ring;
    const part =
      e.target.closest("[data-pet-part]")?.dataset.petPart || "belly";
    if (curtain) {
      e.preventDefault();
      sound.unlock();
      ring.setPointerCapture(e.pointerId);
    }
    held = {
      curtain,
      part,
      stroke: !closed && part !== "ear",
      el: e.currentTarget,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
  }

  function move(e) {
    if (held?.id !== e.pointerId) return;
    const dx = e.clientX - held.x;
    const dy = e.clientY - held.y;
    if (!held.moved && Math.hypot(dx, dy) < 8) return;
    const first = !held.moved;
    held.moved = true;
    if (held.curtain) {
      const height = nook.getBoundingClientRect().height;
      show(clamp(Number(closed) + dy / height, 0, 1));
      return;
    }
    if (!held.stroke) return;
    if (first) {
      rabbit.setPointerCapture(e.pointerId);
      sound.unlock();
      act("pet-stroke", 1800);
    }
    art.style.setProperty(
      "--pet-stroke-lean",
      `${clamp((e.clientX - (held.lastX ?? held.x)) * 0.45, -5, 5)}px`,
    );
    held.lastX = e.clientX;
  }

  function release(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    if (h.curtain) {
      if (!h.moved || Math.abs(e.clientY - h.y) >= 18) {
        setClosed(h.moved ? e.clientY > h.y : !closed, true);
      } else show(Number(closed));
    } else if (h.moved && h.stroke) {
      act("pet-stroke", 1000);
      sound.effect("bunny-content");
      log("pet_interact", { part: h.part, action: "stroke" });
    } else if (!h.moved) onTap(h.part);
  }

  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    if (h.curtain) show(Number(closed));
    else if (h.moved && h.stroke) clearReaction();
    if (h.el.hasPointerCapture(h.id)) h.el.releasePointerCapture(h.id);
  }

  function lost(e) {
    if (e.target === e.currentTarget) cancel(e);
  }

  for (const el of [ring, rabbit]) {
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("lostpointercapture", lost);
  }
  const endOutside = (e) => {
    if (held?.id === e.pointerId && !held.el.contains(e.target)) cancel(e);
  };
  window.addEventListener("pointerup", endOutside);
  ring.onclick = (e) => {
    if (e.detail === 0 && canPlay()) setClosed(!closed, true);
  };

  function stop() {
    if (held) cancel({ pointerId: held.id });
    setClosed(false, false);
  }
  const hide = () => {
    if (document.hidden) stop();
  };
  document.addEventListener("visibilitychange", hide);
  return {
    busy: () => !!held || closed,
    pointerActive: () => !!held,
    stop,
    destroy() {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pointerup", endOutside);
      for (const el of [ring, rabbit]) {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", release);
        el.removeEventListener("pointercancel", cancel);
        el.removeEventListener("lostpointercapture", lost);
      }
      nook.remove();
    },
  };
}
