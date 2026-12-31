import { suppressNextClick } from "./direct-drag.js";
import * as sound from "./audio.js";

const at = (x, y, r, extra = 0) =>
  x >= r.left - extra &&
  x <= r.right + extra &&
  y >= r.top - extra &&
  y <= r.bottom + extra;

// Prefer the actual stand under the finger. Only use overlap beyond the
// outside edges and narrow gaps. Never redirect a drop to another pot.
export function dropTarget(x, y, slots) {
  let nearest = null,
    distance = Infinity;
  for (const { index, rect } of slots) {
    if (at(x, y, rect)) return index;
    if (!at(x, y, rect, Math.min(18, rect.height * 0.24, rect.width * 0.22)))
      continue;
    const d = Math.hypot(
      x - rect.left - rect.width / 2,
      y - rect.top - rect.height / 2,
    );
    if (d < distance) {
      distance = d;
      nearest = index;
    }
  }
  return nearest;
}

export function gardenTouches(room, actions) {
  let finger = null;
  const slots = [...room.querySelectorAll("[data-slot]")];
  const tray = room.querySelector(".seed-tray");
  function down(e) {
    if (finger || !e.isPrimary || e.button !== 0 || !actions.ready()) return;
    const button = e.target.closest("button");
    if (!button || button.disabled || button.closest("[inert]")) return;
    const box = button.getBoundingClientRect();
    if (!at(e.clientX, e.clientY, box)) return;
    e.preventDefault();
    sound.unlock();
    actions.awake();
    const drag =
      button.hasAttribute("data-seed") ||
      button.hasAttribute("data-carry") ||
      (button.hasAttribute("data-slot") &&
        button.dataset.kind !== "stand" &&
        !button.hasAttribute("data-fixed"));
    finger = {
      id: e.pointerId,
      button,
      box,
      x: e.clientX,
      y: e.clientY,
      drag,
      moved: false,
      stroke:
        button.dataset.grow === "pond"
          ? actions.stroke(e.clientX, e.clientY)
          : null,
    };
    room.setPointerCapture(e.pointerId);
  }
  function lift(p) {
    p.slots = slots.map((el) => ({
      index: +el.dataset.slot,
      rect: el.getBoundingClientRect(),
    }));
    p.tray = tray.getBoundingClientRect();
    if (p.button.hasAttribute("data-carry"))
      p.parcel = room.querySelector("[data-parcel]");
    p.ghost = document.createElement("div");
    p.ghost.className = "growth-ghost";
    p.ghost.innerHTML = (
      p.button.querySelector(".carry-art svg") || p.button.querySelector("svg")
    ).outerHTML;
    p.size = Math.min(115, Math.max(58, p.box.height * 1.05));
    if (p.parcel) p.ghost.style.zIndex = "10";
    p.ghost.style.width = p.ghost.style.height = p.size + "px";
    room.append(p.ghost);
    p.button.classList.add("grow-drag-source");
    room.classList.toggle(
      "can-plant",
      !!p.button.dataset.seed || p.button.dataset.carry === "place",
    );
    sound.effect("pickup");
  }
  function move(e) {
    const p = finger;
    if (!p || e.pointerId !== p.id) return;
    const x = e.clientX,
      y = e.clientY;
    if (p.stroke) return p.stroke.move(x, y);
    p.moved ||= Math.hypot(x - p.x, y - p.y) > (p.drag ? 12 : 17);
    if (!p.moved || !p.drag) return;
    if (!p.ghost) lift(p);
    // The tip of the lifted bag overlaps the finger, leaving the flower visible.
    const left = Math.max(0, Math.min(innerWidth - p.size, x - p.size / 2));
    const top = Math.max(0, Math.min(innerHeight - p.size, y - p.size * 0.84));
    p.ghost.style.transform = `translate(${left}px,${top}px) rotate(-6deg)`;
    if (p.parcel) {
      const r = p.parcel.getBoundingClientRect();
      p.target = at(x, y, r, Math.min(24, r.width * 0.18, r.height * 0.18));
      p.parcel.classList.toggle("parcel-ready", p.target);
      return;
    }
    p.target = dropTarget(x, y, p.slots);
    p.back = p.target === null && at(x, y, p.tray);
    for (const el of slots) {
      const active = +el.dataset.slot === p.target;
      const invalid =
        (!!p.button.dataset.seed || p.button.dataset.carry === "place") &&
        el.dataset.kind !== "empty";
      el.classList.toggle("hover-pot", active && !invalid);
      el.classList.toggle("invalid-pot", active && invalid);
    }
    tray.classList.toggle(
      "return-seed",
      p.back && p.button.hasAttribute("data-slot"),
    );
  }
  function clear(p) {
    finger = null;
    suppressNextClick();
    if (room.hasPointerCapture(p.id)) room.releasePointerCapture(p.id);
    if (p.ghost) {
      p.ghost.remove();
      p.parcel?.classList.remove("parcel-ready");
      p.button.classList.remove("grow-drag-source");
      room.classList.toggle(
        "can-plant",
        !!room.querySelector(
          '[data-seed][aria-pressed=true],[data-carry="place"]',
        ),
      );
      for (const el of slots) el.classList.remove("hover-pot", "invalid-pot");
      tray.classList.remove("return-seed");
    }
  }
  function up(e) {
    if (!finger || e.pointerId !== finger.id) return;
    move(e);
    const p = finger;
    clear(p);
    if (p.stroke) {
      p.stroke.end(!actions.ready() || !p.button.isConnected);
      return actions.rest();
    }
    if (!actions.ready() || !p.button.isConnected) return;
    if (p.ghost) actions.drop(p.button, p.target, p.back);
    else if (
      !p.moved &&
      at(e.clientX, e.clientY, p.box) &&
      p.button.contains(document.elementFromPoint(e.clientX, e.clientY))
    )
      actions.tap(p.button, { x: e.clientX, y: e.clientY });
    else actions.rest();
  }
  function cancel(e) {
    if (!finger || (e?.pointerId != null && e.pointerId !== finger.id)) return;
    finger.stroke?.end(true);
    clear(finger);
    actions.rest();
  }
  function click(e) {
    const button = e.target.closest("button");
    // VoiceOver and keyboard activation do not start a pointer sequence.
    if (!finger && !e.detail && button && !button.disabled && actions.ready()) {
      actions.awake();
      actions.tap(button);
    }
  }
  const handlers = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
    click,
  };
  for (const [type, fn] of Object.entries(handlers))
    room.addEventListener(type, fn);
  return {
    cancel,
    get held() {
      return !!finger;
    },
    destroy() {
      cancel();
      for (const [type, fn] of Object.entries(handlers))
        room.removeEventListener(type, fn);
    },
  };
}
