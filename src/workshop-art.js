import { dog } from "./art.js";
import { at, landscape } from "./bonus-art.js";

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const box = (x, y, w, h, fill, stroke = "#a58b6e", r = 15) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const path = (d, stroke, width) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse = (x, y, rx, ry, fill, stroke = "none", width = 4) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const group = (role, content, index = null) =>
  `<g data-workshop="${role}"${index === null ? "" : ` data-index="${index}"`}>${content}</g>`;
const fruit = (i, sample = false) =>
  `<path d="M0-12C-25-25-29 0-17 17Q-8 29 0 20Q11 28 20 14C33-9 17-26 0-12Z" fill="${sample ? "#f5dcaf" : ["#e98a73", "#efc36b", "#b9c479"][i % 3]}" stroke="#9c714d" stroke-width="3"/>${path("M-1-13L3-25", "#80674b", 4)}${ellipse(11, -23, 9, 4, "#789b68")}`;
const water = `<path d="M0-22Q-17-1-17 8a17 17 0 0 0 34 0Q17-1 0-22Z" fill="#91ccdf" stroke="#4d8297" stroke-width="3"/>${path("M-8 5q-3 7 3 10", "#e4f6f9", 3)}`;
const crate =
  box(-22, -17, 44, 34, "#e6b878", "#986d49", 6) +
  path("M-13-8L13 8M-13 8L13-8", "#ffe4ae", 3);
const cookie =
  ellipse(0, 0, 24, 22, "#e9b26f", "#a67752", 3) +
  [
    [-8, -7],
    [10, -6],
    [-2, 10],
  ]
    .map(([x, y]) => ellipse(x, y, 3.6, 3.6, "#946b4d"))
    .join("");
const bear =
  ellipse(-15, -15, 9, 9, "#ba875f") +
  ellipse(15, -15, 9, 9, "#ba875f") +
  ellipse(0, 16, 17, 15, "#d4a777") +
  ellipse(0, 0, 22, 20, "#edbc87", "#a17959", 3) +
  ellipse(-7, -3, 2.6, 2.8, "#634e42") +
  ellipse(7, -3, 2.6, 2.8, "#634e42") +
  ellipse(0, 7, 6, 4, "#fff0d4") +
  ellipse(0, 6, 2.7, 2, "#634e42");
const objects = {
  chute: fruit,
  channel: () => water,
  delivery: () => crate,
  roller: () => cookie,
  lift: () => bear,
};
const itemArt = (type, i) => objects[type](i);
const portrait = (name, x, y, s = 58) =>
  ellipse(x + s / 2, y + s / 2, s / 2 + 3, s / 2 + 3, "#ffe8b9", "#b09170", 3) +
  dog(name).replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${s}" height="${s}" `,
  );
const knob = (arrow = "M-12 0H12M5-7L13 0L5 7") =>
  ellipse(0, 0, 23, 23, "#f7d078", "#92693e") + path(arrow, "#7a583b", 4);
const target = (name, x, y, w, h) => ({ name, x, y, w, h });

export const pump = { x: 448, y: 166 };
export const rail = { top: 229, bottom: 412 };
export const driveway = [435, 740];
export const doughX = (i) => 257 + (i % 10) * 51;

export function places(q, d) {
  switch (q.type) {
    case "chute":
      return [
        target("stock", 155, 135, 236, 128),
        target("left", 241, 322, 305, 160),
        target("right", 609, 322, 305, 160),
      ];
    case "channel":
      return [
        target("stock", 143, 134, 258, 146),
        target("left", 215, 350, 315, 145),
        target("right", 620, 350, 315, 145),
      ];
    case "delivery":
      return [
        target("stock", 40, 152, 219, 155),
        target("left", 342, 143, 280, 155),
        ...(q.single ? [] : [target("right", 673, 143, 280, 155)]),
        target("cart", d.truckX - 101, 389, 153, 80),
      ];
    case "roller":
      return [
        target("ready", 210, 173, 586, 136),
        target("left", 221, 357, 325, 139),
        target("right", 615, 357, 325, 139),
      ];
    case "lift":
      return [
        target("left", 188, 130, 348, 115),
        target("right", 188, 318, 348, 124),
        target("platform", 572, d.liftY - 102, 168, 101),
      ];
  }
}

export function itemPoint(q, place, index, position) {
  const { x, y, w } = place;
  if (q.type === "roller" && place.name === "ready")
    return [doughX(index), 260];
  const cols =
    place.name === "cart" || place.name === "platform"
      ? 3
      : Math.min(5, Math.floor(w / (q.type === "chute" ? 52 : 47)));
  const step = Math.min(55, (w - 26) / cols);
  const firstX = x + (w - step * (cols - 1)) / 2;
  const firstY =
    y +
    (place.name === "cart" || place.name === "platform"
      ? 43
      : q.type === "delivery" && place.name !== "stock"
        ? 82
        : q.type === "lift"
          ? 36
          : 42);
  return [
    firstX + (position % cols) * step,
    firstY + Math.floor(position / cols) * 43,
  ];
}

const rug = (r, color) =>
  box(r.x, r.y, r.w, r.h, color, "#a69377", 29) +
  path(`M${r.x + 26} ${r.y + r.h - 13}H${r.x + r.w - 26}`, "#fff1cd", 5);
const basket = (r, accent) =>
  `<path d="M${r.x} ${r.y + 12}h${r.w}l-18 ${r.h - 12}h-${r.w - 36}Z" fill="#c99c66" stroke="#8e6b4b" stroke-width="5"/>` +
  box(r.x + 8, r.y, r.w - 16, r.h - 23, accent, "#a78150", 24) +
  path(`M${r.x + 15} ${r.y + 17}H${r.x + r.w - 15}`, "#ffefd0", 7);
const star =
  '<path d="M0-25l8 16 18 3-13 13 3 18L0 16l-16 9 3-18-13-13 18-3Z" fill="#f2c676" stroke="#9b724d" stroke-width="4"/>';
const moon =
  '<path d="M15-23A24 24 0 1 0 21 15A25 25 0 0 1 15-23Z" fill="#d6c1df" stroke="#857892" stroke-width="4"/>';
const door = (key) =>
  box(-40, -48, 80, 96, key === 0 ? "#acd1c7" : "#d8b8c9", "#826e62", 13) +
  at(0, -4, key === 0 ? star : moon, 0.69) +
  ellipse(22, 23, 4, 4, "#8a6952");

function reference(q) {
  const common = box(260, 18, 524, 85, "#fff4d8", "#bea98b", 23);
  const row = (x, y, n) =>
    many(n, (i) =>
      at(
        x + i * 37,
        y,
        q.type === "chute" ? fruit(0, true) : itemArt(q.type, 0),
        0.55,
      ),
    );
  if (q.type === "chute" || q.type === "delivery") {
    return (
      common +
      q.answer
        .map((n, i) =>
          n === null || (!n && q.single)
            ? ""
            : (q.type === "chute"
                ? portrait(i ? "bingo" : "dad", 280 + i * 240, 33, 53)
                : at(306 + i * 240, 60, door(i), 0.52)) +
              row(362 + i * 240, 61, n),
        )
        .join("")
    );
  }
  if (q.type === "lift") {
    const floor = q.remaining ? 0 : 1;
    return (
      common +
      [0, 1]
        .map((i) => {
          const y = 23 + i * 38;
          return (
            box(
              379,
              y,
              269,
              34,
              i ? "#ddd2e8" : "#f2dfbb",
              floor === i ? "#8c7255" : "#c9b699",
              8,
            ) +
            (i === floor
              ? many(q.answer[i], (j) => at(409 + j * 46, y + 15, bear, 0.41))
              : "")
          );
        })
        .join("")
    );
  }
  if (q.type === "roller") {
    const pattern = (y) =>
      box(398, y, 166, 27, "#f5e5c8", "#c5ae87", 6) +
      path(`M427 ${y + 14}h108`, "#ab9a7a", 6);
    return (
      common +
      portrait("dad", 299, 25, 30) +
      portrait("bingo", 299, 65, 30) +
      pattern(26) +
      pattern(64) +
      path("M412 55v6M550 55v6", "#789480", 4) +
      (q.difference
        ? at(609, 40, cookie, 0.62) + at(650, 40, cookie, 0.62)
        : "")
    );
  }
  return (
    common +
    basket(target("left", 319, 35, 96, 51), "#d9e6d9") +
    at(367, 54, water, 0.61) +
    basket(target("right", 601, 35, 96, 51), "#d9e6d9") +
    at(649, 54, water, 0.61) +
    path("M473 53h65m-65 15h65", "#728c7b", 5)
  );
}

const flower = (x, y, filled) =>
  at(
    x,
    y,
    path("M0 15V-26M0-3q-18-14-28-7M0 2q14-18 26-14", "#638e68", 7) +
      (filled
        ? many(5, (i) =>
            at(
              0,
              -25,
              `<g transform="rotate(${i * 72})">${ellipse(0, -14, 12, 15, "#eaa694", "#b67567", 2)}</g>`,
            ),
          ) + ellipse(0, -25, 11, 11, "#ffdf8b")
        : ellipse(0, -24, 11, 16, "#abc382", "#75996e", 3)),
  );
const pointer = (x, y, side) =>
  group(
    "valve",
    at(
      x,
      y,
      ellipse(0, 0, 33, 33, "#f7d078", "#8f673f", 5) +
        path("M-16 4h32M-9-3l-7 7 7 7M9-3l7 7-7 7", "#77543d", 4) +
        ellipse(side ? 13 : -13, -16, 5, 5, "#fff6da", "#986d49", 2) +
        ellipse(0, 0, 59, 47, "transparent"),
    ),
  );
const roller = (x, y) =>
  group(
    "roller",
    at(
      x,
      y,
      path("M-53 0H53", "#a67b54", 12) +
        box(-35, -19, 70, 38, "#efc183", "#9c7956", 14) +
        path("M-24-10h48", "#ffdfa6", 4) +
        box(-62, -33, 124, 66, "transparent", "none", 12),
    ),
  );

function toolArt(q, d, rs, temp) {
  const { side, truckX, liftY, rollerX, rollerY } = temp;
  const [stock, left, right] = rs;
  const [first, second] = ["left", "right"].map(
    (loc) => d.items.filter((item) => item === loc).length,
  );
  if (q.type === "chute") {
    return (
      basket(left, "#f3d5a3") +
      basket(right, "#efcfac") +
      portrait("dad", 220, 295, 49) +
      portrait("bingo", 893, 295, 49) +
      rug(stock, "#efe0b5") +
      path("M395 152Q497 148 575 238", "#9f7e57", 32) +
      path("M395 144Q497 140 575 230", "#f1cb88", 22) +
      path(
        side ? "M575 238Q636 274 738 314" : "M575 238Q519 273 390 314",
        "#bd9664",
        32,
      ) +
      path(
        side ? "M575 230Q636 265 738 308" : "M575 230Q519 265 390 308",
        "#f1cb88",
        20,
      ) +
      pointer(575, 233, side)
    );
  }
  if (q.type === "channel") {
    const flowers = [left, right]
      .map((r, i) => {
        const n = i ? second : first;
        return (
          flower(r.x + 55, r.y - 28, n > 0) +
          flower(r.x + r.w - 38, r.y - 27, n >= 3) +
          basket(r, ["#d4e1d2", "#c8ddd8"][i]) +
          box(r.x + 20, r.y + 113, r.w - 40, 15, "#e7e6ce", "#a6b6aa", 6) +
          (n
            ? box(
                r.x + 21,
                r.y + 114,
                Math.min(r.w - 42, n * 26),
                13,
                "#8eccdf",
                "#73aebe",
                5,
              )
            : "")
        );
      })
      .join("");
    return (
      rug(stock, "#e0e8cf") +
      flowers +
      path(
        `M${pump.x} ${pump.y + 13}V201L558 230L355 316V347M558 230L781 316V347`,
        "#a0b8b4",
        25,
      ) +
      path(
        side
          ? `M${pump.x} ${pump.y + 13}V201L558 230L781 316V347`
          : `M${pump.x} ${pump.y + 13}V201L558 230L355 316V347`,
        "#d2eaf0",
        13,
      ) +
      group(
        "pump",
        at(
          pump.x,
          pump.y,
          box(-44, -13, 88, 50, "#9ac4cc", "#548492", 16) +
            path("M0-12v-19", "#547482", 9) +
            box(-35, -37, 70, 22, "#f4c779", "#a17a54", 10) +
            at(0, 13, water, 0.59) +
            box(-46, -39, 92, 78, "transparent", "none", 14),
        ),
      ) +
      pointer(558, 230, side)
    );
  }
  if (q.type === "delivery") {
    const cart = rs.find((r) => r.name === "cart");
    return (
      path("M233 408H948", "#acaf9c", 143) +
      path("M234 411H946", "#ede3c6", 6) +
      rug(stock, "#edd7a7") +
      rs
        .filter((r) => ["left", "right"].includes(r.name))
        .map(
          (r, i) =>
            rug(r, i ? "#e6d4dd" : "#d9e6c5") +
            at(r.x + r.w / 2, r.y + 24, door(i), 0.88) +
            path(`M${driveway[i]} 307v51`, i ? "#d8aecb" : "#f2da9a", 12),
        )
        .join("") +
      group(
        "truck",
        at(
          truckX,
          411,
          box(44, -27, 108, 70, "#7fabb6", "#557782", 17) +
            box(85, -21, 53, 32, "#d4edef", "#6595a0", 7) +
            ellipse(105, 43, 23, 23, "#506d74") +
            ellipse(-65, 43, 23, 23, "#506d74") +
            path("M-71 28H117", "#5b7d81", 11),
        ),
      ) +
      group(
        "tip",
        box(cart.x, cart.y + 12, cart.w, 54, "#eac086", "#8c704f", 13) +
          path(`M${cart.x + 20} ${cart.y + 33}h81`, "#fbe1ad", 6),
      ) +
      (parking(q, truckX) && d.items.includes("cart")
        ? group("tip", at(truckX - 23, 366, knob("M-10 7L0-4L10 7M0-4V13")))
        : "")
    );
  }
  if (q.type === "roller") {
    return (
      rug(stock, "#edcb95") +
      rug(left, "#f9e6bd") +
      rug(right, "#f9e6bd") +
      portrait("dad", 190, 333, 53) +
      portrait("bingo", 907, 333, 53) +
      many(q.initial, (i) =>
        at(
          doughX(i),
          260,
          d.items[i] === "raw"
            ? ellipse(0, 0, 22, 20, "#e3b983", "#bf945e", 3)
            : ellipse(0, 0, 22, 20, "#f0d7a5", "#d9b682", 2),
        ),
      ) +
      roller(rollerX, rollerY)
    );
  }
  return (
    rug(stock, "#f2dfbb") +
    rug(left, "#ddd2e8") +
    path("M185 243H575M185 435H575", "#af8a65", 12) +
    path("M574 122V466M743 122V466M575 128H744", "#b18e70", 13) +
    path("M654 127V" + (liftY - 29), "#7f7363", 8) +
    box(573, liftY - 86, 170, 83, "#e0c7a1", "#9a785d", 12) +
    path(`M574 ${liftY}H750`, "#b7855f", 13) +
    path("M837 218V421", "#ad8f70", 18) +
    path(`M743 ${liftY - 20}H838`, "#947b65", 7) +
    group(
      "lift",
      at(
        837,
        liftY - 20,
        ellipse(0, 0, 34, 34, "transparent") +
          knob("M0-12V12M-7-7L0-14L7-7M-7 7L0 14L7 7"),
      ),
    )
  );
}

export function parking(q, x) {
  const i = driveway.findIndex(
    (place, index) => Math.abs(place - x) < 75 && (!q.single || index === 0),
  );
  return i < 0 ? null : i === 0 ? "left" : "right";
}

export function toolStart(q, draft) {
  const locations = places(q, draft);
  function moveFirst(place, x, y) {
    const id = draft.items.indexOf(place);
    if (id < 0) return null;
    const from = locations.find((r) => r.name === place);
    const [sx, sy] = itemPoint(q, from, id, 0);
    return [sx, sy, x - sx, y - sy];
  }
  switch (q.type) {
    case "chute":
      return draft.items.includes("stock") ? [575, 233, 92, 0] : null;
    case "channel":
      return draft.items.includes("stock")
        ? draft.operations
          ? [558, 230, 90, 0]
          : [pump.x, pump.y, 0, 0, "tap"]
        : null;
    case "delivery": {
      if (!draft.items.includes("cart"))
        return moveFirst("stock", draft.truckX - 40, 420);
      return parking(q, draft.truckX)
        ? [draft.truckX - 23, 366, 0, -38]
        : [draft.truckX + 100, 421, 93, 0];
    }
    case "roller": {
      return draft.items.includes("raw")
        ? [253, 224, 246, 26, "swipe"]
        : moveFirst("ready", 388, 406);
    }
    case "lift": {
      if (draft.items.includes("platform")) {
        if (draft.liftY === rail.bottom) return moveFirst("platform", 362, 371);
        return [837, draft.liftY - 20, 0, 135];
      }
      if (draft.liftY === rail.top) return moveFirst("left", 656, 184);
      return [837, draft.liftY - 20, 0, -135];
    }
  }
}

export function workshopScene(q, d, { held, math, mark }) {
  const temp = {
    ...d,
    ...held?.temp,
    rollerX: held?.role === "roller" ? held.point.x : 253,
    rollerY: held?.role === "roller" ? held.point.y : 224,
  };
  const view = held?.stamped
    ? {
        ...d,
        items: d.items.map((place, i) =>
          held.stamped.has(i) ? "ready" : place,
        ),
      }
    : d;
  const rs = places(q, temp);
  const counts = {};
  let markup =
    landscape(false) +
    `<g class="answer-container">${toolArt(q, view, rs, temp)}</g>` +
    (math ? `<g class="quantity-reference">${reference(q)}</g>` : "");
  view.items.forEach((name, i) => {
    if (name === "raw") return;
    const r = rs.find((place) => place.name === name);
    if (!r) return;
    const pos = counts[name] || 0;
    counts[name] = pos + 1;
    if (held?.role === "item" && held.index === i && held.moved) return;
    const [x, y] = itemPoint(q, r, i, pos);
    const scale = name === "cart" || name === "platform" ? 0.77 : 0.91;
    markup += group(
      "item",
      at(
        x,
        y,
        ellipse(0, 0, 27, 24, "transparent") +
          at(0, 0, itemArt(q.type, i), scale),
      ),
      i,
    );
  });
  if (held?.role === "item" && held.moved) {
    const r = rs.find((r) => r.name === held.target);
    if (r)
      markup += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="16" class="workshop-drop" pointer-events="none"/>`;
    markup += `<g class="bonus-ghost">${at(held.point.x, held.point.y - 28, itemArt(q.type, held.index))}</g>`;
  }
  if (mark)
    markup += `<circle class="bonus-ghost" cx="${mark.x}" cy="${mark.y}" r="29" fill="none" stroke="#fff1a0" stroke-width="5"/>`;
  return markup;
}

export function workshopCover(level) {
  const base = ellipse(81, 100, 73, 24, level === 11 ? "#b8d6b1" : "#e2d1ac");
  const art = {
    10:
      path("M19 29Q77 17 128 75", "#b38d60", 19) +
      at(88, 39, fruit(0), 0.78) +
      basket(target("left", 34, 78, 89, 42), "#f6d8a6"),
    11:
      path("M79 30v35l-35 16m35-16 37 16", "#86bac8", 12) +
      at(79, 39, water, 0.7) +
      flower(36, 104, true) +
      flower(122, 104, true),
    12:
      box(16, 44, 78, 43, "#e6b578") +
      box(86, 33, 60, 53, "#8bb7c1") +
      at(47, 61, crate, 0.75) +
      ellipse(45, 93, 15, 15, "#576e73") +
      ellipse(118, 93, 15, 15, "#576e73"),
    13:
      at(74, 52, roller(0, 0), 0.87) +
      at(62, 94, cookie, 0.8) +
      at(109, 94, cookie, 0.72),
    14:
      path("M34 117V17h91v100M80 18v38", "#a48769", 9) +
      box(36, 66, 88, 39, "#e9c89a") +
      at(77, 76, bear, 0.76) +
      at(125, 90, knob(), 0.65),
  };
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${base}${art[level]}</svg>`;
}

export function animationFor(q, draft, motion) {
  const location = draft.items[motion.index];
  const region = places(q, draft).find((place) => place.name === location);
  if (!region) return [];
  const rank = draft.items
    .slice(0, motion.index)
    .filter((item) => item === location).length;
  const [endX, endY] = itemPoint(q, region, motion.index, rank);
  let route = [];
  if (motion.name === "chute_roll")
    route = [
      [575, 218, 0.45],
      [location === "left" ? 401 : 737, 299, 0.77],
    ];
  else if (motion.name === "channel_pour")
    route = [
      [pump.x, 201, 0.18],
      [558, 230, 0.34],
      [location === "left" ? 355 : 781, 316, 0.66],
    ];
  else if (motion.arc)
    route = [[(motion.x + endX) / 2, (motion.y + endY) / 2 - motion.arc, 0.53]];
  return [[motion.x, motion.y, 0], ...route, [endX, endY, 1]].map(
    ([x, y, offset]) => ({
      transform: `translate(${x - endX}px,${y - endY}px)`,
      offset,
    }),
  );
}
