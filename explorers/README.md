# 탐험대 4종 — 인스타 프로필 링크 랜딩페이지

인스타그램 프로필 링크(`https://busjang-maker.github.io/study-app/explorers/`)로 쓰는 단일 정적 페이지입니다.

## 파일
| 파일 | 설명 |
|---|---|
| `index.html` | 전체 페이지 (CSS·JS·아이콘 인라인, 외부 CDN·외부 이미지·폰트 요청 0건) |

## 올리는 곳
1. `study-app` 저장소 루트에서 `explorers/` 폴더를 만들고 `index.html`을 넣습니다.
2. GitHub Pages가 `study-app/explorers/` 경로로 서빙합니다 (별도 설정 불필요, Jekyll 무관).
3. 주소: `https://busjang-maker.github.io/study-app/explorers/`

## 앱 열기 버튼 (2026-12-11 기준 실제 토스 외부 공유 링크)
| 앱 | 버전 표기 | 링크 |
|---|---|---|
| 생각탐험대 | v4.4 | https://tossminiapp.com/s/puAngB3x |
| 한자탐험대 | v1.3 | https://tossminiapp.com/s/N9Chjeo2 |
| 과학탐험대 | v1.3 | https://tossminiapp.com/s/lDs6iQih |
| 위인탐험대 | v1.6 | https://tossminiapp.com/s/5peoec5A |

- 4개 모두 `https://tossminiapp.com/s/...` 공유 링크라 인스타그램·카톡 인앱 브라우저에서도 열립니다.
  (`intoss://` 딥링크는 사용하지 않습니다.)
- 링크가 바뀌면 `index.html`에서 `href="https://tossminiapp.com/s/...` 네 곳만 교체하면 됩니다.

## 문구·수치 수정 위치
- 인원·문항·단원 수: 각 카드의 `<ul class="stats">` 안 `<b>값</b><span>라벨</span>`
- 버전 표기: `<span class="ver">v4.4</span>`
- 특징 3줄: `<ul class="feats">`
- 링크를 건드릴 때 주의: 과학만 경로가 `lDs6iQih`이고 나머지와 규칙이 다릅니다. `sciencequest` 같은 앱 스킴은 더 이상 쓰지 않습니다.

## 검수 결과 (2026-12-11)
- 뷰포트 360 / 390 / 430 / 768 / 1280px: 가로 스크롤·요소 이탈·텍스트 잘림 0건
- 외부 요청(CDN·폰트·이미지) 0건, 콘솔 에러 0건 → 오프라인·사내망에서도 동일하게 보임
- 링크 4개 모두 `https://tossminiapp.com/s/...` 확인, `intoss://` 잔존 0건
- 공유 링크 실제 응답 확인: 4개 모두 302 → `minion.toss.im/…`(토스 미니앱 웹 랜딩), 최종 200. 예) 과학 `tossminiapp.com/d/sciencequest/launch`
- 복사 버튼 11곳(히어로 1 · 카드별 이름 복사 4 · 안내 검색어 1 + 앱 이름 4 · 스티키 1): 클립보드 기록 + 토스트 표시 확인
- FAQ 아코디언 1개씩 열림, 스티키 바 스크롤 후 노출, 토스트가 스티키를 가리지 않음
- HTML 태그 균형 검사 통과(id 중복 0건), 한글 두부(□)·겹침 0건
- 개인정보(가족 실명·연락처) 없음, 12/14 예정 기능(공유 카드·오늘의 문제) 문구 없음

## 참고
- 버전·수치(v4.4 / v1.3 / v1.3 / v1.6, 690문항·220자·33단원·55명)는 12/14 일괄 업데이트 기준 제작본입니다.
  토스에 반영되기 전에 페이지를 먼저 공개하면 스토어 화면과 숫자가 잠시 다를 수 있습니다.
- "전부 무료"·"광고 없음"은 현재 운영 상태 기준입니다.
