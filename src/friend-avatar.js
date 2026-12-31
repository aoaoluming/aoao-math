// Same badge at home, on a friend's door and on the ribbon of a gift.
// The little shape lets a child recognise a person without reading a name.
const colours = [
  "#ffc400",
  "#9763cb",
  "#3387cd",
  "#28a27d",
  "#e25b7b",
  "#bc5c97",
  "#208fa5",
  "#ed763c",
];
const marks = [
  "M12 2L15 9L23 10L17 15L19 23L12 19L5 23L7 15L1 10L9 9Z",
  "M12 22C-10 9 7 -3 12 7C17 -3 34 9 12 22Z",
  "M18 2C3 4 8 20 21 16C9 32 -8 3 18 2Z",
  "M3 14Q4 3 22 3Q21 23 7 20L3 23L3 20L14 10L4 17Z",
  "M8 7C6 -1 18 -1 16 7C24 3 26 16 18 15C24 23 11 26 12 18C8 26 -2 19 6 14C-3 12 2 3 8 7Z",
  "M2 6L8 12L12 3L16 12L22 6L20 20H4Z",
  "M1 5L7 9Q16 0 23 12Q16 24 7 15L1 19L3 12Z",
  "M3 4Q8 3 12 10Q17 2 21 4Q24 12 17 13Q24 20 18 21L12 16L6 21Q0 20 7 13Q0 11 3 4Z",
];
function badgeKey(name) {
  let h = 0;
  for (const c of name.toLowerCase()) h = (h * 33 + c.codePointAt(0)) >>> 0;
  return (h ^ (h >>> 2) ^ (h >>> 16)) >>> 0;
}
export function avatarColour(name) {
  return colours[badgeKey(name) % colours.length];
}
export function badgeText(name) {
  const letters = [...name];
  const limit = /\p{Script=Han}/u.test(name) ? 3 : 6;
  const short = letters.slice(0, limit);
  if (letters.length > limit && /\d/.test(letters.at(-1)))
    short[limit - 1] = letters.at(-1);
  return short.join("").replace(/[&<>"']/g, "");
}
export function avatar(name) {
  const text = badgeText(name);
  const wide = /\p{Script=Han}/u.test(name);
  const length = [...text].length;
  const size =
    length === 1 ? 51 : wide ? (length === 3 ? 25 : 36) : length > 3 ? 32 : 38;
  const colour = avatarColour(name);
  const key = badgeKey(name);
  // Two names can share a colour. Use different bits for the little sign.
  const mark = marks[((key ^ (key >>> 3) ^ (key >>> 8)) >>> 0) % marks.length];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="friend-avatar">
    <circle cx="48" cy="48" r="45" fill="${colour}" stroke="#fffbea" stroke-width="5"/>
    <path d="M16 29Q23 13 42 12" fill="none" stroke="#ffffff77" stroke-width="5" stroke-linecap="round"/>
    <text x="48" y="48" dy=".33em" text-anchor="middle" font-weight="800" font-size="${size}" fill="white" stroke="#54271745" stroke-width="3" paint-order="stroke" ${!wide && text.length > 2 ? 'textLength="73" lengthAdjust="spacingAndGlyphs"' : ""}>${text}</text>
    <g transform="translate(80 80) scale(1.14)"><circle r="17" fill="#fffbed" stroke="#855535" stroke-width="2"/>
      <path d="${mark}" transform="translate(-13 -13) scale(1.08)" fill="${colour}" stroke="#764e38" stroke-width="1.5" stroke-linejoin="round"/></g>
  </svg>`;
}
