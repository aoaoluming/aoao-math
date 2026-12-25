import { gestureHand } from "./interaction-art.js";
import {
  opening,
  laneX,
  laneWidth,
  roadStart,
  threshold,
  vehicleHeight,
  lanes,
  limits,
} from "./town-drive-model.js";
import { widths } from "./moon-create-model.js";

const ink = "#563c5b",
  cream = "#fff4d6";
const at = (x, y, art, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const rect = (x, y, w, h, r, color, border = "none", stroke = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${border}" stroke-width="${stroke}"/>`;
const dot = (x, y, r, fill, border = "none", width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${border}" stroke-width="${width}"/>`;
const line = (d, color, w = 4, fill = "none") =>
  `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
const two = (f) => [-1, 1].map(f).join("");
const littleDriver = (blink) =>
  two((side) =>
    at(
      side * 8,
      -12,
      `<g transform="rotate(${side * 12})">${rect(-5, -12, 10, 22, 6, cream, ink, 2) + rect(-2, -9, 4, 12, 2, "#ffac9b")}</g>`,
    ),
  ) +
  rect(-19, -10, 38, 26, 14, cream, ink, 2) +
  two(
    (k) =>
      dot(k * 12, 5, 3, "#ffafa4") +
      (blink
        ? line(`M${k * 7 - 3} 0l3 -2 3 2`, ink, 2)
        : dot(k * 7, 0, 2.3, ink)),
  ) +
  line("M-3 5Q0 9 3 5", ink, 1.8) +
  dot(0, -5, 2, "#ffb449");
const star = line(
  "M0 -17L5 -6L17 -4L8 5L10 16L0 10L-10 16L-8 5L-17 -4L-5 -6Z",
  "#b46938",
  2.8,
  "#ffdc62",
);
function vehicle(tall, blocked = false) {
  const coral = tall ? "#298bc5" : "#ef7863",
    highlight = tall ? "#82dffa" : "#ffc779";
  return (
    two((k) => rect(k * 26 - 8, -26, 16, 25, 6, ink)) +
    (tall
      ? rect(-33, -148, 66, 99, 15, coral, ink, 4) +
        rect(-26, -140, 52, 67, 10, "#fecc56", cream, 3) +
        line("M-26 -111H26M0 -140V-73", cream, 6) +
        at(0, -112, star, 1.04)
      : "") +
    rect(-33, -74, 66, 54, 16, coral, ink, 4) +
    rect(-26, -67, 52, 42, 10, "#d2f1ff", ink, 2.6) +
    at(0, blocked ? -39 : -43, littleDriver(blocked), 0.94) +
    two((k) => rect(k * 35 - 6, -48, 12, 11, 4, highlight, ink, 2.8)) +
    rect(-37, -32, 74, 24, 9, coral, ink, 3.5) +
    rect(-29, -13, 58, 8, 4, cream, ink, 3) +
    two((k) => dot(24 * k, -22, 6, "#fff5a3", ink, 2.5)) +
    line("M-7 -22Q0 -16 7 -22", ink, 3)
  );
}
export function driveIcon(tall = false) {
  return `<svg viewBox="-72 -98 144 100" aria-hidden="true">${at(0, -2, vehicle(tall), tall ? 0.61 : 1.12)}</svg>`;
}
export const bridgeIcon = `<svg viewBox="0 0 98 85" aria-hidden="true">${rect(5, 37, 28, 42, 6, "#ff917e", ink, 4) + rect(65, 37, 28, 42, 6, "#6baedb", ink, 4) + rect(3, 12, 92, 26, 6, "#ffce61", ink, 4) + two((k) => rect(40 + k * 29, 5, 18, 8, 3, "#ffce61", ink, 3))}</svg>`;
const clouds =
  at(
    142,
    58,
    line(
      "M-83 0Q-86-29-49-25Q-35-74 6-39Q47-53 60-20Q89-18 90 0Z",
      "none",
      0,
      "#ffffffbb",
    ),
  ) +
  dot(927, 83, 54, "#fff2af") +
  dot(927, 83, 68, "#fff5b33d") +
  line(
    "M0 192 Q130 140 320 207T628 193T1080 193V338H0Z",
    "none",
    0,
    "#a7dbb0",
  ) +
  line(
    "M0 276 Q132 209 310 263T632 244T1080 258V331H0Z",
    "none",
    0,
    "#73c0a3",
  ) +
  rect(0, threshold, 1080, 278, 0, "#6f839e") +
  rect(0, threshold, 1080, 12, 0, "#486079") +
  line("M0 316H1080", "#b7d2dd", 4);
function roads(pieces, left, car) {
  let art = "";
  for (let i = 0; i < lanes; i++) {
    const { space, blocker } = opening(pieces, left + i);
    if (space > 0 && blocker >= 0) {
      const x = i * laneWidth;
      art +=
        rect(x + 2, 303, 86, 276, 14, "#afdccc4a") +
        `<path d="M${x + 2} 314V569M${x + 88} 314V569" stroke="#d7f8eb" stroke-width="4" opacity=".8" stroke-dasharray="21 18"/>` +
        (car.reached && car.lane === left + i
          ? ""
          : at(x + 45, 370, line("M-15 6L0-7L15 6", "#e9fff5", 6)));
    }
  }
  return art;
}
export function roadway(pieces, car, brick, held, ghost) {
  const { left, travel, lane, tall, passed, blocked } = car;
  const x = car.previewX ?? laneX(left, lane),
    y = roadStart - travel,
    h = vehicleHeight(tall);
  const { low, high } = limits(pieces);
  const bump = blocked >= 0;
  let s =
    clouds +
    roads(pieces, left, car) +
    (low < left ? at(25, 464, line("M9-18L-7 0L9 18", cream, 6)) : "") +
    (high >= left + lanes
      ? at(1055, 464, line("M-9-18L7 0L-9 18", cream, 6))
      : "");
  const tile = (p, index, extra = "") => {
    const w = widths[p.kind] * laneWidth;
    const origin = (p.x - left) * laneWidth,
      top = threshold - (p.y + 1) * laneWidth;
    if (origin + w <= 0 || origin >= 1080 || top + laneWidth <= 0) return "";
    const stuck = index === blocked;
    const edge = stuck
      ? rect(1, 0, w - 2, 88, 10, "#ffcd4738", "#fff5a4", 8) +
        line(`M${w / 2 - 19} 74l-12 -11M${w / 2 + 19} 74l12 -11`, cream, 6)
      : "";
    return `<g data-drive-brick="${index}" transform="translate(${origin} ${top})" ${extra}><g class="${stuck ? "drive-bump" : ""}">${brick(p.kind)}${edge}</g></g>`;
  };
  const placed = ghost ?? pieces;
  s += placed
    .map((p, i) =>
      tile(p, i, ghost && i === ghost.length - 1 ? 'opacity=".68"' : ""),
    )
    .join("");
  if (held?.moving) {
    const { kind, x, y } = held.moving;
    const w = widths[kind] * laneWidth;
    s +=
      '<g pointer-events="none" opacity=".85">' +
      at(Math.max(0, Math.min(1080 - w, x)), Math.max(0, y - 28), brick(kind)) +
      "</g>";
  }
  const bounds = rect(-59, -h - 6, 118, h + 36, 18, "transparent");
  s +=
    `<g data-drive-car="" transform="translate(${x} ${y})">` +
    '<ellipse cy="-1" rx="44" ry="11" fill="#38486766"/>' +
    vehicle(tall, bump) +
    bounds +
    "</g>";
  if (passed) {
    s += `<g class="drive-sparks" pointer-events="none">${two((k) => at(x + k * 62, y - 29, star, 0.93) + at(x + k * 41, y + 28, star, 0.64))}${at(x, y + 45, line("M-22 -5L-5 12L22 -16", "#e9ffdd", 10))}</g>`;
  } else if (bump) {
    s += at(
      x,
      y - h - 18,
      line("M-19 1L-24 -6M0 -1V-10M19 1L24 -6", "#fff2a0", 5),
    );
  }
  return s;
}
export function driveGuide(car, pieces) {
  if (car.blocked >= 0 && pieces[car.blocked]) {
    const p = pieces[car.blocked];
    if (p.y > 0) return ""; // show the smaller car in the toolbar instead
    const ox = (p.x + widths[p.kind] * 0.5 - car.left) * laneWidth;
    return gestureHand(
      ox,
      threshold - (p.y + 0.5) * laneWidth,
      ox > 540 ? -99 : 99,
      -14,
    );
  }
  const x = laneX(car.left, car.lane);
  const y = roadStart - car.travel;
  return (
    at(x, y - 7, dot(0, 0, 38, "none", "#fff8be", 4)) +
    gestureHand(x + (x > 890 ? -33 : 33), y + 3, 0, car.reached ? 105 : -115)
  );
}
