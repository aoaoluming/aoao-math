import { choose, clamp, ease, mix, near, tap, toy } from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  fairground,
  flower,
  glint,
  group,
  heart,
  ink,
  line,
  many,
  note,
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
} from "./art.js";
const pegs = [
  [333, 268],
  [578, 213],
  [822, 269],
];
const launch = [577, 426];
const hoop = (x, y, k, c, front = false) =>
  at(
    x,
    y,
    k,
    (front
      ? stroke("M-103 0A103 44 0 0 0 103 0", ink, 25) +
        stroke("M-103 0A103 44 0 0 0 103 0", c, 15)
      : oval(0, 0, 103, 44, "none", ink, 25) +
        oval(0, 0, 103, 44, "none", c, 15)) +
      stroke("M-78 27Q-58 42-24 42", cream, 6),
  );
const peg = (x, y, c, k = 1) =>
  at(
    x,
    y,
    k,
    oval(0, 29, 62, 23, "#a7696b", ink, 5) +
      oval(0, 16, 62, 20, "#efbd75", ink, 5) +
      rect(-23, -103, 46, 120, 17, "#e99f6f", ink, 5) +
      stroke("M-10-57V-8", "#ffdd9d", 7) +
      dot(0, -107, 44, c, ink) +
      smile(0, -106, 1.07),
  );
const hoopTone = (s, i) => palette[(s.round + 2 * i) % 6];
function aim(s, x, y) {
  return choose(
    x,
    y,
    pegs.map(([a, b]) => [a, b - 47]),
    130,
    138,
  );
}
export const hoops = toy(
  "hoops",
  "花园套圈",
  "hill",
  peg(0, 33, palette[1], 0.58) +
    hoop(0, 25, 0.7, palette[0], true) +
    hoop(37, -3, 0.52, palette[2]),
  {
    backdrop:
      fairground +
      rect(211, 280, 732, 86, 31, "#ca855f", ink, 6) +
      line(
        "M240 321Q198 320 218 281L273 207Q285 187 315 187H830Q863 187 877 207L933 282Q952 321 918 321Z",
        "#f6bf81",
        ink,
        6,
      ) +
      oval(578, 441, 157, 61, "#d99776b8"),
    init: () => ({ landedRings: [] }),
    hit: (s, x, y) =>
      s.complete
        ? pegs.some(([a, b]) => near(x, y, a, b, 125, 117))
        : near(x, y, ...launch, 155, 98),
    hint(s) {
      if (s.complete) return [...pegs[1], 0, 0];
      const [x, y] = pegs.find((_, i) => !s.landedRings.includes(i));
      return [...launch, x - launch[0], y - 50 - launch[1]];
    },
    begin(s) {
      if (!s.complete) s.drag = launch;
    },
    move(s, g) {
      if (s.complete) return;
      s.drag = [clamp(g.x, 135, 866), clamp(g.y, 81, 449)];
      s.target = aim(s, ...s.drag);
    },
    release(s, g) {
      if (s.complete) {
        if (!tap(g)) return false;
        s.round++;
        s.landedRings = [];
        s.cue = 0;
        s.complete = false;
        s.result = "reset";
        return true;
      }
      if (g.distance < 18) return false;
      const hit = s.target >= 0 && !s.landedRings.includes(s.target);
      const index = s.landedRings.length;
      const dest = hit ? pegs[s.target] : s.drag;
      s.throw = { hit, index, to: dest, id: s.target, start: s.drag };
      s.duration = hit ? 670 : 830;
      if (hit) s.landedRings.push(s.target);
      s.complete = s.landedRings.length === 3;
      s.cue = s.complete ? 2 : hit ? 1 : 0;
      s.result = hit ? "ring" : "bounce";
      s.sound = "slide";
      delete s.drag;
      delete s.target;
      return true;
    },
    animate(s, p, sound) {
      if (!s.throw) return;
      if (p > 0.68 && !s.throw.rang) {
        s.throw.rang = true;
        sound?.(s.throw.hit ? "family-note-" + (2 * s.throw.index + 1) : "pop");
      }
      if (p >= 1) delete s.throw;
    },
    paint(s, r) {
      const flight = s.throw;
      const spot = s.drag ? pegs[s.target] || s.drag : null;
      const k = s.landedRings.length;
      let held = "";
      if (flight) {
        const { hit, index, to, start } = flight,
          p = s.p;
        const f = hit ? ease(p) : ease(clamp((p - 0.38) / 0.62, 0, 1)),
          [a, b] = hit ? to : launch;
        const x = mix(start[0], a, f),
          y =
            mix(start[1], b, f) -
            Math.min(125, start[1] - 53) * Math.sin(Math.PI * p);
        if (!hit || p < 0.94)
          held = hoop(
            x,
            y,
            1 + 0.12 * Math.sin(p * Math.PI),
            hoopTone(s, index),
          );
      } else if (!s.complete)
        held = hoop(...(s.drag || launch), 1, hoopTone(s, k));
      return (
        r(118, 301, 0.89, -5, 6, k > 0) +
        (spot
          ? oval(
              spot[0],
              spot[1] + 9,
              117,
              53,
              s.target >= 0 && !s.landedRings.includes(s.target)
                ? "#ffffb9aa"
                : "#66396642",
              cream,
              5,
            )
          : "") +
        pegs
          .map(([x, y], i) => {
            const j = s.landedRings.indexOf(i),
              won =
                j >= 0 &&
                (!flight || flight.id !== i || !flight.hit || s.p >= 0.94);
            return (
              shadow(x, y + 39, 109, 23) +
              (won ? hoop(x, y, 1, hoopTone(s, j)) : "") +
              peg(x, y, palette[(s.round + 2 * i + 1) % 6]) +
              (won
                ? hoop(x, y, 1, hoopTone(s, j), true) +
                  glint(x + 63, y - 121, 1.36)
                : "") +
              (s.target === i && !won ? star(x + 67, y - 81, 0.67) : "")
            );
          })
          .join("") +
        held
      );
    },
  },
);

const pony = (x, y, k, c, other = false) =>
  at(
    x,
    y,
    k,
    stroke("M-55 0Q-99-6-88 35Q-85 56-119 65", ink, 31) +
      stroke("M-55 0Q-99-6-88 35Q-85 56-119 65", c, 21) +
      stroke("M-34 16L-60 60M28 9L56 52", ink, 32) +
      stroke("M-34 16L-60 60M28 9L56 52", cream, 22) +
      line(
        "M-62-8Q-56-34 5-24Q21-19 26-60Q35-100 56-80L76-98 77-70Q127-46 96-20L60-21Q56 35 7 36Q-84 44-62-8",
        cream,
        ink,
        6,
      ) +
      line(
        "M27-73Q-2-49 4-16Q25-16 47-63Q65-59 68-75Q43-98 27-73Z",
        c,
        ink,
        5,
      ) +
      dot(71, -50, 6, ink) +
      oval(87, -36, 8, 5, "#ffa896") +
      line("M-41-24H16Q20 21-10 20Q-42 21-41-24Z", c, ink, 4) +
      star(-10, -4, 0.46) +
      (other ? flower(49, -70, 0.36) : ""),
  );
const shaft =
  stroke("M563 99V416", ink, 48) + stroke("M563 99V416", "#dc965f", 34);
const canopy = group(
  563,
  0,
  line("M-365 123Q-146 86 0 21Q156 83 365 123Z", "#fff1c4", ink, 6) +
    many(4, (i) => soft("M0 26L" + (-355 + i * 181) + " 122h92Z", "#ee777e")) +
    many(8, (i) =>
      group(
        -365 + i * 91,
        121,
        line("M0 0H91V16Q45 59 0 16Z", i % 2 ? "#ffeab0" : "#ed8588", ink, 5),
      ),
    ) +
    star(0, 38, 0.97),
);
const turntable =
  oval(563, 437, 366, 66, "#b66f6c", ink, 6) +
  oval(563, 401, 366, 76, "#ffd59b", ink, 6) +
  oval(563, 401, 295, 56, "#ecab72", ink, 4) +
  many(13, (i) =>
    dot(225 + i * 56, 446 + 43 * Math.sin((i * Math.PI) / 12), 9, cream, ink),
  );
function mounts(s) {
  return Array.from({ length: 4 }, (_, i) => {
    const a = s.turn + (i * Math.PI) / 2,
      z = Math.cos(a);
    const x = 563 + 242 * Math.sin(a),
      y = 296 + 53 * z + 20 * Math.sin(3 * a),
      k = 0.78 + 0.21 * z;
    return {
      z,
      art:
        stroke(
          "M" + x + " " + (126 + (1 - z) * 8) + "V" + (399 + 54 * z),
          ink,
          17,
        ) +
        stroke(
          "M" + x + " " + (126 + (1 - z) * 8) + "V" + (399 + 54 * z),
          "#ffd77c",
          10,
        ) +
        pony(x, y, k, palette[(i + s.round) % 6], i % 2),
    };
  })
    .concat({ z: 0, art: shaft })
    .sort((a, b) => a.z - b.z)
    .map((h) => h.art)
    .join("");
}
export const carousel = toy(
  "carousel",
  "旋转木马",
  "peach",
  stroke("M-9-58V62", ink, 11) +
    stroke("M-9-58V62", "#ffd36c", 6) +
    pony(-1, 13, 0.59, palette[0], true) +
    glint(64, -38, 1.42),
  {
    backdrop: fairground + shadow(571, 478, 370, 29) + turntable,
    init: (n) => ({ turn: 0.31 + n * 0.48 }),
    interrupt(s) {
      s.spinning = false;
    },
    hint: (s) => (s.cue ? [747, 327, -375, 0] : [395, 327, 350, 0]),
    hit: (s, x, y) => near(x, y, 561, 321, 434, 205),
    begin(s, g) {
      g.previous = g.time;
      g.speed = 0;
      s.spinning = true;
    },
    move(s, g) {
      const dx = g.x - (g.prevX ?? g.x);
      s.turn += dx / 177;
      if (Math.abs(dx) > 1) {
        const dt = Math.max(16, performance.now() - g.previous);
        g.speed = 0.53 * g.speed + (0.47 * dx) / dt;
        g.previous = performance.now();
        const tick = Math.floor((s.turn * 2) / Math.PI);
        if (tick !== g.tick) {
          g.tick = tick;
          g.sound?.("family-note-" + (((tick % 6) + 6) % 6));
        }
      }
    },
    release(s, g) {
      if (tap(g)) {
        s.direction = (s.direction || -1) * -1;
        g.speed = s.direction * 0.48;
      } else if (Math.abs(g.dx) < 22) return false;
      else s.direction = Math.sign(g.dx);
      s.start = s.turn;
      s.arc = s.direction * clamp(1.06 + Math.abs(g.speed) * 1.65, 1.06, 6.76);
      s.duration = 1260 + Math.abs(s.arc) * 148;
      s.result = s.direction > 0 ? "spin" : "reverse";
      s.sound = "roll";
      s.complete = true;
      s.cue = 1;
      return true;
    },
    animate(s, p, sound) {
      const before = Math.floor((s.turn * 2) / Math.PI);
      s.turn = s.start + s.arc * ease(p);
      if (Math.floor((s.turn * 2) / Math.PI) !== before)
        sound?.("family-note-" + (((before % 6) + 6) % 6));
      if (p >= 1) s.spinning = false;
    },
    paint(s, r) {
      return (
        mounts(s) +
        canopy +
        r(113, 337, 0.87, s.direction * 4 || -4, 6, s.spinning) +
        (s.spinning ? note(109, 162, 1.36) + note(173, 122, 0.85) : "")
      );
    },
  },
);

const racks = [331, 502, 673, 844];
const prize = (x, y, k, i) =>
  at(
    x,
    y,
    k,
    many(2, (j) =>
      group(
        j ? 33 : -33,
        -32,
        i === 0
          ? dot(0, 0, 24, palette[0], ink) + dot(0, 0, 12, cream)
          : i === 1
            ? line("M-23 18L-9-26 25 13Z", "#ffc870", ink)
            : i === 2
              ? oval(0, -8, 14, 30, palette[2], ink)
              : dot(0, 0, 21, palette[4], ink),
      ),
    ) +
      oval(
        0,
        35,
        43,
        34,
        [palette[0], "#ffc870", palette[2], palette[4]][i],
        ink,
      ) +
      oval(0, 46, 26, 17, cream) +
      oval(-33, 59, 20, 15, cream, ink) +
      oval(33, 59, 20, 15, cream, ink) +
      oval(
        0,
        0,
        58,
        50,
        [palette[0], "#ffc870", palette[2], palette[4]][i],
        ink,
      ) +
      oval(0, 10, 43, 30, cream) +
      smile(0, 7, 1.49) +
      stroke("M-13-33l4 5M1-36l4 5M16-33l4 5", "#fffaf1", 3),
  );
const gripper = (x, y, k, d) =>
  at(
    x,
    y,
    k,
    many(2, (i) =>
      group(
        0,
        0,
        stroke("M-13 0Q-80 43-52 98L-28 113", ink, 24) +
          stroke("M-13 0Q-80 43-52 98L-28 113", "#fff3bd", 13),
        "scale(" + (i ? 1 : -1) + " 1) rotate(" + d + ")",
      ),
    ) +
      rect(-46, -28, 92, 55, 23, "#ffb25f", ink, 6) +
      star(0, -1, 0.65),
  );
function slide(s, t) {
  const { x, slot } = s.trip;
  const end = slot < 0 ? x : 337 + 162 * (s.won.length - 1);
  const right = slot < 0 ? x : racks[slot];
  const down = ease(clamp(t / 0.27, 0, 1)),
    up = ease(clamp((t - 0.36) / 0.23, 0, 1));
  const across = ease(clamp((t - 0.6) / 0.16, 0, 1)),
    drop = clamp((t - 0.76) / 0.13, 0, 1) ** 2;
  s.x = mix(mix(x, right, down), end, across);
  s.y = 79 + 194 * (down - up);
  s.open = slot < 0 || t < 0.24 || t >= 0.76 ? 19 : 0;
  s.carry =
    slot >= 0 && t < 0.89
      ? [mix(right, s.x, up), 342 - up * 194 + drop * 303, 1 - drop * 0.38]
      : null;
  s.x = mix(s.x, 582, ease(clamp((t - 0.89) / 0.11, 0, 1)));
}
export const claw = toy(
  "claw",
  "绒毛抓机",
  "mint",
  stroke("M0-80V-39", ink, 9) +
    prize(0, 15, 0.62, 0) +
    gripper(0, -41, 0.63, 10),
  {
    backdrop:
      fairground +
      rect(222, 16, 744, 481, 39, "#da788e", ink, 7) +
      rect(241, 41, 707, 381, 21, "#78bbcf", ink, 6) +
      soft("M272 46L410 46 260 391H245V128Z", "#fff9d724") +
      rect(240, 44, 708, 38, 14, "#f7cb84", ink, 6) +
      rect(241, 407, 707, 101, 22, "#8a597a", ink, 6) +
      many(4, (i) => oval(337 + i * 162, 463, 68, 32, "#f4b88a79")),
    init: (n) => ({
      x: 582,
      y: 79,
      open: 19,
      won: [],
      order: racks.map((_, i) => (i + n) % 4),
    }),
    hint(s) {
      if (s.complete) return [337, 455, 0, 0];
      const slot = racks.findIndex((_, i) => !s.won.includes(i));
      return [s.x, s.y + 37, racks[slot] - s.x, 0];
    },
    hit: (s, x, y) =>
      s.complete
        ? x > 213 && y > 358
        : near(x, y, s.x, s.y + 44, 147, 117) ||
          (x > 226 && x < 968 && y > 24 && y < 401),
    begin(s, g) {
      s.dragging = true;
      g.grab = near(g.x, g.y, s.x, s.y + 44, 140, 118);
    },
    move(s, g) {
      if (s.complete) return;
      s.x = clamp(g.grab ? g.base.x + g.dx : g.x, 325, 856);
    },
    release(s, g) {
      delete s.dragging;
      if (s.complete) {
        if (!tap(g)) return false;
        Object.assign(s, claw.init(s.round + 1), {
          cue: 0,
          complete: false,
          result: "refill",
        });
        return true;
      }
      const slot = racks.findIndex(
        (x, i) => !s.won.includes(i) && Math.abs(s.x - x) < 77,
      );
      if (slot >= 0) s.won.push(slot);
      s.trip = { x: s.x, slot };
      s.duration = slot < 0 ? 910 : 1570;
      s.complete = s.won.length === 4;
      s.cue = s.complete ? 2 : slot >= 0 ? 1 : 0;
      s.result = slot >= 0 ? "prize" : "lower";
      s.sound = "rope";
      return true;
    },
    animate(s, p, sound) {
      if (!s.trip) return;
      slide(s, p);
      if (!s.trip.heard && p > 0.33) {
        s.trip.heard = true;
        sound?.(s.trip.slot >= 0 ? "sparkle" : "pop");
      }
      if (p >= 1) delete s.trip;
    },
    paint(s, r) {
      return (
        r(110, 315, 0.92, 7, 6, s.won.length > 0) +
        racks
          .map((x, i) =>
            s.won.includes(i)
              ? ""
              : shadow(x, 396, 67, 12) + prize(x, 342, 0.95, s.order[i]),
          )
          .join("") +
        s.won
          .map((i, j) =>
            s.carry && s.trip?.slot === i
              ? ""
              : prize(337 + 162 * j, 451, 0.62, s.order[i]),
          )
          .join("") +
        (s.carry ? prize(...s.carry, s.order[s.trip.slot]) : "") +
        (s.dragging && !s.complete
          ? stroke("M" + s.x + " 170V282", cream, 6) +
            oval(s.x, 348, 81, 85, "none", cream, 6)
          : "") +
        stroke("M" + s.x + " 52V" + s.y, ink, 18) +
        stroke("M" + s.x + " 52V" + s.y, "#fff1c6", 9) +
        gripper(s.x, s.y, 0.91, s.open)
      );
    },
  },
);
