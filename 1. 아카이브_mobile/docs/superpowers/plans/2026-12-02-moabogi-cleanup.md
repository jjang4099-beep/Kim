# 모아 보기 정리 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 발자취 [모아 보기]에서 옛 서재 부품을 걷고, 분기 편지 한 줄 + 갈래 칸 + 검색 + 달별 줄 목록으로 정리한다.

**Architecture:** 안 쓰는 마크업은 `index_mobile.html`에서 빼고, `library.js`의 목록 렌더를 달별 줄 목록 하나로 바꾼다. 갈래 칸은 담은 항목에서 만든다. CSS는 파일 끝에 블록 하나를 덧붙인다.

**Tech Stack:** 바닐라 JS(Mob 확장), style_mobile.css, Express 정적 서빙.

**Spec:** `docs/superpowers/specs/2026-12-02-moabogi-cleanup-design.md`

## Global Constraints
- 전역 함수·변수 금지 — Mob 메서드, 상태는 `state`(새 필드는 core.js에 선언).
- fetchJSON만, 토스트는 한국어, CSS는 변수(`--text-1/--text-2/--border/--surface/--bg/--hl`), 라이트·다크 둘 다, 누를 곳 44px.
- 이모지·Cinzel 영문 코드 뱃지 금지, 문구에 가운뎃점 나열 금지(AI 티).
- JS/CSS 수정 시 `index_mobile.html` `?v=` 와 `sw.js` CACHE_NAME 올리기.
- 수험생 모드 부품(`libTypeTabs`, `wrongAnswerTimeline`)·상세 창·삭제는 그대로.

## Review Focus
- 담은 지식 0개: 빈 안내 한 줄 + 갈래 칸·검색 없이도 깨지지 않을 것.
- 갈래가 하나뿐: 갈래 칸을 아예 안 보일 것(고를 게 없음).
- 검색 결과 0개: "'…' 찾는 글이 없어요" 한 줄, 갈래 칸은 남을 것.
- 날짜 없는 항목(createdAt·date 둘 다 없음): 목록 맨 끝 "날짜 없음" 묶음으로.
- 다크 테마 + 시스템 다크/앱 라이트 조합에서 줄·글자 색 누수 없을 것.

---

### Task 1: 마크업 걷기 + 분기 편지 한 줄

**Files:**
- Modify: `public/index_mobile.html` (모아 보기 영역: `#libViewToolbar`, `#libFilterBar`, `#libAiToggle`·`#libAiPanel`·`#libAiResult`, `#libReviewSection`, `#lifeMoodBar` 삭제; `#libFilterBar` 자리에 `<div class="lib-kinds" id="libKinds" role="tablist" aria-label="갈래"></div>`)
- Modify: `public/js/manage.js` `_renderLetterMonths()`
- Modify: `public/css/style_mobile.css` (끝에 `/* 모아 보기 정리(12-02) */` 블록)

**Interfaces:**
- Produces: `#libKinds` 빈 컨테이너(Task 2가 채움).

- [ ] **Step 1:** 위 요소 삭제, `#libKinds` 추가. `_loadLibraryView`의 `libAiStart`·`libViewToggle`·`libFilterBar` 참조는 이미 가드되어 있음을 확인(콘솔 에러 0).
- [ ] **Step 2:** `_renderLetterMonths()` — 이번 분기는 `<button class="ml-now">` 한 줄(`2026년 4분기 편지` + 작은 글 `이번 분기, 석 달의 기록`), 지난 세 분기는 `<div class="ml-past"><span>지난 편지</span><button>3분기</button>…</div>`. 연도가 바뀌는 분기는 `2025년 4분기`처럼 연도 붙임. 클릭은 그대로 `Mob.openLetter('YYYY-Qn')`.
- [ ] **Step 3:** CSS — `.ml-now`(serif 17px, 위아래 줄, 높이 ≥56px), `.ml-past button`(글자 버튼, 높이 44px), 옛 `.mvw-letter-chips` grid 무력화.
- [ ] **Step 4: 확인** — 로컬 미리보기 모아 보기: 편지 줄 하나 + 지난 편지 세 버튼, 누르면 편지 창 열림, 콘솔 에러 없음.

### Task 2: 배운 것 — 갈래 칸 + 달별 줄 목록

**Files:**
- Modify: `public/js/library.js` (`_loadLibraryView`, `setLibraryFilter`, `_updateLibraryFilterState`, `_applyLibraryFilters`, `_renderLibraryView`, `_renderLibraryList`, `_libListRow`)
- Modify: `public/css/style_mobile.css` (같은 블록)

**Interfaces:**
- Consumes: `#libKinds` (Task 1), `_libCardCat(item).label`.
- Produces: `Mob._renderLibKinds()` — `state.libraryItems`에서 갈래 이름별 개수를 세어 `#libKinds`를 그림(2개 미만이면 비움). `state.libraryFilter`는 `'all'` 또는 갈래 이름(label).

- [ ] **Step 1:** `_renderLibraryView`는 항상 `_renderLibraryList`(보기 전환 제거). `_loadLibraryView`에서 뷰 모드·태그·복습·필터바 초기화 대신 `_renderLibKinds()`.
- [ ] **Step 2:** `_renderLibKinds()` + `setLibraryFilter(label)` — 버튼 `전체 n`, `역사 n`…(개수 많은 순), `aria-selected`로 선택 표시. `_applyLibraryFilters`의 갈래 비교를 `this._libCardCat(item).label === f`로.
- [ ] **Step 3:** `_renderLibraryList(items, searchQ)` — 라이프 제외, 최신순, 달별 묶음 `<section class="ml-month"><h3>2026년 12월<span>n개</span></h3>…</section>`, 줄 `<button class="ml-row" onclick="Mob.openDetailModal(id)"><span class="ml-d">12.02</span><span class="ml-t">제목</span><span class="ml-k">역사</span></button>`. 날짜 없는 항목은 맨 끝 `날짜 없음`. 빈 상태: 담은 게 없으면 "아직 담은 지식이 없어요. 읽기 화면에서 '담기'를 누르면 여기 쌓여요.", 검색 0개면 "'q' 찾는 글이 없어요". 제목·검색어는 이스케이프(`_hmEsc`).
- [ ] **Step 4:** CSS — `.lib-kinds`(가로 스크롤, 글자 탭, 선택은 밑줄+굵게), `.ml-month h3`(serif 16px), `.ml-row`(grid `44px 1fr auto`, 높이 ≥48px, 위 줄), `.ml-k`(12px `--text-2`). 검색창은 지금 것 유지.
- [ ] **Step 5: 확인** — 테스트 계정에 지식 2~3개 담고(역사·지혜): 달 머리, 줄, 갈래 칸(2개 이상일 때만), 갈래 누르면 거르기, 검색 거르기·0개 문구, 줄 누르면 상세 창.

### Task 3: 다녀온 곳 정리 + 버전·배포

**Files:**
- Modify: `public/js/library.js` `_renderLifeTimeline`, `filterLifeMood` 제거
- Modify: `public/css/style_mobile.css`, `public/index_mobile.html` (`?v=`), `public/sw.js`

- [ ] **Step 1:** `_renderLifeTimeline` — 카드의 기분 이모지(`life.mood`)와 `ti` 아이콘 제거, 장소·날씨는 글자로(`서울, 맑음`), 빈 상태 문구 "아직 다녀온 곳이 없어요" + 버튼 "첫 기록 남기기". `filterLifeMood` 삭제, `_loadLifeLibrary`의 mood 파라미터 제거.
- [ ] **Step 2:** 연도 칩 `.mvw-life-year-chip`을 `.lib-kinds`와 같은 글자 탭 모양으로(CSS만).
- [ ] **Step 3:** `?v=` (css, library.js, manage.js) 올리고 sw CACHE_NAME +1. `npm test` 94 통과.
- [ ] **Step 4: 확인** — 라이트·다크 스크린숏(배운 것·다녀온 곳), 콘솔 에러 0.
- [ ] **Step 5:** 커밋 → 배포 `export MSYS_NO_PATHCONV=1; flyctl deploy --remote-only` → 실서버 `library.js?v=` 반영 확인 → 핸드오프 갱신·푸시.
