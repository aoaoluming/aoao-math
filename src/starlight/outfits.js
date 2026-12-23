import { path, at, dot, pair, glint, milk, ink, gold } from "./marks.js";

import { seam, shade, stitched } from "./notions.js";

const button = (x, y) =>
  dot(x, y, 3.4, gold, ink) + dot(x - 1, y - 0.8, 1, milk);
const bows = (x, y, s, c) =>
  at(
    x,
    y,
    s,
    pair(path("M0-2Q22-18 16 1Q21 15 0 3Z", c) + seam("M4 0H9", milk, 1.6)) +
      button(0, 0),
  );
const pip = (x, y, k, c) =>
  at(
    x,
    y,
    k,
    path("M0-7Q8-14 8-4Q18 2 7 6Q4 14-2 8Q-13 11-9 3Q-16-7-6-6Q-4-12 0-7Z", c) +
      dot(0, 0, 4, gold, ink),
  );

// All 40 cuts use the same collar pivot (128,195) and leave space below the
// chin for a necklace. Embroidery follows the fabric when the rabbit moves.
export function garment(o) {
  const { theme: t, color: c, trim: a, cut } = o;
  // Reserve the upper centre for a pendant. Keep a small patch on the
  // bib of trousers, where there is less room before the two legs split.
  const badge = (x, y, k) =>
    at(
      x,
      x === 0 ? Math.max(33, y) : y,
      x === 0 && cut === 2 ? Math.min(k, 0.6) : k,
      t.icon,
    );
  const bias = seam("M-38 0Q0 19 38 0", a, 5);
  const patch = badge(0, 36, 0.78);
  const f = [winter, sky, sweets, garden, festival, woodland, sea, concert][
    t.family
  ];
  const fabric = f({ cut, c, a, t, badge, patch, bias });
  return at(128, 195, 1, fabric);
}

function winter({ cut, c, a, badge, patch, bias }) {
  let shape;
  switch (cut) {
    case 0:
      shape =
        path(
          "M-38-4Q0 9 38-4L45 18Q57 25 78 49Q63 61 43 56Q27 68 0 59Q-27 68-43 56Q-63 61-78 49Q-57 25-45 18Z",
          c,
        ) +
        pair(
          shade("M24 23L42 56L29 58Z") +
            path("M27 23L43 53M40 23L58 48", "none", a, 2),
        ) +
        path(
          "M-73 43Q-56 52-39 48Q-17 58 0 49Q17 58 39 48Q56 52 73 43L78 50Q62 60 43 56Q25 68 0 59Q-25 68-43 56Q-62 60-78 50Z",
          milk,
        ) +
        seam("M-46 16Q0 31 46 16", a, 5) +
        bias +
        pair(glint(23, 34, 6) + dot(54, 38, 2.6, milk)) +
        patch;
      break;
    case 1:
      shape =
        path("M-44-4Q0 3 44-4L57 42Q45 52 0 52Q-45 52-57 42Z", c) +
        path("M-47 42Q0 49 47 42V52Q0 58-47 52Z", a) +
        pair(
          path("M0 14L25-5L36 7L21 11L27 18L0 29Z", a) +
            seam("M26 40L42 32", milk, 4),
        ) +
        seam("M0 15V51", ink, 3) +
        seam("M0 16V47", milk, 1.4) +
        badge(-19, 30, 0.65) +
        dot(0, 27, 3, gold, ink);
      break;
    case 2:
      shape =
        path(
          "M-38-5L-28 13H28L38-5L46 0L40 21Q55 38 56 56L8 59L0 45L-8 59L-56 56Q-55 38-40 21L-46 0Z",
          c,
        ) +
        pair(
          path("M21 14L29-4L40-4L33 17Z", a) +
            dot(27, 16, 3, gold, ink) +
            path("M8 50L56 47L58 56L8 59Z", a) +
            seam("M31 26Q32 38 47 38"),
        ) +
        path("M-18 20H18V38Q0 53-18 38Z", a) +
        stitched("M-14 22H14V36Q0 47-14 36Z") +
        badge(0, 31, 0.6);
      break;
    case 3:
      shape =
        path(
          "M-31-2Q0 10 31-2Q47 22 70 38L58 47Q26 42 0 57Q-27 42-58 47L-70 38Q-47 22-31-2Z",
          c,
        ) +
        pair(
          path("M0 7Q23 34 66 37L54 44Q18 44 0 21", a) +
            seam("M8 26L22 46M32 37L42 45", milk, 2.4) +
            dot(54, 47, 5, gold, ink),
        ) +
        dot(0, 54, 6, a, ink) +
        badge(0, 34, 0.75);
      break;
    case 4:
      shape =
        path(
          "M-40-4Q0 8 40-4L44 14C90 38 56 64 39 55Q15 68 0 55Q-15 68-39 55C-56 64-90 38-44 14Z",
          c,
        ) +
        pair(
          path("M6 25Q44 16 65 43Q45 60 24 50Q40 43 6 25", a) +
            shade("M6 25Q57 41 43 52Q27 52 14 45Z"),
        ) +
        path("M-24 25Q0 11 24 25Q32 55 0 60Q-32 55-24 25Z", c) +
        stitched("M-21 33Q-17 54 0 55Q17 54 21 33") +
        bias +
        patch;
  }

  return shape;
}

function sky({ cut, c, a, badge, patch, bias, t }) {
  const stars = pair(glint(26, 36, 5) + glint(38, 29, 3, a));
  switch (cut) {
    case 0:
      return (
        pair(
          path(
            "M31 26Q55 2 81 7L68 18L86 21L68 32L79 40Q53 44 31 32Z",
            t.colors[3],
          ) + seam("M50 25L69 15M50 30L70 27", milk, 2.3),
        ) +
        path(
          "M-37-3Q0 9 37-3L44 18Q47 29 72 48L46 48L36 58L22 54L0 66L-22 54L-36 58L-46 48H-72Q-47 29-44 18Z",
          c,
        ) +
        pair(path("M8 25Q36 30 61 44L39 43L35 51L24 46L0 60Z", a, "none")) +
        path("M-27 23Q0 17 27 23L15 47L0 60L-15 47Z", c) +
        bias +
        stars +
        patch
      );
    case 1:
      return (
        path(
          "M-45-2Q0 9 45-2L42 31L54 51L10 56L0 45L-10 56L-54 51L-42 31Z",
          c,
        ) +
        pair(
          path("M0 12L27-4L36 10L13 33H0", a) +
            path("M34-4L59 4L51 18L37 14Z", milk) +
            button(19, 40),
        ) +
        path("M-46 30Q0 39 46 30V38Q0 47-46 38Z", t.base) +
        badge(0, 28, 0.72)
      );
    case 2:
      return (
        path("M-39-5Q0 5 39-5L47 14L53 57H9L0 42L-9 57H-53L-47 14Z", c) +
        path("M-38-4Q0 22 38-4L36 18H-36Z", milk) +
        pair(
          path("M13 38L49 31L52 43L15 48Z", a) + seam("M19 42L46 37", gold, 2),
        ) +
        bias +
        badge(0, 27, 0.71)
      );
    case 3:
      return (
        path("M-33-2Q0 7 33-2L72 55Q43 61 0 46Q-43 61-72 55Z", a) +
        pair(
          path("M0 4L35-4Q45 23 69 44Q46 61 6 34Z", c) +
            seam("M9 31Q43 56 61 43", milk) +
            glint(38, 32, 5),
        ) +
        path("M-9 23L0 33L9 23L0 55Z", gold) +
        badge(0, 20, 0.66)
      );
    case 4:
      return (
        path(
          "M-39-3Q0 6 39-3L38 19Q60 27 76 43Q25 65-61 55L-74 41L-42 18Z",
          c,
        ) +
        path("M-59 34Q-15 17 61 27Q39 47-61 55L-74 41Z", a) +
        path("M-37 22Q19 18 75 43L61 56Q-12 44-37 22Z", t.colors[3]) +
        stitched("M-40 23Q-21 41 58 53") +
        bias +
        stars +
        patch
      );
  }
}

function sweets({ cut, c, a, patch, badge, t }) {
  const frosting = path(
    "M-35 4Q0 12 35 4V17Q28 23 22 16Q14 30 6 19Q0 34-10 18Q-20 26-25 15Q-32 20-35 14Z",
    milk,
  );
  const sprinkles = pair(
    seam("M31 36L36 31M49 43L54 45", milk, 3.5) +
      seam("M20 40L22 44M41 40L44 37", a, 3.5),
  );
  switch (cut) {
    case 0:
      return (
        path(
          "M-38-4Q0 6 38-4L43 17Q70 23 73 49Q58 63 0 63Q-58 63-73 49Q-70 23-43 17Z",
          c,
        ) +
        path(
          "M-69 40Q-36 55 0 51Q35 56 69 40L72 49Q64 58 53 54Q41 65 30 58Q15 68 0 59Q-15 68-30 58Q-41 65-53 54Q-64 58-72 49Z",
          milk,
        ) +
        frosting +
        sprinkles +
        patch
      );
    case 1:
      return (
        path("M-38-5L0 4L38-5Q59 20 49 50L10 54L-51 47L-48 12Z", milk) +
        path("M-35-4L16 13L16 52L-50 47L-51 14Z", c) +
        pair(button(9, 21) + button(9, 35)) +
        seam("M-34-2L18 14V50", a, 4) +
        badge(-26, 33, 0.66)
      );
    case 2:
      return (
        path(
          "M-27-1L-19 8H19L27-1L35 0L29 19Q56 21 63 45Q51 56 40 51Q34 66 18 57Q1 69-13 58Q-38 65-40 51Q-59 57-63 45Q-57 23-29 19L-35 0Z",
          milk,
        ) +
        path("M-25 9H25V19L48 44Q0 64-48 44L-25 19Z", c) +
        path("M-30 17H30V23H-30Z", a) +
        pair(bows(31, 20, 0.6, a)) +
        patch
      );
    case 3:
      return (
        path(
          "M-36 0Q0 5 36 0Q76 31 54 42Q56 52 40 50Q32 62 19 55Q0 65-19 55Q-32 62-40 50Q-56 52-54 42Q-76 31-36 0Z",
          c,
        ) +
        pair(
          stitched("M41 16Q77 47 16 49") +
            dot(32, 36, 4, a, ink) +
            dot(24, 25, 3, a, ink),
        ) +
        frosting +
        patch
      );
    case 4:
      return (
        path("M-36-4Q0 8 36-4L44 24L62 52Q0 74-62 52L-44 24Z", c) +
        path("M-41 16H41L69 38Q34 54 0 43Q-34 54-69 38Z", t.colors[2]) +
        path("M-42 11H42L58 29Q0 37-58 29Z", c) +
        frosting +
        pair(dot(31, 38, 4, milk, ink)) +
        badge(0, 35, 0.75)
      );
  }
}

function garden({ cut, c, a, patch, badge, bias, t }) {
  const petals = pair(
    path("M3 16Q64 7 78 52Q46 55 24 42Q48 50 36 62Q6 57 3 16Z", a) +
      seam("M14 24Q40 25 62 43", milk, 2.6) +
      pip(35, 40, 0.61, t.colors[4]),
  );
  const lace = pair(
    path("M1 10Q13 1 38-1L46 10Q43 21 34 15Q32 25 24 20Q15 29 7 19Z", milk) +
      button(28, 10),
  );
  switch (cut) {
    case 0:
      return (
        path("M-34-5Q0 11 34-5L52 34Q0 68-52 34Z", c) +
        petals +
        path("M-23 21Q0 8 23 21Q26 50 0 64Q-26 50-23 21Z", c) +
        bias +
        patch
      );
    case 1:
      return (
        path("M-37-3Q0 7 37-3L57 47Q28 55 0 50Q-26 55-57 47Z", c) +
        path(
          "M-56 40Q0 55 56 40Q60 57 42 51Q37 64 24 53Q17 65 5 56Q-9 65-22 54Q-34 65-45 52Q-57 58-56 40Z",
          a,
        ) +
        pair(seam("M21 9L29 42", milk, 2.1) + dot(39, 35, 4, gold, ink)) +
        lace +
        badge(0, 33, 0.72)
      );
    case 2:
      return (
        path(
          "M-35 1L-22 12H22L35 1L44 13L37 21Q57 27 52 52L12 57L0 44L-12 57L-52 52Q-57 27-37 21L-44 13Z",
          c,
        ) +
        pair(
          path("M31-4H40L26 20H16Z", a) +
            path("M9 45Q33 46 52 40L56 52L12 58Z", a) +
            button(24, 17) +
            pip(35, 32, 0.75, milk),
        ) +
        path("M-25 13Q0 9 25 13L20 33Q0 48-20 33Z", t.colors[3]) +
        badge(0, 26, 0.68)
      );
    case 3:
      return (
        pair(
          path("M-8 5Q25-5 38 5Q64 12 72 50Q31 55-2 27Z", a) +
            seam("M13 16Q42 25 63 44M25 24L43 23M38 32L42 43", milk),
        ) +
        path("M-32 0Q0 9 32 0Q48 28 0 64Q-48 28-32 0Z", c) +
        seam("M0 7V58M0 26L21 15M0 35L-20 22M0 47L14 39", a, 3.5) +
        badge(0, 31, 0.78)
      );
    case 4:
      return (
        path(
          "M-37-3Q0 10 37-3L44 17L82 43Q36 59 0 58Q-36 59-82 43L-44 17Z",
          c,
        ) +
        pair(
          path("M3 21Q50 13 71 52Q46 62 0 43", t.colors[3]) +
            path("M3 21Q30 12 51 55Q18 66 0 40", a) +
            pip(51, 39, 0.61, c),
        ) +
        path("M-21 17Q0 23 21 17Q35 53 0 64Q-35 53-21 17Z", c) +
        bias +
        patch
      );
  }
}

function festival({ cut, c, a, patch, badge, t }) {
  const cloud = pair(
    path("M-1 9Q18-2 41 0Q67 9 52 18Q42 24 34 17Q36 32 21 28Q9 26-1 9Z", a) +
      seam("M4 11Q23-4 48 9Q55 16 44 14M15 12Q17 23 26 18", milk, 2.4),
  );
  const loop = (x, y) =>
    at(x, y, 0.88, pair(path("M0 0C18-13 21 12 0 0Z", gold)) + button(0, 0));
  switch (cut) {
    case 0:
      return (
        path("M-39-3L0 5L39-3L45 18L78 51Q0 76-78 51L-45 18Z", c) +
        pair(
          path("M24 19Q37 38 34 61L66 55L42 17Z", t.colors[3]) +
            seam("M38 30L50 54M46 32L59 51", gold, 2.4),
        ) +
        seam("M-70 48Q0 67 70 48", gold, 3) +
        cloud +
        patch
      );
    case 1:
      return (
        path("M-42-3Q0 12 42-3L54 41Q47 58 6 52L0 46L-6 52Q-47 58-54 41Z", c) +
        path("M-44-2Q0 5 42-2L46 7Q6 7-2 22L-2 48Q-33 55-49 44", a) +
        seam("M-45 41Q-27 49-6 45V19Q8 3 42 3", gold, 2.7) +
        loop(0, 20) +
        loop(0, 34) +
        badge(-24, 31, 0.66)
      );
    case 2:
      return (
        path(
          "M-32-4L0 4L32-4L43 16C69 26 64 58 29 56Q8 60 0 42Q-8 60-29 56C-64 58-69 26-43 16Z",
          c,
        ) +
        pair(
          path("M11 47L52 44L48 57L14 58Z", a) +
            seam("M25 21Q40 32 34 44M34 19Q50 29 48 39", a, 2.8),
        ) +
        path("M-43 10Q0 17 43 10L47 23Q0 29-47 23Z", a) +
        badge(0, 24, 0.79)
      );
    case 3:
      return (
        path(
          "M-31-5L0 4L31-5L76 43Q69 59 46 49Q30 60 17 46Q8 51 0 61Q-8 51-17 46Q-30 60-46 49Q-69 59-76 43Z",
          c,
        ) +
        pair(
          path("M3 12Q13 50 36 45Q57 40 42 27Q28 21 31 35Q18 35 12 12Z", a) +
            button(58, 42),
        ) +
        seam("M-34-1Q0 17 34-1", gold, 5) +
        badge(0, 31, 0.8)
      );
    case 4:
      return (
        pair(
          path("M31-4Q37 9 81 29Q78 42 59 48L35 25Z", t.colors[1]) +
            seam("M64 26L53 38M72 30L60 42", gold),
        ) +
        path("M-31-3Q0 7 31-3L37 14L67 58Q0 68-67 58L-37 14Z", c) +
        pair(
          path("M1 14Q34 9 36 17L56 52Q29 52 1 27Z", t.colors[2]) +
            seam("M27 30L47 55", gold, 3),
        ) +
        path("M-35 13L0 22L35 13L37 21L0 31L-37 21Z", t.colors[1]) +
        badge(0, 38, 0.78)
      );
  }
}

function woodland({ cut, c, a, patch, badge, bias, t }) {
  const pocket =
    path("M25 29H47L45 41Q35 50 25 41Z", a) +
    stitched("M28 32H43L42 39Q34 44 28 39Z");
  const check =
    pair(seam("M17 10V48M35 14V45", t.colors[3], 4)) +
    seam("M-45 22H45M-46 37H47", t.colors[3], 4);
  switch (cut) {
    case 0:
      return (
        path(
          "M-36-5Q0 9 36-5L42 18Q80 42 57 52Q28 66 0 58Q-28 66-57 52Q-80 42-42 18Z",
          c,
        ) +
        path("M-31 22Q0 28 31 22L44 55Q0 65-44 55Z", a) +
        pair(
          path(
            "M3 16Q43 13 59 31Q63 39 49 35Q42 47 31 37Q23 44 11 34Z",
            t.colors[3],
          ) + seam("M23 25L38 32M37 22L50 29", milk),
        ) +
        bias +
        badge(0, 37, 0.78)
      );
    case 1:
      return (
        path("M-36-5Q0 7 36-5L51 19L53 47Q0 62-53 47L-51 19Z", c) +
        check +
        seam("M0 12V51", ink, 5) +
        pair(pocket + path("M0 14L27-5L39 7L22 20Z", a)) +
        button(0, 23) +
        button(0, 37) +
        badge(-18, 24, 0.62)
      );
    case 2:
      return (
        path(
          "M-37 4L-24 16H24L37 4L48 15L43 25L58 49Q37 61 12 56L0 43L-12 56Q-37 61-58 49L-43 25L-48 15Z",
          c,
        ) +
        pair(
          path("M14 14L26-3H38L23 21Z", t.colors[3]) +
            button(23, 14) +
            path("M19 26L41 24L53 42Q25 56 19 26Z", a) +
            seam("M25 30L40 28", milk),
        ) +
        path("M-21 13H21L16 39H-16Z", a) +
        badge(0, 26, 0.68)
      );
    case 3:
      return (
        path(
          "M-31-4Q0 5 31-4L73 33L59 47L42 42L34 55L19 49L0 61L-19 49L-34 55L-42 42L-59 47L-73 33Z",
          c,
        ) +
        pair(
          path("M5 9Q42 0 65 32L53 38Q22 38 5 9Z", a) +
            seam("M10 12L56 34M34 23L47 20M31 22L35 31", milk),
        ) +
        stitched("M-34 43L0 55L34 43") +
        patch
      );
    case 4:
      return (
        path(
          "M-39-3Q0 7 39-3L41 17L73 44Q63 58 47 53Q33 63 18 55Q0 65-18 55Q-33 63-47 53Q-63 58-73 44L-41 17Z",
          c,
        ) +
        check +
        path(
          "M-65 35Q0 53 65 35L71 43Q54 51 45 44Q31 58 15 47Q0 59-15 47Q-31 58-45 44Q-54 51-71 43Z",
          a,
        ) +
        seam("M-42 16Q0 29 42 16", t.base, 5) +
        pair(bows(37, 23, 0.6, t.colors[2])) +
        badge(0, 31, 0.76)
      );
  }
}

function sea({ cut, c, a, badge, patch, bias, t }) {
  const bubbles = pair(dot(31, 37, 4, milk, ink) + dot(39, 30, 2.6, milk));
  switch (cut) {
    case 0:
      return (
        pair(
          path("M25 30Q52 25 79 53Q45 65 25 47", t.colors[3]) +
            seam("M32 36Q57 40 66 50M29 40L57 54"),
        ) +
        path("M-41-4Q0 11 41-4L47 20Q50 48 0 61Q-50 48-47 20Z", c) +
        path(
          "M-44 14Q-33 34-21 20Q-8 40 0 23Q8 40 21 20Q33 34 44 14L42 28Q33 43 22 34Q7 50 0 39Q-7 50-22 34Q-33 43-42 28Z",
          a,
        ) +
        bias +
        patch
      );
    case 1:
      return (
        path("M-42-3Q0 5 42-3L54 45Q0 62-54 45Z", milk) +
        seam("M-50 38Q0 51 50 38M-45 31Q0 44 45 31", c, 3.8) +
        path("M-37-4L0 8L37-4L49 11L0 32L-49 11Z", c) +
        seam("M-40 9L0 25L40 9", milk) +
        path("M-8 18L-14 42L0 36L14 42L8 18Z", a) +
        badge(0, 21, 0.68)
      );
    case 2:
      return (
        path(
          "M-38-3Q0 5 38-3L45 14L51 53H13L0 39L-13 53H-51L-45 14Z",
          t.colors[1],
        ) +
        pair(
          path("M13 8L38-3L46 16L33 27L45 46H27L16 33Z", c) +
            seam("M33 8L21 27L33 40", milk, 3),
        ) +
        seam("M0 3V40", milk, 3) +
        badge(0, 24, 0.75)
      );
    case 3:
      return (
        path(
          "M-36-4Q0 8 36-4Q80 21 57 39Q53 52 36 48Q20 65 0 55Q-20 65-36 48Q-53 52-57 39Q-80 21-36-4Z",
          c,
        ) +
        pair(
          path("M8 8Q67 14 53 38Q36 47 8 8Z", a) +
            seam("M14 17L33 45M9 19L18 51", a, 4) +
            dot(41, 30, 4, milk, ink),
        ) +
        bias +
        badge(0, 32, 0.78)
      );
    case 4:
      return (
        path(
          "M-39-4Q0 10 39-4L45 17Q54 35 81 32Q79 58 54 51Q37 70 12 57Q-20 69-41 54Q-63 65-78 41Q-59 48-43 13Z",
          c,
        ) +
        path(
          "M-63 38Q-35 13-4 31Q35 52 60 28Q38 61 4 47Q-42 29-63 48Z",
          t.colors[3],
        ) +
        seam("M-69 45Q-33 21 4 39Q39 59 68 33", milk, 4) +
        bubbles +
        bias +
        patch
      );
  }
}

function concert({ cut, c, a, badge, bias, patch, t }) {
  const lights = pair(
    dot(29, 42, 3, gold, ink) + glint(41, 32, 6) + glint(54, 42, 4),
  );
  switch (cut) {
    case 0:
      return (
        path(
          "M-38-4Q0 8 38-4L40 19L75 45L61 56L34 53L19 61L0 57L-19 61L-34 53L-61 56L-75 45L-40 19Z",
          c,
        ) +
        pair(
          path("M9 22L40 15L61 49L29 44L22 54Z", a) +
            shade("M10 23L40 18L20 52Z"),
        ) +
        path("M-43 12Q0 27 43 12L43 20Q0 33-43 20Z", t.colors[1]) +
        lights +
        patch
      );
    case 1:
      return (
        path("M-38-4Q0 7 38-4L51 45L32 62L0 31L-32 62L-51 45Z", c) +
        path("M-20 0Q0 7 20 0L0 39Z", milk) +
        pair(
          path("M37-3L22 0L2 39L35 21L27 14L42 9Z", a) +
            button(12, 37) +
            button(26, 47),
        ) +
        bows(0, 11, 0.86, t.base) +
        badge(-28, 27, 0.56)
      );
    case 2:
      return (
        path(
          "M-35 0Q0 10 35 0L48 14L63 49L13 58L0 43L-13 58L-63 49L-48 14Z",
          c,
        ) +
        pair(
          path("M20 28L49 22L59 40L28 45Z", a) +
            seam("M25 33L49 28", milk, 2.6) +
            seam("M18 51L55 45", t.base, 3),
        ) +
        path("M-43 10Q0 18 43 10L49 21Q0 31-49 21Z", t.colors[1]) +
        badge(0, 26, 0.7)
      );
    case 3:
      return (
        path(
          "M-33-4Q0 6 33-4L84 49L51 39L57 59L13 45L0 61L-13 45L-57 59L-51 39L-84 49Z",
          c,
        ) +
        pair(
          path("M3 9L29 0L62 35L37 26L45 47L12 33Z", t.base) +
            glint(27, 19, 10, a),
        ) +
        lights +
        bias +
        patch
      );
    case 4:
      return (
        path("M-40-3Q0 6 40-3L42 16L71 50Q0 77-71 50L-42 16Z", c) +
        path("M-59 37Q0 52 59 37L71 50Q0 77-71 50Z", milk) +
        pair(
          [8, 21, 34, 47]
            .map((x, i) =>
              at(
                x,
                44 - i * 1.8,
                1,
                seam("M0 0L4 14", t.base, 1.7) +
                  (i === 2 ? "" : path("M-3-2H3L5 7H-1Z", t.base, t.base, 1)),
              ),
            )
            .join(""),
        ) +
        seam("M-46 20Q0 35 46 20", t.base, 5) +
        pair(bows(39, 23, 0.63, t.colors[2])) +
        badge(0, 30, 0.74)
      );
  }
}
