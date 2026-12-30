import { fireflyCounts, words } from "./nursery-lines.js";

// One pond at a time. Reuse the drawing so even 100 fireflies stay light.
const insects = `<svg class="fly-def" aria-hidden="true">
  <defs>
    <g id="little-fly" stroke="#182f51" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-6-8Q-6-19-14-19M6-8Q6-19 14-19" fill="none"/>
      <path d="M0 6C-22 38-41-14-8-9L0-4C33-24 34 21 13 17Q5 15 0 6" fill="var(--wing)"/>
      <ellipse cy="7" rx="14" ry="15" fill="var(--tail)"/>
      <path d="M-11 2Q0 8 11 2" fill="none"/>
      <ellipse cy="-5" rx="14" ry="12" fill="var(--head)"/>
      <g opacity="var(--awake)">
        <path d="M-7-6v3M7-6v3" stroke-width="4"/>
        <path d="M-3-2Q0 1 3-2" fill="none" stroke-width="2"/>
      </g>
      <g opacity="var(--sleep)" fill="none" stroke-width="2.4">
        <path d="M-10-5q3 4 6 0M4-5q3 4 6 0"/>
        <circle cy="0" r="1.2"/>
      </g>
      <path d="M-7 11L-5 14" stroke="#fff" opacity=".85"/>
    </g>
  </defs></svg>`;

const sleepIcon = `<svg viewBox="0 0 52 52" aria-hidden="true">
  <path d="M35 4A22 22 0 1 0 48 31Q20 33 35 4Z" fill="#ffe782" stroke="#92502b" stroke-width="3"/>
  <path d="M9 25q3 5 6 0m4 4q3 5 6 0" fill="none" stroke="#724034" stroke-width="2.7" stroke-linecap="round"/>
  <path d="M41 6l3 7 6 2-6 3-3 7-3-7-6-3 6-2Z" fill="#ffe959"/>
</svg>`;

const fish = `<svg class="pond-fish" viewBox="-50 -35 100 70" aria-hidden="true">
  <path d="M-14 5Q-11-40 17-20L12-5M-20-2Q-45-28-43-12L-38 0Q-50 24-32 16L-17 5" fill="#ffae62" stroke="#a94843" stroke-width="3"/>
  <ellipse rx="30" ry="19" fill="#ff8d60" stroke="#973f41" stroke-width="3"/>
  <path d="M-15-15Q-26 1-13 16L-4 18Q-16 0-6-17Z" fill="#fff8ce"/>
  <circle cx="14" cy="-3" r="4" fill="#553b43"/>
  <path d="M17 6Q21 11 26 6" fill="none" stroke="#553b43" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;

const fly = (i) =>
  `<svg class="glow-bug" aria-hidden="true" viewBox="-30 -29 60 58" style="--lag:${i * 24}ms"><use href="#little-fly"/></svg>`;
const unit = (n, body) =>
  `<span data-flies="${n}" data-lit="false">${body}</span>`;
const row = (body) => `<span class="pond-row">${body}</span>`;

function flies(n) {
  if (n === 0) return `<span class="pond-ripple"></span>${fish}`;
  if (n < 10) {
    const rows = [
      [],
      [1],
      [2],
      [3],
      [2, 2],
      [3, 2],
      [3, 3],
      [2, 3, 2],
      [3, 2, 3],
      [3, 3, 3],
    ][n];
    return rows.map((size) => row(unit(1, fly(0)).repeat(size))).join("");
  }
  return Array.from({ length: Math.ceil(n / 10) }, (_, i) => {
    const count = Math.min(10, n - i * 10);
    const icons = Array.from({ length: count }, (_, j) => fly(j)).join("");
    return row(
      unit(count, icons + (count === 9 ? '<i class="missing-fly"></i>' : "")),
    );
  }).join("");
}

export function pondView(n, compare) {
  return `<div class="fly-panel">
    ${insects}
    <div class="pond-head">
      <output aria-live="polite">亮了 <b>0</b> 只</output>
      ${compare}
      ${n ? `<button data-grow="lull" aria-label="让萤火虫睡觉" disabled>${sleepIcon}</button>` : ""}
    </div>
    <button data-grow="pond" data-total="${n}" data-count="0" class="${n >= 20 ? "fly-rows" : "fly-small"}" aria-label="${n ? "摸摸萤火虫" : "划一划水面"}">${flies(n)}</button>
  </div>`;
}

// The pond is ephemeral. No growth, purchase or learning state is touched.
export function playPond(button, { effect, report, quiet }, rows = []) {
  const n = Number(button.dataset.total);
  const units = [...button.querySelectorAll("[data-flies]")];
  const count = button.parentElement.querySelector("output b");
  const lull = button.parentElement.querySelector("[data-grow=lull]");
  const lit = (u) => u.dataset.lit === "true";
  const litRows = () => units.map(lit);
  const sum = () =>
    units.reduce((v, u) => v + (lit(u) ? Number(u.dataset.flies) : 0), 0);
  function update() {
    const current = sum();
    button.dataset.count = String(current);
    count.textContent = String(current);
    if (lull) lull.disabled = !current;
    return current;
  }
  function announce() {
    const current = update();
    report(
      !n ? words.zero : fireflyCounts[current] || words.asleep,
      n > 0 && n === current,
    );
  }
  function ripple(x, y) {
    button.style.setProperty("--pond-x", x + "%");
    button.style.setProperty("--pond-y", y + "%");
    if (!button.classList.contains("splash")) {
      button.classList.remove("fish-visit");
      button.classList.add("splash");
      effect("water");
    }
  }
  function surface() {
    button.classList.remove("splash");
    void button.offsetWidth;
    button.classList.add("fish-visit");
  }
  function step() {
    quiet();
    if (!n) {
      ripple(24 + Math.random() * 52, 25 + Math.random() * 50);
      surface();
    } else {
      const unit = units.find((u) => !lit(u));
      if (unit) unit.dataset.lit = "true";
      effect("sparkle");
    }
    announce();
  }
  function reset() {
    quiet();
    for (const unit of units) {
      unit.classList.remove("kept-light");
      unit.dataset.lit = "false";
    }
    effect("return");
    announce();
  }
  function stroke(x, y) {
    quiet();
    const rect = button.getBoundingClientRect();
    const cells = units.map((u) => ({
      box: u.getBoundingClientRect(),
      el: u,
      was: lit(u),
    }));
    const prevStyle = button.getAttribute("style");
    let mode,
      lastX = x,
      lastY = y;
    function paint(px, py) {
      if (
        px < rect.left ||
        px > rect.right ||
        py < rect.top ||
        py > rect.bottom
      )
        return;
      if (!n) {
        const clamp = (v) => Math.max(13, Math.min(87, v * 100));
        ripple(
          clamp((px - rect.left) / rect.width),
          clamp((py - rect.top) / rect.height),
        );
        return;
      }
      const hit = cells.find(
        ({ box: b }) =>
          px >= b.left && px <= b.right && py >= b.top && py <= b.bottom,
      );
      if (!hit) return;
      mode ??= !hit.was;
      if (lit(hit.el) === mode) return;
      hit.el.classList.remove("kept-light");
      hit.el.dataset.lit = String(mode);
      update();
      effect(mode ? "sparkle" : "return");
    }
    function move(px, py) {
      // Interpolate fast swipes, including the final lift, in CSS pixels.
      const steps = Math.ceil(Math.hypot(px - lastX, py - lastY) / 6);
      for (let i = 1; i <= steps; i++)
        paint(
          lastX + ((px - lastX) * i) / steps,
          lastY + ((py - lastY) * i) / steps,
        );
      lastX = px;
      lastY = py;
    }
    function end(cancelled) {
      button.classList.remove("splash");
      if (cancelled) {
        for (const c of cells) c.el.dataset.lit = String(c.was);
        if (!n) button.setAttribute("style", prevStyle || "");
        update();
      } else if (!n || mode != null) {
        if (!n) surface();
        announce();
      }
    }
    paint(x, y);
    return { move, end };
  }
  if (rows.length === units.length) {
    units.forEach((u, i) => {
      u.classList.toggle("kept-light", rows[i]);
      u.dataset.lit = String(rows[i]);
    });
    update();
  }
  return { stroke, step, reset, litRows };
}
