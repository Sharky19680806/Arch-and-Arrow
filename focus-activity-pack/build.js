'use strict';
// Focus Quest: generates a 100-activity printable pack (PDF, US Letter + A4) with answer key.
// Run: node build.js            (needs Playwright + Chromium)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const OUT = path.join(__dirname, 'dist');
const brandArt = require('./brand-art.js'), { slugFor, hintFor } = require('./hints-data.js');
let DOMAIN = 'https://yourbrand.com'; try { DOMAIN = JSON.parse(fs.readFileSync(path.join(__dirname, 'website-src', 'site.config.json'), 'utf8')).domain || DOMAIN; } catch (e) { /* default */ }
const VAR = { calm: false, theme: (typeof process !== 'undefined' && process.env && process.env.THEME) || 'space' };
const setVariant = v => Object.assign(VAR, v);

/* ---------- utils ---------- */
const mulberry = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const R = (r, n) => Math.floor(r() * n);
const pick = (r, a) => a[R(r, a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(r, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const f = v => Math.round(v * 10) / 10;

const W = 700, H = 640;
const COL = ['#E69F00', '#56B4E9', '#009E73', '#D55E00', '#CC79A7', '#0072B2'];   // colour-blind-safe palette
const COLN = ['orange', 'sky blue', 'green', 'red', 'pink', 'blue'];
const SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];

const svg = b => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
const ring = (x, y, rad) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="none" stroke="#e11d48" stroke-width="4"/>`;
const txt = (x, y, s, size = 18, fill = '#222', weight = 700) => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
const line = (x1, y1, x2, y2, sw = 4, c = '#222') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;

function shape(t, x, y, r, fill = 'none', o = {}) {
  const stroke = o.stroke || '#222', sw = o.sw ?? 2.5;
  const at = `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`;
  const poly = pts => `<polygon points="${pts.map(p => p.map(f).join(',')).join(' ')}" ${at}/>`;
  const reg = (n, off) => Array.from({ length: n }, (_, i) => { const a = off + i * 2 * Math.PI / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  switch (t) {
    case 'circle': return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${at}/>`;
    case 'square': return `<rect x="${f(x - r * .85)}" y="${f(y - r * .85)}" width="${f(r * 1.7)}" height="${f(r * 1.7)}" rx="4" ${at}/>`;
    case 'triangle': return poly(reg(3, -Math.PI / 2));
    case 'diamond': return poly([[x, y - r], [x + r * .8, y], [x, y + r], [x - r * .8, y]]);
    case 'hexagon': return poly(reg(6, 0));
    case 'star': { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); } return poly(p); }
  }
}
function scatter(r, n, x0, y0, x1, y1, md) {
  const pts = []; let tries = 0;
  while (pts.length < n && tries++ < 20000) {
    const p = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
    if (pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) >= md)) pts.push(p);
  }
  return pts;
}

/* ---------- activity generators: each returns {art, sol, ans} ---------- */
function genMaze(r, lvl) {
  const cols = [8, 10, 13, 17][lvl - 1], rows = [7, 9, 11, 14][lvl - 1];
  const cells = Array.from({ length: rows * cols }, () => ({ N: 1, E: 1, S: 1, W: 1, v: 0 }));
  const id = (y, x) => y * cols + x;
  const D = [['N', 0, -1, 'S'], ['E', 1, 0, 'W'], ['S', 0, 1, 'N'], ['W', -1, 0, 'E']];
  const st = [[0, 0]]; cells[0].v = 1;
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const nb = D.filter(([, dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !cells[id(ny, nx)].v; });
    if (!nb.length) { st.pop(); continue; }
    const [d, dx, dy, o] = pick(r, nb), nx = x + dx, ny = y + dy;
    cells[id(y, x)][d] = 0; cells[id(ny, nx)][o] = 0; cells[id(ny, nx)].v = 1; st.push([nx, ny]);
  }
  const end = id(rows - 1, cols - 1);
  cells[0].N = 0; cells[end].S = 0;
  const cs = Math.min(640 / cols, 520 / rows), ox = (W - cs * cols) / 2, oy = 60;
  const prev = new Array(rows * cols).fill(-1), q = [0]; prev[0] = 0;
  while (q.length) {
    const c = q.shift(), x = c % cols, y = (c / cols) | 0;
    for (const [d, dx, dy] of D) {
      if (cells[c][d]) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const n = id(ny, nx); if (prev[n] < 0) { prev[n] = c; q.push(n); }
    }
  }
  const path = []; for (let c = end; ; c = prev[c]) { path.push(c); if (c === 0) break; }
  const pts = path.reverse().map(c => `${f(ox + (c % cols + .5) * cs)},${f(oy + (((c / cols) | 0) + .5) * cs)}`);
  let b = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = cells[id(y, x)], X = ox + x * cs, Y = oy + y * cs;
    if (c.N) b += line(X, Y, X + cs, Y); if (c.W) b += line(X, Y, X, Y + cs);
    if (x === cols - 1 && c.E) b += line(X + cs, Y, X + cs, Y + cs);
    if (y === rows - 1 && c.S) b += line(X, Y + cs, X + cs, Y + cs);
  }
  b += txt(ox + cs / 2, oy - 24, 'START', 18, '#0a7') + txt(ox + (cols - .5) * cs, oy + rows * cs + 24, 'FINISH', 18, '#d33');
  const over = `<polyline points="${pts.join(' ')}" fill="none" stroke="#e11d48" stroke-width="5" stroke-linejoin="round" opacity=".85"/>`;
  return { art: svg(b), sol: svg(b + over), ans: 'Red line shows one path.' };
}

function genPattern(r, lvl) {
  const unit = lvl + 1, rowsN = 4, total = unit * 2 + 2, cw = Math.min(78, 640 / total);
  let b = '', over = '';
  for (let i = 0; i < rowsN; i++) {
    const items = []; const seen = new Set();
    while (items.length < unit) { const it = [pick(r, SHAPES), pick(r, COL)]; const k = it.join(); if (!seen.has(k)) { seen.add(k); items.push(it); } }
    const cy = 90 + i * 140, x0 = (W - total * cw) / 2 + cw / 2;
    b += txt(24, cy, i + 1, 22, '#888');
    for (let k = 0; k < total; k++) {
      const [t, c] = items[k % unit], x = x0 + k * cw + 8;
      if (k < total - 2) b += shape(t, x, cy, cw * .36, c);
      else { b += `<rect x="${f(x - cw * .42)}" y="${f(cy - cw * .42)}" width="${f(cw * .84)}" height="${f(cw * .84)}" rx="8" fill="none" stroke="#888" stroke-width="2.5" stroke-dasharray="6 5"/>`; over += shape(t, x, cy, cw * .36, c); }
    }
  }
  return { art: svg(b), sol: svg(b + over), ans: 'Answers drawn in the dashed boxes.' };
}

function genOdd(r, lvl) {
  const cols = [6, 7, 8][lvl - 1], rows = 2; let b = '', over = '';
  for (let p = 0; p < 3; p++) {
    const t = pick(r, SHAPES), c = pick(r, COL), cs = Math.min(640 / cols, 180 / rows), y0 = 30 + p * 205, x0 = (W - cs * cols) / 2;
    const odd = R(r, cols * rows); let t2 = pick(r, SHAPES.filter(s => s !== t)), c2 = pick(r, COL.filter(x => x !== c));
    b += `<rect x="${f(x0 - 6)}" y="${y0 - 6}" width="${f(cs * cols + 12)}" height="${f(cs * rows + 12)}" rx="12" fill="none" stroke="#ddd" stroke-width="2"/>`;
    for (let i = 0; i < cols * rows; i++) {
      const x = x0 + (i % cols + .5) * cs, y = y0 + (((i / cols) | 0) + .5) * cs; let s = t, col = c, rad = cs * .36;
      if (i === odd) { if (lvl === 1) { s = t2; col = c2; } else if (lvl === 2) s = t2; else rad *= .78; }
      b += shape(s, x, y, rad, col); if (i === odd) over += ring(x, y, cs * .46);
    }
  }
  return { art: svg(b), sol: svg(b + over), ans: 'One different shape circled in each box.' };
}

function genMemory(r, lvl) {
  const n = [3, 4, 5, 6][lvl - 1], cs = Math.floor(250 / n), gx = (W - n * cs) / 2;
  const cells = Array.from({ length: n * n }, () => r() < .65 ? [pick(r, SHAPES), pick(r, COL)] : null);
  const grid = (y0, fill) => {
    let g = '';
    for (let i = 0; i < n * n; i++) {
      const x = gx + (i % n) * cs, y = y0 + ((i / n) | 0) * cs;
      g += `<rect x="${f(x)}" y="${f(y)}" width="${cs}" height="${cs}" fill="none" stroke="#999" stroke-width="2"/>`;
      if (fill && cells[i]) g += shape(cells[i][0], x + cs / 2, y + cs / 2, cs * .34, cells[i][1]);
    }
    return g;
  };
  let b = txt(W / 2, 22, '1. STUDY for 20 seconds', 18, '#555') + grid(45, true)
    + `<line x1="40" y1="318" x2="660" y2="318" stroke="#bbb" stroke-width="2" stroke-dasharray="3 7"/>` + txt(W / 2, 336, '✂ fold here and cover the top  ·  2. DRAW what you remember', 15, '#888', 600) + grid(352, false);
  let over = ''; for (let i = 0; i < n * n; i++) if (cells[i]) { const x = gx + (i % n) * cs, y = 352 + ((i / n) | 0) * cs; over += shape(cells[i][0], x + cs / 2, y + cs / 2, cs * .34, cells[i][1]); }
  return { art: svg(b), sol: svg(b + over), ans: 'The bottom grid should match the top.' };
}

function genCode(r, lvl) {
  const k = [3, 4, 6, 6][lvl - 1], cols = [8, 10, 12, 14][lvl - 1], rows = [6, 7, 8, 9][lvl - 1];
  const idx = shuffle(r, [0, 1, 2, 3, 4, 5]).slice(0, k), L = 'ABCDEF';
  const g = Array.from({ length: rows }, () => []); const half = Math.ceil(cols / 2);
  for (let y = 0; y < rows; y++) for (let x = 0; x < half; x++) { const v = R(r, k); g[y][x] = v; g[y][cols - 1 - x] = v; }
  let b = '', over = ''; const lw = 100, lx0 = (W - k * lw) / 2 + lw / 2;
  for (let i = 0; i < k; i++) b += txt(lx0 + i * lw - 28, 38, L[i] + ' =', 22) + `<rect x="${f(lx0 + i * lw - 10)}" y="22" width="34" height="32" rx="6" fill="${COL[idx[i]]}" stroke="#222" stroke-width="2"/>` + txt(lx0 + i * lw + 7, 70, COLN[idx[i]], 13, '#555', 600);
  const cs = Math.min(640 / cols, 480 / rows), ox = (W - cs * cols) / 2, oy = 110;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const cx = ox + (x + .5) * cs, cy = oy + (y + .5) * cs;
    b += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cs * .44)}" fill="#fff" stroke="#222" stroke-width="2"/>` + txt(cx, cy, L[g[y][x]], cs * .38, '#444');
    over += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cs * .44)}" fill="${COL[idx[g[y][x]]]}" stroke="#222" stroke-width="2"/>` + txt(cx, cy, L[g[y][x]], cs * .38, '#fff');
  }
  return { art: svg(b), sol: svg(b + over), ans: 'Fully coloured picture is symmetrical.' };
}

function genCount(r, lvl) {
  const t = [3, 4, 5][lvl - 1], mx = [6, 8, 9][lvl - 1], types = shuffle(r, SHAPES).slice(0, t), cols = shuffle(r, COL);
  const want = types.map(() => 2 + R(r, mx - 1)); const seq = []; want.forEach((c, i) => { for (let j = 0; j < c; j++) seq.push(i); });
  const pts = scatter(r, seq.length, 45, 35, 655, 385, 54), order = shuffle(r, seq).slice(0, pts.length);
  const got = types.map(() => 0); let b = '', over = '';
  pts.forEach((p, i) => { const ti = order[i]; got[ti]++; b += shape(types[ti], p[0], p[1], 21, cols[ti]); });
  const w = 640 / t;
  types.forEach((ty, i) => {
    const x = 30 + w * (i + .5);
    b += shape(ty, x - 40, 470, 22, cols[i]) + txt(x - 6, 470, '=', 26) + `<line x1="${f(x + 8)}" y1="490" x2="${f(x + 62)}" y2="490" stroke="#222" stroke-width="2.5"/>`;
    over += txt(x + 35, 470, got[i], 30, '#e11d48');
  });
  return { art: svg(b), sol: svg(b + over), ans: types.map((x, i) => `${x}: ${got[i]}`).join(', ') };
}

function genMatch(r, lvl) {
  const n = [5, 6, 7][lvl - 1], combos = []; SHAPES.forEach(s => COL.forEach(c => combos.push([s, c])));
  const L = shuffle(r, combos).slice(0, n), perm = shuffle(r, [...Array(n).keys()]);
  const dy = 540 / n, y = i => 60 + (i + .5) * dy;
  const counts = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, n);
  let b = txt(150, 28, 'LEFT', 14, '#999') + txt(550, 28, lvl === 1 ? 'SAME' : lvl === 2 ? 'SHADOW' : 'NUMBER', 14, '#999'), over = '';
  for (let i = 0; i < n; i++) {
    const yl = y(i), yr = y(perm.indexOf(i)); // right slot of item i
    if (lvl < 3) b += shape(L[i][0], 130, yl, Math.min(30, dy * .38), L[i][1]);
    else for (let j = 0; j < counts[i]; j++) b += `<circle cx="${f(60 + (j % 6) * 26)}" cy="${f(yl - 13 + ((j / 6) | 0) * 26)}" r="9" fill="${COL[i % 6]}" stroke="#222" stroke-width="2"/>`;
    b += `<circle cx="250" cy="${f(yl)}" r="7" fill="#222"/>`;
    over += line(250, yl, 450, yr, 4, '#e11d48');
  }
  for (let s = 0; s < n; s++) {
    const i = perm[s], ys = y(s);
    if (lvl === 1) b += shape(L[i][0], 570, ys, Math.min(30, dy * .38), L[i][1]);
    else if (lvl === 2) b += shape(L[i][0], 570, ys, Math.min(30, dy * .38), '#bbb', { stroke: '#999' });
    else b += txt(570, ys, counts[i], 34);
    b += `<circle cx="450" cy="${f(ys)}" r="7" fill="#222"/>`;
  }
  return { art: svg(b), sol: svg(b + over), ans: 'Red lines show the matches.' };
}

function genSpot(r, lvl) {
  const k = [3, 4, 5, 6][lvl - 1], m = [10, 13, 16, 18][lvl - 1];
  const draw = (y0, items, mods, mark) => {
    let s = `<rect x="20" y="${y0}" width="660" height="280" rx="14" fill="none" stroke="#ccc" stroke-width="2.5"/>`, o = '';
    items.forEach((it, i) => {
      const md = mods[i]; let [t, c, x, y] = it;
      if (md === 'missing') { if (mark) o += ring(x, y, 34); return; }
      if (md === 'color') c = pick(mulberry(i + 7), COL.filter(z => z !== c)); if (md === 'type') t = pick(mulberry(i + 3), SHAPES.filter(z => z !== t));
      s += shape(t, x, y, 24, c); if (md && mark) o += ring(x, y, 34);
    });
    return [s, o];
  };
  const pts = scatter(r, m, 55, 0, 645, 205, 72);
  const base = pts.map(p => [pick(r, SHAPES), pick(r, COL), p[0], p[1]]);
  const A = base.map(it => [it[0], it[1], it[2], it[3] + 62]), B = base.map(it => [it[0], it[1], it[2], it[3] + 372]);
  const mods = new Array(base.length).fill(null); shuffle(r, [...Array(base.length).keys()]).slice(0, k).forEach(i => mods[i] = pick(r, ['color', 'type', 'missing']));
  const [a] = draw(30, A, new Array(base.length).fill(null), false), [bb, ov] = draw(335, B, mods, true);
  const b = a + bb + txt(W / 2, 320, `Find ${k} differences ↓`, 17, '#666');
  return { art: svg(b), sol: svg(b + ov), ans: `${k} differences circled in the bottom picture.` };
}

function genDots(r, lvl) {
  const N = [14, 22, 32, 44][lvl - 1], kk = pick(r, [3, 4, 5, 6, 7]), amp = .28 + r() * .14, cx = 350, cy = 330, R0 = 215 / (1 + amp);
  const pts = Array.from({ length: N }, (_, i) => { const th = i / N * 2 * Math.PI - Math.PI / 2, rr = R0 * (1 + amp * Math.cos(kk * th)); return [cx + rr * Math.cos(th), cy + rr * Math.sin(th)]; });
  let b = ''; pts.forEach((p, i) => { const d = Math.hypot(p[0] - cx, p[1] - cy), lx = p[0] + (p[0] - cx) / d * 20, ly = p[1] + (p[1] - cy) / d * 20; b += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#222"/>` + txt(lx, ly, i + 1, 16, '#444'); });
  const over = `<polygon points="${pts.map(p => p.map(f).join(',')).join(' ')}" fill="rgba(86,180,233,.25)" stroke="#e11d48" stroke-width="4" stroke-linejoin="round"/>`;
  return { art: svg(b), sol: svg(over + b), ans: 'Join 1 to ' + N + ', then back to 1.' };
}

function genCancel(r, lvl) {
  const rows = [6, 8, 10][lvl - 1], cols = [8, 10, 12][lvl - 1], letters = lvl === 3;
  const set = letters ? ['b', 'd', 'p', 'q'] : shuffle(r, SHAPES).slice(0, lvl === 1 ? 4 : 6), target = set[0];
  const cs = Math.min(640 / cols, 490 / rows), ox = (W - cs * cols) / 2, oy = 95;
  const col = pick(r, COL); let b = txt(W / 2 - 110, 40, 'Circle every', 22) + (letters ? txt(W / 2 + 20, 40, target, 42, '#222', 800) : shape(target, W / 2 + 20, 40, 22, col)), over = '', cnt = 0;
  b += `<rect x="${f(ox - 6)}" y="${oy - 6}" width="${f(cs * cols + 12)}" height="${f(cs * rows + 12)}" rx="12" fill="none" stroke="#ddd" stroke-width="2"/>`;
  for (let i = 0; i < rows * cols; i++) {
    const x = ox + (i % cols + .5) * cs, y = oy + (((i / cols) | 0) + .5) * cs, s = r() < .22 ? target : pick(r, set);
    b += letters ? txt(x, y, s, cs * .62, '#222', 700) : shape(s, x, y, cs * .32, col);
    if (s === target) { cnt++; over += ring(x, y, cs * .42); }
  }
  return { art: svg(b), sol: svg(b + over), ans: `There are ${cnt} to find.` };
}

/* ---------- catalogue ---------- */
const TYPES = [
  { name: 'Maze Mission', skill: 'Planning', gen: genMaze, color: COL[0], goal: 'Plan ahead and steer a pencil along a path.', ins: 'Find a way from START to FINISH without crossing a wall. Use a pencil so you can erase.' },
  { name: 'Pattern Parade', skill: 'Patterns & reasoning', gen: genPattern, color: COL[1], goal: 'Spot the rule and carry it on.', ins: 'Look at each row. Draw and colour the next two shapes in the empty boxes.' },
  { name: 'Odd One Out', skill: 'Visual attention', gen: genOdd, color: COL[2], goal: 'Scan carefully and notice small differences.', ins: 'In each box, all the shapes match except one. Circle the odd one out.' },
  { name: 'Memory Grid', skill: 'Working memory', gen: genMemory, color: COL[3], goal: 'Hold a picture in your mind, then rebuild it.', ins: 'Study the top grid for 20 seconds. Fold the page to cover it, then draw what you remember below.' },
  { name: 'Colour Code', skill: 'Following instructions', gen: genCode, color: COL[4], goal: 'Follow a code to reveal a hidden pattern.', ins: 'Colour each circle using the code at the top. Watch for the pattern that appears!' },
  { name: 'Count Quest', skill: 'Counting & focus', gen: genCount, color: COL[5], goal: 'Count carefully without losing your place.', ins: 'Count each kind of shape and write the number on the line. Tip: tick each one as you count.' },
  { name: 'Match-Up', skill: 'Matching & logic', gen: genMatch, color: COL[0], goal: 'Connect things that belong together.', ins: 'Draw a line from each item on the left to its match on the right. Use a ruler for tidy lines.' },
  { name: 'Spot the Difference', skill: 'Observation', gen: genSpot, color: COL[1], goal: 'Compare two pictures slowly and carefully.', ins: 'The two pictures are not the same. Find every difference and circle it in the bottom picture.' },
  { name: 'Connect the Dots', skill: 'Number order', gen: genDots, color: COL[2], goal: 'Follow numbers in order to reveal a shape.', ins: 'Start at 1 and draw a line to 2, then 3, and so on. Finish by joining the last dot back to 1.' },
  { name: 'Symbol Hunt', skill: 'Sustained attention', gen: genCancel, color: COL[3], goal: 'Stay focused while searching a busy page.', ins: 'Find and circle every matching symbol. Go row by row so you do not miss any.' },
];
const lvlOf = n => n < 4 ? 1 : n < 7 ? 2 : 3;
const SKILL_COUNT = TYPES.length, PER = 10;

/* ---------- pages ---------- */
const brand = cfg.brandName, A = cfg.accent;
const acts = [];
TYPES.forEach((T, ti) => { for (let n = 0; n < PER; n++) { const g = T.gen(mulberry(cfg.seed + ti * 1000 + n * 17), lvlOf(n)); acts.push({ num: ti * PER + n + 1, T, ti, n, lvl: lvlOf(n), ...g }); } });
const FIRST_ACT_PAGE = 6;
let pageNo = 0; const pn = () => `<div class="pn">${brand} · ${cfg.productTitle} · ${++pageNo}</div>`;

const decor = (r) => { let s = ''; for (let i = 0; i < 26; i++) s += shape(pick(r, SHAPES), 40 + r() * 620, 30 + r() * 580, 12 + r() * 22, pick(r, COL), { sw: 0 }); return `<svg class="decor" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" opacity=".28">${s}</svg>`; };

const cover = () => { pageNo++; return `<section class="page cover">${decor(mulberry(cfg.seed))}
  <div class="cv"><div class="chip">${cfg.ages}</div><h1>${cfg.productTitle}</h1><p class="sub">${cfg.subtitle}</p>
  <div class="badges"><span>100 activities</span><span>Print &amp; go</span><span>Answer key included</span></div></div>
  <div class="cvf">${brand} · ${cfg.website}</div></section>`; };

const guide = () => {
  const rows = TYPES.map((T, i) => `<tr><td><b style="color:${T.color}">●</b> ${T.name}</td><td>${T.skill}</td><td>${i * PER + 1}–${i * PER + PER}</td><td>${FIRST_ACT_PAGE + i * PER}–${FIRST_ACT_PAGE + i * PER + PER - 1}</td></tr>`).join('');
  return `<section class="page guide"><h2>Welcome, grown-up!</h2>
  <p>${cfg.productTitle} is a pack of 100 short paper-and-pencil games. Each one is designed to be finished in about five minutes, so two activities make a tidy ten-minute session.</p>
  <h3>How to use it</h3><ol><li><b>Print what you need.</b> Print single pages as you go, no need to print everything at once.</li>
  <li><b>Pick a spot.</b> A quiet table, pencils and crayons. Switch off the TV.</li>
  <li><b>Read the instructions together</b> the first few times, then let your child lead.</li>
  <li><b>Celebrate effort,</b> not speed. Fill in the star on the tracker page after every activity.</li></ol>
  <h3>Tips</h3><ul><li>Each skill has 10 activities that get gradually harder (★ to ★★★). Start at the beginning of a skill.</li>
  <li>If it feels too hard, do it together or go back one level. If it is too easy, jump ahead.</li>
  <li>Short and happy beats long and tiring. Stop while it is still fun.</li></ul>
  <div class="box">This is an educational activity pack for fun practice. It is not a medical or therapeutic product and does not diagnose or treat any condition.</div>
  ${pn()}</section>
  <section class="page guide"><h2>What's inside</h2><table class="tb"><thead><tr><th>Activity</th><th>Skill practised</th><th>Nos.</th><th>Pages</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>Licence</h3><p>One purchase covers use by your own family or one classroom. Please do not share, resell or upload the files. Thank you for supporting a small business.</p>
  <p class="small">© ${new Date().getFullYear()} ${brand}. All rights reserved.</p>${pn()}</section>`;
};

const plan = () => {
  let body = ''; for (let w = 0; w < 10; w++) { let tds = ''; for (let d = 0; d < 5; d++) { const s = w * 5 + d, a = (2 * s % 10) * 10 + Math.floor(s / 5) + 1, b = ((2 * s + 1) % 10) * 10 + Math.floor(s / 5) + 1; tds += `<td>#${a} + #${b}</td>`; } body += `<tr><th>Week ${w + 1}</th>${tds}</tr>`; }
  return `<section class="page guide"><h2>10-week plan</h2><p>Two activities a day, five days a week, about ten minutes. Every skill gets practised each week, and the levels rise gently. Numbers refer to activity numbers.</p>
  <table class="tb plan"><thead><tr><th></th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr></thead><tbody>${body}</tbody></table>${pn()}</section>`;
};

const tracker = () => {
  const rows = TYPES.map((T, i) => `<div class="tr"><span class="tn" style="background:${T.color}">${T.name}</span>${Array.from({ length: PER }, (_, n) => `<span class="ck">${i * PER + n + 1}</span>`).join('')}</div>`).join('');
  return `<section class="page guide"><h2>My progress tracker</h2><p>Colour in a star when you finish an activity.</p><div class="trk">${rows}</div>${pn()}</section>`;
};

const actPage = a => { const ch = chrome(a.T.name); return `<section class="page act" style="--c:${a.T.color}">${ch.dec}
  <div class="top"><span class="tag">${a.T.skill}</span><span class="stars">${'★'.repeat(a.lvl)}<i>${'★'.repeat(3 - a.lvl)}</i></span></div>
  <h2><span class="num">${a.num}</span>${a.T.name}</h2><p class="goal">${a.T.goal}</p><p class="ins"><b>How to play:</b> ${a.T.ins}${ch.tip}</p>
  <div class="art">${ch.art(a.art)}</div><div class="ft"><span>Name: ______________</span><span>Time: _______ min</span><span>Done: ☆ ☆ ☆</span></div>${ch.qr}${pn()}</section>`; };

const key = () => {
  let out = ''; for (let i = 0; i < acts.length; i += 6) {
    out += `<section class="page guide"><h2>Answer key</h2><div class="kg">${acts.slice(i, i + 6).map(a => `<div class="kc"><b style="color:${a.T.color}">#${a.num} ${a.T.name}</b>${a.sol}<small>${a.ans}</small></div>`).join('')}</div>${pn()}</section>`;
  } return out;
};

const cert = () => `<section class="page cert"><div class="cf"><div class="chip">${cfg.productTitle}</div><h1>Certificate of Awesome Focus</h1><p>This certificate is proudly presented to</p><div class="ln"></div><p>for completing all 100 activities with patience and determination.</p>
  <div class="sig"><span>Date: ______________</span><span>Signed: ______________</span></div><div class="big">★ ★ ★ ★ ★</div></div>${pn()}</section>`;


/* ---------- themed chrome: mascot tip, QR hint link, corner decor, calm/ink-saver variant ---------- */
const qrSvg = url => { const q = require('qrcode-generator')(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); };
function chrome(typeName) {
  const slug = slugFor(typeName), h = slug && hintFor(slug);
  const tip = h ? `<span class="zip">${VAR.calm ? '' : brandArt.mascotSvg(64, 'happy', VAR.theme)}<i>${VAR.calm ? 'Tip' : 'Zip says'}: ${h.tip}</i></span>` : '';
  const qr = h ? `<div class="qr">${qrSvg(`${DOMAIN}/hints/${slug}.html`)}<small>Stuck? Scan for hints &amp; read-aloud</small></div>` : '';
  const dec = VAR.calm ? '' : `<svg class="dec" viewBox="0 0 260 110" xmlns="http://www.w3.org/2000/svg">${brandArt.decor(VAR.theme, 260, 110, 7)}</svg>`;
  const art = s => VAR.calm ? s.replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => { const l = .299 * parseInt(h.slice(0, 2), 16) + .587 * parseInt(h.slice(2, 4), 16) + .114 * parseInt(h.slice(4), 16); if (l < 90) return m; const v = Math.round(255 - (255 - l) * .5).toString(16).padStart(2, '0'); return '#' + v + v + v; }) : s;
  return { tip, qr, dec, art };
}
const variantCss = () => { const t = brandArt.THEMES[VAR.theme] || brandArt.THEMES.space; return `
.zip{display:flex;align-items:center;gap:8px;margin-top:5px;font-size:10pt;color:#334}.zip svg{flex:none}.zip i{font-style:normal}
.qr{position:absolute;right:.42in;bottom:.2in;width:.66in;text-align:center;font-size:4.6pt;line-height:1.1;color:#667}.qr svg{width:.52in;height:.52in;display:block;margin:0 auto 1px}
.dec{position:absolute;top:0;right:0;width:2.6in;height:1.1in;opacity:.28;pointer-events:none}
.act .top,.act h2,.act .goal,.act .ins{position:relative}.act .ft{margin-right:.8in}
${VAR.calm ? `.act{border:3px solid #444}.num{background:#333}.tag{background:#555}.cover{background:#fff}.cover .decor{display:none}.cv{background:#fff}.cv h1,.guide h2,.cf h1{color:#222}.chip{background:#333}.badges span{border-color:#333}.stars{color:#555}body{letter-spacing:.025em;word-spacing:.08em}.ins{font-size:12pt;line-height:1.65;background:#f2f2f2}.goal{font-size:12pt}.tb thead th{background:#eee}` : `.num{background:${t.main}}.cv h1,.guide h2,.cf h1{color:${t.main}}.chip{background:${t.main}}.badges span{border-color:${t.main}}.cover{background:linear-gradient(160deg,${t.soft},#fff7e2)}.ins{background:${t.soft}}`}`; };

const css = (size, w, h) => `
@page{size:${size};margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#1d1b2e;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:${w};height:${h};position:relative;overflow:hidden;page-break-after:always;padding:.55in .6in .6in;display:flex;flex-direction:column}
.pn{position:absolute;bottom:.25in;left:0;right:0;text-align:center;font-size:9pt;color:#9a98ad}
h1,h2,h3{margin:0 0 .4em;line-height:1.15}
.act{border:10px solid var(--c)}
.act .top{display:flex;justify-content:space-between;align-items:center;font-size:10pt}
.tag{background:var(--c);color:#fff;border-radius:99px;padding:3px 12px;font-weight:700}
.stars{color:#f2b84b;font-size:14pt;letter-spacing:2px}.stars i{color:#ddd;font-style:normal}
.act h2{font-size:24pt;margin:10px 0 2px;display:flex;align-items:center;gap:12px}
.num{background:#1d1b2e;color:#fff;border-radius:12px;min-width:50px;text-align:center;font-size:18pt;padding:2px 8px}
.goal{color:#5f5d73;margin:0 0 6px;font-size:11pt}.ins{background:#f4f6fb;border-radius:12px;padding:8px 12px;margin:0 0 8px;font-size:11pt}
.art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}.art svg{width:100%;height:100%}
.ft{display:flex;justify-content:space-between;font-size:10.5pt;border-top:2px dashed #d5d8e4;padding-top:8px;margin-bottom:14px}
.cover{background:linear-gradient(160deg,#eef3fd,#fff7e2);justify-content:center;align-items:center;text-align:center}
.cover .decor{position:absolute;inset:0;width:100%;height:100%}
.cv{position:relative;z-index:1;background:rgba(255,255,255,.88);border-radius:32px;padding:56px 40px;width:88%}
.cv h1{font-size:64pt;color:${A};letter-spacing:-1px}.sub{font-size:19pt;margin:0 0 24px}
.chip{display:inline-block;background:${A};color:#fff;border-radius:99px;padding:6px 18px;font-weight:700;margin-bottom:18px}
.badges span{display:inline-block;background:#fff;border:2px solid ${A};border-radius:99px;padding:6px 14px;margin:4px;font-weight:600;font-size:11pt}
.cvf{position:absolute;bottom:.4in;color:#555;font-weight:600}
.guide h2{font-size:26pt;color:${A}}.guide h3{margin-top:18px;font-size:14pt}.guide p,.guide li{font-size:11.5pt;line-height:1.55}
.box{background:#fff7d6;border-radius:12px;padding:12px 16px;margin-top:16px;font-size:10.5pt}.small{color:#888;font-size:9.5pt!important}
.tb{width:100%;border-collapse:collapse;font-size:11pt}.tb th,.tb td{border:1px solid #dfe2ee;padding:8px 10px;text-align:left}.tb thead th{background:#eef3fd}
.plan td{text-align:center;font-size:11pt;padding:15px 6px}.plan th{padding:15px 10px}.plan th:first-child{background:#eef3fd}
.trk .tr{display:flex;align-items:center;gap:6px;margin:9px 0}.tn{color:#fff;font-weight:700;border-radius:10px;padding:8px 10px;width:1.9in;font-size:10pt}
.ck{flex:1;aspect-ratio:1;border:2px solid #ccc;border-radius:8px;display:grid;place-items:center;font-size:8pt;color:#999;max-width:.5in}
.kg{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr));gap:10px;flex:1;min-height:0;margin-bottom:.3in}.kc{border:1px solid #e0e3ee;border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;min-height:0;font-size:9pt}
.kc svg{flex:1 1 0;height:0;min-height:0;width:100%}.kc{overflow:hidden}.kc small{color:#666}
.cert{background:#fffdf5;padding:.4in}.cf{flex:1;border:8px double ${A};border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:30px}
.cf h1{font-size:34pt;color:${A}}.cf p{font-size:14pt}.ln{width:70%;border-bottom:3px solid #333;height:40px}.sig{display:flex;gap:40px;margin-top:30px}.big{font-size:30pt;color:#f2b84b;margin-top:20px}${variantCss()}`;

function html(size, w, h) {
  pageNo = 0;
  const parts = [cover(), guide(), plan(), tracker()];
  const ap = acts.map(actPage); // advances pageNo through activity pages
  return `<!doctype html><html><head><meta charset="utf-8"><title>${cfg.productTitle}</title><style>${css(size, w, h)}</style></head><body>${parts.join('')}${ap.join('')}${key()}${cert()}</body></html>`;
}

async function main() {
  fs.mkdirSync(path.join(OUT, 'store-images'), { recursive: true });
  const b = await chromium.launch(); const slug = cfg.productTitle.replace(/\s+/g, '');
  for (const v of [{ calm: false, tag: '' }, { calm: true, tag: 'Calm-' }]) {
  setVariant({ calm: v.calm });
  for (const [tag, size, w, h] of [['US-Letter', 'letter', '8.5in', '11in'], ['A4', 'A4', '210mm', '297mm']]) {
    const p = await b.newPage(); await p.setContent(html(size, w, h), { waitUntil: 'load' });
    await p.pdf({ path: path.join(OUT, `${slug}-Starter-${v.tag}${tag}.pdf`), preferCSSPageSize: true, printBackground: true });
    if (tag === 'US-Letter' && !v.calm) {
      await p.setViewportSize({ width: 816, height: 1056 });
      const pick = { 'cover': 0, 'sample-maze': FIRST_ACT_PAGE - 1, 'sample-pattern': FIRST_ACT_PAGE - 1 + 10, 'sample-memory': FIRST_ACT_PAGE - 1 + 30, 'sample-colour-code': FIRST_ACT_PAGE - 1 + 40, 'sample-spot': FIRST_ACT_PAGE - 1 + 70, 'sample-dots': FIRST_ACT_PAGE - 1 + 80, 'tracker': 3, 'plan': 2 };
      for (const [name, i] of Object.entries(pick)) await p.locator('.page').nth(i).screenshot({ path: path.join(OUT, 'store-images', name + '.png') });
      console.log('pages:', await p.locator('.page').count());
    }
    await p.close();
  }
  }
  await b.close(); console.log('done');
}
module.exports = { VAR, setVariant, chrome, brandArt, genPattern, genOdd, genCount, genMatch, genCancel, TYPES, genMaze, genSpot, genDots, genMemory, genCode, cfg, OUT, mulberry, R, pick, shuffle, f, W, H, COL, COLN, SHAPES, svg, ring, txt, line, shape, scatter, css, decor, A };
if (require.main === module) main();
