import {
  at,
  line,
  stroke,
  soft,
  dot,
  oval,
  rect,
  group,
  many,
  turn,
  palette,
  ink,
  cream,
  smile,
  glint,
  shadow,
  ring,
  burst,
  arrow,
  heart,
  cafe,
  mint,
} from "./art.js";
import { toy, clamp, near, tap, choose, mix, angleStep, sec } from "./play.js";

const flavors = ["#fa8eaa", "#92dcc8", "#ffce70", "#bc9dec", "#ae7667"];
const wafer =
  line("M-65 0L-12 161Q0 179 12 161L65 0Z", "#efa55e", "#a46251", 6) +
  stroke(
    "M-47 35L21 120M-32 6L35 87M12 7L48 53M48 34L-21 118M30 9L-35 88M-10 6L-48 53",
    "#ffdb8a",
    7,
  ) +
  rect(-74, -9, 148, 34, 14, "#ffca75", "#a46251", 5) +
  stroke("M-53 0H30", "#fff0ae", 6);
const scoop = (i, k = 1) =>
  at(
    0,
    0,
    k,
    line(
      "M-58 14Q-61-51 0-53Q56-53 59 13Q83 43 46 45Q30 58 8 43Q-12 60-30 43Q-81 54-58 14",
      flavors[i],
      ink,
      5,
    ) +
      soft(
        "M-57 6Q-37 39-8 19Q22 38 56 4Q75 38 49 41Q35 51 7 38Q-9 56-30 38Q-68 46-57 6",
        "#873b6a24",
      ) +
      stroke("M-39-24Q-22-43 3-41", "#ffffffa8", 8) +
      many(5, (n) =>
        group(
          -32 + n * 15,
          (n % 3) * 11 - 14,
          stroke("M-2 5L5 0", palette[(n + 1 + i) % 6], 6),
          "rotate(" + 72 * n + ")",
        ),
      ),
  );
const flavorsAt = [
  [348, 408],
  [502, 408],
  [656, 408],
];
const top = (s) => [819, 297 - s.stack.length * 74];
const coneSpot = (s, x, y) => {
  const [cx, cy] = top(s);
  return near(x, y, cx, cy, 113, 100) || near(x, y, cx, cy + 43, 98, 117);
};

export const cone = toy(
  "cone",
  "彩球甜筒",
  "peach",
  at(-1, -3, 0.35, wafer + group(0, -21, scoop(0)) + group(0, -97, scoop(1))) +
    heart(53, -7, 0.51) +
    glint(-43, -29, 0.89),
  {
    backdrop: cafe,
    init: (n) => ({ stack: [], flavors: [n % 5, (n + 1) % 5, (n + 2) % 5] }),
    hint(s) {
      if (s.stack.length) return [165, 323, 0, 0];
      const [x, y] = flavorsAt[(s.round + s.stack.length) % 3],
        [cx, cy] = top(s);
      return [x, y, cx - x, cy - y + 32];
    },
    hit: (s, x, y) =>
      (s.stack.length > 0 && near(x, y, 158, 242, 146, 183)) ||
      (s.stack.length < 3 && choose(x, y, flavorsAt, 80, 87) >= 0),
    begin(s, g) {
      g.index = choose(g.x, g.y, flavorsAt, 80, 87);
      if (g.index < 0) {
        s.eager = true;
        return;
      }
      s.drag = [...flavorsAt[g.index], s.flavors[g.index]];
      g.sound?.("pickup");
    },
    move(s, g) {
      if (!s.drag) return;
      const x = clamp(g.x, 73, 926),
        y = clamp(g.y - 38, 58, 468);
      s.snap = coneSpot(s, x, y);
      s.drag = [x, y, s.flavors[g.index]];
    },
    release(s, g) {
      if (s.eager) {
        if (!near(g.x, g.y, 158, 242, 166, 196)) return false;
        delete s.eager;
        s.bite = s.stack.pop();
        s.sound = "bunny-munch";
        s.result = "taste";
      } else {
        if (!s.snap && !tap(g)) return false;
        s.bite = null;
        s.stack.push(s.drag[2]);
        s.sound = "place";
        s.result = "scoop";
      }
      delete s.snap;
      delete s.drag;
      s.cue = !s.stack.length ? 0 : s.stack.length === 3 ? 2 : 1;
      s.complete = s.stack.length >= 2 || s.bite != null;
      return true;
    },
    paint(s, r) {
      const p = s.p,
        [cx, cy] = top(s);
      const nibble = s.bite != null && p < 1 && !s.drag;
      return (
        shadow(152, 387, 105) +
        (s.stack.length ? dot(151, 267, 127, "#fff7b760", "#fff7b6") : "") +
        r(
          151,
          247 - (nibble ? 14 * Math.sin(p * Math.PI) : 0),
          1.02,
          s.stack.length ? 8 : 0,
          5,
          nibble,
        ) +
        (s.stack.length || nibble
          ? oval(
              149,
              267,
              s.eager ? 14 : 10,
              s.eager ? 16 : 11,
              "#b45e77",
              "#824763",
              3,
            ) + heart(253, 116, 0.72)
          : "") +
        shadow(cx, 493, 62, 9) +
        group(cx, 322, wafer) +
        s.stack
          .map((v, i) =>
            at(
              cx,
              297 - 74 * i,
              1 +
                (i === s.stack.length - 1 && s.bite == null
                  ? 0.09 * Math.sin(p * Math.PI)
                  : 0),
              scoop(v),
            ),
          )
          .join("") +
        (s.stack.length < 3
          ? ring(cx, cy, 67, s.snap ? "#fffe9a" : "#fffcea", s.snap ? 10 : 5)
          : glint(903, 100, 1.4)) +
        many(3, (i) =>
          group(
            ...flavorsAt[i],
            shadow(0, 70, 64, 11) +
              line(
                "M-69 0H69Q56 75 0 70Q-56 75-69 0",
                ["#e27585", "#5aadc1", "#eb9663"][i],
                ink,
              ) +
              group(0, -21, scoop(s.flavors[i], 0.86)) +
              rect(-71, 9, 142, 20, 10, cream, ink) +
              smile(0, 46, 0.7),
          ),
        ) +
        (s.drag ? at(s.drag[0], s.drag[1], 1.1, scoop(s.drag[2]), -8) : "") +
        (nibble
          ? at(
              mix(cx, 150, p),
              mix(cy, 268, p) - 85 * Math.sin(p * Math.PI),
              1 - p,
              scoop(s.bite),
            )
          : burst(cx, cy + 74, p, "#fff695", 7, 105))
      );
    },
  },
);

const fairyCloud = (x, y, k, c, angle = 0) =>
  at(
    x,
    y,
    k,
    line(
      "M-77 4C-115-38-50-112-18-78C-1-119 78-85 71-49C114-37 108 32 73 37C66 97 24 104 0 82C-23 103-93 78-77 40Q-111 15-77 4",
      c,
      ink,
      6,
    ) +
      stroke(
        "M-66-34Q-56-72-18-56M-70 2Q-11 37 68-20M-53 46Q3 73 69 19",
        "#fff6f39b",
        12,
      ) +
      smile(4, 16, 1.2) +
      glint(34, -41, 1.3) +
      glint(-48, 4, 0.7),
    angle,
  );
const stick = (x, y, angle = 0) =>
  group(
    x,
    y,
    stroke("M0 0V167", ink, 21) +
      stroke("M0 0V167", cream, 12) +
      stroke("M0 63v9m0 29v9m0 29v9", "#f89494", 12),
    `rotate(${angle})`,
  );
function wind(s, g, d) {
  s.wound = Math.min(2 * Math.PI, s.wound + Math.abs(d));
  s.theta += d;
  g.sound?.("slide");
}
export const floss = toy(
  "floss",
  "云朵棉花糖",
  "iris",
  at(0, -16, 0.43, stick(0, 0, 14) + fairyCloud(0, 0, 1.1, "#f7a1d7", 14)),
  {
    backdrop: mint,
    duration: 550,
    init: (n) => ({
      wound: 0,
      theta: 0,
      c: ["#ffa2cf", "#adadfc", "#99e8f4"][n % 3],
      x: 787,
      y: 249,
    }),
    hint: (s) =>
      s.complete
        ? [606, 169, 0, 0]
        : s.cue
          ? [s.x, s.y, 600 - s.x, 111 - s.y]
          : [s.x, s.y, 0, 0, false, "circle", 178, 91, s.theta],
    hit: (s, x, y) =>
      s.complete
        ? near(x, y, 606, 183, 154, 155)
        : near(x, y, 610, 258, 334, 222) || near(x, y, s.x, s.y + 59, 121, 166),
    begin(s, g) {
      if (s.complete) return;
      if (s.cue === 0) {
        g.angle = Math.atan2((g.y - 247) * 1.95, g.x - 609);
        s.theta = g.angle;
      }
      s.holding = true;
    },
    move(s, g) {
      if (s.complete) return;
      if (s.cue === 1) {
        s.x = clamp(g.base.x + g.dx, 365, 858);
        s.y = clamp(g.base.y + g.dy, 110, 332);
      } else {
        const projected = { ...g, y: 247 + 1.95 * (g.y - 247) };
        const d = angleStep(projected, 609, 247, 52);
        g.angle = projected.angle;
        wind(s, g, d);
        s.x = 609 + 178 * Math.cos(s.theta);
        s.y = 247 + 91 * Math.sin(s.theta);
      }
    },
    release(s, g) {
      delete s.holding;
      if (s.complete) {
        if (!tap(g)) return false;
        Object.assign(s, floss.init(s.round + 1), {
          complete: false,
          result: "refill",
        });
        return true;
      }
      if (s.cue === 1) {
        if (!tap(g) && g.dy > -42 && s.y > 153) return false;
        s.complete = true;
        s.cue = 2;
        s.result = "cloud";
        s.x = 606;
        s.y = 171;
      } else {
        if (tap(g)) wind(s, g, Math.PI / 2);
        if (s.wound - g.base.wound < 0.06) return false;
        s.x = 609 + 178 * Math.cos(s.theta);
        s.y = 247 + 91 * Math.sin(s.theta);
        if (s.wound >= Math.PI * 1.8) {
          s.cue = 1;
          s.wound = 2 * Math.PI;
          s.x = 640;
          s.y = 239;
        }
        s.result = "spin";
        s.sound = "rub";
      }
      return true;
    },
    paint(s, r) {
      const k = 0.28 + s.wound * 0.112;
      return (
        r(173, 286, 1.05, -4, 5, s.complete) +
        shadow(607, 479, 215) +
        rect(453, 295, 316, 177, 49, "#f19db0", ink, 7) +
        rect(491, 415, 241, 33, 15, "#fccf85", ink) +
        line("M321 246Q352 409 614 403Q872 396 897 246Z", "#92b6d1", ink, 7) +
        oval(609, 254, 288, 121, "#fff8db", ink, 7) +
        oval(609, 253, 258, 97, "#d490ae", "#ae7396", 5) +
        oval(609, 254, 192, 69, "none", "#ffdbed", 5) +
        many(16, (i) =>
          dot(
            609 + 205 * Math.cos(i * 0.4 + s.theta),
            253 + 77 * Math.sin(i * 0.4 + s.theta),
            4 + (i % 3),
            cream,
          ),
        ) +
        oval(609, 254, 55, 24, "#e5d3ee", ink, 4) +
        (s.cue === 0
          ? stroke(
              `M609 248Q${s.x - 73} ${s.y + 99} ${s.x} ${s.y}`,
              "#fff2ed",
              6,
            )
          : "") +
        stick(s.x, s.y, 0) +
        fairyCloud(s.x, s.y, k, s.c, Math.sin(s.theta) * 13) +
        (s.cue === 1 || (!s.complete && s.wound >= 1.8 * Math.PI)
          ? arrow(608, 104, -90, 1.1)
          : burst(s.x, s.y, s.p, cream, 8, 137))
      );
    },
  },
);

const jelly = (x, y, k, c, a = 0, wobble = 0) =>
  group(
    x,
    y,
    line(
      "M-93 0Q-112-7-95-42L-66-136Q-63-154 0-153Q63-154 66-136L95-42Q112-7 93 0Q0 43-93 0Z",
      c,
      ink,
      6,
    ) +
      stroke("M-57-75l10-43", "#fffae396", 13) +
      line(
        "M-65-130C-68-176 61-175 66-130Q67-112 47-114Q45-70 28-97Q26-120 5-110Q-23-100-30-118Q-66-109-65-130Z",
        "#bf654d",
        ink,
        4,
      ) +
      smile(0, -55, 1.34),
    `rotate(${a}) scale(${k * (1 + wobble)} ${k * (1 - wobble)})`,
  );
const cherry = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    stroke("M0-8Q-8-48 22-58", "#54805d", 6) +
      dot(0, -5, 21, "#ff6677", "#a94a62") +
      oval(-7, -12, 6, 4, cream),
  );
export const pudding = toy(
  "pudding",
  "弹弹布丁",
  "rose",
  at(
    1,
    39,
    0.43,
    jelly(0, 0, 1, "#ffd473", 8) +
      cherry(16, -165, 0.9) +
      oval(0, 19, 152, 15, "#ffffffb0"),
    -8,
  ),
  {
    backdrop: cafe,
    init: (n) => ({
      x: 606,
      v: 0,
      angle: 0,
      topped: false,
      fruit: n % 2 ? 384 : 830,
      hue: ["#ffcf64", "#f7a2b5", "#91d8bf"][n % 3],
    }),
    hint: (s) => (s.complete ? [s.x, 257, 0, 0] : [s.fruit, 361, 0, 33, true]),
    hit: (s, x, y) => x >= 251 && x <= 965 && y >= 147 && y < 480,
    begin(s, g) {
      g.reset = s.topped && near(g.x, g.y, s.x, 262, 107, 107);
      s.held = true;
    },
    move(s, g) {
      if (!g.reset) s.angle = clamp((g.x - 606) * 0.042, -11, 11);
    },
    hold(s, g, t) {
      if (g.reset) return false;
      const dt = sec(g, t);
      s.v = clamp((s.v + dt * s.angle * 181) * Math.exp(-dt * 2.6), -475, 475);
      s.x += s.v * dt;
      if (s.x < 384 || s.x > 830) {
        s.x = clamp(s.x, 384, 830);
        s.v *= -0.46;
        if (Math.abs(s.v) > 69) g.sound?.("press");
      }
      if (!s.topped && Math.abs(s.x - s.fruit) < 83) {
        s.topped = true;
        g.sound?.("pop");
      }
      return true;
    },
    release(s, g) {
      delete s.held;
      if (g.reset && tap(g)) {
        Object.assign(s, pudding.init(s.round + 1), {
          complete: false,
          result: "new-jelly",
        });
        return true;
      }
      if (tap(g) && Math.abs(g.base.x - s.x) < 44) {
        s.x = clamp(s.x + Math.sign(s.angle) * 89, 384, 830);
        if (Math.abs(s.x - s.fruit) < 83) s.topped = true;
      }
      if (Math.abs(s.x - g.base.x) < 3 && !s.topped) return false;
      s.tilt = s.angle;
      s.cue = +(s.complete = s.topped);
      s.sound = s.topped ? "bunny-ear" : "press";
      s.result = s.topped ? "cherry" : "wobble";
      return true;
    },
    animate(s, p) {
      s.angle = (s.tilt ?? 0) * (1 - p) ** 2;
      s.v *= 1 - p;
    },
    paint(s, r) {
      const jiggle = s.held
        ? s.v / 7600
        : Math.sin(s.p * 19) * (1 - s.p) * 0.13;
      return (
        r(145, 298, 0.92, -6, 6, s.topped) +
        shadow(610, 467, 316, 16) +
        line("M548 448L606 367 664 448Z", "#d67e67", ink, 6) +
        group(
          606,
          364,
          rect(-334, -11, 668, 43, 21, "#87c9e2", ink, 6) +
            stroke("M-307 0H307", cream, 8) +
            jelly(s.x - 606, -34, 1, s.hue, -s.v * 0.014, jiggle) +
            (s.topped
              ? cherry(s.x - 606, -207 + 141 * jiggle)
              : cherry(s.fruit - 606, -41)) +
            arrow(-286, -81, 90, 0.72) +
            arrow(286, -81, 90, 0.72),
          `rotate(${s.angle})`,
        )
      );
    },
  },
);

// Keep the crescent of the fruit anchored at the plate. Each bite changes the
// top edge only, so the bite marks don't shrink along with the whole fruit.
const flesh = [
  "M-51 1C15-115-22-190-70-242Q-102-282-48-290C59-296 151-117 51 1Z",
  "M-51 1Q6-110-27-200Q-2-170 18-202Q43-176 64-206C99-159 111-73 51 1Z",
  "M-51 1Q-26-50-21-106Q-1-80 15-109Q40-83 60-108Q69-96 86-101Q75-26 51 1Z",
];
const banana = (s) => {
  const tabs = [-1, 1, 0]
    .map((side) => {
      const i = side + 1,
        p = s.skin[i],
        d = side || 0.25;
      const a = side * 43 + d * 149 * p - 18 * (1 - p),
        b = -220 + p * 304;
      const ctr = a * 0.5 + d * 104 * p + 93 * (1 - p);
      return (
        line(
          `M${side * 32 - 21} 8 Q${ctr - 54} ${b - 41 * p} ${a - 18} ${b} Q${a} ${b - 48} ${a + 18} ${b} Q${ctr + 54} ${b - 41 * p} ${side * 32 + 21} 8Z`,
          p > 0.68 ? "#ffdf72" : side ? "#f5b946" : "#ffda58",
          "#ac6b4f",
          4,
        ) +
        stroke(`M${a - 6} ${b}l4 12`, "#fff3b3", 9) +
        (p === 0 ? dot(a, b - 16, 7, "#a86752") : "")
      );
    })
    .join("");
  return (
    (s.bites < 3
      ? line(flesh[s.bites], "#fff5c4", "#b97f50", 6) +
        stroke(
          ["M-16-58Q33-157-49-256", "M-16-58Q10-122-5-164", "M-16-46L-9-73"][
            s.bites
          ],
          "#f9db90",
          8,
        )
      : "") +
    (s.skin.every((v) => v === 0)
      ? line(
          "M-77-235Q-78-278-112-293L-89-315Q-76-309-51-289Q-9-292 37-224Q-37-194-77-235Z",
          "#ffd455",
          "#ac6b4f",
          5,
        ) + line("M-110-293L-88-314L-72-304L-96-282Z", "#9dbb5b", "#916445", 4)
      : "") +
    tabs +
    line(
      "M-56-15Q-24-34 0-11Q20-35 55-18Q49 39 0 80Q-62 56-56-15Z",
      "#ffce52",
      "#b47750",
      6,
    ) +
    smile(1, 21, 0.86)
  );
};
const freshPeel = (n) => ({
  skin: [0, 0, 0],
  bites: 0,
  base: 604 + ((n % 3) - 1) * 62,
});
export const peel = toy(
  "peel",
  "香蕉外套",
  "gold",
  at(0, 30, 0.31, banana({ skin: [1, 1, 1], bites: 0 }), 23) +
    glint(-46, -29, 1.1),
  {
    backdrop: mint,
    init: freshPeel,
    hint(s) {
      if (s.complete) return [s.base, 426, 0, 0];
      if (s.cue) return [s.base + 23, 222 + s.bites * 41, 0, 0];
      const i = s.skin.indexOf(0);
      return [s.base - 18 + (i - 1) * 43, 137, (i - 1) * 108, 214];
    },
    hit: (s, x, y) =>
      s.complete
        ? near(x, y, s.base, 428, 293, 77)
        : near(x, y, s.base, 239, 163, 191) ||
          (s.skin.every((v) => v === 0) && near(x, y, s.base - 71, 70, 78, 69)),
    begin(s, g) {
      if (s.cue) return;
      g.i = [0, 1, 2]
        .filter((i) => !s.skin[i])
        .sort(
          (i, j) =>
            Math.abs(s.base - 18 + 43 * (i - 1) - g.x) -
            Math.abs(s.base - 18 + 43 * (j - 1) - g.x),
        )[0];
      g.sound?.("pickup");
    },
    move(s, g) {
      if (s.cue) return;
      s.skin[g.i] = clamp((g.dy + 0.29 * Math.abs(g.dx)) / 181, 0, 1);
      if (g.distance > 10) g.sound?.("rub");
    },
    release(s, g) {
      if (s.cue) {
        if (!tap(g)) return false;
        if (s.complete) {
          Object.assign(s, peel.init(s.round + 1), {
            complete: false,
            result: "refill",
          });
          return true;
        }
        s.complete = ++s.bites === 3;
        s.cue = s.complete ? 2 : 1;
        s.sound = "bunny-munch";
        s.result = "bite";
      } else {
        if (!tap(g) && s.skin[g.i] < 0.37) return false;
        s.skin[g.i] = 1;
        s.cue = +s.skin.every(Boolean);
        s.sound = "rope";
        s.result = "peel";
      }
      return true;
    },
    paint(s, r) {
      const x = s.base;
      return (
        r(166, 282, 1.02, s.bites ? -4 : 6, 5, s.bites > 0) +
        shadow(x, 451, 245, 37) +
        oval(x, 424, 275, 60, "#fbf6e5", ink, 5) +
        oval(x, 421, 227, 37, "#B3DBDD", "#76a7b4", 4) +
        group(x, 349, banana(s)) +
        (s.result === "bite" && s.p < 1
          ? at(
              mix(x + 16, 166, s.p),
              mix(12 + 86 * s.bites, 316, s.p) - Math.sin(s.p * Math.PI) * 73,
              1 - s.p * 0.8,
              oval(0, 0, 46, 34, "#fff6c9", "#ca884c", 5) +
                many(3, (i) => turn(i * 120, oval(0, 10, 4, 7, "#f6c272"))),
              s.p * 120,
            )
          : "") +
        (!s.cue
          ? arrow(x + 129, 236, 90, 0.89)
          : s.complete
            ? heart(264, 173, 0.86)
            : burst(x, 187, s.p, cream, 7, 90))
      );
    },
  },
);
