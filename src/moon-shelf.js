import { group, line, oval, dot, hand, flower, cloud } from "./moon-art.js";
import { crescent, glint, star } from "./moon-winter-art.js";

// Each button is one miniature scene. The large background spills under
// the rounded frame at both iPad aspect ratios. The subject stays centred.
const horizon = (c, y = 31) =>
  group(
    0,
    y,
    line("M-300 3Q-147-37-14-4T300-22V180H-300Z", c, "none") +
      oval(0, 12, 77, 9, "#61477924"),
  );
const twinkles =
  glint(-80, -38, 0.65) + glint(67, -27, 0.91) + glint(84, 8, 0.42);
function tinyMoon(x, y, k, a = 0, sleep = false) {
  const fur = "#fff3de",
    edge = "#855774";
  return group(
    x,
    y,
    oval(0, 27, 23, 20, fur, edge, 3) +
      [-1, 1]
        .map((side) =>
          group(
            0,
            0,
            line("M6-9Q3-41 17-48Q35-51 19-8Z", fur, edge, 3) +
              oval(15, -29, 3.7, 12, "#ffa5a6") +
              oval(15, 43, 10, 5, fur, edge, 2.5) +
              oval(24, 25, 10, 5, fur, edge, 2.5),
            "scale(" + side + " 1)",
          ),
        )
        .join("") +
      oval(0, 1, 32, 23, fur, edge, 3) +
      line("M-1-18Q-10-10 3-8L6-13Q-2-10-1-18", "#ed9955", "none") +
      (sleep
        ? line("M-19 0q5 7 11 0M10 0q5 7 10 0", "none", "#59455e", 3)
        : oval(-14, 0, 3.5, 4.5, "#534669") +
          oval(14, 0, 3.5, 4.5, "#534669")) +
      dot(0, 6, 2.3, "#c36d7a") +
      oval(-21, 7, 6, 3.5, "#ffb8ab") +
      oval(21, 7, 6, 3.5, "#ffb8ab") +
      line("M-5 9q3 5 5 0q3 5 6 0", "none", "#835366", 1.8),
    "rotate(" + a + ") scale(" + k + ")",
  );
}
const miniature = {
  skate: () =>
    horizon("#a1e4ee", 5) +
    crescent(-68, -33, 0.55) +
    line("M-91 26Q-38 70 71-12", "none", "#fff", 13) +
    line("M-91 26Q-38 70 71-12", "none", "#e672a5", 6) +
    tinyMoon(-12, -10, 0.92, 12) +
    line("M-49 29q26 11 28 2m4 5q21 8 24 2", "none", "#515587", 4) +
    star(62, -23, 0.78) +
    glint(84, -51, 0.67),
  jump: (icon) =>
    horizon("#b4df92", 42) +
    group(0, 35, icon, "scale(.91)") +
    tinyMoon(1, -22, 0.77, -10) +
    line("M-44 2l-6-15M50-17l-5 14", "none", "#fbffff", 6) +
    flower(-78, 41, 0.29) +
    flower(76, 44, 0.25, "#ffc954"),
  kite: (icon) =>
    horizon("#a4d9b4", 43) +
    cloud(-60, -37, 0.35) +
    line("M-55 31Q0 53 23-4", "none", "#825465", 2.8) +
    tinyMoon(-50, 20, 0.66, 6) +
    group(35, -6, icon, "scale(.86)"),
  swing: (icon) =>
    twinkles +
    crescent(60, -32, 0.52) +
    group(0, 11, icon, "scale(1.06)") +
    tinyMoon(-8, 3, 0.74, -37, true) +
    line("M-58 19Q-9 57 55 21Q2 80-58 19", "#ffc782", "#ac6d63", 3),
  bath: (icon) =>
    horizon("#9ce6e8", 25) +
    tinyMoon(-32, -4, 0.97, -7) +
    line(
      "M-90 11Q-61 32 10 14T86 22L64 49Q-8 68-67 46Z",
      "#db925f",
      "#a55c66",
      4,
    ) +
    line("M-83 17Q-21 39 80 20", "none", "#ffd793", 10) +
    group(43, -3, icon, "scale(.63)") +
    [
      [-68, 15, 11],
      [-51, 19, 9],
      [2, 17, 9],
      [-78, -20, 7],
    ]
      .map(([x, y, k]) => dot(x, y, k, "#defcff", "#fff"))
      .join(""),
  fog: (icon) =>
    group(0, 0, icon, "scale(1.03)") +
    line(
      "M-68 15Q-68-38-26-34M54-35L64-24M37-30L65 2",
      "none",
      "#d9fbffbe",
      11,
    ) +
    glint(-31, -24, 0.64) +
    glint(62, 26, 0.66),
  light: (icon) =>
    twinkles +
    group(-14, 2, icon, "scale(.9)") +
    group(
      47,
      -2,
      oval(-9, -9, 5, 19, "#66527a") +
        oval(10, -9, 5, 19, "#66527a") +
        oval(0, 7, 17, 14, "#66527a") +
        dot(-6, 7, 1.6, "#ffe99d") +
        dot(6, 7, 1.6, "#ffe99d"),
      "rotate(-12)",
    ),
  boat: (icon) =>
    horizon("#64bed6", 16) +
    cloud(-48, -38, 0.3) +
    line("M-85 45q12-6 23 0t24 0M29 48q17-11 29-3t28-2", "none", "#fff5d7", 6) +
    group(-13, 0, icon, "scale(.87)") +
    oval(63, 21, 26, 11, "#78b970", "#45897c", 2) +
    flower(63, 11, 0.32),
  snow: (icon) =>
    horizon("#f2fcff", 33) +
    twinkles +
    group(21, 6, icon, "scale(.82)") +
    dot(-51, 22, 24, "#fff", "#7c9cbf") +
    glint(-68, -24, 0.8),
  stamp: (icon) =>
    horizon("#f0cfaa", 44) +
    line("M-94 12L64-6 89 42-68 56Z", "#fff8e5", "#edbc94", 2) +
    group(-4, -3, icon, "rotate(-8) scale(.9)") +
    glint(50, -24, 0.72),
  clay: (icon) =>
    horizon("#addec7", 39) +
    dot(46, -13, 27, "#ffd064", "#b67261") +
    dot(-51, 11, 26, "#8da9e6", "#786b98") +
    group(1, 9, icon, "scale(.81)") +
    line("M-23-29l-8-14M0-36v-17M24-37l11-11", "none", "#fff", 5),
  rain: (icon) =>
    horizon("#9fce97", 44) +
    group(-9, 0, icon, "scale(.91)") +
    flower(56, 36, 0.33, "#fffbd7") +
    glint(69, -33, 0.65),
};
export function shelfArt(key, icon) {
  return (
    '<svg viewBox="-108 -72 216 144" aria-hidden="true">' +
    (miniature[key] ? miniature[key](icon) : icon) +
    (key === "skate"
      ? group(34, 2, '<g class="shelf-hand">' + hand + "</g>", "scale(.62)")
      : "") +
    "</svg>"
  );
}
