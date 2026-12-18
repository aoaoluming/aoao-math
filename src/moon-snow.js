import { snowLines } from "./companion-lines.js";
import { clamp, group, line, dot, oval } from "./moon-art.js";
import {
  gradient,
  glint,
  winterHills,
  flurries,
  footShade,
} from "./moon-winter-art.js";

// Four removable costume pieces belong to the snow friend, never the wardrobe.
const rack = [
  [108, 92],
  [248, 92],
  [108, 203],
  [248, 203],
];
const slot = (i) => (i < 2 ? "hat" : "tie");
const neck = 286,
  headY = 205,
  homeY = 461;
const radius = (s) => 42 + 48 * Math.min(1, s.rolled / 240);
const centre = (s) => [s.base, headY];
const anchor = (s, i) => [s.base, i < 2 ? 119 : neck];
const near = (x, y, [a, b], dx, dy = dx) =>
  Math.hypot((x - a) / dx, (y - b) / dy) <= 1;
const onRack = (x, y) => x < 342 && y < 273;
const nearTop = (s, x, y) => near(x, y, centre(s), 143, 124);
const fits = (s, i, x, y) => near(x, y, anchor(s, i), 158, i < 2 ? 156 : 132);
const palette = [
  ["#e96886", "#a7486e", "#fff1c3"],
  ["#5eb7a5", "#317588", "#ffe295"],
  ["#a679cc", "#72578c", "#fcdfc9"],
];

function idleBall(s) {
  s.x = clamp(s.x, 196, s.base - 122 - radius(s));
  s.y = homeY - radius(s);
}
function startKind(s, x, y) {
  const i = rack.findIndex((p) => near(x, y, p, 66, 54));
  if (s.phase !== "dress") {
    if (near(x, y, [s.x, s.y], radius(s) + 51)) return "roll";
    if (s.phase === "lift" && nearTop(s, x, y)) return "lift";
    return null;
  }
  if (i >= 0) return i;
  if (near(x, y, centre(s), 86, 34)) return "tickle";
  if (s.hat !== null && near(x, y, anchor(s, s.hat), 111, 73)) return s.hat;
  if (s.tie !== null && near(x, y, anchor(s, s.tie), 113, 47)) return s.tie;
  if (near(x, y, [s.base, 292], 162, 201) || near(x, y, [457, 335], 105, 144))
    return "tickle";
  return null;
}
function roll(s, travel) {
  s.rolled += travel;
  if (s.rolled >= 240) s.phase = "lift";
}
function move(s, g) {
  const { kind, x, y } = g;
  if (kind === "roll") {
    const travel = Math.hypot(x - g.prevX, y - g.prevY);
    if (travel < 0.3) return;
    const dx = x - g.prevX;
    roll(s, travel);
    g.sound?.("roll");
    s.spin += (dx / radius(s)) * 57.3;
    s.x = clamp(g.base.x + g.dx, 196, 888);
    if (s.phase === "lift") {
      s.y = clamp(g.base.y + g.dy, 124, homeY - radius(s));
      s.ready = nearTop(s, s.x, s.y);
    } else idleBall(s);
  } else if (Number.isInteger(kind) && g.distance > 12) {
    s.drag = [clamp(x, 65, 935), clamp(y, 58, 440)];
    s.ready = fits(s, kind, x, y);
  }
}
function release(s, g) {
  const { kind, x, y } = g;
  s.pulse = 1;
  s.ready = false;
  delete s.holding;
  if (kind === "roll" || kind === "lift") {
    if (kind === "lift" && !nearTop(s, x, y)) return false;
    if (kind === "roll" && g.distance < 9) {
      if (g.base.phase === "lift") return false;
      roll(s, 77);
      const dx = s.x > s.base - 306 ? -77 : 77;
      s.x += dx;
      s.spin += dx;
    }
    if (s.phase === "lift" && (kind === "lift" || nearTop(s, s.x, s.y))) {
      s.phase = "dress";
      s.fx = "stack";
      [s.x, s.y] = centre(s);
    } else {
      idleBall(s);
      s.fx = "roll";
    }
    return true;
  }
  if (kind === "tickle") {
    if (!near(x, y, [g.startX, g.startY], 90)) return false;
    s.fx = "bounce";
    return true;
  }
  delete s.drag;
  const key = slot(kind);
  if ((g.wearing && onRack(x, y)) || (g.distance <= 12 && s[key] === kind)) {
    s[key] = null;
    s.fx = "return";
    return true;
  }
  if (g.distance > 12 && !fits(s, kind, x, y)) return false;
  if (s[key] === kind) return false;
  s[key] = kind;
  s.fx = "wear";
  return true;
}
function hint(s) {
  if (s.phase === "roll") return [s.x, s.y, s.x > 395 ? -186 : 203, 0];
  if (s.phase === "lift") return [s.x, s.y, s.base - s.x, headY - s.y];
  if (s.hat !== null && s.tie !== null) return [s.base, 204, 0, 9, true];
  const i = s.hat === null ? 0 : 2,
    [x, y] = rack[i],
    [a, b] = anchor(s, i);
  return [x, y, a - x, b - y];
}
const art = (d, c) => line(d, c, "none");
const snowball = (r, spin = 0) =>
  group(
    0,
    0,
    dot(0, 0, 88, "url(#snow-ball)", "#6891bb") +
      group(
        0,
        0,
        line("M-67-21Q-59-63-8-72", "none", "#fff", 10) +
          [
            [-38, 37, 9],
            [43, 40, 7],
            [28, 52, 5],
            [-14, -43, 7],
          ]
            .map(([x, y, a]) => dot(x, y, a, "#8bc7e24d"))
            .join("") +
          glint(40, -28, 0.88, "#fff"),
        "rotate(" + spin + ")",
      ),
    "scale(" + r / 90 + ")",
  );
function piece(i, n) {
  const [red, dark, trim] = palette[(n + (i === 1 ? 1 : i === 3 ? 2 : 0)) % 3];
  if (i === 0)
    return [-1, 1]
      .map((side) =>
        group(
          0,
          0,
          line(
            "M13 37Q4-30 41-70Q69-91 75-56Q77-16 46 45Z",
            "#f9fffc",
            "#7094b2",
            4,
          ) + art("M29 19Q29-36 56-55Q64-23 39 18", "#f4a7b6"),
          "scale(" + side + " 1)",
        ),
      )
      .join("");
  if (i === 1)
    return (
      line("M-83 21Q-68-69 27-55Q76-45 82 28Z", red, dark, 5) +
      line("M-36 6Q-24-29-1-43M43 13Q39-18 30-29", "none", dark, 5) +
      dot(30, -55, 21, trim, dark) +
      line(
        "M-92 25Q-92 7-75 6Q-7-8 77 9Q97 14 90 44Q4 31-86 44Z",
        trim,
        dark,
        5,
      )
    );
  if (i === 2)
    return (
      line("M-26 5Q-43 47-64 98L-25 107Q0 76 11 19Z", red, dark) +
      line("M-50 75L-22 84", "none", trim, 11) +
      line("M-85-29Q-38-5 86-28L94 5Q10 40-90 8Z", red, dark) +
      line("M-63-6l9 19M12-1l9 17M57-11l8 17", "none", trim, 12)
    );
  return (
    line(
      "M0-11C-80-79-101-11-69 33Q-62 46 3 13Q79 52 77 18Q90-57 40-29Z",
      red,
      dark,
    ) +
    line("M-22 1L-46-5M23 1L49-5", "none", trim, 7) +
    dot(0, 0, 21, trim, dark)
  );
}
const face = (happy) =>
  (happy
    ? line("M-52-1q11-16 22 0M30-1q11-16 22 0", "none", "#53486d", 7)
    : [-41, 41]
        .map((x) => dot(x, -5, 9, "#533e60") + dot(x - 2, -8, 2.8, "white"))
        .join("")) +
  oval(-59, 15, 15, 8, "#ffb5b6") +
  oval(59, 15, 15, 8, "#ffb5b6") +
  line("M-10 7Q0 1 10 7Q4 15 0 16Q-5 15-10 7", "#e98979", "#c36068", 2) +
  line("M-15 19Q-8 29 0 17Q10 28 16 18", "none", "#725174", 4);
const sky =
  "<defs>" +
  gradient("snow-sky", ["#74c2e5", "#ffdfc9", "#fbf8ff"]) +
  gradient("snow-ball", ["#ffffff", "#effaff", "#b0d2f1"]) +
  "</defs>" +
  winterHills("url(#snow-sky)", "#91b5d6", 321) +
  flurries(42) +
  dot(506, 80, 48, "#fff8cf99") +
  dot(506, 80, 39, "#ffdb89") +
  art("M0 392Q234 452 445 390T1000 388V520H0Z", "#d6ebf8") +
  art("M0 491Q231 430 461 472T1000 460V520H0Z", "#f6fcff") +
  line("M71 382h72M298 465h109M878 465h68", "none", "#aed4ec", 6) +
  glint(164, 433, 0.82, "#fff") +
  glint(540, 467, 0.9, "#fff");
const cupboard =
  line("M62 49H298V287H62Z", "#a56c62", "#805665", 8) +
  line(
    "M41 30Q42 20 56 21H298Q315 21 315 39V241Q315 256 298 256H54Q41 256 41 245Z",
    "#ecad7b",
    "#925c62",
    5,
  ) +
  line("M60 55H297V231H60Z", "#af6d61", "#ac6b5b") +
  line("M178 40V236M47 146H308", "none", "#ffcb92", 13) +
  line(
    "M29 44Q33 19 96 24Q139 9 205 24Q305 12 324 37Q326 69 267 49Q190 60 134 44Q40 73 29 44",
    "#fff",
    "#82accc",
    4,
  );
function shelf(s) {
  return (
    cupboard +
    '<g class="snow-rack">' +
    rack
      .map(([x, y], i) => {
        const used = s[slot(i)] === i;
        return group(
          x,
          y,
          oval(0, 2, 55, 42, used ? "#c98e71" : "#f7d49e") +
            (used ? '<g opacity=".43">' : "") +
            group(0, i === 2 ? -15 : 7, piece(i, s.round), "scale(.53)") +
            (used
              ? '</g><ellipse rx="55" ry="41" fill="none" stroke="#ffe5bb" stroke-width="3" stroke-dasharray="8 6"/>'
              : ""),
        );
      })
      .join("") +
    "</g>"
  );
}
const smiles = (s) => s.fx === "bounce" || s.fx === "wear" || s.fx === "stack";
function figure(s) {
  const joy = smiles(s) && s.pulse > 0.08;
  const lift = joy ? Math.sin(s.pulse * Math.PI) * 14 : 0;
  const clothing = (key) => {
    const i = s[key];
    if (i === null || (s.drag && s.holding === i)) return "";
    return group(0, anchor(s, i)[1], piece(i, s.round));
  };
  const top =
    s.phase === "dress"
      ? group(0, headY, snowball(90) + face(joy)) +
        clothing("hat") +
        clothing("tie")
      : s.phase === "lift"
        ? group(
            0,
            headY,
            '<circle r="94" fill="#fffce557" stroke="' +
              (s.ready ? "#ffb353" : "#ffffff") +
              '" stroke-width="8" stroke-dasharray="16 14"/>' +
              glint(-80, -70, 1.4) +
              glint(87, -43, 0.96),
          )
        : "";
  return (
    footShade(s.base, 470, 147) +
    group(
      s.base,
      -lift,
      group(
        0,
        354,
        snowball(124) +
          [-29, 14, 57]
            .map((y) => dot(0, y, 10, "#6c7698") + dot(-3, y - 3, 3, "#e3f6ff"))
            .join(""),
      ) +
        top +
        (joy ? glint(-115, 164, 1.5) + glint(119, 248, 1.62) : ""),
    )
  );
}
function paint(s, r) {
  const built = s.phase === "dress",
    joy = s.pulse > 0 && smiles(s);
  const jumping = joy ? Math.sin(Math.PI * s.pulse) * 36 : 0;
  const bx = built ? 457 : clamp(s.x - radius(s) - 76, 98, 508);
  const rolling = s.holding === "roll";
  const ball = built
    ? ""
    : footShade(s.x, 460, Math.min(radius(s), 74)) +
      group(s.x, s.y, snowball(radius(s), s.spin)) +
      (rolling || s.phase === "lift"
        ? glint(s.x - 26, s.y - radius(s) - 15, 1.1) + glint(s.x + 59, s.y - 39)
        : "");
  return (
    shelf(s) +
    figure(s) +
    footShade(bx, 453, 72) +
    r(bx, 342 - jumping, 0.79, rolling ? 12 : joy ? -7 : 0, 4, joy || s.ready) +
    ball +
    (s.drag ? group(...s.drag, piece(s.holding, s.round), "scale(.85)") : "") +
    (s.ready
      ? glint(s.base - 98, 102, 1.5) + glint(s.base + 114, 184, 1.62)
      : "")
  );
}
export const snow = {
  name: "堆堆雪兔",
  icon:
    "<defs>" +
    gradient("snow-ball", ["#ffffff", "#effaff", "#b0d2f1"]) +
    "</defs>" +
    group(0, 26, snowball(40)) +
    group(0, -19, snowball(31) + group(0, 0, face(false), "scale(.37)")) +
    group(0, -47, piece(0, 0), "scale(.34)") +
    group(0, 10, piece(2, 0), "scale(.39)"),
  backdrop: sky,
  init(n) {
    const s = {
      base: [768, 791, 735][n % 3],
      round: n,
      x: [314, 418, 263][n % 3],
      rolled: 0,
      spin: 0,
      phase: "roll",
      hat: null,
      tie: null,
      pulse: 0,
    };
    idleBall(s);
    return s;
  },
  hit: (s, x, y) => startKind(s, x, y) !== null,
  prompt: (s) => snowLines[s.hat !== null && s.tie !== null ? "play" : s.phase],
  hint,
  begin(s, g) {
    g.kind = startKind(s, g.x, g.y);
    g.wearing =
      Number.isInteger(g.kind) &&
      s[slot(g.kind)] === g.kind &&
      !onRack(g.x, g.y);
    s.holding = g.kind;
  },
  move,
  release,
  paint,
  goal: (s) => s.hat !== null && s.tie !== null,
  outcome: (s) => s.fx,
  response: (s) =>
    ({
      stack: "sparkle",
      roll: "roll",
      wear: "bunny-ear",
      return: "return",
      bounce: "bunny-belly",
    })[s.fx],
  animate(s, t) {
    s.pulse = clamp(1 - t / (s.fx === "bounce" ? 630 : 435), 0, 1);
    return s.pulse > 0 && smiles(s);
  },
};
