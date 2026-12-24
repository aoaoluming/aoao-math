import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import {
  nestStories,
  seatX,
  gateX,
  bowlX,
  nestX,
  mailX,
  finishLength,
} from "./nest-model.js";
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
const rot = (a, s) => `<g transform="rotate(${a})">${s}</g>`;
const actor = (name, x, y, w = 107) =>
  `<svg x="${x - w / 2}" y="${y - w * 0.64}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${dog(name)}</svg>`;

const colors = [coral, aqua, plum];
const mark = (i) =>
  i === 0
    ? dot(0, 0, 9, cream)
    : i === 1
      ? path("M-9 -7L5 7M1 -8L13 4", "none", cream, 6)
      : path("M0 -14L13 0L0 14L-13 0Z", cream);
const bird = (i, w = 84, peck = 0) => {
  const r = w / 2 - 2;
  return rot(
    peck,
    path("M-11 19v15h-6M7 19v15h-6", "none") +
      path(`M${-r} -16L${-r + 15} -9L${-r + 10} 10Z`, colors[i]) +
      box(-r + 6, -32, w - 22, 57, colors[i], 26) +
      path(`M${r - 13} -17l13 8 -13 6Z`, gold) +
      dot(r - 23, -17, 3, ink) +
      at(-4, 5, mark(i), Math.min(1, w / 80)),
  );
};
const grain = () =>
  path("M0 26V-24", "none") +
  rep(3, (i) =>
    at(
      0,
      15 - i * 17,
      path("M0 8Q-25 4-21-11Q-3-12 0 8Q3-12 21-11Q25 4 0 8", gold),
    ),
  );
const leaf = (i) =>
  path("M-34 15Q-30-33 34-16Q31 27-34 15Z", colors[i]) + mark(i);
const pad = (n) =>
  n === 2 ? dot(0, 0, 73, gold) : path("M0 -73A73 73 0 0 0 0 73Z", coral);
const letter = (i) =>
  box(-46, -34, 92, 68, cream, 10) +
  path("M-44 -30L0 10L44 -30", "none") +
  dot(0, 0, 21, colors[i]) +
  mark(i);
const tray = () => box(153, 341, 797, 122, "#ecd1a4", 35, "#c99a68");
function objects(d, g, role, item, where, w = 109, h = 106) {
  let over = "";
  const base = d.places
    .map((j, i) => {
      const [x, y] = where(j, i);
      const body = (a, b, k = j) => at(a, b, item(i, k));
      if (g?.role === role && g.moved && g.index === i) {
        if (g.slot != null && !g.blocked) {
          const [a, b] = where(g.slot, i);
          over += `<g opacity=".48">${body(a, b, g.slot)}</g>`;
        }
        over += body(g.x, g.y, g.slot ?? -1);
        return "";
      }
      return grab(
        role,
        i,
        x,
        y,
        body(x, y),
        typeof w === "function" ? w(i, j) : w,
        h,
      );
    })
    .join("");
  return base + over;
}
function perch(q, d, end) {
  const x = 237 + 124 * d.stop,
    n = q.visitors.length;
  if (end) {
    const y = 379 - d.lift;
    return (
      rep(2, (k) => {
        const x = 325 + 430 * k;
        return (
          rail(x - 159, y, 318) +
          rep(d.flipped.slice(5 * k, 5 * k + 5).filter(Boolean).length, (i) => {
            const u = x + (i - (q.answer[k] - 1) / 2) * 76;
            return (
              at(u, 98 + d.lift * 0.39, bird(k, 74, d.lift * 0.1)) +
              at(u, y - 15, leaf(k), 0.72)
            );
          })
        );
      }) +
      grab(
        "finish",
        0,
        539,
        y,
        rail(326, y + 24, 429) + barDecoration(539, y + 20),
        782,
        93,
      )
    );
  }
  return (
    rail(237, 149, 124 * n) +
    rep(n + 1, (i) => dot(237 + i * 124, 149, 13, cream)) +
    (d.stop > 0 && Number.isInteger(d.stop)
      ? at(x, 81, bird(q.visitors[d.stop - 1]), 1.25)
      : "") +
    grab(
      "perch",
      0,
      x,
      149,
      barDecoration(x, 149) + rail(x - 59, 126, 118),
      136,
      106,
    ) +
    (d.phase === "math"
      ? rep(2, (k) =>
          at(
            154,
            280 + k * 109,
            dot(0, 0, 32, cream, colors[k]) +
              dot(-2, 0, 21, colors[k], "none") +
              path("M14 -6L26 0L14 5Z", gold, ink, 2) +
              dot(6, -8, 3, ink) +
              at(-5, 6, mark(k), 0.74),
          ),
        ) +
        rep(10, (i) => {
          const k = +(i >= 5),
            x = 254 + (i % 5) * 139,
            y = 280 + k * 109;
          return grab(
            "leaf",
            i,
            x,
            y,
            box(x - 56, y - 42, 112, 84, d.flipped[i] ? cream : "#c8a67f", 27) +
              at(
                x,
                y,
                d.flipped[i]
                  ? leaf(k)
                  : path(
                      "M-35 15Q-30-33 35-16Q31 27-35 15Z",
                      "#f0dcbc",
                      colors[k],
                      6,
                    ),
              ),
            122,
            98,
          );
        })
      : rep(2, (i) => at(380 + 318 * i, 331, leaf(i), 2.3)))
  );
}
const barDecoration = (x, y) =>
  box(x - 46, y - 27, 92, 54, gold, 26) + dot(x, y, 11, cream);
function string(q, d, end, g) {
  const t = end ? d.lift : d.stretch,
    x = seatX(4, t) + 99;
  return (
    rail(164, 164, x - 164) +
    rep(5, (i) => {
      const a = seatX(i, t);
      return (
        dot(a, 164, 12, cream) +
        (q.seats.includes(i)
          ? at(
              a,
              122 + (end ? t * 0.19 : 0),
              bird(i % 2, 85, end ? t * 0.21 : 0),
            )
          : "")
      );
    }) +
    bar(end ? "finish" : "string", 0, x, 164) +
    (end ? "" : tray()) +
    (end
      ? d.places
          .map((j) => (j < 0 ? "" : at(seatX(j, t), 211, grain())))
          .join("")
      : objects(
          d,
          g,
          "grain",
          () => grain(),
          (j, i) => (j < 0 ? [bowlX(i), 403] : [seatX(j, t), 211]),
        ))
  );
}
function lining(q, d, end, g) {
  if (d.phase === "free") {
    const a = (d.angle * Math.PI) / 180,
      x = 531 + 149 * Math.cos(a),
      y = 202 + 149 * Math.sin(a);
    return (
      dot(531, 202, 144, "#d9b78d") +
      dot(531, 202, 112, cream) +
      at(531, 202, bird(0, 106, Math.sin(a) * 13)) +
      rep(18, (i) =>
        at(
          531,
          202,
          rot(
            20 * i,
            at(148, 0, rot(105, leaf(i % 2)), i * 20 <= d.angle ? 1 : 0.4),
          ),
        ),
      ) +
      grab("vine", 0, x, y, dot(x, y, 45, gold) + at(x, y, leaf(1)))
    );
  }
  const y = end ? 322 : 166;
  function where(j, i) {
    return j < 0
      ? [241 + i * 198, 402]
      : [
          nestX(Math.floor(j / 2)) + (q.pads[i] === 2 ? 0 : j % 2 ? 36 : -36),
          y,
        ];
  }
  function part(i, j) {
    const n = q.pads[i],
      sign = j % 2 === 1 ? -1 : 1;
    return at(
      n === 2 ? 0 : (j < 0 ? 26 : 36) * sign,
      0,
      rot(sign < 0 ? 180 : 0, pad(n)),
      j < 0 ? 0.71 : 1,
    );
  }
  const nests = rep(
    2,
    (i) => dot(nestX(i), y, 98, "#c58b58") + dot(nestX(i), y, 76, cream),
  );
  if (!end)
    return (
      nests +
      tray() +
      objects(
        d,
        g,
        "pad",
        part,
        where,
        (i, j) => (j < 0 ? 144 : q.pads[i] === 1 ? 72 : 148),
        144,
      )
    );
  const v = 95 + d.lift;
  return (
    nests +
    d.places
      .map((j, i) => (j < 0 ? "" : at(...where(j, i), part(i, j))))
      .join("") +
    grab(
      "finish",
      0,
      534,
      v,
      rail(340, v, 393) +
        rep(2, (i) =>
          at(nestX(i), v, bird(i, 110, Math.sin(d.lift / 24) * 11), 1.25),
        ),
      541,
      122,
    )
  );
}

function shade(q, d, end, g) {
  const free = d.phase === "free",
    t = free ? d.lift / 170 : 1;
  let m = 0,
    n = 0;
  const birds = q.birds
    .map((gone, i) => {
      const x = 177 + 76 * i,
        u = gone ? 710 + 86 * n++ : x,
        y = 91 + gone * t * 29;
      if (!gone && end) {
        const a = bowlX(
          d.places.filter((j) => j >= 0).sort((a, b) => a - b)[m++],
        );
        return at(
          x + ((a - x) * d.lift) / 116,
          y + (46 * d.lift) / 116,
          bird(0, 72, d.lift * 0.23),
        );
      }
      return at(
        x + (u - x) * t,
        y,
        `<g opacity="${1 - gone * t * 0.51}">${bird(gone, 72)}</g>` +
          (gone && t > 0.92 ? path("M-32 34L32 -34", "none", ink, 6) : ""),
      );
    })
    .join("");
  const branches = rail(138, 129, 488) + rail(675, 159, 283) + birds;
  if (free)
    return (
      branches +
      rep(12, (i) => path(`M${198 + i * 63} 18l-9 16`, "none", "#68afc2", 6)) +
      grab(
        "shade",
        0,
        542,
        387 - d.lift,
        box(166, 354 - d.lift, 752, 65, aqua, 26) +
          barDecoration(542, 387 - d.lift),
        768,
        109,
      )
    );
  const y = end ? 341 - d.lift : 274;
  const plate =
    box(160, y - 46, 742, 92, cream, 26) +
    rep(6, (i) => dot(bowlX(i), y, 36, "#f8daaa"));
  if (end)
    return (
      branches +
      grab(
        "finish",
        0,
        534,
        y,
        plate +
          d.places
            .map((j) => (j < 0 ? "" : dot(bowlX(j), y, 21, gold)))
            .join(""),
        760,
        115,
      )
    );
  return (
    branches +
    plate +
    tray() +
    objects(
      d,
      g,
      "seed",
      () => dot(0, 0, 24, gold),
      (j, i) => (j < 0 ? [bowlX(i), 402] : [bowlX(j), y]),
    )
  );
}
function wood(q, d, end, g) {
  const doors = q.widths
    .map((w, i) => {
      const x = gateX(i);
      return (
        box(x - w / 2 - 20, 67, w + 40, 216, "#c98760", 29) +
        box(x - w / 2, 97, w, 188, "#fcf0ca", 7, "none") +
        rail(x - w / 2 - 18, 287, w + 36)
      );
    })
    .join("");
  if (end) {
    const x = gateX(d.places[0]),
      y = 191 + d.lift;
    return (
      doors +
      grab(
        "finish",
        0,
        x,
        y,
        box(x - q.span / 2 - 10, y - 55, q.span + 20, 107, "#db9d76") +
          at(x, y, bird(0, q.span)),
        q.span + 52,
        127,
      )
    );
  }
  return (
    doors +
    tray() +
    objects(
      d,
      g,
      "wood",
      () => bird(0, q.span),
      (j) => (j < 0 ? [549, 400] : [gateX(j), 196]),
      q.span + 40,
      115,
    )
  );
}
function mail(q, d, end, g) {
  const free = d.phase === "free",
    y = free ? 194 : 88;
  const points = [
    [244, y],
    [407, y + d.knots[0]],
    [666, y + d.knots[1]],
    [834, y],
  ];
  const line =
    path("M" + points.join("L"), "none", ink, 10) +
    bunny(q.backward ? 908 : 173, y + 11, 80);
  const knots = rep(2, (i) => {
    const [x, y] = points[i + 1],
      body =
        dot(x, y, 32, colors[q.route[i]]) +
        at(x, y, mark(q.route[i]), 1.25) +
        [-1, 0, 1]
          .map((dx) =>
            dot(x + 21 * dx, y - 45 + 8 * Math.abs(dx), 8, colors[q.route[i]]),
          )
          .join("");
    return free
      ? grab(
          "knot",
          i,
          x,
          y - 34,
          body + at(x, y - 91, bird(q.route[i])),
          116,
          193,
        )
      : body;
  });
  if (free) return line + knots;
  const pathCue =
    path(
      q.backward
        ? "M829 57H760l18 -14m-18 14 18 14"
        : "M240 57H309l-18 -14m18 14 -18 14",
      "none",
      ink,
      7,
    ) + path("M489 259H594l-20 -17m20 17 -20 17", "none", ink, 7);
  const bags = rep(
    2,
    (i) =>
      box(mailX(i) - 78, 203, 156, 111, "#bf8053", 19) +
      box(mailX(i) - 59, 214, 118, 88, cream, 11),
  );
  function where(j, i) {
    return j < 0 ? [269 + 275 * i, 402] : [mailX(j), 258];
  }
  if (end) {
    const x = q.backward ? 244 + d.lift : 834 - d.lift;
    return (
      line +
      knots +
      pathCue +
      bags +
      d.places
        .map((j, i) => (j < 0 ? "" : at(...where(j, i), letter(i))))
        .join("") +
      grab("finish", 0, x, 156, at(x, 156, bird(2)), 124, 95)
    );
  }
  return (
    line +
    knots +
    pathCue +
    bags +
    tray() +
    objects(d, g, "mail", letter, where, 143, 109)
  );
}
const print = (i) => dot(0, 0, 36, colors[i]) + at(0, 0, mark(i), 1.48);
function frame(q, d, end, g) {
  const free = d.phase === "free",
    x = 280 + d.trial;
  const visitors =
    rail(171, 143, 750) +
    q.visitors
      .map((k, i) =>
        at(
          free ? 242 + (i * 610) / (q.visitors.length - 1) : 246 + i * 119,
          99,
          bird(k, 103),
        ),
      )
      .join("");
  if (free)
    return (
      visitors +
      box(145, 25, x - 258, 152, "#84be97", 11, "none") +
      box(x + 112, 25, 963 - x - 112, 152, "#84be97", 11, "none") +
      grab(
        "frame",
        0,
        x,
        141,
        box(x - 113, 24, 226, 161, "none", 16) +
          box(x - 12, 185, 24, 83, gold) +
          barDecoration(x, 264),
        232,
        261,
      )
    );
  const paper = box(174, 182, 747, 136, cream, 22);
  const stamps = d.stamps
    .map((k, i) => {
      const a = 246 + (g?.insert <= i ? i + 1 : i) * 119;
      if (end) return at(a, 251, print(k));
      if (g?.role === "print" && g.index === i && g.moved) return "";
      return grab("print", i, a, 251, at(a, 251, print(k)));
    })
    .join("");
  if (end) {
    const a = 331 + d.lift;
    return (
      visitors +
      paper +
      stamps +
      box(a, 179, 922 - a, 145, "#8dc5a9", 8, "none") +
      grab(
        "finish",
        0,
        a,
        254,
        box(a - 26, 161, 55, 187, gold, 22) + dot(a, 254, 15, cream),
      )
    );
  }
  return (
    visitors +
    paper +
    stamps +
    tray() +
    rep(2, (i) => {
      const a = 357 + i * 374;
      return grab(
        "stamp",
        i,
        a,
        404,
        box(a - 66, 361, 132, 83, "#ac7654") + at(a, 403, print(i)),
        148,
        112,
      );
    }) +
    (g?.insert != null
      ? at(
          246 + 119 * g.insert,
          251,
          dot(0, 0, 39, cream, colors[g.index]) +
            at(0, 0, print(g.index), 0.65),
        )
      : "") +
    (g?.erase ? box(155, 342, 793, 118, "none", 34, aqua) : "") +
    (g?.moved
      ? at(g.x, g.y, print(g.role === "stamp" ? g.index : d.stamps[g.index]))
      : "")
  );
}
export function nestArt(q, d, g) {
  const end = ["action", "done"].includes(d.phase);
  return (
    box(3, 3, 994, 474, "#d8f2e8", 30, "#a3d9c8") +
    path(
      "M10 321Q86 215 235 325T549 323T990 312V452Q990 470 961 470H35Q10 470 10 443Z",
      "#acd9ad",
      "none",
    ) +
    actor(
      nestStories[q.level].character,
      77,
      q.level === 102 && d.phase === "math"
        ? 134
        : 317 + Math.sin(d.operations + d.lift / 40) * 12,
      112,
    ) +
    [perch, string, lining, shade, wood, mail, frame][q.level - 102](
      q,
      d,
      end,
      g,
    )
  );
}
export function nestGuide(q, d, board, step) {
  const items = [...board.querySelectorAll("[data-yard]")];
  if (!items.length || d.actions) return "";
  let a = items[step % items.length].dataset;
  if (q.level === 102 && d.phase === "math") {
    // Always show a pair of neutral recording gestures, independent of the visiting bird.
    if (step % 2 === 0) a = items[0].dataset;
    else
      return (
        gestureHand(254, 280, 0, 0, "tap") + gestureHand(254, 389, 0, 0, "tap")
      );
  }
  const x = +a.x,
    y = +a.y;
  if (a.yard === "leaf") return gestureHand(x, y, 0, 0, "tap");
  const vectors = [
    [0, -51],
    [51, 0],
    [0, 48],
    [0, -48],
    [0, 51],
    [q.backward ? 51 : -51, 0],
    [51, 0],
  ];
  const [dx, dy] = {
    finish: vectors[q.level - 102],
    perch: [d.stop === q.visitors?.length ? -53 : 53, 0],
    string: [d.stretch > 100 ? -49 : 49, 0],
    vine: [(202 - y) * 0.3, (x - 531) * 0.3],
    shade: [0, d.lift > 118 ? 48 : -48],
    frame: [d.trial > 309 ? -50 : 50, 0],
    knot: [0, d.knots[a.index] > 53 ? -47 : 47],
    print: [0, 43],
  }[a.yard] || [0, y > 339 ? -47 : 45];
  return gestureHand(x, y, dx, dy);
}
export function nestCover(level) {
  const icons = [
    bird(0),
    grain(),
    pad(1),
    dot(0, 0, 27, gold) + at(0, -31, bird(1), 0.73),
    box(-49, -55, 98, 110, cream) + bird(0),
    letter(1),
    print(0),
  ];
  return `<svg viewBox="0 0 145 145">${at(73, 73, icons[level - 102], level === 103 ? 1.66 : level === 104 ? 0.88 : 1.12)}</svg>`;
}
