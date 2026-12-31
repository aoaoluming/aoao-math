import {
  flowers,
  ripe,
  thirsty,
  starterCount,
  upgradedSeeds,
} from "./seed-catalog.js";

const house = `<svg viewBox="0 0 94 90" aria-hidden="true">
 <g stroke="#366c62" stroke-width="4" stroke-linejoin="round">
  <path d="M11 39L47 10L83 39V79H11Z" fill="#b9f2e5"/>
  <path d="M47 13V77M11 39H83M26 39L47 10L68 39V79M26 39V79" fill="none" stroke="#6da491" stroke-width="3"/>
  <path d="M7 44L2 37L42 5Q47 1 52 5L92 37L87 44L47 13Z" fill="#4dbaa1"/>
  <path d="M5 68Q0 49 16 55Q14 39 30 52Q41 37 54 58Q66 44 78 48Q97 50 87 69" fill="#70c666"/>
 </g>
 <g stroke="#9c4d49" stroke-width="3">
  <path d="M22 62V41M66 65V44" stroke="#3b805a" stroke-width="4"/>
  <path d="M10 31L18 35L22 27L28 35L34 31Q34 55 22 53Q10 55 10 31" fill="#ff8485"/>
  <path d="M15 60H78L72 82H23Z" fill="#da7650"/>
  <rect x="9" y="60" width="77" height="9" rx="4" fill="#ffbd79"/>
 </g>
 <g transform="translate(61 40)" stroke-width="3" stroke="#a76131">
  <path d="M-8-12C-8-29 10-25 8-12C27-22 27 1 14 2C29 12 9 24 6 12C3 29-15 19-10 9C-29 13-25-6-13-6C-24-19-12-24-8-12" fill="#ffdf4f"/>
  <circle r="9" fill="#dc783f"/>
 </g>
</svg>`;

export const packetIcon = `<svg viewBox="0 0 60 66" aria-hidden="true">
 <g stroke="#945b39" stroke-width="3" stroke-linejoin="round">
 <rect x="6" y="5" width="48" height="57" rx="6" fill="#fff8cd"/>
 <path d="M6 16V8Q6 4 10 4H50Q54 4 54 8V16Z" fill="#ffab52"/>
 <path d="M6 53H54V58Q54 62 49 62H11Q6 62 6 58Z" fill="#ffbb5e"/>
 <path d="M30 44V36Q11 37 12 21Q29 20 30 35Q31 19 48 20Q49 36 30 36" fill="#74c66a" stroke="#357758"/>
 <ellipse cx="30" cy="45" rx="9" ry="5" fill="#ce8246"/>
 </g>
</svg>`;

export function seedPrize(run) {
  if (!Object.hasOwn(flowers, run.seed)) return "";
  const seed = flowers[run.seed];
  return `<span class="seed-prize" role="img" aria-label="获得${seed.name}种子" data-seed-prize="${seed.id}">${packetIcon}<b>${seed.name}种子</b></span>`;
}

export function nurseryEntry(g, day) {
  const plants = g ? [g.pots, ...(g.extraRooms || [])].flat() : [];
  const n = plants.filter(ripe).length;
  const dry = plants.filter((p) => thirsty(p, day)).length;
  const count = g
    ? Object.values(upgradedSeeds(g)).reduce((a, b) => a + b, 0)
    : starterCount;
  const action = g?.gifts?.length
    ? "🎁"
    : g?.newest
      ? packetIcon
      : dry
        ? "💧"
        : n
          ? "🥕"
          : count
            ? packetIcon
            : "";
  const text = g?.gifts?.length
    ? `${g.gifts.length}朵朋友送来的花`
    : g?.newest
      ? "新花种，" + flowers[g.newest].name
      : dry
        ? `${dry}盆可以浇水`
        : n
          ? `${n}盆可以收获`
          : count
            ? `${count}包花种`
            : "";
  return `<button class="nursery-link" data-act="pet-nursery" aria-label="月团团的大花房 ${text}">${house}<span>大花房</span>${action && `<i aria-hidden="true">${action}</i>`}</button>`;
}
