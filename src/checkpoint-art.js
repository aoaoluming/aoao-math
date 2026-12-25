import { storyItem } from "./story-math-art.js";
import {
  directions,
  symbols,
  pipes,
  sizes,
  sides,
} from "./checkpoint-model.js";
import { checkpoints } from "./course.js";
import { wolfArt, wolfPose } from "./wolf-play.js";

const ink = "#5c4661",
  plum = "#8267b3",
  gold = "#ffcc56",
  pink = "#ef7b88",
  teal = "#4cbaac",
  milk = "#fff9e6";
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const at = (x, y, s, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`;
const box = (x, y, w, h, c, s = ink, r = 20) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`;
const dot = (x, y, r, c, s = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="3"/>`;
const line = (d, c = ink, w = 5, fill = "none") =>
  `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const label = (x, y, v, size = 38, c = ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="800">${v}</text>`;
const star = line(
  "M0 -31L10 -11L33 -7L17 8L21 30L0 19L-21 30L-17 8L-33 -7L-10 -11Z",
  "#ad6a32",
  3,
  gold,
);
const heart = line(
  "M0 28Q-48 -6 -25 -24Q-10 -33 0 -15Q10 -33 25 -24Q48 -6 0 28Z",
  "#b05265",
  3,
  pink,
);
const moon = line("M13 -28A31 31 0 1 0 29 13Q-14 22 13 -28", ink, 3, "#b99fe8");
const symbol = (name) => [star, heart, moon][symbols.indexOf(name)];
// A dark outline keeps the small white faces countable against the pale card.
const bunny =
  line(
    "M-20 -8C-39 -56 -15 -63 -6 -13Q0 -15 6 -13C15 -63 39 -56 20 -8C49 11 36 40 0 40S-49 11 -20 -8Z",
    ink,
    4,
    "#fffdf7",
  ) +
  line("M-21 -35L-16 -18M21 -35L16 -18", "#ffadb4", 6) +
  dot(-13, 9, 4.6, ink) +
  dot(13, 9, 4.6, ink) +
  dot(-22, 18, 5, "#ffadb4") +
  dot(22, 18, 5, "#ffadb4") +
  line("M-6 19Q0 26 6 19", ink, 3);
const parcel =
  box(-28, -18, 56, 45, pink, ink, 7) +
  line("M0 -18V25M-27 -6H27", milk, 7) +
  line(
    "M0 -20Q-32 -22 -20 -33Q-8 -39 0 -20Q9 -39 19 -33Q31 -22 0 -20",
    ink,
    3,
    gold,
  );
const arrow = (dir) =>
  `<g transform="rotate(${90 * dir})">${line("M0 31V-29M-24 -7L0 -31L24 -7", ink, 19) + line("M0 31V-29M-24 -7L0 -31L24 -7", teal, 11)}</g>`;
const pipe = (dir) => {
  const path = ["M-44 0H44", "M-44 0H0V44", "M0 -44V44"][dir];
  return line(path, ink, 33) + line(path, teal, 25);
};
const mitten = (i) =>
  line(
    "M-20 25Q-33 9 -34 -3Q-34 -15 -21 -8V-21A21 21 0 0 1 21 -21V10L17 26Z",
    ink,
    4,
    [pink, plum, teal][i],
  ) +
  at(0, -6, symbol(symbols[i]), 0.44) +
  box(-23, 22, 44, 13, milk, ink, 5);
const question = (x, y) =>
  at(x, y, dot(0, 0, 35, "#f7e6c6", "#b89062") + label(0, 16, "?", 47));
const tile =
  box(-29, -29, 58, 58, "#8fcfbc", "#528d84", 8) +
  line("M-16 -16H15", "#c1f4d9", 5);
const gap = dot(0, 0, 29, "#fffaf2", "#c89868");
const mark = (x, y, art, i, z = 1) =>
  `<g data-garden-count="${i}">${at(x, y, art, z)}${box(x - 28, y - 30, 56, 60, "transparent", "none", 5)}</g>`;
const row = (n, y, art, step = 76, cx = 500, z = 1, start = 0) =>
  each(n, (i) =>
    mark(
      cx + (i - (n - 1) / 2) * step,
      y,
      typeof art === "function" ? art(i + start) : art,
      i + start,
      z,
    ),
  );
const flag = line("M0 32V-33H45L22 -13L45 2H0Z", ink, 4, pink);
const smallDots = (n) =>
  each(n, (i) =>
    dot(
      ((i % 5) - (Math.min(5, n - 5 * Math.floor(i / 5)) - 1) / 2) * 18,
      Math.floor(i / 5) * 16,
      6,
      teal,
    ),
  );

// The same arrangement appears in both the sequence and its three replies.
function starsInCell(n) {
  const points =
    n === 1
      ? [[0, 0]]
      : n === 2
        ? [
            [-20, 0],
            [20, 0],
          ]
        : [
            [0, -20],
            [-20, 16],
            [20, 16],
          ];
  return (
    '<g data-star-cell="' +
    n +
    '">' +
    points.map(([x, y]) => at(x, y, star, 0.51)).join("") +
    "</g>"
  );
}
function patternPuzzle(q) {
  const pitch = q.quantity ? 94 : 78;
  const hole = q.gap ?? q.sequence.length;
  const cells = q.sequence.length + Number(hole === q.sequence.length);
  const first = 500 - ((cells - 1) * pitch) / 2;
  const groups = q.period
    ? each(2, (i) => {
        const x = first + (i * q.period - 0.39) * pitch,
          end = x + (q.period - 0.22) * pitch;
        return line(`M${x} 276Q${(x + end) / 2} 302 ${end} 276`, plum, 5);
      })
    : "";
  const items = q.sequence
    .map((value, i) => {
      if (i === hole) return "";
      const x = first + i * pitch;
      const art = q.quantity
        ? box(-42, -43, 84, 86, "#f8e6c6", "#d4ab88", 13) + starsInCell(value)
        : symbol(value);
      return mark(x, 209, art, i);
    })
    .join("");
  const slot = first + hole * pitch;
  const empty =
    q.gap == null
      ? question(slot, 209)
      : `<g data-pattern-gap="${hole}">${at(slot, 209, '<g class="next-loop">' + box(-39, -44, 78, 88, "#fff4cc", "#d78932", 19) + label(0, 16, "?", 43) + "</g>" + box(-41, -47, 82, 94, "transparent", "none"))}</g>`;
  return groups + items + empty;
}
function puzzle(q, counted) {
  const { a, b, skill } = q;
  const twos = q.op === "add";
  if (twos || q.op === "subtract") {
    const art = storyItem("根胡萝卜", 0, 0, 0.82);
    const carrot = (i) => {
      const ordinal = counted.indexOf(i) + 1;
      if (!ordinal)
        return (
          (counted.length
            ? '<ellipse class="garden-uncounted" rx="23" ry="32" fill="#ffde7e" stroke="#d89622" stroke-width="3"/>'
            : "") + art
        );
      return (
        art +
        `<g data-garden-ordinal="${ordinal}" pointer-events="none">` +
        dot(11, -14, 16, "#286860", milk) +
        (ordinal === counted.length
          ? label(11, -6, ordinal, 23, "#fff")
          : line("M3 -14L9 -8L19 -20", "#fff", 4)) +
        "</g>"
      );
    };
    const item = (i) =>
      i < a - b
        ? carrot(i)
        : '<g opacity=".38">' +
          art +
          "</g>" +
          line("M-25 34L24 -33", "#b95060", 7);
    return (
      (twos
        ? box(186, 131, 257, 134, "#ffedbc", "#e3bc85") +
          box(557, 131, 257, 134, "#d9f0ed", "#88b9b4") +
          (a > 5
            ? row(4, 163, carrot, 57, 315, 0.84) +
              row(a - 4, 233, carrot, 57, 315, 0.84, 4)
            : row(
                a,
                198,
                carrot,
                Math.min(56, 202 / Math.max(1, a - 1)),
                315,
              )) +
          row(b, 198, carrot, 52, 685, 1, a) +
          label(500, 217, "+", 60)
        : row(a, 196, item, Math.min(85, 564 / a))) +
      label(500, 321, a + (twos ? " + " : " − ") + b + " = ?", 41)
    );
  }
  switch (skill) {
    case "count":
      return row(a, 225, star);
    case "match":
      return row(a, 223, bunny, 84, 500, 0.91);
    case "group":
      return (
        box(169, 145, 322, 150, "#d2efe9", teal) +
        box(512, 145, 319, 150, "#f7d4d6", pink) +
        row(a, 223, parcel, 57, 330, 0.83) +
        row(b, 223, parcel, 74, 671, 0.86)
      );
    case "balance":
    case "hidden":
    case "diff":
    case "fill": {
      const pitch = 70,
        x = 500 - ((a - 1) * pitch) / 2;
      const top = row(a, 169, star, pitch);
      const shown = each(b, (i) => mark(x + i * pitch, 280, star, i));
      const empty = each(a - b, (i) => at(x + (b + i) * pitch, 280, gap));
      if (skill === "fill")
        return each(a, (i) => mark(x + i * pitch, 219, i < b ? star : gap, i));
      if (skill === "hidden") {
        const middle = 500 + (b * pitch) / 2;
        return (
          top +
          shown +
          at(
            middle,
            278,
            box(-(a - b) * 35, -34, (a - b) * 70, 68, "#c2ceed", ink, 30) +
              dot(0, -20, 31, "#c2ceed") +
              label(0, 14, "?", 42),
          )
        );
      }
      return top + shown + (skill === "balance" ? empty : "");
    }
    case "share":
      if (q.scatter != null) {
        // The same whole can be seen in a ring, a zigzag or a loose cluster.
        const layouts = [
          [
            [-129, -40],
            [-62, 39],
            [0, -49],
            [55, 41],
            [141, -18],
            [-150, 47],
            [68, -37],
            [-55, -36],
          ],
          [
            [-135, 26],
            [-79, -42],
            [36, 42],
            [143, -24],
            [54, -40],
            [-52, 40],
            [-5, -29],
            [116, 42],
          ],
          [
            [-87, 38],
            [7, -53],
            [122, 10],
            [-140, -30],
            [0, 50],
            [77, -50],
            [-57, -27],
            [82, 62],
          ],
        ];
        const coords = layouts[q.scatter];
        return (
          at(250, 223, bunny, 1.18) +
          at(750, 223, bunny, 1.18) +
          each(2 * a, (i) =>
            mark(500 + coords[i][0], 213 + coords[i][1], star, i, 0.87),
          )
        );
      }
      return (
        at(248, 230, bunny, 1.28) +
        at(752, 230, bunny, 1.28) +
        row(a, 180, star, 74) +
        row(a, 266, star, 74)
      );
    case "double":
      return each(a, (i) => {
        const x = 500 + (i - (a - 1) / 2) * 147;
        return (
          mark(x, 159, star, i) +
          at(
            x,
            225,
            line("M-8 -20L-34 8M8 -20L34 8", plum, 5) +
              at(-33, 49, gap, 0.89) +
              at(33, 49, gap, 0.89),
          )
        );
      });
    case "halves":
      return each(a, (i) =>
        at(
          500 + (i - (a - 1) / 2) * 138,
          225,
          line("M-7 -43A43 43 0 0 0 -7 43Z", ink, 4, teal) +
            line("M7 -43A43 43 0 0 1 7 43Z", ink, 4, gold),
        ),
      );
    case "units":
      return (
        row(a * 2, 184, tile, 67) +
        at(
          500,
          284,
          box(-65, -27, 130, 54, gold, ink, 9) +
            line("M0 -21V21", "#be8848", 4),
        )
      );
    case "measure":
      return (
        box(500 - a * 36, 157, a * 72, 48, pink, ink, 8) +
        row(a, 258, tile, 72, 500, 1.13)
      );
    case "cover":
    case "spacing":
      return each(6, (i) => {
        const grid = skill === "cover";
        return mark(
          grid ? 500 + ((i % 3) - 1) * 82 : 500 + (i - 2.5) * 87,
          grid ? 181 + Math.floor(i / 3) * 82 : 222,
          q.gaps.includes(i)
            ? box(-29, -29, 58, 58, "#fff7db", "#d9b687", 8)
            : tile,
          i,
          1.15,
        );
      });
    case "compare":
      return row(a, 170, star, 85) + row(b, 277, heart, 75);
    case "extra":
      return (
        each(a, (i) =>
          at(
            500 + (i - (a - 1) / 2) * 151,
            176,
            at(-32, 0, mitten(0), 0.86) + at(32, 0, mitten(0), 0.86),
          ),
        ) +
        each(b, (i) =>
          at(500 + (i - (b - 1) / 2) * 106, 282, mitten(i + 1), 0.86),
        )
      );
    case "pair":
      return at(500, 223, mitten(symbols.indexOf(q.match)), 1.82);
    case "countPairs":
      return each(a, (i) =>
        at(
          500 + (i - (a - 1) / 2) * 145,
          221,
          box(-60, -83, 120, 166, "#f8e6c6", "#e3c395", 38) +
            at(0, -37, star) +
            at(0, 37, star),
        ),
      );
    case "fit": {
      const w = q.widths[q.target] * 36;
      return (
        box(263, 184, 237 - w / 2, 90, teal, ink, 8) +
        box(500 + w / 2, 184, 237 - w / 2, 90, teal, ink, 8) +
        line(`M${500 - w / 2} 292v18h${w}v-18`, plum, 5) +
        label(500, 238, "?", 49)
      );
    }
    case "longer":
      return at(
        500,
        220,
        line("M-200 -48V50M-200 0H202M175 -22L202 0L175 22", ink, 7) +
          label(0, -20, "?", 48),
      );
    case "turn":
      return at(500, 222, arrow(q.dir), 1.65);
    case "mirror":
      return (
        at(370, 225, arrow(q.dir), 1.39) +
        box(493, 124, 14, 194, teal, "none") +
        question(630, 223)
      );
    case "pipe": {
      const i = q.joint;
      return at(
        500,
        225,
        box(-47, -47, 94, 94, "#fff2d4", "#d6ab83", 7) +
          (i === 2 ? at(0, -90, pipe(2)) : at(-90, 0, pipe(0))) +
          (i === 0 ? at(90, 0, pipe(0)) : at(0, 90, pipe(2))) +
          label(0, 16, "?", 45),
        0.74,
      );
    }
    case "order":
      return (
        at(247, 214, flag) +
        row(3, 220, (i) => symbol(q.sequence[i]), 135) +
        each(3, (i) => label(365 + i * 135, 304, i + 1, 30))
      );
    case "pattern":
      return patternPuzzle(q);
    case "record":
    case "sort":
      return (
        row(5, 179, (i) => symbol(q.sequence[i]), 93) +
        at(453, 282, symbol(q.focus), 0.87) +
        label(529, 296, "?", 41)
      );
    default:
      throw Error("Unknown challenge " + skill);
  }
}
function choice(q, value) {
  if (q.quantity) return at(0, 0, starsInCell(value), 1.44);
  if (typeof value === "number")
    return (
      label(0, value > 5 ? -3 : 1, value, 47) + at(0, 20, smallDots(value))
    );
  if (q.skill === "pair") return mitten(symbols.indexOf(value));
  if (symbols.includes(value)) return symbol(value);
  if (directions.includes(value)) return arrow(directions.indexOf(value));
  if (pipes.includes(value)) return at(0, 0, pipe(pipes.indexOf(value)), 0.76);
  if (sizes.includes(value)) {
    const w = q.widths[sizes.indexOf(value)] * (q.skill === "fit" ? 36 : 26);
    return box(-w / 2, -23, w, 46, pink, ink, 6);
  }
  if (sides.includes(value))
    return value === sides[1]
      ? label(0, 18, "=", 56)
      : value === sides[0]
        ? star
        : heart;
  throw Error("Missing choice " + value);
}
export function checkpointMath(q, counted = []) {
  return (
    "<g data-garden-math>" +
    box(146, 100, 708, 250, milk, "#b79677", 33) +
    puzzle(q, counted) +
    q.options
      .map(
        (v, i) =>
          `<g data-garden-answer="${v}" role="button" aria-label="选择${v}" tabindex="0" transform="translate(${263 + i * 237} 448)">${box(-93, -60, 186, 120, milk, "#ae895f", 28)}<g pointer-events="none">${choice(q, v)}</g></g>`,
      )
      .join("") +
    "</g>"
  );
}
export function shield(mark, fill = teal) {
  return (
    line(
      "M-43 -34Q-9 -34 0 -47Q13 -34 43 -34V-2Q43 31 0 48Q-43 31 -43 -2Z",
      ink,
      5,
      fill,
    ) + at(0, 0, mark, 0.83)
  );
}
export function gateRound(s) {
  const round = Math.min(3, Math.floor(s.hits / 2) + 1);
  return at(
    432,
    42,
    box(-102, -35, 204, 70, "#fff5dc", "#b99d77", 25) +
      each(3, (i) =>
        at(
          (i - 1) * 61,
          0,
          shield(
            i + 1 < round ? star : label(0, 17, i + 1, 49),
            i + 1 === round ? gold : i + 1 < round ? teal : "#e0d5c5",
          ),
          0.52,
        ),
      ),
  );
}
export function checkpointCover(level) {
  const skill = checkpoints.get(level).practice[0].skill;
  const add = ["add", "more"].includes(skill),
    sub = ["sub", "less"].includes(skill);
  const emblem =
    add || sub
      ? line(add ? "M-25 0H25M0 -25V25" : "M-25 0H25", milk, 15)
      : ({
          pattern:
            at(-16, -12, star, 0.55) +
            at(16, -12, heart, 0.55) +
            at(0, 16, star, 0.55),
          share: parcel,
          turn: arrow(1),
          pair: mitten(0),
          measure: tile,
          hidden: moon,
          fill: gap,
          double: at(-17, 0, star, 0.49) + at(17, 0, star, 0.49),
        }[skill] ?? [star, heart, moon][level % 3]);
  return `<svg viewBox="0 0 210 150" aria-hidden="true">${at(136, 82, wolfArt({ ...wolfPose(0), x: 0, y: 0, watching: true }), 0.49) + at(57, 87, shield(emblem, add ? teal : sub ? pink : plum), 1.09)}</svg>`;
}
