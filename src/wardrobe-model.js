import { wardrobe, wardrobeItems } from "./wardrobe-art.js";
import { ECONOMY } from "./economy.js";
import { rollDay, dayKey, uid } from "./model.js";
import { reserveForPet } from "./pet-budget.js";
export { reserveForPet, buyBubbleToy } from "./pet-budget.js";
export const hasOutfit = (s, id) =>
  id === "bare" ||
  (Object.hasOwn(wardrobeItems, id) &&
    Array.isArray(s.pet.wardrobe) &&
    s.pet.wardrobe.includes(id));
export function equipped(s, id) {
  const o = wardrobeItems[id];
  return o?.category === "clothes"
    ? s.pet.outfit === id
    : o?.category === "shoes"
      ? s.pet.shoes === id
      : s.pet.accessories?.[o?.slot] === id;
}
export function keepOutfit(s, id) {
  const o = Object.hasOwn(wardrobeItems, id) ? wardrobeItems[id] : null;
  if (id !== "bare" && !o) return false;
  rollDay(s);
  if (!hasOutfit(s, id)) {
    if (s.balance - o.price < reserveForPet(s)) return false;
    s.pet.wardrobe = [
      ...(Array.isArray(s.pet.wardrobe) ? s.pet.wardrobe : []),
      id,
    ];
    s.balance -= o.price;
    s.ledger.push({
      id: uid(),
      kind: "outfit",
      item: id,
      amount: -o.price,
      reason: "衣柜：" + o.name,
      at: new Date().toISOString(),
      day: dayKey(),
      economyVersion: ECONOMY.version,
    });
  }
  if (id === "bare" || o.category === "clothes") s.pet.outfit = id;
  else if (o.category === "shoes") s.pet.shoes = id;
  else s.pet.accessories = { ...s.pet.accessories, [o.slot]: id };
  return true;
}
export function removeWear(s, slot) {
  if (slot === "clothes") s.pet.outfit = "bare";
  else if (slot === "shoes") delete s.pet.shoes;
  else if (s.pet.accessories) {
    s.pet.accessories = { ...s.pet.accessories };
    delete s.pet.accessories[slot];
  }
}
// Keep shop pages stable while an item moves into the newest-first closet.
export function wardrobePages(s, category, mine) {
  const catalog = wardrobe[category];
  const owned = new Set(Array.isArray(s.pet.wardrobe) ? s.pet.wardrobe : []);
  const pages = [];
  if (mine) {
    const items = [...owned]
      .reverse()
      .map((id) => wardrobeItems[id])
      .filter((o) => o?.category === category);
    for (let i = 0; i < items.length; i += 6) pages.push(items.slice(i, i + 6));
  } else {
    for (const o of catalog) {
      const i = o.chapter;
      const group = (pages[i] ??= []);
      if (!owned.has(o.id)) group.push(o);
    }
  }
  const visible = pages.filter((page) => page.length);
  // Promote only shop pages. Owned pieces always retain reverse purchase order.
  if (!mine)
    visible.sort(
      (a, b) => Number(b[0].featured ?? false) - Number(a[0].featured ?? false),
    );
  return visible;
}
