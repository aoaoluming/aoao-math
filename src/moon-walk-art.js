import { group, line, oval, dot, guide } from "./moon-art.js";
import { gradient, glint, crescent } from "./moon-winter-art.js";
import {
  stops,
  blooms,
  sun,
  wingPosition,
  onEar,
  caps,
} from "./moon-walk-model.js";

const shape = (d, c) => line(d, c, "none");
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const leaf = (x, y, a, k, c = "#5caa82") =>
  group(
    x,
    y,
    shape("M0 0Q-30-5-26-48Q16-35 0 0", c) +
      line("M-3-4L-18-33", "none", "#ffffff5a", 2),
    `rotate(${a}) scale(${k})`,
  );
const cloud = (x, y, k) =>
  group(
    x,
    y,
    shape(
      "M-91 2Q-91-22-54-19C-50-64 13-61 18-25Q51-36 61-10Q86-16 96 2Z",
      "#fff8e0",
    ),
    `scale(${k})`,
  );
const trunk = (x, y, k) =>
  group(
    x,
    y,
    line("M0 0L-3-80M-2-24L-29-56M-2-42L23-64", "none", "#835369", 8) +
      oval(-27, -68, 29, 32, "#498978") +
      oval(22, -75, 27, 35, "#69ad7f") +
      oval(-6, -99, 38, 55, "#68b17e") +
      oval(-18, -120, 22, 25, "#a1cd83") +
      dot(14, -95, 9, "#f9b578") +
      dot(-27, -66, 7, "#fee798"),
    `scale(${k})`,
  );

const hills =
  gradient("walk-sky", ["var(--sky-top)", "var(--sky-end)"]) +
  gradient("walk-grass", ["var(--grass-top)", "var(--grass-end)"]) +
  gradient("walk-lake", ["var(--pool-top)", "var(--pool-end)"]) +
  gradient("walk-path", ["var(--path-top)", "var(--path-end)"]) +
  gradient("walk-wing", ["#f5b7fd", "#9761cf"]) +
  gradient("walk-lamp", ["#ffee8a", "#ffbd56"]);
const branch = (x, y, flip) =>
  group(
    x,
    y,
    line("M-9 254Q74 166 42-59M40 103Q118 0 244-5", "none", "#77506a", 32) +
      line("M-9 225Q48 133 25 75M38 79Q96 11 153 2", "none", "#ab735b", 7) +
      [
        [0, 90, 76],
        [74, 35, 63],
        [149, -8, 54],
        [211, -16, 49],
        [263, -25, 41],
      ]
        .map(
          ([x, y, r]) =>
            dot(x, y, r, "#358a78") +
            dot(x - 7, y - r * 0.45, r * 0.9, "#60a978") +
            dot(x + 15, y - r * 0.64, r * 0.51, "#9ccf7c"),
        )
        .join("") +
      [
        [48, 98, 61],
        [128, 43, 106],
        [164, 41, 151],
        [231, 12, 101],
      ]
        .map(([i, j, k]) => leaf(i, j, k, 0.62, "#bed872"))
        .join("") +
      [
        [39, 129],
        [101, 59],
        [208, 13],
      ]
        .map(
          ([x, y]) => dot(x, y, 8, "#ffbf76") + dot(x - 2, y - 2, 3, "#fff1b7"),
        )
        .join(""),
    `scale(${flip} 1)`,
  );

function cottage(x, y, k) {
  return group(
    x,
    y,
    shape("M-61 0L-65-51Q-10-83 3-92Q30-64 60-55L62 1Z", "#ffe6ae") +
      shape("M-1-82L63-49 62 0H34Z", "#e9a379") +
      line(
        "M-83-46L-41-93Q-31-107-22-104L40-99 78-47Q7-36-22-76L-51-48Z",
        "#c05e69",
        "#915264",
        3,
      ) +
      line("M-72-50L-29-101L21-98", "none", "#fc9679", 7) +
      line("M-38 0V-22A15 15 0 0 1-8-22V0", "#8b6578", "#a25c56", 3) +
      '<g class="night-sky">' +
      dot(21, -26, 32, "#ffdb832e") +
      dot(21, -26, 20, "#fff7ac58") +
      "</g>" +
      dot(21, -26, 13, "var(--window)", "#985e63") +
      line("M20-37V-15M9-26H31", "none", "#ab645e", 3),
    `scale(${k})`,
  );
}
const town =
  trunk(362, 165, 0.45) +
  trunk(405, 169, 0.61) +
  cottage(456, 167, 0.68) +
  trunk(490, 172, 0.34) +
  trunk(707, 160, 0.53) +
  cottage(758, 167, 0.43) +
  trunk(797, 166, 0.49) +
  trunk(922, 199, 0.51);

function fence() {
  const plank = "M-9-40L-2-48Q2-51 7-45L10-40V12H-9Z";
  return (
    line(
      "M669 210Q830 177 1000 220M669 233Q830 200 1000 243",
      "none",
      "#ad775d",
      11,
    ) +
    many(8, (i) =>
      group(
        675 + 46 * i,
        231 - 21 * Math.sin(i * 0.46),
        line(plank, "#f2c288", "#bb7f68", 3) + dot(1, -29, 3, "#ac7568"),
        `rotate(${(i % 3) * 4 - 5})`,
      ),
    )
  );
}
function hedges() {
  return many(23, (i) =>
    group(
      i * 46,
      198 + 26 * Math.sin(i * 0.53),
      dot(0, 0, 28 + Math.abs((i % 7) - 2) * 5, i % 2 ? "#5ca878" : "#7db778") +
        dot(8, -19, 15, "#afd98788") +
        (i % 3 ? "" : dot(19, -7, 6, "#ffeb9a") + dot(6, 5, 4, "#ffc976")),
    ),
  );
}
function grass(x, y, k) {
  return group(
    x,
    y,
    shape("M-16-9Q-4-9-2 0Q-4-14 0-18Q5-8 3-1Q10-10 15-9L8 4H-6Z", "#407d7059"),
    `scale(${k})`,
  );
}
const road =
  "M-46 448C190 468 286 313 435 290S697 352 831 285Q940 243 1020 276";
const park =
  `<defs>${hills}</defs><rect width="1000" height="520" fill="url(#walk-sky)"/>` +
  '<g class="day-sky">' +
  cloud(279, 76, 0.74) +
  cloud(694, 48, 0.62) +
  cloud(578, 77, 0.3) +
  "</g>" +
  '<g class="night-sky">' +
  many(27, (i) =>
    glint(
      118 + ((i * 137) % 836),
      15 + ((i * i * 37) % 125),
      0.18 + (i % 5) / 13,
    ),
  ) +
  "</g>" +
  shape(
    "M0 160Q212 30 342 123Q455 27 573 122Q678 73 760 144Q949 37 1000 116V239H0Z",
    "var(--far)",
  ) +
  shape(
    "M0 158Q116 117 180 139T369 148Q535 102 645 152Q771 119 1000 138V245H0Z",
    "var(--mid)",
  ) +
  '<g class="walk-verge">' +
  town +
  hedges() +
  '<path d="M0 221Q237 247 431 186Q500 163 657 213Q846 181 1000 215V520H0Z" fill="url(#walk-grass)"/>' +
  fence() +
  line(road, "none", "var(--road-edge)", 107) +
  line(road, "none", "url(#walk-path)", 95) +
  many(38, (i) => {
    const t = i / 37,
      x = 1000 * t,
      y =
        443 -
        147 * Math.min(1, t * 2.3) +
        18 * Math.sin(t * 13) -
        0.12 * (x - 600) +
        ((i * 65) % 51) -
        27;
    return oval(x, y, 3 + (i % 6), 2 + (i % 3), "#a7775228");
  }) +
  many(26, (i) =>
    grass((391 * i + 42) % 1000, 222 + ((i * 103) % 291), 0.43 + (i % 8) / 12),
  ) +
  branch(0, 0, 1) +
  group(1000, 0, branch(0, 0, -1), "scale(.55)") +
  "</g>" +
  '<g class="night-sky">' +
  many(16, (i) =>
    group(
      39 + ((i * 193) % 920),
      111 + ((i * i * 151) % 356),
      `<g class="walk-firefly" style="animation-delay:-${i * 0.67}s">` +
        dot(0, 0, 12, "#ffde6724") +
        dot(0, 0, 4, "#fff3aa") +
        "</g>",
    ),
  ) +
  "</g>";

function reeds(x, y, k) {
  return group(
    x,
    y,
    line("M0 0Q-4-67-13-82M-3 0Q10-36 15-57", "none", "#458674", 5) +
      line("M-13-75L-16-96M15-47L20-68", "none", "#995764", 12) +
      leaf(0, 0, 68, 1.1) +
      leaf(0, 0, 152, 1.1, "#76b57a") +
      leaf(0, 0, -57, 0.83),
    `scale(${k})`,
  );
}
export function lily(x, y, k = 1) {
  return group(
    x,
    y,
    line(
      "M30 2L64-6C52-34-69-32-68 0C-71 32 51 30 64 8Z",
      "#64bd88",
      "#348986",
      3,
    ) + line("M-44-7L-9 0L-47 11M-9 0L11 12", "none", "#b9df90", 3),
    `scale(${k})`,
  );
}
const pond =
  oval(872, 418, 199, 97, "#588e76") +
  oval(870, 418, 193, 91, "#ebdb9c") +
  oval(865, 421, 183, 88, "url(#walk-lake)", "#58a9b5") +
  line(
    "M709 409Q738 350 864 346M719 453Q794 498 917 493M968 353Q947 344 916 346",
    "none",
    "#e5ffffbb",
    6,
  ) +
  line("M808 367h35m-70 103h36m96-28h58", "none", "#cbffff83", 6) +
  reeds(974, 359, 0.92) +
  reeds(712, 468, 0.59) +
  lily(915, 382, 0.72) +
  group(
    914,
    380,
    shape("M-32-18Q-8-16 1-3L-3-29Q12-19 11-5L28-16Q18 12-9 4Z", "#ffb7c2"),
  );
export const scenery = park + pond;

export const sunlight = group(
  ...sun,
  `<g data-sun class="walk-sun" role="button" tabindex="0" aria-label="换成夜晚">
    ${dot(0, 0, 61, "transparent")}<g class="day-sky">${
      dot(0, 0, 63, "#ffeca966") +
      many(10, (i) =>
        group(
          0,
          0,
          line("M0-54V-62", "none", "#fff2ad", 7),
          `rotate(${i * 36})`,
        ),
      ) +
      dot(0, 0, 43, "url(#walk-lamp)", "#fffbca") +
      line(
        "M-19 2q6-9 12 0M7 2q6-9 12 0M-5 12q5 6 10 0",
        "none",
        "#965b52",
        4,
      ) +
      oval(-24, 10, 7, 5, "#fb976f") +
      oval(24, 10, 7, 5, "#fb976f")
    }</g>
    <g class="night-sky">${crescent(0, 0, 1.16)}</g></g>`,
);

const petals = ["#f77a8b", "#ffb741", "#bb8ce5"];
export function flowerHead(i, k = 1) {
  return group(
    0,
    0,
    many(6, (n) =>
      group(
        0,
        0,
        oval(0, -21, 15, 21, petals[i], "#a7586580", 2) +
          oval(-3, -31, 7, 6, "#fff3c054"),
        `rotate(${n * 60})`,
      ),
    ) +
      dot(0, 0, 17, "#ffdf68", "#b46d52") +
      dot(-6, -3, 2.3, "#965475") +
      dot(6, -3, 2.3, "#965475") +
      line("M-4 4q4 5 8 0", "none", "#965475", 2.6),
    `scale(${k})`,
  );
}
function wildflower([x, y], i) {
  return group(
    x,
    y,
    oval(0, 79, 44, 8, "#276c662b") +
      line("M0 76Q13 45 0 0", "none", "#3e8563", 9) +
      leaf(4, 68, -21, 1.04, "#337f66") +
      leaf(6, 55, 73, 1.07, "#509b57") +
      `<g data-bloom="${i}" ${i === 1 ? 'data-scenery="0"' : ""} role="button" tabindex="0" aria-label="轻拂花苞">
    ${dot(0, 0, 53, "transparent")}<g class="walk-bud">${
      line(
        "M0 25Q-38 7-27-27L-11-12Q0-38 13-15L27-28Q37 14 0 25",
        petals[i],
        "#ad6067",
        3,
      ) +
      shape("M0 24Q-25 18-25 0L-4 12L1-1L9 12L29 0Q16 26 0 24", "#387e58") +
      glint(-25, -28, 0.64)
    }</g>
      <g class="walk-bloom">${flowerHead(i)}</g></g>`,
  );
}

const notePaint = ["#fb816f", "#ffcb58", "#9282ec"];
function mushroom([x, y], i) {
  return group(
    x,
    y,
    oval(0, 48, 58, 13, "#3b776532") +
      `<g data-cap="${i}" role="button" aria-label="踩蘑菇" tabindex="0">${dot(0, 0, 54, "transparent")}
    <g class="walk-cap">${
      line("M-20-3Q-35 49-10 52Q35 58 24 8Z", "#fff1ce", "#9e6770", 3) +
      oval(0, 10, 49, 15, "#efab85", "#975875", 3) +
      line(
        "M-51 8Q-47-41 0-38Q42-40 51 8Q45 28 21 13Q0 29-21 13Q-45 24-51 8",
        notePaint[i],
        "#94546d",
        3.5,
      ) +
      oval(-29, -8, 9, 7, "#fff1cb") +
      oval(0, -19, 12, 8, "#fff4df") +
      oval(28, -6, 8, 7, "#ffe7d5") +
      line("M-9 30v3m18-3v3", "none", "#7c4a5f", 4)
    }</g></g>`,
  );
}

const paw = (x, y, a) =>
  group(
    x,
    y,
    oval(0, 2, 9, 12, "#ad705c") +
      dot(-7, -13, 3.6, "#ad705c") +
      dot(2, -16, 4, "#ad705c") +
      dot(10, -11, 3.6, "#ad705c"),
    `rotate(${a})`,
  );
export const footmarks = stops
  .map(([x, y], i) =>
    group(
      x,
      y,
      `<g data-land="${i}" role="button" aria-label="${["去花丛", "去找蝴蝶", "去池塘"][i]}" tabindex="0">
  ${oval(0, 0, 49, 43, "transparent") + oval(0, 0, 38, 31, "var(--print-bg)", "#fff2bd", 3) + paw(-12, 8, 14) + paw(11, -2, 19)}</g>`,
    ),
  )
  .join("");
export const toys =
  blooms.map(wildflower).join("") + caps.map(mushroom).join("");
export const trackPrint = (x, y, i) =>
  group(x, y, paw(0, 0, i % 2 ? -12 : 21), "scale(.68)");
export const butterfly =
  [-1, 1]
    .map((dir) =>
      group(
        0,
        0,
        `<g class="walk-wing">${
          line(
            "M3-5C38-64 79-30 31 1C66 25 19 46 5 9Z",
            "url(#walk-wing)",
            "#764883",
            4,
          ) +
          oval(34, -19, 9, 8, "#ffd2c6") +
          dot(23, 16, 7, "#fff3b4") +
          dot(29, -6, 4, "#fcedff")
        }</g>`,
        `scale(${dir} 1)`,
      ),
    )
    .join("") +
  oval(0, 0, 7, 22, "#6a416c") +
  line("M0-16Q1-30-12-34M0-16Q3-32 13-33", "none", "#593559", 3) +
  dot(11, -33, 4, "#ffee92") +
  dot(-12, -34, 4, "#ffee92");
export const fish = (i) =>
  line(
    "M-14-3L-34-14Q-29-4-35 10L-14 5Z",
    ["#e56967", "#e58c61", "#f48578"][i],
    "#965675",
    2,
  ) +
  oval(0, 0, 23, 14, ["#ff9159", "#ffda75", "#fff0d9"][i], "#a55d6d", 2.5) +
  line("M-7-11Q-13 1-6 11", "none", i === 2 ? "#ff876e" : "#fff5d7", 6) +
  dot(12, -2, 3, "#634466") +
  oval(0, 4, 7, 4, "#f27c60");
export const note = (x, y, i) =>
  group(
    x,
    y,
    line("M0 0V-38L23-45V-10", "none", "#754468", 6) +
      oval(-7, 1, 11, 8, notePaint[i], "#754468", 3) +
      oval(16, -8, 11, 8, notePaint[i], "#754468", 3),
  );
export function nextHand(kind, s) {
  const [x, y] = s.pos;
  if (kind === "walk")
    return guide([x, y - 78, x > 480 ? -151 : 151, y < 345 ? 94 : -36]);
  if (kind === "flower") return guide([84, 217, 191, 10]);
  if (kind === "raft") return guide([x, y - 78, 809 - x, 495 - y]);
  if (kind === "pond") return guide([736, 420, 171, 8]);
  if (kind === "music") return guide([403, 406, 223, -9]);
  if (kind === "sky") return guide([...sun, 0, 10, true]);
  const [a, b] = wingPosition(s);
  const [earX, earY] = onEar(s.pos);
  return s.friend
    ? guide([a, b, 0, 6, true])
    : guide([a, b, earX - a, earY + 36 - b]);
}
