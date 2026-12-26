import { line as path, group as at, dot, oval } from "./moon-art.js";

// The same valley viewed from the building table and from the test road.
// Everything here is scenery. Only pieces and the car have touch targets.
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const rect = (x, y, w, h, r, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const flat = (d, c) => path(d, c, "none", 0);
const ink = (d, c, w) => path(d, "none", c, w);
const cloud =
  flat("M-93 0Q-124-33-76-34Q-46-85-4-54Q35-82 62-33Q114-33 99 0Z", "#fffcf2") +
  flat("M-99-14Q-66-3-44-16Q18-6 43-13Q76-6 101-17L99 0H-94Z", "#dcf5f6");
const tree = (j) =>
  rect(-5, -38, 10, 38, 5, "#8b8e71") +
  oval(0, -54, 26, 39, ["#68b796", "#87c982", "#66b098"][j % 3]) +
  oval(-12, -69, 9, 14, "#dbefb459") +
  ink("M0-22V-62M0-42L13-57M0-36L-13-49", "#4b937b", 3);
const house = (j) =>
  rect(-43, -59, 86, 59, 6, "#fff6c7") +
  rect(13, -85, 14, 33, 3, "#c69176") +
  flat("M-55-55L-37-84H32L54-55Z", ["#ef927c", "#76a9c1", "#cf897e"][j % 3]) +
  flat("M-48-55L-21-85L6-55V0H-44Z", "#ffe3ae") +
  rect(-34, -34, 22, 34, 10, "#9cabac") +
  rect(12, -38, 21, 22, 4, "#9ecbcc") +
  ink("M23-38V-17M13-28H31", "#fff7d7", 3);
const mill =
  flat("M-32-2L-20-112H18L36-2Z", "#fff0c8") +
  flat("M-37-88Q-4-163 39-88", "#e8876d") +
  rect(-9, -34, 21, 34, 9, "#75a6af") +
  rect(-3, -64, 10, 12, 3, "#8fabc0") +
  at(
    0,
    -97,
    '<g class="valley-wind">' +
      each(4, (i) =>
        at(
          0,
          0,
          flat("M-4-66H12L15-26H-4Z", "#fef6d9") +
            ink("M-3-68V-6", "#b88372", 5) +
            ink("M-2-40H13M-2-54H13", "#dcbb8f", 3),
          "rotate(" + (i * 90 + 32) + ")",
        ),
      ) +
      dot(0, 0, 11, "#ffca66", "#bb745f") +
      "</g>",
  );
const hotAir =
  ink("M-16 17L-9 41M16 17L8 41", "#9e7460", 3) +
  flat("M-11 27C-64-21-29-49 0-49C37-49 59-15 12 27Z", "#f38e74") +
  flat("M-6 27C-39-22-13-48 0-49Q29-39 5 27Z", "#ffe499") +
  ink("M-31-12Q1 8 31-12", "#fff9d6", 4) +
  rect(-12, 37, 24, 19, 5, "#bc8463");
const peaks =
  flat(
    "M0 354L150 244Q192 218 226 243L369 328L498 262Q547 234 590 266L644 309L863 213Q894 196 930 226L1080 339V545H0Z",
    "#93c5c8",
  ) +
  flat(
    "M105 277L150 244Q192 218 226 243L302 289L210 263L173 280L163 256Z M811 236L863 213Q894 196 930 226L980 264L916 241L887 250L856 232Z",
    "#e9f1df",
  ) +
  flat(
    "M0 342Q95 312 283 336T583 365Q752 322 838 318Q968 294 1080 317V550H0Z",
    "#9fd8af",
  );
const pasture =
  flat(
    "M0 432Q154 388 323 429Q436 449 671 405Q914 344 1080 402V558H0Z",
    "#97d291",
  ) +
  flat("M0 447Q155 451 453 487Q870 524 1080 394V565H0Z", "#79c39a") +
  flat("M0 510Q262 473 577 498T1080 480V540H0Z", "#96d28f") +
  each(26, (i) =>
    at(
      35 + i * 41,
      529 - ((i * 13) % 42),
      ink("M-4-7L0 0L4-8", "#f8f9bda6", 3),
    ),
  );
const round = (s) => '<g class="valley-round">' + s + "</g>";
const scenery =
  peaks +
  at(67, 417, house(1), "scale(.77)") +
  at(176, 421, house(0), "scale(1.14)") +
  at(259, 420, house(2), "scale(.79)") +
  at(788, 402, house(1), "scale(.78)") +
  at(941, 418, round(mill), "scale(1.19)") +
  each(11, (i) =>
    at(
      [7, 108, 122, 220, 309, 358, 687, 734, 853, 1007, 1068][i],
      425 - ((i * 3) % 27),
      tree(i),
      "scale(" + (0.55 + (i % 3) * 0.18) + ")",
    ),
  ) +
  pasture +
  rect(0, 270, 1080, 272, 0, "#fff6d925");
const sunlight = at(
  867,
  97,
  round(
    dot(0, 0, 90, "#fffaef27") +
      dot(0, 0, 72, "#fffac334") +
      dot(0, 0, 52, "#ffe688") +
      dot(-6, -6, 46, "#fff1a0") +
      ink("M-24 0q7-11 15 0M9 0q7-11 15 0M-7 10Q0 19 7 10", "#ce875d", 4) +
      oval(-29, 10, 10, 5, "#fcbd81") +
      oval(29, 10, 10, 5, "#fcbd81"),
  ),
);
export function valley(road = false) {
  const y = road ? 300 : 540;
  const ground = road
    ? rect(0, 300, 1080, 275, 0, "url(#street-stone)") +
      each(24, (i) =>
        rect(45 * i, 300, 45, 14, 2, i % 2 ? "#95b8ba" : "#eff1d6"),
      ) +
      ink("M0 316H1080", "#456c80", 4) +
      each(14, (i) =>
        at(
          35 + ((i * 121) % 1030),
          339 + ((i * 61) % 216),
          ink("M0 0h21m6 0h6", "#afced339", 4),
        ),
      )
    : rect(0, y - 5, 1080, 35, 0, "#438576") +
      rect(0, y, 1080, 28, 0, "#62aa7f") +
      each(18, (i) => oval(i * 60 + 30, 554, 12, 8, "#d3f0ad", "#468a6c"));
  return `<g class="town-valley" pointer-events="none"><defs>
   <linearGradient id="valley-light" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#74caf1"/><stop offset=".67" stop-color="#def2e7"/><stop offset="1" stop-color="#fff5cc"/></linearGradient>
   <linearGradient id="street-stone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#56798d"/><stop offset="1" stop-color="#8299a5"/></linearGradient></defs>
   ${rect(0, -20, 1080, y + 25, 0, "url(#valley-light)")}
   ${at(
     0,
     0,
     at(150, 118, cloud) +
       at(516, 184, cloud, "scale(.63)") +
       sunlight +
       at(996, 170, cloud, "scale(.92)") +
       at(
         345,
         128,
         round('<g class="valley-balloon">' + hotAir + "</g>"),
         "scale(.83)",
       ),
     road ? "scale(1 .63)" : "",
   )}
   <g data-ground>${at(0, y - 540, scenery, road ? "translate(0 181) scale(1 .665)" : "")}${ground}</g>
 </g>`;
}

// The two boards stretch to different aspect ratios. Correct only the
// decorative circles. Coordinates for physics and studs remain unscaled.
export function fitValley(svg) {
  const parts = [...svg.querySelectorAll(".valley-round")];
  function fit() {
    for (const item of parts) {
      const m = item.parentNode.getScreenCTM();
      if (!m || !m.a || !m.d) continue;
      const sx = Math.min(1, Math.abs(m.d / m.a)),
        sy = Math.min(1, Math.abs(m.a / m.d));
      item.setAttribute("transform", `scale(${sx} ${sy})`);
    }
  }
  fit();
  if (!globalThis.ResizeObserver) return () => {};
  const observer = new ResizeObserver(fit);
  observer.observe(svg);
  return () => observer.disconnect();
}
