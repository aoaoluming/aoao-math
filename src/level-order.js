// Storage IDs never change: existing learning, progress and ledgers remain attached.
export const GARDEN_LEVEL = 63;
export const displayLevel = (id) =>
  id === GARDEN_LEVEL ? 35 : id >= 35 && id <= 62 ? id + 1 : id;
export const orderLevels = (list) =>
  [...list].sort((a, b) => displayLevel(a.id) - displayLevel(b.id));
