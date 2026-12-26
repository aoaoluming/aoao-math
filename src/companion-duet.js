import { companionLines } from "./companion-lines.js";
import { companionRoom, rabbitAt, react } from "./companion-room.js";
import { mountLessons } from "./moon-lessons.js";
import * as sound from "./audio.js";
import { familyLines } from "./family-games-model.js";
import { lines as toyLines } from "./moon-fair/lines.js";
import { bindTap } from "./direct-drag.js";
import {
  createDuet,
  crossedDrums,
  drums,
  listenDelay,
  rowSize,
} from "./duet-model.js";

const motifs = [
  '<path d="M32 55C24 47 5 36 5 21C5 6 23 4 32 17C41 4 59 6 59 21C59 36 40 48 32 55Z"/>',
  '<circle cx="32" cy="32" r="15"/><path d="M32 5v5m0 44v5M5 32h5m44 0h5M13 13l4 4m30 30 4 4M13 51l4-4m30-30 4-4" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  '<path d="M10 44C2 23 22 9 56 6C57 34 44 55 20 50L42 23L14 47L8 56Q4 59 3 54Z"/>',
  '<path d="M32 3C25 15 11 27 11 39A21 21 0 1 0 53 39C53 27 39 15 32 3Z"/><ellipse cx="24" cy="34" rx="4" ry="6" fill="var(--drum)"/>',
  '<path d="M16 49A13 13 0 0 1 14 23A17 17 0 0 1 47 22A14 14 0 1 1 49 49Z"/>',
  '<path d="M30 16C21 -7 5 14 17 24C-5 21 4 47 21 40C5 58 34 66 32 45C36 66 59 54 45 39C63 46 68 21 48 24C59 8 36 0 34 16Z"/><circle cx="32" cy="31" r="7" fill="var(--drum)"/>',
  '<path d="M32 2Q36 27 62 32Q36 37 32 62Q28 37 2 32Q28 27 32 2Z"/>',
  '<path d="M29 58C20 50 3 42 3 27Q5 6 28 22Q53 10 51 30Q49 40 29 58Z"/><path d="M50 0L54 10L64 13L54 17L50 27L46 17L36 13L46 10Z"/>',
];
const motif = (i) =>
  `<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">${motifs[i]}</svg>`;
const frame = `<svg class="duet-land" viewBox="0 0 1100 600" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#fff8ed" opacity=".5" d="M0 184Q36 149 79 165C92 126 159 130 169 177Q216 160 248 202H0ZM890 125Q910 93 950 102C960 54 1034 51 1050 95Q1082 78 1100 100V133Z"/>
  <path fill="#e9dcf6" d="M0 316Q162 184 349 292T677 305Q910 185 1100 260V600H0Z"/>
  <path fill="#d7cfed" d="M0 290Q154 266 328 377T721 375Q935 235 1100 336V600H0Z"/>
  <path fill="#c4bbdf" d="M0 393Q228 279 495 420Q830 278 1100 405V600H0Z"/>
  <path fill="#fff1d4" d="M0 502Q132 396 520 469Q882 395 1100 492V600H0Z"/>
  </svg>`;
const shimmer = [
  [7, 11, 17],
  [14, 15, 8],
  [25, 34, 12],
  [32, 16, 19],
  [72, 24, 11],
  [80, 12, 20],
  [91, 31, 14],
  [86, 35, 7],
  [19, 28, 6],
]
  .map(
    ([x, y, s]) =>
      `<i class="duet-star" style="left:${x}%;top:${y}%;width:${s}px">${motif(6)}</i>`,
  )
  .join("");
const cue = `<svg aria-hidden="true" viewBox="0 0 68 68">
  <path class="duet-play" fill="currentColor" d="M26 16Q22 14 22 20V48Q22 54 27 51L51 36Q55 34 51 31Z"/>
  <path class="duet-singing" fill="currentColor" d="M23 18L52 11V44C52 55 34 58 34 48C34 42 40 40 46 40V24L29 28V48C29 59 11 61 11 52Q11 44 23 44Z"/>
  <g class="duet-stop" fill="currentColor"><rect x="21" y="21" width="26" height="26" rx="6"/></g>
  <g class="duet-again" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M18 23A20 20 0 1 1 15 41M18 9V24H32"/><path fill="currentColor" stroke-width="3" d="M32 28L42 35L32 42Z"/></g>
  <circle class="duet-clock" cx="34" cy="34" r="30" pathLength="1" fill="none" stroke="#ed9942" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
const finger = `<svg class="duet-finger" viewBox="0 0 70 82" aria-hidden="true"><circle cx="23" cy="21" r="17" fill="#fffde9" stroke="#ffce62" stroke-width="4"/><path d="M28 72L7 51Q2 40 13 43L20 49V19Q26 9 32 19V37Q40 29 45 38Q53 33 56 42Q68 40 64 57L59 75Q42 82 28 72Z" fill="#fff6de" stroke="#735471" stroke-width="4" stroke-linejoin="round"/></svg>`;

export function duetView(bunny) {
  return `<div class="companion-band" data-duet-phase="idle" style="--listen:${listenDelay}ms">
    ${frame}${shimmer}
    <button data-duet-auto aria-pressed="false" aria-label="自动跟弹">
      <i aria-hidden="true"></i>
      <svg aria-hidden="true" viewBox="0 0 44 39"><path d="M10 15C0 -3 13 -3 15 13H19C20 -4 34 -3 24 16C39 40 -4 40 10 15Z" stroke="currentColor" stroke-width="2" fill="#fff0d8"/><circle cx="13" cy="22" r="2" fill="currentColor"/><circle cx="21" cy="22" r="2" fill="currentColor"/><path d="M34 7L43 5V11L37 13V23C36 29 26 26 30 22Q31 20 34 20Z" fill="#9566b9"/></svg>
      自动跟弹
    </button>
    <button data-duet-new hidden aria-label="新一段">
      <svg aria-hidden="true" viewBox="0 0 32 32" stroke-linejoin="round" stroke-linecap="round">
        <path class="duet-sheet" d="M6 3H19L26 11V29H6ZM19 3V11H26" stroke="currentColor" fill="white" stroke-width="2.6"/>
        <path class="duet-back" d="M6 12H17Q27 12 27 25M14 4L5 12L14 20" fill="none" stroke="currentColor" stroke-width="5"/>
      </svg><span>新一段</span>
    </button>
    <div class="duet-stage"><button data-duet-replay aria-label="点月团团听玩法">
      ${bunny}<span class="companion-echo-mark">${cue}</span>
    </button></div>
    <div class="duet-history">
      <button data-duet-page="-1" aria-label="看前一排" hidden>‹</button>
      <div class="companion-phrase" aria-label="刚刚敲过的鼓">
      <div class="duet-string"></div><div class="duet-string"></div>
      </div>
      <button data-duet-page="1" aria-label="看后一排" hidden>›</button>
      <output data-duet-total aria-label="弹过的次数"></output>
    </div>
    <div class="companion-keys" role="group" aria-label="八个彩色琴键">
      ${drums.map(({ name, color, label }, i) => `<button data-note-pad="${i}" aria-label="${name}，${label}" style="--drum:${color};--height:${[0, 5, 9, 12, 12, 9, 5, 0][i]}px"><span class="duet-skin">${motif(i)}<em>${label}</em></span>${i === 3 ? finger : ""}</button>`).join("")}
    </div>
  </div>`;
}

export function mountDuet(board, { pet, bounce, log, save, hint }) {
  const band = board.querySelector(".companion-band");
  const keyboard = band.querySelector(".companion-keys");
  const pads = [...band.querySelectorAll("[data-note-pad]")];
  const rabbit = band.querySelector("[data-duet-replay]");
  const rows = [...band.querySelectorAll(".duet-string")];
  const line = board.querySelector(".companion-line");
  const toggle = band.querySelector("[data-duet-auto]");
  const fresh = band.querySelector("[data-duet-new]");
  const [back, forward] = band.querySelectorAll("[data-duet-page]");
  const totalLabel = band.querySelector("[data-duet-total]");
  const next = document.createElement("b");
  next.setAttribute("aria-hidden", "true");
  let held = null,
    dead = false,
    beads = [];
  const available = () =>
    !dead && !document.hidden && !board.closest("[inert]");
  const manualHint = familyLines.music;
  function paint({
    phase,
    notes,
    active,
    total,
    offset,
    last,
    canRestore,
    auto,
  }) {
    band.dataset.duetPhase = phase;
    band.dataset.takeLength = total;
    band.dataset.first = offset;
    board.classList.toggle("rabbit-turn", phase === "reply");
    rabbit.setAttribute(
      "aria-label",
      phase === "reply"
        ? "停止跟弹"
        : total
          ? "让月团团从头跟弹"
          : "点月团团听玩法",
    );
    toggle.setAttribute("aria-pressed", String(auto));
    fresh.hidden = !total && !canRestore;
    fresh.classList.toggle("duet-restore", canRestore);
    band.classList.toggle("duet-recovering", canRestore);
    fresh.querySelector("span").textContent = canRestore ? "恢复" : "新一段";
    fresh.setAttribute("aria-label", canRestore ? "恢复上一段" : "新一段");
    const browsing = phase === "ready" || phase === "again";
    back.hidden = !browsing || offset === 0;
    forward.hidden = !browsing || offset >= last;
    totalLabel.textContent =
      total > 2 * rowSize
        ? phase === "reply"
          ? active + 1 + " / " + total
          : offset + 1 + "–" + (offset + notes.length) + " / " + total
        : "";
    const messages = {
      idle: canRestore
        ? "再点恢复，就能找回刚才弹的那段。"
        : auto
          ? hint
          : "点一下，或滑过彩色琴键。点月团团，让它跟着弹。",
      playing: auto ? "停一下，月团团就来接着弹。" : "接着弹，停多久都可以。",
      ready: auto ? "点月团团再听一遍。" : "点月团团从头听，也可以接着弹。",
      waiting: "接着弹，或者点月团团听刚才这一段。",
      reply: auto
        ? "月团团在跟弹。敲琴键开始新的一段。"
        : "月团团在跟弹。再敲琴键，就能接着弹。",
      again: auto
        ? "点月团团再听一遍，敲琴键开始新的一段。"
        : "点月团团再听一遍，敲琴键可以接着弹。",
    };
    if (line.textContent !== messages[phase])
      line.textContent = messages[phase];
    next.remove();
    while (beads.length > notes.length) beads.pop().remove();
    notes.forEach(({ index }, i) => {
      if (!beads[i]) {
        const node = document.createElement("i");
        rows[Math.floor(i / rowSize)].append(node);
        beads.push(node);
      }
      const bead = beads[i];
      if (bead.dataset.pitch !== String(index)) {
        bead.dataset.pitch = index;
        bead.style.setProperty("--drum", drums[index].color);
        bead.innerHTML = motif(index);
      }
      bead.classList.toggle("duet-current", offset + i === active);
    });
    if (
      (phase === "waiting" || phase === "ready") &&
      offset === last &&
      notes.length < rowSize * 2 &&
      notes.length
    )
      rows[Math.floor(notes.length / rowSize)].append(next);
    if (
      phase === "idle" ||
      phase === "again" ||
      (phase === "ready" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    )
      pads.forEach((b) => b.classList.remove("beat"));
  }
  const session = createDuet({
    silence: () => sound.stop(),
    onState: paint,
    onHit(index, reply) {
      const pad = pads[index];
      for (const other of pads) other.classList.remove("beat");
      void pad.offsetWidth;
      pad.classList.add("beat");
      sound.playDrum(drums[index].sound);
      bounce(reply ? "ear-react" : "face-react");
    },
    onReply(notes) {
      log("pet_interact", { part: "music", action: "reply", notes });
      void save();
    },
  });
  const lessons = mountLessons({
    board,
    session,
    pet,
    save,
    bounce,
    available: () => available() && !held,
  });
  bindTap(
    toggle,
    () => {
      if (available() && !held) session.toggleAuto();
    },
    { requireInside: true },
  );
  bindTap(
    fresh,
    () => {
      if (available() && !held) session.newTake();
    },
    { requireInside: true },
  );
  for (const b of [back, forward])
    bindTap(
      b,
      () => {
        if (available() && !held) session.browse(+b.dataset.duetPage);
      },
      { requireInside: true },
    );
  function help() {
    if (!available() || held) return;
    if (lessons.help()) return;
    session.stop();
    sound.unlock();
    const words =
      toggle.getAttribute("aria-pressed") === "true"
        ? hint
        : beads.length
          ? toyLines.score[1]
          : manualHint;
    line.textContent = words;
    sound.say(words);
  }
  bindTap(board.querySelector("[data-companion-repeat]"), help, {
    requireInside: true,
  });
  bindTap(
    rabbit,
    () => {
      if (!available() || held) return;
      if (lessons.hear()) return;
      if (!beads.length) {
        bounce();
        help();
        return;
      }
      sound.unlock();
      session.rabbit();
    },
    { requireInside: true },
  );
  function point(e) {
    return { x: e.clientX, y: e.clientY, at: performance.now() };
  }
  function down(e) {
    if (!available() || !e.isPrimary || e.button !== 0 || held) return;
    const pt = point(e);
    const boxes = pads.map((p) => p.getBoundingClientRect());
    const match = crossedDrums(boxes, pt, pt)[0];
    if (!match) return;
    e.preventDefault();
    sound.unlock();
    if (lessons.tryKey(match.index)) return;
    if (!session.start()) return;
    sound.stopSpeech();
    held = { id: e.pointerId, boxes, last: match.index, pt };
    keyboard.setPointerCapture(e.pointerId);
    session.strike(match.index, pt.at);
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    if (!available() || !keyboard.hasPointerCapture(e.pointerId)) {
      cancel(e);
      return;
    }
    const pt = point(e);
    const from = held.pt;
    for (const { index, position } of crossedDrums(held.boxes, from, pt)) {
      if (index === held.last) continue;
      session.strike(index, from.at + position * (pt.at - from.at));
      held.last = index;
    }
    held.pt = pt;
  }
  function drop() {
    const old = held;
    held = null;
    if (old && keyboard.hasPointerCapture(old.id))
      keyboard.releasePointerCapture(old.id);
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    move(e);
    if (!held) return;
    drop();
    session.release();
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    drop();
    session.stop();
  }
  function keyClick(e) {
    // A real tap already sounded on contact. Preserve keyboard/assistive clicks.
    if (e.detail !== 0 || held || !available()) return;
    const i = pads.indexOf(e.target.closest("[data-note-pad]"));
    if (i < 0) return;
    sound.unlock();
    if (lessons.tryKey(i)) return;
    session.start();
    sound.stopSpeech();
    session.strike(i, performance.now());
    session.release();
  }
  function leave() {
    lessons.close();
    drop();
    session.stop();
  }
  function visibility() {
    if (document.hidden) leave();
  }
  const listeners = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
    click: keyClick,
  };
  for (const [name, handler] of Object.entries(listeners))
    keyboard.addEventListener(name, handler);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", leave);
  window.addEventListener("aoao-storage-failed", leave);
  session.stop();
  sound.say(manualHint);
  return () => {
    dead = true;
    drop();
    lessons.close();
    session.dispose();
    for (const [name, handler] of Object.entries(listeners))
      keyboard.removeEventListener(name, handler);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", leave);
    window.removeEventListener("aoao-storage-failed", leave);
  };
}

export function musicRoom(dress) {
  const meta = { title: "和月团团一起弹", words: companionLines.music };
  return {
    view: (state) =>
      companionRoom(
        "music",
        state,
        meta,
        '<button data-ear aria-pressed="false">👂 听一听</button><button data-album>📒 保存</button>',
        duetView(rabbitAt("data-music-rabbit")),
      ),
    mount(root, state, { log, save }) {
      const board = root.querySelector(".companion-shell");
      const art = board.querySelector(".companion-rabbit svg");
      dress(art, state.pet);
      return mountDuet(board, {
        pet: state.pet,
        bounce: (mode) => react(art, mode),
        log,
        save,
        hint: meta.words,
      });
    },
  };
}
