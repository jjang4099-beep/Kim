/**
 * core.js — SJ 서재 모바일 앱 공통 기반
 * ────────────────────────────────────────────
 * 역할: 전역 상수 · 공통 유틸 · 전역 상태(state) · 뷰 설정 · Mob 네임스페이스 선언
 * 로드 순서: ① core.js → ② auth·home·feed 등 Mob 메서드 파일 → ③ pwa.js (수험생 ExamMob은 12-06 걷어냄)
 * 모든 도메인 파일은 여기서 선언한 전역(DOMAINS·state·el·fetchJSON 등)과 Mob 객체에 의존한다.
 */

'use strict';

/* ──────────────────────────────────────────────
   Layer 1: 8대 지식 도메인 (서버와 동기)
────────────────────────────────────────────── */
const DOMAINS = {
  business:   { label: '비즈니스·경제', icon: '📈', color: '#10b981' },
  language:   { label: '언어·표현',     icon: '🌐', color: '#3b82f6' },
  humanities: { label: '역사·문명',     icon: '📜', color: '#8b5cf6' },
  psychology: { label: '심리·철학',     icon: '🧠', color: '#ec4899' },
  science:    { label: '과학·기술',     icon: '🔬', color: '#06b6d4' },
  arts:       { label: '문화·예술',     icon: '🎨', color: '#f59e0b' },
  life:       { label: '건강·라이프',   icon: '⚕️', color: '#84cc16' },
  society:    { label: '사회·정치',     icon: '🌍', color: '#f97316' },
};
const CATEGORY_TO_DOMAIN = {
  en:'language', zh:'language', history:'humanities',
  economy:'business', youtube:'business', inbox:'business',
  psychology:'psychology', science:'science', arts:'arts',
  life:'life', society:'society',
};
function getItemDomain(item) {
  if (item.domain && DOMAINS[item.domain]) return item.domain;
  return CATEGORY_TO_DOMAIN[item.category] || 'business';
}

/* ──────────────────────────────────────────────
   유틸 (전역 허용: el·toast·fmt·fmtFull·dayLabel·fetchJSON·parseFeedsArray·toLocalDateStr)
────────────────────────────────────────────── */
const el = id => document.getElementById(id);

function toast(msg, type = '', dur = 3000) {
  const t = el('mobToast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'mob-toast' + (type ? ' ' + type : '');
  t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.hidden = true; }, dur);
}

function fmt(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

function fmtFull(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
}

function dayLabel(d) {
  return ['일','월','화','수','목','금','토'][d.getDay()];
}

/* fetch + AbortController 헬퍼 */
async function fetchJSON(url, options = {}, timeoutMs = 25000) {
  const ctrl  = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, ...options });
    clearTimeout(timer);
    if (!res.ok) {
      /* 서버가 보낸 error 메시지를 살려서 유저에게 전달 */
      let serverMsg = '';
      try { serverMsg = (await res.json())?.error || ''; } catch {}
      throw new Error(serverMsg || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

function parseFeedsArray(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') return Object.values(data);
  return [];
}

/* 로컬 타임존 기준 YYYY-MM-DD (toISOString은 UTC라 한국 새벽에 하루 어긋남) */
function toLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* ──────────────────────────────────────────────
   배달 피드 칩 라벨 맵 (subId → 표시 정보)
────────────────────────────────────────────── */
const FEED_CHIP_MAP = {
  en_expr    : { icon: '🗽', label: 'English',   color: '#4f46e5' },
  zh_expr    : { icon: '🐉', label: '중국어',     color: '#b45309' },
  us_market  : { icon: '📈',  label: '미국 시황', color: '#059669' },
  kr_market  : { icon: '📊',  label: '한국 시황', color: '#0891b2' },
  hist_daily : { icon: '🏛️',  label: '역사',      color: '#92400e' },
  quote_daily: { icon: '💡',  label: '명언',      color: '#7c3aed' },
  idiom_daily: { icon: '📜',  label: '고사성어',  color: '#c2410c' },
  liber_classic: { icon: '📖', label: '고전',     color: '#92400e' },
  insight_daily: { icon: '💡', label: '인사이트', color: '#7c3aed' },
  /* 역사·고사성어·고전·인사이트 통합 피드 (위 네 개는 과거 배달분 표시용으로 남겨둔다) */
  daily_knowledge: { icon: '🧠', label: '지식 한줌', color: '#92400e' },
  /* 지식 한줌의 두 번째 카드(09-28~) — 필터 칩은 지식 한줌 하나로 묶인다 */
  daily_wisdom:    { icon: '📜', label: '오늘의 지혜', color: '#92400e' },
};

/* 영어 단어·구문이 쓰이는 자리와 난이도 라벨 — 배달 카드·서재 상세 공용 (09-28~) */
const WORD_DOMAIN_LABEL = { news: '📰 뉴스', daily: '💬 일상 대화', business: '💼 비즈니스' };
const PATTERN_REGISTER_LABEL = { daily: '💬 일상 대화', business: '💼 비즈니스', any: '🔁 어디서나' };
const LEVEL_LABEL = { beginner: '초급', intermediate: '중급', advanced: '고급' };

/* Archive Row 모노그램 맵 (subId → 약어 코드 + 영문 전칭) */
const FEED_ARCHIVE_MAP = {
  en_expr    : { code: 'EN',  full: 'English Expression' },
  zh_expr    : { code: 'ZH',  full: 'Chinese Expression' },
  us_market  : { code: 'MKT', full: 'Global Market'      },
  kr_market  : { code: 'KRX', full: 'Korean Market'      },
  hist_daily : { code: 'HIS', full: 'Historical Records'  },
  quote_daily: { code: 'QUO', full: 'Quotation'           },
  idiom_daily: { code: 'IDM', full: 'Classical Idiom'     },
  liber_classic: { code: 'LIB', full: 'Liber · Classics' },
  insight_daily: { code: 'INS', full: 'Daily Insight'    },
  /* 09-13 통합 이후의 지식 한줌 — 홈 미리보기에서 역사 + 오늘의 지혜를 한 장으로 묶는다 */
  daily_knowledge: { code: 'HIS', full: '지식 한줌'       },
};

/* ──────────────────────────────────────────────
   전역 상태 — 모든 앱 상태는 이 객체에만 저장
────────────────────────────────────────────── */
const state = {
  record           : null,   /* 홈 [나의 기록] 요약·오늘 끝낸 것(GET /api/record/summary, 11-29) */
  days             : null,   /* 소중한 날 — GET /api/days(다가오는 순·지난 날짜), 11-30 */
  english          : null,   /* 오늘의 영어 — GET /api/english/today(프로필·오늘 한 편·뱅크 상태), 11-30 */
  yiOpen           : false,  /* 연말 특별호 겹창이 열려 있는가(yearissue.js, 12-08) */
  yiFacts          : null,   /* 특별호 장별 데이터 — lib/yearIssue.js issueFacts 결과 */
  yiCardBlob       : null,   /* 엔딩 카드 PNG(1080×1920) */
  yiCardUrl        : '',     /* 엔딩 카드 미리보기 object URL */
  currentUser      : null,   /* 로그인한 유저 { id, email, name, currentMode } — checkAuth()가 채움 */
  currentView      : 'home',
  currentCat       : 'all',
  items            : [],
  searchDebounce   : null,
  selectedImageFile: null,
  selectedImageFiles: [],   /* 다중 사진 첨부(수험생 보관/분석) */
  feedLoaded       : false,
  feedItems        : [],
  courses          : null,   /* 지식 과정 — /api/courses 응답 { chosen, current, fields, stats } */
  courseOpen       : '',     /* 지식 과정 화면에서 펼쳐 둔 과정 id */
  kmCont           : null,   /* 지식의 대륙 — 열어 둔 대륙 id(null = 세계 해도), 12-02 */
  kmLand           : null,   /* 지식의 대륙 — 대륙 화면에서 선택된 땅 key, 12-06 */
  kmLands          : null,   /* 지식의 대륙 — 대륙 화면의 땅 {key: land} (땅 시트용) */
  kmMoment         : null,   /* 지식의 대륙 — 발견·괴수 순간 { m, until } (두 번 그려져도 한 번 보이게) */
  onThisDay        : null,   /* 1년 전 오늘 — { date, years:[{year,ago,date,items}] } (그날 한 번만 받는다) */
  wrongItems       : [],     /* 오답노트 전체(과목 필터·기간 그룹용 캐시) */
  wrongFilter      : 'all',  /* 오답노트 과목 필터 (all | math | korean | …) */
  activeFeedFilter : 'all',
  pendingFeedFilter: null,
  libraryLoaded    : false,
  libraryAIOpen    : false,
  libraryItems     : [],
  libraryFilter    : 'all',
  /* 나의 백과사전(12-06) — 발자취 > 백과사전 */
  ency             : null,     /* GET /api/encyclopedia 응답 */
  encyVol          : 'know',   /* 'know' 지식권 | 'travel' 여행권 */
  encyYear         : '',       /* 'YYYY' | 'all' — 비면 서버가 올해 */
  encyQuery        : '',
  encyMine         : false,    /* 내 언어만 */
  encyMore         : {},       /* 갈래 많은 분야 펼침 { fieldId: true } */
  encyRecallTimer  : null,     /* { id, iv } — 되새김 15초 */
  encyScene        : null,     /* 2단계 수문장 장면 { courseId, data, cards, step } */
  /* 지식 순환 시스템(v87) — 서재 뷰 모드·스마트 태그·캘린더 */
  libraryViewMode  : 'card',   /* 'card' | 'list' | 'calendar' */
  libraryTag       : null,     /* 선택된 스마트 태그(#키워드) */
  libraryCalMonth  : null,     /* 캘린더 뷰가 보는 달 'YYYY-MM' */
  librarySelectedDate: null,   /* 캘린더에서 선택한 날짜 'YYYY-MM-DD' */
  quiz: {
    items   : [],
    current : 0,
    score   : 0,
    answered: [],
    cat     : 'all',
  },
  /* 라이프 서재 */
  lifeItems      : [],
  lifeFilter     : 'all',
  lifeYear       : 'all',
  selectedMood   : '',
  addType        : 'diary',       /* 추가 모달 탭: 'diary'(오늘의 일기) | 'book'(읽은 책) — 12-06 */
  lifePhotos     : [],
  bookPhotos     : [],            /* 읽은 책 사진(최대 3장) */
  lifeNoteId     : null,          /* 공유 사진 저장 후 '한 줄' 붙일 대상 item id */
  /* 카테고리 */
  userCategories : [],
  /* 결산 */
  summaryType    : 'monthly',
  /* 여행 아카이브(Feature 5) */
  currentTravelCountry: null,
};

/* ──────────────────────────────────────────────
   VIEW CONFIG — 신규 뷰는 여기 등록
────────────────────────────────────────────── */
const VIEW_CONFIG = {
  home:    { el:'viewHome',    tabsVisible:false, title:'아카이브',   showHeaderActions:true  },   /* 11-29 재구성: 분야 탭은 발자취로, '오늘'은 홈 안 전환이 맡음 */
  feed:    { el:'viewFeed',    tabsVisible:false, title:'지식 배달',  showHeaderActions:false },
  summary: { el:'viewSummary', tabsVisible:false, title:'발자취',     showHeaderActions:false },
  manage:  { el:'viewManage',  tabsVisible:false, title:'설정',       showHeaderActions:false },
  quiz:    { el:'viewQuiz',    tabsVisible:false, title:'AI 퀴즈',   showHeaderActions:false },
  courses: { el:'viewCourses', tabsVisible:false, title:'배우기',     showHeaderActions:false },
};

/* ══════════════════════════════════════════════
   Mob 네임스페이스 — 메서드 본체는 app_mobile.js 등
   도메인 파일에서 Object.assign(Mob, {…})으로 채운다.
══════════════════════════════════════════════ */
const Mob = {};
