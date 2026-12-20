import { clamp, mix, tap, toy } from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  glint,
  group,
  ink,
  many,
  nightSky,
  oval,
  palette,
  path,
  rect,
  star,
  stroke,
} from "./art.js";

const radius = 23,
  step = 1 / 120;
const barY = 413;
const bumpers = [
  [360, 176, 47],
  [548, 260, 42],
  [681, 139, 43],
];
const paddlePoints = [
  [263, 475],
  [791, 579],
];
const marble = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    dot(0, 0, radius, "#e4e4ff", ink) +
      dot(-6, -8, 10, "white") +
      stroke("M6 15L14 5", "#96b3d4", 6),
  );
const pad = (x, y, r, c, hit) =>
  group(
    x,
    y,
    dot(0, 7, r, "#915277", ink) +
      dot(0, 0, r, hit ? "#ffef94" : c, ink) +
      oval(0, 0, r - 9, r - 9, "none", cream, 4) +
      star(0, 0, 0.76, hit ? "#ff978f" : "#ffdb75"),
  );
const frame =
  nightSky +
  rect(183, 13, 790, 496, 64, "#de8294", ink, 7) +
  rect(210, 32, 737, 450, 42, "#53487c", ink, 6) +
  rect(822, 139, 19, 348, 9, "#efaa8a", ink, 5) +
  stroke("M896 273V140Q895 77 804 77H755", "#fffad974", 6) +
  arrow(775, 77, 180, 0.73) +
  many(11, (i) => glint(245 + i * 52, 306 + ((i * 17) % 63), 0.44, "#c9b2fc")) +
  many(12, (i) => dot(248 + i * 59, 22, 5, cream));
function plunger(pull) {
  const y = 361 + pull;
  return (
    stroke(
      path(
        Array.from({ length: 13 }, (_, i) => [
          897 + (i % 2 ? 31 : -31),
          y + 12 + ((466 - y - 12) * i) / 12,
        ]),
      ),
      ink,
      16,
    ) +
    stroke(
      path(
        Array.from({ length: 13 }, (_, i) => [
          897 + (i % 2 ? 31 : -31),
          y + 12 + ((466 - y - 12) * i) / 12,
        ]),
      ),
      "#bedfe6",
      8,
    ) +
    rect(847, y - 17, 98, 32, 15, "#ffc25f", ink, 5) +
    stroke("M871 " + y + "h52", cream, 6)
  );
}
function paddle(side, raised, ready) {
  const [x, end] = paddlePoints[side];
  const y = raised ? 335 : 461;
  const d = path([
    [x, barY],
    [end, y],
  ]);
  return (
    (ready ? stroke(d, "#ffed9d", 57) : "") +
    stroke(d, ink, 46) +
    stroke(d, side ? palette[2] : palette[0], 36) +
    dot(x, barY, 26, "#ffdc86", ink) +
    dot(x, barY, 10, cream) +
    stroke(
      path([
        [mix(x, end, 0.33), mix(barY, y, 0.33)],
        [mix(x, end, 0.81), mix(barY, y, 0.81)],
      ]),
      cream,
      6,
    )
  );
}
function launcher(pull) {
  return { x: 897, y: 320 + pull, time: 0, age: 0, pull, vx: 0, vy: 0 };
}
function kick(s, sound) {
  const b = s.ball;
  b.vx = clamp((526 - b.x) * 1.68 + (s.side ? 48 : -48), -380, 380);
  b.vy = -444 - Math.abs(b.x - 526) * 0.3;
  b.y = Math.min(b.y, 334);
  b.age = 0;
  s.raised = 0.25;
  s.armed = false;
  s.rest = false;
  s.bounces++;
  sound?.("family-note-5");
}
function roll(s, dt, sound) {
  const b = s.ball;
  b.time += dt;
  b.age += dt;
  s.raised = Math.max(0, s.raised - dt);
  // A curved launch rail guides the ball up onto an open playfield.
  if (b.time < 0.68) {
    if (b.time < 0.43) b.y = mix(320 + b.pull, 126, b.time / 0.43);
    else {
      const a = (((b.time - 0.43) / 0.25) * Math.PI) / 2;
      b.x = 765 + 132 * Math.cos(a);
      b.y = 126 - 55 * Math.sin(a);
    }
    b.vx = -333 - b.pull * 2.2;
    b.vy = -23;
    return;
  }
  b.vy += 394 * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < 238 || b.x > 796) {
    b.x = clamp(b.x, 238, 796);
    b.vx *= -0.91;
  }
  if (b.y < 59) {
    b.y = 59;
    b.vy = Math.abs(b.vy) * 0.81;
  }
  bumpers.forEach(([x, y, r], i) => {
    const dx = b.x - x,
      dy = b.y - y,
      d = Math.hypot(dx, dy);
    if (d >= r + radius || d === 0) return;
    const nx = dx / d,
      ny = dy / d,
      v = b.vx * nx + b.vy * ny;
    b.x = x + nx * (r + radius + 0.05);
    b.y = y + ny * (r + radius + 0.05);
    if (v >= 0) return;
    const impulse = Math.max(164, -v * 0.88) - v;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
    if (!s.lit.includes(i)) s.lit.push(i);
    s.flash = i;
    s.flashTime = b.time;
    sound?.("family-note-" + i * 2);
  });
  // The shallow tray catches every return. No lives or timing window.
  // Even an early press arms the next bounce and both flippers cooperate.
  const u = clamp(1 - Math.abs(b.x - 527) / 264, 0, 1);
  const catchY = barY + 48 * u - radius - 21;
  if ((b.y >= catchY && b.vy > 0) || b.age >= 5.4) {
    b.x = clamp(b.x, 264, 790);
    b.y = catchY;
    if (s.armed) kick(s, sound);
    else {
      s.rest = true;
      b.vx = 0;
      b.vy = 0;
      sound?.("place");
    }
  }
}
function simulate(s, dt, sound) {
  s.accumulator += dt;
  while (s.accumulator >= step && !s.rest) {
    roll(s, step, sound);
    s.accumulator -= step;
  }
  if (s.rest) {
    s.accumulator = 0;
    s.raised = 0;
  }
}
const ready = () => ({
  pull: 0,
  lit: [],
  accumulator: 0,
  raised: 0,
  rest: false,
  armed: false,
  bounces: 0,
  flash: -1,
});
export const pinball = toy(
  "pinball",
  "小弹珠台",
  "night",
  at(-20, -2, 0.66, pad(-22, -12, 52, palette[0], false)) +
    marble(33, -24, 1.09) +
    stroke("M-48 29L2 48M35 48L77 26", palette[2], 17),
  {
    backdrop: frame,
    duration: 9800,
    init: ready,
    hit(s, x, y) {
      return (
        (x > 811 && y > 188) || (!!s.ball && x > 194 && x <= 811 && y > 290)
      );
    },
    hint(s) {
      if (!s.ball) return [866, 352, 0, 77];
      return [s.ball.x < 526 ? 361 : 690, 434, 0, 0];
    },
    // Keep position and velocity when the child taps during flight.
    inMotion: (s) => !!s.ball && !s.rest,
    interrupt(s) {
      s.simTime = 0;
    },
    begin(s, g) {
      g.launch = g.x > 811;
      if (g.launch) {
        Object.assign(s, ready());
        delete s.ball;
      } else {
        s.side = Number(g.x > 526);
        s.armed = true;
        s.raised = 0.25;
        if (s.rest || (s.ball.y >= 339 && s.ball.vy > 0)) kick(s, g.sound);
      }
    },
    move(s, g) {
      if (g.launch) s.pull = clamp(g.dy, 0, 82);
    },
    hold(s, g, t) {
      if (g.launch || s.rest) return false;
      const dt = clamp(t - (g.prev ?? g.time), 0, 100) / 1000;
      g.prev = t;
      simulate(s, dt, g.sound);
      return !s.rest;
    },
    release(s, g) {
      if (g.launch) {
        if (!tap(g) && s.pull < 24) return false;
        s.ball = launcher(tap(g) ? 41 : s.pull);
        s.pull = 0;
        s.cue = 1;
        s.sound = "roll";
        s.result = "launch";
        s.complete = false;
      } else {
        s.result = "flip";
        s.sound = "press";
        s.complete = true;
      }
      s.simTime = 0;
      return true;
    },
    animate(s, p, sound) {
      const clock = 9.8 * p;
      simulate(s, Math.max(0, clock - s.simTime), sound);
      s.simTime = clock;
      if (p >= 1 && !s.rest) simulate(s, 10);
      return !s.rest;
    },
    paint(s, r) {
      const b = s.ball,
        raised = s.raised > 0;
      return (
        r(92, 322, 0.76, 5, 5, !!s.lit.length) +
        bumpers
          .map(
            ([x, y, z], i) =>
              pad(x, y, z, palette[(s.round + 2 * i) % 6], s.lit.includes(i)) +
              (s.flash === i
                ? burst(
                    x,
                    y,
                    clamp((b.time - s.flashTime) * 3, 0, 1),
                    cream,
                    7,
                    91,
                  )
                : ""),
          )
          .join("") +
        plunger(s.pull) +
        paddle(0, raised, !!b && !raised) +
        paddle(1, raised, !!b && !raised) +
        (s.armed ? star(525, 389, 0.8) : "") +
        (!b && !s.pull ? arrow(931, 420, 90, 0.83) : "") +
        (b ? marble(b.x, b.y) : marble(897, 320 + s.pull))
      );
    },
  },
);
