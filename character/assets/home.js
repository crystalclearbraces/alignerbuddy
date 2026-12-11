/* الرفيق — الشاشة الرئيسية
   شريط الخطة، ستاك اليوم، سلم المراحل، وورقة المرحلة.
   المحتوى من ملفات الحالة (assets/cases) + الخطوات المشتركة (assets/stages.js).
   العلامات بتتحفظ على الجهاز بس. */
(function () {
  "use strict";

  var KEY = "cc_sheet_ticks_v2";        /* keyed by the stage's start date, not by its number */
  var SEEN = "cc_seen_stage_v1";        /* آخر مرحلة شافتها، عشان نعلن اللي فتح جديد */
  /* the day the plan starts is the day she entered her treatment length; stage
     dates are counted from it, and that is what her ticks hang off. */
  function planStart() {
    try {
      var p = JSON.parse(localStorage.getItem("cc_plan_v1") || "null");
      if (p && p.startedAt) return p.startedAt;
    } catch (e) { /* fall through */ }
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  var WA = "https://wa.me/20102844281?text=";
  var AFTER = "https://crystalclearbraces.github.io/before-after/";
  var VIDEOS = {};                      /* لما العيادة تبعت فيديوهات المراحل: {"1": "رابط", ...} */

  var S = { stage: 1, expected: 1, today: 1, daysLeft: 0, overdue: 0, fade: 0, complete: false,
            total: 36, totalDays: 360, days: 10, caseType: "crowding" };

  var $ = function (s) { return document.querySelector(s); };
  var el = function (t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  var AR = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  function num(n) { return String(n); }

  /* ---------- what she ticked, kept on this device only ---------- */
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  var ticks = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch (e) { /* private mode: keep it in memory */ } }

  /* the case content is written per stage (54 = eighteen months), so stage n reads
     step n. A shorter plan simply stops earlier in the same arc. */
  function ci(n) {
    var N = window.CC_STEPS || 54;
    return Math.max(1, Math.min(N, Math.round(n) || 1));
  }
  /* the behaviour checklist is 20 sets and stretches over any plan length */
  function itemSet(n) {
    var list = window.CC_ITEMS || [];
    if (!list.length) return [];
    var T = S.total;
    if (T <= 1) return list[0];
    var i = Math.max(1, Math.min(list.length, 1 + Math.round((n - 1) * (list.length - 1) / (T - 1))));
    return list[i - 1] || list[0];
  }
  /* a stage = the case's four lines for this step + the shared behaviour items */
  function data(n) {
    var info = (window.CC_STEP_INFO && window.CC_STEP_INFO(S.caseType || "crowding", ci(n))) || {};
    return {
      tag: info.tag || "",
      doing: info.doing || "",
      feel: info.feel || "",
      closing: info.closing || "",
      calm: info.calm || "",
      items: itemSet(n)
    };
  }

  function tagFor(n) { var d = data(n); return d && d.tag ? d.tag : ""; }

  /* the date a stage starts. Ticks hang off this, so changing the plan length
     moves the stages but never loses what she already ticked. */
  function isoLocal(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function startISO(n) {
    var d = new Date(planStart() + "T00:00:00");
    d.setDate(d.getDate() + (n - 1) * S.days);
    return isoLocal(d);
  }
  function tkey(n, i) { return startISO(n) + "|" + i; }
  function isOn(n, i) { return !!ticks[tkey(n, i)]; }
  function setOn(n, i, v) { ticks[tkey(n, i)] = !!v; save(); }
  function count(n) { var d = data(n), k = 0; if (!d) return 0; for (var i = 0; i < d.items.length; i++) if (isOn(n, i)) k++; return k; }

  /* المرحلة اللي خلّصت كل حاجاتها بادي بيبان مبسوط فيها */
  function thumb(n) {
    if (!window.CC_CHAR) return "";
    var d = data(n);
    var done = d && d.items.length && count(n) >= d.items.length;
    return window.CC_CHAR(n, 0, { complete: n >= S.total, total: S.total, mood: done ? "proud" : "ok" });
  }
  function dayFrom(n) { return (n - 1) * S.days + 1; }
  function dayTo(n) { return Math.min(n * S.days, S.totalDays); }

  /* ---------- قفل المراحل اللي لسه جاية ---------- */
  function daysToOpen(n) { return (n - 1) * S.days + 1 - S.today; }
  function openPhrase(n) {
    var d = daysToOpen(n);
    if (d <= 0) return "بتفتح النهاردة";
    if (d === 1) return "بتفتح بكرة";
    if (d === 2) return "بتفتح بعد يومين";
    if (d <= 10) return "بتفتح بعد " + num(d) + " أيام";
    return "بتفتح بعد " + num(d) + " يوم";
  }

  /* ---------- plan bar ---------- */
  function renderPlan() {
    var bar = $("#planbar"); if (!bar) return;
    var pct = Math.round((S.stage / S.total) * 100);
    bar.querySelector(".pstage").textContent = S.complete ? "خلصتي الـ " + num(S.total) + " مرحلة" : "المرحلة " + num(S.stage) + " من " + num(S.total);
    bar.querySelector(".pday").textContent = "اليوم " + num(Math.min(S.today, S.totalDays)) + " من " + num(S.totalDays);
    bar.querySelector(".pbar i").style.width = pct + "%";
    var pf = bar.querySelector(".pfoot");
    if (pf) {
      pf.querySelector("span:first-child").textContent = "الأيام اللي عدت " + num(Math.min(S.today, S.totalDays));
      pf.querySelector("span:last-child").textContent = pct + "٪ من الخطة";
    }
  }

  /* ---------- the daily stack: one line from her case, one thing, wear, video ---------- */

  /* ---------- حركة قصيرة ومحدودة: مفيش أي لوب، وبتقف لو الجهاز طالب حركة أقل ---------- */
  function noMotion() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function hopAndBlink() {
    if (noMotion()) return;
    var cw = document.getElementById("charwrap");
    if (!cw) return;
    cw.classList.remove("cc-hop", "cc-blink");
    void cw.offsetWidth;                     /* restart the animation */
    cw.classList.add("cc-hop", "cc-blink");
    setTimeout(function () { cw.classList.remove("cc-hop", "cc-blink"); }, 420);
  }
  function sparkAt(btn) {
    if (noMotion() || !btn) return;
    btn.classList.remove("spark");
    void btn.offsetWidth;
    btn.classList.add("spark");
    setTimeout(function () { btn.classList.remove("spark"); }, 320);
  }
  function starsOver(host) {
    if (noMotion() || !host) return;
    for (var k = 0; k < 2; k++) {
      (function (k) {
        var st = document.createElement("span");
        st.className = "cc-star";
        st.textContent = "★";
        st.style.left = (18 + k * 34) + "px";
        st.style.top = (k ? 40 : 74) + "px";
        st.style.animationDelay = (k * 70) + "ms";
        host.appendChild(st);
        setTimeout(function () { if (st.parentNode) st.parentNode.removeChild(st); }, 700);
      })(k);
    }
  }
  /* مكان لصور الشخصية الخمسة. لو الملف لسه مش موجود، مفيش حاجة بتظهر ومفيش أيقونة مكسورة. */
  function poseSlot(pose) {
    var im = document.createElement("img");
    im.className = "pose";
    im.alt = "";
    im.setAttribute("aria-hidden", "true");
    im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
    im.src = "assets/poses/" + pose + ".png";
    return im;
  }

  function renderStack() {
    var box = $("#stack"); if (!box) return;
    box.textContent = "";
    var d = data(S.stage);
    var i;

    /* في مرحلتك — أول ٣ شهور كلام عن الالتزام بس، وبعدها الفرق بيبدأ يبان.
       الكلام من عندها بالحرف. */
    var tip = el("button", "scc tip");
    tip.type = "button";
    tip.appendChild(el("span", "eb", "في مرحلتك"));
    tip.appendChild(el("span", "l1", S.today <= 90 ? "لسه بدري على الفرق. التزمي بالألينر." : "من هنا يبدأ الفرق."));
    tip.appendChild(poseSlot("wait"));
    tip.addEventListener("click", function () { openSheet(S.stage); });
    box.appendChild(tip);

    /* حاجة واحدة النهاردة — أول حاجة لسه معملهاش */
    var next = -1;
    for (i = 0; i < d.items.length; i++) if (!isOn(S.stage, i)) { next = i; break; }
    var one = el("button", "scc one");
    one.type = "button";
    one.appendChild(el("span", "eb", "حاجة واحدة النهاردة"));
    if (next >= 0) {
      one.appendChild(el("span", "l1", d.items[next].t));
      one.appendChild(el("span", "l2", d.items[next].why));
      one.appendChild(el("span", "go", "افتحي المرحلة ←"));
    } else {
      one.appendChild(el("span", "l1", "خلصتي كل حاجة في المرحلة دي"));
      one.appendChild(el("span", "l2", "برافو عليكي."));
      one.appendChild(el("span", "go", "المرحلة اللي بعدها ←"));
      one.classList.add("alldone");
    }
    one.addEventListener("click", function () { openSheet(S.stage); });
    box.appendChild(one);

    /* تذكير اللبس والنضافة */
    var wear = el("button", "scc wear" + (S.fade > 0.05 ? " late" : ""));
    wear.type = "button";
    wear.appendChild(el("span", "eb", "تذكير اللبس والنضافة"));
    /* قواعد اللبس — تلات سطور وبس، بالكلام اللي هي كتبته */
    var RULES = ["22 ساعة في اليوم", "بره وقت الأكل والشرب السخن", "نظفيه بماية فاترة وفرشاة"];
    RULES.forEach(function (t) { wear.appendChild(el("span", "l1", t)); });
    wear.appendChild(poseSlot("brush"));
    wear.addEventListener("click", function () {
      if (S.fade > 0.05) {                       /* the fix is the confirmation, not an article */
        var dp = document.querySelector(".demo"); if (dp) dp.open = true;
        var cb = document.getElementById("confirm");
        if (cb) { cb.scrollIntoView({ block: "center", behavior: "smooth" }); cb.focus({ preventScroll: true }); }
        toast("دوسي على «لبست الـ aligner الجديد».");
        return;
      }
      openSheet(S.stage);
    });
    box.appendChild(wear);

    /* فيديو — العيادة هي اللي بتبعت فيديوهات المراحل */
    var vid = el("button", "scc vid");
    vid.type = "button";
    vid.appendChild(el("span", "eb", "فيديو"));
    vid.appendChild(el("span", "play", "▶"));
    if (VIDEOS[S.stage]) {
      vid.appendChild(el("span", "l1", "فيديو المرحلة " + num(S.stage)));
      vid.appendChild(el("span", "l2", "دقيقة واحدة."));
      vid.addEventListener("click", function () { window.open(VIDEOS[S.stage], "_blank", "noopener"); });
    } else {
      vid.appendChild(el("span", "l1", S.complete ? "شوفي الفرق" : "فيديو المرحلة قريب"));
      vid.appendChild(el("span", "l2", S.complete ? "فيديو قبل وبعد." : "بادي بيشرحها في دقيقة لحد ما توصل."));
      vid.addEventListener("click", function () {
        if (S.complete) { window.open(AFTER, "_blank", "noopener"); return; }
        toast("فيديوهات المراحل هتيجي من العيادة. بادي بيشرحها دلوقتي.");
        openSheet(S.stage);
      });
    }
    box.appendChild(vid);
  }

  /* ---------- the ladder: past readable, now open, ahead blurred and locked ---------- */
  function renderLadder() {
    var box = $("#ladder"); if (!box) return;
    box.textContent = "";
    for (var n = 1; n <= S.total; n++) {
      (function (n) {
        var d = data(n);
        var past = n < S.stage, now = n === S.stage, locked = n > S.stage;
        var row = el("button", "lrow" + (past ? " done" : now ? " now" : " locked"));
        row.type = "button";
        row.setAttribute("data-stage", String(n));
        if (now) row.setAttribute("aria-current", "step");
        if (locked) row.setAttribute("aria-label", "المرحلة " + n + " مقفولة، " + openPhrase(n));

        var th = el("span", "thumb");
        th.innerHTML = thumb(n);
        if (locked) th.setAttribute("aria-hidden", "true");
        row.appendChild(th);

        var mid = el("span", "mid");
        mid.appendChild(el("span", "n", "المرحلة " + num(n)));
        var tg = el("span", "tag" + (locked ? " blurred" : ""), locked ? d.tag : tagFor(n));
        if (locked) tg.setAttribute("aria-hidden", "true");
        mid.appendChild(tg);
        row.appendChild(mid);

        var end = el("span", "end");
        if (now) {
          end.appendChild(el("span", "nowpill", "انتِ هنا"));
          var c = count(n);
          if (c) end.appendChild(el("span", "count", num(c) + "/" + num(d.items.length)));
        } else if (past) {
          end.appendChild(el("span", "donemark", "✓"));
          var pc = count(n);
          if (pc) end.appendChild(el("span", "count", num(pc) + "/" + num(d.items.length)));
        } else {
          end.appendChild(el("span", "lockpill", "مقفولة"));
          end.appendChild(el("span", "count", openPhrase(n)));
        }
        row.appendChild(end);

        row.addEventListener("click", function () {
          if (locked) { toast("المرحلة " + num(n) + " " + openPhrase(n) + " — بتفتح لوحدها."); return; }
          openSheet(n);
        });
        box.appendChild(row);
      })(n);
    }
  }

  /* ---------- the stage sheet ---------- */
  var sheetOpenFor = 0;
  var INFO_ROWS = [["بتعمل إيه", "doing"], ["هتحسي بإيه", "feel"], ["بيتظبط إزاي", "closing"], ["متقلقيش ليه", "calm"]];

  function openSheet(n, opts) {
    opts = opts || {};
    var wrap = $("#sheetwrap"), body = $("#sheetbody");
    if (!wrap || !body) return;
    var d = data(n); if (!d) return;
    sheetOpenFor = n;
    var past = n < S.stage;
    body.textContent = "";

    var top = el("div", "sheettop");
    var th = el("span", "thumb"); th.innerHTML = thumb(n); top.appendChild(th);
    var tt = el("div");
    var ttHead = el("div", "tt");
    ttHead.appendChild(el("span", "num", "المرحلة " + num(n) + " من " + num(S.total) +
      (n === S.stage ? " · انتِ هنا" : past ? " · مرحلة عدت" : "")));
    ttHead.appendChild(el("span", "tg", tagFor(n)));
    tt.appendChild(ttHead);
    tt.appendChild(el("div", "sub", "اليوم " + num(dayFrom(n)) + " – " + num(dayTo(n))));
    top.appendChild(tt);
    body.appendChild(top);

    if (past) body.appendChild(el("div", "ro", "مرحلة عدت — دي للمراجعة بس."));

    var s1 = el("div", "sect");
    s1.appendChild(el("div", "eb2", "المرحلة دي"));
    INFO_ROWS.forEach(function (r) {
      var v = d[r[1]];
      if (!v) return;
      var row = el("div", "info");
      row.appendChild(el("span", "lbl", r[0] + ":"));
      row.appendChild(el("span", "tx", v));
      s1.appendChild(row);
    });
    body.appendChild(s1);

    var s2 = el("div", "sect");
    var e2 = el("div", "eb2", "علّمي اللي عملتيه");
    var pg = el("span", "pg", "");
    e2.appendChild(pg);
    s2.appendChild(e2);

    function refreshPg() {
      pg.textContent = past ? "" : num(count(n)) + "/" + num(d.items.length);
    }

    d.items.forEach(function (it, i) {
      var on = isOn(n, i);
      var box = el("div", "chk" + (on ? " on" : ""));
      var b = el("button", "box"); b.type = "button";
      b.textContent = on ? "✓" : "";
      b.setAttribute("aria-label", (on ? "شيل العلامة عن " : "علّمي ") + it.t);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (past) b.disabled = true;
      b.addEventListener("click", function () {
        var nowOn = !isOn(n, i);
        setOn(n, i, nowOn);
        box.classList.toggle("on", nowOn);
        b.textContent = nowOn ? "✓" : "";
        b.setAttribute("aria-pressed", nowOn ? "true" : "false");
        refreshPg();
        renderStack();
        renderLadder();
        if (nowOn) {
          sparkAt(b);
          hopAndBlink();
          var dnow = data(n);
          if (dnow && count(n) === dnow.items.length) {
            var host = box.parentNode && box.parentNode.closest ? box.parentNode.closest(".sheet,.scc,.nowcard,.card") : null;
            starsOver(host || box.parentNode);
            toast("خلصتي المرحلة " + num(n) + " ✓");
          } else {
            toast("اتعلمت ✓");
          }
        }
      });
      box.appendChild(b);

      var body2 = el("div", "body");
      body2.appendChild(el("div", "t", it.t));
      body2.appendChild(el("div", "why", it.why));
      var rb = el("div", "rowb");
      var cls = it.chip === "Book" ? "book" : it.chip === "Doctor" ? "doctor" : "ask";
      var chip = el("button", "chip2 " + cls, it.chip);
      chip.type = "button";
      chip.addEventListener("click", function () { act(it, n); });
      rb.appendChild(chip);
      body2.appendChild(rb);
      box.appendChild(body2);
      s2.appendChild(box);
    });
    refreshPg();
    body.appendChild(s2);

    body.appendChild(el("div", "foot", "دي خطوات عملية بس — مش وصف لحالة سنانك. وصف كل مرحلة بيكتبه الدكتور، والكلام هنا مسودة."));

    wrap.hidden = false;
    requestAnimationFrame(function () { wrap.classList.add("open"); });
    document.body.style.overflow = "hidden";
    var sb = $(".sheet"); if (sb) sb.scrollTop = 0;
    closeFocus = document.activeElement;
    var x = $("#sheetx"); if (x) x.focus({ preventScroll: true });
  }

  var closeFocus = null;
  function closeSheet() {
    var wrap = $("#sheetwrap");
    if (!wrap || wrap.hidden) return;
    wrap.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(function () { wrap.hidden = true; }, 300);
    if (closeFocus && closeFocus.focus) closeFocus.focus({ preventScroll: true });
  }

  /* ---------- what the chips do ---------- */
  function act(it, n) {
    var msg;
    var label = it.t.replace(/^احجزي\s+/, "");
    if (it.chip === "Book") {
      msg = "مرحبًا كريستال كلير، عايزة أحجز ميعاد — " + label + " (المرحلة " + n + ")";
    } else if (it.chip === "Doctor") {
      msg = "مرحبًا كريستال كلير، عندي حاجة عايزة أسأل عنها الدكتور: " + label + " (المرحلة " + n + ")";
      toast("دي حاجة تكلمي فيها العيادة على 01028444281.");
    } else {
      document.dispatchEvent(new CustomEvent("cc:ask", { detail: { topic: it.topic } }));
      if (window.ccView) window.ccView("ask");
      closeSheet();
      return;
    }
    var a = document.createElement("a");
    a.href = WA + encodeURIComponent(msg);
    a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- toast ---------- */
  var tTimer = null;
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(tTimer);
    tTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- a new stage arriving should be obvious ---------- */
  function seenStage() { try { return Number(localStorage.getItem(SEEN)) || 0; } catch (e) { return 0; } }
  function markSeen(v) { try { localStorage.setItem(SEEN, String(v)); } catch (e) { /* ignore */ } }
  var seen = 0;
  function noteUnlock() {
    if (!seen) { seen = S.stage; markSeen(S.stage); return; }
    if (S.stage > seen) {
      seen = S.stage; markSeen(S.stage);
      var row = document.querySelector("#ladder .lrow.now");
      if (row) {
        row.classList.add("just");
        var pill = el("span", "newpill", "جديد");
        var nn = row.querySelector(".mid .n");
        if (nn) nn.appendChild(pill);
        setTimeout(function () { if (pill.parentNode) pill.parentNode.removeChild(pill); row.classList.remove("just"); }, 9000);
      }
      toast("المرحلة " + num(S.stage) + " فتحت — شوفي اللي فيها.");
    }
  }

  /* ---------- wire up ---------- */
  function renderAll() { renderPlan(); renderStack(); renderLadder(); }

  var lastTotal = 0;
  document.addEventListener("cc:stage", function (e) {
    if (e.detail) for (var k in e.detail) if (e.detail.hasOwnProperty(k)) S[k] = e.detail[k];
    if (lastTotal && S.total !== lastTotal) closeSheet();
    lastTotal = S.total;
    renderAll();
    noteUnlock();
  });

  function boot() {
    var x = $("#sheetx"); if (x) x.addEventListener("click", closeSheet);
    var jb = $("#jump");
    if (jb) jb.addEventListener("click", function () {
      var r = document.querySelector("#ladder .lrow.now");
      if (r) r.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    var bk = $("#sheetback"); if (bk) bk.addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
    if (window.CC_STATE) { try { for (var k in CC_STATE()) S[k] = CC_STATE()[k]; } catch (e2) {} }
    seen = seenStage();
    renderAll();
    noteUnlock();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* سطر واحد فوق الصفحة: المرحلة الحالية + حاجة النهاردة */
(function () {
  function paint() {
    var st = document.getElementById('nowstage');
    var du = document.getElementById('nowdo');
    if (!st || !du) return;
    var pill = document.querySelector('.planbar .pstage');
    if (pill && pill.textContent.trim()) st.textContent = pill.textContent.trim();
    var one = document.querySelector('#stack .scc.one .l1');
    var tip = document.querySelector('#stack .scc.tip .l1');
    var pick = (one && one.textContent.trim()) || (tip && tip.textContent.trim()) || '';
    du.textContent = pick ? 'النهاردة: ' + pick : 'النهاردة: مفيش حاجة مطلوبة منك';
  }
  document.addEventListener('DOMContentLoaded', function () {
    var card = document.getElementById('nowcard');
    if (card) card.addEventListener('click', function () {
      var row = document.querySelector('#ladder .lrow.now') || document.querySelector('#ladder .lrow');
      if (row) row.click();
    });
    paint();
    ['stack', 'planbar'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) new MutationObserver(paint).observe(n, { childList: true, subtree: true, characterData: true });
    });
  });
})();
