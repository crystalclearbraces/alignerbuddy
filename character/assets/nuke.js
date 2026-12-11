/* صفحة النجاة: بتشيل عامل الخدمة القديم والكاش، وبعدين تفتح التطبيق من جديد. */
(function () {
  'use strict';
  var out = document.getElementById('nukestate');
  function say(t) { if (out) out.textContent = t; }
  function go() { location.replace('/?v=' + Date.now()); }
  var jobs = [];
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
        return Promise.all(rs.map(function (r) { return r.unregister(); }));
      }));
    }
  } catch (e) {}
  try {
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(function (ks) {
        return Promise.all(ks.map(function (k) { return caches.delete(k); }));
      }));
    }
  } catch (e) {}
  say('بنجدد التطبيق…');
  Promise.all(jobs).then(function () { setTimeout(go, 400); }, function () { setTimeout(go, 400); });
  setTimeout(go, 2500);
})();
