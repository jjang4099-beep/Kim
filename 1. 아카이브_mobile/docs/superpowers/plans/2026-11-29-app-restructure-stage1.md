# 앱 재구성 1단계 — 모양·탭 네 개·이름·시황 제거 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 앱의 겉을 "수첩과 형광펜"으로 갈아입히고 아래 탭을 홈·배우기·발자취·설정으로 바꾸며, 관리 탭의 내용을 새 자리로 옮기고 미국·한국 시황을 없앤다.

**Architecture:** 데이터·API는 그대로. CSS는 파일 끝에 새 토큰 블록(라이트·다크·시스템 다크)을 얹어 기존 변수(`--bg`·`--surface`·`--text-*`·`--border`·`--accent`·`--mob-*`·`--kmc-*` 등)를 한 번에 덮는다. 뷰는 기존 DOM 블록을 id 그대로 옮기고, 로더 호출을 새 뷰 전환에 붙인다.

**Tech Stack:** vanilla JS(Mob), CSS 변수, Express(server.js), `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-29-app-restructure-design.md`

## Global Constraints

- 색: 종이 `#F3F5F2`/`#141C26`, 면 `#FAFBF9`/`#1B2532`, 잉크 `#1E2B3A`/`#E3E8ED`, 연필 `#5E6B78`/`#97A4B1`, 괘선 `#DCE1E3`/`#2B3644`, 형광펜 `--hl` `#EDE36A`/`rgba(237,227,106,.30)`, 잉크 파랑 `--accent` `#2F5D8A`/`#8FB4DA` (라이트/다크).
- 글꼴: 함렛(Hahmlet 500/700/800, Google Fonts) + 프리텐다드(Pretendard, 이미 로드됨). 두 가족만.
- AI 티 점검표(설계서 §4.4) 위반 금지. 이모지 아이콘 금지. 클릭 대상 44px.
- 사용자 데이터·API 응답 모양 변경 금지(시황 제외).
- CLAUDE.md: Mob/state, fetchJSON, 한국어 토스트, `?v=`·sw CACHE_NAME 올리기, 라이트·다크 확인.
- 커밋 금지 목록(archive.db, .env, dailyFeeds.json, 참조용 사진/, 상위 launch.json) 유지. 꼬리말 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. 시스템 다크 + 앱 라이트 조합에서 `prefers-color-scheme` 블록이 새 라이트 토큰을 덮지 않는다(Task 1 확인: `data-theme="light"` 강제 + 에뮬레이트 다크).
2. 옮긴 블록의 로더가 새 뷰에서 실행된다 — 발자취를 처음 열면 통계·편지가 채워지고, 배우기를 열면 영어 목표가 채워진다(Task 2 확인).
3. 이미 시황을 구독 중인 유저: 배달·홈·알림 어디에도 시황이 나오지 않고 서버도 만들지 않는다(Task 3 테스트).
4. 배달 뱃지(`mobFeedBadge`)·배달 뷰 링크가 사라져도 JS 오류가 없다(null 안전) — 콘솔 오류 0(Task 4).
5. 수험생 모드는 가려진 채, 관리 탭에 있던 수험생 대시보드 코드가 설정 뷰에서도 오류 없이 건너뛴다(Task 2).

---

### Task 1: 수첩과 형광펜 토큰·글꼴·아래 탭 모양

**Files:**
- Modify: `public/css/style_mobile.css` (파일 끝에 `/* ══ 수첩과 형광펜(11-29) ══ */` 블록 추가)
- Modify: `public/index_mobile.html` (Google Fonts 링크에 `Hahmlet:wght@500;700;800` 추가)

- [ ] **Step 1:** 토큰 블록 — `:root`, `html[data-theme="light"]`, `html[data-theme="dark"]`, `@media (prefers-color-scheme: dark){ html:not([data-theme="light"]) }`에 Global Constraints 색을 기존 변수 이름(`--bg --bg-2 --surface --text-1 --text-2 --text-3 --title-ink --border --accent --accent2 --accent-g(단색) --shadow(없앰에 가깝게) --mob-gold --mob-card --mob-section --mob-border --kmc-bg --kmc-border --bg-card-main --bg-card-expanded --bg-highlight-box --accent-color --color-premium-gold --text-primary --text-muted`)로 넣고 `--hl` 신규. `body` 글꼴 `Pretendard, 'Pretendard Variable', sans-serif`, 제목류(`.mob-topbar-title`, `.mvw-block-title`, `h1~h3` 뷰 제목)는 `Hahmlet`.
- [ ] **Step 2:** 아래 탭 모양 — 배경 `var(--bg)`, 위 괘선 `var(--border)`, 그림자 없음, 버튼 4개 균등(25%), 글자 11px, 선택은 잉크색+굵게. 다크 블록(4563~4569)의 하드코딩을 토큰으로 덮는다.
- [ ] **Step 3:** 상단바·뷰 바탕·카드(`.mob-card`, `.mob-card-v`, `.mvw-section-block`)의 하드코딩 흰색/파란 그라데이션을 토큰으로 덮는다(최소 범위 — 나머지 컴포넌트는 각 탭 단계에서).
- [ ] **Step 4:** 로컬 미리보기 폰 375px — 라이트·다크·(시스템 다크+앱 라이트) 세 스크린샷. 점검표 통과 확인.
- [ ] **Step 5: Commit** `style: 수첩과 형광펜 토큰·글꼴·아래 탭 모양`

### Task 2: 탭 네 개·이름·블록 이사

**Files:**
- Modify: `public/index_mobile.html` — 아래 탭을 4버튼(`bnHome`→`switchView('home')`, `bnLearn`→`switchView('courses')`, `bnFoot`→`switchView('summary')`, `bnSet`→`switchView('manage')`)으로, 아이콘은 가는 선 인라인 SVG(설계 시안의 것). 배달·추가 버튼 제거. 관리 뷰의 통계 블록들(통계·히트맵·복습 큐·주간·분야 막대)과 '나의 역사' 블록을 발자취(`viewSummary`) 맨 위 `<section id="footYear">`로, '목표형 영어' 블록을 배우기(`viewCourses`) 맨 위로 옮긴다(id 유지). 발자취 위에 '남기기' 버튼(`Mob.openAdd()`).
- Modify: `public/js/core.js` — VIEW_CONFIG 제목: home `'오늘'`, courses `'배우기'`, summary `'발자취'`, manage `'설정'`; home `tabsVisible:false`(분야 탭 숨김).
- Modify: `public/js/home.js` `switchView` — `summary` 진입 시 `this._loadFootStats()`, `courses` 진입 시 `this._loadEngGoal()` 추가.
- Modify: `public/js/manage.js` — `_loadManageView`를 설정 전용(배달 설정·카테고리·라이프·테마·계정)과 `_loadFootStats()`(아이템 불러와 `_renderManageView(items)`·`_renderLetterMonths()`)로 나눈다. 시황 관련 UI가 여기 있으면 제거.

**Interfaces:**
- Produces: `Mob._loadFootStats(): Promise<void>` — 발자취의 통계·편지 채우기.

- [ ] **Step 1:** 구현.
- [ ] **Step 2:** 미리보기(로컬 테스트 계정): 네 탭을 차례로 누름 → 홈(분야 탭 없음), 배우기(영어 목표 + 과정), 발자취(통계·편지 + 서재 + 남기기 → 추가 모달 열림), 설정(배달 설정·카테고리·라이프·테마·계정·로그아웃). 콘솔 오류 0.
- [ ] **Step 3: Commit** `feat: 아래 탭 홈·배우기·발자취·설정, 관리 탭 내용 이사`

### Task 3: 시황 제거

**Files:**
- Create: `public/lib/feedIds.js` — `REMOVED_FEEDS = ['us_market','kr_market']`, `activeFeeds(ids:string[]) -> string[]`
- Test: `scripts/tests/feed-ids.test.js`
- Modify: `public/server.js` — `DEFAULT_USER.enabled_feeds`에서 `us_market` 빼기, `getEnabledSubscriptions`·`VALID_FEED_IDS`·피드 설정 저장 검증이 `activeFeeds`를 거치게, 시황 생성 분기는 호출되지 않게
- Modify: `public/js/feed.js` — `ALLOWED_IDS`에서 시황 제거, 설정 패널·미리보기에서 시황 카드 렌더 제외

- [ ] **Step 1: Failing test** — `activeFeeds(['en_expr','us_market','daily_knowledge','kr_market'])` → `['en_expr','daily_knowledge']`; 빈 배열·undefined → `[]`.
- [ ] **Step 2:** `node --test scripts/tests/feed-ids.test.js` FAIL → 구현 → `npm test` PASS
- [ ] **Step 3:** 로컬: 테스트 계정 설정에 `us_market`을 강제로 넣어 저장 요청 → 저장 결과에 없음, `/api/daily-feed` 응답·홈에 시황 없음.
- [ ] **Step 4: Commit** `feat: 미국·한국 시황 제거`

### Task 4: 마무리 — 버전·점검·배포·문서

- [ ] **Step 1:** `index_mobile.html`의 바뀐 css/js `?v=` +1, `sw.js` CACHE_NAME +1.
- [ ] **Step 2:** 미리보기 폰 375px 라이트·다크 스크린샷 4탭 × 2 → 점검표(§4.4)·design-critique 관점으로 스스로 점검, 사용자에게 보여 줌.
- [ ] **Step 3:** `npm test` PASS → 커밋 → 사용자 확인 후 배포 `export MSYS_NO_PATHCONV=1; flyctl deploy --remote-only` → 실서버에서 새 `?v=` 서빙 확인.
- [ ] **Step 4:** `docs/핸드오프.md` 행 추가·푸시, 메모리 갱신.
