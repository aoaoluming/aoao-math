// The moon and hanging lights are scenery only. Keep them out of the pet SVG
// so they never inherit its pose, item slots, or pointer targets.
export const fittingRoom = `<svg class="fitting-sky" viewBox="0 0 360 540" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="fitting-dusk" x2=".18" y2="1">
      <stop stop-color="#565693"/><stop offset=".34" stop-color="#9997d7"/>
      <stop offset=".7" stop-color="#f9c8d1"/><stop offset="1" stop-color="#fff0d9"/>
    </linearGradient>
    <radialGradient id="fitting-halo"><stop stop-color="#fffef3"/><stop offset=".83" stop-color="#fff4d9"/><stop offset="1" stop-color="#ffe1b4"/></radialGradient>
  </defs>
  <path fill="url(#fitting-dusk)" d="M0 0H360V540H0Z"/>
  <circle cx="180" cy="210" r="152" fill="#ffefd7" opacity=".17"/>
  <circle cx="180" cy="210" r="142" fill="url(#fitting-halo)" opacity=".82"/>
  <g fill="none" stroke="#fff5ca" stroke-width="1.5" opacity=".82">
    <path d="M0 66Q82 97 180 4Q278 97 360 66M47 70V143M82 64V97M313 70V168M278 64V110"/>
  </g>
  ${[
    [47, 143, 1],
    [82, 97, 0.6],
    [313, 168, 0.72],
    [278, 110, 1],
    [28, 232, 0.65],
    [326, 254, 0.82],
  ]
    .map(
      ([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})"><circle r="16" fill="#fff4c8" opacity=".18"/><path d="M0-16Q1-2 11 0Q1 2 0 16Q-1 2-11 0Q-1-2 0-16" fill="#fff4b9" stroke="#fffde4"/></g>`,
    )
    .join("")}
  <path fill="#ffe4df" d="M0 258Q40 246 55 294Q82 282 112 316H249Q260 275 307 299Q318 260 360 270V540H0Z"/>
  <path fill="#fff6e8" d="M0 292Q52 271 67 324Q111 307 127 354H240Q263 303 301 323Q328 284 360 304V540H0Z"/>
  <path fill="#f9dddb" opacity=".6" d="M0 357Q180 419 360 357V540H0Z"/>
</svg>`;

export const runway = `<svg class="moon-dais" viewBox="0 0 260 290" aria-hidden="true">
  <ellipse cx="130" cy="273" rx="115" ry="16" fill="#985478" opacity=".18"/>
  <path d="M18 265Q130 247 242 265V272C242 295 18 295 18 272Z" fill="#c696ad" stroke="#9d748e" stroke-width="1.5"/>
  <ellipse cx="130" cy="265" rx="112" ry="17" fill="#ffe6af" stroke="#c18b66" stroke-width="1.5"/>
  <ellipse cx="130" cy="264" rx="105" ry="14" fill="#fff7ec" stroke="#fff" stroke-width="2"/>
  <path d="M119 280L130 275L141 280L130 289Z" fill="#ffd591" stroke="#b8785b"/><path d="M124 280L130 277L136 280L130 285Z" fill="#fffbe5"/>
</svg>`;

// A brief local cue connects the chosen card to the part that changed.
// All coordinates are in the rabbit's viewBox, never in screen pixels.
const glintAnchors = {
  clothes: [51, 233],
  head: [189, 74],
  ear: [57, 39],
  neck: [141, 215],
  wrist: [58, 222],
  chest: [165, 215],
  shoes: [48, 256],
  scarf: [222, 208],
  set: [48, 205],
};
export function fittingCue(slot) {
  const [x, y] = glintAnchors[slot];
  return `<g class="fitting-cue" aria-hidden="true" pointer-events="none">
    ${slot === "shoes" || slot === "set" ? '<ellipse class="shoe-ripple" cx="85" cy="277" rx="33" ry="5" fill="none" stroke="#fff9c9" stroke-width="2"/>' : ""}
    <g transform="translate(${x} ${y})">
      <path class="fit-spark" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11Z" stroke="#fff" stroke-width="1.3" fill="#ffd668"/>
    </g>
  </g>`;
}
