import { group as at, line, dot } from "./moon-art.js";
import { rabbit } from "./art.js";
import { beadArt, leafArt } from "./dew-art.js";

const fill = (d, c) => line(d, c, "none", 0);
const stroke = (d, c, w = 4) => line(d, "none", c, w);
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const gradient = (id, colors, radial = false) => {
  const kind = radial ? "radialGradient" : "linearGradient";
  return (
    `<${kind} id="dew-${id}" ${radial ? 'cx="35%" cy="24%" r="84%"' : 'x1="0" x2="0" y1="0" y2="1"'}>` +
    colors
      .map(
        (c, i) =>
          `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`,
      )
      .join("") +
    `</${kind}>`
  );
};
const defs = `<defs>
 ${gradient("sky", ["#7acbd9", "#b7e7df", "#ffe9b4", "#ffd39c"])}
 ${gradient("cloud", ["#fffef4", "#f8ffff", "#c8eafe"])}
 ${gradient("leaf", ["#aee478", "#68c590", "#389b76"])}
 ${gradient("tip", ["#fff8b2", "#ffd84c", "#f79737"], true)}
 ${gradient("wood", ["#ffc37e", "#e99c57", "#c87a49"])}
 ${gradient("metal", ["#8ca88a", "#628b79", "#456c66"])}
 ${gradient("sun", ["#fffad5", "#fff1ab"])}
 ${gradient("deep", ["#123e49", "#236653"])}
 ${gradient("sprout", ["#8cbf54", "#28886c"])}
 </defs>`;
function sprig(x, y, dir, k = 1) {
  return at(
    x,
    y,
    line(
      "M0 0C-48-12-31-72-6-115C17-94 49-39 0 0Z",
      "url(#dew-sprout)",
      "#285f55",
      3,
    ) + stroke("M0 0Q-12-45-7-92M-5-27L16-54M-7-47L-22-69", "#c7dc78", 3),
    `rotate(${dir}) scale(${k})`,
  );
}
const sides = (f) =>
  f(0) + `<g transform="translate(1200 0) scale(-1 1)">${f(1)}</g>`;
const mountains =
  fill(
    "M0 330Q94 270 169 319L324 174Q344 150 364 176L482 285L603 221L697 286L909 139Q932 118 960 151L1147 340H1200V600H0Z",
    "#8abac061",
  ) +
  fill(
    "M244 250L324 174Q344 150 364 176L423 233L389 220L381 237L344 205L314 229L303 211Z M837 190L909 139Q932 118 960 151L1022 216L955 193L938 207L900 166L878 196L870 179Z",
    "#fffbe68c",
  ) +
  fill(
    "M0 390Q159 278 324 361Q514 441 733 334Q981 229 1200 363V555H0Z",
    "#86bc99",
  ) +
  fill("M0 455Q185 304 434 409T970 393Q1101 340 1200 402V550H0Z", "#549c88") +
  many(19, (i) =>
    at(
      i * 72 - 27,
      465 + Math.cos(i * 0.6) * 26,
      fill(
        "M-60 80V0Q-76-34-36-43Q-10-104 34-59Q76-65 68-11V80Z",
        ["#418e78", "#549878", "#6fa56e"][i % 3],
      ) + stroke("M0 37L-2-39M0 2L25-22", "#b5dda64a", 5),
    ),
  );
function frame() {
  const ribs = sides(() =>
    [
      "M34 540V304Q29 48 439-32",
      "M244 540V307Q244 54 505-38",
      "M417 540V264Q420 81 540-27",
    ]
      .map((d) => stroke(d, "#4d867748", 14) + stroke(d, "#fff9cf85", 6))
      .join(""),
  );
  const roof = "M-80 249Q102-18 600-18T1280 249";
  return (
    ribs +
    stroke("M0 284Q610 237 1200 284", "#4a8c7d44", 10) +
    stroke("M0 288Q610 241 1200 288", "#ffffe692", 4) +
    stroke(roof, "#306455", 34) +
    stroke(roof, "url(#dew-metal)", 24) +
    stroke(roof, "#bbd8a0", 3) +
    sides(
      () =>
        fill("M0 0H94L49 63L49 500H0Z", "#335e55") +
        line("M0-13H39V500H0Z", "url(#dew-metal)", "#2f6859", 5) +
        stroke("M31 17V493", "#b7d09a", 4),
    )
  );
}
function ivy() {
  return sides(
    (j) =>
      many(8, (i) =>
        sprig(
          i * 34 - 17,
          -23 + Math.sin(i * 0.9 + j) * 28,
          178 + Math.sin(i) * 27,
          1.04 - i * 0.07,
        ),
      ) +
      many(7, (i) =>
        sprig(12, 110 + i * 36, 28 + (i % 3) * 24, 0.36 + (i % 4) * 0.12),
      ) +
      many(6, (i) => sprig(0, 480 - i * 18, 5 + i * 13, 1.14 - i * 0.08)),
  );
}
const beam =
  fill("M381 0H535L178 425H0Z", "#fffff22e") +
  fill("M549 0H613L244 438H187Z", "#ffffff27");
function bench() {
  return (
    line("M0 460H1200V630H0Z", "url(#dew-wood)", "#814d3b", 5) +
    stroke("M0 472H1200", "#ffe1a2", 7) +
    [535, 612]
      .map(
        (y) =>
          stroke(`M0 ${y}H1200`, "#a75c3f", 5) +
          stroke(`M0 ${y + 5}H1200`, "#f6c888", 4),
      )
      .join("") +
    many(24, (i) =>
      stroke(
        `M${(i * 137) % 1200} ${483 + ((i * 13) % 119)}q40-6 84 0`,
        "#85472933",
        2.6,
      ),
    ) +
    sides(() =>
      many(5, (i) => sprig(5, 610 - i * 4, 10 + i * 17, 0.75 - i * 0.075)),
    )
  );
}
export function scenery() {
  return (
    `<g class="dew-scenery" pointer-events="none">` +
    fill("M0 0H1200V630H0Z", "url(#dew-sky)") +
    dot(826, 107, 86, "#fff9d632") +
    dot(826, 107, 69, "#fff4b57e") +
    dot(826, 107, 58, "url(#dew-sun)") +
    fill(
      "M120 166Q156 123 205 138Q261 87 319 133Q366 126 388 166Z M741 176Q775 137 821 159Q857 105 913 143Q953 129 990 176Z",
      "#ffffeba1",
    ) +
    mountains +
    beam +
    frame() +
    ivy() +
    bench() +
    "</g>"
  );
}
export function gardenWorld() {
  return (
    defs +
    scenery() +
    `<g data-dew-bunny transform="translate(42 78)">
      ${stroke("M86-78L-3 200M109-78L217 200", "#836646", 6)}
      ${line("M-4 199H218L206 219H9Z", "#db9959", "#70503e", 5)}
      <ellipse cx="111" cy="197" rx="87" ry="15" fill="#1e635733"/>
      <g transform="translate(6 -12) scale(.80)">${rabbit().replace("<svg ", '<svg width="260" height="290" ')}</g>
      ${line("M28 193Q110 204 195 193L186 213H37Z", "#b7804f", "#604a42", 4) + stroke("M36 199H187", "#ffce7c", 4)}
    </g>
    <g data-dew-sky></g>
    <g data-dew-album></g>
    ${[0, 1, 2].map((i) => leafArt(i)).join("")}
    <g data-dew-pots></g>
    <g data-dew-flight pointer-events="none"><g data-dew-drop>${beadArt()}</g></g>
    <g data-dew-effects pointer-events="none"></g>
    <g data-dew-guide pointer-events="none"></g>`
  );
}
