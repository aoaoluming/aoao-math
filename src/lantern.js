import { mountPlayBoard } from "./play-board.js";
import {
  lanternStory,
  fresh,
  answer,
  progress,
  release,
  capture,
  previewMove,
} from "./lantern-model.js";
import { art, guide, nightScene } from "./lantern-art.js";
export function mountLantern(root, options) {
  return mountPlayBoard(root, options, {
    key: "lantern",
    stories: { [options.run.level]: lanternStory(options.run.questions[0]) },
    restore(q, s) {
      if (
        s?.questionId === q.id &&
        s.variant === q.variant &&
        Number.isInteger(s.mask) &&
        s.mask >= 0 &&
        s.mask <= 63
      )
        return s;
      return {
        ...fresh(),
        questionId: q.id,
        variant: q.variant,
        ...(q.giftStart
          ? { split: q.stage === 2 ? [...q.giftStart] : Array(q.a).fill(-1) }
          : {}),
      };
    },
    answer,
    progress,
    release,
    capture,
    previewMove,
    backdrop: (q) => nightScene(q.kind),
    art: (q, d, g) => art(q, d, g, false),
    guide,
    countingGroup(d, g) {
      if (g.role === "gift") return "dish-" + d.split[g.index];
      if (g.role === "starPoint" && d.mask & (1 << g.index)) return "litStars";
      if (g.role === "echoDot") return "collection";
      if (
        ["bloom", "cap", "shell", "fish", "fruit"].includes(g.role) &&
        d.mask & (1 << g.index)
      )
        return "lit";
    },
    afterMove(g, d, paint, sound, scene) {
      // Celebrate a physical action, never a candidate answer. A rabbit
      // reacts to receiving any gift, including on an uneven plate.
      const rabbitTarget =
        g.dest === 0 || g.dest === 1
          ? '[data-guest="' + g.dest + '"]'
          : d.phase === "free"
            ? '[data-yard="rearrange"],[data-yard="demo"]'
            : '[data-yard="ride"]';
      const friend = scene.querySelector(rabbitTarget);
      if (friend) {
        friend.classList.add("night-delighted");
        setTimeout(() => friend.classList.remove("night-delighted"), 940);
      }
      for (const el of scene.querySelectorAll("[data-yard]")) {
        const { yard, index } = el.dataset;
        const changed = (g.startMask ^ d.mask) & (1 << Number(index));
        if (
          (changed &&
            [
              "bloom",
              "fruit",
              "fish",
              "shell",
              "cap",
              "starPoint",
              "count",
            ].includes(yard)) ||
          (yard === g.role &&
            Number(index) === g.index &&
            !["rearrange", "veil", "ride"].includes(yard))
        )
          el.classList.add("night-response");
      }
      sound.effect(
        g.role === "veil"
          ? "slide"
          : g.role === "rearrange"
            ? "bunny-ear"
            : "place",
      );
    },
    feedback(q, d, g, sound) {
      if (g.moved && g.beat !== d.mask) {
        if (g.beat != null) sound.effect("pickup");
        g.beat = d.mask;
      }
    },
  });
}
