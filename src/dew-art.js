import { dot, oval, group as at, line } from "./moon-art.js";
import {
  leaves,
  pots,
  capacity,
  wishes,
  inCloud,
  slope,
  beadSlots,
} from "./dew-model.js";

const edge = "#285856",
  cream = "#fffae3";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const rect = (x, y, w, h, r, c, s = "none", b = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${b}"/>`;
const fill = (d, c) => line(d, c, "none", 0);
const stroke = (d, c, w = 4) => line(d, "none", c, w);
const side = (f) =>
  [-1, 1].map((k) => `<g transform="scale(${k} 1)">${f(k)}</g>`).join("");
const palette = [
  ["#ff938c", "#db556e", "#953e57", "#ffdfaa"],
  ["#ffca57", "#f3943d", "#994e34", "#fff3ba"],
  ["#84bbfe", "#6783d4", "#534882", "#dbedff"],
];

export function beadArt(full = true) {
  return (
    line(
      "M0-21C-5-14-17-2-17 6C-17 26 17 26 17 6C17-2 5-14 0-21Z",
      full ? "#31d5f2" : "#e7f2de",
      full ? "#13548b" : "#879e97",
      3.6,
    ) +
    (full
      ? fill("M-13 3Q-5 17 13 2Q13 19 0 18Q-15 17-13 3", "#2392dc") +
        oval(-5, -2, 4, 7, "white") +
        dot(6, 11, 2.7, "#ccffff")
      : "")
  );
}
export function cloudArt(b) {
  const cloud = line(
    "M-125 37C-180 40-187-21-132-25Q-117-76-62-52Q-22-89 20-57Q76-80 93-39Q139-50 145-16C193 1 163 41 127 37Z",
    "url(#dew-cloud)",
    "#477891",
    5,
  );
  const n = inCloud(b);
  return at(
    600,
    75,
    `<g data-dew-cloud aria-label="白云里还有${n}滴水">` +
      oval(0, 34, 145, 14, "#26436022") +
      cloud +
      stroke("M-121-25Q-108-63-66-42M-38-56Q-14-69 11-52", cream, 6) +
      (n > 0 || b.drop
        ? rect(-139, -15, 278, 45, 22, "#6aaac9", "#d4f4ff", 3) +
          many(capacity, (i) =>
            at(
              44 * (i - 2.5),
              6,
              (i < n ? beadArt() : dot(0, 2, 13, "#94bfd3", "#baebf3")) +
                (i < n && i >= n - b.queue
                  ? dot(0, 1, 22, "none", "#ffdc63")
                  : ""),
              "scale(.82)",
            ),
          )
        : stroke("M-51 12Q-18 32 5 11L35-13M13-14H36V8", "#387e8f", 8)) +
      dot(-24, -33, 4.5, edge) +
      dot(24, -33, 4.5, edge) +
      stroke("M-7-31Q0-23 7-31", edge, 3.7) +
      oval(-37, -26, 9, 4, "#ffa49d") +
      oval(37, -26, 9, 4, "#ffa49d") +
      "</g>",
  );
}
export function wingBug(awake) {
  const wings = side(
    (k) =>
      `<g transform="rotate(${awake ? 0 : 31}) scale(${awake ? 1 : 0.65} 1)">` +
      line(
        "M2-2C8-37 43-34 30-4Q25 3 17 2C36 23 8 33 1 9Z",
        awake ? "#ff9070" : "#aea1c9",
        "#654969",
        3.5,
      ) +
      fill("M10-6Q16-27 27-20Q28-9 10-6", awake ? "#ffdc64" : "#e8dbfb") +
      dot(14, 11, 4, cream) +
      "</g>",
  );
  return (
    wings +
    stroke("M-6-8Q-16-21-10-26M6-8Q16-21 10-26", "#664966", 3) +
    oval(0, 5, 9, 16, awake ? "#ffd362" : "#e4d8e5", "#6e5063") +
    dot(0, -4, 12, "#fff3c4", "#704960") +
    (awake
      ? dot(-5, -5, 2.3, "#49314d") + dot(5, -5, 2.3, "#49314d")
      : stroke("M-8-4q3 4 6 0M2-4q3 4 6 0", "#593750", 2.2))
  );
}
export function leafArt(i) {
  const { x, y, length: w } = leaves[i];
  const blade = line(
    `M${-w} 0C${-w + 42} -6 -70 -6 0 -4S${w - 60} -5 ${w} 0Q${w - 32} 48 0 40Q${-w + 38} 49 ${-w} 0Z`,
    "url(#dew-leaf)",
    edge,
    5,
  );
  const veins = side(() =>
    many(4, (j) =>
      stroke(
        `M${18 + (j * (w - 52)) / 3} 5q19 7 29 ${25 - j * 3}`,
        "#357962",
        3,
      ),
    ),
  );
  const tips = side(() =>
    at(
      w,
      0,
      dot(0, 5, 25, "#985347", edge) +
        dot(0, 0, 24, "url(#dew-tip)", "#92503b") +
        fill("M-6-13H6V-3H13L0 12L-13-3H-6Z", "#944f31") +
        stroke("M-13 15H13", "#fff9ce", 3),
    ),
  );
  return at(
    x,
    y,
    `<g data-dew-leaf="${i}">` +
      oval(0, 49, 45, 37, "#334c521c") +
      rect(-18, -4, 36, 63, 11, "#b97847", "#765039", 4) +
      `<g data-blade>` +
      blade +
      veins +
      stroke(`M${-w + 15} 1Q0-3 ${w - 15} 1`, "#deff8c", 7) +
      tips +
      `</g><g transform="translate(0 52)" data-butterfly></g></g>`,
  );
}
export function flowerArt(k, amount = 2) {
  const [light, deep, ink] = palette[k];
  const bloom =
    k === 0
      ? line(
          "M-34-26Q-17-24-12-10Q-8-25 0-36Q14-26 16-9Q24-23 35-26C43 40-41 41-34-26Z",
          light,
          ink,
          4,
        ) +
        fill("M-31-19Q-4-6 1 13Q4-7 31-17C32 31-30 33-31-19", deep) +
        stroke("M-24-8Q-17 4-8 9", "#ffd9bc", 5)
      : k === 1
        ? many(
            10,
            (j) =>
              `<g transform="rotate(${36 * j})">${oval(0, -26, 11, 17, "#ffd75e", "#cc7735", 3)}</g>`,
          ) +
          dot(0, 0, 24, "#ad623f", "#90432d") +
          dot(-5, -5, 12, "#dc8b45")
        : line(
            "M0-31Q30-33 32-7L41 13Q29 29 14 15Q0 31-14 15Q-26 28-40 15Q-28-3-27-9Q-22-29 0-31Z",
            light,
            ink,
            4,
          ) +
          fill("M0-28Q-18-8-12 12Q0 24 12 11Q21-12 0-28", deep) +
          stroke("M-18-11L-21 0", "#ecf7ff", 5) +
          dot(0, 26, 7, "#ffdc68", "#9f652e");
  const bud =
    oval(0, -1, 18, 23, light, ink) +
    fill("M-21-6Q1 0 7 21Q-20 24-21-6", "#6fc276") +
    fill("M22-5Q-1-1-6 22Q14 30 22-5", "#438e68");
  return !amount ? bud : bloom;
}
export function potArt(b, i) {
  const n = b.water[i],
    want = wishes[b.goal]?.[i],
    [lit, deep, ink, pale] = palette[i];
  const leaves = side(
    () =>
      line("M1 33Q8-8 54 3Q48 37 1 33", "#7eb95d", edge, 3.4) +
      stroke("M5 30L41 11", "#c7ea75", 3),
  );
  const size = n ? Math.min(1, 0.56 + n * 0.14) : 0.68;
  const head =
    stroke("M0 35Q-5 5 0-25", edge, 9) +
    leaves +
    at(0, n ? -19 : -8, flowerArt(i, n), `scale(${size})`);
  const slots = beadSlots(b, i),
    count = slots.length;
  const beads = slots
    .map(({ x, extra, filled }) =>
      at(
        x,
        74,
        (extra ? dot(0, 1, 22, "#ffd5b3", "#e05f3b") : "") + beadArt(filled),
        `scale(${count >= 5 ? 0.82 : 0.98})`,
      ),
    )
    .join("");
  return at(
    pots[i],
    478,
    `<g data-dew-pot="${i}" data-water="${n}" data-want="${want ?? ""}">` +
      oval(0, 123, 128, 18, "#71364944") +
      `<g class="dew-growth">${head}</g>` +
      line(
        "M-118 25H118L101 106Q97 127 77 127H-77Q-101 127-104 105Z",
        deep,
        ink,
        5,
      ) +
      fill("M-112 35H111L94 100Q86 113 72 113H-72Q-88 113-94 100Z", lit) +
      rect(-129, 15, 258, 33, 14, lit, ink, 5) +
      stroke("M-113 25H108", pale, 5) +
      rect(-103, 52, 206, 45, 22, "#fff3d5", ink, 3) +
      beads +
      (count === 0
        ? stroke("M-24 75Q-15 85-7 75M7 75Q15 85 24 75", ink, 4)
        : "") +
      many(7, (j) => dot((j - 3) * 23, 108, 3.5, pale)) +
      "</g>",
  );
}
export function setupBlade(group, b, i, position = b.side[i]) {
  group
    .querySelector("[data-blade]")
    .setAttribute("transform", `rotate(${(position * slope * 180) / Math.PI})`);
  const bug = group.querySelector("[data-butterfly]");
  const awake = String(b.spring[i]);
  if (bug.dataset.awake !== awake) {
    bug.dataset.awake = awake;
    bug.innerHTML = `<g class="dew-wings">${wingBug(b.spring[i])}</g>`;
  }
}
