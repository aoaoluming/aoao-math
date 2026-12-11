export const partyEntryArt = (kind) =>
  `<svg viewBox="0 0 110 85" aria-hidden="true">${kind === "birthday" ? '<ellipse cx="55" cy="72" rx="47" ry="9" fill="#ddbc91"/><path d="M14 45V65Q55 83 96 65V45" fill="#dba68e" stroke="#9a7d8b" stroke-width="3"/><ellipse cx="55" cy="45" rx="41" ry="15" fill="#fff2d6" stroke="#9a7d8b" stroke-width="3"/><path d="M34 40V23M55 40V18M76 40V23" stroke="#a4b9ce" stroke-width="7"/><path d="M34 20Q23 9 34 1Q45 9 34 20M55 16Q45 6 55 0Q65 6 55 16M76 20Q65 9 76 1Q87 9 76 20" fill="#eebf62"/>' : '<ellipse cx="55" cy="60" rx="43" ry="19" fill="#bf937d" stroke="#947783" stroke-width="3"/><ellipse cx="55" cy="51" rx="43" ry="16" fill="#f1d499" stroke="#947783" stroke-width="3"/><ellipse cx="41" cy="49" rx="11" ry="5" fill="#92ae80"/><path d="M48 30Q36 18 48 6M70 30Q58 18 70 6" stroke="#fff0d7" stroke-width="5" fill="none"/><path d="M78 44L93 17" stroke="#917c81" stroke-width="6"/>'}</svg>`;
export const creamBagArt = (c) =>
  `<path d="M-24-30L24-30L31 6L0 37L-31 6Z" fill="${c}" stroke="#9b8193" stroke-width="3"/><path d="M-17-30L-23-43H23L17-30M0 36V48" fill="#f2e2bd" stroke="#9b8193" stroke-width="4"/><path d="M-12-8Q0-21 12-8Q6 6 0 12Q-7 4-12-8" fill="#fff3df" opacity=".6"/>`;
export const spongeArt =
  '<rect x="-31" y="-22" width="62" height="44" rx="12" fill="#e6cb8d" stroke="#ac916f" stroke-width="3"/><path d="M-27 12H27" stroke="#9db19a" stroke-width="9"/><g fill="#b8a175"><circle cx="-17" cy="-8" r="4"/><circle cx="1" cy="-11" r="5"/><circle cx="17" cy="-4" r="4"/><circle cx="-7" cy="4" r="3"/></g><g fill="#fff9e7" stroke="#a5b9b1" stroke-width="2"><circle cx="22" cy="-26" r="8"/><circle cx="35" cy="-32" r="5"/></g>';
export const creamFlower = (c) =>
  `<path d="M-11 6Q-16-1-8-4Q-9-13 0-9Q8-14 9-4Q17-1 12 7Q1 13-11 6Z" fill="${c}" stroke="#c8aa9c" stroke-width="1.3"/><path d="M-4 4Q7 4 4-4" fill="none" stroke="#fff9ed" stroke-width="2"/>`;
export function giftToyArt(kind) {
  return kind === 0
    ? '<circle r="31" fill="#9fc9c2" stroke="#7d9e9e" stroke-width="3"/><path d="M-30 0Q0-25 30 0M0-30Q-18 0 0 30" fill="none" stroke="#f4dfac" stroke-width="6"/>'
    : kind === 1
      ? '<path d="M0 0V43" stroke="#af8d79" stroke-width="7"/><path d="M0 0L-31-29Q-8-39 0-12L29-31Q40-10 12 0L32 29Q8 40 0 12L-31 29Q-40 8-12 0Z" fill="#d4a8ca" stroke="#a489ae" stroke-width="3"/><circle r="8" fill="#f1d38c"/>'
      : '<g fill="#d9b58e" stroke="#a1857e" stroke-width="3"><circle cx="-20" cy="-24" r="11"/><circle cx="20" cy="-24" r="11"/><ellipse cy="19" rx="23" ry="24"/><circle cy="-12" r="24"/><ellipse cx="-24" cy="17" rx="9" ry="15"/><ellipse cx="24" cy="17" rx="9" ry="15"/><ellipse cx="-14" cy="39" rx="12" ry="8"/><ellipse cx="14" cy="39" rx="12" ry="8"/></g><ellipse cy="-5" rx="12" ry="9" fill="#f2ddbb"/><g fill="#715f72"><circle cx="-9" cy="-16" r="3"/><circle cx="9" cy="-16" r="3"/><circle cy="-7" r="3"/></g>';
}
export function giftBoxArt(d) {
  return `<g class="party-gift-box"><path d="M25 334H235V445Q130 463 25 445Z" fill="#b9a5d0" stroke="#917e9c" stroke-width="5"/><path d="M130 338V450" stroke="#edcf95" stroke-width="19"/><g class="party-gift-lid" ${d.giftOpen ? 'transform="translate(-20 -60) rotate(-12 145 315)"' : ""}><rect x="15" y="303" width="230" height="32" rx="9" fill="#d2bbdf" stroke="#917e9c" stroke-width="5"/><path d="M145 305Q94 260 100 285Q101 309 145 305Q184 266 190 285Q191 310 145 305L250 315" fill="none" stroke="#edcf95" stroke-width="12" stroke-linecap="round"/>${!d.giftOpen ? '<circle class="party-ribbon-ring" cx="250" cy="315" r="22" fill="#fff0bf" stroke="#d2ac66" stroke-width="9"/>' : ""}</g>${
    !d.giftOpen
      ? '<g data-play="gift-ribbon"><rect x="20" y="260" width="295" height="200" fill="transparent"/><path class="party-gift-arrow" d="M230 356H272M262 346L272 356L262 366" fill="none" stroke="#916c86" stroke-width="6" stroke-dasharray="7 3"/></g>'
      : [0, 1, 2]
          .filter((k) => d.gifts[k] === null)
          .map(
            (k) =>
              `<g data-gift="${k}" transform="translate(${giftSpots[k].x} ${giftSpots[k].y})"><rect x="-39" y="-50" width="78" height="100" fill="transparent"/>${giftToyArt(k)}</g>`,
          )
          .join("")
  }</g>`;
}

export const giftSpots = [
  { x: 60, y: 354 },
  { x: 150, y: 335 },
  { x: 240, y: 354 },
];

export const fruitArt = (i) =>
  i === 2
    ? '<path d="M-24-9Q0-22 24-9Q17 21 0 24Q-17 21-24-9Z" fill="#edb36d" stroke="#bf8e64" stroke-width="3"/><path d="M-16-5L-3 15M0-9V15M16-5L3 15" stroke="#fff0c8" stroke-width="4"/>'
    : i === 3
      ? '<ellipse rx="25" ry="20" fill="#b2c58e" stroke="#819b78" stroke-width="3"/><ellipse rx="17" ry="13" fill="#d9e3af"/><ellipse rx="8" ry="6" fill="#fff1d3"/><path d="M-15-5L-12-4M-13 7L-10 5M0-13V-10M13-5L16-6M10 7L13 9M0 13V10" stroke="#677d65" stroke-width="3"/>'
      : i === 0
        ? '<path d="M-18-9Q0-24 18-9Q16 12 0 22Q-16 12-18-9" fill="#dd7783" stroke="#9b586c" stroke-width="3"/><path d="M-13-12L0-6L13-12L0-18Z" fill="#71976b"/><path d="M-8 0L-5 5M4 7L7 11" stroke="#ffe0aa" stroke-width="3"/>'
        : '<circle r="20" fill="#b09ad3" stroke="#756399" stroke-width="3"/><path d="M-8-7L0-3L8-7L4 2L-4 2Z" fill="#e2d7ec"/>';

export function partyAlbumArt(p) {
  if (!p || p.kind !== "birthday" || !p.play)
    return partyEntryArt(p?.kind || "birthday");
  const d = p.play,
    colors = ["#fff5e3", "#e8b4c8", "#b3876e"];
  return `<svg viewBox="280 240 460 250" aria-hidden="true"><ellipse cx="510" cy="440" rx="222" ry="38" fill="#f6e7cf" stroke="#b7a2aa" stroke-width="5"/><path d="M310 330V409Q510 484 710 409V330" fill="#deab7f" stroke="#aa7f6a" stroke-width="5"/><ellipse cx="510" cy="330" rx="200" ry="70" fill="#fff1db" stroke="#aa7f6a" stroke-width="5"/>${(d.icing || []).map((v) => `<g transform="translate(${v.x} ${v.y})">${creamFlower(colors[v.color] || colors[0])}</g>`).join("")}${(d.fruit || []).map((v) => `<g transform="translate(${v.x} ${v.y})">${fruitArt(v.kind)}</g>`).join("")}</svg>`;
}
