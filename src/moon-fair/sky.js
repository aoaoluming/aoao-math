import {
  angleStep,
  choose,
  clamp,
  ease,
  mix,
  near,
  sec,
  tap,
  toy,
} from "./play.js";
import {
  at,
  arrow,
  burst,
  cream,
  dot,
  flower,
  glint,
  group,
  heart,
  ink,
  line,
  many,
  nightSky,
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
  twilight,
  turn,
} from "./art.js";
const tau = 2 * Math.PI;
const sparks = ["#ff91b6", "#7ff2dc", "#ffdf81", "#bcacff", "#fff9c6"];
function bloom(size, c, style, t) {
  const k = Math.sin(Math.PI * t) ** 0.62;
  const d = size * (0.08 + 0.92 * (1 - (1 - t) ** 2));
  return group(
    0,
    size * 0.22 * t * t,
    dot(0, 0, k * d * 0.65, c + "26") +
      many(16, (i) =>
        turn(
          i * 22.5 + style * 13,
          stroke(
            "M0 " + -d * (0.35 + 0.59 * t) + "V" + -d,
            i % 3 ? c : cream,
            k * (style === 2 ? 12 : 6),
          ) +
            (style === 0
              ? glint(0, -d, k * (i % 2 ? 0.67 : 1.24), i % 2 ? c : cream)
              : style === 1
                ? heart(0, -d, k * (i % 2 ? 0.28 : 0.52), i % 2 ? c : "#fff4b6")
                : dot(0, -d, k * (i % 2 ? 7 : 11), i % 2 ? c : cream)),
        ),
      ) +
      many(8, (i) => turn(i * 45 + 19, dot(0, -d * 0.52, k * 8, cream))) +
      glint(0, 0, k * 1.76, c),
  );
}
export const fireworks = toy(
  "fireworks",
  "画烟花",
  "night",
  at(-24, -6, 0.52, bloom(96, sparks[2], 0, 0.58)) +
    at(37, 2, 0.62, bloom(69, sparks[0], 1, 0.5)),
  {
    backdrop: twilight,
    init: (n) => ({ count: n, keeps: [] }),
    hint: (s) => [538, 340, 120, -180, true],
    hit: (s, x, y) => x > 200 || y < 208,
    begin(s, g) {
      s.trail = [[g.x, g.y]];
      s.c = sparks[s.count % 5];
      s.charged = 0;
    },
    move(s, g) {
      const p = [Math.round(g.x), Math.round(g.y)];
      if (!near(...p, ...s.trail.at(-1), 11)) s.trail.push(p);
      if (s.trail.length > 50) s.trail.shift();
    },
    hold(s, g, t) {
      if (s.charged >= 1) return false;
      s.charged = clamp((t - g.time) / 1050, 0, 1);
      return true;
    },
    release(s, g) {
      s.size = 93 + Math.round(s.charged * 104);
      s.x = clamp(g.x, s.size + 22, 978 - s.size);
      s.y = clamp(g.y, s.size + 10, 500 - s.size * 1.15);
      s.trail.push([s.x, s.y]);
      s.style = s.count % 3;
      s.count++;
      s.result = s.charged > 0.62 ? "grand" : "spark";
      s.sound = "sparkle";
      s.cue = 1;
      s.duration = 1000 + s.charged * 230;
      s.complete = true;
      s.flying = true;
      return true;
    },
    animate(s, p, sound) {
      if (p === 1 && s.flying) {
        s.keeps.push([s.x, s.y, s.c]);
        s.keeps = s.keeps.slice(-6);
        s.flying = false;
        delete s.trail;
      }
    },
    paint(s, r) {
      const end = s.trail?.at(-1);
      return (
        s.keeps
          .map(
            ([x, y, c]) =>
              glint(x, y, 1.34, c) +
              many(6, (i) => at(x, y, 1, dot(0, -31, 4, c), i * 60)),
          )
          .join("") +
        (s.trail
          ? (s.trail.length > 1 && (!s.flying || s.p < 0.48)
              ? stroke(path(s.trail), s.c, 8 * (s.flying ? 1 - s.p / 0.48 : 1))
              : "") +
            (s.flying
              ? group(s.x, s.y, bloom(s.size, s.c, s.style, s.p))
              : group(
                  ...end,
                  dot(0, 0, 33 + 55 * s.charged, s.c + "59", s.c) +
                    glint(0, 0, 1.5 + s.charged * 1.8, cream) +
                    many(8, (i) =>
                      turn(
                        i * 45 + 60 * s.charged,
                        dot(0, -45 - s.charged * 56, 5, s.c),
                      ),
                    ),
                ))
          : "") +
        r(120, 353, 0.86, -7, 6, !!s.trail) +
        (s.flying ? heart(206, 229, 0.69) : "")
      );
    },
  },
);

const horseshoe = (x, y, k, out, angle = 0) =>
  at(
    x,
    y,
    k,
    stroke("M-49-52V11A49 49 0 1 0 49 11V-52", ink, 48) +
      stroke(
        "M-49-52V11A49 49 0 1 0 49 11V-52",
        out ? "#79c6fb" : "#f88194",
        38,
      ) +
      rect(-70, -70, 42, 39, 9, cream, ink, 5) +
      rect(28, -70, 42, 39, 9, cream, ink, 5) +
      stroke(
        out
          ? "M-18-12L0-29 18-12M-18 8L0-9 18 8"
          : "M-18-30L0-13 18-30M-18-10L0 7 18-10",
        cream,
        8,
      ) +
      stroke("M-22 54Q-9 64 11 60", "#fff6dba0", 8),
    angle,
  );
function field(s, dt) {
  const k = 1 - Math.exp(-dt * (s.push ? 5.8 : 5.2));
  s.dust.forEach((a, i) => {
    const dx = a.x - s.x,
      dy = a.y - s.y,
      d = Math.hypot(dx, dy);
    if (s.push && d > 332) return;
    const angle = s.push ? (d === 0 ? a.a : Math.atan2(dy, dx)) : a.a;
    const reach = s.push ? 350 : 115 + (i % 3) * 28;
    const strength = !s.push && d > 480 ? 0.25 : 1;
    a.x = clamp(mix(a.x, s.x + reach * Math.cos(angle), k * strength), 44, 960);
    a.y = clamp(mix(a.y, s.y + reach * Math.sin(angle), k * strength), 44, 465);
  });
  // Separate neighbours that get pushed against a wall.
  if (s.push)
    s.dust.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = s.dust[j],
          dx = a.x - b.x,
          dy = a.y - b.y,
          d = Math.hypot(dx, dy);
        if (d >= 62) continue;
        const vx = d > 1 ? dx / d : Math.cos(a.a),
          vy = d > 1 ? dy / d : Math.sin(a.a);
        const delta = (62 - d) * 0.63;
        a.x = clamp(a.x + delta * vx, 44, 960);
        a.y = clamp(a.y + delta * vy, 44, 465);
        b.x = clamp(b.x - delta * vx, 44, 960);
        b.y = clamp(b.y - delta * vy, 44, 465);
      }
    });
}
export const magnet = toy(
  "magnet",
  "星尘磁铁",
  "night",
  horseshoe(0, 10, 0.68, false, 16) +
    star(-43, -46, 0.51) +
    star(26, -43, 0.44) +
    star(65, 0, 0.57),
  {
    backdrop: twilight,
    init: (n) => ({
      x: 445,
      y: 302,
      push: false,
      dust: Array.from({ length: 12 }, (_, i) => ({
        x: 249 + ((i * 219 + n * 127) % 689),
        y: 67 + ((i * 101 + n * 67) % 367),
        a: ((i + 0.5) * tau) / 12,
      })),
    }),
    hit: (s, x, y) => near(x, y, s.x, s.y, 126),
    hint: (s) => (s.cue ? [s.x, s.y, 0, 0] : [s.x, s.y, 214, -95]),
    begin(s, g) {
      s.active = true;
    },
    move(s, g) {
      s.x = clamp(g.base.x + g.dx, 263, 851);
      s.y = clamp(g.base.y + g.dy, 132, 385);
    },
    hold(s, g, t) {
      field(s, sec(g, t));
      return true;
    },
    release(s, g) {
      s.active = false;
      s.duration = 825;
      s.last = 0;
      if (tap(g)) {
        s.push = !s.push;
        s.sound = "pop";
      } else s.sound = "slide";
      s.complete = true;
      s.cue = s.push ? 2 : 1;
      s.result = s.push ? "scatter" : "gather";
      return true;
    },
    animate(s, p) {
      field(s, (p - s.last) * 0.825);
      s.last = p;
    },
    paint(s, r) {
      const glow = s.push ? "#9ce6ff" : "#ffb1bc";
      return (
        r(116, 341, 0.91, -4, 6, s.push) +
        (s.active || s.p < 1
          ? many(3, (i) =>
              oval(
                s.x,
                s.y,
                105 + i * 52,
                105 + i * 52,
                "none",
                glow + "45",
                5,
              ),
            )
          : "") +
        s.dust
          .map(({ x, y }, i) =>
            star(x, y, 0.47 + (i % 3) * 0.12, sparks[i % 5]),
          )
          .join("") +
        (s.cue && !s.active
          ? oval(s.x, s.y, 95, 103, "#ffe89927", cream, 6)
          : "") +
        horseshoe(s.x, s.y, 1.06, s.push) +
        (s.push
          ? many(2, (i) =>
              group(
                s.x,
                s.y,
                stroke("M110-51Q146 0 110 51M132-67Q179 0 132 67", glow, 7),
                i ? "scale(-1 1)" : "",
              ),
            )
          : "")
      );
    },
  },
);

const sx = 425,
  sy = 262,
  radius = 179;
const earth = (x, y, k) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 93, "#78cded", "#becdec") +
      soft("M-74-51Q-46-90 0-89L14-66-17-51-6-18-33-8-62-23Z", "#77c577") +
      soft("M-85 20L-46 9-24 32 2 33 18 60-9 88Q-60 79-85 20Z", "#6abc85") +
      soft("M45-75Q90-48 90 9L65 32 43 10 53-18 23-42Z", "#92d375") +
      soft("M0-92A92 92 0 0 1 0 92Q79-2 0-92", "#40337956") +
      smile(0, 1, 1.17),
  );
const sun = (x, y, k) =>
  at(
    x,
    y,
    k,
    many(12, (i) => turn(30 * i, stroke("M0-69V-87", "#ffce63", 10))) +
      dot(0, 0, 58, "#ffcc5a", "#fff3b6") +
      smile(0, 0, 1.2),
  );
const orbitMoon = (x, y, k) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 45, "#73699e", "#fff2ac") +
      soft("M0-44A44 44 0 0 0 0 44Z", "#fff0b0") +
      dot(-21, -11, 9, "#e8b770") +
      dot(-14, 18, 5, "#e8bb71"),
  );
// The Sun is on the left. Viewed from Earth the visible lit fraction is
// (1 + cos(a)) / 2. The curved shadow switches sides at first/last quarter.
export function phase(a) {
  const c = Math.cos(a);
  const edge =
    Math.abs(c) < 0.0001
      ? "L0-111"
      : "A" + Math.abs(111 * c) + " 111 0 0 " + (c > 0 ? 1 : 0) + " 0-111";
  return (
    dot(0, 0, 116, "#3a3868", "#ffeea1") +
    group(
      0,
      0,
      soft("M0-111A111 111 0 0 1 0 111" + edge + "Z", "#ffe69f"),
      Math.sin(a) < 0 ? "scale(-1 1)" : "",
    ) +
    dot(-46, -23, 19, "#9e77a336") +
    dot(42, 52, 25, "#b188962e") +
    dot(40, -61, 12, "#ac86a02c")
  );
}
function satellite(s) {
  return [sx + radius * Math.cos(s.a), sy + radius * Math.sin(s.a)];
}
export const orbit = toy(
  "orbit",
  "月亮捉光",
  "night",
  oval(0, 2, 66, 44, "none", cream, 3) +
    earth(-6, 8, 0.42) +
    orbitMoon(51, -27, 0.51) +
    glint(-53, -34, 1),
  {
    backdrop:
      nightSky +
      oval(sx, sy, radius, radius, "none", "#fff3b874", 5) +
      sun(89, 258, 0.84) +
      many(3, (i) => arrow(177, 192 + i * 68, 0, 0.51)) +
      many(12, (i) =>
        group(sx, sy, turn(i * 30, dot(0, -radius, 5, "#fff4c7"))),
      ),
    init: (n) => ({ a: (((n % 4) + 1) * Math.PI) / 2, distance: 0 }),
    hit: (s, x, y) =>
      near(x, y, ...satellite(s), 102) ||
      Math.abs(Math.hypot(x - sx, y - sy) - radius) < 64,
    hint(s) {
      const [x, y] = satellite(s);
      return [
        x - 22 * Math.cos(s.a),
        y - 22 * Math.sin(s.a),
        0,
        0,
        false,
        "circle",
        radius - 22,
        radius - 22,
        s.a,
      ];
    },
    begin(s, g) {
      g.grab = near(g.x, g.y, ...satellite(s), 102);
      angleStep(g, sx, sy, 62);
    },
    move(s, g) {
      const d = angleStep(g, sx, sy, 62);
      s.a += d;
      s.distance += Math.abs(d);
      const q = Math.floor((s.a * 2) / Math.PI);
      if (g.tick !== q && g.distance > 10) {
        g.tick = q;
        g.sound?.("family-note-" + (((q % 4) + 4) % 4));
      }
    },
    release(s, g) {
      if (tap(g)) {
        const old = g.base.a;
        s.a = g.grab ? old + Math.PI / 4 : Math.atan2(g.y - sy, g.x - sx);
        s.distance += Math.abs(
          Math.atan2(Math.sin(s.a - old), Math.cos(s.a - old)),
        );
      }
      if (s.distance - g.base.distance < 0.04) return false;
      s.complete = s.distance > Math.PI * 1.83;
      s.cue = +s.complete;
      s.result = s.complete ? "orbit" : "phase";
      s.sound = "sparkle";
      return true;
    },
    paint(s, r) {
      const [x, y] = satellite(s);
      return (
        earth(sx, sy, 0.97) +
        r(822, 394, 0.77, -5, -5, s.complete) +
        group(819, 145, phase(s.a)) +
        glint(925, 63, 1.28) +
        glint(720, 232, 0.71) +
        at(
          sx,
          sy,
          1,
          stroke(
            "M162 76A179 179 0 0 1 86 157M94 130L83 159 114 162",
            "#ffde73",
            9,
          ),
          (s.a * 180) / Math.PI,
        ) +
        orbitMoon(x, y, 1.14) +
        (s.complete ? burst(sx, sy, s.p, cream, 12, 189) : "")
      );
    },
  },
);
