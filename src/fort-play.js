import {
  fork,
  onBird,
  stretch,
  fortSolids,
  fortTouch,
  flightFor,
  dottedPath,
  birdAt,
  returnTime,
} from "./fort-physics.js";
import {
  aimingBird,
  relaxedBand,
  impactStar,
  blastSpot,
  forkStand,
} from "./fort-art.js";
import { at, path, circle, bird } from "./parade-cast.js";
import { gestureHand } from "./interaction-art.js";
import * as sound from "./audio.js";

import { fortReminders, fortLow } from "./parade-model.js";
const [direction, again, higher, farther] = fortReminders;
const ink = "#774335";
const unit = (t) => Math.max(0, Math.min(1, t));

function prediction(plan) {
  if (!plan) return "";
  const { impact: c } = plan;
  return `<g data-trajectory data-kind="${c.type}" data-x="${c.x}" data-y="${c.y}" data-time="${plan.duration}">${dottedPath(
    plan,
  )
    .map((p, i) =>
      circle(p.x, p.y, i % 3 ? 4.2 : 5.6, "#ffffd5", "#755038", 1.6),
    )
    .join("")}</g>`;
}
const airborne = (p, z = 0.78) =>
  `<g data-flying-bird data-x="${p.x}" data-y="${p.y}">${at(p.x, p.y, bird(), z, p.angle)}</g>`;

// Only the physical sling accepts a launch. Tapping the building replays
// the backwards gesture. No screen coordinate is interpreted as a floor.
export function mountSling(board, slots, guide, tool, fx, focus, say) {
  const solids = fortSolids(slots);
  let held = null,
    shot = null,
    idle = 0,
    elapsed = 0,
    returning = null,
    misses = 0,
    shown = false;
  let lastHint = -Infinity,
    clock = 0;
  tool.innerHTML = forkStand();
  tool.setAttribute("visibility", "visible");
  const marker = board.querySelector("[data-aim-surface]");
  if (marker) marker.setAttribute("aria-label", "拉住小鸟，往左下拉，松手发射");
  function demonstrate() {
    if (held || shot || returning) return;
    idle = 0;
    shown = true;
    const low = slots.some((s) => s.gone);
    const dx = low ? -130 : -108,
      dy = low ? 23 : 75;
    const fromX = fork.x - 42,
      fromY = fork.y + dy * 0.33;
    const x = fork.x + dx,
      y = fork.y + dy;
    guide.innerHTML = `<g data-sling-demo>${
      path(`M${fromX} ${fromY}L${x} ${y}`, "none", ink, 13) +
      path(`M${fromX} ${fromY}L${x} ${y}`, "none", "#ffe98a", 7) +
      at(
        x,
        y,
        path("M-11 2L13-13L13 16Z", "#ffe98a", ink, 3),
        1,
        (Math.atan2(-dy, -dx) * 180) / Math.PI,
      ) +
      gestureHand(fork.x + 2, fork.y + 6, dx, dy)
    }</g>`;
  }
  function clearGuide() {
    guide.replaceChildren();
    idle = 0;
    shown = false;
  }
  function cue(line) {
    if (clock - lastHint > 1.1) {
      lastHint = clock;
      say(line, true);
    }
  }
  function perch(pos = fork, plan = null) {
    const c = plan?.impact;
    const star = c && c.type !== "out" ? impactStar(c.x, c.y) : "";
    fx.innerHTML = `<g data-parade-ammo>${aimingBird(pos)}<g data-sling-impact>${star}</g></g>`;
    focus.innerHTML = prediction(plan);
    const previous = board.querySelector("[data-first-contact]");
    const next =
      c?.n == null
        ? null
        : board.querySelector(`[data-pack="${c.slot}"] [data-timber="${c.n}"]`);
    if (previous !== next) {
      previous?.removeAttribute("data-first-contact");
      next?.setAttribute("data-first-contact", "");
    }
    board.dataset.aim = String(plan?.impact.slot ?? "");
  }
  function paintFlight() {
    const p = birdAt(shot.release, Math.min(elapsed, shot.duration));
    const rest = elapsed - returnTime;
    const rubber =
      rest < 0
        ? ""
        : relaxedBand(Math.sin(rest * 50) * 17 * Math.exp(-rest * 12));
    const tail =
      rest <= 0
        ? ""
        : [1, 2, 3, 4]
            .map((i) => {
              const before = birdAt(
                shot.release,
                Math.max(returnTime, elapsed - 0.028 * i),
              );
              return circle(before.x, before.y, 8 - i, "#ffefab");
            })
            .join("");
    const size = 0.93 - 0.15 * unit(elapsed / returnTime);
    fx.innerHTML =
      rubber +
      tail +
      (rest < 0 ? aimingBird(p, elapsed / returnTime) : airborne(p, size));
  }
  function paintReturn() {
    const { start, impact, duration } = returning;
    const k = unit(elapsed / duration);
    const x = start.x + (fork.x - start.x) * k,
      y = start.y + (fork.y - start.y) * k;
    const h = (impact ? 92 : 13) * Math.sin(Math.PI * k);
    const angle = impact ? (1 - k) * start.angle + 360 * k : 0;
    fx.innerHTML =
      relaxedBand() +
      airborne({ x, y: y - h, angle }, 0.78 + 0.15 * k) +
      (impact && impact.type === "grass" ? blastSpot(impact, elapsed) : "");
  }
  function ready() {
    held = shot = returning = null;
    elapsed = 0;
    board.dataset.gardenPhase = "loaded";
    clearGuide();
    perch();
  }
  function retreat(start, impact = null) {
    held = shot = null;
    returning = {
      start,
      impact,
      duration:
        impact?.type === "out" ? 0.65 : impact?.type === "grass" ? 0.61 : 0.16,
    };
    elapsed = 0;
    board.dataset.gardenPhase = "return";
    board.dataset.aim = "";
    focus.replaceChildren();
    paintReturn();
  }
  function down(pt) {
    if (shot) return;
    if (returning) {
      if (!onBird(pt)) return;
      ready();
    }
    clearGuide();
    if (!onBird(pt)) {
      held = { other: true, slot: fortTouch(slots, pt) };
      return;
    }
    held = { start: pt, pos: fork };
    board.dataset.gardenPhase = "pull";
    sound.effect("pickup");
    perch();
  }
  function move(pt) {
    if (!held || held.other) return;
    const pos = stretch(held.start, pt);
    held.pos = pos;
    held.plan = flightFor(pos, solids);
    perch(pos, held.plan);
  }
  function release(pt) {
    if (!held) return false;
    if (held.other) {
      const { slot } = held;
      ready();
      if (slot !== undefined) {
        const wolf = board.querySelector(`[data-pack="${slot}"] [data-member]`);
        wolf?.animate?.(
          [
            { translate: "0 0" },
            { translate: "0 -15px" },
            { translate: "0 0" },
          ],
          { duration: 335 },
        );
      }
      demonstrate();
      cue(direction);
      return false;
    }
    move(pt);
    const { pos, plan } = held;
    held = null;
    if (!plan) {
      if (Math.hypot(pos.x - fork.x, pos.y - fork.y) > 4) retreat(pos);
      else {
        ready();
        demonstrate();
      }
      if (pos.x > fork.x + 6) cue(direction);
      return false;
    }
    shot = plan;
    elapsed = 0;
    board
      .querySelector("[data-first-contact]")
      ?.removeAttribute("data-first-contact");
    board.dataset.gardenPhase = "flight";
    board.dataset.aim = "";
    focus.replaceChildren();
    paintFlight();
    return true;
  }
  function frame(dt) {
    clock += dt;
    if (held) return;
    if (shot) {
      elapsed += dt;
      paintFlight();
      if (elapsed < shot.duration) return;
      const { impact, stop } = shot;
      if (impact.slot !== undefined) return impact.slot;
      misses++;
      sound.effect("carrot-thud");
      retreat(stop, impact);
      if (misses === 1) cue(again);
      else {
        const first = Math.min(
          ...slots.filter((s) => !s.gone).map((s) => s.x - s.half),
        );
        // A shot that carried over the last wall needs a flatter pull,
        // while a short landing needs more distance or a higher arc.
        cue(
          impact.type === "out" || impact.x > first
            ? fortLow
            : impact.x < first - 113
              ? farther
              : higher,
        );
      }
      return;
    }
    if (returning) {
      elapsed += dt;
      paintReturn();
      if (elapsed >= returning.duration) {
        ready();
        demonstrate();
      }
      return;
    }
    idle += dt;
    if (!shown && idle >= 0.36) demonstrate();
    else if (shown && idle >= 2.4) {
      clearGuide();
      idle = -2.5;
    }
  }
  perch();
  return {
    down,
    move,
    up: release,
    frame,
    teach: demonstrate,
    cancel: () => {
      if (held) ready();
    },
    engaged: () => !!held || !!shot,
    contact: () => shot?.impact,
  };
}
