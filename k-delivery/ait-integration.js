/* ============================================================
   K-택배 · 앱인토스 연동 (2026-12-07)
   - 화면 이벤트(screen_view): 로비 / 3개 모드 / 정산
   - 한 판 완료 이벤트(today_mission_complete)
   - 결과 공유(토스 공유 시트 → 기기 공유 → 클립보드 폴백) + 딥링크
   - 하루 세 판째에 리뷰 요청(지원 확인 + 7일 쿨다운)
   - 딥링크 intoss://k-delivery?mode=sort|rush|oneday 복원
   ============================================================ */
(function (global) {
  'use strict';

  var APP = {
    name: 'k-delivery',
    label: 'K-택배',
    keyPrefix: 'k_delivery_',
    scheme: 'intoss://k-delivery'
  };
  global.AIT_APP = APP;

  var MODE_LABEL = {
    sort: '1분 탑차 테트리스',
    rush: '90초 아파트 러시',
    oneday: '2분 30초 원데이'
  };

  function bridge() { return global.AIT || null; }

  function param(name) {
    try {
      var q = String(global.location.search || '').replace(/^\?/, '');
      var h = String(global.location.hash || '').replace(/^#/, '');
      var all = (q + '&' + h).split('&');
      for (var i = 0; i < all.length; i++) {
        var kv = all[i].split('=');
        if (decodeURIComponent(kv[0] || '') === name) { return decodeURIComponent(kv.slice(1).join('=') || ''); }
      }
    } catch (e) {}
    return '';
  }

  function fmt(n) {
    try { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); } catch (e) { return '0'; }
  }

  function toast(msg) {
    try {
      var el = document.createElement('div');
      el.textContent = msg;
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));' +
        'transform:translateX(-50%);z-index:9999;max-width:86%;padding:11px 16px;border-radius:12px;' +
        'background:rgba(32,38,58,.92);color:#FFF7EA;font-family:inherit;font-size:14px;line-height:1.45;' +
        'text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.18);transition:opacity .25s;opacity:0;pointer-events:none';
      document.body.appendChild(el);
      requestAnimationFrame(function () { el.style.opacity = '1'; });
      setTimeout(function () {
        el.style.opacity = '0';
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
      }, 2100);
    } catch (e) {}
  }

  /* ---------- 화면 식별 ---------- */
  function pageMode() {
    try {
      var p = String(global.location.pathname || '');
      var m = p.match(/modes\/([a-z]+)\.html/i);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  }

  function screen(name, params) {
    try {
      var b = bridge();
      if (b && b.screen) { return b.screen(name, params || {}); }
    } catch (e) {}
    return Promise.resolve();
  }

  /* ---------- 한 판 완료 ---------- */
  function result(mode, data) {
    data = data || {};
    try {
      var b = bridge();
      if (!b) { return; }
      var total = 0, plays = 0;
      try {
        if (global.KDelivery) {
          var s = global.KDelivery.snapshot();
          total = s.total; plays = s.plays;
        }
      } catch (e) {}
      b.log('today_mission_complete', {
        mode: String(mode || ''),
        score: Math.round(Number(data.score) || 0),
        best: Math.round(Number(data.best) || 0),
        new_best: data.isNew ? 1 : 0,
        today_total: total,
        today_plays: plays
      });
      screen('result', { mode: String(mode || '') });
      /* 하루 세 판을 채운 순간에만 리뷰를 어필한다(지원 확인 + 7일 쿨다운은 브리지가 담당). */
      if (plays >= 3 && plays % 3 === 0) {
        b.requestReview({ mode: mode, plays: plays });
      }
    } catch (e) {}
  }

  /* ---------- 공유 ---------- */
  function shareText(mode, data) {
    data = data || {};
    var line;
    if (mode && MODE_LABEL[mode] && data.score) {
      line = 'K-택배 ' + MODE_LABEL[mode] + '에서 오늘 ' + fmt(data.score) + '원 벌었어요.';
    } else if (mode && MODE_LABEL[mode]) {
      line = 'K-택배 ' + MODE_LABEL[mode] + ' 한 판 어때요?';
    } else {
      line = 'K-택배 — 하루 세 판, 오늘의 일당을 채워요.';
    }
    return line + '\n분류·러시·원데이 3모드, 무료 · 광고 없이 바로 해요.';
  }

  function share(opts) {
    opts = opts || {};
    var b = bridge();
    if (!b) { toast('공유를 시작할 수 없어요'); return; }
    var path = APP.scheme + (opts.mode ? '?mode=' + encodeURIComponent(opts.mode) : '');
    var payload = {
      title: APP.label,
      text: shareText(opts.mode, opts),
      path: path
    };
    try { b.log('share_click', { mode: opts.mode || '', score: Math.round(Number(opts.score) || 0) }); } catch (e) {}
    Promise.resolve(b.share(payload)).then(function (how) {
      if (how === 'native' || how === 'system') { toast('공유 창을 열었어요'); }
      else if (how === 'clipboard') { toast('공유 문구를 복사했어요. 붙여넣기 해 주세요'); }
      else if (how === 'manual') { toast('공유 문구를 복사하지 못했어요'); }
      else { toast('공유를 마치지 못했어요'); }
    }, function () { toast('공유를 마치지 못했어요'); });
  }

  /* ---------- 정산 화면 공유 칩 (캔버스 모드용) ---------- */
  var pillEl = null;
  function ensurePill() {
    if (pillEl && pillEl.parentNode) { return pillEl; }
    try {
      pillEl = document.createElement('button');
      pillEl.type = 'button';
      pillEl.id = 'kdlSharePill';
      pillEl.textContent = '친구에게 자랑하기';
      pillEl.style.cssText = 'position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));' +
        'transform:translateX(-50%);z-index:60;display:none;align-items:center;gap:6px;' +
        'padding:11px 20px;border:0;border-radius:999px;cursor:pointer;font-family:inherit;' +
        'font-size:13.5px;font-weight:800;color:#7A4A12;background:#FFE7C6;' +
        'box-shadow:0 4px 0 #EBCB9C,0 10px 20px rgba(120,80,40,.18);letter-spacing:-.01em';
      pillEl.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        share(pillEl.__kdl || {});
      });
      document.body.appendChild(pillEl);
    } catch (e) { pillEl = null; }
    return pillEl;
  }
  function pill(show, mode, data) {
    var el = ensurePill();
    if (!el) { return; }
    if (data) { el.__kdl = { mode: mode || '', score: data.score, best: data.best }; }
    el.style.display = show ? 'inline-flex' : 'none';
  }

  /* ---------- 부트 ---------- */
  function boot() {
    var mode = pageMode();
    try {
      if (!mode) {
        /* 로비: 딥링크로 특정 모드를 바로 열 수 있다. */
        var want = param('mode');
        if (want && MODE_LABEL[want]) {
          screen('lobby', { deep: want });
          setTimeout(function () {
            try { global.location.href = 'modes/' + want + '.html'; } catch (e) {}
          }, 40);
          return;
        }
        screen('lobby', {});
      } else {
        screen('mode', { mode: mode });
      }
    } catch (e) {}
  }

  global.AITI = {
    app: APP,
    param: param,
    toast: toast,
    screen: screen,
    result: result,
    share: share,
    shareText: shareText,
    pill: pill,
    mode: pageMode,
    labels: MODE_LABEL
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : this);
