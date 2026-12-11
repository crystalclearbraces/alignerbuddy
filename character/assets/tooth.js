/* Aligner Buddy tooth character.
 * toothSvg(caseKey, stage, total) -> SVG string. No dependencies, no network.
 * caseKey: spacing | crowding | openbite | protrusion | crossbite
 * (a 'canine' key is still defined for backward compatibility but is not a live case)
 * Every quantity is interpolated by t = (stage-1)/(total-1), so any stage count works.
 */
(function (root) {
  'use strict';

  var INK = '#2B3350', BLUSH = '#F0A2B8', BASE = 118.0;
  var uid = 0;

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, f) {
    var A = hex(a), B = hex(b), o = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.max(0, Math.min(255, Math.round(A[i] * (1 - f) + B[i] * f)));
      o += (v < 16 ? '0' : '') + v.toString(16);
    }
    return o.toUpperCase();
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function n1(v) { return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function sparkle(cx, cy, R, fill, op) {
    var k = 0.14 * R;
    var d = 'M' + n1(cx) + ' ' + n1(cy - R) +
      'Q' + n1(cx + k) + ' ' + n1(cy - k) + ' ' + n1(cx + R) + ' ' + n1(cy) +
      'Q' + n1(cx + k) + ' ' + n1(cy + k) + ' ' + n1(cx) + ' ' + n1(cy + R) +
      'Q' + n1(cx - k) + ' ' + n1(cy + k) + ' ' + n1(cx - R) + ' ' + n1(cy) +
      'Q' + n1(cx - k) + ' ' + n1(cy - k) + ' ' + n1(cx) + ' ' + n1(cy - R) + 'Z';
    return '<path d="' + d + '" fill="' + fill + '" opacity="' + op.toFixed(2) + '"/>';
  }

  function toothPath(hw, top, bot) {
    var h = bot - top, wa = top + h * 0.60, tw = hw * 0.62,
      notch = wa + h * 0.12, g = hw * 0.94;
    var p = [
      ['M', -g, top + h * 0.32],
      ['C', -hw, top + h * 0.04, -hw * 0.64, top - h * 0.07, 0.0, top - h * 0.07],
      ['C', hw * 0.64, top - h * 0.07, hw, top + h * 0.04, g, top + h * 0.32],
      ['C', hw * 1.00, top + h * 0.48, g + hw * 0.02, wa - h * 0.06, g, wa],
      ['C', g * 0.99, wa + h * 0.17, g * 0.96, bot, tw, bot],
      ['C', tw * 0.58, bot, tw * 0.54, bot - h * 0.12, tw * 0.42, notch],
      ['C', tw * 0.28, notch - h * 0.03, -tw * 0.28, notch - h * 0.03, -tw * 0.42, notch],
      ['C', -tw * 0.54, bot - h * 0.12, -tw * 0.58, bot, -tw, bot],
      ['C', -g * 0.96, bot, -g * 0.99, wa + h * 0.17, -g, wa],
      ['C', -g - hw * 0.02, wa - h * 0.06, -hw * 1.00, top + h * 0.48, -g, top + h * 0.32]
    ];
    var out = [];
    for (var i = 0; i < p.length; i++) {
      var seg = p[i], s = seg[0];
      for (var j = 1; j < seg.length; j++) s += n1(seg[j]) + (j < seg.length - 1 ? ' ' : '');
      out.push(s);
    }
    return out.join(' ') + 'Z';
  }

  function face(cx, cy, r, smile, brow) {
    var o = [], s, ex, bw, bh, mw;
    for (s = -1; s <= 1; s += 2) {
      ex = cx + s * r * 1.28;
      o.push('<ellipse cx="' + n1(ex) + '" cy="' + n1(cy) + '" rx="' + n1(r) + '" ry="' + n1(r * 1.08) + '" fill="#FFFFFF"/>');
      o.push('<ellipse cx="' + n1(ex) + '" cy="' + n1(cy) + '" rx="' + n1(r) + '" ry="' + n1(r * 1.08) +
        '" fill="none" stroke="' + INK + '" stroke-width="' + n1(r * 0.13) + '"/>');
      o.push('<circle cx="' + n1(ex) + '" cy="' + n1(cy + r * 0.05) + '" r="' + n1(r * 0.47) + '" fill="' + INK + '"/>');
      o.push('<circle cx="' + n1(ex - r * 0.26) + '" cy="' + n1(cy - r * 0.26) + '" r="' + n1(r * 0.22) + '" fill="#FFFFFF" opacity="0.95"/>');
      o.push('<circle cx="' + n1(ex + r * 0.27) + '" cy="' + n1(cy + r * 0.30) + '" r="' + n1(r * 0.10) + '" fill="#FFFFFF" opacity="0.70"/>');
      bw = r * 1.26; bh = r * 0.26;
      o.push('<rect x="' + n1(ex - bw / 2) + '" y="' + n1(cy - r * 1.78 - bh / 2 - brow) + '" width="' + n1(bw) +
        '" height="' + n1(bh) + '" rx="' + n1(bh / 2) + '" fill="' + INK + '" opacity="0.85"/>');
    }
    mw = r * 1.40;
    o.push('<path d="M' + n1(cx - mw / 2) + ' ' + n1(cy + r * 1.32) + 'Q' + n1(cx) + ' ' + n1(cy + r * (1.32 + 0.42 * smile)) +
      ' ' + n1(cx + mw / 2) + ' ' + n1(cy + r * 1.32) + '" fill="none" stroke="' + INK +
      '" stroke-width="' + n1(Math.max(4.4, r * 0.24)) + '" stroke-linecap="round"/>');
    return o.join('');
  }

  function cheeks(cx, cy, r, u) {
    return '<ellipse cx="' + n1(cx - r * 2.45) + '" cy="' + n1(cy + r * 0.92) + '" rx="' + n1(r * 0.90) + '" ry="' + n1(r * 0.56) + '" fill="url(#' + u + 'ck)"/>' +
      '<ellipse cx="' + n1(cx + r * 2.45) + '" cy="' + n1(cy + r * 0.92) + '" rx="' + n1(r * 0.90) + '" ry="' + n1(r * 0.56) + '" fill="url(#' + u + 'ck)"/>';
  }

  function defs(t, u) {
    var bot = mix('#CBD9F4', '#C6B6F2', t);
    return '<defs>' +
      '<linearGradient id="' + u + 'tb" x1="0" y1="-130" x2="0" y2="140" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#FCFDFF"/>' +
      '<stop offset="0.85" stop-color="' + mix(bot, '#FFFFFF', 0.45) + '"/><stop offset="1" stop-color="' + bot + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'nb" x1="0" y1="-120" x2="0" y2="130" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#F4F7FD"/><stop offset="1" stop-color="#DFE7F6"/></linearGradient>' +
      '<radialGradient id="' + u + 'vs"><stop offset="0" stop-color="#B9C7E8" stop-opacity="' + lerp(0.34, 0.52, t).toFixed(2) + '"/>' +
      '<stop offset="1" stop-color="#B9C7E8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'hl"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'ck"><stop offset="0" stop-color="' + BLUSH + '" stop-opacity="' + lerp(0.40, 0.58, t).toFixed(2) + '"/>' +
      '<stop offset="1" stop-color="' + BLUSH + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'sh"><stop offset="0" stop-color="#8C82A6" stop-opacity="0.26"/>' +
      '<stop offset="1" stop-color="#8C82A6" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'gl"><stop offset="0" stop-color="#CDBFF3" stop-opacity="' + lerp(0, 0.18, t).toFixed(2) + '"/>' +
      '<stop offset="1" stop-color="#CDBFF3" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }

  function tooth(u, x, hw, top, bot, tilt, sc, faint, t, faceOn, smile, brow, eyeR) {
    var d = toothPath(hw, top, bot), cy = (top + bot) / 2, o = [];
    if (faint) {
      o.push('<path d="' + d + '" fill="url(#' + u + 'nb)"/>');
    } else {
      if (t > 0.01) {
        o.push('<ellipse cx="0" cy="' + n1(cy) + '" rx="' + n1(hw * 1.30) + '" ry="' + n1((bot - top) * 0.50) + '" fill="url(#' + u + 'gl)"/>');
      }
      o.push('<path d="' + d + '" fill="url(#' + u + 'tb)"/>');
      o.push('<path d="' + d + '" fill="none" stroke="#B7C9EA" stroke-width="2.2" opacity="0.8"/>');
      o.push('<ellipse cx="' + n1(hw * 0.55) + '" cy="' + n1(bot * 0.52) + '" rx="' + n1(hw) + '" ry="' + n1((bot - top) * 0.40) + '" fill="url(#' + u + 'vs)"/>');
      o.push('<ellipse cx="' + n1(-hw * 0.44) + '" cy="' + n1(top + (bot - top) * 0.20) + '" rx="' + n1(hw * 0.58) + '" ry="' + n1((bot - top) * 0.26) + '" fill="url(#' + u + 'hl)"/>');
      if (faceOn) {
        var fy = top + (bot - top) * 0.30;
        o.push(cheeks(0, fy, eyeR, u));
        o.push(face(0, fy, eyeR, smile, brow));
      }
    }
    return '<g transform="translate(' + n1(x) + ' 0) translate(0 ' + n1(cy) + ') rotate(' + n1(tilt) +
      ') translate(0 ' + n1(-cy) + ') scale(' + sc.toFixed(3) + ')">' + o.join('') + '</g>';
  }

  // case table: [stage-1 value, last-stage value]
  var CASE = {
    spacing: { hw: [58, 90], nx: [154, 126], nt: [0, 0], ht: [0, 0], lift: [0, 0], sc: [0.84, 1.0], dx: [0, 0], behind: false },
    crowding: { hw: [80, 90], nx: [84, 130], nt: [24, 0], ht: [-18, 0], lift: [0, 0], sc: [0.84, 1.0], dx: [0, 0], behind: false },
    openbite: { hw: [84, 90], nx: [132, 128], nt: [0, 0], ht: [0, 0], lift: [46, 0], sc: [0.84, 1.0], dx: [0, 0], behind: false },
    protrusion: { hw: [84, 90], nx: [130, 128], nt: [0, 0], ht: [-13, 0], lift: [0, 0], sc: [1.20, 1.0], dx: [0, 0], behind: false },
    crossbite: { hw: [78, 90], nx: [72, 128], nt: [-10, 0], ht: [0, 0], lift: [0, 0], sc: [0.90, 1.0], dx: [0, 0], behind: true, ntop: [4, 8] },
    // retired case: kept so old links/keys still render, not shown in the app
    canine: { hw: [72, 90], nx: [112, 128], nt: [0, 0], ht: [-6, 0], lift: [72, 0], sc: [0.76, 1.0], dx: [38, 0], behind: false }
  };

  function toothSvg(caseKey, stage, total) {
    var c = CASE[caseKey] || CASE.spacing;
    total = Math.max(1, Math.floor(total || 1));
    stage = clamp(Math.floor(stage || 1), 1, total);
    var t = total <= 1 ? 0 : (stage - 1) / (total - 1);
    var u = 'tb' + (++uid) + '_';

    var hw = lerp(c.hw[0], c.hw[1], t),
      nx = lerp(c.nx[0], c.nx[1], t),
      nt = lerp(c.nt[0], c.nt[1], t),
      ht = lerp(c.ht[0], c.ht[1], t),
      lift = lerp(c.lift[0], c.lift[1], t),
      sc = lerp(c.sc[0], c.sc[1], t),
      dx = lerp(c.dx[0], c.dx[1], t),
      ntop = c.ntop || [30, 8];

    var heroTop = lerp(-96, -120, t),
      heroBot = BASE + 20 - lift,
      nbHw = lerp(40, 44, t),
      nbTop = lerp(ntop[0], ntop[1], t),
      nbBot = BASE + 20;

    var smile = lerp(0.45, 1.25, t),
      brow = lerp(8.0, 0.0, t),
      eyeR = lerp(25.0, 23.0, t);

    var hero = tooth(u, dx, hw, heroTop, heroBot, ht, sc, false, t, true, smile, brow, eyeR);
    var nl = tooth(u, -nx, nbHw, nbTop, nbBot, nt, 1.0, true, t);
    var nr = tooth(u, nx, nbHw, nbTop, nbBot, -nt, 1.0, true, t);

    var o = [defs(t, u), '<g transform="translate(0 6) scale(0.94)">'];
    o.push('<ellipse cx="0" cy="' + n1(BASE + 30) + '" rx="186" ry="26" fill="url(#' + u + 'sh)"/>');
    if (lift > 1) {
      o.push('<ellipse cx="' + n1(dx * 0.6) + '" cy="' + n1(BASE + 24) + '" rx="56" ry="9" fill="#8C82A6" opacity="' +
        (0.20 * Math.min(1, lift / 30)).toFixed(2) + '"/>');
    }
    if (c.behind && t < 0.5) { o.push(hero, nl, nr); } else { o.push(nl, nr, hero); }
    if (t > 0.02) o.push(sparkle(-176, -96, lerp(12, 24, t), mix('#BBD6F5', '#A98BE0', t), lerp(0.45, 0.9, t)));
    if (t > 0.35) o.push(sparkle(166, -34, lerp(10, 16, t), mix('#BBD6F5', '#A98BE0', t), lerp(0.3, 0.6, t)));
    if (t > 0.65) o.push(sparkle(56, -172, 15, '#FFFFFF', lerp(0.5, 0.95, t)));
    o.push('</g>');

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-210 -210 420 420" width="100%" height="100%" ' +
      'preserveAspectRatio="xMidYMid meet" role="img" aria-label="Aligner Buddy">' + o.join('') + '</svg>';
  }

  var LIVE = ['spacing', 'crowding', 'openbite', 'protrusion', 'crossbite'];

  root.toothSvg = toothSvg;
  root.toothCases = LIVE;
  if (typeof module !== 'undefined' && module.exports) module.exports = { toothSvg: toothSvg, CASES: LIVE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
