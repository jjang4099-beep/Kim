# 나의 백과사전 1단계 — 지식권·저장·되새김·여행권 뼈대 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 발자취의 '모아 보기'를 '백과사전'으로 바꿔, 내가 만난 지식을 분야›갈래›표제어로 펼치고(깊이 3칸·검색·내 언어만), 항목마다 15초 되새김을 기록하며, 여행권(나라별·그 밖의 하루) 뼈대를 둔다.

**Architecture:** 순수 모듈 `public/lib/encyclopedia.js`(node 테스트)가 항목을 엮고, `public/db/encyclopedia.js`(userId 격리 JSON 저장)가 되새김을 저장하며, `server.js`가 원천(배달 이력·콘텐츠·내 기록·영어 bank·지식 지도 연결)을 정규화해 모듈에 넘긴다. 앱은 새 Mob 확장 파일 `public/js/ency.js`가 그린다. 직장인 모드에서만 백과사전, 수험생 모드는 옛 모아 보기 그대로.

**Tech Stack:** Node(Express, sql.js), vanilla JS(Mob 네임스페이스), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-06-encyclopedia-design.md` (§6.1~6.5, 6.8, 6.9, §9 — 1단계 범위만. 수문장 답·공유는 2·3단계)

## Global Constraints

- CLAUDE.md: 새 전역 금지(함수는 `Mob`, 상태는 `core.js`의 `state`), API는 `fetchJSON`, 토스트 한국어 해요체, CSS 변수만(라이트·다크 둘 다, prefers 누수 막기), 누르는 곳 44px, 날짜 키 `toDateStr`/`toLocalDateStr`.
- CSS·JS를 고치면 `index_mobile.html`의 `?v=` +1, `public/sw.js` `CACHE_NAME` +1.
- 모든 `/api/*`는 `requireAuth`. 유저 데이터는 `req.userId` + `public/db/*.js`만(첫 인자 userId).
- 문구: `no-ai-look`(AI·분석 문구, 가운뎃점 메타 남발, 버튼 끝 '→', 대문자 라벨 금지), `no-emoji-icons`, 퀴즈 느낌 금지(점수·정답률·틀림·연속 기록 없음).
- 분야 순서·이름: `history 역사 → economy 경제 → science 과학 → mech 기계공학 → elec 전기공학 → wisdom 지혜 → english 영어 → library 내 서재`. 지혜 갈래: `idiom 고사성어 · insight 인사이트 · classic 고전`. 시리즈 밖 역사 갈래: `그 밖의 역사`. 영어 갈래: `익힌 표현`. 내 서재 갈래: `담은 글`.
- 깊이: 발견=1, 되새김=2, 내 언어=3(큰 쪽). 내 언어 = 담은 기록의 `myInsight`가 비어 있지 않고 `[`로 시작하지 않음(서버 `_kmThoughtOf`와 같은 규칙).
- 15초 되새김: 15초는 안내, [바로 확인하기]로 언제든 열림, 열리는 순간 기록. 결과 문구 "다시 떠올렸어요."
- 빈 상태 문구: 지식권 "아직 펼칠 항목이 없어요. 오늘 지식 한줌을 읽으면 첫 표제어가 생겨요." / 여행권 "아직 다녀온 나라가 없어요. 여행 사진을 남기면 나라별로 쌓여요." / 검색 결과 없음 "찾는 표제어가 없어요."
- 커밋 꼬리말 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **가입 직후(받은 편 0, 담은 것 0)** → 두 권 모두 빈 상태 문구, 숫자 줄은 0, 오류 없음. (Task 1 테스트 `빈 입력`, Task 5 손 확인)
2. **원천에서 사라진 id**(옛 영어 팩 EN_, retired인데 원천 파일에 없는 id 등)를 담은 기록 → 항목으로 깨지지 않고 '내 서재'로. 받은 이력에만 있고 원천에 없는 id는 조용히 건너뜀. (Task 1 테스트 `원천 없는 id`)
3. **같은 편을 두 번 받음·받고 담기도 함** → 한 항목, 발견일은 가장 이른 날. (Task 1 테스트 `중복은 한 항목`)
4. **되새김 버튼을 연달아 누름** → count만 늘고 항목·깊이는 한 번만 바뀜, 응답 실패 시 화면은 답을 연 채로 두고 토스트 "기록하지 못했어요. 다시 해 볼게요". (Task 2 테스트 `두 번 기록`, Task 4 손 확인)
5. **연도 경계** → 2025-12-31에 처음 만난 항목은 2025에만, `모든 해`엔 전부, 연도 고르기엔 항목이 있는 해만. (Task 1 테스트 `연도 거르기`)

---

### Task 1: 순수 모듈 — 항목 엮기

**Files:**
- Create: `public/lib/encyclopedia.js`
- Test: `scripts/tests/encyclopedia.test.js`

**Interfaces:**
- Produces (node `module.exports`, 브라우저 전역 없음):
  - `FIELDS: [{ id, label }]` — Global Constraints 순서 그대로
  - `headword(title: string) -> string`
  - `coreLine({ deepLesson?, lesson?, summary?, meaning?, headline?, quote? }) -> string`
  - `depthOf({ recalls: number, mine: object|null }) -> 1|2|3`
  - `collectEntries({ sources, got, since, today, items, recalls, bank }) -> Entry[]`
    - `sources: { [id]: { word, field, branch, branchOrder, order, core, kind } }`
    - `got: { [id]: 'YYYY-MM-DD' }`, `since`·`today`: `'YYYY-MM-DD'`
    - `items`: 내 기록(raw, 일상 기록 포함 — 모듈이 거른다)
    - `recalls: { [entryId]: { first, last, count } }`
    - `bank: [{ slug, phrase, meaning, status, date }]`
    - `Entry = { id, word, field, branch, branchOrder, order, kind, first, core, mine: { text, count, itemId } | null, recalls, depth }`
  - `groupKnowledge(entries) -> [{ id, label, count, branches: [{ id, label, count, entries }] }]`
  - `filterYear(list, year: 'all'|string, dateKey = 'first') -> list`
  - `yearsOf(entries) -> string[]` (내림차순)
  - `countsOf(entries) -> { entries, recalled, mine }` (recalled = depth ≥ 2, mine = depth 3)
  - `groupTravel(lifeItems) -> { countries: [{ code, name, last, trips: [{ from, to, days, cities, photos, items: [{ id, date, text, photo }] }] }], otherDays: [{ id, date, text, photo }] }`

- [ ] **Step 1: 실패 테스트 작성** — `scripts/tests/encyclopedia.test.js`

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../public/lib/encyclopedia');

test('headword: — 앞부분, 끝 괄호 연도·영어 뗌', () => {
  assert.equal(E.headword('솔론 — 빚 때문에 노예가 된 시민을 풀어 준 개혁 (기원전 594년)'), '솔론');
  assert.equal(E.headword('확증 편향 (Confirmation Bias)'), '확증 편향');
  assert.equal(E.headword('로마 공화정의 탄생 (기원전 509년)'), '로마 공화정의 탄생');
});
test('coreLine: 깊이 읽기 lesson 우선, 본문은 첫 문장', () => {
  assert.equal(E.coreLine({ deepLesson: '한 줄', meaning: '뜻' }), '한 줄');
  assert.equal(E.coreLine({ summary: '첫 문장이다. 둘째 문장.' }), '첫 문장이다.');
  assert.equal(E.coreLine({ meaning: '바람 앞의 등불' }), '바람 앞의 등불');
  assert.equal(E.coreLine({}), '');
});
test('depthOf: 내 언어 > 되새김 > 발견', () => {
  assert.equal(E.depthOf({ recalls: 0, mine: null }), 1);
  assert.equal(E.depthOf({ recalls: 2, mine: null }), 2);
  assert.equal(E.depthOf({ recalls: 0, mine: { text: '내 말' } }), 3);
});

const sources = {
  HI_1: { word: '솔론', field: 'history', branch: '고대 그리스', branchOrder: 0, order: 0, core: '빚을 덜어 준 개혁', kind: 'history' },
  IDC_1: { word: '풍전등화', field: 'wisdom', branch: '고사성어', branchOrder: 0, order: 0, core: '바람 앞의 등불', kind: 'idiom' },
};
const base = { sources, got: {}, since: '2026-10-01', today: '2026-12-06', items: [], recalls: {}, bank: [] };

test('빈 입력 → 빈 목록', () => {
  assert.deepEqual(E.collectEntries(base), []);
  assert.deepEqual(E.groupKnowledge([]), []);
  assert.deepEqual(E.countsOf([]), { entries: 0, recalled: 0, mine: 0 });
});
test('가입일 전·오늘 이후 받은 편은 빼고, 담은 편은 받은 이력 없이도 항목', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-09-01', IDC_1: '2026-12-07' },
    items: [{ id: 'x', date: '2026-11-02', feedData: { item_id: 'IDC_1' } }] });
  assert.deepEqual(r.map(e => [e.id, e.first]), [['IDC_1', '2026-11-02']]);
});
test('중복은 한 항목, 발견일은 가장 이른 날', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-11-05' },
    items: [{ id: 'x', date: '2026-11-03', feedData: { item_id: 'HI_1' } }, { id: 'y', date: '2026-11-09', feedData: { item_id: 'HI_1' } }] });
  assert.equal(r.length, 1); assert.equal(r[0].first, '2026-11-03');
});
test('내 언어: [자동 문구]는 빼고 진짜 생각만, 깊이 3 / 되새김만 있으면 2', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-11-05', IDC_1: '2026-11-06' }, recalls: { IDC_1: { first: '2026-11-07', last: '2026-11-07', count: 1 } },
    items: [{ id: 'a', date: '2026-11-05', feedData: { item_id: 'HI_1' }, myInsight: '[AI 요약] 자동' }] });
  const by = Object.fromEntries(r.map(e => [e.id, e]));
  assert.equal(by.HI_1.mine, null); assert.equal(by.HI_1.depth, 1); assert.equal(by.IDC_1.depth, 2);
  const r2 = E.collectEntries({ ...base, got: { HI_1: '2026-11-05' }, items: [{ id: 'a', date: '2026-11-05', feedData: { item_id: 'HI_1' }, myInsight: '빚이 사람을 묶는다' }] });
  assert.equal(r2[0].mine.text, '빚이 사람을 묶는다'); assert.equal(r2[0].depth, 3);
});
test('원천 없는 id를 담은 기록은 내 서재로, 일상 기록·자동 배달 저장은 빠짐', () => {
  const r = E.collectEntries({ ...base, got: { EN_9: '2026-11-01' }, items: [
    { id: 'p', date: '2026-11-01', title: '회의 영어', feedData: { pack_id: 'EN_9' } },
    { id: 'n', date: '2026-11-02', title: '읽은 기사', summary: '기사 요약. 둘째.' },
    { id: 'l', date: '2026-11-03', contentType: 'life', text: '산책' },
    { id: 'd', date: '2026-11-04', type: 'daily_delivery', title: '자동' } ] });
  assert.deepEqual(r.map(e => [e.id, e.field, e.branch]).sort(), [['n', 'library', '담은 글'], ['p', 'library', '담은 글']]);
});
test('영어: 익힌 표현만', () => {
  const r = E.collectEntries({ ...base, bank: [{ slug: 'get-ahead', phrase: 'get ahead of', meaning: '앞서 대처하다', status: 'mastered', date: '2026-11-20' }, { slug: 'x', phrase: 'x', meaning: '', status: 'new', date: '2026-11-21' }] });
  assert.deepEqual(r.map(e => [e.id, e.field, e.word, e.core]), [['en:get-ahead', 'english', 'get ahead of', '앞서 대처하다']]);
});
test('groupKnowledge: 분야 순서, 갈래 branchOrder, 항목 order', () => {
  const g = E.groupKnowledge(E.collectEntries({ ...base, got: { IDC_1: '2026-11-01', HI_1: '2026-11-02' } }));
  assert.deepEqual(g.map(f => [f.id, f.label, f.count]), [['history', '역사', 1], ['wisdom', '지혜', 1]]);
});
test('연도 거르기', () => {
  const es = [{ id: 'a', first: '2025-12-31' }, { id: 'b', first: '2026-01-01' }];
  assert.deepEqual(E.filterYear(es, '2025').map(e => e.id), ['a']);
  assert.deepEqual(E.filterYear(es, 'all').map(e => e.id), ['a', 'b']);
  assert.deepEqual(E.yearsOf(es), ['2026', '2025']);
});
test('groupTravel: 같은 나라 이틀 이내 = 한 여행, 장소 없으면 그 밖의 하루', () => {
  const life = (id, date, place, extra = {}) => ({ id, date, contentType: 'life', text: id, life: { place, photos: [] }, ...extra });
  const t = E.groupTravel([
    life('a', '2026-10-16', { code: 'JP', name: '일본', city: '오사카' }),
    life('b', '2026-10-18', { code: 'JP', name: '일본', city: '교토' }),
    life('c', '2026-10-25', { code: 'JP', name: '일본' }),
    life('d', '2026-11-01', null),
  ]);
  assert.equal(t.countries.length, 1); assert.equal(t.countries[0].trips.length, 2);
  assert.deepEqual(t.countries[0].trips[0].cities, ['오사카', '교토']);
  assert.deepEqual(t.otherDays.map(x => x.id), ['d']);
});
```

- [ ] **Step 2: 실패 확인** — Run: `node --test scripts/tests/encyclopedia.test.js` / Expected: FAIL (`Cannot find module`)

- [ ] **Step 3: 구현** — `public/lib/encyclopedia.js`
  - `headword`: ` — ` 앞부분 → 끝의 ` (…)` 하나 제거 → trim.
  - `coreLine`: `deepLesson → lesson → meaning → headline → quote → summary 첫 문장`(첫 `. ` / `다.` / `요.` 뒤에서 자름, 최대 140자).
  - `collectEntries`: (1) `got`에서 `since ≤ date ≤ today`이고 `sources`에 있는 id → 항목 (2) `items` 중 `contentType !== 'life'`·`type !== 'daily_delivery'`: `feedData.item_id`가 sources에 있으면 그 항목에 붙임(없으면 만들고 first = 기록 날짜, 있으면 first = 더 이른 날), 아니면 내 서재 항목(`id` = 기록 id, `word` = 제목 또는 글 첫 30자, `core` = `coreLine({ summary: summary || analysis?.summary || text })`) (3) bank의 `status === 'mastered'` → `en:<slug>` (4) 내 언어 = 붙은 기록들 중 생각이 있는 가장 최근 것 + 개수 (5) `recalls[id]?.count` (6) `depth`.
  - `groupTravel`: `life.place?.code` 있는 것은 날짜순으로 나라별 묶고 같은 나라·이틀 이내면 한 여행(연대기 `tripsOf`와 같은 규칙, 도시는 중복 없이 순서대로), 나라 `last` = 가장 최근 여행 끝날, 나라 목록은 last 내림차순. 장소 없는 일상 기록 중 글이나 사진이 있는 것 → `otherDays`(최근순). `photo` = 첫 사진.

- [ ] **Step 4: 통과 확인** — Run: `node --test scripts/tests/encyclopedia.test.js` 후 `npm test` / Expected: 전부 PASS

- [ ] **Step 5: 커밋** — `git add public/lib/encyclopedia.js scripts/tests/encyclopedia.test.js && git commit -m "feat: 백과사전 순수 모듈 — 표제어·핵심 한 줄·깊이·항목 엮기·여행권 묶기"`

---

### Task 2: 저장 — `public/db/encyclopedia.js` (userId 격리, 1단계는 되새김만)

**Files:**
- Create: `public/db/encyclopedia.js`
- Test: `scripts/tests/encyclopedia-store.test.js`

**Interfaces:**
- Produces: `getState(userId) -> { recalls, answers, public, featured, share }`(없으면 빈 기본값), `markRecall(userId, entryId, date) -> { first, last, count } | null`
- 파일: `DATA_DIR/encyclopedia.json`, 모양은 스펙 §6.3. `lib/jsonStore`의 `readJSON/writeJSON` 사용(`db/dailyDone.js`와 같은 틀).

- [ ] **Step 1: 실패 테스트** — 테스트 맨 위에서 `process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ency-'))` 후 require.

```js
test('두 번 기록 → count 2, first 그대로, last 갱신', () => {
  S.markRecall('u1', 'HI_1', '2026-12-01');
  const r = S.markRecall('u1', 'HI_1', '2026-12-03');
  assert.deepEqual(r, { first: '2026-12-01', last: '2026-12-03', count: 2 });
});
test('유저 격리', () => {
  S.markRecall('u2', 'HI_9', '2026-12-02');
  assert.equal(S.getState('u1').recalls.HI_9, undefined);
  assert.equal(S.getState('u2').recalls.HI_9.count, 1);
});
test('잘못된 값은 null', () => {
  assert.equal(S.markRecall('', 'HI_1', '2026-12-01'), null);
  assert.equal(S.markRecall('u1', '', '2026-12-01'), null);
  assert.equal(S.markRecall('u1', 'HI_1', '12/01'), null);
});
test('없는 유저 기본값', () => {
  assert.deepEqual(S.getState('nobody'), { recalls: {}, answers: {}, public: {}, featured: [], share: null });
});
```

- [ ] **Step 2: 실패 확인** — `node --test scripts/tests/encyclopedia-store.test.js` → FAIL
- [ ] **Step 3: 구현** — entryId는 1~80자 문자열(`/^[\w:.-]{1,80}$/`), date는 `YYYY-MM-DD`.
- [ ] **Step 4: 통과 확인** — `npm test` → PASS
- [ ] **Step 5: 커밋** — `feat: 백과사전 저장소 — userId별 되새김 기록`

---

### Task 3: 서버 — 원천 정규화 + API 두 개

**Files:**
- Modify: `public/server.js` — 맨 위 require 묶음에 `const EncyLib = require('./lib/encyclopedia')`, `const EncyDB = require('./db/encyclopedia')`; 지식 지도 라우트 근처(`_questMine` 아래)에 함수·라우트 추가.

**Interfaces:**
- Consumes: Task 1 `collectEntries/groupKnowledge/filterYear/yearsOf/countsOf/groupTravel/headword/coreLine`, Task 2 `getState/markRecall`
- Produces (앱이 쓰는 응답):
  - `GET /api/encyclopedia?year=<YYYY|all>&mode=` → `{ success:true, year, years, counts:{entries,recalled,mine}, knowledge:[분야…(groupKnowledge 결과, 항목마다 links:[{id,word}] 추가)], travel:{countries,otherDays} }` — `year` 없으면 올해(`toDateStr().slice(0,4)`), 항목이 없는 해를 고르면 빈 결과
  - `POST /api/encyclopedia/recall/:entryId` → `{ success:true, recall:{first,last,count}, depth }`; 그 유저의 항목이 아니면 404 `{ success:false, error:'백과사전에 없는 항목이에요' }`

- [ ] **Step 1: `_encySources()` 구현(캐시)** — 한 번 만들어 두는 공용 원천 색인 `{ [id]: { word, field, branch, branchOrder, order, core, kind } }`:
  - 과정 편: `_courseTree()`를 돌며 `field = f.id`, `branch = course.title`, `branchOrder` = 분야 안 과정 순번, `order` = `course.items` 안 순번; 원문은 `loadKnowledgeDB().history_facts` + `loadCourseDB().lessons`에서, `core = coreLine({ deepLesson: _deepOf(id)?.lesson, lesson, summary })`, `word = headword(title)`.
  - 시리즈 밖 역사(`history_facts` 중 위에 없던 것): `field 'history'`, `branch '그 밖의 역사'`, `branchOrder 999`.
  - 지혜: `loadWorkDB()` — 고사성어 `word = idiom + (hanja ? ' ' + hanja : '')`, `branch '고사성어'`(0); 인사이트(retired 포함) `word = headword(topic)`, `branch '인사이트'`(1), core에 `headline`; 고전 `word = \`${book} — ${author}\``(headword 거치지 않음), `branch '고전'`(2), core에 `quote`. `field 'wisdom'`.
- [ ] **Step 2: `buildEncyclopedia(userId, mode, year)` 구현**
  - `got`: `buildCourses`와 같은 방식(`readDailyFeeds()`를 날짜순으로 돌며 item_id 첫 날, 오늘 이후 무시) — 같은 코드를 `_gotMap()` 하나로 뽑아 둘 다 쓰게 바꿔도 좋다(동작 동일).
  - `since`: `UsersDB.findUserById(userId)?.created_at`을 `toDateStr(new Date(...))`, 없으면 그 유저 기록 중 가장 이른 날짜, 그것도 없으면 `'1970-01-01'`.
  - `items`: `ItemsDB.getItemsByUser(userId, mode)`; `bank`: `EnglishUserDB.listBank(userId)`를 `{ slug, phrase, meaning, status, date: toDateStr(new Date(updatedAt)) }`로.
  - 항목 → `filterYear(entries, year)` → `groupKnowledge`; `years = yearsOf(entries)`, `counts = countsOf(걸러진 항목)`.
  - `links`: `_kmapCatalog().links`에서 그 항목과 이어진 id 중 **내 항목에 있는 것만** `{ id, word }`, 최대 5개.
  - 여행: `items.filter(contentType === 'life')` → `groupTravel` → 여행은 `from` 기준 연도, 그 밖의 하루는 `date` 기준으로 `filterYear`.
- [ ] **Step 3: 라우트 두 개** — 전역 `requireAuth` 아래 그대로(화이트리스트 건드리지 않음). recall은 `buildEncyclopedia(userId, mode, 'all')`의 항목 id 목록에 있을 때만 `EncyDB.markRecall(req.userId, id, toDateStr())`.
- [ ] **Step 4: 확인** — `node --check public/server.js`, `npm test` PASS. 로컬(임시 `DATA_DIR`, 포트 3100)에서 테스트 계정 가입(쿠키 저장) 후 `curl -b jar 'http://localhost:3100/api/encyclopedia?year=all&mode=PROFESSIONAL'` → `success:true`, `knowledge` 배열에 역사·지혜 항목(로컬 배달 이력 기준), `travel` 키 있음. 같은 쿠키로 `curl -X POST .../api/encyclopedia/recall/<응답의 첫 항목 id>` 두 번 → 두 번째 `recall.count` 2, 없는 id → 404. 로그아웃 상태 GET → 401.
- [ ] **Step 5: 커밋** — `feat: 백과사전 API — 원천 정규화·항목 엮기·되새김 기록`

---

### Task 4: 앱 — 백과사전 화면(지식권·검색·깊이·항목 시트·되새김·여행권)

**Files:**
- Create: `public/js/ency.js` (`Object.assign(Mob, {...})`, 로드 순서는 `days.js` 뒤)
- Modify: `public/index_mobile.html` — 발자취 탭 `footTabAll` 글자 '모아 보기' → '백과사전'; `#footYear` 다음에 `<section id="footEncy" hidden></section>`; `<script src="js/ency.js?v=1">`
- Modify: `public/js/home.js:426-437 footTab` — 직장인 모드(`this._modeEnum() === 'PROFESSIONAL'`)에서 `t === 'all'`이면 `#footEncy`를 보이고 옛 `#libMainTypeBar`·`#knowledgeLibraryPanel`·`#lifeLibrary`를 숨긴 뒤 `this.loadEncy()`; 수험생 모드는 지금 그대로. `home.js:476`의 `_loadLibraryView(true)`는 직장인 모드면 건너뛰고 `state.encyLoaded = false`. 저장 후 새로고침(`home.js:258·267`)에서도 `state.encyLoaded = false`.
- Modify: `public/js/core.js` state — `ency: null, encyLoaded: false, encyVol: 'know', encyYear: '', encyQuery: '', encyMine: false, encyRecallTimer: null`
- Modify: `public/css/style_mobile.css` 끝에 `/* 백과사전(12-06) */` 블록(`.ency-*`), 라이트·다크
- Modify: `public/sw.js` CACHE_NAME +1, `index_mobile.html` `?v=`(css·home·core) +1

**Interfaces:**
- Consumes: Task 3 응답 모양. 시트는 `this._dySheet(html, '백과사전 항목')`·`Mob.dyClose()` 재사용(끌어내려 닫기·뒤로 가기 이미 붙어 있음). 담은 기록 열기는 `Mob.openDetailModal(itemId)`.
- Produces(Mob 메서드): `loadEncy(force?)`, `encyVol('know'|'travel')`, `encySetYear(y)`, `encySearch(q)`, `encyToggleMine()`, `encyOpen(entryId)`, `encyRecall(entryId)`, `encyReveal(entryId)`, `encyOpenCountry(code)`

- [ ] **Step 1: 지식권 목록** — 맨 위 연도 고르기(`years` + `모든 해`, 기본 올해) · [지식권][여행권] 탭 · 숫자 한 줄 문장("항목 {entries}개 중 {mine}개에 내 말을 남겼어요", 되새김 수는 작게) · 검색 입력(표제어·내가 쓴 말에서 찾기, 클라이언트 거르기) · [전체|내 언어만] · 분야(제목+개수) › 갈래(제목+개수) › 표제어 줄(표제어 + 깊이 칸 3개, 줄 전체 44px 이상 버튼). 분야는 펼친 상태로 시작, 갈래 10개 넘는 분야는 처음 5개만 보이고 "갈래 n개 더 보기". 빈 상태·검색 없음 문구는 Global Constraints 그대로.
- [ ] **Step 2: 항목 시트** — 표제어(Hahmlet) · `분야 › 갈래 · 처음 만난 날(fmt)` · 핵심 한 줄(형광펜 `--hl`) · 내가 쓴 말(있으면, 여러 개면 "외 n개") · [되새김](핵심 한 줄 있을 때만) · 이어진 항목(누르면 `encyOpen`) · 담은 기록이 있으면 "담은 기록 보기"(`openDetailModal`). 담은 기록이 없는 항목의 '원문 다시 읽기'는 이번에 넣지 않는다(앱에 편 하나를 id로 여는 화면이 아직 없음 — 2단계 이후).
- [ ] **Step 3: 되새김** — [되새김] → 핵심 한 줄 자리를 가리고 "떠올려 보세요" + 15초 동안 줄어드는 얇은 줄(`prefers-reduced-motion`이면 남은 초 숫자) + [바로 확인하기]. 15초가 지나거나 버튼을 누르면 `encyReveal` → 답을 보이고 "다시 떠올렸어요." → `fetchJSON(POST /api/encyclopedia/recall/:id)` → 성공하면 `state.ency` 안 그 항목의 depth·recalls를 응답으로 바꾸고 목록의 깊이 칸만 다시 그림. 실패면 답은 연 채로 토스트 `기록하지 못했어요. 다시 해 볼게요`('err'). 시트를 닫으면 타이머 정리(`state.encyRecallTimer`). 연달아 눌러도 타이머는 하나.
- [ ] **Step 4: 여행권** — 나라 줄(나라 이름 · 여행 n번 · 마지막 여행 기간) → `encyOpenCountry`가 시트로 여행 목록(기간·도시·사진 수, 기록 줄을 누르면 `Mob.openLifeDetail(id)`). 아래 "그 밖의 하루" 목록(날짜 · 글 첫 줄 · 사진 작은 그림, 누르면 `openLifeDetail`). 나라가 없으면 여행권 빈 상태 문구, 그 밖의 하루는 있으면 그대로.
- [ ] **Step 5: 확인** — `node --check public/js/ency.js public/js/home.js public/js/core.js`, `npm test` PASS. 로컬(3100·임시 데이터·서비스워커 해제)에서 375px 라이트·다크: 발자취 > 백과사전 진입·연도 바꾸기·검색·내 언어만·항목 시트·되새김(바로 확인하기/15초 둘 다)·연달아 누르기·여행권·빈 상태. 수험생 모드로 바꾸면 옛 모아 보기가 그대로 나오는지. 콘솔 오류 없음.
- [ ] **Step 6: 커밋** — `feat: 발자취 백과사전 화면 — 지식권·검색·깊이·되새김·여행권 뼈대`

---

### Task 5: 마무리 — 실제 데이터 점검·배포·기록

- [ ] **Step 1:** 운영 배달 이력 사본(로컬 임시 폴더, 확인 후 삭제)으로 `buildEncyclopedia`를 한 번 돌려 표제어가 이상하게 잘린 것(빈 표제어, ` — ` 없이 너무 긴 제목, `undefined`)이 없는지 눈으로 확인 — 있으면 Task 1 `headword`에 테스트 추가 후 고침.
- [ ] **Step 2:** 버전 올림 확인(`?v=`·`CACHE_NAME`) → 사용자에게 스크린샷(라이트·다크) 보여 주고 확인 → `export MSYS_NO_PATHCONV=1; flyctl deploy --remote-only` → 운영에서 `/api/encyclopedia` 401(비로그인) 확인.
- [ ] **Step 3:** `docs/핸드오프.md` §6 행 + §7 "다음 세션 바로 시작"(2단계: 수문장 물음 22개 검토 페이지 → answer API → 지도 장면) 갱신·푸시, Gemini 폴더 `git merge --ff-only main`.
