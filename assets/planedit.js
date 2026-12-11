/* إعدادات الخطة: عدد الشهور وشكل الحالة، من مكان واحد واضح.
   بتحفظ في نفس التخزين اللي التطبيق بيقرا منه، فالسلم والعداد بيتغيروا فورًا. */
(function () {
  "use strict";
  var btn = document.getElementById("planset");
  var ov = document.getElementById("planedit");
  if (!btn || !ov) return;
  var monthsBox = document.getElementById("pemonths");
  var caseBox = document.getElementById("pecase");
  var monthsIn = document.getElementById("pemonthsin");
  var save = document.getElementById("pesave");
  var cancel = document.getElementById("pecancel");
  var note = document.getElementById("penote");

  var PAIR = [6, 12, 18, 24];

  function currentMonths() {
    try { return window.CC_PLAN && window.CC_PLAN.months ? window.CC_PLAN.months() : 0; } catch (e) { return 0; }
  }
  function currentCase() {
    try { return window.CC_CASE && window.CC_CASE.get ? window.CC_CASE.get() : ""; } catch (e) { return ""; }
  }

  function fill() {
    var m = currentMonths(), k = currentCase();
    monthsBox.textContent = "";
    PAIR.forEach(function (v) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-m", String(v));
      b.textContent = v + (v <= 10 ? " شهور" : " شهر");
      if (v === m) b.className = "on";
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(monthsBox.children, function (x) { x.className = ""; });
        b.className = "on";
        monthsIn.value = "";
      });
      monthsBox.appendChild(b);
    });
    monthsIn.value = PAIR.indexOf(m) >= 0 ? "" : (m ? String(m) : "");

    caseBox.textContent = "";
    var list = (window.CC_CASE && window.CC_CASE.list) ? window.CC_CASE.list() : [];
    var names = window.CC_CASE_NAMES || {};
    list.forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-k", key);
      b.textContent = names[key] || key;
      if (key === k) b.className = "on";
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caseBox.children, function (x) { x.className = ""; });
        b.className = "on";
      });
      caseBox.appendChild(b);
    });
    if (note) note.textContent = "";
  }

  function open() {
    fill();
    ov.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function close() {
    ov.hidden = true;
    document.body.style.overflow = "";
  }

  btn.addEventListener("click", open);
  cancel.addEventListener("click", close);
  ov.addEventListener("click", function (e) { if (e.target === ov) close(); });

  save.addEventListener("click", function () {
    var typed = String(monthsIn.value || "").replace(/[^0-9]/g, "");
    var on = monthsBox.querySelector("button.on");
    var m = typed ? Number(typed) : (on ? Number(on.getAttribute("data-m")) : 0);
    if (!m || m < 1 || m > 48) { if (note) { note.textContent = "اختاري عدد الشهور الأول."; note.className = "obnote bad"; } return; }
    var k = caseBox.querySelector("button.on");
    if (window.CC_DEMO && window.CC_DEMO.setPlan) window.CC_DEMO.setPlan(m);
    if (k && window.CC_CASE && window.CC_CASE.set) window.CC_CASE.set(k.getAttribute("data-k"));
    close();
    if (window.CC_TOAST) window.CC_TOAST("اتحفظت الخطة");
  });
})();
