'use strict';
// Focus Quest Plus: "Feelings & Calm" add-on (emotional-skills cards, trackers, calm toolkit, 30 activities).
// Run: node build-plus.js   (writes dist/FocusQuest-Plus-Feelings-*.pdf + dist/store-images-plus/)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { cfg, OUT, mulberry, R, pick, shuffle, f, COL, svg, ring, txt, line, shape, css, decor, A, chrome, setVariant } = require('./build.js');
const brand = cfg.brandName, TITLE = `${cfg.productTitle} Plus`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const wrap = (s, n) => { const out = []; let c = ''; for (const w of s.split(' ')) { if ((c + ' ' + w).trim().length > n) { out.push(c); c = w; } else c = (c + ' ' + w).trim(); } if (c) out.push(c); return out; };
const lines = (x, y, ls, size, fill = '#222', weight = 600, lh = 1.25) => ls.map((l, i) => txt(x, y + (i - (ls.length - 1) / 2) * size * lh, l, size, fill, weight)).join('');
const rule = (x1, x2, y) => `<line x1="${f(x1)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y)}" stroke="#999" stroke-width="2"/>`;

/* ---------- faces ---------- */
const EMO = {
  happy: { eyes: 'arc', brow: 0, mouth: .7, tint: '#FFE08A', d: 'Warm and light inside.' },
  sad: { eyes: 'dot', brow: 1, mouth: -.5, tear: 1, tint: '#BFD8F5', d: 'Heavy and teary inside.' },
  angry: { eyes: 'dot', brow: -1, mouth: -.35, tint: '#F6B3A8', d: 'Hot and tight inside.' },
  scared: { eyes: 'wide', brow: 1.2, mouth: 'open', sweat: 1, tint: '#E3D4F5', d: 'Shaky, with a racing heart.' },
  surprised: { eyes: 'wide', brow: .1, raise: 1, mouth: 'o', tint: '#FFE08A', d: 'Something unexpected just happened.' },
  proud: { eyes: 'arc', brow: 0, mouth: .9, sparkle: 1, tint: '#FFD9A0', d: 'Tall and glowing after doing something hard.' },
  excited: { eyes: 'wide', brow: .1, raise: 1, mouth: 'bigsmile', sparkle: 1, tint: '#FFE08A', d: 'Bubbly, with wiggly energy.' },
  calm: { eyes: 'closed', brow: 0, mouth: .3, tint: '#CFEFE0', d: 'Slow, quiet and settled.' },
  tired: { eyes: 'half', brow: 0, mouth: 'flat', zzz: 1, tint: '#D9DDF0', d: 'Heavy eyes and a slow body.' },
  worried: { eyes: 'dot', brow: 1, mouth: 'wavy', tint: '#E3D4F5', d: 'Tummy flutters and what-ifs.' },
  silly: { eyes: 'wink', brow: 0, mouth: 'tongue', tint: '#FFD1E6', d: 'Giggly and playful.' },
  shy: { eyes: 'dot', look: 'down', brow: .5, mouth: .2, blush: 1, tint: '#FFD1E6', d: 'Wanting to hide a little.' },
  frustrated: { eyes: 'dot', brow: -.8, mouth: 'wavy', tint: '#F6B3A8', d: 'Stuck, and it is not working.' },
  disappointed: { eyes: 'dot', look: 'down', brow: .6, mouth: 'flat', tint: '#BFD8F5', d: 'Hoping for something that did not happen.' },
  curious: { eyes: 'wide', brow: .1, raiseOne: 1, mouth: 'o', tint: '#D6F0C8', d: 'Wanting to find out more.' },
  grateful: { eyes: 'arc', brow: 0, mouth: .6, heart: 1, tint: '#FFD1E6', d: 'Thankful for something or someone.' },
};
function face(k, x, y, r) {
  const e = EMO[k], S = '#222';
  const path = (d, fill = 'none', sw = 3) => `<path d="${d}" fill="${fill}" stroke="${S}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${e.tint}" stroke="${S}" stroke-width="3"/>`;
  const ex = r * .36, ey = y - r * .1 + (e.look === 'down' ? r * .06 : 0);
  const dot = cx => `<circle cx="${f(cx)}" cy="${f(ey)}" r="${f(r * .09)}" fill="${S}"/>`;
  const arc = cx => path(`M${f(cx - r * .14)},${f(ey + r * .05)} Q${f(cx)},${f(ey - r * .17)} ${f(cx + r * .14)},${f(ey + r * .05)}`);
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex;
    switch (e.eyes) {
      case 'dot': s += dot(cx); break;
      case 'wide': s += `<circle cx="${f(cx)}" cy="${f(ey)}" r="${f(r * .16)}" fill="#fff" stroke="${S}" stroke-width="2.5"/><circle cx="${f(cx)}" cy="${f(ey + r * .02)}" r="${f(r * .07)}" fill="${S}"/>`; break;
      case 'arc': s += arc(cx); break;
      case 'closed': s += path(`M${f(cx - r * .14)},${f(ey)} Q${f(cx)},${f(ey + r * .16)} ${f(cx + r * .14)},${f(ey)}`); break;
      case 'half': s += path(`M${f(cx - r * .13)},${f(ey)} L${f(cx + r * .13)},${f(ey)}`, 'none', 3.5); break;
      case 'wink': s += sx < 0 ? dot(cx) : arc(cx); break;
    }
    if (e.brow !== undefined && !['arc', 'closed'].includes(e.eyes)) {
      const base = ey - r * .3 - (e.raise ? r * .1 : 0) - (e.raiseOne && sx > 0 ? r * .12 : 0), ix = x + sx * ex * .45, ox = x + sx * ex * 1.4;
      s += path(`M${f(ix)},${f(base - e.brow * r * .12)} L${f(ox)},${f(base + e.brow * r * .12)}`, 'none', 3.5);
    }
  }
  const my = y + r * .42, m = e.mouth;
  if (typeof m === 'number') { const cy = my + (m < 0 ? r * .12 : 0); s += path(`M${f(x - r * .3)},${f(cy)} Q${f(x)},${f(cy + m * r * .6)} ${f(x + r * .3)},${f(cy)}`); }
  else if (m === 'open') s += `<ellipse cx="${f(x)}" cy="${f(my + r * .05)}" rx="${f(r * .13)}" ry="${f(r * .19)}" fill="#fff" stroke="${S}" stroke-width="3"/>`;
  else if (m === 'o') s += `<circle cx="${f(x)}" cy="${f(my + r * .04)}" r="${f(r * .1)}" fill="#fff" stroke="${S}" stroke-width="3"/>`;
  else if (m === 'bigsmile') s += path(`M${f(x - r * .32)},${f(my - r * .04)} Q${f(x)},${f(my + r * .75)} ${f(x + r * .32)},${f(my - r * .04)} Z`, '#fff');
  else if (m === 'flat') s += path(`M${f(x - r * .2)},${f(my + r * .05)} L${f(x + r * .2)},${f(my + r * .05)}`);
  else if (m === 'wavy') s += path(`M${f(x - r * .3)},${f(my)} Q${f(x - r * .15)},${f(my - r * .12)} ${f(x)},${f(my)} T${f(x + r * .3)},${f(my)}`);
  else if (m === 'tongue') s += path(`M${f(x - r * .3)},${f(my)} Q${f(x)},${f(my + r * .36)} ${f(x + r * .3)},${f(my)}`) + `<ellipse cx="${f(x + r * .08)}" cy="${f(my + r * .2)}" rx="${f(r * .1)}" ry="${f(r * .13)}" fill="#f58fa8" stroke="${S}" stroke-width="2"/>`;
  if (e.tear) s += `<ellipse cx="${f(x - ex * 1.05)}" cy="${f(ey + r * .3)}" rx="${f(r * .06)}" ry="${f(r * .09)}" fill="#56B4E9" stroke="${S}" stroke-width="1.5"/>`;
  if (e.blush) s += [-1, 1].map(sx => `<ellipse cx="${f(x + sx * ex * 1.3)}" cy="${f(y + r * .2)}" rx="${f(r * .13)}" ry="${f(r * .08)}" fill="#f59ab5" opacity=".75"/>`).join('');
  if (e.sweat) s += `<ellipse cx="${f(x + r * .7)}" cy="${f(y - r * .42)}" rx="${f(r * .06)}" ry="${f(r * .1)}" fill="#9bd1f5" stroke="${S}" stroke-width="1.5"/>`;
  if (e.zzz) s += txt(x + r * .95, y - r * .8, 'z', r * .4, '#667', 700) + txt(x + r * 1.15, y - r * 1.1, 'z', r * .28, '#667', 700);
  if (e.sparkle) s += shape('star', x + r * .9, y - r * .75, r * .2, '#f2b84b', { sw: 1.5 }) + shape('star', x - r * .95, y - r * .55, r * .13, '#f2b84b', { sw: 1.5 });
  if (e.heart) s += txt(x + r * .95, y - r * .75, '♥', r * .45, '#e11d48', 700);
  return s;
}
const faceSvg = (k, px) => `<svg viewBox="0 0 100 100" width="${px}" height="${px}" xmlns="http://www.w3.org/2000/svg">${face(k, 50, 52, 40)}</svg>`;

/* ---------- activity generators: {art, sol, ans, meta:{title,goal,ins}} ---------- */
function genFaceMatch(r, lvl, v) {
  const n = [5, 5, 6, 6, 7, 7][v], ks = shuffle(r, Object.keys(EMO)).slice(0, n), perm = shuffle(r, [...Array(n).keys()]);
  const dy = 540 / n, y = i => 60 + (i + .5) * dy; let b = txt(130, 28, 'FACE', 14, '#999') + txt(570, 28, 'FEELING', 14, '#999'), over = '';
  ks.forEach((k, i) => { b += face(k, 130, y(i), Math.min(34, dy * .42)) + `<circle cx="250" cy="${f(y(i))}" r="7" fill="#222"/>`; over += line(250, y(i), 450, y(perm.indexOf(i)), 4, '#e11d48'); });
  perm.forEach((i, s) => { b += `<circle cx="450" cy="${f(y(s))}" r="7" fill="#222"/>` + txt(570, y(s), cap(ks[i]), 26, '#333'); });
  return { art: svg(b), sol: svg(b + over), ans: 'Red lines show the matches.', meta: { title: 'Face Match', goal: 'Read faces and name the feeling.', ins: 'Draw a line from each face to the feeling word that fits it best. Then show each face with your own face!' } };
}

const SC = [['Your tower of blocks falls down just before you finish.', 'frustrated'], ['Your friend invites you to their birthday party.', 'excited'], ['You hear a loud bang in the night.', 'scared'], ['Your pet is not feeling well.', 'worried'],
['You climb to the top of the climbing frame all by yourself.', 'proud'], ['Someone takes the toy you were using without asking.', 'angry'], ['It is your first day at a new school.', 'shy'], ['You open a gift and it is just what you wanted.', 'happy'],
['Your best friend is moving far away.', 'sad'], ['A balloon pops right next to you.', 'surprised'], ['You stayed up late and your eyes keep closing.', 'tired'], ['You find a mysterious box in the garden.', 'curious'],
['Someone shares their snack with you.', 'grateful'], ['You hoped to go to the park, but it is raining.', 'disappointed'], ['You lie on the grass watching clouds drift by.', 'calm'], ['You make a funny face and everyone laughs.', 'silly'],
['You practise all week and finally play the whole song.', 'proud'], ['Your drawing gets torn by accident.', 'sad'], ['Your brother keeps bumping your chair on purpose.', 'angry'], ['You have to speak in front of the class.', 'worried'],
['It is the last day of school before the holidays.', 'excited'], ['A big dog runs towards you, barking.', 'scared'], ['You wait ages for a turn and then the bell rings.', 'disappointed'], ['You hug your grandma after a long time apart.', 'happy']];
function genDetective(r, lvl, v) {
  const bl = SC.slice(v * 4, v * 4 + 4).map(([t, k]) => ({ t, k, opts: shuffle(r, [k, ...shuffle(r, Object.keys(EMO).filter(x => x !== k)).slice(0, 2)]) }));
  const art = `<div class="htmlart det">${bl.map((s, i) => `<div class="sc"><p><b>${i + 1}.</b> ${s.t}</p><div class="opts">${s.opts.map(o => `<div class="op">${faceSvg(o, 78)}<br>${cap(o)}</div>`).join('')}</div></div>`).join('')}</div>`;
  return { art, sol: null, ans: 'Likely: ' + bl.map((s, i) => `${i + 1}. ${s.k}`).join(', ') + ' (other answers can fit too!)', meta: { title: 'Feeling Detective', goal: 'Work out how someone might feel.', ins: 'Read each story and circle the face that fits best. There can be more than one good answer. Talk about it!' } };
}

function genBreath(r, lvl, v) {
  const lab = (x, y, s) => `<rect x="${f(x - 8 - s.length * 6.4)}" y="${f(y - 15)}" width="${f(16 + s.length * 12.8)}" height="30" rx="15" fill="#fff" stroke="#9bb" stroke-width="2"/>` + txt(x, y, s, 15, '#357', 800);
  const arrow = (x, y, ang) => `<polygon points="-11,-9 11,0 -11,9" transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" fill="#5b7fd6"/>`;
  const poly = (pts, closed) => `<polyline points="${pts.concat(closed ? [pts[0]] : []).map(p => p.map(f).join(',')).join(' ')}" fill="none" stroke="#dbe6fb" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts.concat(closed ? [pts[0]] : []).map(p => p.map(f).join(',')).join(' ')}" fill="none" stroke="#5b7fd6" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" stroke-linejoin="round"/>`;
  const seg = (a, c) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], ang = Math.atan2(c[1] - a[1], c[0] - a[0]) * 180 / Math.PI; return { m, ang }; };
  let b = '', ins = '', ttl = ['Box Breathing', 'Triangle Breathing', 'Star Breathing', 'Wave Breathing', 'Figure-Eight Breathing', 'Spiral Breathing'][v];
  if (v === 0 || v === 1) {
    const P = v === 0 ? [[185, 165], [515, 165], [515, 495], [185, 495]] : [[170, 470], [350, 140], [530, 470]];
    const L = v === 0 ? [['IN', 0, -34], ['HOLD', 40, 0], ['OUT', 0, 34], ['HOLD', -40, 0]] : [['IN', -50, -10], ['OUT', 50, -10], ['HOLD', 0, 38]];
    b += poly(P, true); P.forEach((p, i) => { const q = P[(i + 1) % P.length], s = seg(p, q); b += arrow(s.m[0], s.m[1], s.ang) + lab(s.m[0] + (v === 0 ? L[i][1] * 1.6 : L[i][1]), s.m[1] + L[i][2] * (v === 0 ? 1.7 : 1.4), L[i][0]); });
    b += `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="10" fill="#009E73"/>` + txt(P[0][0], P[0][1] + (v === 0 ? -26 : 28), 'START', 14, '#0a7');
    ins = v === 0 ? 'Trace the box with your finger or pencil. Breathe IN for 4 counts, HOLD for 4, breathe OUT for 4, HOLD for 4.' : 'Trace the triangle. Breathe IN as you climb, HOLD for a moment along the bottom, then breathe OUT as you slide down.';
  } else if (v === 2) {
    const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 105 : 240; P.push([350 + rr * Math.cos(a), 340 + rr * Math.sin(a)]); }
    b += poly(P, true); P.forEach((p, i) => { const q = P[(i + 1) % 10], s = seg(p, q); const out = [s.m[0] - 350, s.m[1] - 340], d = Math.hypot(...out); b += arrow(s.m[0], s.m[1], s.ang) + lab(s.m[0] + out[0] / d * 34, s.m[1] + out[1] / d * 34, i % 2 ? 'OUT' : 'IN'); });
    b += `<circle cx="${f(P[0][0])}" cy="${f(P[0][1])}" r="10" fill="#009E73"/>` + txt(P[0][0], P[0][1] - 26, 'START', 14, '#0a7');
    ins = 'Start at the top. Breathe IN slowly as you go out along each arm of the star, and OUT as you come back in.';
  } else if (v === 3) {
    const P = []; for (let i = 0; i <= 120; i++) { const t = i / 120; P.push([60 + 580 * t, 330 - 120 * Math.sin(2 * Math.PI * 3 * t)]); }
    b += poly(P, false);
    for (let k = 0; k < 3; k++) { const ti = (k / 3 + 1 / 24), to = (k / 3 + 1 / 6 + 1 / 24 + 1 / 12); const xi = 60 + 580 * ti, xo = 60 + 580 * to; b += lab(xi - 16, 330 - 120 * Math.sin(2 * Math.PI * 3 * ti) - 40, 'IN') + lab(xo + 16, 330 - 120 * Math.sin(2 * Math.PI * 3 * to) + 40, 'OUT'); }
    b += `<circle cx="60" cy="330" r="10" fill="#009E73"/>` + txt(60, 372, 'START', 14, '#0a7') + `<circle cx="640" cy="330" r="10" fill="#d33"/>` + txt(640, 372, 'END', 14, '#d33');
    ins = 'Follow the wave from left to right. Breathe IN as you climb each hill and OUT as you roll down.';
  } else if (v === 4) {
    const P = []; for (let i = 0; i <= 100; i++) { const t = i / 100 * 2 * Math.PI, d = 1 + Math.sin(t) ** 2; P.push([350 + 270 * Math.cos(t) / d, 330 + 270 * Math.sin(t) * Math.cos(t) / d * 1.1]); }
    b += poly(P, true) + lab(500, 330, 'IN') + lab(200, 330, 'OUT') + `<circle cx="${f(P[0][0])}" cy="${f(P[0][1])}" r="10" fill="#009E73"/>` + txt(P[0][0] + 6, P[0][1] - 26, 'START', 14, '#0a7');
    ins = 'Trace the figure eight. Breathe IN around the right loop and OUT around the left loop. Keep going for three rounds.';
  } else {
    const P = []; for (let i = 0; i <= 240; i++) { const th = (1 - i / 240) * 6 * Math.PI, rr = 14 + 11 * th; P.push([350 + rr * Math.cos(th), 330 + rr * Math.sin(th)]); }
    b += poly(P, false) + `<circle cx="${f(P[0][0])}" cy="${f(P[0][1])}" r="10" fill="#009E73"/>` + txt(P[0][0], P[0][1] + 28, 'START', 14, '#0a7') + `<circle cx="${f(P[240][0])}" cy="${f(P[240][1])}" r="10" fill="#d33"/>` + txt(350, 330, '☺', 22, '#d33');
    ins = 'Start on the outside and spiral inwards. Breathe IN for 4 counts, then OUT for 6 counts, again and again until you reach the middle. Finish with a smile.';
  }
  b += txt(350, 610, 'Repeat 3 times · soft shoulders · slow and gentle', 15, '#778', 600);
  return { art: svg(b), sol: null, ans: '', meta: { title: ttl, goal: 'Slow breathing helps the body settle.', ins } };
}

function genThermo(r, lvl, v) {
  const sets = [['angry', 'worried', 'excited'], ['sad', 'proud', 'frustrated'], ['scared', 'happy', 'tired'], ['disappointed', 'curious', 'shy'], ['surprised', 'calm', 'silly'], ['grateful', 'angry', 'sad']][v];
  const segC = ['#9BD8A8', '#CDE58E', '#FFE08A', '#FFB26B', '#F06A5A'], names = ['a little', '', 'medium', '', 'HUGE']; let b = '';
  sets.forEach((k, i) => {
    const cx = 120 + i * 230; b += face(k, cx, 70, 44) + txt(cx, 140, cap(k), 22, '#333');
    for (let s = 0; s < 5; s++) { const y = 156 + (4 - s) * 56; b += `<rect x="${cx - 26}" y="${y}" width="52" height="56" fill="#fff" stroke="#222" stroke-width="2.5"/><rect x="${cx - 26}" y="${y}" width="52" height="56" fill="${segC[s]}" opacity=".18"/>` + txt(cx + 46, y + 28, s + 1, 16, '#888') + (names[s] ? txt(cx - 62, y + 28, names[s], 12, '#888', 600) : ''); }
    b += `<circle cx="${cx}" cy="478" r="30" fill="#fff" stroke="#222" stroke-width="2.5"/>` + txt(cx, 478, '☆', 22, '#aaa') + txt(cx, 524, 'I feel this when…', 14, '#555') + rule(cx - 90, cx + 90, 568) + rule(cx - 90, cx + 90, 602);
  });
  return { art: svg(b), sol: null, ans: '', meta: { title: 'Feelings Thermometer', goal: 'Notice that feelings come in different sizes.', ins: 'Colour the thermometer up to show how big each feeling can get. Then finish the sentence below it.' } };
}

const KIND = ['Give someone a hug', 'Say thank you', 'Share a toy or snack', 'Help tidy up', 'Smile at someone new', 'Draw a picture for a friend', 'Say something nice', 'Ask "Want to play?"', 'Help carry something'];
function genKind(r, lvl, v) {
  let b = '', m;
  const tick = (x, y) => `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="#fff" stroke="#222" stroke-width="2.5"/>`;
  if (v === 0) {
    b += `<path d="M205,120 h290 v-26 h-290 z" fill="#dbe6fb" stroke="#222" stroke-width="3"/><path d="M185,150 Q185,120 205,120 H495 Q515,120 515,150 V540 Q515,585 470,585 H230 Q185,585 185,540 Z" fill="#f4f8ff" stroke="#222" stroke-width="3"/>`;
    for (let i = 0; i < 5; i++) b += txt(225, 200 + i * 75, '♥', 22, '#e11d48', 700) + rule(250, 480, 214 + i * 75); b += txt(350, 160, 'I am thankful for…', 20, '#357');
    m = { title: 'Gratitude Jar', goal: 'Noticing good things builds a happy habit.', ins: 'Fill the jar! Write or draw five things you are thankful for today.' };
  } else if (v === 1) {
    for (let i = 0; i < 9; i++) { const x = 70 + (i % 3) * 200, y = 40 + ((i / 3) | 0) * 190, t = i === 4 ? 'Do something kind for yourself' : KIND[i > 4 ? i - 1 : i]; b += `<rect x="${x}" y="${y}" width="180" height="170" rx="14" fill="${i === 4 ? '#fff7d6' : '#f7f8fb'}" stroke="#222" stroke-width="2.5"/>` + lines(x + 90, y + 82, wrap(t, 14), 17) + tick(x + 79, y + 138); }
    m = { title: 'Kindness Bingo', goal: 'Small kind acts make everyone feel good.', ins: 'Do a kind thing from each square and tick the box. Can you get three in a row?' };
  } else if (v === 2) {
    b += `<circle cx="190" cy="230" r="130" fill="#f7f8fb" stroke="#222" stroke-width="3" stroke-dasharray="8 8"/>` + txt(190, 230, 'Draw someone you care about', 17, '#888', 600) + txt(480, 100, 'Three kind things about them:', 18, '#357');
    for (let i = 0; i < 3; i++) b += txt(380, 160 + i * 60, i + 1 + '.', 18, '#888') + rule(400, 660, 172 + i * 60); b += txt(480, 400, 'I will tell them:', 18, '#357') + rule(380, 660, 450) + rule(380, 660, 500) + shape('star', 530, 560, 28, '#f2b84b') + shape('star', 600, 550, 18, '#f2b84b') + shape('star', 460, 550, 18, '#f2b84b');
    m = { title: 'Kind Words', goal: 'Kind words are free and powerful.', ins: 'Draw someone you care about. Write three kind things about them, then tell them!' };
  } else if (v === 3) {
    b += `<rect x="40" y="30" width="620" height="330" rx="18" fill="#f4f8ff" stroke="#222" stroke-width="3" stroke-dasharray="8 8"/>` + txt(350, 195, 'Draw your calm corner here', 20, '#99a', 600);
    ['A soft cushion', 'A favourite book', 'A drawing pad', 'Calm music', 'A cuddly toy', 'A deep-breath poster'].forEach((t, i) => { const x = 70 + (i % 2) * 300, y = 400 + ((i / 2) | 0) * 62; b += tick(x, y) + `<text x="${x + 36}" y="${y + 12}" font-size="19" font-weight="600" dominant-baseline="central" fill="#222">${t}</text>`; });
    b += txt(350, 600, 'A calm corner is a cosy place to rest when feelings are big.', 15, '#778');
    m = { title: 'My Calm Corner', goal: 'Plan a safe, cosy spot to settle big feelings.', ins: 'Draw your perfect calm corner. Tick what you would like to put in it.' };
  } else if (v === 4) {
    b += `<circle cx="190" cy="130" r="70" fill="#fff" stroke="#222" stroke-width="3"/><path d="M110,230 Q190,200 270,230 L290,470 H90 Z" fill="#f4f8ff" stroke="#222" stroke-width="3"/>` + txt(190, 130, 'Draw your face', 14, '#999') + shape('star', 190, 330, 40, '#f2b84b') + txt(430, 80, 'I am good at…', 22, '#357');
    for (let i = 0; i < 3; i++) b += shape('star', 340, 150 + i * 70, 16, '#f2b84b') + rule(370, 660, 160 + i * 70); b += txt(480, 400, 'People say I am…', 22, '#357') + rule(340, 660, 470) + rule(340, 660, 540);
    m = { title: 'My Strengths', goal: 'Knowing your strengths builds confidence.', ins: 'Draw yourself. Write three things you are good at and what people say about you.' };
  } else {
    const cloud = (x, y, s, c) => `<g fill="${c}" stroke="#222" stroke-width="2.5"><circle cx="${x - 20 * s}" cy="${y}" r="${18 * s}"/><circle cx="${x}" cy="${y - 14 * s}" r="${24 * s}"/><circle cx="${x + 24 * s}" cy="${y}" r="${18 * s}"/></g><rect x="${x - 38 * s}" y="${y - 1 * s}" width="${78 * s}" height="${18 * s}" fill="${c}"/>`;
    const W5 = [['Sunny', 'happy', x => `<circle cx="${x}" cy="90" r="28" fill="#FFD84A" stroke="#222" stroke-width="2.5"/>` + [...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return line(x + 36 * Math.cos(a), 90 + 36 * Math.sin(a), x + 48 * Math.cos(a), 90 + 48 * Math.sin(a), 3); }).join('')],
    ['Cloudy', 'unsure', x => cloud(x, 95, 1.1, '#e6eaf2')], ['Rainy', 'sad', x => cloud(x, 80, 1, '#c8d7ee') + [-20, 0, 20].map(d => line(x + d, 110, x + d - 6, 130, 3, '#56B4E9')).join('')],
    ['Stormy', 'angry', x => cloud(x, 80, 1, '#9aa3b8') + `<polygon points="${x + 4},100 ${x - 12},128 ${x},126 ${x - 6},146 ${x + 16},116 ${x + 4},118" fill="#FFD84A" stroke="#222" stroke-width="2"/>`],
    ['Windy', 'nervous', x => [70, 92, 114].map((y, i) => `<path d="M${x - 40},${y} q20,-14 40,0 t30,${i % 2 ? 4 : -4}" fill="none" stroke="#5b7fd6" stroke-width="4" stroke-linecap="round"/>`).join('')]];
    W5.forEach(([n, f2, ic], i) => { const x = 70 + i * 140; b += `<rect x="${x - 62}" y="30" width="124" height="190" rx="14" fill="#f7f8fb" stroke="#ddd" stroke-width="2"/>` + ic(x) + txt(x, 180, n, 17, '#333') + txt(x, 202, f2, 13, '#888', 600) + tick(x - 11, 232); });
    b += txt(350, 300, "Tick today's feeling weather. Then draw it below!", 17, '#556') + `<rect x="70" y="330" width="560" height="260" rx="14" fill="none" stroke="#222" stroke-width="3" stroke-dasharray="8 8"/>` + txt(350, 460, 'My feelings weather picture', 18, '#99a', 600);
    m = { title: 'Feelings Weather Report', goal: 'Feelings pass like weather.', ins: 'Tick the weather that matches how you feel today. Draw it in the big window.' };
  }
  return { art: svg(b), sol: null, ans: '', meta: m };
}

/* ---------- catalogue ---------- */
const PT = [{ name: 'Face Match', skill: 'Naming feelings', gen: genFaceMatch, color: COL[1] }, { name: 'Feeling Detective', skill: 'Understanding feelings', gen: genDetective, color: COL[3] },
{ name: 'Calm Breathing', skill: 'Calming strategies', gen: genBreath, color: COL[2] }, { name: 'Feelings Thermometer', skill: 'Feeling size', gen: genThermo, color: COL[0] }, { name: 'Kindness & Me', skill: 'Kindness & gratitude', gen: genKind, color: COL[4] }];
const acts = []; PT.forEach((T, ti) => { for (let n = 0; n < 6; n++) { const lvl = n < 2 ? 1 : n < 4 ? 2 : 3, g = T.gen(mulberry(cfg.seed + 50000 + ti * 1000 + n * 31), lvl, n); acts.push({ num: 101 + ti * 6 + n, T, ti, n, lvl, ...g }); } });
const FIRST = 11;

/* ---------- pages ---------- */
let pg = 0; const pn = () => `<div class="pn">${brand} · ${TITLE} · ${++pg}</div>`;
const SKILLS = Object.keys(EMO), STRAT = [['Take five deep breaths', 'Smell the flower, blow out the candle.'], ['Squeeze and let go', 'Squeeze your hands tight, then release.'], ['Count backwards', 'Count slowly from 10 down to 1.'], ['Ask for a hug', 'A cuddle can help big feelings shrink.'], ['Draw how you feel', 'Scribble, colour or sketch it out.'], ['Have a drink of water', 'Slow sips help your body settle.'], ['Move your body', 'Stretch, jump or take a short walk.'], ['Say "I need a minute"', 'It is always okay to ask for space.']];
const cover = () => { pg++; return `<section class="page cover">${decor(mulberry(cfg.seed + 7))}<div class="cv"><div class="chip">${cfg.ages} · Add-on</div><h1>${TITLE}</h1><p class="sub">Feelings &amp; Calm Toolkit</p><div class="badges"><span>24 cards</span><span>30 activities</span><span>Trackers &amp; calm tools</span></div></div><div class="cvf">${brand} · ${cfg.website}</div></section>`; };

const guide = () => {
  const rows = PT.map((T, i) => `<tr><td><b style="color:${T.color}">●</b> ${T.name}</td><td>${T.skill}</td><td>${101 + i * 6}–${106 + i * 6}</td><td>${FIRST + i * 6}–${FIRST + i * 6 + 5}</td></tr>`).join('');
  return `<section class="page guide"><h2>Talking about feelings</h2><p>${TITLE} adds a friendly toolkit for naming feelings, noticing how big they are, and practising ways to feel calmer. It works best alongside the ${cfg.productTitle} Starter pack.</p>
  <h3>Five simple habits</h3><ol><li><b>Name it.</b> "You look disappointed." Naming a feeling helps it feel smaller.</li><li><b>Welcome all feelings.</b> No feeling is bad, though some behaviours need guiding.</li>
  <li><b>Practise when calm.</b> Breathing and calm-corner ideas are easiest to learn on a good day.</li><li><b>Model it.</b> "I feel frustrated, so I am taking three deep breaths."</li><li><b>Keep it short and playful.</b> Five minutes is plenty.</li></ol>
  <h3>How to use the pack</h3><ul><li>Cut out the 24 cards and play: pick one, act out the face, or choose a calming tool together.</li><li>Use the daily check-in page at breakfast or bedtime, and the weekly tracker to spot patterns.</li><li>Do one activity a day. They get gradually harder (★ to ★★★).</li></ul>
  <div class="box">This pack supports everyday conversations about feelings. It is not therapy or medical advice. If you are worried about your child's wellbeing, please speak to your doctor or school counsellor.</div>${pn()}</section>
  <section class="page guide"><h2>What's inside</h2><table class="tb"><thead><tr><th>Activity</th><th>Skill practised</th><th>Nos.</th><th>Pages</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>Also included</h3><ul><li>24 cut-out cards: 16 feelings and 8 calm-down ideas (pages 4–6)</li><li>Daily feelings check-in and weekly mood tracker (pages 7–8)</li><li>Calm-down menu and 5-4-3-2-1 senses page (pages 9–10)</li><li>Answer and discussion key, progress tracker, certificate</li></ul>
  <h3>Licence</h3><p>One purchase covers use by your own family or one classroom. Please do not share, resell or upload the files.</p><p class="small">© ${new Date().getFullYear()} ${brand}. All rights reserved.</p>${pn()}</section>`;
};

const cards = () => {
  const all = SKILLS.map(k => `<div class="cd"><div class="cf2">${faceSvg(k, 118)}</div><div><div class="t" style="color:#357">${cap(k)}</div><div class="d">${EMO[k].d}</div><div class="d"><i>When did you last feel this?</i></div></div></div>`)
    .concat(STRAT.map(([t, d], i) => `<div class="cd calmc"><div class="bd">${i + 1}</div><div><div class="t" style="color:#0a7">${t}</div><div class="d">${d}</div></div></div>`));
  let out = ''; for (let i = 0; i < 24; i += 8) out += `<section class="page guide cardpage"><div class="cards">${all.slice(i, i + 8).join('')}</div>${pn()}</section>`;
  return out;
};

const checkin = () => `<section class="page guide"><h2>How am I feeling today?</h2><p>Circle the face that fits best. Then fill in the rest.</p><div class="faces">${['happy', 'excited', 'calm', 'tired', 'worried', 'sad', 'angry', 'scared'].map(k => `<div>${faceSvg(k, 100)}<br><b>${cap(k)}</b><br><span class="circ"></span></div>`).join('')}</div>
  <p class="fl">My feeling is: <span class="ul"></span></p><p class="fl">How big is it? &nbsp; ① &nbsp; ② &nbsp; ③ &nbsp; ④ &nbsp; ⑤</p><p class="fl">It is because: <span class="ul"></span></p><p class="fl"><span class="ul full"></span></p><p class="fl">Something that could help: <span class="ul"></span></p><p class="fl">Today I am thankful for: <span class="ul"></span></p>${pn()}</section>`;

const weekly = () => `<section class="page guide"><h2>My week of feelings</h2><p>Colour in or tick a face each day. Look for patterns together on Sunday.</p><table class="tb wk"><thead><tr><th></th>${['happy', 'excited', 'calm', 'tired', 'worried', 'sad', 'angry', 'scared'].map(k => `<th>${faceSvg(k, 44)}<div>${cap(k)}</div></th>`).join('')}</tr></thead><tbody>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<tr><th>${d}</th>${'<td></td>'.repeat(8)}</tr>`).join('')}</tbody></table><p class="fl">Best moment this week: <span class="ul"></span></p><p class="fl">A calm-down idea that worked: <span class="ul"></span></p>${pn()}</section>`;

const calm = () => `<section class="page guide"><h2>My calm-down menu</h2><p>Pick one idea. Tick it when you try it.</p><div class="menu">${STRAT.map(([t, d], i) => `<div class="mi"><span class="bd">${i + 1}</span><div><b>${t}</b><br><span class="d">${d}</span></div><span class="tk"></span></div>`).join('')}</div>${pn()}</section>
  <section class="page guide"><h2>5-4-3-2-1: use your senses</h2><p>When your mind is busy, look around and notice.</p>${[[5, 'things I can SEE'], [4, 'things I can TOUCH'], [3, 'things I can HEAR'], [2, 'things I can SMELL'], [1, 'thing I can TASTE']].map(([n, t]) => `<div class="sn"><span class="bn">${n}</span><div><b>${t}</b><div class="rl"></div><div class="rl"></div></div></div>`).join('')}${pn()}</section>`;

const actPage = a => { const ch = chrome(a.T.name); return `<section class="page act" style="--c:${a.T.color}">${ch.dec}<div class="top"><span class="tag">${a.T.skill}</span><span class="stars">${'★'.repeat(a.lvl)}<i>${'★'.repeat(3 - a.lvl)}</i></span></div>
  <h2><span class="num">${a.num}</span>${a.meta.title}</h2><p class="goal">${a.meta.goal}</p><p class="ins"><b>How to play:</b> ${a.meta.ins}${ch.tip}</p><div class="art">${ch.art(a.art)}</div><div class="ft"><span>Name: ______________</span><span>Date: _______</span><span>Done: ☆ ☆ ☆</span></div>${ch.qr}${pn()}</section>`; };

const key = () => {
  const A1 = acts.filter(a => a.ti === 0), A2 = acts.filter(a => a.ti === 1);
  return `<section class="page guide"><h2>Answer key: Face Match</h2><div class="kg">${A1.map(a => `<div class="kc"><b style="color:${a.T.color}">#${a.num} Face Match</b>${a.sol}<small>${a.ans}</small></div>`).join('')}</div>${pn()}</section>
  <section class="page guide"><h2>Talk about it: Feeling Detective</h2><p class="small">Many answers can fit. Ask "why?" and "how else could they feel?"</p><div class="kt">${A2.map(a => `<div class="kc"><b style="color:${a.T.color}">#${a.num}</b><p>${a.ans}</p></div>`).join('')}</div>${pn()}</section>`;
};

const tracker = () => `<section class="page guide"><h2>My ${TITLE} tracker</h2><p>Colour in each box when you finish an activity.</p><div class="trk">${PT.map((T, i) => `<div class="tr"><span class="tn" style="background:${T.color}">${T.name}</span>${Array.from({ length: 6 }, (_, n) => `<span class="ck">${101 + i * 6 + n}</span>`).join('')}</div>`).join('')}</div>${pn()}</section>`;
const cert = () => `<section class="page cert"><div class="cf"><div class="chip">${TITLE}</div><h1>Certificate of Feelings Superstar</h1><p>This certificate is proudly presented to</p><div class="ln"></div><p>for learning to name feelings, stay calm and be kind.</p><div class="sig"><span>Date: ______________</span><span>Signed: ______________</span></div><div class="big">★ ★ ★ ★ ★</div></div>${pn()}</section>`;

const extra = `.htmlart{width:100%}.art .htmlart svg{width:auto;height:auto}.det .sc{border:2px solid #e3e6ef;border-radius:14px;padding:10px 14px;margin:0 0 12px}.det p{margin:0 0 6px;font-size:12.5pt}
.opts{display:flex;gap:14px;justify-content:space-between}.op{text-align:center;font-size:11pt;font-weight:700;border:2px dashed #d5d8e4;border-radius:12px;padding:4px 8px;width:31%}
.cardpage{padding:.35in .4in}.cards{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,minmax(0,1fr));flex:1;min-height:0;margin-bottom:.25in}
.cd{border:2px dashed #aaa;display:flex;align-items:center;gap:14px;padding:10px 16px}.cd .t{font-size:17pt;font-weight:800;margin-bottom:3px}.cd .d{font-size:10.5pt;color:#555;line-height:1.35}.calmc{background:#f2fbf6}
.bd{background:#009E73;color:#fff;border-radius:50%;width:46px;height:46px;min-width:46px;display:grid;place-items:center;font-weight:800;font-size:16pt}
.faces{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;margin:12px 0}.circ{display:inline-block;width:26px;height:26px;border:3px solid #333;border-radius:50%;margin-top:4px}
.fl{font-size:13pt!important;margin:14px 0}.ul{display:inline-block;border-bottom:2px solid #444;width:3.6in;height:1em}.ul.full{width:100%}
.wk th,.wk td{text-align:center;padding:6px 4px;font-size:9pt}.wk td{height:.55in}.wk tbody th{background:#eef3fd;font-size:11pt}
.menu{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mi{display:flex;gap:12px;align-items:center;border:2px solid #dfe2ee;border-radius:14px;padding:14px;font-size:12pt}.mi .d{color:#666;font-size:10.5pt}.tk{margin-left:auto;width:26px;height:26px;min-width:26px;border:3px solid #333;border-radius:6px}
.sn{display:flex;gap:18px;align-items:center;margin:16px 0}.bn{background:${A};color:#fff;font-size:34pt;font-weight:800;border-radius:16px;width:80px;height:80px;display:grid;place-items:center}.sn b{font-size:14pt}.rl{border-bottom:2px solid #999;height:30px;width:5in}
.kt{display:grid;grid-template-columns:1fr;gap:10px}.kt .kc{font-size:11pt}.kt p{margin:4px 0}`;

function html(size, w, h) {
  pg = 0; const front = [cover(), guide(), cards(), checkin(), weekly(), calm()]; const ap = acts.map(actPage);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${TITLE}</title><style>${css(size, w, h)}${extra}</style></head><body>${front.join('')}${ap.join('')}${key()}${tracker()}${cert()}</body></html>`;
}

async function main() {
  const dir = path.join(OUT, 'store-images-plus'); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), slug = cfg.productTitle.replace(/\s+/g, '');
  for (const v of [{ calm: false, tag: '' }, { calm: true, tag: 'Calm-' }]) {
  setVariant({ calm: v.calm });
  for (const [tag, size, w, h] of [['US-Letter', 'letter', '8.5in', '11in'], ['A4', 'A4', '210mm', '297mm']]) {
    const p = await b.newPage(); await p.setContent(html(size, w, h), { waitUntil: 'load' });
    await p.pdf({ path: path.join(OUT, `${slug}-Plus-Feelings-${v.tag}${tag}.pdf`), preferCSSPageSize: true, printBackground: true });
    if (tag === 'US-Letter' && !v.calm) {
      await p.setViewportSize({ width: 816, height: 1056 });
      const shots = { 'cover': 0, 'cards-feelings': 3, 'cards-calm': 5, 'checkin': 6, 'weekly': 7, 'calm-menu': 8, 'face-match': 10, 'detective': 16, 'breathing-square': 22, 'breathing-star': 24, 'thermometer': 28, 'kindness-bingo': 35, 'gratitude-jar': 34, 'weather': 39 };
      for (const [n, i] of Object.entries(shots)) await p.locator('.page').nth(i).screenshot({ path: path.join(dir, n + '.png') });
      console.log('pages:', await p.locator('.page').count());
    }
    await p.close();
  }
  }
  await b.close(); console.log('done');
}
module.exports = { genFaceMatch, genDetective, genBreath, genThermo, genKind, EMO, face, faceSvg, PT };
if (require.main === module) main();
