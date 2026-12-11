/* بادي — حالات الوش.
   نفس الشخصية اللي في assets/tooth.js، مفيش ولا خط في الجسم اتغيّر.
   اللي بيتغيّر الحواجب والبق بس:
     ok        الوش الافتراضي زي ما العيادة سلّمته
     concerned حاجب داخلي مرفوع وبق مقلوب — لما التأكيد يتأخر
     proud     حواجب مرفوعة وبق أكبر — عند مرحلة خلصت أو عند الخلاص
   buddyTooth(caseKey, stage, total, mood) -> SVG string
   لو tooth.js مش موجود بترجع "" و char.js بيرجع للبديل بتاعه. */
(function (root) {
  'use strict';

  var INK = '#2B3350';
  function n(v) { return (Math.round(v * 10) / 10).toString(); }

  /* البق: الـ path اللي في face() هو الوحيد اللي عليه stroke-linecap.
     بنقرا نقط البداية والتحكم والنهاية منه، فبنرسم البق الجديد في نفس مكانه بالظبط. */
  var MOUTH = /<path d="M(-?[\d.]+) (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)" fill="none" stroke="#2B3350" stroke-width="([\d.]+)" stroke-linecap="round"\/>/;

  function mouth(svg, mood) {
    return svg.replace(MOUTH, function (m, sx, sy, cx, cy, ex, ey, w) {
      sx = +sx; sy = +sy; cx = +cx; cy = +cy; ex = +ex; ey = +ey; w = +w;
      var deep = cy - sy;                       /* أكبر من صفر = ابتسامة */
      if (mood === 'concerned') {
        var k = 0.20;                           /* بق أصغر شوية، زي اللي مش مرتاح */
        var x1 = sx + (cx - sx) * k, y1 = sy + (cy - sy) * k;
        var x2 = ex + (cx - ex) * k, y2 = ey + (cy - ey) * k;
        var top = sy - Math.max(10, deep * 0.85);   /* نقطة التحكم فوق = بق مقلوب */
        return '<path d="M' + n(x1) + ' ' + n(y1) + 'Q' + n(cx) + ' ' + n(top) + ' ' + n(x2) + ' ' + n(y2) +
          '" fill="none" stroke="' + INK + '" stroke-width="' + n(w * 0.92) + '" stroke-linecap="round"/>';
      }
      /* proud: ابتسامة أوسع وأعمق */
      var g = 0.06;
      var px = sx - (cx - sx) * g, py = sy - (cy - sy) * g;
      var qx = ex - (cx - ex) * g, qy = ey - (cy - ey) * g;
      return '<path d="M' + n(px) + ' ' + n(py) + 'Q' + n(cx) + ' ' + n(cy + deep * 0.55) + ' ' + n(qx) + ' ' + n(qy) +
        '" fill="none" stroke="' + INK + '" stroke-width="' + n(w * 1.12) + '" stroke-linecap="round"/>';
    });
  }

  /* الحواجب: أول rect (العين الشمال) بيتلف عكس عقارب الساعة، والتاني معاها،
     فالطرف الداخلي بيطلع لفوق في الحالتين. */
  var BROW = /<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)" fill="#2B3350" opacity="0.85"\/>/g;

  function brows(svg, mood) {
    var i = 0;
    return svg.replace(BROW, function (m, x, y, w, h, rx) {
      var cx = +x + +w / 2, cy = +y + +h / 2;
      var left = i === 0; i++;
      var ang, dy = 0;
      if (mood === 'concerned') { ang = left ? -22 : 22; dy = -1; }
      else { ang = left ? 9 : -9; dy = -6; }        /* proud: مرفوعة */
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx +
        '" fill="#2B3350" opacity="0.85" transform="rotate(' + ang + ' ' + n(cx) + ' ' + n(cy) +
        ') translate(0 ' + dy + ')"/>';
    });
  }

  function moodify(svg, mood) {
    if (mood !== 'concerned' && mood !== 'proud') return svg;
    var out = mouth(svg, mood);
    out = brows(out, mood);
    /* الحالة في الكلام كمان، عشان اللي بيقرا بالسكرين ريدر يعرف */
    return out.replace('aria-label="Aligner Buddy"',
      'aria-label="بادي' + (mood === 'concerned' ? ' — مستني تأكيدك' : ' — مبسوط') + '"');
  }

  function buddyTooth(caseKey, stage, total, mood) {
    if (typeof root.toothSvg !== 'function') return '';
    var svg = root.toothSvg(caseKey, stage, total);
    if (!svg || typeof svg !== 'string') return '';
    return moodify(svg, mood || 'ok');
  }

  root.buddyTooth = buddyTooth;
  root.buddyMoodify = moodify;
  if (typeof module !== 'undefined' && module.exports) module.exports = { buddyTooth: buddyTooth, moodify: moodify };
})(typeof globalThis !== 'undefined' ? globalThis : this);
