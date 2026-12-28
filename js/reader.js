// Glance's reading pages: tap a word on a phone, or select it and tap Option or Ctrl on a computer.
// Saved answers sit in the page. Any other word is sent, with the text around it, to GlanceAI's server, which stores none of it.
(function () {
  var API = (/^(localhost|127\.)/.test(location.hostname) ? '' : 'https://glance-api.readwithglance.workers.dev') + '/v1/web', L = 'In this sentence:';
  var mac = /Mac/.test(navigator.platform) && !navigator.maxTouchPoints, touch = matchMedia('(pointer: coarse)').matches, KEY = mac ? 'Alt' : 'Control';
  var small = function () { return innerWidth <= 640 }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (touch) document.documentElement.classList.add('touch');
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e };
  var card = el('div', 'gcard'), ask = el('button', 'ask'), press = el('div', 'press'); card.hidden = ask.hidden = press.hidden = true;
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Glance card'); ask.type = 'button'; ask.setAttribute('aria-label', 'Explain the selected word'); press.setAttribute('aria-hidden', 'true');
  ask.innerHTML = GlanceAI.svg({ state: 'idle', size: '100%', id: 'ask' }); document.body.append(card, ask, press);
  var on = null, clean = null, job = 0, stop = null, timers = [], taught = 0, alone = false, sent = false, words = [], memo = {}, opt = { source: document.title };

  function close() {
    if (on) { on.setAttribute('aria-expanded', 'false'); on = null } if (clean) { clean(); clean = null }
    job++; if (stop) { stop.abort(); stop = null } timers.forEach(clearTimeout); timers = []; card.hidden = press.hidden = ask.hidden = true;
  }
  function place(e, r) { e.style.left = Math.max(12, Math.min(r.left - 14, document.documentElement.clientWidth - e.offsetWidth - 12)) + scrollX + 'px'; e.style.top = r.bottom + scrollY + 10 + 'px' }
  function glide(y) { if (Math.abs(y) > 2) scrollBy({ top: y, behavior: calm.matches ? 'auto' : 'smooth' }) }
  // The line of the page the word sits in: [before, word, after].
  function quote(full, at, len) {
    if (len > 60) return null; var a, b, verse = full.indexOf('\n') >= 0;
    if (verse) { a = full.lastIndexOf('\n', at - 1) + 1; b = full.indexOf('\n', at + len); if (b < 0) b = full.length; return [full.slice(a, at), full.slice(at, at + len), full.slice(at + len, b)] }
    var pre = full.slice(Math.max(0, at - 260), at), post = full.slice(at + len, at + len + 260), m, re = /[.!?][”’"]?\s+(?=[“‘"A-Z])/g, cut = 0; while (m = re.exec(pre)) if (!/\b(Mr|Mrs|Ms|Dr|St)\.\s+$/.test(pre.slice(0, re.lastIndex))) cut = re.lastIndex;
    pre = pre.slice(cut); m = /[.!?][”’"]?(?=\s|$)/.exec(post); if (m && !/\b(Mr|Mrs|Ms|Dr|St)\.$/.test(post.slice(0, m.index + 1))) post = post.slice(0, m.index + m[0].length);
    if (pre.length > 62) pre = '…' + pre.slice(-60).replace(/^\S*\s/, ''); if (post.length > 62) post = post.slice(0, 60).replace(/\s\S*$/, '') + '…'; return [pre, full.slice(at, at + len), post];
  }
  // *word* in an answer becomes a marked word.
  function marked(e, t) { t.split('*').forEach(function (x, n, all) { if (x) e.append(n % 2 && n < all.length - 1 ? el('mark', '', x) : x) }); return e }
  function draw(r, word, q) {
    var f = el('span', 'face'), m = el('p', 'm'), s = el('p', 's'), g = el('p', 'from'); f.setAttribute('aria-hidden', 'true'); f.innerHTML = GlanceAI.svg({ state: 'idle', size: '100%', id: 'cf' });
    m.append(el('span', 'wait')); m.setAttribute('aria-live', 'polite'); s.hidden = true;
    var a = el('a', '', opt.foot ? opt.foot[1] : 'See the app'); a.href = opt.foot ? opt.foot[2] : '#get'; g.append(opt.foot ? opt.foot[0] + ' ' : 'Glance does this in your own books and PDFs. ', a);
    card.replaceChildren(f, el('b', 'word', word), m, s, g); card.hidden = true; void card.offsetWidth; card.hidden = false; press.hidden = ask.hidden = true;
    if (!small()) place(card, r); else card.style.left = card.style.top = '';
    return { m: m, s: s, q: q, fit: function () { if (small()) { var top = card.offsetHeight + 24, o = r.bottom - (innerHeight - top); if (o > 0) glide(Math.min(o, r.top - 90)) } else { var b = parseFloat(card.style.top) - scrollY + card.offsetHeight + 14 - innerHeight; if (b > 0) glide(Math.min(b, r.top - 70)) } } };
  }
  function fill(v, text) {
    var i = text.indexOf(L), a = (i < 0 ? text : text.slice(0, i)).trim(), b = i < 0 ? '' : text.slice(i + L.length).trim();
    a = a.replace(/\*/g, ''); var k = a.search(/[.!?] +(?=[“‘"A-Z])/); if (/\b(Mr|Mrs|Ms|Dr|St)\.$/.test(a.slice(0, k + 1))) k = -1;
    if (a) { v.m.replaceChildren(el('b', '', k < 0 ? a : a.slice(0, k + 1))); if (k > 0) v.m.append(el('span', 'more', a.slice(k + 2))) }
    v.s.hidden = !b; if (b) { v.s.replaceChildren(el('i', '', v.q ? 'In this sentence' : L)); if (v.q) { var q = el('span', 'q'); q.append(v.q[0], el('u', '', v.q[1]), v.q[2]); v.s.append(q, el('i', 'to', 'it means')) } v.s.append(marked(el('span', 'p'), b)) }
    return b ? a + '\n' + L + ' ' + b : a;
  }
  function keep(word, text) {
    if (!words.some(function (w) { return w[0].toLowerCase() === word.toLowerCase() })) { words.push([word, text.split('\n')[0]]); if (opt.onWord) opt.onWord(words) }
    if (!sent && window.glanceSend) { sent = true; glanceSend('demo') }
  }
  async function live(v, text, context, my, again) {
    var k = text + '|' + context; if (memo[k]) { fill(v, memo[k]); v.fit(); return }
    var c = stop = new AbortController(), late = setTimeout(function () { c.abort() }, 20000), full = '', buf = '', shown = '';
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: c.signal, body: JSON.stringify({ t: text, c: context, s: opt.source }) });
      if (!r.ok) { var j = await r.json().catch(function () { return {} }); throw Object.assign(new Error(j.message || ''), { say: j.message, wait: r.status === 502 || j.error === 'busy' || j.error === 'upstream' }) }
      var rd = r.body.getReader(), dec = new TextDecoder();
      for (;;) {
        var x = await rd.read(); buf += x.done ? '\n' : dec.decode(x.value, { stream: true }); var n;
        while ((n = buf.indexOf('\n')) >= 0) { var line = buf.slice(0, n).trim(); buf = buf.slice(n + 1); if (line.indexOf('data:') === 0 && line.slice(5).trim() !== '[DONE]') try { var d = JSON.parse(line.slice(5)).choices[0].delta.content; if (d) full += d } catch (e) {} }
        if (my !== job) return; if (full.trim()) shown = fill(v, full); if (x.done) break;
      }
      if (!full.trim()) throw Object.assign(new Error(''), { wait: true, say: 'Glance is busy right now. Try again in a minute.' }); memo[k] = full; keep(text, shown); v.fit();
    } catch (e) { if ((e.wait || !e.say) && !again && my === job) { clearTimeout(late); await new Promise(function (k) { setTimeout(k, 3000) }); if (my === job) return live(v, text, context, my, true); return } if (my === job) v.m.textContent = e.say || 'Glance couldn’t get an answer. Check your internet and try again.' }
    finally { clearTimeout(late) }
  }
  // The word's own paragraph, cut to the part around it.
  function around(full, at, len) { return full.length < 900 ? full : full.slice(Math.max(0, at - 420), at + len + 420) }

  function openWord(w) {
    timers.forEach(clearTimeout); timers = []; var r = w.getClientRects(); r = r[r.length - 1]; var t = w.textContent.replace(/\s+/g, ' '), p = w.closest('[data-p]'), full = p.textContent, g = document.createRange(); g.setStart(p, 0); g.setEndBefore(w); var at = g.toString().length, v = draw(r, t, quote(full, at, w.textContent.length));
    if (w.dataset.m) { keep(t, fill(v, w.dataset.m + (w.dataset.s ? '\n' + L + ' ' + w.dataset.s : ''))); v.fit(); return }
    v.fit(); live(v, t, around(full, at, t.length), job);
  }
  function tapWord(w) {
    if (w === on) return close(); close(); getSelection().removeAllRanges(); on = w; w.setAttribute('aria-expanded', 'true');
    if (touch || taught > 0 || calm.matches) return openWord(w);
    taught++; var k = el('span', 'key', mac ? '⌥ Option' : 'Ctrl'); press.replaceChildren('Now tap', k); press.classList.remove('down'); press.hidden = false; place(press, w.getBoundingClientRect());
    timers = [setTimeout(function () { press.classList.add('down') }, 1300), setTimeout(function () { openWord(w) }, 1500)];
  }
  function picked() {
    var s = getSelection(); if (!s.rangeCount || s.isCollapsed) return null; var g = s.getRangeAt(0), n = g.startContainer, p = (n.nodeType === 1 ? n : n.parentElement).closest('[data-p]');
    var t = s.toString().replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); if (!p || !t) return null;
    var pre = document.createRange(); pre.setStart(p, 0); pre.setEnd(g.startContainer, g.startOffset); var raw = g.toString(), off = raw.search(/[\p{L}\p{N}]/u), q = g.getClientRects(); return { off: Math.max(0, off), len: raw.replace(/[^\p{L}\p{N}]+$/gu, '').length - Math.max(0, off), p: p, t: t, r: q[q.length - 1] || g.getBoundingClientRect(), at: pre.toString().length };
  }
  function explain() {
    var p = picked(); if (!p) { if (on && card.hidden) openWord(on); return false }
    close(); var hit = null; p.p.querySelectorAll('.w[data-m]').forEach(function (w) { if (w.textContent.replace(/\s+/g, ' ').toLowerCase() === p.t.toLowerCase()) hit = hit || w });
    var v = draw(p.r, p.t.length > 60 ? p.t.slice(0, 58) + '…' : p.t, quote(p.p.textContent, p.at + p.off, p.len)); v.fit();
    if (hit) { keep(p.t, fill(v, hit.dataset.m + (hit.dataset.s ? '\n' + L + ' ' + hit.dataset.s : ''))); v.fit(); return true }
    if (p.t.length > 300) { v.m.textContent = 'That’s a long piece. Select a word or one sentence.'; return true }
    live(v, p.t, around(p.p.textContent, p.at, p.t.length), job); return true;
  }
  // The word under a finger or a click, for text that has no marks.
  function wordAt(x, y) {
    var n, o; if (document.caretPositionFromPoint) { var c = document.caretPositionFromPoint(x, y); if (!c) return; n = c.offsetNode; o = c.offset } else if (document.caretRangeFromPoint) { var q = document.caretRangeFromPoint(x, y); if (!q) return; n = q.startContainer; o = q.startOffset }
    if (!n || n.nodeType !== 3) return; var s = n.data, a = o, b = o, ok = /[\p{L}\p{N}’'-]/u; while (a > 0 && ok.test(s[a - 1])) a--; while (b < s.length && ok.test(s[b])) b++; if (a === b) return;
    var g = document.createRange(); g.setStart(n, a); g.setEnd(n, b); var r = g.getBoundingClientRect(); if (x < r.left - 6 || x > r.right + 6 || y < r.top - 10 || y > r.bottom + 10) return; return g;
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.gcard, .ask')) return; var w = e.target.closest('.w'); if (w) return tapWord(w);
    var p = touch && e.target.closest('[data-p]'), g = p && getSelection().isCollapsed && wordAt(e.clientX, e.clientY);
    if (g) { close(); var t = g.toString(); if (t.length < 3) return; var s = getSelection(); s.removeAllRanges(); s.addRange(g); explain(); return }
    if (!(e.detail > 1)) { if (!card.hidden && getSelection().isCollapsed || on) close() }
  });
  document.addEventListener('selectionchange', function () { if (touch) return; clearTimeout(ask.t); ask.t = setTimeout(function () { var p = picked(); if (!p) { ask.hidden = true; return } if (!card.hidden) return; ask.hidden = false; place(ask, { left: (p.r.left + p.r.right) / 2 - 10, bottom: p.r.bottom - 4 }) }, 240) });
  ask.addEventListener('pointerdown', function (e) { e.preventDefault() }); ask.addEventListener('click', explain);
  document.addEventListener('pointerdown', function (e) { alone = false; if (!touch && !e.target.closest('.gcard, .ask, .w')) close() });
  document.addEventListener('keydown', function (e) { alone = e.key === KEY && !e.repeat && !e.shiftKey && !e.metaKey; if (e.key === 'Escape') close(); var w = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.w'); if (w) { e.preventDefault(); tapWord(w) } });
  document.addEventListener('keyup', function (e) { if (e.key === KEY && alone) { e.preventDefault(); explain() } alone = false });
  addEventListener('blur', function () { alone = false }); var vw = innerWidth; addEventListener('resize', function () { if (innerWidth !== vw) { vw = innerWidth; close() } });
  document.querySelectorAll('.w').forEach(function (w) { w.setAttribute('aria-expanded', 'false') });
  document.querySelectorAll('[data-key]').forEach(function (k) { k.textContent = mac ? '⌥ Option' : 'Ctrl' });

  // The paper scene leans a little towards the pointer, or as you scroll on a phone.
  var deep = document.querySelector('.deep'); if (deep && !calm.matches) {
    var cam = deep.querySelector('.cam'), tx = 0, ty = 0, x = 0, y = 0, run = 0, step = function () { x += (tx - x) * .08; y += (ty - y) * .08; cam.style.setProperty('--mx', x.toFixed(3)); cam.style.setProperty('--my', y.toFixed(3)); run = Math.abs(tx - x) + Math.abs(ty - y) > .004 ? requestAnimationFrame(step) : 0 }, go = function () { if (!run) run = requestAnimationFrame(step) };
    if (touch) addEventListener('scroll', function () { var r = deep.getBoundingClientRect(); if (r.bottom > 0) { ty = Math.max(-1, Math.min(1, (r.top - 160) / 260)); tx = ty * .7; go() } }, { passive: true });
    else addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; go() }, { passive: true });
  }
  // On phones the download button sends the link to a computer instead.
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) { var sc = document.createElement('script'); sc.src = 'js/send.js'; document.body.append(sc) }

  // "Words you looked up", with a copy button. Lives only in this tab.
  var mine = document.querySelector('.mine');
  if (mine) {
    var ul = mine.querySelector('ul'), btn = mine.querySelector('button'); opt.onWord = function (ws) { mine.hidden = false; var w = ws[ws.length - 1], li = el('li'); li.append(el('b', '', w[0]), ': ' + w[1]); ul.append(li) };
    btn.addEventListener('click', function () { navigator.clipboard.writeText(words.map(function (w) { return w[0] + ': ' + w[1] }).join('\n')).then(function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy the list' }, 1800) }) });
  }
  window.GlanceReader = { set: function (o) { Object.assign(opt, o) }, close: close };
})();
