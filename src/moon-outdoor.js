import {
  clamp,
  group,
  oval,
  dot,
  line,
  flower,
  cloud,
  sky,
  spark,
} from "./moon-art.js";
function cap(y, press = 0) {
  return group(
    500,
    y,
    line("M-63 18Q-82 86 -44 94H44Q82 86 63 18Z", "#ffe7b5") +
      oval(0, 30, 185, 47, "#ffb38c", "#995677") +
      line(
        "M-187 27C-190 -63 183 -63 187 27Q181 56 119 40Q72 63 3 42Q-73 65 -121 42Q-184 55 -187 27Z",
        "#ef6d70",
        "#995677",
      ) +
      [-122, -49, 38, 125]
        .map((x, i) => oval(x, i % 3 === 0 ? 14 : -6, 22, 13, "#fff2cd"))
        .join(""),
    "scale(1 " + (1 - press / 205) + ")",
  );
}
export const jump = {
  backdrop: sky,
  name: "蘑菇蹦床",
  icon: group(-210, -91, cap(180), "scale(.42)"),
  goal: (s) => s.bloom,
  after: "再来一次，试试跳多高！",
  voice: "按住小兔往下压，松手，跳！",
  init: (n) => ({ height: n % 2 ? 105 : 62, press: 0, lift: 0 }),
  hint: (s) => [540, 310, 0, 91],
  hit: (s, x, y) =>
    Math.abs(x - 500) < 218 && y >= 106 - (s.lift || 0) && y < 484,
  move(s, g) {
    s.press = clamp(g.dy, 0, 95);
    s.lift = 0;
    s.bloom = false;
  },
  release(s) {
    s.power = s.press;
    s.press = 0;
    s.bloom = s.power * 1.48 >= 126 - s.height;
    return s.power >= 10;
  },
  animate(s, t) {
    const p = Math.min(t / 740, 1);
    s.lift = 4 * p * (1 - p) * s.power * 1.48;
    return p < 1;
  },
  paint(s, r) {
    const y = 367 + s.press,
      up = s.lift || 0,
      bloom = s.bloom && (up >= 126 - s.height || s.landed);
    return (
      line("M547 0V" + s.height, "none", "#788667", 7) +
      flower(
        547 + s.press * 0.13,
        s.height,
        bloom ? 1.26 : 0.9,
        bloom ? "#fff6ba" : "#fa8795",
      ) +
      oval(500, 469, 209, 23, "#dfbd9b") +
      cap(y, s.press) +
      r(
        500,
        y - 125 - up + s.press * 0.36,
        0.72 + s.press * 0.00055 + " " + (0.72 - s.press * 0.0018),
        s.press * 0.05,
        0,
        bloom,
      ) +
      (bloom
        ? spark(390, 147) + spark(610, 123) + spark(364, 222) + spark(635, 223)
        : "")
    );
  },
};

function diamond(x, y, a = 0) {
  return group(
    x,
    y,
    line("M0 63Q-35 88 1 111T-4 145", "none", "#b55864") +
      line("M-14 86l36 -9 -3 22Z", "#ffcf61") +
      line("M-9 129l36 -12 -3 22Z", "#f78786") +
      line("M0 -77L77 -17L0 69L-77 -17Z", "#fd8269") +
      line("M0 -77V69L-77 -17Z", "#ffda68") +
      line("M-74 -17H74", "none", "#966078", 4) +
      dot(-15, -3, 5, "#6c4662") +
      dot(15, -3, 5, "#6c4662") +
      line("M-10 10Q0 23 10 10"),
    `rotate(${a})`,
  );
}
export function segment(x, y, a, b, c, d) {
  const dx = c - a,
    dy = d - b,
    t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - a - dx * t, y - b - dy * t);
}
export const kite = {
  backdrop: sky,
  name: "彩虹风筝",
  icon: group(0, -19, diamond(0, 0, -14), "scale(.56)"),
  goal: (s) => s.rainbow,
  once: true,
  after: "再飞一圈，画条彩虹！",
  voice: "抓住风筝，飞进白云里！",
  init: (n) => ({
    x: 365,
    y: 195,
    cx: n % 2 ? 635 : 766,
    cy: n % 2 ? 260 : 144,
    trail: [],
    tilt: 0,
  }),
  hint: (s) => [
    s.x,
    s.y,
    s.rainbow ? (s.x > 500 ? -154 : 154) : s.cx - s.x,
    s.rainbow ? 0 : s.cy - s.y,
  ],
  hit: (s, x, y) => Math.abs(s.x - x) < 116 && y > s.y - 104 && y < s.y + 175,
  move(s, g) {
    const x = clamp(g.base.x + g.dx, 115, 884),
      y = clamp(g.base.y + g.dy, 94, 355);
    const k = 97 / 148;
    if (segment(s.cx * k, s.cy - 13, s.x * k, s.y, x * k, y) <= 97)
      s.rainbow = true;
    if (Math.hypot(s.x - x, s.y - y) > 2) {
      s.tilt = clamp((x - s.x) * 0.7, -16, 16);
      s.trail.push([s.x, s.y]);
      s.trail = s.trail.slice(-40);
    }
    s.x = x;
    s.y = y;
  },
  release(s, g) {
    s.tilt = 0;
    return g.distance > 9;
  },
  paint(s, r) {
    const { x, y, cx, cy, tilt, rainbow, trail } = s;
    return (
      oval(cx, cy - 13, 148, 97, "#fff9bb6e", "#fff4ad", 6) +
      cloud(cx, cy, 1.23) +
      line(
        `M219 365Q${(x + 215) / 2} ${y + 176} ${x} ${y}`,
        "none",
        "#715d84",
        3,
      ) +
      r(175, 312, 0.94, (x - 470) / 55, clamp((x - 175) / 50, -5, 7), rainbow) +
      (trail.length
        ? ["#fa7a78", "#ffe685", "#6ec6ad"]
            .map((c, i) =>
              group(
                0,
                i * 9,
                line(
                  "M" +
                    trail
                      .concat([[x, y]])
                      .map((a) => a.join(" "))
                      .join("L"),
                  "none",
                  rainbow ? c : "#ffffff89",
                  9,
                ),
              ),
            )
            .join("")
        : "") +
      diamond(x, y, tilt) +
      (rainbow ? spark(cx - 131, cy) + spark(cx + 129, cy + 26) : "")
    );
  },
};
function bed(x, y, pillow, r, angle, nap) {
  const rad = (angle * Math.PI) / 180,
    corner = (u) =>
      `${x + u * Math.cos(rad) + 10 * Math.sin(rad)} ${y + u * Math.sin(rad) - 10 * Math.cos(rad)}`;
  return (
    line(
      `M200 78L${corner(-192)}M800 78L${corner(192)}`,
      "none",
      "#9c6750",
      11,
    ) +
    group(
      x,
      y,
      line("M-190 -7Q0 208 190 -7Q0 90 -190 -7", "#da7061") +
        oval(0, 0, 145, 57, pillow, "#b67a70") +
        r(0, -49, 0.93, angle * 0.5, angle / 3, nap ? "nap" : false) +
        line("M-192 -10Q0 85 192 -10Q0 226 -192 -10Z", "#f3ad66") +
        line("M-145 20Q0 116 145 20", "none", "#fff2be", 15) +
        flower(0, 70, 0.54),
      `rotate(${angle})`,
    )
  );
}
export const swing = {
  backdrop: sky,
  name: "摇摇吊床",
  icon: group(
    -138,
    -54,
    bed(500, 210, "#b7c797", () => "", 0, false),
    "scale(.276)",
  ),
  goal: (s) => s.nap,
  after: "轻轻摇，我睡着啦。",
  voice: "轻轻推吊床，左边，右边，摇一摇。",
  init: (n) => ({
    x: 500,
    pillow: n % 2 ? "#abdbe9" : "#ffdfad",
    side: n % 2 ? -1 : 1,
  }),
  hint: (s) => [s.x, 313, 140 * s.side, 0],
  hit: (s, x, y) => Math.abs(x - s.x) <= 227 && y >= 90 && y <= 450,
  move(s, g) {
    if (g.base.nap && !g.woke && Math.abs(g.dx) > 9) {
      g.woke = true;
      s.nap = false;
      s.last = 0;
    }
    s.x = clamp(g.dx + g.base.x, 345, 655);
    if (Math.abs(s.x - 500) > 59) {
      const side = Math.sign(s.x - 500);
      if (s.last && side !== s.last) s.nap = true;
      s.last = side;
      s.side = -side;
    }
  },
  release(s, g) {
    s.offset = s.x - 500;
    return g.distance > 9;
  },
  animate(s, t) {
    s.x =
      500 + (s.offset ?? 0) * Math.cos(t / 220) * Math.max(0, 1 - t / 900) ** 2;
    return t < 900;
  },
  paint(s, r) {
    const a = (s.x - 500) / 10;
    return (
      [200, 800]
        .map((x) =>
          group(
            x,
            0,
            line("M-21 416Q6 280 -15 68L17 68Q6 290 29 416Z", "#ac7660") +
              oval(0, 53, 107, 52, "#639980") +
              oval(-43, 75, 76, 45, "#89ba84") +
              dot(0, 84, 15, "#f5cf69", "#8b5957"),
          ),
        )
        .join("") +
      oval(500, 458, 221, 20, "#e4c09e") +
      bed(s.x, 330 - a * a * 0.17, s.pillow, r, -a, s.nap) +
      (s.nap
        ? group(
            s.x + 112,
            161,
            line(
              "M19 -36A42 42 0 1 0 42 21Q-12 22 19 -36",
              "#fff1a3",
              "#daa36a",
            ) + spark(-35, -37),
          )
        : "")
    );
  },
};
