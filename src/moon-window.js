import {
  clamp,
  group,
  oval,
  dot,
  line,
  sky,
  spark,
  flower,
} from "./moon-art.js";
const sail = (x, y, a = 0) =>
  group(
    x,
    y,
    line("M-93 -4L-53 40H54L93 -4Z", "#f58268") +
      line("M0 -4V-102L-72 -4Z", "#fff2ce") +
      line("M10 -85L64 -10H10Z", "#ffce67") +
      line("M-51 21H51", "none", "#ffe3a6", 7),
    `rotate(${a})`,
  );
const water = (x, y) =>
  group(x, y, line("M-68 0Q-36 25 0 0Q34 22 68 0", "none", "#dbfcfc", 9));
export const boat = {
  backdrop: sky,
  name: "月湖纸船",
  icon: group(0, 19, sail(0, 0) + water(0, 36), "scale(.77)"),
  voice: "在船后面划划水，推小船去荷叶边。",
  after: "小船靠岸啦！还能划回来。",
  init: (n) => ({ x: n % 2 ? 775 : 370, bank: n % 2 ? 359 : 765, wave: 0 }),
  goal: (s) => Math.abs(s.x - s.bank) <= 65,
  result: "shore",
  hint: (s) => {
    const d = s.done ? (s.bank > 500 ? -1 : 1) : Math.sign(s.bank - s.x);
    return [clamp(s.x - d * 115, 52, 925), 362, d * 173, -24];
  },
  hit: (s, x, y) => y >= 204 || (Math.abs(s.x - x) < 112 && y >= 170),
  move(s, g) {
    s.x = clamp(g.base.x + g.dx * 1.5, 165, 878);
    s.wave = clamp(g.x - g.prevX, -13, 13);
    s.ripple = [g.x, clamp(g.y, 273, 475)];
  },
  release(s, g) {
    s.wave = 0;
    s.ripple = null;
    return Math.abs(g.dx) > 9;
  },
  paint(s, r) {
    const docked = boat.goal(s),
      y = 310 + 26 * clamp((176 - Math.abs(s.x - s.bank)) / 111, 0, 1);
    return (
      line("M0 317Q290 195 1000 270V520H0Z", "#65bacd", "#448da9") +
      r(147, 192, 0.9, (s.x - 445) / 54, (s.x - 320) / 85, docked) +
      [
        [120, 390],
        [356, 485],
        [752, 448],
        [905, 309],
      ]
        .map((a) => water(...a))
        .join("") +
      group(
        s.bank,
        402,
        oval(0, 0, 100, 37, "#71b87d", "#437c79") +
          line("M14 4L87 34L96 12", "#65bacd", "none") +
          flower(-46, -26, docked ? 1.16 : 0.76),
      ) +
      (s.ripple
        ? group(
            ...s.ripple,
            oval(0, 0, 79, 27, "none", "#c4ffff") +
              oval(0, 0, 43, 15, "none", "#fff"),
          )
        : "") +
      sail(s.x, y, s.wave) +
      water(s.x, y + 33) +
      (docked ? spark(s.x + 100, 171) + spark(s.x - 90, 217) : "")
    );
  },
};
import { segment } from "./moon-outdoor.js";
const bird = (x, y, k = 1) =>
  group(
    x,
    y,
    line("M-35 -10L-77 -28L-55 11L-24 15", "#dd8159") +
      oval(0, 0, 53, 42, "#ffc75e", "#995765") +
      oval(-19, 5, 26, 17, "#f38861") +
      dot(23, -12, 6, "#615276") +
      line("M48 -8L75 0L49 10Z", "#ff956b") +
      line("M-10 42V50M12 42V50", "none", "#985977", 6),
    `scale(${k})`,
  );
const windowFrame =
  '<rect x="277" y="48" width="650" height="394" rx="44" fill="#82cadd" stroke="#a06857" stroke-width="24"/>';
export const fog = {
  name: "雾窗藏鸟",
  icon: group(-153, -59, windowFrame + bird(620, 257, 2.55), "scale(.25)"),
  voice: "擦一擦窗上的雾，找找小鸟。",
  after: "小鸟出来啦！再画一条小路吧。",
  init: (n) => ({
    x: n % 2 ? 470 : 745,
    y: n % 2 ? 174 : 263,
    brush: new Set(),
    gaze: 0,
  }),
  goal: (s) => s.found,
  result: "bird",
  once: true,
  hint: (s) =>
    s.found ? [414, 163, 191, 103] : [s.x - 117, s.y + 54, 175, -94],
  hit: (s, x, y) => x > 240 && x < 965 && y >= 19 && y <= 479,
  move(s, g) {
    const x = clamp(g.x, 290, 914),
      y = clamp(g.y, 60, 432);
    // A bounded brush grid keeps long scribbles cheap. Sample fast crossings
    // between events, and keep the actual line for the bird contact test.
    const a = clamp(g.prevX, 290, 914),
      b = clamp(g.prevY, 60, 432);
    const steps = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 14));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round((a + ((x - a) * i) / steps) / 14) * 14;
      const cy = Math.round((b + ((y - b) * i) / steps) / 14) * 14;
      s.brush.add("M" + cx + " " + cy + "h.1");
    }
    if (segment(s.x, s.y, a, b, x, y) < 60) s.found = true;
    s.gaze = (x - 500) / 65;
    s.hand = [x, y];
  },
  release(s, g) {
    s.hand = null;
    return g.distance > 9;
  },
  paint(s, r) {
    const lines = s.brush.size
      ? line([...s.brush].join(""), "none", "black", 121)
      : "";
    return (
      '<rect width="1000" height="520" rx="36" fill="#f7deb7"/>' +
      windowFrame +
      line(
        `M290 380Q456 297 ${s.x} ${s.y + 49}L906 ${s.y + 52}`,
        "none",
        "#916455",
        16,
      ) +
      bird(s.x, s.y - (s.found ? 15 : 0), s.found ? 1.1 : 1) +
      `<mask id="mist"><rect x="282" y="54" width="640" height="382" rx="40" fill="white"/>${lines}${s.found ? oval(s.x, s.y - 12, 103, 83, "black") : ""}</mask><rect x="284" y="55" width="636" height="380" rx="39" fill="#eefaff" opacity=".9" mask="url(#mist)"/>` +
      line("M251 451H950", "none", "#d99772", 23) +
      r(152, 307, 1.08, s.gaze, clamp(s.gaze, -6, 6), s.found) +
      (s.hand
        ? oval(...s.hand, 62, 62, "none", "#fff")
        : s.found
          ? spark(s.x - 72, s.y - 57)
          : "")
    );
  },
};
const bulb = (x, y, k = 1) =>
  group(
    x,
    y,
    line("M-56 -29H6L60 -60V53L6 24H-56Z", "#ef9373") +
      oval(60, -4, 18, 57, "#ffe994", "#8c577f") +
      line("M-27 -8H-7", "none", "#fff4ac", 12),
    `scale(${k})`,
  );
function butterfly(x, y) {
  return group(
    x,
    y,
    line(
      "M0 0C-100 -105 -74 22 -27 9Q-58 67 0 26Q58 67 27 9C74 22 100 -105 0 0",
      "#eb83a3",
    ) +
      dot(-35, -14, 12, "#fff1a5") +
      dot(35, -14, 12, "#fff1a5") +
      oval(0, 10, 8, 29, "#74547c") +
      line("M-13 -25L0 -9L13 -25"),
  );
}
const shape = (k) =>
  group(
    771,
    437,
    oval(0, -65, 54, 65, "#65577e") +
      oval(0, -142, 72, 56, "#65577e") +
      oval(-31, -211, 16, 59, "#65577e") +
      oval(31, -211, 16, 59, "#65577e") +
      oval(52, -31, 26, 24, "#65577e"),
    `scale(${k})`,
  );
const size = (x) => 0.66 + (x - 102) * 0.00306;
export const light = {
  name: "月光影戏",
  icon: line("M-20 4L86 -57V62Z", "#fff5a0", "none") + bulb(-32, 0, 0.8),
  voice: "把灯推近小兔，让影子碰到蝴蝶。",
  after: "蝴蝶停下啦！再把影子变小。",
  init: (n) => ({ x: 113, y: n % 2 ? 161 : 109 }),
  goal: (s) => 437 - 270 * size(s.x) <= s.y + 22,
  result: "butterfly",
  hint: (s) => [s.x, 347, s.done ? -132 : 152, 0],
  hit: (s, x, y) => Math.abs(x - s.x) <= 103 && y >= 253 && y <= 439,
  move(s, g) {
    s.held = true;
    s.x = clamp(g.base.x + g.dx, 102, 322);
  },
  release(s, g) {
    s.held = false;
    return Math.abs(g.dx) > 9;
  },
  paint(s, r) {
    const k = size(s.x),
      touch = light.goal(s);
    return (
      '<rect width="1000" height="520" rx="38" fill="#897fb2"/><rect x="588" y="36" width="372" height="422" rx="24" fill="#ffeac0" stroke="#bb7562" stroke-width="12"/>' +
      line(
        `M${s.x + 50} 326L585 44V437L${s.x + 50} 384Z`,
        "#ffe59a99",
        "none",
      ) +
      line("M55 441H952", "none", "#615072", 16) +
      shape(k) +
      butterfly(771, touch ? Math.max(93, 437 - 270 * k) : s.y) +
      r(490, 324, 0.85, (s.x - 210) / 29, (s.x - 220) / 22, touch) +
      (s.held ? oval(s.x + 10, 347, 95, 84, "#fffaa052", "#fff9bf", 7) : "") +
      bulb(s.x, 347, s.held ? 1.06 : 1) +
      (touch ? spark(906, 110) + spark(645, 142) : "")
    );
  },
};
