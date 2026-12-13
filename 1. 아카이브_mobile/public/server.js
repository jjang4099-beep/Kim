/**
 * SJ 지식 서재 (Knowledge Library) — server.js v5
 *
 * 실행:  node server.js  |  npm run dev (nodemon)
 * 환경변수:
 *   PORT=3000
 *   ANTHROPIC_API_KEY=sk-ant-...       (없으면 규칙 기반 동작)
 *   GEMINI_API_KEY=AIza...              (데일리 피드 생성용)
 *   PUBLIC_VAPID_KEY=B...               (Web Push 공개키)
 *   PRIVATE_VAPID_KEY=_...              (Web Push 비밀키)
 *   VAPID_EMAIL=mailto:you@example.com  (VAPID 연락처)
 *
 * ▶ v5 추가사항
 *   - Web Push 알림: 피드 생성 완료 시 스마트폰 즉시 알림
 *   - VAPID 기반 구독 관리 (data/push_subscriptions.json)
 *   - Share Target API: /share-handler, /api/inbox
 *   - POST /api/push/subscribe   → 구독 등록
 *   - DELETE /api/push/subscribe → 구독 해제
 *   - GET /api/push/vapid-key    → 공개키 반환
 *   - GET /share-handler         → 공유 시트 수신 경량 페이지
 *   - POST /api/inbox            → 공유된 콘텐츠 인박스 저장
 */

'use strict';
require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const fs           = require('fs');
const path         = require('path');
const cron         = require('node-cron');
const webpush      = require('web-push');
const multer       = require('multer');
const cookieParser = require('cookie-parser');
const bcrypt       = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const { initConnection, getSQLiteDB, _persistDB, _sqlQuery, _sqlGet } = require('./db/connection');
const ItemsDB = require('./db/items');
const UsersDB = require('./db/users');
const CategoriesDB = require('./db/categories');
const SummariesDB = require('./db/summaries');
const EnglishGoalsDB = require('./db/englishGoals');   // 목표형 영어 — 유저별 목표·최근 묶음
const ProgressDB = require('./db/progress');
const { DOMAINS, CATEGORY_TO_DOMAIN, getDomain, contentDomain, MODE_EXAM, MODE_PRO, normalizeMode, deriveItemMode } = require('./lib/domain');
const { generateToken, setAuthCookie, clearAuthCookie, requireAuth, getUserId } = require('./lib/auth');
const HistoryTimeline = require('./lib/historyTimeline');
const MonthlyLetter = require('./lib/monthlyLetter');
const EnglishDaily = require('./lib/englishDaily');
const { activeFeeds } = require('./lib/feedIds');
const DailyDoneDB = require('./db/dailyDone');        // 11-29 재구성: 오늘 끝낸 것(형광펜·연속일)
const RecordSummary = require('./lib/recordSummary'); // 홈 [나의 기록] 요약
const EnglishLib  = require('./lib/englishLibrary');  // 매일 영어 — 주제·수준표·검증
const EnglishPlan = require('./lib/englishPlan');     // 오늘 주제·한 편 고르기
const EnglishLibraryDB = require('./db/englishLibrary');
const EnglishUserDB    = require('./db/englishUser');
const SpecialDays   = require('./lib/specialDays');   // 소중한 날(11-30) — 음력 포함 다음 날짜 계산
const EncyLib = require('./lib/encyclopedia');      // 12-06 나의 백과사전 — 항목 엮기
const { normalizeDeep } = require('./lib/deepLayer'); // 12-13 깊이 읽기 변환 어댑터 — terms {term,easy}→{t,d}
const EncyDB  = require('./db/encyclopedia');       // 12-06 되새김·수문장 답·공유(유저 격리)
const SpecialDaysDB = require('./db/specialDays');   // 11-29 재구성: 시황(미국·한국) 제거       // 목표형 영어 — 매일 묶음       // 나의 역사 — 월간 편지   // 역사 연표 지도 — 연도·갈래 단계·다음 편
const DeliverySlots = require('./lib/deliverySlots'); // 통합 최대 5슬롯 일일 배달 편성 엔진

const PORT                   = process.env.PORT || 3000;
/* DATA_DIR: Fly.io 볼륨 경로(/data)를 env로 주입, 로컬은 기존 경로 유지 */
const _DATA_DIR              = process.env.DATA_DIR || path.join(__dirname, 'data');
const _SEED_DIR              = path.join(__dirname, 'data'); // 시드 파일은 항상 컨테이너 내부
const SQLITE_PATH            = path.join(_DATA_DIR, 'archive.db');
const ARCHIVE_JSON_PATH      = path.join(_SEED_DIR, 'archive.json');  // 마이그레이션 소스용 (읽기전용 시드)
const DAILY_FEEDS_PATH       = path.join(_DATA_DIR, 'dailyFeeds.json');
const SUBSCRIPTIONS_PATH     = path.join(_SEED_DIR, 'subscriptions.json'); // 읽기전용 카탈로그 — 컨테이너 내장
const USERS_PATH             = path.join(_DATA_DIR, 'users.json');
const PUSH_SUBS_PATH         = path.join(_DATA_DIR, 'push_subscriptions.json');

/* 영어 테마 카테고리 — 관리 화면 체크박스·시드 검증이 같은 목록을 본다.
   여기에 없는 값으로 팩을 만들면 어떤 설정으로도 매칭되지 않아 콘텐츠가 죽는다.
   (옛 office_email은 2026-09에 폐기됨) */
/* everyday_situations(09-28~): 날씨·가게에서 사고팔기·은행·미용실·전화 예약·택배처럼 '상황'별로 떼어 낸 표현 */
const EN_THEME_CATEGORIES = new Set(['business_meeting', 'daily_travel', 'drama_spoken', 'everyday_situations']);

// DOMAINS / CATEGORY_TO_DOMAIN / getDomain / MODE_EXAM / MODE_PRO / normalizeMode / deriveItemMode
// → public/lib/domain.js로 이관 (db/items.js와 공유)

// ── 이미지 업로드 디렉토리 + multer 설정 ──
/* ⚠️ 반드시 _DATA_DIR(Fly.io 영구 볼륨 /data) 아래에 둘 것 —
   예전엔 public/uploads/(컨테이너 내부)에 저장해서 재배포할 때마다 업로드 사진이 전부 사라졌다.
   DB(archive.db)에는 사진 URL이 남아있는데 파일만 없어져 404가 나던 버그(2026-09-10 수정). */
const UPLOADS_DIR = path.join(_DATA_DIR, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  dest: UPLOADS_DIR,
  limits: { fileSize: 10 * 1024 * 1024 },   // 10 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('이미지 파일만 업로드 가능합니다.'));
  }
});

// ── Web Push VAPID 설정 ──
(function initVapid() {
  const pub   = process.env.PUBLIC_VAPID_KEY;
  const priv  = process.env.PRIVATE_VAPID_KEY;
  const email = process.env.VAPID_EMAIL || 'mailto:admin@sj-library.app';
  if (pub && priv) {
    webpush.setVapidDetails(email, pub, priv);
    console.log('[Push] VAPID 설정 완료');
  } else {
    console.warn('[Push] VAPID 키 미설정 — 웹 푸시 비활성화');
  }
})();

const app = express();
app.use(cors());
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/data/english_db', (req, res) => res.status(404).end());   // 매일 영어 라이브러리는 API로만(11-30)
app.use(express.static(__dirname));  // server.js가 public/ 안에 있으므로 __dirname이 곧 public 폴더
// 업로드된 이미지 정적 서빙 (URL: /uploads/파일명)
app.use('/uploads', express.static(UPLOADS_DIR));

/* ══════════════════════════════════════════════════
   인증 전역 가드 — /api/* 는 아래 화이트리스트를 제외하곤 모두 로그인 필요.
   화이트리스트: 인증 자체 라우트 + 순수 공용 참조 데이터(유저별 데이터 없음)
══════════════════════════════════════════════════ */
const PUBLIC_API_PATHS = new Set([
  '/api/auth/register', '/api/auth/login', '/api/auth/logout', '/api/auth/me',
  '/api/en-theme/today', '/api/en-theme/list',
  '/api/push/vapid-key',
  '/health',
]);
app.use('/api', (req, res, next) => {
  /* app.use('/api', ...) 마운트 하위에서 req.path는 '/api' 프리픽스가 이미 잘려있음
     (예: '/api/auth/register' → '/auth/register') — 화이트리스트는 전체 경로 기준이므로
     originalUrl에서 쿼리스트링만 떼어내 비교한다 */
  const fullPath = req.originalUrl.split('?')[0];
  if (PUBLIC_API_PATHS.has(fullPath) || fullPath.startsWith('/api/country/') || fullPath.startsWith('/api/share/')) return next();   // 12-06 백과사전 공유 — 토큰으로만 조회
  return requireAuth(req, res, next);
});

// ══════════════════════════════════════════════════
//  범용 JSON 헬퍼 (users, subscriptions, dailyFeeds 등 소형 파일용)
// ══════════════════════════════════════════════════

function readJSON(filePath, fallback = []) {
  if (!fs.existsSync(filePath)) return fallback;
  try { return JSON.parse(fs.readFileSync(filePath, 'utf-8')); }
  catch { return fallback; }
}

function writeJSON(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ══════════════════════════════════════════════════
//  SQLite — 메인 아카이브 DB (archive.db)
//  sql.js 사용 — 순수 JavaScript WASM, 네이티브 컴파일 불필요
//  • items 테이블: id PK + 검색용 컬럼 + data(JSON 전문)
//  • 서버 기동 시 archive.json이 있으면 원타임 마이그레이션
//  • WAL 대신 직접 파일 저장 방식 (sql.js 특성상)
// ══════════════════════════════════════════════════

async function initSQLiteDB() {
  await initConnection(SQLITE_PATH);
  getSQLiteDB().run(`
    /* ── 유저 아카이브 아이템 ──
       mode: 저장 당시 활성 모드 — 'EXAM_PREP'(수험생) | 'PROFESSIONAL'(직장인)
             모드별 서재/홈 피드 완전 격리(Isolation)의 기준 컬럼 */
    CREATE TABLE IF NOT EXISTS items (
      id         TEXT PRIMARY KEY,
      category   TEXT NOT NULL DEFAULT 'inbox',
      mode       TEXT NOT NULL DEFAULT 'PROFESSIONAL',
      date       TEXT,
      created_at TEXT,
      data       TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_items_category   ON items(category);
    CREATE INDEX IF NOT EXISTS idx_items_date       ON items(date);
    CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at);
    /* mode 인덱스는 _migrateItemModes()에서 생성 — 기존 테이블의 컬럼 추가(ALTER) 이후 */

    /* ══════════════════════════════════════════════════
       영어 테마 팩 스키마 — 어드민 선행 생성, 런타임 AI 호출 없음
    ══════════════════════════════════════════════════ */

    /* 상위 테마 테이블 */
    CREATE TABLE IF NOT EXISTS english_themes (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      pack_id              TEXT UNIQUE NOT NULL,
      theme_title          TEXT NOT NULL,
      theme_title_en       TEXT    DEFAULT '',
      theme_key            TEXT    DEFAULT '',
      theme_category       TEXT    DEFAULT '',          -- 관리 화면 테마 체크박스와 대응: business_meeting|daily_travel|drama_spoken
      level                TEXT    DEFAULT 'intermediate',
      delivery_date        TEXT,                       -- YYYY-MM-DD, NULL=미지정
      master_paragraph_en  TEXT    NOT NULL DEFAULT '',
      master_paragraph_ko  TEXT    NOT NULL DEFAULT '',
      highlights_json      TEXT    DEFAULT '[]',       -- JSON 배열
      created_at           TEXT    DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_et_pack_id  ON english_themes(pack_id);
    CREATE INDEX IF NOT EXISTS idx_et_date     ON english_themes(delivery_date);

    /* 하위 개별 표현 테이블 (theme_id FK) */
    CREATE TABLE IF NOT EXISTS english_expressions (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      theme_id         INTEGER NOT NULL REFERENCES english_themes(id) ON DELETE CASCADE,
      expression_order INTEGER NOT NULL,
      expr_id          TEXT UNIQUE,
      expression       TEXT NOT NULL,
      meaning          TEXT NOT NULL,
      nuance_story     TEXT DEFAULT '',
      dialogue_en      TEXT DEFAULT '',
      dialogue_ko      TEXT DEFAULT '',
      example_en       TEXT DEFAULT '',
      example_ko       TEXT DEFAULT '',
      practice_en      TEXT DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_ee_theme_id ON english_expressions(theme_id);
    CREATE INDEX IF NOT EXISTS idx_ee_order    ON english_expressions(theme_id, expression_order);

    /* ══════════════════════════════════════════════════
       유저 커스텀 카테고리
    ══════════════════════════════════════════════════ */
    CREATE TABLE IF NOT EXISTS user_categories (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      emoji      TEXT    DEFAULT '📁',
      color      TEXT    DEFAULT '#6b7280',
      sort_order INTEGER DEFAULT 0,
      is_default INTEGER DEFAULT 0,
      modes      TEXT    DEFAULT 'both',
      created_at TEXT    DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_uc_sort ON user_categories(sort_order);

    /* ══════════════════════════════════════════════════
       인증 — 이메일 로그인 유저 (구글/카카오는 provider 확장 시 추가)
    ══════════════════════════════════════════════════ */
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name          TEXT DEFAULT '',
      current_mode  TEXT NOT NULL DEFAULT 'PROFESSIONAL',
      created_at    TEXT NOT NULL,
      last_login_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    /* 모드 '시기' — 언제부터 언제까지 수험생/일반인이었나.
       연대기에서 인생 구간 띠를 그리고, 졸업 결산의 기간을 정하는 근거가 된다.
       ⚠️ 소급 불가 — 지금부터 쌓이는 것만 남는다. */
    CREATE TABLE IF NOT EXISTS user_mode_periods (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    TEXT NOT NULL,
      mode       TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_ump_user ON user_mode_periods(user_id, started_at);

    /* 지식 퀘스트 — 단계 보스전 결과(유저별). 새 테이블만 추가, 기존 데이터는 건드리지 않는다 */
    CREATE TABLE IF NOT EXISTS user_boss_clears (
      user_id    TEXT NOT NULL,
      stage_id   TEXT NOT NULL,
      best       INTEGER DEFAULT 0,
      tries      INTEGER DEFAULT 0,
      cleared_at TEXT,
      PRIMARY KEY (user_id, stage_id)
    );
  `);
  _migrateFromJSON();
  _migrateLegacyDomains();
  _migrateContentDomains();
  _migrateItemModes();
  _migrateItemsUserId();
  _migrateCategoriesUserId();
  _migrateEnExpressionsExampleKo();
  _migrateEnThemesCategory();
  _migrateSeedModePeriods();
  _seedEnglishThemes();
  _migrateVocabPackContext();          // 팩 시드 이후에 돌아야 팩을 찾을 수 있다
  _seedDefaultCategories();
  _migrateCreateOwnerAccount();
  _importLifeRecords();                // 볼륨의 life_import/*.json — 계정에 사진 기록 일괄 추가
  _applyPasswordReset();               // 볼륨의 pw_reset.json — 소유자가 직접 만든 비밀번호 해시 적용
  _persistDB();
  console.log('[SQLite] DB 초기화 완료 →', SQLITE_PATH);
}

/** items.user_id 컬럼 추가(없으면) — 기존 행은 DEFAULT로 자동 백필됨 */
function _migrateItemsUserId() {
  try {
    const cols = getSQLiteDB().exec('PRAGMA table_info(items)');
    const hasUserId = cols.length && cols[0].values.some(row => row[1] === 'user_id');
    if (!hasUserId) {
      getSQLiteDB().run(`ALTER TABLE items ADD COLUMN user_id TEXT NOT NULL DEFAULT 'usr_legacy_owner'`);
      console.log('[SQLite] items.user_id 컬럼 추가 완료 (기본값: usr_legacy_owner)');
    }
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id)');
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_items_user_mode ON items(user_id, mode, created_at)');
  } catch (e) {
    console.warn('[SQLite] user_id 마이그레이션 실패 (무시):', e.message);
  }
}

/** user_categories.user_id 컬럼 추가(없으면) — 카테고리도 유저별로 격리 */
function _migrateCategoriesUserId() {
  try {
    const cols = getSQLiteDB().exec('PRAGMA table_info(user_categories)');
    const hasUserId = cols.length && cols[0].values.some(row => row[1] === 'user_id');
    if (!hasUserId) {
      getSQLiteDB().run(`ALTER TABLE user_categories ADD COLUMN user_id TEXT NOT NULL DEFAULT 'usr_legacy_owner'`);
      console.log('[SQLite] user_categories.user_id 컬럼 추가 완료');
    }
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_uc_user_id ON user_categories(user_id)');
  } catch (e) {
    console.warn('[SQLite] user_categories user_id 마이그레이션 실패 (무시):', e.message);
  }
}

/**
 * english_expressions.example_ko 컬럼 추가(없으면) + 기존 행 백필.
 * _seedEnglishThemes()는 INSERT OR IGNORE라 이미 시드된 행은 새 컬럼값을 못 받으므로,
 * knowledge_db/*.json을 다시 읽어 expr_id 기준으로 example_ko가 비어있는 행만 UPDATE한다. 멱등.
 */
function _migrateEnExpressionsExampleKo() {
  try {
    const cols = getSQLiteDB().exec('PRAGMA table_info(english_expressions)');
    const hasCol = cols.length && cols[0].values.some(row => row[1] === 'example_ko');
    if (!hasCol) {
      getSQLiteDB().run(`ALTER TABLE english_expressions ADD COLUMN example_ko TEXT DEFAULT ''`);
      console.log('[SQLite] english_expressions.example_ko 컬럼 추가 완료');
    }
    const kdbDir = path.join(__dirname, 'data', 'knowledge_db');
    if (!fs.existsSync(kdbDir)) return;
    const upd = getSQLiteDB().prepare(
      `UPDATE english_expressions SET example_ko = ? WHERE expr_id = ? AND (example_ko IS NULL OR example_ko = '')`
    );
    let backfilled = 0;
    for (const file of fs.readdirSync(kdbDir).filter(f => f.endsWith('.json'))) {
      try {
        const batch = JSON.parse(fs.readFileSync(path.join(kdbDir, file), 'utf8'));
        for (const pack of (batch.english_theme_packs || [])) {
          for (const expr of (pack.expressions || [])) {
            if (!expr.example_ko) continue;
            upd.run([expr.example_ko, expr.id]);
            backfilled++;
          }
        }
      } catch (e) {
        console.warn(`[EnTheme example_ko] ${file} 파싱 실패:`, e.message);
      }
    }
    upd.free();
    if (backfilled) console.log(`[SQLite] english_expressions.example_ko 백필 시도 ${backfilled}건`);
  } catch (e) {
    console.warn('[SQLite] example_ko 마이그레이션 실패 (무시):', e.message);
  }
}

/**
 * english_themes.theme_category 컬럼 추가(없으면) + 기존 행 백필.
 * knowledge_db/*.json을 다시 읽어 pack_id 기준으로 theme_category가 비어있는 행만 UPDATE한다. 멱등.
 */
/**
 * 기존 유저에게 첫 모드 시기를 하나 열어준다 (멱등).
 *
 * ⚠️ 과거 전환 이력은 기록된 적이 없어 복원이 불가능하다. 추측해서 만들지 않고,
 *    "가입 시점부터 지금 모드로 쭉"이라는 한 구간만 연다. 지금부터의 전환은 정확히 쌓인다.
 */
function _migrateSeedModePeriods() {
  try {
    const users = _sqlQuery('SELECT id, current_mode, created_at FROM users', []);
    let seeded = 0;
    for (const u of users) {
      const has = _sqlGet('SELECT id FROM user_mode_periods WHERE user_id = ? LIMIT 1', [u.id]);
      if (has) continue;
      if (UsersDB.recordModeChange(u.id, u.current_mode || MODE_PRO, u.created_at || new Date().toISOString())) {
        seeded++;
      }
    }
    if (seeded) console.log(`[SQLite] 모드 시기 최초 기록 ${seeded}명 (가입 시점 기준)`);
  } catch (e) {
    console.warn('[SQLite] 모드 시기 시드 실패 (무시):', e.message);
  }
}

function _migrateEnThemesCategory() {
  try {
    const cols = getSQLiteDB().exec('PRAGMA table_info(english_themes)');
    const hasCol = cols.length && cols[0].values.some(row => row[1] === 'theme_category');
    if (!hasCol) {
      getSQLiteDB().run(`ALTER TABLE english_themes ADD COLUMN theme_category TEXT DEFAULT ''`);
      console.log('[SQLite] english_themes.theme_category 컬럼 추가 완료');
    }
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_et_category ON english_themes(theme_category)');
    const kdbDir = path.join(__dirname, 'data', 'knowledge_db');
    if (!fs.existsSync(kdbDir)) return;
    /* 빈 값뿐 아니라 **허용 목록에 없는 값**도 시드 파일 기준으로 되돌린다.
       예전엔 빈 값만 백필해서, 잘못된 카테고리로 한 번 들어간 행(PACK_EN_041='feedback')이
       시드 JSON을 고쳐도 DB에 그대로 남아 계속 배달되지 않았다. */
    const allow = [...EN_THEME_CATEGORIES].map(c => `'${c}'`).join(',');
    const upd = getSQLiteDB().prepare(
      `UPDATE english_themes SET theme_category = ?, level = ?
       WHERE pack_id = ?
         AND (theme_category IS NULL OR theme_category = '' OR theme_category NOT IN (${allow}))`
    );
    let backfilled = 0;
    for (const file of fs.readdirSync(kdbDir).filter(f => f.endsWith('.json'))) {
      try {
        const batch = JSON.parse(fs.readFileSync(path.join(kdbDir, file), 'utf8'));
        for (const pack of (batch.english_theme_packs || [])) {
          if (!pack.theme_category) continue;
          upd.run([pack.theme_category, pack.level || 'intermediate', pack.id]);
          backfilled++;
        }
      } catch (e) {
        console.warn(`[EnTheme theme_category] ${file} 파싱 실패:`, e.message);
      }
    }
    upd.free();
    if (backfilled) console.log(`[SQLite] english_themes.theme_category 백필 시도 ${backfilled}건`);
  } catch (e) {
    console.warn('[SQLite] theme_category 마이그레이션 실패 (무시):', e.message);
  }
}

/**
 * 레거시 소유자 계정 자동 생성 — usr_legacy_owner에 실제 로그인 가능한 이메일/비번을 부여.
 * OWNER_EMAIL / OWNER_TEMP_PASSWORD 미설정 시 건너뜀(로컬 최초 부팅 등). 멱등.
 */
/**
 * 라이프(추억) 기록 일괄 가져오기 — {DATA_DIR}/life_import/*.json
 * 10-25 사용자 요청: 휴대폰의 파리 여행 사진을 날짜별 기록으로 남겨 달라.
 * 로그인 세션 없이 넣어야 해서, 볼륨에 둔 파일을 부팅 때 한 번 읽는다.
 *   파일 형식: { email, label, replace?, items: [ { id, title, text, date, createdAt, life: { photos:['/uploads/..'], place, ... } } ] }
 *   ⚠️ /uploads는 로그인 없이 열리므로 사진 파일명은 추측할 수 없는 무작위 이름으로 올릴 것.
 * - 사진은 미리 {DATA_DIR}/uploads 에 올려 둔다(개인 사진이라 리포·이미지에는 넣지 않는다).
 * - 이미 있는 id는 건너뛴다(멱등). 처리한 파일은 .done 으로 이름을 바꾼다.
 * - 넣기 전에 DB를 백업한다.
 */
function _importLifeRecords() {
  const dir = path.join(_DATA_DIR, 'life_import');
  let files = [];
  try { files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')) : []; } catch {}
  if (!files.length) return;
  try {
    const bak = `${SQLITE_PATH}.bak-lifeimport-${Date.now()}`;
    fs.copyFileSync(SQLITE_PATH, bak);
    console.log(`[LifeImport] 가져오기 전 DB 백업 → ${bak}`);
  } catch (e) {
    console.warn('[LifeImport] 백업 실패 — 가져오기를 건너뜀:', e.message);
    return;
  }
  for (const f of files) {
    const fp = path.join(dir, f);
    try {
      const b = JSON.parse(fs.readFileSync(fp, 'utf8'));
      const user = UsersDB.findUserByEmail(b.email);
      if (!user) { console.warn(`[LifeImport] ${f}: 계정을 찾지 못함 — 건너뜀`); continue; }
      const have = new Set(ItemsDB.getItemsByUser(user.id).map(i => i.id));
      let added = 0, missing = 0;
      for (const it of (b.items || [])) {
        if (!it.id || (have.has(it.id) && !b.replace)) continue;   // replace:true면 같은 id를 덮어쓴다(사진 경로 교체 등)
        const photos = (it.life?.photos || []).filter(u => fs.existsSync(path.join(UPLOADS_DIR, path.basename(u))));
        missing += (it.life?.photos || []).length - photos.length;
        ItemsDB.insertItem(user.id, {
          ...it, category: 'life', contentType: 'life', mode: 'PROFESSIONAL',
          life: { ...(it.life || {}), photos },
        });
        added++;
      }
      fs.renameSync(fp, fp + '.done');
      console.log(`[LifeImport] ${f} (${b.label || ''}): 기록 ${added}개 추가${missing ? `, 없는 사진 ${missing}장 제외` : ''}`);
    } catch (e) {
      console.warn(`[LifeImport] ${f} 처리 실패:`, e.message);
    }
  }
}

/**
 * 비밀번호 재설정 — {DATA_DIR}/pw_reset.json = { email, password_hash }
 * 10-25: 비밀번호 찾기 기능이 없어 소유자가 로그인하지 못했다.
 * 소유자가 자기 터미널에서 scripts/reset-password.js 를 실행해 새 비밀번호를 직접 입력하면,
 * 그 컴퓨터에서 bcrypt 해시만 만들어 이 파일로 올린다(평문 비밀번호는 서버·파일 어디에도 남지 않는다).
 * 부팅 때 한 번 적용하고 파일을 지운다. 해시 형식이 아니면 적용하지 않는다.
 */
function _applyPasswordReset() {
  const fp = path.join(_DATA_DIR, 'pw_reset.json');
  if (!fs.existsSync(fp)) return;
  try {
    const { email, password_hash } = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const user = UsersDB.findUserByEmail(email);
    if (!user) {
      console.warn('[Auth] 비밀번호 재설정: 계정을 찾지 못함');
    } else if (!/^\$2[aby]\$\d{2}\$.{53}$/.test(String(password_hash || ''))) {
      console.warn('[Auth] 비밀번호 재설정: bcrypt 해시 형식이 아님 — 적용 안 함');
    } else {
      const stmt = getSQLiteDB().prepare('UPDATE users SET password_hash=? WHERE id=?');
      stmt.run([password_hash, user.id]);
      stmt.free();
      console.log(`[Auth] 비밀번호 재설정 적용 (${user.email})`);
    }
  } catch (e) {
    console.warn('[Auth] 비밀번호 재설정 실패:', e.message);
  } finally {
    try { fs.unlinkSync(fp); } catch {}
  }
}

function _migrateCreateOwnerAccount() {
  try {
    const existing = _sqlGet('SELECT id FROM users WHERE id = ?', ['usr_legacy_owner']);
    if (existing) return;
    const email = process.env.OWNER_EMAIL;
    const pw    = process.env.OWNER_TEMP_PASSWORD;
    if (!email || !pw) {
      console.warn('[Auth] OWNER_EMAIL/OWNER_TEMP_PASSWORD 미설정 — 기존 데이터 소유 계정 생성 건너뜀');
      return;
    }
    const stmt = getSQLiteDB().prepare(
      'INSERT INTO users (id, email, password_hash, name, created_at, current_mode) VALUES (?,?,?,?,?,?)'
    );
    stmt.run(['usr_legacy_owner', email.toLowerCase().trim(), bcrypt.hashSync(pw, 10), 'SJ', new Date().toISOString(), 'PROFESSIONAL']);
    stmt.free();
    console.log(`[Auth] 기존 데이터 소유 계정 생성 완료 (${email})`);
  } catch (e) {
    console.warn('[Auth] 소유 계정 생성 실패 (무시):', e.message);
  }
}

/**
 * 기존 items 테이블에 mode 컬럼이 없으면 추가하고, 기존 행을 콘텐츠 기반으로 백필.
 * - exam 아이템(domain/category==='exam' || type==='wrong_answer' || wrongAnswer) → EXAM_PREP
 * - 그 외 → PROFESSIONAL
 * 멱등: mode가 이미 채워진 행은 건너뜀.
 */
function _migrateItemModes() {
  try {
    /* 1) 컬럼 존재 여부 확인 (CREATE TABLE IF NOT EXISTS는 컬럼 추가 안 함) */
    const cols = getSQLiteDB().exec('PRAGMA table_info(items)');
    const hasMode = cols.length && cols[0].values.some(row => row[1] === 'mode');
    if (!hasMode) {
      getSQLiteDB().run(`ALTER TABLE items ADD COLUMN mode TEXT NOT NULL DEFAULT '${MODE_PRO}'`);
      console.log('[SQLite] items.mode 컬럼 추가 완료');
    }
    /* mode 인덱스 — 컬럼 보장 후 항상 생성 (신규/기존 DB 공통) */
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_items_mode ON items(mode)');
    getSQLiteDB().run('CREATE INDEX IF NOT EXISTS idx_items_mode_created ON items(mode, created_at)');

    /* 2) 백필 — 데이터 JSON으로 모드 추론하여 컬럼 + JSON 동기화 */
    const rows = getSQLiteDB().exec('SELECT id, data, mode FROM items');
    if (!rows.length) return;
    const upd = getSQLiteDB().prepare('UPDATE items SET mode=?, data=? WHERE id=?');
    let migrated = 0;
    for (const [id, data, mode] of rows[0].values) {
      let item;
      try { item = JSON.parse(data); } catch { continue; }
      const already = item.mode && (mode === MODE_EXAM || mode === MODE_PRO) && mode === normalizeMode(item.mode);
      if (already) continue;
      const resolved = deriveItemMode(item);
      item.mode = resolved;
      upd.run([resolved, JSON.stringify(item), id]);
      migrated++;
    }
    upd.free();
    if (migrated) console.log(`[SQLite] items.mode 백필 완료 (${migrated}개)`);
  } catch (e) {
    console.warn('[SQLite] mode 마이그레이션 실패 (무시):', e.message);
  }
}

// _persistDB / getSQLiteDB / _sqlQuery / _sqlGet → public/db/connection.js로 이관

function _migrateFromJSON() {
  const result = getSQLiteDB().exec('SELECT COUNT(*) AS c FROM items');
  const count  = result[0]?.values[0][0] ?? 0;
  if (count > 0) return;
  if (!fs.existsSync(ARCHIVE_JSON_PATH)) return;
  try {
    const rows = JSON.parse(fs.readFileSync(ARCHIVE_JSON_PATH, 'utf-8'));
    if (!Array.isArray(rows) || !rows.length) return;
    const stmt = getSQLiteDB().prepare(
      'INSERT OR IGNORE INTO items (id, category, mode, date, created_at, data) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const item of rows) {
      item.mode = deriveItemMode(item);
      stmt.run([
        item.id        || uuidv4(),
        item.category  || 'inbox',
        item.mode,
        item.date      || '',
        item.createdAt || '',
        JSON.stringify(item)
      ]);
    }
    stmt.free();
    console.log(`[SQLite] archive.json 마이그레이션 완료 (${rows.length}개)`);
  } catch (e) {
    console.warn('[SQLite] 마이그레이션 실패 (무시):', e.message);
  }
}

/* ══════════════════════════════════════════════════════════
   영어 테마 팩 — 시드 / 쿼리 유틸리티
   knowledge_db/*.json → english_themes / english_expressions
   (INSERT OR IGNORE → 멱등, 재시작마다 안전 실행)
══════════════════════════════════════════════════════════ */

/** dialogue 필드가 {A,B,...} 객체 형태(batch_19+)여도 "A: ...\nB: ..." 문자열로 통일 —
    SQL TEXT 컬럼 바인딩과 프론트 _fvEntrySections 라인 파서가 문자열을 전제로 하기 때문 */
function _dialogueToString(dialogue) {
  if (typeof dialogue === 'string') return dialogue;
  if (dialogue && typeof dialogue === 'object') {
    return Object.entries(dialogue).map(([speaker, line]) => `${speaker}: ${line}`).join('\n');
  }
  return '';
}

/** 서버 시작 시 knowledge_db 배치 파일에서 테마팩을 SQLite로 시드 */
function _seedEnglishThemes() {
  const kdbDir = path.join(__dirname, 'data', 'knowledge_db');
  if (!fs.existsSync(kdbDir)) return;
  const files = fs.readdirSync(kdbDir).filter(f => f.endsWith('.json')).sort();
  let seeded = 0, _enSyncThemes = 0, _enSyncExprs = 0;
  for (const file of files) {
    try {
      const batch = JSON.parse(fs.readFileSync(path.join(kdbDir, file), 'utf8'));
      const packs = batch.english_theme_packs;
      if (!Array.isArray(packs) || !packs.length) continue;
      for (const pack of packs) {
        /* ⚠️ 허용 목록에 없는 theme_category는 어떤 설정으로도 매칭되지 않아 팩이 통째로 죽는다.
           (2026-09: PACK_EN_041이 'feedback'으로 들어가 한 번도 배달되지 않고 있었다)
           시드는 그대로 하되 반드시 눈에 띄게 경고한다. */
        if (pack.theme_category && !EN_THEME_CATEGORIES.has(pack.theme_category)) {
          console.warn(`[EnTheme Seed] ⚠️ ${pack.id} theme_category='${pack.theme_category}' — ` +
            `허용값(${[...EN_THEME_CATEGORIES].join('|')})이 아니라 배달되지 않습니다.`);
        }
        if (!pack.theme_category) {
          console.warn(`[EnTheme Seed] ⚠️ ${pack.id} theme_category 없음 — 테마 설정에서 걸러집니다.`);
        }
        const highlights = JSON.stringify(pack.master_paragraph?.highlights || []);
        /* 테마 INSERT OR IGNORE (pack_id UNIQUE) */
        const tStmt = getSQLiteDB().prepare(
          `INSERT OR IGNORE INTO english_themes
           (pack_id, theme_title, theme_title_en, theme_key, theme_category, level, delivery_date,
            master_paragraph_en, master_paragraph_ko, highlights_json)
           VALUES (?,?,?,?,?,?,?,?,?,?)`
        );
        tStmt.run([
          pack.id,
          pack.theme_title          || '',
          pack.theme_title_en       || '',
          pack.theme_key            || '',
          pack.theme_category       || '',
          pack.level                || 'intermediate',
          pack.delivery_date        || null,
          pack.master_paragraph?.text        || '',
          pack.master_paragraph?.translation || '',
          highlights
        ]);
        tStmt.free();
        /* theme_id 조회 */
        const themeRow = _sqlGet('SELECT * FROM english_themes WHERE pack_id = ?', [pack.id]);
        if (!themeRow) continue;
        /* 10-05: INSERT OR IGNORE만으로는 이미 시드된 팩을 고쳐도 운영 DB에 반영되지 않았다
           (예문 1인칭화·중복 표현 교체·하이라이트 수정이 전부 묻힘). JSON이 원본이므로 내용이 다르면 덮어쓴다.
           콘텐츠 테이블이라 유저 데이터와 무관하고, delivery_date는 건드리지 않는다. */
        const tNew = [pack.theme_title || '', pack.theme_title_en || '', pack.theme_key || '', pack.theme_category || '',
                      pack.level || 'intermediate', pack.master_paragraph?.text || '', pack.master_paragraph?.translation || '', highlights];
        const tOld = [themeRow.theme_title, themeRow.theme_title_en, themeRow.theme_key, themeRow.theme_category,
                      themeRow.level, themeRow.master_paragraph_en, themeRow.master_paragraph_ko, themeRow.highlights_json];
        if (tNew.some((v, k) => v !== tOld[k])) {
          getSQLiteDB().run(
            `UPDATE english_themes SET theme_title=?, theme_title_en=?, theme_key=?, theme_category=?, level=?,
               master_paragraph_en=?, master_paragraph_ko=?, highlights_json=? WHERE pack_id=?`, [...tNew, pack.id]);
          _enSyncThemes++;
        }
        /* 표현 INSERT OR IGNORE (expr_id UNIQUE) */
        for (const expr of (pack.expressions || [])) {
          const eStmt = getSQLiteDB().prepare(
            `INSERT OR IGNORE INTO english_expressions
             (theme_id, expression_order, expr_id, expression, meaning,
              nuance_story, dialogue_en, dialogue_ko, example_en, example_ko, practice_en)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)`
          );
          eStmt.run([
            themeRow.id,
            expr.order            || 0,
            expr.id               || null,
            expr.expression,
            expr.meaning,
            expr.nuance           || '',
            _dialogueToString(expr.dialogue),
            expr.dialogue_ko      || '',
            expr.example          || '',
            expr.example_ko       || '',
            expr.practice         || ''
          ]);
          eStmt.free();
          seeded++;
          if (expr.id) {
            const cur = _sqlGet('SELECT * FROM english_expressions WHERE expr_id = ?', [expr.id]);
            const eNew = [expr.order || 0, expr.expression, expr.meaning, expr.nuance || '', _dialogueToString(expr.dialogue),
                          expr.dialogue_ko || '', expr.example || '', expr.example_ko || '', expr.practice || ''];
            const eOld = cur ? [cur.expression_order, cur.expression, cur.meaning, cur.nuance_story, cur.dialogue_en,
                                cur.dialogue_ko, cur.example_en, cur.example_ko, cur.practice_en] : eNew;
            if (cur && eNew.some((v, k) => v !== eOld[k])) {
              getSQLiteDB().run(
                `UPDATE english_expressions SET expression_order=?, expression=?, meaning=?, nuance_story=?, dialogue_en=?,
                   dialogue_ko=?, example_en=?, example_ko=?, practice_en=? WHERE expr_id=?`, [...eNew, expr.id]);
              _enSyncExprs++;
            }
          }
        }
      }
    } catch (e) {
      console.warn(`[EnTheme Seed] ${file} 실패:`, e.message);
    }
  }
  if (seeded > 0) console.log(`[EnTheme Seed] ${seeded}개 표현 시드 완료`);
  if (_enSyncThemes || _enSyncExprs) console.log(`[EnTheme Sync] JSON 변경 반영 — 팩 ${_enSyncThemes}개 · 표현 ${_enSyncExprs}개 갱신`);
}

/**
 * 안 본 팩 후보(rows) 중 하나를 고른다 — 지식이 테마별로 쌓이게.
 * 갈래(비즈니스·생활·여행·미드)는 예전처럼 무작위로 섞이고, 그 갈래 안에서는 분류표(course_db/english_themes.json) 순서대로:
 * 받다 만 테마가 있으면 그 테마의 다음 팩, 없으면 아직 시작 안 한 첫 테마의 첫 팩. 분류표에 없는 팩이면 그대로 무작위.
 */
function _pickEnPackInThemeOrder(rows) {
  if (!rows || !rows.length) return null;
  const seed = rows[Math.floor(Math.random() * rows.length)];
  try {
    const group = (loadCourseDB().english || []).find(g => g.themes.some(t => (t.packs || []).includes(seed.pack_id)));
    if (!group) return seed;
    const { got } = _questGot();
    const cand = new Map(rows.map(r => [r.pack_id, r]));
    const fresh = t => (t.packs || []).filter(id => cand.has(id) && !got[id]);
    const open = group.themes.filter(t => fresh(t).length);
    const theme = open.find(t => (t.packs || []).some(id => got[id])) || open[0];
    return theme ? cand.get(fresh(theme)[0]) : seed;   // 이 갈래를 한 바퀴 다 돌았으면(전부 받은 적 있음) 무작위 복습
  } catch (e) { return seed; }
}

/**
 * 오늘 배달할 영어 테마팩 1개를 SQLite에서 선택 (AI 호출 없음)
 * categories(관리 화면에서 고른 테마 체크박스 값 배열)·level이 주어지면 그 조건에 맞는 팩만 고른다 —
 * 조건에 맞는 팩이 하나도 없으면 null을 반환해 호출부가 Tier 2/3로 폴백하게 한다(엉뚱한 테마를 억지로 주지 않음).
 * 우선순위: ① today 날짜 지정 팩 ② 최근 미배달 랜덤 ③ 최근 배달 여부 무시하고서라도 조건 일치 팩
 */
function _queryEnThemePack(subId, categories, level) {
  try {
    const recentPackIds = getRecentDeliveredIDs(subId, 30);
    const today = toDateStr(new Date());

    const filters = [];
    const filterParams = [];
    if (Array.isArray(categories) && categories.length) {
      filters.push(`theme_category IN (${categories.map(() => '?').join(',')})`);
      filterParams.push(...categories);
    }
    if (level) {
      filters.push('level = ?');
      filterParams.push(level);
    }
    const filterSql = filters.length ? ` AND ${filters.join(' AND ')}` : '';

    let themeRow = null;

    if (recentPackIds.length > 0) {
      const notIn = recentPackIds.map(() => '?').join(',');
      /* ① 오늘 지정 날짜 + 미배달 + 조건 일치 */
      themeRow = _sqlGet(
        `SELECT * FROM english_themes WHERE delivery_date = ? AND pack_id NOT IN (${notIn})${filterSql} LIMIT 1`,
        [today, ...recentPackIds, ...filterParams]
      );
      /* ② 날짜 무관 미배달 + 조건 일치 — 하던 테마를 먼저 끝낸다(_pickEnPackInThemeOrder) */
      if (!themeRow) {
        themeRow = _pickEnPackInThemeOrder(_sqlQuery(
          `SELECT * FROM english_themes WHERE pack_id NOT IN (${notIn})${filterSql}`,
          [...recentPackIds, ...filterParams]
        ));
      }
    } else {
      /* ① 오늘 지정 날짜 + 조건 일치 */
      themeRow = _sqlGet(
        `SELECT * FROM english_themes WHERE delivery_date = ?${filterSql} LIMIT 1`, [today, ...filterParams]
      );
      /* ② 조건 일치 전체 — 테마 순서대로 */
      if (!themeRow) {
        themeRow = _pickEnPackInThemeOrder(_sqlQuery(`SELECT * FROM english_themes WHERE 1=1${filterSql}`, filterParams));
      }
    }
    /* ②-b 같은 카테고리·같은 레벨 팩을 다 봤으면, 반복하기 전에 가까운 레벨의 안 본 팩부터.
       (10-05 점검: 비즈니스 초급이 4팩뿐이라 14일 동안 같은 팩이 서너 번 돌아왔다) */
    if (!themeRow && level && recentPackIds.length > 0) {
      const NEAR = { beginner: ['intermediate', 'advanced'], intermediate: ['advanced', 'beginner'], advanced: ['intermediate', 'beginner'] };
      const catSql = Array.isArray(categories) && categories.length ? ` AND theme_category IN (${categories.map(() => '?').join(',')})` : '';
      const notIn  = recentPackIds.map(() => '?').join(',');
      for (const lv of NEAR[level] || []) {
        themeRow = _sqlGet(
          `SELECT * FROM english_themes WHERE pack_id NOT IN (${notIn})${catSql} AND level = ? ORDER BY RANDOM() LIMIT 1`,
          [...recentPackIds, ...(catSql ? categories : []), lv]
        );
        if (themeRow) break;
      }
    }
    /* ③ 최근 배달 여부는 무시하고서라도 조건 일치하는 팩이 있으면 재사용 */
    if (!themeRow) {
      themeRow = _sqlGet(`SELECT * FROM english_themes WHERE 1=1${filterSql} ORDER BY RANDOM() LIMIT 1`, filterParams);
    }
    if (!themeRow) return null;

    const expressions = _sqlQuery(
      `SELECT * FROM english_expressions WHERE theme_id = ? ORDER BY expression_order ASC`,
      [themeRow.id]
    );
    if (!expressions.length) return null;
    return { theme: themeRow, expressions };
  } catch (e) {
    console.warn('[EnTheme Query] 실패:', e.message);
    return null;
  }
}

/* ══════════════════════════════════════════════════════════
   기본 카테고리 시드 — user_categories 테이블이 비어있을 때만 실행
══════════════════════════════════════════════════════════ */
const DEFAULT_CATEGORIES = [
  { name:'영어',     emoji:'🗽', color:'#4f46e5', modes:'both', is_default:1, order:1 },
  { name:'경제/시황', emoji:'📈', color:'#059669', modes:'work', is_default:1, order:2 },
  { name:'역사',     emoji:'🏛️', color:'#92400e', modes:'both', is_default:1, order:3 },
  { name:'명언',     emoji:'💡', color:'#7c3aed', modes:'both', is_default:1, order:4 },
  { name:'고사성어', emoji:'📜', color:'#c2410c', modes:'work', is_default:1, order:5 },
  { name:'기타',     emoji:'📌', color:'#6b7280', modes:'both', is_default:1, order:99 },
];

/** 레거시 소유자용 — 서버 최초 부팅 시 테이블이 완전히 비어있을 때만 실행 */
function _seedDefaultCategories() {
  try {
    const existing = _sqlGet('SELECT COUNT(*) AS c FROM user_categories');
    if (existing && Number(existing.c) > 0) return;
    seedDefaultCategoriesForUser(DELIVERY_OWNER_ID);
    console.log('[Categories] 기본 카테고리 시드 완료');
  } catch (e) {
    console.warn('[Categories] 시드 실패 (무시):', e.message);
  }
}

/** 신규 회원가입 유저에게 기본 카테고리 세트를 복사 — 이미 있으면 스킵(멱등) */
function seedDefaultCategoriesForUser(userId) {
  const existing = _sqlGet('SELECT COUNT(*) AS c FROM user_categories WHERE user_id = ?', [userId]);
  if (existing && Number(existing.c) > 0) return;
  const stmt = getSQLiteDB().prepare(
    'INSERT INTO user_categories (name, emoji, color, sort_order, is_default, modes, user_id) VALUES (?,?,?,?,?,?,?)'
  );
  for (const d of DEFAULT_CATEGORIES) stmt.run([d.name, d.emoji, d.color, d.order, d.is_default, d.modes, userId]);
  stmt.free();
  _persistDB();
}

/** 기존 항목의 domain 필드 백필 (서버 시작 시 1회) */
function _migrateLegacyDomains() {
  const result = getSQLiteDB().exec("SELECT id, data FROM items WHERE category IN ('en','zh','history','economy','youtube','inbox') OR category IS NULL");
  if (!result.length) return;
  let migrated = 0;
  const stmt = getSQLiteDB().prepare('UPDATE items SET category=?, data=? WHERE id=?');
  for (const [id, dataStr] of result[0].values) {
    try {
      const item = JSON.parse(dataStr);
      if (item.domain && DOMAINS[item.domain]) continue;  // 이미 마이그레이션됨
      item.domain = CATEGORY_TO_DOMAIN[item.category] || 'business';
      item.shelf  = item.domain;
      stmt.run([item.domain, JSON.stringify(item), id]);
      migrated++;
    } catch {}
  }
  stmt.free();
  if (migrated > 0) console.log(`[Migration] domain 백필 완료: ${migrated}개`);
}

/**
 * 내용으로 판별되는 도메인 보정 (서버 시작 시, 멱등)
 * 수험생 단어·한국사·오답은 domain 'exam'(8대 도메인 밖), 저장한 고전은 category 'inbox'로 들어가
 * getDomain이 모두 'business'로 떨어뜨려 저장됐다. lib/domain의 contentDomain으로 다시 판별해
 * data.domain·shelf와 category 인덱스 컬럼을 함께 고친다. 바꿀 게 있을 때만 DB 파일을 먼저 백업한다.
 */
/**
 * 낱개로 저장한 영어 표현이 속했던 테마팩의 "글"(마스터 패러그래프)을 찾는다.
 * 표현 하나만 남기면 어떤 문맥에서 배웠는지가 사라진다 — 복습할 때 그 글을 다시 읽을 수 있게.
 * 클라이언트가 보낸 값을 믿지 않고 시드 테이블에서 직접 찾는다(expr_id 우선, 없으면 표현 문자열 일치).
 * 플랫 풀(팩 없는 표현)이면 null.
 */
function _packContextFor(entry) {
  if (!entry) return null;
  try {
    let row = null;
    if (entry.item_id) row = _sqlGet('SELECT theme_id FROM english_expressions WHERE expr_id = ?', [String(entry.item_id)]);
    if (!row && entry.expression) row = _sqlGet('SELECT theme_id FROM english_expressions WHERE expression = ? LIMIT 1', [String(entry.expression)]);
    if (!row) return null;
    const t = _sqlGet('SELECT * FROM english_themes WHERE id = ?', [row.theme_id]);
    if (!t || !t.master_paragraph_en) return null;
    const siblings = _sqlQuery(
      'SELECT expression, meaning FROM english_expressions WHERE theme_id = ? ORDER BY expression_order', [row.theme_id]);
    let highlights = [];
    try { highlights = JSON.parse(t.highlights_json || '[]'); } catch {}
    return {
      packId:       t.pack_id,
      themeTitle:   t.theme_title,
      themeTitleEn: t.theme_title_en || '',
      masterParagraph: { text: t.master_paragraph_en, translation: t.master_paragraph_ko || '', highlights },
      siblings:     siblings.map(s => ({ expression: s.expression, meaning: s.meaning })),
    };
  } catch (e) {
    console.warn('[PackContext] 조회 실패 (무시):', e.message);
    return null;
  }
}

/** 이미 낱개로 저장된 영어 표현에 팩 글을 채워 넣는다 — 부팅 시, 멱등(packContext 있으면 건너뜀), 백업 후 수정 */
function _migrateVocabPackContext() {
  const result = getSQLiteDB().exec('SELECT id, data FROM items');
  if (!result.length) return;
  const fixes = [];
  for (const [id, dataStr] of result[0].values) {
    try {
      const item = JSON.parse(dataStr);
      if (item.packContext !== undefined || item.source !== 'daily-feed-entry') continue;
      if (!Array.isArray(item.vocabEntries) || item.vocabEntries.length !== 1) continue;
      fixes.push([id, item, _packContextFor(item.vocabEntries[0])]);
    } catch {}
  }
  if (!fixes.length) return;

  try {
    const bak = `${SQLITE_PATH}.bak-packctx-${Date.now()}`;
    fs.copyFileSync(SQLITE_PATH, bak);
    console.log(`[Migration] 팩 글 백필 전 DB 백업 → ${bak}`);
  } catch (e) {
    console.warn('[Migration] 백업 실패 — 팩 글 백필을 건너뜀:', e.message);
    return;
  }
  const stmt = getSQLiteDB().prepare('UPDATE items SET data=? WHERE id=?');
  let found = 0;
  for (const [id, item, ctx] of fixes) {
    item.packContext = ctx;                 // 팩이 없으면 null로 표시해 다음 부팅 때 다시 찾지 않는다
    if (ctx) found++;
    stmt.run([JSON.stringify(item), id]);
  }
  stmt.free();
  _persistDB();
  console.log(`[Migration] 낱개 영어 표현 팩 글 백필: 대상 ${fixes.length}건, 팩 찾음 ${found}건`);
}

function _migrateContentDomains() {
  const result = getSQLiteDB().exec('SELECT id, data FROM items');
  if (!result.length) return;
  const fixes = [];
  for (const [id, dataStr] of result[0].values) {
    try {
      const item = JSON.parse(dataStr);
      const d = contentDomain(item);
      if (d && item.domain !== d) fixes.push([id, item, d]);
    } catch {}
  }
  if (!fixes.length) return;

  try {
    const bak = `${SQLITE_PATH}.bak-domains-${Date.now()}`;
    fs.copyFileSync(SQLITE_PATH, bak);
    console.log(`[Migration] 도메인 보정 전 DB 백업 → ${bak}`);
  } catch (e) {
    console.warn('[Migration] 백업 실패 — 도메인 보정을 건너뜀:', e.message);
    return;
  }

  const stmt = getSQLiteDB().prepare('UPDATE items SET category=?, data=? WHERE id=?');
  const tally = {};
  for (const [id, item, d] of fixes) {
    const key = `${item.domain || '-'}→${d}`;
    tally[key] = (tally[key] || 0) + 1;
    item.domain = d;
    item.shelf  = d;
    stmt.run([d, JSON.stringify(item), id]);
  }
  stmt.free();
  _persistDB();
  console.log(`[Migration] 내용 기반 도메인 보정 ${fixes.length}건:`, JSON.stringify(tally));
}

/**
 * 전체 아이템 배열 반환 (createdAt DESC)
 * 기존 코드와 인터페이스 동일
 */
function readDB() {
  const db     = getSQLiteDB();
  const result = db.exec('SELECT data, mode FROM items ORDER BY created_at DESC');
  if (!result.length) return [];
  return result[0].values.map(([data, mode]) => {
    const item = JSON.parse(data);
    item.domain = getDomain(item);           // domain 자동 주입 (구형 항목 호환)
    item.shelf  = item.domain;               // shelf → domain 기반으로 통일
    item.mode   = mode || deriveItemMode(item); // 모드 컬럼 우선, 없으면 추론
    return item;
  });
}

/**
 * 모드별 격리 조회 — 인덱스(idx_items_mode_created) 활용.
 * WHERE mode = ? ORDER BY created_at DESC 로 DB 단계에서 원천 분리.
 */
function readDBByMode(mode) {
  const db   = getSQLiteDB();
  const norm = normalizeMode(mode);
  const stmt = db.prepare('SELECT data, mode FROM items WHERE mode = ? ORDER BY created_at DESC');
  stmt.bind([norm]);
  const out = [];
  while (stmt.step()) {
    const [data, m] = stmt.get();
    const item = JSON.parse(data);
    item.domain = getDomain(item);
    item.shelf  = item.domain;
    item.mode   = m || norm;
    out.push(item);
  }
  stmt.free();
  return out;
}

/**
 * 전체 배열을 트랜잭션으로 교체 (배치 작업용)
 * 개별 수정에는 dbInsert / dbUpdate / dbDelete 사용 권장
 */
function writeDB(items) {
  const db   = getSQLiteDB();
  const stmt = db.prepare(
    'INSERT OR REPLACE INTO items (id, category, mode, date, created_at, data) VALUES (?, ?, ?, ?, ?, ?)'
  );
  db.run('DELETE FROM items');
  for (const item of items) {
    item.shelf = item.category || 'inbox';
    item.mode  = deriveItemMode(item);
    stmt.run([
      item.id        || uuidv4(),
      item.category  || 'inbox',
      item.mode,
      item.date      || '',
      item.createdAt || new Date().toISOString(),
      JSON.stringify(item)
    ]);
  }
  stmt.free();
  _persistDB();
}

/** 단일 아이템 삽입/교체 */
function dbInsert(item) {
  const db     = getSQLiteDB();
  const domain = getDomain(item);
  item.domain  = domain;
  item.shelf   = domain;
  item.mode    = deriveItemMode(item);   // 모드 강제 적재 (격리 기준)
  const stmt   = db.prepare(
    'INSERT OR REPLACE INTO items (id, category, mode, date, created_at, data) VALUES (?, ?, ?, ?, ?, ?)'
  );
  stmt.run([
    item.id        || uuidv4(),
    domain,                          // category 컬럼을 domain 인덱스로 재활용
    item.mode,
    item.date      || '',
    item.createdAt || new Date().toISOString(),
    JSON.stringify(item)
  ]);
  stmt.free();
  _persistDB();
}

/** 단일 아이템 업데이트 */
function dbUpdate(item) {
  const db     = getSQLiteDB();
  const domain = getDomain(item);
  item.domain  = domain;
  item.shelf   = domain;
  item.mode    = deriveItemMode(item);
  const stmt   = db.prepare(
    'UPDATE items SET category=?, mode=?, date=?, created_at=?, data=? WHERE id=?'
  );
  stmt.run([
    domain,
    item.mode,
    item.date      || '',
    item.createdAt || '',
    JSON.stringify(item),
    item.id
  ]);
  stmt.free();
  _persistDB();
}

/** 단일 아이템 삭제 */
function dbDelete(id) {
  const db   = getSQLiteDB();
  const stmt = db.prepare('DELETE FROM items WHERE id=?');
  stmt.run([id]);
  stmt.free();
  _persistDB();
}

// Summaries DB(결산 캐시) — public/db/summaries.js로 이관 (userId 포함 캐시 키)

// ──────────────────────────────────────────────────
//  Daily Feeds DB (data/dailyFeeds.json)
//  구조: { "YYYY-MM-DD": { "subId": { ...feedObject } } }
// ──────────────────────────────────────────────────

function readDailyFeeds() {
  return readJSON(DAILY_FEEDS_PATH, {});
}

function writeDailyFeeds(data) {
  writeJSON(DAILY_FEEDS_PATH, data);
}

function getTodayFeeds(dateStr) {
  const all = readDailyFeeds();
  return all[dateStr] || null;
}

function saveTodayFeed(dateStr, subId, feedObj) {
  const all = readDailyFeeds();
  if (!all[dateStr]) all[dateStr] = {};
  all[dateStr][subId] = feedObj;
  writeDailyFeeds(all);
}

/** 공용 피드 캐시(feed)에서 유저별 저장 상태(saved/savedItemId)만 파생시켜 응답용 사본 반환 */
function withSaveState(feed, userId) {
  if (!feed) return feed;
  const savedId = feed.savedBy ? feed.savedBy[userId] : null;
  return { ...feed, saved: !!savedId, savedItemId: savedId || null };
}

// ──────────────────────────────────────────────────
//  Push 구독 DB (data/push_subscriptions.json)
//  구조: [{ userId, subscription: {endpoint,keys:{p256dh,auth}}, createdAt }]
// ──────────────────────────────────────────────────

function readPushSubs() {
  return readJSON(PUSH_SUBS_PATH, []);
}

function writePushSubs(data) {
  writeJSON(PUSH_SUBS_PATH, data);
}

/**
 * 등록된 모든 구독자에게 Web Push 발송
 * @param {object} payload  { title, body, url, tag }
 */
async function sendPushToAll(payload) {
  const pub  = process.env.PUBLIC_VAPID_KEY;
  const priv = process.env.PRIVATE_VAPID_KEY;
  if (!pub || !priv) {
    console.log('[Push] VAPID 키 없음 — 발송 스킵');
    return { sent: 0, failed: 0 };
  }

  const subs     = readPushSubs();
  if (!subs.length) {
    console.log('[Push] 등록된 구독자 없음');
    return { sent: 0, failed: 0 };
  }

  const message  = JSON.stringify(payload);
  let sent = 0, failed = 0;
  const invalid  = [];

  for (const sub of subs) {
    try {
      await webpush.sendNotification(sub.subscription, message);
      sent++;
      console.log(`[Push] ✅ 발송 성공 → ${sub.subscription.endpoint.slice(-20)}`);
    } catch (e) {
      failed++;
      console.error(`[Push] ✗ 발송 실패 (${e.statusCode}):`, e.message);
      // 410 Gone = 구독 만료 → 삭제 대상
      if (e.statusCode === 410 || e.statusCode === 404) {
        invalid.push(sub.subscription.endpoint);
      }
    }
  }

  // 만료 구독 자동 정리
  if (invalid.length) {
    const cleaned = subs.filter(s => !invalid.includes(s.subscription.endpoint));
    writePushSubs(cleaned);
    console.log(`[Push] 만료 구독 ${invalid.length}개 정리`);
  }

  return { sent, failed };
}

/**
 * 오늘의 피드에서 푸시 알림 카피 추출
 * 가장 임팩트 있는 영어 표현 or 시황 제목을 동적으로 매핑
 */
function buildPushPayload(feeds) {
  const feedArr = Object.values(feeds);

  // 영어 피드에서 첫 번째 표현 추출
  const langFeed = feedArr.find(f => f.type === 'language');
  if (langFeed) {
    const firstExpr = langFeed.vocabEntries?.[0];
    return {
      title: `📚 오늘의 영어: "${firstExpr?.expression || langFeed.title}"`,
      body:  firstExpr
        ? `${firstExpr.meaning} — ${firstExpr.nuance || ''}`
        : langFeed.summary || '영어 표현 배달이 도착했습니다!',
      url:   '/?view=mobile&action=feed',
      tag:   'sj-daily-feed'
    };
  }

  // 시황 피드에서 제목 추출
  const marketFeed = feedArr.find(f => f.type === 'market');
  if (marketFeed) {
    return {
      title: `📈 ${marketFeed.title || '오늘의 시황 배달'}`,
      body:  marketFeed.summary || '오늘의 시황 리포트가 준비됐습니다!',
      url:   '/?view=mobile&action=feed',
      tag:   'sj-daily-feed'
    };
  }

  // 폴백
  return {
    title: '📚 SJ 서재 — 오늘의 지식 배달',
    body:  '아침 지식 배달이 준비됐습니다. 지금 확인해보세요!',
    url:   '/?view=mobile&action=feed',
    tag:   'sj-daily-feed'
  };
}

// ──────────────────────────────────────────────────
//  Users DB (data/users.json)
// ──────────────────────────────────────────────────

const DEFAULT_USER = {
  id: 'sj', name: 'SJ', delivery_time: '07:30',
  timezone: 'Asia/Seoul',
  enabled_feeds: ['en_expr', 'daily_knowledge'],   /* 11-29: 미국 시황 제거 */
  feed_settings: {
    en_expr:   { count: 10, themes: ['business_meeting'], level: 'advanced' },
    zh_expr:   { count: 7,  themes: ['biz_hsk', 'biz_trip'],             level: 'advanced' },
    us_market: { is_market_centric: false, is_macro_centric: true },
    kr_market: { is_market_centric: true,  is_macro_centric: true }
  }
};

function readUsers() {
  const users = readJSON(USERS_PATH, [DEFAULT_USER]);
  if (!users?.length) return [DEFAULT_USER];
  /* 구버전 users.json 로드 시 빠진 필드 보충 (Render.com 재시작 대비) */
  const u = users[0];
  if (!u.feed_settings) u.feed_settings = { ...DEFAULT_USER.feed_settings };
  if (!u.enabled_feeds?.length || u.enabled_feeds.length < 3) {
    u.enabled_feeds = DEFAULT_USER.enabled_feeds;
  }
  /* 역사·고사성어·고전·인사이트를 '지식 한줌' 하나로 합침 — 기존 유저 설정 이관(멱등) */
  const MERGED_INTO_KNOWLEDGE = ['hist_daily', 'idiom_daily', 'liber_classic', 'insight_daily', 'quote_daily'];
  if (u.enabled_feeds.some(f => MERGED_INTO_KNOWLEDGE.includes(f))) {
    u.enabled_feeds = [...new Set([
      ...u.enabled_feeds.filter(f => !MERGED_INTO_KNOWLEDGE.includes(f)),
      'daily_knowledge',
    ])];
  }
  return users;
}

function writeUsers(data) {
  writeJSON(USERS_PATH, data);
}

function getDefaultUser() {
  const users = readUsers();
  return users[0] || null;
}

function _isPrimaryOwnerUserId(reqUserId, primaryUser) {
  if (!reqUserId) return true;
  if (reqUserId === 'usr_legacy_owner' || reqUserId === 'sj') return true;
  if (primaryUser?.authUserId && primaryUser.authUserId === reqUserId) return true;
  const ownerEmail = String(process.env.OWNER_EMAIL || '').toLowerCase().trim();
  if (ownerEmail) {
    try {
      const authU = UsersDB.findUserById(reqUserId);
      if (authU && String(authU.email || '').toLowerCase().trim() === ownerEmail) return true;
    } catch {}
    return false;
  }
  if (!primaryUser?.authUserId) return true;
  return false;
}

function getDeliveryUser(reqUserId) {
  const users = readUsers();
  const primary = users[0] || { ...DEFAULT_USER };
  if (_isPrimaryOwnerUserId(reqUserId, primary)) {
    if (reqUserId && !primary.authUserId && reqUserId !== 'sj') {
      primary.authUserId = reqUserId;
      writeUsers(users);
    }
    return primary;
  }
  let found = users.find(u => u.authUserId === reqUserId || u.id === reqUserId);
  if (!found) {
    let dispName = '사용자';
    try { dispName = UsersDB.findUserById(reqUserId)?.name || '사용자'; } catch {}
    found = {
      id: reqUserId,
      authUserId: reqUserId,
      name: dispName,
      delivery_time: '07:30',
      timezone: 'Asia/Seoul',
      enabled_feeds: ['daily_knowledge'],
      feed_settings: { daily_knowledge: {} },
      delivery_slots: [
        { field: 'english', courseId: '' },
        { field: 'history', courseId: '' },
        { field: 'wisdom',  courseId: 'w:mixed' },
      ],
      home_order: ['english', 'knowledge', 'diary'],
    };
    users.push(found);
    writeUsers(users);
  }
  return found;
}

function _userFeedDateKey(dateStr, user) {
  const users = readUsers();
  const primary = users[0];
  if (!user || !primary || user.id === primary.id) return dateStr;
  return `${dateStr}__u_${user.id}`;
}

function _isFeedDateKeyForUser(rawKey, user) {
  const users = readUsers();
  const primary = users[0];
  const isOwner = !user || !primary || user.id === primary.id;
  if (isOwner) return /^\d{4}-\d{2}-\d{2}$/.test(rawKey) ? rawKey : false;
  const suffix = `__u_${user.id}`;
  return rawKey.endsWith(suffix) ? rawKey.slice(0, 10) : false;
}

// ──────────────────────────────────────────────────
//  Subscriptions & Unified 5-Slot Delivery Engine
// ──────────────────────────────────────────────────

const {
  VALID_KNOWLEDGE_FIELDS,
  VALID_SLOT_FIELDS,
  WISDOM_ROUTE_META,
  slotSubId: _slotSubId,
} = DeliverySlots;
const DEFAULT_HOME_ORDER = ['english', 'knowledge', 'wisdom', 'diary'];

function _findFieldOfCourse(courseId) {
  if (!courseId) return '';
  if (courseId.startsWith('w:')) return 'wisdom';
  if (courseId.startsWith('h:')) return 'history';
  try {
    const cat = loadCourseDB().catalog;
    for (const f of cat.fields || []) {
      if ((f.groups || []).some(g => (g.courses || []).includes(courseId))) return f.id;
    }
  } catch {}
  return '';
}

function _normalizeDeliverySlots(rawSlots, fallbackUser = null) {
  return DeliverySlots.normalizeDeliverySlots(rawSlots, {
    fallbackUser,
    findFieldOfCourse: _findFieldOfCourse,
    today: toDateStr(),
  });
}

function _deliverySlots(user) {
  return _normalizeDeliverySlots(user?.delivery_slots, user);
}

function _knowledgeSlots(user) {
  return _deliverySlots(user).filter(s => s.field !== 'english');
}

function _englishEnabled(user) {
  return _deliverySlots(user).some(s => s.field === 'english');
}

function _knowledgePrefs(user) {
  const slots = _deliverySlots(user);
  const kSlots = slots.filter(s => s.field !== 'english');
  return {
    totalSlots: slots.length,
    englishEnabled: slots.some(s => s.field === 'english'),
    count: kSlots.length,
    fields: kSlots.map(s => s.field),
    slots,
  };
}

function _homeOrder(user) {
  const raw = Array.isArray(user?.home_order) ? user.home_order.filter(k => DEFAULT_HOME_ORDER.includes(k)) : [];
  const uniq = [...new Set(raw)];
  DEFAULT_HOME_ORDER.forEach(k => { if (!uniq.includes(k)) uniq.push(k); });
  return uniq;
}

function getEnabledSubscriptions(user) {
  /* 통합 5슬롯 엔진: 영어 외의 지식/지혜 슬롯 개수(0~5)만큼 daily_knowledge(_2..5) 구독을 정확히 생성한다.
     (기존의 고정 daily_wisdom 자동 끼워 넣기는 제거하고, 지혜·고전 슬롯이 선택된 만큼만 배달한다) */
  const kSlots = _knowledgeSlots(user);
  return kSlots.map((slot, idx) => ({
    id: _slotSubId(idx),
    label: idx === 0 ? '오늘의 지식' : `오늘의 지식 ${idx + 1}`,
    type: 'humanities',
    subType: slot.field === 'wisdom' ? 'wisdom_slot' : 'knowledge_slot',
    category: slot.field === 'wisdom' ? 'inbox' : 'history',
    slotIndex: idx,
    slotField: slot.field,
    slotCourseId: slot.courseId || '',
    slotReread: slot.reread || null,
    enabled: true,
  }));
}

// ══════════════════════════════════════════════════
//  날짜 헬퍼
// ══════════════════════════════════════════════════

const pad = n => String(n).padStart(2, '0');

function toDateStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function toTimeStr(d = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function isOlderThanOneDay(createdAt) {
  return Date.now() - new Date(createdAt).getTime() > 24 * 60 * 60 * 1000;
}

/**
 * "HH:MM" 문자열을 분(minutes) 단위로 변환
 */
function timeToMinutes(timeStr) {
  const [h, m] = (timeStr || '07:30').split(':').map(Number);
  return h * 60 + m;
}

/**
 * 현재 시각이 배달 시간 기준 [triggerBefore ~ triggerBefore+30] 분 이전인지 확인
 * @param {string} deliveryTime  "HH:MM"
 * @param {number} triggerBefore 사전 생성할 분 단위 (기본 60분 전)
 */
function isPreGenerationWindow(deliveryTime, triggerBefore = 60) {
  const now       = new Date();
  const nowMins   = now.getHours() * 60 + now.getMinutes();
  const delivMins = timeToMinutes(deliveryTime);
  const windowStart = delivMins - triggerBefore;
  const windowEnd   = windowStart + 30;         // 30분 슬롯 내에 한 번만 생성
  return nowMins >= windowStart && nowMins < windowEnd;
}

// ══════════════════════════════════════════════════
//  Gemini API 래퍼
// ══════════════════════════════════════════════════

/* Gemini 일일 쿼터 소진 시 일정 시간 호출 자체를 스킵 (Claude 직행) */
let geminiCooldownUntil = 0;
const GEMINI_COOLDOWN_MS = 10 * 60 * 1000;  // 10분

async function callGemini(prompt, maxOutputTokens = 4096, retryCount = 0) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Gemini] GEMINI_API_KEY 미설정 — Mock 데이터로 대체');
    return null;
  }
  if (Date.now() < geminiCooldownUntil) {
    const remainMin = Math.ceil((geminiCooldownUntil - Date.now()) / 60000);
    console.warn(`[Gemini] 쿼터 쿨다운 중 (약 ${remainMin}분 남음) — Claude 직행`);
    return null;
  }

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = genAI.getGenerativeModel({ model: modelName });
    /* 25초 타임아웃 — SDK 자체 타임아웃 없으므로 race 처리 */
    const timeoutP = new Promise((_, rej) =>
      setTimeout(() => rej(new Error('Gemini 응답 타임아웃 (25s)')), 25000)
    );
    const result = await Promise.race([
      model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens, temperature: 0.7 }
      }),
      timeoutP
    ]);
    const finishReason = result.response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
      console.warn('[Gemini] finishReason:', finishReason);
    }
    return result.response.text();
  } catch (e) {
    const msg   = e.message || '';
    const is429 = msg.includes('429') || msg.includes('Too Many Requests');

    /* ★ 일일 쿼터 소진은 기다려도 안 풀림 → 재시도 없이 즉시 Claude 직행 + 10분 쿨다운 */
    const isDailyQuota = is429 && (msg.includes('Quota exceeded') || msg.includes('free_tier') || msg.includes('quota'));
    if (isDailyQuota) {
      geminiCooldownUntil = Date.now() + GEMINI_COOLDOWN_MS;
      console.warn('[Gemini] 일일 쿼터 소진 감지 — 10분간 Gemini 스킵, Claude 백업 직행');
      return null;
    }

    // 분당 Rate limit: 잠시 대기 후 재시도 (최대 2회)
    if (is429 && retryCount < 2) {
      const waitSec = (retryCount + 1) * 15; // 15s, 30s
      console.warn(`[Gemini] 429 Rate limit — ${waitSec}초 대기 후 재시도 (${retryCount + 1}/2)`);
      await new Promise(r => setTimeout(r, waitSec * 1000));
      return callGemini(prompt, maxOutputTokens, retryCount + 1);
    }
    console.error('[Gemini] API 오류:', msg.slice(0, 500));
    return null;
  }
}

// ══════════════════════════════════════════════════
//  Claude API — 피드 생성 전용 래퍼 (Gemini 실패 시 자동 백업)
// ══════════════════════════════════════════════════

/**
 * Claude API를 callGemini와 동일한 인터페이스로 호출한다.
 * 외부 SDK 없이 Node.js 내장 https 모듈만 사용 (추가 의존성 없음).
 * @param {string} prompt
 * @param {number} maxOutputTokens
 * @returns {Promise<string|null>}
 */
async function callClaudeForFeed(prompt, maxOutputTokens = 4096) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn('[Claude백업] ANTHROPIC_API_KEY 미설정 — 스킵');
    return null;
  }

  const https    = require('https');
  const model    = process.env.CLAUDE_MODEL || 'claude-sonnet-4-5';
  const bodyObj  = {
    model,
    max_tokens: Math.min(maxOutputTokens, 8192),
    messages: [{ role: 'user', content: prompt }]
  };
  const body = JSON.stringify(bodyObj);

  console.log(`[Claude백업] 호출 시작 — model: ${model}, maxTokens: ${maxOutputTokens}`);

  return new Promise(resolve => {
    const req = https.request(
      {
        hostname: 'api.anthropic.com',
        path:     '/v1/messages',
        method:   'POST',
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Length':    Buffer.byteLength(body)
        }
      },
      res => {
        let raw = '';
        res.on('data', chunk => { raw += chunk; });
        res.on('end', () => {
          try {
            const json = JSON.parse(raw);
            // API 오류 응답 처리 (예: 401, 429, 500)
            if (json.error) {
              console.error(`[Claude백업] API 오류 (${json.error.type}): ${json.error.message?.slice(0, 200)}`);
              resolve(null);
              return;
            }
            const text = json.content?.[0]?.text || null;
            if (text) {
              console.log('[Claude백업] ✅ 응답 수신 완료');
            } else {
              console.warn('[Claude백업] 응답 본문 없음:', raw.slice(0, 200));
            }
            resolve(text);
          } catch (e) {
            console.error('[Claude백업] JSON 파싱 오류:', e.message);
            resolve(null);
          }
        });
      }
    );
    req.on('error', e => {
      console.error('[Claude백업] 네트워크 오류:', e.message);
      resolve(null);
    });
    req.setTimeout(60000, () => {
      console.error('[Claude백업] 요청 타임아웃 (60s)');
      req.destroy();
      resolve(null);
    });
    req.write(body);
    req.end();
  });
}

/**
 * ★ AI 통합 호출 함수 — 3단계 자동 전환
 *
 *  [1순위] Google Gemini API
 *    → 실패(null 반환) 시
 *  [2순위] Anthropic Claude API (자동 스위칭)
 *    → 실패(null 반환) 시
 *  [3순위] 각 생성 함수의 Mock 폴백 (기존 로직 유지)
 *
 * callGemini와 동일한 인터페이스: (prompt, maxOutputTokens) → string | null
 */
async function callAI(prompt, maxOutputTokens = 4096) {
  // ── 1순위: Gemini ──
  const geminiResult = await callGemini(prompt, maxOutputTokens);
  if (geminiResult !== null) return geminiResult;

  // ── 2순위: Claude 백업 ──
  console.log('[AI엔진] ⚡ Gemini 실패 → Claude API 백업 전환 🔄');
  const claudeResult = await callClaudeForFeed(prompt, maxOutputTokens);
  if (claudeResult !== null) return claudeResult;

  // ── 3순위: Mock (null 반환 → 각 생성 함수에서 Mock 처리) ──
  console.warn('[AI엔진] ❌ Gemini & Claude 모두 실패 → Mock 데이터로 폴백');
  return null;
}

function fixJsonControlChars(str) {
  // JSON 문자열 내부의 실제 제어 문자(개행·탭 등)를 JSON 이스케이프로 변환
  let result = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const code = str.charCodeAt(i);
    if (escaped) {
      result += ch; escaped = false;
    } else if (ch === '\\' && inString) {
      result += ch; escaped = true;
    } else if (ch === '"') {
      result += ch; inString = !inString;
    } else if (inString && code < 0x20) {
      if      (code === 0x0A) result += '\\n';
      else if (code === 0x0D) result += '\\r';
      else if (code === 0x09) result += '\\t';
      // 그 외 제어문자는 제거
    } else {
      result += ch;
    }
  }
  return result;
}

function safeParseJSON(text) {
  if (!text) return null;
  try {
    // 마크다운 코드블록 제거 (```json, ```text, ``` 등 모두)
    const cleaned = text.replace(/```[a-z]*\s*/gi, '').trim();
    const m = cleaned.match(/[\[{][\s\S]*[\]}]/);
    if (!m) return null;
    const block = m[0];
    // 1차 시도: 그대로 파싱
    try { return JSON.parse(block); } catch {}
    // 2차 시도: 문자열 내 제어문자 이스케이프 후 파싱
    try { return JSON.parse(fixJsonControlChars(block)); } catch {}
    // 3차 시도: 잘못된 역슬래시(LaTeX 등) 정리 후 파싱 — \frac, \sqrt 같은 무효 이스케이프 방어
    return JSON.parse(fixJsonControlChars(sanitizeJsonBackslashes(block)));
  } catch { return null; }
}

/** JSON 문자열 안의 유효하지 않은 역슬래시를 제거/정규화 (모델이 LaTeX를 뱉을 때 파싱 깨짐 방지) */
function sanitizeJsonBackslashes(str) {
  // 유효한 JSON 이스케이프(\" \\ \/ \b \f \n \r \t \uXXXX)가 아닌 역슬래시는 한 칸 띄워 제거
  return str.replace(/\\(?!["\\/bfnrtu])/g, '');
}

// ══════════════════════════════════════════════════
//  피드 콘텐츠 생성 엔진 (구독 타입별)
// ══════════════════════════════════════════════════

// ──────────────────────────────────────────────────
//  요일별 테마 매핑
// ──────────────────────────────────────────────────
const WEEKDAY_THEMES = {
  en: {
    0: '비즈니스 소통 & 피드백',
    1: '비즈니스 미팅 & 회의 진행',
    2: '협상 & 제안 스킬',
    3: '네트워킹 & 관계 구축',
    4: '이메일 & 보고서 작성',
    5: '마케팅 & 프레젠테이션',
    6: '비즈니스 전략 & 리더십'
  },
  zh: {
    0: '비즈니스 관계 & 접대',
    1: '비즈니스 기초 인사 & 소개',
    2: '협상 & 가격 협의',
    3: '회의 진행 & 의견 표현',
    4: '이메일 & 커뮤니케이션',
    5: '비즈니스 성과 & 결론',
    6: '중국 비즈니스 문화 & 에티켓'
  }
};

/**
 * 영어/언어 표현 피드 생성 — 요일별 테마 + 실전 대화문 포함
 */
/* 영어 테마 ID → 한국어 레이블 매핑 */
const EN_THEME_LABELS = {
  business_meeting : '비즈니스 영어 (미팅·이메일·보고 전반)',
  daily_travel     : '일상/여행 회화',
  drama_spoken     : '미드 구어체 & 슬랭'
};

/* 중국어 테마 ID → 한국어 레이블 매핑 */
const ZH_THEME_LABELS = {
  biz_hsk     : '비즈니스 HSK 실무 어휘',
  biz_trip    : '중국 출장 & 식사 접대',
  daily_shop  : '일상 회화 & 쇼핑',
  drama_slang : '중드 & 유행어'
};

/**
 * ★ 최근 N일간 배달된 표현/제목 수집 — AI 프롬프트 중복 방지용
 * @param {string} subId      구독 ID (en_expr, hist_daily 등)
 * @param {number} days       조회 기간 (기본 14일)
 * @param {string} field      수집 필드: 'expressions' | 'titles'
 * @returns {string[]}
 */
function getRecentDelivered(subId, days = 14, field = 'expressions') {
  const all     = readDailyFeeds();
  const cutoff  = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = toDateStr(cutoff);

  const collected = [];
  for (const [date, feeds] of Object.entries(all)) {
    if (date < cutoffStr) continue;
    const feed = feeds?.[subId];
    if (!feed) continue;
    if (field === 'expressions' && Array.isArray(feed.vocabEntries)) {
      feed.vocabEntries.forEach(e => { if (e.expression) collected.push(e.expression); });
    } else if (field === 'titles' && feed.title) {
      collected.push(feed.title);
    }
  }
  return [...new Set(collected)];
}

/* ─────────────────────────────────────────────────────────────
 *  Knowledge DB — 사전 생성 JSON 피드 로더 (언어·인문학 비용 0원)
 * ───────────────────────────────────────────────────────────── */
let _kdb = null;

function loadKnowledgeDB() {
  if (_kdb) return _kdb;
  const dbDir = path.join(__dirname, 'data', 'knowledge_db');
  const db = { english_expressions: [], chinese_expressions: [], idioms_and_quotes: [], history_facts: [], english_theme_packs: [], english_words: [], english_patterns: [] };
  try {
    if (!fs.existsSync(dbDir)) { _kdb = db; return db; }
    const files = fs.readdirSync(dbDir).filter(f => f.endsWith('.json')).sort();
    for (const file of files) {
      try {
        const batch = JSON.parse(fs.readFileSync(path.join(dbDir, file), 'utf8'));
        for (const key of Object.keys(db)) {
          if (Array.isArray(batch[key])) db[key].push(...batch[key]);
        }
      } catch (e) { console.warn(`[KnowledgeDB] ${file} 파싱 실패:`, e.message); }
    }
    console.log(`[KnowledgeDB] 로드 완료 EN:${db.english_expressions.length} ZH:${db.chinese_expressions.length} IQ:${db.idioms_and_quotes.length} HI:${db.history_facts.length} WD:${db.english_words.length} PT:${db.english_patterns.length}`);
  } catch (e) { console.warn('[KnowledgeDB] 로드 실패:', e.message); }
  _kdb = db;
  return db;
}

/**
 * 오늘의 단어 고르기 — 표현(expression) 트랙과 별개인 어휘 트랙.
 *
 * 왜 별도 피드가 아니라 영어 카드 안에 붙이는가: 배달 피드를 6개에서 3개로 줄인 방향을
 * 되돌리지 않기 위해서다. 단어는 표현 카드 하단에 섹션으로 들어간다.
 *
 * 레벨이 맞는 게 모자라면 전체 풀에서 채운다(_pickFlatPoolTopUp과 같은 방식).
 */
/* 단어는 쓰이는 자리가 다르다 — 뉴스·일상 대화·비즈니스에서 쓰는 어휘가 따로 있다(09-28 사용자 피드백).
   그래서 하루 3개를 영역별로 하나씩 뽑아, 카드에 '📰 뉴스 · 중급'처럼 어디서 쓰는 말인지 붙여 보낸다. */
const WORD_DOMAINS = ['news', 'daily', 'business'];
function _pickDailyWords(level, recentIds, count = 3) {
  if (count <= 0) return [];
  const pool = loadKnowledgeDB().english_words || [];
  if (!pool.length) return [];
  const domOf  = w => w.domain || 'business';
  const picked = [];
  for (const dom of WORD_DOMAINS.slice(0, count)) {
    const inDom = pool.filter(w => domOf(w) === dom && !picked.includes(w));
    if (!inDom.length) continue;
    /* 같은 영역 안에서 ① 내 레벨의 안 본 단어 → ② 다른 레벨의 안 본 단어 → ③ 그래도 없으면 내 레벨에서 반복.
       (영역×레벨 칸이 7~9개뿐이라, 예전처럼 레벨 칸만 보면 일주일 만에 같은 단어가 돌아왔다) */
    const unseen = inDom.filter(w => !recentIds.includes(w.id));
    const lvlUnseen = level ? unseen.filter(w => w.level === level) : unseen;
    const lvlAll    = level ? inDom.filter(w => w.level === level) : inDom;
    const base = lvlUnseen.length ? lvlUnseen : unseen.length ? unseen : (lvlAll.length ? lvlAll : inDom);
    const [w] = pickUnseenItems(base, recentIds, 1);
    if (w) picked.push(w);
  }
  if (picked.length < count) {                        // 영역이 모자라면 예전처럼 레벨 기준으로 채운다
    const rest = pool.filter(w => !picked.includes(w));
    const byLevel = level ? rest.filter(w => w.level === level) : [];
    picked.push(...pickUnseenItems(byLevel.length ? byLevel : rest, recentIds, count - picked.length));
  }
  return picked.map(w => ({
    item_id:      w.id,
    word:         w.word,
    domain:       domOf(w),
    level:        w.level        || '',
    pos:          w.pos          || '',
    meaning:      w.meaning      || '',
    collocations: Array.isArray(w.collocations) ? w.collocations : [],
    confusable:   w.confusable   || '',
    nuance:       w.nuance       || '',
    example:      w.example      || '',
    exampleKo:    w.example_ko   || '',
  }));
}

/**
 * 오늘의 구문 — "I'm not sure I should ~"처럼 문장을 여는 틀 하나를, 언제·어떻게 쓰는지와 함께.
 * 표현(통째로 외우는 말)·단어와 별개 트랙. 영어 카드에 한 장 붙는다.
 */
function _pickDailyPattern(level, recentIds) {
  const pool = loadKnowledgeDB().english_patterns || [];
  if (!pool.length) return null;
  /* 내 레벨의 안 본 구문 → 다른 레벨의 안 본 구문 → 반복 (레벨별 구문이 10개 안팎이라 레벨 칸만 보면 금방 되풀이된다) */
  const unseen = pool.filter(p => !recentIds.includes(p.id));
  const lvlUnseen = level ? unseen.filter(p => p.level === level) : unseen;
  const [p] = pickUnseenItems(lvlUnseen.length ? lvlUnseen : unseen.length ? unseen : pool, recentIds, 1);
  if (!p) return null;
  return {
    item_id:   p.id,
    pattern:   p.pattern,
    meaning:   p.meaning   || '',
    level:     p.level     || '',
    register:  p.register  || 'daily',
    when:      p.when      || '',
    structure: p.structure || '',
    examples:  Array.isArray(p.examples) ? p.examples : [],
    mistake:   p.mistake   || '',
    similar:   p.similar   || '',
  };
}

function pickUnseenItems(pool, recentIds, count) {
  const unseen = pool.filter(item => !recentIds.includes(item.id));
  const src = unseen.length >= count ? unseen : pool;
  const result = [], available = [...src];
  for (let i = 0; i < Math.min(count, available.length); i++) {
    const idx = Math.floor(Math.random() * available.length);
    result.push(available.splice(idx, 1)[0]);
  }
  return result;
}

/**
 * 최근 배달된 item_id 목록.
 * @param {string|string[]} subId  복수 지정 가능 — 통합 피드(daily_knowledge)가
 *   합쳐지기 전의 옛 키(hist_daily 등)까지 같이 훑어야 중복 배달이 안 난다.
 */
function getRecentDeliveredIDs(subId, days = 60, user = null) {
  const all = readDailyFeeds();
  const wanted = new Set(Array.isArray(subId) ? subId : [subId]);
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = toDateStr(cutoff);
  const ids = [];
  for (const [rawKey, feeds] of Object.entries(all)) {
    const date = _isFeedDateKeyForUser(rawKey, user);
    if (!date || date < cutoffStr) continue;
    for (const key of wanted) {
      const feed = feeds?.[key];
      if (!feed) continue;
      if (Array.isArray(feed.vocabEntries)) feed.vocabEntries.forEach(e => { if (e.item_id) ids.push(e.item_id); });
      /* 09-28 점검: 오늘의 단어·구문은 여기서 빠져 있어 중복 방지가 전혀 안 되고 있었다 */
      if (Array.isArray(feed.wordEntries))  feed.wordEntries.forEach(e => { if (e.item_id) ids.push(e.item_id); });
      if (feed.patternEntry?.item_id) ids.push(feed.patternEntry.item_id);
      if (feed.item_id)  ids.push(feed.item_id);
      if (feed.pack_id)  ids.push(feed.pack_id);
    }
  }
  return [...new Set(ids)];
}

/** sinceDate(YYYY-MM-DD, 그날 포함) 뒤로 배달된 item_id — 12-06 '다시 읽기'에서 다시 받은 편을 셀 때 */
function getDeliveredIDsSince(subId, sinceDate, user = null) {
  const all = readDailyFeeds();
  const wanted = new Set(Array.isArray(subId) ? subId : [subId]);
  const ids = new Set();
  for (const [rawKey, feeds] of Object.entries(all)) {
    const date = _isFeedDateKeyForUser(rawKey, user);
    if (!date || date < sinceDate) continue;
    for (const key of wanted) { const f = feeds?.[key]; if (f?.item_id) ids.add(f.item_id); }
  }
  return [...ids];
}
/** 다 읽은 과정을 다시 읽는 중이면 { id, since, seen, left } — seen = 다시 읽기 시작한 날부터 받은 편.
    left가 0이면 다시 읽기를 다 마친 것(호출하는 쪽에서 끝난 것으로 본다). */
function _rereadStateOf(rr, user = null, keys = ['daily_knowledge', 'hist_daily', 'daily_knowledge_2', 'daily_knowledge_3', 'daily_knowledge_4', 'daily_knowledge_5']) {
  if (!rr?.id || !rr.since) return null;
  const s = loadDeepLayers().series.find(x => x.id === rr.id);
  if (!s) return null;
  const seen = getDeliveredIDsSince(keys, rr.since, user);
  return { id: rr.id, since: rr.since, seen, left: s.items.filter(id => !seen.includes(id)).length };
}
function _rereadOf(user, keys = ['daily_knowledge', 'hist_daily', 'daily_knowledge_2', 'daily_knowledge_3', 'daily_knowledge_4', 'daily_knowledge_5']) {
  return _rereadStateOf(user?.feed_settings?.daily_knowledge?.reread, user, keys);
}

/** 오늘보다 앞선 가장 최근 배달의 item_id — 연재(series)의 '다음 편'을 고를 때 쓴다 */
function _lastDeliveredId(subId, user = null) {
  const all = readDailyFeeds();
  const wanted = Array.isArray(subId) ? subId : [subId];
  const today = toDateStr(new Date());
  const rows = Object.keys(all)
    .map(rk => ({ rk, date: _isFeedDateKeyForUser(rk, user) }))
    .filter(x => x.date && x.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  for (const { rk } of rows) {
    for (const key of wanted) {
      const id = all[rk]?.[key]?.item_id;
      if (id) return id;
    }
  }
  return null;
}

/* ── 깊이 읽기(deep layer) + 연재 ──────────────────────────────────────────
   10-05 사용자 피드백: "아침마다 지식 한줌을 보는데 글이 부족하다, 유식해진다는 느낌이 없다."
   실제 카드는 본문 ~450자(무슨 일 + 비하인드)뿐이었다. 원본 항목은 그대로 두고
   data/deep_layers/*.json 에 id별로 겹쳐 얹는다:
     lesson(한 줄 통찰) · background(그때 판 — 왜 그런 일이) · terms[{t,d}](오늘 알게 된 말)
     · after(그 후, 그리고 지금) · talk(써먹는 한마디)
   series = 역사를 하루 한 편씩 이어지는 연재로 묶는다(어제 마라톤 → 오늘 테미스토클레스). */
/** v2.1 표준 어댑터 — 구형 {t, d}와 신형 v2.1 {term, easy} 용어 포맷을 단일 구조로 흡수 */
function _normalizeTerms(terms) {
  if (!Array.isArray(terms)) return [];
  return terms
    .filter(x => x && typeof x === 'object')
    .map(x => {
      const t = String(x.term ?? x.t ?? '').trim();
      const d = String(x.easy ?? x.d ?? '').trim();
      return { t, d, term: t, easy: d };
    })
    .filter(x => x.t || x.d);
}

/** v2.1 시각 자료 어댑터 — Lv.3 도식 차단 + public_domain_image 실제 파일 존재 여부(_exists) 판정 */
function _normalizeVisualAid(id, va, level) {
  if (level === 'Lv.3' || va === null) return null;
  if (!va || typeof va !== 'object') return undefined;
  const out = { ...va };
  if (out.type === 'public_domain_image') {
    const rawRel = String(out.target_path || `public/img/know/${id}.jpg`).replace(/^\/+/, '');
    const publicRel = rawRel.replace(/^public\//, '');
    const absPath = path.join(__dirname, publicRel);
    out.img = publicRel;
    out._exists = fs.existsSync(absPath);
  }
  return out;
}

function _normalizeDeepEntry(id, entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const out = { ...entry };
  if (Array.isArray(out.terms)) out.terms = _normalizeTerms(out.terms);
  const lvl = out.level || '';
  if (lvl === 'Lv.3') {
    out.visual_aid = null;
  } else if ('visual_aid' in out) {
    out.visual_aid = _normalizeVisualAid(id, out.visual_aid, lvl);
  }
  return out;
}

let _deepCache = null;
function loadDeepLayers() {
  if (_deepCache) return _deepCache;
  const dir = path.join(__dirname, 'data', 'deep_layers');
  const out = { deep: {}, series: [] };
  try {
    if (fs.existsSync(dir)) {
      for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
        try {
          const b = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
          for (const [id, entry] of Object.entries(b.deep || {})) {
            out.deep[id] = _normalizeDeepEntry(id, normalizeDeep(entry));
          }
          if (Array.isArray(b.series)) out.series.push(...b.series);
        } catch (e) { console.warn(`[DeepLayers] ${file} 파싱 실패:`, e.message); }
      }
    }
    console.log(`[DeepLayers] 로드 — 깊이 읽기 ${Object.keys(out.deep).length}개 · 연재 ${out.series.length}개`);
  } catch (e) { console.warn('[DeepLayers] 로드 실패:', e.message); }
  _deepCache = out;
  return out;
}
const _deepOf = id => loadDeepLayers().deep[id] || null;

/* ── 지식 과정(course) ─────────────────────────────────────────────────────
   11-14 사용자: "역사만이 아니라 경제·공학 같은 분야를 단계별로 만들고, 처음에 무엇을 받을지 골라
   매일 그 분야를 채워 나가게 하고 싶다."
   과정 = deep_layers의 series 하나(이미 '하루 한 편 이어지는 연재'다). 여기에 얹는 것은 두 가지:
     · data/course_db/catalog.json — 분야 > 갈래 > 과정(순서 = 단계) 분류표
     · data/course_db/*.json 의 lessons — 역사가 아닌 분야의 본문(역사 항목과 같은 틀 + concept)
   배달 피드는 늘리지 않는다: 지식 한줌의 역사 자리가 '내가 고른 과정의 다음 편'이 된다. */
let _courseCache = null;
function loadCourseDB() {
  if (_courseCache) return _courseCache;
  const dir = path.join(__dirname, 'data', 'course_db');
  const out = { catalog: { fields: [], courses: {} }, lessons: [], english: [],
               historyThemes: { themes: [], business: [], aliases: {} }, backbone: [] };
  try {
    if (fs.existsSync(dir)) {
      for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
        try {
          const b = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
          if (Array.isArray(b.fields))  out.catalog.fields = b.fields;
          if (b.courses && !Array.isArray(b.courses)) Object.assign(out.catalog.courses, b.courses);
          if (Array.isArray(b.lessons)) {
            out.lessons.push(...b.lessons.filter(l => l && l.id && l.title).map(l => {
              const nl = { ...l };
              if (Array.isArray(nl.terms)) nl.terms = _normalizeTerms(nl.terms);
              if (nl.level === 'Lv.3') nl.visual_aid = null;
              else if ('visual_aid' in nl) nl.visual_aid = _normalizeVisualAid(nl.id, nl.visual_aid, nl.level);
              return nl;
            }));
          }
          if (Array.isArray(b.english_groups)) out.english = b.english_groups.filter(g => g && g.id && Array.isArray(g.themes));
          /* 역사 연표 지도(11-22) — history_themes.json(시대 테마·기업 이야기·같은 주제 합치기), history_backbone.json(큰 사건) */
          if (Array.isArray(b.themes) && Array.isArray(b.business)) out.historyThemes = { themes: b.themes, business: b.business, aliases: b.aliases || {} };
          if (Array.isArray(b.events)) out.backbone = b.events;
        } catch (e) { console.warn(`[CourseDB] ${file} 파싱 실패:`, e.message); }
      }
    }
    console.log(`[CourseDB] 로드 — 분야 ${out.catalog.fields.length}개 · 역사 밖 본문 ${out.lessons.length}편`);
  } catch (e) { console.warn('[CourseDB] 로드 실패:', e.message); }
  _courseCache = out;
  return out;
}
/* 분야 이름 → 저장할 때 쓰는 category (lib/domain.js가 도메인으로 옮긴다) */
const COURSE_FIELD_CATEGORY = { '경제': 'economy', '과학': 'science', '기계공학': 'tech', '전기공학': 'tech', '미술': 'art', '미술·디자인': 'art', '인문·리더십': 'history', '지혜·고전': 'inbox' };

/** 분류표를 실제 연재와 맞춘 것 — 분야 > 갈래 > 과정(series) 배열. 분류표에 없는 연재는 lane이 같은 갈래 뒤에 붙는다 */
function _courseTree() {
  const { catalog } = loadCourseDB();
  const { series }  = loadDeepLayers();
  const byId = new Map(series.map(s => [s.id, s]));
  const placed = new Set();
  catalog.fields.forEach(f => (f.groups || []).forEach(g => (g.courses || []).forEach(id => placed.add(id))));
  return catalog.fields.map(f => ({
    ...f,
    groups: (f.groups || []).map(g => ({
      ...g,
      courses: [...(g.courses || []), ...series.filter(s => !placed.has(s.id) && s.lane === g.lane).map(s => s.id)]
        .map(id => byId.get(id)).filter(Boolean),
    })),
  }));
}
/** 같은 갈래에서 이 과정 다음 단계들 (한국사 1단계를 마치면 2단계로 넘어가게) */
function _courseNextStages(courseId) {
  for (const f of _courseTree()) for (const g of f.groups) {
    const i = g.courses.findIndex(c => c.id === courseId);
    if (i >= 0) return g.courses.slice(i + 1);
  }
  return [];
}
/** 배달 프로필이 고른 과정 id (없으면 '' = 알아서 이어 주기) */
function _chosenCourse(user) {
  const id = user?.feed_settings?.daily_knowledge?.course || '';
  if (id.startsWith('h:')) return _historyThemeOf(id) ? id : '';   // 11-22~ 지도에서 고른 역사 시대 테마
  return id && loadDeepLayers().series.some(s => s.id === id) ? id : '';
}
/** 'h:<themeId>' → 역사 시대 테마(분류표 history_themes.json) 또는 null */
function _historyThemeOf(stageId) {
  return loadCourseDB().historyThemes.themes.find(t => `h:${t.id}` === stageId) || null;
}
/**
 * 고른 시대 테마의 다음 편 — 그 테마의 안 받은 첫 편(연도순) → 다 받았으면 같은 갈래의 다음 단계(연재·테마를 시작 연도순으로).
 * 같은 주제의 예전 글(aliases)을 받았으면 원래 글도 받은 것으로 본다. 반환 모양은 _pickSeriesItem과 같다.
 */
function _pickThemeItem(stageId, byId, recentIds) {
  const t = _historyThemeOf(stageId);
  if (!t) return null;
  const { historyThemes: ht, catalog } = loadCourseDB();
  const facts = {};
  byId.forEach((i, id) => { if (!i.field || i.field === '역사') facts[id] = i; });
  const series = loadDeepLayers().series.filter(x => x.lane === t.lane);
  const stages = HistoryTimeline.laneStages(t.lane, { series, themes: ht.themes, courses: catalog.courses || {}, facts });
  const seen = new Set(recentIds);
  Object.entries(ht.aliases).forEach(([old, main]) => { if (seen.has(old)) seen.add(main); });
  const r = HistoryTimeline.nextThemeItem(stages, stageId, id => byId.has(id) && !seen.has(id));
  if (!r) return null;
  const ids = r.stage.itemIds.filter(x => byId.has(x)), idx = ids.indexOf(r.id);
  const plain = x => (byId.get(x)?.title || '').replace(/\s*\([^)]*\)\s*$/, '');
  const nextId = ids.slice(idx + 1).find(x => !seen.has(x));
  return {
    item: byId.get(r.id),
    series: { id: r.stage.kind === 'series' ? r.stage.id.slice(2) : r.stage.id, title: r.stage.title, no: idx + 1, total: ids.length,
              prev: idx > 0 ? plain(ids[idx - 1]) : '', next: nextId ? plain(nextId) : '' },
  };
}

/* 깊이 읽기·연재의 '본 적 있음' 판정 창. 갈래별 중복 창(인사이트 60일·고전 90일·역사 180일)보다 길게 잡는다 —
   10-05 100일 시뮬레이션: 60일이 지나자 '깊이 읽기 우선'이 이미 본 인사이트를 다시 끌어와 18장이 재배달됐다. */
const DEEP_SEEN_DAYS = 365;

/** 미배달 항목 중 깊이 읽기가 있는 것을 먼저 — 없으면 원래 후보 그대로 (recentIds는 DEEP_SEEN_DAYS 창으로 넘길 것) */
function _preferDeep(cands, recentIds) {
  const deep = cands.filter(i => _deepOf(i.id) && !recentIds.includes(i.id));
  return deep.length ? deep : cands;
}

/**
 * 연재 다음 편 고르기. 어제 나간 항목이 연재 중이면 그 다음 안 본 편,
 * 아니면 아직 안 끝난 첫 연재의 첫 안 본 편. pool에 없는 항목(시대 필터로 빠진 것)은 건너뛴다.
 */
function _pickSeriesItem(pool, recentIds, keys, prefer = '', reread = null) {
  const { series } = loadDeepLayers();
  if (!series.length) return null;
  const byId = new Map(pool.map(i => [i.id, i]));
  /* 12-06 다시 읽기: 그 과정만은 '다시 읽기 시작한 날부터 받은 편'만 읽은 것으로 친다(그 전 기록은 그대로 남는다) */
  const seenIn = s => (reread && s.id === reread.id ? reread.seen : recentIds);
  const open = s => s.items.filter(id => byId.has(id) && !seenIn(s).includes(id));
  const lastId = _lastDeliveredId(keys);
  /* 11-22~ 지도에서 시대 테마를 골랐으면(h:<id>) 그 테마부터 — 다 받았으면 아래 기본 순서 */
  if (prefer.startsWith('h:')) {
    const themed = _pickThemeItem(prefer, byId, recentIds);
    if (themed) return themed;
  }
  /* 11-14~ 고른 과정이 있으면 그 과정의 안 본 첫 편 → 다 봤으면 같은 갈래의 다음 단계 → 그래도 없으면 아래 기본 순서 */
  const chosen = prefer ? series.find(x => x.id === prefer) : null;
  const picked = chosen ? [chosen, ..._courseNextStages(chosen.id)].find(x => open(x).length) : null;
  /* 진행 중인 연재가 있으면 그 연재의 '아직 안 본 첫 편'(보통 어제 편의 다음 편).
     10-05 시뮬레이션: 연재 도입 전날 우연히 로마 2편(파비우스)이 나가 있어서 '다음 편'만 찾으면
     1편(한니발 알프스)을 건너뛰고 3편부터 시작했다 — 앞에 안 본 편이 있으면 그것부터. */
  const cur = series.find(s => s.items.includes(lastId) && open(s).length);
  const s = picked || cur || series.find(x => open(x).length);
  if (!s) return null;
  const id = open(s)[0];
  const inPool = s.items.filter(x => byId.has(x));
  const idx = inPool.indexOf(id);
  const t = x => (byId.get(x)?.title || '').replace(/\s*\([^)]*\)\s*$/, '');
  /* 예고는 이미 본 편을 건너뛴 '실제로 내일 나갈 편' */
  const nextId = inPool.slice(idx + 1).find(x => !seenIn(s).includes(x));
  return {
    item: byId.get(id),
    series: {
      id: s.id, title: s.title, no: idx + 1, total: inPool.length,
      prev: idx > 0 ? t(inPool[idx - 1]) : '',
      next: nextId ? t(nextId) : '',
    },
  };
}

/** 중복 배달 판정에 쓸 키 — 통합 피드는 shim sub에 dedupKeys를 달아 옛 키까지 포함시킨다 */
function _dedupKeys(sub) {
  return sub.dedupKeys || sub.id;
}

/** 오늘 요일 한글 표기 — generateLanguageFeed의 3단계 모두에서 동일하게 사용 */
function _todayDayKr() {
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  return dayNames[new Date().getDay()];
}

/** 팩 표현이 유저가 설정한 개수보다 부족할 때 플랫 풀(knowledge_db 최상위 english_expressions)에서
    나머지를 채운다 — 플랫 풀은 아직 theme_category 태깅 전이라 레벨만 맞춰서 뽑는다. */
/* 평면 풀의 theme는 109가지 자유 표기(american_tv·소통·Conflict & Negotiation…)라 팩 카테고리와 바로 맞지 않는다.
   보충 표현이 그날 팩 주제와 동떨어지지 않게(10-05 점검: '거짓말 눈치챘을 때' 팩에 'Flag (something)'이 붙음) 대분류로 묶는다. */
const _FLAT_DRAMA_RE = /american_tv|social|emotion|feeling|relationship|인간관계|humor|reaction|sarcasm|friend|dating/i;
const _FLAT_DAILY_RE = /daily-life|everyday|life-advice|life-lesson|hope|optimism|gratitude|encourag|reassur|건강|burnout|self-reflection|self-improvement|motivation/i;
function _flatCategory(item) {
  const t = String(item.theme || '');
  if (_FLAT_DRAMA_RE.test(t)) return 'drama_spoken';
  if (_FLAT_DAILY_RE.test(t)) return 'daily_travel';
  return 'business_meeting';
}

function _pickFlatPoolTopUp(langKey, level, excludeIds, count, preferCategory) {
  if (count <= 0) return [];
  const kdb  = loadKnowledgeDB();
  const pool = langKey === 'en' ? kdb.english_expressions : kdb.chinese_expressions;
  const base = pool.filter(item => !excludeIds.has(item.id));
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);
  /* 우선순위: ① 같은 대분류 + 같은 레벨 → ② 같은 대분류 → ③ 같은 레벨 → ④ 전체.
     상황별 표현(everyday_situations)은 평면 풀에 짝이 없어 일상(daily_travel)으로 본다. */
  const cat = preferCategory === 'everyday_situations' ? 'daily_travel' : preferCategory;
  const tiers = [];
  if (langKey === 'en' && cat) {
    const inCat = base.filter(item => _flatCategory(item) === cat);
    if (level) tiers.push(inCat.filter(item => item.level === level));
    tiers.push(inCat);
  }
  if (level) tiers.push(base.filter(item => item.level === level));
  tiers.push(base);
  const picked = [];
  for (const tier of tiers) {
    for (const item of shuffle(tier)) {
      if (picked.length >= count) break;
      if (!picked.includes(item)) picked.push(item);
    }
    if (picked.length >= count) break;
  }
  return picked.map(item => ({
    item_id:          item.id,
    expression:       item.expression,
    meaning:          item.meaning,
    nuance:           item.nuance   || '',
    dialogue:         _dialogueToString(item.dialogue),
    sourceSentence:   item.example || item.source_sentence || item.sourceSentence || '',
    sourceSentenceKo: item.example_ko || '',
    practiceSentence: item.practice_sentence || item.practiceSentence || ''
  }));
}

/** 언어 피드 Tier 1 — SQLite 영어 테마팩(DB-first, AI 호출 없음, 영어 전용).
 *  feedCfg(관리 화면 설정: themes/level/count)를 실제로 반영 — 조건에 맞는 팩이 없으면 null(Tier 2/3로 폴백). */
function _tryEnThemePackFeed(sub, feedCfg) {
  const categories = feedCfg?.themes?.length ? feedCfg.themes : null;
  const level       = feedCfg?.level || null;
  const wantCount   = feedCfg?.count || null;

  const pack = _queryEnThemePack(sub.id, categories, level);
  if (!pack) return null;
  const { theme, expressions } = pack;
  const dayKr = _todayDayKr();
  const highlights   = JSON.parse(theme.highlights_json || '[]');
  let vocabEntries = expressions.map(e => ({
    item_id:          e.expr_id || String(e.id),
    expression:       e.expression,
    meaning:          e.meaning,
    nuance:           e.nuance_story   || '',
    dialogue:         e.dialogue_en    || '',
    dialogueKo:       e.dialogue_ko    || '',
    sourceSentence:   e.example_en     || '',
    sourceSentenceKo: e.example_ko     || '',
    practiceSentence: e.practice_en    || ''
  }));

  /* 설정한 개수가 팩 기본 개수(현재 전부 5개)보다 많으면 플랫 풀에서 부족분을 보충,
     더 적으면 그만큼만 잘라낸다 — "배달 개수" 설정이 실제로 반영되도록 */
  if (wantCount && vocabEntries.length < wantCount) {
    /* 09-28 점검: 예전엔 오늘 팩의 표현만 빼고 뽑아서, 같은 보충 표현이 일주일에 세 번 나온 적도 있다(EN_207, 09-20·21·24).
       최근 60일 배달분까지 빼고 뽑는다. */
    const excludeIds = new Set([...vocabEntries.map(v => v.item_id), ...getRecentDeliveredIDs(sub.id, 60)]);
    vocabEntries = vocabEntries.concat(_pickFlatPoolTopUp('en', level, excludeIds, wantCount - vocabEntries.length, theme.theme_category));
  } else if (wantCount && vocabEntries.length > wantCount) {
    vocabEntries = vocabEntries.slice(0, wantCount);
  }

  /* 오늘의 단어 — 표현과 별개 트랙. 같은 subId 이력으로 중복을 피한다 */
  const wordEntries  = _pickDailyWords(level, getRecentDeliveredIDs(sub.id, 60), 3);
  const patternEntry = _pickDailyPattern(level, getRecentDeliveredIDs(sub.id, 120));

  console.log(`[SQLite EnTheme] 서빙: ${theme.pack_id} (${theme.theme_title}) [${theme.theme_category || '미분류'}/${theme.level}] 표현 ${vocabEntries.length}개 + 단어 ${wordEntries.length}개`);
  return {
    type:          'language',
    category:      'en',
    subCategory:   theme.theme_key   || '',
    label:         sub.label,
    title:         `[${dayKr}] ${theme.theme_title}: ${vocabEntries[0]?.expression} 외 ${vocabEntries.length - 1}개`,
    summary:       `${dayKr}요일 — ${theme.theme_title}`,
    theme:         theme.theme_key   || '',
    themeTitle:    theme.theme_title,
    themeTitleEn:  theme.theme_title_en || '',
    dayOfWeek:     dayKr,
    vocabEntries,
    wordEntries,
    patternEntry,
    masterParagraph: {
      text:        theme.master_paragraph_en,
      translation: theme.master_paragraph_ko,
      highlights
    },
    pack_id:       theme.pack_id,
    aiGenerated:   false
  };
}

/* DB 항목 theme(영문) → 사용자 노출용 한글 라벨 (Tier 2 전용) */
const _KNOWLEDGE_DB_THEME_KR = {
  'meeting':'회의·미팅','communication':'커뮤니케이션','workload':'업무·일정','performance':'성과','kickoff':'프로젝트 시작',
  'strategy':'전략','planning':'기획','negotiation':'협상','reporting':'보고','standards':'기준·품질','creativity':'창의력',
  'decision-making':'의사결정','daily-life':'일상 회화','social':'사교·관계','formal':'격식 표현','life-advice':'삶의 지혜',
  'efficiency':'효율','project-management':'프로젝트 관리','critical-thinking':'비판적 사고','analysis':'분석','teamwork':'팀워크',
  'emotion':'감정 표현','praise':'칭찬','relationships':'인간관계','exploration':'탐구','gratitude':'감사','productivity':'생산성',
  'self-reflection':'자기성찰','leadership':'리더십','motivation':'동기부여','self-improvement':'자기계발','progress':'진척'
};

/** 언어 피드 Tier 2 — knowledge_db 시드 풀(DB-first, AI 호출 없음). 미배달분 부족하면 null */
function _tryKnowledgeDbLanguageFeed(sub, langKey, lang, count, level) {
  const kdb  = loadKnowledgeDB();
  const pool = langKey === 'en' ? kdb.english_expressions : kdb.chinese_expressions;
  const lvlPool = level ? pool.filter(i => i.level === level) : pool;
  const srcPool = lvlPool.length >= count ? lvlPool : pool;
  if (srcPool.length < count) return null;

  const recentIds = getRecentDeliveredIDs(sub.id, 14);
  const unseen = srcPool.filter(item => !recentIds.includes(item.id));
  if (unseen.length < count) {
    // 미배달 표현 부족 → AI 생성으로 fallback (반복 방지)
    console.log(`[KnowledgeDB] 미배달 EN 부족(${unseen.length}/${count}) → AI 생성 fallback`);
    return null;
  }

  const items = unseen.sort(() => Math.random() - 0.5).slice(0, count);
  const dayKr = _todayDayKr();
  const theme = items[0]?.theme || (langKey === 'en' ? '비즈니스 영어' : '비즈니스 중국어');
  const themeKr = _KNOWLEDGE_DB_THEME_KR[theme] || (langKey === 'en' ? '실전 영어 표현' : '실전 중국어 표현');
  const vocabEntries = items.map(item => ({
    item_id:          item.id,
    expression:       item.expression,
    meaning:          item.meaning,
    nuance:           item.nuance            || '',
    /* ⚠️ 평면 풀 시드의 예문 키는 `example`이다. 예전엔 source_sentence만 봐서
       Tier 2로 떨어지면 예문이 통째로 비어 있었다(_pickFlatPoolTopUp은 제대로 보고 있었다). */
    sourceSentence:   item.example || item.source_sentence || item.sourceSentence || '',
    sourceSentenceKo: item.example_ko || '',
    practiceSentence: item.practice_sentence || item.practiceSentence || '',
    dialogue:         _dialogueToString(item.dialogue)
  }));
  /* 오늘의 단어 — 팩 경로(Tier 1)와 동일하게 붙인다. 여기서 빠뜨리면
     평면 풀로 떨어진 사용자만 단어를 못 받는다. */
  const wordEntries  = langKey === 'en' ? _pickDailyWords(level, getRecentDeliveredIDs(sub.id, 60), 3) : [];
  const patternEntry = langKey === 'en' ? _pickDailyPattern(level, getRecentDeliveredIDs(sub.id, 120)) : null;
  console.log(`[KnowledgeDB] 언어피드 DB 서빙 (${sub.id}) 표현 ${items.length}개 + 단어 ${wordEntries.length}개`);
  return {
    type:        'language',
    category:    sub.category || langKey,
    subCategory: theme,
    label:       sub.label,
    title:       `[${dayKr}] ${themeKr}: ${vocabEntries[0]?.expression || '핵심 표현'} 외 ${vocabEntries.length - 1}개`,
    summary:     `${dayKr}요일 — ${themeKr} 핵심 ${lang} 표현 ${vocabEntries.length}선`,
    report:      '',
    theme,
    dayOfWeek:   dayKr,
    vocabEntries,
    wordEntries,
    patternEntry,
    aiGenerated: false
  };
}

/** 언어 피드 Tier 3 — AI 생성(Gemini/Claude, 실패 시 mock 폴백). 항상 결과 반환 */
async function _generateAiLanguageFeed(sub, langKey, lang, count, level, feedCfg) {
  const dayKr = _todayDayKr();
  const dow   = new Date().getDay();

  /* 사용자 집중 테마 → 요일 순환, 없으면 기본 요일 테마 */
  const themeLabels = langKey === 'en' ? EN_THEME_LABELS : ZH_THEME_LABELS;
  let theme;
  if (feedCfg.themes && feedCfg.themes.length > 0) {
    const labels = feedCfg.themes.map(t => themeLabels[t]).filter(Boolean);
    theme = labels[dow % labels.length];
  } else {
    theme = WEEKDAY_THEMES[langKey][dow] || sub.topic || `비즈니스 ${lang}`;
  }

  /* 난이도 설명 — 같은 상황이라도 레벨에 따라 원어민스러움의 정도가 다르게(초급=직역에 가까운 쉬운 표현,
     고급=원어민이 실제로 압축해서 말하는 표현) 나오도록 명시 */
  const LEVEL_DESC = {
    beginner: '쉽고 직관적인 초급(Beginner) 표현 — 문법이 단순하고 뜻을 바로 유추할 수 있는 기본 어휘 중심(예: take a boat)',
    advanced: '원어민 수준의 고급(Advanced) 뉘앙스 표현 — 관용구·비유적 표현·동사 하나로 압축해서 말하는 고급 어휘 중심(예: board)',
  };
  const levelDesc = LEVEL_DESC[level] || '직장인 필수 비즈니스 중급(Intermediate) 표현 — 실전에서 바로 쓸 수 있는 핵심 어휘';

  const dialogueInstruction = lang === '영어'
    ? `"dialogue": "A: (상황 세팅 1줄)\\nB: (표현 사용 1줄)\\nA: (자연스러운 반응 1줄)"`
    : `"dialogue": "甲: (상황 세팅 1줄)\\n乙: (표현 사용 중국어 1줄)\\n甲: (반응 1줄)\\n[해석: 전체 대화 한국어 번역]"`;

  const prompt = `당신은 성재님의 개인 학습 수석 비서입니다. 바쁜 직장인인 성재님이 아침 5분 안에 오늘의 ${lang} 표현을 완벽히 소화할 수 있도록 엄선합니다.

오늘(${dayKr}요일) 집중 테마: "${theme}"
난이도: ${levelDesc}

다음 JSON 배열만 반환하세요 (마크다운 코드블록 없이):
[
  {
    "expression": "${lang} 표현 원문",
    "meaning": "한국어 뜻 (간결, 10자 이내)",
    "nuance": "뉘앙스 — 한국인이 실수하기 쉬운 포인트 또는 사용 맥락 (1~2문장)",
    "sourceSentence": "실제 비즈니스 현장 예문 (원어, 자연스러운 문장)",
    "practiceSentence": "성재님이 내일 회의/이메일에서 바로 쓸 수 있는 연습 문장",
    ${dialogueInstruction}
  }
]

조건:
- 정확히 ${count}개 표현 생성
- 집중 테마 "${theme}" + 난이도(${level === 'advanced' ? '고급' : '초중급'})에 딱 맞는 실전 표현만 선별
- dialogue는 실제 비즈니스 현장에서 바로 쓸 수 있는 짧은 대화문 (3~4줄)
- practiceSentence는 실제 직장 상황(회의·이메일·보고·협상)에 맞게 구체적으로${(() => {
    /* ★ 최근 14일 배달 표현 중복 금지 */
    const recent = getRecentDelivered(sub.id, 14, 'expressions');
    return recent.length
      ? `\n- ★★ 절대 중복 금지: 아래 표현들은 최근 14일 내 이미 배달되었습니다. 이것들과 같거나 사실상 동일한 표현은 절대 포함하지 마세요. 덜 알려졌지만 실전에서 유용한 새로운 표현을 발굴하세요.\n  [최근 배달됨: ${recent.slice(0, 60).join(', ')}]`
      : '';
  })()}`;

  const raw    = await callAI(prompt, 4000);
  let entries  = safeParseJSON(raw);
  /* AI가 {entries:[...]} 형태로 감싸 반환하는 경우까지 흡수 */
  if (entries && !Array.isArray(entries)) {
    entries = Array.isArray(entries.entries) ? entries.entries
            : Array.isArray(entries.expressions) ? entries.expressions
            : null;
  }
  if (!Array.isArray(entries) || entries.length === 0) {
    entries = generateMockLanguageEntries(theme, count, lang);
  }

  return {
    type:        'language',
    category:    sub.category || 'en',
    subCategory: theme,
    label:       sub.label,
    title:       `[${dayKr}] ${theme}: ${entries[0]?.expression || '핵심 표현'} 외 ${entries.length - 1}개`,
    summary:     `${dayKr}요일 테마 — ${theme} 핵심 ${lang} 표현 ${entries.length}선`,
    report:      '',
    theme,
    dayOfWeek:   dayKr,
    vocabEntries: entries,
    aiGenerated: !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY)
  };
}

/**
 * 언어(영어/중국어) 배달 피드 생성 — 3단계 폴백:
 * ① SQLite 테마팩(영어 전용) → ② knowledge_db 시드 풀 → ③ AI 생성(mock 폴백 포함)
 * 앞 단계에서 결과가 나오면 뒤 단계는 실행하지 않음(비용 절감).
 */
async function generateLanguageFeed(sub, user) {
  const lang    = sub.lang || '영어';
  const langKey = lang.includes('중국') ? 'zh' : 'en';

  /* ── 사용자 상세 설정 우선 적용 (영어/중국어 공통) ── */
  const feedSettingKey = langKey === 'en' ? 'en_expr' : 'zh_expr';
  const feedCfg        = user?.feed_settings?.[feedSettingKey] || {};
  const defCount       = langKey === 'zh' ? 5 : 3;
  const count          = feedCfg.count || sub.options?.count || defCount;
  const level          = feedCfg.level || '';

  if (langKey === 'en') {
    const packFeed = _tryEnThemePackFeed(sub, feedCfg);
    if (packFeed) return packFeed;
  }

  const dbFeed = _tryKnowledgeDbLanguageFeed(sub, langKey, lang, count, level);
  if (dbFeed) return dbFeed;

  return _generateAiLanguageFeed(sub, langKey, lang, count, level, feedCfg);
}

// ══════════════════════════════════════════════════
//  실시간 시장 지표 — Yahoo Finance 비공식 chart API (키 불필요, 무료)
//  마감 전이면 현재가(장중 실시간), 마감 후면 종가를 그대로 반환.
//  regularMarketTime(마지막 갱신 시각)이 정규장 종료(regular.end) 이후면 "마감"으로 판정.
// ══════════════════════════════════════════════════
const YAHOO_SYMBOLS = {
  us: [
    { sym: '^GSPC', name: 'S&P 500' },
    { sym: '^IXIC', name: '나스닥' },
    { sym: '^DJI',  name: '다우 지수' },
    { sym: '^TNX',  name: '미 국채 10년물', isYield: true },
    { sym: '^VIX',  name: 'VIX 공포지수' },
  ],
  kr: [
    { sym: '^KS11', name: '코스피' },
    { sym: '^KQ11', name: '코스닥' },
    { sym: 'KRW=X', name: '원/달러', isKrw: true },
  ],
};

async function fetchYahooQuote(symbol, timeoutMs = 8000) {
  /* range=1d일 때 meta.chartPreviousClose가 당일가와 거의 같은 값으로 나오는
     경우가 있어(관찰됨) range=5d로 받아 종가 배열에서 직접 전일 종가를 계산 */
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
  const ctrl  = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data   = await res.json();
    const result = data?.chart?.result?.[0];
    const meta   = result?.meta;
    if (!meta || meta.regularMarketPrice == null) throw new Error('데이터 없음');

    const price = meta.regularMarketPrice;
    /* 전일 종가 — 종가 배열의 마지막(오늘/최근 세션) 바로 이전 유효값을 직접 사용
       (meta.chartPreviousClose는 range 값에 따라 신뢰도가 떨어지는 경우가 있어 배제) */
    const closes    = (result?.indicators?.quote?.[0]?.close || []).filter(c => c != null);
    const prev      = closes.length >= 2 ? closes[closes.length - 2] : (meta.chartPreviousClose ?? null);
    const asOf      = meta.regularMarketTime || null;
    const closeAt   = meta.currentTradingPeriod?.regular?.end || null;
    const isClosed  = (asOf && closeAt) ? asOf >= closeAt : null;
    const changeAbs = prev != null ? price - prev : null;
    const changePct = prev ? (changeAbs / prev) * 100 : null;
    return { symbol, price, prev, asOf, isClosed, changeAbs, changePct };
  } finally {
    clearTimeout(timer);
  }
}

/** isUS 시장의 실시간 지표 스냅샷. 전부 실패하면 null(호출부가 LLM 추정치로 폴백). */
async function fetchMarketSnapshot(isUS) {
  const list    = isUS ? YAHOO_SYMBOLS.us : YAHOO_SYMBOLS.kr;
  const results = await Promise.allSettled(list.map(s => fetchYahooQuote(s.sym)));

  const indicators = [];
  let asOfTime = null, isClosed = null, failCount = 0;

  results.forEach((r, i) => {
    const meta = list[i];
    if (r.status !== 'fulfilled') { failCount++; console.warn(`[시황] ${meta.sym} 조회 실패:`, r.reason?.message); return; }
    const q   = r.value;
    const dir = (q.changeAbs ?? 0) >= 0 ? 'up' : 'down';
    let value, change;
    if (meta.isYield) {
      value  = `${q.price.toFixed(2)}%`;
      change = `${q.changeAbs >= 0 ? '+' : ''}${Math.round((q.changeAbs || 0) * 100)}bp`;
    } else if (meta.isKrw) {
      value  = `${Math.round(q.price)}`;
      change = `${q.changeAbs >= 0 ? '+' : ''}${Math.round(q.changeAbs || 0)}원`;
    } else {
      value  = q.price.toLocaleString('en-US', { maximumFractionDigits: 2 });
      change = `${q.changePct >= 0 ? '+' : ''}${(q.changePct || 0).toFixed(2)}%`;
    }
    indicators.push({ name: meta.name, value, change, dir });
    if (q.asOf && (!asOfTime || q.asOf > asOfTime)) asOfTime = q.asOf;
    if (isClosed === null) isClosed = q.isClosed;
  });

  if (!indicators.length) return null;
  return { indicators, asOfTime, isClosed, partial: failCount > 0 };
}

/**
 * 시황/경제 리포트 피드 생성 — 증시 지표 배너 + 3줄 요약 + 체크포인트 포함
 */
async function generateMarketFeed(sub, user) {
  const topic = sub.topic || '증시 전반';
  const isUS  = sub.id === 'us_market';

  /* 실시간 지표 스냅샷 우선 조회(Yahoo Finance, 키 불필요) — 실패 시 아래에서 LLM 추정치로 폴백 */
  let snapshot = null;
  try { snapshot = await fetchMarketSnapshot(isUS); }
  catch (e) { console.warn('[시황] 실시간 지표 조회 예외:', e.message); }

  /* 실시간 데이터가 있으면 프롬프트에 "이 숫자 그대로 써라"로 주입, 없으면 기존 placeholder 폴백 */
  const indicatorSpec = snapshot
    ? `"indicators": ${JSON.stringify(snapshot.indicators)}`
    : isUS
    ? `"indicators": [
        {"name":"S&P 500","value":"XXXX.XX","change":"+X.XX%","dir":"up|down"},
        {"name":"나스닥","value":"XXXXX.XX","change":"+X.XX%","dir":"up|down"},
        {"name":"다우 지수","value":"XXXXX","change":"+X.XX%","dir":"up|down"},
        {"name":"미 국채 10년물","value":"X.XX%","change":"+X bp","dir":"up|down"},
        {"name":"VIX 공포지수","value":"XX.X","change":"-X.X","dir":"up|down"}
      ]`
    : `"indicators": [
        {"name":"코스피","value":"XXXX.XX","change":"+X.XX%","dir":"up|down"},
        {"name":"코스닥","value":"XXX.XX","change":"+X.XX%","dir":"up|down"},
        {"name":"원/달러","value":"XXXX","change":"+XX원","dir":"up|down"}
      ]`;

  const realDataNote = snapshot
    ? `\n[실제 시장 데이터 — 아래 수치는 방금 조회한 실제 값입니다. indicators 항목은 절대 다른 숫자로 바꾸지 말고 그대로 사용하세요]\n` +
      snapshot.indicators.map(i => `- ${i.name}: ${i.value} (${i.dir === 'up' ? '+' : ''}${i.change})`).join('\n') +
      (snapshot.isClosed === true ? '\n(정규장 마감 기준 종가입니다)'
        : snapshot.isClosed === false ? '\n(정규장 진행 중 — 마감 전 실시간 값입니다. "마감가"라고 표현하지 말고 "현재까지"로 서술하세요)'
        : '')
    : '';

  /* ── 사용자 시황 분석 집중도 설정 ── */
  const marketCfg       = user?.feed_settings?.[sub.id] || {};
  const isMarketCentric = marketCfg.is_market_centric !== false;  /* 기본 true */
  const isMacroCentric  = marketCfg.is_macro_centric  !== false;  /* 기본 true */

  /* 분석 방향 지시문 생성 */
  let focusInstruction;
  if (isMarketCentric && isMacroCentric) {
    focusInstruction =
      `분석 방향: 주요 지수·종목 데이터(증시 중심)와 연준 금리·환율·지정학적 리스크 등 ` +
      `거시경제(Macro) 흐름을 결합한 종합 리포트를 작성하세요.`;
  } else if (isMarketCentric) {
    focusInstruction =
      `분석 방향: 증시 애널리스트 관점에서 주요 지수(${isUS ? 'S&P500, 나스닥, 다우' : '코스피, 코스닥'}), ` +
      `등락률, 주요 섹터·종목 움직임 위주의 드라이한 데이터 중심 요약을 작성하세요. ` +
      `거시경제 서사보다 숫자와 지표에 집중하세요.`;
  } else if (isMacroCentric) {
    focusInstruction =
      `분석 방향: 거시경제 이코노미스트 관점에서 ${isUS ? '미 연준(Fed) 금리 전망, 달러 인덱스' : '한국은행 기준금리, 원/달러 환율'}, ` +
      `유가, 채권 수익률 곡선, 지정학적 리스크 등 글로벌 경제 흐름을 깊이 있는 서사형으로 분석하세요. ` +
      `지수 숫자보다 경제 흐름의 이야기에 집중하세요.`;
  } else {
    focusInstruction = `분석 방향: 시장 전반의 핵심 흐름을 균형 있게 요약하세요.`;
  }

  // ※ 날짜를 넣지 않음 — 미래 날짜를 감지한 Gemini가 거부 JSON을 생성하는 현상 방지
  const prompt = `당신은 성재님의 개인 경제·투자 학습 비서입니다.
바쁜 직장인인 성재님이 2분 안에 ${isUS ? '미국' : '한국'} 시장 핵심을 파악하고 경제 공부를 할 수 있는 학습 리포트를 만들어 주세요.

[맥락] 분석 주제: ${topic} / 교육용 콘텐츠 (실제 투자 조언 아님)
[${focusInstruction}]
${realDataNote}

다음 JSON 형식으로만 응답하세요 (순수 JSON, 마크다운 코드블록 없이):
{
  "title": "${isUS ? '미국' : '한국'} 시황 분석 제목 (20자 이내, 핵심 흐름 키워드)",
  "summary": "한 줄 시장 흐름 요약 (직장인이 1문장으로 파악 가능하게)",
  ${indicatorSpec},
  "summary3": "• 최근 시장 핵심 흐름 1줄\\n• 주목할 섹터 또는 이슈 1줄\\n• 투자자 포지셔닝 인사이트 1줄",
  "checkpoints": [
    "체크포인트 1: 확인해야 할 지표나 이벤트 (구체적)",
    "체크포인트 2",
    "체크포인트 3"
  ],
  "report": "## 시장 흐름\\n상세 분석 (150자)\\n\\n## 투자 인사이트\\n실전 포인트 (150자)",
  "aiEconomicKnowledge": [
    {"term": "핵심 경제 용어 1", "importance": "이 용어의 중요성 (2문장, 구체적 수치 포함)", "connection": "실생활 연결 고리"},
    {"term": "핵심 경제 용어 2", "importance": "이 용어의 중요성 (2문장)", "connection": "실생활 연결 고리"},
    {"term": "핵심 경제 용어 3", "importance": "이 용어의 중요성 (2문장)", "connection": "실생활 연결 고리"}
  ]
}

규칙:
${snapshot ? '- indicators는 위 [실제 시장 데이터]를 절대 변경하지 말고 그대로 옮기세요' : '- indicators 값은 학습 데이터 기준 대표적 수치 사용 (교육 목적 추정치, 실시간 아님)'}
- dir은 반드시 "up" 또는 "down"만 사용
- aiEconomicKnowledge는 반드시 3개
- summary3 각 줄은 반드시 "• "로 시작
- checkpoints는 반드시 3개
- 거부 메시지, 설명 텍스트, 마크다운 블록 없이 순수 JSON만 응답`;

  const raw    = await callAI(prompt, 4096);
  // ── 거부/오류성 응답 감지 → mock으로 강제 전환 ──
  const rawParsed = safeParseJSON(raw);
  const isRefusalResponse = rawParsed && (
    !rawParsed.indicators ||
    (rawParsed.title || '').match(/API|설정|미설정|오류|불가|없음|접근|제공/i) ||
    (rawParsed.summary || '').match(/API|GEMINI_API_KEY|설정하면|실시간.*불가/i)
  );
  const parsed = (!rawParsed || isRefusalResponse)
    ? generateMockMarketReport(sub, topic, isUS)
    : rawParsed;

  /* 실시간 데이터가 있으면 LLM이 숫자를 바꿔 적었더라도 실제 조회값으로 강제 덮어씀
     — 정확도가 LLM 순응 여부에 좌우되지 않게 함 */
  const finalIndicators = snapshot ? snapshot.indicators : (parsed.indicators || []);

  return {
    type:               'market',
    category:           sub.category || 'economy',
    subCategory:        topic,
    label:              sub.label,
    title:              parsed.title       || `${isUS ? '미국' : '한국'} 시황`,
    summary:            parsed.summary     || '',
    indicators:         finalIndicators,
    summary3:           parsed.summary3    || '',
    checkpoints:        parsed.checkpoints || [],
    report:             parsed.report      || '',
    aiEconomicKnowledge: parsed.aiEconomicKnowledge || [],
    aiGenerated:        !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY),
    /* 실시간 데이터 메타 — 클라이언트가 "장중/마감" 배지 표시에 사용 */
    isLive:             !!snapshot,
    marketClosed:       snapshot ? snapshot.isClosed : null,
    dataAsOf:           snapshot?.asOfTime ? new Date(snapshot.asOfTime * 1000).toISOString() : null
  };
}

// ══════════════════════════════════════════════════
//  ★ 인문학 피드 생성 엔진 (역사 / 명언 / 고사성어) — v27
// ══════════════════════════════════════════════════

/**
 * 역사 지식 한줌 피드 생성
 * user.feed_settings.hist_daily.era: '한국사' | '세계사' | '상관없음'
 */
/* 역사: 주제 영역 회전 풀 */
const HISTORY_ANGLES = [
  '경제·화폐·무역의 역사',
  '의학·전염병·과학 발견의 순간',
  '외교·협상·동맹의 뒷이야기',
  '발명·기술이 바꾼 일상',
  '실패한 개혁·반면교사의 역사',
  '무명의 영웅·재평가된 인물',
  '음식·기호품이 움직인 역사',
  '정보전·첩보·암호의 역사',
  '법·제도·재판의 결정적 장면',
  '예술·문화가 정치를 바꾼 순간'
];

async function generateHistoryFeed(sub, user) {
  const cfg = user?.feed_settings?.['hist_daily'] || {};
  const era = cfg.era || '상관없음';

  const eraInstruction = era === '한국사'
    ? '반드시 한반도·한국사(고조선부터 현대까지) 사건·인물·흐름에서 주제를 선택하세요.'
    : era === '세계사'
    ? '반드시 세계사(한국 제외 전세계) 사건·인물·흐름에서 주제를 선택하세요.'
    : '한국사와 세계사 중 오늘에 가장 흥미롭고 임팩트 있는 주제를 자유롭게 선택하세요.';

  const angle = HISTORY_ANGLES[dayOfYearIndex() % HISTORY_ANGLES.length];

  const prompt = `당신은 성재님의 역사 학습 수석 비서입니다. 바쁜 직장인인 성재님이 아침 2분 만에 흥미로운 역사 사실을 소화할 수 있도록 엄선합니다.

${eraInstruction}
★ 오늘의 관점 (반드시 이 각도에서 주제 선택): ${angle}
★ 교과서 단골(세종대왕 한글 창제, 이순신 명량, 링컨 암살 등 누구나 아는 이야기)은 피하고, 역사 애호가도 "처음 듣는다"고 할 이야기를 발굴하세요.

다음 JSON 형식으로만 응답하세요 (순수 JSON, 마크다운 코드블록 없이):
{
  "title": "역사 사건·인물·흐름 제목 (20자 이내, 임팩트 있게)",
  "era": "한국사 또는 세계사 (두 단어 중 하나)",
  "period": "구체적 시대 (예: 조선 중기, 1차 세계대전, 르네상스)",
  "summary": "핵심 한 줄 요약 (30자 이내)",
  "summary3": "• 핵심 사실 1줄\\n• 핵심 사실 2줄\\n• 핵심 사실 3줄",
  "behindStory": "교과서에 없는 뒷이야기 또는 의외의 반전 사실 (2~3문장, 구체적으로)",
  "lesson": "이 역사에서 오늘날 직장인 성재님이 배울 수 있는 현대적 교훈 (1문장)"
}

규칙:
- summary3 각 줄은 반드시 "• "로 시작
- behindStory는 교과서에 없는 흥미로운 뒷이야기 — 구체적 숫자·이름·일화 포함
- lesson은 현대 직장 생활·비즈니스에 연결되는 실용적 교훈
- 거부 메시지, 설명 텍스트, 마크다운 블록 없이 순수 JSON만 응답${(() => {
    const recent = getRecentDelivered(sub.id, 14, 'titles');
    return recent.length
      ? `\n- ★★ 절대 중복 금지: 최근 14일 내 이미 다룬 주제 [${recent.slice(0, 20).join(' / ')}] 와 같거나 비슷한 주제는 피하고 완전히 새로운 주제를 선택하세요.`
      : '';
  })()}`;

  const raw    = await callAI(prompt, 2000);
  const parsed = safeParseJSON(raw);

  if (!parsed || !parsed.title) {
    console.warn('[인문학/역사] AI 파싱 실패 — Mock 대체');
    return generateMockHistoryFeed(era);
  }

  return {
    type:        'humanities',
    subType:     'history',
    subId:       sub.id,
    label:       sub.label,
    category:    'history',
    era:         parsed.era    || era,
    period:      parsed.period || '',
    title:       parsed.title  || '오늘의 역사',
    summary:     parsed.summary   || '',
    summary3:    parsed.summary3  || '',
    behindStory: parsed.behindStory || '',
    lesson:      parsed.lesson     || '',
    aiGenerated: !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY)
  };
}

/* ── 날짜 기반 결정적 회전 인덱스 (이력이 없어도 날마다 다른 영역 보장) ── */
function dayOfYearIndex() {
  const now   = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

/* 명언: 명사 분야 회전 풀 */
const QUOTE_DOMAINS = [
  '고대 그리스·로마 철학자 (소크라테스·마르쿠스 아우렐리우스·에픽테토스 등)',
  '동양 사상가 (공자·노자·장자·맹자·순자 등)',
  '20세기 과학자 (아인슈타인·파인만·퀴리·보어·튜링 등)',
  '예술가·음악가 (화가, 작곡가, 건축가)',
  '문학가·소설가 (한국·일본·유럽·남미 작가 골고루)',
  '기업가·혁신가 (잡스·머스크·게이츠·베조스 등 포함)',
  '역사 속 정치가·장군 (처칠·링컨·나폴레옹·간디·만델라 등)',
  '심리학자·사회학자 (프로이트·아들러·융·프랭클·매슬로 등)',
  '탐험가·모험가·스포츠인',
  '여성 선구자 (과학·예술·인권 분야)',
  'SNS·자기계발 명언 단골 (니체·에디슨·처칠 등 가장 유명한 명언 중 핵심 한 편)'
];

/**
 * 오늘의 명언 피드 생성
 */
async function generateQuoteFeed(sub) {
  const domain = QUOTE_DOMAINS[dayOfYearIndex() % QUOTE_DOMAINS.length];

  const prompt = `당신은 성재님의 인문학 학습 수석 비서입니다. 오늘 성재님의 하루를 풍요롭게 만들 명언을 엄선합니다.

★ 오늘의 명사 분야 (반드시 이 분야에서 선택): ${domain}

다음 JSON 형식으로만 응답하세요 (순수 JSON, 마크다운 코드블록 없이):
{
  "quote": "원문 명언 (영어·독일어·프랑스어·라틴어 등 원어 그대로)",
  "quoteKo": "자연스러운 한국어 번역",
  "author": "명사 이름 (한국어 표기)",
  "authorInfo": "소개 1문장 (생몰 연도 + 직업/분야 포함)",
  "context": "이 명언이 나온 맥락·상황 (1~2문장)",
  "behindStory": "일반인이 잘 모르는 이 명언의 탄생 배경 또는 명사의 삶에서 나온 흥미로운 에피소드 (2~3문장)",
  "application": "오늘 성재님이 직장 생활이나 자기계발에 바로 적용할 수 있는 방법 (1문장)"
}

규칙:
- 오늘의 분야에 딱 맞는 명언을 선별 — 진부해도 좋으니 분야를 지켜주세요
- behindStory는 교과서에 없는 흥미로운 배경 이야기 (구체적 에피소드 포함)
- application은 직장/자기계발에 연결되는 실용적 방법
- 거부 메시지, 마크다운 없이 순수 JSON만 응답${(() => {
    const recent = getRecentDelivered(sub.id, 14, 'titles');
    return recent.length
      ? `\n- ★★ 최근 배달분 중복 금지: [${recent.slice(0, 20).join(' / ')}] 과 같은 명언·같은 명사의 유사 명언은 피하세요.`
      : '';
  })()}`;

  const raw    = await callAI(prompt, 1500);
  const parsed = safeParseJSON(raw);

  if (!parsed || !parsed.quote) {
    console.warn('[인문학/명언] AI 파싱 실패 — Mock 대체');
    return generateMockQuoteFeed(sub);
  }

  const titlePreview = (parsed.quoteKo || parsed.quote).slice(0, 28);
  return {
    type:        'humanities',
    subType:     'quote',
    subId:       sub.id,
    label:       sub.label,
    category:    'inbox',
    title:       `"${titlePreview}…" — ${parsed.author || ''}`,
    quote:       parsed.quote       || '',
    quoteKo:     parsed.quoteKo     || '',
    author:      parsed.author      || '',
    authorInfo:  parsed.authorInfo  || '',
    context:     parsed.context     || '',
    behindStory: parsed.behindStory || '',
    application: parsed.application || '',
    aiGenerated: !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY)
  };
}

/* 고사성어: 주제 영역 회전 풀 */
const IDIOM_THEMES = [
  '처세·인간관계의 지혜',
  '리더십·통솔의 도',
  '인내·끈기·역경 극복',
  '전략·승부·판단력',
  '배움·성장·자기수양',
  '말과 신뢰·약속',
  '겸손·자만 경계',
  '우정·의리·사람 보는 눈',
  '변화·혁신·시대 읽기',
  '부귀·욕심·만족의 철학',
  '교과서 단골 고사성어 (새옹지마·온고지신·대기만성·청출어람 등 가장 유명한 것 중 하나)'
];

/**
 * 오늘의 고사성어 피드 생성
 */
async function generateIdiomFeed(sub) {
  const theme = IDIOM_THEMES[dayOfYearIndex() % IDIOM_THEMES.length];

  const prompt = `당신은 성재님의 인문학 학습 수석 비서입니다. 오늘 성재님이 마음에 새길 고사성어 한 편을 엄선합니다.

★ 오늘의 주제 영역 (반드시 이 주제에 맞는 고사성어 선택): ${theme}

다음 JSON 형식으로만 응답하세요 (순수 JSON, 마크다운 코드블록 없이):
{
  "idiom": "고사성어 한글 독음 (예: 새옹지마)",
  "hanja": "한자 표기 (예: 塞翁之馬)",
  "meaning": "뜻 풀이 한 문장 (쉽고 명확하게)",
  "origin": "출처: 어느 고전(사기, 논어, 맹자 등)에서 비롯됐는지",
  "story": "유래 설화 또는 원전 맥락 요약 (2~3문장, 구체적 인물·상황 포함)",
  "behindStory": "교과서에 없는 이 고사성어의 탄생 배경 또는 원전의 흥미로운 맥락 (2~3문장)",
  "application": "오늘 성재님의 직장·인간관계에서 쓸 수 있는 상황 (1문장, '예: ～할 때 …' 형식)"
}

규칙:
- 오늘의 주제에 딱 맞는 고사성어 선별 (단, 한자 독음이 명확한 것)
- story는 구체적인 인물·국가·시대 묘사 포함
- behindStory는 원전에서 잘 드러나지 않는 흥미로운 뒷이야기
- 거부 메시지, 마크다운 없이 순수 JSON만 응답${(() => {
    const recent = getRecentDelivered(sub.id, 14, 'titles');
    return recent.length
      ? `\n- ★★ 최근 배달분 중복 금지: [${recent.slice(0, 20).join(' / ')}] 와 같은 것은 절대 선택하지 마세요.`
      : '';
  })()}`;

  const raw    = await callAI(prompt, 1500);
  const parsed = safeParseJSON(raw);

  if (!parsed || !parsed.idiom) {
    console.warn('[인문학/고사성어] AI 파싱 실패 — Mock 대체');
    return generateMockIdiomFeed(sub);
  }

  return {
    type:        'humanities',
    subType:     'idiom',
    subId:       sub.id,
    label:       sub.label,
    category:    'history',
    title:       `${parsed.idiom || ''} (${parsed.hanja || ''})`,
    idiom:       parsed.idiom       || '',
    hanja:       parsed.hanja       || '',
    meaning:     parsed.meaning     || '',
    origin:      parsed.origin      || '',
    story:       parsed.story       || '',
    behindStory: parsed.behindStory || '',
    application: parsed.application || '',
    aiGenerated: !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY)
  };
}

/* ══════════════════════════════════════════════════════════
   직장인 전용 콘텐츠 (work_db) — 고전 LIBER / 인사이트 / 고사성어
   public/data/work_db/*.json → 메모리 캐시 → 배달 회전 서빙 (AI 호출 0원)
   ⚠️ 직장인(PROFESSIONAL) 전용(수험생 exam_db는 12-06에 걷어냄).
══════════════════════════════════════════════════════════ */
let _wdb = null;
function loadWorkDB() {
  if (_wdb) return _wdb;
  const dir = path.join(__dirname, 'data', 'work_db');
  const db  = { classic_quotes: [], idiom_cards: [], daily_insights: [] };
  try {
    if (fs.existsSync(dir)) {
      for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
        try {
          const batch = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
          for (const key of Object.keys(db)) if (Array.isArray(batch[key])) db[key].push(...batch[key]);
        } catch (e) { console.warn(`[WorkDB] ${file} 파싱 실패:`, e.message); }
      }
    }
    console.log(`[WorkDB] 로드 CLQ:${db.classic_quotes.length} IDC:${db.idiom_cards.length} INS:${db.daily_insights.length}`);
  } catch (e) { console.warn('[WorkDB] 로드 실패:', e.message); }
  _wdb = db;
  return db;
}

/* 고전 구절(LIBER) 피드 — 미배달 우선 회전 */
function generateLiberFeed(sub) {
  const pool = loadWorkDB().classic_quotes;
  if (!pool.length) return null;
  const recentIds = getRecentDeliveredIDs(_dedupKeys(sub), 90);
  /* 같은 책이 연달아 나오지 않게 — 논어 13·명상록 11·채근담 10구절이라 구절 단위 중복만 막으면
     09-24·09-28처럼 손자병법이 두 번 연속 나왔다. 최근 90일에 나온 책은 다른 책이 남아 있는 한 건너뛴다. */
  const bookKey = q => String(q.book || '').split('(')[0].trim();
  const recentBooks = new Set(pool.filter(q => recentIds.includes(q.id)).map(bookKey));
  /* 10-05: 구절 중복 창 90일 → 1년(152구절을 3일에 한 번 꺼내므로 1년이면 다 돈다). 같은 책 피하기는 90일 그대로 */
  const longIds     = getRecentDeliveredIDs(_dedupKeys(sub), DEEP_SEEN_DAYS);
  const freshBooks  = pool.filter(q => !recentBooks.has(bookKey(q)) && !longIds.includes(q.id));
  const unseenAny   = pool.filter(q => !longIds.includes(q.id));
  /* 깊이 읽기가 있는 구절 먼저 — 책 다양성 안에서 고르고, 없으면 다른 책이라도 깊이 읽기 있는 구절 */
  const deepFresh = freshBooks.filter(q => _deepOf(q.id));
  const deepAny   = unseenAny.filter(q => _deepOf(q.id));
  const [q] = pickUnseenItems(
    deepFresh.length ? deepFresh : deepAny.length ? deepAny : freshBooks.length ? freshBooks : unseenAny.length ? unseenAny : pool,
    longIds, 1);
  if (!q) return null;
  console.log(`[WorkDB] LIBER 서빙 (${q.id} · ${q.book})`);
  return {
    type: 'humanities', subType: 'liber', subId: sub.id, label: sub.label, category: 'inbox',
    item_id: q.id, title: `${q.book} — ${q.author}`,
    book: q.book, author: q.author, era: q.era || '', quote: q.quote || '',
    source: q.source || '', theme: q.theme || '', context: q.context || '',
    /* 배경·일화 — context(직장 적용)와 다른 칸이다. 이게 있어야 '읽을거리'가 된다 */
    backstory: q.backstory || '',
    deep: _deepOf(q.id),
    tags: q.tags || [], aiGenerated: false,
  };
}

/* 오늘의 인사이트 피드 — 요일 카테고리 우선, 없으면 전체에서 미배달 회전 */
function generateInsightFeed(sub) {
  /* 12-06: 같은 개념이 두 번 들어간 12쌍은 한쪽을 retired로 — 배달에서만 빼고 지도·기록 조회용으로는 남긴다 */
  const all = loadWorkDB().daily_insights.filter(i => !i.retired);
  if (!all.length) return null;
  /* 시드의 dayOfWeek는 월=1…일=7인데 getDay()는 일=0이라 일요일 항목(14개)이 일요일에 한 번도 안 골라졌다 */
  const dow  = new Date().getDay() || 7;
  /* 10-05: 중복 창 60일 → 1년. 60일 창 + 요일 묶음(요일당 약 16개)이라 두 달이면 같은 글이 다시 나왔다.
     순서: 깊이 읽기(요일) → 깊이 읽기(전체) → 안 본 요일 항목 → 안 본 전체 → 전체 */
  const seen    = getRecentDeliveredIDs(_dedupKeys(sub), DEEP_SEEN_DAYS);
  const unseen  = all.filter(i => !seen.includes(i.id));
  const dowNew  = unseen.filter(i => i.dayOfWeek === dow);
  const deepDow = dowNew.filter(i => _deepOf(i.id));
  const deepAll = unseen.filter(i => _deepOf(i.id));
  const pool = deepDow.length ? deepDow : deepAll.length ? deepAll : dowNew.length ? dowNew : unseen.length ? unseen : all;
  const [it] = pickUnseenItems(pool, seen, 1);
  if (!it) return null;
  console.log(`[WorkDB] 인사이트 서빙 (${it.id} · ${it.topic})`);
  return {
    type: 'humanities', subType: 'insight', subId: sub.id, label: sub.label, category: 'inbox',
    item_id: it.id, title: `${it.label} — ${it.topic}`,
    topic: it.topic, headline: it.headline || '', body: it.body || '', realLife: it.realLife || '',
    question: it.question || '', deep: _deepOf(it.id), tags: it.tags || [], icon: it.icon || '💡', color: it.color || '#7c3aed',
    subCategory: it.subCategory || '', aiGenerated: false,
  };
}

/* 고사성어 피드 (work_db DB-first) — 기존 프론트 idiom 카드 필드로 매핑 */
function generateIdiomFeedDB(sub) {
  const pool = loadWorkDB().idiom_cards;
  if (!pool.length) return null;
  /* 10-05: 중복 창 90일 → 1년(102개를 3일에 한 번) */
  const recent = getRecentDeliveredIDs(_dedupKeys(sub), DEEP_SEEN_DAYS);
  const [c] = pickUnseenItems(_preferDeep(pool, recent), recent, 1);
  if (!c) return null;
  console.log(`[WorkDB] 고사성어 서빙 (${c.id} · ${c.idiom})`);
  return {
    type: 'humanities', subType: 'idiom', subId: sub.id, label: sub.label, category: 'history',
    item_id: c.id, title: `${c.idiom || ''} (${c.hanja || ''})`,
    idiom: c.idiom || '', hanja: c.hanja || '', meaning: c.meaning || '',
    origin: c.origin || '', story: c.example || '', behindStory: '',
    application: c.modernUse || '', deep: _deepOf(c.id), tags: c.tags || [], aiGenerated: false,
  };
}

/**
 * 인문학 피드 타입 디스패처 (역사 / 명언 / 고사성어 / 고전 / 인사이트)
 * DB-First: knowledge_db·work_db에 항목이 있으면 AI 호출 없이 즉시 반환 (비용 0원)
 * DB 항목 부족 시 기존 AI 생성 함수로 폴백
 */
/* history_facts 시드에는 era 필드가 없어서 '한국사/세계사' 필터가 아무것도 거르지 못했다.
   region·title에서 한국사 여부를 추론한다 — 시드에 era가 생기면 그 값을 우선한다. */
const _KR_HISTORY_RE = /한국|한반도|조선|고려|신라|백제|고구려|발해|가야|대한민국|대한제국|고조선/;
function _historyEra(item) {
  if (item.era === '한국사' || item.era === '세계사') return item.era;
  return _KR_HISTORY_RE.test(`${item.region || ''} ${item.title || ''}`) ? '한국사' : '세계사';
}

/* 지식 한줌이 오늘 어느 갈래를 낼지 결정한다 — 날짜 기반 결정적 회전이라 하루에 한 갈래로 고정된다.
   반환값은 기존 생성기가 그대로 받을 수 있는 shim sub. */
const KNOWLEDGE_POOLS = [
  { id: 'hist_daily',    subType: 'history', label: '역사 지식 한줌' },
  { id: 'idiom_daily',   subType: 'idiom',   label: '오늘의 고사성어' },
  { id: 'insight_daily', subType: 'insight', label: '오늘의 인사이트' },
  { id: 'liber_classic', subType: 'liber',   label: '오늘의 고전' },
];

/* 09-28 개편 — 지식 한줌은 하루 두 장이다(사용자 결정: "역사 매일 + 지혜 1개").
   ① daily_knowledge = 역사 이야기, 매일. 어제 역사를 읽다가 오늘 갑자기 고사성어로 바뀌면 흐름이 끊긴다는 피드백.
   ② daily_wisdom    = 오늘의 지혜 — 고사성어·고전·인사이트가 하루씩 돌아가며 곁들여진다.
   daily_wisdom은 설정 토글이 따로 없고, 지식 한줌이 켜져 있으면 함께 배달된다(getEnabledSubscriptions). */
const WISDOM_POOLS = KNOWLEDGE_POOLS.filter(p => p.subType !== 'history');
function _pickKnowledgePool(sub) {
  const pool = sub.id === 'daily_wisdom'
    ? WISDOM_POOLS[dayOfYearIndex() % WISDOM_POOLS.length]
    : KNOWLEDGE_POOLS[0];
  console.log(`[지식 한줌] ${sub.id} — ${pool.label} (${pool.subType})`);
  return {
    ...sub,
    id:        pool.id,
    subType:   pool.subType,
    label:     pool.label,
    /* 합치기 전 옛 키와, 개편 전 daily_knowledge에 섞여 나간 배달분까지 훑어야 다시 나오지 않는다 */
    dedupKeys: [...new Set([sub.id, 'daily_knowledge', pool.id])],
  };
}

/* 지혜·고전 슬롯(고전 LIBER / 고사성어 / 인사이트 / 골고루 자동) 1편 선택 (오늘 이미 나간 excludeIds 제외) */
function _pickWisdomSlotFeed(sub, user, routeId = 'w:mixed', excludeIds = new Set()) {
  const wdb = loadWorkDB();
  const dedupKeys = ['daily_wisdom', 'daily_knowledge', 'daily_knowledge_2', 'daily_knowledge_3', 'daily_knowledge_4', 'daily_knowledge_5', 'liber_classic', 'idiom_daily', 'insight_daily'];
  const longIds = new Set([...getRecentDeliveredIDs(dedupKeys, DEEP_SEEN_DAYS, user), ...excludeIds]);
  const slotIdx = Number(sub.slotIndex) || 0;

  const tryLiber = () => {
    const pool = (wdb.classic_quotes || []).filter(q => !excludeIds.has(q.id));
    if (!pool.length) return null;
    const recent90 = getRecentDeliveredIDs(dedupKeys, 90, user);
    const bookKey = q => String(q.book || '').split('(')[0].trim();
    const recentBooks = new Set(pool.filter(q => recent90.includes(q.id)).map(bookKey));
    const unseen = pool.filter(q => !longIds.has(q.id));
    const freshBooks = unseen.filter(q => !recentBooks.has(bookKey(q)));
    const deepFresh = freshBooks.filter(q => _deepOf(q.id));
    const deepAny = unseen.filter(q => _deepOf(q.id));
    const cands = deepFresh.length ? deepFresh : deepAny.length ? deepAny : freshBooks.length ? freshBooks : unseen.length ? unseen : pool;
    const [q] = pickUnseenItems(cands, [...longIds], 1);
    if (!q) return null;
    return {
      type: 'humanities', subType: 'liber', subId: sub.id, label: '동서양 고전', category: 'inbox',
      field: '지혜·고전', fieldId: 'wisdom', wisdomRoute: routeId || 'w:mixed',
      item_id: q.id, title: `${q.book} — ${q.author}`,
      book: q.book, author: q.author, era: q.era || '', quote: q.quote || '',
      source: q.source || '', theme: q.theme || '', context: q.context || '',
      backstory: q.backstory || '', deep: _deepOf(q.id), tags: q.tags || [], aiGenerated: false,
    };
  };

  const tryIdiom = () => {
    const pool = (wdb.idiom_cards || []).filter(c => !excludeIds.has(c.id));
    if (!pool.length) return null;
    const [c] = pickUnseenItems(_preferDeep(pool, [...longIds]), [...longIds], 1);
    if (!c) return null;
    return {
      type: 'humanities', subType: 'idiom', subId: sub.id, label: '고사성어', category: 'history',
      field: '지혜·고전', fieldId: 'wisdom', wisdomRoute: routeId || 'w:mixed',
      item_id: c.id, title: `${c.idiom || ''} (${c.hanja || ''})`,
      idiom: c.idiom || '', hanja: c.hanja || '', meaning: c.meaning || '',
      origin: c.origin || '', story: c.example || '', behindStory: '',
      application: c.modernUse || '', deep: _deepOf(c.id), tags: c.tags || [], aiGenerated: false,
    };
  };

  const tryInsight = () => {
    const pool = (wdb.daily_insights || []).filter(i => !i.retired && !excludeIds.has(i.id));
    if (!pool.length) return null;
    const dow = new Date().getDay() || 7;
    const unseen = pool.filter(i => !longIds.has(i.id));
    const dowNew = unseen.filter(i => i.dayOfWeek === dow);
    const deepDow = dowNew.filter(i => _deepOf(i.id));
    const deepAll = unseen.filter(i => _deepOf(i.id));
    const cands = deepDow.length ? deepDow : deepAll.length ? deepAll : dowNew.length ? dowNew : unseen.length ? unseen : pool;
    const [it] = pickUnseenItems(cands, [...longIds], 1);
    if (!it) return null;
    return {
      type: 'humanities', subType: 'insight', subId: sub.id, label: '오늘의 인사이트', category: 'inbox',
      field: '지혜·고전', fieldId: 'wisdom', wisdomRoute: routeId || 'w:mixed',
      item_id: it.id, title: `${it.label} — ${it.topic}`,
      topic: it.topic, headline: it.headline || '', body: it.body || '', realLife: it.realLife || '',
      question: it.question || '', deep: _deepOf(it.id), tags: it.tags || [], subCategory: it.subCategory || '', aiGenerated: false,
    };
  };

  const orderMap = {
    'w:liber':   [tryLiber, tryIdiom, tryInsight],
    'w:idiom':   [tryIdiom, tryLiber, tryInsight],
    'w:insight': [tryInsight, tryLiber, tryIdiom],
  };
  const rot = [tryLiber, tryIdiom, tryInsight];
  const shift = (dayOfYearIndex() + slotIdx) % 3;
  const pipeline = orderMap[routeId] || [rot[shift], rot[(shift + 1) % 3], rot[(shift + 2) % 3]];
  for (const fn of pipeline) {
    const picked = fn();
    if (picked) {
      console.log(`[WorkDB] 지혜·고전 슬롯(${sub.id} · ${routeId || 'w:mixed'}) 서빙 (${picked.item_id})`);
      return picked;
    }
  }
  return null;
}

/* 분야 ID 및 슬롯별 지정 과정(slotCourseId)에 해당하는 오늘의 지식 1편을 고른다 */
function _pickFieldKnowledgeFeed(sub, user, fieldId, excludeIds = new Set(), slotCourseId = '', slotReread = null, usedSeriesIds = new Set()) {
  if (fieldId === 'wisdom') {
    return _pickWisdomSlotFeed(sub, user, slotCourseId || 'w:mixed', excludeIds);
  }
  const kdb = loadKnowledgeDB();
  const { catalog, lessons } = loadCourseDB();
  const { series } = loadDeepLayers();
  const fMeta = (catalog.fields || []).find(f => f.id === fieldId);
  if (!fMeta) return null;

  const fieldCourseIds = new Set((fMeta.groups || []).flatMap(g => g.courses || []));
  const allItems = fieldId === 'history' ? [...kdb.history_facts, ...lessons] : [...lessons];
  const byId = new Map(allItems.map(i => [i.id, i]));
  const fieldSeries = series.filter(s => fieldCourseIds.has(s.id));
  const fieldItemIds = new Set(fieldSeries.flatMap(s => s.items || []));
  const fieldPool = allItems.filter(i => {
    if (excludeIds.has(i.id)) return false;
    if (fieldItemIds.has(i.id)) return true;
    if (fieldId === 'history' && (!i.field || i.field === '역사')) return true;
    return i.field === fMeta.label;
  });
  if (!fieldPool.length) return null;

  const dedupKeys = ['daily_knowledge', 'hist_daily', 'daily_knowledge_2', 'daily_knowledge_3', 'daily_knowledge_4', 'daily_knowledge_5'];
  const deliveredLong = getRecentDeliveredIDs(dedupKeys, DEEP_SEEN_DAYS, user);
  const longIds = [...deliveredLong, ...excludeIds];
  const recentIds = [...getRecentDeliveredIDs(dedupKeys, 180, user), ...excludeIds];

  // 슬롯 전용 과정이 지정되었으면 최우선(역사 시대 테마 h:... 포함)
  let seriesPick = null;
  if (fieldId === 'history' && slotCourseId && slotCourseId.startsWith('h:')) {
    const thPick = _pickThemeItem(slotCourseId, byId, longIds);
    if (thPick?.item && !excludeIds.has(thPick.item.id)) seriesPick = thPick;
  }

  if (!seriesPick) {
    const preferCourse = (slotCourseId && fieldCourseIds.has(slotCourseId)) ? slotCourseId : '';
    let seenForPrefer = new Set(longIds);
    if (preferCourse && slotReread && slotReread.id === preferCourse && slotReread.since) {
      // 다시 읽기 모드: since 이후에 받은 편만 읽은 것으로 취급
      const sinceIds = getDeliveredIDsSince(dedupKeys, slotReread.since, user);
      seenForPrefer = new Set([...sinceIds, ...excludeIds]);
    }
    const openIn = (s, seenSet) => (s.items || []).filter(id => byId.has(id) && !seenSet.has(id));
    let targetSeries = null;
    if (preferCourse) {
      targetSeries = fieldSeries.find(s => s.id === preferCourse && openIn(s, seenForPrefer).length) || null;
      // 고른 과정을 다 읽었으면 같은 갈래의 다음 단계로 자연스럽게 이어 줌
      if (!targetSeries) {
        const nexts = _courseNextStages(preferCourse);
        targetSeries = nexts.find(ns => fieldCourseIds.has(ns.id) && !usedSeriesIds.has(ns.id) && openIn(ns, new Set(longIds)).length) || null;
      }
    }
    if (!targetSeries) {
      targetSeries = fieldSeries.find(s => !usedSeriesIds.has(s.id) && openIn(s, new Set(longIds)).length)
        || fieldSeries.find(s => openIn(s, new Set(longIds)).length)
        || null;
    }
    if (targetSeries) {
      const useSeen = (preferCourse && targetSeries.id === preferCourse) ? seenForPrefer : new Set(longIds);
      const open = openIn(targetSeries, useSeen);
      const nextId = open[0];
      if (nextId) {
        const no = targetSeries.items.indexOf(nextId) + 1;
        seriesPick = {
          item: byId.get(nextId),
          series: { id: targetSeries.id, title: targetSeries.title, no, total: targetSeries.items.length }
        };
      }
    }
  }

  const item = seriesPick?.item
    || pickUnseenItems(fieldPool.filter(i => !longIds.includes(i.id)), recentIds, 1)[0]
    || pickUnseenItems(fieldPool, recentIds, 1)[0]
    || fieldPool[0];
  if (!item) return null;
  if (seriesPick?.series?.id) usedSeriesIds.add(seriesPick.series.id);

  console.log(`[KnowledgeDB] 슬롯지식(${sub.id} · ${fieldId}${slotCourseId ? ` · ${slotCourseId}` : ''}) 서빙 (${item.id}${seriesPick ? ` · 연재 ${seriesPick.series.id} ${seriesPick.series.no}/${seriesPick.series.total}` : ''})`);
  return {
    type:        'humanities',
    subType:     'history',
    subId:       sub.id,
    label:       fMeta.label,
    category:    COURSE_FIELD_CATEGORY[fMeta.label] || COURSE_FIELD_CATEGORY[item.field] || 'history',
    item_id:     item.id,
    field:       fMeta.label || item.field || '역사',
    fieldId,
    slotCourseId: slotCourseId || '',
    concept:     item.concept || '',
    era:         (item.field && item.field !== '역사') ? item.field : (fieldId === 'history' ? _historyEra(item) : fMeta.label),
    period:      item.period       || '',
    region:      item.region       || '',
    title:       item.title        || `오늘의 ${fMeta.label}`,
    summary:     item.summary      || '',
    summary3:    item.summary3     || '',
    behindStory: item.behind_story || '',
    lesson:      item.lesson       || _deepOf(item.id)?.lesson || '',
    deep:        _deepOf(item.id),
    series:      seriesPick?.series || null,
    aiGenerated: false
  };
}

async function generateHumanitiesFeed(sub, user, excludeIds = new Set(), usedSeriesIds = new Set()) {
  const subType = sub.subType || '';
  const kdb     = loadKnowledgeDB();

  /* ── 통합 5슬롯 지식·지혜 배달 (daily_knowledge, daily_knowledge_2..5) ── */
  if (sub.slotField || sub.id === 'daily_knowledge' || (sub.id && sub.id.startsWith('daily_knowledge_'))) {
    const kSlots = _knowledgeSlots(user);
    const slotIdx = Number.isInteger(sub.slotIndex)
      ? sub.slotIndex
      : (sub.id === 'daily_knowledge' ? 0 : Math.max(0, (Number(String(sub.id).split('_').pop()) || 2) - 1));
    const slot = kSlots[slotIdx] || { field: sub.slotField || 'history', courseId: sub.slotCourseId || '' };
    const picked = _pickFieldKnowledgeFeed(
      sub,
      user,
      sub.slotField || slot.field || 'history',
      excludeIds,
      sub.slotCourseId !== undefined ? sub.slotCourseId : (slot.courseId || ''),
      sub.slotReread || slot.reread || null,
      usedSeriesIds
    );
    if (picked) return picked;
    for (const alt of VALID_KNOWLEDGE_FIELDS) {
      const fb = _pickFieldKnowledgeFeed(sub, user, alt, excludeIds, '', null, usedSeriesIds);
      if (fb) return fb;
    }
    return null;
  }

  /* ── 지식 한줌(통합) ── 역사·고사성어·고전·인사이트를 하루 하나씩 돌려 배달한다.
     피드 수를 6개에서 3개로 줄이면서 네 갈래를 한 슬롯에 합친 것 —
     기존 생성기를 그대로 재사용하고 subId만 daily_knowledge로 통일한다. */
  if (subType === 'mixed' || subType === 'wisdom' || sub.id === 'daily_knowledge' || sub.id === 'daily_wisdom') {
    const shim = _pickKnowledgePool(sub);
    const feed = await generateHumanitiesFeed(shim, user, excludeIds);
    return feed ? { ...feed, subId: sub.id } : feed;
  }

  /* ── 고전 LIBER (work_db) ── */
  if (subType === 'liber' || sub.id === 'liber_classic') {
    const feed = generateLiberFeed(sub);
    if (feed) return feed;
  }
  /* ── 오늘의 인사이트 (work_db) ── */
  if (subType === 'insight' || sub.id === 'insight_daily') {
    const feed = generateInsightFeed(sub);
    if (feed) return feed;
  }
  /* ── 고사성어 work_db DB-first (없으면 아래 기존 AI 경로로 폴백) ── */
  if (subType === 'idiom' || sub.id === 'idiom_daily') {
    const feed = generateIdiomFeedDB(sub);
    if (feed) return feed;
  }

  /* ── 역사 피드 ── */
  if (subType === 'history' || sub.id === 'hist_daily') {
    /* 통합 후에는 daily_knowledge에 저장되지만 합치기 전 hist_daily 설정도 계속 존중한다 */
    const cfg       = user?.feed_settings?.['daily_knowledge'] || user?.feed_settings?.['hist_daily'] || {};
    const eraFilter = cfg.era || '상관없음';
    let pool = kdb.history_facts;
    if (eraFilter !== '상관없음') {
      const filtered = pool.filter(i => _historyEra(i) === eraFilter);
      if (filtered.length > 0) pool = filtered;
    }
    if (pool.length > 0) {
      /* 09-28~ 역사는 매일 나간다(전에는 4일에 한 번). 60일 창이면 두 달 만에 같은 이야기가 돌아오므로 180일로.
         era 항목이 196개라 180일 창에서도 늘 새 이야기가 남아 옛 항목으로 떨어지지 않는다 — 계속 채워야 한다. */
      const recentIds = getRecentDeliveredIDs(_dedupKeys(sub), 180);
      /* era를 명시한 항목(09-13 이후 새로 쓴 "사람 이야기" — 한국사·세계사)은 배경→사건→결과 + 장면 구조로
         다시 쓴 것이라 옛 항목(비즈니스 사례·교과서 중복)보다 읽을거리가 확실히 낫다.
         10번 중 7번은 여기서 먼저 고르고, 아직 안 본 게 없으면 전체 풀로 넘어간다. */
      /* 09-28 점검: 70% 확률로는 부족했다 — 실제 배달 4번 중 3번이 옛 항목(베트남 전쟁·서로마·ITT)이었다.
         옛 147개는 비즈니스 사례가 67개이고 같은 사건이 2~3번씩 겹친다(프랑스 혁명·산업혁명·러시아 혁명 각 3개).
         이제 era 항목을 항상 먼저 쓰고, 다 본 뒤에만 옛 항목으로 넘어간다. */
      /* 10-05~ 연재가 최우선: 어제 이야기의 다음 편 → 안 끝난 연재 → (연재 밖) 깊이 읽기 있는 항목 → era 항목 → 전체 */
      const longIds    = getRecentDeliveredIDs(_dedupKeys(sub), DEEP_SEEN_DAYS);
      /* 연재(과정) 후보에는 역사 밖 분야의 본문도 넣는다. 과정을 직접 골랐으면 시대 선호는 연재 고르기에 적용하지 않는다
         (한국사만 받겠다고 해 둔 채 로마 과정을 고르면 한 편도 안 나오므로). */
      const chosenCourse = _chosenCourse(user);
      const lessons      = loadCourseDB().lessons;
      const seriesPool   = chosenCourse ? [...kdb.history_facts, ...lessons]
                         : eraFilter === '상관없음' ? [...pool, ...lessons] : pool;
      const reread       = chosenCourse ? _rereadOf(user, _dedupKeys(sub)) : null;   /* 12-06 다 읽은 과정 다시 읽기 */
      const seriesPick = _pickSeriesItem(seriesPool, longIds, _dedupKeys(sub), chosenCourse,
                                         reread && reread.id === chosenCourse && reread.left > 0 ? reread : null);
      /* 10-25 200일 시뮬레이션: 연재가 끝난 뒤 180일 창만 보면, 10월에 나간 연재 편이 반년 만에 다시 나왔다
         (한 번도 안 나간 era 항목이 100개 넘게 남아 있는데도). 1년 안에 안 본 것 먼저, 없을 때만 180일 창. */
      const curatedNew = pool.filter(i => i.era && !longIds.includes(i.id));
      const curated = curatedNew.length ? curatedNew : pool.filter(i => i.era && !recentIds.includes(i.id));
      const [item]  = seriesPick ? [seriesPick.item]
        : curated.length
        ? pickUnseenItems(_preferDeep(curated, longIds), recentIds, 1)
        : pickUnseenItems(_preferDeep(pool, longIds), recentIds, 1);
      if (item) {
        console.log(`[KnowledgeDB] 역사피드 DB 서빙 (${item.id}${seriesPick ? ` · 연재 ${seriesPick.series.id} ${seriesPick.series.no}/${seriesPick.series.total}` : ''})`);
        return {
          type:        'humanities',
          subType:     'history',
          subId:       sub.id,
          label:       sub.label,
          category:    COURSE_FIELD_CATEGORY[item.field] || 'history',
          item_id:     item.id,
          field:       item.field || '역사',          // 역사 밖 과정(경제 등)은 카드 머리에 분야 이름을 쓴다
          concept:     item.concept || '',
          era:         item.field && item.field !== '역사' ? item.field : _historyEra(item),
          period:      item.period       || '',
          region:      item.region       || '',
          title:       item.title        || '오늘의 역사',
          summary:     item.summary      || '',
          summary3:    item.summary3     || '',
          behindStory: item.behind_story || '',
          lesson:      item.lesson       || _deepOf(item.id)?.lesson || '',
          deep:        _deepOf(item.id),
          series:      seriesPick?.series || null,
          aiGenerated: false
        };
      }
    }
    return generateHistoryFeed(sub, user);
  }

  /* ── 명언 피드 ── */
  if (subType === 'quote' || sub.id === 'quote_daily') {
    const pool = kdb.idioms_and_quotes.filter(i => i.type === 'quote');
    if (pool.length > 0) {
      const recentIds = getRecentDeliveredIDs(_dedupKeys(sub), 60);
      const [item]    = pickUnseenItems(pool, recentIds, 1);
      if (item) {
        console.log(`[KnowledgeDB] 명언피드 DB 서빙 (${item.id})`);
        const titlePreview = (item.quote_ko || item.quote || '').slice(0, 28);
        return {
          type:        'humanities',
          subType:     'quote',
          subId:       sub.id,
          label:       sub.label,
          category:    'inbox',
          item_id:     item.id,
          title:       `"${titlePreview}…" — ${item.author || ''}`,
          quote:       item.quote        || '',
          quoteKo:     item.quote_ko     || '',
          author:      item.author       || '',
          authorInfo:  item.author_info  || '',
          context:     item.context      || '',
          behindStory: item.behind_story || '',
          application: item.application  || '',
          aiGenerated: false
        };
      }
    }
    return generateQuoteFeed(sub);
  }

  /* ── 고사성어 피드 ── */
  if (subType === 'idiom' || sub.id === 'idiom_daily') {
    const pool = kdb.idioms_and_quotes.filter(i => i.type === 'idiom');
    if (pool.length > 0) {
      const recentIds = getRecentDeliveredIDs(_dedupKeys(sub), 60);
      const [item]    = pickUnseenItems(pool, recentIds, 1);
      if (item) {
        console.log(`[KnowledgeDB] 고사성어피드 DB 서빙 (${item.id})`);
        return {
          type:        'humanities',
          subType:     'idiom',
          subId:       sub.id,
          label:       sub.label,
          category:    'history',
          item_id:     item.id,
          title:       `${item.idiom || ''} (${item.hanja || ''})`,
          idiom:       item.idiom        || '',
          hanja:       item.hanja        || '',
          meaning:     item.meaning      || '',
          origin:      item.origin       || '',
          story:       item.story        || '',
          behindStory: item.behind_story || '',
          application: item.application  || '',
          aiGenerated: false
        };
      }
    }
    return generateIdiomFeed(sub);
  }

  // 알 수 없는 인문학 서브타입 → 기본 반환
  return {
    type: 'humanities', subType: 'unknown', subId: sub.id,
    label: sub.label, title: sub.label,
    summary: '준비 중입니다.', aiGenerated: false
  };
}

// ──────────────────────────────────────────────────
//  인문학 Mock 폴백 (Gemini API 키 없을 때)
// ──────────────────────────────────────────────────

function generateMockHistoryFeed(era) {
  return {
    type: 'humanities', subType: 'history', subId: 'hist_daily',
    label: '역사 지식 한줌', category: 'history',
    era: (era === '세계사') ? '세계사' : '한국사',
    period: '조선 중기',
    title: '이순신의 백의종군과 명량 대첩',
    summary: '역경을 딛고 피어난 불굴의 리더십',
    summary3: '• 1597년 정유재란 당시 이순신은 백의종군 중에도 전략을 멈추지 않았다\n• 단 12척의 배로 133척의 왜선을 격퇴한 명량대첩은 세계 해전 역사의 기적\n• 죽기를 각오하면 반드시 살 길이 있다(必死卽生)는 철학이 승리의 원동력',
    behindStory: '이순신이 명량대첩 전날 밤 선조에게 "신에게는 아직 12척의 배가 있습니다"라고 장계를 올렸지만, 실제로 선조는 이순신에게 육군 합류를 명했습니다. 이순신이 이를 정중히 거부하고 해전을 선택한 배경에는, 제해권을 잃으면 보급선이 끊겨 전쟁 자체가 불가능하다는 냉철한 전략적 판단이 있었습니다. 당시 조정에서 이순신을 반역죄로 또다시 몰려던 세력도 있었다는 기록이 남아 있습니다.',
    lesson: '최악의 조건에서도 주어진 자원으로 최선의 결과를 만드는 것이 진정한 리더십입니다.',
    aiGenerated: false
  };
}

function generateMockQuoteFeed(sub) {
  return {
    type: 'humanities', subType: 'quote', subId: 'quote_daily',
    label: '오늘의 명언', category: 'inbox',
    title: '"할 수 있다고 생각하든 없다고 생각하든, 둘 다 옳다" — 헨리 포드',
    quote: "Whether you think you can, or you think you can't — you're right.",
    quoteKo: '당신이 할 수 있다고 생각하든, 할 수 없다고 생각하든 — 둘 다 맞다.',
    author: '헨리 포드',
    authorInfo: '헨리 포드 (1863–1947), 포드 자동차 창업자이자 대량생산 시스템의 아버지.',
    context: '포드는 자동차 왕이 되기 전 수차례 사업에 실패했으며, 이 말은 자서전 인터뷰에서 나왔습니다.',
    behindStory: '포드가 이 명언을 남기게 된 배경에는 자신의 세 번의 파산 경험이 있습니다. 포드는 실패할 때마다 "해낼 수 있다"는 믿음만으로 재기했고, 반대로 자신을 의심하는 직원들이 실제로 성과를 내지 못하는 것을 반복해 목격했습니다. 이 경험에서 나온 실용적 통찰이 세계에서 가장 유명한 동기부여 명언이 됐습니다.',
    application: '오늘 어려운 과제 앞에서 "못 할 것 같다"는 생각이 든다면, 그 생각 자체가 실패의 절반임을 기억하세요.',
    aiGenerated: false
  };
}

function generateMockIdiomFeed(sub) {
  return {
    type: 'humanities', subType: 'idiom', subId: 'idiom_daily',
    label: '오늘의 고사성어', category: 'history',
    title: '와신상담 (臥薪嘗膽)',
    idiom: '와신상담',
    hanja: '臥薪嘗膽',
    meaning: '원수를 갚거나 목적 달성을 위해 온갖 고난을 견디며 분발함',
    origin: '사마천의 《사기》 월왕구천세가(越王勾踐世家)에서 유래',
    story: '춘추시대 오나라 왕 부차는 패배의 굴욕을 잊지 않기 위해 매일 가시 방석(薪) 위에서 잠을 잤습니다. 월나라 왕 구천은 부차에게 항복 후 3년간 노예처럼 살다 귀국해, 쓸개(膽)를 핥으며 복수의 불씨를 키웠습니다. 결국 구천은 22년 후 오나라를 멸망시켰습니다.',
    behindStory: '와신상담의 주인공 구천은 항복 후 오나라에서 부차의 말을 돌보는 마부 일까지 했습니다. 흥미로운 점은 부차가 구천을 귀국시킨 이유가, 구천의 신하 범려가 절세미녀 서시(西施)를 바쳐 부차의 눈을 멀게 했기 때문이라는 설도 있다는 것입니다. 이 와신상담의 고사는 훗날 일본의 무사도에도 영향을 줬다는 역사적 기록이 있습니다.',
    application: '예: 장기 프로젝트가 번번이 실패해도 포기하지 마세요 — 와신상담의 자세로 실력을 쌓다 보면 반드시 기회가 옵니다.',
    aiGenerated: false
  };
}

/**
 * 구독 타입을 보고 적합한 생성 함수 호출
 */
async function generateFeedForSubscription(sub, user, excludeIds = new Set(), usedSeriesIds = new Set()) {
  const now = new Date();
  const base = {
    id:        `${toDateStr()}::${sub.id}`,
    date:      toDateStr(),
    subId:     sub.id,
    createdAt: now.toISOString(),
    saved:     false,
    savedEntries: {}
  };

  let content;
  if (sub.type === 'language') {
    content = await generateLanguageFeed(sub, user);
  } else if (sub.type === 'market') {
    content = await generateMarketFeed(sub, user);
  } else if (sub.type === 'humanities') {
    content = await generateHumanitiesFeed(sub, user, excludeIds, usedSeriesIds);
  } else {
    // 알 수 없는 타입 → 기본 텍스트 리포트
    content = {
      type: 'general', category: sub.category || 'inbox',
      label: sub.label, title: sub.label,
      summary: '오늘의 지식 배달', report: ''
    };
  }

  return { ...base, ...content };
}

// ──────────────────────────────────────────────────
//  Mock 폴백 (Gemini API 키 없을 때)
// ──────────────────────────────────────────────────

function generateMockLanguageEntries(topic, count, lang) {
  const isZh = (lang || '').includes('중국');
  const samples = isZh ? [
    { expression: '您好', meaning: '안녕하세요', nuance: '공식적인 비즈니스 인사', sourceSentence: '您好，我是金成在。', practiceSentence: '您好，很高兴认识您。', dialogue: '甲: 您好！\n乙: 您好，很高兴认识您。\n甲: 我是韩国公司的代表。\n[해석: 안녕하세요! / 안녕하세요, 만나서 반갑습니다. / 저는 한국 회사 대표입니다.]' },
    { expression: '请多关照', meaning: '잘 부탁드립니다', nuance: '처음 만났을 때 관용적으로 사용', sourceSentence: '以后请多关照。', practiceSentence: '这次合作请多关照。', dialogue: '甲: 这次由我负责。\n乙: 请多关照！\n甲: 我们一起努力。\n[해석: 이번에 제가 담당합니다. / 잘 부탁드립니다! / 함께 노력합시다.]' },
    { expression: '没问题', meaning: '문제없습니다', nuance: '승낙·확인할 때 가장 많이 쓰임', sourceSentence: '这个要求没问题。', practiceSentence: '交货期三天，没问题吗？', dialogue: '甲: 能在周五前完成吗？\n乙: 没问题，我来安排。\n甲: 太好了，谢谢。\n[해석: 금요일 전에 완료 가능한가요? / 문제없습니다, 제가 준비할게요. / 좋습니다, 감사합니다.]' }
  ] : [
    { expression: 'touch base', meaning: '연락하다', nuance: '짧게 상황을 확인할 때 사용. "contact"보다 가볍고 친근한 뉘앙스', sourceSentence: "Let's touch base tomorrow morning.", practiceSentence: "I'll touch base with the client before the meeting.", dialogue: "A: Do you have an update on the proposal?\nB: Not yet, let me touch base with Sarah.\nA: Great, let me know what you find out." },
    { expression: 'get the ball rolling', meaning: '시작하다', nuance: '첫 발을 내딛을 때. "start"보다 더 역동적인 느낌', sourceSentence: "Let's get the ball rolling on the Q3 campaign.", practiceSentence: "We should get the ball rolling on this project now.", dialogue: "A: The deadline is approaching.\nB: You're right. Let's get the ball rolling.\nA: I'll schedule a kickoff meeting." },
    { expression: 'on the same page', meaning: '의견 일치', nuance: '팀 내 공통 이해 확인. 회의 시작/끝에 자주 사용', sourceSentence: "Are we all on the same page about the launch date?", practiceSentence: "Before we proceed, let's make sure we're on the same page.", dialogue: "A: So we're aiming for a July launch?\nB: I thought it was August.\nA: Let's make sure we're on the same page — I'll send a summary." },
    { expression: 'circle back', meaning: '재논의하다', nuance: '나중에 다시 돌아올 것임을 시사. 현안을 잠시 미룰 때', sourceSentence: "Let's circle back on the budget after lunch.", practiceSentence: "Can we circle back to this point at the end of the meeting?", dialogue: "A: Should we address the pricing issue now?\nB: We don't have all the data yet. Let's circle back on that.\nA: Agreed. I'll add it to next week's agenda." },
    { expression: 'take this offline', meaning: '별도로 논의하다', nuance: '회의 중 특정 이슈를 개별적으로 처리하자고 제안할 때', sourceSentence: "This is getting complex — let's take this offline.", practiceSentence: "Can we take this offline and set up a separate call?", dialogue: "A: This technical issue needs more time.\nB: Agreed. Let's take this offline.\nA: I'll send you a calendar invite." }
  ];
  return samples.slice(0, Math.min(count, samples.length));
}

function generateMockMarketReport(sub, topic, isUS) {
  const indicators = isUS ? [
    { name: 'S&P 500',     value: '5,234.18', change: '+0.87%', dir: 'up'   },
    { name: '나스닥',       value: '16,428.82', change: '+1.24%', dir: 'up'   },
    { name: '다우 지수',    value: '39,112.16', change: '+0.43%', dir: 'up'   },
    { name: '미 국채 10년물', value: '4.31%',  change: '+3 bp',  dir: 'up'   },
    { name: 'VIX 공포지수', value: '14.2',    change: '-0.8',   dir: 'down' }
  ] : [
    { name: '코스피',   value: '2,634.70', change: '+0.52%', dir: 'up'   },
    { name: '코스닥',   value: '872.45',   change: '+0.34%', dir: 'up'   },
    { name: '원/달러', value: '1,352',    change: '+3원',   dir: 'up'   }
  ];
  const usSample = {
    title: '뉴욕 증시, 기술주 중심 완만한 상승',
    summary: 'AI·반도체 섹터 수요 기대감에 나스닥이 상대적 강세, 금리 불확실성은 지속',
    summary3: '• 나스닥 중심 기술주 상승 — AI 인프라 투자 기대감 반영\n• 연준 금리 동결 기조 유지, 채권시장은 소폭 약세\n• 에너지·유틸리티는 차익실현으로 상대적 약세',
    checkpoints: [
      'FOMC 위원 발언 일정 확인 (매파/비둘기파 스탠스)',
      '빅테크 실적 발표 예정 여부 체크',
      'VIX 15 이하 유지 시 위험자산 선호 지속 가능성'
    ],
    report: `## ${topic} — 오늘의 흐름\n\n기술주 중심의 완만한 상승세. AI·반도체 업황 기대감이 나스닥을 지지하고 있으며, 연준의 금리 동결 기조가 단기적으로 긍정적 환경을 제공합니다.\n\n## 오늘의 투자 인사이트\n빅테크 실적 시즌 앞두고 관망세와 매수세가 혼재. 단기 변동성보다는 중장기 AI 인프라 사이클에 집중하는 전략이 유효합니다.`,
    aiEconomicKnowledge: [
      { term: 'VIX (공포지수)', importance: '시장 참가자들의 단기 변동성 기대를 수치화한 지표. VIX 20 이하는 안정, 30 이상은 공포 구간으로 해석합니다.', connection: '날씨로 비유하면 VIX는 "기상 불안 지수" — 숫자가 높을수록 폭풍 예보, 낮을수록 맑은 날씨.' },
      { term: '매파 vs 비둘기파', importance: '중앙은행 내 금리 인상 선호(매파)와 금리 동결/인하 선호(비둘기파) 성향의 구분. FOMC 회의록과 위원 발언에서 읽어냄.', connection: '매파 발언이 많을수록 금리 인상 가능성 ↑ → 채권 약세 / 성장주 약세 패턴.' },
      { term: '섹터 로테이션', importance: '경기 사이클에 따라 투자 자금이 성장주 → 방어주 → 경기민감주 순으로 이동하는 현상.', connection: '"다 오른 종목 팔고 안 오른 종목 산다"는 투자자들의 행동 패턴.' }
    ]
  };
  const krSample = {
    title: '코스피, 외국인 매수세에 소폭 강보합',
    summary: '원/달러 환율 안정과 반도체 업황 회복 기대에 코스피 완만한 반등',
    summary3: '• 외국인 순매수 지속 — 반도체·2차전지 중심\n• 원/달러 환율 1,350원대 안착, 수출 기업 수혜\n• 코스닥은 바이오 업종 약세로 상대적 언더퍼폼',
    checkpoints: [
      '삼성전자·SK하이닉스 외국인 순매수 규모 확인',
      '원/달러 1,360원 돌파 시 수입물가 상승 우려',
      '코스닥 바이오 임상 결과 발표 일정 체크'
    ],
    report: `## ${topic} — 오늘의 흐름\n\n외국인 매수세가 대형 반도체주를 중심으로 유입되며 코스피를 지지. 원화 강세 흐름은 수출 기업에 긍정적이나 단기 차익실현 물량이 상단을 제한합니다.\n\n## 오늘의 투자 인사이트\n반도체 사이클 회복 기대와 AI 수요 증가가 국내 대형주에 유리한 환경. 단, 중국 경기 불확실성은 중단기 리스크 요인.`,
    aiEconomicKnowledge: [
      { term: '외국인 순매수', importance: '해외 기관·개인이 국내 증시에서 매수한 금액에서 매도한 금액을 뺀 값. 지속적 순매수는 강세 신호.', connection: '"외국인이 산다"는 건 한국 주식이 글로벌 자금에게 매력적이라는 신호등.' },
      { term: '원/달러 환율', importance: '환율 상승(원화 약세)은 수출기업 수익 증가 → 코스피 호재, 수입물가 상승 → 인플레 우려의 양면이 있음.', connection: '1달러에 원화가 많이 필요할수록 → 삼성·현대차 해외 이익 원화 환산시 증가.' },
      { term: '언더퍼폼', importance: '시장 평균 수익률보다 낮은 성과를 의미. 코스닥이 코스피 대비 언더퍼폼하면 중소형·성장주보다 대형주가 강하다는 신호.', connection: '"남들보다 덜 오른다"는 뜻 — 벤치마크 대비 상대적 성과 비교 용어.' }
    ]
  };
  return {
    ...(isUS ? usSample : krSample),
    indicators,
  };
}

// ══════════════════════════════════════════════════
//  핵심 생성 함수: 오늘의 전체 피드 빌드
// ══════════════════════════════════════════════════

/**
 * 유저의 활성화된 구독 피드를 모두 생성하여 dailyFeeds.json에 저장
 * @param {object} user
 * @param {boolean} force  이미 오늘 데이터가 있어도 강제 재생성
 * @returns {object}  생성된 feeds { subId: feedObj }
 */
async function buildDailyFeeds(user, force = false) {
  const today    = toDateStr();
  const feedKey  = _userFeedDateKey(today, user);
  const existing = getTodayFeeds(feedKey);

  if (existing && Object.keys(existing).length > 0 && !force) {
    console.log(`[스케줄러] ${feedKey} 피드 이미 존재 — 스킵 (force=false)`);
    return existing;
  }

  const subs = getEnabledSubscriptions(user);
  if (!subs.length) {
    console.log('[스케줄러] 활성화된 구독 없음 — 생성 스킵');
    return {};
  }

  console.log(`[스케줄러] 유저 "${user.name}" 피드 병렬 생성 시작: ${subs.map(s=>s.id).join(', ')}`);
  const startedAt = Date.now();
  const results   = {};

  /* 지식 슬롯(daily_knowledge*)은 오늘 중복 item_id 및 동일 연재 충돌 방지를 위해 순차 처리(로컬 DB라 수 ms), 나머지는 병렬 */
  const knowSubs  = subs.filter(s => s.id === 'daily_knowledge' || s.id.startsWith('daily_knowledge_'));
  const otherSubs = subs.filter(s => !(s.id === 'daily_knowledge' || s.id.startsWith('daily_knowledge_')));
  const usedIds   = new Set();
  const usedSeriesIds = new Set();

  await Promise.allSettled([
    (async () => {
      for (const sub of knowSubs) {
        try {
          console.log(`  → [${sub.id}] 생성 중…`);
          const feed = await generateFeedForSubscription(sub, user, usedIds, usedSeriesIds);
          if (feed?.item_id) usedIds.add(feed.item_id);
          if (feed?.series?.id) usedSeriesIds.add(feed.series.id);
          results[sub.id] = feed;
          saveTodayFeed(feedKey, sub.id, feed);
          console.log(`  ✓ [${sub.id}] 생성 완료`);
        } catch (e) {
          console.error(`  ✗ [${sub.id}] 생성 실패:`, e.message);
        }
      }
    })(),
    ...otherSubs.map(async sub => {
      try {
        console.log(`  → [${sub.id}] 생성 중…`);
        const feed = await generateFeedForSubscription(sub, user);
        results[sub.id] = feed;
        saveTodayFeed(feedKey, sub.id, feed);
        console.log(`  ✓ [${sub.id}] 생성 완료 (${feed.vocabEntries?.length || 0}개 항목)`);
      } catch (e) {
        console.error(`  ✗ [${sub.id}] 생성 실패:`, e.message);
      }
    })
  ]);

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`[스케줄러] 피드 생성 완료 — ${Object.keys(results).length}개, ${elapsed}초 소요`);

  // ── 오늘의 지식 배달 카드 생성 ──
  try {
    await generateDailyDelivery(user, force);
  } catch (e) {
    console.error('[스케줄러] 지식 배달 카드 생성 실패:', e.message);
  }

  /* Web Push는 여기서 보내지 않음 — 생성은 배달시간보다 미리(사전생성) 끝날 수 있어
     "생성 완료 즉시 발송"이면 유저가 설정한 배달시간보다 일찍 알림이 온다.
     실제 발송은 runScheduler()가 배달시간 도달 시점에 별도로 트리거한다. */

  return results;
}

// ══════════════════════════════════════════════════
//  ★ 오늘의 지식 배달 카드 생성 (type: 'daily_delivery')
// ══════════════════════════════════════════════════

/**
 * 최근 7일 아카이브 아이템을 분석해 3~5개 지식 카드를 생성,
 * archive.json에 type:'daily_delivery' 로 저장한다.
 * @param {object} user
 * @param {boolean} force  이미 오늘 생성됐어도 재생성
 */
/* 이 파이프라인은 단일 delivery-settings 오너(getDefaultUser)에 묶인 레거시 기능이라
   usr_legacy_owner 소유 아이템만 대상으로 한다 — 그러지 않으면 여러 신규 유저의
   비공개 아카이브 내용이 한 AI 프롬프트에 섞여 들어가는 교차 유저 유출이 된다. */
const DELIVERY_OWNER_ID = 'usr_legacy_owner';

async function generateDailyDelivery(user, force = false) {
  const today = toDateStr();

  // 이미 오늘 생성됐으면 스킵 (force 아닐 때)
  if (!force) {
    const existing = ItemsDB.getItemsByUser(DELIVERY_OWNER_ID)
      .filter(i => i.type === 'daily_delivery' && i.date === today);
    if (existing.length > 0) {
      console.log(`[배달생성] 오늘(${today}) 이미 생성된 지식 카드 ${existing.length}개 — 스킵`);
      return existing;
    }
  }

  // 최근 7일 아카이브 (daily_delivery 제외, 직장인 모드만, 최대 20개)
  const weekAgo    = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = toDateStr(weekAgo);
  const recentItems = ItemsDB.getItemsByUser(DELIVERY_OWNER_ID, MODE_PRO)
    .filter(i => i.date >= weekAgoStr && i.type !== 'daily_delivery')
    .slice(0, 20);

  if (!recentItems.length) {
    console.log('[배달생성] 최근 7일 아카이브 없음 — 배달 카드 생성 스킵');
    return [];
  }

  // 코퍼스 구성
  const corpus = recentItems.map((item, i) => {
    const m       = item.analysis || {};
    const title   = m.title   || item.title   || (item.text || '').slice(0, 60);
    const summary = m.summary || item.summary || (item.text || '').slice(0, 120);
    return `[${i + 1}] [${item.category || 'inbox'}] ${title}${summary ? ' — ' + summary : ''}`;
  }).join('\n');

  const prompt = `당신은 성재님의 개인 학습 수석 비서입니다. 제공된 지식 소스를 바탕으로 바쁜 직장인인 성재님이 1분 만에 핵심을 소화할 수 있도록 다음 3가지 양식을 '엄격히' 지켜 오늘의 지식 카드 3~5개를 생성하세요:
1. [지식 핵심 요약]: 전체 맥락을 관통하는 깔끔한 3줄 요약 리포트
2. [필수 개념 및 용어]: 이 지식을 내 것으로 만들기 위해 반드시 기억해야 할 핵심 키워드나 영어 표현 2~3개 정리
3. [한 줄 리마인드]: 성재님이 오늘 하루 동안 가슴에 새겨야 할 실전 적용 포인트 한 줄

최근 성재님의 수집 지식:
${corpus}

JSON 배열로만 응답 (마크다운 코드블록 없이):
[{"title":"카드 제목(20자 이내)","category":"en|economy|history|youtube|inbox","summary3":"• 요약1\\n• 요약2\\n• 요약3","concepts":[{"term":"개념 또는 영어 표현","desc":"설명 1~2문장"},{"term":"개념2","desc":"설명"}],"reminder":"오늘 하루 실전 적용 한 줄"}]`;

  console.log('[배달생성] AI 호출 시작 (Gemini → Claude 자동 전환 대기)...');
  const raw   = await callAI(prompt, 3000);
  const cards = safeParseJSON(raw);

  if (!Array.isArray(cards) || !cards.length) {
    console.warn('[배달생성] Gemini 응답 파싱 실패 — 배달 카드 생성 중단');
    return [];
  }

  const now  = new Date();

  const newCards = cards.slice(0, 5).map(card => ({
    id         : uuidv4(),
    type       : 'daily_delivery',
    mode       : MODE_PRO,
    category   : card.category || 'inbox',
    title      : card.title    || '오늘의 지식',
    text       : card.summary3 || '',
    summary    : card.reminder || '',
    summary3   : card.summary3 || '',
    concepts   : card.concepts || [],
    reminder   : card.reminder || '',
    keywords   : (card.concepts || []).map(c => c.term).filter(Boolean).slice(0, 3),
    classifier : 'daily-delivery',
    source     : 'daily-delivery',
    aiGenerated: true,
    date       : today,
    time       : toTimeStr(now),
    createdAt  : now.toISOString(),
    updatedAt  : now.toISOString(),
    insights   : []
  }));

  // force 모드: 기존 오늘 배달 카드 먼저 삭제 (오너 소유분만)
  if (force) {
    for (const it of ItemsDB.getItemsByUser(DELIVERY_OWNER_ID).filter(i => i.type === 'daily_delivery' && i.date === today)) {
      ItemsDB.deleteItemForUser(DELIVERY_OWNER_ID, it.id);
    }
  }
  // 각 카드를 개별 삽입 (오너 소유로 적재)
  for (const card of newCards) ItemsDB.insertItem(DELIVERY_OWNER_ID, card);
  console.log(`[배달생성] ✅ ${newCards.length}개 지식 카드 저장 완료 (${today})`);
  return newCards;
}

// ══════════════════════════════════════════════════
//  ★ node-cron 스케줄러 (30분마다)
// ══════════════════════════════════════════════════

/**
 * 스케줄러 메인 로직 — 두 가지 관심사를 분리해서 처리한다.
 * ① 콘텐츠 사전 생성: 배달 시간 60~30분 전 구간에 미리 만들어 둠(AI 실패 대비 여유시간).
 * ② 알림 발송: 배달 시간이 실제로 된 시점(그 시간이 속한 30분 슬롯)에 유저당 하루 1회만.
 *    ①의 완료 시점과 무관하게 ②가 트리거하므로, 유저가 설정한 시간과 알림이 항상 일치한다.
 */
async function runScheduler() {
  const now   = toTimeStr();
  const today = toDateStr();
  console.log(`\n[스케줄러] ⏰ 실행 — ${today} ${now}`);

  const users = readUsers();
  let usersChanged = false;

  for (const user of users) {
    const delivTime = user.delivery_time || '07:30';

    // ① 사전 생성 — 배달 시간 1시간 전 ~ 30분 전 구간
    if (isPreGenerationWindow(delivTime, 60)) {
      const existingFeeds = getTodayFeeds(today);
      const subs          = getEnabledSubscriptions(user);
      const allDone       = subs.every(s => existingFeeds?.[s.id]);

      if (!allDone) {
        console.log(`[스케줄러] "${user.name}" 사전 생성 시작 (배달: ${delivTime}, 현재: ${now})`);
        try {
          await buildDailyFeeds(user, false);
        } catch (e) {
          console.error(`[스케줄러] "${user.name}" 생성 실패:`, e.message);
        }
      } else {
        console.log(`[스케줄러] "${user.name}" 오늘 피드 이미 완료 — 생성 스킵`);
      }
    }

    // ② 알림 발송 — 배달 시간이 포함된 30분 슬롯, 유저당 하루 1회
    if (isPreGenerationWindow(delivTime, 0) && user._lastPushDate !== today) {
      const feedsForPush = getTodayFeeds(today);
      if (feedsForPush && Object.keys(feedsForPush).length > 0) {
        const payload = buildPushPayload(feedsForPush);
        console.log(`[Push] "${user.name}" 배달시간(${delivTime}) 도달 — 발송: "${payload.title}"`);
        try {
          const r = await sendPushToAll(payload);
          console.log(`[Push] 발송 결과: 성공 ${r.sent}개 / 실패 ${r.failed}개`);
        } catch (e) {
          console.error('[Push] 발송 오류:', e.message);
        }
        user._lastPushDate = today;   // 같은 날 재발송 방지
        usersChanged = true;
      } else {
        console.log(`[Push] "${user.name}" 배달시간 도달했지만 생성된 피드 없음 — 발송 스킵`);
      }
    }
  }

  if (usersChanged) writeUsers(users);
}

// 30분마다 실행 (매시 0분, 30분)
cron.schedule('0,30 * * * *', () => {
  runScheduler().catch(e => console.error('[스케줄러] 치명적 오류:', e.message));
});

console.log('[스케줄러] node-cron 등록 완료 — 30분마다 실행 (매시 :00, :30)');

// ══════════════════════════════════════════════════
//  Claude API 래퍼 (분류·인사이트용)
// ══════════════════════════════════════════════════

/* extra: 요청 본문에 더할 필드(fallbacks 등) / betas: anthropic-beta 헤더 값 목록 */
async function callClaude({ model = 'claude-haiku-4-5-20251001', maxTokens = 600, messages, system, extra, betas }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const https   = require('https');
  const bodyObj = { model, max_tokens: maxTokens, messages, ...(extra || {}) };
  if (system) bodyObj.system = system;
  const body = JSON.stringify(bodyObj);

  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01'
  };
  if (betas && betas.length) headers['anthropic-beta'] = betas.join(',');

  return new Promise(resolve => {
    const req = https.request({
      hostname: 'api.anthropic.com', path: '/v1/messages', method: 'POST', headers
    }, res => {
      let raw = '';
      res.setEncoding('utf8');   // 11-28: 청크마다 Buffer→문자열로 붙이면 한글이 청크 경계에서 깨졌다(편지에 '��'). 디코더가 경계를 이어 준다
      res.on('data', c => raw += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(raw);
          if (json.error) {
            console.error(`[Claude] API 오류 (${json.error.type}): ${String(json.error.message || '').slice(0, 200)}`);
            return resolve(null);
          }
          if (json.stop_reason === 'refusal') return resolve(null);
          /* 생각(thinking)을 켜는 모델은 content[0]이 thinking 블록이다 — 첫 text 블록을 찾는다 */
          const text = (json.content || []).find(b => b.type === 'text')?.text;
          resolve(text || null);
        }
        catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.write(body);
    req.end();
  });
}

// ══════════════════════════════════════════════════
//  분류 엔진 (기존 유지)
// ══════════════════════════════════════════════════

function classifyByRules(text) {
  const t = text.toLowerCase();
  if (/youtube\.com\/watch|youtu\.be\//.test(t))
    return { domain: 'business', confidence: 'high', keywords: [] };
  const alpha = (text.match(/[a-zA-Z]/g) || []).length;
  const total = (text.match(/[^\s]/g) || []).length;
  if (total > 0 && alpha / total > 0.55)
    return { domain: 'language', confidence: 'high', keywords: [] };
  if (/금리|증시|주가|연준|fed|fomc|etf|반도체|경제|인플레|기준금리|gdp|환율|코스피|나스닥|달러|채권|금융|투자|주식|ipo|기업|창업|마케팅/.test(t))
    return { domain: 'business', confidence: 'medium', keywords: [] };
  if (/조선|고려|신라|백제|고구려|임진왜란|세종|이순신|왕조|사건|혁명|전쟁|고대|중세|근세|근대|역사|문명|왕|제국|식민/.test(t))
    return { domain: 'humanities', confidence: 'medium', keywords: [] };
  if (/심리|철학|인지|감정|스트레스|관계|행동|동기|사고|무의식|자아|인간관계/.test(t))
    return { domain: 'psychology', confidence: 'medium', keywords: [] };
  if (/ai|인공지능|머신러닝|딥러닝|알고리즘|프로그래밍|코딩|과학|물리|화학|수학|공학|기술|tech/.test(t))
    return { domain: 'science', confidence: 'medium', keywords: [] };
  if (/건강|의학|운동|식단|다이어트|수면|영양|병원|치료|약|라이프스타일/.test(t))
    return { domain: 'life', confidence: 'medium', keywords: [] };
  if (/정치|사회|법|시사|선거|정부|복지|환경|기후|시위|국제/.test(t))
    return { domain: 'society', confidence: 'medium', keywords: [] };
  return { domain: 'business', confidence: 'low', keywords: [] };
}

async function classifyWithClaude(text) {
  const raw = await callClaude({
    maxTokens: 250,
    messages: [{
      role: 'user',
      content: `다음 텍스트를 8대 지식 도메인 중 하나로 분류하고 핵심 키워드 3개와 한 줄 요약을 추출하세요.

도메인:
- business   : 비즈니스, 경제, 금융, 주식, 기업, 창업, 마케팅, 커리어
- language   : 영어표현, 중국어, 일본어, 어학, 언어학습, 비즈니스 영어
- humanities : 역사, 문명, 문화사, 고전, 인류학, 지정학
- psychology : 심리학, 철학, 인간관계, 리더십, 인지과학, 행동경제학
- science    : 과학, 기술, IT, AI, 수학, 공학, 자연과학
- arts       : 문학, 영화, 음악, 미술, 디자인, 문화예술
- life       : 건강, 의학, 운동, 식단, 라이프스타일, 여행, 자기계발
- society    : 사회, 정치, 법, 시사, 환경, 국제

반드시 JSON만 출력:
{"domain":"language","keywords":["표현","협상","비즈니스"],"summary":"협상 시 사용하는 핵심 비즈니스 영어 표현"}

텍스트: ${text.slice(0, 600)}`
    }]
  });
  const parsed = safeParseJSON(raw);
  if (parsed?.domain && DOMAINS[parsed.domain]) return {
    domain   : parsed.domain,
    category : parsed.domain,   // 하위 호환
    keywords : parsed.keywords || [],
    summary  : parsed.summary || '',
    classifier: 'claude'
  };
  return null;
}

async function classify(text, manualDomain) {
  if (manualDomain) {
    const domain = DOMAINS[manualDomain] ? manualDomain : (CATEGORY_TO_DOMAIN[manualDomain] || 'business');
    return { domain, category: domain, keywords: [], summary: '', classifier: 'manual' };
  }
  const c = await classifyWithClaude(text);
  if (c) return c;
  const r = classifyByRules(text);
  return { ...r, category: r.domain, summary: '', classifier: `rules(${r.confidence})` };
}

// ══════════════════════════════════════════════════
//  YouTube URL 메타데이터 처리
// ══════════════════════════════════════════════════

/** rawText 내 YouTube URL 추출 */
function extractYouTubeUrl(text) {
  const m = text.match(/https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?[^\s]*v=|shorts\/|embed\/)|youtu\.be\/)[\w\-]+(?:[?&][^\s]*)?/i);
  return m ? m[0] : null;
}

/** YouTube oEmbed API 호출 (API 키 불필요) */
function fetchYouTubeOEmbed(videoUrl) {
  return new Promise(resolve => {
    const https = require('https');
    const oembedPath = `/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;
    const req = https.get(
      { hostname: 'www.youtube.com', path: oembedPath, headers: { 'User-Agent': 'SJ-Archive/1.0' } },
      res => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => { try { resolve(JSON.parse(raw)); } catch { resolve(null); } });
      }
    );
    req.on('error', () => resolve(null));
    req.setTimeout(7000, () => { req.destroy(); resolve(null); });
  });
}

/** Gemini로 YouTube 영상 한국어 분석 생성 */
async function generateYouTubeAnalysis(title, channelName) {
  const prompt = `당신은 지식 큐레이터입니다. 아래 유튜브 영상을 한국어로 분석하세요.

영상 제목: ${title}
채널: ${channelName || '알 수 없음'}

반드시 아래 JSON 형식만 출력하고 다른 텍스트는 쓰지 마세요:
{"title":"한국어로 자연스럽게 번역한 영상 제목 (30자 이내)","summary":"이 영상에서 배울 수 있는 핵심 내용 2~3문장","keywords":["키워드1","키워드2","키워드3"]}`;

  const raw = await callGemini(prompt, 400);
  if (!raw) return null;
  const parsed = safeParseJSON(raw);
  return parsed?.title ? parsed : null;
}

// ══════════════════════════════════════════════════
//  서재 배치 엔진 (기존 유지)
// ══════════════════════════════════════════════════

/**
 * inbox에 쌓인 아이템을 적절한 서가로 이동
 *
 * [1순위] Claude AI 분류 — 실시간 분석 (API 키 있을 때)
 * [2순위] 규칙 기반 분류 — classifyByRules 결과 활용
 * [3순위] 규칙 기반도 inbox인 경우 + 7일 경과 → 'economy'(일반 서가)로 강제 이동
 *         Claude API 연동 실패·키 부재와 무관하게 반드시 작동하는 Failsafe
 */
async function reshelfOldInboxItems() {
  const FORCE_RESHELVE_DAYS = 7;

  const targets = _sqlQuery(
    "SELECT data FROM items WHERE category='inbox' AND created_at < ?",
    [new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()]
  ).map(r => JSON.parse(r.data));

  if (!targets.length) return 0;

  let changed = 0;
  for (const item of targets) {
    let newCategory = null;
    let newKeywords = item.keywords;
    let newSummary  = item.summary;
    let classifier  = item.classifier;

    // [1순위] Claude AI 분류
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        const c = await classifyWithClaude(item.text || '');
        if (c && c.category !== 'inbox') {
          newCategory = c.category;
          newKeywords = c.keywords.length ? c.keywords : item.keywords;
          newSummary  = c.summary || item.summary;
          classifier  = `reshelved:${c.classifier}`;
        }
      } catch (e) {
        console.warn('[서재배치] Claude 분류 실패 (규칙 기반으로 전환):', e.message);
      }
    }

    // [2순위] 규칙 기반 분류
    if (!newCategory) {
      const ruled = classifyByRules(item.text || '');
      if (ruled.category !== 'inbox') {
        newCategory = ruled.category;
        classifier  = `reshelved:rules(${ruled.confidence})`;
      }
    }

    // [3순위] 7일 경과 Failsafe — API 상태와 무관하게 강제 이동
    if (!newCategory) {
      const daysOld = (Date.now() - new Date(item.createdAt).getTime()) / 86400000;
      if (daysOld >= FORCE_RESHELVE_DAYS) {
        newCategory = 'economy';   // 기본 서가 (일반 지식)
        classifier  = `reshelved:force-fallback(${Math.floor(daysOld)}d)`;
        console.log(`[서재배치] 강제 이동(Failsafe) — "${(item.text||'').slice(0,40)}" (${Math.floor(daysOld)}일 경과)`);
      }
    }

    if (newCategory) {
      item.category    = newCategory;
      item.keywords    = newKeywords;
      item.summary     = newSummary;
      item.classifier  = classifier;
      item.reshelvedAt = new Date().toISOString();
      item.updatedAt   = new Date().toISOString();
      dbUpdate(item);
      changed++;
    }
  }

  if (changed) console.log(`[서재배치] ${changed}개 항목 이동 완료`);
  return changed;
}
setInterval(reshelfOldInboxItems, 60 * 60 * 1000);


// ══════════════════════════════════════════════════
//  이메일 인증 (회원가입/로그인/로그아웃/me/모드전환)
//  구글/카카오 소셜 로그인은 앱스토어 출시 시점에 별도 구현 (지금은 범위 밖)
// ══════════════════════════════════════════════════

function toPublicUser(user) {
  return { id: user.id, email: user.email, name: user.name, currentMode: user.current_mode };
}

app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ success: false, error: '이메일과 비밀번호를 입력해주세요' });
  if (password.length < 8) return res.status(400).json({ success: false, error: '비밀번호는 8자 이상이어야 해요' });
  if (UsersDB.findUserByEmail(email)) return res.status(409).json({ success: false, error: '이미 가입된 이메일이에요' });
  const user = UsersDB.createUser({ email, password, name });
  seedDefaultCategoriesForUser(user.id);
  setAuthCookie(res, generateToken(user.id));
  res.status(201).json({ success: true, user: toPublicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = email && UsersDB.findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ success: false, error: '이메일 또는 비밀번호가 올바르지 않아요' });
  }
  UsersDB.updateLastLogin(user.id);
  setAuthCookie(res, generateToken(user.id));
  res.json({ success: true, user: toPublicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = UsersDB.findUserById(req.userId);
  if (!user) return res.status(401).json({ success: false, error: '유저를 찾을 수 없어요' });
  res.json({ success: true, user: toPublicUser(user) });
});

app.patch('/api/auth/mode', requireAuth, (req, res) => {
  const mode = MODE_PRO;   /* 수험생 모드는 걷어냈다(12-06) — 무엇이 와도 PROFESSIONAL로 기록 */
  UsersDB.updateCurrentMode(req.userId, mode);
  /* 시기 기록 — 같은 모드면 내부에서 알아서 무시된다(멱등) */
  const changed = UsersDB.recordModeChange(req.userId, mode);
  if (changed) console.log(`[모드] ${req.userId} → ${mode} (새 시기 시작)`);
  res.json({ success: true, currentMode: mode, periodStarted: changed });
});

/**
 * GET /api/auth/mode-periods
 * 연대기의 인생 구간 띠 + 졸업 결산의 기간 근거.
 * ended_at이 null인 구간이 현재 진행 중인 시기다.
 */
app.get('/api/auth/mode-periods', requireAuth, (req, res) => {
  const periods = UsersDB.getModePeriods(req.userId).map(p => ({
    mode:      p.mode,
    label:     p.mode === MODE_EXAM ? '수험생' : '일반',
    startedAt: p.started_at,
    endedAt:   p.ended_at || null,
    current:   !p.ended_at,
  }));
  res.json({ success: true, periods });
});

// ══════════════════════════════════════════════════
//  Web Push 라우팅
// ══════════════════════════════════════════════════

/**
 * GET /api/push/vapid-key
 * 프론트엔드가 구독 등록 전에 공개 VAPID 키를 가져감
 */
app.get('/api/push/vapid-key', (req, res) => {
  const key = process.env.PUBLIC_VAPID_KEY;
  if (!key) return res.json({ success: false, enabled: false, error: 'VAPID 키 미설정' });
  res.json({ success: true, publicKey: key });
});

/**
 * POST /api/push/subscribe
 * Body: { subscription: { endpoint, keys: { p256dh, auth } }, userId? }
 */
app.post('/api/push/subscribe', (req, res) => {
  const { subscription } = req.body;
  const userId = req.userId;
  if (!subscription?.endpoint) return res.status(400).json({ success: false, error: '구독 정보 없음' });

  const subs  = readPushSubs();
  const exist = subs.find(s => s.subscription.endpoint === subscription.endpoint);
  if (exist) {
    console.log('[Push] 이미 등록된 구독 — 갱신');
    exist.subscription = subscription;
    exist.userId        = userId;
    exist.updatedAt    = new Date().toISOString();
    writePushSubs(subs);
    return res.json({ success: true, updated: true });
  }

  subs.push({ userId, subscription, createdAt: new Date().toISOString() });
  writePushSubs(subs);
  console.log(`[Push] 구독 등록 완료 (총 ${subs.length}개)`);
  res.status(201).json({ success: true, registered: true });
});

/**
 * DELETE /api/push/subscribe
 * Body: { endpoint }
 */
app.delete('/api/push/subscribe', (req, res) => {
  const { endpoint } = req.body;
  if (!endpoint) return res.status(400).json({ success: false, error: 'endpoint 없음' });

  const subs    = readPushSubs();
  const cleaned = subs.filter(s => !(s.subscription.endpoint === endpoint && s.userId === req.userId));
  writePushSubs(cleaned);
  console.log(`[Push] 구독 해제 (${subs.length - cleaned.length}개 삭제)`);
  res.json({ success: true });
});


// ══════════════════════════════════════════════════
//  Share Target & Inbox API
// ══════════════════════════════════════════════════

/**
 * GET /share-handler
 * PWA manifest의 share_target.action이 이 경로를 가리킴
 * Service Worker가 설치된 경우: SW의 fetch 이벤트에서 처리
 * SW 미설치 또는 폴백: 경량 HTML 페이지 서빙
 */
app.get('/share-handler', (req, res) => {
  // SW가 처리하지 못한 경우 → share-handler.html로 포워드
  // (URL 파라미터는 그대로 유지됨)
  // server.js가 /public/ 안에 있으므로 __dirname = /public
  res.sendFile(path.join(__dirname, 'share-handler.html'));
});

/**
 * POST /share-handler — 사진 공유 수신 (서비스워커 폴백)
 *
 * 정상 경로는 sw.js의 handleSharedPhotos다. 다만 SW가 아직 설치 전이거나
 * 갱신 중이면 이 POST가 서버로 그대로 넘어온다. 라우트가 없으면 404가 나면서
 * 공유한 사진이 통째로 사라지므로 반드시 받아준다.
 *
 * 페이지 이동이라 401 JSON 대신 앱으로 리다이렉트한다.
 */
app.post('/share-handler', upload.array('photos', 10), (req, res) => {
  const back   = (q) => res.redirect(303, `/index_mobile.html?${q}`);
  const userId = getUserId(req);
  if (!userId) return back('share_err=' + encodeURIComponent('로그인이 필요해요'));

  try {
    const files = req.files || [];
    const text  = (req.body?.text || '').trim();
    const now   = new Date();

    /* 사진이 없으면 링크·텍스트 공유 — 인박스로 */
    if (!files.length) {
      const content = (req.body?.url || text || req.body?.title || '').trim();
      if (!content) return back('share_err=' + encodeURIComponent('공유할 내용이 없어요'));
      ItemsDB.insertItem(userId, {
        id: uuidv4(), title: (req.body?.title || content).slice(0, 50),
        text: content, summary: '', category: 'inbox', contentType: 'knowledge',
        mode: MODE_PRO, source: 'share-sheet',
        date: toDateStr(now), createdAt: now.toISOString(),
      });
      return back('share_ok=1&content=' + encodeURIComponent(content.slice(0, 60)));
    }

    const item = {
      id: uuidv4(),
      title: text.slice(0, 50) || '라이프 기록',
      text, category: 'life', contentType: 'life', mode: MODE_PRO,
      createdAt: now.toISOString(), date: toDateStr(now),
      life: {
        mood: '', location: '', weather: '',
        photos: files.map(f => `/uploads/${f.filename}`),
        privacy: 'private', date: now.toISOString(),
      },
    };
    ItemsDB.insertItem(userId, item);
    console.log(`[공유] 사진 ${files.length}장 → 라이프 기록 (SW 폴백)`);
    return back(`life_added=${encodeURIComponent(item.id)}&photos=${files.length}`);
  } catch (e) {
    console.error('[공유] 사진 저장 실패:', e.message);
    return back('share_err=' + encodeURIComponent(e.message));
  }
});

/**
 * POST /api/inbox
 * 공유 시트 / 빠른 수집을 통해 들어온 콘텐츠를 인박스에 저장
 * Body: { text, source?, title? }
 *
 * 일반 POST /api/items와 동일하나 category를 항상 'inbox'로 고정하고
 * AI 분류는 비동기 백그라운드로 처리 (응답 지연 없음)
 */
app.post('/api/inbox', async (req, res) => {
  const body = req.body || {};

  let rawText = body.text || body.content || body.url || '';
  if (body.url && !rawText.includes(body.url)) rawText = [rawText, body.url].filter(Boolean).join('\n');
  rawText = rawText.trim();

  if (!rawText) return res.status(400).json({ success: false, error: '내용이 비어 있습니다.' });

  const now     = new Date();
  const newItem = {
    id:         uuidv4(),
    text:       rawText,
    category:   'inbox',
    keywords:   [],
    summary:    body.title ? `공유: ${body.title}` : '',
    classifier: 'inbox-direct',
    source:     body.source || 'share-sheet',
    date:       toDateStr(now),
    time:       toTimeStr(now),
    createdAt:  now.toISOString(),
    updatedAt:  now.toISOString(),
    insights:   []
  };

  const userId = req.userId;
  ItemsDB.insertItem(userId, newItem);
  console.log(`[인박스] 수집: "${rawText.slice(0, 60)}" (${body.source || 'share-sheet'})`);

  // 즉시 201 반환 — AI 분류는 백그라운드로
  res.status(201).json({ success: true, item: newItem, message: '인박스에 수집되었습니다!' });

  // 비동기 AI 분류 (응답 이후)
  setImmediate(async () => {
    try {
      const c = await classify(rawText, null);
      if (c.category !== 'inbox') {
        newItem.category   = c.category;
        newItem.keywords   = c.keywords;
        newItem.summary    = c.summary || newItem.summary;
        newItem.classifier = `inbox-ai:${c.classifier}`;
        newItem.updatedAt  = new Date().toISOString();
        ItemsDB.updateItemForUser(userId, newItem);
        console.log(`[인박스] AI 분류 완료: "${rawText.slice(0,40)}" → ${c.category}`);
      }
    } catch (e) {
      console.error('[인박스] AI 분류 실패:', e.message);
    }
  });
});

// ══════════════════════════════════════════════════
//  API — 유저 설정
// ══════════════════════════════════════════════════

/**
 * GET /api/user/settings
 * 현재 유저의 설정 조회 (배달 시간, 활성화된 피드 등)
 */
app.get('/api/user/settings', (req, res) => {
  const user = getDeliveryUser(req.userId);
  if (!user) return res.status(404).json({ success: false, error: '유저 없음' });

  const subs      = readJSON(SUBSCRIPTIONS_PATH, []).filter(s => activeFeeds([s.id]).length);   /* 11-29: 시황 제거 */
  const enabled   = new Set(activeFeeds(user.enabled_feeds || subs.filter(s=>s.enabled).map(s=>s.id)));

  res.json({
    success: true,
    user: {
      id:              user.id,
      name:            user.name,
      delivery_time:   user.delivery_time,
      timezone:        user.timezone,
      enabled_feeds:   [...enabled],
      feed_settings:   user.feed_settings || {},
      delivery_slots:  _deliverySlots(user),
      knowledge_prefs: _knowledgePrefs(user),
      home_order:      _homeOrder(user)
    },
    available_feeds: subs.map(s => ({
      id: s.id, label: s.label, type: s.type,
      category: s.category, desc: s.desc, icon: s.icon,
      enabled: enabled.has(s.id)
    }))
  });
});

/**
 * PATCH /api/home-preferences
 * Body: { delivery_slots?: {field, courseId, reread?}[], count?: 1..5, fields?: string[], home_order?: string[] }
 * 통합 최대 5슬롯(영어 0/1 + 분야별 최대 2편) 편성과 홈 [오늘] 표시 순서를 유저별로 저장하고,
 * 편성이 바뀌면 해당 유저의 오늘 daily_knowledge* 캐시를 비워 즉시 반영한다.
 */
app.patch('/api/home-preferences', (req, res) => {
  const target = getDeliveryUser(req.userId);
  const users = readUsers();
  const user = users.find(u => u.id === target?.id) || users[0];
  if (!user) return res.status(404).json({ success: false, error: '유저 없음' });
  if (!user.feed_settings) user.feed_settings = {};

  const prevSlots = _deliverySlots(user);
  let nextSlots = prevSlots;

  if (Array.isArray(req.body?.delivery_slots)) {
    nextSlots = _normalizeDeliverySlots(req.body.delivery_slots, user);
  } else if (req.body?.fields !== undefined || req.body?.count !== undefined) {
    // 구형 호출 호환
    const hasEn = prevSlots.some(s => s.field === 'english');
    const rawFields = Array.isArray(req.body.fields)
      ? req.body.fields.filter(f => VALID_KNOWLEDGE_FIELDS.includes(f))
      : prevSlots.filter(s => s.field !== 'english').map(s => s.field);
    const maxK = hasEn ? 4 : 5;
    const cnt = Math.max(1, Math.min(maxK, Number(req.body.count) || rawFields.length || 1));
    const built = hasEn ? [{ field: 'english', courseId: '' }] : [];
    const pool = rawFields.length ? rawFields : ['history'];
    const prevK = prevSlots.filter(s => s.field !== 'english');
    const usedPrevIdx = new Set();
    for (let i = 0; i < cnt; i++) {
      const f = pool[i % pool.length];
      const matchIdx = prevK.findIndex((ps, idx) => !usedPrevIdx.has(idx) && ps.field === f);
      if (matchIdx >= 0) {
        usedPrevIdx.add(matchIdx);
        built.push({ ...prevK[matchIdx] });
      } else {
        built.push({ field: f, courseId: f === 'wisdom' ? 'w:mixed' : '' });
      }
    }
    nextSlots = _normalizeDeliverySlots(built, user);
  }

  const changedKnowledge = JSON.stringify(nextSlots) !== JSON.stringify(prevSlots);
  user.delivery_slots = nextSlots;

  // 레거시 코드 참조용 미러링
  const nextK = nextSlots.filter(s => s.field !== 'english');
  const dk = { ...(user.feed_settings.daily_knowledge || {}) };
  dk.count = nextK.length;
  dk.fields = nextK.map(s => s.field);
  if (nextK[0]?.courseId && !nextK[0].courseId.startsWith('w:')) dk.course = nextK[0].courseId;
  else delete dk.course;
  user.feed_settings.daily_knowledge = dk;

  if (Array.isArray(req.body?.home_order)) {
    const raw = req.body.home_order.filter(k => DEFAULT_HOME_ORDER.includes(k));
    const uniq = [...new Set(raw)];
    DEFAULT_HOME_ORDER.forEach(k => { if (!uniq.includes(k)) uniq.push(k); });
    user.home_order = uniq;
  }

  user.updated_at = new Date().toISOString();
  writeUsers(users);

  if (changedKnowledge) {
    try {
      const feedKey = _userFeedDateKey(toDateStr(), user);
      const allFeeds = readDailyFeeds();
      if (allFeeds[feedKey]) {
        Object.keys(allFeeds[feedKey]).forEach(k => {
          if (k === 'daily_knowledge' || k.startsWith('daily_knowledge_') || k === 'daily_wisdom') {
            if (!(allFeeds[feedKey][k]?.savedBy && Object.keys(allFeeds[feedKey][k].savedBy).length)) {
              delete allFeeds[feedKey][k];
            }
          }
        });
        if (!Object.keys(allFeeds[feedKey]).length) delete allFeeds[feedKey];
        writeDailyFeeds(allFeeds);
      }
    } catch (e) {
      console.warn('[홈설정] 오늘 지식 캐시 삭제 실패(무시):', e.message);
    }
  }

  res.json({
    success: true,
    delivery_slots: _deliverySlots(user),
    knowledge_prefs: _knowledgePrefs(user),
    home_order: _homeOrder(user),
    changedKnowledge
  });
});

/**
 * PATCH /api/user/settings
 * Body: { delivery_time?, enabled_feeds?, name? }
 */
app.patch('/api/user/settings', (req, res) => {
  const target = getDeliveryUser(req.userId);
  const users = readUsers();
  const user  = users.find(u => u.id === target?.id) || users[0];
  if (!user) return res.status(404).json({ success: false, error: '유저 없음' });

  const allowed = ['delivery_time', 'enabled_feeds', 'name', 'timezone'];
  allowed.forEach(k => { if (req.body[k] !== undefined) user[k] = req.body[k]; });
  /* 빈 문자열·중복 정리 (클라이언트 버그 방어) */
  if (Array.isArray(user.enabled_feeds)) {
    user.enabled_feeds = activeFeeds([...new Set(user.enabled_feeds.filter(f => f && f.trim()))]);
  }
  user.updated_at = new Date().toISOString();
  writeUsers(users);

  console.log(`[유저설정] 업데이트(${user.id}) — 배달시간: ${user.delivery_time}`);
  res.json({ success: true, user });
});

/**
 * PATCH /api/delivery-settings/all
 * Body: { feedId, settings }
 * feedId: 'en_expr' | 'zh_expr' | 'us_market' | 'kr_market'
 * settings: 피드별 상세 설정 오브젝트
 *
 * 영어/중국어: { count, themes[], level }
 * 시황:       { is_market_centric, is_macro_centric }
 */
app.patch('/api/delivery-settings/all', (req, res) => {
  const users = readUsers();
  if (!users.length) return res.status(404).json({ success: false, error: '유저 없음' });

  const user = users[0];
  if (!user.feed_settings) user.feed_settings = {};

  const { feedId, settings } = req.body;
  const VALID_FEED_IDS = activeFeeds(['en_expr', 'zh_expr', 'us_market', 'kr_market', 'hist_daily', 'quote_daily', 'idiom_daily', 'liber_classic', 'insight_daily', 'daily_knowledge']);
  if (!VALID_FEED_IDS.includes(feedId)) {
    return res.status(400).json({ success: false, error: '유효하지 않은 feedId' });
  }

  /* 피드 타입별 유효성 검사 */
  if (feedId === 'en_expr' || feedId === 'zh_expr') {
    const validLangThemes = feedId === 'en_expr'
      ? [...EN_THEME_CATEGORIES]
      : ['biz_hsk', 'biz_trip', 'daily_shop', 'drama_slang'];
    user.feed_settings[feedId] = {
      count : [5,7,10].includes(Number(settings.count)) ? Number(settings.count) : (feedId === 'zh_expr' ? 5 : 7),
      themes: Array.isArray(settings.themes) ? settings.themes.filter(t => validLangThemes.includes(t)) : [],
      level : ['beginner','intermediate','advanced'].includes(settings.level) ? settings.level : 'intermediate'
    };
  } else if (feedId === 'us_market' || feedId === 'kr_market') {
    /* 시황 피드 */
    user.feed_settings[feedId] = {
      is_market_centric: settings.is_market_centric !== false,
      is_macro_centric : settings.is_macro_centric  !== false
    };
  } else if (feedId === 'hist_daily' || feedId === 'daily_knowledge') {
    /* 역사 피드 — 시대 선호 */
    /* 고른 과정(course)·다중 지식(count/fields)은 따로 저장한다 — 시대만 바꿀 때 지워지면 안 된다 */
    const prevDk = user.feed_settings[feedId] || {};
    user.feed_settings[feedId] = {
      ...prevDk,
      era: ['한국사', '세계사', '상관없음'].includes(settings.era) ? settings.era : '상관없음',
    };
  } else {
    /* quote_daily, idiom_daily — 별도 상세 설정 없음 */
    user.feed_settings[feedId] = {};
  }

  user.updated_at = new Date().toISOString();
  writeUsers(users);

  /* ── 설정 변경 시 오늘 해당 피드 캐시 삭제 → 배달탭 진입 시 새 설정으로 재생성 ── */
  try {
    const todayKey   = toDateStr();
    const allFeeds   = readDailyFeeds();
    if (allFeeds[todayKey] && allFeeds[todayKey][feedId]) {
      delete allFeeds[todayKey][feedId];
      writeDailyFeeds(allFeeds);
      console.log(`[배달설정/${feedId}] ✅ 오늘 캐시 삭제 완료 → 재생성 예정`);
    }
  } catch (cacheErr) {
    console.warn('[배달설정] 캐시 삭제 실패 (무시):', cacheErr.message);
  }

  console.log(`[배달설정/${feedId}] ${JSON.stringify(user.feed_settings[feedId])}`);
  res.json({ success: true, feedId, settings: user.feed_settings[feedId] });
});

// ══════════════════════════════════════════════════
//  API — 데일리 피드 (★ 핵심: 캐시 우선 즉시 반환)
// ══════════════════════════════════════════════════

/**
 * GET /api/daily-feed
 *
 * 1순위: 오늘 날짜의 pre-generated 캐시 → 즉시 반환 (0ms)
 * 2순위: 캐시 없으면 실시간 Gemini 생성 후 캐시 저장 (30~60초)
 *
 * query:
 *   ?force=true  캐시를 무시하고 강제 재생성
 */
app.get('/api/daily-feed', async (req, res) => {
  const today   = toDateStr();
  const force   = req.query.force === 'true';
  const user    = getDeliveryUser(req.userId);
  const feedKey = _userFeedDateKey(today, user);

  /* ── 모드 격리 ── : 배달 피드는 직장인(전문직) 전용 큐레이션.
     수험생 모드에서는 일반 지식 카드를 렌더링 엔진 단계에서 원천 배제(빈 반환). */
  if (normalizeMode(req.query.mode) === MODE_EXAM) {
    return res.json({ success: true, date: today, cached: true, mode: MODE_EXAM, feeds: {} });
  }

  if (!user) return res.status(500).json({ success: false, error: '유저 설정 없음' });

  const enabledSubs = getEnabledSubscriptions(user);
  if (!enabledSubs.length) {
    return res.json({ success: true, date: today, cached: true, feeds: {} });
  }

  // ── 캐시 히트 체크 (활성화된 모든 피드가 캐시에 있어야 완전 히트) ──
  if (!force) {
    const cached = getTodayFeeds(feedKey);

    if (cached && Object.keys(cached).length > 0) {
      const enabledIds  = new Set(enabledSubs.map(s => s.id));
      const missingSubs = enabledSubs.filter(s => !cached[s.id]);

      if (!missingSubs.length) {
        // 슬롯 순서(enabledSubs)대로 정렬하여 반환
        const feeds = enabledSubs
          .map(s => cached[s.id])
          .filter(f => f && enabledIds.has(f.subId || f.id) && activeFeeds([f.subId || f.id]).length)
          .map(f => withSaveState(f, req.userId));
        console.log(`[피드API] ✅ 캐시 완전 히트 — ${feedKey} (${feeds.length}개 즉시 반환)`);
        return res.json({
          success: true, date: today, cached: true,
          feeds:   Object.fromEntries(feeds.map((f, i) => [i, f]))
        });
      }

      // 새로 활성화된 피드가 캐시에 없음 → 누락분 생성(지식 슬롯은 중복·연재 충돌 방지 순차, 나머지 병렬)
      console.log(`[피드API] ⚡ 누락 피드 감지(${feedKey}): [${missingSubs.map(s => s.id).join(', ')}] — 생성 시작`);
      const activeCached = enabledSubs.map(s => cached[s.id]).filter(Boolean);
      const usedIds = new Set(activeCached.map(f => f?.item_id).filter(Boolean));
      const usedSeriesIds = new Set(activeCached.map(f => f?.series?.id).filter(Boolean));
      const missKnow = missingSubs.filter(s => s.id === 'daily_knowledge' || s.id.startsWith('daily_knowledge_'));
      const missRest = missingSubs.filter(s => !(s.id === 'daily_knowledge' || s.id.startsWith('daily_knowledge_')));
      await Promise.allSettled([
        (async () => {
          for (const sub of missKnow) {
            try {
              const feed = await generateFeedForSubscription(sub, user, usedIds, usedSeriesIds);
              if (feed?.item_id) usedIds.add(feed.item_id);
              if (feed?.series?.id) usedSeriesIds.add(feed.series.id);
              saveTodayFeed(feedKey, sub.id, feed);
            } catch (e) {
              console.error(`  ✗ [${sub.id}] 누락 피드 생성 실패:`, e.message);
            }
          }
        })(),
        ...missRest.map(async sub => {
          try {
            const feed = await generateFeedForSubscription(sub, user);
            saveTodayFeed(feedKey, sub.id, feed);
          } catch (e) {
            console.error(`  ✗ [${sub.id}] 누락 피드 생성 실패:`, e.message);
          }
        })
      ]);
      const freshCached = getTodayFeeds(feedKey) || {};
      const allCached = enabledSubs
        .map(s => freshCached[s.id])
        .filter(f => f && enabledIds.has(f.subId || f.id) && activeFeeds([f.subId || f.id]).length)
        .map(f => withSaveState(f, req.userId));
      return res.json({
        success: true, date: today, cached: false,
        feeds:   Object.fromEntries(allCached.map((f, i) => [i, f]))
      });
    }
  }

  // ── 캐시 미스: 실시간 생성 ──
  console.log(`[피드API] 🔄 캐시 미스 — ${feedKey} 실시간 생성 시작`);
  try {
    const feeds = await buildDailyFeeds(user, force);
    const arr   = enabledSubs
      .map(s => feeds[s.id])
      .filter(f => f && activeFeeds([f.subId || f.id]).length)
      .map(f => withSaveState(f, req.userId));
    res.json({
      success:   true,
      date:      today,
      cached:    false,
      feeds:     Object.fromEntries(arr.map((f, i) => [i, f]))
    });
  } catch (e) {
    console.error('[피드API] 생성 실패:', e.message);
    res.status(500).json({ success: false, error: e.message });
  }
});

/**
 * POST /api/daily-feed/generate
 * 수동으로 오늘 피드 재생성 트리거
 * Body: { force?: boolean }
 */
app.post('/api/daily-feed/generate', async (req, res) => {
  const user    = getDeliveryUser(req.userId);
  const force   = req.body.force !== false;  // 기본 true
  const today   = toDateStr();
  const feedKey = _userFeedDateKey(today, user);
  if (!user) return res.status(500).json({ success: false, error: '유저 없음' });

  console.log(`[피드API] 수동 재생성 요청 (${feedKey})`);
  try {
    /* force 재생성 시 구독 해제된 피드는 오늘 캐시에서 제거 (유령 피드 방지) */
    if (force) {
      const all        = readDailyFeeds();
      const enabledIds = new Set(getEnabledSubscriptions(user).map(s => s.id));
      if (all[feedKey]) {
        for (const subId of Object.keys(all[feedKey])) {
          if (!enabledIds.has(subId)) {
            delete all[feedKey][subId];
            console.log(`  🗑 [${subId}] 구독 해제됨 — 오늘 캐시에서 제거`);
          }
        }
        writeDailyFeeds(all);
      }
    }

    await buildDailyFeeds(user, force);
    const allFeeds = getTodayFeeds(feedKey) || {};
    const feedsArr = Object.values(allFeeds).filter(f => activeFeeds([f.subId || f.id]).length).map(f => withSaveState(f, req.userId));
    res.json({
      success: true,
      date:    today,
      count:   feedsArr.length,
      feeds:   Object.fromEntries(feedsArr.map((f, i) => [i, f]))
    });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

/**
 * GET /api/daily-feed/status
 * 오늘 피드 캐시 상태 확인
 */
app.get('/api/daily-feed/status', (req, res) => {
  const today   = toDateStr();
  const user    = getDeliveryUser(req.userId);
  const cached  = getTodayFeeds(_userFeedDateKey(today, user));
  const subs    = user ? getEnabledSubscriptions(user) : [];

  const subStatus = subs.map(s => ({
    id:        s.id,
    label:     s.label,
    generated: !!(cached?.[s.id]),
    generatedAt: cached?.[s.id]?.createdAt || null
  }));

  res.json({
    success:       true,
    date:          today,
    delivery_time: user?.delivery_time || '07:30',
    allReady:      subStatus.every(s => s.generated),
    subscriptions: subStatus
  });
});

/**
 * GET /api/user/status?mode=…
 * 콜드스타트 감지 — 해당 모드에 저장된 아이템이 거의 없으면 신규 유저로 판단.
 * (모드 격리: readDBByMode만 사용 — 반대 모드 데이터는 절대 카운트하지 않음)
 */
app.get('/api/user/status', (req, res) => {
  const mode  = normalizeMode(req.query.mode);
  const count = ItemsDB.getItemsByUser(req.userId, mode).length;
  res.json({ success: true, isNewUser: count < 3, itemCount: count });
});

/**
 * GET /api/daily-feed/welcome?mode=…
 * 신규 유저 전용 웰컴 피드 — "최근 내 아이템"에 의존하지 않는 DB-first 구독만 즉시 생성(AI 호출 없음, 비용 0).
 * en_expr(SQLite 테마팩 JOIN) · liber_classic/insight_daily/idiom_daily(work_db) 4종 고정.
 * 수험생(EXAM_PREP)은 이미 /api/exam/daily-knowledge가 매 홈 로드마다 오늘 것을 항상 서빙하므로
 * 콜드스타트 공백이 없음 — 이 엔드포인트는 직장인(PROFESSIONAL) 전용.
 */
app.get('/api/daily-feed/welcome', async (req, res) => {
  const mode = normalizeMode(req.query.mode);
  if (mode !== MODE_PRO) return res.json({ success: true, feeds: [] });

  try {
    const user = getDefaultUser();
    const subs = readJSON(SUBSCRIPTIONS_PATH, []);
    const welcomeIds = ['en_expr', 'liber_classic', 'insight_daily', 'idiom_daily'];
    const picked = welcomeIds.map(id => subs.find(s => s.id === id)).filter(Boolean);

    const feeds = [];
    for (const sub of picked) {
      try {
        const feed = await generateFeedForSubscription(sub, user);
        if (feed) feeds.push(feed);
      } catch (e) { console.warn(`[웰컴피드] ${sub.id} 실패:`, e.message); }
    }
    res.json({ success: true, feeds });
  } catch (e) {
    res.status(500).json({ success: false, error: '웰컴 피드 생성 실패' });
  }
});

/**
 * GET /api/en-theme/today
 * 오늘 배달할 영어 테마팩 1개를 SQLite JOIN 단일 쿼리로 반환.
 * 런타임 AI 호출 없음 — 어드민 선행 생성 콘텐츠만 서빙.
 *
 * Response: { pack_id, theme_title, master_paragraph_en, master_paragraph_ko,
 *             highlights[], expressions[{ order, id, expression, meaning,
 *             nuance_story, dialogue_en, dialogue_ko, example_en, practice_en }] }
 */
app.get('/api/en-theme/today', (req, res) => {
  try {
    const pack = _queryEnThemePack('en_expr');
    if (!pack) return res.status(404).json({ error: 'No theme pack available. Seed the DB first.' });
    const { theme, expressions } = pack;
    const highlights = JSON.parse(theme.highlights_json || '[]');
    res.json({
      pack_id:             theme.pack_id,
      theme_title:         theme.theme_title,
      theme_title_en:      theme.theme_title_en  || '',
      theme_key:           theme.theme_key        || '',
      level:               theme.level            || 'intermediate',
      delivery_date:       theme.delivery_date    || null,
      master_paragraph_en: theme.master_paragraph_en,
      master_paragraph_ko: theme.master_paragraph_ko,
      highlights,
      expressions: expressions.map(e => ({
        order:        e.expression_order,
        id:           e.expr_id || String(e.id),
        expression:   e.expression,
        meaning:      e.meaning,
        nuance_story: e.nuance_story  || '',
        dialogue_en:  e.dialogue_en   || '',
        dialogue_ko:  e.dialogue_ko   || '',
        example_en:   e.example_en    || '',
        example_ko:   e.example_ko    || '',
        practice_en:  e.practice_en   || ''
      }))
    });
  } catch (err) {
    console.error('[/api/en-theme/today]', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/en-theme/list
 * 어드민용: DB에 적재된 모든 테마팩 목록 조회 (표현 제외 메타만)
 */
app.get('/api/en-theme/list', (req, res) => {
  try {
    const rows = _sqlQuery(
      `SELECT id, pack_id, theme_title, theme_title_en, level, delivery_date, created_at
       FROM english_themes ORDER BY id ASC`, []
    );
    const recentPackIds = getRecentDeliveredIDs('en_expr', 30);
    res.json({
      total: rows.length,
      themes: rows.map(r => ({
        ...r,
        delivered_recently: recentPackIds.includes(r.pack_id)
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/daily-feed/:date/:subId/save
 * 피드 전체를 서재에 저장
 */
app.post('/api/daily-feed/:date/:subId/save', async (req, res) => {
  const { date, subId } = req.params;
  const userId = req.userId;
  const user = getDeliveryUser(userId);
  const feedKey = _userFeedDateKey(date, user);
  const all  = readDailyFeeds();
  const targetKey = all?.[feedKey]?.[subId] ? feedKey : date;
  const feed = all?.[targetKey]?.[subId];

  if (!feed) return res.status(404).json({ success: false, error: '피드를 찾을 수 없습니다.' });
  /* dailyFeeds.json은 전체 유저 공용 캐시(콘텐츠 자체는 공유) — "저장했는지" 여부만 유저별로 격리 */
  const existingSavedId = feed.savedBy?.[userId];
  if (existingSavedId) return res.json({ success: true, alreadySaved: true, itemId: existingSavedId });

  // 서재에 저장
  let text;
  if (feed.type === 'language') {
    /* 검색·폴백용 텍스트도 뉘앙스/예문까지 보강 (렌더는 구조화 데이터 사용) */
    text = `[영어 배달 ${date}] ${feed.title}\n` + (feed.vocabEntries || []).map(e => {
      const parts = [`• ${e.expression}: ${e.meaning}`];
      if (e.nuance)         parts.push(`  뉘앙스: ${e.nuance}`);
      if (e.sourceSentence) parts.push(`  예문: ${e.sourceSentence}`);
      return parts.join('\n');
    }).join('\n');
  } else if (feed.type === 'humanities') {
    const parts = [`[인문학 배달 ${date}] ${feed.title}`];
    if (feed.summary)     parts.push(feed.summary);
    if (feed.lesson)      parts.push(`교훈: ${feed.lesson}`);
    if (feed.application) parts.push(`활용: ${feed.application}`);
    if (feed.meaning)     parts.push(`의미: ${feed.meaning}`);
    if (feed.story)       parts.push(`유래: ${feed.story}`);
    text = parts.filter(Boolean).join('\n');
  } else {
    text = `[시황 배달 ${date}] ${feed.title}\n${feed.summary}\n${feed.report || ''}`;
  }

  const now     = new Date();
  const newItem = {
    id:         uuidv4(),
    text:       text.slice(0, 2000),
    category:   feed.category || 'en',
    mode:       normalizeMode(req.body?.mode),   // 저장 당시 세션 모드 적재
    keywords:   [feed.subCategory, date].filter(Boolean).slice(0, 3),
    summary:    feed.summary || feed.title || '',
    classifier: 'daily-feed',
    source:     'daily-feed',
    type:       feed.type,
    originalUrl: '',
    date:       toDateStr(now),
    time:       toTimeStr(now),
    createdAt:  now.toISOString(),
    updatedAt:  now.toISOString(),
    insights:   [],
    feedData:   feed
  };

  /* 언어 피드: 구조화 필드를 top-level에도 적재 → 서재 상세가 배달과 동일 포맷으로 렌더 */
  if (feed.type === 'language') {
    newItem.vocabEntries   = feed.vocabEntries   || [];
    newItem.themeTitle     = feed.themeTitle     || '';
    newItem.themeTitleEn   = feed.themeTitleEn   || '';
    newItem.masterParagraph= feed.masterParagraph|| null;
    newItem.subCategory    = feed.subCategory    || '';
    /* 카드 제목은 '[영어 배달 날짜]' 접두 없이 테마/제목으로 깔끔하게 */
    newItem.title          = feed.themeTitle || feed.title || '오늘의 표현';
  }

  ItemsDB.insertItem(userId, newItem);

  // dailyFeeds에 유저별 저장 상태 기록
  if (!all[targetKey][subId].savedBy) all[targetKey][subId].savedBy = {};
  all[targetKey][subId].savedBy[userId] = newItem.id;
  writeDailyFeeds(all);

  console.log(`[피드저장] [${feed.category}] "${feed.title}" → ${newItem.id}`);
  res.status(201).json({ success: true, alreadySaved: false, itemId: newItem.id, item: newItem });
});

// ══════════════════════════════════════════════════
//  API — CRUD (기존 유지)
// ══════════════════════════════════════════════════

app.get('/api/items', (req, res) => {
  const { domain, category, shelf, limit = 100, sort = 'desc', search, mode } = req.query;

  /* ── 모드 격리(Isolation) + 유저 격리 ── : mode 파라미터가 오면 DB 단계에서 원천 분리.
     수험생 모드 조회 시 직장인 데이터는 쿼리 자체에서 배제(WHERE mode=?, 인덱스 활용). */
  let items = ItemsDB.getItemsByUser(req.userId, mode);

  // domain 필터 우선, 없으면 구형 category 파라미터 호환
  if (domain && domain !== 'all') {
    items = items.filter(i => getDomain(i) === domain);
  } else if (category && category !== 'all') {
    const mapped = CATEGORY_TO_DOMAIN[category] || category;
    items = items.filter(i => getDomain(i) === mapped);
  }
  if (shelf)    items = items.filter(i => getDomain(i) === shelf);
  if (req.query.starred === 'true') items = items.filter(i => i.starred === true);

  // 키워드 검색: 제목·요약·본문·키워드 모두 대상
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(i => {
      const m       = i.analysis || {};
      const title   = (m.title   || i.title   || '').toLowerCase();
      const summary = (m.summary || i.summary  || '').toLowerCase();
      const text    = (i.text    || '').toLowerCase();
      const kws     = (m.keywords || i.keywords || []).join(' ').toLowerCase();
      return title.includes(q) || summary.includes(q) || text.includes(q) || kws.includes(q);
    });
  }

  items.sort((a, b) => {
    const d = new Date(a.createdAt) - new Date(b.createdAt);
    return sort === 'asc' ? d : -d;
  });
  res.json({ success: true, total: items.length, items: items.slice(0, Number(limit)) });
});

/* ── 1년 전 오늘 — 지난해(들)의 같은 월·일 기록. /:id 보다 먼저 등록 ──
   GET /api/items/on-this-day?date=YYYY-MM-DD&mode=…  (date = 클라이언트의 오늘 — 서버 시간대와 무관하게)
   자동 배달 기록(daily_delivery)은 빼고, 내가 남긴 기록만. 해마다 묶어 가까운 해부터. */
app.get('/api/items/on-this-day', (req, res) => {
  const { date, mode } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) {
    return res.status(400).json({ success: false, error: '날짜 형식이 올바르지 않아요 (YYYY-MM-DD)' });
  }
  const year = Number(date.slice(0, 4)), md = date.slice(5);
  const keyOf = i => String(i.date || '').slice(0, 10) || (i.createdAt ? toDateStr(new Date(i.createdAt)) : '');
  const byYear = {};
  for (const i of ItemsDB.getItemsByUser(req.userId, mode)) {
    if (i.type === 'daily_delivery') continue;
    const k = keyOf(i);
    if (k.slice(5) !== md || Number(k.slice(0, 4)) >= year) continue;
    (byYear[k.slice(0, 4)] = byYear[k.slice(0, 4)] || []).push(i);
  }
  const years = Object.keys(byYear).sort().reverse().map(y => ({
    year: Number(y), ago: year - Number(y), date: `${y}-${md}`,
    items: byYear[y].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))),
  }));
  res.json({ success: true, years });
});

/* ── 라이프 서재 — /:id 보다 먼저 등록해야 'life'가 id로 잡히지 않음 ── */
app.get('/api/items/life', (req, res) => {
  try {
    const { mood, year } = req.query;
    let items = ItemsDB.getItemsByUser(req.userId).filter(i => i.contentType === 'life');
    if (mood) items = items.filter(i => i.life?.mood === mood);
    if (year && year !== 'all') {
      items = items.filter(i => {
        const d = new Date(i.life?.date || i.createdAt);
        return String(d.getFullYear()) === String(year);
      });
    }
    items.sort((a, b) => {
      const da  = new Date(a.life?.date || a.createdAt);
      const db2 = new Date(b.life?.date || b.createdAt);
      return db2 - da;
    });
    res.json({ success: true, items });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

/* ── 사진 EXIF GPS 역지오코딩 (위도·경도 → 한국어 "도시, 나라" · 수정 가능) ── */
const _geoRevCache = new Map();
const _FALLBACK_CITIES = [
  { name: '서울, 대한민국', lat: 37.5665, lon: 126.9780 },
  { name: '부산, 대한민국', lat: 35.1796, lon: 129.0756 },
  { name: '제주, 대한민국', lat: 33.4996, lon: 126.5312 },
  { name: '인천, 대한민국', lat: 37.4563, lon: 126.7052 },
  { name: '대구, 대한민국', lat: 35.8714, lon: 128.6014 },
  { name: '대전, 대한민국', lat: 36.3504, lon: 127.3845 },
  { name: '광주, 대한민국', lat: 35.1595, lon: 126.8526 },
  { name: '경주, 대한민국', lat: 35.8562, lon: 129.2247 },
  { name: '강릉, 대한민국', lat: 37.7519, lon: 128.8761 },
  { name: '도쿄, 일본',     lat: 35.6762, lon: 139.6503 },
  { name: '교토, 일본',     lat: 35.0116, lon: 135.7681 },
  { name: '오사카, 일본',   lat: 34.6937, lon: 135.5023 },
  { name: '후쿠오카, 일본', lat: 33.5902, lon: 130.4017 },
  { name: '삿포로, 일본',   lat: 43.0618, lon: 141.3545 },
  { name: '이스탄불, 튀르키예', lat: 41.0082, lon: 28.9784 },
  { name: '앙카라, 튀르키예',   lat: 39.9334, lon: 32.8597 },
  { name: '이즈미르, 튀르키예', lat: 38.4237, lon: 27.1428 },
  { name: '안탈리아, 튀르키예', lat: 36.8969, lon: 30.7133 },
  { name: '카파도키아, 튀르키예', lat: 38.6431, lon: 34.8289 },
  { name: '파리, 프랑스',   lat: 48.8566, lon: 2.3522 },
  { name: '런던, 영국',     lat: 51.5072, lon: -0.1276 },
  { name: '로마, 이탈리아', lat: 41.9028, lon: 12.4964 },
  { name: '베네치아, 이탈리아', lat: 45.4408, lon: 12.3155 },
  { name: '아테네, 그리스', lat: 37.9838, lon: 23.7275 },
  { name: '뉴욕, 미국',     lat: 40.7128, lon: -74.0060 },
  { name: '로스앤젤레스, 미국', lat: 34.0522, lon: -118.2437 },
  { name: '샌프란시스코, 미국', lat: 37.7749, lon: -122.4194 },
  { name: '싱가포르',       lat: 1.3521,  lon: 103.8198 },
  { name: '방콕, 태국',     lat: 13.7563, lon: 100.5018 },
  { name: '타이베이, 대만', lat: 25.0330, lon: 121.5654 },
  { name: '시드니, 호주',   lat: -33.8688, lon: 151.2093 },
];

function _fallbackNearestCity(lat, lon) {
  let best = null, bestD = 9999;
  for (const c of _FALLBACK_CITIES) {
    const d = Math.hypot(c.lat - lat, c.lon - lon);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best && bestD <= 1.2 ? best.name : '';
}

app.get('/api/geo/reverse', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ success: false, error: '올바른 위도·경도가 필요해요' });
  }
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  if (_geoRevCache.has(key)) {
    return res.json({ success: true, location: _geoRevCache.get(key), cached: true });
  }
  let place = '';
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4500);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=ko&zoom=14`;
    const r = await fetch(url, {
      signal: ctl.signal,
      headers: { 'User-Agent': 'SJ-Archive-Mobile/1.0 (personal-diary)' },
    });
    clearTimeout(timer);
    if (r.ok) {
      const j = await r.json();
      const a = j?.address || {};
      const city = a.city || a.town || a.county || a.state || a.province || '';
      const sub  = a.borough || a.suburb || a.city_district || a.quarter || a.neighbourhood || '';
      const country = a.country || '';
      const cc = String(a.country_code || '').toLowerCase();
      if (cc === 'kr') {
        const parts = [city, sub].filter((v, idx, arr) => v && arr.indexOf(v) === idx);
        place = parts.join(' ') || country;
      } else {
        const local = city || sub || a.state || '';
        place = [local, country].filter((v, idx, arr) => v && arr.indexOf(v) === idx).join(', ');
      }
    }
  } catch { /* 외부 네트워크 타임아웃 시 내장 주요 도시 폴백 */ }
  if (!place) place = _fallbackNearestCity(lat, lon);
  if (place) {
    if (_geoRevCache.size > 500) _geoRevCache.clear();
    _geoRevCache.set(key, place);
  }
  res.json({ success: true, location: place });
});

app.post('/api/items/life', upload.array('photos', 10), (req, res) => {
  try {
    const { text, mood, location, weather, date, time, privacy } = req.body;
    if (!text && (!req.files || !req.files.length)) {
      return res.status(400).json({ success: false, error: '사진이나 텍스트 중 하나는 필요합니다' });
    }
    const photoUrls = (req.files || []).map(f => `/uploads/${f.filename}`);
    const cleanTime = (typeof time === 'string' && /^\d{2}:\d{2}$/.test(time.trim())) ? time.trim() : '';
    const lifeDate  = date ? new Date(`${date}T${cleanTime || '00:00'}:00`) : new Date();
    const item = {
      id:          uuidv4(),
      title:       (text || '').slice(0, 50) || '라이프 기록',
      text:        text || '',
      category:    'life',
      contentType: 'life',
      mode:        'PROFESSIONAL',
      createdAt:   new Date().toISOString(),
      date:        toDateStr(lifeDate),
      life: {
        mood:     mood     || '',
        location: location || '',
        weather:  weather  || '',
        time:     cleanTime,
        photos:   photoUrls,
        privacy:  privacy  || 'private',
        date:     lifeDate.toISOString(),
      },
    };
    ItemsDB.insertItem(req.userId, item);
    res.json({ success: true, item });
  } catch (e) {
    res.status(500).json({ success: false, error: '라이프 기록 저장 실패: ' + e.message });
  }
});

/* ── 읽은 책(12-06) — AI 분석 없이 바로 저장. 백과사전 내 서재 › 읽은 책, 내 생각 = 내 언어.
   설계: docs/gemini/일기와_책_UX_설계안.md §4 ── */
app.post('/api/items/book', upload.array('photos', 3), (req, res) => {
  const files = req.files || [];
  const drop = () => files.forEach(f => fs.unlink(f.path, () => {}));   // 거절할 때 올라온 사진은 지운다
  try {
    const s = v => (typeof v === 'string' ? v.trim() : '');
    const title = s(req.body.title), author = s(req.body.author), thought = s(req.body.thought);
    const kind = EncyLib.WORK_KINDS[s(req.body.kind)] ? s(req.body.kind) : 'book';   /* 작품 · 감상: book|movie|exhibit|media, 모르면 책 */
    if (!title)   { drop(); return res.status(400).json({ success: false, error: '제목을 적어 주세요.' }); }
    if (!thought) { drop(); return res.status(400).json({ success: false, error: '인상 깊은 문장이나 내 생각을 한 줄 적어 주세요.' }); }
    if (title.length > 120 || author.length > 80 || thought.length > 4000) {
      drop(); return res.status(400).json({ success: false, error: '글이 너무 길어요. 제목은 120자, 만든 이는 80자, 생각은 4000자까지예요.' });
    }
    const item = {
      id:          uuidv4(),
      title,
      text:        thought,
      summary:     author ? EncyLib.WORK_KINDS[kind].by(author) : '',
      myInsight:   thought,
      category:    'book',
      contentType: 'book',
      domain:      'arts',
      mode:        MODE_PRO,
      createdAt:   new Date().toISOString(),
      date:        toDateStr(new Date()),
      book: { kind, author, photos: files.map(f => `/uploads/${f.filename}`) },
    };
    ItemsDB.insertItem(req.userId, item);
    res.status(201).json({ success: true, item });
  } catch (e) {
    drop();
    res.status(500).json({ success: false, error: '읽은 책을 남기지 못했어요: ' + e.message });
  }
});

app.get('/api/items/:id', (req, res) => {
  const item = ItemsDB.getItemByIdForUser(req.userId, req.params.id);
  if (!item) return res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });
  res.json({ success: true, item });
});

app.post('/api/items', async (req, res) => {
  const body = req.body || {};
  let rawText = body.text || body.content || body.note || '';
  if (body.url && !rawText.includes(body.url)) rawText = [rawText, body.url].filter(Boolean).join('\n');
  rawText = rawText.trim();
  if (!rawText) return res.status(400).json({ success: false, error: '텍스트가 비어 있습니다.' });

  const source         = body.source || body.origin || 'manual';
  const manualCategory = body.category || body.manualCategory || null;
  const extraTags      = Array.isArray(body.tags) ? body.tags : [];
  const sessionMode    = normalizeMode(body.mode);   // 현재 세션 모드 인터셉트 → 강제 적재
  /* 저장하면서 함께 적은 "내 생각"(연대기 웹의 기록하기) — 빈 값이면 필드를 만들지 않는다 */
  const myInsight      = typeof body.myInsight === 'string' && body.myInsight.trim() ? body.myInsight.trim().slice(0, 4000) : undefined;

  // ── YouTube URL 전용 처리 ──
  const ytUrl = extractYouTubeUrl(rawText);
  if (ytUrl) {
    console.log(`[YouTube] URL 감지: ${ytUrl}`);
    const oembed      = await fetchYouTubeOEmbed(ytUrl);
    const rawTitle    = oembed?.title         || '제목 없음';
    const thumbnail   = oembed?.thumbnail_url || '';
    const channelName = oembed?.author_name   || '';
    console.log(`[YouTube] oEmbed: "${rawTitle}" / ${channelName}`);

    const aiResult = await generateYouTubeAnalysis(rawTitle, channelName);
    const analysis = {
      title   : aiResult?.title    || rawTitle,
      summary : aiResult?.summary  || `"${rawTitle}" — ${channelName || 'YouTube'} 영상`,
      keywords: aiResult?.keywords || []
    };

    const now     = new Date();
    const clientTs = body.createdAt && !isNaN(Date.parse(body.createdAt)) ? body.createdAt : now.toISOString();
    const newItem = {
      id         : uuidv4(),
      type       : 'youtube',
      text       : rawText,
      category   : 'youtube',
      source     : ytUrl,
      title      : rawTitle,
      thumbnail,
      channelName,
      keywords   : [...analysis.keywords, ...extraTags].slice(0, 6),
      summary    : analysis.summary,
      analysis,
      classifier : oembed ? 'youtube-oembed' : 'youtube-rules',
      mode       : sessionMode,
      date       : toDateStr(now),
      time       : toTimeStr(now),
      createdAt  : clientTs,
      updatedAt  : now.toISOString(),
      insights   : [],
      ...(myInsight ? { myInsight } : {})
    };

    ItemsDB.insertItem(req.userId, newItem);
    console.log(`[저장] [youtube] "${rawTitle}" (${sessionMode})`);
    return res.status(201).json({ success: true, item: newItem });
  }

  // ── 배달 카드 낱개 영어 표현 저장 — vocabEntries 구조 그대로 보존 ──
  // (일반 텍스트로 평탄화하면 dialogue 등이 사라져 서재 상세가 배달보다 빈약해짐 →
  //  /api/daily-feed/:date/:subId/save와 동일한 shape로 저장해 서재도 동일한 풍부한 렌더 사용)
  if (body.type === 'language' && Array.isArray(body.vocabEntries) && body.vocabEntries.length) {
    const entry     = body.vocabEntries[0];
    const now2      = new Date();
    const clientTs2 = body.createdAt && !isNaN(Date.parse(body.createdAt)) ? body.createdAt : now2.toISOString();
    const newItem   = {
      id:          uuidv4(),
      text:        rawText,
      title:       entry.expression || '오늘의 표현',
      category:    manualCategory || 'en',
      domain:      'language',
      mode:        sessionMode,
      keywords:    [entry.expression, body.subCategory].filter(Boolean).slice(0, 3),
      summary:     entry.meaning || '',
      classifier:  'daily-feed-entry',
      source,
      type:        'language',
      vocabEntries: body.vocabEntries,
      packContext: _packContextFor(entry),   // 이 표현이 나온 팩의 글 — 문맥째 복습
      subCategory: body.subCategory || '',
      date:        toDateStr(now2),
      time:        toTimeStr(now2),
      createdAt:   clientTs2,
      updatedAt:   now2.toISOString(),
      insights:    []
    };
    ItemsDB.insertItem(req.userId, newItem);
    console.log(`[저장] [language] "${entry.expression}" (${sessionMode})`);
    return res.status(201).json({ success: true, item: newItem });
  }

  // ── 일반 텍스트 처리 ──
  const now      = new Date();
  const clientTs = body.createdAt && !isNaN(Date.parse(body.createdAt)) ? body.createdAt : now.toISOString();
  const c        = await classify(rawText, manualCategory);
  const domain   = c.domain || CATEGORY_TO_DOMAIN[c.category] || 'business';

  const newItem = {
    id        : uuidv4(),
    text      : rawText,
    domain,
    category  : domain,         // 하위 호환
    tags      : body.tags || [],
    keywords  : [...c.keywords, ...extraTags].slice(0, 6),
    summary   : c.summary,
    classifier: c.classifier,
    source,
    mode      : sessionMode,
    date      : toDateStr(now),
    time      : toTimeStr(now),
    createdAt : clientTs,
    updatedAt : now.toISOString(),
    insights  : [],
    ...(myInsight ? { myInsight } : {})
  };

  ItemsDB.insertItem(req.userId, newItem);
  console.log(`[저장] [${newItem.category}] "${rawText.slice(0,60)}" (${sessionMode})`);

  res.status(201).json({ success: true, item: newItem });
});

app.patch('/api/items/:id', (req, res) => {
  const item = ItemsDB.getItemByIdForUser(req.userId, req.params.id);
  if (!item) return res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });
  const allowed = ['domain', 'tags', 'category', 'keywords', 'summary', 'source', 'text', 'myInsight', 'starred', 'reviewAt', 'reviewCount', 'reviewEase', 'wrongAnswer', 'userCategoryId', 'categoryConfirmed', 'contentType'];
  /* wrongAnswerMemo 편의 필드 — wrongAnswer.memo 에 저장 */
  if (req.body.wrongAnswerMemo !== undefined && item.wrongAnswer) {
    item.wrongAnswer = { ...item.wrongAnswer, memo: req.body.wrongAnswerMemo };
  }
  allowed.forEach(k => { if (req.body[k] !== undefined) item[k] = req.body[k]; });
  /* 라이프 기록은 제목을 본문 앞부분에서 만든다 — 나중에 글을 채워 넣어도
     카드 제목이 '라이프 기록'으로 남아 있으면 연대기에서 무엇이었는지 알 수 없다. */
  if (item.contentType === 'life' && req.body.text !== undefined && req.body.title === undefined) {
    item.title = String(req.body.text).slice(0, 50) || '라이프 기록';
  }
  // domain 변경 시 category·shelf 자동 동기화 (updateItemForUser 내부에서도 처리)
  item.updatedAt = new Date().toISOString();
  ItemsDB.updateItemForUser(req.userId, item);
  res.json({ success: true, item });
});

// ══════════════════════════════════════════════════
//  API — 스페이스드 리피티션 (SM-2 간소화)
// ══════════════════════════════════════════════════

function calcNextReview(ease, count, quality) {
  if (quality < 3) return { interval: 1, ease };
  const newEase = Math.max(1.3, ease + 0.1 - (5 - quality) * 0.18);
  const interval = count === 0 ? 1 : count === 1 ? 6 : Math.round(count * newEase);
  return { interval, ease: newEase };
}

app.patch('/api/items/:id/review', (req, res) => {
  const item = ItemsDB.getItemByIdForUser(req.userId, req.params.id);
  if (!item) return res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });

  const quality    = Number(req.body.quality) || 3;
  const ease       = item.reviewEase   || 2.5;
  const count      = (item.reviewCount || 0) + 1;
  const { interval, ease: newEase } = calcNextReview(ease, count, quality);

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  item.reviewCount = count;
  item.reviewEase  = newEase;
  item.reviewAt    = nextDate.toISOString();
  item.updatedAt   = new Date().toISOString();
  ItemsDB.updateItemForUser(req.userId, item);

  res.json({ success: true, item, nextReviewAt: item.reviewAt, intervalDays: interval });
});

// ══════════════════════════════════════════════════
//  Quiz DB — 사전 생성 퀴즈 로더 (AI 호출 비용 0원)
// ══════════════════════════════════════════════════

let _qdb = null;

function loadQuizDB() {
  if (_qdb) return _qdb;
  const dbDir = path.join(__dirname, 'data', 'quiz_db');
  const pool  = [];
  try {
    if (!fs.existsSync(dbDir)) { _qdb = pool; return pool; }
    for (const f of fs.readdirSync(dbDir).filter(f => f.endsWith('.json'))) {
      try {
        const raw  = JSON.parse(fs.readFileSync(path.join(dbDir, f), 'utf8'));
        const list = Array.isArray(raw.quiz) ? raw.quiz : [];
        pool.push(...list);
      } catch {}
    }
  } catch {}
  console.log(`[QuizDB] ${pool.length}개 퀴즈 로드`);
  _qdb = pool;
  return pool;
}

// ══════════════════════════════════════════════════
//  API — AI 퀴즈 생성 (DB-First, 비용 0원)
// ══════════════════════════════════════════════════

app.post('/api/quiz/generate', async (req, res) => {
  const { category = 'all', count = 5 } = req.body || {};

  const excludeIds = Array.isArray(req.body.excludeIds) ? req.body.excludeIds : [];

  // DB-First: quiz_db에서 먼저 시도
  let pool = loadQuizDB();
  if (category !== 'all') pool = pool.filter(q => q.category === category);

  if (pool.length > 0) {
    // 이미 본 문제 제외 — 전부 봤으면 seen 무시하고 새 라운드
    const fresh = pool.filter(q => !excludeIds.includes(q.id));
    const src   = fresh.length >= count ? fresh : pool;
    const shuffled = [...src];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const result = shuffled.slice(0, Math.min(count, shuffled.length));
    return res.json({ success: true, quiz: result, newRound: fresh.length < count });
  }

  // 폴백: 저장된 항목으로 Claude API 생성
  let items = ItemsDB.getItemsByUser(req.userId).filter(i => i.type !== 'daily_delivery');
  if (category !== 'all') items = items.filter(i => i.category === category);
  if (!items.length) return res.status(400).json({ success: false, error: '퀴즈를 만들 항목이 없습니다.' });

  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  const selected = items.slice(0, Math.min(count, items.length, 10));

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ success: false, error: 'ANTHROPIC_API_KEY 미설정' });
  }

  try {
    const quizItems = [];
    for (const item of selected) {
      const m     = item.analysis || {};
      const title = m.title || item.title || '';
      const text  = (m.summary || item.summary || item.text || '').slice(0, 400);
      if (!title && !text) continue;

      const raw = await callClaude({
        maxTokens: 300,
        system: '사용자의 저장된 지식 카드로 4지선다 퀴즈를 1개 만드세요. 반드시 JSON만 출력하세요.',
        messages: [{
          role: 'user',
          content: `지식: "${title}"\n내용: ${text}\n\n아래 JSON만 출력:\n{"question":"...","options":["A.","B.","C.","D."],"answer":"A","explanation":"..."}`
        }]
      });
      const parsed = safeParseJSON(raw);
      if (parsed?.question && parsed?.options?.length === 4) {
        quizItems.push({ ...parsed, itemId: item.id, category: item.category });
      }
    }
    if (!quizItems.length) return res.status(500).json({ success: false, error: '퀴즈 생성 실패' });
    res.json({ success: true, quiz: quizItems });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.delete('/api/items/:id', (req, res) => {
  const deleted = ItemsDB.deleteItemForUser(req.userId, req.params.id);
  if (!deleted) return res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });
  res.json({ success: true });
});

// ══════════════════════════════════════════════════
//  API — AI 기간별 학습 요약 (복습 대시보드)
// ══════════════════════════════════════════════════

/**
 * POST /api/summary
 * Body: { period, categories }
 *
 * period:
 *   'today'   → 오늘
 *   '3days'   → 최근 3일
 *   '1week'   → 지난 7일 (기본)
 *   '1month'  → 이번 달 전체
 *
 * categories: [] = 전체, ['en','economy'] = 해당 카테고리만
 *
 * 응답: { success, report, keywords[], itemCount, period, categories }
 */
app.post('/api/summary', async (req, res) => {
  const { period = '1week', categories = [] } = req.body || {};

  // ── 날짜 범위 계산 ──
  const now   = new Date();
  const today = toDateStr(now);

  function dateBefore(days) {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    return toDateStr(d);
  }

  let fromDate;
  if (period === 'today') {
    fromDate = today;
  } else if (period === '3days') {
    fromDate = dateBefore(2);
  } else if (period === '1week') {
    fromDate = dateBefore(6);
  } else if (period === '1month') {
    // 이번 달 1일
    fromDate = `${today.slice(0, 7)}-01`;
  } else {
    fromDate = dateBefore(6);
  }

  // ── 데이터 필터링 ──
  let items = ItemsDB.getItemsByUser(req.userId);

  // 날짜 필터
  items = items.filter(i => i.date && i.date >= fromDate && i.date <= today);

  // 카테고리 필터 (빈 배열 = 전체)
  const cats = Array.isArray(categories) ? categories.filter(Boolean) : [];
  if (cats.length > 0) {
    items = items.filter(i => cats.includes(i.category));
  }

  const itemCount = items.length;
  console.log(`[요약API] 기간=${period}(${fromDate}~${today}), 카테고리=${cats.join(',') || '전체'}, 항목수=${itemCount}`);

  // ── 항목이 없을 때 ──
  if (itemCount === 0) {
    return res.json({
      success:    true,
      period,
      categories: cats,
      itemCount:  0,
      report:     '해당 기간에 기록된 지식 항목이 없습니다. 더 많은 지식을 아카이빙해보세요!',
      keywords:   []
    });
  }

  // ── AI 없을 때 목업 요약 ──
  if (!process.env.GEMINI_API_KEY) {
    const mock = generateMockSummary(items, period, cats);
    return res.json({ success: true, period, categories: cats, itemCount, ...mock });
  }

  // ── Gemini 프롬프트 구성 ──
  const corpus = items.slice(0, 80).map((i, idx) => {
    const cat     = i.category || 'inbox';
    const title   = i.title   || i.text?.slice(0, 80) || '';
    const summary = i.summary || i.aiSummary?.slice(0, 200) || i.text?.slice(0, 200) || '';
    const kws     = (i.keywords || []).slice(0, 3).join(', ');
    return `[${idx + 1}] [${cat}] ${title}${summary ? ' — ' + summary : ''}${kws ? ' (키워드: ' + kws + ')' : ''}`;
  }).join('\n');

  const catLabel = cats.length === 0 ? '전체 분야'
    : cats.map(c => ({ en:'English', history:'History', economy:'Economy', youtube:'YouTube', inbox:'임시서랍' }[c] || c)).join(', ');

  const periodLabel = { today:'오늘', '3days':'최근 3일', '1week':'지난 1주일', '1month':'이번 달 전체' }[period] || period;

  const prompt = `당신은 유저의 개인 학습 비서입니다.
아래는 유저 "성재"가 ${periodLabel} 동안 아카이빙한 지식 목록(${itemCount}개, 분야: ${catLabel})입니다.

---
${corpus}
---

다음 형식으로 한국어 학습 브리핑을 작성해주세요:

[종합 리포트 3줄]
• 이 기간 가장 두드러진 학습 패턴 1줄
• 핵심 개념 또는 키워드 연결 1줄
• 앞으로의 학습 방향 제안 1줄

[핵심 키워드/영어 표현 Top 5]
최근 학습에서 가장 중요한 키워드나 영어 표현 5개를 쉼표로 나열

JSON 형식으로 출력:
{
  "report": "• 리포트 줄1\\n• 리포트 줄2\\n• 리포트 줄3",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"]
}`;

  try {
    const raw = await callGemini(prompt, 600);
    const parsed = safeParseJSON(raw);

    if (parsed?.report) {
      return res.json({
        success:    true,
        period,
        categories: cats,
        itemCount,
        report:     parsed.report,
        keywords:   Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 5) : []
      });
    }

    // JSON 파싱 실패 → 원문 그대로 반환
    return res.json({
      success:    true,
      period,
      categories: cats,
      itemCount,
      report:     raw?.slice(0, 800) || '요약 생성에 실패했습니다.',
      keywords:   []
    });

  } catch (e) {
    console.error('[요약API] Gemini 호출 실패:', e.message);
    // 폴백: 목업 요약
    const mock = generateMockSummary(items, period, cats);
    return res.json({ success: true, period, categories: cats, itemCount, ...mock });
  }
});

/**
 * Gemini API 없을 때의 목업 요약 생성기
 */
function generateMockSummary(items, period, cats) {
  const catCounts = {};
  items.forEach(i => { catCounts[i.category] = (catCounts[i.category] || 0) + 1; });
  const topCat   = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];
  const topLabel = topCat
    ? ({ en:'영어(English)', history:'역사(History)', economy:'경제(Economy)', youtube:'YouTube', inbox:'임시서랍' }[topCat[0]] || topCat[0])
    : '다양한 분야';

  const keywords = items
    .flatMap(i => i.keywords || [])
    .filter(Boolean)
    .slice(0, 5);

  const report = `• ${topLabel} 분야에 가장 많은 지식(${topCat?.[1] || 0}개)을 기록했습니다.\n`
               + `• 총 ${items.length}개의 지식 항목을 아카이빙하며 꾸준한 학습 루틴을 유지하고 있습니다.\n`
               + `• 다음 단계: 저장된 지식을 복습하고 나만의 인사이트를 추가해보세요.`;

  return { report, keywords: keywords.length ? keywords : ['학습', '아카이브', '지식', '복습', '성장'] };
}

// ══════════════════════════════════════════════════
//  Gemini 멀티모달 이미지 분석 함수
// ══════════════════════════════════════════════════

/**
 * callGeminiWithImage
 * imageBuffer : Buffer (파일 읽기 결과)
 * mimeType    : 'image/jpeg' | 'image/png' | 'image/webp' 등
 * userHint    : 유저가 입력한 메모/질문 (선택)
 * maxTokens   : 출력 최대 토큰
 */
async function callGeminiWithImage(imageBuffer, mimeType, userHint = '', maxTokens = 2000) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash'
  });

  const hintSection = userHint
    ? `\n\n[유저 메모 / 특별 요청]\n"${userHint}"\n위 요청을 최우선으로 반영하여 분석해 주세요.`
    : '';

  const prompt = `당신은 천재적인 지식 가이드입니다.
제공된 이미지 속 시각 자료(텍스트, 도표, 수식, 사진 등)를 정밀하게 분석하세요.${hintSection}

반드시 아래 JSON 형식으로만 출력하세요 (마크다운 코드블록 없이 순수 JSON):
{
  "title": "이 이미지를 한 문장으로 정의하는 제목 (최대 30자)",
  "summary": "사진이 담고 있는 핵심 내용 한 줄 정의",
  "concepts": [
    {"term": "개념 이름", "desc": "이 개념의 설명 (2~3문장)"},
    {"term": "개념 이름2", "desc": "설명"},
    {"term": "개념 이름3", "desc": "설명"}
  ],
  "steps": [
    "Step 1: 논리적인 단계별 풀이 또는 해석 첫 번째",
    "Step 2: 두 번째",
    "Step 3: 세 번째"
  ],
  "fullAnalysis": "전체 분석 결과를 친절하고 상세하게 마크다운 형식으로 작성"
}`;

  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType
    }
  };

  const result = await model.generateContent([imagePart, prompt]);
  return result.response.text();
}

/**
 * 이미지 분석 목업 (Gemini API 키 없을 때)
 */
function generateMockImageAnalysis(filename, userHint) {
  return {
    title:       '이미지 분석 결과',
    summary:     '(Gemini API 키 미설정) 실제 분석을 위해 .env에 GEMINI_API_KEY를 입력하세요.',
    concepts:    [{ term: '분석 대기', desc: 'Gemini API 키가 설정되면 자동으로 개념이 추출됩니다.' }],
    steps:       ['Gemini API 키를 .env 파일에 설정하세요.', '서버를 재시작한 후 다시 시도하세요.'],
    fullAnalysis: userHint ? `유저 질문: "${userHint}"\n\nGemini API 키를 설정하면 정확한 분석이 제공됩니다.` : ''
  };
}

// ══════════════════════════════════════════════════
//  API — 이미지 업로드 & 멀티모달 분석
// ══════════════════════════════════════════════════

/**
 * POST /api/summarize-library
 * body: { startDate: "YYYY-MM-DD", endDate: "YYYY-MM-DD" }
 * 서재에 저장된 지식을 기간 필터 후 AI로 요약 리포트 생성
 */
app.post('/api/summarize-library', async (req, res) => {
  const { startDate, endDate } = req.body || {};
  if (!startDate || !endDate) {
    return res.status(400).json({ success: false, error: '시작일/종료일이 필요합니다.' });
  }
  /* 날짜 형식·순서 서버측 검증 (클라이언트 우회 호출 방어) */
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate)) {
    return res.status(400).json({ success: false, error: '날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)' });
  }
  if (startDate > endDate) {
    return res.status(400).json({ success: false, error: '시작일이 종료일보다 늦을 수 없습니다.' });
  }

  let items = ItemsDB.getItemsByUser(req.userId);
  items = items.filter(i => {
    const d = (i.createdAt || i.savedAt || i.date || '').slice(0, 10);
    return d >= startDate && d <= endDate;
  });

  const itemCount = items.length;
  console.log(`[서재요약API] ${startDate}~${endDate}, 항목=${itemCount}`);

  if (itemCount === 0) {
    return res.json({
      success  : true,
      itemCount: 0,
      report   : '해당 기간에 저장된 지식이 없습니다. 더 많은 지식을 서재에 저장해보세요!',
      keywords : []
    });
  }

  const corpus = items.slice(0, 80).map((item, idx) => {
    const m       = item.analysis || {};
    const title   = m.title   || item.title   || '';
    const summary = (m.summary || item.summary || item.text || '').slice(0, 200);
    const kws     = (m.keywords || item.keywords || []).slice(0, 3).join(', ');
    return `[${idx + 1}] ${title}${summary ? ' — ' + summary : ''}${kws ? ' (키워드: ' + kws + ')' : ''}`;
  }).join('\n');

  const prompt = `당신은 유저의 개인 학습 비서입니다.
아래는 유저가 ${startDate} ~ ${endDate} 기간 동안 서재에 저장한 지식 목록(${itemCount}개)입니다.

---
${corpus}
---

직장인에게 도움이 되는 관점에서 아래 형식의 한국어 마크다운 리포트를 작성해주세요:

• 이 기간 학습의 핵심 패턴 1줄
• 가장 중요한 인사이트 1~2줄
• 실무에 바로 쓸 수 있는 제안 1줄

[핵심 키워드 Top 5]: 가장 중요한 키워드나 표현 5개를 쉼표로 나열

JSON 형식으로만 출력:
{
  "report": "• 핵심 패턴\\n• 인사이트\\n• 실무 제안",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"]
}`;

  try {
    const raw    = await callAI(prompt, 600);
    const parsed = raw ? safeParseJSON(raw) : null;

    if (parsed?.report) {
      return res.json({
        success  : true,
        itemCount,
        report   : parsed.report,
        keywords : Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 5) : []
      });
    }

    return res.json({
      success  : true,
      itemCount,
      report   : raw?.slice(0, 800) || '요약 생성에 실패했습니다.',
      keywords : []
    });

  } catch (e) {
    console.error('[서재요약API] AI 호출 실패:', e.message);
    /* 폴백: 목업 */
    const topTitles = items.slice(0, 3).map(i => (i.analysis?.title || i.title || '').slice(0, 30)).filter(Boolean);
    return res.json({
      success  : true,
      itemCount,
      report   : `• 총 ${itemCount}개의 지식을 이 기간에 서재에 저장했습니다.\n• 주요 주제: ${topTitles.join(', ') || '다양한 분야'}\n• 저장된 지식을 주기적으로 복습해 장기 기억으로 전환해보세요.`,
      keywords : []
    });
  }
});

/**
 * POST /api/analyze-image
 * Content-Type: multipart/form-data
 * Field: image (File), memo (string, optional)
 *
 * 처리 흐름:
 *   1. multer로 이미지 임시 저장
 *   2. 영구 파일명으로 rename (uploads/UUID.ext)
 *   3. Gemini 멀티모달 API 호출
 *   4. JSON 파싱 → archive.json에 type:'image_analysis'로 저장
 *   5. 임시 파일 정리 (multer dest의 무작위 파일명 제거)
 *   6. 결과 반환
 */
const IMG_EXT_MAP = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
  'image/gif': '.gif',  'image/heic': '.heic', 'image/heif': '.heif'
};
/* multer 임시 업로드 → 영구 경로 이동 → [{ url, path, mimeType }] */
function persistUploads(files) {
  return files.map(f => {
    const ext       = IMG_EXT_MAP[f.mimetype] || '.jpg';
    const fileName  = `${uuidv4()}${ext}`;
    const finalPath = path.join(UPLOADS_DIR, fileName);
    fs.renameSync(f.path, finalPath);
    return { url: `/uploads/${fileName}`, path: finalPath, mimeType: f.mimetype };
  });
}

app.post('/api/analyze-image', upload.array('image', 10), async (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({ success: false, error: '이미지 파일이 없습니다.' });
  }

  const userHint = (req.body.memo || '').trim();

  let stored = [];
  try {
    stored = persistUploads(files);
    console.log(`[이미지분석] ${stored.length}장 저장`);

    /* 첫 장을 분석한다(수험생 '사진마다 오답 1건' 흐름은 12-06에 걷어냄) */
    const s0 = stored[0];
    let analysisResult;
    if (!process.env.GEMINI_API_KEY) {
      analysisResult = generateMockImageAnalysis(path.basename(s0.url), userHint);
    } else {
      const rawText = await callGeminiWithImage(fs.readFileSync(s0.path), s0.mimeType, userHint);
      const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const parsed  = safeParseJSON(cleaned);
      analysisResult = (parsed && parsed.title) ? parsed
        : { title: '사진 분석 결과', summary: rawText.slice(0, 100), concepts: [], steps: [], fullAnalysis: rawText };
    }
    const now = new Date();
    const newItem = {
      id: uuidv4(), type: 'image_analysis', category: 'inbox', mode: MODE_PRO,
      title: analysisResult.title || '사진 분석 결과',
      text: analysisResult.summary || '', summary: analysisResult.summary || '',
      aiSummary: analysisResult.fullAnalysis || '',
      concepts: analysisResult.concepts || [], steps: analysisResult.steps || [],
      imageUrl: s0.url, thumbnailUrl: s0.url, userHint,
      keywords: (analysisResult.concepts || []).slice(0, 3).map(c => c.term || ''),
      classifier: 'gemini-vision', source: 'image-upload',
      date: toDateStr(now), time: toTimeStr(now),
      createdAt: now.toISOString(), updatedAt: now.toISOString(), insights: []
    };
    ItemsDB.insertItem(req.userId, newItem);
    return res.status(201).json({ success: true, item: newItem, analysis: analysisResult });

  } catch (e) {
    console.error('[이미지분석] 실패:', e.message);
    stored.forEach(s => { try { if (fs.existsSync(s.path)) fs.unlinkSync(s.path); } catch {} });
    files.forEach(f  => { try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch {} });
    return res.status(500).json({ success: false, error: e.message });
  }
});

// ══════════════════════════════════════════════════
//  카테고리 API
// ══════════════════════════════════════════════════

app.get('/api/categories', (req, res) => {
  try {
    res.json(CategoriesDB.getCategoriesForUser(req.userId));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/categories', (req, res) => {
  const { name, emoji, color } = req.body;
  if (!name) return res.status(400).json({ error: '이름을 입력해주세요' });
  try {
    const existing = CategoriesDB.getCategoriesForUser(req.userId);
    const nextOrd  = existing.reduce((m, c) => Math.max(m, Number(c.sort_order) || 0), 0) + 1;
    const newCat   = CategoriesDB.insertCategory(req.userId, { name, emoji, color, sortOrder: nextOrd, modes: 'both' });
    res.json(newCat);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/categories/:id', (req, res) => {
  const { name, emoji, color, sort_order } = req.body;
  try {
    const fields = {};
    if (name !== undefined)       fields.name = name;
    if (emoji !== undefined)      fields.emoji = emoji;
    if (color !== undefined)      fields.color = color;
    if (sort_order !== undefined) fields.sort_order = sort_order;
    if (!Object.keys(fields).length) return res.status(400).json({ error: '수정할 필드가 없습니다' });
    const ok = CategoriesDB.updateCategoryForUser(req.userId, req.params.id, fields);
    if (!ok) return res.status(404).json({ error: '카테고리를 찾을 수 없습니다' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/categories/:id', (req, res) => {
  try {
    /* 포함 아이템의 userCategoryId를 null로 초기화 (본인 소유 아이템만) */
    const affected = ItemsDB.getItemsByUser(req.userId).filter(i => String(i.userCategoryId) === req.params.id);
    for (const item of affected) {
      item.userCategoryId     = null;
      item.categoryConfirmed  = false;
      item.updatedAt          = new Date().toISOString();
      ItemsDB.updateItemForUser(req.userId, item);
    }
    const ok = CategoriesDB.deleteCategoryForUser(req.userId, req.params.id);
    if (!ok) return res.status(404).json({ error: '카테고리를 찾을 수 없습니다' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ══════════════════════════════════════════════════
//  결산 API
// ══════════════════════════════════════════════════

app.get('/api/summary/:type/:period', async (req, res) => {
  const { type, period } = req.params;
  /* 모드 + 유저 격리 — 캐시 키에 userId까지 포함해야 서로 다른 유저 결산이 안 섞임 */
  const mode = normalizeMode(req.query.mode);

  /* 캐시 반환 */
  const cached = SummariesDB.getCachedSummary(req.userId, mode, type, period);
  if (cached && req.query.force !== '1') return res.json(cached);

  try {
    /* 기간 계산 */
    let from, to;
    if (type === 'monthly') {
      const [y, m] = period.split('-').map(Number);
      from = new Date(y, m - 1, 1);
      to   = new Date(y, m, 0, 23, 59, 59, 999);
    } else if (type === 'half-year') {
      const y = Number(period.split('-H')[0]);
      const h = Number(period.split('-H')[1]);
      from = new Date(y, h === 1 ? 0 : 6,  1);
      to   = new Date(y, h === 1 ? 5 : 11, 31, 23, 59, 59, 999);
    } else {
      const y = Number(period);
      from = new Date(y, 0, 1);
      to   = new Date(y, 11, 31, 23, 59, 59, 999);
    }

    const allItems  = ItemsDB.getItemsByUser(req.userId, mode).filter(i => {
      const d = new Date(i.createdAt || i.date);
      return d >= from && d <= to;
    });
    const knowledge = allItems.filter(i => i.contentType !== 'life');
    const lifeItems = allItems.filter(i => i.contentType === 'life');

    /* 카테고리 빈도 */
    const catCount = {};
    knowledge.forEach(i => {
      const cat = i.category || getDomain(i) || '기타';
      catCount[cat] = (catCount[cat] || 0) + 1;
    });
    const topCategories = Object.entries(catCount)
      .sort(([,a],[,b]) => b - a).slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    /* 키워드 빈도 */
    const kwCount = {};
    knowledge.forEach(i => {
      ((i.analysis?.keywords) || i.keywords || []).forEach(k => {
        if (k && k.length > 1) kwCount[k] = (kwCount[k] || 0) + 1;
      });
    });
    const topKeywords = Object.entries(kwCount)
      .sort(([,a],[,b]) => b - a).slice(0, 10)
      .map(([word, count]) => ({ word, count }));

    /* 월별 분포 */
    const monthlyMap = {};
    allItems.forEach(i => {
      const d  = new Date(i.createdAt || i.date);
      const mk = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      monthlyMap[mk] = (monthlyMap[mk] || 0) + 1;
    });
    const monthlyBreakdown = Object.entries(monthlyMap)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }));

    const highlights = knowledge.filter(i => i.starred).slice(0, 5).map(i => i.id);

    const stats = { totalItems: knowledge.length, totalLife: lifeItems.length,
                    topCategories, topKeywords, monthlyBreakdown };

    /* AI 총평 */
    let aiReview = '';
    if (knowledge.length > 0) {
      const typeLabel = type === 'monthly' ? '이번 달' : type === 'half-year' ? '반기' : '올해';
      const prompt = `유저의 ${typeLabel} 학습 데이터야. 총 지식: ${stats.totalItems}개, 많이 배운 분야: ${topCategories.map(c=>c.name).join(', ')}, 주요 키워드: ${topKeywords.slice(0,5).map(k=>k.word).join(', ')}. 따뜻하고 격려하는 톤으로 2~3문장 총평을 한국어로 써줘. 구체적인 숫자와 분야를 언급해줘.`;
      const raw = await callClaude({ maxTokens: 300, messages: [{ role:'user', content: prompt }] });
      aiReview = raw || '';
    }

    const result = { type, period, stats, aiReview, highlights,
                     generatedAt: new Date().toISOString() };
    SummariesDB.setCachedSummary(req.userId, mode, type, period, result);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: '결산 생성 실패: ' + e.message });
  }
});

/* 홈 [오늘]/[나의 기록](11-29 앱 재구성, 설계 docs/superpowers/specs/2026-11-29-app-restructure-design.md §6.1) */
app.post('/api/today/done', (req, res) => {
  const part = String(req.body?.part || '');
  if (!DailyDoneDB.PARTS.includes(part)) return res.status(400).json({ success: false, error: '무엇을 끝냈는지 알 수 없어요' });
  const done = DailyDoneDB.markDone(req.userId, toDateStr(), part);
  res.json({ success: true, date: toDateStr(), done });
});
app.get('/api/record/summary', (req, res) => {
  const today = toDateStr();
  const map = DailyDoneDB.doneMap(req.userId);
  const items = ItemsDB.getItemsByUser(req.userId, MODE_PRO);
  const s = RecordSummary.summarize(items, today);
  res.json({ success: true, today, done: map[today] || {}, streak: RecordSummary.streak(map, today), week: RecordSummary.week(map, today), ...s });
});

/* 매일 영어(11-30 — 설계 docs/superpowers/specs/2026-11-28-english-daily-design.md, 화면은 재구성 설계 §7)
   주제·수준별로 미리 쌓은 라이브러리에서 그날 한 편을 배정한다. 옛 목표형 영어(사람마다 생성)는 걷어 냄. */
function _enMeta() {
  return {
    topics: Object.entries(EnglishLib.TOPICS).map(([k, t]) => ({ key: k, ko: t.ko, open: t.open })),
    levels: Object.entries(EnglishLib.LEVELS).map(([k, l]) => ({ key: l.key, ko: l.ko, code: k })),
  };
}
app.get('/api/english/today', (req, res) => {
  const deliveryUser = getDeliveryUser(req.userId);
  const englishEnabled = _englishEnabled(deliveryUser);
  const p = EnglishUserDB.getProfile(req.userId);
  const bank = Object.fromEntries(EnglishUserDB.listBank(req.userId).map(b => [b.slug, { status: b.status, confused: b.confused }]));
  if (!englishEnabled) {
    return res.json({
      success: true,
      disabledByPrefs: true,
      englishEnabled: false,
      needProfile: !p,
      profile: p || null,
      bank,
      ..._enMeta(),
    });
  }
  if (!p) return res.json({ success: true, englishEnabled: true, needProfile: true, bank, ..._enMeta() });
  const today = toDateStr();
  const level = EnglishLib.levelOf(p.level);
  const doneToday = !!DailyDoneDB.doneMap(req.userId)[today]?.english;
  let a = EnglishUserDB.getAssigned(req.userId, today);
  const open = EnglishPlan.openTopics(p.topics);
  const stale = a && (a.level !== level || !open.includes(a.topic));
  if (!a || (stale && !doneToday)) {
    const topic = EnglishPlan.todayTopic(p, today, EnglishUserDB.lastTopic(req.userId, today));
    const others = open.filter(t => t !== topic).flatMap(t => EnglishLibraryDB.listCombo(t, level));
    const pick = EnglishPlan.pickItem(EnglishLibraryDB.listCombo(topic, level), others, EnglishUserDB.readMap(req.userId));
    if (!pick) return res.json({ success: true, englishEnabled: true, empty: true, profile: p, bank, ..._enMeta() });
    a = { itemId: pick.item.id, topic: pick.item.topic, level, reused: pick.reused };
    EnglishUserDB.setAssigned(req.userId, today, a);
  }
  const item = EnglishLibraryDB.getItem(a.itemId);
  if (!item) return res.json({ success: true, englishEnabled: true, empty: true, profile: p, bank, ..._enMeta() });
  if (!EnglishUserDB.readMap(req.userId)[item.id]) {
    EnglishUserDB.markRead(req.userId, item.id, today);
    EnglishUserDB.addToBank(req.userId, item.reading.expressions.map(x => ({ phrase: x.phrase, meaning: x.meaning, example: x.work })), 'reading', today);
  }
  const freshBank = Object.fromEntries(EnglishUserDB.listBank(req.userId).map(b => [b.slug, { status: b.status, confused: b.confused }]));
  res.json({ success: true, englishEnabled: true, profile: p, date: today, topic: item.topic, topicKo: EnglishLib.TOPICS[item.topic]?.ko || '',
    levelKo: EnglishLib.LEVELS[level].ko, reused: !!a.reused, item, bank: freshBank, ..._enMeta() });
});
app.post('/api/english/profile', (req, res) => {
  const b = req.body || {};
  const levels = Object.values(EnglishLib.LEVELS).map(l => l.key);
  const keys = Object.keys(EnglishLib.TOPICS);
  const topics = [...new Set((Array.isArray(b.topics) ? b.topics : []).filter(t => keys.includes(t)))];
  if (!levels.includes(b.level)) return res.status(400).json({ success: false, error: '수준을 골라 주세요' });
  if (!topics.length) return res.status(400).json({ success: false, error: '받고 싶은 주제를 하나 이상 골라 주세요' });
  const mode = b.mode === 'weekday' ? 'weekday' : 'random';
  const weekday = {};
  for (const d of EnglishPlan.DAYS) weekday[d] = topics.includes(b.weekday?.[d]) ? b.weekday[d] : topics[0];
  res.json({ success: true, profile: EnglishUserDB.setProfile(req.userId, { level: b.level, topics, mode, weekday }) });
});
/* 소중한 날(11-30) — 발자취의 [소중한 날] 탭·홈 [오늘] 맨 위 한 줄 */
app.get('/api/days', (req, res) => {
  const today = toDateStr();
  res.json({ success: true, today, kinds: SpecialDays.KINDS, days: SpecialDays.upcoming(SpecialDaysDB.list(req.userId), today) });
});
app.post('/api/days', (req, res) => {
  const v = SpecialDays.validateDay(req.body || {});
  if (!v.ok) return res.status(400).json({ success: false, error: v.error });
  const id = req.body?.id ? String(req.body.id) : null;
  const e = SpecialDaysDB.save(req.userId, v.entry, id);
  if (!e) return res.status(id ? 404 : 400).json({ success: false, error: id ? '그 날을 찾지 못했어요' : '더는 넣을 수 없어요' });
  res.json({ success: true, day: e });
});
app.delete('/api/days/:id', (req, res) => {
  const ok = SpecialDaysDB.remove(req.userId, String(req.params.id || ''));
  if (!ok) return res.status(404).json({ success: false, error: '그 날을 찾지 못했어요' });
  res.json({ success: true });
});

app.get('/api/english/bank', (req, res) => {
  res.json({ success: true, bank: EnglishUserDB.listBank(req.userId) });
});
app.post('/api/english/bank/:slug', (req, res) => {
  const b = EnglishUserDB.setBankState(req.userId, String(req.params.slug || ''), req.body || {});
  if (!b) return res.status(404).json({ success: false, error: '표현을 찾지 못했어요' });
  res.json({ success: true, entry: b });
});

/**
 * GET /api/letter/:period?mode= — 나의 역사 · 편지(11-28, 설계 docs/superpowers/specs/2026-11-28-monthly-letter-design.md)
 * period = YYYY-Qn(분기, 앱이 쓰는 것 — 사용자: 매달보다 분기로) 또는 YYYY-MM(달).
 * 내 기록(자동 배달 카드 제외) + 그달 받은 지식(배달 프로필)으로 "이번 달의 당신". 기록이 바뀔 때만 다시 쓴다(지문 캐시).
 * AI가 실패하거나 기록이 없는 달은 기록으로 만든 짧은 대체 편지.
 */
app.get('/api/letter/:period', async (req, res) => {
  const ym = String(req.params.period || '');
  if (!/^\d{4}-(0[1-9]|1[0-2]|Q[1-4])$/.test(ym)) return res.status(400).json({ success: false, error: '기간 형식이 올바르지 않아요' });
  if (MonthlyLetter.periodMonths(ym)[0] > toDateStr().slice(0, 7)) return res.status(400).json({ success: false, error: '아직 오지 않은 기간이에요' });
  const mode = normalizeMode(req.query.mode);
  try {
    const items = ItemsDB.getItemsByUser(req.userId, mode).filter(i => i.type !== 'daily_delivery');
    const { got } = _questGot();
    const aliases = loadCourseDB().historyThemes.aliases || {};
    const where = {};
    buildQuest(req.userId, mode).categories.forEach(c => c.themes.forEach(t => t.stages.forEach(st => st.items.forEach(x => {
      if (x.id) where[x.id] = { cat: c.label, theme: t.label, stage: st.title };
    }))));
    const _courseTitles = _encyCourses();
    const extraQuotes = Object.entries(EncyDB.getState(req.userId).answers).map(([cid, a]) => ({ text: a.text, title: _courseTitles[cid]?.title || '', date: a.date }));
    const facts = MonthlyLetter.letterFacts({ period: ym, items, got, stageOf: id => where[id] || where[aliases[id]] || null, englishRead: EnglishUserDB.readMap(req.userId), extraQuotes });
    const period = `${ym}@${MonthlyLetter.fingerprint(facts)}`;
    const cached = SummariesDB.getCachedSummary(req.userId, mode, 'letter-monthly', period);
    if (cached && req.query.force !== '1') return res.json(cached);
    let out = MonthlyLetter.fallbackLetter(facts), ai = false;
    if (!facts.thin) {
      try {
        const { system, user } = MonthlyLetter.letterPrompt(facts);
        const raw = await callClaude({ model: 'claude-opus-5', maxTokens: 1500, system, messages: [{ role: 'user', content: user }] });
        const parsed = MonthlyLetter.parseLetter(raw);
        if (parsed.letter) { out = { title: parsed.title || out.title, letter: parsed.letter }; ai = true; }
      } catch (e) { console.warn('[Letter] AI 편지 실패 — 대체 편지:', e.message); }
    }
    const result = { success: true, ...facts, ...out, ai, generatedAt: new Date().toISOString() };
    if (ai || facts.thin) SummariesDB.setCachedSummary(req.userId, mode, 'letter-monthly', period, result);
    res.json(result);
  } catch (e) {
    console.warn('[Letter] 실패:', e.message);
    res.status(500).json({ success: false, error: '편지를 만들지 못했어요' });
  }
});

/**
 * GET /api/chronicle/review/:year?mode=ALL|PROFESSIONAL|EXAM_PREP
 * 연대기(PC 웹)의 연말 회고. /api/summary와 다른 점:
 *  - 자동 배달분(type daily_delivery)은 빼고 "내가 직접 남긴 것"만 읽는다
 *  - ALL이면 직장인·수험생 기록을 한 해로 묶는다(연대기 전용 교차 조회)
 *  - 숫자·키워드가 아니라 실제 내용(사진에 붙인 글, 저장한 고전·역사·표현)을 모델에 준다
 *  - 캐시는 기록 지문(건수+마지막 수정시각)으로 — 기록이 늘면 자동으로 다시 쓴다
 */
function _chronicleLearnedLine(it) {
  const fd = it.feedData;
  if (fd && typeof fd === 'object') {
    if (fd.subType === 'liber' && fd.quote)   return ['고전', `${fd.book || ''}: "${fd.quote}"`];
    if (fd.subType === 'idiom' && fd.idiom)   return ['고사성어', `${fd.idiom} — ${fd.meaning || ''}`];
    if (fd.subType === 'history' && fd.title) return ['역사', fd.title];
    if (fd.subType === 'insight')             return ['인사이트', fd.headline || fd.topic || ''];
    if (fd.subType === 'quote' && fd.quote)   return ['명언', `"${fd.quote}" — ${fd.author || ''}`];
    if (Array.isArray(fd.vocabEntries) && fd.vocabEntries.length)
      return ['영어', `${fd.themeTitle || fd.title || ''}: ${fd.vocabEntries.slice(0, 4).map(v => v.expression || v.word).filter(Boolean).join(', ')}`];
  }
  if (it.source === 'daily-feed-entry') {
    const first = String(it.text || '').split('\n')[0].replace(/^\[[^\]]*\]\s*/, '').trim();
    if (first) return ['영어', first];
  }
  if (it.examWord && it.examWord.word) return ['수능 영단어', `${it.examWord.word} — ${it.examWord.meaning || ''}`];
  if (it.examHistory && it.examHistory.title) return ['한국사', it.examHistory.title];
  if (it.type === 'wrong_answer' || it.wrongAnswer) {
    const w = it.wrongAnswer || {};
    return ['오답노트', `${w.subjectName || ''} ${w.unit || it.title || ''}${w.keyConceptName ? ` (놓친 개념: ${w.keyConceptName})` : ''}`.trim()];
  }
  const t = it.analysis?.title || it.title || '';
  if (it.type === 'youtube') return t ? ['영상', t] : null;
  return t && !/^https?:\/\//.test(t) ? ['메모·기사', t] : null;
}

/* ══════════════════════════════════════════════════════════════
   지식 지도 — GET /api/knowledge-map?mode=PROFESSIONAL
   11-01 사용자: "배달된 지식이 쌓여도 쌓이는 느낌이 안 든다 — 연재와 주제가 이어지는 지도로 보고 싶다."
   - 판(板): 역사 연재 전체(받은 편 + 아직 안 받은 편 — 빈칸이 있어야 '어디까지 왔는지'가 보인다)
            + 연재 밖에서 받은 역사 + 받은 지혜(고전·고사성어·인사이트)
   - 받은 날: dailyFeeds 배달 이력의 item_id(처음 받은 날). 배달 이력은 전역(모든 유저 공통 배달)
   - 담은 것: 내 기록 중 배달에서 저장한 것(feedData.item_id) — 유저별
   - 연결: 한 지식의 '이름'(역사 제목 앞머리의 인물·사건, 고전의 저자·책, 고사성어)이 다른 지식의 본문에
          낱말로 다시 나오면 선을 잇는다. 낱말 경계를 본다('장성'이 '장성한'에 걸리지 않게).
          너무 흔한 이름(8곳 넘게 나오는 말)은 뺀다. 깊이 읽기의 '오늘 알게 된 말'은 동명이인·일반 명사가
          많아(헤르만=아르미니우스/헤르만 헤세, 은광, 해적) 이름으로 쓰지 않는다.
   연결 색인은 콘텐츠(정적 파일)에만 달려 있으므로 전 카탈로그로 한 번 만들어 둔다.
══════════════════════════════════════════════════════════════ */
const KMAP_STOP = new Set(['전쟁', '왕', '황제', '개혁', '혁명', '제국', '왕조', '조선', '고려', '로마', '중국', '일본', '한국',
  '미국', '영국', '프랑스', '독일', '아테네', '스파르타', '페르시아', '신라', '백제', '고구려', '세계', '역사', '시대', '전투', '정치',
  '장자']);   // 장자(莊子)는 '맏아들'과 같은 글자
const KMAP_GENERIC_LIMIT = 8;
const KMAP_PARTICLE = '은는이가을를의에와과도로만께서며랑'.split('');

/* 제목의 "(기원전 594년)"·"(1789~1799)"·"(4세기)" → 연도. 제목에 없으면 본문의 첫 "1592년"·"기원전 221년" */
function _kmapYear(title, body = '') {
  const m = String(title || '').match(/\((기원전\s*)?(\d{1,4})\s*(세기|년|~|–|-|\))/)
         || String(body || '').match(/(기원전\s*)?(\d{3,4})(년)/);   // 본문은 세 자리 이상만('10년 동안' 제외)
  if (!m) return null;
  let y = Number(m[2]);
  if (m[3] === '세기') y = (y - 1) * 100 + 50;
  return m[1] ? -y : y;
}
/* "솔론 — …" → 솔론 / "카이사르와 해적 — …" → 카이사르 / "엘리자베스 1세와 스페인 무적함대" → 엘리자베스 1세 */
const _kmapHead = title => String(title || '').split(' — ')[0].replace(/\(.*?\)/g, '').split(/와 |과 |, /)[0].trim();
const _kmapPlain = s => String(s || '').split('(')[0].trim();
const _kmapEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* 낱말로 나오는가 — 앞은 처음·공백·문장부호, 뒤는 끝·공백·문장부호·조사 한 글자 */
function _kmapWordRe(name) {
  return new RegExp(`(^|[\\s"'“”‘’(\\[《〈「『·,])${_kmapEsc(name)}(?=$|[\\s"'“”‘’)\\]》〉」』·,.!?:;]|[${KMAP_PARTICLE.join('')}])`);
}

let _kmapIndex = null;
function _kmapCatalog() {
  if (_kmapIndex) return _kmapIndex;
  const kdb = loadKnowledgeDB(), wdb = loadWorkDB(), layers = loadDeepLayers();
  const seriesOf = {};
  layers.series.forEach(s => s.items.forEach((id, i) => { seriesOf[id] = { series: s.id, part: i + 1 }; }));
  const cat = {};
  const put = (id, base, text, names) => {
    const d = layers.deep[id];
    const deepText = d ? [d.lesson, d.background, d.after, ...(d.terms || []).map(t => `${t.term || t.t || ''} ${t.easy || t.d || ''}`)].join(' ') : '';
    cat[id] = { node: { id, ...base, lesson: d?.lesson || undefined },
                text: `${base.title} ${text} ${deepText}`,
                names: [...new Set(names.map(n => String(n || '').trim()))].filter(n => n.length >= 2 && n.length <= 14 && !KMAP_STOP.has(n)) };
  };
  kdb.history_facts.forEach(h => put(h.id, { kind: 'history', title: h.title, year: _kmapYear(h.title, h.summary), era: h.era || undefined, ...(seriesOf[h.id] || {}) },
    `${h.summary || ''} ${h.behind_story || ''}`, [_kmapHead(h.title)]));
  loadCourseDB().lessons.forEach(h => put(h.id, { kind: 'history', title: h.title, year: _kmapYear(h.title, h.summary), era: h.field || undefined, ...(seriesOf[h.id] || {}) },
    `${h.summary || ''} ${h.behind_story || ''}`, [_kmapHead(h.title)]));
  wdb.classic_quotes.forEach(c => put(c.id, { kind: 'wisdom', group: 'classic', title: `${c.book} — ${_kmapPlain(c.author)}` },
    `${c.quote} ${c.context || ''} ${c.backstory || ''}`,
    [_kmapPlain(c.author), _kmapPlain(c.book).length >= 3 ? _kmapPlain(c.book) : '']));   // '부활'처럼 짧은 책 이름은 일반 낱말과 겹친다
  wdb.idiom_cards.forEach(c => put(c.id, { kind: 'wisdom', group: 'idiom', title: `${c.idiom}${c.hanja ? `(${c.hanja})` : ''}` },
    `${c.meaning || ''} ${c.origin || ''}`, [c.idiom]));
  wdb.daily_insights.forEach(c => put(c.id, { kind: 'wisdom', group: 'insight', title: c.topic || c.headline },
    `${c.headline || ''} ${c.body || ''} ${c.realLife || ''}`, [c.topic]));

  /* 연결 — 같은 연재 안의 이웃은 이미 이어져 있으니 다른 판 사이만 */
  const ids = Object.keys(cat);
  const pairs = new Map();
  for (const a of ids) {
    for (const name of cat[a].names) {
      const re = _kmapWordRe(name);
      const hits = ids.filter(b => b !== a && cat[b].text.includes(name) && re.test(cat[b].text));
      if (!hits.length || hits.length > KMAP_GENERIC_LIMIT) continue;
      for (const b of hits) {
        const sa = cat[a].node.series, sb = cat[b].node.series;
        if (sa && sa === sb) continue;
        if (cat[a].node.title === cat[b].node.title) continue;   // 같은 책의 다른 구절끼리는 연결이 아니다
        const [x, y] = a < b ? [a, b] : [b, a];
        const e = pairs.get(`${x}|${y}`) || { a: x, b: y, via: [] };
        if (!e.via.includes(name) && e.via.length < 3) e.via.push(name);
        pairs.set(`${x}|${y}`, e);
      }
    }
  }
  _kmapIndex = { cat, links: [...pairs.values()], series: layers.series };
  console.log(`[KnowledgeMap] 연결 색인 — 지식 ${ids.length}개 · 연결 ${pairs.size}개`);
  return _kmapIndex;
}

function buildKnowledgeMap(userId, mode) {
  const { cat, links, series: rawSeries } = _kmapCatalog();
  const deliveryUser = userId ? getDeliveryUser(userId) : getDefaultUser();

  /* 받은 날 — 날짜 오름차순으로 훑어 처음 받은 날만(유저별 피드 키 격리) */
  const got = {};
  const feeds = readDailyFeeds();
  const today = toDateStr();
  for (const rawKey of Object.keys(feeds).sort()) {
    const date = _isFeedDateKeyForUser(rawKey, deliveryUser);
    if (!date || date > today) continue;
    for (const f of Object.values(feeds[rawKey] || {})) {
      if (f && f.item_id && !got[f.item_id]) got[f.item_id] = date;
    }
  }
  /* 소화 정도 — 받음 → 서재에 담음 → 내 생각을 남김. '['로 시작하는 myInsight는 옛 시스템 태그라 생각으로 치지 않는다 */
  const mine = ItemsDB.getItemsByUser(userId, mode).filter(i => i.feedData?.item_id);
  const saved = new Set(mine.map(i => i.feedData.item_id));
  const thought = new Set(mine.filter(i => _kmThoughtOf(i)).map(i => i.feedData.item_id));
  const savedAt = {};
  mine.forEach(i => { const d = i.createdAt ? toDateStr(new Date(i.createdAt)) : (i.date || null); if (d && (!savedAt[i.feedData.item_id] || d < savedAt[i.feedData.item_id])) savedAt[i.feedData.item_id] = d; });

  const nodes = {};
  const take = id => {
    if (cat[id] && !nodes[id]) nodes[id] = { ...cat[id].node, got: got[id] || null,
      ...(saved.has(id) ? { saved: true, savedAt: savedAt[id] || null } : {}), ...(thought.has(id) ? { thought: true } : {}) };
  };
  rawSeries.forEach(s => s.items.forEach(take));
  Object.keys(got).forEach(take);

  const series = rawSeries.map(s => {
    const items = s.items.filter(id => nodes[id]);
    const ys = items.map(id => nodes[id].year).filter(y => y !== null && y !== undefined);
    return { id: s.id, title: s.title, lane: s.lane || '세계', items,
             from: ys.length ? Math.min(...ys) : null, to: ys.length ? Math.max(...ys) : null };
  });
  const totals = { classic: 0, idiom: 0, insight: 0 };
  Object.values(cat).forEach(c => { if (c.node.group) totals[c.node.group]++; });
  const wisdom = [['classic', '고전'], ['idiom', '고사성어'], ['insight', '인사이트']].map(([id, title]) => ({
    id, title, total: totals[id],
    items: Object.values(nodes).filter(n => n.group === id).sort((a, b) => a.got.localeCompare(b.got)).map(n => n.id),
  }));
  const others = Object.values(nodes).filter(n => n.kind === 'history' && !n.series).sort((a, b) => a.got.localeCompare(b.got)).map(n => n.id);

  /* 적어도 한쪽은 받은 지식이어야 '내 지도'의 선이다 */
  const myLinks = links.filter(l => nodes[l.a] && nodes[l.b] && (nodes[l.a].got || nodes[l.b].got));

  /* 서가 — 지식 과정 분류(분야 > 갈래)를 그대로 따른다. 분류표에 없는 연재·낱편 역사·지혜는 뒤에 */
  const shelves = [], shelved = new Set();
  const { catalog } = loadCourseDB();
  (catalog.fields || []).filter(f => !f.soon).forEach(f => (f.groups || []).forEach(g => {
    const ss = (g.courses || []).filter(cid => series.some(s => s.id === cid && s.items.length));
    if (!ss.length) return;
    ss.forEach(cid => shelved.add(cid));
    shelves.push({ id: g.id, label: g.label, field: f.label, icon: f.icon || '📚', series: ss });
  }));
  const rest = series.filter(s => s.items.length && !shelved.has(s.id)).map(s => s.id);
  if (rest.length) shelves.push({ id: 'etc', label: '그 밖의 연재', field: '역사', icon: '🏛️', series: rest });
  if (others.length) shelves.push({ id: 'loose', label: '낱편 이야기', field: '역사', icon: '🏛️', series: [], items: others });
  if (wisdom.some(w => w.items.length)) shelves.push({ id: 'wisdom', label: '오늘의 지혜', field: '지혜', icon: '📜', series: [], wisdom: true });

  const weekAgo = toDateStr(new Date(Date.now() - 7 * 86400000));
  const all = Object.values(nodes);
  return {
    success: true,
    nodes, series, wisdom, others, shelves,
    links: myLinks,
    stats: {
      got: all.filter(n => n.got).length,
      saved: all.filter(n => n.got && n.saved).length,
      thought: all.filter(n => n.got && n.thought).length,
      history: all.filter(n => n.kind === 'history' && n.got).length,
      seriesDone: series.filter(s => s.items.length && s.items.every(id => nodes[id].got)).length,
      wisdom: all.filter(n => n.kind === 'wisdom').length,
      linked: myLinks.filter(l => nodes[l.a].got && nodes[l.b].got).length,
      week: all.filter(n => n.got && n.got >= weekAgo).length,
      since: Object.keys(feeds).sort()[0] || null,
    },
  };
}

function _kmThoughtOf(item) {
  const t = String(item?.myInsight || '').trim();
  return t && !t.startsWith('[') ? t : '';
}

/* 지식 지도에서 한 편을 눌렀을 때 — 배달됐던 그 카드(콘텐츠는 전원 공용) + 내가 담은 기록·생각 + 이어진 이야기 */
app.get('/api/knowledge-map/item/:id', (req, res) => {
  try {
    const id = String(req.params.id || '');
    const { cat, links } = _kmapCatalog();
    const qsrc = _questIndex().src[id];
    if (!cat[id] && !qsrc) return res.status(404).json({ success: false, error: '없는 지식이에요' });
    const baseNode = cat[id] ? cat[id].node : { id, kind: qsrc.kind, title: qsrc.title };
    const feeds = readDailyFeeds();
    const today = toDateStr();
    const deliveryUser = req.userId ? getDeliveryUser(req.userId) : getDefaultUser();
    let hit = null;
    for (const rawKey of Object.keys(feeds).sort()) {
      const date = _isFeedDateKeyForUser(rawKey, deliveryUser);
      if (!date || date > today) continue;
      for (const [subId, f] of Object.entries(feeds[rawKey] || {})) {
        if (f && (f.item_id === id || f.pack_id === id)) { hit = { date, subId, f }; break; }
      }
      if (hit) break;
    }
    const mode = req.query.mode || 'PROFESSIONAL';
    const mineItem = ItemsDB.getItemsByUser(req.userId, mode).find(i => i.feedData?.item_id === id || (i.feedData?.pack_id === id && i.feedData?.vocabEntries)) || null;
    const got = {};
    for (const rawKey of Object.keys(feeds).sort()) {
      const date = _isFeedDateKeyForUser(rawKey, deliveryUser);
      if (!date || date > today) continue;
      for (const f of Object.values(feeds[rawKey] || {})) if (f && f.item_id && !got[f.item_id]) got[f.item_id] = date;
    }
    const near = links.filter(l => l.a === id || l.b === id).map(l => {
      const o = l.a === id ? l.b : l.a;
      return { id: o, title: cat[o].node.title, via: l.via, got: got[o] || null };
    }).filter(x => x.got).sort((a, b) => b.got.localeCompare(a.got)).slice(0, 8);
    let feed = null;
    if (hit) {
      const { saved, savedBy, savedEntries, ...rest } = hit.f;   // 다른 유저의 저장 흔적은 내보내지 않는다
      feed = { ...rest, deep: _deepOf(id) || rest.deep || null };
    } else if (qsrc && qsrc.kind === 'history' && qsrc.h) {
      const h = qsrc.h;
      const dp = _deepOf(id) || qsrc.deep || null;
      const sObj = loadDeepLayers().series.find(s => (s.items || []).includes(id));
      feed = {
        type: 'humanities',
        subType: 'history',
        item_id: id,
        label: h.field || '지식',
        field: h.field || '역사',
        era: h.era || h.field || '',
        period: h.period || dp?.period || '',
        region: h.region || dp?.region || '',
        title: h.title || '',
        summary: h.summary || '',
        behindStory: h.behind_story || '',
        lesson: h.lesson || dp?.lesson || '',
        deep: dp,
        series: sObj ? { id: sObj.id, title: sObj.title, no: sObj.items.indexOf(id) + 1, total: sObj.items.length } : null,
        preview: true,
      };
    } else if (cat[id]?.node?.kind === 'wisdom') {
      const wdb = loadWorkDB();
      const dp = _deepOf(id);
      const q = (wdb.classic_quotes || []).find(x => x.id === id);
      const c = !q ? (wdb.idiom_cards || []).find(x => x.id === id) : null;
      const ins = (!q && !c) ? (wdb.daily_insights || []).find(x => x.id === id) : null;
      if (q) {
        feed = {
          type: 'humanities', subType: 'liber', item_id: id, label: '동서양 고전', field: '지혜·고전',
          title: `${q.book} — ${q.author}`, book: q.book, author: q.author, era: q.era || '',
          quote: q.quote || '', source: q.source || '', theme: q.theme || '', context: q.context || '',
          backstory: q.backstory || '', deep: dp, preview: true,
        };
      } else if (c) {
        feed = {
          type: 'humanities', subType: 'idiom', item_id: id, label: '고사성어', field: '지혜·고전',
          title: `${c.idiom || ''} (${c.hanja || ''})`, idiom: c.idiom || '', hanja: c.hanja || '',
          meaning: c.meaning || '', origin: c.origin || '', story: c.example || '', application: c.modernUse || '',
          deep: dp, preview: true,
        };
      } else if (ins) {
        feed = {
          type: 'humanities', subType: 'insight', item_id: id, label: '오늘의 인사이트', field: '지혜·고전',
          title: `${ins.label || '인사이트'} — ${ins.topic}`, topic: ins.topic, headline: ins.headline || '',
          body: ins.body || '', realLife: ins.realLife || '', question: ins.question || '', deep: dp, preview: true,
        };
      }
    }
    res.json({
      success: true,
      node: baseNode,
      got: hit ? hit.date : null,
      date: hit ? hit.date : null,
      subId: hit ? hit.subId : null,
      feed,
      mine: mineItem ? { id: mineItem.id, thought: _kmThoughtOf(mineItem) } : null,
      links: near,
    });
  } catch (e) {
    console.warn('[KnowledgeMap] 한 편 실패:', e.message);
    res.status(500).json({ success: false, error: '이 지식을 불러오지 못했어요' });
  }
});

app.get('/api/knowledge-map', (req, res) => {
  try {
    res.json(buildKnowledgeMap(req.userId, req.query.mode || 'PROFESSIONAL'));
  } catch (e) {
    console.warn('[KnowledgeMap] 실패:', e.message);
    res.status(500).json({ success: false, error: '지식 지도를 만들지 못했어요' });
  }
});

/* ══════════════════════════════════════════════════════════════
   지식 퀘스트 — GET /api/knowledge-quest · GET/POST /api/knowledge-quest/boss/:stageId
   카테고리(역사·영어·경제·과학·지혜) > 테마(한국사·유럽사…) > 단계 > 편.
   · 순서가 정해진 연재(과정)는 연재 하나 = 한 단계, 연재 순서대로 편이 채워진다.
   · 영어는 상황 테마(회의·병원·공항…) 하나 = 한 단계. 팩 구성은 course_db/english_themes.json, 배달도 그 순서를 따른다.
   · 순서 없이 섞여 오는 풀(고전·고사성어·인사이트·낱편 역사)은 '받은 순서'로 묶어 단계를 만든다
     → 늘 앞 단계부터 차례로 차고, 일정 편수마다 보스가 나온다.
   · 단계를 다 채우면 그 단계의 보스(받은 지식으로만 낸 퀴즈)에 도전할 수 있다. 결과는 user_boss_clears(유저별).
   ⚠️ 받은 날은 배달 프로필 하나(dailyFeeds 공용) 기준, 담음·생각·보스 기록은 로그인한 유저 기준.
══════════════════════════════════════════════════════════════ */
const QUEST_WISDOM = [['classic', '고전', '동서양 고전의 한 구절'], ['idiom', '고사성어', '네 글자에 담긴 옛이야기'], ['insight', '인사이트', '일과 삶에 쓰는 생각 도구']];
const QUEST_CHUNK = { wisdom: 10, loose: 10 };
const QUEST_BOSS = { history: '🐲', economy: '👹', science: '🤖', english: '🦖', wisdom: '🦉' };
/* 수문장(보스 퀴즈)은 꺼 둠 — 11-22 사용자: 화면에서 빼고 예전 격파 XP도 레벨에서 빼기. 게임은 나중에 별도 프로젝트로. 격파 기록(user_boss_clears)은 지우지 않는다 */
const QUEST_BOSS_ON = false;

function _questGot(userId = null) {
  const feeds = readDailyFeeds(), today = toDateStr();
  const deliveryUser = userId ? getDeliveryUser(userId) : getDefaultUser();
  const got = {}, order = [];
  for (const rawKey of Object.keys(feeds).sort()) {
    const date = _isFeedDateKeyForUser(rawKey, deliveryUser);
    if (!date || date > today) continue;
    for (const f of Object.values(feeds[rawKey] || {})) {
      const id = f && (f.item_id || f.pack_id);
      if (id && !got[id]) { got[id] = date; order.push(id); }
    }
  }
  return { got, order };
}

/* 내가 담은 것 / 생각 남긴 것 — 지식 id(item_id 또는 팩 id) 기준 */
function _questMine(userId, mode) {
  const saved = new Set(), thought = new Set();
  ItemsDB.getItemsByUser(userId, mode).forEach(i => {
    const ids = [i.feedData?.item_id, i.feedData?.pack_id, i.packContext?.packId].filter(Boolean);
    ids.forEach(id => { saved.add(id); if (_kmThoughtOf(i)) thought.add(id); });
  });
  return { saved, thought };
}

/* ══════════════════════════════════════════════════════════════
   나의 백과사전(12-06) — 설계 docs/superpowers/specs/2026-12-06-encyclopedia-design.md
   원천(과정 편·시리즈 밖 역사·고사성어·인사이트·고전)을 한 번 정규화해 두고,
   유저마다 받은 편(가입일 이후)·담은 기록·영어 bank·되새김을 얹어 lib/encyclopedia가 항목을 엮는다.
══════════════════════════════════════════════════════════════ */
let _encySrc = null;
function _encySources() {
  if (_encySrc) return _encySrc;
  const src = {};
  const raw = new Map([...loadKnowledgeDB().history_facts, ...loadCourseDB().lessons].map(i => [i.id, i]));
  const coreOf = (id, extra) => EncyLib.coreLine({ deepLesson: _deepOf(id)?.lesson, ...extra });
  // 과정 편 — 분야 › 과정(시리즈) 순서대로
  for (const f of _courseTree()) {
    let bo = 0;
    for (const g of f.groups) for (const c of g.courses) {
      (c.items || []).forEach((id, n) => {
        const it = raw.get(id); if (!it || src[id]) return;
        src[id] = { word: EncyLib.headword(it.title), field: f.id, branch: c.title, branchOrder: bo, order: n, core: coreOf(id, { lesson: it.lesson, summary: it.summary }), kind: 'history' };
      });
      bo++;
    }
  }
  // 시리즈 밖 역사
  for (const it of loadKnowledgeDB().history_facts) {
    if (src[it.id]) continue;
    src[it.id] = { word: EncyLib.headword(it.title), field: 'history', branch: '그 밖의 역사', branchOrder: 999, order: 0, core: coreOf(it.id, { lesson: it.lesson, summary: it.summary }), kind: 'history' };
  }
  // 지혜 — 고사성어(0)·인사이트(1, 이미 받은 retired도 남김)·고전(2)
  const wdb = loadWorkDB();
  wdb.idiom_cards.forEach(c => { src[c.id] = { word: `${c.idiom}${c.hanja ? ` ${c.hanja}` : ''}`, field: 'wisdom', branch: '고사성어', branchOrder: 0, order: 0, core: coreOf(c.id, { meaning: c.meaning }), kind: 'idiom' }; });
  wdb.daily_insights.forEach(c => { src[c.id] = { word: EncyLib.headword(c.topic || c.headline), field: 'wisdom', branch: '인사이트', branchOrder: 1, order: 0, core: coreOf(c.id, { headline: c.headline }), kind: 'insight' }; });
  wdb.classic_quotes.forEach(c => { src[c.id] = { word: `${c.book} — ${_kmapPlain(c.author)}`, field: 'wisdom', branch: '고전', branchOrder: 2, order: 0, core: coreOf(c.id, { quote: c.quote }), kind: 'classic' }; });
  _encySrc = src;
  return src;
}

function _encySince(userId, items) {
  const u = UsersDB.findUserById(userId);
  const at = u?.created_at ? new Date(u.created_at) : null;
  if (at && !isNaN(at)) return toDateStr(at);
  const ds = items.map(i => String(i.date || '').slice(0, 10)).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  return ds[0] || '1970-01-01';
}

/** 과정(시리즈) id → { title, field, branchOrder, ask } — 과정 항목·장면용(2단계) */
function _encyCourses() {
  const { catalog } = loadCourseDB();
  const out = {};
  for (const f of _courseTree()) {
    let bo = 0;
    for (const g of f.groups) for (const c of g.courses) { out[c.id] = { title: c.title, field: f.id, branchOrder: bo, ask: catalog.courses[c.id]?.ask || '' }; bo++; }
  }
  return out;
}

/** 그 유저의 전체 항목(연도 거르기 전)과 일상 기록 */
function _encyEntries(userId, mode) {
  const items = ItemsDB.getItemsByUser(userId, mode);
  const bank = EnglishUserDB.listBank(userId).map(b => ({ slug: b.slug, phrase: b.phrase, meaning: b.meaning, status: b.status, date: b.updatedAt ? toDateStr(new Date(b.updatedAt)) : '' }));
  const st = EncyDB.getState(userId);
  const entries = EncyLib.collectEntries({
    sources: _encySources(), got: _questGot(userId).got, since: _encySince(userId, items), today: toDateStr(),
    items, recalls: st.recalls, bank, courses: _encyCourses(), answers: st.answers, aliases: loadCourseDB().historyThemes.aliases || {},
  });
  return { entries, life: items.filter(i => i.contentType === 'life') };
}

/** 과정 하나 찾기(지도와 같은 buildCourses 결과 — 완주 판정이 지도 화면과 어긋나지 않게) */
function _encyCourseOf(courseId, userId = null) {
  for (const f of buildCourses(userId).fields) for (const g of f.groups) {
    const c = g.courses.find(x => x.id === courseId);
    if (c) return { course: c, field: f };
  }
  return null;
}

/* 장면용 — 그 과정의 되새김 카드(핵심 한 줄이 있는 첫·가운데·끝) + 물음 + 내 답 */
app.get('/api/encyclopedia/course/:courseId', (req, res) => {
  try {
    const id = String(req.params.courseId || '');
    const hit = _encyCourseOf(id, req.userId);
    if (!hit) return res.status(404).json({ success: false, error: '없는 길이에요' });
    const { course: c, field: f } = hit;
    const src = _encySources();
    const withCore = c.items.map(x => x.id).filter(x => src[x]?.core);
    const pick = [...new Set([withCore[0], withCore[Math.floor((withCore.length - 1) / 2)], withCore[withCore.length - 1]].filter(Boolean))];
    const mine = new Set(_encyEntries(req.userId, normalizeMode(req.query.mode)).entries.map(e => e.id));
    res.json({
      success: true,
      course: { id: c.id, title: c.title, field: f.id, ask: loadCourseDB().catalog.courses[c.id]?.ask || '', done: c.done, total: c.total },
      guardian: f.guardian ? { kind: f.guardian.kind, name: f.guardian.name } : null,
      cards: pick.map(x => ({ id: x, word: src[x].word, core: src[x].core, mine: mine.has(x) })),
      answer: EncyDB.getState(req.userId).answers[c.id] || null,
    });
  } catch (e) {
    console.error('[백과사전] 과정 카드 실패:', e.message);
    res.status(500).json({ success: false, error: '수문장을 불러오지 못했어요' });
  }
});

app.post('/api/encyclopedia/answer/:courseId', (req, res) => {
  try {
    const id = String(req.params.courseId || '');
    const hit = _encyCourseOf(id, req.userId);
    if (!hit) return res.status(404).json({ success: false, error: '없는 길이에요' });
    if (!(hit.course.total > 0 && hit.course.done === hit.course.total)) return res.status(400).json({ success: false, error: '이 길을 다 읽으면 수문장을 만날 수 있어요' });
    const answer = EncyDB.setAnswer(req.userId, id, req.body?.text, toDateStr());
    if (!answer) return res.status(400).json({ success: false, error: '한 줄을 1~200자로 적어 주세요' });
    res.json({ success: true, answer });
  } catch (e) {
    console.error('[백과사전] 수문장 답 저장 실패:', e.message);
    res.status(500).json({ success: false, error: '남기지 못했어요' });
  }
});

function buildEncyclopedia(userId, mode, year) {
  const { entries, life } = _encyEntries(userId, mode);
  /* 이어진 항목은 지금 보는 연도 안의 항목끼리만(Gemini 검수 12-06: 다른 해 항목 칩을 누르면 아무 반응이 없었다) */
  const inYear = EncyLib.filterYear(entries, year);
  const mineIds = new Set(inYear.map(e => e.id));
  const wordOf = Object.fromEntries(inYear.map(e => [e.id, e.word]));
  const linkMap = {};
  for (const l of _kmapCatalog().links) {
    if (!mineIds.has(l.a) || !mineIds.has(l.b)) continue;
    (linkMap[l.a] ||= []).push(l.b); (linkMap[l.b] ||= []).push(l.a);
  }
  const st = EncyDB.getState(userId);
  const shown = EncyLib.filterYear(entries, year).map(e => ({ ...e, links: (linkMap[e.id] || []).slice(0, 5).map(id => ({ id, word: wordOf[id] })),
    public: !!st.public[e.id], featured: st.featured.includes(e.id) }));   /* 3단계 공유: 공개·대표 표시(내 화면에서만) */
  const travel = EncyLib.groupTravel(life);
  return {
    share: st.share ? { url: `/share/${st.share.token}`, year: st.share.year } : null,
    year, years: [...new Set([...EncyLib.yearsOf(entries), ...travel.countries.flatMap(c => c.trips.map(t => String(t.from).slice(0, 4))), ...travel.otherDays.map(x => String(x.date).slice(0, 4))])].filter(y => /^\d{4}$/.test(y)).sort().reverse(),   /* 여행만 있는 해도 연도 고르기에 */
    counts: EncyLib.countsOf(shown),
    knowledge: EncyLib.groupKnowledge(shown),
    travel: {
      countries: travel.countries.map(c => ({ ...c, trips: EncyLib.filterYear(c.trips, year, 'from') })).filter(c => c.trips.length),
      otherDays: EncyLib.filterYear(travel.otherDays, year, 'date'),
    },
  };
}

app.get('/api/encyclopedia', (req, res) => {
  try {
    const y = String(req.query.year || '');
    const year = y === 'all' || /^\d{4}$/.test(y) ? y : toDateStr().slice(0, 4);
    res.json({ success: true, ...buildEncyclopedia(req.userId, normalizeMode(req.query.mode), year) });
  } catch (e) {
    console.error('[백과사전] 조회 실패:', e.message);
    res.status(500).json({ success: false, error: '백과사전을 불러오지 못했어요' });
  }
});

app.post('/api/encyclopedia/recall/:entryId', (req, res) => {
  try {
    const id = String(req.params.entryId || '');
    const { entries } = _encyEntries(req.userId, normalizeMode(req.query.mode || req.body?.mode));
    const e = entries.find(x => x.id === id);
    if (!e) return res.status(404).json({ success: false, error: '백과사전에 없는 항목이에요' });
    const recall = EncyDB.markRecall(req.userId, id, toDateStr());
    if (!recall) return res.status(400).json({ success: false, error: '기록하지 못했어요' });
    res.json({ success: true, recall, depth: EncyLib.depthOf({ recalls: recall.count, mine: e.mine }) });
  } catch (e) {
    console.error('[백과사전] 되새김 기록 실패:', e.message);
    res.status(500).json({ success: false, error: '기록하지 못했어요' });
  }
});

/* ── 3단계 공유(12-06) — 설계 §6.6. 비공개 문장은 shareView가 아예 빼므로 공개 응답에 실릴 길이 없다 ── */
app.patch('/api/encyclopedia/entry/:entryId', (req, res) => {
  try {
    const id = String(req.params.entryId || '');
    const e = _encyEntries(req.userId, normalizeMode(req.query.mode || req.body?.mode)).entries.find(x => x.id === id);
    if (!e) return res.status(404).json({ success: false, error: '백과사전에 없는 항목이에요' });
    if (!e.mine?.text) return res.status(400).json({ success: false, error: '내가 쓴 말이 있는 항목만 공유할 수 있어요' });
    const b = req.body || {};
    if (typeof b.public === 'boolean') EncyDB.setPublic(req.userId, id, b.public);
    if (typeof b.featured === 'boolean') {
      const r = EncyDB.setFeatured(req.userId, id, b.featured);
      if (!r.ok) return res.status(400).json({ success: false, error: r.reason === 'max' ? '대표 문장은 5개까지예요' : '공유할 때 보이기를 먼저 켜 주세요' });
    }
    const st = EncyDB.getState(req.userId);
    res.json({ success: true, public: !!st.public[id], featured: st.featured.includes(id) });
  } catch (e) {
    console.error('[백과사전] 공개 설정 실패:', e.message);
    res.status(500).json({ success: false, error: '바꾸지 못했어요' });
  }
});

app.post('/api/encyclopedia/share', (req, res) => {
  try {
    const y = String(req.body?.year || '');
    const year = y === 'all' || /^\d{4}$/.test(y) ? y : toDateStr().slice(0, 4);
    const s = EncyDB.createShare(req.userId, year);
    res.json({ success: true, url: `/share/${s.token}`, year: s.year });
  } catch (e) {
    console.error('[백과사전] 공유 링크 실패:', e.message);
    res.status(500).json({ success: false, error: '공유 링크를 만들지 못했어요' });
  }
});

app.delete('/api/encyclopedia/share', (req, res) => {
  try { EncyDB.deleteShare(req.userId); res.json({ success: true }); }
  catch (e) { res.status(500).json({ success: false, error: '공유를 끄지 못했어요' }); }
});

/* 공개 — 토큰으로만 소유자를 찾는다(전역 requireAuth의 접두 예외 '/api/share/') */
app.get('/api/share/:token', (req, res) => {
  try {
    const owner = EncyDB.findShareOwner(req.params.token);
    if (!owner) return res.status(404).json({ success: false, error: '공유가 꺼졌거나 없는 링크예요' });
    const entries = EncyLib.filterYear(_encyEntries(owner.userId, MODE_PRO).entries, owner.year);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, ...EncyLib.shareView(entries, EncyDB.getState(owner.userId), owner.year) });
  } catch (e) {
    console.error('[백과사전] 공유 조회 실패:', e.message);
    res.status(500).json({ success: false, error: '불러오지 못했어요' });
  }
});
app.get('/share/:token', (req, res) => res.sendFile(path.join(__dirname, 'share.html')));

/* 퀴즈·제목에 쓰는 원본 색인 */
let _questIdx = null;
function _questIndex() {
  if (_questIdx) return _questIdx;
  const kdb = loadKnowledgeDB(), wdb = loadWorkDB(), layers = loadDeepLayers();
  const src = {};
  [...kdb.history_facts, ...loadCourseDB().lessons].forEach(h => { src[h.id] = { kind: 'history', title: h.title, h, deep: layers.deep[h.id] || null }; });
  wdb.classic_quotes.forEach(c => { src[c.id] = { kind: 'classic', title: `${c.book} — ${_kmapPlain(c.author)}`, c }; });
  wdb.idiom_cards.forEach(c => { src[c.id] = { kind: 'idiom', title: `${c.idiom}${c.hanja ? ` ${c.hanja}` : ''}`, c }; });
  wdb.daily_insights.forEach(c => { src[c.id] = { kind: 'insight', title: c.topic || c.headline, c }; });
  (kdb.english_theme_packs || []).forEach(p => { src[p.id] = { kind: 'english', title: p.theme_title, p }; });
  _questIdx = { src, packs: kdb.english_theme_packs || [], wisdom: { classic: wdb.classic_quotes.length, idiom: wdb.idiom_cards.length, insight: wdb.daily_insights.filter(i => !i.retired).length } };
  return _questIdx;
}

/* 역사 편 원문 색인 — 역사 밖 과정 본문(경제 lessons, field 있음)은 뺀다 */
function _questFacts(src) {
  const facts = {};
  for (const [id, s] of Object.entries(src)) if (s.kind === 'history' && (!s.h.field || s.h.field === '역사')) facts[id] = s.h;
  return facts;
}
/* 역사 연표 지도(11-22) — 갈래 다섯(한국·중국·일본·서양·세계), 갈래마다 연재(c:)와 시대 테마(h:)를 시작 연도순으로.
   분류표에 없는 새 편은 갈래 끝 '아직 묶지 않은 이야기'. current = 지금 걷는 단계(고른 과정·테마 → 최근 받은 역사 편의 단계 → 한국 첫 단계).
   backbone = 큰 사건(패널의 '그때 다른 나라는'에만 쓴다). */
function _questHistoryCat(f, cid, { src, layers, catalog, ht, order, item, bossOf, theme }) {
  const facts = _questFacts(src);
  const laneNames = new Set(HistoryTimeline.LANES.map(l => l.lane));
  const series = layers.series.filter(s => laneNames.has(s.lane));
  const placed = new Set([...layers.series.flatMap(s => s.items), ...ht.themes.flatMap(t => t.items),
                          ...ht.business.flatMap(t => t.items), ...Object.keys(ht.aliases)]);
  const unplaced = {};
  Object.keys(facts).filter(id => !placed.has(id)).forEach(id => { (unplaced[HistoryTimeline.laneOfItem(facts[id])] ||= []).push(id); });
  const themes = HistoryTimeline.LANES.map(L => {
    const g = (f.groups || []).find(x => x.lane === L.lane);
    const stages = HistoryTimeline.laneStages(L.lane, { series, themes: ht.themes, courses: catalog.courses || {}, facts, unplaced: unplaced[L.lane] || [] })
      .map((s, i) => { const items = s.itemIds.map(item);
        return { id: s.id, no: i + 1, title: s.title, sub: s.sub, desc: s.desc, years: s.years, kind: s.kind, fixed: true, items, boss: bossOf(s.id, items, s.title, cid) }; });
    return theme(g?.id || L.id, g?.label || L.label, g?.desc || '', stages);
  }).filter(t => t.stages.length);
  const stageIds = new Set(themes.flatMap(t => t.stages.map(s => s.id)));
  const chosen = String(readUsers()[0]?.feed_settings?.daily_knowledge?.course || '');
  const chosenId = chosen.startsWith('h:') ? chosen : chosen ? `c:${chosen}` : '';
  const lastHist = [...order].reverse().map(id => ht.aliases[id] || id).find(id => facts[id]);
  const lastStage = lastHist && themes.flatMap(t => t.stages).find(s => s.items.some(x => x.id === lastHist));
  const current = stageIds.has(chosenId) ? chosenId : lastStage ? lastStage.id : (themes[0]?.stages[0]?.id || '');
  return { id: cid, label: f.label, icon: f.icon, desc: f.desc || '', themes, current, backbone: loadCourseDB().backbone };
}

function buildQuest(userId, mode) {
  const { got: gotRaw, order } = _questGot();
  const ht = loadCourseDB().historyThemes;
  const got = HistoryTimeline.foldAliases(gotRaw, ht.aliases);   // 같은 주제의 예전 글을 받았으면 원래 글이 '받음'
  const { saved, thought } = _questMine(userId, mode);
  const boss = ProgressDB.getBossRecords(userId);
  const { src, packs, wisdom } = _questIndex();
  const layers = loadDeepLayers();
  const { catalog } = loadCourseDB();
  const item = id => ({ id, title: src[id]?.title || id, got: got[id] || null,
    ...(src[id]?.kind === 'history' ? { year: HistoryTimeline.yearOf(src[id].h) } : {}),
    ...(saved.has(id) ? { saved: true } : {}), ...(thought.has(id) ? { thought: true } : {}) });
  const bossOf = (stageId, items, title, cat) => {
    const need = items.filter(i => !i.got).length;
    const rec = boss[stageId];
    return { id: stageId, name: `${title}의 수문장`, emoji: QUEST_BOSS[cat] || '👾',
             state: rec?.clearedAt ? 'cleared' : need ? 'locked' : 'ready', need, best: rec?.best || 0, tries: rec?.tries || 0 };
  };
  /* 받은 순서로 묶는 풀 → 단계들. total = 풀 전체 편수(아직 안 온 칸은 뒤 단계에 빈칸으로) */
  const chunked = (prefix, ids, total, size, cat, label) => {
    const n = Math.max(1, Math.ceil(Math.max(total, ids.length) / size));
    return Array.from({ length: n }, (_, k) => {
      const part = ids.slice(k * size, k * size + size).map(item);
      const slots = Math.min(size, Math.max(total, ids.length) - k * size);
      while (part.length < slots) part.push({ id: null, title: '', got: null });
      const title = `${label} ${k + 1}단계`;
      return { id: `${prefix}:${k + 1}`, no: k + 1, title, desc: `${k * size + 1}~${k * size + slots}번째로 받은 편`, items: part, boss: bossOf(`${prefix}:${k + 1}`, part, title, cat) };
    });
  };
  const seriesStage = (sid, no, cat) => {
    const s = layers.series.find(x => x.id === sid); if (!s) return null;
    const items = s.items.filter(id => src[id]).map(item);
    return { id: `c:${sid}`, no, title: s.title, desc: catalog.courses?.[sid]?.desc || '', fixed: true, items, boss: bossOf(`c:${sid}`, items, s.title, cat) };
  };
  const theme = (id, label, desc, stages) => {
    const all = stages.flatMap(s => s.items);   // 빈 칸(아직 안 온 편)까지 전체
    const gotN = all.filter(i => i.got).length;
    /* 지금 여기 = 아직 다 안 찬 첫 단계 */
    const cur = stages.findIndex(s => s.items.some(i => !i.got));
    return { id, label, desc, stages, total: all.length, got: gotN,
             saved: all.filter(i => i.got && i.saved).length, thought: all.filter(i => i.got && i.thought).length,
             bossCleared: stages.filter(s => s.boss.state === 'cleared').length, current: cur < 0 ? stages.length - 1 : cur };
  };
  const cats = [];
  const fieldCat = { history: 'history', economy: 'economy', science: 'science' };
  for (const f of catalog.fields || []) {
    const cid = fieldCat[f.id] || f.id;
    if (f.soon) { cats.push({ id: cid, label: f.label, icon: f.icon, desc: f.desc || '', soon: true, themes: [] }); continue; }
    if (f.id === 'history') { cats.push(_questHistoryCat(f, cid, { src, layers, catalog, ht, order, item, bossOf, theme })); continue; }
    const themes = (f.groups || []).map(g => theme(g.id, g.label, g.desc || '', g.courses.map((sid, i) => seriesStage(sid, i + 1, cid)).filter(Boolean)))
      .filter(t => t.stages.length);
    /* 경제 — 연재 뒤에 '기업 이야기'(예전 역사 항목 중 기업·산업 사례, history_themes.json business) */
    if (f.id === 'economy') {
      const stages = HistoryTimeline.businessStages(ht.business, _questFacts(src))
        .map((s, i) => { const items = s.itemIds.map(item); return { id: s.id, no: i + 1, title: s.title, sub: s.sub, desc: '', years: s.years, kind: s.kind, fixed: true, items, boss: bossOf(s.id, items, s.title, cid) }; });
      if (stages.length) themes.push(theme('business', '기업 이야기', '회사와 산업이 만든 장면들', stages));
    }
    cats.push({ id: cid, label: f.label, icon: f.icon, desc: f.desc || '', themes });
  }
  /* 영어 — 갈래(비즈니스·생활·여행·미드) > 상황 테마(회의·병원…) = 한 단계. 테마의 팩을 다 받으면 그 테마의 수문장.
     분류표(course_db/english_themes.json)에 없는 팩은 같은 theme_category 갈래 끝의 '그 밖의 상황'으로 — 새 팩이 지도에서 사라지지 않게. */
  const enGroups = loadCourseDB().english || [];
  const enPlaced = new Set(enGroups.flatMap(g => g.themes.flatMap(t => t.packs || [])));
  const enThemes = enGroups.map(g => {
    const stage = (id, title, desc, ids) => {
      const items = ids.filter(x => src[x]?.kind === 'english').map(item);
      return items.length ? { id: `en:${id}`, no: 0, title, desc, fixed: true, items, boss: bossOf(`en:${id}`, items, title, 'english') } : null;
    };
    const stages = g.themes.map(t => stage(t.id, t.label, t.desc || '', t.packs || []));
    stages.push(stage(`${g.id}-etc`, '그 밖의 상황', '아직 테마로 묶이지 않은 팩', packs.filter(p => p.theme_category === g.category && !enPlaced.has(p.id)).map(p => p.id)));
    const live = stages.filter(Boolean);
    live.forEach((s, i) => { s.no = i + 1; });
    return theme(`en-${g.category}`, g.label, g.desc || '', live);
  }).filter(t => t.total);
  cats.splice(1, 0, { id: 'english', label: '영어', icon: '🗽', desc: '상황 테마를 하나씩 깨며 쌓는 실전 표현', themes: enThemes });
  /* 지혜 — 고전·고사성어·인사이트, 받은 순서로 10장씩 */
  cats.push({ id: 'wisdom', label: '지혜', icon: '📜', desc: '매일 한 장, 오늘의 지혜',
    themes: QUEST_WISDOM.map(([k, label, desc]) => theme(`w-${k}`, label, desc,
      chunked(`w-${k}`, order.filter(id => src[id]?.kind === k), wisdom[k], QUEST_CHUNK.wisdom, 'wisdom', label))) });

  /* 레벨 — 받음 10 · 담음 +10 · 생각 +20 (보스 +50은 QUEST_BOSS_ON일 때만) */
  const TITLES = ['입문자', '견습생', '탐험가', '이야기꾼', '학자', '현자', '대가'];
  for (const c of cats) {
    const s = { got: 0, saved: 0, thought: 0, total: 0, bossCleared: 0, bossTotal: 0 };
    c.themes.forEach(t => { s.got += t.got; s.saved += t.saved; s.thought += t.thought; s.total += t.total; s.bossCleared += t.bossCleared; s.bossTotal += t.stages.length; });
    const xp = s.got * 10 + s.saved * 10 + s.thought * 20 + (QUEST_BOSS_ON ? s.bossCleared * 50 : 0);
    let lv = 1, need = 100, base = 0;
    while (xp >= base + need) { base += need; lv++; need += 60; }
    Object.assign(c, s, { xp, level: lv, levelTitle: TITLES[Math.min(lv - 1, TITLES.length - 1)], xpIn: xp - base, xpNeed: need });
  }
  return { success: true, categories: cats };
}

app.get('/api/knowledge-quest', (req, res) => {
  try { res.json(buildQuest(req.userId, req.query.mode || 'PROFESSIONAL')); }
  catch (e) {
    console.warn('[Quest] 실패:', e.message);
    res.status(500).json({ success: false, error: '지식 지도를 만들지 못했어요' });
  }
});

/* 단계 하나 찾기 — 보스 문제·결과 검증용 */
function _questStage(userId, mode, stageId) {
  for (const c of buildQuest(userId, mode).categories) {
    for (const t of c.themes) {
      const s = t.stages.find(x => x.id === stageId);
      if (s) return { cat: c, theme: t, stage: s };
    }
  }
  return null;
}

const _shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const _qHead = t => String(t || '').replace(/\s*\([^)]*\)\s*$/, '').split(' — ')[0].trim();
const _qYear = t => { const m = String(t || '').match(/\(([^)]*\d[^)]*)\)\s*$/); return m ? m[1] : ''; };

/* 받은 지식으로만 문제를 만든다. 오답 보기는 같은 단계 → 같은 종류의 받은 지식 → 같은 종류 전체 순으로 채운다 */
function _questQuestions(stageItems, cat) {
  const { src } = _questIndex();
  const { got } = _questGot();
  const mine = stageItems.filter(i => i.id && i.got && src[i.id]).map(i => i.id);
  const sameKind = k => Object.keys(src).filter(id => src[id].kind === k);
  const pickOpts = (answer, pool) => {
    const opts = [answer];
    for (const o of _shuffle([...new Set(pool)])) { if (opts.length >= 4) break; if (o && !opts.includes(o)) opts.push(o); }
    return opts.length >= 3 ? _shuffle(opts) : null;
  };
  const qs = [];
  /* 지문에 정답이 그대로 들어 있으면 가린다(‘팬아메리칸 항공(팬암)은…’ → ‘○○ ○○(○○)은…’) */
  const mask = (text, answer) => {
    let t = String(text || '');
    String(answer || '').replace(/[()·,]/g, ' ').split(/\s+/).filter(w => w.length >= 2).forEach(w => { t = t.split(w).join('○○'); });
    return t;
  };
  const add = (id, q, prompt, answer, pool) => {
    const options = pickOpts(answer, pool);
    if (options && prompt) qs.push({ id, q, prompt: mask(prompt, answer).slice(0, 320), options, answer: options.indexOf(answer), title: src[id].title });
  };
  for (const id of mine) {
    const s = src[id];
    if (s.kind === 'history') {
      const heads = [...mine, ...sameKind('history').filter(x => got[x])].map(x => src[x].kind === 'history' ? _qHead(src[x].title) : '');
      const fill = sameKind('history').map(x => _qHead(src[x].title));
      add(id, '이 이야기는 누구·무엇의 이야기일까요?', s.deep?.lesson || s.h.summary, _qHead(s.title), [...heads, ...fill.slice(0, 60)]);
      const t = (s.deep?.terms || [])[Math.floor(Math.random() * (s.deep?.terms || []).length)];
      if (t) {
        const terms = mine.flatMap(x => (src[x].deep?.terms || []).map(y => y.t));
        const more = sameKind('history').slice(0, 200).flatMap(x => (src[x].deep?.terms || []).map(y => y.t));
        add(id, '이 설명에 맞는 말은?', t.d, t.t, [...terms, ...more]);
      }
      const yr = _qYear(s.title);
      if (yr) add(id, `‘${_qHead(s.title)}’은 언제의 일일까요?`, s.h.summary, yr, [...mine.map(x => _qYear(src[x].title)), ...sameKind('history').map(x => _qYear(src[x].title))].filter(Boolean));
    } else if (s.kind === 'idiom') {
      add(id, '이 뜻을 가진 고사성어는?', s.c.meaning, s.title, [...mine.map(x => src[x].title), ...sameKind('idiom').map(x => src[x].title)]);
    } else if (s.kind === 'classic') {
      add(id, '이 구절은 어느 책에서 나왔을까요?', `“${s.c.quote}”`, s.title, [...mine.map(x => src[x].title), ...sameKind('classic').map(x => src[x].title)]);
    } else if (s.kind === 'insight') {
      add(id, '이 생각 도구의 이름은?', s.c.headline || s.c.body, s.title, [...mine.map(x => src[x].title), ...sameKind('insight').map(x => src[x].title)]);
    } else if (s.kind === 'english') {
      const exprs = mine.flatMap(x => src[x].p?.expressions || []).map(e => e.expression);
      _shuffle(s.p.expressions || []).slice(0, 2).forEach(e =>
        add(id, '이 뜻을 영어로 하면?', e.meaning, e.expression, [...exprs, ...sameKind('english').flatMap(x => (src[x].p.expressions || []).map(y => y.expression)).slice(0, 300)]));
    }
  }
  /* 한 편에서 너무 많이 나오지 않게 섞어서 최대 8문제 */
  const seen = {}, out = [];
  for (const q of _shuffle(qs)) { if ((seen[q.id] = (seen[q.id] || 0) + 1) > 2) continue; out.push(q); if (out.length >= 8) break; }
  return out;
}

app.get('/api/knowledge-quest/boss/:stageId', (req, res) => {
  try {
    const mode = req.query.mode || 'PROFESSIONAL';
    const hit = _questStage(req.userId, mode, String(req.params.stageId || ''));
    if (!hit) return res.status(404).json({ success: false, error: '없는 단계예요' });
    if (hit.stage.boss.state === 'locked') return res.status(400).json({ success: false, error: `${hit.stage.boss.need}편 더 받으면 보스가 나타나요` });
    const questions = _questQuestions(hit.stage.items, hit.cat.id);
    if (questions.length < 3) return res.status(400).json({ success: false, error: '문제를 만들 만큼 내용이 모이지 않았어요' });
    const hp = Math.min(5, questions.length - 1);
    res.json({ success: true, boss: { ...hit.stage.boss, hp, hearts: 3, stageTitle: hit.stage.title, theme: hit.theme.label, category: hit.cat.label }, questions });
  } catch (e) {
    console.warn('[Quest] 보스 실패:', e.message);
    res.status(500).json({ success: false, error: '보스를 불러오지 못했어요' });
  }
});

app.post('/api/knowledge-quest/boss/:stageId/result', (req, res) => {
  try {
    const mode = req.query.mode || 'PROFESSIONAL';
    const stageId = String(req.params.stageId || '');
    const hit = _questStage(req.userId, mode, stageId);
    if (!hit) return res.status(404).json({ success: false, error: '없는 단계예요' });
    if (hit.stage.boss.state === 'locked') return res.status(400).json({ success: false, error: '아직 도전할 수 없는 단계예요' });
    const score = Math.max(0, Math.min(20, Number(req.body?.score) || 0));
    const won = req.body?.won === true;
    const rec = ProgressDB.recordBossTry(req.userId, stageId, score, won);
    res.json({ success: true, record: rec, firstClear: won && hit.stage.boss.state !== 'cleared' });
  } catch (e) {
    console.warn('[Quest] 결과 저장 실패:', e.message);
    res.status(500).json({ success: false, error: '결과를 저장하지 못했어요' });
  }
});

/* ══════════════════════════════════════════════════════════════
   지식 과정 — GET /api/courses · POST /api/courses/select
   분야 > 갈래 > 과정(단계)과 과정별 '받은 편'을 돌려준다.
   ⚠️ 배달은 프로필 하나(users.json 첫 유저)로 모두에게 같은 카드가 나간다 — 받은 날·고른 과정도 그 프로필의 것이다.
══════════════════════════════════════════════════════════════ */
function _buildWisdomVirtualField(got) {
  const wdb = loadWorkDB();
  const plain = t => String(t || '').replace(/\s*\([^)]*\)\s*$/, '');
  const mkCourse = (id, stage, rawItems) => {
    const meta = WISDOM_ROUTE_META[id];
    const items = rawItems.map(x => ({ id: x.id, title: x.title, got: got[x.id] || null }));
    const done = items.filter(x => x.got).length;
    return {
      id,
      title: meta.title,
      stage,
      desc: meta.desc,
      total: items.length,
      done,
      items,
      relic: meta.relic,
      next: plain(items.find(x => !x.got)?.title || ''),
      isWisdomRoute: true,
    };
  };
  const liberItems = (wdb.classic_quotes || []).map(q => ({
    id: q.id,
    title: `${q.book} — ${_kmapPlain(q.author)}`,
  }));
  const idiomItems = (wdb.idiom_cards || []).map(c => ({
    id: c.id,
    title: `${c.idiom || ''}${c.hanja ? ` ${c.hanja}` : ''}`.trim(),
  }));
  const insightItems = (wdb.daily_insights || [])
    .filter(c => !c.retired || got[c.id])
    .map(c => ({
      id: c.id,
      title: c.topic || c.headline || c.id,
    }));
  const courses = [
    mkCourse('w:liber', 1, liberItems),
    mkCourse('w:idiom', 2, idiomItems),
    mkCourse('w:insight', 3, insightItems),
  ];
  return {
    id: 'wisdom',
    label: '지혜·고전',
    icon: '',
    desc: '동서양 고전, 옛이야기 고사성어, 오늘의 인사이트',
    soon: false,
    isWisdomPool: true,
    guardian: { kind: 'serpent', name: '시간의 바다뱀', song: '수천 년을 살아남은 한 문장의 무게를 아는가?' },
    groups: [{ id: 'wisdom_classics', label: '고전과 통찰', courses }],
    total: courses.reduce((n, c) => n + c.total, 0),
    done: courses.reduce((n, c) => n + c.done, 0),
    coursesDone: courses.filter(c => c.total && c.done === c.total).length,
    coursesTotal: courses.length,
  };
}

function buildCourses(userId = null) {
  const kdb = loadKnowledgeDB();
  const titleOf = new Map([...kdb.history_facts, ...loadCourseDB().lessons].map(i => [i.id, i.title || '']));
  const user    = userId ? getDeliveryUser(userId) : getDefaultUser();
  const feeds   = readDailyFeeds();
  const today   = toDateStr();
  const feedKey = _userFeedDateKey(today, user);
  const got = {};
  for (const rawKey of Object.keys(feeds).sort()) {
    const date = _isFeedDateKeyForUser(rawKey, user);
    if (!date || date > today) continue;
    for (const f of Object.values(feeds[rawKey] || {})) {
      if (f && f.item_id && !got[f.item_id]) got[f.item_id] = date;
    }
  }

  const slots = _deliverySlots(user);
  const kSlots = slots.filter(s => s.field !== 'english');
  const firstKSlot = kSlots[0] || null;
  const chosen = firstKSlot?.courseId || _chosenCourse(user);
  const todayFeeds = feeds[feedKey] || {};
  const todayFeed  = todayFeeds.daily_knowledge;
  const lastId     = todayFeed?.item_id || _lastDeliveredId(['daily_knowledge', 'hist_daily'], user);
  const { catalog } = loadCourseDB();
  const { series }  = loadDeepLayers();
  const openCount = s => s.items.filter(id => titleOf.has(id) && !got[id]).length;

  // 슬롯별 다시 읽기 상태 맵 (courseId -> rrState)
  const rrByCourse = new Map();
  for (const sl of kSlots) {
    if (sl.reread?.id && sl.reread.id === sl.courseId) {
      const st = _rereadStateOf(sl.reread, user);
      if (st && st.left > 0) rrByCourse.set(st.id, st);
    }
  }
  const rrLegacy = _rereadOf(user);
  if (rrLegacy && rrLegacy.left > 0 && rrLegacy.id === chosen && !rrByCourse.has(rrLegacy.id)) {
    rrByCourse.set(rrLegacy.id, rrLegacy);
  }
  const rr = rrByCourse.get(chosen) || null;

  const chosenS = (chosen && !chosen.startsWith('w:') && !chosen.startsWith('h:'))
    ? [series.find(s => s.id === chosen), ..._courseNextStages(chosen)].filter(Boolean).find(openCount)
    : null;
  const current = todayFeed?.series?.id
    || (todayFeed?.wisdomRoute && todayFeed.wisdomRoute !== 'w:mixed' ? todayFeed.wisdomRoute : '')
    || rr?.id
    || chosenS?.id
    || (chosen && chosen.startsWith('w:') && chosen !== 'w:mixed' ? chosen : '')
    || series.find(s => s.items.includes(lastId) && openCount(s))?.id
    || '';

  // 모든 지식 슬롯별로 오늘 실제 배정된 과정 ID(activeCourses) 추적
  const slotStates = kSlots.map((sl, kIdx) => {
    const subId = _slotSubId(kIdx);
    const tf = todayFeeds[subId] || null;
    const activeCourseId = tf?.series?.id
      || (sl.field === 'wisdom' ? (sl.courseId || 'w:mixed') : '')
      || sl.courseId
      || '';
    return {
      knowledgeSlotIndex: kIdx,
      subId,
      field: sl.field,
      courseId: sl.courseId || (sl.field === 'wisdom' ? 'w:mixed' : ''),
      activeCourseId,
      todayTitle: tf?.title || '',
      todayItemId: tf?.item_id || '',
      reread: sl.reread || null,
    };
  });

  const plain = t => String(t || '').replace(/\s*\([^)]*\)\s*$/, '');
  const fields = _courseTree().map(f => {
    const groups = f.groups.map(g => ({
      id: g.id, label: g.label,
      courses: g.courses.map((s, i) => {
        const rrCourse = rrByCourse.get(s.id) || null;
        const again = !!rrCourse;
        const items = s.items.filter(id => titleOf.has(id)).map(id => ({ id, title: plain(titleOf.get(id)), got: got[id] || null, ...(again ? { re: rrCourse.seen.includes(id) } : {}) }));
        const done  = items.filter(x => x.got).length;
        return { id: s.id, title: s.title, stage: i + 1, desc: catalog.courses[s.id]?.desc || '',
                 total: items.length, done, items,
                 ...(again ? { again: { done: items.filter(x => x.re).length, next: plain(items.find(x => !x.re)?.title || ''), since: rrCourse.since } } : {}),
                 relic: catalog.courses[s.id]?.relic || null,
                 next: plain(items.find(x => !x.got)?.title || '') };
      }),
    }));
    const all = groups.flatMap(g => g.courses);
    return { id: f.id, label: f.label, icon: f.icon || '', desc: f.desc || '', soon: !!f.soon || !all.length, groups,
             guardian: f.guardian || null,
             total: all.reduce((n, c) => n + c.total, 0), done: all.reduce((n, c) => n + c.done, 0),
             coursesDone: all.filter(c => c.total && c.done === c.total).length, coursesTotal: all.length };
  });

  // 지혜·고전 가상 분야를 인문·리더십 바로 뒤에 삽입 (역사 -> 인문·리더십 -> 지혜·고전 -> 미술·디자인 ...)
  const wisdomField = _buildWisdomVirtualField(got);
  const leadIdx = fields.findIndex(f => f.id === 'leadership');
  if (leadIdx >= 0) fields.splice(leadIdx + 1, 0, wisdomField);
  else fields.splice(1, 0, wisdomField);

  const allCourses = fields.flatMap(f => f.groups.flatMap(g => g.courses));
  return {
    success: true,
    chosen,
    current,
    delivery_slots: slots,
    slot_states: slotStates,
    knowledge_prefs: _knowledgePrefs(user),
    home_order: _homeOrder(user),
    wisdom_routes: Object.values(WISDOM_ROUTE_META),
    fields,
    stats: {
      parts: allCourses.reduce((n, c) => n + c.done, 0),
      partsTotal: allCourses.reduce((n, c) => n + c.total, 0),
      coursesDone: allCourses.filter(c => c.total && c.done === c.total).length,
      coursesTotal: allCourses.length,
      fieldsStarted: fields.filter(f => f.done > 0).length,
    },
  };
}

app.get('/api/courses', (req, res) => {
  try {
    /* 12-06 백과사전 2단계: 과정마다 수문장의 물음(ask)과 로그인한 유저의 답(answer)을 얹는다 */
    const out = buildCourses(req.userId);
    const asks = loadCourseDB().catalog.courses, answers = EncyDB.getState(req.userId).answers;
    out.fields.forEach(f => f.groups.forEach(g => g.courses.forEach(c => { c.ask = asks[c.id]?.ask || ''; c.answer = answers[c.id] || null; })));
    res.json(out);
  } catch (e) {
    console.warn('[Courses] 실패:', e.message);
    res.status(500).json({ success: false, error: '지식 과정을 불러오지 못했어요' });
  }
});

/**
 * POST /api/courses/select
 * Body: { courseId, knowledgeSlotIndex?, fieldId?, addSlotIfMissing?, replaceKnowledgeSlotIndex?, reread? }
 * '' 를 보내면 해당 슬롯의 과정 고르기를 풀고 분야 내 자동 순서로 이어 준다.
 */
app.post('/api/courses/select', (req, res) => {
  try {
    const courseId = String(req.body?.courseId || '').trim();
    const { series } = loadDeepLayers();
    const isTheme  = courseId.startsWith('h:') && !!_historyThemeOf(courseId);
    const isWisdom = courseId.startsWith('w:') && !!WISDOM_ROUTE_META[courseId];
    const target   = (courseId && !isTheme && !isWisdom) ? series.find(s => s.id === courseId) : null;
    if (courseId && !target && !isTheme && !isWisdom) {
      return res.status(400).json({ success: false, error: '없는 과정이에요' });
    }

    const deliveryTarget = getDeliveryUser(req.userId);
    const users = readUsers();
    const user = users.find(u => u.id === deliveryTarget?.id) || users[0];
    if (!user) return res.status(404).json({ success: false, error: '배달 설정이 아직 없어요' });
    if (!user.feed_settings) user.feed_settings = {};

    const inferredField = String(req.body?.fieldId || '').trim() || _findFieldOfCourse(courseId);
    const kSlotIdx = Number.isInteger(req.body?.knowledgeSlotIndex) ? req.body.knowledgeSlotIndex : null;
    const repSlotIdx = Number.isInteger(req.body?.replaceKnowledgeSlotIndex) ? req.body.replaceKnowledgeSlotIndex : null;
    const reread = !!req.body?.reread && !!target;
    const today = toDateStr();

    const applied = DeliverySlots.applyCourseToSlots(_deliverySlots(user), {
      courseId,
      fieldId: inferredField,
      knowledgeSlotIndex: kSlotIdx,
      addSlotIfMissing: !!req.body?.addSlotIfMissing,
      replaceKnowledgeSlotIndex: repSlotIdx,
      reread,
      today,
      findFieldOfCourse: _findFieldOfCourse,
    });

    if (!applied.ok) {
      return res.status(409).json({
        success: false,
        code: applied.code,
        fieldId: applied.fieldId || inferredField,
        error: applied.error || '과정을 바꾸지 못했어요',
        delivery_slots: _deliverySlots(user),
      });
    }

    user.delivery_slots = applied.slots;
    const nextK = applied.slots.filter(s => s.field !== 'english');
    const cfg = { ...(user.feed_settings.daily_knowledge || {}) };
    cfg.count = nextK.length;
    cfg.fields = nextK.map(s => s.field);
    if (nextK[0]?.courseId && !nextK[0].courseId.startsWith('w:')) cfg.course = nextK[0].courseId;
    else delete cfg.course;
    if (nextK[0]?.reread) cfg.reread = nextK[0].reread;
    else delete cfg.reread;
    user.feed_settings.daily_knowledge = cfg;
    user.updated_at = new Date().toISOString();
    writeUsers(users);

    /* 변경된 슬롯의 오늘 카드가 새 과정과 다르면 해당 슬롯 캐시만 지워 즉시 다시 만들게 한다 */
    let switched = false;
    const changedKIdx = applied.changedKnowledgeSlotIndex;
    const feedKey = _userFeedDateKey(today, user);
    const all = readDailyFeeds();
    if (all[feedKey] && Number.isInteger(changedKIdx) && changedKIdx >= 0) {
      const subId = _slotSubId(changedKIdx);
      const cur = all[feedKey][subId];
      if (cur && !(cur.savedBy && Object.keys(cur.savedBy).length)) {
        const sameSeries = courseId && cur.series?.id === courseId;
        const sameWisdom = courseId && cur.wisdomRoute === courseId;
        if (applied.slotAddedOrReplaced || (courseId && !sameSeries && !sameWisdom)) {
          delete all[feedKey][subId];
          if (!Object.keys(all[feedKey]).length) delete all[feedKey];
          writeDailyFeeds(all);
          switched = true;
        }
      } else if (!cur && applied.slotAddedOrReplaced) {
        switched = true;
      }
    }

    console.log(`[Courses] 과정 선택(${user.id}) — slot#${changedKIdx ?? 0}: ${courseId || '(자동)'}${switched ? ' · 오늘 슬롯 카드 재생성' : ''}`);
    const out = buildCourses(req.userId);
    const asks = loadCourseDB().catalog.courses, answers = EncyDB.getState(req.userId).answers;
    out.fields.forEach(f => f.groups.forEach(g => g.courses.forEach(c => { c.ask = asks[c.id]?.ask || ''; c.answer = answers[c.id] || null; })));
    res.json({
      ...out,
      switched,
      slotAddedOrReplaced: !!applied.slotAddedOrReplaced,
      changedKnowledgeSlotIndex: changedKIdx,
    });
  } catch (e) {
    console.warn('[Courses] 선택 실패:', e.message);
    res.status(500).json({ success: false, error: '과정을 바꾸지 못했어요' });
  }
});

app.get('/api/chronicle/review/:year', async (req, res) => {
  const year = Number(req.params.year);
  if (!Number.isInteger(year) || year < 2000 || year > 2100)
    return res.status(400).json({ success: false, error: '연도가 올바르지 않아요' });
  const rawMode = String(req.query.mode || 'ALL').toUpperCase();
  const mode = rawMode === 'ALL' ? 'ALL' : normalizeMode(rawMode);

  try {
    const items = ItemsDB.getItemsByUser(req.userId, mode === 'ALL' ? undefined : mode)
      .filter(i => String(i.date || i.createdAt || '').startsWith(year + '-'))
      .filter(i => i.type !== 'daily_delivery');

    const fp = items.length + '-' + items.reduce((m, i) => {
      const t = String(i.updatedAt || i.createdAt || '');
      return t > m ? t : m;
    }, '');
    const period = `${year}@${fp}`;

    const lifes = items.filter(i => i.contentType === 'life')
      .sort((a, b) => String(a.date || a.createdAt).localeCompare(String(b.date || b.createdAt)));
    const learned = {};
    items.filter(i => i.contentType !== 'life').forEach(i => {
      const l = _chronicleLearnedLine(i);
      if (l && l[1]) (learned[l[0]] = learned[l[0]] || []).push(l[1]);
    });
    const days = new Set(items.map(i => String(i.date || i.createdAt).slice(0, 10))).size;
    const photos = lifes.reduce((s, i) => s + ((i.life && i.life.photos) || []).length, 0);

    /* 키워드는 태그 칩용 — 모델 입력과 별개로 로컬에서 센다.
       배달 저장분의 keywords에는 내부 태그(cafe_restaurant_en)·날짜·영어 문장 통째가 섞여 있어서
       사람이 붙일 법한 짧은 낱말만 남긴다. */
    const isChipWord = k => typeof k === 'string'
      && k.length >= 2 && k.length <= 14
      && !/[_/?!.]/.test(k)
      && !/\d{4}-\d{2}/.test(k)
      && k.trim().split(/\s+/).length <= 2;
    const kw = {};
    items.forEach(i => ((i.analysis && i.analysis.keywords) || i.keywords || [])
      .forEach(k => { if (isChipWord(k)) kw[k] = (kw[k] || 0) + 1; }));
    const threads = [
      ...Object.entries(learned).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${k} ${v.length}`),
      ...Object.entries(kw).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k),
    ];
    const counts = Object.fromEntries(Object.entries(learned).map(([k, v]) => [k, v.length]));

    /* 캐시는 AI 글만 재사용한다 — 칩·집계는 규칙이 바뀌어도 바로 반영되도록 매번 새로 계산 */
    const cached = SummariesDB.getCachedSummary(req.userId, mode, 'chronicle', period);
    if (cached && req.query.force !== '1') return res.json({ ...cached, threads, counts });

    const base = { success: true, year, mode, days, photos, threads, counts,
                   lifeCount: lifes.length, generatedAt: new Date().toISOString() };

    /* 연말 특별호(stable=1): 기록이 하나 늘 때마다 Opus로 다시 쓰지 않고 그해 마지막 글을 쓴다(숫자는 새로) */
    const latest = SummariesDB.getCachedSummary(req.userId, mode, 'chronicle', `${year}@latest`);
    if (req.query.stable === '1' && latest && latest.aiReview && req.query.force !== '1')
      return res.json({ ...base, aiReview: latest.aiReview, generatedAt: latest.generatedAt });

    if (!items.length) return res.json({ ...base, aiReview: '' });

    /* 모델 입력 — 사진에 붙인 글은 전부(최대 60), 배운 것은 갈래별 표본 */
    const lifeLines = lifes.slice(-60).map(i => {
      const d = String(i.date || i.createdAt).slice(5, 10);
      const meta = [i.life && i.life.location, i.life && i.life.mood].filter(Boolean).join(', ');
      /* '라이프 기록'은 글 없이 저장했을 때 서버가 넣는 기본 제목이라 유저의 글로 취급하지 않는다 */
      const own = i.text || (i.title !== '라이프 기록' ? i.title : '') || '';
      const text = String(own).replace(/\s+/g, ' ').slice(0, 140);
      const n = ((i.life && i.life.photos) || []).length;
      return `- ${d}${meta ? ` (${meta})` : ''}${n ? ` [사진 ${n}]` : ''} ${text}`;
    }).join('\n');
    const learnedBlock = Object.entries(learned).map(([k, v]) =>
      `[${k} ${v.length}개]\n` + v.slice(-12).map(s => `- ${String(s).slice(0, 120)}`).join('\n')).join('\n\n');

    const system = '너는 한 사람의 1년 기록을 읽고 그해를 돌아보는 짧은 글을 써 주는 사람이다. ' +
      '이 글의 목적은 읽는 사람이 "올해 헛살지 않았다"는 것을 자기 기록으로 확인하게 하는 것이다. ' +
      '기록에 실제로 있는 날짜·장소·문장·배운 내용을 구체적으로 짚어라. 기록에 없는 일을 지어내지 마라. ' +
      '과장된 칭찬이나 자기계발 문구 대신, 오래 알던 친구가 담담하게 건네는 말투로 쓴다. ' +
      '한국어로 4~6문장, 한 문단의 평문. 마크다운·목록·제목을 쓰지 않는다.';
    const user = `${year}년 기록 요약 — 기록한 날 ${days}일, 사진 ${photos}장, 자취 ${lifes.length}건.\n\n` +
      `## 사진과 함께 남긴 글 (날짜순)\n${lifeLines || '(없음)'}\n\n` +
      `## 저장한 지식\n${learnedBlock || '(없음)'}`;

    /* 연 1회 수준 호출이라 비용보다 글의 질이 중요하다 — 최신 Opus 사용.
       안전 분류기가 거절하면 서버 측 폴백이 알아서 다른 모델로 넘긴다. */
    const raw = await callClaude({
      model: 'claude-opus-5',
      maxTokens: 8000,
      system,
      messages: [{ role: 'user', content: user }],
      extra: { fallbacks: 'default' },
      betas: ['server-side-fallback-2026-07-01'],
    });

    const result = { ...base, aiReview: raw || '' };
    if (raw) {
      SummariesDB.setCachedSummary(req.userId, mode, 'chronicle', period, result);
      SummariesDB.setCachedSummary(req.userId, mode, 'chronicle', `${year}@latest`, result);
    }
    res.json(result);
  } catch (e) {
    console.error('[연대기 회고] 실패:', e.message);
    res.status(500).json({ success: false, error: '회고를 만들지 못했어요: ' + e.message });
  }
});

/**
 * GET /api/country/:code
 * 여행 아카이브(Feature 5) — data/country_db/<코드>.json을 그대로 서빙.
 * 사전 생성(scripts/buildCountryDB.js) 콘텐츠만 서빙 — 런타임 AI 호출 없음.
 * 모드 격리 무관(직장인/수험생 공용 기능 — items 테이블과 무관한 정적 참고자료).
 */
app.get('/api/country/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!code) return res.status(400).json({ success: false, error: '국가 코드가 필요합니다.' });
  const filePath = path.join(__dirname, 'data', 'country_db', `${code}.json`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, error: '아직 준비되지 않은 국가예요.' });
  }
  try {
    res.json({ success: true, ...JSON.parse(fs.readFileSync(filePath, 'utf8')) });
  } catch {
    res.status(500).json({ success: false, error: '국가 데이터를 불러오지 못했습니다.' });
  }
});

// ══════════════════════════════════════════════════
//  헬스체크 엔드포인트 (Render.com / 로드밸런서용)
// ══════════════════════════════════════════════════

/**
 * GET /health
 * Render.com 헬스체크 + 가동 상태 빠른 확인용
 */
// 루트 접속 시 앱으로 자동 리다이렉트
app.get('/', (req, res) => {
  res.redirect('/index_mobile.html');
});

app.get('/health', (req, res) => {
  let dbItemCount = 0;
  try { const r = _sqlGet('SELECT COUNT(*) AS c FROM items'); dbItemCount = r ? Number(r.c) : 0; } catch {}
  res.json({
    status:    'ok',
    service:   'SJ 지식 서재',
    version:   'v35',
    timestamp: new Date().toISOString(),
    db:        { type: 'sqlite', items: dbItemCount },
    env: {
      gemini:    !!process.env.GEMINI_API_KEY,
      claude:    !!process.env.ANTHROPIC_API_KEY,
      push:      !!(process.env.PUBLIC_VAPID_KEY && process.env.PRIVATE_VAPID_KEY)
    }
  });
});

// ══════════════════════════════════════════════════
//  서버 시작  (0.0.0.0 바인딩 — Render.com 필수)
// ══════════════════════════════════════════════════

// sql.js WASM 초기화는 async — DB 준비 후 listen
initSQLiteDB().then(() => {
app.listen(PORT, '0.0.0.0', async () => {
  console.log('\n┌──────────────────────────────────────────────────────┐');
  console.log('│      SJ 지식 서재 (Knowledge Library) v5              │');
  console.log(`│      http://localhost:${PORT}                           │`);
  console.log('│                                                      │');
  console.log('│  GET  /api/daily-feed           → 배달 피드 (캐시)   │');
  console.log('│  POST /api/daily-feed/generate  → 수동 재생성        │');
  console.log('│  GET  /api/daily-feed/status    → 캐시 상태 확인     │');
  console.log('│  GET  /api/user/settings        → 유저 설정 조회     │');
  console.log('│  PATCH /api/user/settings       → 배달 시간 변경     │');
  console.log('│  GET  /api/push/vapid-key       → VAPID 공개키       │');
  console.log('│  POST /api/push/subscribe       → 푸시 구독 등록     │');
  console.log('│  DELETE /api/push/subscribe     → 구독 해제          │');
  console.log('│  POST /api/push/test            → 테스트 알림 발송   │');
  console.log('│  POST /api/inbox                → 공유 수집 인박스   │');
  console.log('│  GET  /share-handler            → 공유 시트 수신     │');
  console.log('└──────────────────────────────────────────────────────┘\n');

  const geminiOk = !!process.env.GEMINI_API_KEY;
  const claudeOk = !!process.env.ANTHROPIC_API_KEY;
  console.log(`  Gemini API : ${geminiOk ? '✅ 활성화 (피드 AI 생성)' : '⚠  미설정 → Mock 데이터'}`);
  console.log(`  Claude API : ${claudeOk ? '✅ 활성화 (분류·인사이트)' : '⚠  미설정 → 규칙 기반 분류'}`);
  console.log('');

  // 서버 시작 시 즉시 임시 서랍 처리
  reshelfOldInboxItems().catch(() => {});

  // 서버 시작 시 오늘 캐시 상태 확인 — 없으면 즉시 생성
  const today   = toDateStr();
  const user    = getDefaultUser();
  const cached  = getTodayFeeds(today);
  const hasFeed = cached && Object.keys(cached).length > 0;

  if (!hasFeed && user) {
    console.log(`[시작] 오늘(${today}) 피드 캐시 없음 — 백그라운드 생성 시작`);
    buildDailyFeeds(user, false)
      .then(f => console.log(`[시작] 피드 사전 생성 완료 (${Object.keys(f).length}개)`))
      .catch(e => console.error('[시작] 피드 생성 실패:', e.message));
  } else {
    console.log(`[시작] 오늘(${today}) 피드 캐시 존재 (${Object.keys(cached||{}).length}개) — 즉시 반환 준비 완료`);
  }
});
}).catch(e => { console.error('[SQLite] 초기화 실패 — 서버 종료:', e); process.exit(1); });
