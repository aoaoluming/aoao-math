import { carrotArt } from "./interaction-art.js";
import { mountMoonToys } from "./pet-toys.js";
import { mountMoonComfort } from "./pet-comfort.js";
import { mountPetBubbles } from "./pet-bubbles.js";
import { directDrag } from "./direct-drag.js";
import * as sound from "./audio.js";
export function mountPet(
  stage,
  {
    log = () => {},
    onFeed = () => {},
    canFeed = () => true,
    isFull = () => false,
  } = {},
) {
  const button = stage.querySelector(".rabbit-button");
  if (!button) return { destroy() {}, eat() {} };
  const art = button.querySelector("svg");
  let bites = [];
  let timer,
    ambient,
    feeding = false,
    dead = false,
    previous = -1;
  const modes = ["looking", "washing", "sleepy", "sniffing"];
  function reset() {
    art.classList.remove(
      "ear-react",
      "belly-react",
      "face-react",
      "looking",
      "washing",
      "sleepy",
      "sniffing",
      "feeding",
      "contented",
      "toy-gaze",
      "toy-watch",
      "toy-paw",
      "pet-stroke",
      "pet-peeking",
      "pet-surprise",
    );
  }
  function act(mode, duration = 2300) {
    if (dead || feeding) return;
    clearTimeout(timer);
    reset();
    void art.getBoundingClientRect();
    art.classList.add(mode);
    timer = setTimeout(() => {
      if (!dead) reset();
    }, duration);
  }
  const tapPart = (part) => {
    sound.unlock();
    if (feeding) return;
    act(
      part === "ear"
        ? "ear-react"
        : part === "face"
          ? "face-react"
          : "belly-react",
    );
    sound.effect(
      part === "ear"
        ? "bunny-ear"
        : part === "face"
          ? "bunny-face"
          : "bunny-belly",
    );
    log("pet_interact", { part });
  };
  const touch = (e) => {
    if (e.detail === 0) tapPart(e.target.closest("[data-pet-part]")?.dataset.petPart || "belly");
  };
  const available = () => !feeding && !dead && !stage.classList.contains("is-dragging") && canFeed();
  let bubbles;
  const comfort = mountMoonComfort(stage, button, {
    act, log, onTap: tapPart,
    canPlay: () => available() && !toys.pointerActive() && !bubbles?.busy(),
    clearReaction: () => { clearTimeout(timer); reset(); },
  });
  button.addEventListener("click", touch);
  const toys = mountMoonToys(stage, {
    act,
    log,
    canPlay: () => available() && !comfort.pointerActive() && !bubbles?.busy(),
  });
  bubbles = mountPetBubbles(stage, {
    log, canPlay: () => available() && !comfort.pointerActive() && !toys.pointerActive(),
    prepare: () => { toys.stop(); comfort.stop(); },
  });
  function schedule() {
    clearTimeout(ambient);
    ambient = setTimeout(
      () => {
        if (!document.hidden && !feeding && !dead && !toys.busy() && !comfort.busy() && !bubbles.busy()) {
          let n = Math.floor(Math.random() * modes.length);
          if (n === previous) n = (n + 1) % modes.length;
          previous = n;
          act(modes[n], 3500);
        }
        if (!dead) schedule();
      },
      6500 + Math.random() * 4000,
    );
  }
  schedule();
  const basket = document.createElement("button");
  basket.className = "pet-carrot-basket";
  basket.setAttribute("aria-label", "把胡萝卜拖给月团团");
  basket.innerHTML =
    '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M42 35Q18 10 26 8Q47 7 51 31Q54 4 68 10Q75 17 58 37" fill="#82ae72" stroke="#507d64" stroke-width="4"/><path d="M30 36Q52 22 72 42Q65 72 35 95Q27 66 30 36" fill="#ecaa65" stroke="#a87343" stroke-width="4"/><path d="M33 51L48 57M51 70L61 72" stroke="#c7894d" stroke-width="4"/><path d="M12 80H88L80 106H20Z" fill="#cba476" stroke="#8b7259" stroke-width="4"/></svg>';
  stage.append(basket);
  const guide = document.createElement("div");
  guide.className = "pet-drag-guide";
  guide.setAttribute("aria-hidden", "true");
  guide.innerHTML =
    '<svg viewBox="0 0 180 90"><path d="M170 80Q100 90 25 15M25 15L30 37M25 15L48 17" fill="none" stroke="#fff2cc" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/></svg>';
  stage.append(guide);
  guide.hidden = isFull();
  basket.classList.toggle("full", isFull());
  const stopDrag = directDrag(stage, {
    source: ".pet-carrot-basket",
    ghostArt: carrotArt,
    ghostClass: "pet-food-in-hand",
    target: ".rabbit-button",
    disabled: () => feeding || toys.pointerActive() || comfort.pointerActive() || bubbles.busy() || !canFeed() || isFull(),
    drop: () => onFeed(),
    tap: () => onFeed(),
  });
  basket.onclick = (e) => {
    if (e.detail === 0) onFeed();
  };
  return {
    isEating() {
      return feeding;
    },
    eat(done) {
      bubbles.stop();
      toys.stop();
      comfort.stop();
      bites.forEach(clearTimeout);
      basket.classList.toggle("full", isFull());
      guide.hidden = true;
      clearTimeout(timer);
      reset();
      feeding = true;
      art.classList.add("feeding");
      sound.effect("bunny-munch");
      bites = [900, 1600, 2300].map((ms) =>
        setTimeout(() => {
          if (!dead) sound.effect("bunny-munch");
        }, ms),
      );
      bites.push(
        setTimeout(() => {
          if (!dead) sound.effect("bunny-content");
        }, 2700),
      );
      timer = setTimeout(() => {
        bites.forEach(clearTimeout);
        if (dead) return;
        feeding = false;
        guide.hidden = isFull();
        reset();
        act("contented", 1800);
        done?.();
      }, 3200);
    },
    reactFull() {
      act("contented", 2400);
      sound.effect("bunny-content");
    },
    destroy() {
      dead = true;
      toys.destroy();
      bubbles.destroy();
      comfort.destroy();
      stopDrag();
      basket.remove();
      guide.remove();
      clearTimeout(timer);
      clearTimeout(ambient);
      bites.forEach(clearTimeout);
      button.removeEventListener("click", touch);
    },
  };
}
