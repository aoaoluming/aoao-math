// Actors face left. Limbs, headgear and the soot expression can move separately.
export const at = (x, y, art, z = 1, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})">${art}</g>`;
export const path = (d, fill, stroke = "#4c3e54", w = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const circle = (x, y, r, c, edge = "none", w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
export const oval = (x, y, rx, ry, c, edge = "none", w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
export const box = (x, y, w, h, r, c, edge = "none", sw = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${edge}" stroke-width="${sw}"/>`;
const ink = "#3b3551",
  milk = "#fffae7",
  fur = "#8192a9";
export const glint = (x, y, z = 1) =>
  at(
    x,
    y,
    path("M0-10Q2-1 9 0Q2 2 0 11Q-2 2-10 0Q-2-1 0-10", "#fff4ab", "none"),
    z,
  );
const dotEye = (x, y) =>
  circle(x, y, 4, ink) + circle(x + 1, y - 1, 1.4, "white");

export function rabbit(scarf = "#e88071") {
  return (
    path(
      "M-20-7Q-38-55-23-54Q-13-54-10-20H5Q4-60 18-56Q32-52 16-9",
      milk,
      ink,
    ) +
    path("M-21-39L-16-24M15-42L12-24", "none", "#f7b1a4", 6) +
    oval(0, 22, 21, 25, milk, ink) +
    path("M-20 15Q0 29 22 14L27 33L13 27Q-1 34-20 23Z", scarf, ink) +
    oval(0, 1, 29, 24, milk, ink) +
    dotEye(-9, -1) +
    dotEye(12, -1) +
    oval(-19, 7, 6, 3, "#f7b6aa") +
    oval(21, 7, 5, 3, "#f7b6aa") +
    path("M-2 6L1 8L4 6M1 8Q-3 14-7 10M1 8Q4 14 8 10", "none", "#935968", 2.1)
  );
}
export function hat(kind, n = 0) {
  if (kind === "fleet")
    return (
      path("M-37-46L-47-67L-22-62Q-9-91 11-65L39-69L29-45Z", "#554574", ink) +
      path("M-37-51L28-50", "none", "#f7bc56", 5) +
      circle(-6, -64, 7, milk) +
      path("M-13-57L-2-69", "none", "#f68a5a", 3)
    );
  if (kind === "sky")
    return (
      path("M-37-38Q-38-67-7-69Q17-72 32-45L21-36Z", "#e89060", ink) +
      box(-34, -54, 55, 12, 6, "#856166", ink) +
      circle(-22, -49, 11, "#a9e1eb", ink) +
      circle(4, -49, 12, "#b9eff7", ink) +
      path("M-27-48l6-6M0-47l6-6", "none", milk, 3)
    );
  if (kind === "fort" || n === 2)
    return (
      path(
        "M-32-43L-27-64L11-63L21-43Z",
        n === 2 ? "#548b98" : "#b0739f",
        ink,
      ) +
      path("M-30-51L17-50", "none", "#ffd26b", 6) +
      path("M-42-43H31", "none", ink, 6)
    );
  if (n === 1)
    return (
      path("M-33-42L-36-61Q-2-73 22-59L24-43Z", "#a7bbc0", ink) +
      path("M-42-43H30M20-53L47-63", "none", ink, 6) +
      path("M-24-57L-6-60", "none", "#e2f5e2", 5)
    );
  return (
    path("M-37-46L22-59L30-46L-32-34Z", "#fff0ca", ink) +
    path("M-30-42L22-53M-4-38L3-54", "none", "#bf9678", 2) +
    path("M20-54L43-51L36-44L49-35L20-39Z", "#f1d5b3", ink, 2)
  );
}
export function wolfHead(soot = false) {
  const furColor = soot ? "#4c4857" : fur,
    muzzle = soot ? "#94858a" : "#ffedd4";
  return (
    path(
      "M-36-17L-37-59L-14-41Q-4-45 6-42L31-62L27-23L39-10L28-9L36-1L20-3Q-4 19-32 1Z",
      furColor,
      ink,
    ) +
    path("M-31-49L-29-35L-21-40M14-39L25-50L23-33", "#f7a5a1", "none") +
    path(
      "M-42-17Q-28-24-14-17Q3-8 16-12Q11 9-16 8Q-38 5-42-17",
      muzzle,
      ink,
      2.5,
    ) +
    oval(-29, -24, 8.3, 12, milk, ink, 1.8) +
    oval(-7, -24, 11.5, 13.4, milk, ink, 2) +
    dotEye(soot ? -28 : -32, -23) +
    dotEye(soot ? -7 : -12, -23) +
    path("M-47-14Q-44-21-34-17Q-29-15-36-9Q-43-7-47-14", ink, ink, 2) +
    (soot
      ? oval(-14, -2, 6, 5, ink)
      : path("M-22 0Q-9 5-3-5M-36-38L-27-35M-16-36L-3-40", "none", ink, 2.5) +
        path("M-14 1L-10 7L-8-1", "white", ink, 1.3))
  );
}

export function wolfSuit(kind, h = 0, soot = false) {
  const coat = soot
    ? "#605966"
    : kind === "fleet"
      ? "#cd6760"
      : kind === "sky"
        ? "#e9a147"
        : kind === "fort"
          ? "#789bb2"
          : ["#589587", "#9179ad", "#b07058"][h];
  const f = soot ? "#514c58" : fur;
  const hand = (x, y) =>
    oval(x, y, 10, 7, f, ink, 2.6) +
    path(`M${x - 5} ${y}v4m5-4v5`, "none", ink, 1.8);
  if (soot)
    return (
      oval(0, 28, 31, 20, f, ink) +
      [-1, 1]
        .map(
          (d) =>
            at(
              30 * d,
              35,
              oval(0, 0, 14, 16, f, ink) +
                oval(0, 2, 7, 8, "#968590") +
                circle(-5, -8, 2, milk) +
                circle(2, -9, 2, milk),
              1,
              d * 40,
            ) + hand(d * 18, 33),
        )
        .join("") +
      at(3, 13, wolfHead(true), 1.08, -12) +
      glint(-36, -41, 0.62) +
      glint(37, -38, 0.72)
    );
  const feet = [-1, 1]
    .map(
      (d, i) =>
        `<g data-foot="${i}">${
          path(`M${d * 12 - 7} 25l-2 21h15l-1-22`, f, ink) +
          oval(d * 13 - 5, 44, 14, 7, f, ink)
        }</g>`,
    )
    .join("");
  return (
    path("M15 25Q42 37 43 11L49 15L52 4Q66 38 22 41Z", f, ink) +
    path("M42 16L49 19L52 9L52 24L43 27Z", "#f6e7d6", "none") +
    feet +
    path("M-17-1L-28 30L-13 29L-8 36L0 31L18 35L26 31L19-4Z", coat, ink) +
    path("M-13 4L-9 21L-2 14L0 5Z", "#f2c786", ink, 1.7) +
    path("M7 21L15 19L18 28L10 30Z", "#ffe6ad", ink, 1.8) +
    `<g data-paws>${
      kind === "march"
        ? path(
            "M-16 6L-43 7L-45 16L-12 18M11 10L-19 16L-34 13L-38 22L-21 27L14 20",
            coat,
            ink,
          ) +
          hand(-47, 12) +
          hand(-36, 18)
        : path("M-16 8L-30 24M17 7L31 21", "none", ink, 12) +
          hand(-31, 22) +
          hand(31, 20)
    }</g>` +
    wolfHead(soot)
  );
}
export function bird() {
  return (
    path("M-20-11L-49-20L-41-4L-56 3L-21 14", "#487b8c", ink) +
    path(
      "M0-24Q-26-53-18-55Q-8-58 1-38Q6-61 19-52Q23-47 0-24",
      "#86bf5e",
      ink,
    ) +
    oval(0, 0, 34, 31, "#f6984d", ink, 4) +
    oval(9, 11, 22, 16, milk) +
    path("M-7 0Q-45-6-25 11Q-28 21-9 16Q0 13-7 0", "#dd6952", ink) +
    oval(13, -7, 10, 12, milk, ink) +
    dotEye(17, -7) +
    path("M27-7L48 1L28 9Z", "#ffd153", ink) +
    glint(-14, -16, 0.55)
  );
}
export function roundBomb(kind = "march") {
  if (kind === "fort") return bird();
  return (
    path(
      "M-4-24Q-32-56-12-51Q-1-49 2-34Q8-61 25-51Q33-42 4-24",
      "#74b564",
      "#435e4a",
      3.5,
    ) +
    path("M20-18Q32-34 39-24", "none", ink, 4) +
    circle(0, 0, 32, kind === "fleet" ? "#42bccc" : "#fb9144", ink, 4) +
    path(
      "M-26 6Q-6 33 25 8Q7 41-19 23Z",
      kind === "fleet" ? "#248aa7" : "#d96a38",
      "none",
    ) +
    path("M-17-13l9-5M-28 1l12 3M22 10l-12 4", "none", "#fff1b4", 5) +
    glint(40, -29, 1.3)
  );
}
export function balloon(n = 0) {
  const c = ["#ea6e74", "#e8a43e", "#9073bb"][n];
  return (
    path("M-25-48L-18-23M25-48L17-23", "none", ink, 3) +
    path("M0-38Q-44-45-44-80C-44-130 44-130 44-80Q44-44 0-38Z", c, ink, 3.4) +
    path("M-12-44Q-39-81-17-112Q-2-117 11-114Q-8-90 7-42Z", "#fff2bf", "none") +
    oval(-26, -90, 6, 10, "#ffffffbf") +
    path("M-8-33L0-43L8-33Z", c, ink, 2.5)
  );
}
