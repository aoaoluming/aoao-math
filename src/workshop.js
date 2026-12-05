import * as sound from "./audio.js";

const parts = {
  roof: '<path d="M25 100Q30 28 95 28H305Q370 28 375 100Z" fill="#87b7c5" stroke="#456c7c" stroke-width="9"/><path d="M65 63H330" stroke="#c7e1df" stroke-width="14" stroke-linecap="round"/>',
  wheels: [145, 555]
    .map(
      (x) =>
        `<circle cx="${x}" cy="70" r="55" fill="#465766" stroke="#344552" stroke-width="7"/><circle cx="${x}" cy="70" r="31" fill="#c4d2ce"/><circle cx="${x}" cy="70" r="12" fill="#79909b"/><path d="M${x} 39V54M${x} 86V101M${x - 31} 70H${x - 16}M${x + 16} 70H${x + 31}" stroke="#f3e8cd" stroke-width="7"/>`,
    )
    .join(""),
  sign: '<rect x="70" y="18" width="260" height="105" rx="24" fill="#fff1c5" stroke="#ba895d" stroke-width="8"/><path d="M200 35L211 58L237 62L217 80L223 106L200 93L177 106L183 80L163 62L189 58Z" fill="#e7aa58"/><circle cx="112" cy="71" r="7" fill="#b99667"/><circle cx="288" cy="71" r="7" fill="#b99667"/>',
};
const art = (id, fitted = false) =>
  `<svg viewBox="0 0 ${id === "wheels" ? 700 : 400} 140" preserveAspectRatio="${fitted ? "none" : "xMidYMid meet"}" aria-hidden="true">${parts[id]}</svg>`;

export function mountWorkshop(host, { state, record, save, ready }) {
  state.build ??= [];
  host.classList.add("workshop-play");
  host.innerHTML = `<svg class="garage-art" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#dce7d5" d="M0 0H1000V600H0Z"/><path fill="#eddfc5" d="M0 420H1000V600H0Z"/>
    <rect x="45" y="35" width="650" height="410" rx="30" fill="#bfd2cb"/><path d="M65 70H675M65 110H675M65 150H675" stroke="#a7beb6" stroke-width="7"/>
    <rect x="100" y="255" width="545" height="157" rx="30" fill="#eabb78" stroke="#ac835a" stroke-width="7"/>
    <path d="M120 340H622" stroke="#d29472" stroke-width="26"/>
    <rect x="125" y="226" width="520" height="95" rx="22" fill="#eabb78" stroke="#ac835a" stroke-width="7"/>
    ${[150, 245, 340, 435, 530].map((x) => `<rect x="${x}" y="245" width="72" height="65" rx="12" fill="#d6ece6" stroke="#b78e64" stroke-width="5"/><path d="M${x + 8} 253L${x + 30} 253L${x + 8} 275Z" fill="#f1f6dd"/>`).join("")}
    <rect x="612" y="350" width="24" height="32" rx="8" fill="#fff2b8"/><rect x="105" y="353" width="15" height="26" rx="5" fill="#c27e6e"/>
    <ellipse cx="375" cy="460" rx="300" ry="23" fill="#d0c2a7"/>
  </svg><div class="garage-slots">${Object.keys(parts)
    .map(
      (id) =>
        `<div class="garage-slot slot-${id}" data-socket="${id}">${art(id, true)}</div>`,
    )
    .join("")}</div>
  <div class="real-parts-tray">${Object.keys(parts)
    .map(
      (id) =>
        `<button data-part="${id}" aria-label="拖动${{ roof: "车顶", wheels: "两个轮胎", sign: "星星车牌" }[id]}">${art(id)}</button>`,
    )
    .join("")}</div>
  <svg class="garage-trail" aria-hidden="true"><path/></svg><div class="garage-hand" aria-hidden="true">☝</div><div class="garage-confetti" aria-hidden="true"></div>`;
  let held = null,
    dead = false,
    saving = false,
    notified = false;
  const paint = () => {
    if (dead) return;
    for (const id of Object.keys(parts)) {
      const installed = state.build.includes(id);
      host
        .querySelector(`[data-socket=${id}]`)
        .classList.toggle("installed", installed);
      host.querySelector(`[data-part=${id}]`).disabled = installed;
    }
    const next = Object.keys(parts).find((id) => !state.build.includes(id));
    if (next) {
      const hand = host.querySelector(".garage-hand");
      const frame = host.getBoundingClientRect();
      const source = host.querySelector(`[data-part=${next}]`).getBoundingClientRect();
      const socket = host.querySelector(`[data-socket=${next}]`).getBoundingClientRect();
      const x = source.left + source.width / 2 - frame.left;
      const y = source.top + source.height / 2 - frame.top;
      const toX = socket.left + socket.width / 2 - frame.left;
      const toY = socket.top + socket.height / 2 - frame.top;
      hand.style.left = `${x}px`;
      hand.style.top = `${y}px`;
      hand.style.setProperty("--garage-dx", `${toX - x}px`);
      hand.style.setProperty("--garage-dy", `${toY - y}px`);
      host.querySelector(".garage-trail path").setAttribute("d",
        `M${x - 25} ${y} Q${(x + toX) / 2} ${Math.min(y, toY) - 22} ${toX + 18} ${toY}`,
      );
    }
    if (
      Object.keys(parts).every((id) => state.build.includes(id)) &&
      !saving &&
      !notified
    ) {
      notified = true;
      host.classList.add("assembled");
      ready();
    }
  };
  function down(e) {
    const b = e.target.closest("[data-part]");
    if (!b || b.disabled || held || saving || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    host.setPointerCapture(e.pointerId);
    host.classList.add("touched");
    const ghost = document.createElement("div");
    ghost.className = "part-in-hand";
    ghost.innerHTML = art(b.dataset.part, true);
    document.body.append(ghost);
    const box = b.getBoundingClientRect();
    ghost.style.width = box.width + "px";
    ghost.style.height = box.height + "px";
    held = { id: e.pointerId, part: b.dataset.part, ghost, b };
    b.classList.add("picked-up");
    host.querySelector(`[data-socket=${held.part}]`).classList.add("inviting");
    sound.effect("pickup");
    move(e);
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    sound.effect("slide");
    held.ghost.style.left =
      Math.max(
        held.ghost.offsetWidth / 2 + 8,
        Math.min(innerWidth - held.ghost.offsetWidth / 2 - 8, e.clientX),
      ) + "px";
    held.ghost.style.top = e.clientY - 28 + "px";
  }
  async function end(e) {
    if (held?.id !== e.pointerId) return;
    const released = e.type === "pointerup";
    if (released) move(e);
    const h = held;
    held = null;
    const slot = host.querySelector(`[data-socket=${h.part}]`),
      box = slot.getBoundingClientRect();
    const ghost = h.ghost.getBoundingClientRect();
    const overlapWidth = Math.max(
      0, Math.min(box.right, ghost.right) - Math.max(box.left, ghost.left),
    );
    const overlapHeight = Math.max(
      0, Math.min(box.bottom, ghost.bottom) - Math.max(box.top, ghost.top),
    );
    const overlapArea = overlapWidth * overlapHeight;
    const requiredArea = 0.25 * Math.min(box.width, ghost.width) *
      Math.min(box.height, ghost.height);
    const fingerNearSocket =
      e.clientX > box.left - 35 && e.clientX < box.right + 35 &&
      e.clientY > box.top - 35 && e.clientY < box.bottom + 65;
    const success = released && (fingerNearSocket || overlapArea >= requiredArea);
    h.b.classList.remove("picked-up");
    slot.classList.remove("inviting");
    h.ghost.remove();
    if (success) {
      saving = true;
      state.build.push(h.part);
      slot.animate(
        [
          { transform: "scale(.92)" },
          { transform: "scale(1.04)" },
          { transform: "scale(1)" },
        ],
        { duration: 320, easing: "ease-out" },
      );
      sound.effect("place");
      host.classList.remove("touched");
      record("exploration", { action: "drag_assemble", part: h.part });
      paint();
      if (!(await save()) || dead) return;
      saving = false;
      paint();
    } else {
      sound.effect("return");
      host.classList.remove("touched");
      h.b.animate(
        [{ transform: "translateY(-12px)" }, { transform: "translateY(0)" }],
        { duration: 300, easing: "ease-out" },
      );
      slot.animate(
        [
          { opacity: 0.25, filter: "drop-shadow(0 0 0 #e9bb72)" },
          { opacity: 0.85, filter: "drop-shadow(0 0 12px #e9bb72)" },
          { opacity: 0.25, filter: "drop-shadow(0 0 0 #e9bb72)" },
        ],
        { duration: 1400, iterations: 1 },
      );
      if (released) record("exploration", { action: "part_returned", part: h.part });
    }
  }
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", end);
  host.addEventListener("pointercancel", end);
  host.addEventListener("lostpointercapture", end);
  const replay = () => {
    if (held || notified) return;
    host.classList.add("touched");
    void host.offsetWidth;
    host.classList.remove("touched");
  };
  host.addEventListener("replay-gesture", replay);
  const resize = new ResizeObserver(paint);
  resize.observe(host);
  paint();
  return () => {
    dead = true;
    held?.ghost.remove();
    held = null;
    resize.disconnect();
    host.classList.remove("workshop-play", "touched", "assembled");
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", end);
    host.removeEventListener("pointercancel", end);
    host.removeEventListener("lostpointercapture", end);
    host.removeEventListener("replay-gesture", replay);
  };
}
