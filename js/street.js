// First screen demo, the street of doors, card tilt and the All pages search. Nothing is sent or saved.
(function () {
  var R = document.documentElement, D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches; R.classList.add('js');
  var $ = function (q, el) { return [].slice.call((el || D).querySelectorAll(q)) };
  var desk = D.getElementById('desk');
  if (desk) {
    var S = JSON.parse(D.getElementById('says').textContent), line = desk.querySelector('.line'), w = desk.querySelector('.ans b'), m = desk.querySelector('.ans p'), tabs = $('.bar button', desk), press = desk.querySelector('.press'), stop = desk.querySelector('.stop'), at = 0, T = [], auto = !RM, seen = false;
    if (R.classList.contains('is-win') || /Windows/.test(navigator.userAgent)) press.textContent = 'Ctrl'; else if (window.GLANCE_MOBILE) press.textContent = 'Tap';
    var clear = function () { T.forEach(clearTimeout); T = [] }, step = function (c, on) { desk.classList.toggle(c, on) };
    var show = function (n) { at = n; var s = S[n]; line.textContent = ''; line.append(s.a); var h = D.createElement('span'); h.className = 'hit'; h.textContent = s.w; line.append(h, s.b); w.textContent = s.w; m.textContent = s.m; tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === n) }) };
    var play = function (n) { clear(); step('on1', 0); step('on2', 0); step('on3', 0); show(n); if (RM) { step('on1', 1); step('on3', 1); return } var a = function (f, t) { T.push(setTimeout(f, t)) };
      a(function () { step('on1', 1) }, 700); a(function () { step('on2', 1) }, 1700); a(function () { step('on2', 0); step('on3', 1) }, 1900); if (auto && seen) a(function () { play((at + 1) % S.length) }, 6800) };
    var halt = function () { auto = false; stop.textContent = 'Play' };
    tabs.forEach(function (t, i) { t.onclick = function () { halt(); play(i) } });
    press.onclick = function () { halt(); clear(); step('on3', 0); step('on1', 1); T.push(setTimeout(function () { step('on3', 1) }, RM ? 0 : 160)) };
    stop.onclick = function () { if (auto) { halt(); clear(); step('on1', 1); step('on3', 1) } else { auto = true; stop.textContent = 'Pause'; play((at + 1) % S.length) } };
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v === seen) return; seen = v; if (v && auto) play(at); else if (!v) { clear(); step('on1', 1); step('on3', 1) } }, { threshold: .2 }).observe(desk);
    show(0); if (RM) play(0);
  }
  var st = D.getElementById('street');
  if (st) {
    var b = $('.signs button', st), rooms = $('.doors .room'), X = [5, 20.5, 35, 51, 71.5, 91];
    var go = function (n, user) { b.forEach(function (x, i) { x.setAttribute('aria-selected', i === n); x.tabIndex = i === n ? 0 : -1 }); rooms.forEach(function (r, i) { r.hidden = i !== n; r.classList.toggle('go', i === n && !!user) }); st.style.setProperty('--x', X[n] + '%'); st.style.setProperty('--p', Math.max(0, Math.min(1, (X[n] * 1.6 - 50) / 60))); if (user) { st.style.setProperty('--z', 1.16) } };
    b.forEach(function (x, i) { x.onclick = function () { go(i, 1) }; x.onkeydown = function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); var n = (i + d + b.length) % b.length; go(n, 1); b[n].focus() } }); go(3);  // books first
  }
  if (matchMedia('(hover: hover)').matches && !RM) {
    [desk, st].forEach(function (el) { if (!el) return; el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2)) }); el.addEventListener('pointerleave', function () { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0) }) });
    $('.pc').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 12 - 6).toFixed(1)); c.style.setProperty('--ty', (6 - (e.clientY - r.top) / r.height * 12).toFixed(1)) }); c.addEventListener('pointerleave', function () { c.style.setProperty('--tx', 0); c.style.setProperty('--ty', 0) }) });
  }
  var rise = $('.rise'); if (RM) rise.forEach(function (x) { x.classList.add('in') }); else { var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }) }, { rootMargin: '0px 0px -8% 0px' }); rise.forEach(function (x) { io.observe(x) }) }
  // the 3D scene below counts from where it starts, so tell it when the parts above change height
  if (st && window.ResizeObserver) { var tall = 0; new ResizeObserver(function () { var h = D.querySelector('.doors').offsetHeight + D.querySelector('.first').offsetHeight; if (Math.abs(h - tall) > 2) { tall = h; dispatchEvent(new Event('resize')) } }).observe(D.querySelector('.doors')) }
  // Price per month, in rupees for a clock set to India. Nothing is looked up or sent.
  var per = $('.per button');
  if (per.length) { var IN = /^Asia\/(Kolkata|Calcutta)$/.test((Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || ''), A = IN ? [['₹208', '₹2,499, paid once a year. You save ₹1,089.'], ['₹299', 'Paid every month. Stop when you like.']] : [['$3.33', '$40, paid once a year. You save $20.'], ['$5', 'Paid every month. Stop when you like.']], buy = D.querySelector('.pb'), set = function (n) { per.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n) }); D.querySelector('.pn').textContent = A[n][0]; D.querySelector('.pt').textContent = A[n][1]; buy.href = n ? buy.dataset.m : buy.dataset.y; buy.textContent = n ? 'Get Pro monthly' : 'Get Pro for a year' }; per.forEach(function (b, i) { b.onclick = function () { set(i) } }); set(0); if (IN) { var free = D.querySelector('.plan .amt'); if (free) free.textContent = '₹0' } }
  var q = D.getElementById('q');
  if (q) q.addEventListener('input', function () { var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), n = 0; $('.all section[data-g]').forEach(function (s) { var c = 0; $('[data-k]', s).forEach(function (x) { var ok = words.every(function (v) { return x.dataset.k.indexOf(v) > -1 }); x.hidden = !ok; if (ok) c++ }); s.hidden = !c; n += c; $('.lines', s).forEach(function (l) { l.hidden = !l.querySelector('[data-k]:not([hidden])') }) }); D.querySelector('.none').hidden = n > 0; D.getElementById('count').textContent = words.length ? n + (n === 1 ? ' page' : ' pages') : '' });
})();
