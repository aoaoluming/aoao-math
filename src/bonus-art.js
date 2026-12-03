import { dog } from "./art.js";

export const at = (x, y, markup, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${markup}</g>`;
const times = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
export const drop = (x, y, fill = "#e5a64e") =>
  at(
    x,
    y,
    `<path d="M0-17C-5-6-13 0-13 7a13 13 0 0 0 26 0C13 0 5-6 0-17Z" fill="${fill}" stroke="#9c6b39" stroke-width="2.5"/><path d="M-7 3q-3 6 1 8" fill="none" stroke="#fff3ce" stroke-width="3" stroke-linecap="round"/>`,
  );
export const fishArt = (x, y, i, scale = 1, reference = false) =>
  at(
    x,
    y,
    `<path d="M-19 0L-37-16v32Z" fill="${reference ? "#e8d4ae" : ["#edae65", "#e58979", "#b9a2cb"][i % 3]}" stroke="#795f59" stroke-width="3"/>
   <ellipse rx="24" ry="15" fill="${reference ? "#f7e5c5" : ["#f3c078", "#f2a493", "#c6b2d5"][i % 3]}" stroke="#795f59" stroke-width="3"/>
   <circle cx="12" cy="-3" r="3.5" fill="#565257"/><path d="M-3-8q-7 8 0 16" fill="none" stroke="#fff1d1" stroke-width="3"/>
   <circle cx="-7" cy="-19" r="4" fill="#b6bcc2" stroke="#6b7783" stroke-width="2"/>`,
    scale,
  );
export const magnetArt = (x, y) =>
  at(
    x,
    y,
    '<path d="M-30 14V-7a30 30 0 0 1 60 0v21h-15V-7a15 15 0 0 0-30 0v21Z" fill="#e48575" stroke="#684e57" stroke-width="4"/><path d="M-30 5h15v13h-15zM15 5h15v13H15z" fill="#7bb1c7" stroke="#527c90" stroke-width="3"/>',
  );
const bus = (x, y, width) =>
  at(
    x,
    y,
    '<path d="M10 27Q16 7 41 7h105q27 0 34 22" fill="#c4dedb" stroke="#637f83" stroke-width="5"/><rect x="5" y="27" width="181" height="62" rx="17" fill="#efbb72" stroke="#a27b54" stroke-width="5"/>' +
      times(
        4,
        (i) =>
          `<rect x="${18 + 40 * i}" y="38" width="32" height="24" rx="5" fill="#d7edec" stroke="#8aaaa7" stroke-width="3"/>`,
      ) +
      '<path d="M9 72h172" stroke="#ffd892" stroke-width="7"/><circle cx="41" cy="88" r="16" fill="#526e75"/><circle cx="151" cy="88" r="16" fill="#526e75"/><circle cx="41" cy="88" r="7" fill="#c4d2c7"/><circle cx="151" cy="88" r="7" fill="#c4d2c7"/>',
    width / 190,
  );
export const cellSize = 48;
export const fuelBar = (size, filled = true, fixed = false) => {
  const width = size * cellSize;
  return `<rect x="-3" y="-3" width="${width + 6}" height="56" rx="13" fill="${fixed ? "#a0aaa9" : filled ? "#f6d28a" : "#eee8d0"}" stroke="#876b4e" stroke-width="4"/>
    ${times(size, (i) => `<rect x="${i * cellSize + 3}" y="4" width="42" height="42" rx="8" fill="${fixed ? "#d8dddb" : filled ? "#f5ca7a" : "#fff7db"}" stroke="#a28663" stroke-width="2" ${filled ? "" : 'stroke-dasharray="4 4"'}/>${filled ? drop(i * cellSize + 24, 25) : ""}`)}`;
};

export function coverBonus(level) {
  const art =
    level === 9
      ? bus(6, 8, 144) + at(44, 91, fuelBar(2), 0.75)
      : '<ellipse cx="81" cy="83" rx="73" ry="35" fill="#90c7d4"/>' +
        fishArt(68, 87, 0, 0.8) +
        fishArt(114, 95, 1, 0.65) +
        magnetArt(100, 47);
  return `<svg viewBox="0 0 160 130" aria-hidden="true">${art}</svg>`;
}

export const landscape = (
  pool,
) => `<rect width="1000" height="540" fill="${pool ? "#dbeac7" : "#dce5cd"}"/>
 <path d="M0 0H1000V110Q774 142 540 104T0 125Z" fill="#c8e1e3"/>
 <ellipse cx="901" cy="57" rx="38" ry="31" fill="#fff0bf"/>
 <path d="M0 155Q170 87 374 144T752 138T1000 128" fill="none" stroke="#a8c69f" stroke-width="25"/>`;

export const fuelTank = (q, tank, overlay = "") => {
  const width = q.capacity * cellSize;
  return `<g class="answer-container">
    <path d="M${tank.x} ${tank.y + 22}H${tank.x - 22}V219" fill="none" stroke="#8e775b" stroke-width="10" stroke-linejoin="round"/>
    ${bus(tank.x - 30, 113, 340)}
    ${at(tank.x, tank.y, fuelBar(q.capacity, false))}
    ${at(
      tank.x,
      tank.y,
      `<g class="fuel-fixed">${fuelBar(q.initial, true, true)}
        ${times(q.initial, (i) => `<circle cx="${i * cellSize + 8}" cy="10" r="4" fill="#586b6b"/>`)}
      </g>`,
    )}
    ${overlay}
    <rect x="${tank.x + q.initial * cellSize}" y="${tank.y - 2}" width="${width - q.initial * cellSize}" height="54" rx="9" fill="none" stroke="#fff3bc" stroke-width="5" opacity=".75"/>
  </g>`;
};

const bucketArt = (x, y, scale = 1) =>
  at(
    x,
    y,
    '<path d="M-88-23q-23-100 88-100q113 0 92 100" fill="none" stroke="#8c7964" stroke-width="8"/>' +
      '<path d="M-104-7l17 86q87 49 174 0l17-86Z" fill="#edc18d" stroke="#947257" stroke-width="6"/>' +
      '<path d="M-76 65q58 32 130 17" fill="none" stroke="#f5d6a8" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse rx="104" ry="66" fill="#a87154" stroke="#876550" stroke-width="6"/>' +
      '<ellipse cy="1" rx="94" ry="55" fill="#a2cbd1"/>' +
      '<path d="M-66 29q14 8 32 8m59-66q18-3 31 4" fill="none" stroke="#c9e2e5" stroke-width="4" stroke-linecap="round"/>',
    scale,
  );

export function fishBoard(q, math) {
  const remaining = q.type === "fish-remaining";
  const portrait = dog("bingo").replace(
    "<svg ",
    '<svg x="893" y="219" width="52" height="56" ',
  );
  return `<g class="answer-container">
   <ellipse cx="485" cy="310" rx="325" ry="183" fill="#b3d398"/>
   <ellipse cx="485" cy="305" rx="308" ry="170" fill="#9bd2de" stroke="#72a6ad" stroke-width="7"/>
   <path d="M241 248q41-16 82 0m-94 102q28-10 67 0m376-90q25-14 60 0m-119 149q34-16 64-3" stroke="#d8eff0" stroke-width="5" stroke-linecap="round" fill="none"/>
   ${bucketArt(862, 365)}
   ${math && !remaining ? `<circle cx="919" cy="247" r="26" fill="#f8e1ad" stroke="#a98562" stroke-width="3"/>${portrait}` : ""}
  </g>
  ${
    math
      ? `<g class="quantity-reference">
    <rect x="312" y="19" width="382" height="94" rx="27" fill="#fff5dc" stroke="#beab88" stroke-width="3"/>
    ${
      remaining
        ? '<ellipse cx="506" cy="65" rx="160" ry="36" fill="#aacc8e"/><ellipse cx="506" cy="65" rx="147" ry="29" fill="#99d0dc"/><path d="M382 60q12-7 24 0m194 13q12-7 24 0" fill="none" stroke="#d7edf0" stroke-width="3"/>'
        : bucketArt(374, 71, 0.3)
    }
    ${times(q.answer, (i) => fishArt((remaining ? 471 : 457) + i * 64 - (remaining && q.answer === 3 ? 20 : 0), 68, i, 0.72, true))}
  </g>`
      : ""
  }`;
}
