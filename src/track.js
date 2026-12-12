import { mountPlayBoard } from "./play-board.js";
import {
  trackStories,
  restoreTrack,
  capture,
  trackAnswer,
  progress,
  previewMove,
  release,
} from "./track-model.js";
import { trackArt, trackGuide } from "./track-art.js";
export function mountTrack(root, options) {
  return mountPlayBoard(root, options, {
    key: "track",
    stories: trackStories,
    restore: restoreTrack,
    capture,
    answer: trackAnswer,
    progress,
    previewMove,
    release,
    art: trackArt,
    guide: trackGuide,
    feedback(q, d, g, sound) {
      if (!g.moved) return;
      const beat =
        g.role === "cascade"
          ? Math.floor(d.travel / 22)
          : g.role === "walk"
            ? d.step
            : g.role === "tire"
              ? Math.round(d.units)
              : null;
      if (beat !== null && g.beat !== beat) {
        sound.effect(beat % 2 ? "pickup" : "place");
        g.beat = beat;
      }
    },
    afterMove(g, d, paint, sound) {
      sound.effect(
        g.role === "lever"
          ? "press"
          : g.role === "drive"
            ? "family-note-3"
            : "place",
      );
    },
  });
}
