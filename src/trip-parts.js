export const ink = "#463c61",
  paper = "#fff5dd",
  gold = "#ffd067",
  pink = "#ff929b",
  sea = "#64cec4",
  ice = "#cee8ff";
export const each = (n, f) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
export const at = (x, y, body, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
export const rect = (x, y, w, h, c, b = "none", r = 18) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="4"/>`;
export const dot = (x, y, r, c, s = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`;
export const line = (a, b, w = 5, c = "none") =>
  `<path d="${a}" fill="${c}" stroke="${b}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const target = (role, index, x, y, body, w = 94, h = 94) =>
  `<g data-yard="${role}" data-index="${index}" data-x="${x}" data-y="${y}">${at(x, y, body)}${rect(x - w / 2, y - h / 2, w, h, "transparent")}</g>`;
export const duck =
  dot(0, 14, 33, gold, ink) +
  dot(14, -12, 28, gold, ink) +
  dot(19, -18, 4, ink) +
  line("M34 -10l18 5 -18 5Z", ink, 3, pink) +
  line("M-24 9q10 22 31 5", "#b8793f", 4);
