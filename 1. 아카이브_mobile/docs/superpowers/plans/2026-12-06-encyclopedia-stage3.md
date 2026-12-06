# 나의 백과사전 3단계 — 공유 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 내 백과사전을 추측할 수 없는 링크로 로그인 없이 보여 준다. 보이는 것은 표지 숫자·내가 공개로 켠 문장 중 대표 최대 5개·표제어 목록뿐이고, 비공개 문장은 서버 응답에 아예 없다.

**Architecture:** 순수 함수 `shareView`(lib/encyclopedia.js)가 공유용 객체만 만든다(테스트로 비공개 차단을 못 박음). 저장소(db/encyclopedia.js)에 공개·대표 토글과 토큰 발급·삭제·조회를 더한다. 서버는 로그인 라우트 3개(토글·링크 만들기·끄기)와 공개 라우트 2개(`GET /api/share/:token`, `GET /share/:token` 정적 페이지)를 둔다. 앱은 항목 시트에 토글, 백과사전 위에 [공유] 시트.

**Tech Stack:** Node(Express, crypto), vanilla JS, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-06-encyclopedia-design.md` §6.6, §2(공유 A·공유 안전)

## Global Constraints

- 1·2단계 Global Constraints 전부.
- 토큰: `crypto.randomBytes(16).toString('base64url')`(22자). 링크는 유저당 하나, 새로 만들면 옛 링크 즉시 끊김. 공개 조회는 토큰 형식(`/^[A-Za-z0-9_-]{16,64}$/`)이 아니면 바로 404.
- 공개 라우트는 `PUBLIC_API_PATHS` 옆에 접두 예외 `/api/share/` 하나만 추가. 그 핸들러는 토큰으로만 소유자를 찾는다.
- `shareView` 출력에 들어가는 것만: `year`, `counts{entries,recalled,mine}`, `depth{1,2,3}`, `fields[{label,count}]`, `quotes[{word,field,text}]`(featured ∩ public, 최대 5), `headwords[{word,field,branch,depth}]`. **id·핵심 한 줄·날짜·이메일·userId·비공개 문장·여행권은 없음.**
- 대표 문장은 public인 것만, 최대 5개(넘으면 저장소가 거절, 토스트 `대표 문장은 5개까지예요`). public을 끄면 대표에서도 빠짐. 내 문장이 없는 항목은 토글 불가(400).
- 없는·끊긴 토큰: 404 `{ success:false, error:'공유가 꺼졌거나 없는 링크예요' }`, 공유 페이지는 같은 문구를 보여 준다.
- 공유 페이지(`public/share.html`): 로그인 없이, `<meta name="robots" content="noindex">`, 앱 토큰(종이 #F3F5F2·잉크 #1E2B3A·형광펜 #EDE36A·Hahmlet/Pretendard), 파르테논 메인 그림 표지, 라이트·다크(`prefers-color-scheme`), 375px. 앱 소개는 맨 아래 한 줄: "아카이브 — 매일 한 편씩 받아 읽고, 나의 역사로 쌓아 가는 수첩".
- 문구: 시트 제목 "백과사전 공유", 버튼 `공유 링크 만들기` / `링크 복사` / `새 링크로 바꾸기` / `공유 끄기`, 토스트 `링크를 복사했어요` / `공유를 껐어요` / `새 링크를 만들었어요. 예전 링크는 이제 열리지 않아요`. 항목 시트 토글 `공유할 때 보이기` / `대표 문장으로`.

## Review Focus

1. **비공개 문장 유출** — 공개 응답 JSON 어디에도 public이 아닌 문장이 없어야 한다. (Task 1 테스트: 응답 문자열 검사)
2. **링크를 새로 만든 뒤 옛 링크** → 404. (Task 2 테스트, Task 3 확인)
3. **공유를 끈 뒤** → 404, 다시 만들면 새 토큰. (Task 2·3)
4. **대표 6번째** → 거절·토스트, public 끄면 대표에서도 빠짐. (Task 2 테스트, Task 4 확인)
5. **로그아웃 상태로 공유 페이지 열기** → 정상 표시(쿠키 불필요), 다른 /api/*는 여전히 401. (Task 3 확인)

---

### Task 1: `shareView` (순수)

**Files:** Modify `public/lib/encyclopedia.js`, Test `scripts/tests/encyclopedia.test.js`

**Interfaces:** `shareView(entries, { public, featured }, year) -> 위 모양` — `entries`는 이미 그 해로 거른 항목(collectEntries 결과 + 필요하면 filterYear). `field` 라벨은 FIELDS에서.

- [ ] **Step 1: 실패 테스트** — (a) 비공개 문장(`'아무도 몰라야 할 문장'`)을 가진 항목·public이지만 대표 아닌 항목·대표지만 public 아닌 항목이 섞인 입력 → `JSON.stringify(out)`에 비공개·비대표 문장이 없음, 대표∩공개만 quotes (b) featured 6개(전부 public) → quotes 5개 (c) 출력 키가 정확히 `year,counts,depth,fields,quotes,headwords`, headwords 원소 키가 `word,field,branch,depth`(id·core 없음).
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** PASS → **Step 5: 커밋** `feat: 백과사전 공유 보기 — 비공개 문장은 아예 빼는 shareView`

### Task 2: 저장소 — 공개·대표·링크

**Files:** Modify `public/db/encyclopedia.js`, Test `scripts/tests/encyclopedia-store.test.js`

**Interfaces:** `setPublic(userId, entryId, on) -> boolean`, `setFeatured(userId, entryId, on) -> { ok, reason? }`(`reason: 'not-public' | 'max'`), `createShare(userId, year) -> { token, year, createdAt }`, `deleteShare(userId) -> void`, `findShareOwner(token) -> { userId, year } | null`.

- [ ] **Step 1: 실패 테스트** — public 끄면 featured에서도 빠짐; public 아닌 항목 대표 → `{ok:false, reason:'not-public'}`; 6번째 대표 → `'max'`; createShare 두 번 → 토큰 다름, 옛 토큰 findShareOwner null, 새 토큰 → {userId, year}; deleteShare 뒤 null; 토큰 22자 base64url.
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** PASS → **Step 5: 커밋** `feat: 백과사전 저장소 — 공개·대표 문장·공유 링크`

### Task 3: 서버 — 로그인 라우트 3개 + 공개 라우트 2개

**Files:** Modify `public/server.js`

**Interfaces (Produces):**
- `GET /api/encyclopedia` 응답에 `share: { url, year } | null`, 항목마다 `public`(bool)·`featured`(bool) 추가.
- `PATCH /api/encyclopedia/entry/:entryId` `{ public?, featured? }` — 내 항목이고 내 문장(mine)이 있을 때만. 대표 거절은 400 `대표 문장은 5개까지예요` / `공유할 때 보이기를 먼저 켜 주세요`. 성공 `{ success, public, featured }`.
- `POST /api/encyclopedia/share` `{ year }`(`YYYY`|`all`) → `{ success, url:'/share/<토큰>', year }`; `DELETE /api/encyclopedia/share` → `{ success }`.
- `GET /api/share/:token`(공개) → `{ success:true, ...shareView }` — 소유자의 `buildEncyclopedia`와 같은 항목(mode PROFESSIONAL, 공유 연도)으로.
- `GET /share/:token` → `public/share.html`.

- [ ] **Step 1~3:** 구현 → `node --check`·`npm test` PASS.
- [ ] **Step 4: 확인** — 로컬(임시 데이터, 3112): 내 문장 있는 항목 public·featured → 링크 만들기 → 쿠키 없이 `GET /api/share/<토큰>` 200, 응답에 public 아닌 내 문장이 없음(문자열 검사) → 링크 새로 만들기 → 옛 토큰 404 → 끄기 → 새 토큰도 404 → 잘못된 형식 토큰 404 → 쿠키 없이 `/api/encyclopedia` 401 → `GET /share/<토큰>` 200 HTML.
- [ ] **Step 5: 커밋** `feat: 백과사전 공유 API — 토큰 링크·서버단 비공개 필터`

### Task 4: 앱 — 항목 토글·공유 시트·공유 페이지

**Files:** Modify `public/js/ency.js`, `public/css/style_mobile.css`, `public/index_mobile.html`(`?v=`), `public/sw.js`; Create `public/share.html`

**Interfaces (Produces):** `Mob.encyTogglePublic(id)`, `Mob.encyToggleFeatured(id)`, `Mob.encyShareOpen()`, `Mob.encyShareCreate()`, `Mob.encyShareCopy()`, `Mob.encyShareOff()`.

- [ ] **Step 1:** 항목 시트 — 내 문장이 있으면 그 아래 `공유할 때 보이기`·`대표 문장으로` 토글 버튼(aria-pressed, 44px). 대표는 public일 때만 누를 수 있음.
- [ ] **Step 2:** 백과사전 위 연도 옆 [공유] → 시트: 링크 없으면 설명 한 줄("내가 켠 문장만 보여요. 나머지 내 말은 보이지 않아요") + 지금 공개 n개·대표 n개 + `공유 링크 만들기`(지금 고른 연도) / 있으면 주소(전체 URL) + `링크 복사`(navigator.clipboard, 안 되면 주소 선택) + `새 링크로 바꾸기` + `공유 끄기`.
- [ ] **Step 3:** `public/share.html` — 주소에서 토큰을 읽어 `/api/share/<토큰>` → 표지(파르테논 메인 그림 인라인 SVG + "나의 {year}년 백과사전"(all이면 "나의 백과사전") + 숫자 한 줄) → 대표 문장(형광펜, 표제어·분야) → 분야별 표제어 목록(깊이 3칸) → 맨 아래 한 줄. 404면 안내 문구.
- [ ] **Step 4: 확인** — 로컬 375px 라이트·다크: 토글·대표 6번째 거절·공유 시트 세 상태·복사·새 링크·끄기, 로그아웃(다른 탭 쿠키 없음)으로 공유 페이지 열기, 콘솔 오류 없음.
- [ ] **Step 5: 커밋** `feat: 백과사전 공유 — 항목 토글·공유 시트·공유 페이지`

### Task 5: 마무리

- [ ] 자체 최종 검토(Review Focus 1 다시 확인) → 배포 → 운영에서 쿠키 없이 잘못된 토큰 404·`/api/encyclopedia` 401 → 핸드오프·메모리·Gemini 폴더 동기화.
