import {
  at,
  circle,
  glint,
  oval,
  path,
  wolfSuit,
  hat,
  balloon,
} from "./parade-cast.js";
import { fortArt, splinters } from "./fort-art.js";
import { ids, unit } from "./parade-model.js";
import { wolfBlast } from "./wolf-play.js";
import { cloud } from "./parade-land.js";

const ink = "#574358";
const sail = (n) =>
  path("M18 8V-84", "none", "#72464c", 7) +
  path(
    "M21-80L80-80L64-68L80-57L21-57Z",
    ["#ee7460", "#ffb849", "#7d76bf"][n],
    ink,
  ) +
  path("M25-49Q62-31 68 7Q53-3 25 2Z", "#fff6d9", ink) +
  path("M28-37Q53-27 62-8L53-11L28-25Z", "#de7165", "none");
const boat = (n) =>
  path(
    "M-92 10Q-33 28 91 8L69 54Q16 72-55 56Z",
    ["#a76158", "#995853", "#aa6951"][n],
    ink,
    4,
  ) +
  path("M-88 22Q-17 39 85 20", "none", "#f5b262", 7) +
  [-35, 0, 35].map((x) => circle(x, 43, 9, "#4a6c87", "#ffd383", 4)).join("") +
  path(
    "M-100 52Q-79 60-70 50Q-42 70-28 57Q-12 68 5 58Q34 65 43 55Q68 65 92 51",
    "none",
    "#e9fffa",
    7,
  );
const ring =
  oval(0, 37, 62, 22, "#ffefd1", "#523d5c", 3) +
  path(
    "M-34 19L-19 17L-14 56L-32 54ZM21 18L38 20L34 54L20 56Z",
    "#ed7456",
    "none",
  ) +
  oval(0, 35, 29, 7, "#78bfca", "#a05050", 2);
const actor = (kind, n, j) => `<g data-member="${j}">
 <g data-shade>${oval(0, 48, 41, 8, "#2f343b32")}</g>
 <g data-body>${wolfSuit(kind, n)}</g>
 <g data-soot visibility="hidden">${wolfSuit(kind, n, true)}</g>
 <g data-cap>${hat(kind, n)}</g>
 <g data-pop></g>
</g>`;
const backdrop = (kind, s) => {
  switch (kind) {
    case "fort":
      return fortArt(s);
    case "sky":
      return at(0, -18, balloon(s.hat), 1.12);
    case "fleet":
      return sail(s.hat);
    default:
      return "";
  }
};
export function castMarkup(kind, slots) {
  return slots
    .filter((s) => !s.gone)
    .sort((a, b) => b.i - a.i)
    .map(
      (s) =>
        `<g data-pack="${s.i}"><g data-rig>${backdrop(kind, s)}</g>
    ${ids(s.count)
      .map((j) => actor(kind, (s.hat + j) % 3, j))
      .join("")}
    <g data-front>${kind === "fleet" ? boat(s.hat) : ""}</g>
    <g data-debris></g>
   </g>`,
    )
    .join("");
}
const transform = (node, x, y, a = 0, z = 1) =>
  node.setAttribute(
    "transform",
    `translate(${x} ${y}) rotate(${a}) scale(${z})`,
  );
const visible = (node, show) =>
  node.setAttribute("visibility", show ? "visible" : "hidden");
const find = (el, sel) => el.querySelector(`[data-${sel}]`);
const cloudRest = at(0, 56, cloud, 0.79);
const sparks = (age, kind) => {
  const k = unit(age / 0.72);
  if (k >= 1) return "";
  return (
    wolfBlast({ age, point: { x: 0, y: 0 } }) +
    ids(8)
      .map((i) => {
        const a = (i * Math.PI) / 4;
        return at(
          Math.cos(a) * 92 * k,
          Math.sin(a) * 56 * k - 14 * k,
          kind === "fleet"
            ? circle(0, 0, 5, "#ceffff", "#409db7", 1.5)
            : glint(0, 0, 0.86),
          1 - k * 0.8,
          100 * k,
        );
      })
      .join("")
  );
};
function fragments(kind, s, u, contact) {
  const fall = unit(u / 0.96);
  if (kind === "march") return "";
  if (kind === "sky")
    return (
      cloudRest +
      (u > 0.85
        ? ""
        : ids(10)
            .map((i) =>
              at(
                Math.cos(i * 2) * 105 * fall,
                -100 + fall * (63 + i * 12),
                path(
                  "M0 0Q14 2 2 12Q-5 20 4 24",
                  "none",
                  ["#b9edff", "#fff283", "#ef88a8"][i % 3],
                  5,
                ),
                1,
                50 * i + fall * 215,
              ),
            )
            .join(""))
    );
  if (kind === "fleet")
    return (
      (u > 0.45 ? ring : "") +
      ids(7)
        .map((i) =>
          at(
            (i - 3) * (16 + 11 * fall),
            41 - Math.sin(Math.PI * fall) * (116 - (i % 3) * 20),
            oval(0, 0, 9, 22, "#c1f8ff", "#64cad4", 2),
            1 - fall,
            (i - 3) * 13,
          ),
        )
        .join("")
    );
  return splinters(s, u, contact);
}

function actorNodes(node) {
  const body = find(node, "body");
  return {
    node,
    body,
    soot: find(node, "soot"),
    cap: find(node, "cap"),
    pop: find(node, "pop"),
    shade: find(node, "shade"),
    paws: find(body, "paws"),
    feet: body.querySelectorAll("[data-foot]"),
  };
}
function pose(m, kind, slot, j, age) {
  const active = age >= 0,
    march = kind === "march";
  const cycle = slot.phase + j * 1.7;
  const step =
    active || slot.arrived || kind === "fort" ? 0 : Math.sin(cycle * 2);
  const k = unit(age / 0.74);
  const lift = 4 * k * (1 - k);
  const arc =
    kind === "march" ? 41 : kind === "sky" ? 40 : kind === "fort" ? 70 : 81;
  const scale =
    kind === "fort"
      ? 1.03
      : kind === "fleet"
        ? 0.88
        : kind === "sky"
          ? 0.91
          : 0.96;
  const y =
    kind === "fort" ? 13 : kind === "fleet" ? -14 : kind === "sky" ? 20 : 3;
  const house = kind === "fort";
  const lower = house && slot.i === 1;
  const kick = march ? 18 : house ? (slot.yard + 231 - slot.x) / scale : 0;
  const soot = age >= 0.32;
  const x = j * 132;
  const h = kind === "march" && slot.arrived ? Math.sin(cycle * 4) * 3 : 0;
  // Move out from under the falling storey before starting the tumble.
  const tumble = lower ? unit((age - 0.135) / 0.56) : k;
  const a = active
    ? 360 * tumble + (age > 1 ? Math.sin(24 * age) * 2 : 0)
    : march
      ? -7 + 3 * step
      : kind === "fort"
        ? 0
        : Math.sin(cycle) * 4;
  transform(m.node, x, y, 0, scale);
  visible(m.shade, kind === "march");
  const bob = active
    ? (lower ? -32 * 4 * tumble * (1 - tumble) : -arc * lift) +
      (house ? (slot.base - 64 - slot.y) * k * k * k : 0)
    : -3 * Math.abs(step) + h;
  const recoil =
    kick *
    (lower
      ? 1 - (1 - unit(age / 0.255)) ** 2
      : house
        ? Math.min(1, 1.55 * k)
        : k);
  visible(m.body, !soot);
  visible(m.soot, soot);
  transform(
    soot ? m.soot : m.body,
    recoil,
    bob,
    a,
    age > 1.42 ? 1 - 0.6 * unit((age - 1.42) / 0.26) : 1,
  );
  if (active) {
    const t = unit(age / 1.04);
    // Rotate around the hat itself. It should land beside the seated wolf.
    const hatDrop = 81 + (house ? (slot.base - 85 - slot.y) / scale : 0);
    m.cap.setAttribute(
      "transform",
      `translate(${recoil + 54 * t} ${-50 - 4 * t * (1 - t) * (march ? 48 : 76) + hatDrop * t * t}) rotate(${389 * t}) scale(${1 - 0.49 * t}) translate(0 50)`,
    );
    m.pop.innerHTML =
      (house ? "" : sparks(age, kind)) +
      (age > 0.71 && age < 1.55
        ? at(
            recoil,
            -49 - 28 * (age - 0.71),
            oval(0, 0, 9, 4, "none", "#675b64", 2) +
              circle(10, 9, 3, "#9b8b92"),
            0.6 + age * 0.27,
          )
        : "");
    m.node.setAttribute("opacity", String(1 - unit((age - 1.47) / 0.26)));
  } else {
    transform(m.cap, 0, bob, a);
    for (let i = 0; i < 2; i++) {
      const d = step * (i ? 1 : -1);
      transform(m.feet[i], d * 8, Math.min(0, d * 10));
    }
    if (march) transform(m.paws, h, -h + step * 2);
  }
}

// Keep the actors mounted as the crowd advances. Only the short explosion
// changes shapes. Drawing the entire board in every frame stutters on tablets.
export function castController(layer, kind) {
  const groups = Array.from(layer.querySelectorAll("[data-pack]"), (el) => ({
    el,
    i: Number(el.dataset.pack),
    members: Array.from(el.querySelectorAll("[data-member]"), actorNodes),
    rig: find(el, "rig"),
    front: find(el, "front"),
    debris: find(el, "debris"),
  }));
  const burrows = layer.ownerSVGElement.querySelectorAll("[data-burrow]");
  const gates = layer.ownerSVGElement.querySelectorAll("[data-fence]");
  return (slots, hit = -1, t = -1, contact) => {
    for (const g of groups) {
      const s = slots[g.i],
        age = hit === g.i ? t : -1;
      const isHit = age >= 0;
      let roll = kind === "fleet" ? Math.sin(s.phase * 0.82) * 5 : 0;
      let y = s.y;
      if (kind === "fort" && g.i === 0 && hit === 1) {
        const drop = unit(t / 0.49);
        const settle = unit((t - 0.49) / 0.2);
        const towards = (contact?.x ?? s.x) > s.x ? 1 : -1;
        y += s.drop * drop ** 2 - 9 * Math.sin(settle * Math.PI);
        roll = 11 * towards * Math.sin(drop * Math.PI);
      }
      if (kind === "fleet" && !isHit && hit >= 0) {
        const ripple = unit((t - 0.1 * Math.abs(hit - g.i)) / 0.85);
        roll += 9 * Math.sin(ripple * Math.PI * 2) * (1 - ripple);
        y -= 15 * Math.sin(ripple * Math.PI);
      }
      transform(g.el, s.x, y, roll, s.scale);
      if (kind === "march") {
        const hide =
          unit((417 - s.x) / 56) * (isHit ? 1 - unit((age - 0.2) / 0.36) : 1);
        transform(burrows[g.i], 66, 2 + 47 * hide);
        const bump = !isHit && s.arrived ? Math.sin(s.phase * 4) * 4 : 0;
        gates[g.i].setAttribute("transform", `rotate(${bump} 157 36)`);
      }
      if (isHit) {
        if (kind === "fort" && g.debris.parentNode !== layer) {
          // Keep the falling timbers behind both faces, even at the point
          // where the surviving storey settles onto the grass.
          layer.prepend(g.debris);
          transform(g.debris, s.x, s.y);
          layer.appendChild(g.el);
        }
        visible(g.rig, false);
        visible(g.front, false);
        g.debris.innerHTML = fragments(kind, s, age, contact);
      }
      for (let j = 0; j < g.members.length; j++)
        pose(g.members[j], kind, s, j, age - j * 0.14);
    }
  };
}
