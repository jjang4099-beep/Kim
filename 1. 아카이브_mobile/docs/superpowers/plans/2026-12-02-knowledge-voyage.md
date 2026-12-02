# 지식의 대륙 B안(항해와 미지의 땅) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 배우기 [지식 지도]를 세계 해도(첫 화면) → 대륙 화면 → 괴수·땅 시트의 두 층으로 바꾸고, 항로·배·괴수·보물·항해 일지·발견의 순간을 더한다. 연표 화면을 같은 해도 톤으로.

**Architecture:** 받은 날짜(`/api/courses`의 `items[].got`)에서 발견·완주·보물·항로·일지를 계산하는 순수 모듈 `public/lib/voyage.js`(node 테스트, 브라우저에선 `Mob._voyage`). 그림(괴수·보물 SVG)은 `js/kmap_art.js`, 화면은 `js/kmap.js`. 서버는 catalog의 `guardian`·`relic`을 그대로 넘기는 두 줄만.

**Tech Stack:** 바닐라 JS + SVG, node:test, Express.

**Spec:** `docs/superpowers/specs/2026-12-02-knowledge-voyage-design.md`

## Global Constraints
- 전역 금지(`Mob` 확장, 상태는 core.js `state`에 선언), fetchJSON, CSS 변수, 라이트·다크, 누를 곳 44px, `?v=`·sw 버전.
- 퀴즈·점수·레벨·이모지·영문 대문자 라벨·가운뎃점 나열 금지. 움직임은 발견/괴수 순간만, `prefers-reduced-motion`이면 없음.
- 한국어 조사는 받침에 맞게(을/를, 이/가).
- 새 콘텐츠(괴수 노래·보물 이름)는 배포 후 사용자 검토 페이지로 보여 준다.

## Review Focus
- 아무것도 안 읽은 새 사용자: 모든 대륙이 미지, 항로·배 없음, 일지 빈 문구, 다음 항로 카드는 역사 첫 길.
- `current`가 비어 있음: 배는 마지막 발견 분야, 없으면 그리지 않음.
- 길이 0개인 분야(기계·전기): 괴수 시트에 버튼 없이 "곧 항로가 열려요".
- 처음 여는 기기: 이미 발견된 분야를 "새 땅" 순간으로 띄우지 않음.
- 대륙 화면에서 폰 뒤로 가기: 세계 해도로(앱이 닫히거나 탭이 바뀌지 않음).

---

### Task 1: voyage.js 계산 모듈 (TDD)

**Files:** Create `public/lib/voyage.js`, Test `scripts/tests/voyage.test.js`

**Interfaces — Produces** (모두 순수 함수, `d` = `/api/courses` 응답, `conts` = `[{id,label,fields:[id]}]`, 마지막 대륙이 모르는 분야 받이):
- `josa(word, a, b) -> string` 받침 있으면 a(을/이), 없으면 b.
- `fieldFound(field) -> 'YYYY-MM-DD'|null`, `courseStart(course)`, `courseEnd(course)`(done===total>0일 때 마지막 got), `fieldRetreat(field)`(완주 날짜 최솟값).
- `guardianOf(field) -> {kind,name,song}` — 없으면 `{kind:'serpent', name:'바다뱀', song: 첫 편 있으면 '첫 편: {제목}' 없으면 '곧 항로가 열려요'}`.
- `relicOf(course) -> {name,glyph}` — 없으면 `{name:'{title} 해도 조각', glyph:'compass'}`.
- `voyage(d, conts) -> {fields:[{id,label,cont,found,retreat,guardian,firstCourse,soon}], conts:[{id,label,fieldIds,found,foundCount,openCount}], route:[fieldId], shipField, next:{fieldId,courseId}|null, relics:[{courseId,title,fieldId,cont,name,glyph,date}], journal:[{date,text}]}`
  - route: 발견 분야 `found` 오름차순. shipField: `d.current`가 속한 분야, 없으면 route 마지막, 없으면 null.
  - next: 미발견·길 있는 첫 분야(conts 순서→catalog 순서)의 첫 길.
  - journal(날짜 내림차순): 발견(대륙 첫 분야 "{대륙} 발견", 아니면 "{분야} 땅 발견") / 출항 "{길} 항로에 오름"(그 분야 첫 길이고 발견일과 같은 날이면 생략) / 완주 "{길} 끝, {보물}{을/를} 얻음" — 그 분야 첫 완주면 "{길} 끝, {괴수}{이/가} 물러나고 {보물}{을/를} 얻음".

- [ ] **Step 1:** 테스트 작성 — 픽스처 `d`(역사: 그리스 3편 다 받음(11-01~11-03), 로마 1편(11-04); 경제: 길 있음·안 받음; 기계: soon) 로: `josa('월계관','을','를')==='을'`, `josa('두루마리','을','를')==='를'`; `fieldFound(역사)==='2026-11-01'`; `courseEnd(그리스)==='2026-11-03'`, `courseEnd(로마)===null`; `fieldRetreat(역사)==='2026-11-03'`; `guardianOf(기계)` 기본값 노래 '곧 항로가 열려요'; `voyage().route` = `['history']`, `shipField` = `'history'`(current='rome'), `next` = `{fieldId:'economy', courseId:'econ_money'}`, `relics.length===1`, `journal[0].text === '그리스 끝, 스핑크스가 물러나고 올리브관을 얻음'`, journal에 '인문의 대륙 발견'(11-01) 있고 '그리스 항로에 오름'은 없음(발견일과 같음), '로마 항로에 오름'(11-04) 있음. 빈 `d`(아무것도 안 받음): route `[]`, shipField null, journal `[]`.
- [ ] **Step 2:** `npm test` → voyage 테스트 FAIL(모듈 없음).
- [ ] **Step 3:** `public/lib/voyage.js` 구현. 끝에 `if (typeof module !== 'undefined' && module.exports) module.exports = V; else if (typeof Mob !== 'undefined') Mob._voyage = V;` (IIFE로 감싸 전역 없음).
- [ ] **Step 4:** `npm test` → 전부 PASS.
- [ ] **Step 5:** 커밋 `feat: 지식의 대륙 항해 계산 모듈(voyage.js) + 테스트`.

### Task 2: 콘텐츠 + 서버 통과 + 그림

**Files:** Modify `public/data/course_db/catalog.json`, `public/server.js`(`buildCourses`), Create `public/js/kmap_art.js`, Test `scripts/tests/voyage.test.js`(catalog 검사 추가)

**Interfaces — Produces:** `Mob._kmArt = { guardian: {serpent,siren,kraken,golem,eel,griffin,sphinx,hydra}: svgInner(viewBox 0 0 80 60), relic: {laurel,crown,lily,scroll,coin,compass,seal,lamp,key,anchor,vase,bell,flag,rose}: svgInner(viewBox 0 0 40 40) }`; `/api/courses` fields에 `guardian`, courses에 `relic`.

- [ ] **Step 1:** 테스트 추가 — catalog의 모든 `guardian.kind`가 8종 안, 모든 `relic.glyph`가 14종 안, 길 16개 모두 `relic` 있음, 분야 5개 모두 `guardian` 있음.
- [ ] **Step 2:** `npm test` → FAIL(아직 없음).
- [ ] **Step 3:** catalog 채우기 — 괴수: 역사 sphinx 스핑크스 / 경제 kraken 크라켄 "처음 동전을 찍어 낸 나라는 어디였을까?" / 과학 hydra 히드라 "목욕하다 뛰쳐나온 학자는 무엇을 외쳤을까?" / 기계 golem 강철 거인 "증기 한 줄기가 세상을 바꾼 날, 무슨 일이 있었을까?" / 전기 eel 번개 뱀장어 "번개를 병에 담으려던 사람이 있었다." / 역사 노래 "시간의 문을 지키는 스핑크스가 묻는다. 우리는 어디서 왔는가?". 보물: samguk 금관 crown, goryeo 고려청자 vase, joseon_early 훈민정음 해례본 scroll, modern_korea 태극기 flag, chunqiu 죽간 scroll, qinhan 황제의 옥새 seal, sengoku 무장의 가문 문장 seal, greece 올리브관 laurel, rome 월계관 laurel, voyage 나침반 compass, tudor 튜더 장미 rose, marie_antoinette 왕비의 관 crown, france 백합 문장 lily, usa 자유의 종 bell, science 암호의 열쇠 key, econ_money 리디아 금화 coin. 서버 `buildCourses`: field 객체에 `guardian: f.guardian || null`, course 객체에 `relic: catalog.courses[s.id]?.relic || null`.
- [ ] **Step 4:** `kmap_art.js` — 펜 그림(`fill="none" stroke="currentColor"` 한 색), 목업의 크라켄·강철 거인·번개 뱀장어·히드라·월계관·백합·은화·등잔 획을 기준으로 나머지를 같은 굵기로.
- [ ] **Step 5:** `npm test` PASS → 커밋 `content: 괴수·보물 데이터, 서버가 guardian·relic 전달, 펜 그림 세트`.

### Task 3: 세계 해도 · 대륙 화면 · 시트 · 순간 (kmap.js)

**Files:** Modify `public/js/kmap.js`, `public/js/core.js`(state: `kmCont: null`), `public/js/back.js`, `public/index_mobile.html`(스크립트 `lib/voyage.js`, `js/kmap_art.js`), `public/css/style_mobile.css`

**Interfaces — Consumes:** Task 1 `Mob._voyage.voyage/guardianOf/relicOf`, Task 2 `Mob._kmArt`. **Produces:** `Mob.renderKMap()`(세계 해도), `Mob.kmOpenCont(id)`, `Mob.kmCloseCont()`, `Mob.kmOpenGuardian(fieldId)`, `Mob.kmJournal()`(모두 보기 시트). 기존 `kmOpenLand`, `kmWalk`, `kmTimeline` 유지.

- [ ] **Step 1:** 세계 해도 — 머리(`지식의 바다` + "{대륙}에서 항해 중이에요. 보물 n개" / 아무것도 없으면 "아직 출항 전이에요. 첫 항로를 골라 보세요"), SVG(대륙 2열, 발견 대륙은 잉크 해안선·이름·"MM.DD 발견, 길 n개 끝", 미지 대륙은 안개·흐린 "미지의 땅"·대륙 이름·괴수 실루엣, 항구 점·점선 항로·배, 아래 언어의 바다 반짝임), 다음 항로 카드, 항해 일지 3줄 + 모두 보기, "역사를 연표로 자세히 보기".
- [ ] **Step 2:** 대륙 화면 — `state.kmCont`, "세계 해도로" 링크, 머리 "땅 n곳 중 m곳 발견, 길 a개 중 b개를 끝까지 걸었어요", 땅 그림(지금 `_kmHTML` 땅 로직을 대륙 하나로), 미지 땅·첫 길 안 끝난 땅의 괴수 + 문구, 모은 보물 줄.
- [ ] **Step 3:** 괴수 시트(`_dySheet` 재사용) — 문장 "{대륙}, {분야}를 지키는" 머리, 괴수 이름·그림·노래(형광), 첫 길 이름(n편), "이 길을 끝까지 읽으면 {괴수}{이/가} 물러나고 {보물}{을/를} 얻어요", 버튼 "이 항로로 가기"→`kmWalk(firstCourse)`; 길 0개면 "곧 항로가 열려요".
- [ ] **Step 4:** 발견·괴수 순간 — localStorage `km-seen`({found:[], retreat:[]}), 키가 없으면 지금 상태를 조용히 저장. 새로 발견/물러난 것이 있으면 해도 위 한 줄 + 해당 대륙 안개 걷힘(CSS 1.2s, reduced-motion 없음) 후 저장.
- [ ] **Step 5:** back.js — `kmOpenCont`/`kmCloseCont`를 창처럼 등록(뒤로 = 세계 해도).
- [ ] **Step 6: 확인** — 로컬 미리보기: 빈 계정(전부 미지·다음 항로=역사), 받은 기록이 있는 계정(시드 `dailyFeeds.json`의 역사 기록), 대륙 열기·뒤로 가기, 괴수 시트(경제·기계), 땅 시트, 라이트·다크, 콘솔 에러 0.
- [ ] **Step 7:** 커밋 `feat: 지식의 대륙 — 세계 해도·대륙 화면·괴수·보물·항해 일지`.

### Task 4: 연표 화면 해도 톤 + 마무리

**Files:** Modify `public/chronicle.html`(`#embedStyle`의 learn 부분), `public/index_mobile.html`(`?v=`), `public/sw.js`, `docs/핸드오프.md`, `지식배달_콘텐츠_가이드.md`(새 분야·길에 guardian·relic 채우기 한 줄)

- [ ] **Step 1:** learn 임베드 CSS — 바다색 바탕·잉크선, 칩 = 투명 바탕·얇은 잉크 테두리·세리프 이름·아래 벽돌색 진행선, 지금 = 벽돌 점선 테두리, 완주 = 금색 대신 잉크 별. 기능 그대로.
- [ ] **Step 2: 확인** — 지도에서 "연표로 자세히 보기" → 연표, 갈래 전환·칩 누르기 동작, 라이트·다크.
- [ ] **Step 3:** 버전 올리기, `npm test`, 커밋, 배포, 실서버 반영 확인, 괴수 노래·보물 검토 페이지 SendUserFile, 핸드오프·가이드 갱신·푸시.
