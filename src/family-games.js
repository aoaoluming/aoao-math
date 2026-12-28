import { seedPrize } from "./seed-entry.js";
import { gardenReward, gardenReplayArt } from "./garden-challenge-art.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { actionArt } from "./interaction-art.js";
import {
  familyStories,
  familyState,
  familyMathDraft,
  familyMathAnswer,
  familyMathCorrect,
  familyActionDraft,
  familyLines,
} from "./family-games-model.js";
import {
  familyActionArt,
  familyMathArt,
  familyGuide,
  familyItem,
} from "./family-games-art.js";
import {
  beginFamilyAction,
  moveFamilyAction,
  tickFamilyAction,
  finishFamilyAction,
} from "./family-games-actions.js";
export function mountFamilyGames(
  root,
  { run, save, log, home, complete, restart },
) {
  const story = familyStories[run.level],
    s = familyState(run);
  let board,
    held = null,
    dead = false,
    failed = false,
    locked = false,
    raf,
    last = 0,
    time = 0,
    clock = 0,
    guideTimer,
    markTimer,
    voiceTimer,
    mark = null;
  const q = () => run.questions[s.episode],
    math = () => s.phase === "math",
    active = () => !dead && !failed && !locked;
  const md = () => (s.math[s.episode] ??= familyMathDraft(q())),
    key = () => `${s.episode}-${s.phase}`,
    ad = () => {
      if (!s.actions[key()]) {
        const d = familyActionDraft(q(), s.phase === "free");
        d.previousCatch = s.actions[`${s.episode}-free`]?.count || 0;
        s.actions[key()] = d;
      }
      return s.actions[key()];
    };
  function flush() {
    if (clock && math())
      md().activeMs += Math.max(0, performance.now() - clock);
    clock = !document.hidden && math() ? performance.now() : 0;
  }
  async function persist() {
    if (dead || failed) return false;
    const ok = await save();
    if (dead) return false;
    if (!ok) failed = true;
    return ok;
  }
  function say(text) {
    const line = root.querySelector(".family-line");
    if (line) line.textContent = text;
    sound.say(text, { preserveEffects: !math() && q().route === "music" });
  }
  function line() {
    return math()
      ? q().prompt
      : ad().done && s.phase === "action"
        ? familyLines.actionDone
        : familyLines[q().route];
  }
  function guide(delay = 800) {
    clearTimeout(guideTimer);
    guideTimer = setTimeout(() => {
      if (board && active() && !held)
        board.querySelector(".family-guide").innerHTML = familyGuide(
          q(),
          math() ? md() : ad(),
          s.phase,
        );
    }, delay);
  }
  function footer() {
    const button = root.querySelector("[data-family-next]");
    if (button) {
      button.hidden = math();
      button.classList.toggle(
        "story-ready",
        !math() && (s.phase === "free" ? ad().operations > 0 : ad().done),
      );
    }
  }
  function paint() {
    if (!board || dead) return;
    board.querySelector(".family-world").innerHTML =
      (math()
        ? familyMathArt(q(), md(), held)
        : familyActionArt(q(), held?.preview || ad(), held, time)) +
      (mark
        ? `<circle cx="${mark.x}" cy="${mark.y}" r="31" fill="none" stroke="#fff2ae" stroke-width="5"/>`
        : "");
    footer();
  }
  function show() {
    if (dead) return;
    clearTimeout(guideTimer);
    clearTimeout(markTimer);
    mark = null;
    held = null;
    last = 0;
    time = 0;
    clock = 0;
    if (s.phase === "done") {
      root.innerHTML = `<section class="family-ending"><header><button data-family-home aria-label="回家">${actionArt("home")}</button><h1>${story.title}</h1></header><svg viewBox="0 0 1000 540">${familyActionArt(q(), s.actions[`${s.episode}-action`] || familyActionDraft(q()), null, 0)}</svg><div class="family-result"><p>和家人一起做好啦！</p>${gardenReward(run.reward || 0)}<p>🥕 +${run.reward || 0}${seedPrize(run)}</p><div><button data-family-home aria-label="回家找月团团">${actionArt("home")}</button><button data-family-restart aria-label="重新玩">${gardenReplayArt()}</button></div></div></section>`;
      board = null;
      root
        .querySelectorAll("[data-family-home]")
        .forEach((el) => bindTap(el, home));
      bindTap(root.querySelector("[data-family-restart]"), restart);
      say(familyLines.ending);
      return;
    }
    root.innerHTML = `<section class="story-math-shell family-games"><header><button data-family-home aria-label="回家">${actionArt("home")}</button><h1>${story.title}</h1><div class="story-math-progress">${[0, 1].map((i) => `<i class="${i <= s.episode ? "lit" : ""}"></i>`).join("")}</div><button data-family-repeat aria-label="重听题目和看手势">${actionArt("listen")}</button></header><div class="story-math-stage"><svg class="story-math-board family-board" viewBox="0 0 1000 540"><g class="family-world"></g><g class="family-guide" pointer-events="none"></g></svg></div><footer><p class="family-line"></p><button data-family-next aria-label="继续故事">${actionArt("go")}</button></footer></section>`;
    board = root.querySelector(".family-board");
    bindTap(root.querySelector("[data-family-home]"), async () => {
      if (!active()) return;
      flush();
      if (held) cancel({ pointerId: held.id });
      if (await persist()) home();
    });
    bindTap(root.querySelector("[data-family-repeat]"), () => {
      if (active()) {
        say(line());
        guide(0);
      }
    });
    bindTap(root.querySelector("[data-family-next]"), next);
    for (const [type, fn] of Object.entries({
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: cancel,
      lostpointercapture: cancel,
    }))
      board.addEventListener(type, fn);
    paint();
    footer();
    say(line());
    guide(250);
    flush();
  }
  async function next() {
    if (!active() || held || math()) return;
    if (
      (s.phase === "free" && !ad().operations) ||
      (s.phase === "action" && !ad().done)
    ) {
      guide(0);
      say(line());
      return;
    }
    locked = true;
    flush();
    if (s.phase === "free") s.phase = "math";
    else if (s.episode === 0) {
      s.episode = 1;
      run.step = 1;
      s.phase = "free";
    } else s.phase = "done";
    const ok = s.phase === "done" ? await complete() : await persist();
    if (ok) {
      locked = false;
      show();
    } else failed = true;
  }
  function point(e) {
    const r = board.getBoundingClientRect(),
      k = Math.min(r.width / 1000, r.height / 540);
    return {
      x: Math.max(
        0,
        Math.min(1000, (e.clientX - r.x - (r.width - k * 1000) / 2) / k),
      ),
      y: Math.max(
        0,
        Math.min(540, (e.clientY - r.y - (r.height - k * 540) / 2) / k),
      ),
    };
  }
  function down(e) {
    if (!active() || held || !e.isPrimary || e.button !== 0) return;
    const role = math()
      ? e.target.closest(
          "[data-family-stock],[data-family-value],[data-family-snack],[data-family-confirm],[data-family-count]",
        )
      : e.target.closest("[data-family-role]");
    if (!role) return;
    e.preventDefault();
    sound.unlock();
    if (!math() && q().route === "music") {
      clearTimeout(voiceTimer);
      sound.stopSpeech();
    }
    clearTimeout(guideTimer);
    board.querySelector(".family-guide").replaceChildren();
    const p = point(e);
    let type = role.dataset.familyRole,
      index = +(role.dataset.index || 0);
    if (math()) {
      type = role.hasAttribute("data-family-stock")
        ? "stock"
        : role.hasAttribute("data-family-value")
          ? "value"
          : role.hasAttribute("data-family-snack")
            ? "snack"
            : role.hasAttribute("data-family-confirm")
              ? "confirm"
              : "count";
      index = +(
        role.dataset.familyValue ??
        role.dataset.familySnack ??
        role.dataset.familyCount ??
        0
      );
    }
    held = {
      id: e.pointerId,
      role: type,
      index,
      start: p,
      last: p,
      point: p,
      moved: false,
    };
    if (!math()) {
      held.preview = structuredClone(ad());
      beginFamilyAction(q(), held.preview, held);
    }
    board.setPointerCapture(e.pointerId);
    if (held.note !== undefined) {
      sound.effect(`family-note-${held.note}`);
      delete held.note;
    }
    paint();
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    const p = point(e);
    held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 10;
    held.point = p;
    if (!math()) moveFamilyAction(q(), held.preview, held, p);
    if (held.note !== undefined) {
      sound.effect(`family-note-${held.note}`);
      delete held.note;
    }
    held.last = p;
    paint();
  }
  async function submit() {
    if (!active() || !math()) return;
    locked = true;
    flush();
    const d = md();
    d.attempts++;
    d.solved = familyMathCorrect(q(), d);
    log("attempt", {
      question: structuredClone(q()),
      answer: familyMathAnswer(q(), d),
      correct: d.solved,
      attemptNumber: d.attempts,
      hintLevel: 0,
      activeMs: Math.round(d.activeMs),
      strategy: "实物摆放与明确确认",
      outcome: !d.solved
        ? "继续尝试"
        : d.attempts > 1
          ? "独立重试后答对"
          : "独立首次答对",
    });
    if (d.solved) s.phase = "action";
    if (await persist()) {
      locked = false;
      if (d.solved) {
        show();
        say(familyLines.correct);
      } else {
        paint();
        say(familyLines.wrong);
        guide();
        flush();
      }
    }
  }
  async function commitMath(h) {
    const d = md(),
      p = { x: h.point.x, y: Math.max(40, Math.min(500, h.point.y - 50)) };
    if (h.role === "confirm") {
      if (!h.moved) submit();
      return;
    }
    if (!h.moved) {
      if (h.role === "count" && h.index < 0) return;
      if (["count", "value", "snack"].includes(h.role)) {
        let n = h.index + 1;
        if (h.role === "snack") {
          const side = d.split[h.index];
          n =
            d.split
              .map((v, i) => (v === side ? i : -1))
              .filter((i) => i >= 0)
              .indexOf(h.index) + 1;
        }
        if (q().type === "missing" && h.role === "value")
          n = q().a + h.index + 1;
        sound.say(String(n));
        mark = h.point;
        clearTimeout(markTimer);
        markTimer = setTimeout(() => {
          mark = null;
          paint();
        }, 500);
        paint();
      }
      return;
    }
    let changed = false;
    if (q().type === "equal" && h.role === "snack") {
      const side =
        p.y > 300 && p.y < 485
          ? p.x > 305 && p.x < 560
            ? 0
            : p.x > 605 && p.x < 865
              ? 1
              : -1
          : -1;
      d.split[h.index] = side;
      changed = true;
    } else if (
      h.role === "stock" &&
      (q().type === "missing"
        ? p.x > 300 && p.x < 875 && p.y > 65 && p.y < 275
        : p.x > 430 && p.x < 860 && p.y > 305 && p.y < 510) &&
      d.values.length < 10
    ) {
      d.values.push(1);
      changed = true;
    } else if (h.role === "value" && Math.hypot(p.x - 342, p.y - 400) < 72) {
      d.values.splice(h.index, 1);
      changed = true;
    }
    if (changed) {
      d.operations++;
      log("exploration", {
        action: "family_answer_move",
        questionId: q().id,
        answer: familyMathAnswer(q(), d),
      });
      sound.effect("place");
      locked = true;
      if (await persist()) locked = false;
    } else sound.effect("return");
    paint();
    guide();
  }
  async function up(e) {
    if (held?.id !== e.pointerId) return;
    move(e);
    const h = held;
    held = null;
    if (board.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    if (math()) {
      commitMath(h);
      return;
    }
    if (
      !h.moved &&
      ["bead-existing", "block-existing", "count", "pancake-existing"].includes(
        h.role,
      )
    ) {
      sound.say(
        String(
          h.role === "pancake-existing" ? (h.index % 10) + 1 : h.index + 1,
        ),
      );
      paint();
      guide();
      return;
    }
    const beforeDone = ad().done,
      d = h.preview,
      changed = finishFamilyAction(q(), d, h);
    if (changed) {
      s.actions[key()] = d;
      locked = true;
      log("exploration", {
        action: "family_play",
        route: q().route,
        count: d.count,
        done: d.done,
      });
      if (await persist()) {
        locked = false;
        if (d.done && !beforeDone && s.phase === "action")
          say(familyLines.actionDone);
        else if (s.phase === "free" && d.operations === 1) {
          if (q().route === "music")
            voiceTimer = setTimeout(() => {
              if (active() && !held) say(familyLines.freeNext);
            }, 350);
          else say(familyLines.freeNext);
        }
        if (q().route !== "music") sound.effect(h.success ? "place" : "slide");
      }
    }
    if (h.moved && !changed) sound.effect("return");
    paint();
    guide();
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    if (board?.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    paint();
    guide(700);
  }
  function tick(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (board && !math() && !document.hidden && active()) {
      time += dt;
      const d = held?.preview || ad(),
        before = d.count,
        wasDone = d.done;
      tickFamilyAction(q(), d, held, dt, time);
      if (held?.newCatch) {
        held.newCatch = false;
        sound.effect("pickup");
      }
      if (!held && (before !== d.count || (d.done && !wasDone))) {
        log("exploration", {
          action: "family_coast",
          route: q().route,
          count: d.count,
        });
        locked = true;
        persist().then((ok) => {
          if (ok) locked = false;
        });
        sound.effect("place");
        if (d.done && !wasDone && s.phase === "action")
          say(familyLines.actionDone);
      }
      paint();
    }
    raf = requestAnimationFrame(tick);
  }
  function suspend() {
    if (dead || failed) return;
    flush();
    if (held) cancel({ pointerId: held.id });
    sound.stop();
    last = 0;
    persist();
    if (!document.hidden) {
      flush();
      paint();
      guide();
    }
  }
  document.addEventListener("visibilitychange", suspend);
  window.addEventListener("pagehide", suspend);
  show();
  raf = requestAnimationFrame(tick);
  return () => {
    flush();
    dead = true;
    clearTimeout(guideTimer);
    clearTimeout(markTimer);
    clearTimeout(voiceTimer);
    if (held) cancel({ pointerId: held.id });
    cancelAnimationFrame(raf);
    sound.stop();
    document.removeEventListener("visibilitychange", suspend);
    window.removeEventListener("pagehide", suspend);
  };
}
