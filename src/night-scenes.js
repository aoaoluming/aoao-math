// Decorations stay behind the play surface. No loose countable stars,
// fruit, shells or gifts in the scenery: those belong to the child's hands.
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x, y, art, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
const shape = (d, c) => `<path d="${d}" fill="${c}"/>`;
const line = (d, c, w = 3) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const box = (x, y, w, h, r, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const arc = (x, y, w, h, c) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const mirror = (s) =>
  s + '<g transform="translate(1000 0) scale(-1 1)">' + s + "</g>";
// The last train scene (station) shares a sky with the playable viaduct.
const railSky = [
  "#182046",
  "#425179",
  "#e698a3",
  "#67578d",
  "#4a467d",
  "#313262",
  "#201e42",
];
const tones = [
  ["#20255c", "#5751a3", "#e896ad", "#615b99", "#315485", "#165965", "#102e50"],
  ["#202458", "#805394", "#ffb476", "#90578a", "#524776", "#343466", "#20294e"],
  ["#252e69", "#6372be", "#ffa89e", "#735a9c", "#424885", "#477da8", "#1c4a71"],
  ["#162a51", "#1d766f", "#94d3b5", "#397e88", "#30597a", "#296763", "#153743"],
  ["#26356b", "#3865a0", "#8bcbd8", "#4178a5", "#365987", "#3d9095", "#1e4567"],
  ["#161e53", "#393378", "#737bca", "#534c90", "#473d81", "#383876", "#232653"],
  ["#112c55", "#316195", "#78c4bb", "#2f6894", "#29517e", "#185566", "#193d5e"],
  ["#362753", "#924c82", "#fbae76", "#a76186", "#764575", "#564269", "#26325a"],
  railSky,
  railSky,
];
function gradient(name, colors) {
  return `<linearGradient id="night-${name}" x1="0" x2="0" y1="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
}
const pine = shape(
  "M0 0V-120L-28-61H-17L-39-31H-21L-48 0H48L23-31H40L18-61H29L0-120Z",
  "#172f4b",
);
const cloud = shape(
  "M0 0Q5-20 39-16Q62-50 91-24Q136-65 171-12Q209-19 226 0Z",
  "#fff3d42e",
);
const cottage =
  shape("M-40 0V-58L0-88L39-57V0Z", "#4f4576") +
  shape("M-52-52L0-100L52-52H34L0-79L-28-52Z", "#332d5c") +
  box(11, -88, 14, 28, 1, "#37335d") +
  box(-11, -27, 22, 27, 9, "#332a53") +
  box(-30, -47, 12, 15, 3, "#ffbd79") +
  box(16, -47, 12, 15, 3, "#ffe099") +
  line("M-30-40H-19M16-40H28", "#a76e70", 2);
const reed = (color) =>
  shape(
    "M0 0Q-65-60-58-133Q-20-102 9-22Q2-112 35-169Q52-130 21-39Q43-78 85-85Q55-15 0 0",
    color,
  );
const mist = shape(
  "M0 205Q152 150 334 209T653 203T1000 165V265H0Z",
  "#fff7e613",
);
const ripples = many(20, (i) =>
  line(
    `M${23 + ((i * 173) % 945)} ${304 + ((i * 41) % 142)}q23 4 44 0t22 0`,
    "#b7f5ec52",
    3,
  ),
);
function village(y) {
  return (
    '<g opacity=".76">' +
    many(9, (i) =>
      at(
        35 + i * 121,
        y + (i % 4) * 8,
        cottage,
        [0.56, 0.78, 0.46, 0.63][i % 4],
      ),
    ) +
    "</g>"
  );
}
function hills(c) {
  return (
    shape(
      "M0 282Q89 278 203 224T407 262Q519 302 698 234T1000 249V480H0Z",
      c[3],
    ) +
    shape(
      "M0 249Q137 236 310 309Q472 351 605 278Q783 207 1000 316V480H0Z",
      c[4],
    ) +
    shape("M0 362Q198 295 390 362T795 357T1000 331V480H0Z", c[5])
  );
}
function ocean(k, c) {
  const beacon = at(
    k === 4 ? 830 : 130,
    287,
    shape("M-24 0L-13-87H14L28 0Z", "#ffe4bf") +
      shape("M-18-53L17-66L20-46L-22-32Z", "#dc7182") +
      box(-18, -106, 36, 25, 5, "#313b73") +
      box(-11, -104, 22, 16, 4, "#ffe4a0") +
      shape("M-25-106Q0-145 25-106Z", "#a45673") +
      box(-24, -86, 48, 7, 2, "#2a416c") +
      shape("M10-103L201-145L247-81L10-91Z", "#fff6bd36"),
    k === 4 ? 0.63 : 0.86,
  );
  return (
    beacon +
    shape("M0 288Q90 280 176 282T416 287T711 284T1000 288V480H0Z", c[5]) +
    shape("M0 348Q175 284 386 351T778 336T1000 318V480H0Z", "#2e7495") +
    ripples +
    (k === 4
      ? shape("M0 368Q226 309 530 403Q766 471 1000 365V480H0Z", "#eab582") +
        line("M0 368Q226 309 530 403Q766 471 1000 365", "#e5fff7", 9) +
        line("M90 397Q253 351 490 425T946 416", "#c77f62", 5) +
        mirror(at(36, 471, reed(c[6]), 0.59))
      : many(3, (i) =>
          at(
            195 + 219 * i,
            170 + i * 19,
            line("M-17 0Q-6-9 0 2Q8-12 19-5", "#ffede88c", 4),
            1.2 - i * 0.21,
          ),
        ) +
        line(
          "M693 246Q792 262 842 221C877 184 860 165 833 173C793 190 848 225 933 182",
          "#dfecf86b",
          5,
        ))
  );
}
function grove(c) {
  return (
    mirror(
      shape("M0 0H80Q86 107 43 189L66 450L125 480H0Z", c[6]) +
        line(
          "M14 420Q6 230 25 96M30 315Q48 279 128 215M64 247L73 190",
          c[6],
          17,
        ) +
        line("M34 355Q13 235 45 88", "#567c856e", 6) +
        many(5, (i) => arc(17 + i * 35, 159 + (i % 3) * 14, 51, 34, c[5])),
    ) +
    many(15, (i) =>
      at(86 + i * 69, 347 + (i % 4) * 6, pine, 0.44 + (i % 4) * 0.075),
    )
  );
}
function meadow(c) {
  return (
    shape("M0 388Q134 420 266 402T570 390T1000 391V480H0Z", c[5]) +
    shape("M0 437Q234 391 534 451T1000 407V480H0Z", c[6]) +
    mirror(
      at(37, 479, reed(c[6]), 0.95) + at(92, 480, reed("#389a8180"), 0.44),
    ) +
    many(9, (i) =>
      at(
        126 + i * 93,
        455 + Math.sin(i * 9) * 10,
        line("M-7-15L0 0L5-22M12 0L19-12", "#69d1a867", 4),
      ),
    )
  );
}
function rail(k, c) {
  const train = k === 8,
    y = train ? 353 : 389;
  return (
    village(290) +
    shape("M0 316Q220 257 427 311T793 294T1000 323V480H0Z", c[5]) +
    box(0, y - 10, 1000, 144, 0, c[6]) +
    many(10, (i) => box(100 * i + 13, y + 37, 72, 115, 35, c[4])) +
    many(29, (i) => box(i * 37 - 4, y, 15, 36, 3, "#896584")) +
    line(`M0 ${y}H1000M0 ${y + 30}H1000`, "#cf9c82", 7) +
    (train
      ? mirror(
          shape("M0 368V187H61Q115 211 127 280V370Z", "#302956") +
            shape("M0 370V224Q87 225 87 305V370Z", "#181a3f") +
            line("M0 218Q96 217 96 302V370", "#72608b", 11),
        )
      : box(0, y - 19, 1000, 69, 10, "#3b325e") +
        many(12, (i) => box(i * 91, y + 18, 56, 6, 2, "#fff2c599")))
  );
}
function landscape(k, c) {
  switch (k) {
    case 1:
    case 8:
      return rail(k, c);
    case 2:
    case 4:
      return ocean(k, c);
    case 3:
      return (
        grove(c) +
        meadow(c) +
        box(58, 394, 887, 60, 30, "#654e62") +
        line(
          "M86 407Q367 398 924 408M152 434Q270 412 395 435T804 431",
          "#916570",
          5,
        )
      );
    case 5:
      return (
        shape(
          "M0 190Q133 335 330 227T595 198T1000 255L1000 155Q820 209 642 144T289 174Q138 247 0 167Z",
          "#69e8d151",
        ) +
        line("M0 175Q130 265 325 185T581 162T1000 183", "#a8ffe96b", 6) +
        many(13, (i) =>
          arc(i * 89, 485 - (i % 4) * 8, 82, 55 + (i % 3) * 7, "#615992"),
        ) +
        many(12, (i) => arc(i * 93, 499 + (i % 4) * 6, 72, 51, "#9288bc"))
      );
    case 6:
      return (
        shape("M0 297Q500 322 1000 297V480H0Z", c[6]) +
        ripples +
        mirror(at(32, 472, reed("#328677"), 0.8))
      );
    case 9:
      return village(342) + meadow(c);
    case 7:
      return (
        village(296) +
        meadow(c) +
        box(279, 376, 717, 70, 20, "#9d5960") +
        box(279, 376, 717, 15, 7, "#f0b976") +
        many(6, (i) => line(`M${307 + 109 * i} 403v38`, "#663d53", 5))
      );
    default:
      return (
        at(103, 331, cottage, 0.84) +
        at(908, 325, cottage, 0.57) +
        many(5, (i) => at(743 + i * 28, 336, pine, 0.5 + i * 0.076)) +
        meadow(c)
      );
  }
}
function build(k) {
  const c = tones[k];
  const id = "glass" + k;
  return (
    `<g data-night-place="${k}" pointer-events="none"><defs><clipPath id="night-edge-${k}">` +
    box(4, 4, 992, 472, 46, "#fff") +
    `</clipPath>${gradient(id, c.slice(0, 3))}</defs><g clip-path="url(#night-edge-${k})">` +
    box(0, 0, 1000, 480, 0, `url(#night-${id})`) +
    arc(717, 218, 112, 112, "#fff5b50d") +
    arc(717, 218, 84, 84, "#fff5ce11") +
    arc(717, 218, 57, 57, "#ffeebc6b") +
    at(105, 208, cloud, 0.9) +
    at(673, 183, cloud, 1.2) +
    mist +
    hills(c) +
    landscape(k, c) +
    box(1, 1, 998, 478, 44, k === 5 ? "#21174d35" : "#17144042") +
    "</g></g>"
  );
}
// One landscape per activity. Only one board is mounted at a time.
const scenes = tones.map((_, k) => build(k));
export const nightScene = (k) => scenes[k] ?? scenes[0];
export const nightColors = (k) => tones[k];
