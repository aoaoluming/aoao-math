import { at, box, circle, glint, oval, path, rabbit } from "./parade-cast.js";
import { ids, lanes } from "./parade-model.js";

export const cloud = `<path d="M-67 5Q-82-13-50-16Q-32-56 0-33Q30-47 43-18Q78-17 69 3Q54 11 10 8Q-60 13-67 5" fill="#fff9e6"/>`;
const leaves = (x, y, k = 1) =>
  at(
    x,
    y,
    path(
      "M0 0Q-27-12-23-22Q-10-26 0-5Q-6-40 5-39Q16-37 7-10Q31-33 32-20Q34-12 0 0",
      "#629867",
      "#497b5d",
      2,
    ),
    k,
  );
const bloom = (x, y, c, z = 1) =>
  at(
    x,
    y,
    ids(5)
      .map((i) => at(0, 0, oval(0, -7, 5, 7, c), 1, i * 72))
      .join("") + circle(0, 0, 5, "#e2a14d"),
    z,
  );
const rocks = (x, y, s = 1) =>
  at(x, y, oval(0, 0, 17, 6, "#e9d494") + oval(32, 0, 7, 4, "#e9d494"), s);
const turf = (y, n) =>
  at(
    0,
    y,
    box(12, -68, 977, 136, 29, "#638e50", "#56845c", 3) +
      box(12, -68, 977, 129, 29, n === 1 ? "#acd474" : "#c2de82") +
      box(224, -54, 753, 105, 36, n === 1 ? "#c2dc83" : "#cfe591") +
      ids(6)
        .map((i) =>
          at(
            245 + i * 125,
            0,
            (i === 0 ? "" : path("M-15-47V44", "none", "#97ba68", 2)) +
              path("M45-12L32-3L45 6", "none", "#a2c66b", 5) +
              path("M72 31q-6-20 5-4q7-20 7 0", "none", "#87b35d", 3) +
              leaves(20 + (i % 2) * 41, -54, 0.33) +
              bloom(60, 57, i % 2 ? "#fff4c1" : "#ffab69", 0.48),
          ),
        )
        .join("") +
      at(
        66,
        18,
        oval(0, 17, 55, 31, "#8c6d4b", "#755943", 4) +
          oval(0, 14, 45, 22, "#513a46"),
      ) +
      `<g clip-path="url(#burrow-lip)"><g data-burrow="${n}" transform="translate(66 2)">${rabbit(["#f59970", "#b192d5", "#54a6b2"][n])}</g></g>` +
      path("M10 37Q45 9 80 29Q125 17 134 48L134 58H18Z", "#84b65d", "none") +
      leaves(26, 48, 0.7) +
      bloom(92, 42, "#ffedb6", 0.8) +
      `<g data-fence="${n}">` +
      [0, 1, 2, 3]
        .map((i) =>
          at(
            131 + i * 22,
            0,
            path("M-9 38V-15L0-24L9-15V38Z", "#fbcd89", "#9e694a", 2.8) +
              circle(0, 17, 2, "#946550"),
          ),
        )
        .join("") +
      box(115, 1, 93, 12, 3, "#d59460", "#996246", 2.5) +
      "</g>",
  );

export function landscape(kind, ending = false) {
  const sea = kind === "fleet",
    night = kind === "sky";
  const sky =
    `<defs>
 <clipPath id="burrow-lip"><path d="M10-66H121V43H10Z"/></clipPath>
 <linearGradient id="parade-sky" x2="0" y2="1"><stop stop-color="${night ? "#6a82cb" : sea ? "#8dd7e3" : "#98d9d9"}"/><stop offset="1" stop-color="${night ? "#ffd7bd" : "#ffedbe"}"/></linearGradient>
 <linearGradient id="parade-sea" x2="0" y2="1"><stop stop-color="#52b1c3"/><stop offset="1" stop-color="#a9e4ce"/></linearGradient>
 </defs>` +
    box(0, 0, 1000, 540, 22, "url(#parade-sky)") +
    circle(942, 70, 44, "#ffe294") +
    (night ? circle(957, 53, 39, "#748bce") : "") +
    [
      [80, 90, 0.87],
      [312, 134, 0.76],
      [605, 83, 1.1],
      [814, 130, 0.6],
    ]
      .map(([x, y, s]) => at(x, y, cloud, s))
      .join("");
  if (kind === "march")
    return (
      sky +
      box(0, 85, 1000, 455, 22, "#81ae61") +
      box(9, 95, 108, 427, 28, "#f4ce8b", "#936044", 4) +
      box(46, 129, 32, 360, 14, "#995d41") +
      box(58, 139, 8, 340, 4, "#c58a55") +
      lanes.map((y) => circle(62, y, 19, "#f9db9b", "#814d39", 4)).join("") +
      `<g transform="translate(113 0) scale(.887 1)">${lanes.map(turf).join("")}</g>`
    );
  if (sea)
    return (
      sky +
      path(
        "M0 163L47 123L78 128L119 143L148 136L206 162L310 167L348 141L386 153L484 164L574 134L631 144L680 166L793 138L892 164L966 134L1000 146V218H0Z",
        "#70b8a7",
        "none",
      ) +
      box(0, 160, 1000, 368, 8, "url(#parade-sea)") +
      ids(37)
        .map((i) =>
          at(
            36 + ((i * 131) % 934),
            182 + ((i * 41) % 258),
            path("M-30 0Q-24 8-14 0Q1 9 10 1Q23 8 31 1", "none", "#d6faf0", 3),
            0.42 + (i % 4) * 0.18,
          ),
        )
        .join("") +
      path(
        "M0 321Q128 316 181 423Q283 487 490 457Q695 419 848 450Q950 479 1000 436V540H0Z",
        "#f3d496",
        "#fff4d5",
        9,
      ) +
      path(
        "M0 321Q128 316 181 423Q283 487 490 457Q695 419 848 450Q950 479 1000 436",
        "none",
        "#f9ffff",
        5,
      ) +
      at(
        72,
        312,
        path("M-38 32L-20-112H20L39 32Z", "#fff8d9", "#64536a", 4) +
          path(
            "M-31-13L-28-46H27L33-13M-24-81L-21-108H21L24-81Z",
            "#e87861",
            "none",
          ) +
          box(-22, -148, 44, 39, 4, "#ffda6f", "#705464") +
          path("M-31-146L0-179L31-146Z", "#dd7062", "#705464") +
          box(-10, -2, 20, 35, 10, "#675367"),
      ) +
      at(60, 383, rabbit(), 0.98) +
      leaves(12, 426, 0.92) +
      rocks(900, 513) +
      rocks(450, 497) +
      ids(9)
        .map((i) =>
          at(
            50 + i * 41,
            482,
            box(-20, -3, 41, 53, 4, "#bd825f", "#825857") +
              box(-21, -6, 42, 46, 5, "#e6af79", "#96655a") +
              circle(0, 4, 2.6, "#93624e"),
          ),
        )
        .join("")
    );
  const hills =
    path(
      "M0 347Q144 205 318 337Q516 187 702 321Q852 218 1000 282V540H0Z",
      night ? "#838dbc" : "#8bc6ae",
      "none",
    ) +
    path(
      "M0 412Q250 303 545 427Q765 330 1000 390V540H0Z",
      night ? "#667cb0" : "#8fb867",
      "none",
    );
  if (night)
    return (
      sky +
      hills +
      ids(24)
        .map((i) =>
          glint(
            25 + ((i * 283) % 950),
            103 + ((i * 97) % 260),
            0.35 + (i % 3) * 0.19,
          ),
        )
        .join("") +
      path(
        "M0 483Q48 435 142 470Q304 455 430 481T808 479Q943 453 1000 451V540H0Z",
        "#90b977",
        "none",
      ) +
      box(115, 483, 770, 25, 12, "#95afc6", "#424563", 4) +
      box(130, 492, 740, 7, 4, "#576484") +
      at(64, 443, rabbit(), 1.18) +
      at(930, 446, rabbit("#e6ad43")) +
      leaves(18, 510, 1.4) +
      leaves(961, 518, 1.1) +
      bloom(73, 510, "#fff8df")
    );
  return (
    sky +
    hills +
    path("M0 291Q24 185 72 217Q140 217 173 339L199 445H0Z", "#8ec39a", "none") +
    (ending ? "" : at(78, 189, rabbit("#ff9264"), 0.92)) +
    path("M0 225Q45 196 101 217Q159 236 188 386H0Z", "#83b97b", "none") +
    leaves(37, 228, 0.83) +
    bloom(111, 226, "#fff5b9", 0.65) +
    path("M0 460Q250 433 405 462Q765 423 1000 448V540H0Z", "#b3d77c", "none") +
    path("M0 484Q390 480 1000 484V540H0Z", "#e0b178", "none") +
    path("M0 484H1000", "none", "#73a257", 10) +
    path("M0 476H1000", "none", "#cde68a", 9) +
    ids(19)
      .map((i) => rocks(12 + i * 59, 493 + ((i * 31) % 39), 0.54))
      .join("") +
    leaves(27, 481, 0.94) +
    ids(9)
      .map((i) =>
        bloom(
          17 + i * 118,
          521 - (i % 3) * 6,
          i % 2 ? "#fbf2c1" : "#f49778",
          0.64,
        ),
      )
      .join("")
  );
}
