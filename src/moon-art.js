export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const group = (x, y, art, t = "") =>
  `<g transform="translate(${x} ${y}) ${t}">${art}</g>`;
export const line = (d, fill = "none", stroke = "#655477", w = 5) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const oval = (x, y, a, b, c, s = "none", w = 4) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
export const dot = (x, y, r, c, s) => oval(x, y, r, r, c, s);
export const box =
  '<svg viewBox="0 0 100 90" aria-hidden="true">' +
  line("M10 49Q0 16 18 14L73 9Q90 9 88 40Z", "#d7825e") +
  dot(25, 36, 19, "#ff9279", "#874d68") +
  line("M12 24Q32 24 34 46", "none", "#fff3b7") +
  line("M51 36L69 15L94 29L78 53Z", "#80d8c2") +
  line(
    "M43 25Q32-2 46 4Q53 6 53 19Q57 2 65 4Q75 6 62 28",
    "#fff3de",
    "#855774",
    3,
  ) +
  oval(53, 32, 20, 15, "#ffefd1", "#855774", 3) +
  line("M44 31v2M61 31v2M51 35q2 4 4 0", "none", "#784e68", 3) +
  line("M4 43H96L88 82H13Z", "#ffc86e") +
  line("M10 54H90", "none", "#c27751") +
  line(
    "M50 44L56 54L68 56L60 64L61 75L50 70L39 75L40 64L32 56L44 54Z",
    "#fff3ab",
    "#915566",
    3,
  ) +
  "</svg>";
export const flower = (x, y, k = 1, c = "#ff8792") =>
  group(
    x,
    y,
    Array.from(
      { length: 6 },
      (_, i) =>
        `<ellipse cy="-22" rx="16" ry="22" fill="${c}" transform="rotate(${i * 60})"/>`,
    ).join("") +
      dot(0, 0, 17, "#ffdb68", "#bc744e") +
      dot(-5, -6, 5, "#fff5bf"),
    `scale(${k})`,
  );
export const cloud = (x, y, k = 1, c = "#fff8de") =>
  group(
    x,
    y,
    line(
      "M-72 29C-116 26 -112 -33 -65 -31C-56 -81 21 -81 32 -40Q72 -53 73 -16C113 -12 106 30 76 30Z",
      c,
      "#7789ad",
    ),
    `scale(${k})`,
  );
// Static scenery is mounted once so a touch redraws only the moving pieces.
const trees = (x, y, k) =>
  group(
    x,
    y,
    line("M0 0V-71M0-28L-29-48M0-33L22-60", "none", "#857370", 9) +
      oval(-26, -67, 32, 40, "#67ad94") +
      oval(24, -78, 35, 52, "#80bea0") +
      oval(-3, -102, 40, 59, "#8fc49b") +
      oval(-13, -124, 24, 30, "#b4d999") +
      dot(-32, -76, 7, "#ffcf8f") +
      dot(20, -97, 9, "#f7a67f"),
    "scale(" + k + ")",
  );
const gardenBorder = (x, y, k) =>
  group(
    x,
    y,
    trees(31, 0, 0.93) +
      trees(92, 6, 0.61) +
      oval(8, -28, 57, 48, "#65ad8d") +
      oval(69, -16, 51, 37, "#84bf8b") +
      oval(124, -12, 32, 23, "#91c68e") +
      line("M-12-33l19 12 9-25M67-17l16-10M98-2l12-7", "none", "#b5da91", 7),
    "scale(" + k + " 1)",
  );
export const sky =
  '<defs><linearGradient id="toy-breeze" x2="0" y2="1"><stop stop-color="#92cee1"/><stop offset=".68" stop-color="#d8eddd"/></linearGradient></defs>' +
  '<rect width="1000" height="520" fill="url(#toy-breeze)"/>' +
  dot(106, 78, 70, "#fff1b542") +
  dot(106, 78, 55, "#fffbd758") +
  dot(106, 78, 42, "#ffeb9c") +
  line(
    "M-12 137Q22 110 50 117Q72 76 118 117Q168 111 189 137M773 82Q797 55 828 62Q866 13 913 62Q950 60 963 82",
    "#fff7e5ab",
    "none",
  ) +
  line(
    "M0 305Q148 192 293 277T572 286Q782 160 1000 299V459H0Z",
    "#9bcebb",
    "none",
  ) +
  line("M0 363Q232 248 491 368Q704 251 1000 325V450H0Z", "#79b59d", "none") +
  gardenBorder(0, 387, 1) +
  gardenBorder(1000, 381, -1) +
  line("M0 400Q225 287 538 390Q776 284 1000 359V485H0Z", "#b3d88e", "none") +
  line("M0 424Q394 312 1000 410V520H0Z", "#f8e0bf", "none") +
  line(
    "M24 473Q109 493 220 469M740 460Q828 432 950 464",
    "none",
    "#efc6946e",
    13,
  ) +
  oval(159, 448, 75, 13, "#eacda9") +
  oval(827, 486, 101, 17, "#eacda9") +
  flower(64, 391, 0.56) +
  flower(112, 402, 0.32, "#faf6d7") +
  flower(916, 384, 0.46) +
  flower(951, 393, 0.3, "#ffba65");
export const hand =
  line(
    "M0 9Q0 -9 15 0L18 27Q23 19 32 25Q39 20 47 29Q65 25 61 53L52 77H12L-14 44Q-18 30 -6 34L2 41Z",
    "#ffdcaa",
    "#865872",
    4,
  ) +
  line("M10 76H54V89H10Z", "#f89376") +
  line("M18 27V37M32 25V35M47 29V38", "none", "#ce8e69", 3);
export function guide([
  x,
  y,
  dx,
  dy,
  press,
  shape,
  rx = 100,
  ry = 100,
  angle = 0,
]) {
  const route =
    shape === "circle"
      ? Array.from({ length: 8 }, (_, i) => {
          const t = angle + ((i + 1) * Math.PI) / 4;
          return [
            rx * (Math.cos(t) - Math.cos(angle)),
            ry * (Math.sin(t) - Math.sin(angle)),
          ];
        })
      : Array.isArray(shape)
        ? shape
        : null;
  const steps = route
    ? route
        .map(
          ([a, b], i) =>
            `--arc${i + 1}:translate(${Math.round(a)}px,${Math.round(b)}px)`,
        )
        .join(";")
    : `--tx:${dx}px;--ty:${dy}px`;
  return group(
    x,
    y,
    `<g class="toy-hand${route ? " toy-route" : ""}" style="${steps}">${dot(0, 0, 24, "#fff5be80", "#fff")}${group(-6, 0, hand, "scale(.84)")}${press ? '<circle class="toy-grow" r="42" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>' : ""}</g>`,
  );
}
export const spark = (x, y) =>
  group(
    x,
    y,
    line(
      "M0 -22Q2 -2 20 0Q2 3 0 22Q-2 2 -20 0Q-2 -2 0 -22Z",
      "#fff494",
      "#efac50",
      3,
    ),
  );
