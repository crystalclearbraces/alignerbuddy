/* أول ما تفتح: هي بتقول العلاج هياخد قد إيه.
   من الإجابة دي بيتحسب عدد المراحل، والسلم، وشكل الرفيق، ومدة كل مرحلة (10 أيام).
   العيادة تقدر تعدّلها بعدين، والعلامات اللي علّمتها بتفضل زي ما هي. */
(function () {
  "use strict";

  var KEY = "cc_plan_v1";
  /* الإعداد الوحيد للزرارين: غيّري الرقمين هنا وبس، والزرارين بيتعملوا منهم */
  var MONTHS_PAIR = [6, 12];
  var AR = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  function num(n) { return String(n); }
  function digits(s) {
    return String(s || "").replace(/[0-9]/g, function (d) { return String(AR.indexOf(d)); }).replace(/[^0-9]/g, "");
  }

  var ob = document.getElementById("onboard");
  if (!ob) return;
  var box = document.getElementById("obopts");
  var inp = document.getElementById("obmonths");
  var go = document.getElementById("obgo");
  var note = document.getElementById("obnote");
  var h = document.getElementById("obh");
  var p = document.getElementById("obp");
  var cancel = document.getElementById("obcancel");
  var editing = false;

  function stored() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && o.months ? o : null; } catch (e) { return null; }
  }
  function stagesFor(m) { return Math.max(1, Math.ceil(m * 30 / 10)); }

  function say(txt, bad) {
    note.textContent = txt;
    note.className = "obnote" + (bad ? " bad" : "");
  }

  function currentMonths() {
    var typed = digits(inp.value);
    if (typed) return Number(typed);
    var on = box.querySelector("button.on");
    return on ? Number(on.getAttribute("data-m")) : 0;
  }

  function pin(m) {
    var p1 = document.getElementById("obpin");
    var p2 = document.getElementById("obcount");
    if (p1) { p1.hidden = !m; if (m) p1.textContent = num(m) + " شهور"; }
    if (p2) { p2.hidden = !m; if (m) p2.textContent = "Aligner 1 من " + num(stagesFor(m)); }
  }

  function renderPair() {
    box.innerHTML = "";
    MONTHS_PAIR.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-m", String(m));
      b.textContent = num(m) + (m <= 10 ? " شهور" : " شهر");
      box.appendChild(b);
    });
  }

  function refresh() {
    var m = currentMonths();
    if (!m) { pin(0); say(""); return; }
    if (m < 1 || m > 48) { pin(0); say("الطول لازم يكون بين شهر و48 شهر.", true); return; }
    pin(m);
    say("الـ Aligner بيتغيّر كل 10 أيام.");
  }

  function pick(months) {
    var match = false;
    Array.prototype.forEach.call(box.children, function (b) {
      var on = Number(b.getAttribute("data-m")) === months;
      b.classList.toggle("on", on);
      if (on) match = true;
    });
    /* a length that is not one of the four quick picks (9 months, say) shows in the field */
    inp.value = match ? "" : String(months || "");
    refresh();
  }

  function open(edit) {
    editing = !!edit;
    renderPair();
    var s = stored();
    ob.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("obchar").innerHTML = window.CC_CHAR ? window.CC_CHAR(1, 0, {}) : "";
    h.textContent = editing ? "تعديل طول الخطة" : "سؤال واحد قبل ما نبدأ";
    p.textContent = editing
      ? "لو الدكتور عدّل الخطة، غيّري الطول هنا. اللي علّمتيه هيفضل زي ما هو، والسلم هيتحسب من جديد."
      : "الدكتور قالك العلاج هياخد قد إيه؟ اختاري أقرب حاجة، أو اكتبيها بنفسك. لو الدكتور عدّل الخطة بعدين، تقدري تغيّريها من هنا.";
    go.textContent = editing ? "احفظي" : "يلا نبدأ";
    cancel.hidden = !editing;
    if (s) pick(s.months); else { inp.value = ""; Array.prototype.forEach.call(box.children, function (b) { b.classList.remove("on"); }); say(""); }
  }

  function close() {
    ob.hidden = true;
    document.body.style.overflow = "";
  }

  function submit() {
    var m = currentMonths();
    if (!m) { say("اختاري من فوق أو اكتبي عدد الشهور الأول.", true); inp.focus(); return; }
    if (m < 1 || m > 48) { say("الطول لازم يكون بين شهر و48 شهر.", true); return; }
    if (window.CC_DEMO && window.CC_DEMO.setPlan) window.CC_DEMO.setPlan(m);
    if (window.CC_PLAN && window.CC_PLAN.save) window.CC_PLAN.save();           /* her answer is the plan */
    close();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-m]");
    if (b) pick(Number(b.getAttribute("data-m")));
  });
  inp.addEventListener("input", function () {
    Array.prototype.forEach.call(box.children, function (b) { b.classList.remove("on"); });
    refresh();
  });
  go.addEventListener("click", submit);
  cancel.addEventListener("click", function () { close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && !ob.hidden) submit(); });

  var edit = document.getElementById("editplan");
  if (edit) edit.addEventListener("click", function () { open(true); });

  /* first run: no plan yet means she has not told us the length */
  if (!stored()) open(false);
})();
