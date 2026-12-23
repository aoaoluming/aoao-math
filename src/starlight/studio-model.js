import { wardrobeItems } from "../wardrobe-art.js";
import { wardrobePages } from "../wardrobe-model.js";

// The studio includes both purchased and unpurchased pieces, even sold-out themes.
const pages = {};
for (const category of ["clothes", "jewelry", "shoes", "scarves"]) {
  const all = wardrobePages({ pet: {} }, category, false);
  pages[category] = [
    ...all.filter((group) => group[0].starlight),
    ...all.filter((group) => !group[0].starlight),
  ];
}
const scarfPage = new Map(
  pages.scarves.flatMap((group, i) => group.map((o) => [o.theme.index, i])),
);

// Join on theme and within-theme position. Legacy dress and shoe cuts vary.
const byTheme = (category) =>
  new Map(
    pages[category].map((group) => {
      const pieces = group.filter((o) => o.theme);
      return [pieces[0].theme.key, pieces];
    }),
  );
const ornaments = byTheme("jewelry"),
  footwear = byTheme("shoes");
pages.sets = pages.clothes.map((group) =>
  group
    .filter((item) => item.theme)
    .map((dress, i) => ({
      id: "look-" + dress.id,
      name: dress.name,
      theme: dress.theme,
      chapter: dress.chapter,
      category: "sets",
      slot: "set",
      color: dress.color,
      pieces: [
        dress,
        ornaments.get(dress.theme.key)[i],
        footwear.get(dress.theme.key)[i],
      ],
    })),
);

export const studioPages = (category) => pages[category];
export const slots = [
  "clothes",
  "head",
  "ear",
  "neck",
  "chest",
  "wrist",
  "shoes",
  "scarf",
];

export function studioLook(pet) {
  const ids = { ...pet.accessories, clothes: pet.outfit, shoes: pet.shoes };
  return Object.fromEntries(
    slots
      .filter(
        (slot) =>
          Object.hasOwn(wardrobeItems, ids[slot]) &&
          wardrobeItems[ids[slot]].slot === slot,
      )
      .map((slot) => [slot, ids[slot]]),
  );
}

export function wornLook({ clothes, shoes, ...accessories }) {
  return { outfit: clothes || "bare", shoes, accessories };
}

export function tryPiece(look, item) {
  if (!item.pieces) return { ...look, [item.slot]: item.id };
  const next = look.scarf ? { scarf: look.scarf } : {};
  for (const piece of item.pieces) next[piece.slot] = piece.id;
  return next;
}

// All changes are ephemeral. No reference to the actual pet or wallet is kept.
export function createStudio(pet, firstItem) {
  const base = studioLook(pet);
  let look = base;
  let focus = wardrobeItems[Object.values(base)[0]] || null;
  const history = [];
  let category = "sets";
  let chapter =
    firstItem?.theme?.index ?? firstItem?.chapter ?? pages.sets[0][0].chapter;
  const pageFor = () => {
    if (category === "scarves") return scarfPage.get(chapter) ?? 0;
    return Math.max(
      0,
      pages[category].findIndex((group) => group[0].chapter === chapter),
    );
  };
  const apply = (next, choice) => {
    if (slots.some((k) => look[k] !== next[k])) {
      history.push({ look, focus });
      if (history.length > 24) history.shift();
    }
    look = next;
    focus = choice;
  };
  if (firstItem) apply(tryPiece(base, firstItem), firstItem);
  return {
    get category() {
      return category;
    },
    get page() {
      return pageFor();
    },
    get groups() {
      return pages[category];
    },
    get look() {
      return look;
    },
    get focus() {
      return focus;
    },
    get canUndo() {
      return !!history.length;
    },
    browse(next) {
      category = next;
    },
    turn(index) {
      const first = pages[category][index]?.[0];
      if (first) chapter = first.theme?.index ?? first.chapter;
    },
    choose(item) {
      chapter = item.theme?.index ?? item.chapter;
      apply(tryPiece(look, item), item);
    },
    focusSlot(slot) {
      if (look[slot]) focus = wardrobeItems[look[slot]];
    },
    remove(slot) {
      if (!look[slot]) return;
      const next = { ...look };
      delete next[slot];
      apply(next, wardrobeItems[next[slots.find((k) => next[k])]] ?? null);
    },
    undo() {
      if (history.length) ({ look, focus } = history.pop());
    },
  };
}
