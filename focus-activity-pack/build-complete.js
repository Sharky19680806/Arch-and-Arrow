'use strict';
// Focus Quest Complete: "Full Learning System", 480 more activities in 4 level volumes (about ages 4+ to 10+).
// Starter (100) + Plus (30) + Complete (480) = 610 activities.
// Run: node build-complete.js  (writes dist/FocusQuest-Complete-Vol{1-4}-*.pdf, store-images-complete/)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { cfg, OUT, mulberry, R, pick, shuffle, f, COL, SHAPES, svg, txt, line, shape, css, decor, A, genMaze, genSpot, genDots, genMemory, genCode, chrome } = require('./build.js');
const brand = cfg.brandName, TITLE = `${cfg.productTitle} Complete`;
const AGE = [4, 6, 8, 10];
const rule = (x1, x2, y) => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="#999" stroke-width="2"/>`;
const T = (x, y, s, size = 24, fill = '#222', weight = 700, anchor = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;
const RED = '#e11d48';

/* ---------- new generators: {art, sol, ans, meta} ---------- */
function genTrace(r, lvl, v) {
  const kinds = ['lines', 'zigzag', 'waves', 'squares', 'scallops', 'loops'], nrows = [4, 5, 5, 6][lvl - 1], rowH = 560 / nrows, amp = Math.min(rowH * .32, 34); let b = '';
  for (let i = 0; i < nrows; i++) {
    const kind = kinds[(v + i) % 6], cy = 50 + rowH * (i + .5), fr = [2, 3, 4, 6][lvl - 1] + (v % 3 === 0 ? 1 : 0), P = [];
    if (kind === 'squares') { const n = fr * 2; for (let k = 0; k < n; k++) { const x0 = 70 + 560 * k / n, x1 = 70 + 560 * (k + 1) / n, y = cy + (k % 2 ? -amp : amp); P.push([x0, y], [x1, y]); } }
    else for (let j = 0; j <= 240; j++) {
      const t = j / 240; let x = 70 + 560 * t, y = cy;
      if (kind === 'zigzag') y = cy + amp * (4 * Math.abs((t * fr) % 1 - .5) - 1);
      else if (kind === 'waves') y = cy - amp * Math.sin(2 * Math.PI * fr * t);
      else if (kind === 'scallops') y = cy + amp - 2 * amp * Math.abs(Math.sin(Math.PI * fr * t));
      else if (kind === 'loops') { const th = 2 * Math.PI * (fr + 1) * t, a = amp * 1.25; x = 70 + 560 * t - a * Math.sin(th) * 1; y = cy - a * Math.cos(th) + a; }
      P.push([x, y]);
    }
    b += `<polyline points="${P.map(p => p.map(f).join(',')).join(' ')}" fill="none" stroke="#9aa3b8" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<circle cx="${f(P[0][0])}" cy="${f(P[0][1])}" r="12" fill="#009E73"/>` + shape('star', P[P.length - 1][0], P[P.length - 1][1], 17, '#f2b84b');
  }
  return { art: svg(b), sol: null, ans: '', meta: { title: 'Pencil Control', goal: 'Build the steady hand control needed for writing.', ins: 'Start at the green dot and trace along the dots to the star. Go slowly and keep your pencil on the path.' } };
}

function genCountWrite(r, lvl) {
  const rg = [[1, 5], [1, 10], [5, 20], [10, 40]][lvl - 1], nrows = [5, 5, 4, 3][lvl - 1], rowsH = 570 / nrows, used = new Set(); let b = '', over = '';
  for (let i = 0; i < nrows; i++) {
    let c, tries = 0; do { c = rg[0] + R(r, rg[1] - rg[0] + 1); } while (used.has(c) && tries++ < 50); used.add(c);
    const t = pick(r, SHAPES), col = pick(r, COL), lines = Math.ceil(c / 10), y0 = 30 + rowsH * i, sp = Math.min(46, (rowsH - 24) / lines), rad = Math.min(17, sp * .38);
    for (let j = 0; j < c; j++) b += shape(t, 60 + (j % 10) * 46, y0 + sp * .6 + ((j / 10) | 0) * sp, rad, col);
    const by = y0 + (lines * sp) / 2 - 12; b += `<rect x="560" y="${f(by)}" width="92" height="62" rx="12" fill="#fff" stroke="#222" stroke-width="3"/>` + (i < nrows - 1 ? `<line x1="40" y1="${f(y0 + rowsH - 6)}" x2="660" y2="${f(y0 + rowsH - 6)}" stroke="#e3e6ef" stroke-width="2"/>` : '');
    over += T(606, by + 31, c, 34, RED);
  }
  return { art: svg(b), sol: svg(b + over), ans: 'Numbers shown in the boxes.', meta: { title: 'Count & Write', goal: 'Count carefully and write the number.', ins: 'Count the shapes in each row. Write the number in the box. Tip: touch each one as you count.' } };
}

const UP = 'ABCDEFGHJKLMNPRSTUVWY'.split('');
function genLetterHunt(r, lvl) {
  const rows = [6, 8, 9, 10][lvl - 1], cols = [8, 10, 11, 12][lvl - 1]; let targets, pool;
  if (lvl === 1) { const t = pick(r, UP); targets = [t]; pool = shuffle(r, UP.filter(x => x !== t)).slice(0, 4).concat([t]); }
  else if (lvl === 2) { const t = pick(r, UP), others = shuffle(r, UP.filter(x => x !== t)).slice(0, 4); targets = [t, t.toLowerCase()]; pool = others.concat(others.map(x => x.toLowerCase()), targets); }
  else if (lvl === 3) { const g = pick(r, [['b', 'd', 'p', 'q'], ['m', 'n', 'w', 'u'], ['E', 'F', 'L', 'T'], ['O', 'Q', 'C', 'G']]); targets = [pick(r, g)]; pool = g; }
  else { const g = pick(r, [['th', 'ch', 'sh', 'wh', 'ph'], ['ea', 'ee', 'ai', 'oa', 'ou'], ['ck', 'ek', 'ik', 'ak', 'uk']]); targets = [pick(r, g)]; pool = g; }
  const cs = Math.min(640 / cols, 480 / rows), ox = (W7 - cs * cols) / 2, oy = 100; let cnt = 0, over = '';
  let b = T(W7 / 2 - 100, 42, 'Circle every', 24, '#222', 600) + T(W7 / 2 + 30, 42, targets.join('  '), 40, '#222', 800);
  b += `<rect x="${f(ox - 6)}" y="${oy - 6}" width="${f(cs * cols + 12)}" height="${f(cs * rows + 12)}" rx="12" fill="none" stroke="#ddd" stroke-width="2"/>`;
  for (let i = 0; i < rows * cols; i++) {
    const x = ox + (i % cols + .5) * cs, y = oy + (((i / cols) | 0) + .5) * cs, s = r() < .2 ? pick(r, targets) : pick(r, pool);
    b += T(x, y, s, cs * (s.length > 1 ? .42 : .56), '#222', 700); if (targets.includes(s)) { cnt++; over += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(cs * .42)}" fill="none" stroke="${RED}" stroke-width="3.5"/>`; }
  }
  return { art: svg(b), sol: svg(b + over), ans: `There are ${cnt} to find.`, meta: { title: 'Letter Hunt', goal: 'Look closely at letters and sounds.', ins: 'Find and circle every matching letter or letter pair. Go row by row so you do not miss any.' } };
}
const W7 = 700;

function seqFor(r, lvl) {
  const len = 7; let a;
  if (lvl === 1) { const s = 1 + R(r, 8); a = [...Array(len)].map((_, i) => s + i); }
  else if (lvl === 2) { const st = pick(r, [1, 2, 5, 10, 2, 5]), s = st * R(r, 6) + (st === 1 ? R(r, 20) : 0); a = [...Array(len)].map((_, i) => s + st * i); }
  else if (lvl === 3) { const st = pick(r, [3, 4, 6, 7, 8, 9, 11, 12, 25]), down = r() < .35, s = down ? st * 7 + R(r, 10) : R(r, 20); a = [...Array(len)].map((_, i) => down ? s - st * i : s + st * i); }
  else {
    const k = R(r, 5);
    if (k === 0) { const m = pick(r, [2, 3]), s = 1 + R(r, 3); a = [...Array(len)].map((_, i) => s * m ** i); }
    else if (k === 1) { const p = 2 + R(r, 6), q = 2 + R(r, 6); let v = R(r, 10); a = []; for (let i = 0; i < len; i++) { a.push(v); v += i % 2 ? q : p; } }
    else if (k === 2) { const s = 1 + R(r, 3); a = [...Array(len)].map((_, i) => (i + s) ** 2); }
    else if (k === 3) { const s = R(r, 3); a = [...Array(len)].map((_, i) => (i + s + 1) * (i + s + 2) / 2); }
    else { const st = pick(r, [13, 15, 17, 19, 21, 23]), s = R(r, 30); a = [...Array(len)].map((_, i) => s + st * i); }
  }
  const nb = [1, 2, 2, 3][lvl - 1]; return { a, blanks: new Set(shuffle(r, [1, 2, 3, 4, 5, 6]).slice(0, nb)) };
}
function genNumSeq(r, lvl) {
  let b = '', over = ''; const x0 = (W7 - 7 * 86) / 2 + 5;
  for (let i = 0; i < 8; i++) {
    const { a, blanks } = seqFor(r, lvl), y = 50 + i * 72; b += T(24, y + 26, i + 1, 20, '#999');
    a.forEach((n, k) => { const x = x0 + k * 86; b += `<rect x="${f(x + 8)}" y="${y}" width="74" height="52" rx="10" fill="${blanks.has(k) ? '#fff' : '#f4f6fb'}" stroke="#222" stroke-width="2.5"${blanks.has(k) ? ' stroke-dasharray="6 5"' : ''}/>`; if (blanks.has(k)) over += T(x + 45, y + 27, n, 24, RED); else b += T(x + 45, y + 27, n, n > 999 ? 20 : 24, '#222'); });
  }
  return { art: svg(b), sol: svg(b + over), ans: 'Missing numbers shown in red.', meta: { title: 'Number Sequences', goal: 'Spot the rule behind a number pattern.', ins: 'Work out the rule in each row, then write the missing numbers in the dashed boxes.' } };
}

function mathProblem(r, lvl) {
  const ri = (a, b) => a + R(r, b - a + 1); let a, b, k;
  if (lvl === 1) { if (r() < .6) { a = ri(1, 9); b = ri(1, 10 - a); return { t: `${a} + ${b} =`, ans: a + b }; } a = ri(2, 10); b = ri(1, a - 1); return { t: `${a} − ${b} =`, ans: a - b }; }
  if (lvl === 2) { k = R(r, 4); if (k === 0) { a = ri(5, 15); b = ri(1, 20 - a); return { t: `${a} + ${b} =`, ans: a + b }; } if (k === 1) { a = ri(8, 20); b = ri(1, a - 1); return { t: `${a} − ${b} =`, ans: a - b }; } if (k === 2) { a = ri(1, 10); b = ri(1, 10); return { t: `${a} + ___ = ${a + b}`, ans: b }; } a = ri(10, 20); b = ri(1, 9); return { t: `___ − ${b} = ${a - b}`, ans: a }; }
  if (lvl === 3) { k = R(r, 4); a = ri(2, 10); b = ri(2, 10); if (k < 2) return { t: `${a} × ${b} =`, ans: a * b }; if (k === 2) return { t: `${a * b} ÷ ${a} =`, ans: b }; return { t: `${a} × ___ = ${a * b}`, ans: b }; }
  k = R(r, 5);
  if (k === 0) { a = ri(11, 99); b = ri(11, 99); return { t: `${a} + ${b} =`, ans: a + b }; }
  if (k === 1) { a = ri(100, 999); b = ri(11, 99); return { t: `${a} − ${b} =`, ans: a - b }; }
  if (k === 2) { a = ri(12, 99); b = ri(3, 9); return { t: `${a} × ${b} =`, ans: a * b }; }
  if (k === 3) { b = ri(3, 9); const q = ri(11, 99); return { t: `${b * q} ÷ ${b} =`, ans: q }; }
  a = ri(3, 9); b = ri(6, 12); return { t: `___ × ${a} = ${a * b}`, ans: b };
}
function genMath(r, lvl) {
  let b = '', over = '', bBlank = '', overBlank = '';
  for (let i = 0; i < 12; i++) {
    const col = i % 2, row = (i / 2) | 0, x = 50 + col * 330, y = 60 + row * 96, p = mathProblem(r, lvl), idx = p.t.indexOf('___');
    const num = T(x, y, i + 1 + '.', 18, '#999', 600, 'start'), at = `x="${f(x + 34)}" y="${f(y)}" font-size="28" font-weight="600" text-anchor="start" dominant-baseline="central" xml:space="preserve"`;
    if (idx < 0) { const w = p.t.length * 15.5 + 44; b += num + `<text ${at} fill="#222">${p.t}</text><line x1="${f(x + w)}" y1="${y + 14}" x2="${f(x + w + 90)}" y2="${y + 14}" stroke="#222" stroke-width="2.5"/>`; over += T(x + w + 45, y, p.ans, 28, RED); }
    else { bBlank += num + `<text ${at} fill="#222">${p.t}</text>`; overBlank += num + `<text ${at} fill="#222">${p.t.slice(0, idx)}<tspan fill="${RED}" font-weight="800">${p.ans}</tspan>${p.t.slice(idx + 3)}</text>`; }
  }
  return { art: svg(b + bBlank), sol: svg(b + over + overBlank), ans: 'Answers shown in red.', meta: { title: 'Math Workout', goal: 'Build fast, accurate number skills.', ins: 'Solve each problem. Write each answer on the line, or in the gap. Take your time and check your work.' } };
}

const WORDS = [
  ['cat', 'dog', 'sun', 'hat', 'pig', 'cow', 'bus', 'red', 'hen', 'box', 'cup', 'bed', 'fox', 'bee', 'map', 'leg', 'net', 'pen', 'jam', 'toy', 'sky', 'ice', 'egg', 'owl'],
  ['tree', 'bird', 'fish', 'frog', 'milk', 'book', 'star', 'moon', 'rain', 'duck', 'cake', 'bear', 'sand', 'wind', 'boat', 'lamp', 'ring', 'shoe', 'snow', 'drum'],
  ['planet', 'rocket', 'garden', 'pencil', 'market', 'flower', 'window', 'bridge', 'forest', 'butter', 'jungle', 'castle', 'turtle', 'pirate', 'button', 'rabbit', 'purple', 'orange', 'yellow'],
  ['adventure', 'elephant', 'mountain', 'butterfly', 'telescope', 'dinosaur', 'chocolate', 'treasure', 'lighthouse', 'volcano', 'pineapple', 'parachute', 'crocodile', 'waterfall', 'astronaut', 'sandcastle'],
];
function genWordSearch(r, lvl) {
  const N = [8, 10, 12, 14][lvl - 1], nw = [5, 7, 9, 11][lvl - 1];
  const dirs = [[[1, 0], [0, 1]], [[1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [-1, 0]], [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [-1, 1], [-1, -1], [1, -1]]][lvl - 1];
  const words = shuffle(r, WORDS[lvl - 1]).slice(0, nw).filter(w => w.length <= N).sort((a, c) => c.length - a.length).map(w => w.toUpperCase());
  const g = Array.from({ length: N }, () => Array(N).fill('')), placed = [];
  for (const w of words) for (let t = 0; t < 400; t++) {
    const [dx, dy] = pick(r, dirs), x = R(r, N), y = R(r, N), ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
    if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue;
    let ok = true; for (let i = 0; i < w.length; i++) { const c = g[y + dy * i][x + dx * i]; if (c && c !== w[i]) { ok = false; break; } }
    if (!ok) continue; for (let i = 0; i < w.length; i++) g[y + dy * i][x + dx * i] = w[i]; placed.push({ w, x, y, dx, dy }); break;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x]) g[y][x] = String.fromCharCode(65 + R(r, 26));
  const cs = Math.min(640 / N, 390 / N), ox = (W7 - cs * N) / 2, oy = 20; let b = '', over = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b += T(ox + (x + .5) * cs, oy + (y + .5) * cs, g[y][x], cs * .62, '#222', 700);
  b += `<rect x="${f(ox - 4)}" y="${oy - 4}" width="${f(cs * N + 8)}" height="${f(cs * N + 8)}" rx="10" fill="none" stroke="#ddd" stroke-width="2"/>`;
  placed.forEach(p => { const x1 = ox + (p.x + .5) * cs, y1 = oy + (p.y + .5) * cs, x2 = ox + (p.x + p.dx * (p.w.length - 1) + .5) * cs, y2 = oy + (p.y + p.dy * (p.w.length - 1) + .5) * cs; over += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${RED}" stroke-width="${f(cs * .7)}" stroke-linecap="round" opacity=".3"/>`; });
  const cols = 4, ly = oy + cs * N + 36; placed.forEach((p, i) => { b += T(70 + (i % cols) * 160, ly + ((i / cols) | 0) * 28, p.w, 17, '#444', 700, 'start'); });
  return { art: svg(b), sol: svg(b + over), ans: 'Words highlighted in red.', meta: { title: 'Word Search', goal: 'Practise spelling and scanning for patterns.', ins: `Find every word in the list. ${lvl >= 3 ? 'Words can go backwards or diagonally. ' : lvl === 2 ? 'Words can go across, down or diagonally. ' : 'Words go across or down. '}Circle each one and cross it off.` } };
}

function sudoku(r, n, br, bc, holes) {
  const g = Array.from({ length: n }, () => Array(n).fill(0));
  const cands = (y, x) => { const used = new Set(); for (let i = 0; i < n; i++) { used.add(g[y][i]); used.add(g[i][x]); } const by = y - y % br, bx = x - x % bc; for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) used.add(g[by + i][bx + j]); const c = []; for (let v = 1; v <= n; v++) if (!used.has(v)) c.push(v); return c; };
  const next = () => { let best = null, pos = null; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!g[y][x]) { const c = cands(y, x); if (!best || c.length < best.length) { best = c; pos = [y, x]; if (c.length === 0) return { best, pos }; } } return { best, pos }; };
  const fill = () => { const { best, pos } = next(); if (!pos) return true; for (const v of shuffle(r, best)) { g[pos[0]][pos[1]] = v; if (fill()) return true; g[pos[0]][pos[1]] = 0; } return false; };
  fill(); const sol = g.map(row => row.slice());
  const count = limit => { let c = 0; const rec = () => { if (c >= limit) return; const { best, pos } = next(); if (!pos) { c++; return; } for (const v of best) { g[pos[0]][pos[1]] = v; rec(); g[pos[0]][pos[1]] = 0; if (c >= limit) return; } }; rec(); return c; };
  let removed = 0; for (const k of shuffle(r, [...Array(n * n).keys()])) { if (removed >= holes) break; const y = (k / n) | 0, x = k % n, t = g[y][x]; g[y][x] = 0; if (count(2) === 1) removed++; else g[y][x] = t; }
  return { puz: g.map(row => row.slice()), sol };
}
const SUD_SHAPES = ['circle', 'square', 'triangle', 'star'];
function genSudoku(r, lvl) {
  const [n, br, bc, holes] = [[4, 2, 2, 7], [4, 2, 2, 9], [6, 2, 3, 20], [9, 3, 3, 44]][lvl - 1], { puz, sol } = sudoku(r, n, br, bc, holes);
  const cs = Math.min(560 / n, 130), ox = (W7 - cs * n) / 2, oy = 45; let b = '', over = '';
  const draw = (v, x, y, c) => lvl === 1 ? shape(SUD_SHAPES[v - 1], x, y, cs * .32, COL[v - 1]) : T(x, y, v, cs * .58, c, 700);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = ox + (x + .5) * cs, cy = oy + (y + .5) * cs; if (puz[y][x]) b += draw(puz[y][x], cx, cy, '#222'); else over += lvl === 1 ? `<g opacity=".95">${shape(SUD_SHAPES[sol[y][x] - 1], cx, cy, cs * .32, COL[sol[y][x] - 1], { stroke: RED, sw: 3 })}</g>` : T(cx, cy, sol[y][x], cs * .58, RED, 700); }
  for (let i = 0; i <= n; i++) b += `<line x1="${f(ox + i * cs)}" y1="${oy}" x2="${f(ox + i * cs)}" y2="${f(oy + n * cs)}" stroke="#222" stroke-width="${i % bc === 0 ? 4.5 : 1.5}"/><line x1="${ox}" y1="${f(oy + i * cs)}" x2="${f(ox + n * cs)}" y2="${f(oy + i * cs)}" stroke="#222" stroke-width="${i % br === 0 ? 4.5 : 1.5}"/>`;
  return { art: svg(b), sol: svg(b + over), ans: 'Solution shown in red.', meta: { title: 'Sudoku Kids', goal: 'Use logic to fill in what is missing.', ins: `Fill the grid so every row, every column and every thick-lined box has each ${lvl === 1 ? 'shape' : 'number from 1 to ' + n} exactly once.` } };
}

const wrapGen = (gen, title, goal, ins) => (r, lvl, v) => ({ ...gen(r, lvl), meta: { title, goal, ins } });
const CT = [
  { name: 'Pencil Control', skill: 'Fine motor', gen: genTrace },
  { name: 'Count & Write', skill: 'Counting', gen: genCountWrite },
  { name: 'Letter Hunt', skill: 'Letters & sounds', gen: genLetterHunt },
  { name: 'Number Sequences', skill: 'Number patterns', gen: genNumSeq },
  { name: 'Math Workout', skill: 'Maths', gen: genMath },
  { name: 'Word Search', skill: 'Spelling', gen: genWordSearch },
  { name: 'Sudoku Kids', skill: 'Logic', gen: genSudoku },
  { name: 'Maze Pro', skill: 'Planning', gen: wrapGen(genMaze, 'Maze Pro', 'Plan ahead and follow a route.', 'Find a path from START to FINISH without crossing a wall. Use a pencil so you can erase.') },
  { name: 'Spot the Difference Pro', skill: 'Observation', gen: wrapGen(genSpot, 'Spot the Difference', 'Compare two pictures slowly and carefully.', 'Find every difference and circle it in the bottom picture.') },
  { name: 'Connect the Dots Pro', skill: 'Number order', gen: wrapGen(genDots, 'Connect the Dots', 'Follow numbers in order to reveal a shape.', 'Start at 1 and draw to 2, then 3, and so on. Join the last dot back to 1.') },
  { name: 'Memory Challenge', skill: 'Working memory', gen: wrapGen(genMemory, 'Memory Challenge', 'Hold a picture in your mind, then rebuild it.', 'Study the top grid for 20 seconds. Fold the page to cover it, then draw what you remember below.') },
  { name: 'Colour Code Pro', skill: 'Following instructions', gen: wrapGen(genCode, 'Colour Code', 'Follow a code to reveal a hidden pattern.', 'Colour each circle using the code at the top. Watch for the pattern that appears!') },
];
const COLORS = [...COL, ...COL];
const base = 131; // numbering continues after Starter (1-100) and Plus (101-130)
function makeVolume(lvl) {
  const acts = [];
  CT.forEach((Tp, ti) => { for (let v = 0; v < 10; v++) acts.push({ num: base + (lvl - 1) * 120 + ti * 10 + v, Tp, ti, v, lvl, color: COLORS[ti], ...Tp.gen(mulberry(cfg.seed + 90000 + lvl * 100000 + ti * 1000 + v * 13), lvl, v) }); });
  return acts;
}

/* ---------- pages ---------- */
let pg = 0; const label = lvl => `${TITLE} · Vol ${lvl}`; let VOL = 1;
const pn = () => `<div class="pn">${brand} · ${label(VOL)} · ${++pg}</div>`;
const cover = lvl => { pg++; return `<section class="page cover">${decor(mulberry(cfg.seed + 11 * lvl))}<div class="cv"><div class="chip">Volume ${lvl} · Level ${lvl} · Ages ${AGE[lvl - 1]}+</div><h1>${TITLE}</h1><p class="sub">Full Learning System</p><div class="badges"><span>120 activities</span><span>Answer key included</span><span>Print &amp; go</span></div></div><div class="cvf">${brand} · ${cfg.website}</div></section>`; };
const guide = (lvl, acts) => {
  const rows = CT.map((Tp, i) => `<tr><td><b style="color:${COLORS[i]}">●</b> ${Tp.name}</td><td>${Tp.skill}</td><td>${base + (lvl - 1) * 120 + i * 10}–${base + (lvl - 1) * 120 + i * 10 + 9}</td><td>${3 + i * 10}–${12 + i * 10}</td></tr>`).join('');
  return `<section class="page guide"><h2>Volume ${lvl}: Level ${lvl} (Ages ${AGE[lvl - 1]}+)</h2><p>The Full Learning System is split into four volumes. Each one has the same 12 activity types, getting steadily harder from Volume 1 (about ages 4+) to Volume 4 (about ages 10+). Start with the volume that feels comfortable, then move up.</p>
  <table class="tb"><thead><tr><th>Activity</th><th>Skill practised</th><th>Nos.</th><th>Pages</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>Tips</h3><ul><li>One or two activities a day (about ten minutes) is plenty. Stop while it is still fun.</li><li>Do the first few together, then let your child lead. Celebrate effort, not speed.</li><li>Answer keys are at the back. Pencil Control pages do not need one.</li></ul>
  <div class="box">This is an educational activity pack for fun practice. It is not a medical or therapeutic product. One purchase covers your own family or one classroom. Please do not share or resell the files. © ${new Date().getFullYear()} ${brand}.</div>${pn()}</section>`;
};
const actPage = a => { const ch = chrome(a.Tp.name); return `<section class="page act" style="--c:${a.color}">${ch.dec}<div class="top"><span class="tag">${a.Tp.skill}</span><span class="stars">${'★'.repeat(a.lvl)}<i>${'★'.repeat(4 - a.lvl)}</i> <small style="color:#667;font-size:9pt;letter-spacing:0">Ages ${AGE[a.lvl - 1]}+</small></span></div>
  <h2><span class="num">${a.num}</span>${a.meta.title}</h2><p class="goal">${a.meta.goal}</p><p class="ins"><b>How to play:</b> ${a.meta.ins}${ch.tip}</p><div class="art">${ch.art(a.art)}</div><div class="ft"><span>Name: ______________</span><span>Time: _______ min</span><span>Done: ☆ ☆ ☆</span></div>${ch.qr}${pn()}</section>`; };
const key = acts => { const k = acts.filter(a => a.sol); let out = ''; for (let i = 0; i < k.length; i += 6) out += `<section class="page guide"><h2>Answer key</h2><div class="kg">${k.slice(i, i + 6).map(a => `<div class="kc"><b style="color:${a.color}">#${a.num} ${a.meta.title}</b>${a.sol}<small>${a.ans}</small></div>`).join('')}</div>${pn()}</section>`; return out; };
const cert = lvl => `<section class="page cert"><div class="cf"><div class="chip">${TITLE} · Volume ${lvl}</div><h1>Certificate of Learning Hero</h1><p>This certificate is proudly presented to</p><div class="ln"></div><p>for completing all 120 activities in Volume ${lvl}.</p><div class="sig"><span>Date: ______________</span><span>Signed: ______________</span></div><div class="big">★ ★ ★ ★ ★</div></div>${pn()}</section>`;

function html(lvl, acts, size, w, h) {
  pg = 0; VOL = lvl; const c = cover(lvl), g = guide(lvl, acts), ap = acts.map(actPage), k = key(acts), ce = cert(lvl);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${label(lvl)}</title><style>${css(size, w, h)}.stars i{font-style:normal}</style></head><body>${c}${g}${ap.join('')}${k}${ce}</body></html>`;
}

async function main() {
  const dir = path.join(OUT, 'store-images-complete'); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), slug = cfg.productTitle.replace(/\s+/g, '');
  for (let lvl = 1; lvl <= 4; lvl++) {
    const acts = makeVolume(lvl);
    for (const [tag, size, w, h] of [['US-Letter', 'letter', '8.5in', '11in'], ['A4', 'A4', '210mm', '297mm']]) {
      const p = await b.newPage(); await p.setContent(html(lvl, acts, size, w, h), { waitUntil: 'load' });
      await p.pdf({ path: path.join(OUT, `${slug}-Complete-Vol${lvl}-${tag}.pdf`), preferCSSPageSize: true, printBackground: true });
      if (tag === 'US-Letter') {
        console.log(`vol ${lvl} pages:`, await p.locator('.page').count());
        const shots = { 1: { 'v1-cover': 0, 'v1-pencil-control': 2, 'v1-count-write': 12, 'v1-letter-hunt': 22 }, 2: { 'v2-number-sequences': 32, 'v2-math': 42 }, 3: { 'v3-word-search': 52, 'v3-sudoku': 62 }, 4: { 'v4-word-search': 52, 'v4-sudoku': 62, 'v4-math': 42, 'v4-maze': 72 } }[lvl];
        await p.setViewportSize({ width: 816, height: 1056 });
        for (const [n, i] of Object.entries(shots)) await p.locator('.page').nth(i).screenshot({ path: path.join(dir, n + '.png') });
      }
      await p.close();
    }
  }
  await b.close(); console.log('done');
}
module.exports = { genTrace, genCountWrite, genLetterHunt, genNumSeq, genMath, genWordSearch, genSudoku, CT, wrapGen };
if (require.main === module) main();
