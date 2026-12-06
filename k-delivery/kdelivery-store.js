/* ============================================================
   K-택배 · 공용 기록 저장소 (localStorage)
   - 로비와 3개 모드가 같은 키를 공유합니다.
   - 모든 접근은 try/catch로 감싸 저장이 막힌 환경에서도 게임이 멈추지 않습니다.
   ============================================================ */
(function (global) {
  'use strict';

  var KEYS = {
    bestSort: 'k_delivery_best_sort',
    bestRush: 'k_delivery_best_rush',
    bestOneday: 'k_delivery_best_oneday',
    todayTotal: 'k_delivery_today_total',
    todayDate: 'k_delivery_today_date',
    todayPlays: 'k_delivery_today_plays',
    sound: 'k_delivery_sound',
    rushMeta: 'k_delivery_rush_meta',
    sortCombo: 'k_delivery_best_sort_combo'
  };

  var MODE_KEY = {
    sort: KEYS.bestSort,
    rush: KEYS.bestRush,
    oneday: KEYS.bestOneday
  };

  function readRaw(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function writeRaw(k, v) {
    try { localStorage.setItem(k, String(v)); return true; } catch (e) { return false; }
  }
  function num(k, dflt) {
    var v = readRaw(k);
    if (v === null) return dflt;
    var n = parseInt(v, 10);
    return isFinite(n) ? n : dflt;
  }
  function setNum(k, v) { return writeRaw(k, Math.round(v)); }

  function todayKey(d) {
    var t = d || new Date();
    var y = t.getFullYear();
    var m = ('0' + (t.getMonth() + 1)).slice(-2);
    var day = ('0' + t.getDate()).slice(-2);
    return y + '-' + m + '-' + day;
  }

  // 날짜가 바뀌면 오늘 누적을 새로 시작한다.
  function ensureToday() {
    var t = todayKey();
    if (readRaw(KEYS.todayDate) !== t) {
      writeRaw(KEYS.todayDate, t);
      setNum(KEYS.todayTotal, 0);
      setNum(KEYS.todayPlays, 0);
    }
    return t;
  }

  function bestOf(mode) {
    var k = MODE_KEY[mode] || MODE_KEY.sort;
    return Math.max(0, num(k, 0));
  }

  function todayTotal() {
    ensureToday();
    return Math.max(0, num(KEYS.todayTotal, 0));
  }
  function todayPlays() {
    ensureToday();
    return Math.max(0, num(KEYS.todayPlays, 0));
  }

  /* 한 판 결과를 저장한다.
     - 모드 최고 기록 갱신
     - 오늘 누적 일당에 합산
     - 오늘 플레이 횟수 +1
     반환: {prevBest, best, isNew, total, plays, date} */
  function saveRun(mode, score) {
    var key = MODE_KEY[mode] || MODE_KEY.sort;
    var s = Math.max(0, Math.round(Number(score) || 0));
    var date = ensureToday();
    var prev = Math.max(0, num(key, 0));
    var isNew = s > prev;
    if (isNew) setNum(key, s);
    var total = Math.max(0, num(KEYS.todayTotal, 0)) + s;
    setNum(KEYS.todayTotal, total);
    var plays = Math.max(0, num(KEYS.todayPlays, 0)) + 1;
    setNum(KEYS.todayPlays, plays);
    return { prevBest: prev, best: Math.max(prev, s), isNew: isNew, total: total, plays: plays, date: date };
  }

  function snapshot(dateOverride) {
    var t = dateOverride || todayKey();
    return {
      date: t,
      storedDate: readRaw(KEYS.todayDate) || '',
      total: Math.max(0, num(KEYS.todayTotal, 0)),
      plays: Math.max(0, num(KEYS.todayPlays, 0)),
      sort: bestOf('sort'),
      rush: bestOf('rush'),
      oneday: bestOf('oneday'),
      sound: soundOn()
    };
  }

  function soundOn() {
    var v = readRaw(KEYS.sound);
    return v === null ? true : v === '1';
  }
  function setSound(on) { return writeRaw(KEYS.sound, on ? '1' : '0'); }

  global.KDelivery = {
    KEYS: KEYS,
    todayKey: todayKey,
    ensureToday: ensureToday,
    readNum: num,
    writeNum: setNum,
    readRaw: readRaw,
    writeRaw: writeRaw,
    bestOf: bestOf,
    todayTotal: todayTotal,
    todayPlays: todayPlays,
    saveRun: saveRun,
    snapshot: snapshot,
    soundOn: soundOn,
    setSound: setSound
  };
})(window);
