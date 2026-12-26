import { hangingBook, bloomBook, harvest } from "./dew-flowers.js";
import { bindTap, suppressNextClick } from "./direct-drag.js";
import * as sound from "./audio.js";
import {
  restoreGarden,
  currentBoard,
  beadSlots,
  countBead,
  leaves,
  pots,
  hitGarden,
  beadPoint,
  matched,
  slope,
  step,
  tick,
  inCloud,
  steer,
  flipMode,
  takeBack,
  aimLeaf,
  pour,
  undo,
  refill,
  newWish,
} from "./dew-model.js";
import { cloudArt, potArt, setupBlade, beadArt } from "./dew-art.js";
import { hint, demonstration, words, splash } from "./dew-ui.js";
import { group as at } from "./moon-art.js";

export function mountGarden(root, state, { save, home }, dress) {
  const shell = root.querySelector(".dew-room"),
    get = (s) => shell.querySelector(s);
  const svg = get(".dew-board"),
    droplet = get("[data-dew-drop]"),
    sky = get("[data-dew-sky]"),
    potsLayer = get("[data-dew-pots]"),
    effects = get("[data-dew-effects]"),
    hand = get("[data-dew-guide]"),
    bunny = get("[data-dew-bunny]"),
    label = get("footer p");
  const blades = Array.from(svg.querySelectorAll("[data-dew-leaf]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const bladeAt = (i) => blades[i].querySelector("[data-blade]");
  function turnLeaf(i, from, to) {
    const blade = bladeAt(i);
    if (reduceMotion.matches || !blade.animate) return;
    const rotation = (a) => ({ transform: "rotate(" + a + "rad)" });
    blade.animate([rotation(from), rotation(to * 1.08), rotation(to)], {
      duration: 230,
      easing: "ease-out",
    });
  }
  const button = (k) => get('[data-dew="' + k + '"]');
  dress(bunny.querySelector("svg"), state.pet);
  const g = restoreGarden(state.pet.dewGarden);
  let b = currentBoard(g),
    grip = null,
    dead = false,
    frozen = false,
    leaving = false,
    frame = 0,
    last = 0,
    seconds = 0,
    idle,
    repeat,
    hold,
    smile,
    fx,
    albumCue;
  let book;
  const heard = new Set();
  const counted = [[], [], []];
  const ready = () => !dead && !frozen && !leaving && !book && !document.hidden;
  const keep = () => {
    state.pet.dewGarden = structuredClone(g);
  };
  function persist() {
    if (dead || frozen || leaving) return;
    keep();
    void save();
  }
  function clearGuide() {
    clearTimeout(idle);
    clearTimeout(repeat);
    clearTimeout(albumCue);
    hand.replaceChildren();
    button("next").classList.remove("call");
  }
  function say(s) {
    label.textContent = s;
    sound.say(s, { preserveEffects: true });
  }
  function teach(read = false, line = null) {
    clearGuide();
    if (!ready() || grip) return;
    const [action, instruction] = hint(g, b);
    if (read) {
      say(line || instruction);
      if (!line) heard.add(action);
    } else if (!line) label.textContent = instruction;
    if (b.drop) return;
    if (
      line === words.flower ||
      (line === words.awake && action === "pour" && !heard.has("pour"))
    ) {
      idle = setTimeout(() => teach(true), line === words.flower ? 2300 : 2830);
      return;
    }
    if (action === "bloom" && !(g.seen & 32) && !heard.has("album")) {
      albumCue = setTimeout(() => {
        if (!ready() || grip || !matched(b)) return;
        heard.add("album");
        say(words.album);
        hand.innerHTML = demonstration(b, "album", 0);
      }, 2400);
    }
    let n = 0;
    function guide() {
      if (!ready() || grip || b.drop) return;
      if (action === "bloom") button("next").classList.add("call");
      hand.innerHTML = demonstration(b, action, n++);
      repeat = setTimeout(guide, 3700);
    }
    idle = setTimeout(guide, read ? 270 : 3700);
  }
  function smileAt(x, win = false) {
    clearTimeout(smile);
    bunny.classList.remove("contented", "blooming");
    bunny.style.setProperty("--aim", x < 240 ? "0px" : "6px");
    bunny.classList.add("contented");
    if (win) bunny.classList.add("blooming");
    smile = setTimeout(
      () => bunny.classList.remove("contented", "blooming"),
      win ? 1450 : 740,
    );
  }
  function burst(markup, ms = 930) {
    clearTimeout(fx);
    effects.innerHTML = markup;
    fx = setTimeout(() => effects.replaceChildren(), ms);
  }
  function updateDrop() {
    const pos = beadPoint(b, angles);
    droplet.setAttribute("visibility", pos ? "visible" : "hidden");
    if (pos) {
      droplet.setAttribute("transform", `translate(${pos[0]} ${pos[1]})`);
      bunny.style.setProperty(
        "--aim",
        Math.min(8, (pos[0] - 140) * 0.012) + "px",
      );
      bunny.style.setProperty("--up", (pos[1] - 171) * 0.021 + "px");
    }
  }
  const angles = b.side.map((v) => v * slope);
  function paint() {
    shell.dataset.mode = g.mode;
    shell.dataset.matched = String(matched(b));
    shell.dataset.earned = String(g.flowers);
    get("[data-dew-album]").innerHTML = hangingBook(g);
    svg.dataset.raining = String(!!b.drop);
    sky.innerHTML = cloudArt(b);
    potsLayer.innerHTML = pots.map((_, i) => potArt(b, i)).join("");
    blades.forEach((el, i) => {
      angles[i] = b.side[i] * slope;
      setupBlade(el, b, i);
      el.dataset.lower = b.side[i] < 0 ? "left" : "right";
    });
    for (const key of ["free", "wish"])
      button(key).setAttribute("aria-pressed", String(g.mode === key));
    button("undo").disabled = !b.history.length;
    button("next").hidden = !matched(b);
    updateDrop();
  }
  function album() {
    // A synthetic mouse click after a tap can otherwise immediately select
    // the flower that just appeared under the child's finger.
    suppressNextClick();
    stopMotion();
    clearGuide();
    if (g.flowers) {
      g.seen |= 32;
      persist();
    }
    shell.insertAdjacentHTML("beforeend", bloomBook(g));
    book = get(".dew-book");
    for (const item of shell.querySelectorAll(":scope > :not(.dew-book)"))
      item.inert = true;
    const close = (value) => {
      if (dead || frozen || document.hidden || !book) return;
      if (value !== "close") {
        const i = Number(value);
        if (!(g.flowers & (1 << i))) return;
        g.pick = i;
        persist();
        smileAt(600, true);
        sound.effect("bunny-content");
      }
      book.remove();
      book = null;
      for (const item of shell.children) item.inert = false;
      paint();
      teach();
      run();
    };
    for (const btn of book.querySelectorAll("button"))
      bindTap(btn, () => close(btn.dataset.flower), { requireInside: true });
  }
  function stopMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    seconds = 0;
  }
  function run() {
    if (!frame && ready() && b.drop && (!grip || grip.part === "cloud"))
      frame = requestAnimationFrame(moveWater);
  }
  function moveWater(t) {
    frame = 0;
    if (!ready() || !b.drop || (grip && grip.part !== "cloud")) return;
    if (!last) last = t;
    seconds += Math.min(0.075, (t - last) / 1000) * (grip?.holding ? 1.35 : 1);
    last = t;
    while (seconds >= tick && b.drop) {
      seconds -= tick;
      const event = step(g);
      if (!event) continue;
      if (event.type === "touch") sound.effect("place");
      if (event.type === "drip" && event.flip) {
        const i = event.i;
        setupBlade(blades[i], b, i);
        turnLeaf(i, angles[i], b.side[i] * slope);
        angles[i] = b.side[i] * slope;
        blades[i].dataset.lower = b.side[i] < 0 ? "left" : "right";
        sound.effect("slide");
      }
      if (event.type === "water") {
        const i = event.pot,
          win = event.bloom;
        sound.effect(win ? "bunny-content" : "water");
        if (grip?.holding && !b.drop && inCloud(b) > 0) pour(b);
        paint();
        counted[i] = [];
        const pot = potsLayer.children[i];
        pot.classList.add("received");
        smileAt(pots[i], win);
        if (win)
          burst(
            pots.map((_, j) => splash(j, true)).join("") + harvest(b.goal),
            1490,
          );
        else burst(splash(i, false));
        persist();
        if (!b.drop) {
          stopMotion();
          if (!grip) {
            const [action] = hint(g, b);
            const first =
              g.mode === "free" && !heard.has("flower") && inCloud(b) === 5;
            if (first) heard.add("flower");
            teach(
              first || win || !heard.has(action),
              first ? words.flower : null,
            );
          }
        }
      }
    }
    updateDrop();
    run();
  }
  function pourOne() {
    if (!pour(b)) return false;
    clearGuide();
    sound.effect("water");
    label.textContent = words.trail;
    paint();
    persist();
    run();
    return true;
  }
  function clear() {
    clearTimeout(hold);
    const id = grip?.id;
    grip = null;
    if (id != null && svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
    svg.classList.remove("holding");
  }
  const point = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
  function down(e) {
    if (!ready() || grip || e.button !== 0 || !e.isPrimary) return;
    const start = point(e),
      h = hitGarden(b, start);
    if (!h) return;
    e.preventDefault();
    sound.unlock();
    sound.stopSpeech();
    clearGuide();
    effects.replaceChildren();
    grip = {
      ...h,
      id: e.pointerId,
      start,
      moved: false,
      refill: h.part === "cloud" && !inCloud(b) && !b.drop,
    };
    if (h.part === "leaf")
      bladeAt(h.i)
        .getAnimations?.()
        .forEach((a) => a.cancel());
    svg.setPointerCapture(grip.id);
    if (h.part === "cloud") {
      svg.classList.add("holding");
      if (!grip.refill)
        hold = setTimeout(() => {
          if (!ready() || !grip || grip.moved) return;
          grip.holding = true;
          g.seen |= 8;
          if (!b.drop) pourOne();
        }, 470);
    } else stopMotion();
  }
  function move(e) {
    if (grip?.id !== e.pointerId) return;
    if (!ready() || !svg.hasPointerCapture(e.pointerId)) {
      cancel(e);
      return;
    }
    const { part, start, i } = grip,
      p = point(e);
    grip.moved ||=
      Math.hypot(p.x - start.x, p.y - start.y) >
      (part === "cloud" ? 32 : part === "spring" ? 22 : 14);
    if (!grip.moved) return p;
    if (part === "leaf") {
      const tilt = aimLeaf(i, b.side[i], start, p);
      angles[i] = tilt * slope;
      setupBlade(blades[i], b, i, tilt);
      updateDrop();
    }
    if (part === "pot" && b.water[i] && p.y < start.y - 10) {
      effects.innerHTML = at(
        Math.max(30, Math.min(1170, p.x)),
        Math.max(35, p.y - 52),
        beadArt(),
        "scale(1.35)",
      );
    }
    if (
      part === "cloud" &&
      grip.holding &&
      Math.hypot(p.x - start.x, p.y - start.y) > 135
    )
      grip.holding = false;
    return p;
  }
  function up(e) {
    const p = move(e);
    if (!p || !grip) return;
    const { part, start, i, moved, refill: empty, holding } = grip;
    clear();
    // The last bead may have reached its pot while the child still held the cloud.
    // Let its flower finish travelling to the book after the finger comes up.
    if (!holding) effects.replaceChildren();
    let changed = false,
      voice = "";
    if (part === "cloud") {
      if (!moved && !holding) {
        if (empty) {
          changed = refill(b);
          voice = words.cloud;
        } else if (pourOne()) return;
      }
    } else if (part === "leaf") {
      const value = moved
        ? aimLeaf(i, b.side[i], start, p)
        : p.x < leaves[i].x
          ? -1
          : 1;
      if (Math.abs(value) > 0.16) changed = steer(b, i, Math.sign(value));
      if (changed) {
        g.seen |= 2;
        sound.effect("slide");
      } else sound.effect("tap");
    } else if (part === "spring" && !moved) {
      changed = flipMode(b, i);
      g.seen |= 4;
      sound.effect("bunny-ear");
      voice = b.spring[i] ? words.awake : words.sleep;
    } else if (part === "pot") {
      if (!moved) {
        const slots = beadSlots(b, i);
        const offset = p.x - pots[i];
        const k = countBead(slots, offset);
        if (k >= 0 && Math.abs(p.y - 552) < 34) {
          if (!counted[i].includes(k)) counted[i].push(k);
          voice = String(counted[i].indexOf(k) + 1);
          burst(
            at(
              pots[i] + slots[k].x,
              552,
              '<circle r="23" stroke="#fff" stroke-width="5" fill="none"/>',
            ),
            430,
          );
        } else if (
          !b.water[i] ||
          slots.some((a) => !a.filled && Math.abs(a.x - offset) <= 28)
        ) {
          voice =
            g.mode === "wish"
              ? inCloud(b)
                ? words.wish
                : words.back
              : words.cloud;
        } else voice = words.back;
        smileAt(pots[i]);
      } else if (moved && start.y - p.y >= 42) {
        changed = takeBack(b, i);
        if (changed) {
          g.seen |= 16;
          counted[i] = [];
          sound.effect("return");
        }
      }
    } else if ((part === "rabbit" || part === "album") && !moved) {
      if (g.flowers || part === "album") {
        album();
        return;
      }
      smileAt(600, true);
      sound.effect("bunny-ear");
      voice = g.mode === "wish" ? words.more : words.both;
    }
    if (changed) {
      if (part === "cloud") counted.forEach((a) => (a.length = 0));
      persist();
    }
    if (holding && !b.drop && !inCloud(b)) voice = hint(g, b)[1];
    paint();
    teach(!!voice, voice);
    run();
  }
  function cancel(e) {
    if (!grip || (e?.pointerId != null && e.pointerId !== grip.id)) return;
    clear();
    effects.replaceChildren();
    paint();
    teach();
    run();
  }
  function action(key) {
    if (!ready() || grip) return;
    sound.unlock();
    sound.stopSpeech();
    if (key === "home") {
      leaving = true;
      stopMotion();
      clearGuide();
      keep();
      home();
      return;
    }
    if (key === "listen") {
      teach(true);
      return;
    }
    if (key === "undo" && !undo(b)) return;
    if (key === "next" && !newWish(g)) return;
    if (key === "free" || key === "wish") {
      g.mode = key;
      b = currentBoard(g);
    }
    stopMotion();
    effects.replaceChildren();
    counted.forEach((a) => (a.length = 0));
    sound.effect(key === "undo" ? "return" : "tap");
    paint();
    persist();
    teach(true);
    run();
  }
  function pause() {
    clear();
    clearGuide();
    stopMotion();
    sound.stop();
    effects.replaceChildren();
    if (!dead && !frozen && !leaving && state.pet.dewGarden) keep();
  }
  function visibility() {
    if (document.hidden) pause();
    else if (ready()) {
      paint();
      teach();
      run();
    }
  }
  function freeze() {
    frozen = true;
    pause();
  }
  for (const btn of shell.querySelectorAll("button[data-dew]"))
    bindTap(btn, () => action(btn.dataset.dew), { requireInside: true });
  svg.onpointerdown = down;
  svg.onpointermove = move;
  svg.onpointerup = up;
  svg.onpointercancel = svg.onlostpointercapture = cancel;
  document.addEventListener("visibilitychange", visibility, true);
  window.addEventListener("pagehide", pause, true);
  window.addEventListener("pageshow", visibility, true);
  window.addEventListener("aoao-storage-failed", freeze);
  paint();
  teach(true);
  run();
  return () => {
    dead = true;
    pause();
    clearTimeout(smile);
    clearTimeout(fx);
    document.removeEventListener("visibilitychange", visibility, true);
    window.removeEventListener("pagehide", pause, true);
    window.removeEventListener("pageshow", visibility, true);
    window.removeEventListener("aoao-storage-failed", freeze);
  };
}
