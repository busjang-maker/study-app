/* ============================================================
   K-택배 · 공용 기록 저장소 (localStorage) · v1.1
   - 로비와 3개 모드가 같은 키를 공유합니다.
   - 누적 일당 · 최고 콤보 · 모드별 기록에서 칭호와 업적 진행도를 계산합니다.
   - 모든 접근은 try/catch로 감싸 저장이 막힌 환경에서도 게임이 멈추지 않습니다.
   - 저장 키는 모두 k_delivery_ 접두사를 유지합니다.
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
    sortCombo: 'k_delivery_best_sort_combo',
    rushCombo: 'k_delivery_best_rush_combo',
    onedayCombo: 'k_delivery_best_oneday_combo',
    bestCombo: 'k_delivery_best_combo',
    careerTotal: 'k_delivery_career_total',
    careerRuns: 'k_delivery_career_runs',
    modeRuns: 'k_delivery_mode_runs',
    achievements: 'k_delivery_achievements',
    stats: 'k_delivery_stats'
  };

  var MODE_KEY = {
    sort: KEYS.bestSort,
    rush: KEYS.bestRush,
    oneday: KEYS.bestOneday
  };
  var MODE_COMBO = {
    sort: KEYS.sortCombo,
    rush: KEYS.rushCombo,
    oneday: KEYS.onedayCombo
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

  function readJSON(k, dflt) {
    var raw = readRaw(k);
    if (!raw) return dflt;
    try {
      var o = JSON.parse(raw);
      return (o && typeof o === 'object') ? o : dflt;
    } catch (e) { return dflt; }
  }
  function writeJSON(k, o) {
    try { localStorage.setItem(k, JSON.stringify(o)); return true; }
    catch (e) { return false; }
  }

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

  function bestCombo() {
    var all = Math.max(0, num(KEYS.bestCombo, 0));
    for (var m in MODE_COMBO) {
      var v = Math.max(0, num(MODE_COMBO[m], 0));
      if (v > all) all = v;
    }
    return all;
  }

  /* ---------- 칭호 ----------
     누적 일당 · 최고 콤보 · 모드별 기록을 함께 봅니다. */
  var TITLES = [
    { id: 'rookie',  name: '신입 기사',   total: 0,       combo: 0,  modes: 0, floor: 0,     line: '오늘 첫 배송을 기다리는 중' },
    { id: 'ace',     name: '동네 에이스', total: 50000,   combo: 0,  modes: 1, floor: 0,     line: '동네 골목은 이제 눈 감고도 달려요' },
    { id: 'veteran', name: '베테랑 팀장', total: 300000,  combo: 14, modes: 3, floor: 15000, line: '세 코스 모두 능숙한 베테랑이에요' },
    { id: 'legend',  name: '전설의 택배왕', total: 1000000, combo: 22, modes: 3, floor: 30000, line: '이 동네 택배의 전설이 되었어요' }
  ];

  function modeRunsAll() {
    var r = readJSON(KEYS.modeRuns, {});
    return {
      sort: Math.max(0, parseInt(r.sort, 10) || 0),
      rush: Math.max(0, parseInt(r.rush, 10) || 0),
      oneday: Math.max(0, parseInt(r.oneday, 10) || 0)
    };
  }

  function titleState() {
    var career = Math.max(0, num(KEYS.careerTotal, 0));
    var combo = bestCombo();
    var bests = { sort: bestOf('sort'), rush: bestOf('rush'), oneday: bestOf('oneday') };
    var runs = modeRunsAll();
    var modesPlayed = 0;
    ['sort', 'rush', 'oneday'].forEach(function (m) {
      if (bests[m] > 0 || runs[m] > 0) modesPlayed++;
    });
    var minBest = Math.min(bests.sort, bests.rush, bests.oneday);

    var idx = 0;
    TITLES.forEach(function (t, i) {
      if (career >= t.total && combo >= t.combo && modesPlayed >= t.modes && minBest >= t.floor) idx = i;
    });
    var cur = TITLES[idx];
    var next = TITLES[idx + 1] || null;
    var pct = 100;
    var remain = 0;
    var conds = [];
    if (next) {
      remain = Math.max(0, next.total - career);
      pct = next.total > 0 ? Math.min(100, Math.round(career / next.total * 100)) : 100;
      conds = [
        { label: '누적 일당', cur: career, goal: next.total, money: true, done: career >= next.total }
      ];
      if (next.combo > 0) conds.push({ label: '최고 콤보', cur: combo, goal: next.combo, unit: '콤보', done: combo >= next.combo });
      if (next.modes > 0) conds.push({ label: '모드 도전', cur: modesPlayed, goal: next.modes, unit: '개', done: modesPlayed >= next.modes });
      if (next.floor > 0) {
        conds.push({ label: '모드별 최고', cur: minBest, goal: next.floor, money: true, done: minBest >= next.floor });
      }
    }
    return {
      idx: idx,
      name: cur.name,
      line: cur.line,
      career: career,
      combo: combo,
      modesPlayed: modesPlayed,
      next: next ? { name: next.name, remain: remain, pct: pct, conds: conds } : null,
      last: !next
    };
  }

  /* ---------- 업적 ---------- */
  function statsAll() {
    var s = readJSON(KEYS.stats, {});
    return {
      deliveredRush: Math.max(0, parseInt(s.deliveredRush, 10) || 0),
      deliveredOneday: Math.max(0, parseInt(s.deliveredOneday, 10) || 0),
      cleanRuns: Math.max(0, parseInt(s.cleanRuns, 10) || 0),
      rainRuns: Math.max(0, parseInt(s.rainRuns, 10) || 0),
      vipRuns: Math.max(0, parseInt(s.vipRuns, 10) || 0)
    };
  }

  function achvList() {
    var st = statsAll();
    var runs = Math.max(0, num(KEYS.careerRuns, 0));
    var combo = bestCombo();
    var defs = [
      { id: 'first_run',     name: '첫 정산',      desc: '한 판 완료',              cur: runs,              goal: 1,      unit: '판' },
      { id: 'sorter',        name: '분류 장인',    desc: '탑차 15,000원',           cur: bestOf('sort'),    goal: 15000,  money: true },
      { id: 'apartment',     name: '아파트 정복',  desc: '러쉬 6세대 완료',         cur: st.deliveredRush,  goal: 6,      unit: '세대' },
      { id: 'oneday_master', name: '원데이 마스터', desc: '원데이 150,000원',        cur: bestOf('oneday'),  goal: 150000, money: true },
      { id: 'combo10',       name: '콤보 사냥꾼',  desc: '최고 콤보 10',            cur: combo,             goal: 10,     unit: '콤보' },
      { id: 'combo20',       name: '콤보 전설',    desc: '최고 콤보 20',            cur: combo,             goal: 20,     unit: '콤보' },
      { id: 'rain3',         name: '우천 배달부',  desc: '비 이벤트 3판',           cur: st.rainRuns,       goal: 3,      unit: '판' },
      { id: 'vip3',          name: 'VIP 전담',     desc: 'VIP 이벤트 3판',          cur: st.vipRuns,        goal: 3,      unit: '판' }
    ];
    var got = readJSON(KEYS.achievements, {});
    var list = defs.map(function (d) {
      var done = !!got[d.id] || d.cur >= d.goal;
      return {
        id: d.id, name: d.name, desc: d.desc,
        cur: Math.min(d.cur, d.goal), goal: d.goal,
        unit: d.unit || '', money: !!d.money,
        done: done,
        pct: Math.min(100, Math.round(d.cur / d.goal * 100))
      };
    });
    return list;
  }

  function progress() {
    var list = achvList();
    var done = 0;
    list.forEach(function (a) { if (a.done) done++; });
    return {
      title: titleState(),
      achv: list,
      achvDone: done,
      achvTotal: list.length,
      careerRuns: Math.max(0, num(KEYS.careerRuns, 0))
    };
  }

  /* 한 판 결과를 저장한다.
     - 모드 최고 기록·최고 콤보 갱신
     - 오늘 누적·누적 일당·플레이 횟수 합산
     - 모드별 판수·업적 카운터 갱신
     meta: { combo, delivered, crashes, event }
     반환: { prevBest, best, isNew, total, plays, date, progress, title, newAchv } */
  function saveRun(mode, score, meta) {
    var key = MODE_KEY[mode] || MODE_KEY.sort;
    meta = meta || {};
    var s = Math.max(0, Math.round(Number(score) || 0));
    var date = ensureToday();
    var prev = Math.max(0, num(key, 0));
    var isNew = s > prev;
    if (isNew) setNum(key, s);

    // 오늘 누적
    var total = Math.max(0, num(KEYS.todayTotal, 0)) + s;
    setNum(KEYS.todayTotal, total);
    var plays = Math.max(0, num(KEYS.todayPlays, 0)) + 1;
    setNum(KEYS.todayPlays, plays);

    // 누적 일당
    var career = Math.max(0, num(KEYS.careerTotal, 0)) + s;
    setNum(KEYS.careerTotal, career);
    var runs = Math.max(0, num(KEYS.careerRuns, 0)) + 1;
    setNum(KEYS.careerRuns, runs);

    // 모드별 판수
    var mr = modeRunsAll();
    if (mr[mode] == null) mr[mode] = 0;
    mr[mode] += 1;
    writeJSON(KEYS.modeRuns, mr);

    // 콤보
    var combo = Math.max(0, Math.round(Number(meta.combo) || 0));
    if (combo > 0) {
      var ck = MODE_COMBO[mode];
      if (ck && combo > num(ck, 0)) setNum(ck, combo);
      if (combo > num(KEYS.bestCombo, 0)) setNum(KEYS.bestCombo, combo);
    }

    // 업적 카운터
    var st = statsAll();
    if (mode === 'rush') st.deliveredRush += Math.max(0, Math.round(Number(meta.delivered) || 0));
    if (mode === 'oneday') {
      st.deliveredOneday += Math.max(0, Math.round(Number(meta.delivered) || 0));
      if (Math.max(0, Math.round(Number(meta.crashes) || 0)) === 0 && s > 0) st.cleanRuns += 1;
    }
    if (meta.event === 'rain') st.rainRuns += 1;
    if (meta.event === 'vip') st.vipRuns += 1;
    writeJSON(KEYS.stats, st);

    // 새로 열린 업적
    var got = readJSON(KEYS.achievements, {});
    var newly = [];
    achvList().forEach(function (a) {
      if (a.done && !got[a.id]) {
        got[a.id] = Date.now();
        newly.push({ id: a.id, name: a.name, desc: a.desc });
      }
    });
    if (newly.length) writeJSON(KEYS.achievements, got);

    return {
      prevBest: prev,
      best: Math.max(prev, s),
      isNew: isNew,
      total: total,
      plays: plays,
      date: date,
      career: career,
      combo: combo,
      progress: progress(),
      title: titleState(),
      newAchv: newly
    };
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
      sound: soundOn(),
      career: Math.max(0, num(KEYS.careerTotal, 0)),
      careerRuns: Math.max(0, num(KEYS.careerRuns, 0)),
      combo: bestCombo()
    };
  }

  function soundOn() {
    var v = readRaw(KEYS.sound);
    return v === null ? true : v === '1';
  }
  function setSound(on) { return writeRaw(KEYS.sound, on ? '1' : '0'); }

  global.KDelivery = {
    KEYS: KEYS,
    TITLES: TITLES,
    todayKey: todayKey,
    ensureToday: ensureToday,
    readNum: num,
    writeNum: setNum,
    readRaw: readRaw,
    writeRaw: writeRaw,
    readJSON: readJSON,
    writeJSON: writeJSON,
    bestOf: bestOf,
    bestCombo: bestCombo,
    todayTotal: todayTotal,
    todayPlays: todayPlays,
    saveRun: saveRun,
    snapshot: snapshot,
    progress: progress,
    titleState: titleState,
    achvList: achvList,
    soundOn: soundOn,
    setSound: setSound
  };
})(window);
