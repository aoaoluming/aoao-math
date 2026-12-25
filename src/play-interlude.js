import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { actionArt } from "./interaction-art.js";
import { gardenReplayArt } from "./garden-challenge-art.js";
import { courtyardLines } from "./courtyard-model.js";
import {
  createMission,
  missionLine,
  missionMarkup,
  mountMission,
} from "./mission.js";
import { toyJourney } from "./toy-journey.js";

// Older workshops have two formal tasks. Put a physical use for the first
// result between them; long bus trips and multi-trial bowling keep their pace.
const older = {
  4: 0,
  5: "sweep",
  6: 1,
  7: 8,
  8: 2,
  10: "catch",
  11: 0,
  12: 8,
  13: 4,
  14: 1,
  15: 6,
  16: 3,
  17: "turn",
  18: 1,
  19: "turn",
  20: 8,
  21: 4,
  23: "turn",
  24: 2,
  25: 6,
  26: 0,
  27: "trail",
  28: 4,
  29: 8,
  30: 1,
  31: 3,
  32: "trail",
};
const worldTours = [
  [2, 0, 4, 2, "sweep", 2, 1],
  [6, 6, 6, 1, "turn", 8, "catch"],
  [0, "turn", 8, 6, 4, 2, "trail"],
  [1, 8, 3, 1, 8, "turn", "trail"],
  [0, "catch", 4, 0, 2, 6, "trail"],
];
export function excursion(q) {
  const seed = q.level + q.variant * 3;
  const value =
    typeof q.answer === "number"
      ? q.answer
      : Array.isArray(q.answer)
        ? q.giftStart ? q.answer[0] : q.answer.length
        : 4;
  const flavor =
    q.level >= 109
      ? q.kind
      : q.level >= 74
        ? worldTours[Math.floor((q.level - 74) / 7)][(q.level - 74) % 7]
        : older[q.level];
  if (typeof flavor === "string") return createMission(flavor, seed);
  if (flavor === 7 || flavor === 5) {
    const task = createMission(flavor === 7 ? "catch" : "turn", seed);
    if (flavor === 7) task.course.count = Math.min(5, Math.max(2, value));
    return task;
  }
  return toyJourney(flavor, seed, value);
}

export const milestones = (n, step) =>
  `<div class="journey-stamps" aria-label="第${step + 1}幕，共${n}幕">${Array.from({ length: n }, (_, i) => `<i class="${i < step ? "earned" : i === step ? "here" : ""}">${i < step ? "★" : "●"}</i>`).join("")}</div>`;

// Only release commits enter the save path. Disposing a page discards the
// temporary grip. Replaying a toy never creates a new run or additional pay.
export function mountInterlude(root, options, title, next, repeat) {
  const { run, log, home, save } = options,
    task = run.adventure.excursion;
  root.innerHTML = `<section class="story-math-shell side-journey">
   <header><button data-exit aria-label="回家">${actionArt("home")}</button>
   <h1>${title}</h1>${milestones(run.questions.length, run.adventure.sideTrip ? 0 : run.step)}
   <button data-listen aria-label="再听一次">${actionArt("listen")}</button></header>
   <div class="story-math-stage"><svg class="story-math-board" data-excursion="${task.route}" viewBox="0 0 1000 540">${missionMarkup()}</svg></div>
   <footer><p class="story-math-line"></p><button data-replay aria-label="再玩一遍">${gardenReplayArt()}</button><button id="next" aria-label="继续故事">${actionArt("go")}</button></footer></section>`;
  const get = (s) => root.querySelector(s);
  const board = get("[data-excursion]"),
    foot = get("#next"),
    again = get("[data-replay]");
  let busy = false,
    dead = false;
  const active = () => !busy && !dead && !document.hidden;
  function update() {
    const text = task.hit ? courtyardLines.play : missionLine(task);
    get(".story-math-line").textContent = text;
    foot.hidden = again.hidden = !task.hit;
    foot.classList.toggle("story-ready", task.hit);
    board.dataset.finished = String(task.hit);
    sound.say(text, { preserveEffects: true });
  }
  const play = mountMission(board, task, {
    active,
    save(t, action) {
      log("exploration", {
        action,
        phase: "excursion",
        route: t.route,
        moves: t.moves,
        completed: t.hit,
      });
      return save();
    },
    changed(t) {
      if (t.hit) update();
    },
  });
  function button(el, fn) {
    bindTap(
      el,
      async () => {
        if (!active() || play.engaged()) return;
        busy = true;
        await fn();
        if (!dead) busy = false;
      },
      { requireInside: true },
    );
  }
  button(get("[data-exit]"), async () => {
    if ((await save()) && !dead) home();
  });
  bindTap(get("[data-listen]"), () => {
    if (active() && !play.engaged()) {
      update();
      play.teach();
    }
  });
  button(foot, async () => {
    if (task.hit) await next();
  });
  button(again, async () => {
    if (task.hit) await repeat();
  });
  update();
  return () => {
    dead = true;
    play.dispose();
    sound.stop();
  };
}

export function withInterlude(mount, title) {
  return (root, options) => {
    const { run, save } = options;
    if (!run.adventure.sideTrip) return mount(root, options);
    let dead = false,
      dispose;
    async function start() {
      run.adventure.excursion = excursion({
        ...run.questions[0],
        level: run.level,
      });
      if (await save()) show();
    }
    async function next() {
      delete run.adventure.excursion;
      if (await save()) show();
    }
    function show() {
      if (dead) return;
      dispose?.();
      dispose = run.adventure.excursion
        ? mountInterlude(root, options, title, next, start)
        : mount(root, { ...options, interlude: start });
    }
    show();
    return () => {
      dead = true;
      dispose?.();
    };
  };
}
