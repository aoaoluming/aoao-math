import { choose, clamp, ease, mix, near, tap, toy } from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  flower,
  glint,
  gradientSky,
  group,
  heart,
  ink,
  lake,
  line,
  many,
  nightSky,
  oval,
  palette,
  path,
  rect,
  ring,
  shadow,
  smile,
  soft,
  star,
  stroke,
  turn,
  cloud,
} from "./art.js";

// Clockwise ports N E S W. Each elbow connects side n to side n+1.
const tiles = [
  [330, 169],
  [330, 349],
  [510, 349],
  [510, 169],
];
const solution = [2, 0, 3, 1];
const pipe = (d, full) =>
  stroke(d, ink, 69) +
  stroke(d, "#efb577", 57) +
  stroke(d, full ? "#4ecfd8" : "#8e7076", 32) +
  (full ? stroke(d, "#bdf7ed", 8) : "");
const elbow = "M0-89V-57Q0 0 57 0H89";
const wheel = (x, y, k, a) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 112, "#835b72", ink) +
      many(8, (i) =>
        turn(
          i * 45,
          stroke("M0 0V-123", "#ec9d6d", 20) +
            rect(-35, -131, 70, 39, 9, "#ffcb7d", ink, 6) +
            stroke("M-17-120H18", cream, 5),
        ),
      ) +
      oval(0, 0, 82, 82, "none", "#ffe1a1", 16) +
      dot(0, 0, 37, "#ec9d6d", ink) +
      star(0, 0, 0.73),
    a,
  );
function trace(angles) {
  const wet = [];
  let i = 0,
    entry = 3;
  while (i >= 0 && !wet.includes(i)) {
    const a = angles[i],
      b = (a + 1) % 4;
    if (a !== entry && b !== entry) break;
    wet.push(i);
    const exit = a === entry ? b : a;
    if (i === 3 && exit === 1) return { wet, flowing: true };
    const [x, y] = tiles[i];
    const [u, v] = [
      [0, -180],
      [180, 0],
      [0, 180],
      [-180, 0],
    ][exit];
    i = tiles.findIndex(([a, b]) => a === x + u && b === y + v);
    entry = (exit + 2) % 4;
  }
  return { wet, flowing: false };
}
const nextBend = (s) => s.angles.findIndex((a, i) => a !== solution[i]);
const waterwheel =
  lake +
  rect(224, 64, 392, 392, 33, "#967567", ink, 7) +
  pipe("M74 114Q74 169 126 169H240", true) +
  oval(76, 99, 49, 18, "#61d9dd", ink, 5) +
  stroke("M56 95h26", cream, 7) +
  line("M725 464L790 228H820L898 464Z", "#da956d", ink, 6) +
  oval(810, 474, 167, 22, "#4ba2b9") +
  oval(810, 469, 126, 13, "none", "#b0f2df", 5);
export const pipes = toy(
  "pipes",
  "小水车",
  "sea",
  at(-44, 4, 0.49, pipe(elbow, true), 180) + wheel(27, -1, 0.43, 0),
  {
    backdrop: waterwheel,
    init(n) {
      const angles = [
        [1, 0, 3, 0],
        [2, 3, 2, 1],
        [1, 3, 3, 0],
        [2, 2, 3, 0],
      ][n % 4];
      return { angles, turn: 0, ...trace(angles) };
    },
    hit: (s, x, y) => choose(x, y, tiles, 122, 122) >= 0,
    hint(s) {
      return [...tiles[Math.max(0, nextBend(s))], 0, 0];
    },
    begin(s, g) {
      g.i = choose(g.x, g.y, tiles, 122);
      s.pressed = g.i;
    },
    release(s, g) {
      if (!tap(g) || g.i !== choose(g.x, g.y, tiles, 122)) return false;
      delete s.pressed;
      s.rotated = g.i;
      s.angles = s.angles.map((a, i) => (i === g.i ? (a + 1) % 4 : a));
      Object.assign(s, trace(s.angles));
      s.complete = s.flowing;
      s.cue = +s.flowing;
      s.start = s.turn;
      s.duration = s.flowing ? 2310 : 240;
      s.sound = "place";
      s.result = s.flowing ? "wheel" : "bend";
      return true;
    },
    animate(s, p, sound) {
      if (!s.flowing) return;
      const f = clamp((p - 0.1) / 0.9, 0, 1);
      const turn = s.start + 540 * (1 - (1 - f) ** 1.8);
      if (Math.floor(s.turn / 146) !== Math.floor(turn / 146)) sound?.("water");
      s.turn = turn;
    },
    paint(s, r) {
      const k = clamp((s.duration * s.p) / 217 || 0, 0, 1);
      const running = s.flowing && k >= 1;
      return (
        r(117, 356, 0.88, -7, 6, running) +
        pipe("M600 169H623Q660 169 663 215", running) +
        wheel(809, 294, 1.07, s.turn) +
        tiles
          .map(([x, y], i) =>
            group(
              x,
              y,
              rect(
                -84,
                -84,
                168,
                168,
                19,
                s.pressed === i ? "#ffe397" : "#fff0c5",
                nextBend(s) === i ? "#fffba2" : ink,
                nextBend(s) === i ? 9 : 5,
              ) +
                turn(
                  s.angles[i] * 90 - (s.rotated === i ? 90 * (1 - ease(k)) : 0),
                  pipe(elbow, s.wet.includes(i) && (s.rotated !== i || k >= 1)),
                ) +
                (nextBend(s) === i
                  ? at(
                      43,
                      45,
                      0.75,
                      stroke(
                        "M-27-2A27 27 0 1 1 13 24M4 8L8 26 29 29",
                        "#b96859",
                        7,
                      ),
                    )
                  : ""),
            ),
          )
          .join("") +
        (running
          ? stroke("M663 210Q665 237 702 265", "#69e7ee", 24) +
            many(11, (i) =>
              oval(
                657 + 35 * Math.sin(i * 2),
                258 + ((s.p * 461 + i * 22) % 202),
                7,
                13,
                i % 2 ? "#bbffff" : "#6ddde4",
              ),
            ) +
            burst(804, 295, s.p, "#fffbc5", 9, 143)
          : "")
      );
    },
  },
);

const ports = [
  [514, 109],
  [405, 333],
  [623, 333],
];
function part(i, c, ghost = false) {
  const d =
    i === 0 ? "M-75 54Q-54-35 0-77Q54-35 75 54Z" : "M51-68Q-39-65-54 73L49 27Z";
  return group(
    0,
    0,
    ghost
      ? `<path d="${d}" stroke-dasharray="12 9" fill="#fff9da75" stroke="#fffceb" stroke-width="8"/>`
      : line(d, c, ink, 6) +
          (i === 0
            ? stroke("M-44 28Q-34-1-5-42", "#fff3b6", 12) + star(0, 13, 0.64)
            : stroke("M-29 36Q-18-15 24-35", "#fff2b0", 10)),
    i === 2 ? "scale(-1 1)" : "",
  );
}
function capsule(r) {
  return (
    rect(-73, -89, 146, 225, 48, cream, ink, 6) +
    rect(-76, 101, 152, 36, 15, "#f7ac68", ink, 6) +
    rect(-55, 135, 110, 25, 11, "#8e869d", ink) +
    dot(0, 7, 68, "#9f9bc7", ink) +
    dot(0, 7, 56, "#7adce3", ink) +
    (r ? r(0, 10, 0.365, 2, 0, true) : smile(0, 7, 1.2)) +
    many(3, (i) => dot(-32 + i * 32, 88, 6, ink))
  );
}
function rocketBody(s, r) {
  return (
    [1, 2, 0]
      .map((i) =>
        group(
          ports[i][0] - 514,
          ports[i][1] - 250,
          part(i, s.tone, !s.installed.includes(i)),
        ),
      )
      .join("") + capsule(r)
  );
}
const base =
  gradientSky("fair-launch", ["#699ce9", "#f0f4c8"]) +
  cloud(160, 132, 0.92) +
  cloud(851, 195, 0.86) +
  cloud(323, 196, 0.4) +
  soft("M0 414Q186 297 405 421T1000 369V524H0Z", "#91c38a") +
  rect(353, 421, 322, 56, 20, "#8784ac", ink, 6) +
  rect(324, 409, 382, 38, 16, "#ffc671", ink, 5) +
  many(8, (i) => stroke("M" + (366 + 42 * i) + " 421l-8 14", cream, 7));
const ready = (s) => s.installed.length === 3;
function loose(s, x, y) {
  return choose(
    x,
    y,
    s.home.map((a, i) => (s.installed.includes(i) ? [-300, -300] : a)),
    123,
    122,
  );
}
const fresh = (n) => ({
  tone: ["#fd817b", "#5cd5c7", "#b78be6"][n % 3],
  installed: [],
  home:
    n % 2
      ? [
          [810, 144],
          [179, 253],
          [788, 393],
        ]
      : [
          [207, 135],
          [177, 364],
          [815, 339],
        ],
});
export const rocket = toy(
  "rocket",
  "拼装火箭",
  "sea",
  at(-4, -1, 0.3, rocketBody({ installed: [0, 1, 2], tone: palette[0] }), 29) +
    star(-48, -31, 0.56) +
    glint(54, -26, 1.02),
  {
    backdrop: base,
    init: fresh,
    hit: (s, x, y) =>
      s.complete
        ? near(x, y, 526, 192, 135, 180)
        : ready(s)
          ? near(x, y, 514, 231, 182, 219)
          : loose(s, x, y) >= 0,
    hint(s) {
      if (s.complete) return [526, 192, 0, 0];
      if (ready(s)) return [514, 276, 0, -161];
      const i = ports.findIndex((_, i) => !s.installed.includes(i)),
        [x, y] = s.home[i];
      return [x, y, ports[i][0] - x, ports[i][1] - y];
    },
    begin(s, g) {
      g.i = loose(s, g.x, g.y);
      if (!ready(s)) s.active = g.i;
    },
    move(s, g) {
      if (s.complete) return;
      if (ready(s)) s.pull = clamp(-g.dy, 0, 163);
      else {
        const [x, y] = g.base.home[g.i];
        s.home[g.i] = [clamp(x + g.dx, 83, 917), clamp(y + g.dy, 81, 438)];
      }
    },
    release(s, g) {
      if (s.complete) {
        if (!tap(g)) return false;
        Object.assign(s, fresh(s.round + 1));
        s.round++;
        s.complete = false;
        s.cue = 0;
        s.result = "return";
        s.duration = 280;
      } else if (ready(s)) {
        if ((s.pull || 0) < 47) return false;
        s.complete = true;
        s.cue = 2;
        s.result = "launch";
        s.duration = 1780;
        s.sound = "slide";
      } else {
        if (!tap(g) && !near(...s.home[g.i], ...ports[g.i], 119)) return false;
        s.installed.push(g.i);
        delete s.active;
        s.cue = +ready(s);
        s.result = "join";
        s.sound = "place";
        s.duration = 360;
      }
      return true;
    },
    animate(s, p, sound) {
      if (s.complete && p > 0.5 && !s.flare) {
        s.flare = true;
        sound?.("sparkle");
      }
      if (!s.complete) delete s.flare;
    },
    paint(s, r) {
      const d = ready(s) ? s.pull || 0 : 0;
      const t = s.complete ? ease(s.p) : 0;
      const size = (1 - d * 0.00061) * (1 - 0.47 * t);
      const y = Math.max(
        218 * size + 17,
        mix(250 - 0.18 * d, 191, t) - 52 * Math.sin(t * Math.PI),
      );
      return (
        (s.complete ? `<g opacity="${t}">${nightSky}</g>` : "") +
        (!ready(s)
          ? s.home
              .map(([a, b], i) =>
                i === s.active || s.installed.includes(i)
                  ? ""
                  : group(a, b, part(i, s.tone)),
              )
              .join("")
          : "") +
        at(
          514 + 12 * t + 76 * Math.sin(t * 2 * Math.PI),
          y,
          size,
          (d || s.complete
            ? line("M-41 157Q-51 201 0 240Q47 195 40 157Z", "#ffa950", ink) +
              soft("M-22 158Q-24 184 0 209Q23 184 20 158Z", "#fff79a")
            : "") + rocketBody(s, r),
          19 * Math.sin(t * 2 * Math.PI),
        ) +
        (s.active != null
          ? group(...s.home[s.active], part(s.active, s.tone))
          : "") +
        (ready(s) && !s.complete ? arrow(674, 232, -90, 1.28) : "") +
        (s.complete
          ? many(9, (i) =>
              glint(
                260 + i * 75,
                ((i * 57 + s.p * 678) % 465) + 21,
                0.48 + (i % 3) * 0.32,
              ),
            )
          : "")
      );
    },
  },
);
