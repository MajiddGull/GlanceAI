// Glance is a Mac app. On phones, tablets, Windows and Linux, every download button becomes
// "Send to my Mac": the link goes to the visitor's own share sheet, clipboard or mail app.
// When it's used, one cookie-free "send" count goes through m.js (skipped for the owner). Nothing else is kept.
(function () {
  var ua = navigator.userAgent;
  var touch = /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var mac = /Macintosh|Mac OS X/.test(ua) && !touch;
  window.GLANCE_MOBILE = touch;
  if (touch) document.documentElement.classList.add('is-mobile');
  if (mac) return;
  document.documentElement.classList.add('not-mac');

  var url = 'https://readwithglance.app/?ref=sent';
  var mail = 'mailto:?subject=' + encodeURIComponent('Glance for my Mac') +
    '&body=' + encodeURIComponent('Open this on my Mac to download Glance:\n' + url);
  var icon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h11v7h-11zM1 13.5h14M8 1v6M5.8 4.9 8 7.1l2.2-2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var count = function () { if (window.glanceSend) window.glanceSend('send'); };

  document.querySelectorAll('a[href*="workers.dev/dl"]').forEach(function (a) {
    var nav = !!a.closest('nav');
    var hero = !!a.closest('.hero');
    var label = nav ? 'Send to Mac' : hero ? 'I have a Mac: send me the link' : 'Send to my Mac';
    var set = function (t) { a.innerHTML = icon + t; };
    set(label);
    a.setAttribute('role', 'button');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var copy = function () {
        var done = function () { count(); set('Link copied. Open it on your Mac'); setTimeout(function () { set(label); }, 3000); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { location.href = mail; count(); });
        else { location.href = mail; count(); }
      };
      if (navigator.share) {
        navigator.share({ title: 'Glance for Mac', text: 'Open this on my Mac to download Glance', url: url })
          .then(count, function (err) { if (!err || err.name !== 'AbortError') copy(); });
      } else copy();
    });
    if (nav) return;
    if (hero) { a.classList.remove('sun'); a.classList.add('ghost'); return; }  // the Windows waitlist is the main action here
    var host = a.closest('.acts, .acts1, .btns') || a;
    var sib = host.nextElementSibling;
    if (sib && sib.classList.contains('mob')) return;
    var p = document.createElement('p'); p.className = 'mob';
    p.innerHTML = 'Glance runs on Mac. Send yourself the link and open it there, or <a href="' + mail + '">email it to me</a>.';
    p.querySelector('a').addEventListener('click', count);
    host.insertAdjacentElement('afterend', p);
  });
})();
