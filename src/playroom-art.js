import { at, landscape } from "./bonus-art.js";
import { dog } from "./art.js";
import { playroomAnswer } from "./playroom-model.js";

const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
const rect = (x, y, w, h, fill, stroke = "#947b5e", r = 13) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const ellipse = (x, y, rx, ry, fill, stroke = "none", w = 4) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const line = (d, c, w = 4) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hit = (role, markup, index = null) =>
  `<g data-workshop="${role}"${index === null ? "" : ` data-index="${index}"`}>${markup}</g>`;
const token = (side) =>
  ellipse(0, 0, 19, 16, side ? "#e9ad74" : "#8bbab2", "#6b7764", 3) +
  line("M-10-2q10-7 18-1", "#fff1c9", 3);
const pin = (down) =>
  `<g transform="rotate(${down ? 70 : 0})">` +
  '<path d="M-11-23q0-13 11-13t11 13l-3 12q0 6 9 15q11 20-2 31h-30q-13-11-2-31q9-9 9-15Z" fill="#f2e3bf" stroke="#8a765d" stroke-width="3"/>' +
  line("M-8-11H8", "#dc846f", 7) +
  "</g>";
const ball =
  ellipse(0, 0, 32, 32, "#84b9c8", "#457781", 4) +
  line("M-18-5q7-14 18-13", "#d4eef0", 6);
const plank = (n, fixed = false) =>
  rect(
    0,
    -22,
    n * 53 - 4,
    44,
    fixed ? "#b5aca0" : "#dfb076",
    fixed ? "#8b8073" : "#97724d",
    7,
  ) + many(n - 1, (i) => line(`M${(i + 1) * 53 - 4} -17v34`, "#ffebc6", 4));
const cutout = (kind, shadow = false) =>
  kind === 1
    ? '<path d="M0-25l8 16 18 3-13 12 3 18L0 16l-16 8 3-18-13-12 18-3Z" fill="' +
      (shadow ? "#79658b" : "#efa964") +
      '" stroke="' +
      (shadow ? "#79658b" : "#a07b52") +
      '" stroke-width="3"/>'
    : ellipse(-8, -24, 6, 16, shadow ? "#79658b" : "#e4b07f") +
      ellipse(8, -24, 6, 16, shadow ? "#79658b" : "#e4b07f") +
      ellipse(
        0,
        0,
        18,
        18,
        shadow ? "#79658b" : "#efc294",
        shadow ? "#79658b" : "#9c7958",
        3,
      ) +
      (shadow
        ? ""
        : ellipse(-6, -2, 2, 2, "#5e5751") + ellipse(6, -2, 2, 2, "#5e5751"));
const carrot =
  '<path d="M-13-9Q0-16 13-9L3 22Q0 29-4 22Z" fill="#e7b575" stroke="#936949" stroke-width="3"/>' +
  line("M0-10L-8-22M0-10V-25M0-10l9-13", "#6f966b", 5) +
  ellipse(-7, -3, 2.4, 2.4, "#9f774f") +
  line("M-8 4l12-3m-9 10 8-3", "#a8754a", 2) +
  rect(-14, 20, 28, 8, "#d9bc87", "#947b57", 3);
const portrait = (who, x, y, size = 54) =>
  ellipse(
    x + size / 2,
    y + size / 2,
    size / 2 + 3,
    size / 2 + 3,
    "#f7e6bc",
    "#aa8d69",
    3,
  ) +
  dog(who).replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" `,
  );
const car =
  rect(-40, -19, 77, 34, "#8db7bd", "#567d81", 8) +
  rect(-14, -36, 33, 20, "#d6e7e3", "#678c8f", 6) +
  ellipse(-24, 18, 11, 11, "#566a6f") +
  ellipse(24, 18, 11, 11, "#566a6f");

export const ballHome = { x: 500, y: 436 };
export const pinPoint = (q, i) => ({
  x: 500 + (i - (q.initial - 1) / 2) * 76,
  y: 211 + ((i + q.variant) % 2) * 29,
});
export const plankPoint = (i) => ({
  x: 195 + (i % 3) * 212,
  y: 422 + Math.floor(i / 3) * 61,
});
export const balanceY = (d, side) => {
  const signed =
    d.items.filter((p) => p === "left").length -
    d.items.filter((p) => p === "right").length;
  return 284 + Math.max(-31, Math.min(31, signed * 17)) * (side ? -1 : 1);
};
const stageX = (i) => 226 + i * 77;
const propX = (i) => 224 + i * 77;
const dragLift = 28;
const shadowHookY = 347;

export function shadowDrop(q, d, held, point) {
  if (held?.role !== "item" || !held.moved) return null;
  const placed = d.items[held.index] === "stage";
  const y = point.y - dragLift;
  // The rest tray and the lowest edge of the hook band share this boundary.
  if (placed && point.x >= 160 && point.x <= 843 && point.y >= 405 && y <= 461)
    return { tray: true };
  if (point.x < stageX(0) - 52 || point.x > stageX(q.initial - 1) + 52 ||
      y < 175 || y > 377 || (point.y >= 379 && held.start.y - point.y < 14))
    return null;
  const occupied = new Set(Object.entries(d.clips)
    .filter(([index]) => Number(index) !== held.index)
    .map(([, clip]) => clip));
  let clip = null;
  // Look at most two clip spacings away. Equal distances favor the left clip.
  let distance = 154;
  for (let i = 0; i < q.initial; i++) {
    const delta = Math.abs(point.x - stageX(i));
    if (!occupied.has(i) && delta < distance) {
      clip = i;
      distance = delta;
    }
  }
  return clip === null ? null : { clip };
}
const drumX = (i) => (i ? 691 : 311);
const balanceX = (i) => (i ? 740 : 258);

function reference(q) {
  const cover = rect(259, 17, 516, 86, "#fff5d8", "#c2a780", 22);
  if (q.type === "pins")
    return (
      cover +
      many(q.answer[0], (i) => at(415 + i * 74, 59, pin(!q.standing), 0.61))
    );
  if (q.type === "drums") {
    if (!q.difference)
      return (
        cover +
        [0, 1]
          .map(
            (side) =>
              portrait(side ? "bingo" : "dad", side ? 538 : 290, 35, 45) +
              many(q.answer[side], (j) =>
                at(
                  (side ? 604 : 359) + (j % 3) * 32,
                  44 + Math.floor(j / 3) * 29,
                  token(side),
                  0.68,
                ),
              ),
          )
          .join("")
      );
    const baselines = [0, 1]
      .map(
        (side) =>
          portrait(side ? "bingo" : "dad", 295, 24 + side * 38, 29) +
          rect(
            355,
            29 + side * 37,
            117,
            25,
            side ? "#ecd3ab" : "#b8d7c8",
            "#aa9779",
            7,
          ),
      )
      .join("");
    return (
      cover +
      baselines +
      line("M371 56v7m85-7v7", "#7d9f87", 4) +
      at(503, 42, token(0), 0.58) +
      at(535, 42, token(0), 0.58) +
      rect(581, 25, 161, 70, "#eee0b6", "#baa481", 14) +
      many(q.initial, (i) =>
        ellipse(
          602 + (i % 5) * 28,
          46 + Math.floor(i / 5) * 27,
          8,
          7,
          "#dcb47d",
          "#a18763",
          2,
        ),
      )
    );
  }
  if (q.type === "bridge")
    return (
      cover +
      at(318, 65, car, 0.72) +
      line("M362 65h56m-12-10 12 10-12 10", "#6d8e78", 5) +
      (q.answer[1]
        ? many(q.answer[1], (i) =>
            at(
              478 + i * 63,
              59,
              rect(-18, -12, 36, 24, "#f5eed8", "#788c87", 8) +
                ellipse(-10, 0, 2.5, 2.5, "#a08866"),
            ),
          )
        : line("M475 66h200", "#9d7b59", 14))
    );
  if (q.type === "shadow")
    return (
      cover +
      q.answer
        .map((n, side) =>
          many(n ?? 0, (i) =>
            at((side ? 562 : 370) + i * 51, 62, cutout(side, true), 0.68),
          ),
        )
        .join("")
    );
  return (
    cover +
    (q.total
      ? many(q.initial, (i) =>
          at(365 + (i % 5) * 61, 43 + Math.floor(i / 5) * 34, carrot, 0.55),
        )
      : line("M374 53H645M500 43V84m-30 0h60", "#8e785c", 6) +
        rect(344, 63, 58, 17, "#d3e6bf", "#a19170", 7) +
        rect(615, 63, 58, 17, "#d3e6bf", "#a19170", 7))
  );
}

function bowling(q, d, held) {
  const ballPoint = held?.role === "ball" && held.moved ? held.point : ballHome;
  const p = held?.aim;
  return (
    rect(159, 147, 691, 340, "#e8d2ac", "#a78d67", 43) +
    '<path d="M422 448h156L683 174H317Z" fill="#f2e1ba" opacity=".46"/>' +
    line("M500 463V382m-22 22 22-22 22 22", "#fbebc9", 8) +
    many(q.initial, (i) => {
      const { x, y } = pinPoint(q, i),
        down = d.items[i] === "down";
      return (
        (down
          ? `<ellipse cx="${x}" cy="${y + 20}" rx="27" ry="19" fill="#ffebae" stroke="#a58350" stroke-width="5" stroke-dasharray="6 5"/>`
          : "") +
        (held?.role === "item" && held.index === i && held.moved
          ? ""
          : hit(
              "item",
              at(x + (down ? 14 : 0), y + (down ? 63 : 0), pin(down)),
              i,
            ))
      );
    }) +
    (p
      ? line(`M${ballPoint.x} ${ballPoint.y}L${p.x} ${p.y}`, "#79a69a", 5) +
        ellipse(p.x, p.y, 43, 47, "none", "#78a298", 5)
      : "") +
    hit("ball", at(ballPoint.x, ballPoint.y, ball))
  );
}

function drums(q, d, held) {
  const counts = [0, 0];
  const stock = d.items.filter((item) => item === "stock").length;
  const supply =
    line("M405 294h-26m220 0h28", "#b7916d", 12) +
    hit(
      "drum-stock",
      rect(407, 250, 189, 101, "#ded9c4", "#a99a80", 15) +
        many(stock, (i) =>
          at(
            429 + (i % 5) * 36,
            277 + Math.floor(i / 5) * 39,
            ellipse(0, 0, 11, 8, "#d2b992", "#ae9777", 2),
          ),
        ) +
        '<path d="M414 260H587L572 272H423Z" fill="#fffaf0" opacity=".74" pointer-events="none"/>',
    );
  return (
    supply +
    [0, 1]
      .map((i) => {
        const x = drumX(i);
        return (
          portrait(i ? "bingo" : "dad", x - 90, 143, 63) +
          line(
            `M${x} 307l${i ? 47 : -47} 42v30`,
            i ? "#d4a06e" : "#83aba6",
            20,
          ) +
          rect(
            x - 127,
            367,
            254,
            113,
            i ? "#f3d8ae" : "#d4e5cd",
            "#9d8970",
            24,
          ) +
          hit(
            "drum",
            at(
              x,
              250,
              rect(-76, -5, 152, 92, i ? "#da9b73" : "#95babe", "#8e7656", 20) +
                ellipse(0, -5, 76, 38, "#ffe8bd", "#907650", 5) +
                line("M-48 36v33m48-35v36m48-34v34", "#fbe2c0", 6),
            ),
            i,
          )
        );
      })
      .join("") +
    d.items
      .map((place, i) => {
        if (
          place === "stock" ||
          (held?.role === "item" && held.index === i && held.moved)
        )
          return "";
        const side = place === "right" ? 1 : 0,
          j = counts[side]++;
        return hit(
          "item",
          at(
            drumX(side) - 87 + (j % 5) * 43,
            395 + Math.floor(j / 5) * 41,
            token(side),
          ),
          i,
        );
      })
      .join("")
  );
}

function bridge(q, d, held, math) {
  const left = 313,
    end = left + q.capacity * 53;
  const full = playroomAnswer(q, d)[0] === q.capacity;
  let x = left + q.initial * 53;
  const length = playroomAnswer(q, d)[0];
  const moving =
    held?.role === "item" && held.moved && !d.planks.includes(held.index);
  const ghostFit =
    moving &&
    held.point.x >= 281 &&
    held.point.x <= end + 35 &&
    held.point.y >= 182 &&
    held.point.y <= 334 &&
    length + q.parts[held.index] <= q.capacity
      ? `<g opacity=".42" pointer-events="none">${at(left + length * 53, 257, plank(q.parts[held.index]))}</g>`
      : "";
  return (
    rect(112, 158, 818, 183, "#a0ced9", "#79a8ad", 38) +
    line("M133 189q57-15 115 1m534 108q55-14 105 0", "#d8eded", 7) +
    rect(112, 213, left - 109, 88, "#cab28b", "#a58d6d", 17) +
    rect(end, 213, 930 - end, 88, "#cab28b", "#a58d6d", 17) +
    rect(left, 224, end - left, 66, "#bcd9d8", "#9bc0bc", 6) +
    ghostFit +
    `<g transform="translate(247 256)"><g${full && (!math || d.solved) ? ' class="playroom-cross"' : ""} style="--cross:${end - 163}px">${car}</g></g>` +
    (q.initial ? at(left, 257, plank(q.initial, true)) : "") +
    d.planks
      .map((i) => {
        const w = q.parts[i] * 53,
          here = x;
        x += w;
        return held?.role === "item" && held.index === i && held.moved
          ? ""
          : hit("item", at(here, 257, plank(q.parts[i])), i);
      })
      .join("") +
    rect(155, 382, 676, 132, "#ead8b3", "#b39a75", 28) +
    q.parts
      .map((n, i) => {
        if (
          d.planks.includes(i) ||
          (held?.role === "item" && held.index === i && held.moved)
        )
          return "";
        const p = plankPoint(i);
        return hit("item", at(p.x, p.y, plank(n)), i);
      })
      .join("")
  );
}

function shadow(q, d, held) {
  const lamp = held?.role === "lamp" ? held.point.x : d.lamp;
  const active = d.items.flatMap((place, i) => (place === "stage" ? [i] : []));
  const size = 1.23 + ((lamp - 209) / 520) * 0.5;
  const drop = shadowDrop(q, d, held, held?.point);
  return (
    rect(180, 130, 647, 200, "#efe1d3", "#ab9475", 26) +
    `<path d="M${lamp - 23} 451L180 373L182 136H823L824 373L${lamp + 23} 451Z" fill="#f5cb69" opacity=".35" pointer-events="none"/>` +
    line("M201 329H807", "#bfa784", 12) +
    rect(183, 379, 635, 62, "#ead5ad", drop?.tray ? "#95632e" : "#ad906a", 17) +
    line("M200 482H807", "#b8966d", 17) +
    active
      .map((i) => at(stageX(d.clips[i] ?? i), 222, cutout(i % 2, true), size))
      .join("") +
    many(q.initial, (i) =>
      (drop?.clip === i
        ? rect(stageX(i) - 34, 307, 68, 65, "#fff0bf", "#986230", 14)
        : "") + rect(stageX(i) - 7, 318, 14, 22, "#bc9267", "#9c7959", 4),
    ) +
    hit(
      "lamp",
      at(
        lamp,
        482,
        rect(-34, -19, 68, 35, "#ead0a1", "#a1875f", 10) +
          ellipse(0, -20, 26, 13, "#fce4a0", "#bc985b", 4) +
          line("M-12 3h24m-17-6-7 6 7 6m10-12 7 6-7 6", "#916d46", 3),
      ),
    ) +
    d.items
      .map((p, i) => {
        if (held?.role === "item" && held.index === i && held.moved) return "";
        return hit(
          "item",
          at(
            p === "stage" ? stageX(d.clips[i] ?? i) : propX(i),
            p === "stage" ? shadowHookY : 420,
            rect(-48, -47, 96, 92, "transparent", "none", 1) + cutout(i % 2),
            0.75,
          ),
          i,
        );
      })
      .join("")
  );
}

function scales(q, d, held) {
  const a = balanceY(d, 0),
    b = balanceY(d, 1),
    ix = [0, 0, 0];
  return (
    rect(98, 220, 320, 210, "#dce9cf", "none", 42) +
    rect(581, 220, 320, 210, "#dce9cf", "none", 42) +
    line("M500 209V392m-54 0h108", "#a48860", 16) +
    `<g class="playroom-beam">${line(`M258 ${a - 69}L740 ${b - 69}`, "#927956", 14)}</g>` +
    ellipse(500, 215, 22, 22, "#e6bb78", "#9c7952", 4) +
    [a, b]
      .map((y, i) => {
        const x = balanceX(i);
        return `<g data-scale-side="${i}">${line(`M${x} ${y - 62}l-140 51m140-51 140 51`, "#9c8b71", 5)}
          ${rect(x - 144, y - 13, 288, 98, "#f0d9b0", "#a5835f", 21)}
          ${line(`M${x - 122} ${y + 72}h244`, "#fdf0cd", 6)}</g>`;
      })
      .join("") +
    rect(159, 442, 681, 71, "#e8d4a5", "#baa074", 21) +
    d.items
      .map((p, i) => {
        const col = p === "stock" ? 0 : p === "left" ? 1 : 2,
          j = ix[col]++;
        if (held?.role === "item" && held.index === i && held.moved) return "";
        const x =
          col === 0 ? 202 + j * 56 : balanceX(col - 1) - 105 + (j % 6) * 42;
        const y =
          col === 0 ? 480 : balanceY(d, col - 1) + 26 + Math.floor(j / 6) * 33;
        const toy = hit("item", at(x, y, carrot, 0.87), i);
        return col === 0 ? toy : `<g data-scale-side="${col - 1}">${toy}</g>`;
      })
      .join("")
  );
}

const scenes = { pins: bowling, drums, bridge, shadow, scales };
export function playroomScene(q, d, { held, math, mark }) {
  const art =
    landscape(false) +
    `<g class="answer-container">${scenes[q.type](q, d, held, math)}</g>` +
    (math ? `<g class="quantity-reference">${reference(q)}</g>` : "");
  const element =
    q.type === "pins"
      ? pin(true)
      : q.type === "drums"
        ? token(d.items[held?.index] === "right" ? 1 : 0)
        : q.type === "bridge"
          ? plank(q.parts[held?.index] || 1)
          : q.type === "shadow"
            ? cutout((held?.index ?? 0) % 2)
            : carrot;
  let ghost = "";
  if (held?.role === "item" && held.moved) {
    const drop = q.type === "shadow" ? shadowDrop(q, d, held, held.point) : null;
    const snapped = drop?.clip !== undefined;
    const x = snapped ? stageX(drop.clip) : held.point.x - (q.type === "bridge" ? 20 : 0);
    const y = snapped ? shadowHookY : held.point.y - dragLift;
    ghost = `<g class="bonus-ghost">${at(x, y, element, snapped ? 0.75 : 0.95)}</g>`;
  }
  return (
    art +
    ghost +
    (mark ? ellipse(mark.x, mark.y, 29, 29, "none", "#fff1a0", 5) : "")
  );
}

export function playroomGuide(q, d) {
  if (q.type === "shadow") {
    const index = d.items.indexOf("stock");
    if (index < 0) return [d.lamp, 482, d.lamp > 500 ? -90 : 90, 0, "swipe"];
    const x = propX(index);
    const start = { x, y: 420 };
    const end = { x, y: shadowHookY + dragLift };
    const drop = shadowDrop(q, d, { role: "item", index, moved: true, start }, end);
    return drop ? [x, 420, stageX(drop.clip) - x, end.y - 420] : null;
  }
  return ({
    pins: [500, 436, -40, -135, "swipe"],
    drums: [311, 280, 0, 0, "tap"],
    bridge: [221, 422, 115, -155],
    scales: [204, 479, 58, -170],
  })[q.type];
}

export function playroomCover(level) {
  const symbol = {
    16: at(104, 82, ball, 0.66) + at(46, 65, pin(false), 0.86),
    17:
      rect(14, 50, 62, 54, "#8bbab2") +
      ellipse(45, 50, 33, 16, "#f5daab", "#9a805e") +
      rect(88, 32, 61, 53, "#e9ad74") +
      ellipse(119, 32, 32, 15, "#f6dbae", "#9a805e"),
    18:
      rect(5, 65, 150, 37, "#9fc9d4", "#7fa5aa") +
      at(12, 70, plank(4), 0.64) +
      at(37, 44, car, 0.6),
    19:
      rect(12, 19, 136, 76, "#eadac9") +
      at(73, 56, cutout(0, true), 0.75) +
      at(122, 64, cutout(1, true), 0.62) +
      at(46, 103, cutout(0), 0.6),
    20:
      line("M80 44v59m-26 0h52m-75-56h99", "#97784f", 7) +
      at(38, 65, carrot, 0.7) +
      at(122, 65, carrot, 0.7) +
      rect(13, 76, 47, 15, "#eacd9d") +
      rect(98, 76, 47, 15, "#eacd9d"),
  };
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${ellipse(79, 106, 66, 14, "#c3d5b1")}${symbol[level]}</svg>`;
}
