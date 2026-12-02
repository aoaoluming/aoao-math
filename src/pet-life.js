import * as sound from "./audio.js";
export function mountPet(stage, { log = () => {} } = {}) {
  const button = stage.querySelector(".rabbit-button");
  if (!button) return { destroy() {}, eat() {} };
  const art = button.querySelector("svg");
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
  const touch = (e) => {
    e.preventDefault();
    e.stopPropagation();
    sound.unlock();
    if (feeding) {
      sound.effect("tap");
      return;
    }
    const part =
      e.target.closest("[data-pet-part]")?.dataset.petPart || "belly";
    act(
      part === "ear"
        ? "ear-react"
        : part === "face"
          ? "face-react"
          : "belly-react",
    );
    sound.effect(part === "belly" ? "pop" : "tap");
    log("pet_interact", { part });
  };
  button.addEventListener("click", touch);
  const toy = document.createElement("button");
  toy.className = "moon-toy";
  toy.setAttribute("aria-label", "转转月亮小风车");
  toy.innerHTML = "<span>✣</span><i></i>";
  stage.append(toy);
  toy.onclick = () => {
    if (feeding) return;
    toy.classList.toggle("turning");
    act("looking", 3000);
    sound.effect("sparkle");
    log("pet_interact", { part: "windmill" });
  };
  function schedule() {
    clearTimeout(ambient);
    ambient = setTimeout(
      () => {
        if (!document.hidden && !feeding && !dead) {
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
  return {
    eat() {
      clearTimeout(timer);
      reset();
      feeding = true;
      art.classList.add("feeding");
      sound.effect("tap");
      const bites = [900, 1600, 2300].map((ms) =>
        setTimeout(() => {
          if (!dead) sound.effect("pop");
        }, ms),
      );
      timer = setTimeout(() => {
        bites.forEach(clearTimeout);
        if (dead) return;
        feeding = false;
        reset();
        act("contented", 1800);
      }, 3200);
    },
    reactFull() {
      act("contented", 2400);
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      clearTimeout(ambient);
      button.removeEventListener("click", touch);
    },
  };
}
