// Finds the chunk a word belongs to: "account" in "take that into account". Runs in the browser; the phrase list is data/chunks.txt.
(function () {
  var list = null, OWN = /^(my|your|his|her|its|our|their|one[’']s|\p{L}+[’']s)$/u, OPEN = /^(it|him|her|them|me|you|us|this|that|these|those|the|a|an|my|your|his|its|our|their|some|any|every|\p{Lu}.*)$/u, PART = /^(up|off|out|down|away|back|apart|aside)$/;
  var ODD = 'am is are was were been being:be|has had having:have|does did done:do|made:make|took taken:take|gave given:give|got gotten:get|went gone:go|came:come|kept:keep|held:hold|paid:pay|said:say|told:tell|found:find|lost:lose|left:leave|met:meet|brought:bring|thought:think|caught:catch|bought:buy|ran:run|spoke spoken:speak|broke broken:break|drew drawn:draw|fell fallen:fall|led:lead|stood:stand|struck:strike|saw seen:see|knew known:know|grew grown:grow|threw thrown:throw|wrote written:write|rose risen:rise|spent:spend|sent:send|built:build|felt:feel|blew blown:blow|wore worn:wear|bore borne:bear|laid:lay|lay lain:lie|lent:lend|shook shaken:shake|sank sunk:sink|stuck:stick|swept:sweep|tore torn:tear|wound:wind|won:win|dealt:deal|hung:hang|dug:dig|fought:fight|sought:seek|drove driven:drive|rode ridden:ride|sat:sit|slept:sleep|sold:sell|began begun:begin|chose chosen:choose|ate eaten:eat|flew flown:fly|forgot forgotten:forget|hid hidden:hide|dying:die|lying:lie|tying:tie'.split('|').reduce(function (o, x) { x = x.split(':'); x[0].split(' ').forEach(function (w) { (o[w] = o[w] || []).push(x[1]) }); return o }, {});
  function base(w) {
    var o = [w].concat(Object.prototype.hasOwnProperty.call(ODD, w) ? ODD[w] : []), m; if ((m = /^(.{2,})ies$/.exec(w)) || (m = /^(.{2,})ied$/.exec(w))) o.push(m[1] + 'y'); if (m = /^(.{2,})s$/.exec(w)) o.push(m[1]); if (m = /^(.{2,})es$/.exec(w)) o.push(m[1]);
    if (m = /^(.{2,}?)(?:ed|ing)$/.exec(w)) { o.push(m[1], m[1] + 'e'); if (/(.)\1$/.test(m[1])) o.push(m[1].slice(0, -1)) } return o;
  }
  function read(t) { var map = new Map(); t.split('\n').forEach(function (l) { if (!l) return; var k = /^[vn~] /.test(l) ? l[0] : '', w = (k ? l.slice(2) : l).split(' '), a = map.get(w[0]); if (!a) map.set(w[0], a = []); a.push([k, w]) }); return map }
  function load() { return list || (list = fetch('data/chunks.txt').then(function (r) { if (!r.ok) throw 0; return r.text() }).then(read).catch(function () { list = null; return new Map() })) }
  // Returns the word numbers that make up the phrase, or null.
  function fit(T, i, e) {
    var k = e[0], W = e[1], at = [i], j = i + 1, n;
    for (n = 1; n < W.length; n++) {
      var w = W[n], last = n === W.length - 1, ok = function (x) { return x && (w === "one's" ? OWN.test(x.w) : x.l === w || last && (k === 'n' || k === '~') && base(x.l).indexOf(w) >= 0) };
      if (!ok(T[j])) {
        var most = 0; if (last && PART.test(w) && W.length === 2 && (k === 'v' || k === '~')) most = T[j] && OPEN.test(T[j].w) ? 3 : 0; else if (k === '~') most = 3; else if (k === 'v' && n === 1 && W.length > 2) most = 3;
        var g = 1; while (g <= most && !ok(T[j + g])) g++; if (g > most) return null; j += g;
      }
      at.push(j++);
    }
    // "walked in the garden" is not the phrase "walk in".
    if (k === 'v' && W.length === 2 && /^(in|to|on|by)$/.test(W[1]) && T[j] && /^(the|a|an|my|your|his|her|its|our|their|this|that|these|those)$/.test(T[j].l)) return null; return at;
  }
  // text: the paragraph; at, len: the tapped word. Gives { parts: [[from, to]], text, show } or null.
  function find(text, at, len, map) {
    var a = at, b = at + len, m; while (a > 0 && at - a < 160 && !/[.!?;:()\n]/.test(text[a - 1])) a--; while (b < text.length && b - at < 200 && !/[.!?;:()\n]/.test(text[b])) b++;
    var T = [], re = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu, s = text.slice(a, b), me = -1; while ((m = re.exec(s))) { var f = a + m.index; if (f <= at && at < f + m[0].length) me = T.length; T.push({ w: m[0], l: m[0].toLowerCase().replace(/’/g, "'"), f: f, t: f + m[0].length }) } if (me < 0) return null;
    var best = null;
    for (var i = Math.max(0, me - 8); i <= me; i++) { var first = T[i].l, seen = base(first);
      seen.forEach(function (l, q) { (map.get(l) || []).forEach(function (e) { if (q && e[0] !== 'v' && e[0] !== '~') return; var h = fit(T, i, e); if (!h || h.indexOf(me) < 0) return; var gap = h[h.length - 1] - h[0] + 1 - h.length, sc = h.length * 10 - gap; if (!best || sc > best.sc) best = { sc: sc, h: h } }) }) }
    if (!best) return null; var parts = []; best.h.forEach(function (n, q) { if (q && n === best.h[q - 1] + 1) parts[parts.length - 1][1] = T[n].t; else parts.push([T[n].f, T[n].t]) });
    var cut = function (x) { return text.slice(x[0], x[1]).replace(/\s+/g, ' ') }, whole = [parts[0][0], parts[parts.length - 1][1]], full = cut(whole); return { parts: parts, at: whole[0], len: whole[1] - whole[0], text: full.split(' ').length <= 6 ? full : parts.map(cut).join(' '), show: parts.map(cut).join(' … ') };
  }
  var api = { load: load, read: read, find: function (x, a, l) { return load().then(function (m) { return find(x, a, l, m) }) }, findIn: find }; if (typeof module !== 'undefined') module.exports = api; else window.GlanceChunks = api;
})();
