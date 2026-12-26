// Synchronous entry point for authors, migration tools and the full question audit.
// The browser selects just the matching provider in activity-loaders.js.
export * from "./first-trip.js";
import { levelKind } from "./level-kind.js";
import { questionBank } from "./question-bank.js";
import { extendedVariants } from "./trip-model.js";
import * as checkpoint from "./checkpoint-model.js";
import * as garden from "./garden-challenge-model.js";
import * as adventure from "./first-trip.js";
import * as weekend from "./weekend-model.js";
import * as bonus from "./bonus-model.js";
import * as story from "./story-math-model.js";
import * as family from "./family-games-model.js";
import * as track from "./track-model.js";
import * as dock from "./dock-model.js";
import * as windowGame from "./window-model.js";
import * as nest from "./nest-model.js";
import * as courtyard from "./courtyard-model.js";
import * as lantern from "./lantern-model.js";
const providers = {
  checkpoint: { ...checkpoint, ...garden },
  adventure,
  weekend,
  bonus,
  story,
  family,
  track,
  dock,
  window: windowGame,
  nest,
  courtyard,
  lantern,
};
function deck(level) {
  const kind = levelKind(level);
  return questionBank(kind, providers[kind], extendedVariants);
}
export function adventureQuestionVariants(level) {
  return deck(level).adventureQuestionVariants(level);
}
export function adventureQuestions(level, previous = [], random = Math.random) {
  return deck(level).adventureQuestions(level, previous, random);
}
export function newAdventure(level) {
  return deck(level).newAdventure(level);
}
