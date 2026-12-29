import {
  fork,
  ground,
  grip,
  onBird,
  stretch,
  fortSolids,
  fortTouch,
  flightFor,
  birdAt,
} from "./fort-physics.js";
import {
  aimingBird,
  relaxedBand,
  landing,
  forkStand,
  forkBend,
} from "./fort-art.js";
import { at, bird } from "./parade-cast.js";
import { gestureHand } from "./interaction-art.js";
import { ease, unproject } from "./fort-camera.js";
import * as sound from "./audio.js";
import { fortReminders } from "./parade-model.js";

const [direction, again] = fortReminders;
const airborne = (p, size = 0.78) =>
  `<g data-flying-bird>${at(p.x, p.y, bird(), size, p.angle)}</g>`;

export function mountSling(board, slots, guide, tool, fx, camera, say) {
  const solids = fortSolids(slots),
    wave = slots[1].wave;
  const mill = board.querySelector("[data-mill]");
  let contact = null,
    wheel = 0;
  let held = null,
    shot = null,
    returning = null,
    elapsed = 0;
  let idle = 0,
    shown = false,
    hasTried = false,
    clock = 0,
    lastHint = -Infinity;
  tool.innerHTML = forkStand();
  board
    .querySelector("[data-aim-surface]")
    ?.setAttribute("aria-label", "拉住小鸟，往左下拉，松手发射");

  function demonstrate() {
    if (held || shot || returning) return;
    idle = 0;
    shown = true;
    // Demonstrate the gesture only. It never changes to match the shot.
    guide.innerHTML = `<g data-sling-demo>${gestureHand(grip.x + 2, grip.y + 6, -62, 34)}</g>`;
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
  function perch(pos = fork) {
    flex(forkBend(pos));
    fx.innerHTML = `<g data-parade-ammo>${aimingBird(pos)}</g>`;
  }
  function flex(bend) {
    const shear = bend / (ground - fork.y + 10);
    tool.setAttribute(
      "transform",
      `matrix(1 0 ${shear} 1 ${-shear * ground} 0)`,
    );
  }
  function paintFlight() {
    const { release, duration } = shot;
    const p = birdAt(release, Math.min(elapsed, duration));
    const rest = elapsed - release.returnTime;
    flex(
      forkBend(
        { ...p, tension: release.tension },
        Math.min(1, elapsed / release.returnTime),
      ),
    );
    if (rest < 0) {
      fx.innerHTML = aimingBird(
        { ...p, tension: release.tension },
        elapsed / release.returnTime,
      );
    } else {
      camera.follow(p);
      fx.innerHTML =
        relaxedBand(Math.sin(rest * 50) * 17 * Math.exp(-rest * 12)) +
        airborne(p);
    }
  }
  function paintReturn() {
    const { start, impact, duration, view } = returning;
    if (!impact) {
      const f = ease(elapsed / duration);
      const pos = {
        x: start.x + (fork.x - start.x) * f,
        y: start.y + (fork.y - start.y) * f,
        tension: start.tension * (1 - f),
      };
      flex(forkBend(pos));
      fx.innerHTML = aimingBird(pos);
      return;
    }
    // Keep the splash at the genuine contact while the camera lingers.
    // A missed bird must not travel back through the intact castle.
    const k = (elapsed - 0.31) / (duration - 0.31);
    const fade = ease((elapsed - 0.32) / 0.18);
    const pop = ease((elapsed - 0.735) / (duration - 0.735));
    camera.rewind(view, k);
    const progress = Math.min(1, elapsed / 0.47);
    const bounce =
      (impact.type === "water" ? 52 : 77) * 4 * progress * (1 - progress);
    const p = {
      x: start.x,
      y: start.y - bounce,
      angle:
        start.angle * (1 - ease(elapsed / 0.18)) -
        15 * Math.sin(Math.PI * progress),
    };
    const last =
      fade < 1
        ? `<g opacity="${1 - fade}">${airborne(p, 0.78 - 0.32 * fade)}</g>`
        : "";
    const home =
      pop > 0
        ? `<g opacity="${pop}">${airborne({ x: fork.x, y: fork.y - 46 * (1 - pop), angle: 0 }, 0.55 + 0.38 * pop)}</g>`
        : "";
    fx.innerHTML = relaxedBand() + landing(impact, elapsed) + last + home;
  }
  function ready() {
    held = shot = returning = null;
    elapsed = 0;
    board.dataset.gardenPhase = "loaded";
    camera.show(camera.home);
    clearGuide();
    perch();
  }
  function retreat(start, impact = null) {
    held = shot = null;
    returning = {
      start,
      impact,
      view: camera.current(),
      duration: impact ? 0.94 : 0.16,
    };
    elapsed = 0;
    board.dataset.gardenPhase = "return";
    paintReturn();
  }
  function down(pt) {
    if (shot || contact || returning) return;
    clearGuide();
    if (!onBird(pt)) {
      held = {
        other: true,
        slot: fortTouch(slots, unproject(camera.home, pt)),
      };
      return;
    }
    held = { start: pt, pos: fork };
    board.dataset.gardenPhase = "pull";
    sound.effect("pickup");
    perch();
  }
  function move(pt) {
    if (!held || held.other) return;
    held.pos = stretch(held.start, pt, wave);
    perch(held.pos);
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
    const { pos } = held;
    held = null;
    // Compute the trajectory exactly once, after the player's release.
    shot = flightFor(pos, solids);
    if (!shot) {
      if (Math.hypot(pos.x - fork.x, pos.y - fork.y) * camera.home.k > 4)
        retreat(pos);
      else {
        ready();
        demonstrate();
      }
      if ((pos.x - fork.x) * camera.home.k > 6) cue(direction);
      return false;
    }
    elapsed = 0;
    board.dataset.gardenPhase = "flight";
    paintFlight();
    return true;
  }
  function frame(dt) {
    clock += dt;
    if (held || contact) return;
    if (mill) {
      wheel += dt * 17;
      mill.setAttribute("transform", `rotate(${wheel})`);
    }
    if (shot) {
      elapsed += dt;
      paintFlight();
      if (elapsed < shot.duration) return;
      const { impact, stop } = shot;
      if (impact.slot !== undefined) {
        contact = { ...impact, stop };
        shot = null;
        return impact.slot;
      }
      sound.effect(impact.type === "water" ? "water" : "carrot-thud");
      retreat(stop, impact);
      if (!hasTried) cue(again);
      hasTried = true;
      return;
    }
    if (returning) {
      elapsed += dt;
      paintReturn();
      if (elapsed >= returning.duration) ready();
      return;
    }
    idle += dt;
    if (!shown && idle >= 0.65 && !hasTried) demonstrate();
    else if (shown && idle >= 2.1) {
      clearGuide();
      idle = -4.5;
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
    engaged: () => !!held || !!shot || !!contact || !!returning,
    contact: () => contact,
  };
}
