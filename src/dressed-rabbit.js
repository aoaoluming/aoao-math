import { wardrobeItems, itemArt, sleeveArt } from "./wardrobe-art.js";
export { wardrobeItems };
export function dressRabbit(svg, pet) {
  if (!svg) return;
  const wear = typeof pet === "string" ? { outfit: pet } : pet || {};
  svg
    .querySelectorAll(
      "[data-pet-outfit],[data-pet-wear],[data-pet-sleeve],[data-pet-ankles]",
    )
    .forEach((e) => e.remove());
  const add = (host, id, tag = "data-pet-wear") => {
    if (Object.hasOwn(wardrobeItems, id))
      host?.insertAdjacentHTML(
        "beforeend",
        `<g ${tag} pointer-events="none">${itemArt(id)}</g>`,
      );
  };
  add(svg.querySelector(".bunny-body"), wear.outfit, "data-pet-outfit");
  // The original blue scarf is a clothing purchase. When both layers are
  // worn, tuck its striped end across the opposite shoulder, below the knot.
  if (
    wear.outfit === "sky" &&
    wardrobeItems[wear.accessories?.scarf]?.slot === "scarf"
  ) {
    svg
      .querySelector("[data-pet-outfit] > [data-wear-item]")
      ?.setAttribute("transform", "translate(258 7) scale(-1 1)");
  }
  for (const side of ["left", "right"])
    svg
      .querySelector(`.bunny-arm.${side}`)
      ?.insertAdjacentHTML("beforeend", sleeveArt(wear.outfit, side));
  // Only adjust the fur behind the clothing. The touch hosts stay in place.
  const clothing = wardrobeItems[wear.outfit];
  svg.classList.toggle(
    "tailored",
    clothing?.category === "clothes" &&
      !["scarf", "kerchief", "cape", "rainbow"].includes(clothing.shape),
  );
  const shoes = wardrobeItems[wear.shoes];
  svg.classList.toggle("shod", shoes?.category === "shoes");
  // A short jacket or a raised hem can expose the gap above a low shoe.
  // The ankle sits behind the hem so it cannot cover a skirt or a pocket.
  if (svg.classList.contains("tailored") || svg.classList.contains("shod"))
    svg
      .querySelector(".bunny-body")
      ?.insertAdjacentHTML(
        "beforebegin",
        '<g data-pet-ankles pointer-events="none" fill="url(#moon-fur) #fff5df" stroke="#926f7b" stroke-width="2"><path d="M77 232Q71 243 76 262H101L109 234Z"/><path d="M179 232Q185 243 180 262H155L147 234Z"/></g>',
      );
  add(svg, wear.shoes, "data-pet-wear data-pet-shoes");
  // The scarf always rests under the necklace, regardless of purchase order.
  add(svg, wear.accessories?.scarf, "data-pet-wear data-pet-scarf");
  for (const [slot, id] of Object.entries(wear.accessories || {})) {
    if (slot === "scarf") continue;
    add(
      slot === "ear" && wardrobeItems[id]?.theme
        ? svg.querySelector(".bunny-ear.left")
        : slot === "head" || slot === "ear"
          ? svg.querySelector(".bunny-head")
          : slot === "wrist" && wardrobeItems[id]?.theme
            ? svg.querySelector(".bunny-arm.left")
            : svg,
      id,
    );
  }
}
