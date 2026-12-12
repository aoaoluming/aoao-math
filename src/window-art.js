import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import {
  railX,
  chairX,
  slotX,
  mailX,
  cellCenter,
  windowStories,
} from "./window-model.js";
const ink = "#744a41",
  cream = "#fff4cc",
  gold = "#ffc859",
  coral = "#f18b72",
  plum = "#976397",
  aqua = "#60bcb2",
  sky = "#daf3ee";
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x, y, s, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const box = (x, y, w, h, c, r = 16, b = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="4"/>`;
const dot = (x, y, r, c, b = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="4"/>`;
const path = (d, c, b = ink, w = 4) =>
  `<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const grab = (role, i, x, y, body, w = 110, h = 88) =>
  `<g data-yard="${role}" data-index="${i}" data-x="${x}" data-y="${y}">${body}${box(x - w / 2, y - h / 2, w, h, "transparent", 8, "none")}</g>`;
const bar = (role, i, x, y) =>
  grab(
    role,
    i,
    x,
    y,
    box(x - 46, y - 27, 92, 54, gold, 26) + dot(x, y, 11, cream),
  );
const rail = (x, y, w) => box(x, y - 7, w, 14, "#c78e63", 6);
const bunny = (x, y, w = 75) =>
  `<svg x="${x - w / 2}" y="${y - w * 0.64}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${rabbit()}</svg>`;
const half = (i) =>
  `<g transform="scale(${i ? -1 : 1} 1)" opacity=".86">` +
  path(
    "M0 -101C-41 -158 -106 -99 -70 -54C-200 -77 -183 88 -70 52C-112 117 -27 146 0 99Z",
    i ? coral : "#dc7bb0",
  ) +
  path("M0 -47A47 47 0 0 0 0 47Z", gold) +
  "</g>";
const chair = (x, y) =>
  at(
    x,
    y,
    box(-38, -41, 76, 70, aqua) +
      box(-42, 10, 84, 28, cream, 8) +
      path("M-31 38v18M31 38v18", "none", ink, 10),
  );
const bear = (i) =>
  dot(-25, -24, 12, cream) +
  dot(25, -24, 12, cream) +
  box(-27, 6, 54, 43, i ? plum : coral) +
  dot(0, -2, 34, i ? "#f7d594" : "#cc845c") +
  dot(-13, -7, 3, ink) +
  dot(13, -7, 3, ink) +
  dot(0, 10, 13, cream, "none") +
  dot(0, 6, 4, ink);
const bird = (c) =>
  path("M12 -14l26 11 -24 10Z", gold) +
  path("M-16 -2Q-14 -36 11 -25Q32 -14 15 13Q2 35 -34 2Z", c) +
  dot(9, -12, 3, ink) +
  path("M-19 1Q-7 24 3 2Z", cream);
const lamp = (x, y) =>
  at(
    x,
    y,
    box(-38, 18, 76, 30, coral) +
      path("M-3 18v-24", "none", ink, 9) +
      path("M-39 3L-28 -30H28L39 3Z", gold),
  );
const toy = (index, c) =>
  `<g transform="rotate(${[0, 180, 90, -90][index]})">` +
  path(
    "M0 -51L36 -10H20V22L32 43L0 33L-32 43L-20 22V-10H-36Z",
    c,
    c === "#574b69" ? c : ink,
  ) +
  (c === "#574b69" ? "" : dot(0, 2, 11, cream)) +
  "</g>";
export function windowCover(level) {
  return `<svg viewBox="0 0 145 145">${[at(72, 72, half(0) + half(1), 0.39), lamp(72, 66), chair(72, 64) + at(72, 58, bear(1)), at(72, 72, bird(aqua), 1.6), bunny(72, 72, 101), box(18, 22, 109, 63, plum) + dot(72, 97, 19, gold), at(72, 75, toy(2, coral), 1.17)][level - 88]}</svg>`;
}
function windowPane(q, d, end) {
  const cx = railX(d.panels[0]),
    y = 325 - d.travel;
  return (
    box(170, 83, 723, 314, sky) +
    d.panels.map((v, i) => at(railX(v), 240, half(i ^ q.flipped))).join("") +
    (end
      ? bunny(cx, 239 - d.travel * 0.18, 115) +
        box(171, 83, 722, y - 83, plum) +
        rail(176, y, 712) +
        bar("finish", 0, cx, y)
      : d.panels
          .map((v, i) => {
            const cy = i ? 431 : 48;
            return (
              rail(248, cy, 527) +
              path(`M${railX(v)} ${cy}v${i ? -82 : 82}`, "none", ink, 9) +
              bar("rail", i, railX(v), cy)
            );
          })
          .join(""))
  );
}
function shadows(q, d, end) {
  const shade = (x, y, n, color) =>
    q.pointed
      ? path(`M${x} ${y + 40}l${n * 42} -86 ${n * 42} 86Z`, color)
      : box(x, y - 36, n * 84, 76, color, 37);
  const x = end ? 320 + d.travel : 240 + (d.units - 1) * 93;
  return (
    box(175, 24, 752, 339, cream) +
    path(`M${x} 390L248 218H${248 + 84 * d.units}Z`, "#ffe498", "none") +
    [q.answer, d.units]
      .map(
        (n, i) =>
          shade(248, 99 + i * 155, n, end && i ? "#ec805e" : "#574b69") +
          rep(6, (j) =>
            box(
              248 + j * 84,
              151 + i * 155,
              84,
              32,
              j % 2 ? gold : "#fbd992",
              5,
            ),
          ),
      )
      .join("") +
    rail(198, 433, 625) +
    grab(end ? "finish" : "lamp", 0, x, 403, lamp(x, 403), 118, 100)
  );
}
function guests(q, d, end, g) {
  const n = Math.round(d.units),
    x = 184 + 122 * d.units;
  const gap = Math.min(922, chairX(q.count));
  return (
    box(162, 27, 803, 106, sky) +
    path("M166 30h107q-30 59 -105 98Z M959 30H852Q882 89 959 128Z", plum) +
    rail(171, 133, 782) +
    rep(6, (i) =>
      i < n
        ? chair(chairX(i), 235) +
          (end ? at(chairX(i), 234, bear(d.places.indexOf(i) >= q.split)) : "")
        : box(
            (end ? 962 - (5 - i) * 28 : chairX(i)) - 9,
            208,
            18,
            86,
            "#bc917b",
          ),
    ) +
    (end
      ? grab(
          "finish",
          0,
          gap,
          278 - d.travel,
          bunny(gap, 278 - d.travel, 83),
          109,
          122,
        )
      : rail(181, 143, 742) +
        (d.hint ? box(x - 53, 110, 106, 66, "none", 29, plum) : "") +
        bar("ribbon", 0, x, 143) +
        pieces(q, d, g, "puppet", chairX, 253, (i) => bear(i >= q.split)))
  );
}
function pieces(q, d, g, role, slot, cy, render) {
  const active = g?.moved && g.role === role;
  const n = d.places.length;
  let drag = "";
  return (
    d.places
      .map((j, i) => {
        const x = j < 0 ? 535 + (i - (n - 1) / 2) * 124 : slot(j),
          y = j < 0 ? 403 : cy;
        const piece =
          role === "letter" && j >= 0 && !(active && g.index === i)
            ? at(0, 0, render(i), 0.92)
            : render(i);
        if (active && g.index === i) {
          drag =
            (g.slot >= 0
              ? box(slot(g.slot) - 50, cy - 55, 100, 110, "none", 23, aqua)
              : "") + at(g.x, g.y, piece);
          return "";
        }
        return grab(role, i, x, y, at(x, y, piece), 106, 110);
      })
      .join("") + drag
  );
}
function birds(q, d, end, g) {
  const n = q.birds[0] + q.birds[1];
  const free = d.phase === "free";
  let result = rep(n, (i) =>
    at(
      540 + (i - (n - 1) / 2) * 92,
      38,
      path("M-34 -7Q0 6 34 -7Q0 37 -34 -7Z", "#c18458") +
        path("M-28 0l-4 -15M26 0l3 -15", "none"),
    ),
  );
  result += rep(2, (i) => {
    const x = 202 + 375 * i;
    const openness = free
      ? d.doors[i]
      : i !== q.side || (!end && d.peek)
        ? 0
        : 1 - d.travel / 200;
    const panelWidth = 288 * openness,
      xx = i ? x + 288 - panelWidth : x;
    return (
      box(x, 77, 288, 114, sky) +
      rep(q.birds[i], (j) =>
        at(
          x + 144 + (j - (q.birds[i] - 1) / 2) * 70,
          138 + (end && i === q.side ? Math.sin(d.travel / 22 + j) * 18 : 0),
          bird(i ? coral : aqua),
          0.88,
        ),
      ) +
      (panelWidth ? box(xx, 77, panelWidth, 114, plum, 9) : "") +
      (d.peek && q.side === i
        ? box(x, 77, 288, 114, "#97639735", 12, plum) +
          box(x + 5, 82, 278, 104, "none", 12, plum)
        : "") +
      (free || (end && i === q.side)
        ? bar(
            end ? "finish" : "door",
            end ? 0 : i,
            free
              ? i
                ? xx
                : xx + panelWidth
              : i
                ? x + (288 * d.travel) / 200
                : x + 288 - (288 * d.travel) / 200,
            135,
          )
        : "")
    );
  });
  return (
    result +
    (free
      ? ""
      : box(202, 223, 684, 107, cream) +
        (end
          ? rep(d.places.length, (i) =>
              d.places[i] < 0 ? "" : at(slotX(d.places[i]), 280, bird(gold)),
            )
          : pieces(
              q,
              d,
              g,
              "token",
              slotX,
              280,
              () => dot(0, 0, 44, "#f8d098") + bird(gold),
            )))
  );
}
function mirror(q, d, end) {
  const horizontal = q.horizontal;
  const paperRabbit = (x, y) =>
    bunny(x, y) +
    at(
      x - 23,
      y + 11,
      path("M-8 -10Q-2 -17 10 -10L-1 18Z", "#f48d43", ink, 2) +
        path("M-3 -12Q-24 -24 -9 -29L0 -16Q2 -36 10 -26L4 -12Z", aqua, ink, 2),
    );
  const reflected = (x, y) =>
    `<g transform="translate(${x} ${y}) scale(${horizontal ? "1 -1" : "-1 1"})">${paperRabbit(0, 0)}</g>`;
  const free = d.phase === "free",
    a = free ? d.cell : q.source;
  const b = free ? (horizontal ? [a[0], 3 - a[1]] : [3 - a[0], a[1]]) : d.cell;
  const [ax, ay] = cellCenter(q, a),
    [bx, by] = cellCenter(q, b);
  const x = ax + (d.travel * ((bx - ax) / 2 - (horizontal ? 0 : 21))) / 200,
    y = ay + (d.travel * ((by - ay) / 2 - (horizontal ? 38 : 0))) / 200;
  return (
    rep(horizontal ? 4 : 3, (j) =>
      rep(horizontal ? 3 : 4, (i) => {
        const [x, y] = cellCenter(q, [i, j]),
          w = horizontal ? 196 : 171,
          h = horizontal ? 104 : 137;
        return box(
          x - w / 2,
          y - h / 2,
          w,
          h,
          ((horizontal ? i : Math.min(i, 3 - i)) +
            (horizontal ? Math.min(j, 3 - j) : j)) %
            2
            ? cream
            : sky,
          14,
          "#d09c70",
        );
      }),
    ) +
    (end
      ? grab("finish", 0, x, y, paperRabbit(x, y), 106, 104) +
        reflected(ax + bx - x, ay + by - y)
      : (horizontal
          ? box(164, 233, 742, 14, aqua)
          : box(532, 14, 14, 450, aqua)) +
        (free ? reflected(bx, by) : paperRabbit(ax, ay)) +
        grab(
          "bunny",
          0,
          free ? ax : bx,
          free ? ay : by,
          free ? paperRabbit(ax, ay) : reflected(bx, by),
          110,
          104,
        ))
  );
}
function curtain(q, d, end) {
  const y = 408 - 56 * d.units,
    ledge = 408 - 56 * q.answer;
  const sy = 352 - d.travel;
  return (
    box(197, 43, 696, 365, sky) +
    (end ? "" : dot(647, sy, 48, gold)) +
    box(222, ledge - 59, 223, 57, aqua) +
    rep(q.answer / q.unit, (i) =>
      box(219, 408 - 56 * q.unit * (i + 1), 225, q.unit * 56, "#e8a268", 6),
    ) +
    box(194, ledge - 10, 275, 20, coral, 6) +
    rep(6, (i) =>
      box(811, 352 - 56 * i, 78, 56, i < Math.round(d.units) ? gold : cream, 4),
    ) +
    box(495, 36, 306, y - 36, plum) +
    rail(490, y, 315) +
    (end
      ? grab("finish", 0, 647, sy, dot(647, sy, 48, gold), 114, 112)
      : grab("ring", 0, 645, y, dot(645, y, 36, gold) + dot(645, y, 18, cream)))
  );
}
function letters(q, d, end, g) {
  if (d.phase === "free") {
    const x = 234 + d.light;
    return (
      path("M216 320L655 49H922L275 334Z", cream, "none") +
      lamp(205, 305) +
      at(780, 148, toy(0, "#574b69"), 0.63 + d.light / 440) +
      rail(198, 404, 655) +
      grab("light", 0, x, 367, at(x, 367, toy(0, coral)), 118, 119)
    );
  }
  const piece = (i) =>
    toy(q.forms[i], end && d.travel < 155 ? "#574b69" : [coral, aqua, gold][i]);
  return (
    rep(3, (i) => {
      const x = mailX(i);
      return (
        box(x - 98, 58, 196, 213, cream) +
        path(`M${x - 95} 213l95 -73 95 73`, "none", "#edc88f") +
        (d.hint && !end ? box(x - 64, 60, 128, 119, "none", 28, plum) : "") +
        at(
          x,
          end ? 154 : 120,
          toy(q.forms[q.answer.indexOf(i)], "#574b69"),
          end ? 1.22 : 1,
        )
      );
    }) +
    (end
      ? rep(3, (i) => at(mailX(d.places[i]), 358 - d.travel, piece(i))) +
        rail(180, 411 - d.travel, 715) +
        bar("finish", 0, 542, 415 - d.travel)
      : pieces(q, d, g, "letter", mailX, 221, piece))
  );
}
export function windowArt(q, d, g) {
  const end = d.phase === "action" || d.phase === "done";
  const actor = windowStories[q.level].character;
  const bob = Math.sin(d.operations * 2 + d.travel / 20) * 10;
  return (
    box(3, 3, 994, 474, "#f8deb1", 29, "#eed0a2") +
    `<svg x="9" y="${220 + bob}" width="139" height="182" viewBox="0 0 180 230">${dog(actor)}</svg>` +
    [windowPane, shadows, guests, birds, mirror, curtain, letters][
      q.level - 88
    ](q, d, end, g)
  );
}
export function windowGuide(q, d, board, step) {
  const list = board.querySelectorAll("[data-yard]");
  if (!list.length) return "";
  const el =
    list[(step + (q.level === 90 && d.phase === "math" ? 1 : 0)) % list.length]
      .dataset;
  let [dx, dy] = {
    puppet: [0, -43],
    letter: [0, -43],
    token: [0, -43],
    ring: [0, -37],
    bunny: [32, 0],
    finish:
      q.level === 92 && q.horizontal
        ? [0, 37]
        : [89, 91, 92].includes(q.level)
          ? [q.level === 91 && !q.side ? -47 : 47, 0]
          : [0, -42],
  }[el.yard] || [36, 0];
  if (el.yard === "door" && +el.index) dx = -dx;
  if (el.yard === "rail" && d.panels[+el.index] >= 3) dx = -dx;
  if (el.yard === "ribbon") dx = Math.floor(step / list.length) % 2 ? -30 : 30;
  if (el.yard === "lamp" && d.units >= 6) dx = -dx;
  if (el.yard === "bunny") {
    dx = [25, -25, 0, 0][step % 4];
    dy = [0, 0, 25, -25][step % 4];
  }
  if (el.yard === "ring" && d.units >= 6) dy = -dy;
  if (el.yard === "token" && d.places[+el.index] >= 0) dy = 43;
  return gestureHand(+el.x, +el.y, dx, dy);
}
