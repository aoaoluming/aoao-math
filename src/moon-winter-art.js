import { group, line, dot, oval } from "./moon-art.js";

export const gradient = (id, colors, horizontal = false) =>
  `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${colors
    .map(
      (c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`,
    )
    .join("")}</linearGradient>`;

export function star(x, y, k = 1, color = "#ffcc58") {
  return group(
    x,
    y,
    line(
      "M-6-27Q0-38 6-27L13-16 28-13Q38-10 29 0L20 10 21 24Q22 34 11 29L0 23-13 29Q-24 33-21 19L-20 9-30-2Q-37-11-27-13L-13-16Z",
      color,
      "#ae6171",
      3.7,
    ) +
      line("M-22-7L-9-10-2-22", "none", "#fff7c5", 5) +
      line("M-8 0v3m16-3v3M-3 8q3 3 6 0", "none", "#814964", 3.3),
    `scale(${k})`,
  );
}

export const glint = (x, y, k = 1, c = "#fff8ca") =>
  group(
    x,
    y,
    line("M0-16Q1-1 13 0Q1 1 0 16Q-1 1-13 0Q-1-1 0-16", c, "none"),
    `scale(${k})`,
  );

export const crescent = (x, y, k = 1) =>
  group(
    x,
    y,
    dot(0, 0, 60, "#fff1a818") +
      dot(0, 0, 47, "#fff6bb26") +
      line("M-7-35A36 36 0 1 0 31 19Q-16 18-7-35", "#fff4bc", "#ffe39e", 2) +
      glint(25, -13, 0.88),
    `scale(${k})`,
  );

function fir(x, y, k) {
  return group(
    x,
    y,
    line("M-7 0v-34H7V0Z", "#754567", "none") +
      [-42, -75, -99]
        .map((top, i) =>
          group(
            0,
            top,
            line(
              "M0-55Q-25-15-54 13Q-60 27-24 22Q-15 40 12 24Q68 31 52 9Q18-23 0-55",
              "#457490",
              "none",
            ) +
              line(
                "M0-55Q-16-18-47 8Q-56 21-18 7Q-4 24 13 6Q67 21 43 0Q12-29 0-55",
                "#dbf1ff",
                "none",
              ),
            `scale(${1 - i * 0.21})`,
          ),
        )
        .join(""),
    `scale(${k})`,
  );
}

export function winterHills(sky, ridge, y) {
  return (
    `<rect width="1000" height="520" fill="${sky}"/>` +
    line(
      `M0 ${y - 52}Q123 ${y - 120} 260 ${y - 42}T503 ${y - 74}T766 ${y - 57}T1000 ${y - 85}V520H0Z`,
      ridge,
      "none",
    ) +
    line(
      `M0 ${y - 21}Q163 ${y - 72} 383 ${y - 18}T771 ${y - 27}Q878 ${y - 68} 1000 ${y - 31}V520H0Z`,
      "#accee8",
      "none",
    ) +
    [
      [-4, 1.25],
      [80, 0.8],
      [134, 0.55],
      [192, 0.35],
      [619, 0.55],
      [666, 0.78],
      [710, 0.42],
      [863, 0.59],
      [929, 1],
      [1000, 1.26],
    ]
      .map(([x, k], i) => fir(x, y - 7 - (i % 3) * 4, k))
      .join("") +
    line(
      `M0 ${y - 17}Q135 ${y - 41} 316 ${y - 9}Q652 ${y - 46} 1000 ${y - 20}V520H0Z`,
      "#f8fcff",
      "none",
    )
  );
}

export const flurries = (n = 32) =>
  Array.from({ length: n }, (_, i) =>
    dot(
      20 + (Math.abs(Math.sin(i * 172.3 + 79) * 10001) % 954),
      8 + (Math.abs(Math.cos(i * 2.33 + 4) * 10271) % 121),
      1.3 + (i % 3),
      "#fff9e6bb",
    ),
  ).join("");

export const footShade = (x, y, width = 82) =>
  oval(x, y, width, 12, "#454a8c24");
