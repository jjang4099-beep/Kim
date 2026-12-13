# 지식DB 구조 지도와 규칙 — Gemini·Claude 공통 필독

> 처음 만듦: 2026-12-13 (Claude). 지식 콘텐츠를 **만들거나·검수하거나·앱에 넣기 전에** 이 문서를 먼저 읽는다.
> 코드 규칙은 `CLAUDE.md`, 화면 다듬기 규칙은 `GEMINI.md`. 콘텐츠 구조는 이 문서가 기준이다.
> 이 폴더의 다른 두 파일은 **자동 생성**이라 손으로 고치지 않는다:
> - `지식DB_현황.md` — 분야·과정·편 수, ID 접두어별 **다음 ID**, 검사 결과
> - `중복방지_목록.md` — 앱에 들어간 모든 글의 `ID 표제어` (Gem이 같은 주제를 다시 쓰지 않게)
> - `index.json` — 연재마다 `series_id · id_prefix · used_ids · next_available_id · episode_count · has_svg_count`(기계용)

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

**2026-12-13 현재** (자세한 숫자는 `지식DB_현황.md`): 본문 2,537개 · 깊이 읽기 1,017개 · 연재 59개 · 분류표 분야 6개(역사 / 경제 / 과학 / 기계 / 전기 / 미술·디자인) · 검사 오류 0건.

> 앱 쪽은 한 가지 형식으로 정리돼 있다(연재 59개 = 분류표 59개 과정, 용어 `{t, d}`). 여러 세대의 형식이 섞여 있는 곳은 드라이브 초안이고, 이를 흡수하는 곳이 두 군데다 — 읽을 때 서버의 변환 어댑터(`public/lib/deepLayer.js`, terms `{term,easy}`→`{t,d}`), 넣을 때 승격 스크립트(3-3번).

---

## 3. 표준 형식

### 3-1. 작성 형식 (드라이브 초안) — `schema_version: "2.1"` 표준 (2026-12-13 확정)

한 파일 = `{ "meta": {...}, "lessons": [...] }` (예전 `{ course_meta, items }`도 읽는다). 필드 정의 원본은 드라이브 `00_폰_제미나이_지식작성_마스터_프롬프트.txt`.

**`meta`** — Gem이 쓰는 것: `schema_version: "2.1"`, `series_id`, `series_title`, `level`, `category`, `batch_date`, `episodes`
**`meta` 상태 필드** — 승격 스크립트가 채운다(초안에 비어 있어도 됨):

| 필드 | 값 |
|---|---|
| `status` | `draft` · `reviewed` · `approved` · `merged` (버리면 `rejected`) |
| `field_id` | 분류표 분야 ID — `history` · `economy` · `science` · `mech` · `elec` · `art` |
| `group_id` | 분류표 갈래 ID — 예: `art_west`, `art_design`, `economy_deep` |
| `id_prefix` | 글 번호 접두어 — 예: `WTH`, `FIG`, `PSY`, `ART`, `DSN` |
| `target_db_file` | 들어간 앱 파일 — `[course_db/…, deep_layers/…]` (새 연재는 `series_id` 이름으로 만든다) |
| `merged_version` | 반영 날짜/버전 |

**`lessons[]` 한 편**: `id`, `title`(**"표제어 — 질문?"**), `summary`, `behind_story`, `background`, `talk`(해요체), `feed_short_title`, `level`, `terms`, `fact_check[]`, `visual_aid`, `quick_choice`, `prereq_ids`, `related_ids`, `reading_time_min`, `era`·`period`·`region`, (Lv.2) `comparison_matrix`·`quiz`, (Lv.3) `dilemma_brief`·`tradeoff_options`·`vote_prompt`

**용어**: `terms`는 정확히 3개. v2.1 `{ "term", "easy" }`와 옛 `{ "t", "d" }` **둘 다 받는다** — 서버가 `public/lib/deepLayer.js`(변환 어댑터)로 읽을 때 `{t, d}` 하나로 맞춘다. 승격 스크립트는 앱 파일에 `{t, d}`로 넣는다.

### 3-2. 검사 규칙 (`scripts/knowledge/v21.js`)

| 구분 | 내용 |
|---|---|
| **승격 차단** | 필수 필드 비어 있음(`title·summary·behind_story·background·talk·feed_short_title`) · `terms` 3개 아님 · `fact_check` 2건 미만 · `visual_aid` 없음 · `visual_aid.svg_code`가 `<svg viewBox="0 0 360 200">…</svg>`가 아님(스크립트·이벤트·외부 링크 금지) · **연재가 `catalog.json`에 없음** · 앱의 다른 글과 ID가 같음(제목이 다름) · 대기실 안 ID 중복 · Lv.2·3에 `era·period·region` 중 빠진 것 |
| 확인 필요(반영은 됨) | Lv.1 `summary` 3문단 6문장 아님 · `feed_short_title` 45자 넘음 · 홀수 번째 문장이 "…때문이다."로 끝남 · `prereq_ids`/`related_ids`가 없는 ID · 제목 모양 · Lv.1에 `era·period·region` 모두 없음(과학 원리형은 괜찮음) · `fact_check`에 `sure:false` |

**중고급 초안의 연재**: 초안의 `lv2_lv3_advanced`(항목은 `lv2_history_vs`, `lv3_war_room` 등)는 앱에서 세 연재로 들어간다 — Lv.3 → `deep_lv3_dilemma`, Lv.2 → 글 번호 갈래(`LV2_WTH_…`)가 공학·과학이면 `deep_lv2_tech`, 그 밖은 `deep_lv2_society`.

### 3-3. 승격 — 초안 1파일 → 앱 4자리 (`npm run kb:promote`)

```bash
npm run kb:promote -- "<대기실 폴더>"                              # 계획만 (파일 안 바꿈)
npm run kb:promote -- "<대기실 폴더>" --apply --out "<승격본 폴더>"  # 실제 반영
```

| 초안의 것 | 앱에 들어가는 자리 |
|---|---|
| 본문 필드 `id·title·summary·behind_story·period·region·era` (+ `field`는 분야 이름, `concept`은 제목의 표제어) | `course_db/*.json`의 `lessons` — 연재의 기존 파일, 새 연재면 `course_db/{분야}_{NN}_{series_id}.json` |
| **그 밖의 모든 필드** — `background·terms·talk·level·feed_short_title·quick_choice·prereq_ids·related_ids·reading_time_min·fact_check·visual_aid(svg_code 포함)·comparison_matrix·quiz·dilemma_brief·tradeoff_options·vote_prompt` | `deep_layers/*.json`의 `deep["ID"]` (`lesson` = `feed_short_title`) — 하나도 버리지 않는다 |
| 편 순서 | 같은 `deep_layers` 파일의 `series[].items` — 새 연재면 `deep_layers/{다음 NN}_{series_id}.json` |
| 과정 설명·보물 | `catalog.json` — **사람이 먼저** 등록(스크립트는 등록 안 된 연재를 막기만 함) |
| 버리는 것 | `category·order·series_id·series_title`(연재·분류표가 들고 있음) |

- **이미 앱에 있는 글**(같은 ID·같은 제목)은 글을 건드리지 않고 **앱에 빠진 필드만** 채운다(복구). 12-13에 WTH·FIG·PSY 1~6·중고급 9·10의 `visual_aid`·`fact_check`·`era`·`reading_time_min`을 이렇게 되살렸다.
- 끝나면 `--out` 폴더에 **승격본**(초안 + `meta.status: "merged"` 등 상태 필드 + 편마다 `merged_into`)이 생기고 `drafts_ledger.json`에 기록된다. 승격본은 드라이브 `99_신규_초안_대기실/99_merged_archive/`에 올린다.
- **화면**: 읽기 화면·배달 카드·저장한 글 상세는 먼저 도식 팩(`public/js/diagrams*.js`, 글 번호 키)을 찾고, **팩에 없는 글만** 데이터의 `visual_aid.svg_code`를 "한눈에 보는 원리" 카드로 보여 준다(`Mob.dataVisualHTML`, `<img src="data:image/svg+xml…">`, `labels`는 접힌 "그림 풀이"). 백과사전 시트는 팩 도식만.

오늘의 지혜(`CLQ_`·`IDC_`·`INS_`)는 `work_db/`, 영어는 `english_db/`·`knowledge_db/`, 역사 `HI_`는 `knowledge_db/`의 기존 파일 형식을 따른다(승격 스크립트는 아직 이 셋을 다루지 않음).

---

## 4. 대기실 상태값 — 기계가 읽는 장부

| 상태 | 뜻 | 누가 바꾸나 |
|---|---|---|
| `draft` | Gem이 쓰고 대기실에 올림 | Gem/사용자 (올릴 때) |
| `reviewed` | 사실·문체·검사 끝, 고칠 것 반영됨 | 검수한 쪽(Antigravity/Claude) |
| `approved` | 사용자가 넣자고 함 | 사용자 |
| `merged` | 앱 `public/data`에 들어가고 `npm test` 통과, 커밋됨 | 승격 스크립트 — `merged_version`·`merged_in` 기록 |
| `rejected` | 넣지 않기로 함(이유 한 줄) | 사용자 |

- **장부 원본**: `scripts/knowledge/drafts_ledger.json` (`entries: [{ file, ids, status, merged_in, date, note }]`). 드라이브 사본은 루트의 `00_대기실_장부.md`.
- **드라이브 정리**: 반영된 원본은 `99_신규_초안_대기실/99_merged_archive/`로 옮기고, 대기실에는 **아직 안 들어간 것만** 남긴다. (Claude의 드라이브 연결은 Claude가 만든 파일만 옮길 수 있어서, 원본 이동은 사용자가 드라이브에서 한다 — 같은 폴더에 승격본이 먼저 올라가 있다.)
- 장부와 상관없이 **실제로 들어갔는지**는 검사기가 판정한다:
  ```bash
  npm run kb:drafts -- "<대기실 폴더>" [--verbose]
  ```
  파일마다 `[새 초안]` · `[이미 반영]` · `[일부 반영]` · `[번호 겹침]` · `[JSON 없음]`과 v2.1 차단(✗)·확인 필요(·)가 나온다. 구글 문서를 `.md`/`.txt`로 내보낸 파일도 안의 ```json 블록을 읽는다.

---

## 5. 새 시리즈는 쓰기 **전에** 등록한다

1. `지식DB_현황.md` 3번 표(또는 `index.json`)에서 쓰려는 접두어가 이미 있는지 본다.
2. 없으면 `scripts/knowledge/id_registry.json`의 `reserved`에 한 줄 — `prefix`, `field`, `course`(series_id), `status`, `note`. 앱에 들어가면 그 줄은 지운다(그때부터 현황표에 자동으로 나온다).
3. **새 분야·새 갈래**는 사용자가 정한 뒤 `catalog.json`에 먼저 넣는다 — 안 넣으면 승격이 막힌다. (12-13: 미술 분야를 `미술·디자인`으로 넓히고 갈래 `art_design`(공간·UX 디자인)을 열었다.)
4. 그다음에 Gem에게 "○○ 3편 채워줘".

같은 연재에 편을 더할 때는 **같은 접두어**를 이어 쓴다 — 예: "심리철학"으로 만든 `PSY_007`은 앱의 `mental_models_tools`(흔들리지 않는 사고의 도구들) 7편째다.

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
| 앱 본문 | `course_db/{분야}_{분야 안 순서 NN}_{series_id}.json` | `art_04_space_design_secrets.json` |
| 앱 깊이 읽기 | `deep_layers/{전체 순서 NN}_{series_id}.json` — NN은 제작 순서(다음 번호), 뒤쪽은 series_id 그대로 | `57_space_design_secrets.json` |
| 드라이브 초안 | `YYYY-MM-DD_{주제}_{첫ID}_{끝ID}.json` (지금 Gem 방식 그대로) — 상태는 파일 이름이 아니라 `meta.status`·장부로 | `2026-12-13_공간디자인_DSN001_003.json` |

`deep_layers`의 NN은 분야 안 순서가 아니라 전체 제작 순서다. 사람이 찾을 때는 NN이 아니라 **과정 ID**로 찾는다(현황표 2번에 과정 ID ↔ 파일이 나온다).

## 8. 반영 체크리스트 (PC, 합치는 쪽)

```
□ 대기실 파일 내려받기 (드라이브 99_신규_초안_대기실)
□ npm run kb:drafts -- "<폴더>" --verbose   → 승격 차단(✗) 0건 (catalog 미등록이면 catalog.json 먼저)
□ 사실 검수 — 시점이 지난 사실(법·판결·통계)은 특히 다시 확인, 고친 곳은 fact_check.source_note에 남김
□ npm run kb:promote -- "<폴더>"            → 계획 확인 (새 글 / 복구 / 대상 파일)
□ npm run kb:promote -- "<폴더>" --apply --out "<승격본 폴더>"
□ npm run kb:check                          → 오류 0건
□ npm test                                  → 전부 통과 (실제 DB 검사 포함)
□ npm run kb:index                          → 현황표·중복방지 목록·index.json 갱신, 커밋에 포함
□ 드라이브: 승격본 → 99_merged_archive/, 루트에 00_대기실_장부.md · 지식DB_현황.md · 중복방지_목록.md 다시 올리기
□ docs/핸드오프.md 6번 작업 이력에 한 줄 + 7번 맨 위 "다음 세션 바로 시작" 갱신
```

## 9. 알아 둘 것 (나중 과제)

- **큰 파일**: `english_db/` 약 7.7MB, `knowledge_db/` 2.4MB, `deep_layers/` 2.5MB(svg_code 포함). 모두 **서버 메모리**에 올라가고 폰으로는 API가 필요한 만큼만 보낸다(`/data/english_db`는 직접 접근 404). 지금은 문제없지만, 더 커지면 과정별 청크 + 가벼운 인덱스로 나눈다.
- 예전 `npm run scan-ids`(`../scripts/_scan_ids.js`)는 work_db·knowledge_db만 본다. 과정·깊이 읽기까지 보는 `npm run kb:index`를 쓴다.
- 드라이브는 이 저장소에서 직접 고칠 수 없다(Claude 세션에 구글 드라이브 연결이 있을 때만). 드라이브 쪽 정리(이름 앞 상태 붙이기, 장부, Gem 지침 우선순위 교체)는 `docs/핸드오프.md` 7번의 맨 위 항목("드라이브 쪽 할 일")을 본다.
