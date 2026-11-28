# 올해의 이정표 1단계 — 한 해 돌아보기 재구성·세계지도 올해/모든 해 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 연대기 회고 섹션을 "2026년을 돌아보며" / "올해의 이정표"로 바꾸고, 세계지도를 이정표 맨 위로 올려 올해·모든 해를 전환하며, 아래에 여행과 특별한 날을 시간 순으로 보여 준다.

**Architecture:** 데이터·API 변경 없음. `chronicle.js`의 기존 회고 렌더(올해의 결 `~1522`, 올해의 장면 `~1607`, 여행 `tripsOf ~1643`·지도 렌더 `~1676`)를 재배치하고, 이정표 목록·연도 범위 계산은 순수 모듈 `public/lib/milestones.js`로 떼어 `node:test`로 검사한다. 앱 속 보기(발자취)와 PC가 같은 화면.

**Tech Stack:** vanilla JS(chronicle.js IIFE), d3-geo + world-atlas(이미 지연 로드), `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-29-milestones-travel-design.md` (§6, §7-1단계)

## Global Constraints
- 섹션 이름: "{연도}년을 돌아보며", "올해의 이정표"(모든 해 보기일 땐 "지나온 이정표"). 
- 문구 규칙: `no-ai-look`(AI·생성·분석 문구 금지, 가운뎃점 메타·'→'·대문자 라벨 금지), `no-emoji-icons`.
- 앱 속 보기 색은 chronicle.html `#embedStyle`의 토큰을 따른다. 라이트·다크·폰 375px 확인.
- `chronicle.js?v=` 올리기, 앱 쪽 변경 시 `?v=`·sw CACHE_NAME.
- 커밋 꼬리말 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. 배포 전 사용자 확인.

## Review Focus
1. 라이프 기록이 하나도 없는 해 → 지도는 숨기고 "여행이나 특별한 날을 남기면 여기에 이정표가 쌓여요" 한 줄(빈 지도 금지).
2. 모든 해 전환 후 연도 넘기기(‹ ›)를 누르면 → '올해'로 돌아가며 그 해를 보여 준다.
3. 같은 나라를 여러 해 다녀옴 → 모든 해 지도에서 가장 최근 해 진하기, 누르면 해마다 이어서.
4. 글·사진 없는 라이프 기록만 있는 날 → 특별한 날 목록에 넣지 않는다(여행은 사진 없어도 넣는다).
5. 회고 편지 생성 실패/로그아웃 → 섹션은 숫자 한 줄과 이정표만으로도 깨지지 않는다.

---

### Task 1: 이정표 순수 모듈
**Files:** Create `public/lib/milestones.js`, Test `scripts/tests/milestones.test.js`
**Interfaces (Produces):**
- `groupTrips(lifeItems) -> [{code, city[], from, to, items, year}]` — 같은 나라·이틀 이내 한 여행(지금 `tripsOf` 규칙 그대로 옮김)
- `specialDays(items) -> [{date, text, photo}]` — 라이프 기록 중 글(`text`/`myInsight`) 또는 사진이 있는 날, 여행에 든 날 제외
- `timeline(trips, days) -> [{kind:'trip'|'day', date, …}]` 시간 순(최근이 위)
- `yearShade(years:number[], year) -> 0..1` — 모든 해 지도 진하기(최근 해 1, 오래될수록 옅게, 최소 .3)
- 브라우저에서도 쓰도록 `module.exports`와 `window.Milestones` 둘 다(UMD 짧게)
- [ ] 실패 테스트(Review Focus 3·4 포함) → `node --test scripts/tests/milestones.test.js` FAIL → 구현 → `npm test` PASS → 커밋 `feat: 이정표 순수 모듈`

### Task 2: 회고 섹션 재구성 (chronicle.html·chronicle.js)
**Files:** Modify `public/chronicle.html`(회고 섹션 마크업 `~1398-1430`, `<script src="lib/milestones.js">` 추가), `public/js/chronicle.js`(올해의 결 렌더 → "돌아보며", 장면+여행 렌더 → "이정표")
- 마크업: `<h2>{연도}년을 돌아보며</h2>` + 편지(지금 회고 글 자리) + 숫자 한 줄 문장 / `<h2 id="msTitle">올해의 이정표</h2>` + `[올해|모든 해]` 전환(`#msScope`) + `#travelMap` + `#msList`.
- 옛 '올해 쌓은 것' 숫자 칸 → 문장 한 줄("올해 지식 N개를 담고, 생각 N개를 남기고, 나라 N곳을 다녀왔어요."), 옛 `#travelTrips`·장면 목록 → `#msList` 하나.
- 모든 해: 전체 아이템(`state.raw` 등 연도 거르기 전 목록)에서 `groupTrips` → 나라별 가장 최근 해로 `yearShade` 진하기, 나라를 누르면 `#msList`를 그 나라 이정표(해마다)로 거른다.
- [ ] 구현 → 로컬(격리 DATA_DIR, 테스트 계정에 라이프 기록 몇 개 + `life.place`)에서 PC·앱 속 보기(발자취) 라이트·다크 확인, Review Focus 1·2·5 손으로 확인 → 커밋 `feat: 한 해 돌아보기 — 돌아보며·이정표, 세계지도 올해/모든 해`

### Task 3: 마무리
- [ ] `npm test` PASS, 버전 올리기, 사용자에게 스크린샷 → 확인 후 배포 `export MSYS_NO_PATHCONV=1; flyctl deploy --remote-only` → `docs/핸드오프.md` 행 추가·푸시.
- 다음: 2단계 사진 가져오기 계획(설계 §4, 빌더 결정: 서버 `exifr`·`sharp` 권장), 3단계 나라 지도(§5).
