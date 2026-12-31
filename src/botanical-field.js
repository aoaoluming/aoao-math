import {
  anthers,
  at,
  bell,
  dot,
  eye,
  oval,
  pair,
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

const sun = ["#ffef41", "#ffb216", "#bd7811", "#fffab1"];
const green = pinna("#70bf57");
const red = ["#ff453f", "#bc1145", "#982244"];

function rapeseed(detail) {
  const cross =
    small(4, sun, "#efd642", "M0 0Q-3-6-8-9C-14-22 10-24 10-14Q8-10 3-6L1 0Z") +
    (detail ? anthers(6, 7, "#984e1b", "#fff994", 1.2) : "");
  const top = spray(
    [
      [0, -12, 0.53],
      [-9, -6, 0.47, -29],
      [9, -7, 0.5, 29],
    ],
    tip("#fbde35", "#919527"),
  );
  return (
    stem("M0 48V-30M0 23Q-8-4-28-10M1 29Q3 17 31-9M-18 0L-26 17", 4) +
    spray(
      [
        [-2, 38, 0.64, -52],
        [0, 33, 0.69, 65],
      ],
      green,
    ) +
    spray(
      [
        [0, -28, 0.95],
        [-26, -11, 0.8, -33],
        [29, -6, 0.74, 26],
      ],
      top,
    ) +
    spray(
      [
        [-12, -21, 0.91, -33],
        [15, -20, 0.83, 14],
        [-32, -2, 0.8, -26],
        [33, 5, 0.74, 36],
        [-17, 16, 0.92, 22],
        [14, 17, 0.9, 0],
        [1, -3, 0.99, 17],
      ],
      cross,
    )
  );
}
function balsam(detail) {
  const spur =
    pen("M-5-3Q-18-19-27 0Q-16-8-12 7", "#a72660", 6.7) +
    pen("M-5-3Q-18-19-27 0Q-16-8-12 7", "#fc5796", 3.3);
  const bloom =
    spur +
    path(
      "M-8 1Q-17-15-3-21Q11-24 17-15Q33-14 31-5Q36 6 26 8Q32 21 15 23Q-10 31-8 1Z",
      "#ff83aa",
      "#a22159",
      2.3,
    ) +
    path("M0 1Q5-14 20-12L12-5Q30-7 20 3L13 4Q25 18 8 19Q4 10 0 1", "#ef1968") +
    path(
      "M-4-4Q-4-14 12-14L8-7Q22-5 13 3Q22 14 7 15Q-12 12-4-4Z",
      "#ffacc6",
      "#c42260",
      2,
    ) +
    oval(5, 1, 6, 7, "#a52064") +
    dot(4, 0, 3, "#ffdd64") +
    (detail ? pen("M5-13L8-12M10 8L8 11M26-8L28-4", "#fffcde", 2.2) : "");
  return (
    stem("M-3 48L3-37M0 22L30 6M0-6L-19-17", 5, "#954549", "#abaf57") +
    spray(
      [
        [1, -14, 0.66, -35, 1.31],
        [4, -20, 0.68, 31, 1.2],
        [-3, 9, 0.66, -67, 1.58],
        [0, 34, 0.75, 69, 1.49],
      ],
      green,
    ) +
    at(23, -21, tip("#f23170"), 0.8, 48) +
    spray(
      [
        [-13, -14, 0.9, -15],
        [20, 4, 0.89, 12],
        [-12, 19, 1, -2],
      ],
      bloom,
    )
  );
}
function cockscomb(detail) {
  const edge = "#981433";
  return (
    stem("M0 48L-4 3", 6.7, "#903e43", "#bb6847") +
    path(
      "M1 35C-17 31-13 9-35 6C-54 4-55-21-39-22Q-43-43-22-37C-21-50-5-52 3-41Q15-54 24-40Q45-45 42-20Q58-11 46 4Q41 11 27 7Q15 4 12 22Q10 35 1 35Z",
      "#ee2049",
      edge,
      2.6,
    ) +
    path(
      "M1 33C-4 5-37 10-44-15Q-36-7-29-14Q-11-17-18-33Q-4-14 0-32Q10-7 27-30Q21-8 43-12Q20-3 13-8Z",
      "#ad0739",
    ) +
    pen(
      "M-38-7Q-49-15-37-19Q-26-20-31-29Q-20-38-16-25Q-7-11-6-31Q-9-49 2-34Q14-18 16-36Q26-44 29-32Q28-16 40-15Q52-8 40-2",
      "#ff8653",
      5,
    ) +
    pen("M-25-8Q-15-17-9-6Q5 3 5-12Q7-22 18-15L28-7", "#ff4e59", 5) +
    (detail
      ? pen(
          "M-35-15Q-27-16-27-27M-12-19Q-4-8-3-30M7-29Q14-21 20-33M29-19L35-13",
          "#ffb86a",
          2.1,
        )
      : "") +
    repeat(9, (i) =>
      at(
        0,
        30,
        turn(
          -38 + i * 9,
          pen("M0 0L0-26", i % 2 ? "#fa5f56" : "#c71640", 2.5) +
            dot(0, -27, 1.65, "#ffb74f"),
        ),
      ),
    )
  );
}

// Papilionaceous flower with a broad banner, two smaller wings and a keel.
function pea(detail) {
  const wing =
    path("M1-3C-12-18-38-16-34 4Q-31 24-5 14L1 7Z", "#bb8dea", "#6842a2", 2.6) +
    path("M0-1Q-16-11-29-4Q-17-6-9 11L-2 9Z", "#7e4cc7");
  return (
    stem("M-2 49L-29-21M-1 35C33 24 51 40 49 20Q47 6 40 12Q36 17 41 20", 3.5) +
    path(
      "M-1 16C-65 2-49-50-15-44Q-2-50 8-42C38-54 63-6-1 16Z",
      "#f1def9",
      "#834c9a",
      2.6,
    ) +
    path(
      "M0 7Q-30-2-31-27L-14-13L-14-33L-3-17L3-33L9-16L22-26Q20-9 0 7",
      "#d4a2e9",
    ) +
    (detail
      ? pen("M-10-7L-24-24M-5-8L-9-21M10-9L19-26M8-12L10-22", "#ab67b4", 1.7)
      : "") +
    at(0, 7, pair(wing)) +
    path("M-15 9Q-4-3 6 7Q10 18 17 20Q6 45-11 24Z", "#fff4fa", "#693da0", 2.4) +
    path("M-12 12Q-1 30 14 20Q6 41-9 24Z", "#9d68e5")
  );
}
function pumpkin(detail) {
  const fold =
    path(
      "M0 2Q-18-5-25-25Q-10-31 0-49L9-39Q12-32 26-28Q18-4 0 2Z",
      "#ffb326",
      "#bd581e",
      2.5,
    ) +
    path("M0 0Q-12-14-13-30L-4-21L-1-41L6-21L16-28Q14-12 0 0Z", "#ffdc4b") +
    pen("M-2-31L-4-19", "#fff391", 2.7) +
    (detail
      ? pen("M-14-18L-18-25M-7-20L-12-27M12-19L16-24", "#e87f1f", 1.6)
      : "");
  return (
    spin(5, fold, 17) +
    dot(0, 0, 22, "#f58212", "#c96b19", 2) +
    dot(0, 0, 14, "#b94619") +
    spin(3, oval(0, -7, 5.3, 8.3, "#ffef70", "#bc6216", 2), 15) +
    dot(0, 0, 5, "#ffdf37")
  );
}
function sesame(detail) {
  const tube =
    bell(["#fff0f3", "#e88cc4", "#ad5292"], detail) +
    path(
      "M-17 13Q-12 8 0 11Q10 5 17 13C18 23 9 17 7 24Q1 30-8 24Q-11 18-17 21Z",
      "#fff2f8",
      "#b65f9b",
      1.9,
    ) +
    oval(1, 13, 8, 5, "#bd5295") +
    spray(
      [
        [-5, 18, 0.78],
        [5, 19, 0.7],
        [0, 22, 0.68],
      ],
      dot(0, 0, 2, "#d34180"),
    );
  return (
    stem("M0 49V-40M0-23Q-18-37-23-21M0-4Q20-17 25-9M0 10Q-16 2-16 7") +
    spray(
      [
        [0, -32, 0.73, -64],
        [1, -21, 0.71, 60, 1.16],
        [-1, 1, 0.82, -66, 1.4],
        [0, 28, 0.68, 65, 1.38],
      ],
      green,
    ) +
    at(0, -34, tip("#fbc5e2"), 0.8) +
    spray(
      [
        [-25, -9, 0.81, 21],
        [24, 5, 0.91, -17],
        [-19, 20, 1, 18],
      ],
      tube,
    )
  );
}
function eggplant(detail) {
  return (
    stem("M-5 46Q-42-24 2-26L24-34") +
    at(26, -30, tip("#b786dd", "#623d93"), 1, 139) +
    at(
      -3,
      4,
      petals(
        5,
        "lance",
        ["#bf93f3", "#804fc5", "#673796", "#ffe9ff"],
        1.5,
        detail,
        25,
      ) +
        spin(5, pen("M0-12L-2-37", "#edd3fe", 2.6), 25) +
        dot(0, 0, 13, "#6940ae") +
        repeat(5, (i) =>
          at(
            -3 + i * 4,
            13,
            oval(0, 0, 3.6, 15, "#ffdb2c", "#bb6c18", 1.6),
            1,
            22 - i * 5,
          ),
        ) +
        pen("M3 9L6 28", "#d8ec78", 2.2),
      0.94,
      -22,
    )
  );
}
function cotton(detail) {
  const bract =
    path(
      "M0 0Q-19-5-24-26L-15-23L-19-37L-8-31L1-48L8-31L18-36L16-22L25-26Q15-4 0 0Z",
      "#7abd5a",
      "#34694a",
      2,
    ) + pen("M0 0L0-33M0-6L-12-22M0-6L13-22", "#bbeb78", 2);
  const puff =
    path(
      "M-18 3Q-26-8-15-14Q-9-26 2-18Q20-22 19-6Q29 9 14 12Q10 21-3 16Q-17 20-18 3Z",
      "#fffef7",
      "#7f8475",
      2.2,
    ) +
    path("M-17 3Q-9 13-5 8Q10 14 18 4Q13 16 4 16Q-15 19-17 3Z", "#d2e4e5") +
    pen("M-15-2Q-19-9-11-10", "#dcebec", 2.1);
  return (
    branchlet() +
    at(27, -22, puff, 0.99) +
    at(
      -9,
      7,
      spin(3, bract, 54) +
        petals(
          5,
          "silk",
          ["#fff3ba", "#ffd781", "#bc804b", "#fffef5"],
          1,
          detail,
          2,
        ) +
        spin(5, oval(0, -13, 7, 9, "#b13342"), 2) +
        anthers(11, 14, "#ffb330", "#fff9c6") +
        eye(8),
      0.87,
      -11,
    )
  );
  function branchlet() {
    return (
      stem("M-2 49Q-6 21 26-17", 5.5, "#84512d", "#c6945b") +
      path(
        "M30-5Q12-1 6-20L20-16L33-27L44-14L50-21Q46-7 30-5Z",
        "#995934",
        "#6c3624",
        2,
      )
    );
  }
}
function salvia(detail) {
  const flute =
    path(
      "M-4 10L-8 0L-4 2L-7-15L-13-18L-11-26Q-7-30 0-23L6-27Q13-24 8-19L3-15L5 1L9-3L4 10Z",
      "#ff3528",
      "#ab2025",
      1.9,
    ) +
    path("M-4 9L-8-1L-2 2L0-7L3 2L8-1L4 10", "#c4153d") +
    (detail ? pen("M-1-16L0-4M-9-24L-5-23", "#ffb449", 1.9) : "");
  const stalk =
    stem("M0 42V-32", 3.2) +
    spray(
      [
        [1, -27, 0.61, 0],
        [-2, -12, 0.74, -31],
        [2, -9, 0.69, 34],
        [-2, 5, 0.85, -46],
        [2, 10, 0.89, 47],
        [-1, 23, 0.93, -55],
        [1, 29, 0.87, 55],
      ],
      flute,
    );
  return spray(
    [
      [-14, 15, 0.68, -27],
      [16, 13, 0.72, 24],
      [0, -3, 1, -4],
    ],
    stalk,
  );
}
function hollyhock(detail) {
  const bloom =
    petals(5, "silk", ["#fe92b3", "#de1356", "#a82a59"], 1.12, detail, 12) +
    dot(0, 0, 19, "#a92352") +
    anthers(10, 15, "#ffb032", "#ffc464") +
    turn(
      -13,
      oval(0, -4, 6, 13, "#ffec9f", "#b05a33", 1.7) +
        repeat(6, (i) => dot(i % 2 ? -3 : 2, -6 - i * 2, 2, "#fffada")),
    );
  return (
    stem("M-4 47Q-9-4 5-38M-5 26L24-7M-6 22L-27-6", 5.4) +
    spray(
      [
        [1, -37, 0.81, -6],
        [-11, -26, 0.77, -26],
        [20, -27, 0.9, 31],
        [35, 2, 0.7, 60],
      ],
      tip("#fa6e94"),
    ) +
    spray(
      [
        [-19, -10, 0.59, -25],
        [18, 14, 0.73, 15],
        [-24, 23, 0.42, 24],
      ],
      bloom,
    )
  );
}
function marigold(detail) {
  const ruffle =
    path(
      "M-10 2C-20-6-16-16-10-16Q-7-24-1-18Q6-24 10-16Q17-18 16-9Q18-3 8 3Z",
      "#ff9d16",
      "#c14e19",
      2.1,
    ) +
    path(
      "M-14-8Q-15-14-8-13Q-7-21 0-15Q6-20 8-13Q14-14 14-7Q7-12 3-8Q-2-12-7-8Z",
      "#ffe359",
    ) +
    (detail ? pen("M-11-5L-7-2M0-8L0-4M9-4L6-2", "#f76c12", 1.9) : "");
  return (
    spin(11, at(0, -32, ruffle), 7) +
    spin(8, at(0, -21, ruffle, 0.94), 28) +
    spin(6, at(0, -10, ruffle, 0.76)) +
    at(0, 3, ruffle, 0.69, -23)
  );
}
function milkvetch(detail) {
  const boat =
    path(
      "M0 2C-11-1-14-15-10-31C-7-42 5-45 9-32Q16-9 0 2Z",
      "#fd77bf",
      "#a42d70",
      2.3,
    ) +
    path("M0-2Q-11-10-9-29L-3-19L3-32L5-21L10-27Q10-9 0-2Z", "#ffebef") +
    path("M0 3Q-9-10 0-19Q8-13 0 3", "#b52c85") +
    (detail ? pen("M-7-30Q-8-35-4-36", "#ffe7ef", 2.6) : "");
  return (
    stem("M0 48L0 11") +
    at(0, 7, spin(10, boat, 10), 1.22, 0, 0.75) +
    at(0, 3, spin(7, boat, 26), 0.8, 0, 0.98) +
    eye(8, "#fff8ef", "#a93d84", "#f47abc")
  );
}
export const field = {
  rapeseed,
  balsam,
  cockscomb,
  pea,
  pumpkin,
  sesame,
  eggplant,
  cotton,
  salvia,
  hollyhock,
  marigold,
  milkvetch,
};
