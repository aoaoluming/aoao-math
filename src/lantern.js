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
import { art, guide } from "./lantern-art.js";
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
      return { ...fresh(), questionId: q.id, variant: q.variant };
    },
    answer,
    progress,
    release,
    capture,
    previewMove,
    art,
    guide,
    feedback(q, d, g, sound) {
      if (g.moved && g.beat !== d.mask) {
        if (g.beat != null) sound.effect("pickup");
        g.beat = d.mask;
      }
    },
  });
}
