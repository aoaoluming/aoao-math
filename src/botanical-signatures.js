import {
  at,
  oval,
  pair,
  path,
  pen,
  repeat,
  spray,
  stem,
} from "./botanical-brush.js";

// A half-open, flame-edged tulip. The bowl has a dark interior behind the
// two overlapping, out-turned front petals. Keep the lip open even at 32px.
export function tulip(detail) {
  const edge = "#952042";
  return (
    path(
      "M-37-27Q-28-43-14-36Q-1-52 14-35Q26-39 37-29L32 4H-31Z",
      "#ff795e",
      edge,
      2.6,
    ) +
    path("M-29-28Q-15-39 2-32Q18-39 32-27L22 8H-29Z", "#a72045") +
    path("M-15-36Q-4-50 13-35Q-3-41-15-32", "#ffe584") +
    pen("M-30-32Q-21-36-15-33M16-33Q22-35 28-32", "#ffd38a", 2.5) +
    (detail
      ? pen("M-6-11L-13-29M3-14L6-30M12-12L17-28", "#f3a454", 1.8) +
        at(-13, -29, oval(0, 0, 3.2, 1.65, "#692337", "#fb9a44", 0.8), 1, 29) +
        at(6, -30, oval(0, 0, 3, 1.7, "#6a2236", "#fbc451", 0.7), 1, -17) +
        at(17, -28, oval(0, 0, 2.9, 1.55, "#692337", "#fbc451", 0.8), 1, -40)
      : "") +
    path(
      "M-37-29C-31-32-19-17-6-20C9-25 16-16 26-23L36-29Q41 34 1 40Q-36 33-37-29Z",
      "#fe445d",
      edge,
      2.6,
    ) +
    path(
      "M-7-20C5-24 18-16 26-23L14-15L18-19Q9-16 7-10L9-18L0-13L3-19L-10-17Z",
      "#ffc65d",
    ) +
    path("M-5-15Q-3 11 8 25Q7-2 23-16Q12 8 15 27L-3 34Z", "#d31750") +
    // Peach outside petal, curling out to the left.
    path(
      "M-41-32Q-25-32-13-20C4-4 23 0 20 34C-15 53-35 28-37 5Q-39-24-41-32Z",
      "#ff7756",
      edge,
      2.6,
    ) +
    path(
      "M-41-32Q-27-34-11-18Q-25-26-20-14L-27-22Q-26-13-22-6L-34-21Q-30-6-32 1Q-37-16-41-32Z",
      "#ffcc55",
    ) +
    path("M-34 1Q-25 23-4 27L-18 3Q1 25 13 11L17 37Q-21 49-34 1Z", "#ea3541") +
    pen("M-37-29Q-29-29-22-24M-32-9Q-31 5-25 13", "#fff0a9", 3) +
    (detail
      ? pen("M-26-11Q-21 10-13 18M-14-14Q-1 1-1 14", "#ffa359", 1.5)
      : "") +
    // The outer red petal sweeps across the cup and hides the join.
    path(
      "M-16 36C-5 11-1-3 17-16C25-21 30-33 41-35C37-24 42-6 36 13C28 38 6 47-16 36Z",
      "#f53859",
      edge,
      2.8,
    ) +
    path(
      "M-11 35Q10 37 20 18Q16 28 23 20Q36 2 38-20C42 25 20 51-11 35Z",
      "#bd1654",
    ) +
    path(
      "M1 9Q4 0 15-11Q29-22 35-30L28-14L35-20C32-11 20-8 16 2L18-7Q11-5 1 9Z",
      "#ff8660",
    ) +
    path(
      "M15-13Q29-27 29-29Q37-35 41-35L37-21L34-26L29-17L30-22L23-14L26-20Z",
      "#ffd476",
    ) +
    pen("M-9 28Q-1 3 15-11", "#ffae84", 2.4) +
    (detail
      ? pen("M-3 27C9 12 24 9 31-14M10 24Q22 17 26 8", "#ff6c70", 1.45)
      : "") +
    (detail ? pen("M-22 22Q-18 27-13 28M27-5Q26 1 22 4", "#ffb477", 1.6) : "") +
    pen("M-15 36C-6 14 0-5 18-16Q30-25 32-31M41-34Q39-28 39-21", edge, 2.3)
  );
}

function locket(detail) {
  return (
    path(
      "M0-10C-13-28-34-5-15 10C-6 17-11 20-17 17Q-12 26-4 19L0 10L4 19Q12 26 17 17C10 20 7 16 15 10C34-6 13-28 0-10Z",
      "#ff6689",
      "#9a244e",
      2.5,
    ) +
    pair(
      path(
        "M-20-6Q-20 1-10 4Q0 6-8 17L-11 19Q-10 15-16 10Q-23 4-20-6Z",
        "#db215f",
      ) + pen("M-16-6Q-12-15-6-9", "#ffcad2", 3),
    ) +
    path(
      "M0-1C-3 3-12 4-7 14L-3 20L-5 24L0 31L5 24L3 20L7 14C12 4 3 3 0-1Z",
      "#fffaf0",
      "#a63861",
      2.2,
    ) +
    path("M1 3Q-1 12 3 19L0 27Q-5 16 1 3", "#ffc6cc") +
    (detail
      ? pair(
          path("M-4 14Q-9 14-11 10Q-13 15-6 19Z", "#fff3e2", "#c44365", 1.2) +
            pen("M-15-1Q-8 0-6 4", "#f65070", 1.4),
        ) +
        pen("M-15-7L-13-9M0 5L0 14", "#fff", 1.9) +
        pen("M-7 13L-4 12M4 12L7 13", "#ec7898", 1.6)
      : "")
  );
}
export function hearts(detail) {
  const flower = locket(detail);
  return (
    stem(
      "M0 52C-27 41-49 17-42-4C-33-35 0-49 27-38Q47-31 47-7",
      4.5,
      "#734347",
      "#a4b65d",
    ) +
    stem(
      "M-41-6Q-29-14-27 2M-17-35Q-5-38-5-25M23-39L25-25M39-29L45-19",
      3.7,
      "#85404d",
      "#d3a868",
    ) +
    spray(
      [
        [-26, 12, 0.83, -7],
        [-5, -15, 0.72, 2],
        [25, -17, 0.56, 8],
      ],
      flower,
    ) +
    spray(
      [
        [45, -14, 0.76, -12],
        [48, -3, 0.54, -21],
      ],
      path("M0-7C11-7 7 7 0 9C-6 8-10-6 0-7", "#f84a78", "#a3304a", 2) +
        pen("M-3-3L-3 0", "#ffdfcd", 2.4),
    )
  );
}

// King protea in three-quarter view. Arch the pale silk above a deep cup
// of overlapping bracts. Thin filaments only appear in the large specimen.
export function protea(detail) {
  const scale = (c, shadow, tip) =>
    path("M-12 0Q-19-16 0-47Q17-21 12 0L0 11Z", c, "#a13457", 2.1) +
    path("M-10-2Q-3-12 0-36Q2-13 11-3L0 8Z", shadow) +
    path("M-10-25L0-46L10-25L3-32L2-28L0-40L-3-31L-4-34Z", tip) +
    pen("M-9-19Q-8-25-4-32", "#ffe4cc", 1.9) +
    (detail ? pen("M-5-8L-2-24M4-13L2-28", "#ffceb0", 1.15) : "");
  const back = scale("#ff889e", "#d63863", "#feeaca");
  const front = scale("#ffb1a7", "#ed4c6b", "#fff6d3");
  const filaments = () =>
    repeat(3, (row) =>
      repeat(11 - row * 2, (i) => {
        const x = (i - 5 + row) * 4.35 + (row % 2 ? 1.5 : 0);
        const y = -11 + row * 7.5 + x * x * 0.02 + (i % 2 ? 0.8 : -0.7);
        return at(
          x,
          y,
          pen("M-1 7Q-3-3 0-11", ["#d99773", "#eb9264", "#e47b5e"][row], 1.7) +
            pen("M1 7Q-1-6 2-12", "#fff9dc", 2.1) +
            oval(2, -12, 1.3, 1.8, "#fffde9", "#d28d6c", 0.7),
          1,
          x * 0.91,
        );
      }),
    );
  return (
    spray(
      [
        [-10, 13, 1, -58],
        [10, 13, 1, 58],
        [-10, 5, 1, -37],
        [10, 5, 1, 37],
        [-7, 2, 1, -17],
        [7, 2, 1, 17],
        [0, -3, 0.87, 0],
      ],
      back,
    ) +
    oval(0, 0, 29, 25, "#ffe9bc", "#af5466", 2.1) +
    path("M-27-4Q-20-32 0-24Q22-27 27-4Q17 1 0-2Q-12-4-27-4Z", "#ffdea6") +
    (detail
      ? filaments()
      : repeat(9, (i) =>
          at(
            (i - 4) * 5.4,
            Math.abs(i - 4) * 1.8 - 7,
            pen("M0 6L0-9", "#fff9ef", 2.9),
            1,
            (i - 4) * 6,
          ),
        )) +
    spray(
      [
        [-17, 28, 0.8, -70],
        [17, 28, 0.8, 70],
        [-11, 34, 0.83, -48],
        [11, 34, 0.83, 48],
      ],
      back,
    ) +
    spray(
      [
        [-6, 34, 0.84, -27, 0.77],
        [6, 34, 0.84, 27, 0.77],
        [0, 38, 0.95, 0, 0.71],
      ],
      front,
    ) +
    pair(
      path("M0 44Q-26 44-35 28Q-13 30 0 44Z", "#83ae76", "#3f6951", 2.1) +
        pen("M-27 33L-13 39", "#d8e89a", 1.7),
    )
  );
}
