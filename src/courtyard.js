import { mountPlayBoard } from "./play-board.js";
import {
  restoreCourtyard,
  courtyardAnswer,
  courtyardStories,
} from "./courtyard-model.js";
import { courtyardArt, yardGuide } from "./courtyard-art.js";
import {
  previewMove,
  release,
  progress,
  submissionKey,
} from "./courtyard-play.js";

export function mountCourtyard(root, options) {
  return mountPlayBoard(root, options, {
    key: "courtyard",
    stories: courtyardStories,
    restore: restoreCourtyard,
    answer: courtyardAnswer,
    art: courtyardArt,
    guide: yardGuide,
    previewMove,
    release,
    progress,
    submissionKey,
    capture({
      placements,
      cups,
      side,
      pair,
      single,
      widths,
      choice,
      angles,
      gust,
      seen,
      records,
      turned,
      marks,
    }) {
      return {
        placements,
        cups,
        side,
        pair,
        single,
        widths,
        choice,
        angles,
        gust,
        seen,
        records,
        turned,
        marks,
      };
    },
  });
}
