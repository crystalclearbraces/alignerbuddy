/* دخول اختياري من أول شاشة، وتسجيل بعد ما تختار.
   كل حاجة بتتكلم مع CCStore، ومفيش أي كلمة سر. */
(function () {
  "use strict";
  var S = window.CCStore;
  if (!S) return;

  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  /* ---------- زرار الدخول في الهيدر ---------- */
  var head = document.querySelector("header.top");
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "authbtn";
  btn.id = "authbtn";
  if (head) head.appendChild(btn);

  function paintHeader() {
    var me = S.me();
    if (!btn) return;
    if (me) {
      btn.textContent = me.method === "phone" ? "حسابي" : "حسابي";
      btn.classList.add("in");
    } else {
      btn.textContent = "دخول";
      btn.classList.remove("in");
    }
    var admin = document.getElementById("adminopen");
    if (admin) admin.hidden = !S.isClinic() ? false : false; /* العيادة تفضل ظاهرة للتجربة */
  }

  /* ---------- شيت الدخول ---------- */
  var sheet = document.createElement("section");
  sheet.className = "authsheet";
  sheet.id = "authsheet";
  sheet.hidden = true;
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", "الدخول");
  sheet.innerHTML =
    '<div class="acard">' +
      '<button class="ax" type="button" aria-label="إغلاق">×</button>' +
      '<h2 id="atitle">دخول بحسابك</h2>' +
      '<p class="anote" id="anote">من غير باسورد. بنبعتلك كود على الموبايل أو الإيميل.</p>' +
      '<div class="atabs" role="tablist">' +
        '<button class="atab on" type="button" data-m="phone">رقم الموبايل</button>' +
        '<button class="atab" type="button" data-m="email">الإيميل</button>' +
      '</div>' +
      '<div class="astep" id="astep1">' +
        '<label class="albl" for="aid">رقم الموبايل (بكود الدولة ٢٠)</label>' +
        '<div class="arow"><span class="acc" id="acc">+20</span>' +
        '<input class="ain" id="aid" type="tel" inputmode="tel" autocomplete="tel" placeholder="٠١٠xxxxxxxx"></div>' +
        '<button class="btn ago" id="asend" type="button">ابعتيلي الكود</button>' +
      '</div>' +
      '<div class="astep" id="astep2" hidden>' +
        '<label class="albl" for="acode">الكود (٦ أرقام)</label>' +
        '<input class="ain acode" id="acode" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="______">' +
        '<button class="btn ago" id="averify" type="button">تأكيد</button>' +
        '<button class="alink" id="aresend" type="button">ابعتيه تاني</button>' +
      '</div>' +
      '<p class="amsg" id="amsg" role="status"></p>' +
    '</div>';
  document.body.appendChild(sheet);

  var card = sheet.querySelector(".acard");
  var tabs = sheet.querySelectorAll(".atab");
  var step1 = sheet.querySelector("#astep1");
  var step2 = sheet.querySelector("#astep2");
  var input = sheet.querySelector("#aid");
  var codeIn = sheet.querySelector("#acode");
  var msg = sheet.querySelector("#amsg");
  var method = "phone";

  function say(t, bad) { msg.textContent = t || ""; msg.className = "amsg" + (bad ? " bad" : ""); }

  function setMethod(m) {
    method = m;
    tabs.forEach(function (t) { t.classList.toggle("on", t.getAttribute("data-m") === m); });
    input.type = m === "email" ? "email" : "tel";
    input.inputMode = m === "email" ? "email" : "tel";
    input.placeholder = m === "email" ? "name@email.com" : "٠١٠xxxxxxxx";
    input.autocomplete = m === "email" ? "email" : "tel";
    /* الخانة نفسها بتتغيّر مع التاب، والخطوة ترجع لأول خطوة */
    var lbl = sheet.querySelector('label[for="aid"]');
    if (lbl) lbl.textContent = m === "email" ? "الإيميل" : "رقم الموبايل (بكود الدولة ٢٠)";
    var cc = sheet.querySelector("#acc");
    if (cc) cc.hidden = m === "email";
    step1.hidden = false;
    step2.hidden = true;
    codeIn.value = "";
    say("");
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { setMethod(t.getAttribute("data-m")); }); });

  function open(mode) {
    sheet.hidden = false;
    document.body.classList.add("auth-open");
    step1.hidden = mode === "code";
    step2.hidden = mode !== "code";
    say("");
    if (mode !== "code") { setTimeout(function () { input.focus(); }, 80); }
  }
  function close() { sheet.hidden = true; document.body.classList.remove("auth-open"); }

  sheet.querySelector(".ax").addEventListener("click", close);
  sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) close(); });

  function send() {
    var r = S.startCode(method, input.value);
    if (!r.ok) { say(r.error, true); return; }
    step1.hidden = true;
    step2.hidden = false;
    codeIn.value = "";
    setTimeout(function () { codeIn.focus(); }, 80);
    say("كود المعاينة: " + ar(r.previewCode) + " (تجريبي، مش بيتبعت SMS لسه)", false);
  }
  sheet.querySelector("#asend").addEventListener("click", send);
  sheet.querySelector("#aresend").addEventListener("click", send);

  function verify() {
    var r = S.verifyCode(codeIn.value);
    if (!r.ok) { say(r.error, true); return; }
    close();
    paintHeader();
    document.dispatchEvent(new CustomEvent("cc:auth", { detail: r.account }));
    say("");
  }
  sheet.querySelector("#averify").addEventListener("click", verify);
  codeIn.addEventListener("keydown", function (e) { if (e.key === "Enter") verify(); });

  if (btn) btn.addEventListener("click", function () { open("start"); });

  /* ---------- سؤال التسجيل بعد ما تختار ---------- */
  var prompt = document.createElement("section");
  prompt.className = "regprompt";
  prompt.id = "regprompt";
  prompt.hidden = true;
  prompt.innerHTML =
    '<div class="rpt">' +
      '<b>نفضل فاكرين خطتك؟</b>' +
      '<span>سجلي برقمك أو إيميلك، ونحفظ خطتك وشخصية بادي، وتوصلك كل حاجة جديدة.</span>' +
    '</div>' +
    '<div class="rprow">' +
      '<button class="btn" id="rpgo" type="button">سجلي</button>' +
      '<button class="btn alt" id="rplater" type="button">مش دلوقتي</button>' +
    '</div>';
  var viewBody = document.getElementById("viewBody");
  if (viewBody) viewBody.appendChild(prompt);

  function shouldPrompt() {
    if (S.me()) return false;
    if (S.promptState().dismissed) return false;
    return !!S.plan();
  }
  function paintPrompt() {
    if (!prompt) return;
    prompt.hidden = !shouldPrompt();
  }
  document.getElementById("rpgo").addEventListener("click", function () { open("start"); });
  document.getElementById("rplater").addEventListener("click", function () { S.dismissPrompt(); paintPrompt(); });

  document.addEventListener("cc:auth", function () { paintPrompt(); });

  paintHeader();
  paintPrompt();
  document.addEventListener("cc:stage", function () { paintPrompt(); });
  document.addEventListener("cc:plan", function () { paintPrompt(); });
  setInterval(function () { if (!S.me() && prompt && prompt.hidden && shouldPrompt()) paintPrompt(); }, 1500);
  window.CCAuth = { open: open, close: close, refresh: function () { paintHeader(); paintPrompt(); } };
})();
