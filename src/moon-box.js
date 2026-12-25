import { rabbit } from "./art.js";
import { actionArt } from "./interaction-art.js";
import { bindTap } from "./direct-drag.js";
import * as audio from "./audio.js";
import { shelfPage, toyGroups } from "./moon-pages.js";
import { connectShelf, shelfView } from "./moon-shelf-ui.js";
import { fair } from "./moon-fair/index.js";
import { pages } from "./moon-fair/lines.js";
import { box, group, line, guide, clamp } from "./moon-art.js";
import { jump, kite, swing } from "./moon-outdoor.js";
import { fog, light, boat } from "./moon-window.js";
import { stamp, clay, rain } from "./moon-studio.js";
import { skate } from "./moon-skate.js";
import { bath } from "./moon-bath.js";
import { snow } from "./moon-snow.js";
const toys = {
  ...fair,
  skate,
  jump,
  kite,
  swing,
  bath,
  fog,
  light,
  boat,
  snow,
  stamp,
  clay,
  rain,
};
export const boxEntry = `<button data-act="pet-toys" aria-label="月亮玩具箱">${box}</button>`;
const arrow = (again) =>
  `<svg viewBox="0 0 80 80">${line(again ? "M20 23A26 26 0 1 1 17 52M17 10L17 29L36 29" : "M11 35H47Q70 35 68 61M29 15L10 35L29 54", "none", "#4c7473", 9)}</svg>`;
const button = (id, label, art) =>
  `<button data-toy-action="${id}" aria-label="${label}">${art}</button>`;
export function mountBox(root, state, { save, log, home: homeAction, openPet }, dress) {
  const shell = root.querySelector(".moon-box");
  const temp = document.createElement("div");
  temp.innerHTML = rabbit();
  dress(temp.firstChild, state.pet);
  const bunny = temp.firstChild.innerHTML;
  const fitting = ["tailored", "shod"]
    .filter((c) => temp.firstChild.classList.contains(c))
    .join(" ");
  temp.querySelector(".bunny-arm.left")?.remove();
  const tapping = temp.firstChild.innerHTML;
  const r = (x, y, k = 1, angle = 0, look = 0, smile = false, tap = false) =>
    group(
      x,
      y,
      `<g class="toy-bunny ${fitting} ${smile === "nap" ? "sleeping" : smile ? "smiling" : ""}" style="--look:${look}px" transform="translate(-130 -145)">${tap ? tapping : bunny}${smile === "nap" ? line("M81 146q12 13 24 0M154 146q12 13 24 0", "none", "#554863", 5) : ""}</g>`,
      `rotate(${angle}) scale(${k})`,
    );
  let page,
    resetShelf,
    name,
    toy,
    s,
    board,
    scene,
    gesture,
    history = [],
    dead = false,
    frame,
    idle,
    round = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(idle);
  };
  function show(which, location = page, speak = true) {
    stop();
    resetShelf?.();
    resetShelf = null;
    audio.stop();
    name = which;
    toy = toys[name];
    history = [];
    s = null;
    const home = `<button data-act="home" aria-label="回家">${actionArt("home")}</button>`;
    const hear = button("hear", "再听再看", actionArt("listen"));
    shell.classList.toggle("browsing", !toy);
    if (!toy) {
      const groups = toyGroups(Object.keys(toys), state.events);
      page = shelfPage(groups, location);
      page.recent = groups.played[0];
    }
    shell.innerHTML =
      (toy
        ? `<header>${home}${button("shelf", "玩具箱", box)}<h1>${toy.name}</h1>${button("undo", "上一步", arrow(false))}${button("again", "换一轮", arrow(true))}${hear}</header>
         <svg class="toy-board" data-toy="${name}" viewBox="0 0 1000 520" aria-label="${toy.name}">${toy.backdrop || ""}<g data-scene></g></svg>`
        : shelfView(page, toys, home, hear)) + '<p aria-live="polite"></p>';
    bindTap(
      shell.querySelector('[data-act="home"]'),
      () => {
        if (!gesture && !dead) homeAction();
      },
      { requireInside: !toy },
    );
    for (const b of shell.querySelectorAll("header [data-toy-action]"))
      bindTap(b, () => act(b.dataset.toyAction), { requireInside: !toy });
    for(const b of shell.querySelectorAll('[data-act^="pet-"]'))
      bindTap(b,()=>{if(!dead)openPet(b.dataset.act)}, {requireInside:true});
    board = shell.querySelector(".toy-board");
    if (toy) {
      s = toy.init(round);
      scene = board.querySelector("[data-scene]");
      board.onpointerdown = down;
      board.onpointermove = move;
      board.onpointerup = up;
      board.onlostpointercapture = board.onpointercancel = (e) => {
        if (e.pointerId === gesture?.id) cancel();
      };
    } else {
      resetShelf = connectShelf(
        shell,
        page,
        (next) => {
          if (dead || !next || document.hidden) return;
          const changeBook = page.archive !== next.archive;
          show("shelf", next, changeBook);
          if (!changeBook) audio.effect("slide");
        },
        act,
      );
    }
    teach(speak);
  }

  function paint(help = false) {
    if (!board || dead) return;
    scene.innerHTML = toy.paint(s, r) + (help ? guide(toy.hint(s)) : "");
    board.dataset.done = String(!!s.done);
    board.dataset.phase = s.phase || (s.done ? "done" : "play");
    shell.querySelector('[data-toy-action="undo"]').disabled = !history.length;
  }
  const instruction = () =>
    toy?.prompt?.(s) ||
    (s?.done && toy?.after) ||
    toy?.voice ||
    (page.archive ? pages.played : page.played ? pages.fresh : pages.first);
  function teach(talk = true) {
    clearTimeout(idle);
    if (dead || gesture || document.hidden) return;
    const line = instruction();
    shell.querySelector("p").textContent = line;
    paint(true);
    if (talk) audio.say(line);
  }
  function later() {
    clearTimeout(idle);
    idle = setTimeout(() => teach(false), 3300);
  }
  function act(key) {
    if (dead || gesture || document.hidden) return;
    if (key === "hear") {
      if (!toy) return teach();
      stop();
      if (s?.landed === false && toy) {
        toy.animate?.(s, 10000);
        s.landed = true;
      }
      return teach();
    }
    if (key === "undo") {
      stop();
      audio.stop();
      restore(history.pop() || s);
      return;
    }
    round = key === "again" ? (s?.round ?? round) + 1 : 0;
    show(key === "again" ? name : key);
  }
  function point(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      board.getScreenCTM().inverse(),
    );
    return [clamp(p.x, 0, 1000), clamp(p.y, 0, 520)];
  }
  function down(e) {
    if (dead || gesture || !e.isPrimary || e.button !== 0 || document.hidden)
      return;
    e.preventDefault();
    const [x, y] = point(e);
    if (!toy.hit(s, x, y)) {
      if (s.landed !== false) teach(false);
      return;
    }
    stop();
    audio.stopSpeech();
    board.setPointerCapture(e.pointerId);
    const wasPlaying = !!s.playing;
    if (s.landed === false && toy.begin) {
      if (toy.interrupt) toy.interrupt(s);
      else toy.animate?.(s, 10000);
    }
    if (s.pat || s.pending) toy.animate(s, 1000);
    s.lift = 0;
    s.landed = true;
    gesture = {
      id: e.pointerId,
      wasPlaying,
      x,
      y,
      startX: x,
      startY: y,
      dx: 0,
      dy: 0,
      base: structuredClone(s),
      distance: 0,
      time: performance.now(),
      sound: audio.effect,
    };
    toy.begin?.(s, gesture);
    if (toy.hold) {
      const current = gesture;
      toy.move(s, current);
      function hold(frameTime) {
        if (gesture !== current || dead) return;
        const more = toy.hold(s, current, performance.now());
        // The first call is synchronous. Hide the guide on contact even
        // when a hold has a short delay before it starts moving the toy.
        if (frameTime === undefined || more !== "idle") paint();
        if (more) frame = requestAnimationFrame(hold);
      }
      hold();
    } else paint();
  }
  function move(e) {
    const g = gesture;
    if (!g || g.id !== e.pointerId) return;
    const [x, y] = point(e);
    g.distance += Math.hypot(x - g.x, y - g.y);
    Object.assign(g, {
      prevX: g.x,
      prevY: g.y,
      x,
      y,
      dx: x - g.startX,
      dy: y - g.startY,
    });
    toy.move(s, g);
    paint();
  }
  function up(e) {
    if (gesture?.id !== e.pointerId) return;
    move(e);
    cancelAnimationFrame(frame);
    toy.hold?.(s, gesture, performance.now());
    const g = gesture;
    gesture = null;
    if (!toy.release(s, g)) {
      restore(g.base);
      return;
    }
    if (!g.preview) {
      history.push(g.base);
      if (history.length > 10) history.shift();
    }
    s.done = toy.goal ? toy.goal(s) : true;
    s.landed = false;
    if (g.preview) audio.effect(toy.response(s, g));
    else if (!toy.once || !g.base.done || !s.done) {
      log("pet_interact", {
        part: "moon-box",
        toy: name,
        action: "play",
        distance: Math.round(g.distance),
        result: toy.outcome
          ? toy.outcome(s, g)
          : toy.result
            ? s.done
              ? toy.result
              : "try"
            : s.bloom
              ? "flower"
              : s.rainbow
                ? "rainbow"
                : s.nap
                  ? "sleep"
                  : "try",
        runId: null,
        level: null,
        displayLevel: null,
        questionIndex: null,
      });
      save();
      if (dead) return;
      if (!s.silent)
        audio.effect(
          toy.response?.(s, g) || (s.done ? "bunny-content" : "tap"),
        );
    }
    const tell =
      (toy.prompt && instruction() !== toy.prompt(g.base)) ||
      (toy.autoAfter && s.done);
    playback(tell);
  }
  function playback(tell) {
    const line = instruction();
    const caption = shell.querySelector("p");
    const performing = toy.playCaption && (s.playing || s.showing);
    caption.textContent = performing ? toy.playCaption : line;
    if (tell && !toy.deferPrompt) audio.say(line, { preserveEffects: true });
    const start = performance.now();
    function tick(t) {
      if (dead) return;
      const more = toy.animate?.(s, t - start, name === "band" ? audio.instrument : audio.effect);
      s.landed = !more;
      paint();
      if (!more && performing) caption.textContent = line;
      if (!more && tell && toy.deferPrompt)
        audio.say(line, { preserveEffects: true });
      if (more) frame = requestAnimationFrame(tick);
      else if (!s.done) teach(false);
      else later();
    }
    tick(start);
  }
  function restore(base) {
    s = base;
    if (dead) return;
    // A cancelled touch or undo can put a moving ball back in flight.
    // Resume the previous movement without logging a second action.
    if (toy.inMotion?.(s)) playback(false);
    else teach(false);
  }
  function cancel() {
    if (!gesture) return;
    cancelAnimationFrame(frame);
    const g = gesture;
    gesture = null;
    if (board.hasPointerCapture(g.id)) board.releasePointerCapture(g.id);
    restore(g.base);
  }
  function hide() {
    resetShelf?.();
    cancel();
    stop();
    audio.stop();
    if (s && toy) {
      if (s.landed === false) toy.animate?.(s, 10000);
      s.lift = 0;
      s.landed = true;
      paint();
    }
  }
  function visible() {
    if (document.hidden) hide();
    else teach(false);
  }
  function destroy() {
    dead = true;
    hide();
    events.abort();
  }
  const events = new AbortController();
  for (const [target, type, fn] of [
    [window, "blur", hide],
    [window, "focus", visible],
    [window, "pagehide", hide],
    [window, "pageshow", visible],
    [document, "visibilitychange", visible],
    [window, "aoao-storage-failed", destroy],
  ])
    target.addEventListener(type, fn, { signal: events.signal });
  show("shelf");
  return destroy;
}
