import { rabbit } from "./art.js";
import { actionArt } from "./interaction-art.js";
import { bindTap } from "./direct-drag.js";
import { clamp, group, oval } from "./moon-art.js";
import {
  beginWalk,
  moveWalk,
  endWalk,
  recallWalk,
  targetAt,
  inPond,
  wingPosition,
  schoolPositions,
  caps,
  blooms,
  stops,
  sun,
} from "./moon-walk-model.js";
import {
  scenery,
  footmarks,
  toys,
  fish,
  butterfly,
  flowerHead,
  sunlight,
  lily,
  trackPrint,
  nextHand,
  note,
} from "./moon-walk-art.js";
import * as sound from "./audio.js";

import { walkLines } from "./companion-lines.js";

const transform = (el, x, y) => {
  el.style.transform = `translate(${x}px,${y}px)`;
};
const zone = (n) => ["flower", "wing", "pond"][n];
export function walkView() {
  const fishSchool = [0, 1, 2]
    .map((_, i) => `<g data-fish="${i}"><g class="flick">${fish(i)}</g></g>`)
    .join("");
  return `<section class="companion-shell walk-room" data-companion="walk">
  <header><button data-act="home" aria-label="回家">${actionArt("home")}</button>
    <h1>陪月团团去散步</h1><button data-companion-repeat aria-label="再听再看">${actionArt("listen")}</button></header>
  <div class="companion-park"><svg viewBox="0 0 1000 520" aria-label="小花径、蘑菇和鱼塘">
    ${scenery}${sunlight}${footmarks}${toys}
    <g data-scenery="2" role="button" aria-label="在池塘里摸摸水" tabindex="0">
      ${oval(844, 421, 142, 66, "transparent")}
    </g><g class="walk-landing">${lily(800, 417, 0.91)}</g><g class="walk-fish">${fishSchool}</g>
    <g class="walk-prints"></g><g class="walk-effects"></g>
    <g data-walker tabindex="0" role="button" aria-label="拖动月团团散步">
      <g class="walk-float">${lily(0, 1, 1.12)}<g class="raft-bloom"></g></g>
      <g class="walk-body">
        <g class="companion-rabbit">${rabbit().replace("<svg ", '<svg x="-83" y="-173" width="166" height="185" style="width:166px;height:185px" ')}</g>
        <g class="picked-flower"></g>
      </g>
    </g>
    <g data-scenery="1" tabindex="0" role="button" aria-label="带蝴蝶飞">
      <g class="walk-butterfly">${butterfly}</g>
    </g>
    <g class="walk-teach"></g>
  </svg></div>
  <p aria-live="polite" class="companion-line"></p></section>`;
}

export function mountWalk(root, state, { save, log, home }, dress) {
  const shell = root.querySelector(".walk-room"),
    get = (q) => shell.querySelector(q);
  const park = get(".companion-park>svg"),
    walker = get("[data-walker]"),
    wings = get('[data-scenery="1"]');
  dress(get(".companion-rabbit svg"), state.pet);
  const flowers = [...park.querySelectorAll("[data-bloom]")],
    mushrooms = [...park.querySelectorAll("[data-cap]")];
  const fishies = [...park.querySelectorAll("[data-fish]")];
  const prints = get(".walk-prints"),
    effects = get(".walk-effects"),
    hand = get(".walk-teach"),
    caption = get(".companion-line");
  const signal = new AbortController();
  let current = recallWalk(state.pet),
    active = null,
    idle = 0,
    fishTimer = 0,
    hopTimer = 0;
  let help = "walk",
    dead = false,
    lastPrint = null,
    lastWater = null,
    foot = 0;
  const discoveries = new Set();
  const on = (target, event, fn) =>
    target.addEventListener(event, fn, { signal: signal.signal });

  function clearHelp() {
    clearTimeout(idle);
    hand.replaceChildren();
  }
  function words() {
    if (help === "sky" && current.night) return walkLines.morning;
    if (help === "flower" && current.open === 7) return walkLines.color;
    if (help === "wing" && current.friend) return walkLines.flutter;
    return walkLines[help];
  }
  function teach(talk = false) {
    clearHelp();
    if (dead || active || document.hidden) return;
    const text = words();
    caption.textContent = text;
    hand.innerHTML = nextHand(help, current);
    if (talk) sound.say(text, { preserveEffects: true });
  }
  function later() {
    clearHelp();
    if (dead || document.hidden) return;
    caption.textContent = words();
    idle = setTimeout(() => teach(false), 4900);
  }
  function fishAt(target = null, pos = current.pos) {
    const spots = schoolPositions(pos, target);
    fishies.forEach((el, i) => {
      const [x, y] = spots[i];
      transform(el, x, y);
      el.firstElementChild.style.setProperty(
        "--dir",
        target ? Math.sign(target[0] - x) || 1 : i % 2 ? -1 : 1,
      );
    });
  }
  function transient(layer, content, name, ms = 850) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.classList.add(name);
    el.innerHTML = content;
    layer.appendChild(el);
    if (layer.childElementCount > 16) layer.firstElementChild.remove();
    const timer = setTimeout(() => el.remove(), ms);
    el.addEventListener(
      "animationend",
      () => {
        clearTimeout(timer);
        el.remove();
      },
      { once: true },
    );
  }
  function ripples(x, y) {
    const cx = clamp(x, 731, 905),
      cy = clamp(y, 371, 474);
    transient(
      effects,
      group(
        cx,
        cy,
        oval(0, 0, 52, 21, "none", "#ebffff", 5) +
          oval(0, 0, 79, 36, "none", "#c8fffe", 3),
      ),
      "walk-ripple",
    );
    lastWater = [x, y];
  }
  function display(s, g = null) {
    const [x, y] = s.pos;
    if (
      g?.walking &&
      (!lastPrint || Math.hypot(x - lastPrint[0], y - lastPrint[1]) > 37)
    ) {
      const from = lastPrint || g.base.pos;
      const n = clamp(
        Math.floor(Math.hypot(x - from[0], y - from[1]) / 43),
        1,
        9,
      );
      for (let i = 0; i < n; i++)
        transient(
          prints,
          trackPrint(
            from[0] + ((x - from[0]) * i) / n,
            from[1] + ((y - from[1]) * i) / n + (-1) ** foot * 7,
            foot++,
          ),
          "walk-print",
          1700,
        );
      lastPrint = [x, y];
    }
    if (g?.walking) {
      const dx = x - (g.drawnX ?? g.base.pos[0]);
      if (dx)
        walker.style.setProperty("--tilt", clamp(dx * 0.76, -10, 10) + "deg");
      g.drawnX = x;
    }
    shell.classList.toggle("is-night", s.night);
    get("[data-sun]").setAttribute(
      "aria-label",
      s.night ? "换成白天" : "换成夜晚",
    );
    walker.classList.toggle("floating", inPond(x, y));
    get(".walk-landing").style.display = inPond(x, y) ? "none" : "";
    transform(walker, x, y);
    flowers.forEach((b, i) =>
      b.classList.toggle("open", !!(s.open & (1 << i))),
    );
    const flower = get(".picked-flower"),
      key = String(s.flower);
    if (flower.dataset.kind !== key) {
      flower.dataset.kind = key;
      get(".raft-bloom").innerHTML =
        s.flower === null ? "" : group(54, -8, flowerHead(s.flower, 0.4));
      flower.innerHTML =
        s.flower === null
          ? ""
          : group(-36, -47, flowerHead(s.flower, 0.52), "rotate(-18)");
    }
    wings.classList.toggle("perched", s.friend);
    wings.classList.toggle("invited", !!g?.nearEar);
    transform(wings, ...wingPosition(s));
    if (g?.water) {
      fishAt(g.water, s.pos);
      if (
        !lastWater ||
        Math.hypot(g.water[0] - lastWater[0], g.water[1] - lastWater[1]) > 53
      )
        ripples(...g.water);
    }
  }
  function react(el, cls) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }
  function showEvents(g) {
    for (const { kind, i } of g.events) {
      if (kind === "note") {
        const [x, y] = caps[i];
        react(mushrooms[i], "playing");
        // A new step can cross an older note, so notes stay behind the face.
        // Float each note above its own cap. The rabbit can already be on
        // the next one by the time a note rises.
        transient(effects, note(x - 6, y - 174, i), "walk-note");
        sound.effect("moon-note-" + i);
      } else if (kind === "petal") {
        const [x, y] = blooms[i];
        transient(
          effects,
          group(
            x,
            y,
            [-1, 1]
              .map((side) => group(side * 46, -15, flowerHead(i, 0.23)))
              .join(""),
          ),
          "walk-note",
        );
        sound.effect("bunny-face");
      } else if (kind === "friend") sound.effect("bunny-ear");
      else if (kind === "splash") sound.effect("water");
    }
    g.events.length = 0;
  }
  function resetTimers() {
    clearTimeout(fishTimer);
    clearTimeout(hopTimer);
    clearHelp();
    walker.classList.remove("taking-steps", "hop");
    fishies.forEach((el) => el.classList.remove("leap"));
    fishAt();
    lastPrint = lastWater = null;
  }
  function start(x, y, id) {
    if (dead || active || document.hidden) return;
    resetTimers();
    sound.unlock();
    sound.stopSpeech();
    active = { id, ...beginWalk(current, x, y) };
    shell.classList.toggle("leading-wing", active.kind === "wing");
    shell.classList.toggle(
      "guiding",
      active.kind === "bunny" ||
        active.kind === "path" ||
        active.kind.startsWith("stop"),
    );
    if (active.kind === "pond") {
      ripples(x, y);
      fishAt([x, y]);
    }
  }
  function move(g, x, y) {
    moveWalk(g, x, y);
    if (!g.moved) return;
    if (g.walking) {
      walker.classList.add("taking-steps");
      clearTimeout(hopTimer);
      hopTimer = setTimeout(() => walker.classList.remove("taking-steps"), 160);
    }
    display(g.next, g);
    showEvents(g);
  }
  function release(g) {
    active = null;
    if (g.id >= 0 && park.hasPointerCapture(g.id))
      park.releasePointerCapture(g.id);
    shell.classList.remove("leading-wing", "guiding");
    walker.classList.remove("taking-steps");
    walker.style.removeProperty("--tilt");
  }
  function cancel() {
    if (!active) return;
    release(active);
    resetTimers();
    prints.replaceChildren();
    effects.replaceChildren();
    display(current);
    teach(false);
  }
  function finish(g, x, y) {
    const result = endWalk(g, x, y);
    if (!result) {
      cancel();
      return;
    }
    const { action, stop } = result;
    const s = g.next;
    const walking = g.walking;
    showEvents(g);
    release(g);
    if (
      action === "visit" ||
      (action === "walk" && !walking) ||
      action === "hop"
    ) {
      walker.classList.add(action === "hop" ? "hop" : "taking-steps");
      hopTimer = setTimeout(
        () => walker.classList.remove("hop", "taking-steps"),
        520,
      );
      sound.effect(action === "hop" ? "bunny-belly" : "place");
    }
    if (g.kind === "sky") sound.effect(s.night ? "sparkle" : "bunny-ear");
    if (g.kind === "wing") sound.effect(s.friend ? "bunny-ear" : "sparkle");
    if (g.water) {
      if (!g.moved) sound.effect("water");
      fishAt(g.water, s.pos);
      if (!lastWater) ripples(...g.water);
      fishies.forEach((f) => react(f, "leap"));
      fishTimer = setTimeout(() => fishAt(), 1250);
    }
    current = s;
    if (!g.water) fishAt();
    display(s);
    if (stop !== null) state.pet.lastStop = stop;
    state.pet.gardenWalk = s;
    log("pet_interact", {
      part: "outing",
      action,
      stop,
      runId: null,
      level: null,
      displayLevel: null,
      questionIndex: null,
    });
    save();
    if (action === "visit") help = zone(stop);
    else if (g.kind === "sky") help = "sky";
    else if (g.water) help = inPond(...s.pos) ? "sky" : "raft";
    else if (g.notes) help = "pond";
    else if (g.kind === "wing" || (s.friend && !g.base.friend)) help = "music";
    else if (s.open !== g.base.open) help = s.friend ? "pond" : "wing";
    else
      help =
        zone(stop) ||
        ["flower", "wing", "music", "pond", "sky"].find(
          (h) => !discoveries.has(h),
        ) ||
        "walk";
    discoveries.add(g.kind);
    if (g.notes) discoveries.add("music");
    if (g.water) discoveries.add("pond");
    if (s.friend) discoveries.add("wing");
    if (action === "visit" && !discoveries.has(help)) teach(true);
    else later();
  }
  const point = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      park.getScreenCTM().inverse(),
    );
    return [clamp(p.x, 0, 1000), clamp(p.y, 0, 520)];
  };
  on(park, "pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary || active || dead || document.hidden)
      return;
    e.preventDefault();
    const [x, y] = point(e);
    if (targetAt(current, x, y) === "empty") return;
    park.setPointerCapture(e.pointerId);
    start(x, y, e.pointerId);
  });
  on(park, "pointermove", (e) => {
    if (e.pointerId === active?.id) move(active, ...point(e));
  });
  on(park, "pointerup", (e) => {
    if (e.pointerId === active?.id) finish(active, ...point(e));
  });
  for (const type of ["pointercancel", "lostpointercapture"])
    on(park, type, (e) => {
      if (e.pointerId === active?.id) cancel();
    });
  on(park, "keydown", (e) => {
    if (
      !["Enter", " "].includes(e.key) ||
      e.repeat ||
      active ||
      dead ||
      document.hidden
    )
      return;
    const d = e.target.dataset;
    const p =
      d.sun !== undefined
        ? sun
        : d.land !== undefined
          ? stops[+d.land]
          : d.bloom !== undefined
            ? blooms[+d.bloom]
            : d.cap !== undefined
              ? caps[+d.cap]
              : d.scenery === "1"
                ? wingPosition(current)
                : d.scenery === "2"
                  ? [850, 423]
                  : [current.pos[0], current.pos[1] - 80];
    e.preventDefault();
    start(...p, -1);
    finish(active, ...p);
  });
  function pause() {
    cancel();
    resetTimers();
    sound.stop();
    effects.replaceChildren();
    prints.replaceChildren();
  }
  function resume() {
    if (!dead && !document.hidden) teach(false);
  }
  function destroy() {
    dead = true;
    pause();
    signal.abort();
  }
  on(window, "blur", pause);
  on(window, "pagehide", pause);
  on(window, "focus", resume);
  on(window, "pageshow", resume);
  on(document, "visibilitychange", () =>
    document.hidden ? pause() : resume(),
  );
  on(window, "aoao-storage-failed", destroy);
  bindTap(get("[data-act=home]"), () => {
    if (!dead && !active) home();
  });
  bindTap(get("[data-companion-repeat]"), () => teach(true));
  fishAt();
  display(current);
  teach(true);
  return destroy;
}
