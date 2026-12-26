import { symbols } from "./checkpoint-model.js";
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

export {
  ink,
  plum,
  gold,
  pink,
  teal,
  milk,
  each,
  at,
  box,
  dot,
  line,
  label,
  star,
  heart,
  symbol,
  bunny,
  parcel,
  arrow,
  pipe,
  mitten,
  question,
  tile,
  gap,
};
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
