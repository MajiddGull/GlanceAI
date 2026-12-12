// Cookie-free visit counter. Sends only: the page path, the referring site's domain, an outreach
// tag from ?ref= (letters, numbers, - and _), whether a download, buy or "Send to my Mac" button was clicked,
// and whether the launch video was played.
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
    var send = function (ev) {
      var body = JSON.stringify({ e: ev, p: location.pathname, r: ref, s: src });
      if (navigator.sendBeacon) navigator.sendBeacon(E, body);
      else fetch(E, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
    };
    send('view');
    window.glanceSend = send;  // used by send.js
    if (src) tag('s', src);
    var played = false;
    document.addEventListener('play', function (e) { if (!played && e.target.classList && e.target.classList.contains('lvid')) { played = true; send('play'); } }, true);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (/workers\.dev\/dl|Glance\.dmg/.test(a.href) && !document.documentElement.classList.contains('not-mac')) send('download');
      else if (/dodopayments\.com\/buy/.test(a.href)) send('buy');
      else if (/apps\.microsoft\.com/.test(a.href)) send('store');
    }, true);
  } catch (e) {}
})();
