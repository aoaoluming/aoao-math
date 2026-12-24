import { mountPlayBoard } from "./play-board.js";
import {
  dockStories,
  dockAnswer,
  restoreDock,
  previewMove,
  release,
  progress,
} from "./dock-model.js";
import { dockArt, dockGuide } from "./dock-art.js";
export function mountDock(root, options) {
  return mountPlayBoard(root, options, {
    key: "dock",
    stories: dockStories,
    restore: restoreDock,
    capture: ({
      water,
      turns,
      marks,
      out,
      places,
      mallets,
      seen,
      pool,
      pulse,
    }) => ({ water, turns, marks, out, places, mallets, seen, pool, pulse }),
    afterMove(g, d, paint, sound) {
      if (g.role === "pool") paint({ ...d, playPulse: true });
      sound.effect(
        g.role === "drum"
          ? g.index
            ? "family-note-0"
            : "family-note-3"
          : g.role === "pool"
            ? "water"
            : "place",
      );
    },
    feedback(q, d, g, sound) {
      if (g.role !== "wheel") return;
      const pattern =
        d.phase === "free" ? [1, 2, 1, 2, 1, 2] : [...q.pattern, ...d.mallets];
      const n = pattern.length,
        k = Math.round(((90 - d.rotation) * n) / 360);
      if (g.beat !== k && g.moved) {
        g.beat = k;
        sound.instrument(pattern[((k % n) + n) % n] === 1 ? "pickup" : "press");
      }
    },
    answer: dockAnswer,
    art: dockArt,
    guide: dockGuide,
    previewMove,
    release,
    progress,
  });
}
