import { group as at, line, dot, oval } from "./moon-art.js";
import { nightPieces } from "./night-props.js";
const objects = nightPieces("");
const fill = (d, c) => line(d, c, "none", 0);
const stroke = (d, c, w = 3) => line(d, "none", c, w);
const block = (x, y, w, h, r, c, s = "none", t = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${t}"/>`;
const ink = "#674253",
  cream = "#fff6d2";
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const glimmer = fill("M0-13Q1-1 11 0Q1 1 0 14Q-1 1-11 0Q-1-1 0-13", "#ffe8a8");
const nightTop = repeat(29, (i) => {
  const x = 15 + ((i * 133) % 1400),
    y = 9 + ((i * 79) % 700);
  if (y < 188 || (x < 537 && y > 430 && y < 695)) return "";
  return at(x, y, glimmer, "scale(" + (0.26 + 0.13 * (i % 4)) + ")");
});
const peaks =
  fill(
    "M0 613Q95 512 205 624T538 608T912 650Q1116 699 1289 549L1400 472V800H0Z",
    "#7dbed035",
  ) +
  fill(
    "M0 657Q205 530 439 638T816 681Q990 560 1174 641Q1272 701 1400 575V800H0Z",
    "#465d8e8c",
  ) +
  fill(
    "M0 674Q110 594 315 716T766 699Q1045 613 1180 695T1400 645V800H0Z",
    "#303e70",
  ) +
  repeat(18, (i) => {
    const x = i * 89 - 25,
      y = 716 + 28 * Math.sin(i / 2);
    return at(
      x,
      y,
      fill("M-30 65V-3L0-27L32 0V65Z", "#27335e") +
        fill("M-40 2L0-36L40 2H28L0-20L-26 2Z", "#232d52") +
        block(-18, 7, 12, 14, 3, i % 3 ? "#ffd594" : "#7e89a5") +
        block(8, 7, 12, 14, 3, "#f2b984"),
      "scale(" + (0.65 + 0.18 * (i % 3)) + ")",
    );
  }) +
  fill(
    "M0 710Q150 750 290 761T642 740T908 752Q1224 732 1400 691V800H0Z",
    "#202c55",
  );
export const homeSky = `<svg class="moon-valley" viewBox="0 0 1400 800" preserveAspectRatio="none" aria-hidden="true">
 ${fill("M-40 226Q230-108 694 35T1440-22V56Q1111 257 694 101T-20 310Z", "#68d7d216")}
 ${stroke("M-10 304Q202-58 594 75T1410 22", "#a6fcde1e", 5)}
 ${nightTop + peaks}
 </svg>`;
export const moonWindow = `<svg class="moon-window-view" viewBox="0 0 400 238" preserveAspectRatio="none" aria-hidden="true">
 ${line("M49 159C54-42 327-37 351 159Z", "#e6f6ee10", "#e1fcff44", 3)}
 ${stroke("M22 99Q97-21 200 38Q299 94 372 59", "#d6ffeb55", 2)}
 ${at(113, 35, glimmer) + at(265, 63, glimmer, "scale(.65)")}
 ${fill("M38 163Q36 123 63 128Q74 115 99 136Q133 118 147 156H360V189H30Z", "#fff8e532")}
 </svg>`;
const sky = (a, b, c) =>
  block(7, 6, 146, 122, 33, a) +
  fill("M7 91Q31 57 77 79T153 67V100Q152 126 124 127H41Q10 127 7 102Z", b) +
  oval(43, 34, 18, 8, c) +
  oval(63, 31, 19, 11, c) +
  oval(73, 35, 21, 7, c);
const wheel = (x) =>
  dot(x, 101, 17, "#3c4264", ink) + dot(x, 101, 8, "#fff7c9");
const giftBus =
  sky("#95d8e2", "#7bb990", "#fffce3") +
  block(15, 33, 132, 68, 15, "#ffc440", ink, 5) +
  block(20, 69, 122, 20, 3, "#f18d4f") +
  block(35, 24, 93, 12, 6, "#f16f64", ink) +
  repeat(
    3,
    (i) =>
      block(27 + i * 32, 44, 26, 24, 5, "#89e3eb", ink, 3) +
      stroke(`M${31 + i * 32} 58l7-9`, cream, 4),
  ) +
  block(123, 48, 18, 24, 4, "#b5f0f3", ink, 3) +
  stroke("M24 79H120", cream, 5) +
  dot(136, 84, 6, cream, ink) +
  wheel(44) +
  wheel(118);
const pond =
  sky("#83d8e5", "#3da4c5", "#c0fcfd") +
  at(63, 59, objects[6], "scale(.94)") +
  at(112, 92, objects[6], "scale(-.66 .66)") +
  stroke("M25 103q9 6 20 0t20 0", "#befffd", 4) +
  oval(125, 36, 8, 8, "#ffffff44", "white", 3) +
  oval(112, 22, 5, 5, "#ffffff44", "white", 2);
const party =
  sky("#bbabdb", "#938ac8", "#dbd2fb") +
  repeat(3, (i) =>
    at(
      35 + i * 44,
      37 + (i % 2 ? 0 : 11),
      stroke("M0 14L0 54", cream, 3) +
        oval(0, 0, 20, 24, ["#ff8888", "#ffce56", "#8be4c6"][i], ink, 3) +
        stroke("M-12-3q0-8 7-12", "#fff8dd", 4),
    ),
  ) +
  block(29, 82, 101, 32, 9, "#ffb883", ink, 4) +
  stroke("M33 96H126", "#eb7179", 5) +
  line(
    "M29 89Q23 67 47 72H115Q136 69 130 87Q124 95 111 87Q101 96 91 87Q81 97 69 88Q57 96 47 87Q40 96 29 89",
    cream,
    ink,
    3,
  ) +
  dot(79, 67, 10, "#ef5153", ink) +
  stroke("M24 116H136", ink, 6);
const basket =
  sky("#a6decc", "#72bf99", "#dffae5") +
  stroke("M90 59L97 31M114 65L123 37", "#fff6c2", 5) +
  at(110, 43, objects[7], "rotate(20) scale(.69)") +
  at(53, 70, objects[7], "rotate(-15) scale(.7)") +
  line("M27 82H135L124 116H36Z", "#c98754", ink, 4) +
  stroke("M58 91V109M80 91V109M102 91V109", "#ffda93", 6) +
  block(19, 78, 120, 14, 6, "#ffd078", ink);
const scenes = [pond, giftBus, party, basket];
export function firstPostcard(level) {
  return `<svg data-postcard="${level}" viewBox="0 0 160 134" aria-hidden="true">${scenes[level - 1]}</svg>`;
}
