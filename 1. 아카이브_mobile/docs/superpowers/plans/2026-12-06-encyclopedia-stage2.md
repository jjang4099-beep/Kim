# 나의 백과사전 2단계 — 수문장 앞에 서기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 과정(섬)을 다 읽으면 지식 지도에서 수문장 앞에 서서 되새김 카드 2~3장을 지나고, 과정마다의 '내 생각' 물음에 한 줄로 답한다. 답은 백과사전의 과정 항목(내 언어)이 되고 분기·연말 편지 인용 후보가 된다.

**Architecture:** 물음은 `course_db/catalog.json`의 `courses[id].ask`. 답은 1단계 저장소(`db/encyclopedia.js`)에 `setAnswer`로. `lib/encyclopedia.js`가 답이 있는 과정을 과정 항목으로 엮고, `lib/monthlyLetter.js`가 답을 인용 후보로 받는다. 서버는 답 저장 API와 장면용 과정 카드 API, `/api/courses`에 물음·내 답을 얹는다. 앱은 `ency.js`의 장면 함수를 지식 지도 과정 줄(`kmap.js _kmCoursesHTML`)에서 연다.

**Tech Stack:** Node(Express), vanilla JS(Mob), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-06-encyclopedia-design.md` §6.4(answer API), §6.5(되새김), §6.7(수문장 앞에 서기)

## Global Constraints

- 1단계 계획의 Global Constraints 전부(CLAUDE.md, `?v=`·`CACHE_NAME`, 문구 규칙, 퀴즈 느낌 금지).
- 물음은 정답이 없는 '내 생각' 물음, 해요체, 한 문장(최대 80자), 물음표로 끝남.
- 답 길이 1~200자(앞뒤 공백 뗀 뒤). 과정마다 하나, 고쳐 쓰면 덮어씀.
- 장면 순서: 수문장 그림·이름 → 되새김 카드(그 과정 편 중 핵심 한 줄이 있는 첫·가운데·끝, 최대 3장) → 물음 → 한 줄 입력 → [남기기]. 카드는 1단계 되새김과 같은 방식(15초 안내 + 바로 확인하기, 감점 없음).
- 남긴 뒤 토스트: `남겼어요. 백과사전에 들어갔어요`. 실패 토스트: `남기지 못했어요. 다시 해 주세요`.
- 과정 항목: 표제어 = 과정 이름, 분야 = 그 과정의 분야, 갈래 = 과정 이름, 핵심 한 줄 = 물음, 내 언어 = 답, 발견일 = 답한 날, 갈래 맨 위(order −1), kind `course`. 과정 항목에는 되새김 버튼을 두지 않는다(물음은 떠올릴 대상이 아님).

## Review Focus

1. **과정을 다 읽지 않았는데 answer API를 부름** → 400 `{ success:false, error:'이 길을 다 읽으면 수문장을 만날 수 있어요' }`. (Task 4 확인)
2. **빈 답·공백만·201자** → 400, 앞뒤 공백은 떼고 저장. (Task 2 테스트)
3. **이미 답한 과정에서 다시 서기** → 내 답이 입력칸에 채워진 채 열리고, 남기면 덮어씀(항목 하나). (Task 2·3 테스트, Task 5 확인)
4. **핵심 한 줄이 있는 편이 하나도 없는 과정** → 카드 없이 바로 물음으로. (Task 4 카드 API, Task 5 확인)
5. **장면 도중 시트를 닫음** → 되새김 타이머는 기록 없이 멈추고, 쓰던 답은 저장되지 않음. (Task 5 확인)

---

### Task 1: 물음 22개

**Files:** Modify `public/data/course_db/catalog.json`(courses[id].ask), Test `scripts/tests/course-asks.test.js`

- [ ] **Step 1: 실패 테스트** — 모든 시리즈(`deep_layers/*.json`의 series id)가 `catalog.courses[id].ask`를 갖고, 비어 있지 않고 80자 이하이며 `?`로 끝난다.
- [ ] **Step 2:** `node --test scripts/tests/course-asks.test.js` → FAIL
- [ ] **Step 3:** 물음 22개를 catalog에 넣는다(사용자 확인용 목록은 마지막 보고에 함께).
- [ ] **Step 4:** PASS → **Step 5: 커밋** `content: 과정마다 수문장의 한 줄 물음 22개`

### Task 2: 저장 — 답

**Files:** Modify `public/db/encyclopedia.js`, Test `scripts/tests/encyclopedia-store.test.js`

**Interfaces:** Produces `setAnswer(userId, courseId, text, date) -> { text, date, updatedAt } | null` (텍스트는 trim, 1~200자 아니면 null, courseId는 `/^[\w-]{1,40}$/`)

- [ ] **Step 1: 실패 테스트** — 저장·덮어쓰기(같은 과정 두 번 → 마지막 text, date는 처음 답한 날 유지, updatedAt 갱신), 유저 격리, `'   '`·201자 → null, 앞뒤 공백 제거.
- [ ] **Step 2:** FAIL 확인 → **Step 3:** 구현 → **Step 4:** PASS → **Step 5: 커밋** `feat: 백과사전 저장소 — 수문장 답`

### Task 3: 순수 모듈 — 과정 항목·편지 인용

**Files:** Modify `public/lib/encyclopedia.js`, `public/lib/monthlyLetter.js`; Test `scripts/tests/encyclopedia.test.js`, `scripts/tests/monthly-letter.test.js`

**Interfaces:**
- `collectEntries({ …, courses, answers })` — `courses: { [courseId]: { title, field, branchOrder, ask } }`, `answers: { [courseId]: { text, date } }` → 답이 있는 과정마다 `{ id: 'course:<courseId>', word: title, field, branch: title, branchOrder, order: -1, kind: 'course', first: answer.date, core: ask, mine: { text, count: 1, itemId: null }, depth: 3 }`
- `letterFacts({ …, extraQuotes })` — `extraQuotes: [{ text, title, date }]`를 기간 안의 것만 내 생각 인용 후보에 섞어 최근순 3개(지금 규칙 그대로).

- [ ] **Step 1: 실패 테스트** — 답한 과정은 과정 항목(위 모양), 답 없는 과정은 없음, 같은 과정 답은 항목 하나; 편지: 기간 안 extraQuotes는 quotes에 들어가고 기간 밖은 빠짐.
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** `npm test` PASS → **Step 5: 커밋** `feat: 백과사전 과정 항목·편지 인용에 수문장 답`

### Task 4: 서버 — 답 저장·장면 카드·과정에 물음 얹기·편지

**Files:** Modify `public/server.js`

**Interfaces (Produces):**
- `GET /api/courses` 응답의 각 과정에 `ask`(문자열)와 `answer`(`{ text, date } | null`, 로그인 유저 것) 추가.
- `GET /api/encyclopedia/course/:courseId` → `{ success, course:{ id, title, field, ask, done, total }, guardian:{ kind, name }, cards:[{ id, word, core, mine:boolean }], answer }` — cards는 그 과정 편 중 핵심 한 줄이 있는 것의 첫·가운데·끝(중복 없이 최대 3), `mine` = 내 백과사전 항목에 있는지(있을 때만 되새김 기록).
- `POST /api/encyclopedia/answer/:courseId` `{ text }` → 과정을 다 읽었을 때만(**완주 판정은 `/api/courses`와 같은 `buildCourses`의 done === total** — 지도 화면과 어긋나지 않게), 아니면 400 Review Focus 1 문구. 성공 `{ success:true, answer }`.
- `buildEncyclopedia`가 `courses`(시리즈 id → title·분야·branchOrder·ask)와 `answers`를 `collectEntries`에 넘김.
- `/api/letter/:period`가 그 유저의 답을 `extraQuotes`로(`title` = 과정 이름).

- [ ] **Step 1~3:** 구현 → `node --check`·`npm test` PASS.
- [ ] **Step 4: 확인** — 로컬(임시 DATA_DIR에 로컬 배달 이력 사본, 3110): 테스트 계정으로 다 읽은 과정 하나에 카드 API → cards 1~3장, answer POST(다 읽은 과정 200 / 안 읽은 과정 400 / 빈 답 400), 다시 `GET /api/encyclopedia?year=all` → 과정 항목 `course:<id>`가 그 분야 갈래 맨 위.
- [ ] **Step 5: 커밋** `feat: 수문장 답 API·장면 카드·과정 물음`

### Task 5: 앱 — 수문장 앞에 서기

**Files:** Modify `public/js/ency.js`(장면), `public/js/kmap.js`(`_kmCoursesHTML`: 다 읽은 과정 줄에 [수문장 앞에 서기] 또는 답이 있으면 [내 답 보기]), `public/js/core.js`(state `encyScene: null`), `public/css/style_mobile.css`, `public/index_mobile.html`(`?v=`), `public/sw.js`

**Interfaces (Produces):** `Mob.encyGuardOpen(courseId)`, `Mob.encyGuardNext()`, `Mob.encyGuardSave()`. `_encyFind`는 `state.encyScene.cards`도 찾는다(카드 되새김에 1단계 `encyRecall/encyReveal` 재사용). 과정 항목(kind `course`)은 항목 시트에서 되새김 버튼을 숨기고 "수문장의 물음" 라벨로 물음을 보인다.

- [ ] **Step 1:** 장면 — 시트(`_dySheet`, 라벨 '수문장 앞에서'): 분야 수문장 그림(`_kmArtSVG('guardian', kind, …)`) + "{과정 이름}, {total}편을 다 지나왔어요" → 카드 한 장씩(표제어 + [떠올리기] → 1단계 되새김 → [다음]) → 물음(형광펜) + `<textarea maxlength="200">`(이미 답이 있으면 채움) + 남은 글자 수 + [남기기]. 카드가 없으면 바로 물음.
- [ ] **Step 2:** 남기기 → `POST answer` → 성공 토스트, `state.courses`의 그 과정 `answer` 갱신, 백과사전 다음 열람 때 반영, 시트 닫기 / 실패 토스트.
- [ ] **Step 3: 확인** — 로컬 375px 라이트·다크: 다 읽은 과정 줄에서 장면 열기·카드 넘기기·남기기·다시 열면 내 답 채움·도중 닫기·백과사전 과정 항목(되새김 버튼 없음)·콘솔 오류 없음.
- [ ] **Step 4: 커밋** `feat: 지식 지도 수문장 앞에 서기 — 되새김 카드와 한 줄 물음`

### Task 6: 마무리

- [ ] 물음 22개 목록을 사용자에게 보이고 고칠 것 반영 → 버전 확인 → 배포 → 운영 401 확인 → 핸드오프(3단계 공유가 다음)·Gemini 폴더 동기화.
