import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";

export const fruitIcon = (kind) =>
  `<svg viewBox="0 0 90 90" aria-hidden="true">${kind === 0 ? '<path d="M18 28Q45 8 72 28Q78 48 45 80Q12 48 18 28" fill="#db797c" stroke="#b45e65" stroke-width="4"/><path d="M45 28L25 14L41 17L46 7L51 17L68 13Z" fill="#7da578"/><path d="M29 37L32 42M48 36L47 42M60 42L57 47M39 54L41 59M50 64L48 68" stroke="#ffddac" stroke-width="4" stroke-linecap="round"/>' : kind === 1 ? '<circle cx="45" cy="45" r="33" fill="#e8c56c" stroke="#c49e55" stroke-width="4"/><circle cx="45" cy="45" r="26" fill="#fff0b3"/><path d="M44 29L48 43L62 47L47 50L40 63L39 49L27 42L41 40Z" fill="#d4ae66"/>' : '<circle cx="45" cy="45" r="34" fill="#a8bf7c" stroke="#839765" stroke-width="4"/><circle cx="45" cy="45" r="15" fill="#edf0bc"/>' + Array.from({ length: 10 }, (_, i) => `<ellipse cx="45" cy="22" rx="2" ry="4" fill="#657955" transform="rotate(${i * 36} 45 45)"/>`).join("")}</svg>`;

export function mountKitchen(host, { state, save, record, line, ready }) {
  state.kitchen ??= { version: 1, phase: 0, strokes: [], cut: [], fruit: [] };
  const k = state.kitchen;
  const cutAnimations = new Map();
  host.classList.add("kitchen-play");
  host.innerHTML = `<canvas class="kitchen-canvas" aria-label="蛋糕制作台"></canvas><div class="kitchen-steps"><i data-step="0"><svg viewBox="0 0 70 70"><path d="M17 45L36 22Q49 17 53 29L35 53Z" fill="#d5e3da" stroke="#77948c" stroke-width="4"/><path d="M17 45L8 60" stroke="#d49e74" stroke-width="11"/></svg></i><i data-step="1">${fruitIcon(0)}</i><i data-step="2"><svg viewBox="0 0 70 70"><ellipse cx="35" cy="48" rx="27" ry="12" fill="#e6b77c"/><path d="M8 27H62V48H8Z" fill="#e6b77c"/><ellipse cx="35" cy="27" rx="27" ry="12" fill="#fff3dd"/><circle cx="35" cy="20" r="9" fill="#d77c7d"/></svg></i></div>
    <div class="ingredient-tray" hidden>${[0, 1, 2].map((i) => `<button data-fruit="${i}" aria-label="拖动${["草莓", "香蕉片", "猕猴桃片"][i]}到蛋糕">${fruitIcon(i)}</button>`).join("")}</div>
    <button class="kitchen-tool-next" hidden aria-label="继续制作">➜</button><div class="kitchen-guide" aria-hidden="true">☝</div>`;
  const canvas = host.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    next = host.querySelector(".kitchen-tool-next");
  let held = null,
    raf,
    dirty = true,
    dead = false,
    notified = false;
  const resize = new ResizeObserver(() => {
    const b = host.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = b.width * d;
    canvas.height = b.height * d;
    dirty = true;
  });
  resize.observe(host);
  const point = (e) => {
    const b = host.getBoundingClientRect();
    return {
      x: ((e.clientX - b.left) / b.width) * 1000,
      y: ((e.clientY - b.top) / b.height) * 600,
    };
  };
  const inside = (p) => ((p.x - 400) / 270) ** 2 + ((p.y - 290) / 137) ** 2 < 1;
  const creamKey = (p) => `${Math.round(p.x / 12)},${Math.round(p.y / 12)}`;
  const creamCells = new Set(k.strokes.map(creamKey));
  const samplePoints = [];
  for (let y = 170; y <= 410; y += 30)
    for (let x = 150; x <= 650; x += 30)
      if (inside({ x, y })) samplePoints.push({ x, y });
  function coverage() {
    return (
      samplePoints.filter((p) =>
        k.strokes.some((s) => (s.x - p.x) ** 2 + (s.y - p.y) ** 2 < 48 ** 2),
      ).length / samplePoints.length
    );
  }
  function update() {
    dirty = true;
    host.dataset.phase = String(k.phase);
    host
      .querySelectorAll("[data-step]")
      .forEach((e) =>
        e.classList.toggle("active", +e.dataset.step === k.phase),
      );
    host.querySelector(".ingredient-tray").hidden = k.phase !== 2;
    next.hidden = !(
      (k.phase === 0 && coverage() >= 0.65) ||
      (k.phase === 1 && k.cut.length === 3)
    );
    if (k.phase === 2 && k.fruit.length > 0 && !notified) {
      notified = true;
      ready();
    }
  }
  function instructions() {
    line(
      [
        "用手指在蛋糕上抹一抹，把香香的奶油铺开吧！",
        "在水果上划一下，切开草莓、香蕉和猕猴桃吧！",
        "把水果拖到蛋糕上，摆成你喜欢的样子吧！",
      ][k.phase],
    );
  }
  bindTap(next, () => {
    if (next.hidden || held) return;
    k.phase++;
    host.classList.remove("kitchen-touched");
    record("exploration", { action: "kitchen_phase", phase: k.phase });
    save();
    update();
    instructions();
  });
  function syncToppings() {
    state.toppings = k.fruit.map((p) => ({
      x: Math.round(((p.x - 130) / 540) * 100),
      y: Math.round(((p.y - 153) / 274) * 100),
      kind: p.kind,
      realFruit: true,
    }));
  }
  function down(e) {
    if (held || e.target.closest(".kitchen-tool-next,[data-kitchen-undo]"))
      return;
    const p = point(e),
      button = e.target.closest("[data-fruit]");
    const existing =
      k.phase === 2 && !button
        ? k.fruit.findLastIndex((f) => Math.hypot(f.x - p.x, f.y - p.y) < 45)
        : -1;
    if (k.phase === 2 && !button && existing < 0) return;
    if (k.phase === 2 && existing < 0 && k.fruit.length >= 18) return;
    e.preventDefault();
    host.setPointerCapture(e.pointerId);
    host.classList.add("kitchen-touched");
    held = {
      id: e.pointerId,
      start: p,
      last: p,
      existing,
      kind: button
        ? +button.dataset.fruit
        : existing >= 0
          ? k.fruit[existing].kind
          : null,
    };
    if (k.phase === 2) {
      host.classList.add("fruit-held");
      const ghost = document.createElement("div");
      ghost.className = "fruit-in-hand";
      ghost.innerHTML = fruitIcon(held.kind);
      document.body.append(ghost);
      held.ghost = ghost;
      sound.effect("pickup");
    }
    move(e);
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    const p = point(e);
    if (k.phase === 0) {
      if (inside(p)) {
        if (Math.hypot(p.x - held.last.x, p.y - held.last.y) > 3)
          sound.effect("rub");
        const steps = Math.max(
          1,
          Math.ceil(Math.hypot(p.x - held.last.x, p.y - held.last.y) / 15),
        );
        for (let j = 1; j <= Math.min(steps, 50); j++) {
          const q = {
            x: held.last.x + ((p.x - held.last.x) * j) / steps,
            y: held.last.y + ((p.y - held.last.y) * j) / steps,
          };
          if (inside(q) && !creamCells.has(creamKey(q))) {
            creamCells.add(creamKey(q));
            k.strokes.push({ x: Math.round(q.x), y: Math.round(q.y) });
          }
        }
        dirty = true;
      }
    } else if (k.phase === 1) {
      // A swipe, not a tap: segment-to-fruit distance also catches fast fingers.
      const dx = p.x - held.last.x,
        dy = p.y - held.last.y;
      if (Math.hypot(p.x - held.start.x, p.y - held.start.y) > 28) {
        [230, 500, 770].forEach((x, i) => {
          const t = Math.max(
            0,
            Math.min(
              1,
              ((x - held.last.x) * dx + (300 - held.last.y) * dy) /
                (dx * dx + dy * dy || 1),
            ),
          );
          if (
            !k.cut.includes(i) &&
            Math.hypot(held.last.x + t * dx - x, held.last.y + t * dy - 300) <
              75
          ) {
            k.cut.push(i);
            cutAnimations.set(i, performance.now());
            sound.effect("cut");
            record("exploration", { action: "slice_fruit", kind: i });
            dirty = true;
          }
        });
      }
    } else {
      dirty = true;
      if (Math.hypot(p.x - held.last.x, p.y - held.last.y) > 3)
        sound.effect("slide");
      held.ghost.style.left = e.clientX + "px";
      held.ghost.style.top = e.clientY - 28 + "px";
    }
    held.last = p;
  }
  function end(e) {
    if (held?.id !== e.pointerId) return;
    const p = point(e),
      h = held;
    held = null;
    h.ghost?.remove();
    host.classList.remove("fruit-held");
    if (k.phase === 2 && e.type === "pointerup" && inside(p)) {
      const placed = { x: p.x, y: p.y, kind: h.kind };
      if (h.existing >= 0) k.fruit[h.existing] = placed;
      else k.fruit.push(placed);
      syncToppings();
      sound.effect("place");
      record("exploration", {
        action: "place_fruit",
        kind: h.kind,
        x: Math.round(p.x),
        y: Math.round(p.y),
      });
    } else if (
      k.phase === 2 &&
      h.existing >= 0 &&
      e.type === "pointerup" &&
      ((b) =>
        e.clientX >= b.left &&
        e.clientX <= b.right &&
        e.clientY >= b.top &&
        e.clientY <= b.bottom)(
        host.querySelector(".ingredient-tray").getBoundingClientRect(),
      )
    ) {
      sound.effect("return");
      k.fruit.splice(h.existing, 1);
      syncToppings();
      record("exploration", { action: "return_fruit" });
    } else if (k.phase === 0)
      record("exploration", {
        action: "spread_cream",
        coverage: Math.round(coverage() * 100),
      });
    update();
    save();
  }
  function oval(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function rectangle(x, y, w, h, c, r = 0) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function fruit(x, y, kind, size = 1, half = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    if (kind === 0) {
      ctx.fillStyle = "#db797c";
      ctx.strokeStyle = "#b45e65";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-32, -22);
      ctx.bezierCurveTo(-54, -45, 54, -45, 32, -22);
      ctx.bezierCurveTo(51, -4, 10, 42, 0, 47);
      ctx.bezierCurveTo(-10, 42, -51, -4, -32, -22);
      ctx.fill();
      ctx.stroke();
      for (const [a, b] of [
        [-20, -12],
        [5, -17],
        [23, -5],
        [-10, 8],
        [11, 15],
        [0, 31],
      ])
        oval(a, b, 2.5, 4, "#ffe0ad");
      if (half) {
        ctx.fillStyle = "#f4b1a1";
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.quadraticCurveTo(35, -22, 0, 40);
        ctx.fill();
      } else {
        ctx.fillStyle = "#7d9f75";
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(-25, -45);
        ctx.lineTo(-5, -39);
        ctx.lineTo(0, -53);
        ctx.lineTo(9, -39);
        ctx.lineTo(27, -43);
        ctx.closePath();
        ctx.fill();
      }
    } else if (kind === 1) {
      oval(0, 0, 38, 38, "#d9b869");
      oval(0, 0, 31, 31, "#fff0b7");
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        oval(0, -12, 3, 6, "#c6a164");
        ctx.restore();
      }
    } else {
      oval(0, 0, 42, 42, "#9aaf6c");
      oval(0, 0, 34, 34, "#bdd08b");
      oval(0, 0, 14, 16, "#eff0c5");
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 5);
        oval(0, -24, 2, 4, "#637548");
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function draw() {
    if (dead) return;
    raf = requestAnimationFrame(draw);
    if (!dirty) return;
    dirty = false;
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 600, 0, 0);
    rectangle(0, 0, 1000, 600, "#e1ead9");
    rectangle(0, 120, 1000, 480, "#e8cfae");
    for (let i = 0; i < 6; i++) rectangle(0, 160 + i * 85, 1000, 2, "#dec19b");
    if (k.phase === 1) {
      rectangle(95, 177, 810, 280, "#c69a70", 35);
      rectangle(95, 165, 810, 280, "#f4d8aa", 35);
      rectangle(110, 180, 780, 250, "#efd0a0", 25);
      [230, 500, 770].forEach((x, i) => {
        if (k.cut.includes(i)) {
          const t = Math.min(
            1,
            (performance.now() - (cutAnimations.get(i) ?? -1000)) / 350,
          );
          const ease = 1 - (1 - t) ** 3;
          fruit(x - 43 * ease, 300 + 10 * ease, i, 1.25, true);
          fruit(x + 43 * ease, 300 - 15 * ease, i, 1.25, true);
          if (t < 1) {
            dirty = true;
            for (let j = 0; j < 6; j++) {
              const angle = (j * Math.PI) / 3;
              oval(
                x + Math.cos(angle) * (35 + 70 * t),
                300 + Math.sin(angle) * (35 + 70 * t),
                5 * (1 - t),
                7 * (1 - t),
                ["#e69b96", "#ebc981", "#bdd08b"][i],
              );
            }
          }
        } else fruit(x, 300, i, 1.85);
      });
      if (held) {
        ctx.strokeStyle = "#fff9e0";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(held.start.x, held.start.y);
        ctx.lineTo(held.last.x, held.last.y);
        ctx.stroke();
      }
    } else {
      oval(400, 438, 310, 59, "#c9ac8e");
      oval(400, 416, 310, 59, "#edf0df");
      oval(400, 405, 295, 53, "#d8dfcd");
      rectangle(130, 290, 540, 100, "#dba771");
      oval(400, 390, 270, 100, "#dba771");
      rectangle(130, 337, 540, 22, "#f8e8cd");
      oval(400, 357, 267, 97, "#f8e8cd");
      rectangle(130, 300, 540, 38, "#e3b47d");
      oval(400, 330, 270, 100, "#e3b47d");
      oval(400, 290, 270, 137, "#efcb93");
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(400, 290, 270, 137, 0, 0, Math.PI * 2);
      ctx.clip();
      if (k.phase === 2) rectangle(120, 145, 560, 290, "#fff2df");
      else
        for (const p of k.strokes) {
          oval(p.x, p.y, 47, 40, "#fff2df");
        }
      if (k.phase === 0 && k.strokes.length) {
        ctx.strokeStyle = "#f0e0c6";
        ctx.lineWidth = 3;
        for (let i = 0; i < k.strokes.length; i += 7) {
          const p = k.strokes[i];
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 28, 15, -0.3, 0, 2);
          ctx.stroke();
        }
      }
      ctx.restore();
      k.fruit.forEach((p, i) => {
        if (held?.existing !== i) fruit(p.x, p.y, p.kind, 0.68, true);
      });
      if (k.phase === 0) {
        oval(833, 333, 93, 60, "#aec4be");
        oval(833, 315, 93, 49, "#6e9790");
        oval(833, 310, 82, 39, "#fff2df");
        ctx.save();
        ctx.translate(830, 295);
        ctx.rotate(0.4);
        rectangle(-12, -130, 24, 92, "#bb8c68", 10);
        rectangle(-27, -58, 54, 75, "#dce5da", 15);
        ctx.restore();
      }
    }
  }
  for (const [type, fn] of [
    ["pointerdown", down],
    ["pointermove", move],
    ["pointerup", end],
    ["pointercancel", end],
  ])
    host.addEventListener(type, fn);
  update();
  instructions();
  draw();
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    resize.disconnect();
    held?.ghost?.remove();
    host.classList.remove("kitchen-play", "kitchen-touched");
    delete host.dataset.phase;
    for (const [type, fn] of [
      ["pointerdown", down],
      ["pointermove", move],
      ["pointerup", end],
      ["pointercancel", end],
    ])
      host.removeEventListener(type, fn);
  };
}
