/* Puzzle Maker, Level Finder and read-aloud. Page-init pattern so it also works in the single-file preview. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SITE = function () { return window.SITE || {}; };

  /* ---------- read aloud (delegated; works on every page) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-speak]'); if (!b) return;
    if (!('speechSynthesis' in window)) { b.textContent = 'Read aloud is not available here. A grown-up can read it.'; return; }
    if (b.dataset.on === '1') { speechSynthesis.cancel(); b.dataset.on = '0'; b.textContent = '🔊 Read aloud'; return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(b.dataset.speak); u.rate = .9; u.pitch = 1.1;
    u.onend = u.onerror = function () { b.dataset.on = '0'; b.textContent = '🔊 Read aloud'; };
    b.dataset.on = '1'; b.textContent = '⏹ Stop'; speechSynthesis.speak(u);
  });

  /* ---------- Puzzle Maker ---------- */
  function initMaker() {
    var root = $('#pm'); if (!root || root.dataset.ready) return; var E = window.PuzzleEngine; if (!E) return; root.dataset.ready = '1';
    var GROUPS = [['thinking', 'Thinking games'], ['feelings', 'Feelings & calm'], ['learning', 'Letters & numbers']];
    var qs = new URLSearchParams(window.__qs !== undefined ? window.__qs : location.search), initLevel = +qs.get('level') || 1, initGames = (qs.get('games') || 'maze,patterns,memory,colour-code,counting').split(',');
    var themes = E.THEMES;
    root.innerHTML =
      '<div class="pm-ui no-print"><div class="pm-grid">' +
      '<fieldset><legend>1. About your child</legend><label>First name (printed on each page)<input id="pmName" maxlength="24" autocomplete="off" placeholder="e.g. Mia"></label><p class="fine">Stays on your device. Nothing is uploaded.</p>' +
      '<div class="pm-themes" role="radiogroup" aria-label="Theme">' + Object.keys(themes).map(function (k, i) { var t = themes[k]; return '<label class="pm-th"><input type="radio" name="pmTheme" value="' + k + '"' + (i ? '' : ' checked') + '><span style="--m:' + t.main + ';--s:' + t.soft + '">' + E.mascotSvg(54, 'happy', k) + '<b>' + t.name + '</b></span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>2. Choose games</legend>' + GROUPS.map(function (g) { return '<div class="pm-grp"><b>' + g[1] + '</b><div>' + E.catalog.filter(function (c) { return c.group === g[0]; }).map(function (c) { return '<label class="pm-chk"><input type="checkbox" name="pmGame" value="' + c.slug + '"' + (initGames.indexOf(c.slug) > -1 ? ' checked' : '') + '> ' + esc(c.name) + '</label>'; }).join('') + '</div></div>'; }).join('') +
      '<p class="pm-quick"><button type="button" class="btn ghost sm" data-sel="thinking">Thinking games</button> <button type="button" class="btn ghost sm" data-sel="feelings">Feelings</button> <button type="button" class="btn ghost sm" data-sel="learning">Letters &amp; numbers</button> <button type="button" class="btn ghost sm" data-sel="none">Clear</button></p></fieldset>' +
      '<fieldset><legend>3. Level and size</legend><label>Level<select id="pmLevel"><option value="1">Level 1 · about ages 4+</option><option value="2">Level 2 · about ages 6+</option><option value="3">Level 3 · about ages 8+</option><option value="4">Level 4 · about ages 10+</option></select></label><label>Number of pages<input id="pmPages" type="number" min="1" max="24" value="6"></label><label>Paper<select id="pmPaper"><option value="letter">US Letter</option><option value="a4">A4</option></select></label></fieldset>' +
      '<fieldset><legend>4. Comfort options</legend>' +
      [['pmEasy', 'Easy-read text (wider spacing)'], ['pmLarge', 'Large print'], ['pmCalm', 'Calm mode (no mascot or decoration)'], ['pmInk', 'Ink-saver (light grays, prints in black and white)'], ['pmKey', 'Add an answer key', 1], ['pmCert', 'Add a certificate', 1]].map(function (o) { return '<label class="pm-chk"><input type="checkbox" id="' + o[0] + '"' + (o[2] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</fieldset></div>' +
      '<div class="cta"><button class="btn" id="pmMake" type="button">Make my pages</button><button class="btn ghost" id="pmShuffle" type="button">New puzzles</button><button class="btn ghost" id="pmPrint" type="button">Print or save as PDF</button></div><p class="msg" id="pmMsg" role="status" hidden></p></div><div id="pmOut" class="pm-out"></div><style id="pmPage"></style>';
    $('#pmLevel').value = Math.min(4, Math.max(1, initLevel));
    var seed = Math.floor(Math.random() * 1e6) + 1;
    var val = function (id) { return $('#' + id); };
    function msg(t) { var m = $('#pmMsg'); m.textContent = t; m.hidden = !t; }
    $$('[data-sel]', root).forEach(function (b) { b.addEventListener('click', function () { var g = b.dataset.sel; $$('input[name=pmGame]', root).forEach(function (c) { var cat = E.catalog.filter(function (x) { return x.slug === c.value; })[0]; c.checked = g !== 'none' && cat.group === g; }); }); });
    function sheet(p, i, o) {
      var t = E.THEMES[o.theme], art = o.ink ? E.gray(p.art) : p.art, stars = '★'.repeat(p.level) + '<i>' + '★'.repeat(p.maxLevel - p.level) + '</i>';
      var zip = p.tip ? '<span class="pm-zip">' + (o.calm ? '' : E.mascotSvg(60, 'happy', o.theme)) + '<i>' + (o.calm ? 'Tip' : 'Zip says') + ': ' + esc(p.tip) + '</i></span>' : '';
      return '<section class="pm-sheet ' + o.cls + '" style="--m:' + t.main + ';--s:' + (o.calm ? '#f2f2f2' : t.soft) + ';--a:' + t.accent + '">' + (o.calm ? '' : '<svg class="pm-dec" viewBox="0 0 260 110" xmlns="http://www.w3.org/2000/svg">' + E.decor(o.theme, 260, 110, 7) + '</svg>') +
        '<div class="pm-top"><span class="pm-tag">' + esc(p.skill) + '</span><span class="pm-st">' + stars + '</span></div><h2>' + esc(p.title) + '</h2><p class="pm-goal">' + esc(p.goal) + '</p><p class="pm-ins"><b>How to play:</b> ' + esc(p.ins) + zip + '</p>' +
        '<div class="pm-art">' + art + '</div><div class="pm-ft"><span>Name: ' + (o.name ? '<b>' + esc(o.name) + '</b>' : '______________') + '</span><span>Date: ___________</span><span>Done: ☆ ☆ ☆</span></div><div class="pm-pn">' + esc(SITE().brand || 'YourBrand') + ' · Puzzle Maker · page ' + (i + 1) + '</div></section>';
    }
    function render() {
      var games = $$('input[name=pmGame]:checked', root).map(function (c) { return c.value; });
      if (!games.length) { msg('Pick at least one game in step 2.'); $('#pmOut').innerHTML = ''; return; } msg('');
      var o = { theme: ($('input[name=pmTheme]:checked', root) || {}).value || 'space', name: val('pmName').value.trim(), calm: val('pmCalm').checked, ink: val('pmInk').checked };
      o.cls = (val('pmEasy').checked ? 'easy ' : '') + (val('pmLarge').checked ? 'large ' : '') + (o.calm ? 'calm ' : '') + ($('#pmPaper').value === 'a4' ? 'a4' : '');
      var n = Math.max(1, Math.min(24, +val('pmPages').value || 6)), lvl = +val('pmLevel').value, pages = [], keys = [];
      for (var i = 0; i < n; i++) { var slug = games[i % games.length]; var p = E.make(slug, lvl, seed + i * 101 + slug.length * 7); pages.push(p); if (p.sol) keys.push(p); }
      var html = pages.map(function (p, i) { return sheet(p, i, o); });
      if (val('pmKey').checked && keys.length) for (var k = 0; k < keys.length; k += 6) html.push('<section class="pm-sheet ' + o.cls + '" style="--m:' + E.THEMES[o.theme].main + ';--s:#f4f6fb"><h2>Answer key</h2><div class="pm-kg">' + keys.slice(k, k + 6).map(function (p) { return '<div class="pm-kc"><b>' + esc(p.title) + '</b>' + (o.ink ? E.gray(p.sol) : p.sol) + '<small>' + esc(p.ans) + '</small></div>'; }).join('') + '</div></section>');
      if (val('pmCert').checked) html.push('<section class="pm-sheet pm-cert ' + o.cls + '" style="--m:' + E.THEMES[o.theme].main + '"><div class="pm-cf">' + (o.calm ? '' : E.mascotSvg(140, 'cheer', o.theme)) + '<div class="pm-title">Certificate of Awesome Focus</div><p>This certificate is proudly presented to</p><div class="pm-nm">' + (o.name ? esc(o.name) : '&nbsp;') + '</div><p>for completing ' + n + ' puzzle' + (n > 1 ? 's' : '') + ' with patience and determination.</p><p class="pm-sig">Date: ______________ &nbsp;&nbsp; Signed: ______________</p><div class="pm-big">★ ★ ★ ★ ★</div></div></section>');
      $('#pmOut').innerHTML = html.map(function (h) { return '<div class="pm-fit"><div class="pm-scale">' + h + '</div></div>'; }).join('');
      fit(); msg(n + ' page' + (n > 1 ? 's' : '') + ' ready' + (val('pmKey').checked ? ' plus an answer key' : '') + '. Scroll down to preview, then press "Print or save as PDF".');
    }
    function fit() {
      var out = $('#pmOut'); if (!out) return; var a4 = $('#pmPaper').value === 'a4', W = a4 ? 794 : 816, H = a4 ? 1123 : 1056, sc = Math.min(1, (out.clientWidth || W) / W);
      $$('.pm-fit', out).forEach(function (f) { f.style.height = Math.round(H * sc) + 'px'; f.style.width = Math.round(W * sc) + 'px'; $('.pm-scale', f).style.transform = 'scale(' + sc + ')'; });
    }
    $('#pmMake').addEventListener('click', render);
    $('#pmShuffle').addEventListener('click', function () { seed = Math.floor(Math.random() * 1e6) + 1; render(); });
    $('#pmPrint').addEventListener('click', function () { if (!$('#pmOut').children.length) render(); if (!$('#pmOut').children.length) return; $('#pmPage').textContent = '@page{size:' + ($('#pmPaper').value === 'a4' ? 'A4' : 'letter') + ';margin:0}'; window.print(); });
    window.addEventListener('resize', fit);
    render();
  }

  /* ---------- Level Finder ---------- */
  function initFinder() {
    var root = $('#lf'); if (!root || root.dataset.ready) return; root.dataset.ready = '1';
    var Q = ['Counts 10 objects accurately by touching each one.', 'Follows a simple three-step instruction ("get your shoes, put them by the door, sit down").', 'Stays with a quiet pencil activity for about five minutes.', 'Traces a dotted line or draws a simple shape with a pencil.', 'Writes numbers 1 to 10 and knows most letters.', 'Reads short words and simple sentences.', 'Adds and subtracts small numbers (like 6 + 3, or 9 − 4).', 'Enjoys longer puzzles on their own (for example a 4×4 sudoku or a bigger word search).'];
    root.innerHTML = '<form class="lf-form no-print" id="lfForm">' + Q.map(function (q, i) { return '<fieldset><legend>' + (i + 1) + '. ' + esc(q) + '</legend>' + [['2', 'Yes, easily'], ['1', 'With some help'], ['0', 'Not yet']].map(function (o, k) { return '<label class="pm-chk"><input type="radio" name="q' + i + '" value="' + o[0] + '"' + (k === 2 ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</fieldset>'; }).join('') + '<button class="btn" type="submit">Find our level</button></form><div id="lfOut" class="lf-out" role="status"></div>';
    var LV = [{ n: 1, ages: '4+', say: 'Start gently with Level 1', pack: 'Complete Vol 1 (or the first levels of every Starter skill)', sk: 'tracing, counting to 10, simple mazes and first letters' }, { n: 2, ages: '6+', say: 'Level 2 looks like a great fit', pack: 'Starter pack, plus Complete Vol 2', sk: 'patterns, adding and subtracting, bigger grids and short words' }, { n: 3, ages: '8+', say: 'Level 3 should be just right', pack: 'Complete Vol 3', sk: 'times tables, 6×6 sudoku and longer word searches' }, { n: 4, ages: '10+', say: 'Your child is ready for Level 4', pack: 'Complete Vol 4', sk: '9×9 sudoku, multi-digit maths and tricky number sequences' }];
    var SK = [['maze', 'Mazes'], ['patterns', 'Patterns'], ['memory', 'Memory grids'], ['colour-code', 'Colour code'], ['counting', 'Counting'], ['odd-one-out', 'Odd one out'], ['dots', 'Connect the dots'], ['spot-difference', 'Spot the difference']];
    $('#lfForm').addEventListener('submit', function (e) {
      e.preventDefault(); var fd = new FormData(e.target), s = 0; for (var i = 0; i < Q.length; i++) s += +fd.get('q' + i);
      var L = s <= 4 ? LV[0] : s <= 9 ? LV[1] : s <= 13 ? LV[2] : LV[3];
      var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], plan = '<table><thead><tr><th>Week</th>' + days.map(function (d) { return '<th>' + d + '</th>'; }).join('') + '</tr></thead><tbody>' + [0, 1].map(function (w) { return '<tr><th>' + (w + 1) + '</th>' + days.map(function (d, k) { var a = SK[(w * 10 + k * 2) % SK.length][1], b = SK[(w * 10 + k * 2 + 1) % SK.length][1]; return '<td>' + a + ' + ' + b + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      var games = SK.map(function (x) { return x[0]; }).join(',');
      $('#lfOut').innerHTML = '<div class="band"><h2>' + L.say + '</h2><p>Score ' + s + ' of 16. This is a friendly guide, not an assessment. Move up or down whenever it suits your child.</p><p><b>Good starting point:</b> ' + L.pack + '. Skills at this level include ' + L.sk + '.</p><p class="cta" style="justify-content:center"><a class="btn" href="puzzle-maker.html?level=' + L.n + '&games=' + games + '">Make level ' + L.n + ' pages now</a><a class="btn ghost" href="shop.html">See the packs</a></p></div><h3 style="margin-top:28px">Your first two weeks (about 10 minutes a day)</h3><div class="cmp">' + plan + '</div><p class="fine">Mix and match. Stop while it is still fun.</p>';
      $('#lfOut').scrollIntoView({ behavior: 'smooth' });
    });
  }
  window.PAGE_INITS = window.PAGE_INITS || []; window.PAGE_INITS.push(initMaker, initFinder);
  var run = function () { window.PAGE_INITS.forEach(function (f) { f(); }); };
  if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run);
})();
