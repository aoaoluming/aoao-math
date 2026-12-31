import { flowers } from "./seed-catalog.js";
import { numeral } from "./nursery-lines.js";
import { spokenName, visitGreeting } from "./friend-lines.js";

const fruit = {
  banana: "一根",
  apple: "一个",
  strawberry: "一颗",
  grape: "一串",
};
function specimen(seed) {
  const f = flowers[seed];
  const what =
    f.number == null
      ? (fruit[seed] || "一朵") + f.name
      : "一朵写着" + numeral(f.number) + "的数字花";
  return what;
}
export function giftSentence(name, seed) {
  return spokenName(name) + "送你" + specimen(seed) + "！";
}
export function pickSentence(name, seed) {
  return spokenName(name) + "来摘了" + specimen(seed) + "！";
}
export const also = (seed) => "还有" + specimen(seed) + "！";
export const including = (seed) => "里面有" + flowers[seed].name + "。";
export const helped = "还帮你浇了水！";
export function bouquetLine(name, n, giving = true) {
  const count =
    n == null ? "好多" : n === 2 ? "两" : n > 999 ? String(n) : numeral(n);
  return spokenName(name) + (giving ? "送你" : "来摘了") + count + "朵花！";
}
export const recordedCount = (n) =>
  n <= 20 || n === 50 || n === 100 ? n : null;
// The first two different flowers fit in one short announcement. For a
// longer visit, name a specimen and leave the rest available on demand.
export function reportVoice(r) {
  const who = spokenName(r.name);
  if (!r.picked)
    return {
      localText: who + "帮你浇了" + r.water + "次水。",
      recording: visitGreeting(r.name, true, false),
    };
  const [first, second] = Object.keys(r.flowers);
  const extra = r.water ? helped : "";
  if (r.picked === 1) return { localText: pickSentence(r.name, first) + extra };
  if (r.picked === 2 && second)
    return {
      localText:
        who +
        "来摘了" +
        flowers[first].name +
        "和" +
        flowers[second].name +
        "！" +
        extra,
      recording: pickSentence(r.name, first) + also(second) + extra,
    };
  const rest = including(first) + extra;
  return {
    localText: bouquetLine(r.name, r.picked, false) + rest,
    recording: bouquetLine(r.name, recordedCount(r.picked), false) + rest,
  };
}
