const outlines = {
  heart: "M50 87C-9 49 7 0 35 15Q47 19 50 30Q60 5 80 14C117 33 88 65 50 87Z",
  flower:
    "M50 23C25-8 5 23 26 41C-9 47 10 82 34 67C40 104 75 93 69 66C101 81 110 45 77 40C97 14 65-3 50 23Z",
  star: "M50 6L62 35L95 37L70 57L78 90L50 73L22 90L30 57L5 37L38 35Z",
};
export function wandArt(shape = "round") {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 88L61 43" stroke="#b395be" stroke-width="10" stroke-linecap="round"/>${shape === "round" ? '<circle cx="67" cy="29" r="22" fill="#cae5e477" stroke="#b395be" stroke-width="7"/>' : `<path d="${outlines[shape] || outlines.heart}" transform="translate(42 5) scale(.5)" fill="#e7cde277" stroke="#b395be" stroke-width="11" stroke-linejoin="round"/>`}<path d="M54 25Q55 18 62 17" fill="none" stroke="#fff8ed" stroke-width="4"/></svg>`;
}
