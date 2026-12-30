// Glance's reading pages: tap a word on a phone, or select it and tap Option or Ctrl on a computer.
// Every word is sent, with the text around it, to GlanceAI's server, which stores none of it. Answers written in the page are only the backup.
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

  // How many live answers this visitor has left today. The server counts them; this only shows its number.
  var MOST = 60, day = new Date().toISOString().slice(0, 10), left = null; try { var was = (sessionStorage.getItem('left') || '').split(' '); if (was[0] === day && was[1]) left = +was[1] } catch (e) {}
  function count(v, n) {
    if (n != null) { left = n; try { sessionStorage.setItem('left', day + ' ' + n) } catch (e) {} }
    var P = window.GlancePro; if (P && !opt.ours) { v.n.textContent = P.key() ? 'Glance Pro' : P.left() + ' of ' + P.day + ' free words left today'; v.n.hidden = false; return }
    v.n.textContent = left === null ? 'You get ' + MOST + ' live answers a day' : left ? left + ' of ' + MOST + ' live answers left today' : 'No live answers left today'; v.n.hidden = false;
    var a = el('a', '', 'Download Glance'); a.href = opt.foot ? opt.foot[2] : '#get'; v.g.replaceChildren('Want more? The app on your computer gives you unlimited words, free for your first 7 days. ', a);
  }
  function close() {
    if (on) { on.setAttribute('aria-expanded', 'false'); on = null } if (clean) { clean(); clean = null }
    job++; if (stop) { stop.abort(); stop = null } timers.forEach(clearTimeout); timers = []; card.hidden = press.hidden = ask.hidden = true;
  }
  function place(e, r) { e.style.left = Math.max(12, Math.min(r.left - 14, document.documentElement.clientWidth - e.offsetWidth - 12)) + scrollX + 'px'; e.style.top = r.bottom + scrollY + 10 + 'px' }
  function glide(y) { if (Math.abs(y) > 2) scrollBy({ top: y, behavior: calm.matches ? 'auto' : 'smooth' }) }
  function draw(r, word) {
    var f = el('span', 'face'), m = el('p', 'm'), s = el('p', 's'), g = el('p', 'from'); f.setAttribute('aria-hidden', 'true'); f.innerHTML = GlanceAI.svg({ state: 'idle', size: '100%', id: 'cf' });
    m.append(el('span', 'wait')); m.setAttribute('aria-live', 'polite'); s.hidden = true;
    var a = el('a', '', opt.foot ? opt.foot[1] : 'See the app'); a.href = opt.foot ? opt.foot[2] : '#get'; g.append(opt.foot ? opt.foot[0] + ' ' : 'Glance does this in your own books and PDFs. ', a);
    var b = el('b', 'word', word); var n = el('p', 'left'); n.hidden = true; card.replaceChildren(f, n, b, m, s, g); card.hidden = true; void card.offsetWidth; card.hidden = false; press.hidden = ask.hidden = true;
    if (!small()) place(card, r); else card.style.left = card.style.top = '';
    var v = { m: m, s: s, b: b, g: g, n: n, fit: function () { if (small()) { var top = card.offsetHeight + 24, o = r.bottom - (innerHeight - top); if (o > 0) glide(Math.min(o, r.top - 90)) } else { var b = parseFloat(card.style.top) - scrollY + card.offsetHeight + 14 - innerHeight; if (b > 0) glide(Math.min(b, r.top - 70)) } } };
    count(v); return v;
  }
  function fill(v, text) {
    if (/^\s*C(h|hu|hun|hunk|hunk:.*)?$/.test(text)) return ''; text = text.replace(/^\s*Chunk:.*\n+/, '');
    var i = text.indexOf(L), a = (i < 0 ? text : text.slice(0, i)).trim(), b = i < 0 ? '' : text.slice(i + L.length).trim();
    a = a.replace(/\*/g, ''); var k = a.search(/[.!?] +(?=[“‘"A-Z])/); if (/\b(Mr|Mrs|Ms|Dr|St)\.$/.test(a.slice(0, k + 1))) k = -1;
    if (a) { v.m.replaceChildren(el('b', '', k < 0 ? a : a.slice(0, k + 1))); if (k > 0) v.m.append(el('span', 'more', a.slice(k + 2))) }
    v.s.hidden = !b; if (b) { b = b.replace(/\*/g, ''); v.s.replaceChildren(el('i', '', 'In this sentence'), ' ', el('span', 'p', b)) }
    return b ? a + '\n' + L + ' ' + b : a;
  }
  function keep(word, text) {
    if (!words.some(function (w) { return w[0].toLowerCase() === word.toLowerCase() })) { words.push([word, text.split('\n')[0]]); if (opt.onWord) opt.onWord(words) }
    if (!sent && window.glanceSend) { sent = true; glanceSend('demo') }
  }
  var used = false; // true when this network's live answers are finished for today
  // o: { t, c, k: 1 when Glance should also find the chunk, chunk: called with it, back: shows a written answer and returns true }
  async function live(v, o, my, again) {
    var key = (o.k || 0) + o.t + '|' + o.c, full = memo[key]; if (full) { if (o.chunk) o.chunk(full); fill(v, full); v.fit(); return }
    if (used && o.back && await o.back()) return; if (my !== job) return;
    var P = window.GlancePro; if (P && !o.o && !again) { if (!P.word()) { v.m.textContent = P.done(); count(v); var mo = el('button', 'more-words', 'Get more words'); mo.type = 'button'; mo.onclick = function () { P.words(function () { if (my === job) live(v, o, my) }) }; v.m.append(' ', mo); v.fit(); return } count(v) }
    var c = stop = new AbortController(), late = setTimeout(function () { c.abort() }, o.sure ? 7000 : 20000), buf = '', shown = '', told = false; full = '';
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: c.signal, body: JSON.stringify({ t: o.t, c: o.c, s: opt.source, k: o.k, o: o.o, h: o.h, l: window.GlancePro && GlancePro.key() }) });
      if (!r.ok) { var j = await r.json().catch(function () { return {} }); if (/^(daily_limit|web_done)$/.test(j.error)) { used = true; count(v, 0) } throw Object.assign(new Error(j.message || ''), { say: j.message, wait: r.status === 502 || j.error === 'busy' || j.error === 'upstream' }) }
      var h = r.headers.get('x-glance-remaining'); if (h !== null && h !== '') count(v, +h);
      var rd = r.body.getReader(), dec = new TextDecoder();
      for (;;) {
        var x = await rd.read(); buf += x.done ? '\n' : dec.decode(x.value, { stream: true }); var n;
        while ((n = buf.indexOf('\n')) >= 0) { var line = buf.slice(0, n).trim(); buf = buf.slice(n + 1); if (line.indexOf('data:') === 0 && line.slice(5).trim() !== '[DONE]') try { var d = JSON.parse(line.slice(5)).choices[0].delta.content; if (d) full += d } catch (e) {} }
        if (my !== job) return; if (o.chunk && !told && /^\s*Chunk:.*\n/.test(full)) { told = true; o.chunk(full) } if (full.trim()) shown = fill(v, full) || shown; if (x.done) break;
      }
      if (!shown) throw Object.assign(new Error(''), { wait: true, say: 'Glance is busy right now. Try again in a minute.' }); memo[key] = full; keep(v.b.textContent, shown); v.fit();
    } catch (e) {
      if (my !== job) return; clearTimeout(late); if (o.back && await o.back()) return; if (my !== job) return;
      if ((e.wait || !e.say) && !again) { await new Promise(function (k) { setTimeout(k, 3000) }); if (my === job) return live(v, o, my, true); return } if (window.GlancePro && !o.o) { GlancePro.back(); count(v) } v.m.textContent = e.say || 'Glance couldn’t get an answer. Check your internet and try again.'
    } finally { clearTimeout(late) }
  }
  // Teachers say it well: words come in chunks. If the word is part of one, underline and explain the whole chunk.
  var chunker = null;
  function getChunker() { return chunker || (chunker = new Promise(function (ok, no) { if (window.GlanceChunks) return ok(GlanceChunks); var c = document.createElement('script'); c.src = 'js/chunks.js'; c.onload = function () { ok(GlanceChunks) }; c.onerror = function () { chunker = null; no() }; document.head.append(c) }).then(function (g) { return g.load().then(function () { return g }) })) }
  function span(p, a, b) { var w = document.createTreeWalker(p, 4), n, i = 0, g = document.createRange(), on = false; while ((n = w.nextNode())) { var e = i + n.data.length; if (!on && a < e) { g.setStart(n, a - i); on = true } if (on && b <= e) { g.setEnd(n, b - i); return g } i = e } }
  function underline(p, parts) { if (!window.Highlight || !CSS.highlights) return; CSS.highlights.set('chunk', new (Function.prototype.bind.apply(Highlight, [null].concat(parts.map(function (x) { return span(p, x[0], x[1]) }).filter(Boolean))))()); clean = function () { CSS.highlights.delete('chunk') } }
  // Where Glance's chunk ("take ... into account") sits around the tapped word: [[from, to], ...] or null.
  function locate(text, at, len, line) {
    var W = line.toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) || []; if (W.length < 2 || W.length > 8) return null;
    var T = [], re = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu, a = Math.max(0, at - 160), m, me = -1, s = text.slice(a, at + len + 160); while ((m = re.exec(s))) { var f = a + m.index; if (f <= at && at < f + m[0].length) me = T.length; T.push([f, f + m[0].length, m[0].toLowerCase().replace(/’/g, "'")]) }
    // Glance may write "come" where the text says "came", so the first word may differ a little on the second try.
    var best = null; for (var loose = 0; loose < 2 && !best; loose++) for (var i = Math.max(0, me - 14); i <= me; i++) { var h = [], q = i; for (var n = 0; n < W.length; n++) { var top = n ? Math.min(T.length, q + 8) : i + 1; while (q < top && T[q][2] !== W[n] && !(loose && !n && T[q][2][0] === W[0][0] && Math.abs(T[q][2].length - W[0].length) < 4)) q++; if (q >= top) break; h.push(q++) } if (h.length === W.length && h.indexOf(me) >= 0 && (!best || h[h.length - 1] - h[0] < best[best.length - 1] - best[0])) best = h }
    if (!best) return null; var parts = []; best.forEach(function (n, q) { if (q && n === best[q - 1] + 1) parts[parts.length - 1][1] = T[n][1]; else parts.push([T[n][0], T[n][1]]) }); return parts;
  }
  // Paragraphs that came with the page are ours, so the server may keep the answer for the next reader. Pasted text and people's own files never count.
  var ours = new Map(); document.querySelectorAll('[data-p]').forEach(function (p) { ours.set(p, p.textContent) });
  function isOurs(p) { return ours.get(p) === p.textContent || !!(opt.ours && p.closest('#view')) ? 1 : undefined }
  // Very simple words have a ready answer, so nobody spends a live one on "house".
  var easy = null; function simple() { return easy || (easy = fetch('data/simple-words.txt').then(function (r) { if (!r.ok) throw 0; return r.text() }).then(function (t) { return new Map(t.split('\n').map(function (l) { return l.split('|') })) }).catch(function () { easy = null; return new Map() })) }
  // w: the marked word with a written answer, if there is one.
  function lookup(v, p, t, at, my, w) {
    var full = p.textContent, cut = Math.max(0, at - 420), one = /^[\p{L}\p{N}’'-]+$/u.test(t), alone = null;
    function show(parts) {
      if (clean) { clean(); clean = null } if (alone) { alone.remove(); alone = null } if (!parts) { v.b.textContent = t; return }
      v.b.textContent = parts.map(function (x) { return full.slice(x[0], x[1]).replace(/\s+/g, ' ') }).join(' … '); underline(p, parts); alone = el('button', 'one', 'Only “' + t + '”'); alone.type = 'button'; v.g.before(alone);
      alone.addEventListener('click', function (e) { e.stopPropagation(); if (stop) stop.abort(); show(null); v.s.hidden = true; v.m.replaceChildren(el('span', 'wait')); live(v, { t: t, c: around(full, at, t.length) }, ++job) });
    }
    var saved = w && w.dataset.m ? w.dataset.m + (w.dataset.s ? '\n' + L + ' ' + w.dataset.s : '') : '';
    // Our own modern line under an old text, and our written meaning, keep the live answer right.
    var plain = p.nextElementSibling, notes = [plain && plain.matches('.plain') ? 'Modern version: ' + plain.textContent.trim() : '', w && w.dataset.m ? t + ' means: ' + w.dataset.m : ''].filter(Boolean).join(' ').slice(0, 500);
    async function back() {
      if (saved) { show(null); keep(t, fill(v, saved)); v.fit(); return true } if (!opt.saved || !one) return false;
      try { var k = await getChunker().then(function (g) { return g.find(full, at, t.length) }), a = k && opt.saved[k.text.toLowerCase()]; if (my !== job) return true; if (a) { show(k.parts); keep(k.show, fill(v, a)); v.fit(); return true } } catch (e) {} return false;
    }
    function go(my) {
      if (!one) return live(v, { t: t, c: around(full, at, t.length), o: isOurs(p), back: back, sure: !!saved }, my);
      var c = full.slice(cut, at) + '⟦' + full.slice(at, at + t.length) + '⟧' + full.slice(at + t.length, at + t.length + 420);
      return live(v, { t: t, c: c, k: 1, o: isOurs(p), h: notes || undefined, back: back, sure: !!saved, chunk: function (x) { var m = /^\s*Chunk:\s*(.*)/.exec(x); show(m && locate(full, at, t.length, m[1])) } }, my);
    }
    // A ready answer comes first and costs nothing. The button asks Glance live.
    function ready(text) {
      keep(t, fill(v, text)); if (!used) { var b = alone = el('button', 'one', 'Ask Glance live'); b.type = 'button'; v.g.before(b); b.addEventListener('click', function (e) { e.stopPropagation(); b.remove(); alone = null; v.s.hidden = true; v.m.replaceChildren(el('span', 'wait')); go(++job) }) } v.fit();
    }
    if (saved) return ready(saved); if (!one) return go(my);
    return (async function () {
      var a = null; try { a = (await simple()).get(t.toLowerCase()); if (a && await getChunker().then(function (g) { return g.find(full, at, t.length) })) a = null } catch (e) {}
      if (my !== job) return; return a ? ready(a) : go(my);
    })();
  }
  // The word's own paragraph, cut to the part around it.
  function around(full, at, len) { return full.length < 900 ? full : full.slice(Math.max(0, at - 420), at + len + 420) }

  function openWord(w) {
    timers.forEach(clearTimeout); timers = []; var r = w.getClientRects(); r = r[r.length - 1]; var t = w.textContent.replace(/\s+/g, ' '), p = w.closest('[data-p]'), full = p.textContent, g = document.createRange(); g.setStart(p, 0); g.setEndBefore(w); var at = g.toString().length, v = draw(r, t);
    v.fit(); lookup(v, p, t, at, job, w);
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
    var v = draw(p.r, p.t.length > 60 ? p.t.slice(0, 58) + '…' : p.t); v.fit();
    if (p.t.length > 300) { v.m.textContent = 'That’s a long piece. Select a word or one sentence.'; return true }
    lookup(v, p.p, p.t, p.at + p.off, job, hit); return true;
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
