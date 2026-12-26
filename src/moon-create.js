import { valley, fitValley } from "./town-scenery.js";
import { driveIcon } from "./town-drive-art.js";
import { mountDrive } from "./town-drive.js";
import { holdButton } from "./moon-hold.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { actionArt } from "./interaction-art.js";
import { rabbit } from "./art.js";
import {
  widths,
  columns,
  rows,
  follow,
  workView,
  brush,
  place,
  settle,
  ink,
  book,
} from "./moon-create-model.js";

const colors = [
  "#ff8276",
  "#63bfe9",
  "#ffcc5d",
  "#71d4b1",
  "#ffdca4",
  "#e46068",
  "#a397ed",
];
const names = ["红积木", "蓝积木", "双格积木", "桥板", "窗户", "屋顶", "花砖"];
function brick(k) {
  const w = widths[k] * 90;
  const detail = [
    '<circle cx="45" cy="45" r="18" fill="#ed6a60" stroke="#ffdba9" stroke-width="6"/><path d="M39 39q6-7 13-2" fill="none" stroke="#ffad88"/>',
    '<path d="M45 23L67 45L45 67L23 45Z" fill="#4997d5" stroke="#d5f8ff" stroke-width="6"/><path d="M46 34l-9 11" stroke="#94dafa"/>',
    '<path d="M30 48H150" stroke="#e8953d" stroke-width="22"/><path d="M30 45H150" stroke="#ffeda0" stroke-width="13"/><circle cx="45" cy="45" r="15" fill="#ffa650" stroke="#fff0b9"/><circle cx="135" cy="45" r="15" fill="#ffa650" stroke="#fff0b9"/>',
    '<rect x="14" y="22" width="242" height="47" rx="9" fill="#3fa18b" stroke="#288875"/><path d="M24 60L60 31L96 60L133 31L170 60L208 31L246 60" fill="none" stroke="#aaf6c2" stroke-width="11"/><path d="M27 31H244M27 60H244" stroke="#c2f6c3" stroke-width="5"/>',
    '<rect x="16" y="17" width="58" height="54" rx="7" fill="#8dd5ed"/><path d="M21 37L38 21M53 64L70 49" stroke="white" opacity=".72" stroke-width="6"/><path d="M45 17V71M16 44H74"/><path d="M12 72H78" stroke="#9d5f49" stroke-width="7"/>',
    "",
    '<path fill="#fff3c0" d="M45 29C19 2 6 40 27 44C4 68 40 83 45 61C61 86 86 58 63 44C88 22 54 6 45 29Z"/><circle cx="45" cy="44" r="10" fill="#ffc957"/>',
  ][k];
  const roof =
    '<path d="M3 87L81 4Q90 -2 99 4L177 87Z"/><path fill="#ce4f5e" stroke="none" d="M21 81L90 14L158 81Z"/><path d="M20 75L86 9M104 24L143 67" stroke="#ffb291" stroke-width="7"/><path d="M40 79L90 32L139 79Z" fill="#ffe5aa"/><circle cx="90" cy="61" r="10" fill="#7ac9da"/>';
  const studs = Array.from(
    { length: widths[k] },
    (_, i) =>
      `<rect x="${24 + i * 90}" y="-10" width="42" height="20" rx="6"/><path d="M${30 + i * 90} -5h24" stroke="#fff8" stroke-width="3"/>`,
  ).join("");
  return `<g stroke="#684762" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="${colors[k]}">${
    k === 5
      ? roof
      : studs +
        `<rect x="2" y="2" width="${w - 4}" height="86" rx="10"/><path d="M9 61V15Q9 10 16 10H${w - 12}" fill="none" stroke="#fff9d682" stroke-width="7"/><path stroke="#532948" opacity=".22" stroke-width="9" fill="none" d="M10 79H${w - 15}q6 0 6-7V22"/>` +
        detail
  }</g>`;
}
const tile = (k) =>
  `<svg viewBox="-3 -14 ${widths[k] * 90 + 6} 108">${brick(k)}</svg>`;
export const workIcons = {
  build: `<svg viewBox="0 -10 180 190">${brick(0)}<g transform="translate(0 90)">${brick(2)}</g></svg>`,
  draw: '<svg viewBox="0 0 50 50"><path fill="#ffd577" stroke="#825071" stroke-width="3" d="M4 45L8 29L33 4Q38 1 46 14L20 41Z"/><path fill="#ef748e" d="M8 29L33 4L45 15L20 41Z"/><path fill="#593e62" d="M4 45L6 37L12 43Z"/></svg>',
};
const wings = `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#684576" stroke-linecap="round" stroke-width="2.7">
${[1, -1]
  .map(
    (d) => `<g transform="translate(32 32) scale(${d} 1)">
<path d="M0 0 Q4 -18 11 -19" fill="none"/>
<path d="M0 -2 C10 -29 34 -32 26 -9 Q23 2 9 4 C35 5 21 30 9 21 Q1 15 0 -2" fill="#c9acff"/>
<path d="M5 -2 Q18 -23 22 -17 Q25 -8 5 -2" fill="#91e7ec" stroke="none"/>
<circle cx="13" cy="12" r="5.5" stroke="none" fill="#fff2ba"/><circle cx="11" cy="-19" r="2" fill="#ffb7ca"/></g>`,
  )
  .join("")}
<rect x="29" y="24" width="6" height="22" rx="3" fill="#ffafaa"/></svg>`;
const tips = [
  "把积木拖到草地上，搭座小房子吧。",
  "拖回下面，就能拿走积木。",
  "挑个颜色，画一画吧。点蝴蝶，两边一起画。",
];
const button = (id, title, html) =>
  `<button data-tool="${id}" aria-label="${title}">${html}</button>`;
export function workshopView(mode) {
  const draw = mode === "draw";
  return `<section class="atelier ${mode}"><header><button data-act="home" aria-label="回家">${actionArt("home")}</button><h1>${draw ? "月光画室" : "积木小镇"}</h1>
 ${draw ? [0, 1, 2].map((i) => button("page" + i, "画纸" + (i + 1), '<canvas width="108" height="54"></canvas>')).join("") : button("drive", "开小车试一试", driveIcon()) + button("overview", "看全貌", "⛶") + button("left", "往左看", "←") + button("right", "往右看", "→") + button("up", "往上看", "↑") + button("down", "往下看", "↓")}
 ${button("undo", "撤销", "↶")}${button("help", "再听再看", actionArt("listen"))}${button("clear", "按住清空，可撤销", "🧹")}</header>
 <main>${draw ? '<canvas width="3240" height="1620"></canvas>' : `<svg viewBox="0 -20 1080 590">${valley()}<g data-town></g></svg>`}
 <i class="demo">☝</i></main>
 <footer>${draw ? ink.map((c, i) => button(i, ["深紫", "红", "橙", "黄", "绿", "蓝", "紫"][i] + "色蜡笔", `<i style="background:${c}"></i>`)).join("") + button("size", "粗细", "●") + button("star", "星星印章", "★") + button("mirror", "蝴蝶对称画", wings) + button("erase", "橡皮擦", '<svg viewBox="0 0 64 64"><g transform="rotate(-45 32 32)" stroke="#775577" stroke-width="4"><rect x="6" y="17" width="52" height="30" rx="6" fill="#fd9cad"/><path fill="#9bd5ec" d="M30 17H52Q58 17 58 23V41Q58 47 52 47H30Z"/></g></svg>') : names.map((n, i) => button(i, n, tile(i))).join("")}</footer>
 <aside>${rabbit()}<span></span></aside></section>`;
}

function stroke(ctx, s, start = 0) {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = s.erase ? "#fffdf5" : ink[s.c];
  ctx.lineWidth = s.w;
  ctx.lineJoin = ctx.lineCap = "round";
  const p = s.p;
  for (let side = 0; side <= (s.mirror ? 1 : 0); side++) {
    if (side) {
      ctx.translate(1080, 0);
      ctx.scale(-1, 1);
    }
    if (s.star) {
      for (let i = start; i < p.length; i += 2) {
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5,
            r = (j % 2 ? 0.49 : 1) * (20 + s.w * 0.6);
          ctx.lineTo(p[i] + Math.sin(a) * r, p[i + 1] - Math.cos(a) * r);
        }
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      const i = Math.max(0, start - 2);
      ctx.moveTo(p[i], p[i + 1]);
      ctx.lineTo(p[i] + 0.01, p[i + 1]);
      for (let j = i + 2; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}
export function mountWorkshop(root, mode, state, { save, home }) {
  const draw = mode === "draw",
    shell = root.querySelector(".atelier"),
    main = shell.querySelector("main"),
    surface = main.firstElementChild;
  const unfit = draw ? null : fitValley(surface);
  const town = surface.querySelector("[data-town]"),
    ctx = draw && surface.getContext("2d");
  const pages = book(state.pet.sketches),
    history = [[], [], []];
  let page = [0, 1, 2].includes(state.pet.paper) ? state.pet.paper : 0;
  let pieces = settle(Array.isArray(state.pet.town) ? state.pet.town : []);
  let view = workView(pieces, state.pet.townView),
    overview = false,
    closeDrive = null;
  function frame() {
    let l = view.left,
      r = l + columns,
      h = view.bottom + rows;
    if (overview) {
      for (const p of pieces) {
        l = Math.min(l, p.x - 1);
        r = Math.max(r, p.x + widths[p.kind] + 1);
        h = Math.max(h, p.y + 2);
      }
    }
    surface.setAttribute(
      "viewBox",
      overview
        ? `${(l - view.left) * step} ${540 + (view.bottom - h) * step - 20} ${(r - l) * step} ${h * step + 50}`
        : "0 -20 1080 590",
    );
    surface.setAttribute(
      "preserveAspectRatio",
      overview ? "xMidYMid meet" : "none",
    );
    shell.classList.toggle("overview", overview);
    tool("overview").setAttribute("aria-pressed", String(overview));
    tool("overview").textContent = overview ? "↩" : "⛶";
    tool("overview").disabled = !pieces.length;
  }
  const step = 1080 / columns;
  function navigation() {
    let low = -3,
      high = -3,
      top = 0;
    for (const p of pieces) {
      low = Math.min(low, p.x - 2);
      high = Math.max(high, p.x + widths[p.kind] + 2 - columns);
      top = Math.max(top, p.y + 2 - rows);
    }
    const { left, bottom } = view;
    return {
      left: { left: Math.max(low, left - 9), bottom },
      right: { left: Math.min(high, left + 9), bottom },
      up: { left, bottom: Math.min(top, bottom + 6) },
      down: { left, bottom: Math.max(0, bottom - 6) },
    };
  }
  const pen = brush(state.pet.brush);
  let choice = draw ? pen.color : 0,
    mirror = draw && pen.mirror,
    star = draw && pen.stamp,
    erase = false,
    w = pen.size,
    held,
    timer;
  const tool = (id) => shell.querySelector(`[data-tool="${id}"]`);
  const message = shell.querySelector("aside span");
  function teach(speak = false) {
    clearTimeout(timer);
    shell.classList.add("show-hand");
    const words = draw
      ? tips[2]
      : pieces.length
        ? "按住积木，拖到想放的地方。"
        : tips[0];
    if (overview) return;
    if (!draw) {
      const start = (
        town.lastElementChild || tool(choice)
      ).getBoundingClientRect();
      const rect = main.getBoundingClientRect();
      main.style.setProperty(
        "--start-x",
        start.left + start.width / 2 - rect.left - 18 + "px",
      );
      main.style.setProperty(
        "--start-y",
        start.top + start.height / 2 - rect.top - 15 + "px",
      );
    }
    message.textContent = words;
    if (speak) sound.say(words);
  }
  function pause() {
    sound.stopSpeech();
    shell.classList.remove("show-hand");
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!held) teach();
    }, 7500);
  }
  function render(list = pieces, preview = false, painted = false) {
    if (draw) {
      ctx.setTransform(3, 0, 0, 3, 0, 0);
      if (!painted) {
        ctx.clearRect(0, 0, 1080, 540);
        for (const s of pages[page]) stroke(ctx, s);
      }
      const thumb = tool("page" + page).firstChild.getContext("2d");
      thumb.clearRect(0, 0, 108, 54);
      thumb.drawImage(surface, 0, 0, 108, 54);
    } else {
      surface.querySelector("[data-ground]").style.display =
        overview || view.bottom ? "none" : "";
      town.setAttribute(
        "transform",
        `translate(${-view.left * step} ${540 + view.bottom * step}) scale(${step / 90})`,
      );
      town.innerHTML = list
        .map(({ x, y, kind }, i) =>
          !overview &&
          (y < view.bottom - 1 ||
            y >= view.bottom + rows ||
            x + widths[kind] <= view.left ||
            x >= view.left + columns)
            ? ""
            : `<g data-piece="${i}" opacity="${preview && i === list.length - 1 ? 0.62 : 1}" transform="translate(${x * 90} ${-90 - y * 90})">${brick(kind)}</g>`,
        )
        .join("");
    }
  }
  function toolbar() {
    for (const b of shell.querySelectorAll("[data-tool]")) {
      const id = b.dataset.tool;
      b.setAttribute(
        "aria-pressed",
        String(
          (id === String(choice) && !erase) ||
            id === "page" + page ||
            { mirror, star, erase }[id] === true,
        ),
      );
    }
    if (draw) {
      tool("size").style.fontSize = w === 8 ? "18px" : "32px";
      main.classList.toggle("mirror", mirror);
    } else
      for (const [id, v] of Object.entries(navigation()))
        tool(id).disabled = v.left === view.left && v.bottom === view.bottom;
    if (!draw) frame();
    tool("clear").disabled = !(draw ? pages[page].length : pieces.length);
    tool("undo").disabled = !(
      history[page].length ||
      (draw && pages[page].length)
    );
  }
  function saveView() {
    if (draw) state.pet.brush = { color: choice, size: w, mirror, stamp: star };
    else state.pet.townView = { ...view };
    void save();
  }
  function commit(painted = false) {
    if (draw) {
      state.pet.sketches = pages;
      state.pet.paper = page;
    } else state.pet.town = pieces;
    toolbar();
    render(pieces, false, painted);
    saveView();
  }
  function replace(next) {
    const h = history[page];
    h.push(draw ? pages[page] : { pieces, view });
    if (h.length > 40) h.shift();
    if (draw) pages[page] = next;
    else {
      pieces = next;
      view = follow(pieces, view.left, view.bottom);
    }
  }
  function startDrive() {
    clearTimeout(timer);
    abortClear();
    shell.classList.remove("show-hand");
    let edits = 0;
    // Driving changes the car, never the model. A deliberate brick move
    // shares the builder's undo stack and is the only edit from the road.
    closeDrive = mountDrive(shell, {
      pieces: () => pieces,
      view,
      brick,
      home,
      remembered: state.pet.townDrive,
      commit(next) {
        const camera = view;
        replace(next);
        edits++;
        view = camera;
        state.pet.town = pieces;
      },
      canUndo: () => edits > 0 && history[page].length > 0,
      undo() {
        if (!edits || !history[page].length) return;
        ({ pieces, view } = history[page].pop());
        state.pet.town = pieces;
        edits--;
      },
      save(car) {
        state.pet.townDrive = car;
        saveView();
      },
      back() {
        closeDrive = null;
        delete state.pet.townDrive;
        view = workView(pieces, view);
        toolbar();
        render();
        saveView();
        teach();
      },
    });
  }
  function act(id) {
    if (held || closeDrive) return;
    sound.unlock();
    pause();
    if (id === "overview") {
      overview = !overview;
      toolbar();
      render();
      message.textContent = overview ? "点一点，回到想搭的地方。" : tips[0];
      return;
    }
    if (overview) {
      overview = false;
      render();
      toolbar();
    }
    if (!draw && id === "drive") return startDrive();
    if (id === "help") {
      toolbar();
      render();
      return teach(true);
    }
    if (!draw && ["left", "right", "up", "down"].includes(id)) {
      view = navigation()[id];
      saveView();
      render();
      toolbar();
      return;
    }
    if (id === "undo") {
      const prev = history[page].pop();
      if (draw) pages[page] = prev ?? pages[page].slice(0, -1);
      else if (prev) ({ pieces, view } = prev);
      commit();
    } else if (id === "clear") {
      if (draw ? pages[page].length : pieces.length) {
        replace([]);
        commit();
      }
    } else if (id.startsWith("page")) {
      page = Number(id.at(-1));
      commit();
    } else if (id === "size") {
      w = w === 8 ? 19 : 8;
      erase = false;
      star = false;
    } else if (id === "star") {
      star = !star;
      erase = false;
    } else if (id === "mirror") mirror = !mirror;
    else if (id === "erase") {
      erase = !erase;
      star = false;
    } else {
      choice = Number(id);
      erase = false;
      if (!draw) teach();
    }
    toolbar();
    if (draw) saveView();
  }
  const abortClear = holdButton(
    tool("clear"),
    () => {
      act("clear");
      sound.effect("place");
    },
    () => {
      message.textContent = "按住扫帚，等颜色填满，就能重新开始。";
    },
    () => !held && !shell.closest("[inert]"),
  );
  for (const b of shell.querySelectorAll("[data-tool]")) {
    if (b.dataset.tool === "clear") continue;
    if (draw || isNaN(+b.dataset.tool))
      bindTap(b, () => act(b.dataset.tool), { requireInside: true });
    else
      b.onclick = (e) => {
        if (!e.detail) act(b.dataset.tool);
      };
  }
  function position(e) {
    const r = surface.getBoundingClientRect();
    if (draw)
      return [
        ((e.clientX - r.left) * 1080) / r.width,
        ((e.clientY - r.top) * 540) / r.height,
      ];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      surface.getScreenCTM().inverse(),
    );
    return [p.x, p.y];
  }
  function move(e) {
    if (!held || held.id !== e.pointerId || overview) return;
    const [x, y] = position(e);
    if (draw) {
      const s = held.s,
        p = s.p,
        i = p.length;
      const a = Math.max(0, Math.min(1080, Math.round(x))),
        b = Math.max(0, Math.min(540, Math.round(y)));
      if (i && Math.hypot(a - p[i - 2], b - p[i - 1]) < (star ? 46 : 2)) return;
      p.push(a, b);
      stroke(ctx, s, i);
    } else {
      held.moved ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) > 14;
      if (!held.moved) return;
      held.remove =
        held.index >= 0 &&
        e.clientY >= shell.querySelector("footer").getBoundingClientRect().top;
      held.next = held.remove
        ? settle(pieces.filter((_, i) => i !== held.index))
        : x >= -22 && x <= 1102 && y >= -25 && y <= 570
          ? place(
              pieces,
              held.kind,
              view.left + x / step - held.offset,
              held.index,
            )
          : null;
      if (
        held.index >= 0 &&
        !held.remove &&
        Math.floor(
          view.left + x / step - held.offset - widths[held.kind] / 2 + 0.5,
        ) === pieces[held.index].x
      )
        held.next = null;
      render(held.next || pieces, !!held.next && !held.remove);
      message.textContent = held.remove
        ? "松手拿走，还能撤销。"
        : held.next
          ? "松手放在这里。"
          : "换个地方试试吧。";
    }
  }
  function down(e) {
    if (held || !e.isPrimary || e.button !== 0) return;
    const b = e.target.closest("footer button");
    if (overview && b) return;
    if (!surface.contains(e.target) && !(b && !draw)) return;
    e.preventDefault();
    sound.unlock();
    pause();
    const [x, y] = position(e);
    const index = Number(e.target.closest("[data-piece]")?.dataset.piece ?? -1);
    const kind = b ? +b.dataset.tool : (pieces[index]?.kind ?? choice);
    held = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      kind,
      index,
      source: !!b,
      offset:
        index < 0
          ? 0
          : view.left + x / step - pieces[index].x - widths[kind] / 2,
      s: { c: choice, w: erase ? 48 : w, mirror, star, erase, p: [] },
    };
    shell.setPointerCapture(e.pointerId);
    if (!draw) sound.effect("pickup");
    move(e);
  }
  function up(e) {
    if (!held || held.id !== e.pointerId) return;
    move(e);
    const h = held;
    held = null;
    pause();
    if (overview) {
      const [x, y] = position(e);
      const col = view.left + x / step,
        row = view.bottom + (540 - y) / step;
      const distance = (p) =>
        Math.hypot(col - p.x - widths[p.kind] / 2, row - p.y - 0.5);
      const focus = pieces.reduce((a, b) =>
        distance(a) < distance(b) ? a : b,
      );
      view = {
        left: focus.x - Math.floor(columns / 2),
        bottom: Math.max(0, focus.y - Math.floor(rows / 2)),
      };
      overview = false;
      saveView();
      toolbar();
      render();
      message.textContent = tips[0];
      return;
    }
    if (draw) replace([...pages[page], h.s]);
    else if (h.source && !h.moved) return act(String(h.kind));
    else {
      if (!h.moved) {
        const [x, y] = position(e);
        if (x >= 0 && x <= 1080 && y >= -20 && y <= 570)
          h.next = place(pieces, choice, view.left + x / step);
      }
      if (!h.next) {
        render();
        return;
      }
      replace(h.next);
    }
    if (!draw) message.textContent = tips[pieces.length ? 1 : 0];
    sound.effect(draw ? "slide" : "place");
    commit(draw);
    if (!draw && h.next?.length && !h.remove)
      town.lastElementChild?.classList.add("brick-landed");
  }
  function cancel(e) {
    if (document.hidden) abortClear();
    if (!held || (e?.pointerId != null && held.id !== e.pointerId)) return;
    held = null;
    render();
    teach();
  }
  shell.onpointerdown = down;
  shell.onpointermove = move;
  shell.onpointerup = up;
  shell.onpointercancel = shell.onlostpointercapture = cancel;
  document.addEventListener("visibilitychange", cancel);
  if (draw)
    for (const i of [0, 1, 2]) {
      const current = page;
      page = i;
      render();
      page = current;
    }
  render();
  toolbar();
  if (!draw && pieces.length && Number.isSafeInteger(state.pet.townDrive?.lane))
    startDrive();
  else teach(true);
  return () => {
    closeDrive?.();
    unfit?.();
    clearTimeout(timer);
    abortClear();
    document.removeEventListener("visibilitychange", cancel);
  };
}
