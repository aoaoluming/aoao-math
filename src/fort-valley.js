import { at, box, oval, circle, path, rabbit } from "./parade-cast.js";
import { fork, ground, valley } from "./fort-physics.js";
import { panorama, unproject } from "./fort-camera.js";

const strip = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const paint = (d, c) => path(d, c, "none");
const palette = [
  ["#88d5ef", "#fff4cf", "#94c6b5", "#65ac95", "#9cc96b", "#e6ae6e", "#bd8058"],
  ["#91c9e7", "#fff2c9", "#a9bfaa", "#80aa88", "#baca65", "#e8ae65", "#b97755"],
  ["#a8b8e9", "#ffdea9", "#a49cb8", "#748e9e", "#95ba74", "#c98e79", "#916768"],
];
const cloud = paint(
  "M-54 0Q-81-10-53-16Q-37-24-26-20Q-7-56 19-32Q26-21 28-22Q50-29 54-13Q80-11 68-2Q17 7-54 0",
  "#fffbed",
);

function pine(x, y, size, c) {
  return at(
    x,
    y,
    paint("M-4 1L-2-40H3L6 1Z", "#795c59") +
      paint(
        "M-35-10L-15-42L-28-39L-10-69L-19-65L0-108L23-65L12-67L32-37L19-40L38-13Q8-2-35-10",
        c,
      ) +
      paint(
        "M-35-10L-15-42L-28-39L-10-69L-19-65L0-108L-2-73L-8-70L-1-72L-6-45L-16-41L-4-43L-8-16Z",
        "#fffbb13f",
      ),
    size,
  );
}

function ridges(wave) {
  const [, , mist, green] = palette[wave];
  const row = strip(8, (i) => {
    const high = wave === 2 ? 1.04 : 0.7;
    return at(
      i * 198 - 124,
      365 + ((i * 19) % 40),
      paint(
        "M-205 6L-140-63L-116-106L-81-125L-19-226Q-2-255 19-225L73-148L109-117L181-13L215 6Z",
        mist,
      ) +
        paint(
          "M-5-236L27-176L18-167L65-128L70-103L148-13L87-32L43-89L22-101L-20-174Z",
          "#6287a536",
        ) +
        (wave === 2
          ? paint(
              "M-46-182L-19-226Q-2-255 19-225L55-174L22-188L13-167L-11-202L-24-184Z",
              "#ffefdc",
            )
          : ""),
      high * (0.74 + (i % 3) * 0.12),
    );
  });
  return `<g data-fort-hills>${row}
    ${paint("M-230 345Q-50 172 141 320Q280 214 437 314Q612 203 777 322Q934 236 1071 285Q1168 196 1324 288V620H-230Z", green)}
    ${strip(35, (i) => pine(-155 + i * 42, 350 + 21 * Math.cos(i * 1.7), 0.3 + (i % 5) * 0.087, green))}
    ${paint("M-230 385Q12 344 186 322Q272 309 407 355Q554 276 712 353Q825 313 1010 345L1334 267V600H-230Z", wave === 2 ? "#8db69c" : "#96c580")}
    ${paint("M-155 453Q56 346 170 370T420 387Q605 327 794 375T1324 327V620H-155Z", wave === 1 ? "#e2d380" : "#bedb83")}
    </g>`;
}

export function valleySky(wave) {
  const [hi, lo] = palette[wave];
  return (
    `<defs><clipPath id="fort-window"><rect width="1000" height="540" rx="22"/></clipPath>
    <linearGradient id="fort-air" x2="0" y2="1"><stop stop-color="${hi}"/><stop offset=".69" stop-color="${lo}"/></linearGradient>
    <linearGradient id="fort-river" x2="0" y2="1"><stop stop-color="#bbefe0"/><stop offset=".5" stop-color="#69ccd2"/><stop offset="1" stop-color="#459fbd"/></linearGradient></defs>` +
    box(0, 0, 1000, 540, 0, "url(#fort-air)") +
    circle([866, 696, 488][wave], [149, 156, 154][wave], 51, "#fff6ca50") +
    circle([866, 696, 488][wave], [149, 156, 154][wave], 38, "#ffe599") +
    [
      [87, 139, 0.6],
      [358, 175, 0.78],
      [578, 114, 0.47],
      [822, 165, 0.66],
      [981, 104, 0.39],
    ]
      .map(([x, y, z]) => at(x + wave * 22, y, cloud, z))
      .join("") +
    ridges(wave)
  );
}

function mill(x, y, k) {
  const wing =
    paint("M-4-12L-8-76L12-81L16-26Z", "#fff7db") +
    path("M-3-4L-6-77L12-81L16-26L-4-18", "none", "#70494b", 4) +
    path("M-5-49L13-53M-5-64L13-68", "none", "#c68a62", 3);
  return at(
    x,
    y,
    path("M-41 1L-26-109H29L43 1Z", "#fff3cf", "#86584b", 4) +
      paint("M19-109H29L43 1H18Z", "#deb884") +
      path("M-43-97L-6-148Q0-152 7-148L46-97Z", "#d26146", "#814b44", 4) +
      paint("M-11 1V-30Q0-48 11-30V1Z", "#79504b") +
      circle(0, -59, 9, "#8ccdda", "#896254", 3) +
      at(
        0,
        -92,
        "<g data-mill>" +
          strip(4, (i) => at(0, 0, wing, 1, 29 + i * 90)) +
          "</g>" +
          circle(0, 0, 11, "#d98752", "#8e685a", 4),
      ),
    k,
  );
}

function bank(points, wave) {
  const [, , , , leaf, sand, stone] = palette[wave];
  const d = "M" + points.map((p) => p.join(" ")).join("L");
  const a = points[0][0];
  const b = points.at(-1)[0];
  const cut = d + `L${b} 1380H${a}Z`;
  return (
    paint(cut, stone) +
    paint(
      d +
        `L${b} ${points.at(-1)[1] + 106}` +
        points
          .slice()
          .reverse()
          .map(([x, y], i) => `L${x} ${y + 76 + (i % 3) * 18}`)
          .join("") +
        "Z",
      sand,
    ) +
    at(0, 27, path(d, "none", "#946c4c", 35)) +
    at(0, 14, path(d, "none", "#679554", 32)) +
    at(0, 7, path(d, "none", leaf, 23)) +
    path(d, "none", "#e0ef92", 7) +
    points
      .slice(1)
      .map(([x, y], i) => {
        const [px, py] = points[i];
        const n = Math.min(24, Math.floor((x - px) / 41));
        return strip(n, (j) => {
          const f = (0.4 + j) / n;
          const u = px + (x - px) * f,
            v = py + (y - py) * f;
          return (
            oval(
              u,
              v + 56 + 13 * Math.cos(j * 21),
              5 + (j % 4) * 4,
              5,
              "#ffdc9877",
            ) +
            (j % 3 === 0
              ? at(
                  u,
                  v - 3,
                  paint("M-13 0Q-27-20-6-8Q-6-33 3-10Q20-24 12 0Z", "#80ae4f"),
                )
              : "")
          );
        });
      })
      .join("")
  );
}

function waterway(left, right, y, wave) {
  const w = right - left;
  return at(
    (left + right) / 2,
    y,
    paint(
      [
        `M-18-247Q-122-229 2-181Q86-128 6-81Q-20-47 ${w / 2} 0L${w / 2 + 85} 350H${-w / 2 - 85}L${-w / 2} 0Q-71-58-20-95Q49-132-27-175Q-142-231-30-248Z`,
        `M-18-253Q152-230 2-192Q-86-168 57-135Q${w * 0.63}-106 ${w / 2} 0L${w / 2 + 120} 350H${-w / 2 - 120}L${-w / 2} 0Q${-w * 0.46}-51 -16-94Q-148-162-26-201Q84-231-31-251Z`,
        `M-62-273Q-9-295 145-233Q68-187 177-118Q285-49 ${w / 2} 0L${w / 2 + 120} 350H${-w / 2 - 120}L${-w / 2} 0Q-206-139-150-163Q-76-191-180-211Q-254-222-62-273Z`,
      ][wave],
      "url(#fort-river)",
    ) +
      path(`M${-w * 0.5} 0Q0 4 ${w * 0.5} 0`, "none", "#d2fbef", 7) +
      strip(wave === 2 ? 17 : 9, (i) =>
        at(
          ((i * 47) % (w * 0.78)) - w * 0.39,
          15 + ((i * 21) % 121),
          path("M-16 0Q-7 5 0 0Q8 5 19 0", "none", "#b6f6eb", 5),
          0.64 + (i % 3) * 0.15,
        ),
      ),
  );
}

export function valleyFloor(s) {
  const { wave, yard, base } = s;
  const { points, water, left, right, terrace, shelf } = valley(s);
  const home = panorama(s);
  const hill = unproject(home, { x: 70, y: 221 });
  const woods = (x, y) =>
    pine(x - 42, y + 12, 0.67, "#609765") +
    pine(x + 8, y, 1.12, "#4f8264") +
    pine(x + 43, y + 17, 0.63, "#63985c");
  return (
    waterway(left, right, water, wave) +
    (wave === 0
      ? at(
          terrace - 20,
          shelf,
          oval(0, -8, 49, 23, "#718b84") +
            oval(-6, -16, 37, 19, "#b6c2ae") +
            oval(25, -6, 24, 13, "#879892") +
            oval(-50, 6, 19, 13, "#96a59a") +
            paint(
              "M-32-35Q-41-68-23-48Q-20-88-11-43Q10-70 4-41L-14-31Z",
              "#669757",
            ) +
            circle(-17, -64, 10, "#ffe0a2") +
            circle(-17, -64, 4, "#cc7847"),
        )
      : wave === 1
        ? mill(terrace, shelf, 1.12)
        : at(terrace, shelf, woods(0, 0), 1.66) +
          pine(terrace - 94, shelf + 26, 0.81, "#4e8272")) +
    // Leave open grass beyond the castle so a long shot is easy to spot.
    at(yard + 325, base - 4, woods(0, 0), 0.75) +
    at(
      hill.x,
      hill.y,
      at(-20, 4, rabbit("#ef846b"), 1.04) +
        paint("M-340 179Q-170 2-35 22Q65 24 135 212L254 670H-455Z", "#79b278") +
        paint("M-108 31Q-23 8 34 45Q96 87 124 185Q27 111-108 102Z", "#92c76e") +
        circle(24, 54, 10, "#fff0b5") +
        circle(24, 54, 4, "#eca253"),
      0.53 / home.k,
    ) +
    bank(
      points.filter(([x]) => x <= left),
      wave,
    ) +
    bank(
      points.filter(([x]) => x >= right),
      wave,
    ) +
    oval(fork.x, ground + 4, 92, 10, "#42584755")
  );
}
