import { dog, rabbit } from "./art.js";
import { gestureHand } from "./interaction-art.js";
import { courtyardStories } from "./courtyard-model.js";
import {
  center,
  corner,
  tray,
  sock,
  rodStart,
  cartX,
} from "./courtyard-play.js";
const colors = ["#e59c74", "#6b9fb6", "#a1b66a", "#bb819b", "#dbb853"];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const at = (x, y, body, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
const box = (x, y, w, h, c, r = 14, stroke = "#67594f") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="4"/>`;
const dot = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (x, y, u, v, color = "#806344", width = 7) =>
  `<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-linecap="round" stroke-width="${width}"/>`;
const tool = (role, index, x, y, w, h, body) =>
  `<g data-yard="${role}" data-index="${index}" data-x="${x}" data-y="${y}">${body}<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="transparent"/></g>`;
const arrow = (x, y, deg = 0) =>
  at(
    x,
    y,
    '<path d="M-24 0H24M10-14L24 0L10 14" fill="none" stroke="#48736e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
    deg,
  );
const cloth = (x, y, i, w = 112, h = 104) =>
  at(
    x,
    y,
    box(-w / 2, 0, w, h, colors[i % 5], 8) +
      line(10 - w / 2, h - 18, w / 2 - 10, h - 18, "#fdf1ce", 6),
  );
const woodClip = (x, y) =>
  at(
    x,
    y,
    '<path d="M-15-27L-4-29 8 24 1 32Z" fill="#f6cc82" stroke="#73513e" stroke-width="4"/><path d="M15-27L4-29-8 24-1 32Z" fill="#db9a59" stroke="#73513e" stroke-width="4"/><circle r="7" fill="#fff4cb" stroke="#745d49" stroke-width="4"/>',
  );
const drop = (x, y) =>
  at(
    x,
    y,
    '<path d="M0-20Q-27 9-11 17Q0 25 11 17Q27 9 0-20Z" fill="#64b7d6" stroke="#377a9d" stroke-width="3"/><circle cx="-5" cy="6" r="4" fill="white"/>',
  );
const sockArt = (x, y, type, open = true) =>
  at(
    x,
    y,
    `<path d="M-29-55H22V4Q66 8 47 38Q37 50-25 43Z" stroke="#79534c" stroke-width="4" fill="#d88f83"/>${box(-35, -59, 64, 22, "#ffdfa4", 7)}${open ? (type ? dot(-4, -8, 13, "#fff4d2") : line(-22, -9, 15, -9, "#fff4d2", 10)) : ""}`,
  );
const leaf = (x, y) =>
  at(
    x,
    y,
    '<path d="M-29 19Q-35-28 30-20Q28 31-29 19Z" fill="#92b968" stroke="#536e46" stroke-width="4"/><path d="M-31 21L16-11" stroke="#556c3d" stroke-width="4"/>',
  );
const ring = (x, y) =>
  at(
    x,
    y,
    '<circle r="29" stroke="#914f43" stroke-width="12" fill="#fbd49c"/><circle r="13" fill="#f3ebcd"/><path d="M0 33l-12 24M0 33v27M0 33l12 24" stroke="#c37556" stroke-width="6" stroke-linecap="round"/>',
  );
const actor = (name, x, y, w) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${name === "rabbit" ? rabbit() : dog(name)}</svg>`;

function laundry(q, d, g) {
  const free = d.phase === "free",
    math = d.phase === "math",
    x = 808 + d.spread;
  const wave = free || math ? 0 : d.opening;
  const top = 136 + wave * 0.46;
  let body =
    box(140, 84, 22, 240, "#b1855e") + box(x - 10, 84, 20, 240, "#b1855e");
  body += `<path d="M151 109L215 ${top}H${x - 60}L${x} 109" fill="none" stroke="#775743" stroke-width="7"/>`;
  if (!math && !free)
    body += actor("bingo", 338 + wave * 2, 170 + Math.abs(wave) * 0.4, 135);
  body += repeat(q.count, (i) => {
    const cx = center(q, d, i);
    const w = free ? Math.min(112, 68 + d.spread * 0.55) : 112;
    const bx = free ? 490 + (cx - 490) * (0.48 + d.spread * 0.005) : cx;
    const folds =
      free && d.spread < 65
        ? line(bx - 17, top + 9, bx - 17, top + 91, "#fff3cd", 4) +
          line(bx + 18, top + 8, bx + 18, top + 94, "#fff3cd", 4)
        : "";
    return `<g transform="translate(0 ${top}) skewX(${wave / 4}) translate(0 ${-top})">${cloth(bx, top, i, w)}${folds}</g>`;
  });
  if (free)
    return (
      body +
      tool(
        "post",
        0,
        x,
        213,
        78,
        257,
        box(x - 30, 171, 60, 92, "#ffd693", 16) +
          arrow(x, 139, d.spread > 75 ? 180 : 0),
      )
    );
  if (math) body += box(148, 310, 650, 108, "#cb9f70", 28);
  else
    body += tool(
      "rope",
      0,
      x,
      221 + wave,
      88,
      136,
      line(x, 107, x, 217 + wave) +
        ring(x, 221 + wave) +
        arrow(x - 65, 221 + wave, 90),
    );
  body += repeat(q.answer + 1, (i) => {
    const attached = Number.isInteger(d.placements[i]);
    if (!attached && !math) return "";
    const pos = attached ? corner(q, d, d.placements[i]) : tray(i);
    if (g?.role === "peg" && g.index === i && g.moved) return "";
    if (!math) return woodClip(pos.x, top);
    return tool(
      "peg",
      i,
      pos.x,
      attached ? top : pos.y,
      64,
      76,
      woodClip(pos.x, attached ? top : pos.y),
    );
  });
  if (g?.role === "peg" && g.moved) body += woodClip(g.x, g.y);
  return body;
}

function sponge(q, d) {
  if (d.phase === "action" || d.phase === "done") {
    const x = 755 - d.opening;
    const poured =
      d.phase === "done"
        ? d.cups[0]
        : Math.min(d.cups[0], Math.floor(d.opening / 34));
    return (
      box(230, 184, 315, 65, "#d4aa77") +
      repeat(d.actions ? 0 : Math.max(0, 4 - Math.floor(d.opening / 33)), (i) =>
        dot(283 + 65 * i, 213, 13, "#845842"),
      ) +
      tool(
        "cup",
        0,
        x,
        145,
        136,
        154,
        at(
          x,
          145,
          box(-56, -56, 112, 112, "#b7dce1") +
            repeat(d.cups[0] - poured, (i) =>
              drop(-30 + (i % 3) * 31, 24 - 49 * Math.floor(i / 3)),
            ),
          -d.opening * 0.24,
        ),
      ) +
      (d.opening > 95
        ? repeat(poured, (i) => drop(x - 75 - i * 39, 188 + i * 29))
        : "") +
      (d.phase === "done" ? "" : arrow(651, 85, 180))
    );
  }
  const x = 350 + d.side * 320;
  return (
    repeat(2, (i) => {
      const cx = 350 + i * 320;
      return (
        box(cx - 97, 165, 194, 222, "#e6f7f3", 26, "#679a9c") +
        repeat(d.cups[i], (j) =>
          tool(
            "drop",
            i,
            cx - 42 + (j % 2) * 84,
            346 - Math.floor(j / 2) * 63,
            68,
            60,
            drop(cx - 42 + (j % 2) * 84, 346 - Math.floor(j / 2) * 63),
          ),
        )
      );
    }) +
    tool(
      "sponge",
      0,
      x,
      87,
      192,
      108,
      box(x - 89, 47, 178, 78, "#f7d372", 24) +
        repeat(6, (i) =>
          dot(x - 58 + 55 * (i % 3), 72 + 30 * Math.floor(i / 3), 8, "#d8a145"),
        ),
    ) +
    (d.phase === "math"
      ? ""
      : arrow(x < 500 ? x + 142 : x - 142, 86, x < 500 ? 0 : 180))
  );
}
function socks(q, d, g) {
  if (d.phase === "action" || d.phase === "done") {
    const x = 761 - d.distance;
    return (
      tool(
        "roll",
        0,
        x,
        321,
        154,
        151,
        at(
          x,
          321,
          box(-63, -53, 126, 106, "#d77872", 42) +
            dot(0, 0, 40, "#f7ceaa") +
            dot(0, 0, 21, "#b26c56"),
          -d.distance,
        ),
      ) + arrow(x - 95, 317, 180)
    );
  }
  const math = d.phase === "math";
  let body = math
    ? box(180, 309, 508, 104, "#f1dbb9") +
      box(744, 278, 188, 151, "#c89965", 35) +
      line(740, 303, 934, 303, "#8e6343", 13)
    : "";
  if (d.pair.length) {
    const x = sock(d.pair[1]).x;
    body += at(
      x,
      202,
      box(-91, -63, 182, 123, "#d47868", 58) +
        dot(0, 0, 51, "#f1b299") +
        dot(0, 0, 37, "#d88673"),
    );
  }
  for (let i = 0; i < 3; i++) {
    if (g?.role === "sock" && g.moved && g.index === i) continue;
    const p = sock(i);
    if (d.single === i) {
      p.x = 833;
      p.y = 354;
    }
    if (d.pair.includes(i)) {
      p.x = sock(d.pair[1]).x + (d.pair[0] === i ? -34 : 34);
    }
    const rolled = d.pair.includes(i);
    const art = rolled
      ? dot(p.x, p.y, 29, "#cc786b") +
        (q.socks[i]
          ? dot(p.x, p.y, 12, "#fff3d7")
          : line(p.x - 16, p.y, p.x + 16, p.y, "#fff3d7", 9))
      : sockArt(p.x, p.y, q.socks[i], d.exposed.includes(i));
    body += tool(
      math ? "sock" : "cuff",
      i,
      p.x,
      p.y,
      rolled ? 67 : 116,
      143,
      art,
    );
  }
  if (g?.role === "sock" && g.moved)
    body += sockArt(g.x, g.y, q.socks[g.index]);
  return body;
}
function towel(q, d) {
  const action = d.phase === "action" || d.phase === "done";
  const sample =
    d.phase === "math"
      ? repeat(q.lengths[q.answer], (i) =>
          cloth(500 + (i - (q.lengths[q.answer] - 1) / 2) * 78, 18, 1, 74, 59),
        )
      : "";
  const rain = action
    ? repeat(12, (i) => drop(130 + i * 70, 32 + (i % 2) * 23))
    : "";
  const mom = action
    ? actor(
        "chilli",
        rodStart(q, q.answer) + q.lengths[q.answer] * 39 - 72,
        209,
        155,
      )
    : "";
  return (
    sample +
    rain +
    repeat(2, (i) => {
      if (action && i !== q.answer) return "";
      const length = q.lengths[i],
        x = rodStart(q, i),
        y = action ? 118 : 108 + i * 184,
        w = d.widths[i];
      const ticks = repeat(length, (j) =>
        box(x + 78 * j, y, 78, 30, "#deb77a", 5),
      );
      const tape = repeat(Math.ceil(w / 78), (j) =>
        box(
          x + j * 78,
          y + 34,
          Math.min(78, w - j * 78),
          action ? 98 : 74,
          colors[1],
          4,
        ),
      );
      const choose =
        d.phase === "math"
          ? tool(
              "rod",
              i,
              x - 69,
              y + 50,
              95,
              110,
              box(
                x - 105,
                y + 11,
                74,
                82,
                d.choice === i ? "#efbd62" : "#fff5d7",
                22,
              ) +
                cloth(x - 68, y + 26, 1, 43, 52) +
                dot(x - 68, y + 22, 5, "#825c45"),
            )
          : "";
      return (
        tool("rodSurface", i, x + length * 39, y + 15, length * 78, 60, ticks) +
        tape +
        choose +
        tool(
          "towel",
          i,
          x + w,
          y + 72,
          70,
          116,
          box(x + w - 17, y + 24, 34, 94, "#ef9666", 15),
        )
      );
    }) +
    mom +
    (d.phase === "action" ? arrow(825, 181) : "")
  );
}
function patches(q, d) {
  if (d.phase === "action" || d.phase === "done") {
    const lift = d.actions && !d.opening ? 135 : d.opening;
    return (
      actor("rabbit", 395, 240 - lift, 166) +
      box(282, 280, 424, 150, "#6d9fad", 35) +
      tool(
        "puppet",
        0,
        493,
        286,
        156,
        88,
        box(422, 260, 142, 50, "#ebc386", 22),
      ) +
      arrow(623, 221, 270)
    );
  }
  const shape =
    '<path d="M-82 57L0-92 80 57Z" stroke-width="5" stroke-linejoin="round"/>';
  return repeat(2, (i) => {
    const x = 352 + i * 322;
    const hole = at(
      x,
      230,
      `<g fill="#66534f" stroke="#603d35">${shape}</g>`,
      q.answer[i] * 90,
    );
    const angle = d.angles[i] * 90;
    const fabric = at(
      x,
      230,
      `<g fill="${colors[i]}" stroke="#705b55">${shape}</g>` +
        dot(0, -80, 23, "#ffdf83") +
        dot(0, 0, 9, "#fff5d7"),
      angle,
    );
    return (
      box(x - 135, 89, 270, 282, "#d8c1a1", 46) +
      hole +
      tool("patch", i, x, 230, 246, 246, fabric)
    );
  });
}
function flags(q, d, g) {
  if (d.phase === "action" || d.phase === "done") {
    const length = d.actions && !d.opening ? 154 : d.opening;
    return (
      actor("rabbit", 406, 249, 173) +
      box(264, 35, 469, 30 + length * 0.86, "#80b19e") +
      tool(
        "shade",
        0,
        651,
        81 + length * 0.86,
        142,
        86,
        box(590, 52 + length * 0.86, 122, 53, "#e9bb6e"),
      ) +
      arrow(788, 127, 90)
    );
  }
  const math = d.phase === "math";
  const dir = math
    ? d.gust
      ? q.answer[d.gust - 1] * 2 - 1
      : 0
    : d.opening / 120;
  const wheel = at(
    490,
    116,
    repeat(4, (i) => at(0, 0, box(-17, -67, 34, 62, colors[i], 15), 90 * i)) +
      dot(0, 0, 15, "#875e44"),
    dir * 88,
  );
  let body =
    tool(math ? "gust" : "fan", 0, 490, 116, 162, 158, wheel) +
    line(732, 60, 732, 223) +
    `<path d="M732 60l${dir * 127} ${dir ? 16 : 103}l${dir ? -dir * 30 : 34} 20L732 110Z" fill="#d2765f" stroke="#925449" stroke-width="4"/>`;
  if (!math) return body;
  body += repeat(d.gust, (j) => dot(463 + j * 49, 213, 13, "#84674d"));
  body += repeat(
    2,
    (i) =>
      box(192 + i * 326, 270, 280, 124, "#f6e4c7", 30) +
      arrow(332 + i * 326, 243, i ? 0 : 180),
  );
  return (
    body +
    repeat(2, (i) => {
      if (g?.role === "leaf" && g.index === i && g.moved) return leaf(g.x, g.y);
      const side = d.records[i],
        x = side === null ? 214 + i * 94 : 281 + side * 326 + i * 97,
        y = side === null ? 134 : 334;
      return tool(
        "leaf",
        i,
        x,
        y,
        84,
        78,
        leaf(x, y) +
          repeat(i + 1, (j) => dot(x - 7 + j * 14, y + 30, 5, "#69544e")),
      );
    })
  );
}
function cart(q, d) {
  const x = cartX(d),
    math = d.phase === "math";
  const gate =
    box(639, 65, 32, 274, "#ab7957") +
    box(895, 65, 32, 274, "#ab7957") +
    box(631, 56, 303, 40, "#dfb679");
  const clothes = repeat(q.count, (i) => {
    const cx = x + (i - (q.count - 1) / 2) * 57;
    const selected = d.marks.includes(i);
    const shirt = at(
      cx,
      213,
      '<path d="M-10-45L-24-36-25-13-17-10-17 37H17V-10L25-13 24-36 10-45Q0-30-10-45Z" fill="' +
        colors[i] +
        '" stroke="#705649" stroke-width="3"/>' +
        line(-11, 26, 11, 26, "#fff4d6", 4),
      d.turned ? 0 : -23,
    );
    const mark = selected
      ? dot(cx, 143, 15, "#f6cf6e") + dot(cx, 143, 8, "#fff4da")
      : math && d.turned
        ? `<circle cx="${cx}" cy="143" r="14" fill="#fff9df" stroke="#9a8252" stroke-width="3"/>`
        : "";
    return math || d.phase === "free"
      ? tool("turn", i, cx, 205, 56, 124, shirt + mark)
      : shirt;
  });
  const basket =
    box(x - 135, 248, 272, 75, "#d7a474", 23) +
    dot(x - 80, 337, 25, "#5b6463") +
    dot(x + 84, 337, 25, "#5b6463") +
    line(x - 128, 262, x - 171, 232);
  const curtain = repeat(5, (i) =>
    box(
      663 + i * 46,
      96,
      46,
      150 - Math.max(0, Math.min(90, d.distance - 212)),
      i % 2 ? "#eab29b" : "#e99679",
      12,
    ),
  );
  return (
    gate +
    curtain +
    (math ? basket : tool("cart", 0, x, 293, 349, 120, basket)) +
    clothes +
    (!math && d.phase !== "done" ? arrow(x, 408) : "")
  );
}
const scenes = [laundry, sponge, socks, towel, patches, flags, cart];
export function courtyardArt(q, d, g = null) {
  const name = q.level === 79 ? "rabbit" : courtyardStories[q.level].character;
  const large = ["dad", "chilli"].includes(name);
  const actorX =
    d.phase === "free" ? 12 + Math.min(24, Math.abs(d.opening) / 6) : 10;
  const lift = g?.moved
    ? Math.min(24, Math.abs(g.x - g.ox) / 6 + Math.abs(g.y - g.oy) / 8)
    : 0;
  const person =
    [74, 77, 79].includes(q.level) && ["action", "done"].includes(d.phase)
      ? ""
      : actor(name, actorX, (large ? 187 : 239) - lift, large ? 157 : 116);
  return (
    '<rect width="1000" height="480" rx="34" fill="#dceeea"/><path d="M0 302Q168 244 388 303T768 288T1000 292V480H0Z" fill="#bed5a5"/><path d="M0 410Q334 375 520 424T1000 403V480H0Z" fill="#a8c68e"/>' +
    (q.level === 77 && ["action", "done"].includes(d.phase)
      ? ""
      : dot(94, 72, 43, "#fae2a0")) +
    person +
    scenes[q.level - 74](q, d, g)
  );
}
export function courtyardCover(level) {
  const drawings = [
    cloth(70, 35, 0, 70, 80) + woodClip(40, 32),
    box(17, 23, 104, 49, "#f4cf70") + drop(70, 104),
    sockArt(60, 68, 1),
    box(10, 27, 126, 16, "#c5936e") + cloth(72, 46, 1, 95, 75),
    box(12, 15, 112, 106, "#b68d69") +
      at(67, 75, '<path d="M-35 25L0-39 35 25Z" fill="#8db4b7"/>'),
    line(30, 18, 30, 120) +
      at(30, 23, '<path d="M0 0L99 25 0 47Z" fill="#d77d67"/>'),
    box(10, 32, 116, 67, "#cf9e70") +
      dot(35, 107, 12, "#556361") +
      dot(101, 107, 12, "#556361"),
  ];
  return `<svg viewBox="0 0 145 145">${drawings[level - 74]}</svg>`;
}
export function yardGuide(q, d, board, step = 0) {
  const math = d.phase === "math",
    free = d.phase === "free";
  const selectors = free
    ? ["post", "sponge", "cuff", "towel", "patch", "fan", "cart"]
    : math
      ? ["peg", "sponge", "sock", "towel", "patch", "gust", "turn"]
      : ["rope", "cup", "roll", "towel", "puppet", "shade", "cart"];
  let role = selectors[q.level - 74];
  if (math && q.level === 79) {
    if (d.seen === 2 && d.records.every(Number.isInteger)) return "";
    if (d.gust && d.records[d.gust - 1] === null) role = "leaf";
  }
  if (math && q.level === 77) {
    if (d.choice !== null) return "";
    if (d.widths.every(Boolean)) role = "rod";
  }
  if (math && q.level === 80 && d.turned) {
    const shirts = [...board.querySelectorAll('[data-yard="turn"]')];
    if (d.marks.length === shirts.length) return "";
    // Show the gesture on the row without identifying a missed object.
    return gestureHand(
      +shirts[step % shirts.length].dataset.x,
      222,
      0,
      0,
      "tap",
    );
  }
  const elements = [...board.querySelectorAll(`[data-yard="${role}"]`)];
  const el = elements.find((e) => {
    const i = +e.dataset.index;
    if (role === "towel" && math) return !d.widths[i];
    if (role === "leaf") return i === d.gust - 1;
    if (role === "cuff") return !d.exposed.includes(i);
    if (role === "peg") return !Number.isInteger(d.placements[i]);
    return true;
  });
  if (
    !el ||
    (math &&
      role === "peg" &&
      d.placements.filter(Number.isInteger).length === q.answer)
  )
    return "";
  if (math && role === "sock" && d.single !== null && d.pair.length) return "";
  if (math && role === "rod") {
    // A demo on a specific answer would reveal the solution in some variants.
    return elements
      .map((item) => gestureHand(+item.dataset.x, +item.dataset.y, 0, 0, "tap"))
      .join("");
  }
  if (role === "patch") {
    const index = step % 2,
      angle = (d.angles[index] * Math.PI) / 2;
    return gestureHand(
      352 + 322 * index + 80 * Math.sin(angle),
      230 - 80 * Math.cos(angle),
      48 * Math.cos(angle),
      48 * Math.sin(angle),
    );
  }
  const x = +el.dataset.x,
    y = +el.dataset.y;
  if (role === "sponge") {
    if (step % 3 === 2) {
      const bead = board.querySelector('[data-yard="drop"]');
      if (bead) return gestureHand(+bead.dataset.x, +bead.dataset.y, 0, -56);
    }
    if (step % 3 === (math ? 1 : 0))
      return gestureHand(x, y, d.side ? -78 : 78, 0);
  }
  const delta = {
    peg: [0, -55],
    cuff: [0, -65],
    sock: [0, -46],
    post: [d.spread > 75 ? -50 : 50, 0],
    rope: [0, 55],
    cup: [-68, 0],
    roll: [-62, 0],
    patch: [-40, -32],
    puppet: [0, -60],
    shade: [0, 57],
    fan: [54, 0],
    cart: [50, 0],
    towel: [
      d.widths[+el.dataset.index] >= q.lengths?.[+el.dataset.index] * 78
        ? -60
        : 60,
      0,
    ],
    turn: [47, 0],
    leaf: [0, 45],
  }[role];
  return gestureHand(
    x + 8,
    y + 8,
    ...(delta || [0, 0]),
    delta ? "drag" : "tap",
  );
}
