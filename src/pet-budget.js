import { ECONOMY } from "./economy.js";
import { rollDay, dayKey, uid } from "./model.js";
export const reserveForPet = (s) => Math.max(0, ECONOMY.dailyFood - s.pet.fed);

export function buyBubbleToy(s, shape = "flower") {
  rollDay(s);
  if (s.pet.toys?.includes("flower-bubbles")) return true;
  if (s.balance - 2 < reserveForPet(s)) return false;
  s.balance -= 2;
  s.pet.bubbleStyle = ["round", "heart", "flower", "star"].includes(shape)
    ? shape
    : "flower";
  s.pet.toys = [...(s.pet.toys || []), "flower-bubbles"];
  s.ledger.push({
    id: uid(),
    kind: "pet-toy",
    amount: -2,
    item: "flower-bubbles",
    reason: "永久花式泡泡棒",
    at: new Date().toISOString(),
    day: dayKey(),
    economyVersion: ECONOMY.version,
  });
  return true;
}
