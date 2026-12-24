import { suppressNextClick } from "./direct-drag.js";

// A normal tap must never replace a saved creation. Keep capture on the
// original button and abandon the gesture after any excursion or app switch.
export function holdButton(b, confirm, short, ready) {
  let press;
  function cancel() {
    if (!press) return;
    clearTimeout(press.timer);
    press = null;
    b.classList.remove("pressing");
  }
  function inside(x, y) {
    return b.contains(document.elementFromPoint(x, y));
  }
  b.onpointerdown = (e) => {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      !ready() ||
      !inside(e.clientX, e.clientY)
    )
      return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
    b.classList.add("pressing");
    press.timer = setTimeout(() => {
      const ok =
        b.isConnected &&
        !document.hidden &&
        ready() &&
        b.hasPointerCapture(press.id) &&
        inside(press.x, press.y);
      cancel();
      if (ok) {
        suppressNextClick();
        confirm();
      }
    }, 1500);
  };
  b.onpointermove = (e) => {
    if (
      press?.id === e.pointerId &&
      (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 18 ||
        !inside(e.clientX, e.clientY))
    )
      cancel();
  };
  b.onlostpointercapture = b.onpointercancel = (e) => {
    if (press?.id === e.pointerId) cancel();
  };
  b.onpointerup = (e) => {
    if (press?.id !== e.pointerId) return;
    cancel();
    if (ready()) short();
  };
  return cancel;
}
