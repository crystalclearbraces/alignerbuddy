/* الرفيق — companion preview.
   Demo data only. No patient data, no network, no storage. */
(function () {
  "use strict";

  var DAYS = 10;       /* days per aligner, as the tracker uses today */

  /* the plan length is what the clinic sets, not a fixed 20:
     360 days -> 36 stages, 180 -> 18, 720 -> 72. */
  var PLAN_KEY = "cc_plan_v1";
  function todayISO() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  var S = { confirmed: 1, today: 6, totalDays: 360, caseType: "crowding", uid: 0, planStart: todayISO() };

  function readPlan() { try { return JSON.parse(localStorage.getItem(PLAN_KEY) || "null"); } catch (e) { return null; } }
  function savePlan() {
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify({
        months: Math.max(1, Math.round(S.totalDays / 30)), startedAt: S.planStart, caseType: S.caseType
      }));
    } catch (e) { /* private mode: the plan lasts this session */ }
  }

  function stages() { return Math.max(1, Math.ceil(S.totalDays / DAYS)); }

  /* the written content is 20 arc steps; a longer plan reuses them in order,
     so 36 stages still walk the same story from start to retention. */
  function ci(n) {
    var N = window.CC_STEPS || 54;
    return Math.max(1, Math.min(N, Math.round(n) || 1));
  }
  /* the four lines for her case, in order: doing, feel, closing, calm */
  function stageContent(n) {
    if (!window.CC_STEP_INFO) return null;
    return window.CC_STEP_INFO(S.caseType || "crowding", ci(n)) || null;
  }
  function stageItems(n) {
    var list = window.CC_ITEMS || [];
    if (!list.length) return [];
    var T = stages();
    if (T <= 1) return list[0];
    var i = Math.max(1, Math.min(list.length, 1 + Math.round((n - 1) * (list.length - 1) / (T - 1))));
    return list[i - 1] || list[0];
  }

  var $ = function (s) { return document.querySelector(s); };

  /* ---------- colour helpers ---------- */
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function rgb(a) { return "rgb(" + a.map(function (v) { return Math.round(v); }).join(",") + ")"; }
  function mix(c1, c2, t) {
    var a = hex(c1), b = hex(c2);
    return rgb([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ar(v) { return String(v); }

  /* ---------- the character ----------
     stage 1..20, fade 0..1 (0 = bright, 1 = faded), opts.complete = graduated */
  function charSVG(stage, fade, opts) {
    opts = opts || {};
    var u = "c" + (++S.uid);
    var T = opts.total || stages();
    var t = clamp((stage - 1) / Math.max(1, T - 1), 0, 1);    /* 0 at the first stage, 1 at the last */
    var body1 = mix("#f7fbff", "#d8ecfb", t);
    var body2 = mix("#cfe7fa", "#4d9fdc", t);
    var tier = Math.max(1, Math.min(5, Math.ceil(t * 5) || 1)); /* 1..5, by progress */
    var glow = clamp(0.12 + t * 0.55, 0, 0.75) * (1 - fade);
    var eyeOpen = 1 - 0.82 * fade;                            /* eyes narrow as it fades */
    var eyeRy = 4.6 * eyeOpen;
    var smile = 1 - 1.35 * fade;                              /* 1 = full smile, <0 = flat/down */
    var cheek = 0.30 * t * (1 - fade);
    var scale = 0.88 + 0.12 * t;
    var lid = fade > 0.45;

    var out = [];
    out.push('<svg class="char" viewBox="0 0 120 120" width="120" height="120" role="img" aria-hidden="true">');
    out.push('<defs><radialGradient id="' + u + 'g"><stop offset="0" stop-color="#92C9F2" stop-opacity="' + glow.toFixed(2) + '"/><stop offset="1" stop-color="#92C9F2" stop-opacity="0"/></radialGradient>');
    out.push('<linearGradient id="' + u + 'b" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="' + body1 + '"/><stop offset="1" stop-color="' + body2 + '"/></linearGradient></defs>');

    out.push('<circle cx="60" cy="60" r="52" fill="url(#' + u + 'g)"/>');

    out.push('<g transform="translate(60 62) scale(' + scale.toFixed(3) + ') translate(-60 -62)">');

    /* the aligner it lives in: a clear tray the companion sits in */
    out.push('<path d="M13 64 Q60 114 107 64" fill="none" stroke="#92C9F2" stroke-width="5" stroke-linecap="round" opacity="0.55"/>');
    out.push('<path d="M19 66 Q60 106 101 66" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>');

    /* body */
    out.push('<path d="M60 18 C86 18 100 40 100 62 C100 86 84 100 60 100 C36 100 20 86 20 62 C20 40 34 18 60 18 Z" fill="url(#' + u + 'b)" stroke="#12344d" stroke-width="2.6" stroke-opacity="0.9"/>');

    /* cheeks */
    if (cheek > 0.02) {
      out.push('<ellipse cx="37" cy="70" rx="7" ry="4.6" fill="#ffb9c8" opacity="' + cheek.toFixed(2) + '"/>');
      out.push('<ellipse cx="83" cy="70" rx="7" ry="4.6" fill="#ffb9c8" opacity="' + cheek.toFixed(2) + '"/>');
    }

    /* eyes */
    if (lid) {
      out.push('<path d="M40 57 q6 -5 12 0" fill="none" stroke="#12344d" stroke-width="3" stroke-linecap="round"/>');
      out.push('<path d="M68 57 q6 -5 12 0" fill="none" stroke="#12344d" stroke-width="3" stroke-linecap="round"/>');
    } else {
      out.push('<ellipse cx="46" cy="57" rx="4.6" ry="' + eyeRy.toFixed(2) + '" fill="#12344d"/>');
      out.push('<ellipse cx="74" cy="57" rx="4.6" ry="' + eyeRy.toFixed(2) + '" fill="#12344d"/>');
      out.push('<circle cx="47.6" cy="55.2" r="1.5" fill="#ffffff" opacity="' + (1 - fade).toFixed(2) + '"/>');
      out.push('<circle cx="75.6" cy="55.2" r="1.5" fill="#ffffff" opacity="' + (1 - fade).toFixed(2) + '"/>');
    }

    /* mouth: the thing that makes it a companion */
    var my = 76 - Math.max(0, smile) * 2;
    var dip = 9 * smile;
    out.push('<path d="M44 ' + my.toFixed(1) + ' Q60 ' + (my + dip).toFixed(1) + ' 76 ' + my.toFixed(1) + '" fill="none" stroke="#12344d" stroke-width="3.4" stroke-linecap="round"/>');

    /* stage accessories */
    if (tier === 1) {
      out.push('<path d="M60 18 q0 -9 7 -12" fill="none" stroke="#1c7a43" stroke-width="2.6" stroke-linecap="round"/>');
      out.push('<path d="M67 6 q7 1 7 8 q-8 1 -7 -8 Z" fill="#8fd6a8" stroke="#1c7a43" stroke-width="1.8"/>');
    } else if (tier === 2) {
      out.push('<path d="M60 18 q0 -10 8 -13" fill="none" stroke="#1c7a43" stroke-width="2.6" stroke-linecap="round"/>');
      out.push('<path d="M68 5 q8 1 8 9 q-9 1 -8 -9 Z" fill="#8fd6a8" stroke="#1c7a43" stroke-width="1.8"/>');
      out.push('<path d="M52 18 q0 -8 -7 -11" fill="none" stroke="#1c7a43" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<path d="M45 7 q-7 1 -7 8 q8 1 7 -8 Z" fill="#8fd6a8" stroke="#1c7a43" stroke-width="1.8"/>');
    } else if (tier === 3) {
      out.push('<path d="M96 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#92C9F2" stroke="#4d9fdc" stroke-width="1.4"/>');
      out.push('<path d="M24 44 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#92C9F2" stroke="#4d9fdc" stroke-width="1.4"/>');
    } else if (tier === 4) {
      out.push('<path d="M18 58 q-12 -4 -12 -16 q10 2 14 10" fill="#eaf5fd" stroke="#4d9fdc" stroke-width="2.2" stroke-linejoin="round"/>');
      out.push('<path d="M102 58 q12 -4 12 -16 q-10 2 -14 10" fill="#eaf5fd" stroke="#4d9fdc" stroke-width="2.2" stroke-linejoin="round"/>');
      out.push('<path d="M96 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#92C9F2" stroke="#4d9fdc" stroke-width="1.4"/>');
    } else {
      out.push('<path d="M18 58 q-12 -4 -12 -16 q10 2 14 10" fill="#eaf5fd" stroke="#4d9fdc" stroke-width="2.2" stroke-linejoin="round"/>');
      out.push('<path d="M102 58 q12 -4 12 -16 q-10 2 -14 10" fill="#eaf5fd" stroke="#4d9fdc" stroke-width="2.2" stroke-linejoin="round"/>');
      out.push('<path d="M40 16 l6 -12 7 8 7 -8 6 12 Z" fill="#92C9F2" stroke="#12344d" stroke-width="2" stroke-linejoin="round"/>');
    }

    if (opts.complete) {
      out.push('<path d="M34 16 l26 -8 26 8 -26 8 Z" fill="#12344d"/>');
      out.push('<path d="M86 16 v12" stroke="#12344d" stroke-width="2.4"/>');
      out.push('<circle cx="86" cy="30" r="3" fill="#92C9F2" stroke="#12344d" stroke-width="1.6"/>');
    }
    out.push('</g></svg>');
    return out.join("");
  }

  /* ---------- the drawing slot ----------
     assets/tooth.js holds toothSvg(caseKey, stage, total). When the real one lands
     it replaces that file and nothing here changes. Until then the stand-in draws. */
  function drawChar(stage, fade, opts) {
    opts = opts || {};
    var total = opts.total || stages();
    var key = S.caseType || "crowding";
    /* الوش بيتغيّر بالحالة: عادي، قلقان لما التأكيد يتأخر، مبسوط عند الخلاص أو مرحلة خلصت */
    var mood = opts.mood || (opts.complete ? "proud" : (fade > 0.05 ? "concerned" : "ok"));
    if (typeof window.buddyTooth === "function") {
      try {
        var faceOut = window.buddyTooth(key, stage, total, mood);
        if (faceOut && faceOut.indexOf("<svg") >= 0) return faceOut;
      } catch (e0) {
        if (window.console && console.warn) console.warn("buddyTooth failed, using the plain character", e0);
      }
    }
    if (typeof window.toothSvg === "function") {
      try {
        var out = window.toothSvg(key, stage, total);
        if (out && typeof out === "string" && out.indexOf("<svg") >= 0) return out;
      } catch (e) {
        if (window.console && console.warn) console.warn("toothSvg failed, using the stand-in", e);
      }
    }
    return charSVG(stage, fade, { complete: opts.complete, total: total });
  }

  /* a drawing meant for <img> needs its own namespace and a viewBox, and must not
     carry a fixed size — the container decides how big it is. */
  function svgForImage(s) {
    return s.replace(/<svg\b([^>]*)>/i, function (m, attrs) {
      var w = /\swidth="([\d.]+)"/i.exec(attrs), h = /\sheight="([\d.]+)"/i.exec(attrs);
      var a = attrs.replace(/\s(width|height)="[^"]*"/gi, "");
      if (!/viewBox/i.test(a)) a += ' viewBox="0 0 ' + (w ? w[1] : 120) + " " + (h ? h[1] : 120) + '"';
      if (!/xmlns/i.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
      return "<svg" + a + ">";
    });
  }

  /* ---------- state maths (what the tracker can actually know) ---------- */
  /* the calendar says which aligner she should be on (10 days each, as the tracker does today);
     the character shows the one she has actually confirmed wearing. */
  function expectedStage() { return clamp(Math.floor((S.today - 1) / DAYS) + 1, 1, stages()); }

  function stateNow() {
    var expected = expectedStage();
    var confirmed = clamp(S.confirmed, 1, stages());
    var dueDay = expected * DAYS;                      /* the day this aligner ends */
    var overdue = Math.max(0, S.today - confirmed * DAYS);
    var fade = clamp(overdue / 6, 0, 1);
    var complete = confirmed >= stages() && S.today >= S.totalDays;
    var daysLeft = Math.max(0, dueDay - S.today);
    return { stage: confirmed, expected: expected, overdue: overdue, fade: fade,
             complete: complete, daysLeft: daysLeft, dueDay: dueDay,
             total: stages(), totalDays: S.totalDays, days: DAYS, caseType: S.caseType };
  }

  var LINE = {
    ok: "يلا نكمّل، إحنا ماشيين حلو.",
    soon: "أنا هنا معاك، لبسيني النهارده.",
    late: "أنا لسه هنا… مستنيكي تلبسيني.",
    done: "خلّصنا! شوفي الفرق."
  };

  function paint() {
    var st = stateNow();
    var fade = st.complete ? 0 : st.fade;

    $("#charwrap").innerHTML = drawChar(st.stage, fade, { complete: st.complete });
    var svg = $("#charwrap svg");
    svg.setAttribute("class", "big char");
    svg.style.filter = fade > 0 ? "saturate(" + (1 - 0.62 * fade).toFixed(2) + ") brightness(" + (1 - 0.05 * fade).toFixed(2) + ")" : "none";

    var ring = $("#ring");
    ring.style.opacity = String((0.35 + 0.45 * (st.stage / stages())) * (1 - fade));
    ring.style.transform = "scale(" + (0.92 + 0.08 * (st.stage / stages())).toFixed(3) + ")";

    /* البادج بيقول Aligner — نفس الرقم بكلمة واحدة. السلم وكروت المراحل تفضل «المرحلة». */
    $("#stagenum").textContent = st.complete ? "Aligner " + ar(stages()) + " من " + ar(stages()) : "Aligner " + ar(st.stage) + " من " + ar(stages());
    var _st = $("#stagetag"); if (_st) _st.textContent = $("#stagenum").textContent;

    var line = st.complete ? LINE.done : (fade > 0.05 ? LINE.late : (st.daysLeft <= 2 ? LINE.soon : LINE.ok));
    $("#say").textContent = line;

    $("#f-aligner").textContent = "Aligner " + st.stage;
    $("#f-alignercap").textContent = "من " + stages();

    var mood = $("#mood");
    if (st.complete) { mood.textContent = "بادي كبر — التخرج"; mood.className = "mood ok"; }
    else if (fade > 0.05) { mood.textContent = "بادي باهت — محتاج تأكيد"; mood.className = "mood warn"; }
    else { mood.textContent = "بادي في أحسن حال"; mood.className = "mood ok"; }

    var noNew = st.stage >= st.expected || st.stage >= stages();
    $("#confirm").disabled = noNew;
    $("#hint").textContent = st.complete ? "الخطة خلصت."
      : noNew ? "لسه مفيش الاينر الجديد."
      : "الاينر الجديد مستنيكي — دوسي لما تلبسيه.";
    var fe = $("#f-expect"); if (fe) fe.textContent = String(st.expected);
    $("#today").value = String(S.today);
    $("#daynow").textContent = "اليوم " + ar(S.today) + " من " + ar(S.totalDays);
    $("#grad").hidden = !st.complete;
    var fl = $("#f-late"); if (fl) fl.textContent = st.overdue > 0 ? ("+" + ar(st.overdue)) : "تمام";
    var flc = $("#f-latecap"); if (flc) flc.textContent = st.overdue > 0 ? "يوم تأخير" : "مفيش تأخير";

    document.dispatchEvent(new CustomEvent("cc:stage", { detail: {
      stage: st.stage, expected: st.expected, today: S.today, daysLeft: st.daysLeft,
      overdue: st.overdue, fade: fade, complete: st.complete,
      total: stages(), totalDays: S.totalDays, days: DAYS, caseType: S.caseType
    } }));

    /* stage gallery (only when the old grid is on the page) */
    var g = $("#grid");
    if (!g) return;
    if (!g.dataset.built) {
      var html = "";
      for (var i = 1; i <= stages(); i++) {
        html += '<div class="tile" data-stage="' + i + '">' + charSVG(i, 0) + "<i>" + i + "</i></div>";
      }
      g.innerHTML = html;
      g.dataset.built = "1";
    }
    Array.prototype.forEach.call(g.children, function (el) {
      el.className = "tile" + (Number(el.getAttribute("data-stage")) === st.stage ? " on" : "");
    });
  }


  /* ---------- stage cards ----------
     One card per stage: the character, what is happening in the mouth at this
     stage and why, and one small thing she can do.
     EVERY text below is a placeholder. The clinic writes the real copy. */
  var LINE_LABEL = { doing: "بتعمل إيه", feel: "هتحسي بإيه", closing: "بيتظبط إزاي", calm: "متقلقيش ليه" };
  function cardLines(src) {
    if (!src) return [];
    return ["doing", "feel", "closing", "calm"].filter(function (k) { return !!src[k]; })
      .map(function (k) { return { k: k, label: LINE_LABEL[k], text: src[k] }; });
  }

  var cardImgs = {};


  function charImage(stage, cb) {
    if (STAGE_ART_DIR) {
      var key = "art" + stage;
      if (cardImgs[key] !== undefined) { cb(cardImgs[key]); return; }
      var art = new Image();
      art.onload = function () { cardImgs[key] = art; cb(art); };
      art.onerror = function () { cardImgs[key] = null; cb(null); };
      art.src = artPath(stage);
      return;
    }
    if (cardImgs[stage]) { cb(cardImgs[stage]); return; }
    var img = new Image();
    img.onload = function () { cardImgs[stage] = img; cb(img); };
    img.onerror = function () { cb(null); };
    img.src = "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(svgForImage(drawChar(stage, 0, { complete: stage >= stages(), total: stages() })));
  }

  function wrapText(ctx, text, maxW) {
    var words = String(text).split(" "), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* The mascot art slot. The drawing is one tooth, no boy/girl variants, and there
     will be six case types. Drop the files in assets/stages/<case>/01.png .. NN.png
     (one per stage, two digits) and set this to "assets/stages/". Until then the
     built-in SVG is the stand-in and nothing else has to change. */
  var STAGE_ART_DIR = "";
  function artPath(stage) {
    var c = S.caseType || "default";
    return STAGE_ART_DIR + c + "/" + (stage < 10 ? "0" : "") + stage + ".png";
  }

  function setPlan(months) {
    S.totalDays = Math.max(10, Math.round(Number(months) * 30));
    S.confirmed = Math.min(S.confirmed, stages());
    S.today = clamp(S.today, 1, S.totalDays);
    var sl = $("#today");
    if (sl) sl.max = String(S.totalDays);
    var dt = $("#daytotal");
    if (dt) dt.textContent = S.totalDays + " يوم";
    paint();
  }

  function boot() {
    S.confirmed = 1;
    S.today = 6;
    var saved = readPlan();
    if (saved && saved.months) {
      S.totalDays = Math.max(10, Math.round(Number(saved.months) * 30));
      if (saved.startedAt) S.planStart = saved.startedAt;
      if (saved.caseType) S.caseType = saved.caseType;
    }
    var mo = $("#months");
    if (mo) {
      mo.value = String(Math.round(S.totalDays / 30));
      mo.addEventListener("change", function () { setPlan(this.value); });
    }
    var cs = $("#case");
    if (cs) {
      /* the picker reads the live list from the character file, so it can never
         drift out of step with the art */
      var keys = window.toothCases || ["crowding"];
      var names = window.CC_CASE_NAMES || {};
      cs.textContent = "";
      keys.forEach(function (k) {
        var o = document.createElement("option");
        o.value = k; o.textContent = names[k] || k;
        cs.appendChild(o);
      });
      if (keys.indexOf(S.caseType) < 0) S.caseType = keys[0];
      cs.value = S.caseType || keys[0];
      cs.addEventListener("change", function () { S.caseType = this.value; savePlan(); paint(); });
    }
    setPlan(S.totalDays / 30);
    paint();

    $("#confirm").addEventListener("click", function () {
      if (S.confirmed >= stages() || S.confirmed >= expectedStage()) return;
      S.confirmed += 1;                 /* the moment she confirms, it comes back */
      paint();
    });
    $("#today").addEventListener("input", function () {
      S.today = Number(this.value);
      paint();
    });
    $("#reset").addEventListener("click", function () { S.confirmed = 1; S.today = 6; paint(); });
  }

  /* the home build (ladder, stage sheet, daily stack) draws the same character */
  window.CC_CHAR = drawChar;          /* every caller gets the real character */
  window.CC_CHAR_FALLBACK = charSVG;  /* the stand-in, until the art lands */
  window.CC_CASE = {
    list: function () { return (window.toothCases || ["crowding"]).slice(); },
    get: function () { return S.caseType || "crowding"; },
    set: function (k) { S.caseType = k; savePlan(); paint(); }
  };
  window.CC_STATE = stateNow;
  window.CC_PLAN = { months: function () { return Math.max(1, Math.round(S.totalDays / 30)); },
                     startedAt: function () { return S.planStart; },
                     save: savePlan,
                     read: readPlan };
  window.CC_DEMO = { confirm: function () { var b = $("#confirm"); if (b && !b.disabled) b.click(); },
                     setPlan: setPlan,
                     setDay: function (d) { S.today = clamp(Number(d) || 1, 1, S.totalDays); paint(); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
