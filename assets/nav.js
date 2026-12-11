/* التنقل بين الثلاث شاشات: اسأل بادي / ماي بودي / بودي باس */
(function () {
  var MAP = { body: 'viewBody', pass: 'viewPass' };
  var ASK_URL = '/ask';
  function set(v) {
    if (v === 'ask') { location.href = ASK_URL; return; }
    if (!MAP[v]) v = 'body';
    Object.keys(MAP).forEach(function (k) {
      var s = document.getElementById(MAP[k]);
      if (s) s.hidden = (k !== v);
    });
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('on', t.getAttribute('data-view') === v);
    });
    try { localStorage.setItem('cc_view_v1', v); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.ccView = set;
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.tab');
    if (t) { set(t.getAttribute('data-view')); }
  });
  document.addEventListener('DOMContentLoaded', function () {
    var saved = 'body';
    try { saved = localStorage.getItem('cc_view_v1') || 'body'; } catch (e) {}
    set(saved);
    var nc = document.getElementById('nowcard');
    if (nc) nc.addEventListener('click', function () { set('pass'); });
    var who = document.querySelector('.who');
    if (who) who.addEventListener('click', function (e) { e.preventDefault(); location.href = ASK_URL; });
  });
})();
