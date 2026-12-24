import { gestureHand } from "./interaction-art.js";
import {
  moonRabbit,
  nightSky,
  littleCar,
  nightIcons,
  goldStar,
  crescent,
} from "./lantern-art.js";

const ink = "#4c3d63",
  pink = "#ff8789",
  mint = "#66d9c5",
  milk = "#fff1cd",
  yellow = "#ffd465";
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x, y, s, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const box = (x, y, w, h, c, s = ink, r = 22) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`;
const dot = (x, y, r, c, b = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="4"/>`;
const path = (d, c, w = 5, fill = "none", dash = "") =>
  `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
const flag = path("M0 51V-40H60L42 -20L60 2H0", ink, 6, pink);
const glow = dot(0, 0, 57, "#ffe39238") + dot(0, 0, 47, "#ffe3925e");
const button = (role, i, x, y, art, w = 140, h = 140) =>
  `<g data-story="outing-${role}" data-index="${i}">${at(x, y, art)}${box(x - w / 2, y - h / 2, w, h, "transparent", "none")}</g>`;
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function crossed(a, b, c, r) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const u = clamp(
    ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1),
    0,
    1,
  );
  return Math.hypot(a.x + dx * u - c.x, a.y + dy * u - c.y) < r;
}
const butterfly =
  path(
    "M0 -4Q-51 -84 -66 -29Q-70 -5 -42 8Q-49 42 -21 39Q-3 34 0 16Q3 34 21 39Q49 42 42 8Q70 -5 66 -29Q51 -84 0 -4Z",
    ink,
    5,
    pink,
  ) +
  dot(-40, -14, 13, yellow) +
  dot(40, -14, 13, yellow) +
  path("M0 7L-9 -28M0 7L9 -28", ink, 4) +
  box(-8, -12, 16, 43, yellow, ink, 8);
const kite =
  path("M0 41q-39 40 0 73T0 166", milk, 5) +
  at(0, 78, nightIcons[2], 0.5) +
  path("M0 -59L56 -15L0 59L-56 -15Z", ink, 5, yellow) +
  path("M0 -59V59L56 -15H-56Z", milk, 4, pink);
const bubble = dot(0, 0, 33, "#b7edfaab", milk) + dot(-12, -10, 9, "#fff8d9");
const bucket =
  path("M-48 -10H48L35 39H-31Z", ink, 6, yellow) +
  path("M-37 -10Q0 -81 37 -10", milk, 6);
const upArrow = path("M0 23V-24M-18 -6L0 -24L18 -6", ink, 8);
const water =
  path(
    "M12 381Q160 346 300 381T600 381T987 381L987 476Q987 527 932 527H68Q12 527 12 476Z",
    "none",
    0,
    "#3e829e",
  ) +
  each(6, (i) =>
    at(
      105 + i * 155,
      442 + (i % 2) * 28,
      path("M-33 0Q-15 14 0 0T33 0", "#8cd9da", 6),
    ),
  );
const hints = [
  "牵着蝴蝶去花心采蜜，再带它飞回小篮子。",
  "推小车到栏杆前，把黄把手往上提，再推车过去。",
  "拖着风筝穿过每个风圈，再飞到小旗边。",
  "拉着蘑菇左右瞄准泡泡，松手把露珠弹上去。",
  "用手抹开沙子，找出所有贝壳，再把贝壳拖进小桶。",
  "转动月亮，照亮四周的星星。",
  "带着小鱼找齐伙伴，一起游到小旗旁边。",
  "左右拖篮子，接住树上的苹果。",
  "推火车到站，点站台上的小兔上车。都接上再出发。",
];
export const toyLine = (t) => hints[t.flavor];
export function toyJourney(flavor, seed, count) {
  const n = clamp(count, 1, 6);
  const task = { flavor, moves: 0, seed, n, hit: false };
  if ([1, 8].includes(flavor)) {
    const stops = [350 + (seed % 3) * 18, 655 - (seed % 3) * 14];
    return {
      ...task,
      route: "rail",
      stops,
      car: 117,
      open: [false, false],
      lift: [0, 0],
    };
  }
  if (flavor === 3) {
    return {
      ...task,
      route: "bounce",
      targets: [
        234 + (seed % 4) * 24,
        475 + (seed % 3) * 28,
        803 - (seed % 4) * 22,
      ],
      aim: 500,
      lit: [false, false, false],
    };
  }
  const size = flavor === 4 ? Math.max(3, n) : n;
  const points = Array.from({ length: size }, (_, i) => ({
    x: Math.round(254 + ((i + 0.35) * 508) / size),
    y: ((i + seed) % 2 ? 146 : 322) + ((seed + i) % 3) * 18,
  }));
  return {
    ...task,
    route: flavor === 4 ? "shells" : "gather",
    points,
    marks: Array(size).fill(false),
    home: { x: 878, y: seed % 2 ? 306 : 155 },
    cursor: { x: 116, y: 323 },
    revealed: Array(size).fill(false),
  };
}
function filled(d) {
  return d.marks?.every(Boolean);
}
function station(d) {
  return d.open.findIndex((v) => !v);
}
function trainLimit(d) {
  return station(d) < 0 ? 885 : d.stops[station(d)] - 86;
}
export function toyInput(t, d, g, p, release = false) {
  const i = g.index,
    dx = p.x - g.start.x,
    dy = p.y - g.start.y;
  const x = clamp(p.x, 62, 938),
    y = clamp(p.y, 75, 445),
    end = { x, y };
  const oldHits = toyScore(d);
  if (d.route === "gather") {
    if (g.role !== "outing-fly") return;
    if (!g.moved) return;
    const next = {
      x: clamp(t.cursor.x + dx, 63, 938),
      y: clamp(t.cursor.y + dy, 70, 411),
    };
    d.points.forEach((a, j) => {
      if (crossed(d.cursor, next, a, 62)) d.marks[j] = true;
    });
    d.cursor = next;
    d.hit = filled(d) && distance(next, d.home) < 88;
    if (d.hit) d.cursor = { ...d.home };
  } else if (d.route === "rail") {
    if (g.role === "outing-car" && g.moved) {
      d.car = clamp(
        t.car + dx,
        d.flavor === 8 ? 105 + toyScore(t) * 66 : 105,
        trainLimit(d),
      );
      d.hit = d.car > 825;
    } else if (g.role === "outing-gate" && i === station(t)) {
      if (d.flavor === 8) {
        if (release && !g.moved && Math.abs(t.car - trainLimit(t)) < 59)
          d.open[i] = true;
      } else {
        d.lift[i] = clamp(t.lift[i] - dy, 0, 154);
        d.open[i] = d.lift[i] >= 100;
        if (d.open[i]) d.lift[i] = 154;
      }
    }
  } else if (d.route === "bounce") {
    if (g.role !== "outing-bounce") return;
    d.aim = clamp(t.aim + dx * 1.6, 164, 857);
    if (release && g.moved) {
      const hit = d.targets.findIndex((a) => Math.abs(a - d.aim) < 81);
      if (hit >= 0) d.lit[hit] = true;
      d.hit = d.lit.every(Boolean);
    }
  } else if (d.route === "shells") {
    if (g.role === "outing-sand" && g.moved)
      d.points.forEach((a, j) => {
        if (crossed(g.last, end, a, 62)) d.revealed[j] = true;
      });
    if (g.role === "outing-shell" && g.moved) {
      g.ghost = {
        x: clamp(t.points[i].x + dx, 48, 952),
        y: clamp(t.points[i].y + dy, 50, 468),
      };
      g.near = distance(g.ghost, { x: 864, y: 395 }) < 106;
      if (g.near && release) d.marks[i] = true;
    }
    d.hit = filled(d);
  }
  if (oldHits < toyScore(d)) g.justFound = true;
}
export function toyScore(t) {
  if (t.route === "rail") return t.open.filter(Boolean).length;
  if (t.route === "bounce") return t.lit.filter(Boolean).length;
  return t.marks.filter(Boolean).length + t.revealed.filter(Boolean).length;
}
export function toyScene(d, g) {
  const k = d.flavor;
  let s = at(0, 0, nightSky, 1) + water;
  if (d.route === "gather") {
    const item =
      k === 0
        ? nightIcons[0]
        : k === 2
          ? dot(0, 0, 47, "#d7f6ff24", mint)
          : nightIcons[6];
    if (k === 6)
      s += each(6, (i) =>
        at(
          226 + 108 * i,
          419,
          path("M0 4Q-27 -31 0 -84Q27 -31 0 4", mint, 4, "#459680"),
          0.41 + (i % 3) * 0.16,
        ),
      );
    s += d.points
      .map(({ x, y }, i) =>
        at(
          x,
          y,
          (d.marks[i] ? glow : "") +
            item +
            (d.marks[i] ? at(25, -37, goldStar, 0.56) : ""),
        ),
      )
      .join("");
    s += at(
      d.home.x,
      d.home.y,
      (filled(d) ? glow : "") + (k === 0 ? bucket : flag),
    );
    const a = d.cursor;
    const token =
      k === 0 ? butterfly : k === 2 ? kite : at(0, 0, nightIcons[6], 1.6);
    return s + button("fly", 0, a.x, a.y, token, 160, 152);
  }
  if (d.route === "rail") {
    s +=
      path("M65 357H943M65 385H943", "#eed3a8", 13) +
      each(17, (j) => at(87 + j * 51, 369, path("M0 -11V11", "#92715c", 9))) +
      at(886, 276, flag);
    for (const [i, x] of d.stops.entries()) {
      if (k === 8) {
        const active = i === station(d) && Math.abs(d.car - trainLimit(d)) < 59;
        s += at(x, 232, box(-74, -6, 148, 21, "#be936c", ink, 9));
        if (!d.open[i])
          s += button(
            "gate",
            i,
            x,
            168,
            (active ? glow : "") + moonRabbit(97),
            167,
            151,
          );
      } else {
        const y = 292 - d.lift[i];
        s +=
          path(`M${x + 38} 94V389`, "#ba805b", 18) +
          at(x, y, box(-40, -54, 80, 108, d.open[i] ? mint : pink, ink, 15));
        if (!d.open[i])
          s += button(
            "gate",
            i,
            x,
            y,
            dot(0, 0, 39, yellow, ink) + upArrow,
            110,
            150,
          );
      }
    }
    return (
      s +
      button(
        "car",
        0,
        d.car,
        312,
        at(0, 0, littleCar, 1.35) +
          (k === 8
            ? each(toyScore(d), (j) =>
                at(
                  -95 - j * 77,
                  3,
                  at(0, -50, moonRabbit(65)) + at(0, 0, nightIcons[8], 0.93),
                ),
              )
            : at(-6, -64, nightIcons[1], 0.7)),
        150,
        145,
      )
    );
  }
  if (d.route === "bounce") {
    const x = 500 + (d.aim - 500) * 0.37;
    s += each(3, (i) =>
      at(
        d.targets[i],
        139,
        d.lit[i] ? glow + goldStar : at(0, 0, bubble, 1.52),
      ),
    );
    s += path(
      `M${x} 357Q${(x + d.aim) / 2} 201 ${d.aim} 140`,
      milk,
      6,
      "none",
      "8 15",
    );
    return (
      s +
      button(
        "bounce",
        0,
        x,
        395,
        at(0, 0, nightIcons[3], 1.7) + at(0, -102, bubble, 0.86),
        210,
        216,
      )
    );
  }
  s += box(55, 57, 890, 407, "#eab986", "#b37d5e", 45);
  s += button("sand", 0, 500, 260, "", 889, 406);
  for (const [i, { x, y }] of d.points.entries()) {
    if (d.marks[i]) continue;
    if (!d.revealed[i])
      s +=
        '<g pointer-events="none">' +
        at(
          x,
          y,
          box(-59, -32, 118, 64, "#d89c61", "none", 32) +
            path("M-29 -7Q-11 -22 10 -8M5 14L26 6", milk, 6),
        ) +
        "</g>";
    else if (!(g?.role === "outing-shell" && g.index === i && g.moved))
      s += button("shell", i, x, y, nightIcons[4], 108, 102);
  }
  s += at(864, 395, (g?.near ? glow : "") + at(0, 0, bucket, 1.4));
  s += each(toyScore(d) - d.revealed.filter(Boolean).length, (i) =>
    at(840 + (i % 3) * 24, 370 - Math.floor(i / 3) * 27, nightIcons[4], 0.34),
  );
  if (g?.ghost) s += at(g.ghost.x, g.ghost.y - 22, nightIcons[4]);
  return s;
}
export function toyGuide(d) {
  if (d.hit) return "";
  const k = d.flavor;
  if (d.route === "rail") {
    const i = station(d);
    if (i >= 0 && Math.abs(d.car - trainLimit(d)) < 59)
      return gestureHand(
        d.stops[i],
        k === 8 ? 168 : 292 - d.lift[i],
        0,
        k === 8 ? 0 : -97,
        k === 8 ? "tap" : "drag",
      );
    return gestureHand(d.car, 312, 101, 0);
  }
  if (d.route === "bounce")
    return gestureHand(
      500 + (d.aim - 500) * 0.37,
      395,
      d.aim >= 580 ? -99 : 99,
      6,
    );
  const i = d.marks.findIndex((v) => !v),
    p = d.points[i] ?? d.home;
  if (d.route === "shells")
    return d.revealed[i]
      ? gestureHand(p.x, p.y, (864 - p.x) * 0.25, (395 - p.y) * 0.25)
      : gestureHand(p.x - 49, p.y, 96, 0);
  const a = d.cursor,
    k0 = Math.min(1, 100 / Math.max(1, distance(a, p)));
  return gestureHand(a.x, a.y, (p.x - a.x) * k0, (p.y - a.y) * k0);
}
