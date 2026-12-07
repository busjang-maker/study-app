/* ============================================================
   과학탐험대 — 앱 로직
   외부 라이브러리·이미지·오디오 0개. 기록은 기기 localStorage.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 데이터 ---------- */
  var RAW = [window.SCI_G3, window.SCI_G4, window.SCI_G5, window.SCI_G6].filter(Boolean);
  var GRADES = RAW.map(function (g) {
    return {
      id: g.grade, label: g.label, color: g.color, soft: g.soft,
      units: (g.units || []).slice()
    };
  });
  var UNIT_BY = {};
  GRADES.forEach(function (g) {
    g.units.forEach(function (u) { u.grade = g.id; UNIT_BY[u.id] = u; });
  });

  var APP_VERSION = '1.3.0';
  var KEY = 'science_explorer_v1';
  var STEPS = ['실험', '이론', '퀴즈'];

  /* 한 줄 소감 · 부모님 응원 저장 키 (brief: 단원별 sci_note_{unitId}, sci_review_done, sci_review_data) */
  var NOTE_KEY = 'sci_note_';
  var REVIEW_DONE_KEY = 'sci_review_done';
  var REVIEW_DATA_KEY = 'sci_review_data';
  var REVIEW_SNOOZE_KEY = 'sci_review_snooze';
  var NOTE_CHIPS = ['실험 그림이 재밌어요!', '원리가 쏙쏙 들어와요!', '직접 해보고 싶어요!', '다음 실험이 기대돼요!'];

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
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* noop */ } }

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
      map: '<path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
      hand: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 6.5-6 6.5S5 17 5 14.5V12"/>',
      star: '<path d="M12 3.6l2.7 5.5 6.1.9-4.4 4.3 1.1 6-5.5-2.9-5.5 2.9 1.1-6L3.2 10l6.1-.9z"/>',
      note: '<path d="M5 5.5h14v10H9l-4 3.5z"/><path d="M8.5 9h7M8.5 12h4.5"/>'
    }[name] || '';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function mascot(mood, size) {
    var art = window.SCI_ART && window.SCI_ART.tori;
    if (!art) return '';
    return '<svg viewBox="-36 -42 72 82" width="' + (size || 74) + '" height="' + (size || 74) + '" aria-hidden="true">' +
      art(0, 4, 1.2, mood) + '</svg>';
  }

  /* ---------- 저장 ---------- */
  function fresh() {
    return {
      v: 1, grade: 'g3', units: {}, days: {},
      stats: { answered: 0, correct: 0, units: 0 },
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
      st.grade = p.grade || st.grade;
      st.units = p.units || {};
      st.days = p.days || {};
      st.stats = p.stats || st.stats;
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
  function unitRec(id) {
    if (!st.units[id]) st.units[id] = { comic: 0, theory: 0, quiz: 0, best: null, at: null, tries: 0 };
    return st.units[id];
  }
  function unitSteps(u) {
    var r = st.units[u.id];
    if (!r) return 0;
    return (r.comic ? 1 : 0) + (r.theory ? 1 : 0) + (r.quiz ? 1 : 0);
  }
  function unitDone(u) { var r = st.units[u.id]; return !!(r && r.quiz); }
  function gradeById(id) {
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i].id === id) return GRADES[i];
    return GRADES[0];
  }
  function today() {
    var k = dkey();
    if (!st.days[k]) st.days[k] = { done: 0, units: [], score: 0, total: 0 };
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
  function doneUnits() { return Object.keys(st.units).filter(function (id) { return st.units[id] && st.units[id].quiz; }).length; }
  function totalMinutes() { return Math.round((st.stats.answered || 0) * 0.6); }

  /* ---------- 한 줄 소감 저장 (sci_note_{unitId}) ---------- */
  var notes = {};
  var noteDraft = {};
  function parseNote(raw) {
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object' && o.text) return { text: String(o.text).slice(0, 120), at: o.at || '' };
    } catch (e) { /* 예전 순수 텍스트 형식 */ }
    return { text: String(raw).slice(0, 120), at: '' };
  }
  function noteLoad() {
    notes = {};
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (k && k.indexOf(NOTE_KEY) === 0) {
          var uid = k.slice(NOTE_KEY.length);
          var rec = parseNote(window.localStorage.getItem(k));
          if (uid && rec && rec.text) notes[uid] = rec;
        }
      }
    } catch (e) { /* 저장소를 못 쓰면 소감도 이번 실행만 */ }
  }
  function noteOf(uid) { return notes[uid] || null; }
  function noteSave(uid, text) {
    text = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!uid || !text) return null;
    var rec = { text: text, at: dkey() };
    notes[uid] = rec;
    lsSet(NOTE_KEY + uid, JSON.stringify(rec));
    return rec;
  }
  function noteClear(uid) { delete notes[uid]; lsDel(NOTE_KEY + uid); }

  /* ---------- 부모님 응원·리뷰 상태 ---------- */
  var reviewDraft = { stars: 0, text: '' };
  function reviewData() {
    var raw = lsGet(REVIEW_DATA_KEY);
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
  }
  function reviewDone() { return !!lsGet(REVIEW_DONE_KEY); }
  function reviewSnoozed() {
    var t = Date.parse(lsGet(REVIEW_SNOOZE_KEY) || '');
    return !isNaN(t) && (Date.now() - t) < 7 * 24 * 3600 * 1000;
  }
  function shouldAskReview() {
    return !reviewDone() && !reviewSnoozed() && (doneUnits() >= 2 || streak() >= 1);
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
  var route = { view: 'home', unitId: null, p: 0 };
  var navStack = [];
  var session = null;
  var hintFor = -1;
  var lastResult = null;
  var actOn = {};

  function go(view, opts) {
    opts = opts || {};
    if (route.view !== view) navStack.push({ view: route.view, unitId: route.unitId, p: route.p });
    route = { view: view, unitId: opts.unitId != null ? opts.unitId : route.unitId, p: opts.p || 0 };
    draw();
  }
  function reset(view, opts) {
    opts = opts || {};
    navStack = [];
    route = { view: view, unitId: opts.unitId || null, p: opts.p || 0 };
    draw();
  }
  function back() {
    var prev = navStack.pop();
    if (!prev) { reset('home'); return; }
    route = prev;
    draw();
  }
  function draw() {
    var html = '';
    switch (route.view) {
      case 'comic': html = viewComic(); break;
      case 'theory': html = viewTheory(); break;
      case 'quiz': html = viewQuiz(); break;
      case 'result': html = viewResult(); break;
      case 'stamps': html = viewStamps(); break;
      default: html = viewHome();
    }
    var app = $('#app');
    app.innerHTML = html;
    var main = $('#main');
    if (main) main.setAttribute('tabindex', '-1');
    window.scrollTo(0, 0);
  }

  /* ---------- 공통 조각 ---------- */
  function brandMark() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<ellipse cx="16" cy="16" rx="13" ry="5.6" fill="none" stroke="#1B6FE0" stroke-width="1.8" transform="rotate(-28 16 16)"/>' +
      '<ellipse cx="16" cy="16" rx="13" ry="5.6" fill="none" stroke="#0FA48C" stroke-width="1.8" transform="rotate(38 16 16)"/>' +
      '<circle cx="16" cy="16" r="4" fill="#FFC94D"/>' +
      '<circle cx="26.5" cy="9" r="2" fill="#1B6FE0"/></svg>';
  }
  function appbar(o) {
    o = o || {};
    return '<header class="appbar"><div class="appbar-in">' +
      (o.back
        ? '<button class="backbtn" data-act="back" aria-label="뒤로">' + icon('left') + '</button>'
        : '<span class="brand-mark">' + brandMark() + '</span>') +
      '<div class="brand-text" style="flex:1 1 auto;min-width:0">' +
      '<div class="brand-title">' + (o.title || '과학탐험대') + '</div>' +
      '<div class="brand-sub">' + esc(o.sub || '실험으로 배우는 초등 과학') + '</div>' +
      '</div>' +
      '<button class="iconbtn star" data-act="openReview" aria-label="응원 남기기">' + icon('star') + '</button>' +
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
  function sceneSvg(unit, v, lab) {
    var p = unit.panels[v];
    var art = window.SCI_ART && window.SCI_ART[p.art];
    var label = esc(lab || unit.title + ' 실험 장면');
    var svg = art ? '<svg class="scene' + (p.img ? ' scene-fallback' : '') + '" viewBox="0 0 320 190" role="img" aria-label="' + label + '">' +
      art(p.v) + '</svg>' : '';
    /* 그림 일러스트 단원: 4컷 실험 만화를 480×320 WebP로 보여 주고,
       이미지가 없거나 로드되지 않으면 같은 장면의 SVG로 대신 보여 줍니다. */
    if (p.img) {
      return '<img class="scene scene-photo" src="assets/units/' + esc(p.img) + '.webp" width="480" height="320" alt="' + label +
        '" loading="eager" decoding="async" draggable="false" ' +
        'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'block\'">' + svg;
    }
    if (!svg) return '<div style="height:190px"></div>';
    return svg;
  }
  /* 단원 대표 실험 일러스트 (assets/units/{id}.webp, 480×320) */
  function unitArtImg(u, cls, eager, alt) {
    var label = alt == null ? u.title + ' 대표 실험 장면' : alt;
    return '<img class="' + cls + '" src="assets/units/' + esc(u.id) + '.webp" width="480" height="320" ' +
      'alt="' + esc(label) + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
  }
  function stepsChips(u) {
    var r = st.units[u.id] || {};
    var done = [!!r.comic, !!r.theory, !!r.quiz];
    var now = !done[0] ? 0 : !done[1] ? 1 : !done[2] ? 2 : -1;
    return '<div class="stepchips">' + STEPS.map(function (s, i) {
      return '<span class="stepchip' + (done[i] ? ' done' : i === now ? ' now' : '') + '">' +
        (done[i] ? icon('check') : '') + s + '</span>';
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

  /* ---------- 홈 ---------- */
  function todayUnit(g) {
    var next = null;
    for (var i = 0; i < g.units.length; i++) {
      if (!unitDone(g.units[i])) { next = g.units[i]; break; }
    }
    return next || g.units[0];
  }
  function viewHome() {
    var g = gradeById(st.grade);
    var u = todayUnit(g);
    var r = st.units[u.id] || {};
    var steps = unitSteps(u);
    var pct = Math.round(steps / 3 * 100);
    var sc = streak();
    var isDone = !!r.quiz;
    var cta = isDone ? '한 번 더 복습하기' : steps > 0 ? '이어서 탐험하기' : '탐험 시작하기';

    var gradeTabs = GRADES.map(function (gg) {
      var n = gg.units.filter(unitDone).length;
      return '<button class="segtab' + (gg.id === g.id ? ' on' : '') + '" data-act="setGrade" data-grade="' + gg.id + '">' +
        gg.label.replace('학년', '') + '학년<small>' + n + '/' + gg.units.length + '</small></button>';
    }).join('');

    var unitRows = g.units.map(function (uu) {
      var rr = st.units[uu.id] || {};
      var dn = [!!rr.comic, !!rr.theory, !!rr.quiz];
      var nt = noteOf(uu.id);
      return '<button class="unit-row" data-act="openUnit" data-unit="' + uu.id + '" ' +
        'style="--gc:' + g.soft + ';--gc-d:' + g.color + ';--gc-l:' + g.color + '33">' +
        '<span class="unit-no has-photo">' + unitArtImg(uu, 'unit-photo', false, '') + '<b class="no-pill">' + uu.no + '</b></span>' +
        '<span class="unit-body"><span class="unit-title">' + esc(uu.title) + '</span>' +
        '<span class="unit-sub">' + esc(uu.area) + ' · ' + esc(uu.goal) + '</span>' +
        (nt ? '<span class="unit-note">‘' + esc(nt.text) + '’</span>' : '') +
        '<span class="unit-dots">' + dn.map(function (x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</span></span>' +
        '<span class="unit-state">' + (rr.quiz
          ? '<span class="unit-done">' + icon('check') + '</span>'
          : '<span class="unit-go">' + (dn[0] || dn[1] ? '이어서' : '시작') + '</span>') +
        '<span class="chev">' + icon('right') + '</span></span></button>';
    }).join('');

    var hour = new Date().getHours();
    var greet = hour < 11 ? '좋은 아침이에요' : hour < 17 ? '오늘도 탐험해 볼까요' : '저녁 탐험 어때요';

    return appbar() + '<main class="view has-tab" id="main">' +
      '<section class="hero"><div class="hero-top"><div style="flex:1 1 auto;min-width:0">' +
      '<div class="hero-greet">' + greet + ' · ' + (new Date().getMonth() + 1) + '월 ' + new Date().getDate() + '일 ' + weekday(new Date()) + '요일</div>' +
      '<h1>실험을 보며<br><em>과학 원리</em>를 찾아요</h1>' +
      '<p>만화로 관찰하고, 원리를 정리하고, 세 문제로 확인해요. 하루 한 단원이면 충분해요.</p>' +
      '</div><div class="hero-mascot">' + mascot('idle', 74) + '</div></div></section>' +

      '<div class="segtabs" role="tablist" aria-label="학년 선택">' + gradeTabs + '</div>' +

      '<section class="today">' +
      '<div class="today-art">' + unitArtImg(u, 'today-img', true) +
      '<div class="today-badge"><span class="pill gold">' + (isDone ? '오늘의 복습' : '오늘의 탐험') + '</span>' +
      '<span class="pill gray">' + esc(g.label) + '</span></div></div>' +
      '<div class="today-body">' +
      '<div class="today-kicker">' + u.no + '번째 탐험 · ' + esc(u.area) + '</div>' +
      '<div class="today-title">' + esc(u.title) + '</div>' +
      '<div class="today-hook">' + esc(u.hook) + '</div>' +
      stepsChips(u) +
      '<div class="today-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="today-foot"><span class="today-meta">' + (steps === 3 ? '완료했어요' : steps + '/3 단계') + ' · ' + (sc > 0 ? '🔥 ' + sc + '일 연속' : '첫 탐험') + '</span>' +
      '<button class="btn primary small" data-act="openUnit" data-unit="' + u.id + '">' + icon('play') + cta + '</button></div>' +
      '</div></section>' +

      '<section class="sec"><div class="sec-head"><h2>' + esc(g.label) + ' 과학 단원</h2>' +
      '<span class="today-meta">' + g.units.filter(unitDone).length + ' / ' + g.units.length + ' 완료</span></div>' +
      '<div class="unit-list">' + unitRows + '</div></section>' +

      '<section class="card" style="margin-top:16px"><div class="stamp-card">' +
      '<div class="stamp-head"><div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">하루 한 단원을 마치면 도장이 찍혀요</p></div>' +
      '<span class="pill gold">' + icon('stamp') + ' ' + sc + '일 연속</span></div>' +
      stampRow() +
      '<div class="stamp-line">' + icon('medal') + (st.badge7 ? '7일 완주 상장을 받았어요' : '7일을 채우면 칭찬 상장을 받아요') + '</div>' +
      '</div></section>' +

      '<p class="tiny muted center" style="margin-top:16px">기록은 이 기기에만 저장돼요 · v' + APP_VERSION + '</p>' +
      '</main>' + tabbar('home');
  }

  /* ---------- 실험 만화 ---------- */
  function viewComic() {
    var u = UNIT_BY[route.unitId];
    if (!u) return viewHome();
    var p = clamp(route.p || 0, 0, u.panels.length - 1);
    var panel = u.panels[p];
    var isLast = p === u.panels.length - 1;
    var g = gradeById(u.grade);
    var opened = !!actOn[u.id + ':' + p];

    var dots = u.panels.map(function (_, i) {
      return '<i class="' + (i === p ? 'on' : i < p ? 'done' : '') + '"></i>';
    }).join('');

    var bubbles = (panel.says || []).map(function (b) {
      return '<div class="bubble ' + (b.by === 'tori' ? 'tori' : 'me') + '"><b>' + (b.by === 'tori' ? '토리' : '나') + '</b>' + esc(b.t) + '</div>';
    }).join('');

    var actHtml = '';
    if (panel.act) {
      actHtml = '<button class="actbtn" data-act="panelAct" data-p="' + p + '" aria-expanded="' + opened + '">' +
        icon('hand') + esc(panel.act.label) + '</button>' +
        (opened ? '<div class="actnote">' + esc(panel.act.note) + '</div>' : '');
    }

    var revealHtml = '';
    if (isLast && panel.reveal) {
      var rOpen = !!actOn[u.id + ':' + p + ':reveal'];
      revealHtml = rOpen
        ? '<div class="reveal" role="status"><div class="rh">' + icon('check') + esc(panel.reveal.label || '실험 결과') + '</div><p>' + esc(panel.reveal.text) + '</p></div>'
        : '';
    }

    var mainBtn;
    if (isLast) {
      mainBtn = '<button class="btn primary wide" data-act="toTheory">' + icon('bulb') + '이론 정리하러 가기' + icon('right') + '</button>';
    } else {
      mainBtn = '<button class="btn primary wide" data-act="nextPanel">다음 컷' + icon('right') + '</button>';
    }

    return appbar({ title: u.title, sub: g.label + ' · ' + u.no + '번째 탐험', back: true }) +
      '<main class="view has-back" id="main">' +
      '<div class="stepline"><span class="on">1 실험</span><i></i><span>2 이론</span><i></i><span>3 퀴즈</span>' +
      '<span class="spacer"></span><span>' + (p + 1) + ' / ' + u.panels.length + '컷</span></div>' +

      '<section class="panel-card fade" style="margin-top:8px">' +
      '<div class="stage' + (opened ? ' go' : '') + '" data-act="tapStage">' +
      '<div class="panel-top"><span class="panel-no">실험 만화</span>' +
      '<div class="panel-dots" aria-label="만화 컷 진행">' + dots + '</div></div>' +
      sceneSvg(u, p) + '</div>' +
      '<div class="speech">' + bubbles + '</div>' +
      '<div class="panel-cap"><b>' + (p + 1) + '컷</b><span>' + esc(panel.cap) + '</span></div>' +
      '<div class="panel-actions">' + actHtml +
      (isLast && panel.reveal && !actOn[u.id + ':' + p + ':reveal']
        ? '<button class="btn soft small" data-act="reveal" data-p="' + p + '">' + icon('spark') + '실험 결과 확인</button>' : '') +
      revealHtml +
      '</div></section>' +

      '<div class="panel-nav">' +
      '<button class="navbtn" data-act="prevPanel" aria-label="이전 컷"' + (p === 0 ? ' disabled' : '') + '>' + icon('left') + '</button>' +
      '<div style="flex:1 1 auto">' + mainBtn + '</div>' +
      '<button class="navbtn" data-act="nextPanel" aria-label="다음 컷"' + (isLast ? ' disabled' : '') + '>' + icon('right') + '</button>' +
      '</div>' +
      '<p class="tiny muted center" style="margin-top:10px">화면을 눌러도 다음 컷으로 넘어가요</p>' +
      '<section class="goal-card">' +
      '<span class="goal-ic">' + icon('spark') + '</span>' +
      '<div><b>이 단원에서 배우는 것</b><p>' + esc(u.goal) + '</p></div>' +
      '</section>' +
      '</main>';
  }

  /* ---------- 이론 ---------- */
  function viewTheory() {
    var u = UNIT_BY[route.unitId];
    if (!u) return viewHome();
    var g = gradeById(u.grade);
    var r = unitRec(u.id);
    r.comic = 1;
    r.theory = 1;
    save();

    var lines = u.theory.lines.map(function (t, i) {
      return '<div class="theory-line"><span class="n">' + (i + 1) + '</span><span>' + esc(t) + '</span></div>';
    }).join('');
    var terms = (u.theory.terms || []).map(function (tm) {
      return '<div class="term"><span class="t">' + esc(tm.t) + '</span><span class="d">' + esc(tm.d) + '</span></div>';
    }).join('');

    return appbar({ title: u.title, sub: g.label + ' · ' + u.no + '번째 탐험', back: true }) +
      '<main class="view has-back" id="main">' +
      '<div class="stepline"><span class="done">✓ 1 실험</span><i></i><span class="on">2 이론</span><i></i><span>3 퀴즈</span></div>' +

      '<section class="theory-hero fade" style="margin-top:8px">' +
      '<figure class="theory-figure">' + unitArtImg(u, 'theory-img', true) +
      '<figcaption>' + icon('spark') + '대표 실험 장면</figcaption></figure>' +
      '<div class="theory-kicker">' + icon('bulb') + '실험에서 알게 된 것</div>' +
      '<h1 class="theory-title">' + esc(u.theory.title) + '</h1>' +
      '<div class="theory-lines">' + lines + '</div>' +
      '</section>' +

      '<section class="card" style="margin-top:12px"><h3>꼭 기억할 낱말</h3>' +
      '<div class="terms">' + terms + '</div></section>' +

      '<div class="theory-note">' + icon('info') + '<span>이제 배운 원리를 세 문제로 확인해 볼까요? 틀려도 괜찮아요. 해설을 읽으면 더 오래 남아요.</span></div>' +

      '<div class="result-actions">' +
      '<button class="btn primary wide" data-act="startQuiz">' + icon('play') + '퀴즈 3문제 풀기' + icon('right') + '</button>' +
      '<button class="btn ghost wide" data-act="toComic">' + icon('refresh') + '실험 만화 다시 보기</button>' +
      '</div></main>';
  }

  /* ---------- 퀴즈 ---------- */
  function beginQuiz(unitId) {
    var u = UNIT_BY[unitId];
    if (!u) return;
    var items = u.quiz.map(function (q) {
      var order = shuffle(q.o.map(function (_, i) { return i; }));
      var opts = order.map(function (i) { return q.o[i]; });
      return { q: q.q, o: opts, a: opts.indexOf(q.o[q.a]), hint: q.hint, y: q.y };
    });
    var r = unitRec(unitId);
    r.theory = 1;
    save();
    session = { unitId: unitId, items: items, idx: 0, picks: [], hints: 0, start: Date.now() };
    hintFor = -1;
    reset('quiz', { unitId: unitId });
  }
  function viewQuiz() {
    if (!session) return viewHome();
    var u = UNIT_BY[session.unitId];
    var i = session.idx, q = session.items[i];
    var picked = session.picks[i];
    var answered = picked != null;
    var r = st.units[session.unitId] || {};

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
        '<div class="fb-head">' + (ok ? icon('check') + '정답이에요!' : icon('x') + '한 번 더 생각해 볼까요?') + '</div>' +
        '<div class="fb-body"><span class="ans">정답 ' + (q.a + 1) + '. ' + esc(q.o[q.a]) + '</span><br>' + esc(q.y) + '</div></div>';
    }

    var isLast = i === session.items.length - 1;
    return appbar({ title: u.title, sub: u.grade ? gradeById(u.grade).label + ' · ' + u.no + '번째 탐험 퀴즈' : '퀴즈', back: true }) +
      '<main class="view has-back" id="main">' +
      '<div class="stepline"><span class="done">✓ 1 실험</span><i></i><span class="done">✓ 2 이론</span><i></i><span class="on">3 퀴즈</span></div>' +
      '<div class="q-head"><div class="q-prog" aria-label="문제 진행">' + prog + '</div>' +
      '<span class="q-count">' + (i + 1) + ' / ' + session.items.length + ' 문제</span></div>' +
      '<section class="qcard fade">' +
      '<div class="qtag"><span class="pill">' + esc(u.title) + '</span><span class="pill gray">' + esc(u.area) + '</span></div>' +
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
    var u = UNIT_BY[session.unitId];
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
    var u = UNIT_BY[session.unitId];
    var r = unitRec(u.id);
    r.comic = 1; r.theory = 1; r.quiz = 1;
    r.best = r.best == null ? score : Math.max(r.best, score);
    r.at = dkey();
    r.tries = (r.tries || 0) + 1;
    st.stats.units = doneUnits();
    var day = today();
    day.done = 1;
    if (day.units.indexOf(u.id) < 0) day.units.push(u.id);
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
      unitId: u.id, score: score, total: session.items.length, elapsed: elapsed,
      picks: session.picks.slice(), items: session.items, newBadge: newBadge
    };
    session = null;
    reset('result', { unitId: u.id });
    if (lastResult.newBadge) setTimeout(certModal, 650);
    else if (shouldAskReview()) {
      setTimeout(function () {
        var m = $('#modal');
        if (route.view === 'result' && m && !m.children.length) openReview(true);
      }, 1200);
    }
  }
  function quitQuiz() {
    session = null;
    navStack = [];
    reset('home');
    toast('여기까지 할게요. 언제든 이어서 해요');
  }

  /* ---------- 결과: 한 줄 소감 카드 ---------- */
  function noteCard(u) {
    var saved = noteOf(u.id);
    var draft = noteDraft[u.id] != null ? noteDraft[u.id] : (saved ? saved.text : '');
    var chips = NOTE_CHIPS.map(function (t) {
      return '<button class="note-chip' + (draft === t ? ' on' : '') + '" data-act="noteChip" data-t="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('');
    return '<section class="card note-card" id="noteCard">' +
      '<div class="note-head"><span class="note-ico">' + icon('note') + '</span>' +
      '<div><h3>오늘 실험에서 제일 신기했던 점은?</h3>' +
      '<p class="tiny muted" style="margin-top:3px">한 줄이면 충분해요. 안 적어도 괜찮아요.</p></div></div>' +
      '<div class="note-chips" role="group" aria-label="빠른 소감 문구">' + chips + '</div>' +
      '<input id="noteInput" class="note-input" type="text" maxlength="60" autocomplete="off" ' +
      'placeholder="예) 얼음이 물보다 가벼워서 둥둥 떠요" value="' + esc(draft) + '" aria-label="오늘의 한 줄 소감">' +
      '<div class="note-foot"><button class="btn mint small" data-act="saveNote">' + icon('check') +
      (saved ? '소감 고치기' : '소감 남기기') + '</button>' +
      (saved ? '<button class="note-clear" data-act="clearNote">지우기</button>' : '') +
      '<span class="note-status" id="noteStatus">' + (saved && saved.at ? esc(saved.at) + '에 남겼어요' : '') + '</span></div>' +
      (saved ? '<div class="note-saved" id="noteSaved">‘' + esc(saved.text) + '’</div>' : '') +
      '</section>';
  }

  /* ---------- 결과 ---------- */
  function viewResult() {
    if (!lastResult) return viewHome();
    var r = lastResult;
    var u = UNIT_BY[r.unitId];
    var pct = Math.round(r.score / r.total * 100);
    var msg = pct === 100 ? '모두 맞혔어요! 오늘의 탐험대장이에요.'
      : pct >= 67 ? '좋아요. 실험과 이론이 잘 이어졌어요.'
        : '첫걸음이면 충분해요. 해설을 읽고 한 번 더 볼까요?';
    var marks = r.items.map(function (q, i) {
      var ok = r.picks[i] === q.a;
      return '<span class="qmark ' + (ok ? 'ok' : 'no') + '">' + (ok ? icon('check') : icon('x')) + (i + 1) + '번</span>';
    }).join('');
    var wrongs = r.items.map(function (q, i) {
      if (r.picks[i] === q.a) return '';
      return '<div class="term" style="margin-top:0"><span class="t">' + (i + 1) + '번</span>' +
        '<span class="d"><b>' + esc(q.o[q.a]) + '</b> — ' + esc(q.y) + '</span></div>';
    }).join('');

    var g = gradeById(u.grade);
    var idx = g.units.indexOf(u);
    var next = idx >= 0 && idx < g.units.length - 1 ? g.units[idx + 1] : null;

    return appbar({ title: '탐험 완료', sub: g.label + ' · ' + u.no + '번째 탐험', back: false }) +
      '<main class="view has-tab" id="main">' +
      '<div class="result pop"><div class="result-mascot">' + mascot(r.score === r.total ? 'cheer' : 'idle', 104) + '</div>' +
      '<h1>오늘의 탐험 완료!</h1>' +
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

      noteCard(u) +

      (wrongs ? '<section class="card" style="margin-top:12px"><h3>틀린 문제 다시 보기</h3>' +
        '<div class="terms" style="margin-top:9px">' + wrongs + '</div></section>' : '') +

      (r.newBadge ? '<button class="certbtn" data-act="showCert">' +
        '<span class="medal">' + icon('medal') + '</span><div><b>7일 연속 완주 상장을 받았어요</b>' +
        '<span>칭찬 상장을 열어 확인해 보세요</span></div></button>' : '') +

      '<div class="result-actions">' +
      (next
        ? '<button class="btn primary wide" data-act="openUnit" data-unit="' + next.id + '">' + icon('play') + '다음 단원: ' + esc(next.title) + '</button>'
        : '<button class="btn primary wide" data-act="tab" data-tab="stamps">' + icon('medal') + '도장판 보기</button>') +
      '<button class="btn ghost wide" data-act="tab" data-tab="home">홈으로</button>' +
      '</div></main>' + tabbar('home');
  }

  /* ---------- 도장판 ---------- */
  function viewStamps() {
    var sc = streak();
    var totalQ = st.stats.answered || 0;
    var acc = totalQ ? Math.round((st.stats.correct || 0) / totalQ * 100) : 0;
    var gradeLines = GRADES.map(function (g) {
      var n = g.units.filter(unitDone).length;
      var pct = Math.round(n / g.units.length * 100);
      return '<div class="grade-line"><span class="gname">' + esc(g.label) + '</span>' +
        '<span class="gbar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="gnum">' + n + '/' + g.units.length + '</span></div>';
    }).join('');

    var certHtml;
    if (st.badge7) {
      certHtml = '<button class="certbtn" data-act="showCert">' +
        '<span class="medal">' + icon('medal') + '</span><div><b>칭찬 상장</b>' +
        '<span>' + esc(st.badge7.start) + ' ~ ' + esc(st.badge7.end) + ' · 7일 연속 완주</span></div>' +
        '<span class="spacer"></span><span class="chev">' + icon('right') + '</span></button>';
    } else {
      certHtml = '<div class="certbtn locked"><span class="medal" style="color:#B9C9D4">' + icon('lock') + '</span>' +
        '<div><b>7일 연속 완주 상장</b><span>' + sc + '일째예요. ' + Math.max(0, 7 - sc) + '일 더 채우면 받을 수 있어요</span></div></div>';
    }

    return appbar({ title: '도장판', sub: '탐험 기록' }) +
      '<main class="view has-tab" id="main">' +
      '<div class="page-head"><div><div class="page-title">나의 탐험 기록</div>' +
      '<div class="page-sub">하루 한 단원, 도장이 쌓여요</div></div>' +
      '<span class="pill gold">' + icon('stamp') + ' ' + sc + '일 연속</span></div>' +

      '<section class="card"><div class="stamp-card">' +
      '<div class="stamp-head"><div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">오늘까지의 기록이에요</p></div>' +
      '<span class="today-meta">' + (st.badge7 ? '완주 완료' : sc + ' / 7') + '</span></div>' +
      stampRow() +
      '<div class="stamp-bar" style="height:7px;border-radius:4px;background:#EAF2F8;overflow:hidden">' +
      '<i style="display:block;height:100%;width:' + Math.min(100, sc / 7 * 100) + '%;background:linear-gradient(90deg,#FFD36B,#E8A21E)"></i></div>' +
      '</div></section>' +

      '<section class="card"><div class="bigstat">' +
      '<div class="stat"><b class="tnum">' + doneUnits() + '</b><span>완료한 단원</span></div>' +
      '<div class="stat"><b class="tnum">' + totalQ + '</b><span>푼 문제</span></div>' +
      '<div class="stat"><b class="tnum">' + acc + '%</b><span>정답률</span></div>' +
      '</div>' + certHtml + '</section>' +

      '<section class="card"><h3>학년별 진행</h3><div style="margin-top:8px">' + gradeLines + '</div></section>' +

      notesSection() +

      '<button class="btn ghost wide" data-act="openReview" style="margin-top:14px">' + icon('star') + '부모님 응원 남기기</button>' +

      '<p class="tiny muted center" style="margin-top:14px">기록은 이 기기에만 저장돼요. 앱을 지우면 함께 사라져요.</p>' +
      '<div class="resetline"><button data-act="resetAsk">기록 지우기</button></div>' +
      '</main>' + tabbar('stamps');
  }

  /* ---------- 도장판: 내가 남긴 소감 목록 ---------- */
  function notesSection() {
    var arr = Object.keys(notes).map(function (id) {
      var u = UNIT_BY[id];
      return u && notes[id] ? { u: u, n: notes[id] } : null;
    }).filter(Boolean).sort(function (a, b) { return String(b.n.at || '').localeCompare(String(a.n.at || '')); });
    if (!arr.length) {
      return '<section class="card"><h3>내가 남긴 한 줄 소감</h3>' +
        '<p class="tiny muted" style="margin-top:6px">단원 퀴즈를 마치면 그날의 소감을 한 줄로 남길 수 있어요.</p></section>';
    }
    var rows = arr.map(function (x) {
      return '<div class="noterow"><div class="noterow-head">' +
        '<span class="pill mint">' + esc(gradeById(x.u.grade).label) + '</span><b>' + esc(x.u.title) + '</b>' +
        '<span class="noterow-date">' + esc(x.n.at || '') + '</span></div>' +
        '<p class="noterow-text">‘' + esc(x.n.text) + '’</p></div>';
    }).join('');
    return '<section class="card"><h3>내가 남긴 한 줄 소감 <span class="pill gray">' + arr.length + '</span></h3>' +
      '<div class="noterows">' + rows + '</div></section>';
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
      '<circle cx="40" cy="46" r="24" fill="#FFD977" stroke="#D9A227" stroke-width="2.5"/>' +
      '<circle cx="40" cy="46" r="18" fill="#FFF2C8" stroke="#E8B84B" stroke-width="1.5"/>' +
      '<path d="M31 22L24 6h10l6 13zM49 22L56 6H46l-6 13z" fill="#1B6FE0"/>' +
      '<path d="M40 36l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6L40 53.4l-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1z" fill="#D9A227"/>' +
      '</svg>' +
      '<h2>칭찬 상장</h2><div class="sub">SCIENCE EXPLORER AWARD</div>' +
      '<div class="body">위 어린이는<br><b>7일 연속 과학 탐험</b>을 완주하였으므로<br>이 상장을 드립니다.</div>' +
      '<div class="body" style="margin-top:10px;font-size:.82rem;color:#7A6A48">' + esc(b.start) + ' ~ ' + esc(b.end) + '</div>' +
      '<div class="sign"><span class="date">' + esc(b.at) + '</span>' +
      '<span class="from">과학탐험대장<small>토리 드림</small></span></div>' +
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
    var colors = ['#FFD36B', '#FF9E7A', '#7FD8C4', '#7FB8F0', '#C9A7F0'];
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

  /* ---------- 부모님 응원·별점 리뷰 팝업 ---------- */
  var STAR_LABELS = ['', '별로예요', '조금 아쉬워요', '괜찮아요', '좋아요', '최고예요'];
  function reviewBody() {
    var done = reviewDone();
    var stars = [1, 2, 3, 4, 5].map(function (n) {
      return '<button class="star-btn" data-act="rateStar" data-v="' + n + '" aria-label="' + n + '점" aria-pressed="false">' + icon('star') + '</button>';
    }).join('');
    return '<div class="review-head">' + mascot('cheer', 62) + '</div>' +
      '<h2 class="review-title">' + (done ? '응원 고맙습니다!' : '과학탐험대, 어떠셨나요?') + '</h2>' +
      '<p class="review-copy">' + (done
        ? '남겨 주신 응원은 아이의 다음 탐험에 큰 힘이 돼요.'
        : '학부모님의 별점과 한마디가 더 좋은 과학 탐험을 만드는 데 힘이 됩니다.') + '</p>' +
      '<div class="review-stars" role="group" aria-label="별점">' + stars + '</div>' +
      '<div class="review-score" id="reviewScoreLabel">별을 눌러 주세요</div>' +
      '<textarea id="reviewText" class="review-text" maxlength="120" rows="2" ' +
      'placeholder="응원의 한마디 (선택)">' + esc(reviewDraft.text) + '</textarea>' +
      '<div class="modal-actions review-actions">' +
      '<button class="btn primary wide" data-act="submitReview">' + icon('star') + (done ? '응원 다시 남기기' : '응원 남기기') + '</button>' +
      (done ? '' : '<button class="btn ghost wide" data-act="closeReview">다음에 할게요</button>') +
      '</div>';
  }
  function paintStars(root) {
    var n = reviewDraft.stars || 0;
    var btns = (root || document).querySelectorAll('.star-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = i < n;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var lab = $('#reviewScoreLabel');
    if (lab) lab.textContent = n ? STAR_LABELS[n] + ' · ' + n + '점' : '별을 눌러 주세요';
  }
  function openReview(auto) {
    var prev = reviewData();
    if (!auto || !reviewDraft.stars) {
      reviewDraft = {
        stars: prev && prev.stars ? clamp(parseInt(prev.stars, 10) || 0, 0, 5) : 0,
        text: prev && prev.text ? String(prev.text).slice(0, 120) : ''
      };
    }
    var box = $('#modal');
    if (!box) return;
    box.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'modal-wrap review-wrap';
    wrap.setAttribute('data-dismiss', 'review');
    wrap.innerHTML = '<div class="modal-card review-card" role="dialog" aria-modal="true" aria-label="과학탐험대 응원 남기기">' +
      '<button class="modal-x" data-act="closeReview" aria-label="닫기">' + icon('x') + '</button>' +
      '<div class="review-body">' + reviewBody() + '</div></div>';
    box.appendChild(wrap);
    paintStars(wrap);
    var first = wrap.querySelector('.star-btn');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
  }
  function submitReview() {
    var ta = $('#reviewText');
    if (ta) reviewDraft.text = ta.value;
    var stars = clamp(parseInt(reviewDraft.stars, 10) || 0, 0, 5);
    if (!stars) {
      toast('별점을 먼저 눌러 주세요');
      var first = document.querySelector('.star-btn');
      if (first) { try { first.focus(); } catch (e) { /* noop */ } }
      return;
    }
    var text = String(reviewDraft.text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    var payload = {
      stars: stars, text: text, at: new Date().toISOString(), date: dkey(),
      app: 'science-explorer', version: APP_VERSION
    };
    lsSet(REVIEW_DATA_KEY, JSON.stringify(payload));
    lsSet(REVIEW_DONE_KEY, '1');
    lsDel(REVIEW_SNOOZE_KEY);
    var hooked = false;
    if (typeof window.onAppReviewSubmit === 'function') {
      try {
        var hookResult = window.onAppReviewSubmit(payload);
        if (hookResult && typeof hookResult.catch === 'function') hookResult.catch(function () { /* noop */ });
        hooked = true;
      } catch (e) { /* noop */ }
    }
    if (typeof window.TOSS_REVIEW_URL === 'string' && window.TOSS_REVIEW_URL) {
      try { window.open(window.TOSS_REVIEW_URL, '_blank', 'noopener'); hooked = true; } catch (e) { /* noop */ }
    }
    sfxStamp();
    var body = document.querySelector('.review-body');
    if (body) {
      var starsTxt = '';
      for (var i = 0; i < 5; i++) starsTxt += i < stars ? '★' : '☆';
      body.innerHTML = '<div class="review-thanks"><span class="big">' + icon('star') + '</span>' +
        '<h2>응원 고맙습니다!</h2>' +
        '<div class="thanks-stars" aria-label="별점 ' + stars + '점">' + starsTxt + '</div>' +
        '<p>' + stars + '점 응원을 잘 담아 두었어요.' + (text ? '<br>‘' + esc(text) + '’' : '') +
        (hooked ? '<br><span class="tiny">앱 리뷰로도 이어졌어요.</span>' : '') + '</p>' +
        '<div class="modal-actions review-actions">' +
        '<button class="btn primary wide" data-act="closeReview">' + icon('check') + '확인' +
        '</button></div></div>';
    }
    var x = document.querySelector('.review-card .modal-x');
    if (x) { try { x.focus(); } catch (e) { /* noop */ } }
  }
  function closeReview() {
    if (!reviewDone()) lsSet(REVIEW_SNOOZE_KEY, new Date().toISOString());
    var m = $('#modal');
    if (m) m.innerHTML = '';
  }

  /* ---------- 동작 ---------- */
  function openUnit(id) {
    var u = UNIT_BY[id];
    if (!u) return;
    var r = st.units[id];
    sfxTap();
    if (r && r.quiz) {
      beginQuiz(id);
    } else if (r && (r.theory || r.comic)) {
      reset('theory', { unitId: id });
    } else {
      reset('comic', { unitId: id, p: 0 });
    }
  }
  function setGrade(gid) {
    if (!gradeById(gid)) return;
    st.grade = gid; save();
    sfxTap();
    draw();
  }
  function toggleSound() {
    st.settings.sound = !st.settings.sound;
    save();
    if (st.settings.sound) { sfxNext(); }
    draw();
    toast(st.settings.sound ? '소리를 켰어요' : '소리를 껐어요');
  }

  function onClick(e) {
    if (e.target && e.target.classList && e.target.classList.contains('modal-wrap') &&
        e.target.getAttribute('data-dismiss') === 'review') { closeReview(); return; }
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    switch (act) {
      case 'tab':
        var tab = t.getAttribute('data-tab');
        navStack = [];
        if (tab === 'stamps') reset('stamps'); else reset('home');
        sfxTap();
        break;
      case 'back': back(); sfxTap(); break;
      case 'setGrade': setGrade(t.getAttribute('data-grade')); break;
      case 'openUnit': openUnit(t.getAttribute('data-unit')); break;
      case 'toggleSound': toggleSound(); break;
      case 'noteChip': {
        if (!lastResult) break;
        var txt = t.getAttribute('data-t') || '';
        var input = $('#noteInput');
        if (input) input.value = txt;
        noteDraft[lastResult.unitId] = txt;
        var chips = document.querySelectorAll('#noteCard .note-chip');
        for (var ci = 0; ci < chips.length; ci++) chips[ci].classList.toggle('on', chips[ci] === t);
        sfxTap();
        break;
      }
      case 'saveNote': {
        if (route.view !== 'result' || !lastResult) break;
        var nu = UNIT_BY[lastResult.unitId];
        if (!nu) break;
        var ni = $('#noteInput');
        var val = String((ni ? ni.value : noteDraft[nu.id]) || '').trim();
        if (!val) {
          toast('한 줄 소감을 먼저 적어 주세요');
          if (ni) { try { ni.focus(); } catch (e) { /* noop */ } }
          break;
        }
        var rec = noteSave(nu.id, val);
        if (!rec) { toast('저장하지 못했어요. 잠시 뒤 다시 해 주세요.'); break; }
        noteDraft[nu.id] = rec.text;
        sfxStamp();
        toast('소감을 저장했어요');
        var card = $('#noteCard');
        if (card) card.outerHTML = noteCard(nu);
        break;
      }
      case 'clearNote': {
        if (!lastResult) break;
        var cu = UNIT_BY[lastResult.unitId];
        if (!cu) break;
        noteClear(cu.id);
        noteDraft[cu.id] = '';
        sfxTap();
        toast('소감을 지웠어요');
        var c2 = $('#noteCard');
        if (c2) c2.outerHTML = noteCard(cu);
        break;
      }
      case 'openReview': openReview(false); sfxTap(); break;
      case 'rateStar':
        reviewDraft.stars = parseInt(t.getAttribute('data-v'), 10) || 0;
        paintStars(t.closest('.modal-card') || document);
        sfxTap();
        break;
      case 'submitReview': submitReview(); break;
      case 'closeReview': closeReview(); break;
      case 'nextPanel':
        if (route.view !== 'comic') break;
        if (route.p < unitPanels() - 1) { route.p++; sfxNext(); draw(); }
        break;
      case 'prevPanel':
        if (route.view !== 'comic') break;
        if (route.p > 0) { route.p--; sfxTap(); draw(); }
        break;
      case 'tapStage':
        if (route.view !== 'comic') break;
        if (route.p < unitPanels() - 1) { route.p++; sfxNext(); draw(); }
        break;
      case 'panelAct':
        actOn[route.unitId + ':' + t.getAttribute('data-p')] = true;
        sfxTap();
        draw();
        break;
      case 'reveal':
        actOn[route.unitId + ':' + t.getAttribute('data-p') + ':reveal'] = true;
        sfxStamp();
        draw();
        break;
      case 'toTheory': {
        var u = UNIT_BY[route.unitId];
        if (u) { unitRec(u.id).comic = 1; save(); }
        reset('theory', { unitId: route.unitId });
        sfxNext();
        break;
      }
      case 'toComic':
        reset('comic', { unitId: route.unitId, p: 0 });
        break;
      case 'startQuiz':
        beginQuiz(route.unitId);
        sfxNext();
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
          actOn = {};
          notes = {};
          noteDraft = {};
          try {
            for (var rk = window.localStorage.length - 1; rk >= 0; rk--) {
              var key = window.localStorage.key(rk);
              if (key && (key.indexOf(NOTE_KEY) === 0 || key.indexOf('sci_review_') === 0)) window.localStorage.removeItem(key);
            }
          } catch (e) { /* noop */ }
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
  function unitPanels() {
    var u = UNIT_BY[route.unitId];
    return u ? u.panels.length : 1;
  }

  /* ---------- 시작 ---------- */
  function boot() {
    load();
    noteLoad();
    if (!GRADES.length) {
      $('#app').innerHTML = '<div class="view"><div class="card"><h1>과학탐험대</h1><p class="muted">학습 데이터를 불러오지 못했어요.</p></div></div>';
      return;
    }
    if (!gradeById(st.grade)) st.grade = GRADES[0].id;
    document.addEventListener('click', onClick);
    document.addEventListener('input', function (e) {
      if (!e.target) return;
      if (e.target.id === 'noteInput' && lastResult) noteDraft[lastResult.unitId] = e.target.value;
      if (e.target.id === 'reviewText') reviewDraft.text = e.target.value;
    });
    draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
