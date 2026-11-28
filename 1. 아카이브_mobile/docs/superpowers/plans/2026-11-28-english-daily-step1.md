# 매일 영어 ① — 라이브러리·읽기·표현 뱅크·배정·알림 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 주제·수준별로 미리 쌓은 영어 라이브러리에서 매일 한 편을 배정해, 영어 전용 화면(오늘·읽기·표현)과 표현 뱅크·도착 알림까지 동작하게 한다.

**Architecture:** 콘텐츠는 로컬 스크립트가 Haiku 5.5 배치로 만들어 `public/data/english_db/` 시드로 커밋하고, 서버는 모자랄 때만 같은 모듈로 보충분을 `DATA_DIR`에 더한다. 배정·검증·연속일 같은 판단은 순수 모듈(`lib/`)에 두고 `node:test`로 검사한다. 화면은 새 뷰 `english` + `js/english.js`.

**Tech Stack:** Node/Express, sql.js 없이 JSON 저장(`lib/jsonStore`), Claude Messages·Batches API(raw https, structured outputs), vanilla JS, `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-28-english-daily-design.md`

## Global Constraints

- 공용 글 생성 비용 월 5,000원 상한(1달러 = 1,400원으로 환산). 첨삭은 별개.
- 생성 모델 `claude-haiku-5-5`, `thinking:{type:'disabled'}`, 샘플링 파라미터·prefill 금지, `output_config:{format:{type:'json_schema', schema}}`. 가격 입력 $0.10·출력 $0.50 /MTok, 배치는 절반.
- 주제 `daily·travel·business·news·culture`(①에서 news는 닫힘), 수준 `B1·B2·C1` = beginner·intermediate·advanced.
- 길이 B1 250–320단어·5–7문단 / B2 350–420·6–8 / C1 400–480·7–9. 표현 10, 내용 확인 3, 챌린지 5, speak 3, 듣기 대사 12–20·빈칸 5·질문 3·표현 3–5.
- 설명 말투는 친근한 반말. 라벨 앞 이모지 금지. 게임식 점수 요소 금지.
- id 형식 `en-{topic}-{level소문자}-{3자리}` 예: `en-travel-b1-001`.
- CLAUDE.md 규칙 전부(전역 금지, fetchJSON, 한국어 토스트, CSS 변수, 44px, 라이트·다크, `toDateStr`/`toLocalDateStr`, `?v=`·CACHE_NAME, `{success…}`, requireAuth, userId 첫 인자 db 함수).
- `/data/english_db/`는 정적 서빙에서 막는다(API로만).
- 커밋 금지: `archive.db`, `.env`, `public/data/dailyFeeds.json`, `참조용 사진/`, 상위 `.claude/launch.json` 임시 변경, `scripts/english/out/`.
- 커밋 꼬리말 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. 뉴스만 골랐거나 뉴스가 섞인 설정(①에서 닫힘) → 뉴스는 건너뛰고 열린 주제에서 배정, 열린 주제가 하나도 없으면 culture. (Task 5 테스트)
2. 요일 지정인데 그 요일 주제가 나중에 선택에서 빠짐 → 고른 주제 중 첫 번째로 대체. (Task 5)
3. 그 조합을 다 읽었고 보충이 막힘(상한) → 다른 고른 주제의 안 읽은 글 → 그것도 없으면 가장 오래전에 읽은 글을 `reused:true`로. (Task 5)
4. 오늘 읽기를 끝낸 뒤 수준·주제를 바꿈 → 오늘 배정 유지, 끝내기 전이면 새로 배정. (Task 5·7)
5. 형광 `match`의 대소문자·따옴표 차이(’ vs ') → 검증과 화면 강조 모두 대소문자 무시·따옴표 정규화로 찾는다. (Task 1·8)

---

### Task 1: 라이브러리 순수 모듈 — 스키마·프롬프트·검증

**Files:**
- Create: `public/lib/englishLibrary.js`
- Test: `scripts/tests/english-library.test.js`

**Interfaces:**
- Produces:
  - `TOPICS` = `{ daily:{ko:'일상', open:true, subtopics:[…]}, travel:{…}, business:{…}, news:{ko:'뉴스', open:false}, culture:{ko:'교양', open:true, subtopics:['소설','에세이','과학','문화']} }`
  - `LEVELS` = `{ B1:{ko:'초급', key:'beginner', words:[250,320], paras:[5,7]}, B2:{…[350,420],[6,8]}, C1:{…[400,480],[7,9]} }`, `levelOf(profileLevel) -> 'B1'|'B2'|'C1'`
  - `curriculumSchema()`, `itemSchema()` — structured outputs용 JSON Schema(모든 object에 `additionalProperties:false`, 개수 제약은 스키마에 넣지 않고 검증에서)
  - `curriculumPrompt({topic, level, count, avoid:[title]}) -> {system, user}` — 결과 `{entries:[{subtopic, title, titleKo, angle}]}`
  - `itemPrompt({topic, level, entry, avoidPhrases:[string]}) -> {system, user}`
  - `validateItem(raw, {id, topic, level}) -> {ok:boolean, item?, errors:[string]}` — 개수·필수 필드 검사, match를 찾지 못한 표현은 `match:''`로 비우고 카드 유지, 찾은 match가 8개 미만이면 `ok:false`
  - `findMatch(paragraphs, match) -> boolean`, `normQuote(s) -> string`, `slugify(phrase) -> string`

- [ ] **Step 1: Write the failing tests**

```js
test('itemSchema는 모든 object에 additionalProperties:false', …walk(schema) every object node has additionalProperties===false);
test('levelOf: beginner→B1, intermediate→B2, advanced→C1, 모르는 값→B2');
test('findMatch: 대소문자·곱은따옴표 무시', () => assert.ok(findMatch([{en:"Let’s Get On The Same Page."}], "let's get on the same page")));
test('validateItem: 표현 10개 중 match 9개 찾으면 ok, 못 찾은 1개는 match:""', …);
test('validateItem: match 7개만 찾으면 ok:false, errors에 "형광"', …);
test('validateItem: 문단 수가 수준 범위를 벗어나면 errors', B1 with 9 paragraphs → ok:false);
test('validateItem: listening lines 12개 미만이면 ok:false', …);
test('slugify: "Be on the same page!" → "be on the same page"');
test('itemPrompt user 문자열에 주제 한국어·수준 단어 범위·avoidPhrases가 들어간다', …);
```

- [ ] **Step 2: Run** `node --test scripts/tests/english-library.test.js` — Expected: FAIL (module not found)
- [ ] **Step 3: Implement** `public/lib/englishLibrary.js` (CommonJS). 프롬프트 system에는 기획서 §2 원칙(자연스러움 최우선·filler 금지·설명은 한국어 반말·회사 예문+일상 예문·반복), 수준별 길이, 듣기는 같은 하위 상황의 다른 장면, 회사 예문은 일반 직장 맥락을 고정 문장으로 넣는다. 샘플 문체 기준은 프로토타입 `sample-reading.json`(intro "목요일은 비즈니스 편이야…" 톤).
- [ ] **Step 4: Run** `npm test` — Expected: 전부 PASS
- [ ] **Step 5: Commit** `feat: 매일 영어 — 라이브러리 스키마·프롬프트·검증 모듈`

### Task 2: Claude 배치·직접 호출 클라이언트

**Files:**
- Create: `public/lib/claudeBatch.js`
- Test: `scripts/tests/claude-batch.test.js`

**Interfaces:**
- Produces:
  - `buildParams({model, system, user, schema, maxTokens}) -> object` — `{model, max_tokens, system, messages:[{role:'user',content:user}], thinking:{type:'disabled'}, output_config:{format:{type:'json_schema', schema}}}`
  - `createBatch(requests:[{custom_id, params}]) -> Promise<{id, processing_status}>` — `POST /v1/messages/batches`
  - `getBatch(id) -> Promise<{id, processing_status, results_url, request_counts}>`
  - `fetchResults(results_url) -> Promise<[{custom_id, ok, text, usage, error}]>` — JSONL
  - `parseResultsJsonl(text) -> [{custom_id, ok, text, usage, error}]` (순수)
  - `sendMessage(params) -> Promise<{ok, text, usage, error}>` — 직접 호출(`/v1/messages`)
  - `costWon(usage, {batch:boolean}) -> number` (Haiku 5.5 가격, 1달러 1,400원)
- 모든 응답은 `res.setEncoding('utf8')`. 헤더 `x-api-key: process.env.ANTHROPIC_API_KEY`, `anthropic-version: 2023-06-01`.

- [ ] **Step 1: Failing tests** — `buildParams`에 thinking disabled·output_config·temperature 없음 / `parseResultsJsonl`이 succeeded·errored 줄을 나눠 text(첫 text 블록)·usage를 꺼냄 / `costWon({input_tokens:1e6, output_tokens:1e6},{batch:true})` = 420.
- [ ] **Step 2: Run** `node --test scripts/tests/claude-batch.test.js` — FAIL
- [ ] **Step 3: Implement**
- [ ] **Step 4: Run** `npm test` — PASS
- [ ] **Step 5: Commit** `feat: 매일 영어 — Claude 배치·직접 호출 클라이언트`

### Task 3: 라이브러리 만들기 스크립트 + 샘플 12편 검토

**Files:**
- Create: `scripts/english/build-library.js`, `scripts/english/review-page.js`
- Output(커밋 안 함): `scripts/english/out/` · 커밋: `public/data/english_db/{topic}-{level}.json`(Task 9)
- Modify: `.gitignore` (`scripts/english/out/`)

**Interfaces:**
- Consumes: Task 1 `TOPICS, LEVELS, curriculumPrompt, curriculumSchema, itemPrompt, itemSchema, validateItem`; Task 2 `buildParams, sendMessage, createBatch, getBatch, fetchResults, costWon`
- CLI:
  - `node scripts/english/build-library.js curriculum [--count 30]` → 열린 4주제 × 3수준 커리큘럼을 직접 호출로 → `out/curriculum/{topic}-{level}.json`
  - `node scripts/english/build-library.js sample` → 조합마다 커리큘럼 1번 항목으로 1편씩(직접 호출, 12개 병렬 3개씩) → 검증 → `out/sample/{id}.json`, 총 비용 출력
  - `node scripts/english/build-library.js batch` → 커리큘럼 전체를 배치 제출, `out/batch.json`에 id 저장
  - `node scripts/english/build-library.js collect` → 배치 결과 받아 검증, 실패분은 직접 호출로 한 번 재생성 → `public/data/english_db/{topic}-{level}.json`
  - `node scripts/english/review-page.js out/sample` → 읽기 화면 모양의 검토용 HTML 한 장(`out/sample-review.html`, 조합 탭·번역 펼치기·표현 카드·듣기 대본)
- `.env`는 `dotenv`로 읽고 키 값은 출력하지 않는다.

- [ ] **Step 1: Run** `node scripts/english/build-library.js curriculum --count 30` — Expected: 12개 파일, 각 30항목, 제목 중복 없음(스크립트가 검사해 출력)
- [ ] **Step 2: Run** `node scripts/english/build-library.js sample` — Expected: 12편 `ok`, 비용 합계 100원 미만 출력
- [ ] **Step 3: Run** `node scripts/english/review-page.js scripts/english/out/sample` → 브라우저 창에서 라이트·폰 폭 확인 후 사용자에게 보낸다
- [ ] **Step 4: 사용자 검토** — 글맛·수준 차이·표현 선택·반말 톤 피드백을 받아 Task 1 프롬프트를 고치고 Step 2–3 반복. **승인 전에는 Task 9(전체 생성) 금지**
- [ ] **Step 5: Commit** `feat: 매일 영어 — 라이브러리 생성 스크립트·샘플 검토 페이지`(out/ 제외)

### Task 4: 라이브러리 저장 계층 + 정적 차단

**Files:**
- Create: `public/db/englishLibrary.js`
- Modify: `public/server.js` (express.static 앞에 `/data/english_db` 404 미들웨어)
- Test: `scripts/tests/english-library-db.test.js`

**Interfaces:**
- Produces: `listCombo(topic, level) -> item[]`(시드 + `DATA_DIR/english_extra/{topic}-{level}.json`, 메모리 캐시) · `getItem(id) -> item|null` · `appendExtra(topic, level, items) -> number`(id 이어 붙이기, 캐시 무효화) · `nextId(topic, level) -> string`
- [ ] **Step 1: Failing tests** — 임시 `DATA_DIR`·임시 시드 폴더(모듈이 `ENGLISH_DB_DIR` env를 존중)로: 시드 2 + extra 1 → `listCombo` 3개 순서 유지 / `appendExtra` 뒤 `nextId`가 `-004` / `getItem` 없는 id → null
- [ ] **Step 2–4:** 실행 FAIL → 구현 → `npm test` PASS. 로컬 서버에서 `curl -s -o /dev/null -w "%{http_code}" localhost:3000/data/english_db/daily-b1.json` = 404
- [ ] **Step 5: Commit** `feat: 매일 영어 — 라이브러리 저장 계층, 정적 노출 차단`

### Task 5: 배정·연속일·보충·예산 판단 (순수)

**Files:**
- Create: `public/lib/englishPlan.js`
- Test: `scripts/tests/english-plan.test.js`

**Interfaces:**
- Produces:
  - `todayTopic(profile, date:'YYYY-MM-DD', lastTopic:string|null, rnd=Math.random) -> topic` — 열린 주제만, random은 둘 이상이면 lastTopic 제외, weekday는 `profile.weekday[mon..sun]`(빠진 주제면 고른 것 중 첫째), 열린 게 없으면 `culture`
  - `pickItem(comboItems, otherItems, read:{[id]:date}) -> {item, reused:boolean}|null` — Review Focus 3 순서
  - `shouldReassign(assigned, completedToday) -> boolean` — Review Focus 4
  - `streak(completed:{[date]:{…}}, today) -> number` — 오늘 안 했으면 어제부터 셈, 하루 비면 끊김
  - `refillNeeds(profiles, readByUser, comboSizes, today) -> [{topic, level}]` — 최근 7일 연 사람 중 안 읽은 글 7편 미만인 조합
  - `budgetLeft(monthUsageWon, cap=5000) -> number`
- [ ] **Step 1: Failing tests** — Review Focus 1–4 각 1개 + `streak`(오늘 함·어제까지 3일 → 4 / 오늘 안 함 → 3 / 그제 빔 → 1) + `refillNeeds`(최근 열지 않은 사람 무시) + random에서 `rnd=()=>0`일 때 결정적 결과
- [ ] **Step 2–4:** FAIL → 구현 → `npm test` PASS
- [ ] **Step 5: Commit** `feat: 매일 영어 — 배정·연속일·보충 판단`

### Task 6: 사용자 기록 계층

**Files:**
- Create: `public/db/englishUser.js` (`DATA_DIR/english_users.json`)
- Delete use of: `public/db/englishGoals.js` (첫 `getProfile` 때 `english_goals.json`의 goal을 옮겨 오는 함수 `migrateGoal`만 남기고 모듈 제거, 테스트 파일 `english-daily.test.js`의 englishGoals 부분 정리)
- Test: `scripts/tests/english-user.test.js`

**Interfaces:**
- Produces (모두 userId 첫 인자):
  - `getProfile(userId) -> profile|null` · `setProfile(userId, patch) -> profile`
  - `getAssigned(userId, date) -> {itemId, topic, reused}|null` · `setAssigned(userId, date, a)` · `lastTopic(userId, beforeDate) -> topic|null`
  - `markRead(userId, itemId, date)` · `readMap(userId) -> {[id]:date}`
  - `setDone(userId, date, part:'reading'|'listening'|'writing')` · `completed(userId) -> {[date]:{…}}`
  - `addToBank(userId, expressions:[{phrase, meaning, example}], source, date) -> number(새로 들어간 수)` · `listBank(userId, {status, confused, q}) -> entry[]` · `setBankState(userId, slug, {status?, confused?}) -> entry|null`(mastered면 confused=false) · `confusedCount(userId)`
  - `profilesWithEnglish() -> [{userId, profile, lastOpen}]` · `touch(userId, date)`
- 프로필 기본값: `{level:'intermediate', topics:['daily','travel','business','culture'], mode:'random', weekday:{mon:'business',tue:'daily',wed:'travel',thu:'business',fri:'culture',sat:'daily',sun:'culture'}, notifyTime:'18:00', goalText:'', tier:'basic'}`
- [ ] **Step 1: Failing tests** — 임시 DATA_DIR: 유저 A·B 격리 / 같은 표현 두 번 넣으면 1개, seenDates 2 / mastered 설정 시 confused false / 옛 `english_goals.json` goal이 프로필로 옮겨짐(text→goalText, level·tier 유지)
- [ ] **Step 2–4:** FAIL → 구현 → `npm test` PASS
- [ ] **Step 5: Commit** `feat: 매일 영어 — 사용자 기록 계층(프로필·배정·뱅크·진행)`

### Task 7: API·알림·보충·예산 (server.js)

**Files:**
- Modify: `public/server.js` — 목표형 영어 라우트 블록(`/api/english/goal`·`/api/english/daily`) 교체, `sendPushToAll` 옆에 `sendPushToUser`, `runScheduler` 끝에 `runEnglishJobs(now, today)`
- Create: `public/db/englishUsage.js` (`DATA_DIR/english_usage.json`: `addUsage(month, won)`·`monthWon(month)`)

**Interfaces:**
- Consumes: Task 1·2·4·5·6 전부
- Routes(설계서 §7): `GET /api/english/today` · `POST /api/english/profile` · `GET /api/english/archive` · `GET /api/english/item/:id`(내 배정 이력에 있는 id만, 아니면 404) · `POST /api/english/progress` · `GET /api/english/bank` · `POST /api/english/bank/:slug`
- `today`: 프로필 없으면 `{success:true, needProfile:true, topics, levels}`. 배정이 없거나 `shouldReassign`면 `todayTopic`→`pickItem`→`setAssigned`·`touch`. 응답 `{success, profile, date, topic, item:{id,title,titleKo,subtopic,reading}, done, streak, confused, reused}` (듣기는 ③까지 응답에서 뺀다). 읽기를 처음 내줄 때 `addToBank(reading.expressions→{phrase, meaning, example:work}, 'reading')`·`markRead`.
- `profile` 검증: level∈LEVELS key, topics ⊂ TOPICS 키(1개 이상), mode∈{random,weekday}, weekday 7요일 모두 topics 안, notifyTime `^([01]\d|2[0-3]):[03]0$`, goalText ≤300, tier∈TIERS. 실패 400 한국어.
- `runEnglishJobs`: ① 03:00 슬롯: `refillNeeds` → 예산 남으면 조합별 14편 배치 제출(진행 중 id는 `DATA_DIR/english_extra/_pending.json`) ② 매 슬롯: 진행 중 배치 확인 → 끝나면 검증·`appendExtra`·`addUsage` ③ 각 프로필 `notifyTime` 슬롯·`_lastPushDate!==today`: 배정 확정 후 `sendPushToUser(userId, {title:'오늘의 영어가 왔어', body: title, url:'/index_mobile.html?view=english', tag:'english-'+today})`
- [ ] **Step 1:** 라우트 구현 후 로컬 서버(테스트 계정)에서 curl: 프로필 없음 → needProfile / 잘못된 notifyTime → 400 / 저장 후 today → item 있음 / 같은 날 두 번 → 같은 item / 다른 유저 배정 id로 item 조회 → 404
- [ ] **Step 2:** `npm test` PASS, 서버 로그에 오류 없음
- [ ] **Step 3: Commit** `feat: 매일 영어 — API·사람별 알림·자동 보충·월 상한`

### Task 8: 영어 화면 (오늘·읽기·표현·설정)

**Files:**
- Create: `public/js/english.js`
- Modify: `public/js/core.js`(VIEW_CONFIG `english:{el:'viewEnglish', tabsVisible:false, title:'영어', showHeaderActions:false}`, `state.english:{data:null, tab:'today', bank:null, archive:null}`), `public/js/home.js`(`switchView`에서 english 로드, 홈 링크 줄에 오늘의 영어 링크 — 배달 미리보기 유무 무관 work 모드, `?view=english` 진입), `public/js/manage.js`(목표형 영어 블록·관련 메서드 제거 → 링크 한 줄), `public/index_mobile.html`(`#viewEnglish`, `#engGoalBlock`·`#engView` 제거, `js/english.js` 스크립트, `?v=` 올림), `public/css/style_mobile.css`(`.mvw-en-*`), `public/sw.js` CACHE_NAME +1
- 홈의 지식 지도 링크 문구 "분야별 단계 길과 보스전" → "분야별 단계 길 — 어디까지 왔나"(보스 숨김과 맞춤)

**Interfaces:**
- Consumes: Task 7 API
- Mob 메서드: `loadEnglish()` · `_enTabs(tab)` · `_enTodayHTML(d)` · `_enReadingHTML(item)` · `_enCardHTML(x, i)` · `enToggleKo(i|'all')` · `enGoCard(i)` · `enReveal(kind, i)` · `enSpeakPara(i)` · `enBankSet(slug, patch)` · `_enBankHTML(list)` · `enBankFilter(f)` · `openEnSettings()` · `_enSettingsHTML(p, meta)` · `saveEnSettings()` · `enDone(part)`
- 형광: 문단 HTML을 이스케이프한 뒤 `match`를 대소문자 무시·따옴표 정규화로 찾아 `<mark data-i>`로 감싼다(Review Focus 5).
- 처음 열 때(needProfile): 설정 한 장(수준·주제·받는 방식) → 저장 → 오늘.
- 뉴스 칩: 비활성 + "곧 열려요".

- [ ] **Step 1:** 구현 후 로컬 미리보기(폰 폭 375): 첫 설정 → 오늘 → 읽기(번역 펼치기, 형광 누르면 카드로 스크롤, 답 가리기, 문단 듣기) → 다 읽었어 → 오늘에 완료 표시 → 표현 탭에 10개, 헷갈려요/익혔어요 필터 → 설정에서 요일 지정 저장
- [ ] **Step 2:** 라이트·다크 각각 스크린샷, 콘솔 오류 0
- [ ] **Step 3: Commit** `feat: 매일 영어 — 영어 화면(오늘·읽기·표현·설정)`

### Task 9: 전체 라이브러리 생성 → 배포 → 핸드오프

- [ ] **Step 1:** (샘플 승인 후) `node scripts/english/build-library.js batch` → 끝나면 `collect` — Expected: 12파일 × 30편, 검증 실패 0, 비용 합계 출력(2,000원 미만)
- [ ] **Step 2:** `npm test` PASS · 로컬에서 Task 8 흐름 재확인
- [ ] **Step 3: Commit** `feat: 매일 영어 — 라이브러리 360편`
- [ ] **Step 4:** 배포 `export MSYS_NO_PATHCONV=1; flyctl deploy --remote-only` → 실서버: `/api/english/today` 비로그인 401, `/data/english_db/daily-b1.json` 404, `js/english.js?v=` 서빙
- [ ] **Step 5:** `docs/핸드오프.md` 행 추가·푸시, 메모리 `product-thesis` 갱신
