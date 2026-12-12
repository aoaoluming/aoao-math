export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const group = (x, y, art, t = "") =>
  `<g transform="translate(${x} ${y}) ${t}">${art}</g>`;
export const line = (d, fill = "none", stroke = "#655477", w = 5) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const oval = (x, y, a, b, c, s = "none", w = 4) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
export const dot = (x, y, r, c, s) => oval(x, y, r, r, c, s);
export const box = `<svg viewBox="0 0 100 90">${line("M10 49 Q-1 14 18 10L73 4Q90 4 87 40Z", "#d5845b")}${dot(32, 33, 20, "#ff9279", "#874d68")}${line("M17 25Q35 29 40 49", "none", "#fff3b7")}${line("M52 37L69 12L93 28L78 54Z", "#80d8c2")}${line("M4 39H96L88 82H13Z", "#ffcc76")}${line("M9 51H91", "none", "#cc804b")}${dot(50, 58, 11, "#fff4cc", "#965668")}</svg>`;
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
export const sky = `<rect width="1000" height="520" rx="36" fill="#99d5e2"/>${cloud(100, 120, 0.66, "#cbebed")}${dot(113, 68, 41, "#fff2ae")}${line("M0 391Q154 285 346 399Q655 302 1000 368V520H0Z", "#80bbaa", "none")}${line("M0 423Q479 302 1000 430V520H0Z", "#f8e0bf", "none")}${oval(166, 451, 83, 16, "#eacda9")}${oval(820, 485, 112, 22, "#eacda9")}${flower(74, 394, 0.54)}${flower(116, 417, 0.31, "#faf6d7")}${flower(915, 401, 0.42)}`;
export const hand =
  line(
    "M0 9Q0 -9 15 0L18 27Q23 19 32 25Q39 20 47 29Q65 25 61 53L52 77H12L-14 44Q-18 30 -6 34L2 41Z",
    "#ffdcaa",
    "#865872",
    4,
  ) +
  line("M10 76H54V89H10Z", "#f89376") +
  line("M18 27V37M32 25V35M47 29V38", "none", "#ce8e69", 3);
export function guide([x, y, dx, dy, press]) {
  return group(
    x,
    y,
    `<g class="toy-hand" style="--tx:${dx}px;--ty:${dy}px">${dot(0, 0, 24, "#fff5be80", "#fff")}${group(-6, 0, hand, "scale(.84)")}${press ? '<circle class="toy-grow" r="42" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>' : ""}</g>`,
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
