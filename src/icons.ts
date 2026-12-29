const paths = {
  mute: 'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1z M10 6h1V5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1v-1h-1V9h2V7h-2z',
  sound:
    'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1z M10 5h1v1h1v4h-1v1h-1z M12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
  camera:
    'M1 4h3V3h1V2h6v1h1v1h3v1h1v8h-1v1H1v-1H0V5h1z M2 6v6h12V6h-3V5h-1V4H6v1H5v1z M6 7h1V6h2v1h1v1h1v2h-1v1H9v1H7v-1H6v-1H5V8h1z M7 8v2h2V8z',
  expand: 'M1 1h5v2H3v3H1z M10 1h5v5h-2V3h-3z M1 10h2v3h3v2H1z M13 10h2v5h-5v-2h3z',
  shrink: 'M4 1h2v5H1V4h3z M10 1h2v3h3v2h-5z M1 10h5v5H4v-3H1z M10 10h5v2h-3v3h-2z',
  help: 'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z M5 2v1H4v1H3v1H2v6h1v1h1v1h1v1h6v-1h1v-1h1v-1h1V5h-1V4h-1V3h-1V2z M7 4h2v2H7z M6 7h3v4h1v1H6v-1h1V8H6z',
  close:
    'M2 3h2V2h1v2h1v1h1v1h2V5h1V4h1V3h1V2h1v1h1v2h-2v1h-1v1h-1v2h1v1h1v1h2v2h-1v1h-1v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H3v-1H2v-2h2v-1h1V9h1V7H5V6H4V5H2z',
  pin: 'M5 1h6v1h2v2h1v5h-1v2h-2v2h-1v1H9v1H7v-1H6v-1H5v-2H3V9H2V4h1V2h2z M6 4v4h4V4z',
  pause: 'M3 2h4v12H3z M9 2h4v12H9z',
  play: 'M4 2h2v1h2v1h1v1h2v1h1v1h2v2h-2v1h-1v1H9v1H8v1H6v1H4z',
  next: 'M2 3h2v1h2v1h1v1h2v1h2v2H9v1H7v1H6v1H4v1H2z M12 3h2v10h-2z',
  up: 'M2 9h2V7h2V5h4v2h2v2h2v2h-4V9H8V8H7v1H6v2H2z',
}
export function icon(name: keyof typeof paths, flip = false) {
  return `<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges"><path d="${paths[name]}" transform="${flip ? 'translate(16 0) scale(-1 1)' : ''}"/></svg>`
}
