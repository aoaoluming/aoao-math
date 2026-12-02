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
    if (!item || held || disabled()) return;
    host.classList.add("direct-used", "is-dragging");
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
