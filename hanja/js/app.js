/* ============================================================
   한자탐험대 — 앱 로직
   외부 라이브러리·폰트·오디오 0개. 그림은 assets/chars 동봉. 기록은 기기 localStorage.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.HJ || { chars: [], quiz: [], levels: [] };
  var KEY = 'hanja_explorer_v1';
  var APP_VERSION = '1.1.0';

  /* ---------- 작은 도구들 ---------- */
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
  function uid() { return Math.random().toString(36).slice(2, 9); }

  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffle(arr, rnd) {
    var a = arr.slice(), r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- 데이터 색인 ---------- */
  var CHARS = DATA.chars || [];
  var LEVELS = DATA.levels || [];
  var QUIZ = DATA.quiz || [];
  var CHAR_BY = {};
  CHARS.forEach(function (c) { CHAR_BY[c.lv + '-' + c.c] = c; });
  var Q_BY_ID = {};
  QUIZ.forEach(function (q) { Q_BY_ID[q.id] = q; });
  function levelInfo(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[0] || { id: '8', name: '8급', nick: '', color: '#2F6B57', soft: '#E8F2EC' };
  }
  function charsOf(lv) { return CHARS.filter(function (c) { return c.lv === lv; }); }
  function quizOf(lv) { return QUIZ.filter(function (q) { return q.lv === lv; }); }
  function charKey(q) { return q.lv + '-' + q.c; }

  /* ---------- 어원 일러스트 ---------- */
  /* 150자 그림은 assets/chars/u{코드}.webp 에 있고,
     미니앱 번들에서는 window.CHAR_IMG_DATA(앞 90자 base64)를 먼저 본다. */
  function charHex(ch) { return ch.codePointAt(0).toString(16); }
  function charImgSrc(c) {
    var k = charHex(c.c);
    var inline = window.CHAR_IMG_DATA && window.CHAR_IMG_DATA[k];
    return inline || ('assets/chars/u' + k + '.webp');
  }
  function charArt(c, cls) {
    if (!c) return '';
    var label = (c.c + ' ' + (c.h || '') + ' ' + (c.e || '') + ' 어원 그림').replace(/\s+/g, ' ').trim();
    return '<figure class="char-art' + (cls ? ' ' + cls : '') + '"><img src="' + charImgSrc(c) +
      '" alt="' + esc(label) + '" width="480" height="320" loading="lazy" decoding="async"></figure>';
  }

  /* ---------- 저장 ---------- */
  function fresh() {
    return {
      v: 1,
      learned: {}, seen: {}, wrong: {}, days: {},
      stats: { answered: 0, correct: 0, sessions: 0 },
      settings: { sound: true, guide: true }
    };
  }
  var st = fresh();
  function loadState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return;
      st.learned = p.learned || {};
      st.seen = p.seen || {};
      st.wrong = p.wrong || {};
      st.days = p.days || {};
      st.stats = p.stats || st.stats;
      st.settings = Object.assign(st.settings, p.settings || {});
    } catch (e) { /* 저장소를 못 쓰면 이번 실행만 기록 */ }
  }
  var storageWarned = false;
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(st)); }
    catch (e) {
      if (!storageWarned) {
        storageWarned = true;
        try { toast('이 브라우저에서는 기록 저장이 막혀 있어요. 이번에 한 것만 남아요.'); } catch (err) { /* noop */ }
      }
    }
  }
  function today() {
    var k = dkey();
    if (!st.days[k]) st.days[k] = { learned: 0, answered: 0, correct: 0, daily: false };
    return st.days[k];
  }
  function activeOn(k) {
    var d = st.days[k];
    return !!d && (d.answered > 0 || d.learned > 0 || d.daily);
  }
  function streak() {
    var n = 0, d = new Date();
    if (!activeOn(dkey(d))) d = addDays(d, -1);
    while (activeOn(dkey(d))) { n++; d = addDays(d, -1); }
    return n;
  }
  function learnedCount() { return Object.keys(st.learned).length; }
  function levelLearned(lv) {
    var n = 0;
    charsOf(lv).forEach(function (c) { if (st.learned[lv + '-' + c.c]) n++; });
    return n;
  }
  function dailyDoneDays() {
    var n = 0;
    for (var k in st.days) if (st.days[k] && st.days[k].daily) n++;
    return n;
  }

  /* ---------- 문제 고르기 ---------- */
  function dailyItems() {
    var k = dkey();
    var rnd = seeded(hashStr('hj-' + k));
    var picked = [];
    LEVELS.forEach(function (lv) {
      var pool = quizOf(lv.id);
      if (!pool.length) return;
      var idx = Math.floor(rnd() * pool.length);
      picked.push(pool[idx]);
    });
    return picked;
  }
  function levelItems(lv) {
    var pool = quizOf(lv);
    var rnd = seeded(hashStr('lv-' + lv + '-' + Date.now()));
    var fresh = pool.filter(function (q) { return !st.learned[charKey(q)]; });
    var rest = pool.filter(function (q) { return st.learned[charKey(q)]; });
    var ordered = shuffle(fresh, rnd).concat(shuffle(rest, rnd));
    return ordered.slice(0, Math.min(10, ordered.length));
  }
  function reviewItems() {
    var ids = Object.keys(st.wrong).filter(function (id) { return st.wrong[id] > 0 && Q_BY_ID[id]; });
    ids.sort(function (a, b) { return st.wrong[b] - st.wrong[a]; });
    var rnd = seeded(hashStr('rv-' + Date.now()));
    return shuffle(ids, rnd).slice(0, 10).map(function (id) { return Q_BY_ID[id]; });
  }

  /* ---------- 말하기 ---------- */
  var voiceOn = true;
  function speak(text) {
    if (!st.settings.sound) return;
    if (!('speechSynthesis' in window)) { toast('이 기기에서는 소리를 낼 수 없어요'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 0.92; u.pitch = 1.02;
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if (/ko(-|_)KR/i.test(vs[i].lang) && /Google|Suna|Heami|Yuna/i.test(vs[i].name)) { u.voice = vs[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) { /* noop */ }
  }
  function buzz(ms) {
    if (!st.settings.sound) return;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* noop */ }
  }

  /* ---------- 토스트 ---------- */
  function toast(msg) {
    var box = $('#toast');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 1800);
  }

  /* ---------- 마스코트·아이콘 ---------- */
  function mascot(mood, cls) {
    mood = mood || 'idle';
    var cheer = mood === 'cheer';
    var wink = mood === 'wink';
    var eyes = cheer
      ? '<path d="M39 70 q6.5 -8 13 0" stroke="#FFF9EE" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M68 70 q6.5 -8 13 0" stroke="#FFF9EE" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
      : wink
        ? '<ellipse cx="45" cy="70" rx="6.4" ry="7.4" fill="#FFF9EE"/><circle cx="46.4" cy="71.2" r="3.3" fill="#22302A"/>' +
          '<path d="M68 71 q6 -7 12 0" stroke="#FFF9EE" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
        : '<ellipse cx="45" cy="70" rx="6.4" ry="7.4" fill="#FFF9EE"/><circle cx="46.4" cy="71.2" r="3.3" fill="#22302A"/>' +
          '<ellipse cx="75" cy="70" rx="6.4" ry="7.4" fill="#FFF9EE"/><circle cx="76.4" cy="71.2" r="3.3" fill="#22302A"/>' +
          '<circle cx="48" cy="68.6" r="1.15" fill="#fff"/><circle cx="78" cy="68.6" r="1.15" fill="#fff"/>';
    var mouth = cheer
      ? '<path d="M55 84 q7 9 15 0 q-7 3 -15 0z" fill="#F6A38C"/>'
      : '<path d="M56 84 q6 5.4 12 0" stroke="#FFF3E4" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
    var arms = cheer
      ? '<path d="M20 66 q-9 -8 -12 -16" stroke="#2E3B35" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M104 66 q9 -8 12 -16" stroke="#2E3B35" stroke-width="6" fill="none" stroke-linecap="round"/>'
      : '<path d="M19 78 q-8 4 -9 11" stroke="#2E3B35" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M105 78 q8 4 9 11" stroke="#2E3B35" stroke-width="6" fill="none" stroke-linecap="round"/>';
    var spark = cheer
      ? '<g fill="#D9A03C"><path d="M16 32 l2.6 6.4 6.4 2.6 -6.4 2.6 -2.6 6.4 -2.6 -6.4 -6.4 -2.6 6.4 -2.6z"/>' +
        '<path d="M103 24 l1.9 4.6 4.6 1.9 -4.6 1.9 -1.9 4.6 -1.9 -4.6 -4.6 -1.9 4.6 -1.9z"/></g>'
      : '';
    return '<svg viewBox="0 0 124 124" class="' + (cls || '') + '" role="img" aria-label="탐험대 마스코트 묵묵이">' +
      '<ellipse cx="62" cy="114" rx="34" ry="5" fill="#23302A" opacity=".07"/>' +
      spark +
      '<path d="M62 6 C68 17 75 23 75 31 L49 31 C49 23 56 17 62 6 Z" fill="#CDA06B"/>' +
      '<path d="M62 6 C64.6 10.5 66.6 13.5 68 15.5 C64 13.5 60 13.5 56 15.5 C57.4 13.5 59.4 10.5 62 6 Z" fill="#A97A4A"/>' +
      '<rect x="47" y="28" width="30" height="8" rx="4" fill="#8B5E3C"/>' +
      '<rect x="49" y="32" width="26" height="3" rx="1.5" fill="#6F482C" opacity=".55"/>' +
      arms +
      '<ellipse cx="62" cy="74" rx="43" ry="39" fill="#2E3B35"/>' +
      '<ellipse cx="62" cy="86" rx="29" ry="24" fill="#3A4A42" opacity=".85"/>' +
      eyes +
      '<ellipse cx="34" cy="84" rx="5.2" ry="3.4" fill="#E0896F" opacity=".5"/>' +
      '<ellipse cx="90" cy="84" rx="5.2" ry="3.4" fill="#E0896F" opacity=".5"/>' +
      mouth +
      '<ellipse cx="47" cy="110" rx="8" ry="4.6" fill="#243029"/>' +
      '<ellipse cx="77" cy="110" rx="8" ry="4.6" fill="#243029"/>' +
      '</svg>';
  }

  function icon(name) {
    var p = {
      home: '<path d="M3 10.6 12 3.5l9 7.1"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.4h4V20"/>',
      levels: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h10"/>',
      book: '<path d="M5 4.5h9.5A3.5 3.5 0 0 1 18 8v11.5H8A3 3 0 0 1 5 16.5z"/><path d="M5 16.5A3 3 0 0 1 8 13.5h10"/>',
      review: '<path d="M4 11a8 8 0 1 1 2.6 5.9"/><path d="M4 5v6h6"/>',
      back: '<path d="M14.5 5 8 12l6.5 7"/>',
      sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/>',
      mute: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.2l4 5.6M19.5 9.2l-4 5.6"/>',
      play: '<path d="M8 5.5 18 12 8 18.5z"/>',
      check: '<path d="M5 12.5 9.6 17 19 7.5"/>',
      arrow: '<path d="M9 5l7 7-7 7"/>',
      brush: '<path d="M15.5 4.5 19.5 8.5 10 18H6v-4z"/><path d="M13.5 6.5 17.5 10.5"/>',
      stamp: '<path d="M9 4.5h6v3a3 3 0 0 1-1.6 2.7c-.6.3-.9.9-.9 1.6V13h-4v-1.2c0-.7-.3-1.3-.9-1.6A3 3 0 0 1 6 7.5v-3z"/><rect x="5" y="15" width="14" height="4.5" rx="1.2"/>',
      seed: '<path d="M12 20c5-2.5 7-6.5 7-11V5l-7-2-7 2v4c0 4.5 2 8.5 7 11z"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[name] || '') + '</svg>';
  }

  /* ---------- 공통 조각 ---------- */
  function appbar(opts) {
    opts = opts || {};
    var left = opts.back
      ? '<button class="iconbtn" data-act="back" aria-label="뒤로">' + icon('back') + '</button>'
      : '';
    var right = '<button class="iconbtn ' + (st.settings.sound ? 'on' : '') + '" data-act="toggleSound" aria-label="소리 ' +
      (st.settings.sound ? '끄기' : '켜기') + '">' + icon(st.settings.sound ? 'sound' : 'mute') + '</button>';
    return '<header class="appbar"><div class="appbar-in">' + left +
      '<div class="brand"><span class="brand-mark">' + miniMark() + '</span>' +
      '<span class="brand-text"><span class="brand-title">한자탐험대</span>' +
      '<span class="brand-sub">낱말 속에서 만나는 한자</span></span></div>' +
      '<span class="spacer"></span>' + right + '</div></header>';
  }
  function miniMark() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect x="3" y="3" width="34" height="34" rx="11" fill="#2F6B57"/>' +
      '<path d="M20 9c2.6 4 5 6.4 5 9.2 0 2.6-2.2 4.6-5 4.6s-5-2-5-4.6C15 15.4 17.4 13 20 9z" fill="#FBF3E2"/>' +
      '<path d="M20 20.5v9" stroke="#FBF3E2" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M14.5 25.5c1.8 1.6 3.6 2.2 5.5 2.2s3.7-.6 5.5-2.2" stroke="#CDA06B" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }
  function tabbar(active) {
    var wrongN = Object.keys(st.wrong).filter(function (k) { return st.wrong[k] > 0; }).length;
    var items = [
      ['home', '홈', 'home'],
      ['levels', '급수', 'levels'],
      ['collection', '도감', 'book'],
      ['wrong', '복습', 'review']
    ];
    return '<nav class="tabbar"><div class="tabbar-in">' + items.map(function (t) {
      return '<button class="tab' + (active === t[0] ? ' on' : '') + '" data-act="go" data-view="' + t[0] + '"' +
        (active === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[2]) + '<span>' + t[1] +
        (t[0] === 'wrong' && wrongN ? '<b class="badge">' + wrongN + '</b>' : '') + '</span></button>';
    }).join('') + '</div></nav>';
  }
  function fmtTime(ms) {
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    return pad2(m) + ':' + pad2(s % 60);
  }
  function hlWord(word, ch) {
    var i = word.indexOf(ch);
    if (i < 0) return esc(word);
    return esc(word.slice(0, i)) + '<span class="hl">' + esc(ch) + '</span>' + esc(word.slice(i + ch.length));
  }
  function formatQ(text) {
    var t = esc(text);
    return t.replace(/「([^」]*)」/g, '<span class="ctx">「$1」</span>');
  }

  /* ---------- 화면: 홈 ---------- */
  function stampsHTML() {
    var out = '';
    for (var i = 6; i >= 0; i--) {
      var d = addDays(new Date(), -i);
      var k = dkey(d);
      var on = activeOn(k);
      var isToday = i === 0;
      out += '<div class="stamp' + (on ? ' on' : '') + (isToday ? ' today' : '') + '">' +
        '<span class="dot">' + (on ? icon('check') : '<span style="font-size:.68rem;font-weight:900">' + (d.getDate()) + '</span>') + '</span>' +
        weekday(d) + '</div>';
    }
    return '<div class="stamps">' + out + '</div>';
  }

  var PREVIEWS = [
    '내일은 學校(학교) — 學(배울)과 校(학교)가 만나는 낱말',
    '내일은 新聞(신문) — 新(새)과 聞(들을)이 만나는 낱말',
    '내일은 時間(시간) — 時(때)와 間(사이)이 흐르는 낱말',
    '내일은 父母(부모) — 父(아비)와 母(어미)를 부르는 낱말',
    '내일은 山水(산수) — 山(메)과 水(물)이 그리는 풍경',
    '내일은 敎室(교실) — 敎(가르칠)과 室(집)이 만나는 곳',
    '내일은 最高(최고) — 最(가장)과 高(높을)을 견주는 낱말',
    '내일은 大小(대소) — 大(큰)과 小(작은)을 견주는 낱말',
    '내일은 出入(출입) — 出(날)과 入(들)이 만나는 낱말',
    '내일은 中心(중심) — 中(가운데)과 心(마음)이 만나는 낱말',
    '내일은 光明(광명) — 光(빛)과 明(밝을)이 만나는 낱말',
    '내일은 名人(명인) — 名(이름)과 人(사람)이 만나는 낱말'
  ];
  function previewLine() {
    var t = addDays(new Date(), 1);
    var doy = Math.floor((t - new Date(t.getFullYear(), 0, 0)) / 86400000);
    return PREVIEWS[doy % PREVIEWS.length];
  }

  function viewHome() {
    var day = today();
    var done = !!day.daily;
    var learned = learnedCount();
    var sc = streak();
    var hour = new Date().getHours();
    var greet = hour < 11 ? '좋은 아침이에요' : hour < 17 ? '오늘도 만나요' : hour < 21 ? '저녁 탐험 어때요' : '조용한 밤이에요';

    var levelsHTML = LEVELS.map(function (lv) {
      var n = levelLearned(lv.id), total = charsOf(lv.id).length;
      var pct = total ? Math.round(n / total * 100) : 0;
      return '<button class="level-row" data-act="openLevel" data-lv="' + lv.id + '" ' +
        'style="--c:' + lv.color + ';--soft:' + lv.soft + '">' +
        '<span class="lv-chip">' + lv.name.replace('급', '') + '<small>급</small></span>' +
        '<span class="lv-body"><span class="lv-name">' + esc(lv.nick) + ' <em>' + n + '/' + total + '</em></span>' +
        '<span class="lv-desc">' + esc(lv.desc) + '</span>' +
        '<span class="bar"><i style="width:' + pct + '%"></i></span></span>' +
        '<span class="chev">' + icon('arrow') + '</span></button>';
    }).join('');

    return appbar() + '<main class="view has-tab" id="main">' +
      '<section class="hero"><div class="hero-top"><div>' +
      '<div class="hero-greet">' + greet + '</div>' +
      '<h1>오늘의 한자는<br>어떤 낱말 속에 있을까요?</h1>' +
      '<p>문장을 읽고 뜻을 유추하면, 한자가 저절로 낱말이 되어 머리에 남아요.</p>' +
      '</div><div class="hero-mascot">' + mascot('idle') + '</div></div></section>' +

      '<section class="daily-card">' +
      '<div class="daily-head"><span class="pill gold">오늘의 5문제</span>' +
      '<span class="pill gray">3분 두뇌 탐험</span></div>' +
      '<div class="daily-title" style="margin-top:9px">' + (done ? '오늘 탐험을 마쳤어요' : '지금 바로 다섯 문제') + '</div>' +
      '<div class="daily-meta">' +
      '<span class="pill">' + (sc > 0 ? '🔥 ' + sc + '일 연속' : '첫 탐험') + '</span>' +
      '<span class="pill gray">8급~4급 한 문제씩</span>' +
      '</div>' +
      (done
        ? '<div class="daily-done"><span class="pill seal">오늘 ' + (day.dailyScore != null ? day.dailyScore : 0) + '/' + (day.dailyTotal || 5) + '</span>' +
          '<span class="small muted">내일 또 만나요. 오늘 푼 문제는 다시 볼 수 있어요.</span></div>' +
          '<div class="daily-cta"><button class="btn ghost wide" data-act="reviewToday">오늘 문제 다시 보기</button></div>'
        : '<div class="daily-cta"><button class="btn primary wide" data-act="startDaily">' + icon('play') + ' 탐험 시작하기</button></div>') +
      '</section>' +

      '<section class="stats">' +
      '<div class="stat"><b class="tnum">' + learned + '<span class="tiny muted">/150</span></b><span>배운 한자</span></div>' +
      '<div class="stat"><b class="tnum">' + sc + '</b><span>연속 탐험일</span></div>' +
      '<div class="stat"><b class="tnum">' + (day.answered || 0) + '</b><span>오늘 푼 문제</span></div>' +
      '</section>' +

      '<section class="sec"><div class="sec-head"><h2>급수별 탐험</h2>' +
      '<button class="more" data-act="go" data-view="levels">전체 보기</button></div>' +
      '<div class="level-list">' + levelsHTML + '</div></section>' +

      '<section class="card" style="margin-top:14px"><div class="stamp-card">' +
      '<div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">하루 한 번, 도장을 찍어요</p></div>' +
      stampsHTML() + '</div></section>' +

      '<div class="next-line">' + icon('sun') + '<p><b>내일의 탐험</b><br>' + esc(previewLine()) + '</p></div>' +

      '<p class="tiny muted center" style="margin-top:16px">기록은 이 기기에만 저장돼요 · v' + APP_VERSION + '</p>' +
      '</main>' + tabbar('home');
  }

  /* ---------- 화면: 급수 목록 ---------- */
  function viewLevels() {
    var rows = LEVELS.map(function (lv) {
      var n = levelLearned(lv.id), total = charsOf(lv.id).length;
      var pct = total ? Math.round(n / total * 100) : 0;
      return '<button class="level-row" data-act="openLevel" data-lv="' + lv.id + '" ' +
        'style="--c:' + lv.color + ';--soft:' + lv.soft + '">' +
        '<span class="lv-chip">' + lv.name.replace('급', '') + '<small>급</small></span>' +
        '<span class="lv-body"><span class="lv-name">' + esc(lv.nick) + ' <em>' + n + '/' + total + '</em></span>' +
        '<span class="lv-desc">' + esc(lv.desc) + '</span>' +
        '<span class="bar"><i style="width:' + pct + '%"></i></span></span>' +
        '<span class="chev">' + icon('arrow') + '</span></button>';
    }).join('');
    return appbar() + '<main class="view has-tab">' +
      '<div class="page-head"><div><div class="page-title">급수별 탐험</div>' +
      '<div class="page-sub">한자를 익히고, 그 급수의 문제로 확인해요</div></div>' +
      '<div class="progress-badge"><b class="tnum">' + learnedCount() + '/150</b>배운 한자</div></div>' +
      '<div class="card tight" style="margin-bottom:12px"><div class="row small muted" style="gap:7px">' +
      icon('seed') + '<span>카드를 눌러 <b>뜻·어원·낱말</b>을 보고, <b>써 보기</b>로 손에 익혀요.</span></div></div>' +
      '<div class="level-list">' + rows + '</div>' +
      '<div class="next-line">' + icon('sun') + '<p><b>내일의 탐험</b><br>' + esc(previewLine()) + '</p></div>' +
      '</main>' + tabbar('levels');
  }

  /* ---------- 화면: 급수 상세 ---------- */
  function viewLevel(lv) {
    var info = levelInfo(lv), list = charsOf(lv), n = levelLearned(lv);
    var cells = list.map(function (c) {
      var done = !!st.learned[lv + '-' + c.c];
      return '<button class="chip-char' + (done ? ' done' : '') + '" data-act="openCard" data-lv="' + lv + '" data-c="' + c.c + '" ' +
        'aria-label="' + esc(c.h + ' ' + c.e + ' ' + c.c) + '">' +
        (done ? '<span class="tick">✓</span>' : '') +
        '<span class="c">' + c.c + '</span><span class="e">' + esc(c.e) + ' · ' + esc(c.h) + '</span></button>';
    }).join('');
    return appbar({ back: true }) + '<main class="view has-tab" style="--c:' + info.color + ';--soft:' + info.soft + '">' +
      '<div class="level-hero"><div class="lvbig">' + (list[0] ? list[0].c : '') + '</div>' +
      '<span class="pill" style="background:rgba(255,255,255,.7);color:' + info.color + ';border-color:rgba(0,0,0,.06)">' + info.name + ' · ' + esc(info.nick) + '</span>' +
      '<h2 style="margin-top:8px">' + list.length + '자와 친해지기</h2>' +
      '<p>' + esc(info.desc) + '</p>' +
      '<div class="row" style="margin-top:12px;gap:10px"><span class="small" style="font-weight:900;color:' + info.color + '">' + n + ' / ' + list.length + ' 배움</span>' +
      '<span class="bar" style="flex:1 1 auto;background:rgba(255,255,255,.65)"><i style="width:' + Math.round(n / list.length * 100) + '%;background:' + info.color + '"></i></span></div></div>' +

      '<section class="card" style="margin-top:12px"><div class="between"><h3>한자 카드</h3>' +
      '<span class="tiny muted">눌러서 익히기</span></div>' +
      '<div class="grid-chars">' + cells + '</div></section>' +

      '<div class="card" style="margin-top:12px"><div class="between"><div><h3>' + info.name + ' 확인 퀴즈</h3>' +
      '<p class="tiny muted" style="margin-top:2px">이 급수에서 10문제를 골라 내요</p></div>' +
      '<span class="pill" style="color:' + info.color + ';background:#fff;border-color:' + info.color + '33">10문항</span></div>' +
      '<button class="btn primary wide" style="margin-top:11px" data-act="startLevel" data-lv="' + lv + '">' + icon('play') + ' 급수 퀴즈 시작</button></div>' +
      '</main>' + tabbar('levels');
  }

  /* ---------- 화면: 한자 카드 ---------- */
  var cardNav = { lv: '8', list: [], idx: 0 };
  function viewCard(lv, ch) {
    var c = CHAR_BY[lv + '-' + ch];
    if (!c) return viewLevel(lv);
    var list = charsOf(lv);
    cardNav.lv = lv;
    cardNav.list = list.map(function (x) { return x.c; });
    cardNav.idx = Math.max(0, cardNav.list.indexOf(ch));
    var done = !!st.learned[lv + '-' + ch];
    var info = levelInfo(lv);

    var words = c.w.map(function (w) {
      return '<div class="word-row" aria-label="' + esc(c.c + '이 들어간 낱말 ' + w[0]) + '">' +
        '<span class="wch hanja" aria-hidden="true">' + c.c + '</span>' +
        '<div><div class="w">' + esc(w[0]) + '</div>' +
        '<div class="m">' + esc(w[1]) + '</div></div></div>';
    }).join('');

    return appbar({ back: true }) + '<main class="view" style="--c:' + info.color + ';--soft:' + info.soft + '">' +
      '<div class="card-hero">' +
      '<div class="between" style="position:relative"><span class="pill" style="color:' + info.color + ';background:' + info.soft + '">' + info.name + '</span>' +
      '<button class="btn sm ghost" data-act="speakCard" data-lv="' + lv + '" data-c="' + ch + '" aria-label="읽어 주기">' + icon('sound') + ' 읽기</button></div>' +
      '<div class="big-char pop">' + c.c + '</div>' +
      '<div class="reading"><span class="eum">' + esc(c.e) + '</span><span class="hun">' + esc(c.h) + '</span></div>' +
      '<div class="meta-chips"><span class="meta-chip">부수 <b>' + esc(c.b) + '</b></span>' +
      '<span class="meta-chip">총획 <b>' + c.st + '획</b></span>' +
      '<span class="meta-chip">' + (done ? '<b style="color:var(--jade)">외운 한자</b>' : '아직 익히는 중') + '</span></div>' +
      '</div>' +

      '<section class="card" style="margin-top:12px">' + charArt(c) +
      '<div class="story"><span class="brush">' + icon('brush') + '</span>' +
      '<div><h3 style="margin-bottom:4px">이야기로 익히기</h3><p>' + esc(c.y) + '</p></div></div>' +
      '<div class="divider"></div><h3>낱말로 만나기</h3><div class="words">' + words + '</div>' +
      '<div class="sent"><span class="lab">예문</span>' + esc(c.s) + '</div></section>' +

      '<section class="card pad-wrap" style="margin-top:12px">' +
      '<div class="pad-head"><h3>써 보기</h3><span class="pad-count" id="padCount">붓 든 횟수 <b>0</b> / ' + c.st + '획</span></div>' +
      '<div class="pad-box"><canvas id="pad" aria-label="한자 쓰기 패드"></canvas></div>' +
      '<div class="pad-tools">' +
      '<button class="btn sm ghost" data-act="padUndo">되돌리기</button>' +
      '<button class="btn sm ghost" data-act="padClear">모두 지우기</button>' +
      '<button class="btn sm ghost ' + (st.settings.guide ? 'on' : '') + '" id="guideBtn" data-act="padGuide">안내 글자</button>' +
      '</div>' +
      '<details class="guide" id="strokeGuide"' + (st.settings.guide ? ' open' : '') + '>' +
      '<summary><span class="tri">▶</span> 획순 안내 — 총 ' + c.st + '획</summary>' +
      '<div class="order"><b>' + esc(c.b.split(' ')[0]) + '</b>(' + c.bs + '획, 부수)부터 → 나머지 ' + Math.max(0, c.st - c.bs) + '획 순서로 익혀요.</div>' +
      '<ol><li>왼쪽 → 오른쪽</li><li>위 → 아래</li><li>가로획 먼저, 세로획 나중</li>' +
      '<li>가운데 → 양쪽</li><li>감싸는 부분 먼저, 안쪽 나중</li><li>삐침과 갈고리는 맨 나중</li></ol>' +
      '<p class="tiny" style="margin-top:6px;color:#7A6B4C">한 획을 다 쓰면 손을 떼고, 붓 든 횟수를 총획과 맞춰 보세요.</p>' +
      '</details>' +
      '</section>' +

      '<div class="card-foot">' +
      '<button class="btn ' + (done ? 'ghost' : 'primary') + '" data-act="toggleLearned" data-lv="' + lv + '" data-c="' + ch + '">' +
      icon('check') + (done ? '외움 취소' : '외웠어요') + '</button>' +
      '<button class="btn ghost" data-act="startLevel" data-lv="' + lv + '">' + icon('play') + ' 퀴즈</button></div>' +
      '<div class="card-nav">' +
      '<button class="btn ghost" data-act="cardPrev" ' + (cardNav.idx <= 0 ? 'disabled' : '') + '>← 이전 한자</button>' +
      '<button class="btn ghost" data-act="cardNext" ' + (cardNav.idx >= cardNav.list.length - 1 ? 'disabled' : '') + '>다음 한자 →</button></div>' +
      '</main>';
  }

  /* ---------- 화면: 퀴즈 ---------- */
  var session = null;
  function viewQuiz() {
    if (!session) return viewHome();
    var q = session.items[session.idx];
    var picked = session.picks[session.idx];
    var answered = picked != null;
    var info = levelInfo(q.lv);
    var prog = session.items.map(function (it, i) {
      var p = session.picks[i];
      var cls = p == null ? '' : (p === it.a ? ' on' : ' wrong');
      if (i === session.idx) cls = ' on';
      return '<i class="' + cls.trim() + '"></i>';
    }).join('');
    var opts = q.o.map(function (o, i) {
      var cls = 'opt';
      var mark = '';
      if (answered) {
        if (i === q.a) { cls += ' correct'; mark = icon('check'); }
        else if (i === picked) { cls += ' wrong'; mark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; }
        else cls += ' dim';
      }
      return '<button class="' + cls + '" data-act="answer" data-i="' + i + '" ' + (answered ? 'disabled' : '') + '>' +
        '<span class="num">' + (i + 1) + '</span><span class="txt">' + esc(o) + '</span><span class="mark">' + mark + '</span></button>';
    }).join('');
    var fb = '';
    if (answered) {
      var ok = picked === q.a;
      fb = '<div class="feedback ' + (ok ? 'good' : 'bad') + ' pop"><div class="fb-head">' +
        (ok ? icon('check') + ' 정답이에요!' : '✕ 다시 볼까요?') + '</div>' +
        charArt(CHAR_BY[q.lv + '-' + q.c], 'fb-art') +
        '<div class="fb-body"><span class="ans">정답 ' + (q.a + 1) + '. ' + esc(q.o[q.a]) + '</span><br>' + esc(q.y) + '</div></div>';
    }
    var isLast = session.idx === session.items.length - 1;
    return appbar({ back: true }) + '<main class="view has-back">' +
      '<div class="quiz-top"><div class="quiz-prog">' + prog + '</div>' +
      '<div class="quiz-timer tnum" id="quizTimer">' + fmtTime(Date.now() - session.start) + '</div></div>' +
      '<section class="q-card fade">' +
      '<div class="q-tag"><span class="pill" style="color:' + info.color + ';background:' + info.soft + ';border-color:' + info.color + '33">' + info.name + '</span>' +
      '<span class="pill gray">' + (session.idx + 1) + ' / ' + session.items.length + '</span>' +
      (session.mode === 'daily' ? '<span class="pill gray">오늘의 5문제</span>' : session.mode === 'review' ? '<span class="pill seal">오답 복습</span>' : '') +
      '</div>' +
      '<p class="q-text">' + formatQ(q.q) + '</p>' +
      '<div class="q-opts">' + opts + '</div>' +
      fb +
      '</section>' +
      '<div class="quiz-foot">' + (answered
        ? '<button class="btn primary wide" data-act="nextQ">' + (isLast ? '결과 보기' : '다음 문제') + icon('arrow') + '</button>'
        : '<button class="quit" data-act="quitQuiz">그만두기</button>') + '</div>' +
      '</main>';
  }

  /* ---------- 화면: 결과 ---------- */
  var lastResult = null;
  function viewResult() {
    if (!lastResult) return viewHome();
    var r = lastResult;
    var total = r.items.length, score = r.score;
    var pct = total ? Math.round(score / total * 100) : 0;
    var msg = pct >= 100 ? '모두 맞혔어요! 오늘의 탐험대장이에요.'
      : pct >= 80 ? '아주 좋아요. 한자 뜻이 또렷해졌어요.'
        : pct >= 60 ? '좋아요. 틀린 문제만 다시 보면 더 단단해져요.'
          : '첫걸음이면 충분해요. 해설을 읽고 한 번 더 볼까요?';
    var title = r.mode === 'daily' ? '오늘의 탐험 완료' : r.mode === 'review' ? '오답 복습 완료' : '급수 퀴즈 완료';
    var wrongs = r.items.map(function (q, i) {
      if (r.picks[i] === q.a) return '';
      var ch = CHAR_BY[q.lv + '-' + q.c];
      return '<div class="wl-item"><span class="c">' + q.c + '</span><span class="t"><b>' + esc(ch ? ch.h + ' ' + ch.e : '') + '</b> — ' + formatQ(q.q) + '</span></div>';
    }).join('');

    return appbar() + '<main class="view has-tab">' +
      '<div class="result pop"><div class="result-mascot">' + mascot(score / Math.max(1, total) >= 0.8 ? 'cheer' : 'wink') + '</div>' +
      '<h1>' + title + '</h1>' +
      '<div class="score-line tnum">' + score + '<small> / ' + total + '</small></div>' +
      '<p class="msg">' + msg + '</p>' +
      '<div class="result-stats">' +
      '<div class="stat"><b class="tnum">' + pct + '%</b><span>정답률</span></div>' +
      '<div class="stat"><b class="tnum">' + fmtTime(r.elapsed) + '</b><span>걸린 시간</span></div>' +
      '<div class="stat"><b class="tnum">' + streak() + '</b><span>연속 탐험일</span></div>' +
      '</div></div>' +

      (r.mode === 'daily' ? '<section class="card" style="margin-top:14px"><div class="stamp-card">' +
        '<div><h3>7일 도장판</h3><p class="tiny muted" style="margin-top:2px">오늘 도장을 찍었어요</p></div>' + stampsHTML() + '</div></section>' +
        '<div class="next-line">' + icon('sun') + '<p><b>내일의 탐험</b><br>' + esc(previewLine()) + '</p></div>' : '') +

      (wrongs ? '<section class="card" style="margin-top:12px"><h3>틀린 문제 다시 보기</h3>' +
        '<div class="wrong-list">' + wrongs + '</div></section>' : '') +

      '<div class="result-actions">' +
      (r.mode === 'daily'
        ? '<button class="btn primary wide" data-act="startDaily">한 번 더 탐험하기</button>' +
          '<button class="btn ghost wide" data-act="go" data-view="levels">급수별로 이어가기</button>'
        : r.mode === 'level'
          ? '<button class="btn primary wide" data-act="startLevel" data-lv="' + r.lv + '">이 급수 다시 풀기</button>' +
            '<button class="btn ghost wide" data-act="openLevel" data-lv="' + r.lv + '">한자 카드 보러 가기</button>'
          : '<button class="btn primary wide" data-act="go" data-view="wrong">오답 목록 보기</button>' +
            '<button class="btn ghost wide" data-act="go" data-view="home">홈으로</button>') +
      '</div></main>' + tabbar('home');
  }

  /* ---------- 화면: 도감 ---------- */
  var colFilter = 'all';
  function viewCollection() {
    var learned = learnedCount();
    var filters = '<button class="filter' + (colFilter === 'all' ? ' on' : '') + '" data-act="filterCol" data-f="all">전체 150</button>' +
      LEVELS.map(function (lv) {
        return '<button class="filter' + (colFilter === lv.id ? ' on' : '') + '" data-act="filterCol" data-f="' + lv.id + '">' +
          lv.name + ' ' + levelLearned(lv.id) + '/' + charsOf(lv.id).length + '</button>';
      }).join('');
    var list = colFilter === 'all' ? CHARS : charsOf(colFilter);
    var cells = list.map(function (c) {
      var done = !!st.learned[c.lv + '-' + c.c];
      return '<button class="col-cell' + (done ? ' learned' : '') + '" data-act="openCard" data-lv="' + c.lv + '" data-c="' + c.c + '" ' +
        'aria-label="' + esc((done ? c.c + ' ' + c.e + ' ' + c.h : '아직 모르는 한자')) + '">' +
        '<span class="c">' + (done ? c.c : '?') + '</span><span class="e">' + (done ? esc(c.e) : '') + '</span></button>';
    }).join('');
    return appbar() + '<main class="view has-tab">' +
      '<div class="page-head"><div><div class="page-title">내 한자 도감</div>' +
      '<div class="page-sub">만난 한자를 모아 두는 곳이에요</div></div>' +
      '<div class="progress-badge"><b class="tnum">' + learned + '/150</b>모은 한자</div></div>' +
      '<div class="filters">' + filters + '</div>' +
      '<div class="collection-grid">' + cells + '</div>' +
      '<div class="legend"><span><i style="background:#EEF6F1;border:1px solid #C9E0D3"></i>만난 한자</span>' +
      '<span><i style="background:#FFFDF8;border:1px solid #E9DFC9"></i>아직 ?</span></div>' +
      '<p class="tiny muted" style="margin-top:12px">카드를 열어 <b>외웠어요</b>를 누르거나 그 한자의 문제를 맞히면 도감에 채워져요.</p>' +
      '</main>' + tabbar('collection');
  }

  /* ---------- 화면: 오답 복습 ---------- */
  function viewWrong() {
    var ids = Object.keys(st.wrong).filter(function (id) { return st.wrong[id] > 0 && Q_BY_ID[id]; });
    ids.sort(function (a, b) { return st.wrong[b] - st.wrong[a]; });
    var rows = ids.slice(0, 12).map(function (id) {
      var q = Q_BY_ID[id];
      var ch = CHAR_BY[q.lv + '-' + q.c];
      return '<div class="review-item"><span class="c">' + q.c + '</span>' +
        '<span class="t"><b>' + esc(ch ? ch.h + ' ' + ch.e : '') + '</b><br>' + formatQ(q.q) + '</span>' +
        '<span class="n">' + st.wrong[id] + '번</span></div>';
    }).join('');
    return appbar() + '<main class="view has-tab">' +
      '<div class="review-hero"><h2>오답 복습</h2>' +
      '<p>틀린 문제를 다시 풀면 도감이 더 단단해져요. 맞히면 목록에서 사라져요.</p>' +
      '<div class="row" style="margin-top:12px;gap:10px"><span class="pill seal">' + ids.length + '문제 남음</span>' +
      '<button class="btn seal sm" style="flex:1 1 auto" data-act="startReview" ' + (ids.length ? '' : 'disabled') + '>' +
      icon('review') + ' 복습 시작</button></div></div>' +
      (ids.length
        ? '<section class="card" style="margin-top:12px"><h3>자주 틀린 문제</h3><div style="margin-top:4px">' + rows + '</div></section>'
        : '<div class="card empty-state" style="margin-top:12px"><div class="big">🌱</div><p>아직 틀린 문제가 없어요.<br>오늘의 5문제부터 만나 볼까요?</p>' +
          '<button class="btn primary" style="margin-top:12px" data-act="startDaily">오늘의 5문제</button></div>') +
      '<section class="card" style="margin-top:12px"><h3>이렇게 복습해요</h3>' +
      '<p class="small muted" style="margin-top:6px;line-height:1.7">① 정답과 해설을 소리 내어 읽어요.<br>② 그 한자 카드를 열어 낱말을 다시 확인해요.<br>③ 손으로 한 번 써 보면 더 오래 남아요.</p></div>' +
      '</main>' + tabbar('wrong');
  }

  /* ---------- 렌더 ---------- */
  var route = { view: 'home', lv: null, c: null };
  var navStack = [];

  function render(html) {
    var app = $('#app');
    app.innerHTML = html;
    var main = $('#main') || $('.view');
    if (main) main.setAttribute('tabindex', '-1');
    window.scrollTo(0, 0);
    if (route.view === 'card' && route.c) initPad(route.c, route.lv);
    if (route.view === 'quiz') startTimer();
    else stopTimer();
  }

  function go(view, opts) {
    opts = opts || {};
    navStack.push({ view: route.view, lv: route.lv, c: route.c });
    route = { view: view, lv: opts.lv || null, c: opts.c || null };
    draw();
  }
  function back() {
    var prev = navStack.pop();
    if (!prev) { route = { view: 'home', lv: null, c: null }; draw(); return; }
    route = prev; draw();
  }
  function draw() {
    var html = '';
    switch (route.view) {
      case 'levels': html = viewLevels(); break;
      case 'level': html = viewLevel(route.lv); break;
      case 'card': html = viewCard(route.lv, route.c); break;
      case 'quiz': html = viewQuiz(); break;
      case 'result': html = viewResult(); break;
      case 'collection': html = viewCollection(); break;
      case 'wrong': html = viewWrong(); break;
      default: html = viewHome();
    }
    render(html);
  }

  /* ---------- 타이머 ---------- */
  var timerId = null;
  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      var el = $('#quizTimer');
      if (!el || !session) return;
      var ms = Date.now() - session.start;
      el.textContent = fmtTime(ms);
      el.classList.toggle('warn', ms > 180000);
    }, 500);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  /* ---------- 퀴즈 진행 ---------- */
  /* 보기 순서를 매번 섞어 정답이 늘 1번 자리에 오는 것을 막는다. 내용과 정답은 그대로. */
  function prepItem(q) {
    var order = q.o.map(function (_, i) { return i; });
    order = shuffle(order, Math.random);
    var o = order.map(function (i) { return q.o[i]; });
    return { id: q.id, lv: q.lv, c: q.c, q: q.q, o: o, a: o.indexOf(q.o[q.a]), y: q.y };
  }
  function beginQuiz(mode, items, lv) {
    if (!items || !items.length) { toast('문제를 불러오지 못했어요'); return; }
    items = items.map(prepItem);
    session = { mode: mode, items: items, idx: 0, picks: new Array(items.length).fill(null), start: Date.now(), lv: lv || null };
    route = { view: 'quiz', lv: lv || null, c: null };
    draw();
  }
  function answer(i) {
    if (!session) return;
    if (session.picks[session.idx] != null) return;
    var q = session.items[session.idx];
    var ok = i === q.a;
    session.picks[session.idx] = i;

    var day = today();
    st.stats.answered = (st.stats.answered || 0) + 1;
    day.answered = (day.answered || 0) + 1;
    st.seen[q.id] = (st.seen[q.id] || 0) + 1;
    if (ok) {
      st.stats.correct = (st.stats.correct || 0) + 1;
      day.correct = (day.correct || 0) + 1;
      st.learned[q.lv + '-' + q.c] = 1;
      day.learned = (day.learned || 0) + 1;
      if (st.wrong[q.id]) { st.wrong[q.id] = 0; delete st.wrong[q.id]; }
      buzz(14);
    } else {
      st.wrong[q.id] = (st.wrong[q.id] || 0) + 1;
      buzz([14, 40, 14]);
    }
    save();
    draw();
    var fbEl = $('.feedback');
    if (fbEl && fbEl.scrollIntoView) {
      try { fbEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* noop */ }
    }
  }
  function nextQ() {
    if (!session) return;
    if (session.idx < session.items.length - 1) { session.idx++; draw(); return; }
    finish();
  }
  function finish() {
    if (!session) return;
    var score = 0;
    session.items.forEach(function (q, i) { if (session.picks[i] === q.a) score++; });
    var elapsed = Date.now() - session.start;
    st.stats.sessions = (st.stats.sessions || 0) + 1;
    var day = today();
    if (session.mode === 'daily') {
      day.daily = true;
      /* 다시 풀어도 오늘 기록은 가장 좋은 점수로 남긴다 */
      if (day.dailyScore == null || score > day.dailyScore) day.dailyScore = score;
      day.dailyTotal = session.items.length;
      day.dailyDate = dkey();
    }
    save();
    lastResult = { mode: session.mode, items: session.items, picks: session.picks.slice(), score: score, elapsed: elapsed, lv: session.lv };
    session = null;
    stopTimer();
    navStack = [];
    route = { view: 'result', lv: lastResult.lv, c: null };
    draw();
    if (score / Math.max(1, lastResult.items.length) >= 0.8) confetti();
    if (lastResult.mode === 'daily') checkReviewHook(lastResult);
  }
  function quitQuiz() {
    if (!session) return;
    session = null; stopTimer();
    toast('여기까지 할게요. 언제든 이어서 해요');
    route = { view: 'home', lv: null, c: null };
    draw();
  }

  /* ---------- 리뷰 유도 훅 (토스 requestReview 자리) ---------- */
  function checkReviewHook(res) {
    var eligible = dailyDoneDays() >= 2 || res.score >= 4;
    if (!eligible) return;
    triggerReviewIfEligible();
  }
  function triggerReviewIfEligible() {
    /* 토스 미니앱에 올릴 때 여기에 SDK 호출을 연결한다.
       웹/파일 환경에서는 아무 일도 하지 않고 콘솔에만 남긴다. */
    try {
      var sdk = window.TossMiniApp || window.toss || window.TossSDK || null;
      if (sdk && typeof sdk.requestReview === 'function') {
        sdk.requestReview({});
        return true;
      }
    } catch (e) { /* noop */ }
    if (window.HJ_REVIEW_HANDLER && typeof window.HJ_REVIEW_HANDLER === 'function') {
      try { window.HJ_REVIEW_HANDLER(); return true; } catch (e) { /* noop */ }
    }
    try { console.log('[한자탐험대] requestReview 자리 — 웹 환경이라 넘어갑니다.'); } catch (e) { /* noop */ }
    return false;
  }
  window.triggerReviewIfEligible = triggerReviewIfEligible;

  /* ---------- 축하 이펙트 ---------- */
  function confetti() {
    var box = $('#confetti');
    if (!box) return;
    var colors = ['#B23A2A', '#D9A03C', '#2F6B57', '#3E5B8C', '#E0896F', '#8AB08F'];
    var n = 44;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'cf';
      s.style.left = (Math.random() * 100) + '%';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 160).toFixed(0) + 'px');
      s.style.setProperty('--rot', ((Math.random() - 0.5) * 1080).toFixed(0) + 'deg');
      s.style.animationDuration = (1.9 + Math.random() * 1.3).toFixed(2) + 's';
      s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
      if (i % 3 === 0) { s.style.width = '6px'; s.style.height = '6px'; s.style.borderRadius = '50%'; }
      box.appendChild(s);
    }
    setTimeout(function () { box.innerHTML = ''; }, 3600);
  }

  /* ---------- 쓰기 패드 ---------- */
  var pad = { canvas: null, ctx: null, strokes: [], cur: null, dpr: 1, w: 0, h: 0, ch: '', lv: '', guide: true };

  function initPad(ch, lv) {
    var cv = $('#pad');
    if (!cv) return;
    var box = cv.parentNode;
    var w = box.clientWidth || 300;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    pad = { canvas: cv, ctx: cv.getContext('2d'), strokes: [], cur: null, dpr: dpr, w: w, h: w, ch: ch, lv: lv, guide: !!st.settings.guide };
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(w * dpr);
    cv.style.height = w + 'px';
    redrawPad();
    bindPad();
    updatePadCount();
  }
  function redrawPad() {
    var ctx = pad.ctx; if (!ctx) return;
    var w = pad.w, h = pad.h;
    ctx.setTransform(pad.dpr, 0, 0, pad.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // 모눈
    ctx.save();
    ctx.strokeStyle = 'rgba(180,160,124,.34)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 8); ctx.lineTo(w / 2, h - 8);
    ctx.moveTo(8, h / 2); ctx.lineTo(w - 8, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(180,160,124,.28)';
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
    ctx.restore();
    // 따라쓰기 안내 글자
    if (pad.guide && pad.ch) {
      ctx.save();
      ctx.globalAlpha = 0.11;
      ctx.fillStyle = '#23302A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var size = Math.round(w * 0.62);
      ctx.font = '700 ' + size + 'px "Nanum Myeongjo","Noto Serif KR","Noto Serif CJK KR",serif';
      ctx.fillText(pad.ch, w / 2, h / 2 + size * 0.03);
      ctx.restore();
    }
    // 그린 획
    ctx.save();
    ctx.strokeStyle = '#22302A';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pad.strokes.forEach(function (s) { drawStroke(ctx, s); });
    if (pad.cur) drawStroke(ctx, pad.cur.points);
    ctx.restore();
  }
  function drawStroke(ctx, pts) {
    if (!pts || pts.length < 2) {
      if (pts && pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#22302A';
        ctx.fill();
      }
      return;
    }
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i];
      var mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
      ctx.beginPath();
      ctx.lineWidth = clamp(7 - (p1.s || 0) * 0.9, 2.2, 6.4);
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p0.x, p0.y, mid.x, mid.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }
  function updatePadCount() {
    var el = $('#padCount');
    if (!el) return;
    var n = pad.strokes.length;
    var total = (CHAR_BY[pad.lv + '-' + pad.ch] || {}).st || 0;
    el.innerHTML = '붓 든 횟수 <b>' + n + '</b> / ' + total + '획';
    el.classList.toggle('ok', total > 0 && n === total);
  }
  function bindPad() {
    var cv = pad.canvas; if (!cv) return;
    var drawing = false;
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function down(e) {
      e.preventDefault();
      drawing = true;
      var p = pos(e);
      pad.cur = { points: [{ x: p.x, y: p.y, s: 0 }] };
      if (cv.setPointerCapture && e.pointerId != null) { try { cv.setPointerCapture(e.pointerId); } catch (err) { /* noop */ } }
    }
    function move(e) {
      if (!drawing || !pad.cur) return;
      e.preventDefault();
      var p = pos(e);
      var pts = pad.cur.points, last = pts[pts.length - 1];
      var d = Math.hypot(p.x - last.x, p.y - last.y);
      var speed = clamp(d / 6, 0, 4);
      pts.push({ x: p.x, y: p.y, s: speed });
      redrawPad();
    }
    function up(e) {
      if (!drawing) return;
      drawing = false;
      if (pad.cur && pad.cur.points.length) {
        pad.strokes.push(pad.cur.points);
        if (pad.strokes.length > 40) pad.strokes.shift();
        if (navigator.vibrate) { try { navigator.vibrate(6); } catch (er) { /* noop */ } }
      }
      pad.cur = null;
      redrawPad();
      updatePadCount();
    }
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function (e) { if (drawing) up(e); });
  }

  /* ---------- 이벤트 ---------- */
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    var lv = t.getAttribute('data-lv');
    var ch = t.getAttribute('data-c');

    switch (act) {
      case 'go': {
        var v = t.getAttribute('data-view');
        if (v === 'home') { navStack = []; route = { view: 'home' }; draw(); }
        else go(v);
        break;
      }
      case 'back': back(); break;
      case 'openLevel': go('level', { lv: lv }); break;
      case 'openCard': go('card', { lv: lv, c: ch }); break;
      case 'startDaily': beginQuiz('daily', dailyItems(), null); break;
      case 'reviewToday': {
        var items = dailyItems();
        beginQuiz('daily', items, null);
        break;
      }
      case 'startLevel': beginQuiz('level', levelItems(lv), lv); break;
      case 'startReview': beginQuiz('review', reviewItems(), null); break;
      case 'answer': answer(parseInt(t.getAttribute('data-i'), 10)); break;
      case 'nextQ': nextQ(); break;
      case 'quitQuiz': quitQuiz(); break;
      case 'toggleSound':
        st.settings.sound = !st.settings.sound; save(); draw();
        toast(st.settings.sound ? '소리를 켰어요' : '소리를 껐어요');
        break;
      case 'toggleLearned': {
        var k = lv + '-' + ch;
        if (st.learned[k]) { delete st.learned[k]; toast('도감에서 빼 두었어요'); }
        else {
          st.learned[k] = 1;
          var d = today(); d.learned = (d.learned || 0) + 1;
          toast('도감에 담았어요');
          confettiSmall();
        }
        save(); draw();
        break;
      }
      case 'cardPrev': {
        if (cardNav.idx > 0) {
          route = { view: 'card', lv: cardNav.lv, c: cardNav.list[cardNav.idx - 1] };
          draw();
        }
        break;
      }
      case 'cardNext': {
        if (cardNav.idx < cardNav.list.length - 1) {
          route = { view: 'card', lv: cardNav.lv, c: cardNav.list[cardNav.idx + 1] };
          draw();
        }
        break;
      }
      case 'speakCard': {
        var c2 = CHAR_BY[lv + '-' + ch];
        if (c2) speak(c2.e + ', ' + c2.h + ' ' + c2.e + '. ' + c2.s);
        break;
      }
      case 'filterCol': colFilter = t.getAttribute('data-f'); draw(); break;
      case 'padUndo': if (pad.strokes.length) { pad.strokes.pop(); redrawPad(); updatePadCount(); } break;
      case 'padClear': pad.strokes = []; redrawPad(); updatePadCount(); break;
      case 'padGuide':
        st.settings.guide = !st.settings.guide; pad.guide = st.settings.guide; save();
        var gb = $('#guideBtn'); if (gb) gb.classList.toggle('on', st.settings.guide);
        var gd = $('#strokeGuide'); if (gd) gd.open = st.settings.guide;
        redrawPad();
        toast(st.settings.guide ? '따라쓰기 안내를 켰어요' : '안내 글자를 숨겼어요');
        break;
    }
  }
  function confettiSmall() {
    var box = $('#confetti');
    if (!box) return;
    for (var i = 0; i < 12; i++) {
      var s = document.createElement('span');
      s.className = 'cf';
      s.style.left = (30 + Math.random() * 40) + '%';
      s.style.background = ['#D9A03C', '#B23A2A', '#2F6B57'][i % 3];
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
      s.style.setProperty('--rot', '360deg');
      s.style.animationDuration = (1.1 + Math.random() * 0.5).toFixed(2) + 's';
      box.appendChild(s);
    }
    setTimeout(function () { if (box) box.innerHTML = ''; }, 2000);
  }

  /* ---------- 시작 ---------- */
  function boot() {
    loadState();
    if (!CHARS.length) {
      $('#app').innerHTML = '<main class="view"><div class="card" style="margin-top:40px">' +
        '<h1>한자 자료를 불러오지 못했어요</h1><p class="small muted" style="margin-top:8px">' +
        'index.html과 data 폴더가 같은 자리에 있는지 확인해 주세요.</p></div></main>';
      return;
    }
    // voice 목록 미리 요청 (일부 브라우저 대비)
    try { if ('speechSynthesis' in window) window.speechSynthesis.getVoices(); } catch (e) { /* noop */ }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navStack.length) back();
      if (route.view === 'quiz' && session) {
        var p = session.picks[session.idx];
        if (p != null && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nextQ(); }
        else if (p == null && /^[1-4]$/.test(e.key)) answer(parseInt(e.key, 10) - 1);
      }
    });
    draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
