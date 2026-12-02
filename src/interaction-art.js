export const actionArt = (kind) => {
  const shapes = {
    go: '<path d="M12 44H48M35 29L51 44L35 59" fill="none" stroke="#426e70" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 64V17M58 19H82L75 30L82 40H58" fill="#e4ad63" stroke="#426e70" stroke-width="4"/>',
    confirm: '<path d="M17 44L35 62L71 20" fill="none" stroke="#426e70" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
    help: '<circle cx="37" cy="33" r="21" fill="#d9e9d9" stroke="#426e70" stroke-width="5"/><path d="M53 49L76 72" stroke="#b68254" stroke-width="12" stroke-linecap="round"/>',
    cake: '<ellipse cx="45" cy="66" rx="38" ry="9" fill="#96b7ae"/><path d="M18 34H72V58Q45 73 18 58Z" fill="#e3af78"/><ellipse cx="45" cy="34" rx="27" ry="12" fill="#fff2d9" stroke="#b68254" stroke-width="3"/><path d="M45 30V13" stroke="#79a9ba" stroke-width="6"/><ellipse cx="45" cy="9" rx="4" ry="7" fill="#e8ac55"/>'
  };
  return `<svg class="action-picture" viewBox="0 0 90 85" aria-hidden="true">${shapes[kind] || shapes.go}</svg>`;
};
