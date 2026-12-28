import { seedPrize } from "./seed-entry.js";
import * as sound from "./audio.js";
import { actionArt } from "./interaction-art.js";
import { bindTap } from "./direct-drag.js";
import { gardenReplayArt, gardenReward } from "./garden-challenge-art.js";
import { classify } from "./model.js";
import { courtyardLines } from "./courtyard-model.js";
import { excursion, milestones, mountInterlude } from "./play-interlude.js";
import { parcelBoard } from "./trip-art.js";
import { parcelDraft } from "./trip-model.js";

export function mountPlayBoard(root, options, game) {
  const { run, save, log } = options;
  // Older drafts retain their exact single-question flow.
  if (!run.questions[2]?.parcel) return mountPage(root, options, game);
  const story = game.stories[run.level];
  const night = game.key === "lantern";
  let dead = false,
    dispose;
  async function play() {
    run.adventure.excursion = excursion(run.questions[run.step]);
    if (await save()) show();
  }
  async function next() {
    delete run.adventure.excursion;
    const q = run.questions[++run.step];
    const old = run.adventure[game.key];
    const draft = run.step === 2 ? parcelDraft(q) : game.restore(q);
    if (night && run.step === 1) {
      // Preserve the actual positions, not just their count. The new
      // relationship may require the child to take something back.
      Object.assign(draft, {
        mask: q.giftStart ? 0 : old.mask,
        phase: "math",
        startOperations: 0,
      });
      if (q.needsAdjustment) draft.startingLayout = game.capture(draft);
    }
    run.adventure[run.step === 2 ? "parcel" : game.key] = draft;
    if (draft.phase === "math")
      log("question_presented", { question: structuredClone(q) });
    if (await save()) show();
  }
  function show() {
    if (dead) return;
    dispose?.();
    if (run.adventure.excursion) {
      dispose = mountInterlude(root, options, story.title, next, play);
      return;
    }
    const q = run.questions[run.step];
    const tools = q.parcel ? parcelBoard(q, story) : game;
    const mission = run.step === (night ? 0 : 1);
    dispose = mountPage(
      root,
      {
        ...options,
        play: mission ? play : null,
        nextPage: run.step < 2 ? next : null,
      },
      tools,
    );
  }
  show();
  return () => {
    dead = true;
    dispose?.();
  };
}
function mountPage(
  root,
  { run, home, save, log, complete, restart, play, nextPage },
  {
    key,
    stories,
    restore,
    answer,
    art,
    backdrop,
    guide,
    previewMove,
    release,
    progress,
    capture,
    countingGroup,
    selectSocket,
    submissionKey = (d, q) => JSON.stringify(answer(q, d)),
    afterMove,
    onHelp,
    feedback,
  },
) {
  const q = run.questions[run.questions[2]?.parcel ? run.step : 0],
    story = stories[run.level];
  const touched = new Map();
  const d = (run.adventure[key] = restore(q, run.adventure[key]));
  let dead = false,
    locked = false,
    failed = false,
    grip = null,
    guideTimer,
    clock = 0,
    voiceTimer,
    voiceVersion = 0,
    speech = Promise.resolve();
  root.innerHTML = `<section class="story-math-shell courtyard">
    <header><button data-yard-home aria-label="回家">${actionArt("home")}</button>
    <button data-yard-undo aria-label="退回上一步"><svg class="action-picture" viewBox="0 0 90 85" aria-hidden="true"><path d="M34 14L12 36L34 58M14 36H52Q82 36 75 58Q71 72 45 71" stroke="#577c76" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg></button>
    <h1>${story.title}</h1>${run.questions.length > 1 ? milestones(run.questions.length, run.step) : ""}<button data-yard-help aria-label="要一点提示">${actionArt("help")}</button>
    <button data-yard-listen aria-label="重听和看动作">${actionArt("listen")}</button></header>
    <div class="story-math-stage"><svg class="story-math-board" id="yard" viewBox="0 0 1000 480" aria-label="${story.title}">
    ${backdrop?.(q) || ""}<g id="scene"></g><g id="guide" pointer-events="none"></g></svg></div>
    <footer><p class="story-math-line" id="line"></p><span class="yard-prize"></span>
    <button data-yard-again aria-label="再玩一次" hidden>${gardenReplayArt()}</button><button id="next"></button></footer></section>`;
  const find = (sel) => root.querySelector(sel);
  const board = find("#yard"),
    scene = find("#scene"),
    hand = find("#guide"),
    next = find("#next");
  const undo = find("[data-yard-undo]");
  if (run.questions[2]?.parcel) next.before(undo);
  const help = find("[data-yard-help]"),
    again = find("[data-yard-again]");
  const ready = () => !dead && !failed && !locked && !document.hidden;
  function line() {
    if (d.phase === "free") return story.free;
    if (d.phase === "math") return q.prompt;
    return d.phase === "done" ? courtyardLines.end : story.action;
  }
  function say(text = line()) {
    cancelFollowUp();
    find("#line").textContent = text;
    speech = sound.say(text, { preserveEffects: text === courtyardLines.play });
  }
  function cancelFollowUp() {
    voiceVersion++;
    clearTimeout(voiceTimer);
  }
  function followUp(ms, callback) {
    const version = voiceVersion;
    const reading = speech;
    voiceTimer = setTimeout(async () => {
      await reading;
      if (version === voiceVersion && ready() && !grip) callback();
    }, ms);
  }
  function explain() {
    say();
    if (d.phase !== "math") return;
    const firstCount = d.operations;
    const prompt = q.prompt;
    followUp(6800, () => {
      if (
        !ready() ||
        grip ||
        d.phase !== "math" ||
        d.operations !== firstCount ||
        find("#line").textContent !== prompt
      )
        return;
      sound.say(
        key === "lantern" && q.kind === 5 && !q.giftStart
          ? "点空圈能往前走，往回拉月亮就能退回来。"
          : q.gesture,
      );
    });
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
        ([75, 78].includes(q.level) || key !== "courtyard") &&
        d.history?.length &&
        !d.retrying &&
        step === 0
      ) {
        step++;
        guideTimer = setTimeout(show, 6900);
        return;
      }
      hand.innerHTML = guide(q, d, board, step++);
      guideTimer = setTimeout(show, 3700);
    }
    guideTimer = setTimeout(show, delay);
  }
  function paint(preview = d, g = null) {
    scene.innerHTML = art(q, preview, g);
  }
  // The same completeness check drives the glow and the tap response.
  // It uses the starting layout only, never the intended answer.
  function unfinished() {
    if (d.phase !== "math") return;
    if (q.parcel && q.type === "chain" && d.places.includes(-1)) return "chain";
    if (q.giftStart && d.split.includes(-1)) return "tray";
    if (
      key === "lantern" &&
      q.stage === 2 &&
      q.needsAdjustment &&
      (!d.operations ||
        JSON.stringify(capture(d)) === JSON.stringify(d.startingLayout))
    )
      return "unchanged";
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
        !unfinished() &&
        d.operations > d.startOperations &&
        submissionKey(d, q) !== d.lastSubmission,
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
    if (done) {
      find(".yard-prize").innerHTML = gardenReward(run.reward || 0) + seedPrize(run);
      const stamps = find(".journey-stamps");
      if (stamps) {
        stamps.setAttribute("aria-label", "三幕都完成啦");
        for (const item of stamps.children) {
          item.className = "earned";
          item.textContent = "★";
        }
      }
    }
  }
  function flush() {
    const now = performance.now();
    if (clock) d.activeMs += Math.max(0, now - clock);
    clock = d.phase === "math" && !document.hidden ? now : 0;
  }
  async function commit(fn = save) {
    locked = true;
    touched.clear();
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
    cancelFollowUp();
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
    // Capture may have been released before the browser delivered gotpointercapture.
    if (!board.hasPointerCapture(e.pointerId)) {
      cancel(e);
      return;
    }
    const p = point(e);
    const threshold = grip.role === "gift" ? 17 : 10;
    grip.moved ||=
      Math.hypot(p.x - grip.start.x, p.y - grip.start.y) > threshold;
    const preview = previewMove(q, d, grip, p);
    feedback?.(q, preview.d, grip, sound);
    paint(preview.d, preview.g);
    return preview;
  }
  async function up(e) {
    if (!ready() || grip?.id !== e.pointerId) return;
    const preview = move(e);
    if (!preview) return;
    clear();
    const g = preview.g;
    if (g.role === "demo") {
      paint();
      if (!g.moved) {
        if (selectSocket?.(d, g.index)) {
          if (!(await commit())) return;
          say("点一下空圈，再选一盏灯。");
        } else explain();
        for (const part of scene.querySelectorAll(
          '[data-yard="moon"],[data-yard="fish"],[data-yard="train"],[data-yard="seal"],[data-yard="newLight"]',
        )) {
          part.animate?.([{ opacity: 0.45 }, { opacity: 1 }], {
            duration: 500,
          });
        }
      }
      resetGuide(0, true);
      return;
    }
    if (!release(q, d, preview.d, g)) {
      paint();
      resetGuide();
      if (
        !g.moved &&
        (key !== "courtyard" ||
          ["peg", "sock", "drop", "turn"].includes(g.role))
      ) {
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
        const group = countingGroup?.(d, g);
        if (group == null) sound.effect("tap");
        else {
          // A tap counts only the things the child actually touches. Tapping
          // the very last object first should never announce the group total.
          if (!touched.has(group)) touched.set(group, []);
          const items = touched.get(group);
          if (!items.includes(g.index)) items.push(g.index);
          sound.say(String(items.indexOf(g.index) + 1));
        }
      } else if (g.moved) sound.effect("return");
      return;
    }
    const oldActions = d.actions;
    if (d.phase === "math") {
      preview.d.history = [...(d.history || []).slice(-15), capture(d)];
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
      if (afterMove) afterMove(g, d, paint, sound, scene);
      else sound.effect("place");
      if (
        (d.phase === "free" && d.operations === 1) ||
        (d.phase === "action" && !oldActions && d.actions)
      )
        say(g.invite ?? courtyardLines.play);
      else if (g.invite && d.phase === "free") say(g.invite);
      if (d.phase === "math" && q.giftStart) {
        // Refer only to whether the tray is empty. Both uneven and even
        // distributions can be checked. Never suggest which plate to move.
        if (
          !d.split.includes(-1) &&
          (d.history.at(-1)?.split.includes(-1) || d.operations === 1)
        )
          followUp(1800, () => say("给小兔分好礼物，别忘了点对勾。"));
      } else if (d.phase === "math" && d.operations === d.startOperations + 1) {
        followUp(2400, () => {
          if (ready() && !grip && d.phase === "math") say(courtyardLines.check);
        });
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
    cancelFollowUp();
    flush();
    const before = d.phase;
    const pending = unfinished();
    if (pending) {
      if (pending === "chain") say("还有空圈，挂好灯再点对勾。");
      else if (pending === "tray") say(q.gesture);
      else explain();
      resetGuide(0, true);
      return;
    }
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
        answer: structuredClone(answer(q, d)),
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
    if (d.phase === "action" && play) {
      locked = true;
      await play();
      return;
    }
    if (d.phase === "done" && nextPage) {
      locked = true;
      await nextPage();
      return;
    }
    if (await commit(d.phase === "done" ? complete : save)) {
      flush();
      if (before === "math" && d.phase === "math") {
        say(courtyardLines.retry);
        if (d.history?.length)
          followUp(3900, () => {
            if (ready() && !grip && d.phase === "math")
              say(courtyardLines.undo);
          });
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
    cancelFollowUp();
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
      onHelp?.(q, d, paint);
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
    if (await commit()) {
      onHelp?.(q, d, paint);
      say(story.hint);
    }
  });
  bindTap(find("[data-yard-listen]"), () => {
    if (!ready() || grip) return;
    if (
      key === "lantern" &&
      d.phase === "free" &&
      d.compared &&
      d.discovered &&
      board.querySelector('[data-yard="veil"]')
    )
      say("点小兔，换个摆法。拉一拉云朵，看看藏了什么。");
    else explain();
    resetGuide(0, true);
  });
  function visibility() {
    cancelFollowUp();
    flush();
    cancel();
    resetGuide();
    if (document.hidden) sound.stop();
  }
  function freeze() {
    failed = true;
    cancelFollowUp();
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
    cancelFollowUp();
    sound.stop();
    document.removeEventListener("visibilitychange", visibility, true);
    window.removeEventListener("pagehide", visibility, true);
    window.removeEventListener("aoao-storage-failed", freeze);
    for (const [type, fn] of Object.entries(events))
      board.removeEventListener(type, fn);
  };
}
