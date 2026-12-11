// Chrome extension waitlist: sends one email address and the OS family to the Glance server. Nothing else, nothing kept in the browser.
(function () {
  var card = document.getElementById('chrome'); if (!card) return;
  var form = card.querySelector('.cwl'), input = form.email, btn = form.querySelector('button'), fine = card.querySelector('.cwl-fine');
  var ua = navigator.userAgent, mac = /Mac/.test(ua) && !/iPhone|iPad/.test(ua);
  var os = /Windows/.test(ua) ? 'windows' : mac ? 'mac' : /Android/.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Linux/.test(ua) ? 'linux' : 'other';
  if (mac) { var k = card.querySelector('.key'); if (k) k.textContent = '⌥'; }   // Option on a Mac, Ctrl elsewhere
  var URL_ = 'https://glance-api.readwithglance.workers.dev/waitlist';
  function bad(msg) { fine.textContent = msg; fine.classList.add('err'); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { bad('That email doesn’t look right. Check it and try again.'); input.focus(); return; }
    btn.disabled = true; btn.textContent = 'Saving…'; fine.classList.remove('err');
    var payload = JSON.stringify({ list: 'chrome', email: email, os: os, hp: form.hp.value });
    fetch(URL_, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: payload })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) {
        var d = document.createElement('div'); d.className = 'done'; d.setAttribute('role', 'status');
        d.innerHTML = '<b>You’re on the list' + (j && j.n ? ', number ' + j.n : '') + '</b><span>I’ll email you once, the day Glance for Chrome is ready.</span>';
        form.replaceWith(d); fine.textContent = '';
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = 'Join the waitlist';
        bad(err && err.error === 'email' ? 'That email doesn’t look right. Check it and try again.' : 'Couldn’t save that just now. Please try again in a minute.');
      });
  });
})();
