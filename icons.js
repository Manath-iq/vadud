const paths = {
  outward: "M5 19 19 5M5 5h14v14",
  down: "M12 3v18m-8-8 8 8 8-8",
  up: "M12 21V3m-8 8 8-8 8 8",
  left: "M21 12H3m8-8-8 8 8 8",
  right: "M3 12h18m-8-8 8 8-8 8",
  close: "M5 5l14 14M19 5 5 19",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
};
export function icon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
