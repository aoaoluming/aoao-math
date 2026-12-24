// Optional exploration and earned checkpoint actions use the same pointer
// ownership. A motion can never produce a maths attempt.
import * as sound from "./audio.js";
import { toyInput, toyGuide, toyLine, toyScene } from "./toy-journey.js";
import { outingCourse, outingDraft, outingLines } from "./outing-courses.js";
import {
  beginOuting,
  moveOuting,
  finishOuting,
  tickOuting,
  outingScene,
  outingGuide,
} from "./outing-play.js";

export function createMission(route, seed, quick = false) {
  const q = {
    route,
    course: outingCourse(route, 43 + (seed % 5), seed % 4, 0),
  };
  if (quick) {
    if (route === "catch") q.course.count = 1;
    if (route === "sweep") {
      q.course.patches = q.course.patches.slice(0, 2 + (seed % 2));
      q.course.strokes = 1;
    }
    if (route === "trail" && q.course.nodes.length > 4)
      q.course.nodes.splice(2, 1);
    if (route === "turn") q.course.stops = q.course.stops.slice(0, 2);
  }
  return { ...q, hit: false, outing: outingDraft(q), moves: 0 };
}

export function missionLine(task) {
  return task.flavor != null ? toyLine(task) : outingLines[task.route];
}

export function mountMission(board, task, { active, save, changed }) {
  const custom = task.flavor != null;
  const world = board.querySelector("[data-mission-world]");
  const hand = board.querySelector("[data-mission-hand]");
  const area = board.querySelector("[data-mission-area]");
  const available = () =>
    !dead && !busy && !document.hidden && !task.hit && active();
  let busy = false,
    dead = false,
    held = null,
    frame,
    timer,
    time;
  function draw() {
    if (dead) return;
    world.innerHTML = custom
      ? toyScene(held?.preview ?? task, held)
      : outingScene(task, held?.preview ?? task, held, true);
    if (task.hit && task.route === "catch")
      world.querySelector("[data-outing-fruit]")?.remove();
  }
  function teach(delay = 240) {
    clearTimeout(timer);
    hand.replaceChildren();
    if (held || !available()) return;
    timer = setTimeout(() => {
      if (!held && available())
        hand.innerHTML = custom ? toyGuide(task) : outingGuide(task, task);
    }, delay);
  }
  function point(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      area.getScreenCTM().inverse(),
    );
  }
  function tick(t) {
    if (!held || !available()) return;
    const dt = Math.min(0.055, (t - time) / 1000);
    time = t;
    if (tickOuting(task, held.preview, held, dt)) {
      if (held.newCatch) {
        held.newCatch = false;
        sound.effect("place");
      }
      draw();
      if (held.preview.hit) {
        void drop();
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function down(e) {
    if (!available() || held || !e.isPrimary || e.button !== 0) return;
    const el = e.target.closest("[data-story]");
    if (!el || !area.contains(el)) return;
    e.preventDefault();
    sound.unlock();
    const p = point(e);
    held = {
      id: e.pointerId,
      role: el.dataset.story,
      index: Number(el.dataset.index),
      last: p,
      point: p,
      start: p,
      moved: false,
      preview: structuredClone(task),
    };
    board.setPointerCapture(e.pointerId);
    teach();
    if (!custom) beginOuting(task, held.preview, held);
    draw();
    if (task.route === "catch") {
      time = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function move(e) {
    if (!held || e.pointerId !== held.id) return;
    if (!board.hasPointerCapture(held.id)) {
      cancel(e);
      return;
    }
    const p = point(e);
    held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 9;
    if (custom) {
      toyInput(task, held.preview, held, p);
      if (held.justFound) {
        sound.effect("pickup");
        held.justFound = false;
      }
      held.last = held.point = p;
      draw();
      return;
    }
    const prev = held.preview.outing;
    const score = () => prev.progress + prev.marks.reduce((a, b) => a + b, 0);
    const old = score();
    moveOuting(task, held.preview, held, p);
    if (score() > old) sound.effect("pickup");
    held.last = held.point = p;
    draw();
  }
  function clear() {
    const h = held;
    held = null;
    cancelAnimationFrame(frame);
    if (h && board.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    return h;
  }
  async function drop() {
    if (!held || !available()) return;
    const h = clear();
    if (custom) toyInput(task, h.preview, h, h.point, true);
    if (
      custom
        ? JSON.stringify(task) === JSON.stringify(h.preview)
        : !finishOuting(task, h.preview, h)
    ) {
      draw();
      teach();
      return;
    }
    Object.assign(task, h.preview, { moves: task.moves + 1 });
    busy = true;
    draw();
    if (task.hit) sound.effect("place");
    const ok = await save(task, h.role);
    if (dead || !ok) return;
    busy = false;
    changed?.(task);
    teach(1150);
  }
  function up(e) {
    if (held && held.id === e.pointerId) {
      move(e);
      void drop();
    }
  }
  function cancel(e) {
    if (!held || (e?.pointerId !== undefined && e.pointerId !== held.id))
      return;
    clear();
    draw();
    teach(360);
  }
  function visibility() {
    if (document.hidden) {
      cancel();
      sound.stop();
    } else teach();
  }
  const listeners = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
  };
  for (const [type, fn] of Object.entries(listeners))
    board.addEventListener(type, fn);
  window.addEventListener("pagehide", cancel);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("aoao-storage-failed", cancel);
  draw();
  teach();
  return {
    engaged: () => !!held || busy,
    teach: () => teach(0),
    dispose() {
      dead = true;
      clear();
      clearTimeout(timer);
      for (const [type, fn] of Object.entries(listeners))
        board.removeEventListener(type, fn);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", cancel);
      window.removeEventListener("aoao-storage-failed", cancel);
    },
  };
}
export const missionMarkup = (guard = false) =>
  `<g data-mission-area transform="${guard ? "translate(36 58) scale(.928)" : "translate(0 0)"}"><g data-mission-world></g><g data-mission-hand pointer-events="none"></g></g>`;
