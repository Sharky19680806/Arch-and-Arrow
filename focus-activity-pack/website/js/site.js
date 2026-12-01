(function () {
  var S = window.SITE || {}; var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var toast = function (m) { var t = $('#toast'); if (!t) return; t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.display = 'none'; }, 4500); };
  var nb = $('.navbtn'), nav = $('#nav');
  if (nb && nav) nb.addEventListener('click', function () { var o = nav.classList.toggle('open'); nb.setAttribute('aria-expanded', o); });
  $$('[data-buy]').forEach(function (a) { a.addEventListener('click', function (e) { var u = (S.checkout || {})[a.dataset.buy]; if (!u || u === '#') { e.preventDefault(); toast('Preview only: add your Shopify checkout link in website-src/site.config.json.'); } else a.href = u; }); });
  var bar = $('#buybar'), hero = $('[data-hero]'), buy = $('#buy');
  if (bar && hero) { var past = false, inBuy = false, upd = function () { bar.classList.toggle('show', past && !inBuy); };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd(); }).observe(hero);
    if (buy) new IntersectionObserver(function (e) { inBuy = e[0].isIntersecting; upd(); }, { threshold: .2 }).observe(buy); }
  function post(form, done) {
    var msg = $('.msg', form.parentNode), fd = new FormData(form);
    if (fd.get('website')) return;
    if (!S.formEndpoint) { done(false); return; }
    fetch(S.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; done(true); }).catch(function () { if (msg) { msg.textContent = 'Sorry, something went wrong. Please email ' + S.email + ' instead.'; msg.hidden = false; } });
  }
  var sf = $('#sampleForm'); if (sf) sf.addEventListener('submit', function (e) { e.preventDefault(); post(sf, function (sent) { var m = $('.msg', sf.parentNode); m.textContent = sent ? 'Thank you! Your download is ready below.' : 'Your download is ready below.'; m.hidden = false; $('#sampleLink').hidden = false; $('#sampleLink').focus(); }); });
  var cf = $('#contactForm'); if (cf) cf.addEventListener('submit', function (e) { e.preventDefault(); var fd = new FormData(cf);
    if (S.formEndpoint) post(cf, function () { var m = $('.msg', cf.parentNode); m.textContent = 'Thanks! We will reply within two working days.'; m.hidden = false; cf.reset(); });
    else { location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Message from ' + fd.get('name')) + '&body=' + encodeURIComponent(fd.get('message') + '\n\n' + fd.get('name') + ' <' + fd.get('email') + '>'); } });
})();
