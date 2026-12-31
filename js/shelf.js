// Your own books in the browser. The book, your notes and your place stay in this browser (IndexedDB) and are never uploaded.
// Only a word you tap, the lines around it and the book's title are sent to get its meaning.
(function () {
  'use strict';
  var API = (/^(localhost|127\.)/.test(location.hostname) ? '' : 'https://glance-api.readwithglance.workers.dev') + '/v1/web';
  var $ = function (s) { return document.querySelector(s) }, el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
  var count = function (n) { if (window.glanceSend) glanceSend(n) };

  // ---- where books are kept ----
  var db = new Promise(function (ok, no) { var r = indexedDB.open('glance-books', 1); r.onupgradeneeded = function () { ['books', 'shelf', 'pens', 'words'].forEach(function (s) { r.result.createObjectStore(s) }) }; r.onsuccess = function () { ok(r.result) }; r.onerror = function () { no(r.error) } });
  db.catch(function () {});
  function run(store, mode, f, from) { return (from || db).then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = function () { ok(q && q.result) }; t.onerror = t.onabort = function () { no(t.error) } }) }) }
  // Some browsers never answer when asked for the kept books. Reading waits three seconds, then goes on without them.
  var patience = new Promise(function (ok, no) { setTimeout(no, 3000) }); patience.catch(function () {});
  function soon() { return Promise.race([db, patience]) }
  var get = function (s, k) { return run(s, 'readonly', function (o) { return o.get(k) }, soon()).catch(function () { return null }) };
  var put = function (s, k, v) { return run(s, 'readwrite', function (o) { return o.put(v, k) }) };
  // The first time, a case opens at the law desk, and a PDF at the desk picked on read.html.
  var desk = document.body.dataset.desk || ''; try { desk = desk || localStorage.getItem('gl-scene') || '' } catch (e) {}
  var prefs = {}; try { prefs = JSON.parse(localStorage.getItem('glance-look') || '{}') } catch (e) {}

  var classics = [], mine = [], frame = null, ready = false, waiting = [], opened = false, now = null;
  function list() { return run('shelf', 'readonly', function (o) { return o.getAll() }, soon()).catch(function () { return [] }).then(function (l) { mine = l.sort(function (a, b) { return b.when - a.when }) }) }
  var picture = function (e) { return e.cover || (/^my-/.test(e.id) ? '' : 'reader/covers/' + e.id + '.webp') };

  // ---- the shelf ----
  function book(e, tag) {
    var b = el('button', 'bk'), c = el('span', 'cv'), i = el('img'); b.type = 'button'; i.src = picture(e); i.alt = ''; i.loading = 'lazy'; i.width = 600; i.height = 880; c.append(i); b.append(c, el('span', 'nm', e.title), el('small', '', tag)); b.dataset.id = e.id;
    b.onclick = function () { b.classList.add('wait'); read(e, c) }; if (!/^my-/.test(e.id)) b.onpointerenter = function () { b.onpointerenter = null; warm(); fetch('reader/books/' + e.id + '.bin', { priority: 'low' }).catch(function () {}) }; return b;
  }
  function draw() {
    var a = $('#yours'), g = $('#free'); $('#mine').hidden = !mine.length; a.replaceChildren();
    mine.forEach(function (e) {
      var w = el('div', 'one'), x = el('button', 'off', 'Remove'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + e.title + ' from this browser');
      x.onclick = function () { if (x.textContent === 'Remove') { x.textContent = 'Remove for good?'; setTimeout(function () { x.textContent = 'Remove' }, 4000); return } Promise.all(['shelf', 'books', 'pens', 'words'].map(function (s) { return run(s, 'readwrite', function (o) { return o.delete(e.id) }) })).then(list).then(draw) };
      w.append(book(e, e.read >= 1 ? 'Finished' : Math.floor((e.read || 0) * 100) + '% read'), x); a.append(w);
    });
    if (g.dataset.full || !classics.length) return; g.dataset.full = 1; g.replaceChildren(); classics.forEach(function (e) { g.append(book(e, e.author)) });
  }

  // ---- the reader, on top of the page ----
  function warm() { if (frame) return; frame = el('iframe'); frame.id = 'reader'; frame.title = 'Your book'; frame.allow = 'clipboard-write; autoplay'; frame.src = 'reader/index.html'; document.body.append(frame) }
  function when(f) { warm(); if (ready) f(); else waiting.push(f) }
  function show() { document.querySelectorAll('.bk.wait').forEach(function (b) { b.classList.remove('wait') }); frame.classList.add('on'); document.documentElement.classList.add('reading'); frame.contentWindow.focus() }
  function hide() { opened = false; frame.classList.remove('on'); document.documentElement.classList.remove('reading'); if (history.state && history.state.book) history.back() }
  function seen(id) { var n = document.querySelector('.bk[data-id="' + CSS.escape(id) + '"] .cv'); if (!n) return null; var r = n.getBoundingClientRect(); return r.width > 10 && r.top > -60 && r.bottom < innerHeight + 120 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null }
  function read(e, from) {
    if (opened) return; opened = true; now = e; count(/^my-/.test(e.id) ? 'bring' : 'pdf'); var r = from && from.getBoundingClientRect(); history.pushState({ book: 1 }, '');
    Promise.all([get('shelf', e.id), get('words', e.id)]).then(function (x) { when(function () { frame.contentWindow.Reader.open({ entry: Object.assign(desk && !prefs.chosen ? { place: desk } : {}, x[0] || e, { cover: new URL(picture(x[0] || e), location.href).href }), from: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null, prefs: prefs, words: x[1] || [], win: true, back: 'Close' }) }) });
  }
  window.readBook = read;
  function add(file) { if (opened) return; if (window.GlancePro && !GlancePro.room(mine.filter(function (e) { return /^my-/.test(e.id) && e.id !== 'my-carlill' }).length, function () { add(file) })) return; opened = true; count('bring'); history.pushState({ book: 1 }, ''); when(function () { show(); frame.contentWindow.Reader.add({ win: true, blob: file }) }) }
  addEventListener('popstate', function () { if (opened && frame) { var R = frame.contentWindow.Reader; if (R.isOpen()) R.close(); else hide() } });

  // ---- what the reader asks for ----
  window.readerCall = async function (m) {
    switch (m.cmd) {
      case 'loaded': ready = true; waiting.splice(0).forEach(function (f) { f() }); return null;
      case 'ready': show(); return true;
      case 'load': return get('books', m.id);
      case 'store': {
        var e = Object.assign({}, m.entry, { cover: m.cover });
        try { await put('books', e.id, m.book); await put('shelf', e.id, e) } catch (x) { throw Object.assign(new Error(), { say: 'This browser has no room for the book, or is in private mode.' }) }
        now = e; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); return e;
      }
      case 'keep': { var k = Object.assign({}, m.entry); if (!/^my-/.test(k.id)) delete k.cover; put('shelf', k.id, k).catch(function () {}); return null }
      case 'pens': return get('pens', m.id);
      case 'penKeep': put('pens', m.id, m.pens).catch(function () {}); return null;
      case 'prefs': prefs = m.prefs; try { localStorage.setItem('glance-look', JSON.stringify(prefs)) } catch (e) {} return null;
      case 'copy': try { await navigator.clipboard.writeText(m.text) } catch (e) {} return null;
      case 'picture': return shot(m);
      case 'explain': explain(m); return null;
      case 'action': open('install.html', '_blank'); return null;
      case 'leaving': await list(); draw(); return seen(m.id);
      case 'closed': hide(); await list(); draw(); if (m.error) { $('#err').textContent = m.error } return null;
    }
    return null;
  };
  async function shot(m) {
    var b = await (await fetch(m.png)).blob(), f = new File([b], m.name + '.png', { type: 'image/png' });
    if (m.copy) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); return true } catch (e) { return false } }
    if (matchMedia('(hover: none)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return true } catch (e) { return false } }
    var a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href) }, 9000); return true;
  }
  var stop = null, told = false, unspend = function (m) { if (window.GlancePro && /^my-/.test(m.id) && m.id !== 'my-carlill') GlancePro.back() };
  async function explain(m) {
    var say = function (o) { o.job = m.job; frame.contentWindow.Reader.answer(o) }, c = m.around || m.sentence, full = '', buf = ''; if (stop) stop.abort(); stop = new AbortController(); var late = setTimeout(function () { stop.abort() }, 20000), me = stop;
    if (!told) { told = true; count('demo') }
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: me.signal, body: JSON.stringify({ t: m.word, c: c.slice(0, 990), s: (m.title + (m.author ? ' by ' + m.author : '')).slice(0, 118), o: /^my-/.test(m.id) ? undefined : 1, l: window.GlancePro && GlancePro.key() }) });
      if (!r.ok) { unspend(m); var j = await r.json().catch(function () { return {} }), done = /^(daily_limit|web_done)$/.test(j.error); say({ error: j.message || 'Glance couldn’t get an answer. Try again.', action: done ? 'Get the app' : undefined }); return }
      var rd = r.body.getReader(), dec = new TextDecoder();
      for (;;) {
        var x = await rd.read(); buf += x.done ? '\n' : dec.decode(x.value, { stream: true }); var n;
        while ((n = buf.indexOf('\n')) >= 0) { var line = buf.slice(0, n).trim(); buf = buf.slice(n + 1); if (line.indexOf('data:') === 0 && line.slice(5).trim() !== '[DONE]') try { var d = JSON.parse(line.slice(5)).choices[0].delta.content; if (d) full += d } catch (e) {} }
        if (full.trim()) say({ text: full, done: false }); if (x.done) break;
      }
      if (!full.trim()) unspend(m); if (!full.trim()) return say({ error: 'Glance is busy right now. Try again in a minute.' });
      var w = { w: m.word, m: full.replace(/\*/g, ''), s: m.sentence }; say({ text: full, done: true, saved: w });
      var l = (await get('words', m.id)) || []; l = l.filter(function (y) { return y.w.toLowerCase() !== w.w.toLowerCase() || y.s !== w.s }); l.unshift(w); put('words', m.id, l.slice(0, 2000)).catch(function () {});
    } catch (e) { unspend(m); if (me === stop) say({ error: 'Glance couldn’t get an answer. Check your internet and try again.' }) } finally { clearTimeout(late) }
  }

  // read-your-book.html#dracula opens that book
  function byName() { var b = /^#([a-z-]+)$/.exec(location.hash), c = b && classics.find(function (x) { return x.id === b[1] }); if (c) { history.replaceState(null, '', location.pathname); read(c, null) } }

  // read-your-book.html#bring takes the PDF that was just opened on read.html
  function brought() {
    if (location.hash !== '#bring') return; history.replaceState(null, '', location.pathname);
    var r = indexedDB.open('glance-hand', 1); r.onupgradeneeded = function () { r.result.createObjectStore('file') };
    r.onsuccess = function () { var t = r.result.transaction('file', 'readwrite'), s = t.objectStore('file'), q = s.get('now'); s.clear(); t.oncomplete = function () { r.result.close(); if (q.result) add(q.result) } };
  }

  // ---- hands ----
  var input = $('#file'); $('#pick').onclick = function () { input.click() }; $('#paste').onclick = function () { add() };
  input.onchange = function () { var f = input.files[0]; input.value = ''; if (f) add(f) };
  addEventListener('dragover', function (e) { if (e.dataTransfer && [].slice.call(e.dataTransfer.types).indexOf('Files') >= 0) e.preventDefault() });
  addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) { e.preventDefault(); add(f) } });
  // The free books are written in the page, so they show at once. Your own books join them when the browser hands them over.
  var baked = $('#classics'), books = baked ? Promise.resolve(JSON.parse(baked.textContent)) : fetch('reader/classics.json').then(function (r) { return r.json() });
  books.then(function (c) { classics = c; draw() }).catch(function () {}).then(list).then(function () { draw(); byName(); brought(); addEventListener('hashchange', byName) });
  addEventListener('load', function () { setTimeout(warm, 1200) });
  var v = $('#film'); if (v && matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); v.controls = true }
})();
