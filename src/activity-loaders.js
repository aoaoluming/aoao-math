import { levelKind } from "./level-kind.js";
import { hasInterlude } from "./course.js";

import { questionBank } from "./question-bank.js";
const providers = {
  checkpoint: async () => {
    const [checkpoint, garden] = await Promise.all([
      import("./checkpoint-model.js"),
      import("./garden-challenge-model.js"),
    ]);
    return { ...checkpoint, ...garden };
  },
  adventure: () => import("./first-trip.js"),
  weekend: () => import("./weekend-model.js"),
  bonus: () => import("./bonus-model.js"),
  story: () => import("./story-math-model.js"),
  family: () => import("./family-games-model.js"),
  track: () => import("./track-model.js"),
  dock: () => import("./dock-model.js"),
  window: () => import("./window-model.js"),
  nest: () => import("./nest-model.js"),
  courtyard: () => import("./courtyard-model.js"),
  lantern: () => import("./lantern-model.js"),
};
export async function loadBank(id) {
  const kind = levelKind(id);
  const extended = [
    "lantern",
    "nest",
    "track",
    "window",
    "dock",
    "courtyard",
  ].includes(kind);
  const [provider, trip] = await Promise.all([
    providers[kind](),
    extended ? import("./trip-model.js") : null,
  ]);
  return questionBank(kind, provider, trip?.extendedVariants);
}
const boards = {
  adventure: async () => (await import("./adventure.js")).mountAdventure,
  weekend: async () => (await import("./weekend.js")).mountWeekend,
  bonus: async () => (await import("./bonus.js")).mountBonus,
  story: async () => (await import("./story-math.js")).mountStoryMath,
  checkpoint: async () =>
    (await import("./garden-challenge.js")).mountGardenChallenge,
  family: async () => (await import("./family-games.js")).mountFamilyGames,
  courtyard: async () => (await import("./courtyard.js")).mountCourtyard,
  dock: async () => (await import("./dock.js")).mountDock,
  window: async () => (await import("./window.js")).mountWindow,
  track: async () => (await import("./track.js")).mountTrack,
  nest: async () => (await import("./nest.js")).mountNest,
  lantern: async () => (await import("./lantern.js")).mountLantern,
};
export async function loadLevel(id, existing) {
  const interlude = existing ? existing.adventure.sideTrip : hasInterlude(id);
  const [mount, model, extra] = await Promise.all([
    boards[levelKind(id)](),
    existing ? null : loadBank(id),
    interlude ? import("./play-interlude.js") : null,
  ]);
  return { mount, model, withInterlude: extra?.withInterlude };
}

// Each pair returns the original view and controller. No controller is
// mounted before all resources needed for its first interaction have arrived.
export async function loadCompanion(mode, dress) {
  if (mode === "nursery")
    return (await import("./nursery.js")).nurseryRoom(dress);
  if (mode === "garden") {
    const [{ gardenView }, { mountGarden }] = await Promise.all([
      import("./dew-ui.js"),
      import("./dew.js"),
    ]);
    return {
      view: gardenView,
      mount: (root, state, opts) => mountGarden(root, state, opts, dress),
    };
  }
  if (mode === "build" || mode === "draw") {
    const { workshopView, mountWorkshop } = await import("./moon-create.js");
    return {
      view: () => workshopView(mode),
      mount: (root, state, opts) => mountWorkshop(root, mode, state, opts),
    };
  }
  if (mode === "walk") {
    const { walkView, mountWalk } = await import("./moon-walk.js");
    return {
      view: walkView,
      mount: (root, state, opts) => mountWalk(root, state, opts, dress),
    };
  }
  if (mode === "toys") {
    const { mountBox } = await import("./moon-box.js");
    return {
      view: () => '<section class="moon-box"></section>',
      mount: (root, state, opts) => mountBox(root, state, opts, dress),
    };
  }
  if (mode === "music")
    return (await import("./companion-duet.js")).musicRoom(dress);
  if (mode === "bubbles")
    return (await import("./pet-bubble-garden.js")).bubbleRoom(dress);
  const { companionView, mountCompanion } = await import("./pet-companion.js");
  return {
    view: (state) => companionView(mode, state),
    mount: (root, state, opts) => mountCompanion(root, mode, state, opts),
  };
}
