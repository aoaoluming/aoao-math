import { path, at, dot, glint, milk, ink, gold } from "./marks.js";
import { seam, gem } from "./notions.js";

// Local x increases towards the toe on either foot. The seam at y=7 meets
// the outsole. Keep the ankle attached even when the rabbit taps one shoe.
function sole({ theme: t, cut, trim: a }) {
  const tread = [2, 5, 7].includes(t.family) && cut === 2;
  if (tread)
    return (
      path(
        "M-26 6H28Q29 16 20 17H13V14H7V17H-2V14H-9V17H-19Q-27 17-26 6Z",
        milk,
      ) + seam("M-20 10H23", a)
    );
  if (cut === 4 || (t.family === 4 && cut === 3))
    return path("M-25 6H27Q27 14 10 14L-10 12V16H-22Z", t.colors[2]);
  if (t.family === 5)
    return (
      path("M-25 7H28Q29 16 14 16H-18Q-26 16-25 7Z", "#c48957") +
      seam("M-18 11H20", "#ffdea5", 2)
    );
  return (
    path("M-25 7Q2 10 27 6Q31 15 18 16H-17Q-26 16-25 7Z", milk) +
    seam("M-17 12H15", a === milk ? t.base : a, 1.7)
  );
}
function top({ theme: t, color: c, trim: a, cut }) {
  const b = t.colors[2],
    d = t.colors[3],
    main = t.base;
  const boot = path("M-22-18H14L14-10Q31-8 28 8H-25Q-26-6-22-8Z", c);
  const lace = seam("M-6-10L3-6M-9-5L0-1", milk, 2.6);
  const runner = path("M-25-14L-12-9L1-17L12-7Q30-6 28 8H-25Z", c);
  const low = path("M-24-5Q-8 3-7-9Q7-21 22-7Q31-4 28 8H-25Z", c);
  const pump = path("M-23-9Q-5 3 10-9Q29-10 28 8H-25Z", c);
  const bow = at(
    -7,
    -9,
    0.78,
    path("M0 0Q-19-15-15-3Q-19 8 0 2Q14 10 15-3Q18-14 0 0Z", b) +
      dot(0, 0, 4, milk, ink),
  );
  const leaf = path("M-6 2Q-30 6-28-17Q-8-14-6 2Z", d) + seam("M-23-12L-9 0");
  const ribbon =
    seam("M-14-17L8-6M-11-4L6-17", ink, 5) +
    seam("M-14-17L8-6M-11-4L6-17", milk, 3.4) +
    seam("M-14-17Q-3-14 7-17", ink, 2.1);
  switch (t.family) {
    case 0:
      return [
        boot +
          path(
            "M-22-20Q-16-25-8-21Q0-27 8-21Q25-23 17-10Q-1-6-22-10Q-28-15-22-20Z",
            milk,
          ) +
          seam("M-20-4H0", a, 4),
        runner + path("M-26-8L-10 3L0-1L-13-1Z", a) + lace,
        path("M-23-18L2-14L12-5Q28-6 28 7H-25Z", c) +
          path("M-21-14L7-11L5-6L-21-8Z", a) +
          seam("M-21 2H22", a, 4),
        low + seam("M-9 4Q-15-9 3-12", a, 5),
        pump + ribbon,
      ][cut];
    case 1:
      return [
        boot +
          path("M-7 3Q-24 4-27-4L-19-5L-31-17L-23-16L-28-27Q-9-19-7 3Z", a) +
          seam("M-12-3L-22-15"),
        boot +
          path("M-23-23L-6-17L17-26L14-11L-5-4L-23-13Z", a) +
          seam("M-20-16L-7-10L8-16", gold, 2.4) +
          dot(-8, -3, 3, gold, ink),
        path("M-24-15Q-21-23 0-18L13-12Q31-8 28 8H-25Z", c) +
          path("M-26-18Q-9-24 11-15L5-7Q-8-12-26-10Z", milk) +
          seam("M-20-3H-3", a, 4),
        path("M-25-15L-12-4L-2-11Q27-3 28-15Q36 9 19 9H-25Z", c) +
          dot(28, -14, 4, gold, ink) +
          seam("M-22-6L-9 3", a, 4),
        path("M-24-10L-8-2L13-13L22-10L29-1L26 7H-24Z", c) +
          path("M-23-7L-12 2L-19 7L-24 6Z", d) +
          seam("M-8 2L9-9L22-5", milk, 3),
      ][cut];
    case 2:
      return [
        boot +
          path(
            "M-24-22Q-3-28 16-20Q24-10 11-13Q5-1-1-11Q-9-4-13-12Q-30-3-24-22Z",
            milk,
          ) +
          seam("M-18-18L-15-16M-4-16L1-19", a, 3),
        low +
          path("M-24-9Q-16-18-2-12L3-4H-25Z", a) +
          seam("M-21-5L-12-13M-14-4L-7-11M-19-10L-7-4", milk, 1.8),
        path("M-25 0Q-23-14-10-9Q-6-17 6-13Q22-16 28 7H-25Z", c) +
          dot(-16, 0, 3, a) +
          dot(-7, -6, 2, ink) +
          dot(-4, 2, 3, a),
        path("M-25 1L-6 0Q-4-14 9-13Q28-13 28 8H-25Z", c) +
          path("M-7 0L-19-11L-18-3L-26-2L-18 5Z", a) +
          seam("M-6-1L1-10", milk, 3),
        pump + seam("M-22-3L-6-1L5-6", milk, 3) + bow,
      ][cut];
    case 3:
      return [
        boot +
          leaf +
          path("M-12-12Q-13-25 17-23Q9-9-12-12Z", milk) +
          seam("M-8-15L10-20", a, 2),
        low +
          path(
            "M-25-6Q-14-4-7-11Q-1-20 12-14L10-9Q3-4-1-6Q-5 2-13 0Q-26 2-25-6Z",
            milk,
          ),
        boot +
          path("M-23-27H16L13-6L-24-4Z", c) +
          path("M-26-29H18V-21H-26Z", a) +
          seam("M-20-15V-7", milk, 3) +
          dot(-10, -9, 3, milk),
        low + leaf + seam("M-16 2Q10-16 23-4", a, 2.8),
        pump +
          path("M-4 0Q-31 4-24-13Q-18-16-10-5Q-12-23 0-20Q8-18-4 0Z", b) +
          dot(-7, -3, 4, milk, ink),
      ][cut];

    case 4:
      return [
        boot +
          path(
            "M-24-20Q-10-16-4-24Q10-32 18-19Q13-10 4-16Q-4-7-13-12Q-27-9-24-20Z",
            a,
          ) +
          seam("M-21-4Q-12-10-7-2Q-6 5-14 1", gold),
        low +
          seam("M-14-6L-9 5", milk, 3.5) +
          path("M-11-1C-27-12-29 8-11-1C0-14 4 6-11-1Z", b) +
          dot(-11, -1, 3, gold, ink),
        path("M-28-3Q-27-11-15-9Q-3-21 11-12Q27-11 29 6Q13 10-24 8Z", c) +
          seam("M-19-6L-18 6M-9-11L-8 5M0-11L1 5", a, 3),
        path("M-24-9L-11-2Q-1-10 16-7Q28-7 24-22Q38-10 26 6Q11 10-25 6Z", c) +
          seam("M-21-2Q-2 10 21-2Q27-5 28-11", gold, 3),
        pump +
          seam("M-19 2Q-23-7-15-4Q-5 1-11 4Q-15-1 1-7", gold, 2.3) +
          dot(-15, -6, 4, main, ink),
      ][cut];
    case 5:
      return [
        boot +
          path(
            "M-23-22L-14-24L-9-21L1-25L11-22L16-24L20-12L10-14L5-8L-6-14L-11-10L-27-14Z",
            milk,
          ) +
          seam("M-17-6L-10 0M-12-6L-6 0", b, 2.2),
        runner +
          path("M-25-15L-9-11L0-18L7-12L-8-3L-25-7Z", a) +
          seam("M-17-7L-8 0M-10-11L-2-5M-6-4L3-10", gold, 2.4),
        boot +
          path("M-24-23H15V-16H-24Z", a) +
          seam("M-16-14L-5-8L-17-3L-5 3M-5-14L-17-8L-5-3L-16 3", milk, 2.1),
        path("M-25-2Q-12 1-6-9Q17-24 29 6L25 9H-26Z", c) +
          seam("M-8-6Q-4-1-11 6", a, 5) +
          path("M-17-6H-7V2H-17Z", gold),
        pump +
          seam("M-22-4L-19 6M-15-2L-12 6M-6-2L-3 6", a, 3) +
          dot(-11, -5, 3, main, ink),
      ][cut];
    case 6:
      return [
        boot +
          path(
            "M-25-24Q-19-17-4-24Q14-29 19-17L14-10Q6-16-5-10Q-17-4-24-12Z",
            a,
          ) +
          seam("M-19-15Q-11-12-5-18Q8-23 12-16"),
        path("M-25-9L-12-5L0-12L12-7Q28-5 28 7H-25Z", milk) +
          path("M-26-11L-10-6L-15 5L-25 3Z", c) +
          seam("M-7-8L3-4M-10-3L-1 1", c),
        path("M-24-12L0-16L13-4L28-13L31-4L29 7H-26Z", c) +
          path("M0 3L25-8L27 0L29 6H5Z", t.colors[1]) +
          seam("M-21-7L-8 2M-12-9L0-2", a, 4),
        low +
          path("M-5 4Q-30 1-24-7Q-22-14-15-11Q-9-23-3-15Q6-19 8-9Z", a) +
          seam("M-6-1L-15-9M-5-1L-5-12M-6-1L3-10", milk, 1.9),
        pump +
          path("M-26-13Q-15 0-11-10Q-1-19 9-9Q-3-12-5 0Q-18 7-26-13Z", d) +
          dot(-20, -14, 3, milk, ink) +
          dot(-10, -19, 2.5, c, ink),
      ][cut];
    case 7:
      return [
        boot +
          path("M-23-25L-5-17L16-26V-15L-4-6L-24-15Z", a) +
          seam("M-20-7L-4 1", milk, 3) +
          glint(-11, -16, 5),
        low +
          path("M-25-11L-10-4L-19 7H-25Z", main) +
          bow +
          seam("M-23 4H-13", milk, 2),
        runner + path("M-25-4L-7 5L5-4L-8-1L-24-10Z", b === c ? d : b) + lace,
        low +
          path("M-5 5L-22-2L-16-5L-28-17L-3-9L-11-5Z", a) +
          glint(-20, -12, 6, gold),
        pump +
          path("M-24-6Q-6 1 9-8V6H-24Z", milk) +
          seam("M-18-3V5M-10-3V5M-2-4V5", main, 1.8) +
          seam("M-18-4V0M-2-5V0", main, 4),
      ][cut];
  }
}
export function shoes(o) {
  const t = o.theme;
  const pair = top(o) + sole(o) + seam("M19-3Q22-2 23 0");
  return [85, 171]
    .map(
      (cx, i) =>
        `<g transform="translate(${cx} 262) scale(${i ? 1 : -1} 1)">${pair}${i ? at(10, -2, 0.53, t.icon) : gem(t, 10, -2, 0.73)}</g>`,
    )
    .join("");
}
