import { path, at, dot, glint, milk, ink, gold } from "./marks.js";

const fold = "#50264f";
export const seam = (d, c = milk, w = 2.5) => path(d, "none", c, w);
export const shade = (d) => `<g opacity=".18">${path(d, fold, "none")}</g>`;
export const stitched = (d) =>
  `<g stroke-dasharray="2 4">${seam(d, milk, 1.65)}</g>`;

// A small matching cut stone reads more clearly than repeating the entire
// embroidered face on every tiny surface. The facets mark the five subjects.
const stones = [
  "M0-12L4-7L11-7L9 0L12 5L5 7L0 12L-5 7L-12 5L-9 0L-11-7L-4-7Z",
  "M0-13L4-4L13 0L4 4L0 13L-4 4L-13 0L-4-4Z",
  "M0 11C-23-2-10-17 0-7C10-17 23-2 0 11Z",
  "M0 10Q-8 15-7 6Q-16 5-9-2Q-14-11-4-8Q0-16 4-8Q14-11 9-2Q16 5 7 6Q8 15 0 10Z",
  "M-12-6L0-12L12-6L10 6L0 12L-10 6Z",
  "M-11 10Q-15-8 11-11Q14 10-11 10Z",
  "M0-13Q-21 8 0 12Q21 8 0-13Z",
  "M-12-9L0-4L12-9L9 0L12 9L0 4L-12 9L-9 0Z",
];
export function gem(t, x, y, k = 1) {
  const facet = [
    glint(0, 0, 6),
    path("M-4-2L0-6L4-2L0 5Z", milk, "none"),
    dot(-2, -1, 3.1, milk) + dot(3, 2, 1.4, gold),
    seam("M-5 1L-1 4L4-3", milk, 2.5),
    dot(0, 0, 4, gold, ink) + glint(-2, -1, 3),
  ][t.detail];
  return at(x, y, k, path(stones[t.family], t.base, ink, 1.6) + facet);
}
