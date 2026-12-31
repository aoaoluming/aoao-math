const face = (
  x,
  y,
  fur,
  ear,
) => `<g transform="translate(${x} ${y})" stroke="#6a4340" stroke-width="3" stroke-linecap="round">
  <path d="M-13-11Q-29-50-15-46Q-6-43-4-20L4-20Q4-50 16-46Q26-43 14-11" fill="${fur}"/>
  <path d="M-15-36L-10-21M14-36L10-21" fill="none" stroke="${ear}" stroke-width="5"/>
  <ellipse cy="0" rx="24" ry="20" fill="${fur}"/>
  <path d="M-10-4v3M10-4v3M-5 5Q0 12 5 5" fill="none"/>
  <path d="M-18 4h5M13 4h5" stroke="#f99995" stroke-width="4"/>
</g>`;
export const friendsArt = `<svg viewBox="0 0 104 84" aria-hidden="true">
  ${face(29, 58, "#fff4df", "#ffb1a7")}${face(75, 58, "#ffc989", "#e68477")}
  <path d="M51 31C17 11 45-4 51 10C59-5 87 11 51 31Z" fill="#f66177" stroke="#a33749" stroke-width="3"/>
</svg>`;
export const ribbon = `<svg viewBox="0 0 94 65" aria-hidden="true" class="gift-bow">
  <g stroke="#993256" stroke-width="3" stroke-linejoin="round">
    <path d="M37 25L22 61L41 52L47 32L58 60L72 52L54 22Z" fill="#f34464"/>
    <path d="M47 23Q10 -12 5 17Q-3 55 43 35H51Q95 53 89 17Q82 -12 47 23" fill="#ff7182"/>
    <path d="M42 28L22 22M53 28L72 22" stroke="#d84166" stroke-width="5" stroke-linecap="round"/>
    <rect x="36" y="17" width="22" height="23" rx="8" fill="#ffaf7f"/>
  </g></svg>`;
export const giftArt = `<svg viewBox="0 0 108 106" aria-hidden="true" class="flower-box">
  <g stroke="#894332" stroke-width="3.6" stroke-linejoin="round">
    <path d="M13 44H95L92 94Q92 100 84 100H24Q16 100 16 93Z" fill="#ffb140"/>
    <path d="M20 57H88V87Q88 92 81 92H25Q20 92 20 87Z" fill="#ffe991" stroke="none"/>
    <rect x="7" y="34" width="94" height="24" rx="7" fill="#ffde68"/>
    <path d="M42 34H66V100H42Z" fill="#ff6672" stroke="#b73b47"/>
    <path d="M18 41H34M75 41H92" stroke="#fff6b1" stroke-linecap="round"/>
  </g>
  <g transform="translate(54 74)" fill="#fff0cc"><path d="M0 8C-17-3 -4-12 0-5C5-12 16-3 0 8"/></g>
  ${ribbon.replace("<svg ", '<svg x="11" y="0" width="86" height="57" ')}
</svg>`;
export const smallCan = `<svg viewBox="0 0 108 102" aria-hidden="true">
  <g transform="rotate(18 55 53)" stroke="#215b74" stroke-width="5" stroke-linejoin="round">
    <path d="M30 24C-6 20 0 68 27 66M27 25C27 4 67 5 65 31" fill="none"/>
    <path d="M65 50L92 20L99 33L64 77M21 27Q43 22 72 29L72 74Q47 88 21 74Z" fill="#51ccdf"/>
    <path d="M92 18L102 34L96 39L85 24Z" fill="#ffbc54"/>
    <path d="M47 37C41 49 27 61 47 67C66 61 52 47 47 37Z" fill="#cbffff" stroke-width="3"/>
  </g></svg>`;
export const toBasket = `<svg viewBox="0 0 108 102" aria-hidden="true">
  <g stroke="#8a4527" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17 48Q26-10 54 7Q84-9 91 48" fill="none" stroke-width="8"/>
    <ellipse cx="54" cy="46" rx="47" ry="12" fill="#914427"/>
    <path d="M7 47Q54 65 101 47L90 88Q88 97 54 97Q21 97 18 88Z" fill="#ffb35c"/>
    <path d="M13 64Q54 78 95 64M17 79Q54 93 91 79M30 58L36 92M78 58L72 92" fill="none" stroke="#d57b35"/>
    <path d="M7 46Q54 63 101 46" stroke-width="10"/><path d="M7 46Q54 63 101 46" stroke="#ffda7a" stroke-width="4"/>
    <path d="M54 86C15 61 46 51 54 65C62 51 93 61 54 86Z" fill="#ff6969" stroke-width="3"/>
  </g></svg>`;
