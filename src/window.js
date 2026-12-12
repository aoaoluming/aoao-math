import { mountPlayBoard } from "./play-board.js";
import {
  windowStories,
  restoreWindow,
  capture,
  windowAnswer,
  progress,
  previewMove,
  release,
  submissionKey,
} from "./window-model.js";
import { windowArt, windowGuide } from "./window-art.js";
export function mountWindow(root, options) {
  return mountPlayBoard(root, options, {
    key: "window",
    stories: windowStories,
    restore: restoreWindow,
    capture,
    answer: windowAnswer,
    progress,
    previewMove,
    release,
    submissionKey,
    art: windowArt,
    guide: windowGuide,
    onHelp(q, d, paint) {
      if (q.level === 91) paint({ ...d, peek: true });
    },
    afterMove(g, d, paint, sound) {
      sound.effect(
        g.role === "door"
          ? "family-note-0"
          : g.role === "finish"
            ? "family-note-3"
            : "place",
      );
    },
  });
}
