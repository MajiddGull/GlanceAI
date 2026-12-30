// Read a contract line by line. The file is opened inside this tab and never uploaded. Only a line the reader taps is sent, to get its answer.
(function () {
  var $ = function (q) { return document.querySelector(q) }, B = document.body, desk = $('.deskp'), file = $('#cfile'), area = $('#ctext'), err = $('.deskp .err'), deed = $('.deed'), flags = $('.flags'), API = (/^(localhost|127\.)/.test(location.hostname) ? '' : 'https://glance-api.readwithglance.workers.dev') + '/v1/web', SAMPLE = JSON.parse($('#lease').textContent), W = JSON.parse($('#words').textContent), saved = {}, nx = $('#cnext'), rows = [], turn = 0, sent = 0;
  SAMPLE.forEach(function (x) { if (x.a) saved[x.q] = x.a });
  var F = [['Money', /\b(fees?|rent|pay(able|ment|s)?|charges?|interest|deposit|penalt(y|ies)|fine|deduct\w*|refund\w*|salary|compensation|liquidated damages|costs?)\b|[$€£₹]\s?\d/i], ['Ending it', /\b(terminat\w+|cancel\w*|notice period|expir\w+|forfeit\w*|breach|default|evict\w*|dismiss\w*)\b/i], ['Renews by itself', /\b(auto\w*[ -]renew\w*|automatically (renew|extend)\w*|successive (terms?|periods?)|deemed (renewed|accepted))\b/i], ['Who takes the blame', /\b(indemnif\w+|indemnity|hold harmless|liab(le|ility)|warrant(y|ies)|as is|at (your|its|his|her|their) own risk)\b/i], ['Rights you give up', /\b(waiv\w+|relinquish\w*|irrevocabl\w+|arbitrat\w+|jury|non-?compet\w*|competitors?|competing|exclusiv\w+|assign(s|ed|ment)?|perpetual\w*|confidential\w*|consents? to)\b/i], ['Dates and deadlines', /\b(within|at least|no later than|not later than|prior to|before)\b[^.]{0,40}\b(\d+|one|two|three|five|seven|ten|fourteen|fifteen|twenty|thirty|forty|sixty|ninety)[ -](\(\d+\) )?(business |working |calendar )?(hours?|days?|weeks?|months?)/i]];
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e }, say = function (t) { err.textContent = t || ''; err.hidden = !t };
  // One line per sentence, without cutting at "No. 4", "Inc." or "4.2".
  function lines(p) { p = p.replace(/\s+/g, ' ').trim(); var out = [], cur = ''; p.split(/(?<=[.;!?]["”’)]?)\s+(?=["“(]?[A-Z0-9(])/).forEach(function (s) { cur = cur ? cur + ' ' + s : s; if (/(\b(No|Nos|Inc|Ltd|Co|Corp|Mr|Mrs|Ms|Dr|St|Art|Sec|cl|para|v|vs|e\.g|i\.e|etc)\.|^\(?[\dA-Za-z]{1,3}[.)]|^\d+(\.\d+)+\.?)$/.test(cur)) return; out.push(cur); cur = '' }); if (cur) out.push(cur); return out }
  function build(paras, title) {
    turn++; rows = []; $('.nextl').append(nx); deed.replaceChildren(); flags.replaceChildren(); $('.top3 b').textContent = title; var n = 0, hit = F.map(function () { return [] });
    paras.forEach(function (p) { lines(p).forEach(function (s) {
      if (n >= 3000 || !/[A-Za-z\u00C0-\uFFFF]/.test(s)) return; n++; var head = s.length < 60 && !/[.;:,]$/.test(s) && s.split(' ').length < 9;
      if (head) { deed.append(el('p', 'ln head', s)); return }
      var b = el('button', 'ln', s); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); var f = []; F.forEach(function (x, i) { if (x[1].test(s)) { f.push(x[0]); hit[i].push(b) } }); if (f.length) b.dataset.f = f.join(', '); b.onclick = function () { tap(b) }; deed.append(b); rows.push(b) }) });
    F.forEach(function (x, i) { if (!hit[i].length) return; var b = el('button', '', x[0]), k = 0; b.type = 'button'; b.append(el('i', '', String(hit[i].length))); b.setAttribute('aria-label', x[0] + ', ' + hit[i].length + (hit[i].length === 1 ? ' line' : ' lines')); b.onclick = function () { var r = hit[i][k++ % hit[i].length]; go(r); if (!r.classList.contains('on')) tap(r) }; flags.append(b) });
    $('.first3').hidden = !flags.children.length; B.classList.add('hasopen'); $('.top3').scrollIntoView({ block: 'start' }); if (window.glanceSend) glanceSend('demo'); say('');
  }
  function go(r) { r.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  function tap(b) {
    if (b.nextSibling && b.nextSibling.className === 'easy') { if (b.nextSibling.contains(nx)) $('.nextl').append(nx); b.nextSibling.remove(); b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); return }
    var c = el('div', 'easy'), t = b.textContent; c.setAttribute('role', 'status'); c.append(el('small', '', b.dataset.f || 'In plain English')); var p = el('p', 'wait', 'Reading this line…'); c.append(p);
    var d = el('dl'); Object.keys(W).forEach(function (w) { if (new RegExp('\\b' + w.replace(/ /g, '\\s+') + '(s|es|d|ed|ing)?\\b', 'i').test(t) && d.children.length < 4) { var r = el('div'); r.append(el('dt', '', w), el('dd', '', W[w])); d.append(r) } }); if (d.children.length) c.append(d); if (rows.some(function (r) { return r !== b && r.dataset.f && !r.classList.contains('on') })) c.append(nx); else $('.nextl').append(nx);
    b.after(c); b.classList.add('on'); b.setAttribute('aria-expanded', 'true');
    if (b.ans || saved[t]) { put(p, b.ans || saved[t]); return } ask(b, p, 0);
  }
  function put(p, x) { p.className = ''; p.textContent = x }
  // A line can hold 300 letters at a time, so long ones go in up to three parts, cut at a comma.
  function parts(t) { var o = []; while (t.length > 298 && o.length < 2) { var h = t.slice(0, 298), k = Math.max(h.lastIndexOf('; '), h.lastIndexOf(', '), h.lastIndexOf(' or '), h.lastIndexOf(' and ')); if (k < 90) k = h.lastIndexOf(' '); if (k < 1) k = 297; o.push(t.slice(0, k + 1).trim()); t = t.slice(k + 1).trim() } if (t.length > 298) { o.push(t.slice(0, 298).replace(/\s+\S*$/, '')); o.cut = true } else if (t) o.push(t); return o }
  async function ask(b, p, again) {
    var my = turn, t = b.textContent, k = parts(t), all = [];
    try { for (var i = 0; i < k.length; i++) { var a = await one(k[i], k.length > 1 ? t.slice(0, 990) : ''); if (my !== turn) return; all.push(a); put(p, all.join(' ')) } if (k.cut) all.push('(This line is very long. The last part isn’t explained.)'); b.ans = all.join(' '); put(p, b.ans); if (!sent && window.glanceSend) { sent = 1; glanceSend('demo') } }
    catch (e) { if (my !== turn) return; if (e.wait && !again) { await new Promise(function (r) { setTimeout(r, 4000) }); if (my === turn && p.isConnected) return ask(b, p, 1); return } p.className = 'wait'; p.textContent = (all.length ? all.join(' ') + ' ' : '') + (e.say || 'Glance couldn’t get an answer. Tap the line again in a minute.') }
  }
  async function one(t, c) {
    var x = new AbortController(), late = setTimeout(function () { x.abort() }, 25000), full = '', buf = '';
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: x.signal, body: JSON.stringify({ t: t, c: c, s: 'a contract or legal text' }) });
      if (!r.ok) { var j = await r.json().catch(function () { return {} }); throw Object.assign(new Error(''), { say: j.message, wait: j.error === 'busy' || j.error === 'upstream' }) }
      var rd = r.body.getReader(), d = new TextDecoder();
      for (;;) { var q = await rd.read(), n; buf += q.done ? '\n' : d.decode(q.value, { stream: true }); while ((n = buf.indexOf('\n')) >= 0) { var l = buf.slice(0, n).trim(); buf = buf.slice(n + 1); if (l.indexOf('data:') === 0 && l.slice(5).trim() !== '[DONE]') try { full += JSON.parse(l.slice(5)).choices[0].delta.content || '' } catch (e) {} } if (q.done) break }
      full = full.replace(/\*/g, '').replace(/\s+/g, ' ').trim(); if (!full) throw new Error(''); return full;
    } finally { clearTimeout(late) }
  }
  // PDF text comes in loose pieces; put lines and paragraphs back together.
  function paragraphs(items) { var L = [], c = null; items.forEach(function (i) { if (typeof i.str !== 'string') return; var y = i.transform[5], h = Math.abs(i.height || i.transform[3]) || 10; if (!c) c = { t: '', y: y, h: h, x: i.transform[4], e: 0 }; c.t += i.str; if (i.str.trim()) { c.h = h; c.e = i.transform[4] + i.width } if (i.hasEOL) { if (c.t.trim()) L.push(c); c = null } }); if (c && c.t.trim()) L.push(c);
    var wide = L.map(function (l) { return l.e - l.x }).sort(function (a, b) { return a - b })[Math.floor(L.length * .8)] || 0, o = [], v = null; L.forEach(function (l) { var gap = v ? v.y - l.y : 0, t = l.t.replace(/\s+/g, ' ').trim(), fresh = !v || gap > v.h * 1.9 || gap < -v.h || Math.abs(v.h - l.h) > 2 || (v.e - v.x < wide * .8 && /[.!?:;”"]$/.test(v.t.trim())); if (fresh) o.push(t); else { var k = o.length - 1; o[k] = /\p{Ll}-$/u.test(o[k]) && /^\p{Ll}/u.test(t) ? o[k].slice(0, -1) + t : o[k] + ' ' + t } v = l }); return o }
  async function open(f) {
    if (/\.txt$/i.test(f.name)) { var x = await f.text(); return paste(x, f.name.replace(/\.txt$/i, '')) }
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { say('This isn’t a PDF. In Word, use Save as PDF, or copy the text and paste it here.'); return }
    say('Opening…'); var d = null;
    try { var P = await import(new URL('vendor/pdfjs/pdf.min.mjs', document.baseURI).href); P.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', document.baseURI).href; d = await P.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; var all = []; for (var i = 1; i <= Math.min(d.numPages, 150); i++) all = all.concat(paragraphs((await (await d.getPage(i)).getTextContent()).items).filter(function (x) { return !/^(page )?\d{1,4}( of \d+)?$/i.test(x) }));
      if (all.join('').length < 40) say('These pages are photos, so there’s no text to read here. The Glance app can read scanned pages on a Mac or Windows computer.'); else build(all, f.name.replace(/\.pdf$/i, ''));
    } catch (e) { say(e && e.name === 'PasswordException' ? 'This PDF has a password. Save a copy without it, then open that.' : 'This file didn’t open. Check that it’s a PDF, or paste the text instead.') } finally { if (d) try { d.loadingTask.destroy() } catch (e) {} }
  }
  function paste(t, name) { t = t.replace(/\r/g, '').trim(); if (t.length < 20) { say('Paste at least one sentence first.'); area.focus(); return } build(t.slice(0, 200000).split(/\n\s*\n|\n(?=\s*(\d+[.)]|\(?[a-z]\)|[A-Z]))/).filter(function (x) { return x && x.trim().length > 3 }), name || 'Your text') }
  $('#cpick').onclick = function () { file.click() }; file.onchange = function () { if (file.files[0]) open(file.files[0]); file.value = '' }; $('#cgo').onclick = function () { paste(area.value) };
  $('#ctry').onclick = function () { build(SAMPLE.map(function (x) { return x.q }), 'A sample rental agreement'); if (rows[2]) setTimeout(function () { tap(rows[2]) }, 700) };
  ['dragenter', 'dragover'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); desk.classList.add('over') }) }); document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) desk.classList.remove('over') }); document.addEventListener('drop', function (e) { e.preventDefault(); desk.classList.remove('over'); var f = e.dataTransfer.files[0]; if (f) open(f) });
  $('#cshut').onclick = function () { turn++; rows = []; $('.nextl').append(nx); deed.replaceChildren(); B.classList.remove('hasopen'); scrollTo(0, 0); say('') };
  nx.onclick = function () { var r = rows.filter(function (x) { return !x.classList.contains('on') && x.dataset.f })[0] || rows.filter(function (x) { return !x.classList.contains('on') })[0]; if (!r) return; tap(r); go(r.nextSibling) };
  $('#ccopy').onclick = function () { var me = this, o = rows.filter(function (r) { return r.ans || saved[r.textContent] }).map(function (r) { return r.textContent + '\nIn plain English: ' + (r.ans || saved[r.textContent]) }), done = function (t) { me.textContent = t; setTimeout(function () { me.textContent = 'Copy my notes' }, 2600) }; if (!o.length) return done('Tap a line first'); navigator.clipboard.writeText(o.join('\n\n')).then(function () { done('Copied') }, function () { done('Copy didn’t work') }) };
})();
