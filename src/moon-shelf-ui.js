import { outings } from "./play-icons.js";
import { box, dot, line, oval } from "./moon-art.js";
import { star } from "./moon-winter-art.js";
import { shelfArt } from "./moon-shelf.js";
import { pageSize } from "./moon-pages.js";
import { bindTap, suppressNextClick } from "./direct-drag.js";

const paw =
  '<svg viewBox="-32 -32 64 64" aria-hidden="true">' +
  line(
    "M-21 8Q-13-6-4-4Q7-9 20 8C31 25 16 28 5 24Q0 22-7 25C-22 30-30 19-21 8",
    "#fc9984",
    "#985477",
    3,
  ) +
  oval(-21, -9, 7, 9, "#ffb88a", "#985477", 3) +
  oval(0, -18, 8, 10, "#ffb88a", "#985477", 3) +
  oval(21, -9, 7, 9, "#ffb88a", "#985477", 3) +
  "</svg>";
const newStar =
  '<svg viewBox="-38 -38 76 76" aria-hidden="true">' + star(0, 0) + "</svg>";
const chevron = (prev) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true">${line(prev ? "M39 12L19 32 39 52" : "M25 12L45 32 25 52", "none", "#624b76", 11)}</svg>`;
const navButton = (key, title, image, count, current) =>
  `<button data-book="${key}" aria-pressed="${current}" ${count ? "" : "disabled"}>${image}${title}<b>${count}</b></button>`;

export function shelfView(page, toys, home, hear) {
  const { fresh, played, keys, archive, index, count, recent } = page;
  const lastToy = recent && toys[recent]
    ? `<span class="recent-toy">${shelfArt(recent, toys[recent].icon)}${paw}</span>` : paw;
  // All played groups belong to the same final paw tab.
  const newPages = Math.ceil(fresh / pageSize);
  const playedGroups = Math.ceil(played / pageSize);
  const totalPages = newPages + Number(played > 0);
  // Once the paw tab spans multiple screens, count its groups separately so
  // the numbers always match the corresponding row of star or paw buttons.
  const label =
    playedGroups <= 1
      ? `${archive ? totalPages : index + 1} / ${totalPages}`
      : archive
        ? `${fresh ? "末页" : "玩过了"} · ${index + 1} / ${count} 组`
        : `新玩具 · ${index + 1} / ${newPages} 页`;
  const card = (key) => {
    const t = toys[key];
    const style = t.colors
      ? `style="--air:${t.colors[0]};--base:${t.colors[1]}"`
      : "";
    return `<button data-toy-action="${key}" aria-label="${t.name}" ${style}>${shelfArt(key, t.icon)}${archive ? '<span class="toy-footprint">' + paw + "</span>" : ""}</button>`;
  };
  const tab = (n, replay) => {
    const current = replay === archive && n === index;
    const mark = replay
      ? paw
      : `<svg viewBox="0 0 44 44" aria-hidden="true">${current ? star(22, 22, 0.53) : archive ? star(22, 22, 0.44, "#ffe393") : dot(22, 22, 8, "#aaa0ca", "#e4d7fc")}</svg>`;
    const name = replay ? `玩过了，末页第${n + 1}组` : `新玩具，第${n + 1}页`;
    return `<button data-sheet="${n}" data-group="${replay ? "played" : "fresh"}" aria-label="${name}" ${current ? 'aria-current="page"' : ""}>${mark}</button>`;
  };
  return `<header>${home}<div class="toy-heading">${box}<h1>月亮玩具箱</h1></div>
    <button data-act="pet-walk">${outings.walk}散步</button><button data-act="pet-bubbles">${outings.bubbles}泡泡</button>
    <nav class="toy-books" aria-label="选择玩具架">
      ${navButton("fresh", "新玩具", newStar, fresh, !archive)}
      ${navButton("played", "玩过了", lastToy, played, archive)}
    </nav>${hear}</header>
    <div class="toy-shelf" data-archive="${archive}" data-index="${index}" data-count="${keys.length}">${keys.map(card).join("")}</div>
    <footer class="toy-pager">
      <button data-page="previous" aria-label="上一页" ${page.previous ? "" : "disabled"}>${chevron(true)}</button>
      <div class="toy-tabs">${Array.from({ length: newPages }, (_, i) => tab(i, false)).join("")}
        ${Array.from({ length: playedGroups }, (_, i) => tab(i, true)).join("")}
      </div>
      <span aria-live="polite">${label}</span>
      <button data-page="next" aria-label="${page.next?.archive && !archive ? "下一页，玩过的玩具" : "下一页"}" ${page.next ? "" : "disabled"}>${chevron(false)}</button>
    </footer>`;
}

// A single owner distinguishes a swipe from a card tap. Measure the furthest
// excursion, not just release displacement (out-and-back isn't a tap).
export function connectShelf(shell, page, go, select) {
  const grid = shell.querySelector(".toy-shelf");
  let drag;
  for (const b of shell.querySelectorAll(
    "[data-page],[data-book],[data-sheet]",
  )) {
    bindTap(
      b,
      () => {
        if (drag || b.disabled) return;
        const { page: step, book, sheet } = b.dataset;
        if (step) go(page[step]);
        else if (book) go({ archive: book === "played", index: 0 });
        else
          go({ archive: b.dataset.group === "played", index: Number(sheet) });
      },
      { requireInside: true },
    );
  }
  const under = (e) =>
    document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-toy-action]");
  grid.onpointerdown = (e) => {
    if (!e.isPrimary || drag || e.button !== 0 || document.hidden) return;
    e.preventDefault();
    grid.setPointerCapture(e.pointerId);
    const hit = under(e);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      farthest: 0,
      card: grid.contains(hit) ? hit : null,
    };
    drag.card?.classList.add("toy-pressed");
  };
  grid.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.farthest = Math.max(drag.farthest, Math.hypot(dx, dy));
    if (drag.farthest > 18) drag.card?.classList.remove("toy-pressed");
    if (drag.farthest > 22 && Math.abs(dx) > Math.abs(dy)) {
      const allowed = dx > 0 ? page.previous : page.next;
      grid.style.transform =
        "translateX(" +
        Math.max(
          -32,
          Math.min(32, dx * (allowed?.index != null ? 0.19 : 0.05)),
        ) +
        "px)";
    }
  };
  function reset() {
    const active = drag;
    if (!active) return;
    drag = null;
    active.card?.classList.remove("toy-pressed");
    grid.style.transform = "";
    if (grid.hasPointerCapture(active.id))
      grid.releasePointerCapture(active.id);
  }
  grid.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    const { x, y, card, farthest } = drag;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    reset();
    suppressNextClick();
    if (Math.abs(dx) >= 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? page.next : page.previous);
    } else if (
      card &&
      farthest <= 18 &&
      Math.hypot(dx, dy) <= 18 &&
      under(e) === card
    ) {
      select(card.dataset.toyAction);
    }
  };
  grid.onlostpointercapture = grid.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) reset();
  };
  grid.onclick = (e) => {
    const hit = e.target.closest("[data-toy-action]");
    if (hit && e.detail === 0 && !drag) select(hit.dataset.toyAction);
  };
  return reset;
}
