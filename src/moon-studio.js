import {
  clamp,
  group,
  line,
  dot,
  oval,
  flower,
  sky,
  spark,
  cloud,
} from "./moon-art.js";
const paw = (x, y, k) =>
  group(
    x,
    y,
    oval(0, 8, 30, 21, "#b77aba") +
      [-1, 0, 1]
        .map((i) => oval(i * 24, Math.abs(i) * 11 - 27, 11, 14, "#b77aba"))
        .join(""),
    `scale(${k})`,
  );
function seal(x, y, k = 1) {
  return group(
    x,
    y,
    line("M-55 -18H55V2H-55Z", "#df7664") +
      line(
        "M-46 -18V-39H-23Q-12 -63 -31 -88Q-32 -112 0 -112Q32 -112 31 -88Q12 -63 23 -39H46V-18Z",
        "#d6975e",
      ) +
      flower(0, -85, 0.48),
    `scale(${k})`,
  );
}
const table =
  '<rect y="246" width="1000" height="274" rx="28" fill="#c48164"/><rect x="45" y="259" width="910" height="230" rx="26" fill="#fff4d6" stroke="#855a65" stroke-width="6"/>';
const imprint = (x, y, k, alt) =>
  alt
    ? group(
        x,
        y,
        line(
          "M0 33Q-76 -15 -30 -35Q-10 -43 0 -22Q14 -45 34 -33Q70 -10 0 33",
          "#f79572",
          "#a66b6e",
        ),
        `scale(${k})`,
      )
    : flower(x, y, k);
export const stamp = {
  backdrop: sky,
  name: "一对小印章",
  icon: group(-31, 52, seal(0, 0) + paw(79, -14, 0.8), "scale(.92)"),
  voice: "按住花印，松开，我也印一个！",
  init: (n) => ({ x: 248, y: 378, prints: [], alt: n % 2 }),
  hit: (s, x, y) =>
    (y >= 243 && y < 504 && x > 22 && x < 977) ||
    (Math.abs(x - s.x) < 96 && y > s.y - 199 && y < s.y + 34),
  hint: (s) => [s.x, s.y - 66, 0, 20, true],
  move(s, g) {
    const picked =
      Math.abs(g.startX - g.base.x) < 79 &&
      g.startY >= g.base.y - 199 &&
      g.startY <= g.base.y + 27;
    const px = picked ? g.base.x + g.dx : g.x;
    s.x = clamp(Math.min(px, 1000 - px), 122, 417);
    s.y = clamp(picked ? g.base.y + g.dy : g.y, 326, 416);
  },
  hold(s, g, t) {
    s.size = 0.48 + Math.min(1, (t - g.time) / 950);
    return s.size < 1.48;
  },
  goal: (s) => s.prints.length > 0,
  result: "pair",
  release(s) {
    // Replace re-inked spots instead of letting repeat taps build an unbounded stack.
    s.prints = s.prints.filter(([x, y]) => Math.hypot(x - s.x, y - s.y) > 32);
    s.prints.push([s.x, s.y, s.size || 0.48]);
    s.size = 0;
    return true;
  },
  animate(s, t) {
    s.pending = t < 174;
    s.pat = t < 400 ? Math.sin((Math.PI * t) / 400) : 0;
    return t < 400;
  },
  paint(s, r) {
    const { x, y, alt, size, prints } = s;
    return (
      r(
        1000 - x,
        162 + 18 * (s.pat || 0),
        0.95,
        (x - 405) / 39,
        -6,
        !!prints.length && !size,
        !!s.pat,
      ) +
      table +
      line("M500 285V467", "none", "#e3be94", 4) +
      prints
        .map(
          ([x, y, k], i) =>
            imprint(x, y, k, alt) +
            (s.pending && i === prints.length - 1 ? "" : paw(1000 - x, y, k)),
        )
        .join("") +
      (size
        ? imprint(x, y, size, alt) +
          oval(x, y, 52 * size, 52 * size, "none", "#cc795b", 3 + 4 * size)
        : prints.length && !s.pending
          ? spark(1000 - x - 79, y - 42) + spark(1000 - x + 78, y - 38)
          : "") +
      seal(x, y - (size ? 26 : 64), 0.93) +
      (s.pat
        ? line(
            `M${1000 - x - 46} 226Q${1000 - x - 56} 285 ${1000 - x} ${239 + (y - 250) * s.pat}`,
            "none",
            "#857b91",
            45,
          ) +
          line(
            `M${1000 - x - 46} 226Q${1000 - x - 56} 285 ${1000 - x} ${239 + (y - 250) * s.pat}`,
            "none",
            "#fff2d8",
            37,
          ) +
          group(
            1000 - x,
            239 + (y - 250) * s.pat,
            oval(0, 0, 39, 32, "#fff2d8", "#857b91") + paw(0, 2, 0.68),
          )
        : "")
    );
  },
};
function dough(points, color) {
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const curve = points
    .map((p, i) => "Q" + p + " " + mid(p, points[(i + 1) % points.length]))
    .join(" ");
  return line(
    "M" + mid(points.at(-1), points[0]) + curve + "Z",
    color,
    "#8e596f",
    8,
  );
}
const blob = (x, y, w, h) =>
  Array.from({ length: 20 }, (_, i) => [
    x + w * Math.cos((i * Math.PI) / 10),
    y + h * Math.sin((i * Math.PI) / 10),
  ]);
export const clay = {
  name: "月亮彩泥",
  icon:
    line(
      "M-77 17Q-88 -25 -54 -30Q-39 -34 -24 -23Q-11 -18 0 -39Q19 -64 48 -47Q60 -42 51 -22Q44 -9 69 2Q93 25 56 39Q-1 54 -46 43Q-71 40 -77 17Z",
      "#ef938d",
      "#8e596f",
      7,
    ) +
    oval(-35, -8, 16, 8, "#ffd6b8") +
    line("M14 -13Q11 7 32 11", "none", "#c4666c", 7),
  voice: "抓住彩泥，拉一拉，捏一捏。",
  init: (n) => ({
    points: blob(605, 258, n % 2 ? 129 : 190, n % 2 ? 164 : 135),
    color: n % 2 ? "#7ecbbb" : "#ef928c",
    look: 0,
  }),
  goal: (s) => s.shaped,
  result: "shape",
  hint: (s) => {
    const [x, y] = s.points[0];
    return [x - 17, y, x > 774 ? -125 : 114, 50];
  },
  hit: (s, x, y) =>
    Math.hypot((x - 605) / 180, (y - 258) / 147) <= 1 ||
    s.points.some((p) => Math.hypot(p[0] - x, p[1] - y) < 104),
  move(s, g) {
    if (g.grip === undefined) {
      const distances = s.points.map(([x, y]) =>
        Math.hypot(x - g.startX, y - g.startY),
      );
      g.grip = distances.indexOf(Math.min(...distances));
    }
    s.points = g.base.points.map(([x, y], i) => {
      const angle = Math.atan2(y - 258, x - 605),
        delta = ((i - g.grip) * Math.PI) / 10;
      const weight = Math.max(0, Math.cos(delta)) ** 3;
      const radius = clamp(
        Math.hypot(x - 605, y - 258) +
          weight * (g.dx * Math.cos(angle) + g.dy * Math.sin(angle)),
        76,
        Math.min(298, 205 / Math.abs(Math.sin(angle))),
      );
      return [605 + radius * Math.cos(angle), 258 + radius * Math.sin(angle)];
    });
    s.mark = s.points[g.grip];
    s.look = clamp(g.dy / 16, -8, 8);
  },
  release(s, g) {
    s.mark = null;
    s.shaped = s.points.some(
      ([x, y], i) =>
        Math.hypot(x - g.base.points[i][0], y - g.base.points[i][1]) > 9,
    );
    return s.shaped;
  },
  paint(s, r) {
    const p = s.points[12];
    return (
      '<rect width="1000" height="520" rx="35" fill="#f7d7a5"/><rect x="279" y="24" width="666" height="471" rx="70" fill="#feeace" stroke="#bb805a" stroke-width="9"/>' +
      r(148, 293, 1.06, s.look, 6, !s.mark && s.shaped) +
      dough(s.points, s.color) +
      oval((p[0] + 605) * 0.5, (p[1] + 258) * 0.5, 26, 13, "#fff2ce8a") +
      (s.mark
        ? oval(...s.mark, 35, 35, "#fff8d75c", "#fff3d4", 6)
        : s.shaped
          ? spark(370, 96) + spark(870, 396)
          : "")
    );
  },
};
const pot = (x, y) =>
  group(
    x,
    y,
    line("M-85 0L-60 94H60L85 0Z", "#db8162") +
      line("M-92 -19H92V14H-92Z", "#ffb16c") +
      flower(0, 54, 0.54, "#ffefb5"),
  );
const drop = (x, y) =>
  group(x, y, line("M0 -17Q-23 11 0 13Q23 11 0 -17", "#498eda", "#3c78a6", 3));
export const rain = {
  backdrop: sky,
  name: "月亮花",
  icon:
    group(0, 20, pot(0, 0) + flower(0, -44), "scale(.48)") +
    cloud(-16, -29, 0.49) +
    drop(52, -18),
  voice: "把雨云移到小芽上，停一停。",
  after: "花开啦！再给它下一场雨吧。",
  init: (n) => ({
    x: n % 2 ? 730 : 340,
    seed: n % 2 ? 411 : 731,
    growth: 0,
    fall: 0,
    color: n % 2 ? "#ffb45e" : "#ff818d",
  }),
  goal: (s) => s.growth >= 1,
  result: "flower",
  once: true,
  hint: (s) => [
    s.x,
    111,
    s.growth >= 1 ? (s.seed > 550 ? -170 : 170) : s.seed - s.x,
    0,
  ],
  hit: (s, x, y) => Math.abs(x - s.x) < 154 && y > 0 && y < 199,
  move(s, g) {
    s.x = clamp(g.base.x + g.dx, 150, 845);
  },
  hold(s, g, t) {
    const dt = clamp(t - (g.last || t), 0, 70);
    g.last = t;
    s.fall = (t - g.time) * 0.24;
    s.wet = Math.abs(s.x - s.seed) <= 106;
    if (s.wet) s.growth = Math.min(1, s.growth + dt / 760);
    return true;
  },
  release(s, g) {
    s.fall = 0;
    s.wet = false;
    return Math.abs(g.dx) > 9 || s.growth > g.base.growth;
  },
  paint(s, r) {
    const { x, seed, growth, fall, color } = s;
    const y = 363 - 144 * growth;
    return (
      r(
        162,
        318,
        0.91,
        (x - 470) / 49,
        (x - 240) / 106,
        s.wet || growth === 1,
      ) +
      group(
        seed,
        0,
        line(`M0 398V${y}`, "none", "#477c63", 15) +
          group(
            0,
            y + 23,
            line(
              "M0 10Q-71 4 -69 -37Q-2 -39 0 10M0 10Q11 -32 59 -24Q60 12 0 10",
              "#87bb6f",
              "#487c62",
            ),
          ) +
          (growth > 0 ? flower(0, y - 8, 0.25 + growth * 1.17, color) : "") +
          pot(0, 389),
      ) +
      (fall && s.wet
        ? Array.from({ length: 6 }, (_, i) =>
            drop(x + 33 * i - 82, 151 + ((fall + 73 * i) % 195)),
          ).join("")
        : "") +
      cloud(x, 109, 1.34, "#d7e8ff") +
      (growth === 1 ? spark(seed - 101, 236) + spark(seed + 111, 210) : "")
    );
  },
};
