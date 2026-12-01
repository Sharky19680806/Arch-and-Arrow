'use strict';
// Builds the static website into ./website from website-src/ (config, css, js) and landing/img.
// Run: node build-site.js
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'website-src'), OUT = path.join(__dirname, 'website');
const cfg = JSON.parse(fs.readFileSync(path.join(SRC, 'site.config.json'), 'utf8'));
const brand = cfg.brandName, prod = cfg.productName, P = cfg.prices, S = cfg.separate;
const money = n => cfg.currency + n.toFixed(2);
const worth = { starter: S.starter, plus: S.starter + S.plusAddon, complete: S.starter + S.plusAddon + S.completeAddon };
const saveTxt = t => { const d = worth[t] - P[t]; return d > .5 ? `Save ${money(d)} vs buying the packs separately` : 'The best place to start'; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const year = new Date().getFullYear(), today = new Date().toISOString().slice(0, 10);
const brandArt = require('./brand-art.js'), { HINTS } = require('./hints-data.js');
let BONUS = {}; try { BONUS = JSON.parse(fs.readFileSync(path.join(__dirname, 'dist', 'bonus-meta.json'), 'utf8')); } catch (e) { /* defaults */ }
const bonusPages = (BONUS['Rewards-Kit'] || 22) + (BONUS['Game-Box'] || 15), LIFE = cfg.lifetimeUpdates !== false;

/* ---------- content ---------- */
const GALLERY = {
  starter: [['maze', 'Maze Mission', 'Planning ahead'], ['pattern', 'Pattern Parade', 'Spotting rules'], ['odd', 'Odd One Out', 'Visual attention'], ['memory', 'Memory Grid', 'Working memory'], ['code', 'Colour Code', 'Following instructions'], ['count', 'Count Quest', 'Counting and focus'], ['match', 'Match-Up', 'Matching and logic'], ['spot', 'Spot the Difference', 'Observation'], ['dots', 'Connect the Dots', 'Number order'], ['symbol', 'Symbol Hunt', 'Sustained attention']],
  plus: [['plus-cards', '24 cut-out cards', '16 feelings, 8 calm-down ideas'], ['plus-checkin', 'Daily check-in', 'Name it, size it, plan what helps'], ['plus-detective', 'Feeling Detective', 'Understanding how others feel'], ['plus-breathing', 'Calm Breathing', 'Six trace-along breathing paths'], ['plus-thermo', 'Feelings Thermometer', 'Feelings come in sizes'], ['plus-cover', 'Plus cover', 'Mood tracker, calm menu, kindness pages']],
  complete: [['c-pencil', 'Pencil Control', 'Tracing for ages 4+'], ['c-count', 'Count & Write', 'Numbers 1–40'], ['c-letter', 'Letter Hunt', 'Letters and sounds'], ['c-math', 'Math Workout', 'Add, subtract, multiply, divide'], ['c-word', 'Word Search', 'Spelling and scanning'], ['c-sudoku', 'Sudoku Kids', '4×4 up to 9×9 logic']],
};
const PACKS = {
  starter: { name: 'Starter', ages: 'about 5–8', agesShort: '5–8', acts: 100, pages: 123, cover: 'cover.webp', tag: 'A great first pack. Ages about 5–8.', inc: null,
    bullets: ['<b>100 activities</b>: 10 skills × 10 levels', 'Parent guide and 10-week plan', 'Progress tracker and certificate', 'Full answer key', '123 printable pages', `<b>Free bonus kits</b>: rewards + games (${bonusPages} pages)`],
    intro: 'Ten thinking skills, ten levels each. Mazes, patterns, memory grids, counting, matching and more, with a 10-week plan so you always know what to print next.',
    contents: ['100 printable activities across 10 skills (mazes, patterns, odd-one-out, memory, colour code, counting, matching, spot-the-difference, connect-the-dots, symbol hunt)', 'Each skill has 10 levels that get gradually harder (★ to ★★★)', 'Parent guide, 10-week plan, progress tracker and certificate', 'A 17-page answer key', 'US Letter and A4 PDFs (123 pages each)', 'Calm & ink-saver edition: plain, light-gray, easy-read PDFs', 'Bonus: Quest Rewards Kit (quest map, 70 stickers, 10 skill badges, 10 boss levels, habit trackers)', 'Bonus: Game Box (memory match, bingo, board game, dominoes, feelings charades, dry-erase pages)', 'QR code on every page linking to hints with read-aloud'] },
  plus: { name: 'Plus', ages: 'about 5–8', agesShort: '5–8', acts: 130, pages: 167, cover: 'plus-cover.webp', tag: 'Thinking games plus a feelings & calm toolkit.', inc: 'Everything in Starter, and:',
    bullets: ['<b>24 cut-out cards</b>: feelings and calm-down ideas', 'Daily check-in and weekly mood tracker', 'Calm-down menu and 5-4-3-2-1 page', '<b>30 more activities</b>: breathing, kindness, detective', '167 printable pages', `<b>Free bonus kits</b>: rewards + games (${bonusPages} pages)`],
    intro: 'Everything in Starter plus a friendly toolkit for naming feelings, noticing how big they are and practising ways to feel calmer.',
    contents: ['Everything in the Starter pack (100 activities)', '24 cut-out cards: 16 feelings with drawn faces and 8 calm-down ideas', 'Daily feelings check-in and weekly mood tracker', 'Calm-down menu and a 5-4-3-2-1 senses page', '30 more activities: Face Match, Feeling Detective, Calm Breathing, Feelings Thermometer, Kindness & Me', 'Answer and discussion key, tracker and certificate', 'US Letter and A4 PDFs', 'Calm & ink-saver edition of Starter and Plus', 'Bonus: Quest Rewards Kit (quest map, 70 stickers, 10 skill badges, 10 boss levels, habit trackers)', 'Bonus: Game Box (memory match, bingo, board game, dominoes, feelings charades, dry-erase pages)', 'QR code on every page linking to hints with read-aloud'] },
  complete: { name: 'Complete', ages: 'about 4–14', agesShort: '4–14', acts: 610, pages: 735, cover: 'c-cover.webp', tag: 'The whole system. Ages about 4–14.', inc: 'Everything in Plus, and:',
    bullets: ['<b>480 more activities</b> in 4 level volumes', 'Letters, numbers, maths, word search, sudoku', 'Harder levels up to ages 10+', 'Answer keys in every volume', '<b>610 activities</b>, 735 printable pages', `<b>Free bonus kits</b>: rewards + games (${bonusPages} pages)`],
    intro: 'The full learning system: everything in Plus and four level volumes that take your child from tracing and counting to sudoku and multi-digit maths.',
    contents: ['Everything in Plus (130 activities)', 'Four volumes, each with 120 activities (Level 1 ages 4+, Level 2 ages 6+, Level 3 ages 8+, Level 4 ages 10+)', 'New types: Pencil Control, Count & Write, Letter Hunt, Number Sequences, Math Workout, Word Search, Sudoku Kids', 'Harder editions of mazes, spot-the-difference, connect-the-dots, memory and colour-code games', 'Answer key in every volume, certificates for each', 'US Letter and A4 PDFs, 610 activities, 735 pages in total', 'Calm mode, easy-read and large print for any page via the free Puzzle Maker', 'Bonus: Quest Rewards Kit (quest map, 70 stickers, 10 skill badges, 10 boss levels, habit trackers)', 'Bonus: Game Box (memory match, bingo, board game, dominoes, feelings charades, dry-erase pages)', 'QR code on every page linking to hints with read-aloud'] },
};
const FAQS = [
  ['How do I receive the packs?', 'Right after checkout you get a download link on screen and by email. Everything is PDF, so it opens on any phone, tablet or computer.'],
  ['What ages is it for?', 'Starter and Plus suit roughly ages 5–8. Complete adds easier pages from about age 4 and harder ones up to about 14, in four level volumes.'],
  ['Do we need a printer?', 'Yes, for the pen-and-paper games. A standard home printer is enough and black-and-white works fine. Many pages can also be done on a tablet with a stylus.'],
  ['Do I need any teaching experience?', 'No. Every page has short instructions and the answer keys are at the back of each file.'],
  ['How long should each session be?', 'About ten minutes, two short games, is plenty. Stop while it is still fun.'],
  ['Will it help my child with ADHD or learning differences?', `These are everyday practice games, not a treatment, and we cannot promise results for any condition. Many families with all kinds of learners enjoy them. If you have concerns about your child's learning or wellbeing, please speak to your doctor or school.`],
  ['Can I use it with more than one child?', `Yes, within your own household. Classroom use is licensed for one teacher's classroom. Please do not share or resell the files.`],
  ['Is it screen-free?', 'All of it is designed for paper and pencil. No internet or app is needed after you download.'],
  ['Which pack should I choose?', 'Starter if you want to try the games. Plus if you also want help talking about feelings and calming down. Complete if you want one purchase to last from the early years through to about age 14.'],
  ['Can I upgrade later?', `Please email us with your order number and we will happily sort out an upgrade price.`],
  ['What if it is not right for us?', `Email us within ${cfg.guaranteeDays} days for a full refund. See our <a href="refund.html">refund policy</a>.`],
  ['Is anything shipped to me?', 'No. These are digital downloads only, so there is nothing to wait for and no shipping cost.'],
  ['What are the bonus kits?', 'Every pack includes a Quest Rewards Kit (quest map, stickers, badges, boss levels and habit trackers) and a Game Box of cut-and-play family games. See the <a href="bonuses.html">bonus kits</a>.'],
  ['Are there options for sensitive or easily overwhelmed children?', 'Yes. Starter and Plus include a Calm & ink-saver edition with no decoration, light grays and wider text spacing. The free <a href="puzzle-maker.html">Puzzle Maker</a> adds calm mode, easy-read spacing and large print for any game. We are not specialists and make no medical claims. See <a href="accessibility.html">accessibility</a>.'],
  ['What are the QR codes on the pages?', 'Each page has a small QR code that opens a hints page with step-by-step help and a read-aloud button for pre-readers. See the <a href="hints/index.html">hints library</a>.'],
  ['Do I get updates?', 'Yes. If we improve or add to your pack, you will get the update free.'],
];

const ARTICLES = [
  { slug: 'ten-minute-focus-routine', title: 'A 10-minute focus routine for kids that fits real life', desc: 'A simple, realistic 10-minute routine of short games, with tips for when it gets tricky.', read: '4 min', pack: 'starter',
    body: `<p>Focus is a skill children grow through lots of small, successful practice. The secret is making that practice short enough to survive a busy day. Here is a routine that takes ten minutes and needs nothing but a printed page and a pencil.</p>
<h2>Keep it tiny</h2><p>Two short games are plenty. Children tend to enjoy things they can finish, so a five-minute puzzle that ends with a win beats a long worksheet that ends in tears.</p>
<h2>Attach it to something that already happens</h2><p>Habits stick when they are tied to an existing moment: after breakfast, with an afternoon snack, or just before the bedtime routine. Same time, same place, most days.</p>
<h2>A simple ten-minute session</h2><ol><li><b>1 minute · Set up.</b> Pencil, a flat surface and one printed page.</li><li><b>5 minutes · Play.</b> Read the instructions together the first few times, then let your child lead.</li><li><b>3 minutes · Check.</b> Look at the answer key together and talk about what worked.</li><li><b>1 minute · Celebrate.</b> Colour in a star on a tracker. Praise effort and strategies, such as "I like how you went row by row".</li></ol>
<h2>Rotate the skills</h2><p>Mixing mazes, patterns, memory and counting keeps things fresh and means every session feels new. A weekly plan takes the decision out of it: our Starter pack includes a 10-week schedule that rotates all ten skills.</p>
<h2>When it gets tricky</h2><ul><li>Go back one level, or do the page together.</li><li>Switch to a different skill, then come back later.</li><li>If frustration is rising, stop. A calm pause is better than pushing through.</li></ul>
<h2>Stop on a high</h2><p>Finish while your child is still enjoying it. They will be more willing to come back tomorrow.</p>
<div class="note">These games are everyday practice for fun, not a medical or therapeutic programme. If you are concerned about your child's attention or learning, please speak to your doctor or school.</div>` },
  { slug: 'talking-about-feelings', title: 'Talking about feelings with young children: 5 simple habits', desc: 'Five gentle habits for helping children name feelings, notice how big they are and calm down.', read: '4 min', pack: 'plus',
    body: `<p>Young children feel big things before they have the words for them. Helping them name feelings is one of the kindest and most practical things a grown-up can do. These five habits are simple enough to start today.</p>
<h2>1. Name it</h2><p>"You look disappointed." Putting a word to a feeling helps it feel smaller and more manageable. Keep it short and warm, and guess gently: "Are you feeling frustrated?"</p>
<h2>2. Welcome every feeling</h2><p>No feeling is bad, even though some behaviours need guiding. "It is okay to feel angry. It is not okay to hit. Let us find another way to show it."</p>
<h2>3. Practise when calm</h2><p>Breathing, counting and calm-corner ideas are much easier to learn on a good day than in the middle of a meltdown. Try a few minutes of trace-along breathing after a story or before bed.</p>
<h2>4. Model it</h2><p>Children copy what they see. "I am feeling frustrated, so I am taking three deep breaths." Saying it out loud shows them the whole process.</p>
<h2>5. Keep it short and playful</h2><p>Five minutes is plenty. Use faces, cards and drawing rather than long talks, and follow your child's lead.</p>
<h2>Helpful tools</h2><ul><li><b>Feelings faces and cards</b> to point at when words are hard to find.</li><li><b>A feelings thermometer</b> to show that feelings come in sizes, from a little to huge.</li><li><b>A calm corner</b> with a cushion, a book and a cuddly toy.</li></ul>
<div class="note">This guide supports everyday conversations about feelings. It is not therapy or medical advice. If you are worried about your child's wellbeing, please speak to your doctor or school counsellor.</div>` },
  { slug: 'choosing-the-right-level', title: 'Choosing the right level: ages, confidence and when to move up', desc: 'How to pick a starting point for printable games and when to try something harder.', read: '3 min', pack: 'complete',
    body: `<p>Ages are only a guide. Children of the same age can be at very different places, and that is completely normal. Here is how to choose a comfortable starting point and know when to move on.</p>
<h2>Start where they feel confident</h2><p>The best first page is one your child can mostly complete with a little help. Early wins build the enthusiasm that carries them through harder puzzles later.</p>
<h2>A rough guide by age</h2><ul><li><b>About 4+ (Level 1):</b> tracing, counting to 10, simple mazes and first letters.</li><li><b>About 6+ (Level 2):</b> patterns, adding and subtracting, bigger grids and short words.</li><li><b>About 8+ (Level 3):</b> times tables, 6×6 sudoku and longer word searches.</li><li><b>About 10+ (Level 4):</b> 9×9 sudoku, multi-digit maths, big mazes and tricky number sequences.</li></ul>
<h2>Signs a page is too easy</h2><ul><li>Finished in a minute or two without thinking.</li><li>Your child asks for something harder.</li><li>They look bored rather than pleased.</li></ul>
<h2>Signs it is too hard</h2><ul><li>They give up quickly or need help on every step.</li><li>Frustration rises or they avoid the activity.</li></ul>
<h2>The sweet spot</h2><p>Aim for pages that feel a little tricky but doable: your child finishes most of it, perhaps with a hint. When several pages in a row feel easy, try the next level up. When things feel hard, go back a step. You can move between levels as often as you like.</p>
<div class="note">Every child learns at their own pace. If you have questions about your child's development, your doctor or school is the best place to ask.</div>` },
];

/* ---------- layout ---------- */
const NAV = [['Home', 'index.html'], ['Shop', 'shop.html'], ['Free tools', 'tools.html'], ['Parent guides', 'guides/index.html'], ['About', 'about.html'], ['Contact', 'contact.html']];
const pages = []; // for sitemap
function layout({ file, title, desc, body, ld, noindex, buybar, hero, scripts }) {
  const depth = file.split('/').length - 1, b = '../'.repeat(depth);
  const nav = NAV.map(([n, h]) => `<li><a href="${b}${h}"${h === file || (h === 'guides/index.html' && file.startsWith('guides/')) || (h === 'shop.html' && file.startsWith('products/')) || (h === 'tools.html' && (['puzzle-maker.html', 'level-finder.html', 'free-sample.html', 'accessibility.html'].includes(file) || file.startsWith('hints/'))) ? ' aria-current="page"' : ''}>${n}</a></li>`).join('');
  const sale = cfg.sale && new Date(cfg.sale.ends) > new Date() ? `<div class="bar">${esc(cfg.sale.label)}. Ends ${new Date(cfg.sale.ends).toLocaleDateString('en', { month: 'long', day: 'numeric' })}.</div>` : '';
  const url = `${cfg.domain}/${file === 'index.html' ? '' : file}`;
  if (!noindex) pages.push(file);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | ${esc(brand)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${cfg.domain}/img/cover.webp"><meta name="theme-color" content="#4a6bc6">
<link rel="icon" href="${b}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${b}css/styles.css">${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}</head>
<body><a class="skip" href="#main">Skip to content</a>${sale}
<header class="site"><div class="wrap"><a class="logo" href="${b}index.html">${esc(brand)}</a><button class="navbtn" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main"><ul>${nav}<li><a class="btn sm" href="${b}shop.html">Get a pack</a></li></ul></nav></div></header>
<main id="main">${body}</main>
<footer class="site"><div class="wrap"><div class="cols">
<div><h3>${esc(brand)}</h3><p>Printable focus and thinking games for children aged about 4–14. Instant PDF downloads with answer keys.</p></div>
<div><h3>Shop</h3><ul><li><a href="${b}products/starter.html">Starter pack</a></li><li><a href="${b}products/plus.html">Plus pack</a></li><li><a href="${b}products/complete.html">Complete pack</a></li><li><a href="${b}bonuses.html">Bonus kits</a></li><li><a href="${b}free-sample.html">Free sample</a></li></ul></div>
<div><h3>Learn</h3><ul><li><a href="${b}guides/index.html">Parent guides</a></li><li><a href="${b}tools.html">Free tools</a></li><li><a href="${b}accessibility.html">Accessibility</a></li><li><a href="${b}faq.html">FAQ</a></li><li><a href="${b}about.html">About us</a></li><li><a href="${b}contact.html">Contact</a></li></ul></div>
<div><h3>Policies</h3><ul><li><a href="${b}refund.html">Refund policy</a></li><li><a href="${b}privacy.html">Privacy policy</a></li><li><a href="${b}terms.html">Terms of use</a></li></ul></div></div>
<p class="base">© ${year} ${esc(brand)}. Educational activity packs for fun practice. Not a medical or therapeutic product. Digital downloads only.</p></div></footer>
${buybar || ''}<div class="toast" id="toast" role="status"></div>
<script src="${b}js/config.js"></script><script src="${b}js/site.js"></script>${(scripts || []).map(x => `<script src="${b}js/${x}"></script>`).join('')}</body></html>`;
}
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

/* ---------- components ---------- */
const packCard = (k, b, hl) => { const p = PACKS[k]; return `<article class="pack${hl ? ' hl' : ''}">${k === 'plus' ? '<span class="flag">Feelings &amp; calm</span>' : k === 'complete' ? '<span class="flag">Best value</span>' : ''}
<img class="thumb" src="${b}img/${p.cover}" alt="${p.name} pack cover" loading="lazy" width="560" height="725"><h3>${p.name}</h3><p class="for">${p.tag}</p>
<div class="price">${money(P[k])} <small>one-time</small></div><div class="save">${saveTxt(k)}</div>
<ul>${p.inc ? `<li class="inc">${p.inc}</li>` : ''}${p.bullets.map(x => `<li>${x}</li>`).join('')}</ul>
<div class="btns"><a class="btn${hl ? '' : ' ghost'}" href="#" data-buy="${k}">Get ${p.name}</a><a class="btn ghost sm" href="${b}products/${k}.html">See what's inside</a></div></article>`; };
const faqList = (items, b = '') => `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a.replace(/href="(?!https?:|mailto:|#)/g, 'href="' + b)}</p></details>`).join('')}</div>`;
const comparison = () => `<div class="cmp"><table><caption class="fine" style="caption-side:top;padding:12px">What's in each pack</caption><thead><tr><th></th><th>Starter</th><th>Plus</th><th>Complete</th></tr></thead><tbody>
<tr><td>Activities</td><td>100</td><td>130</td><td>610</td></tr><tr><td>Printable pages</td><td>123</td><td>167</td><td>735</td></tr><tr><td>Ages (approx.)</td><td>5–8</td><td>5–8</td><td>4–14</td></tr>
<tr><td>10 core thinking skills</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>Parent guide, plan, tracker, certificate</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>Answer keys</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr>
<tr><td>Feelings cards, mood tracker, calm tools</td><td class="n">–</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>Letters, maths, word search, sudoku</td><td class="n">–</td><td class="n">–</td><td class="y">✓</td></tr><tr><td>Four level volumes (ages 4+ to 10+)</td><td class="n">–</td><td class="n">–</td><td class="y">✓</td></tr><tr><td>US Letter and A4 PDFs</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>Quest Rewards Kit + Game Box (bonus)</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>QR hints with read-aloud on every page</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr><tr><td>Calm &amp; ink-saver PDF edition</td><td class="y">✓</td><td class="y">✓</td><td class="n">Puzzle Maker</td></tr>${LIFE ? '<tr><td>Free updates for life</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr>' : ''}</tbody></table></div>`;
const productLd = (k) => ({ '@context': 'https://schema.org', '@type': 'Product', name: `${prod} ${PACKS[k].name} pack`, description: PACKS[k].intro, image: `${cfg.domain}/img/${PACKS[k].cover}`, brand: { '@type': 'Brand', name: brand }, offers: { '@type': 'Offer', price: P[k].toFixed(2), priceCurrency: cfg.currency === '$' ? 'USD' : 'USD', availability: 'https://schema.org/InStock', url: `${cfg.domain}/products/${k}.html` } });

/* ---------- pages ---------- */
// HOME
write('index.html', layout({
  file: 'index.html', title: `${prod}: Printable Focus & Thinking Games for Kids`, desc: 'Up to 610 printable mazes, patterns, memory grids, number puzzles and word searches for ages 4–14. Instant PDF download with answer keys.',
  ld: { '@context': 'https://schema.org', '@type': 'Organization', name: brand, url: cfg.domain, email: cfg.email },
  body: `<div class="hero" data-hero><div class="wrap"><div><span class="eyebrow">Printable games · Ages 4–14 · Instant download</span><h1>Ten minutes of play. Hundreds of games your child will ask for.</h1>
<p class="lead">Mazes, patterns, memory grids, number puzzles and word searches, designed to practise focus and thinking at the kitchen table. Print what you need, with answer keys built in.</p>
<div class="cta"><a class="btn" href="shop.html">Choose your pack</a><a class="btn ghost" href="free-sample.html">Try 5 free pages</a></div>
<ul class="ticks"><li>Print at home. No prep, no screens</li><li>Answer keys for the parent</li><li>US Letter and A4 PDFs in every order</li></ul></div>
<div class="collage" aria-hidden="true"><img class="c1" src="img/maze.webp" width="560" height="725" alt=""><img class="c2" src="img/code.webp" width="560" height="725" alt=""><img class="c3" src="img/cover.webp" width="700" height="906" alt=""></div></div></div>
<div class="strip"><div class="wrap"><ul><li>Instant PDF download</li><li>Answer keys included</li><li>${cfg.guaranteeDays}-day money-back guarantee</li><li>Nothing shipped, nothing to wait for</li></ul></div></div>
<section class="alt"><div class="wrap center"><h2>Not just worksheets</h2><p class="lead">A quest, a mascot, real rewards and free tools that make practice feel like play.</p>
<div class="zipbox" style="margin-top:20px">${Object.keys(brandArt.THEMES).map(k => `<div style="text-align:center">${brandArt.mascotSvg(110, 'cheer', k)}<div class="fine">${brandArt.THEMES[k].name}</div></div>`).join('')}</div>
<div class="feat" style="text-align:left"><div><h3>Meet Zip &amp; the quest</h3><p>A friendly explorer cheers your child on through four quest worlds: space, ocean, dinosaurs and jungle.</p></div><div><h3>Rewards that motivate</h3><p>Quest map, stickers, skill badges and boss levels turn practice into progress your child can see.</p></div><div><h3>Games, not just worksheets</h3><p>A Game Box of cut-and-play family games: memory match, bingo, board game, dominoes and charades.</p></div><div><h3>Hints with read-aloud</h3><p>Every page has a QR code to step-by-step hints that can be read aloud for pre-readers.</p></div><div><h3>Calm &amp; easy-read options</h3><p>Colour-blind-safe palette, plus calm, ink-saver, easy-read and large-print versions.</p></div><div><h3>Unlimited fresh pages</h3><p>The free <a href="puzzle-maker.html">Puzzle Maker</a> makes new puzzles with your child's name on them, any time.</p></div></div>
<p class="cta" style="justify-content:center"><a class="btn ghost" href="level-finder.html">Find your child's level</a><a class="btn ghost" href="puzzle-maker.html">Try the Puzzle Maker</a></p></div></section>
<section><div class="wrap center"><h2>As easy as 1-2-3</h2><p class="lead">No app, no login, no waiting for a parcel.</p><div class="steps" style="text-align:left"><div class="step"><h3>Download</h3><p>Your PDFs arrive instantly after checkout, in US Letter and A4.</p></div><div class="step"><h3>Print a page</h3><p>Pick any activity. Print one page or ten. Black-and-white works fine, colour is a bonus.</p></div><div class="step"><h3>Play for ten minutes</h3><p>Two short games make a session. Check the answer key together and tick the tracker.</p></div></div></div></section>
<section class="alt"><div class="wrap center"><h2>Real pages, ten thinking skills</h2><p class="lead">Each skill is practised across levels that get gradually harder. These are real pages from the packs, not mock-ups.</p><div class="grid" style="text-align:left">${GALLERY.starter.map(([i, t, c]) => `<div class="card"><img loading="lazy" src="img/${i}.webp" width="560" height="725" alt="${t} page"><h3>${t}</h3><p>${c}</p></div>`).join('')}</div></div></section>
<section><div class="wrap center"><h2>Choose your pack</h2><p class="lead">One payment, instant download, yours to keep. Every pack includes the ones before it.</p><div class="packs" style="text-align:left">${packCard('starter', '')}${packCard('plus', '', true)}${packCard('complete', '')}</div></div></section>
${cfg.reviews.length ? `<section class="alt"><div class="wrap center"><h2>What parents say</h2><div class="gcards" style="text-align:left">${cfg.reviews.map(r => `<div class="gcard"><p>“${esc(r.text)}”</p><b>${esc(r.name)}</b></div>`).join('')}</div></div></section>` : ''}
<section class="alt"><div class="wrap"><div class="sample"><div><h2>Not sure yet? Try five pages free.</h2><p class="lead" style="margin:0 0 18px">A maze, memory grid, colour code and spot-the-difference page, plus an answer key page. Print them tonight and see how your child gets on.</p><a class="btn" href="free-sample.html">Get the free sample</a></div><img src="img/memory.webp" width="560" height="725" alt="Memory grid sample page" loading="lazy"></div></div></section>
<section><div class="wrap center"><h2>Right level for every child</h2><p class="lead">Ages are a guide. Start where your child feels confident, then move up when games feel easy.</p><div class="levels" style="text-align:left"><div class="lv"><span class="st">★☆☆☆</span><b>Level 1 · ages 4+</b><span>Tracing, counting to 10, simple mazes, first letters.</span></div><div class="lv"><span class="st">★★☆☆</span><b>Level 2 · ages 6+</b><span>Patterns, add and subtract, bigger grids, short words.</span></div><div class="lv"><span class="st">★★★☆</span><b>Level 3 · ages 8+</b><span>Times tables, 6×6 sudoku, longer word searches.</span></div><div class="lv"><span class="st">★★★★</span><b>Level 4 · ages 10+</b><span>9×9 sudoku, multi-digit maths, big mazes, tricky sequences.</span></div></div><p style="margin-top:24px"><a href="guides/choosing-the-right-level.html">How to choose the right level →</a></p></div></section>
<section class="alt"><div class="wrap"><h2 class="center">Questions, answered</h2>${faqList(FAQS.slice(0, 6))}<p class="center" style="margin-top:20px"><a href="faq.html">See all questions →</a></p></div></section>
<section><div class="wrap"><div class="band"><h2>Ready for ten minutes of play?</h2><p>${cfg.guaranteeDays}-day money-back guarantee. Instant download.</p><a class="btn" href="shop.html">Choose your pack</a></div></div></section>`,
}));

// SHOP
write('shop.html', layout({
  file: 'shop.html', title: 'Shop printable activity packs', desc: 'Compare the Starter, Plus and Complete printable activity packs. Instant PDF download with answer keys.',
  body: `<section><div class="wrap center"><h1>Choose your pack</h1><p class="lead">One payment, instant download, yours to keep. Every pack includes the ones before it.</p><div class="packs" style="text-align:left">${packCard('starter', '')}${packCard('plus', '', true)}${packCard('complete', '')}</div>${comparison()}<p class="fine" style="margin-top:16px">Digital download only. Nothing is shipped. Educational practice for fun. Not a medical or therapeutic product. ${cfg.guaranteeDays}-day money-back guarantee, see our <a href="refund.html">refund policy</a>.</p></div></section>`,
}));

// PRODUCT PAGES
for (const k of ['starter', 'plus', 'complete']) {
  const p = PACKS[k], others = ['starter', 'plus', 'complete'].filter(x => x !== k);
  const bb = `<div class="buybar" id="buybar" aria-live="polite"><div class="wrap"><div><b>${p.name} pack</b><small>${money(P[k])} · instant download</small></div><a class="btn" href="#" data-buy="${k}">Get it now</a></div></div>`;
  write(`products/${k}.html`, layout({
    file: `products/${k}.html`, title: `${prod} ${p.name} pack: ${p.acts} printable activities`, desc: p.intro, ld: productLd(k), buybar: bb,
    body: `<section data-hero><div class="wrap"><p class="crumbs"><a href="../index.html">Home</a> / <a href="../shop.html">Shop</a> / ${p.name}</p>
<div class="pdp"><img class="cover" src="../img/${p.cover}" alt="${prod} ${p.name} pack cover" width="560" height="725"><div><span class="eyebrow">Ages ${p.ages} · Instant download</span><h1>${prod} ${p.name} pack</h1><p class="lead" style="margin-bottom:0">${p.intro}</p>
<div class="buybox" id="buy"><div class="price">${money(P[k])} <small>one-time</small></div><div class="save">${saveTxt(k)}</div><a class="btn block" href="#" data-buy="${k}">Get the ${p.name} pack</a><ul class="ticks" style="margin-top:14px"><li>${p.acts} activities · ${p.pages} printable pages</li><li>Answer keys included</li><li>US Letter and A4 PDFs</li><li>Free bonus kits included</li>${LIFE ? '<li>Free updates for life</li>' : ''}<li>${cfg.guaranteeDays}-day money-back guarantee</li></ul></div></div></div></div></section>
<section class="alt"><div class="wrap"><h2 class="center">What's inside</h2><ul class="list" style="max-width:720px;margin:24px auto 0">${p.contents.map(c => `<li>${c}</li>`).join('')}</ul><div class="grid">${GALLERY[k].map(([i, t, c]) => `<div class="card"><img loading="lazy" src="../img/${i}.webp" width="560" height="725" alt="${t} page"><h3>${t}</h3><p>${c}</p></div>`).join('')}</div></div></section>
<section><div class="wrap center"><h2>Free with every pack: two bonus kits</h2><p class="lead">A Quest Rewards Kit to keep motivation high and a Game Box of cut-and-play family games. ${bonusPages} extra pages.</p><div class="grid" style="text-align:left">${[['bonus-map', 'Quest map', 'Earn badges as you go'], ['bonus-stickers', 'Stickers', '70 cut-out stickers'], ['bonus-boss', 'Boss levels', 'A tougher page for each skill'], ['game-board', 'Quest board game', 'Roll, move, do a quest'], ['game-memory', 'Memory match', '12 pairs to cut out'], ['game-dominoes', 'Shape dominoes', '21 dominoes']].map(([i, t, c]) => `<div class="card"><img loading="lazy" src="../img/${i}.webp" width="560" height="724" alt="${t}"><h3>${t}</h3><p>${c}</p></div>`).join('')}</div><p style="margin-top:20px"><a href="../bonuses.html">See both bonus kits →</a></p></div></section>
<section class="alt"><div class="wrap"><h2 class="center">Questions about this pack</h2>${faqList(FAQS.filter((_, i) => [0, 1, 2, 5, 8, 10].includes(i)), '../')}</div></section>
<section class="alt"><div class="wrap center"><h2>Compare with the other packs</h2><div class="packs" style="text-align:left;max-width:760px;margin:30px auto 0">${others.map(o => packCard(o, '../')).join('')}</div></div></section>`,
  }));
}

// FREE SAMPLE
write('free-sample.html', layout({
  file: 'free-sample.html', title: 'Free printable sample: 5 pages', desc: 'Download 5 free printable pages from the packs: a maze, memory grid, colour code, spot-the-difference and an answer key.',
  body: `<section><div class="wrap"><div class="sample"><div><span class="eyebrow">Free · No card needed</span><h1>Try five pages free</h1><p class="lead" style="margin:0 0 18px">A maze, memory grid, colour code and spot-the-difference page, plus an answer key page. Print them tonight and see how your child gets on.</p>
<div><form class="f" id="sampleForm" novalidate><label>Your email (optional, for occasional tips and offers)<input type="email" name="email" autocomplete="email" placeholder="you@example.com"></label><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">Get my free sample</button></form><p class="msg" role="status" hidden></p>
<p><a class="btn" id="sampleLink" href="downloads/free-sample.pdf" download hidden>Download the sample PDF</a></p></div><p class="fine">Prefer to skip the email? <a href="downloads/free-sample.pdf" download>Download directly</a>. We never sell your details. See our <a href="privacy.html">privacy policy</a>.</p></div>
<img src="img/memory.webp" width="560" height="725" alt="Memory grid sample page"></div></div></section>`,
}));

// GUIDES
write('guides/index.html', layout({
  file: 'guides/index.html', title: 'Parent guides', desc: 'Practical, plain-English guides for parents on short focus routines, feelings and choosing the right level.',
  body: `<section><div class="wrap center"><h1>Parent guides</h1><p class="lead">Short, practical reads for busy parents.</p><div class="gcards" style="text-align:left">${ARTICLES.map(a => `<a class="gcard" href="${a.slug}.html"><h3>${a.title}</h3><p>${a.desc}</p><span>Read · ${a.read} →</span></a>`).join('')}</div></div></section>`,
}));
for (const a of ARTICLES) write(`guides/${a.slug}.html`, layout({
  file: `guides/${a.slug}.html`, title: a.title, desc: a.desc,
  ld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, datePublished: today, author: { '@type': 'Organization', name: brand } },
  body: `<section><div class="wrap"><article class="prose"><p class="crumbs"><a href="../index.html">Home</a> / <a href="index.html">Parent guides</a></p><h1>${a.title}</h1><p class="meta">By ${esc(brand)} · ${a.read} read</p>${a.body}
<div class="band" style="margin-top:32px"><h2 style="font-size:1.4rem;text-align:center">Try it with the ${PACKS[a.pack].name} pack</h2><p>${PACKS[a.pack].intro}</p><a class="btn" href="../products/${a.pack}.html">See the ${PACKS[a.pack].name} pack</a></div></article></div></section>`,
}));

// FAQ
write('faq.html', layout({
  file: 'faq.html', title: 'Frequently asked questions', desc: 'Answers about downloads, ages, printing, licences and refunds.',
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
  body: `<section><div class="wrap"><h1 class="center">Frequently asked questions</h1><p class="lead center">Can't find yours? <a href="contact.html">Get in touch</a>.</p>${faqList(FAQS)}</div></section>`,
}));

// ABOUT (generic, edit with your story)
write('about.html', layout({
  file: 'about.html', title: 'About us', desc: `Why ${brand} makes printable focus and thinking games for children.`,
  body: `<section><div class="wrap"><div class="prose"><h1>About ${esc(brand)}</h1><div class="draft">Draft page: replace this with your own story, photos and details.</div>
<p>We make simple printable games that turn a spare ten minutes into playful practice. No apps, no logins, no screens: just a pencil, a page and a bit of time together.</p>
<h2>What we believe</h2><ul><li><b>Short and happy beats long and tiring.</b> Ten minutes is plenty.</li><li><b>Every child learns differently.</b> That is why every skill has gradual levels.</li><li><b>Parents are busy.</b> Everything is ready to print, with answer keys and a plan.</li><li><b>Honesty matters.</b> We make everyday practice games, not medical promises.</li></ul>
<h2>Get in touch</h2><p>Questions, suggestions or a game you would love to see? <a href="contact.html">Write to us</a>. We read every message.</p></div></div></section>`,
}));

// CONTACT
write('contact.html', layout({
  file: 'contact.html', title: 'Contact us', desc: 'Questions about an order, a pack or a refund? Get in touch.',
  body: `<section><div class="wrap"><div class="prose"><h1>Contact us</h1><p>Questions about an order, a pack or a refund? Send us a message and we will reply within two working days, or email <a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>.</p>
<div><form class="f" id="contactForm"><label>Your name<input name="name" required autocomplete="name"></label><label>Your email<input type="email" name="email" required autocomplete="email"></label><label>Order number (if any)<input name="order"></label><label>Message<textarea name="message" required></textarea></label><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">Send message</button></form><p class="msg" role="status" hidden></p></div></div></div></section>`,
}));

// POLICIES (templates)
const draft = '<div class="draft">Template text. Replace the [bracketed] items, make it match how you really operate, and have it reviewed for your location before you go live. This is not legal advice.</div>';
write('refund.html', layout({
  file: 'refund.html', title: 'Refund policy', desc: 'Our money-back guarantee for digital downloads.',
  body: `<section><div class="wrap"><div class="prose"><h1>Refund policy</h1>${draft}<p>We want you to be happy with your purchase. Because our products are digital downloads, here is how refunds work.</p>
<h2>${cfg.guaranteeDays}-day money-back guarantee</h2><p>If the packs are not right for your family, email <a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a> within ${cfg.guaranteeDays} days of purchase with your order number and we will refund you in full. We may ask what did not work for you, which helps us improve, but you do not have to answer.</p>
<h2>How refunds are paid</h2><p>Refunds go back to your original payment method. They usually appear within [5–10] business days, depending on your bank.</p>
<h2>Upgrades</h2><p>If you would like to move to a bigger pack, email us and we will work out the difference.</p>
<h2>Your legal rights</h2><p>This policy does not affect your statutory consumer rights, including any rights that apply to digital content where you live. [Add details for your jurisdiction.]</p></div></div></section>`,
}));
write('privacy.html', layout({
  file: 'privacy.html', title: 'Privacy policy', desc: 'How we handle your personal information.',
  body: `<section><div class="wrap"><div class="prose"><h1>Privacy policy</h1>${draft}<p>Last updated: ${today}.</p>
<h2>What we collect</h2><ul><li><b>Orders:</b> your name, email and payment details are handled by our store platform and payment provider. We do not see or store full card numbers.</li><li><b>Free sample and newsletter:</b> your email address, if you choose to give it.</li><li><b>Messages:</b> what you send through the contact form or by email.</li></ul>
<h2>How we use it</h2><p>To deliver your downloads, give support, send the tips and offers you asked for (you can unsubscribe at any time) and meet legal and tax obligations. We do not sell your personal information.</p>
<h2>Cookies and analytics</h2><p>This site sets no advertising cookies. [If you add analytics or a store checkout that uses cookies, describe them here.]</p>
<h2>Children</h2><p>Our website is for parents and carers. We do not knowingly collect information from children.</p>
<h2>Your rights</h2><p>You can ask to see, correct or delete your information by emailing <a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>. [Add details required where you operate, such as GDPR or CCPA.]</p>
<h2>Who we are</h2><p>${esc(brand)}, [business name and address].</p></div></div></section>`,
}));
write('terms.html', layout({
  file: 'terms.html', title: 'Terms of use', desc: 'Licence and terms for our digital downloads.',
  body: `<section><div class="wrap"><div class="prose"><h1>Terms of use</h1>${draft}<p>Last updated: ${today}.</p>
<h2>Licence</h2><p>When you buy a pack you receive a personal licence to print and use it with your own children, or in one teacher's classroom. You may not share, resell, redistribute, upload or claim the files as your own.</p>
<h2>Educational purpose, no medical claims</h2><p>Our packs are educational activities for fun practice. They are not a medical, therapeutic or diagnostic product, and we make no promise that they will treat or improve any condition. If you have concerns about your child's learning or wellbeing, please speak to a qualified professional.</p>
<h2>Intellectual property</h2><p>All content, designs and files are owned by ${esc(brand)} and protected by copyright.</p>
<h2>Liability</h2><p>To the extent permitted by law, we are not liable for indirect or consequential loss arising from use of the packs. Nothing here limits your statutory rights. [Add details for your jurisdiction.]</p>
<h2>Governing law</h2><p>These terms are governed by the laws of [your jurisdiction].</p></div></div></section>`,
}));
write('thank-you.html', layout({
  file: 'thank-you.html', noindex: true, title: 'Thank you', desc: 'Thank you for your order.',
  body: `<section><div class="wrap center"><div class="prose"><h1>Thank you!</h1><p class="lead">Your download link is on its way to your inbox. Check your spam folder if it does not arrive in a few minutes.</p><p>Need help? <a href="contact.html">Contact us</a>.</p><p><a class="btn" href="guides/ten-minute-focus-routine.html">Read: a 10-minute focus routine</a></p></div></div></section>`,
}));
write('404.html', layout({
  file: '404.html', noindex: true, title: 'Page not found', desc: 'Page not found.',
  body: `<section><div class="wrap center"><h1>Page not found</h1><p class="lead">Sorry, we could not find that page.</p><a class="btn" href="/index.html">Back to home</a></div></section>`,
}));


/* ---------- tools, hints, accessibility, bonuses ---------- */
write('tools.html', layout({
  file: 'tools.html', title: 'Free tools for parents', desc: 'Free Puzzle Maker, Level Finder, hints library and a 5-page sample.',
  body: `<section><div class="wrap center"><h1>Free tools</h1><p class="lead">Useful whether or not you buy a pack.</p><div class="tcards" style="text-align:left">
<a class="tcard" href="puzzle-maker.html"><h3>Puzzle Maker</h3><p>Make unlimited fresh pages with your child's name, a theme and comfort options such as calm mode and easy-read text. Print or save as PDF.</p><span>Open the Puzzle Maker →</span></a>
<a class="tcard" href="level-finder.html"><h3>Level Finder</h3><p>Eight quick questions to find a comfortable starting level, with a two-week plan.</p><span>Find your level →</span></a>
<a class="tcard" href="free-sample.html"><h3>Free 5-page sample</h3><p>A maze, memory grid, colour code, spot-the-difference and an answer key to print tonight.</p><span>Get the sample →</span></a>
<a class="tcard" href="hints/index.html"><h3>Hints library</h3><p>Step-by-step hints for every game, with a read-aloud button for pre-readers.</p><span>Browse hints →</span></a>
<a class="tcard" href="accessibility.html"><h3>Accessibility</h3><p>Calm, ink-saver and easy-read options, and what we do (and do not) claim.</p><span>Read more →</span></a></div></div></section>`,
}));
write('puzzle-maker.html', layout({
  file: 'puzzle-maker.html', title: 'Free Puzzle Maker: printable puzzles with your child\'s name', desc: 'Make unlimited printable puzzles in four themes with calm, easy-read, large-print and ink-saver options. Free, runs in your browser.',
  scripts: ['puzzle-engine.js', 'site-tools.js'],
  body: `<section><div class="wrap"><div class="center no-print"><span class="eyebrow">Free · Runs in your browser · Nothing uploaded</span><h1>Puzzle Maker</h1><p class="lead">Pick a theme and some games, add your child's name, and print fresh puzzles any time. For personal and classroom use. Want the full packs with rewards, bonus games and answer keys for every page? <a href="shop.html">See the packs</a>.</p></div>
<div id="pm"><noscript><p class="msg">The Puzzle Maker needs JavaScript. Please enable it, or try the <a href="free-sample.html">free sample PDF</a>.</p></noscript></div></div></section>`,
}));
write('level-finder.html', layout({
  file: 'level-finder.html', title: 'Level Finder: where should my child start?', desc: 'Eight quick questions to find a comfortable starting level for printable focus and thinking games.',
  scripts: ['site-tools.js'],
  body: `<section><div class="wrap"><div class="center"><span class="eyebrow">Free · 2 minutes</span><h1>Level Finder</h1><p class="lead">Answer eight quick questions about what your child can do today. You will get a starting level and a two-week plan. It is a friendly guide, not an assessment.</p></div><div id="lf"><noscript><p class="msg">The Level Finder needs JavaScript. Our <a href="guides/choosing-the-right-level.html">level guide</a> works without it.</p></noscript></div></div></section>`,
}));
write('hints/index.html', layout({
  file: 'hints/index.html', title: 'Hints library', desc: 'Step-by-step hints with read-aloud for every game in the packs.',
  body: `<section><div class="wrap center"><h1>Hints library</h1><p class="lead">Stuck on a page? Scan the QR code on it, or find the game here. Every hint has a read-aloud button.</p><div class="gcards" style="text-align:left">${HINTS.map(h => `<a class="gcard" href="${h.slug}.html"><h3>${h.title}</h3><p>${h.tip}</p><span>Open hints →</span></a>`).join('')}</div></div></section>`,
}));
for (const h of HINTS) write(`hints/${h.slug}.html`, layout({
  file: `hints/${h.slug}.html`, title: `Hints: ${h.title}`, desc: `Step-by-step hints and a read-aloud script for ${h.title.toLowerCase()} pages.`, scripts: ['site-tools.js'],
  body: `<section><div class="wrap"><div class="prose"><p class="crumbs"><a href="../index.html">Home</a> / <a href="index.html">Hints</a> / ${h.title}</p><h1>Hints: ${h.title}</h1>
<div class="hint-card"><h3>Read this to your child</h3><p class="hint-big">${esc(h.kid)}</p><button class="btn" type="button" data-speak="${esc(h.kid)}">🔊 Read aloud</button></div>
<h2>Step by step</h2><ol>${h.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h2>If you are stuck</h2><ul>${h.stuck.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="note">Short and happy beats long and tiring. If frustration rises, take a break or go back a level. Every child learns at their own pace.</div>
<div class="band" style="margin-top:28px"><h2 style="font-size:1.4rem;text-align:center">More games like this</h2><p>Print fresh pages free with the Puzzle Maker, or get the full packs with answer keys.</p><a class="btn" href="../puzzle-maker.html">Open the Puzzle Maker</a> <a class="btn ghost" href="../shop.html">See the packs</a></div></div></div></section>`,
}));
write('accessibility.html', layout({
  file: 'accessibility.html', title: 'Accessibility and comfort options', desc: 'Colour-blind-safe design, calm and ink-saver editions, easy-read and large-print options, and read-aloud hints.',
  body: `<section><div class="wrap"><div class="prose"><h1>Accessibility and comfort options</h1><p>Children (and grown-ups) are comfortable with different things. Here is what we built in, and what we do not claim.</p>
<h2>What is built in</h2><ul><li><b>Colour-blind-safe colours.</b> All games use a colour-blind-safe palette, and shapes differ by form as well as colour, so pages also work in black and white.</li><li><b>Calm &amp; ink-saver edition.</b> Starter and Plus include PDFs with no decoration or mascot, light grays that save ink, and wider text spacing.</li><li><b>Easy-read and large print.</b> The free <a href="puzzle-maker.html">Puzzle Maker</a> offers easy-read spacing, large print, calm mode and ink-saver for any game.</li><li><b>Read-aloud hints.</b> A QR code on every page opens step-by-step hints with a read-aloud button, helping pre-readers work independently.</li><li><b>Plain-English instructions</b> of one or two short sentences on every page, and gradual levels so children can start where they feel confident.</li><li><b>Keyboard-friendly, high-contrast website</b> with support for dark mode and reduced motion.</li></ul>
<h2>What we do not claim</h2><p>We are not specialists, and these packs are not a treatment or therapy for any condition. We make everyday practice games and try to make them comfortable for as many children as possible. If you have concerns about your child's learning, attention or wellbeing, please speak to your doctor or school.</p>
<h2>Tell us what would help</h2><p>If something is hard to use, or there is an option you would like, <a href="contact.html">tell us</a>. We read every message.</p></div></div></section>`,
}));
write('bonuses.html', layout({
  file: 'bonuses.html', title: 'Bonus kits: Quest Rewards Kit and Game Box', desc: 'Every pack includes a Quest Rewards Kit and a Game Box of cut-and-play family games.',
  body: `<section><div class="wrap center"><h1>Two bonus kits, free with every pack</h1><p class="lead">${bonusPages} extra pages to keep motivation high and bring the whole family into the fun.</p></div></section>
<section class="alt"><div class="wrap"><h2 class="center">Quest Rewards Kit</h2><p class="lead center">Turn practice into a quest with Zip the explorer. ${BONUS['Rewards-Kit'] || 22} pages.</p><ul class="list" style="max-width:640px;margin:20px auto">${['A quest map with 10 stops, one per skill', '70 cut-out stickers: Zip faces, stars and cheers', '10 skill badges to earn', '10 boss levels, tougher pages with an answer key', 'Explorer ID cards and a quest poster', 'Three monthly habit trackers'].map(x => `<li>${x}</li>`).join('')}</ul><div class="grid" style="max-width:820px;margin:0 auto">${[['bonus-cover', 'Cover'], ['bonus-map', 'Quest map'], ['bonus-stickers', 'Stickers'], ['bonus-badges', 'Badges'], ['bonus-boss', 'Boss level']].map(([i, t]) => `<div class="card"><img loading="lazy" src="img/${i}.webp" width="560" height="724" alt="${t}"><h3>${t}</h3></div>`).join('')}</div></div></section>
<section><div class="wrap"><h2 class="center">Game Box</h2><p class="lead center">Cut-and-play games for the whole family. ${BONUS['Game-Box'] || 15} pages.</p><ul class="list" style="max-width:640px;margin:20px auto">${['Memory Match: 24 cards (12 pairs)', 'Shape Bingo: 8 boards and 36 calling cards', 'Quest Board Game with quest cards and tokens', 'Shape Dominoes: 21 dominoes', 'Feelings Charades: 16 cards', 'Dry-erase pages: hundreds chart, tic-tac-toe, doodle grid, dots and boxes'].map(x => `<li>${x}</li>`).join('')}</ul><div class="grid" style="max-width:820px;margin:0 auto">${[['game-cover', 'Cover'], ['game-memory', 'Memory match'], ['game-bingo', 'Bingo'], ['game-board', 'Board game'], ['game-dominoes', 'Dominoes'], ['game-charades', 'Charades']].map(([i, t]) => `<div class="card"><img loading="lazy" src="img/${i}.webp" width="560" height="724" alt="${t}"><h3>${t}</h3></div>`).join('')}</div></div></section>
<section class="alt"><div class="wrap"><div class="band"><h2>Included with every pack</h2><p>Starter, Plus and Complete all come with both kits.</p><a class="btn" href="shop.html">Choose your pack</a></div></div></section>`,
}));

/* ---------- assets ---------- */
write('css/styles.css', fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8'));
write('js/site.js', fs.readFileSync(path.join(SRC, 'site.js'), 'utf8'));
write('js/config.js', `window.SITE=${JSON.stringify({ checkout: cfg.checkout, formEndpoint: cfg.formEndpoint, email: cfg.email, brand })};`);
write('js/puzzle-engine.js', fs.readFileSync(path.join(SRC, 'puzzle-engine.js'), 'utf8'));
write('js/site-tools.js', fs.readFileSync(path.join(SRC, 'site-tools.js'), 'utf8'));
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4a6bc6"/><circle cx="22" cy="24" r="9" fill="#f2b84b"/><polygon points="44,12 49,25 63,25 52,33 56,47 44,39 32,47 36,33 25,25 39,25" transform="translate(-4 6) scale(.8)" fill="#fff"/></svg>`);
fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, 'landing', 'img'))) fs.copyFileSync(path.join(__dirname, 'landing', 'img', f), path.join(OUT, 'img', f));
if (fs.existsSync(path.join(SRC, 'img-extra'))) for (const f of fs.readdirSync(path.join(SRC, 'img-extra'))) fs.copyFileSync(path.join(SRC, 'img-extra', f), path.join(OUT, 'img', f));
fs.mkdirSync(path.join(OUT, 'downloads'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'landing', 'free-sample.pdf'), path.join(OUT, 'downloads', 'free-sample.pdf'));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(f => `<url><loc>${cfg.domain}/${f === 'index.html' ? '' : f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.domain}/sitemap.xml\n`);
console.log('built', pages.length, 'indexable pages ->', OUT);
