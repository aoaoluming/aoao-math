import {
  at,
  anthers,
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
  spray,
  stem,
  tip,
  turn,
} from "./botanical-brush.js";

const shell = ["#ffe4ea", "#ffa1be", "#bd4e7a", "#fffefa"];
const pink = ["#ff87a8", "#ed306e", "#9e2855", "#ffe5bf"];
const white = ["#fffef6", "#d8edcc", "#658660", "#fffae2"];
const butter = ["#ffec5c", "#ffad15", "#c46620", "#fffbbd"];
const sprig = pinna();
const plumBud = tip("#f53568", "#942543", "#a84b47");

function cherry(detail) {
  const flower =
    petals(5, "nick", shell, 1.03, detail) +
    anthers(10, 20, "#de4770", "#ffe58c", 2.5) +
    eye(7);
  return (
    branch("M-3 48Q-9 18-29 5M-11 27L4 15", 5) +
    stem("M-11 27L-18-9M-10 24Q10-4 24-24M-11 27L25 14", 3.4) +
    at(-5, 27, sprig, 0.75, 107) +
    at(23, -23, tip("#fc6397"), 0.9, 32) +
    at(23, 13, flower, 0.59, 20) +
    at(-16, -10, flower, 0.75, -7)
  );
}
function magnolia(detail) {
  const tepal =
    path(
      "M0 28C-31 3-18-31-6-47C13-36 17-6 0 28Z",
      "#fffdf6",
      "#af567c",
      2.45,
    ) +
    path("M0 27Q-18 1-9-29Q-6-6 3-2Q9 11 0 27Z", "#f8a3c2") +
    path("M0 25L-8 1L1 8L8-6Q9 10 0 25Z", "#d94880") +
    (detail ? pen("M-2 10Q-10-11-7-33M4 6Q6-8 1-23", "#ee86a9", 1.45) : "");
  return (
    branch("M-5 50L1 29M1 36Q22 36 33 28") +
    at(31, 28, tip("#e4ba88", "#905035", "#8b693e"), 0.72, 57) +
    spray(
      [
        [0, 0, 1, -10],
        [-11, 10, 0.9, -35],
        [10, 6, 0.93, 29],
      ],
      tepal,
    ) +
    spray(
      [
        [-9, 16, 0.86, -59, 0.94],
        [10, 18, 0.76, 64, 0.9],
        [1, 17, 0.97, 12, 0.78],
      ],
      tepal,
    ) +
    path("M-14 29Q-1 36 13 29Q1 51-14 29", "#a89548", "#655733", 2.2)
  );
}
function winterjasmine(detail) {
  const sun =
    petals(6, "oval", butter, 0.85, detail, 17) +
    eye(11, "#ff9b0f", "#c26419", "#ffef68");
  return (
    stem(
      "M0 49C-30 30-58 1-29-29Q-11-49 16-34Q35-25 45-6M-22-33L-25-8M12-35L9-16M35-19L31 8",
      4.8,
    ) +
    spray(
      [
        [-21, -32, 0.55, -39],
        [9, -37, 0.46, 51],
        [-30, 19, 0.59, 163],
      ],
      sprig,
    ) +
    at(46, -8, tip("#ffc537", "#c26716"), 0.54, 158) +
    spray(
      [
        [-25, -5, 0.52, 25],
        [26, 16, 0.48, 63],
        [8, -20, 0.6, -15],
      ],
      sun,
    )
  );
}
function peach(detail) {
  const blade =
    path("M0 0Q-12-28 0-47Q12-22 0 0Z", "#80d15a", "#326947", 2.1) +
    pen("M0-3V-33", "#d6ed77", 2);
  return (
    branch("M-8 48Q13 16 11-12L25-42M8-1L-27-28", 6.3) +
    spray(
      [
        [6, 10, 1, 68],
        [8, 9, 0.92, 111],
        [6, 8, 0.78, 25],
      ],
      blade,
    ) +
    at(20, -32, tip("#fa6196"), 1, 32) +
    at(
      -11,
      -3,
      petals(5, "lance", ["#ffb0c9", "#f44d8c", "#b83d74"], 1.6, detail, -11) +
        dot(0, 0, 13, "#bf275e") +
        anthers(13, 23, "#95264d", "#ffe5d4", 2.45) +
        eye(7, "#ffec93", "#f67649"),
      0.86,
      -5,
    )
  );
}
function pear(detail) {
  const flower =
    petals(5, "round", white, 1.1, detail) +
    anthers(10, 20, "#633842", "#acc24f", 3.4) +
    dot(0, 0, 6, "#b4d956", "#779437", 2);
  return (
    branch("M-4 48L-9 16L16-15M-7 18L-29-1") +
    spray(
      [
        [1, 23, 1, 87],
        [-4, 29, 0.92, -77],
        [8, -7, 0.98, 10],
      ],
      pinna("#388954"),
    ) +
    spray(
      [
        [-14, -18, 0.63, 4],
        [26, -5, 0.54, 14],
        [-5, 18, 0.64, -34],
      ],
      flower,
    )
  );
}
function redbud(detail) {
  const pea =
    path(
      "M0 1Q-22-9-12-16Q-6-20-2-11C0-26 14-22 9-12Q20-15 16-6Q13 1 0 1Z",
      "#ff72ce",
      "#9c246a",
      1.8,
    ) +
    path("M0 1Q-16-13 2-8Q13-14 10-3L0 1Z", "#cf1586", "#a12d70", 1.4) +
    pen("M0-4L5-8", "#ffe3ef", 2);
  const bunch = spray(
    [
      [-1, 2, 0.94, -53],
      [2, 0, 0.88, 62],
      [0, 0, 1, -8],
      [2, 3, 0.72, 135],
    ],
    pea,
  );
  return (
    branch("M-8 48Q-4 18 16-45M4 3L-27-19L-29-36M3 7L34-1", 7) +
    spray(
      [
        [-29, -32, 0.71, -12],
        [14, -30, 0.86, 18],
        [-18, -9, 1, -35],
        [30, 0, 0.91, 16],
        [4, -2, 1.03, -25],
        [-4, 22, 0.98, -25],
      ],
      bunch,
    ) +
    (detail
      ? spray(
          [
            [27, -32, 0.42, 18],
            [-39, -12, 0.5, -30],
            [-18, 23, 0.6, -72],
          ],
          tip("#b40072", "#871a66"),
        )
      : "")
  );
}
function plum(detail) {
  const flower =
    petals(
      5,
      "round",
      ["#ff4962", "#c61749", "#9e1c40", "#ffb698"],
      1.09,
      detail,
      17,
    ) +
    anthers(13, 19, "#ffe278", "#ffe3a4", 2.8) +
    dot(0, 0, 5, "#ffe06e");
  return (
    branch("M8 47L-5 23L2 6L-26-14L-36-38M-5 23L25-8L39-10M-20-7L1-28", 6.5) +
    spray(
      [
        [-34, -32, 0.85, -33],
        [35, -10, 0.81, 76],
        [-8, 28, 0.73, -116],
      ],
      plumBud,
    ) +
    at(21, 15, flower, 0.52, 15) +
    at(-8, -10, flower, 0.78)
  );
}
function lilac() {
  const floret = ["#ecd3ff", "#e4b5ff", "#c288ed", "#a978e4"].map((c) =>
    small(
      4,
      [c, "#8f54c9", "#68389b"],
      "#f8edf9",
      "M0 0C-16-8-9-17 0-17Q13-15 6-4Z",
    ),
  );
  return (
    stem("M0 48Q4-4-3-41") +
    spray(
      [
        [1, 37, 1, -91],
        [0, 35, 1.16, 65],
      ],
      pinna("#559e42"),
    ) +
    spray(
      [
        [-3, -39, 0.69, -8],
        [-15, -28, 0.74, -38],
        [11, -24, 0.77, 30],
      ],
      tip("#b268d8", "#653096", "#836992"),
    ) +
    spray(
      [
        [0, -27, 0.82, -12],
        [-16, -15, 0.85, -35],
        [16, -11, 0.93, 8],
        [-25, 4, 0.85, -14],
        [26, 9, 0.93, 32],
        [-6, -5, 0.96, -14],
        [9, 3, 1, 24],
        [-17, 17, 1.04, 32],
        [12, 22, 1.03, 0],
        [0, 16, 0.91, 16],
      ],
      (i) => floret[[0, 1, 1, 2, 3, 2, 0, 1, 2, 1][i]],
    )
  );
}
function crabapple(detail) {
  const apple =
    petals(5, "silk", shell, 0.97, detail, 40) +
    anthers(8, 20, "#e78326", "#fef4da", 3) +
    eye(7);
  return (
    branch("M1 47Q-40 26-38-11Q-35-35 4-36L19-44", 5) +
    stem(
      "M-12-33L-23 6M-12-33Q-2-18 12-8M-12-33Q27-30 38 2M-12-33Q21-6 19 17",
      3.4,
      "#8d4145",
      "#e78169",
    ) +
    spray(
      [
        [-11, -33, 0.7, -80],
        [-10, -35, 0.8, 94],
      ],
      sprig,
    ) +
    spray(
      [
        [38, 8, 0.87, 169],
        [19, 24, 1.08, 164],
        [-14, 16, 0.78, 191],
      ],
      plumBud,
    ) +
    at(12, -6, apple, 0.54, 8, 0.46) +
    at(-19, 5, apple, 0.67, -13)
  );
}
function forsythia(detail) {
  const star =
    petals(4, "ribbon", ["#ffda24", "#ff9117", "#a8641c"], 1.42, detail, 28) +
    eye(9, "#ef8124", "#a56422");
  return (
    branch("M0 48Q5-12 35-38M6 12L-25-22M2 30L31 20", 5) +
    spray(
      [
        [2, 31, 0.81, -70],
        [4, 20, 0.7, 98],
        [8, -2, 0.68, 11],
      ],
      sprig,
    ) +
    spray(
      [
        [-20, -8, 0.68, 3],
        [23, -24, 0.55, 9],
        [21, 15, 0.6, -23],
      ],
      star,
    )
  );
}
function azalea(detail) {
  const trumpet =
    petals(
      5,
      "silk",
      ["#ff6599", "#dc125e", "#a02352", "#ffded5"],
      1.13,
      detail,
      0,
    ) +
    dot(0, 0, 13, "#aa1c44") +
    repeat(10, (i) =>
      dot(
        ((i % 4) - 1.5) * 6 + (i > 3 ? 2 : 0),
        -23 - 6 * Math.floor(i / 4),
        1.8,
        "#ae104d",
      ),
    ) +
    repeat(6, (i) =>
      turn(
        93 + i * 15,
        pen("M0 0Q-6-20 4-29", "#fff3ce", 1.9) +
          oval(4, -29, 3, 1.9, "#ffdc62", "#b65146", 1.1),
      ),
    );
  return (
    spray(
      [
        [-22, 22, 1, -47],
        [18, 23, 1.04, 48],
        [7, 24, 1.1, 84],
      ],
      sprig,
    ) +
    at(-28, -20, tip("#f83668"), 1, -31) +
    at(23, 11, trumpet, 0.6, -22) +
    at(-6, -7, trumpet, 0.85, -14)
  );
}
function apricot(detail) {
  const petal =
    path("M0 9Q-22-4-13-29Q-3-45 9-33Q24-12 0 9Z", "#fff8ed", "#c86d77", 2.3) +
    path("M0 7Q-10-2-10-21Q-3-10 5-13L6-20Q9-3 0 7Z", "#ffc8c5") +
    (detail ? pen("M-2-9L-9-26M0-8L6-20", "#ffaaa5", 1.4) : "");
  const bloom =
    spray(
      [
        [0, 0, 1, -21],
        [-1, -1, 1, 21],
        [-2, 0, 1, -57],
        [2, 0, 1, 62],
      ],
      petal,
    ) +
    repeat(9, (i) =>
      turn(
        i * 9 - 36,
        pen("M0 3Q1-13-4-22", "#e78369", 1.5) + dot(-4, -22, 2.3, "#e28c28"),
      ),
    ) +
    path("M-31-8Q0 1 29-7Q10 22 1 19Q-18 18-31-8Z", "#ffeeeb", "#b96a76", 2) +
    path(
      "M0 22Q-16 9-24 17Q-21 10-13 10L-20 2L-6 7L0 0L5 9L19 2L11 13Q24 11 26 21Q20 16 0 22Z",
      "#d54953",
      "#8e343f",
      2,
    );
  return (
    branch("M-4 47L-22 13L-29-26M-13 33L24 12L30-24", 5.8) +
    at(-27, -22, plumBud, 0.88, -25) +
    at(-23, 6, bloom, 0.74, -33) +
    at(13, -7, bloom, 1.04, 15)
  );
}

export const spring = {
  cherry,
  magnolia,
  winterjasmine,
  peach,
  pear,
  redbud,
  plum,
  lilac,
  crabapple,
  forsythia,
  azalea,
  apricot,
};
