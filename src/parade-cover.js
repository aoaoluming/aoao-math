import { paradeKind } from "./course.js";
import { checkpointCover } from "./checkpoint-symbols.js";
import {
  at,
  balloon,
  bird,
  box,
  circle,
  glint,
  hat,
  oval,
  path,
  roundBomb,
  wolfHead,
  wolfSuit,
} from "./parade-cast.js";

function badge(kind) {
  const wolf = (n, head = false) =>
    (head ? wolfHead() : wolfSuit(kind, n)) + hat(kind, n);
  if (kind === "march")
    return (
      box(2, 7, 205, 136, 24, "#accc74", "#738750", 4) +
      [0, 1, 2]
        .map((i) =>
          at(
            0,
            34 + 42 * i,
            box(10, -20, 188, 38, 14, i === 1 ? "#99bc60" : "#d9e688") +
              path("M19-1H50l-12-8M50-1L38 7", "none", "#fffae3", 5) +
              at([151, 111, 163][i], 11, wolf(i, true), 0.57),
          ),
        )
        .join("") +
      at(43, 72, roundBomb(), 0.78)
    );
  if (kind === "fort")
    return (
      box(14, 12, 181, 126, 25, "#ffe9b7") +
      at(
        139,
        98,
        box(-54, -61, 106, 99, 9, "#cd844d", "#884b47", 5) +
          path("M-65-54L-32-90H35L64-54Z", "#cf695a", "#794954", 5) +
          box(-39, -40, 81, 77, 18, "#805052") +
          at(0, 10, wolf(0, true), 0.89) +
          box(-62, 19, 120, 20, 5, "#ffca73", "#aa6249", 4),
      ) +
      at(43, 85, bird(), 0.92, -20) +
      glint(71, 36)
    );
  if (kind === "fleet")
    return (
      box(4, 10, 202, 132, 22, "#85d9dc", "#5ba4b0", 4) +
      path("M141 90V15M143 19H190L173 35L188 42H143", "#e96959", "#79435c", 5) +
      at(97, 90, wolf(0, true), 0.95) +
      path("M25 82Q104 100 182 81L160 125H53Z", "#c47652", "#75485b", 5) +
      [71, 104, 136]
        .map((x) => circle(x, 106, 8, "#504663", "#ffe697", 4))
        .join("") +
      path(
        "M12 127Q25 138 50 126Q67 142 92 128Q104 144 130 127Q162 138 195 125",
        "none",
        "#f3ffff",
        7,
      )
    );
  return (
    box(4, 6, 202, 138, 22, "#899ad5", "#65518b", 4) +
    at(108, 101, at(0, -12, balloon(), 0.71) + wolf(0), 0.87) +
    glint(164, 40, 1.5) +
    glint(40, 73) +
    oval(43, 125, 41, 11, "#fffae7") +
    circle(47, 116, 16, "#fffae7")
  );
}

export function paradeCover(id, saved) {
  if (saved && (!saved.parade || saved.slingOnly)) return checkpointCover(id);
  const kind = saved?.parade?.kind || paradeKind(id);
  return `<svg viewBox="0 0 210 150" data-parade-cover="${kind}" aria-hidden="true">${badge(kind)}</svg>`;
}
