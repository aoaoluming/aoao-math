import {
  anthers,
  at,
  dot,
  eye,
  light,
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

function carnation(detail) {
  // Ruffled edges run across a cup, leaving the ribbed green calyx visible.
  const frill = (base, shade) =>
    path(
      "M0 19C-11 10-32-5-27-23L-23-21L-21-29L-15-24L-11-30L-7-26L-1-34L4-29L9-32L13-25L21-30L21-22L27-23Q28 4 0 19Z",
      base,
      "#a91d4e",
      2.2,
    ) +
    path(
      "M-21-20L-11-11L-12-23L0-6L4-25L9-16L18-21Q14 1 0 14Q-18 1-21-20Z",
      shade,
    ) +
    (detail
      ? pen("M-18-21L-12-16M-5-24L-3-17M7-24L8-20M18-20L17-17", "#ffefc3", 2.1)
      : "");
  return (
    stem("M0 48L2 20") +
    path(
      "M0 38Q-18 33-20 6L-6 16L-2 4L7 13L20 4Q19 30 0 38Z",
      "#8dc45e",
      "#306a4a",
      2.4,
    ) +
    pen("M1 33L7 19M-4 32L-10 21", "#d6ed94", 2) +
    spray(
      [
        [-23, -3, 0.93, -47],
        [21, -5, 0.95, 46],
        [0, -17, 0.98, 3],
      ],
      frill("#ff93aa", "#db275f"),
    ) +
    spray(
      [
        [-19, 1, 0.92, -14],
        [16, 2, 0.97, 14],
      ],
      frill("#ffe1da", "#fb6383"),
    ) +
    at(0, 10, frill("#ff99ad", "#ed2c64"), 1.06, 6, 0.95) +
    at(-2, 19, frill("#ffc6bf", "#ff6a7a"), 0.68, -7, 0.53)
  );
}
function gypsophila(detail) {
  const bloom = small(5, ["#fffef4", "#f7dfeb", "#73849e"], "#f3bb6a");
  const fork =
    stem("M0 30Q-2 15-13 2M-2 21L7-6M6 3L17 10M-6 12L-10 15", 2.8) +
    spray(
      [
        [-14, 0, 0.55, 20],
        [8, -7, 0.6, 5],
        [17, 10, 0.48, -30],
        [-10, 15, 0.35, 4],
      ],
      bloom,
    );
  return (
    stem("M0 49L-2-7M0 41L-27 8M-1 43L24 14M-5 23L-2-18", 3.1) +
    spray(
      [
        [-2, -29, 0.88, 5],
        [-27, -10, 0.96, -24],
        [24, -9, 1, 28],
        [-8, 5, 0.83, -5],
        [22, 20, 0.72, 32],
      ],
      fork,
    ) +
    (detail
      ? spray(
          [
            [-32, 18, 0.41, -55],
            [-12, -33, 0.4, -15],
            [4, 18, 0.5, 80],
          ],
          tip("#fffefa", "#7e9281"),
        )
      : "")
  );
}
function gerbera(detail) {
  const rays = ["#ff9e20", "#e7430e", "#c2521b", "#ffd860"];
  return (
    petals(22, "ray", rays, 0.62, detail, 8) +
    at(
      0,
      0,
      petals(18, "ray", ["#ffcc41", "#ff6a25", "#da5c23"], 0.78, detail),
      0.83,
    ) +
    spin(20, path("M-2-9L-3-20L0-24L3-20L2-9Z", "#f13e18", "#b33522", 1.25)) +
    eye(15, "#722634", "#9f391b", "#ffc143") +
    spin(13, dot(0, -14, 1.75, "#ffe34b")) +
    eye(7, "#562633", "#461b31", "#a7572a")
  );
}
function lisianthus(detail) {
  const curl =
    path(
      "M-22-27Q-34-20-24-5Q-19 9 0 24Q23 18 28-10Q30-36 16-29Q10-40-1-34Q-10-42-22-27Z",
      "#fff9fc",
      "#65439c",
      2.4,
    ) +
    path(
      "M-25-13Q-30-28-19-27Q-11-39-1-31Q7-37 15-26Q26-34 26-11Q14-27 7-20Q-3-27-14-19Q-23-21-25-13Z",
      "#9e66e4",
    ) +
    path("M0 22Q-16 9-18-10Q-5 5-1-18Q2-8 12-13L19-17Q14 12 0 22Z", "#dac4ff") +
    (detail ? pen("M-20-25Q-14-25-11-28M0-27L7-26", "#f6edff", 2.2) : "");
  return (
    stem("M0 46Q4 23 29-7") +
    at(31, -9, tip("#ad82f3", "#654386"), 1.04, 19) +
    at(
      1,
      6,
      spray(
        [
          [-13, -8, 0.93, -40],
          [9, -14, 0.98, 18],
        ],
        curl,
      ) +
        oval(-1, -8, 21, 14, "#673894", "#572d89", 2) +
        eye(7) +
        spray(
          [
            [-16, 6, 0.92, -29, 0.9],
            [14, 7, 0.89, 38, 0.96],
            [0, 9, 0.94, 8, 0.64],
          ],
          curl,
        ),
      0.96,
      -9,
    )
  );
}
function anthurium(detail) {
  return (
    stem("M-6 48L-4 3", 5) +
    path(
      "M-6-17C-36-46-66-4-32 13Q-12 23-4 41Q13 18 32 7C65-17 21-49-6-17Z",
      "#fe333e",
      "#932135",
      2.9,
    ) +
    path(
      "M-7 0Q-5 18-4 38C-12 18-41 12-42-6Q-38 3-14 3Q-33-3-32-19Q-23-6-7 0Z",
      "#cb1545",
    ) +
    path("M-3-2Q14-28 37-18Q50-7 30 5Q9 21 0 31L5 10L24-6L3 4Z", "#ff6147") +
    pen("M-35-13Q-31-23-22-20M17-21Q28-26 32-19", "#ffbea3", 3.5) +
    (detail
      ? pen(
          "M-7-2Q-8 12-4 32M-7-1Q-18 7-32 5M-5 6L-16 13M1 7Q22 1 31-10",
          "#ff9290",
          1.45,
        )
      : "") +
    turn(
      21,
      path(
        "M-4 1Q-10-24-7-41C-6-53 4-51 5-41L7-2Q6 6-4 1Z",
        "#ffcd47",
        "#943a27",
        2.4,
      ) +
        pen("M-4-35L-1-7", "#fff297", 3) +
        repeat(7, (i) => pen(`M1 ${-38 + i * 5}l3-2`, "#e98823", 1.9)),
    )
  );
}
function gladiolus(detail) {
  const bell =
    petals(6, "silk", ["#ff8a7e", "#ed2b59", "#ad2545"], 0.7, detail, 27) +
    path("M0-9Q-19 9-11 32Q1 21 10 30Q19 9 0-9Z", "#ffe2bb", "#e96c6b", 2) +
    path("M0-2L-6 16L0 9L6 19Z", "#fc3b4d") +
    anthers(4, 15, "#ffd349", "#fff3be", 3.3);
  return (
    stem("M-8 49L0-38M-7 28L28-1M-1 1L-25-25", 5.6) +
    spray(
      [
        [0, -36, 0.89, 0],
        [-5, -24, 0.77, -46],
        [8, -22, 0.88, 26],
      ],
      tip("#f87968"),
    ) +
    spray(
      [
        [-12, -18, 0.38, -25],
        [14, -6, 0.43, 26],
        [-16, 14, 0.51, -21],
        [14, 22, 0.51, 32],
      ],
      bell,
    )
  );
}
function paeonia(detail) {
  const outer = petals(
    8,
    "silk",
    ["#ffb7ca", "#f3699c", "#bf487b"],
    0.78,
    detail,
    11,
  );
  const curl =
    path(
      "M-5-8C-38-17-22-49-11-34Q-3-45 4-34Q11-41 17-30Q23-14 0-7Z",
      "#ffe4e6",
      "#d76891",
      2,
    ) + path("M0-6Q-15-14-13-29L-8-18L-1-29L3-16L12-28Q16-14 0-6", "#ff9ca8");
  return (
    outer +
    spin(7, curl, 29) +
    at(0, 0, spin(6, curl), 0.7) +
    dot(0, 0, 17, "#e74968") +
    anthers(16, 19, "#ffb125", "#ffed94") +
    anthers(9, 12, "#fff7bf", "#e78625") +
    eye(6, "#a8cb4c", "#76852d")
  );
}
function gomphrena(detail) {
  const head =
    oval(0, 0, 21, 24, "#ae186e", "#83195c", 2) +
    repeat(5, (row) =>
      repeat(row % 4 ? 4 : 3, (i) => {
        const x = (i - (row % 4 ? 1.5 : 1)) * 9;
        return at(
          x,
          -16 + row * 8,
          path(
            "M0 7Q-11 1 0-9Q11 1 0 7",
            ["#ff89cb", "#ff4faf", "#ed3598", "#d82181", "#c91679"][row],
            "#a7156d",
            1.05,
          ) + (detail || !(i % 2) ? dot(0, -2, 1.68, "#fff193") : ""),
          1,
          x * 1.7,
        );
      }),
    );
  return (
    stem("M0 47L1-24M-2 40L-28 7M1 37L29 10") +
    spray(
      [
        [-20, 19, 0.71, -113],
        [18, 25, 0.74, 69],
      ],
      pinna(),
    ) +
    spray(
      [
        [-27, 4, 0.94, -22],
        [29, 8, 0.94, 31],
        [0, -23, 1, 0],
      ],
      head,
    )
  );
}
function echinacea(detail) {
  const ray =
    path(
      "M0 0C-8 12-11 33-1 41Q9 44 7 24Q3 10 0 0Z",
      "#ff91be",
      "#ba4278",
      2.1,
    ) +
    path("M0 4Q-6 21-2 33L3 17Z", "#ea417d") +
    (detail ? pen("M-1 29L-1 36", "#ffe8cf", 1.8) : "");
  return (
    repeat(13, (i) => at((i - 6) * 3.2, -1, ray, 0.91, (i - 6) * -9.6)) +
    path("M-27-3Q-21-44 0-41Q21-42 27-3Q3 9-27-3Z", "#a64023", "#7e2e26", 2.3) +
    repeat(4, (row) =>
      repeat(4 + row, (i) =>
        at(
          (i - (3 + row) / 2) * 7,
          -32 + row * 8,
          path(
            "M-3 2L-2-7L2-4L3 2L0 5Z",
            ["#ffde50", "#ff8a2c", "#eb5323", "#d12e28"][row],
            "#923526",
            1.2,
          ),
        ),
      ),
    ) +
    oval(0, -2, 21, 5, "#ba4320", "#84262a", 1.6) +
    repeat(7, (i) => dot((i - 3) * 5.8, -2, 1.8, "#ffba36"))
  );
}
function alstroemeria(detail) {
  const petal =
    path("M0 0C-25-12-13-43 1-48Q25-33 0 0Z", "#fff2ab", "#ae4549", 2.1) +
    path("M-11-29Q-9-42 1-48L12-32L6-34L-1-29L-5-36Z", "#ff7292") +
    repeat(detail ? 9 : 6, (i) =>
      at(
        ((i % 3) - 1) * 5,
        -15 - 6 * Math.floor(i / 3),
        pen("M0 0L1-3", "#962c4d", 2.3),
        1,
        ((i % 3) - 1) * 9,
      ),
    );
  return (
    petals(3, "silk", ["#ff8a96", "#e54265", "#ae3256"], 1, detail, 60) +
    spin(3, petal, 0) +
    anthers(6, 18, "#763838", "#fff8d0", 2.75) +
    eye(6)
  );
}
function delphinium(detail) {
  const floret =
    petals(
      5,
      "lance",
      ["#81bbfa", "#3663dc", "#314299", "#dbfaff"],
      1.48,
      detail,
      5,
    ) +
    at(
      0,
      0,
      petals(4, "round", ["#fffef2", "#badffc", "#4055b3"], 1, false, 31),
      0.49,
    ) +
    eye(10, "#493292", "#292870", "#97c3ec");
  return (
    stem("M0 48L-2-36M-5 30L-27-1M0 34L26-8") +
    spray(
      [
        [-1, -38, 0.81],
        [10, -27, 0.79, 34],
        [-13, -21, 0.73, -37],
      ],
      tip("#657dea", "#3248a3"),
    ) +
    spray(
      [
        [1, -18, 0.33, -23],
        [-18, 0, 0.43, 29],
        [20, 1, 0.41, -10],
        [-10, 24, 0.48, 16],
        [11, 22, 0.43, 17],
      ],
      floret,
    )
  );
}
function chrysanthemum(detail) {
  const curl = (base, edge) =>
    path("M0 2C-9-9-11-46-3-48C3-52 11-41 2-32Q-1-25 2-12Z", base, edge, 1.7) +
    path("M0-2Q-9-23-2-37Q3-40 4-45Q5-38 0-33Z", "#f68e24") +
    (detail ? pen("M-4-39Q-4-46 0-45", light, 1.9) : "");
  return (
    spin(17, curl("#ffbf14", "#c76b24")) +
    at(0, 0, spin(15, curl("#ffed66", "#d78924"), 15), 0.85) +
    at(0, 0, spin(12, curl("#fff59b", "#e79027"), 3), 0.66) +
    at(0, 0, spin(10, curl("#ffcc28", "#cf7024"), 28), 0.47) +
    spin(8, oval(0, -8, 3.5, 7.5, "#ffb71a", "#ce701a", 1.2)) +
    eye(7)
  );
}
export const bouquet = {
  carnation,
  gypsophila,
  gerbera,
  lisianthus,
  anthurium,
  gladiolus,
  paeonia,
  gomphrena,
  echinacea,
  alstroemeria,
  delphinium,
  chrysanthemum,
};
