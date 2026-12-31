import {
  anthers,
  at,
  dot,
  eye,
  oval,
  path,
  pen,
  petals,
  repeat,
  small,
  spin,
  spray,
  stem,
  tip,
  turn,
} from "./botanical-brush.js";

// Clivia flowers flare outward on separate stalks from the same umbel.
function clivia(detail) {
  const floret =
    petals(
      6,
      "oval",
      ["#ff8a2a", "#f34118", "#b94521", "#ffd682"],
      0.83,
      detail,
      24,
    ) +
    at(
      0,
      0,
      petals(6, "lance", ["#ffd333", "#fff57a", "#ee7d1e"], 1, false, 24),
      0.56,
    ) +
    anthers(6, 19, "#a74a17", "#ffefba", 3.3) +
    dot(0, 0, 5, "#fff9bb");
  return (
    stem("M0 50V9L-29-6M0 13L-10-25M0 9L14-22M0 11L33-7", 5.1) +
    spray(
      [
        [-12, -27, 0.45, -15],
        [17, -23, 0.5, 37],
        [-29, -5, 0.51, -29],
        [31, 3, 0.47, 23],
        [-1, 3, 0.58, 22],
      ],
      floret,
    )
  );
}
function amaryllis(detail) {
  const piece =
    path("M0 0Q-31-22-4-50Q23-38 16-19Q11-6 0 0Z", "#fa2543", "#9e1c39", 2.4) +
    path("M-5-8Q-11-18-5-35L-2-28L1-45L3-27L7-32Q8-24 3-8L1 1Z", "#fff8df") +
    path("M1-1L-3-12L-1-29L0-19L3-24L3-10Z", "#ffb689") +
    (detail ? pen("M-11-16L-9-31M8-14L11-27", "#ff7970", 1.65) : "");
  return (
    spin(6, piece, 9) +
    dot(0, 0, 10, "#98b742", "#8a3b1c", 2) +
    repeat(6, (i) =>
      turn(
        104 + i * 16,
        pen("M0 1Q-3-17 4-23", "#fff7c1", 1.85) +
          oval(4, -23, 4, 1.9, "#9b481b", "#652821", 1),
      ),
    )
  );
}
function geranium(detail) {
  const red =
    petals(5, "round", ["#ff5068", "#d51553", "#ac1649"], 1.12, detail, 11) +
    spin(5, pen("M0-7L0-23", "#ffbcae", 3.3), 11) +
    eye(7, "#ffd592", "#d3304b");
  const blush =
    petals(5, "round", ["#ff8b8b", "#fd3653", "#ab1f49"], 1, detail, 9) +
    eye(9, "#fff4b3", "#dc1749");
  return (
    stem("M1 48L-5-25M0 23L-20-10M-1 13L26-13M-1 4L30 19") +
    spray(
      [
        [-18, -21, 0.48, 15],
        [14, -22, 0.52, 24],
        [30, 1, 0.49, 7],
        [-30, 4, 0.51, -3],
        [-7, 17, 0.52, 26],
        [18, 18, 0.37, -10],
        [0, -3, 0.54, -25],
      ],
      (i) => (i % 3 === 1 ? blush : red),
    )
  );
}
function kalanchoe(detail) {
  const smallFlower =
    small(
      4,
      ["#ff8467", "#ff2a49", "#af3745"],
      "#ffea71",
      "M0 0Q-15-9-1-19Q14-11 5-4Z",
    ) + (detail ? spin(4, pen("M-4-12L-2-14", "#ffd591", 1.5)) : "");
  const head = spray(
    [
      [-9, -7, 0.72, -24],
      [10, -5, 0.76, 23],
      [0, 10, 0.75, -16],
    ],
    smallFlower,
  );
  return (
    stem("M0 46L-1-28M0 25L-27 0M0 30L25 6") +
    spray(
      [
        [0, -25, 1.14],
        [-26, -2, 1.16, -28],
        [27, 3, 1.11, 20],
        [2, 12, 0.86],
      ],
      head,
    ) +
    spray(
      [
        [-28, -22, 0.54, -26],
        [31, -20, 0.57, 43],
      ],
      tip("#f75548"),
    )
  );
}
function schlumbergera(detail) {
  const joint =
    path(
      "M0 1L-15-12L-11-15L-13-28L-7-26L-5-40L1-34L9-39L8-28L15-28L10-16L13-13Z",
      "#55b67a",
      "#32664e",
      2.4,
    ) + pen("M0-2L0-29", "#bce671", 2.5);
  const cascade =
    path(
      "M0 0Q-18 6-25 26Q-17 2-22-5Q-12-7-5-19Q4-13 15-10L16 19L23 34Q8 29 0 16Z",
      "#f83680",
      "#99245d",
      2.4,
    ) +
    path(
      "M-2-12C-28 11-11 32-18 37Q6 31 3 10Q10 24 16 28Q5 5 8-4Z",
      "#ff8da5",
      "#b5246f",
      2,
    ) +
    pen("M-7 19L-2 37M-3 10L5 34M-5 8L-9 32", "#ffdfac", 2) +
    (detail ? pen("M-12 9L-10 19M-15-1L-11-6", "#ffdee1", 2.2) : "") +
    spray(
      [
        [0, 38, 0.8],
        [6, 35, 0.8],
        [-9, 33, 0.9],
      ],
      dot(0, 0, 3, "#f6b640", "#b1532b", 1),
    );
  return (
    spray(
      [
        [0, 50, 1, -10],
        [0, 21, 0.94, 24, 1.19],
        [-6, 20, 1, -50],
        [6, -16, 1, -17, 0.91],
        [-16, 9, 0.8, -35, 0.89],
        [9, -16, 0.87, 82, 0.78],
      ],
      joint,
    ) +
    at(-28, 2, cascade, 0.77, 25) +
    at(32, -1, cascade, 0.92, -1)
  );
}
function chinarose(detail) {
  // Side view of a high-centred tea rose with a small neighbouring bud.
  const edge = "#aa2552";
  return (
    stem("M0 48Q-8 16 6 0M-1 38Q29 37 37 11") +
    at(36, 12, tip("#f44d6a", "#a43848"), 0.94, 15) +
    path(
      "M-28 8Q-12 13 3 7Q18 13 30 3Q29 21 10 23L4 32L-8 23Q-29 22-28 8",
      "#609d43",
      "#317442",
      2.6,
    ) +
    path(
      "M-38-15Q-43-31-28-32Q-24-45-7-42Q11-49 23-32Q43-28 35-9Q36 24 0 22Q-38 17-38-15Z",
      "#ff8e8d",
      edge,
      2.6,
    ) +
    path(
      "M-28-24C-13-49 25-38 23-23C16-8-11-6-17-19Q-7-3 8-14Q-15-6-28-24",
      "#d71e53",
      edge,
      2.4,
    ) +
    pen("M-17-24C-8-38 20-28 8-23Q0-18-6-24", "#ffad8b", 3.5) +
    path(
      "M-45-23Q-31-30-17-23Q-5-12 23-7Q37 20-2 21Q-32 21-37-11Z",
      "#ff6b70",
      edge,
      2.6,
    ) +
    path("M-36-13Q-23-2 4-1L-8 19Q-31 11-36-13", "#ec2251") +
    path(
      "M-16 16Q-17 0 0-7Q19-14 24-29Q35-34 41-23C26-6 40 17 3 21Q-7 21-16 16",
      "#ff4764",
      edge,
      2.6,
    ) +
    path("M-13 14Q22 15 31-17Q32 11 12 16Q3 21-13 14", "#d41c4f") +
    pen("M-35-23Q-24-23-18-18M-10 6Q-5-1 6-4M23-24L31-27", "#ffd1a4", 3) +
    (detail ? pen("M-25-31L-17-36M-2 7Q17 1 23-12", "#ffa288", 1.75) : "")
  );
}
function nasturtium(detail) {
  const big =
    path(
      "M0 2Q-38-12-27-34Q-12-54 13-43Q40-37 21-14L0 2Z",
      "#ff9123",
      "#bc4b12",
      2.25,
    ) +
    path("M0 2Q-23-14-19-31Q-4-47 18-31Q22-18 0 2", "#ffbf28") +
    pen("M0-3L-16-28M0-3L-4-33M0-3L11-29", "#c42a19", 2.6) +
    (detail ? pen("M-14-40Q-3-45 6-40", "#fff28e", 3) : "");
  const beard = path(
    "M0 0L-17-15L-9-12L-13-20L-5-16L-6-23L0-18L6-23L4-16L16-20L9-12L17-15Z",
    "#ffdd48",
  );
  return (
    turn(-39, big) +
    turn(39, big) +
    spray(
      [
        [0, 0, 1, 109],
        [0, 0, 1, -109],
        [0, 0, 1, 180],
      ],
      path(
        "M-2-4Q-34-27-10-43Q11-56 20-29Q27-13-2-4Z",
        "#ff7e1c",
        "#b33b19",
        2.4,
      ) + path("M-2 1L-13-27L0-18L11-31L8-8", "#ef4315"),
    ) +
    dot(0, 0, 13, "#922e1c") +
    spray(
      [
        [0, 0, 1, 118],
        [0, 0, 1, 180],
        [0, 0, 1, 242],
      ],
      beard,
    ) +
    anthers(6, 9, "#fff5c9", "#fabc2a", 2.4)
  );
}
function rainlily(detail) {
  const blade =
    path("M0 0C-16-5-23-37-2-49C14-41 23-13 0 0Z", "#ffc8db", "#ba4376", 2.35) +
    path("M0-2Q-17-21-3-45Q-3-18 6-28L10-35Q19-18 0-2Z", "#ff78ab") +
    pen("M0-7Q-6-20-2-37", "#ffecdf", 2.7) +
    (detail ? pen("M-9-19L-8-27M6-18L8-24", "#ffdfe4", 1.8) : "");
  const bloom =
    spin(3, blade) +
    spin(3, blade, 60) +
    at(
      0,
      0,
      petals(6, "needle", ["#fff9df", "#ffdf75", "#fff9e4"], 1.54),
      0.52,
    ) +
    anthers(6, 20, "#e6861d", "#ffd032", 3.6) +
    eye(6);
  return (
    stem("M0 47L-13-10M5 44L25-19") +
    at(26, -19, tip("#ef79a8"), 1.18, 20) +
    at(-7, 1, bloom, 0.92, -8)
  );
}
export const balcony = {
  clivia,
  amaryllis,
  geranium,
  kalanchoe,
  schlumbergera,
  chinarose,
  nasturtium,
  rainlily,
};
