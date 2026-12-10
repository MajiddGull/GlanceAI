// Glance is a Mac app. On phones, tablets, Windows and Linux, every download button becomes
// "Send to my Mac": the link goes to the visitor's own share sheet, clipboard or mail app.
// When it's used, one cookie-free "send" count goes through m.js (skipped for the owner). Nothing else is kept.
(function () {
  var ua = navigator.userAgent;
  var touch = /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var mac = /Macintosh|Mac OS X/.test(ua) && !touch;
  window.GLANCE_MOBILE = touch;

  // Windows PCs get the Windows beta: every download button points at it, and the hero text talks about Ctrl.
  var wantWin = false; try { wantWin = new URLSearchParams(location.search).get('os') === 'win' && !touch; } catch (e) {}
  if ((/Windows NT/.test(ua) && !touch) || wantWin) { windowsBeta(); return; }
  if (touch) document.documentElement.classList.add('is-mobile');
  if (mac) return;
  document.documentElement.classList.add('not-mac');

  var url = 'https://readwithglance.app/?ref=sent';
  var mail = 'mailto:?subject=' + encodeURIComponent('Glance for my computer') +
    '&body=' + encodeURIComponent('Open this on my Windows PC or Mac to download Glance:\n' + url);
  var icon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h11v7h-11zM1 13.5h14M8 1v6M5.8 4.9 8 7.1l2.2-2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var count = function () { if (window.glanceSend) window.glanceSend('send'); };

  document.querySelectorAll('a[href*="workers.dev/dl"]').forEach(function (a) {
    var nav = !!a.closest('nav');
    var hero = !!a.closest('.hero');
    var label = nav ? 'Get the link' : hero ? 'Send the link to my computer' : 'Send to my computer';
    var set = function (t) { a.innerHTML = icon + t; };
    set(label);
    a.setAttribute('role', 'button');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var copy = function () {
        var done = function () { count(); set('Link copied. Open it on your computer'); setTimeout(function () { set(label); }, 3000); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { location.href = mail; count(); });
        else { location.href = mail; count(); }
      };
      if (navigator.share) {
        navigator.share({ title: 'Glance for Windows and Mac', text: 'Open this on my computer to download Glance', url: url })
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

  function windowsBeta() {
    var root = document.documentElement;
    root.classList.add('is-win');
    var CAL = 'https://calendly.com/maajidgull/30min?utm_source=site&utm_content=win-download';
    var arch = 'x64';
    var links = [].slice.call(document.querySelectorAll('a[href*="workers.dev/dl"]'));
    function point() {
      links.forEach(function (a) {
        var u = new URL(a.href); u.searchParams.set('os', 'win'); u.searchParams.set('arch', arch); a.href = u.toString();
      });
    }
    point();
    // Windows on ARM (Surface and Snapdragon laptops) gets the native build. Others get x64, which also runs on ARM.
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
      navigator.userAgentData.getHighEntropyValues(['architecture']).then(function (v) { if (v.architecture === 'arm') { arch = 'arm64'; point(); } }).catch(function () {});

    links.forEach(function (a) {
      a.innerHTML = a.innerHTML.replace(/for Mac/, 'for Windows').replace(/Download Glance$/, 'Download Glance for Windows');
      a.addEventListener('click', function () { setTimeout(showHelp, 400); });
    });

    var kbd = document.querySelector('.hero kbd.opt');
    if (kbd) { kbd.setAttribute('aria-label', 'Ctrl'); var g = kbd.querySelector('.g'), w = kbd.querySelector('.w'); if (g) g.textContent = 'Ctrl'; if (w) w.textContent = ''; }
    var sub = document.querySelector('.hero .sub');
    if (sub) sub.innerHTML = sub.innerHTML.replace('A small app for Mac, and now Windows. Select a word, tap Option,', 'Now on Windows (beta). Select a word, tap Ctrl,');
    var step2 = document.querySelector('.hsteps .h2');
    if (step2) step2.innerHTML = 'Tap <span class="key">Ctrl</span>';
    var pill = document.querySelector('.newwin');
    if (pill) { pill.href = 'install.html#windows'; pill.querySelector('span').textContent = 'Glance for Windows is here. See the 1-minute setup'; }
    var meta = document.querySelector('.hero .meta');
    if (meta) meta.innerHTML = 'Free beta · Windows 10 and 11 · No permissions to set up · <a href="install.html#windows" style="white-space:nowrap">1-minute setup</a>';
    var heads = document.querySelector('.hero .heads');
    if (heads) heads.innerHTML = '<span class="ok">✓ Safe to download</span> · New app from an independent developer. The first time, Windows shows <b>“Windows protected your PC”</b>: click <b>More info</b>, then <b>Run anyway</b>. <a href="install.html#windows">Show me</a>.';
    var css = document.createElement('style');
    css.textContent = '.is-win #stuck{display:none!important}.is-win .step:not(#windows){display:none}' +
      '.safe{display:flex;gap:12px;align-items:flex-start;margin:0 0 16px;padding:14px 16px;background:#EAF5EE;border:1px solid #BFE0CB;border-radius:14px;color:#17331F;font-size:14.5px;line-height:1.5;text-align:left}' +
      '.safe svg{flex:none;width:26px;height:26px;margin-top:1px}.safe b{display:block;font-size:16px;color:#14532D}.safe span{display:block;color:#2C4A36}' +
      '.safe ul{list-style:none;margin:6px 0 0;padding:0}.safe li{position:relative;padding-left:20px;margin:2px 0}.safe li::before{content:"";position:absolute;left:3px;top:.45em;width:9px;height:5px;border-left:2px solid #1F8A4C;border-bottom:2px solid #1F8A4C;transform:rotate(-45deg)}' +
      '.heads .ok{color:#1F8A4C;font-weight:700;white-space:nowrap}';
    // Setup page header and contents list
    var ih = document.querySelector('header.top h1');
    if (ih && /Set up Glance/.test(ih.textContent)) {
      ih.textContent = 'Set up Glance on Windows in about a minute';
      var isub = document.querySelector('header.top .sub');
      if (isub) isub.innerHTML = 'Download, click through one Windows warning, and you’re done. Then select a word, tap <span class="key">Ctrl</span>, and read what it means right where you are. No account, no permissions.';
      var im = document.querySelector('header.top .acts .meta');
      if (im) im.textContent = 'Free beta · Windows 10 and 11';
      var toc = document.querySelector('.toc');
      if (toc) toc.innerHTML = '<p>On this page</p><ol><li><a href="#windows">Set up on Windows</a></li></ol><p style="margin-top:14px;font-weight:700"><a href="#safe">Is it safe?</a> · <a href="#pricing">Pricing</a></p>';
    }
    document.head.appendChild(css);
    var ws = document.getElementById('windows');
    if (ws) ws.hidden = false;

    var dlg;
    function showHelp() {
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.className = 'after';
        dlg.innerHTML =
          '<div class="in"><h2 tabindex="-1" autofocus>Your download has started</h2>' +
          '<p class="why">When you open it, Windows shows a blue box: <q>Windows protected your PC</q>. It does that for every new app from a small developer. Here’s all you do:</p>' +
          '<div class="safe"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1F8A4C"/><path d="M7 12.4l3.2 3.1L17 8.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '<div><b>Safe to download</b><span>The blue box is about reputation, not a virus. Windows shows it for every app that is new and not yet widely downloaded.</span>' +
          '<ul><li>Scanned by 68 antivirus engines: none flagged it (<a href="https://www.virustotal.com/gui/file/8158ae5232065fdb4941fa1dc3e56abb495baef6e875697da34b73d0c6fac266" target="_blank" rel="noopener">VirusTotal report</a>)</li><li>Doesn’t ask for admin rights</li><li>Reads only the text you select, and only when you tap the key</li><li>Remove it any time in Settings → Apps</li></ul></div></div>' +
          '<ol><li>Open the downloaded <b>Glance</b> file from your browser’s download list. If the browser asks, choose <b>Keep</b>.</li>' +
          '<li>On the blue box, click <b>More info</b>, then <b>Run anyway</b>.</li>' +
          '<li>Glance opens a welcome window. Select a word, tap <b>Ctrl</b>. That’s it: no permissions to set up. (Prefer Alt? Right-click the Glance icon by the clock, then Key to tap.)</li></ol>' +
          '<div class="callme"><p><b>Stuck anywhere? I’ll set it up with you.</b> A short video call and you’ll be reading in a few minutes.</p>' +
          '<a class="btn sun" target="_blank" rel="noopener" href="' + CAL + '">Book a free setup call with Majid</a>' +
          '<p class="tip">Or email <a href="mailto:readwithglance@gmail.com">readwithglance@gmail.com</a>.</p></div>' +
          '<form method="dialog"><button class="btn ghost">Got it</button></form></div>';
        document.body.appendChild(dlg);
      }
      if (dlg.showModal && !dlg.open) dlg.showModal();
    }
  }
})();
