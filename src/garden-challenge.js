import { seedPrize } from "./seed-entry.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { actionArt, gestureHand } from "./interaction-art.js";
import {
  gardenState,
  currentGardenQuestion,
  countGardenCarrot,
  answerGarden,
  resolveGardenThrow,
  nextGardenQuestion,
  gardenLines,
  GARDEN_TITLE,
} from "./garden-challenge-model.js";
import {
  gardenWorld,
  gardenHud,
  gardenMath,
  gardenReward,
  gardenTheft,
  gardenReplayArt,
} from "./garden-challenge-art.js";
import {
  wolfPose,
  wolfReaction,
  wolfCollisionPose,
  movingWolfHit,
} from "./wolf-play.js";
import { flightPoint } from "./story-math-model.js";
import { isNewCheckpoint, reviewTitle, paradeNames } from "./course.js";
import { paradeInstruction, shortRules, paradeLines } from "./parade-model.js";
import { mountParade, paradeEnding } from "./parade-ui.js";
import { routesFor } from "./checkpoint-model.js";
import { checkpointMath, gateRound } from "./checkpoint-art.js";
import {
  createMission,
  mountMission,
  missionLine,
  missionMarkup,
} from "./mission.js";
export function mountGardenChallenge(
  root,
  { run, save, log, home, complete, fail, restart },
) {
  const s = gardenState(run);
  const review = isNewCheckpoint(run.level);
  const chapterTitle = review ? reviewTitle(run.level) : GARDEN_TITLE;
  const parade = () => s.parade && !s.slingOnly;
  const rules = review
    ? "守住四根胡萝卜。答对就能出发，每站帮两次忙。最后去赶走大灰狼！"
    : gardenLines.intro;
  let mission, battle;
  let board,
    held = null,
    flight = null,
    impact = null,
    walk = 0,
    offset = 0,
    dodge = 0,
    dodgeAge = -1,
    age = 0,
    last = 0,
    raf,
    dead = false,
    locked = false,
    failed = false,
    clock = 0,
    generation = 0,
    mark = null,
    markTimer;
  const active = () => !dead && !failed && !locked && !document.hidden;
  const q = () => currentGardenQuestion(run);
  function prepareTask() {
    if (!review || s.phase !== "loaded" || s.slingOnly || s.parade) return;
    const route = routesFor(run.level)[Math.floor(s.hits / 2)];
    if (route !== "launch")
      s.mission ??= createMission(
        route,
        run.level + q().variant + s.index,
        true,
      );
  }
  const base = () =>
    impact?.origin || {
      ...wolfPose(walk, dodge),
      x: wolfPose(walk, dodge).x + offset,
    };
  const target = () => wolfCollisionPose(base(), impact?.age ?? -1);
  function flush() {
    if (clock && s.phase === "question")
      s.activeMs += Math.max(0, performance.now() - clock);
    clock =
      !document.hidden && s.phase === "question" && !battle?.opening
        ? performance.now()
        : 0;
  }
  async function persist() {
    if (dead || failed) return false;
    const ok = await save();
    if (!ok) failed = true;
    return ok;
  }
  function say(text, preserve = false) {
    generation++;
    sound.say(text, { preserveEffects: preserve });
    const line = root.querySelector(".garden-line");
    if (line) line.textContent = text;
  }
  function paint() {
    if (!board || dead || held?.role === "answer" || mission) return;
    if (battle) {
      if (s.phase === "question") battle.math(q(), mark);
      return;
    }
    board.dataset.gardenPhase = s.phase;
    board.toggleAttribute(
      "data-count-carrots",
      review && s.phase === "question" && ["add", "subtract"].includes(q().op),
    );
    board.querySelector(".garden-world").innerHTML =
      gardenWorld(s, { pose: base(), impact, flight, held, stealAge: age }) +
      (s.phase === "question"
        ? review
          ? checkpointMath(q(), s.counted)
          : gardenMath(q())
        : "") +
      gardenHud(s) +
      (review ? gateRound(s) : "") +
      gardenTheft(s, { pose: base(), stealAge: age }) +
      (mark
        ? `<circle cx="${mark.x}" cy="${mark.y}" r="32" fill="none" stroke="#fff2a8" stroke-width="5"/>`
        : "");
    const guide = board.querySelector(".garden-guide");
    if (s.phase === "loaded" && !held && !flight) {
      if (!guide.firstChild) guide.innerHTML = gestureHand(220, 390, 0, -65);
    } else if (guide.firstChild) guide.replaceChildren();
  }
  function show(narrate = true) {
    mission?.dispose();
    mission = null;
    battle = null;
    const title = parade() ? paradeNames[s.parade.kind] : chapterTitle;
    clearTimeout(markTimer);
    mark = null;
    held = null;
    flight = null;
    age = 0;
    last = 0;
    clock = 0;
    if (["won", "lost"].includes(s.phase)) {
      const won = s.phase === "won";
      const finale = parade()
        ? paradeEnding(s, won)
        : gardenWorld(
            { ...s, phase: won ? "hit" : "steal" },
            {
              pose: wolfPose(0),
              impact: won
                ? {
                    age: 1,
                    origin: wolfPose(0),
                    point: { x: 780, y: 330 },
                    blastAge: 1,
                  }
                : null,
              stealAge: 1.3,
            },
          ) +
          gardenHud(s) +
          (!won
            ? gardenTheft({ ...s, phase: "steal" }, { stealAge: 1.3 })
            : "");
      root.innerHTML = `<section class="garden-ending"><header><button data-garden-home aria-label="回家">${actionArt("home")}</button><h1>${title}</h1></header><svg viewBox="0 0 1000 540">${finale}</svg><div class="garden-result"><p>${won ? "菜园守住啦！" : "这次没守住，再来吧！"}</p><p>${won ? `🥕 +${run.reward || 0}${seedPrize(run)}` : "+0"}</p>${gardenReward(won ? run.reward || 0 : 0)}<div class="garden-result-actions"><button data-garden-home aria-label="回家找月团团">${actionArt("home")}</button><button data-garden-restart aria-label="重新挑战">${gardenReplayArt()}</button></div></div></section>`;
      board = null;
      root
        .querySelectorAll("[data-garden-home]")
        .forEach((b) => bindTap(b, home));
      bindTap(root.querySelector("[data-garden-restart]"), restart);
      if (narrate)
        say(
          !won
            ? gardenLines.lost
            : review
              ? parade()
                ? paradeLines.done
                : "三轮都完成啦，菜园守住啦！"
              : gardenLines.win,
        );
      return;
    }
    root.innerHTML = `<section class="story-math-shell garden-challenge"><header><button data-garden-home aria-label="回家">${actionArt("home")}</button><h1>${title}</h1><button data-garden-rules aria-label="重听规则">?</button><button data-garden-repeat aria-label="重听题目">${actionArt("listen")}</button></header><div class="story-math-stage"><svg class="story-math-board garden-board" viewBox="0 0 1000 540" aria-label="${review ? "三轮守护，每轮完成两次" : "保护四根胡萝卜，命中六次获胜"}"><g class="garden-world"></g><g class="garden-guide" pointer-events="none"></g></svg></div><footer><p class="garden-line"></p></footer></section>`;
    board = root.querySelector(".garden-board");
    const intro = parade() && s.phase === "question" && s.parade.intro;
    if (review && s.phase === "question" && !intro) {
      const control = document.createElement("button");
      control.dataset.guardMode = "";
      control.setAttribute("aria-pressed", String(!!s.slingOnly));
      const change = s.parade
        ? s.slingOnly
          ? "换回来"
          : "经典投弹"
        : s.slingOnly
          ? "换动作"
          : "只投弹";
      control.setAttribute("aria-label", change);
      control.innerHTML = `<svg viewBox="0 0 64 48" fill="none" stroke="#67495b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
        s.slingOnly
          ? '<path d="M6 15h44L39 5M58 33H14l11 10" stroke="#288478" stroke-width="6"/><circle cx="9" cy="33" r="6" fill="#ee7769"/>'
          : '<path d="M9 30Q29 -3 57 19" stroke-dasharray="3 7"/><circle cx="13" cy="34" r="10" fill="#ed9561"/><circle cx="13" cy="34" r="4" fill="#fff5cd"/><path d="M53 28h8v13H45v-9Z" fill="#a690cf"/><path d="M46 26l2 -7 7 7 5 -7 1 11" fill="#a690cf"/>'
      }</svg>${change}`;
      if (s.parade) {
        control.dataset.paradeMode = "";
        root.querySelector("header h1").before(control);
      } else root.querySelector("[data-garden-rules]").before(control);
      bindTap(
        control,
        async () => {
          if (!active() || held) return;
          flush();
          locked = true;
          s.slingOnly = !s.slingOnly;
          if (s.parade) s.parade.intro = false;
          if (await persist()) {
            locked = false;
            show(false);
            say(
              s.parade
                ? s.slingOnly
                  ? paradeLines.classic
                  : shortRules[s.parade.kind]
                : s.slingOnly
                  ? "答对一次，投一次萝卜弹。"
                  : rules,
            );
          }
        },
        { requireInside: true },
      );
    }
    bindTap(root.querySelector("[data-garden-home]"), async () => {
      if (!active() || held || mission?.engaged() || battle?.engaged()) return;
      locked = true;
      flush();
      flight = null;
      if (await persist()) home();
    });
    bindTap(root.querySelector("[data-garden-rules]"), () => {
      if (active() && parade()) {
        battle.teach();
        say(shortRules[s.parade.kind], true);
        return;
      }
      if (active())
        say(
          s.slingOnly
            ? "答对一次，投一次萝卜弹。每轮守住两次，三轮就赢啦！"
            : rules,
        );
    });
    bindTap(root.querySelector("[data-garden-repeat]"), () => {
      if (active() && battle && (s.phase === "loaded" || battle.opening)) {
        if (battle.opening) return revealQuestion();
        battle.teach();
        say(paradeInstruction(s.parade));
        return;
      }
      if (active() && mission) {
        mission.teach();
        say(missionLine(s.mission));
        return;
      }
      if (active())
        say(
          s.phase === "question"
            ? q().prompt
            : s.phase === "loaded"
              ? gardenLines.loaded
              : gardenLines[s.phase === "steal" ? "wrong" : s.phase] ||
                gardenLines.intro,
          true,
        );
    });
    prepareTask();
    if (s.mission && ["loaded", "hit"].includes(s.phase)) {
      board.dataset.gardenPhase = s.phase;
      board.dataset.route = s.mission.route;
      board.querySelector(".garden-world").innerHTML =
        missionMarkup(true) +
        '<g data-mission-progress pointer-events="none">' +
        gardenHud(s) +
        gateRound(s) +
        "</g>";
      mission = mountMission(board, s.mission, {
        active,
        async save(task, action) {
          locked = true;
          if (task.hit) resolveGardenThrow(run, true);
          log("exploration", {
            action,
            route: task.route,
            completed: task.hit,
            gardenLives: s.lives,
            gardenHits: s.hits,
          });
          const ok = await persist();
          if (ok) locked = false;
          return ok;
        },
        changed(task) {
          if (!task.hit) return;
          age = 0;
          board.dataset.gardenPhase = s.phase;
          board.querySelector("[data-mission-progress]").innerHTML =
            gardenHud(s) + gateRound(s);
          root.querySelector(".garden-line").textContent = "守住啦！";
        },
      });
      if (narrate && s.phase === "loaded") say(missionLine(s.mission));
      return;
    }
    for (const [type, fn] of Object.entries({
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: cancel,
      lostpointercapture: cancel,
    }))
      board.addEventListener(type, fn);
    board.addEventListener("keydown", (e) => {
      const el = e.target.closest("[data-garden-answer]");
      if (
        el &&
        ["Enter", " "].includes(e.key) &&
        active() &&
        s.phase === "question"
      ) {
        e.preventDefault();
        choose(readChoice(el));
      }
    });
    if (parade()) {
      battle = mountParade(board, run, say);
      board.setAttribute("aria-label", title);
    } else if (s.phase === "hit")
      impact = {
        age: 0,
        blastAge: 1,
        origin: wolfPose(walk),
        point: { x: 780, y: 330 },
      };
    paint();
    flush();
    if (battle?.opening) return;
    if (narrate) {
      if (s.phase === "question") say(q().prompt);
      else if (s.phase === "loaded")
        say(battle ? paradeInstruction(s.parade) : gardenLines.loaded);
      else if (s.phase === "steal") say(gardenLines.wrong);
    }
  }
  function revealQuestion() {
    if (!battle?.opening || !active()) return;
    s.parade.intro = false;
    show();
    void persist();
  }
  function readChoice(el) {
    return q().options.find((v) => String(v) === el.dataset.gardenAnswer);
  }
  async function choose(value) {
    if (!active() || s.phase !== "question") return;
    flush();
    locked = true;
    const result = answerGarden(run, value);
    if (!result) {
      locked = false;
      return;
    }
    prepareTask();
    log("attempt", {
      question: result.question,
      answer: value,
      correct: result.correct,
      attemptNumber: 1,
      hintLevel: 0,
      activeMs: Math.round(result.activeMs),
      strategy: typeof value === "number" ? "看图选择数字答案" : "看图选择图案",
      ...(review
        ? {
            round: parade() ? s.parade.wave + 1 : Math.floor(s.hits / 2) + 1,
            sourceLevel: result.question.sourceLevel,
          }
        : {}),
      outcome: result.correct ? "独立首次答对" : "继续尝试",
      gardenLives: s.lives,
      gardenHits: s.hits,
    });
    if (await persist()) {
      locked = false;
      show();
      if (result.correct) sound.effect("place");
      else sound.effect("return");
    }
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
    if (!active() || held || flight || !e.isPrimary || e.button !== 0) return;
    if (battle?.opening) {
      e.preventDefault();
      revealQuestion();
      return;
    }
    if (battle && s.phase === "loaded") {
      if (battle.engaged()) return;
      e.preventDefault();
      sound.stopSpeech();
      sound.unlock();
      if (s.parade.kind === "fort")
        root.querySelector(".garden-line").textContent = paradeInstruction(
          s.parade,
        );
      held = { id: e.pointerId, role: "parade" };
      board.setPointerCapture(e.pointerId);
      battle.down(point(e));
      return;
    }
    if (s.phase === "question" && e.target.closest("[data-pattern-gap]")) {
      e.preventDefault();
      say(q().prompt);
      for (const card of board.querySelectorAll("[data-garden-answer]"))
        card.animate?.([{ opacity: 0.54 }, { opacity: 1 }], { duration: 520 });
      return;
    }
    const answer = e.target.closest("[data-garden-answer]"),
      aim = e.target.closest("[data-garden-aim]"),
      count = e.target.closest("[data-garden-count]");
    if (count && s.phase === "question") {
      const i = +count.dataset.gardenCount;
      if (review && ["add", "subtract"].includes(q().op)) {
        const count = countGardenCarrot(run, i);
        if (!count) return;
        sound.say(String(count.ordinal));
        if (count.fresh) void persist();
      } else if (review) {
        sound.effect("tap");
      } else {
        if (q().op !== "add" && i >= q().answer) return;
        say(String(i + 1));
      }
      mark = point(e);
      clearTimeout(markTimer);
      markTimer = setTimeout(() => {
        mark = null;
        paint();
      }, 500);
      paint();
      return;
    }
    if (!(answer && s.phase === "question") && !(aim && s.phase === "loaded"))
      return;
    e.preventDefault();
    generation++;
    sound.stopSpeech();
    sound.unlock();
    const p = point(e);
    held = {
      id: e.pointerId,
      role: answer ? "answer" : "aim",
      value: answer ? readChoice(answer) : null,
      start: p,
      point: p,
      aim: s.aim,
      moved: false,
      cancelled: false,
      element: answer,
    };
    board.setPointerCapture(e.pointerId);
    if (answer) answer.setAttribute("data-pressed", "true");
    paintPressed();
  }
  function paintPressed() {
    if (held?.role === "aim") paint();
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    if (held.role === "parade") return battle.move(point(e));
    const p = point(e);
    held.point = p;
    held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 10;
    if (held.role === "aim") {
      s.aim = Math.max(
        15,
        Math.min(70, held.aim - (p.y - held.start.y) * 0.22),
      );
      paint();
    } else {
      const r = held.element.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        held.cancelled = true;
      held.element.setAttribute("data-pressed", String(!held.cancelled));
    }
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    if (held.role !== "parade") move(e);
    const h = held;
    held = null;
    if (board.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    if (h.role === "parade") {
      const fired = battle.up(point(e));
      sound.effect(fired ? "carrot-launch" : "return");
      return;
    }
    if (h.role === "answer") {
      h.element.removeAttribute("data-pressed");
      if (!h.cancelled) choose(h.value);
      return;
    }
    if (!h.moved) {
      paint();
      return;
    }
    flight = {
      aim: s.aim,
      time: 0,
      point: { x: 220, y: 390 },
      last: { x: 220, y: 390 },
    };
    dodgeAge = -1;
    sound.stopSpeech();
    sound.effect("carrot-launch");
    paint();
  }
  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    h.element?.removeAttribute("data-pressed");
    if (board?.hasPointerCapture(h.id)) board.releasePointerCapture(h.id);
    if (h.role === "aim") s.aim = h.aim;
    if (h.role === "parade") battle.cancel();
    paint();
  }
  async function shotEnd(hit, p, slot) {
    flight = null;
    locked = true;
    if (!resolveGardenThrow(run, hit, slot, battle?.contact())) {
      locked = false;
      show(false);
      return;
    }
    log("exploration", {
      action: hit ? "garden_throw_hit" : "garden_throw_miss",
      ...(battle
        ? { route: s.parade.kind, wave: s.parade.wave + 1, slot }
        : {}),
      gardenHits: s.hits,
      gardenLives: s.lives,
      shots: s.shots,
    });
    if (await persist()) {
      locked = false;
      age = 0;
      if (hit) {
        if (battle) battle.struck();
        else impact = { age: 0, blastAge: 0, origin: base(), point: p };
        sound.stopSpeech();
        sound.effect("carrot-boom");
        const line = root.querySelector(".garden-line");
        if (line)
          line.textContent = battle ? paradeLines.sent : gardenLines.hit;
      } else {
        impact = null;
        sound.effect("carrot-thud");
        say(gardenLines.miss, true);
      }
      paint();
    }
  }
  async function advance() {
    if (!active()) return;
    locked = true;
    flush();
    nextGardenQuestion(run);
    impact = null;
    let ok;
    if (s.phase === "won") ok = await complete();
    else if (s.phase === "lost") ok = await fail();
    else ok = await persist();
    if (ok) {
      locked = false;
      show();
    } else failed = true;
  }
  function tick(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (board && battle && active()) {
      const event = battle.frame(dt);
      if (event === "ready") revealQuestion();
      else if (event === "next") advance();
      else if (Number.isInteger(event)) shotEnd(true, null, event);
    } else if (board && !document.hidden && active()) {
      const previous = target();
      if (impact) {
        impact.age += dt;
        impact.blastAge += dt;
      } else {
        walk += dt;
        offset *= Math.exp(-5 * dt);
        if (
          flight &&
          s.shots % 3 === 0 &&
          dodgeAge < 0 &&
          Math.hypot(flight.point.x - previous.x, flight.point.y - previous.y) <
            175
        )
          dodgeAge = 0;
        if (dodgeAge >= 0) {
          dodgeAge += dt;
          dodge = Math.sin(Math.PI * Math.min(1, dodgeAge / 0.34));
        }
      }
      if (flight) {
        flight.time += dt;
        const p = flightPoint(flight.aim, flight.time),
          hit = movingWolfHit(flight.last, p, previous, target());
        flight.point = p;
        flight.last = p;
        if (hit || p.y > 470 || p.x > 980) shotEnd(hit, p);
      }
      if (["steal", "hit", "miss"].includes(s.phase)) {
        age += dt;
        if (
          age >
          (s.phase === "hit"
            ? mission
              ? 0.78
              : 2.2
            : s.phase === "steal"
              ? 1.3
              : 1.1)
        )
          advance();
      }
      if (s.phase !== "question") paint();
    }
    raf = requestAnimationFrame(tick);
  }
  function suspend() {
    if (dead || failed) return;
    flush();
    if (held) cancel({ pointerId: held.id });
    last = 0;
    sound.stop();
    persist();
    if (!document.hidden) {
      flush();
      paint();
    }
  }
  document.addEventListener("visibilitychange", suspend);
  window.addEventListener("pagehide", suspend);
  show();
  raf = requestAnimationFrame(tick);
  return () => {
    flush();
    dead = true;
    mission?.dispose();
    generation++;
    clearTimeout(markTimer);
    if (held) cancel({ pointerId: held.id });
    cancelAnimationFrame(raf);
    sound.stop();
    document.removeEventListener("visibilitychange", suspend);
    window.removeEventListener("pagehide", suspend);
  };
}
