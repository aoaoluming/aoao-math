import { group, line, dot, oval, flower, cloud } from "../moon-art.js";
import { glint, crescent, star, gradient } from "../moon-winter-art.js";
export {
  group,
  line,
  dot,
  oval,
  flower,
  cloud,
  glint,
  crescent,
  star,
  gradient,
};
export const ink = "#664d72",
  cream = "#fff6db";
export const palette = [
  "#ff899e",
  "#ffcd61",
  "#69d7c8",
  "#96a9f8",
  "#c596eb",
  "#ff9b70",
];
export const many = (n, paint) =>
  Array.from({ length: n }, (_, i) => paint(i)).join("");
export const rect = (x, y, w, h, r, c, stroke = "none", weight = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${weight}"/>`;
export const soft = (d, fill) => line(d, fill, "none");
export const stroke = (d, c = ink, w = 5) => line(d, "none", c, w);
export const at = (x, y, k, art, angle = 0) =>
  group(x, y, art, `rotate(${angle}) scale(${k})`);
export const turn = (angle, art) => group(0, 0, art, `rotate(${angle})`);
export const shadow = (x, y, w, h = 13) => oval(x, y, w, h, "#653e6c32");
export const ring = (x, y, r, c = "#fffbea", width = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="10 11"/>`;
export const smile = (x, y, k = 1, blink = false) =>
  at(
    x,
    y,
    k,
    oval(-24, 5, 8, 5, "#f6818999") +
      oval(24, 5, 8, 5, "#f6818999") +
      (blink
        ? stroke("M-21 0q6 7 12 0M9 0q6 7 12 0", ink, 4)
        : oval(-15, -2, 4, 6, ink) +
          oval(15, -2, 4, 6, ink) +
          dot(-16, -4, 1.6, "white") +
          dot(14, -4, 1.6, "white")) +
      stroke("M-6 5q6 8 12 0", ink, 3.4),
  );
export const handle = (x, y, k = 1, c = "#ffbd58", vertical = false) =>
  at(
    x,
    y,
    k,
    dot(0, 3, 33, "#bf726e", ink) +
      dot(0, -2, 32, c, ink) +
      stroke("M-15-19q12-10 26-3", "#fff8cd", 6) +
      stroke("M-7-9l-8 8 8 8M7-9l8 8-8 8", "#88526b", 5),
    vertical ? 90 : 0,
  );
export const burst = (x, y, p, color = cream, n = 9, radius = 108) =>
  p > 0 && p < 1
    ? group(
        x,
        y,
        many(n, (i) =>
          turn(
            (360 * i) / n,
            glint(
              0,
              -(25 + (radius - 25) * p),
              1.4 * Math.sin(Math.PI * p),
              i % 2 ? color : "#fffdf0",
            ),
          ),
        ),
      )
    : "";
export const highlight = (x, y, w, h, c = "#ffef9a") =>
  oval(x, y, w + 9, h + 9, c + "38", "#fff8ce", 6) +
  oval(x, y, w, h, c + "6b", c, 4);
export const path = (ps) =>
  "M" + ps.map(([x, y]) => Math.round(x) + " " + Math.round(y)).join("L");
export const arrow = (x, y, angle = 0, k = 1) =>
  at(
    x,
    y,
    k,
    line("M-26-9H1V-23L30 0 1 23V9H-26Z", "#fff9c6", "#b37568", 4),
    angle,
  );
export const note = (x, y, k = 1, c = "#fff595") =>
  at(
    x,
    y,
    k,
    oval(-8, 12, 13, 10, c, ink, 3) +
      line("M0 14V-24Q20-20 20-5L7-11V14", c, ink, 3),
    11,
  );
export const heart = (x, y, k = 1, c = "#ff8f98") =>
  at(
    x,
    y,
    k,
    line("M0 27C-63-9-18-44 0-17C18-44 63-9 0 27", c, "#a95877", 3) +
      stroke("M-19-11l4-4", cream, 4),
  );
export const leafShape = (x, y, k = 1, angle = 0, c = "#93ce76") =>
  at(
    x,
    y,
    k,
    line("M-36 5Q-21-39 34-13Q19 26-36 5Z", c, "#428979", 3) +
      stroke("M-34 5L16-10", "#519b75", 3),
    angle,
  );

export function gradientSky(id, colors) {
  return (
    "<defs>" +
    gradient(id, colors) +
    "</defs>" +
    rect(0, 0, 1000, 520, 0, "url(#" + id + ")")
  );
}

export const nightSky =
  gradientSky("fair-dusk", ["#302b66", "#655ba1", "#e3a8bf"]) +
  many(34, (i) =>
    glint(
      25 + ((i * 139) % 961),
      18 + ((i * 59) % 386),
      0.28 + (i % 5) * 0.11,
      i % 3 === 0 ? "#ffda94" : "#ffffff8a",
    ),
  ) +
  soft(
    "M-10 460Q180 298 371 448T759 426Q914 357 1010 381V540H-10Z",
    "#60558b",
  ) +
  soft("M-10 452Q202 513 426 453T1010 468V530H-10Z", "#4c497f") +
  many(24, (i) =>
    dot(28 + i * 41, 472 + (i % 4) * 12, 3 + (i % 3), "#ffe79878"),
  );
export const twilight = nightSky + crescent(95, 79, 0.9);

export function counter(id, upper, lower, wood, trim, shop = false) {
  return (
    gradientSky(id, [upper, lower]) +
    many(16, (i) => rect(i * 68 - 32, 0, 32, 390, 0, "#fff5e41c")) +
    many(11, (i) =>
      glint(50 + i * 92, 56 + (i % 3) * 82, 0.52 + (i % 3) * 0.24, "#fffcedab"),
    ) +
    (shop
      ? many(12, (i) =>
          group(
            i * 92 - 19,
            0,
            line(
              "M0-12H92V21Q46 77 0 21Z",
              i % 2 ? "#fff1c6" : trim,
              "#ad6f7642",
              3,
            ) + stroke("M12 18Q44 52 79 17", "#fffeec8f", 4),
          ),
        )
      : stroke("M-5 18Q217 86 412 2M696-5Q826 80 1005 10", "#fff0c195", 5) +
        many(5, (i) =>
          star(
            [52, 154, 267, 821, 938][i],
            [37, 48, 46, 33, 33][i],
            0.5,
            i % 2 ? "#ffa3a3" : "#ffd36d",
          ),
        )) +
    soft("M0 350Q522 308 1000 350V520H0Z", wood) +
    stroke("M0 356Q522 314 1000 356", "#fff5d477", 8) +
    stroke(
      "M40 426Q306 410 420 424M640 480Q814 466 963 481M83 489h176",
      "#9856771f",
      10,
    ) +
    many(23, (i) => rect(i * 45, 510, 23, 12, 2, "#ffefdb60"))
  );
}
export const cafe = counter(
  "fair-cafe",
  "#f4a8ae",
  "#ffebbf",
  "#efb486",
  "#f58492",
  true,
);
export const mint = counter(
  "fair-mint",
  "#80d6cc",
  "#f8f3c9",
  "#e9b184",
  "#61c4b6",
  true,
);
export const studio = counter(
  "fair-studio",
  "#acafe5",
  "#ffdfa9",
  "#e7af8a",
  "#9567af",
);
export const workshop = counter(
  "fair-workshop",
  "#8ac3d8",
  "#c7edd6",
  "#e6a978",
  "#85b3b8",
);

export const fairground =
  gradientSky("fair-air", ["#76c7df", "#ffedc7"]) +
  cloud(131, 115, 0.67) +
  cloud(789, 77, 0.88) +
  cloud(940, 157, 0.54) +
  soft("M0 359Q213 178 437 330Q678 186 1000 322V520H0Z", "#88c3ad") +
  soft("M0 327Q221 261 425 357T1000 351V530H0Z", "#add187") +
  soft("M0 437Q465 352 1000 428V530H0Z", "#ffe1aa") +
  stroke("M-4 4Q475 118 1004 4", "#937586", 5) +
  many(14, (i) =>
    at(
      36 + i * 72,
      9 + 51 * Math.sin(((i + 0.45) * Math.PI) / 14),
      1,
      line(
        "M-20 0H20L0 36Z",
        ["#ff8d8b", "#ffda72", "#fff6d2", "#83c4eb"][i % 4],
        "#b67e794a",
        2,
      ),
      14 - i * 2,
    ),
  ) +
  flower(48, 422, 0.54) +
  flower(968, 405, 0.43, "#fff6ca");

export const lake =
  gradientSky("fair-lake", ["#90d5ef", "#fff3c8"]) +
  cloud(770, 71, 0.67) +
  cloud(892, 88, 0.55) +
  dot(133, 86, 47, "#fff2aa") +
  soft("M0 226Q158 92 405 197Q772 45 1000 182V342H0Z", "#7bb9a7") +
  soft("M0 238Q126 157 380 231T1000 194V308H0Z", "#afd889") +
  soft("M0 243Q492 195 1000 242V520H0Z", "#64c2ce") +
  soft("M0 317Q331 277 616 327T1000 318V535H0Z", "#59afc7") +
  many(24, (i) =>
    group(
      65 + ((i * 197) % 914),
      252 + ((i * 37) % 260),
      stroke("M-24 0q12-7 24 0t24 0", "#d6fff680", 4),
    ),
  );

export const playButton = (x, y, k = 1, on = true, playing = false) =>
  at(
    x,
    y,
    k,
    dot(0, 5, 56, on ? "#ca796d" : "#8582a5", ink) +
      dot(0, 0, 56, on ? "#ffd464" : "#a8a6bd", ink) +
      stroke("M-37-24Q-19-49 12-43", "#fff4c3", 6) +
      (playing
        ? rect(-19, -19, 38, 38, 8, cream, ink, 4)
        : line("M-15-27L30 0-15 27Z", cream, ink, 5)),
  );
