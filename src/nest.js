import { mountPlayBoard } from "./play-board.js";
import {
  nestStories,
  restoreNest,
  capture,
  nestAnswer,
  progress,
  previewMove,
  release,
} from "./nest-model.js";
import { nestArt, nestGuide } from "./nest-art.js";
export function mountNest(root, options) {
  return mountPlayBoard(root, options, {
    key: "nest",
    stories: nestStories,
    restore: restoreNest,
    capture,
    answer: nestAnswer,
    progress,
    previewMove,
    release,
    art: nestArt,
    guide: nestGuide,
    afterMove(g, d, paint, sound) {
      sound.effect(
        ["leaf", "string", "perch", "knot", "stamp"].includes(g.role)
          ? "family-note-" + (d.operations % 4)
          : g.role === "finish"
            ? "family-note-3"
            : "place",
      );
    },
  });
}
