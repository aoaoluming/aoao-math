import * as sound from "../audio.js";
import { suppressNextClick } from "../direct-drag.js";

import { dropPosition, strokeAfter } from "./motion.js";

const target = ".outfit-swatch, [data-pose]";

export function fittingGestures(
  board,
  { blocked, choose, pose, hover, start, finish },
) {
  const mirror = board.querySelector("[data-pose]");
  const art = mirror.querySelector(".living-rabbit");
  const room = board.querySelector(".companion-dress");
  let active = null;
  const capture = (e) => {
    if (active && e.pointerId !== active.id) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    if (blocked() || !e.isPrimary || e.button !== 0 || active) return;
    start();
    const button = e.target.closest(target);
    if (!button) return;
    e.preventDefault();
    active = {
      id: e.pointerId,
      button,
      card: button !== mirror,
      x: e.clientX,
      y: e.clientY,
      previous: e.clientX,
      bounds: mirror.getBoundingClientRect(),
      moved: false,
      hit: false,
    };
    button.setPointerCapture(e.pointerId);
  };
  function update(e) {
    const h = active;
    if (!h || e.pointerId !== h.id) return;
    const x = e.clientX,
      y = e.clientY;
    if (!h.moved && Math.hypot(x - h.x, y - h.y) <= 14) return;
    if (!h.moved) {
      h.moved = true;
      if (h.card) {
        const ghost = document.createElement("div");
        ghost.className = "fitting-sample";
        ghost.setAttribute("aria-hidden", "true");
        ghost.append(h.button.querySelector("svg").cloneNode(true));
        h.ghost = ghost;
        board.append(ghost);
        h.button.classList.add("picked-up");
        room.classList.add("carrying");
        sound.effect("pickup");
      } else {
        art.classList.remove("trying-on", "contented");
        room.classList.add("breezy");
      }
    }
    if (h.card) {
      const { cx, cy, hit } = dropPosition(
        x,
        y,
        h.bounds,
        innerWidth,
        innerHeight,
      );
      h.ghost.style.transform = `translate3d(${cx - 58}px,${cy - 50}px,0)`;
      if (h.hit !== hit) {
        h.hit = hit;
        room.classList.toggle("can-fit", hit);
        hover(hit ? h.button : null);
        if (hit) sound.effect("silk");
      }
    } else {
      // The pose follows a stroke, including reversals before the child lets go.
      const dx = x - h.previous;
      h.previous = x;
      if (!dx) return;
      h.stroke = strokeAfter(h.stroke, dx);
      room.style.setProperty("--gust", String(h.stroke / 96));
      if (!h.sounded && Math.abs(h.stroke) > 24) {
        h.sounded = true;
        sound.effect("silk");
      }
    }
  }
  function release(e) {
    const h = active;
    if (!h || (e?.pointerId != null && e.pointerId !== h.id)) return;
    const up = e?.type === "pointerup" && !blocked();
    if (up) update(e);
    active = null;
    if (h.button.hasPointerCapture(h.id)) h.button.releasePointerCapture(h.id);
    suppressNextClick();
    h.ghost?.remove();
    h.button.classList.remove("picked-up");
    room.classList.remove("carrying", "can-fit", "breezy");
    room.style.removeProperty("--gust");
    if (h.hit && !up) hover(null);
    finish();
    if (
      up &&
      !h.moved &&
      h.button.contains(document.elementFromPoint(e.clientX, e.clientY))
    ) {
      if (h.card) choose(h.button);
      else pose();
    } else if (up && h.card && h.hit) {
      choose(h.button, true);
    } else if (h.card && h.moved) sound.effect("return");
    else if (up && !h.card && h.stroke) sound.effect("bunny-ear");
  }
  function click(e) {
    const b = e.target.closest(target);
    if (active) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    if (!b || blocked()) return;
    if (b === mirror) pose();
    else choose(b);
  }
  const cancel = () => release();
  const visibility = () => {
    if (document.hidden) cancel();
  };
  const events = {
    pointerdown: capture,
    pointermove: update,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    click,
  };
  for (const [event, fn] of Object.entries(events))
    board.addEventListener(event, fn, true);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", cancel);
  window.addEventListener("blur", cancel);
  window.addEventListener("resize", cancel);
  return () => {
    cancel();
    for (const [event, fn] of Object.entries(events))
      board.removeEventListener(event, fn, true);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", cancel);
    window.removeEventListener("blur", cancel);
    window.removeEventListener("resize", cancel);
  };
}
