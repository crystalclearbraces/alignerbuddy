/* تسجيل عامل الخدمة: يخلي التطبيق يتثبت على الهوم سكرين ويفتح من غير نت. */
(function () {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", function () {
    /* النسخة في اللينك + updateViaCache: none معناها إن المتصفح بيجيب ملف
       عامل الخدمة من الشبكة كل مرة، مش من كاشه، فأي تحديث بيوصل على طول. */
    navigator.serviceWorker.register("sw.js?v=3", { updateViaCache: "none" }).then(function (reg) {
      if (reg && reg.update) { try { reg.update(); } catch (e) {} }
      document.documentElement.setAttribute("data-sw", "on");
    }).catch(function (e) {
      document.documentElement.setAttribute("data-sw", "off");
      console.warn("sw: " + e.message);
    });
  });
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    window.CCInstallPrompt = e;
    document.dispatchEvent(new CustomEvent("cc:installable"));
  });
})();
