// Close-ups are toys. Their transient state is confined to the open picture,
// never the profile, the plant, the collection or the harvest transaction.
import { flavors } from "./nursery-lines.js";

const turns = (angles) => angles.map((a) => `rotate(${a}deg)`);
const scale = (ns) => ns.map((n) => `scale(${n})`);
const flavorColors = ["#ffb2d0", "#fff1bc", "#ffb53b", "#88e4c7", "#bf805c"];
function nearestOrb(node, point) {
  const orbs = [...node.querySelectorAll("[data-orb]")];
  if (!point) return orbs.at(-1);
  // The large orb is painted in front. In the overlap, pop the surface
  // the child sees. For a near miss, use distance from the rim.
  let nearest = null,
    best = Infinity;
  for (const el of orbs.reverse()) {
    const r = el.querySelector("circle").getBoundingClientRect();
    const distance =
      Math.hypot(point.x - r.x - r.width / 2, point.y - r.y - r.height / 2) -
      r.width / 2;
    if (distance <= 0) return el;
    if (distance < best) {
      nearest = el;
      best = distance;
    }
  }
  return nearest;
}

export function playWish(node, seed, point, reduced) {
  const get = (name) => node.querySelector(".wish-" + name);
  function move(el, frames, duration, delay = 0, origin = "0px 0px") {
    if (!el || reduced || !el.animate) return;
    el.style.transformOrigin = origin;
    el.getAnimations?.().forEach((a) => a.cancel());
    el.animate(frames, { duration, delay, easing: "ease-in-out" });
  }
  function each(name, frames, duration, stagger, origin) {
    for (const el of node.querySelectorAll(".wish-" + name)) {
      move(
        el,
        frames,
        duration,
        Number(el.style.getPropertyValue("--order")) * stagger,
        origin,
      );
    }
  }

  const now = performance.now();
  // Keep hit testing independent of the moving drawing. Children can pop
  // another bubble before the first one grows back.
  if (seed === "bubbles") {
    const orb = nearestOrb(node, point);
    if (now < Number(orb.dataset.ready)) {
      move(orb, { transform: scale([1, 0.96, 1]) }, 155);
      return;
    }
    orb.dataset.ready = String(now + 800);
    node.dataset.popped = orb.dataset.orb;
    move(
      orb.querySelector(".wish-bubble"),
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.09)", opacity: 0.8, offset: 0.14 },
        { transform: "scale(1.12)", opacity: 0, offset: 0.21 },
        { transform: "translateY(19px) scale(.07)", opacity: 0, offset: 0.29 },
        { transform: "translateY(8px) scale(.68)", opacity: 0.9, offset: 0.63 },
        { transform: "scale(1.03)", opacity: 1, offset: 0.87 },
        { transform: "scale(1)", opacity: 1 },
      ],
      780,
    );
    move(
      orb.querySelector(".wish-mist"),
      { opacity: [0, 1, 0], transform: scale([0.67, 0.92, 1.18]) },
      420,
      55,
    );
    return { effect: "pop" };
  }
  const pause = {
    rainbow: 1060,
    moon: 1010,
    pinwheel: 165,
    icecream: 0,
    boat: 1380,
    lantern: 1330,
    umbrella: 0,
  };
  if (now < Number(node.dataset.ready)) return;
  node.dataset.ready = String(now + (pause[seed] ?? 410));
  switch (seed) {
    case "rainbow":
      move(
        get("traveler"),
        { transform: turns([-90, -57, 0, 57, 90]), opacity: [0, 1, 1, 1, 0] },
        1310,
      );
      move(get("shine"), { opacity: [0.35, 1, 0.4, 1, 0.35] }, 1340);
      return { effect: "sparkle" };
    case "moon":
      move(
        get("moon"),
        { transform: turns([0, -10, 9, -5, 0]) },
        1290,
        0,
        "0px 27px",
      );
      each(
        "star",
        { transform: scale([1, 0.63, 1.23, 1]), opacity: [1, 0.46, 1, 1] },
        780,
        185,
      );
      return { effect: "bunny-ear" };
    case "banana":
      each(
        "banana",
        { transform: turns([0, -13, 6, 0]) },
        690,
        97,
        "0px -32px",
      );
      break;
    case "apple":
      each(
        "apple",
        {
          transform: [
            "translateY(0)",
            "translateY(-10px)",
            "translateY(1px)",
            "translateY(0)",
          ],
        },
        545,
        118,
      );
      break;
    case "strawberry":
      move(
        get("cap"),
        { transform: turns([0, -14, 10, 0]) },
        530,
        0,
        "0px -21px",
      );
      each(
        "pip",
        {
          transform: scale([1, 1.62, 1]),
          filter: ["brightness(1)", "brightness(1.55)", "brightness(1)"],
        },
        380,
        102,
      );
      break;
    case "grape":
      move(
        get("cluster"),
        { transform: turns([0, 8, -7, 4, 0]) },
        1020,
        0,
        "0px -31px",
      );
      each("grape", { transform: scale([1, 1.12, 1]) }, 510, 114);
      break;
    case "pinwheel":
      // Restart from the current angle, never from zero. One puff of
      // wind replaces the previous one, so repeated taps cannot build up speed.
      if (!reduced) {
        const rotor = get("rotor");
        const current = getComputedStyle(rotor).transform;
        const mat = current === "none" ? null : new DOMMatrix(current);
        const from = mat ? (Math.atan2(mat.b, mat.a) * 180) / Math.PI : 0;
        rotor.getAnimations?.().forEach((a) => a.cancel());
        rotor.style.transformOrigin = "0px 0px";
        rotor.animate?.(
          { transform: turns([from, from + 720]) },
          { duration: 2350, easing: "ease-out", fill: "forwards" },
        );
      }
      return { effect: "silk" };
    case "umbrella": {
      const folded = node.dataset.folded !== "true";
      node.dataset.folded = String(folded);
      const panel = get(folded ? "fold" : "canopy");
      move(
        panel,
        {
          transform: folded
            ? ["scale(1.55,.77)", "scale(1,1)"]
            : ["scale(.29,1.15)", "scale(1.02,.99)", "scale(1,1)"],
        },
        305,
        0,
        "0px -38px",
      );
      if (folded)
        node
          .querySelectorAll(".wish-drip")
          .forEach((el) => el.getAnimations?.().forEach((a) => a.cancel()));
      else
        each(
          "drip",
          {
            transform: [
              "translateY(-6px)",
              "translateY(1px)",
              "translateY(14px)",
              "translateY(22px)",
            ],
            opacity: [0, 1, 1, 0],
          },
          830,
          105,
        );
      return { effect: folded ? "silk" : "water" };
    }
    case "lantern":
      move(get("swing"), { transform: turns([0, 13, -10, 7, -3, 0]) }, 1650);
      move(
        get("tassel"),
        { transform: turns([0, -18, 15, -11, 4, 0]) },
        1470,
        142,
      );
      move(get("light"), { opacity: [0.13, 1, 0.93, 0.13] }, 1800);
      break;
    case "boat":
      move(
        get("boat"),
        { transform: turns([0, -12, 11, -6, 0]) },
        1530,
        0,
        "0px 16px",
      );
      move(
        get("wake"),
        {
          transform: scale([0.36, 0.95, 1.27, 0.44, 1, 1.27]),
          opacity: [0, 1, 0, 0, 1, 0],
        },
        1580,
      );
      for (const rings of node.querySelectorAll(".pond-rings"))
        move(
          rings,
          { opacity: [0.2, 1, 0], transform: scale([0.36, 0.87, 1.6]) },
          1420,
          0,
          "0px 4px",
        );
      return { effect: "water" };
    case "icecream":
      return changeFlavor(node, move);
  }
  return { effect: "place" };
}

function changeFlavor(node, move) {
  const flavor = ((Number(node.dataset.flavor) || 0) + 1) % flavors.length;
  const candies = [...node.querySelectorAll(".wish-candy")];
  const seen = Number(node.dataset.candies) || 0;
  const next = Math.min(candies.length, seen + 1);
  node.dataset.flavor = String(flavor);
  node.dataset.candies = String(next);
  node.style.setProperty("--scoop", flavorColors[flavor]);
  // Five separate sweets can be counted on the little scoop. Once full
  // they dance and change colours with the next flavour instead of vanishing.
  candies.forEach((sweet, i) => {
    if (i >= next) return;
    sweet.style.opacity = "1";
    if (seen === next) {
      sweet.style.filter = `hue-rotate(${flavor * 72}deg)`;
      move(
        sweet,
        { transform: ["translateY(0)", "translateY(-5px)", "translateY(0)"] },
        310,
        i * 46,
      );
    } else if (i === next - 1)
      move(
        sweet,
        {
          transform: [
            "translateY(-18px) scale(.4)",
            "translateY(1px) scale(1.12)",
            "translateY(0) scale(1)",
          ],
        },
        360,
      );
  });
  move(
    node.querySelector(".wish-scoop"),
    {
      transform: ["scale(1)", "scale(1.06,.93)", "scale(.98,1.04)", "scale(1)"],
    },
    440,
  );
  return { effect: "pop", flavor: flavors[flavor] };
}
