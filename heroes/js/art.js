/* ============================================================
   위인탐험대 — 4컷 에피소드 장면 SVG (64컷)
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
     에피소드 장면 64컷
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
