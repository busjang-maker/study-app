/* ============================================================
   한자탐험대 — 앱 로직
   외부 라이브러리·폰트·오디오 0개. 그림은 assets/chars 동봉. 기록은 기기 localStorage.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.HJ || { chars: [], quiz: [], levels: [] };
  var KEY = 'hanja_explorer_v1';
  var APP_VERSION = '1.3.0';
  /* 한 줄 소감·부모님 응원은 학습 기록과 섞이지 않게 따로 저장한다. */
  var NOTE_KEY = 'hanja_note_';
  var NOTE_MAX = 60;
  var REVIEW_DONE_KEY = 'hanja_review_done';
  var REVIEW_DATA_KEY = 'hanja_review_data';
  var REVIEW_SNOOZE_KEY = 'hanja_review_snooze';
  var REVIEW_MAX = 120;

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
  /* localStorage가 막힌 환경(파일 직접 열기·사생활 보호 모드)에서도 앱이 멈추지 않게 */
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { /* noop */ } }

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
  var TOTAL = CHARS.length || 220;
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
  /* 220자 그림은 assets/chars/u{코드}.webp 에 있고,
     미니앱 번들에서는 window.CHAR_IMG_DATA(앞 130자 base64)를 먼저 본다. */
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
      stats: { answered: 0, correct: 0, sessions: 0, levelDone: {} },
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
      st.stats = Object.assign(st.stats, p.stats || {});
      st.stats.levelDone = st.stats.levelDone || {};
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
  /* 음성이 없거나 소리가 꺼진 기기에서도 읽기 버튼이 반응한 것이 보이게 글자를 잠깐 밝힌다. */
  function speakVisual() {
    var r = document.querySelector('.reading');
    if (!r) return;
    r.classList.remove('speaking');
    void r.offsetWidth;
    r.classList.add('speaking');
    setTimeout(function () { r.classList.remove('speaking'); }, 1900);
  }
  function speak(text) {
    if (!st.settings.sound) { toast('소리가 꺼져 있어요 · 읽기는 글자로만 보여 줘요'); speakVisual(); return; }
    if (!window.speechSynthesis || typeof window.speechSynthesis.speak !== 'function') { toast('이 기기에서는 소리를 낼 수 없어요'); speakVisual(); return; }
    speakVisual();
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 0.92; u.pitch = 1.02;
      u.onerror = function () { toast('소리를 내지 못했어요'); };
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

  /* ---------- 효과음 (Web Audio) ---------- */
  /* 오디오 파일 없이 그 자리에서 소리를 만든다. 소리를 끄면 AudioContext도 만들지 않는다.
     첫 탭(사용자 동작) 안에서만 만들기 때문에 브라우저의 자동 재생 제한에 걸리지 않는다. */
  var AC = null;
  function ac() {
    if (!st.settings.sound) return null;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      if (!AC) AC = new C();
      if (AC.state === 'suspended' && AC.resume) { try { AC.resume(); } catch (e) { /* noop */ } }
      return AC;
    } catch (e) { return null; }
  }
  function tone(ctx, f, t, dur, type, vol, endF) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (endF) o.frequency.exponentialRampToValueAtTime(Math.max(40, endF), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.045, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.04);
  }
  function noiseBurst(ctx, t, dur, fc, vol) {
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fc || 1200;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.03, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }
  function sfx(name) {
    var ctx = ac(); if (!ctx) return;
    var t = ctx.currentTime + 0.012;
    try {
      switch (name) {
        case 'tap': tone(ctx, 660, t, 0.06, 'triangle', 0.032, 470); break;
        case 'start': tone(ctx, 420, t, 0.1, 'sine', 0.038, 620); tone(ctx, 690, t + 0.09, 0.16, 'sine', 0.032, 900); break;
        case 'card': noiseBurst(ctx, t, 0.19, 1450, 0.028); tone(ctx, 520, t + 0.02, 0.1, 'sine', 0.022, 720); break;
        case 'read': tone(ctx, 784, t, 0.08, 'sine', 0.045); tone(ctx, 1047, t + 0.07, 0.1, 'sine', 0.04); break;
        case 'brush': tone(ctx, 300, t, 0.1, 'sine', 0.02, 215); break;
        case 'erase': noiseBurst(ctx, t, 0.22, 820, 0.026); break;
        case 'correct': tone(ctx, 660, t, 0.11, 'sine', 0.05); tone(ctx, 880, t + 0.1, 0.15, 'sine', 0.044); tone(ctx, 1320, t + 0.2, 0.2, 'sine', 0.026); break;
        case 'wrong': tone(ctx, 330, t, 0.15, 'triangle', 0.038, 255); tone(ctx, 250, t + 0.14, 0.19, 'triangle', 0.032, 205); break;
        case 'stamp': tone(ctx, 150, t, 0.13, 'sine', 0.058, 88); tone(ctx, 540, t + 0.09, 0.09, 'sine', 0.028); break;
        case 'complete': [523, 659, 784, 1046].forEach(function (f, i) { tone(ctx, f, t + i * 0.11, 0.24, 'sine', 0.04); }); break;
        case 'star': tone(ctx, 1046, t, 0.1, 'sine', 0.03); tone(ctx, 1318, t + 0.07, 0.14, 'sine', 0.026); break;
      }
    } catch (e) { /* 소리가 나지 않아도 앱은 그대로 */ }
  }
  /* 누른 버튼에 짧은 빛 번짐을 남겨 소리와 함께 눈으로도 반응을 준다. */
  function pulse(el) {
    if (!el || !el.classList) return;
    el.classList.remove('tap-pulse');
    void el.offsetWidth;
    el.classList.add('tap-pulse');
    setTimeout(function () { if (el.classList) el.classList.remove('tap-pulse'); }, 360);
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

  /* ---------- 아이 한 줄 소감 (hanja_note_{급수|한자}) ---------- */
  var NOTE_CHIPS = ['낱말에서 뜻이 보여요', '어원이 재미있어요', '이제 이 한자를 알아요', '쓰면서 외웠어요'];
  var notes = {};
  function noteLoad() {
    notes = {};
    try {
      var ls = window.localStorage;
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (!k || k.indexOf(NOTE_KEY) !== 0) continue;
        var raw = ls.getItem(k), rec = null;
        try { rec = JSON.parse(raw); } catch (e) { rec = raw ? { text: String(raw), at: '' } : null; }
        if (rec && rec.text) notes[k.slice(NOTE_KEY.length)] = rec;
      }
    } catch (e) { /* 저장소를 못 쓰면 소감도 이번 실행만 */ }
  }
  function noteOf(key) { return notes[key] || null; }
  function noteSave(key, text) {
    text = String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX);
    if (!text) return null;
    var rec = { text: text, at: dkey() };
    if (!lsSet(NOTE_KEY + key, JSON.stringify(rec))) { toast('이 브라우저에서는 소감 저장이 막혀 있어요'); return null; }
    notes[key] = rec;
    return rec;
  }
  function noteKeys() {
    var out = [];
    for (var k in notes) if (notes[k] && notes[k].text) out.push(k);
    out.sort(function (a, b) { return String(notes[b].at || '').localeCompare(String(notes[a].at || '')); });
    return out;
  }
  function noteLabel(key) {
    if (key.indexOf('lv-') === 0) return levelInfo(key.slice(3)).name + ' 탐험';
    if (key.indexOf('daily-') === 0) return '오늘의 5문제';
    if (key.indexOf('review-') === 0) return '오답 복습';
    var i = key.indexOf('-');
    var lv = key.slice(0, i), ch = key.slice(i + 1);
    var c = CHAR_BY[lv + '-' + ch];
    return c ? lv + '급 ' + c.c + '(' + c.e + ')' : lv + '급 한자';
  }
  function noteChipsHTML() {
    return '<div class="note-chips">' + NOTE_CHIPS.map(function (t) {
      return '<button class="note-chip" data-act="noteChip" data-text="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('') + '</div>';
  }
  function resultNoteKey() {
    if (!lastResult) return 'daily-' + dkey();
    if (lastResult.mode === 'level') return 'lv-' + lastResult.lv;
    if (lastResult.mode === 'review') return 'review-' + dkey();
    return 'daily-' + dkey();
  }
  function noteCard() {
    var key = resultNoteKey();
    var saved = noteOf(key);
    var title = lastResult && lastResult.mode === 'level'
      ? levelInfo(lastResult.lv).name + ' 탐험, 어땠어요?' : '오늘의 탐험, 어땠어요?';
    return '<section class="card note-card" id="noteCard" style="margin-top:12px">' +
      '<h3>' + icon('note') + title + '</h3>' +
      '<p class="tiny muted note-sub">선택이에요. 한 줄만 적어 두면 내 기록에 남아요.</p>' +
      noteChipsHTML() +
      '<div class="note-field"><input id="noteInput" class="note-input" type="text" maxlength="' + NOTE_MAX + '" ' +
      'autocomplete="off" value="' + esc(saved ? saved.text : '') + '" placeholder="예) 뜻이 낱말 속에 숨어 있어요" aria-label="한 줄 소감">' +
      '<span class="note-count">' + (saved ? saved.text.length : 0) + '/' + NOTE_MAX + '</span></div>' +
      '<button class="btn primary wide sm" data-act="saveNote" data-key="' + esc(key) + '">' + icon('check') +
      (saved ? '소감 고치기' : '소감 남기기') + '</button>' +
      (saved ? '<p class="note-saved">' + icon('check') + ' 남긴 소감 · ' + esc(saved.at) + ' ‘' + esc(saved.text) + '’</p>' : '') +
      '</section>';
  }
  function charNoteCard(lv, ch) {
    var key = lv + '-' + ch;
    var saved = noteOf(key);
    return '<section class="card note-card" style="margin-top:12px">' +
      '<h3>' + icon('note') + '이 한자를 만나고 느낀 점</h3>' +
      '<p class="tiny muted note-sub">한 줄이면 충분해요.</p>' +
      noteChipsHTML() +
      '<div class="note-field"><input id="charNoteInput" class="note-input" type="text" maxlength="' + NOTE_MAX + '" ' +
      'autocomplete="off" value="' + esc(saved ? saved.text : '') + '" placeholder="예) 나무에 열매가 열린 모양이에요" aria-label="이 한자를 만나고 느낀 점">' +
      '<span class="note-count">' + (saved ? saved.text.length : 0) + '/' + NOTE_MAX + '</span></div>' +
      '<button class="btn ghost wide sm" data-act="saveCharNote" data-lv="' + lv + '" data-c="' + ch + '">' + icon('check') +
      (saved ? '소감 고치기' : '소감 남기기') + '</button>' +
      (saved ? '<p class="note-saved">' + icon('check') + ' 남긴 소감 · ' + esc(saved.at) + '</p>' : '') +
      '</section>';
  }
  function notesSection() {
    var keys = noteKeys();
    if (!keys.length) return '';
    var rows = keys.slice(0, 12).map(function (k) {
      var n = notes[k];
      return '<div class="noterow"><div class="noterow-head"><b>' + esc(noteLabel(k)) + '</b>' +
        '<span class="noterow-date">' + esc(n.at || '') + '</span></div>' +
        '<p class="noterow-text">‘' + esc(n.text) + '’</p></div>';
    }).join('');
    return '<section class="card" style="margin-top:12px">' +
      '<div class="between"><h3>내가 남긴 한 줄 소감</h3><span class="pill gray">' + keys.length + '개</span></div>' +
      '<div class="noterows">' + rows + '</div></section>';
  }
  /* 저장 뒤 화면을 다시 그리면 쓰기 패드에 쓴 획이 지워진다. 소감 칸만 그 자리에서 갱신한다. */
  function noteApplySaved(card, key) {
    var rec = noteOf(key);
    if (!card || !rec) return;
    var btn = card.querySelector('button[data-act="saveNote"], button[data-act="saveCharNote"]');
    if (btn) btn.innerHTML = icon('check') + '소감 고치기';
    var line = card.querySelector('.note-saved');
    if (!line) {
      line = document.createElement('p');
      line.className = 'note-saved';
      card.appendChild(line);
    }
    line.innerHTML = icon('check') + ' 남긴 소감 · ' + esc(rec.at) + ' ‘' + esc(rec.text) + '’';
  }
  function saveNoteFrom(t) {
    var inp = $('#noteInput');
    if (!inp) return;
    if (!inp.value.trim()) { toast('한 줄을 먼저 적어 주세요'); inp.focus(); return; }
    var key = t.getAttribute('data-key') || resultNoteKey();
    if (noteSave(key, inp.value)) {
      toast('한 줄 소감을 남겼어요');
      noteApplySaved(t.closest ? t.closest('.note-card') : null, key);
    }
  }
  function saveCharNoteFrom(t) {
    var lv = t.getAttribute('data-lv'), ch = t.getAttribute('data-c');
    var inp = $('#charNoteInput');
    if (!lv || !ch || !inp) return;
    if (!inp.value.trim()) { toast('한 줄을 먼저 적어 주세요'); inp.focus(); return; }
    var key = lv + '-' + ch;
    if (noteSave(key, inp.value)) {
      toast('소감을 남겼어요');
      noteApplySaved(t.closest ? t.closest('.note-card') : null, key);
    }
  }

  /* ---------- 부모님 응원·별점 리뷰 팝업 ---------- */
  var reviewPick = 0;
  var reviewShown = false;
  function reviewDone() { return !!lsGet(REVIEW_DONE_KEY); }
  function reviewSnoozed() {
    var u = parseInt(lsGet(REVIEW_SNOOZE_KEY) || '0', 10);
    return !!u && Date.now() < u;
  }
  function readReview() {
    var raw = lsGet(REVIEW_DATA_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function completedLevels() { return Object.keys(st.stats.levelDone || {}).length; }
  /* 첫 급수 퀴즈를 마쳤거나 오늘 탐험을 마쳤을 때 한 번 띄운다. */
  function reviewEligible() {
    if (reviewDone() || reviewSnoozed()) return false;
    return completedLevels() >= 1 || dailyDoneDays() >= 1;
  }
  function starsView(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<span class="star-static' + (i <= n ? ' on' : '') + '">' + icon('star') + '</span>';
    return '<div class="review-stars-view" aria-label="별점 ' + n + '점">' + out + '</div>';
  }
  function modalOpen() { return !!document.querySelector('#modal .modal-wrap'); }
  function modalSet(cardHtml) {
    var m = $('#modal');
    if (!m) return false;
    m.innerHTML = '<div class="modal-wrap"><div class="modal-card">' + cardHtml + '</div></div>';
    return true;
  }
  function modalClose() {
    var m = $('#modal');
    if (m) m.innerHTML = '';
  }
  function reviewModal(auto) {
    var prev = readReview();
    reviewPick = prev && prev.rating ? clamp(prev.rating, 1, 5) : 0;
    var card = '<div class="review-card" role="dialog" aria-modal="true" aria-label="부모님 응원 남기기">' +
      '<div class="review-head"><span class="review-badge">' + icon('star') + '</span>' +
      '<div class="review-head-t"><b>부모님, 응원 한마디 남겨 주세요</b><span>' +
      (auto ? '아이가 오늘 한자 탐험을 마쳤어요' : '아이의 탐험은 언제나 응원할 수 있어요') + '</span></div>' +
      '<button class="review-x" data-act="closeReview" aria-label="닫기">' + icon('x') + '</button></div>' +
      '<div class="review-body">' +
      '<p class="review-q">한자탐험대는 어떠셨나요?</p>' +
      '<div class="review-stars" role="radiogroup" aria-label="별점">' +
      [1, 2, 3, 4, 5].map(function (i) {
        return '<button class="rate-star' + (i <= reviewPick ? ' on' : '') + '" data-act="rateStar" data-v="' + i +
          '" role="radio" aria-checked="' + (i === reviewPick) + '" aria-label="' + i + '점">' + icon('star') + '</button>';
      }).join('') + '</div>' +
      '<div class="review-scale"><span>아쉬워요</span><span>최고예요</span></div>' +
      '<label class="review-label" for="reviewText">한마디 (선택)</label>' +
      '<textarea class="review-ta" id="reviewText" maxlength="' + REVIEW_MAX + '" rows="2" ' +
      'placeholder="아이에게 힘이 되는 말을 적어 주세요">' + esc(prev && prev.text ? prev.text : '') + '</textarea>' +
      '<div class="review-count" id="reviewCount">' + (prev && prev.text ? prev.text.length : 0) + '/' + REVIEW_MAX + '</div>' +
      '<p class="review-err" id="reviewErr" hidden>별점을 먼저 골라 주세요.</p>' +
      '<button class="btn primary wide" data-act="submitReview">' + icon('star') + '응원 남기기</button>' +
      '<button class="btn ghost wide" data-act="closeReview">나중에 할게요</button>' +
      '</div></div>';
    if (!modalSet(card)) return;
    if (auto) reviewShown = true;
    var first = document.querySelector('#modal .rate-star');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
  }
  function rateStar(v) {
    reviewPick = clamp(v, 1, 5);
    var stars = document.querySelectorAll('#modal .rate-star');
    for (var i = 0; i < stars.length; i++) {
      var on = (i + 1) <= reviewPick;
      stars[i].classList.toggle('on', on);
      stars[i].setAttribute('aria-checked', (i + 1) === reviewPick ? 'true' : 'false');
    }
    var er = $('#reviewErr');
    if (er) er.hidden = true;
  }
  function submitReview() {
    if (!reviewPick) {
      var er = $('#reviewErr');
      if (er) er.hidden = false;
      toast('별점을 먼저 골라 주세요');
      return;
    }
    var ta = $('#reviewText');
    var payload = {
      rating: reviewPick,
      text: ta ? ta.value.replace(/\s+/g, ' ').trim().slice(0, REVIEW_MAX) : '',
      at: new Date().toISOString(),
      day: dkey(),
      doneLevels: completedLevels(),
      appVersion: APP_VERSION
    };
    if (!lsSet(REVIEW_DATA_KEY, JSON.stringify(payload))) toast('이 브라우저에서는 응원 저장이 막혀 있어요');
    lsSet(REVIEW_DONE_KEY, dkey());
    lsDel(REVIEW_SNOOZE_KEY);
    sendReviewToHost(payload);
    reviewThanks(payload);
  }
  /* 토스 리뷰 연동 지점 — 호스트 함수가 없거나 도중에 실패해도 앱은 그대로 동작한다. */
  function sendReviewToHost(p) {
    var handled = false, tried = false;
    try {
      if (typeof window.onAppReviewSubmit === 'function') { tried = true; window.onAppReviewSubmit(p); handled = true; }
    } catch (e) { /* 호스트 실패가 앱을 막지 않게 */ }
    if (!handled) {
      try {
        var b = window.aitBridge || window.AIT || null;
        if (b) {
          if (typeof b.requestReview === 'function') { tried = true; b.requestReview(p); handled = true; }
          else if (typeof b.review === 'function') { tried = true; b.review(p); handled = true; }
          else if (typeof b.send === 'function') { tried = true; b.send('review.submit', p); handled = true; }
        }
      } catch (e) { /* 브리지가 던진 오류도 삼킨다 */ }
    }
    if (!handled && !tried) {
      try {
        if (typeof window.TOSS_REVIEW_URL === 'string' && window.TOSS_REVIEW_URL) { window.open(window.TOSS_REVIEW_URL, '_blank'); handled = true; }
      } catch (e) { /* noop */ }
    }
    if (!handled && !tried) triggerReviewIfEligible();
    return handled;
  }
  function reviewThanks(p) {
    modalSet('<div class="review-card thanks" role="dialog" aria-modal="true" aria-label="응원 감사">' +
      starsView(p.rating) +
      '<h2>응원 고마워요!</h2>' +
      (p.text ? '<p class="thanks-quote">‘' + esc(p.text) + '’</p>' : '') +
      '<p class="thanks-msg">남겨 주신 마음은 아이의 다음 탐험에 힘이 돼요.</p>' +
      '<button class="btn primary wide" data-act="closeReview">확인</button></div>');
  }
  function closeReview() {
    modalClose();
    reviewPick = 0;
    reviewShown = false;
    if (!reviewDone()) lsSet(REVIEW_SNOOZE_KEY, String(Date.now() + 7 * 86400000));
  }
  function maybeAutoReview() {
    if (route.view !== 'result') return;
    if (!reviewEligible() || reviewShown) return;
    if (modalOpen()) return;
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) { setTimeout(maybeAutoReview, 2000); return; }
    reviewModal(true);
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
      star: '<path d="M12 3.6l2.6 5.4 5.8.8-4.2 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.6 9.8l5.8-.8z"/>',
      note: '<path d="M5 5.5h14v10.5H9.5L5 19.5z"/><path d="M8.5 9h7M8.5 12.2h4.4"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
      share: '<path d="M12 15V4"/><path d="M8.5 7.5 12 4l3.5 3.5"/><path d="M5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[name] || '') + '</svg>';
  }

  /* ---------- 공통 조각 ---------- */
  function appbar(opts) {
    opts = opts || {};
    var left = opts.back
      ? '<button class="iconbtn" data-act="back" aria-label="뒤로">' + icon('back') + '</button>'
      : '';
    var right = '<button class="iconbtn" data-act="openReview" aria-label="부모님 응원 남기기" title="부모님 응원">' + icon('star') + '</button>' +
      '<button class="iconbtn ' + (st.settings.sound ? 'on' : '') + '" data-act="toggleSound" aria-label="소리 ' +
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
    /* 닫는 낫표(」)는 전각 글리프라 오른쪽에 빈 자리가 있어, 뒤 조사가 떨어져 보인다.
       낫표만 별도 span으로 감싸 자간을 당겨 「피난」에서처럼 붙여 읽히게 한다. */
    return t.replace(/「([^」]*)」/g, '<span class="ctx">「$1<span class="ctx-close">」</span></span>');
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
      '<p class="tiny" style="margin-top:9px;display:flex;gap:6px;flex-wrap:wrap"><span class="pill gray">무료 · 무광고</span><span class="pill gray">초등 8급~4급 ' + TOTAL + '자</span></p>' +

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
      '<div class="stat"><b class="tnum">' + learned + '<span class="tiny muted">/' + TOTAL + '</span></b><span>배운 한자</span></div>' +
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
      '<div class="progress-badge"><b class="tnum">' + learnedCount() + '/' + TOTAL + '</b>배운 한자</div></div>' +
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

      charNoteCard(lv, ch) +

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

      noteCard() +

      '<div class="result-actions">' +
      '<button class="btn ghost wide" data-act="shareResult">' + icon('share') + '친구에게 보내기</button>' +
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
    var filters = '<button class="filter' + (colFilter === 'all' ? ' on' : '') + '" data-act="filterCol" data-f="all">전체 ' + TOTAL + '</button>' +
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
      '<div class="progress-badge"><b class="tnum">' + learned + '/' + TOTAL + '</b>모은 한자</div></div>' +
      '<div class="filters">' + filters + '</div>' +
      '<div class="collection-grid">' + cells + '</div>' +
      '<div class="legend"><span><i style="background:#EEF6F1;border:1px solid #C9E0D3"></i>만난 한자</span>' +
      '<span><i style="background:#FFFDF8;border:1px solid #E9DFC9"></i>아직 ?</span></div>' +
      '<p class="tiny muted" style="margin-top:12px">카드를 열어 <b>외웠어요</b>를 누르거나 그 한자의 문제를 맞히면 도감에 채워져요.</p>' +
      notesSection() +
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
    modalClose();
    navStack.push({ view: route.view, lv: route.lv, c: route.c });
    route = { view: view, lv: opts.lv || null, c: opts.c || null };
    draw();
  }
  function back() {
    modalClose();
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
      sfx('correct');
    } else {
      st.wrong[q.id] = (st.wrong[q.id] || 0) + 1;
      buzz([14, 40, 14]);
      sfx('wrong');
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
    if (session.mode === 'level') {
      st.stats.levelDone = st.stats.levelDone || {};
      st.stats.levelDone[session.lv] = 1;
    }
    save();
    lastResult = { mode: session.mode, items: session.items, picks: session.picks.slice(), score: score, elapsed: elapsed, lv: session.lv };
    session = null;
    stopTimer();
    navStack = [];
    route = { view: 'result', lv: lastResult.lv, c: null };
    draw();
    if (score / Math.max(1, lastResult.items.length) >= 0.8) { confetti(); sfx('complete'); } else { sfx('tap'); }
    if (window.AITI) window.AITI.missionComplete({ mode: lastResult.mode, score: score, total: lastResult.items.length, streak: streak(), version: APP_VERSION });
    /* 결과 화면을 먼저 보여 준 뒤, 응원 팝업을 한 번 띄운다. */
    if (lastResult.mode !== 'review') setTimeout(maybeAutoReview, 900);
  }
  function quitQuiz() {
    if (!session) return;
    session = null; stopTimer();
    toast('여기까지 할게요. 언제든 이어서 해요');
    route = { view: 'home', lv: null, c: null };
    draw();
  }

  /* ---------- 리뷰 유도 훅 (토스 requestReview 자리) ---------- */
  /* 응원 팝업이 뜰 조건과 같은 기준을 밖에서도 쓸 수 있게 노출한다. */
  function triggerReviewIfEligible() {
    /* 토스 미니앱에 올릴 때 여기에 SDK 호출을 연결한다.
       웹/파일 환경에서는 아무 일도 하지 않고 콘솔에만 남긴다. */
    try {
      var sdk = window.TossMiniApp || window.toss || window.TossSDK || null;
      if (sdk && typeof sdk.requestReview === 'function') {
        sdk.requestReview({});
        return true;
      }
      var b = window.aitBridge;
      if (b && typeof b.requestReview === 'function') {
        b.requestReview({});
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
  window.hanjaReviewEligible = reviewEligible;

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
        sfx('brush');
        if (cv.parentNode) {
          cv.parentNode.classList.remove('pad-live');
          void cv.parentNode.offsetWidth;
          cv.parentNode.classList.add('pad-live');
        }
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
  /* 버튼 종류에 맞는 효과음. 정답·오답과 도장은 각 동작 안에서 낸다. */
  var ACT_SOUND = {
    startDaily: 'start', startLevel: 'start', startReview: 'start', reviewToday: 'start',
    nextQ: 'tap', cardPrev: 'card', cardNext: 'card', openCard: 'card',
    padUndo: 'erase', padClear: 'erase'
  };
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    var lv = t.getAttribute('data-lv');
    var ch = t.getAttribute('data-c');
    var sName = ACT_SOUND[act] || 'tap';
    if (act === 'answer' || act === 'toggleLearned' || act === 'toggleSound') sName = null;
    if (act === 'rateStar') sName = 'star';
    if (act === 'submitReview') sName = 'complete';
    if (sName) sfx(sName);
    if (act === 'speakCard') sfx('read');
    if (t.tagName === 'BUTTON') pulse(t);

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
      case 'openReview': reviewModal(false); break;
      case 'closeReview': closeReview(); break;
      case 'rateStar': rateStar(parseInt(t.getAttribute('data-v'), 10)); break;
      case 'submitReview': submitReview(); break;
      case 'noteChip': {
        var card = t.closest ? t.closest('.note-card') : null;
        var inp = card ? card.querySelector('.note-input') : null;
        if (inp) {
          inp.value = t.getAttribute('data-text') || '';
          try { inp.focus(); } catch (e) { /* noop */ }
        }
        break;
      }
      case 'saveNote': saveNoteFrom(t); break;
      case 'saveCharNote': saveCharNoteFrom(t); break;
      case 'toggleSound':
        st.settings.sound = !st.settings.sound; save(); draw();
        if (st.settings.sound) sfx('start');
        toast(st.settings.sound ? '소리를 켰어요' : '소리를 껐어요');
        break;
      case 'toggleLearned': {
        var k = lv + '-' + ch;
        if (st.learned[k]) { delete st.learned[k]; toast('도감에서 빼 두었어요'); }
        else {
          st.learned[k] = 1;
          var d = today(); d.learned = (d.learned || 0) + 1;
          toast('도감에 담았어요');
          sfx('stamp');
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
      case 'shareResult': if (window.AITI) window.AITI.shareResult(lastResult); break;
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
    noteLoad();
    if (!CHARS.length) {
      $('#app').innerHTML = '<main class="view"><div class="card" style="margin-top:40px">' +
        '<h1>한자 자료를 불러오지 못했어요</h1><p class="small muted" style="margin-top:8px">' +
        'index.html과 data 폴더가 같은 자리에 있는지 확인해 주세요.</p></div></main>';
      return;
    }
    // voice 목록 미리 요청 (일부 브라우저 대비)
    try { if ('speechSynthesis' in window) window.speechSynthesis.getVoices(); } catch (e) { /* noop */ }
    /* 모바일 웹뷰는 첫 터치 전까지 AudioContext 가 suspended — 첫 터치에서 풀어 둔다. */
    try {
      var unlock = function () {
        try {
          if (AC && AC.state === 'suspended' && typeof AC.resume === 'function') {
            var up = AC.resume();
            if (up && typeof up.catch === 'function') up.catch(function () { /* noop */ });
          }
        } catch (e) { /* noop */ }
      };
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
        document.addEventListener(ev, unlock, { passive: true });
      });
    } catch (e) { /* noop */ }
    document.addEventListener('click', onClick);
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'reviewText') {
        var rc = $('#reviewCount');
        if (rc) rc.textContent = t.value.length + '/' + REVIEW_MAX;
      } else if (t.id === 'noteInput' || t.id === 'charNoteInput') {
        var nc = t.parentNode ? t.parentNode.querySelector('.note-count') : null;
        if (nc) nc.textContent = t.value.length + '/' + NOTE_MAX;
      }
    });
    try {
      var lvParam = (window.AITI && window.AITI.param('lv')) || '';
      if (/^[4-8]$/.test(lvParam) && levelInfo(lvParam)) { route = { view: 'level', lv: lvParam, c: null }; }
      if (window.AIT && window.AIT.screen) window.AIT.screen(route.view, { deep: lvParam || '' });
    } catch (e) { /* 딥링크가 깨져도 앱은 그대로 */ }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalOpen()) { closeReview(); return; }
        if (navStack.length) back();
        return;
      }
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
