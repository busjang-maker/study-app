/* ============================================================
   과학탐험대 — SVG 실험 장면 라이브러리
   외부 이미지 없이 장면마다 깔끔한 벡터 그림을 그립니다.
   각 함수는 <svg viewBox="0 0 320 190"> 안에 들어갈 내부 마크업을 돌려줍니다.
   ============================================================ */
(function () {
  'use strict';
  var A = window.SCI_ART = window.SCI_ART || {};

  var C = {
    ink: '#25455A', sub: '#63808F', line: '#BCD8E8',
    glass: '#EDF9FF', glassS: '#A8D5EC',
    water: '#7CC6F1', waterD: '#4FAEE3', waterL: '#CFEBFB',
    ice: '#DEF4FF', iceS: '#8FCDEA',
    wood: '#EDCC9F', woodD: '#D3A977',
    leaf: '#4FC08D', leafD: '#2E9C6E', leafL: '#A8E6C8',
    soil: '#CB9F72', soilD: '#AE855B',
    sun: '#FFD155', sunD: '#F3B01C',
    red: '#F2705B', redD: '#D9543F', blue: '#3D86E8', blueD: '#2C69C2',
    purple: '#8A6BE0', mint: '#41C4B0', mintD: '#2AA695',
    warm: '#F98E6B', cool: '#63B8F0', gold: '#F2B233',
    skin: '#FFDCC0', skinD: '#E8B894', hair: '#4A3A33',
    night: '#263A57', gray: '#8FA4B2', white: '#FFFFFF'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 10) + '" font-weight="' + (o.w || 700) +
      '" fill="' + (o.c || C.sub) + '" text-anchor="' + (o.a || 'middle') + '"' +
      (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' + esc(s) + '</text>';
  }
  function rect(x, y, w, h, f, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 4 : o.r) +
      '" fill="' + f + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.6) + '"' : '') +
      (o.op ? ' opacity="' + o.op + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '/>';
  }
  function circ(cx, cy, r, f, o) {
    o = o || {};
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' +
      (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.6) + '"' : '') +
      (o.op ? ' opacity="' + o.op + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '/>';
  }
  function ell(cx, cy, rx, ry, f, o) {
    o = o || {};
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f +
      '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.6) + '"' : '') +
      (o.op ? ' opacity="' + o.op + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '/>';
  }
  function pth(d, f, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + f + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.6) + '"' : '') +
      (o.lc ? ' stroke-linecap="round"' : '') + (o.lj ? ' stroke-linejoin="round"' : '') +
      (o.op ? ' opacity="' + o.op + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '/>';
  }
  function line(x1, y1, x2, y2, s, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (s || C.line) +
      '" stroke-width="' + (o.sw || 2) + '"' + (o.lc ? ' stroke-linecap="round"' : '') +
      (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '/>';
  }
  function arrow(x1, y1, x2, y2, s, o) {
    o = o || {};
    var ang = Math.atan2(y2 - y1, x2 - x1), len = 7;
    var hx = x2 - Math.cos(ang) * len, hy = y2 - Math.sin(ang) * len;
    var p1x = hx + Math.cos(ang + 1.9) * len, p1y = hy + Math.sin(ang + 1.9) * len;
    var p2x = hx + Math.cos(ang - 1.9) * len, p2y = hy + Math.sin(ang - 1.9) * len;
    return line(x1, y1, x2 - Math.cos(ang) * len * 0.6, y2 - Math.sin(ang) * len * 0.6, s, o) +
      pth('M' + x2 + ' ' + y2 + 'L' + p1x.toFixed(1) + ' ' + p1y.toFixed(1) + 'L' + p2x.toFixed(1) + ' ' + p2y.toFixed(1) + 'Z', s,
        o.op ? { op: o.op } : null);
  }
  function ground(y, color) {
    y = y || 150;
    return rect(0, y, 320, 190 - y, color || '#E6F3EC', { r: 0 }) +
      line(0, y + 1, 320, y + 1, '#CBE5D8', { sw: 2 });
  }
  function glassCup(x, y, w, h, waterH, o) {
    o = o || {};
    var wr = w - 7, wh = Math.max(0, Math.min(h - 8, waterH));
    var s = '';
    s += pth('M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w - 5) + ' ' + (y + h) +
      ' L' + (x + 5) + ' ' + (y + h) + ' Z', C.glass, { s: C.glassS, sw: 1.8, lj: 1 });
    if (wh > 0) {
      s += pth('M' + (x + 3.2) + ' ' + (y + 4) + ' L' + (x + wr + 0.8) + ' ' + (y + 4) + ' L' + (x + wr - 1.8) + ' ' + (y + 4 + wh) +
        ' L' + (x + 5) + ' ' + (y + 4 + wh) + ' Z', o.color || C.water, { op: 0.95 });
      s += ell(x + w / 2, y + 4 + wh, wr / 2 - 1.5, 2.4, o.colorL || C.waterL, { op: .9 });
    }
    s += line(x + 4, y + 3, x + w - 4, y + 3, C.glassS, { sw: 2.4, lc: 1 });
    return s;
  }
  function starShape(x, y, r, color, op) {
    return pth('M' + x + ' ' + (y - r) + 'Q' + (x + r * .2) + ' ' + (y - r * .2) + ' ' + (x + r) + ' ' + y +
      'Q' + (x + r * .2) + ' ' + (y + r * .2) + ' ' + x + ' ' + (y + r) +
      'Q' + (x - r * .2) + ' ' + (y + r * .2) + ' ' + (x - r) + ' ' + y +
      'Q' + (x - r * .2) + ' ' + (y - r * .2) + ' ' + x + ' ' + (y - r) + 'Z', color || C.gold, { op: op == null ? 1 : op });
  }

  /* ---------- 공용 그림 ---------- */
  function hand(x, y, s, rot) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    g += rect(-19, -20, 38, 28, C.skin, { r: 11, s: C.skinD, sw: 1.2 });
    g += rect(-17, 2, 9, 23, C.skin, { r: 4.5, s: C.skinD, sw: 1 });
    g += rect(-5.5, 4, 9, 25, C.skin, { r: 4.5, s: C.skinD, sw: 1 });
    g += rect(6.5, 3, 9, 23, C.skin, { r: 4.5, s: C.skinD, sw: 1 });
    g += rect(16.5, -1, 8.5, 20, C.skin, { r: 4.2, s: C.skinD, sw: 1 });
    g += pth('M-19 -8 q-13 5 -9 18 q3 8 11 4', C.skin, { s: C.skinD, sw: 1.1 });
    g += '</g>';
    return g;
  }
  function ear(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      ell(0, 0, 12, 17, C.skin, { s: C.skinD, sw: 1.6 }) +
      pth('M-2 -7 q9 1 9 9 q0 8 -9 8', 'none', { s: C.skinD, sw: 2, lc: 1 }) +
      pth('M-1 10 q-5 2 -4 6 q2 4 6 2', 'none', { s: C.skinD, sw: 1.6, lc: 1 }) + '</g>';
  }
  function cloud(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      pth('M-26 8 q-2 -9 8 -11 q3 -10 14 -7 q8 -5 14 3 q11 0 10 9 q0 6 -7 6 H-19 q-7 0 -7 -6z', '#DCEBF5', { s: '#B9CFDB', sw: 1.4 }) + '</g>';
  }
  function fish(x, y, s, color) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      pth('M-12 0 q12 -11 26 0 q-14 11 -26 0z', color || '#F2A65A', { s: '#D9822B', sw: 1.2 }) +
      pth('M12 0 l9 -7 l0 14z', color || '#F2A65A', { s: '#D9822B', sw: 1.2 }) +
      circ(-6, -1.5, 1.7, C.ink) + '</g>';
  }
  function frog(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      ell(0, 4, 15, 10, '#6FC96F', { s: '#4E9E4E', sw: 1.3 }) +
      circ(-7, -6, 5.4, '#6FC96F', { s: '#4E9E4E', sw: 1.2 }) +
      circ(7, -6, 5.4, '#6FC96F', { s: '#4E9E4E', sw: 1.2 }) +
      circ(-7, -6, 2.4, C.white) + circ(7, -6, 2.4, C.white) +
      circ(-7, -6, 1.2, C.ink) + circ(7, -6, 1.2, C.ink) +
      pth('M-14 10 q-6 4 -2 7 M14 10 q6 4 2 7', 'none', { s: '#4E9E4E', sw: 2.4, lc: 1 }) + '</g>';
  }
  function barMagnet(x, y, w, h, o) {
    o = o || {};
    var lc = o.left || C.blue, rc = o.right || C.red;
    var s = '';
    s += rect(x, y, w / 2, h, lc, { r: 4 });
    s += rect(x + w / 2, y, w / 2, h, rc, { r: 4 });
    s += rect(x + w / 2 - 2.5, y, 5, h, '#FFFFFF', { op: .22 });
    s += txt(x + w * .17, y + h * .69, o.flip ? 'S' : 'N', { fs: 12, c: '#fff', w: 900 });
    s += txt(x + w * .83, y + h * .69, o.flip ? 'N' : 'S', { fs: 12, c: '#fff', w: 900 });
    return s;
  }
  function jar(x, y, w, h, fill) {
    var s = '';
    s += rect(x, y + 12, w, h - 12, fill || '#F4FCFF', { r: 9, s: C.glassS, sw: 1.8 });
    s += rect(x + w / 2 - 10, y + 1, 20, 13, fill || '#F4FCFF', { s: C.glassS, sw: 1.8, r: 3 });
    s += rect(x + w / 2 - 14, y - 7, 28, 9, '#DCEBF5', { r: 3, s: '#B9CFDB', sw: 1.1 });
    s += line(x + 4, y + 14, x + w - 4, y + 14, '#D6E9F4', { sw: 1.4 });
    return s;
  }
  function brickWall(x, y, w, h) {
    var s = rect(x, y, w, h, '#D7E2E9', { r: 2, s: '#B9C9D4', sw: 1.2 });
    for (var r = 1; r * 16 < h; r++) {
      s += line(x, y + r * 16, x + w, y + r * 16, '#C2D1DB', { sw: 1 });
      for (var k = 0; k < 2; k++) {
        var bx = x + (r % 2 ? w * .5 : w * .25) + k * w * .5;
        if (bx < x + w - 4) s += line(bx, y + (r - 1) * 16, bx, y + r * 16, '#C2D1DB', { sw: 1 });
      }
    }
    return s;
  }
  function thermometer(x, y, h, pct, color, label) {
    var s = '';
    s += rect(x - 5, y, 10, h, '#FFFFFF', { r: 5, s: '#B3CBD8', sw: 1.4 });
    s += circ(x, y + h + 7, 9, color, { s: '#93A6B2', sw: 1.1 });
    s += rect(x - 2.4, y + h - (h - 16) * pct, 4.8, (h - 16) * pct + 4, color, { r: 2.4 });
    for (var i = 1; i < 6; i++) s += line(x + 6.5, y + i * (h / 6), x + 10.5, y + i * (h / 6), '#B3CBD8', { sw: 1 });
    if (label) s += txt(x, y - 8, label, { fs: 9.5, c: C.ink });
    return s;
  }
  function paperclip(x, y, s, rot) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      pth('M-7 6 v-11 a5 5 0 0 1 10 0 v9 a3 3 0 0 1-6 0 v-7', 'none', { s: '#8FA9BC', sw: 2.4, lc: 1 }) + '</g>';
  }
  function tori(x, y, s, mood) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    g += ell(0, 26, 18, 4, '#2E5D54', { op: .18 });
    g += circ(0, 8, 20, C.mint, { s: C.mintD, sw: 2 });
    g += pth('M0 -12 q-7 -12 2 -18 q2 8 9 9 q-3 7 -11 9z', C.leafD);
    g += circ(2, -28, 2.4, C.leaf);
    g += circ(0, 6, 12, '#DFFBF4', { op: .95 });
    g += circ(-6.5, 5, 6, '#FFFFFF');
    g += circ(6.5, 5, 6, '#FFFFFF');
    if (mood === 'cheer') {
      g += pth('M-9 4 q2.6 -3.4 5.2 0', 'none', { s: C.ink, sw: 2, lc: 1 });
      g += pth('M3.8 4 q2.6 -3.4 5.2 0', 'none', { s: C.ink, sw: 2, lc: 1 });
    } else {
      g += circ(-6.2, 5.4, 2.9, C.ink);
      g += circ(6.8, 5.4, 2.9, C.ink);
      g += circ(-5.2, 4.2, 1, '#fff');
      g += circ(7.8, 4.2, 1, '#fff');
    }
    g += pth('M-3.4 11 q3.4 3.4 6.8 0', 'none', { s: C.ink, sw: 1.8, lc: 1 });
    g += circ(-11, 11, 2.6, '#FFB8C6', { op: .7 });
    g += circ(11, 11, 2.6, '#FFB8C6', { op: .7 });
    g += '</g>';
    return g;
  }

  /* ============================================================
     1. 물질의 상태
     ============================================================ */
  A.states = function (v) {
    var s = '';
    if (v === 'intro') {
      s += ground(152);
      s += ell(62, 152, 34, 6, '#CFE3D9');
      s += rect(42, 112, 42, 38, C.ice, { r: 8, s: C.iceS, sw: 2 });
      s += pth('M50 122 l10 -4', 'none', { s: '#FFFFFF', sw: 3, lc: 1, op: .9 });
      s += glassCup(134, 96, 46, 54, 34);
      s += ell(238, 74, 27, 33, '#A8E3D2', { s: '#75CBB5', sw: 2 });
      s += pth('M232 100 l6 7 l6 -7', '#75CBB5');
      s += pth('M238 108 q10 14 -2 24 q-8 6 -3 12', 'none', { s: '#8FAE9F', sw: 1.6, lc: 1 });
      s += txt(62, 172, '고체', { fs: 11, c: C.ink });
      s += txt(157, 172, '액체', { fs: 11, c: C.ink });
      s += txt(238, 172, '기체', { fs: 11, c: C.ink });
      s += tori(292, 114, .9);
    } else if (v === 'solid') {
      s += ground(154);
      s += rect(106, 80, 108, 70, C.ice, { r: 10, s: C.iceS, sw: 2.4 });
      s += pth('M116 90 l26 -6 M116 106 h20 M116 122 l14 -4', 'none', { s: '#FFFFFF', sw: 3.2, lc: 1, op: .85 });
      s += rect(102, 76, 116, 78, 'none', { r: 12, s: '#7FBEDC', sw: 1.4, op: .7 });
      s += hand(160, 54, 1.02, 0);
      s += arrow(232, 62, 232, 92, C.red, { sw: 2.4 });
      s += txt(240, 104, '꾹', { fs: 11, c: C.redD, a: 'start' });
      s += txt(246, 74, '', {});
      s += txt(160, 172, '눌러도 모양과 부피가 그대로예요', { fs: 10, c: C.ink });
      s += txt(160, 60, '', {});
    } else if (v === 'liquid') {
      s += ground(154);
      s += glassCup(36, 88, 46, 62, 44);
      s += pth('M86 96 q30 6 46 18', 'none', { s: C.waterD, sw: 7, lc: 1, op: .85 });
      s += ell(126, 118, 3, 4, C.waterD, { op: .9 });
      s += ell(134, 124, 2.4, 3.2, C.waterD, { op: .8 });
      s += pth('M160 112 h98 v30 q0 8 -8 8 h-82 q-8 0 -8 -8z', C.glass, { s: C.glassS, sw: 1.8, lj: 1 });
      s += pth('M164 124 h90 v18 q0 6 -6 6 h-78 q-6 0 -6 -6z', C.water);
      s += ell(209, 124, 44, 2.6, C.waterL, { op: .9 });
      s += txt(59, 172, '모양은 변해요', { fs: 9.6, c: C.red });
      s += txt(209, 172, '부피는 그대로', { fs: 9.6, c: C.blueD });
      s += circ(139, 100, 11, '#FFFFFF', { s: C.line, sw: 1.2 });
      s += txt(139, 104, '=', { fs: 12, c: C.sub, w: 900 });
    } else if (v === 'gas') {
      s += ground(154);
      s += ell(108, 150, 26, 5, '#CFE3D9');
      s += ell(108, 84, 40, 46, '#A8E3D2', { s: '#6FC7B2', sw: 2.4, cls: 'fx-balloon' });
      s += pth('M100 128 l8 9 l8 -9', '#6FC7B2');
      s += pth('M108 137 q12 16 -2 24', 'none', { s: '#93B3A6', sw: 1.6, lc: 1 });
      s += arrow(150, 72, 178, 58, C.mintD, { sw: 1.8 });
      s += arrow(150, 96, 178, 108, C.mintD, { sw: 1.8 });
      s += arrow(66, 70, 40, 56, C.mintD, { sw: 1.8 });
      s += arrow(66, 96, 40, 110, C.mintD, { sw: 1.8 });
      s += txt(108, 26, '기체', { fs: 10.5, c: C.ink });
      s += rect(198, 88, 90, 58, '#F7FCFF', { r: 9, s: C.glassS, sw: 1.8 });
      for (var i = 0; i < 15; i++) {
        var gx = 208 + (i % 5) * 16 + (i > 9 ? 8 : 0), gy = 100 + Math.floor(i / 5) * 16;
        s += circ(gx, gy, 2, C.mintD, { op: .55, cls: 'fx-dot' });
      }
      s += txt(243, 166, '빈 공간을 가득 채워요', { fs: 9, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     2. 자석의 이용
     ============================================================ */
  A.magnet = function (v) {
    var s = '';
    if (v === 'attract') {
      s += ground(152);
      s += '<g transform="rotate(-7 152 96)">' + barMagnet(100, 82, 104, 30) + '</g>';
      s += paperclip(86, 66, .9, -22);
      s += paperclip(106, 56, .85, 8);
      s += paperclip(206, 62, .9, 24);
      s += paperclip(224, 84, .85, -8);
      s += txt(152, 48, '철 클립만 붙어요', { fs: 10, c: C.blueD });
      s += rect(30, 138, 48, 5, C.wood, { r: 2.5 });
      s += rect(38, 124, 32, 14, '#DCC9A9', { r: 3, s: '#C2AC8A', sw: 1 });
      s += pth('M76 128 l12 6', C.woodD);
      s += glassCup(238, 124, 30, 22, 12);
      s += txt(160, 180, '나무·유리는 붙지 않아요', { fs: 9.2, c: C.sub });
    } else if (v === 'poles') {
      s += txt(160, 28, '같은 극 → 서로 밀어내요', { fs: 10.2, c: C.redD });
      s += barMagnet(52, 42, 78, 26, { flip: true });
      s += barMagnet(190, 42, 78, 26);
      s += arrow(136, 36, 108, 36, C.red, { sw: 2 });
      s += arrow(184, 36, 212, 36, C.red, { sw: 2 });
      s += txt(160, 100, '다른 극 → 서로 끌어당겨요', { fs: 10.2, c: C.blueD });
      s += barMagnet(52, 114, 78, 26);
      s += barMagnet(190, 114, 78, 26, { right: C.red, left: C.red });
      s += arrow(122, 156, 146, 156, C.blueD, { sw: 2 });
      s += arrow(198, 156, 174, 156, C.blueD, { sw: 2 });
      s += txt(160, 182, 'N극과 S극이 마주 봐요', { fs: 9, c: C.sub });
    } else if (v === 'magnetize') {
      s += ground(158);
      s += barMagnet(64, 46, 92, 24);
      s += arrow(104, 82, 152, 82, C.blueD, { sw: 2.2 });
      s += txt(128, 100, '한 방향으로 문질러요', { fs: 9, c: C.sub });
      s += pth('M96 118 h126 l14 8 l-14 8 H96z', '#C3CED6', { s: '#96A9B5', sw: 1.6, lj: 1 });
      s += txt(158, 133, '못', { fs: 9, c: '#4A5C68' });
      s += txt(90, 112, 'S', { fs: 10.5, c: C.redD, a: 'end' });
      s += txt(234, 112, 'N', { fs: 10.5, c: C.blueD, a: 'start' });
      s += paperclip(240, 130, 1, 90);
      s += paperclip(240, 143, .9, 90);
      s += txt(160, 178, '못이 자석이 되었어요', { fs: 10, c: C.blueD });
    } else if (v === 'gap') {
      s += rect(38, 76, 244, 9, '#FFFDF7', { r: 3, s: '#E0D6C2', sw: 1.5 });
      s += txt(286, 72, '종이', { fs: 9, c: C.sub, a: 'end' });
      s += barMagnet(118, 106, 84, 26);
      s += paperclip(160, 56, 1, 0);
      s += arrow(188, 56, 218, 56, C.blueD, { sw: 1.6, d: '3 3' });
      s += pth('M126 106 q34 -34 68 0', 'none', { s: C.blue, sw: 1.4, d: '4 4', op: .75 });
      s += pth('M138 106 q22 -22 44 0', 'none', { s: C.blue, sw: 1.4, d: '4 4', op: .75 });
      s += txt(160, 148, '자석의 힘이 종이를 지나요', { fs: 9.5, c: C.ink });
      s += txt(160, 176, '종이 위 클립이 따라와요', { fs: 9.5, c: C.blueD });
    }
    return s;
  };

  /* ============================================================
     3. 소리의 성질
     ============================================================ */
  function drum(x, y, w, h) {
    var s = '';
    s += pth('M' + x + ' ' + y + ' h' + w + ' v' + (h - 14) + ' q0 14 -' + (w / 2) + ' 14 q-' + (w / 2) + ' 0 -' + (w / 2) + ' -14z', '#F0C98A', { s: '#D8A967', sw: 1.6, lj: 1 });
    s += pth('M' + x + ' ' + y + ' h' + w, 'none', { s: '#C98F4E', sw: 3 });
    s += ell(x + w / 2, y, w / 2, 7, '#FFF4E0', { s: '#D8A967', sw: 2 });
    s += line(x + 8, y + 12, x + 8, y + h - 16, '#D8A967', { sw: 1.4 });
    s += line(x + w - 8, y + 12, x + w - 8, y + h - 16, '#D8A967', { sw: 1.4 });
    return s;
  }
  A.sound = function (v) {
    var s = '';
    if (v === 'drum') {
      s += ground(156);
      s += drum(96, 88, 128, 54);
      s += line(196, 34, 146, 78, C.wood, { sw: 4, lc: 1 });
      s += circ(200, 32, 4, C.woodD);
      s += pth('M78 96 q-12 12 0 24', 'none', { s: C.mintD, sw: 2, lc: 1 });
      s += pth('M62 88 q-18 20 0 40', 'none', { s: C.mintD, sw: 2, lc: 1, op: .6 });
      s += pth('M242 96 q12 12 0 24', 'none', { s: C.mintD, sw: 2, lc: 1 });
      s += pth('M258 88 q18 20 0 40', 'none', { s: C.mintD, sw: 2, lc: 1, op: .6 });
      s += txt(160, 174, '쿵! 소리가 나요', { fs: 11, c: C.ink });
    } else if (v === 'rice') {
      s += ground(156);
      s += drum(96, 100, 128, 50);
      s += line(196, 40, 146, 90, C.wood, { sw: 4, lc: 1 });
      s += ell(140, 92, 5, 3, '#FFFFFF', { s: '#D9CBB4', sw: 1, cls: 'fx-rice' });
      s += ell(160, 84, 5, 3, '#FFFFFF', { s: '#D9CBB4', sw: 1, cls: 'fx-rice2' });
      s += ell(178, 90, 5, 3, '#FFFFFF', { s: '#D9CBB4', sw: 1, cls: 'fx-rice3' });
      s += ell(150, 70, 5, 3, '#FFFFFF', { s: '#D9CBB4', sw: 1, cls: 'fx-rice2' });
      s += txt(160, 172, '쌀알이 펄쩍!', { fs: 11, c: C.ink });
      s += txt(252, 58, '북의 떨림', { fs: 9, c: C.mintD });
      s += line(214, 62, 186, 88, C.mintD, { sw: 1, d: '3 3' });
    } else if (v === 'travel') {
      s += rect(24, 72, 54, 66, '#4A5C68', { r: 9 });
      s += circ(51, 94, 13, '#8FA9BC');
      s += circ(51, 94, 5, '#3A4A54');
      s += circ(51, 120, 8, '#8FA9BC');
      s += pth('M86 90 q16 10 0 20', 'none', { s: C.mintD, sw: 2.2, lc: 1 });
      s += pth('M94 80 q30 20 0 40', 'none', { s: C.mintD, sw: 2.2, lc: 1, op: .75 });
      s += pth('M102 70 q44 30 0 60', 'none', { s: C.mintD, sw: 2.2, lc: 1, op: .5 });
      for (var i = 0; i < 8; i++) s += circ(122 + i * 13, 94 + (i % 2 ? 14 : -8), 2.2, C.mintD, { op: .4 });
      s += txt(146, 50, '공기가 떨려요', { fs: 9, c: C.mintD });
      s += ear(248, 96, 1.25);
      s += txt(248, 130, '귀', { fs: 9, c: C.sub });
      s += txt(160, 174, '소리가 귀까지 전달돼요', { fs: 10, c: C.ink });
    } else if (v === 'pitch') {
      s += line(108, 34, 108, 152, C.line, { sw: 1, d: '4 4' });
      s += drum(24, 86, 62, 40);
      s += line(88, 50, 60, 78, C.wood, { sw: 3, lc: 1 });
      s += pth('M14 88 q-8 12 0 24', 'none', { s: C.mintD, sw: 2, lc: 1 });
      s += pth('M6 80 q-12 20 0 40', 'none', { s: C.mintD, sw: 2, lc: 1, op: .55 });
      s += txt(55, 152, '세게 치면 큰 소리', { fs: 9.2, c: C.ink });
      s += rect(146, 62, 7, 78, C.wood, { r: 3 });
      s += rect(272, 62, 7, 78, C.wood, { r: 3 });
      s += line(153, 84, 272, 84, '#CBD8E1', { sw: 4, lc: 1 });
      s += line(153, 108, 272, 108, '#7C8F9C', { sw: 4, lc: 1 });
      s += line(153, 84, 272, 84, C.red, { sw: 1.4, lc: 1, d: '5 4' });
      s += arrow(211, 82, 211, 68, C.red, { sw: 1.4 });
      s += txt(216, 58, '팽팽', { fs: 9, c: C.redD });
      s += txt(212, 152, '팽팽하면 높은 소리', { fs: 9.2, c: C.ink });
      s += txt(212, 168, '느슨하면 낮은 소리', { fs: 9, c: C.sub });
    }
    return s;
  };

  /* ============================================================
     4. 동물의 한살이 (배추흰나비)
     ============================================================ */
  function leaf(x, y, s, rot) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      pth('M0 0 q26 -18 52 0 q-26 18 -52 0z', C.leaf, { s: C.leafD, sw: 1.6 }) +
      pth('M2 0 h48', 'none', { s: C.leafD, sw: 1.4, lc: 1 }) +
      pth('M14 0 l8 -7 M26 0 l8 -7 M20 0 l8 7 M32 0 l8 7', 'none', { s: C.leafD, sw: 1, op: .6 }) + '</g>';
  }
  A.butterfly = function (v) {
    var s = '';
    if (v === 'egg') {
      s += ground(158);
      s += pth('M0 152 q40 -32 96 -24 q-14 -30 18 -44 q22 -10 44 6', 'none', { s: C.leafD, sw: 3, lc: 1 });
      s += leaf(112, 98, 1.5, -8);
      s += ell(146, 86, 2.6, 3.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += ell(152, 82, 2.6, 3.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += ell(149, 92, 2.6, 3.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += circ(212, 72, 27, '#FFFFFF', { s: '#9EC6D8', sw: 2, op: .92 });
      s += line(230, 90, 246, 108, '#9EC6D8', { sw: 4, lc: 1 });
      s += ell(206, 66, 3.4, 4.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += ell(216, 62, 3.4, 4.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += ell(212, 78, 3.4, 4.4, '#F6E27A', { s: '#D8BE45', sw: 1 });
      s += line(186, 58, 196, 62, C.sub, { sw: 1, d: '3 3' });
      s += txt(176, 52, '알', { fs: 9.5, c: C.sub, a: 'end' });
      s += txt(160, 176, '배추 잎에 붙은 작은 알', { fs: 10, c: C.ink });
    } else if (v === 'larva') {
      s += ground(158);
      s += leaf(88, 122, 1.95, 4);
      s += circ(126, 103, 2.5, '#2E7A56', { op: .4 }) + circ(146, 97, 2, '#2E7A56', { op: .4 });
      var cx = 118;
      s += pth('M' + (cx - 30) + ' 112 q14 -18 30 -6 q16 -12 30 4', 'none', { s: C.leafD, sw: 3.2, lc: 1 });
      for (var i = 0; i < 6; i++) {
        s += circ(cx - 26 + i * 10, 108 - (i % 2) * 2, 7, '#B7DFA0', { s: '#8CBF72', sw: 1.2 });
      }
      s += circ(cx - 32, 108, 8, '#C8E9B2', { s: '#8CBF72', sw: 1.2 });
      s += circ(cx - 35, 106, 1.4, C.ink);
      s += circ(cx - 35, 112, 1.4, '#F2A6A6');
      s += pth('M' + (cx + 20) + ' 100 l8 -6 M' + (cx + 20) + ' 114 l8 6', 'none', { s: '#8CBF72', sw: 1.2 });
      s += txt(160, 176, '애벌레는 잎을 먹고 자라요', { fs: 10, c: C.ink });
      s += txt(244, 80, '허물을 벗으며 쑥쑥', { fs: 9, c: C.leafD });
      s += arrow(244, 86, 236, 102, C.leafD, { sw: 1.2 });
    } else if (v === 'pupa') {
      s += ground(158);
      s += pth('M72 22 q28 42 42 72 M212 20 q-12 36 4 64', 'none', { s: C.woodD, sw: 3, lc: 1 });
      s += line(72, 40, 212, 32, C.wood, { sw: 4, lc: 1 });
      s += line(162, 32, 162, 54, '#8FA9BC', { sw: 1.4 });
      s += pth('M162 54 q-18 14 -12 40 q6 26 12 30 q6 -4 12 -30 q6 -26 -12 -40z', '#9FCB8C', { s: '#79AE68', sw: 1.8, lj: 1 });
      s += line(156, 72, 168, 72, '#79AE68', { sw: 1.2, op: .7 });
      s += line(155, 88, 169, 88, '#79AE68', { sw: 1.2, op: .7 });
      s += line(156, 102, 168, 102, '#79AE68', { sw: 1.2, op: .7 });
      s += txt(160, 176, '번데기 속에서 큰 변화가 일어나요', { fs: 10, c: C.ink });
      s += txt(232, 104, '움직이지 않아요', { fs: 9, c: C.sub });
      s += line(222, 100, 176, 90, C.sub, { sw: 1, d: '3 3' });
    } else if (v === 'adult') {
      s += ground(158);
      s += pth('M150 128 q-10 -22 12 -30', 'none', { s: C.leafD, sw: 1.4, lc: 1 });
      s += pth('M196 132 q8 -20 -8 -28', 'none', { s: C.leafD, sw: 1.4, lc: 1 });
      s += '<g transform="translate(160,80)">';
      s += pth('M0 -4 q-30 -30 -44 -12 q-12 16 6 28 q14 8 38 -4z', '#FFF6E2', { s: '#E4C98E', sw: 1.6 });
      s += pth('M0 -4 q30 -30 44 -12 q12 16 -6 28 q-14 8 -38 -4z', '#FFF6E2', { s: '#E4C98E', sw: 1.6 });
      s += pth('M0 0 q-26 4 -34 22 q-6 14 10 12 q14 -2 24 -18z', '#FFE9B8', { s: '#E4C98E', sw: 1.6 });
      s += pth('M0 0 q26 4 34 22 q6 14 -10 12 q-14 -2 -24 -18z', '#FFE9B8', { s: '#E4C98E', sw: 1.6 });
      s += circ(-28, -14, 5, '#F2A65A', { op: .9 });
      s += circ(28, -14, 5, '#F2A65A', { op: .9 });
      s += ell(0, 4, 4.4, 16, '#5B4636');
      s += circ(0, -12, 5, '#5B4636');
      s += pth('M0 -16 q-8 -14 -14 -18 M0 -16 q8 -14 14 -18', 'none', { s: '#5B4636', sw: 1.2, lc: 1 });
      s += circ(-15, -34, 1.6, '#5B4636');
      s += circ(15, -34, 1.6, '#5B4636');
      s += '</g>';
      s += starShape(226, 60, 7, C.gold, .9);
      s += starShape(94, 54, 6, C.gold, .8);
      s += txt(160, 176, '어른벌레가 되었어요', { fs: 10, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     5. 지층과 화석
     ============================================================ */
  A.strata = function (v) {
    var s = '';
    if (v === 'layers' || v === 'order') {
      s += rect(0, 24, 320, 30, '#DFF3FF', { r: 0 });
      s += circ(276, 38, 14, C.sun);
      s += pth('M0 64 q60 -6 110 4 q60 12 120 2 q50 -8 90 0 v120 H0z', '#EAF6EF', {});
      s += rect(52, 62, 216, 104, C.soil, { r: 2 });
      var bands = [
        { y: 62, h: 22, c: '#E6C9A2' },
        { y: 84, h: 26, c: '#CFA473' },
        { y: 110, h: 24, c: '#B98B5C' },
        { y: 134, h: 32, c: '#A6784D' }
      ];
      bands.forEach(function (b, i) {
        s += rect(52, b.y, 216, b.h, b.c);
        for (var k = 0; k < 7; k++) {
          s += circ(66 + k * 32 + (i % 2) * 9, b.y + b.h * .55, 1.6 + (k % 3), '#00000018');
        }
      });
      s += line(52, 62, 52, 166, '#8A6540', { sw: 2 });
      s += line(268, 62, 268, 166, '#8A6540', { sw: 2 });
      s += txt(160, 50, '강가 절벽', { fs: 9, c: C.sub });
      if (v === 'order') {
        s += arrow(288, 70, 288, 154, C.blueD, { sw: 2 });
        s += txt(284, 62, '아래로', { fs: 8.5, c: C.blueD, a: 'end' });
        s += circ(38, 146, 9, C.blueD);
        s += txt(38, 149.5, '1', { fs: 10, c: '#fff', w: 900 });
        s += circ(38, 120, 9, C.blue, { op: .82 });
        s += txt(38, 123.5, '2', { fs: 10, c: '#fff', w: 900 });
        s += circ(38, 96, 9, C.blue, { op: .62 });
        s += txt(38, 99.5, '3', { fs: 10, c: '#fff', w: 900 });
        s += circ(38, 72, 9, C.blue, { op: .42 });
        s += txt(38, 75.5, '4', { fs: 10, c: '#fff', w: 900 });
        s += txt(160, 182, '맨 아래층이 가장 먼저 쌓였어요', { fs: 9, c: C.ink });
      } else {
        s += txt(160, 182, '자갈·모래·진흙이 층층이', { fs: 9, c: C.ink });
      }
    } else if (v === 'fossil') {
      s += ground(160);
      s += pth('M28 112 q30 -18 62 -4 l6 46 H28z', '#C9A176', { s: '#A9814F', sw: 1.6, lj: 1 });
      s += pth('M160 108 q34 -14 68 2 l-8 48 H160z', '#C9A176', { s: '#A9814F', sw: 1.6, lj: 1 });
      s += pth('M96 112 q32 -8 60 0 l-6 42 H102z', '#D8B183', { s: '#A9814F', sw: 1.6, lj: 1 });
      s += pth('M126 122 q14 0 14 12 q0 14 -14 14 q-14 0 -14 -14 q0 -11 11 -11 q10 0 10 10 q0 8 -8 8', 'none', { s: '#8A6540', sw: 2, lj: 1 });
      s += line(120, 118, 112, 104, '#8A6540', { sw: 1.6, lc: 1 });
      s += line(206, 44, 238, 72, C.woodD, { sw: 5, lc: 1 });
      s += pth('M236 68 l10 12 l-8 6 l-10 -12z', '#B9C6CE', { s: '#93A6B2', sw: 1.2, lj: 1 });
      s += circ(264, 96, 15, '#EAF7FF', { s: '#9EC6D8', sw: 2, op: .92 });
      s += line(275, 108, 288, 120, '#9EC6D8', { sw: 4, lc: 1 });
      s += txt(160, 180, '돌에 남은 조개 모양 = 화석', { fs: 9.5, c: C.ink });
    } else if (v === 'info') {
      s += rect(0, 18, 320, 48, '#DFF3FF', { r: 0 });
      s += pth('M0 66 h320 v14 H0z', '#9FD8F2', { op: .5 });
      s += pth('M0 80 q40 -8 80 0 q40 8 80 0 q40 -8 80 0 q40 8 80 0 v50 H0z', '#EDF8FF', {});
      s += pth('M18 100 q30 -12 56 0 l-4 38 H18z', '#C9A176', { s: '#A9814F', sw: 1.4, lj: 1 });
      s += pth('M54 116 q16 4 14 15 q-2 12 -15 10 q-11 -2 -9 -13 q2 -10 10 -12z', 'none', { s: '#8A6540', sw: 2 });
      s += txt(52, 176, '조개 화석', { fs: 9, c: C.sub });
      s += rect(144, 90, 154, 36, '#FFFFFF', { r: 10, s: C.line, sw: 1.4 });
      s += txt(221, 106, '옛날 생물의 모습', { fs: 9.5, c: C.ink });
      s += txt(221, 119, '조개가 살던 곳은 물속', { fs: 8.4, c: C.sub });
      s += rect(144, 134, 154, 36, '#FFFFFF', { r: 10, s: C.line, sw: 1.4 });
      s += txt(221, 150, '그때의 환경', { fs: 9.5, c: C.ink });
      s += txt(221, 163, '여기는 바다였을 수 있어요', { fs: 8.4, c: C.sub });
      s += line(96, 116, 142, 106, C.sub, { sw: 1, d: '3 3' });
      s += line(96, 134, 142, 146, C.sub, { sw: 1, d: '3 3' });
    }
    return s;
  };

  /* ============================================================
     6. 식물의 한살이
     ============================================================ */
  A.plant = function (v) {
    var s = '';
    s += rect(0, 0, 320, 118, '#EAF8FF', { r: 0 });
    s += circ(268, 40, 17, C.sun);
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += line(268 + Math.cos(a) * 21, 40 + Math.sin(a) * 21, 268 + Math.cos(a) * 27, 40 + Math.sin(a) * 27, C.sunD, { sw: 2, lc: 1 });
    }
    s += rect(0, 118, 320, 72, '#D8B183', { r: 0 });
    s += line(0, 118, 320, 118, C.soilD, { sw: 2 });
    for (var k = 0; k < 10; k++) s += circ(20 + k * 32, 132 + (k % 3) * 16, 1.6, '#B08A5E', { op: .6 });

    if (v === 'seed') {
      s += ell(160, 138, 12, 8, '#C99A5B', { s: '#A87A3E', sw: 1.6 });
      s += pth('M152 138 q8 -4 16 0', 'none', { s: '#A87A3E', sw: 1, op: .6 });
      s += pth('M124 82 q9 12 2 20 q-9 2 -10 -7 q0 -8 8 -13z', C.cool, { op: .85 });
      s += pth('M196 80 q9 12 2 20 q-9 2 -10 -7 q0 -8 8 -13z', C.cool, { op: .85 });
      s += rect(134, 38, 54, 30, '#FFFFFF', { r: 9, s: C.line, sw: 1.4 });
      s += txt(161, 57, '씨앗 심기', { fs: 9.5, c: C.ink });
      s += line(160, 68, 160, 86, C.sub, { sw: 1, d: '3 3' });
      s += txt(160, 176, '흙 속에 씨앗을 심었어요', { fs: 10, c: C.ink });
    } else if (v === 'sprout') {
      s += pth('M160 120 q-2 18 -10 28 M160 120 q2 22 10 30 M160 122 q-4 18 2 26', 'none', { s: '#E8D5B0', sw: 2.2, lc: 1 });
      s += line(160, 122, 160, 92, C.leafD, { sw: 3, lc: 1 });
      s += pth('M160 96 q-20 -14 -30 -2 q10 12 30 6z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 92 q20 -14 30 -2 q-10 12 -30 6z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += txt(160, 66, '떡잎', { fs: 9, c: C.leafD });
      s += line(168, 70, 176, 80, C.leafD, { sw: 1, d: '3 3' });
      s += txt(160, 176, '뿌리와 떡잎이 먼저 나와요', { fs: 10, c: C.ink });
    } else if (v === 'grow') {
      s += pth('M160 120 q0 14 -12 22 M160 120 q2 16 12 24', 'none', { s: '#E8D5B0', sw: 2, lc: 1 });
      s += line(160, 122, 160, 62, C.leafD, { sw: 3.4, lc: 1 });
      s += pth('M160 104 q-24 -14 -34 -2 q12 12 34 8z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 88 q24 -16 34 -4 q-12 12 -34 8z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 72 q-22 -14 -30 -4 q10 10 30 8z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += txt(246, 96, '잎에서 양분을', { fs: 9, c: C.leafD });
      s += txt(246, 108, '만들어요', { fs: 9, c: C.leafD });
      s += txt(160, 176, '줄기가 자라고 잎이 늘어요', { fs: 10, c: C.ink });
    } else if (v === 'flower') {
      s += pth('M160 120 q0 14 -12 22 M160 120 q2 16 12 24', 'none', { s: '#E8D5B0', sw: 2, lc: 1 });
      s += line(160, 122, 160, 66, C.leafD, { sw: 3.4, lc: 1 });
      s += pth('M160 108 q-22 -12 -30 -2 q10 10 30 6z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 92 q22 -12 30 -2 q-10 10 -30 6z', C.leaf, { s: C.leafD, sw: 1.4 });
      for (var p = 0; p < 6; p++) {
        var ang = p * Math.PI * 2 / 6;
        s += ell(160 + Math.cos(ang) * 12, 60 + Math.sin(ang) * 12, 8, 6, '#FFB6C8');
      }
      s += circ(160, 60, 6.5, C.sun);
      s += line(200, 92, 226, 92, C.sub, { sw: 1.2, d: '3 3' });
      s += circ(260, 96, 21, '#F79A86', { s: '#D97A64', sw: 1.8 });
      s += pth('M260 76 q1 -8 8 -10', 'none', { s: '#8A6540', sw: 2, lc: 1 });
      s += pth('M262 78 q10 -8 14 2 q-8 6 -14 -2z', C.leaf, { s: C.leafD, sw: 1 });
      s += circ(260, 100, 13, '#FFF3E4');
      for (var q2 = 0; q2 < 4; q2++) s += ell(255 + (q2 % 2) * 10, 95 + Math.floor(q2 / 2) * 9, 2.2, 3.4, '#8A6540');
      s += txt(260, 138, '열매(단면)', { fs: 8.5, c: C.sub });
      s += txt(160, 176, '꽃이 피고 열매가 맺혔어요', { fs: 10, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     7. 혼합물의 분리
     ============================================================ */
  function beaker(x, y, w, h, fillH, color) {
    var s = pth('M' + x + ' ' + y + ' h' + w + ' v' + (h - 10) + ' q0 10 -10 10 h-' + (w - 20) + ' q-10 0 -10 -10 z', '#F2FBFF', { s: C.glassS, sw: 1.8, lj: 1 });
    if (fillH > 0) {
      s += pth('M' + (x + 2) + ' ' + (y + h - fillH) + ' h' + (w - 4) + ' v' + (fillH - 12) + ' q0 10 -10 10 h-' + (w - 24) + ' q-10 0 -10 -10 z', color || C.water, { op: .9 });
      s += line(x + 4, y + h - fillH, x + w - 4, y + h - fillH, '#FFFFFF', { sw: 1.4, op: .8 });
    }
    return s;
  }
  function pebbles(x, y, n, spread, color) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var px = x + (i * 37 % spread), py = y + (i * 19 % 20);
      s += circ(px, py, 4 + (i % 3), color || '#B7C3CB', { s: '#93A6B2', sw: 1 });
    }
    return s;
  }
  A.mixture = function (v) {
    var s = '';
    if (v === 'mix') {
      s += ground(150);
      s += pth('M86 96 h148 l-14 50 h-120z', '#F2FBFF', { s: C.glassS, sw: 1.8, lj: 1 });
      s += pth('M94 120 h132 l-8 22 h-116z', '#E8D9B8', {});
      s += pebbles(108, 112, 9, 116, '#C9A06A');
      for (var i = 0; i < 14; i++) s += rect(102 + (i * 29 % 118), 104 + (i * 17 % 12), 3.4, 3.4, '#FFFFFF', { r: .8, s: '#E0D6C2', sw: .6 });
      s += line(200, 62, 224, 96, C.woodD, { sw: 4, lc: 1 });
      s += ell(198, 58, 8, 5, C.wood);
      s += txt(160, 172, '모래 + 소금 = 혼합물', { fs: 10, c: C.ink });
      s += tori(288, 110, .85, 'idle');
    } else if (v === 'sieve') {
      s += ground(156);
      s += circ(150, 100, 40, '#FFFDF7', { op: .55 });
      for (var gx = 0; gx < 7; gx++) for (var gy = 0; gy < 4; gy++) {
        s += circ(124 + gx * 8, 86 + gy * 8, 1.2, '#9FAFB9', { op: .8 });
      }
      s += circ(150, 100, 40, 'none', { s: '#B9C6CE', sw: 3 });
      s += pebbles(130, 92, 6, 40, '#B7C3CB');
      s += rect(140, 52, 20, 6, '#C9D6DF', { r: 3 });
      s += rect(146, 30, 8, 24, '#C9D6DF', { r: 3 });
      for (var d = 0; d < 9; d++) s += circ(118 + (d * 27 % 70), 142 + (d % 3) * 5, 1.8, '#C9A06A', { op: .85 });
      s += pth('M96 146 q54 18 110 0', 'none', { s: '#C9A06A', sw: 2, d: '3 4', op: .6 });
      s += txt(160, 180, '큰 자갈은 체에 남아요', { fs: 9.5, c: C.ink });
      s += txt(246, 76, '체', { fs: 10, c: C.sub });
      s += arrow(246, 82, 196, 92, C.sub, { sw: 1.2 });
    } else if (v === 'filter') {
      s += ground(160);
      s += pth('M104 56 h72 l-30 44 h-12z', '#F2FBFF', { s: C.glassS, sw: 1.8, lj: 1 });
      s += pth('M112 60 h56 l-24 36 h-8z', '#FFFDF7', { s: '#E0D6C2', sw: 1.2 });
      s += pebbles(130, 68, 5, 34, '#C9A06A');
      s += line(140, 104, 140, 118, C.waterD, { sw: 2, lc: 1, d: '3 4' });
      s += circ(140, 122, 2.2, C.waterD);
      s += beaker(110, 124, 60, 46, 30, '#DDF1FF');
      s += txt(160, 184, '모래는 거름종이에 남아요', { fs: 9, c: C.ink });
      s += txt(214, 74, '거름종이', { fs: 8.5, c: C.sub, a: 'start' });
      s += txt(206, 146, '소금물', { fs: 9, c: C.blueD, a: 'start' });
    } else if (v === 'evaporate') {
      s += ground(168);
      s += line(204, 146, 196, 168, '#8FA4B2', { sw: 3 });
      s += line(276, 146, 284, 168, '#8FA4B2', { sw: 3 });
      s += line(232, 146, 232, 168, '#8FA4B2', { sw: 3 });
      s += rect(198, 143, 84, 5, '#B9C6CE', { r: 2.5 });
      s += pth('M208 128 h64 q4 10 -32 12 q-36 -2 -32 -12z', '#F2FBFF', { s: C.glassS, sw: 1.6 });
      s += pth('M212 130 h56 q1 6 -28 8 q-29 -2 -28 -8z', '#FFFFFF');
      for (var c2 = 0; c2 < 8; c2++) s += rect(220 + (c2 % 4) * 11, 127 - Math.floor(c2 / 4) * 3, 5.5, 3, '#FFFFFF', { r: 1, s: '#DCE6EC', sw: .6 });
      s += pth('M232 158 q-7 8 0 12 q7 -4 0 -12z', '#FFB066', { cls: 'fx-flame' });
      s += pth('M232 161 q-3 5 0 7 q3 -2 0 -7z', '#FFE9A8', { cls: 'fx-flame' });
      s += pth('M216 112 q-7 -10 2 -16 M240 108 q-8 -12 2 -18 M266 112 q6 -10 -2 -16', 'none', { s: '#B9D6E4', sw: 2, lc: 1, cls: 'fx-steam' });
      s += txt(290, 116, '소금 결정', { fs: 8.6, c: C.sub, a: 'end' });
      s += line(252, 119, 240, 126, C.sub, { sw: .9, d: '2 2' });
      s += txt(286, 154, '수증기', { fs: 8.2, c: '#8FB6C8', a: 'end' });
      s += txt(150, 178, '물이 사라지고 소금만 남아요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     8. 그림자와 거울
     ============================================================ */
  A.shadow = function (v) {
    var s = '';
    if (v === 'basic') {
      s += ground(148);
      s += circ(56, 44, 18, C.sun);
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        s += line(56 + Math.cos(a) * 22, 44 + Math.sin(a) * 22, 56 + Math.cos(a) * 29, 44 + Math.sin(a) * 29, C.sunD, { sw: 2, lc: 1 });
      }
      s += line(78, 56, 150, 118, '#FFE9A8', { sw: 2, d: '5 5', op: .9 });
      s += kid(172, 92, 1.35, { shirt: C.blue });
      s += pth('M188 148 l58 0 l22 9 q-44 8 -92 1z', '#7E94A2', { op: .33 });
      s += txt(248, 170, '그림자', { fs: 9.5, c: C.sub });
    } else if (v === 'position') {
      s += ground(120);
      s += line(160, 14, 160, 178, C.line, { sw: 1, d: '4 4' });
      s += circ(34, 84, 13, C.sun);
      s += line(46, 88, 96, 116, '#FFE9A8', { sw: 2, d: '4 4' });
      s += kid(106, 80, .92, { shirt: C.mint });
      s += pth('M118 118 l66 2 l20 6 q-42 6 -86 1z', '#7E94A2', { op: .33 });
      s += txt(112, 148, '아침 · 긴 그림자', { fs: 9.3, c: C.ink });
      s += circ(240, 30, 13, C.sun);
      s += line(240, 46, 224, 96, '#FFE9A8', { sw: 2, d: '4 4' });
      s += kid(212, 80, .92, { shirt: C.mint });
      s += pth('M220 118 l34 2 l10 5 q-26 4 -44 0z', '#7E94A2', { op: .33 });
      s += txt(236, 148, '한낮 · 짧은 그림자', { fs: 9.3, c: C.ink });
      s += txt(160, 172, '해가 높을수록 그림자가 짧아요', { fs: 9, c: C.sub });
    } else if (v === 'mirror') {
      s += ground(158);
      s += line(44, 138, 44, 118, C.leafD, { sw: 2.4 });
      for (var p = 0; p < 5; p++) {
        var ang2 = p * Math.PI * 2 / 5 - Math.PI / 2;
        s += circ(44 + Math.cos(ang2) * 7, 112 + Math.sin(ang2) * 7, 5, '#FFB6C8');
      }
      s += circ(44, 112, 4, C.sun);
      s += pth('M78 124 q6 -10 14 -2 q-7 8 -14 2z', C.leaf, { s: C.leafD, sw: 1.2 });
      s += rect(170, 48, 76, 62, '#CFE9F7', { r: 7, s: '#9EC6D8', sw: 2.2 });
      s += pth('M180 96 L192 56 L204 96z', '#FFFFFF', { op: .45 });
      s += line(168, 48, 168, 130, C.wood, { sw: 6, lc: 1 });
      s += circ(206, 78, 6, '#FFB6C8', { op: .8 });
      s += line(60, 108, 166, 96, '#F5C46A', { sw: 2, d: '5 4' });
      s += arrow(146, 98, 164, 96, '#E0A93E', { sw: 1.2 });
      s += line(248, 96, 264, 108, '#F5C46A', { sw: 2, d: '5 4' });
      s += circ(272, 112, 11, '#FFFFFF', { s: C.skinD, sw: 1.4 });
      s += circ(272, 112, 4.4, '#4A3A33');
      s += circ(270, 109, 1.3, '#FFFFFF');
      s += txt(160, 178, '빛이 거울에 반사되어 눈에 들어와요', { fs: 9, c: C.ink });
    } else if (v === 'periscope') {
      s += ground(186);
      s += brickWall(148, 70, 26, 118);
      s += line(56, 92, 96, 54, '#F5C46A', { sw: 2.4, d: '6 4' });
      s += arrow(86, 64, 96, 54, '#E0A93E', { sw: 1.4 });
      s += rect(92, 42, 46, 6, '#CFE9F7', { r: 2, s: '#9EC6D8', sw: 1.6 });
      s += '<g transform="translate(115,45) rotate(45)">' + rect(-3, -18, 6, 36, '#BFE6F6', { r: 1.4, s: '#7FB9D4', sw: 1.2 }) + '</g>';
      s += line(120, 50, 232, 50, '#F5C46A', { sw: 2.4 });
      s += arrow(150, 50, 168, 50, '#E0A93E', { sw: 1.2 });
      s += rect(206, 42, 46, 6, '#CFE9F7', { r: 2, s: '#9EC6D8', sw: 1.6 });
      s += '<g transform="translate(229,45) rotate(-45)">' + rect(-3, -18, 6, 36, '#BFE6F6', { r: 1.4, s: '#7FB9D4', sw: 1.2 }) + '</g>';
      s += line(236, 54, 236, 106, '#F5C46A', { sw: 2.4 });
      s += arrow(236, 92, 236, 106, '#E0A93E', { sw: 1.2 });
      s += circ(236, 120, 11, '#FFFFFF', { s: C.skinD, sw: 1.4 });
      s += circ(236, 120, 4.4, '#4A3A33');
      s += circ(234, 117, 1.3, '#FFFFFF');
      s += circ(60, 100, 7, '#FFB6C8');
      s += line(60, 106, 60, 122, C.leafD, { sw: 2 });
      s += txt(160, 186, '거울 두 번 반사로 벽 너머를 봐요', { fs: 8.8, c: C.ink });
      s += txt(78, 34, '거울', { fs: 8.6, c: C.sub });
      s += txt(266, 34, '거울', { fs: 8.6, c: C.sub });
      s += txt(161, 164, '벽', { fs: 8.6, c: '#5D7482' });
    }
    return s;
  };

  /* ============================================================
     9. 온도와 열
     ============================================================ */
  A.heat = function (v) {
    var s = '';
    if (v === 'thermo') {
      s += ground(158);
      s += glassCup(52, 86, 56, 66, 44, { color: '#F7B49C' });
      s += glassCup(212, 86, 56, 66, 44, { color: '#BBE2FA' });
      s += thermometer(80, 44, 70, .75, C.warm);
      s += thermometer(240, 44, 70, .2, C.cool);
      s += txt(80, 170, '따뜻한 물', { fs: 9, c: C.ink });
      s += txt(240, 170, '찬 물', { fs: 9, c: C.ink });
    } else if (v === 'read') {
      s += ground(158);
      s += rect(26, 38, 100, 80, '#FFFFFF', { r: 12, s: C.line, sw: 1.4 });
      s += txt(76, 64, '따뜻한 물', { fs: 9.5, c: C.ink });
      s += txt(76, 96, '50℃', { fs: 21, c: C.warm, w: 900 });
      s += rect(194, 38, 100, 80, '#FFFFFF', { r: 12, s: C.line, sw: 1.4 });
      s += txt(244, 64, '찬 물', { fs: 9.5, c: C.ink });
      s += txt(244, 96, '10℃', { fs: 21, c: C.cool, w: 900 });
      s += glassCup(54, 124, 44, 34, 22, { color: '#F7B49C' });
      s += glassCup(222, 124, 44, 34, 22, { color: '#BBE2FA' });
      s += txt(160, 180, '℃는 온도의 단위예요', { fs: 9.5, c: C.sub });
    } else if (v === 'flow') {
      s += ground(160);
      s += pth('M92 112 h136 q12 0 12 14 v18 q0 12 -12 12 H92 q-12 0 -12 -12 v-18 q0 -14 12 -14z', '#F2FBFF', { s: C.glassS, sw: 1.8, lj: 1 });
      s += pth('M82 128 h156 v16 q0 10 -10 10 H92 q-10 0 -10 -10z', '#CFEBFB', {});
      s += glassCup(116, 90, 54, 58, 40, { color: '#F7B49C' });
      s += arrow(178, 130, 224, 130, C.warm, { sw: 3 });
      s += txt(200, 118, '열', { fs: 10, c: C.warm, w: 900 });
      s += txt(160, 180, '열은 따뜻한 곳 → 차가운 곳으로', { fs: 9, c: C.ink });
    } else if (v === 'equal') {
      s += ground(158);
      s += glassCup(46, 86, 56, 66, 44, { color: '#F2C0AC' });
      s += glassCup(218, 86, 56, 66, 44, { color: '#F2C0AC' });
      s += thermometer(74, 44, 70, .5, C.warm);
      s += thermometer(246, 44, 70, .5, C.warm);
      s += txt(74, 170, '30℃', { fs: 11, c: C.warm, w: 900 });
      s += txt(246, 170, '30℃', { fs: 11, c: C.warm, w: 900 });
      s += txt(160, 118, '=', { fs: 18, c: C.sub });
    }
    return s;
  };

  /* ============================================================
     10. 용해와 용액
     ============================================================ */
  A.dissolve = function (v) {
    var s = '';
    if (v === 'pour') {
      s += ground(160);
      s += glassCup(118, 84, 64, 74, 52);
      s += line(70, 46, 128, 78, '#C9D6DF', { sw: 4, lc: 1 });
      s += ell(66, 44, 11, 6, '#E3EDF3', { s: '#B9CFDB', sw: 1.4 });
      for (var i = 0; i < 8; i++) s += circ(126 + (i * 7 % 20), 76 + i * 4, 1.5, '#FFFFFF');
      s += line(100, 30, 78, 62, C.wood, { sw: 3, lc: 1 });
      s += txt(160, 178, '소금 한 숟가락을 넣었어요', { fs: 9.5, c: C.ink });
    } else if (v === 'stir') {
      s += ground(160);
      s += glassCup(118, 84, 64, 74, 52);
      s += pth('M136 108 q18 8 36 0 q-18 10 -36 0', 'none', { s: '#FFFFFF', sw: 2, lc: 1, op: .8, cls: 'fx-swirl' });
      s += pth('M132 124 q22 8 44 0', 'none', { s: '#FFFFFF', sw: 2, lc: 1, op: .6, cls: 'fx-swirl' });
      s += line(188, 52, 152, 112, '#C9D6DF', { sw: 4, lc: 1 });
      s += ell(190, 50, 9, 5, '#E3EDF3', { s: '#B9CFDB', sw: 1.4 });
      for (var d = 0; d < 5; d++) s += circ(140 + d * 9, 118 + (d % 2) * 6, 1.4, '#FFFFFF', { op: .5, cls: 'fx-dot' });
      s += txt(160, 178, '저었더니 소금이 보이지 않아요', { fs: 9.5, c: C.ink });
    } else if (v === 'solution') {
      s += ground(160);
      s += glassCup(122, 78, 76, 82, 60);
      for (var k = 0; k < 12; k++) s += circ(132 + (k * 13 % 54), 98 + (k * 17 % 44), 1.5, '#BFE3F7', { op: .9 });
      s += rect(222, 82, 74, 66, '#FFFFFF', { r: 10, s: C.line, sw: 1.4 });
      s += txt(259, 104, '투명해요', { fs: 9.5, c: C.ink });
      s += txt(259, 120, '짜요', { fs: 9.5, c: C.ink });
      s += txt(259, 136, '소금은 그대로', { fs: 8.5, c: C.sub });
      s += txt(160, 178, '골고루 녹은 액체 = 용액', { fs: 9.5, c: C.blueD });
    } else if (v === 'limit') {
      s += ground(160);
      s += glassCup(48, 84, 60, 72, 50, { color: '#CBE6F8' });
      s += glassCup(202, 84, 60, 72, 50, { color: '#F7C6B6' });
      s += pth('M60 152 q10 -12 20 -2 q7 7 15 0 q6 -6 8 2z', '#FFFFFF', { s: '#DDE8EE', sw: 1 });
      s += pth('M214 154 q7 -7 13 -1 q6 4 10 0 q5 -3 7 2z', '#FFFFFF', { s: '#DDE8EE', sw: .9 });
      s += txt(78, 68, '20℃', { fs: 11, c: C.cool, w: 900 });
      s += txt(232, 68, '60℃', { fs: 11, c: C.warm, w: 900 });
      s += txt(78, 180, '더 안 녹아요', { fs: 9, c: C.sub });
      s += txt(232, 180, '더 녹아요', { fs: 9, c: C.warm });
      s += txt(160, 120, '녹지 않은 소금', { fs: 8.4, c: C.sub });
      s += line(160, 126, 96, 146, C.sub, { sw: 1, d: '3 3' });
    }
    return s;
  };

  /* ============================================================
     11. 태양계와 별
     ============================================================ */
  A.solar = function (v) {
    var s = '';
    if (v === 'order') {
      s += rect(0, 0, 320, 190, '#101E3A', { r: 0 });
      s += circ(24, 104, 44, '#FFB733', { op: .12 });
      s += circ(24, 104, 34, '#FFC85E', { op: .16 });
      s += circ(24, 104, 25, C.sun);
      s += txt(24, 146, '태양', { fs: 8.6, c: '#FFE7A8' });
      var planets = [
        { n: '수성', r: 3.2, c: '#C9BBA8', x: 62 }, { n: '금성', r: 4.4, c: '#F2C879', x: 92 },
        { n: '지구', r: 5, c: '#6FC3E8', x: 122 }, { n: '화성', r: 3.8, c: '#E5856B', x: 150 },
        { n: '목성', r: 8, c: '#D9B48E', x: 182 }, { n: '토성', r: 6.8, c: '#E8D3A0', x: 214 },
        { n: '천왕성', r: 5, c: '#9FD8DC', x: 248 }, { n: '해왕성', r: 4.8, c: '#7F9FE0', x: 278 }
      ];
      s += pth('M24 128 q140 26 292 -4', 'none', { s: '#3E5C8A', sw: 1.2, d: '3 4' });
      planets.forEach(function (p, i) {
        var py = 128 - Math.pow((p.x - 24) / 280, 2) * 30;
        if (p.n === '토성') s += ell(p.x, py, p.r + 5, 2.2, 'none', { s: '#E8D3A0', sw: 1.6 });
        s += circ(p.x, py, p.r, p.c);
        var ly = i % 2 === 0 ? py - 13 : py + 18;
        s += txt(p.x, ly, p.n, { fs: 7.4, c: '#C9D8EA' });
      });
      s += txt(160, 20, '태양계의 8개 행성', { fs: 10, c: '#FFE7A8' });
      s += txt(160, 180, '태양에서 가까운 순서', { fs: 8, c: '#8FA9C8' });
    } else if (v === 'earth') {
      s += rect(0, 0, 320, 190, '#101E3A', { r: 0 });
      s += circ(22, 44, 17, C.sun);
      s += line(42, 50, 100, 76, '#FFD9A0', { sw: 2, d: '4 4', op: .8 });
      s += circ(158, 100, 44, '#3E9AD6');
      s += pth('M138 74 q16 -8 26 4 q-8 16 -22 14 q-12 -4 -4 -18z', '#5FC08A');
      s += pth('M168 112 q18 -6 24 8 q-10 14 -24 8 q-8 -8 0 -16z', '#5FC08A');
      s += circ(158, 100, 44, 'none', { s: '#8FD0F0', sw: 1.4, op: .6 });
      s += pth('M158 100 m-66 0 a66 24 0 1 0 132 0 a66 24 0 1 0 -132 0', 'none', { s: '#5B7FB8', sw: 1.2, d: '3 4' });
      s += circ(226, 80, 9, '#D8DEE6');
      s += circ(220, 78, 2.2, '#B9C2CC');
      s += arrow(204, 66, 218, 74, '#7FA9E0', { sw: 1.4 });
      s += txt(226, 106, '달', { fs: 8.5, c: '#C9D8EA' });
      s += txt(158, 172, '지구는 태양 빛을 받아 빛나요', { fs: 9, c: '#C9D8EA' });
      s += txt(58, 128, '태양', { fs: 8.5, c: '#FFE7A8' });
    } else if (v === 'stars') {
      s += rect(0, 0, 320, 190, '#101E3A', { r: 0 });
      var st = [[40, 40, 3], [80, 70, 2], [120, 34, 4], [160, 60, 2], [200, 38, 3], [250, 66, 2], [284, 36, 3.4], [60, 110, 2], [150, 104, 2.6], [236, 104, 2], [290, 132, 2.4], [30, 150, 1.8], [110, 140, 2.2], [190, 148, 1.8]];
      st.forEach(function (q, i) {
        s += starShape(q[0], q[1], q[2], i % 3 === 0 ? '#FFF2C4' : '#FFFFFF', .9);
      });
      s += starShape(160, 96, 18, C.gold, 1);
      s += line(160, 78, 160, 64, C.gold, { sw: 1.4, op: .8 });
      s += txt(160, 140, '별은 스스로 빛을 내요', { fs: 10, c: '#FFE7A8' });
      s += txt(48, 176, '밝은 별 · 어두운 별', { fs: 8, c: '#8FA9C8' });
    } else if (v === 'dipper') {
      s += rect(0, 0, 320, 190, '#101E3A', { r: 0 });
      var big = [[52, 108], [52, 76], [80, 66], [104, 80], [104, 108], [78, 118], [78, 144]];
      s += pth('M52 108 L52 76 L80 66 L104 80 L104 108 L78 118 L78 144 L52 108', 'none', { s: '#7FA9E0', sw: 1.6, op: .9 });
      big.forEach(function (q) { s += starShape(q[0], q[1], 3.4, '#FFFFFF'); });
      s += line(52, 76, 52, 60, '#7FA9E0', { sw: 1, d: '3 3' });
      s += line(104, 80, 186, 34, C.gold, { sw: 1.6, d: '4 4' });
      s += arrow(170, 40, 186, 34, C.gold, { sw: 1.6 });
      s += starShape(196, 28, 4.6, '#FFF2C4');
      s += txt(210, 24, '북극성', { fs: 9, c: '#FFE7A8', a: 'start' });
      s += txt(120, 124, '북두칠성', { fs: 9, c: '#C9D8EA' });
      s += txt(160, 178, '국자 끝 두 별을 이어 북쪽을 찾아요', { fs: 8.6, c: '#8FA9C8' });
    }
    return s;
  };

  /* ============================================================
     12. 생물과 환경
     ============================================================ */
  A.eco = function (v) {
    var s = '';
    if (v === 'pond') {
      s += rect(0, 0, 320, 190, '#EAF8FF', { r: 0 });
      s += ell(168, 128, 148, 50, '#8ED0EE', {});
      s += ell(168, 126, 148, 47, 'none', { s: '#63B4D8', sw: 1.6 });
      s += pth('M40 150 q10 -40 8 -56 M64 152 q-4 -30 4 -46 M266 150 q-8 -32 -2 -50', 'none', { s: '#3E9E72', sw: 2.6, lc: 1 });
      s += ell(80, 66, 10, 3, '#3E9E72');
      s += ell(276, 84, 9, 3, '#3E9E72');
      s += ell(86, 130, 27, 9, '#5FC08A', { s: '#3E9E72', sw: 1.2 });
      s += frog(96, 122, .95);
      s += fish(186, 138, 1.05, '#F2A65A');
      s += fish(232, 116, .8, '#F2D06B');
      s += ell(168, 152, 9, 4, '#B9C6CE', { s: '#93A6B2', sw: 1 });
      s += pth('M250 98 l16 -8 M250 98 l16 4', 'none', { s: '#8A6BE0', sw: 1.4 });
      s += ell(248, 98, 5, 2.4, '#8A6BE0');
      s += circ(266, 90, 2.2, '#8A6BE0', { op: .7 });
      s += txt(160, 182, '연못에는 여러 생물이 함께 살아요', { fs: 9, c: C.ink });
    } else if (v === 'foodchain') {
      s += ground(160);
      s += rect(20, 70, 72, 64, '#FFFFFF', { r: 12, s: C.line, sw: 1.4 });
      s += pth('M40 118 q0 -18 12 -22 q12 4 12 22 q-12 6 -24 0z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += txt(56, 128, '수초', { fs: 9, c: C.leafD });
      s += arrow(96, 100, 122, 100, C.sub, { sw: 2 });
      s += rect(124, 70, 72, 64, '#FFFFFF', { r: 12, s: C.line, sw: 1.4 });
      s += ell(160, 96, 9, 6, '#F2C6D8', { s: '#D99CB4', sw: 1.2 });
      s += circ(160, 88, 3, '#D99CB4');
      s += txt(160, 124, '물벼룩', { fs: 9, c: C.sub });
      s += arrow(200, 100, 226, 100, C.sub, { sw: 2 });
      s += rect(228, 70, 72, 64, '#FFFFFF', { r: 12, s: C.line, sw: 1.4 });
      s += fish(262, 98, 1, '#F2A65A');
      s += txt(264, 124, '붕어', { fs: 9, c: '#C9762B' });
      s += txt(160, 178, '먹고 먹히는 관계 = 먹이 사슬', { fs: 9.5, c: C.ink });
    } else if (v === 'factors') {
      s += ground(150);
      s += pth('M0 150 h320 v-8 q-40 -8 -80 -2 q-50 8 -90 -4 q-60 -16 -150 2z', '#DFF0E6', {});
      s += circ(48, 40, 14, C.sun);
      s += cloud(104, 40, .85);
      s += pth('M94 62 l-3 9 M106 62 l-3 9 M118 62 l-3 9', 'none', { s: C.cool, sw: 2, lc: 1 });
      s += thermometer(252, 34, 46, .62, C.warm);
      s += txt(48, 74, '빛', { fs: 9, c: C.sub });
      s += txt(106, 90, '물', { fs: 9, c: C.cool });
      s += txt(252, 98, '온도', { fs: 9, c: C.warm });
      s += rect(154, 122, 10, 30, C.woodD, { r: 3 });
      s += circ(146, 116, 15, C.leaf, { s: C.leafD, sw: 1.4 });
      s += circ(172, 112, 17, C.leaf, { s: C.leafD, sw: 1.4 });
      s += circ(160, 98, 15, '#5CCB97', { s: C.leafD, sw: 1.4 });
      s += txt(160, 180, '빛·물·온도가 생물의 생활을 정해요', { fs: 9, c: C.ink });
    } else if (v === 'cactus') {
      s += rect(0, 0, 320, 128, '#FFF1D8', { r: 0 });
      s += circ(264, 36, 19, C.sun);
      s += rect(0, 128, 320, 62, '#E8D0A8', {});
      s += pth('M148 128 h24 v-50 q0 -12 -12 -12 q-12 0 -12 12z', '#5FAE7A', { s: '#3E8E5E', sw: 1.4 });
      s += pth('M82 128 h14 v-30 q0 -7 7 -7 q7 0 7 7 v9 h-5 v-7 h-4 v28 h10 q7 0 7 6 h-36z', '#5FAE7A', { s: '#3E8E5E', sw: 1.2 });
      s += pth('M212 128 h14 v-24 q0 -7 7 -7 q7 0 7 7 v8 h-5 v-6 h-4 v22 h10 q7 0 7 6 h-36z', '#5FAE7A', { s: '#3E8E5E', sw: 1.2 });
      for (var i = 0; i < 12; i++) {
        var sx = 143 + (i * 11 % 20), sy = 82 + i * 4;
        s += line(sx, sy, sx - 3, sy - 3, '#EAF8EE', { sw: 1 });
      }
      s += circ(160, 54, 6, '#FFC1D2');
      s += circ(160, 54, 2.4, C.sun);
      s += txt(70, 166, '잎이 가시로 변했어요', { fs: 9.5, c: '#8A6540' });
      s += txt(258, 76, '물을 아껴요', { fs: 8.5, c: '#B07828' });
    }
    return s;
  };

  /* ============================================================
     13. 지구와 달의 운동
     ============================================================ */
  A.earthmoon = function (v) {
    var s = '';
    if (v === 'rotation') {
      s += rect(0, 0, 320, 190, '#0F1B33', { r: 0 });
      s += circ(42, 96, 38, C.sun);
      s += pth('M80 70 l14 -8 M80 122 l14 8 M84 96 h16', 'none', { s: '#FFE9A8', sw: 2, lc: 1, op: .7 });
      s += arrow(96, 96, 132, 96, '#E8A21E', { sw: 1.6 });
      s += circ(210, 96, 50, '#2F7BC4');
      s += pth('M210 46 A50 50 0 0 1 210 146 Z', '#183350', { op: .82 });
      s += pth('M184 70 q16 -10 28 2 q-10 14 -24 10 q-8 -4 -4 -12z', '#5FC08A');
      s += pth('M226 104 q14 -4 18 8 q-8 12 -20 6 q-6 -8 2 -14z', '#5FC08A');
      s += pth('M210 46 A50 50 0 0 0 210 146', 'none', { s: '#8FD0F0', sw: 1.4, op: .7 });
      s += line(210, 20, 210, 172, '#8FD0F0', { sw: 1, d: '4 4', op: .55 });
      s += txt(174, 38, '낮', { fs: 9.5, c: '#FFE9A8', w: 800 });
      s += txt(248, 38, '밤', { fs: 9.5, c: '#C9D8EA', w: 800 });
      s += txt(210, 184, '지구가 하루에 한 번 자전해요', { fs: 8.8, c: '#C9D8EA' });
      s += txt(24, 150, '태양', { fs: 8.5, c: '#FFE7A8' });
    } else if (v === 'orbit') {
      s += rect(0, 0, 320, 190, '#0F1B33', { r: 0 });
      s += pth('M160 96 m-104 0 a104 44 0 1 0 208 0 a104 44 0 1 0 -208 0', 'none', { s: '#3E5C8A', sw: 1.4, d: '4 4' });
      s += circ(160, 96, 32, '#2F7BC4');
      s += pth('M144 76 q12 -8 22 2 q-8 12 -20 8 q-8 -4 -2 -10z', '#5FC08A');
      s += circ(56, 96, 11, '#D8DEE6');
      s += circ(160, 52, 11, '#D8DEE6');
      s += circ(264, 96, 11, '#D8DEE6');
      s += circ(160, 140, 11, '#D8DEE6', { op: .38 });
      s += arrow(192, 68, 220, 60, C.gold, { sw: 1.6 });
      s += txt(160, 184, '달은 지구 둘레를 약 한 달에 한 번 돌아요', { fs: 8.8, c: '#C9D8EA' });
      s += txt(160, 100, '지구', { fs: 9, c: '#EAF6FF', w: 900 });
    } else if (v === 'phases') {
      s += rect(0, 0, 320, 190, '#0F1B33', { r: 0 });
      var moons = [
        { x: 42, n: '초승달' }, { x: 100, n: '반달' }, { x: 160, n: '보름달' },
        { x: 220, n: '반달' }, { x: 278, n: '그믐달' }
      ];
      moons.forEach(function (m, i) {
        s += circ(m.x, 88, 20, '#2A3E5C');
        if (i === 0) { s += circ(m.x, 88, 20, '#F5EFD8'); s += circ(m.x - 9, 88, 20, '#0F1B33'); }
        else if (i === 1) s += pth('M' + m.x + ' 68 A20 20 0 0 1 ' + m.x + ' 108 Z', '#F5EFD8');
        else if (i === 2) s += circ(m.x, 88, 20, '#F5EFD8');
        else if (i === 3) s += pth('M' + m.x + ' 68 A20 20 0 0 0 ' + m.x + ' 108 Z', '#F5EFD8');
        else { s += circ(m.x, 88, 20, '#F5EFD8'); s += circ(m.x + 9, 88, 20, '#0F1B33'); }
        s += txt(m.x, 126, m.n, { fs: 8.5, c: '#C9D8EA' });
      });
      s += arrow(40, 150, 282, 150, '#3E5C8A', { sw: 1.4 });
      s += txt(160, 172, '태양 빛을 받는 부분을 보는 각도가 달라져요', { fs: 8.8, c: '#8FA9C8' });
    } else if (v === 'revolution') {
      s += rect(0, 0, 320, 190, '#0F1B33', { r: 0 });
      s += circ(160, 100, 26, C.sun);
      s += pth('M160 100 m-112 0 a112 58 0 1 0 224 0 a112 58 0 1 0 -224 0', 'none', { s: '#3E5C8A', sw: 1.4, d: '4 4' });
      s += circ(48, 100, 14, '#2F7BC4');
      s += circ(272, 100, 14, '#2F7BC4');
      s += txt(48, 132, '봄', { fs: 8.5, c: '#C9D8EA' });
      s += txt(272, 132, '가을', { fs: 8.5, c: '#C9D8EA' });
      s += starShape(70, 38, 4, '#FFFFFF');
      s += starShape(96, 28, 3, '#FFFFFF');
      s += starShape(122, 40, 2.6, '#FFFFFF');
      s += pth('M70 38 L96 28 L122 40', 'none', { s: '#7FA9E0', sw: 1.2, op: .8 });
      s += starShape(202, 34, 3.4, '#FFFFFF');
      s += starShape(230, 44, 2.8, '#FFFFFF');
      s += starShape(254, 32, 3, '#FFFFFF');
      s += pth('M202 34 L230 44 L254 32', 'none', { s: '#7FA9E0', sw: 1.2, op: .8 });
      s += arrow(120, 156, 200, 156, C.gold, { sw: 1.4 });
      s += txt(160, 176, '지구가 1년에 한 번 태양 둘레를 공전해요', { fs: 8.8, c: '#C9D8EA' });
    }
    return s;
  };

  /* ============================================================
     14. 여러 가지 기체
     ============================================================ */
  A.gas = function (v) {
    var s = '';
    if (v === 'oxygen') {
      s += ground(158);
      s += jar(112, 66, 88, 88, '#F6FDFF');
      s += line(156, 22, 156, 106, C.wood, { sw: 3, lc: 1 });
      s += pth('M156 104 q-9 10 0 18 q9 8 14 -2 q-6 -8 -14 -16z', C.sun, { cls: 'fx-flame' });
      s += pth('M156 108 q-4 6 0 11 q5 4 8 -1 q-3 -5 -8 -10z', '#FFF3C4');
      s += txt(160, 174, '꺼진 향이 다시 타올라요', { fs: 9.5, c: C.ink });
      s += txt(212, 52, '산소', { fs: 10, c: C.blueD, a: 'start' });
    } else if (v === 'co2') {
      s += ground(158);
      s += jar(112, 66, 88, 88, '#F3F9FC');
      s += rect(146, 104, 18, 40, '#FFF1D8', { r: 4, s: '#E0C9A0', sw: 1 });
      s += line(155, 104, 155, 96, '#8A6540', { sw: 2 });
      s += pth('M155 94 q-6 -8 0 -12 q5 4 0 12', 'none', { s: '#C9D6DF', sw: 1.6, lc: 1 });
      s += txt(160, 174, '촛불이 꺼져요', { fs: 9.5, c: C.ink });
      s += txt(212, 52, '이산화탄소', { fs: 9, c: C.sub, a: 'start' });
    } else if (v === 'hydrogen') {
      s += ground(164);
      for (var i = 0; i < 4; i++) {
        var bx = 118 + i * 26, by = 112 - i * 18;
        s += circ(bx, by, 9 + i, '#DDF3FF', { s: '#9EC6D8', sw: 1.2 });
        s += circ(bx - 3, by - 3, 2, '#FFFFFF', { op: .9 });
      }
      s += arrow(232, 100, 232, 44, C.mintD, { sw: 2 });
      s += txt(268, 72, '위로 떠요', { fs: 9, c: C.mintD, a: 'start' });
      s += txt(160, 180, '수소는 기체 중 가장 가벼워요', { fs: 9.5, c: C.ink });
    } else if (v === 'test') {
      s += ground(160);
      s += jar(42, 68, 78, 86, '#F6FDFF');
      s += pth('M80 106 q-7 10 0 16 q8 7 12 -2 q-5 -7 -12 -14z', C.sun, { cls: 'fx-flame' });
      s += line(80, 84, 80, 104, C.wood, { sw: 2.6, lc: 1 });
      s += txt(80, 60, '향이 타올라요', { fs: 9, c: C.ink });
      s += txt(80, 174, '산소', { fs: 11, c: C.blueD, w: 800 });
      s += jar(200, 68, 78, 86, '#F3F9FC');
      s += rect(232, 106, 16, 36, '#FFF1D8', { r: 4, s: '#E0C9A0', sw: 1 });
      s += pth('M240 104 q-5 -8 0 -12', 'none', { s: '#C9D6DF', sw: 1.8, lc: 1, op: .6 });
      s += txt(240, 60, '불이 꺼져요', { fs: 9, c: C.ink });
      s += txt(240, 174, '이산화탄소', { fs: 10.5, c: C.sub, w: 800 });
    }
    return s;
  };

  /* ============================================================
     15. 식물의 구조와 기능
     ============================================================ */
  A.plantparts = function (v) {
    var s = '';
    if (v === 'root') {
      s += rect(0, 0, 320, 112, '#EAF8FF', { r: 0 });
      s += rect(0, 112, 320, 78, '#D8B183', { r: 0 });
      s += line(0, 112, 320, 112, C.soilD, { sw: 2 });
      s += line(160, 112, 160, 54, C.leafD, { sw: 3.4, lc: 1 });
      s += pth('M160 74 q-26 -14 -36 -2 q12 12 36 8z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 62 q26 -14 36 -2 q-12 12 -36 8z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M160 112 q-4 24 -24 34 M160 112 q0 30 -10 42 M160 112 q6 26 22 36 M160 112 q16 18 34 20', 'none', { s: '#E8D5B0', sw: 2.6, lc: 1 });
      s += pth('M142 140 l-12 4 M156 148 l-8 6 M182 142 l12 4 M190 156 l8 2', 'none', { s: '#E8D5B0', sw: 1.6, lc: 1 });
      for (var i = 0; i < 6; i++) s += circ(52 + i * 40, 138 + (i % 3) * 14, 2.2, C.cool, { op: .65 });
      s += arrow(78, 148, 128, 132, C.cool, { sw: 1.6 });
      s += txt(160, 180, '뿌리: 물·양분 흡수, 식물 고정', { fs: 9, c: C.ink });
    } else if (v === 'stem') {
      s += ground(160);
      s += pth('M146 40 h28 v120 h-28z', '#F2FBFF', { s: C.glassS, sw: 1.8 });
      s += pth('M150 96 h20 v60 h-20z', '#E58FA8', { op: .85 });
      s += arrow(160, 132, 160, 62, '#C9567A', { sw: 2.4 });
      s += txt(186, 84, '물과 양분이', { fs: 9, c: '#C9567A', a: 'start' });
      s += txt(186, 96, '위로 올라가요', { fs: 9, c: '#C9567A', a: 'start' });
      s += rect(118, 128, 84, 30, '#E3F7F3', { r: 8 });
      s += txt(160, 148, '줄기 단면', { fs: 8.5, c: C.mintD });
      s += txt(160, 178, '줄기는 물과 양분의 길이에요', { fs: 9.5, c: C.ink });
    } else if (v === 'leaf') {
      s += rect(0, 0, 320, 190, '#F0FBFF', { r: 0 });
      s += circ(46, 40, 15, C.sun);
      for (var k = 0; k < 8; k++) {
        var a = k * Math.PI / 4;
        s += line(46 + Math.cos(a) * 19, 40 + Math.sin(a) * 19, 46 + Math.cos(a) * 25, 40 + Math.sin(a) * 25, C.sunD, { sw: 1.8, lc: 1 });
      }
      s += pth('M112 108 q42 -56 120 -22 q-20 64 -90 52 q-26 -6 -30 -30z', C.leaf, { s: C.leafD, sw: 1.8 });
      s += pth('M114 126 q46 -8 110 -34', 'none', { s: C.leafD, sw: 1.6, lc: 1 });
      s += pth('M144 112 l-6 -18 M166 106 l-2 -20 M188 98 l2 -18 M208 90 l4 -16', 'none', { s: C.leafD, sw: 1.1, op: .7 });
      for (var d = 0; d < 6; d++) s += circ(138 + d * 12, 110 - d * 4, 1.6, '#2E7A56', { op: .55 });
      s += arrow(292, 52, 240, 76, C.blue, { sw: 1.8 });
      s += txt(300, 48, 'CO₂', { fs: 8.4, c: C.blue, a: 'end' });
      s += arrow(238, 138, 286, 150, C.mintD, { sw: 1.8 });
      s += txt(298, 158, 'O₂', { fs: 8.4, c: C.mintD, a: 'end' });
      s += txt(160, 180, '잎: 빛을 이용해 양분을 만들어요(광합성)', { fs: 8.6, c: C.ink });
    } else if (v === 'flower') {
      s += rect(0, 0, 320, 118, '#EAF8FF', { r: 0 });
      s += rect(0, 118, 320, 72, '#D8B183', { r: 0 });
      s += line(0, 118, 320, 118, C.soilD, { sw: 2 });
      s += line(90, 118, 90, 62, C.leafD, { sw: 3, lc: 1 });
      s += pth('M90 96 q-22 -12 -30 -2 q10 10 30 6z', C.leaf, { s: C.leafD, sw: 1.4 });
      for (var p = 0; p < 6; p++) {
        var ang = p * Math.PI * 2 / 6;
        s += ell(90 + Math.cos(ang) * 12, 58 + Math.sin(ang) * 12, 8, 6, '#FFB6C8');
      }
      s += circ(90, 58, 6, C.sun);
      s += arrow(118, 78, 170, 88, C.sub, { sw: 2 });
      s += circ(222, 96, 26, '#F79A86', { s: '#D97A64', sw: 1.8 });
      s += pth('M222 70 q1 -9 9 -11', 'none', { s: '#8A6540', sw: 2.4, lc: 1 });
      s += pth('M224 72 q11 -9 16 2 q-9 7 -16 -2z', C.leaf, { s: C.leafD, sw: 1.1 });
      s += circ(222, 100, 16, '#FFF3E4');
      for (var q2 = 0; q2 < 5; q2++) s += ell(215 + (q2 % 3) * 7, 94 + Math.floor(q2 / 3) * 11, 2.2, 3.4, '#8A6540');
      s += txt(90, 24, '꽃', { fs: 10, c: C.ink });
      s += txt(222, 146, '열매(단면)', { fs: 9, c: C.ink });
      s += txt(160, 180, '꽃 → 열매 → 씨앗', { fs: 9.5, c: C.blueD });
    }
    return s;
  };

  /* ============================================================
     16. 전기의 이용
     ============================================================ */
  function bulb(x, y, on, s) {
    s = s || 1;
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    if (on) g += circ(0, 0, 24, '#FFE28A', { op: .2 });
    g += circ(0, 0, 15, on ? '#FFE28A' : '#DCE6EC', { s: on ? '#E8A21E' : '#B9C6CE', sw: 1.6 });
    g += pth('M-7 6 q0 -14 7 -14 q7 0 7 14z', on ? '#FFF6D8' : '#F4F8FA', { op: .9 });
    g += pth('M-4 10 v5 M0 10 v5 M4 10 v5', 'none', { s: '#8FA4B2', sw: 1.2 });
    g += rect(-5, 14, 10, 7, '#B9C6CE', { r: 2 });
    if (on) {
      for (var i = 0; i < 6; i++) {
        var a = -Math.PI / 2 + (i - 2.5) * .55;
        g += line(Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 26, Math.sin(a) * 26, '#F2B233', { sw: 1.6, lc: 1, op: .8 });
      }
    }
    g += '</g>';
    return g;
  }
  A.circuit = function (v) {
    var s = '';
    if (v === 'closed' || v === 'open') {
      s += ground(176);
      var isOpen = v === 'open';
      s += bulb(166, 50, !isOpen, 1.15);
      s += pth('M152 64 L152 44 H76 V150', 'none', { s: C.blue, sw: 3, lc: 1, lj: 1 });
      s += pth('M180 64 L180 44 H262 V150', 'none', { s: C.red, sw: 3, lc: 1, lj: 1 });
      s += pth('M76 150 H262', 'none', { s: '#8FA4B2', sw: 3, lc: 1 });
      s += rect(118, 140, 64, 20, '#4A5C68', { r: 5 });
      s += rect(118, 140, 64, 7, '#C9A06A', { r: 3 });
      s += rect(182, 148, 6, 5, '#8FA4B2', { r: 2 });
      s += txt(150, 154, '−', { fs: 11, c: '#E8F1F6', w: 900 });
      s += txt(174, 154, '+', { fs: 11, c: '#E8F1F6', w: 900 });
      s += txt(126, 134, '전지', { fs: 8.2, c: C.sub, a: 'start' });
      if (isOpen) {
        s += pth('M234 44 L234 58', 'none', { s: '#8FA4B2', sw: 3, lc: 1 });
        s += line(234, 58, 252, 44, '#B9C6CE', { sw: 3.4, lc: 1 });
        s += circ(234, 58, 3, '#8FA4B2');
        s += txt(258, 66, '끊긴 곳', { fs: 9, c: C.redD, a: 'start' });
        s += arrow(256, 72, 244, 62, C.redD, { sw: 1.1 });
        s += txt(160, 172, '길이 끊기면 불이 꺼져요', { fs: 9.5, c: C.ink });
      } else {
        s += arrow(96, 74, 118, 74, C.blue, { sw: 1.5, op: .7 });
        s += arrow(216, 74, 238, 74, C.red, { sw: 1.5, op: .7 });
        s += txt(160, 26, '길이 이어져 불이 켜져요', { fs: 9.5, c: C.ink });
        s += txt(160, 172, '전지 → 전선 → 전구 → 전지', { fs: 9, c: C.sub });
      }
    } else if (v === 'save') {
      s += ground(160);
      s += rect(100, 56, 130, 76, '#FFFFFF', { r: 12, s: C.line, sw: 1.6 });
      s += txt(165, 80, '대기 전력', { fs: 9.5, c: C.sub });
      s += txt(165, 106, '0 W', { fs: 16, c: C.mintD, w: 900 });
      s += pth('M28 122 q10 -8 20 0 t20 0', 'none', { s: '#4A5C68', sw: 3, lc: 1 });
      s += rect(36, 108, 26, 18, '#4A5C68', { r: 4 });
      s += line(44, 106, 52, 96, '#C9D6DF', { sw: 2.4, lc: 1 });
      s += line(56, 106, 64, 96, '#C9D6DF', { sw: 2.4, lc: 1 });
      s += txt(66, 148, '플러그를 뽑아요', { fs: 9, c: C.ink });
      s += txt(160, 178, '쓰지 않을 때는 플러그를 뽑아요', { fs: 9, c: C.sub });
    } else if (v === 'safety') {
      s += ground(164);
      s += rect(120, 66, 76, 66, '#FFFDF7', { r: 10, s: C.line, sw: 1.6 });
      s += circ(148, 92, 5, '#4A5C68');
      s += circ(170, 92, 5, '#4A5C68');
      s += rect(142, 112, 8, 10, '#4A5C68', { r: 2 });
      s += rect(168, 112, 8, 10, '#4A5C68', { r: 2 });
      s += pth('M212 58 l26 44 h-52z', '#FFE0A8', { s: '#E8A21E', sw: 2 });
      s += txt(212, 92, '!', { fs: 18, c: '#C9762B', w: 900 });
      s += hand(66, 118, .95, 42);
      s += pth('M96 150 q-4 8 -12 10 M104 156 q-2 8 -10 12', 'none', { s: C.cool, sw: 2, lc: 1 });
      s += circ(104, 162, 2.6, C.cool);
      s += txt(160, 180, '젖은 손으로 만지지 않아요', { fs: 9.5, c: C.redD });
    }
    return s;
  };

  /* ============================================================
     17. 화산과 지진
     ============================================================ */
  function volcanoCone(x, y, w, h) {
    var s = '';
    s += pth('M' + x + ' ' + (y + h) + ' L' + (x + w * .38) + ' ' + y + ' H' + (x + w * .62) + ' L' + (x + w) + ' ' + (y + h) + ' Z',
      '#9E8B7E', { s: '#7C6A5E', sw: 1.6, lj: 1 });
    s += pth('M' + (x + w * .38) + ' ' + y + ' H' + (x + w * .62) + ' L' + (x + w * .58) + ' ' + (y + 14) + ' H' + (x + w * .42) + ' Z',
      '#5B4A40', { lj: 1 });
    s += pth('M' + (x + w * .05) + ' ' + (y + h * .78) + ' q' + (w * .3) + ' -12 ' + (w * .52) + ' 2 q' + (w * .26) + ' 10 ' + (w * .38) + ' -4',
      'none', { s: '#857264', sw: 1.4, op: .8 });
    return s;
  }
  A.volcano = function (v) {
    var s = '';
    if (v === 'magma') {
      s += rect(0, 0, 320, 44, '#EAF6FF', { r: 0 });
      s += circ(280, 22, 11, C.sun);
      s += cloud(70, 20, .7);
      s += rect(0, 44, 320, 146, '#D8C3A5', { r: 0 });
      s += rect(0, 44, 320, 16, '#E4D3B9', { r: 0 });
      s += rect(0, 104, 320, 12, '#C6AE8C', { r: 0, op: .8 });
      s += rect(0, 150, 320, 10, '#B99E7C', { r: 0, op: .7 });
      s += pth('M150 44 q-8 24 2 42 q10 20 2 38 M168 44 q8 22 -2 40 q-8 20 0 40', 'none', { s: '#B69C7C', sw: 7, lc: 1, op: .45 });
      s += ell(160, 150, 74, 30, '#B9A083', { s: '#A78D71', sw: 1.4 });
      s += ell(160, 150, 60, 22, '#F2705B', { op: .95 });
      s += ell(160, 148, 42, 14, '#FF9A6B', { op: .9 });
      s += ell(156, 145, 20, 6, '#FFD07A', { op: .85 });
      s += arrow(160, 122, 160, 96, '#D9543F', { sw: 2.4 });
      s += arrow(126, 126, 104, 102, '#D9543F', { sw: 1.8, op: .8 });
      s += arrow(194, 126, 216, 102, '#D9543F', { sw: 1.8, op: .8 });
      s += txt(160, 108, '마그마', { fs: 10, c: '#8A3A28', w: 800 });
      s += txt(264, 62, '땅', { fs: 9, c: '#8A6F52' });
      s += txt(160, 184, '땅속 깊은 곳에 뜨거운 마그마가 있어요', { fs: 9, c: '#5B4A40' });
    } else if (v === 'erupt') {
      s += rect(0, 0, 320, 190, '#FDF3E4', { r: 0 });
      s += circ(38, 30, 13, C.sun);
      s += cloud(250, 26, .8);
      s += ground(152, '#E2EEDF');
      s += volcanoCone(58, 52, 212, 100);
      s += pth('M118 64 q10 -22 24 -6 q8 -20 20 -2 q10 -8 16 8 q-14 10 -30 4 q-16 6 -30 -4z', '#5B4A40', { op: .35 });
      s += circ(122, 22, 13, '#9A8C82', { op: .55 });
      s += circ(150, 12, 10, '#9A8C82', { op: .45 });
      s += circ(178, 24, 12, '#9A8C82', { op: .5 });
      s += circ(208, 16, 8, '#9A8C82', { op: .4 });
      s += pth('M150 64 q-6 -24 10 -30 q4 -12 14 -4 q6 -10 12 2 q-8 12 -18 12 q-8 10 -18 20z', C.red, { cls: 'fx-flame' });
      s += pth('M158 62 q-4 -16 8 -20 q6 -6 10 4 q-6 8 -4 12 q-8 0 -14 4z', '#FFC46B');
      s += pth('M186 64 q14 22 20 44 q4 16 14 30', 'none', { s: '#F2705B', sw: 10, lc: 1, lj: 1 });
      s += pth('M186 64 q14 22 20 44 q4 16 14 30', 'none', { s: '#FFD07A', sw: 3, lc: 1, op: .9 });
      s += txt(148, 92, '용암', { fs: 9, c: '#FFF6E2', w: 800 });
      s += txt(292, 44, '화산재', { fs: 8.6, c: '#7C6A5E', a: 'end' });
      s += txt(160, 178, '마그마가 뚫고 나와요 = 화산 분출', { fs: 9, c: '#5B4A40' });
    } else if (v === 'lava') {
      s += rect(0, 0, 320, 60, '#F6E9D8', { r: 0 });
      s += ground(144, '#DDEBD9');
      s += volcanoCone(10, 46, 168, 100);
      s += pth('M74 48 q6 -16 18 -6 q6 -12 16 2 q-10 8 -18 4 q-8 4 -16 0z', C.red, {});
      s += pth('M78 54 q22 26 34 52 q10 20 34 22 q20 2 26 14 H120 q-14 -34 -42 -88z', '#F2705B', { s: '#D9543F', sw: 1.2, lj: 1 });
      s += pth('M84 62 q20 24 30 46', 'none', { s: '#FFD07A', sw: 2.4, lc: 1, op: .85 });
      for (var i = 0; i < 16; i++) {
        s += circ(28 + (i * 47) % 268, 18 + (i * 29) % 108, 1.6 + (i % 3) * .7, '#A2938A', { op: .5 });
      }
      s += pth('M250 144 h34 v-24 h26 v24', 'none', { s: '#7C6A5E', sw: 2.4, lj: 1 });
      s += rect(250, 144, 60, 8, '#C9BFAE', { r: 2 });
      s += txt(280, 132, '집', { fs: 8.4, c: '#7C6A5E' });
      s += txt(170, 70, '용암이 흘러내려요', { fs: 9.2, c: '#8A3A28' });
      s += txt(160, 180, '화산재가 바람을 타고 멀리까지 퍼져요', { fs: 9, c: '#5B4A40' });
    } else if (v === 'quake') {
      s += rect(0, 0, 320, 190, '#F4F7FA', { r: 0 });
      s += ground(148, '#E4EEE7');
      s += pth('M0 148 q40 -6 76 2 q50 12 92 -2 q56 -10 152 2', 'none', { s: '#C9DCCF', sw: 2 });
      s += '<g transform="rotate(-6 118 106)">' +
        pth('M74 98 L118 76 L162 98 Z', '#E88E6E', { s: '#C9762B', sw: 1.4, lj: 1 }) +
        rect(84, 98, 68, 50, '#FFFDF7', { r: 4, s: '#B9C9D4', sw: 1.8 }) +
        rect(84, 98, 26, 50, '#EDF5FA', { r: 3, s: '#B9C9D4', sw: 1 }) +
        rect(126, 112, 16, 12, '#BFE3F7', { r: 2, s: '#B9C9D4', sw: 1 }) +
        rect(106, 126, 14, 22, '#DCC9A9', { r: 2, s: '#C2AC8A', sw: 1 }) + '</g>';
      s += pth('M212 148 q-4 -30 4 -44 M212 148 q-12 -20 -22 -30 M212 148 q10 -22 24 -30', 'none', { s: '#8A6540', sw: 3, lc: 1 });
      s += circ(192, 100, 13, C.leaf, { s: C.leafD, sw: 1.4 });
      s += circ(232, 96, 15, C.leaf, { s: C.leafD, sw: 1.4 });
      s += circ(212, 86, 13, '#5CCB97', { s: C.leafD, sw: 1.4 });
      s += pth('M60 150 l10 8 l-8 8 l12 8 l-6 8 M244 150 l-8 8 l10 8 l-8 8', 'none', { s: '#8A6F52', sw: 2.2, lc: 1 });
      s += pth('M32 62 q10 12 0 24', 'none', { s: '#7FA9E0', sw: 2, lc: 1, op: .8 });
      s += pth('M42 54 q16 20 0 40', 'none', { s: '#7FA9E0', sw: 2, lc: 1, op: .55 });
      s += rect(250, 60, 58, 42, '#FFFFFF', { r: 6, s: C.line, sw: 1.6 });
      s += pth('M256 84 h6 l5 -14 l6 24 l6 -18 l5 12 l5 -6 h9', 'none', { s: '#E0573F', sw: 2, lc: 1, lj: 1 });
      s += txt(279, 116, '지진계', { fs: 8.4, c: C.sub });
      s += txt(160, 26, '땅이 흔들려요', { fs: 10, c: '#3F5A6B', w: 800 });
      s += txt(160, 182, '땅속 힘이 갑자기 풀리면 지진이에요', { fs: 9, c: '#5B4A40' });
    }
    return s;
  };

  /* ============================================================
     18. 물체의 무게
     ============================================================ */
  function beaker(x, y, w, h, color, fillH) {
    var s = '';
    s += pth('M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h) +
      ' L' + x + ' ' + (y + h) + ' Z', C.glass, { s: C.glassS, sw: 1.8, lj: 1 });
    if (color && fillH > 0) {
      s += rect(x + 2, y + h - fillH, w - 4, fillH - 2, color, { r: 2, op: .92 });
      s += rect(x + 3, y + h - fillH, w - 6, 2.2, '#FFFFFF', { r: 1, op: .5 });
    }
    s += line(x + 1, y, x + w - 1, y, C.glassS, { sw: 2.2, lc: 1 });
    return s;
  }
  function flame(x, cy, w, h, outer, inner) {
    var s = pth('M' + x + ' ' + (cy - h) +
      ' Q' + (x + w) + ' ' + (cy - h * .45) + ' ' + (x + w * .55) + ' ' + cy +
      ' Q' + (x + w * .3) + ' ' + (cy + h * .28) + ' ' + x + ' ' + (cy + h * .28) +
      ' Q' + (x - w * .3) + ' ' + (cy + h * .28) + ' ' + (x - w * .55) + ' ' + cy +
      ' Q' + (x - w) + ' ' + (cy - h * .45) + ' ' + x + ' ' + (cy - h) + ' Z', outer || '#FFC46B', { cls: 'fx-flame' });
    s += pth('M' + x + ' ' + (cy - h * .54) +
      ' Q' + (x + w * .52) + ' ' + (cy - h * .24) + ' ' + (x + w * .3) + ' ' + (cy + h * .08) +
      ' Q' + (x + w * .14) + ' ' + (cy + h * .24) + ' ' + x + ' ' + (cy + h * .24) +
      ' Q' + (x - w * .14) + ' ' + (cy + h * .24) + ' ' + (x - w * .3) + ' ' + (cy + h * .08) +
      ' Q' + (x - w * .52) + ' ' + (cy - h * .24) + ' ' + x + ' ' + (cy - h * .54) + ' Z', inner || '#FFE2A8');
    return s;
  }
  function candle(x, y, w, h) {
    var s = rect(x, y, w, h, '#FFF6E2', { r: 3, s: '#E3CFA6', sw: 1.4 });
    s += rect(x + 2.5, y + 4, 3, h - 9, '#FFFFFF', { r: 1.5, op: .8 });
    s += line(x + w / 2, y, x + w / 2, y - 6, '#6E5B4A', { sw: 1.8, lc: 1 });
    return s;
  }
  A.weight = function (v) {
    var s = '';
    if (v === 'compare') {
      s += ground(160);
      s += ell(82, 82, 30, 36, '#F7A8BC', { s: '#E07F98', sw: 2 });
      s += pth('M82 116 l-6 9 h12 z', '#E07F98');
      s += pth('M82 125 q8 16 -2 26', 'none', { s: '#C4A6AE', sw: 1.6, lc: 1 });
      s += pth('M66 68 q7 -7 14 -3', 'none', { s: '#FFFFFF', sw: 3, lc: 1, op: .75 });
      s += hand(82, 148, .95, 0);
      s += txt(82, 42, '큰 풍선', { fs: 10.5, c: C.ink });
      s += txt(82, 184, '커도 가벼워요', { fs: 9.4, c: C.mintD });
      s += circ(232, 136, 15, '#93A9B8', { s: '#6D8695', sw: 1.8 });
      s += pth('M224 130 q5 -5 11 -4', 'none', { s: '#FFFFFF', sw: 2.6, lc: 1, op: .55 });
      s += hand(232, 162, .9, 0);
      s += txt(232, 104, '작은 쇠구슬', { fs: 10.5, c: C.ink });
      s += txt(232, 184, '작아도 무거워요', { fs: 9.4, c: C.redD });
    } else if (v === 'balance') {
      s += ground(158);
      s += rect(150, 88, 12, 60, '#D9C4A3', { s: '#C2AC8A', sw: 1.2 });
      s += rect(120, 148, 72, 10, '#C2AC8A', { r: 4, s: '#A9906C', sw: 1.2 });
      s += circ(156, 86, 5, '#8FA4B2');
      s += pth('M156 78 l-5 -10 h10 z', '#8FA4B2');
      s += line(64, 98, 250, 80, '#A9906C', { sw: 5, lc: 1 });
      s += line(64, 98, 46, 126, C.line, { sw: 1.4 });
      s += line(64, 98, 82, 126, C.line, { sw: 1.4 });
      s += ell(64, 130, 26, 5, '#E3EDF3', { s: '#B9C9D4', sw: 1.4 });
      s += line(250, 80, 232, 106, C.line, { sw: 1.4 });
      s += line(250, 80, 268, 106, C.line, { sw: 1.4 });
      s += ell(250, 110, 26, 5, '#E3EDF3', { s: '#B9C9D4', sw: 1.4 });
      s += rect(44, 112, 18, 18, '#9EC7E8', { r: 3, s: '#6FA9D6', sw: 1.2 });
      s += rect(66, 112, 18, 18, '#9EC7E8', { r: 3, s: '#6FA9D6', sw: 1.2 });
      s += rect(240, 92, 20, 18, '#9EC7E8', { r: 3, s: '#6FA9D6', sw: 1.2 });
      s += txt(160, 28, '기울어진 쪽이 더 무거워요', { fs: 10, c: C.ink });
      s += txt(64, 152, '무거워요', { fs: 9, c: C.sub });
      s += txt(250, 132, '가벼워요', { fs: 9, c: C.sub });
    } else if (v === 'scale') {
      s += pth('M166 6 v9', 'none', { s: '#8FA4B2', sw: 2, lc: 1 });
      s += circ(166, 18, 8, 'none', { s: '#A8D5EC', sw: 2.4 });
      s += rect(144, 24, 44, 84, '#F4FCFF', { r: 9, s: '#A8D5EC', sw: 1.8 });
      for (var i = 1; i <= 6; i++) s += line(150, 24 + i * 11.5, 166, 24 + i * 11.5, '#9EC3D8', { sw: 1.1 });
      s += txt(174, 42, '0', { fs: 7.5, c: C.sub, a: 'start' });
      s += txt(174, 65, '100', { fs: 7, c: C.sub, a: 'start' });
      s += txt(174, 88, '200', { fs: 7, c: C.sub, a: 'start' });
      s += line(146, 76, 184, 76, C.red, { sw: 2 });
      s += pth('M166 108 v10', 'none', { s: '#8FA4B2', sw: 2.4, lc: 1 });
      s += pth('M158 118 q8 8 16 0', 'none', { s: '#8FA4B2', sw: 2.2, lc: 1 });
      s += rect(144, 126, 44, 30, '#DCC9A9', { r: 3, s: '#C2AC8A', sw: 1.4 });
      s += line(148, 138, 184, 138, '#C2AC8A', { sw: 1.2 });
      s += txt(166, 176, '눈금을 읽어 무게를 숫자로 알아요', { fs: 9.4, c: C.ink });
      s += txt(232, 76, '단위는 g(그램)', { fs: 9.2, c: C.sub });
      s += txt(232, 92, '무거우면 kg(킬로그램)', { fs: 8.6, c: C.sub });
      s += line(220, 78, 190, 76, C.line, { sw: 1, d: '3 3' });
    } else if (v === 'shape') {
      s += ground(150);
      s += ell(74, 116, 27, 23, '#DE9A6B', { s: '#BE7A4E', sw: 1.8 });
      s += ell(64, 106, 8, 5, '#EFB98F', { op: .85 });
      s += arrow(112, 116, 136, 116, C.sub, { sw: 2 });
      s += rect(144, 102, 98, 27, '#DE9A6B', { r: 13, s: '#BE7A4E', sw: 1.8 });
      s += rect(156, 108, 30, 6, '#EFB98F', { r: 3, op: .7 });
      s += txt(74, 152, '동글동글한 점토', { fs: 9, c: C.sub });
      s += txt(193, 152, '길쭉한 점토', { fs: 9, c: C.sub });
      s += txt(160, 182, '모양이 달라져도 무게는 그대로예요', { fs: 9.6, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     19. 뼈와 근육
     ============================================================ */
  function boneSeg(x1, y1, x2, y2, w) {
    return line(x1, y1, x2, y2, '#C6D8E4', { sw: w + 3, lc: 1 }) +
      line(x1, y1, x2, y2, '#FFFFFF', { sw: w, lc: 1 });
  }
  function ribSeg(d) {
    return pth(d, 'none', { s: '#C6D8E4', sw: 5.2, lc: 1, lj: 1 }) +
      pth(d, 'none', { s: '#FFFFFF', sw: 2.8, lc: 1, lj: 1 });
  }
  A.bones = function (v) {
    var s = '';
    if (v === 'skeleton') {
      s += ell(160, 176, 44, 5, '#DCEBF5');
      s += circ(160, 40, 16, '#FFFFFF', { s: '#C6D8E4', sw: 2 });
      s += pth('M151 51 q9 7 18 0', 'none', { s: '#C6D8E4', sw: 1.6, lc: 1 });
      s += circ(153.5, 37, 4, '#E7F1F7', { s: '#C6D8E4', sw: 1 });
      s += circ(166.5, 37, 4, '#E7F1F7', { s: '#C6D8E4', sw: 1 });
      s += boneSeg(160, 56, 160, 110, 6);
      for (var i = 0; i < 8; i++) s += line(154, 58 + i * 6.6, 166, 58 + i * 6.6, '#D8E7F0', { sw: 1 });
      s += ribSeg('M158 64 q-26 2 -28 16');
      s += ribSeg('M162 64 q26 2 28 16');
      s += ribSeg('M158 75 q-23 2 -25 14');
      s += ribSeg('M162 75 q23 2 25 14');
      s += ribSeg('M158 86 q-18 2 -20 11');
      s += ribSeg('M162 86 q18 2 20 11');
      s += circ(160, 80, 5, '#F7B0BC', { op: .55 });
      s += boneSeg(140, 62, 124, 96, 7);
      s += boneSeg(124, 96, 117, 120, 6);
      s += boneSeg(180, 62, 196, 96, 7);
      s += boneSeg(196, 96, 203, 120, 6);
      s += circ(124, 96, 5, '#FFFFFF', { s: '#C6D8E4', sw: 1.4 });
      s += circ(196, 96, 5, '#FFFFFF', { s: '#C6D8E4', sw: 1.4 });
      s += pth('M146 107 q14 10 28 0 q-1 12 -14 14 q-13 -2 -14 -14z', '#FFFFFF', { s: '#C6D8E4', sw: 1.8 });
      s += boneSeg(150, 120, 147, 148, 7);
      s += boneSeg(147, 148, 145, 170, 6);
      s += boneSeg(170, 120, 173, 148, 7);
      s += boneSeg(173, 148, 175, 170, 6);
      s += circ(147, 148, 5, '#FFFFFF', { s: '#C6D8E4', sw: 1.4 });
      s += circ(173, 148, 5, '#FFFFFF', { s: '#C6D8E4', sw: 1.4 });
      s += circ(201, 52, 2.6, C.blueD);
      s += line(199, 52, 178, 44, C.blueD, { sw: 1, d: '3 3' });
      s += txt(202, 45, '머리뼈', { fs: 8.6, c: C.blueD, a: 'start' });
      s += txt(232, 84, '갈비뼈', { fs: 8.6, c: C.blueD, a: 'start' });
      s += line(229, 83, 190, 80, C.blueD, { sw: 1, d: '3 3' });
      s += txt(24, 152, '팔·다리뼈', { fs: 8.6, c: C.blueD, a: 'start' });
      s += line(74, 151, 140, 146, C.blueD, { sw: 1, d: '3 3' });
      s += txt(160, 184, '뼈는 몸을 받치고 기관을 보호해요', { fs: 9.4, c: C.ink });
    } else if (v === 'joint') {
      s += ground(160);
      s += boneSeg(104, 44, 104, 106, 11);
      s += boneSeg(104, 106, 148, 144, 10);
      s += circ(104, 106, 13, '#FFE9D6', { s: '#E8B894', sw: 2 });
      s += circ(104, 106, 5, '#FFFFFF', { s: '#E8B894', sw: 1.4 });
      s += pth('M128 74 q26 6 30 26', 'none', { s: C.blue, sw: 2, d: '5 4' });
      s += arrow(158, 100, 152, 116, C.blue, { sw: 2 });
      s += txt(146, 62, '여기서 꺾여요', { fs: 9, c: C.blueD, a: 'start' });
      s += txt(70, 106, '관절', { fs: 9.6, c: '#B9764E', a: 'end' });
      s += line(74, 110, 90, 110, '#C99A76', { sw: 1, d: '3 3' });
      s += txt(160, 182, '뼈와 뼈가 만나는 관절에서 몸이 꺾여요', { fs: 9.4, c: C.ink });
      s += kid(246, 118, 1.05, { shirt: C.mint });
    } else if (v === 'muscle') {
      s += ground(160);
      s += pth('M108 52 L110 110 L152 142', 'none', { s: '#E8B894', sw: 22, lc: 1, lj: 1 });
      s += pth('M108 52 L110 110 L152 142', 'none', { s: '#FFDCC0', sw: 17, lc: 1, lj: 1 });
      s += '<g transform="rotate(3 106 82)">' + ell(106, 82, 8.5, 19, '#F2705B', { op: .85 }) + '</g>';
      s += '<g transform="rotate(3 106 82)">' + ell(104, 76, 3, 8, '#FFB3A4', { op: .9 }) + '</g>';
      s += arrow(152, 62, 120, 76, C.red, { sw: 2 });
      s += txt(156, 54, '근육이 줄며 당겨요', { fs: 8.8, c: C.redD, a: 'start' });
      s += txt(58, 92, '근육', { fs: 9.6, c: '#B7412F', a: 'end' });
      s += line(62, 90, 94, 84, '#D07A66', { sw: 1, d: '3 3' });
      s += txt(160, 184, '근육이 뼈를 당겨 팔이 움직여요', { fs: 9.4, c: C.ink });
    } else if (v === 'pair') {
      s += txt(160, 24, '근육은 짝을 지어 번갈아 당겨요', { fs: 9.8, c: C.ink });
      s += line(160, 36, 160, 150, '#DCEBF5', { sw: 1.4, d: '4 4' });
      s += pth('M84 62 L84 104 L126 84', 'none', { s: '#E8B894', sw: 14, lc: 1, lj: 1 });
      s += pth('M84 62 L84 104 L126 84', 'none', { s: '#FFDCC0', sw: 10, lc: 1, lj: 1 });
      s += '<g transform="rotate(-34 88 92)">' + ell(88, 92, 13, 7, '#F2705B', { op: .85 }) + '</g>';
      s += txt(84, 42, '구부릴 때', { fs: 9, c: C.redD });
      s += txt(84, 154, '앞쪽 근육이 당겨요', { fs: 8.6, c: C.sub });
      s += pth('M236 62 L236 146', 'none', { s: '#E8B894', sw: 14, lc: 1 });
      s += pth('M236 62 L236 146', 'none', { s: '#FFDCC0', sw: 10, lc: 1 });
      s += '<g transform="rotate(0 243 92)">' + ell(243, 92, 7, 13, '#F2705B', { op: .85 }) + '</g>';
      s += txt(236, 42, '펼 때', { fs: 9, c: C.redD });
      s += txt(236, 166, '뒤쪽 근육이 당겨요', { fs: 8.6, c: C.sub });
      s += txt(160, 182, '한 근육은 당기기만 해서 짝이 필요해요', { fs: 8.8, c: C.sub });
    }
    return s;
  };

  /* ============================================================
     20. 산과 염기
     ============================================================ */
  function litmusStrip(x, y, color) {
    var s = rect(x, y, 10, 30, color, { r: 2, s: '#B9C9D4', sw: 1 });
    for (var i = 0; i < 4; i++) s += line(x + 2, y + 6 + i * 6, x + 8, y + 6 + i * 6, '#FFFFFF', { sw: .8, op: .35 });
    return s;
  }
  A.acidbase = function (v) {
    var s = '';
    if (v === 'life') {
      s += ground(156);
      s += ell(66, 120, 20, 17, '#F7D64A', { s: '#D9B335', sw: 2 });
      s += pth('M82 110 q7 3 4 9 q-4 -2 -6 -4z', '#D9B335');
      s += pth('M50 130 q-7 3 -2 8 q4 -2 5 -5z', '#D9B335');
      s += pth('M52 122 q14 -8 28 0', 'none', { s: '#E8C94A', sw: 1, op: .9 });
      s += pth('M70 104 q12 -10 22 -3 q-10 10 -22 3z', C.leaf, { s: C.leafD, sw: 1 });
      s += rect(112, 96, 34, 58, '#EAF6E4', { r: 5, s: '#A8D5A0', sw: 1.8 });
      s += rect(122, 82, 14, 16, '#EAF6E4', { s: '#A8D5A0', sw: 1.6 });
      s += rect(120, 76, 18, 8, '#8FBF86', { r: 2 });
      s += rect(117, 112, 24, 16, '#FFFFFF', { r: 2, s: '#CFE4C9', sw: 1 });
      s += txt(129, 124, '식초', { fs: 7.6, c: C.leafD });
      s += txt(97, 178, '산성 · 신맛', { fs: 9.4, c: C.redD });
      s += rect(196, 124, 74, 26, '#BFE3F7', { r: 9, s: '#8FC6E4', sw: 1.8 });
      s += rect(204, 132, 22, 5, '#FFFFFF', { r: 2.5, op: .7 });
      s += circ(196, 112, 6, '#FFFFFF', { s: '#A8D5EC', sw: 1.4 });
      s += circ(212, 104, 4, '#FFFFFF', { s: '#A8D5EC', sw: 1.2 });
      s += circ(226, 112, 3.2, '#FFFFFF', { s: '#A8D5EC', sw: 1 });
      s += txt(233, 178, '염기성 · 미끌미끌', { fs: 9.4, c: C.blueD });
      s += txt(160, 30, '집에 있는 산성·염기성 용액', { fs: 9.8, c: C.ink });
      s += txt(160, 48, '식초·레몬은 산성, 비누·세제는 염기성', { fs: 8.4, c: C.sub });
    } else if (v === 'litmus') {
      s += txt(160, 30, '리트머스 종이의 색 변화', { fs: 9.8, c: C.ink });
      s += litmusStrip(58, 46, '#3D86E8');
      s += arrow(63, 78, 63, 92, C.sub, { sw: 1.6 });
      s += litmusStrip(58, 96, '#E0573F');
      s += beaker(40, 96, 66, 58, '#F5F9E8', 44);
      s += txt(73, 170, '산성 → 파랑이 빨강', { fs: 8.8, c: C.redD });
      s += litmusStrip(228, 46, '#E0573F');
      s += arrow(233, 78, 233, 92, C.sub, { sw: 1.6 });
      s += litmusStrip(228, 96, '#3D86E8');
      s += beaker(210, 96, 66, 58, '#EAF3FA', 44);
      s += txt(243, 170, '염기성 → 빨강이 파랑', { fs: 8.8, c: C.blueD });
      s += txt(160, 184, '종이의 색이 변하면 용액의 성질을 알 수 있어요', { fs: 8.6, c: C.sub });
    } else if (v === 'cabbage') {
      s += txt(160, 28, '양배추 지시약은 색이 여러 가지로 변해요', { fs: 9.4, c: C.ink });
      var cols = ['#E0573F', '#C86FA0', '#8A6BE0', '#4FC08D'];
      var names = ['강한 산', '약한 산', '중성', '염기성'];
      for (var i = 0; i < 4; i++) {
        var cx0 = 20 + i * 74;
        s += rect(cx0, 48, 34, 8, '#DCEBF5', { r: 3, s: '#B9CFDB', sw: 1 });
        s += pth('M' + (cx0 + 17) + ' 56 v12', 'none', { s: '#A8D5EC', sw: 2.4, lc: 1 });
        s += rect(cx0 + 2, 70, 30, 62, C.glass, { r: 4, s: C.glassS, sw: 1.6 });
        s += rect(cx0 + 4, 92, 26, 38, cols[i], { r: 2, op: .95 });
        s += ell(cx0 + 17, 92, 13, 2.4, '#FFFFFF', { op: .45 });
        s += txt(cx0 + 17, 150, names[i], { fs: 8.6, c: C.ink });
      }
      s += txt(160, 176, '산성이 강할수록 붉게, 염기성은 초록으로 변해요', { fs: 8.2, c: C.sub });
    } else if (v === 'neutral') {
      s += txt(160, 28, '산과 염기를 섞으면 서로의 성질이 약해져요', { fs: 9.4, c: C.ink });
      s += beaker(52, 84, 72, 72, '#F1F6E4', 54);
      s += pth('M104 60 h26 q8 0 8 8 v10', 'none', { s: '#C2AC8A', sw: 3, lc: 1 });
      s += ell(122, 82, 12, 5, '#FFFFFF', { s: '#C2AC8A', sw: 1.2 });
      s += rect(126, 46, 22, 12, '#FFFFFF', { r: 2, s: '#C2AC8A', sw: 1.2 });
      s += circ(74, 112, 5, '#FFFFFF', { s: '#CFE0B8', sw: 1.2, cls: 'fx-bub' });
      s += circ(92, 126, 3.6, '#FFFFFF', { s: '#CFE0B8', sw: 1, cls: 'fx-bub2' });
      s += circ(104, 104, 3, '#FFFFFF', { s: '#CFE0B8', sw: 1, cls: 'fx-bub' });
      s += circ(82, 96, 2.6, '#FFFFFF', { s: '#CFE0B8', sw: 1, cls: 'fx-bub2' });
      s += txt(88, 176, '부글부글 거품', { fs: 9, c: C.leafD });
      s += arrow(140, 120, 176, 120, C.sub, { sw: 2 });
      s += beaker(192, 84, 72, 72, '#EAF3FA', 54);
      s += litmusStrip(224, 96, '#8A6BE0');
      s += txt(228, 176, '색이 거의 그대로', { fs: 9, c: C.blueD });
    }
    return s;
  };

  /* ============================================================
     21. 연소와 소화
     ============================================================ */
  A.burn = function (v) {
    var s = '';
    if (v === 'burn') {
      s += ground(160);
      s += ell(160, 158, 52, 7, '#DDE7EE', { s: '#B9C9D4', sw: 1.2 });
      s += candle(150, 112, 20, 46);
      s += flame(160, 112, 9, 24, '#FFB347', '#FFE2A8');
      s += rect(118, 46, 84, 112, '#DCEEFA', { r: 10, s: C.glassS, sw: 2, op: .5 });
      s += pth('M126 46 q34 -12 68 0', 'none', { s: C.glassS, sw: 2, op: .7 });
      s += circ(160, 40, 4, '#C9DCE6');
      s += ell(134, 76, 3.4, 5, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += ell(186, 90, 3, 4.4, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += ell(132, 104, 2.6, 4, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += txt(160, 28, '유리컵 속에서 불이 점점 작아져요', { fs: 9.2, c: C.ink });
      s += txt(160, 180, '컵 속 산소가 없어져 불이 꺼져요', { fs: 9, c: C.sub });
    } else if (v === 'oxygen') {
      s += ground(160);
      s += jar(96, 54, 128, 104, '#F4FCFF');
      s += rect(100, 140, 120, 14, '#DCEBF5', { r: 2 });
      s += candle(150, 104, 20, 36);
      s += flame(160, 104, 12, 30, '#FFAE3C', '#FFF0BE');
      s += pth('M224 66 h34 v-16', 'none', { s: '#A8D5EC', sw: 4, lc: 1 });
      s += circ(258, 48, 7, '#BFE3F7', { s: '#8FC6E4', sw: 1.4 });
      s += circ(258, 34, 4.5, '#BFE3F7', { s: '#8FC6E4', sw: 1.2 });
      s += circ(266, 26, 3, '#BFE3F7', { s: '#8FC6E4', sw: 1 });
      s += txt(258, 70, '산소', { fs: 9, c: C.blueD });
      s += pth('M126 96 q-10 10 0 20', 'none', { s: '#F2B233', sw: 2, lc: 1, op: .8 });
      s += pth('M112 88 q-16 20 0 40', 'none', { s: '#F2B233', sw: 2, lc: 1, op: .5 });
      s += txt(160, 32, '산소를 채운 병에서 초를 태웠어요', { fs: 9.2, c: C.ink });
      s += txt(160, 182, '산소가 많으면 불꽃이 더 밝고 세게 타요', { fs: 9, c: C.leafD });
    } else if (v === 'co2') {
      s += txt(160, 30, '연소하면 무엇이 생길까요?', { fs: 9.6, c: C.ink });
      s += rect(46, 52, 82, 72, '#E6F4FC', { r: 8, s: C.glassS, sw: 1.8, op: .55 });
      s += ell(70, 74, 3.6, 5.2, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += ell(104, 70, 3, 4.4, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += ell(88, 94, 2.6, 4, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += ell(60, 102, 5, 3.4, '#FFFFFF', { s: '#BFDCEA', sw: 1 });
      s += txt(87, 142, '물방울 = 물', { fs: 9, c: C.blueD });
      s += line(170, 88, 192, 88, '#B9C9D4', { sw: 1.4, d: '4 4' });
      s += jar(196, 52, 90, 80, '#F4FCFF');
      s += rect(202, 92, 78, 34, '#FFFFFF', { r: 4, s: '#D6E9F4', sw: 1.4 });
      for (var i = 0; i < 12; i++) s += circ(208 + (i % 6) * 12, 98 + Math.floor(i / 6) * 12, 1.8, '#CBDDE8', { op: .8 });
      s += txt(241, 148, '석회수가 뿌옇게', { fs: 8.8, c: C.sub });
      s += txt(160, 180, '연소하면 이산화탄소와 물이 생겨요', { fs: 9.2, c: C.ink });
    } else if (v === 'extinguish') {
      s += txt(160, 26, '불을 끄는 세 가지 방법', { fs: 9.8, c: C.ink });
      // 1) 컵 덮기
      s += candle(46, 116, 14, 32);
      s += rect(28, 92, 50, 56, '#DCEEFA', { r: 7, s: C.glassS, sw: 1.8, op: .55 });
      s += pth('M46 100 q6 -8 0 -14 q-5 -6 2 -11', 'none', { s: '#C9DCE6', sw: 2, lc: 1, op: .9 });
      s += txt(53, 166, '컵으로 덮기', { fs: 8.4, c: C.ink });
      s += txt(53, 180, '산소 막기', { fs: 8, c: C.sub });
      // 2) 물 붓기
      s += candle(146, 116, 14, 32);
      s += flame(153, 110, 8, 20, '#FFAE3C', '#FFF0BE');
      s += pth('M176 76 q6 10 0 14 q-6 -4 0 -14z', C.waterD);
      s += pth('M182 88 q5 9 0 12 q-5 -3 0 -12z', C.water);
      s += pth('M170 90 q5 9 0 12 q-5 -3 0 -12z', C.water);
      s += pth('M153 96 q-12 8 -8 20 q4 10 12 0 q6 -12 -4 -20z', '#BFE3F7', { op: .8 });
      s += txt(153, 166, '물 붓기', { fs: 8.4, c: C.ink });
      s += txt(153, 180, '온도 낮추기', { fs: 8, c: C.sub });
      // 3) 소화기
      s += candle(246, 116, 14, 32);
      s += flame(253, 110, 8, 20, '#FFAE3C', '#FFF0BE');
      s += pth('M212 96 h18 l6 -10 v34 h-30 v-24z', '#E0573F', { s: '#B7412F', sw: 1.4, lj: 1 });
      s += rect(216, 84, 10, 10, '#8FA4B2', { r: 2 });
      s += pth('M236 100 q14 2 18 10 M236 108 q12 4 14 12', 'none', { s: '#E3EDF3', sw: 3, lc: 1 });
      s += circ(250, 108, 2.4, '#DCEBF5');
      s += circ(256, 116, 2, '#DCEBF5');
      s += txt(253, 166, '소화기', { fs: 8.4, c: C.ink });
      s += txt(253, 180, '산소 막기', { fs: 8, c: C.sub });
    }
    return s;
  };

  /* ============================================================
     v1.2 신규 6단원 — SVG 폴백 장면 (사진 일러스트가 없을 때 대신 보여 줌)
     ============================================================ */
  A.animallife = function (v) {
    var s = '';
    if (v === 'intro') {
      s += ground(152);
      s += circ(272, 36, 16, C.sun, { s: '#F3C64E', sw: 1.6 });
      s += cloud(70, 34, .8) + cloud(186, 24, .6);
      s += rect(38, 58, 12, 96, C.woodD, { r: 4 });
      s += circ(44, 58, 30, C.leaf, { s: C.leafD, sw: 1.4 });
      s += circ(20, 82, 20, C.leafL);
      s += ell(122, 138, 17, 12, '#FFFFFF', { s: '#D9CED0', sw: 1.4 });
      s += circ(134, 124, 9, '#FFFFFF', { s: '#D9CED0', sw: 1.4 });
      s += ell(131, 112, 3.4, 9, '#FFFFFF', { s: '#D9CED0', sw: 1.2 });
      s += ell(138, 112, 3.4, 9, '#FFFFFF', { s: '#D9CED0', sw: 1.2 });
      s += circ(137, 123, 1.3, C.ink);
      s += ell(214, 132, 22, 14, C.wood, { s: '#C08F5B', sw: 1.4 });
      s += line(204, 144, 202, 156, '#C08F5B', { sw: 2.4, lc: 1 });
      s += line(226, 144, 228, 156, '#C08F5B', { sw: 2.4, lc: 1 });
      s += pth('M234 122 q14 -20 14 -30 q-14 4 -14 30z', C.woodD);
      s += circ(240, 120, 8, C.wood, { s: '#C08F5B', sw: 1.2 });
      s += circ(243, 118, 1.2, C.ink);
      s += pth('M78 96 q10 -10 20 0 q-10 8 -20 0z', C.blue, { op: .85 }) + circ(89, 92, 1.2, C.ink);
      s += txt(160, 178, '숲 · 물 · 사막 · 하늘, 저마다 다른 집', { fs: 9.4, c: C.ink });
    } else if (v === 'water') {
      s += rect(0, 16, 320, 132, '#DFF4FF');
      s += rect(0, 104, 320, 74, C.water, { op: .55 });
      s += pth('M0 104 q30 -7 60 0 t60 0 t60 0 t60 0 t60 0 v14 H0z', C.water, { op: .5 });
      for (var r = 0; r < 5; r++) s += line(20 + r * 18, 118 + (r % 2) * 7, 26 + r * 18, 92 + (r % 3) * 8, C.leafD, { sw: 2, lc: 1 });
      s += fish(150, 132, 1.5, '#8FA9B8');
      s += pth('M196 126 q8 6 0 12', 'none', { s: C.red, sw: 1.6 });
      s += pth('M206 120 q10 8 0 16', 'none', { s: C.red, sw: 1.6 });
      s += txt(232, 126, '아가미', { fs: 8.4, c: C.redD });
      s += ell(210, 166, 26, 7, C.soil, { op: .5 });
      s += txt(160, 182, '물속에서는 아가미로 숨을 쉬어요', { fs: 9.4, c: C.ink });
    } else if (v === 'land') {
      s += rect(0, 0, 320, 120, '#FFF4DA');
      s += circ(258, 40, 18, C.sun, { s: '#F3C64E', sw: 1.6 });
      s += pth('M0 128 q60 -34 110 -6 q50 26 100 -4 q60 -30 110 4 v68 H0z', '#F1D49B');
      s += pth('M0 152 q70 -22 130 0 q70 22 130 -2 q40 -14 60 0 v40 H0z', '#E8C381');
      s += ell(150, 132, 34, 15, '#C99A63', { s: '#A87B48', sw: 1.6 });
      s += circ(150, 112, 13, '#C99A63', { s: '#A87B48', sw: 1.4 });
      s += circ(180, 118, 10, '#C99A63', { s: '#A87B48', sw: 1.4 });
      s += pth('M116 128 q-16 -40 8 -58 q10 -6 18 -2 l-8 14 q10 6 8 18 l-10 28z', '#D2A56E', { s: '#A87B48', sw: 1.4 });
      s += rect(104, 142, 8, 20, '#A87B48', { r: 3 });
      s += rect(140, 142, 8, 20, '#A87B48', { r: 3 });
      s += rect(168, 140, 8, 20, '#A87B48', { r: 3 });
      s += rect(190, 140, 8, 20, '#A87B48', { r: 3 });
      s += pth('M190 116 l18 -12', 'none', { s: C.red, sw: 2, lc: 1 });
      s += txt(218, 100, '지방 창고', { fs: 8.4, c: C.redD });
      s += txt(160, 182, '혹에는 물이 아니라 지방이 저장돼요', { fs: 9.4, c: C.ink });
    } else if (v === 'sky') {
      s += rect(0, 0, 320, 150, '#DFF0FF');
      s += cloud(60, 40, 1) + cloud(214, 28, .75);
      s += ground(150, '#CDE7C4');
      s += pth('M96 78 q22 -22 44 0 q-22 -6 -44 0z', '#6C8FA6');
      s += pth('M118 74 q26 -16 50 4 q-26 -4 -50 -4z', '#88A9BD');
      s += pth('M168 56 q24 -18 50 2 q-26 -6 -50 -2z', '#6C8FA6');
      s += pth('M218 84 q18 -12 36 2 q-20 -4 -36 -2z', '#88A9BD');
      s += pth('M166 92 l6 -8 l6 8 q-6 4 -12 0z', '#FFFFFF');
      s += txt(160, 178, '가벼운 깃털 날개로 하늘을 날아요', { fs: 9.4, c: C.ink });
    }
    return s;
  };

  A.earthsea = function (v) {
    var s = '';
    if (v === 'globe') {
      s += circ(160, 92, 62, C.water, { s: '#3E8FC0', sw: 2 });
      s += pth('M110 62 q20 -14 40 -2 q8 16 -10 22 q-24 6 -30 -20z', '#8DD3A4');
      s += pth('M168 60 q26 -8 34 12 q-6 16 -24 12 q-16 -8 -10 -24z', '#8DD3A4');
      s += pth('M124 112 q22 -10 34 6 q-4 20 -24 18 q-16 -10 -10 -24z', '#8DD3A4');
      s += pth('M180 100 q16 2 16 16 q-10 8 -18 -2z', '#B9E3A6');
      s += pth('M146 44 q20 8 42 2', 'none', { s: '#FFFFFF', sw: 2, lc: 1, op: .65 });
      s += pth('M126 140 l34 14 l34 -14', 'none', { s: '#8FA4B2', sw: 4, lc: 1 });
      s += rect(150, 154, 20, 6, '#8FA4B2', { r: 3 });
      s += ell(160, 164, 26, 6, '#B8CBD6');
      s += txt(160, 182, '바다 71% · 육지 29%', { fs: 9.8, c: C.ink });
    } else if (v === 'salt') {
      s += ground(156);
      s += glassCup(42, 92, 44, 56, 38);
      s += glassCup(112, 92, 44, 56, 38);
      s += ell(196, 146, 30, 7, '#E3EDF3', { s: '#C3D6E1', sw: 1.4 });
      s += pth('M174 146 q22 -18 44 0z', '#FFFFFF', { s: '#D8E4EA', sw: 1.2 });
      s += circ(188, 138, 1.4, '#C9D9E1') + circ(196, 136, 1.4, '#C9D9E1') + circ(204, 138, 1.4, '#C9D9E1');
      s += txt(64, 82, '육지의 물', { fs: 8.6, c: C.sub });
      s += txt(134, 82, '바닷물', { fs: 8.6, c: C.sub });
      s += txt(196, 172, '남은 소금', { fs: 8.6, c: C.redD });
      s += txt(160, 26, '가열하면 물은 날아가고 소금이 남아요', { fs: 9.4, c: C.ink });
    } else if (v === 'coast') {
      s += rect(0, 0, 320, 92, '#DFF2FF');
      s += rect(0, 78, 320, 40, C.water, { op: .75 });
      s += pth('M0 104 q40 -6 80 0 t80 0 t80 0 t80 0 v30 H0z', '#F0DDB0');
      s += pth('M0 132 q40 10 80 -4 q44 16 88 2 q42 -12 82 0 q38 12 70 2 v58 H0z', '#E6CD96');
      s += pth('M232 118 q16 -34 34 -36 q16 6 22 38 z', '#C7B08A', { s: '#A8906A', sw: 1.4 });
      s += pth('M0 150 q46 -8 96 0 q56 10 110 -2 q48 -10 66 0', 'none', { s: '#B9DCEA', sw: 3, lc: 1, op: .8 });
      for (var i = 0; i < 7; i++) s += ell(64 + i * 7, 152 + (i % 2) * 6, 4, 2, '#C4A46A', { op: .7 });
      s += pth('M250 150 l6 -4 l6 4 l-6 4z', '#F2946B') + circ(256, 154, 1.2, C.ink);
      s += txt(104, 176, '갯벌', { fs: 8.6, c: C.sub });
      s += txt(256, 176, '절벽', { fs: 8.6, c: C.sub });
      s += txt(58, 122, '모래사장', { fs: 8.6, c: C.sub });
    } else if (v === 'tide') {
      s += rect(0, 0, 320, 190, '#2C3E63');
      s += circ(252, 38, 20, '#FFF1C4', { s: '#F5D98B', sw: 1.6 });
      for (var k = 0; k < 14; k++) s += circ(22 + (k * 47) % 290, 18 + (k * 29) % 60, 1.2, '#FFFFFF', { op: .8 });
      s += rect(0, 108, 320, 82, '#3A6B93');
      s += pth('M0 112 q32 -8 64 0 t64 0 t64 0 t64 0 t64 0 v80 H0z', '#4B82AC');
      s += pth('M0 126 q40 8 80 0 t80 0 t80 0 t80 0', 'none', { s: '#9DD0E8', sw: 2.4, lc: 1 });
      s += pth('M226 108 q12 -26 30 -28 q18 4 26 28 z', '#5C6F7D', { s: '#465764', sw: 1.4 });
      s += line(40, 150, 130, 150, '#FFE6A6', { sw: 1.8 });
      s += arrow(40, 160, 40, 138, '#FFE6A6', { sw: 1.8 });
      s += txt(154, 30, '달의 인력으로 물이 오르내려요', { fs: 9.4, c: '#EAF4FF' });
      s += txt(76, 168, '밀물', { fs: 8.6, c: '#FFE6A6' });
    }
    return s;
  };

  A.motion = function (v) {
    var s = '';
    if (v === 'run') {
      s += ground(154, '#DCEBD3');
      s += pth('M0 118 q160 -26 320 0 v10 H0z', '#E7A98C');
      s += pth('M0 136 q160 -20 320 0 v10 H0z', '#E7A98C');
      s += kid(96, 92, 1.15, { shirt: C.blue });
      s += kid(160, 96, 1.05, { shirt: C.mint });
      s += line(212, 84, 212, 132, '#8FA4B2', { sw: 3, lc: 1 });
      s += circ(212, 76, 11, '#FFFFFF', { s: '#8FA4B2', sw: 1.8 });
      s += line(212, 76, 218, 70, C.red, { sw: 1.8, lc: 1 });
      s += pth('M238 74 q16 0 22 12', 'none', { s: C.blue, sw: 2, lc: 1 });
      s += txt(260, 96, '초', { fs: 10, c: C.blueD });
      s += txt(160, 180, '시간이 지나면 위치가 변해요 = 운동', { fs: 9.4, c: C.ink });
    } else if (v === 'compare') {
      s += ground(150, '#DCEBD3');
      s += pth('M0 170 q80 -26 160 0 t160 0 v20 H0z', '#E9DCB9');
      s += circ(66, 128, 12, 'none', { s: '#5A6B78', sw: 2.4 });
      s += circ(100, 128, 12, 'none', { s: '#5A6B78', sw: 2.4 });
      s += pth('M66 128 l18 -18 h16 l14 18 M84 110 l-8 18', 'none', { s: C.blue, sw: 2.2, lc: 1, lj: 1 });
      s += line(112, 110, 118, 100, '#5A6B78', { sw: 2, lc: 1 });
      s += kid(168, 104, 1, { shirt: C.mint });
      for (var f = 0; f < 4; f++) {
        s += line(228 + f * 20, 136, 228 + f * 20, 112, '#F2946B', { sw: 2 });
        s += pth('M' + (228 + f * 20) + ' 112 l-8 10 h16z', '#F2946B');
      }
      s += arrow(120, 70, 196, 70, C.sub, { sw: 1.8 });
      s += txt(158, 58, '같은 시간', { fs: 8.8, c: C.sub });
      s += txt(160, 180, '같은 시간이면 더 멀리 간 쪽이 빨라요', { fs: 9.4, c: C.ink });
    } else if (v === 'speed') {
      s += ground(152);
      s += line(30, 138, 290, 138, '#E8C381', { sw: 5, lc: 1 });
      for (var t = 0; t < 12; t++) s += line(34 + t * 22, 132, 34 + t * 22, 144, '#B99A64', { sw: 1.4 });
      s += rect(60, 116, 34, 18, C.red, { r: 6, s: C.redD, sw: 1.2 });
      s += rect(72, 106, 20, 12, C.red, { r: 4, s: C.redD, sw: 1.2 });
      s += circ(68, 136, 6, '#4A5B68') + circ(88, 136, 6, '#4A5B68');
      s += circ(236, 70, 20, '#FFFFFF', { s: '#8FA4B2', sw: 2 });
      s += line(236, 70, 236, 56, C.red, { sw: 2, lc: 1 });
      s += line(236, 70, 248, 76, C.blue, { sw: 2, lc: 1 });
      s += txt(160, 44, '거리와 시간을 함께 재요', { fs: 9.4, c: C.ink });
      s += txt(160, 180, '속력 = 이동 거리 ÷ 걸린 시간', { fs: 9.8, c: C.blueD });
    } else if (v === 'safe') {
      s += rect(0, 96, 320, 58, '#6E7C86');
      s += line(0, 126, 320, 126, '#F5E9C8', { sw: 2, lc: 1 });
      s += rect(28, 78, 78, 30, C.blue, { r: 8, s: C.blueD, sw: 1.4 });
      s += rect(40, 64, 40, 16, C.blue, { r: 5, s: C.blueD, sw: 1.4 });
      s += circ(46, 110, 8, '#3E4C57') + circ(88, 110, 8, '#3E4C57');
      s += pth('M0 154 q160 -8 320 0 v36 H0z', '#DCEBD3');
      s += kid(236, 96, 1.1, { shirt: C.mint });
      s += pth('M226 78 q10 -12 20 0 q-10 -4 -20 0z', '#FFFFFF', { s: '#8FA4B2', sw: 1.4 });
      s += pth('M186 148 l8 -20 l8 20z', '#F2946B', { s: '#D9774E', sw: 1.2 });
      s += txt(160, 38, '빠를수록 안전거리를 넉넉히!', { fs: 9.8, c: C.redD });
      s += txt(160, 182, '속력이 클수록 멈추는 거리가 길어요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  A.weather = function (v) {
    var s = '';
    if (v === 'station') {
      s += rect(18, 18, 284, 150, '#EAF7FF', { r: 10, s: '#CFE3F0', sw: 1.6 });
      s += line(160, 18, 160, 168, '#CFE3F0', { sw: 1.6 });
      s += line(18, 92, 302, 92, '#CFE3F0', { sw: 1.6 });
      s += thermometer(58, 40, 100, .62, C.red, '기온');
      s += jar(112, 112, 26, 46, C.water);
      s += line(118, 122, 132, 122, '#FFFFFF', { sw: 1.2 });
      for (var i = 0; i < 4; i++) s += line(118, 128 + i * 7, 132, 128 + i * 7, '#FFFFFF', { sw: 1 });
      s += txt(125, 172, '강수량', { fs: 8.2, c: C.sub });
      s += pth('M188 118 q14 -8 28 0', 'none', { s: C.sub, sw: 2, lc: 1 });
      s += arrow(202, 132, 202, 112, C.mintD, { sw: 1.8 });
      s += txt(202, 150, '바람', { fs: 8.2, c: C.sub });
      s += cloud(258, 124, .9);
      s += txt(258, 152, '구름', { fs: 8.2, c: C.sub });
      s += txt(160, 40, '오늘의 기상 요소', { fs: 10, c: C.ink });
      s += txt(160, 184, '기온 · 습도 · 바람 · 구름 · 강수량', { fs: 9.2, c: C.blueD });
    } else if (v === 'dew') {
      s += ground(154);
      s += glassCup(118, 76, 52, 66, 46);
      for (var d = 0; d < 8; d++) s += circ(120 + (d % 4) * 15, 86 + Math.floor(d / 4) * 18, 2.2, C.waterD, { op: .8 });
      s += pth('M104 74 q12 -6 26 -2', 'none', { s: '#FFFFFF', sw: 2.4, lc: 1, op: .8 });
      s += circ(232, 96, 18, 'none', { s: '#8FA4B2', sw: 2.4 });
      s += line(220, 110, 208, 128, '#8FA4B2', { sw: 3, lc: 1 });
      s += txt(232, 140, '물방울', { fs: 8.6, c: C.blueD });
      s += txt(160, 178, '공기 중 수증기가 차가운 컵에서 응결했어요', { fs: 9.2, c: C.ink });
    } else if (v === 'fog') {
      s += rect(0, 0, 320, 96, '#DFF1FF');
      s += circ(64, 34, 15, C.sun, { s: '#F3C64E', sw: 1.2 });
      s += pth('M0 118 q60 -40 120 -12 q60 28 120 -6 q40 -22 80 -6 v96 H0z', '#9CC7A8');
      s += pth('M0 142 q70 -26 140 -2 q70 24 180 -8 v58 H0z', '#7FB08F');
      s += rect(0, 110, 320, 18, '#FFFFFF', { op: .7 });
      s += rect(0, 136, 320, 14, '#FFFFFF', { op: .55 });
      s += cloud(236, 52, .9);
      s += txt(236, 80, '구름', { fs: 8.6, c: C.blueD });
      s += txt(74, 152, '안개', { fs: 9, c: C.sub });
      s += txt(160, 182, '안개는 땅 가까이, 구름은 높은 하늘에 있어요', { fs: 9, c: C.ink });
    } else if (v === 'pressure') {
      s += rect(0, 0, 160, 190, '#E8F6FF');
      s += rect(160, 0, 160, 190, '#D8E2EA');
      s += circ(62, 46, 20, C.sun, { s: '#F3C64E', sw: 1.6 });
      s += txt(62, 82, '고기압 · 맑음', { fs: 8.8, c: '#A16B0A' });
      s += cloud(232, 52, 1.1);
      for (var r = 0; r < 3; r++) s += line(214 + r * 18, 72, 208 + r * 18, 96, C.waterD, { sw: 2, lc: 1 });
      s += txt(232, 116, '저기압 · 비', { fs: 8.8, c: C.blueD });
      s += arrow(84, 142, 214, 142, C.mintD, { sw: 2.4 });
      s += txt(148, 162, '바람', { fs: 9, c: C.mintD });
      s += txt(160, 30, '공기는 고기압에서 저기압으로', { fs: 9, c: C.ink });
    }
    return s;
  };

  A.lightlens = function (v) {
    var s = '';
    if (v === 'straight') {
      s += rect(0, 0, 320, 190, '#3A4A63');
      s += rect(0, 152, 320, 38, '#2E3C52');
      s += rect(132, 0, 12, 152, '#4A5C78');
      s += rect(46, 92, 42, 20, '#8FA4B2', { r: 5 });
      s += pth('M88 96 L150 78 L150 118 L88 110z', '#FFF3BE', { op: .85 });
      s += pth('M150 78 L258 62 L258 132 L150 118z', '#FFF3BE', { op: .5 });
      s += circ(258, 96, 3, '#FFFFFF');
      s += txt(160, 174, '빛은 곧게 나아가요 (직진)', { fs: 9.6, c: '#EAF4FF' });
    } else if (v === 'refract') {
      s += ground(154);
      s += glassCup(118, 74, 54, 70, 48);
      s += line(138, 64, 150, 116, C.sub, { sw: 3.2, lc: 1 });
      s += line(150, 116, 164, 138, C.sub, { sw: 3.2, lc: 1 });
      s += line(160, 116, 176, 116, '#B9D8EA', { sw: 1.4, d: '3 3' });
      s += txt(206, 92, '꺾여 보여요', { fs: 8.8, c: C.blueD });
      s += pth('M198 100 q10 6 8 16', 'none', { s: C.blue, sw: 1.6, lc: 1 });
      s += txt(160, 178, '빛이 물과 공기의 경계에서 굴절해요', { fs: 9.4, c: C.ink });
    } else if (v === 'lens') {
      s += ground(154);
      s += ell(96, 100, 30, 44, '#DFF6FF', { s: '#8FCBE6', sw: 2.6 });
      s += pth('M82 82 q10 18 0 36', 'none', { s: '#FFFFFF', sw: 2.6, lc: 1, op: .85 });
      s += line(96, 56, 96, 40, '#8FA4B2', { sw: 3, lc: 1 });
      s += pth('M150 100 q22 -22 44 0 q-22 22 -44 0z', '#FFFFFF', { s: '#8FCBE6', sw: 1.6, op: .8 });
      s += pth('M126 88 q10 12 24 12', 'none', { s: C.gold, sw: 1.8, lc: 1 });
      s += pth('M236 84 q-10 16 0 32 q10 -16 0 -32z', C.leaf, { s: C.leafD, sw: 1.4 });
      s += pth('M236 116 v18', 'none', { s: C.leafD, sw: 2, lc: 1 });
      s += txt(236, 150, '크게 보여요', { fs: 8.8, c: C.mintD });
      s += txt(160, 178, '볼록 렌즈는 빛을 모아 물체를 크게 보여 줘요', { fs: 9.2, c: C.ink });
    } else if (v === 'use') {
      s += ground(154);
      s += rect(74, 70, 58, 30, '#5A6B78', { r: 8, s: '#3E4C57', sw: 1.4 });
      s += rect(84, 58, 38, 14, '#5A6B78', { r: 5, s: '#3E4C57', sw: 1.4 });
      s += circ(90, 100, 14, 'none', { s: '#3E4C57', sw: 3 });
      s += circ(116, 100, 14, 'none', { s: '#3E4C57', sw: 3 });
      s += txt(103, 136, '쌍안경', { fs: 8.6, c: C.sub });
      s += circ(206, 86, 16, 'none', { s: '#6E7C86', sw: 2.2 });
      s += circ(244, 86, 16, 'none', { s: '#6E7C86', sw: 2.2 });
      s += pth('M222 84 q8 -6 8 0', 'none', { s: '#6E7C86', sw: 2 });
      s += line(190, 86, 180, 82, '#6E7C86', { sw: 2, lc: 1 });
      s += line(260, 86, 268, 82, '#6E7C86', { sw: 2, lc: 1 });
      s += txt(225, 136, '안경', { fs: 8.6, c: C.sub });
      s += txt(160, 178, '볼록 렌즈는 망원경, 오목 렌즈는 근시 안경에', { fs: 9, c: C.ink });
    }
    return s;
  };

  A.breath = function (v) {
    var s = '';
    if (v === 'run') {
      s += ground(154, '#DCEBD3');
      s += rect(0, 0, 320, 96, '#E8F4FF');
      s += cloud(56, 34, .8);
      s += kid(150, 92, 1.2, { shirt: C.blue });
      s += pth('M180 78 q10 -6 14 2 q-8 6 -14 -2z', '#FFFFFF', { s: '#CFE3F0', sw: 1.2, op: .9 });
      s += pth('M194 66 q10 -6 14 2 q-8 6 -14 -2z', '#FFFFFF', { s: '#CFE3F0', sw: 1.2, op: .8 });
      s += pth('M208 54 q10 -6 14 2 q-8 6 -14 -2z', '#FFFFFF', { s: '#CFE3F0', sw: 1.2, op: .7 });
      s += pth('M138 88 q-6 -8 0 -14 q6 6 0 14z', C.red, { op: .9 });
      s += txt(160, 180, '운동하면 산소가 더 필요해 숨이 빨라져요', { fs: 9.2, c: C.ink });
    } else if (v === 'lung') {
      s += pth('M160 20 q30 0 38 34 v74 q0 26 -38 26 q-38 0 -38 -26 v-74 q0 -34 38 -34z', '#FDE9DC', { s: '#E8C3AC', sw: 1.8 });
      s += rect(155, 26, 10, 44, '#E8B8A0', { r: 4 });
      s += pth('M160 66 q-20 6 -26 22 M160 66 q20 6 26 22', 'none', { s: '#E8B8A0', sw: 5, lc: 1 });
      s += ell(126, 104, 22, 30, '#F6B8C2', { s: '#E08E9C', sw: 1.8 });
      s += ell(194, 104, 22, 30, '#F6B8C2', { s: '#E08E9C', sw: 1.8 });
      s += arrow(78, 50, 78, 92, C.blue, { sw: 2 });
      s += arrow(242, 92, 242, 50, C.red, { sw: 2 });
      s += txt(60, 100, '산소', { fs: 8.4, c: C.blueD });
      s += txt(258, 100, '이산화탄소', { fs: 8.4, c: C.redD });
      s += txt(160, 178, '코 → 기관 → 기관지 → 허파', { fs: 9.6, c: C.ink });
    } else if (v === 'kidney') {
      s += pth('M160 18 q34 0 40 40 v60 q0 32 -40 32 q-40 0 -40 -32 v-60 q0 -40 40 -40z', '#EAF4FB', { s: '#C9DFEC', sw: 1.8 });
      s += pth('M132 88 q-12 -18 2 -26 q16 -8 18 10 q2 18 -20 16z', '#C96A62', { s: '#A54F49', sw: 1.6 });
      s += pth('M188 88 q12 -18 -2 -26 q-16 -8 -18 10 q-2 18 20 16z', '#C96A62', { s: '#A54F49', sw: 1.6 });
      s += line(148, 96, 172, 96, '#C96A62', { sw: 2, lc: 1 });
      s += pth('M160 96 v18 M150 114 h20 q6 0 6 6 v6 h-32 v-6 q0 -6 6 -6z', C.water, { s: C.waterD, sw: 1.4 });
      s += pth('M160 132 v16', 'none', { s: C.waterD, sw: 3, lc: 1 });
      s += arrow(86, 66, 86, 96, C.blue, { sw: 1.8 });
      s += txt(66, 108, '노폐물', { fs: 8.4, c: C.blueD });
      s += txt(160, 178, '콩팥이 노폐물을 걸러 오줌을 만들어요', { fs: 9.2, c: C.ink });
    } else if (v === 'healthy') {
      s += ground(154, '#DCEBD3');
      s += rect(34, 28, 90, 76, '#DFF2FF', { r: 8, s: '#BBD9EA', sw: 1.6 });
      s += line(79, 28, 79, 104, '#BBD9EA', { sw: 1.6 });
      s += line(34, 66, 124, 66, '#BBD9EA', { sw: 1.6 });
      s += glassCup(174, 104, 34, 42, 28);
      s += circ(206, 132, 12, 'none', { s: '#8FA4B2', sw: 2 });
      s += circ(232, 132, 12, 'none', { s: '#8FA4B2', sw: 2 });
      s += pth('M206 132 l12 -10 h8 l6 10 M218 122 l-6 10', 'none', { s: C.mintD, sw: 1.8, lc: 1 });
      s += txt(160, 180, '물을 넉넉히 마시고 맑은 공기를 쐬어요', { fs: 9.2, c: C.ink });
    }
    return s;
  };


  /* ============================================================
     29. 자극과 반응 (v1.3)
     ============================================================ */
  A.senses = function (v) {
    var s = '';
    if (v === 'light') {
      s += rect(0, 0, 320, 190, '#EAF6FF');
      s += circ(262, 36, 34, C.sun, { op: .22 });
      s += circ(262, 36, 19, C.sun, { s: C.sunD, sw: 2 });
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        s += line(262 + Math.cos(a) * 25, 36 + Math.sin(a) * 25, 262 + Math.cos(a) * 33, 36 + Math.sin(a) * 33, C.sunD, { sw: 2, lc: 1 });
      }
      s += ground(152);
      s += kid(176, 100, 1.15, { shirt: '#C9B6F2' });
      s += ell(64, 76, 32, 20, '#FFFFFF', { s: C.ink, sw: 2 });
      s += circ(64, 76, 11, '#5AA9DC');
      s += circ(64, 76, 4.6, C.ink);
      s += circ(68, 72, 2.6, '#FFFFFF');
      s += arrow(228, 52, 104, 66, C.gold, { sw: 2 });
      s += txt(160, 180, '빛은 눈이 받아들이는 자극이에요', { fs: 9.4, c: C.ink });
    } else if (v === 'sound') {
      s += rect(0, 0, 320, 190, '#F1FAFF');
      s += ground(156);
      s += kid(120, 102, 1.15, { shirt: '#C9B6F2' });
      s += ell(246, 74, 22, 30, C.skin, { s: C.skinD, sw: 2 });
      s += pth('M244 58 q16 2 16 16 q0 14 -16 14', 'none', { s: C.skinD, sw: 2.6, lc: 1 });
      s += pth('M246 92 q-9 3 -7 11 q3 7 10 3', 'none', { s: C.skinD, sw: 2.2, lc: 1 });
      s += pth('M226 56 q-12 18 0 36', 'none', { s: C.blue, sw: 2.4, lc: 1 });
      s += pth('M210 48 q-18 26 0 52', 'none', { s: C.blue, sw: 2.2, lc: 1, op: .75 });
      s += pth('M194 40 q-24 34 0 68', 'none', { s: C.blue, sw: 2, lc: 1, op: .5 });
      s += txt(160, 182, '소리는 귀가 받아들이는 자극이에요', { fs: 9.4, c: C.ink });
    } else if (v === 'touch') {
      s += rect(0, 0, 320, 190, '#FFF6F1');
      s += ground(154);
      s += pth('M96 118 h64 q9 0 9 9 v20 q0 11 -11 11 H98 q-11 0 -11 -11 v-20 q0 -9 9 -9z', '#DDE7ED', { s: '#B4C5CF', sw: 1.8, lj: 1 });
      s += rect(86, 112, 84, 9, '#CBD9E1', { r: 4, s: '#B4C5CF', sw: 1.4 });
      s += pth('M116 100 q-7 -10 2 -18 q9 -8 2 -16', 'none', { s: '#C3D9E4', sw: 2.6, lc: 1 });
      s += pth('M142 100 q-7 -10 2 -18 q9 -8 2 -16', 'none', { s: '#C3D9E4', sw: 2.6, lc: 1 });
      s += hand(206, 96, .95);
      s += arrow(198, 80, 268, 104, C.warm, { sw: 2.2 });
      s += kid(272, 108, 1, { shirt: '#C9B6F2' });
      s += txt(160, 180, '뜨거운 자극 → 손을 떼는 반응', { fs: 9.4, c: C.ink });
    } else if (v === 'care') {
      s += rect(0, 0, 320, 190, '#F6FBF2');
      s += ground(156);
      s += kid(168, 100, 1.15, { shirt: '#A9D9C3' });
      s += pth('M132 120 l36 -9 l36 9 l-36 9z', '#FFFFFF', { s: C.line, sw: 1.8, lj: 1 });
      s += line(58, 38, 58, 120, '#CBAA80', { sw: 4, lc: 1 });
      s += pth('M38 38 h40 l-8 -18 h-24z', C.gold, { s: C.sunD, sw: 1.6, lj: 1 });
      s += pth('M46 44 q-8 8 0 16 M70 44 q8 8 0 16', 'none', { s: C.sun, sw: 2, lc: 1, op: .8 });
      s += txt(160, 182, '밝은 곳에서 읽고 먼 곳을 자주 봐요', { fs: 9.4, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     30. 보온과 단열 (v1.3)
     ============================================================ */
  A.insulate = function (v) {
    var s = '';
    var i;
    if (v === 'heatcup') {
      s += rect(0, 0, 320, 190, '#FFF7F0');
      s += ground(154, '#F3E6DA');
      s += glassCup(118, 78, 84, 66, 46, { color: '#F7B49C' });
      s += pth('M140 66 q-8 -12 2 -22 q10 -10 2 -20', 'none', { s: '#E8C9B4', sw: 2.6, lc: 1 });
      s += pth('M176 66 q-8 -12 2 -22 q10 -10 2 -20', 'none', { s: '#E8C9B4', sw: 2.6, lc: 1 });
      s += hand(64, 108, .95, -18);
      s += arrow(96, 110, 120, 112, C.warm, { sw: 2.2 });
      s += txt(160, 180, '열은 따뜻한 곳에서 손으로 이동해요', { fs: 9.2, c: C.ink });
    } else if (v === 'thermos') {
      s += rect(0, 0, 320, 190, '#EDF7FC');
      s += rect(126, 34, 68, 124, '#CBDDE8', { r: 12, s: '#9FBACB', sw: 2 });
      s += rect(133, 41, 54, 110, '#FBFEFF', { r: 8, s: '#B9D3E2', sw: 1.6 });
      s += rect(140, 48, 40, 96, '#F1C9A8', { r: 6, op: .45 });
      s += rect(150, 58, 20, 76, '#F6D9BF', { r: 6, op: .85 });
      s += line(133, 41, 133, 151, '#8FB2C6', { sw: 1.2, d: '4 4' });
      s += line(187, 41, 187, 151, '#8FB2C6', { sw: 1.2, d: '4 4' });
      s += rect(138, 22, 44, 14, '#B7CEDA', { r: 4, s: '#93B0C2', sw: 1.4 });
      s += pth('M160 58 q-8 -10 1 -18', 'none', { s: '#E6C6AE', sw: 2, lc: 1, op: .8 });
      s += glassCup(224, 104, 46, 42, 26, { color: '#F2C7AC' });
      s += txt(160, 14, '진공', { fs: 8.6, c: C.sub });
      s += txt(160, 180, '공기를 뺀 벽이 열의 이동을 막아요', { fs: 9.2, c: C.ink });
    } else if (v === 'clothes') {
      s += rect(0, 0, 320, 190, '#EAF3FA');
      s += ground(154, '#F6FBFF');
      s += kid(160, 96, 1.2, { shirt: '#E7A6B6' });
      s += pth('M128 116 q0 -26 32 -26 q32 0 32 26 v28 h-64z', '#D98CA0', { s: '#B96E83', sw: 1.8, lj: 1, op: .85 });
      s += rect(140, 74, 40, 12, '#F2D06B', { r: 6, s: '#D6B14B', sw: 1.2 });
      for (i = 0; i < 10; i++) s += circ(30 + i * 29, 30 + (i % 3) * 22, 2.2, '#FFFFFF', { op: .9 });
      s += txt(160, 182, '옷 속 공기층이 열을 붙잡아 줘요', { fs: 9.2, c: C.ink });
    } else if (v === 'cool') {
      s += rect(0, 0, 320, 190, '#EFF9FF');
      s += ground(156, '#E4F3E6');
      s += circ(58, 40, 18, C.sun, { s: C.sunD, sw: 2 });
      s += rect(92, 84, 136, 16, '#BFD9EA', { r: 5, s: '#94B8CE', sw: 1.6 });
      s += rect(100, 100, 120, 52, '#D8ECF7', { r: 8, s: '#9FC2D6', sw: 1.6 });
      s += circ(126, 116, 9, '#FFFFFF', { s: '#B9D9E8', sw: 1.4 });
      s += circ(150, 116, 9, '#FFFFFF', { s: '#B9D9E8', sw: 1.4 });
      s += pth('M112 136 h96', 'none', { s: '#B9D9E8', sw: 1.4 });
      s += txt(160, 180, '뚜껑과 아이스팩이 열을 막아요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     31. 물의 여행 (v1.3)
     ============================================================ */
  A.watercycle = function (v) {
    var s = '';
    var i;
    if (v === 'evap') {
      s += rect(0, 0, 320, 190, '#EAF7FF');
      s += circ(252, 40, 18, C.sun, { s: C.sunD, sw: 2 });
      s += ground(120, '#CFE9D8');
      s += rect(0, 120, 320, 70, '#BFE6FA');
      s += pth('M20 140 q16 -6 32 0 t32 0 t32 0', 'none', { s: '#8FD0F0', sw: 2, lc: 1 });
      s += pth('M20 156 q16 -6 32 0 t32 0 t32 0', 'none', { s: '#8FD0F0', sw: 2, lc: 1 });
      s += arrow(96, 118, 96, 74, C.blue, { sw: 2.4 });
      s += arrow(128, 112, 132, 62, C.blue, { sw: 2.4 });
      s += cloud(206, 64, 1.1);
      s += txt(160, 182, '물이 수증기로 변해 올라가요', { fs: 9.4, c: C.ink });
    } else if (v === 'condense') {
      s += rect(0, 0, 320, 190, '#EFF9FF');
      s += cloud(160, 44, 1.2);
      s += glassCup(120, 88, 80, 60, 40, { color: '#CFEBFB' });
      s += circ(126, 100, 2.4, '#8FD0F0');
      s += circ(212, 108, 2.2, '#8FD0F0');
      s += circ(128, 128, 2.6, '#8FD0F0');
      s += circ(196, 134, 2, '#8FD0F0');
      s += circ(170, 96, 2, '#8FD0F0');
      s += arrow(160, 62, 160, 84, C.blue, { sw: 2 });
      s += txt(160, 180, '수증기가 차가운 컵에서 응결해요', { fs: 9.4, c: C.ink });
    } else if (v === 'rain') {
      s += rect(0, 0, 320, 190, '#DCEBF5');
      s += cloud(96, 42, 1.1);
      s += cloud(206, 36, 1);
      for (i = 0; i < 9; i++) s += line(70 + i * 22, 62 + (i % 3) * 6, 64 + i * 22, 84 + (i % 3) * 6, '#6FA9CC', { sw: 2, lc: 1 });
      s += pth('M0 130 q60 -30 120 -6 q60 24 200 -2 v68 H0z', '#B7DCC4', { lj: 1 });
      s += pth('M120 130 q10 20 -4 34 q-10 12 4 26', 'none', { s: '#7CC6F1', sw: 5, lc: 1 });
      s += txt(160, 182, '비가 내려 강과 바다로 흘러가요', { fs: 9.4, c: C.ink });
    } else if (v === 'save') {
      s += rect(0, 0, 320, 190, '#F2FBF6');
      s += ground(156, '#DFF1E3');
      s += jar(112, 74, 62, 74, '#DFF3FC');
      s += rect(116, 104, 54, 40, '#8FD0F0', { op: .55 });
      s += pth('M206 92 q22 -6 22 18 v20 h-26 v-20 q0 -14 4 -18z', '#BFD9EA', { s: '#94B8CE', sw: 1.6 });
      s += line(228, 104, 258, 96, '#94B8CE', { sw: 4, lc: 1 });
      s += pth('M262 100 q6 10 0 16 q-6 -6 0 -16z', C.water, { s: C.waterD, sw: 1.2 });
      s += txt(160, 182, '물을 아껴 쓰고 빗물을 모아요', { fs: 9.4, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     32. 계절의 변화 (v1.3)
     ============================================================ */
  A.season = function (v) {
    var s = '';
    var i;
    if (v === 'summer') {
      s += rect(0, 0, 320, 190, '#DFF3FF');
      s += circ(160, 26, 26, C.sun, { op: .2 });
      s += circ(160, 26, 15, C.sun, { s: C.sunD, sw: 2 });
      s += ground(146, '#D6EFC9');
      s += rect(150, 96, 14, 56, C.woodD, { r: 3 });
      s += circ(157, 84, 34, '#6FCB86', { s: '#4E9E4E', sw: 1.6 });
      s += circ(132, 96, 20, '#7FD694');
      s += circ(184, 96, 20, '#7FD694');
      s += ell(157, 154, 34, 5, '#9CCB8A', { op: .5 });
      s += kid(252, 106, 1, { shirt: '#F2B33D' });
      s += txt(160, 182, '여름 정오: 해가 높고 그림자가 짧아요', { fs: 9.2, c: C.ink });
    } else if (v === 'winter') {
      s += rect(0, 0, 320, 190, '#EAF2F8');
      s += circ(52, 74, 15, '#F6E3B4', { s: '#D9BE7E', sw: 2 });
      s += ground(148, '#F4FAFF');
      s += line(160, 90, 160, 150, C.woodD, { sw: 7, lc: 1 });
      s += pth('M160 108 l-28 -22 M160 120 l26 -18 M160 96 l-18 -26', 'none', { s: C.woodD, sw: 4, lc: 1 });
      s += ell(190, 152, 92, 6, '#B9CFDF', { op: .55 });
      s += kid(258, 108, 1, { shirt: '#BFD6EA' });
      s += txt(160, 182, '겨울 정오: 해가 낮고 그림자가 길어요', { fs: 9.2, c: C.ink });
    } else if (v === 'day') {
      s += rect(0, 0, 320, 120, '#CFE7F7');
      s += rect(0, 96, 320, 94, '#FBD8B4');
      s += circ(238, 100, 22, '#F7B26A', { op: .85 });
      for (i = 0; i < 5; i++) s += rect(18 + i * 60, 104 + (i % 2) * 10, 44, 58, '#B7C7D6', { r: 2 });
      s += line(0, 128, 320, 128, '#8FA4B2', { sw: 3 });
      s += line(0, 142, 320, 142, '#8FA4B2', { sw: 2 });
      s += kid(160, 104, 1, { shirt: '#C9B6F2' });
      s += txt(160, 182, '여름 저녁 8시에도 하늘이 밝아요', { fs: 9.2, c: C.ink });
    } else if (v === 'stars') {
      s += rect(0, 0, 320, 190, '#22334F');
      var pts = [[40, 36], [80, 62], [120, 30], [180, 54], [230, 34], [270, 70], [60, 96], [210, 92], [290, 44], [150, 80]];
      for (i = 0; i < pts.length; i++) s += starShape(pts[i][0], pts[i][1], 4 + (i % 3), '#FFF3C4', .95);
      s += circ(272, 40, 14, '#FFF6D8', { op: .9 });
      s += pth('M150 150 l26 -30', 'none', { s: '#C7D6EA', sw: 4, lc: 1 });
      s += circ(178, 116, 8, '#BFD4EE', { s: '#8FA9C8', sw: 2 });
      s += ground(158, '#E8F1FA');
      s += kid(104, 106, 1, { shirt: '#E7A6B6' });
      s += txt(160, 182, '계절이 바뀌면 별자리도 바뀌어요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     33. 우리 몸의 소화와 순환 (v1.3)
     ============================================================ */
  A.digest = function (v) {
    var s = '';
    if (v === 'eat') {
      s += rect(0, 0, 320, 190, '#FFF8EE');
      s += ground(150, '#F2E6D5');
      s += rect(60, 118, 200, 10, C.wood, { r: 4, s: C.woodD, sw: 1.4 });
      s += pth('M124 118 q26 24 52 0z', '#EAF6FF', { s: C.line, sw: 1.4, lj: 1 });
      s += ell(150, 116, 26, 5, '#FFFFFF', { s: C.line, sw: 1.4 });
      s += line(196, 100, 216, 118, C.woodD, { sw: 3, lc: 1 });
      s += kid(96, 88, 1.15, { shirt: '#C9B6F2' });
      s += txt(160, 182, '먹은 음식은 소화 기관을 지나요', { fs: 9.2, c: C.ink });
    } else if (v === 'organs') {
      s += rect(0, 0, 320, 190, '#FFF8F2');
      s += pth('M160 24 q34 0 34 40 v66 q0 34 -34 34 q-34 0 -34 -34 V64 q0 -40 34 -40z', '#FDEBE0', { s: '#E8C3AC', sw: 2 });
      s += pth('M160 34 v30 q0 14 14 20 q18 8 0 26 q-16 16 -4 30', 'none', { s: '#E39A86', sw: 7, lc: 1 });
      s += pth('M160 116 q-26 0 -26 18 q0 16 26 16 q26 0 26 -16 q0 -18 -26 -18z', '#F2A08C', { s: '#D87C66', sw: 2 });
      s += pth('M160 140 q-16 6 -16 18 M160 140 q16 6 16 18', 'none', { s: '#D87C66', sw: 3, lc: 1 });
      s += txt(160, 182, '입 → 식도 → 위 → 소장 → 대장', { fs: 9.2, c: C.ink });
    } else if (v === 'blood') {
      s += rect(0, 0, 320, 190, '#FFF3F3');
      s += pth('M160 60 q22 -26 40 -4 q16 20 -40 62 q-56 -42 -40 -62 q18 -22 40 4z', '#F07A82', { s: '#C9565F', sw: 2, lj: 1 });
      s += pth('M160 96 v34 M160 130 h-40 M160 130 h40', 'none', { s: '#D9565F', sw: 4, lc: 1 });
      s += pth('M120 130 q-14 14 -6 30 M200 130 q14 14 6 30', 'none', { s: '#5A8FD6', sw: 3.4, lc: 1 });
      s += arrow(262, 82, 214, 96, C.blue, { sw: 2 });
      s += txt(160, 182, '심장이 피를 온몸으로 보내요', { fs: 9.2, c: C.ink });
    } else if (v === 'habit') {
      s += rect(0, 0, 320, 190, '#F4FBF6');
      s += ground(152, '#E2F1E6');
      s += kid(150, 98, 1.15, { shirt: '#A9D9C3' });
      s += glassCup(212, 96, 40, 40, 26, { color: '#CFEBFB' });
      s += pth('M60 112 h44 v26 q0 8 -8 8 H68 q-8 0 -8 -8z', '#DDE7ED', { s: '#B4C5CF', sw: 1.6 });
      s += circ(74, 140, 4, '#7CC6F1');
      s += circ(90, 140, 4, '#7CC6F1');
      s += txt(160, 182, '손을 씻고 천천히 씹어 먹어요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  /* ============================================================
     34. 곰팡이와 발효 (v1.3)
     ============================================================ */
  A.mold = function (v) {
    var s = '';
    var i;
    if (v === 'find') {
      s += rect(0, 0, 320, 190, '#F7F3E8');
      s += rect(60, 90, 110, 66, '#E8C89A', { r: 10, s: '#C9A472', sw: 1.8 });
      s += pth('M60 104 q55 -16 110 0', 'none', { s: '#C9A472', sw: 1.4 });
      s += circ(96, 124, 7, '#8FBF7A', { op: .85 });
      s += circ(118, 136, 6, '#7FAF98', { op: .8 });
      s += circ(140, 120, 5, '#8FBF7A', { op: .8 });
      s += circ(106, 146, 5, '#9CBFA0', { op: .7 });
      s += circ(250, 96, 34, '#DFF2FF', { s: '#7FA9C4', sw: 3 });
      s += circ(250, 96, 34, 'none', { s: '#FFFFFF', sw: 3, op: .5 });
      s += line(226, 122, 206, 146, C.woodD, { sw: 6, lc: 1 });
      s += txt(160, 182, '곰팡이는 다른 물질에서 양분을 얻어요', { fs: 9.2, c: C.ink });
    } else if (v === 'grow') {
      s += rect(0, 0, 320, 190, '#FFF9EE');
      s += jar(96, 66, 84, 92, '#FBF2E2');
      s += rect(112, 106, 54, 40, '#E8C89A', { r: 6 });
      s += circ(124, 118, 6, '#8FBF7A', { op: .85 });
      s += circ(140, 130, 5, '#8FBF7A', { op: .8 });
      s += circ(152, 114, 5, '#7FAF98', { op: .8 });
      s += thermometer(236, 46, 74, .8, C.warm, '따뜻해요');
      s += txt(160, 182, '따뜻하고 습한 곳에서 잘 자라요', { fs: 9.2, c: C.ink });
    } else if (v === 'yeast') {
      s += rect(0, 0, 320, 190, '#FFF8EE');
      s += ground(156, '#F4E8D6');
      s += pth('M96 118 h128 q6 0 6 10 q0 28 -70 28 q-70 0 -70 -28 q0 -10 6 -10z', '#EAD9C2', { s: '#C9B08F', sw: 1.8, lj: 1 });
      s += pth('M104 118 q56 -46 112 0z', '#F3E2C9', { s: '#C9B08F', sw: 1.6, lj: 1 });
      s += circ(140, 96, 5, '#FFFFFF', { s: '#C9B08F', sw: 1.2, op: .9 });
      s += circ(160, 88, 4, '#FFFFFF', { s: '#C9B08F', sw: 1.2, op: .9 });
      s += circ(180, 98, 5, '#FFFFFF', { s: '#C9B08F', sw: 1.2, op: .9 });
      s += hand(228, 96, .95, 22);
      s += txt(160, 182, '효모가 만든 기포가 반죽을 부풀려요', { fs: 9.2, c: C.ink });
    } else if (v === 'food') {
      s += rect(0, 0, 320, 190, '#FFF9F0');
      s += ground(154, '#F2E6D5');
      s += jar(52, 70, 58, 76, '#FBF3E6');
      s += rect(58, 108, 46, 32, '#E0773E', { r: 4, op: .8 });
      s += pth('M150 108 h56 q4 0 4 6 v28 q0 8 -8 8 h-48 q-8 0 -8 -8 v-28 q0 -6 4 -6z', '#FFFFFF', { s: C.line, sw: 1.8 });
      s += rect(146, 118, 68, 8, '#BFD9EA', { r: 3 });
      s += pth('M228 104 q34 -10 34 20 q0 22 -34 18 q-8 -18 0 -38z', '#F3D9A8', { s: '#D3B47F', sw: 1.8, lj: 1 });
      s += txt(160, 182, '빵·김치·요구르트는 발효 음식이에요', { fs: 9.2, c: C.ink });
    }
    return s;
  };

  A.tori = tori;

  /* ---------- 아이 (탐험대원) ---------- */
  function kid(x, y, s, o) {
    o = o || {};
    s = s || 1;
    var shirt = o.shirt || C.blue;
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    g += ell(0, 34, 15, 3.6, '#2E5D54', { op: .14 });
    g += pth('M-10 32 q0 -20 10 -20 q10 0 10 20 z', shirt, { lj: 1 });
    g += rect(-8, 12, 16, 16, shirt, { r: 6 });
    g += circ(0, 2, 10.5, C.skin, { s: C.skinD, sw: 1.2 });
    g += pth('M-10.6 0.5 q0 -12 10.6 -12 q10.6 0 10.6 12 q-2.6 -6 -10.6 -6 q-8 0 -10.6 6z', C.hair);
    g += circ(-3.8, 3, 1.4, C.ink);
    g += circ(3.8, 3, 1.4, C.ink);
    g += pth('M-3 7.4 q3 2.6 6 0', 'none', { s: C.ink, sw: 1.4, lc: 1 });
    g += rect(-13, 15, 5, 13, shirt, { r: 2.5 });
    g += rect(8, 15, 5, 13, shirt, { r: 2.5 });
    g += '</g>';
    return g;
  }
})();
