import {
  anthers,
  at,
  dot,
  eye,
  light,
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

const leaf = pinna("#55af54");
const butter = ["#fff074", "#ffb225", "#bc7621"];
const cream = ["#fffbe0", "#fdce66", "#a47842"];
const rose = ["#ffb0c7", "#ff6383", "#ba3667"];
const flame = ["#ff7c26", "#ee3120", "#b63c17"];

function bougainvillea(detail) {
  // The actual white flowers are tiny tubes inside three papery bracts.
  const paper =
    path(
      "M0 0C-37-6-37-35-8-50Q-6-43 7-41C35-35 20-9 0 0Z",
      "#ff45ae",
      "#a62372",
      2.3,
    ) +
    path("M-2-1Q-24-12-7-46Q14-10-2-1Z", "#ed1179") +
    pen("M-1-4L-8-39", "#ff9ccb", 2.7) +
    (detail
      ? pen("M-3-9L10-25M-5-17L8-33M-4-15L-19-22M-5-23L-16-31", "#ff89bb", 1.6)
      : "");
  const white = small(5, ["#fffeed", "#fff4ae", "#d78d6b"], "#ffbf10");
  const flower =
    spin(3, paper, 16) +
    pen("M0 0L-5-16M0 0L12-2M0 0L-8 9", "#f9dd71", 4) +
    spray(
      [
        [-4, -14, 0.54],
        [13, 0, 0.57],
        [-8, 9, 0.59],
      ],
      white,
    );
  return (
    stem("M-4 46Q14 17 3-13M3 19L29-12") +
    spray(
      [
        [0, 29, 0.91, -76, 1.19],
        [2, 28, 0.89, 71, 1.42],
      ],
      leaf,
    ) +
    at(20, -14, flower, 0.72, 27) +
    at(-15, 1, flower, 0.86, -14)
  );
}
function honeysuckle(detail) {
  const trumpet = ([base, shade, edge]) =>
    path(
      "M-4 29Q-2 10-10-5C-27-9-29-28-19-27L-17-34Q-12-37-8-32Q0-37 0-28L7-27Q11-22-4-9Q0-1 4-5Q14-13 19-4Q19 7 3 5L1 29Z",
      base,
      edge,
      2.3,
    ) +
    path(
      "M-3 25Q-1 4-8-14L-20-25L-11-21L-9-30L-6-19L2-25L-6-12Q2 5-3 25",
      shade,
    ) +
    repeat(detail ? 5 : 3, (i) =>
      turn(
        -24 + i * (detail ? 11 : 22),
        pen("M-5-11Q-12-24-8-39", "#a38e3c", 1.75) +
          oval(-8, -39, 2.9, 1.9, "#ffa71a", "#b7741c", 1),
      ),
    );
  return (
    stem("M-2 47L1 23L-16-9M1 23L19-7") +
    spray(
      [
        [0, 29, 0.81, -89, 1.35],
        [1, 27, 0.88, 81, 1.31],
      ],
      leaf,
    ) +
    at(23, -2, trumpet(butter), 0.95, 47) +
    at(-12, -4, trumpet(cream), 1, -23) +
    at(3, -3, tip("#fffbd1", "#aaa446"), 0.75, -8)
  );
}
function campsis(detail) {
  const opening =
    petals(5, "round", flame, 1.14, detail, 20) +
    dot(0, 0, 22, "#d83917") +
    spin(5, pen("M0 6Q-6-13-1-30", "#ffb23e", 3), 24) +
    dot(0, 0, 12, "#942326") +
    anthers(5, 13, "#ffbe24", "#f78414");
  const tube =
    path(
      "M-5-27C-20 12-13 17-27 23Q0 36 27 21Q7 15 6-27Z",
      "#fa4f21",
      "#af3019",
      2.4,
    ) +
    path("M-3-24Q-11 13-20 19L-9 19L-4 25Q3 21 0-19", "#ffad35") +
    at(0, 22, opening, 0.61, 0, 0.34) +
    oval(0, -27, 8, 6, "#83aa45", "#437642", 2);
  return (
    stem("M0 48Q-27 14-27-12C-27-46 26-53 35-19M-4-36L-1-24M-21-24L-30-14") +
    spray(
      [
        [26, 3, 0.82, -13],
        [-26, 7, 0.82, 10],
      ],
      tube,
    ) +
    at(1, -8, opening, 0.67, 22)
  );
}
function multiflora(detail) {
  const flower =
    petals(5, "nick", rose, 1, detail, 22) +
    at(
      0,
      0,
      petals(5, "round", ["#ffece2", "#ffb4b8", "#e25f79"], 0.9, false),
      0.69,
      -11,
    ) +
    anthers(12, 21, "#e6831e", "#ffbd25", 3.2) +
    eye(9, "#ffcb16", "#b6632f");
  return (
    stem("M0 46L-10-31M-5 14L31-12M-5 20L-35 1M-5-2L20-27") +
    spray(
      [
        [-2, 34, 0.8, 80],
        [0, 29, 0.9, -74],
        [0, -11, 0.83, -5],
      ],
      leaf,
    ) +
    spray(
      [
        [-29, -14, 0.9, -42],
        [24, -26, 0.9, 32],
        [39, -7, 0.71, 63],
      ],
      tip("#f14973"),
    ) +
    spray(
      [
        [-6, -19, 0.58, -11],
        [23, 10, 0.58, 3],
        [-19, 13, 0.63, 22],
      ],
      flower,
    )
  );
}
function flamevine(detail) {
  const tube =
    path(
      "M-6-26Q-14-5-9 19Q-17 26-7 29Q0 38 6 28Q18 28 9 16Q10-12 5-26Z",
      "#ff781d",
      "#c83a16",
      2.2,
    ) +
    path("M-7 10Q-10-15-3-20L-1 20L4 25Q-1 31-7 23Z", "#ffbc28") +
    oval(0, -26, 7, 5, "#9dba44", "#417842", 1.7) +
    path(
      "M-10 25Q0 18 11 25Q9 33 3 31Q-3 36-10 25",
      "#ef4513",
      "#a83919",
      1.6,
    ) +
    (detail ? pen("M-5-16Q-7-6-6 2M1 27L3 36M-3 25V34", "#fff285", 1.8) : "");
  return (
    stem("M0 48Q-38 20-23-20Q-12-43 20-36M-16-29L-34-19M8-36L33-20") +
    spray(
      [
        [-15, -32, 0.8, -54],
        [15, -34, 0.82, 55],
      ],
      leaf,
    ) +
    spray(
      [
        [-31, 5, 0.85, 19],
        [28, 3, 0.96, -21],
        [-12, -7, 1, 17],
        [10, -7, 1.01, -4],
        [-2, 14, 1, 6],
      ],
      tube,
    )
  );
}
function cypressvine(detail) {
  const star =
    path(
      "M0-48L14-16L49-14L22 8L30 42L0 24L-30 42L-21 7L-48-15L-14-17Z",
      "#ff3534",
      "#aa1839",
      2.7,
    ) +
    spin(
      5,
      path("M0-2L-12-17L0-41L7-18Z", "#f1163a") +
        (detail ? pen("M-5-21L-1-33", "#ff9584", 2.6) : ""),
    ) +
    spin(5, path("M-5 1L0-25L5 1", "#ffafa1")) +
    dot(0, 0, 10, "#fff4e1", "#b9213d", 2.25) +
    anthers(5, 13, "#facb29", light, 2.6);
  const frond =
    stem("M0 0L0-40", 3.1) +
    repeat(7, (i) =>
      at(
        0,
        -4 - 5 * i,
        pair(pen("M0 0L-13-13", "#36834d", 2.8)),
        1 - i * 0.095,
      ),
    );
  return (
    stem("M2 47Q-19 21 0-5Q4-23 24-26M-4 29C-29 27-41 10-40-4Q-40-12-34-11") +
    spray(
      [
        [4, 23, 0.88, 72],
        [1, 35, 0.95, -62],
        [2, 10, 0.74, -9],
      ],
      frond,
    ) +
    at(24, -24, star, 0.52, 7) +
    at(-14, -7, star, 0.77, -16)
  );
}
function banksia(detail) {
  const puff =
    petals(8, "round", butter, 0.76, detail, 10) +
    at(0, 0, petals(7, "silk", cream, 0.7, false, 12), 0.73) +
    at(0, 0, petals(5, "round", butter, 1, false, 4), 0.44) +
    eye(9, "#ffcd56", "#e79511");
  return (
    stem("M-1 49Q0-8 9-41M1 15L-32-6M0 11L31-17M-1 31L24 21") +
    spray(
      [
        [0, 25, 0.91, -109],
        [4, -16, 0.78, -40],
        [9, 6, 0.88, 88],
      ],
      leaf,
    ) +
    spray(
      [
        [8, -21, 0.59, -10],
        [-23, -3, 0.58, 6],
        [26, 9, 0.54, -27],
        [-3, 19, 0.54, 14],
      ],
      puff,
    ) +
    at(-29, -24, tip("#fff1a2", "#ba7f16"), 0.74, -25)
  );
}
function passionflower(detail) {
  const rays =
    path("M0 0Q-8-30-2-49Q10-34 0 0Z", "#fcfff9", "#617576", 2.3) +
    path("M0 0L-3-24L0-39L5-24Z", "#bad7af");
  const filament =
    pen("M0-9Q-3-18 0-27L0-37", "#5a299b", 2.6) +
    pen("M-1-20L0-27", "#fffef4", 2.6) +
    pen("M0-30L2-39", "#9861db", 2.1);
  return (
    spin(10, at(0, 0, rays, 1.72, 0, 1), 18) +
    dot(0, 0, 29, "#7758c5", "#613592", 2.3) +
    spin(detail ? 42 : 30, filament) +
    eye(15, "#f1dc62", "#4e317e", "#83613e") +
    spin(
      5,
      pen("M0 0V-16", "#b1ce45", 3) +
        oval(0, -17, 7, 3.5, "#b1d247", "#526c30", 1.6),
    ) +
    spin(
      3,
      pen("M0 0V-12", "#682044", 2.9) +
        dot(0, -12, 3.2, "#9c304d", "#62243e", 1.4),
      55,
    ) +
    dot(0, 0, 6, "#b1dc58", "#466639", 1.6)
  );
}
export const vines = {
  bougainvillea,
  honeysuckle,
  campsis,
  multiflora,
  flamevine,
  cypressvine,
  banksia,
  passionflower,
};
