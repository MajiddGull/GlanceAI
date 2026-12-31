// Cookie-free visit counter. Sends only: the page path, the referring site's domain, an outreach
// tag from ?ref= (letters, numbers, - and _), whether a download, buy or "Send to my Mac" button was clicked,
// whether the launch video was played (started, half, to the end), whether the live demo was tried,
// whether a free book PDF was opened, whether the page was open for 30 seconds, how long it was in front,
// which of our own marked words were tapped on the free book pages,
// and which parts of the home page came on screen (section names only, once each).
// No cookies and no IP kept. Nothing is stored on visitors' devices, except the owner's opt-out switch below.
// Not loaded on the thank-you page.
(function () {
  try {
    var E = 'https://glance-api.readwithglance.workers.dev/m';
    // Owner switch: open the site once with ?me=1 on your own device and it stops counting itself (?me=0 undoes it).
    var me = new URLSearchParams(location.search).get('me');
    try { if (me === '1') localStorage.setItem('glance-me', '1'); if (me === '0') localStorage.removeItem('glance-me'); } catch (e) {}
    var mine = false; try { mine = localStorage.getItem('glance-me') === '1'; } catch (e) {}
    var tag = function (k, v) { document.querySelectorAll('a[href*="workers.dev/dl"]').forEach(function (a) { var u = new URL(a.href); u.searchParams.set(k, v); a.href = u.toString(); }); };
    if (mine) { tag('me', '1'); if (me && history.replaceState) history.replaceState(null, '', location.pathname + location.hash); return; }
    var q = new URLSearchParams(location.search).get('ref') || '';
    var src = /^[a-z0-9_-]{1,24}$/i.test(q) ? q.toLowerCase() : '';
    if (q && history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    var ref = '';
    try { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) ref = h.replace(/^www\./, ''); } catch (e) {}
    var send = function (ev, more) {
      var o = { e: ev, p: location.pathname, r: ref, s: src }; if (more) for (var k in more) o[k] = more[k];
      var body = JSON.stringify(o);
      if (navigator.sendBeacon) navigator.sendBeacon(E, body);
      else fetch(E, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
    };
    send('view');
    window.glanceSend = send;  // used by send.js
    if (src) tag('s', src);
    var once = {}, first = function (ev) { if (!once[ev]) { once[ev] = 1; send(ev); } };
    document.addEventListener('play', function (e) { if (e.target.classList && e.target.classList.contains('lvid')) first('play'); }, true);
    document.addEventListener('timeupdate', function (e) {
      var v = e.target; if (!v.classList || !v.classList.contains('lvid') || !v.duration) return;
      if (v.currentTime > v.duration * .5) first('play-half');
      if (v.currentTime > v.duration * .93) first('play-end');
    }, true);
    // How far people get: each home-page section counts once, after a second on screen.
    if ('IntersectionObserver' in window && /^\/(index\.html)?$/.test(location.pathname)) {
      var wait = {}, io = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          var id = x.target.id; clearTimeout(wait[id]);
          if (x.isIntersecting) wait[id] = setTimeout(function () { first('see-' + id); io.unobserve(x.target); }, 1000);
        });
      }, { rootMargin: '-35% 0px -35% 0px' });
      ['get', 'feats', 'watch', 'try', 'compare', 'readers', 'pricing', 'setup', 'faq'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
      var pg = document.getElementById('page');
      if (pg) ['pointerup', 'keyup'].forEach(function (n) { pg.addEventListener(n, function () { first('demo'); }); });
    }
    // Quizzes, translators and other tools: counted once per visit when someone really uses one. Never what they typed or picked.
    if (!/^\/(index\.html)?$/.test(location.pathname)) ['pointerup', 'keyup'].forEach(function (n) {
      document.addEventListener(n, function (e) { if (e.isTrusted && e.target.closest && e.target.closest('main button, main input, main textarea, main select, main [role="button"]')) first('demo'); }, true);
    });
    // Did somebody really read? Once, after 30 seconds with the page in front. Robots rarely stay.
    var sec = 0, tick = setInterval(function () { if (document.visibilityState === 'visible' && ++sec >= 30) { clearInterval(tick); first('stay'); } }, 1000);
    // How long the page was really in front, in seconds. Sent when the reader leaves or switches away.
    var on = 0, told = 0; setInterval(function () { if (document.visibilityState === 'visible' && on < 7200) on++; }, 1000);
    var tell = function () { if (on - told >= 3) { told = on; send('time', { n: on }); } };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tell(); });
    addEventListener('pagehide', tell);
    // Which of OUR marked words were tapped, on the free book pages. Only words we marked in our own text, taken when the page opens.
    // Never a word from a reader's own book, PDF or pasted text: those pages are left out.
    if (!/^\/(read|read-your-book|case-brief|contract-in-plain-english|simplify-research-paper|legalese-translator|editorial-vocabulary)\.html$/.test(location.pathname)) {
      var ours = new Map(), sent = 0; document.querySelectorAll('.w[data-m]').forEach(function (w) { ours.set(w, w.textContent.replace(/\s+/g, ' ').trim().toLowerCase()); });
      var word = function (e) { var w = e.isTrusted && e.target.closest && e.target.closest('.w'); if (w && ours.has(w) && w.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === ours.get(w) && sent < 60) { sent++; send('word', { w: ours.get(w) }); } };
      document.addEventListener('click', word, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') word(e); }, true);
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (/workers\.dev\/dl|Glance\.dmg/.test(a.href) && !document.documentElement.classList.contains('not-mac')) send('download');
      else if (/dodopayments\.com\/buy/.test(a.href)) send('buy');
      else if (/apps\.microsoft\.com/.test(a.href)) send('store');
      else if (/\/pdf\/[a-z0-9-]+\.pdf$/.test(a.pathname)) send('pdf');
    }, true);
  } catch (e) {}
})();
