// Opens a PDF or pasted text inside this tab. The file is read by the browser and never uploaded.
(function () {
  var drop = document.querySelector('.drop'), view = document.getElementById('view'), tools = document.querySelector('.tools'); if (!drop) return;
  var $ = function (s) { return document.querySelector(s) }, file = $('#file'), area = drop.querySelector('textarea'), err = drop.querySelector('.err'), touch = document.documentElement.classList.contains('touch');
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e };
  var hard = null, doc = null, mode = 'page', io = null, turn = 0, pages = [], name = '', ours = false, slug = '', kept = null, how = $('.how'), at = tools.querySelector('.at');
  var say = function (t) { err.textContent = t || '' };
  function loadHard() { return hard || (hard = fetch('data/hard-words.txt').then(function (r) { if (!r.ok) throw 0; return r.text() }).then(function (t) { return new Set(t.split('\n')) }).catch(function () { hard = null; return new Set() })) }

  // One paragraph; hard words become buttons.
  function para(text, set) {
    var p = el('p', 't'), re = /[\p{L}]+(?:[’'-][\p{L}]+)*/gu, m, i = 0; p.dataset.p = '';
    while ((m = re.exec(text))) { var w = m[0], l = w.toLowerCase(), name = /^\p{Lu}/u.test(w) && m.index > 0 && !/[.!?:“"]\s*$/.test(text.slice(0, m.index)); if (l.length < 4 || l === 'readwithglance' || name || !set.has(l)) continue; p.append(text.slice(i, m.index)); var b = el('span', 'w', w); b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-expanded', 'false'); p.append(b); i = m.index + w.length }
    p.append(text.slice(i)); return p;
  }
  function start(title) {
    turn++; GlanceReader.close(); GlanceReader.set({ ours: ours, source: title, foot: ['Glance does this in most apps on your computer.', 'Get Glance', '#get'] }); name = title; tools.querySelector('b').textContent = title; view.replaceChildren(); drop.hidden = true; tools.hidden = false; document.body.classList.add('open'); at.textContent = ''; tools.querySelector('.asbook').hidden = !(slug || kept); pages = []; if (io) io.disconnect();
    tools.querySelector('.mode').hidden = !doc; tools.scrollIntoView({ block: 'start' }); if (window.glanceSend) glanceSend('demo'); return turn;
  }
  async function showText(paras, title) {
    var my = start(title), set = await loadHard(); if (my !== turn) return; var s = el('div', 'sheet'); view.append(s);
    for (var i = 0; i < paras.length; i++) { s.append(para(paras[i], set)); if (i % 60 === 59) { await new Promise(function (r) { setTimeout(r) }); if (my !== turn) return } }
  }
  function split(t) { t = t.replace(/\r/g, ''); var a = /\n\s*\n/.test(t) ? t.split(/\n\s*\n/) : t.split('\n'); return a.map(function (x) { return x.replace(/\s+/g, ' ').trim() }).filter(Boolean) }

  // PDF text comes as loose pieces; put the lines and paragraphs back together.
  function paragraphs(items) {
    var lines = [], cur = null;
    items.forEach(function (it) { if (typeof it.str !== 'string') return; var y = it.transform[5], h = Math.abs(it.height || it.transform[3]) || 10; if (!cur) cur = { t: '', y: y, h: h, x: it.transform[4], e: 0 }; cur.t += it.str; if (it.str.trim()) { cur.h = h; cur.e = it.transform[4] + it.width } if (it.hasEOL) { if (cur.t.trim()) lines.push(cur); cur = null } }); if (cur && cur.t.trim()) lines.push(cur);
    var wide = lines.map(function (l) { return l.e - l.x }).sort(function (a, b) { return a - b })[Math.floor(lines.length * .8)] || 0, out = [], prev = null;
    lines.forEach(function (l) {
      var gap = prev ? prev.y - l.y : 0, fresh = !prev || gap > prev.h * 1.9 || gap < -prev.h || Math.abs(prev.h - l.h) > 2 || (prev.e - prev.x < wide * .8 && /[.!?:”"]$/.test(prev.t.trim())); var t = l.t.replace(/\s+/g, ' ').trim();
      if (fresh) out.push(t); else { var k = out.length - 1; out[k] = /\p{Ll}-$/u.test(out[k]) && /^\p{Ll}/u.test(t) ? out[k].slice(0, -1) + t : out[k] + ' ' + t } prev = l;
    }); return out;
  }
  var lib = null; function pdfjs() { return lib || (lib = import(new URL('vendor/pdfjs/pdf.min.mjs', document.baseURI).href).then(function (m) { m.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', document.baseURI).href; return m }).catch(function (e) { lib = null; throw e })) }

  // The same file in the book reader. It is handed over inside this browser and taken out again at once.
  function asBook(f) { var r = indexedDB.open('glance-hand', 1); r.onupgradeneeded = function () { r.result.createObjectStore('file') }; r.onerror = function () { openPDF(f) }; r.onsuccess = function () { var t = r.result.transaction('file', 'readwrite'); t.objectStore('file').put(f, 'now'); t.onerror = t.onabort = function () { openPDF(f) }; t.oncomplete = function () { r.result.close(); location.href = 'read-your-book.html#bring' } } }
  function mine(f) { ours = false; from = 1; slug = ''; if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { say('This isn’t a PDF. For an EPUB or a text file, use the book reader below.'); return } kept = f; if (how && how.showModal) how.showModal(); else openPDF(f) }
  if (how) { how.querySelectorAll('[data-how]').forEach(function (b) { b.addEventListener('click', function () { how.close(); if (b.dataset.how === 'book') asBook(kept); else openPDF(kept) }) }); how.querySelector('.no').addEventListener('click', function () { how.close() }); how.addEventListener('click', function (e) { if (e.target === how) how.close() }) }
  var tick = 0; addEventListener('scroll', function () { if (tick || !doc || mode !== 'page' || tools.hidden) return; tick = requestAnimationFrame(function () { tick = 0; where() }) }, { passive: true });
  function where() { var k = view.children, a = 0, z = k.length - 1, y = innerHeight * .45; while (a < z) { var m = (a + z) >> 1; if (k[m].getBoundingClientRect().bottom < y) a = m + 1; else z = m } if (k.length) at.textContent = (a + 1) + ' of ' + k.length }
  var from = 1;
  function letGo(d) { try { d.loadingTask.destroy() } catch (e) {} }
  async function openPDF(f) {
    say('Opening…');
    try {
      var P = await pdfjs(), d = await P.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; if (doc) letGo(doc); doc = d; mode = touch || innerWidth < 700 ? 'text' : 'page'; say(''); await show(f.name.replace(/\.pdf$/i, ''));
    } catch (e) { say(e && e.name === 'PasswordException' ? 'This PDF has a password. Save a copy without it, then open that.' : 'This file didn’t open. Check that it’s a PDF, or paste the text instead.') }
  }
  async function show(title) {
    var P = await pdfjs(), my = start(title); tools.querySelector('.mode').textContent = mode === 'page' ? 'Text only' : 'Real pages'; tools.querySelector('.marks').hidden = mode === 'page'; document.body.classList.toggle('wide', mode === 'page');
    if (mode === 'text') {
      var set = await loadHard(), s = el('div', 'sheet'), any = false; view.append(s);
      for (var i = from; i <= doc.numPages; i++) { var t = await (await doc.getPage(i)).getTextContent(); if (my !== turn) return; paragraphs(t.items).forEach(function (x) { if (/^\d{1,4}$/.test(x)) return; any = true; s.append(para(x, set)) }) }
      if (!any) s.append(el('p', '', 'These pages are pictures, so there’s no text to tap here. The Glance app can read scanned pages on a Mac or Windows computer.')); return;
    }
    var first = (await doc.getPage(1)).getViewport({ scale: 1 }), W = Math.min(view.clientWidth, 1000);
    io = new IntersectionObserver(function (es) { es.forEach(function (x) { var p = x.target.pg; if (x.isIntersecting) paint(p); else if (p.done) wipe(p) }) }, { rootMargin: '1400px 0px' });
    for (var n = 1; n <= doc.numPages; n++) { var e = el('div', 'pg'); e.style.width = W + 'px'; e.style.aspectRatio = first.width + ' / ' + first.height; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Page ' + n); e.pg = { n: n, e: e, W: W, my: my }; view.append(e); io.observe(e) }
    if (from > 1 && view.children[from - 1]) { view.children[from - 1].style.scrollMarginTop = '84px'; view.children[from - 1].scrollIntoView({ behavior: 'instant' }) }
    where();
    async function paint(p) {
      if (p.busy || p.done) return; p.busy = true;
      try {
        var g = await doc.getPage(p.n), v = g.getViewport({ scale: p.W / g.getViewport({ scale: 1 }).width }), dpr = Math.min(devicePixelRatio || 1, 2), c = el('canvas'), t = el('div', 'tl'); if (p.my !== turn) return;
        p.e.style.aspectRatio = v.width + ' / ' + v.height; c.width = v.width * dpr; c.height = v.height * dpr; await g.render({ canvas: c, viewport: v, transform: [dpr, 0, 0, dpr, 0, 0] }).promise;
        var tc = await g.getTextContent(); t.dataset.p = ''; t.style.setProperty('--total-scale-factor', v.scale); t.style.setProperty('--scale-factor', v.scale); p.e.replaceChildren(c, t); await new P.TextLayer({ textContentSource: tc, container: t, viewport: v }).render();
        t.querySelectorAll('br').forEach(function (b) { b.before(' ') }); if (!tc.items.some(function (i) { return i.str && i.str.trim() })) p.e.append(el('div', 'none', 'This page is a picture, so its words can’t be selected here. The Glance app can read scanned pages on your computer.')); p.done = true;
      } catch (e) { p.e.replaceChildren(el('div', 'none', 'This page couldn’t be drawn.')) } finally { p.busy = false }
    }
    function wipe(p) { p.done = false; p.e.replaceChildren() }
  }
  $('#pick').addEventListener('click', function () { file.click() }); file.addEventListener('change', function () { if (file.files[0]) mine(file.files[0]); file.value = '' });
  $('#paste').addEventListener('click', function () { var t = area.value.trim(); ours = false; slug = ''; kept = null; if (t.length < 20) { say('Paste at least one sentence first.'); area.focus(); return } if (doc) { letGo(doc); doc = null } document.body.classList.remove('wide'); say(t.length > 200000 ? 'That’s very long, so only the first part is shown.' : ''); tools.querySelector('.marks').hidden = false; showText(split(t.slice(0, 200000)), 'Your text') });
  ['dragenter', 'dragover'].forEach(function (n) { document.addEventListener(n, function (e) { if (!drop.hidden) { e.preventDefault(); drop.classList.add('over') } }) });
  document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) drop.classList.remove('over') });
  document.addEventListener('drop', function (e) { drop.classList.remove('over'); if (drop.hidden) return; var f = e.dataTransfer.files[0]; if (f) { e.preventDefault(); mine(f) } });
  tools.querySelector('.mode').addEventListener('click', function () { mode = mode === 'page' ? 'text' : 'page'; show(name) });
  tools.querySelector('.marks').addEventListener('click', function () { var q = view.classList.toggle('quiet'); this.textContent = q ? 'Mark hard words' : 'Hide marks' });
  tools.querySelector('.asbook').addEventListener('click', function () { if (slug) location.href = 'read-your-book.html#' + slug; else if (kept) asBook(kept) });
  tools.querySelector('.shut').addEventListener('click', function () { turn++; GlanceReader.close(); if (io) io.disconnect(); if (doc) { letGo(doc); doc = null } view.replaceChildren(); tools.hidden = true; drop.hidden = false; document.body.classList.remove('wide', 'open'); scrollTo({ top: 0, behavior: 'instant' }); say('') });
  // read.html?try=chunks opens a short text to try chunks on.
  if (new URLSearchParams(location.search).get('try') === 'chunks') {
    ours = true;
    GlanceReader.set({ saved: {"put the meeting off": "Move something to a later time.\nIn this sentence: They moved the meeting to *another day* because it was raining hard.", "heavy rain": "A lot of rain falling fast. We say heavy rain, not strong rain.\nIn this sentence: It was *raining very hard*, so the meeting had to wait.", "made the best of": "Did as well as you can in a bad situation.\nIn this sentence: They weren’t happy, but they *did what they could*.", "make a decision": "Choose what to do. We make a decision, we don’t do one.\nIn this sentence: Before you *choose*, think about how other people feel.", "take everyone’s feelings into account": "Think about something before you decide.\nIn this sentence: *Think about how everyone feels* before you choose.", "change their minds": "Start to think or want something different.\nIn this sentence: People sometimes *decide differently later*, and that’s okay.", "bear in mind": "Remember something, because it matters.\nIn this sentence: *Remember* that a quick answer can bring many problems later.", "cause a lot of trouble": "Make many problems happen.\nIn this sentence: A quick answer can *bring many problems* later.", "a lot": "A large amount.\nIn this sentence: A quick answer can bring *many* problems later.", "in the long run": "After a long time, not right now.\nIn this sentence: A quick answer can bring many problems *later on*.", "ran out of": "Used all of something, so nothing is left.\nIn this sentence: She had *no time left*, so she stopped trying.", "gave up on": "Stopped trying, because you no longer think it will work.\nIn this sentence: She had no time left, so she *stopped working on* the plan.", "by the time": "When something happened, another thing was already done.\nIn this sentence: *When* he finally cancelled it, they had already lost a lot.", "called it off": "Cancelled something that was planned.\nIn this sentence: When he *cancelled it*, they had already lost a lot.", "paid a high price": "Lost or suffered a lot because of something.\nIn this sentence: They had already *lost a lot* because of the plan.", "high price": "A big cost. It isn’t always money.\nIn this sentence: The plan had already *cost them a lot*.", "as a matter of fact": "In fact. We say it to add something true, often a surprise.\nIn this sentence: *In fact*, everyone could already see how it would end.", "foregone conclusion": "A result that everyone can see before it happens.\nIn this sentence: Everyone *already knew how it would end*."} });
    showText(['Our team had to put the meeting off because of heavy rain. Nobody was happy about it, but we made the best of it.', 'Before you make a decision, take everyone’s feelings into account. People change their minds, and that’s fine. Bear in mind that a quick answer can cause a lot of trouble in the long run.', 'She ran out of time and gave up on the plan. By the time he called it off, they had already paid a high price for it. As a matter of fact, it was a foregone conclusion.'], 'Tap one word, see the whole chunk');
  }
  // Text carried over from the bookmark on our book pages (js/bring.js). Taken out of this tab at once.
  try { var brought = sessionStorage.getItem('glance-bring'); if (brought) { sessionStorage.removeItem('glance-bring'); area.value = brought; $('#paste').click() } } catch (e) {}
  // read.html?book=jane-eyre&page=12 opens one of our own free books.
  var q = new URLSearchParams(location.search), b = q.get('book');
  if (b && /^[a-z-]{3,60}$/.test(b)) {
    from = Math.max(1, parseInt(q.get('page'), 10) || 1); say('Opening the book…'); slug = b;
    fetch('pdf/' + b + '.pdf').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer() }).then(function (a) { ours = true; return openPDF({ name: b.replace(/-/g, ' ').replace(/(^|\s)(?!of\b|and\b)([a-z])/g, function (m, x, y) { return x + y.toUpperCase() }) + '.pdf', arrayBuffer: function () { return Promise.resolve(a) } }) }).catch(function () { say('This book didn’t open. Check your connection and load the page again.') });
  }
})();
