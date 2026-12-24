import { gestureHand } from "./interaction-art.js";
import { nightSky, moonRabbit, goldStar, crescent } from "./lantern-art.js";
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
import {
  sideCount,
  railX,
  trainPitch,
  engineStart,
  engineDistance,
  dropletX,
  letterX,
  receiverX,
  wheel,
  fog,
} from "./delivery-model.js";

const paint = (i) => (i < 0 ? "#f8dba4" : i ? sea : pink);
const friend = (i) => (i ? at(0, 0, duck, 0.87) : at(0, 0, moonRabbit(84)));
const medal = (i) => dot(0, 0, 49, paint(i), paper) + at(0, 1, friend(i), 0.92);
const tick = line("M-15 2l10 11 22 -26", ink, 8);
const arrow = (i) =>
  at(
    0,
    0,
    line(
      i ? "M-27 0h54M9 -17l18 17 -18 17" : "M27 0h-54M-9 -17l-18 17 18 17",
      paper,
      8,
    ),
  );
const glow = dot(0, 0, 55, "#ffe68f30") + dot(0, 0, 44, "#ffe68f38");
const row = (n, gap, y, body) =>
  each(n, (j) => at((j - (n - 1) / 2) * gap, y, body));
const tyre = dot(0, 0, 15, ink, paper) + dot(0, 0, 6, sea);
const parcel =
  rect(-21, -14, 42, 35, "#eb896a", ink, 6) +
  line("M0 -14V20M-21 -4h42", paper, 6) +
  line(
    "M0 -13q-25 -3 -14 -12Q-6 -29 0 -15Q6 -29 14 -25Q25 -16 0 -13",
    ink,
    3,
    gold,
  );
function carriage(side) {
  return (
    rect(-43, -28, 86, 60, paint(side), ink, 10) +
    line("M-38 18H38", paper, 5) +
    at(0, -12, parcel) +
    at(-26, 35, tyre) +
    at(26, 35, tyre)
  );
}
function engine(side) {
  return (
    rect(-57, -23, 114, 60, paint(side), ink, 18) +
    rect(-42, -77, 84, 70, paint(side), ink, 8) +
    rect(-50, -86, 100, 19, paper, ink, 8) +
    at(0, -42, friend(side), 0.76) +
    at(
      side ? 51 : -51,
      -38,
      rect(-11, -22, 22, 38, paint(side), ink, 4) +
        rect(-16, -29, 32, 13, paper, ink, 4),
    ) +
    at(0, 4, arrow(side), 0.77) +
    at(-31, 37, tyre) +
    at(31, 37, tyre)
  );
}
const track = (y) =>
  at(
    500,
    y,
    each(21, (i) => rect(-470 + 46 * i, -12, 20, 24, "#957065", ink, 3)) +
      line("M-472 -10h944M-472 10h944", "#90afc5", 6),
  );
const flag = (i, done) =>
  line("M0 64V-43", paper, 8) +
  line(
    i ? "M0 -43H-77L-56 -10L-77 17H0Z" : "M0 -43H77L56 -10L77 17H0Z",
    ink,
    4,
    done ? gold : paint(i),
  ) +
  at(i ? -31 : 31, -11, done ? tick : goldStar, 0.62);
function train(q, d, g, action) {
  if (action) {
    let art = at(500, 80, crescent, 1.27) + track(340);
    for (let i = 0; i < 2; i++) {
      const n = sideCount(d, i),
        dir = i ? 1 : -1;
      const x = engineStart(d, i) + dir * d.sails[i];
      const done = d.sails[i] === engineDistance(d, i);
      art += at(i ? 932 : 68, 148, flag(i, done));
      if (!done) art += at((x + (i ? 920 : 80)) / 2, 403, arrow(i));
      const train =
        each(n, (j) => at(-dir * (71 + j * 58), 8, carriage(i), 0.62)) +
        at(0, 0, engine(i), 0.9);
      art += target("engine", i, x, 286, train, 140, 164);
    }
    return art;
  }
  const split = sideCount(d, 0),
    x = railX(q, split);
  return (
    track(311) +
    at(88, 247, medal(0), 1.12) +
    at(912, 247, medal(1), 1.12) +
    each(q.total, (i) =>
      target(
        "wagon",
        i,
        railX(q, i + 0.5),
        267,
        carriage(d.places[i]),
        Math.min(128, trainPitch(q) - 6),
        122,
      ),
    ) +
    line("M" + railX(q, 0) + " 394H" + railX(q, q.total), ink, 18) +
    each(q.total + 1, (i) =>
      at(railX(q, i), 394, line("M0 -5V5", "#b9aaca", 4)),
    ) +
    at(railX(q, 0) - 68, 394, arrow(0), 0.7) +
    at(railX(q, q.total) + 68, 394, arrow(1), 0.7) +
    target(
      "divider",
      0,
      x,
      394,
      line("M0 -199V-20", ink, 12) +
        line("M0 -199V-20", gold, 6) +
        line("M-15 -208H15L0 -189Z", ink, 4, gold) +
        glow +
        dot(0, 0, 43, gold, ink) +
        dot(0, 0, 21, "#705b92", paper),
      128,
      128,
    )
  );
}

const droplet =
  line(
    "M0 -33C-9 -20 -25 -6 -25 9A25 25 0 0 0 25 9C25 -6 9 -20 0 -33Z",
    ink,
    4,
    "#83dbef",
  ) + dot(-8, 5, 7, paper);
const petals = (i) =>
  each(7, (j) =>
    at(
      41 * Math.cos((j * 2 * Math.PI) / 7),
      41 * Math.sin((j * 2 * Math.PI) / 7),
      dot(0, 0, 27, paint(i), ink),
    ),
  );
const flower = (i) => petals(i) + dot(0, 0, 34, gold, ink);
const puff =
  dot(-42, 11, 48, "#cad8f5") +
  dot(0, -14, 59, "#d6e6ff") +
  dot(41, 9, 48, "#dceaff") +
  rect(-62, 5, 125, 50, "#d0e2fb") +
  line("M-51 3Q-12 23 33 -5", "#fff", 9);
// Return one drop from this particular flower, independent of global undo.
const back = at(0, -7, puff, 0.43) + line("M0 29V-7M-12 5L0 -9L12 5", ink, 6);
function dew(q, d, g, action) {
  if (action) {
    let art = at(500, 71, crescent, 1.18);
    for (let i = 0; i < 2; i++) {
      const clear = ((d.travel >> (i * 4)) & 15) === 15;
      const count = sideCount(d, i);
      art += at(
        receiverX(i),
        235,
        line("M0 172V24", sea, 18) +
          line(
            "M-4 138Q-79 147 -95 80Q-16 76 -4 138M4 144Q34 64 102 86Q67 158 4 144",
            ink,
            4,
            "#73d8a0",
          ) +
          at(0, 0, flower(i) + at(0, 0, friend(i), 0.66), clear ? 1.48 : 1.12) +
          row(count, 51, 189, at(0, 0, droplet, 0.65)),
      );
    }
    art += fog
      .map(([x, y], i) =>
        d.travel & (1 << i) ? "" : at(x, y, puff + at(0, -19, goldStar, 0.42)),
      )
      .join("");
    return art + target("mist", 0, 500, 235, "", 958, 428);
  }
  let art =
    rect(160, 144, 680, 82, "#8cb4e3", "#dbeaff", 38) +
    at(149, 176, puff, 0.55) +
    at(851, 176, puff, 0.55);
  for (let i = 0; i < 2; i++) {
    const x = receiverX(i),
      dir = i ? 1 : -1;
    art +=
      at(
        x,
        280,
        rect(
          -215,
          -43,
          430,
          86,
          i ? "#2e747f" : "#995779",
          g?.moved && g.role === "droplet" && d.places[g.index] === i
            ? gold
            : paint(i),
          37,
        ),
      ) +
      at(x + dir * 135, 397, medal(i)) +
      target(
        "pump",
        i,
        x,
        397,
        d.places.includes(-1)
          ? flower(i) + line("M0 18V-17M-14 -4L0 -18L14 -4", ink, 7)
          : '<g opacity=".44">' + flower(i) + "</g>",
        143,
        142,
      );
    if (sideCount(d, i))
      art += target("backDrop", i, x - dir * 129, 397, back, 89, 90);
  }
  return (
    art +
    each(q.total, (i) => {
      const side = d.places[i];
      const pos = d.places.slice(0, i).filter((v) => v === side).length;
      const x =
        side < 0
          ? dropletX(q, i)
          : receiverX(side) + (pos - (sideCount(d, side) - 1) / 2) * 65;
      const y = side < 0 ? 185 : 280;
      if (g?.role === "droplet" && g.moved && g.index === i)
        return dot(x, y, 23, "#fff4cb55", gold);
      return target(
        "droplet",
        i,
        x,
        y,
        (side < 0
          ? ""
          : '<ellipse cx="0" cy="20" rx="24" ry="14" fill="#1b133b52"/>') +
          at(0, 0, droplet, 0.92),
        side < 0 ? 81 : 64,
        80,
      );
    }) +
    (g?.role === "droplet" && g.moved
      ? at(g.x, Math.max(56, g.y - 32), glow + droplet)
      : "")
  );
}

const envelope =
  rect(-41, -23, 82, 58, "#1b133b62", "none", 9) +
  rect(-41, -29, 82, 58, paper, ink, 9) +
  line("M-38 -21L0 6L38 -21", ink, 4) +
  dot(0, 7, 9, pink, ink);
function post(q, d, g, action) {
  if (action) {
    const completed = d.travel / wheel.finish;
    const y = 308 - completed * 190;
    const rot = (angle, art) =>
      '<g transform="rotate(' + angle + ')">' + art + "</g>";
    const spinner =
      dot(0, 0, 159, "#695c99", ice) +
      dot(0, 0, 130, "#4d4674", gold) +
      rot(
        d.travel,
        each(8, (j) =>
          rot(
            45 * j,
            line(
              "M0 -22Q-42 -72 -18 -116L26 -98Q46 -65 0 -22Z",
              ink,
              4,
              j % 2 ? pink : sea,
            ),
          ),
        ) +
          dot(0, -135, 25, gold, ink) +
          dot(-7, -141, 6, paper),
      ) +
      dot(0, 0, 28, gold, ink) +
      at(0, 0, completed === 1 ? tick : goldStar, 0.66);
    const balloon =
      line("M-83 -3L-54 102H54L83 -3", paper, 6) +
      line("M-26 58C-175 -44 -81 -107 0 -107S175 -44 26 58Z", ink, 5, pink) +
      line("M-16 58C-80 -46 -41 -107 0 -107S80 -46 16 58Z", ink, 4, gold) +
      rect(-27, 46, 54, 20, sea, ink, 8) +
      each(2, (i) =>
        at(
          i ? 88 : -88,
          115,
          rect(-86, -32, 172, 65, paint(i), ink, 11) +
            at(0, -32, friend(i), 0.58) +
            row(sideCount(d, i), 29, 4, at(0, 0, envelope, 0.34)),
        ),
      );
    return (
      at(700, 59, goldStar, 1.24) +
      line("M915 406V95M891 121L915 95L939 121", ice, 7) +
      dot(915, 406 - completed * 306, 16, gold, ink) +
      at(700, y, balloon) +
      target("wheel", 0, wheel.x, wheel.y, spinner, 352, 352) +
      at(
        wheel.x,
        55,
        line("M-71 14Q-18 -26 72 9M58 -12L72 9L48 17", paper, 7),
      ) +
      (d.actions ? at(700, 88, goldStar, 0.82) : "")
    );
  }
  let art =
    rect(91, 145, 818, 96, "#4c5387", "#a3b3d9", 38) +
    (d.places.includes(-1)
      ? at(64, 208, line("M18 -22L-7 26M-15 4L-7 26L14 17", paper, 7)) +
        at(936, 208, line("M-18 -22L7 26M15 4L7 26L-14 17", paper, 7))
      : "");
  for (let side = 0; side < 2; side++) {
    const active =
      g?.role === "letter" && g.moved && d.places[g.index] === side;
    art += at(
      receiverX(side),
      362,
      rect(
        -212,
        -99,
        424,
        195,
        side ? "#317c81" : "#96577b",
        active ? gold : paint(side),
        30,
      ) +
        rect(-110, -86, 220, 24, "#252a52", paper, 12) +
        at(side ? 163 : -163, -57, medal(side), 0.79),
    );
  }
  art += each(q.total, (i) => {
    const side = d.places[i],
      slot = d.places.slice(0, i).filter((v) => v === side).length;
    const occupied = sideCount(d, side);
    const x =
      side < 0
        ? letterX(q, i)
        : receiverX(side) +
          (occupied > 3 ? (side ? -26 : 26) : 0) +
          ((slot % 3) -
            (Math.min(3, occupied - 3 * Math.floor(slot / 3)) - 1) / 2) *
            100;
    const y =
      side < 0 ? 192 : (occupied > 3 ? 346 : 377) + Math.floor(slot / 3) * 72;
    return g?.role === "letter" && g.moved && i === g.index
      ? dot(x, y, 23, "#fff4cb55", gold)
      : target(
          "letter",
          i,
          x,
          y,
          side >= 0 && d.retrying && !g
            ? '<g class="delivery-retry">' + envelope + "</g>"
            : envelope,
          97,
          side < 0 ? 86 : 71,
        );
  });
  if (g?.role === "letter" && g.moved)
    art += at(
      Math.max(60, Math.min(940, g.x)),
      Math.max(55, g.y - 32),
      glow + envelope,
    );
  return art;
}
export function deliveryScene(q, d, g, action) {
  return { train, dew, post }[q.type](q, d, g, action);
}
export function deliveryGuide(q, d, step) {
  if (d.actions) return "";
  if (d.phase === "action") {
    if (q.type === "train") {
      const side = d.sails[0] === engineDistance(d, 0) ? 1 : 0;
      const x = engineStart(d, side) + (side ? 1 : -1) * d.sails[side];
      return gestureHand(x, 278, side ? 64 : -64, 0);
    }
    if (q.type === "dew") {
      const [x, y] = fog.find((_, i) => !(d.travel & (1 << i))) ?? fog[0];
      return gestureHand(x - 40, y, 96, 12);
    }
    return at(
      wheel.x,
      wheel.y,
      '<g class="parcel-turn-hand">' +
        gestureHand(0, -136, 0, 0, "tap") +
        "</g>",
    );
  }
  if (q.type === "train") {
    const x = railX(q, sideCount(d, 0));
    return gestureHand(x, 394, x >= 500 ? -94 : 94, 0);
  }
  const idx = d.places.indexOf(-1);
  if (q.type === "dew") {
    if (idx !== -1) return gestureHand(receiverX(step % 2), 397, 0, 0, "tap");
    if (!d.retrying) return "";
    const j = d.places.findIndex((v) => v !== -1);
    const side = d.places[j];
    return gestureHand(
      receiverX(side) - (sideCount(d, side) - 1) * 32.5,
      280,
      0,
      -92,
    );
  }
  if (idx !== -1)
    return gestureHand(letterX(q, idx), 192, step % 2 ? 99 : -99, 0);
  if (!d.retrying) return "";
  const side = sideCount(d, step % 2) > 0 ? step % 2 : 1 - (step % 2);
  const n = sideCount(d, side);
  return gestureHand(
    receiverX(side) +
      (n > 3 ? (side ? -26 : 26) : 0) -
      (Math.min(3, n) - 1) * 50,
    n > 3 ? 346 : 377,
    0,
    -144,
  );
}
