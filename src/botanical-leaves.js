// Leaves start at the petiole. Their paint stays in the greenhouse chunk.
// A lighter half, a darker half and a single strong midrib must still read
// when the plant is only a few dozen pixels high.
import {
  at,
  dot,
  oval,
  pair,
  path,
  pen,
  repeat,
  spray,
  stem,
  turn,
} from "./botanical-brush.js";

// Lit face, folded side, contour, rib and reflected light.
const paints = {
  spring: ["#96d853", "#58ad4a", "#327244", "#e2f690", "#c1ee64"],
  lime: ["#abd84a", "#6cb039", "#4e762e", "#eff18b", "#d6ee66"],
  grass: ["#6cc756", "#32955a", "#25643b", "#cef278", "#9be454"],
  jade: ["#47b97e", "#288668", "#205d4b", "#bde577", "#84dc95"],
  forest: ["#409860", "#217457", "#205943", "#c1dc6b", "#87c561"],
  ocean: ["#65c59f", "#389989", "#22625c", "#cdf09d", "#92e2ad"],
  sage: ["#8fc4a2", "#569988", "#325f59", "#e0edbb", "#c1e0b3"],
  dusk: ["#69ad86", "#3b8276", "#254e59", "#d6e598", "#9bcca3"],
  ruby: ["#7cbc54", "#40904b", "#326142", "#ffc59e", "#bfdf6e"],
  wine: ["#82ba58", "#4e8343", "#52482f", "#ef9c95", "#c5df75"],
};

// Leaf blade in the y=-44 to 0 range. Even on the same plant a new leaf
// and an older leaf may turn their light and dark sides towards each other.
const margins = {
  oval: "M0 0C-21-9-17-30 0-44C18-31 19-11 0 0Z",
  gloss: "M0 0C-22-9-15-34 0-44Q21-22 10-9L0 0Z",
  long: "M0 0C-14-14-10-28 0-46Q18-16 0 0Z",
  narrow: "M0 0C-9-15-5-34 1-47C10-28 6-12 0 0Z",
  spoon: "M0 0Q-1-8-9-15C-32-54 27-54 11-19Q3-10 0 0Z",
  oblong: "M0 0C-19-15-13-44-1-44C11-44 19-17 0 0Z",
  serrate:
    "M0 0Q-9-3-13-13L-10-13L-16-21L-13-21L-15-29L-11-28L-10-35L-7-34L0-45L7-35L10-36L11-28L15-30L14-22L17-23L11-15L14-16Q11-6 0 0Z",
  toothed:
    "M0 0Q-11-7-11-16L-9-15L-13-24L-10-22L-11-31L-7-30L-7-36L-4-35L0-46L6-35L8-36L9-29L12-31L11-22L14-23L10-13L12-14Q10-5 0 0Z",
  cordate: "M0-3C-14 8-26-9-18-23Q-15-30-7-34L0-44L6-35C30-23 21 8 0-3Z",
  sunflower:
    "M0-2C-10 5-16-2-17-8L-14-8L-21-16L-17-15L-19-26L-15-24L-9-33L-8-31L0-45L8-32L10-33L15-23L19-25L17-15L21-17L15-8L18-8Q12 6 0-2Z",
  arrow: "M0-8Q-13 1-21-1Q-23-16-7-31L-1-48C8-27 26-16 22-2Q10-1 0-8Z",
  ivy: "M0-3Q-19 5-23-12L-16-11L-25-23L-10-20Q-3-39 0-45Q5-41 11-20L22-24L15-11L22-13Q18 1 0-3Z",
  maple:
    "M0 0Q-16-1-20-9L-14-10L-24-22L-9-20L-11-31L-7-29L0-45L7-30L12-32L10-20L24-23L16-11L22-10Q16-1 0 0Z",
  pumpkin:
    "M0-4Q-16 4-21-5L-18-6L-26-15L-21-16L-25-26L-14-23L-11-35L-6-32L0-42L9-31L12-34L17-23L26-25L21-14L27-14L18-5L23-4Q12 2 0-4Z",
  ruffle:
    "M0-3C-13 4-20-6-15-13C-25-16-21-27-14-27Q-18-39-7-36Q0-47 7-36Q18-39 15-27Q26-22 16-13Q22 4 0-3Z",
  fleshy:
    "M0 0Q-13-4-12-13Q-20-18-13-25Q-18-32-9-36Q-6-46 5-43Q15-42 13-31Q22-23 14-17Q17-6 0 0Z",
  lobed:
    "M0 0L-13-6L-8-11Q-25-16-19-24L-9-21L-13-32L-7-30L0-42L8-29L14-32L9-20Q22-27 19-16L9-10L15-8Z",
  tooth:
    "M0 0Q-8-5-13-4L-6-11L-16-9Q-15-14-7-20L-16-19L-6-27L-13-28Q-5-32-1-45Q5-40 7-30L13-33L6-22L16-24L7-14L13-16L6-7L11-7Z",
  claw: "M0 0L-10-10L-7-14L-15-25L-9-23L-14-37L-5-32L0-42L5-32L14-37L9-24L14-27L9-13L12-11Z",
};
const palm = new Set([
  "cordate",
  "sunflower",
  "arrow",
  "ivy",
  "maple",
  "pumpkin",
  "ruffle",
]);
const fine = new Set(["long", "narrow", "toothed"]);
const waxy = new Set(["oval", "oblong", "gloss", "fleshy", "claw", "spoon"]);

function blade(kind, colors, detail) {
  const [base, shade, edge, rib, shine] = colors;
  const cord = palm.has(kind),
    slim = fine.has(kind),
    foot = kind === "arrow" ? -8 : cord ? -3 : 0;
  const fold = cord
    ? "M0-4C-1-16 5-25 0-39Q5-29 8-19L15-20Q9-11 17-10Q9-4 0-4Z"
    : slim
      ? "M0 0Q-1-23 1-40Q10-15 0 0Z"
      : kind === "spoon"
        ? "M0-1Q3-13 0-41C15-39 14-24 6-14Z"
        : "M0 0Q3-18 0-38C6-29 4-23 10-20Q7-17 8-11Z";
  const midrib = cord
    ? `M0 3V${foot}Q1-23 0-34M0-9L-13-20M0-9L13-20`
    : "M0 2Q2-14 0-35";
  const veins = cord
    ? "M-1-16L-8-27M1-16L8-27M-1-8L-12-10M2-8L12-10"
    : slim
      ? "M0-14L-5-24M1-18L5-28"
      : "M0-13Q-7-17-9-22M1-13L9-22M0-22L-6-29M1-22L6-29";
  return (
    path(margins[kind], base, edge, 2.1) +
    path(fold, shade) +
    (detail || ["serrate", "toothed", "sunflower", "lobed"].includes(kind)
      ? pen(veins, shine, 1.45)
      : "") +
    pen(midrib, rib, kind === "claw" ? 3 : 1.92) +
    (waxy.has(kind) ? pen("M-8-20Q-10-28-6-32", shine, 2.4) : "")
  );
}

// Curved, folded leaves for bulbs and sheathing, parallel-veined plants.
// The tip and rolled lip have different outlines even at thumbnail size.
const ribbons = {
  tulip: [
    "M2 3C-26 6-43-13-43-34Q-46-50-54-51Q-27-54-16-25C-13-11-2-12 2 3Z",
    "M-48-48Q-32-43-28-24Q-20-5 1 2C-35 1-30-27-48-48Z",
    "M0 1Q-24-5-32-25Q-36-41-48-48",
    "M-33-13Q-43-23-41-36M-29-36Q-22-27-21-18",
  ],
  hyacinth: [
    "M1 3Q-13 1-22-23Q-30-45-38-47Q-39-56-29-53Q-17-51-12-32Q-10-15 1 3Z",
    "M1 1Q-14-12-19-28Q-23-46-36-49Q-18-54-14-30Z",
    "M0 1Q-16-15-19-30Q-25-47-34-48",
    "M-15-24Q-15-41-24-46",
  ],
  sword: [
    "M3 3C-14 1-20-26-42-58Q-16-45-7-13Z",
    "M1 2Q-19-22-37-53Q-17-35 1 2Z",
    "M0 1Q-16-24-36-51",
    "M-6-5Q-16-16-20-25",
  ],
  strap: [
    "M1 2C-10-2-24-48-32-55Q-34-60-26-59Q-18-55-13-36L1-3Z",
    "M0 0Q-14-35-29-56Q-19-52-15-36Z",
    "M-1-1Q-17-38-28-55",
    "M-21-38L-26-48",
  ],
  clivia: [
    "M2 2C-21 4-20-40-51-38Q-56-42-50-47C-14-54-12-14 2 2Z",
    "M1 2Q-13-7-21-25Q-32-46-51-40C-25-59-13-13 1 2Z",
    "M0 1C-18-14-18-48-49-43",
    "M-26-39Q-37-48-45-45",
  ],
  bells: [
    "M0 2C-20-4-44-21-41-56Q-12-51-9-22Z",
    "M-41-54C-35-37-18-29-1 0Q-16-46-41-54Z",
    "M0 1Q-22-24-39-52M-6-7Q-28-18-35-41",
    "M-31-48Q-14-36-12-23M-38-39Q-33-21-23-16",
  ],
  orchid: [
    "M0 0Q-24 12-49-8C-65-27-34-35-16-19Q-5-11 0 0Z",
    "M0 0C-19 7-51-4-52-18Q-26-13 0 0Z",
    "M0 0Q-23-9-49-16",
    "M-45-22Q-34-26-23-19",
  ],
  bird: [
    "M2 2Q-1-6-15-11C-39-8-49-34-49-59Q-39-62-29-56L-31-48L-26-54Q-9-48-11-21L-13-15Z",
    "M-14-13C-35-13-43-37-47-57Q-28-30-14-13Z",
    "M1 0L-14-14L-45-55M-28-32L-42-39M-23-26L-24-41",
    "M-34-41L-44-47M-27-31L-31-43M-20-22L-31-26",
  ],
  reed: [
    "M1 1Q-7 4-16-19Q-29-44-42-42Q-18-52-7-18Z",
    "M-2-1Q-15-36-36-42Q-20-41-14-26Z",
    "M-1 0Q-17-39-35-42",
    "M-15-25L-19-31",
  ],
};

function ribbon(kind, colors, detail) {
  const [base, shade, edge, rib, shine] = colors;
  const [outer, fold, mid, side] = ribbons[kind];
  return (
    path(outer, base, edge, 2.25) +
    path(fold, shade) +
    pen(mid, rib, 1.8) +
    (detail || kind === "orchid" || kind === "tulip"
      ? pen(side, shine, 2.15)
      : "")
  );
}

function fan(kind, colors, detail) {
  const b = ribbon(kind, colors, detail);
  // x scale is signed so the far side faces into the cup.
  const stands = {
    tulip: [
      [-1, 3, 0.9, -8, 1.04],
      [0, 1, -0.94, 3, 0.86],
      [0, 5, 0.77, -21, 0.8],
    ],
    hyacinth: [
      [-1, 3, 0.68, 13, 1.18],
      [1, 2, -0.66, -12, 1.25],
      [0, 4, 1.06, -7, 1],
      [0, 5, -1.07, 12, 0.96],
      [-1, 6, 0.86, -25, 0.78],
    ],
    sword: [
      [-1, 2, 0.5, 12, 1.24],
      [0, 2, -0.68, -7, 1.1],
      [0, 3, 0.8, -12, 1.07],
      [0, 4, -1, 7, 0.91],
      [0, 6, 0.83, -26, 0.79],
    ],
    clivia: [
      [-1, 3, 0.78, 14, 1.15],
      [0, 2, -0.81, -8, 1.25],
      [0, 3, 0.97, -2, 0.97],
      [0, 5, -0.95, 8, 0.94],
      [0, 6, 0.83, -12, 0.7],
    ],
    bells: [
      [0, 4, 0.9, 3, 1.07],
      [0, 6, -1, 7, 0.97],
    ],
    orchid: [
      [-1, 0, 0.85, 27, 1.21],
      [0, 0, -0.9, -26, 1.17],
      [0, 3, 1, 1, 0.95],
      [0, 4, -0.95, 4, 0.92],
    ],
    bird: [
      [-2, 3, 0.78, 1, 1.1],
      [0, 2, -0.91, 1, 1.04],
      [0, 4, 0.9, -15, 0.72],
      [1, 6, -0.83, 15, 0.72],
    ],
    strap: [
      [0, 2, 0.55, 5, 1.2],
      [0, 3, -0.94, -6, 1.09],
      [0, 4, 0.98, -12, 1],
      [0, 4, -1, 19, 0.92],
      [0, 6, 0.82, -24, 0.8],
    ],
    reed: [
      [0, 4, 0.84, 21, 1.05],
      [0, 2, -0.8, -11, 1.17],
      [0, 4, 1, -1, 0.97],
      [0, 3, -1, 7, 1],
      [0, 5, 0.92, -15, 0.88],
      [0, 6, -1.03, 18, 0.82],
    ],
  };
  return spray(stands[kind], b);
}

function leaflet(kind, colors, detail) {
  const [base, shade, edge, rib, shine] = colors;
  if (kind === "clover")
    return (
      path("M0 0C-22-14-12-23 0-20C12-24 22-12 0 0Z", base, edge, 1.8) +
      path("M0 0L0-19Q21-18 0 0Z", shade) +
      pen("M0-1V-13", shine, 1.3) +
      pen("M-7-9L0-13L7-9", "#eef1ac", 2.1)
    );
  if (kind === "lace")
    return (
      path(
        "M0 0Q-4-5-10-6Q-17-10-12-13L-7-11C-8-16-16-17-11-21Q-8-24-4-15Q-5-29 0-30Q6-28 3-15Q10-25 12-20Q14-17 6-11C16-16 16-9 10-6Q5-5 0 0Z",
        base,
        edge,
        1.8,
      ) +
      path("M0-1L1-21L3-10L10-17L6-8Z", shade) +
      pen("M0 0L0-20M0-5L-7-14M0-5L8-13", rib, 1.45)
    );
  if (kind === "peony")
    return (
      path(
        "M0 0Q-12-6-14-24Q-8-21-5-17L-1-31Q5-27 6-17L14-23Q11-4 0 0Z",
        base,
        edge,
        1.8,
      ) +
      path("M0-1L0-26L4-13L10-17Q6-6 0-1Z", shade) +
      pen("M0-1V-23M0-6L-9-16M0-6L9-16", rib, 1.45)
    );
  if (kind === "parsley")
    return (
      path(
        "M0 0C-14-2-19-14-12-13Q-17-22-7-19C-6-29 2-27 3-22Q11-26 10-17Q17-16 14-11Q10-2 0 0Z",
        base,
        edge,
        1.8,
      ) +
      path("M0-1L3-17L6-9L11-14Q9-6 0-1Z", shade) +
      pen("M0-1L0-19M0-6L-8-13M0-6L9-15", rib, 1.45)
    );
  if (kind === "fan")
    return (
      path("M0 0C-10-13-5-23 0-27C5-20 9-11 0 0Z", base, edge, 1.75) +
      pen("M0 0L0-18", rib, 1.5)
    );
  if (kind === "teeth")
    return (
      path(
        "M0 0Q-6-2-8-7L-6-7L-10-13L-7-12L-9-18L-6-17L0-25L6-18L9-19L8-13L11-15L7-8L9-8Q7-3 0 0Z",
        base,
        edge,
        1.75,
      ) +
      path("M0-1L0-22L5-16L7-12L4-6Z", shade) +
      pen("M0 0L0-19M0-9L-5-14M0-9L5-14", rib, 1.35)
    );
  return at(0, 0, blade(kind, colors, detail), 0.61, 0);
}

function compound(kind, c, detail) {
  const [base, shade, edge, rib] = c;
  const stalk = (d) => stem(d, 3.5, edge, rib);
  if (
    [
      "clover",
      "palm",
      "lobule",
      "ternary",
      "clematis",
      "peony",
      "parsley",
      "peonyherb",
    ].includes(kind)
  ) {
    const palm = kind === "palm",
      lobed = kind === "lobule",
      clover = kind === "clover";
    const piece = leaflet(
      palm
        ? "fan"
        : clover
          ? "clover"
          : lobed
            ? "lace"
            : kind === "ternary"
              ? "teeth"
              : kind === "peonyherb"
                ? "long"
                : kind === "clematis"
                  ? "oval"
                  : kind,
      c,
      detail,
    );
    const center =
      stalk("M0 19Q-5 11 0 0") +
      (palm
        ? spray(
            [
              [-1, 0, 0.82, -132],
              [-1, 0, 0.89, -94],
              [0, 0, 1, -54],
              [0, 0, 1, -18],
              [0, 0, 1, 18],
              [0, 0, 0.98, 54],
              [0, 0, 0.91, 94],
              [0, 0, 0.76, 132],
            ],
            piece,
          )
        : spray(
            clover
              ? [
                  [0, 0, 1, -100],
                  [0, 0, 1, 104],
                  [0, 0, 1.08, 0],
                ]
              : [
                  [0, 0, 0.81, -71],
                  [0, 0, 0.81, 65],
                  [0, 0, 1, -3],
                ],
            piece,
          )) +
      dot(0, 0, 1.8, rib);
    return at(0, -19, center, 1.04);
  }
  if (
    kind === "needle" ||
    kind === "feather" ||
    kind === "comb" ||
    kind === "succulent"
  ) {
    const succulent = kind === "succulent",
      thread = kind === "feather" || kind === "comb";
    const tooth = thread
      ? pen("M0 0L-15-11", edge, 4.1) +
        pen("M0 0L-15-11", base, 2.15) +
        (kind === "feather"
          ? pen("M-7-5L-9-13M-10-8L-16-7", edge, 2.55) +
            pen("M-7-5L-9-13M-10-8L-16-7", rib, 1.35)
          : "")
      : succulent
        ? at(
            0,
            0,
            oval(0, -9, 4.5, 10, base, edge, 1.75) +
              pen("M-1-15L-2-9", rib, 1.8),
            1,
            -56,
          )
        : path("M0 0Q-16-2-12-18Q-6-19 0 0Z", base, edge, 1.45) +
          pen("M-2-2L-10-14", rib, 1.2);
    return (
      stem(
        "M0 0L0-42",
        3.4,
        succulent ? "#a74133" : edge,
        succulent ? "#ef9877" : rib,
      ) +
      repeat(thread ? 6 : 4, (i) =>
        at(
          0,
          -6 - i * (thread ? 6 : 8),
          pair(tooth),
          1 - i * 0.076,
          i % 2 ? 5 : -6,
        ),
      ) +
      at(0, -37, tooth, 0.62, 48)
    );
  }
  const toothed = kind === "rose" || kind === "dahlia" || kind === "trumpet";
  const n =
    kind === "rose" || kind === "dahlia" || kind === "pea"
      ? 2
      : kind === "silk"
        ? 5
        : 3;
  const piece = leaflet(
    toothed ? "teeth" : kind === "silk" ? "long" : "oval",
    c,
    detail,
  );
  const s = kind === "silk" ? 0.47 : toothed ? 0.72 : 0.69;
  if (!["rose", "dahlia", "trumpet", "silk", "pea", "pinnate"].includes(kind))
    throw new Error("Unknown compound leaf: " + kind);
  return (
    stalk("M0 2Q-1-18 0-34") +
    repeat(n, (i) =>
      at(
        0,
        -8 - (i * 25) / n,
        pair(at(0, 0, piece, s, -65 + i * 3)),
        1 - i * 0.075,
      ),
    ) +
    at(0, -32, piece, s * 1.1)
  );
}

function coin(kind, c, detail) {
  const [base, shade, edge, rib, shine] = c;
  const palm = kind === "coin";
  const f = palm
    ? path(
        "M-23 0C-26-17-9-23 1-21C20-23 29-7 22 7C17 19-4 23-18 13Q-26 7-23 0Z",
        base,
        edge,
        2,
      )
    : at(0, 20, blade("ruffle", c, false), 1.1);
  return (
    stem("M0 19L0 0", 3.8, edge, rib) +
    f +
    path("M0 2Q12-11 19-11Q28 9 6 16Z", shade) +
    (palm
      ? spinVeins(8, rib)
      : pen("M-17-2Q0-21 15-2", kind === "geranium" ? "#834a40" : edge, 3)) +
    dot(0, 0, 2.7, shine)
  );
  function spinVeins(n, color) {
    return repeat(n, (i) =>
      turn(
        (i * 360) / n,
        pen("M0 0V-15", color, 1.75) +
          (detail ? pen("M0-10L-4-14M0-10L4-14", color, 1.22) : ""),
      ),
    );
  }
}
function silverHeart(c) {
  const [base, shade, edge] = c;
  return (
    path(
      "M0-5C-10 6-27-3-22-20Q-19-31-9-35L0-44L9-34C28-24 26-1 13 1Q6 3 0-5Z",
      base,
      edge,
      2.2,
    ) +
    path(
      "M0-5Q-13-9-16-18L-11-17L-14-26L-5-23L0-34L6-24L12-25L10-18L17-19Q13-8 0-5Z",
      "#add9b6",
    ) +
    path("M0-6L-11-14L-4-13L-6-19L0-15L5-19L4-13L10-14Z", shade) +
    pen("M0 2V-34M0-12L-15-20M0-12L14-21", "#dfefb2", 1.6)
  );
}

// Set the leaf size and angle relative to the stem, never to another pot.
// A sparse fan leaves a gap for trailing flowers. Young plants open the
// same kind of leaf before they have their first bud.
const arrangements = {
  alternate: [
    [-2, -12, 0.83, -42, 1.36],
    [-1, -6, 0.8, 48, 1.43],
    [0, 4, 0.98, -75, 1.19],
    [1, 4, 0.78, 76, 0.94],
  ],
  upright: [
    [-1, 2, 0.92, -18, 1.48],
    [0, 3, 0.97, 24, 1.36],
    [-1, 4, 1.1, -53, 1.42],
    [1, 4, 1.14, 59, 1.34],
  ],
  opposite: [
    [-1, -13, 0.84, -56, 1.29],
    [1, -13, 0.87, 58, 1.23],
    [0, 5, 1, -69, 1.2],
    [0, 5, 1.02, 71, 1.19],
  ],
  rosette: [
    [-1, 1, 0.8, -18, 1.13],
    [0, 3, 0.88, 23, 1.19],
    [-2, 3, 0.99, -51, 1.31],
    [0, 3, 1, 52, 1.29],
    [-1, 4, 0.83, -81, 1.07],
    [0, 4, 0.78, 79, 1.04],
  ],
  low: [
    [0, 0, 0.86, 15, 1.09],
    [0, 1, 0.94, -64, 1.16],
    [0, 3, 0.92, 61, 1.21],
  ],
  hanging: [
    [-2, 3, 0.78, -66, 0.87],
    [0, 1, 0.86, 31, 0.93],
    [0, 4, 0.87, 72, 1.06],
  ],
  spray: [
    [-1, -1, 0.93, -59, 1.16],
    [1, -6, 0.85, 63, 1.13],
  ],
  shield: [
    [0, -8, 1.09, -50, 1.12],
    [1, 0, 1.01, 55, 1.15],
  ],
  fineBranch: [
    [0, 0, 0.8, -50, 1.22],
    [0, 4, 0.94, 59, 1.28],
    [0, -1, 0.7, 20, 0.88],
  ],
  trifoliate: [
    [0, 2, 1.03, -60, 1.27],
    [0, -1, 1, 51, 1.24],
  ],
  fine: [
    [-1, 2, 0.84, -23, 1.07],
    [0, 1, 0.86, 26, 1.04],
    [0, 4, 0.98, -66, 1.14],
    [0, 4, 1, 67, 1.1],
  ],
  paired: [
    [-1, -6, 1.09, -63, 1.24],
    [0, 2, 1.05, 66, 1.15],
  ],
  round: [
    [-2, -9, 0.86, -43, 1.03],
    [0, -8, 0.87, 43, 1.07],
    [0, 1, 0.95, -69, 1.24],
    [1, 2, 0.95, 73, 1.17],
  ],
};

export function foliage([kind, tone, posture = "alternate"], progress, detail) {
  const colors = paints[tone];
  const size = 0.4 + progress * 0.6;
  if (ribbons[kind])
    return at(0, 4 * (1 - size), fan(kind, colors, detail), size);
  const leaf =
    kind === "variegated"
      ? silverHeart(colors)
      : kind === "coin" || kind === "geranium"
        ? at(0, -20, coin(kind, colors, detail), 1)
        : margins[kind]
          ? blade(kind, colors, detail)
          : compound(kind, colors, detail);
  let plan = arrangements[posture];
  if (progress < 0.46 && plan.length > 2) plan = plan.slice(-2);
  const red = kind === "geranium" || tone === "ruby";
  const body = plan
    .map(([x, y, w, a, h], i) => {
      const accent =
        detail && kind === "arrow"
          ? spray(
              [
                [-9, -13, 0.92],
                [4, -25, 0.72],
                [9, -18, 0.62],
                [-4, -21, 0.77],
              ],
              oval(0, 0, 1, 2, "#ffffc4"),
            )
          : "";
      const glint =
        detail && kind === "gloss" ? pen("M-7-28L-4-33", "#e1f5bc", 1.65) : "";
      const flip = i % 2 === 1 ? -1 : 1;
      return at(x, y, leaf + accent + glint, w * flip, a, h);
    })
    .join("");
  const twist =
    kind === "pea"
      ? stem("M0 2Q-51-4-42-29Q-39-39-34-34Q-30-30-35-27", 2.6)
      : red
        ? pen("M-1 4L-2-5", "#a34a44", 2.8)
        : "";
  return at(0, 4 * (1 - size), twist + body, size);
}
