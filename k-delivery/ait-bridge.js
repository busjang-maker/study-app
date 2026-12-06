/* ============================================================
   K-택배 · 앱인토스(AIT) 브리지
   ------------------------------------------------------------
   게임 본체는 정적 HTML/JS/CSS만 사용합니다.
   이 파일은 미니앱 런타임과 연결될 자리(공유 · 리뷰 · 기록 · 햅틱 · 종료)만
   얇게 열어 두는 어댑터입니다. 런타임이 없으면 조용히 브라우저 기본 동작으로
   대체하고, 게임 진행에는 전혀 영향을 주지 않습니다.

   연동 방법(런타임 담당자용):
     window.KDeliveryAIT = { share, review, saveRecord, close } 형태의
     호스트 객체를 페이지 로드 전에 주입하면 이 브리지가 그대로 사용합니다.
   ============================================================ */
(function (global) {
  'use strict';

  var host = global.KDeliveryAIT || null;

  function emit(name, detail) {
    try {
      global.dispatchEvent(new CustomEvent('kdelivery:' + name, { detail: detail }));
    } catch (e) { /* CustomEvent 미지원 환경 무시 */ }
  }

  function isInApp() {
    return !!(host || global.ReactNativeWebView || global.__appsInToss || global.toss);
  }

  function ready(payload) {
    emit('ready', payload || {});
    if (host && typeof host.ready === 'function') {
      try { host.ready(payload || {}); } catch (e) {}
    }
  }

  /* 공유: 런타임이 있으면 호스트에 위임, 없으면 Web Share API 사용 */
  function share(payload) {
    var data = payload || {};
    if (host && typeof host.share === 'function') {
      try { return Promise.resolve(host.share(data)); } catch (e) { return Promise.resolve(false); }
    }
    if (global.navigator && typeof navigator.share === 'function') {
      try {
        return navigator.share({ title: data.title || 'K-택배', text: data.text || '' })
          .then(function () { return true; })
          .catch(function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    }
    emit('share', data);
    return Promise.resolve(false);
  }

  /* 리뷰 요청: 런타임 훅이 없으면 아무 일도 하지 않는다. */
  function review() {
    if (host && typeof host.review === 'function') {
      try { return Promise.resolve(host.review()); } catch (e) { return Promise.resolve(false); }
    }
    emit('review', {});
    return Promise.resolve(false);
  }

  /* 기록 저장 훅: 로컬 저장은 kdelivery-store.js가 담당하고,
     이 훅은 서버/리더보드 연동 자리만 비워 둔다. */
  function saveRecord(payload) {
    var data = payload || {};
    emit('record', data);
    if (host && typeof host.saveRecord === 'function') {
      try { return Promise.resolve(host.saveRecord(data)); } catch (e) { return Promise.resolve(false); }
    }
    return Promise.resolve(false);
  }

  function haptic(kind) {
    if (host && typeof host.haptic === 'function') {
      try { host.haptic(kind || 'light'); return; } catch (e) {}
    }
    try {
      if (global.navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(kind === 'heavy' ? 22 : (kind === 'medium' ? 12 : 6));
      }
    } catch (e) {}
  }

  function close() {
    if (host && typeof host.close === 'function') {
      try { host.close(); return true; } catch (e) {}
    }
    emit('close', {});
    return false;
  }

  global.AIT = {
    isInApp: isInApp,
    ready: ready,
    share: share,
    review: review,
    saveRecord: saveRecord,
    haptic: haptic,
    close: close
  };
})(window);
