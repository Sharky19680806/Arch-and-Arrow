'use strict';
// Bonus kits included with every pack: "Quest Rewards Kit" and "Game Box" (cut-and-play games).
// Run: node build-bonus.js   (THEME=space|ocean|dino|jungle to change theme)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const B = require('./build.js'), PL = require('./build-plus.js');
const { cfg, OUT, mulberry, R, pick, shuffle, f, COL, COLN, SHAPES, txt, shape, css, A, VAR, setVariant, brandArt, TYPES } = B;
const { THEMES, mascot, mascotSvg } = brandArt;
const brand = cfg.brandName;
const th = () => THEMES[VAR.theme] || THEMES.space;
const sv = (vb, inner, cls = '') => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const T = (x, y, s, size = 18, fill = '#222', weight = 700, anchor = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;
const star = (x, y, r, fill) => `<polygon points="${brandArt.starPts(x, y, r)}" fill="${fill}" stroke="#222" stroke-width="2" stroke-linejoin="round"/>`;
const SK = TYPES.map(t => t.skill), NAMES = TYPES.map(t => t.name);
const BADGE = ['Maze Master', 'Pattern Pro', 'Sharp Eyes', 'Memory Hero', 'Code Cracker', 'Count Champ', 'Match Master', 'Detail Detective', 'Dot Dynamo', 'Focus Finder'];

/* ---------- page shells ---------- */
function make(docName, extraCss) {
  let pg = 0; const pn = () => `<div class="pn">${brand} · ${docName} · ${++pg}</div>`;
  const page = (title, inner, cls = '') => `<section class="page guide ${cls}">${title ? `<h2>${title}</h2>` : ''}${inner}${pn()}</section>`;
  const cover = (title, sub, badges) => { pg++; const t = th(); return `<section class="page cover"><svg class="decor" viewBox="0 0 700 640" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" opacity=".35">${brandArt.decor(VAR.theme, 700, 640, 11)}${brandArt.decor(VAR.theme, 700, 640, 21)}</svg><div class="cv">${mascotSvg(190, 'cheer', VAR.theme)}<div class="chip">Bonus · included with every pack</div><h1>${title}</h1><p class="sub">${sub}</p><div class="badges">${badges.map(b => `<span>${b}</span>`).join('')}</div></div><div class="cvf">${brand} · ${t.world}</div></section>`; };
  return { page, cover, pn, css: extraCss };
}
const EXTRA = () => `
.sg{display:grid;gap:6px;flex:1;min-height:0;margin-bottom:.3in}.sg svg{width:100%;height:100%}
.cut{border:2px dashed #aaa}.cardgrid{display:grid;gap:0;flex:1;min-height:0;margin-bottom:.3in}.cardgrid>div{border:2px dashed #aaa;padding:4px;display:flex;align-items:center;justify-content:center;min-height:0}.cardgrid svg{width:100%;height:100%}
.rules li,.rules p{font-size:11.5pt}.rules h3{margin:14px 0 4px;color:${th().main}}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.boss .ban{background:#e11d48;color:#fff;font-weight:800;border-radius:12px;padding:6px 14px;display:inline-block;letter-spacing:.06em}
.trk3 table{width:100%;border-collapse:collapse}.trk3 th,.trk3 td{border:2px solid #d5d8e4;text-align:center;padding:10px 4px;font-size:10pt}.trk3 td{height:.62in}.trk3 th{background:${th().soft}}
.dry svg{width:100%}.note{background:#fff7d6;border-radius:12px;padding:10px 14px;font-size:10.5pt;margin-top:10px}
`;
const wrap = (body, size, w, h, docName, xcss) => `<!doctype html><html><head><meta charset="utf-8"><title>${docName}</title><style>${css(size, w, h)}${xcss}</style></head><body>${body}</body></html>`;

/* ---------- Quest Rewards Kit ---------- */
function sticker(i) {
  const t = th(), clip = `<clipPath id="cp"><circle cx="50" cy="50" r="42"/></clipPath>`, ring = `<circle cx="50" cy="50" r="47" fill="none" stroke="#999" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="50" cy="50" r="42" fill="${t.soft}" stroke="${t.main}" stroke-width="3"/>`;
  const words = ['Great focus!', 'Brilliant!', 'Super try!', 'Well done!', 'You did it!', 'Keep going!', 'Awesome!'];
  const k = i % 10;
  let inner;
  if (k < 3) inner = `<g clip-path="url(#cp)">${mascot(50, 66, 96, ['happy', 'cheer', 'wave'][k], VAR.theme)}</g>`;
  else if (k < 5) inner = star(50, 52, 30, t.accent);
  else if (k < 8) inner = T(50, 50, words[(i * 3) % words.length].split(' ')[0], 17, t.main, 800) + T(50, 66, words[(i * 3) % words.length].split(' ').slice(1).join(' '), 13, '#444', 700) + star(50, 30, 9, t.accent);
  else inner = shape(SHAPES[i % 6], 50, 52, 24, COL[i % 6]);
  return sv('0 0 100 100', clip + ring + inner);
}
function badge(i) {
  const t = th(), c = COL[i % 6];
  return sv('0 0 200 220', `<path d="M100,10 L180,40 L180,110 Q180,170 100,205 Q20,170 20,110 L20,40 Z" fill="#fff" stroke="#222" stroke-width="4"/><path d="M100,24 L166,48 L166,108 Q166,158 100,188 Q34,158 34,108 L34,48 Z" fill="${t.soft}" stroke="${t.main}" stroke-width="3"/>`
    + shape(SHAPES[i % 6], 100, 88, 34, c, { sw: 3 }) + star(100, 130, 12, t.accent) + `<rect x="28" y="140" width="144" height="30" rx="8" fill="${t.main}" stroke="#222" stroke-width="2.5"/>` + T(100, 155, BADGE[i], BADGE[i].length > 11 ? 14 : 17, '#fff', 800));
}
function questMap() {
  const t = th(), P = Array.from({ length: 10 }, (_, i) => [i % 2 ? 500 : 200, 722 - i * 64]);
  let s = `<rect x="6" y="6" width="688" height="808" rx="26" fill="${t.soft}" stroke="${t.main}" stroke-width="5"/>` + `<g opacity=".5">${brandArt.decor(VAR.theme, 690, 800, 5)}</g>`;
  const pts = P.map(p => p.join(',')).join(' ');
  s += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${t.main}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" stroke-linejoin="round"/>`;
  const halo = `paint-order="stroke" stroke="${t.soft}" stroke-width="6" stroke-linejoin="round"`;
  P.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="27" fill="#fff" stroke="${t.main}" stroke-width="4"/>` + T(x, y, i + 1, 22, t.main, 800) + `<text x="${x}" y="${y + 43}" font-size="15" font-weight="700" text-anchor="middle" fill="#222" ${halo}>${NAMES[i]}  ☐</text>`; });
  s += mascot(70, 730, 110, 'wave', VAR.theme) + T(70, 790, 'START', 15, t.main, 800) + star(350, 104, 26, t.accent) + T(350, 138, 'TREASURE', 15, t.main, 800) + T(350, 36, `${t.world} Quest Map`, 26, t.main, 800) + T(350, 64, 'Tick the box when you earn a badge', 13, '#555', 600);
  return sv('0 0 700 820', s);
}
function rewardsKit(size, w, h) {
  const t = th(), d = make('Quest Rewards Kit'), P = [];
  P.push(d.cover('Quest Rewards Kit', `Your adventure in the ${t.world}`, ['Quest map', 'Stickers & badges', '10 boss levels', 'Habit trackers']));
  P.push(d.page(`Welcome, explorer!`, `<div class="rules"><p>This kit turns your activity packs into a quest. Zip the explorer will cheer you on all the way to the treasure.</p><h3>How it works</h3><ol><li><b>Finish an activity</b> and add a sticker to your page or tracker.</li><li><b>Finish all 10 activities</b> in a skill and cut out its badge. Colour in that stop on the Quest Map.</li><li><b>Beat the Boss Level</b> for each skill: a tougher page that unlocks the gold badge.</li><li><b>Keep your streak</b> on the monthly habit trackers. Short and happy beats long and tiring.</li></ol><h3>For grown-ups</h3><ul><li>Praise effort and strategies ("I like how you went row by row"), not just speed.</li><li>Print stickers on sticker paper, or on plain paper and use glue stick.</li><li>Boss levels are optional. If a boss feels too hard, go back a level and try again later.</li></ul><div class="note">Rewards are for fun and encouragement. Every child learns at their own pace.</div><p style="margin-top:20px"><b>Explorer name:</b> ______________________ &nbsp; <b>Started:</b> ____________</p></div>`));
  P.push(d.page('', `<div style="flex:1;min-height:0;margin-bottom:.3in">${questMap()}</div>`, 'mapp'));
  for (let p = 0; p < 2; p++) P.push(d.page(p ? 'Word stickers' : 'Zip stickers', `<p class="small">Cut along the dotted circles. Print on sticker paper for best results.</p><div class="sg" style="grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(7,1fr)">${Array.from({ length: 35 }, (_, i) => sticker(p ? i + 3 : i)).join('')}</div>`));
  P.push(d.page('Skill badges', `<p class="small">Cut out a badge when you finish all 10 activities in that skill.</p><div class="sg" style="grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(2,1fr);gap:12px">${BADGE.map((_, i) => badge(i)).join('')}</div><p class="small">Gold boss badges: ask a grown-up to add a gold star sticker to the badge when you beat its Boss Level!</p>`));
  const boss = TYPES.map((T, i) => ({ T, i, ...T.gen(mulberry(cfg.seed + 700000 + i * 37), 3) }));
  boss.forEach(b => P.push(`<section class="page act boss" style="--c:${b.T.color}"><div class="top"><span class="tag">${b.T.skill}</span><span class="ban">BOSS LEVEL</span></div><h2><span class="num">★</span>${b.T.name}</h2><p class="goal">Beat the boss to win the gold badge!</p><p class="ins"><b>How to play:</b> ${b.T.ins}</p><div class="art">${b.art}</div><div class="ft"><span>Name: ______________</span><span>Time: _______ min</span><span>Boss beaten: ☐</span></div>${d.pn()}</section>`));
  for (let i = 0; i < boss.length; i += 6) P.push(d.page('Boss level answer key', `<div class="kg">${boss.slice(i, i + 6).map(b => `<div class="kc"><b style="color:${b.T.color}">${b.T.name}</b>${b.sol}<small>${b.ans}</small></div>`).join('')}</div>`));
  P.push(d.page('My Explorer card', `<div class="two">${[0, 1].map(() => sv('0 0 330 210', `<rect x="4" y="4" width="322" height="202" rx="16" fill="${t.soft}" stroke="${t.main}" stroke-width="4" stroke-dasharray="8 6"/>` + mascot(70, 120, 120, 'cheer', VAR.theme) + T(215, 32, 'EXPLORER ID', 18, t.main, 800) + T(150, 66, 'Name:', 14, '#444', 700, 'start') + `<line x1="205" y1="70" x2="310" y2="70" stroke="#777" stroke-width="2"/>` + T(150, 104, 'Age:', 14, '#444', 700, 'start') + `<line x1="190" y1="108" x2="310" y2="108" stroke="#777" stroke-width="2"/>` + T(150, 142, 'Favourite skill:', 14, '#444', 700, 'start') + `<line x1="150" y1="164" x2="310" y2="164" stroke="#777" stroke-width="2"/>` + star(300, 190, 10, t.accent))).join('')}</div><h2 style="margin-top:30px">My Quest Poster</h2><div style="flex:1;border:4px dashed ${t.main};border-radius:24px;display:grid;place-items:center;text-align:center;margin-bottom:.3in"><div>${mascotSvg(150, 'cheer', VAR.theme)}<div style="font-size:30pt;font-weight:800;color:${t.main}">Explorer ______________</div><div style="font-size:15pt">is on a quest in the ${t.world}!</div><div style="font-size:30pt;color:${t.accent};margin-top:10px">★ ★ ★ ★ ★</div></div></div>`));
  for (let m = 1; m <= 3; m++) P.push(d.page(`Habit tracker: month ${m}`, `<p class="small">Colour a star each day you play. Aim for most days, not every day.</p><div class="trk3"><table><thead><tr>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: 5 }, () => `<tr>${'<td>☆</td>'.repeat(7)}</tr>`).join('')}</tbody></table></div><p class="fl" style="font-size:12pt;margin-top:16px"><b>My best moment this month:</b> ______________________________________</p><p style="font-size:12pt"><b>A skill I am proud of:</b> _____________________________________</p>`));
  return { html: wrap(P.join(''), size, w, h, 'Quest Rewards Kit', EXTRA()), pages: P.length };
}

/* ---------- Game Box ---------- */
const COMBOS = []; SHAPES.forEach((s, si) => COL.forEach((c, ci) => COMBOS.push([s, c, si, ci])));
const cardG = ([s, c], bg = '#fff') => `<rect x="4" y="4" width="92" height="92" rx="14" fill="${bg}" stroke="#222" stroke-width="3"/>` + shape(s, 50, 50, 30, c, { sw: 3 });
const card = (cmb, bg) => sv('0 0 100 100', cardG(cmb, bg));
function gameBox(size, w, h) {
  const t = th(), d = make('Game Box'), P = [];
  P.push(d.cover('Game Box', 'Cut-and-play games for the whole family', ['6 games', 'Play together', 'Cut, play, repeat']));
  P.push(d.page('How to use the Game Box', `<div class="rules"><p>Print, cut along the dashed lines and play! For long-lasting cards, glue to thin card or laminate. Every game is for 2–4 players and takes 5–15 minutes.</p>
  <h3>1. Memory Match (2–4 players)</h3><p>Cut out the 24 cards (12 pairs) and print the Zip card back on the reverse (optional). Shuffle, lay face down in a grid. Take turns flipping two cards. A match? Keep the pair and go again. Most pairs wins.</p>
  <h3>2. Shape Bingo (2–8 players)</h3><p>Each player takes a board. Draw a calling card and show it. If it is on your board, cover it with a coin or counter. First to cover a full row, column or diagonal shouts "Bingo!".</p>
  <h3>3. Quest Board Game (2–4 players)</h3><p>Use a die and a token each. Roll and move. <b>Star:</b> take a Quest Card and do the challenge (move on if you succeed, stay if you do not). <b>Rocket:</b> jump forward 2. <b>Meteor:</b> go back 2. First to the treasure wins.</p>
  <h3>4. Shape Dominoes (2–4 players)</h3><p>21 dominoes. Deal 5 each, place one to start. Match ends of dominoes by shape. No match? Draw from the pile. First to play all their dominoes wins.</p>
  <h3>5. Feelings Charades (2+ players)</h3><p>Draw a card and act out the feeling without words. Others guess. Talk about when you felt that way.</p>
  <h3>6. Dry-erase boards</h3><p>Slip the last pages into a plastic sleeve and use dry-erase pens for a hundreds chart, doodle grids, tic-tac-toe and dots-and-boxes.</p></div>`));
  const pairs = shuffle(mulberry(cfg.seed + 810000), COMBOS).slice(0, 12), deck = shuffle(mulberry(cfg.seed + 810001), [...pairs, ...pairs]);
  for (let p = 0; p < 2; p++) P.push(d.page(p ? 'Memory Match: cards 2' : 'Memory Match: cards 1', `<div class="cardgrid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr)">${deck.slice(p * 12, p * 12 + 12).map(c => `<div>${card(c)}</div>`).join('')}</div>`));
  P.push(d.page('Memory Match: card backs', `<p class="small">Print on the reverse of the card pages (flip on the long edge).</p><div class="cardgrid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr)">${Array.from({ length: 12 }, () => `<div>${sv('0 0 100 100', `<rect x="4" y="4" width="92" height="92" rx="14" fill="${t.soft}" stroke="${t.main}" stroke-width="4"/><g opacity=".5">${brandArt.decor(VAR.theme, 100, 100, 3)}</g>` + mascot(50, 62, 80, 'happy', VAR.theme))}</div>`).join('')}</div>`));
  for (let p = 0; p < 2; p++) {
    const boards = Array.from({ length: 4 }, (_, b) => { const cs = shuffle(mulberry(cfg.seed + 820000 + p * 10 + b), COMBOS).slice(0, 16); return sv('0 0 400 400', cs.map((c, i) => `<g transform="translate(${(i % 4) * 100} ${((i / 4) | 0) * 100})">${cardG(c, '#fff')}</g>`).join('') + `<rect x="2" y="2" width="396" height="396" fill="none" stroke="${t.main}" stroke-width="5"/>`); });
    P.push(d.page(`Shape Bingo: boards ${p * 4 + 1}–${p * 4 + 4}`, `<div class="sg" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:16px">${boards.join('')}</div>`));
  }
  P.push(d.page('Shape Bingo: calling cards', `<div class="cardgrid" style="grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,1fr)">${COMBOS.map(c => `<div>${card(c)}</div>`).join('')}</div>`));
  // board
  const pos = i => { const r = (i / 6) | 0, c = r % 2 ? 5 - (i % 6) : i % 6; return [c * 110 + 20, (5 - r) * 110 + 20]; };
  const special = i => [4, 10, 16, 22, 28].includes(i) ? 'star' : [7, 19, 25].includes(i) ? 'rocket' : [13, 30].includes(i) ? 'meteor' : null;
  let bd = '';
  for (let i = 0; i < 36; i++) { const [x, y] = pos(i), sp = special(i), fill = i === 35 ? t.accent : sp === 'star' ? '#fff7d6' : sp === 'rocket' ? '#d9f2e4' : sp === 'meteor' ? '#fbdcd6' : (i % 2 ? t.soft : '#fff');
    bd += `<rect x="${x}" y="${y}" width="100" height="100" rx="16" fill="${fill}" stroke="${t.main}" stroke-width="3"/>` + T(x + 14, y + 14, i + 1, 15, '#777', 700, 'start');
    if (i === 0) bd += T(x + 50, y + 60, 'START', 20, '#0a7', 800); else if (i === 35) bd += star(x + 50, y + 50, 30, '#fff') + T(x + 50, y + 86, 'TREASURE', 12, '#222', 800);
    else if (sp === 'star') bd += star(x + 50, y + 55, 26, t.accent) + T(x + 50, y + 90, 'QUEST', 11, '#222', 800);
    else if (sp === 'rocket') bd += T(x + 50, y + 52, '▲', 36, '#1f8f5f', 700) + T(x + 50, y + 88, '+2', 16, '#1f8f5f', 800);
    else if (sp === 'meteor') bd += `<circle cx="${x + 50}" cy="${y + 52}" r="22" fill="#c86a50" stroke="#222" stroke-width="2.5"/>` + T(x + 50, y + 88, '−2', 16, '#b3341e', 800); }
  P.push(d.page('Quest Board Game', `<div style="flex:1;min-height:0;margin-bottom:.3in">${sv('0 0 680 680', bd)}</div>`));
  const Q = ['Name three things that are round.', 'Count backwards from 10.', 'Hop on one foot and count to 5.', 'Show a happy face and a sad face.', 'Find four red things in the room.', 'Say the days of the week.', 'Clap this pattern: clap, clap, stomp. Do it twice.', 'Name a feeling and when you felt it.', 'Spell your name out loud.', 'Name three animals that swim.', 'Make a shape with your fingers.', 'Say three kind words about a friend.'];
  P.push(d.page('Quest cards and tokens', `<div class="cardgrid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);flex:3">${Q.map((q, i) => `<div>${sv('0 0 200 120', `<rect x="3" y="3" width="194" height="114" rx="14" fill="#fff7d6" stroke="${t.main}" stroke-width="3"/>` + star(24, 24, 12, t.accent) + T(110, 24, 'QUEST', 14, t.main, 800) + [...Array(3)].map((_, k) => T(100, 55 + k * 22, wrapLine(q)[k] || '', 13, '#222', 600)).join(''))}</div>`).join('')}</div><h2 style="margin-top:6px;font-size:16pt">Player tokens</h2><div class="sg" style="grid-template-columns:repeat(4,1fr);flex:none;height:1.4in">${['happy', 'cheer', 'wave', 'think'].map((m, i) => sv('0 0 100 100', `<circle cx="50" cy="50" r="46" fill="${[t.soft, '#fff7d6', '#d9f2e4', '#fbdcd6'][i]}" stroke="${t.main}" stroke-width="3" stroke-dasharray="5 4"/><g clip-path="url(#cp)">${mascot(50, 66, 92, m, VAR.theme)}</g><clipPath id="cp"><circle cx="50" cy="50" r="42"/></clipPath>`)).join('')}</div>`));
  // dominoes
  const dom = []; for (let a = 0; a < 6; a++) for (let b = a; b < 6; b++) dom.push([a, b]);
  P.push(d.page('Shape Dominoes', `<div class="cardgrid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(7,1fr)">${dom.map(([a, b]) => `<div>${sv('0 0 240 120', `<rect x="4" y="4" width="232" height="112" rx="14" fill="#fff" stroke="#222" stroke-width="3"/><line x1="120" y1="12" x2="120" y2="108" stroke="#222" stroke-width="3"/>` + shape(SHAPES[a], 62, 60, 28, COL[a], { sw: 3 }) + shape(SHAPES[b], 178, 60, 28, COL[b], { sw: 3 }))}</div>`).join('')}</div>`));
  const emos = Object.keys(PL.EMO);
  P.push(d.page('Feelings Charades', `<div class="cardgrid" style="grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr)">${emos.map(k => `<div>${sv('0 0 130 150', PL.face(k, 65, 62, 48) + T(65, 130, k[0].toUpperCase() + k.slice(1), 18, '#222', 800))}</div>`).join('')}</div><p class="small">Act it out without words. Can the others guess the feeling?</p>`));
  // dry erase
  const hund = Array.from({ length: 100 }, (_, i) => `<rect x="${(i % 10) * 60}" y="${((i / 10) | 0) * 60}" width="60" height="60" fill="${((i % 10) + ((i / 10) | 0)) % 2 ? '#f4f6fb' : '#fff'}" stroke="#bbb" stroke-width="1.5"/>${T((i % 10) * 60 + 30, ((i / 10) | 0) * 60 + 30, i + 1, 20, '#555', 600)}`).join('');
  P.push(d.page('Dry-erase: hundreds chart', `<p class="small">Slide into a clear sleeve and use dry-erase pens. Count, skip-count and spot patterns.</p><div class="dry" style="flex:1;min-height:0;margin-bottom:.3in">${sv('-2 -2 604 604', hund)}</div>`));
  const ttt = Array.from({ length: 6 }, () => `<svg viewBox="0 0 100 100"><line x1="34" y1="6" x2="34" y2="94" stroke="#222" stroke-width="3"/><line x1="66" y1="6" x2="66" y2="94" stroke="#222" stroke-width="3"/><line x1="6" y1="34" x2="94" y2="34" stroke="#222" stroke-width="3"/><line x1="6" y1="66" x2="94" y2="66" stroke="#222" stroke-width="3"/></svg>`).join('');
  P.push(d.page('Dry-erase: tic-tac-toe and doodle grid', `<div class="sg" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);flex:none;height:3.2in">${ttt}</div><div class="dry" style="flex:1;min-height:0;margin-bottom:.3in">${sv('0 0 600 300', Array.from({ length: 11 }, (_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="300" stroke="#ccc" stroke-width="2"/>`).join('') + Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${i * 60}" x2="600" y2="${i * 60}" stroke="#ccc" stroke-width="2"/>`).join(''))}</div>`));
  const dots = sv('0 0 300 300', Array.from({ length: 36 }, (_, i) => `<circle cx="${30 + (i % 6) * 48}" cy="${30 + ((i / 6) | 0) * 48}" r="6" fill="#222"/>`).join(''));
  P.push(d.page('Dry-erase: dots and boxes', `<p class="small">Take turns joining two dots. Close a box and write your initial inside it. Most boxes wins.</p><div class="two dry" style="flex:1;align-content:center;margin-bottom:.3in">${dots}${dots}</div>`));
  return { html: wrap(P.join(''), size, w, h, 'Game Box', EXTRA()), pages: P.length };
}
function wrapLine(s) { const out = []; let c = ''; for (const w of s.split(' ')) { if ((c + ' ' + w).trim().length > 20) { out.push(c); c = w; } else c = (c + ' ' + w).trim(); } if (c) out.push(c); return out; }

(async () => {
  const dir = path.join(OUT, 'store-images-bonus'); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), meta = {};
  for (const [name, build, shots] of [['Rewards-Kit', rewardsKit, { 'rewards-cover': 0, 'rewards-map': 2, 'rewards-stickers': 3, 'rewards-badges': 5, 'rewards-boss': 6, 'rewards-explorer': 18 }], ['Game-Box', gameBox, { 'game-cover': 0, 'game-memory': 2, 'game-bingo': 5, 'game-board': 8, 'game-quest-cards': 9, 'game-dominoes': 10, 'game-charades': 11 }]]) {
    for (const [tag, size, w, h] of [['US-Letter', 'letter', '8.5in', '11in'], ['A4', 'A4', '210mm', '297mm']]) {
      const r = build(size, w, h), p = await b.newPage(); await p.setContent(r.html, { waitUntil: 'load' });
      await p.pdf({ path: path.join(OUT, `FocusQuest-Bonus-${name}-${tag}.pdf`), preferCSSPageSize: true, printBackground: true });
      if (tag === 'US-Letter') { meta[name] = r.pages; await p.setViewportSize({ width: 816, height: 1056 }); for (const [n, i] of Object.entries(shots)) await p.locator('.page').nth(i).screenshot({ path: path.join(dir, n + '.png') }); }
      await p.close();
    }
  }
  fs.writeFileSync(path.join(OUT, 'bonus-meta.json'), JSON.stringify(meta));
  await b.close(); console.log('bonus pages', meta);
})();
