import { path, at, dot, pair, glint, milk, ink, gold } from "./marks.js";
import { jewelry } from "./jewelry.js";
import { shoes } from "./shoes.js";
import { garment } from "./outfits.js";
import { seam, shade, stitched, gem } from "./notions.js";

export function sleeve({ theme: t, color: c, trim: a, cut }, side) {
  if (cut === 2 || cut === 3) return "";
  const long = cut === 1;
  const puff =
    path("M88 194Q72 188 64 199Q56 210 70 216Q83 219 94 209Z", c) +
    path("M64 210Q77 217 91 205L95 211Q83 224 68 219Z", a) +
    seam("M68 203L71 199");
  const cuff =
    path("M89 194Q57 191 65 221Q80 231 94 217Z", c) +
    path("M65 214Q78 221 92 211L94 218Q78 229 65 221Z", a);
  let shape = long ? cuff : puff;
  if (t.family === 4 && cut === 4) {
    shape =
      path("M89 195L77 190Q70 204 49 214L63 230Q88 224 92 207Z", c) +
      path("M50 214L57 208L74 224L63 230Z", t.colors[2]) +
      seam("M55 213L66 225", gold, 2);
  } else if (cut === 0 && [1, 3, 6].includes(t.family)) {
    shape =
      path("M89 194Q66 188 54 205L62 208L60 216Q80 218 92 205Z", c) +
      path("M61 208Q75 214 87 199Q78 220 60 216Z", a) +
      glint(73, 201, 5);
  } else if (long && [2, 6, 7].includes(t.family)) {
    shape =
      cuff +
      seam("M66 209Q78 215 89 205", milk, 2.4) +
      dot(72, 211, 3, gold, ink);
  }
  return `<g data-pet-sleeve pointer-events="none" stroke-linecap="round" stroke-linejoin="round" transform="${side === "left" ? "" : "translate(256 0) scale(-1 1)"}">${shape}</g>`;
}

// One continuous strip for the flying end and the folded sample on the rack.
// It pivots at the knot (181,201), never at the lower end of the fabric.
function fringe({ theme: t, color: c, trim: a }) {
  const tip = [
    "L11 53L-12 53",
    "L15 52L7 49L0 62L-9 50L-15 52",
    "Q18 48 11 54Q0 62-12 53Q-16 47-12 43",
    "Q19 54 7 53Q1 65-6 54Q-19 57-12 42",
    "L10 54L2 62L-12 54",
    "Q18 52 3 54H-3Q-21 52-12 42",
    "L14 56Q4 49-1 54Q-8 59-15 55L-12 44",
    "L11 60L0 51L-12 59",
  ][t.family];
  const band = [
    seam("M-10 43H10M-10 48H10", a, 3),
    path("M-11 41L0 48L11 41L11 46L0 54L-11 46Z", a, "none") + glint(0, 56, 4),
    seam("M-10 44H10", milk, 6) + pair(dot(6, 51, 3, a, ink)),
    path("M-10 42Q1 54 11 42Q5 54 0 57Q-6 51-10 42Z", milk, "none"),
    seam("M-9 44L0 50L9 44M-9 49L0 56L9 49", a, 2.6),
    dot(0, 56, 7, milk, ink) + dot(-2, 54, 1.8, a),
    seam("M-10 46C-3 50 5 39 10 44M-10 51C-2 55 3 45 10 49", a, 2.8),
    path("M-11 48L11 38V45L-11 55Z", a, "none"),
  ][t.family];
  const texture = [
    seam("M-8 13L8 13M-8 19L8 19", milk, 2.7),
    path("M-8 11L0 16L8 11V18L0 23L-8 18Z", a, "none"),
    pair(dot(6, 12, 3, milk)) + dot(0, 18, 3, milk),
    pair(seam("M6 7Q0 13 6 20", milk, 2.8)),
    seam("M-8 12L8 18M-8 18L8 12", a, 3.4),
  ][t.detail];
  return (
    (t.family === 0
      ? [-9, -3, 3, 9].map((x) => seam(`M${x} 49v10`, ink, 2.5)).join("")
      : "") +
    path("M-8-2Q11-5 12 2Q8 19 12 40" + tip + "Q-9 27-8-2Z", c) +
    shade("M-8 2L9 5L7 11Q-1 10-8 15Z") +
    texture +
    band +
    gem(t, 0, 32, 0.68)
  );
}
function scarfKnot({ theme: t, trim: a }) {
  const knot = [
    "M-11-4Q-6-16 7-9Q15-4 9 7Q1 16-10 6Z",
    "M0-13L13 0L0 13L-13 0Z",
    "M-9-9Q0-12 9-9L11 8Q3 12-10 8Z",
    "M0-8Q9-16 9-6Q18 1 9 4Q8 15 1 9Q-10 15-9 4Q-18 0-9-5Q-10-16 0-8Z",
    "M-10-8L0-11L11-6L10 6L0 11L-10 7Z",
  ][t.detail];
  return path(knot, a) + glint(-2, -2, 5);
}
function scarf(o) {
  const { color: c, trim: a, theme: t } = o;
  return (
    `<g class="scarf-tail"><g transform="translate(181 201) rotate(-47)">${fringe(o)}</g></g>` +
    path("M79 188Q129 202 180 188L188 200Q130 221 75 200Z", c) +
    (t.detail % 2
      ? stitched("M80 198Q130 216 181 197")
      : seam("M83 196Q132 214 180 196", a, 3)) +
    at(181, 201, 1, scarfKnot(o))
  );
}
export function foldedScarf(o) {
  const { color: c, trim: a } = o;
  return `<svg viewBox="0 0 112 106" aria-hidden="true"><g data-wear-item="${o.id}" stroke-linecap="round" stroke-linejoin="round">
    ${
      path("M14 24Q15 4 50 4Q85 4 86 23L78 34Q55 14 20 33Z", c) +
      shade("M15 26Q54 0 84 24L79 36H20Z")
    }
    <g transform="translate(46 30) rotate(13) scale(.92)">${fringe(o)}</g>
    ${
      path("M14 20Q43 35 86 20L83 40Q45 58 15 38Z", c) +
      seam("M18 31Q48 45 81 32", a, 4)
    }
    <g transform="translate(69 32) rotate(-21) scale(1.08)">${fringe(o)}</g>
    ${at(69, 32, 1.35, scarfKnot(o))}</g></svg>`;
}
export function starlightArt(o) {
  return { clothes: garment, jewelry, shoes, scarves: scarf }[o.category](o);
}
