/* ============================================================
   위인탐험대 — 앱 로직
   외부 라이브러리·외부 이미지·오디오 0개(초상은 앱 내 WebP). 기록은 기기 localStorage.
   흐름: 홈 → 인물(일대기·업적·본받을 점) → 4컷 에피소드 → 퀴즈 3문제 → 완료/도장판
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 데이터 ---------- */
  var RAW = [window.HEROES_KR, window.HEROES_WORLD].filter(Boolean);
  var CATS = RAW.map(function (c) {
    return {
      id: c.category, label: c.label, short: c.short, color: c.color, soft: c.soft,
      heroes: (c.heroes || []).slice()
    };
  });
  var HERO_BY = {};
  CATS.forEach(function (c) {
    c.heroes.forEach(function (h) { h.cat = c.id; HERO_BY[h.id] = h; });
  });
  var FIELDS = ['나라·정치', '과학·의학', '예술·문화', '배움·돕기'];

  var APP_VERSION = '1.3.0';
  var KEY = 'heroes_explorer_v1';
  var STEPS = ['인물', '에피소드', '퀴즈'];

  /* ---------- 도구 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function weekday(d) { return ['일', '월', '화', '수', '목', '금', '토'][d.getDay()]; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function dayNumber() { return Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- 아이콘 ---------- */
  function icon(name, cls) {
    var d = {
      check: '<path d="M4.5 12.5l4.6 4.6L19.5 6.7"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      right: '<path d="M9 5l7 7-7 7"/>',
      left: '<path d="M15 5l-7 7 7 7"/>',
      play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
      sound: '<path d="M4 9.5h3l4-4v13l-4-4H4z"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/>',
      mute: '<path d="M4 9.5h3l4-4v13l-4-4H4z"/><path d="M15 9l5 6M20 9l-5 6"/>',
      home: '<path d="M4 10.5L12 4l8 6.5V20h-6v-6H10v6H4z"/>',
      medal: '<circle cx="12" cy="14" r="5.5"/><path d="M8.5 9L6 3h4l2 4.5M15.5 9L18 3h-4l-2 4.5"/>',
      stamp: '<path d="M9 4.5h6v3a3 3 0 0 1-1.6 2.7c-.6.3-.9.9-.9 1.6V13h-4v-1.2c0-.7-.3-1.3-.9-1.6A3 3 0 0 1 6 7.5v-3z"/><rect x="5" y="15" width="14" height="4.5" rx="1.2"/>',
      spark: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/>',
      bulb: '<path d="M9 18h6M10 21h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.6-1.2 1.4-1.3 2.5h-4.4c-.1-1.1-.5-1.9-1.3-2.5z"/>',
      hint: '<path d="M9 18h6M10 21h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.6-1.2 1.4-1.3 2.5h-4.4c-.1-1.1-.5-1.9-1.3-2.5z"/>',
      lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
      info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8.2v.1"/>',
      refresh: '<path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3L20 9.5M20 4.5v5h-5"/><path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3L4 14.5M4 19.5v-5h5"/>',
      hand: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 6.5-6 6.5S5 17 5 14.5V12"/>',
      book: '<path d="M4 5.5c3-1.2 5.5-1 8 1 2.5-2 5-2.2 8-1v13c-3-1.2-5.5-1-8 1-2.5-2-5-2.2-8-1z"/><path d="M12 6.5v13"/>',
      star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
      flag: '<path d="M6 21V4"/><path d="M6 4h11l-2 4 2 4H6"/>',
      quote: '<path d="M9 6c-3 1-5 3.5-5 7v5h5v-6H6.5c0-2 1-3.4 3-4zM19 6c-3 1-5 3.5-5 7v5h5v-6h-2.5c0-2 1-3.4 3-4z"/>',
      arrow: '<path d="M5 12h13M12 6l6 6-6 6"/>',
      search: '<circle cx="11" cy="11" r="6.6"/><path d="M16 16l4.6 4.6"/>'
    }[name] || '';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  /* ---------- 그림 ---------- */
  function portrait(key, size, cls, label) {
    return '<img class="' + (cls || 'portrait') + '" src="assets/portraits/' + esc(key) + '.webp" width="' + size +
      '" height="' + size + '" alt="' + esc(label || '위인 초상') + '" decoding="async" draggable="false">';
  }
  /* 4컷 장면: assets/episodes/{id}_{n}.webp 삽화를 먼저 보여 주고,
     파일이 없거나 열리지 않으면 js/art.js의 SVG 그림으로 대신합니다. */
  function sceneSvg(hero, panel, idx) {
    var fn = window.HERO_ART && window.HERO_ART.scenes[panel.art];
    var label = esc(panel.cap || hero.name + ' 이야기 장면');
    var fallback = fn
      ? '<svg class="scene" style="display:none" viewBox="0 0 320 190" role="img" aria-label="' + label + '">' + fn() + '</svg>'
      : '<div style="display:none;height:190px"></div>';
    var src = 'assets/episodes/' + esc(hero.id) + '_' + ((idx || 0) + 1) + '.webp';
    return '<img class="scene" src="' + src + '" width="480" height="320" alt="' + label +
      '" decoding="async" draggable="false" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'block\'">' + fallback;
  }

  /* ---------- 저장 ---------- */
  function fresh() {
    return {
      v: 1, cat: 'kr', field: 'all', heroes: {}, days: {},
      stats: { answered: 0, correct: 0 },
      settings: { sound: true },
      badge7: null
    };
  }
  var st = fresh();
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return;
      if (p.cat && catById(p.cat)) st.cat = p.cat;
      if (p.field) st.field = p.field;
      st.heroes = p.heroes || {};
      st.days = p.days || {};
      st.stats = Object.assign(st.stats, p.stats || {});
      st.settings = Object.assign(st.settings, p.settings || {});
      st.badge7 = p.badge7 || null;
    } catch (e) { /* 저장소를 못 쓰면 이번 실행만 기록 */ }
  }
  var warned = false;
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(st)); }
    catch (e) {
      if (!warned) {
        warned = true;
        try { toast('이 브라우저에서는 기록 저장이 막혀 있어요. 이번에 한 것만 남아요.'); } catch (err) { /* noop */ }
      }
    }
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return CATS[0];
  }
  function heroRec(id) {
    if (!st.heroes[id]) st.heroes[id] = { bio: 0, ep: 0, quiz: 0, best: null, at: null, tries: 0 };
    return st.heroes[id];
  }
  function heroSteps(h) {
    var r = st.heroes[h.id];
    if (!r) return 0;
    return (r.bio ? 1 : 0) + (r.ep ? 1 : 0) + (r.quiz ? 1 : 0);
  }
  function heroDone(h) { var r = st.heroes[h.id]; return !!(r && r.quiz); }
  function doneCount(list) {
    return (list || []).filter(heroDone).length;
  }
  function today() {
    var k = dkey();
    if (!st.days[k]) st.days[k] = { done: 0, heroes: [], score: 0, total: 0 };
    return st.days[k];
  }
  function dayActive(k) { var d = st.days[k]; return !!(d && d.done); }
  function streak() {
    var n = 0, d = new Date();
    if (!dayActive(dkey(d))) d = addDays(d, -1);
    while (dayActive(dkey(d))) { n++; d = addDays(d, -1); }
    return n;
  }
  function streakStart() {
    var n = streak(), d = new Date();
    if (!dayActive(dkey(d))) d = addDays(d, -1);
    return addDays(d, -(n - 1));
  }

  /* ---------- 소리 (Web Audio) ---------- */
  var actx = null;
  function audio() {
    if (!st.settings.sound) return null;
    try {
      if (!actx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function beep(freq, dur, when, type, vol) {
    var ac = audio();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (when || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol == null ? 0.07 : vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* noop */ }
  }
  function sfxTap() { beep(560, 0.06, 0, 'sine', 0.04); }
  function sfxNext() { beep(660, 0.07, 0, 'sine', 0.045); beep(880, 0.09, 0.06, 'sine', 0.04); }
  function sfxCorrect() { beep(740, 0.1, 0, 'sine', 0.06); beep(988, 0.13, 0.09, 'sine', 0.055); }
  function sfxWrong() { beep(220, 0.16, 0, 'triangle', 0.05); beep(185, 0.18, 0.12, 'triangle', 0.04); }
  function sfxStamp() { beep(523, 0.1, 0, 'sine', 0.05); beep(659, 0.1, 0.1, 'sine', 0.05); beep(784, 0.16, 0.2, 'sine', 0.05); }

  /* ---------- 토스트 ---------- */
  function toast(msg) {
    var box = $('#toast');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 2100);
  }

  /* ---------- 라우팅 ---------- */
  var route = { view: 'home', heroId: null, p: 0 };
  var navStack = [];
  var session = null;
  var hintFor = -1;
  var lastResult = null;

  function go(view, opts) {
    opts = opts || {};
    if (route.view !== view) navStack.push({ view: route.view, heroId: route.heroId, p: route.p });
    route = { view: view, heroId: opts.heroId != null ? opts.heroId : route.heroId, p: opts.p || 0 };
    draw();
  }
  function reset(view, opts) {
    opts = opts || {};
    navStack = [];
    route = { view: view, heroId: opts.heroId || null, p: opts.p || 0 };
    draw();
  }
  function back() {
    var prev = navStack.pop();
    if (!prev) { reset('home'); return; }
    route = prev;
    draw();
  }
  function draw(keepScroll) {
    var scrollY = window.scrollY || 0;
    var html = '';
    switch (route.view) {
      case 'bio': html = viewBio(); break;
      case 'episode': html = viewEpisode(); break;
      case 'quiz': html = viewQuiz(); break;
      case 'result': html = viewResult(); break;
      case 'stamps': html = viewStamps(); break;
      default: html = viewHome();
    }
    var app = $('#app');
    app.innerHTML = html;
    var main = $('#main');
    if (main) main.setAttribute('tabindex', '-1');
    window.scrollTo(0, keepScroll ? scrollY : 0);
  }

  /* ---------- 공통 조각 ---------- */
  function brandMark() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<path d="M6 8c5-2 7-1 10 1.5 3-2.5 5-3.5 10-1.5v16c-5-2-7-1-10 1.5-3-2.5-5-3.5-10-1.5z" fill="none" stroke="#B4452F" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M16 9.5v16" stroke="#B4452F" stroke-width="1.5"/>' +
      '<circle cx="16" cy="6" r="2.6" fill="#C9973F"/></svg>';
  }
  function appbar(o) {
    o = o || {};
    return '<header class="appbar"><div class="appbar-in">' +
      (o.back
        ? '<button class="backbtn" data-act="back" aria-label="뒤로">' + icon('left') + '</button>'
        : '<span class="brand-mark">' + brandMark() + '</span>') +
      '<div class="brand-text" style="flex:1 1 auto;min-width:0">' +
      '<div class="brand-title">' + esc(o.title || '위인탐험대') + '</div>' +
      '<div class="brand-sub">' + esc(o.sub || '하루 두 명, 위인을 만나요') + '</div>' +
      '</div>' +
      '<button class="iconbtn' + (st.settings.sound ? ' on' : '') + '" data-act="toggleSound" aria-pressed="' + (!!st.settings.sound) + '" aria-label="' + (st.settings.sound ? '소리 끄기' : '소리 켜기') + '">' +
      icon(st.settings.sound ? 'sound' : 'mute') + '</button>' +
      '</div></header>';
  }
  function tabbar(active) {
    return '<nav class="tabbar" aria-label="주요 화면"><div class="tabbar-in">' +
      '<button class="tab' + (active === 'home' ? ' on' : '') + '" data-act="tab" data-tab="home">' + icon('home') + '탐험</button>' +
      '<button class="tab' + (active === 'stamps' ? ' on' : '') + '" data-act="tab" data-tab="stamps">' + icon('stamp') + '도장판</button>' +
      '</div></nav>';
  }
  function stepChips(h) {
    var r = st.heroes[h.id] || {};
    var done = [!!r.bio, !!r.ep, !!r.quiz];
    var now = !done[0] ? 0 : !done[1] ? 1 : !done[2] ? 2 : -1;
    return '<div class="stepchips">' + STEPS.map(function (s, i) {
      return '<span class="stepchip' + (done[i] ? ' done' : i === now ? ' now' : '') + '">' +
        (done[i] ? icon('check') : '') + s + '</span>';
    }).join('') + '</div>';
  }
  function stepline(on) {
    return '<div class="stepline">' + STEPS.map(function (s, i) {
      var cls = i < on ? 'done' : i === on ? 'on' : '';
      return (i ? '<i></i>' : '') + '<span class="' + cls + '">' + (i < on ? '✓ ' : '') + (i + 1) + ' ' + s + '</span>';
    }).join('') + '</div>';
  }
  function stampRow() {
    var out = '';
    for (var i = 6; i >= 0; i--) {
      var d = addDays(new Date(), -i), k = dkey(d), on = dayActive(k);
      out += '<div class="stamp' + (on ? ' on' : '') + (i === 0 ? ' today' : '') + '">' +
        '<span class="dot">' + (on ? icon('stamp') : d.getDate()) + '</span>' + weekday(d) + '</div>';
    }
    return '<div class="stamps">' + out + '</div>';
  }
  function fieldList(cat) {
    var set = {};
    (cat.heroes || []).forEach(function (h) { if (h.field) set[h.field] = 1; });
    return FIELDS.filter(function (f) { return set[f]; });
  }
  function visibleHeroes() {
    var cat = catById(st.cat);
    if (!st.field || st.field === 'all') return cat.heroes.slice();
    return cat.heroes.filter(function (h) { return h.field === st.field; });
  }
  var showAllHeroes = false;
  function todayHeroes(count) {
    var list = visibleHeroes();
    if (!list.length) list = catById(st.cat).heroes.slice();
    var open = list.filter(function (h) { return !heroDone(h); });
    var pool = open.length ? open : list;
    var n = Math.min(count || 2, pool.length);
    var start = dayNumber() % pool.length;
    var picked = [];
    for (var i = 0; i < n; i++) picked.push(pool[(start + i) % pool.length]);
    return picked;
  }

  /* ---------- 인물 검색 (한국·세계 16명 전체) ---------- */
  var sq = '';   /* 검색어 — 화면을 오가도 이번 방문 동안 유지 */

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) { try { s = s.normalize('NFC'); } catch (e) { /* noop */ } }
    return s.replace(/[\s\u00B7\u2027.]+/g, '');
  }
  function heroHay(h) {
    if (h.__hay == null) {
      var parts = [h.name, h.hanja, h.life, h.era, h.field, h.tag, h.hook];
      parts = parts.concat(h.keywords || []);
      (h.deeds || []).forEach(function (d) { parts.push(d.t); });
      (h.lessons || []).forEach(function (l) { parts.push(l.t); });
      h.__hay = norm(parts.filter(Boolean).join(' '));
    }
    return h.__hay;
  }
  function searchHeroes(q) {
    var nq = norm(q);
    if (!nq) return [];
    var out = [];
    CATS.forEach(function (cat) {
      cat.heroes.forEach(function (h) {
        if (heroHay(h).indexOf(nq) < 0) return;
        var score = 20;
        if (norm(h.name).indexOf(nq) >= 0) score = norm(h.name).indexOf(nq) === 0 ? 100 : 92;
        else if (norm(h.hanja || '').indexOf(nq) >= 0) score = 84;
        else if (norm((h.keywords || []).join(' ')).indexOf(nq) >= 0) score = 74;
        else if (norm(h.tag || '').indexOf(nq) >= 0) score = 64;
        else if (norm(h.era || '').indexOf(nq) >= 0) score = 54;
        else if (norm(h.field || '').indexOf(nq) >= 0) score = 44;
        out.push({ h: h, cat: cat, score: score });
      });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }
  function markText(text, q) {
    var t = String(text == null ? '' : text);
    var raw = String(q || '').trim();
    if (!raw) return esc(t);
    var lt = t.toLowerCase(), lq = raw.toLowerCase();
    var at = lt.indexOf(lq);
    if (at < 0) return esc(t);
    var out = '', i = 0;
    while (at >= 0) {
      out += esc(t.slice(i, at)) + '<mark>' + esc(t.slice(at, at + lq.length)) + '</mark>';
      i = at + lq.length;
      at = lt.indexOf(lq, i);
    }
    return out + esc(t.slice(i));
  }
  function rowHTML(hh, cat, q) {
    var rr = st.heroes[hh.id] || {};
    var dn = [!!rr.bio, !!rr.ep, !!rr.quiz];
    var sub = (q ? esc(cat.short) + ' · ' : '') + esc(hh.field) + ' · ' + esc(hh.tag);
    return '<button class="hero-row" data-act="openHero" data-hero="' + hh.id + '" style="--hc:' + cat.color + ';--hc-s:' + cat.soft + '">' +
      '<span class="row-face">' + portrait(hh.portrait, 46, 'portrait sm', hh.name + ' 초상') + '</span>' +
      '<span class="row-body"><span class="row-name">' + (q ? markText(hh.name, q) : esc(hh.name)) + ' <em>' + esc(hh.life) + '</em></span>' +
      '<span class="row-sub">' + sub + '</span>' +
      '<span class="row-dots">' + dn.map(function (x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</span></span>' +
      '<span class="row-state">' + (rr.quiz
        ? '<span class="row-done">' + icon('check') + '</span>'
        : '<span class="row-go">' + (dn[0] || dn[1] ? '이어서' : '시작') + '</span>') +
      '<span class="chev">' + icon('right') + '</span></span></button>';
  }
  function searchBarHTML() {
    return '<div class="searchbar' + (sq ? ' hasq' : '') + '" role="search">' +
      '<label class="sr" for="searchInput">위인 검색</label>' +
      '<input id="searchInput" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" ' +
      'autocapitalize="off" spellcheck="false" aria-controls="searchPanel" aria-live="off" ' +
      'placeholder="🔍 위인 이름, 업적, 시대 검색..." value="' + esc(sq) + '">' +
      '<button class="searchclear" id="searchClear" type="button" data-act="clearSearch" aria-label="검색어 지우기">' + icon('x') + '</button>' +
      '</div>';
  }
  function searchPanelHTML(q) {
    var res = searchHeroes(q);
    var head = '<div class="search-head"><h2>검색 결과 ' + res.length + '명</h2>' +
      '<span class="search-kicker">한국·세계 16명에서 찾았어요</span></div>';
    if (!res.length) {
      return '<div class="search-head"><h2>검색 결과</h2><span class="search-kicker">한국·세계 16명에서 찾았어요</span></div>' +
        '<div class="card search-empty">' + icon('search') +
        '<p>찾는 위인이 아직 없어요. 다른 이름이나 업적으로 검색해 보세요.</p></div>';
    }
    return head + '<div class="hero-list">' + res.map(function (r) {
      return rowHTML(r.h, r.cat, q);
    }).join('') + '</div>';
  }
  function drawSearch() {
    var main = $('#main');
    var panel = $('#searchPanel');
    if (!main || !panel) return;
    var on = norm(sq) !== '';
    if (on) main.classList.add('searching'); else main.classList.remove('searching');
    var bar = $('.searchbar');
    if (bar) { if (sq) bar.classList.add('hasq'); else bar.classList.remove('hasq'); }
    panel.hidden = !on;
    panel.innerHTML = on ? searchPanelHTML(sq) : '';
  }
  function clearSearch(focus) {
    sq = '';
    var inp = $('#searchInput');
    if (inp) {
      inp.value = '';
      if (focus) { try { inp.focus(); } catch (e) { /* noop */ } }
    }
    drawSearch();
  }
  function onSearchInput(e) {
    if (!e.target || e.target.id !== 'searchInput') return;
    if (e.isComposing) return;
    sq = e.target.value;
    drawSearch();
  }

  /* ---------- 홈 ---------- */
  function renderTodayCard(h, idx, cat, sc) {
    var r = st.heroes[h.id] || {};
    var steps = heroSteps(h);
    var pct = Math.round(steps / 3 * 100);
    var isDone = !!r.quiz;
    var cta = isDone ? '한 번 더 보기' : steps > 0 ? '이어서 만나기' : '만나러 가기';
    var badge = isDone ? '오늘의 복습' : '오늘의 위인 ' + (idx + 1);
    return '<section class="today" style="--hc:' + cat.color + ';--hc-s:' + cat.soft + (idx > 0 ? ';margin-top:12px' : '') + '">' +
      '<div class="today-art">' + portrait(h.portrait, 128, 'portrait today-face', h.name + ' 초상') +
      '<div class="today-badge"><span class="pill gold">' + badge + '</span>' +
      '<span class="pill gray">' + esc(h.field) + '</span></div></div>' +
      '<div class="today-body">' +
      '<div class="today-kicker">' + esc(h.era) + '</div>' +
      '<div class="today-title">' + esc(h.name) + '<small>' + esc(h.hanja || '') + '</small></div>' +
      '<div class="today-hook">' + esc(h.hook) + '</div>' +
      stepChips(h) +
      '<div class="today-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="today-foot"><span class="today-meta">' + (steps === 3 ? '완료했어요' : steps + '/3 단계') + ' · ' + (sc > 0 ? '🔥 ' + sc + '일 연속' : '첫 탐험') + '</span>' +
      '<button class="btn primary small" data-act="openHero" data-hero="' + h.id + '">' + icon('play') + cta + '</button></div>' +
      '</div></section>';
  }

  function viewHome() {
    var cat = catById(st.cat);
    var picks = todayHeroes(2);
    var sc = streak();
    var todayCards = picks.map(function (h, idx) { return renderTodayCard(h, idx, cat, sc); }).join('');
    var qOn = norm(sq) !== '';

    var catTabs = CATS.map(function (c) {
      var n = doneCount(c.heroes);
      return '<button class="segtab' + (c.id === cat.id ? ' on' : '') + '" data-act="setCat" data-cat="' + c.id + '">' +
        c.label + '<small>' + n + '/' + c.heroes.length + '</small></button>';
    }).join('');

    var fields = fieldList(cat);
    var fieldChips = '<div class="fieldchips" role="tablist" aria-label="분야로 보기">' +
      '<button class="fchip' + ((!st.field || st.field === 'all') ? ' on' : '') + '" data-act="setField" data-field="all">전체</button>' +
      fields.map(function (f) {
        return '<button class="fchip' + (st.field === f ? ' on' : '') + '" data-act="setField" data-field="' + esc(f) + '">' + esc(f) + '</button>';
      }).join('') + '</div>';

    var list = visibleHeroes();
    var rows = list.map(function (hh) { return rowHTML(hh, cat, null); }).join('');

    var hour = new Date().getHours();
    var greet = hour < 11 ? '좋은 아침이에요' : hour < 17 ? '오늘은 누구를 만날까요' : '저녁 위인 탐험 어때요';

    return appbar() + '<main class="view has-tab' + (qOn ? ' searching' : '') + '" id="main">' +
      '<section class="hero"><div class="hero-top"><div style="flex:1 1 auto;min-width:0">' +
      '<div class="hero-greet">' + greet + ' · ' + (new Date().getMonth() + 1) + '월 ' + new Date().getDate() + '일 ' + weekday(new Date()) + '요일</div>' +
      '<h1>위인의 삶을<br><em>함께 걸어 봐요</em></h1>' +
      '<p>초상으로 만나고, 이야기로 느끼고, 퀴즈로 확인해요. 하루 두 명이면 충분해요.</p>' +
      '</div><div class="hero-badge">' + icon('book') + '</div></div>' +
      '<div class="hero-stats"><span><b>16</b>명의 위인</span><span class="dotsep">·</span><span><b>48</b>개의 퀴즈</span><span class="spacer"></span><span>' + doneCount(cat.heroes) + '명 완료</span></div>' +
      '</section>' +

      '<div class="segtabs" role="tablist" aria-label="위인 갈래">' + catTabs + '</div>' +

      searchBarHTML() +

      '<div class="searchpanel" id="searchPanel" aria-live="polite"' + (qOn ? '' : ' hidden') + '>' +
      (qOn ? searchPanelHTML(sq) : '') + '</div>' +

      '<div class="home-body">' +

      '<section class="sec home-today" style="margin-top:14px"><div class="sec-head"><h2>오늘의 위인 2명</h2>' +
      '<span class="today-meta">' + doneCount(picks) + ' / ' + picks.length + ' 완료</span></div>' +
      todayCards + '</section>' +

      '<section class="sec home-all" style="margin-top:16px">' +
      '<button class="btn ghost wide" data-act="toggleAllHeroes">' +
      (showAllHeroes ? esc(cat.label) + ' 전체 목록 접기 ▴' : esc(cat.label) + ' ' + cat.heroes.length + '명 전체 보기 ▾') +
      '</button>' +
      (showAllHeroes
        ? fieldChips + '<div class="sec-head" style="margin-top:12px"><h2>' + esc(cat.label) + ' ' + (list.length) + '명</h2>' +
          '<span class="today-meta">' + doneCount(list) + ' / ' + list.length + ' 완료</span></div>' +
          '<div class="hero-list home-list">' + (rows || '<p class="tiny muted center" style="padding:20px 0">이 분야의 위인이 아직 없어요.</p>') + '</div>'
        : '') +
      '</section>' +

      '<section class="card home-stamp" style="margin-top:16px"><div class="stamp-card">' +
      '<div class="stamp-head"><div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">위인을 한 명 마치면 도장이 찍혀요</p></div>' +
      '<span class="pill gold">' + icon('stamp') + ' ' + sc + '일 연속</span></div>' +
      stampRow() +
      '<div class="stamp-line">' + icon('medal') + (st.badge7 ? '7일 완주 상장을 받았어요' : '7일을 채우면 칭찬 상장을 받아요') + '</div>' +
      '</div></section>' +

      '</div>' +

      '<p class="tiny muted center" style="margin-top:16px">기록은 이 기기에만 저장돼요 · v' + APP_VERSION + '</p>' +
      '</main>' + tabbar('home');
  }

  /* ---------- 인물 소개 ---------- */
  function viewBio() {
    var h = HERO_BY[route.heroId];
    if (!h) return viewHome();
    var cat = catById(h.cat);
    var rec = heroRec(h.id);
    rec.bio = 1;
    save();

    var timeline = h.timeline.map(function (t, i) {
      return '<li class="tl-item"><span class="tl-y">' + esc(t.y) + '</span>' +
        '<span class="tl-dot"></span><span class="tl-t">' + esc(t.t) + '</span></li>';
    }).join('');

    var deeds = h.deeds.map(function (d, i) {
      return '<div class="deed"><span class="deed-no">' + (i + 1) + '</span>' +
        '<div><b>' + esc(d.t) + '</b><p>' + esc(d.d) + '</p></div></div>';
    }).join('');

    var lessons = h.lessons.map(function (l) {
      return '<div class="lesson"><span class="lesson-ic">' + icon('star') + '</span>' +
        '<div><b>' + esc(l.t) + '</b><p>' + esc(l.d) + '</p></div></div>';
    }).join('');

    var quote = h.quote
      ? '<blockquote class="quote"><span class="qmark">' + icon('quote') + '</span><p>' + esc(h.quote.text) + '</p><cite>— ' + esc(h.quote.src) + '</cite></blockquote>'
      : '';

    return appbar({ title: h.name, sub: h.life + ' · ' + h.field, back: true }) +
      '<main class="view has-back" id="main">' +
      stepline(0) +
      '<section class="bio-hero fade" style="--hc:' + cat.color + ';--hc-s:' + cat.soft + '">' +
      '<div class="bio-face">' + portrait(h.portrait, 132, 'portrait lg', h.name + ' 초상') + '</div>' +
      '<div class="bio-id">' +
      '<div class="bio-kicker">' + esc(h.era) + '</div>' +
      '<h1 class="bio-name">' + esc(h.name) + '</h1>' +
      '<div class="bio-hanja">' + esc(h.hanja || '') + ' <span class="bio-life">' + esc(h.life) + '</span></div>' +
      '<div class="bio-tags"><span class="pill gold">' + esc(h.tag) + '</span><span class="pill gray">' + esc(h.field) + '</span></div>' +
      '</div></section>' +
      quote +

      '<section class="card"><h3>' + icon('spark') + '한눈에 보는 일대기</h3>' +
      '<ul class="timeline">' + timeline + '</ul></section>' +

      '<section class="sec"><div class="sec-head"><h2>이룬 일</h2><span class="today-meta">' + h.deeds.length + '가지</span></div>' +
      '<div class="card deeds">' + deeds + '</div></section>' +

      '<section class="sec"><div class="sec-head"><h2>본받을 점</h2><span class="today-meta">마음에 새겨요</span></div>' +
      '<div class="card lessons">' + lessons + '</div></section>' +

      '<div class="result-actions">' +
      '<button class="btn primary wide" data-act="openEp" data-hero="' + h.id + '">' + icon('play') + '4컷 에피소드 보기' + icon('right') + '</button>' +
      '<button class="btn ghost wide" data-act="tab" data-tab="home">' + icon('home') + '홈으로</button>' +
      '</div></main>';
  }

  /* ---------- 4컷 에피소드 ---------- */
  function viewEpisode() {
    var h = HERO_BY[route.heroId];
    if (!h) return viewHome();
    var cat = catById(h.cat);
    var panels = h.episode || [];
    var p = clamp(route.p || 0, 0, panels.length - 1);
    var panel = panels[p];
    var isLast = p === panels.length - 1;
    if (isLast) { var rr = heroRec(h.id); if (!rr.ep) { rr.ep = 1; save(); } }

    var dots = panels.map(function (_, i) {
      return '<i class="' + (i === p ? 'on' : i < p ? 'done' : '') + '"></i>';
    }).join('');

    var bubbles = (panel.says || []).map(function (b) {
      var narr = b.who === '해설';
      return '<div class="bubble' + (narr ? ' narr' : '') + '"><b>' + esc(b.who || '이야기') + '</b><span>' + esc(b.t) + '</span></div>';
    }).join('');

    var mainBtn = isLast
      ? '<button class="btn primary wide" data-act="startQuiz">' + icon('play') + '퀴즈 3문제 풀기' + icon('right') + '</button>'
      : '<button class="btn primary wide" data-act="nextPanel">다음 컷' + icon('right') + '</button>';

    return appbar({ title: h.name, sub: h.era, back: true }) +
      '<main class="view has-back" id="main">' +
      stepline(1) +
      '<div class="panel-meta"><span class="pill">' + esc(h.name) + '</span>' +
      '<span class="spacer"></span><span class="today-meta">' + (p + 1) + ' / ' + panels.length + '컷</span></div>' +

      '<section class="panel-card fade" style="--hc:' + cat.color + ';--hc-s:' + cat.soft + '">' +
      '<div class="stage tap" data-act="tapStage">' +
      '<div class="panel-top"><span class="panel-no">' + esc(panel.cap) + '</span>' +
      '<div class="panel-dots" aria-label="에피소드 컷 진행">' + dots + '</div></div>' +
      sceneSvg(h, panel, p) + '</div>' +
      '<div class="speech">' + bubbles + '</div>' +
      '<div class="panel-cap"><b>' + (p + 1) + '컷</b><span>' + esc(panel.cap) + '</span></div>' +
      '</section>' +

      '<div class="panel-nav">' +
      '<button class="navbtn" data-act="prevPanel" aria-label="이전 컷"' + (p === 0 ? ' disabled' : '') + '>' + icon('left') + '</button>' +
      '<div style="flex:1 1 auto">' + mainBtn + '</div>' +
      '<button class="navbtn" data-act="nextPanel" aria-label="다음 컷"' + (isLast ? ' disabled' : '') + '>' + icon('right') + '</button>' +
      '</div>' +
      '<p class="tiny muted center" style="margin-top:10px">그림을 눌러도 다음 컷으로 넘어가요</p>' +

      '<section class="goal-card"><span class="goal-ic">' + icon('spark') + '</span>' +
      '<div><b>' + esc(h.name) + '의 결정적 순간</b><p>' + esc(h.hook) + '</p></div></section>' +
      '</main>';
  }

  /* ---------- 퀴즈 ---------- */
  function beginQuiz(heroId) {
    var h = HERO_BY[heroId];
    if (!h) return;
    var items = h.quiz.map(function (q) {
      var order = shuffle(q.o.map(function (_, i) { return i; }));
      var opts = order.map(function (i) { return q.o[i]; });
      return { q: q.q, o: opts, a: opts.indexOf(q.o[q.a]), hint: q.hint, y: q.y };
    });
    var r = heroRec(heroId);
    r.ep = 1;
    save();
    session = { heroId: heroId, items: items, idx: 0, picks: [], start: Date.now() };
    hintFor = -1;
    reset('quiz', { heroId: heroId });
  }
  function viewQuiz() {
    if (!session) return viewHome();
    var h = HERO_BY[session.heroId];
    var i = session.idx, q = session.items[i];
    var picked = session.picks[i];
    var answered = picked != null;

    var prog = session.items.map(function (_, k) {
      var p = session.picks[k];
      var cls = p == null ? (k === i ? 'on' : '') : (p === session.items[k].a ? 'ok' : 'no');
      return '<i class="' + cls + '"></i>';
    }).join('');

    var opts = q.o.map(function (o, k) {
      var cls = 'opt';
      if (answered) {
        if (k === q.a) cls += ' correct';
        else if (k === picked) cls += ' wrong';
        else cls += ' dim';
      }
      return '<button class="' + cls + '" data-act="answer" data-i="' + k + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="num">' + (k + 1) + '</span><span class="txt">' + esc(o) + '</span>' +
        '<span class="mark">' + (answered && k === q.a ? icon('check') : answered && k === picked ? icon('x') : '') + '</span></button>';
    }).join('');

    var hintHtml = '';
    if (!answered) {
      if (hintFor === i) hintHtml = '<div class="hintbox"><b>힌트</b> · ' + esc(q.hint) + '</div>';
      else hintHtml = '<button class="hintbtn" data-act="hint">' + icon('hint') + '힌트 보기</button>';
    }

    var fb = '';
    if (answered) {
      var ok = picked === q.a;
      fb = '<div class="feedback ' + (ok ? 'good' : 'bad') + '" role="status">' +
        '<div class="fb-head">' + (ok ? icon('check') + '정답이에요!' : icon('x') + '아쉬워요. 해설을 읽어 보아요.') + '</div>' +
        '<div class="fb-body"><span class="ans">정답 ' + (q.a + 1) + '. ' + esc(q.o[q.a]) + '</span><br>' + esc(q.y) + '</div></div>';
    }

    var isLast = i === session.items.length - 1;
    return appbar({ title: h.name, sub: '위인 퀴즈 · ' + h.field, back: true }) +
      '<main class="view has-back" id="main">' +
      stepline(2) +
      '<div class="q-head"><div class="q-prog" aria-label="문제 진행">' + prog + '</div>' +
      '<span class="q-count">' + (i + 1) + ' / ' + session.items.length + ' 문제</span></div>' +
      '<section class="qcard fade">' +
      '<div class="qtag"><span class="pill">' + esc(h.name) + '</span><span class="pill gray">' + esc(h.life) + '</span></div>' +
      '<p class="qtext">' + esc(q.q) + '</p>' +
      '<div class="qopts">' + opts + '</div>' +
      hintHtml + fb +
      '</section>' +
      '<div class="quiz-foot">' + (answered
        ? '<button class="btn primary wide" data-act="nextQ">' + (isLast ? '결과 보기' : '다음 문제') + icon('right') + '</button>'
        : '<button class="btn ghost wide" data-act="quitQuiz">그만두기</button>') +
      '</div></main>';
  }
  function answer(k) {
    if (!session) return;
    var q = session.items[session.idx];
    if (session.picks[session.idx] != null) return;
    var ok = k === q.a;
    session.picks[session.idx] = k;
    var day = today();
    st.stats.answered = (st.stats.answered || 0) + 1;
    day.answered = (day.answered || 0) + 1;
    if (ok) {
      st.stats.correct = (st.stats.correct || 0) + 1;
      day.correct = (day.correct || 0) + 1;
      sfxCorrect();
    } else {
      sfxWrong();
    }
    save();
    draw();
    var fb = $('.feedback');
    if (fb && fb.scrollIntoView) {
      try { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* noop */ }
    }
  }
  function nextQ() {
    if (!session) return;
    if (session.idx < session.items.length - 1) {
      session.idx++;
      hintFor = -1;
      draw();
      return;
    }
    finishQuiz();
  }
  function finishQuiz() {
    if (!session) return;
    var score = 0;
    session.items.forEach(function (q, i) { if (session.picks[i] === q.a) score++; });
    var elapsed = Date.now() - session.start;
    var h = HERO_BY[session.heroId];
    var r = heroRec(h.id);
    r.bio = 1; r.ep = 1; r.quiz = 1;
    r.best = r.best == null ? score : Math.max(r.best, score);
    r.at = dkey();
    r.tries = (r.tries || 0) + 1;
    var day = today();
    day.done = 1;
    if (day.heroes.indexOf(h.id) < 0) day.heroes.push(h.id);
    day.score = (day.score || 0) + score;
    day.total = (day.total || 0) + session.items.length;
    var sc = streak();
    var newBadge = null;
    if (sc >= 7 && !st.badge7) {
      st.badge7 = { at: dkey(), start: dkey(streakStart()), end: dkey(), streak: sc };
      newBadge = st.badge7;
    }
    save();
    lastResult = {
      heroId: h.id, score: score, total: session.items.length, elapsed: elapsed,
      picks: session.picks.slice(), items: session.items, newBadge: newBadge
    };
    session = null;
    reset('result', { heroId: h.id });
    if (lastResult.newBadge) setTimeout(certModal, 650);
  }
  function quitQuiz() {
    session = null;
    navStack = [];
    reset('home');
    toast('여기까지 할게요. 언제든 이어서 해요');
  }

  /* ---------- 결과 ---------- */
  function viewResult() {
    if (!lastResult) return viewHome();
    var r = lastResult;
    var h = HERO_BY[r.heroId];
    var cat = catById(h.cat);
    var pct = Math.round(r.score / r.total * 100);
    var msg = pct === 100 ? '모두 맞혔어요! 오늘의 위인 탐험대장이에요.'
      : pct >= 67 ? '좋아요. 위인의 이야기가 잘 남았어요.'
        : '첫걸음이면 충분해요. 해설을 읽고 한 번 더 볼까요?';
    var marks = r.items.map(function (q, i) {
      var ok = r.picks[i] === q.a;
      return '<span class="qmark ' + (ok ? 'ok' : 'no') + '">' + (ok ? icon('check') : icon('x')) + (i + 1) + '번</span>';
    }).join('');
    var wrongs = r.items.map(function (q, i) {
      if (r.picks[i] === q.a) return '';
      return '<div class="term"><span class="t">' + (i + 1) + '번</span>' +
        '<span class="d"><b>' + esc(q.o[q.a]) + '</b> — ' + esc(q.y) + '</span></div>';
    }).join('');

    var idx = cat.heroes.indexOf(h);
    var next = idx >= 0 && idx < cat.heroes.length - 1 ? cat.heroes[idx + 1] : cat.heroes[0];

    return appbar({ title: '탐험 완료', sub: h.name + ' · ' + h.life, back: false }) +
      '<main class="view has-tab" id="main">' +
      '<div class="result pop" style="--hc:' + cat.color + ';--hc-s:' + cat.soft + '">' +
      '<div class="result-face">' + portrait(h.portrait, 118, 'portrait lg', h.name + ' 초상') +
      '<span class="result-medal">' + icon('medal') + '</span></div>' +
      '<h1>오늘의 위인 탐험 완료!</h1>' +
      '<div class="score-line tnum">' + r.score + '<small> / ' + r.total + '</small></div>' +
      '<p class="msg">' + msg + '</p>' +
      '<div class="result-stats">' +
      '<div class="stat"><b class="tnum">' + pct + '%</b><span>정답률</span></div>' +
      '<div class="stat"><b class="tnum">' + (r.elapsed < 60000 ? Math.max(1, Math.round(r.elapsed / 1000)) + '초' : Math.round(r.elapsed / 60000) + '분') + '</b><span>걸린 시간</span></div>' +
      '<div class="stat"><b class="tnum">' + streak() + '일</b><span>연속 탐험</span></div>' +
      '</div>' +
      '<div class="qreview">' + marks + '</div>' +
      '</div>' +

      '<div class="stamp-earned"><span class="big">' + icon('stamp') + '</span>' +
      '<div><b>오늘 도장을 찍었어요</b><span>' + (st.badge7 ? '7일 연속 완주를 이미 이뤘어요!' : '7일 연속 완주까지 ' + Math.max(0, 7 - streak()) + '일 남았어요') + '</span></div></div>' +

      (wrongs ? '<section class="card" style="margin-top:12px"><h3>틀린 문제 다시 보기</h3>' +
        '<div class="terms" style="margin-top:9px">' + wrongs + '</div></section>' : '') +

      (r.newBadge ? '<button class="certbtn" data-act="showCert">' +
        '<span class="medal">' + icon('medal') + '</span><div><b>7일 연속 완주 상장을 받았어요</b>' +
        '<span>칭찬 상장을 열어 확인해 보세요</span></div></button>' : '') +

      '<div class="result-actions">' +
      '<button class="btn primary wide" data-act="openHero" data-hero="' + next.id + '">' + icon('play') + '다음 위인: ' + esc(next.name) + '</button>' +
      '<button class="btn ghost wide" data-act="tab" data-tab="stamps">' + icon('medal') + '도장판 보기</button>' +
      '</div></main>' + tabbar('home');
  }

  /* ---------- 도장판 ---------- */
  function viewStamps() {
    var sc = streak();
    var totalQ = st.stats.answered || 0;
    var acc = totalQ ? Math.round((st.stats.correct || 0) / totalQ * 100) : 0;
    var catLines = CATS.map(function (c) {
      var n = doneCount(c.heroes);
      var pct = Math.round(n / c.heroes.length * 100);
      return '<div class="cat-line"><span class="gname">' + esc(c.label) + '</span>' +
        '<span class="gbar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="gnum">' + n + '/' + c.heroes.length + '</span></div>';
    }).join('');

    var certHtml;
    if (st.badge7) {
      certHtml = '<button class="certbtn" data-act="showCert">' +
        '<span class="medal">' + icon('medal') + '</span><div><b>칭찬 상장</b>' +
        '<span>' + esc(st.badge7.start) + ' ~ ' + esc(st.badge7.end) + ' · 7일 연속 완주</span></div>' +
        '<span class="spacer"></span><span class="chev">' + icon('right') + '</span></button>';
    } else {
      certHtml = '<div class="certbtn locked"><span class="medal" style="color:#B9AE95">' + icon('lock') + '</span>' +
        '<div><b>7일 연속 완주 상장</b><span>' + sc + '일째예요. ' + Math.max(0, 7 - sc) + '일 더 채우면 받을 수 있어요</span></div></div>';
    }

    var totalDone = CATS.reduce(function (n, c) { return n + doneCount(c.heroes); }, 0);

    return appbar({ title: '도장판', sub: '나의 위인 탐험 기록' }) +
      '<main class="view has-tab" id="main">' +
      '<div class="page-head"><div><div class="page-title">나의 탐험 기록</div>' +
      '<div class="page-sub">하루 두 명, 만난 위인이 쌓여요</div></div>' +
      '<div class="ph-pills"><span class="pill gold">' + icon('stamp') + ' ' + sc + '일 연속</span>' +
      (st.badge7 ? '<span class="pill gold">' + icon('medal') + ' 황금 배지</span>' : '') + '</div></div>' +

      '<section class="card"><div class="stamp-card">' +
      '<div class="stamp-head"><div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">오늘까지의 기록이에요</p></div>' +
      '<span class="today-meta">' + (st.badge7 ? '완주 완료' : sc + ' / 7') + '</span></div>' +
      stampRow() +
      '<div class="stamp-bar"><i style="width:' + Math.min(100, sc / 7 * 100) + '%"></i></div>' +
      '</div></section>' +

      '<section class="card"><div class="bigstat">' +
      '<div class="stat"><b class="tnum">' + totalDone + '</b><span>만난 위인</span></div>' +
      '<div class="stat"><b class="tnum">' + totalQ + '</b><span>푼 문제</span></div>' +
      '<div class="stat"><b class="tnum">' + acc + '%</b><span>정답률</span></div>' +
      '</div>' + certHtml + '</section>' +

      '<section class="card"><h3>갈래별 진행</h3><div style="margin-top:8px">' + catLines + '</div>' +
      '<div class="divider"></div>' +
      '<p class="tiny muted">16명을 모두 만나면 위인 도감이 완성돼요. 틀린 문제는 결과 화면에서 다시 볼 수 있어요.</p></section>' +

      '<p class="tiny muted center" style="margin-top:14px">기록은 이 기기에만 저장돼요. 앱을 지우면 함께 사라져요.</p>' +
      '<div class="resetline"><button data-act="resetAsk">기록 지우기</button></div>' +
      '</main>' + tabbar('stamps');
  }

  /* ---------- 상장 모달 ---------- */
  function certModal() {
    var b = st.badge7;
    if (!b) { toast('7일을 채우면 상장을 받을 수 있어요'); return; }
    var wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true" aria-label="7일 연속 완주 칭찬 상장">' +
      '<div class="cert"><div class="confetti" id="confetti"></div>' +
      '<div class="cert-frame">' +
      '<svg class="cert-medal" viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle cx="40" cy="46" r="24" fill="#F6D98A" stroke="#B8863A" stroke-width="2.5"/>' +
      '<circle cx="40" cy="46" r="18" fill="#FBF1DC" stroke="#D9A227" stroke-width="1.5"/>' +
      '<path d="M31 22L24 6h10l6 13zM49 22L56 6H46l-6 13z" fill="#22304A"/>' +
      '<path d="M40 36l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6L40 53.4l-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1z" fill="#B8863A"/>' +
      '</svg>' +
      '<h2>칭찬 상장</h2><div class="sub">HERO EXPLORER AWARD</div>' +
      '<div class="body">위 어린이는<br><b>7일 연속 위인 탐험</b>을 완주하였으므로<br>이 상장을 드립니다.</div>' +
      '<div class="body" style="margin-top:10px;font-size:.82rem;color:#7A6A48">' + esc(b.start) + ' ~ ' + esc(b.end) + '</div>' +
      '<div class="sign"><span class="date">' + esc(b.at) + '</span>' +
      '<span class="from">위인탐험대<small>탐험대장 드림</small></span></div>' +
      '</div></div>' +
      '<div class="modal-actions">' +
      '<button class="btn primary wide" data-act="closeModal">' + icon('check') + '확인했어요</button>' +
      '<button class="btn ghost wide" data-act="closeModalGoStamps">도장판 보기</button>' +
      '</div></div>';
    $('#modal').appendChild(wrap);
    sfxStamp();
    confetti(wrap);
    var btn = wrap.querySelector('button');
    if (btn) btn.focus();
  }
  function confetti(root) {
    var box = root.querySelector('#confetti');
    if (!box) return;
    var colors = ['#E8C67A', '#D97A63', '#8FB08C', '#7FA6C6', '#C9A7D6'];
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.style.cssText = 'position:absolute;top:-10px;left:' + (Math.random() * 100) + '%;width:' + (5 + Math.random() * 5) +
        'px;height:' + (7 + Math.random() * 7) + 'px;background:' + colors[i % colors.length] +
        ';border-radius:2px;opacity:.9;transform:rotate(' + (Math.random() * 180) + 'deg);animation:confettiFall ' +
        (1.8 + Math.random() * 1.6) + 's linear ' + (Math.random() * .5) + 's forwards';
      box.appendChild(s);
    }
  }
  function closeModal(thenStamps) {
    var m = $('#modal');
    if (m) m.innerHTML = '';
    if (thenStamps) { navStack = []; reset('stamps'); }
  }

  /* ---------- 동작 ---------- */
  function openHero(id) {
    var h = HERO_BY[id];
    if (!h) return;
    var r = st.heroes[id];
    sfxTap();
    if (r && r.quiz) {
      /* 다 본 위인은 이야기부터 다시 볼 수 있게 인물 소개로 */
      reset('bio', { heroId: id });
    } else if (r && r.ep) {
      beginQuiz(id);
    } else if (r && r.bio) {
      reset('episode', { heroId: id, p: 0 });
    } else {
      reset('bio', { heroId: id });
    }
  }
  function setCat(cid) {
    if (!catById(cid)) return;
    st.cat = cid;
    if (st.field !== 'all' && fieldList(catById(cid)).indexOf(st.field) < 0) st.field = 'all';
    clearSearch(false);
    save();
    sfxTap();
    draw();
  }
  function setField(f) {
    st.field = f || 'all';
    clearSearch(false);
    save();
    sfxTap();
    draw();
  }
  function toggleSound() {
    st.settings.sound = !st.settings.sound;
    save();
    if (st.settings.sound) sfxNext();
    draw();
    toast(st.settings.sound ? '소리를 켰어요' : '소리를 껐어요');
  }
  function panelsLen() {
    var h = HERO_BY[route.heroId];
    return h && h.episode ? h.episode.length : 1;
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    switch (act) {
      case 'tab':
        var tab = t.getAttribute('data-tab');
        navStack = [];
        sq = '';
        if (tab === 'stamps') reset('stamps'); else reset('home');
        sfxTap();
        break;
      case 'back': back(); sfxTap(); break;
      case 'setCat': setCat(t.getAttribute('data-cat')); break;
      case 'setField': setField(t.getAttribute('data-field')); break;
      case 'clearSearch': clearSearch(true); break;
      case 'toggleAllHeroes': showAllHeroes = !showAllHeroes; sfxTap(); draw(true); break;
      case 'openHero': openHero(t.getAttribute('data-hero')); break;
      case 'toggleSound': toggleSound(); break;
      case 'openEp':
        reset('episode', { heroId: t.getAttribute('data-hero'), p: 0 });
        sfxNext();
        break;
      case 'nextPanel':
        if (route.view !== 'episode') break;
        if (route.p < panelsLen() - 1) { route.p++; sfxNext(); draw(); }
        break;
      case 'prevPanel':
        if (route.view !== 'episode') break;
        if (route.p > 0) { route.p--; sfxTap(); draw(); }
        break;
      case 'tapStage':
        if (route.view !== 'episode') break;
        if (route.p < panelsLen() - 1) { route.p++; sfxNext(); draw(); }
        break;
      case 'startQuiz':
        if (route.heroId) { beginQuiz(route.heroId); sfxNext(); }
        break;
      case 'answer':
        answer(parseInt(t.getAttribute('data-i'), 10));
        break;
      case 'hint':
        hintFor = session ? session.idx : -1;
        if (session) session.hints++;
        sfxTap();
        draw();
        break;
      case 'nextQ': nextQ(); break;
      case 'quitQuiz': quitQuiz(); break;
      case 'showCert': certModal(); break;
      case 'closeModal': closeModal(false); break;
      case 'closeModalGoStamps': closeModal(true); break;
      case 'resetAsk':
        if (t.dataset.armed === '1') {
          st = fresh();
          save();
          reset('home');
          toast('기록을 지웠어요');
        } else {
          t.dataset.armed = '1';
          var prevLabel = t.textContent;
          t.textContent = '정말 지울까요? 한 번 더 누르기';
          setTimeout(function () {
            if (t && t.dataset.armed === '1') {
              delete t.dataset.armed;
              t.textContent = prevLabel;
            }
          }, 3000);
        }
        break;
      default: break;
    }
  }

  /* ---------- 시작 ---------- */
  function boot() {
    load();
    if (!CATS.length) {
      $('#app').innerHTML = '<div class="view"><div class="card"><h1>위인탐험대</h1><p class="muted">위인 데이터를 불러오지 못했어요.</p></div></div>';
      return;
    }
    if (!catById(st.cat)) st.cat = CATS[0].id;
    document.addEventListener('click', onClick);
    document.addEventListener('input', onSearchInput);
    document.addEventListener('compositionend', onSearchInput);
    draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
