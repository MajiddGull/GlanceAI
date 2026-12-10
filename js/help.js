// "Stuck? I'll set it up with you": a booking link under each setup step, plus a small help button
// that stays in the corner of the setup page. Mac visitors only; others can't install yet.
(function () {
  if (document.documentElement.classList.contains('not-mac')) return;
  var CAL = 'https://calendly.com/maajidgull/30min?utm_source=site&utm_content=';
  var css = document.createElement('style');
  css.textContent =
    '.stuck{margin:14px 0 0;font-size:15px;color:var(--ink2,#6a5c4a)}' +
    '.stuck a{font-weight:800;color:var(--ink,#2b2117)}' +
    '.helpfab{position:fixed;right:18px;bottom:18px;z-index:50;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:999px;background:var(--ink,#2b2117);color:#fff;text-decoration:none;font:800 15px Nunito,system-ui,sans-serif;box-shadow:0 10px 30px rgba(40,25,5,.28)}' +
    '.helpfab img{width:30px;height:30px;border-radius:50%;background:var(--sun,#F5D34A)}' +
    '.helpfab small{display:block;font-weight:600;font-size:12.5px;color:#e9dcc2}' +
    '.helpfab:focus-visible{outline:3px solid var(--sun,#F5D34A);outline-offset:2px}' +
    '@media (max-width:520px){.helpfab{right:12px;bottom:12px;font-size:14px}}' +
    '@media print{.helpfab{display:none}}';
  document.head.appendChild(css);

  var lines = {
    s2: 'Stuck on this step?',
    s3: 'Stuck on the warning? Most people are, the first time.',
    s4: 'Can’t find the switch?',
    s5: 'Nothing happens when you tap ⌥?'
  };
  Object.keys(lines).forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    var body = sec.querySelector('h2') && sec.querySelector('h2').parentElement;
    var p = document.createElement('p'); p.className = 'stuck';
    p.innerHTML = lines[id] + ' <a target="_blank" rel="noopener" href="' + CAL + id + '">Book a free call and I’ll set it up with you</a>, or email <a href="mailto:readwithglance@gmail.com">readwithglance@gmail.com</a>.';
    (body || sec).appendChild(p);
  });

  var fab = document.createElement('a');
  fab.className = 'helpfab'; fab.target = '_blank'; fab.rel = 'noopener'; fab.href = CAL + 'corner';
  fab.innerHTML = '<img src="img/icon-96.png" alt="" onerror="this.remove()"><span>Stuck? I’ll help<small>Free call with Majid</small></span>';
  document.body.appendChild(fab);
})();
