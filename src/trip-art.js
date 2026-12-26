import { gestureHand } from "./interaction-art.js";
import {
  nightIcons,
  moonRabbit,
  nightScene,
  goldStar,
  crescent,
  littleCar,
} from "./lantern-art.js";
import {
  parcelDraft,
  parcelMove,
  parcelProgress,
  parcelAnswer,
  parcelRelease,
  cargoPoint,
  boatX,
  lightPoint,
  openLamp,
} from "./trip-model.js";

import {
  ink,
  paper,
  gold,
  pink,
  sea,
  ice,
  each,
  at,
  rect,
  dot,
  line,
  target,
  duck,
} from "./trip-parts.js";
import { deliveryScene, deliveryGuide } from "./delivery-art.js";
import { distribution } from "./delivery-model.js";

const wave = (x, y) => at(x, y, line("M-29 0q13 14 28 0t28 0", "#91caca", 5));
const blank = dot(0, 0, 26, "#fffaf0", "#bb9273");
const glowing = dot(0, 0, 44, "#ffce6a38") + dot(0, 0, 34, "#ffce6a4a");
const colours = [gold, sea, pink];
const lamp = (i) =>
  [
    goldStar,
    line("M0-31L33 0L0 31L-33 0Z", ink, 4, sea) + dot(0, 0, 11, paper),
    dot(0, 0, 30, pink, ink) + dot(-7, -7, 8, paper),
  ][i];
const lantern = (i) =>
  rect(-17, -42, 34, 12, "#bf7a57", ink, 4) +
  lamp(i) +
  line("M0 33v10", gold, 6);
const banner = (n, art, y = 71, x = 500, step = 73, scale = 0.88) =>
  each(n, (i) =>
    at(
      x + (i - (n - 1) / 2) * step,
      y,
      typeof art === "function" ? art(i) : art,
      scale,
    ),
  );

function request(q) {
  const { a, b, task } = q;
  const base = rect(90, 11, 820, 119, paper, "#c69a78", 34);
  const pair = at(378, 68, moonRabbit(80)) + at(631, 65, duck, 0.83);
  switch (task) {
    case "add":
      return (
        base +
        banner(a, goldStar, 69, 334) +
        banner(b, goldStar, 69, 667) +
        line("M480 69h40M500 49v40", ink, 9)
      );
    case "sub":
      return (
        base +
        banner(
          a,
          (i) =>
            goldStar + (i < a - b ? "" : line("M-32 34L32 -34", "#b44157", 9)),
        )
      );
    case "fill":
      return base + banner(a, (i) => (i < b ? goldStar : blank));
    case "diff":
    case "hidden": {
      const start = 500 - (a - 1) * 40;
      return (
        base +
        banner(a, goldStar, 44, 500, 80, 0.72) +
        banner(b, goldStar, 99, start + (b - 1) * 40, 80, 0.72) +
        (task === "hidden"
          ? at(
              start + (a + b - 1) * 40,
              95,
              rect(
                -40 * (a - b),
                -23,
                80 * (a - b),
                46,
                "#b7c5eb",
                "none",
                23,
              ) + dot(0, -7, 20, "#b7c5eb"),
            )
          : "")
      );
    }
    case "share":
      return base + pair + line("M475 58h50M475 80h50", ink, 8);
    case "more":
    case "less":
      return (
        base +
        pair +
        line(
          task === "more" ? "M481 44l40 25 -40 25" : "M521 44l-40 25 40 25",
          ink,
          8,
        )
      );
    case "double":
      return (
        base +
        banner(
          a,
          goldStar +
            line("M-12 41l-17 15M12 41l17 15", ink, 4) +
            dot(-35, 72, 13, pink) +
            dot(35, 72, 13, pink),
          46,
          500,
          148,
          0.82,
        )
      );
    default:
      return base + banner(a, goldStar);
  }
}
function hull(i, flash) {
  return (
    line(
      "M-206 -4H206L168 44H-161Q-190 35 -206 -4Z",
      ink,
      5,
      flash ? gold : i ? sea : pink,
    ) +
    line("M-197 0H195", paper, 7) +
    each(5, (j) => dot((j - 2) * 58, 21, 9, ice, ink))
  );
}
function boats(q, d, g, delivering) {
  const item = nightIcons[q.kind];
  let s = each(7, (i) => wave(66 + i * 145, 450 - (i % 2) * 9));
  if (!delivering) {
    s += request(q) + rect(66, 146, 868, 107, "#424c80", "#7d8fcc", 50);
    s += each(2, (i) =>
      at(
        boatX(i),
        411,
        rect(
          -209,
          -149,
          418,
          161,
          i ? "#28757d" : "#945978",
          i ? sea : pink,
          32,
        ) +
          hull(i, g?.role === "cargo" && d.places[g.index] === i) +
          at(-186, -133, i ? duck : moonRabbit(81), 0.83),
      ),
    );
    s += each(q.total, (i) => {
      const [x, y] = cargoPoint(q, d, i);
      if (g?.role === "cargo" && g.moved && g.index === i)
        return at(x, y, blank, 0.9);
      return target(
        "cargo",
        i,
        x,
        y,
        at(0, 0, item, d.places[i] < 0 ? 1 : 0.78),
        94,
        d.places[i] < 0 ? 100 : 72,
      );
    });
    if (g?.role === "cargo" && g.moved)
      s += at(g.x, Math.max(48, g.y - 34), glowing + item);
    return s;
  }
  s += at(500, 66, crescent, 1.12);
  for (const side of [0, 1]) {
    const x = boatX(side),
      y = 402 - d.sails[side];
    s +=
      line(`M${x - 159} 116h318`, "#958666", 25) +
      line(`M${x - 159} 109h318`, "#edcd93", 9) +
      (d.sails[side] === 240
        ? at(x, 54, goldStar)
        : at(x, 231, line("M0 68V-23M-22 0L0 -23L22 0", "#a9dfea", 9)));
    s += target(
      "sail",
      side,
      x,
      y,
      hull(side, d.sails[side] === 240) +
        at(-154, -53, side ? duck : moonRabbit(86)) +
        banner(
          d.places.filter((k) => k === side).length,
          item,
          -38,
          26,
          55,
          0.63,
        ),
      426,
      148,
    );
  }
  return s;
}
function chain(q, d, g, delivering) {
  if (delivering) {
    const ends = d.sails.map((v) => 350 - v),
      lights = [...q.sequence, ...d.places];
    const y = (t) =>
      ends[0] * (1 - t) + ends[1] * t + 34 * Math.sin(Math.PI * t);
    return (
      at(500, 66, crescent, 1.06) +
      each(
        2,
        (i) =>
          line(`M${90 + 820 * i} 109V386`, "#b89672", 23) +
          at(
            90 + i * 820,
            110,
            dot(0, 0, 47, "#fff4c72c", paper) + dot(0, 0, 22, "#6f6394", gold),
          ) +
          (d.sails[i] < 120
            ? at(
                90 + i * 820,
                ends[i] - 93,
                line("M0 22V-22M-18 -7L0 -25L18 -7", paper, 7),
              )
            : ""),
      ) +
      line(
        "M90 " +
          ends[0] +
          each(30, (i) => `L${90 + ((i + 1) * 820) / 30} ${y((i + 1) / 30)}`),
        paper,
        8,
      ) +
      each(lights.length, (i) => {
        const t = (i + 1) / (lights.length + 1);
        return at(90 + t * 820, y(t) + 32, glowing + lantern(lights[i]), 0.78);
      }) +
      each(2, (i) =>
        target(
          "sail",
          i,
          90 + 820 * i,
          ends[i],
          dot(0, 0, 41, gold, ink) +
            (d.sails[i] === 240
              ? line("M-18 1L-4 15L21 -17", ink, 8)
              : dot(0, 0, 19, ink)),
          122,
          125,
        ),
      )
    );
  }
  let s = q.repeat
    ? line("M39 128H961", "#d7bb8d", 8) +
      dot(40, 128, 10, gold) +
      dot(960, 128, 10, gold) +
      q.sequence
        .map((value, i) =>
          at(
            lightPoint(q, i - q.sequence.length)[0],
            167,
            lantern(value) +
              // A short brass fastener identifies lamps that belong to the example.
              rect(-11, -53, 22, 15, gold, ink, 5) +
              dot(0, -46, 3, ink),
          ),
        )
        .join("") +
      each(
        Math.ceil((q.sequence.length + q.answer.length) / q.answer.length),
        (group) => {
          const start = group * q.answer.length - q.sequence.length;
          const x = lightPoint(q, start)[0] - 34;
          const x2 =
            lightPoint(
              q,
              Math.min(q.answer.length - 1, start + q.answer.length - 1),
            )[0] + 34;
          return line(
            `M${x} 229Q${(x + x2) / 2} 261 ${x2} 229`,
            group >= 2 ? gold : "#a19ad9",
            5,
          );
        },
      )
    : rect(77, 18, 846, 119, paper, ink, 33) +
      banner(q.sequence.length, (i) => lantern(q.sequence[i]), 78, 500, 111) +
      at(
        500,
        162,
        line(
          q.mirror
            ? "M40 0H-40L-25 -12M-40 0L-25 12"
            : "M-40 0H40L25 -12M40 0L25 12",
          paper,
          6,
        ),
      ) +
      line("M178 208H822", "#d7bb8d", 8);
  s += each(d.places.length, (i) => {
    const [x, y, half] = lightPoint(q, i),
      value = d.places[i];
    const tile = dot(
      0,
      0,
      46,
      g?.slot === i ? "#736ca4" : "#525e8a",
      g?.slot === i ? gold : value < 0 ? "#e6dbbb" : "#8892bd",
    );
    if (value < 0)
      return target(
        "demo",
        i,
        x,
        y,
        i === openLamp(d)
          ? '<g class="next-loop">' +
              dot(0, 0, 46, "#675c83", gold) +
              line("M-10 -82L0 -68L10 -82", gold, 7) +
              "</g>"
          : tile,
        Math.min(half * 2 - 3, 124),
        125,
      );
    return target(
      "light",
      i,
      x,
      y,
      tile + lantern(value),
      Math.min(half * 2 - 3, 124),
      125,
    );
  });
  if (g?.role === "light" && g.moved)
    s += rect(
      160,
      315,
      680,
      152,
      g.y >= 322 ? "#ffef9e70" : "#ffffff20",
      gold,
      49,
    );
  s += each(3, (i) =>
    target(
      "newLight",
      i,
      286 + i * 214,
      391,
      dot(0, 0, 67, paper, "#cdad83") + lantern(i),
      152,
      139,
    ),
  );
  if (g?.moved && ["newLight", "light"].includes(g.role))
    s += at(g.x, Math.max(50, g.y - 41), glowing + lantern(g.light));
  return s;
}
function board(n, i) {
  return (
    rect(-39 * n, -29, 78 * n, 58, colours[i % 3], ink, 9) +
    each(n, (j) =>
      at((j - (n - 1) / 2) * 78, 0, dot(0, 0, 9, paper, "#996e53")),
    )
  );
}
function bridge(q, d, g, delivering) {
  const start = 500 - 41 * q.length;
  let s =
    rect(135, 13, 730, 97, paper, ink, 36) +
    banner(q.pieces, goldStar, 62) +
    rect(25, 191, start - 23, 75, "#a18170", ink) +
    rect(1000 - start, 191, start - 23, 75, "#a18170", ink) +
    each(q.length, (i) =>
      rect(start + 82 * i + 3, 189, 76, 64, "#dae4ff", "#b19d94", 7),
    );
  let used = 0;
  s += d.bridge
    .map((i) => {
      const n = q.blocks[i],
        x = start + 82 * (used + n / 2);
      used += n;
      return delivering
        ? at(x, 221, board(n, i))
        : target("board", i, x, 221, board(n, i), 80 * n, 100);
    })
    .join("");
  if (delivering) {
    return (
      s +
      at(876, 133, d.returning ? "" : goldStar) +
      target(
        "car",
        0,
        107 + d.travel,
        149,
        at(0, 0, littleCar, 1.2) +
          (d.returning ? at(19, -23, goldStar, 0.62) : ""),
        132,
        121,
      ) +
      at(
        514,
        337,
        line(
          d.returning
            ? "M102 0H-102L-78 -22M-102 0L-78 22"
            : "M-102 0H102L78 -22M102 0L78 22",
          paper,
          10,
        ),
      )
    );
  }
  let left = 66;
  s += q.blocks
    .map((n, i) => {
      const x = left + n * 39;
      left += n * 78 + 18;
      return d.bridge.includes(i)
        ? rect(x - 39 * n, 356, 78 * n, 58, "#455684", "#8583a5", 13)
        : target("board", i, x, 385, board(n, i), 80 * n + 6, 106);
    })
    .join("");
  if (g?.role === "board" && g.moved) {
    const half = q.blocks[g.index] * 39 + 6;
    s += at(
      Math.min(1000 - half, Math.max(half, g.x)),
      Math.max(38, g.y - 35),
      board(q.blocks[g.index], g.index),
    );
  }
  return s;
}
function parcelArt(q, d, g) {
  const delivering = ["action", "done"].includes(d.phase);
  if (distribution(q) && q.type !== "boats")
    return (delivering ? "" : request(q)) + deliveryScene(q, d, g, delivering);
  return { boats, chain, bridge }[q.type](q, d, g, delivering);
}
function parcelGuide(q, d, svg, step) {
  if (d.actions) return "";
  if (distribution(q) && q.type !== "boats") return deliveryGuide(q, d, step);
  const targets = [...svg.querySelectorAll("[data-yard]")].filter(
    (t) =>
      t.dataset.yard !== "demo" &&
      (t.dataset.yard !== "sail" || d.sails[+t.dataset.index] < 240),
  );
  const pool =
    q.type === "chain" && d.phase === "math" && d.places.includes(-1)
      ? targets.filter((t) => t.dataset.yard === "newLight")
      : targets;
  const a = pool[step % pool.length]?.dataset;
  if (!a) return "";
  const x = +a.x,
    y = +a.y;
  if (a.yard === "newLight" && d.places.includes(-1)) {
    const [u, v] = lightPoint(q, openLamp(d));
    // Treat all available colours equally. The child chooses one to tap
    // or drag. The hand indicates only the open socket.
    const rings = pool
      .map((t) =>
        at(
          +t.dataset.x,
          +t.dataset.y,
          '<circle r="48" fill="none" stroke="#ffed98" stroke-width="5" stroke-dasharray="12 7"/>',
        ),
      )
      .join("");
    return (
      '<g class="tool-breath">' +
      rings +
      "</g>" +
      gestureHand(u, v, 0, 0, "tap")
    );
  }
  const [u, v] = {
    cargo: [0, y < 264 ? 76 : -65],
    newLight: [0, -79],
    light: [0, 72],
    sail: [0, -79],
    car: [d.returning ? -91 : 91, 0],
    board: [0, y > 310 ? -85 : 85],
  }[a.yard];
  return gestureHand(x, y, u, v);
}
export function parcelBoard(q, story) {
  return {
    key: "parcel",
    // The last task can take place somewhere else entirely. In particular
    // keep the train and bridge surfaces clear of a second set of tracks.
    backdrop: () =>
      nightScene(
        { boats: 2, bridge: 6, dew: 0, post: 7, train: 9, chain: 5 }[q.type] ??
          0,
      ),
    stories: { [q.level]: { ...story, hint: q.hint, action: q.action } },
    restore: (question, old) => old ?? parcelDraft(question),
    selectSocket(d, index) {
      if (q.type !== "chain" || d.places[index] !== -1) return false;
      d.selectedSocket = index;
      return true;
    },
    capture: (d) => ({ places: d.places, bridge: d.bridge }),
    countingGroup: (d, g) =>
      d.phase === "math" &&
      ["droplet", "letter", "wagon", "cargo"].includes(g.role)
        ? d.places[g.index]
        : null,
    answer: parcelAnswer,
    progress: parcelProgress,
    previewMove: parcelMove,
    release: parcelRelease,
    art: parcelArt,
    guide: parcelGuide,
  };
}
