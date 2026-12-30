import { blossom, goldenPuff } from "./botany.js";
import { wishPlant } from "./nursery-wishes.js";
import { numberPlant } from "./nursery-number-art.js";
import { dot, oval, group as at, line, spark } from "./moon-art.js";
import { flowers, ripe } from "./seed-catalog.js";

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const ink = (d, c, w) => line(d, "none", c, w);
const solid = (d, c) => line(d, c, "none", 0);
const cream = "#fff8d9",
  dark = "#754037";
const svg = (art, view = "-60 -60 120 120", extra = "") =>
  `<svg viewBox="${view}" aria-hidden="true" ${extra}>${art}</svg>`;
export const waterFlowers = ["lotus", "waterlily", "boat"];
export const climbers = ["glory", "wisteria", "clematis", "grape"];
export function habitat(seed) {
  return waterFlowers.includes(seed)
    ? "pond"
    : seed === "cactus"
      ? "sand"
      : climbers.includes(seed)
        ? "vine"
        : "soil";
}
const drop = (x, y, s = 1, full = true) =>
  at(
    x,
    y,
    line(
      "M0-16C-3-10-12-2-12 5A12 12 0 002 16Q22 13 0-16Z",
      full ? "#33c9ff" : "#fff9db",
      full ? "#146d96" : "#ae6848",
      2.9,
    ) +
      (full
        ? oval(-4, 1, 2.5, 4.5, "white") +
          solid("M-7 9Q0 15 9 4Q7 15-1 14Q-7 13-7 9", "#168ed7")
        : ""),
    `scale(${s})`,
  );

function carrot() {
  return (
    line(
      "M1-7Q-17-22-10-25Q-4-28 0-14Q4-34 12-25Q17-20 4-8Q17-16 18-10Q18-4 7-4",
      "#78bb43",
      "#35623d",
      2,
    ) +
    line(
      "M-10-7Q-8-13 2-10Q13-8 12-1Q10 9-9 23Q-15 24-13 6Z",
      "#ff9133",
      "#8e472d",
      2.7,
    ) +
    solid("M7-6Q14 1-10 21Q8 11 11 1Z", "#e45922") +
    ink("M-7-4L-2-3M-9 4L-5 5", "#ffde93", 3) +
    ink("M2 6L5 7", "#c75227", 2.5)
  );
}
export const heartPetal = svg(
  line("M0 43C-96-18-22-70 0-25C22-70 96-18 0 43Z", "#ff7293", "#9c415a", 5) +
    ink("M-28-18Q-26-26-22-24", "#ffe6ee", 7),
);
export const parachute = svg(
  ink("M0 32Q-1 3 7-6", "#7c815b", 4) +
    oval(0, 36, 5, 13, "#a47b46", "#745338", 2) +
    many(9, (i) =>
      at(
        7,
        -4,
        ink("M0 0V-42", "#88a180", 5.6) +
          ink("M0 0V-42", "#fffde4", 4) +
          dot(0, -42, 3.4, cream),
        `rotate(${i * 20 - 80})`,
      ),
    ),
);
export const visitor = svg(
  `<g class="visitor-wing">${at(4, -19, oval(0, 0, 13, 23, "#c7efff", "#476f76", 3), "rotate(-22)") + at(23, -18, oval(0, 0, 12, 25, "#fffbda", "#476f76", 3), "rotate(49)")}</g>` +
    line("M39-4L55 1L39 9Z", dark, dark, 3) +
    oval(13, 4, 32, 23, "#ffd348", "#713e31", 3) +
    ink("M7-17Q14 4 5 24M25-14Q33 2 26 22", "#7e4934", 8) +
    ink("M-24-8L-46-31M-17-9L-10-33", dark, 3.2) +
    dot(-46, -31, 4, dark) +
    dot(-10, -33, 4, dark) +
    dot(-22, 3, 26, "#ffe77e", dark) +
    dot(-35, 3, 3.2, dark) +
    dot(-18, 3, 3.2, dark) +
    oval(-11, 11, 6, 3, "#ff9986") +
    ink("M-31 11Q-26 17-22 11", dark, 2.8),
  "-60 -54 120 108",
  'class="garden-visitor"',
);
export const carrotIcon = svg(carrot(), "-22 -29 44 55");
export const waterIcon = svg(drop(0, 0, 2.9));
export const flowerIcon = (k) => svg(blossom(k), "-57 -57 114 114");
export function drops(n, full = n) {
  return many(n, (i) => drop((i - (n - 1) / 2) * 13, 0, 0.44, i < full));
}
export function fruit(n) {
  return many(n, (i) =>
    at(
      (i - (n - 1) / 2) * 22,
      0,
      carrot(),
      `rotate(${(i - (n - 1) / 2) * 16}) scale(.79)`,
    ),
  );
}

function pot(kind, wet) {
  if (kind === "pond")
    return (
      line("M-52 5Q-44 47 0 47Q43 47 52 5Z", "#3fa99d", "#224e61", 3.3) +
      solid("M-47 13Q-9 36 48 11Q32 50 0 45Q-33 39-47 13", "#338293") +
      ink("M-42 20Q-27 35-11 34M17 34L23 32", "#bbe9d9", 3.2) +
      oval(0, 5, 53, 17, "#9ce5d8", "#225962", 3.3) +
      oval(0, 4, 47, 13, "#46cfea", "#337292", 2.6) +
      solid("M-43 4Q-15-9 39 4Q20-13-22-5Z", "#87f2fa") +
      `<g class="pond-rings">${oval(0, 5, 31, 7, "none", "#e5ffff", 1.6) + oval(0, 5, 20, 4, "none", "#e5ffff", 1.5)}</g>` +
      dot(33, 7, 2, "white") +
      dot(38, 4, 1.2, "white")
    );
  const clay = kind === "sand" ? "#ffbf73" : "#ed8553";
  return (
    line("M-39 9L-31 38Q-28 46 0 47Q28 46 31 38L39 9Z", clay, dark, 3.2) +
    solid("M-36 14Q-34 34-27 38Q-5 47 16 40Q26 36 27 19Z", "#fdae69") +
    solid("M-36 14Q-3 31 36 16L32 32Q13 37-30 29Z", "#b2553c77") +
    ink("M-28 26L-25 33", "#ffe6ab", 3.4) +
    line(
      "M-43 4Q-43-8 0-9Q43-8 43 4L42 14Q38 23 0 23Q-37 23-42 13Z",
      "#ffac69",
      dark,
      3,
    ) +
    oval(0, 4, 43, 13, "#ffc380", dark, 2.6) +
    oval(
      0,
      4,
      36,
      9.5,
      kind === "sand" ? "#edba75" : wet ? "#633d39" : "#925139",
      dark,
      2,
    ) +
    many(6, (i) =>
      oval(
        (i - 2.5) * 10,
        5 + Math.sin(i * 14) * 3,
        3,
        2,
        kind === "sand"
          ? i % 2
            ? "#fdf3d8"
            : "#c1794c"
          : wet
            ? "#8a5852"
            : "#bf7955",
      ),
    )
  );
}
export const emptyPotArt = svg(pot("soil", false), "-48 -14 96 67");
function leaf(side = 1, k = 1, x = 0, y = 0, a = 0) {
  return at(
    x,
    y,
    line(
      "M0 1Q-31 6-42-27Q-10-32 0 1Z",
      side === 1 ? "#77c352" : "#96d844",
      "#306548",
      2.7,
    ) +
      ink("M-2 0Q-22-17-33-19", "#419151", 2.4) +
      ink("M-18-20L-27-23", "#d3eb78", 2.8),
    `rotate(${a}) scale(${side * k} ${k})`,
  );
}
function pad(x, y, s, a) {
  return at(
    x,
    y,
    line(
      "M4 0L-20-7C-5-22 36-12 30 2C27 17-24 20-30 4Q-30-2-26-4Z",
      "#82ce61",
      "#257056",
      2.8,
    ) +
      ink("M3 0L20-4M3 0L5 9M3 0L-17 7", "#398b53", 1.6) +
      dot(14, 5, 3, "#b9fff8") +
      dot(13, 4, 1.4, "white"),
    `rotate(${a}) scale(${s})`,
  );
}
function support() {
  const wood = "M-26 3L-31-71M26 3L31-71M-36-23H36M-37-59H37";
  return (
    ink(wood, "#835139", 6) +
    ink(wood, "#efb850", 3.3) +
    ink(
      "M-20 5Q-39-5-23-19T-29-40T-26-63M23 5Q37-12 25-20T30-58",
      "#47803b",
      3.5,
    ) +
    leaf(-1, 0.44, -26, -30, -16) +
    leaf(1, 0.46, 27, -14, 12) +
    leaf(1, 0.42, -27, -46, 18)
  );
}
// Young plants should already be distinguishable on a crowded bench.
function leavesFor(id, progress) {
  const up = progress > 0.5;
  const scale = 0.51 + 0.49 * progress;
  if (waterFlowers.includes(id))
    return pad(-20, 0, 0.8, 10) + pad(22, 6, 0.67, -12);
  if (
    [
      "tulip",
      "hyacinth",
      "iris",
      "daffodil",
      "bells",
      "calla",
      "lily",
      "freesia",
    ].includes(id)
  ) {
    const blade =
      line("M0 3Q-29-7-28-47Q-12-43 0 3Z", "#78bd69", "#2c6d51", 2.4) +
      ink("M-2 0L-21-32", "#bfe06d", 2.6);
    return [-1, 1]
      .map(
        (side) =>
          at(0, 4, blade, `scale(${side * scale} ${scale}) rotate(-17)`) +
          (up ? at(0, 4, blade, `scale(${side * 0.69} .95) rotate(11)`) : ""),
      )
      .join("");
  }
  if (
    [
      "gold",
      "daisy",
      "cosmos",
      "dandelion",
      "cornflower",
      "lavender",
      "zinnia",
      "dahlia",
    ].includes(id)
  ) {
    const saw =
      line(
        "M-1 2L-18-1L-14-6L-29-5L-26-11L-42-12L-37-18L-47-28L-32-26L-33-31L-21-23L-21-28L-11-17L-9-21Z",
        "#90ce4b",
        "#35713f",
        2.4,
      ) + ink("M-2-1L-36-21", "#57964c", 2.2);
    return [-1, 1]
      .map(
        (side) =>
          at(
            0,
            4,
            saw,
            `scale(${scale * side} ${scale}) rotate(${up ? -4 : 12})`,
          ) + (up ? at(0, 3, saw, `scale(${0.67 * side} .72) rotate(32)`) : ""),
      )
      .join("");
  }
  if (["hearts", "cyclamen", "clover", "glory", "violet"].includes(id)) {
    const heart =
      line(
        "M0 0C-71 4-44-39-26-22C-37-44 7-54 0 0Z",
        "#51b481",
        "#23654d",
        2.4,
      ) + ink("M-2-2L-21-19", "#bde36b", 2.8);
    return (
      at(0, 4, heart, `scale(${scale})`) +
      at(0, 6, heart, `scale(${-scale} ${scale}) rotate(-7)`)
    );
  }
  return (
    leaf(1, scale, 0, 5, -7) +
    leaf(-1, scale, 0, 5, 4) +
    (up ? leaf(-1, 0.77, -1, -7, -22) + leaf(1, 0.7, -2, -7, 23) : "")
  );
}
function sprout(p) {
  if (flowers[p.seed].number != null && p.water) return numberPlant(p);
  const wish = wishPlant(p);
  if (wish) return wish;
  const spec = flowers[p.seed],
    type = habitat(p.seed),
    wet = type === "pond";
  const progress = p.water / spec.days,
    done = ripe(p);
  const top = done ? -44 : Math.round(-8 - 43 * progress);
  const upright =
    ink(`M0 4Q-6 ${top / 2} 0 ${top}`, "#295f46", 6) +
    ink(`M0 4Q-6 ${top / 2} 0 ${top}`, "#92ca4e", 2.5);
  const foliage = leavesFor(p.seed, progress);
  if (p.water === 0)
    return (
      (wet ? pad(22, -1, 0.68, -14) : "") +
      at(
        -2,
        -5,
        oval(0, 0, 12, 9, "#74392e", "#502c2a", 2.9) +
          ink("M0-5Q-6-4-6 0", "#eeb274", 3.6),
        "rotate(-28)",
      ) +
      at(
        -15,
        -36,
        ink("M0 19V34", "#815439", 5) +
          dot(0, 0, 23, cream, "#a86b3e", 2.8) +
          at(0, 0, blossom(p.seed), "scale(.36)"),
        "rotate(-10)",
      )
    );
  if (type === "sand")
    return done
      ? at(0, -34, blossom(p.seed), "scale(.95)")
      : at(
          0,
          1,
          oval(0, -20, 18, 26, "#99d45c", "#32734f", 3) +
            ink("M0 4V-44M-8-13L-12-17M9-26L14-32", "#467849", 2.6) +
            (progress >= 0.5
              ? oval(18, -28, 10, 15, "#94cc54", "#2c7049", 2.8)
              : "") +
            (progress > 0.65 ? dot(-4, -45, 7, "#ff7fa3", "#ab3d5f") : ""),
          `scale(${0.52 + progress * 0.6})`,
        );
  let head = "";
  if (done)
    head = at(
      0,
      p.seed === "waterlily" ? -23 : top,
      blossom(p.seed),
      wet ? "scale(1.05)" : "scale(.93)",
    );
  else if (p.seed === "dandelion")
    head = at(0, -34, goldenPuff(), "scale(.68)");
  else if (p.water === spec.days - 1) {
    head = at(
      0,
      top,
      oval(0, 0, 15, 21, wet ? "#ff95bc" : "#ffe197", "#a44c50", 2.6) +
        at(0, -3, blossom(p.seed), "scale(.37)") +
        line(
          "M-20 0Q-3 3 0 13Q5 1 20 0Q12 32-3 23Q-19 20-20 0",
          "#7bc85b",
          "#39784b",
          2.2,
        ),
    );
  } else head = leaf(-1, 0.47, 0, top + 5, -24) + leaf(1, 0.46, 0, top + 4, 28);
  return upright + foliage + head;
}

export function plantArt(p, { today = "", rest = false, detail = false } = {}) {
  const type = habitat(p?.seed);
  const ready = ripe(p);
  const shadow = oval(0, 41, 46, 10, "#78351c51");
  const crown = p ? sprout(p) : "";
  const food = ready ? flowers[p.seed].yieldCount : 0;
  const face =
    p && !detail
      ? at(
          0,
          32,
          ready
            ? oval(0, 0, food * 10 + 9, 15, "#fff7c8", "#b26933", 2.5) +
                at(0, 0, fruit(food), "scale(.86)")
            : oval(0, 0, 31, 10, cream, dark, 1.8) +
                at(0, 0, drops(flowers[p.seed].days, p.water), "scale(.89)"),
        )
      : ink(
          "M-12 30Q-9 36-5 30M5 30Q9 36 12 30",
          type === "pond" ? "#e1ffff" : "#91493d",
          2.9,
        );
  const mark =
    !detail && p && !ready
      ? rest
        ? at(
            40,
            -31,
            dot(0, 0, 13, "#496796", cream, 2.1) +
              solid("M-1-9A9 9 0 1 0 9 2Q-2 4-1-9", "#ffe577"),
          )
        : '<g class="thirst-mark">' +
          at(
            41,
            -34,
            dot(0, 0, 18, "#edffff", "#287d95", 2.3) + drop(0, -1, 0.85),
          ) +
          "</g>"
      : "";
  return svg(
    shadow +
      (type === "vine" ? support() : "") +
      pot(type, !!today && p?.last === today) +
      `<g class="plant-foliage">${crown}</g>` +
      face +
      mark +
      (ready && !detail ? at(-46, -55, spark(0, 0), "scale(.49)") : ""),
    "-66 -98 132 154",
    'class="pot-picture"',
  );
}

export const wateringCan = svg(
  ink("M-29 0Q-61-21-29-30L9-25Q35-23 29 9", "#245975", 10) +
    ink("M-29 0Q-61-21-29-30L9-25Q35-23 29 9", "#77e3e6", 4.5) +
    line("M7 6L39-20L44-13L17 27", "#65ced6", "#245975", 3.4) +
    at(
      41,
      -16,
      line("M-8-12Q4-12 7 0L5 14Q-3 10-8-12", "#ffbf43", "#8d5936", 3),
      "rotate(-18)",
    ) +
    line(
      "M-35-14H18L22 20Q21 31-10 32Q-39 32-38 20Z",
      "#51c5cf",
      "#245975",
      3.5,
    ) +
    solid("M-35 13Q-12 26 17 11L19 22Q13 32-20 29Q-39 27-35 13", "#2298b5") +
    oval(-9, -14, 27, 7, "#a3f8ea", "#245975", 3) +
    oval(-9, -14, 21, 3.7, "#2485a1") +
    ink("M-29-2L-30 9", "#cff7eb", 3.5) +
    at(-8, 11, drop(0, 0, 0.75)),
  "-56 -43 112 83",
);
export const albumArt = svg(
  line(
    "M-39-40H34Q41-40 41-30V37H-35Q-45 37-45 29V-33Q-45-40-39-40",
    "#c77748",
    "#734337",
    4,
  ) +
    line("M-36 28H38V41H-36Q-47 34-36 28", cream, "#734337", 4) +
    ink("M-27-36V26", "#ffc873", 4) +
    dot(4, -5, 25, "#ffebc1", "#783d38", 2.4) +
    at(4, -5, blossom("cosmos"), "scale(.42)") +
    line("M7 35V53L16 45L25 53V35", "#e76a66", "#813947", 2.3),
  "-53 -48 106 106",
);
export const basket = svg(
  ink("M-37 10Q-35-52 3-45Q39-39 37 12", dark, 9) +
    ink("M-37 10Q-35-52 3-45Q39-39 37 12", "#f2b957", 4) +
    at(-14, -6, carrot(), "rotate(-28) scale(1.25)") +
    at(11, -8, carrot(), "scale(1.46)") +
    line("M-48-2H48L37 36Q0 48-37 36Z", "#f9b854", dark, 3.8) +
    ink(
      "M-40 11Q0 20 40 11M-37 24Q0 32 37 24M-19 6L-15 38M18 6L14 38",
      "#c77c36",
      3,
    ) +
    line("M-49-5Q0 0 49-5V5Q0 11-49 5Z", "#ffdc76", dark, 3.6),
  "-55 -53 110 101",
);
export function envelope(seed) {
  const color =
    {
      rainbow: "#f597cc",
      moon: "#baa8f8",
      apple: "#ff8776",
      strawberry: "#ff90a6",
      banana: "#ffd24a",
      grape: "#c7a9f7",
    }[seed] ??
    {
      pond: "#83e4eb",
      vine: "#b0df82",
      soil: "#ffbc68",
      sand: "#ff9279",
    }[habitat(seed)];
  return svg(
    line(
      "M-37-46H37L45-33L43 41Q43 48 36 48H-36Q-43 48-43 41L-45-33Z",
      "#fff7d5",
      "#935234",
      3.6,
    ) +
      line("M-37-46H37L45-33H-45Z", color, "#935234", 3.4) +
      line("M-43 31H43V42L37 48H-37L-43 42Z", color, "#935234", 2.7) +
      at(0, -1, blossom(seed), "scale(.64)") +
      at(0, 39, drops(flowers[seed].days, 0), "scale(.88)"),
    "-50 -51 100 103",
  );
}
export const stand = svg(
  oval(0, 20, 45, 13, "#a15e3133") +
    `<ellipse cy="19" rx="43" ry="13" fill="none" stroke="#93522977" stroke-dasharray="6 7" stroke-width="2.5"/>`,
  "-66 -98 132 154",
  'class="pot-picture"',
);
export const plusIcon = svg(
  dot(0, 0, 34, "#ffe484", "#92643e") + ink("M0-16V16M-16 0H16", "#895338", 9),
  "-40 -40 80 80",
);
export const nextIcon = svg(
  ink("M-11-24L14 0L-11 24", "#426b60", 11),
  "-33 -35 66 70",
);
export const undoIcon = svg(
  ink("M-31-14H8Q37-14 37 8T11 31H-9M-13-34L-34-14L-13 6", "#486c69", 9),
  "-50 -45 100 90",
);

export function glassHouse() {
  const fern = (side) =>
    at(
      side > 0 ? 10 : 1190,
      0,
      ink("M5-18Q189 63 20 267Q-47 368 45 452", "#4e813e", 11) +
        many(12, (i) =>
          leaf(
            i % 2 ? 1 : -1,
            0.9 + Math.sin(i) * 0.34,
            59 + Math.cos(i * 0.42) * 18,
            39 + 21 * i,
            i % 2 ? -39 : 79,
          ),
        ) +
        many(8, (i) => leaf(1, 0.92, 152 + i * 38, 6, -42)) +
        at(49, 74, blossom("poppy"), "scale(.48)") +
        at(19, 120, blossom("daisy"), "scale(.38)") +
        at(151, 37, blossom("primrose"), "scale(.35)"),
      `scale(${side} 1)`,
    );
  return `<svg class="nursery-scene" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
    <defs>
     <linearGradient id="houseSky" x2="0" y2="1">
      <stop stop-color="#8fdacf"/><stop offset=".52" stop-color="#fbe9a4"/><stop offset="1" stop-color="#c6df93"/>
     </linearGradient>
     <linearGradient id="houseWalk" x2="0" y2="1">
      <stop stop-color="#c3b188"/><stop offset=".7" stop-color="#efb670"/><stop offset="1" stop-color="#98664a"/>
     </linearGradient>
    </defs>
    <rect width="1200" height="700" fill="url(#houseSky)"/>
    ${dot(831, 115, 91, "#fff9b8") + dot(831, 115, 119, "#fff6be55")}
    ${many(4, (i) =>
      at(
        165 + i * 317,
        118 - i * 13,
        solid(
          "M-104 4Q-91-26-47-19Q-20-58 21-24Q43-32 63-14Q98-14 99 4Z",
          "#fffce1bb",
        ),
      ),
    )}
    ${
      solid("M0 280Q211 66 488 232Q707 345 919 153L1200 236V700H0", "#97c77c") +
      solid("M0 232Q253 323 453 246T874 243T1200 268V700H0", "#75b982")
    }
    ${many(8, (i) => ink(`M${i * 197 - 87} 0L${i * 164 + 26} 388`, "#467a6a", 12))}
    ${
      ink("M-10 168H1220M0 303H1200M0 216Q601-143 1200 216", "#3f795f", 14) +
      ink("M-10 162H1220M0 297H1200M0 214Q601-148 1200 213", "#dff1ac", 4)
    }
    <rect y="315" width="1200" height="385" fill="url(#houseWalk)"/>
    ${many(9, (i) => ink(`M0 ${327 + i * i * 6}H1200`, "#925c493f", 4))}
    ${solid("M25 49H1175L728 84L533 79Z", "#e8ffbb60")}
    ${fern(1) + fern(-1)}
    ${many(5, (i) => at(592 + (i % 2 ? 13 : -11), 395 + 65 * i, leaf(i % 2 ? 1 : -1, 0.48, 0, 0, 35), "rotate(30)"))}
    ${at(604, 169, ink("M0-160V-33", "#875c35", 4) + spark(0, -18))}
  </svg>`;
}
