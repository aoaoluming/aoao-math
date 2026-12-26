import { actionArt, gestureHand } from "./interaction-art.js";
import { dot, group as at, line, spark } from "./moon-art.js";
import { beadArt, flowerArt } from "./dew-art.js";
import {
  leaves,
  pots,
  tip,
  inCloud,
  matched,
  capacity,
  wishes,
  beadSlots,
} from "./dew-model.js";
import { gardenWorld } from "./dew-scene.js";

const card = (art) =>
  `<svg viewBox="-50 -50 100 100" aria-hidden="true">${art}</svg>`;
const path = (d) => line(d, "none", "#335f61", 9);
const fresh = card(at(0, 0, beadArt(), "scale(1.88)"));
const wish = card(at(0, -4, flowerArt(1)));
const next = card(path("M-35 0H31L3-28M31 0L3 28"));
const undo = card(path("M-13-30L-36-5L-13 18M-33-5H12Q42-5 35 14Q31 32 6 32"));
export const gardenIcon = card(
  line(
    "M0 21Q-47 12-45-14Q-12-12 0 14Q8-29 43-21Q48 11 0 21",
    "#77c991",
    "#326e5d",
    4,
  ) +
    at(-4, -19, flowerArt(0), "scale(.84)") +
    line("M-31 12H31L22 42H-22Z", "#f5b270", "#8b5847", 4) +
    at(29, 10, beadArt(), "scale(.8)"),
);
const button = (part, name, art, word = "") =>
  `<button data-dew="${part}" aria-label="${name}">${art}${word ? "<span>" + word + "</span>" : ""}</button>`;
export function gardenView() {
  return `<section class="dew-room">
  <header>${button("home", "回家", actionArt("home"))}<h1>露珠花房</h1>
    <div class="dew-options">${button("free", "自由浇花", fresh, "自由玩")}${button("wish", "按花愿分水", wish, "花愿")}</div>
    ${button("undo", "退回上一步", undo)}${button("listen", "再听再看", actionArt("listen"))}
  </header>
  <main><svg class="dew-board" viewBox="0 0 1200 625" aria-label="轻点云朵下雨，按叶尖改方向，点蝴蝶让叶子轮流翻面。">${gardenWorld()}</svg></main>
  <footer><p aria-live="polite"></p>${button("next", "换个花愿", next, "换花愿")}</footer>
 </section>`;
}

export const words = {
  cloud: "点一点白云，落下一滴水。",
  leaf: "把叶子的一边往下压。",
  spring: "点一下蝴蝶，叫醒它。",
  awake: "叶子会自己翻过来！",
  sleep: "蝴蝶睡着了。",
  pour: "按住白云，让小雨一直下。",
  back: "把水珠往上推，送回云里。",
  wish: "每个空圈，放一滴水。",
  more: "数数花盆上的空圈。",
  bloom: "花儿都开啦！",
  again: "点一下白云，把水珠收回来。",
  trail: "看看水珠滚到哪里去。",
  both: "试试让两边轮流接水。",
  aim: "点一点叶尖，再点白云。",
  flower: "第一朵花开啦！",
  album: "点一下小兔，看看你种的花。",
};
export function hint(g, b) {
  const n = inCloud(b);
  if (b.drop) return ["trail", words.trail];
  if (matched(b)) return ["bloom", words.bloom];
  if (n === 0)
    return g.mode === "wish" ? ["back", words.back] : ["again", words.again];
  if (n === capacity)
    return ["cloud", g.mode === "wish" ? words.wish : words.cloud];
  if (g.mode === "wish" && b.water.some((n, i) => n > wishes[b.goal][i]))
    return ["back", words.back];
  if (!(g.seen & 2)) return ["leaf", words.leaf];
  if (!(g.seen & 4) && n <= 4) return ["spring", words.spring];
  if (b.spring.some(Boolean) && !(g.seen & 8)) return ["pour", words.pour];
  return ["aim", words.aim];
}
export function demonstration(b, kind, t) {
  if (kind === "trail" || kind === "bloom") return "";
  if (kind === "album") return gestureHand(146, 191, 0, 0, "tap");
  if (kind === "back") {
    const extra = pots.flatMap((x, i) =>
      beadSlots(b, i)
        .filter((s) => s.extra)
        .map((s) => x + s.x),
    );
    if (extra.length) return gestureHand(extra[t % extra.length], 546, 0, -97);
    return "";
  }
  if (kind === "spring") {
    const { x, y } = leaves[t % 3];
    return gestureHand(x, y + 52, 0, 0, "tap");
  }
  if (kind === "leaf" || (kind === "aim" && t % 2 === 0)) {
    const i = Math.floor(t / (kind === "aim" ? 2 : 1)) % 3;
    const [x] = tip(i, -b.side[i]);
    return gestureHand(x, leaves[i].y - 36, 0, 73);
  }
  return gestureHand(600, 74, 0, 0, "tap");
}
export function splash(i, win) {
  return at(
    pots[i],
    476,
    Array.from({ length: win ? 13 : 6 }, (_, k) => {
      const a =
        0.37 + ((k % (win ? 13 : 6)) * (Math.PI - 0.74)) / (win ? 12 : 5);
      const x = Math.round(Math.cos(a) * (win ? 159 : 62)),
        y = -Math.round(Math.sin(a) * (win ? 158 : 80));
      return `<g class="dew-splash" style="--sx:${x}px;--sy:${y}px">${win ? spark(0, 0) : dot(0, 0, 7, "#97edff", "#f2ffff")}</g>`;
    }).join(""),
  );
}
