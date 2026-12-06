/**
 * library.js — 내 서재 (매거진 뷰)
 * ────────────────────────────────────────────
 * 담당: 서재 로드/렌더, 갈래 분류,
 *       갈래 칸·실시간 검색·달별 줄 목록(12-02 정리: 카드·달력 보기, 태그, AI 기간 리포트, 스와이프 삭제 걷음)
 * 의존: core.js(Mob·state·el·toast·fetchJSON·getItemDomain·DOMAINS·toLocalDateStr)
 *       _toggleDetail·_deleteItem 은 app_mobile.js(home/공통)에 정의됨 — 같은 Mob 객체라 호출 가능
 */

'use strict';

Object.assign(Mob, {

  /* ══════════════════════════════════════════
     서재 뷰
  ══════════════════════════════════════════ */

  async _loadLibraryView(forceRefresh) {
    if (state.libraryLoaded && !forceRefresh) return;

    const timelineEl = el('libTimeline');
    if (timelineEl) {
      timelineEl.innerHTML = `<div class="mob-loading"><span class="mob-spin"></span> 서재 불러오는 중…</div>`;
    }

    try {
      const data  = await fetchJSON(`/api/items?limit=500&sort=desc&mode=${this._modeEnum()}`, {}, 20000);
      const items = parseFeedsArray(data.items ?? data);

      /* state.items 에 병합 (상세 모달용) */
      items.forEach(item => {
        const id = item._id || item.id;
        if (!state.items.find(i => (i._id || i.id) === id)) state.items.push(item);
      });

      state.libraryItems  = items;   // 검색/필터용 전체 보관
      state.libraryFilter = 'all';   // 'all' 또는 갈래 이름(_libKindOf)

      /* 검색창 초기화 */
      const si = el('libSearchInput');
      if (si) si.value = '';
      const sc = el('libSearchClear');
      if (sc) sc.hidden = true;

      /* 12-02 모아 보기 정리: 보기 전환·태그·복습 줄·고정 갈래 칸을 걷고, 담은 항목에서 갈래 칸을 만든다 */
      this._renderLibKinds();
      this._renderLibraryView(items);
      this._applyPublicSanctuary();
      state.libraryLoaded = true;
    } catch (e) {
      if (timelineEl) {
        timelineEl.innerHTML = `<div class="mvw-lib-empty">
          <i class="ti ti-alert-circle"></i> 서재를 불러오지 못했습니다.<br>
          <small style="color:var(--text-3)">${e.message}</small>
        </div>`;
      }
    }
  },

  /* 서재 카드 클릭 → 상세 팝업 모달 (인라인 펼침 대체) */
  openDetailModal(id) {
    const item = this._findItem(id);
    if (!item) return;
    const cc = this._libCardCat(item);
    const m  = item.analysis || {};

    /* 뱃지 — 음각 파스텔 코드 */
    const badge = el('libDetailBadge');
    if (badge) {
      badge.textContent = cc.code;
      badge.className   = `mob-modal-badge arch-badge arch-${cc.arch}`;
    }

    /* 제목 */
    let title = m.title || item.title || item.feedData?.title || '';   /* 12-02: 담은 배달 글은 제목이 feedData에 */
    if (!title) title = (item.text || item.summary || '')
      .split('\n').map(l => l.trim()).filter(Boolean)[0]?.slice(0, 70) || '제목 없음';
    title = String(title).replace(/^\[[^\]]*\]\s*/, '');
    const dateStr = item.createdAt ? fmtFull(item.createdAt) : (item.savedAt ? fmtFull(item.savedAt) : '');

    const body = el('libDetailBody');
    if (body) {
      body.innerHTML = `
        <h2 class="mob-detail-title">${title}</h2>
        ${dateStr ? `<div class="mob-lib-modal-meta"><i class="ti ti-calendar-event"></i> ${dateStr}</div>` : ''}
        ${this._buildExpandBody(item, id)}`;
      body.scrollTop = 0;
    }
    const modal = el('libDetailModal');
    if (modal) modal.hidden = false;
  },

  closeDetailModal() {
    const modal = el('libDetailModal');
    if (modal) modal.hidden = true;
  },

  /* 전체공개 증명 배너 — localStorage.libraryPublic 플래그로 노출 제어 */
  _applyPublicSanctuary() {
    const banner = el('publicSanctuaryBanner');
    if (!banner) return;
    const isPublic = localStorage.getItem('libraryPublic') === 'true';
    banner.hidden = !isPublic;
  },

  /* 서재 전체공개 상태 토글 (외부 호출용) */
  setLibraryPublic(on) {
    localStorage.setItem('libraryPublic', on ? 'true' : 'false');
    this._applyPublicSanctuary();
    toast(on ? '서재가 전체공개되었습니다' : '서재를 비공개로 전환했습니다', 'ok');
  },

  /**
   * 서재 아이템을 매거진 카테고리로 분류 — 전체/English/역사/명언/고사성어
   * 인문학 피드는 subType(history/quote/idiom) 기준, 영어는 category/도메인 기준.
   */
  _libCardCat(item) {
    const st = (item.feedData && item.feedData.subType) || item.subType || '';
    if (item.contentType === 'book') {   /* 12-06 작품 · 감상 — 책·영화·전시·글 */
      const w = { movie: ['본 영화', 'FILM'], exhibit: ['전시 · 공연', 'ART'], media: ['글 · 영상', 'MEDIA'] }[item.book?.kind] || ['읽은 책', 'BOOK'];
      return { key: 'other', label: w[0], code: w[1], arch: 'other', icon: '' };
    }
    /* code: Cinzel 음각 뱃지에 찍히는 영문 코드 / arch: 파스텔 색 모디파이어 */
    if (st === 'history') return { key: 'history', label: '역사',     code: 'HIS',  arch: 'his', icon: '🏛️' };
    if (st === 'quote')   return { key: 'quote',   label: '명언',     code: 'QUO',  arch: 'quo', icon: '💡' };
    if (st === 'idiom')   return { key: 'idiom',   label: '고사성어', code: 'IDM',  arch: 'idm', icon: '📜' };
    if (st === 'liber')   return { key: 'quote',   label: '고전',     code: 'LIB',  arch: 'quo', icon: '📖' };
    if (st === 'insight') return { key: 'other',   label: '인사이트', code: 'INS',  arch: 'other', icon: '💡' };
    if (st === 'market' || item.category === 'economy' || getItemDomain(item) === 'business' && (item.type||'').includes('market'))
      return { key: 'market', label: '시황', code: 'MKT', arch: 'mkt', icon: '📈' };
    /* YouTube — 영상은 별도 카테고리 */
    if (item.type === 'youtube' || item.category === 'youtube')
      return { key: 'youtube', label: 'YouTube', code: 'FILM', arch: 'yt', icon: '▶' };
    const dom = getItemDomain(item);
    if (item.category === 'en' || dom === 'language')
      return { key: 'english', label: 'English', code: 'EN', arch: 'en', icon: '🌐' };
    if (dom === 'humanities')
      return { key: 'history', label: '역사', code: 'HIS', arch: 'his', icon: '🏛️' };
    /* 그 외 도메인은 'all'에만 노출 — 뱃지는 도메인 라벨 사용 */
    return { key: 'other', label: (DOMAINS[dom] && DOMAINS[dom].label) || '지식',
             code: 'ARC', arch: 'other', icon: (DOMAINS[dom] && DOMAINS[dom].icon) || '💡' };
  },

  /* ── 갈래 칸(12-02) — 담은 항목의 갈래 이름별 개수. 갈래가 둘 이상일 때만 보인다 ── */
  _libKindOf(item) {
    const label = this._libCardCat(item).label;
    return label === 'English' ? '영어' : label === 'YouTube' ? '영상' : label;
  },
  _renderLibKinds() {
    const box = el('libKinds'); if (!box) return;
    const cnt = {};
    (state.libraryItems || []).filter(i => i.type !== 'life' && i.category !== 'life')
      .forEach(i => { const k = this._libKindOf(i); cnt[k] = (cnt[k] || 0) + 1; });
    const kinds = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
    if (kinds.length < 2) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    const total = kinds.reduce((n, [, c]) => n + c, 0);
    const cur = state.libraryFilter || 'all';
    const btn = (key, label, n) => `<button type="button" role="tab" aria-selected="${cur === key}"
        data-kind="${this._hmEsc(key)}" onclick="Mob.setLibraryFilter(this.dataset.kind)">${this._hmEsc(label)}<span>${n}</span></button>`;
    box.innerHTML = btn('all', '전체', total) + kinds.map(([k, c]) => btn(k, k, c)).join('');
  },
  setLibraryFilter(kind) {
    state.libraryFilter = kind || 'all';
    this._renderLibKinds();
    this._applyLibraryFilters(this._currentLibSearch());
  },

  /* 갈래 칸 + 검색어 동시 적용 → 줄 목록으로 렌더 */
  _applyLibraryFilters(searchQ) {
    let items = state.libraryItems || [];
    const f   = state.libraryFilter;

    if (f && f !== 'all') {
      items = items.filter(item => this._libKindOf(item) === f);
    }
    if (searchQ) {
      const qLow = searchQ.toLowerCase();
      items = items.filter(item => {
        const m = item.analysis || {};
        return [
          m.title || item.title || '',
          m.summary || item.summary || '',
          item.text || '',
          (m.keywords || item.keywords || []).join(' '),
        ].some(field => field.toLowerCase().includes(qLow));
      });
    }
    this._renderLibraryView(items, searchQ);
  },

  /* ── 서재 인라인 실시간 검색 ── */
  onLibrarySearch(val) {
    const sc = el('libSearchClear');
    if (sc) sc.hidden = !val;
    clearTimeout(state.searchDebounce);
    if (!val.trim()) { this._applyLibraryFilters(); return; }
    state.searchDebounce = setTimeout(() => this._applyLibraryFilters(val.trim()), 150);
  },

  clearLibrarySearch() {
    const si = el('libSearchInput');
    if (si) si.value = '';
    const sc = el('libSearchClear');
    if (sc) sc.hidden = true;
    this._applyLibraryFilters();
  },

  /** 현재 검색창 값 (필터 재적용 시 검색어 유지용) */
  _currentLibSearch() {
    const si = el('libSearchInput');
    const v  = si && si.value.trim();
    return v || undefined;
  },

  /** 12-02: 보기 방식은 달별 줄 목록 하나 */
  _renderLibraryView(items, searchQ) {
    return this._renderLibraryList(items, searchQ);
  },

  /* 담은 날 키(YYYY-MM-DD) — createdAt(타임스탬프)은 한국 날짜로, date('YYYY-MM-DD')는 그대로. 없으면 '' */
  _libDateKey(item) {
    const raw = item.createdAt || item.savedAt || item.date || '';
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const d = new Date(raw);
    return isNaN(d) ? '' : toLocalDateStr(d);
  },

  /* 줄 하나 — 날짜 · 제목 · 갈래 이름 */
  _libListRow(item) {
    const e = s => this._hmEsc(s);
    const m = item.analysis || {};
    const title = m.title || item.title || item.feedData?.title ||   /* 담은 배달 글은 제목이 feedData에 있다 */
      (item.text || item.summary || '').split('\n').map(l => l.trim()).filter(Boolean)[0]?.slice(0, 60) || '제목 없음';
    const key = this._libDateKey(item);
    const shown = String(title).replace(/^\[[^\]]*\]\s*/, '');   /* 담을 때 붙는 '[인문학 배달 날짜]' 머리표는 줄에서 뺀다 */
    return `<button type="button" class="ml-row" onclick="Mob.openDetailModal('${e(item._id || item.id)}')">
      <span class="ml-d">${key ? `${+key.slice(5, 7)}.${key.slice(8, 10)}` : ''}</span>
      <span class="ml-t">${e(shown)}</span>
      <span class="ml-k">${e(this._libKindOf(item))}</span>
    </button>`;
  },

  /* 달별 줄 목록 — 달 머리 "2026년 12월 n개", 날짜 없는 항목은 맨 끝 */
  _renderLibraryList(items, searchQ) {
    const timelineEl = el('libTimeline');
    if (!timelineEl) return;
    const e = s => this._hmEsc(s);
    const rows = (items || []).filter(i => i.type !== 'life' && i.category !== 'life');
    if (!rows.length) {
      timelineEl.innerHTML = `<p class="ml-empty">${searchQ
        ? `'${e(searchQ)}' 찾는 글이 없어요`
        : '아직 담은 지식이 없어요. 읽기 화면에서 \'담기\'를 누르면 여기 쌓여요.'}</p>`;
      return;
    }
    const groups = new Map();
    [...rows].map(i => ({ i, k: this._libDateKey(i) }))
      .sort((a, b) => (b.k || '').localeCompare(a.k || ''))
      .forEach(({ i, k }) => {
        const g = k ? k.slice(0, 7) : '';
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(i);
      });
    const keys = [...groups.keys()].sort((a, b) => (a === '' ? 1 : b === '' ? -1 : b.localeCompare(a)));
    timelineEl.innerHTML = keys.map(g => {
      const list = groups.get(g);
      const head = g ? `${g.slice(0, 4)}년 ${+g.slice(5, 7)}월` : '날짜 없음';
      return `<section class="ml-month"><h3>${head}<span>${list.length}개</span></h3>${list.map(i => this._libListRow(i)).join('')}</section>`;
    }).join('');
  },

  /* ══════════════════════════════════════════
     지식 / 라이프 서재 타입 탭 전환
  ══════════════════════════════════════════ */
  setLibType(type, btn) {
    document.querySelectorAll('.mvw-lib-main-type-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const lifePanel      = el('lifeLibrary');
    const knowledgePanel = el('knowledgeLibraryPanel');
    if (lifePanel)      lifePanel.hidden      = (type !== 'life');
    if (knowledgePanel) knowledgePanel.hidden = (type === 'life');
    if (type === 'life') this._loadLifeLibrary();
  },

  /* ── 라이프 서재 로드 (연도 필터 반영을 위해 항상 state.lifeFilter/lifeYear 기준) ── */
  async _loadLifeLibrary() {
    const tl = el('lifeTimeline');
    if (!tl) return;
    tl.innerHTML = '<div class="mob-loading"><span class="mob-spin"></span></div>';
    try {
      const params = new URLSearchParams();   /* 12-02: 이모지 기분 칸을 걷어 연도만 거른다 */
      if (state.lifeYear && state.lifeYear !== 'all') params.set('year', state.lifeYear);
      const qs   = params.toString();
      const data = await fetchJSON(`/api/items/life${qs ? '?' + qs : ''}`, {}, 20000);
      state.lifeItems = data.items || [];
      this._renderLifeYearBar(state.lifeItems);
      this._renderLifeTimeline(state.lifeItems);
    } catch {
      tl.innerHTML = '<div style="padding:16px;color:var(--text-2);font-size:13px">불러오기 실패</div>';
    }
  },

  /* 연도 필터 바 — 현재 로드된 아이템에서 존재하는 연도만 추출해 칩으로 렌더 */
  _renderLifeYearBar(items) {
    const bar = el('lifeYearBar');
    if (!bar) return;
    if (!state.lifeYear) state.lifeYear = 'all';

    const years = [...new Set((items || []).map(i => {
      const d = new Date(i.life?.date || i.createdAt);
      return d.getFullYear();
    }).filter(y => !isNaN(y)))].sort((a, b) => b - a);

    /* 연도가 1개 이하면 필터 무의미 — 바 자체를 숨김 */
    if (years.length <= 1 && state.lifeYear === 'all') {
      bar.innerHTML = '';
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    bar.innerHTML = ['all', ...years].map(y => `
      <button class="mvw-life-year-chip${String(state.lifeYear) === String(y) ? ' active' : ''}"
              onclick="Mob._filterLifeYear('${y}',this)">
        ${y === 'all' ? '전체' : y + '년'}
      </button>`).join('');
  },

  _filterLifeYear(year, btn) {
    state.lifeYear = String(year);
    document.querySelectorAll('.mvw-life-year-chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this._loadLifeLibrary();
  },

  _renderLifeTimeline(items) {
    const tl = el('lifeTimeline');
    if (!tl) return;
    const e = s => this._hmEsc(s);
    if (!items.length) {
      tl.innerHTML = `
        <div class="ml-empty-life">
          <p class="ml-empty">아직 남긴 일상 기록이 없어요. 사진이나 한 줄 메모를 남기면 날짜순으로 쌓여요.</p>
          <button type="button" class="ml-first" onclick="Mob.openAdd();Mob.setAddType('life',el('mobAddTabLife'))">첫 기록 남기기</button>
        </div>`;
      return;
    }

    /* 날짜별 그룹핑 */
    const groups = {};
    items.forEach(item => {
      const d   = new Date(item.life?.date || item.createdAt);
      const key = toLocalDateStr(d);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    let html = '';
    Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .forEach(([dateKey, dayItems]) => {
        html += `<div class="mvw-life-date-header">${fmtFull(dateKey)}</div>`;
        dayItems.forEach(item => {
          const life      = item.life || {};
          const hasPhotos = life.photos?.length > 0;
          const cnt       = life.photos?.length || 0;

          html += `<div class="mvw-life-card${hasPhotos ? ' has-photo' : ''}"
                        data-id="${item.id}"
                        onclick="Mob.openLifeDetail('${item.id}')">`;

          if (hasPhotos) {
            const gridCnt = Math.min(cnt, 4);
            html += `<div class="mvw-life-photo-grid count-${gridCnt}">`;
            life.photos.slice(0, 4).forEach((url, i) => {
              const isMain = (i === 0 && cnt >= 3);
              html += `<div class="mvw-life-photo-cell${isMain ? ' main' : ''}">
                <img src="${url}" alt="" loading="lazy"/>
                ${i === 3 && cnt > 4 ? `<div class="mvw-life-photo-more">+${cnt - 4}</div>` : ''}
              </div>`;
            });
            html += `</div>`;
          }

          /* 12-02: 기분 이모지·아이콘을 걷고 장소는 글자로 */
          const place = [life.location, life.place?.city, life.place?.country].filter(Boolean)[0] || '';
          html += `<div class="mvw-life-card-body">
            ${item.text ? `<p class="mvw-life-text">${e(item.text)}</p>` : ''}
            ${place ? `<p class="mvw-life-meta">${e(place)}</p>` : ''}
          </div></div>`;
        });
      });

    tl.innerHTML = html;
  },

  /* 라이프 상세 팝업 — 기존 libDetailModal(지식 상세와 공유) 재활용 */
  openLifeDetail(id) {
    const item = state.lifeItems.find(i => i.id === id);
    if (!item) return;
    const life = item.life || {};

    const badge = el('libDetailBadge');
    if (badge) {
      badge.textContent = 'LIFE';
      badge.className   = 'mob-modal-badge arch-badge arch-life';
    }

    const body = el('libDetailBody');
    if (body) {
      body.innerHTML = this._buildLifeDetailBody(item, life);
      body.scrollTop = 0;
    }
    const modal = el('libDetailModal');
    if (modal) modal.hidden = false;

    if ((life.photos || []).length > 1) this._initLifeSliderSwipe();
  },

  _buildLifeDetailBody(item, life) {
    const photos    = life.photos || [];
    const hasPhotos = photos.length > 0;
    const dateStr   = fmtFull(life.date || item.createdAt);
    const privacyMap = { private: '나만 보기', friends: '친구 공개', group: '지식방 공개' };

    return `
      ${hasPhotos ? `
      <div class="mob-life-detail-photos">
        <div class="mob-life-photo-slider" id="lifePhotoSlider">
          ${photos.map((url, i) => `
            <div class="mob-life-slide${i === 0 ? ' active' : ''}">
              <img src="${url}" alt="" loading="lazy"/>
            </div>`).join('')}
        </div>
        ${photos.length > 1 ? `
        <div class="mob-life-photo-dots">
          ${photos.map((_, i) =>
            `<span class="mob-life-dot${i === 0 ? ' active' : ''}" onclick="Mob._goLifeSlide(${i})"></span>`
          ).join('')}
        </div>` : ''}
      </div>` : ''}

      <div class="mob-life-detail-meta">
        ${life.mood ? `<span class="mob-life-detail-mood">${life.mood}</span>` : ''}
        <div class="mob-life-detail-date"><i class="ti ti-calendar-event"></i> ${dateStr}</div>
        ${life.location ? `<div class="mob-life-detail-location"><i class="ti ti-map-pin"></i> ${life.location}</div>` : ''}
        ${life.weather ? `<div class="mob-life-detail-location">${life.weather}</div>` : ''}
      </div>

      ${item.text ? `<div class="mob-life-detail-text">${item.text}</div>` : ''}

      <div class="mob-life-detail-privacy">
        <i class="ti ti-lock"></i> ${privacyMap[life.privacy || 'private']}
      </div>

      <div class="mob-life-detail-actions">
        <button class="mob-life-action-btn delete" onclick="Mob._deleteLifeItem('${item.id}')">
          <i class="ti ti-trash"></i> 삭제
        </button>
      </div>`;
  },

  _goLifeSlide(idx) {
    document.querySelectorAll('#lifePhotoSlider .mob-life-slide').forEach((s, i) => s.classList.toggle('active', i === idx));
    document.querySelectorAll('.mob-life-photo-dots .mob-life-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
    this._lifeCurrentSlide = idx;
  },

  _initLifeSliderSwipe() {
    const slider = el('lifePhotoSlider');
    if (!slider) return;
    const total = slider.querySelectorAll('.mob-life-slide').length;
    let startX = 0;
    this._lifeCurrentSlide = 0;

    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) < 50) return;
      let cur = this._lifeCurrentSlide || 0;
      if (diff > 0 && cur < total - 1) cur++;
      if (diff < 0 && cur > 0) cur--;
      this._goLifeSlide(cur);
    }, { passive: true });
  },

  /* 라이프 기록 삭제 — 범용 DELETE /api/items/:id 재사용(전용 API 불필요) */
  async _deleteLifeItem(id) {
    if (!confirm('이 기록을 삭제할까요?')) return;
    try {
      await fetchJSON(`/api/items/${id}`, { method: 'DELETE' });
      this.closeDetailModal();
      state.lifeItems = state.lifeItems.filter(i => i.id !== id);
      this._renderLifeTimeline(state.lifeItems);
      toast('삭제됐어요', 'ok');
    } catch { toast('삭제 실패', 'err'); }
  },

});
