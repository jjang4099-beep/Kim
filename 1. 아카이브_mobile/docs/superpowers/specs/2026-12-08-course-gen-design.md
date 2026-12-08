# 지식 과정 생성 흐름 A안 (짧은 설계, 2026-12-08)

> 사용자: "a안으로 해서 컨텐츠 늘리자"(Orca 없이, Gemini와는 지금처럼 따로). 콘텐츠는 "엄청 엄청" 많아야 하고, 세션 토큰은 넉넉지 않다 → 쓰기는 API가, Claude는 설계·검수만.
> 원칙(제품 방향 '콘텐츠 규모 기준'): 커리큘럼 → 배치 생성 → 생성 모델과 다른 모델의 검사 → 시드. 새 과정으로만 늘린다.

## 흐름 (`scripts/knowledge/build-course.js <spec>`)
1. **spec**(Claude가 씀, `scripts/knowledge/specs/<id>.json`): 과정 id·접두(AR)·분야/땅/갈래·제목·desc·ask(≤80자, ?로 끝)·보물(name·glyph)·씨앗 주제(사용자·로드맵의 것)·피할 인물/주제.
2. `outline` — Opus 5.5가 10편 목차(제목 "표제어 — 질문?"·concept·각도) — 이미 있는 모든 과정 제목·인물을 보여 줘서 겹치지 않게. Claude가 한 번 훑고 고칠 것만 고침.
3. `gen` — Opus 5.5 **배치**(생각 adaptive)로 편마다 본문(summary·behind_story)+깊이 읽기(lesson·background·terms 3·after·talk)+**사실 목록**(연도·인물·숫자마다 확실/불확실). 견본: 출근길의 공학 MC_003 한 편 + 콘텐츠 가이드 규칙.
4. **기계 검사**(`public/lib/courseGen.js validateLesson`, 무료): 제목 모양, 길이, terms 3, talk 해요체, background↔behind_story 겹침, 읽기 화면 문단 끊김(2·3문장)에서 "…때문이다"가 문단 첫 문장이 되지 않게, 불확실한 사실이 본문에 남지 않게.
5. `check` — **Sonnet 5.5 배치**(다른 모델)가 사실·전설 구분·문체(AI 티)·다른 과정과 겹침을 보고 pass / fix(필드 고침) / 의심 문장 표시. 의심 표시는 Claude가 확인(필요하면 웹 검색).
6. `assemble` — course_db·deep_layers·catalog(땅·물음·보물) 반영. 그림 glyph는 Claude가 kmap_art에 그리고 voyage 테스트에 추가. `npm test` → 로컬 확인 → 배포.

## 비용(가격표: lib/claudeBatch.js PRICE, 배치 절반)
편당 대략 생성 90원 + 검사 20원 → **과정(10편) 약 1,100원**. 첫 과정 「그림 한 점의 이야기」는 끝까지 Claude가 전부 읽고 사용자께 보여 준 뒤 늘린다. 늘릴 때는 묶음마다 견적을 먼저 드린다.

## 반목표
사실처럼 쓴 전설·지어낸 숫자, AI 티 문구, 이미 다룬 인물·원리 반복, 다 읽은 과정에 편 더하기, 검사 없이 바로 시드에 넣기.
