import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import {
  trail,
  postX,
  wagonX,
  fallAngles,
  turnPoint,
  trackStories,
  compass,
  driveLength,
} from "./track-model.js";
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
const bear = (i) =>
  dot(-25, -24, 12, cream) +
  dot(25, -24, 12, cream) +
  box(-27, 6, 54, 43, i ? plum : coral) +
  dot(0, -2, 34, i ? "#f7d594" : "#cc845c") +
  dot(-13, -7, 3, ink) +
  dot(13, -7, 3, ink) +
  dot(0, 10, 13, cream, "none") +
  dot(0, 6, 4, ink);
const rot = (a, s) => `<g transform="rotate(${a})">${s}</g>`;
const actor = (name, x, y, w = 107) =>
  `<svg x="${x - w / 2}" y="${y - w * 0.64}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${dog(name)}</svg>`;
const wheel = (a = 0) =>
  rot(
    a,
    dot(0, 0, 43, "#566070") +
      dot(0, 0, 25, cream) +
      rep(6, (i) => rot(i * 60, path("M0 -24V-9", "none", aqua, 6))) +
      dot(0, 0, 8, gold),
  );
const car = (c = coral, tall = false) =>
  box(-41, tall ? -80 : -32, 65, tall ? 98 : 50, c, 13) +
  box(-12, tall ? -66 : -24, 27, 30, sky, 7) +
  box(-53, -3, 106, 32, c, 11) +
  dot(45, 6, 10, "#fff69c") +
  dot(-30, 29, 12, ink) +
  dot(31, 29, 12, ink) +
  dot(-30, 29, 4, cream) +
  dot(31, 29, 4, cream);
const stone = (i) =>
  box(-51, -51, 102, 102, i % 2 ? sky : "#98cbc1", 13, "#4b7565") +
  path("M-34 -11V-32H8", "none", "white", 8);
const arrows = (x, y, a) =>
  at(x, y, rot(a, path("M-12 -18L11 0L-12 18", "none", cream, 11)));
const road = (d) =>
  path(d, "none", "#a78e77", 69) + path(d, "none", "#f3d9a4", 52);
function inventory(d, g, role, position, render, w = 112, h = 108, preview) {
  let top = "";
  return (
    d.places
      .map((j, i) => {
        const p = position(i, j);
        if (!p) return "";
        const [x, y] = p,
          body = render(i, j);
        if (g?.moved && g.role === role && i === g.index) {
          top =
            (preview && g.slot >= 0 ? preview(g.slot) : "") +
            at(g.x, g.y, body);
          return "";
        }
        return grab(role, i, x, y, at(x, y, body), w, h);
      })
      .join("") + top
  );
}
function paving(q, d, end, g) {
  const [x, y] = trail(q)[d.step],
    [ex, ey] = trail(q).at(-1);
  const bank = (i) => [200 + i * 119, 405];
  const pos = (i, j) => (j < 0 ? bank(i) : q.spots[j]);
  return (
    box(132, 31, 838, 270, "#bfda92", 23, "#87b46f") +
    q.spots
      .map(([a, b]) => box(a - 55, b - 55, 110, 110, "#b47b58", 0, "none"))
      .join("") +
    d.imprints
      .map((j) =>
        at(...q.spots[j], box(-49, -49, 98, 98, "#9f6848", 12, "#935938")),
      )
      .join("") +
    at(
      ex + 86,
      ey,
      path("M-28 0Q0 -69 28 0", "none", ink, 8) +
        box(-36, -7, 72, 54, gold, 10),
    ) +
    (end
      ? d.places.map((j, i) => at(...pos(i, j), stone(i))).join("") +
        grab("walk", 0, x, y, actor("bingo", x, y, 94), 116, 120) +
        (g?.splash
          ? rep(5, (i) =>
              dot(
                x + Math.sin(i * 1.5) * 62,
                y + Math.cos(i * 1.5) * 51,
                7,
                "#b47b58",
                "none",
              ),
            )
          : "")
      : actor("bingo", x, y, 95) +
        inventory(d, g, "stone", pos, stone, 110, 110, (j) =>
          at(...q.spots[j], box(-50, -50, 100, 100, "#c69d68", 12, cream)),
        ))
  );
}
function fork(q, d, end, g) {
  const next = d.places.indexOf(-1),
    lead = 244,
    flag = 156 + d.side * 150;
  let s = road("M155 231H387L513 146H934M387 231L513 316H934");
  const lane = (i) => 146 + i * 170;
  for (let side = 0; side < 2; side++) {
    const y = lane(side);
    s += rep(q.orders[side], (j) =>
      at(649 + 93 * j, y + (side ? 88 : -87), bear(side), 0.76),
    );
  }
  const pos = (i, j) =>
    j < 0
      ? i === next
        ? [lead, 231]
        : [
            151 + (d.places.slice(0, i).filter((n) => n < 0).length - 1) * 95,
            405,
          ]
      : [
          535 + 93 * d.places.slice(0, i).filter((a) => a === j).length,
          lane(j),
        ];
  if (!end) {
    s +=
      path(`M337 231L445 ${flag}`, "none", coral, 18) +
      grab(
        "lever",
        0,
        420,
        flag,
        dot(420, flag, 37, gold) + dot(420, flag, 12, cream),
        93,
        102,
      );
    s += inventory(
      d,
      g,
      "car",
      pos,
      (i) => at(0, 0, car(i % 2 ? aqua : coral), 0.76),
      92,
      85,
    );
  } else {
    s +=
      d.places
        .map((j, i) => {
          const [a, b] = pos(i, j);
          return at(
            a + 114 * Math.max(0, (d.gates[j] - 104) / 44),
            b,
            car(i % 2 ? aqua : coral),
            0.77,
          );
        })
        .join("") +
      rep(2, (side) => {
        const gateX = 535 + 93 * (q.orders[side] - 1) + 68;
        const y = lane(side) - Math.min(103, d.gates[side]);
        return grab(
          "drive",
          side,
          gateX,
          y,
          box(gateX - 10, y - 33, 20, 66, coral, 8) + dot(gateX, y, 17, gold),
          77,
          84,
        );
      });
  }
  return s;
}
function treads(q, d, end) {
  const dir = q.reverse ? -1 : 1,
    ox = q.reverse ? 844 : 205;
  const cx = (n) => ox + dir * n * 88;
  const track = (y, n, c, start = 0) =>
    rail(179, y + 36, 730) +
    rep(Math.round(n), (i) =>
      at(
        cx(start + i + 0.5),
        y,
        box(-39, -24, 78, 48, c, 8) +
          rep(3, (j) => path(`M${-30 + j * 23} 12l15 -24`, "none", cream, 5)),
      ),
    );
  const n = end ? q.sizes[1] + d.travel / 88 : d.units;
  const start = d.phase === "free" ? 0 : q.sizes[1];
  const x = cx(n + (end ? 0 : start)),
    y = end ? 280 : 369;
  return (
    track(85, q.sizes[0], aqua) +
    track(220, end ? n : q.sizes[1], aqua) +
    (end ? track(419, d.units, coral, start) : track(419, n, coral, start)) +
    path(`M${ox} 40V433`, "none", ink, 6) +
    grab(
      end ? "drive" : "tire",
      0,
      x,
      y,
      at(x, y, wheel(dir * n * 111), 0.8),
      110,
      110,
    )
  );
}
const archBlock = (k) =>
  `<g transform="scale(${k % 2 ? -1 : 1} 1)">` +
  path(
    k > 1
      ? "M-52 49V-11Q-49 -65 105 -65V-20Q-5 -20 -5 49Z"
      : "M-52 49V28Q-49 6 105 6V48Q-5 48 -5 49Z",
    k > 1 ? aqua : gold,
  ) +
  "</g>";
function arch(q, d, end, g) {
  const dest = (i) => [422 + 210 * i, 173];
  const pos = (i, j) => (j < 0 ? [[198, 348, 738, 890][i], 402] : dest(j));
  const x = 527,
    cy = 364 - d.travel;
  const front = (tall) =>
    box(-53, tall ? -85 : -47, 106, tall ? 124 : 86, tall ? coral : aqua, 24) +
    box(-38, tall ? -70 : -33, 76, tall ? 53 : 32, sky) +
    dot(-31, 18, 10, gold) +
    dot(31, 18, 10, gold) +
    box(-42, 35, 20, 16, ink) +
    box(22, 35, 20, 16, ink);
  const practice = d.phase === "free";
  const destY = practice ? 357 - (d.probe || 0) : 294;
  const active = d.phase === "action" || d.phase === "done";
  const side = active ? 809 : 844;
  const archView = () =>
    d.places
      .map((j, i) => (j >= 0 ? at(...dest(j), archBlock(q.blocks[i])) : ""))
      .join("");
  const preview = q.variant < 2 ? [2, 3, 1, 0] : [0, 1, 3, 2];
  const set = practice ? preview : q.blocks;
  return (
    path("M442 124H610L703 454H351Z", "#d2b699", "#967055") +
    rail(743, 317, 184) +
    at(side, 273, front(false), 0.83) +
    rep(2, (i) => box(363 + i * 263, 223, 54, 81, "#e4a178", 8)) +
    (end
      ? grab(
          "drive",
          0,
          x,
          cy,
          at(x, cy, front(true), 1 - d.travel / 740),
          135,
          179,
        ) + archView()
      : (practice
          ? grab(
              "probe",
              0,
              527,
              destY,
              at(527, destY, front(true), 1 - (d.probe || 0) / 740),
              126,
              142,
            )
          : at(527, destY, front(true))) +
        inventory(
          d,
          g,
          "arch",
          pos,
          (i, j) =>
            j < 0
              ? at(0, 0, archBlock(set[i]), 0.72)
              : archBlock(practice && set[i] < 2 ? j : set[i]),
          124,
          141,
          (j) => at(...dest(j), box(-61, -69, 122, 127, "none", 12, cream)),
        ))
  );
}
const wagon = (c, w = 87) =>
  box(-w / 2, -31, w, 53, c, 9) +
  rail(-w / 2, -22, w) +
  dot(-w * 0.27, 28, 9, ink) +
  dot(w * 0.27, 28, 9, ink);
function train(q, d, end, g) {
  const [a, b] = q.counts;
  if (d.phase === "free") {
    const x = 226 + d.travel;
    return (
      rail(158, 287, 787) +
      at(x, 247, car(gold)) +
      rep(3, (i) =>
        at(583 + i * 106 + (d.linked ? d.travel - 258 : 0), 247, wagon(aqua)),
      ) +
      grab(
        "magnet",
        0,
        x,
        247,
        box(x - 56, 207, 111, 85, "transparent", 8, "none"),
        124,
        97,
      ) +
      actor("bingo", 83, 270)
    );
  }
  const attached = d.places.filter((n) => n >= 0).length;
  const x = Math.max(505, 276 + 98 * (attached - 1)) + (end ? d.travel : 0);
  const pos = (i, j) =>
    j < 0
      ? [wagonX(q, d, i), 92]
      : [x - 112 - 98 * d.places.slice(0, i).filter((n) => n >= 0).length, 383];
  return (
    rail(155, 139, 796) +
    rail(155, 277, 796) +
    rail(155, 427, 796) +
    rep(b, (i) => at(233 + i * 177, 232, wagon(plum, 161))) +
    (end
      ? grab("drive", 0, x, 383, at(x, 383, car(gold)), 133, 114) +
        at(916, 372, bear(1)) +
        d.places.map((j, i) => at(...pos(i, j), wagon(aqua))).join("")
      : at(x, 383, car(gold)) +
        inventory(d, g, "wagon", pos, () => wagon(aqua), 103, 96))
  );
}
function turntable(q, d, end) {
  const a = d.angle;
  const [x, y] = turnPoint(a, end ? d.travel : 0);
  const [hx, hy] = turnPoint(a, 100);
  return (
    rep(4, (i) => {
      const [u, v] = turnPoint(i, 176);
      return at(
        u,
        v,
        rot(
          i * 90,
          box(-47, -54, 94, 108, i === q.answer ? "#675367" : "#dfa26e", 9) +
            (i === q.answer
              ? path("M-43 -44H35V44H-43", "none", gold, 9)
              : rep(3, (j) => path(`M${-25 + j * 25} -46v92`, "none", ink, 5))),
        ),
      );
    }) +
    dot(539, 237, 125, "#addcd5") +
    dot(539, 237, 94, cream) +
    (end
      ? grab("drive", 0, x, y, at(x, y, rot(a * 90, car())), 134, 134)
      : at(x, y, rot(a * 90, car() + path("M57 -15L84 3L57 19Z", gold))) +
        grab(
          "turn",
          0,
          hx,
          hy,
          dot(hx, hy, 29, gold) + dot(hx, hy, 9, cream),
          88,
          88,
        ))
  );
}
const plank = (k, tilt = 0) =>
  at(
    0,
    66,
    rot(
      tilt,
      box(-13, -134, 26, 134, k ? coral : aqua, 8) + dot(0, -108, 6, cream),
    ),
  );
function dominoes(q, d, end, g) {
  const explore = d.phase === "free";
  const chain = explore || end;
  const trial = !chain && d.attempts > 0;
  const line = trial
    ? [...q.initial, ...d.places.filter((x) => x >= 0)].sort((a, b) => a - b)
    : [];
  const n = d.travel / 22;
  const angles = fallAngles(
    trial ? line : explore ? [0, 1, 2, 3, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7],
    n,
  );
  const tilt = ((angles[0] || 0) * Math.PI) / 180;
  const hx = 196 + 93 * Math.sin(tilt),
    hy = 250 - 93 * Math.cos(tilt);
  const pos = (i, j) => (j < 0 ? [335 + i * 144, 397] : [postX(j), 184]);
  const stand = (j, c) => at(postX(j), 184, plank(c, angles[j] || 0));
  return (
    rail(135, 257, 824) +
    bunny(889, end && n > 7 ? 58 : 97, 76) +
    at(
      961,
      end && n > 7 ? 159 : 182,
      rot(
        end && n > 7 ? 25 : 0,
        path("M-23 8Q-19 -41 0 -32Q22 -37 23 8Z", gold) + dot(0, 15, 6, coral),
      ),
    ) +
    (end && n > 7 ? rep(3, (i) => dot(792 + 24 * i, 57, 7, gold)) : "") +
    (chain
      ? rep(8, (j) =>
          j === 0 || (explore && j === 4)
            ? ""
            : explore && j > 4
              ? at(postX(j), 184, plank(false))
              : stand(j, !explore && !q.initial.includes(j)),
        ) +
        grab(
          "cascade",
          0,
          hx,
          hy,
          stand(0, false) + dot(hx, hy, 23, gold),
          90,
          151,
        )
      : q.initial
          .map((j) =>
            j === 0 && trial
              ? grab(
                  "trial",
                  0,
                  hx,
                  hy,
                  stand(0, false) + dot(hx, hy, 19, gold),
                  82,
                  107,
                )
              : stand(j, false),
          )
          .join("") +
        grab(
          "ruler",
          0,
          d.ruler,
          302,
          box(d.ruler - 50, 282, 100, 40, gold, 5) +
            path(`M${d.ruler - 44} 287V303M${d.ruler + 44} 287V303`, "none"),
          113,
          74,
        ) +
        inventory(
          d,
          g,
          "domino",
          pos,
          (i, j) => plank(true, angles[j] || 0),
          86,
          145,
          (j) => box(postX(j) - 28, 107, 56, 150, "none", 12, cream),
        ))
  );
}
export function trackArt(q, d, g) {
  const end = ["action", "done"].includes(d.phase);
  const bob = Math.cos(d.operations * 2 + d.travel / 20) * 10;
  return (
    box(3, 3, 994, 474, "#f1e0bd", 28, "#ebca96") +
    (q.level === 95 || (q.level === 99 && d.phase === "free")
      ? ""
      : actor(trackStories[q.level].character, 78, 312 + bob, 121)) +
    [paving, fork, treads, arch, train, turntable, dominoes][q.level - 95](
      q,
      d,
      end,
      g,
    )
  );
}
export function trackGuide(q, d, board, step) {
  const items = Array.from(board.querySelectorAll("[data-yard]"));
  if (!items.length) return "";
  const a = items[step % items.length].dataset;
  let x = +a.x,
    y = +a.y;
  let [dx, dy] = {
    stone: [0, -38],
    car: [41, 0],
    lever: [0, d.side ? -37 : 37],
    tire: [q.reverse ? -34 : 34, 0],
    arch: [0, -38],
    wagon: [0, 45],
    turn: [
      -Math.sin((d.angle * Math.PI) / 2) * 37,
      Math.cos((d.angle * Math.PI) / 2) * 37,
    ],
    domino: [0, -38],
    ruler: [45, 0],
    magnet: [d.travel < 158 ? 54 : -54, 0],
    trial: [d.travel > 70 ? -45 : 45, 0],
    cascade: [d.travel > 70 ? -42 : 42, 0],
  }[a.yard] || [37, 0];
  if (a.yard === "probe") {
    dx = 0;
    dy = -40;
  }
  if (a.yard === "drive") {
    if (q.level === 96 || q.level === 98) {
      dx = 0;
      dy = -38;
    }
    if (q.level === 97 && q.reverse) dx = -42;
    if (q.level === 100) [dx, dy] = compass[q.answer].map((v) => v * 39);
  }
  if (a.yard === "walk") {
    const route = trail(q),
      [u, v] = route[d.step + 1] || route[d.step - 1];
    dx = (u - x) * 0.37;
    dy = (v - y) * 0.37;
  }
  if (a.yard === "car" && d.places[+a.index] >= 0) dx = -dx;
  if (
    ["stone", "arch", "wagon", "domino"].includes(a.yard) &&
    d.places[+a.index] >= 0
  )
    dy = -dy;
  return gestureHand(x, y, dx, dy);
}
export function trackCover(level) {
  const icons = [
    stone(0),
    at(0, 0, car(), 1.1),
    at(0, 0, wheel(), 1.3),
    at(-17, 7, archBlock(2), 0.8),
    wagon(aqua, 112),
    dot(0, 0, 64, cream) + rot(-28, car()),
    at(-30, 0, plank(false), 0.8) + at(28, 0, plank(true), 0.8),
  ];
  return `<svg viewBox="0 0 145 145">${at(72, 72, icons[level - 95])}</svg>`;
}
