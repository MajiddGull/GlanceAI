// "Got something harder?" A paper bookmark at the side of our book pages. It opens by itself once, right after the
// reader's third word (when the card is closed again) or at the end of the text, and never comes back once it is closed.
// The pasted text goes to read.html through this tab only and is removed as soon as it is open there.
(function () {
  if (!window.GlanceReader || !document.querySelector('[data-p]')) return;
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e };
  var css = el('style'); css.textContent =
    '.bring{position:fixed;right:0;top:50%;z-index:30;width:324px;transform:translate(calc(100% - 52px),-50%);color:#2B2117;font:400 17px/1.45 Nunito,system-ui,sans-serif}' +
    '.bring.open{transform:translate(-22px,-50%)}.bring .in{position:relative;background:#FFFBF2;border-radius:16px;padding:26px 24px 20px;box-shadow:0 0 0 1px rgba(43,33,23,.12),0 24px 60px rgba(60,40,10,.26);visibility:hidden}.bring.open .in{visibility:visible}' +
    '.bring .tab{position:absolute;left:0;top:50%;width:52px;height:226px;margin-top:-113px;padding:0 0 22px;border:0;background:#F5D34A;color:#2B2117;cursor:pointer;clip-path:polygon(0 0,100% 0,100% 100%,50% 90%,0 100%);font:800 16px/1 Nunito,system-ui,sans-serif}.bring .tab span{writing-mode:vertical-rl;transform:rotate(180deg)}.bring.open .tab{display:none}' +
    '.bring h2{margin:0 34px 8px 0;font:400 25px/1.2 "Young Serif",Georgia,serif;color:#2B2117}.bring p{margin:0}.bring .chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 12px}.bring .chips button{min-height:44px;padding:0 14px;border:0;border-radius:22px;background:#F3E9D2;color:#2B2117;font:700 15px Nunito,system-ui,sans-serif;cursor:pointer}.bring .chips [aria-pressed=true]{background:#F5D34A}' +
    '.bring textarea{display:block;width:100%;height:104px;padding:12px 14px;border:1px solid #9A8B73;border-radius:12px;background:#fff;color:#2B2117;font:400 17px/1.45 Literata,Georgia,serif;resize:none}.bring textarea::placeholder{color:#6A5C4A;opacity:1}.bring .go{width:100%;min-height:50px;margin-top:12px;border:0;border-radius:25px;background:#2B2117;color:#FFF7E2;font:800 17px Nunito,system-ui,sans-serif;cursor:pointer}' +
    '.bring .pdf{display:flex;align-items:center;justify-content:center;min-height:44px;color:#2B2117;font-weight:700}.bring .safe{font-size:13.5px;line-height:1.4;color:#5A4D3E}.bring .x{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;color:#2B2117;font:400 26px/1 Nunito,sans-serif;cursor:pointer}.bring :focus-visible{outline:3px solid #C98F0A;outline-offset:2px}.bring .err{color:#A5301A;font-weight:700}.bring .err:empty{display:none}' +
    '.bring .try{display:none;width:100%;min-height:46px;margin-top:14px;border:0;border-radius:23px;background:#2B2117;color:#FFF7E2;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer}.bring.peek{width:268px}.bring.peek.open{transform:translate(-14px,-50%)}.bring.peek .in{padding:22px 20px 18px}.bring.peek h2{font-size:21px}.bring.peek .try{display:block}.bring.peek :is(.chips,textarea,.go,.pdf,.safe){display:none}' +
    '@media(prefers-reduced-motion:no-preference){.bring{transition:transform .42s cubic-bezier(.22,1,.36,1)}}@media(max-width:1180px){.bring{display:none}.bring.open,.bring.peek.open{display:block;left:12px;right:12px;top:auto;bottom:12px;width:auto;max-width:440px;margin:0 auto;transform:none}}@media print{.bring{display:none!important}}';
  document.head.append(css);
  var box = el('aside', 'bring'), tab = el('button', 'tab'), inn = el('div', 'in'), x = el('button', 'x', '×'), h = el('h2'), p = el('p'), chips = el('div', 'chips'), t = el('textarea'), err = el('p', 'err'), go = el('button', 'go', 'Make it easy'), more = el('button', 'try', 'Try my own page'), pdf = el('a', 'pdf', 'Or open a PDF'), safe = el('p', 'safe', 'When you tap a word, the text around it is sent to get the meaning. We don’t keep it.');
  box.setAttribute('aria-label', 'Read your own page'); tab.type = x.type = more.type = go.type = 'button'; tab.append(el('span', '', 'Got something harder?')); x.setAttribute('aria-label', 'Close'); t.setAttribute('aria-label', 'Your text'); err.setAttribute('role', 'status'); pdf.href = 'read.html';
  var K = [['Work email', 'Paste the email you’ve read three times.'], ['Contract', 'Paste the part you were going to skip.'], ['Research paper', 'Paste the first paragraph. That’s where most people stop.'], ['News', 'Paste the paragraph that lost you.']];
  t.placeholder = 'Paste the part that beats you.';
  K.forEach(function (k) { var b = el('button', '', k[0]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { [].forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', c === b) }); t.placeholder = k[1]; t.focus() }; chips.append(b) });
  inn.append(x, h, p, more, chips, t, err, go, pdf, safe); box.append(tab, inn); document.body.append(box);
  var done = false, n = 0, seen = {}, card = document.querySelector('.gcard');
  function words(a, b) { h.textContent = a; p.textContent = b }
  words('Got something harder?', 'This works on your own pages too. What have you been putting off?');
  function open(a, b) { if (a) words(a, b); done = true; box.classList.toggle('peek', !!a); box.classList.add('open') }
  function shut() { done = true; box.classList.remove('open') }
  more.onclick = function () { box.classList.remove('peek'); t.focus({ preventScroll: true }) };
  tab.onclick = function () { open(); t.focus({ preventScroll: true }) }; x.onclick = function () { shut(); tab.focus({ preventScroll: true }) };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.contains(document.activeElement)) shut() });
  go.onclick = function () {
    var v = t.value.trim(); if (v.length < 20) { err.textContent = 'Paste at least one sentence first.'; t.focus(); return }
    try { sessionStorage.setItem('glance-bring', v.slice(0, 200000)) } catch (e) { err.textContent = 'This browser didn’t let me carry the text over. Paste it on the next page.' }
    if (window.glanceSend) glanceSend('bring'); location.href = 'read.html';
  };
  // Third word: they've just seen it work. Wait until the card is closed, so nothing covers the answer.
  if (card) new MutationObserver(function () {
    var b = card.querySelector('.word'), w = b && b.textContent.toLowerCase(); if (!card.hidden) { if (w && !seen[w]) { seen[w] = 1; n++ } return }
    if (n >= 3 && !done) setTimeout(function () { if (!done && card.hidden) open('That’s ' + (n < 10 ? ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n - 3] : n) + ' hard words, and you’re still on the page.', 'Now try it on something you’ve been putting off.') }, 500);
  }).observe(card, { attributes: true, attributeFilter: ['hidden'], childList: true });
  // The end of the text: they made it. Only for people who really used it.
  var last = [].slice.call(document.querySelectorAll('main [data-p]')).pop();
  if (last && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting && n && !done && card.hidden) open('You got to the end.', 'Most people never do. So what’s the one you’ve been avoiding?') }).observe(last);
})();
