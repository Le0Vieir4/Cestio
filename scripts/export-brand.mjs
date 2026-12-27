import { mkdirSync, writeFileSync } from 'node:fs';

// Approved C + separate shopping basket, with a continuous rounded handle.
const c = '<g transform="translate(-5 1) scale(.95)"><path d="M71 24C63 18 57 16 48 16 28 16 14 31 14 51s14 34 34 34c10 0 19-4 26-12L61 59c-4 5-8 7-13 7-9 0-15-6-15-15s6-16 15-16c5 0 9 2 13 5Z" fill="currentColor"/></g>';
const basket = '<g transform="translate(56 29) scale(.46)" fill="none" stroke="ACCENT" stroke-linecap="round" stroke-linejoin="round"><path d="M26 40V33C26 19 35 12 50 12S74 19 74 33V40" stroke-width="7"/><path d="M9 42h82M15 43l9 27c1 4 4 6 8 6h36c4 0 7-2 8-6l9-27" stroke-width="7"/><path d="m35 51 3 16m27-16-3 16M50 51v16M25 59h50" stroke-width="4.5"/></g>';
const lettering = '<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M33 28c-5-5-10-5-14-5-10 0-15 7-15 17s5 17 15 17c6 0 10-2 14-5M50 39h29c0-10-6-16-14-16-10 0-15 7-15 17s6 17 16 17c5 0 9-1 13-4M117 26c-5-3-9-3-13-3-8 0-13 4-13 9 0 13 27 4 27 17 0 5-5 8-13 8-6 0-11-2-15-4M137 12v34c0 8 5 11 12 11h3M128 25h24M169 25v32M220 40c0-10-6-17-15-17s-15 7-15 17 6 17 15 17 15-7 15-17Z"/></g><circle cx="169" cy="12" r="4.5" fill="currentColor"/>';
const mark = (accent = 'currentColor') => c + basket.replace('ACCENT', accent);
const svg = (width, height, box, color, content) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}" color="${color}" role="img" aria-label="Cestio">${content}</svg>\n`;
const out = 'assets/brand';
mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(`${out}/${name}.svg`, content);
save('logo-mark', svg(100, 100, '0 0 100 100', '#244D3C', mark()));
save('logo-mark-reverse', svg(100, 100, '0 0 100 100', '#F5F7F2', mark('#C7E7A0')));
save('logo-monochrome', svg(100, 100, '0 0 100 100', '#000000', mark()));
for (const [name, color, accent] of [
  ['logo-horizontal', '#244D3C', 'currentColor'],
  ['logo-horizontal-reverse', '#F5F7F2', '#C7E7A0'],
]) save(name, svg(352, 100, '0 0 352 100', color,
  `${mark(accent)}<g transform="translate(112 15)">${lettering}</g>`));
// Android adaptive artwork stays inside the central safe region; no baked mask.
save('adaptive-foreground', svg(432, 432, '0 0 432 432', '#F5F7F2',
  `<g transform="translate(91 91) scale(2.5)">${mark('#C7E7A0')}</g>`));
save('adaptive-monochrome', svg(432, 432, '0 0 432 432', '#000000',
  `<g transform="translate(91 91) scale(2.5)">${mark()}</g>`));
save('icon', svg(1024, 1024, '0 0 1024 1024', '#F5F7F2',
  `<path fill="#244D3C" d="M0 0h1024v1024H0z"/><g transform="translate(162 162) scale(7)">${mark('#C7E7A0')}</g>`));
save('play-icon', svg(512, 512, '0 0 1024 1024', '#F5F7F2',
  `<path fill="#244D3C" d="M0 0h1024v1024H0z"/><g transform="translate(162 162) scale(7)">${mark('#C7E7A0')}</g>`));
save('splash', svg(288, 288, '0 0 100 100', '#F5F7F2', mark('#C7E7A0')));
console.log('Exported approved Cestio SVG artwork to assets/brand.');
