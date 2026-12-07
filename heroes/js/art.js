/* ============================================================
   위인탐험대 — 4컷 에피소드 장면 SVG (176컷, 삽화 WebP 폴백)
   저작권 걱정 없는 순수 도형 일러스트.
   인물 초상은 assets/portraits/{id}.webp 일러스트 이미지를 씁니다.
   window.HERO_ART.scenes[key]()  → viewBox 0 0 320 190
   ============================================================ */
(function () {
  'use strict';

  var C = {
    paper: '#FBF1DC', cream: '#F7E7C6', sand: '#EFDCB6', sand2: '#E4CDA2',
    gold: '#C9973F', gold2: '#E8C67A', gold3: '#F6E3B4',
    navy: '#22304A', ink: '#33425C', ink2: '#4A5B75',
    red: '#B4452F', red2: '#D97A63', red3: '#F1C3B6',
    green: '#4E7B5D', green2: '#8FB08C', green3: '#D3E2CD',
    teal: '#376E78', teal2: '#6FA3A8', teal3: '#CFE3E2',
    blue: '#2B5C88', blue2: '#7FA6C6', blue3: '#D8E7F1',
    sky: '#CFE6F2', sky2: '#EAF5FA', night: '#1E2A44', night2: '#2F3F60',
    wood: '#A9793F', wood2: '#C79A5C', wood3: '#E2C292',
    skin: '#F2CDA9', skin2: '#E3B78D', skin3: '#D2A176',
    white: '#FFFDF7', gray: '#B9C2CE', plum: '#8E5A6E'
  };

  function r2(n) { return Math.round(n * 10) / 10; }

  /* ---------- 공통 도형 ---------- */
  function base(fill) { return '<rect width="320" height="190" fill="' + fill + '"/>'; }

  function sun(x, y, r, color) {
    var g = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" opacity=".85"/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      g += '<line x1="' + r2(x + Math.cos(a) * (r + 4)) + '" y1="' + r2(y + Math.sin(a) * (r + 4)) +
        '" x2="' + r2(x + Math.cos(a) * (r + 11)) + '" y2="' + r2(y + Math.sin(a) * (r + 11)) +
        '" stroke="' + color + '" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
    }
    return g;
  }

  function moon(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#F6E7B8"/>' +
      '<circle cx="' + (x + r * 0.45) + '" cy="' + (y - r * 0.25) + '" r="' + (r * 0.85) + '" fill="' + C.night + '" opacity=".9"/>';
  }

  function stars(seed, n, yMax) {
    var out = '', s = seed || 7;
    for (var i = 0; i < (n || 14); i++) {
      s = (s * 9301 + 49297) % 233280;
      var x = 8 + (s / 233280) * 304;
      s = (s * 9301 + 49297) % 233280;
      var y = 8 + (s / 233280) * (yMax || 90);
      out += '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + (0.9 + (i % 2) * 0.5) + '" fill="#FFF6D8" opacity=".8"/>';
    }
    return out;
  }

  function cloud(x, y, s, color) {
    s = s || 1;
    return '<g fill="' + (color || '#FFFFFF') + '" opacity=".8">' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 16 * s + '" ry="' + 8 * s + '"/>' +
      '<ellipse cx="' + (x + 12 * s) + '" cy="' + (y - 5 * s) + '" rx="' + 12 * s + '" ry="' + 9 * s + '"/>' +
      '<ellipse cx="' + (x - 12 * s) + '" cy="' + (y - 2 * s) + '" rx="' + 10 * s + '" ry="' + 6 * s + '"/></g>';
  }

  function hills(y, color, color2) {
    return '<path d="M0 ' + y + ' q40 -26 84 -8 q30 12 60 -4 q34 -18 74 4 q30 14 62 -2 q22 -10 40 -2 v' + (190 - y) + ' H0z" fill="' + color + '"/>' +
      '<path d="M0 ' + (y + 14) + ' q60 -16 120 -2 q50 12 110 -4 q50 -12 90 4 v' + (190 - y - 14) + ' H0z" fill="' + (color2 || color) + '" opacity=".85"/>';
  }

  function ground(y, color, opts) {
    opts = opts || {};
    var g = '<rect y="' + y + '" width="320" height="' + (190 - y) + '" fill="' + color + '"/>';
    if (opts.line !== false) g += '<path d="M0 ' + y + 'h320" stroke="rgba(60,40,20,.12)" stroke-width="2"/>';
    if (opts.grass) {
      for (var i = 0; i < 16; i++) {
        var x = 6 + i * 20 + (i % 3) * 4;
        g += '<path d="M' + x + ' ' + (y + 6) + ' q3 -8 5 -10" stroke="' + (opts.grassColor || C.green) + '" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>';
      }
    }
    /* 작은 돌과 흙 자국 */
    for (var k = 0; k < 7; k++) {
      var rx = 18 + k * 44 + (k % 2) * 9;
      var ry = y + 16 + (k % 3) * 12;
      g += '<ellipse cx="' + rx + '" cy="' + ry + '" rx="' + (3 + (k % 3)) + '" ry="' + (1.6 + (k % 2)) + '" fill="#5A3C1E" opacity=".12"/>';
    }
    return g;
  }

  function tree(x, y, s, color) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="2" rx="16" ry="4" fill="#3B2C1C" opacity=".10"/>' +
      '<path d="M-2 0 v-22" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="0" cy="-30" r="14" fill="' + (color || C.green2) + '"/>' +
      '<circle cx="-10" cy="-24" r="9" fill="' + (color || C.green2) + '" opacity=".9"/>' +
      '<circle cx="10" cy="-25" r="9" fill="' + (color || C.green2) + '" opacity=".85"/></g>';
  }

  function birds(x, y, s) {
    s = s || 1;
    return '<path d="M' + x + ' ' + y + ' q4 -4 8 0 q4 -4 8 0 M' + (x + 22 * s) + ' ' + (y - 8 * s) + ' q4 -4 8 0 q4 -4 8 0" stroke="' + C.ink2 + '" stroke-width="1.3" fill="none" opacity=".35"/>';
  }

  function windowBox(x, y, w, h, nightly) {
    var g = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + (nightly ? C.night2 : C.sky) + '"/>';
    if (nightly) g += stars(x, 6, 12) + moon(x + w * 0.72, y + h * 0.28, 5);
    else g += cloud(x + w * 0.3, y + h * 0.3, 0.7) + sun(x + w * 0.74, y + h * 0.3, 6, '#F6D98A');
    g += '<path d="M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h / 2) + 'h' + w + '" stroke="' + C.white + '" stroke-width="3"/>';
    g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="none" stroke="' + C.wood2 + '" stroke-width="4"/>';
    return g;
  }

  function room(wall, floor, opt) {
    opt = opt || {};
    var g = base(wall || C.cream);
    g += '<rect y="98" width="320" height="28" fill="rgba(255,255,255,.22)"/>';
    g += '<rect y="126" width="320" height="64" fill="' + (floor || C.wood3) + '"/>';
    g += '<rect y="122" width="320" height="6" fill="rgba(70,45,20,.14)"/>';
    for (var i = 0; i < 6; i++) {
      g += '<path d="M' + (i * 64 + 12) + ' 132v' + 54 + '" stroke="rgba(90,60,30,.10)" stroke-width="2"/>';
    }
    if (opt.window !== false) g += windowBox(opt.wx || 232, opt.wy || 26, 64, 50, opt.night);
    /* 바닥 그림자 · 창에서 들어오는 빛 */
    g += '<ellipse cx="160" cy="166" rx="112" ry="16" fill="#5A3C1E" opacity=".035"/>';
    if (!opt.night && opt.window !== false) {
      g += '<path d="M' + ((opt.wx || 232) - 10) + ' 40 l-46 86 h44 l26 -86z" fill="#FFF6D8" opacity=".18"/>';
    }
    if (opt.night) g += '<ellipse cx="110" cy="120" rx="120" ry="60" fill="#FFD98A" opacity=".10"/>';
    return g;
  }

  function palace(opt) {
    opt = opt || {};
    var g = base(opt.night ? C.night2 : '#E7D3AE');
    g += '<rect y="0" width="320" height="26" fill="' + (opt.night ? '#17203A' : '#C9A874') + '"/>';
    for (var i = 0; i < 4; i++) {
      g += '<path d="M' + (18 + i * 82) + ' 26 q' + (-14) + ' 6 -18 14" stroke="' + C.gold + '" stroke-width="3" fill="none" opacity=".5"/>';
    }
    g += '<rect x="26" y="40" width="16" height="96" fill="#B4452F" opacity=".85"/>';
    g += '<rect x="278" y="40" width="16" height="96" fill="#B4452F" opacity=".85"/>';
    g += '<rect x="24" y="136" width="20" height="6" fill="' + C.gold + '"/><rect x="276" y="136" width="20" height="6" fill="' + C.gold + '"/>';
    g += '<rect y="146" width="320" height="44" fill="#D8B98C"/>';
    for (var j = 0; j < 8; j++) g += '<path d="M' + (j * 40) + ' 146v44" stroke="rgba(90,60,30,.13)" stroke-width="2"/>';
    if (!opt.screen) g += '<rect x="118" y="34" width="84" height="52" rx="6" fill="#F3E3C3" opacity=".55"/>';
    /* 매달린 등불 */
    g += '<path d="M74 0 v14 M246 0 v14" stroke="#8F7A5E" stroke-width="2"/>';
    g += '<path d="M66 14 h16 l3 5 v10 l-3 5 h-16 l-3 -5 v-10z" fill="#FFE7A8" stroke="' + C.gold + '" stroke-width="1.6"/>';
    g += '<path d="M238 14 h16 l3 5 v10 l-3 5 h-16 l-3 -5 v-10z" fill="#FFE7A8" stroke="' + C.gold + '" stroke-width="1.6"/>';
    g += '<circle cx="74" cy="24" r="22" fill="#FFD98A" opacity=".14"/><circle cx="246" cy="24" r="22" fill="#FFD98A" opacity=".14"/>';
    g += '<ellipse cx="160" cy="176" rx="120" ry="18" fill="#5A3C1E" opacity=".06"/>';
    return g;
  }

  function sea(skyTop, seaColor, opt) {
    opt = opt || {};
    var g = base(skyTop || C.sky2);
    g += cloud(60, 34, 0.9) + cloud(210, 26, 1.1);
    g += '<circle cx="268" cy="40" r="16" fill="#F6D98A" opacity=".9"/>';
    g += '<rect y="112" width="320" height="78" fill="' + (seaColor || '#5E93A8') + '"/>';
    g += '<path d="M0 118 q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="' + (opt.foam || '#DFF1F4') + '" stroke-width="3" fill="none" opacity=".8"/>';
    g += '<path d="M0 146 q26 -7 52 0 t52 0 t52 0 t52 0 t52 0 t52 0" stroke="' + (opt.foam || '#DFF1F4') + '" stroke-width="2" fill="none" opacity=".45"/>';
    g += '<path d="M0 176 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="' + (opt.foam || '#DFF1F4') + '" stroke-width="2" fill="none" opacity=".3"/>';
    return g;
  }

  function mountains(y, color) {
    return '<path d="M0 ' + y + ' L44 ' + (y - 46) + ' L84 ' + y + ' L128 ' + (y - 24) + ' L168 ' + y + ' Z" fill="' + color + '" opacity=".75"/>' +
      '<path d="M150 ' + y + ' L204 ' + (y - 54) + ' L252 ' + y + ' L282 ' + (y - 30) + ' L320 ' + y + ' Z" fill="' + color + '" opacity=".6"/>';
  }

  function nightSky(seed) {
    return base(C.night) + stars(seed || 11, 22, 100) + moon(264, 34, 15);
  }

  function mats(x, y, w) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + 8 + '" rx="3" fill="' + C.sand2 + '" stroke="rgba(90,60,30,.15)"/>';
  }

  /* ---------- 소품 ---------- */
  function book(x, y, s, color) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-13 -3 q7 -5 13 0 q6 -5 13 0 v12 q-7 -4 -13 1 q-6 -5 -13 -1z" fill="' + (color || C.white) + '" stroke="' + C.ink2 + '" stroke-width="1.2"/>' +
      '<path d="M0 -3v14" stroke="' + C.ink2 + '" stroke-width="1.1"/></g>';
  }

  function stack(x, y, s, n, colors) {
    s = s || 1; n = n || 4;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    for (var i = 0; i < n; i++) {
      g += '<rect x="' + (-11 - (i % 2) * 2) + '" y="' + (-i * 5) + '" width="' + (22 + (i % 2) * 3) + '" height="5" rx="1.5" fill="' + ((colors && colors[i % colors.length]) || (i % 2 ? C.red2 : C.teal2)) + '" stroke="rgba(50,40,30,.18)" stroke-width=".8"/>';
    }
    return g + '</g>';
  }

  function candle(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="26" rx="16" ry="5" fill="#FFD98A" opacity=".22"/>' +
      '<rect x="-3" y="0" width="6" height="20" rx="2" fill="#F6EBD2"/>' +
      '<path d="M0 -9 q5 6 0 9 q-5 -3 0 -9z" fill="#F2A33C"/></g>';
  }

  function lantern(x, y, s, glow) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    if (glow !== false) g += '<circle cx="0" cy="-6" r="34" fill="#FFD98A" opacity=".20"/>';
    g += '<path d="M0 -18 v4" stroke="' + C.wood + '" stroke-width="2.4" stroke-linecap="round"/>';
    g += '<path d="M-9 -14 h18 l3 6 v13 l-3 6 h-18 l-3 -6 v-13z" fill="#FFE7A8" stroke="' + C.gold + '" stroke-width="1.8"/>';
    g += '<path d="M-6 -14 v25 M0 -14 v25 M6 -14 v25" stroke="' + C.gold + '" stroke-width="1" opacity=".55"/>';
    g += '<path d="M-9 0 h18" stroke="' + C.gold + '" stroke-width="1" opacity=".5"/>';
    g += '<circle cx="0" cy="-2" r="2.6" fill="#F2A33C"/></g>';
    return g;
  }

  function lamp(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="8" cy="6" rx="26" ry="18" fill="#FFD98A" opacity=".18"/>' +
      '<path d="M-10 0 h16 l-3 -12 h-10z" fill="' + C.teal + '"/>' +
      '<path d="M-8 -12 q6 -6 12 0" stroke="' + C.gold + '" stroke-width="2" fill="none"/>' +
      '<rect x="-12" y="0" width="20" height="3" rx="1.5" fill="' + C.teal + '"/></g>';
  }

  function bulb(x, y, s, on) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    if (on !== false) {
      g += '<circle cx="0" cy="0" r="30" fill="#FFE28A" opacity=".22"/>';
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        g += '<line x1="' + r2(Math.cos(a) * 14) + '" y1="' + r2(Math.sin(a) * 14) + '" x2="' + r2(Math.cos(a) * 22) + '" y2="' + r2(Math.sin(a) * 22) +
          '" stroke="#F2C24C" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
      }
    }
    g += '<path d="M-7 4 q0 -13 7 -13 t7 13 q0 5 -3 7 h-8 q-3 -2 -3 -7z" fill="#FFF3C4" stroke="' + C.gold + '" stroke-width="1.6"/>';
    g += '<rect x="-4" y="12" width="8" height="7" rx="2" fill="' + C.ink2 + '"/>';
    g += '<path d="M-2 14 h4 M-2 17 h4" stroke="#D9C79A" stroke-width="1"/></g>';
    return g;
  }

  function flask(x, y, s, color) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-3 -16 h6 v8 l8 16 q2 5 -4 5 h-14 q-6 0 -4 -5 l8 -16z" fill="#EAF4F4" stroke="' + C.ink2 + '" stroke-width="1.4"/>' +
      '<path d="M-7 4 h14 l5 10 q1 3 -3 3 h-18 q-4 0 -3 -3z" fill="' + (color || '#7FD1B8') + '" opacity=".85"/></g>';
  }

  function vial(x, y, s, color) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<circle cx="0" cy="0" r="20" fill="' + (color || '#7FE3C8') + '" opacity=".22"/>' +
      '<rect x="-4" y="-14" width="8" height="26" rx="4" fill="#EAF7F4" stroke="' + C.teal + '" stroke-width="1.3"/>' +
      '<rect x="-3" y="-2" width="6" height="12" rx="3" fill="' + (color || '#5FD3B4') + '"/>' +
      '<rect x="-5" y="-16" width="10" height="4" rx="2" fill="' + C.teal + '"/></g>';
  }

  function flag(x, y, s, kind) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += '<rect x="0" y="-46" width="2.6" height="70" rx="1.3" fill="' + C.wood + '"/>';
    if (kind === 'taeguk') {
      g += '<rect x="2" y="-44" width="34" height="24" rx="1.5" fill="' + C.white + '" stroke="#D8CBB4" stroke-width=".8"/>';
      g += '<path d="M19 -40 a8 8 0 0 1 0 16 a8 8 0 0 1 0 -16z" fill="' + C.red + '"/>';
      g += '<path d="M19 -40 a4 4 0 0 1 0 8 a4 4 0 0 0 0 8" fill="' + C.blue + '"/>';
      g += '<path d="M7 -42 l4 2 M7 -38 l4 2 M27 -32 l4 2 M27 -28 l4 2" stroke="' + C.navy + '" stroke-width="1.6"/>';
    } else {
      g += '<path d="M2 -44 h32 l-6 6 l6 6 l-6 6 l6 6 H2z" fill="' + (kind || C.red) + '"/>';
    }
    return g + '</g>';
  }

  function gauge(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-14 0 h28 M0 0 v-6" stroke="' + C.ink2 + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="-7" y="-34" width="14" height="28" rx="4" fill="#DCE8E6" stroke="' + C.teal + '" stroke-width="1.8"/>' +
      '<rect x="-7" y="-22" width="14" height="14" rx="3" fill="' + C.teal2 + '" opacity=".75"/>' +
      '<path d="M-9 -34 h18" stroke="' + C.teal + '" stroke-width="2.6" stroke-linecap="round"/></g>';
  }

  function rain(x1, x2, y1, y2, n, color) {
    var g = '';
    for (var i = 0; i < n; i++) {
      var x = x1 + (i * (x2 - x1) / n);
      var y = y1 + (i % 5) * 12;
      g += '<path d="M' + r2(x) + ' ' + r2(y) + 'l-4 12" stroke="' + (color || '#9FC7D9') + '" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';
    }
    return g;
  }

  function scroll(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-16" y="-10" width="32" height="20" rx="4" fill="#FBF3DF" stroke="' + C.wood2 + '" stroke-width="1.4"/>' +
      '<path d="M-11 -4 h22 M-11 0 h22 M-11 4 h16" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".55"/></g>';
  }

  function brush(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(-24)">' +
      '<rect x="-1.6" y="-24" width="3.2" height="22" rx="1.6" fill="' + C.wood + '"/>' +
      '<path d="M-3 0 q3 8 6 0 q-3 -6 -6 0z" fill="' + C.ink + '"/></g>';
  }

  function sax(x, y, s) { /* not used */ }

  function piano(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-46" y="-22" width="92" height="16" rx="4" fill="#2E2A30"/>' +
      '<rect x="-42" y="-6" width="84" height="12" rx="2" fill="' + C.white + '"/>' +
      '<path d="M-36 -6v12 M-28 -6v12 M-20 -6v12 M-12 -6v12 M4 -6v12 M12 -6v12 M20 -6v12 M28 -6v12" stroke="' + C.ink + '" stroke-width="1.4"/>' +
      '<path d="M-30 -6h84" stroke="' + C.ink + '" stroke-width="0"/>' +
      '<rect x="-40" y="6" width="6" height="22" fill="#2E2A30"/><rect x="34" y="6" width="6" height="22" fill="#2E2A30"/></g>';
  }

  function gramophone(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-8 0 h30 v16 h-30z" fill="' + C.wood + '"/>' +
      '<path d="M10 -2 q0 -22 24 -26 q-2 24 -18 30z" fill="' + C.gold + '" stroke="' + C.wood + '" stroke-width="1.4"/>' +
      '<ellipse cx="10" cy="16" rx="12" ry="4" fill="#2E2A30"/>' +
      '<path d="M12 -6 q8 6 14 4" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none"/></g>';
  }

  function syringe(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(-18)">' +
      '<rect x="-2" y="-16" width="4" height="18" rx="1" fill="' + C.gray + '"/>' +
      '<rect x="-6" y="-2" width="12" height="16" rx="2" fill="#EAF4F4" stroke="' + C.ink2 + '" stroke-width="1.2"/>' +
      '<path d="M0 16 v6" stroke="' + C.ink2 + '" stroke-width="1.4"/></g>';
  }

  function machineLift(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-40 0 h80 M-26 0 v-46 M26 0 v-46 M-26 -46 h52" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-26 -46 v-10 M26 -46 v-10" stroke="' + C.wood + '" stroke-width="3"/>' +
      '<circle cx="0" cy="-50" r="6" fill="none" stroke="' + C.ink2 + '" stroke-width="2.4"/>' +
      '<path d="M0 -44 v14 M0 -44 l-9 8" stroke="' + C.ink + '" stroke-width="1.6"/>' +
      '<rect x="-12" y="-18" width="24" height="16" rx="2" fill="' + C.gray + '" stroke="' + C.ink2 + '" stroke-width="1.2"/>' +
      '<path d="M-14 -46 l-5 4 M14 -46 l5 4" stroke="' + C.ink2 + '" stroke-width="1.4"/></g>';
  }

  function ship(x, y, s, sail, kind) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += '<path d="M-46 0 q6 14 22 14 h40 q14 0 20 -14z" fill="' + (kind === 'turtle' ? '#4C5B57' : C.wood) + '" stroke="' + C.ink + '" stroke-width="1.4"/>';
    g += '<path d="M-40 2 q10 8 22 8 h34" stroke="' + C.wood3 + '" stroke-width="1.4" fill="none" opacity=".7"/>';
    if (kind === 'turtle') {
      g += '<path d="M-18 0 q0 -22 22 -22 q18 0 22 22z" fill="#556660" stroke="' + C.ink + '" stroke-width="1.4"/>';
      g += '<circle cx="10" cy="-16" r="4" fill="#FFF6D8" opacity=".7"/>';
      g += '<path d="M-14 -10 h40" stroke="#8CA69C" stroke-width="1.2"/>';
    } else {
      g += '<path d="M0 0 v-54" stroke="' + C.ink + '" stroke-width="2.4"/>';
      g += '<path d="M2 -52 q26 10 32 28 h-34z" fill="' + (sail || C.white) + '" stroke="#D8CBB4" stroke-width="1.2"/>';
      g += '<path d="M-2 -48 q-22 10 -26 24 h28z" fill="' + (sail || C.white) + '" stroke="#D8CBB4" stroke-width="1.2"/>';
    }
    g += '<path d="M46 -24 v22" stroke="' + C.ink + '" stroke-width="2"/>';
    g += '<path d="M47 -24 h12 l-3 4 l3 4 h-12z" fill="' + C.red + '"/>';
    return g + '</g>';
  }

  function crowd(x, y, n, s, opt) {
    opt = opt || {};
    var g = '';
    for (var i = 0; i < n; i++) {
      var px = x + (i - n / 2) * 15 * s;
      var py = y - (i % 3) * 2;
      var col = (opt.colors && opt.colors[i % opt.colors.length]) || [C.ink2, C.teal, C.red, C.green, C.blue][i % 5];
      g += '<circle cx="' + r2(px) + '" cy="' + r2(py - 20 * s) + '" r="' + (5.4 * s) + '" fill="' + C.skin + '"/>';
      g += '<path d="M' + r2(px - 5.4 * s) + ' ' + r2(py - 20 * s) + ' q' + (5.4 * s) + ' -' + (7 * s) + ' ' + (10.8 * s) + ' 0z" fill="#3A3340"/>';
      g += '<path d="M' + r2(px - 7 * s) + ' ' + r2(py) + ' q0 -' + (14 * s) + ' ' + (7 * s) + ' -' + (14 * s) + ' q' + (7 * s) + ' 0 ' + (7 * s) + ' ' + (14 * s) + 'z" fill="' + col + '"/>';
      if (opt.arms) g += '<path d="M' + r2(px - 6 * s) + ' ' + r2(py - 8 * s) + ' l-' + (4 * s) + ' -' + (12 * s) + '" stroke="' + col + '" stroke-width="' + (3 * s) + '" stroke-linecap="round"/>';
    }
    return g;
  }

  /* ---------- 사람 ---------- */
  function person(x, y, s, o) {
    o = o || {};
    s = s || 1;
    var robe = o.robe || C.ink2;
    var hair = o.hair || '#2F2A33';
    var skin = o.skin || C.skin;
    var g = '<g>';
    g += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (13 * s) + '" ry="' + (3.2 * s) + '" fill="#3B2C1C" opacity=".14"/>';
    /* 팔 뒤쪽 */
    if (o.arm === 'up') {
      g += '<path d="M' + (x - 8 * s) + ' ' + (y - 30 * s) + ' q-' + (9 * s) + ' -' + (10 * s) + ' -' + (10 * s) + ' -' + (22 * s) + '" stroke="' + robe + '" stroke-width="' + (4.6 * s) + '" fill="none" stroke-linecap="round"/>';
      g += '<circle cx="' + (x - 18 * s) + '" cy="' + (y - 52 * s) + '" r="' + (3.4 * s) + '" fill="' + skin + '"/>';
    }
    /* 바지·신발 (서양 인물) */
    if (o.pants) {
      var pc = o.pants === true ? '#3A3F4A' : o.pants;
      g += '<path d="M' + (x - 6.4 * s) + ' ' + (y - 15 * s) + ' h' + (5.4 * s) + ' v' + (15 * s) + ' h-' + (5.4 * s) + 'z" fill="' + pc + '"/>';
      g += '<path d="M' + (x + 1 * s) + ' ' + (y - 15 * s) + ' h' + (5.4 * s) + ' v' + (15 * s) + ' h-' + (5.4 * s) + 'z" fill="' + pc + '"/>';
      g += '<path d="M' + (x - 7 * s) + ' ' + (y - 1.6 * s) + ' h' + (7 * s) + ' v' + (2.2 * s) + ' h-' + (7 * s) + 'z" fill="#2A2420"/>';
      g += '<path d="M' + (x + 1 * s) + ' ' + (y - 1.6 * s) + ' h' + (7 * s) + ' v' + (2.2 * s) + ' h-' + (7 * s) + 'z" fill="#2A2420"/>';
    }
    /* 몸 */
    var bTop = y - 34 * s, bBot = o.pants ? y - 13 * s : y;
    g += '<path d="M' + (x - 11 * s) + ' ' + bTop + ' q' + (11 * s) + ' -' + (6 * s) + ' ' + (22 * s) + ' 0 l' + (3.4 * s) + ' ' + (bBot - bTop) +
      ' q-' + (14 * s) + ' ' + (4 * s) + ' -' + (28.8 * s) + ' 0z" fill="' + robe + '"/>';
    if (o.apron) g += '<path d="M' + (x - 6 * s) + ' ' + (y - 30 * s) + ' h' + (12 * s) + ' l' + (1.6 * s) + ' ' + (bBot - (y - 30 * s)) + ' h-' + (15.2 * s) + 'z" fill="' + (o.apron) + '" opacity=".9"/>';
    /* 옷깃 */
    g += '<path d="M' + (x - 4.4 * s) + ' ' + (y - 34 * s) + ' l' + (4.4 * s) + ' ' + (7 * s) + ' l' + (4.4 * s) + ' -' + (7 * s) + ' l' + (2.6 * s) + ' ' + (1.2 * s) + ' l-' + (7 * s) + ' ' + (10 * s) + ' l-' + (7 * s) + ' -' + (10 * s) + 'z" fill="' + (o.collar || C.white) + '" opacity=".95"/>';
    if (o.sash) g += '<path d="M' + (x - 9 * s) + ' ' + (y - 22 * s) + ' h' + (18 * s) + '" stroke="' + o.sash + '" stroke-width="' + (3 * s) + '" stroke-linecap="round"/>';
    /* 목 */
    g += '<path d="M' + (x - 3.6 * s) + ' ' + (y - 42 * s) + ' h' + (7.2 * s) + ' v' + (8 * s) + ' h-' + (7.2 * s) + 'z" fill="' + (o.skin2 || C.skin2) + '"/>';
    /* 머리 */
    var hy = y - 48 * s;
    g += '<circle cx="' + x + '" cy="' + r2(hy) + '" r="' + (8.6 * s) + '" fill="' + skin + '"/>';
    /* 머리카락 */
    if (o.bald) {
      g += '<path d="M' + (x - 8 * s) + ' ' + r2(hy - 1 * s) + ' q0 -' + (7 * s) + ' ' + (8 * s) + ' -' + (7 * s) + ' q' + (8 * s) + ' 0 ' + (8 * s) + ' ' + (7 * s) + ' q-' + (3 * s) + ' -' + (3 * s) + ' -' + (8 * s) + ' -' + (3 * s) + ' q-' + (5 * s) + ' 0 -' + (8 * s) + ' ' + (3 * s) + 'z" fill="' + (o.sideHair || C.gray) + '"/>';
    } else if (o.hairStyle === 'bun') {
      g += '<circle cx="' + x + '" cy="' + r2(hy - 8 * s) + '" r="' + (4.2 * s) + '" fill="' + hair + '"/>';
      g += '<path d="M' + (x - 8.4 * s) + ' ' + r2(hy + 1 * s) + ' q0 -' + (9 * s) + ' ' + (8.4 * s) + ' -' + (9 * s) + ' q' + (8.4 * s) + ' 0 ' + (8.4 * s) + ' ' + (9 * s) + ' q-' + (2.4 * s) + ' -' + (6 * s) + ' -' + (8.4 * s) + ' -' + (6 * s) + ' q-' + (6 * s) + ' 0 -' + (8.4 * s) + ' ' + (6 * s) + 'z" fill="' + hair + '"/>';
    } else if (o.hairStyle === 'wild') {
      g += '<path d="M' + (x - 9 * s) + ' ' + r2(hy + 2 * s) + ' l-' + (3 * s) + ' -' + (9 * s) + ' l' + (5 * s) + ' ' + (3 * s) + ' l-' + (1 * s) + ' -' + (8 * s) + ' l' + (4 * s) + ' ' + (5 * s) + ' l' + (2 * s) + ' -' + (9 * s) + ' l' + (1 * s) + ' ' + (9 * s) + ' l' + (4 * s) + ' -' + (5 * s) + ' l-' + (1 * s) + ' ' + (8 * s) + ' l' + (5 * s) + ' -' + (3 * s) + ' l-' + (3 * s) + ' ' + (9 * s) + 'z" fill="' + hair + '"/>';
    } else if (o.hairStyle === 'bob') {
      g += '<path d="M' + (x - 8.6 * s) + ' ' + r2(hy + 1 * s) + ' q0 -' + (9 * s) + ' ' + (8.6 * s) + ' -' + (9 * s) + ' q' + (8.6 * s) + ' 0 ' + (8.6 * s) + ' ' + (9 * s) + ' v' + (3 * s) + ' h-' + (4 * s) + ' q' + (2 * s) + ' -' + (6 * s) + ' -' + (4.6 * s) + ' -' + (6 * s) + ' q-' + (6.6 * s) + ' 0 -' + (4.6 * s) + ' ' + (6 * s) + ' h-' + (4 * s) + 'z" fill="' + hair + '"/>';
    } else {
      g += '<path d="M' + (x - 8.6 * s) + ' ' + r2(hy) + ' q0 -' + (8.6 * s) + ' ' + (8.6 * s) + ' -' + (8.6 * s) + ' q' + (8.6 * s) + ' 0 ' + (8.6 * s) + ' ' + (8.6 * s) + ' q-' + (2.6 * s) + ' -' + (4.6 * s) + ' -' + (8.6 * s) + ' -' + (4.6 * s) + ' q-' + (6 * s) + ' 0 -' + (8.6 * s) + ' ' + (4.6 * s) + 'z" fill="' + hair + '"/>';
    }
    /* 모자 */
    if (o.hat === 'gat') {
      g += '<ellipse cx="' + x + '" cy="' + r2(hy - 4 * s) + '" rx="' + (15 * s) + '" ry="' + (3.4 * s) + '" fill="#262B38"/>';
      g += '<path d="M' + (x - 6.4 * s) + ' ' + r2(hy - 4 * s) + ' q0 -' + (9 * s) + ' ' + (6.4 * s) + ' -' + (9 * s) + ' q' + (6.4 * s) + ' 0 ' + (6.4 * s) + ' ' + (9 * s) + 'z" fill="#2E3442"/>';
    } else if (o.hat === 'helmet') {
      g += '<path d="M' + (x - 9 * s) + ' ' + r2(hy - 1 * s) + ' q0 -' + (10 * s) + ' ' + (9 * s) + ' -' + (10 * s) + ' q' + (9 * s) + ' 0 ' + (9 * s) + ' ' + (10 * s) + 'z" fill="#4E5A6B"/>';
      g += '<path d="M' + (x - 9 * s) + ' ' + r2(hy - 1 * s) + ' h' + (18 * s) + '" stroke="' + C.gold + '" stroke-width="' + (2 * s) + '"/>';
      g += '<path d="M' + x + ' ' + r2(hy - 11 * s) + ' q' + (3 * s) + ' -' + (8 * s) + ' ' + (8 * s) + ' -' + (10 * s) + '" stroke="' + C.red + '" stroke-width="' + (3 * s) + '" fill="none" stroke-linecap="round"/>';
    } else if (o.hat === 'king') {
      g += '<path d="M' + (x - 6 * s) + ' ' + r2(hy - 3 * s) + ' h' + (12 * s) + ' v-' + (5 * s) + ' h-' + (12 * s) + 'z" fill="#232A3A"/>';
      g += '<path d="M' + (x - 7 * s) + ' ' + r2(hy - 3 * s) + ' q-' + (10 * s) + ' -' + (1 * s) + ' -' + (13 * s) + ' ' + (3 * s) + ' q' + (7 * s) + ' ' + (4 * s) + ' ' + (13 * s) + ' ' + (1 * s) + 'z" fill="#232A3A"/>';
      g += '<path d="M' + (x + 7 * s) + ' ' + r2(hy - 3 * s) + ' q' + (10 * s) + ' -' + (1 * s) + ' ' + (13 * s) + ' ' + (3 * s) + ' q-' + (7 * s) + ' ' + (4 * s) + ' -' + (13 * s) + ' ' + (1 * s) + 'z" fill="#232A3A"/>';
      g += '<path d="M' + (x - 6 * s) + ' ' + r2(hy - 6 * s) + ' h' + (12 * s) + '" stroke="' + C.gold + '" stroke-width="' + (2.2 * s) + '"/>';
    } else if (o.hat === 'cap') {
      g += '<path d="M' + (x - 7 * s) + ' ' + r2(hy - 5 * s) + ' q' + (7 * s) + ' -' + (4 * s) + ' ' + (14 * s) + ' 0 l-' + (2 * s) + ' ' + (3 * s) + ' h-' + (10 * s) + 'z" fill="' + C.white + '"/>';
    } else if (o.hat === 'tophat') {
      g += '<rect x="' + (x - 6 * s) + '" y="' + r2(hy - 18 * s) + '" width="' + (12 * s) + '" height="' + (14 * s) + '" rx="' + (1.6 * s) + '" fill="#22252D"/>';
      g += '<rect x="' + (x - 10 * s) + '" y="' + r2(hy - 5 * s) + '" width="' + (20 * s) + '" height="' + (2.6 * s) + '" rx="' + (1.3 * s) + '" fill="#22252D"/>';
    } else if (o.hat === 'headband') {
      g += '<path d="M' + (x - 8.6 * s) + ' ' + r2(hy - 3 * s) + ' q' + (8.6 * s) + ' -' + (5 * s) + ' ' + (17.2 * s) + ' 0" stroke="' + C.white + '" stroke-width="' + (2.6 * s) + '" fill="none"/>';
    }
    /* 얼굴 */
    var ey = hy - 1 * s;
    g += '<circle cx="' + r2(x - 3 * s) + '" cy="' + r2(ey) + '" r="' + (0.9 * s) + '" fill="#2F2A33"/>';
    g += '<circle cx="' + r2(x + 3 * s) + '" cy="' + r2(ey) + '" r="' + (0.9 * s) + '" fill="#2F2A33"/>';
    if (o.brow) {
      g += '<path d="M' + r2(x - 4.4 * s) + ' ' + r2(ey - 2.4 * s) + ' h' + (2.6 * s) + ' M' + r2(x + 1.8 * s) + ' ' + r2(ey - 2.4 * s) + ' h' + (2.6 * s) + '" stroke="#2F2A33" stroke-width="' + (0.8 * s) + '" stroke-linecap="round"/>';
    }
    if (o.glasses) {
      g += '<circle cx="' + r2(x - 3 * s) + '" cy="' + r2(ey) + '" r="' + (2.6 * s) + '" fill="none" stroke="' + C.ink + '" stroke-width="' + (0.8 * s) + '"/>' +
        '<circle cx="' + r2(x + 3 * s) + '" cy="' + r2(ey) + '" r="' + (2.6 * s) + '" fill="none" stroke="' + C.ink + '" stroke-width="' + (0.8 * s) + '"/>' +
        '<path d="M' + r2(x - 0.6 * s) + ' ' + r2(ey) + ' h' + (1.2 * s) + '" stroke="' + C.ink + '" stroke-width="' + (0.8 * s) + '"/>';
    }
    if (o.mouth === 'smile' || !o.mouth) {
      g += '<path d="M' + r2(x - 2 * s) + ' ' + r2(hy + 4 * s) + ' q' + (2 * s) + ' ' + (1.6 * s) + ' ' + (4 * s) + ' 0" stroke="#8A5544" stroke-width="' + (0.9 * s) + '" fill="none" stroke-linecap="round"/>';
    } else if (o.mouth === 'firm') {
      g += '<path d="M' + r2(x - 2.2 * s) + ' ' + r2(hy + 4 * s) + ' h' + (4.4 * s) + '" stroke="#8A5544" stroke-width="' + (0.9 * s) + '" stroke-linecap="round"/>';
    } else if (o.mouth === 'sad') {
      g += '<path d="M' + r2(x - 2 * s) + ' ' + r2(hy + 4.6 * s) + ' q' + (2 * s) + ' -' + (1.6 * s) + ' ' + (4 * s) + ' 0" stroke="#8A5544" stroke-width="' + (0.9 * s) + '" fill="none" stroke-linecap="round"/>';
    }
    /* 수염 */
    if (o.beard === 'full') {
      g += '<path d="M' + r2(x - 6 * s) + ' ' + r2(hy + 2 * s) + ' q' + (6 * s) + ' ' + (9 * s) + ' ' + (12 * s) + ' 0 q0 ' + (3 * s) + ' -' + (6 * s) + ' ' + (4 * s) + ' q-' + (6 * s) + ' -' + (1 * s) + ' -' + (6 * s) + ' -' + (4 * s) + 'z" fill="' + (o.beardColor || hair) + '"/>';
    } else if (o.beard === 'chin') {
      g += '<path d="M' + r2(x - 5 * s) + ' ' + r2(hy + 3 * s) + ' q' + (5 * s) + ' ' + (7 * s) + ' ' + (10 * s) + ' 0 l0 ' + (2 * s) + ' q-' + (5 * s) + ' ' + (4 * s) + ' -' + (10 * s) + ' 0z" fill="' + (o.beardColor || hair) + '"/>';
    } else if (o.beard === 'mustache') {
      g += '<path d="M' + r2(x - 3.4 * s) + ' ' + r2(hy + 3 * s) + ' q' + (3.4 * s) + ' ' + (1.6 * s) + ' ' + (6.8 * s) + ' 0" stroke="' + (o.beardColor || hair) + '" stroke-width="' + (1.6 * s) + '" fill="none" stroke-linecap="round"/>';
    }
    return g + '</g>';
  }


  /* ============================================================
     에피소드 장면 176컷
     ============================================================ */
  var scenes = {};

  /* ---------- 세종 ---------- */
  scenes.sejong1 = function () {
    var g = room(C.cream, C.wood3, { night: true, wx: 236, wy: 24 });
    g += '<rect x="30" y="122" width="120" height="8" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="36" y="130" width="6" height="18" fill="' + C.wood + '"/><rect x="138" y="130" width="6" height="18" fill="' + C.wood + '"/>';
    g += person(78, 124, 1.5, { robe: '#8F2D2E', hat: 'king', arm: 'down', mouth: 'smile', skin: C.skin });
    g += book(96, 112, 1.1, '#FBF3DF');
    g += stack(130, 118, .7, 3) + scroll(58, 118, .8);
    g += candle(45, 92, .85);
    return g;
  };
  scenes.sejong2 = function () {
    var g = palace({});
    g += '<rect x="60" y="120" width="200" height="10" rx="4" fill="' + C.wood + '"/>';
    g += '<rect x="70" y="130" width="7" height="16" fill="' + C.wood + '"/><rect x="242" y="130" width="7" height="16" fill="' + C.wood + '"/>';
    g += person(150, 120, 1.5, { robe: '#8F2D2E', hat: 'king', mouth: 'smile' });
    g += person(96, 122, 1.2, { robe: '#3F6B62', hat: 'gat', arm: 'down', mouth: 'smile' });
    g += person(212, 122, 1.2, { robe: '#4A5B75', hat: 'gat', arm: 'down', mouth: 'smile' });
    g += book(104, 108, .85);
    g += stack(190, 118, .65, 4, ['#B4452F', '#376E78', '#C9973F', '#4E7B5D']);
    g += scroll(146, 108, .7);
    return g;
  };
  scenes.sejong3 = function () {
    var g = base('#D7E5EA');
    g += hills(112, '#B8C9B0', '#A9BBA3');
    g += ground(150, '#C6BFA4');
    g += '<rect x="24" y="66" width="86" height="66" fill="#E9DCC0"/><path d="M18 66 l49 -30 l49 30z" fill="#8F5F44"/>';
    g += '<rect x="44" y="86" width="20" height="46" fill="' + C.wood + '"/><rect x="74" y="86" width="18" height="24" fill="#9DB4BC"/>';
    g += rain(10, 310, 20, 150, 40, '#8FB6CB');
    g += gauge(216, 158, 1.5);
    g += person(158, 160, 1.25, { robe: '#4A5B75', hat: 'gat', mouth: 'smile', arm: 'down' });
    g += '<path d="M150 96 l6 6" stroke="' + C.ink2 + '" stroke-width="2"/>';
    g += person(272, 160, 1.15, { robe: '#8F2D2E', hat: 'king', mouth: 'smile' });
    g += '<path d="M258 100 q-14 4 -16 20 q10 -2 20 -6z" fill="#B4452F" opacity=".85"/>';
    return g;
  };
  scenes.sejong4 = function () {
    var g = palace({});
    g += person(96, 150, 1.5, { robe: '#8F2D2E', hat: 'king', mouth: 'smile', arm: 'up' });
    g += person(160, 156, .95, { robe: '#D9A15C', hairStyle: 'bob', mouth: 'smile' });
    g += person(196, 156, .95, { robe: '#6E9B6F', hairStyle: 'bob', mouth: 'smile' });
    g += person(232, 158, 1.05, { robe: '#4A5B75', hat: 'gat', mouth: 'smile' });
    g += '<g transform="translate(176 130) rotate(-6)"><rect x="-16" y="-11" width="32" height="22" rx="3" fill="' + C.white + '" stroke="' + C.wood2 + '"/>' +
      '<path d="M-11 -5 h22 M-11 0 h22 M-11 5 h14" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".6"/></g>';
    g += '<path d="M140 40 q20 -10 40 0" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".5"/>';
    return g;
  };

  /* ---------- 이순신 ---------- */
  scenes.yisunsin1 = function () {
    var g = nightSky(21);
    g += sea(C.night2, '#1A2B3E');
    g += '<path d="M0 150 h320 v40 H0z" fill="#233547"/>';
    g += '<rect x="0" y="140" width="320" height="12" fill="' + C.wood + '"/>';
    g += '<path d="M20 152 v30 M60 152 v30 M100 152 v30 M140 152 v30" stroke="' + C.wood + '" stroke-width="4"/>';
    g += ship(230, 132, 1.1, '#E9E2CE');
    g += person(80, 150, 1.35, { robe: '#3C4E68', hat: 'helmet', arm: 'down', mouth: 'firm' });
    g += lantern(112, 128, 1.1);
    g += '<path d="M60 138 q-8 8 -4 14" stroke="#C9B48C" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.yisunsin2 = function () {
    var g = sea('#CFE6F2', '#4F8AA3');
    g += '<path d="M0 60 q40 -10 80 0 t80 0 t80 0 t80 0" stroke="#fff" stroke-width="3" fill="none" opacity=".18"/>';
    g += ship(90, 148, 1.15, '#F7F0DC');
    g += ship(210, 138, 1.0, '#F7F0DC');
    g += ship(40, 168, .8, '#EFE6CE');
    g += ship(290, 168, .8, '#EFE6CE');
    g += person(96, 116, 1.1, { robe: '#3C4E68', hat: 'helmet', arm: 'point', mouth: 'firm' });
    g += '<path d="M118 112 q18 -6 30 4" stroke="' + C.gold + '" stroke-width="2" stroke-dasharray="4 5" fill="none"/>';
    g += '<path d="M150 102 q10 -4 18 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".5"/>';
    return g;
  };
  scenes.yisunsin3 = function () {
    var g = sea('#CBD9E2', '#3E7288');
    g += mountains(112, '#5B6E6A');
    g += '<path d="M110 112 q40 26 90 20 q30 -4 40 -20z" fill="#2E4C5C" opacity=".35"/>';
    for (var i = 0; i < 7; i++) {
      g += '<path d="M' + (176 + i * 18) + ' 120 q0 -18 10 -20 q-3 12 4 20z" fill="#2C3B4C" opacity=".8"/>';
    }
    g += ship(84, 152, 1.25, '#F7F0DC', 'turtle');
    g += person(88, 118, 1.15, { robe: '#3C4E68', hat: 'helmet', arm: 'up', mouth: 'firm' });
    g += '<path d="M120 132 q30 -8 60 0" stroke="' + C.white + '" stroke-width="2" fill="none" opacity=".5"/>';
    g += crowd(250, 160, 5, .8, { colors: ['#2C3B4C', '#2C3B4C', '#2C3B4C'] });
    return g;
  };
  scenes.yisunsin4 = function () {
    var g = base('#F3C9A0');
    g += '<circle cx="160" cy="112" r="46" fill="#F6D99C" opacity=".75"/>';
    g += sea('#F3C9A0', '#C98A62', { foam: '#F8E2C4' });
    g += ship(190, 150, 1.1, '#FBF3DF');
    g += person(120, 152, 1.4, { robe: '#3C4E68', hat: 'helmet', arm: 'point', mouth: 'firm' });
    g += '<path d="M120 150 q30 10 60 6" stroke="#7A4B3A" stroke-width="2" fill="none" opacity=".4"/>';
    g += '<path d="M30 150 h60" stroke="' + C.wood + '" stroke-width="4"/>';
    g += '<g opacity=".85"><ellipse cx="160" cy="170" rx="40" ry="6" fill="' + C.red + '" opacity=".2"/></g>';
    return g;
  };

  /* ---------- 신사임당 ---------- */
  scenes.saimdang1 = function () {
    var g = base('#E6EDDA');
    g += hills(100, '#BFD3B4', '#AFC7A6');
    g += tree(34, 142, 1.15, '#9DBE96') + tree(292, 138, 1.0, '#A8C69F');
    g += ground(140, '#CBBE9E', { grass: true });
    /* 낮은 울타리와 들꽃 */
    g += '<path d="M0 150 h320" stroke="' + C.wood2 + '" stroke-width="3"/><path d="M0 158 h320" stroke="' + C.wood2 + '" stroke-width="2" opacity=".7"/>';
    for (var f = 0; f < 7; f++) g += '<path d="M' + (14 + f * 46) + ' 150 v-16" stroke="' + C.wood2 + '" stroke-width="3"/>';
    for (var q = 0; q < 8; q++) g += '<circle cx="' + (24 + q * 38) + '" cy="' + (162 + (q % 2) * 8) + '" r="2.4" fill="' + (q % 2 ? '#E7A3B4' : C.gold2) + '"/>';
    g += '<path d="M204 74 q5 -6 10 0 q5 -6 10 0" stroke="' + C.ink2 + '" stroke-width="1.2" fill="none" opacity=".45"/>';
    g += '<path d="M150 130 h60 l6 34 h-72z" fill="' + C.sand + '" stroke="' + C.wood2 + '"/>';
    g += '<rect x="158" y="118" width="44" height="28" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M164 132 q8 -8 14 0 q6 6 12 -2" stroke="' + C.green + '" stroke-width="1.6" fill="none"/>';
    g += '<circle cx="176" cy="128" r="2.4" fill="' + C.red2 + '"/>';
    g += '<ellipse cx="176" cy="122" rx="3" ry="2" fill="#9A7AC0"/>';
    g += person(236, 156, 1.1, { robe: '#FBF3E4', hairStyle: 'bob', mouth: 'smile' });
    g += '<path d="M246 150 q10 -6 12 -14" stroke="#E4D8BE" stroke-width="3" fill="none"/>';
    /* 닭 */
    g += '<g transform="translate(196 160)"><ellipse cx="0" cy="0" rx="12" ry="8" fill="#F4E3C4"/><circle cx="10" cy="-6" r="5.5" fill="#F4E3C4"/><path d="M10 -12 q2 -5 5 -2 q-2 1 -1 3z" fill="#C0392B"/><circle cx="11.5" cy="-7" r=".9" fill="#2F2A33"/><path d="M15 -5 l4 1 l-4 2z" fill="#E0A03A"/><path d="M-8 6 l-2 5 M4 6 l2 5" stroke="#D9A15C" stroke-width="2"/></g>';
    g += '<path d="M150 60 q10 -8 20 0" stroke="#B9C9A8" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.saimdang2 = function () {
    var g = room('#EADCC4', C.wood3, { night: true, wx: 240, wy: 22 });
    g += '<rect x="52" y="118" width="120" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(112, 126, 1.6, { robe: '#8A5A6E', hairStyle: 'bun', mouth: 'smile', arm: 'down' });
    g += '<g transform="translate(150 112)">' + brush(0, 0, 1.3) + '</g>';
    g += '<rect x="152" y="106" width="42" height="30" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M158 118 q10 -10 18 0 q6 6 12 -4" stroke="' + C.plum + '" stroke-width="1.6" fill="none"/>';
    g += candle(196, 96, .9);
    g += '<circle cx="186" cy="120" r="2" fill="' + C.red2 + '"/>';
    g += '<path d="M36 60 q16 -10 30 0" stroke="' + C.wood2 + '" stroke-width="2" fill="none" opacity=".3"/>';
    return g;
  };
  scenes.saimdang3 = function () {
    var g = room('#E9DCC5', C.wood3, { wx: 234, wy: 24 });
    g += '<rect x="66" y="122" width="150" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(112, 128, 1.45, { robe: '#8A5A6E', hairStyle: 'bun', mouth: 'smile', arm: 'down' });
    g += person(196, 132, 1.05, { robe: '#6E9B6F', hairStyle: 'bob', mouth: 'smile' });
    g += book(170, 112, 1.2, '#FBF3DF');
    g += '<path d="M162 108 h34" stroke="' + C.ink2 + '" stroke-width="1.2"/>';
    g += stack(238, 118, .6, 3);
    return g;
  };
  scenes.saimdang4 = function () {
    var g = room('#EFE1C8', C.wood3, {});
    g += '<rect x="30" y="40" width="76" height="86" rx="3" fill="' + C.white + '" stroke="' + C.wood2 + '" stroke-width="3"/>';
    g += '<path d="M46 112 q16 -30 30 -22 q12 8 16 22" fill="' + C.green3 + '"/>';
    g += '<circle cx="60" cy="76" r="7" fill="#9A7AC0"/>';
    g += '<circle cx="84" cy="66" r="4" fill="#E7A3B4"/><circle cx="91" cy="72" r="3" fill="#F0BCC6"/>';
    g += '<path d="M74 58 q8 -10 16 -4" stroke="' + C.green + '" stroke-width="2" fill="none"/>';
    g += '<rect x="124" y="50" width="60" height="76" rx="3" fill="' + C.white + '" stroke="' + C.wood2 + '" stroke-width="3"/>';
    g += '<path d="M136 114 q6 -38 18 -40 q10 2 16 40" fill="#C9A0B4"/>';
    g += '<circle cx="154" cy="70" r="3" fill="#6E4E62"/><circle cx="166" cy="78" r="3" fill="#6E4E62"/>';
    g += person(232, 156, 1.0, { robe: '#4A5B75', hat: 'gat', mouth: 'smile' });
    g += person(276, 158, 1.0, { robe: '#6E9B6F', mouth: 'smile' });
    g += '<path d="M222 132 q14 -6 26 0" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".5"/>';
    return g;
  };

  /* ---------- 정약용 ---------- */
  scenes.yakjeong1 = function () {
    var g = base('#D9E2D2');
    g += hills(104, '#B9C9AC', '#A8BA9C');
    g += ground(146, '#D3C6A6');
    g += '<path d="M0 146 h320" stroke="#B7A782" stroke-width="2"/>';
    g += machineLift(120, 150, 1.35);
    g += '<rect x="104" y="112" width="34" height="22" rx="2" fill="#A9AEB4" stroke="' + C.ink2 + '" stroke-width="1.2"/>';
    g += '<path d="M112 112 v22 M122 112 v22 M132 112 v22" stroke="#8C9298" stroke-width="1"/>';
    g += person(196, 160, 1.3, { robe: '#3F6B62', hat: 'gat', arm: 'point', mouth: 'smile' });
    g += person(256, 162, 1.15, { robe: '#C39A5E', mouth: 'smile', arm: 'up' });
    g += '<path d="M200 130 q30 -10 46 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".4"/>';
    return g;
  };
  scenes.yakjeong2 = function () {
    var g = base('#D8E3E2');
    g += mountains(112, '#7C9584');
    g += ground(150, '#C6BF9E', { grass: true });
    g += '<path d="M180 148 q0 -46 46 -46 q46 0 46 46z" fill="#E4D2AE" stroke="' + C.wood2 + '" stroke-width="2"/>';
    g += '<path d="M170 104 q56 -22 112 0 l-8 8 h-96z" fill="#A9793F"/>';
    g += '<rect x="208" y="120" width="26" height="28" fill="' + C.wood + '"/>';
    g += person(150, 156, 1.35, { robe: '#3F6B62', hat: 'gat', mouth: 'smile', arm: 'down' });
    g += person(196, 158, 1.2, { robe: '#4A5B75', hat: 'gat', mouth: 'smile', arm: 'point' });
    g += '<path d="M40 150 q6 -22 18 -24" stroke="' + C.green + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.yakjeong3 = function () {
    var g = room('#E7D8BC', C.wood3, { night: true, wx: 240, wy: 22 });
    g += '<rect x="70" y="120" width="110" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(104, 126, 1.55, { robe: '#3F6B62', hat: 'gat', mouth: 'firm', arm: 'down' });
    g += '<g transform="translate(140 114)">' + brush(0, 0, 1.2) + '</g>';
    g += '<rect x="146" y="106" width="52" height="30" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M152 116 h40 M152 122 h40 M152 128 h26" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/>';
    g += stack(196, 120, .95, 6, ['#B4452F', '#376E78', '#C9973F', '#4E7B5D']);
    g += stack(62, 120, .7, 3);
    g += candle(214, 92, .9);
    return g;
  };
  scenes.yakjeong4 = function () {
    var g = room('#E5D8C0', C.wood3, { wx: 230, wy: 24 });
    g += '<rect x="60" y="130" width="84" height="8" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="72" y="104" width="60" height="26" rx="5" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<circle cx="102" cy="108" r="7" fill="' + C.skin2 + '"/>';
    g += '<path d="M92 118 q10 6 20 0" stroke="' + C.red3 + '" stroke-width="2" fill="none"/>';
    g += person(168, 138, 1.4, { robe: '#3F6B62', hat: 'gat', mouth: 'calm', arm: 'down' });
    g += person(216, 142, 1.0, { robe: '#8A5A6E', hairStyle: 'bun', mouth: 'sad' });
    g += '<g transform="translate(150 116)">' + flask(0, 0, .7, '#9BC7B0') + '</g>';
    g += '</g>';
    return g;
  };

  /* ---------- 유관순 ---------- */
  scenes.yugwansun1 = function () {
    var g = room('#E4DCC8', C.wood3, { wx: 236, wy: 24 });
    g += '<rect x="40" y="128" width="180" height="8" rx="3" fill="' + C.wood + '"/>';
    g += person(96, 134, 1.3, { robe: '#F7F3E8', hairStyle: 'bob', hat: 'headband', mouth: 'smile', arm: 'up' });
    g += person(162, 138, 1.0, { robe: '#D8C8E0', hairStyle: 'bob', mouth: 'smile' });
    g += '<g transform="translate(200 118)"><rect x="-14" y="-10" width="28" height="20" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>' +
      '<path d="M-9 -4 h18 M-9 1 h18 M-9 6 h11" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/></g>';
    g += '<path d="M58 70 q20 -10 40 0" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".4"/>';
    return g;
  };
  scenes.yugwansun2 = function () {
    var g = room('#E9DBC2', C.wood3, { night: true, wx: 244, wy: 22 });
    g += '<rect x="60" y="126" width="130" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(112, 132, 1.5, { robe: '#F7F3E8', hairStyle: 'bob', hat: 'headband', mouth: 'smile', arm: 'down' });
    g += '<g transform="translate(168 112)">' + flag(0, 0, 1.1, 'taeguk') + '</g>';
    g += '<path d="M150 112 l16 4" stroke="' + C.wood + '" stroke-width="1.6"/>';
    g += candle(58, 96, .95);
    g += '<circle cx="152" cy="120" r="2" fill="' + C.red2 + '"/>';
    return g;
  };
  scenes.yugwansun3 = function () {
    var g = base('#E8E0CB');
    g += '<path d="M0 96 h320 v94 H0z" fill="#D9C9A6"/>';
    g += '<path d="M20 96 v-24 h70 v24z" fill="#B4452F" opacity=".85"/><path d="M6 72 l49 -22 l50 22z" fill="#8F2D2E"/>';
    g += '<path d="M120 96 v-20 h64 v20z" fill="#6E8F74"/><path d="M110 76 l42 -18 l42 18z" fill="#3F5E4E"/>';
    g += '<rect x="230" y="66" width="72" height="30" fill="#C9973F" opacity=".75"/>';
    g += person(160, 108, 1.15, { robe: '#F7F3E8', hairStyle: 'bob', hat: 'headband', mouth: 'smile', arm: 'up' });
    g += '<rect x="146" y="108" width="28" height="8" rx="2" fill="' + C.wood + '"/>';
    g += crowd(110, 168, 9, 1.0, { arms: true, colors: ['#D8CCB4', '#B7C3B4', '#C9B9A2', '#A9B4C0'] });
    g += crowd(258, 172, 7, .95, { arms: true, colors: ['#D8CCB4', '#C4B49C', '#B0BEC0'] });
    g += flag(60, 140, .9, 'taeguk') + flag(268, 146, .8, 'taeguk');
    return g;
  };
  scenes.yugwansun4 = function () {
    var g = base('#3A4252');
    g += '<rect width="320" height="190" fill="#3F4757"/>';
    g += '<rect x="26" y="20" width="268" height="150" fill="#4A5364"/>';
    for (var i = 0; i < 9; i++) g += '<rect x="' + (34 + i * 30) + '" y="20" width="7" height="150" fill="#2E3542"/>';
    g += '<rect x="220" y="30" width="54" height="40" rx="3" fill="#6F7F96"/>';
    g += '<path d="M220 50 l18 -12 l18 12" stroke="#8FA0B8" stroke-width="2" fill="none"/>';
    g += '<path d="M232 46 v24 M246 40 v30" stroke="#2E3542" stroke-width="3"/>';
    g += '<path d="M196 20 l-30 130" stroke="#C9D6E4" stroke-width="10" opacity=".18"/>';
    g += person(146, 168, 1.35, { robe: '#F7F3E8', hairStyle: 'bob', hat: 'headband', mouth: 'smile', arm: 'up' });
    g += '<path d="M136 120 h18" stroke="#B4452F" stroke-width="3"/>';
    g += '<path d="M64 60 q14 -6 26 0" stroke="#6F7F96" stroke-width="2" fill="none"/>';
    return g;
  };

  /* ---------- 김구 ---------- */
  scenes.kimgu1 = function () {
    var g = base('#E0D6BE');
    g += hills(104, '#C0C1A0', '#ADB092');
    g += ground(144, '#C9BD9C', { grass: true });
    g += '<path d="M212 146 q0 -34 34 -34 q34 0 34 34z" fill="#DCC9A4" stroke="' + C.wood2 + '"/>';
    g += '<path d="M204 112 q42 -18 84 0 l-6 6 h-72z" fill="#A9793F"/>';
    g += person(110, 158, 1.4, { robe: '#DED9CB', hat: 'gat', mouth: 'sad' });
    g += person(160, 164, .95, { robe: '#B9AE95', mouth: 'sad', arm: 'down' });
    g += person(56, 166, .9, { robe: '#C4B79C', hairStyle: 'bob', mouth: 'sad' });
    g += '<path d="M170 146 q10 -6 14 0" stroke="#8A7A5E" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.kimgu2 = function () {
    var g = room('#DCD3BE', C.wood3, {});
    g += '<rect x="46" y="118" width="210" height="12" rx="4" fill="' + C.wood + '"/>';
    g += '<rect x="56" y="130" width="8" height="18" fill="' + C.wood + '"/><rect x="238" y="130" width="8" height="18" fill="' + C.wood + '"/>';
    g += person(112, 118, 1.3, { robe: '#DED9CB', glasses: true, mouth: 'firm', arm: 'point' });
    g += person(178, 120, 1.15, { robe: '#4A5B75', hat: 'gat', mouth: 'firm' });
    g += person(232, 122, 1.05, { robe: '#3F6B62', hat: 'gat', mouth: 'smile' });
    g += '<g transform="translate(60 60)">' + flag(0, 0, 1.1, 'taeguk') + '</g>';
    g += '<rect x="196" y="104" width="26" height="14" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    return g;
  };
  scenes.kimgu3 = function () {
    var g = base('#D3DCE2');
    g += '<path d="M0 120 h320 v70 H0z" fill="#B9C6B4"/>';
    g += '<path d="M40 120 v-30 h60 v30z" fill="#C9B89A"/><path d="M26 90 l44 -20 l46 20z" fill="#8F7A5E"/>';
    g += '<path d="M220 120 v-24 h70 v24z" fill="#D6CBB4"/>';
    g += crowd(160, 148, 9, .95, { arms: true, colors: ['#C8BFAE', '#AEB8BE', '#D0C4AE'] });
    g += '<path d="M150 96 q10 -26 24 -30 q14 4 20 30z" fill="#EDE3CC"/>';
    g += '<path d="M158 80 q10 -10 22 0" stroke="' + C.ink2 + '" stroke-width="2" fill="none"/>';
    g += '<circle cx="170" cy="92" r="5" fill="' + C.skin2 + '"/>';
    g += '<path d="M104 62 q8 14 24 6" stroke="' + C.gold + '" stroke-width="3" fill="none"/>';
    g += person(266, 156, 1.1, { robe: '#DED9CB', glasses: true, mouth: 'firm' });
    return g;
  };
  scenes.kimgu4 = function () {
    var g = base('#DDE2D7');
    g += '<path d="M0 110 h320 v80 H0z" fill="#C8C6AA"/>';
    g += '<rect x="110" y="64" width="100" height="48" rx="3" fill="#B9A579"/>';
    g += '<rect x="96" y="110" width="128" height="10" rx="3" fill="#8F7A5E"/>';
    g += person(160, 110, 1.2, { robe: '#DED9CB', glasses: true, mouth: 'smile', arm: 'up' });
    g += '<g transform="translate(46 68)">' + flag(0, 0, 1.5, 'taeguk') + '</g>';
    g += '<g transform="translate(282 68)">' + flag(0, 0, 1.5, 'taeguk') + '</g>';
    g += crowd(90, 176, 6, .95, { arms: true, colors: ['#C8BFAE', '#AEB8BE', '#D0C4AE'] });
    g += crowd(240, 176, 6, .95, { arms: true, colors: ['#C8BFAE', '#AEB8BE', '#D0C4AE'] });
    return g;
  };

  /* ---------- 허준 ---------- */
  scenes.heojun1 = function () {
    var g = room('#E3D6BC', C.wood3, {});
    g += '<rect x="40" y="46" width="70" height="80" rx="2" fill="#B9A276"/>';
    for (var i = 0; i < 5; i++) g += '<rect x="44" y="' + (52 + i * 15) + '" width="62" height="10" fill="#D8C9A8"/>';
    g += '<rect x="56" y="122" width="170" height="10" rx="3" fill="' + C.wood + '"/>';
    g += person(112, 128, 1.45, { robe: '#3B5E4A', hat: 'gat', beard: 'full', mouth: 'calm' });
    g += person(196, 128, 1.4, { robe: '#8F2D2E', hat: 'king', mouth: 'smile' });
    g += book(150, 112, .95, '#FBF3DF');
    g += stack(236, 120, .7, 4);
    return g;
  };
  scenes.heojun2 = function () {
    var g = base('#DCE4D7');
    g += hills(100, '#BCCDB6', '#A9BEA4');
    g += ground(140, '#CEC2A2');
    g += '<path d="M20 140 v-38 h70 v38z" fill="#E2D3B2"/><path d="M10 102 l45 -20 l46 20z" fill="#A9793F"/>';
    g += '<rect x="118" y="116" width="76" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="126" y="98" width="60" height="20" rx="4" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<circle cx="156" cy="99" r="7" fill="' + C.skin2 + '"/>';
    g += '<path d="M146 108 q10 5 20 0" stroke="' + C.red3 + '" stroke-width="1.6" fill="none"/>';
    g += person(236, 148, 1.35, { robe: '#3B5E4A', hat: 'gat', beard: 'full', mouth: 'calm', arm: 'point' });
    g += person(196, 154, .85, { robe: '#D9A15C', hairStyle: 'bob', mouth: 'sad' });
    g += '<g transform="translate(268 132)"><path d="M0 0 q10 -14 20 -12 q-2 12 -14 16z" fill="#6E9B6F"/><path d="M-2 2 q-8 -10 -4 -16 q8 4 8 16z" fill="#8FB08C"/></g>';
    return g;
  };
  scenes.heojun3 = function () {
    var g = base('#CFD9DE');
    g += mountains(108, '#7E8F8A');
    g += ground(148, '#C2B99C');
    g += '<path d="M0 148 q60 -14 120 0 t120 0 t80 0" stroke="#A99F82" stroke-width="2" fill="none"/>';
    g += person(110, 154, 1.35, { robe: '#3B5E4A', hat: 'gat', beard: 'full', mouth: 'firm', arm: 'down' });
    g += '<rect x="132" y="120" width="40" height="26" rx="3" fill="' + C.sand2 + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M140 120 v26 M152 120 v26 M164 120 v26" stroke="' + C.wood2 + '" stroke-width="1.4"/>';
    g += person(196, 158, 1.2, { robe: '#8A6E52', mouth: 'sad', arm: 'down' });
    g += person(252, 164, .9, { robe: '#C4A87C', hairStyle: 'bob', mouth: 'sad' });
    return g;
  };
  scenes.heojun4 = function () {
    var g = palace({});
    g += '<rect x="80" y="112" width="150" height="10" rx="3" fill="' + C.wood + '"/>';
    g += stack(150, 112, 1.3, 8, ['#B4452F', '#376E78', '#C9973F', '#4E7B5D', '#8A5A6E']);
    g += person(104, 122, 1.35, { robe: '#3B5E4A', hat: 'gat', beard: 'full', mouth: 'smile', arm: 'down' });
    g += person(236, 122, 1.4, { robe: '#8F2D2E', hat: 'king', mouth: 'smile' });
    g += '<path d="M126 96 q14 -6 26 0" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".6"/>';
    g += '<circle cx="160" cy="86" r="18" fill="' + C.gold + '" opacity=".16"/>';
    return g;
  };

  /* ---------- 서재필 ---------- */
  scenes.seojaepil1 = function () {
    var g = base('#D7E0E7');
    g += '<rect y="120" width="320" height="70" fill="#B9BCB4"/>';
    g += '<path d="M0 120 h320" stroke="#9DA29C" stroke-width="2"/>';
    for (var b2 = 0; b2 < 6; b2++) g += '<path d="M' + (20 + b2 * 56) + ' 132 l-10 12 M' + (30 + b2 * 56) + ' 150 l-12 10" stroke="#9DA29C" stroke-width="1.2" opacity=".5"/>';
    g += '<path d="M212 120 v-52" stroke="' + C.ink2 + '" stroke-width="3"/><circle cx="212" cy="64" r="7" fill="#FFE28A"/><circle cx="212" cy="64" r="17" fill="#FFE28A" opacity=".18"/>';
    g += tree(288, 122, 0.9, '#9DBE96');
    g += '<path d="M22 120 v-70 h60 v70z" fill="#C9B79C"/><path d="M14 50 l38 -22 l39 22z" fill="#8F7A5E"/>';
    g += '<path d="M232 120 v-84 h64 v84z" fill="#B8B2A4"/><path d="M226 36 h76 v8 h-76z" fill="#8F7A5E"/>';
    g += '<rect x="244" y="56" width="14" height="18" fill="#8FA6B4"/><rect x="268" y="56" width="14" height="18" fill="#8FA6B4"/>';
    g += person(150, 164, 1.5, { robe: '#39424F', pants: '#2E3540', glasses: true, mouth: 'smile', arm: 'down' });
    g += '<g transform="translate(176 126)">' + book(0, 0, 1.1, '#FBF3DF') + '</g>';
    return g;
  };
  scenes.seojaepil2 = function () {
    var g = room('#DFD6C4', C.wood3, {});
    g += '<rect x="26" y="60" width="86" height="72" fill="#8F7A5E"/>';
    g += '<rect x="34" y="70" width="70" height="24" fill="#C9B48C"/>';
    g += '<circle cx="44" cy="82" r="8" fill="#3A3F4A"/><path d="M58 74 h38 v16 h-38z" fill="#3A3F4A"/>';
    g += '<rect x="30" y="132" width="90" height="8" fill="' + C.wood + '"/>';
    g += person(168, 148, 1.5, { robe: '#39424F', pants: '#2E3540', glasses: true, mouth: 'smile', arm: 'down' });
    g += person(232, 152, 1.3, { robe: '#4A5B75', mouth: 'smile' });
    g += '<g transform="translate(214 128)"><rect x="-18" y="-14" width="36" height="28" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/><path d="M-12 -7 h24 M-12 -1 h24 M-12 5 h16" stroke="' + C.ink2 + '" stroke-width="1.4" opacity=".6"/></g>';
    g += '<path d="M120 84 q18 -8 30 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".4"/>';
    return g;
  };
  scenes.seojaepil3 = function () {
    var g = base('#D8E1E4');
    g += '<path d="M0 128 h320 v62 H0z" fill="#BFC3B4"/>';
    g += '<path d="M104 128 v-66 h112 v66z" fill="#C9C3B2" stroke="#A79E88" stroke-width="2"/>';
    g += '<path d="M128 62 q0 -22 32 -26 q32 4 32 26z" fill="#D9D3C2" stroke="#A79E88" stroke-width="2"/>';
    g += '<path d="M104 62 h112" stroke="#A79E88" stroke-width="3"/>';
    g += '<rect x="116" y="84" width="88" height="6" fill="#A79E88" opacity=".5"/>';
    g += crowd(80, 150, 5, .95, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += crowd(246, 152, 5, .95, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += person(160, 128, .9, { robe: '#39424F', pants: '#2E3540', glasses: true, mouth: 'smile', arm: 'up' });
    return g;
  };
  scenes.seojaepil4 = function () {
    var g = sea('#D5E3EA', '#6D93A0');
    g += '<rect x="0" y="146" width="320" height="44" fill="#A9A89A"/>';
    g += '<path d="M0 146 h320" stroke="#8F8E80" stroke-width="3"/>';
    for (var c4 = 0; c4 < 9; c4++) g += '<path d="M' + (6 + c4 * 36) + ' 152 v10" stroke="#8F8E80" stroke-width="1.2" opacity=".5"/>';
    g += ship(70, 130, 1.0, '#FBF3DF');
    g += crowd(250, 168, 5, 0.9, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += flag(296, 146, 0.9, 'taeguk');
    g += person(180, 154, 1.5, { robe: '#39424F', pants: '#2E3540', glasses: true, mouth: 'smile', arm: 'up', hairStyle: 'short' });
    g += person(238, 158, 1.0, { robe: '#4A5B75', mouth: 'smile' });
    return g;
  };

  /* ---------- 마리 퀴리 ---------- */
  scenes.curie1 = function () {
    var g = room('#DCE1E4', C.wood3, { night: true, wx: 236, wy: 22 });
    for (var sn = 0; sn < 14; sn++) g += '<circle cx="' + (232 + (sn * 13) % 66) + '" cy="' + (26 + (sn * 9) % 46) + '" r="1.4" fill="#FFFFFF" opacity=".85"/>';
    g += '<rect x="52" y="118" width="118" height="9" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="56" y="100" width="34" height="18" rx="3" fill="#B9A47C" opacity=".8"/>';
    g += '<path d="M60 100 q0 -10 12 -10 q12 0 12 10z" fill="#C9B48C"/>';
    g += person(106, 126, 1.6, { robe: '#2E3340', pants: '#23262E', hairStyle: 'bun', mouth: 'calm', arm: 'down' });
    g += book(150, 108, 1.05, '#FBF3DF');
    g += stack(186, 116, .7, 4);
    g += candle(206, 90, .9);
    g += '<path d="M30 34 h34 v30 h-34z" fill="none" stroke="#B8C6CE" stroke-width="2"/>';
    return g;
  };
  scenes.curie2 = function () {
    var g = base('#C8D2D4');
    g += '<rect y="118" width="320" height="72" fill="#A9AFA8"/>';
    g += '<rect x="22" y="40" width="280" height="78" fill="#D8D8CC" opacity=".5"/>';
    g += '<rect x="40" y="118" width="240" height="10" rx="3" fill="#8F958C"/>';
    g += '<g transform="translate(150 108)"><circle cx="0" cy="0" r="26" fill="#7FE3C8" opacity=".25"/><path d="M-14 6 q6 -18 14 -18 q8 0 14 18z" fill="#7FCFB8" stroke="#5A9E90" stroke-width="1.4"/><circle cx="-4" cy="0" r="2" fill="#C8FFF2"/><circle cx="5" cy="-6" r="1.6" fill="#C8FFF2"/></g>';
    g += person(92, 152, 1.35, { robe: '#2E3340', pants: '#23262E', hairStyle: 'bun', mouth: 'smile', arm: 'point' });
    g += person(226, 152, 1.35, { robe: '#3A3F4A', pants: '#2E323B', mouth: 'smile', arm: 'down' });
    g += flask(60, 118, .7, '#8FD3C6') + flask(272, 118, .7, '#C9A0D0');
    g += '<path d="M40 40 v78 M280 40 v78" stroke="#9AA39C" stroke-width="3"/>';
    return g;
  };
  scenes.curie3 = function () {
    var g = room('#E2D9C4', C.wood3, {});
    g += '<path d="M40 30 h240 v14 h-240z" fill="' + C.red + '"/>';
    g += '<path d="M40 30 q10 40 8 70 M280 30 q-10 40 -8 70" stroke="' + C.red + '" stroke-width="10" fill="none" opacity=".8"/>';
    g += '<rect x="70" y="120" width="180" height="12" rx="4" fill="' + C.wood + '"/>';
    g += person(160, 120, 1.35, { robe: '#2E3340', pants: '#23262E', hairStyle: 'bun', mouth: 'smile', arm: 'down' });
    g += '<g transform="translate(122 96)"><circle cx="0" cy="0" r="11" fill="' + C.gold + '"/><path d="M-5 0 l4 4 l7 -8" stroke="#7A5320" stroke-width="2.4" fill="none"/></g>';
    g += crowd(70, 172, 6, .9, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += crowd(252, 172, 6, .9, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    return g;
  };
  scenes.curie4 = function () {
    var g = base('#CBD3C8');
    g += '<path d="M0 132 h320 v58 H0z" fill="#B7B49E"/>';
    g += '<path d="M40 132 v-52 q40 -22 84 0 v52z" fill="#DCD3BC" stroke="#A79E88" stroke-width="2"/>';
    g += '<path d="M28 80 l56 -26 l56 26" stroke="#A79E88" stroke-width="4" fill="none"/>';
    g += '<path d="M40 100 h84" stroke="#fff" stroke-width="3" opacity=".6"/>';
    g += '<path d="M180 132 h96 v-10 h-96z" fill="#6E7A80"/>';
    g += '<circle cx="196" cy="140" r="7" fill="#3A3F4A"/><circle cx="256" cy="140" r="7" fill="#3A3F4A"/>';
    g += '<rect x="208" y="112" width="40" height="20" rx="3" fill="#E8E2D2" stroke="#8F8E80"/>';
    g += '<path d="M228 112 v-8" stroke="#8F8E80" stroke-width="2"/>';
    g += person(140, 158, 1.25, { robe: '#2E3340', pants: '#23262E', hairStyle: 'bun', mouth: 'smile', arm: 'down' });
    g += person(60, 160, 1.15, { robe: '#A9B8C4', apron: '#F7F3E8', hat: 'cap', mouth: 'smile' });
    return g;
  };

  /* ---------- 헬렌 켈러 ---------- */
  scenes.hellen1 = function () {
    var g = room('#DCD6C8', C.wood3, {});
    g += '<rect x="46" y="120" width="130" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(104, 126, 1.5, { robe: '#C9B9A8', hairStyle: 'bob', mouth: 'sad', arm: 'down' });
    g += '<ellipse cx="172" cy="116" rx="10" ry="7" fill="#EADFC8" stroke="' + C.wood2 + '"/>';
    g += '<circle cx="172" cy="106" r="5" fill="#EADFC8" stroke="' + C.wood2 + '"/>';
    g += '<path d="M162 112 l-10 8 M182 112 l10 8" stroke="' + C.wood2 + '" stroke-width="2"/>';
    g += '<path d="M80 64 q10 -8 20 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".4"/>';
    g += '<path d="M212 40 h60 v70 h-60z" fill="#B9C9D2" opacity=".5"/>';
    g += '<path d="M212 40 h60" stroke="' + C.wood2 + '" stroke-width="3"/>';
    return g;
  };
  scenes.hellen2 = function () {
    var g = base('#DCE7DA');
    g += hills(96, '#B9CCB2', '#A6BCA0');
    g += ground(140, '#CDC2A0', { grass: true });
    g += '<path d="M40 140 v-26 h30 v26z" fill="#A9AEA4"/>';
    g += '<path d="M70 116 h10 v-6 h-10z" fill="#8F958C"/>';
    g += '<path d="M84 122 q18 0 18 10" stroke="#8F958C" stroke-width="4" fill="none"/>';
    g += '<path d="M96 132 q0 12 -12 14" stroke="#7FC4D8" stroke-width="4" fill="none" stroke-linecap="round"/>';
    g += '<path d="M84 146 q-8 2 -8 6" stroke="#7FC4D8" stroke-width="3" fill="none" stroke-linecap="round"/>';
    g += person(158, 158, 1.1, { robe: '#4C5B6B', hairStyle: 'bob', mouth: 'smile', arm: 'down' });
    g += person(110, 160, .95, { robe: '#C9B9A8', hairStyle: 'bob', mouth: 'smile', arm: 'up' });
    return g;
  };
  scenes.hellen3 = function () {
    var g = room('#E3DCC9', C.wood3, { wx: 230, wy: 24 });
    g += '<rect x="56" y="120" width="150" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(104, 126, 1.5, { robe: '#C9B9A8', hairStyle: 'bob', mouth: 'smile' });
    g += '<g transform="translate(160 108)"><rect x="-22" y="-14" width="44" height="28" rx="3" fill="' + C.white + '" stroke="' + C.wood2 + '"/><circle cx="-10" cy="-4" r="1.6" fill="' + C.ink2 + '"/><circle cx="-4" cy="-4" r="1.6" fill="' + C.ink2 + '"/><circle cx="2" cy="-4" r="1.6" fill="' + C.ink2 + '"/><circle cx="8" cy="-4" r="1.6" fill="' + C.ink2 + '"/><path d="M-14 4 h28" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".4"/></g>';
    g += '<path d="M198 100 q10 -8 20 0" stroke="' + C.green + '" stroke-width="2" fill="none"/>';
    g += stack(226, 118, .7, 3);
    return g;
  };
  scenes.hellen4 = function () {
    var g = base('#D7DFE8');
    g += '<rect y="130" width="320" height="60" fill="#BFC5B6"/>';
    g += '<path d="M40 130 v-70 q50 -22 100 0 v70z" fill="#C9C3B2" stroke="#A79E88" stroke-width="2"/>';
    g += '<path d="M30 60 q60 -28 120 0" stroke="#A79E88" stroke-width="4" fill="none"/>';
    g += person(150, 160, 1.35, { robe: '#2E3340', pants: '#23262E', hat: 'cap', hairStyle: 'bun', mouth: 'smile', arm: 'down' });
    g += '<path d="M124 130 q28 -12 52 0" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".5"/>';
    g += crowd(58, 174, 5, .9, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += crowd(264, 174, 5, .9, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    return g;
  };

  /* ---------- 에디슨 ---------- */
  scenes.edison1 = function () {
    var g = room('#E2D6BE', C.wood3, {});
    g += '<rect x="40" y="118" width="220" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="52" y="128" width="8" height="18" fill="' + C.wood + '"/><rect x="240" y="128" width="8" height="18" fill="' + C.wood + '"/>';
    g += bulb(120, 86, 1.1, true);
    g += '<g transform="translate(120 106)"><path d="M-10 0 h20 l-4 10 h-12z" fill="#A9AEA4"/></g>';
    g += person(196, 128, 1.4, { robe: '#62452F', pants: '#3A2E26', mouth: 'smile', arm: 'point' });
    g += person(250, 130, 1.2, { robe: '#4A5B75', mouth: 'sad' });
    g += '<g transform="translate(70 104)">' + flask(0, 0, .8, '#C9A0D0') + '</g>';
    g += '<rect x="44" y="56" width="52" height="42" rx="2" fill="#C9B48C" opacity=".7"/>';
    g += '<path d="M48 64 h44 M48 74 h44 M48 84 h44" stroke="#A9793F" stroke-width="1.2"/>';
    return g;
  };
  scenes.edison2 = function () {
    var g = room('#E4D8C0', C.wood3, {});
    g += '<rect x="40" y="118" width="180" height="10" rx="3" fill="' + C.wood + '"/>';
    g += gramophone(110, 114, 1.2);
    g += person(214, 130, 1.3, { robe: '#62452F', pants: '#3A2E26', mouth: 'smile', arm: 'point' });
    g += person(266, 132, 1.05, { robe: '#8A6E52', mouth: 'smile', arm: 'up' });
    g += '<path d="M132 96 q10 -6 16 -14" stroke="' + C.ink2 + '" stroke-width="1.4" fill="none" opacity=".5"/>';
    g += '<path d="M124 84 q6 -8 14 -4" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".6"/>';
    g += '<path d="M60 60 q16 -8 30 0" stroke="' + C.ink2 + '" stroke-width="1.4" fill="none" opacity=".3"/>';
    return g;
  };
  scenes.edison3 = function () {
    var g = base('#C9BCA0');
    g += '<rect width="320" height="190" fill="#CFC0A2"/>';
    g += '<path d="M0 40 h320" stroke="#A9875A" stroke-width="6"/>';
    g += '<rect x="18" y="50" width="90" height="76" rx="4" fill="#B9A47C" stroke="#8F7A5E"/>';
    g += '<rect x="126" y="56" width="70" height="70" rx="4" fill="#8FA6B4" opacity=".55"/>';
    g += '<rect x="236" y="50" width="66" height="76" rx="4" fill="#B9A47C" stroke="#8F7A5E"/>';
    g += '<path d="M140 56 v70 M180 56 v70 M126 90 h70" stroke="#8F7A5E" stroke-width="3"/>';
    g += person(76, 150, 1.25, { robe: '#62452F', pants: '#3A2E26', mouth: 'smile', arm: 'down' });
    g += '<g transform="translate(110 128)">' + flask(0, 0, .6, '#C9A0D0') + '</g>';
    g += '<g transform="translate(126 130)">' + flask(0, 0, .55, '#8FD3C6') + '</g>';
    g += '<circle cx="150" cy="46" r="6" fill="#9A9A8A" opacity=".5"/><circle cx="176" cy="42" r="9" fill="#9A9A8A" opacity=".4"/>';
    return g;
  };
  scenes.edison4 = function () {
    var g = nightSky(31);
    g += '<rect y="120" width="320" height="70" fill="#2A3448"/>';
    g += '<path d="M0 120 h320" stroke="#3D4B62" stroke-width="4"/>';
    for (var i = 0; i < 3; i++) {
      var x = 54 + i * 100;
      g += '<path d="M' + x + ' 120 v-52" stroke="#4A5468" stroke-width="4"/>';
      g += '<circle cx="' + x + '" cy="66" r="8" fill="#FFE28A"/>';
      g += '<circle cx="' + x + '" cy="66" r="20" fill="#FFE28A" opacity=".18"/>';
      g += '<path d="M' + (x - 8) + ' 66 h16" stroke="#4A5468" stroke-width="3"/>';
    }
    g += person(150, 164, 1.1, { robe: '#6E8F74', hairStyle: 'bob', mouth: 'smile', arm: 'up' });
    g += person(210, 166, .95, { robe: '#B4452F', hairStyle: 'bob', mouth: 'smile' });
    g += '<rect x="120" y="150" width="14" height="18" rx="2" fill="#FBF3DF"/>';
    return g;
  };

  /* ---------- 파스퇴르 ---------- */
  scenes.pasteur1 = function () {
    var g = room('#D9E0DC', C.wood3, {});
    g += '<rect x="34" y="112" width="120" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<g transform="translate(96 92)"><rect x="-5" y="-4" width="10" height="20" rx="2" fill="#5C6670"/><path d="M0 16 v8" stroke="#5C6670" stroke-width="3"/><path d="M-4 -4 q4 -14 12 -18" stroke="#5C6670" stroke-width="4" fill="none"/><circle cx="10" cy="-20" r="6" fill="' + C.ink2 + '"/><rect x="-14" y="24" width="28" height="5" rx="2" fill="#8F8E80"/></g>';
    g += person(206, 130, 1.4, { robe: '#3A3F4A', pants: '#2E323B', beard: 'full', mouth: 'firm', arm: 'point' });
    g += person(264, 132, 1.2, { robe: '#4A5B75', hat: 'gat', mouth: 'firm' });
    g += '<path d="M150 114 h44" stroke="' + C.white + '" stroke-width="2" fill="none" opacity=".6"/>';
    return g;
  };
  scenes.pasteur2 = function () {
    var g = room('#DFE4DC', C.wood3, { wx: 236, wy: 24 });
    g += '<rect x="40" y="118" width="210" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<g transform="translate(96 108)"><path d="M-14 0 q0 -20 14 -20 q14 0 14 20 q0 10 -14 10 q-14 0 -14 -10z" fill="#EAF4F4" stroke="' + C.ink2 + '" stroke-width="1.4"/><path d="M-2 -20 v-8 q0 -8 10 -10" stroke="' + C.ink2 + '" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
    g += '<g transform="translate(166 108)"><path d="M-12 0 q0 -16 12 -16 q12 0 12 16 q0 9 -12 9 q-12 0 -12 -9z" fill="#EAF4F4" stroke="' + C.ink2 + '" stroke-width="1.4"/><path d="M0 -16 v-6 q0 -8 10 -12" stroke="' + C.ink2 + '" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
    g += person(246, 130, 1.35, { robe: '#3A3F4A', pants: '#2E323B', beard: 'full', mouth: 'smile', arm: 'point' });
    g += '<path d="M52 70 h40" stroke="' + C.ink2 + '" stroke-width="2" opacity=".4"/>';
    return g;
  };
  scenes.pasteur3 = function () {
    var g = room('#E4D9C2', C.wood3, { night: true, wx: 240, wy: 22 });
    g += '<rect x="48" y="126" width="86" height="8" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="54" y="100" width="70" height="26" rx="5" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<circle cx="86" cy="101" r="8" fill="' + C.skin2 + '"/>';
    g += '<path d="M76 110 q10 6 20 0" stroke="' + C.red3 + '" stroke-width="2" fill="none"/>';
    g += person(170, 138, 1.35, { robe: '#3A3F4A', pants: '#2E323B', beard: 'full', mouth: 'firm', arm: 'down' });
    g += person(216, 142, 1.0, { robe: '#8A5A6E', hairStyle: 'bun', mouth: 'sad', arm: 'down' });
    g += '<g transform="translate(154 118)">' + syringe(0, 0, .9) + '</g>';
    g += candle(44, 94, .85);
    return g;
  };
  scenes.pasteur4 = function () {
    var g = base('#D6E0D6');
    g += hills(108, '#B4C8AE', '#A2B89C');
    g += ground(144, '#C9C0A0');
    g += '<path d="M180 144 v-60 q40 -18 80 0 v60z" fill="#DCD3BC" stroke="#A79E88" stroke-width="2"/>';
    g += '<path d="M170 84 l50 -20 l50 20" stroke="#A79E88" stroke-width="4" fill="none"/>';
    g += '<rect x="208" y="112" width="24" height="32" fill="' + C.wood + '"/>';
    g += '<path d="M196 96 h10 v18 h-10z" fill="#8FA6B4"/><path d="M234 96 h10 v18 h-10z" fill="#8FA6B4"/>';
    g += person(96, 158, 1.1, { robe: '#D9A15C', hairStyle: 'bob', mouth: 'smile', arm: 'up' });
    g += person(140, 158, 1.35, { robe: '#3A3F4A', pants: '#2E323B', beard: 'full', mouth: 'smile', arm: 'down' });
    return g;
  };

  /* ---------- 다윈 ---------- */
  scenes.darwin1 = function () {
    var g = sea('#CFE4EA', '#4F8FA0');
    g += ship(160, 158, 1.5, '#FBF3DF');
    g += person(140, 150, 1.15, { robe: '#3E4A3C', pants: '#333C32', bald: true, beard: 'full', mouth: 'smile', arm: 'point' });
    g += '<g transform="translate(232 152) scale(1.15)"><ellipse cx="0" cy="0" rx="18" ry="12" fill="#6E8F5E"/><path d="M-18 0 q-6 -8 2 -10 q6 -2 8 6" fill="#6E8F5E"/><circle cx="17" cy="-4" r="5" fill="#6E8F5E"/><circle cx="19" cy="-5" r=".9" fill="#2F2A33"/><path d="M-8 10 l-3 6 M6 10 l3 6" stroke="#5A7A4C" stroke-width="3" stroke-linecap="round"/></g>';
    return g;
  };
  scenes.darwin2 = function () {
    var g = base('#DCE7D8');
    g += hills(104, '#B7CBAE', '#A3BB9A');
    g += ground(146, '#C7BD9C', { grass: true });
    g += '<path d="M60 146 q0 -46 26 -62" stroke="' + C.wood + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    g += '<path d="M150 146 q-6 -40 -30 -56" stroke="' + C.wood + '" stroke-width="4" fill="none"/>';
    /* 새 세 마리, 부리 모양 다르게 */
    g += '<g transform="translate(84 88)"><ellipse cx="0" cy="0" rx="11" ry="7" fill="#6E8F5E"/><circle cx="9" cy="-5" r="5" fill="#6E8F5E"/><path d="M13 -5 l9 2 l-9 2z" fill="#C9973F"/><circle cx="10.6" cy="-6" r=".9" fill="#2F2A33"/><path d="M-8 6 l-2 8 M4 6 l2 8" stroke="#5A7A4C" stroke-width="2"/></g>';
    g += '<g transform="translate(152 74)"><ellipse cx="0" cy="0" rx="10" ry="7" fill="#8A6E52"/><circle cx="8" cy="-5" r="4.6" fill="#8A6E52"/><path d="M12 -5 l6 1 l-6 2z" fill="#C9973F"/><circle cx="9.4" cy="-6" r=".9" fill="#2F2A33"/><path d="M-7 6 l-2 8 M4 6 l2 8" stroke="#6E5540" stroke-width="2"/></g>';
    g += '<g transform="translate(206 104)"><ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#5C7A6E"/><circle cx="8" cy="-5" r="4.4" fill="#5C7A6E"/><path d="M12 -5 l7 3 l-7 1z" fill="#C9973F"/><circle cx="9.4" cy="-6" r=".9" fill="#2F2A33"/><path d="M-7 6 l-2 7 M4 6 l2 7" stroke="#46605A" stroke-width="2"/></g>';
    g += person(264, 158, 1.1, { robe: '#3E4A3C', pants: '#333C32', bald: true, beard: 'full', mouth: 'smile', arm: 'up' });
    return g;
  };
  scenes.darwin3 = function () {
    var g = room('#E3DCC6', C.wood3, { night: true, wx: 236, wy: 22 });
    g += '<rect x="48" y="118" width="150" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(104, 126, 1.5, { robe: '#3E4A3C', pants: '#333C32', bald: true, beard: 'full', mouth: 'calm', arm: 'down' });
    g += '<rect x="146" y="104" width="54" height="32" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M152 112 h40 M152 118 h40 M152 124 h28" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/>';
    g += stack(204, 118, .9, 5);
    g += person(258, 132, 1.2, { robe: '#4A5B75', mouth: 'smile', arm: 'point' });
    g += candle(42, 92, .8);
    return g;
  };
  scenes.darwin4 = function () {
    var g = room('#E6DEC8', C.wood3, {});
    g += '<rect x="60" y="112" width="130" height="12" rx="3" fill="' + C.wood + '"/>';
    g += '<g transform="translate(108 106)"><path d="M-26 0 h52 v-6 h-52z" fill="#FBF3DF" stroke="#D8CBB4" stroke-width="1.2"/><path d="M-26 0 q0 -16 26 -16 q26 0 26 16z" fill="#8F2D2E"/><path d="M-20 -2 q0 -11 20 -11 q20 0 20 11" fill="none" stroke="' + C.gold + '" stroke-width="1.6"/><path d="M-12 -12 h24" stroke="' + C.gold + '" stroke-width="1.4"/><path d="M-12 -8 h14" stroke="#E7C6B6" stroke-width="1.2" opacity=".7"/></g>';
    g += person(206, 130, 1.35, { robe: '#3E4A3C', pants: '#333C32', bald: true, beard: 'full', mouth: 'smile' });
    g += crowd(70, 168, 4, .95, { arms: true, colors: ['#4A5B75', '#8A6E52', '#6E8F74'] });
    g += '<path d="M40 60 q16 -8 30 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".3"/>';
    return g;
  };

  /* ---------- 베토벤 ---------- */
  scenes.beethoven1 = function () {
    var g = room('#DCD6E2', C.wood3, { night: true, wx: 240, wy: 22 });
    g += piano(160, 138, 1.1);
    g += person(118, 148, 1.45, { robe: '#2F4A6B', pants: '#26384F', hairStyle: 'wild', mouth: 'firm', arm: 'down' });
    g += candle(56, 92, .9);
    g += '<path d="M196 74 q8 -10 16 -2" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".6"/>';
    g += '<path d="M206 88 q6 -8 12 -2" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".4"/>';
    return g;
  };
  scenes.beethoven2 = function () {
    var g = room('#D4D2DE', C.wood3, {});
    g += person(160, 140, 1.6, { robe: '#2F4A6B', pants: '#26384F', hairStyle: 'wild', mouth: 'sad', arm: 'up' });
    g += '<path d="M196 92 q14 -10 26 0" stroke="' + C.ink2 + '" stroke-width="2" fill="none" opacity=".4"/>';
    g += '<path d="M204 104 q10 -6 18 0" stroke="' + C.ink2 + '" stroke-width="2" fill="none" opacity=".3"/>';
    g += '<path d="M208 116 q8 -4 14 0" stroke="' + C.ink2 + '" stroke-width="2" fill="none" opacity=".2"/>';
    g += '<path d="M64 70 q8 8 0 16 M52 66 q10 12 0 26" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".25"/>';
    g += candle(250, 94, .85);
    return g;
  };
  scenes.beethoven3 = function () {
    var g = room('#DCD2C4', C.wood3, { night: true, wx: 240, wy: 22 });
    g += '<rect x="70" y="118" width="120" height="9" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="96" y="88" width="44" height="32" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>';
    g += '<path d="M102 96 h32 M102 102 h32 M102 108 h22" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/>';
    g += person(220, 130, 1.4, { robe: '#2F4A6B', pants: '#26384F', hairStyle: 'wild', mouth: 'sad', arm: 'down' });
    g += candle(60, 88, .95);
    g += '<path d="M250 40 l8 -10 M262 44 l10 -6" stroke="#9FB0C4" stroke-width="2" opacity=".5"/>';
    return g;
  };
  scenes.beethoven4 = function () {
    var g = base('#3E3448');
    g += '<rect width="320" height="190" fill="#433A50"/>';
    g += '<path d="M0 120 h320 v70 H0z" fill="#5A4A5E"/>';
    g += '<path d="M0 40 q60 -18 120 0 t120 0 t80 0" stroke="#C9973F" stroke-width="2" fill="none" opacity=".4"/>';
    g += '<circle cx="160" cy="26" r="14" fill="#F6E3B4" opacity=".25"/>';
    g += '<path d="M160 12 v28 M146 26 h28" stroke="#F6E3B4" stroke-width="2" opacity=".5"/>';
    g += person(150, 150, 1.35, { robe: '#2F4A6B', pants: '#26384F', hairStyle: 'wild', mouth: 'smile', arm: 'up' });
    g += '<rect x="54" y="150" width="40" height="24" rx="3" fill="#2E2A34"/>';
    g += '<rect x="228" y="150" width="40" height="24" rx="3" fill="#2E2A34"/>';
    g += crowd(80, 184, 5, .9, { arms: true, colors: ['#8A6E52', '#6E8F74', '#B4452F'] });
    g += crowd(244, 184, 5, .9, { arms: true, colors: ['#8A6E52', '#6E8F74', '#B4452F'] });
    return g;
  };

  /* ---------- 링컨 ---------- */
  scenes.lincoln1 = function () {
    var g = room('#DCD0B8', C.wood3, { night: true, wx: 240, wy: 22 });
    g += '<path d="M34 146 h60 v-8 h-60z" fill="#8F7A5E"/><path d="M64 146 v-16" stroke="#8F7A5E" stroke-width="3"/>';
    g += '<path d="M48 138 q0 -18 16 -22 q16 4 16 22z" fill="#E0A050" opacity=".8"/>';
    g += '<path d="M56 124 q6 -14 8 -16 q2 2 8 16" fill="#F2C24C" opacity=".7"/>';
    g += '<rect x="110" y="120" width="90" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(154, 128, 1.35, { robe: '#6E5540', hat: 'none', mouth: 'smile', arm: 'down' });
    g += book(190, 114, .95, '#FBF3DF');
    g += '<rect x="216" y="70" width="40" height="50" fill="#C9B48C" opacity=".6"/>';
    return g;
  };
  scenes.lincoln2 = function () {
    var g = base('#C9C2B0');
    g += '<rect y="120" width="320" height="70" fill="#B0A88F"/>';
    g += '<rect x="80" y="118" width="160" height="16" rx="3" fill="#8F7A5E"/>';
    g += '<rect x="80" y="134" width="160" height="40" fill="#A9793F" opacity=".7"/>';
    g += person(126, 118, 1.0, { robe: '#B9AE95', mouth: 'sad', arm: 'down' });
    g += person(196, 118, 1.0, { robe: '#C4B79C', hairStyle: 'bob', mouth: 'sad' });
    g += person(258, 152, 1.4, { robe: '#23262E', pants: '#1E2128', hat: 'tophat', mouth: 'firm', arm: 'point' });
    g += crowd(52, 160, 4, .85, { colors: ['#8A7A5E', '#9A8E74'] });
    return g;
  };
  scenes.lincoln3 = function () {
    var g = base('#D9DFD6');
    g += '<path d="M0 124 h320 v66 H0z" fill="#BFC6B6"/>';
    g += '<path d="M30 124 v-24 h50 v24z" fill="#C9C3B2"/>';
    g += '<rect x="100" y="74" width="120" height="50" rx="3" fill="#B9A579"/>';
    g += '<rect x="88" y="124" width="144" height="10" rx="3" fill="#8F7A5E"/>';
    g += person(160, 122, 1.15, { robe: '#23262E', pants: '#1E2128', hat: 'tophat', mouth: 'smile', arm: 'up' });
    g += crowd(70, 168, 5, .9, { arms: true, colors: ['#8A7A5E', '#9A8E74', '#6E7A80'] });
    g += crowd(252, 168, 5, .9, { arms: true, colors: ['#8A7A5E', '#9A8E74', '#6E7A80'] });
    g += '<g transform="translate(40 64)">' + flag(0, 0, 1.2, C.navy) + '</g>';
    return g;
  };
  scenes.lincoln4 = function () {
    var g = base('#3E4450');
    g += '<rect width="320" height="190" fill="#434A56"/>';
    g += '<rect y="128" width="320" height="62" fill="#31363F"/>';
    g += '<rect x="40" y="32" width="60" height="76" rx="3" fill="#6F7F96" opacity=".5"/>';
    g += '<rect x="220" y="32" width="60" height="76" rx="3" fill="#6F7F96" opacity=".5"/>';
    g += '<path d="M20 128 v-30 h40 v30z" fill="#8F7A5E"/>';
    g += '<path d="M240 128 v-24 h56 v24z" fill="#8F7A5E"/>';
    g += crowd(140, 172, 7, .95, { arms: false, colors: ['#5A6474', '#6E7A80', '#4A4E58'] });
    g += '<path d="M300 32 v96" stroke="#8F8E80" stroke-width="3"/>';
    g += '<path d="M300 42 h-30 v20 h30z" fill="' + C.navy + '"/>';
    g += '<circle cx="170" cy="60" r="20" fill="#F6E3B4" opacity=".14"/>';
    return g;
  };

  /* ---------- 나이팅게일 ---------- */
  scenes.nightingale1 = function () {
    var g = room('#DDE0D4', C.wood3, {});
    g += '<rect x="260" y="20" width="46" height="58" fill="' + C.sky + '"/>';
    g += '<path d="M283 20 v58 M260 49 h46" stroke="' + C.white + '" stroke-width="3"/>';
    g += '<rect x="256" y="16" width="54" height="66" fill="none" stroke="' + C.wood2 + '" stroke-width="4"/>';
    g += '<g transform="translate(262 46)"><path d="M0 0 q0 14 12 14 q12 0 12 -14" stroke="' + C.wood2 + '" stroke-width="2" fill="none"/><path d="M12 14 v10" stroke="' + C.wood2 + '" stroke-width="2"/></g>';
    for (var i = 0; i < 2; i++) {
      var x = 40 + i * 94;
      g += '<rect x="' + x + '" y="118" width="76" height="10" rx="3" fill="#A9AEA4"/>';
      g += '<rect x="' + (x + 2) + '" y="128" width="4" height="16" fill="#8F958C"/><rect x="' + (x + 70) + '" y="128" width="4" height="16" fill="#8F958C"/>';
      g += '<rect x="' + (x + 4) + '" y="104" width="68" height="16" rx="4" fill="' + C.white + '" stroke="#C9C3B2"/>';
      g += '<path d="M' + (x + 4) + ' 114 q20 6 40 0 q14 -4 28 0 v6 h-68z" fill="#D8E2DA"/>';
      g += '<circle cx="' + (x + 22) + '" cy="100" r="7" fill="' + C.skin2 + '"/>';
    }
    g += person(224, 164, 1.3, { robe: '#4C5B6B', apron: '#FBF8EE', hat: 'cap', mouth: 'smile', arm: 'point' });
    g += '<path d="M236 110 q10 -6 14 -14" stroke="#A9B8C4" stroke-width="2" fill="none" opacity=".6"/>';
    return g;
  };
  scenes.nightingale2 = function () {
    var g = room('#E1DAC6', C.wood3, {});
    g += '<rect x="46" y="118" width="140" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(108, 126, 1.5, { robe: '#4C5B6B', apron: '#FBF8EE', hat: 'cap', mouth: 'calm', arm: 'down' });
    g += '<g transform="translate(178 104)"><rect x="-32" y="-16" width="64" height="36" rx="2" fill="' + C.white + '" stroke="' + C.wood2 + '"/>' +
      '<path d="M-24 12 v-20 M-16 12 v-14 M-8 12 v-22 M0 12 v-10 M8 12 v-18 M16 12 v-12 M24 12 v-16" stroke="' + C.teal + '" stroke-width="3"/></g>';
    g += '<path d="M216 86 q14 -8 24 0" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".4"/>';
    g += candle(42, 90, .85);
    return g;
  };
  scenes.nightingale3 = function () {
    var g = base('#2E3548');
    g += '<rect width="320" height="190" fill="#333B50"/>';
    g += '<rect y="126" width="320" height="64" fill="#262E40"/>';
    g += '<circle cx="118" cy="96" r="64" fill="#FFD98A" opacity=".14"/>';
    g += '<circle cx="118" cy="96" r="40" fill="#FFD98A" opacity=".12"/>';
    for (var i = 0; i < 3; i++) {
      var x = 190 + i * 44;
      g += '<rect x="' + x + '" y="126" width="34" height="8" rx="3" fill="#4A5364"/>';
      g += '<circle cx="' + (x + 12) + '" cy="116" r="6" fill="' + C.skin2 + '" opacity=".85"/>';
      g += '<rect x="' + (x + 2) + '" y="120" width="26" height="8" rx="3" fill="#5A6474"/>';
    }
    g += person(118, 148, 1.5, { robe: '#4C5B6B', apron: '#FBF8EE', hat: 'cap', mouth: 'smile', arm: 'down' });
    g += lantern(154, 116, 1.25);
    g += '<path d="M154 146 q10 4 10 10" stroke="#8F8E80" stroke-width="1.6" opacity=".4"/>';
    return g;
  };
  scenes.nightingale4 = function () {
    var g = room('#E2DCC8', C.wood3, {});
    g += '<rect x="40" y="42" width="90" height="52" rx="2" fill="#C9D8D2"/>';
    g += '<path d="M46 86 h78 M46 70 h78" stroke="#FBF8EE" stroke-width="2" opacity=".6"/>';
    g += '<rect x="40" y="42" width="90" height="52" fill="none" stroke="' + C.wood2 + '" stroke-width="3"/>';
    g += '<rect x="160" y="50" width="120" height="10" rx="3" fill="' + C.wood + '"/>';
    g += person(212, 128, 1.35, { robe: '#4C5B6B', apron: '#FBF8EE', hat: 'cap', mouth: 'smile', arm: 'point' });
    g += person(152, 146, 1.05, { robe: '#A9B8C4', apron: '#FBF8EE', hairStyle: 'bob', mouth: 'smile' });
    g += person(266, 150, 1.0, { robe: '#C9B9A8', apron: '#FBF8EE', hairStyle: 'bob', mouth: 'smile' });
    g += '<path d="M186 96 q10 -8 20 0" stroke="' + C.green + '" stroke-width="2" fill="none" opacity=".5"/>';
    return g;
  };

  /* ---------- 장영실 ---------- */
  scenes.jangyeongsil1 = function () {
    var g = room(C.cream, C.wood3, { night: true, wx: 238, wy: 24 });
    g += '<rect x="34" y="120" width="150" height="8" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="40" y="128" width="6" height="20" fill="' + C.wood + '"/><rect x="172" y="128" width="6" height="20" fill="' + C.wood + '"/>';
    g += '<g transform="translate(216 158)">' +
      '<rect x="-26" y="-58" width="52" height="10" rx="3" fill="' + C.wood2 + '"/>' +
      '<path d="M-20 -48 h40 v22 q0 8 -8 8 h-24 q-8 0 -8 -8z" fill="#B98A4E" stroke="' + C.ink + '" stroke-width="1.2"/>' +
      '<path d="M-16 -24 h32 v18 q0 7 -7 7 h-18 q-7 0 -7 -7z" fill="#C9973F" stroke="' + C.ink + '" stroke-width="1.2"/>' +
      '<path d="M-18 -40 h36" stroke="#F2E2B8" stroke-width="1.6" opacity=".65"/>' +
      '<path d="M0 -54 v6" stroke="' + C.ink2 + '" stroke-width="2"/>' +
      '<circle cx="0" cy="-44" r="1.6" fill="#7FB6C8"/>' +
      '<path d="M-30 4 h60" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/></g>';
    g += person(116, 160, 1.5, { robe: '#3F6B62', hat: 'gat', mouth: 'firm', arm: 'down' });
    g += person(268, 160, 1.35, { robe: '#8F2D2E', hat: 'king', mouth: 'smile' });
    g += candle(44, 92, .85);
    return g;
  };
  scenes.jangyeongsil2 = function () {
    var g = palace({});
    g += '<g transform="translate(206 148)">' +
      '<rect x="-34" y="-70" width="68" height="8" rx="3" fill="' + C.wood + '"/>' +
      '<rect x="-28" y="-62" width="8" height="62" fill="' + C.wood2 + '"/><rect x="20" y="-62" width="8" height="62" fill="' + C.wood2 + '"/>' +
      '<rect x="-22" y="-56" width="44" height="26" rx="4" fill="#C9973F" stroke="' + C.ink2 + '" stroke-width="1.2"/>' +
      '<circle cx="-4" cy="-70" r="8" fill="' + C.gold2 + '" stroke="' + C.gold + '" stroke-width="1.4"/>' +
      '<rect x="-16" y="-28" width="32" height="14" rx="3" fill="' + C.red + '"/>' +
      '<path d="M-12 -6 h24 M-6 -6 v14 M6 -6 v14" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/></g>';
    g += person(104, 154, 1.45, { robe: '#3F6B62', hat: 'gat', mouth: 'smile', arm: 'up' });
    g += person(158, 158, 1.2, { robe: '#4A5B75', hat: 'gat', mouth: 'smile' });
    g += '<path d="M196 92 q-10 -8 -4 -18" stroke="' + C.gold + '" stroke-width="2" fill="none" opacity=".7"/>';
    return g;
  };
  scenes.jangyeongsil3 = function () {
    var g = base('#DCE9EE');
    g += sun(268, 34, 14, '#F6D98A');
    g += hills(104, '#B8C9B0', '#A9BBA3');
    g += ground(140, '#CFC3A0');
    g += '<rect x="196" y="132" width="40" height="30" fill="#B9A582" stroke="' + C.wood2 + '"/>';
    g += '<path d="M194 132 q22 -14 44 0 q-2 14 -22 14 q-20 0 -22 -14z" fill="#C9973F" stroke="' + C.ink + '" stroke-width="1.4"/>';
    g += '<path d="M216 132 l-4 -16" stroke="' + C.ink + '" stroke-width="2" stroke-linecap="round"/>';
    g += person(108, 160, 1.35, { robe: '#3F6B62', hat: 'gat', mouth: 'smile', arm: 'down' });
    g += person(146, 166, .9, { robe: '#D9A15C', hairStyle: 'bob', mouth: 'smile' });
    g += person(174, 168, .85, { robe: '#6E9B6F', hairStyle: 'bob', mouth: 'smile' });
    g += person(270, 162, 1.1, { robe: '#C9B9A8', hairStyle: 'bun', mouth: 'smile' });
    return g;
  };
  scenes.jangyeongsil4 = function () {
    var g = base('#C9D6DA');
    g += '<rect x="14" y="46" width="112" height="92" fill="#E5D8BC"/>';
    g += '<path d="M6 46 l64 -32 l64 32z" fill="#8F5F44"/>';
    g += '<rect x="36" y="76" width="22" height="62" fill="' + C.wood + '"/><rect x="76" y="76" width="18" height="28" fill="#9DB4BC"/>';
    g += ground(138, '#BDB49A');
    g += rain(0, 320, 8, 132, 46, '#8FB6CB');
    g += gauge(242, 160, 1.7);
    g += person(166, 162, 1.35, { robe: '#3F6B62', hat: 'gat', mouth: 'firm', arm: 'down' });
    g += '<path d="M166 128 v-34" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>';
    g += person(292, 164, 1.1, { robe: '#4A5B75', hat: 'gat', mouth: 'smile' });
    return g;
  };

  /* ---------- 라이트 형제 ---------- */
  scenes.wright1 = function () {
    var g = room('#E9DFC6', C.wood3, { wx: 44, wy: 26 });
    g += '<rect x="118" y="112" width="120" height="8" rx="3" fill="' + C.wood + '"/>';
    g += '<circle cx="146" cy="128" r="20" fill="none" stroke="' + C.ink + '" stroke-width="3"/>';
    g += '<circle cx="214" cy="128" r="20" fill="none" stroke="' + C.ink + '" stroke-width="3"/>';
    g += '<path d="M146 128 l22 -26 h30 l16 26 M168 102 l28 26 M196 102 l-12 26" stroke="' + C.ink + '" stroke-width="3" fill="none"/>';
    g += '<path d="M168 102 h16 M182 96 h10" stroke="' + C.wood + '" stroke-width="3" stroke-linecap="round"/>';
    g += person(96, 162, 1.45, { robe: '#EAE3D2', pants: '#4A4038', hat: 'cap', hair: '#5A4632', beard: 'mustache', mouth: 'smile' });
    g += person(262, 162, 1.4, { robe: '#D8D2C2', pants: '#4A4038', hat: 'cap', hair: '#5A4632', mouth: 'smile' });
    g += '<circle cx="276" cy="94" r="14" fill="none" stroke="' + C.wood2 + '" stroke-width="3"/>';
    return g;
  };
  scenes.wright2 = function () {
    var g = room('#E2D8C2', C.wood3, { wx: 254, wy: 24 });
    g += '<rect x="62" y="80" width="156" height="64" rx="4" fill="#B98A56" stroke="' + C.wood + '" stroke-width="3"/>';
    g += '<rect x="70" y="88" width="140" height="48" fill="#6E5B45" opacity=".55"/>';
    g += '<circle cx="84" cy="112" r="24" fill="none" stroke="' + C.gray + '" stroke-width="3"/>';
    g += '<path d="M84 88 v48 M60 112 h48 M67 95 l34 34 M101 95 l-34 34" stroke="' + C.gray + '" stroke-width="2" opacity=".8"/>';
    g += '<path d="M132 114 q14 -10 28 0" stroke="' + C.cream + '" stroke-width="4" fill="none"/>';
    g += '<path d="M146 112 v14" stroke="' + C.ink2 + '" stroke-width="2"/>';
    g += person(244, 164, 1.4, { robe: '#EAE3D2', pants: '#4A4038', hat: 'cap', hair: '#5A4632', mouth: 'smile', arm: 'down' });
    g += person(288, 166, 1.15, { robe: '#D8D2C2', pants: '#4A4038', hair: '#5A4632', beard: 'mustache', mouth: 'smile' });
    g += '<rect x="36" y="112" width="22" height="30" rx="3" fill="' + C.white + '" stroke="' + C.gray + '"/>';
    return g;
  };
  scenes.wright3 = function () {
    var g = base('#D7E4EA');
    g += cloud(54, 30, 1) + cloud(250, 24, .8);
    g += '<rect y="112" width="320" height="12" fill="#5E93A8"/>';
    g += '<path d="M0 112 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#DFF1F4" stroke-width="2" fill="none" opacity=".7"/>';
    g += ground(124, '#DCC9A4');
    /* 플라이어: 두 겹 날개와 버팀대, 프로펠러 */
    g += '<g transform="translate(112 62) rotate(-6)">' +
      '<rect x="-46" y="-12" width="92" height="10" rx="3" fill="#F3E7C8" stroke="' + C.wood + '" stroke-width="1.4"/>' +
      '<rect x="-46" y="12" width="92" height="10" rx="3" fill="#F3E7C8" stroke="' + C.wood + '" stroke-width="1.4"/>' +
      '<path d="M-36 -4 v16 M-12 -4 v16 M12 -4 v16 M36 -4 v16" stroke="' + C.wood + '" stroke-width="2"/>' +
      '<path d="M-46 8 h92" stroke="' + C.wood2 + '" stroke-width="1.4" opacity=".8"/>' +
      '<circle cx="46" cy="14" r="9" fill="none" stroke="' + C.ink2 + '" stroke-width="2" opacity=".6"/>' +
      '<path d="M46 5 v18" stroke="' + C.ink2 + '" stroke-width="2"/></g>';
    g += person(236, 172, 1.2, { robe: '#4A4038', pants: '#3A332C', hat: 'cap', hair: '#5A4632', beard: 'mustache', mouth: 'smile', arm: 'up' });
    g += '<path d="M0 176 h320" stroke="' + C.wood + '" stroke-width="3" opacity=".55"/>';
    g += '<circle cx="44" cy="150" r="7" fill="' + C.skin2 + '"/><circle cx="62" cy="152" r="7" fill="' + C.skin2 + '"/>';
    g += '<path d="M36 166 q8 -16 16 0 M54 168 q8 -16 16 0" stroke="#3A3340" stroke-width="7" fill="none" opacity=".75"/>';
    return g;
  };
  scenes.wright4 = function () {
    var g = base('#DCE9EE');
    g += cloud(70, 28, 1) + cloud(238, 20, .9) + sun(280, 30, 12, '#F6D98A');
    g += hills(112, '#A9C0A0', '#95AF8D');
    g += ground(132, '#B8C79A');
    g += '<g transform="translate(150 62) rotate(-14)">' +
      '<rect x="-40" y="-9" width="80" height="8" rx="3" fill="#F3E7C8" stroke="' + C.wood + '" stroke-width="1.2"/>' +
      '<rect x="-40" y="9" width="80" height="8" rx="3" fill="#F3E7C8" stroke="' + C.wood + '" stroke-width="1.2"/>' +
      '<path d="M-30 -1 v10 M-8 -1 v10 M14 -1 v10 M34 -1 v10" stroke="' + C.wood + '" stroke-width="1.8"/>' +
      '<path d="M40 13 l10 8" stroke="' + C.ink2 + '" stroke-width="2" opacity=".6"/></g>';
    g += crowd(104, 182, 7, .95, { colors: ['#4A5B75', '#8E5A6E', '#4E7B5D', '#B4452F', '#3A3F4A'] });
    g += person(272, 174, 1.35, { robe: '#3A3F4A', pants: '#2E2A30', hat: 'tophat', mouth: 'smile' });
    g += '<path d="M40 176 q40 -14 80 0 M200 178 q40 -12 80 0" stroke="' + C.green2 + '" stroke-width="2" fill="none" opacity=".5"/>';
    return g;
  };

  /* ---------- 안중근 ---------- */
  scenes.anjunggeun1 = function () {
    var g = base('#DCE9EA');
    g += sun(276, 28, 13, '#F6D98A');
    g += cloud(60, 26, .9) + hills(106, '#B9C9A8', '#A7BA96');
    g += ground(136, '#D8C8A0', { grass: true });
    g += tree(38, 140, 1.15, '#8FB08C');
    g += '<g transform="translate(252 136)">' +
      '<rect x="-3" y="-30" width="6" height="30" fill="' + C.wood + '"/>' +
      '<path d="M-14 0 h28" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="0" cy="-44" r="19" fill="' + C.white + '" stroke="' + C.wood + '" stroke-width="2"/>' +
      '<circle cx="0" cy="-44" r="12.5" fill="none" stroke="' + C.red + '" stroke-width="2"/>' +
      '<circle cx="0" cy="-44" r="5.5" fill="' + C.red + '" opacity=".85"/>' +
      '<path d="M0 -44 l10 -8" stroke="' + C.ink + '" stroke-width="1.8" stroke-linecap="round"/></g>';
    g += person(150, 168, 1.25, { robe: '#F4EFE1', pants: '#8A7A5E', hair: '#2F2A33', mouth: 'smile' });
    g += '<path d="M120 110 q-18 26 0 50" stroke="' + C.wood + '" stroke-width="3.4" fill="none"/>' +
      '<path d="M120 110 q9 26 0 50" stroke="' + C.ink2 + '" stroke-width="1.1" fill="none" opacity=".65"/>';
    g += person(84, 170, 1.4, { robe: '#7B5E8E', hairStyle: 'bun', mouth: 'smile' });
    return g;
  };
  scenes.anjunggeun2 = function () {
    var g = room('#EFE1C2', C.wood3, { wx: 42, wy: 24 });
    g += mats(44, 148, 58) + mats(112, 148, 58) + mats(180, 152, 54);
    g += person(68, 150, 1.1, { robe: '#D9C6A5', hairStyle: 'bun', mouth: 'smile' });
    g += person(136, 150, 1.05, { robe: '#C9D8D2', hairStyle: 'bun', mouth: 'smile' });
    g += person(202, 154, .95, { robe: '#D9B9A5', hairStyle: 'bun', mouth: 'smile' });
    g += book(84, 132, .8, '#FBF3DF') + book(152, 134, .8, '#FBF3DF') + stack(230, 146, .55, 2);
    g += person(272, 166, 1.45, { robe: '#3F5E58', hat: 'gat', beard: 'mustache', mouth: 'smile', arm: 'up' });
    g += '<path d="M256 98 q-14 -6 -22 -16" stroke="' + C.wood2 + '" stroke-width="2" stroke-linecap="round" opacity=".75"/>';
    g += candle(38, 96, .8);
    return g;
  };
  scenes.anjunggeun3 = function () {
    var g = nightSky(19);
    g += ground(142, '#3C4452');
    g += '<rect x="86" y="126" width="150" height="9" rx="3" fill="' + C.wood + '"/>' +
      '<rect x="92" y="135" width="7" height="18" fill="' + C.wood + '"/><rect x="223" y="135" width="7" height="18" fill="' + C.wood + '"/>';
    g += '<rect x="112" y="108" width="98" height="20" rx="2" fill="#FBF6EA" stroke="#D8CBB4"/>' +
      '<path d="M122 118 h14 M146 114 v9 M166 118 h16 M190 114 v9" stroke="' + C.red + '" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>';
    g += person(112, 156, 1.35, { robe: '#EDE7D6', hat: 'gat', mouth: 'firm' });
    g += person(168, 160, 1.2, { robe: '#5D6B7A', hat: 'gat', mouth: 'firm' });
    g += person(214, 162, 1.15, { robe: '#6E7A5E', hat: 'gat', mouth: 'firm' });
    g += crowd(64, 174, 5, .95, { colors: ['#5A6474', '#6E7A80', '#4A4E58'] });
    g += crowd(272, 174, 4, .9, { colors: ['#5A6474', '#6E7A80', '#4A4E58'] });
    g += lantern(56, 118, 1.15);
    return g;
  };
  scenes.anjunggeun4 = function () {
    var g = base('#4A4550');
    g += '<rect y="132" width="320" height="58" fill="#3A3641"/>';
    for (var i = 0; i < 7; i++) g += '<rect x="' + (18 + i * 15) + '" y="16" width="5" height="116" rx="2" fill="#6E6873" opacity=".8"/>';
    g += '<rect x="118" y="20" width="54" height="36" fill="#8FA3B0"/>' +
      '<path d="M145 20v36 M118 38h54" stroke="#4A4550" stroke-width="4"/>';
    g += '<rect x="96" y="118" width="124" height="8" rx="3" fill="' + C.wood + '"/>';
    g += person(150, 150, 1.4, { robe: '#EFEAD8', mouth: 'firm', arm: 'down' });
    g += '<rect x="190" y="102" width="34" height="16" rx="2" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M195 108 h24 M195 112 h18" stroke="' + C.ink2 + '" stroke-width="1.1" opacity=".5"/>';
    g += '<rect x="56" y="114" width="30" height="6" rx="2" fill="#5A5560"/>' + candle(70, 96, .85);
    return g;
  };

  /* ---------- 윤봉길 ---------- */
  scenes.yunbonggil1 = function () {
    var g = base('#D9DED4');
    g += cloud(76, 28, .85, '#FFFFFF') + hills(114, '#A9B79E', '#95A68B');
    g += ground(142, '#C7BFA6', { grass: true });
    g += '<g transform="translate(46 142)"><rect x="-8" y="-32" width="16" height="32" rx="2" fill="#C9C3B2" stroke="#A29684"/><path d="M-8 -32 q8 -7 16 0" fill="#C9C3B2" stroke="#A29684"/></g>';
    g += '<g transform="translate(74 146)"><rect x="-7" y="-24" width="14" height="24" rx="2" fill="#C3BCAA" stroke="#A29684"/><path d="M-7 -24 q7 -6 14 0" fill="#C3BCAA" stroke="#A29684"/></g>';
    g += '<g transform="translate(102 148)"><rect x="-6" y="-20" width="12" height="20" rx="2" fill="#C9C3B2" stroke="#A29684"/></g>';
    g += person(126, 166, 1.05, { robe: '#B9AE95', mouth: 'sad' });
    g += person(196, 170, 1.4, { robe: '#E4DCC6', pants: '#6E6350', mouth: 'firm' });
    g += tree(282, 144, 1.0, '#8A9E86');
    return g;
  };
  scenes.yunbonggil2 = function () {
    var g = room('#E6D8BC', C.wood3, { night: true, wx: 252, wy: 22 });
    g += '<rect x="44" y="40" width="76" height="46" rx="2" fill="#3B3A3F" opacity=".6"/>' +
      '<path d="M52 52 h44 M52 60 h56 M52 68 h30" stroke="#E7E1D2" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
    g += mats(48, 152, 58) + mats(118, 152, 58);
    g += person(74, 154, 1.1, { robe: '#C9B9A8', hat: 'headband', mouth: 'smile' });
    g += person(146, 156, 1.0, { robe: '#9FB6A8', hairStyle: 'bob', mouth: 'smile' });
    g += person(192, 160, .85, { robe: '#D9A15C', hairStyle: 'bob', mouth: 'smile' });
    g += person(266, 166, 1.35, { robe: '#5C6E63', hat: 'gat', mouth: 'smile', arm: 'up' });
    g += book(94, 134, .8, '#FBF3DF') + book(166, 136, .8, '#FBF3DF');
    g += lamp(52, 118, 1.1);
    return g;
  };
  scenes.yunbonggil3 = function () {
    var g = room('#E3DAC6', C.wood3, { wx: 250, wy: 24 });
    g += '<rect x="66" y="112" width="150" height="9" rx="3" fill="' + C.wood + '"/>';
    g += '<g transform="translate(106 112)">' +
      '<rect x="-16" y="-30" width="32" height="30" rx="3" fill="#B9C5CB" stroke="#7E8C94" stroke-width="1.6"/>' +
      '<path d="M-16 -30 q16 -9 32 0" fill="#CDD7DB" stroke="#7E8C94" stroke-width="1.4"/>' +
      '<path d="M-16 -22 h32" stroke="#95A3AA" stroke-width="1.2"/></g>';
    g += '<g transform="translate(158 112)">' +
      '<rect x="-18" y="-14" width="36" height="14" rx="4" fill="#C9A86E" stroke="#8F7440" stroke-width="1.4"/>' +
      '<path d="M-18 -14 q18 -9 36 0" fill="#DDBF86" stroke="#8F7440" stroke-width="1.4"/>' +
      '<path d="M-6 -18 h12" stroke="#8F7440" stroke-width="2.4" stroke-linecap="round"/></g>';
    g += person(94, 156, 1.3, { robe: '#4A4A52', hat: 'gat', beard: 'mustache', mouth: 'firm' });
    g += person(216, 158, 1.35, { robe: '#5C6E63', hat: 'gat', mouth: 'firm', arm: 'up' });
    g += candle(48, 98, .85);
    return g;
  };
  scenes.yunbonggil4 = function () {
    var g = base('#DCE9EE');
    g += cloud(58, 28, 1) + cloud(258, 22, .85) + sun(296, 26, 11, '#F6D98A');
    g += hills(104, '#A9C0A0', '#95AF8D');
    g += ground(134, '#B9C79A');
    g += '<path d="M0 44 q80 22 160 0 t160 0" stroke="' + C.ink2 + '" stroke-width="1.4" fill="none" opacity=".4"/>';
    for (var i = 0; i < 9; i++) g += '<path d="M' + (18 + i * 34) + ' ' + (50 + (i % 2) * 4) + ' l10 3 l-10 5z" fill="' + (i % 2 ? C.red2 : C.blue2) + '" opacity=".8"/>';
    g += '<rect x="190" y="112" width="112" height="10" rx="2" fill="' + C.wood + '"/>' +
      '<rect x="196" y="122" width="8" height="26" fill="' + C.wood + '"/><rect x="288" y="122" width="8" height="26" fill="' + C.wood + '"/>' +
      '<rect x="214" y="88" width="64" height="24" rx="2" fill="' + C.red + '" opacity=".75"/>';
    g += person(152, 178, 1.4, { robe: '#EAE3D2', pants: '#4A4038', mouth: 'firm', arm: 'up' });
    g += crowd(60, 186, 6, .95, { colors: ['#4A5B75', '#8E5A6E', '#4E7B5D', '#B4452F'] });
    return g;
  };

  /* ---------- 아인슈타인 ---------- */
  scenes.einstein1 = function () {
    var g = room('#E7DFCC', C.wood3, { wx: 42, wy: 24 });
    g += '<rect x="96" y="118" width="132" height="9" rx="3" fill="' + C.wood + '"/>';
    g += person(140, 150, 1.15, { robe: '#6E7E8C', pants: '#4A5560', hair: '#6B5A48', mouth: 'smile' });
    g += '<g transform="translate(200 118)">' +
      '<circle cx="0" cy="0" r="20" fill="#C9D6D2" stroke="' + C.gold + '" stroke-width="2.4"/>' +
      '<circle cx="0" cy="0" r="15" fill="#F4F0E2"/>' +
      '<path d="M0 -12 l4 12 l-4 12 l-4 -12z" fill="' + C.red + '"/>' +
      '<circle cx="0" cy="0" r="2" fill="' + C.ink + '"/></g>';
    g += person(272, 162, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hair: '#5A4A3A', beard: 'mustache', mouth: 'smile' });
    g += candle(56, 96, .8);
    return g;
  };
  scenes.einstein2 = function () {
    var g = nightSky(31);
    g += '<path d="M0 150 q60 -28 120 -6 q50 18 100 -4 q50 -20 100 2 v48 H0z" fill="#2A3A50"/>';
    g += '<path d="M0 176 q80 -18 160 0 q80 18 160 0 v14 H0z" fill="#22303F"/>';
    g += '<path d="M40 -6 L282 122" stroke="#FFF4C2" stroke-width="10" opacity=".12"/>' +
      '<path d="M40 -6 L282 122" stroke="#FFF4C2" stroke-width="3" opacity=".5"/>';
    g += person(150, 178, 1.3, { robe: '#4A5B75', pants: '#3A4350', hair: '#6B5A48', mouth: 'smile', arm: 'up' });
    return g;
  };
  scenes.einstein3 = function () {
    var g = room('#E2D8C4', C.wood3, { night: true, wx: 246, wy: 22 });
    g += '<rect x="58" y="112" width="174" height="9" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="86" y="94" width="24" height="18" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>' +
      '<rect x="112" y="90" width="24" height="22" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>' +
      '<rect x="138" y="96" width="22" height="16" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>';
    g += person(166, 150, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hairStyle: 'wild', hair: '#4A3D30', beard: 'mustache', mouth: 'calm' });
    g += '<path d="M196 118 l12 -12" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>';
    g += candle(52, 92, .85) + stack(240, 108, .6, 3);
    return g;
  };
  scenes.einstein4 = function () {
    var g = room('#DED6C6', C.wood3, { wx: 44, wy: 24 });
    g += '<circle cx="232" cy="94" r="30" fill="#A8C2CE" stroke="' + C.wood2 + '" stroke-width="2"/>' +
      '<path d="M202 94 h60 M232 64 q14 30 0 60 M232 64 q-14 30 0 60" stroke="#7FA6C6" stroke-width="1.6" fill="none" opacity=".8"/>';
    g += '<rect x="60" y="112" width="132" height="9" rx="3" fill="' + C.wood + '"/>' +
      '<rect x="74" y="90" width="42" height="22" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>' +
      '<path d="M80 96 h30 M80 101 h30 M80 106 h18" stroke="' + C.ink2 + '" stroke-width="1" opacity=".45"/>';
    g += person(150, 152, 1.4, { robe: '#6A6A72', pants: '#4A4A52', hairStyle: 'wild', hair: '#E9E4D8', beard: 'mustache', mouth: 'calm' });
    g += candle(52, 94, .8);
    return g;
  };

  /* ---------- 뉴턴 ---------- */
  scenes.newton1 = function () {
    var g = base('#DCE9EE');
    g += cloud(56, 28, .9) + sun(272, 30, 12, '#F6D98A') + '<circle cx="296" cy="62" r="9" fill="#F2F0E4" opacity=".9"/>';
    g += hills(112, '#A9BBA3', '#95A78D');
    g += ground(140, '#C9BE9C', { grass: true });
    g += '<path d="M78 140 v-58" stroke="' + C.wood + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M78 112 l-17 -14 M78 104 l18 -16" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="78" cy="64" r="34" fill="#8FB08C"/><circle cx="48" cy="82" r="20" fill="#8FB08C" opacity=".9"/>' +
      '<circle cx="108" cy="80" r="22" fill="#8FB08C" opacity=".9"/>';
    g += '<circle cx="58" cy="58" r="4" fill="' + C.red + '"/><circle cx="92" cy="52" r="4" fill="' + C.red + '"/>' +
      '<circle cx="72" cy="76" r="4" fill="' + C.red + '"/><circle cx="102" cy="70" r="4" fill="' + C.red + '"/>';
    g += '<circle cx="152" cy="110" r="5" fill="' + C.red + '"/>' +
      '<path d="M152 102 q5 -6 9 -8" stroke="' + C.green + '" stroke-width="1.6" fill="none"/>';
    g += person(186, 168, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hair: '#4A3D2E', mouth: 'smile' });
    return g;
  };
  scenes.newton2 = function () {
    var g = base('#2E3440');
    g += '<rect y="124" width="320" height="66" fill="#262C38"/>';
    g += '<rect x="26" y="34" width="12" height="62" rx="2" fill="#8FA3B0"/>';
    g += '<path d="M38 64 L148 64" stroke="#FFF6D8" stroke-width="4" opacity=".8"/>';
    g += '<path d="M148 48 l24 40 h-48z" fill="#CFE3E2" stroke="#9FB8B8" stroke-width="2"/>';
    var cols = ['#E4796A', '#E8A45C', '#E8D06A', '#8FB08C', '#7FA6C6', '#8E7BC0'];
    for (var i = 0; i < 6; i++) g += '<path d="M176 ' + (66 + i * 6) + ' L296 ' + (44 + i * 6) + '" stroke="' + cols[i] + '" stroke-width="5" opacity=".72"/>';
    g += person(96, 164, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hair: '#4A3D2E', mouth: 'smile' });
    return g;
  };
  scenes.newton3 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 44, wy: 24 });
    g += '<rect x="74" y="112" width="152" height="9" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="150" y="88" width="56" height="26" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>' +
      '<path d="M158 96 h38 M158 102 h30" stroke="' + C.ink2 + '" stroke-width="1.1" opacity=".45"/>';
    g += person(120, 148, 1.4, { robe: '#5A6A72', pants: '#3E4A52', hair: '#4A3D2E', mouth: 'calm' });
    g += '<path d="M134 120 l10 -16" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M144 104 q10 -10 6 -18 q-10 6 -10 16z" fill="' + C.white + '" stroke="#D8CBB4" stroke-width="1"/>';
    g += stack(58, 108, .7, 4, [C.teal2, C.red2, C.gold2]);
    g += candle(250, 94, .85);
    return g;
  };
  scenes.newton4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 250, wy: 22 });
    g += '<rect x="40" y="40" width="98" height="72" rx="2" fill="#F1E7CE" stroke="' + C.wood2 + '" stroke-width="2"/>' +
      '<circle cx="88" cy="74" r="22" fill="none" stroke="' + C.ink2 + '" stroke-width="1.4" opacity=".55"/>' +
      '<circle cx="88" cy="74" r="5" fill="' + C.gold + '"/><circle cx="110" cy="74" r="3.4" fill="' + C.blue2 + '"/>';
    g += '<rect x="168" y="106" width="114" height="10" rx="3" fill="' + C.wood + '"/>';
    g += person(196, 152, 1.4, { robe: '#5A6A72', pants: '#3E4A52', hairStyle: 'wild', hair: '#4A3D2E', mouth: 'smile' });
    g += book(254, 98, 1.6, '#FBF6EA');
    g += candle(156, 90, .85);
    return g;
  };

  /* ============================================================
     확장 22명 · 88컷 (한국 12~22 · 세계 12~22)
     ============================================================ */

  /* ---------- 광개토대왕 ---------- */
  scenes.gwanggaeto1 = function () {
    var g = palace({ night: false });
    g += person(160, 172, 1.55, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'king', mouth: 'firm' });
    g += crowd(54, 176, 5, .82) + crowd(266, 176, 5, .82);
    g += flag(302, 178, .9, C.red);
    return g;
  };
  scenes.gwanggaeto2 = function () {
    var g = base('#DCE6EA');
    g += cloud(60, 30, .9) + sun(276, 30, 12, '#F6D98A');
    g += hills(108, '#A9BBA3', '#95A78D');
    g += '<rect x="40" y="92" width="240" height="46" fill="#B9AE95"/>' +
      '<path d="M40 92 h240 M40 108 h240" stroke="#9C9078" stroke-width="2"/>' +
      '<path d="M64 92 v-12 h16 v12 M104 92 v-12 h16 v12 M144 92 v-12 h16 v12 M184 92 v-12 h16 v12 M224 92 v-12 h16 v12" fill="#B9AE95" stroke="#9C9078" stroke-width="1.6"/>' +
      '<rect x="146" y="108" width="28" height="30" fill="#6B5A44"/>';
    g += ground(138, '#C9BE9C', { grass: true });
    g += crowd(90, 178, 4, .9, { colors: ['#6A6A72', '#5A6A72'] });
    g += person(250, 176, 1.3, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'helmet', mouth: 'firm' });
    g += flag(292, 176, .85, C.red);
    return g;
  };
  scenes.gwanggaeto3 = function () {
    var g = base('#E7DCC7');
    g += mountains(112, '#9AA88F') + hills(126, '#A9BBA3', '#95A78D');
    g += ground(144, '#C9BE9C', { grass: true });
    g += crowd(108, 178, 6, 1, { colors: ['#6A6A72', '#5A6A72', '#8F2D2E'], arms: true });
    g += person(206, 174, 1.35, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'helmet', mouth: 'firm' });
    g += flag(250, 176, 1, C.red) + flag(286, 178, .8, C.gold2);
    return g;
  };
  scenes.gwanggaeto4 = function () {
    var g = base('#D9D5C9');
    g += '<rect x="0" y="140" width="320" height="50" fill="#C9BE9C"/>';
    g += '<path d="M104 40 h112 l-8 122 h-96z" fill="#9E9A8C" stroke="#7E7A6C" stroke-width="2"/>' +
      '<path d="M112 54 h96 M112 70 h96 M112 86 h96 M112 102 h96 M112 118 h82 M112 134 h90 M112 148 h74" stroke="#6E6A5E" stroke-width="2" opacity=".55"/>';
    g += person(238, 176, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'calm' });
    g += tree(38, 158, 1.1, '#8FA98A') + tree(290, 164, .85, '#8FA98A');
    return g;
  };

  /* ---------- 을지문덕 ---------- */
  scenes.eulji1 = function () {
    var g = base('#2F3A4A');
    g += stars(17, 16, 78) + moon(266, 34, 12);
    g += ground(124, '#3E4A46', { grass: true });
    g += '<path d="M70 124 l34 -54 h68 l34 54z" fill="#6A6252" stroke="#4E483C" stroke-width="2"/>' +
      '<path d="M104 70 v54 M138 70 v54" stroke="#4E483C" stroke-width="1.6" opacity=".6"/>';
    g += person(210, 174, 1.35, { robe: '#8A8578', pants: '#4A4740', hair: '#2F2A33', mouth: 'calm' });
    g += lantern(250, 132, .8);
    return g;
  };
  scenes.eulji2 = function () {
    var g = base('#DCE6EA');
    g += cloud(54, 28, .9) + cloud(238, 36, 1.1);
    g += hills(108, '#A9BBA3', '#95A78D');
    g += ground(136, '#C9BE9C', { grass: true });
    g += crowd(120, 178, 5, .95, { colors: ['#6A6A72', '#5A6A72'] });
    g += person(232, 176, 1.3, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'helmet', mouth: 'firm' });
    g += flag(282, 176, .9, C.red);
    return g;
  };
  scenes.eulji3 = function () {
    var g = sea('#E6F1F3', '#7FA6B8');
    g += mountains(92, '#A9BBA3');
    g += '<path d="M20 158 q70 -12 140 0 t140 0" stroke="#CFE3E2" stroke-width="4" fill="none" opacity=".8"/>';
    g += '<rect x="86" y="128" width="20" height="10" rx="2" fill="#9C9078"/><rect x="126" y="132" width="20" height="10" rx="2" fill="#9C9078"/><rect x="166" y="128" width="20" height="10" rx="2" fill="#9C9078"/><rect x="206" y="132" width="20" height="10" rx="2" fill="#9C9078"/>';
    g += crowd(160, 116, 6, .8, { colors: ['#6A6A72', '#8F2D2E', '#5A6A72'] });
    return g;
  };
  scenes.eulji4 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 240, wy: 24, night: true });
    g += '<rect x="56" y="112" width="150" height="10" rx="3" fill="' + C.wood + '"/>';
    g += scroll(118, 98, 1.3) + brush(156, 100, .8);
    g += person(196, 164, 1.4, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', beard: 'chin', mouth: 'smile' });
    g += '<path d="M214 126 v-22" stroke="' + C.wood + '" stroke-width="3" stroke-linecap="round"/>';
    g += candle(72, 92, .8) + stack(268, 110, .6, 3);
    return g;
  };

  /* ---------- 장보고 ---------- */
  scenes.jangbogo1 = function () {
    var g = sea('#EAF5FA', '#5E93A8');
    g += hills(108, '#A9BBA3', '#95A78D');
    g += '<path d="M0 150 q40 -10 80 0 t80 0 t80 0 t80 0" stroke="#DFF1F4" stroke-width="3" fill="none" opacity=".7"/>';
    g += ship(258, 122, .9, C.white);
    g += ground(140, '#D8C9A6', { grass: true });
    g += person(86, 176, 1.2, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#2F2A33', mouth: 'smile' });
    g += birds(196, 44, 1);
    return g;
  };
  scenes.jangbogo2 = function () {
    var g = palace({ night: false });
    g += person(136, 172, 1.5, { robe: '#2B5C88', pants: '#2A3442', hat: 'gat', mouth: 'firm' });
    g += person(212, 170, 1.55, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'king', beard: 'chin', mouth: 'calm' });
    g += scroll(174, 118, 1.2);
    return g;
  };
  scenes.jangbogo3 = function () {
    var g = sea('#E6F1F3', '#5E93A8');
    g += mountains(104, '#8FA98A');
    g += '<path d="M196 140 q30 -40 62 -6 q18 18 34 10 v46 h-96z" fill="#A9BBA3"/>';
    g += '<rect x="212" y="96" width="62" height="34" fill="#B9AE95" stroke="#9C9078" stroke-width="2"/>' +
      '<path d="M218 96 v-8 h8 v8 M232 96 v-8 h8 v8 M246 96 v-8 h8 v8 M260 96 v-8 h8 v8" fill="#B9AE95" stroke="#9C9078" stroke-width="1.4"/>';
    g += flag(286, 96, .8, C.red);
    g += ship(84, 138, 1.1, C.white);
    return g;
  };
  scenes.jangbogo4 = function () {
    var g = sea('#EAF5FA', '#4E8296');
    g += ship(96, 132, .9, '#FFFDF7');
    g += ship(188, 152, 1.05, '#F3E3C3');
    g += ship(268, 128, .75, '#FFFDF7');
    g += birds(60, 40, 1) + birds(230, 54, .8);
    return g;
  };

  /* ---------- 강감찬 ---------- */
  scenes.ganggamchan1 = function () {
    var g = palace({ night: false });
    g += person(132, 172, 1.55, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'king', beard: 'chin', mouth: 'sad' });
    g += person(212, 172, 1.45, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'full', beardColor: '#C9C2B2', mouth: 'calm' });
    g += scroll(172, 120, 1.1);
    return g;
  };
  scenes.ganggamchan2 = function () {
    var g = nightSky(23);
    g += hills(104, '#3E4A46', '#35403C');
    g += '<rect y="128" width="320" height="62" fill="#3B5568"/>' +
      '<path d="M0 132 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0" stroke="#7FA6B8" stroke-width="2" fill="none" opacity=".5"/>';
    g += '<path d="M84 128 q8 -26 40 -26 h72 q32 0 40 26z" fill="#6A6252"/>';
    g += lantern(72, 116, .7) + lantern(250, 118, .7);
    g += crowd(160, 124, 4, .75, { colors: ['#5A6A72', '#4E5A6B'] });
    return g;
  };
  scenes.ganggamchan3 = function () {
    var g = base('#E7DCC7');
    g += mountains(108, '#9AA88F') + hills(124, '#A9BBA3', '#95A78D');
    g += ground(142, '#C9BE9C', { grass: true });
    g += crowd(72, 176, 5, .9, { colors: ['#5A6A72', '#6A6A72'], arms: true });
    g += crowd(246, 176, 5, .9, { colors: ['#8F2D2E', '#5A6A72'], arms: true });
    g += person(160, 178, 1.45, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'full', beardColor: '#C9C2B2', mouth: 'firm' });
    g += flag(300, 178, .9, C.gold2);
    return g;
  };
  scenes.ganggamchan4 = function () {
    var g = base('#EAF0E2');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += ground(132, '#C9BE9C', { grass: true });
    for (var i = 0; i < 12; i++) {
      var fx = 18 + i * 26, fy = 150 + (i % 3) * 10;
      g += '<path d="M' + fx + ' ' + fy + ' v-12" stroke="' + C.green + '" stroke-width="1.6"/>' +
        '<circle cx="' + fx + '" cy="' + (fy - 14) + '" r="4" fill="' + (i % 2 ? C.red2 : C.gold2) + '"/>';
    }
    g += person(160, 174, 1.45, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'full', beardColor: '#C9C2B2', mouth: 'smile' });
    g += crowd(250, 178, 3, .8);
    return g;
  };

  /* ---------- 서희 ---------- */
  scenes.seohee1 = function () {
    var g = base('#2F3A4A');
    g += stars(31, 14, 74) + moon(268, 32, 11);
    g += ground(130, '#3E4A46', { grass: true });
    g += '<path d="M54 130 l40 -62 h76 l40 62z" fill="#6A6252" stroke="#4E483C" stroke-width="2"/>' +
      '<path d="M94 68 v62 M134 68 v62" stroke="#4E483C" stroke-width="1.6" opacity=".55"/>';
    g += flag(186, 112, .8, C.red);
    g += person(250, 176, 1.3, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', mouth: 'calm' });
    return g;
  };
  scenes.seohee2 = function () {
    var g = room('#D8CDB6', '#8A6A44', { wx: 236, wy: 22 });
    g += '<rect x="46" y="104" width="150" height="10" rx="3" fill="' + C.wood + '"/>';
    g += scroll(118, 92, 1.4);
    g += person(96, 164, 1.4, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'helmet', mouth: 'firm' });
    g += person(206, 164, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', mouth: 'calm' });
    g += '<path d="M186 118 h8" stroke="' + C.gold + '" stroke-width="2"/>';
    return g;
  };
  scenes.seohee3 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 44, wy: 24 });
    g += '<rect x="58" y="106" width="196" height="12" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="84" y="76" width="140" height="30" rx="2" fill="#FBF3DF" stroke="' + C.wood2 + '" stroke-width="1.4"/>' +
      '<path d="M96 86 h60 M96 92 h84 M96 98 h48" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/>' +
      '<path d="M196 80 q10 4 14 12" stroke="' + C.red + '" stroke-width="1.4" fill="none"/>';
    g += person(112, 166, 1.35, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', mouth: 'calm' });
    g += person(232, 166, 1.35, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'helmet', mouth: 'firm' });
    return g;
  };
  scenes.seohee4 = function () {
    var g = base('#DCE6EA');
    g += hills(102, '#A9BBA3', '#95A78D');
    g += ground(136, '#C9BE9C', { grass: true });
    g += '<rect x="52" y="92" width="216" height="42" fill="#B9AE95"/>' +
      '<path d="M52 92 h216 M52 108 h216" stroke="#9C9078" stroke-width="2"/>' +
      '<path d="M72 92 v-10 h14 v10 M108 92 v-10 h14 v10 M144 92 v-10 h14 v10 M180 92 v-10 h14 v10 M216 92 v-10 h14 v10" fill="#B9AE95" stroke="#9C9078" stroke-width="1.4"/>';
    g += crowd(120, 168, 4, .8, { colors: ['#6A6A72', '#5A6A72'] });
    g += person(226, 172, 1.3, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', mouth: 'smile' });
    g += '<rect x="262" y="140" width="14" height="10" rx="2" fill="#9C9078"/><rect x="278" y="146" width="14" height="10" rx="2" fill="#9C9078"/>';
    return g;
  };

  /* ---------- 김홍도 ---------- */
  scenes.kimhongdo1 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 240, wy: 24 });
    g += '<rect x="62" y="116" width="142" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="86" y="86" width="74" height="28" rx="2" fill="#FFFDF7" stroke="' + C.wood2 + '" stroke-width="1.2"/>' +
      '<path d="M96 96 q12 -8 24 0 q12 -8 24 0" stroke="' + C.ink2 + '" stroke-width="1.2" fill="none"/>';
    g += person(198, 166, 1.3, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#2F2A33', mouth: 'smile' });
    g += brush(164, 96, .8) + stack(58, 112, .6, 3);
    return g;
  };
  scenes.kimhongdo2 = function () {
    var g = palace({ night: false });
    g += '<rect x="196" y="52" width="84" height="72" rx="4" fill="#FBF3DF" stroke="' + C.gold + '" stroke-width="3"/>' +
      '<circle cx="238" cy="82" r="18" fill="' + C.skin + '"/>' +
      '<path d="M220 112 q18 -20 36 0z" fill="#8F2D2E"/>';
    g += person(110, 170, 1.45, { robe: '#E9E2D2', pants: '#5A5244', hat: 'gat', beard: 'chin', mouth: 'calm' });
    g += brush(146, 106, .9) + '<rect x="60" y="120" width="44" height="8" rx="2" fill="' + C.wood + '"/>';
    return g;
  };
  scenes.kimhongdo3 = function () {
    var g = base('#E7DCC7');
    g += hills(102, '#A9BBA3', '#95A78D');
    g += ground(130, '#D8C9A6', { grass: true });
    g += '<path d="M0 130 q160 -18 320 0" stroke="#C9B48C" stroke-width="3" fill="none" opacity=".6"/>';
    g += crowd(96, 172, 7, 1, { colors: ['#F1E7CE', '#7FA6C6', '#D97A63'], arms: true });
    g += person(242, 172, 1.3, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'smile' });
    g += brush(276, 104, .9) + '<rect x="256" y="118" width="40" height="7" rx="2" fill="' + C.wood + '"/>';
    return g;
  };
  scenes.kimhongdo4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 44, wy: 24 });
    g += '<rect x="60" y="42" width="200" height="94" rx="4" fill="#FBF3DF" stroke="' + C.wood2 + '" stroke-width="2"/>';
    g += '<rect x="74" y="56" width="52" height="30" fill="#F1E7CE" stroke="#C9B48C"/>' +
      '<rect x="136" y="56" width="52" height="30" fill="#F1E7CE" stroke="#C9B48C"/>' +
      '<rect x="198" y="56" width="46" height="30" fill="#F1E7CE" stroke="#C9B48C"/>' +
      '<rect x="74" y="94" width="52" height="28" fill="#F1E7CE" stroke="#C9B48C"/>' +
      '<rect x="136" y="94" width="52" height="28" fill="#F1E7CE" stroke="#C9B48C"/>' +
      '<rect x="198" y="94" width="46" height="28" fill="#F1E7CE" stroke="#C9B48C"/>';
    g += person(268, 172, 1.3, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'smile' });
    g += brush(240, 118, .8);
    return g;
  };

  /* ---------- 김정호 ---------- */
  scenes.kimjeongho1 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 238, wy: 24 });
    g += '<rect x="48" y="108" width="176" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="64" y="76" width="56" height="32" rx="1" fill="#FBF3DF" stroke="' + C.wood2 + '"/>' +
      '<rect x="132" y="76" width="56" height="32" rx="1" fill="#FBF3DF" stroke="' + C.wood2 + '"/>' +
      '<path d="M70 86 h44 M70 92 h36 M70 98 h44 M138 86 h44 M138 92 h30 M138 98 h44" stroke="' + C.ink2 + '" stroke-width="1" opacity=".45"/>';
    g += person(236, 164, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'calm' });
    g += candle(46, 92, .7);
    return g;
  };
  scenes.kimjeongho2 = function () {
    var g = room('#DED3BD', '#8A6A44', { wx: 244, wy: 22 });
    g += '<rect x="60" y="112" width="176" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="82" y="62" width="126" height="50" rx="3" fill="#B08A58" stroke="#8E6A3E" stroke-width="2"/>' +
      '<path d="M94 74 h102 M94 84 h102 M94 94 h86 M94 104 h96" stroke="#7A5A34" stroke-width="1.4" opacity=".7"/>';
    g += person(238, 164, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'calm' });
    g += '<path d="M254 132 l-14 -18" stroke="' + C.ink2 + '" stroke-width="3" stroke-linecap="round"/>';
    return g;
  };
  scenes.kimjeongho3 = function () {
    var g = base('#E7DCC7');
    g += mountains(106, '#9AA88F') + hills(124, '#A9BBA3', '#95A78D');
    g += ground(146, '#C9BE9C', { grass: true });
    g += '<path d="M0 176 q60 -28 120 -8 q70 22 200 -12" stroke="#C9B48C" stroke-width="10" fill="none" opacity=".7"/>';
    g += '<path d="M60 150 h40 M106 148 h40 M152 144 h40 M198 142 h40" stroke="' + C.ink2 + '" stroke-width="2" stroke-dasharray="4 5" opacity=".5"/>';
    g += person(186, 170, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'calm' });
    g += tree(34, 160, 1, '#8FA98A') + tree(292, 156, .9, '#8FA98A');
    return g;
  };
  scenes.kimjeongho4 = function () {
    var g = base('#E7DCC7');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += ground(134, '#C9BE9C', { grass: true });
    g += '<rect x="40" y="84" width="62" height="44" fill="#D8C9A6" stroke="#C9B48C" stroke-width="1.6"/>' +
      '<path d="M46 104 l16 -22 l14 14 l10 -8 l10 16z" fill="#A9BBA3" opacity=".7"/>';
    g += person(176, 170, 1.35, { robe: '#5A6A72', pants: '#3E4A52', hat: 'gat', mouth: 'smile' });
    g += person(232, 172, 1.2, { robe: '#8FB08C', pants: '#4E5B4A', hair: '#2F2A33', mouth: 'smile' });
    g += scroll(200, 134, .9) + tree(290, 160, .9, '#8FA98A');
    return g;
  };

  /* ---------- 김정희 ---------- */
  scenes.chusa1 = function () {
    var g = base('#DCE6EA');
    g += '<rect y="0" width="320" height="120" fill="#E8E0CE"/>' +
      '<path d="M0 20 h320 M0 46 h320 M0 72 h320 M0 98 h320" stroke="#D4C8AE" stroke-width="2" opacity=".6"/>';
    g += ground(126, '#C9BE9C');
    g += '<rect x="48" y="66" width="70" height="60" fill="#C9B48C" stroke="#A99270" stroke-width="2"/><path d="M83 66 v60" stroke="#A99270" stroke-width="1.6"/>';
    g += person(170, 172, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'chin', mouth: 'calm' });
    g += person(238, 174, 1.2, { robe: '#8A6A44', pants: '#4E3A2A', hat: 'cap', mouth: 'smile' });
    g += scroll(214, 128, .9);
    return g;
  };
  scenes.chusa2 = function () {
    var g = base('#E8E2D2');
    g += hills(108, '#A9BBA3', '#95A78D');
    g += ground(138, '#C9BE9C', { grass: true });
    g += '<path d="M118 138 h84 l-8 -46 h-68z" fill="#A8A498" stroke="#8A867A" stroke-width="2"/>' +
      '<path d="M126 102 h68 M130 110 h60 M134 118 h56" stroke="#7A766A" stroke-width="1.6" opacity=".6"/>';
    g += person(228, 168, 1.35, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'chin', mouth: 'calm' });
    g += tree(44, 160, 1.1, '#8FA98A');
    return g;
  };
  scenes.chusa3 = function () {
    var g = sea('#DCE9EE', '#5E93A8');
    g += '<path d="M190 132 q30 -34 60 -4 q18 16 46 8 v52 h-112z" fill="#A9BBA3"/>';
    g += '<rect x="210" y="96" width="54" height="34" fill="#D8C9A6" stroke="#C9B48C" stroke-width="2"/>' +
      '<path d="M210 104 l54 22 M264 104 l-54 22" stroke="#C9B48C" stroke-width="2"/>';
    g += '<path d="M236 96 v-18" stroke="' + C.wood + '" stroke-width="3"/>';
    g += person(140, 174, 1.35, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'chin', mouth: 'sad' });
    g += '<path d="M120 150 v-24" stroke="' + C.wood + '" stroke-width="3" stroke-linecap="round"/>';
    g += birds(70, 42, 1);
    return g;
  };
  scenes.chusa4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 244, wy: 22, night: true });
    g += '<rect x="54" y="110" width="164" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="76" y="50" width="118" height="56" rx="2" fill="#FBF6EA" stroke="' + C.wood2 + '" stroke-width="1.6"/>';
    g += '<path d="M96 94 q10 -30 26 -40 q6 22 20 30 q-12 10 -30 8 M120 96 q14 -18 30 -20" stroke="' + C.ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    g += '<circle cx="128" cy="64" r="3" fill="' + C.red2 + '"/><circle cx="142" cy="58" r="3" fill="' + C.red2 + '"/><circle cx="150" cy="72" r="3" fill="' + C.red2 + '"/>';
    g += person(234, 166, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', beard: 'chin', mouth: 'calm' });
    g += brush(196, 108, .8) + candle(48, 88, .75);
    return g;
  };

  /* ---------- 방정환 ---------- */
  scenes.bangjeonghwan1 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 240, wy: 24 });
    g += person(176, 168, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'smile' });
    g += crowd(84, 178, 5, .78, { colors: ['#D97A63', '#7FA6C6', '#8FB08C'] });
    g += book(236, 104, 1.2) + stack(276, 112, .5, 3);
    g += '<path d="M150 120 q10 -14 24 -12" stroke="' + C.gold + '" stroke-width="1.8" fill="none" stroke-dasharray="3 4"/>';
    return g;
  };
  scenes.bangjeonghwan2 = function () {
    var g = base('#EAF0E2');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += ground(132, '#C9BE9C', { grass: true });
    g += '<rect x="48" y="66" width="86" height="64" fill="#D8C9A6" stroke="#C9B48C" stroke-width="2"/><path d="M91 66 v64" stroke="#C9B48C" stroke-width="1.6"/>';
    g += person(176, 172, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'smile' });
    g += person(228, 176, .95, { robe: '#D97A63', hair: '#2F2A33', mouth: 'smile' });
    g += '<path d="M196 128 q-14 -12 -2 -22" stroke="' + C.ink2 + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    return g;
  };
  scenes.bangjeonghwan3 = function () {
    var g = base('#EAF0E2');
    g += sun(272, 34, 14, '#F6D98A') + cloud(60, 30, .9);
    g += hills(108, '#A9BBA3', '#95A78D');
    g += ground(136, '#C9BE9C', { grass: true });
    g += '<rect x="86" y="66" width="148" height="30" rx="4" fill="#FBF3DF" stroke="' + C.red + '" stroke-width="2"/>' +
      '<path d="M100 82 h120" stroke="' + C.red + '" stroke-width="2" opacity=".6"/>';
    g += '<path d="M86 66 v-18 M234 66 v-18" stroke="' + C.wood + '" stroke-width="3"/>';
    g += crowd(160, 178, 9, .9, { colors: ['#D97A63', '#7FA6C6', '#8FB08C', '#E8C67A'], arms: true });
    return g;
  };
  scenes.bangjeonghwan4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 240, wy: 24, night: true });
    g += '<rect x="52" y="110" width="168" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<path d="M70 96 h44 l-3 -10 h-38z" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M120 96 h46 l-3 -10 h-40z" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M172 96 h36 l-2 -10 h-32z" fill="#FBF6EA" stroke="' + C.wood2 + '"/>';
    g += person(128, 168, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'calm' });
    g += lamp(232, 100, .9) + stack(282, 116, .5, 4);
    return g;
  };

  /* ---------- 주시경 ---------- */
  scenes.jushikyeong1 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 44, wy: 24 });
    g += '<rect x="92" y="46" width="146" height="86" rx="3" fill="#3E4A46" stroke="' + C.wood + '" stroke-width="5"/>';
    g += '<path d="M110 70 h18 v10 h-18z M138 70 h10 v18 h-10z M160 70 h18 v6 h-18z M190 70 h12 v14 h-12z M110 98 h12 v14 h-12z M134 98 h16 v8 h-16z M162 98 h10 v16 h-10z M182 98 h20 v8 h-20z" fill="#F4EBD6" opacity=".9"/>';
    g += person(256, 168, 1.35, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'calm' });
    g += '<path d="M228 128 l-8 -18" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>';
    return g;
  };
  scenes.jushikyeong2 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 246, wy: 22 });
    g += '<rect x="46" y="40" width="118" height="54" rx="2" fill="#3E4A46" stroke="' + C.wood + '" stroke-width="4"/>';
    g += '<path d="M58 58 h16 v8 h-16z M82 58 h10 v16 h-10z M100 58 h18 v8 h-18z M126 58 h12 v14 h-12z M58 78 h12 v8 h-12z M78 78 h14 v10 h-14z M100 78 h10 v12 h-10z" fill="#F4EBD6" opacity=".85"/>';
    g += crowd(150, 176, 7, .92, { colors: ['#F1E7CE', '#7FA6C6', '#D97A63'] });
    g += person(258, 170, 1.3, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'smile' });
    return g;
  };
  scenes.jushikyeong3 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 244, wy: 22, night: true });
    g += '<rect x="50" y="112" width="176" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="70" y="82" width="70" height="26" rx="1" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M78 90 h54 M78 96 h44 M78 102 h50" stroke="' + C.ink2 + '" stroke-width="1.1" opacity=".5"/>';
    g += person(206, 166, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'calm' });
    g += lamp(156, 104, .85) + stack(266, 116, .55, 4) + book(60, 110, .9);
    return g;
  };
  scenes.jushikyeong4 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 240, wy: 24 });
    g += person(126, 164, 1.4, { robe: '#4E5A6B', pants: '#3A4152', hat: 'gat', glasses: true, mouth: 'smile' });
    g += person(206, 170, .95, { robe: '#7FA6C6', hair: '#2F2A33', mouth: 'smile' });
    g += book(170, 130, 1.1);
    g += '<path d="M150 124 q10 -12 24 -8" stroke="' + C.gold + '" stroke-width="1.8" fill="none" stroke-dasharray="3 4"/>';
    g += stack(282, 118, .5, 4) + candle(54, 96, .7);
    return g;
  };

  /* ---------- 우장춘 ---------- */
  scenes.woojangchun1 = function () {
    var g = base('#EAF0E2');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += ground(136, '#C9BE9C', { grass: true });
    for (var i = 0; i < 8; i++) {
      var fx = 30 + i * 34;
      g += '<path d="M' + fx + ' 156 v-26" stroke="' + C.green + '" stroke-width="2"/>' +
        '<circle cx="' + fx + '" cy="124" r="6" fill="' + (i % 2 ? C.gold2 : C.red2) + '"/>' +
        '<circle cx="' + fx + '" cy="124" r="2" fill="#8A5544"/>';
    }
    g += person(236, 172, 1.4, { robe: '#E9E2D2', pants: '#5A5244', mouth: 'smile' });
    g += brush(204, 126, .85);
    return g;
  };
  scenes.woojangchun2 = function () {
    var g = base('#EAF0E2');
    g += hills(102, '#A9BBA3', '#95A78D');
    g += ground(132, '#C9BE9C', { grass: true });
    g += '<circle cx="72" cy="146" r="20" fill="#CFE3CD" stroke="#8FB08C" stroke-width="2"/><circle cx="96" cy="152" r="14" fill="#D8E7D2" stroke="#8FB08C" stroke-width="1.6"/>';
    g += '<circle cx="240" cy="144" r="24" fill="#D8E7D2" stroke="#8FB08C" stroke-width="2"/><path d="M224 136 q16 -10 32 0" stroke="#8FB08C" stroke-width="1.6" fill="none"/>';
    g += person(160, 172, 1.4, { robe: '#E9E2D2', pants: '#5A5244', mouth: 'calm' });
    g += '<path d="M160 132 q-26 -14 -54 -6 M160 132 q28 -12 54 -8" stroke="' + C.gold + '" stroke-width="1.8" fill="none" stroke-dasharray="4 3"/>';
    return g;
  };
  scenes.woojangchun3 = function () {
    var g = sea('#E6F1F3', '#5E93A8');
    g += '<rect y="0" width="320" height="96" fill="#DCE6EA"/>';
    g += ground(132, '#B8AE96');
    g += ship(240, 126, 1, '#FFFDF7');
    g += person(112, 174, 1.35, { robe: '#4E5A6B', pants: '#3A4152', hat: 'tophat', mouth: 'smile' });
    g += '<rect x="146" y="140" width="26" height="20" rx="2" fill="#8A6A44" stroke="#6E5232"/>';
    g += birds(76, 40, 1);
    return g;
  };
  scenes.woojangchun4 = function () {
    var g = base('#EAF0E2');
    g += hills(102, '#A9BBA3', '#95A78D');
    g += ground(132, '#C9BE9C', { grass: true });
    g += '<circle cx="90" cy="150" r="26" fill="#4E7B5D" stroke="#3A5B46" stroke-width="2"/>' +
      '<path d="M68 146 q22 -14 44 0" stroke="#2F4A38" stroke-width="2" fill="none"/>';
    g += '<circle cx="160" cy="156" r="14" fill="#8FB08C" stroke="#4E7B5D" stroke-width="1.6"/>';
    g += person(238, 174, 1.35, { robe: '#E9E2D2', pants: '#5A5244', mouth: 'smile' });
    return g;
  };

  /* ---------- 갈릴레오 ---------- */
  scenes.galileo1 = function () {
    var g = base('#DCE6EA');
    g += cloud(56, 28, .9) + sun(272, 30, 12, '#F6D98A');
    g += hills(118, '#A9BBA3', '#95A78D');
    g += ground(146, '#C9BE9C');
    g += '<path d="M196 40 h14 v124 h-14z" fill="#D9CDB2" stroke="#B8A98A" stroke-width="2"/>' +
      '<rect x="188" y="34" width="30" height="10" fill="#C9B48C"/>';
    g += '<circle cx="196" cy="70" r="6" fill="#8A6A44"/><circle cx="224" cy="94" r="5" fill="#8A6A44"/>';
    g += '<path d="M196 64 q10 4 24 26" stroke="' + C.ink2 + '" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>';
    g += person(112, 174, 1.35, { robe: '#3E4A52', pants: '#2E3440', hairStyle: 'wild', hair: '#6A5A48', beard: 'full', mouth: 'smile' });
    return g;
  };
  scenes.galileo2 = function () {
    var g = room('#D8CDB6', '#8A6A44', { wx: 244, wy: 22 });
    g += '<path d="M160 0 v40" stroke="#8F7A5E" stroke-width="2.4"/>' +
      '<path d="M150 40 h20 l4 8 v14 l-4 8 h-20 l-4 -8 v-14z" fill="#FFE7A8" stroke="' + C.gold + '" stroke-width="1.8"/>';
    g += '<circle cx="160" cy="56" r="34" fill="#FFD98A" opacity=".16"/>';
    g += '<path d="M160 56 L196 82" stroke="#D9C79A" stroke-width="2" stroke-dasharray="4 5" opacity=".7"/>';
    g += person(106, 170, 1.4, { robe: '#3E4A52', pants: '#2E3440', hairStyle: 'wild', hair: '#6A5A48', beard: 'full', mouth: 'calm' });
    g += '<rect x="44" y="112" width="120" height="8" rx="3" fill="' + C.wood + '"/>' + stack(58, 108, .5, 3);
    return g;
  };
  scenes.galileo3 = function () {
    var g = nightSky(41);
    g += hills(132, '#2F3E38', '#26322E');
    g += ground(152, '#3E4A46');
    g += '<circle cx="238" cy="52" r="13" fill="#F6E7B8"/>' +
      '<circle cx="220" cy="46" r="2.6" fill="#FFF6D8"/><circle cx="258" cy="44" r="2.2" fill="#FFF6D8"/><circle cx="252" cy="66" r="2.8" fill="#FFF6D8"/><circle cx="222" cy="66" r="2.2" fill="#FFF6D8"/>';
    g += '<path d="M86 168 l46 -52" stroke="' + C.wood + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M120 128 l22 -8" stroke="' + C.gold + '" stroke-width="9" stroke-linecap="round"/>';
    g += person(74, 176, 1.3, { robe: '#3E4A52', pants: '#2E3440', hairStyle: 'wild', hair: '#6A5A48', beard: 'full', mouth: 'smile' });
    return g;
  };
  scenes.galileo4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 236, wy: 24, night: true });
    g += '<rect x="52" y="112" width="170" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<path d="M66 100 l42 -26" stroke="' + C.wood + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M100 80 l20 -8" stroke="' + C.gold + '" stroke-width="8" stroke-linecap="round"/>';
    g += person(222, 166, 1.4, { robe: '#3E4A52', pants: '#2E3440', hairStyle: 'wild', hair: '#6A5A48', beard: 'full', mouth: 'calm' });
    g += book(94, 108, 1) + candle(266, 96, .8);
    return g;
  };

  /* ---------- 레오나르도 다빈치 ---------- */
  scenes.davinci1 = function () {
    var g = base('#E7DCC7');
    g += hills(104, '#A9BBA3', '#95A78D') + tree(44, 150, 1.2, '#8FA98A') + tree(276, 156, 1, '#8FA98A');
    g += ground(136, '#C9BE9C', { grass: true });
    g += '<path d="M96 136 l26 -30 h44 l26 30z" fill="#C9B48C" stroke="#A99270" stroke-width="2"/><rect x="118" y="136" width="52" height="26" fill="#D8C9A6"/>';
    g += person(222, 174, 1.3, { robe: '#8A6A44', pants: '#5A4A34', hair: '#6A4A2A', mouth: 'smile' });
    g += '<rect x="240" y="126" width="24" height="18" rx="1" fill="#FBF6EA" stroke="#C9B48C"/>';
    g += birds(180, 40, 1);
    return g;
  };
  scenes.davinci2 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 244, wy: 22 });
    g += '<path d="M84 128 l26 -40 h72 l26 40z" fill="#B08A58" stroke="#8E6A3E" stroke-width="2"/>';
    g += '<rect x="102" y="62" width="100" height="66" rx="2" fill="#FBF3DF" stroke="' + C.gold + '" stroke-width="2"/>';
    g += '<path d="M126 108 q14 -34 28 -40 q6 22 22 40" stroke="#C9B48C" stroke-width="2" fill="none"/>' +
      '<circle cx="160" cy="80" r="10" fill="' + C.skin + '"/>' +
      '<path d="M138 74 q22 -26 46 -6 q-16 4 -24 2" fill="#FFF6D8" opacity=".9"/>';
    g += person(228, 168, 1.3, { robe: '#8A6A44', pants: '#5A4A34', hair: '#6A4A2A', mouth: 'smile' });
    g += brush(200, 116, .9) + stack(60, 112, .6, 3);
    return g;
  };
  scenes.davinci3 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 44, wy: 22, night: true });
    g += '<rect x="76" y="38" width="150" height="92" rx="2" fill="#F1E7CE" stroke="' + C.wood2 + '" stroke-width="2"/>';
    g += '<circle cx="150" cy="58" r="10" fill="none" stroke="' + C.ink2 + '" stroke-width="1.6"/>' +
      '<path d="M150 68 v34 M150 78 l-24 14 M150 78 l24 14 M150 102 l-18 18 M150 102 l18 18" stroke="' + C.ink2 + '" stroke-width="1.6" fill="none" opacity=".65"/>' +
      '<path d="M136 54 a16 16 0 0 1 28 0" stroke="' + C.red + '" stroke-width="1.2" fill="none" opacity=".6"/>';
    g += person(256, 170, 1.35, { robe: '#8A6A44', pants: '#5A4A34', hair: '#6A4A2A', mouth: 'calm' });
    g += candle(246, 104, .8) + brush(54, 112, .8);
    return g;
  };
  scenes.davinci4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 240, wy: 24 });
    g += '<rect x="52" y="42" width="126" height="92" rx="3" fill="#FBF3DF" stroke="' + C.gold + '" stroke-width="3"/>';
    g += '<circle cx="112" cy="76" r="19" fill="' + C.skin + '"/>' +
      '<path d="M92 80 q20 -30 40 0 q-8 -3 -20 -3 q-12 0 -20 3z" fill="#6A4A2A"/>' +
      '<path d="M86 118 q26 -26 52 0z" fill="#4E5A6B"/>' +
      '<path d="M104 92 q8 6 16 0" stroke="#8A5544" stroke-width="1.4" fill="none"/>';
    g += person(226, 168, 1.4, { robe: '#8A6A44', pants: '#5A4A34', hair: '#6A4A2A', beard: 'full', beardColor: '#D8D2C2', mouth: 'calm' });
    g += brush(196, 108, .85) + candle(48, 92, .7);
    return g;
  };

  /* ---------- 모차르트 ---------- */
  scenes.mozart1 = function () {
    var g = palace({ night: false });
    g += piano(160, 146, 1.1);
    g += person(196, 168, 1.1, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#E9E4D8', hat: 'tophat', mouth: 'smile' });
    g += crowd(70, 176, 5, .8, { colors: ['#8F2D2E', '#4E5A6B', '#8A6A44'] });
    g += '<path d="M232 84 q6 -10 12 0 q6 -10 12 0" stroke="' + C.gold + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.mozart2 = function () {
    var g = base('#DCE6EA');
    g += hills(112, '#A9BBA3', '#95A78D');
    g += ground(142, '#C9BE9C', { grass: true });
    g += '<rect x="78" y="104" width="150" height="52" rx="6" fill="#8F2D2E" stroke="#6E2020" stroke-width="2"/>' +
      '<rect x="96" y="82" width="114" height="26" rx="4" fill="#B4452F" stroke="#6E2020" stroke-width="1.6"/>' +
      '<circle cx="112" cy="160" r="13" fill="#5A4A34" stroke="#3B2C22" stroke-width="2"/><circle cx="196" cy="160" r="13" fill="#5A4A34" stroke="#3B2C22" stroke-width="2"/>';
    g += person(160, 140, .95, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#E9E4D8', mouth: 'smile' });
    g += '<path d="M238 92 q8 -12 16 0 q8 -12 16 0" stroke="' + C.gold + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.mozart3 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 244, wy: 22, night: true });
    g += '<rect x="64" y="112" width="160" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="84" y="80" width="66" height="30" rx="1" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M92 88 h50 M92 94 h44 M92 100 h50" stroke="' + C.ink2 + '" stroke-width="1" opacity=".5"/>' +
      '<path d="M112 88 q4 -6 8 0 M130 94 q4 -6 8 0" stroke="' + C.ink + '" stroke-width="1.2" fill="none"/>';
    g += person(204, 166, 1.35, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#E9E4D8', mouth: 'calm' });
    g += candle(166, 92, .85) + '<path d="M186 118 l10 -16" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>';
    return g;
  };
  scenes.mozart4 = function () {
    var g = palace({ night: true });
    g += '<path d="M0 0 h320 v40 q-160 24 -320 0z" fill="#6E2020" opacity=".9"/>';
    g += '<rect y="150" width="320" height="40" fill="#3B2C22"/>';
    g += piano(160, 152, 1.05);
    g += person(198, 174, 1.15, { robe: '#22252D', pants: '#3E4A52', hair: '#E9E4D8', mouth: 'smile' });
    g += crowd(76, 178, 6, .78, { colors: ['#E8C67A', '#8F2D2E', '#4E5A6B'] });
    g += '<path d="M238 84 q8 -12 16 0 q8 -12 16 0" stroke="' + C.gold + '" stroke-width="2" fill="none"/>';
    return g;
  };

  /* ---------- 반 고흐 ---------- */
  scenes.gogh1 = function () {
    var g = base('#3A3A38');
    g += '<rect y="0" width="320" height="96" fill="#2E2E2C"/>';
    g += '<rect y="110" width="320" height="80" fill="#4A4438"/>';
    g += '<path d="M40 96 l40 -44 h60 l40 44z" fill="#1F1F1D" opacity=".6"/>';
    g += crowd(160, 176, 7, .95, { colors: ['#5A5244', '#4A4438', '#6A5A48'] });
    g += lantern(74, 92, .8) + lantern(246, 94, .8);
    g += person(268, 172, 1.2, { robe: '#5A5244', pants: '#3E3A30', hair: '#6A4A2A', beard: 'chin', mouth: 'sad' });
    return g;
  };
  scenes.gogh2 = function () {
    var g = base('#EAF0E2');
    g += '<rect x="0" y="0" width="320" height="92" fill="#8FBFD8"/>';
    g += ground(112, '#C9BE9C', { grass: true });
    g += '<rect x="64" y="56" width="94" height="58" fill="#E8C84C" stroke="#C9A83A" stroke-width="2"/>' +
      '<path d="M64 56 l47 -26 l47 26z" fill="#D9A227" stroke="#C9A83A" stroke-width="2"/>' +
      '<rect x="94" y="84" width="18" height="30" fill="#7FA6C6"/><rect x="124" y="84" width="18" height="18" fill="#9FC7D9"/>';
    for (var i = 0; i < 7; i++) {
      var fx = 190 + (i % 4) * 24, fy = 148 - (i % 3) * 14;
      g += '<path d="M' + fx + ' 156 v-' + (18 + (i % 3) * 6) + '" stroke="' + C.green + '" stroke-width="2"/>' +
        '<circle cx="' + fx + '" cy="' + fy + '" r="6" fill="#E8C84C"/><circle cx="' + fx + '" cy="' + fy + '" r="2" fill="#8A6A2A"/>';
    }
    g += person(272, 174, 1.25, { robe: '#2B5C88', pants: '#3A3F4A', hair: '#C9A24A', beard: 'chin', beardColor: '#C9A24A', mouth: 'calm' });
    return g;
  };
  scenes.gogh3 = function () {
    var g = nightSky(53);
    g += hills(118, '#26322E', '#1F2A26');
    g += '<rect y="138" width="320" height="52" fill="#2A3A4A"/>' +
      '<path d="M0 146 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0" stroke="#E8C84C" stroke-width="2" fill="none" opacity=".4"/>';
    g += '<circle cx="86" cy="54" r="3" fill="#FFF6D8"/><circle cx="150" cy="38" r="2.4" fill="#FFF6D8"/><circle cx="220" cy="70" r="3" fill="#FFF6D8"/>';
    g += '<path d="M0 120 q40 -14 80 0 q40 14 80 0" stroke="#4A5A66" stroke-width="2" fill="none" opacity=".6"/>';
    g += person(250, 172, 1.25, { robe: '#2B5C88', pants: '#3A3F4A', hair: '#C9A24A', beard: 'chin', beardColor: '#C9A24A', mouth: 'calm' });
    g += '<path d="M64 160 v-28" stroke="' + C.wood + '" stroke-width="3"/>';
    return g;
  };
  scenes.gogh4 = function () {
    var g = base('#E8C84C');
    g += hills(112, '#C9A83A', '#B8962E');
    g += ground(140, '#D9B84C', { grass: true, grassColor: '#A8862A' });
    for (var i = 0; i < 18; i++) {
      var wx = 8 + i * 18, wy = 150 + (i % 4) * 9;
      g += '<path d="M' + wx + ' ' + wy + ' q2 -14 0 -20" stroke="#A8862A" stroke-width="2" fill="none" opacity=".7"/>';
    }
    g += '<path d="M60 52 q8 -8 16 0 M92 40 q8 -8 16 0 M200 54 q8 -8 16 0 M236 38 q8 -8 16 0" stroke="#3A3A38" stroke-width="2" fill="none"/>';
    g += person(166, 172, 1.25, { robe: '#2B5C88', pants: '#3A3F4A', hair: '#C9A24A', beard: 'chin', beardColor: '#C9A24A', mouth: 'sad' });
    g += '<rect x="196" y="120" width="44" height="34" rx="1" fill="#FBF6EA" stroke="' + C.wood2 + '"/>';
    return g;
  };

  /* ---------- 노벨 ---------- */
  scenes.nobel1 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 244, wy: 22 });
    g += '<rect x="46" y="108" width="180" height="10" rx="3" fill="' + C.wood + '"/>';
    g += flask(84, 94, 1, '#7FD1B8') + flask(118, 98, .8, '#E8A45C') + vial(148, 92, 1, '#9FC7D9');
    g += machineLift(230, 128, .9);
    g += person(70, 166, 1.3, { robe: '#8A6A44', pants: '#5A4A34', hair: '#3A3A38', beard: 'chin', mouth: 'calm' });
    g += person(180, 172, 1, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#6A4A2A', mouth: 'smile' });
    return g;
  };
  scenes.nobel2 = function () {
    var g = sea('#DCE9EE', '#5E93A8');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += '<path d="M86 138 q34 -18 76 0 q-6 20 -38 20 q-32 0 -38 -20z" fill="#B08A58" stroke="#8E6A3E" stroke-width="2"/>';
    g += person(120, 132, .95, { robe: '#8A6A44', pants: '#5A4A34', hair: '#3A3A38', mouth: 'calm' });
    g += '<circle cx="176" cy="140" r="8" fill="#E8A45C" opacity=".8"/>' +
      '<path d="M176 132 q8 -16 20 -20" stroke="#8A5544" stroke-width="1.6" fill="none"/>';
    g += cloud(60, 34, .8) + birds(220, 42, .9);
    return g;
  };
  scenes.nobel3 = function () {
    var g = base('#4A4438');
    g += '<path d="M0 0 h320 v110 q-160 22 -320 0z" fill="#3A362E"/>';
    g += ground(120, '#5A5244');
    g += '<path d="M52 120 l34 -70 h60 l30 70z" fill="#6A6252" opacity=".7"/>';
    g += '<rect x="132" y="112" width="46" height="26" rx="2" fill="#B08A58" stroke="#8E6A3E" stroke-width="2"/>' +
      '<path d="M154 112 v-14" stroke="#D9C79A" stroke-width="2"/>' +
      '<circle cx="154" cy="94" r="4" fill="#E8A45C"/>';
    g += person(232, 172, 1.35, { robe: '#8A6A44', pants: '#5A4A34', hair: '#3A3A38', beard: 'chin', mouth: 'firm' });
    g += lantern(66, 104, .75);
    return g;
  };
  scenes.nobel4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 240, wy: 24, night: true });
    g += '<rect x="54" y="112" width="168" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="78" y="76" width="82" height="34" rx="1" fill="#FBF6EA" stroke="' + C.wood2 + '"/>' +
      '<path d="M86 86 h66 M86 92 h56 M86 98 h62 M86 104 h40" stroke="' + C.ink2 + '" stroke-width="1" opacity=".5"/>';
    g += person(212, 166, 1.4, { robe: '#8A6A44', pants: '#5A4A34', hair: '#3A3A38', beard: 'chin', mouth: 'calm' });
    g += candle(48, 90, .85) + '<path d="M190 118 l8 -14" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>';
    return g;
  };

  /* ---------- 알렉산더 그레이엄 벨 ---------- */
  scenes.bell1 = function () {
    var g = room('#E7DECB', C.wood3, { wx: 242, wy: 24 });
    g += piano(118, 148, 1.05);
    g += person(96, 170, 1.2, { robe: '#3E4A52', pants: '#2E3440', hair: '#2F2A33', mouth: 'smile' });
    g += person(224, 170, 1.25, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#6A4A2A', mouth: 'calm' });
    g += '<path d="M150 130 q30 -20 54 -6" stroke="' + C.gold + '" stroke-width="1.8" fill="none" stroke-dasharray="3 4"/>';
    g += '<path d="M118 84 q8 -12 16 0" stroke="' + C.gold + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.bell2 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 246, wy: 22 });
    g += '<rect x="44" y="40" width="112" height="54" rx="2" fill="#3E4A46" stroke="' + C.wood + '" stroke-width="4"/>';
    g += '<path d="M58 58 h14 v8 h-14z M78 58 h8 v16 h-8z M94 58 h16 v8 h-16z M118 58 h10 v12 h-10z" fill="#F4EBD6" opacity=".85"/>';
    g += person(196, 168, 1.4, { robe: '#3E4A52', pants: '#2E3440', hair: '#2F2A33', beard: 'full', mouth: 'smile' });
    g += crowd(86, 178, 4, .82, { colors: ['#7FA6C6', '#D97A63', '#8FB08C'] });
    return g;
  };
  scenes.bell3 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 44, wy: 22 });
    g += '<rect x="154" y="0" width="12" height="190" fill="#C9B48C"/>' +
      '<path d="M160 0 v190" stroke="#A99270" stroke-width="2"/>';
    g += '<path d="M160 112 h-58" stroke="' + C.ink2 + '" stroke-width="2"/>' +
      '<path d="M160 112 h58" stroke="' + C.ink2 + '" stroke-width="2"/>';
    g += person(92, 168, 1.3, { robe: '#3E4A52', pants: '#2E3440', hair: '#2F2A33', beard: 'full', mouth: 'smile' });
    g += person(240, 168, 1.3, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#6A4A2A', mouth: 'smile' });
    g += '<path d="M124 118 q10 -14 22 -10" stroke="' + C.gold + '" stroke-width="1.8" fill="none" stroke-dasharray="3 4"/>';
    return g;
  };
  scenes.bell4 = function () {
    var g = palace({ night: false });
    g += '<rect x="84" y="102" width="152" height="12" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="122" y="74" width="34" height="28" rx="4" fill="#3E4A46"/>' +
      '<path d="M156 84 q10 -10 0 -18" stroke="' + C.ink2 + '" stroke-width="2.4" fill="none"/>' +
      '<circle cx="132" cy="88" r="5" fill="#D9C79A"/>';
    g += person(196, 166, 1.3, { robe: '#3E4A52', pants: '#2E3440', hair: '#2F2A33', beard: 'full', mouth: 'smile' });
    g += crowd(76, 178, 6, .8, { colors: ['#8F2D2E', '#4E5A6B', '#8A6A44'] });
    return g;
  };

  /* ---------- 장 앙리 파브르 ---------- */
  scenes.fabre1 = function () {
    var g = base('#EAF0E2');
    g += hills(104, '#A9BBA3', '#95A78D') + tree(276, 156, 1.1, '#8FA98A');
    g += ground(134, '#C9BE9C', { grass: true });
    g += person(160, 174, 1.25, { robe: '#8FB08C', pants: '#4E5B4A', hair: '#6A4A2A', mouth: 'smile' });
    for (var i = 0; i < 6; i++) {
      var bx = 60 + i * 38, by = 90 + (i % 3) * 12;
      g += '<path d="M' + bx + ' ' + by + ' q-6 -6 -10 0 q4 6 10 0 q6 -6 10 0 q-4 6 -10 0z" fill="' + (i % 2 ? C.gold2 : C.red2) + '" opacity=".9"/>';
    }
    g += '<path d="M214 150 q6 -8 12 0" stroke="' + C.ink2 + '" stroke-width="1.4" fill="none"/>';
    return g;
  };
  scenes.fabre2 = function () {
    var g = base('#EAF0E2');
    g += hills(102, '#A9BBA3', '#95A78D');
    g += ground(132, '#C9BE9C', { grass: true });
    g += '<path d="M196 140 q14 -46 34 -56" stroke="' + C.wood + '" stroke-width="4" fill="none"/>' +
      '<path d="M214 110 q10 -6 18 -2" stroke="' + C.green + '" stroke-width="2" fill="none"/>';
    for (var i = 0; i < 5; i++) g += '<circle cx="' + (222 + i * 7) + '" cy="' + (104 + (i % 2) * 3) + '" r="3" fill="#8FB08C" stroke="#4E7B5D"/>';
    g += person(140, 174, 1.3, { robe: '#8FB08C', pants: '#4E5B4A', hair: '#6A4A2A', mouth: 'smile' });
    g += person(84, 178, .9, { robe: '#D97A63', hair: '#2F2A33', mouth: 'smile' });
    return g;
  };
  scenes.fabre3 = function () {
    var g = base('#EAF0E2');
    g += hills(104, '#A9BBA3', '#95A78D');
    g += ground(136, '#C9BE9C', { grass: true });
    g += '<path d="M198 148 q-8 -34 10 -54" stroke="' + C.green + '" stroke-width="5" fill="none"/>' +
      '<path d="M208 94 l10 -14 l4 10 l12 -6" stroke="' + C.green + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="208" cy="104" r="4" fill="#4E7B5D"/><circle cx="222" cy="112" r="4" fill="#4E7B5D"/>';
    g += person(122, 174, 1.35, { robe: '#8FB08C', pants: '#4E5B4A', hair: '#6A4A2A', beard: 'chin', mouth: 'calm' });
    g += tree(44, 158, 1.1, '#8FA98A');
    return g;
  };
  scenes.fabre4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 242, wy: 24 });
    g += '<rect x="56" y="110" width="170" height="10" rx="3" fill="' + C.wood + '"/>';
    g += stack(96, 104, .8, 7, [C.teal2, C.red2, C.gold2, C.green2]);
    g += person(214, 166, 1.4, { robe: '#8FB08C', pants: '#4E5B4A', hair: '#6A4A2A', beard: 'chin', mouth: 'smile' });
    g += book(266, 100, 1) + candle(50, 92, .75);
    return g;
  };

  /* ---------- 구텐베르크 ---------- */
  scenes.gutenberg1 = function () {
    var g = room('#DED3BD', '#8A6A44', { wx: 244, wy: 22 });
    g += '<rect x="48" y="108" width="184" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="70" y="80" width="74" height="28" rx="2" fill="#8A7A62" stroke="#6E5E48"/>';
    for (var i = 0; i < 12; i++) {
      g += '<rect x="' + (76 + (i % 6) * 11) + '" y="' + (86 + Math.floor(i / 6) * 10) + '" width="7" height="7" fill="#C9B48C" stroke="#8A7A62" stroke-width=".6"/>';
    }
    g += person(202, 166, 1.35, { robe: '#6A5A48', pants: '#4A3E30', hair: '#3A3A38', mouth: 'calm' });
    g += '<rect x="232" y="94" width="22" height="26" rx="2" fill="#4A4A48" stroke="#2E2E2C"/>';
    return g;
  };
  scenes.gutenberg2 = function () {
    var g = room('#D8CDB6', '#8A6A44', { wx: 44, wy: 22 });
    g += '<path d="M90 140 h140 M108 140 v-50 h104 v50" stroke="' + C.wood + '" stroke-width="6" fill="none"/>' +
      '<path d="M120 90 h80 v70 h-80z" fill="#B08A58" stroke="#8E6A3E" stroke-width="2"/>' +
      '<path d="M160 90 v-38" stroke="' + C.ink2 + '" stroke-width="4"/>' +
      '<circle cx="160" cy="44" r="18" fill="none" stroke="' + C.wood + '" stroke-width="4"/>' +
      '<path d="M160 44 l12 -8" stroke="' + C.wood + '" stroke-width="3"/>';
    g += person(250, 168, 1.35, { robe: '#6A5A48', pants: '#4A3E30', hair: '#3A3A38', mouth: 'smile' });
    g += '<circle cx="70" cy="132" r="8" fill="#8E5A6E"/><circle cx="86" cy="136" r="7" fill="#8E5A6E"/>';
    return g;
  };
  scenes.gutenberg3 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 240, wy: 24 });
    g += '<rect x="72" y="52" width="118" height="78" rx="3" fill="#FBF6EA" stroke="' + C.gold + '" stroke-width="2"/>' +
      '<path d="M86 68 h90 M86 78 h90 M86 88 h90 M86 98 h66 M86 108 h82 M86 118 h54" stroke="' + C.ink2 + '" stroke-width="1.4" opacity=".45"/>' +
      '<rect x="86" y="56" width="90" height="8" fill="' + C.red + '" opacity=".35"/>';
    g += person(238, 168, 1.4, { robe: '#6A5A48', pants: '#4A3E30', hair: '#3A3A38', mouth: 'smile' });
    g += machineLift(52, 150, .8);
    return g;
  };
  scenes.gutenberg4 = function () {
    var g = base('#DCE6EA');
    g += '<rect y="0" width="320" height="96" fill="#E8E0CE"/>' +
      '<path d="M0 24 h320 M0 52 h320 M0 80 h320" stroke="#D4C8AE" stroke-width="2" opacity=".6"/>';
    g += ground(124, '#C9BE9C');
    g += '<rect x="44" y="60" width="78" height="64" fill="#C9B48C" stroke="#A99270" stroke-width="2"/><path d="M83 60 v64" stroke="#A99270" stroke-width="1.6"/>';
    g += stack(190, 152, .9, 5) + book(230, 120, 1.2) + book(258, 136, .9);
    g += person(286, 174, 1.15, { robe: '#6A5A48', pants: '#4A3E30', hair: '#3A3A38', mouth: 'smile' });
    return g;
  };

  /* ---------- 마르코 폴로 ---------- */
  scenes.polo1 = function () {
    var g = sea('#EAF5FA', '#5E93A8');
    g += '<rect y="0" width="320" height="90" fill="#DCE6EA"/>';
    g += ground(122, '#B8AE96');
    g += '<rect x="34" y="50" width="60" height="72" fill="#D8C9A6" stroke="#C9B48C" stroke-width="2"/><path d="M64 50 v72" stroke="#C9B48C" stroke-width="1.4"/>';
    g += ship(214, 124, 1.15, C.white);
    g += person(126, 172, 1.3, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'cap', mouth: 'smile' });
    g += birds(70, 34, 1);
    return g;
  };
  scenes.polo2 = function () {
    var g = nightSky(61);
    g += '<path d="M0 132 q70 -14 140 0 t180 0 v58 H0z" fill="#C9A86E"/>' +
      '<path d="M0 150 q80 -10 160 0 t160 0" stroke="#B8965A" stroke-width="3" fill="none" opacity=".6"/>';
    g += person(160, 168, 1.3, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'cap', mouth: 'calm' });
    g += '<path d="M84 132 q10 -22 30 -24 q20 2 30 24z" fill="#8A6A44" stroke="#6E5232" stroke-width="1.6"/>' +
      '<circle cx="96" cy="132" r="4" fill="#6E5232"/><circle cx="132" cy="132" r="4" fill="#6E5232"/>';
    g += '<circle cx="250" cy="70" r="3" fill="#FFF6D8"/><circle cx="272" cy="92" r="2.4" fill="#FFF6D8"/>';
    return g;
  };
  scenes.polo3 = function () {
    var g = palace({ night: false });
    g += '<rect x="112" y="34" width="96" height="52" fill="' + C.gold + '" opacity=".22"/>';
    g += person(132, 170, 1.5, { robe: '#C9A83A', pants: '#8A6A2A', hat: 'king', hair: '#2F2A33', beard: 'chin', mouth: 'firm' });
    g += person(216, 172, 1.35, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'cap', mouth: 'smile' });
    g += crowd(76, 178, 4, .75, { colors: ['#4E5A6B', '#8A6A44', '#7FA6C6'] });
    return g;
  };
  scenes.polo4 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 242, wy: 24 });
    g += '<rect x="54" y="110" width="168" height="10" rx="3" fill="' + C.wood + '"/>';
    g += '<rect x="78" y="62" width="120" height="44" rx="2" fill="#FBF6EA" stroke="' + C.gold + '" stroke-width="2"/>' +
      '<path d="M90 74 h96 M90 82 h88 M90 90 h96 M90 98 h60" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".45"/>';
    g += person(230, 166, 1.4, { robe: '#8F2D2E', pants: '#3B2C22', hat: 'cap', mouth: 'calm' });
    g += '<path d="M196 118 l10 -16" stroke="' + C.white + '" stroke-width="3" stroke-linecap="round"/>';
    g += candle(48, 94, .75);
    return g;
  };

  /* ---------- 마하트마 간디 ---------- */
  scenes.gandhi1 = function () {
    var g = base('#2F3A4A');
    g += stars(73, 14, 70) + moon(264, 30, 11);
    g += '<rect y="0" width="320" height="96" fill="#26303E"/>';
    g += ground(126, '#4A4438');
    g += '<rect x="40" y="58" width="240" height="10" fill="#6A6252"/>' +
      '<path d="M60 68 v30 M260 68 v30" stroke="#4E483C" stroke-width="3"/>';
    g += '<rect x="176" y="118" width="76" height="12" rx="3" fill="#6A6252"/>' +
      '<path d="M186 130 v26 M242 130 v26" stroke="#4E483C" stroke-width="3"/>';
    g += person(110, 170, 1.3, { robe: '#E9E2D2', pants: '#D8D2C2', bald: true, glasses: true, mouth: 'sad' });
    g += '<rect x="138" y="146" width="20" height="16" rx="2" fill="#8A6A44"/>';
    g += lantern(262, 104, .7);
    return g;
  };
  scenes.gandhi2 = function () {
    var g = sea('#E6F1F3', '#5E93A8');
    g += ground(128, '#D8C9A6');
    g += '<rect x="0" y="128" width="320" height="30" fill="#C9B48C"/>' +
      '<path d="M0 140 h320 M0 152 h320" stroke="#B8965A" stroke-width="1.6" opacity=".5"/>';
    for (var i = 0; i < 5; i++) g += '<rect x="' + (46 + i * 24) + '" y="132" width="18" height="10" fill="#FBF6EA" opacity=".8"/>';
    g += person(188, 174, 1.35, { robe: '#E9E2D2', pants: '#D8D2C2', bald: true, glasses: true, mouth: 'calm' });
    g += '<path d="M212 134 q10 -6 16 0" stroke="' + C.white + '" stroke-width="2" fill="none"/>';
    g += sun(270, 38, 13, '#F6D98A');
    return g;
  };
  scenes.gandhi3 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 240, wy: 24 });
    g += '<circle cx="196" cy="112" r="40" fill="none" stroke="' + C.wood + '" stroke-width="5"/>' +
      '<circle cx="196" cy="112" r="6" fill="' + C.wood + '"/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      g += '<path d="M196 112 L' + r2(196 + Math.cos(a) * 38) + ' ' + r2(112 + Math.sin(a) * 38) + '" stroke="' + C.wood2 + '" stroke-width="2"/>';
    }
    g += '<path d="M160 152 h72 M176 152 v22 M216 152 v22" stroke="' + C.wood + '" stroke-width="4"/>';
    g += person(92, 172, 1.35, { robe: '#E9E2D2', pants: '#D8D2C2', bald: true, glasses: true, mouth: 'smile' });
    g += '<path d="M120 136 q18 -10 30 -12" stroke="' + C.white + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.gandhi4 = function () {
    var g = base('#EAF0E2');
    g += sun(160, 44, 18, '#F6D98A');
    g += hills(112, '#A9BBA3', '#95A78D');
    g += ground(140, '#C9BE9C', { grass: true });
    g += crowd(80, 178, 7, .85, { colors: ['#D97A63', '#7FA6C6', '#8FB08C'], arms: true });
    g += person(244, 172, 1.35, { robe: '#E9E2D2', pants: '#D8D2C2', bald: true, glasses: true, mouth: 'smile' });
    g += flag(290, 176, .9, '#D97A63');
    return g;
  };

  /* ---------- 앨런 튜링 ---------- */
  scenes.turing1 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 244, wy: 22 });
    g += '<circle cx="118" cy="78" r="34" fill="none" stroke="' + C.ink2 + '" stroke-width="1.6" opacity=".55"/>' +
      '<circle cx="118" cy="78" r="14" fill="none" stroke="' + C.gold + '" stroke-width="2"/>' +
      '<path d="M118 64 v-10 M118 92 v10 M104 78 h-10 M132 78 h10" stroke="' + C.ink2 + '" stroke-width="1.6"/>' +
      '<circle cx="118" cy="64" r="3" fill="' + C.red + '"/><circle cx="132" cy="78" r="3" fill="' + C.blue + '"/>';
    g += person(212, 170, 1.35, { robe: '#3E4A52', pants: '#2E3440', hair: '#6A4A2A', mouth: 'calm' });
    g += '<rect x="54" y="112" width="80" height="8" rx="2" fill="' + C.wood + '"/>' + stack(64, 108, .5, 3);
    return g;
  };
  scenes.turing2 = function () {
    var g = room('#D8CDB6', '#8A6A44', { wx: 44, wy: 22 });
    g += '<rect x="116" y="82" width="116" height="54" rx="4" fill="#4A4A48" stroke="#2E2E2C" stroke-width="2"/>' +
      '<circle cx="146" cy="108" r="13" fill="none" stroke="#D9C79A" stroke-width="2"/>' +
      '<circle cx="184" cy="108" r="13" fill="none" stroke="#D9C79A" stroke-width="2"/>' +
      '<circle cx="214" cy="108" r="8" fill="none" stroke="#D9C79A" stroke-width="2"/>' +
      '<path d="M146 95 v-8 M184 95 v-8" stroke="#D9C79A" stroke-width="1.6"/>';
    g += person(70, 170, 1.3, { robe: '#3E4A52', pants: '#2E3440', hair: '#6A4A2A', mouth: 'firm' });
    g += person(256, 170, 1.25, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#6A4A2A', mouth: 'calm' });
    return g;
  };
  scenes.turing3 = function () {
    var g = room('#E2D8C4', C.wood3, { wx: 242, wy: 24 });
    g += '<rect x="96" y="86" width="118" height="48" rx="4" fill="#4A4A48" stroke="#2E2E2C" stroke-width="2"/>' +
      '<circle cx="124" cy="110" r="10" fill="none" stroke="#D9C79A" stroke-width="2"/>' +
      '<circle cx="152" cy="110" r="10" fill="none" stroke="#D9C79A" stroke-width="2"/>' +
      '<path d="M178 102 h22 M178 110 h22 M178 118 h14" stroke="#8FB08C" stroke-width="2"/>';
    g += person(70, 170, 1.3, { robe: '#3E4A52', pants: '#2E3440', hair: '#6A4A2A', mouth: 'smile' });
    g += person(240, 170, 1.25, { robe: '#7FA6C6', pants: '#3E4A52', hair: '#6A4A2A', mouth: 'smile' });
    g += '<path d="M86 128 q-10 -14 2 -24 M226 128 q10 -14 -2 -24" stroke="' + C.gold + '" stroke-width="2" fill="none"/>';
    return g;
  };
  scenes.turing4 = function () {
    var g = room('#DED3BD', C.wood3, { wx: 44, wy: 22, night: true });
    g += '<rect x="104" y="72" width="126" height="80" rx="5" fill="#4A4A48" stroke="#2E2E2C" stroke-width="2"/>' +
      '<rect x="116" y="84" width="102" height="48" fill="#2E3A3E"/>' +
      '<path d="M122 92 h20 M122 100 h34 M122 108 h26 M122 116 h40" stroke="#8FB08C" stroke-width="1.6" opacity=".8"/>' +
      '<circle cx="206" cy="92" r="3" fill="#D97A63"/><circle cx="206" cy="102" r="3" fill="#E8C67A"/><circle cx="206" cy="112" r="3" fill="#8FB08C"/>';
    g += '<rect x="152" y="152" width="30" height="18" rx="2" fill="#6A6252"/>';
    g += person(252, 170, 1.3, { robe: '#3E4A52', pants: '#2E3440', hair: '#6A4A2A', mouth: 'smile' });
    g += '<circle cx="64" cy="58" r="2.4" fill="#E8C67A"/><circle cx="86" cy="44" r="2" fill="#E8C67A"/><circle cx="48" cy="80" r="1.8" fill="#E8C67A"/>';
    return g;
  };

  /* ============================================================
     v1.5.0 신규 6명 (24컷) — 김만덕 · 정조 · 지석영 · 마틴 루터 킹 · 마더 테레사 · 제인 구달
     ============================================================ */
  scenes.mandeok1 = function () {
    var g = base('#6B7A80');
    g += '<rect y="0" width="320" height="88" fill="#59696F"/>';
    g += cloud(66, 28, 1.2, '#7E8E93') + cloud(214, 20, 1, '#87979B');
    g += rain(18, 306, 6, 74, 16);
    g += '<rect y="98" width="320" height="34" fill="#4E7B8A"/>';
    g += '<path d="M0 104 q26 -7 52 0 t52 0 t52 0 t52 0 t52 0 t52 0" stroke="#C4DBDF" stroke-width="2" fill="none" opacity=".5"/>';
    g += '<path d="M0 118 q26 -6 52 0 t52 0 t52 0 t52 0 t52 0 t52 0" stroke="#C4DBDF" stroke-width="1.6" fill="none" opacity=".3"/>';
    g += ground(132, '#6E6B4E');
    for (var i = 0; i < 7; i++) {
      var x = 22 + i * 40;
      g += '<path d="M' + x + ' 132 q5 -16 15 -22" stroke="#B9A55F" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (x + 14) + ' 111 q2 7 10 5" stroke="#B9A55F" stroke-width="1.8" fill="none"/>';
    }
    g += person(238, 172, 1.2, { robe: '#8C7A62', hairStyle: 'bun', mouth: 'sad', arm: 'up' });
    g += person(274, 176, .95, { robe: '#9C8B74', mouth: 'sad' });
    return g;
  };
  scenes.mandeok2 = function () {
    var g = sea('#C7DBE2', '#4E7A8C');
    g += mountains(100, '#9AADA9');
    g += '<rect y="128" width="320" height="62" fill="#C6AE82"/>';
    g += '<rect y="128" width="320" height="6" fill="rgba(90,60,30,.14)"/>';
    for (var i = 0; i < 6; i++) g += '<path d="M' + (i * 54 + 10) + ' 134v56" stroke="rgba(90,60,30,.10)" stroke-width="2"/>';
    for (var j = 0; j < 3; j++) {
      var sx = 26 + j * 26;
      g += '<path d="M' + sx + ' 150 q-9 -24 8 -26 q17 2 8 26z" fill="#E6D0A6" stroke="#B99A64" stroke-width="1.2"/>' +
        '<path d="M' + (sx + 2) + ' 132 q6 -5 12 0" stroke="#B99A64" stroke-width="1.4" fill="none"/>';
    }
    g += ship(206, 148, 1.2, '#F7ECD6');
    g += person(150, 168, 1.25, { robe: '#5E7F84', hairStyle: 'bun', arm: 'up' });
    g += person(188, 174, 1.1, { robe: '#8B7350', pants: '#4A4038', hat: 'headband' });
    g += birds(48, 42);
    return g;
  };
  scenes.mandeok3 = function () {
    var g = base('#E7D8B8');
    g += '<rect y="0" width="320" height="26" fill="#D6C29A"/>';
    g += '<path d="M6 92 l46 -32 l46 32z" fill="#C9A874"/>' +
      '<rect x="22" y="90" width="60" height="36" fill="#E3D2AE" stroke="#C2A578" stroke-width="1.2"/>' +
      '<rect x="44" y="104" width="16" height="22" fill="#8A6A44"/>';
    g += '<path d="M196 90 l40 -28 l40 28z" fill="#C9A874"/>' +
      '<rect x="210" y="90" width="52" height="36" fill="#E3D2AE" stroke="#C2A578" stroke-width="1.2"/>';
    g += ground(126, '#CBBA92');
    for (var i = 0; i < 4; i++) {
      var x = 22 + i * 25;
      g += '<path d="M' + x + ' 150 q-9 -26 9 -28 q18 2 9 28z" fill="#EBD7AE" stroke="#B99A64" stroke-width="1.2"/>';
    }
    g += person(158, 168, 1.25, { robe: '#5E7F84', hairStyle: 'bun', arm: 'up' });
    g += person(202, 172, 1.15, { robe: '#9C8B74', mouth: 'smile' });
    g += person(232, 174, 1.05, { robe: '#8A7452', mouth: 'smile' });
    g += person(124, 178, .9, { robe: '#A08C6E', mouth: 'smile' });
    return g;
  };
  scenes.mandeok4 = function () {
    var g = palace();
    g += mats(56, 178, 82);
    g += person(92, 174, 1.3, { robe: '#E9E2D2', hairStyle: 'bun' });
    g += person(158, 168, 1.5, { robe: '#B4452F', hat: 'king', beard: 'mustache' });
    g += scroll(236, 176, 1.1);
    return g;
  };
  scenes.jeongjo1 = function () {
    var g = room('#EFE2C6', C.wood3, { wx: 240, wy: 26 });
    g += '<rect x="14" y="54" width="86" height="72" rx="3" fill="#B0834C" stroke="#8A6435" stroke-width="1.6"/>';
    g += '<rect x="20" y="76" width="74" height="3" fill="#8A6435"/>' +
      '<rect x="20" y="104" width="74" height="3" fill="#8A6435"/>';
    for (var i = 0; i < 8; i++) {
      g += '<rect x="' + (23 + i * 8.8) + '" y="58" width="6" height="18" rx="1" fill="' + [C.red2, C.teal2, C.gold2, C.blue2][i % 4] + '"/>';
    }
    g += '<rect x="106" y="126" width="92" height="8" rx="3" fill="' + C.wood2 + '"/>' +
      '<rect x="114" y="134" width="6" height="28" fill="' + C.wood + '"/>' +
      '<rect x="184" y="134" width="6" height="28" fill="' + C.wood + '"/>';
    g += book(150, 118, 1.2, C.white);
    g += candle(272, 148, 1);
    g += person(196, 176, 1.3, { robe: '#3E4A66' });
    return g;
  };
  scenes.jeongjo2 = function () {
    var g = room('#E4D6B8', C.wood3, { night: true, wx: 254, wy: 24 });
    g += '<rect x="14" y="42" width="88" height="86" rx="3" fill="#B0834C" stroke="#8A6435" stroke-width="1.6"/>';
    for (var r = 0; r < 3; r++) {
      g += '<rect x="20" y="' + (70 + r * 26) + '" width="76" height="3" fill="#8A6435"/>';
      for (var b = 0; b < 8; b++) {
        g += '<rect x="' + (23 + b * 9) + '" y="' + (50 + r * 26) + '" width="6" height="19" rx="1" fill="' +
          [C.red2, C.teal2, C.gold2, C.blue2, C.green2][(r + b) % 5] + '"/>';
      }
    }
    g += person(150, 172, 1.4, { robe: '#B4452F', hat: 'king' });
    g += person(216, 176, 1.15, { robe: '#3E5A6E', hat: 'gat' });
    g += lantern(288, 54, .75);
    g += candle(118, 150, .9);
    return g;
  };
  scenes.jeongjo3 = function () {
    var g = base('#D9E3E6');
    g += hills(96, '#9FB49E', '#B7C7A9');
    g += ground(120, '#B9A57C');
    g += '<rect x="196" y="84" width="112" height="62" fill="#C9B48C" stroke="#A8906A" stroke-width="1.6"/>';
    for (var i = 0; i < 5; i++) {
      g += '<rect x="' + (198 + i * 22) + '" y="74" width="16" height="12" fill="#C9B48C" stroke="#A8906A" stroke-width="1.4"/>';
    }
    g += machineLift(112, 152, 1.45);
    g += '<rect x="248" y="150" width="30" height="18" rx="2" fill="#BCA886" stroke="#9C8767" stroke-width="1.4"/>';
    g += person(44, 170, 1.2, { robe: '#6E5B44', hat: 'headband', arm: 'up' });
    g += person(176, 178, 1.1, { robe: '#8A7452', hat: 'headband' });
    return g;
  };
  scenes.jeongjo4 = function () {
    var g = base('#CFE0E8');
    g += hills(92, '#9FB49E', '#BACBAF');
    g += '<rect y="120" width="320" height="70" fill="#B7A882"/>';
    g += '<rect x="0" y="64" width="320" height="56" fill="#CBB690" stroke="#A8906A" stroke-width="1.6"/>';
    for (var i = 0; i < 9; i++) {
      g += '<rect x="' + (i * 36 + 6) + '" y="54" width="22" height="14" fill="#CBB690" stroke="#A8906A" stroke-width="1.4"/>';
    }
    g += '<path d="M132 120 v-26 a28 28 0 0 1 56 0 v26z" fill="#6E5B44"/>';
    g += '<path d="M136 120 v-26 a24 24 0 0 1 48 0 v26" fill="none" stroke="#8A7452" stroke-width="2"/>';
    g += flag(286, 118, .9, '#B4452F');
    g += person(74, 170, 1.2, { robe: '#5E7F84' });
    g += person(102, 176, 1.05, { robe: '#8A7452', mouth: 'smile' });
    g += person(250, 174, 1.1, { robe: '#9C8B74' });
    return g;
  };
  scenes.jiseokyeong1 = function () {
    var g = room('#E8D9BE', C.wood3, { night: true, wx: 244, wy: 28 });
    g += '<rect x="66" y="128" width="128" height="12" rx="4" fill="#B98F5E"/>';
    g += '<rect x="74" y="140" width="9" height="26" fill="#8A6435"/>' +
      '<rect x="176" y="140" width="9" height="26" fill="#8A6435"/>';
    g += '<ellipse cx="118" cy="124" rx="30" ry="8" fill="#E3D2AE"/>';
    g += '<circle cx="146" cy="116" r="9" fill="#F2CDA9"/>';
    g += '<rect x="150" y="98" width="26" height="5" rx="2" fill="#F6EBD2"/>';
    g += person(222, 174, 1.25, { robe: '#8C7A62', hairStyle: 'bun', mouth: 'sad' });
    g += candle(62, 146, .9);
    return g;
  };
  scenes.jiseokyeong2 = function () {
    var g = room('#E4ECEA', '#D8D0BC', { wx: 44, wy: 26 });
    g += '<rect x="186" y="92" width="106" height="7" fill="' + C.wood2 + '"/>';
    g += vial(206, 82, .9, '#7FE3C8') + vial(234, 82, .9, '#E8C67A') + vial(262, 82, .9, '#8FB0E8');
    g += '<rect x="86" y="124" width="44" height="28" rx="3" fill="#FBF3DF" stroke="#C2A578" stroke-width="1.2"/>';
    g += '<path d="M92 132 h32 M92 140 h26" stroke="' + C.ink2 + '" stroke-width="1.2" opacity=".5"/>';
    g += person(116, 174, 1.35, { robe: '#E9E2D2', pants: '#4A4038', glasses: true });
    g += person(186, 178, 1.2, { robe: '#5E7F84' });
    g += '<g transform="translate(160 150)">' + syringe(0, 0, .9) + '</g>';
    return g;
  };
  scenes.jiseokyeong3 = function () {
    var g = room('#EFE2C6', C.wood3, { wx: 250, wy: 26 });
    g += mats(80, 178, 130);
    g += person(118, 170, 1.3, { robe: '#5E7F84', hairStyle: 'bun' });
    g += person(156, 178, .8, { robe: '#EBD7AE' });
    g += person(214, 174, 1.25, { robe: '#3E5A6E', glasses: true });
    g += '<g transform="translate(188 148)">' + syringe(0, 0, 1) + '</g>';
    return g;
  };
  scenes.jiseokyeong4 = function () {
    var g = base('#DCEBE6');
    g += hills(100, '#9FB49E', '#BACBAF');
    g += ground(122, '#C4B48C');
    g += '<path d="M198 94 l38 -26 l38 26z" fill="#C9A874"/>' +
      '<rect x="210" y="94" width="54" height="32" fill="#E3D2AE" stroke="#C2A578" stroke-width="1.2"/>';
    g += '<rect x="40" y="146" width="34" height="22" rx="2" fill="#FBF3DF" stroke="#C2A578" stroke-width="1.2"/>' +
      '<path d="M46 153 h22 M46 160 h16" stroke="' + C.ink2 + '" stroke-width="1.1" opacity=".5"/>';
    g += person(98, 170, 1.3, { robe: '#3E5A6E', glasses: true });
    g += '<g transform="translate(120 152)">' + syringe(0, 0, .9) + '</g>';
    g += person(146, 178, .85, { robe: '#EBD7AE' });
    g += person(174, 180, .85, { robe: '#D8C8A8' });
    return g;
  };
  scenes.king1 = function () {
    var g = base('#D6DFE4');
    g += hills(104, '#A8B3A8', '#BCC6B4');
    g += ground(140, '#8E8F88');
    g += '<rect x="24" y="50" width="272" height="78" rx="10" fill="#D9B44A" stroke="#A8892F" stroke-width="2"/>';
    g += '<rect x="40" y="60" width="240" height="32" rx="4" fill="#CFE6F2"/>';
    g += '<path d="M86 60v32 M132 60v32 M178 60v32 M224 60v32" stroke="#A8892F" stroke-width="2"/>';
    g += person(70, 98, .78, { robe: '#3E5A6E', hairStyle: 'bob' });
    g += person(112, 98, .78, { robe: '#5A6B7A' });
    g += person(200, 98, .78, { robe: '#7A6A5A' });
    g += '<circle cx="76" cy="132" r="14" fill="#2E2E2C"/><circle cx="76" cy="132" r="6" fill="#B9C2CE"/>';
    g += '<circle cx="244" cy="132" r="14" fill="#2E2E2C"/><circle cx="244" cy="132" r="6" fill="#B9C2CE"/>';
    g += person(292, 176, 1.25, { robe: '#2E3440', hat: 'cap' });
    return g;
  };
  scenes.king2 = function () {
    var g = base('#CFE3EC');
    g += hills(104, '#A8BD9E', '#C0D0B2');
    g += ground(126, '#B9AE8E');
    g += sun(276, 34, 14, '#F2C24C') + birds(40, 36);
    g += crowd(84, 178, 5, 1.15, { arms: true });
    g += crowd(238, 180, 5, 1.2, { arms: true });
    g += person(160, 174, 1.45, { robe: '#2E3440' });
    return g;
  };
  scenes.king3 = function () {
    var g = base('#DDE7EE');
    g += '<rect y="0" width="320" height="110" fill="#E9EDF0"/>';
    for (var i = 0; i < 7; i++) {
      g += '<rect x="' + (22 + i * 41) + '" y="42" width="17" height="80" fill="#EDE6D8" stroke="#CFC5B2" stroke-width="1.2"/>';
    }
    g += '<rect x="12" y="32" width="296" height="12" fill="#E2D9C6"/>';
    g += ground(122, '#C6C2B4');
    g += '<rect x="128" y="148" width="64" height="14" rx="2" fill="#B0834C"/>';
    g += person(160, 150, 1.35, { robe: '#2E3440' });
    g += crowd(92, 180, 4, 1.05, { arms: true });
    g += crowd(232, 182, 4, 1.1, { arms: true });
    return g;
  };
  scenes.king4 = function () {
    var g = room('#EFE6D2', C.wood3, { wx: 252, wy: 24 });
    g += '<rect x="24" y="44" width="112" height="6" rx="3" fill="#E2D3B4"/>';
    g += '<rect x="24" y="58" width="112" height="6" rx="3" fill="#E2D3B4"/>';
    g += person(150, 172, 1.45, { robe: '#2E3440' });
    g += '<circle cx="150" cy="120" r="9" fill="' + C.gold2 + '" stroke="' + C.gold + '" stroke-width="1.8"/>' +
      '<circle cx="150" cy="120" r="4" fill="#FBF3DF"/>';
    g += person(84, 180, .95, { robe: '#D97A63', mouth: 'smile' });
    g += person(226, 182, .95, { robe: '#5E7F84', mouth: 'smile' });
    g += '<circle cx="200" cy="76" r="2" fill="#E8C67A"/><circle cx="238" cy="60" r="2.4" fill="#D97A63"/>' +
      '<circle cx="112" cy="66" r="2.2" fill="#8FB08C"/><circle cx="66" cy="84" r="2" fill="#E8C67A"/>';
    return g;
  };
  scenes.teresa1 = function () {
    var g = base('#8C7B74');
    g += '<rect y="0" width="320" height="72" fill="#6E6470"/>';
    g += '<rect x="0" y="72" width="86" height="60" fill="#8A7A6A"/>' +
      '<rect x="92" y="84" width="72" height="48" fill="#7E6F60"/>' +
      '<rect x="172" y="66" width="64" height="66" fill="#877767"/>' +
      '<rect x="244" y="80" width="76" height="52" fill="#7A6C5E"/>';
    for (var i = 0; i < 5; i++) {
      g += '<rect x="' + (18 + i * 30) + '" y="92" width="14" height="16" fill="#F2C24C" opacity=".35"/>';
    }
    g += ground(132, '#6E6357');
    g += '<ellipse cx="196" cy="152" rx="34" ry="9" fill="#9C8B74"/>';
    g += '<ellipse cx="180" cy="146" rx="26" ry="8" fill="#B8A48E"/>';
    g += '<circle cx="156" cy="142" r="9" fill="#F2CDA9"/>';
    g += person(92, 176, 1.3, { robe: '#EDE8DC', sash: C.blue2 });
    g += lantern(292, 66, .8);
    return g;
  };
  scenes.teresa2 = function () {
    var g = room('#E6DCC8', C.wood3, { night: true, wx: 248, wy: 26 });
    g += '<rect x="78" y="118" width="132" height="12" rx="3" fill="#C9B48C"/>';
    g += '<rect x="86" y="130" width="8" height="30" fill="#8A6435"/>' +
      '<rect x="194" y="130" width="8" height="30" fill="#8A6435"/>';
    g += '<ellipse cx="148" cy="112" rx="34" ry="9" fill="#E3D2AE"/>';
    g += '<circle cx="116" cy="108" r="9" fill="#F2CDA9"/>';
    g += lamp(266, 116, 1);
    g += person(52, 176, 1.2, { robe: '#EDE8DC', sash: C.blue2 });
    return g;
  };
  scenes.teresa3 = function () {
    var g = room('#E6DCC8', C.wood3, { night: true, wx: 250, wy: 24 });
    g += '<rect x="120" y="118" width="118" height="12" rx="3" fill="#C9B48C"/>';
    g += '<rect x="128" y="130" width="8" height="28" fill="#8A6435"/>' +
      '<rect x="222" y="130" width="8" height="28" fill="#8A6435"/>';
    g += '<ellipse cx="182" cy="112" rx="32" ry="9" fill="#E3D2AE"/>';
    g += '<circle cx="150" cy="106" r="9" fill="#F2CDA9"/>';
    g += person(86, 176, 1.3, { robe: '#EDE8DC', sash: C.blue2 });
    g += candle(268, 148, 1);
    return g;
  };
  scenes.teresa4 = function () {
    var g = base('#E9E3D4');
    g += '<rect y="0" width="320" height="38" fill="#D8CDB4"/>';
    g += '<rect y="150" width="320" height="40" fill="#C9BEA6"/>';
    g += '<rect y="146" width="320" height="5" fill="#B3A78E"/>';
    g += crowd(78, 170, 4, 1.05, { colors: ['#3E5A6E', '#8A7452', '#5E7F84', '#9C8B74'] });
    g += person(210, 164, 1.35, { robe: '#EDE8DC', sash: C.blue2 });
    g += '<path d="M210 122 v8" stroke="' + C.gold + '" stroke-width="2"/>' +
      '<circle cx="210" cy="118" r="11" fill="' + C.gold2 + '" stroke="' + C.gold + '" stroke-width="2"/>' +
      '<circle cx="210" cy="118" r="4.5" fill="#FBF3DF"/>';
    g += '<circle cx="274" cy="58" r="2.4" fill="#E8C67A"/><circle cx="300" cy="44" r="2" fill="#D97A63"/>' +
      '<circle cx="252" cy="40" r="2.2" fill="#8FB08C"/>';
    return g;
  };
  scenes.goodall1 = function () {
    var g = base('#DCEAD8');
    g += hills(100, '#9FBE8E', '#B8D0A2');
    g += ground(124, '#A8B583');
    g += '<path d="M144 88 l61 -34 l61 34z" fill="#B08E5C"/>';
    g += '<rect x="150" y="86" width="110" height="64" fill="#C9A874" stroke="#A58452" stroke-width="1.8"/>';
    for (var i = 0; i < 6; i++) g += '<path d="M' + (158 + i * 17) + ' 92v52" stroke="#A58452" stroke-width="1.6"/>';
    g += '<ellipse cx="196" cy="132" rx="16" ry="11" fill="#F6EBD2"/>' +
      '<circle cx="212" cy="122" r="6" fill="#F6EBD2"/>' +
      '<path d="M216 118 l6 -5 v8z" fill="#E8A33C"/>' +
      '<path d="M212 114 q2 -6 5 -2" stroke="#D97A63" stroke-width="3" fill="none" stroke-linecap="round"/>';
    g += tree(56, 152, 1.3, '#8FB08C');
    g += person(92, 172, 1.05, { robe: '#8FB08C', hair: '#6A4A2A', mouth: 'smile' });
    return g;
  };
  scenes.goodall2 = function () {
    var g = base('#D6E6DC');
    g += hills(96, '#7FA37C', '#9CBB90');
    g += ground(126, '#7E9769');
    g += tree(46, 162, 1.6, '#6E9560') + tree(282, 154, 1.3, '#7FA37C') + tree(226, 168, 1.1, '#5F8B58');
    g += '<path d="M176 98 q30 -14 62 2" stroke="#8A6435" stroke-width="5" fill="none" stroke-linecap="round"/>';
    g += '<ellipse cx="216" cy="90" rx="10" ry="12" fill="#4A3B30"/>' +
      '<circle cx="216" cy="74" r="7" fill="#4A3B30"/>' +
      '<circle cx="208" cy="71" r="3.2" fill="#4A3B30"/><circle cx="224" cy="71" r="3.2" fill="#4A3B30"/>';
    g += person(116, 174, 1.2, { robe: '#B8A177', pants: '#4A4038', hair: '#6A4A2A' });
    g += '<circle cx="107" cy="122" r="5" fill="none" stroke="#22304A" stroke-width="2"/>' +
      '<circle cx="119" cy="122" r="5" fill="none" stroke="#22304A" stroke-width="2"/>';
    return g;
  };
  scenes.goodall3 = function () {
    var g = base('#E3E0C8');
    g += hills(104, '#9FA97E', '#B8C096');
    g += ground(130, '#A99C72');
    g += '<path d="M232 152 q-9 -56 21 -64 q30 8 21 64z" fill="#B08A5E" stroke="#8E6C44" stroke-width="1.6"/>';
    g += '<ellipse cx="186" cy="146" rx="16" ry="18" fill="#4A3B30"/>' +
      '<circle cx="186" cy="120" r="9" fill="#4A3B30"/>' +
      '<path d="M194 128 l42 -22" stroke="#7FA35E" stroke-width="2.4" stroke-linecap="round"/>';
    g += person(78, 170, 1.25, { robe: '#B8A177', pants: '#4A4038', hair: '#6A4A2A' });
    g += tree(306, 152, 1, '#7FA37C');
    return g;
  };
  scenes.goodall4 = function () {
    var g = base('#CFE6F2');
    g += hills(100, '#9FBE8E', '#BAD0A4');
    g += ground(124, '#9BAF74', { grass: true });
    g += sun(268, 36, 15, '#F2C24C');
    g += '<ellipse cx="170" cy="152" rx="22" ry="6" fill="#8A6435" opacity=".35"/>';
    g += '<path d="M170 150 v-24" stroke="' + C.wood + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="170" cy="118" r="14" fill="#7FA35E"/>' +
      '<circle cx="159" cy="126" r="10" fill="#8FB08C"/>' +
      '<circle cx="181" cy="126" r="10" fill="#8FB08C"/>';
    g += '<path d="M206 152 l10 -14" stroke="#B9C2CE" stroke-width="3" stroke-linecap="round"/>';
    g += person(112, 172, 1.2, { robe: '#D97A63', hairStyle: 'bob', mouth: 'smile' });
    g += person(238, 176, 1.1, { robe: '#5E7F84', mouth: 'smile' });
    return g;
  };

  /* ---------- 최무선 (v1.6) ---------- */
  scenes.choemuseon1 = function () {
    var g = base('#D9C9A6');
    g += '<rect y="96" width="320" height="94" fill="#9DB6B0"/>';
    g += '<path d="M0 104 q40 -8 80 0 t80 0 t80 0 t80 0" stroke="#DFF1F4" stroke-width="3" fill="none" opacity=".7"/>';
    g += '<path d="M228 84 l26 -12 l26 12 v10 h-52z" fill="#5A4A38" opacity=".85"/>';
    g += '<path d="M236 84 l18 -8 l18 8" stroke="#3E3226" stroke-width="3" fill="none"/>';
    g += '<path d="M232 96 h44 v-6 h-44z" fill="#6B5741"/>';
    g += '<circle cx="262" cy="88" r="3" fill="#F2C24C"/>';
    g += '<path d="M246 88 h8 M270 90 h8" stroke="#3E3226" stroke-width="1.4" opacity=".6"/>';
    g += '<g opacity=".55"><path d="M186 74 q6 -14 0 -26" stroke="#C9C3B4" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M198 76 q7 -18 0 -34" stroke="#CDC7B8" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
    g += hills(104, '#8FA383', '#A3B393');
    g += ground(140, '#A8B08A', { grass: true });
    g += '<g opacity=".9"><path d="M292 106 l12 -8 l0 10z" fill="#4A4038"/><path d="M296 108 l10 -6" stroke="#3A322A" stroke-width="1.6"/></g>';
    g += person(96, 164, 1.3, { robe: '#2E6B6B', pants: '#2A2A32', hat: 'gat', mouth: 'firm' });
    g += person(262, 170, 1.1, { robe: '#B8A177', hairStyle: 'bun', mouth: 'sad' });
    g += '<circle cx="212" cy="120" r="2" fill="#C9973F" opacity=".5"/>';
    return g;
  };
  scenes.choemuseon2 = function () {
    var g = room('#EADFC6', '#C9A874');
    g += '<path d="M126 132 h96 l6 14 h-108z" fill="#8A6435"/>';
    g += '<path d="M132 132 h84" stroke="#C79A5C" stroke-width="2" opacity=".7"/>';
    g += '<ellipse cx="176" cy="128" rx="16" ry="5" fill="#E8E0CB"/>';
    g += '<ellipse cx="176" cy="124" rx="12" ry="4" fill="#B9C2CE"/>';
    g += '<path d="M212 128 q10 -6 18 0 q-9 5 -18 0z" fill="#D8CBB4"/>';
    g += '<path d="M150 126 h14 l-2 6 h-10z" fill="#8FB08C"/>';
    g += '<circle cx="236" cy="118" r="3" fill="#D9C79A"/>';
    g += scroll(266, 96, 0.7);
    g += lantern(64, 92, 1.1);
    g += person(132, 160, 1.1, { robe: '#6B4B2A', pants: '#3A3F4A', hairStyle: 'bun', hat: 'gat', mouth: 'firm' });
    g += person(216, 168, 1.3, { robe: '#2E6B6B', pants: '#2A2A32', hat: 'gat', mouth: 'smile' });
    return g;
  };
  scenes.choemuseon3 = function () {
    var g = base('#DCD3B8');
    g += hills(88, '#A3B393', '#B6C4A4');
    g += ground(120, '#B0A87E');
    g += '<path d="M0 120 h320" stroke="rgba(60,40,20,.14)" stroke-width="2"/>';
    g += '<rect x="28" y="66" width="10" height="60" fill="#8A6435"/>';
    g += '<rect x="266" y="66" width="10" height="60" fill="#8A6435"/>';
    g += '<path d="M26 70 q134 -22 268 0" stroke="#7A5A32" stroke-width="4" fill="none"/>';
    g += '<path d="M120 122 h72 l-8 -16 h-56z" fill="#4E5A6B"/>';
    g += '<rect x="150" y="98" width="40" height="10" rx="4" fill="#3A4352"/>';
    g += '<circle cx="170" cy="103" r="4.4" fill="#2A303C"/>';
    g += '<rect x="146" y="118" width="8" height="10" fill="#8A6435"/><rect x="196" y="118" width="8" height="10" fill="#8A6435"/>';
    g += '<g opacity=".75"><circle cx="214" cy="86" r="8" fill="#F2F4F2"/><circle cx="226" cy="78" r="7" fill="#F2F4F2"/>' +
      '<circle cx="236" cy="86" r="6" fill="#F2F4F2"/><circle cx="222" cy="92" r="6" fill="#E8ECE8"/></g>';
    g += '<rect x="238" y="118" width="14" height="14" rx="2" fill="#C79A5C"/><rect x="240" y="120" width="10" height="10" fill="#A9793F"/>';
    g += person(78, 166, 1.25, { robe: '#8E7A4E', pants: '#4A4038', hat: 'headband', mouth: 'smile' });
    g += person(252, 162, 1.3, { robe: '#2E6B6B', pants: '#2A2A32', hat: 'gat', mouth: 'smile' });
    return g;
  };
  scenes.choemuseon4 = function () {
    var g = base('#E7B77E');
    g += '<circle cx="256" cy="52" r="20" fill="#F6D98A" opacity=".85"/>';
    g += '<g opacity=".5"><circle cx="240" cy="60" r="9" fill="#E8A05C"/><circle cx="272" cy="58" r="7" fill="#E8A05C"/></g>';
    g += '<rect y="92" width="320" height="98" fill="#5E7A86"/>';
    g += '<path d="M0 100 q40 -8 80 0 t80 0 t80 0 t80 0" stroke="#C9DCE0" stroke-width="3" fill="none" opacity=".7"/>';
    g += ship(78, 136, 1.1, '#F3E3C3');
    g += '<g opacity=".9"><circle cx="110" cy="112" r="8" fill="#8C8C8C"/><circle cx="124" cy="104" r="7" fill="#A0A0A0"/></g>';
    g += '<g fill="#C97B3F"><path d="M212 108 l26 -18 l4 20z"/><path d="M248 114 l30 -22 l2 24z"/></g>';
    g += '<g fill="#F2C24C" opacity=".8"><path d="M220 112 q10 -14 24 -10 q-8 10 -24 10z"/><path d="M256 118 q10 -14 26 -8 q-10 10 -26 8z"/></g>';
    g += '<g opacity=".35"><path d="M206 96 q16 -20 34 -16" stroke="#7A5A45" stroke-width="3" fill="none"/></g>';
    g += person(40, 168, 1.25, { robe: '#2E6B6B', pants: '#2A2A32', hat: 'gat', mouth: 'firm' });
    return g;
  };

  /* ---------- 이이 (v1.6) ---------- */
  scenes.yulgok1 = function () {
    var g = base('#E6E0C8');
    g += hills(86, '#8FA383', '#A6B892');
    g += '<path d="M0 118 q60 -30 120 -8 q60 22 120 -2 q40 -12 80 4 v78 H0z" fill="#C9B98E"/>';
    g += '<rect x="0" y="146" width="320" height="44" fill="#C9A874"/>';
    g += '<path d="M0 146 h320" stroke="rgba(70,45,20,.16)" stroke-width="3"/>';
    g += '<rect x="16" y="70" width="10" height="80" fill="#8A6435"/><rect x="150" y="70" width="10" height="80" fill="#8A6435"/>';
    g += '<path d="M12 70 h144 l-12 -22 h-120z" fill="#6E5638"/>';
    g += '<path d="M18 78 h134" stroke="#4E3C26" stroke-width="2"/>';
    g += '<rect x="40" y="130" width="96" height="8" rx="3" fill="#A9793F"/>';
    g += book(74, 126, 0.9, '#F7E7C6');
    g += '<path d="M176 140 h48 v6 h-48z" fill="#8A6435"/>';
    g += '<path d="M184 138 q12 -4 24 0" stroke="#B4452F" stroke-width="2" fill="none"/>';
    g += person(70, 158, 1.15, { robe: '#9EC0D8', hairStyle: 'bun', hat: 'cap', mouth: 'smile' });
    g += person(198, 154, 1.2, { robe: '#4E7B5D', hairStyle: 'bun', mouth: 'smile' });
    g += brush(216, 128, 0.8);
    g += tree(288, 150, 1.4, '#7FA37C');
    g += birds(240, 60, 1);
    return g;
  };
  scenes.yulgok2 = function () {
    var g = base('#E4DCC4');
    g += ground(124, '#C9B98E');
    g += '<rect x="0" y="128" width="320" height="62" fill="#BCA87C"/>';
    g += '<rect x="0" y="48" width="320" height="8" fill="#8A6435"/>';
    g += '<rect x="14" y="56" width="10" height="72" fill="#8A6435"/><rect x="138" y="56" width="10" height="72" fill="#8A6435"/>';
    g += '<rect x="176" y="56" width="10" height="72" fill="#8A6435"/><rect x="298" y="56" width="10" height="72" fill="#8A6435"/>';
    g += '<rect x="10" y="126" width="140" height="6" fill="#9A7C4E"/>';
    g += person(70, 158, 1.35, { robe: '#FFFDF7', hat: 'gat', hairStyle: 'bun', mouth: 'smile' });
    g += brush(92, 118, 1.1);
    g += crowd(196, 166, 3, 1.05, { colors: ['#B8A177', '#8E7A4E', '#6E5638'] });
    g += '<path d="M120 96 h18 l-4 8 h-10z" fill="#C9973F" opacity=".7"/>';
    g += '<path d="M168 60 h8 v14 h-8z" fill="#B4452F" opacity=".65"/>';
    return g;
  };
  scenes.yulgok3 = function () {
    var g = room('#D8CDB2', '#8A6435', { night: true, wx: 258, wy: 22 });
    g += '<path d="M60 140 h120 l10 16 h-140z" fill="#8A6435"/>';
    g += '<path d="M70 132 h100 v8 h-100z" fill="#C79A5C"/>';
    g += candle(96, 108, 1.2);
    g += '<path d="M150 124 h34 v4 h-34z" fill="#F7E7C6"/><path d="M152 118 h30 v4 h-30z" fill="#EFDCB6"/>';
    g += scroll(196, 126, 0.75);
    g += person(120, 152, 1.3, { robe: '#FFFDF7', hat: 'gat', hairStyle: 'bun', mouth: 'smile' });
    g += person(214, 176, 1.0, { robe: '#9EC0D8', hairStyle: 'bun', mouth: 'smile' });
    g += person(248, 180, 1.0, { robe: '#8E7A4E', hairStyle: 'bun', mouth: 'smile' });
    return g;
  };
  scenes.yulgok4 = function () {
    var g = palace({ screen: false });
    g += '<rect x="112" y="132" width="96" height="10" rx="3" fill="#C9973F"/>';
    g += '<rect x="118" y="142" width="84" height="8" rx="3" fill="#D8B98C"/>';
    g += '<rect x="128" y="92" width="64" height="40" rx="5" fill="#8E5A6E"/>';
    g += '<path d="M132 96 h56 v10 h-56z" fill="#B4452F" opacity=".75"/>';
    g += '<circle cx="160" cy="104" r="9" fill="#F6E3B4" opacity=".7"/>';
    g += person(160, 132, 1.15, { robe: '#F3E3C3', hat: 'king', mouth: 'firm' });
    g += person(84, 176, 1.35, { robe: '#B4452F', hat: 'gat', mouth: 'firm' });
    g += crowd(238, 178, 2, 1.0, { colors: ['#2E3442', '#3A4352'] });
    g += '<path d="M40 152 h240" stroke="rgba(90,60,30,.14)" stroke-width="2"/>';
    return g;
  };

  /* ---------- 이중섭 (v1.6) ---------- */
  scenes.leejungseop1 = function () {
    var g = base('#DDE6C9');
    g += hills(88, '#A8B877', '#C2CE93');
    g += ground(120, '#C9B87C', { grass: true });
    g += sun(272, 38, 14, '#F2D06A');
    g += '<g><ellipse cx="196" cy="152" rx="42" ry="20" fill="#FFFDF7"/>' +
      '<ellipse cx="166" cy="140" rx="16" ry="13" fill="#FBF7EC"/>' +
      '<path d="M154 132 q-4 -10 2 -14" stroke="#E2D6BE" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M176 130 q6 -9 12 -2" stroke="#E2D6BE" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="170" y="166" width="5" height="16" fill="#E8E0CB"/><rect x="186" y="166" width="5" height="16" fill="#E8E0CB"/>' +
      '<rect x="208" y="166" width="5" height="16" fill="#E8E0CB"/><rect x="222" y="166" width="5" height="16" fill="#E8E0CB"/>' +
      '<circle cx="160" cy="140" r="2" fill="#3A322A"/><path d="M168 150 q6 5 12 1" stroke="#3A322A" stroke-width="1.4" fill="none"/>' +
      '<g opacity=".25"><ellipse cx="196" cy="176" rx="40" ry="6" fill="#3B2C1C"/></g></g>';
    g += '<path d="M0 148 h76" stroke="#8A6435" stroke-width="4"/>';
    g += '<path d="M8 138 v30 M30 138 v30 M52 138 v30 M72 138 v30" stroke="#A9793F" stroke-width="3"/>';
    g += '<path d="M0 138 h78 M0 156 h78" stroke="#C79A5C" stroke-width="2.4"/>';
    g += person(44, 158, 1.15, { robe: '#D8CBB4', hairStyle: 'bob', pants: '#6B5741', mouth: 'smile' });
    g += tree(288, 150, 1.5, '#8FB08C');
    return g;
  };
  scenes.leejungseop2 = function () {
    var g = room('#CFC3A6', '#8A6435', { night: true, wx: 24, wy: 24 });
    g += mats(48, 168, 120);
    g += '<rect x="196" y="40" width="84" height="70" rx="4" fill="#E8E0CB" stroke="#A9793F" stroke-width="2"/>';
    g += '<rect x="208" y="52" width="26" height="34" fill="#FFFDF7" stroke="#B9C2CE" stroke-width="1.2"/>';
    g += '<rect x="240" y="52" width="26" height="34" fill="#FFFDF7" stroke="#B9C2CE" stroke-width="1.2"/>';
    g += '<path d="M214 78 q7 -10 14 0z" fill="#8E7A4E"/><path d="M246 78 q7 -10 14 0z" fill="#8E7A4E"/>';
    g += '<circle cx="216" cy="60" r="4" fill="#D8C6A6"/><circle cx="248" cy="60" r="4" fill="#D8C6A6"/>';
    g += '<path d="M60 140 h64 l8 12 h-80z" fill="#8A6435"/>';
    g += '<rect x="86" y="128" width="22" height="12" fill="#EFDCB6"/>';
    g += candle(112, 108, 1.0);
    g += person(96, 168, 1.35, { robe: '#6E747E', pants: '#3A3F4A', mouth: 'sad' });
    g += '<path d="M78 136 q10 -8 18 -4" stroke="#8A5544" stroke-width="1.6" fill="none" opacity=".6"/>';
    return g;
  };
  scenes.leejungseop3 = function () {
    var g = base('#7A6448');
    g += '<rect y="118" width="320" height="72" fill="#8A6435"/>';
    g += '<path d="M0 118 h320" stroke="#6B4B2A" stroke-width="3"/>';
    g += '<path d="M20 118 v72 M100 118 v72 M180 118 v72 M260 118 v72" stroke="rgba(60,40,20,.18)" stroke-width="2"/>';
    g += '<rect x="86" y="76" width="148" height="40" rx="3" fill="#E4E7EA" stroke="#B9C2CE" stroke-width="2"/>';
    g += '<rect x="86" y="76" width="148" height="40" rx="3" fill="#F7F9FA" opacity=".35"/>';
    g += '<g stroke="#6E7A85" stroke-width="1.4" fill="none" opacity=".85">' +
      '<path d="M120 92 q10 -8 20 0 q-10 10 -20 0z"/><path d="M128 92 l-6 -6"/><circle cx="134" cy="90" r=".9" fill="#6E7A85"/>' +
      '<path d="M160 90 q8 -7 16 0 q-8 9 -16 0z"/><path d="M176 104 q6 -5 12 0"/><path d="M104 106 q8 -9 16 -2"/></g>';
    g += '<path d="M196 62 l14 26" stroke="#A9793F" stroke-width="5" stroke-linecap="round"/>';
    g += '<path d="M192 56 l10 8" stroke="#D8DEE4" stroke-width="2.4"/>';
    g += '<g opacity=".9"><ellipse cx="150" cy="118" rx="42" ry="7" fill="#3B2C1C" opacity=".25"/></g>';
    g += '<path d="M96 118 q14 -22 30 -18 q18 4 18 18z" fill="#D8C6A6"/>';
    g += '<path d="M150 118 q10 -24 28 -20 q20 4 20 20z" fill="#C9B18C"/>';
    return g;
  };
  scenes.leejungseop4 = function () {
    var g = base('#CFE6F2');
    g += cloud(66, 36, 0.9) + cloud(232, 30, 1.0);
    g += '<circle cx="270" cy="44" r="15" fill="#F6D98A" opacity=".9"/>';
    g += '<rect y="96" width="320" height="34" fill="#6E9EB0"/>';
    g += '<path d="M0 104 q40 -6 80 0 t80 0 t80 0 t80 0" stroke="#DFF1F4" stroke-width="2.4" fill="none" opacity=".7"/>';
    g += '<path d="M-20 190 q80 -46 200 -34 q90 10 160 -6 v40 H-20z" fill="#E4D2A6"/>';
    g += '<path d="M-10 186 q90 -40 200 -30 q80 8 140 -8" stroke="#C9B98E" stroke-width="4" fill="none" opacity=".7"/>';
    g += birds(176, 62, 1.1);
    /* 가족 네 명, 뒤에서 본 모습 */
    function back(x, y, s, robe, hair, kid) {
      var g2 = '<g><ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + (9 * s) + '" ry="' + (2.4 * s) + '" fill="#3B2C1C" opacity=".16"/>';
      g2 += '<path d="M' + (x - 8 * s) + ' ' + (y - 20 * s) + ' q' + (8 * s) + ' -' + (5 * s) + ' ' + (16 * s) + ' 0 l' + (3 * s) + ' ' + (20 * s) +
        ' q-' + (11 * s) + ' ' + (3 * s) + ' -' + (22 * s) + ' 0z" fill="' + robe + '"/>';
      if (!kid) {
        g2 += '<path d="M' + (x - 6 * s) + ' ' + (y - 20 * s) + ' l' + (6 * s) + ' -' + (12 * s) + ' l' + (6 * s) + ' ' + (12 * s) + 'z" fill="' + robe + '"/>';
      }
      g2 += '<circle cx="' + x + '" cy="' + (y - (kid ? 26 : 36) * s) + '" r="' + (6.4 * s) + '" fill="#2F2A33"/>';
      return g2 + '</g>';
    }
    g += back(112, 178, 1.3, '#8A6435', '#2F2A33');
    g += back(146, 174, 1.15, '#B4452F', '#2F2A33');
    g += back(178, 180, 0.95, '#5E7F84', '#2F2A33', true);
    g += back(198, 182, 0.8, '#C9973F', '#2F2A33', true);
    return g;
  };

  /* ---------- 셰익스피어 (v1.6) ---------- */
  scenes.shakespeare1 = function () {
    var g = base('#D9C9A6');
    g += '<rect x="0" y="30" width="86" height="98" fill="#E4D6B8"/>';
    g += '<rect x="234" y="24" width="86" height="104" fill="#E4D6B8"/>';
    g += '<path d="M0 30 h86 M234 24 h86" stroke="#8A6435" stroke-width="4"/>';
    g += '<path d="M14 44 h58 v20 h-58z" fill="#A8B8C4"/><path d="M248 40 h58 v22 h-58z" fill="#A8B8C4"/>';
    g += '<rect y="128" width="320" height="62" fill="#BCA87C"/>';
    g += '<path d="M0 128 h320" stroke="rgba(70,45,20,.16)" stroke-width="3"/>';
    g += '<rect x="88" y="118" width="132" height="10" fill="#8A6435"/>';
    g += '<rect x="96" y="128" width="8" height="30" fill="#6E5638"/><rect x="204" y="128" width="8" height="30" fill="#6E5638"/>';
    g += '<rect x="96" y="66" width="116" height="52" fill="#C79A5C" opacity=".45"/>';
    g += '<path d="M96 66 h116 v6 h-116z" fill="#8A6435"/>';
    g += '<g fill="#B4452F" opacity=".8"><path d="M100 66 q8 20 0 40 l6 0 q10 -20 0 -40z"/></g>';
    g += person(146, 118, 1.0, { robe: '#4E5A6B', mouth: 'smile' });
    g += person(176, 118, 0.95, { robe: '#8E5A6E', mouth: 'smile' });
    g += crowd(232, 168, 4, 1.0, { colors: ['#6E5638', '#4E7B5D', '#8A6435', '#3A4352'] });
    g += person(58, 174, 1.15, { robe: '#FFFDF7', pants: '#6B5741', hairStyle: 'bob', mouth: 'smile' });
    return g;
  };
  scenes.shakespeare2 = function () {
    var g = base('#5C4A38');
    g += '<rect y="0" width="320" height="30" fill="#43352A"/>';
    g += '<rect y="126" width="320" height="64" fill="#8A6435"/>';
    g += '<path d="M0 126 h320" stroke="#3A2C20" stroke-width="3"/>';
    g += '<rect x="22" y="34" width="12" height="92" fill="#3E3226"/><rect x="286" y="34" width="12" height="92" fill="#3E3226"/>';
    g += '<path d="M22 34 q138 -18 276 0" stroke="#3E3226" stroke-width="6" fill="none"/>';
    g += '<path d="M34 34 q-10 40 0 80" stroke="#8E2F2F" stroke-width="8" fill="none" opacity=".7"/>';
    g += lantern(268, 74, 1.0);
    g += '<rect x="120" y="112" width="80" height="8" rx="2" fill="#A9793F"/>';
    g += person(160, 138, 1.45, { robe: '#2E3442', pants: '#3A3F4A', hairStyle: 'wild', mouth: 'smile' });
    g += '<path d="M176 104 h18 v14 h-18z" fill="#F7E7C6" transform="rotate(-12 185 111)"/>';
    g += person(64, 168, 1.15, { robe: '#6B5741', pants: '#3A3F4A', mouth: 'smile' });
    g += person(240, 170, 1.2, { robe: '#8E5A6E', hairStyle: 'bob', mouth: 'smile' });
    g += person(288, 176, 1.0, { robe: '#4E7B5D', mouth: 'smile' });
    g += '<circle cx="60" cy="118" r="16" fill="#FFD98A" opacity=".12"/><circle cx="268" cy="84" r="20" fill="#FFD98A" opacity=".15"/>';
    return g;
  };
  scenes.shakespeare3 = function () {
    var g = base('#CFE6F2');
    g += cloud(58, 30, 0.9) + cloud(236, 26, 1.0);
    g += '<path d="M0 172 q42 -140 160 -150 q118 10 160 150z" fill="#B4915F"/>';
    g += '<path d="M22 166 q40 -120 138 -132 q98 12 138 132z" fill="#CBB183"/>';
    g += '<g fill="#8A6435">';
    for (var i = 0; i < 12; i++) {
      var a = Math.PI * (0.08 + i * 0.076);
      var r = 122;
      var x = 160 - Math.cos(a) * r * 0.92;
      var y = 168 - Math.sin(a) * r;
      g += '<rect x="' + r2(x - 8) + '" y="' + r2(y - 4) + '" width="16" height="8" rx="2"/>';
    }
    g += '</g>';
    g += '<path d="M96 168 h128" stroke="#8A6435" stroke-width="6"/>';
    g += '<rect x="102" y="140" width="116" height="28" fill="#A9793F"/>';
    g += '<path d="M102 140 h116" stroke="#6E5638" stroke-width="3"/>';
    g += person(132, 140, 0.9, { robe: '#B4452F', mouth: 'smile' });
    g += person(172, 140, 0.9, { robe: '#4E7B5D', mouth: 'smile' });
    g += crowd(160, 176, 7, 1.05, { colors: ['#6E5638', '#3A4352', '#8A6435', '#4E7B5D', '#8E5A6E'] });
    g += '<g fill="#8FB08C" opacity=".5"><rect x="286" y="150" width="34" height="40"/></g>';
    g += birds(276, 60, 1);
    return g;
  };
  scenes.shakespeare4 = function () {
    var g = base('#2A2230');
    g += '<path d="M0 0 h320 v26 q-160 16 -320 0z" fill="#7A2230"/>';
    g += '<path d="M0 26 q160 16 320 0 v8 q-160 16 -320 0z" fill="#8E2F2F" opacity=".85"/>';
    g += '<path d="M0 0 v190 h40 q-26 -96 0 -190z" fill="#7A2230" opacity=".9"/>';
    g += '<path d="M320 0 v190 h-40 q26 -96 0 -190z" fill="#7A2230" opacity=".9"/>';
    g += '<rect x="0" y="140" width="320" height="50" fill="#4A3826"/>';
    g += '<path d="M0 140 h320" stroke="#8A6435" stroke-width="3"/>';
    g += '<rect x="196" y="52" width="92" height="10" rx="3" fill="#C9A874"/>';
    g += '<rect x="196" y="62" width="92" height="46" fill="#B4915F"/>';
    g += '<path d="M196 62 h92 v46 h-92z" fill="none" stroke="#8A6435" stroke-width="3"/>';
    g += '<path d="M210 108 v20 M274 108 v20" stroke="#8A6435" stroke-width="4"/>';
    g += '<path d="M198 84 h88" stroke="#C9A874" stroke-width="4"/>';
    g += '<path d="M206 84 v22 M226 84 v22 M246 84 v22 M266 84 v22 M282 84 v22" stroke="#C9A874" stroke-width="3"/>';
    g += person(242, 108, 1.0, { robe: '#E4D6B8', hairStyle: 'bob', mouth: 'smile' });
    g += person(242, 142, 1.15, { robe: '#3A4352', pants: '#2A2A32', hairStyle: 'wild', mouth: 'sad' });
    g += '<path d="M258 120 q14 -18 26 -4" stroke="#D8C6A6" stroke-width="2.4" fill="none" opacity=".8"/>';
    g += '<circle cx="242" cy="60" r="52" fill="#FFD98A" opacity=".10"/>';
    g += '<g fill="#1A1620" opacity=".85"><circle cx="40" cy="176" r="12"/><circle cx="70" cy="182" r="13"/><circle cx="104" cy="176" r="11"/>' +
      '<circle cx="140" cy="184" r="12"/><circle cx="176" cy="178" r="11"/><circle cx="212" cy="186" r="12"/><circle cx="248" cy="180" r="11"/><circle cx="286" cy="186" r="12"/></g>';
    return g;
  };

  /* ---------- 루이 브라유 (v1.6) ---------- */
  scenes.braille1 = function () {
    var g = base('#D8C6A6');
    g += '<rect y="112" width="320" height="78" fill="#A9793F"/>';
    g += '<path d="M0 112 h320" stroke="#7A5A32" stroke-width="3"/>';
    g += '<rect x="0" y="18" width="74" height="94" fill="#CFE6F2"/>';
    g += '<path d="M0 18 h74 M0 18 v94 M74 18 v94" stroke="#8A6435" stroke-width="5" fill="none"/>';
    g += '<path d="M37 18 v94 M0 64 h74" stroke="#8A6435" stroke-width="3"/>';
    g += hills(96, '#9FBE8E', '#B9CE9F');
    g += '<rect x="150" y="112" width="150" height="12" fill="#8A6435"/>';
    g += '<rect x="158" y="124" width="12" height="56" fill="#6E5638"/><rect x="282" y="124" width="12" height="56" fill="#6E5638"/>';
    g += '<g stroke="#6E7A85" stroke-width="2.6" fill="none" opacity=".9">';
    for (var i = 0; i < 5; i++) g += '<path d="M' + (186 + i * 20) + ' 112 v-16"/>';
    g += '</g>';
    g += '<g fill="#5A4A38"><rect x="180" y="88" width="6" height="10" rx="2"/><rect x="200" y="84" width="6" height="14" rx="2"/>' +
      '<rect x="220" y="88" width="6" height="10" rx="2"/><rect x="240" y="82" width="6" height="16" rx="2"/><rect x="260" y="88" width="6" height="10" rx="2"/></g>';
    g += person(86, 178, 1.45, { robe: '#B8A177', pants: '#4A4038', beard: 'full', beardColor: '#5A4A38', mouth: 'firm' });
    g += person(140, 186, 0.95, { robe: '#E4D6B8', pants: '#8A6435', hairStyle: 'bob', mouth: 'smile' });
    g += '<path d="M132 158 q16 -18 34 -6" stroke="#D8C6A6" stroke-width="3" fill="none" opacity=".7"/>';
    return g;
  };
  scenes.braille2 = function () {
    var g = base('#D6CBB0');
    g += '<rect y="122" width="320" height="68" fill="#8A6435"/>';
    g += '<path d="M0 122 h320" stroke="#6B4B2A" stroke-width="3"/>';
    g += '<rect x="238" y="18" width="60" height="66" rx="26" fill="#CFE6F2"/>';
    g += '<path d="M238 18 h60 v66 h-60z" fill="none" stroke="#8A6435" stroke-width="4"/>';
    g += '<path d="M268 18 v66" stroke="#8A6435" stroke-width="3"/>';
    g += '<path d="M0 84 h320" stroke="rgba(90,60,30,.12)" stroke-width="2"/>';
    g += '<rect x="18" y="106" width="84" height="8" fill="#A9793F"/>';
    g += '<rect x="118" y="104" width="84" height="8" fill="#A9793F"/>';
    g += '<rect x="218" y="106" width="84" height="8" fill="#A9793F"/>';
    g += '<g fill="#EFDCB6" stroke="#B4915F" stroke-width="1.6">' +
      '<path d="M24 100 q18 -8 36 0 q-18 8 -36 0z"/><path d="M124 98 q18 -8 36 0 q-18 8 -36 0z"/><path d="M224 100 q18 -8 36 0 q-18 8 -36 0z"/></g>';
    g += '<g stroke="#B4915F" stroke-width="1.2" opacity=".7">' +
      '<path d="M30 96 q14 -4 28 0 M32 100 q12 4 24 0"/><path d="M130 94 q14 -4 28 0 M132 98 q12 4 24 0"/>' +
      '<path d="M230 96 q14 -4 28 0 M232 100 q12 4 24 0"/></g>';
    g += person(62, 172, 1.0, { robe: '#5E7F84', pants: '#3A3F4A', hairStyle: 'bob' });
    g += person(160, 168, 1.0, { robe: '#5E7F84', pants: '#3A3F4A', hairStyle: 'bob' });
    g += person(262, 174, 1.0, { robe: '#5E7F84', pants: '#3A3F4A', hairStyle: 'bob' });
    g += person(212, 148, 1.35, { robe: '#2E3442', pants: '#3A3F4A', mouth: 'smile' });
    return g;
  };
  scenes.braille3 = function () {
    var g = base('#4A3A2E');
    g += room('#5E4A38', '#3A2C20', { night: true, wx: 24, wy: 20 });
    g += '<rect x="70" y="118" width="180" height="12" rx="3" fill="#8A6435"/>';
    g += '<rect x="82" y="130" width="10" height="40" fill="#6B4B2A"/><rect x="228" y="130" width="10" height="40" fill="#6B4B2A"/>';
    g += '<rect x="104" y="80" width="118" height="38" rx="3" fill="#F2EEE0" transform="rotate(-3 163 99)"/>';
    g += '<g fill="#8A7B62" opacity=".9">';
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 8; c++) {
        g += '<circle cx="' + (114 + c * 13 + (r % 2) * 2) + '" cy="' + (88 + r * 8) + '" r="1.6"/>';
      }
    }
    g += '</g>';
    g += '<rect x="100" y="76" width="126" height="6" rx="2" fill="#B9C2CE" transform="rotate(-3 163 79)"/>';
    g += candle(64, 96, 1.2);
    g += person(200, 172, 1.35, { robe: '#E4D6B8', pants: '#6B4B2A', mouth: 'smile' });
    g += '<path d="M176 128 l-14 20" stroke="#C9B18C" stroke-width="6" stroke-linecap="round"/>';
    return g;
  };
  scenes.braille4 = function () {
    var g = base('#E4DCC4');
    g += '<rect y="124" width="320" height="66" fill="#8A6435"/>';
    g += '<path d="M0 124 h320" stroke="#6B4B2A" stroke-width="3"/>';
    g += '<rect x="246" y="14" width="58" height="84" rx="26" fill="#CFE6F2"/>';
    g += '<path d="M246 14 h58 v84 h-58z" fill="none" stroke="#8A6435" stroke-width="4"/>';
    g += '<rect x="14" y="14" width="50" height="84" rx="22" fill="#CFE6F2"/>';
    g += '<path d="M14 14 h50 v84 h-50z" fill="none" stroke="#8A6435" stroke-width="4"/>';
    g += '<path d="M252 20 l-4 70 M298 20 l-4 70" stroke="#FFF6D8" stroke-width="10" opacity=".35"/>';
    g += '<rect x="18" y="106" width="84" height="8" fill="#A9793F"/>';
    g += '<rect x="112" y="106" width="84" height="8" fill="#A9793F"/>';
    g += '<rect x="206" y="106" width="84" height="8" fill="#A9793F"/>';
    g += '<g fill="#F7F9FA" stroke="#B9C2CE" stroke-width="1.4">' +
      '<rect x="34" y="92" width="24" height="14" rx="2"/><rect x="128" y="92" width="24" height="14" rx="2"/><rect x="222" y="92" width="24" height="14" rx="2"/></g>';
    g += '<g fill="#8A7B62" opacity=".8">';
    for (var i = 0; i < 4; i++) g += '<circle cx="' + (38 + i * 5) + '" cy="98" r="1.2"/>' + '<circle cx="' + (132 + i * 5) + '" cy="98" r="1.2"/>';
    g += '</g>';
    g += person(66, 172, 1.05, { robe: '#5E7F84', pants: '#3A3F4A', hairStyle: 'bob', mouth: 'smile' });
    g += person(160, 168, 1.0, { robe: '#8E5A6E', pants: '#3A3F4A', hairStyle: 'bob', mouth: 'smile' });
    g += person(252, 174, 1.05, { robe: '#4E7B5D', pants: '#3A3F4A', hairStyle: 'bob', mouth: 'smile' });
    return g;
  };

  /* ---------- 장면 마무리: 종이 비네트 ---------- */
  function finish(inner) {
    return inner +
      '<defs><radialGradient id="heroVig" cx="50%" cy="44%" r="72%">' +
      '<stop offset="60%" stop-color="#2A1C0C" stop-opacity="0"/>' +
      '<stop offset="100%" stop-color="#2A1C0C" stop-opacity=".16"/></radialGradient></defs>' +
      '<rect width="320" height="190" fill="url(#heroVig)"/>';
  }
  var scenesOut = {};
  Object.keys(scenes).forEach(function (k) {
    scenesOut[k] = function () { return finish(scenes[k]()); };
  });

  /* ---------- export ---------- */
  window.HERO_ART = {
    scenes: scenesOut,
    /* 테스트·검증용 */
    keys: function () { return { scenes: Object.keys(scenes) }; }
  };
})();
