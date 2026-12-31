// Small, self-contained SVG fragments. The same drawings appear several
// times on a page (and in drag ghosts), so no document-wide IDs or filters.
import { group } from "./moon-art.js";

export const repeat = (n, f) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
export const path = (d, c, edge, w = 2.3) =>
  `<path d="${d}" fill="${c}"${edge ? ` stroke="${edge}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ""}/>`;
export const pen = (d, c, w = 2) => path(d, "none", c, w);
export const oval = (x, y, w, h, c, edge, width = 1.8) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"${edge ? ` stroke="${edge}" stroke-width="${width}"` : ""}/>`;
export const dot = (x, y, r, c, edge, w) => oval(x, y, r, r, c, edge, w);
const short = (n) => +n.toFixed(2);
export const at = (x, y, d, s = 1, a = 0, h = s) =>
  group(
    short(x),
    short(y),
    d,
    (a ? `rotate(${short(a)})` : "") +
      (s === 1 && h === 1 ? "" : ` scale(${short(s)} ${short(h)})`),
  );
export const turn = (a, d) => `<g transform="rotate(${short(a)})">${d}</g>`;
export const spin = (n, d, offset = 0) =>
  repeat(n, (i) =>
    turn(offset + (360 * i) / n, typeof d === "function" ? d(i) : d),
  );
export const pair = (d) => d + `<g transform="scale(-1 1)">${d}</g>`;
export const spray = (positions, paint) =>
  positions
    .map(([x, y, s, a, h], i) =>
      at(x, y, typeof paint === "function" ? paint(i) : paint, s, a, h),
    )
    .join("");
export const stem = (d, w = 4.3, edge = "#36634b", c = "#98bf57") =>
  pen(d, edge, w) + pen(d, c, w * 0.47);
export const branch = (d, w = 6) => stem(d, w, "#754136", "#bf7850");
export const light = "#fff9de";
export const gold = "#ffc834";

// A corolla is built from individually curved outlines, not ellipses.
// All petals start at the throat (0,0) and point upward. The first colour
// is the lit face, the second is the fold and the third is the key line.
const outlines = {
  nick: "M0 2C-32-12-36-39-16-46Q-9-49 0-40Q10-51 18-45C36-37 28-12 0 2Z",
  round: "M0 1C-34-13-29-43-7-46C17-51 35-24 0 1Z",
  oval: "M0 2C-23-12-22-43-3-47C20-51 23-16 0 2Z",
  silk: "M0 2C-28-17-37-40-20-42Q-15-51-4-46Q7-52 14-45Q27-45 26-34Q31-13 0 2Z",
  twist: "M0 2C-24-13-24-36-8-45C13-55 31-32 19-21Q13-37 0 2Z",
  lance: "M0 1C-19-8-21-32-3-49C14-41 23-19 0 1Z",
  ribbon: "M0 2C-15-14-19-36-4-49C-8-35 21-28 0 2Z",
  fan: "M0 1Q-23-12-25-35L-20-33Q-23-45-11-42L-9-47L-2-44L6-49L10-43Q22-47 21-36L26-38Q23-13 0 1Z",
  scallop: "M0 1C-18-14-18-30-15-43L-8-42L0-48L6-43L12-45Q20-22 0 1Z",
  ray: "M0 1C-7-7-15-45-1-49C10-48 11-18 0 1Z",
  needle: "M0 1Q-8-14 0-50Q9-22 0 1Z",
};
export function petals(n, shape, colors, width = 1, detail = false, angle = 0) {
  const [base, shade, edge, hi = light] = colors;
  const narrow = ["needle", "ray", "ribbon"].includes(shape);
  const petal =
    path(outlines[shape], base, edge, Math.min(3, 2.15 / Math.sqrt(width))) +
    path(
      narrow
        ? "M0 0Q-6-16-2-37L1-22L4-31Q6-14 0 0Z"
        : "M0 1Q-16-11-14-30Q-11-23-3-19L-2-34Q2-22 4-18L13-28Q14-12 0 1Z",
      shade,
    ) +
    (detail
      ? pen(
          narrow
            ? "M-3-29L-3-38"
            : "M-10-15Q-19-26-16-34M-3-15L-5-25M7-14L16-30",
          hi,
          1.55,
        )
      : "");
  return spin(n, at(0, 0, petal, width, 0, 1), angle);
}
export function anthers(
  n,
  radius,
  color = gold,
  filament = "#fff4aa",
  size = 2.7,
) {
  return spin(n, (i) =>
    at(
      0,
      0,
      pen(`M0-3Q-2-10 0-${radius}`, filament, 1.8) +
        oval(0, -radius, size, size * 0.8, color),
      i % 2 ? 0.83 : 1,
    ),
  );
}
export function eye(
  radius = 10,
  base = gold,
  edge = "#aa5324",
  spots = "#fff4a1",
) {
  return (
    dot(0, 0, radius, base, edge, 2.2) +
    spin(7, dot(0, -radius * 0.63, radius * 0.15, spots), 10) +
    dot(-1, -1, radius * 0.28, spots)
  );
}
export function small(
  n,
  [base, shade, edge, hi = light],
  pollen = gold,
  shape = "M0 0C-12-4-9-16 0-17Q12-16 6-6Z",
) {
  return (
    spin(
      n,
      path(shape, base, edge, 1.7) + path("M0 0L-4-9L1-6L4-11L3-2Z", shade),
      10,
    ) +
    dot(0, 0, 4.3, pollen, edge, 1.4) +
    dot(-1.2, -1.1, 1.8, hi)
  );
}
export function tip(c, edge = "#9e354e", leaf = "#6da94a") {
  return (
    path("M0 4C-15 2-11-16 1-17C12-15 14 3 0 4", c, edge, 2) +
    pen("M-6-6Q-6-10-2-12", light, 2.3) +
    path("M0 7Q-10 4-11-4L-4 0L0-6L4 0L10-4Q9 5 0 7Z", leaf, "#3a6a45", 1.6)
  );
}
export function pinna(c = "#72bd58", shine = "#d4e679", edge = "#326949") {
  return (
    path("M0 1C-18-10-8-27-2-32C7-26 17-9 0 1Z", c, edge, 2) +
    pen("M0 0Q-3-18-2-23", shine, 2)
  );
}
export function bell(colors, detail = false) {
  const [face, shade, edge, hi = light] = colors;
  return (
    path(
      "M-5-21C-17-12-9 1-25 12Q-18 23-8 17Q0 26 10 17Q22 20 24 11C10 5 18-13 4-21Z",
      face,
      edge,
      2.2,
    ) +
    path("M-4-17Q-5-1-17 11L-8 8L-3 16L4 9L15 12Q2-3 2-18Z", shade) +
    pen("M-9-10Q-9-2-13 3", hi, 2.9) +
    (detail ? pen("M0 4V-8M6 4L3-10", hi, 1.5) : "") +
    oval(0, -19, 7, 4, "#77b54d", "#346247", 1.5)
  );
}
