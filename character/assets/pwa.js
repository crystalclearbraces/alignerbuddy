/* تسجيل عامل الخدمة: يخلي التطبيق يتثبت على الهوم سكرين ويفتح من غير نت. */
(function () {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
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
