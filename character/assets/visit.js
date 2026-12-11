/* زيارة واحدة: مدة البقاء والمسار، من غير كوكيز ولا أي معرّف. */
(function () {
  'use strict';
  var END = 'https://alignerbuddy-bot.apathtojannah.workers.dev/v';
  var t0 = Date.now(), sent = false;
  function send() {
    if (sent) return;
    var ms = Date.now() - t0;
    if (ms < 1500) return;
    sent = true;
    try {
      var body = JSON.stringify({ ms: ms, path: location.pathname });
      if (navigator.sendBeacon) { navigator.sendBeacon(END, new Blob([body], { type: 'text/plain;charset=UTF-8' })); return; }
      fetch(END, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body });
    } catch (e) { /* القياس ما يكسرش الصفحة */ }
  }
  window.addEventListener('pagehide', send);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
})();
