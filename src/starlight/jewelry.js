import { path, at, dot, pair, glint, milk, ink, gold } from "./marks.js";
import { seam, stitched, gem } from "./notions.js";

function hat({ theme: t, color: c, trim: a }) {
  const d = t.colors[3];
  const trim = path("M-46-2Q0-10 46-2Q56 3 47 11Q0 4-47 11Q-56 5-46-2Z", milk);
  const cap = path("M-46 10Q-43-27-7-28Q38-33 46 10Z", c);
  const center = at(0, -10, 0.91, t.icon);
  const tassels = pair(
    seam("M43 5V18", ink, 2.7) + dot(43, 17, 5, a, ink) + glint(42, 16, 3),
  );
  const jewel = pair(gem(t, 27, -9, 0.5));
  switch (t.family) {
    case 0: {
      const tuft = [
        pair(
          seam("M24-14L30-33M29-23L40-28M27-18L44-17", ink, 7) +
            seam("M24-14L30-33M29-23L40-28M27-18L44-17", gold, 4),
        ),
        dot(0, -35, 11, milk, ink) + glint(-2, -38, 5, d),
        pair(
          path("M9-19Q10-53 21-48Q34-44 19-17Z", milk) +
            seam("M16-25L20-40", t.colors[4], 4),
        ),
        path("M-24-19L26-38Q40-36 49-19L14-7Z", c) + dot(45, -23, 9, milk, ink),
        pair(
          path("M17-19Q14-41 43-32Q34-13 17-19Z", d) +
            dot(24, -23, 6, t.colors[1], ink),
        ),
      ][t.detail];
      return (
        tuft +
        cap +
        trim +
        pair(dot(43, 10, 6, a, ink) + glint(29, -11, 5)) +
        center
      );
    }
    case 1:
      return (
        path(
          "M-43 8L-52-29L-27-17L-21-34L-13-21L0-43L13-21L21-34L27-17L52-29L43 8Z",
          a,
        ) +
        pair(dot(51, -29, 5, c, ink) + glint(39, -13, 5)) +
        path("M-44-2Q0-15 44-2L43 8Q0 1-43 8Z", c) +
        dot(0, -42, 6, d, ink) +
        pair(dot(28, -4, 5, milk, ink)) +
        center
      );
    case 2:
      return (
        path(
          "M-39 6Q-60-5-47-21Q-44-30-30-28Q-21-45-7-35Q4-50 17-35Q34-40 38-26Q57-20 47-3L38 6Z",
          milk,
        ) +
        pair(
          seam("M19-30L16-22M28-14L33-25", d, 3.5) + dot(40, -15, 3, a, ink),
        ) +
        path("M-42-4Q0-12 42-4L43 10Q0 2-43 10Z", c) +
        pair(dot(33, 2, 3, milk) + dot(23, 0, 2, milk)) +
        center
      );
    case 3:
      return (
        cap +
        path(
          "M-24-20Q-58-12-66 3Q-56 18-36 12Q-15 4 0 7Q15 4 36 12Q56 18 66 3Q58-12 24-20Z",
          a,
        ) +
        pair(
          path("M14-8Q25-37 51-26Q45-10 14-8Z", t.colors[1]) +
            seam("M21-13L42-22"),
        ) +
        path(
          "M-50 1Q0-19 50 1Q45 16 31 5Q19 14 0 3Q-19 14-31 5Q-45 16-50 1Z",
          milk,
        ) +
        pair(gem(t, 31, -5, 0.72)) +
        at(0, -12, 1.05, t.icon)
      );
    case 4:
      return (
        pair(
          path("M26-10Q71-34 58-11Q53 3 25 0Z", d) +
            seam("M37-6L55-15", gold, 2.4),
        ) +
        path(
          "M-41 8Q-51-15-33-21Q-29-33-15-28Q0-45 15-28Q29-33 33-21Q51-15 41 8Z",
          c,
        ) +
        pair(seam("M15-22Q34-23 33-10Q28-4 24-10", a, 3)) +
        path("M-46-2Q0-8 46-2V9Q0 1-46 9Z", a) +
        tassels +
        center
      );
    case 5:
      return (
        path("M-44-6L-34-31Q-20-39 0-29Q20-39 34-31L44-6Z", c) +
        path("M-41-17Q0-21 41-17L44-5H-44Z", a) +
        path(
          "M-64-12Q-49 1-32-6Q0-13 32-6Q49 1 64-12Q62 14 38 11Q0 3-38 11Q-62 14-64-12Z",
          c,
        ) +
        stitched("M-58-2Q-53 9-34 5Q0-3 34 5Q56 9 58-2") +
        path("M-29-13Q-47-52-53-38L-47-33L-55-34Q-49-18-29-13Z", d) +
        center
      );
    case 6:
      return (
        path(
          "M-43-3Q-61-18-43-29Q-37-39-16-34Q-3-44 13-36Q33-42 46-29Q62-17 43-3Z",
          milk,
        ) +
        path("M-41-14Q0-22 41-14L46-2Q0 5-46-2Z", c) +
        path("M-45-4Q0-14 45-4Q50 3 28 12Q0 7-28 12Q-50 3-45-4Z", t.colors[1]) +
        seam("M-32 1Q0-7 32 1", gold, 3) +
        pair(dot(36, -9, 4, gold, ink)) +
        center
      );
    case 7:
      return (
        path("M-30 0L-39-40Q0-51 39-40L30 0Z", c) +
        path("M-35-21Q0-28 35-21L32-6H-32Z", a) +
        path("M-54-4Q0-14 54-4Q63 12 35 8Q0 4-35 8Q-63 12-54-4Z", c) +
        pair(glint(21, -32, 5)) +
        jewel +
        at(0, -15, 0.92, t.icon)
      );
  }
}

function ear({ theme: t, color: c, trim: a }) {
  const shapes = [
    "M-17-1Q-22-17-5-11L0-6L9-16Q25-19 18-2Q26 13 12 9L-12 15Q-23 17-17-1Z",
    "M-1-18L6-9L21-12L16 2L21 11L7 11L2 16L-6 10L-20 12L-17 0L-22-10L-8-8Z",
    "M-14-3L-24-13L-24 10L-14 6Q0 20 14 6L23 11L24-14L13-5Q0-21-14-3Z",
    "M0-11Q13-24 13-9Q26-6 16 4Q18 17 5 11Q-6 20-11 11Q-24 10-18-2Q-24-15-9-11Q-3-22 0-11Z",
    "M-16-10L0-16L16-10L19 4L0 16L-19 4Z",
    "M-18 8Q-23-18 2-11Q10-19 21-18Q24 15 1 13L-17 16Z",
    "M0-20Q23-8 17 6Q10 18 0 12Q-15 18-18 4Q-22-9 0-20Z",
    "M-17-15L-2-8L17-16L20-5L15 3L20 13L0 9L-22 13L-16 3L-21-9Z",
  ];
  return at(
    78,
    41,
    1,
    path(shapes[t.family], c) +
      at(0, -1, 0.79, t.icon) +
      gem(t, 2, 18, 0.48) +
      dot(1, 17, 1.65, a),
  );
}

function pendant({ theme: t, color: c, trim: a }) {
  const d = [
    "M96 195Q128 225 160 195",
    "M96 195L128 211L160 195",
    "M96 195Q128 231 160 195",
    "M96 195Q104 208 116 203L128 211L140 203Q152 208 160 195",
    "M96 195Q128 211 160 195",
  ][t.detail];
  const beads = [
    dot(19, 9, 3, a, ink) + dot(26, 5, 3, c, ink),
    gem(t, 20, 9, 0.39) + dot(27, 5, 2, gold, ink),
    dot(16, 12, 4, milk, ink) +
      dot(23, 8, 3.5, a, ink) +
      dot(28, 4, 3, milk, ink),
    path("M12 8Q19-2 25 4Q26 12 12 8Z", t.colors[3]),
    path("M15 7L22 2L26 7L20 13Z", a) + dot(20, 7, 2, gold),
    path("M12 8Q21 1 26 5Q22 14 12 8Z", c) + dot(27, 4, 2, a, ink),
    dot(15, 10, 3, t.colors[3], ink) +
      dot(22, 7, 4, milk, ink) +
      dot(28, 4, 2, c, ink),
    path("M14 6L20 2L25 4L26 10L21 12Z", c) + dot(27, 6, 2, a, ink),
  ][t.family];
  return (
    seam(d, ink, 5) +
    seam(d, gold, 3) +
    at(128, 195, 1, pair(beads)) +
    dot(128, 208, 9.2, c, ink) +
    dot(128, 208, 7.8, milk) +
    gem(t, 128, 208, 0.63)
  );
}
function brooch({ theme: t, color: c, trim: a }) {
  const ribbons = [
    "M-10 4L-14 19L-7 16L-4 21L1 8L9 20L12 14L18 16L12 1Z",
    "M-14-4L-18-12L0-5L17-13L12 0L17 8L9 10L4 22L-5 14L-17 17Z",
    "M-14 6Q-19 16-11 17Q-5 24 1 17Q11 25 14 15Q22 11 12 4Z",
    "M-3 2Q-21-10-18 18Q-5 16-1 8Q2 21 18 17Q16 1 8 4Z",
    "M-12-1L0-16L14-2L3 11L6 21H-5L-3 11Z",
    "M-10 1L-16 19L1 12L14 22L16 1Z",
    "M-10 0Q-25 23-7 15Q0 26 9 14Q20 16 12 0Z",
    "M-9 0L-15 19L-6 15L-1 21L1 10L10 19L10 13L18 12L12 0Z",
  ];
  return at(
    153,
    215,
    1,
    path(ribbons[t.family], c) +
      dot(0, 0, 13, a, ink) +
      dot(0, 0, 11, milk) +
      at(0, 0, 0.58, t.icon),
  );
}
function cuff({ theme: t, color: c, trim: a }) {
  const band = [
    "M-14-4Q0 8 15-3",
    "M-15-7L0 3L16-5",
    "M-15-5Q0 13 15-4",
    "M-15-5Q-12 8 0 3Q12 9 16-4",
    "M-14-1Q0 3 15-1",
  ][t.detail];
  return at(
    79,
    221,
    1,
    seam(band, ink, 12) +
      seam(band, c, 9) +
      pair(
        t.detail % 2 ? path("M8-3L15-8L18 3L10 7Z", a) : dot(13, -2, 4, a, ink),
      ) +
      dot(0, 3, 11, milk, ink) +
      gem(t, 0, 3, 0.86),
  );
}
export function jewelry(o) {
  if (o.slot === "head") return at(130, 86, 1, hat(o));
  return { ear, neck: pendant, chest: brooch, wrist: cuff }[o.slot](o);
}
