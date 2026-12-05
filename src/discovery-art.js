import { dog } from "./art.js";
import { at, landscape } from "./bonus-art.js";
import {
  fitted,
  discoveryNeeds,
  laneY,
  measured,
  ropeLeft,
  ropeY,
  unitWidth,
} from "./discovery-model.js";
import {
  beadBin,
  beadBell,
  beadChoices,
  beadHandle,
  beadPreview,
  matCar,
  matChoices,
  measureEnd,
  pieceLanding,
  ropeMouth,
  shoeBox,
  shoeGate,
  shoePerson,
  shoeSlot,
  shoeStockPoint,
  unitChoices,
  unitSource,
} from "./discovery-play.js";

const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const line = (d, color = "#927862", width = 5, dash = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect = (x, y, w, h, fill, stroke = "#9c826b", r = 15) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const circle = (x, y, r, fill, stroke = "none", w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const hit = (role, art, index = null) =>
  `<g data-workshop="${role}"${index === null ? "" : ` data-index="${index}"`}>${art}</g>`;
const mutedGold = "#e6bf83";
const ropeColors = ["#d3a3c9", "#9fc7ba"];
const ropeInk = ["#8d6484", "#517d76"];
const bead = (side = 0) =>
  circle(0, 0, 18, ropeColors[side], ropeInk[side]) +
  line("M-9-5q4-6 12-7", "#fff0df", 3) +
  circle(8, 7, 3, ropeInk[side]);

function compareCard(p, icon, selected) {
  return at(
    p.x,
    p.y,
    rect(
      -57,
      -34,
      114,
      68,
      selected ? "#fff0b8" : "#f5ead4",
      selected ? "#97735c" : "#b9a487",
      22,
    ) + icon,
  );
}
const pairIcon = () =>
  at(-17, 0, bead(0), 0.72) +
  at(17, 0, bead(1), 0.72) +
  line("M-4 0H5", "#b59162", 3, "2 4");

function beadScene(q, d, held) {
  const rows = beadPreview(d, held);
  const paired = rows[0].map((x) => rows[1].find((b) => Math.abs(x - b) < 16));
  const align = d.linked || (held?.role === "rope-pull" && held.moved);
  const links = paired
    .map((x, i) =>
      x === undefined
        ? ""
        : line(`M${rows[0][i]} 245L${x} 308`, "#bb9463", align ? 5 : 3, "4 7"),
    )
    .join("");
  const setup =
    rect(156, 160, 741, 229, "#f3dfb9", "#ad886c", 37) +
    line("M183 177H868M183 371H868", "#f9edcf", 4) +
    links;
  const strands = rows
    .map((group, side) => {
      const y = ropeY[side];
      return (
        line(`M${ropeLeft - 46} ${y}H860`, ropeInk[side], 6) +
        circle(184, y, 13, mutedGold, "#a48057") +
        (q.mode === "thread" && side === 0
          ? at(
              ropeMouth.x,
              y,
              line("M-11-25q35 0 32 23q-1 20-20 20", "#8d6484", 8) +
                circle(0, 0, 30, "none", "#d6a97c", 2) +
                line(
                  "M-58-30h43m-43 0 9-7m-9 7 9 7m34-7-9-7m9 7-9 7",
                  "#a67697",
                  3,
                  "4 3",
                ),
            )
          : circle(860, y, 12, mutedGold, "#a48057")) +
        group
          .map((x, i) =>
            hit(
              "field-bead",
              at(
                x,
                y,
                rect(-19, -29, 38, 58, "transparent", "none") + bead(side),
              ),
              side * 10 + i,
            ),
          )
          .join("") +
        (q.mode === "thread" && side === 0
          ? ""
          : hit(
              "rope-pull",
              at(
                beadHandle(group),
                y,
                rect(-19, -27, 38, 54, "#efdbad", "#aa8661", 16) +
                  line("M-6-9v18m12-18v18", ropeInk[side], 4),
              ),
              side * 10,
            ))
      );
    })
    .join("");
  const controls =
    !d.free && q.mode === "relate"
      ? beadChoices
          .map((p, i) =>
            hit(
              "bead-choice",
              compareCard(
                p,
                i === 2 ? pairIcon() : at(0, 0, bead(i), 1.13),
                i === d.selected,
              ),
              i,
            ),
          )
          .join("")
      : "";
  const alignPress = hit(
    "rope-align",
    at(
      846,
      112,
      rect(-36, -35, 72, 70, "#ead7b1") +
        line("M-20-15H20M-20 15H20M0-12v24", "#a88a6b", 4, "4 4") +
        at(0, -15, bead(0), 0.6) +
        at(0, 15, bead(1), 0.6),
    ),
  );
  const source =
    q.mode === "thread"
      ? hit(
          "bead-stock",
          at(
            beadBin.x,
            beadBin.y,
            rect(-78, -35, 156, 70, "#d8b48b") +
              at(-32, 0, bead(), 0.9) +
              at(0, -8, bead(), 0.9) +
              at(33, 3, bead(), 0.9),
          ),
        )
      : "";
  const ghost =
    held?.moved &&
    (held.role === "bead-stock" ||
      (q.mode === "thread" && held.role === "field-bead" && held.point.y > 395))
      ? at(held.point.x, held.point.y - 22, bead())
      : "";
  const bellReady =
    q.mode === "thread"
      ? d.beads[0].length === d.beads[1].length
      : !discoveryNeeds(q, d);
  const bell = d.free
    ? ""
    : hit(
        "bead-bell",
        at(
          beadBell.x,
          beadBell.y,
          rect(-35, -37, 70, 74, bellReady ? "#ffeba7" : "#dbd0c4", "#a17e66") +
            `<g class="${bellReady ? "discovery-bell-ready" : "discovery-bell-idle"}">` +
            '<path d="M-20 12q7-7 7-21a13 13 0 0 1 26 0q0 14 7 21Z" fill="#dbab70" stroke="#946d50" stroke-width="4"/>' +
            circle(0, 17, 5, "#9d755a") +
            circle(0, -23, 4, "#fff1c0", "#a37a56") +
            "</g>",
        ),
      );
  return (
    setup + strands + alignPress + controls + source + bell + floating(ghost)
  );
}

const shoeColors = ["#83b4c7", "#e6b176", "#b4a2ca", "#e3a0a6"];
const shoeInk = ["#557f93", "#976847", "#806997", "#9b6269"];
const names = ["dad", "bluey", "bingo"];

function shoeArt(info, ghost = false) {
  const { owner, foot } = info;
  const scale = [1.12, 0.94, 0.79, 0.9][owner];
  const c = shoeColors[owner],
    ink = shoeInk[owner];
  const path = `<path d="M-27-13Q-36-21-27-26Q-8-31 5-16Q12-8 17-7L26-8Q31-8 31 2V11Q31 18 22 18H-12Q-23 15-20 6Q-18-2-27-13Z" fill="${ghost ? "#fbedd1" : c}" stroke="${ink}" stroke-width="3" stroke-dasharray="${ghost ? "4 3" : ""}"/>`;
  const pattern =
    owner === 0
      ? line("M-14-7v14m9-15v14", ink, 3)
      : owner === 1
        ? circle(-9, -2, 3, ink) + circle(0, 4, 3, ink) + circle(6, -4, 3, ink)
        : owner === 2
          ? line("M-9 7L-3-5 3 7-9-1H3Z", ink, 2)
          : line("M-16-6l6 8 6-8 6 8 6-8", ink, 3);
  return `<g transform="scale(${foot ? -scale : scale} ${scale})">${path + pattern}</g>`;
}

function shoeScene(q, d, held) {
  const faces = q.profiles
    .map((owner, i) => {
      const x = shoePerson(q, i),
        size = [120, 103, 88][owner];
      return hit(
        "shoe-family",
        dog(names[owner]).replace(
          "<svg ",
          `<svg x="${x - size / 2}" y="${248 - size}" width="${size}" height="${size}" `,
        ),
        i,
      );
    })
    .join("");
  const slots = q.slots
    .map((slot, i) => {
      const p = shoeSlot(q, i);
      return at(
        p.x,
        p.y,
        rect(-38, -31, 76, 62, "#f7ebd6", "#d6b998") + shoeArt(slot, true),
      );
    })
    .join("");
  const counting =
    q.mode === "count" && fitted(d) === q.slots.length && !d.free;
  const pairs = q.stock
    .map((item, i) => {
      const place = d.shoes[i];
      const { x, y } = Number.isInteger(place)
        ? shoeSlot(q, place)
        : shoeStockPoint(d, i);
      const counted = d.counted.includes(i);
      const boxed = place === "box";
      return hit(
        "field-shoe",
        at(
          x,
          y,
          rect(
            boxed ? -18 : -32,
            -30,
            boxed ? 36 : 64,
            60,
            counted ? "#fff1ab" : "transparent",
            counted ? "#c99a55" : "none",
          ) +
            (counted
              ? `<g class="discovery-count-dot">${circle(0, -32, 11, "#eab564", "#a67a56")}${circle(-3, -35, 3, "#fff3ba")}</g>`
              : "") +
            (boxed ? at(0, 0, shoeArt(item), 0.61) : shoeArt(item)),
        ),
        i,
      );
    })
    .join("");
  const bin =
    q.mode === "box"
      ? `<g data-shoe-box>${at(
          shoeBox.x,
          shoeBox.y,
          rect(-57, -34, 114, 69, "#bca3c7", "#866e97", 14) +
            line("M-44-20H44", "#d8c6df", 4) +
            at(2, -9, shoeArt({ owner: 3, foot: 0 }, true), 0.48),
        )}</g>`
      : "";
  const ghost =
    held?.role === "field-shoe" && held.moved
      ? at(held.point.x, held.point.y - 26, shoeArt(q.stock[held.index]))
      : "";
  return (
    rect(158, 132, 689, 199, "#e7d0ab", "#b99a76", 30) +
    (d.solved || d.exited
      ? `<g class="discovery-family-hop">${faces}</g>`
      : faces) +
    slots +
    rect(158, 375, 654, 100, counting ? "#ffefbc" : "#e6c19c", "#b38b6a", 30) +
    bin +
    pairs +
    hit(
      "shoe-gate",
      at(
        shoeGate.x,
        shoeGate.y,
        rect(
          -34,
          -44,
          68,
          81,
          d.solved || d.exited || !discoveryNeeds(q, d) ? "#9ec9ad" : "#cfab86",
          "#877760",
          12,
        ) +
          (!discoveryNeeds(q, d)
            ? `<path class="discovery-open-door" d="M-14 32v-42q14-25 29 0v42Z" fill="#fff0ba"/>`
            : "") +
          line("M-15 36v-49q15-22 30 0v49", "#fbecd3", 5) +
          circle(10, 6, 4, "#8a765d"),
      ),
    ) +
    floating(ghost)
  );
}

const car =
  rect(-34, -11, 68, 25, "#86b4bc", "#5c7981", 8) +
  rect(-12, -26, 33, 17, "#c7e0df", "#64898c", 6) +
  circle(-20, 15, 8, "#627780") +
  circle(21, 15, 8, "#627780");
const brick = (kind, translucent = false) =>
  rect(
    0,
    -22,
    unitWidth * kind,
    44,
    translucent ? "#fff2b5" : kind === 1 ? "#edb976" : "#bba3ca",
    kind === 1 ? "#96724c" : "#806887",
    6,
  ) +
  (kind === 1 ? circle(29, 0, 5, "#a97c52") : line("M37 0H79", "#8c719c", 5));

function measureChoice(q, d, i) {
  if (q.mode === "units") {
    const step = 87 / d.pieces[i];
    return many(d.pieces[i], (j) =>
      rect(
        -43.5 + j * step,
        -13,
        step - 2,
        26,
        i ? "#bba3ca" : "#edb976",
        i ? "#806887" : "#96724c",
        4,
      ),
    );
  }
  if (i === 2)
    return (
      rect(-34, -21, 68, 14, "#b3cdb3") +
      rect(-34, 7, 68, 14, "#c9b8d5") +
      line("M-36-25v51m72-51v51", "#8a9f8a", 2, "3 2")
    );
  return (
    rect(-32, -14, 64, 28, i ? "#c9b8d5" : "#b3cdb3") +
    line(i ? "M-25 8H25" : "M-25-8H25", "#6c7d6f", 3)
  );
}

function matScene(q, d, held) {
  const complete = measured(q, d);
  const mats = q.lanes
    .map((n, i) => {
      const x = q.starts[i],
        y = laneY(i, q.lanes.length),
        w = n * unitWidth;
      const color = i === 0 || q.mode === "units" ? "#b3cdb3" : "#c9b8d5";
      const active = (d.drove || d.solved) && d.pieces[i] > 0;
      const distance =
        Math.max(18, d.pieces[i] * q.units[i] * unitWidth - 53) / 0.75;
      const carArt = `<g class="${active ? "discovery-test-drive" : ""}" style="--drive-length:${distance}px">${car}</g>`;
      return (
        rect(x, y - 45, w, 90, color, "#8d9178", 15) +
        line(`M${x} ${y - 45}v90m${w} -90v90`, "#647770", 6) +
        line(
          `M${x + 13} ${y - 32}h${w - 26}m-${w - 26} 64h${w - 26}`,
          "#f6edd5",
          4,
          "3 9",
        ) +
        many(d.pieces[i], (j) =>
          hit(
            "unit-piece",
            at(x + j * unitWidth * q.units[i], y, brick(q.units[i])),
            i * 10 + j,
          ),
        ) +
        (d.drove || d.solved ? at(x + 26, y - 33, carArt, 0.75) : "")
      );
    })
    .join("");
  const source =
    `<g data-unit-tray>${rect(
      150,
      403,
      q.mode === "units" ? 312 : 165,
      93,
      "#d9b58b",
      "#ad8a64",
      26,
    )}</g>` +
    [...new Set(q.units)]
      .map((kind) => {
        const p = unitSource[kind - 1];
        return hit(
          "unit-stock",
          at(p.x - (kind * unitWidth) / 2, p.y, brick(kind)),
          kind,
        );
      })
      .join("");
  const options =
    complete && !d.free && q.mode !== "lay"
      ? (q.mode === "units" ? unitChoices : matChoices)
          .map((p, i) =>
            hit(
              "mat-choice",
              compareCard(p, measureChoice(q, d, i), i === d.selected),
              i,
            ),
          )
          .join("")
      : "";
  const kind =
    held?.role === "unit-stock"
      ? held.index
      : held?.role === "unit-piece"
        ? q.units[Math.floor(held.index / 10)]
        : null;
  const target =
    kind && held?.moved && held.role === "unit-stock"
      ? pieceLanding(q, d, kind, held.point)
      : -1;
  const hint =
    target >= 0
      ? at(
          measureEnd(q, d, target),
          laneY(target, q.lanes.length),
          brick(kind, true),
        )
      : "";
  const ghost =
    kind && held?.moved
      ? at(
          held.point.x - (unitWidth * kind) / 2,
          held.point.y - 27,
          brick(kind),
        )
      : "";
  return (
    rect(148, 123, 760, 263, "#f0dfc1", "#b99a77", 30) +
    (q.mode === "units"
      ? line(
          `M${q.starts[0]} 145v226m${q.lanes[0] * unitWidth} -226v226`,
          "#96a99a",
          3,
          "7 7",
        )
      : "") +
    mats +
    hint +
    source +
    options +
    hit(
      "mat-car",
      at(
        matCar.x,
        matCar.y,
        rect(
          -47,
          -42,
          94,
          80,
          complete ? "#fff0af" : "#ecddc2",
          "#a08060",
          18,
        ) + car,
      ),
    ) +
    floating(ghost)
  );
}

const floating = (ghost) =>
  ghost ? `<g class="bonus-ghost">${ghost}</g>` : "";
export function discoveryScene(q, d, { held, mark }) {
  const art =
    q.type === "rope-beads"
      ? beadScene(q, d, held)
      : q.type === "shoe-pairs"
        ? shoeScene(q, d, held)
        : matScene(q, d, held);
  return (
    landscape(false) +
    `<g class="answer-container">${art}</g>` +
    (mark ? circle(mark.x, mark.y, 30, "none", "#fff1a0", 5) : "")
  );
}

export function discoveryGuide(q, d) {
  if (q.type === "rope-beads") {
    if (q.mode === "thread" && !d.free)
      return d.operations
        ? [beadBell.x, beadBell.y, 0, 0, "tap"]
        : [beadBin.x, beadBin.y, 0, -50];
    if (q.mode === "thread" && d.beads[0].length < d.beads[1].length)
      return [
        beadBin.x,
        beadBin.y,
        ropeMouth.x - beadBin.x,
        ropeMouth.y - beadBin.y,
      ];
    if (q.mode === "thread" && d.beads[0].length > d.beads[1].length)
      return [
        d.beads[0].at(-1),
        ropeY[0],
        beadBin.x - d.beads[0].at(-1),
        beadBin.y - ropeY[0],
      ];
    if (!d.operations) return [beadHandle(d.beads[0]), ropeY[0], -91, 0];
    if (!d.free && !discoveryNeeds(q, d))
      return [beadBell.x, beadBell.y, 0, -16];
    return null;
  }
  if (q.type === "shoe-pairs") {
    if (!d.free) {
      const loose = d.shoes.indexOf(null);
      if (loose < 0) return [shoeGate.x, shoeGate.y, 0, 0, "tap"];
      const from = shoeStockPoint(d, loose);
      return [from.x, from.y, 0, -48];
    }
    const next = q.slots.findIndex((_, i) => !d.shoes.includes(i));
    if (next < 0)
      return q.mode === "pair" ? [shoeGate.x, shoeGate.y, 0, 0, "tap"] : null;
    const shoe = q.stock.findIndex(
      (item, i) =>
        d.shoes[i] === null &&
        item.owner === q.slots[next].owner &&
        item.foot === q.slots[next].foot,
    );
    if (shoe < 0) return null;
    const from = shoeStockPoint(d, shoe);
    const to = shoeSlot(q, next);
    return [from.x, from.y, to.x - from.x, to.y - from.y];
  }
  const lane = q.lanes.findIndex((n, i) => d.pieces[i] * q.units[i] < n);
  if (lane < 0) return q.mode === "lay" ? [matCar.x, matCar.y, 0, -17] : null;
  const p = unitSource[q.units[lane] - 1];
  const x = measureEnd(q, d, lane) + (q.units[lane] * unitWidth) / 2;
  return [p.x, p.y, x - p.x, laneY(lane, q.lanes.length) - p.y];
}

const miniatureMat = (x, y, width, count, kind, color = "#b3cdb3") =>
  at(
    x,
    y,
    rect(0, 0, width, 26, color, "#839384", 8) +
      (count
        ? many(count, (i) =>
            at(
              (i * width) / count + 2,
              13,
              brick(kind),
              (width / count - 3) / (kind * unitWidth),
            ),
          )
        : ""),
  );

export function discoveryCover(level) {
  const rope = (upper, lower) =>
    line("M14 50H147M14 86H147", "#927862", 5) +
    upper.map((x) => at(x, 50, bead(0), 0.55)).join("") +
    lower.map((x) => at(x, 86, bead(1), 0.55)).join("");
  const shoes = (owner, x, y) =>
    at(x - 21, y, shoeArt({ owner, foot: 0 }), 0.65) +
    at(x + 21, y, shoeArt({ owner, foot: 1 }), 0.65);
  const subject = {
    24: rope([30, 61, 93, 125], [27, 48, 69, 90]),
    25:
      rope([30, 60, 90], [30, 60, 90, 120]) +
      line("M30 58v20m30-20v20m30-20v20", "#b59266", 2, "3 4"),
    26:
      rope([32, 65, 98], [32, 65, 98, 131]) +
      at(133, 32, line("M-14 0h26l-7-5m7 5-7 5", "#a47796", 3)) +
      at(126, 49, bead(0), 0.62),
    27: shoes(0, 70, 60) + shoes(2, 100, 93),
    28:
      shoes(1, 47, 61) +
      rect(94, 53, 54, 42, "#bca3c7") +
      at(120, 70, shoeArt({ owner: 3, foot: 0 }), 0.63),
    29:
      at(45, 67, shoeArt({ owner: 2, foot: 0 }), 0.77) +
      at(101, 67, shoeArt({ owner: 2, foot: 1 }), 0.77) +
      circle(127, 93, 8, "#eab564"),
    30: miniatureMat(14, 67, 121, 4, 1) + at(46, 55, car, 0.53),
    31:
      miniatureMat(52, 39, 90, 3, 1) +
      miniatureMat(14, 76, 110, 4, 1, "#c9b8d5"),
    32:
      miniatureMat(17, 39, 125, 6, 1) +
      miniatureMat(17, 76, 125, 3, 2) +
      line("M17 33v75m125-75v75", "#819785", 2, "3 4"),
  }[level];
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${subject}</svg>`;
}

export function discoveryResult(level, q) {
  if (q.type !== "mat-measure" || q.mode !== "units")
    return discoveryCover(level);
  const panels = q.units
    .map((kind, i) =>
      miniatureMat(15, 21 + i * 61, 230, q.lanes[i] / kind, kind),
    )
    .join("");
  return `<svg class="discovery-result-picture" viewBox="0 0 260 127" aria-hidden="true">${panels}${line("M15 12v104m230-104v104", "#819785", 3, "5 6")}</svg>`;
}
