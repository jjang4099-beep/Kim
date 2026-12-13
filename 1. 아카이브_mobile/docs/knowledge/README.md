# 지식DB 구조 지도와 규칙 — Gemini·Claude 공통 필독

> 처음 만듦: 2026-12-13 (Claude). 지식 콘텐츠를 **만들거나·검수하거나·앱에 넣기 전에** 이 문서를 먼저 읽는다.
> 코드 규칙은 `CLAUDE.md`, 화면 다듬기 규칙은 `GEMINI.md`. 콘텐츠 구조는 이 문서가 기준이다.
> 이 폴더의 다른 두 파일은 **자동 생성**이라 손으로 고치지 않는다:
> - `지식DB_현황.md` — 분야·과정·편 수, ID 접두어별 **다음 ID**, 검사 결과
> - `중복방지_목록.md` — 앱에 들어간 모든 글의 `ID 표제어` (Gem이 같은 주제를 다시 쓰지 않게)

---

## 1. 한 줄 요약

**앱 저장소의 `public/data`가 진짜 원본이다.** 구글 드라이브 `지식DB`는 글을 쓰고 기다리는 곳(작성·대기실)이고, 드라이브의 카테고리 폴더(01~08)는 원본의 사본이다. "이거 반영됐어?"·"이 ID 써도 돼?"는 사람이 아니라 검사기(`npm run kb:check`, `kb:drafts`)가 답한다.

```text
[폰 Gemini Gem] ──초안──▶ [드라이브 99_신규_초안_대기실]   ← 상태: draft
                                   │  PC에서 검수 (사실·문체·도식)       ← reviewed
                                   │  사용자 OK                          ← approved
                                   ▼
                     [앱 저장소 public/data] 에 나눠 넣기               ← merged
                     npm run kb:check · npm test · npm run kb:index
                                   │
                                   ▼
          지식DB_현황.md · 중복방지_목록.md 를 드라이브 루트에 다시 올림
          (Gem 지식 파일이 이 두 개를 보고 다음 글을 쓴다)
```

---

## 2. 앱 저장소 안의 지식 데이터 (실행 구조)

`1. 아카이브_mobile/public/data/` 아래. 서버(`public/server.js`)가 시작할 때 폴더 안의 `.json`을 **이름순으로 전부** 읽어 ID별로 합친다. 파일을 새로 추가하면 따로 등록할 곳은 없다.

| 폴더 | 무엇 | 서버 로더 | 한 항목의 열쇠 |
|---|---|---|---|
| `knowledge_db/` | 역사 사실(`HI_`), 고사성어·명언(`IQ_`), 영어 표현(`EN_`)·단어(`WD_`)·패턴(`PT_`)·테마 팩(`PACK_EN_`), 중국어(`ZH_`) | KnowledgeDB | 항목의 `id` |
| `course_db/*.json` (`lessons`) | 역사 밖 분야의 **본문** — 경제·과학·기계·전기·미술·건축·음식·지정학… | `loadCourseDB` | `id` (`AC_001` 등) |
| `course_db/catalog.json` | 지식 지도 **분류표** — 분야 › 갈래 › 과정 순서 + 과정 설명(`desc·sub·ask·relic`) | `loadCourseDB` | 과정 ID |
| `course_db/` 기타 | `english_themes.json`(영어 상황 테마 순서), `history_themes.json`·`history_backbone.json`(연표) | `loadCourseDB` | — |
| `deep_layers/` | **깊이 읽기** (`deep`: 본문과 같은 ID로 겹쳐 얹힘) + **연재**(`series` = 과정. 편 순서) | `loadDeepLayers` | `deep`의 키 = 본문 ID |
| `work_db/` | 오늘의 지혜 — 고전(`CLQ_`), 고사성어 카드(`IDC_`), 인사이트(`INS_`) | WorkDB | `id` |
| `english_db/` | 오늘의 영어 지문(주제×수준 12개 파일, API로만 내보냄) | englishLibrary | `id` (`en-business-b1-001`) |

**한 편이 앱에서 보이는 모양** = 본문(knowledge_db 또는 course_db) + 깊이 읽기(deep_layers의 같은 ID) + 연재(series.items 안의 순서) + 분류표(catalog의 과정 자리). 넷 중 하나라도 ID가 어긋나면 그 편이 안 보이거나 엉뚱한 곳에 붙는다 — 검사기가 이것을 잡는다.

**2026-12-13 현재** (자세한 숫자는 `지식DB_현황.md`): 본문 2,516개 · 깊이 읽기 996개 · 연재 57개 · 분류표 분야 6개(역사·경제·과학·기계·전기·미술) · 검사 오류 0건.

> 지금 앱 쪽은 이미 한 가지 형식으로 정리돼 있다. 깊이 읽기의 용어는 전부 `{t, d}` 3개, 연재 57개가 분류표 57개 과정과 정확히 맞는다. **여러 세대의 형식이 섞여 있는 곳은 드라이브의 초안들**이다. 그래서 "변환 어댑터"는 따로 두지 않고, 대기실 → 앱으로 넣는 단계(3-2번 표)가 그 역할을 한다.

---

## 3. 표준 형식

### 3-1. 작성 형식 (드라이브 초안) — `schema_version 2.1`

Gem이 쓰는 한 파일 = `{ "course_meta": {...}, "items": [...] }`. 필드 정의의 원본은 드라이브 `00_폰_제미나이_지식작성_마스터_프롬프트.txt`이고, 아래는 반영할 때 꼭 확인하는 것만 적는다.

- `course_meta`: `id`(과정 ID), `schema_version: "2.1"`, 분야·갈래, 과정 설명(`desc`, `ask`, 보물 `relic`)
- `items[]`: `id`, `title`(**"표제어 — 질문?"**), `summary`, `behind_story`, `period`·`region`(역사형) 또는 `concept`, `field`
  깊이 읽기 몫: `lesson`, `background`, `after`, `terms`, `talk`(해요체), `prereq_ids`, `related_ids`, `quick_choice`, `quiz`
  검수 몫: `fact_check[]`(`claim`, `sure`), `visual_aid`(`svg_diagram` / `pd_photo` / `none`), 읽기 시간
- **용어는 반드시 `terms: [{ "t": "용어", "d": "쉬운 뜻" }]` 정확히 3개.** `{term, easy}`는 옛 형식이다 — 대기실에 남아 있으면 반영할 때 `{t, d}`로 바꾼다(검사기가 앱에 들어온 옛 형식은 오류로 막는다).
- 빈 플레이스홀더 파일(예: 드라이브의 `deep_wisdom_all.json`)은 만들지 않는다. 이미 있는 것은 `_보관`으로 옮긴다.

### 3-2. 반영할 때 나누는 법 (초안 1파일 → 앱 4자리)

| 초안의 것 | 앱에 들어가는 자리 |
|---|---|
| `items[]`의 본문 필드(`id·title·summary·behind_story·period·region·concept·field`) | 역사: `knowledge_db/batch_NN_….json`의 `history_facts` / 그 밖: `course_db/{분야}_{NN}_{과정}.json`의 `lessons` |
| `items[]`의 깊이 읽기 필드(`lesson·background·after·terms·talk·prereq_ids·related_ids·quick_choice·quiz·level·feed_short_title`) | `deep_layers/NN_{과정}.json`의 `deep["ID"]` |
| 편 순서 | 같은 `deep_layers` 파일의 `series: [{ id, lane, title, items:[…] }]` |
| `course_meta`의 설명·보물 | `course_db/catalog.json`의 `courses[과정ID]` + `fields[].groups[].courses`에 과정 ID 한 줄 |
| `visual_aid` | 만든 도식은 `public/js/diagrams*.js`의 `_DIAGRAMS`/`_VISUALS`(키 = 글 번호) — 규칙은 `docs/gemini/도식_가이드.md` |
| `fact_check` | 앱에는 넣지 않는다. 검수 근거로 초안에 남기고, `sure: false`인 사실은 본문에서 뺀다 |

오늘의 지혜(`CLQ_`·`IDC_`·`INS_`)는 `work_db/`, 영어는 `english_db/`·`knowledge_db/`의 기존 파일 형식을 그대로 따른다.

---

## 4. 대기실 상태값 — 기계가 읽는 장부

| 상태 | 뜻 | 누가 바꾸나 |
|---|---|---|
| `draft` | Gem이 쓰고 대기실에 올림 | Gem/사용자 (올릴 때) |
| `reviewed` | 사실·문체·`validateLesson` 검수 끝, 고칠 것 반영됨 | 검수한 쪽(Antigravity/Claude) |
| `approved` | 사용자가 넣자고 함 | 사용자 |
| `merged` | 앱 `public/data`에 들어가고 `npm test` 통과, 커밋됨 | 합친 쪽(Claude) — `merged_in`에 커밋/버전 |
| `rejected` | 넣지 않기로 함(이유 한 줄) | 사용자 |

- **장부 원본**: `scripts/knowledge/drafts_ledger.json` (`entries: [{ file, ids, status, merged_in, date, note }]`). 드라이브에는 같은 내용을 `00_대기실_장부.md`로 옮겨 둔다.
- 드라이브 파일 이름 앞에도 상태를 붙인다: `[초안]`, `[검수]`, `[승인]`, `[반영 v142]`, `[보류]`. 반영이 끝난 파일은 카테고리 폴더로 옮긴다.
- 장부와 상관없이 **실제로 들어갔는지**는 검사기가 판정한다. 대기실 파일을 내려받은 폴더로:
  ```bash
  npm run kb:drafts -- "<대기실 폴더>"
  ```
  파일마다 `[새 초안]` · `[이미 반영]`(모든 ID가 앱에 같은 제목으로 있음) · `[일부 반영]` · `[번호 겹침]`(앱의 다른 글과 ID가 같음) · `[JSON 없음]`으로 나온다. 구글 문서를 `.md`/`.txt`로 내보낸 파일도 안의 ```json 블록을 읽는다.

---

## 5. 새 시리즈는 쓰기 **전에** 등록한다

1. `지식DB_현황.md` 3번 표에서 쓰려는 접두어가 이미 있는지 본다.
2. 없으면 `scripts/knowledge/id_registry.json`의 `reserved`에 한 줄 넣는다 — `prefix`, `field`(분야), `course`(과정 ID), `status`, `note`. (`npm run kb:index` 하면 현황표 "예약된 접두어"에 나온다.)
3. **새 분야**(지금 6개 밖 — 예: 공간디자인, 심리철학)는 사용자가 분야를 정한 뒤에 쓴다. 기존 분야의 갈래로 넣을지, 분야를 새로 열지에 따라 지식 지도 화면이 달라진다.
4. 그다음에 Gem에게 "○○ 3편 채워줘".

현재 예약: `DSN` (공간디자인, 분야 결정 대기).
주의: **`PSY`는 이미 사용 중**("흔들리지 않는 사고의 도구들", 경제 분야). 심리철학 시리즈는 다른 접두어로 예약해야 한다.

---

## 6. ID 규칙

- 모양: `접두어_세자리` (`AC_001`). 역사는 `HI_` 하나로 계속 이어 간다.
- **다음 ID = 마지막 번호 + 1.** 중간에 빈 번호(예: `CLQ`, `IDC`)는 다시 쓰지 않는다 — 예전에 지운 글을 가리키는 사용자 기록이 남아 있을 수 있다.
- 앱에 들어간 ID는 **번호를 바꾸지 않는다.** 사용자가 저장한 글·읽은 기록이 ID로 이어져 있다.
- 연재 1편이 다른 접두어인 경우가 있다: `history_leadership`은 1편이 `HI_514`(명량해전)이고 2편부터 `LD_002`. `LD_001`은 없다.

## 7. 파일 이름 규칙 (새 파일부터)

이미 있는 파일 이름은 바꾸지 않는다(기록·커밋 메시지·드라이브 사본이 그 이름을 가리킨다). **새 파일**만 아래처럼:

| 자리 | 모양 | 예 |
|---|---|---|
| 앱 본문 | `course_db/{분야}_{분야 안 순서 NN}_{과정ID 짧게}.json` | `science_10_ocean.json` |
| 앱 깊이 읽기 | `deep_layers/{전체 순서 NN}_{과정ID}.json` — NN은 제작 순서(다음 번호), 뒤쪽은 과정 ID 그대로 | `56_space_design.json` |
| 드라이브 초안 | `[상태] YYYY-MM-DD_{과정ID}_{첫ID}-{끝ID}.json` | `[초안] 2026-12-14_space_design_DSN_001-003.json` |

`deep_layers`의 NN은 분야 안 순서가 아니라 전체 제작 순서다. 사람이 찾을 때는 NN이 아니라 **과정 ID**로 찾는다(현황표 2번에 과정 ID ↔ 파일이 나온다).

## 8. 반영 체크리스트 (PC, 합치는 쪽)

```
□ npm run kb:drafts -- "<대기실 폴더>"     → [번호 겹침]·[등록 안 된 접두어] 0건
□ 사실·문체 검수, terms {t,d} 3개, 제목 "표제어 — 질문?"
□ 3-2번 표대로 나눠 넣기 (본문 / deep / series / catalog)
□ npm run kb:check                         → 오류 0건
□ npm test                                 → 전부 통과 (kb-check 테스트가 실제 DB를 검사)
□ npm run kb:index                         → 현황표·중복방지 목록 갱신, 커밋에 포함
□ 드라이브 루트에 지식DB_현황.md · 중복방지_목록.md 다시 올리기 (Gem 지식 파일 교체)
□ drafts_ledger.json 과 드라이브 장부에 merged + 커밋 번호
□ docs/핸드오프.md 6번 작업 이력에 한 줄 + 7번 맨 위 "다음 세션 바로 시작" 갱신
```

## 9. 알아 둘 것 (나중 과제)

- **큰 파일**: `english_db/` 약 7.7MB, `knowledge_db/` 2.4MB, `deep_layers/` 2.2MB. 모두 **서버 메모리**에 올라가고 폰으로는 API가 필요한 만큼만 보낸다(`/data/english_db`는 직접 접근 404). 지금은 문제없지만, 더 커지면 과정별 청크 + 가벼운 인덱스로 나눈다.
- 예전 `npm run scan-ids`(`../scripts/_scan_ids.js`)는 work_db·knowledge_db만 본다. 과정·깊이 읽기까지 보는 `npm run kb:index`를 쓴다.
- 드라이브는 이 저장소에서 직접 고칠 수 없다(Claude 세션에 구글 드라이브 연결이 있을 때만). 드라이브 쪽 정리(이름 앞 상태 붙이기, 장부, Gem 지침 우선순위 교체)는 `docs/핸드오프.md` 7번의 맨 위 항목("드라이브 쪽 할 일")을 본다.
