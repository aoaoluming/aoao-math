import { firstPostcard } from "./moon-postcards.js";
import { checkpointCover } from "./checkpoint-symbols.js";
import { coverKind as family } from "./level-kind.js";
// The four postcard pictures and shield are also the entire first page.
// Later pages share their pictures with the games. Load only visible families.
const artists = {
  parade: async () => (await import("./parade-cover.js")).paradeCover,
  lantern: async () => (await import("./lantern-art.js")).lanternCover,
  nest: async () => (await import("./nest-art.js")).nestCover,
  track: async () => (await import("./track-art.js")).trackCover,
  window: async () => (await import("./window-art.js")).windowCover,
  dock: async () => (await import("./dock-art.js")).dockCover,
  courtyard: async () => (await import("./courtyard-art.js")).courtyardCover,
  family: async () => (await import("./family-games-art.js")).familyCover,
  garden: async () => (await import("./garden-challenge-art.js")).gardenCover,
  story: async () => (await import("./story-math-art.js")).storyMathCover,
  discovery: async () => (await import("./discovery-art.js")).discoveryCover,
  studio: async () => (await import("./math-studio.js")).studioCover,
  playroom: async () => (await import("./playroom-art.js")).playroomCover,
  workshop: async () => (await import("./workshop-art.js")).workshopCover,
  bonus: async () => (await import("./bonus-art.js")).coverBonus,
  weekend: async () => (await import("./weekend.js")).weekendCover,
};
const ready = new Map([
  ["first", firstPostcard],
  ["checkpoint", checkpointCover],
]);
const waiting = new Map();
export function artistFor(id) {
  const key = family(id);
  if (ready.has(key)) return Promise.resolve(ready.get(key));
  if (!waiting.has(key)) {
    const pending = artists[key]()
      .then((draw) => {
        ready.set(key, draw);
        return draw;
      })
      .finally(() => waiting.delete(key));
    waiting.set(key, pending);
  }
  return waiting.get(key);
}
export function homeCover(id, saved) {
  const draw = ready.get(family(id));
  if (draw) return draw(id, saved);
  return `<svg data-waiting-cover="${id}" viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="49" fill="#6776ab"/><path d="M77 26a39 39 0 1 0 25 57A46 46 0 0 1 77 26" fill="#fff0b3"/></svg>`;
}

export function fillCovers(root, savedQuestion) {
  for (const slot of root.querySelectorAll("[data-waiting-cover]")) {
    const id = Number(slot.dataset.waitingCover);
    const q = savedQuestion(id);
    artistFor(id)
      .then((draw) => {
        // A late reply may outlive several page turns or a profile change.
        if (slot.isConnected && root.contains(slot))
          slot.outerHTML = draw(id, q);
      })
      .catch(() => {
        slot.dataset.unavailable = "";
      });
  }
}
