# 빈 플레이스홀더 정리 & 대용량 지식 DB 인덱스·청크 분리 설계안

> **작성일**: 2026-12-14 (Gemini 작성 · 사용자 검토 후 코드 적용 예정)  
> **목적**: (1) 구글 드라이브·로컬 DB의 빈 플레이스홀더 파일 정리 기준 확정, (2) 영어 DB(약 7.8 MB) 및 드라이브 역사 통합본(`history_facts_all.json`, 약 760 KB)을 경량 인덱스 + 청크 파일 구조로 전환하기 위한 설계 제안.  
> **원칙**: 이 문서는 설계안이며, **사용자 확인 전에는 서버 로더·기존 데이터 파일 구조를 수정하지 않는다.**

---

## 1. 현황 실측 요약

### 1-1. 로컬 운영 앱 (`1. 아카이브_mobile/public/data/`)
| 경로 | 파일 수 | 총 용량 | 비고 |
|---|---:|---:|---|
| `english_db/` | 12개 | **7.76 MB** | `business-c1.json`(824 KB) ~ `culture-b1.json`(385 KB), 298편 수록 (향후 4,380편 확장 시 **약 110 MB** 예상) |
| `deep_layers/` | 57개 | 2.32 MB | 배치 파일 단위 분리 완료 (`26_wisdom_deep1.json` 369 KB, `50_deep_lv2_lv3.json` 244 KB) |
| `knowledge_db/` | 75개 | 2.19 MB | `batch_01~73` 단위 분리 완료 (`batch_01_business.json` 153 KB가 최대) |
| `course_db/` | 39개 | 1.04 MB | 과정별 1파일(평균 25~40 KB), `catalog.json` 인덱스와 분리됨 |
| `work_db/` | 46개 | 0.59 MB | 고전·고사성어·인사이트 배치 단위 분리 완료 |
| `archive.json` | 1개 | **4 B (`[]`)** | `server.js:69, 602` SQLite 원타임 마이그레이션 읽기 전용 시드 |

### 1-2. 구글 드라이브 `지식DB` 미러/작업 폴더
- `deep_wisdom_all.json`: 지혜 깊이 읽기 통합 백업용으로 생성된 빈 플레이스홀더(실제 운영 원본은 로컬 `deep_layers/20~26_*.json`에 이미 분할 저장 중).
- `history_facts_all.json` (약 760 KB): `01_인문_역사` 폴더의 전체 역사 단편 통합본. 단일 JSON이 커서 모바일 Gem 지식 첨부 시 컨텍스트 낭비·부분 파싱 오류 위험이 큼.

---

## 2. 빈 플레이스홀더 파일 정리 기준 (안)

| 파일 | 위치 | 판정 | 근거 및 조치안 |
|---|---|---|---|
| `deep_wisdom_all.json` | 드라이브 `06_오늘의_지혜` | **삭제(또는 `_archive/` 이관)** | 로컬 운영 DB(`deep_layers/20~26_*.json`)가 이미 완성·분리되어 있어 빈 통합본을 유지할 실익이 없고, Gem이 "비어 있는 DB"로 오인할 위험이 있음. |
| `public/data/archive.json` (4 B) | 로컬 `public/data/` | **유지 (삭제 금지)** | `server.js` 기동 시 마이그레이션 소스 경로(`ARCHIVE_JSON_PATH`)로 참조함. `[]` 빈 배열 4바이트는 무해하며, 추후 마이그레이션 코드 제거 단계에서 함께 정리하는 것이 안전. |
| `99_신규_초안_대기실/` 반영 완료 파일 | 드라이브 `99_신규_초안_대기실/` | **`99_merged_archive/` 이관 유지** | 현재 v2.1 규칙대로 대기실에는 미반영 초안만 두고, 중복 방지는 자동 생성되는 `docs/knowledge/지식DB_현황.md` + `중복방지_목록.md`로 단일화. |

---

## 3. 대용량 파일 인덱스 + 청크 분리 설계안

### 3-1. `public/data/english_db/` (현재 7.76 MB → 출시 목표 4,380편 시 ~110 MB)
현재는 `(topic)-(level).json` 12개 파일에 모든 편이 통째로 들어 있어, 4,380편까지 늘어나면 파일 하나당 **9~10 MB**에 달해 기동 메모리·Git diff·배치 병합 속도가 급격히 무거워진다.

#### 목표 디렉터리 구조
```text
public/data/english_db/
├── index.json                      # 경량 메타 인덱스 (~40 KB: id, topic, level, title, chunk, seq)
└── chunks/
    ├── daily-b1/
    │   ├── 001.json                # 30편 단위 청크 (~75 KB)
    │   ├── 002.json
    │   └── ...
    ├── business-c1/
    │   ├── 001.json
    │   └── ...
    └── ... (12개 조합)
```

#### `english_db/index.json` 스키마 (예시)
```json
{
  "schema_version": "2.0",
  "chunk_size": 30,
  "updated_at": "2026-12-14",
  "packs": {
    "daily-b1": { "count": 28, "chunks": ["chunks/daily-b1/001.json"] }
  },
  "items": [
    {
      "id": "EN_DAILY_B1_001",
      "pack": "daily-b1",
      "chunk": "chunks/daily-b1/001.json",
      "title": "A Quiet Morning Routine",
      "genre": "essay"
    }
  ]
}
```

#### 서버 로더(`public/lib/englishLibrary.js` / `server.js`) 동작 방식
1. **기동 시**: `index.json`(~40 KB)만 메모리에 상주시켜 오늘의 영어 선정·중복 제외·총편수 집계를 즉시 수행 (초기 RAM 사용량 **95% 이상 절감**).
2. **요청 시 (Lazy Load + LRU 캐시)**: `GET /api/english/today` 호출 시 선택된 편이 속한 **단일 청크 파일(~75 KB)**만 읽어 LRU 캐시(최대 8개 청크 ≈ 600 KB)에 보관.
3. **하위 호환 Fallback**: `index.json`이 없는 구환경/테스트에서는 기존 `daily-b1.json` 단일 파일 읽기 경로를 그대로 유지.

---

### 3-2. `history_facts_all.json` (~760 KB, 구글 드라이브 `01_인문_역사` 통합본)
앱 로컬(`public/data/knowledge_db/batch_*.json`)은 이미 연재·시대별로 15~30 KB 단위 분리되어 있으나, 구글 드라이브 통합본 `history_facts_all.json`만 760 KB 단일 파일로 남아 있다.

#### 목표 구조 (드라이브 `01_인문_역사/` 및 필요 시 백업 동기화)
```text
01_인문_역사/
├── history_index.json              # 전체 역사 ID·제목·시대·지역·연재·청크 경로 목록 (~45 KB)
└── chunks/
    ├── hist_kr_ancient_goryeo.json # 한국사 고대~고려 (~80 KB)
    ├── hist_kr_joseon_modern.json  # 한국사 조선~근현대 (~120 KB)
    ├── hist_cn_jp_eastasia.json    # 중국·일본·동아시아사 (~120 KB)
    ├── hist_west_ancient_med.json  # 그리스·로마·중세 유럽 (~140 KB)
    ├── hist_west_modern_us.json    # 대항해·프랑스·미국·근현대 (~160 KB)
    └── hist_themes_people.json     # 테마·인물 단편 (~140 KB)
```

#### 기대 효과
- **Gem 컨텍스트 효율**: 밖에서 폰으로 새 역사 초안을 만들 때 760 KB 전체가 아니라 `docs/knowledge/지식DB_현황.md` + 해당 시대 청크 1개(~100 KB)만 참조하면 되어 중복 검사와 속도가 크게 향상됨.
- **오류 격리**: 한 시대 파일에 JSON 문법 오류가 생겨도 전체 역사 DB가 멈추지 않음.

---

## 4. 단계별 적용 로드맵 (사용자 승인 후 착수)

1. **Phase 1 (드라이브 정리 · 무중단)**: `deep_wisdom_all.json` 빈 파일 정리 및 `history_facts_all.json` → 시대별 6청크 + `history_index.json` 분할 스크립트 작성.
2. **Phase 2 (`english_db` 청크 변환 + 로더 듀얼 모드)**: `scripts/english/split-chunks.js`로 12개 파일을 30편 단위 청크 + `index.json`으로 변환하고, `englishLibrary.js`에 청크 LRU 로더 추가 (`npm test` 전원 통과 확인).
3. **Phase 3 (구 단일 파일 제거 & 배포)**: 실서버 `/api/english/today`·`/api/encyclopedia` 검증 후 구 대용량 단일 파일 제거 및 `.dockerignore` 점검.

---

## 5. 확인 요청 사항 (결정 필요)
- [ ] `deep_wisdom_all.json` 빈 파일은 삭제(또는 `_archive` 이동)로 진행할까요?
- [ ] `english_db` 청크 크기는 **30편(약 75 KB, 약 1개월치)** 단위로 고정할까요?
- [ ] Phase 1~2 코드 작업은 **영어 4,380편 대량 확충 직전**에 바로 착수할까요, 아니면 지금 먼저 기반을 깔아 둘까요?
