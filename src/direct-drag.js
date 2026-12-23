import * as sound from "./audio.js";
// Single-pointer direct manipulation. Commit only on a valid release.
export function directDrag(
  host,
  {
    source,
    target,
    drop,
    tap = null,
    ghostArt = null,
    ghostClass = "",
    disabled = () => false,
  },
) {
  let held;
  const down = (e) => {
    const item = e.target.closest(source);
    if (!item || held || !e.isPrimary || e.button !== 0 || disabled()) return;
    host.classList.add("is-dragging");
    e.preventDefault();
    e.stopPropagation();
    host.setPointerCapture(e.pointerId);
    const ghost = document.createElement("div");
    ghost.className = "direct-drag-ghost " + ghostClass;
    ghost.innerHTML = ghostArt ? ghostArt(item) : item.innerHTML;
    document.body.append(ghost);
    item.classList.add("drag-origin");
    held = {
      id: e.pointerId,
      item,
      ghost,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    sound.effect("pickup");
    move(e);
  };
  const move = (e) => {
    if (held?.id !== e.pointerId) return;
    held.moved ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) > 12;
    if (held.moved) sound.effect("slide");
    held.ghost.style.left = e.clientX + "px";
    held.ghost.style.top = e.clientY - 30 + "px";
    host.querySelectorAll(target).forEach((el) => {
      const r = el.getBoundingClientRect();
      el.classList.toggle(
        "drop-inviting",
        e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom,
      );
    });
  };
  const end = (e) => {
    if (held?.id !== e.pointerId) return;
    if (e.type === "pointerup")
      held.moved ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) > 12;
    const h = held;
    held = null;
    host.classList.remove("is-dragging");
    h.ghost.remove();
    h.item.classList.remove("drag-origin");
    const hit = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest(target);
    const dest = hit && host.contains(hit) ? hit : null;
    host
      .querySelectorAll(target)
      .forEach((el) => el.classList.remove("drop-inviting"));
    if (e.type === "pointerup" && dest) {
      sound.effect("place");
      drop(h.item, dest);
    } else if (e.type === "pointerup" && !h.moved && tap) tap(h.item);
    else sound.effect("return");
  };
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: end,
    pointercancel: end,
    lostpointercapture: end,
  };
  for (const [t, f] of Object.entries(events)) host.addEventListener(t, f);
  return () => {
    host.classList.remove("is-dragging");
    held?.ghost.remove();
    for (const [t, f] of Object.entries(events)) host.removeEventListener(t, f);
  };
}

export function suppressNextClick() {
  // The action can replace its button before the compatibility click arrives.
  // Block that click on the document, including when it would hit a new card.
  const clear = () => {
    document.removeEventListener("click", suppress, true);
    document.removeEventListener("pointerdown", clear, true);
    document.removeEventListener("keydown", clear, true);
    clearTimeout(expiry);
  };
  const suppress = (click) => {
    click.preventDefault();
    click.stopImmediatePropagation();
    clear();
  };
  const expiry = setTimeout(clear, 500);
  document.addEventListener("click", suppress, true);
  document.addEventListener("pointerdown", clear, true);
  document.addEventListener("keydown", clear, true);
}

// Touch buttons commit on release. Chromium and iPad can omit a compatibility
// click after a captured board drag, and may dispatch one on an ordinary tap.
export function bindTap(button, action, { requireInside = false } = {}) {
  let finger = null;
  button.onpointerdown = (e) => {
    // A mouse or pen can leave and re-enter a purchase button before the
    // native click. Track the entire press on guarded controls, just as on touch.
    if (
      e.isPrimary &&
      (e.pointerType === "touch" || (requireInside && e.button === 0))
    ) {
      // A coarse touch in a gutter can be retargeted to a neighbouring
      // button. Still consume its compatibility click, but skip the action.
      const inside =
        !requireInside ||
        button.contains(document.elementFromPoint(e.clientX, e.clientY));
      finger = { id: e.pointerId, x: e.clientX, y: e.clientY, inside };
      if (requireInside && e.pointerType !== "touch")
        button.setPointerCapture(e.pointerId);
    }
  };
  if (requireInside)
    button.onpointermove = (e) => {
      if (
        finger?.id === e.pointerId &&
        Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > 18
      )
        finger.inside = false;
    };
  button.onpointercancel = button.onlostpointercapture = (e) => {
    if (finger?.id === e.pointerId) {
      finger = null;
      if (requireInside) suppressNextClick();
    }
  };
  button.onpointerup = (e) => {
    if (finger?.id !== e.pointerId) return;
    const p = finger;
    finger = null;
    suppressNextClick();
    if (
      p.inside &&
      Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 18 &&
      (!requireInside ||
        button.contains(document.elementFromPoint(e.clientX, e.clientY)))
    )
      action();
  };
  button.onclick = () => action();
}
