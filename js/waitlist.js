// Shown to phones and Linux (send.js marks them "not-mac"): announces Windows and offers to email the download link.
// Sends one email address, the OS family and the ?ref= tag to the Glance server. Nothing is stored in the browser.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('not-mac')) return;
  var acts = document.querySelector('.hero .acts');
  if (!acts) return;

  var ua = navigator.userAgent;
  var os = /Windows/.test(ua) ? 'windows' : /Android/.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || window.GLANCE_MOBILE ? 'ios' : /Linux/.test(ua) ? 'linux' : 'other';
  var onWin = os === 'windows';
  var src = '';
  try { var q = new URLSearchParams(location.search).get('ref') || ''; if (/^[a-z0-9_-]{1,24}$/i.test(q)) src = q.toLowerCase(); } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '.wl{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:start;margin:4px 0 18px;padding:18px 20px;border-radius:18px;background:var(--sheet,#fffaf0);border:1px solid var(--line,#eadfca);max-width:560px}' +
    '.wl-key{position:relative;width:64px;height:64px;border-radius:14px;background:#fff;box-shadow:inset 0 -4px 0 #e6dcc8,0 1px 0 #0001;font:800 20px Nunito,system-ui,sans-serif;color:#2b2117;overflow:hidden}' +
    '.wl-key span{position:absolute;inset:0;display:grid;place-items:center;animation:wlk 4.8s ease-in-out infinite}' +
    '.wl-key span+span{animation-delay:-2.4s}' +
    '@keyframes wlk{0%,40%{transform:translateY(0);opacity:1}50%,90%{transform:translateY(-110%);opacity:0}91%{transform:translateY(110%);opacity:0}100%{transform:translateY(0);opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.wl-key span{animation:none}.wl-key span+span{display:none}}' +
    '.wl-h{margin:0;font:400 22px/1.15 "Young Serif",Georgia,serif}' +
    '.wl-p{margin:6px 0 12px;font-size:15.5px;line-height:1.45;color:var(--ink2,#5a4d3d)}' +
    '.wl-h{color:var(--ink,#2b2117)}' + '.wl kbd{font:800 13px Nunito,system-ui,sans-serif;padding:1px 7px;border-radius:6px;background:#fff;box-shadow:inset 0 -2px 0 #e6dcc8;color:#2b2117}' +
    '.wl form{display:flex;gap:8px;flex-wrap:wrap}' +
    '.wl input[type=email]{flex:1 1 200px;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid var(--line,#d9ccb4);background:#fff;font:600 16px Nunito,system-ui,sans-serif;color:#2b2117}' +
    '.wl input[type=email]:focus-visible{outline:3px solid var(--sun,#F5D34A);outline-offset:1px}' +
    '.wl .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.wl button{min-height:46px;padding:0 18px;border:0;border-radius:12px;background:var(--sun,#F5D34A);color:#2B2117;box-shadow:inset 0 -3px 0 var(--sun2,#E9B92E);font:800 15.5px Nunito,system-ui,sans-serif;cursor:pointer}' +
    '.wl button:disabled{opacity:.6;cursor:default}' +
    '.wl-fine{margin:8px 0 0;font-size:13px;color:var(--ink2,#6a5c4a)}' +
    '.wl-err{color:#a1361b}' +
    '.wl-done .wl-h b{background:var(--sun,#F5D34A);padding:0 6px;border-radius:6px}' +
    '@media (max-width:520px){.wl{grid-template-columns:1fr;gap:12px}.wl-key{width:52px;height:52px;font-size:17px}}';
  document.head.appendChild(css);

  var BTN = os === 'linux' ? 'Tell me about Linux' : 'Email me the link';
  var box = document.createElement('div');
  box.className = 'wl';
  box.id = 'windows';
  box.innerHTML =
    '<div class="wl-key" aria-hidden="true"><span>⌥</span><span>Ctrl</span></div>' +
    '<div class="wl-body">' +
      '<p class="wl-h">' + (os === 'linux' ? 'Glance runs on Windows and Mac' : 'Glance is now on Windows') + '</p>' +
      '<p class="wl-p">' + (os === 'linux' ? 'Not on Linux yet. Leave your email and I’ll write once if it comes.' : 'Select a word, tap <kbd>Ctrl</kbd>, get the meaning in your sentence. On your phone right now? Leave your email and I’ll send you the download link for your PC or Mac.') + '</p>' +
      '<form novalidate><input type="email" name="email" required autocomplete="email" placeholder="you@email.com" aria-label="Your email">' +
      '<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">' + BTN + '</button></form>' +
      '<p class="wl-fine" aria-live="polite">One email, then your address is deleted. No newsletter.</p>' +
    '</div>';

  acts.insertAdjacentElement('beforebegin', box);   // the waitlist comes first; "I have a Mac" sits under it

  // The nav button points here too, instead of "Send to Mac".
  var navBtn = document.querySelector('nav a[href*="workers.dev/dl"]');
  if (navBtn) { var n = navBtn.cloneNode(false); n.href = '#windows'; n.removeAttribute('role'); n.textContent = os === 'linux' ? 'Linux list' : 'Get the link'; navBtn.replaceWith(n); }

  var form = box.querySelector('form'), input = form.email, btn = form.querySelector('button'), fine = box.querySelector('.wl-fine');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { fine.textContent = 'That email doesn’t look right. Check it and try again.'; fine.classList.add('wl-err'); input.focus(); return; }
    btn.disabled = true; btn.textContent = 'Saving…'; fine.classList.remove('wl-err');
    var URL_ = 'https://glance-api.readwithglance.workers.dev/waitlist';
    var payload = JSON.stringify({ email: email, os: os, s: src, hp: form.hp.value });
    // Plain-text body: a "simple" request, so strict browsers and blockers don't stop it at a preflight check.
    fetch(URL_, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: payload })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .catch(function (err) {
        if (err && err.error) throw err;  // the server answered (bad email etc.)
        // Network or browser blocked the reply: send it as a beacon instead.
        if (navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([payload], { type: 'text/plain' }))) return { ok: true };
        throw err;
      })
      .then(function (j) {
        box.classList.add('wl-done');
        var spot = os === 'linux' ? 'You’re on the list' : 'Done. Check your inbox soon';
        box.querySelector('.wl-body').innerHTML =
          '<p class="wl-h">' + spot + '</p>' +
          '<p class="wl-p">I’ll email ' + email.replace(/[<>&"]/g, '') + ' ' + (os === 'linux' ? 'once if Glance comes to Linux.' : 'the download link. Know someone who reads a lot on a PC? Send them Glance.') + '</p>' +
          '<form><button type="button" class="wl-share">Share Glance</button></form>';
        var share = box.querySelector('.wl-share'), link = 'https://readwithglance.app/?ref=wl-share';
        share.addEventListener('click', function () {
          if (navigator.share) navigator.share({ title: 'Glance for Windows and Mac', text: 'Select a word, tap one key, get the meaning in your sentence:', url: link }).catch(function () {});
          else if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { share.textContent = 'Link copied'; });
        });
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = BTN;
        fine.textContent = err && err.error === 'email' ? 'That email doesn’t look right. Check it and try again.' : 'Couldn’t save that just now. Please try again in a minute.';
        fine.classList.add('wl-err');
      });
  });
})();
