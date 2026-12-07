/* ============================================================
   K-택배 · 앱인토스 브리지 (공용 계약, 2026-12-07)
   ------------------------------------------------------------
   번들러 없이 도는 정적 앱이라 @apps-in-toss/web-framework 를 import 하지 않고,
   SDK 3.12.1 이 실제로 호출하던 브릿지 계약만 그대로 옮겨 담았습니다.

     · eventLog               ← Analytics.log
     · requestMiniAppReview   ← Review.request (isRequestReviewSupported 상수 가드)
     · getTossShareLink       ← Share.createLink
     · share                  ← Share.sendMessage

   [안전장치]
     · 토스 앱 WebView 가 아니면(일반 브라우저·로컬 검증) 모든 함수가 조용히 no-op
     · 어떤 예외도 밖으로 던지지 않음 → 게임 화면은 항상 그대로 동작
     · 응답이 없으면 3초 뒤 스스로 정리(resolve)
     · 리뷰 요청은 isSupported 확인 + 앱별 쿨다운(기본 7일)
   ============================================================ */
(function (global) {
  'use strict';

  var ID_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  var CALL_TIMEOUT_MS = 3000;
  var REVIEW_COOLDOWN_MS = 7 * 24 * 3600 * 1000;

  function appConfig() {
    try { return global.AIT_APP || {}; } catch (e) { return {}; }
  }
  function appName() {
    var c = appConfig();
    return c.name || 'k-delivery';
  }

  function randomId() {
    var s = '', i;
    for (i = 0; i < 21; i++) { s += ID_TABLE.charAt(Math.floor(Math.random() * ID_TABLE.length)); }
    return s;
  }

  function inTossWebView() {
    try {
      return !!(global.ReactNativeWebView && typeof global.ReactNativeWebView.postMessage === 'function');
    } catch (e) { return false; }
  }

  function getConstant(name) {
    try {
      var c = global.__appsInTossConstants;
      return c ? c[name] : undefined;
    } catch (e) { return undefined; }
  }

  var sent = [];
  function remember(msg) {
    try {
      sent.push(msg);
      if (sent.length > 20) { sent.shift(); }
    } catch (e) {}
  }

  var bridge = null;
  function getBridge() {
    if (bridge) { return bridge; }
    var bridgeId = randomId();
    var table = {};

    var emitter = {
      events: table,
      emit: function (name) {
        var args = Array.prototype.slice.call(arguments, 1);
        var list = (table[name] || []).slice(), i;
        for (i = 0; i < list.length; i++) {
          try { list[i].apply(null, args); } catch (e) {}
        }
      },
      on: function (name, cb) {
        if (!table[name]) { table[name] = []; }
        table[name].push(cb);
        return function () {
          var list = table[name] || [], at = list.indexOf(cb);
          if (at >= 0) { list.splice(at, 1); }
        };
      }
    };

    try {
      global.nativeEmitterMap = global.nativeEmitterMap || {};
      global.nativeEmitterMap[bridgeId] = emitter;
      if (!global.nativeEmitter) { global.nativeEmitter = emitter; }
    } catch (e) {}

    bridge = {
      id: bridgeId,
      on: emitter.on,
      post: function (type, body) {
        var payload = body ? { type: type, body: body, bridgeId: bridgeId }
                           : { type: type, bridgeId: bridgeId };
        remember(payload);
        try { global.ReactNativeWebView.postMessage(JSON.stringify(payload)); } catch (e) {}
      }
    };
    return bridge;
  }

  function deserialize(value) {
    try {
      if (value && typeof value === 'object' && value.__instanceof === 'Error') {
        var err = new Error(value.message || 'bridge error');
        if (value.name) { err.name = value.name; }
        if (value.code) { err.code = value.code; }
        return err;
      }
    } catch (e) {}
    return value === true ? new Error('bridge method not found') : value;
  }

  function callAsync(method, args) {
    return new Promise(function (resolve, reject) {
      if (!inTossWebView()) { resolve(undefined); return; }
      var b, eventId, done = false, timer = null, offResult = null, offAck = null;
      try {
        b = getBridge();
        eventId = randomId();
        offResult = b.on(method + '-' + eventId, function (data, throwOccurred) {
          if (done) { return; }
          finish();
          if (throwOccurred) { reject(deserialize(throwOccurred)); }
          else { resolve(data); }
        });
        offAck = b.on(method + '-' + eventId + ':ack', function () {
          if (timer) { clearTimeout(timer); timer = null; }
        });
        timer = setTimeout(function () {
          if (done) { return; }
          finish();
          resolve(undefined);
        }, CALL_TIMEOUT_MS);
        b.post('bridge', { method: method, eventId: eventId, args: args });
      } catch (e) {
        if (!done) { finish(); }
        resolve(undefined);
      }
      function finish() {
        done = true;
        if (timer) { clearTimeout(timer); timer = null; }
        try { if (offResult) { offResult(); } } catch (e) {}
        try { if (offAck) { offAck(); } } catch (e) {}
      }
    });
  }

  function normalizeParams(params) {
    var out = {}, k, v;
    if (!params || typeof params !== 'object') { return out; }
    out.app = appName();
    for (k in params) {
      if (!Object.prototype.hasOwnProperty.call(params, k)) { continue; }
      v = params[k];
      if (v === undefined || v === null) { continue; }
      if (typeof v === 'object') { try { v = JSON.stringify(v); } catch (e) { continue; } }
      out[k] = (typeof v === 'string') ? v : String(v);
    }
    return out;
  }

  /* ---- 이벤트 로그 ---- */
  function log(logName, params) {
    try {
      if (!inTossWebView()) { return Promise.resolve(); }
      return callAsync('eventLog', [{
        log_name: String(logName),
        log_type: 'event',
        params: normalizeParams(params)
      }]).then(function () {}, function () {});
    } catch (e) { return Promise.resolve(); }
  }

  /* ---- 앱 리뷰 요청 ---- */
  function reviewSupported() {
    try { return inTossWebView() && getConstant('isRequestReviewSupported') === true; }
    catch (e) { return false; }
  }

  function cooldownKey() {
    var c = appConfig();
    return (c.keyPrefix || (appName() + '_')) + 'ait_review_at';
  }
  function reviewCooling() {
    try {
      var at = parseInt(global.localStorage.getItem(cooldownKey()) || '0', 10);
      return !!at && (Date.now() - at) < REVIEW_COOLDOWN_MS;
    } catch (e) { return false; }
  }
  function markReview() {
    try { global.localStorage.setItem(cooldownKey(), String(Date.now())); } catch (e) {}
  }

  function requestReview(payload) {
    try {
      if (!reviewSupported()) { return Promise.resolve(false); }
      if (reviewCooling()) { return Promise.resolve(false); }
      log('review_request', { rating: payload && (payload.rating || payload.stars) });
      return callAsync('requestMiniAppReview', []).then(function () {
        markReview();
        log('review_request_done');
        return true;
      }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  /* ---- 공유 ---- */
  function shareLink(path, ogImageUrl) {
    try {
      if (!inTossWebView()) { return Promise.resolve(''); }
      var p = String(path || '');
      var args = { url: p };
      if (ogImageUrl) { args.ogImageUrl = String(ogImageUrl); }
      return callAsync('getTossShareLink', args).then(function (r) {
        if (r && r.shareLink) { return String(r.shareLink); }
        return callAsync('getTossShareLink', {}).then(function (r2) {
          var link = (r2 && r2.shareLink) ? String(r2.shareLink) : '';
          if (!link) { return ''; }
          try {
            var u = new URL(link);
            u.searchParams.set('deep_link_value', p);
            u.searchParams.set('af_dp', p);
            return u.toString();
          } catch (e) { return link; }
        }, function () { return ''; });
      }, function () { return ''; });
    } catch (e) { return Promise.resolve(''); }
  }

  function shareMessage(message) {
    try {
      if (!inTossWebView()) { return Promise.resolve(false); }
      return callAsync('share', { message: String(message === null || message === undefined ? '' : message) })
        .then(function () { return true; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '0';
      ta.style.top = '0';
      ta.style.width = '2em';
      ta.style.height = '2em';
      ta.style.padding = '0';
      ta.style.border = '0';
      ta.style.opacity = '0';
      ta.style.zIndex = '-1';
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    try {
      if (global.navigator && navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () {
          return legacyCopy(text);
        });
      }
    } catch (e) {}
    return Promise.resolve(legacyCopy(text));
  }

  /* 토스 안 → 토스 공유 시트 / 밖 → 기기 공유 → 클립보드 순서로 내려간다. */
  function share(opts) {
    opts = opts || {};
    var title = String(opts.title || appConfig().label || 'K-택배');
    var text = String(opts.text || '');
    var path = String(opts.path || '');
    if (!inTossWebView()) {
      try {
        if (global.navigator && typeof navigator.share === 'function') {
          return navigator.share({ title: title, text: text }).then(function () { return 'system'; },
            function () { return copyText(text).then(function (ok) { return ok ? 'clipboard' : 'manual'; }); });
        }
      } catch (e) {}
      return copyText(text).then(function (ok) { return ok ? 'clipboard' : 'manual'; });
    }
    return shareLink(path, opts.ogImageUrl).then(function (link) {
      var msg = text + (link ? '\n' + link : '');
      return shareMessage(msg).then(function (ok) {
        log('share_result', { ok: ok ? 1 : 0, path: path });
        return ok ? 'native' : 'failed';
      });
    });
  }

  function screen(name, params) {
    var p = { screen: String(name) };
    if (params) { for (var k in params) { if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k]; } }
    return log('screen_view', p);
  }

  global.AIT = {
    version: '1.0.0',
    app: appName,
    isToss: inTossWebView,
    log: log,
    screen: screen,
    reviewSupported: reviewSupported,
    requestReview: requestReview,
    shareLink: shareLink,
    shareMessage: shareMessage,
    share: share,
    copyText: copyText,
    haptic: function (kind) {
      try {
        if (global.navigator && typeof navigator.vibrate === 'function') {
          navigator.vibrate(kind === 'heavy' ? 22 : (kind === 'medium' ? 12 : 6));
        }
      } catch (e) {}
    },
    saveRecord: function (data) {
      log('record', data || {});
      return Promise.resolve(false);
    },
    ready: function () { return true; },
    close: function () { return false; },
    sent: sent
  };
  /* 기존 앱 코드가 window.aitBridge 이름으로 찾는 경우 호환 */
  global.aitBridge = global.AIT;
})(typeof window !== 'undefined' ? window : this);
