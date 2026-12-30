// Flower heads are centred on the origin and fit a roughly 104-unit square.
// They are shared by the seed envelopes, the greenhouse and the field guide.
import { group as at, line, dot, oval } from "./moon-art.js";
import { wishHead } from "./nursery-wishes.js";
import { numberHead } from "./nursery-number-art.js";

const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const rotate = (angle, body) => `<g transform="rotate(${angle})">${body}</g>`;
const spin = (n, body, start = 0) =>
  repeat(n, (i) => rotate(start + (i * 360) / n, body));
const ink = (d, c, w = 2.5) => line(d, "none", c, w);
const fill = (d, c) => line(d, c, "none", 0);
const stem = (d) => ink(d, "#35664a", 5) + ink(d, "#88bc51", 2.3);
const cream = "#fff9da",
  pollen = "#ffcf47";
const central = (r = 12, light = pollen, edge = "#a75c30") =>
  dot(0, 0, r, light, edge, 2.4) +
  spin(7, dot(0, -r * 0.61, r * 0.12, edge)) +
  dot(-r * 0.22, -r * 0.21, r * 0.32, "#fff9c999");

// Curved heart, notched, fringed, pointed, and spoon-shaped petals.
const petals = {
  spoon: "M0 1C-11-7-21-44-7-46Q0-50 7-46C21-44 11-7 0 1Z",
  heart: "M0 2C-50-19-24-60 0-40C24-60 50-19 0 2",
  ray: "M0 3Q-19-15 0-50Q19-15 0 3",
  split: "M0 0Q-21-15-23-41L-9-47L0-40L8-47L23-41Q23-16 0 0",
  lace: "M0 0Q-20-20-20-42L-13-40L-10-48L-5-42L1-50L7-41L13-48L14-39L21-42Q21-21 0 0",
  broad: "M0 0C-49-9-40-45-17-45Q3-51 19-44C47-35 31-7 0 0Z",
  twist: "M0 1Q-23-23-3-49Q28-42 13-14Q9-5 0 1",
};
function wheel(n, shape, c, shade, edge, w = 1, start = 0, shine = cream) {
  const petal =
    line(petals[shape], c, edge, 2.3) +
    fill("M0-1Q-9-16-6-34L0-23L7-34Q8-13 0-1", shade) +
    ink("M-6-31L-5-36", shine, 2.5);
  return spin(n, at(0, 0, petal, `scale(${w} 1)`), start);
}
function mini(c, dark, heart = pollen, n = 5) {
  return (
    spin(n, oval(0, -7, 5.3, 7.5, c, dark, 1.65), 18) +
    dot(0, 0, 4.7, heart, dark, 1.4) +
    dot(-1.2, -1, 1.7, cream)
  );
}
function cluster(c, dark, centers, shape = mini) {
  return centers
    .map(([x, y, s = 1, a = 0], i) =>
      at(x, y, shape(c[i % c.length], dark), `rotate(${a}) scale(${s})`),
    )
    .join("");
}
function lotus(water = false) {
  const [c, shade, edge] = water
    ? ["#f5ebff", "#a29afd", "#6157a4"]
    : ["#ffd3e4", "#fa749d", "#ab3867"];
  if (water)
    return at(
      0,
      3,
      wheel(13, "ray", "#c4b6ff", "#8477dc", edge, 0.89, 8) +
        at(0, 0, wheel(10, "ray", c, shade, edge, 1.13), "scale(.84)") +
        at(
          0,
          0,
          wheel(9, "ray", cream, "#ffe27e", "#a67a47", 1.1),
          "scale(.57)",
        ) +
        central(14),
      "scale(1 .73)",
    );
  const petal =
    line("M0 21Q-32 3 0-38Q32 3 0 21", c, edge, 2.6) +
    fill("M0 17Q-14 2 0-24Q13-4 0 17", shade) +
    ink("M-6-11L-3-18", cream, 3);
  return (
    [-67, 67, -35, 35, 0]
      .map((a) => at(0, 3, rotate(a, petal), "scale(1.28 1.1)"))
      .join("") +
    oval(0, 12, 16, 8, "#ffcc48", "#b86531", 2) +
    repeat(6, (i) =>
      dot(-13 + i * 5, 8 - Math.sin(i * 0.65) * 6, 2.8, pollen, "#d37633", 1),
    ) +
    [-87, 87, -55, 55]
      .map((a) => at(0, 25, rotate(a, petal), "scale(1.08 .7)"))
      .join("") +
    line("M-21 14Q0 25 21 14Q18 36 0 38Q-17 35-21 14Z", shade, edge, 2)
  );
}
function tulip() {
  return (
    line(
      "M-33-26Q-19-24-15-11Q-12-29 1-42Q16-30 18-12Q24-21 36-27C47 57-42 57-33-26Z",
      "#ff788b",
      "#9e3454",
      3.4,
    ) +
    line("M-33-26Q5-5 16 26Q-33 51-33-26Z", "#ff9e79", "#b24451", 2.7) +
    line("M36-27Q-2-3-13 31Q35 46 36-27Z", "#ed496f", "#aa3153", 2.5) +
    ink("M-25-9Q-23 6-17 10M1-28L-1-24", "#fff1c9", 4)
  );
}
function rose(c, shade, edge) {
  const ring =
    line(
      "M-25 17Q-47-11-25-32Q-14-46 11-31Q31-23 37 7Q15-6 3 3Q-19 13-25 17Z",
      c,
      edge,
      2.5,
    ) +
    fill("M-28-17Q-16-36 12-24Q31-15 35 3Q9-6-23 12Q-32 2-28-17", shade) +
    ink("M-14-32Q-7-35 3-31", "#ffe7c7", 3);
  return (
    spin(4, at(0, -3, ring, "scale(1.12)"), 22) +
    at(0, -1, spin(3, ring, 55), "scale(.77)") +
    dot(0, 0, 15, c, edge, 2.4) +
    ink("M-14 3Q0-15 10-6Q19 6 3 10Q-6 10-4 3Q-2-1 5 1", edge, 3)
  );
}
function dandelion() {
  const strand =
    ink("M0 0V-40", "#f9f3d5", 1.65) +
    ink("M-5-46L0-37L5-46M0-37V-49", "#fffcf1", 2);
  return (
    dot(0, 0, 43, "#d6e5c5", "#82976c", 2) +
    dot(0, 0, 32, "#f6f4d9") +
    repeat(26, (i) =>
      rotate(
        (i * 360) / 26,
        `<g class="puff-filament" style="--lag:${(i % 6) * 34}ms">${strand}</g>`,
      ),
    ) +
    at(0, 0, spin(15, strand, 9), "scale(.66)") +
    central(8, "#c2b786", "#927c50") +
    spin(10, oval(0, -15, 1.6, 4, "#b1a26e"))
  );
}
function hyacinth() {
  return (
    stem("M0 48V-35") +
    cluster(
      ["#bba2ff", "#9d72ea", "#d7b4ff", "#8766cb"],
      "#523684",
      [
        [0, -35, 0.84],
        [-12, -26, 0.83],
        [10, -23, 0.9],
        [0, -13, 1],
        [-17, -7, 0.89],
        [16, -5, 1.04],
        [-6, 2, 1.1],
        [-20, 14, 0.89],
        [19, 13, 1.07],
        [1, 21, 1.03],
        [-15, 29, 0.93],
        [16, 31, 0.89],
      ],
      (c, d) => mini(c, d, "#ffebad", 6),
    )
  );
}
function bells() {
  const bell =
    line(
      "M-10 3Q-11-12 0-12Q11-12 11 3L14 10Q8 14 5 9Q0 17-5 9Q-10 15-14 10Z",
      "#fffef3",
      "#5e8868",
      2.2,
    ) +
    fill("M-7-5Q-7 8 10 4L6 7L0 10L-5 6L-10 8Z", "#afe1d2") +
    dot(0, 14, 2.6, pollen);
  return (
    stem(
      "M-28 43Q-23-52 30-41M-15-5Q-36-26-35-15M-3-27L7-18M20-41L32-34M-22 15Q8-10 20 5M-26 30Q-9 17-3 27",
    ) +
    [
      [31, -24, -17],
      [5, -9, 9],
      [-32, -9, 29],
      [23, 13, -28],
      [-2, 30, 0],
    ]
      .map(([x, y, a]) => at(x, y, bell, `rotate(${a})`))
      .join("")
  );
}
function spikes(id) {
  const lavender = id === "lavender",
    snap = id === "snapdragon";
  const colors = lavender
    ? ["#7851c0", "#9471e7", "#b596fd"]
    : snap
      ? ["#ff6174", "#ff9772", "#ffd674"]
      : ["#565ba4", "#8974df", "#d993ed", "#ffbfd6"];
  function stalk(s) {
    return (
      stem("M0 45V-39") +
      repeat(7, (i) => {
        const k = 6 - i,
          c = colors[Math.floor((k * colors.length) / 7)],
          d = snap ? "#ab414d" : "#57458a";
        const bud =
          oval(4, -3, 8, 5, c, d, 1.7) +
          oval(-4, 1, 6, 5.5, c, d, 1.5) +
          dot(-4, 0, 1.9, cream);
        return at(
          (i % 2 ? -1 : 1) * (3 + k * 0.66),
          19 - 9 * i,
          bud,
          `scale(${(i % 2 ? -1 : 1) * s * (1 + k * 0.07)} ${0.85 + k * 0.04})`,
        );
      }) +
      oval(0, -42, 3.8, 6, colors[0], "#795374", 1.6)
    );
  }
  return (
    at(-15, 13, stalk(0.8), "rotate(-23) scale(.73)") +
    at(15, 12, stalk(0.8), "rotate(23) scale(.76)") +
    at(0, -1, stalk(snap ? 1.2 : lavender ? 0.72 : 1), "scale(1.03)")
  );
}
function pendants(id) {
  const heart =
    line("M0 17C-40-7-11-24 0-10C12-25 39-7 0 17Z", "#ff7798", "#9f3758", 1.9) +
    line("M0-3Q-11 5 0 22Q11 5 0-3Z", "#fff7e3", "#b94e76", 1.6) +
    ink("M-10-9L-12-5", "#fff2e2", 3);
  const fuchsia =
    spin(3, oval(0, 6, 9, 13, "#9a4ebe", "#6f3682", 1.5)) +
    line(
      "M0-16Q10-12 13 3L23 6Q16 11 7 5L0-5L-7 6Q-19 11-23 6L-13 3Q-10-12 0-16",
      "#ff6c99",
      "#b0355d",
      2,
    ) +
    ink("M0 14V26M-6 14L-9 23M6 14L9 23", "#ab3651", 2) +
    [0, -9, 9].map((x) => dot(x, x ? 23 : 26, 2.5, pollen)).join("");
  return (
    stem("M-32 47Q-40-53 39-31M-27-3V7M-6-27V-13M26-32V-23M17-19L25 11") +
    [
      [-29, 14, 0.86],
      [-6, -4, 1.02],
      [28, -15, 0.84],
      [22, 21, 0.78],
    ]
      .map(([x, y, s]) =>
        at(x, y, id === "hearts" ? heart : fuchsia, `scale(${s})`),
      )
      .join("")
  );
}
function wisteria() {
  const spray = repeat(7, (i) =>
    at(
      i % 2 ? -3 : 3,
      8.7 * i,
      oval(
        0,
        0,
        10 - i * 0.86,
        9 - i * 0.65,
        [
          "#8f69dc",
          "#a480e4",
          "#a686ec",
          "#c197fc",
          "#d5b7ff",
          "#e8d4ff",
          "#ffecf7",
        ][i],
        "#6e4d99",
        1.55,
      ) + ink("M-3-2L-1 0", "#ffedd2", 1.8),
    ),
  );
  return (
    stem("M-41 36Q-24-20-43-31Q-15-48 42-32") +
    repeat(5, (i) =>
      at(
        -33 + i * 16,
        -31 + (i % 2) * 8,
        spray,
        `scale(${i % 2 ? 0.9 : 1.06} ${[0.76, 1.2, 1.46, 1, 0.76][i]})`,
      ),
    ) +
    repeat(4, (i) =>
      at(
        -33 + i * 20,
        -34,
        oval(0, -2, 13, 6, "#83be56", "#37795b", 2),
        `rotate(${i % 2 ? 22 : -25})`,
      ),
    )
  );
}
function orchid() {
  return (
    line("M0 0C-19-4-23-44-3-43C14-53 22-14 0 0Z", "#fff1fc", "#974785", 2.7) +
    [-1, 1]
      .map((s) =>
        at(
          0,
          0,
          line(
            "M0 0C7-36 37-48 46-21C54 3 27 12 0 0Z",
            "#f9c9fa",
            "#9b5291",
            3,
          ) +
            line("M0 0Q22-6 32 29Q13 40 0 0Z", "#e997f4", "#973796", 2.8) +
            ink("M6-4Q19-20 25-16M5 0L18 13", "#de6abe", 3),
          `scale(${s} 1)`,
        ),
      )
      .join("") +
    line(
      "M0-4Q-23-19-15 6L-8 14Q-21 36 0 38Q21 35 8 14L15 6Q20-18 0-4",
      "#dc3d95",
      "#86366e",
      2.4,
    ) +
    fill("M-9-2Q0-7 9-2L5 8L0 17L-6 7Z", pollen) +
    dot(0, -3, 5, cream)
  );
}
function trumpet(id) {
  if (id === "calla")
    return (
      stem("M-10 50L-2-8") +
      line(
        "M-13 28C-43 8-48-19-14-23Q23-22 31-44C40 2 20 24-13 28Z",
        "#fff9db",
        "#658562",
        3,
      ) +
      fill("M-12 23Q-31-17 1-18Q19-19 26-27Q17 11-12 23", "#f5d98c") +
      ink("M-9 10L9-22", "#e19b23", 9) +
      ink("M-8 6L8-22", pollen, 5) +
      line(
        "M-12 27Q-48-4-32-13Q-31 2 23 3Q16 24-12 27",
        "#fffdf4",
        "#6f9467",
        2.7,
      )
    );
  if (id === "daffodil")
    return (
      wheel(6, "ray", "#fffae6", "#ffdd87", "#bd894d", 1.44) +
      line(
        "M-20-10Q-14-27 0-20Q13-28 21-14Q28-1 22 10Q18 23 0 20Q-20 26-22 8Q-29 0-20-10",
        "#ffcf35",
        "#bb6a28",
        2.6,
      ) +
      central(13, "#ff9225", "#be652c")
    );
  if (id === "balloon")
    return (
      wheel(5, "ray", "#8badef", "#5579cf", "#354689", 2.01) +
      spin(5, ink("M-6-6L0-31L6-6", "#d2eaff", 2.8)) +
      central(9, cream, "#474996")
    );
  return (
    wheel(5, "heart", "#9085fb", "#645ada", "#554896", 1.21, 0, "#e3cbff") +
    spin(5, fill("M0 16L-6 2L0-38L6 2Z", "#f8f4e9"), 36) +
    central(8, "#eaefff", "#785da8")
  );
}
function daisy(id) {
  switch (id) {
    case "gold":
      return (
        wheel(18, "twist", "#ffd844", "#ef8427", "#b86a26", 0.63) +
        at(
          0,
          0,
          wheel(12, "ray", "#ffe99a", "#ffb736", "#d88824", 0.82, 9),
          "scale(.67)",
        ) +
        central(14)
      );
    case "daisy":
      return (
        wheel(13, "spoon", "#fffef1", "#ffbfc4", "#ba7882", 0.91) + central(18)
      );
    case "sunflower":
      return (
        wheel(16, "ray", "#ffc63b", "#ef782e", "#bd602b", 0.9) +
        at(
          0,
          0,
          wheel(13, "ray", "#ffdc43", "#ffac32", "#cf6e32", 0.94, 11),
          "scale(.83)",
        ) +
        central(22, "#a25332", "#773829") +
        spin(12, dot(0, -17, 1.8, "#e89954")) +
        spin(8, dot(0, -10, 1.85, "#e89954"), 22)
      );
    case "cosmos":
      return (
        wheel(8, "split", "#ffb5d9", "#f45a95", "#aa3f72", 0.83, 17) +
        central(12)
      );
    case "cornflower":
      return (
        wheel(11, "lace", "#66bdf2", "#4475e4", "#4153ad", 0.73) +
        at(
          0,
          0,
          wheel(10, "ray", "#96aaff", "#6754db", "#2d4992", 0.88, 7),
          "scale(.62)",
        ) +
        central(11, "#7658b3", "#392982")
      );
    case "pansy":
      return (
        at(
          0,
          -12,
          rotate(-30, oval(0, -10, 22, 24, "#6644a6", "#4d3579", 3)) +
            rotate(30, oval(0, -10, 22, 24, "#6644a6", "#4d3579", 3)),
        ) +
        [-1, 1]
          .map((i) => oval(i * 25, 0, 21, 20, "#b699f3", "#643d8f", 3))
          .join("") +
        line(
          "M-7-2C-50 22-26 46 0 38C26 46 50 22 7-2Z",
          "#ffdb45",
          "#8d4c8f",
          3,
        ) +
        spin(5, fill("M-6 0Q-12-24 0-26Q12-24 6 0", "#583381"), 36) +
        dot(0, 0, 8, cream)
      );
    case "primrose":
      return (
        wheel(4, "heart", "#fff492", "#ffd03d", "#b77b2c", 1.32, 45) +
        spin(8, ink("M0-8V-25", "#f29539", 2) + dot(0, -25, 3, "#e58227")) +
        central(10)
      );
    case "buttercup":
      return (
        wheel(5, "broad", "#ffcf35", "#ffab27", "#cf702b", 0.84) +
        central(16, "#e4b12a", "#9d7824")
      );
    case "flax":
      return (
        wheel(5, "twist", "#82c8ff", "#658dea", "#3e67b1", 1.8) +
        central(10, cream, "#335794")
      );
    case "violet":
      return (
        wheel(5, "spoon", "#9173eb", "#5736be", "#58378a", 1.97, 38) +
        spin(5, ink("M0-7V-18", "#ede4fc", 3), 38) +
        central(8)
      );
    case "pink":
      return (
        wheel(5, "lace", "#ff919a", "#d93467", "#9d324e", 1.51, 31) +
        central(11, cream, "#d34d6c")
      );
    case "poppy":
      return (
        wheel(4, "broad", "#ff7351", "#de4026", "#bd3b35", 1.02, 40) +
        spin(12, dot(0, -16, 3, "#512f52")) +
        central(12, "#846276", "#482e54")
      );
    case "zinnia":
      return (
        wheel(12, "split", "#ff9b56", "#ec4b36", "#ba4431", 0.61) +
        at(
          0,
          0,
          wheel(10, "spoon", "#f66853", "#cc2946", "#ac3338", 1.1, 19),
          "scale(.71)",
        ) +
        spin(8, at(0, -13, mini("#fff39d", "#ba7028"), "scale(.46)")) +
        dot(0, 0, 9, "#9a3631")
      );
    case "mossrose":
      return (
        wheel(6, "heart", "#fa698b", "#df2760", "#ae3653", 0.97) +
        at(
          0,
          0,
          wheel(5, "heart", "#ffa4aa", "#ff6562", "#c64255", 1.1, 32),
          "scale(.77)",
        ) +
        central(13)
      );
  }
}
function exotic(id) {
  switch (id) {
    case "bird":
      return (
        stem("M-14 47L-9 11") +
        line("M-38-25Q-4-16 3 13Q-25 5-38-25Z", "#ffb83d", "#b45731", 2.5) +
        line(
          "M-18 10L-18-47Q3-16-4 7Q-1-26 25-39L8 15Z",
          "#ff8b29",
          "#bc4722",
          2.6,
        ) +
        line("M-6 10Q7-12 40-19L16 10Z", "#7151e1", "#473480", 3) +
        line("M-43-8Q-20 13 47 0Q-17 49-43-8Z", "#60b98d", "#326c5c", 3) +
        ink("M-38-3Q-9 14 34 4", "#ff7742", 4)
      );
    case "cactus":
      return (
        oval(-24, -3, 13, 21, "#8cc468", "#3c7653", 3) +
        oval(22, 3, 17, 26, "#7ebd52", "#38744d", 3) +
        oval(0, 6, 27, 35, "#85c454", "#3e794e", 3) +
        ink("M0-26Q-23 0 0 40Q23 0 0-26M0-25V40", "#41844b", 3) +
        repeat(3, (i) =>
          repeat(3, (j) =>
            at((i - 1) * 15, j * 13 - 8, ink("M-3-4L0 0L3-4", cream, 1.9)),
          ),
        ) +
        at(1, -29, mini("#ff6496", "#aa345f", pollen, 7), "scale(1.34)") +
        at(24, -19, mini("#ffba87", "#a9593e"), "scale(.81)")
      );
    case "freesia":
      return (
        stem("M-18 43Q-21-27 39-26") +
        [
          [-25, 22, 1],
          [-8, -3, 1.6],
          [9, -26, 1.2],
          [31, -31, 0.77],
        ]
          .map(([x, y, s]) =>
            at(
              x,
              y,
              mini("#ffd669", "#c27733", "#ff853b", 6),
              `rotate(-15) scale(${s})`,
            ),
          )
          .join("")
      );
    case "iris":
      return (
        spin(
          3,
          line(
            "M0 6C-37-6-32-43 0-43C32-43 37-6 0 6Z",
            "#ae88f0",
            "#4a3f9f",
            2.6,
          ) + fill("M0-4Q-23-21-4-39Q-13-12 3-3", "#efceff"),
        ) +
        spin(
          3,
          line(
            "M0-1C-39-29-4-58 0-40C14-57 30-27 0-1",
            "#6651d4",
            "#4c348c",
            2.5,
          ) +
            line("M0-2Q-13-30 0-30Q13-27 0-2", cream, "#6253cc", 2) +
            ink("M0-2V-22", pollen, 4),
          60,
        ) +
        dot(0, 0, 7, "#953ba7")
      );
    case "cyclamen":
      return (
        stem("M-2 48Q4-3 1 10M-15 43L-23 18M20 41L24 15") +
        [-1, 1, 0]
          .map((i) =>
            at(
              23 * i,
              i ? 16 : 6,
              [-23, 15, 37]
                .map((a) =>
                  rotate(
                    a,
                    line(
                      "M0 7Q-21-12-2-46Q19-14 0 7",
                      "#ff89ab",
                      "#a63a69",
                      2.2,
                    ) + fill("M-2 6L-8-14L5-25L7-4", "#d73b8b"),
                  ),
                )
                .join(""),
              `rotate(${i * 11}) scale(${i ? 0.7 : 1.09})`,
            ),
          )
          .join("")
      );
    case "lily":
      return (
        wheel(6, "twist", "#fff5e1", "#ff9d97", "#be6f7a", 1.15) +
        spin(
          6,
          ink("M0-3L-3-23", "#9aa13e", 2) + oval(-4, -23, 5, 2.8, "#923f30"),
          8,
        ) +
        central(7)
      );
    case "clematis":
      return (
        wheel(8, "ray", "#ca97ee", "#9f5ad9", "#653798", 1.25) +
        spin(
          14,
          ink("M0-4V-21", "#fff2d5", 2.2) + dot(0, -20, 2.4, "#933f75"),
          11,
        ) +
        central(10)
      );
    case "hibiscus":
      return (
        wheel(5, "broad", "#ff7368", "#dc234b", "#b4353c", 0.8, 14) +
        dot(0, 0, 13, "#b52652") +
        rotate(
          47,
          ink("M0 0L0-36", "#953144", 7) +
            ink("M0 0L0-36", "#ffca41", 3) +
            repeat(8, (i) =>
              dot(i % 2 ? 5 : -5, -20 - 2.8 * i, 3.3, pollen, "#ae602e", 1),
            ),
        )
      );
    case "dahlia":
      return (
        wheel(13, "ray", "#eb7059", "#bf3248", "#98354b", 1.02) +
        at(
          0,
          0,
          wheel(12, "ray", "#ffad63", "#fa4c4d", "#b83b3a", 0.98, 11),
          "scale(.77)",
        ) +
        at(
          0,
          0,
          wheel(10, "ray", "#ffcd5b", "#ff822d", "#bb4739", 1.06),
          "scale(.54)",
        ) +
        central(11)
      );
    case "protea":
      return (
        wheel(12, "ray", "#ff8e9e", "#e03a72", "#a93556", 1.2) +
        spin(18, oval(0, -19, 4.6, 12, "#fff5ce", "#d78577", 1.6)) +
        central(21, "#f2aa87", "#b04859") +
        spin(10, dot(0, -15, 2.4, cream))
      );
    case "peony":
      return (
        wheel(7, "heart", "#f77f9b", "#de3965", "#ad385c", 0.96) +
        at(
          0,
          0,
          wheel(6, "broad", "#ffb6ce", "#f7648b", "#ca405f", 0.77, 27),
          "scale(.79)",
        ) +
        at(0, 0, rose("#ffe2cf", "#ff9c98", "#d44568"), "scale(.55)")
      );
    case "camellia":
      return (
        wheel(7, "broad", "#ff453f", "#bd2434", "#982334", 0.68) +
        at(
          0,
          0,
          wheel(6, "broad", "#ff7765", "#d02432", "#ad2635", 0.72, 22),
          "scale(.71)",
        ) +
        spin(10, oval(0, -10, 2.5, 6, cream)) +
        central(9)
      );
  }
}
function draw(id) {
  switch (id) {
    case "lotus":
    case "waterlily":
      return lotus(id === "waterlily");
    case "tulip":
      return tulip();
    case "rose":
      return rose("#ff97ae", "#ef416c", "#aa2448");
    case "dandelion":
      return dandelion();
    case "hyacinth":
      return hyacinth();
    case "bells":
      return bells();
    case "lavender":
    case "lupine":
    case "snapdragon":
      return spikes(id);
    case "hearts":
    case "fuchsia":
      return pendants(id);
    case "wisteria":
      return wisteria();
    case "orchid":
      return orchid();
    case "calla":
    case "daffodil":
    case "glory":
    case "balloon":
      return trumpet(id);
    case "clover":
      return cluster(
        ["#df629c", "#f998ba", "#f4a6c7"],
        "#974664",
        [
          [0, -24, 1],
          [-17, -15, 1],
          [18, -14, 1.1],
          [0, 0, 1.25],
          [-18, 10, 1],
          [17, 11, 1],
          [1, 21, 1],
        ],
        (c, d) => mini(c, d, "#ffe7be", 7),
      );
    case "forget":
      return cluster(["#78bffa", "#92d8ff", "#7596e9"], "#405ca1", [
        [-15, -22, 1],
        [16, -24, 1.33, 31],
        [-26, 5, 1.16],
        [1, 0, 1.35],
        [30, 6, 1],
        [-9, 26, 1.33],
        [18, 25, 0.9],
      ]);
    case "plumbago":
      return cluster(
        ["#95c2fe", "#83a5fa", "#bcdfff"],
        "#4c68af",
        [
          [0, -24, 1.4],
          [-24, -5, 1.35, 13],
          [24, -5, 1.3],
          [-16, 20, 1.5],
          [16, 19, 1.45],
          [0, 0, 1.36],
        ],
        (c, d) => mini(c, d, cream),
      );
    case "hydrangea":
      return cluster(
        ["#a49af7", "#e4aff8", "#7daff8", "#bcafff"],
        "#5e5bab",
        [
          [-16, -27, 1.18],
          [6, -31, 1.1],
          [23, -22, 1.18],
          [-32, -11, 1.12],
          [-10, -9, 1.1],
          [10, -10, 1.16],
          [33, 1, 1.08],
          [-30, 10, 1.2],
          [-15, 26, 1.23],
          [10, 29, 1.14],
          [26, 18, 1.33],
          [-9, 9, 1.18],
          [10, 8, 1.25],
        ],
        (c, d) => mini(c, d, cream, 4),
      );
    default:
      return daisy(id) || exotic(id);
  }
}

const cache = new Map();
export function blossom(id) {
  if (!cache.has(id)) cache.set(id, numberHead(id) ?? wishHead(id) ?? draw(id));
  return cache.get(id);
}
export function goldenPuff() {
  return (
    spin(28, line("M0 0L-3-43L0-47L3-43Z", "#ffdc3f", "#e2a023", 1.2)) +
    spin(18, ink("M0-12V-34", "#fff189", 3), 9) +
    central(14)
  );
}
