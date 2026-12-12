import * as sound from "./audio.js";
import { actionArt } from "./interaction-art.js";
import { bindTap } from "./direct-drag.js";
import { gardenReplayArt, gardenReward } from "./garden-challenge-art.js";
import { classify } from "./model.js";
import {
  restoreCourtyard,
  courtyardAnswer,
  courtyardLines,
  courtyardStories,
} from "./courtyard-model.js";
import { courtyardArt, yardGuide } from "./courtyard-art.js";
import {
  previewMove,
  release,
  progress,
  submissionKey,
} from "./courtyard-play.js";

export function mountCourtyard(
  root,
  { run, home, save, log, complete, restart },
) {
  const q = run.questions[0],
    story = courtyardStories[run.level];
  const d = (run.adventure.courtyard = restoreCourtyard(
    q,
    run.adventure.courtyard,
  ));
  let dead = false,
    locked = false,
    failed = false,
    grip = null,
    guideTimer,
    clock = 0,
    voiceTimer;
  root.innerHTML = `<section class="story-math-shell courtyard">
    <header><button data-yard-home aria-label="回家">${actionArt("home")}</button>
    <button data-yard-undo aria-label="退回上一步"><svg class="action-picture" viewBox="0 0 90 85" aria-hidden="true"><path d="M34 14L12 36L34 58M14 36H52Q82 36 75 58Q71 72 45 71" stroke="#577c76" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg></button>
    <h1>${story.title}</h1><button data-yard-help aria-label="要一点提示">${actionArt("help")}</button>
    <button data-yard-listen aria-label="重听和看动作">${actionArt("listen")}</button></header>
    <div class="story-math-stage"><svg class="story-math-board" id="yard" viewBox="0 0 1000 480" aria-label="${story.title}">
    <g id="scene"></g><g id="guide" pointer-events="none"></g></svg></div>
    <footer><p class="story-math-line" id="line"></p><span class="yard-prize"></span>
    <button data-yard-again aria-label="再玩一次" hidden>${gardenReplayArt()}</button><button id="next"></button></footer></section>`;
  const find = (sel) => root.querySelector(sel);
  const board = find("#yard"),
    scene = find("#scene"),
    hand = find("#guide"),
    next = find("#next");
  const undo = find("[data-yard-undo]");
  const help = find("[data-yard-help]"),
    again = find("[data-yard-again]");
  const ready = () => !dead && !failed && !locked && !document.hidden;
  function line() {
    if (d.phase === "free") return story.free;
    if (d.phase === "math") return q.prompt;
    return d.phase === "done" ? courtyardLines.end : story.action;
  }
  function say(text = line()) {
    clearTimeout(voiceTimer);
    find("#line").textContent = text;
    sound.say(text);
  }
  function explain() {
    say();
    if (d.phase !== "math") return;
    const firstCount = d.operations;
    const prompt = q.prompt;
    clearTimeout(voiceTimer);
    voiceTimer = setTimeout(() => {
      if (
        !ready() ||
        grip ||
        d.phase !== "math" ||
        d.operations !== firstCount ||
        find("#line").textContent !== prompt
      )
        return;
      sound.say(q.gesture);
    }, 6800);
  }
  function resetGuide(delay = 850, replay = false) {
    clearTimeout(guideTimer);
    hand.replaceChildren();
    if (!ready() || grip || d.phase === "done") return;
    let step = 0;
    function show() {
      if (!ready() || grip) return;
      // After an edit let the child inspect the result. Timing depends on
      // the last gesture, never on whether a candidate answer is right.
      if (
        !replay &&
        d.phase === "math" &&
        [75, 78].includes(q.level) &&
        d.history?.length &&
        !d.retrying &&
        step === 0
      ) {
        step++;
        guideTimer = setTimeout(show, 6900);
        return;
      }
      hand.innerHTML = yardGuide(q, d, board, step++);
      guideTimer = setTimeout(show, 3700);
    }
    guideTimer = setTimeout(show, delay);
  }
  function paint(preview = d, g = null) {
    scene.innerHTML = courtyardArt(q, preview, g);
  }
  function controls() {
    const math = d.phase === "math",
      done = d.phase === "done";
    board.dataset.phase = d.phase;
    help.style.visibility = math ? "visible" : "hidden";
    help.disabled = !math;
    undo.disabled = !math || !d.history?.length;
    undo.style.visibility = undo.disabled ? "hidden" : "visible";
    const show =
      math ||
      (d.phase === "free" && d.operations > 0) ||
      (d.phase === "action" && d.actions > 0) ||
      done;
    next.style.visibility = show ? "visible" : "hidden";
    next.disabled = !show;
    next.classList.toggle(
      "yard-edited",
      math &&
        d.operations > d.startOperations &&
        d.lastSubmission !== submissionKey(d),
    );
    undo.classList.toggle("yard-retry", !undo.disabled && d.attempts > 0);
    help.classList.toggle(
      "yard-retry",
      math && d.attempts > 0 && undo.disabled,
    );
    next.classList.toggle("story-ready", show && !math);
    next.innerHTML = actionArt(math ? "confirm" : done ? "home" : "go");
    next.setAttribute("aria-label", math ? "确认" : done ? "回家" : "继续故事");
    again.hidden = !done;
    if (done) find(".yard-prize").innerHTML = gardenReward(run.reward || 0);
  }
  function flush() {
    const now = performance.now();
    if (clock) d.activeMs += Math.max(0, now - clock);
    clock = d.phase === "math" && !document.hidden ? now : 0;
  }
  async function commit(fn = save) {
    locked = true;
    const ok = await fn();
    if (!ok) failed = true;
    locked = false;
    if (dead || failed) return false;
    paint();
    controls();
    resetGuide();
    return true;
  }
  function point(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      board.getScreenCTM().inverse(),
    );
  }
  function clear() {
    const id = grip?.id;
    grip = null;
    if (id !== undefined && board.hasPointerCapture(id))
      board.releasePointerCapture(id);
  }
  function down(e) {
    if (
      !ready() ||
      grip ||
      e.button !== 0 ||
      !e.isPrimary ||
      d.phase === "done"
    )
      return;
    const el = e.target.closest("[data-yard]");
    if (!el) return;
    e.preventDefault();
    sound.unlock();
    clearTimeout(voiceTimer);
    grip = {
      id: e.pointerId,
      role: el.dataset.yard,
      index: +el.dataset.index,
      ox: +el.dataset.x,
      oy: +el.dataset.y,
      start: point(e),
      moved: false,
    };
    board.setPointerCapture(e.pointerId);
    resetGuide();
  }
  function move(e) {
    if (!grip || e.pointerId !== grip.id) return;
    const p = point(e);
    grip.moved ||= Math.hypot(p.x - grip.start.x, p.y - grip.start.y) > 10;
    const preview = previewMove(q, d, grip, p);
    paint(preview.d, preview.g);
    return preview;
  }
  async function up(e) {
    if (!ready() || grip?.id !== e.pointerId) return;
    const preview = move(e);
    clear();
    const g = preview.g;
    if (!release(q, d, preview.d, g)) {
      paint();
      resetGuide();
      if (!g.moved && ["peg", "sock", "drop", "turn"].includes(g.role)) {
        const mark = document.createElementNS(board.namespaceURI, "circle");
        for (const [k, v] of Object.entries({
          cx: g.ox,
          cy: g.oy,
          r: 29,
          stroke: "#fff7c9",
          "stroke-width": 6,
          fill: "none",
          "pointer-events": "none",
        }))
          mark.setAttribute(k, v);
        scene.append(mark);
        setTimeout(() => mark.remove(), 350);
        sound.effect("tap");
      } else if (g.moved) sound.effect("return");
      return;
    }
    const oldActions = d.actions;
    if (d.phase === "math") {
      const {
        placements,
        cups,
        side,
        pair,
        single,
        widths,
        choice,
        angles,
        gust,
        seen,
        records,
        turned,
        marks,
      } = d;
      const history = d.history || [];
      preview.d.history = [
        ...history.slice(-15),
        {
          placements,
          cups,
          side,
          pair,
          single,
          widths,
          choice,
          angles,
          gust,
          seen,
          records,
          turned,
          marks,
        },
      ];
    }
    Object.assign(d, preview.d);
    if (d.phase === "math") d.retrying = false;
    flush();
    log("exploration", {
      action: g.role,
      phase: d.phase,
      index: g.index,
      operations: d.operations,
      activeMs: Math.round(d.activeMs),
    });
    if (await commit()) {
      sound.effect("place");
      if (
        (d.phase === "free" && d.operations === 1) ||
        (d.phase === "action" && !oldActions && d.actions)
      )
        say(courtyardLines.play);
      if (d.phase === "math" && d.operations === d.startOperations + 1) {
        voiceTimer = setTimeout(() => {
          if (ready() && !grip && d.phase === "math") say(courtyardLines.check);
        }, 2400);
      }
    }
  }
  function cancel(e) {
    if (!grip || (e?.pointerId !== undefined && e.pointerId !== grip.id))
      return;
    clear();
    paint();
    resetGuide(380);
  }
  async function advance() {
    if (!ready() || grip || next.disabled) return;
    if (d.phase === "done") {
      home();
      return;
    }
    clearTimeout(voiceTimer);
    flush();
    const before = d.phase;
    if (!progress(q, d)) {
      say(courtyardLines.retry);
      resetGuide();
      return;
    }
    if (before === "free") {
      d.startOperations = d.operations;
      log("question_presented", { question: structuredClone(q) });
    } else if (before === "math") {
      const correct = d.phase === "action";
      d.retrying = !correct;
      if (correct) delete d.history;
      const { history, ...snapshot } = d;
      log("attempt", {
        question: structuredClone(q),
        answer: structuredClone(courtyardAnswer(q, d)),
        correct,
        attemptNumber: d.attempts,
        hintLevel: d.hint,
        activeMs: Math.round(d.activeMs),
        operations: d.operations - d.startOperations,
        draftSnapshot: structuredClone(snapshot),
        outcome: correct ? classify(d.attempts, d.hint) : "继续尝试",
      });
    }
    clock = 0;
    if (await commit(d.phase === "done" ? complete : save)) {
      flush();
      if (before === "math" && d.phase === "math") {
        say(courtyardLines.retry);
        if (d.history?.length)
          voiceTimer = setTimeout(() => {
            if (ready() && !grip && d.phase === "math")
              say(courtyardLines.undo);
          }, 3900);
      } else explain();
    }
  }
  bindTap(find("[data-yard-home]"), async () => {
    if (!ready() || grip) return;
    flush();
    if (await commit()) home();
  });
  bindTap(next, advance);
  bindTap(again, () => {
    if (ready() && d.phase === "done") restart();
  });
  bindTap(undo, async () => {
    if (!ready() || grip || d.phase !== "math" || !d.history?.length) return;
    clearTimeout(voiceTimer);
    flush();
    Object.assign(d, d.history.pop());
    d.operations++;
    log("exploration", {
      action: "undo",
      phase: d.phase,
      operations: d.operations,
      activeMs: Math.round(d.activeMs),
    });
    if (await commit()) {
      sound.effect("return");
      explain();
    }
  });
  bindTap(help, async () => {
    if (!ready() || grip || d.phase !== "math") return;
    if (d.hint) {
      say(story.hint);
      resetGuide(0);
      return;
    }
    flush();
    d.hint = 1;
    log("hint", {
      question: structuredClone(q),
      hintLevel: 1,
      activeMs: Math.round(d.activeMs),
    });
    if (await commit()) say(story.hint);
  });
  bindTap(find("[data-yard-listen]"), () => {
    if (!ready() || grip) return;
    explain();
    resetGuide(0, true);
  });
  function visibility() {
    clearTimeout(voiceTimer);
    flush();
    cancel();
    resetGuide();
    if (document.hidden) sound.stop();
  }
  function freeze() {
    failed = true;
    clearTimeout(voiceTimer);
    cancel();
    resetGuide();
    sound.stop();
  }
  window.addEventListener("aoao-storage-failed", freeze);
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
  };
  for (const [type, fn] of Object.entries(events))
    board.addEventListener(type, fn);
  document.addEventListener("visibilitychange", visibility, true);
  window.addEventListener("pagehide", visibility, true);
  paint();
  controls();
  resetGuide(180);
  explain();
  flush();
  return () => {
    dead = true;
    clear();
    clearTimeout(guideTimer);
    clearTimeout(voiceTimer);
    sound.stop();
    document.removeEventListener("visibilitychange", visibility, true);
    window.removeEventListener("pagehide", visibility, true);
    window.removeEventListener("aoao-storage-failed", freeze);
    for (const [type, fn] of Object.entries(events))
      board.removeEventListener(type, fn);
  };
}
