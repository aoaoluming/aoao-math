import { nightScene, nightColors } from "./night-scenes.js";
import {
  nightPieces,
  truck as wagon,
  carriage,
  kiteProp as kite,
  darkLamp,
  lampPost,
  coolFish,
  sleepingCap,
  bud,
  stem,
} from "./night-props.js";
import { rabbit } from "./art.js";
import { positions, parkedCloud } from "./night-explore.js";
import { giftPoint } from "./share-picnic.js";
import { gestureHand } from "./interaction-art.js";
import { count, arc, row, variants, clamp } from "./lantern-model.js";
const ink = "#323456",
  gold = "#ffda66",
  cream = "#fff4ce",
  mint = "#72e4cc",
  pink = "#ff8c94";
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x, y, s, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const circle = (x, y, r, c, stroke = "none", w = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const box = (x, y, w, h, r, c, stroke = "none") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="5"/>`;
const path = (s, c, stroke = "none", w = 5) =>
  `<path d="${s}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = path(
  "M0 -32L10 -11L34 -8L17 8L21 32L0 20L-21 32L-17 8L-34 -8L-10 -11Z",
  gold,
  "#c17936",
  3,
);
const moon = path("M18 -34A39 39 0 1 0 33 18Q-16 20 18 -34", cream, gold);
const bunny = (w) =>
  `<svg x="${-w / 2}" y="${-w * 0.64}" width="${w}" height="${w * 1.28}" viewBox="0 0 180 230">${rabbit()}</svg>`;
const face =
  circle(-10, 0, 3, ink) +
  circle(10, 0, 3, ink) +
  path("M-5 6Q0 13 5 6", "none", ink, 3);
const hit = (role, i, x, y, s, w = 102, h = 110) =>
  `<g data-yard="${role}" data-index="${i}" data-x="${x}" data-y="${y}">${at(x, y, `<g class="night-object">${s}</g>`)}${box(x - w / 2, y - h / 2, w, h, 12, "transparent")}</g>`;
const stamp =
  circle(0, -22, 26, pink, ink) +
  box(-35, -6, 70, 32, 9, "#d78458", ink) +
  box(-40, 18, 80, 14, 6, mint, ink);
const icons = nightPieces(star);
const glow = circle(0, 0, 52, "#ffed8b36") + circle(0, 0, 45, "#ffe98345");
const ring = circle(0, 0, 37, "#39486c", "#a2cbea", 4);
function card(q) {
  const { a, b, rule: r, v } = q;
  if (q.pattern) {
    const pitch = 109;
    const span = q.pattern.length / 2;
    const hole = q.gap ?? q.pattern.length;
    const cells = q.pattern.length + Number(hole === q.pattern.length);
    const first = 500 - ((cells - 1) * pitch) / 2;
    return (
      each(2, (i) => {
        const x = first + i * span * pitch - 42;
        const end = x + (span - 1) * pitch + 84;
        return path(
          `M${x} 125Q${(x + end) / 2} 148 ${end} 125`,
          "none",
          "#8264ab",
          5,
        );
      }) +
      each(cells, (i) => {
        const x = first + i * pitch;
        const n = i === hole ? null : q.pattern[i];
        const points =
          n === 1
            ? [[0, 0]]
            : n === 2
              ? [
                  [-21, 0],
                  [21, 0],
                ]
              : [
                  [0, -22],
                  [-21, 18],
                  [21, 18],
                ];
        const tile = box(-48, -47, 96, 94, 20, "#f9e2c4", "#d4ab88");
        return n
          ? hit(
              "count",
              i,
              x,
              68,
              tile + points.map(([u, w]) => at(u, w, star, 0.53)).join(""),
              98,
              98,
            )
          : hit(
              "demo",
              hole,
              x,
              74,
              '<g class="next-loop">' +
                box(-48, -51, 96, 102, 20, "#fff3be", "#efa72e") +
                '<text text-anchor="middle" y="18" font-size="53" fill="#805c77">?</text></g>',
              98,
              104,
            );
      })
    );
  }
  const mark = (x, y, s = star) =>
    hit("count", 0, x, y, at(0, 0, s, 0.79), 58, 60);
  const line = (n, y = 80, s = star, center = 500) =>
    each(n, (i) => mark(center + (i - (n - 1) / 2) * 74, y, s));
  const sign = (s) => at(500, 80, path(s, "none", ink, 9));
  if (r === 1)
    return (
      line(a, 80, star, 320) +
      sign("M-17 0H17M0 -17V17") +
      line(b, 80, star, 680)
    );
  if (r === 2 || r === 3)
    return each(a, (i) =>
      mark(
        500 + (i - (a - 1) / 2) * 82,
        80,
        // b counts removed stars for subtraction, but visible stars for fill.
        i >= (r === 2 ? a - b : b)
          ? r === 2
            ? star + path("M-32 32L32 -32", "none", "#dc475b", 10)
            : circle(0, 0, 30, "none", ink)
          : star,
      ),
    );
  if (r === 4 || r === 9)
    return (
      each(a, (i) => mark(500 + (i - (a - 1) / 2) * 76, 48)) +
      each(b, (i) => mark(500 + (i - (a - 1) / 2) * 76, 111)) +
      (r === 9 && a > b
        ? at(
            500 + 38 * b,
            110,
            box(-(a - b) * 38, -26, (a - b) * 76, 52, 26, "#a8bee9") +
              circle(0, -8, 27, "#a8bee9"),
          )
        : "")
    );
  if (r === 5 || r === 6)
    return (
      line(a, 80, star, 395) +
      at(
        655,
        80,
        path(r === 5 ? "M-16 0H16M0 -16V16" : "M-16 0H16", "none", ink, 9),
      ) +
      mark(728, 80)
    );
  // Keep old drafts and the pair-counting lesson intact. For a new
  // equal-share problem, show one pool, not two already equal rows.
  if (r === 7 && q.scatter != null) {
    const heights = [83, 44, 112, 75, 115, 45, 90, 56];
    return (
      at(188, 80, bunny(88)) +
      at(812, 80, bunny(88)) +
      each(a, (i) =>
        mark(
          500 + (i - (a - 1) / 2) * (a > 6 ? 65 : 82),
          heights[(i + q.scatter) % 8],
        ),
      )
    );
  }
  if (r === 7 || r === 12)
    return (
      each(a / 2, (i) =>
        each(2, (j) => mark(500 + (i - (a / 2 - 1) / 2) * 103, 49 + j * 62)),
      ) + (r === 7 ? at(188, 80, bunny(88)) + at(812, 80, bunny(88)) : "")
    );
  if (r === 8)
    return each(a, (i) => {
      const x = 500 + (i - (a - 1) / 2) * (v === 3 ? 275 : 215);
      return (
        mark(x, 46) +
        path(`M${x - 10} 73l-14 12M${x + 10} 73l14 12`, "none", "#74649b", 4) +
        each(2, (j) =>
          circle(x + (j ? 32 : -32), 110, 22, "none", "#b4a3bf", 3),
        )
      );
    });
  if (r >= 10)
    return each(6, (i) =>
      mark(
        290 + i * 84,
        80,
        (i + v) % 6 < a
          ? r === 10
            ? star
            : moon
          : r === 10
            ? circle(0, 0, 29, mint, ink)
            : star,
      ),
    );
  return line(a);
}
function echoShelf(kind, d, n) {
  const ready = n >= 2;
  const rabbitAt = at(0, 0, bunny(ready ? 102 : 91));
  const rabbit = ready
    ? hit(
        "rearrange",
        0,
        98,
        81,
        circle(0, 2, 63, "#fff2b636", d.compared ? "#ad9fd4" : "#ffdb83", 4) +
          (d.compared ? rabbitAt : '<g class="look-here">' + rabbitAt + "</g>"),
        140,
        143,
      )
    : hit("demo", 0, 98, 81, rabbitAt, 127, 139);
  const colors = nightColors(kind);
  let s =
    box(181, 12, 600, 136, 43, colors[6], colors[2], 4) +
    box(189, 20, 584, 120, 37, "#ffffff12", "#ffffff35") +
    path("M223 25H743", "none", "#fff2c84a", 3) +
    rabbit;
  const cloudX = d.cloudX ?? parkedCloud;
  const items = positions(n, d.formation);
  for (const [i, [x, y]] of items.entries()) {
    s += hit(
      "echoDot",
      i,
      x,
      y,
      at(0, 0, icons[kind], d.formation === 1 ? 0.58 : 0.78),
      86,
      d.formation === 1 ? 61 : 82,
    );
  }
  if (ready) {
    const vapour =
      path(
        "M-61 37C-104 29-100-22-63-22Q-53-64-15-47Q12-74 40-35Q81-44 81-8Q109 22 65 40Z",
        "#e6f2ffef",
        "#8685ba",
        5,
      ) + path("M-72 -5Q-75 14-55 17M59 18Q75 11 67 1", "none", "#c8daf3", 6);
    const drift = d.compared && !d.discovered && d.cloudX == null;
    s += hit(
      "veil",
      0,
      cloudX,
      81,
      drift ? '<g class="look-here">' + vapour + "</g>" : vapour,
      191,
      115,
    );
    for (const [x, y] of items)
      if (Math.abs(cloudX - x) < 78)
        s +=
          '<g pointer-events="none">' +
          at(
            x,
            y < 80 ? 24 : 126,
            circle(0, 0, 10, "#ffeb8b60") + circle(0, 0, 5, "#ffdc72"),
          ) +
          "</g>";
  } else s += at(884, 75, moon, 0.98);
  return s;
}
function picnic(q, d, g, sky) {
  const fill = (side) =>
    g?.dest === side ? "#fff4ac" : side ? "#e6f5fe" : "#ffeed7";
  const transfer = q.stage === 2 && !d.split.includes(-1);
  let s =
    sky +
    (transfer
      ? path("M388 101H612L584 73M612 145H388L416 173", "none", "#c1b8e8", 10)
      : box(
          44,
          12,
          912,
          122,
          48,
          g?.dest === -1 ? "#ffefb0" : "#514679",
          "#a79ac9",
        ));
  // Two faces, two colour-coded dishes, and no slots indicating the result.
  for (const side of [0, 1]) {
    const x = 257 + 486 * side;
    const rim = side ? "#79c7db" : "#fa9a85";
    s +=
      at(
        x,
        transfer ? 126 : 184,
        `<g data-guest="${side}">${
          bunny(transfer ? 145 : 79) +
          at(
            0,
            transfer ? 26 : 15,
            path(
              "M-22-5Q-16-13-4-4L0-1L9-7Q23-16 21 2Q21 16 2 6L-8 8Q-23 13-22-5Z",
              rim,
              ink,
              2,
            ) + circle(0, 0, 5, cream, ink, 1.5),
            transfer ? 0.94 : 0.55,
          )
        }</g>`,
      ) +
      hit(
        "dish",
        side,
        x,
        338,
        box(-224, -105, 448, 216, 76, rim, ink) +
          box(-209, -96, 418, 192, 66, fill(side), cream) +
          path("M-54 104Q0 116 54 104", "none", cream, 5),
        452,
        230,
      );
  }
  const piece =
    box(-33, -27, 66, 59, 14, "#fff9ed", ink) +
    path("M-28 -26Q-39 -57 0 -30Q39 -57 28 -26Z", pink, ink, 3) +
    at(0, 2, icons[q.kind], 0.62);
  for (let i = 0; i < d.split.length; i++) {
    if (g?.role === "gift" && g.index === i && g.moved) continue;
    const [x, y] = giftPoint(d.split, i);
    s += hit("gift", i, x, y, piece, 95, 96);
  }
  if (g?.role === "gift" && g.moved) s += at(g.x, g.y - 23, piece, 1.08);
  return s;
}
export function art(q, d, g, standalone = true) {
  const k = q.kind,
    sky = standalone ? nightScene(k) : "",
    n = count(d.mask),
    active = (i) => !!(d.mask & (1 << i)),
    lit = glow + icons[k];
  if (["action", "done"].includes(d.phase)) {
    const x = 110 + d.travel;
    const height = (u) =>
      348 -
      193 * u -
      (q.kind % 3 === 0
        ? 70 * Math.sin(Math.PI * u)
        : q.kind % 3 === 1
          ? 42 * Math.sin(2 * Math.PI * u)
          : 0);
    const trail = Array.from(
      { length: 51 },
      (_, i) => (i ? "L" : "M") + (110 + (780 * i) / 50) + " " + height(i / 50),
    ).join(" ");
    return (
      sky +
      path(trail, "none", "#9386c8", 13) +
      at(890, 110, moon, 1.82) +
      each(n, (i) => {
        const u = (i + 1) / (n + 1);
        return at(
          110 + 780 * u,
          height(u),
          u * 780 <= d.travel ? lit : icons[k],
          0.86,
        );
      }) +
      hit("ride", 0, x, height(d.travel / 780), bunny(136), 146, 176)
    );
  }
  if (q.giftStart) return picnic(q, d, g, sky);
  let s =
    sky +
    (d.phase === "free"
      ? echoShelf(k, d, n)
      : box(96, 10, 808, 141, 42, "#fff3d9", d.retrying ? pink : "#cbad91") +
        card(q));
  const tool = (role, i, x, y, obj, w, h) => hit(role, i, x, y, obj, w, h);
  if (k === 2) {
    const y = 420 - n * 36;
    return (
      s +
      path("M426 204V425", "none", "#8d98be", 9) +
      path(`M426 ${y}H500`, "none", gold, 7) +
      each(7, (i) =>
        at(
          426,
          420 - i * 36,
          circle(
            0,
            0,
            n === i ? 13 : 7,
            n === i ? gold : i < n ? cream : "#7583a8",
          ),
        ),
      ) +
      path(`M500 ${y}L635 ${y + 12}V436`, "none", cream, 3) +
      each(n, (i) => at(635 + (i % 2 ? 32 : -32), 424 - i * 36, lit, 0.57)) +
      tool("kite", 0, 500, y, at(0, 0, kite, 0.9), 160, 107)
    );
  }
  if (k === 5)
    return (
      s +
      path("M205 411A295 195 0 0 1 795 411", "none", "#858ac6", 15) +
      each(6, (i) =>
        tool(
          "starPoint",
          i,
          500 - 211 * Math.cos(((i + 0.5) * Math.PI) / 6),
          411 - 119 * Math.sin(((i + 0.5) * Math.PI) / 6),
          at(0, 0, i < n ? lit : ring, 0.64),
          i === 0 || i === 5 ? 76 : 82,
          65,
        ),
      ) +
      each(2, (i) =>
        tool(
          "moonStep",
          i,
          102 + i * 796,
          308,
          circle(0, 0, 45, "#fff0bf", "#a87659", 5) +
            path("M-18 0H18" + (i ? "M0 -18V18" : ""), "none", ink, 9),
          112,
          118,
        ),
      ) +
      tool(
        "moon",
        0,
        ...arc(n),
        circle(0, 0, 32, "#7769a7", cream) + at(0, 0, moon, 0.66),
        120,
        112,
      )
    );
  if (k === 6) {
    const pool = (x, w, c, edge) =>
      box(x, 186, w, 258, 72, c, edge) +
      box(x + 11, 197, w - 22, 236, 64, "none", edge + "70") +
      each(7, (i) =>
        at(
          x + 38 + ((i * 125) % (w - 97)),
          220 + ((i * 73) % 188),
          path("M0 0q14-7 28 0t24 0", "none", "#efffff40", 4),
        ),
      );
    s +=
      pool(42, 397, "#26567b", "#81ccd8") +
      pool(501, 453, "#776249", gold) +
      at(
        470,
        314,
        path(
          "M-18 -14H18L7 -25M18 -14L7 -3M18 14H-18L-7 3M-18 14L-7 25",
          "none",
          cream,
          5,
        ),
      );
    let l = 0,
      h = 0;
    s += each(6, (i) => {
      const on = active(i),
        j = on ? h++ : l++;
      return tool(
        "fish",
        i,
        (on ? 595 : 116) + (j % 3) * 124,
        259 + 112 * Math.floor(j / 3),
        g?.role === "fish" && g.index === i && g.moved
          ? ""
          : on
            ? lit
            : coolFish,
        118,
        110,
      );
    });
    if (g?.role === "fish" && g.moved) s += at(g.x, g.y - 26, icons[k]);
    return s;
  }
  if (k === 7) {
    const tilt = g?.role === "tree" ? clamp(g.x - 165, -36, 36) : 0;
    s += tool(
      "tree",
      0,
      165,
      325,
      path(`M-23 85L${tilt - 19} -52h38L24 85Z`, "#d58555", ink) +
        at(
          tilt,
          -61,
          path(
            "M-70 54Q-133 11-76-33Q-74-84-26-77Q15-115 53-69Q111-71 88-6Q132 55 56 65Q-23 96-70 54Z",
            "#269675",
            ink,
            5,
          ) +
            path(
              "M-75 9Q-115-11-69-30Q-50-79-16-57Q28-94 61-36Q88-35 83-1Q50 36 3 16Q-29 42-75 9Z",
              "#60c981",
              "none",
            ) +
            path(
              "M-51-43q14-17 24-10M30-35q19 11 13 20M-36 46q16 12 23 0",
              "none",
              "#b9ee83",
              8,
            ) +
            at(0, 0, face, 1.32),
        ),
      216,
      271,
    );
    return (
      s +
      each(6, (i) =>
        tool(
          active(i) ? "fruit" : "count",
          i,
          363 + i * 109,
          358,
          active(i)
            ? g?.role === "fruit" && g.index === i
              ? at(0, g.y - 358, lit)
              : lit
            : ring,
        ),
      )
    );
  }
  if (k === 8) {
    const a = count(d.mask & 7),
      b = n - a,
      engine = carriage;
    return (
      s +
      path("M52 350H949M52 369H949", "none", "#af9bc0", 7) +
      each(6, (i) =>
        at(
          i < 3 ? 98 + i * 104 : 902 - (5 - i) * 104,
          314,
          active(i) ? lit : "",
          0.92,
        ),
      ) +
      tool("train", 0, 98 + a * 104, 314, engine) +
      tool(
        "train",
        1,
        902 - b * 104,
        314,
        '<g transform="scale(-1 1)">' + engine + "</g>",
      )
    );
  }
  if (k === 1) s += path("M102 395H921", "none", "#ffe6a9", 5);
  s += each(6, (i) => {
    const [x, y] = row(i),
      on = active(i);
    const base = k === 0 ? stem : k === 1 ? lampPost : "";
    const off =
      k === 0
        ? bud
        : k === 1
          ? darkLamp
          : k === 3
            ? at(0, 41, sleepingCap, 0.92)
            : k === 4
              ? '<circle r="37" fill="#253768" stroke="#ffd4ad" stroke-width="4" stroke-dasharray="9 6"/>'
              : ring;
    return tool(
      ["bloom", "count", "", "cap", on ? "shell" : "slot"][k],
      i,
      x,
      y,
      base +
        (on && !(g?.role === "shell" && g.index === i && g.moved) ? lit : off),
      114,
      k === 3 ? 161 : 128,
    );
  });
  if (k === 1) s += tool("cart", 0, 140 + n * 120, 397, wagon, 116, 106);
  if (k === 4)
    s +=
      tool(
        "seal",
        0,
        76,
        315,
        box(-51, -64, 102, 123, 32, cream, "#b58aac") + stamp,
        104,
        126,
      ) +
      (g?.role === "seal" && g.moved ? at(g.x, g.y - 45, stamp) : "") +
      (g?.role === "shell" && g.moved ? at(g.x, g.y - 28, icons[k]) : "");
  return s;
}
export function guide(q, d, board, step) {
  if (d.actions) return "";
  if (q.giftStart && d.phase === "free") {
    const tray = d.split.indexOf(-1);
    const i = tray < 0 ? step % d.split.length : tray;
    const [x, y] = giftPoint(d.split, i);
    const side = tray < 0 ? 1 - d.split[i] : step % 2;
    return gestureHand(x, y, 257 + 486 * side - x, 324 - y);
  }
  if (d.phase === "math") {
    // Highlight actual handles together. The cue knows neither the answer
    // nor the size or direction of the correction.
    const handles = [...board.querySelectorAll("[data-yard]")].filter(
      (el) =>
        !["count", "demo", "dish", "starPoint", "moonStep"].includes(
          el.dataset.yard,
        ),
    );
    const rings = handles.map(({ dataset: { x, y, yard } }) => {
      const radius =
        { moon: 47, kite: 59, train: 55, cart: 66, tree: 72, gift: 45 }[yard] ||
        46;
      return at(
        +x,
        +y,
        `<circle r="${radius}" fill="none" stroke="#ffed98" stroke-width="5" stroke-dasharray="11 7"/>`,
      );
    });
    return '<g class="tool-breath">' + rings.join("") + "</g>";
  }
  if (d.phase === "free" && count(d.mask) >= 2) {
    if (step % 4 === 1 || (step === 0 && !d.compared))
      return gestureHand(100, 93, 0, 0, "tap");
    if (step % 4 === 2 || (step === 0 && !d.discovered)) {
      const x = d.cloudX ?? parkedCloud;
      const last = positions(count(d.mask), d.formation).at(-1)[0];
      return gestureHand(
        x,
        102,
        x < 790 ? Math.min(230, parkedCloud - x) : last - x,
        0,
      );
    }
  }
  const targets = [
    ...board.querySelectorAll(
      '[data-yard]:not([data-yard="count"]):not([data-yard="demo"])',
    ),
  ];
  const tools = targets.filter(
    (t) =>
      ![
        "slot",
        "starPoint",
        "moonStep",
        "veil",
        "echoDot",
        "rearrange",
      ].includes(t.dataset.yard),
  );
  const repeat = d.phase === "free" && d.mask && (step % 2 === 0 || step === 3);
  // On a flower bed demonstrate opening by tap and closing by a short
  // swipe from the outermost open flower. A tap on it still counts.
  const flowers = tools[0]?.dataset.yard === "bloom";
  if (flowers && !d.mask && step % 2 === 0)
    return gestureHand(+tools[0].dataset.x, +tools[0].dataset.y, 0, 0, "tap");
  const handles = flowers ? [...tools].reverse() : tools;
  const back = repeat
    ? handles.find(
        (t) =>
          ["shell", "fruit"].includes(t.dataset.yard) ||
          (["fish", "bloom", "cap", "train"].includes(t.dataset.yard) &&
            d.mask & (1 << Number(t.dataset.index))),
      )
    : null;
  const a = (back || tools[step % tools.length])?.dataset;
  if (!a) return "";
  const [dx, dy] = {
    ride: [d.actions ? -80 : 80, -25],
    bloom: [d.mask & (1 << Number(a.index)) ? -92 : 80, 0],
    cap: [0, d.mask & (1 << Number(a.index)) ? 48 : 0],
    tree: [52, 0],
    fruit: [0, -56],
    train: [+a.index ? (+a.x <= 591 ? 68 : -68) : +a.x >= 409 ? -68 : 68, 0],
    seal: [122, 0],
    shell: [-64, 0],
    fish: [+a.x > 470 ? -63 : 63, 0],
    cart: [repeat || +a.x > 780 ? -60 : 60, 0],
    kite: [0, repeat || +a.y < 220 ? 53 : -53],
    moon: [repeat || +a.x > 740 ? -56 : 56, +a.y > 315 ? -65 : 0],
  }[a.yard];
  const arrow =
    a.yard === "bloom"
      ? at(
          +a.x,
          +a.y - 68,
          `<g transform="scale(${Math.sign(dx)} 1)">` +
            path("M-26 0H55L39 -13M55 0L39 13", "none", cream, 7) +
            "</g>",
        )
      : "";
  return (
    arrow +
    gestureHand(+a.x, +a.y, dx, dy, a.yard === "cap" && !dy ? "tap" : "drag")
  );
}
// The big object tells the child what to move. The narrow strip recalls
// the particular relationship, without drawing this run's answer.
function storyStrip(rule) {
  const s = (x, y = 0, z = 0.35) => at(x, y, star, z);
  const bead = (x) => circle(x, 0, 6, mint, cream, 2);
  const mark = (d) => path(d, "none", cream, 4);
  const cloud = path(
    "M-12 10Q-29 3-14-6Q-9-21 6-10Q29-9 23 6Q21 11 9 11Z",
    "#b1daf5",
    cream,
    2,
  );
  const strip = [
    () => s(-31) + mark("M-9 -5H9M-9 5H9") + s(31),
    () => s(-32) + mark("M-10 0H10M0-10V10") + s(32),
    () =>
      s(-32) +
      mark("M-10 0H10") +
      s(32) +
      path("M20 12L44-11", "none", "#ff8b85", 5),
    () =>
      s(-32) +
      circle(0, 0, 10, "none", cream, 3) +
      circle(32, 0, 10, "none", cream, 3),
    () => s(-25, -6, 0.24) + s(0, -6, 0.24) + s(25, -6, 0.24) + s(-25, 9, 0.2),
    () => s(-32) + mark("M-10 0H10M0-10V10") + bead(32),
    () => s(-32) + mark("M-10 0H10") + bead(32),
    () => at(-27, 0, bunny(27)) + at(27, 0, bunny(27)) + mark("M0-12V12"),
    () =>
      s(-33) + mark("M-13 0H4L-2-6M4 0L-2 6") + s(20, 0, 0.28) + s(40, 0, 0.28),
    () => s(-20) + at(7, 0, cloud),
    () => bead(-31) + s(0) + bead(31),
    () => s(-32, 0, 0.24) + at(0, 0, moon, 0.4) + s(32, 0, 0.24),
    () => s(-38, 0, 0.28) + s(-19, 0, 0.28) + s(18, 0, 0.28) + s(37, 0, 0.28),
    () => s(-37, 0, 0.3) + bead(-12) + s(12, 0, 0.3) + bead(37),
  ][rule];
  return strip
    ? `<g class="night-story-strip">${at(72, 29, box(-53, -19, 106, 38, 18, "#24254baa", "none") + strip())}</g>`
    : "";
}
export function lanternCover(level, saved) {
  const { kind, rule, giftStart } = saved ?? variants[level][0][0];
  if (kind === 8 && [153, 180, 189, 198].includes(level)) {
    const stars = (n, y) =>
      each(n, (i) => at(72 + (i - (n - 1) / 2) * 31, y, star, 0.39));
    const backgrounds = ["#40558b", "#2b796c", "#694b88", "#364675"];
    const badges = [
      stars(3, 33) + stars(2, 61),
      at(42, 43, bunny(42)) +
        at(102, 43, bunny(42)) +
        path("M22 62Q41 92 62 62ZM82 62Q102 92 122 62Z", "#ffc376", cream, 3),
      stars(1, 25) +
        path("M72 40L47 56M72 40L97 56", "none", cream, 4) +
        at(47, 64, star, 0.37) +
        at(97, 64, star, 0.37),
      stars(3, 42) +
        path(
          "M44 58Q18 44 39 27Q54 5 68 26Q90 25 84 46Q78 60 44 58Z",
          "#dfe8fb",
          cream,
          3,
        ) +
        '<text x="57" y="49" font-size="28" font-weight="bold" text-anchor="middle" fill="#49598b">?</text>',
    ];
    const slot = [153, 180, 189, 198].indexOf(level);
    return `<svg viewBox="0 0 145 145" aria-hidden="true">${box(4, 4, 137, 137, 42, backgrounds[slot]) + badges[slot] + at(72, 108, icons[kind], 0.82)}</svg>`;
  }
  const colors = nightColors(kind);
  const bg =
    box(4, 4, 137, 137, 38, colors[1]) +
    path(
      "M5 92Q29 63 73 98T140 85V109Q138 140 108 140H36Q7 139 5 108Z",
      colors[5],
      "none",
    );
  const prop = [
    icons[0],
    wagon,
    kite,
    icons[3],
    stamp,
    moon,
    icons[6],
    icons[7],
    carriage,
  ][kind];
  const item = giftStart
    ? at(
        72,
        79,
        box(-48, -41, 96, 85, 18, cream, ink) +
          path("M-32-39Q-45-81 0-42Q45-81 32-39Z", pink, ink, 4) +
          at(0, 0, icons[kind], 0.92),
      )
    : storyStrip(rule) + at(72, 92, prop, kind === 5 ? 1.06 : 0.91);
  return `<svg viewBox="0 0 145 145" aria-hidden="true">${bg + item}</svg>`;
}
export {
  icons as nightIcons,
  bunny as moonRabbit,
  nightScene,
  star as goldStar,
  moon as crescent,
  wagon as littleCar,
};
