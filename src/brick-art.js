import { widths } from "./moon-create-model.js";
const colors = [
  "#ff8276",
  "#63bfe9",
  "#ffcc5d",
  "#71d4b1",
  "#ffdca4",
  "#e46068",
  "#a397ed",
];
export function brick(k) {
  const w = widths[k] * 90;
  const detail = [
    '<circle cx="45" cy="45" r="18" fill="#ed6a60" stroke="#ffdba9" stroke-width="6"/><path d="M39 39q6-7 13-2" fill="none" stroke="#ffad88"/>',
    '<path d="M45 23L67 45L45 67L23 45Z" fill="#4997d5" stroke="#d5f8ff" stroke-width="6"/><path d="M46 34l-9 11" stroke="#94dafa"/>',
    '<path d="M30 48H150" stroke="#e8953d" stroke-width="22"/><path d="M30 45H150" stroke="#ffeda0" stroke-width="13"/><circle cx="45" cy="45" r="15" fill="#ffa650" stroke="#fff0b9"/><circle cx="135" cy="45" r="15" fill="#ffa650" stroke="#fff0b9"/>',
    '<rect x="14" y="22" width="242" height="47" rx="9" fill="#3fa18b" stroke="#288875"/><path d="M24 60L60 31L96 60L133 31L170 60L208 31L246 60" fill="none" stroke="#aaf6c2" stroke-width="11"/><path d="M27 31H244M27 60H244" stroke="#c2f6c3" stroke-width="5"/>',
    '<rect x="16" y="17" width="58" height="54" rx="7" fill="#8dd5ed"/><path d="M21 37L38 21M53 64L70 49" stroke="white" opacity=".72" stroke-width="6"/><path d="M45 17V71M16 44H74"/><path d="M12 72H78" stroke="#9d5f49" stroke-width="7"/>',
    "",
    '<path fill="#fff3c0" d="M45 29C19 2 6 40 27 44C4 68 40 83 45 61C61 86 86 58 63 44C88 22 54 6 45 29Z"/><circle cx="45" cy="44" r="10" fill="#ffc957"/>',
  ][k];
  const roof =
    '<path d="M3 87L81 4Q90 -2 99 4L177 87Z"/><path fill="#ce4f5e" stroke="none" d="M21 81L90 14L158 81Z"/><path d="M20 75L86 9M104 24L143 67" stroke="#ffb291" stroke-width="7"/><path d="M40 79L90 32L139 79Z" fill="#ffe5aa"/><circle cx="90" cy="61" r="10" fill="#7ac9da"/>';
  const studs = Array.from(
    { length: widths[k] },
    (_, i) =>
      `<rect x="${24 + i * 90}" y="-10" width="42" height="20" rx="6"/><path d="M${30 + i * 90} -5h24" stroke="#fff8" stroke-width="3"/>`,
  ).join("");
  return `<g stroke="#684762" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="${colors[k]}">${
    k === 5
      ? roof
      : studs +
        `<rect x="2" y="2" width="${w - 4}" height="86" rx="10"/><path d="M9 61V15Q9 10 16 10H${w - 12}" fill="none" stroke="#fff9d682" stroke-width="7"/><path stroke="#532948" opacity=".22" stroke-width="9" fill="none" d="M10 79H${w - 15}q6 0 6-7V22"/>` +
        detail
  }</g>`;
}
export const tile = (k) =>
  `<svg viewBox="-3 -14 ${widths[k] * 90 + 6} 108">${brick(k)}</svg>`;
export const workIcons = {
  build: `<svg viewBox="0 -10 180 190">${brick(0)}<g transform="translate(0 90)">${brick(2)}</g></svg>`,
  draw: '<svg viewBox="0 0 50 50"><path fill="#ffd577" stroke="#825071" stroke-width="3" d="M4 45L8 29L33 4Q38 1 46 14L20 41Z"/><path fill="#ef748e" d="M8 29L33 4L45 15L20 41Z"/><path fill="#593e62" d="M4 45L6 37L12 43Z"/></svg>',
};
