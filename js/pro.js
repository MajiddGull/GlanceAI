// Glance Pro on the website. Free: one file of your own, 15 words a day in your own files, one brief for Word.
// Nobody is thrown out in the middle of a page: the first time, "go on" is always there. Or pay, or talk to the founder.
// The licence key is kept in this browser only after you press "Turn on". It is sent with a question, so the server knows it is Pro.
(function () {
  'use strict';
  var API = (/^(localhost|127\.)/.test(location.hostname) ? '' : 'https://glance-api.readwithglance.workers.dev') + '/v1/web', DAY = 15, MORE = 10;
  var law = /case-brief/.test(location.pathname), india = /^Asia\/(Kolkata|Calcutta)$/.test((Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '');
  var buy = function (id) { return 'https://checkout.dodopayments.com/buy/' + id + '?quantity=1&redirect_url=https://readwithglance.app%2Fthanks.html&showDiscounts=false' };
  var YEAR = buy('pdt_0NtQqKVfIt24KbxbUsySQ'), MONTH = buy('pdt_0NtQqKcrmEMufJTSB6bkd'), CALL = 'https://calendly.com/maajidgull/30min?utm_source=site&utm_content=pro-' + (location.pathname.replace(/^\/|\.html$/g, '') || 'home');
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
  var count = function (n) { if (window.glanceSend) glanceSend(n) };
  var mem = {}, get = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {} } catch (e) { return mem[k] || {} } }, set = function (k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() };
  function used() { var u = get('glance-day'); return u.d === today() ? u : { d: today(), n: 0, more: 0 } }
  function key() { var p = get('glance-pro'); return p.key && !p.off ? p.key : undefined }
  function left() { var u = used(); return Math.max(0, DAY + (u.more ? MORE : 0) - u.n) }

  // ---- the card ----
  var box = null, then = null;
  function sheet(o) {
    if (!box) { box = el('dialog', 'pro'); box.addEventListener('click', function (e) { if (e.target === box) box.close() }); box.addEventListener('close', function () { document.documentElement.classList.remove('has-pro') }); document.body.append(box) }
    then = o.go || null; var h = el('h2', '', o.h), x = el('button', 'x', 'Close'); h.id = 'pro-h'; box.setAttribute('aria-labelledby', 'pro-h'); x.type = 'button'; x.onclick = function () { box.close() };
    var pay = el('section', 'pay'), sum = el('p', 'sum'), a = el('a', 'btn', 'Get Pro for a year'), m = el('a', '', india ? 'pay ₹299 a month' : 'pay $5 a month'), or = el('p', 'or', 'Or ');
    sum.append(el('b', '', india ? 'Under ₹7 a day' : '11 cents a day'), el('span', '', (india ? '₹2,499' : '$40') + ' once a year. Full refund within 14 days.'));
    var ul = el('ul'); (law ? ['Keep every case and contract you open', '500 words a day', 'Save every brief for Word'] : ['Keep every book and PDF you open', '500 words a day']).concat('The Glance app on Mac and Windows too').forEach(function (t) { ul.append(el('li', '', t)) });
    a.href = YEAR; m.href = MONTH; or.append(m); [a, m].forEach(function (b) { b.target = '_blank'; b.rel = 'noopener' }); pay.append(sum, ul, a, or);
    var talk = el('section', 'talk'), c = el('a', 'btn ghost', 'Book a free call'); c.href = CALL; c.target = '_blank'; c.rel = 'noopener'; c.addEventListener('click', function () { count('call') });
    talk.append(el('h3', '', 'Not ready to pay?'), el('p', '', 'Talk to Majid, who makes Glance. Say what you read and what gets in your way.'), c);
    var end = el('div', 'end'), k = el('button', 'lnk', 'I have a key'); k.type = 'button'; k.onclick = function () { keyBox(end) };
    if (o.free) { var f = el('button', 'lnk free', o.free); f.type = 'button'; f.onclick = function () { box.close(); o.onfree() }; end.append(f) } end.append(k);
    box.replaceChildren(x, h, el('p', 'why', o.p), pay, talk, end); document.documentElement.classList.add('has-pro'); if (!box.open) box.showModal(); box.scrollTop = 0; h.tabIndex = -1; h.focus({ preventScroll: true }); if (o.why) count('wall');
  }
  function keyBox(end) {
    var f = el('form', 'key'), l = el('label', '', 'Your key, from the email you got after paying'), i = el('input'), b = el('button', 'btn', 'Turn on Pro'), e = el('p', 'err'); i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; l.append(i); e.setAttribute('role', 'alert'); f.append(l, b, e); end.replaceChildren(f); i.focus();
    f.onsubmit = async function (v) { v.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = 'Checking…'; e.textContent = ''; var r = await turnOn(i.value.trim()); b.disabled = false; b.textContent = 'Turn on Pro'; if (r) { e.textContent = r; return } var g = then; box.close(); line(); if (g) g() };
  }
  // Returns nothing when Pro is on, or the reason why not.
  async function turnOn(k) {
    if (k.length < 8) return 'Paste the whole key from your email.';
    try { var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ l: k, q: 1 }) }), j = await r.json(); if (j.pro) { set('glance-pro', { key: k }); return '' } return j.message || 'This key isn’t active. Check that you copied all of it.' }
    catch (e) { return 'Glance couldn’t check the key. Check your internet and try again.' }
  }

  // ---- the three limits ----
  // Your own files. True when there is room for one more; if not, the card opens, and go() runs when the person may continue.
  function room(n, go) {
    var f = get('glance-free'); if (key() || n < (f.files ? 2 : 1)) return true;
    sheet({ why: 1, h: law ? 'Keep all your cases' : 'Keep all your books', go: go, p: 'Free keeps ' + (f.files ? 'two files' : 'one file') + ' of yours in this browser. Pro keeps them all.' + (f.files ? ' You can also remove a file, then open this one.' : ''), free: f.files ? '' : 'Open this one too, free', onfree: function () { var g = get('glance-free'); g.files = 1; set('glance-free', g); go() } }); return false;
  }
  // One word in your own file. True when it may be asked.
  function word() { if (key()) return true; var u = used(); if (!left()) return false; u.n++; set('glance-day', u); return true }
  // No answer came: the word is given back.
  function back() { var u = used(); if (!key() && u.n) { u.n--; set('glance-day', u) } }
  var DONE = 'That’s your ' + DAY + ' free words for today. You can still read, mark and write notes.';
  function done() { return used().more ? 'That’s all your free words for today. They come back tomorrow.' : DONE }
  function words(go) { var u = used(); sheet({ why: 1, h: u.more ? 'More words today' : 'You looked up ' + DAY + ' words', p: u.more ? 'Your free words come back tomorrow. Reading, marking and notes still work.' : 'You’re really reading. Reading, marking and notes still work.', go: go, free: u.more ? '' : 'Give me ' + MORE + ' more, free', onfree: function () { var v = used(); v.more = 1; set('glance-day', v); if (go) go() } }) }
  function brief(go) { var f = get('glance-free'); if (key()) return true; if (!f.brief) { f.brief = 1; set('glance-free', f); return true } sheet({ why: 1, h: 'Save every brief for Word', go: go, p: 'Your first one was free. This brief stays here, in your case file.' }); return false }
  function see() { sheet({ h: 'Glance Pro', p: law ? 'For people who read long cases every week.' : 'For people who read a lot.' }) }

  // ---- the line on the page ----
  function line() {
    document.querySelectorAll('[data-pro]').forEach(function (p) {
      var b = el('button', 'lnk', key() ? 'Turn it off here' : 'See Pro'); b.type = 'button'; b.onclick = key() ? function () { set('glance-pro', {}); line() } : see;
      p.replaceChildren(key() ? 'Glance Pro is on in this browser. ' : 'Free for one file and ' + DAY + ' words a day, with no account. ', b);
    });
  }

  // ---- the book reader's questions pass through here ----
  var base = window.readerCall, last = null, ownBook = function (id) { return /^my-/.test(id) && id !== 'my-carlill' };
  if (base) window.readerCall = async function (m) {
    var R = document.getElementById('reader'), again = null;
    if (m.cmd === 'explain' && ownBook(m.id) && !word()) { again = Object.assign({}, m); last = function () { window.readerCall(again) }; setTimeout(function () { R.contentWindow.Reader.answer({ job: m.job, error: done(), action: 'Get more words' }) }, 0); return null }
    if (m.cmd === 'action') { words(last || undefined); return null }
    if (m.cmd === 'brief' && !brief(function () { base(m) })) return false;
    return base(m);
  };
  line();
  window.GlancePro = { key: key, room: room, word: word, back: back, left: left, done: done, words: words, turnOn: turnOn, see: see, day: DAY };
})();
