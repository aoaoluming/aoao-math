import { seedPrize } from "./seed-entry.js";
import {
  isWolfLaunch,
  wolfPose,
  wolfReaction,
  movingWolfHit,
  segmentBox,
  wolfCollisionPose,
  WOLF_CRATE,
} from "./wolf-play.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { actionArt, carrotArt } from "./interaction-art.js";
import { outingDraft } from "./outing-courses.js";
import {
  beginOuting,
  finishOuting,
  moveOuting,
  tickOuting,
} from "./outing-play.js";
import {
  storyMathStories,
  storyMathLines as lines,
  storyMathDraft,
  storyMathAnswer,
  storyMathCorrect,
  actionDraft,
  chooseStoryRoute,
  clampStory as clamp,
  flightPoint,
  launchTarget,
  segmentNear,
} from "./story-math-model.js";
import {
  actionScene,
  mathScene,
  storyBackground,
  storyMathCover,
  packingScene,
  storyGuide,
  storyItem,
} from "./story-math-art.js";

export function mountStoryMath(root, { run, save, log, home, complete }) {
  const story = storyMathStories[run.level];
  const s = (run.adventure.storyMath ??= {
    version: 1,
    episode: 0,
    phase: story.route === "choose" ? "choose" : "free",
    math: {},
    actions: {},
    routes: [],
  });
  let board,
    held = null,
    flight = null,
    impact = null,
    wolfTime = 0,
    dodge = 0,
    dodgeTime = -1,
    wolfOffset = 0,
    missPause = 0,
    afterImpactTimer,
    raf,
    guideTimer,
    idleTimer,
    markTimer,
    mark = null,
    packTimer,
    packing = false,
    dead = false,
    locked = false,
    failed = false,
    last = 0,
    clock = 0;
  const q = () => run.questions[s.episode];
  const md = () => (s.math[s.episode] ??= storyMathDraft(q()));
  const ad = () => {
    const draft = (s.actions[`${s.episode}-${s.phase}`] ??= actionDraft());
    if (q()?.course) draft.outing ??= outingDraft(q());
    return draft;
  };
  const math = () => s.phase === "math";
  const active = () => !dead && !locked && !failed;
  const record = (type, data = {}) =>
    log(type, {
      adventureVersion: 5,
      beat: s.phase,
      episode: s.episode,
      questionId: q()?.id,
      ...data,
    });
  function flush() {
    if (clock && math() && !md().solved)
      md().activeMs += Math.max(0, performance.now() - clock);
    clock = !document.hidden && math() ? performance.now() : 0;
  }
  async function persist() {
    if (failed || dead) return false;
    const ok = await save();
    if (!ok) failed = true;
    return ok;
  }
  function speak(text) {
    const el = root.querySelector(".story-math-line");
    if (el) el.textContent = text;
    sound.say(text, {
      preserveEffects: !math() && isWolfLaunch(run.level, q()),
    });
  }
  const line = () =>
    s.phase === "choose"
      ? lines.choose
      : math()
        ? q().prompt
        : ad().hit
          ? lines.actionDone
          : lines[q().route];
  function operation(action, data = {}) {
    record("exploration", { action, ...data });
    persist();
  }
  function hideGuide() {
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    board?.querySelector(".story-guide")?.replaceChildren();
  }
  function guide(delay = !math() && q().route === "trail" ? 0 : 700) {
    clearTimeout(guideTimer);
    clearTimeout(idleTimer);
    guideTimer = setTimeout(() => {
      if (!dead && board && !held && !flight && !document.hidden && active())
        board.querySelector(".story-guide").innerHTML = storyGuide(
          s.phase,
          q(),
          math() ? md() : ad(),
        );
    }, delay);
    idleTimer = setTimeout(() => guide(0), 12000);
  }
  function point(e) {
    const r = board.getBoundingClientRect(),
      k = Math.min(r.width / 1000, r.height / 540);
    return {
      x: clamp((e.clientX - r.x - (r.width - k * 1000) / 2) / k, 0, 1000),
      y: clamp((e.clientY - r.y - (r.height - k * 540) / 2) / k, 0, 540),
    };
  }
  function showMark(p) {
    mark = p;
    clearTimeout(markTimer);
    markTimer = setTimeout(() => {
      mark = null;
      paint();
    }, 700);
    paint();
  }
  function footer() {
    const b = root.querySelector("[data-story-next]");
    if (b) {
      b.hidden = math() || s.phase === "choose";
      b.classList.toggle(
        "story-ready",
        !math() && (s.phase === "free" ? ad().operations > 0 : ad().hit),
      );
    }
  }
  const wolfBase = () => {
    const p = impact?.origin || wolfPose(wolfTime, dodge);
    return { ...p, x: p.x + (impact ? 0 : wolfOffset) };
  };
  const wolfTarget = () => wolfCollisionPose(wolfBase(), impact?.age ?? -1);
  function impactFeedback(action, firstHit) {
    clearTimeout(afterImpactTimer);
    // say() stops effects. Leave the actual boom intact before the next line.
    sound.stopSpeech();
    sound.effect(action === "throw_hit" ? "carrot-boom" : "carrot-thud");
    const phase = s.phase,
      episode = s.episode;
    afterImpactTimer = setTimeout(() => {
      if (
        !active() ||
        document.hidden ||
        phase !== s.phase ||
        episode !== s.episode ||
        held ||
        flight
      )
        return;
      if (s.phase === "action" && firstHit) speak(lines.actionDone);
      else if (s.phase === "free" && ad().operations === 1)
        speak(lines.freeNext);
    }, 750);
  }
  function paint() {
    if (!board || dead) return;
    board.querySelector(".story-objects").innerHTML = math()
      ? mathScene(q(), md(), held, mark)
      : actionScene(run.level, s.episode, q(), held?.outingPreview ?? ad(), {
          held,
          flight,
          wolfPose: isWolfLaunch(run.level, q()) ? wolfBase() : undefined,
          impact,
          free: s.phase === "free",
        }) +
        (packing ? packingScene(q()) : "") +
        (q().course && mark
          ? `<circle cx="${mark.x}" cy="${mark.y}" r="30" fill="none" stroke="#fff6bb" stroke-width="5" pointer-events="none"/>`
          : "");
    footer();
  }
  async function next() {
    if (!active() || held || flight) return;
    if (s.phase === "free" && ad().operations === 0) {
      guide(0);
      speak(lines[q().route]);
      return;
    }
    if (s.phase === "action" && !ad().hit) {
      guide(0);
      return;
    }
    locked = true;
    flush();
    hideGuide();
    if (s.phase === "free") s.phase = "math";
    else if (s.episode === 0) {
      s.episode = 1;
      s.phase = story.route === "choose" ? "choose" : "free";
      run.step = 1;
    } else {
      s.phase = "done";
      if (!run.settled && !(await complete())) {
        s.phase = "action";
        failed = true;
        return;
      }
    }
    if (await persist()) {
      locked = false;
      if (!dead) show();
    }
  }
  async function submit() {
    if (!active() || !math()) return;
    locked = true;
    flush();
    const d = md(),
      question = q();
    d.attempts++;
    d.solved = storyMathCorrect(question, d);
    record("attempt", {
      question: structuredClone(question),
      answer: storyMathAnswer(question, d),
      correct: d.solved,
      attemptNumber: d.attempts,
      hintLevel: d.hint ? 1 : 0,
      activeMs: Math.round(d.activeMs),
      draftSnapshot: structuredClone(d),
      strategy: "故事实物与自主计数",
      outcome: !d.solved
        ? "继续尝试"
        : d.hint
          ? "提示后完成"
          : d.attempts > 1
            ? "独立重试后答对"
            : "首次独立答对",
    });
    if (d.solved) s.phase = "action";
    if (await persist()) {
      locked = false;
      if (dead) return;
      if (d.solved) {
        show();
        packing = true;
        paint();
        clearTimeout(packTimer);
        packTimer = setTimeout(() => {
          packing = false;
          paint();
        }, 1300);
        speak(lines.packed);
        sound.effect("sparkle");
      } else {
        speak(lines.retry);
        sound.effect("return");
        paint();
        guide();
        clock = performance.now();
      }
    }
  }
  function commitMath(h, p) {
    const d = md(),
      v = { x: p.x, y: p.y - 24 };
    let changed = false;
    if (h.role === "submit") {
      if (p.y - h.start.y >= 20) {
        submit();
        return;
      }
      guide(0);
      return;
    }
    if (h.role === "align" && h.moved) {
      d.rowOffset = clamp((h.rowOffset ?? 95) + (p.x - h.start.x), -55, 140);
      if (Math.abs(d.rowOffset) < 24) d.rowOffset = 0;
      d.aligned = Math.abs(d.rowOffset) < 24;
      changed = true;
    }
    if (
      h.role === "stock" &&
      h.moved &&
      v.x >= 270 &&
      v.x <= 805 &&
      v.y >= 306 &&
      v.y <= 497 &&
      d.beads < 10
    ) {
      d.beads++;
      changed = true;
    }
    if (
      h.role === "bead" &&
      h.moved &&
      v.x >= 35 &&
      v.x <= 240 &&
      v.y >= 295 &&
      v.y <= 500
    ) {
      d.beads--;
      changed = true;
    }
    if (h.role === "snack" && h.moved) {
      const zone =
        v.y >= 70 && v.y <= 300
          ? v.x >= 235 && v.x <= 515
            ? 0
            : v.x >= 535 && v.x <= 815
              ? 1
              : -2
          : v.x < 225 && v.y < 340
            ? -1
            : -2;
      if (zone >= -1 && zone !== d.split[h.index]) {
        d.split[h.index] = zone;
        changed = true;
      }
    }
    if (!h.moved && ["bead", "snack", "count", "align"].includes(h.role)) {
      showMark(p);
      sound.effect("tap");
      operation("object_count", { role: h.role, index: h.index, point: p });
    }
    if (changed) {
      d.operations++;
      operation("answer_move", {
        role: h.role,
        index: h.index,
        point: v,
        rowOffset: d.rowOffset,
        split: q().type === "equal" ? [...d.split] : undefined,
        answer: storyMathAnswer(q(), d),
      });
      sound.effect("place");
    } else if (h.moved) sound.effect("return");
    paint();
    guide();
  }
  function down(e) {
    if (!active() || held || flight || !e.isPrimary || e.button !== 0) return;
    const target = math()
      ? e.target.closest('[data-story="snack"], [data-story="align"]') ||
        e.target.closest("[data-story]")
      : e.target.closest(
          '[data-story="aim"], [data-story="nozzle"], [data-story="boat"], [data-story="cloud"], [data-story="pump"], [data-story="reel"], [data-story="lever"], [data-story^="outing-"]',
        );
    if (!target) return;
    e.preventDefault();
    packing = false;
    sound.unlock();
    hideGuide();
    const p = point(e),
      d = math() ? md() : ad();
    held = {
      id: e.pointerId,
      role: target.dataset.story,
      index: +target.dataset.index,
      start: p,
      last: p,
      point: p,
      moved: false,
      aim: d.aim,
      rowOffset: d.rowOffset ?? 95,
      kiteY: d.kiteY,
      boatX: d.boat?.x,
      boatY: d.boat?.y,
      pumpTravel: 0,
    };
    if (!math() && q().course) {
      held.outingPreview = { ...d, outing: structuredClone(d.outing) };
      beginOuting(q(), held.outingPreview, held);
    }
    board.setPointerCapture(e.pointerId);
    if (held.outingPreview) paint();
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    const h = held,
      p = point(e);
    h.moved ||= Math.hypot(p.x - h.start.x, p.y - h.start.y) > 10;
    if (!math()) {
      const d = ad();
      if (q().course) moveOuting(q(), h.outingPreview, h, p);
      if (h.role === "aim")
        d.aim = clamp(h.aim - (p.y - h.start.y) * 0.22, 15, 70);
      if (h.role === "boat") {
        d.boat = {
          x: clamp(h.boatX + p.x - h.start.x, 110, 880),
          y: clamp(h.boatY + p.y - h.start.y, 220, 455),
        };
        const bump = [
          [430, 310],
          [590, 410],
        ].some(([x, y]) => Math.hypot(d.boat.x - x, d.boat.y - y) < 70);
        if (bump && !d.bump) sound.effect("return");
        d.bump = bump;
      }
      if (h.role === "cloud")
        d.jumpX = clamp(680 + (p.x - h.start.x) * 1.1, 390, 875);
      if (h.role === "pump") {
        p.y = clamp(p.y, 210, 365);
        h.pumpTravel += Math.abs(p.y - h.last.y);
        if (h.pumpTravel >= 55) {
          h.pumpTravel = 0;
          d.pump = Math.min(6, d.pump + 1);
          sound.effect("tap");
          if (d.pump >= 6) d.hit = true;
        }
        p.y = clamp(p.y, 210, 365);
      }
      if (h.role === "reel")
        d.kiteY = clamp(h.kiteY + (p.y - h.start.y) * 1.6, 90, 345);
    } else if (h.role === "align" && h.moved) {
      md().rowOffset = clamp(h.rowOffset + p.x - h.start.x, -55, 140);
    }
    h.point = p;
    h.last = p;
    if (h.moved) paint();
  }
  function finishAction(action, { firstHit = false } = {}) {
    const d = ad();
    d.operations++;
    operation(action, {
      route: q().route,
      hit: d.hit,
      shots: d.shots,
      control: {
        aim: d.aim,
        boat: d.boat,
        jumpX: d.jumpX,
        pump: d.pump,
        kiteY: d.kiteY,
        cable: d.cable,
        clear: [...d.clear],
        ...(d.outing ? { outing: structuredClone(d.outing) } : {}),
      },
    });
    if (
      isWolfLaunch(run.level, q()) &&
      ["throw_hit", "throw_retry"].includes(action)
    ) {
      impactFeedback(action, firstHit);
      if (d.hit && s.phase === "action") hideGuide();
      footer();
      return;
    }
    if (d.hit) sound.effect("sparkle");
    if (d.hit && s.phase === "action") {
      hideGuide();
      speak(lines.actionDone);
    } else if (s.phase === "free" && d.operations === 1) speak(lines.freeNext);
    footer();
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    move(e);
    const h = held;
    held = null;
    if (board.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    if (math()) {
      commitMath(h, h.point);
      return;
    }
    const d = ad();
    if (q().course) {
      if (h.role === "outing-count") {
        if (!h.moved) showMark(h.point);
        return;
      }
      if (finishOuting(q(), h.outingPreview, h)) {
        d.outing = h.outingPreview.outing;
        d.hit = h.outingPreview.hit;
        finishAction(h.role);
      }
      paint();
      guide();
      return;
    }
    d.bump = false;
    if (h.role === "aim" && !h.moved) {
      paint();
      guide(0);
      return;
    }
    if (h.role === "aim" && h.moved) {
      d.shots++;
      flight = {
        kind: "launch",
        time: 0,
        last: { x: 220, y: 390 },
        point: { x: 220, y: 390 },
        aim: d.aim,
      };
      clearTimeout(afterImpactTimer);
      dodgeTime = -1;
      if (isWolfLaunch(run.level, q())) sound.stopSpeech();
      else sound.stop();
      sound.effect(isWolfLaunch(run.level, q()) ? "carrot-launch" : "slide");
    } else if (h.role === "cloud" && h.moved) {
      flight = {
        kind: "jump",
        time: 0,
        point: { x: 225, y: 390 },
        to: d.jumpX,
      };
      sound.effect("slide");
    } else {
      if (h.role === "boat" && d.boat.x >= 770 && Math.abs(d.boat.y - 275) < 80)
        d.hit = true;
      finishAction(h.role);
      paint();
      guide();
    }
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    if (math() && h.role === "align") md().rowOffset = h.rowOffset;
    if (board?.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    if (!math()) {
      ad().bump = false;
      persist();
    }
    paint();
    guide(700);
  }
  function tick(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (board && !document.hidden && active() && !math()) {
      const d = ad();
      let dirty = false;
      const oldWolfTarget = isWolfLaunch(run.level, q()) ? wolfTarget() : null;
      if (oldWolfTarget) {
        if (impact) {
          impact.age += dt;
          impact.blastAge += dt;
          if (impact.age >= 2.1) {
            wolfOffset = impact.origin.x - wolfPose(wolfTime, 0).x;
            impact = null;
            dodge = 0;
          }
        } else {
          if (missPause > 0) missPause -= dt;
          else wolfTime += dt;
          wolfOffset *= Math.exp(-dt * 5);
          if (
            flight &&
            flight.kind === "launch" &&
            d.shots % 3 === 1 &&
            !d.lastMiss &&
            dodgeTime < 0 &&
            Math.hypot(
              flight.point.x - oldWolfTarget.x,
              flight.point.y - oldWolfTarget.y,
            ) < 175
          )
            dodgeTime = 0;
          if (dodgeTime >= 0) {
            dodgeTime += dt;
            dodge = Math.sin(Math.PI * Math.min(1, dodgeTime / 0.34));
          }
        }
        dirty = true;
      }
      if (
        q()?.course &&
        held &&
        tickOuting(q(), held.outingPreview, held, dt)
      ) {
        dirty = true;
        if (held.newCatch) {
          held.newCatch = false;
          sound.effect("place");
        }
      }
      if (flight) {
        flight.time += dt;
        dirty = true;
        if (flight.kind === "launch") {
          const p = flightPoint(flight.aim, flight.time),
            target = oldWolfTarget
              ? wolfTarget()
              : launchTarget(run.level, s.episode, q());
          const blocked =
            run.level === 34 && segmentBox(flight.last, p, WOLF_CRATE);
          const hit = oldWolfTarget
            ? movingWolfHit(flight.last, p, oldWolfTarget, target)
            : segmentNear(
                flight.last,
                p,
                target,
                Math.min(target.rx, target.ry),
              );
          flight.point = p;
          flight.last = p;
          if (hit || blocked || p.y > 470 || p.x > 980) {
            const landed = hit && !blocked,
              firstHit = landed && !d.hit;
            if (landed) {
              d.hit = true;
              if (oldWolfTarget) {
                const origin = wolfBase();
                impact = impact
                  ? {
                      ...impact,
                      age: impact.age > 0.75 ? 0.1 : impact.age,
                      blastAge: 0,
                      point: { x: p.x, y: p.y },
                    }
                  : {
                      age: 0,
                      blastAge: 0,
                      origin: { ...origin },
                      point: { x: p.x, y: p.y },
                    };
                wolfOffset = 0;
              }
            }
            if (oldWolfTarget) {
              d.lastMiss = !landed;
              if (!landed) missPause = 0.65;
            }
            flight = null;
            finishAction(landed ? "throw_hit" : "throw_retry", { firstHit });
            guide();
          }
        } else {
          const t = Math.min(1, flight.time / 1.15);
          flight.point = {
            x: 225 + (flight.to - 225) * t,
            y: 390 - 900 * t * (1 - t),
          };
          if (t >= 1) {
            if (Math.abs(flight.to - 785) <= 105) d.hit = true;
            flight = null;
            finishAction(d.hit ? "jump_land" : "jump_retry");
            guide();
          }
        }
      }
      if (held?.role === "nozzle") {
        [
          [510, 220],
          [670, 335],
          [830, 205],
        ].forEach(([x, y], i) => {
          if (Math.hypot(held.point.x - x, held.point.y - y) < 95)
            d.clear[i] = Math.min(1, d.clear[i] + dt * 0.9);
        });
        if (d.clear.every((n) => n >= 1)) d.hit = true;
        dirty = true;
      }
      if (held?.role === "reel") {
        [150, 300].forEach((y, i) => {
          if (Math.abs(d.kiteY - y) < 43)
            d.clear[i] = Math.min(1, d.clear[i] + dt * 2);
        });
        if (d.clear.slice(0, 2).every((n) => n >= 1)) d.hit = true;
        dirty = true;
      }
      if (held?.role === "lever" && held.point.y - held.start.y > 25) {
        d.cable = Math.min(1, d.cable + dt * 0.27);
        if (d.cable >= 1) d.hit = true;
        dirty = true;
      }
      if (dirty) paint();
    }
    raf = requestAnimationFrame(tick);
  }
  function clear() {
    clearTimeout(packTimer);
    clearTimeout(afterImpactTimer);
    impact = null;
    wolfTime = 0;
    wolfOffset = 0;
    dodge = 0;
    dodgeTime = -1;
    missPause = 0;
    packing = false;
    hideGuide();
    clearTimeout(markTimer);
    if (held && board?.hasPointerCapture(held.id))
      board.releasePointerCapture(held.id);
    held = null;
    flight = null;
    board = null;
    mark = null;
  }
  function show() {
    clear();
    if (dead) return;
    if (s.phase === "done") {
      root.innerHTML = `<section class="weekend-ending story-math-ending"><h1>${story.ending}</h1><div class="weekend-result-art">${storyMathCover(run.level)}</div><div class="reward-carrots">${Array.from({ length: run.reward || 0 }, carrotArt).join("")}${seedPrize(run)}</div><button data-story-home>${actionArt("home")}回家看看月团团</button></section>`;
      bindTap(root.querySelector("[data-story-home]"), home);
      speak(story.ending);
      return;
    }
    root.innerHTML = `<section class="story-math-shell"><header><button data-story-home aria-label="回家">${actionArt("home")}</button><h1>${story.title}</h1><div class="story-math-progress" aria-label="第${s.episode + 1}段故事">${[0, 1].map((i) => `<i class="${i <= s.episode ? "lit" : ""}"></i>`).join("")}</div><button data-story-help aria-label="请求数学提示" ${!math() ? "hidden" : ""}>${actionArt("help")}</button><button data-story-repeat aria-label="重听题目并看动作示范">${actionArt("listen")}</button></header><div class="story-math-stage">${s.phase === "choose" ? `<div class="story-route-choices">${["launch", "spray", "jump"].map((r, i) => `<button data-story-route="${r}" ${s.routes.includes(r) ? "disabled" : ""} aria-label="${["投掷", "喷水", "跳云垫"][i]}">${storyMathCover([33, 36, 38][i])}${r === ["launch", "spray", "jump"].find((x) => !s.routes.includes(x)) ? '<span class="story-choice-hand" aria-hidden="true">☝</span>' : ""}</button>`).join("")}</div>` : `<svg class="story-math-board" viewBox="0 0 1000 540" aria-label="${math() ? "可数实物和可撤回答案" : "手控故事场景"}">${storyBackground(q().route)}<g class="story-objects"></g><g class="story-guide" pointer-events="none"></g></svg>`}</div><footer><p class="story-math-line"></p><button data-story-next aria-label="继续故事">${actionArt("go")}</button></footer></section>`;
    bindTap(root.querySelector("[data-story-home]"), async () => {
      if (locked || failed) return;
      if (held) cancel({ pointerId: held.id });
      flight = null;
      flush();
      if (await persist()) home();
    });
    bindTap(root.querySelector("[data-story-repeat]"), () => {
      if (!active()) return;
      speak(line());
      if (math()) sound.say(q().prompt);
      guide(0);
    });
    bindTap(root.querySelector("[data-story-help]"), () => {
      if (!active() || !math()) return;
      md().hint = true;
      record("hint_requested", {
        question: structuredClone(q()),
        hintLevel: 1,
      });
      persist();
      paint();
      speak(lines.hint);
    });
    bindTap(root.querySelector("[data-story-next]"), next);
    root.querySelectorAll("[data-story-route]").forEach((el) =>
      bindTap(el, async () => {
        if (!active() || el.disabled) return;
        locked = true;
        const r = el.dataset.storyRoute;
        chooseStoryRoute(run, s.episode, r);
        s.routes.push(r);
        s.phase = "free";
        record("exploration", { action: "route_choice", route: r });
        if (await persist()) {
          locked = false;
          if (!dead) show();
        }
      }),
    );
    board = root.querySelector(".story-math-board");
    if (board) {
      for (const [name, fn] of Object.entries({
        pointerdown: down,
        pointermove: move,
        pointerup: up,
        pointercancel: cancel,
        lostpointercapture: cancel,
      }))
        board.addEventListener(name, fn);
      paint();
      guide();
    }
    flush();
    speak(line());
    persist();
  }
  const suspend = () => {
    if (failed || dead || locked) return;
    flush();
    clearTimeout(afterImpactTimer);
    sound.stop();
    if (held) cancel({ pointerId: held.id });
    // Keep transient flight/reaction while this page is hidden; RAF already pauses.
    // Navigation/reload still restores the same solved parcel to the hand.
    persist();
    last = 0;
    if (!document.hidden) {
      paint();
      guide();
    }
  };
  document.addEventListener("visibilitychange", suspend);
  window.addEventListener("pagehide", suspend);
  show();
  raf = requestAnimationFrame(tick);
  return () => {
    flush();
    dead = true;
    clear();
    cancelAnimationFrame(raf);
    sound.stop();
    document.removeEventListener("visibilitychange", suspend);
    window.removeEventListener("pagehide", suspend);
  };
}
