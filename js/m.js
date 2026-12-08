// Cookie-free visit counter. Sends only: the page path, the referring site's domain, an outreach
// tag from ?ref= (letters, numbers, - and _), whether a download or buy button was clicked,
// and whether the launch video was played.
// No cookies, no storage, no IP kept. Not loaded on the thank-you page.
(function () {
  try {
    var E = 'https://glance-api.readwithglance.workers.dev/m';
    var q = new URLSearchParams(location.search).get('ref') || '';
    var src = /^[a-z0-9_-]{1,24}$/i.test(q) ? q.toLowerCase() : '';
    if (q && history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    var ref = '';
    try { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) ref = h.replace(/^www\./, ''); } catch (e) {}
    var send = function (ev) {
      var body = JSON.stringify({ e: ev, p: location.pathname, r: ref, s: src });
      if (navigator.sendBeacon) navigator.sendBeacon(E, body);
      else fetch(E, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
    };
    send('view');
    if (src) document.querySelectorAll('a[href$="workers.dev/dl"]').forEach(function (a) { a.href += '?s=' + src; });
    var played = false;
    document.addEventListener('play', function (e) { if (!played && e.target.classList && e.target.classList.contains('lvid')) { played = true; send('play'); } }, true);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (/Glance\.dmg/.test(a.href)) send('download');
      else if (/dodopayments\.com\/buy/.test(a.href)) send('buy');
    }, true);
  } catch (e) {}
})();
