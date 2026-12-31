import {
  anthers,
  at,
  branch,
  dot,
  eye,
  oval,
  path,
  pen,
  petals,
  pinna,
  repeat,
  small,
  spin,
  spray,
  stem,
  tip,
  turn,
} from "./botanical-brush.js";

const snow = ["#fffef6", "#d4e8cf", "#56856e"];
const scarlet = ["#ff693a", "#d62929", "#9c3024"];
const leaf = pinna("#3f9958", "#d7eb6a");
const lemon = ["#ffdf33", "#ff9824", "#b36124"];

// Opposite evergreen leaves shelter little four-lobed golden flowers.
function osmanthus() {
  const star = small(4, lemon, "#ef8423");
  const bunch = spray(
    [
      [-9, -9, 0.66, -24],
      [10, -7, 0.7, 24],
      [1, 7, 0.8, -6],
    ],
    star,
  );
  return (
    branch("M0 48Q6 10-5-26M-1 5L-29-6M1 9L23-5", 4.8) +
    spray(
      [
        [-4, -8, 0.95, -18, 1.43],
        [-3, -10, 0.87, 51, 1.24],
        [-7, 3, 1.16, -65, 1.36],
        [1, 16, 1.04, 74, 1.44],
        [-2, 26, 1.13, -85, 1.22],
        [4, 29, 0.93, 110, 1.04],
      ],
      leaf,
    ) +
    spray(
      [
        [-3, -18, 1.05, 18],
        [-25, 1, 0.83, -24],
        [22, -5, 0.9, 40],
        [1, 15, 0.8, 12],
      ],
      bunch,
    )
  );
}
function jasmine(detail) {
  const flower =
    petals(8, "oval", snow, 0.82, detail) +
    at(
      0,
      0,
      petals(6, "round", ["#fffef9", "#f7e6aa", "#82a774"], 0.75, detail, 23),
      0.67,
    ) +
    at(
      0,
      0,
      petals(5, "oval", ["#fefcd4", "#ffdc7f", "#acb760"], 0.92, false),
      0.36,
    ) +
    eye(6, "#ffdd5a", "#b89c43");
  return (
    stem("M0 45Q-19 11 0-4M-6 29Q29 10 33-14M-13 2Q-25-2-27-19") +
    spray(
      [
        [-6, 25, 1.77, -80, 1.35],
        [2, 32, 1.66, 60, 1.4],
      ],
      leaf,
    ) +
    at(30, -10, tip("#fffcec", "#7f9f65"), 1.14, 30) +
    at(-28, -21, tip("#fffce0", "#7f9f65"), 1.06, -37) +
    at(-6, 2, flower, 0.84, -14)
  );
}
function gardenia(detail) {
  const fold =
    path(
      "M-3 4C-20 2-39-18-26-38Q-21-52 5-45Q31-42 27-26C10-37-12-15-3 4Z",
      "#fffef2",
      "#72915a",
      2.1,
    ) +
    path("M-4 2Q-20-8-20-29C-6-21-2-47 23-30Q-2-29-4 2Z", "#cedfb1") +
    path("M-12-10Q-12-30 9-31Q-1-20-4-5Z", "#ffdc83") +
    (detail ? pen("M-23-24Q-18-43 2-41", "#f2e4b9", 2) : "");
  return (
    spray(
      [
        [0, 8, 1.2, 56, 1.65],
        [-4, 1, 1.2, -119, 1.56],
      ],
      leaf,
    ) +
    spin(5, at(0, 0, fold, 0.96), -10) +
    at(0, 0, spin(4, fold, 32), 0.68) +
    at(0, 0, spin(3, fold, -13), 0.41) +
    dot(0, 0, 8, "#ffe499", "#b59149", 1.8) +
    pen("M-6-4Q3-7 5 0Q4 5 0 2", "#fffaf1", 2.4)
  );
}
function wintersweet(detail) {
  const wax =
    petals(8, "lance", ["#fff477", "#ffb521", "#b26c28"], 0.93, detail, 20) +
    at(0, 0, petals(7, "oval", lemon, 0.84, false), 0.73, 15) +
    at(0, 0, petals(6, "lance", ["#ad4550", "#832836", "#803438"]), 0.41) +
    eye(9, "#ffc443", "#95442e");
  return (
    branch("M-2 48Q1 29 14 3L5-18L-31-38M1-20L25-32M4 27L-23 12L-41 13", 6.6) +
    spray(
      [
        [-31, -38, 0.66, -39],
        [26, -32, 0.7, 49],
        [-38, 13, 0.72, -113],
        [7, 22, 0.56, 101],
      ],
      tip("#ffce26", "#b27824", "#96683d"),
    ) +
    at(-19, -6, wax, 0.68, -6) +
    at(23, 6, wax, 0.6, 29, 0.56)
  );
}
function kapok(detail) {
  const piece =
    path(
      "M0 1C-31-5-33-31-20-45Q3-48 14-29Q19-16 0 1Z",
      "#ff5a2d",
      "#b12b1d",
      2.25,
    ) +
    path("M0 1Q-27-5-22-36Q-17-14 7-21Q10-11 0 1Z", "#d81723") +
    pen("M-16-40Q-3-39 3-32", "#ffad48", 3.7) +
    (detail ? pen("M-18-33Q-15-17-6-12M-9-36Q-6-26 3-24", "#ff8145", 1.8) : "");
  return (
    spin(5, piece, 25) +
    dot(0, 0, 17, "#912337") +
    anthers(16, 22, "#70242a", "#f6bb52", 2.65) +
    anthers(9, 13, "#f6b638", "#ff8547", 2.4) +
    dot(0, 0, 4, "#fce065")
  );
}
function silktree(detail) {
  const feather =
    stem("M0 0Q-2-16 0-39", 3.4) +
    repeat(6, (i) =>
      at(
        0,
        -4 - i * 6,
        oval(-6, 0, 6.4, 2.75, "#74b856", "#38664c", 1.1) +
          oval(6, 0, 6.4, 2.75, "#8ac64e", "#38664c", 1.1),
        1 - i * 0.065,
      ),
    );
  const fan =
    path("M-45-20Q-42-45-1-46Q34-49 46-21L0 9Z", "#ffb6d1") +
    path("M-21-19Q0-37 23-19L0 10Z", "#fff3d9") +
    repeat(detail ? 33 : 21, (i) => {
      const a = i / (detail ? 32 : 20);
      return turn(
        -67 + 134 * a,
        at(
          0,
          0,
          pen(
            "M0 7Q-3-17 0-44",
            i % 3 ? "#e84480" : "#b92b64",
            detail ? 1.9 : 2.8,
          ) +
            pen("M0 7Q-3-10-1-22", "#fff7d9", 2) +
            dot(0, -45, 1.8, "#ffda79", "#ba4d65", 1),
          i % 2 ? 1 : 1.1,
        ),
      );
    }) +
    oval(0, 4, 10, 6, "#9fc43c", "#538446", 2);
  return (
    stem("M0 48Q0 25-14 3M0 30L19 11") +
    spray(
      [
        [-3, 34, 0.95, -72],
        [0, 38, 0.98, 67],
      ],
      feather,
    ) +
    at(-12, -1, fan, 0.76, -26) +
    at(14, 17, fan, 0.78, 23)
  );
}
function frangipani(detail) {
  const paddle =
    path(
      "M0 1Q-19-2-23-24C-28-52 14-58 19-31C12-31 1-21 0 1Z",
      "#fffdf2",
      "#ac8145",
      2.3,
    ) +
    path("M0 1Q-17-3-19-23L-11-15L-13-34Q-7-16 12-28Q3-19 0 1Z", "#ffdc32") +
    path("M0 1Q-11-3-11-15L-3-10L2-18Z", "#ff9e19") +
    (detail ? pen("M-18-24Q-18-39-8-40", "#fff1c7", 2.5) : "");
  return (
    spin(5, paddle, 12) +
    turn(
      12,
      path("M0 0Q2-18 18-31Q11-32 5-24L0-12Z", "#fcf3ce", "#d6a24c", 1.5),
    ) +
    dot(0, 0, 6, "#f99716")
  );
}
function pomegranate(detail) {
  const flower =
    petals(6, "fan", scarlet, 0.9, detail, 13) +
    at(
      0,
      1,
      petals(6, "silk", ["#ff5332", "#d21829", "#bb2e1d"], 0.7, false),
      0.7,
      31,
    ) +
    dot(0, 0, 15, "#c82320") +
    anthers(16, 20, "#ffdc4e", "#ff9d3b") +
    eye(10);
  const cup =
    path(
      "M0 19Q-15 9-11-5L-16-18L-7-13L-2-21L4-13L15-17L11-6Q13 9 0 19Z",
      "#fa4524",
      "#98281b",
      2.4,
    ) +
    path("M-13-11Q0-4 12-11Q7 4 4 6L2-3L-3 3L-6-6Z", "#c62225") +
    pen("M-8-3L-7 3", "#ffab5c", 3);
  return (
    branch("M-1 48L10 17L34-8M6 24L-16-13") +
    spray(
      [
        [8, 23, 0.9, 84, 1.24],
        [-4, 24, 0.65, -86, 1.34],
        [9, -2, 0.62, -2, 1.27],
      ],
      leaf,
    ) +
    at(30, -14, cup, 0.93, 26) +
    at(-10, -7, flower, 0.87)
  );
}
function crape(detail) {
  const ruffle =
    path(
      "M0 1Q-3-16-6-20C-30-16-30-38-20-32Q-25-49-10-43C-9-54 2-45 3-43C19-53 25-35 18-34Q28-18 4-20Z",
      "#fb82c6",
      "#b42977",
      2.45,
    ) +
    path(
      "M-8-18L-19-33L-8-28L-12-39L1-26L6-39L11-29L16-32Q13-23 3-18L0-7Z",
      "#e53a9c",
    ) +
    (detail ? pen("M-20-34Q-13-34-17-40M0-38Q0-32 8-36", "#ffcedd", 2.5) : "");
  const flower =
    spin(6, ruffle, 22) +
    anthers(11, 18, "#ffcf20", "#ffefe1", 3.5) +
    dot(0, 0, 6, "#ffe44d");
  return (
    branch("M0 50L-17-6M-5 31L26-17") +
    spray(
      [
        [-28, -12, 0.88, -47],
        [15, -29, 0.73, 30],
      ],
      tip("#ed5499"),
    ) +
    spray(
      [
        [19, -12, 0.67, 30],
        [-18, -4, 0.68, 1],
        [6, 19, 0.58, -17],
      ],
      flower,
    )
  );
}
function sharon(detail) {
  const tongue =
    path("M0 2Q-9-10-17-20L-7-17L-4-32L2-20L10-23L7-10Z", "#a62169") +
    pen("M0-4L-3-24", "#e82d80", 2.4);
  return (
    petals(
      5,
      "silk",
      ["#edc7ff", "#cd8be5", "#934c97", "#fff0ff"],
      1.06,
      detail,
      13,
    ) +
    spin(5, tongue, 13) +
    dot(0, 0, 11, "#861951") +
    turn(
      -24,
      pen("M1 2L0-24", "#fffade", 5.5) +
        repeat(8, (i) =>
          dot(i % 2 ? -4 : 4, -9 - 1.95 * i, 2.2, "#ffe18a", "#e09c4a", 0.75),
        ) +
        spray(
          [
            [-5, -24, 0.86],
            [1, -28, 1],
            [6, -24, 0.9],
          ],
          dot(0, 0, 3.1, "#b42a71", "#953063", 1.3),
        ),
    )
  );
}
function michelia(detail) {
  const spoon =
    path(
      "M0 16C-30-7-21-47-4-45C15-45 19-14 0 16Z",
      "#fff6bc",
      "#ae4555",
      2.55,
    ) +
    path("M-1 14Q-21-6-9-32Q-10-5 6-9Z", "#ffcf70") +
    (detail ? pen("M-5 2Q-11-11-9-31", "#edab53", 1.7) : "");
  return (
    branch("M1 49L6 9M-1 33L-27 1") +
    spray(
      [
        [-16, 17, 1, -50],
        [4, 30, 0.92, 62, 1.42],
      ],
      leaf,
    ) +
    at(-25, 1, tip("#f1bf80", "#993f45"), 0.9, -29) +
    spray(
      [
        [3, -1, 1, -29],
        [4, -2, 0.95, 16],
        [4, 6, 0.8, 55],
      ],
      spoon,
    ) +
    oval(3, 2, 10, 20, "#9ac14c", "#6d872d", 2) +
    repeat(5, (i) =>
      oval(3, 13 - i * 6, 9 - i * 0.52, 3.8, "#ffce39", "#af862c", 1.2),
    ) +
    spray(
      [
        [0, 17, 0.79, -53, 0.49],
        [5, 19, 0.96, 41, 0.55],
        [4, 22, 0.83, -4, 0.47],
      ],
      spoon,
    )
  );
}
function murraya(detail) {
  const little =
    petals(5, "ribbon", snow, 1.13, detail, 12) +
    anthers(7, 23, "#f69f13", "#94c044", 3.8) +
    dot(0, 0, 7, "#ffda4b");
  return (
    stem("M0 48Q5 11-8-26M-1 33L-27 1M0 32L29-13") +
    spray(
      [
        [4, 27, 0.94, 84, 1.23],
        [-1, 27, 1.13, -115],
        [-16, -8, 0.81, -45],
        [4, 12, 1, 14],
      ],
      leaf,
    ) +
    spray(
      [
        [24, -9, 0.92, 30],
        [36, 14, 0.63, 58],
        [-36, -13, 0.6, -59],
      ],
      tip("#fffdf2", "#799951"),
    ) +
    spray(
      [
        [-2, -22, 0.57, 26],
        [-23, 5, 0.58, -12],
        [14, 14, 0.61, 7],
      ],
      little,
    )
  );
}
export const courtyard = {
  osmanthus,
  jasmine,
  gardenia,
  wintersweet,
  kapok,
  silktree,
  frangipani,
  pomegranate,
  crape,
  sharon,
  michelia,
  murraya,
};
