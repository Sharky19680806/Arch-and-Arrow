'use strict';
// Mascot "Zip" and the four quest themes. Pure functions: used by the PDF builders AND bundled into the browser Puzzle Maker.
const THEMES = {
  space:  { id: 'space',  name: 'Space',  world: 'Starlight Galaxy', main: '#4a6bc6', soft: '#eef3fd', suit: '#5b7fd6', visor: '#bfe3ff', accent: '#f2b84b' },
  ocean:  { id: 'ocean',  name: 'Ocean',  world: 'Coral Reef',       main: '#0b7f99', soft: '#e6f6f9', suit: '#2aa6bf', visor: '#d4f4f8', accent: '#ff9f6e' },
  dino:   { id: 'dino',   name: 'Dino',   world: 'Dino Valley',      main: '#3a8449', soft: '#eef7e9', suit: '#58a85a', visor: '#e8f5c8', accent: '#f08a3c' },
  jungle: { id: 'jungle', name: 'Jungle', world: 'Jungle Trail',     main: '#a85a1a', soft: '#fdf1e3', suit: '#2f9a6b', visor: '#dff5e3', accent: '#f2c14e' },
};
const f = v => Math.round(v * 10) / 10;
const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const starPts = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return `${f(x + rr * Math.cos(a))},${f(y + rr * Math.sin(a))}`; }).join(' ');

// Zip, drawn around the origin (about 100 wide x 160 tall at h=130). moods: happy | cheer | wave | think
function mascot(x, y, h, mood = 'happy', themeId = 'space') {
  const t = THEMES[themeId] || THEMES.space, k = h / 130, S = '#222';
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * 1000) / 1000})" stroke="${S}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">`;
  const arm = (sx, d) => `<path d="${d}" fill="none" stroke="${S}" stroke-width="13"/><path d="${d}" fill="none" stroke="${t.suit}" stroke-width="7.5"/>`;
  const L = mood === 'cheer', Rr = mood === 'cheer' || mood === 'wave';
  s += arm(-1, L ? 'M-22,42 Q-44,22 -44,-2' : 'M-22,42 Q-36,56 -34,66') + arm(1, Rr ? 'M22,42 Q44,22 44,-2' : mood === 'think' ? 'M22,42 Q40,40 14,26' : 'M22,42 Q36,56 34,66');
  s += `<circle cx="${L ? -44 : -34}" cy="${L ? -4 : 68}" r="7" fill="#fff"/><circle cx="${Rr ? 44 : mood === 'think' ? 13 : 34}" cy="${Rr ? -4 : mood === 'think' ? 25 : 68}" r="7" fill="#fff"/>`;
  s += `<rect x="-22" y="30" width="44" height="44" rx="15" fill="${t.suit}"/><rect x="-20" y="72" width="17" height="13" rx="6.5" fill="#fff"/><rect x="3" y="72" width="17" height="13" rx="6.5" fill="#fff"/>`;
  s += `<polygon points="${starPts(0, 53, 10)}" fill="${t.accent}" stroke-width="1.5"/>`;
  if (themeId === 'space' || !THEMES[themeId]) s += `<line x1="0" y1="-44" x2="0" y2="-60"/><polygon points="${starPts(0, -66, 9)}" fill="${t.accent}" stroke-width="2"/>`;
  else if (themeId === 'ocean') s += `<path d="M30,-24 q22,-8 18,-40" fill="none" stroke="${S}" stroke-width="10"/><path d="M30,-24 q22,-8 18,-40" fill="none" stroke="${t.accent}" stroke-width="5"/><circle cx="48" cy="-66" r="5" fill="${t.accent}" stroke-width="2"/>`;
  else if (themeId === 'dino') s += [-20, 0, 20].map((dx, i) => `<polygon points="${dx - 9},-40 ${dx},${-62 + Math.abs(dx) * .3} ${dx + 9},-40" fill="${t.accent}" stroke-width="2.5"/>`).join('');
  else if (themeId === 'jungle') s += `<path d="M0,-42 q-22,-8 -14,-32 q22,4 14,32 z" fill="#4ab36e" stroke-width="2.5"/><line x1="0" y1="-42" x2="-9" y2="-62" stroke-width="2"/>`;
  s += `<circle cx="0" cy="-8" r="39" fill="#fff"/><ellipse cx="0" cy="-6" rx="29" ry="25" fill="${t.visor}"/>`;
  s += `<circle cx="-11" cy="-11" r="4.2" fill="${S}" stroke="none"/><circle cx="11" cy="-11" r="4.2" fill="${S}" stroke="none"/><circle cx="-9.6" cy="-12.4" r="1.4" fill="#fff" stroke="none"/><circle cx="12.4" cy="-12.4" r="1.4" fill="#fff" stroke="none"/>`;
  s += mood === 'cheer' ? `<path d="M-11,3 Q0,22 11,3 Z" fill="#fff" stroke-width="2.5"/>` : mood === 'think' ? `<path d="M-7,9 L7,7" fill="none"/>` : `<path d="M-10,4 Q0,15 10,4" fill="none"/>`;
  s += `<ellipse cx="-19" cy="3" rx="5" ry="3" fill="#f59ab5" stroke="none" opacity=".8"/><ellipse cx="19" cy="3" rx="5" ry="3" fill="#f59ab5" stroke="none" opacity=".8"/>`;
  return s + '</g>';
}
const mascotSvg = (px, mood, themeId) => `<svg viewBox="-52 -80 104 168" width="${f(px * 104 / 168)}" height="${px}" xmlns="http://www.w3.org/2000/svg">${mascot(0, 0, 130, mood, themeId)}</svg>`;

// Light decorative icons for page corners (themed). Returns SVG markup for a w x h box.
function decor(themeId, w, h, seed = 7) {
  const t = THEMES[themeId] || THEMES.space, r = rng(seed); let s = '';
  for (let i = 0; i < 9; i++) {
    const x = w * (.1 + .85 * r()), y = h * (.12 + .8 * r()), z = 6 + r() * 12, c = i % 2 ? t.accent : t.main;
    if (themeId === 'space') s += i % 3 ? `<polygon points="${starPts(x, y, z)}" fill="${c}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(z * .8)}" fill="${c}"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(z * 1.5)}" ry="${f(z * .35)}" fill="none" stroke="${t.main}" stroke-width="2"/>`;
    else if (themeId === 'ocean') s += i % 3 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(z * .7)}" fill="none" stroke="${c}" stroke-width="2.5"/>` : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(z)}" ry="${f(z * .6)}" fill="${c}"/><polygon points="${f(x + z)},${f(y)} ${f(x + z * 1.8)},${f(y - z * .6)} ${f(x + z * 1.8)},${f(y + z * .6)}" fill="${c}"/>`;
    else if (themeId === 'dino') s += i % 3 ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(z * .6)}" ry="${f(z * .85)}" fill="${c}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(z * .55)}" fill="${c}"/><circle cx="${f(x - z * .7)}" cy="${f(y - z * .8)}" r="${f(z * .25)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y - z)}" r="${f(z * .25)}" fill="${c}"/><circle cx="${f(x + z * .7)}" cy="${f(y - z * .8)}" r="${f(z * .25)}" fill="${c}"/>`;
    else s += `<path d="M${f(x)},${f(y)} q${f(-z)},${f(-z * .6)} ${f(-z * .2)},${f(-z * 1.4)} q${f(z * 1.1)},${f(z * .5)} ${f(z * .2)},${f(z * 1.4)} z" fill="${c}"/>`;
  }
  return s;
}
module.exports = { THEMES, mascot, mascotSvg, decor, starPts, rng };
