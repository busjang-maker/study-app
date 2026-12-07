/* ============================================================
   위인탐험대 · 앱인토스 연동 (2026-12-06)
   - 위인 탐험 완료 이벤트 로깅(today_mission_complete)
   - 부모님 응원 제출 → 토스 앱 리뷰 요청(지원·쿨다운 가드)
   - 결과 화면 공유(토스 공유 시트 → 기기 공유 → 클립보드 폴백)
   - 딥링크(?hero=sejong) 복원
   ============================================================ */
(function (global) {
  'use strict';

  var APP = {
    name: 'heroes-explorer',
    label: '위인탐험대',
    keyPrefix: 'heroes_',
    scheme: 'intoss://heroes-explorer'
  };
  global.AIT_APP = APP;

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

  function toast(msg) {
    try {
      var el = document.createElement('div');
      el.textContent = msg;
      el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;' +
        'max-width:86%;padding:11px 16px;border-radius:12px;background:rgba(60,32,24,.93);color:#FBF1DC;' +
        'font-size:14px;line-height:1.45;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.18);' +
        'transition:opacity .25s;opacity:0;pointer-events:none';
      document.body.appendChild(el);
      requestAnimationFrame(function () { el.style.opacity = '1'; });
      setTimeout(function () {
        el.style.opacity = '0';
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
      }, 2100);
    } catch (e) {}
  }

  function heroName(id) {
    try {
      var cats = [global.HEROES_KR, global.HEROES_WORLD];
      for (var i = 0; i < cats.length; i++) {
        var c = cats[i];
        if (!c || !c.heroes) continue;
        for (var j = 0; j < c.heroes.length; j++) {
          if (c.heroes[j].id === id) { return c.heroes[j].name; }
        }
      }
    } catch (e) {}
    return '';
  }

  /* 부모님 응원 제출 → 토스 리뷰 */
  global.onAppReviewSubmit = function (p) {
    try {
      var b = bridge();
      if (b) {
        b.log('parent_review_submit', {
          rating: (p && p.rating) || 0,
          has_text: p && p.text ? 1 : 0,
          done_heroes: p && p.doneHeroes
        });
        b.requestReview(p);
      }
    } catch (e) {}
  };

  global.AITI = {
    param: param,
    toast: toast,
    missionComplete: function (p) {
      try {
        var b = bridge();
        if (b) b.log('today_mission_complete', p || {});
      } catch (e) {}
    },
    shareResult: function (r) {
      var b = bridge();
      if (!b) { toast('공유할 수 없어요'); return; }
      var score = r && r.score != null ? r.score : 0;
      var total = r && r.total ? r.total : 3;
      var hid = r && r.heroId ? r.heroId : '';
      var name = heroName(hid);
      var path = APP.scheme + (hid ? '?hero=' + encodeURIComponent(hid) : '');
      var text = '위인탐험대에서 ' + (name ? name + '을(를)' : '오늘의 위인을') + ' 만나고 ' +
        total + '문제 중 ' + score + '문제를 맞혔어요.\n한국·세계 55명의 이야기를 무료·광고 없이 만나요.';
      b.log('share_click', { hero: hid, score: score, total: total });
      b.share({ title: '위인탐험대', text: text, path: path }).then(function (how) {
        if (how === 'native' || how === 'system') toast('공유 창을 열었어요');
        else if (how === 'clipboard') toast('공유 문구를 복사했어요. 붙여넣기 해 주세요');
        else if (how === 'manual') toast('공유 문구를 복사하지 못했어요');
        else toast('공유를 마치지 못했어요');
      });
    }
  };
})(typeof window !== 'undefined' ? window : this);
