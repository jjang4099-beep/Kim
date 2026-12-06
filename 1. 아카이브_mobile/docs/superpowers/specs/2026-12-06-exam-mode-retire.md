# 수험생 모드 걷어내기 — 정리 방향 (2026-12-06)

> 사용자: "수험생 모드는 이제 안 쓸 거라 정리 방향도 같이 잡아 줘." (11-28부터 `_EXAM_MASKED`로 입구만 가려 둔 상태)
> 제품 방향: 앱의 본질은 "나의 역사·나의 기록"(직장인·일반 성인). 수험생 모드는 그 길에서 벗어나 있어 되살리지 않는다.

## 지금 상태
- 입구는 닫혀 있다: `home.js _EXAM_MASKED: true` → 로그인하면 모두 `userMode='work'`, `/api/auth/mode`에 PROFESSIONAL 기록. 모드 카드·전환 버튼은 `hidden`.
- 그러나 코드·화면·서버·데이터는 그대로 남아 있다.
  - 앱: `js/app_exam.js`(652줄, `ExamMob`), `css/exam.css`(576줄), index의 수험생 DOM(D-day 머리, 오답/개념 탭, 대시보드, 오답 상세 창, 과목 칩, 보관/분석 버튼), home·add·feed·ency·auth·manage의 `exam` 분기.
  - 서버: `/api/exam/*` 8개(오답 PDF·오답 분석·배달·배달 저장·설정 2·오늘 요약·약점 분석), `PATCH /api/items/:id/wrong-review`, 시작할 때 `exam_vocab_*`·`exam_history_items` 테이블 생성·시드·이관, `exam_settings.json`, 사진 분석의 수험생 분기.
  - 콘텐츠: `public/data/exam_db/`(약 500KB, 영어 단어·한국사·과학).
  - 유저 데이터: 예전에 수험생 모드로 남긴 기록은 items의 `mode = EXAM_PREP` 행으로 남아 있다(지금도 조회되지 않음).

## 원칙
1. **유저 데이터는 지우지 않는다.** EXAM_PREP 행과 이미 만들어진 exam 테이블은 그대로 둔다(조회만 안 될 뿐). 필요해지면 나중에 내보내기를 따로 만든다.
2. **읽기 호환은 남긴다.** `lib/domain.js`의 `MODE_EXAM`·`normalizeMode`·`contentDomain`(examWord·wrongAnswer 판별)은 옛 행을 읽을 때 필요하니 둔다. 연대기(`chronicle.js`)가 옛 오답 기록을 그리는 부분도 둔다.
3. **모드라는 개념은 하나로 접는다.** 앱은 항상 PROFESSIONAL. API의 `mode` 파라미터와 서버의 모드 격리는 그대로 둬도 해가 없으니 손대지 않는다(바꾸면 위험만 크다).
4. 되돌리기는 git으로. 코드 삭제는 커밋 하나씩 나눠 되돌리기 쉽게.

## 단계
**1단계 — 앱에서 걷어내기** (데이터 위험 없음)
- `app_exam.js`·`exam.css` 파일과 로드 줄 삭제, index의 수험생 DOM 삭제(모드 카드의 수험생 칸·모드 전환 줄 포함).
- `_EXAM_MASKED` 분기 대신 고정: `_modeEnum()` → 항상 `'PROFESSIONAL'`, 로그인·`setMode`는 항상 `work`, `_applyMode`·관리 뷰·홈·배달의 exam 분기와 `ExamMob` 호출 삭제, 남기기 사진 분석의 수험생 분기 삭제, `state.examDaily` 등 수험생 상태 삭제.
- 확인: 로컬에서 홈·배우기·발자취·설정·남기기, 콘솔 오류 없음, 예전 `userMode='exam'`이 남은 기기도 work로 열리는지.

**2단계 — 서버에서 걷어내기**
- `/api/exam/*` 8개와 `PATCH /api/items/:id/wrong-review` 삭제, 사진 분석의 수험생 분기 삭제.
- 시작할 때 exam 테이블 만들기·시드·이관(`_seedExamKnowledge` 등) 호출 삭제 — 테이블 자체는 DROP 하지 않는다.
- `PATCH /api/auth/mode`는 PROFESSIONAL만 받는다(EXAM_PREP이 오면 PROFESSIONAL로 저장).
- `public/data/exam_db/` 삭제, 수험생 전용 프롬프트·헬퍼 삭제, 쓰는 곳이 없어진 패키지가 있으면 정리.
- 확인: `npm test`, 서버 기동 로그, 운영에서 `/api/exam/*` 404.

**3단계 — 문서**
- `CLAUDE.md`(모드 격리 절·ExamMob·exam_db·API 목록), `지식배달_콘텐츠_가이드.md`의 수험생 절, 핸드오프, 메모리(제품 방향의 '수험생 모드 가림' → '걷어냄').

## 하지 않는 것
- items 테이블의 `mode` 컬럼·인덱스 제거, EXAM_PREP 행 일괄 변환·삭제.
- 남기기의 옛 '지식/사진 분석' 패널 제거 — 수험생과 별개로 Gemini가 숨겨 둔 직장인 기능이라, 되살릴지 지울지는 따로 정한다.
