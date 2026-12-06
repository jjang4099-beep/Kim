/**
 * home.js — 홈 화면 + 앱 진입 + 공통 카드·상세·검색
 * ────────────────────────────────────────────
 * 담당: 앱 초기화(init)·모드 전환(직장인/수험생)·테마·뷰 전환(switchView),
 *       홈 피드 렌더(renderFeed/_loadHomeItems), 공통 카드(cardHTML/_cardV/_cardH/
 *       _cardEnglishV/_parseEnglishText), 상세 모달(_toggleDetail/_buildExpandBody),
 *       서재 검색(openSearch/_doSearch), 공통 액션(_catLabel/_openSource/_deleteItem),
 *       전역 이벤트 리스너(click/keydown/DOMContentLoaded)
 * 의존: core.js(전역·유틸·state·Mob). 배달/서재/관리/추가 메서드는 feed/library/manage/add.js.
 * 로드 순서: core.js → home.js → feed/library/manage/add.js → app_exam.js → pwa.js
 */

'use strict';

Object.assign(Mob, {

  /* ────────────────────────────────────────────
     초기화
  ────────────────────────────────────────────── */
  /* 수험생 모드 가림(11-28 사용자: "일단 마스킹, 본질적인 가치에 집중") — 코드는 그대로, 입구만 닫고 모두 직장인 모드로. 다시 열려면 false */
  _EXAM_MASKED: true,

  async init() {
    const loginScreen = el('loginScreen');
    const ok = await this.checkAuth();
    if (!ok) {
      if (loginScreen) loginScreen.hidden = false;
      return;
    }
    /* 가림 중이면 모드 고르기 없이 직장인 모드로(수험생 모드였던 계정도 옮긴다) */
    if (this._EXAM_MASKED && localStorage.getItem('userMode') !== 'work') {
      localStorage.setItem('userMode', 'work');
      this._syncMode('work');
    }
    this._enterAppEntrance();

    const mode = localStorage.getItem('userMode');
    if (!mode) return; // 앱 진입 화면이 모드 선택을 처리함
    this._applyMode(mode);
    this._loadHomeItems();
    this.checkFeedBadge();
    this._initTheme();
    this._checkNewUserOnboarding();
  },

  /** 로그인 확인 후 스플래시→모드선택 진입 화면을 보여준다 (appEntrance) */
  _enterAppEntrance() {
    const entrance = el('appEntrance');
    if (!entrance) return;
    const splash = el('aepSplash');
    const select = el('aepSelect');
    entrance.style.display = 'flex';

    // 모드가 이미 선택된 경우: 로고 스플래시만 잠깐 보여주고 곧바로 앱으로(모드 선택 건너뜀)
    if (localStorage.getItem('userMode')) {
      setTimeout(() => {
        entrance.style.transition = 'opacity 0.4s ease';
        entrance.style.opacity    = '0';
        setTimeout(() => { entrance.style.display = 'none'; }, 400);
      }, 1500);
      return;
    }
    // 최초 진입: Phase 1 → Phase 2 (1.8초 후 스플래시 → 모드 선택)
    setTimeout(() => {
      splash.style.transition = 'opacity 0.4s ease';
      splash.style.opacity    = '0';
      setTimeout(() => {
        splash.style.display = 'none';
        select.style.display = 'flex';
      }, 400);
    }, 1800);
  },

  /**
   * 콜드스타트 온보딩(Feature 3) — 직장인 모드 신규 유저 감지.
   * 수험생 모드는 /api/exam/daily-knowledge가 매 홈 로드마다 오늘 것을 항상 서빙하므로
   * 콜드스타트 공백이 없어 대상 아님.
   */
  async _checkNewUserOnboarding() {
    if (this._modeEnum() !== 'PROFESSIONAL') return;
    if (localStorage.getItem('onboarding-shown')) return;
    try {
      const status = await fetchJSON(`/api/user/status?mode=${this._modeEnum()}`, {}, 8000);
      if (status?.isNewUser) {
        localStorage.setItem('onboarding-shown', '1');
        this._showOnboardingModal();
      }
    } catch {}
  },

  _showOnboardingModal() {
    const modal = document.createElement('div');
    modal.className = 'mob-onboarding-overlay';
    modal.innerHTML = `
      <div class="mob-onboarding-card">
        <h2 class="mob-onboarding-title">반가워요</h2>
        <p class="mob-onboarding-desc">
          매일 오늘의 영어와 지식 한 편이 홈에 와요.<br>
          먼저 영어 수준과 받고 싶은 주제를 골라 볼까요?
        </p>
        <button class="mob-onboarding-btn" onclick="Mob._startWelcomeFeed('english')">영어 고르기</button>
        <button class="mob-onboarding-skip" onclick="Mob._startWelcomeFeed()">홈 둘러보기</button>
      </div>`;
    document.body.appendChild(modal);
  },

  /**
   * 여행 아카이브(Feature 5) — IP 기반 국가 감지(권한 요청 없음).
   * pwa.js 초기화 진입점에서 지연 호출됨. 하루 1회만, 한국(KR)이면 아무것도 안 함.
   */
  async _checkTravelCountry() {
    try {
      const geo = await fetchJSON('https://ipapi.co/json/', {}, 6000);
      const code = geo?.country_code;
      if (!code || code === 'KR') return;

      const today = toLocalDateStr(new Date());
      const lastShown = localStorage.getItem('travel-country-shown');
      if (lastShown === `${code}-${today}`) return;   /* 하루 1회만 */
      localStorage.setItem('travel-country-shown', `${code}-${today}`);

      await this._showTravelBanner(code);
    } catch (e) {
      console.warn('[Travel] 국가 감지 실패:', e.message);
    }
  },

  /* 국가 데이터가 준비돼 있으면(사전 생성 콘텐츠만) 홈 상단에 배너 표시 */
  async _showTravelBanner(countryCode) {
    try {
      const data = await fetchJSON(`/api/country/${countryCode}`, {}, 8000);
      state.currentTravelCountry = data;

      document.getElementById('travelBanner')?.remove();
      const banner = document.createElement('div');
      banner.className = 'mob-travel-banner';
      banner.id = 'travelBanner';
      banner.innerHTML = `
        <span class="mob-travel-banner-icon"><i class="ti ti-plane" aria-hidden="true"></i></span>
        <span class="mob-travel-banner-text">${data.name} 도착을 환영해요</span>
        <button type="button" onclick="Mob._openTravelArchive()">더 알아보기</button>
        <button type="button" class="mob-travel-banner-close" aria-label="닫기" onclick="this.parentElement.remove()">
          <i class="ti ti-x"></i>
        </button>`;
      el('viewHome')?.prepend(banner);
      toast(`${data.name}에 도착했어요. 여행 정보를 확인해 보세요`, 'ok', 5000);
    } catch {
      /* 아직 생성 안 된 국가는 조용히 스킵 — 에러 노출 안 함 */
    }
  },

  _openTravelArchive() {
    const data = state.currentTravelCountry;
    if (!data) return;

    document.getElementById('travelFullscreen')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'mob-travel-fullscreen';
    overlay.id = 'travelFullscreen';
    overlay.innerHTML = `
      <div class="mob-travel-header">
        <button onclick="document.getElementById('travelFullscreen').remove()"><i class="ti ti-x"></i></button>
        <span>${data.name} 아카이브</span>
      </div>
      <div class="mob-travel-tabs">
        <button class="active" onclick="Mob._travelTab('overview',this)">개요</button>
        <button onclick="Mob._travelTab('history',this)">역사</button>
        <button onclick="Mob._travelTab('culture',this)">문화</button>
        <button onclick="Mob._travelTab('language',this)">언어</button>
        <button onclick="Mob._travelTab('practical',this)">실용정보</button>
      </div>
      <div class="mob-travel-content" id="travelContent"></div>`;
    document.body.appendChild(overlay);
    this._travelTab('overview', overlay.querySelector('.mob-travel-tabs button'));
  },

  _travelTab(tab, btn) {
    document.querySelectorAll('.mob-travel-tabs button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const data    = state.currentTravelCountry;
    const content = el('travelContent');
    if (!content || !data) return;

    const langLabel = { shopping: '쇼핑', restaurant: '식당', transport: '이동', emergency: '긴급' };

    const renderers = {
      overview: () => `
        <p class="mob-travel-summary">${data.overview.summary}</p>
        <div class="mob-travel-info-grid">
          <div>수도<b>${data.overview.capital}</b></div>
          <div>언어<b>${data.overview.language}</b></div>
          <div>통화<b>${data.overview.currency}</b></div>
          <div>시차<b>${data.overview.timezoneDiff}</b></div>
          <div>전압<b>${data.overview.voltage}</b></div>
        </div>`,
      history: () => data.history.map(h => `
        <div class="mob-travel-history-item">
          <span class="mob-travel-history-era">${h.era} · ${h.year}</span>
          <p>${h.event}</p>
        </div>`).join(''),
      culture: () => `
        <div class="mob-travel-culture-section">
          <h4>에티켓</h4>
          <ul>${data.culture.etiquette.map(e => `<li>${e}</li>`).join('')}</ul>
          <h4>음식</h4>
          <ul>${data.culture.food.map(f => `<li>${f}</li>`).join('')}</ul>
          <h4>알아두면 좋은 것</h4>
          <ul>${data.culture.funFacts.map(f => `<li>${f}</li>`).join('')}</ul>
        </div>`,
      language: () => Object.entries(data.language).map(([cat, phrases]) => `
        <div class="mob-travel-lang-section">
          <h4>${langLabel[cat] || cat}</h4>
          ${phrases.map(p => `
            <div class="mob-travel-phrase">
              <span>${p.ko}</span>
              <span class="mob-travel-phrase-local">${p.local} <i>(${p.pron})</i></span>
            </div>`).join('')}
        </div>`).join(''),
      practical: () => `
        <div class="mob-travel-practical">
          <div class="mob-travel-practical-item"><b>긴급전화</b> ${data.practical.emergencyPhone}</div>
          <div class="mob-travel-practical-item"><b>비자</b> ${data.practical.visa}</div>
          <h4>실용 팁</h4>
          <ul>${data.practical.tips.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>`,
    };

    content.innerHTML = renderers[tab] ? renderers[tab]() : '';
  },

  /* 웰컴 피드 — AI 호출 없는 DB-first 구독 4종만 즉시 렌더(cardHTML 재사용) */
  /* 처음 온 사람 — 11-30: 옛 배달 화면 대신 홈에 머물거나 영어 설정으로 */
  _startWelcomeFeed(to) {
    document.querySelector('.mob-onboarding-overlay')?.remove();
    if (to === 'english') { this.switchView('courses', el('bnLearn')); this.learnTab('list'); }
  },

  setMode(mode) {
    if (this._EXAM_MASKED && mode === 'exam') mode = 'work';   // 수험생 모드 가림 중
    const prevMode = localStorage.getItem('userMode');
    localStorage.setItem('userMode', mode);
    const switching = prevMode && prevMode !== mode;
    /* 서버에 현재 모드를 알린다 — '시기'(언제부터 언제까지 수험생이었나)가 여기서 쌓인다.
       ⚠️ 소급이 안 되는 기록이라 실패해도 앱 동작은 막지 않고 조용히 넘어간다.
       (이 호출이 없던 동안 users.current_mode는 가입 기본값에 멈춰 있었다) */
    this._syncMode(mode);
    /* 떠나는 모드의 표시 상태를 메모리 버킷에 보관(서버 데이터 아님, 순수 클라이언트 캐시) */
    if (switching) this._snapshotMode(prevMode);

    const enter = () => {
      this._applyMode(mode);
      /* 이번 세션에 이미 열었던 모드면 → 캐시 복원으로 깜빡임 없이 즉시 렌더 */
      const restored = switching && this._restoreMode(mode);
      if (restored) {
        this.renderFeed(state.items);
        this.checkFeedBadge();
        this._loadHomeItems(state.currentCat, true);   /* 조용히 최신화(스피너·빈화면 없음) */
        if (state.currentView === 'summary') this._loadLibraryView(true);
        if (state.currentView === 'feed')    this._loadFeedView(true);
        if (state.currentView === 'manage')  this._loadManageView();
      } else {
        /* 첫 진입(또는 첫 모드 선택) — 기존대로 격리 초기화 후 로드 */
        if (switching) this._resetModeState();
        this._loadHomeItems();
        this.checkFeedBadge();
        if (state.currentView === 'manage')  this._loadManageView();
        if (state.currentView === 'summary') this._loadLibraryView(true);
        if (state.currentView === 'feed')    this._loadFeedView(true);
      }
    };

    const entrance = el('appEntrance');
    const isVisible = entrance && entrance.style.display !== 'none';
    if (isVisible) {
      entrance.classList.add('app-entrance-out');
      setTimeout(() => { entrance.style.display = 'none'; enter(); }, 650);
    } else {
      enter();
    }
  },

  /** 현재 모드를 서버에 동기화 (실패해도 앱 흐름을 막지 않는다)
      _modeEnum()은 localStorage를 읽으므로 호출 순서에 기대지 않도록 인자로 변환한다 */
  async _syncMode(mode) {
    const enumMode = mode === 'exam' ? 'EXAM_PREP' : 'PROFESSIONAL';
    try {
      await fetchJSON('/api/auth/mode', {
        method : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ mode: enumMode }),
      }, 8000);
    } catch { /* 오프라인·비로그인 — 다음 전환 때 다시 기록된다 */ }
  },

  /* 모드별 표시 상태 버킷 — 전환해도 다시 안 받게 메모리에 보관 */
  _modeBuckets: { work: null, exam: null },

  /** 현재 화면 상태를 해당 모드 버킷에 스냅샷 */
  _snapshotMode(mode) {
    this._modeBuckets[mode] = {
      items:            state.items,
      feedItems:        state.feedItems,
      feedLoaded:       state.feedLoaded,
      examDaily:        state.examDaily,
      currentCat:       state.currentCat,
      activeFeedFilter: state.activeFeedFilter,
      examSavedIds:     this._examSavedIds,
    };
  },

  /** 모드 버킷이 있으면 화면 상태를 복원하고 true. 없으면 false */
  _restoreMode(mode) {
    const b = this._modeBuckets[mode];
    if (!b) return false;
    state.items            = b.items     || [];
    state.feedItems        = b.feedItems || [];
    state.feedLoaded       = b.feedLoaded;
    state.examDaily        = b.examDaily || null;
    state.currentCat       = b.currentCat || 'all';
    state.activeFeedFilter = b.activeFeedFilter || 'all';
    this._examSavedIds     = b.examSavedIds;
    /* 서재는 모드별 DOM 오염 방지 위해 방문 시 재조회하도록 무효화 */
    state.libraryItems  = [];
    state.libraryLoaded = false;
    /* 홈 탭 active 표시도 복원 */
    document.querySelectorAll('.mob-tab').forEach(t =>
      t.classList.toggle('active', t.dataset.cat === state.currentCat));
    return true;
  },

  /** 현재 세션 모드를 서버 격리 ENUM으로 변환 ('exam'→EXAM_PREP, 그 외→PROFESSIONAL) */
  _modeEnum() {
    return localStorage.getItem('userMode') === 'exam' ? 'EXAM_PREP' : 'PROFESSIONAL';
  },

  /** 모드 전환 시 이전 모드의 흔적이 남지 않도록 전역 상태를 완전 초기화 */
  _resetModeState() {
    state.items         = [];
    state.feedItems     = [];
    state.feedLoaded    = false;
    state.libraryItems  = [];
    state.libraryLoaded = false;
    state.onThisDay     = null;
    state.courses       = null;
    state.courseOpen    = '';
    state.currentCat    = 'all';
    state.activeFeedFilter = 'all';
    /* 지식 순환 상태 — 이전 모드 태그/날짜 선택이 넘어오지 않도록 초기화 */
    state.libraryTag          = null;
    state.librarySelectedDate = null;
    state.libraryCalMonth     = null;
    const feed = el('mobFeed');
    if (feed) feed.innerHTML = '';
  },

  _applyMode(mode) {
    document.body.dataset.mode = mode;
    el('modeBtnExam')?.classList.toggle('active', mode === 'exam');
    el('modeBtnWork')?.classList.toggle('active', mode === 'work');
    if (mode === 'exam') {
      ExamMob.init();
      el('examHomeHeader')?.removeAttribute('hidden');
      el('examSubjectRow')?.removeAttribute('hidden');
      el('examDashboard')?.removeAttribute('hidden');
    } else {
      el('examHomeHeader')?.setAttribute('hidden', '');
      el('examSubjectRow')?.setAttribute('hidden', '');
      el('examDashboard')?.setAttribute('hidden', '');
    }
    /* 사진 첨부 버튼 세트는 선택 시점에 모드별로 토글되므로 여기선 항상 숨김 리셋 */
    el('examImgBtnRow')?.setAttribute('hidden', '');
    el('mobImgSubmitBtn')?.setAttribute('hidden', '');
  },

  /* ══════════════════════════════════════════
     테마 환경설정 (라이트 Papyrus / 다크 Midnight)
  ══════════════════════════════════════════ */
  _initTheme() {
    const saved = localStorage.getItem('app-theme') || 'light'; // 기본: Papyrus
    document.documentElement.setAttribute('data-theme', saved);
    this._syncThemeButtons(saved);
    this._syncThemeColor(saved);
  },

  /* 12-06: 폰 상단 막대 색을 종이(라이트)·밤 수첩(다크)에 맞춘다 — 전엔 옛 파랑(#2563eb) 고정 */
  _syncThemeColor(theme) {
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', theme === 'dark' ? '#161513' : '#F3F5F2');
  },

  _setTheme(theme, btn) {
    localStorage.setItem('app-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    this._syncThemeColor(theme);
    document.querySelectorAll('iframe.embed-frame').forEach(f => { try { f.contentDocument?.documentElement.setAttribute('data-theme', theme); } catch {} });
    this._syncThemeButtons(theme);
    const lbl = el('themeActiveLabel');
    if (lbl) {
      lbl.textContent = theme === 'light'
        ? '라이트로 바꿨어요.'
        : '다크로 바꿨어요.';
    }
  },

  _syncThemeButtons(theme) {
    document.querySelectorAll('#themeSegButtons .mvw-theme-seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.theme === theme);
    });
  },

  /* ── 배우기·발자취 안 보기 전환(11-29 재구성 3·4단계) ──
     지식 지도·연대기는 chronicle.html을 '앱 속 보기'(?embed=)로 iframe에 띄운다 — 처음 열 때만 불러온다 */
  _savedTab(key, def) { try { return localStorage.getItem(key) || def; } catch { return def; } },
  _embedLoad(paneId) {
    const f = el(paneId)?.querySelector('iframe');
    if (f && !f.src) f.src = f.dataset.src;
  },
  learnTab(tab) {
    const map = tab !== 'list';
    try { localStorage.setItem('learnTab', map ? 'map' : 'list'); } catch {}
    el('viewCourses')?.classList.toggle('is-map', map);
    el('learnTabMap')?.setAttribute('aria-selected', map);
    el('learnTabList')?.setAttribute('aria-selected', !map);
    if (map) { this.kmTimeline?.(false); this.renderKMap?.(); }   /* 12-01: 지식의 대륙(앱 안 지도), 연표는 그 안의 링크로 */
  },
  footTab(tab) {
    const t = ['chron', 'days', 'all'].includes(tab) ? tab : 'chron';
    try { localStorage.setItem('footTab', t); } catch {}
    const v = el('viewSummary');
    v?.classList.toggle('is-chron', t === 'chron');
    v?.classList.toggle('is-days', t === 'days');
    el('footTabChron')?.setAttribute('aria-selected', t === 'chron');
    el('footTabDays')?.setAttribute('aria-selected', t === 'days');
    el('footTabAll')?.setAttribute('aria-selected', t === 'all');
    const allTab = el('footTabAll'); if (allTab) allTab.textContent = this._encyOn?.() ? '백과사전' : '모아 보기';   /* 수험생 모드는 옛 모아 보기 */
    if (t === 'chron') this._embedLoad('footChron');
    if (t === 'days') this.renderDays?.();
    /* 12-06 백과사전 — 직장인 모드에서 '백과사전' 탭은 새 화면, 옛 배운 것·일상 기록은 숨김(수험생 모드는 그대로) */
    const ency = t === 'all' && this._encyOn?.();
    v?.classList.toggle('is-ency', !!ency);
    const box = el('footEncy'); if (box) box.hidden = !ency;
    ['libMainTypeBar', 'knowledgeLibraryPanel', 'lifeLibrary'].forEach(id => el(id)?.classList.toggle('ency-off', !!ency));
    if (ency) this.loadEncy();
  },

  /* ══════════════════════════════════════════
     SPA 뷰 전환
  ══════════════════════════════════════════ */
  switchView(viewName, navBtn) {
    const config = VIEW_CONFIG[viewName];
    if (!config) return;

    document.querySelectorAll('.mob-view').forEach(v => v.classList.remove('active'));
    el(config.el)?.classList.add('active');

    document.body.classList.toggle('tabs-hidden', !config.tabsVisible);

    el('mobHeaderTitle').textContent = config.title;
    const actions = el('mobHeaderActions');
    if (actions) actions.hidden = !config.showHeaderActions;

    document.querySelectorAll('.mob-nav-btn').forEach(b => b.classList.remove('active'));
    navBtn?.classList.add('active');

    if (viewName === 'home')    this.renderFeed(state.items);
    if (viewName === 'feed')    this._loadFeedView();
    if (viewName === 'courses') { this.learnTab(this._savedTab('learnTab', 'list')); this._loadCoursesView(); }   /* 배우기 — 내 공부(영어 포함) / 지식 지도 */
    if (viewName === 'summary') { this.footTab(this._savedTab('footTab', 'chron')); this._loadFootStats(); }                         /* 발자취 — 연대기 / 모아 보기 */
    if (viewName === 'manage')  {
      this._loadManageView();
      const mode = document.body.dataset.mode;
      el('modeBtnExam')?.classList.toggle('active', mode === 'exam');
      el('modeBtnWork')?.classList.toggle('active', mode === 'work');
      if (mode === 'exam') {
        el('examDashboard')?.removeAttribute('hidden');
        ExamMob._loadWeaknessAnalysis();
        ExamMob._restoreExamSettings();
      } else {
        el('examDashboard')?.setAttribute('hidden', '');
      }
    }
    if (viewName === 'summary') {
      if (!this._encyOn?.()) this._loadLibraryView(true);   /* 탭 포커스마다 항상 fresh fetch — 직장인 모드는 백과사전(footTab)이 불러옴 */
      if (document.body.dataset.mode === 'exam') {
        el('libTypeTabs')?.removeAttribute('hidden');
      }
    }

    state.currentView = viewName;
  },

  /* ══════════════════════════════════════════
     홈 뷰 — 지식 피드
  ══════════════════════════════════════════ */
  async _loadHomeItems(cat) {
    const feed = el('mobFeed');
    const load = el('mobLoading');
    if (load) load.style.display = 'flex';

    const catParam = cat || state.currentCat;

    /* ① 아카이브 먼저 — 로딩 스피너 즉시 해제 (모드 격리 쿼리) */
    const modeParam = `mode=${this._modeEnum()}`;
    try {
      const domainParam = catParam && catParam !== 'all' ? `domain=${catParam}&` : '';
      const data = await fetchJSON(`/api/items?${domainParam}${modeParam}&limit=500`, {}, 20000);
      state.items = parseFeedsArray(data?.items ?? data);
      this.renderFeed(state.items);
      this._loadOnThisDay();
    } catch (e) {
      if (feed) feed.innerHTML = `<div class="mob-loading" style="color:#ef4444">
        <i class="ti ti-alert-circle"></i> 불러오기 실패 — 새로고침 해주세요
      </div>`;
    } finally {
      if (load) load.style.display = 'none';
    }

    /* ② 수험생 모드 — 오늘의 영어단어 + 한국사 배달 (직장인 배달 원천은 배제) */
    if (this._modeEnum() === 'EXAM_PREP') {
      state.feedItems = [];
      try {
        const ex = await fetchJSON('/api/exam/daily-knowledge', {}, 10000);
        if (ex?.success) {
          state.examDaily = ex;
          this.renderFeed(state.items);
        }
      } catch {}
      return;
    }

    /* ③ 배달 피드 미리보기 — 직장인(전문직) 모드 전용 */
    if (state.feedItems.length > 0) return;
    try {
      const status = await fetchJSON('/api/daily-feed/status', {}, 5000);
      if (!status?.allReady) return;   /* 미생성 상태면 스킵 — 배달탭에서 생성 */
      if (this._welcomeFeedActive) return;
      const data = await fetchJSON(`/api/daily-feed?${modeParam}`, {}, 20000);
      /* await 사이 온보딩 웰컴 피드가 먼저 표시됐을 수 있음 — 할당 직전 재확인(Feature 3 — 레이스 방지) */
      if (this._welcomeFeedActive) return;
      state.feedItems = parseFeedsArray(data?.feeds ?? data?.items ?? data);
      this.renderFeed(state.items);
    } catch {}
  },

  setTab(cat, btn) {
    state.currentCat = cat;
    document.querySelectorAll('.mob-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    this._loadHomeItems(cat);
  },

  /* ══════════════════════════════════════════
     홈 피드 렌더링 — 날짜 섹션 분리
  ══════════════════════════════════════════ */
  /* ══════════════════════════════════════════
     홈 — 수첩과 형광펜(11-29 앱 재구성 2단계)
     [오늘]: 오늘 할 것(영어 표현·지식 한줌) — 열면 끝낸 것으로 형광펜.  [나의 기록]: 이번 주·이번 달·내 문장.
     설계: docs/superpowers/specs/2026-11-29-app-restructure-design.md §6.1
  ══════════════════════════════════════════ */
  /* 저장 항목 한 줄 이름 — 제목이 없으면 요약·본문 앞부분 */
  _hmItemLabel(i) {
    const fd = i.feedData || {};
    const t = String(
      i.title || fd.title || fd.topic || fd.idiom || i.analysis?.title || fd.quote || i.summary || i.text || ''
    ).replace(/\s+/g, ' ').trim();
    return t ? (t.length > 40 ? t.slice(0, 38) + '…' : t) : '이름 없는 기록';
  },
  _hmEsc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },

  /** 아래에서 올라오는 창(.en-sheet) 끌어내려 닫기 — 영어 표현 카드·소중한 날·지식의 대륙 시트 공용.
      12-02 사용자 제보: 손잡이가 있는데 끌면 안쪽 스크롤만 튕기고 닫히지 않았다(끌기 처리가 없었음).
      패널이 맨 위까지 스크롤된 상태에서 아래로 끌면 손가락을 따라 내려오고, 80px 넘게 또는 빠르게 튕기면 close(), 덜 끌면 제자리. */
  _sheetDrag(sheet, close) {
    const panel = sheet?.querySelector('.en-sheet__panel');
    if (!panel || panel._drag) return;
    panel._drag = true;
    let y0 = 0, t0 = 0, dy = 0, on = false;
    panel.addEventListener('touchstart', ev => {
      on = panel.scrollTop <= 0;
      y0 = ev.touches[0].clientY; t0 = Date.now(); dy = 0;
    }, { passive: true });
    panel.addEventListener('touchmove', ev => {
      if (!on) return;
      if (panel.scrollTop > 0) { on = false; panel.style.transform = ''; return; }   // 안쪽을 스크롤하던 중이면 끌기 아님
      dy = ev.touches[0].clientY - y0;
      if (dy <= 0) { panel.style.transform = ''; return; }                        // 위로 밀면 평소처럼 스크롤
      if (ev.cancelable) ev.preventDefault();                                      // 튕김 대신 창이 따라 내려오게
      panel.style.transition = 'none';
      panel.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    const end = () => {
      if (!on) return;
      on = false;
      panel.style.transition = '';
      const fast = dy > 30 && dy / Math.max(1, Date.now() - t0) > 0.5;
      panel.style.transform = '';
      if (dy > 80 || fast) close();
    };
    panel.addEventListener('touchend', end);
    panel.addEventListener('touchcancel', end);
  },

  _renderHomeNotebook(items) {
    const feed = el('mobFeed'), load = el('mobLoading');
    if (!feed) return;
    const now = new Date();
    const tab = (() => { try { return localStorage.getItem('homeTab') === 'record' ? 'record' : 'today'; } catch { return 'today'; } })();
    feed.innerHTML = `<div class="hm">
      <p class="hm-date">${now.getMonth() + 1}월 ${now.getDate()}일 ${dayLabel(now)}요일</p>
      <div class="hm-switch" role="tablist" aria-label="홈 보기">
        <button type="button" role="tab" id="hmTabToday" aria-selected="${tab === 'today'}" onclick="Mob.hmSwitch('today')">오늘</button>
        <button type="button" role="tab" id="hmTabRecord" aria-selected="${tab === 'record'}" onclick="Mob.hmSwitch('record')">나의 기록</button>
      </div>
      <section id="hmToday" role="tabpanel" ${tab === 'today' ? '' : 'hidden'}>${this._hmTodayHTML(items)}</section>
      <section id="hmRecord" role="tabpanel" ${tab === 'record' ? '' : 'hidden'}><p class="hm-quiet">기록을 펼치는 중이에요</p></section>
    </div>`;
    if (load) { feed.prepend(load); load.style.display = 'none'; }
    this._hmLoadRecord();
    this._dyHomeInsert?.();   /* 소중한 날이 사흘 안이면 [오늘] 맨 위에 한 줄 */
    if (!state.english) this._enLoadToday().then(() => {   /* 오늘의 영어가 오면 [오늘] 목록을 다시 그린다 */
      const box = el('hmToday'); if (!box) return;
      box.innerHTML = this._hmTodayHTML(items);
      if (state.record) this._hmMarkToday(state.record);
      this._dyHomeInsert?.();
    });
  },

  hmSwitch(tab) {
    try { localStorage.setItem('homeTab', tab); } catch {}
    el('hmToday').hidden = tab !== 'today';
    el('hmRecord').hidden = tab !== 'record';
    el('hmTabToday')?.setAttribute('aria-selected', tab === 'today');
    el('hmTabRecord')?.setAttribute('aria-selected', tab === 'record');
  },

  /* 오늘 할 것 — 배달 묶음당 한 줄. part = 끝냄 기록 이름(db/dailyDone PARTS) */
  _hmTasks() {
    const feeds = this._orderFeeds(state.feedItems || []);
    const wisdom = feeds.find(f => f.subId === 'daily_wisdom');
    const tasks = [];
    const en = this._enTask?.(); if (en) tasks.push(en);   /* 11-30: 영어는 오늘의 영어 한 편(표현 7개 배달은 없앰) */
    for (const f of feeds) {
      if (f.subId === 'en_expr') {
        const n = f.vocabEntries?.length || 0;
        tasks.push({ part: 'english', group: 'en_expr', kicker: n ? `영어 표현 ${n}개` : '영어 표현',
          title: String(f.title || '오늘의 영어 표현').replace(/^\[[^\]]+\]\s*/, ''), sub: f.summary || '' });
      } else if (f.subId === 'daily_knowledge') {
        const sr = f.series;
        const subParts = [f.period, f.region && !String(f.period || '').includes(f.region) ? f.region : ''].filter(Boolean);
        tasks.push({ part: 'knowledge', group: 'daily_knowledge',
          kicker: sr ? `역사, ${sr.title} 연재 ${sr.no}편째` : '역사',
          title: f.title || '오늘의 역사', sub: subParts.join(', ') });
      } else if (f.subId === 'daily_wisdom') {   /* 12-01: 역사와 따로 — 홈 세 줄(영어 · 역사 · 오늘의 지혜) */
        /* 12-02: 갈래마다 칸이 다르다 — 고사성어는 뜻, 인사이트는 한 줄 머리말을 아래에 */
        const w = f.subType === 'idiom'   ? { k: '오늘의 지혜, 고사성어', t: f.idiom || f.title, s: f.meaning }
                : f.subType === 'insight' ? { k: '오늘의 지혜', t: f.topic || f.title, s: f.headline }
                : { k: '오늘의 지혜', t: f.quote || f.title, s: [f.book, f.author && f.author !== f.book ? f.author : ''].filter(Boolean).join(', ') };
        tasks.push({ part: 'wisdom', group: 'daily_wisdom', kicker: w.k, title: w.t || '오늘의 지혜', sub: w.s || '' });
      }
    }
    return tasks;
  },

  _hmTodayHTML(items) {
    const e = s => this._hmEsc(s);
    const done = state.record?.done || {};
    const tasks = this._hmTasks();
    const todayKey = toLocalDateStr(new Date());
    const diariesToday = (items || [])
      .filter(i => i && i.contentType === 'life' && (i.date ? String(i.date).slice(0, 10) : toLocalDateStr(new Date(i.createdAt))) === todayKey)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const savedToday = (items || []).filter(i => i && i.type !== 'daily_delivery' && i.contentType !== 'life' && toLocalDateStr(new Date(i.createdAt)) === todayKey);
    const rows = tasks.map(t => `<li>
        <button type="button" class="hm-task${done[t.part] ? ' is-done' : ''}" onclick="Mob.hmOpen('${t.part}','${t.group}')">
          <span class="hm-kicker">${e(t.kicker)}</span>
          <span class="hm-title"><span class="${done[t.part] ? 'hl-mark' : ''}">${e(t.title)}</span></span>
          ${t.sub ? `<span class="hm-sub">${e(t.sub.length > 70 ? t.sub.slice(0, 68) + '…' : t.sub)}</span>` : ''}
        </button></li>`).join('');
    const empty = !tasks.length ? `<p class="hm-quiet">오늘 받을 것을 준비하고 있어요. 잠시 뒤에 다시 열어 주세요.</p>` : '';
    /* 12-06 오늘의 일기 — 홈 메인 장의 4번째 자리(안 썼으면 조용한 빈 칸, 쓰면 사진+일기가 채워짐) */
    const diary = this._hmDiaryHTML(diariesToday);
    const saved = savedToday.length ? `<div class="hm-block"><p class="hm-label">오늘 담은 것</p><ul class="hm-mini">${savedToday.slice(0, 4).map(i =>
        `<li>${e(this._hmItemLabel(i))}</li>`).join('')}</ul></div>` : '';
    return `<ul class="hm-list">${rows}</ul>${empty}${diary}<p class="hm-note" id="hmNote"></p>${saved}${this._onThisDayHTML()}`;
  },

  _hmDiaryHTML(diaries) {
    const e = s => this._hmEsc(s);
    if (!diaries || !diaries.length) {
      return `<div class="hm-diary is-empty">
        <button type="button" class="hm-diary__btn" onclick="Mob.openAdd('diary')">
          <div>
            <span class="hm-kicker">오늘의 일기</span>
            <p class="hm-diary__ask">오늘 하루, 사진 한 장과 짧은 일기를 남겨 볼까요?</p>
          </div>
          <span class="hm-diary__cta">쓰기</span>
        </button>
      </div>`;
    }
    const d = diaries[0];
    const ph = (d.life?.photos || [])[0] || '';
    const txt = String(d.text || '').trim();
    const more = diaries.length - 1;
    return `<div class="hm-diary is-filled">
      <div class="hm-diary__head">
        <span class="hm-kicker is-brass">오늘의 일기 · 남겼어요</span>
        <button type="button" class="hm-diary__more" onclick="Mob.openAdd('diary')">+ 더 남기기</button>
      </div>
      <button type="button" class="hm-diary__body" data-life="${e(d.id)}" onclick="Mob.hmOpenDiary(this.dataset.life)">
        ${ph ? `<img class="hm-diary__ph" src="${e(ph)}" alt="" loading="lazy"/>` : ''}
        <span class="hm-diary__text">
          <span>${e(txt || '오늘의 사진을 남겼어요.')}</span>
          ${more > 0 ? `<small class="hm-diary__extra">외 ${more}개의 기록</small>` : ''}
        </span>
      </button>
    </div>`;
  },

  async hmOpenDiary(id) {
    if (!id) return;
    if (!(state.lifeItems || []).find(i => i.id === id)) {
      const local = (state.items || []).find(i => i.id === id);
      if (local) state.lifeItems = [local, ...(state.lifeItems || [])];
      else {
        try { const d = await fetchJSON('/api/items/life', {}, 15000); state.lifeItems = d.items || []; }
        catch { toast('일기를 불러오지 못했어요', 'err'); return; }
      }
    }
    this.openLifeDetail?.(id);
  },

  /* 오늘 할 것을 열면 끝낸 것으로 적고(형광펜) 그 배달 화면으로 */
  async hmOpen(part, group) {
    if (group === 'english-setup') { this.switchView('courses', el('bnLearn')); this.learnTab('list'); return; }
    const was = state.record?.done?.[part];
    if (!was) {
      state.record = { ...(state.record || {}), done: { ...(state.record?.done || {}), [part]: true } };
      this._hmMarkToday(state.record);
      fetchJSON('/api/today/done', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ part }) }, 10000)
        .then(() => this._hmLoadRecord())
        .catch(() => {});
    }
    if (group === 'daily_knowledge') return this.openReader('knowledge');   /* 한 편 읽기 화면 */
    if (group === 'daily_wisdom') return this.openReader('wisdom');
    if (group === 'english') return this.openEnglish();
    this._goToFeedFiltered(group);
  },

  async _hmLoadRecord() {
    try {
      const r = await fetchJSON('/api/record/summary', {}, 15000);
      if (!r?.success) throw new Error();
      state.record = r;
      const box = el('hmRecord');
      if (box) box.innerHTML = this._hmRecordHTML(r);
      this._hmMarkToday(r);
    } catch {
      const box = el('hmRecord');
      if (box) box.innerHTML = '<p class="hm-quiet">기록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>';
    }
  },

  /* [오늘]의 형광펜·한 줄 메모를 실제 기록으로 맞춘다 */
  _hmMarkToday(r) {
    {
      const today = el('hmToday');
      if (today) {
        const tasks = this._hmTasks();
        today.querySelectorAll('.hm-task').forEach((b, i) => {
          const t = tasks[i]; if (!t || !r.done?.[t.part]) return;
          b.classList.add('is-done'); b.querySelector('.hm-title > span')?.classList.add('hl-mark');
        });
        const countable = tasks.filter(t => t.group !== 'english-setup');
        const left = countable.filter(t => !r.done?.[t.part]).length;
        const note = el('hmNote');
        const streak = r.streak || 0;
        if (note) note.textContent = !countable.length ? '' : left === 0
          ? `오늘 몫을 다 했어요. ${Math.max(1, streak)}일째 이어 가고 있어요.`
          : `${left === countable.length ? '' : `${left}개 남았어요. `}${r.done && Object.values(r.done).some(Boolean) ? `오늘로 ${Math.max(1, streak)}일째예요.` : `마치면 ${streak + 1}일째 이어 가요.`}`;
      }
    }
  },

  _hmRecordHTML(r) {
    const e = s => this._hmEsc(s);
    const q = Math.floor(new Date().getMonth() / 3) + 1;
    const days = r.week.map(d => `<li class="${d.done ? 'is-done' : ''}${d.today ? ' is-today' : ''}${d.future ? ' is-future' : ''}"><span>${d.label}</span><i aria-label="${d.done ? '함' : '안 함'}"></i></li>`).join('');
    const filledDays = r.week.filter(d => d.done).length;
    const s = r.sentence;
    const m = r.milestone;
    return `
      <div class="hm-block">
        <p class="hm-label">이정표</p>
        ${m ? `<button type="button" class="hm-milestone" onclick="Mob.switchView('summary', el('bnSummary'))"><span class="hm-milestone-date">${Number(m.date.slice(5, 7))}월 ${Number(m.date.slice(8, 10))}일</span><span>${e(m.text)}</span></button>`
            : '<p class="hm-line hm-quiet">여행이나 특별한 하루를 남기면 여기에 이정표로 남아요.</p><button type="button" class="hm-link" onclick="Mob.openAdd()">하루 남기기</button>'}
      </div>
      <div class="hm-block">
        <p class="hm-label">이번 주</p>
        <ul class="hm-week">${days}</ul>
        <p class="hm-line">${filledDays ? `이번 주 ${filledDays}일을 채웠어요.` : '이번 주 첫 칸을 채워 보세요.'} ${r.streak ? `${r.streak}일째 이어 가는 중이에요.` : ''}</p>
      </div>
      <div class="hm-block">
        <p class="hm-label">이번 달</p>
        <p class="hm-line">${r.month.saved ? `지식 ${r.month.saved}개를 담았어요.` : '이번 달은 아직 담은 지식이 없어요.'}${r.month.memos ? ` 그중 ${r.month.memos}개에 내 생각을 남겼어요.` : ''}</p>
      </div>
      <div class="hm-block">
        <p class="hm-label">이번 주 내가 남긴 문장</p>
        ${s ? `<blockquote class="hm-quote"><span class="hl-mark">${e(s.text)}</span><cite>${e(s.title)}${s.title ? '에서, ' : ''}${Number(s.date.slice(5, 7))}월 ${Number(s.date.slice(8, 10))}일</cite></blockquote>`
            : '<p class="hm-line hm-quiet">이번 주엔 아직 남긴 문장이 없어요. 읽다가 떠오른 생각을 한 줄 남겨 보세요.</p>'}
      </div>
      <div class="hm-links">
        <button type="button" class="hm-link" onclick="Mob.openLetter('${new Date().getFullYear()}-Q${q}')">이번 분기 편지 열기</button>
        <button type="button" class="hm-link" onclick="Mob.switchView('summary', el('bnSummary'))">발자취에서 전부 보기</button>
      </div>`;
  },

  renderFeed(items) {
    const feed = el('mobFeed');
    const load = el('mobLoading');
    if (!feed) return;
    /* 직장인 모드 홈은 수첩 화면(11-29). 수험생 모드는 가려져 있지만 옛 흐름을 그대로 둔다 */
    if (this._modeEnum() !== 'EXAM_PREP') { this._renderHomeNotebook(items); return; }

    /* ── 피드/수험 상태 먼저 확인 (빈 상태 판단에 필요) ── */
    const hasFeedPreview = state.feedItems && state.feedItems.length > 0;
    const ex = (this._modeEnum() === 'EXAM_PREP') ? state.examDaily : null;
    /* 저장된 수험 지식 id 동기화 — 단어/팩/한국사 토글 상태가 새로고침 후에도 유지 */
    if (ex) this._examSavedIds = new Set((state.items || []).map(i => i.id));
    const examCards = ex ? [ex.vocab ? 1 : 0, ex.history ? 1 : 0].reduce((a, b) => a + b, 0) : 0;
    const hasExamDaily = examCards > 0;

    /* ── 전체 빈 상태 — DB·배달·수험 모두 없을 때만 ── */
    if ((!items || items.length === 0) && !hasFeedPreview && !hasExamDaily) {
      feed.innerHTML = `<div class="mob-loading">
        <i class="ti ti-mood-empty"></i>&nbsp;아직 지식이 없어요.&nbsp;
        ➕ 버튼을 눌러 첫 번째를 저장해 보세요!
      </div>`;
      if (load) feed.prepend(load);
      return;
    }

    /* ── 최신순 정렬 ── */
    const sorted = [...(items || [])].sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    );

    /* ── 오늘 / 지난 지식 분리 ── */
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    /* daily_delivery는 배달 미리보기/배달탭에서만 표시 — 홈 today/past에서 제외
       life 항목은 관리탭 토글 ON일 때만 홈에 표시 */
    const showLife = localStorage.getItem('showLifeOnHome') === 'true';
    const userItems = sorted.filter(i =>
      i.type !== 'daily_delivery' &&
      (showLife || i.category !== 'life')
    );

    const todayItems = userItems.filter(i => {
      const d = new Date(i.createdAt); d.setHours(0,0,0,0);
      return d.getTime() === todayMidnight.getTime();
    });
    const pastItems = userItems.filter(i => {
      const d = new Date(i.createdAt); d.setHours(0,0,0,0);
      return d.getTime() < todayMidnight.getTime();
    });

    let html = this._onThisDayHTML();

    /* ── [오늘] 섹션 헤더 ── */
    html += `
      <div class="mob-section-hd today">
        <span>오늘 배달된 지식</span>
        <span class="mob-section-badge">${todayItems.length + (hasFeedPreview ? state.feedItems.length : 0) + examCards}개</span>
      </div>`;

    /* ── 수험생 모드 배달 카드 (영어단어 + 한국사) ── */
    if (hasExamDaily) {
      html += '<div class="mob-card-list">';
      if (ex.vocab)   html += this._cardExamVocab(ex.vocab, true);   /* 홈: 접힘(더 보기) */
      if (ex.history) html += this._cardExamHistory(ex.history);
      html += '</div>';
    }

    /* ── 배달 피드 카테고리 미리보기 (1 per 구독, 클릭 시 배달탭 해당 필터로 이동) ── */
    if (hasFeedPreview) {
      /* 묶음(_feedGroupOf) 기준 중복 제거 — 카테고리별 딱 1개만 보장.
         10-25: subId 기준이라 지식 한줌의 두 장(역사 daily_knowledge + 오늘의 지혜 daily_wisdom)이
         따로 떠서 '역사 한줌에 고사성어가 섞여 나온다'처럼 보였고, 지혜 카드를 누르면
         배달탭이 daily_wisdom 필터로 열려 빈 화면이 됐다. 이제 한 장으로 묶고 지혜는 부제로 붙인다. */
      const seenSubs = new Set();
      const ordered  = this._orderFeeds(state.feedItems);
      const previews = ordered.filter(item => {
        const key = this._feedGroupOf(item) || item.label || JSON.stringify(item).slice(0, 40);
        if (seenSubs.has(key)) return false;
        seenSubs.add(key);
        return true;
      });
      const wisdom = ordered.find(i => i.subId === 'daily_wisdom');
      html += '<div class="mob-feed-preview-list">';
      previews.forEach(item => {
        const companion = this._feedGroupOf(item) === 'daily_knowledge' && item !== wisdom ? wisdom : null;
        html += this._cardFeedPreview(item, companion);
      });
      html += '</div>';
      /* 받은 지식이 어디에 쌓였는지 — 연대기의 지식 지도로 */
      /* 지식 과정 — 오늘 이야기가 어느 과정의 몇 편째인지, 눌러서 받을 분야를 고른다 */
      const crs = state.feedItems.find(f => f.series && f.subType === 'history')?.series;
      html += `<button class="mob-kmap-link mob-crs-link" onclick="Mob.switchView('courses')">
        <i class="ti ti-school"></i><span><b>지식 과정</b> ${crs
          ? `${crs.title} <em>${crs.no}/${crs.total}</em> · 다른 분야 고르기`
          : '역사·경제… 받을 분야를 골라 보세요'}</span><i class="ti ti-chevron-right"></i></button>`;
      html += `<a class="mob-kmap-link" href="chronicle.html#kmap">
        <i class="ti ti-map-2"></i><span><b>지식 지도</b> 분야별로 어디까지 왔는지</span><i class="ti ti-chevron-right"></i></a>`;
    }

    if (todayItems.length === 0 && !hasFeedPreview && !hasExamDaily) {
      /* ── Smart Empty View ── */
      html += `
        <div class="mob-today-empty" id="todayEmptyBox">
          <div class="mob-today-empty-text">
            오늘 배달된 새로운 지식이 아직 없습니다.<br>
            🎁 아래 지난 지식을 복습하거나,<br>
            ➕ 버튼을 눌러 새로운 지식을 추가해 보세요!
          </div>
          <button class="mob-past-scroll-btn" onclick="Mob._scrollToPast()">
            <i class="ti ti-arrow-down"></i>&nbsp;지난 지식 바로보기
          </button>
        </div>`;
    } else if (todayItems.length > 0) {
      /* 오늘 아카이브 아이템 — daily_delivery는 compact 요약 카드로 */
      html += '<div class="mob-card-list">';
      todayItems.forEach(item => {
        html += item.type === 'daily_delivery'
          ? this._cardDlvSummary(item)
          : this.cardHTML(item);
      });
      html += '</div>';
    }

    /* ── [지난 지식] 섹션 — Fisher-Yates 셔플 후 평면 렌더링 ── */
    if (pastItems.length > 0) {
      /* Fisher-Yates 인플레이스 셔플 */
      const shuffled = [...pastItems];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      html += `
        <div class="mob-section-hd past" id="pastSection">
          <span>지난 지식 복습하기</span>
          <span class="mob-section-badge">${shuffled.length}개</span>
        </div>`;
      html += '<div class="mob-card-list">';
      shuffled.forEach(item => {
        html += item.type === 'daily_delivery'
          ? this._cardDlvSummary(item)
          : this.cardHTML(item);
      });
      html += '</div>';
    }

    feed.innerHTML = html;
    if (load) feed.prepend(load);
    if (load) load.style.display = 'none';

    /* 이벤트 위임 */
    feed.onclick = e => {
      const card = e.target.closest('.mob-card');
      if (!card) return;
      /* 기존 act-btn OR 가로형 카드 삭제 OR 영어 카드 액션 버튼 */
      const delBtn = e.target.closest('.mob-card-act-btn, .mob-card-h-del, .mob-en-act-btn');
      if (delBtn) {
        e.stopPropagation();
        const action = delBtn.dataset.action;
        const id     = card.dataset.id;
        if (action === 'source') this._openSource(id);
        if (action === 'delete') this._deleteItem(id, card);
        if (action === 'copy')   this._copyItemText(id);
        return;
      }
      /* .mob-dlv-card: 데일리 배달 카드 프리미엄 아코디언 */
      if (card.classList.contains('mob-dlv-card')) {
        card.classList.toggle('expanded');
        return;
      }
      /* .mob-card-v: 클릭 시 상세 내용 펼치기/접기 (no-detail이면 건너뜀) */
      if (card.classList.contains('mob-card-v')) {
        if (!card.classList.contains('no-detail')) card.classList.toggle('expanded');
        return;
      }
      /* 기타 카드(가로형·데일리 요약 등) → 인라인 아코디언 확장 */
      const id = card.dataset.id;
      if (id) this._toggleDetail(card, id);
    };
  },

  /* ══════════════════════════════════════════
     1년 전 오늘 — 지난해(들) 같은 날의 기록을 홈 맨 위에 꺼내 준다.
     사진 기록(여행·일상)이 있으면 그 사진으로, 없으면 그날 남긴 지식으로.
     누르면 연대기(chronicle.html?album=날짜) — 여행이면 앨범 넘겨보기가 바로 시작된다.
  ══════════════════════════════════════════ */
  async _loadOnThisDay() {
    const today = toLocalDateStr(new Date());
    if (state.onThisDay?.date === today) return;
    try {
      const data = await fetchJSON(`/api/items/on-this-day?date=${today}&mode=${this._modeEnum()}`, {}, 10000);
      state.onThisDay = { date: today, years: data?.success ? (data.years || []) : [] };
      if (state.onThisDay.years.length && state.currentView === 'home') this.renderFeed(state.items);
    } catch { /* 없으면 카드만 안 뜬다 */ }
  },

  _onThisDayHTML() {
    const years = state.onThisDay?.date === toLocalDateStr(new Date()) ? state.onThisDay.years : [];
    if (!years.length) return '';
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const cards = years.slice(0, 3).map(y => {
      const lifes  = y.items.filter(i => i.category === 'life' || i.contentType === 'life');
      const photos = lifes.flatMap(i => i.life?.photos || []);
      const titleOf = i => i.title && i.title !== '라이프 기록' ? i.title : (i.analysis?.title || (i.text || '').split('\n')[0].slice(0, 40));
      const main   = lifes.length ? lifes : y.items;
      const place  = lifes.find(i => i.life?.place)?.life.place;
      const more   = main.length > 1 ? ` 외 ${main.length - 1}` : '';
      const kicker = `${y.ago}년 전 오늘 · ${y.year}년 ${fmtFull(y.date)}`;
      const sub    = photos.length
        ? `사진 ${photos.length}장 · ${place ? '앨범으로 다시 보기' : '그날 다시 보기'}`
        : `그날 남긴 지식 ${y.items.length}개 · 다시 보기`;
      return `
      <button class="mob-otd-card" onclick="Mob._openOnThisDay('${y.date}')">
        ${photos[0] ? `<img class="mob-otd-photo" src="${esc(photos[0])}" alt="" loading="lazy" onerror="this.remove()">`
                    : `<span class="mob-otd-icon"><i class="ti ti-bookmark"></i></span>`}
        <span class="mob-otd-body">
          <span class="mob-otd-kicker">${esc(kicker)}</span>
          <span class="mob-otd-title">${place?.flag ? esc(place.flag) + ' ' : ''}${esc(titleOf(main[0]))}${more}</span>
          <span class="mob-otd-sub">${esc(sub)} <i class="ti ti-chevron-right"></i></span>
        </span>
      </button>`;
    }).join('');
    return `<div class="mob-otd">${cards}</div>`;
  },

  _openOnThisDay(date) {
    location.href = `chronicle.html?album=${encodeURIComponent(date)}`;
  },

  /* 지난 지식 섹션으로 부드럽게 스크롤 */
  _scrollToPast() {
    const pastEl = el('pastSection');
    if (pastEl) {
      pastEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  /* ─────────────────────────────────────────────
     홈 화면 배달 피드 미리보기 카드 (1 per 구독)
     클릭 시 배달탭으로 이동하며 해당 칩 활성화
  ───────────────────────────────────────────── */
  _cardFeedPreview(item, companion = null) {
    /* 오늘의 지혜는 지식 한줌 묶음으로 이동한다 — 'daily_wisdom' 필터는 배달탭에 없다 */
    const subId   = this._feedGroupOf(item);
    const arch    = FEED_ARCHIVE_MAP?.[subId] || { code: '◆', full: item.label || '지식' };
    const title   = item.title   || item.label || '오늘의 지식';
    const summary = item.summary || '';
    const extra   = item.vocabEntries?.length ? ` · ${item.vocabEntries.length} Entries` : '';
    const snippet = summary.length > 62 ? summary.slice(0, 60) + '…' : summary;

    return `
    <button class="mob-feed-preview-card"
            onclick="event.stopPropagation();Mob._goToFeedFiltered('${subId}')">
      <div class="mob-fpc-pillar arch-${(arch.code || '').toLowerCase()}">
        <span class="mob-fpc-code">${arch.code}</span>
        <span class="mob-fpc-rule"></span>
      </div>
      <div class="mob-fpc-content">
        <span class="mob-fpc-cat">${arch.full}${extra}</span>
        <div class="mob-fpc-title">${title}</div>
        ${snippet ? `<div class="mob-fpc-summary">${snippet}</div>` : ''}
        ${companion ? `<div class="mob-fpc-summary">+ ${companion.label || '오늘의 지혜'} · ${companion.title || ''}</div>` : ''}
      </div>
      <i class="ti ti-chevron-right mob-fpc-arrow"></i>
    </button>`;
  },

  /** 홈 미리보기 카드 클릭 → 배달탭으로 이동 + 해당 필터 활성화 */
  _goToFeedFiltered(subId) {
    state.pendingFeedFilter = subId ? this._feedGroupOf({ subId }) : 'all';
    this.switchView('feed', el('bnFeed'));
  },

  /* ══════════════════════════════════════════
     수험생 모드 배달 카드 — 영어 단어 / 한국사
  ══════════════════════════════════════════ */

  /** 오늘의 수능 영어 단어 팩 카드 — 단어별 저장 토글 */
  _cardExamVocab(v, collapsed = false) {
    if (!v || !v.words?.length) return '';
    const saved = this._examSavedIds?.has(`exv_${v.packId}`);
    const PREVIEW = 3;   /* 홈에서는 앞 N개만 보이고 나머지는 '더 보기'로 펼침 */
    const words = v.words.map(w => {
      const wSaved = this._examSavedIds?.has(`exw_${v.packId}_${w.id}`);
      return `
      <li class="mob-exv-word${wSaved ? ' saved' : ''}">
        <div class="mob-exv-word-main">
          <div class="mob-exv-word-top">
            <span class="mob-exv-term">${w.word}</span>
            ${w.pos ? `<span class="mob-exv-pos">${w.pos}</span>` : ''}
          </div>
          <div class="mob-exv-mean"><span class="blind-inscription" onclick="Mob._revealBlind(this,event)">${w.meaning}</span></div>
          ${w.exampleEn ? `<div class="mob-exv-ex">${w.exampleEn}${w.exampleKo ? `<span class="mob-exv-ex-ko">${w.exampleKo}</span>` : ''}</div>` : ''}
          ${w.csatRef ? `<div class="mob-exv-ref"><i class="ti ti-bookmark"></i> ${w.csatRef}</div>` : ''}
        </div>
        <button class="mob-exv-save${wSaved ? ' saved' : ''}"
          onclick="event.stopPropagation();Mob._toggleExamWord('${v.packId}','${w.id}',this)"
          title="${wSaved ? '서재에서 빼기' : '서재에 저장'}" aria-pressed="${wSaved ? 'true' : 'false'}">
          <i class="ti ti-${wSaved ? 'bookmark-filled' : 'bookmark'}"></i>
        </button>
      </li>`;
    }).join('');
    const useCollapse = collapsed && v.words.length > PREVIEW;
    return `
    <article class="mob-exam-card mob-exam-vocab">
      <div class="mob-exam-card-hd">
        <span class="mob-exam-badge">수능 영단어</span>
        <button class="mob-hum-save-btn${saved ? ' saved' : ''}"
          onclick="event.stopPropagation();Mob._saveExamKnowledge('vocab','${v.packId}',this)"
          title="${saved ? '저장됨 (전체)' : '단어 전체 저장'}" ${saved ? 'disabled' : ''}>
          <i class="ti ti-${saved ? 'bookmark-filled' : 'bookmarks'}"></i>
        </button>
      </div>
      <h3 class="mob-exam-title">${v.themeTitle}</h3>
      ${v.tip ? `<p class="mob-exam-tip">${v.tip}</p>` : ''}
      <ul class="mob-exv-list${useCollapse ? ' collapsed' : ''}" data-preview="${PREVIEW}">${words}</ul>
      ${useCollapse ? `<button class="mob-exv-more-btn" data-more="${v.words.length - PREVIEW}"
        onclick="event.stopPropagation();Mob._toggleExamVocabMore(this)">
        <span class="mob-exv-more-txt">단어 ${v.words.length - PREVIEW}개 더 보기</span>
        <i class="ti ti-chevron-down"></i>
      </button>` : ''}
    </article>`;
  },

  /* 은밀한 음각 가리기 — 터치하면 정답 노출(딥 미드나잇 네이비), 다시 누르면 가림 */
  _revealBlind(elm, ev) {
    if (ev) ev.stopPropagation();
    elm.classList.toggle('revealed');
  },

  /* 홈 영단어 카드 '더 보기/접기' 토글 */
  _toggleExamVocabMore(btn) {
    const ul = btn.closest('.mob-exam-vocab')?.querySelector('.mob-exv-list');
    if (!ul) return;
    const stillCollapsed = ul.classList.toggle('collapsed');
    btn.classList.toggle('open', !stillCollapsed);
    const txt = btn.querySelector('.mob-exv-more-txt');
    if (txt) txt.textContent = stillCollapsed ? `단어 ${btn.dataset.more}개 더 보기` : '접기';
  },

  /** 오늘의 한국사 지식 카드 */
  _cardExamHistory(h) {
    if (!h) return '';
    const saved = this._examSavedIds?.has(`exh_${h.id}`);
    return `
    <article class="mob-exam-card mob-exam-history">
      <div class="mob-exam-card-hd">
        <span class="mob-exam-badge hist">한국사${h.eraLabel ? ` · ${h.eraLabel}` : ''}</span>
        <button class="mob-hum-save-btn${saved ? ' saved' : ''}"
          onclick="event.stopPropagation();Mob._saveExamKnowledge('history','${h.id}',this)"
          title="${saved ? '저장됨' : '서재에 저장'}" ${saved ? 'disabled' : ''}>
          <i class="ti ti-${saved ? 'bookmark-filled' : 'bookmark'}"></i>
        </button>
      </div>
      <h3 class="mob-exam-title">${h.title}</h3>
      ${h.summary ? `<p class="mob-exam-summary">${h.summary}</p>` : ''}
      ${h.keyPoint ? `<div class="mob-exam-keypoint"><b>핵심</b> ${h.keyPoint}</div>` : ''}
      ${h.examTip ? `<div class="mob-insight-zone">
        <span class="mob-insight-zone-label">출제자의 눈 · INSIGHT</span>
        <span class="mob-insight-zone-text">${h.examTip}</span>
      </div>` : ''}
    </article>`;
  },

  /** 수험생 배달 지식을 서재(EXAM_PREP)에 저장 */
  async _saveExamKnowledge(kind, id, btn) {
    if (btn?.classList.contains('saved')) return;
    try {
      if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span>'; }
      const data = await fetchJSON('/api/exam/daily-knowledge/save', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ kind, id })
      });
      if (data.success) {
        (this._examSavedIds ||= new Set()).add(data.id);
        if (btn) {
          btn.classList.add('saved');
          btn.innerHTML = '<i class="ti ti-bookmark-filled"></i>';
          btn.title = '저장됨';
        }
        state.libraryLoaded = false;
        toast(data.alreadySaved ? '이미 저장된 지식입니다' : '서재에 저장됐습니다!', 'ok');
      }
    } catch {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ti ti-bookmark"></i>'; }
      toast('저장 실패', 'err');
    }
  },

  /** 단어 1개 서재 저장/해제 토글 */
  async _toggleExamWord(packId, wordId, btn) {
    if (!btn || btn.dataset.busy === '1') return;
    const itemId   = `exw_${packId}_${wordId}`;
    const isSaved  = btn.classList.contains('saved');
    const li       = btn.closest('.mob-exv-word');
    btn.dataset.busy = '1';
    const original = btn.innerHTML;
    btn.innerHTML  = '<span class="mob-spin"></span>';
    try {
      if (isSaved) {
        /* 해제 — 서재에서 제거 */
        const data = await fetchJSON(`/api/items/${itemId}`, { method: 'DELETE' });
        if (data.success === false) throw new Error(data.error || '');
        this._examSavedIds?.delete(itemId);
        btn.classList.remove('saved');
        li?.classList.remove('saved');
        btn.innerHTML = '<i class="ti ti-bookmark"></i>';
        btn.title = '서재에 저장';
        btn.setAttribute('aria-pressed', 'false');
        toast('서재에서 뺐어요', 'ok');
      } else {
        /* 저장 */
        const data = await fetchJSON('/api/exam/daily-knowledge/save', {
          method : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body   : JSON.stringify({ kind: 'word', id: wordId, packId })
        });
        if (!data.success) throw new Error(data.error || '');
        (this._examSavedIds ||= new Set()).add(data.id || itemId);
        btn.classList.add('saved');
        li?.classList.add('saved');
        btn.innerHTML = '<i class="ti ti-bookmark-filled"></i>';
        btn.title = '서재에서 빼기';
        btn.setAttribute('aria-pressed', 'true');
        toast(data.alreadySaved ? '이미 저장된 단어예요' : '단어를 서재에 저장했어요', 'ok');
      }
      state.libraryLoaded = false;
    } catch {
      btn.innerHTML = original;
      toast('처리 실패', 'err');
    } finally {
      btn.dataset.busy = '';
    }
  },

  /**
   * 홈 전용 daily_delivery 요약 카드 — 제목 + 한줄 요약만 표시
   * 클릭 시 상세 모달(openDetail) 오픈. 배달탭과 시각적 역할 분리.
   */
  _cardDlvSummary(item) {
    const id      = item._id || item.id || '';
    const title   = item.title || '오늘의 지식';
    const cat     = item.category || 'inbox';
    const rawD    = item.createdAt || item.savedAt || '';
    const dateStr = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? '' : `${d.getMonth()+1}/${d.getDate()}`; })()
      : '';
    /* 첫 번째 유효한 요약 줄 — summary3 > summary > text 순서 */
    const rawSummary = (item.summary3 || item.summary || item.text || '')
      .replace(/\\n/g, ' ').split('\n')[0]
      .replace(/^[•\-·]\s*/, '').trim();
    const snippet = rawSummary.length > 62 ? rawSummary.slice(0, 62) + '…' : rawSummary;

    return `
    <div class="mob-card mob-dlv-summary" data-id="${id}">
      <div class="mob-dls-top">
        <span class="mob-dls-badge">${this._catLabel(cat)}</span>
        <span class="mob-dls-meta-r">
          ${dateStr ? `<span class="mob-dls-date">${dateStr}</span>` : ''}
          <i class="ti ti-chevron-down mob-dls-chev"></i>
        </span>
      </div>
      <div class="mob-dls-title">${title}</div>
      ${snippet ? `<div class="mob-dls-snippet">${snippet}</div>` : ''}
    </div>`;
  },

  /* ──────────────────────────────────────────
     카드 HTML 생성
  ────────────────────────────────────────── */
  cardHTML(item) {
    const m    = item.analysis || {};
    const type = item.type || 'text';
    const cat  = item.category || item.shelf || 'inbox';
    if (type === 'daily_delivery') return this._cardDailyDelivery(item);
    if (cat === 'life')            return this._cardLife(item);
    if (type === 'language')       return this._cardFeedLanguage(item);
    if (type === 'market')         return this._cardFeedMarket(item);
    if (type === 'humanities')     return this._cardFeedHumanities(item);
    // 영어 표현 카드 → 프리미엄 English 카드 (v37)
    // category 'en' 뿐 아니라 옛 저장분(category:'language')의 영어 표현도 동일 카드로
    if (this._isEnglishExpr(item))  return this._cardEnglishV(item);
    // 유튜브·이미지·썸네일 보유 → 가로형 썸네일 카드 (기존 유지)
    if (type === 'youtube' || type === 'image_analysis' ||
        item.thumbnail || m.thumbnail || item.imageUrl) {
      return this._cardH(item, m);
    }
    // 텍스트 지식 (History · Economy · Inbox) → 전폭 세로형 카드 v21
    return this._cardV(item, m);
  },

  /** 라이프 기록 카드 — 사진 포함 */
  _cardLife(item) {
    const id    = item._id || item.id || '';
    const life  = item.life || {};
    const photos = life.photos || [];
    const mood  = life.mood || '';
    const loc   = life.location ? life.location : '';
    const rawD  = item.createdAt || item.date || '';
    const dateStr = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? '' : `${d.getMonth()+1}/${d.getDate()}`; })()
      : '';

    const MOOD_TEXT = { great:'기분 좋음', good:'좋음', soso:'보통', bad:'아쉬움', awful:'힘듦' };
    const moodLabel = MOOD_TEXT[mood] || mood || '일상';

    const photosHtml = photos.length
      ? `<div class="mob-life-card-photos">${
          photos.map(url => `<img class="mob-life-card-photo" src="${url}" loading="lazy" alt="사진">`).join('')
        }</div>`
      : '';

    return `
    <div class="mob-card mob-life-card" data-id="${id}">
      <div class="mob-life-card-header">
        <span class="mob-life-card-mood">${this._hmEsc(moodLabel)}</span>
        <span class="mob-life-card-meta">${dateStr}${loc ? ' · ' + this._hmEsc(loc) : ''}</span>
        <button class="mob-life-card-del"
                onclick="event.stopPropagation();Mob._deleteItem('${id}',this.closest('.mob-card'))"
                title="삭제">
          <i class="ti ti-trash"></i>
        </button>
      </div>
      <div class="mob-life-card-text">${(item.text || '').replace(/</g,'&lt;')}</div>
      ${photosHtml}
    </div>`;
  },

  /** 영어 표현 아이템 판별 — category 'en' 또는 language 도메인의 영어 형식(중국어 'zh' 제외, "뜻:" 포함) */
  _isEnglishExpr(item) {
    const cat = item.category || '';
    if (cat === 'en') return true;
    if (cat === 'zh') return false;
    return getItemDomain(item) === 'language' && /(^|\n)\s*뜻\s*:/.test(item.text || '');
  },

  /** 영어 표현 텍스트 파싱: "[토픽] 표현 / 뜻: / 뉘앙스: / 예문: / 연습:" */
  _parseEnglishText(text) {
    const lines = (text || '').split('\n').map(l => l.trim()).filter(Boolean);
    const out = { topic: '', expression: '', meaning: '', nuance: '', example: '', practice: '' };
    if (lines[0]) {
      const m = lines[0].match(/^\[(.+?)\]\s*(.+)$/);
      if (m) { out.topic = m[1]; out.expression = m[2]; }
      else   { out.expression = lines[0]; }
    }
    lines.slice(1).forEach(l => {
      if      (l.startsWith('뜻:'))   out.meaning  = l.replace(/^뜻:\s*/, '');
      else if (l.startsWith('뉘앙스:')) out.nuance   = l.replace(/^뉘앙스:\s*/, '');
      else if (l.startsWith('예문:')) out.example  = l.replace(/^예문:\s*/, '');
      else if (l.startsWith('연습:')) out.practice = l.replace(/^연습:\s*/, '');
    });
    return out;
  },

  /** 홈 영어 카드 v53 — Papyrus/Midnight Accordion */
  _cardEnglishV(item) {
    const id  = item._id || item.id || '';
    const p   = this._parseEnglishText(item.text);
    const expr = p.expression || item.title || '영어 표현';
    const rawD = item.createdAt || item.savedAt || '';
    const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    const dateStr = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? 'TODAY' : `${MONTHS[d.getMonth()]} ${d.getDate()}`; })()
      : 'TODAY';
    const isSentence = expr.split(/\s+/).filter(Boolean).length > 4;

    const sections = [];
    if (p.nuance)  sections.push(`<div class="alc-section"><div class="alc-section-lbl">Nuance</div><div class="alc-body-text">${p.nuance}</div></div>`);
    if (p.example) sections.push(`<div class="alc-section"><div class="alc-section-lbl">Example</div><div class="alc-body-text alc-italic">"${p.example}"</div>${p.practice ? `<div class="alc-practice-txt">${p.practice}</div>` : ''}</div>`);

    /* 전면 예문 프리뷰: example 필드 우선, 없으면 대화문 첫 줄 사용 */
    const rawEx = p.example || (p.dialogue ? p.dialogue.split('\n').find(l => l.trim()) : '') || '';
    const exDisplay = rawEx.length > 90 ? rawEx.slice(0, 88) + '…' : rawEx;
    const previewExHtml = exDisplay ? `
        <div class="alc-preview-ex">
          <span class="alc-preview-ex-en">"${exDisplay}"</span>
          ${p.meaning ? `<span class="alc-preview-ex-ko">(${p.meaning})</span>` : ''}
        </div>` : '';

    return `
    <div class="mob-card archive-lang-card" data-id="${id}">
      <div class="alc-front">
        <div class="alc-row-meta">
          <span class="alc-tag">${isSentence ? 'Sentence' : 'Expression'}</span>
          <div class="alc-meta-r">
            <span class="alc-date">${dateStr}</span>
            <button class="alc-del"
                    onclick="event.stopPropagation();Mob._deleteItem('${id}',this.closest('.mob-card'))"
                    title="삭제"><i class="ti ti-x"></i></button>
          </div>
        </div>
        <h2 class="alc-expr${isSentence ? ' alc-sentence' : ''}">${expr}</h2>
        ${p.meaning ? `<div class="alc-meaning">${p.meaning}</div>` : ''}
        ${previewExHtml}
      </div>
      ${sections.length ? `
      <button class="alc-expand-btn" onclick="event.stopPropagation();Mob._toggleAlcCard(this)">
        <span>자세히 보기</span><i class="ti ti-chevron-down"></i>
      </button>
      <div class="alc-expand-body">${sections.join('')}</div>` : ''}
    </div>`;
  },

  _toggleAlcCard(btn) {
    const card = btn.closest('.archive-lang-card');
    const body = card?.querySelector('.alc-expand-body');
    if (!body) return;
    const isOpen = card.classList.toggle('alc-open');
    const lbl  = btn.querySelector('span');
    const icon = btn.querySelector('i');
    if (isOpen) {
      body.style.maxHeight = body.scrollHeight + 'px';
      body.addEventListener('transitionend', function h() {
        body.removeEventListener('transitionend', h);
        if (card.classList.contains('alc-open')) body.style.maxHeight = 'none';
      });
      if (lbl)  lbl.textContent = '접기';
      if (icon) icon.className  = 'ti ti-chevron-up';
    } else {
      if (body.style.maxHeight === 'none') body.style.maxHeight = body.scrollHeight + 'px';
      requestAnimationFrame(() => { body.style.maxHeight = '0'; });
      if (lbl)  lbl.textContent = '자세히 보기';
      if (icon) icon.className  = 'ti ti-chevron-down';
    }
  },

  /** 홈 피드 — 영어 표현 가로형 카드 (레거시, 현재 미사용) */
  /**
   * 전폭 세로형 카드 v21 — 텍스트 지식 (English · History · Economy · Inbox)
   * 흰 배경 + 파란 왼쪽 border · 카테고리칩+날짜 · 복사/삭제 · 볼드 제목 · 불릿 · 해시태그
   */
  _cardV(item, m = {}) {
    const id     = item._id || item.id || '';
    const rawD   = item.createdAt || item.savedAt || '';
    const dateStr = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? '오늘' : `${d.getMonth()+1}/${d.getDate()}`; })()
      : '오늘';

    const cat      = item.category || '';   /* exam 분기 판별용 — 미정의 버그 수정 */
    const domain   = getItemDomain(item);
    let   domMeta  = DOMAINS[domain] || { icon: '💡', label: '기타', color: '#6b7280' };
    /* 수험생 배달 저장분(exam_vocab/exam_history)은 8대 도메인 밖 — 전용 라벨로 보정 */
    if (cat === 'exam') {
      domMeta = item.type === 'exam_history'
        ? { icon: '🏛️', label: '한국사',     color: '#b45309' }
        : { icon: '🗽', label: '수능 영단어', color: '#2563eb' };
    }
    const catIcon  = domMeta.icon;
    const catLabel = domMeta.label;

    /* ── 제목 & 불릿 생성 (preview = 항상 보임 / detail = 접힐 때 숨김) ── */
    let title          = '';
    let previewBullets = [];   // 접혔을 때도 보임 (뜻 + 예문)
    let detailBullets  = [];   // 펼쳤을 때만 보임 (뉘앙스 + 연습 + 나머지)

    if (this._isEnglishExpr(item)) {
      const p = this._parseEnglishText(item.text);
      title = p.expression || item.title || '영어 표현';
      /* 뜻·예문 → preview / 뉘앙스·연습 → detail */
      if (p.meaning)  previewBullets.push(`<span class="mob-card-v-b-label">뜻</span> ${p.meaning}`);
      if (p.example)  previewBullets.push(`<span class="mob-card-v-b-label">예문</span> <em>${p.example}</em>`);
      if (p.nuance)   detailBullets.push(`<span class="mob-card-v-b-label">뉘앙스</span> ${p.nuance}`);
      if (p.practice) detailBullets.push(`<span class="mob-card-v-b-label">연습</span> ${p.practice}`);
    } else {
      title = m.title || item.title || (item.text || '').slice(0, 80) || '제목 없음';
      const raw = m.summary || item.summary || (item.text || '').slice(0, 300) || '';
      const rawLines = raw.includes('\n')
        ? raw.split('\n').map(l => l.trim()).filter(Boolean)
        : raw.split(/[.。]\s+/).map(l => l.trim()).filter(Boolean);
      const allBullets = rawLines.slice(0, 4).map(l => l.replace(/[.。!?！？]$/, '').trim()).filter(Boolean);
      /* 첫 1줄 preview, 나머지 detail */
      previewBullets = allBullets.slice(0, 1);
      detailBullets  = allBullets.slice(1);
    }

    /* ── Layer 2 유저 태그 + AI 키워드 해시태그 ── */
    const userTags = (item.tags || []).slice(0, 3).map(t => `<span class="mob-tag-chip user">#${t}</span>`);
    const kws = (m.keywords || item.keywords || []).slice(0, 3);
    const kwTags = kws.length
      ? kws.map(k => `<span class="mob-tag-chip kw">#${k}</span>`)
      : [`<span class="mob-tag-chip kw">#${domMeta.label}</span>`];

    /* ── HTML 조합 ── */
    const mkUL = (arr) =>
      `<ul class="mob-card-v-body">${arr.map(b => `<li>${b}</li>`).join('')}</ul>`;

    const previewHTML = previewBullets.length ? mkUL(previewBullets) : '';
    const allTagsHTML = [...userTags, ...kwTags];
    const tagsHTML    = allTagsHTML.length
      ? `<div class="mob-card-v-tags">${allTagsHTML.join('')}</div>`
      : '';
    /* detail: 나머지 불릿 + 해시태그 (내용 없으면 빈 div → 셰브론 숨김) */
    const detailInner = (detailBullets.length ? mkUL(detailBullets) : '') + tagsHTML;
    const hasDetail   = detailBullets.length > 0 || allTagsHTML.length > 0;

    return `
    <div class="mob-card mob-card-v${hasDetail ? '' : ' no-detail'}" data-id="${id}" data-domain="${domain}">
      <div class="mob-card-v-top">
        <span class="mob-card-v-cat" style="--domain-color:${domMeta.color}">${catLabel} · ${dateStr}</span>
        <div class="mob-card-v-acts">
          <button class="mob-card-v-del"
                  onclick="event.stopPropagation();Mob._deleteItem('${id}',this.closest('.mob-card'))" title="삭제">
            <i class="ti ti-trash"></i>
          </button>
        </div>
      </div>
      <div class="mob-card-v-title">
        <span class="mob-card-v-title-txt">${title}</span>
        ${hasDetail ? '<i class="ti ti-chevron-down mob-card-v-chevron"></i>' : ''}
      </div>
      ${previewHTML}
      <div class="mob-card-v-detail">
        ${detailInner}
      </div>
    </div>`;
  },

  /** 영어 카드 텍스트 클립보드 복사 */
  async _copyItemText(id) {
    const item = state.items.find(i => (i._id || i.id) === id);
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.text || '');
      toast('📋 복사됐습니다', 'ok');
    } catch {
      toast('복사 실패', 'err');
    }
  },

  /**
   * 유니버설 가로형 카드 (YouTube 검색 리스트 스타일)
   * 좌 40% 썸네일/플레이스홀더 + 우 60% 텍스트
   */
  _cardH(item, m) {
    const type     = item.type || 'text';
    const id       = item._id || item.id || '';
    const title    = m.title || item.title || (item.text || '').slice(0, 60) || '제목 없음';
    const summary  = m.summary || item.summary || (item.text || '').slice(0, 120) || '';
    const thumb    = item.thumbnail || m.thumbnail || item.imageUrl || '';
    const dur      = item.duration  || m.duration  || '';

    const domain   = getItemDomain(item);
    const domMeta  = DOMAINS[domain] || { icon: '💡', label: '기타' };
    const catLabel = domMeta.label;
    const emoji    = domMeta.icon;

    // AI 이미지 분석 뱃지 (이미지 타입만)
    const aiBadge = type === 'image_analysis'
      ? `<span class="mob-card-h-ai-badge">AI</span>`
      : '';

    // 좌측 영역: 썸네일 or 플레이스홀더
    const thumbArea = thumb
      ? `<img class="mob-card-h-img" src="${thumb}" alt="" loading="lazy"/>
         ${aiBadge}
         ${dur ? `<span class="mob-card-h-dur">${dur}</span>` : ''}`
      : `<div class="mob-card-h-ph" data-cat="${cat}">
           ${aiBadge}
           <span class="mob-card-h-emoji">${emoji}</span>
         </div>`;

    // 우측 출처 아이콘 — 실제 http(s) URL일 때만 (내부 태그 'daily-feed' 등 제외)
    const srcIcon = (item.source && /^https?:\/\//i.test(item.source))
      ? `<a class="mob-card-h-src" href="${item.source}" target="_blank" rel="noopener"
            onclick="event.stopPropagation()"
            title="원문 보기">
           <i class="ti ti-external-link"></i>
         </a>`
      : '';

    return `
    <div class="mob-card mob-card-h" data-id="${id}">
      <div class="mob-card-h-thumb">${thumbArea}</div>
      <div class="mob-card-h-body">
        <div class="mob-card-h-top">
          <span class="mob-card-cat">${catLabel}</span>
          <button class="mob-card-h-del" data-action="delete"
                  onclick="event.stopPropagation()" title="삭제">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="mob-card-h-title">${title}</div>
        <div class="mob-card-h-summary">${summary}</div>
        ${srcIcon}
        <i class="ti ti-chevron-down mob-card-h-chev"></i>
      </div>
    </div>`;
  },

  /* 배달 카드(언어/시황/인문학/데일리)는 feed.js ① 블록으로 분리 */

  _catLabel(catOrDomain) {
    if (!catOrDomain || catOrDomain === 'all') return '전체';
    const domain = DOMAINS[catOrDomain]
      ? catOrDomain
      : (CATEGORY_TO_DOMAIN[catOrDomain] || catOrDomain);
    return DOMAINS[domain]?.label || catOrDomain;
  },

  /* ──────────────────────────────────────────
     홈 카드 액션
  ────────────────────────────────────────── */
  _openSource(id) {
    const item = state.items.find(i => (i._id || i.id) === id);
    if (item?.source) window.open(item.source, '_blank');
  },

  async _deleteItem(id, card) {
    if (!confirm('이 지식을 삭제할까요?')) return;
    try {
      await fetchJSON(`/api/items/${id}`, { method: 'DELETE' });
      card.style.transition = 'opacity .25s, transform .25s';
      card.style.opacity    = '0';
      card.style.transform  = 'translateX(-20px)';
      setTimeout(() => card.remove(), 260);
      state.items = state.items.filter(i => (i._id || i.id) !== id);
      toast('삭제됨', 'ok');
    } catch { toast('삭제 실패', 'err'); }
  },

  /* 배달 뷰·배달 설정은 feed.js ② 블록으로 분리 */

  /* ══════════════════════════════════════════
     상세 모달 (v36 — 전면 강화)
     · 추가 모달은 add.js, 통계 대시보드·퀴즈는 manage.js로 분리
  ══════════════════════════════════════════ */
  _findItem(id) {
    return [...state.items, ...state.feedItems, ...(state.libraryItems || [])]
      .find(i => (i._id || i.id) === id);
  },

  /* ── 인라인 아코디언 토글 (모달/바텀시트 완전 대체) ──
     클릭 시 카드 객체 하단에 상세 콘텐츠를 지연 빌드하여 펼침/접힘.
     max-height transition으로 부드럽게 확장. */
  _toggleDetail(trigger, id) {
    const host = trigger.closest('[data-id]');
    if (!host) return;
    let body = host.querySelector(':scope > .mob-inline-detail');
    if (!body) {
      const item = this._findItem(id);
      if (!item) return;
      body = document.createElement('div');
      body.className = 'mob-inline-detail';
      body.innerHTML = this._buildExpandBody(item, id);
      host.appendChild(body);
    }
    const opening = !host.classList.contains('inline-open');
    if (opening) {
      host.classList.add('inline-open');
      body.style.maxHeight = body.scrollHeight + 'px';
      body.addEventListener('transitionend', function h() {
        body.removeEventListener('transitionend', h);
        if (host.classList.contains('inline-open')) body.style.maxHeight = 'none';
      });
    } else {
      /* maxHeight:none → 픽셀값으로 리셋 후 0으로 애니메이션 */
      body.style.maxHeight = body.scrollHeight + 'px';
      requestAnimationFrame(() => {
        host.classList.remove('inline-open');
        body.style.maxHeight = '0';
      });
    }
  },

  /**
   * 배달 언어 entry → 원어민 비밀 노트 / Dialogue / Example 섹션 HTML (공유)
   * 지식배달 카드(feed.js)와 서재 상세(_buildExpandBody)가 동일 포맷을 쓰도록 한 곳에서 생성.
   */
  _fvEntrySections(e, isThemePack) {
    const dlgLines = (e.dialogue || '').replace(/\\n/g, '\n').split('\n').map(l => l.trim()).filter(Boolean);
    const dlgHTML  = dlgLines.map(l => {
      /* 화자: 패턴 — A/B/甲/乙 및 임의 이름(Team Lead, You, Manager 등) */
      if (/^[A-Za-z가-힣\s]{1,24}:\s/.test(l)) {
        const ci = l.indexOf(':');
        const sp = l.slice(0, ci).trim();
        const tx = l.slice(ci + 1).trim();
        return `<div class="mob-fv-dlg-line"><span class="mob-fv-dlg-sp">${sp}</span><span>${tx}</span></div>`;
      }
      if (l.startsWith('[해석:') || l.startsWith('[解:'))
        return `<div class="mob-fv-dlg-tr">${l.replace(/^\[해석:|^\[解:/, '').replace(/\]$/, '').trim()}</div>`;
      return `<div class="mob-fv-dlg-line"><span>${l}</span></div>`;
    }).join('');

    const nuanceLbl = isThemePack ? '원어민 비밀 노트' : 'Nuance';
    return [
      e.nuance         ? `<div class="mob-fv-sect"><div class="mob-fv-sect-lbl">${nuanceLbl}</div><div class="mob-fv-sect-txt">${e.nuance}</div></div>` : '',
      dlgHTML          ? `<div class="mob-fv-sect"><div class="mob-fv-sect-lbl">Dialogue</div><div class="mob-fv-dlg">${dlgHTML}</div></div>` : '',
      e.sourceSentence ? `<div class="mob-fv-sect"><div class="mob-fv-sect-lbl">Example</div><div class="mob-fv-sect-txt mob-fv-italic">"${e.sourceSentence}"</div>${e.sourceSentenceKo ? `<div class="mob-fv-dlg-tr">${e.sourceSentenceKo}</div>` : ''}${e.practiceSentence ? `<div class="mob-fv-sect-txt mob-fv-practice">${e.practiceSentence}</div>` : ''}</div>` : ''
    ].filter(Boolean).join('');
  },

  /** 인라인 확장 본문 HTML 빌더 — 타입별 콘텐츠 섹션만 (버튼/평가/인사이트 제거) */
  _buildExpandBody(item, id) {
    const m    = item.analysis || {};
    const type = item.type || 'text';
    const cat  = item.category || item.shelf || 'inbox';

    /* 제목 결정 */
    let titleStr = m.title || item.title || '';
    if (!titleStr && cat === 'en') {
      const p = this._parseEnglishText(item.text || '');
      titleStr = p.expression || '';
    }
    if (!titleStr) {
      titleStr = (item.text || item.summary || '').split('\n').map(l => l.trim()).filter(Boolean)[0]?.slice(0, 70) || '제목 없음';
    }

    /* 날짜 · 출처 */
    const dateStr = item.createdAt ? fmt(item.createdAt) : (item.savedAt ? fmt(item.savedAt) : '');
    let srcHost = '';
    try { srcHost = item.source ? new URL(item.source).hostname : ''; } catch {}

    /* ── 타입별 본문 섹션 ── */
    let body = '';

    if (item.contentType === 'book') {
      /* 읽은 책(12-06) — 저자 · 남긴 문장과 생각 · 표지·밑줄 사진. 사용자가 쓴 글이라 이스케이프 */
      const e = s => this._hmEsc(s);
      const au = item.book?.author || '';
      const photos = item.book?.photos || [];
      if (au) body += `<div class="mob-detail-section"><div class="mob-detail-sec-label">저자</div><div class="mob-detail-full-text">${e(au)}</div></div>`;
      if (item.text) body += `<div class="mob-detail-section"><div class="mob-detail-sec-label">남긴 문장과 생각</div><div class="mob-detail-full-text" style="white-space:pre-wrap">${e(item.text)}</div></div>`;
      if (photos.length) body += `<div class="mob-detail-section mob-life-photo-preview">${photos.map(u => `<div class="mob-life-preview-thumb"><img src="${e(u)}" alt="" loading="lazy"/></div>`).join('')}</div>`;

    } else if (type === 'daily_delivery') {
      /* 오늘의 지식 배달 카드 */
      const s3 = (item.summary3 || item.text || '').replace(/\\n/g, '\n')
        .split('\n').map(l => l.trim().replace(/^[•\-·]\s*/, '')).filter(Boolean);
      const concepts = (item.concepts || []).slice(0, 5);
      if (s3.length) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-sec-label">핵심 요약</div>
          ${s3.map(l => `<div class="mob-detail-bullet"><span class="mob-detail-bullet-dot"></span><span>${l}</span></div>`).join('')}
        </div>`;
      }
      if (concepts.length) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-sec-label">핵심 개념</div>
          ${concepts.map(c => `<div class="mob-detail-concept">
            <span class="mob-detail-concept-term">${c.term || ''}</span>
            <span class="mob-detail-concept-desc">${c.desc || ''}</span>
          </div>`).join('')}
        </div>`;
      }
      if (item.reminder) {
        body += `<div class="mob-detail-reminder">${item.reminder}</div>`;
      }

    } else if ((type === 'language' || cat === 'en') &&
               ((item.vocabEntries || []).length || (item.feedData?.vocabEntries || []).length)) {
      /* 서재에 저장된 언어 피드 — 지식배달과 동일한 풍부한 포맷
         (원어민 비밀 노트 / Dialogue / Example). 데이터는 top-level 또는 feedData에서. */
      const fd          = item.feedData || {};
      const vEntries    = (item.vocabEntries && item.vocabEntries.length) ? item.vocabEntries : (fd.vocabEntries || []);
      const themeTitle  = item.themeTitle   || fd.themeTitle   || '';
      const themeTitleEn= item.themeTitleEn || fd.themeTitleEn || '';
      const isThemePack = !!themeTitle;
      /* 낱개로 저장한 표현도 서버가 붙여 준 packContext로 "이 표현이 나온 글"을 함께 보여 준다 */
      const pc          = (!isThemePack && item.packContext) || null;
      const masterPara  = item.masterParagraph || fd.masterParagraph || pc?.masterParagraph || null;

      if (isThemePack) {
        body += `<div class="mob-fv-theme-band">
          <div class="mob-fv-theme-kicker">테마 팩</div>
          <div class="mob-fv-theme-title">${themeTitle}</div>
          ${themeTitleEn ? `<div class="mob-fv-theme-title-en">${themeTitleEn}</div>` : ''}
        </div>`;
      }

      body += `<div class="mob-feed-vocab-list mob-lib-vocab-list">` + vEntries.map((e, i) => {
        const sects = this._fvEntrySections(e, isThemePack);
        return `
        <div class="mob-fv-item mob-lib-fv-item">
          <div class="mob-fv-front">
            <span class="mob-fv-num">${i + 1}</span>
            <div class="mob-fv-main">
              <div class="mob-fv-expr">${e.expression || ''}</div>
              <div class="mob-fv-meaning">${e.meaning || ''}</div>
            </div>
          </div>
          ${sects ? `<div class="mob-lib-fv-body">${sects}</div>` : ''}
        </div>`;
      }).join('') + `</div>`;

      if (pc?.themeTitle) {
        body += `<div class="mob-fv-theme-band">
          <div class="mob-fv-theme-kicker">이 표현이 나온 글</div>
          <div class="mob-fv-theme-title">${pc.themeTitle}</div>
          ${pc.themeTitleEn ? `<div class="mob-fv-theme-title-en">${pc.themeTitleEn}</div>` : ''}
        </div>`;
      }
      if (masterPara && this._renderMasterParagraph) {
        body += this._renderMasterParagraph(masterPara);
      }
      /* 팩 전체 저장 시 함께 배달된 '오늘의 단어'도 feedData에 남아 있다 — 배달 카드와 같은 모양으로 */
      const wordEntries = item.wordEntries || fd.wordEntries || [];
      /* 오늘의 구문(09-28~)도 팩 전체 저장 시 feedData에 함께 남는다 */
      const patternEntry = item.patternEntry || fd.patternEntry || null;
      if (patternEntry && this._renderPatternCard) body += this._renderPatternCard(patternEntry);
      if (wordEntries.length && this._renderWordTrack) body += this._renderWordTrack(wordEntries);

    } else if (cat === 'en') {
      /* 단건 영어 표현 아이템 (vocabEntries 없음) — 텍스트 파싱 폴백 */
      const p = this._parseEnglishText(item.text || '');
      const fields = [
        { label: '뜻',    val: p.meaning  },
        { label: '뉘앙스', val: p.nuance   },
        { label: '예문',  val: p.example  },
        { label: '연습',  val: p.practice },
      ].filter(f => f.val);
      body += `<div class="mob-detail-en-expr">${p.expression || titleStr}</div>`;
      if (fields.length) {
        body += `<div class="mob-detail-section">
          ${fields.map(f => `<div class="mob-detail-field-row">
            <span class="mob-detail-field-label">${f.label}</span>
            <span class="mob-detail-field-val">${f.val}</span>
          </div>`).join('')}
        </div>`;
      }

    } else if (type === 'humanities') {
      /* 서재에 저장된 인문학 피드 */
      const sub = item.subType || '';
      if (sub === 'history') {
        const s3 = (item.summary3 || '').replace(/\\n/g, '\n').split('\n').map(l => l.trim().replace(/^[•\-·]\s*/, '')).filter(Boolean);
        if (item.era || item.period) {
          body += `<div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:10px">🏛️ ${[item.era, item.period].filter(Boolean).join(' · ')}</div>`;
        }
        if (s3.length) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">3줄 핵심 요약</div>
            ${s3.map(l => `<div class="mob-detail-bullet"><span class="mob-detail-bullet-dot"></span><span>${l}</span></div>`).join('')}
          </div>`;
        }
        if (item.summary) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">전체 내용</div>
            <div class="mob-detail-full-text">${item.summary}</div>
          </div>`;
        }
        if (item.lesson) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">교훈</div>
            <div class="mob-detail-full-text">${item.lesson}</div>
          </div>`;
        }
        if (item.behindStory) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">숨은 이야기</div>
            <div class="mob-detail-full-text">${item.behindStory}</div>
          </div>`;
        }
      } else if (sub === 'quote') {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-full-text" style="font-size:17px;font-style:italic;color:var(--text-1);line-height:1.6">
            "${item.quoteKo || item.quote || ''}"
          </div>
          ${item.quote && item.quoteKo ? `<div style="font-size:13px;color:var(--text-3);margin-top:6px">${item.quote}</div>` : ''}
          <div style="font-size:12px;color:var(--text-3);margin-top:10px;font-weight:700">
            — ${item.author || ''}${item.authorInfo ? ' · ' + item.authorInfo : ''}
          </div>
        </div>`;
        if (item.meaning || item.context) {
          body += `<div class="mob-detail-section">
            ${item.meaning ? `<div class="mob-detail-sec-label">의미</div><div class="mob-detail-full-text">${item.meaning}</div>` : ''}
            ${item.context ? `<div class="mob-detail-sec-label" style="margin-top:10px">맥락</div><div class="mob-detail-full-text">${item.context}</div>` : ''}
          </div>`;
        }
        if (item.behindStory) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">숨은 이야기</div>
            <div class="mob-detail-full-text">${item.behindStory}</div>
          </div>`;
        }
        if (item.application) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">적용</div>
            <div class="mob-detail-full-text">${item.application}</div>
          </div>`;
        }
      } else if (sub === 'idiom') {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-en-expr" style="font-size:20px">${item.idiom || titleStr}</div>
          ${item.hanja ? `<div style="font-size:13px;color:var(--text-3);margin-bottom:8px">${item.hanja}</div>` : ''}
          ${item.meaning ? `<div class="mob-detail-full-text">${item.meaning}</div>` : ''}
        </div>`;
        if (item.origin || item.story) {
          body += `<div class="mob-detail-section">
            ${item.origin ? `<div class="mob-detail-sec-label">유래</div><div class="mob-detail-full-text">${item.origin}</div>` : ''}
            ${item.story  ? `<div class="mob-detail-sec-label" style="margin-top:10px">이야기</div><div class="mob-detail-full-text">${item.story}</div>` : ''}
          </div>`;
        }
        if (item.behindStory) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">숨은 이야기</div>
            <div class="mob-detail-full-text">${item.behindStory}</div>
          </div>`;
        }
        if (item.application) {
          body += `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">적용</div>
            <div class="mob-detail-full-text">${item.application}</div>
          </div>`;
        }
      }
      /* 10-05 깊이 읽기 — 저장해 둔 지식 한줌 카드도 배경·용어·그 후·한마디를 그대로 다시 읽을 수 있게 */
      const dp = item.deep || item.feedData?.deep;
      if (dp) {
        const sec = (lbl, html) => html ? `<div class="mob-detail-section">
            <div class="mob-detail-sec-label">${lbl}</div>${html}</div>` : '';
        const txt = t => t ? `<div class="mob-detail-full-text">${t}</div>` : '';
        body += sec('오늘의 한 줄', txt(dp.lesson))
          + sec('배경', txt(dp.background))
          + sec('알아 두면 좋은 말', (dp.terms || []).map(t =>
              `<div class="mob-detail-field-row"><span class="mob-detail-field-label">${t.t}</span><span class="mob-detail-field-val">${t.d}</span></div>`).join(''))
          + sec('그 후', txt(dp.after))
          + sec('써먹는 한마디', txt(dp.talk));
      }

    } else if (type === 'image_analysis') {
      if (item.imageUrl) {
        body += `<img src="${item.imageUrl}" alt="분석 이미지"
          style="width:100%;border-radius:12px;margin-bottom:0;object-fit:cover;max-height:220px;display:block"/>`;
      }
      const txt = m.summary || item.summary || item.text || '';
      if (txt) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-sec-label">분석 결과</div>
          <div class="mob-detail-full-text">${txt}</div>
        </div>`;
      }
      if (m.steps?.length) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-sec-label">단계별 분석</div>
          <ol style="padding-left:18px;font-size:14px;color:var(--text-2);line-height:1.8">
            ${m.steps.map(s => `<li>${s}</li>`).join('')}
          </ol>
        </div>`;
      }

    } else {
      /* 일반 텍스트 / YouTube / Economy / History 저장 항목 */
      const full = m.summary || item.summary || item.text || '';
      if (full) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-full-text">${full}</div>
        </div>`;
      }
      if (m.steps?.length) {
        body += `<div class="mob-detail-section">
          <div class="mob-detail-sec-label">핵심 단계</div>
          <ol style="padding-left:18px;font-size:14px;color:var(--text-2);line-height:1.8">
            ${m.steps.map(s => `<li>${s}</li>`).join('')}
          </ol>
        </div>`;
      }
    }

    /* 키워드 */
    const kws = (m.keywords || item.keywords || []).slice(0, 6);
    if (kws.length) {
      body += `<div class="mob-detail-section">
        <div class="mob-detail-sec-label">키워드</div>
        <div class="mob-detail-kw-row">${kws.map(k => `<span class="mob-detail-kw-chip" onclick="Mob._searchByKeyword('${k.replace(/'/g,"&#39;")}')" style="cursor:pointer">${k}</span>`).join('')}</div>
      </div>`;
    }

    /* 원문 링크 — 실제 http(s) URL일 때만. ('daily-feed'·'image-upload' 등 내부 태그는 링크화 금지) */
    if (item.source && /^https?:\/\//i.test(item.source)) {
      let srcLabel = '원문 보기';
      try { srcLabel = new URL(item.source).hostname; } catch {}
      body += `<div class="mob-detail-section">
        <a class="mob-inline-src-link" href="${item.source}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
          <i class="ti ti-external-link"></i> ${srcLabel}
        </a>
      </div>`;
    }

    return body || `<div class="mob-detail-section"><div class="mob-detail-full-text" style="color:var(--text-3)">추가 상세 내용이 없습니다.</div></div>`;
  },

  /* ── Feature 1: 즐겨찾기 ── */
  async _toggleStar(id) {
    const item = [...state.items, ...state.libraryItems].find(i => (i._id || i.id) === id);
    if (!item) return;
    const newStarred = !item.starred;
    try {
      await fetchJSON(`/api/items/${id}`, {
        method : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ starred: newStarred })
      });
      [state.items, state.libraryItems].forEach(arr => {
        const found = arr.find(i => (i._id || i.id) === id);
        if (found) found.starred = newStarred;
      });
      const btn = el(`starBtn_${id}`);
      if (btn) {
        btn.className = `mob-detail-action-btn mob-star-btn ${newStarred ? 'starred' : ''}`;
        btn.innerHTML = `<i class="ti ${newStarred ? 'ti-star-filled' : 'ti-star'}"></i>`;
      }
      toast(newStarred ? '★ 즐겨찾기에 추가됐습니다' : '☆ 즐겨찾기 해제됐습니다', 'ok');
      if (state.currentView === 'summary') this._applyLibraryFilters(this._currentLibSearch?.());
    } catch { toast('즐겨찾기 실패', 'err'); }
  },

  /* ── Feature 4: 키워드 → 서재 검색 ── */
  _searchByKeyword(keyword) {
    this.switchView('summary', el('bnSummary'));
    const inject = () => {
      const si = el('libSearchInput');
      if (si) { si.value = keyword; this.onLibrarySearch(keyword); }
    };
    state.libraryLoaded ? inject() : setTimeout(inject, 600);
  },

  /* ══════════════════════════════════════════
     전역 검색 오버레이
  ══════════════════════════════════════════ */
  openSearch() {
    el('mobSearchOverlay').setAttribute('aria-hidden', 'false');
    setTimeout(() => el('mobSearchInput')?.focus(), 200);
  },

  closeSearch() {
    el('mobSearchOverlay').setAttribute('aria-hidden', 'true');
    this.clearSearch();
  },

  clearSearch() {
    el('mobSearchInput').value = '';
    el('mobSearchClear').hidden = true;
    el('mobSearchResults').innerHTML = `
      <div class="mob-search-hint">
        <i class="ti ti-search" style="font-size:36px;color:#d1d5db"></i>
        <p>검색어를 입력하세요</p>
      </div>`;
  },

  onSearchInput(val) {
    el('mobSearchClear').hidden = !val;
    clearTimeout(state.searchDebounce);
    if (!val.trim()) { this.clearSearch(); return; }
    state.searchDebounce = setTimeout(() => this._doSearch(val.trim()), 300);
  },

  async _doSearch(q) {
    const res = el('mobSearchResults');
    res.innerHTML = `<div class="mob-loading"><span class="mob-spin"></span></div>`;
    try {
      const data  = await fetchJSON(`/api/items?search=${encodeURIComponent(q)}&mode=${this._modeEnum()}`, {}, 15000);
      const items = parseFeedsArray(data.items ?? data);
      if (!items.length) {
        res.innerHTML = `<div class="mob-search-hint">
          <i class="ti ti-zoom-question" style="font-size:36px;color:#d1d5db"></i>
          <p>"${q}" 검색 결과 없음</p>
        </div>`;
        return;
      }
      let html = '';
      items.forEach(item => { html += this.cardHTML(item); });
      res.innerHTML = html;
      res.onclick = e => {
        const card = e.target.closest('.mob-card');
        if (card?.dataset.id) {
          /* state.items에 없으면 추가 */
          const id = card.dataset.id;
          const found = items.find(i => (i._id || i.id) === id);
          if (found && !state.items.find(i => (i._id || i.id) === id)) {
            state.items.push(found);
          }
          this._toggleDetail(card, id);
        }
      };
    } catch {
      res.innerHTML = `<div class="mob-search-hint" style="color:#ef4444">검색 실패</div>`;
    }
  },

  /* ══════════════════════════════════════════
     모달 일괄 닫기 (추가 모달만 — 상세는 인라인 아코디언)
  ══════════════════════════════════════════ */
  _hideAllModals() {
    ['mobAddModal', 'categoryManagerModal'].forEach(id => {
      const m = el(id); if (m) m.hidden = true;
    });
    this._closeCategorySheet();
  },

  /* ══════════════════════════════════════════
     카테고리 확인 토스트 + 바텀시트
  ══════════════════════════════════════════ */
  _showCategoryConfirm(item) {
    if (!item) return;
    const catName = this._catLabel(item.category || item.domain) || '기타';
    const t = el('mobToast');
    if (!t) return;
    t.innerHTML = `<span>📁 <b>${catName}</b>로 분류됐어요</span>
      <button onclick="Mob._changeCategoryQuick('${item.id || item._id}')"
              style="margin-left:8px;text-decoration:underline;background:none;border:none;color:inherit;cursor:pointer;font-size:inherit">
        바꾸기
      </button>`;
    t.className = 'mob-toast ok';
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.hidden = true; t.textContent = ''; }, 6000);
  },

  async _changeCategoryQuick(itemId) {
    try {
      let cats = state.userCategories;
      if (!cats || !cats.length) {
        cats = await fetchJSON('/api/categories', {}, 10000);
        state.userCategories = cats;
      }
      this._showCategoryBottomSheet(itemId, cats);
    } catch { toast('카테고리 불러오기 실패', 'err'); }
  },

  _showCategoryBottomSheet(itemId, cats) {
    const overlay = el('categorySheetOverlay');
    const sheet   = el('categoryBottomSheet');
    const grid    = el('categoryGrid');
    if (!sheet || !grid) return;

    grid.innerHTML = cats.map(c => `
      <button class="mob-cat-chip"
              onclick="Mob._applyCategory('${itemId}',${c.id},'${c.name}',this)">
        <span>${c.emoji}</span>
        <span>${c.name}</span>
      </button>`).join('') + `
      <button class="mob-cat-chip add"
              onclick="Mob._createCategoryPrompt('${itemId}')">
        <span>➕</span><span>새 카테고리</span>
      </button>`;

    if (overlay) overlay.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('open'));
  },

  _closeCategorySheet() {
    const overlay = el('categorySheetOverlay');
    const sheet   = el('categoryBottomSheet');
    if (sheet)   { sheet.classList.remove('open'); sheet.hidden = true; }
    if (overlay) overlay.hidden = true;
  },

  async _applyCategory(itemId, catId, catName) {
    try {
      await fetchJSON(`/api/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userCategoryId: catId, categoryConfirmed: true })
      });
      this._closeCategorySheet();
      toast(`'${catName}'으로 바꿨어요`, 'ok');
      /* 로컬 state 반영 후 홈 피드 갱신 */
      const item = state.items.find(i => (i.id || i._id) === itemId);
      if (item) { item.userCategoryId = catId; item.categoryConfirmed = true; }
      this._loadHomeItems();
    } catch { toast('변경 실패', 'err'); }
  },

  async _createCategoryPrompt(itemId) {
    const name = prompt('새 카테고리 이름을 입력하세요:');
    if (!name?.trim()) return;
    try {
      const newCat = await fetchJSON('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });
      state.userCategories = [...(state.userCategories || []), newCat];
      toast(`'${name}' 카테고리 생성됐어요`, 'ok');
      this._applyCategory(itemId, newCat.id, newCat.name);
    } catch { toast('카테고리 생성 실패', 'err'); }
  },

});

/* ── 백드롭 클릭 모달 닫기 (클릭된 .mob-modal 직접 닫기 + 일괄) ── */
document.addEventListener('click', e => {
  if (e.target.classList.contains('mob-modal')) {
    e.target.hidden = true;
    Mob._hideAllModals();
  }
});

/* ── ESC 키 ── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    Mob.closeSearch();
    Mob._hideAllModals();
    if (typeof ExamMob !== 'undefined' && ExamMob.closeWrongDetail) ExamMob.closeWrongDetail();
  }
});

/* ── 초기화 ── */
document.addEventListener('DOMContentLoaded', () => Mob.init());
