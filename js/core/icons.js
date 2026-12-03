// A tiny inline SVG icon set (stroke icons, 24x24). Replaces the Font Awesome CDN dependency.
const NS = 'http://www.w3.org/2000/svg';

const PATHS = {
  external: ['M7 17 17 7', 'M8 7h9v9'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  mail: ['M3 6h18v12H3z', 'm3 7 9 6 9-6'],
  pin: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z', 'M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['m6 6 12 12', 'M18 6 6 18'],
  chevron: ['m6 9 6 6 6-6'],
  award: ['M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', 'm8.5 14.5-1.5 6.5 5-3 5 3-1.5-6.5'],
  building: ['M5 21V4h9v17', 'M14 9h5v12', 'M3 21h18', 'M8 8h2', 'M8 12h2', 'M8 16h2'],
  cap: ['m2 9 10-5 10 5-10 5z', 'M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5'],
  check: ['m5 12 5 5 9-10'],
};

export function icon(name, { size = 18, label = '' } = {}) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('class', 'icon');
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
  }
  for (const d of PATHS[name] || []) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}
