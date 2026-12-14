// Object-relative light stays attached to each shape during touch transforms.
// Share one paint server per pigment across the mirror, thumbnails and actors.
import { wardrobeItems } from "./wardrobe-art.js";

function tint(hex, light, amount) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  return (
    "rgb(" +
    rgb.map((n, i) => Math.round(n + (light[i] - n) * amount)).join(",") +
    ")"
  );
}

export function storyLight() {
  const fabric = new Set(
    Object.values(wardrobeItems)
      .flatMap((o) => [o.color, o.trim])
      .filter(Boolean),
  );
  const scenery = [
    "cad7e4",
    "efd2bb",
    "acbcd3",
    "e5bba1",
    "71a66d",
    "b3d49b",
    "9ac28a",
    "71bdce",
    "83b8a3",
    "efbd6d",
    "efbf73",
    "84bdc9",
    "dfacbb",
    "d6bc84",
    "a5c9c4",
    "deab7f",
    "fff1db",
    "f6e7cf",
    "99d5e2",
    "80bbaa",
    "f8e0bf",
    "ffcc76",
    "e69756",
    "dc965b",
    "e9bd80",
    "e6b77c",
    "d7ac72",
    "e2c795",
    "c6e1dc",
    "b4d399",
    "f0bc91",
    "8ebac4",
    "d3e6dc",
    "db8a7f",
    "77b9b2",
    "ffc859",
    "f18b72",
    "976397",
    "60bcb2",
    "daf3ee",
    "d8965c",
    "76cbd4",
    "91c857",
    "e59c74",
    "6b9fb6",
    "a1b66a",
    "bb819b",
    "dbb853",
    "c9b8d5",
    "b3cdb3",
    "d7ddc7",
    "b395be",
    "e4b07f",
    "d59caa",
    "bba3ca",
    "edcf95",
    "edd1aa",
    "e6cb8d",
    "78B8D8",
    "E8A45D",
    "527A97",
    "C2E4ED",
    "FFE3AF",
    "A9C7D5",
    "ff9279",
    "88a573",
  ].map((c) => "#" + c);
  const defs = [],
    rules = [];
  for (const color of new Set([...fabric, ...scenery])) {
    const id = "pigment-" + color.slice(1);
    const shine = tint(color, [255, 252, 236], 0.42);
    const shade = tint(color, [92, 48, 93], fabric.has(color) ? 0.22 : 0.15);
    defs.push(
      `<linearGradient id="${id}" x2=".25" y2="1"><stop stop-color="${shine}"/><stop offset=".54" stop-color="${color}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`,
    );
    const scope = scenery.includes(color)
      ? "svg"
      : ":is([data-wear-item],[data-pet-sleeve])";
    rules.push(
      `:where(${scope}) :where([fill="${color}" i]){fill:url(#${id}) ${color}}`,
    );
  }
  return `<svg aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none"><defs>${defs.join("")}
  <radialGradient id="moon-fur" cx=".4" cy=".28" r=".74"><stop stop-color="#fffef5"/><stop offset=".72" stop-color="#fff4dd"/><stop offset=".94" stop-color="#f9ddc8"/><stop offset="1" stop-color="#edc7bb"/></radialGradient>
  <radialGradient id="moon-blush"><stop stop-color="#ff9799"/><stop offset="1" stop-color="#ff9b99" stop-opacity="0"/></radialGradient>
  <linearGradient id="moon-ear" x2=".25" y2="1"><stop stop-color="#e997a0"/><stop offset="1" stop-color="#ffe0cd"/></linearGradient>
  <linearGradient id="moon-iris" x2="0" y2="1"><stop stop-color="#352843"/><stop offset=".65" stop-color="#594365"/><stop offset="1" stop-color="#ae7282"/></linearGradient>
  <linearGradient id="moon-gold" x2=".34" y2="1"><stop stop-color="#fff0a9"/><stop offset=".48" stop-color="#ffcd59"/><stop offset="1" stop-color="#e69045"/></linearGradient>
  </defs><style>${rules.join("")}</style></svg>`;
}
