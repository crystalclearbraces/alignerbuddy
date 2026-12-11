/* الطبقة الوحيدة اللي بتتكلم مع التخزين.
   دلوقتي محلية (المتصفح). لما Supabase يبقى موجود، بنغير الـ adapter هنا وبس،
   وكل الشاشات تفضل زي ما هي. مفيش أي مفتاح سيرفر في المتصفح. */
(function () {
  "use strict";

  var K = {
    plan: "cc_plan_v1",
    ticks: "cc_sheet_ticks_v2",
    seen: "cc_seen_stage_v1",
    ask: "cc_ask_history_v1",
    auth: "cc_auth_v1",
    otp: "cc_otp_v1",
    prompt: "cc_register_prompt_v1",
    notes: "cc_notifications_v1"
  };

  /* ⚠️ معاينة بس: دي مش مصادقة ولا تسجيل دخول للعيادة.
     الأرقام دي بتدخل لوحة العيادة في النسخة التجريبية على الجهاز، عشان تشوفي الشكل.
     لما السيرفر يبقى موجود، الدور لازم يتقرر من السيرفر وقت إنشاء الحساب،
     بمطابقة رقم الموبايل مع قائمة موظفي العيادة الحقيقية اللي هي بتديرها.
     ممنوع تتحول القائمة دي لتسجيل دخول العيادة الافتراضي. */
  var PREVIEW_CLINIC_PHONES = ["201099349944"];

  function normPhone(v) {
    var d = String(v || "").replace(/[٠-٩]/g, function (c) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); }).replace(/[^0-9]/g, "");
    if (!d) return "";
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === "0") d = "20" + d.slice(1);   /* 01099349944 -> 201099349944 */
    else if (d.length === 10 && d.charAt(0) === "1") d = "20" + d;
    else if (d.length === 12 && d.indexOf("20") === 0) d = d;
    return d;
  }
  function normEmail(v) { return String(v || "").trim().toLowerCase(); }
  function validEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v); }
  function validPhone(v) { var d = normPhone(v); return d.length >= 11 && d.length <= 15; }

  function read(k, def) {
    try { var o = JSON.parse(localStorage.getItem(k) || "null"); return o === null ? def : o; } catch (e) { return def; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- الحساب ---------- */
  function me() { var a = read(K.auth, null); return a && a.verifiedAt ? a : null; }
  function role() { var a = me(); return a ? a.role : "guest"; }
  function isClinic() { return role() === "clinic"; }

  function makeCode() {
    var c = "";
    for (var i = 0; i < 6; i++) c += String(Math.floor(Math.random() * 10));
    return c;
  }

  /* التسجيل: الاسم والموبايل والإيميل مع بعض، والكود بيروح على الإيميل. */
  function startCode(input) {
    var name = String((input && input.name) || "").trim();
    var phone = normPhone((input && input.phone) || "");
    var email = normEmail((input && input.email) || "");
    if (name.length < 2) return { ok: false, error: "اكتبي اسمك الأول." };
    if (!validPhone(phone)) return { ok: false, error: "رقم الموبايل مش مظبوط." };
    if (!validEmail(email)) return { ok: false, error: "الإيميل مش مظبوط." };
    var code = makeCode();
    write(K.otp, {
      code: code, method: "email", identifier: email,
      name: name, phone: phone, email: email,
      at: Date.now(), expiresAt: Date.now() + 10 * 60 * 1000
    });
    return { ok: true, identifier: email, method: "email", name: name, phone: phone, email: email, previewCode: code };
  }

  function verifyCode(code) {
    var o = read(K.otp, null);
    if (!o) return { ok: false, error: "مفيش كود مطلوب. ابدئي من الأول." };
    if (Date.now() > o.expiresAt) return { ok: false, error: "الكود انتهت صلاحيته. ابعتيه تاني." };
    var typed = String(code || "").replace(/[٠-٩]/g, function (c) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); }).replace(/[^0-9]/g, "");
    if (typed !== o.code) return { ok: false, error: "الكود غلط. جرّبي تاني." };
    var account = {
      id: "p_" + (o.email || o.identifier),
      method: o.method || "email",
      identifier: o.email || o.identifier,
      name: o.name || "",
      phone: o.phone || (o.method === "phone" ? o.identifier : ""),
      email: o.email || (o.method === "email" ? o.identifier : ""),
      role: PREVIEW_CLINIC_PHONES.indexOf(o.phone || o.identifier) >= 0 ? "clinic" : "patient", /* معاينة: يتغيّر لفحص سيرفر */
      verifiedAt: new Date().toISOString()
    };
    write(K.auth, account);
    drop(K.otp);
    return { ok: true, account: account };
  }

  function signOut() { drop(K.auth); drop(K.otp); }

  /* ---------- الخطة والشخصية ---------- */
  function plan() { return read(K.plan, null); }
  function savePlan(p) { return write(K.plan, p); }
  function ticks() { return read(K.ticks, {}); }
  function saveTicks(t) { return write(K.ticks, t); }
  function seenStage() { return read(K.seen, 0); }
  function markSeen(n) { return write(K.seen, n); }
  function askHistory() { return read(K.ask, []); }
  function saveAskHistory(items) { return write(K.ask, items); }
  function notifications() { return read(K.notes, []); }
  function addNotification(n) {
    var all = notifications();
    all.unshift(Object.assign({ at: new Date().toISOString() }, n));
    return write(K.notes, all.slice(0, 50));
  }

  /* ---------- سؤال التسجيل ---------- */
  function promptState() { return read(K.prompt, { shown: 0, dismissed: false }); }
  function notePromptShown() { var s = promptState(); s.shown = (s.shown || 0) + 1; write(K.prompt, s); }
  function dismissPrompt() { var s = promptState(); s.dismissed = true; write(K.prompt, s); }

  /* ---------- تصدير/استيراد للخطة عشان الحساب يفضل معاها ---------- */
  function exportAll() {
    return { plan: plan(), ticks: ticks(), seen: seenStage(), ask: askHistory(), notifications: notifications(), auth: me() };
  }

  window.CCStore = {
    mode: "local",
    keys: K,
    me: me, role: role, isClinic: isClinic,
    startCode: startCode, verifyCode: verifyCode, signOut: signOut,
    normPhone: normPhone, normEmail: normEmail,
    plan: plan, savePlan: savePlan,
    ticks: ticks, saveTicks: saveTicks,
    seenStage: seenStage, markSeen: markSeen,
    askHistory: askHistory, saveAskHistory: saveAskHistory,
    notifications: notifications, addNotification: addNotification,
    promptState: promptState, notePromptShown: notePromptShown, dismissPrompt: dismissPrompt,
    exportAll: exportAll
  };
})();
