'use strict';
// Bundles ./website into ONE self-contained HTML file (hash-routed) at preview/site-preview.html.
// Run after build-site.js:  node build-preview.js
const fs = require('fs'), path = require('path');
const W = path.join(__dirname, 'website'), OUT = path.join(__dirname, 'preview');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const htmlFiles = walk(W).filter(f => f.endsWith('.html')).map(f => path.relative(W, f).split(path.sep).join('/'));
const b64 = (f, mime) => `data:${mime};base64,${fs.readFileSync(f).toString('base64')}`;

const IMGS = {}; for (const f of fs.readdirSync(path.join(W, 'img'))) IMGS[f.replace(/\.webp$/, '')] = b64(path.join(W, 'img', f), 'image/webp');
const PDF = b64(path.join(W, 'downloads', 'free-sample.pdf'), 'application/pdf');
const css = fs.readFileSync(path.join(W, 'css', 'styles.css'), 'utf8');
const js = n => fs.readFileSync(path.join(W, 'js', n), 'utf8').replace(/<\/script/gi, '<\\/script');

const keyOf = f => f.replace(/\.html$/, '').replace(/\/index$/, '/index');          // 'products/plus', 'guides/index', 'index'
const hashOf = k => k === 'index' ? '#/' : '#/' + k;
function rewrite(html, file) {
  const dir = path.posix.dirname(file);
  html = html.replace(/(href|src)="([^"]+)"/g, (m, attr, u) => {
    if (/^(https?:|mailto:|data:|#)/.test(u)) return m;
    const clean = u.split('#')[0], abs = path.posix.normalize(path.posix.join(dir, clean));
    if (attr === 'href' && abs.endsWith('.html')) return `href="${hashOf(keyOf(abs))}"`;
    if (abs === 'downloads/free-sample.pdf') return `href="${PDF}"`;
    const im = abs.match(/^img\/(.+)\.webp$/); if (im && attr === 'src') return `data-img="${im[1]}"`;
    return m;
  });
  return html;
}
const PAGES = {};
let header = '', footer = '';
for (const f of htmlFiles) {
  const s = fs.readFileSync(path.join(W, f), 'utf8');
  const main = s.match(/<main id="main">([\s\S]*?)<\/main>/)[1];
  const bb = (s.match(/<div class="buybar"[\s\S]*?<\/a><\/div><\/div>/) || [''])[0];
  const title = s.match(/<title>([\s\S]*?)<\/title>/)[1].replace(/&amp;/g, '&');
  if (f === 'index.html') { header = rewrite(s.match(/<header class="site">[\s\S]*?<\/header>/)[0], f); footer = rewrite(s.match(/<footer class="site">[\s\S]*?<\/footer>/)[0], f); }
  PAGES[keyOf(f)] = { title, main: rewrite(main, f), buybar: rewrite(bb, f) };
}
const json = JSON.stringify(PAGES).replace(/<\//g, '<\\/');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Website preview</title><meta name="theme-color" content="#4a6bc6">
<style>${css}
.pvnote{background:#fff7d6;color:#4a3b00;text-align:center;font-size:.82rem;padding:7px 12px}
</style></head>
<body><a class="skip" href="#main">Skip to content</a>
<div class="pvnote">Interactive preview of the whole website. Buy buttons and forms are demo-only here.</div>
${header}
<main id="main"></main>
${footer}
<div id="bbslot"></div><div class="toast" id="toast" role="status"></div>
<script>${js('config.js')}</script><script>${js('puzzle-engine.js')}</script><script>${js('site-tools.js')}</script>
<script>
const PAGES=${json};
const IMGS=${JSON.stringify(IMGS)};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',4000)};
let obs=[];
function route(){
  const raw=decodeURIComponent(location.hash.replace(/^#\\/?/,'')).replace(/\\/$/,'')||'index';
  const key=PAGES[raw]?raw:'404', pg=PAGES[key];
  document.title=pg.title;
  $('#main').innerHTML=pg.main; $('#bbslot').innerHTML=pg.buybar;
  $$('[data-img]').forEach(i=>i.src=IMGS[i.dataset.img]);
  $$('header.site nav a').forEach(a=>{const h=a.getAttribute('href').replace(/^#\\/?/,'')||'index';const on=h===key||(h==='guides/index'&&key.startsWith('guides/'))||(h==='shop'&&key.startsWith('products/'));on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  $('#nav').classList.remove('open');$('.navbtn').setAttribute('aria-expanded','false');
  window.scrollTo(0,0);
  (window.PAGE_INITS||[]).forEach(f=>f());
  obs.forEach(o=>o.disconnect());obs=[];
  const bar=$('#buybar'),hero=$('[data-hero]'),buy=$('#buy');
  if(bar&&hero){let past=false,inBuy=false;const upd=()=>bar.classList.toggle('show',past&&!inBuy);
    let o=new IntersectionObserver(e=>{past=!e[0].isIntersecting&&e[0].boundingClientRect.top<0;upd()});o.observe(hero);obs.push(o);
    if(buy){o=new IntersectionObserver(e=>{inBuy=e[0].isIntersecting;upd()},{threshold:.2});o.observe(buy);obs.push(o)}}
}
window.addEventListener('hashchange',route);route();
$('.navbtn').addEventListener('click',()=>{const o=$('#nav').classList.toggle('open');$('.navbtn').setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(a){const h=a.getAttribute('href');const m=h.match(/^(?:\\.\\.\\/)*([\\w\\/-]+)\\.html(\\?.*)?$/);if(m&&!h.startsWith('#')){e.preventDefault();try{history.replaceState(null,'',(m[2]||'')+'#/'+(m[1]==='index'?'':m[1]))}catch(x){}location.hash='#/'+(m[1]==='index'?'':m[1]);if(m[2])route();return}}
  const buy=e.target.closest('[data-buy]');if(buy){e.preventDefault();toast('Preview only: add your Shopify checkout link in website-src/site.config.json.')}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='sampleForm'){const m=$('.msg',e.target.parentNode);m.textContent='Your download is ready below.';m.hidden=false;$('#sampleLink').hidden=false}
  else if(e.target.id==='contactForm'){toast('Preview only: the message was not sent.')}
});
</script></body></html>`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'site-preview.html'), html);
console.log('pages:', Object.keys(PAGES).length, '· size', (html.length / 1024 / 1024).toFixed(2), 'MB');
