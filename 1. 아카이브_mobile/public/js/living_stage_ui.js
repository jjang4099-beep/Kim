/**
 * living_stage_ui.js — SJ 아카이브 Track C 살아있는 공간 2D 스테이지 UI & 뽀모도로 연동 모듈
 * ──────────────────────────────────────────────────────────────────────────────
 * - 단일 통합 앱 구조: 수험생/직장인 모드 구분 없이 7개 공간 × 10인 캐릭터 × 테마 스킨 자유 조합
 * - 앱 라이트/다크 모드 토글 시 stage.setTimeMode('day' | 'dark') 자동 연동 (1:1 좌표 유지)
 * - 뽀모도로 집중 타이머 + 휴식 진입 시 stage.getBreakTalk() 3지선다 모달
 * - 3번 선택지(은근한 붙잡기): 3번 홍조 스탠딩(blush_reaction) 출력 + stage.triggerBlushReaction()
 *   + 다음 집중 타이머 시작 버튼 직결
 */
import { LivingStageEngine } from './living_stage_engine.js?v=2';

const DATAPACK_URL = '/data/sj_archive_track_c_master_datapack.json';

const SCENE_SHORT_LABELS = {
  coworking_lounge: '코워킹 라운지',
  travel_paris_seine: '파리 센 강변',
  travel_tokyo_tower: '도쿄 시바 공원',
  travel_seoul_hangang: '서울 한강',
  travel_newyork_centralpark: '뉴욕 센트럴파크',
  travel_athens_plaka: '아테네 플라카',
  travel_rome_piazza: '로마 광장',
};

const THEME_LABELS = {
  office: '오피스',
  study: '스터디',
  sporty: '스포티',
  spa: '실내 스파',
  homewear: '홈웨어',
};

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const readLS = (k, def) => {
  try {
    return localStorage.getItem(k) || def;
  } catch {
    return def;
  }
};

const writeLS = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

let datapackCache = null;
let datapackPromise = null;

async function loadDatapack() {
  if (datapackCache) return datapackCache;
  if (!datapackPromise) {
    datapackPromise = fetch(DATAPACK_URL, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`데이터팩 로드 실패 (${r.status})`);
        return r.json();
      })
      .then((dp) => {
        datapackCache = dp;
        return dp;
      });
  }
  return datapackPromise;
}

const LivingStageUI = {
  engine: null,
  datapack: null,
  hostEl: null,
  resizeObserver: null,

  sceneId: readLS('ls-scene', 'coworking_lounge'),
  charId: readLS('ls-char', 'sera'),
  themeId: readLS('ls-theme', 'office'),
  spotNotice: '',
  eventBanner: null,
  _noticeTimer: null,

  // 뽀모도로 상태
  pomoDurationMin: 25,
  pomoRemainingSec: 25 * 60,
  pomoRunning: false,
  pomoPhase: 'ready', // 'ready' | 'focus' | 'break'
  pomoInterval: null,
  focusBuffLabel: '',
  souvenirs: (() => {
    try {
      return JSON.parse(readLS('ls-souvenirs', '[]'));
    } catch {
      return [];
    }
  })(),

  // 휴식 톡 모달 상태
  activeTalk: null,
  lastBlushTriggeredAt: 0,

  _currentAppTimeMode() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'day';
  },

  _timeBadgeText(scene, timeMode) {
    if (!scene) return timeMode === 'day' ? '주간' : '야간';
    if (timeMode === 'day') return '주간';
    return scene.backgrounds?.night ? '야간' : '황혼';
  },

  _formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  },

  async mount(hostEl) {
    if (!hostEl) return;
    this.unmount();
    this.hostEl = hostEl;
    hostEl.innerHTML = `<div class="ls-root"><p class="ls-loading">살아있는 공간을 불러오는 중이에요…</p></div>`;

    let dp;
    try {
      dp = await loadDatapack();
      this.datapack = dp;
    } catch (err) {
      hostEl.innerHTML = `<div class="ls-root"><p class="ls-loading">데이터팩을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.</p></div>`;
      console.error('[LivingStageUI]', err);
      return;
    }

    // 유효성 보정
    if (!dp.scenes.some((s) => s.scene_id === this.sceneId)) {
      this.sceneId = dp.scenes[0].scene_id;
    }
    if (!dp.characters.some((c) => c.id === this.charId)) {
      this.charId = dp.characters[0].id;
    }
    const charMeta = dp.characters.find((c) => c.id === this.charId);
    if (!charMeta.themes[this.themeId]) {
      this.themeId = charMeta.themes.office ? 'office' : Object.keys(charMeta.themes)[0];
    }

    // 호스트가 아직 DOM에 붙어 있는지 확인
    if (!document.body.contains(hostEl)) return;

    this._renderShell(hostEl);
    await this._initEngine();
  },

  unmount() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.engine) {
      this.engine.destroy();
      this.engine = null;
    }
    clearTimeout(this._noticeTimer);
    this.hostEl = null;
  },

  _renderShell(hostEl) {
    const dp = this.datapack;
    const scene = dp.scenes.find((s) => s.scene_id === this.sceneId);
    const charMeta = dp.characters.find((c) => c.id === this.charId);
    const isDark = this._currentAppTimeMode() === 'dark';

    const sceneButtons = dp.scenes
      .map((s) => {
        const on = s.scene_id === this.sceneId;
        const lbl = SCENE_SHORT_LABELS[s.scene_id] || s.name_ko;
        return `<button type="button" class="ls-chip${on ? ' is-on' : ''}" data-ls-scene="${esc(s.scene_id)}" aria-pressed="${on}">${esc(lbl)}</button>`;
      })
      .join('');

    const charButtons = dp.characters
      .map((c) => {
        const on = c.id === this.charId;
        const thumbTheme = c.themes.office ? 'office' : Object.keys(c.themes)[0];
        const thumbUrl = `/assets/sliced/characters/${c.id}/${thumbTheme}/standing/idle_prop.webp`;
        return `<button type="button" class="ls-char-chip${on ? ' is-on' : ''}" data-ls-char="${esc(c.id)}" aria-pressed="${on}">
          <span class="ls-char-chip__av"><img src="${thumbUrl}" alt="${esc(c.name_ko)}" loading="lazy" decoding="async"/></span>
          <span>${esc(c.name_ko)}</span>
        </button>`;
      })
      .join('');

    const themeButtons = this._renderThemeButtonsHTML(charMeta);
    const timeBadge = this._timeBadgeText(scene, isDark ? 'dark' : 'day');

    hostEl.innerHTML = `
      <div class="ls-root" id="lsRoot">
        <div class="ls-top-meta">
          <div class="ls-top-title">
            <strong id="lsSceneTitle">${esc(scene.name_ko)}</strong>
            <span class="ls-time-pill" id="lsTimeBadge">${esc(timeBadge)}</span>
          </div>
          <button type="button" class="ls-theme-toggle" id="lsThemeToggleBtn" aria-label="라이트 다크 모드 전환">
            <span id="lsThemeToggleTxt">${isDark ? '라이트 · 주간으로' : '다크 · 야간으로'}</span>
          </button>
        </div>

        <div class="ls-stage-frame" id="lsStageFrame">
          <canvas id="lsCanvas" class="ls-canvas" aria-label="살아있는 공간 2D 스테이지"></canvas>
          <div class="ls-stage-hud">
            <span class="ls-pan-hint" id="lsPanHint">좌우 드래그로 둘러보기 · 바닥을 탭해 이동</span>
            <span class="ls-spot-toast" id="lsSpotToast" hidden></span>
          </div>
          <div class="ls-event-banner" id="lsEventBanner" hidden>
            <div class="ls-event-banner__body">
              <span class="ls-event-banner__kicker" id="lsEventKicker">현장 이벤트</span>
              <strong id="lsEventTitle"></strong>
            </div>
            <button type="button" class="ls-event-banner__cg" id="lsEventCgBtn" hidden>엽서 CG 보기</button>
            <button type="button" class="ls-event-banner__close" id="lsEventCloseBtn" aria-label="이벤트 알림 닫기">닫기</button>
          </div>
        </div>

        <div class="ls-pomo-card" id="lsPomoCard">
          <div class="ls-pomo-head">
            <div class="ls-pomo-status">
              <span class="ls-pomo-badge" id="lsPomoPhaseBadge">${this._phaseLabel()}</span>
              <span class="ls-pomo-clock" id="lsPomoClock">${this._formatClock(this.pomoRemainingSec)}</span>
              <span class="ls-pomo-buff" id="lsPomoBuff"${this.focusBuffLabel ? '' : ' hidden'}>${esc(this.focusBuffLabel)}</span>
            </div>
            <div class="ls-pomo-dur" role="group" aria-label="집중 시간 선택">
              <button type="button" class="ls-mini-btn${this.pomoDurationMin === 25 ? ' is-on' : ''}" data-ls-dur="25">25분</button>
              <button type="button" class="ls-mini-btn${this.pomoDurationMin === 50 ? ' is-on' : ''}" data-ls-dur="50">50분</button>
            </div>
          </div>
          <div class="ls-pomo-actions">
            <button type="button" class="ls-btn is-primary" id="lsPomoToggleBtn">${this.pomoRunning ? '일시정지' : '집중 시작'}</button>
            <button type="button" class="ls-btn" id="lsPomoResetBtn">초기화</button>
            <button type="button" class="ls-btn is-accent" id="lsBreakTalkBtn">휴식 톡 열기</button>
          </div>
          <div class="ls-quick-actions">
            <button type="button" class="ls-sub-btn" id="lsRandomEvBtn">랜덤 이벤트</button>
            <button type="button" class="ls-sub-btn" id="lsCharCgBtn">테마 화보 CG</button>
            <button type="button" class="ls-sub-btn" id="lsPostcardCgBtn">공간 엽서 CG</button>
          </div>
        </div>

        <div class="ls-picker-group">
          <div class="ls-picker-label">공간 (7곳 · 자유 조합)</div>
          <div class="ls-rail" id="lsSceneRail" role="radiogroup" aria-label="살아있는 공간 선택">${sceneButtons}</div>
        </div>

        <div class="ls-picker-group">
          <div class="ls-picker-label">동반자 캐릭터 (10인)</div>
          <div class="ls-char-grid" id="lsCharGrid" role="radiogroup" aria-label="동반자 캐릭터 선택">${charButtons}</div>
        </div>

        <div class="ls-picker-group">
          <div class="ls-picker-label">테마 스킨</div>
          <div class="ls-rail" id="lsThemeRail" role="radiogroup" aria-label="캐릭터 테마 스킨 선택">${themeButtons}</div>
        </div>

        <div class="ls-souvenir-bar" id="lsSouvenirBar"${this.souvenirs.length ? '' : ' hidden'}>
          <span class="ls-souvenir-bar__lbl">모은 기념품 (${this.souvenirs.length})</span>
          <span class="ls-souvenir-bar__items" id="lsSouvenirList">${esc(this.souvenirs.slice(-3).join(' · '))}</span>
        </div>
      </div>
    `;

    this._bindShellEvents(hostEl);
  },

  _renderThemeButtonsHTML(charMeta) {
    return Object.keys(charMeta.themes)
      .map((tid) => {
        const on = tid === this.themeId;
        return `<button type="button" class="ls-chip${on ? ' is-on' : ''}" data-ls-theme="${esc(tid)}" aria-pressed="${on}">${esc(THEME_LABELS[tid] || tid)}</button>`;
      })
      .join('');
  },

  _phaseLabel() {
    if (this.pomoPhase === 'focus') return this.pomoRunning ? '집중 중' : '일시정지';
    if (this.pomoPhase === 'break') return '휴식 시간';
    return '뽀모도로 대기';
  },

  _bindShellEvents(hostEl) {
    hostEl.querySelector('#lsThemeToggleBtn')?.addEventListener('click', () => this.toggleAppTheme());
    hostEl.querySelector('#lsPomoToggleBtn')?.addEventListener('click', () => this.togglePomodoro());
    hostEl.querySelector('#lsPomoResetBtn')?.addEventListener('click', () => this.resetPomodoro());
    hostEl.querySelector('#lsBreakTalkBtn')?.addEventListener('click', () => this.openBreakTalk());
    hostEl.querySelector('#lsRandomEvBtn')?.addEventListener('click', () => this.triggerRandomEvent());
    hostEl.querySelector('#lsCharCgBtn')?.addEventListener('click', () => this.openCgPreview('character'));
    hostEl.querySelector('#lsPostcardCgBtn')?.addEventListener('click', () => this.openCgPreview('scene'));
    hostEl.querySelector('#lsEventCloseBtn')?.addEventListener('click', () => this._hideEventBanner());

    hostEl.querySelectorAll('[data-ls-dur]').forEach((btn) => {
      btn.addEventListener('click', () => this.setPomodoroMinutes(Number(btn.dataset.lsDur) || 25));
    });

    hostEl.querySelector('#lsSceneRail')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ls-scene]');
      if (btn) this.selectScene(btn.dataset.lsScene);
    });

    hostEl.querySelector('#lsCharGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ls-char]');
      if (btn) this.selectChar(btn.dataset.lsChar);
    });

    hostEl.querySelector('#lsThemeRail')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ls-theme]');
      if (btn) this.selectTheme(btn.dataset.lsTheme);
    });
  },

  async _initEngine() {
    const canvas = this.hostEl?.querySelector('#lsCanvas');
    const frame = this.hostEl?.querySelector('#lsStageFrame');
    if (!canvas || !frame) return;

    const resizeCanvas = () => {
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const panHint = this.hostEl?.querySelector('#lsPanHint');
      if (panHint) {
        panHint.textContent =
          rect.width <= 500
            ? '좌우 스와이프로 공간 둘러보기 · 바닥 탭으로 이동'
            : '바닥을 클릭해 원하는 자리로 이동해 보세요';
      }
    };

    resizeCanvas();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => resizeCanvas());
      this.resizeObserver.observe(frame);
    }

    this.engine = new LivingStageEngine({
      canvas,
      datapack: this.datapack,
      assetBaseUrl: '/assets',
      spriteFormat: 'webp',
      onEventTrigger: (ev) => this._showEventBanner(ev),
      onSpotInteract: (spot) => this._showSpotToast(`${spot.label}에 잠시 머무는 중이에요`),
    });

    const mode = this._currentAppTimeMode();
    await this.engine.loadScene(this.sceneId, this.charId, this.themeId, mode);
    this.syncTheme(mode === 'dark' ? 'dark' : 'light');
  },

  syncTheme(resolvedTheme) {
    const isDark = resolvedTheme === 'dark';
    const mode = isDark ? 'dark' : 'day';
    if (this.engine) {
      this.engine.setTimeMode(mode);
    }
    const scene = this.datapack?.scenes.find((s) => s.scene_id === this.sceneId);
    const badge = this.hostEl?.querySelector('#lsTimeBadge');
    if (badge) badge.textContent = this._timeBadgeText(scene, mode);
    const toggleTxt = this.hostEl?.querySelector('#lsThemeToggleTxt');
    if (toggleTxt) toggleTxt.textContent = isDark ? '라이트 · 주간으로' : '다크 · 야간으로';
  },

  toggleAppTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    if (window.Mob && typeof window.Mob._setTheme === 'function') {
      window.Mob._setTheme(next);
    } else {
      document.documentElement.setAttribute('data-theme', next);
      this.syncTheme(next);
    }
  },

  async selectScene(sceneId) {
    if (!this.datapack || !this.engine || sceneId === this.sceneId) return;
    const scene = this.datapack.scenes.find((s) => s.scene_id === sceneId);
    if (!scene) return;
    this.sceneId = sceneId;
    writeLS('ls-scene', sceneId);
    this._hideEventBanner();

    this.hostEl?.querySelectorAll('[data-ls-scene]').forEach((b) => {
      const on = b.dataset.lsScene === sceneId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const titleEl = this.hostEl?.querySelector('#lsSceneTitle');
    if (titleEl) titleEl.textContent = scene.name_ko;

    const mode = this._currentAppTimeMode();
    await this.engine.loadScene(this.sceneId, this.charId, this.themeId, mode);
    this.syncTheme(mode === 'dark' ? 'dark' : 'light');
  },

  async selectChar(charId) {
    if (!this.datapack || !this.engine || charId === this.charId) return;
    const charMeta = this.datapack.characters.find((c) => c.id === charId);
    if (!charMeta) return;
    this.charId = charId;
    writeLS('ls-char', charId);

    if (!charMeta.themes[this.themeId]) {
      this.themeId = charMeta.themes.office ? 'office' : Object.keys(charMeta.themes)[0];
      writeLS('ls-theme', this.themeId);
    }

    this.hostEl?.querySelectorAll('[data-ls-char]').forEach((b) => {
      const on = b.dataset.lsChar === charId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });

    const themeRail = this.hostEl?.querySelector('#lsThemeRail');
    if (themeRail) themeRail.innerHTML = this._renderThemeButtonsHTML(charMeta);

    await this.engine.setCharacter(this.charId, this.themeId);
    this._showSpotToast(`${charMeta.name_ko} · ${THEME_LABELS[this.themeId] || this.themeId} 합류`);
  },

  async selectTheme(themeId) {
    if (!this.datapack || !this.engine || themeId === this.themeId) return;
    const charMeta = this.datapack.characters.find((c) => c.id === this.charId);
    if (!charMeta?.themes?.[themeId]) return;
    this.themeId = themeId;
    writeLS('ls-theme', themeId);

    this.hostEl?.querySelectorAll('[data-ls-theme]').forEach((b) => {
      const on = b.dataset.lsTheme === themeId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });

    await this.engine.setCharacter(this.charId, this.themeId);
    this._showSpotToast(`${charMeta.name_ko}의 ${THEME_LABELS[themeId] || themeId} 의상으로 갈아입었어요`);
  },

  _showSpotToast(text) {
    const elT = this.hostEl?.querySelector('#lsSpotToast');
    if (!elT) return;
    elT.textContent = text;
    elT.hidden = false;
    clearTimeout(this._noticeTimer);
    this._noticeTimer = setTimeout(() => {
      if (elT) elT.hidden = true;
    }, 3200);
  },

  _showEventBanner(ev) {
    if (!ev || !this.hostEl) return;
    this.eventBanner = ev;
    const box = this.hostEl.querySelector('#lsEventBanner');
    const kicker = this.hostEl.querySelector('#lsEventKicker');
    const title = this.hostEl.querySelector('#lsEventTitle');
    const cgBtn = this.hostEl.querySelector('#lsEventCgBtn');
    if (!box) return;
    if (kicker) kicker.textContent = ev.rarity === 'rare' ? '희귀 이벤트' : '공간 이벤트';
    if (title) title.textContent = ev.title;
    if (cgBtn) {
      const cgFile = ev.effect?.unlock_cg || '';
      cgBtn.hidden = !cgFile;
      cgBtn.onclick = cgFile ? () => this.openCgPreview('custom', cgFile, ev.title) : null;
    }
    box.hidden = false;
  },

  _hideEventBanner() {
    const box = this.hostEl?.querySelector('#lsEventBanner');
    if (box) box.hidden = true;
  },

  triggerRandomEvent() {
    if (!this.engine || !this.engine.currentScene) return null;
    let ev = this.engine.rollRandomEvent();
    if (!ev) {
      // 사용자가 직접 '랜덤 이벤트' 버튼을 눌렀을 때는 현재 공간 풀에서 가중 추첨해 즉시 체험 제공
      const sc = this.engine.currentScene;
      const isEvening = this.engine.timeMode === 'night' || this.engine.timeMode === 'sunset';
      const weighted = sc.random_events.map((item) => {
        const mult = isEvening && item.time_bonus ? item.time_bonus[this.engine.timeMode] || 1.0 : 1.0;
        return { item, w: item.weight * mult };
      });
      const total = weighted.reduce((a, b) => a + b.w, 0) || 1;
      let r = Math.random() * total;
      for (const entry of weighted) {
        r -= entry.w;
        if (r <= 0) {
          ev = entry.item;
          break;
        }
      }
      ev = ev || sc.random_events[0];
      if (ev) this._showEventBanner(ev);
    }
    return ev;
  },

  // ══════════════════════════════════════════════════════════
  // 뽀모도로 타이머 & 3지선다 휴식 톡 모달
  // ══════════════════════════════════════════════════════════

  setPomodoroMinutes(min) {
    this.pomoDurationMin = min === 50 ? 50 : 25;
    this.stopPomodoroTimer();
    this.pomoRemainingSec = this.pomoDurationMin * 60;
    this.pomoPhase = 'ready';
    this._syncPomodoroDOM();
  },

  togglePomodoro() {
    if (this.pomoRunning) {
      this.stopPomodoroTimer();
      this._syncPomodoroDOM();
    } else {
      this.startPomodoroFocus(false);
    }
  },

  startPomodoroFocus(resetFirst = true) {
    this.stopPomodoroTimer();
    if (resetFirst || this.pomoRemainingSec <= 0 || this.pomoPhase === 'break') {
      this.pomoRemainingSec = this.pomoDurationMin * 60;
    }
    this.pomoPhase = 'focus';
    this.pomoRunning = true;
    this._syncPomodoroDOM();

    this.pomoInterval = setInterval(() => {
      this.pomoRemainingSec -= 1;
      if (this.pomoRemainingSec <= 0) {
        this.pomoRemainingSec = 0;
        this.stopPomodoroTimer();
        this.pomoPhase = 'break';
        this._syncPomodoroDOM();
        this.openBreakTalk();
        return;
      }
      this._syncPomodoroDOM();
    }, 1000);
  },

  stopPomodoroTimer() {
    if (this.pomoInterval) {
      clearInterval(this.pomoInterval);
      this.pomoInterval = null;
    }
    this.pomoRunning = false;
  },

  resetPomodoro() {
    this.stopPomodoroTimer();
    this.pomoRemainingSec = this.pomoDurationMin * 60;
    this.pomoPhase = 'ready';
    this._syncPomodoroDOM();
  },

  _syncPomodoroDOM() {
    const root = this.hostEl;
    if (!root) return;
    const badge = root.querySelector('#lsPomoPhaseBadge');
    const clock = root.querySelector('#lsPomoClock');
    const toggle = root.querySelector('#lsPomoToggleBtn');
    const buff = root.querySelector('#lsPomoBuff');
    if (badge) {
      badge.textContent = this._phaseLabel();
      badge.classList.toggle('is-focus', this.pomoPhase === 'focus');
      badge.classList.toggle('is-break', this.pomoPhase === 'break');
    }
    if (clock) clock.textContent = this._formatClock(this.pomoRemainingSec);
    if (toggle) toggle.textContent = this.pomoRunning ? '일시정지' : '집중 시작';
    if (buff) {
      buff.textContent = this.focusBuffLabel;
      buff.hidden = !this.focusBuffLabel;
    }
    root.querySelectorAll('[data-ls-dur]').forEach((b) => {
      b.classList.toggle('is-on', Number(b.dataset.lsDur) === this.pomoDurationMin);
    });
    const suvBar = root.querySelector('#lsSouvenirBar');
    const suvList = root.querySelector('#lsSouvenirList');
    if (suvBar && suvList && this.souvenirs.length) {
      suvBar.hidden = false;
      suvBar.querySelector('.ls-souvenir-bar__lbl').textContent = `모은 기념품 (${this.souvenirs.length})`;
      suvList.textContent = this.souvenirs.slice(-3).join(' · ');
    }
  },

  openBreakTalk() {
    if (!this.engine || !this.datapack) return;
    this.stopPomodoroTimer();
    this.pomoPhase = 'break';
    this._syncPomodoroDOM();

    const talk = this.engine.getBreakTalk(this.charId);
    if (!talk) return;
    this.activeTalk = talk;

    const charMeta = this.datapack.characters.find((c) => c.id === this.charId);
    const scene = this.datapack.scenes.find((s) => s.scene_id === this.sceneId);
    const standingUrl = this.engine.getStandingUrl(this.charId, this.themeId, 'idle_prop');

    let modal = document.getElementById('lsBreakModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lsBreakModal';
      modal.className = 'ls-modal';
      document.body.appendChild(modal);
    }

    const choiceBtns = (talk.choices || [])
      .map(
        (ch) => `
        <button type="button" class="ls-choice-btn${ch.slot === 3 ? ' is-hold' : ''}" data-ls-slot="${ch.slot}">
          <span class="ls-choice-num">${ch.slot}</span>
          <span class="ls-choice-txt">${esc(ch.label)}</span>
        </button>`
      )
      .join('');

    modal.innerHTML = `
      <div class="ls-modal__back" data-ls-close-modal></div>
      <div class="ls-modal__panel" role="dialog" aria-modal="true" aria-label="뽀모도로 휴식 톡">
        <div class="ls-modal__head">
          <div class="ls-modal__meta">
            <span class="ls-modal__kicker">뽀모도로 휴식 톡 · ${esc(SCENE_SHORT_LABELS[scene?.scene_id] || scene?.name_ko || '')}</span>
            <h4 class="ls-modal__title">${esc(talk.title)}</h4>
          </div>
          <button type="button" class="ls-modal__close" data-ls-close-modal aria-label="닫기">닫기</button>
        </div>

        <div class="ls-talk-body">
          <div class="ls-standing-stage" id="lsStandingStage">
            <img id="lsStandingImg" class="ls-standing-img" src="${standingUrl}" alt="${esc(charMeta?.name_ko || '')} 5등신 스탠딩" decoding="async"/>
            <span class="ls-standing-tag">${esc(charMeta?.name_ko || '')} · ${esc(THEME_LABELS[this.themeId] || this.themeId)}</span>
          </div>

          <div class="ls-talk-content">
            <p class="ls-talk-msg" id="lsTalkMsg">${esc(talk.message)}</p>
            <div class="ls-choices" id="lsChoiceList">${choiceBtns}</div>
            <div class="ls-reply-box" id="lsReplyBox" hidden>
              <p class="ls-reply-reward" id="lsReplyReward"></p>
              <p class="ls-reply-text" id="lsReplyText"></p>
              <div class="ls-reply-cta">
                <button type="button" class="ls-btn is-primary is-wide" id="lsStartNextFocusBtn">
                  다음 집중 타이머 시작 (${this.pomoDurationMin}:00)
                </button>
                <button type="button" class="ls-btn" data-ls-close-modal>조금 더 쉬기</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));

    modal.querySelectorAll('[data-ls-close-modal]').forEach((b) => {
      b.addEventListener('click', () => this.closeBreakTalk());
    });
    modal.querySelector('#lsChoiceList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ls-slot]');
      if (btn) this.handleBreakChoice(Number(btn.dataset.lsSlot));
    });
    modal.querySelector('#lsStartNextFocusBtn')?.addEventListener('click', () => {
      this.closeBreakTalk();
      this.startPomodoroFocus(true);
      this._showSpotToast(`${this.pomoDurationMin}분 집중 타이머를 시작했어요`);
    });
  },

  handleBreakChoice(slot) {
    const modal = document.getElementById('lsBreakModal');
    const talk = this.activeTalk;
    if (!modal || !talk || !this.engine) return;
    const choice = (talk.choices || []).find((c) => c.slot === slot);
    if (!choice) return;

    const standingStage = modal.querySelector('#lsStandingStage');
    const standingImg = modal.querySelector('#lsStandingImg');
    const choiceList = modal.querySelector('#lsChoiceList');
    const replyBox = modal.querySelector('#lsReplyBox');
    const replyReward = modal.querySelector('#lsReplyReward');
    const replyText = modal.querySelector('#lsReplyText');
    const nextBtn = modal.querySelector('#lsStartNextFocusBtn');

    if (choiceList) choiceList.hidden = true;
    if (replyBox) replyBox.hidden = false;

    if (slot === 3) {
      // 3번 선택지(은근한 붙잡기): 3번 홍조 스탠딩(blush_reaction) 출력 + 2D 스테이지 홍조 리액션 호출 + 다음 집중 직결
      const blushUrl = this.engine.getStandingUrl(this.charId, this.themeId, 'blush_reaction');
      if (standingImg) {
        standingImg.src = blushUrl;
        standingImg.dataset.frame = 'blush_reaction';
      }
      standingStage?.classList.add('is-blush');
      this.engine.triggerBlushReaction(5000);
      this.lastBlushTriggeredAt = Date.now();

      if (replyReward) replyReward.textContent = '홍조 리액션 · 같이 집중 모드';
      if (replyText) replyText.textContent = choice.blush_reply || '알았어, 딱 한 세션만 더 같이 집중해 줄게!';
      if (nextBtn) nextBtn.textContent = `다음 집중 타이머 시작 (${this.pomoDurationMin}:00)`;
    } else if (slot === 1) {
      const greetUrl = this.engine.getStandingUrl(this.charId, this.themeId, 'greet_wave');
      if (standingImg) {
        standingImg.src = greetUrl;
        standingImg.dataset.frame = 'greet_wave';
      }
      standingStage?.classList.remove('is-blush');
      const suv = choice.souvenir || '오늘의 작은 기념품';
      if (!this.souvenirs.includes(suv)) {
        this.souvenirs.push(suv);
        writeLS('ls-souvenirs', JSON.stringify(this.souvenirs.slice(-20)));
      }
      this._syncPomodoroDOM();
      if (replyReward) replyReward.textContent = `기념품 획득 · ${suv}`;
      if (replyText) replyText.textContent = '고마워! 잠깐 바람 쐬고 올 테니 돌아오면 바로 다음 세션 이어가자.';
    } else {
      const greetUrl = this.engine.getStandingUrl(this.charId, this.themeId, 'greet_wave');
      if (standingImg) {
        standingImg.src = greetUrl;
        standingImg.dataset.frame = 'greet_wave';
      }
      standingStage?.classList.remove('is-blush');
      this.focusBuffLabel = '집중 버프 +15%';
      this._syncPomodoroDOM();
      if (replyReward) replyReward.textContent = '다음 세션 집중 버프 +15% 적용';
      if (replyText) replyText.textContent = '맞아, 지금 흐름 끊기기 전에 한 번 더 정리하는 게 낫겠어. 같이 가보자!';
    }
  },

  closeBreakTalk() {
    const modal = document.getElementById('lsBreakModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => {
      modal.hidden = true;
    }, 180);
  },

  openCgPreview(kind, customFile = '', customTitle = '') {
    if (!this.datapack) return;
    let file = customFile;
    let title = customTitle;
    let subtitle = '';

    const charMeta = this.datapack.characters.find((c) => c.id === this.charId);
    const scene = this.datapack.scenes.find((s) => s.scene_id === this.sceneId);

    if (kind === 'character') {
      const th = charMeta?.themes?.[this.themeId];
      file = th?.cg || charMeta?.themes?.office?.cg || '';
      title = `${charMeta?.name_ko || ''} · ${THEME_LABELS[this.themeId] || this.themeId} 화보 CG`;
      subtitle = th?.cg ? '4:3 오리지널 테마 일러스트' : '홈웨어 테마는 오피스 대표 화보로 미리 보여 드려요';
    } else if (kind === 'scene') {
      file = scene?.event_cg || scene?.rare_reward?.cg || '';
      title = `${scene?.name_ko || ''} · 희귀 엽서 CG`;
      subtitle = scene?.rare_reward?.brass_keepsakes?.length
        ? `보상 기념품: ${scene.rare_reward.brass_keepsakes.join(', ')}`
        : '4:3 공간 이벤트 일러스트';
    } else {
      subtitle = scene?.name_ko || '살아있는 공간 이벤트 CG';
    }

    if (!file) return;

    let modal = document.getElementById('lsCgModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lsCgModal';
      modal.className = 'ls-modal';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="ls-modal__back" data-ls-close-cg></div>
      <div class="ls-modal__panel is-cg" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="ls-modal__head">
          <div class="ls-modal__meta">
            <span class="ls-modal__kicker">${esc(subtitle)}</span>
            <h4 class="ls-modal__title">${esc(title)}</h4>
          </div>
          <button type="button" class="ls-modal__close" data-ls-close-cg aria-label="닫기">닫기</button>
        </div>
        <div class="ls-cg-frame">
          <img src="/assets/cg/${esc(file)}" alt="${esc(title)}" decoding="async"/>
        </div>
      </div>
    `;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    modal.querySelectorAll('[data-ls-close-cg]').forEach((b) => {
      b.addEventListener('click', () => {
        modal.classList.remove('is-open');
        setTimeout(() => {
          modal.hidden = true;
        }, 180);
      });
    });
  },

  getDebugState() {
    const a = this.engine?.actor;
    const modal = document.getElementById('lsBreakModal');
    return {
      sceneId: this.sceneId,
      charId: this.charId,
      themeId: this.themeId,
      timeMode: this.engine?.timeMode || null,
      cameraX: this.engine?.cameraX ?? null,
      actorX: a?.x ?? null,
      actorY: a?.y ?? null,
      actorState: a?.state ?? null,
      actorFrame: a?.frameKey ?? null,
      pomoRunning: this.pomoRunning,
      pomoRemainingSec: this.pomoRemainingSec,
      pomoPhase: this.pomoPhase,
      breakModalOpen: !!(modal && !modal.hidden),
      lastBlushTriggeredAt: this.lastBlushTriggeredAt,
    };
  },
};

window.LivingStageUI = LivingStageUI;
export default LivingStageUI;
