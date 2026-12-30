// case-brief.html: opens a case in the reader with the legal part (reader/law.js) on top. Load after shelf.js.
// The file, the notes and the cards stay in this browser. Only a word you ask about, and the lines around it, are sent.
(function () {
  'use strict';
  var base = window.readerCall, db = null, layer = null;
  function open_() { return db || (db = new Promise(function (ok, no) { var r = indexedDB.open('glance-books'); r.onsuccess = function () { ok(r.result) }; r.onerror = function () { no(r.error) } })) }
  function run(mode, f) { return open_().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(['shelf', 'words'], mode), q = f(t); t.oncomplete = function () { ok(q && q.result) }; t.onerror = function () { no(t.error) } }) }) }
  function put() { return new Promise(function (ok) { var d = document.getElementById('reader').contentDocument, s = d.createElement('script'); s.src = 'law.js'; s.onload = s.onerror = ok; d.body.append(s) }) }
  window.readerCall = async function (m) {
    switch (m.cmd) {
      case 'loaded': await (layer || (layer = put())); return base(m);
      case 'load': if (m.id === 'my-carlill') return (await fetch('reader/cases/carlill.json')).json(); break;
      case 'law': return run('readonly', function (t) { return t.objectStore('words').get('law:' + m.id) }).catch(function () { return null });
      case 'lawKeep': run('readwrite', function (t) { return t.objectStore('words').put(JSON.parse(JSON.stringify(m.data)), 'law:' + m.id) }).catch(function () {}); return null;
      case 'explain': m.title = 'Legal text: ' + m.title; break;
      case 'brief': {
        var a = document.createElement('a'), page = '<html><head><meta charset="utf-8"><style>body{font:12pt/1.5 Georgia,serif}h1{font-size:20pt}h2{font-size:14pt;margin-top:18pt}</style></head><body>' + m.html + '</body></html>';
        a.href = URL.createObjectURL(new Blob(['\ufeff', page], { type: 'application/msword' })); a.download = (m.name.replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 60) || 'Case') + ' brief.doc'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href) }, 9000); return true;
      }
    }
    return base(m);
  };
  var one = document.getElementById('carlill'); one.onclick = function () { one.classList.add('wait'); readBook({ id: 'my-carlill', title: 'Carlill v Carbolic Smoke Ball Company', author: 'Court of Appeal, 1892', cover: 'img/case/carlill.webp', words: 6000 }, one.querySelector('.cv')) };
  document.getElementById('try').onclick = function () { one.click() };
  // A file you removed takes its cards and lines with it.
  setTimeout(function () { run('readwrite', function (t) { var s = t.objectStore('shelf').getAllKeys(), w = t.objectStore('words'); s.onsuccess = function () { var have = s.result; w.getAllKeys().onsuccess = function (e) { e.target.result.forEach(function (k) { if (String(k).indexOf('law:') === 0 && have.indexOf(String(k).slice(4)) < 0) w.delete(k) }) } } }).catch(function () {}) }, 3000);
})();
