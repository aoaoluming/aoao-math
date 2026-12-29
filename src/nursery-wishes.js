// The same picture is used on a packet, the album and the mature plant.
// Drawings live only in the on-demand nursery bundle. No shared SVG IDs.
import { dot, oval, group as at, line } from "./moon-art.js";
import { ripe } from "./seed-catalog.js";

const edge = "#493b62",
  white = "#fffce3";
const fill = (d, c) => line(d, c, "none", 0);
const pen = (d, c, w = 2.5) => line(d, "none", c, w);
const part = (name, art, i = 0) =>
  `<g class="wish-${name}" style="--order:${i}">${art}</g>`;
const star = (x, y, s = 1) =>
  at(
    x,
    y,
    line(
      "M0-11Q1-2 9 0Q2 1 0 11Q-1 2-9 0Q-3-2 0-11",
      "#fff394",
      "#cc782e",
      1.45,
    ) + dot(0, -1, 1.8, "#fff"),
    `scale(${s})`,
  );
const branch = (d, w = 5) => pen(d, "#245943", w + 2.6) + pen(d, "#88c94f", w);
function leaf(x, y, angle, s = 1, c = "#7ecf58") {
  return at(
    x,
    y,
    line("M0 0Q-25 0-33-22Q-7-28 0 0", c, "#29654a", 2.4) +
      fill("M0 0Q-19-1-30-20Q-15-13 0 0", "#439556") +
      pen("M-3-3L-22-16", "#cded78", 2.2),
    `rotate(${angle}) scale(${s})`,
  );
}
const cloud = (x, y, s = 1) =>
  at(
    x,
    y,
    line(
      "M-14 10Q-25 9-23 0Q-22-8-15-7C-15-20 6-22 8-11Q19-14 19-4Q29 5 17 10Z",
      "#fffdef",
      "#527bb0",
      2.5,
    ) +
      fill(
        "M-21 0Q-14 8-6 1Q-1 9 9 3Q15 9 21 2Q20 9 13 9H-12Q-20 9-21 0",
        "#bdeaff",
      ),
    `scale(${s})`,
  );
const rainbowColors = [
  "#ff5377",
  "#ff9a39",
  "#ffdf3e",
  "#70d969",
  "#45c7ee",
  "#5881ee",
  "#b482ec",
];
function rainbow() {
  const arc = (r) => `M${-r} 15A${r} ${r} 0 0 1 ${r} 15`;
  const band = (r, c, w) =>
    `<path d="${arc(r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return (
    band(34, edge, 38) +
    rainbowColors.map((c, i) => band(49 - i * 5, c, 5.45)).join("") +
    part("shine", pen(arc(47), white, 1.6)) +
    at(0, 15, part("traveler", star(0, -42, 0.92))) +
    cloud(-36, 16, 0.84) +
    cloud(36, 16, 0.84) +
    star(-34, -32, 0.56) +
    star(36, -27, 0.76)
  );
}
function moon() {
  const crescent =
    line(
      "M5-42C-26-46-50-20-42 9C-33 46 16 53 37 12C4 27-24-17 5-42Z",
      "#ffe470",
      "#654070",
      3.4,
    ) +
    fill("M-41 3Q-34 27-10 29Q9 33 31 18C6 52-34 42-41 3", "#f6aa39") +
    pen("M-32-11Q-28-24-16-29", white, 4) +
    pen("M-33 0Q-29 6-25 0M-21 11Q-17 16-13 10", edge, 2.5) +
    oval(-30, 9, 5, 2.8, "#ff9893");
  return (
    part("moon", crescent) +
    [
      [16, -24, 1.08],
      [40, -5, 0.74],
      [35, -39, 0.54],
    ]
      .map(([x, y, s], i) => at(x, y, part("star", star(0, 0, s), i)))
      .join("")
  );
}
function skyFlower(p) {
  const night = p.seed === "moon",
    full = ripe(p);
  const center = night ? -50 : -56;
  const y = full ? center + (night ? 34 : 26) : p.water === 2 ? -38 : -20;
  const stalk =
    branch(`M0 6Q-6 -9 0 ${y}`) +
    leaf(-2, 5, -13, 1.08, night ? "#69b8aa" : "#77c95d") +
    at(2, 3, leaf(0, 0, 7, 0.98, night ? "#6fd8c1" : "#a4d962"), "scale(-1 1)");
  const petal = (angle, c) =>
    at(
      0,
      0,
      line("M0 2Q-18-8 0-28Q15-7 0 2", c, night ? "#51367a" : "#a83665", 2.1),
      `rotate(${angle})`,
    );
  const cup = at(
    0,
    full ? y : y + 10,
    petal(-68, night ? "#7f65d4" : "#ff749a") +
      petal(68, night ? "#7f65d4" : "#ff749a") +
      petal(-30, night ? "#b889ed" : "#ffacd4") +
      petal(30, night ? "#b889ed" : "#ffacd4") +
      petal(0, night ? "#edc3ff" : "#ffdf82") +
      dot(0, -2, 5, "#ffca57", "#a95b3c", 1.6),
    full ? "scale(1.08 .76)" : "scale(.74 .65)",
  );
  if (full) {
    const bloom = at(
      0,
      center,
      part("unfold", night ? moon() : rainbow()),
      night ? "scale(.94)" : "scale(1.03)",
    );
    if (!night) return stalk + cup + bloom;
    const cradle =
      line(
        "M-36-29Q-12-26-3-16L3-22L8-16Q20-26 34-28Q24-5 1-5Q-23-6-36-29",
        "#9978d8",
        "#503478",
        2.5,
      ) +
      line(
        "M-15-22Q-4-20 0-13Q8-21 16-20Q13-8 0-5Q-12-9-15-22",
        "#ecc1fa",
        "#654070",
        2.2,
      ) +
      star(0, -10, 0.55);
    return stalk + bloom + cradle;
  }
  if (p.water === 1)
    return (
      stalk +
      leaf(0, y, 17, 0.55) +
      at(0, y, leaf(0, 0, 23, 0.51), "scale(-1 1)") +
      (night ? star(-5, y - 18, 0.65) : cloud(0, y - 16, 0.57))
    );
  const bud =
    oval(0, -4, 18, 22, night ? "#7861bd" : "#ffe3a9", edge, 2.6) +
    (night
      ? star(0, -9)
      : rainbowColors
          .map((c, i) => pen(`M${-12 + 4 * i} 4v-16`, c, 3.5))
          .join(""));
  return stalk + at(0, y, bud) + cup;
}

function banana(green = false) {
  const skin = green ? "#a7d74b" : "#ffe04f",
    shade = green ? "#68ae45" : "#f9a729";
  const single =
    line("M-9-32Q-22-2-46 5L-47 12C-23 19 3 4 5-29Z", skin, "#8d551e", 2.7) +
    fill("M1-18Q-4 7-42 12Q-15 18-1-5Z", shade) +
    pen("M-13-13Q-18-4-28 2", white, 2.5) +
    pen("M-48 6L-46 11", "#65442a", 5);
  const bananas = [9, -17, -45, -76]
    .map((angle, i) =>
      at(
        1,
        -29,
        at(0, 32, part("banana", single, i)),
        `rotate(${angle}) scale(${1 - i * 0.025})`,
      ),
    )
    .join("");
  return (
    bananas +
    line(
      "M-10-45L4-47L7-36L17-27Q8-19-11-25L-4-34Z",
      "#9abb45",
      "#685433",
      2.7,
    ) +
    pen("M-8-46L3-47", "#70462e", 4)
  );
}
function bananaLeaf(x, y, side, scale = 1) {
  return at(
    x,
    y,
    line(
      "M0 0C-21-33-50-28-60 11Q-52 2-39 1L-38-7L-34 0Q-20-7 0 0Z",
      "#72c654",
      "#256244",
      2.35,
    ) +
      fill("M-4-3Q-41-21-56 7Q-31-6-4-3", "#38915b") +
      pen("M-5-4Q-34-19-51 1", "#c9e969", 2.5),
    `scale(${side * scale} ${scale})`,
  );
}
function bananaPlant(p) {
  const size = [0, 0.53, 0.74, 0.92, 1][p.water];
  const top = -72 * size;
  return (
    line(`M-12 4Q-9 -11-5 ${top}H5Q6-14 11 4Z`, "#94bb48", "#48723f", 2.8) +
    bananaLeaf(0, top, 1, size) +
    bananaLeaf(1, top, -1, size) +
    (p.water === 1
      ? ""
      : bananaLeaf(1, top + 13, -1, 0.78 * size) +
        bananaLeaf(-3, top + 15, 1, 0.7 * size)) +
    (p.water === 2
      ? at(-8, top + 15, budPink(), "scale(.83)")
      : p.water >= 3
        ? at(
            -1,
            top + 42 * size,
            banana(!ripe(p)),
            ripe(p) ? "scale(.92)" : "scale(.71)",
          )
        : "")
  );
}
function budPink() {
  return (
    line("M0-10Q-21 0 0 21Q21 0 0-10", "#d65583", "#87334e", 2.4) +
    pen("M0 14L4 0", "#ffaab1", 2.1)
  );
}
function apple(small = false) {
  return (
    pen("M0-19Q-5-33 4-46", "#74432b", 5) +
    at(3, -33, leaf(0, 0, -2, 0.83), "scale(-1 1)") +
    line(
      "M-1-24C-30-43-54-11-35 24Q-24 46 0 39Q20 47 35 23C56-17 29-43-1-24Z",
      small ? "#c7d74f" : "#ff5662",
      small ? "#62732e" : "#972b46",
      3.5,
    ) +
    fill(
      "M-33 18Q-9 40 15 20Q30 10 35-13Q45 16 17 35Q5 39 0 36Q-22 44-33 18",
      small ? "#90ba40" : "#d43552",
    ) +
    pen("M-28-1Q-27-13-16-15", "#ffeff0", 5) +
    dot(-27, 8, 2.1, white)
  );
}
function floret(x, y, k = 1) {
  return at(
    x,
    y,
    [0, 72, 144, 216, 288]
      .map((angle) =>
        at(
          0,
          0,
          oval(0, -8, 6.4, 8.4, "#fffaf0", "#ad6955", 1.5),
          `rotate(${angle})`,
        ),
      )
      .join("") + dot(0, 0, 5, "#ffce55", "#ac682e", 1.6),
    `scale(${k})`,
  );
}
function appleTree(p) {
  const full = ripe(p),
    size = [0, 0.54, 0.75, 0.88, 0.98][p.water];
  const branchD = "M0 3Q-1-27 0-60M0-20L-29-45M2-28L28-50";
  const canopy =
    line(
      "M-38-27Q-67-35-47-64Q-40-78-24-76Q-3-105 22-81Q38-84 46-64Q66-50 46-33Q41-16 12-27Q2-21-9-27Q-19-18-38-27Z",
      "#81bd48",
      "#366d40",
      3.4,
    ) +
    fill(
      "M-50-54Q-48-36-26-46Q-11-35-4-44Q18-32 31-44Q48-35 53-53Q57-22 21-28L-9-29Q-53-10-50-54",
      "#509644",
    ) +
    pen("M-39-60Q-35-70-25-69M-11-81L-2-85", "#cadd67", 5);
  const fruit = [
    [-27, -36],
    [4, -62],
    [27, -30],
  ]
    .map(([x, y], i) =>
      p.water === 1
        ? ""
        : p.water === 2
          ? floret(x, y, 0.76)
          : at(
              x,
              y,
              part("apple", apple(!full), i),
              full ? "scale(.56)" : "scale(.38)",
            ),
    )
    .join("");
  return at(
    0,
    2,
    canopy + pen(branchD, "#673e30", 10) + pen(branchD, "#ba7342", 5) + fruit,
    `scale(${size})`,
  );
}

function berryLeaf(angle, dx = 0, dy = 0, s = 1) {
  return at(
    dx,
    dy,
    line(
      "M0 0Q-11 2-24-7L-19-10L-32-17L-25-18L-37-30L-21-28L-22-33L-12-26L-9-31L0-16Q5-7 0 0Z",
      "#78cb52",
      "#2c6b43",
      2.5,
    ) + pen("M0-1L-27-23M-13-12L-12-19M-19-16L-25-15", "#3b9455", 2.3),
    `rotate(${angle}) scale(${s})`,
  );
}
function strawberry() {
  return (
    line(
      "M0-27Q-37-39-40-13Q-42 11-15 39Q0 55 15 39Q42 10 40-13Q37-39 0-27",
      "#ff536d",
      "#912743",
      3.3,
    ) +
    fill(
      "M-35-4Q-24 29 3 28Q30 18 36-10Q37 9 15 36Q1 52-12 39Q-37 12-35-4",
      "#df294e",
    ) +
    [
      [-23, -6],
      [0, 0],
      [21, -8],
      [-13, 14],
      [12, 15],
      [0, 31],
    ]
      .map(([x, y], i) =>
        at(
          x,
          y,
          part(
            "pip",
            oval(0, 1, 3.5, 5, "#c62c4c") + oval(0, 0, 2.8, 4, "#ffed93"),
            i,
          ),
        ),
      )
      .join("") +
    part(
      "cap",
      line(
        "M-6-26Q-22-28-30-43L-7-37L-1-51L7-37L28-43L15-30L33-25Q20-12 7-21Q5-9 0-10L-8-20Q-27-14-32-20Z",
        "#85cf49",
        "#33723b",
        2.6,
      ) + pen("M0-29L-2-40", "#44792f", 3),
    ) +
    pen("M-33-8L-31-14", "#ffe2c6", 4.6)
  );
}
function strawberryPlant(p) {
  return (
    branch("M2 4Q-12-44-7-61M-5-24Q38-70 40-22", 3.8) +
    berryLeaf(-10, -2, -5, 1.17) +
    berryLeaf(99, 2, -6, 1.02) +
    (ripe(p)
      ? at(0, -46, strawberry(), "rotate(-11) scale(.9)") + floret(37, -19, 0.7)
      : at(0, -37, berryLeaf(-8) + berryLeaf(88)) +
        floret(-7, -48, 1.12) +
        floret(31, -30, 0.7))
  );
}
function grapes(stage = 5) {
  const rows = [4, 3, 2, 1];
  const bunch = rows
    .map((n, j) =>
      Array.from({ length: n }, (_, i) => {
        const green = stage <= 3 || (stage === 4 && j >= 2);
        const c = green ? "#a2d955" : (i + j) % 2 ? "#9060df" : "#ac78ef";
        const bead =
          dot(0, 0, 12.7, c, green ? "#588632" : "#4d347f", 2.2) +
          fill(
            "M-10 1Q2 10 11-3Q10 10 1 11Q-8 11-10 1",
            green ? "#73b443" : "#7341bc",
          ) +
          oval(-4, -5, 3.8, 2.7, "#fff9fc");
        return at((i - (n - 1) / 2) * 21, -16 + j * 18, part("grape", bead, j));
      }).join(""),
    )
    .join("");
  return (
    pen("M-1-18Q7-38-13-49M-3-40Q24-56 29-42T18-43", "#3c7344", 4) +
    part("cluster", bunch) +
    at(-3, -25, berryLeaf(-13, 0, 0, 0.89)) +
    leaf(-5, -22, 72, 0.8)
  );
}
function grapevine(p) {
  const n = p.water;
  return (
    branch("M-9 4Q-43-28-16-47Q-8-54 0-61", 4) +
    leaf(-20, -10, -6, 0.7) +
    (n === 1
      ? berryLeaf(-6, -5, -52, 0.72)
      : branch("M-5-58Q4-78 27-72", 3.5) +
        at(26, -68, berryLeaf(-5, 0, 0, 0.78), "scale(-1 1)") +
        (n === 2
          ? floret(7, -46, 0.7) + floret(-10, -54, 0.72) + floret(-12, -37, 0.6)
          : at(
              3,
              n === 3 ? -46 : -44,
              grapes(n),
              `scale(${[0, 0, 0, 0.54, 0.78, 0.93][n]})`,
            )))
  );
}

function bubble(x, y, r, i) {
  // The fixed outer group is also the touch reference when a bubble pops.
  const body =
    dot(0, 0, 29, "#a8f2ffac", "#327899", 2.35) +
    fill("M-25 1Q-9 23 26-6Q23 28-1 27Q-24 25-25 1", "#87dbea96") +
    pen("M-19-13Q-9-28 8-22", "#fffdf8", 5) +
    dot(-20, -4, 3, white) +
    pen("M2 22Q17 20 21 8", "#ffbcdc", 5) +
    dot(22, 1, 2.5, white);
  const mist = Array.from({ length: 7 }, (_, j) =>
    at(
      0,
      0,
      oval(0, -32, 2, 4.2, "#66def6", "#228eb2", 1.1),
      `rotate(${(j * 360) / 7})`,
    ),
  ).join("");
  return at(
    x,
    y,
    `<g data-orb="${i}"><circle r="29" fill="none"/>${part("bubble", body)}${part("mist", mist)}</g>`,
    `scale(${r / 29})`,
  );
}
function bubbles() {
  return bubble(-35, -25, 17, 1) + bubble(32, 9, 19, 2) + bubble(-5, 7, 32, 0);
}

function pinwheel() {
  const blades = ["#fc5f80", "#ffd45e", "#6fdf9c", "#6ecfff"]
    .map((c, i) =>
      at(
        0,
        0,
        line("M0 0L-32-45H11Q32-18 0 0Z", c, edge, 2.6) +
          line("M0 0Q-18-18 11-45L-5-24Q15-8 0 0Z", "#fffde499", edge, 1.8) +
          pen("M-22-40L-14-40", "#fff9e7", 2.4),
        `rotate(${90 * i})`,
      ),
    )
    .join("");
  return (
    part("rotor", blades) +
    dot(0, 0, 10, "#ffac3d", edge, 2.6) +
    dot(-2, -3, 3.7, white)
  );
}

function umbrella() {
  const handle =
    pen("M0-44V30Q0 48-14 43Q-21 40-20 34", edge, 7.6) +
    pen("M0-44V30Q0 48-14 43Q-21 40-20 34", "#ffbd48", 3.3);
  const canopy =
    line(
      "M-51 7Q-45-35 0-38Q45-35 51 7Q39-3 26 9Q14-3 0 9Q-13-3-26 9Q-39-3-51 7Z",
      "#ff778a",
      edge,
      2.9,
    ) +
    line(
      "M-26 9Q-23-26 0-38Q23-26 26 9Q13-3 0 9Q-13-3-26 9Z",
      "#ffcf57",
      edge,
      2.2,
    ) +
    pen("M-40-9Q-35-21-25-24", "#ffe4e3", 3.5) +
    dot(0, -40, 4.5, "#f68c36", edge, 2.1) +
    [-45, -25, 25, 45].map((x) => dot(x, -4, 2.5, "#ffdcd7")).join("");
  const fold =
    line(
      "M0-38Q24-3 14 18L6 14L-3 21L-16 17Q-14-18 0-38Z",
      "#ff7d97",
      edge,
      2.8,
    ) +
    line("M0-37L6 14L-3 21Q-9 0 0-37", "#ffda64", edge, 1.8) +
    line("M-13 2H14L15 9H-15Z", "#7bd9e9", edge, 2) +
    dot(0, -40, 4.5, "#f68c36", edge, 2.1);
  const drops = [-39, 39]
    .map((x, i) =>
      at(
        x,
        10,
        part(
          "drip",
          line("M0 0C-6 9-8 15 0 16Q11 16 0 0Z", "#5dd9f6", "#276887", 1.8) +
            dot(-2, 10, 1.7, white),
          i,
        ),
      ),
    )
    .join("");
  return handle + part("canopy", canopy) + part("fold", fold) + drops;
}
function lantern() {
  const front =
    oval(0, 0, 39, 31, "#f35441", "#913940", 3.1) +
    oval(0, 0, 29, 31, "#ff8c33", "#cb3e34", 2) +
    oval(0, 0, 14, 31, "#ffb443", "#cc4226", 2) +
    part(
      "light",
      oval(0, 0, 36, 29, "#ffed8a9c") + oval(0, 0, 23, 28, "#fff7b980"),
    ) +
    star(0, 1, 1.3) +
    pen("M-30-11L-26-16", "#ffe2bf", 3.6);
  const cap =
    line("M-16-4H16V4H-16Z", "#ffcc55", "#8f432d", 2.5) +
    pen("M-10-1H6", white, 2);
  const tassel =
    dot(0, 3, 4, "#f6ac2a", edge, 1.8) +
    line("M-2 6Q-6 8-6 18L7 17Q6 8 2 6Z", "#f05149", "#982f37", 1.8) +
    pen("M0 9L1 15", "#ffc566", 1.4);
  return at(
    0,
    -51,
    part(
      "swing",
      pen("M0 0V10", "#77364a", 3) +
        at(
          0,
          43,
          front +
            at(0, -31, cap) +
            at(0, 29, cap) +
            at(0, 32, part("tassel", tassel)),
        ),
    ),
  );
}
function boat() {
  return part(
    "boat",
    line("M-31 11L0-32L29 11Z", "#fff9d8", "#254d80", 2.7) +
      line("M0-32L29 11H0Z", "#a8dffa", "#254d80", 2.2) +
      line("M-51-7L0 14L50-7L30 24H-31Z", "#60c6f7", "#25537a", 3) +
      line("M50-7L-31 24H30Z", "#537ed8", "#25537a", 2.7) +
      pen("M-38 3L-31 14L-20 13", "#cffbff", 3.2) +
      line("M0-30V-50L25-42Z", "#f76566", "#913d4b", 2.1),
  );
}
function icecream() {
  const cone =
    line("M-29-1H29L4 49Q0 54-4 49Z", "#efa752", "#8f4832", 2.6) +
    pen("M-20 8L7 34M-8 2L15 23M-17 24L7 2M-8 35L21 6", "#b66731", 2) +
    pen("M-17 8L9 33M-15 23L5 4", "#ffe7a5", 2);
  const swirl =
    line(
      "M-34-11Q-39-23-25-27Q-27-36-13-40Q0-42 2-52Q27-48 25-28Q40-24 34-11Q42 5 24 9Q16 10 13 6Q5 15-6 8Q-13 17-18 6Q-35 13-37 0Q-40-7-34-11Z",
      "var(--scoop,#ffb2d0)",
      "#954454",
      2.8,
    ) +
    fill("M-27-26Q12-23 19-40Q24-35 21-29Q4-17-27-21Z", "#e75b854d") +
    pen("M-31-11Q-1-6 25-19M-18-28Q-1-26 13-35", "#fff4e8", 4) +
    fill(
      "M-36-2Q0 5 33-9Q37 7 22 6L13 3Q8 11-6 5Q-11 12-20 2Q-37 9-36-2",
      "#cd58704d",
    );
  const candies = [
    [-15, -36, "#ff4e59"],
    [17, -29, "#83d254"],
    [-25, -15, "#73d5fc"],
    [3, -23, "#ffd123"],
    [23, -9, "#bb86fd"],
  ]
    .map(([x, y, c], i) =>
      at(
        x,
        y,
        part(
          "candy",
          oval(0, 0, 5.3, 5.3, c, edge, 1.65) + dot(-1.5, -2, 1.8, white),
          i,
        ),
      ),
    )
    .join("");
  return cone + part("scoop", swirl + candies);
}

const wishes = {
  rainbow,
  moon,
  banana,
  apple,
  strawberry,
  grape: grapes,
  bubbles,
  pinwheel,
  umbrella,
  lantern,
  boat,
  icecream,
};
export function wishHead(id) {
  return Object.hasOwn(wishes, id) ? wishes[id]() : null;
}

function toyPlant(p) {
  const k = p.seed,
    n = p.water,
    pond = k === "boat";
  const tall = k === "lantern";
  const size = ripe(p) ? 1 : n === 1 ? 0.46 : n === 2 ? 0.62 : 0.83;
  const stem = tall
    ? branch(
        `M-4 3C${-59 * size} ${-7 * size} ${-57 * size} ${-105 * size} 0 ${-87 * size}`,
        4,
      )
    : pond
      ? ""
      : branch(
          `M0 4Q-6 ${-21 * size} 0 ${(k === "bubbles" ? -16 : -50) * size}`,
        );
  const leaves =
    leaf(-2, 4, -9, size) + at(2, 4, leaf(0, 0, 6, size), "scale(-1 1)");
  const foliage = pond
    ? at(
        1,
        3,
        line(
          "M0-4Q-35-27-51-6Q-38 9 0 2Q36 13 51-6Q23-21 0-4",
          "#80cb63",
          "#407645",
          2.4,
        ) + pen("M-42-5Q-16-6 1 0Q32-7 44-5", "#3c9a66", 2.4),
      )
    : leaves;
  if (ripe(p)) {
    const y = pond ? -33 : tall ? -42 : k === "bubbles" ? -49 : -44;
    const top = at(
      0,
      y,
      part("unfold", wishHead(k)),
      tall ? "scale(.87)" : "scale(.96)",
    );
    const cup =
      k === "bubbles"
        ? line(
            "M-28-23Q-14-26-3-17Q9-26 24-23Q12-16 8-8Q-4-4-10-9Z",
            "#f895c6",
            "#913e80",
            2.1,
          ) + oval(-2, -22, 21, 4.5, "#ffd7df", "#9b4581", 2.3)
        : "";
    const ripples = pond
      ? at(
          0,
          9,
          part(
            "wake",
            pen("M-36-2Q-32 4-12 4M13 4Q32 3 36-2", "#f3ffff", 2.3) +
              pen("M-22 6Q-5 10 21 6", "#bffbff", 1.7),
          ),
        )
      : "";
    return stem + foliage + cup + top + ripples;
  }
  const bud =
    n === 1
      ? floret(0, 0, 0.67)
      : k === "umbrella"
        ? at(0, 0, umbrella(), n === 2 ? "scale(.45)" : "scale(.63)")
        : k === "icecream" && n >= 3
          ? at(0, 0, icecream(), n === 3 ? "scale(.43)" : "scale(.68)")
          : oval(0, 0, 16, 19, "#f69e8d", "#974d42", 2) +
            at(0, -3, wishHead(k), "scale(.29)");
  return (
    stem +
    foliage +
    at(0, tall ? -87 * size + 14 : pond ? -20 : -41 * size, part("bud", bud))
  );
}
export function wishPlant(p) {
  if (!p.water || !Object.hasOwn(wishes, p.seed)) return null;
  switch (p.seed) {
    case "rainbow":
    case "moon":
      return skyFlower(p);
    case "banana":
      return bananaPlant(p);
    case "apple":
      return appleTree(p);
    case "strawberry":
      return strawberryPlant(p);
    case "grape":
      return grapevine(p);
    default:
      return toyPlant(p);
  }
}
