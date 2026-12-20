import {
  at,
  group,
  line,
  stroke,
  soft,
  dot,
  oval,
  rect,
  many,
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
  star,
  leafShape,
  palette,
} from "./art.js";
import { toy, clamp, near, tap, crossed, mix, sec, choose } from "./play.js";

const kernel = (x, y, popped, k = 1, a = 0) =>
  at(
    x,
    y,
    k,
    popped
      ? line(
          "M-22 0C-43-15-20-34-9-21C1-44 30-28 20-11C46-6 28 24 12 17C0 35-21 24-18 13Q-37 12-22 0Z",
          cream,
          "#bd724b",
          3,
        ) + line("M-13-4Q-6-17-1-5Q13-16 14-3Q16 17-7 13Z", "#ffcf72", "none")
      : line("M-16 7Q-21-17 3-15Q24-15 11 8L3 18Z", "#ffbf49", "#aa6056", 3) +
          stroke("M-8-5l5-3", cream, 5),
    a,
  );
const pot = (inside) =>
  rect(127, -25, 129, 54, 20, "#ffb056", ink, 6) +
  stroke("M166-10h60", "#ffe7a0", 7) +
  line("M-173-12Q-176 107-92 112H92Q170 109 173-12Z", "#ef7879", ink, 7) +
  oval(0, -16, 172, 68, "#634f6c", ink) +
  oval(0, -9, 161, 54, "#886177") +
  inside +
  stroke("M-170-14C-155 71 158 71 170-14", "#ffb68d", 12) +
  stroke("M-170-14C-155 71 158 71 170-14", ink, 4) +
  smile(0, 80, 1.19);

export const corn = toy(
  "corn",
  "爆米花锅",
  "gold",
  at(
    -10,
    3,
    0.34,
    pot(
      kernel(-91, -67, true, 1.3) +
        kernel(43, -101, true, 1.35) +
        kernel(-28, -16, true),
    ),
    -9,
  ),
  {
    backdrop: cafe,
    duration: 680,
    init: (n) => ({ energy: 0, popped: 0, x: 600, angle: 0, seed: n * 7 }),
    hint: (s) =>
      s.complete
        ? [s.x, 311, 0, 0, true]
        : [s.x + 85, 307, s.x > 565 ? -198 : 198, 0],
    hit: (s, x, y) => near(x, y, s.x + 23, 311, 262, 150),
    begin(s, g) {
      g.origin = s.x;
      s.batch = s.popped;
      s.held = true;
    },
    move(s, g) {
      const x = clamp(g.base.x + g.dx, 435, 722);
      if (Math.abs(x - g.origin) < 8 || s.complete) return;
      const delta = x - g.origin;
      g.origin = s.x = x;
      s.energy += Math.abs(delta);
      s.angle = clamp(delta * 0.55, -14, 14);
      const n = Math.min(12, Math.floor(s.energy / 47));
      if (n > s.popped) g.sound?.("pop");
      else g.sound?.("roll");
      s.popped = n;
    },
    release(s, g) {
      if (g.base.complete) {
        if (!tap(g)) return false;
        Object.assign(s, corn.init(s.round + 1), {
          complete: false,
          result: "refill",
        });
        return true;
      }
      if (tap(g)) {
        s.energy = g.base.energy + 74;
        s.popped = Math.min(12, Math.floor(s.energy / 47));
        s.angle = 9;
      }
      if (s.energy === g.base.energy) return false;
      delete s.held;
      s.complete = s.popped >= 12;
      s.cue = +s.complete;
      s.result = s.complete ? "popcorn" : "shake";
      s.tilt = s.angle;
      s.sound = s.popped > s.batch ? "pop" : "roll";
      return true;
    },
    animate(s, p) {
      s.angle = (s.tilt || 0) * (1 - p) ** 3 * Math.cos(p * 9);
    },
    paint(s, r) {
      const pop = many(12, (i) => {
        const x = -108 + 43 * (i % 6),
          row = Math.floor(i / 6);
        const open = i < s.popped,
          fresh = open && i >= s.batch;
        const t = s.held ? 0.52 : clamp(s.p * 1.2 - (i % 3) * 0.1, 0, 1);
        const lift = fresh
          ? Math.sin(t * Math.PI) * (78 + ((57 * i + s.seed * 8) % 107))
          : 0;
        return kernel(
          x + s.angle * 1.3 + (row ? 12 : 0),
          -31 + row * 39 - lift,
          open,
          open ? 1.03 : 0.97,
          i * 61 + s.angle * 4 + lift,
        );
      });
      return (
        shadow(s.x, 453, 203) +
        r(171, 293, 0.99, 5, 6, s.complete || s.held) +
        (s.complete ? heart(262, 159, 0.79) : "") +
        at(s.x, 318, 1, pot(pop), s.angle) +
        (s.complete
          ? burst(s.x, 161, s.p)
          : arrow(s.x - 118, 471, 180, 0.68) + arrow(s.x + 118, 471, 0, 0.68))
      );
    },
  },
);

const filling = (i) => ["#ff976a", "#7dce78", "#f4c359"][i % 3];
const slice = (x, y, k, i, a = 0) =>
  at(
    x,
    y,
    k,
    rect(-59, -47, 117, 111, 41, "#387679", ink, 5) +
      oval(0, -9, 60, 57, "#39666b", ink) +
      oval(0, -9, 48, 45, cream) +
      many(9, (n) =>
        dot(Math.sin(n * 0.7) * 38, Math.cos(n * 0.7) * 35 - 9, 5, "#eadabc"),
      ) +
      rect(-25, -22, 28, 36, 8, filling(i)) +
      rect(3, -27, 19, 24, 7, filling(i + 1)) +
      dot(12, 7, 11, filling(i + 2)),
    a,
  );
const mat = (x) =>
  rect(305, 98, 637, 338, 26, "#ba7c60", ink) +
  many(19, (i) =>
    rect(316 + 32 * i, 109, 29, 315, 10, "#f4c87c", "#bd8259", 2),
  ) +
  stroke("M308 145h628M308 387h628", "#ffffce", 6) +
  soft("M364 169H880V367H364Z", "#4c7669") +
  rect(374, 172, 473, 184, 10, "#fff3c9");
const cuts = [484, 619, 754];
const cutGuide = (x, y) =>
  stroke(`M${x} ${y}v25m0 23v25m0 23v25m0 23v25`, "#fff4ab", 8);

export const roll = toy(
  "roll",
  "海苔饭卷",
  "mint",
  slice(-34, 2, 0.76, 1, -12) +
    slice(42, 12, 0.61, 0, 12) +
    leafShape(37, -36, 0.87, 20),
  {
    backdrop: mint,
    init: (n) => ({ edge: 365, cuts: [], flavor: n % 3 }),
    hint(s) {
      if (s.complete) return [620, 268, 0, 0, true];
      return s.edge < 854
        ? [s.edge, 265, 875 - s.edge, 0]
        : [cuts.find((x) => !s.cuts.includes(x)), 160, 0, 210];
    },
    hit: (s, x, y) =>
      s.edge < 854
        ? Math.abs(x - s.edge) < 100 && y > 95 && y < 422
        : x >= 296 && x <= 947 && y >= 90 && y < 445,
    begin(s, g) {
      g.cut = s.edge >= 854;
      if (g.cut) s.slash = [];
    },
    move(s, g) {
      if (!g.cut) {
        s.edge = clamp(g.base.edge + g.dx, 365, 854);
        if (Math.abs(g.dx) > 5) g.sound?.("roll");
      } else if (!s.complete) {
        s.slash.push([g.x, g.y]);
        if (s.slash.length > 23) s.slash.shift();
        if (Math.abs(g.dy) > 47 && Math.abs(g.dy) > Math.abs(g.dx) * 0.55) {
          for (const x of cuts) {
            if (!s.cuts.includes(x) && crossed(g, x, 269, 67)) {
              s.cuts.push(x);
              g.sound?.("cut");
            }
          }
        }
      }
    },
    release(s, g) {
      delete s.slash;
      if (g.base.complete) {
        if (!tap(g)) return false;
        Object.assign(s, roll.init(s.round + 1), {
          complete: false,
          result: "new-roll",
        });
        return true;
      }
      if (!g.cut) {
        if (tap(g)) s.edge = Math.min(854, g.base.edge + 151);
        if (s.edge > 806) s.edge = 854;
        if (Math.abs(s.edge - g.base.edge) < 7) return false;
        s.cue = s.edge === 854 ? 1 : 0;
        s.result = "roll";
        s.sound = "roll";
      } else {
        if (tap(g)) {
          const x = cuts.find(
            (c) => near(g.x, g.y, c, 67, 107) && !s.cuts.includes(c),
          );
          if (x) s.cuts.push(x);
        }
        if (s.cuts.length === g.base.cuts.length) return false;
        s.complete = s.cuts.length === 3;
        s.cue = s.complete ? 2 : 1;
        s.result = s.complete ? "slices" : "cut";
        s.sound = "cut";
      }
      return true;
    },
    paint(s, r) {
      const x = s.edge;
      const board =
        rect(297, 95, 651, 350, 40, "#e2a270", "#9d6659", 7) +
        rect(321, 118, 601, 304, 28, "#fbd395", "#fff1b6", 4) +
        shadow(618, 328, 270, 32);
      const food = s.complete
        ? many(4, (i) =>
            slice(
              407 + i * 141,
              264 + Math.cos(i * 3) * 13,
              1.03,
              s.flavor,
              8 * i - 13,
            ),
          )
        : rect(351, 202, 537, 141, 63, "#336069", ink, 6) +
          stroke("M395 234H824", "#649276", 17) +
          slice(861, 266, 1.06, s.flavor) +
          cuts
            .map((c) =>
              s.cuts.includes(c)
                ? stroke(`M${c} 202V343`, "#ffebb0", 13)
                : cutGuide(c, 183),
            )
            .join("") +
          (s.cuts.length < 3
            ? arrow(
                cuts.find((c) => !s.cuts.includes(c)),
                139,
                90,
                0.83,
              )
            : "");
      return (
        r(146, 272, 0.94, 6, 6, s.complete) +
        (x < 854
          ? mat() +
            many(3, (i) =>
              rect(419 + 49 * i, 178, 40, 176, 15, filling(s.flavor + i)),
            ) +
            rect(342, 120, x - 323, 292, 15, "#c99356") +
            rect(x - 44, 104, 99, 328, 39, "#82b884", ink, 5) +
            stroke(`M${x - 17} 137v255`, "#bbda8c", 9) +
            arrow(x + 8, 266, 0, 1.19)
          : board + food) +
        (s.slash?.length > 1
          ? stroke("M" + s.slash.map((pt) => pt.join(" ")).join("L"), cream, 10)
          : "")
      );
    },
  },
);

function citrus(x, y, k, i, flat = 1) {
  const c = ["#ff9a5a", "#8ccc68", "#f9788f"][i];
  return group(
    x,
    y,
    dot(0, 0, 68, c, "#925975") +
      dot(0, 0, 59, cream) +
      many(8, (n) =>
        group(
          0,
          0,
          line("M-15-48Q0-56 15-48L1-6Z", c, "none") +
            oval(3, -30, 2.5, 6, cream),
          `rotate(${n * 45})`,
        ),
      ) +
      dot(0, 0, 7, "#ffefba") +
      leafShape(43, -57, 0.74, -15),
    `scale(${k} ${k * flat})`,
  );
}
function glass(x, y, k, parts, sip = 0) {
  const total = parts.reduce((a, b) => a + b, 0);
  const color = ["#ffa445", "#94d367", "#f56193"].map((_, i) =>
    [
      [255, 164, 69],
      [148, 211, 103],
      [245, 97, 147],
    ].reduce((a, c, j) => a + Math.round((parts[j] * c[i]) / (total || 1)), 0),
  );
  const surface = 168 - 233 * total;
  return at(
    x,
    y,
    k,
    shadow(0, 198, 143, 20) +
      line(
        "M-120-83H120L99 167Q100 194 69 194H-69Q-100 194-99 167Z",
        "#ebffffff",
        "#577c99",
        7,
      ) +
      stroke("M63 150L85-144Q87-167 112-169L204-174", "#da597d", 20) +
      stroke("M85-80l-9 9M91-129l-9 9M129-174l-5 9M174-177l-5 9", cream, 7) +
      (total > 0.01
        ? line(
            `M${-88 - total * 19} ${surface}h${176 + total * 38}L89 160Q89 181 68 181H-68Q-89 181-89 160Z`,
            `rgb(${color.join(",")})`,
            "none",
          ) +
          oval(0, surface, 89 + total * 18, 11, "#fff8cc9e") +
          many(Math.floor(total * 15), (i) =>
            dot(
              ((i * 37) % 155) - 77,
              164 - ((i * 53 + sip * 38) % 207) * total,
              5 + (i % 4),
              "#fff6eb94",
            ),
          )
        : "") +
      rect(-131, -94, 262, 23, 11, "#f5ffffad", "#5685a0", 5) +
      stroke("M-89-43L-82 76", "#ffffffbe", 9) +
      smile(0, 82, 1.7, total > 0.84) +
      (sip
        ? many(3, (i) => dot(201 - ((i * 42 + sip * 75) % 78), -170, 5, cream))
        : ""),
  );
}
const fruitSpots = [
  [202, 134],
  [381, 134],
  [560, 134],
];
function squeeze(s, g, v) {
  if (g.type < 0) {
    const f = Math.max(0, 1 - v / (s.volume || 1));
    s.parts = s.parts.map((a) => a * f);
    s.volume = Math.max(0, s.volume - v);
    s.sip += v;
  } else {
    const d = Math.min(v, 1 - s.volume);
    s.volume += d;
    s.parts[g.type] += d;
    s.squeeze += d;
  }
  g.sound?.("water");
}
export const soda = toy(
  "soda",
  "果汁泡泡",
  "mint",
  at(17, -3, 0.31, glass(0, 0, 1, [0.36, 0.15, 0.29])) +
    citrus(-39, 19, 0.46, 0),
  {
    backdrop: mint,
    init: (n) => ({
      volume: 0,
      parts: [0, 0, 0],
      order: [n % 3, (n + 1) % 3, (n + 2) % 3],
      squeeze: 0,
      sip: 0,
    }),
    hint(s) {
      const i = s.order.indexOf((s.round + 1) % 3);
      return s.volume > 0.6
        ? [826, 119, 0, 0, true]
        : [...fruitSpots[s.volume ? i : 0], 0, 0, true];
    },
    hit: (s, x, y) =>
      (s.volume < 1 && choose(x, y, fruitSpots, 85, 85) >= 0) ||
      (s.volume > 0 &&
        (near(x, y, 801, 130, 87, 76) || near(x, y, 584, 333, 142, 124))),
    begin(s, g) {
      const i = choose(g.x, g.y, fruitSpots, 85, 85);
      g.type = i < 0 ? -1 : s.order[i];
      s.fruit = i;
      s.squeeze = s.sip = 0;
      s.flow = true;
    },
    hold(s, g, t) {
      if (g.type < 0 ? s.volume <= 0 : s.volume >= 1) return false;
      squeeze(s, g, sec(g, t) * 0.53);
      return true;
    },
    release(s, g) {
      if (Math.abs(s.volume - g.base.volume) < 0.15 && tap(g))
        squeeze(s, g, 0.19);
      if (s.volume === g.base.volume) return false;
      s.complete = s.volume >= 0.58 || g.type < 0;
      s.cue = s.volume === 0 ? 0 : s.volume >= 0.998 ? 2 : 1;
      s.result = g.type < 0 ? "sip" : "squeeze";
      s.sound = g.type < 0 ? "bunny-content" : "water";
      s.flow = false;
      return true;
    },
    paint(s, r) {
      const v = s.flow ? 1 : 1 - s.p;
      const flat = 1 - v * 0.33;
      return (
        r(161, 355, 0.92, 6, 5, s.sip > 0 && v > 0) +
        (s.volume > 0 ? dot(795, 129, 49, "#ffffae79", "#fff6ae") : "") +
        glass(594, 303, 1, s.parts, s.flow ? s.sip : 0) +
        fruitSpots
          .map(([x, y], i) => {
            const type = s.order[i];
            return (
              (i === s.fruit && v > 0 && s.squeeze > 0
                ? stroke(
                    `M${x} ${y + 42}Q${(x + 569) / 2} ${y + 45} 566 ${455 - s.volume * 210}`,
                    ["#ff9a44", "#8ac750", "#fc6c89"][type],
                    9 * v,
                  ) +
                  many(4, (n) =>
                    dot(
                      556 + n * 12,
                      219 + Math.sin(n * 132 + s.squeeze * 30) * 12,
                      5 * v,
                      cream,
                    ),
                  )
                : "") + citrus(x, y, 1, type, i === s.fruit ? flat : 1)
            );
          })
          .join("") +
        (v > 0 && s.sip > 0 ? heart(236, 180, 0.74 * v) : "")
      );
    },
  },
);

const chopsticks = (x, y, k = 1) =>
  at(
    x,
    y,
    k,
    stroke("M-10 4L173-59M-5 20L181-25", "#854961", 13) +
      stroke("M-10 3L171-61M-5 18L180-27", "#f0a363", 7) +
      stroke("M131-46l3 6m7-9l3 6m-4 22v6m11-9v6", cream, 6),
  );
const bowl =
  line("M-171 0Q-142 126-69 133H69Q142 126 171 0Z", "#6cace0", ink, 6) +
  oval(0, 0, 171, 57, cream, ink, 6) +
  oval(0, 6, 152, 43, "#cf724c") +
  many(6, (i) =>
    group(
      -109 + i * 37,
      i % 2 ? 1 : -13,
      stroke("M-11 10q28-44 40 3t41-2", "#ffdd7d", 11),
      "scale(.63)",
    ),
  ) +
  many(4, (i) => leafShape(62 + i * 18, 18 - i * 8, 0.48, 33 + i * 92)) +
  stroke("M-128 74Q0 132 128 74", cream, 8) +
  many(7, (i) => dot(-84 + i * 28, 85 - Math.abs(3 - i) * 3.9, 5, "#fff1ab"));
export const noodle = toy(
  "noodle",
  "长长拉面",
  "peach",
  at(-4, 11, 0.39, bowl) +
    stroke("M-15 9q12-21 0-40m18 43q12-25 0-45m17 43v-42", "#ffda75", 7) +
    chopsticks(-10, -28, 0.43),
  {
    backdrop: cafe,
    duration: 720,
    init: (n) => ({
      x: 649 + (n % 3) * 32,
      y: 322,
      hue: ["#ffe274", "#b7e877", "#ffb786"][n % 3],
    }),
    hint: (s) =>
      s.cue ? [s.x, s.y, 172 - s.x, 265 - s.y] : [s.x + 24, s.y, 0, -178],
    hit: (s, x, y) =>
      near(x, y, s.x + 53, s.y - 20, 147, 92) ||
      (near(x, y, 170, 263, 121, 135) && s.cue === 1),
    begin(s, g) {
      s.drag = true;
      s.eaten = false;
      g.feed = near(g.x, g.y, 166, 265, 120);
    },
    move(s, g) {
      if (g.distance < 4 || g.feed) return;
      s.x = clamp(g.base.x + g.dx, 132, 796);
      s.y = clamp(g.base.y + g.dy, 99, 342);
      if (s.y < 270) s.lifted = true;
      g.sound?.("slide");
    },
    release(s, g) {
      s.drag = false;
      if (tap(g)) {
        if (g.feed || s.lifted) {
          s.x = 183;
          s.y = 265;
        } else {
          s.y = 149;
          s.lifted = true;
        }
      }
      if (!s.lifted) return false;
      s.eaten = near(s.x, s.y, 195, 265, 133, 136);
      s.complete = s.eaten;
      if (s.eaten) {
        s.x = 663;
        s.y = 322;
        s.lifted = false;
        s.sound = "bunny-munch";
        s.result = "slurp";
      } else {
        s.result = "stretch";
        s.sound = "pickup";
      }
      s.cue = +s.lifted;
      return true;
    },
    paint(s, r) {
      const q = s.eaten ? 1 - s.p : 0;
      const x = mix(s.x, 178, q),
        y = mix(s.y, 267, q);
      const mx = s.eaten ? 179 : x,
        my = s.eaten ? 267 : y;
      return (
        r(170, 244, 1.14, 3 + q * 4, 5, q > 0) +
        (s.lifted || q ? oval(168, 266, 12, 11, "#b25378", ink, 2) : "") +
        shadow(658, 486, 150, 16) +
        group(658, 347, bowl) +
        many(6, (i) => {
          const t = s.eaten ? s.p : 0;
          const ex = mix(599 + i * 18, mx, t),
            ey = mix(350, my, t);
          const midX = (ex + mx) / 2,
            midY = Math.min(452, (ey + my) / 2 + Math.abs(ex - mx) * 0.24);
          return stroke(
            `M${mx + i * 6 * (1 - t)} ${my + 8} Q${midX + i * 10} ${midY} ${ex} ${ey}`,
            s.hue,
            8 * (1 - t),
          );
        }) +
        chopsticks(x, y) +
        (q ? heart(263, 157, 0.83) : "") +
        (s.drag && s.lifted ? ring(172, 263, 53, "#fff7b6", 6) : "")
      );
    },
  },
);
