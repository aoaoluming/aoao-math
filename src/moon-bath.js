import { bathLines } from "./companion-lines.js";
import { clamp, group, line, dot, oval } from "./moon-art.js";
import { gradient, glint, crescent, star } from "./moon-winter-art.js";
import { segment } from "./moon-outdoor.js";

const soap = [137, 268],
  shower = [843, 154];
const spots = [
  [437, 142],
  [563, 142],
  [408, 287],
  [592, 287],
  [500, 193],
];

const body = (x, y) => Math.hypot((x - 500) / 171, (y - 203) / 173) < 1;
const close = (x, y, point, r) => Math.hypot(x - point[0], y - point[1]) <= r;
function toolAt(s, x, y) {
  if (close(x, y, soap, 86)) return "soap";
  if (close(x, y, shower, 99) || close(x, y, [899, 218], 69)) return "rinse";
  if (close(x, y, [s.duck, 350], 73)) return "duck";
  if (!body(x, y)) return null;
  return s.phase === "clean" ? "shake" : s.phase;
}
function nextSpot(s, rinsing) {
  const n = spots.length;
  for (let j = 0; j < n; j++) {
    const i = (s.round + j) % n;
    if (!!s.foam[i] === rinsing) return i;
  }
  return s.round % n;
}
function apply(s, g, i) {
  const wash = g.tool === "rinse";
  if (!!s.foam[i] === !wash) return;
  s.foam[i] = !wash;
  g.changed = true;
  g.sound?.(wash ? "pop" : "rub");
}
// The sponge touches the surface. With the shower the whole stream counts,
// including a short stroke directly on the bubbles.
function washPath(s, g) {
  const { x, y, prevX = x, prevY = y, tool } = g;
  s.held = tool;
  if (tool === "duck") {
    s.duck = clamp(g.base.duck + g.dx, 320, 738);
    return;
  }
  if (tool === "shake") return;
  const rinse = tool === "rinse";
  s.cursor = [clamp(x, 78, 922), clamp(y, 64, 390)];
  for (const [i, [cx, cy]] of spots.entries()) {
    if (
      segment(cx, cy, prevX, prevY, x, y) <= (rinse ? 87 : 79) ||
      (rinse && segment(cx, cy - 108, prevX, prevY, x, y) <= 89)
    )
      apply(s, g, i);
  }
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const art = (d, c) => line(d, c, "none");
function bubble(x, y, r) {
  return group(
    x,
    y,
    dot(0, 0, 22, "url(#soap-pearl)", "#fff") +
      line("M-14-5Q-13-15 1-16", "none", "#fff", 5) +
      dot(12, 10, 4, "#fff8e4"),
    "scale(" + r / 22 + ")",
  );
}
const lather = (i, palette) =>
  group(
    ...spots[i],
    oval(0, 1, 32, 22, palette) +
      bubble(-19, 3, 19) +
      bubble(18, -2, 18) +
      bubble(0, -16, 22) +
      bubble(-1, 8, 15) +
      bubble(i % 2 ? -24 : 25, -28, 9),
  );
const sponge = group(
  0,
  0,
  line(
    "M-59-24Q-71-51-44-50Q-20-61-3-45Q21-53 40-41Q66-48 63-13Q72 7 56 27Q55 51 28 47Q11 59-12 48Q-38 53-49 31Q-74 21-59-24",
    "#f8a84a",
    "#a5645e",
    5,
  ) +
    art(
      "M-56-27Q-62-50-43-45Q-20-57-5-40Q29-48 39-36Q71-45 53-2Q53 30 24 24Q3 35-14 25Q-59 28-56-27",
      "#ffdd69",
    ) +
    [
      [-40, -18, 8],
      [-30, 6, 5],
      [35, -17, 6],
      [39, 12, 9],
      [10, 12, 5],
      [-8, -28, 6],
    ]
      .map(([x, y, r]) => dot(x, y, r, "#f4ae42"))
      .join("") +
    star(-3, -5, 0.57, "#fff4b4") +
    bubble(-39, -47, 13) +
    bubble(-55, -34, 9) +
    bubble(49, -35, 11),
  "rotate(-14)",
);
const head =
  line("M22-22Q55-39 92 29L77 46Q56 0 28 5", "#67c3be", "#496d87", 5) +
  line("M57 3Q72 15 78 26", "none", "#b8eee3", 6) +
  line("M-58 1Q-57-37-18-47Q31-60 59-13L51 5Z", "#69d3cb", "#476b86", 5) +
  line("M-40-19Q-14-50 17-31", "none", "#ddfff6", 7) +
  oval(0, 0, 61, 17, "#d8fff3", "#416589", 5) +
  many(6, (i) => dot(-40 + i * 16, i % 2 === 0 ? -2 : 3, 4, "#4888a2"));
const stream = (x, y, k) =>
  group(
    x,
    y,
    many(5, (i) =>
      group(
        (i - 2) * 19,
        9,
        line("M0 12v58m0 18v31", "none", "#46b8de", 7) +
          line("M-2 16v48m0 32v17", "none", "#d9ffff", 3) +
          oval(0, 138, 4.5, 8, "#7ae7ff", "#efffff", 2),
        "rotate(" + (2 - i) * 7 + ")",
      ),
    ),
    "scale(1 " + k + ")",
  );
const duck =
  line("M-20-2Q20 6 46-14Q68 33 19 45Q-32 58-48 16Z", "#ffd74e", "#a85e58", 4) +
  dot(-20, -13, 34, "#ffe04f", "#aa5c57") +
  dot(-29, -18, 5, "#633e5d") +
  dot(-31, -20, 1.8, "white") +
  oval(-12, -5, 8, 5, "#ffad64") +
  line("M-49-9L-70-3Q-72 11-46 6Q-35 4-49-9", "#ff8d55", "#a95555", 3) +
  line("M-4 17Q14 27 36 8Q29 39 1 33", "#fdb744", "#ee9143", 3) +
  line("M-38-31Q-28-39-16-38", "none", "#fff5b2", 5);
const defs =
  gradient("spring-wall", ["#8bcac4", "#c2ebe0", "#ffe1ab"]) +
  gradient("spring-pool", ["#4bbdd2", "#adf9ee"]) +
  gradient("spring-wood", ["#fcbb78", "#e59464", "#ad6057"]) +
  gradient("soap-pearl", ["#bceffb", "#e4fdf9", "#e9d3f4"]);
const windowArt = group(
  150,
  102,
  dot(0, 5, 90, "#bd8771", "#9a655e") +
    dot(0, 0, 85, "#ffe1ad") +
    dot(0, 0, 73, "#62619b", "#a36d71") +
    crescent(-5, -11, 1.06) +
    glint(34, 22, 0.63) +
    glint(-44, -27, 0.51) +
    line("M-59 44q41-18 118 0Q0 91-59 44", "#99d0cf", "none"),
);
const steam = group(
  0,
  0,
  [
    [312, 222],
    [697, 159],
    [755, 284],
  ]
    .map(([x, y]) =>
      group(
        x,
        y,
        line("M0 0Q-31-24-9-55Q14-85-2-105", "none", "#fffcf659", 16) +
          line("M28 2Q5-23 26-45", "none", "#fffcf649", 9),
      ),
    )
    .join(""),
);
const room =
  "<defs>" +
  defs +
  '</defs><rect width="1000" height="520" fill="url(#spring-wall)"/>' +
  many(5, (i) =>
    line("M0 " + (i * 78 + 48) + "H1000", "none", "#f3ffea56", 5),
  ) +
  many(11, (i) =>
    line("M" + (i * 98 + 13) + " 0V372", "none", "#f3ffea56", 5),
  ) +
  art("M0 366H1000V520H0Z", "#b87866") +
  many(4, (i) => line("M0 " + (368 + 44 * i) + "H1000", "none", "#f6bc80", 7)) +
  windowArt +
  steam +
  line("M807 175h103l-4 18H812Z", "#bb8370", "#965c5d", 4) +
  oval(500, 480, 378, 30, "#8c455657") +
  oval(500, 355, 365, 97, "#ffcc89", "#a05859", 6) +
  oval(500, 355, 341, 78, "url(#spring-pool)", "#b87861") +
  [
    [228, 339, 16],
    [243, 326, 24],
    [305, 321, 12],
    [652, 318, 22],
    [675, 309, 10],
    [753, 344, 22],
  ]
    .map((p) => bubble(...p))
    .join("");
const front =
  art(
    "M158 346Q355 326 438 352Q561 370 652 343T842 346L827 382Q526 467 167 379Z",
    "url(#spring-pool)",
  ) +
  line(
    "M196 365Q277 342 357 364M576 370Q636 347 699 362M355 378Q417 397 484 381",
    "none",
    "#c9ffff",
    7,
  ) +
  line(
    "M137 356Q261 460 500 430Q753 437 863 356L818 458Q501 545 184 458Z",
    "url(#spring-wood)",
    "#9e5b58",
    5,
  ) +
  many(11, (i) => {
    const x = 218 + 56 * i,
      y = 408 + 34 * Math.sin((i * Math.PI) / 10);
    return line(
      "M" + x + " " + y + "l" + (5 - i) * 2 + " 24",
      "none",
      "#a05b5266",
      4,
    );
  }) +
  line(
    "M134 353C187 460 817 460 866 353Q875 374 858 387C749 475 242 475 141 386Q127 371 134 353Z",
    "#ffdf9e",
    "#a55b57",
    5,
  ) +
  line("M184 396Q278 433 419 437", "none", "#fff0c5", 7) +
  star(500, 450, 0.84, "#ffcf65") +
  [
    [311, 370, 22],
    [340, 356, 34],
    [369, 375, 18],
    [625, 366, 19],
    [649, 374, 25],
    [670, 356, 10],
  ]
    .map((p) => bubble(...p))
    .join("");
function jet(s) {
  return s.held === "rinse"
    ? [clamp(s.cursor[0], 87, 891), Math.max(95, s.cursor[1] - 56)]
    : shower;
}
function pipe(s) {
  const [x, y] = jet(s);
  const hose = "M944 435Q987 401 960 327Q960 215 " + (x + 82) + " " + (y + 16);
  return line(hose, "none", "#426686", 19) + line(hose, "none", "#86dad2", 10);
}
function bathTools(s) {
  const { held, cursor, pulse } = s;
  const scrubbing = held === "soap",
    spraying = held === "rinse";
  const [x, y] = jet(s);
  return (
    oval(141, 323, 83, 21, "#fcf5dd", "#aa6960") +
    group(
      ...(scrubbing ? cursor : soap),
      sponge,
      scrubbing ? "scale(.77)" : "",
    ) +
    (spraying || (s.fx === "spray" && pulse > 0)
      ? stream(x, y, spraying ? 1 : pulse)
      : "") +
    group(x, y, head, "rotate(-8)")
  );
}
function floatDuck(s) {
  const pressing = s.held === "duck",
    p = s.fx === "squirt" ? s.pulse : 0;
  const jets = many(7, (i) => {
    const t = clamp(1 - p + i * 0.043, 0, 1);
    return p
      ? oval(
          -56 - 154 * t,
          -2 - 301 * t * (1 - t) + 38 * t,
          6,
          9,
          "#61cde8",
          "#deffff",
          2,
        )
      : "";
  });
  return group(
    s.duck,
    353,
    oval(0, 37, 70, 11, "#5bb6c5") +
      (s.phase === "clean" || pressing
        ? '<g class="bath-wave">' +
          line("M-72 29Q-91 40-62 44M56 43Q87 36 67 25", "none", "#e4fff5", 5) +
          "</g>"
        : "") +
      '<g class="bath-duck">' +
      group(
        0,
        pressing ? 20 : -12 * p,
        duck,
        pressing ? "scale(1.1 .6)" : "rotate(" + -12 * p + ")",
      ) +
      "</g>" +
      jets,
    "scale(" + (s.duck < 460 ? -1 : 1) + " 1)",
  );
}
export const bath = {
  name: "泡泡温泉",
  icon:
    group(9, 1, duck, "scale(1.15)") +
    bubble(-41, -44, 17) +
    bubble(46, -34, 12),
  backdrop: room,
  init: (n) => ({
    round: n,
    phase: "soap",
    foam: spots.map(() => false),
    duck: n % 2 ? 332 : 728,
    pulse: 0,
  }),
  prompt: (s) => bathLines[s.phase],
  hint(s) {
    if (s.phase === "clean") return [s.duck, 345, 0, 10, true];
    if (s.phase === "shake") return [500, 249, 0, 13, true];
    const rinsing = s.phase === "rinse";
    const [a, b] = rinsing ? shower : soap;
    const [x, y] = spots[nextSpot(s, rinsing)];
    return [a, b, x - a, y - b];
  },
  hit: (s, x, y) => !!toolAt(s, x, y),
  begin(s, g) {
    g.tool = toolAt(s, g.x, g.y);
    s.fx = null;
    washPath(s, g);
  },
  move: washPath,
  release(s, g) {
    const rinse = g.tool === "rinse";
    delete s.held;
    delete s.cursor;
    s.pulse = 1;
    if (g.tool === "duck") {
      s.fx = "squirt";
      return true;
    }
    if (g.tool === "shake") {
      if (!body(g.x, g.y)) return false;
      s.fx = "shake";
      s.phase = "clean";
      return true;
    }
    const tapped = g.distance < 18;
    if (tapped && !g.changed) {
      // A tap on a tool works on just one patch. A tap on the rabbit
      // uses the nearest patch rather than requiring a precise swipe.
      const patch = body(g.x, g.y)
        ? spots
            .map(([x, y], i) => ({ i, d: Math.hypot(g.x - x, g.y - y) }))
            .filter(({ i }) => !!s.foam[i] === rinse)
            .sort((a, b) => a.d - b.d)[0]?.i
        : nextSpot(s, rinse);
      if (patch !== undefined) apply(s, g, patch);
    }
    if (!g.changed) {
      if (tapped && rinse) {
        s.fx = "spray";
        g.preview = true;
        return true;
      }
      return false;
    }
    const count = s.foam.filter(Boolean).length;
    s.phase = count === 0 ? "shake" : rinse || count >= 2 ? "rinse" : "soap";
    s.fx = rinse ? "spray" : "scrub";
    return true;
  },
  goal: (s) => s.phase === "clean",
  outcome: (s) => s.fx,
  response: (s) =>
    ({ shake: "bunny-content", spray: "water", squirt: "duck", scrub: "pop" })[
      s.fx
    ],
  animate(s, t) {
    s.pulse = clamp(1 - t / (s.fx === "shake" ? 840 : 565), 0, 1);
    return s.pulse > 0;
  },
  paint(s, r) {
    const wave = s.fx === "shake" ? s.pulse : 0;
    const wobble = wave * Math.sin(wave * 25);
    const tilt =
      s.held === "soap" ? clamp((500 - s.cursor[0]) * 0.036, -7, 7) : 0;
    const shining = ["shake", "clean"].includes(s.phase);
    const wet = shining && s.phase === "shake";
    return (
      pipe(s) +
      group(
        0,
        0,
        r(
          500 + wobble * 16,
          240,
          1.34,
          tilt + 11 * wobble,
          s.duck < 500 ? -4 : 4,
          !!s.held || wave > 0,
        ),
      ) +
      front +
      floatDuck(s) +
      s.foam
        .map((v, i) =>
          v ? lather(i, ["#ffd7fb", "#a3ddff", "#f2dbff"][s.round % 3]) : "",
        )
        .join("") +
      (wet
        ? '<g class="bath-wet">' +
          [
            [408, 259],
            [555, 185],
            [585, 268],
          ]
            .map(([x, y]) =>
              group(
                x,
                y,
                line("M0-12Q-16 9 0 9Q16 9 0-12", "#82d4ec", "#5199bb", 2),
              ),
            )
            .join("") +
          "</g>"
        : "") +
      (wave
        ? many(12, (i) =>
            group(
              500,
              227,
              oval(0, -144 - (1 - wave) * 116, 4, 11, "#74d6ed", "#fff", 2),
              "rotate(" + i * 30 + ")",
            ),
          )
        : "") +
      (shining
        ? glint(355, 194, 1.24) + glint(628, 127, 1.54) + glint(630, 243, 0.91)
        : "") +
      bathTools(s)
    );
  },
};
