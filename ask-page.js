/* صفحة اسألي بادي: نفس المحادثة، على صفحة لوحدها بعرض الشاشة. */
import './assets/buddy-mount.js?v=1';

/* الكيبورد: نقيس الشاشة اللي فاضلة فعلاً، فخانة الكتابة تفضل فوقه مش تحته */
(function keyboardFit() {
  var vv = window.visualViewport;
  function apply() {
    var h = (vv && vv.height) ? vv.height : window.innerHeight;
    document.documentElement.style.setProperty('--vvh', Math.round(h) + 'px');
    /* الكيبورد بياكل أكتر من نص الشاشة؟ نشيل الشرائط ونسيب المساحة للمحادثة */
    document.body.classList.toggle('kbd', h < 520);
  }
  apply();
  if (vv) {
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
  }
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', function () { setTimeout(apply, 250); });
})();

/* رقم الألينر الحالي، من نفس الخطة المحفوظة على الجهاز */
(function currentStage() {
  var stage = 1;
  try {
    var p = JSON.parse(localStorage.getItem('cc_plan_v1') || 'null');
    if (p && p.months) {
      var days = Math.max(10, Math.round(Number(p.months) * 30));
      var start = p.startedAt ? Date.parse(p.startedAt) : NaN;
      var today = isFinite(start) ? Math.floor((Date.now() - start) / 86400000) + 1 : 1;
      today = Math.min(Math.max(today, 1), days);
      stage = Math.max(1, Math.ceil(today / 10));
    }
  } catch (e) { /* مفيش خطة محفوظة: نبدأ من الأولى */ }
  document.dispatchEvent(new CustomEvent('cc:stage', { detail: { stage: stage } }));
})();

/* لو الصفحة اتفتحت من زر «اتعلمي» جوه مرحلة، نفتح الموضوع على طول */
(function openFromLink() {
  var id = '';
  try { id = new URLSearchParams(location.search).get('topic') || ''; } catch (e) { id = ''; }
  if (!id) return;
  document.dispatchEvent(new CustomEvent('cc:ask', { detail: { topic: id } }));
})();

/* أول ما تكتب، المحادثة تفضل على آخر حاجة */
document.addEventListener('focusin', function (e) {
  var tg = e.target && e.target.tagName;
  if (tg !== 'INPUT' && tg !== 'TEXTAREA') return;
  var chat = document.querySelector('.buddy-chat');
  if (chat) setTimeout(function () { chat.scrollTop = chat.scrollHeight; }, 320);
});
