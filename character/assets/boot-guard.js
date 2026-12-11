/* حرس الوصول: لو الشاشة ماوصلتش للبيت في ٦ ثواني، بنقول للمريضة بدل ما تقعد قدام شاشة بيضة. */
(function () {
  'use strict';
  var done = false;
  function painted() {
    if (done) return;
    var stack = document.getElementById('stack');
    var hero = document.getElementById('charwrap');
    if ((stack && stack.children.length) || (hero && hero.children.length)) { done = true; return; }
    if ((document.body.innerText || '').trim().length > 400) { done = true; }
  }
  var iv = setInterval(function () { painted(); if (done) clearInterval(iv); }, 400);

  setTimeout(function () {
    if (done) return;
    var box = document.createElement('div');
    box.className = 'bootstuck';
    box.setAttribute('role', 'alert');
    var h = document.createElement('b');
    h.textContent = 'الصفحة واقفة عندك';
    var p = document.createElement('span');
    p.textContent = 'غالبًا نسخة قديمة متخزنة على الموبايل. دوسي تحت وهتتصلّح.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'حدّثي التطبيق';
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.textContent = 'بنجدد…';
      var go = function () { location.replace(location.pathname + '?fresh=' + Date.now()); };
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage('cc-clear');
        }
        if (window.caches && caches.keys) {
          caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).then(go, go);
          setTimeout(go, 1200);
          return;
        }
      } catch (e) { /* fall through */ }
      go();
    });
    box.appendChild(h); box.appendChild(p); box.appendChild(btn);
    document.body.appendChild(box);
  }, 6000);
})();
