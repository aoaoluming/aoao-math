import { seedPrize } from "./seed-entry.js";
import { bindTap } from "./direct-drag.js";
import { actionArt, carrotArt, gestureHand } from "./interaction-art.js";
import { dog } from "./art.js";
import { mountDriving } from "./driving.js";
import * as sound from "./audio.js";
import {
  bonusStories,
  bonusDraft,
  bonusAnswer,
  fitCartridge,
  tooBigLine,
} from "./bonus-model.js";
import {
  at,
  cellSize,
  coverBonus,
  fishArt,
  fuelBar,
  fuelTank,
  fishBoard,
  landscape,
  magnetArt,
} from "./bonus-art.js";

import {
  homeWorkshopStories,
  workshopAnswer,
  workshopCorrect,
  workshopDraft,
} from "./workshop-model.js";
import {
  animationFor,
  toolStart,
  workshopCover,
  workshopScene,
} from "./workshop-art.js";
import {
  beginWorkshop,
  moveWorkshop,
  releaseWorkshop,
} from "./workshop-play.js";

import {
  playroomStories,
  playroomAnswer,
  playroomCorrect,
  playroomDraft,
} from "./playroom-model.js";
import { playroomCover, playroomGuide, playroomScene } from "./playroom-art.js";
import { studioStories, studioDraft, studioAnswer, studioNeeds, studioRetry, finishStudioAttempt } from "./math-studio-model.js";
import { studioScene, studioGuide, studioCover, releaseStudio, studioAnimation } from "./math-studio.js";
import { discoveryStories, discoveryDraft, discoveryAnswer, discoveryNeeds, discoveryRetry } from "./discovery-model.js";
import { discoveryScene, discoveryGuide, discoveryCover, discoveryResult } from "./discovery-art.js";
import { releaseDiscovery, discoveryAnimation } from "./discovery-play.js";
import {
  beginPlayroom,
  movePlayroom,
  releasePlayroom,
  playroomAnimation,
  animatePlayroomDetails,
} from "./playroom-play.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const magnetHome = { x: 461, y: 148 };
const tank = { x: 185, y: 346 };
const rackX = 638;
const rackY = (index) => 175 + 104 * index;
const fishOrigins = [
  [272, 253],
  [397, 243],
  [547, 241],
  [652, 277],
  [343, 360],
  [487, 381],
  [617, 369],
];

export function mountBonus(root, { run, save, log, home, complete, interlude }) {
  const story = bonusStories[run.level];
  const fuel = run.level === 9;
  const playroom = !!playroomStories[run.level];
  const studio = !!studioStories[run.level];
  const discovery = !!discoveryStories[run.level];
  const workshop = discovery || studio || playroom || !!homeWorkshopStories[run.level];
  const roomScene = discovery ? discoveryScene : studio ? studioScene : playroom ? playroomScene : workshopScene;
  const roomGuide = discovery ? discoveryGuide : studio ? studioGuide : playroom ? playroomGuide : toolStart;
  const roomCover = discovery ? discoveryCover : studio ? studioCover : playroom ? playroomCover : workshopCover;
  const createDraft = discovery ? discoveryDraft : studio ? studioDraft : playroom ? playroomDraft : workshopDraft;
  const beginRoom = discovery || studio || playroom ? beginPlayroom : beginWorkshop;
  const moveRoom = discovery || studio || playroom ? movePlayroom : moveWorkshop;
  const releaseRoom = discovery ? releaseDiscovery : studio ? releaseStudio : playroom ? releasePlayroom : releaseWorkshop;
  const roomAnimation = discovery ? discoveryAnimation : studio ? studioAnimation : playroom ? playroomAnimation : animationFor;
  const state = (run.adventure.bonus ??= {
    version: 1,
    stage: 0,
    drafts: {},
    roads: {},
  });
  let board, held, countMark, motion, roadCleanup, guideTimer, frame, lastPaint;
  let destroyed = false,
    advancing = false,
    clock = 0;
  const math = () => state.stage % 2 === 1;
  const driving = () => fuel && !math();
  const question = () => run.questions[Math.floor(state.stage / 2)];
  const draft = () =>
    (state.drafts[state.stage] ??= workshop
      ? createDraft(question(), state.stage)
      : bonusDraft(question()));
  const currentAnswer = () =>
    discovery ? discoveryAnswer(question(), draft())
      : studio ? studioAnswer(question(), draft())
      : workshop
      ? playroom
        ? playroomAnswer(question(), draft())
        : workshopAnswer(draft())
      : bonusAnswer(question(), draft());
  const line = () =>
    math() ? question().prompt : state.stage === 2 ? story.bridge : story.intro;
  const finishControl = () => root.querySelector("[data-bonus=advance]");
  const freeContinueReady = () =>
    studio && question().type === "light-pattern"
      ? draft().tested || draft().lit
      : draft().operations > 0;
  const repeatControl = () => root.querySelector("[data-bonus=repeat]");

  function speak(words) {
    root.querySelector(".weekend-line").textContent = words;
    sound.say(words);
  }

  function flushClock() {
    if (clock && state.stage < 4 && math() && !draft().solved)
      draft().activeMs += performance.now() - clock;
    clock =
      !document.hidden && state.stage < 4 && math() ? performance.now() : 0;
  }

  function operation(name, effect) {
    draft().operations++;
    if (workshop) {
      repeatControl()?.classList.remove("workshop-rehear");
      root.querySelector(".bonus-stage")?.classList.remove("workshop-retry");
    }
    log("exploration", {
      action: name,
      questionId: math() ? question().id : null,
      answer: currentAnswer(),
      beat: state.stage,
    });
    if (name === "drum_beat") sound.instrument(effect);
    else sound.effect(effect);
    if (!math()) {
      const ready = Boolean(freeContinueReady());
      finishControl()?.classList.toggle("has-action", ready);
      finishControl()?.classList.toggle("free-continue", !ready);
    }
    if (root.querySelector(".weekend-line"))
      root.querySelector(".weekend-line").textContent = line();
    save();
  }

  function mark(x, y) {
    countMark = { x, y, until: performance.now() + 850 };
    paint(performance.now());
  }

  function fuelScene() {
    const q = question(),
      d = draft();
    const gapX = tank.x + q.initial * cellSize;
    const cartridge = d.cartridge;
    const installed =
      cartridge !== null && !(held?.role === "installed" && held.moved)
        ? at(
            gapX,
            tank.y,
            `<g class="fuel-grab" data-bonus-hit="installed" data-index="${cartridge}">${fuelBar(q.sizes[cartridge])}<path d="M9 5V20M17 5V20" stroke="#69492e" stroke-width="3.5" stroke-linecap="round"/></g>`,
          )
        : "";
    const slots = q.sizes
      .map((size, i) =>
        at(
          rackX,
          rackY(i),
          i === cartridge ||
            (held?.role === "can" && held.index === i && held.moved)
            ? `<rect width="${size * cellSize}" height="50" rx="11" fill="#d7b89155" stroke="#bb9c76" stroke-width="3" stroke-dasharray="6 5"/>`
            : `<g data-bonus-hit="can" data-index="${i}">${fuelBar(size)}</g>`,
        ),
      )
      .join("");
    let ghost = "";
    if (held?.moved) {
      const size = q.sizes[held.index];
      const over = inTank(held.point);
      const x = over
        ? gapX
        : clamp(held.point.x - held.grabX, 4, 996 - size * cellSize);
      const y = over
        ? tank.y - (size > q.capacity - q.initial ? 12 : 2)
        : clamp(held.point.y - 42, 12, 480);
      ghost = at(x, y, `<g class="bonus-ghost">${fuelBar(size)}</g>`);
    }
    return `<rect class="fuel-rack" x="618" y="138" width="328" height="322" rx="32" fill="#f0debb" stroke="#bcaa88" stroke-width="4"/>
      <path d="M632 246h299m-299 104h299" stroke="#e0cba5" stroke-width="5"/>
      ${fuelTank(q, tank, installed)}
      ${slots}${ghost}`;
  }

  function fishPosition(index, t) {
    const [x, y] =
      fishOrigins[(index + question().variant) % fishOrigins.length];
    const phase = index * 1.3 + question().variant * 0.8;
    return {
      x: x + Math.sin(t / 1450 + phase) * (math() ? 8 : 13),
      y: y + Math.cos(t / 1700 + phase) * 10,
    };
  }

  function fishScene(t) {
    const q = question(),
      d = draft();
    let bucketRow = 0,
      objects = "";
    for (let i = 0; i < d.inBucket.length; i++) {
      const inBucket = d.inBucket[i];
      const position = inBucket
        ? {
            x: bucketRow >= 6 ? 862 : 824 + (bucketRow % 3) * 47,
            y: 345 + Math.floor(bucketRow++ / 3) * 28,
          }
        : fishPosition(i, t);
      if (held?.moved && held.fish === i) continue;
      objects += `<g transform="translate(${position.x} ${position.y})"
        data-bonus-hit="${inBucket ? "bucket-fish" : "pond-fish"}" data-index="${i}">
        <ellipse cx="-6" cy="0" rx="39" ry="23" fill="transparent"/>
        ${fishArt(0, 0, i, inBucket ? 0.63 : 1)}</g>`;
    }
    const p =
      held?.role === "magnet" && held.moved
        ? {
            x: held.point.x,
            y: held.point.y + held.magnetOffset,
          }
        : magnetHome;
    const magnet = `<path d="M175 114Q${p.x - 60} ${Math.max(104, p.y - 135)} ${p.x} ${p.y - 27}" fill="none" stroke="#82694f" stroke-width="5" pointer-events="none"/>
      ${at(p.x, p.y, `<g data-bonus-hit="magnet"><rect x="-46" y="-58" width="92" height="94" rx="19" fill="transparent"/><path d="M0-33V-24" stroke="#82694f" stroke-width="5" stroke-linecap="round"/>${magnetArt(0, 0)}</g>`)}`;
    const ghost =
      held?.moved && held.fish !== undefined
        ? at(
            held.point.x,
            held.point.y +
              (held.role === "magnet" ? 36 + held.magnetOffset : -38),
            `<g class="bonus-ghost">${fishArt(0, 0, held.fish, 0.92)}</g>`,
          )
        : "";
    return fishBoard(q, math()) + objects + magnet + ghost;
  }

  function paint(t) {
    if (!board || driving() || destroyed) return;
    if (studio) {
      const q = question(), d = draft();
      const useObject = q.type !== "roll-trials" || !!studioNeeds(q, d);
      finishControl().classList.toggle("studio-submit-quiet", math() && !d.solved && useObject);
    }
    if (discovery) {
      finishControl().classList.toggle("studio-submit-quiet", math() && !draft().solved);
    }
    const circle =
      countMark?.until > t
        ? `<circle class="bonus-ghost" cx="${countMark.x}" cy="${countMark.y}" r="29" fill="none" stroke="#fff1a0" stroke-width="5"/>`
        : "";
    board.querySelector(".bonus-objects").innerHTML = workshop
      ? roomScene(question(), draft(), {
          held,
          math: math(),
          mark: countMark?.until > t ? countMark : null,
        })
      : (fuel ? fuelScene() : fishScene(t)) + circle;
    if (workshop && motion && t < motion.start + motion.duration) {
      if (playroom) animatePlayroomDetails(board, draft(), motion, t);
      const target = board.querySelector(
        motion.role
          ? `[data-workshop="${motion.role}"]${discovery ? `[data-index="${motion.index}"]` : ""}`
          : `[data-workshop="item"][data-index="${motion.index}"]`,
      );
      const frames = roomAnimation(question(), draft(), motion);
      if (target && frames.length) {
        target.style.pointerEvents = "none";
        const animation = target.animate(frames, {
          duration: motion.duration,
          easing: "ease-out",
        });
        animation.currentTime = Math.max(0, t - motion.start);
        animation.onfinish = () => {
          target.style.pointerEvents = "";
        };
        if (motion.role === "trial-ball") {
          const bead = board.querySelector('[data-workshop="trial-bead"]');
          if (bead) {
            bead.style.visibility = "hidden";
            animation.onfinish = () => {
              target.style.pointerEvents = "";
              bead.style.visibility = "";
              bead.animate([{ opacity: 0, transform: "translateY(-16px)" }, { opacity: 1, transform: "translateY(0)" }], 185);
            };
          }
        }
      }
      if (motion.name === "delivery_unload") {
        const bed = board.querySelector('[data-workshop="tip"]');
        if (bed) {
          bed.style.transformOrigin = `${draft().truckX + 51}px 439px`;
          const tip = bed.animate(
            [
              { transform: "rotate(-2deg)" },
              { transform: "rotate(26deg)", offset: 0.34 },
              { transform: "rotate(0deg)" },
            ],
            { duration: motion.duration, easing: "ease-in-out" },
          );
          tip.currentTime = Math.max(0, t - motion.start);
        }
      }
    }
  }

  function guide(mode = "start") {
    clearTimeout(guideTimer);
    if (!board || driving()) return;
    board.querySelector(".bonus-guide").innerHTML = "";
    if (draft().solved) return;
    guideTimer = setTimeout(
      () => {
        if (held || !board || document.hidden) return;
        const guideLayer = board.querySelector(".bonus-guide");
        if (workshop) {
          const cue = roomGuide(question(), draft());
          if (cue) guideLayer.innerHTML = gestureHand(...cue);
        } else if (fuel) {
          if (mode === "retry") {
            const q = question();
            const answer = bonusAnswer(q, draft());
            guideLayer.innerHTML = Array.from(
              { length: q.capacity - answer },
              (_, i) =>
                `<rect class="bonus-slot-flash" x="${tank.x + (answer + i) * cellSize + 3}" y="${tank.y + 4}" width="42" height="42" rx="8"/>`,
            ).join("");
          } else if (draft().cartridge === null) {
            // Demonstrate the grab and direction without pointing to the answer.
            guideLayer.innerHTML = gestureHand(
              rackX + 22,
              rackY(0) + 24,
              -150,
              58,
            );
          }
        } else {
          guideLayer.innerHTML = gestureHand(
            magnetHome.x,
            magnetHome.y,
            -57,
            91,
          );
        }
      },
      mode === "start" ? 2700 : mode === "after-roll" ? 620 : 50,
    );
  }

  function point(e) {
    const box = board.getBoundingClientRect();
    const scale = Math.min(box.width / 1000, box.height / 540);
    return {
      x: clamp(
        (e.clientX - box.left - (box.width - 1000 * scale) / 2) / scale,
        0,
        1000,
      ),
      y: clamp(
        (e.clientY - box.top - (box.height - 540 * scale) / 2) / scale,
        0,
        540,
      ),
    };
  }

  const inTank = ({ x, y }) => x >= 155 && x <= 540 && y >= 293 && y <= 431;
  const inBucket = ({ x, y }) => x >= 767 && x <= 965 && y >= 286 && y <= 493;
  const inPond = ({ x, y }) =>
    ((x - 485) / 333) ** 2 + ((y - 305) / 196) ** 2 <= 1;

  function down(e) {
    if (held || advancing || draft().solved || !e.isPrimary || e.button !== 0) return;
    const target = e.target.closest(
      workshop ? "[data-workshop]" : "[data-bonus-hit]",
    );
    if (!target) return;
    const p = point(e),
      role = target.dataset.bonusHit,
      index = Number(target.dataset.index);
    clearTimeout(guideTimer);
    countMark = null;
    board.querySelector(".bonus-guide").innerHTML = "";
    if (workshop) {
      held = beginRoom(question(), e, p, target);
      if (held) {
        motion = null;
        board.setPointerCapture(e.pointerId);
      }
      return;
    }
    held = {
      id: e.pointerId,
      role,
      index,
      point: p,
      start: p,
      moved: false,
      grabX:
        role === "can"
          ? p.x - rackX
          : p.x - tank.x - question().initial * cellSize,
      magnetOffset: role === "magnet" ? clamp(magnetHome.y - p.y, 0, 35) : 0,
      fish: role === "bucket-fish" ? index : undefined,
    };
    board.setPointerCapture(e.pointerId);
  }

  function move(e) {
    if (held?.id !== e.pointerId) return;
    const p = point(e);
    if (workshop) {
      const moved = held.moved,
        previous = held.point,
        stampCount = held.stamped?.size;
      moveRoom(question(), draft(), held, p);
      if (held.moved && Math.hypot(p.x - previous.x, p.y - previous.y) > 7) {
        if (held.role === "truck") sound.effect("roll");
        if (held.role === "lift") sound.effect("slide");
      }
      if (held.moved && !moved) sound.effect("pickup");
      if (held.stamped?.size > stampCount) sound.effect("press");
      if (held.moved) paint(performance.now());
      return;
    }
    if (!held.moved && Math.hypot(p.x - held.start.x, p.y - held.start.y) < 12)
      return;
    if (!held.moved && held.role !== "pond-fish") sound.effect("pickup");
    held.moved = true;
    if (held.role === "magnet" && held.fish === undefined) {
      const t = lastPaint || performance.now();
      const dx = p.x - held.point.x,
        dy = p.y - held.point.y;
      const magnetY = held.point.y + held.magnetOffset;
      const lengthSquared = dx ** 2 + dy ** 2;
      const nearby = draft()
        .inBucket.flatMap((stored, i) => {
          if (stored) return [];
          const fish = fishPosition(i, t);
          const along = lengthSquared
            ? clamp(
                ((fish.x - held.point.x) * dx + (fish.y - magnetY) * dy) /
                  lengthSquared,
                0,
                1,
              )
            : 0;
          const distance = Math.hypot(
            fish.x - held.point.x - along * dx,
            fish.y - magnetY - along * dy,
          );
          return distance <= 43 ? [{ index: i, distance }] : [];
        })
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearby) {
        held.fish = nearby.index;
        sound.effect("pop");
      }
    }
    held.point = p;
    paint(performance.now());
  }

  function up(e) {
    if (held?.id !== e.pointerId) return;
    const drag = held,
      p = point(e);
    if (p.x !== drag.point.x || p.y !== drag.point.y) move(e);
    held = null;
    if (workshop) {
      const result = releaseRoom(question(), draft(), drag, p);
      if (result?.submit) {
        paint(performance.now());
        void submit();
        return;
      }
      if (result) {
        motion = result.motion;
        if (result.name) operation(result.name, result.effect);
        else if (drag.role === "drum") sound.instrument(result.effect);
        else sound.effect(result.effect);
      } else if (["item", "guess-cookie", "light-stock", "light-socket", "field-bead", "field-shoe", "unit-piece"].includes(drag.role) && !drag.moved) {
        mark(p.x, p.y);
        if (drag.role === "light-stock") sound.effect("tap");
      }
      else if (drag.moved) sound.effect("return");
      paint(performance.now());
      if (result?.hint === "drum") {
        for (const drum of board.querySelectorAll('[data-workshop="drum"]'))
          drum.animate(
            [
              { filter: "none" },
              { filter: "drop-shadow(0 0 9px #f9c766)" },
              { filter: "none" },
            ],
            { duration: 620, iterations: 2 },
          );
      }
      if (result?.cue === "trial-prediction") speak(studioNeeds(question(), draft()));
      if (result?.name === "trial_record" && math() && draft().records.length === question().plan.length)
        speak(studioNeeds(question(), draft()));
      if (result?.hint === "shoe-bounce") {
        board.querySelector(`[data-workshop="field-shoe"][data-index="${drag.index}"]`)?.animate([
          { transform: "translateX(0)" }, { transform: "translateX(7px)" },
          { transform: "translateX(-5px)" }, { transform: "translateX(0)" },
        ], { duration: 270 });
      }
      if (studio || discovery || !math() || !result) {
        const promptNow = result?.cue || drag.role === "light-stock" || drag.role === "light-pull";
        if (result?.name === "trial_roll") guide("after-roll");
        else guide(promptNow ? "retry" : "start");
      }
      return;
    }
    if (!drag.moved) {
      mark(p.x, p.y);
      if (drag.role === "pond-fish") guide("tool");
      return;
    }
    let guideMode = null,
      rejected = null;
    if (fuel) {
      if (drag.role === "can" && inTank(p)) {
        if (fitCartridge(question(), draft(), drag.index))
          operation("fuel_load", "place");
        else {
          guideMode = "retry";
          rejected = drag.index;
          speak(tooBigLine);
        }
      } else if (
        drag.role === "installed" &&
        !inTank(p) &&
        p.x > 550 &&
        fitCartridge(question(), draft(), null)
      )
        operation("fuel_return", "return");
    } else if (
      drag.role === "magnet" &&
      drag.fish !== undefined &&
      inBucket(p)
    ) {
      draft().inBucket[drag.fish] = true;
      operation("magnet_catch", "water");
    } else if (drag.role === "bucket-fish" && inPond(p)) {
      draft().inBucket[drag.index] = false;
      operation("magnet_return", "return");
    }
    if (guideMode) {
      sound.effect("return");
      guide(guideMode);
    }
    paint(performance.now());
    if (rejected !== null) {
      const rackBlock = board.querySelector(
        `[data-bonus-hit="can"][data-index="${rejected}"]`,
      );
      const gapX = tank.x + question().initial * cellSize;
      rackBlock?.animate(
        [
          {
            transform: `translate(${gapX - rackX}px,${tank.y - 12 - rackY(rejected)}px)`,
          },
          { transform: "translate(0, -5px)", offset: 0.8 },
          { transform: "translate(0, 0)" },
        ],
        { duration: 310, easing: "ease-out" },
      );
    }
  }

  function cancel(e) {
    if (held?.id !== e.pointerId) return;
    held = null;
    paint(performance.now());
    guide();
  }

  function tick(t) {
    if (!advancing && !document.hidden && t - lastPaint > 33) {
      lastPaint = t;
      if (countMark?.until <= t) {
        countMark = null;
        paint(t);
      } else if (!workshop && !fuel) {
        for (const fish of board.querySelectorAll(
          '[data-bonus-hit="pond-fish"]',
        )) {
          const { x, y } = fishPosition(Number(fish.dataset.index), t);
          fish.setAttribute("transform", `translate(${x} ${y})`);
        }
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function clearStage() {
    clearTimeout(guideTimer);
    cancelAnimationFrame(frame);
    roadCleanup?.();
    roadCleanup = null;
    board = held = countMark = motion = null;
  }

  async function next() {
    if (advancing || destroyed) return;
    advancing = true;
    flushClock();
    state.stage++;
    run.step = Math.min(1, Math.floor(state.stage / 2));
    if (state.stage===2 && interlude) return interlude();
    if ((await save()) && !destroyed) {
      advancing = false;
      show();
    }
  }

  async function submit() {
    if (advancing || held) return;
    if (!math() || draft().solved) return next();
    const q = question(),
      d = draft(),
      answer = currentAnswer();
    const missing = discovery ? discoveryNeeds(q, d) : studio && studioNeeds(q, d);
    if (missing) {
      speak(missing);
      guide("retry");
      return;
    }
    advancing = true;
    const assisted = studio && !!d.peek;
    flushClock();
    d.attempts++;
    d.solved = workshop
      ? playroom || studio || discovery
        ? playroomCorrect(q, answer)
        : workshopCorrect(q, answer)
      : answer === q.answer;
    if (studio) finishStudioAttempt(q, d);
    log("attempt", {
      question: q,
      answer,
      correct: d.solved,
      attemptNumber: d.attempts,
      hintLevel: assisted ? 1 : 0,
      hintAvailable: studio && q.type === "cloth",
      feedbackGiven: !!d.feedbackGiven,
      activeMs: Math.round(d.activeMs),
      draftSnapshot: structuredClone(d),
      strategy: "场景实物操作",
      beat: state.stage,
      outcome: !d.solved
        ? "尚未答对"
        : assisted ? "提示后完成"
        : d.attempts === 1
          ? "首次独立答对"
          : "独立重试后答对",
    });
    if (!d.solved) d.feedbackGiven = true;
    if (!(await save()) || destroyed) return;
    advancing = false;
    if (d.solved) {
      finishControl().innerHTML = actionArt("go");
      finishControl().ariaLabel = "继续故事";
      speak("准备好啦！点小脚印，继续出发吧。");
      sound.effect("sparkle");
      if (playroom || studio || discovery) paint(performance.now());
      const scene = root.querySelector(".weekend-stage");
      scene.classList.remove("workshop-retry");
      repeatControl()?.classList.remove("workshop-rehear");
      scene.classList.add("scene-ready");
    } else {
      if (studio || discovery) paint(performance.now());
      speak(discovery ? discoveryRetry[q.type] : studio ? studioRetry[q.type] : "还可以调整。再听一遍，摆好以后点绿色对勾。");
      if (fuel || studio) guide("retry");
      const stage = root.querySelector(".weekend-stage");
      if (workshop) {
        stage.classList.add("workshop-retry");
        repeatControl().classList.add("workshop-rehear");
      }
      stage.classList.remove("compare-again");
      requestAnimationFrame(() => stage.classList.add("compare-again"));
    }
  }

  async function ending() {
    if (!run.settled && !(await complete())) return;
    if (destroyed) return;
    root.innerHTML = `<section class="weekend-ending"><div>${dog("dad")}${dog("bingo")}</div>
      <h1>${story.ending}</h1><div class="weekend-result-art">${discovery ? discoveryResult(run.level, run.questions.at(-1)) : workshop ? roomCover(run.level) : coverBonus(run.level)}</div>
      <div class="reward-carrots" aria-label="获得${run.reward}根胡萝卜">${Array.from({ length: run.reward }, carrotArt).join("")}${seedPrize(run)}</div>
      <button data-bonus="home">${actionArt("home")}回家看看月团团</button></section>`;
    bindTap(root.querySelector("button"), home);
    sound.say(story.ending);
  }

  function show() {
    clearStage();
    if (state.stage >= 4) {
      ending();
      return;
    }
    const road = driving(),
      isMath = math(),
      solved = !road && draft().solved;
    root.innerHTML = `<section class="weekend-shell bonus-shell${workshop ? " workshop-shell" : ""}">
      <header><button data-bonus="home" aria-label="回家">${actionArt("home")}</button><h1>${story.title}</h1>
        <div class="weekend-progress">${[0, 1, 2, 3].map((i) => `<i class="${i <= state.stage ? "lit" : ""}"></i>`).join("")}</div>
        <button data-bonus="repeat" aria-label="重听">${actionArt("listen")}</button></header>
      <div class="weekend-stage bonus-stage" data-stage="${state.stage}">
        ${
          road
            ? ""
            : `<svg class="weekend-board" viewBox="0 0 1000 540">${workshop ? "" : landscape(!fuel)}<g class="bonus-objects"></g><g class="bonus-guide"></g></svg>
          ${discovery && question().type === "shoe-pairs" ? "" : `<div class="weekend-dad">${dog("dad")}</div>`}`
        }
      </div>
      <footer><p class="weekend-line"></p>${road ? "" : `<button data-bonus="advance" aria-label="${isMath && !solved ? "提交摆好的答案" : "继续故事"}" class="${isMath || freeContinueReady() ? "has-action" : "free-continue"}">${actionArt(isMath && !solved ? "confirm" : "go")}</button>`}</footer></section>`;
    bindTap(root.querySelector("[data-bonus=home]"), async () => {
      if (advancing) return;
      held = null;
      flushClock();
      if ((await save()) && !destroyed) home();
    });
    const repeat = () => {
      repeatControl().classList.remove("workshop-rehear");
      speak(line());
      guide("repeat");
    };
    bindTap(repeatControl(), repeat);
    if (road) {
      roadCleanup = mountDriving(root.querySelector(".bonus-stage"), {
        state: (state.roads[state.stage] ??= {}),
        save,
        record: log,
        arrived: next,
        distanceToStop: state.stage === 0 ? 1170 : 1430,
        routeOffset: question().variant + state.stage,
      });
    } else {
      board = root.querySelector(".weekend-board");
      const speaker = root.querySelector(".weekend-dad");
      if (speaker) {
        bindTap(speaker, repeat);
        speaker.tabIndex = 0;
        speaker.setAttribute("role", "button");
        speaker.setAttribute("aria-label", "点爸爸再听一遍");
        speaker.onkeydown = (e) => {
          if (!["Enter", " "].includes(e.key)) return;
          e.preventDefault();
          repeat();
        };
      }
      bindTap(finishControl(), submit);
      board.addEventListener("pointerdown", down);
      board.addEventListener("pointermove", move);
      board.addEventListener("pointerup", up);
      board.addEventListener("pointercancel", cancel);
      board.addEventListener("lostpointercapture", cancel);
      lastPaint = performance.now();
      paint(lastPaint);
      frame = requestAnimationFrame(tick);
      guide();
      save();
    }
    flushClock();
    if (solved) speak("准备好啦！点小脚印，继续出发吧。");
    else speak(line());
  }

  function suspend() {
    flushClock();
    held = motion = null;
    if (!document.hidden) paint(performance.now());
    save();
  }
  window.addEventListener("pagehide", suspend);
  document.addEventListener("visibilitychange", suspend);
  show();
  return () => {
    flushClock();
    destroyed = true;
    clearStage();
    sound.stop();
    window.removeEventListener("pagehide", suspend);
    document.removeEventListener("visibilitychange", suspend);
  };
}
