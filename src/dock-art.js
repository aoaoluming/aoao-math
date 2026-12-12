import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import { dockStories } from "./dock-model.js";
const ink = "#465865",
  cream = "#fff5d8",
  wood = "#d8965c",
  aqua = "#76cbd4",
  leafGreen = "#91c857";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const at = (x, y, body, angle = 0, scale = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
const box = (x, y, w, h, c, r = 12, s = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`;
const dot = (x, y, r, c, s = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`;
const path = (line, c, w = 5, fill = "none") =>
  `<path d="${line}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tool = (role, i, x, y, w, h, body) =>
  `<g data-yard="${role}" data-index="${i}" data-x="${x}" data-y="${y}">${body}<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="transparent"/></g>`;
const actor = (name, x, y, w) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${name === "rabbit" ? rabbit() : dog(name)}</svg>`;
const duck = () =>
  path(
    "M-55 -23 Q-28 -9 -6 -25 Q-8 -70 24 -68 Q57 -66 46 -28 Q60 4 3 4 Q-43 6 -55 -23Z",
    ink,
    4,
    "#ffcc5a",
  ) +
  path("M44 -48l23 8 -23 7", ink, 3, "#f29857") +
  dot(26, -48, 4, ink) +
  path("M-24 -16Q-10 2 9 -16", ink, 4, "#eda742");
const scoop = () =>
  path("M-29 -5L-78 -43", ink, 15) +
  path("M-29 -5L-78 -43", wood, 8) +
  path("M-40 -9Q0 56 40 -9Z", ink, 4, "#eeb565") +
  path("M-37 -10Q0 -28 37 -10Q0 5 -37 -10Z", ink, 3, aqua);
const scene = `<rect width="1000" height="480" rx="30" fill="#d8f1ef"/>${dot(87, 76, 38, "#ffd67c", "#ffe19a")}${path("M0 193Q133 65 283 173T590 185T1000 161V450H0", "#b4d893", 2, "#b4d893")}${box(0, 234, 1000, 246, "#8ad6df", 26, "none")}${many(16, (i) => at((i % 8) * 119 + 52, 268 + Math.floor(i / 8) * 171 + (i % 3) * 9, path("M-25 0q12 9 25 0t25 0", "#c7f4ee", 4)))}`;
function lift(q, d, g, active) {
  const y = 403 - d.water * 45,
    h = 403 - q.answer * 45;
  const drag = g?.moved;
  const bucket =
    box(170, 290, 191, 122, "#bf865e", 27) +
    box(159, 279, 212, 43, aqua, 22) +
    box(176, 357, 177, 16, "#f1cd7e");
  const tank =
    box(407, 88, 360, 331, "#d4f1f1", 21) +
    many(d.water, (i) =>
      box(410, 358 - i * 45, 354, 44, "#62c4dc", 6, "#a9ebed"),
    ) +
    many(7, (i) => path(`M415 ${403 - i * 45}h37`, ink, 5));
  const pier =
    box(806, h, 22, 414 - h, wood) +
    box(922, h, 22, 414 - h, wood) +
    box(768, h - 7, 208, 18, "#f3bf7c", 7) +
    many(4, (i) => dot(800 + 45 * i, h + 2, 2, ink));
  const bird = at(535 + d.travel, y, duck());
  if (active)
    return (
      bucket +
      tank +
      pier +
      tool("duck", 0, 535 + d.travel, y - 29, 146, 104, bird)
    );
  return (
    bucket +
    tank +
    (d.phase === "math" ? pier : "") +
    bird +
    (d.water
      ? tool(
          "return",
          0,
          678,
          y - 6,
          137,
          109,
          drag && g.role === "return" ? "" : at(678, y - 6, scoop()),
        )
      : "") +
    tool(
      "scoop",
      0,
      276,
      259,
      166,
      108,
      drag && g.role === "scoop"
        ? ""
        : at(276, 259, '<g transform="scale(-1 1)">' + scoop() + "</g>"),
    ) +
    (drag
      ? at(
          g.x,
          g.y,
          g.role === "scoop"
            ? '<g transform="scale(-1 1)">' + scoop() + "</g>"
            : scoop(),
        )
      : "")
  );
}
const games = [lift, pipes, harvest, raft, music, ferry, ripple];
export function dockArt(q, d, g) {
  const active = ["action", "done"].includes(d.phase),
    name = dockStories[q.level].character;
  const w = name === "dad" ? 151 : 125;
  return (
    scene +
    actor(name, 9, 240 - (g?.moved ? 18 : 0), w) +
    games[q.level - 81](q, d, g, active)
  );
}
export function dockCover(level) {
  const icons = [
    at(66, 96, duck()),
    path("M35 24V97H119", ink, 45) +
      path("M35 24V97H119", aqua, 36) +
      leaf(103, 94),
    mesh(10, 65, 125, 63) + leaf(71, 44, true),
    boxLoad(69, 49) + cork(69, 104),
    dot(70, 69, 56, cream) + hammer(52, 59, 2) + hammer(95, 77, 1),
    guest(69, 49) + bowl(69, 101),
    dot(70, 70, 53, aqua) +
      dot(70, 70, 32, "none", cream) +
      dot(70, 70, 13, "none", cream),
  ];
  return `<svg viewBox="0 0 145 145">${icons[level - 81]}</svg>`;
}
export function dockGuide(q, d, board, step) {
  const active = d.phase === "action";
  const math = d.phase === "math";
  let [role, dx, dy] = (
    active
      ? [
          ["duck", 60, 0],
          ["paper", 57, 0],
          ["net", 53, 0],
          ["car", 52, 0],
          ["wheel", 50, 22],
          ["boat", 0, -56],
          ["drum", 0, 0],
        ]
      : [
          ["scoop", 55, -22],
          ["pipe", 0, 0],
          ["boatLeaf", 0, -54],
          ["cork", 0, -49],
          math ? ["mallet", 0, 0] : ["wheel", 50, 22],
          ["bowl", 0, -46],
          ["pool", 0, 0],
        ]
  )[q.level - 81];
  if (role === "pool" && math && d.seen.every(Boolean)) {
    role = "record";
    dy = -43;
  }
  if (role === "mallet" && step % 2 === 0 && !d.mallets.every(Boolean)) {
    // Both samples move the same distance, independently of the hidden pattern.
    return gestureHand(462, 368, 0, -43) + gestureHand(658, 368, 0, -43);
  }
  if (role === "mallet" && step % 4 === 3 && !d.mallets.every(Boolean)) {
    role = "spare";
    dy = -52;
  }
  if (role === "scoop" && math && step === 0 && d.water) {
    const other = board.querySelector('[data-yard="return"]');
    return (
      gestureHand(276, 259, 0, -23) +
      gestureHand(+other.dataset.x, +other.dataset.y, 0, -23)
    );
  }
  if (role === "scoop" && d.water && (step % 2 || d.water === 6)) {
    role = "return";
    dx = -54;
    dy = 20;
  }
  if (role === "boatLeaf" && math && (step % 2 || d.out.some(Boolean))) {
    dx = dy = 0;
  }
  let els = [...board.querySelectorAll(`[data-yard="${role}"]`)];
  const first = els.find((el) => {
    const i = +el.dataset.index;
    if (role === "boatLeaf") return !d.out[i] && !d.marks.includes(i);
    if (role === "pool") return !d.seen[i];
    if (role === "drum") return d.beats[i] < q.hits[i];
    if (role === "boat") return d.boats[i] < 145;
    if (["bowl", "record", "cork"].includes(role)) return d.places[i] === -1;
    if (role === "mallet") return !d.mallets[i];
    if (role === "spare") return i === Math.floor(step / 2) % 2;
    return true;
  });
  if (!first) return "";
  if (role === "wheel") {
    const r = (d.rotation * Math.PI) / 180;
    return gestureHand(
      503 + 175 * Math.sin(r),
      233 - 175 * Math.cos(r),
      52 * Math.cos(r),
      52 * Math.sin(r),
    );
  }
  return gestureHand(
    +first.dataset.x,
    +first.dataset.y,
    dx,
    dy,
    dx || dy ? "drag" : "tap",
  );
}
function leaf(x, y, spot = false) {
  return at(
    x,
    y,
    path("M-34 17Q-30 -31 35 -19Q28 27 -34 17Z", "#49765d", 4, leafGreen) +
      path("M-38 22L22 -10", "#528360", 4) +
      (spot ? dot(-8, -5, 10, cream) : ""),
  );
}
function pipes(q, d, g, active) {
  let body = "";
  const top = q.inlet ? 350 : 110,
    end = q.outlet ? 350 : 110;
  const tube = (line) =>
    path(line, ink, 76) + path(line, "#8eccc9", 66) + path(line, "#e4f6da", 42);
  body +=
    tube(`M247 ${top}L247 ${q.inlet ? 314 : 146}`) +
    tube(`M727 ${end}L727 ${q.outlet ? 314 : 146}`);
  body +=
    box(175, top - 38, 144, 76, wood, 25) +
    box(656, end - 38, 142, 76, wood, 25);
  for (let i = 0; i < 3; i++) {
    const x = 247 + 240 * i;
    const joint = at(
      x,
      230,
      tube(i === 1 ? "M-114 0H114" : "M0 -114V-42Q0 0 42 0H114") +
        (active
          ? ""
          : dot(0, 0, 27, "#efb959") +
            path("M-10 -5Q4 -22 14 -3L21 -9M14 -3L6 -7", ink, 4)),
      d.turns[i] * 90,
    );
    body += active ? joint : tool("pipe", i, x, 230, 229, 229, joint);
  }
  const t = (d.travel / 510) * 720,
    x = 247 + Math.min(480, Math.max(0, t - 120)),
    y =
      t < 120
        ? top + ((230 - top) * t) / 120
        : t > 600
          ? 230 + ((end - 230) * (t - 600)) / 120
          : 230;
  return (
    body + (active ? tool("paper", 0, x, y, 117, 111, leaf(x, y)) : leaf(x, y))
  );
}
const mesh = (x, y, w, h) =>
  box(x, y, w, h, "#ffebc5", 22) +
  many(Math.floor(w / 36) - 1, (i) =>
    path(`M${x + 22 + 36 * i} ${y + 7}l14 ${h - 14}`, "#cd9966", 3),
  ) +
  path(`M${x + 8} ${y + h / 2}H${x + w - 8}`, "#cd9966", 4);
function harvest(q, d, g, active) {
  const n = q.spots.length;
  let body = mesh(186, 56, 737, 119) + path("M200 205H909", cream, 5);
  let rest = 0;
  if (active)
    body +=
      box(915, 237, 36, 184, wood) +
      tool(
        "net",
        0,
        195 + d.travel,
        330,
        117,
        204,
        at(
          195 + d.travel,
          330,
          path("M18 -79Q-46 0 18 79", ink, 14) +
            path("M18 -79Q-46 0 18 79", cream, 8) +
            path("M-10 0H-51", ink, 18),
        ),
      );
  for (let i = 0; i < n; i++) {
    const out = d.out[i],
      floating = i * 119 + 551 - (n - 1) * 59.5;
    const x =
      active && !out
        ? Math.min(901, 268 + d.travel + (rest % 2) * 87)
        : floating;
    const y = out
      ? 113
      : active
        ? 273 + Math.floor(rest++ / 2) * 111
        : 300 + 56 * (i % 2);
    if (g?.role === "boatLeaf" && g.index === i && g.moved) continue;
    const object =
      `<g data-boat="${i}" opacity="${out ? 0.52 : 1}">${leaf(x, y, q.spots[i])}</g>` +
      (out
        ? path(`M${x - 31} ${y - 33}l62 66`, "#6c6053", 5)
        : d.phase === "math"
          ? dot(x, y + 38, 10, d.marks.includes(i) ? "#ffbd40" : "none", cream)
          : "");
    body += active ? object : tool("boatLeaf", i, x, y, 111, 103, object);
  }
  return (
    body +
    (g?.role === "boatLeaf" && g.moved ? leaf(g.x, g.y, q.spots[g.index]) : "")
  );
}
const cork = (x, y) =>
  at(
    x,
    y,
    box(-35, -20, 70, 40, "#e6b66f", 17) +
      path("M-13 -16V16M12 -16V16", "#986645", 4),
  );
const bowl = (x, y) =>
  at(
    x,
    y,
    path("M-35 -9Q-30 25 0 25T35 -9Z", ink, 4, cream) +
      `<ellipse cy="-9" rx="35" ry="13" fill="#efb253" stroke="${ink}" stroke-width="4"/>` +
      dot(-8, -9, 5, leafGreen, "none"),
  );
const boxLoad = (x, y) =>
  at(
    x,
    y,
    box(-32, -33, 64, 65, "#efb173", 7) +
      path("M-22 -23L22 22M22 -23L-22 22", "#b5774e", 5),
  );
const guest = (x, y) =>
  at(
    x,
    y,
    dot(-15, -24, 12, cream) +
      dot(15, -24, 12, cream) +
      dot(0, 0, 29, cream) +
      dot(-9, -4, 2, ink) +
      dot(9, -4, 2, ink) +
      dot(0, 6, 4, "#f39577"),
  );
const middle = (i) => 361 + i * 394;
const row = (cx, index, n, step = 88) => cx + (index - (n - 1) / 2) * step;
function supply(d, g, active, role, draw, yFor) {
  let body = active ? "" : box(165, 340, 791, 100, "#fae6b9", 36);
  d.places.forEach((side, i) => {
    if (g?.moved && g.role === role && g.index === i) return;
    if (active && side < 0) return;
    const siblings = d.places.filter((v) => v === side).length,
      index = d.places.slice(0, i).filter((v) => v === side).length;
    const x =
      side < 0
        ? row(558, i, d.places.length)
        : row(middle(side), index, siblings);
    const y = side < 0 ? 390 : yFor(side, index, siblings);
    const item = draw(x, y);
    body += active
      ? item +
        (role === "record" && index < d.beats[side]
          ? dot(x, y, 11, "#ffe08b")
          : "")
      : tool(role, i, x, y, 84, 79, item);
  });
  return body + (g?.moved && g.role === role ? draw(g.x, g.y) : "");
}
function raft(q, d, g, active) {
  const gaps = q.counts.map(
    (n, i) => n - d.places.filter((v) => v === i).length,
  );
  const h = (i) => 190 + gaps[i] * 14,
    angle = (gaps[1] - gaps[0]) * 2.04;
  let body = at(
    558,
    (h(0) + h(1)) / 2,
    box(-394, -13, 788, 26, wood, 10),
    angle,
  );
  if (active)
    body +=
      box(166, 83, 784, 19, wood, 7) +
      box(172, 96, 19, 79, wood, 5) +
      box(925, 96, 19, 79, wood, 5);
  body += many(2, (i) =>
    many(q.counts[i], (j) =>
      boxLoad(row(middle(i), j, q.counts[i]), active ? 48 : h(i) - 47),
    ),
  );
  body += supply(d, g, active, "cork", cork, (i) => h(i) + 38);
  if (active) {
    const x = 217 + d.travel;
    body +=
      box(158, 177, 794, 26, wood, 9) +
      tool(
        "car",
        0,
        x,
        139,
        151,
        110,
        at(
          x,
          139,
          box(-55, -16, 110, 45, "#ef9867") +
            box(-26, -41, 64, 34, "#f8d77d") +
            dot(-31, 32, 15, ink) +
            dot(31, 32, 15, ink),
          0,
          0.8,
        ),
      );
  }
  return body;
}
function ferry(q, d, g, active) {
  const boatY = (i) => (active ? 380 - d.boats[i] : 231);
  let body = many(2, (i) => {
    const x = middle(i),
      y = boatY(i);
    const boat = at(
      x,
      y,
      path("M-187 2H187L143 55H-143Z", ink, 5, i ? "#da876d" : "#549b9d") +
        dot(0, 32, 15, cream) +
        path("M-172 6H172", cream, 5),
    );
    return (
      box(x - 173, 99, 346, 39, wood, 9) +
      many(q.counts[i], (j) => guest(row(x, j, q.counts[i]), 72)) +
      (active ? tool("boat", i, x, y, 377, 135, boat) : boat)
    );
  });
  return (
    body +
    `<g pointer-events="${active ? "none" : "auto"}">${supply(d, g, active, "bowl", bowl, (i) => boatY(i) - 23)}</g>`
  );
}
function hammer(x, y, size) {
  return at(
    x,
    y,
    path("M0 -3V28", wood, 12) +
      dot(0, -9, size === 1 ? 12 : 25, size === 1 ? "#e9c379" : "#de815b"),
  );
}
function music(q, d, g, active) {
  const math = d.phase === "math",
    pattern = math
      ? q.pattern
      : active
        ? [...q.pattern, ...d.mallets]
        : [1, 2, 1, 2, 1, 2];
  if (math)
    return (
      box(218, 323, 685, 95, wood, 22) +
      many(2, (j) =>
        tool(
          "spare",
          j,
          462 + 196 * j,
          368,
          153,
          90,
          box(390 + 196 * j, 328, 144, 83, cream) +
            hammer(462 + 196 * j, 368, j + 1),
        ),
      ) +
      (g?.role === "spare" && g.moved && !g.snapped
        ? hammer(g.x, g.y, g.index + 1)
        : "") +
      many(pattern.length + 2, (i) => {
        const x = row(564, i, pattern.length + 2, 85),
          j = i - pattern.length,
          sz = j < 0 ? pattern[i] : d.mallets[j];
        const slot =
          box(x - 39, 170, 78, 133, j < 0 ? "#f4dcac" : "#fffbeb", 17) +
          (sz ? hammer(x, 229, sz) : dot(x, 259, 13, "#c09d71"));
        return j < 0 ? slot : tool("mallet", j, x, 234, 84, 159, slot);
      })
    );
  const wheel =
    dot(0, 0, 149, "#ffebbe") +
    many(pattern.length, (i) =>
      at(
        0,
        0,
        path("M0 0V-110", wood, 14) + hammer(0, -116, pattern[i]),
        (i * 360) / pattern.length,
      ),
    ) +
    dot(0, 0, 38, "#83b7aa") +
    dot(0, -181, 27, "#ffcb61");
  return (
    box(692, 165, 93, 157, wood, 29) +
    box(677, 213, 122, 33, "#ffe8b8") +
    tool("wheel", 0, 503, 233, 408, 415, at(503, 233, wheel, d.rotation))
  );
}
function ripple(q, d, g, active) {
  let body = many(2, (i) => {
    const x = middle(i),
      n = q.hits[i];
    if (active)
      return tool(
        "drum",
        i,
        x,
        151,
        323,
        190,
        box(x - 144, 91, 288, 128, i ? "#e5956d" : "#d8a85e", 38) +
          `<ellipse cx="${x}" cy="124" rx="143" ry="66" fill="${d.beats[i] % 2 ? "#ffe098" : cream}" stroke="${ink}" stroke-width="6"/>`,
      );
    const pool =
      box(x - 175, 48, 350, 155, "#66c6da", 66) +
      path(`M${x - 156} 142h312`, "#c6f8ed", 4);
    const traces = d.seen[i]
      ? many(n, (j) => {
          const tx = row(x, j, n, 74);
          const pulse = d.pool === i && g === null && d.playPulse;
          return (
            `<g>${pulse ? `<animate attributeName="opacity" values="0;0;1" keyTimes="0;0.92;1" dur="${0.4 + j * 0.54}s" fill="freeze"/>` : ""}${path(`M${tx - 19} 93q-14 -32 9 -12q10 -40 20 0q23 -20 9 12Z`, cream, 3, "white")}</g>` +
            (pulse
              ? `<circle cx="${x}" cy="149" r="0" fill="none" stroke="white" stroke-width="6"><animate attributeName="r" values="0;53;0" keyTimes="0;0.95;1" begin="${j * 0.54}s" dur=".42s"/></circle>`
              : "")
          );
        })
      : "";
    return (
      tool("pool", i, x, 126, 350, 161, pool + traces) +
      box(x - 175, 226, 350, 92, "#f9e2b5", 21)
    );
  });
  return (
    body +
    (active
      ? many(2, (i) => box(middle(i) - 175, 226, 350, 92, "#f9e2b5", 21))
      : "") +
    (d.phase === "free"
      ? ""
      : supply(d, g, active, "record", leaf, (i, j) => 272))
  );
}
