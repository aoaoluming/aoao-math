export const actionArt = (kind) => {
  const shapes = {
    listen:
      '<path d="M8 20Q8 10 20 10H68Q80 10 80 22V54Q80 65 67 65H36L20 77V65H20Q8 65 8 53Z" fill="#d4e5df"/><path d="M21 32H32L47 22V55L32 45H21Z" fill="#497d7b"/><path d="M56 28Q69 39 56 50" fill="none" stroke="#497d7b" stroke-width="5" stroke-linecap="round"/>',
    home: '<path d="M10 42L33 21L55 42V72H14V42" fill="#e7bc82" stroke="#577c76" stroke-width="4"/><path d="M24 72V52H39V72" fill="#fff3d9"/><path d="M60 43Q43 5 54 6Q64 9 65 35Q66 3 77 8Q84 17 73 43" fill="#fff3d9" stroke="#8c8394" stroke-width="3"/><ellipse cx="66" cy="55" rx="20" ry="23" fill="#fff3d9" stroke="#8c8394" stroke-width="3"/><circle cx="60" cy="52" r="2.5" fill="#575773"/><circle cx="73" cy="52" r="2.5" fill="#575773"/><path d="M62 63Q67 67 72 62" fill="none" stroke="#a57f86" stroke-width="2"/>',
    go: '<g fill="#527f78" transform="rotate(25 45 42)"><ellipse cx="29" cy="30" rx="12" ry="20"/><ellipse cx="29" cy="58" rx="10" ry="8"/><ellipse cx="60" cy="19" rx="12" ry="18"/><ellipse cx="60" cy="46" rx="10" ry="8"/></g><path d="M62 72L79 56M67 56H79V68" fill="none" stroke="#c49758" stroke-width="4" stroke-linecap="round"/>',
    confirm:
      '<path d="M17 44L35 62L71 20" fill="none" stroke="#426e70" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
    help: '<circle cx="37" cy="33" r="21" fill="#d9e9d9" stroke="#426e70" stroke-width="5"/><path d="M53 49L76 72" stroke="#b68254" stroke-width="12" stroke-linecap="round"/>',
    cake: '<ellipse cx="45" cy="66" rx="38" ry="9" fill="#96b7ae"/><path d="M18 34H72V58Q45 73 18 58Z" fill="#e3af78"/><ellipse cx="45" cy="34" rx="27" ry="12" fill="#fff2d9" stroke="#b68254" stroke-width="3"/><path d="M45 30V13" stroke="#79a9ba" stroke-width="6"/><ellipse cx="45" cy="9" rx="4" ry="7" fill="#e8ac55"/>',
  };
  return `<svg class="action-picture" viewBox="0 0 90 85" aria-hidden="true">${shapes[kind] || shapes.go}</svg>`;
};
export const carrotArt = () =>
  '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M42 35Q18 10 26 8Q47 7 51 31Q54 4 68 10Q75 17 58 37" fill="#82ae72" stroke="#507d64" stroke-width="4"/><path d="M30 36Q52 22 72 42Q65 72 35 95Q27 66 30 36" fill="#ecaa65" stroke="#a87343" stroke-width="4"/><path d="M33 51L48 57M51 70L61 72" stroke="#c7894d" stroke-width="4"/></svg>';

export const gestureHand = (x, y, dx, dy, gesture = "drag") =>
  `<g transform="translate(${x} ${y})" pointer-events="none"><g class="bonus-gesture gesture-${gesture}" aria-hidden="true" style="--guide-x:${dx}px;--guide-y:${dy}px">
    <circle cy="-8" r="27" fill="none" stroke="#fff9dc" stroke-width="5"/>
    <path d="M7 29L-12 10Q-15 2-9 2L-1 8V-14Q0-22 7-15V-1Q22-4 23 7L22 18Q19 27 7 29Z" fill="#fff3d7" stroke="#806c58" stroke-width="3"/>
  </g></g>`;
