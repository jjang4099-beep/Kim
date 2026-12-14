/**
 * manage.js — 학습 관리 (통계 대시보드 · 복습 큐 · AI 퀴즈)
 * ────────────────────────────────────────────
 * 담당: 관리뷰 로드, 통계(총계·스트릭·히트맵·주간·카테고리·최근), 복습 큐, AI 퀴즈 플로우
 * 의존: core.js(Mob·state·el·toast·fetchJSON·fmt·dayLabel)
 *       배달설정 렌더(_renderDeliverySettings)는 feed.js, 상세 토글(_toggleDetail)·_catLabel은
 *       app_mobile.js/feed.js에 정의됨 — 같은 Mob 객체라 호출 가능
 */

'use strict';

Object.assign(Mob, {

  /* ══════════════════════════════════════════
     관리 뷰 로드 (배달설정 + 통계 병렬)
  ══════════════════════════════════════════ */
  async _loadManageView() {
    this._renderAccountInfo();
    this.renderDaysManage?.().catch?.(() => {});
    try {
      const settingsResp = await fetchJSON('/api/user/settings', {}, 10000);
      this._renderDeliverySettings(settingsResp);
      this._renderHomePrefs(settingsResp);
    } catch {
      toast('설정을 불러오지 못했어요', 'err');
    }
  },

  /* ══════════════════════════════════════════
     통합 최대 5슬롯 지식·영어 편성 & 홈 [오늘] 순서 설정(12-13)
  ══════════════════════════════════════════ */
  _HP_FIELDS: [
    { id: 'english',    label: '영어',             sub: '짧은 영어 읽기와 표현 (선택 · 최대 1편)', max: 1, group: '언어' },
    { id: 'history',    label: '역사',             sub: '한국사 · 세계사와 지정학 · 생활의 역사',   max: 2, group: '인문' },
    { id: 'leadership', label: '인문 · 리더십',    sub: '리더십과 결단 · 사고 모델 · 전략 워룸',    max: 2, group: '인문' },
    { id: 'wisdom',     label: '지혜 · 고전',      sub: '동서양 고전 · 옛이야기 고사성어 · 인사이트', max: 2, group: '인문' },
    { id: 'art',        label: '미술 · 디자인',    sub: '동서양 미술사 · 명화 코드 · 공간 디자인',  max: 2, group: '인문' },
    { id: 'economy',    label: '경제',             sub: '거시경제 · 금융의 역사 · 행동경제학',       max: 2, group: '사회' },
    { id: 'science',    label: '기초과학',         sub: '물리 · 화학 · 생명과 지구 · 날씨',          max: 2, group: '과학·공학' },
    { id: 'mech',       label: '기계 · 건축공학',  sub: '자동차 · 기계 원리 · 건축과 모빌리티',     max: 2, group: '과학·공학' },
    { id: 'elec',       label: '전기 · 디지털공학', sub: '전기 · 반도체 · 배터리 · AI 시스템',       max: 2, group: '과학·공학' },
  ],
  _HP_SCI_IDS: ['science', 'mech', 'elec'],
  _HP_BLOCKS: {
    english:   { label: '오늘의 영어',     sub: '짧은 영어 읽기 한 편' },
    knowledge: { label: '오늘의 지식',     sub: '편성한 지식 · 지혜 슬롯 순서대로' },
    diary:     { label: '오늘의 한 페이지', sub: '사진 한 장과 하루 기록' },
  },

  _hpFieldLabel(fid) {
    return this._HP_FIELDS.find(x => x.id === fid)?.label || fid;
  },

  _renderHomePrefs(resp) {
    const box = el('homePrefsBody'); if (!box) return;
    const u = resp?.user || {};
    const rawSlots = Array.isArray(u.delivery_slots) && u.delivery_slots.length
      ? u.delivery_slots
      : (Array.isArray(u.knowledge_prefs?.slots) && u.knowledge_prefs.slots.length
        ? u.knowledge_prefs.slots
        : [{ field: 'english', courseId: '' }, { field: 'history', courseId: '' }, { field: 'wisdom', courseId: 'w:mixed' }]);
    const slots = rawSlots.map(s => ({ field: s.field, courseId: s.courseId || '', ...(s.reread ? { reread: { ...s.reread } } : {}) }));
    const rawOrder = Array.isArray(u.home_order) ? u.home_order : this._hmHomeOrder();
    const order = [...new Set(rawOrder.filter(k => ['english', 'knowledge', 'diary'].includes(k)))];
    ['english', 'knowledge', 'diary'].forEach(k => { if (!order.includes(k)) order.push(k); });

    state.homePrefs = {
      slots,
      order,
      sciOpen: slots.some(s => this._HP_SCI_IDS.includes(s.field)),
    };
    this._drawHomePrefs();
  },

  _drawHomePrefs() {
    const box = el('homePrefsBody');
    const hp = state.homePrefs;
    if (!box || !hp) return;
    const e = s => this._hmEsc ? this._hmEsc(s) : String(s || '');

    const total = hp.slots.length;
    const countOf = fid => hp.slots.filter(s => s.field === fid).length;
    const hasEn = countOf('english') > 0;
    const kSlots = hp.slots.filter(s => s.field !== 'english');

    const renderStepperRow = (f, isSub = false) => {
      const cnt = countOf(f.id);
      const canDec = cnt > 0 && total > 1;
      const canInc = cnt < f.max && total < 5;
      return `<div class="hp-slot-row${cnt > 0 ? ' is-on' : ''}${isSub ? ' is-sub' : ''}">
        <div class="hp-slot-info">
          <b>${e(f.label)}</b>
          <small>${e(f.sub)}</small>
        </div>
        <div class="hp-stepper" role="group" aria-label="${e(f.label)} 편수">
          <button type="button" class="hp-st-btn" ${canDec ? '' : 'disabled'} aria-label="${e(f.label)} 줄이기" onclick="Mob._hpStepField('${f.id}',-1)">−</button>
          <span class="hp-st-val${cnt > 0 ? ' is-on' : ''}">${cnt === 0 ? (f.id === 'english' ? '안 받음' : '0편') : `${cnt}편`}</span>
          <button type="button" class="hp-st-btn" ${canInc ? '' : 'disabled'} aria-label="${e(f.label)} 늘리기" onclick="Mob._hpStepField('${f.id}',1)">+</button>
        </div>
      </div>`;
    };

    const topIds = ['english', 'history', 'leadership', 'wisdom', 'art', 'economy'];
    const topRows = topIds.map(id => renderStepperRow(this._HP_FIELDS.find(x => x.id === id))).join('');

    const sciCount = this._HP_SCI_IDS.reduce((n, id) => n + countOf(id), 0);
    const sciOpen = !!(hp.sciOpen || sciCount > 0);
    const sciParent = `<button type="button" class="hp-sci-toggle${sciCount > 0 ? ' is-on' : ''}${sciOpen ? ' is-open' : ''}" aria-expanded="${sciOpen}" onclick="Mob._hpToggleSciGroup()">
      <div class="hp-slot-info">
        <b>과학 · 공학</b>
        <small>기초과학 · 기계·건축공학 · 전기·디지털공학 세부 선택</small>
      </div>
      <span class="hp-sci-badge">${sciCount > 0 ? `${sciCount}편 선택` : '펼치기'} <i>${sciOpen ? '▴' : '▾'}</i></span>
    </button>`;
    const sciDrawer = sciOpen
      ? `<div class="hp-sci-drawer">${this._HP_SCI_IDS.map(id => renderStepperRow(this._HP_FIELDS.find(x => x.id === id), true)).join('')}</div>`
      : '';

    // 동일 분야가 2개일 때 ①/② 표기
    const kFieldTotal = {};
    kSlots.forEach(s => { kFieldTotal[s.field] = (kFieldTotal[s.field] || 0) + 1; });
    const kFieldSeen = {};
    const pickedLine = kSlots.length
      ? `<div class="hp-picked">
          <span class="hp-picked-lbl">지식 · 지혜 배달 순서 (${kSlots.length}편)</span>
          <div class="hp-picked-list">${kSlots.map((s, i) => {
            kFieldSeen[s.field] = (kFieldSeen[s.field] || 0) + 1;
            const suffix = kFieldTotal[s.field] > 1 ? ` ${kFieldSeen[s.field] === 1 ? '①' : '②'}` : '';
            const lbl = `${this._hpFieldLabel(s.field)}${suffix}`;
            return `<span class="hp-picked-pill">
              <b>${i + 1}. ${e(lbl)}</b>
              ${i > 0 ? `<button type="button" class="hp-mv" aria-label="${e(lbl)} 앞으로" onclick="Mob._hpMoveKSlot(${i},-1)">‹</button>` : ''}
              ${i < kSlots.length - 1 ? `<button type="button" class="hp-mv" aria-label="${e(lbl)} 뒤로" onclick="Mob._hpMoveKSlot(${i},1)">›</button>` : ''}
            </span>`;
          }).join('')}</div>
        </div>`
      : '';

    const visibleOrder = hp.order.filter(k => (k !== 'english' || hasEn) && (k !== 'knowledge' || kSlots.length > 0));
    const orderRows = visibleOrder.map((k, i) => {
      const m = this._HP_BLOCKS[k] || { label: k, sub: '' };
      const sub = k === 'knowledge'
        ? `${kSlots.map(s => this._hpFieldLabel(s.field)).join(' · ')} (${kSlots.length}편)`
        : m.sub;
      return `<li class="hp-order-row">
        <span class="hp-order-num">${i + 1}</span>
        <div class="hp-order-txt"><b>${e(m.label)}</b><small>${e(sub)}</small></div>
        <div class="hp-order-acts">
          <button type="button" class="hp-step-btn" ${i === 0 ? 'disabled' : ''} aria-label="${e(m.label)} 위로" onclick="Mob._hpMoveBlock('${k}',-1)">↑</button>
          <button type="button" class="hp-step-btn" ${i === visibleOrder.length - 1 ? 'disabled' : ''} aria-label="${e(m.label)} 아래로" onclick="Mob._hpMoveBlock('${k}',1)">↓</button>
        </div>
      </li>`;
    }).join('');

    box.innerHTML = `
      <div class="hp-group">
        <div class="hp-head-bar">
          <p class="hp-sub-lbl">분야별 하루 받을 편수 (최대 5편 · 분야당 최대 2편)</p>
          <span class="hp-total-pill${total >= 5 ? ' is-full' : ''}"><b>${total}</b> / 5편</span>
        </div>
        <div class="hp-slot-list">
          ${topRows}
          ${sciParent}
          ${sciDrawer}
        </div>
        ${pickedLine}
      </div>
      <div class="hp-group">
        <p class="hp-sub-lbl">홈 [오늘] 화면 순서</p>
        <ol class="hp-order-list">${orderRows}</ol>
      </div>
      <button type="button" class="hp-save-btn" id="hpSaveBtn" onclick="Mob._hpSave(this)">저장하고 오늘 화면에 바로 반영</button>
    `;
  },

  _hpToggleSciGroup() {
    if (!state.homePrefs) return;
    const hp = state.homePrefs;
    const anyOn = hp.slots.some(s => this._HP_SCI_IDS.includes(s.field));
    if (anyOn) {
      toast('선택된 과학·공학 분야를 0편으로 줄이면 접을 수 있어요');
      hp.sciOpen = true;
    } else {
      hp.sciOpen = !hp.sciOpen;
    }
    this._drawHomePrefs();
  },

  _hpStepField(fid, delta) {
    const hp = state.homePrefs;
    if (!hp) return;
    const meta = this._HP_FIELDS.find(x => x.id === fid);
    if (!meta) return;
    const cur = hp.slots.filter(s => s.field === fid).length;

    if (delta > 0) {
      if (hp.slots.length >= 5) { toast('하루 최대 5편까지 편성할 수 있어요'); return; }
      if (cur >= meta.max) { toast(`${meta.label} 분야는 최대 ${meta.max}편까지 받을 수 있어요`); return; }
      if (fid === 'english') {
        hp.slots.unshift({ field: 'english', courseId: '' });
      } else {
        const newSlot = { field: fid, courseId: fid === 'wisdom' ? 'w:mixed' : '' };
        let lastSame = -1;
        hp.slots.forEach((s, idx) => { if (s.field === fid) lastSame = idx; });
        if (lastSame >= 0) hp.slots.splice(lastSame + 1, 0, newSlot);
        else hp.slots.push(newSlot);
      }
    } else if (delta < 0) {
      if (cur <= 0) return;
      if (hp.slots.length <= 1) { toast('최소 1편은 남겨 두어야 해요'); return; }
      for (let i = hp.slots.length - 1; i >= 0; i--) {
        if (hp.slots[i].field === fid) {
          hp.slots.splice(i, 1);
          break;
        }
      }
    }
    this._drawHomePrefs();
  },

  _hpMoveKSlot(kIdx, dir) {
    const hp = state.homePrefs;
    if (!hp) return;
    const enSlots = hp.slots.filter(s => s.field === 'english');
    const kSlots = hp.slots.filter(s => s.field !== 'english');
    const j = kIdx + dir;
    if (kIdx < 0 || j < 0 || kIdx >= kSlots.length || j >= kSlots.length) return;
    [kSlots[kIdx], kSlots[j]] = [kSlots[j], kSlots[kIdx]];
    hp.slots = [...enSlots, ...kSlots];
    this._drawHomePrefs();
  },

  _hpMoveBlock(key, dir) {
    const hp = state.homePrefs;
    if (!hp) return;
    const hasEn = hp.slots.some(s => s.field === 'english');
    const hasKnow = hp.slots.some(s => s.field !== 'english');
    const vis = hp.order.filter(k => (k !== 'english' || hasEn) && (k !== 'knowledge' || hasKnow));
    const vi = vis.indexOf(key), vj = vi + dir;
    if (vi < 0 || vj < 0 || vj >= vis.length) return;
    const otherKey = vis[vj];
    const i1 = hp.order.indexOf(key), i2 = hp.order.indexOf(otherKey);
    if (i1 >= 0 && i2 >= 0) {
      [hp.order[i1], hp.order[i2]] = [hp.order[i2], hp.order[i1]];
    }
    this._drawHomePrefs();
  },

  async _hpSave(btn) {
    const hp = state.homePrefs; if (!hp) return;
    if (btn) { btn.disabled = true; btn.textContent = '반영하는 중…'; }
    try {
      const r = await fetchJSON('/api/home-preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delivery_slots: hp.slots, home_order: hp.order }),
      }, 15000);
      if (!r?.success) throw new Error(r?.error || '저장 실패');
      if (Array.isArray(r.delivery_slots)) {
        hp.slots = r.delivery_slots.map(s => ({ ...s }));
      }
      state.homeOrder = r.home_order || hp.order;
      state.courses = null;
      try { localStorage.setItem('home-today-order', JSON.stringify(state.homeOrder)); } catch {}
      // 영어 상태와 오늘 피드 즉시 다시 불러오기
      await Promise.allSettled([
        this._enLoadToday?.(true),
        (async () => {
          const fd = await fetchJSON('/api/daily-feed', {}, 20000);
          if (fd?.success && fd.feeds) state.feedItems = Object.values(fd.feeds);
        })(),
      ]);
      this._drawHomePrefs();
      const box = el('hmToday');
      if (box) {
        box.innerHTML = this._hmTodayHTML(state.items || []);
        if (state.record) this._hmMarkToday(state.record);
      }
      toast('편성을 저장했어요! 홈 [오늘]과 [배우기]에 바로 반영됐어요.', 'ok');
    } catch (err) {
      toast('저장하지 못했어요: ' + (err.message || ''), 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '저장하고 오늘 화면에 바로 반영'; }
    }
  },

  _renderAccountInfo() {
    const box = el('manageAccountInfo'); if (!box) return;
    const u = state.currentUser;
    if (!u) { box.innerHTML = ''; return; }
    const e = s => this._hmEsc ? this._hmEsc(s) : String(s || '');
    box.innerHTML = `<p class="set-acct__name">${e(u.name || '사용자')}</p>
      ${u.email ? `<p class="set-acct__email">${e(u.email)}</p>` : ''}`;
  },

  /* 발자취 > [돌아보기] 통합 회고 로드 — 나의 성장 나침반 + 연말 특별호 + 분기 편지 + 올해를 돌아보며 */
  async _loadFootStats() {
    this._renderFootGrowthCompass();
    this._renderFootSpecialCard();
    this._renderLetterMonths();
  },

  _renderFootGrowthCompass() {
    const box = el('footReviewGrowth');
    if (!box || !this._growth) return;
    const e = s => this._hmEsc ? this._hmEsc(s) : String(s || '');
    const g = this._growth.computeGrowth({
      courses: state.courses,
      ency: state.ency,
      items: state.items,
      lifeItems: state.lifeItems,
      english: state.english,
      record: state.record,
      days: state.days,
      today: typeof toLocalDateStr === 'function' ? toLocalDateStr(new Date()) : undefined,
    });
    const hero = typeof this._studyHeroMeta === 'function' ? this._studyHeroMeta() : { id: 'sera', name: '세라' };
    const cg = this._growth.companionGrowth(g, hero);
    const nextStageLabel = g.stage.next
      ? (this._growth.STAGES.find(s => s.min === g.stage.next)?.label || '다음')
      : '';
    const stageFoot = g.stage.next
      ? `다음 ‘${nextStageLabel}’ 단계까지 ${g.stage.remain}점`
      : '석학의 서재 단계 도달';

    const facetCards = cg.facetNotes.map(f => {
      const trendCls = f.trend === 2 ? ' is-fast' : f.trend === 1 ? ' is-up' : '';
      return `<div class="gr-fcard${trendCls}">
        <div class="gr-fcard__top">
          <b>${e(f.label)}</b>
          <span class="gr-fcard__val">${f.score}${f.trendMark ? ` <i>${e(f.trendMark)}</i>` : ''}</span>
        </div>
        <div class="gr-fcard__bar" aria-hidden="true"><i style="width:${f.pct}%"></i></div>
        <small class="gr-fcard__sub">${e(f.detail)}</small>
      </div>`;
    }).join('');

    const doneMs = g.milestones.filter(m => m.done);
    const nextMs = g.milestones.find(m => !m.done) || null;
    const msShow = [...doneMs.slice(-4), ...(nextMs ? [nextMs] : [])];
    const msHtml = msShow.map(m => `<li class="gr-ms-chip${m.done ? ' is-done' : ''}">
      <span class="gr-ms-chip__mk" aria-hidden="true">${m.done ? '◆' : '◇'}</span>
      <span class="gr-ms-chip__lbl">${e(m.label)}</span>
      <small>${e(m.done ? '달성' : m.progressText)}</small>
    </li>`).join('');

    const unlocks = this._growth.evaluateUnlocks(g);
    const nextU = unlocks.nextReward;
    const unlockBoxHtml = `<div class="gr-unlock-strip">
      <div class="gr-unlock-strip__hd">
        <b>소양 성장 혜택</b>
        <span>정식 달성 ${unlocks.achievedCount} / ${unlocks.totalCount} · 베타 무료 체험 중</span>
      </div>
      <p class="gr-unlock-strip__next">${nextU
        ? `다음 정식 달성: <b>${e(nextU.facetLabel)} ${nextU.threshold}</b> → ${e(nextU.title)} (${nextU.currentScore}/${nextU.threshold})`
        : '모든 소양 성장 혜택을 정식 달성했어요!'}</p>
      <button type="button" class="gr-unlock-strip__btn" onclick="Mob.studyOpenGrowthSheet(false)">전체 해금 혜택 보기 ›</button>
    </div>`;

    box.innerHTML = `<div class="ft-rev-block gr-compass-card">
      <div class="gr-compass-hd">
        <div>
          <span class="rd-kicker">항해와 배움의 궤적</span>
          <h3 class="mvw-block-title">나의 성장 나침반</h3>
        </div>
        <span class="gr-stage-pill"><b>${e(g.stage.label)}</b> · 총 ${g.totalScore}</span>
      </div>
      <p class="gr-compass-lede">${e(g.summaryLine)}</p>

      <div class="gr-stage-strip">
        <div class="gr-stage-strip__bar" aria-hidden="true"><i style="width:${g.stage.progressPct}%"></i></div>
        <div class="gr-stage-strip__meta">
          <span>${e(g.stage.desc)}</span>
          <b>${e(stageFoot)}</b>
        </div>
      </div>

      <div class="gr-compass-wrap">
        ${this._growth.radarSVG(g)}
      </div>

      <div class="gr-facet-grid">
        ${facetCards}
      </div>

      <div class="gr-ms-box">
        <div class="gr-ms-box__hd">
          <b>성장 이정표</b>
          <span>${g.doneMilestones} / ${g.milestones.length} 달성</span>
        </div>
        <ul class="gr-ms-compact">${msHtml}</ul>
      </div>

      ${unlockBoxHtml}

      <button type="button" class="gr-partner-link" onclick="Mob.switchView('home', el('bnHome'));Mob.hmSwitch('record')">
        <div class="gr-partner-link__txt">
          <b>${e(cg.partnerTitle)}</b>
          <small>“${e(cg.quote)}”</small>
        </div>
        <span class="gr-partner-link__go">나의 기록 ›</span>
      </button>
    </div>`;
  },

  _renderFootSpecialCard() {
    const box = el('footReviewSpecial'); if (!box) return;
    const y = this._YI_YEAR || new Date().getFullYear();
    const arrived = this._yiArrived ? this._yiArrived() : false;
    box.innerHTML = `<div class="ft-yi-hero">
      <div class="ft-yi-txt">
        <span class="rd-kicker">연말 결산 특별호</span>
        <h3>나의 ${y} 특별호</h3>
        <p>${arrived ? '올해 쌓은 배움과 다녀온 곳, 내가 남긴 문장을 여섯 장의 책자로 엮었어요.' : '한 해 동안 쌓인 배움·여행·문장과 공유 카드를 미리 펼쳐 볼 수 있어요.'}</p>
      </div>
      <button type="button" class="rd-save ft-yi-btn" onclick="Mob.openYearIssue()">${arrived ? '나의 특별호 펼치기' : '특별호 미리 보기'}</button>
    </div>`;
  },

  async loadFootReview(year) {
    this._renderFootGrowthCompass();
    this._renderFootSpecialCard();
    this._renderLetterMonths();
    const annBox = el('footReviewAnnual');
    if (!annBox) return;
    const curYear = Number(year) || state.footRevYear || new Date().getFullYear();
    state.footRevYear = curYear;
    if (!state.footReviews) state.footReviews = {};

    if (!state.footReviews[curYear]) {
      annBox.innerHTML = `<div class="ft-rev-block"><div class="mob-loading" style="padding:18px 0"><span class="mob-spin"></span></div></div>`;
    }
    try {
      const [rev] = await Promise.all([
        state.footReviews[curYear]
          ? Promise.resolve(state.footReviews[curYear])
          : fetchJSON(`/api/chronicle/review/${curYear}?mode=ALL&stable=1`, {}, 45000).catch(() => null),
        (state.lifeItems && state.lifeItems.length)
          ? Promise.resolve()
          : fetchJSON('/api/items/life', {}, 15000).then(d => { state.lifeItems = d?.items || []; }).catch(() => {}),
        state.ency
          ? Promise.resolve()
          : fetchJSON(`/api/encyclopedia?year=all&mode=${this._modeEnum()}`, {}, 15000).then(d => { if (d?.success) state.ency = d; }).catch(() => {}),
        state.courses
          ? Promise.resolve()
          : fetchJSON('/api/courses', {}, 15000).then(d => { if (d?.fields) state.courses = d; }).catch(() => {}),
      ]);
      if (rev?.success) state.footReviews[curYear] = rev;
      this._renderFootGrowthCompass();
      this._renderFootAnnual(curYear, state.footReviews[curYear] || null);
    } catch {
      this._renderFootGrowthCompass();
      this._renderFootAnnual(curYear, null);
    }
  },

  _renderFootAnnual(year, rev) {
    const annBox = el('footReviewAnnual');
    if (!annBox) return;
    const e = s => this._hmEsc ? this._hmEsc(s) : String(s || '');
    const thisY = new Date().getFullYear();
    const allItems = [...(state.items || []), ...(state.lifeItems || [])];
    const yearsSet = new Set([thisY, year]);
    allItems.forEach(it => {
      const y = Number(String(it?.date || it?.createdAt || '').slice(0, 4));
      if (y >= 2020 && y <= 2100) yearsSet.add(y);
    });
    const years = [...yearsSet].sort((a, b) => b - a);
    const yearOpts = years.map(y => `<button type="button" class="ft-yr-chip${y === year ? ' is-on' : ''}" aria-pressed="${y === year}" onclick="Mob.loadFootReview(${y})">${y}년</button>`).join('');

    const lifeOfYear = (state.lifeItems || [])
      .filter(i => String(i?.date || i?.createdAt || '').startsWith(`${year}-`))
      .sort((a, b) => String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || '')));
    const photoScenes = [];
    for (const it of lifeOfYear) {
      const ph = it.life?.photos?.[0];
      if (ph && photoScenes.length < 6) {
        photoScenes.push({ id: it.id, photo: ph, date: String(it.date || it.createdAt || '').slice(0, 10), text: it.life?.place || it.title || it.text || '' });
      }
    }

    const days = rev?.days ?? 0;
    const photos = rev?.photos ?? photoScenes.length;
    const counts = rev?.counts && typeof rev.counts === 'object' ? Object.entries(rev.counts) : [];
    const totalLearned = counts.reduce((n, [, v]) => n + (Number(v) || 0), 0);
    const threads = Array.isArray(rev?.threads) ? rev.threads.slice(0, 10) : [];
    const prose = String(rev?.review || '').trim();

    const tallyRows = [
      ['기록을 남긴 날', `${days}일`],
      ['담아 둔 지식', `${totalLearned}편`],
      ['일상 · 여행 장면', `${lifeOfYear.length}개`],
      ['남긴 사진', `${photos}장`],
    ].map(([lbl, val]) => `<div class="ft-tally-cell"><span>${e(lbl)}</span><b>${e(val)}</b></div>`).join('');

    const proseHTML = prose
      ? `<div class="ft-prose">${prose.split(/\n{2,}/).map(p => `<p>${e(p.trim())}</p>`).join('')}</div>`
      : `<p class="hm-quiet" style="margin:10px 0 0">${year}년에 쌓인 지식과 하루의 기록이 모이면 이곳에 한 해의 회고가 적혀요.</p>`;

    const chipsHTML = threads.length
      ? `<div class="ft-threads">${threads.map(t => `<span class="ft-thread-chip">${e(t)}</span>`).join('')}</div>`
      : '';

    const photosHTML = photoScenes.length
      ? `<div class="ft-scenes-wrap">
          <p class="hp-sub-lbl" style="margin-top:16px">${year}년의 장면</p>
          <div class="ft-scenes-grid">${photoScenes.map(sc => `<button type="button" class="ft-scene-tile" onclick="Mob.encyOpenLife('${e(sc.id)}')">
            <img src="${e(sc.photo)}" alt="${e(sc.text)}" loading="lazy"/>
            <span>${Number(sc.date.slice(5, 7))}.${Number(sc.date.slice(8, 10))} ${e(sc.text.slice(0, 12))}</span>
          </button>`).join('')}</div>
        </div>`
      : '';

    annBox.innerHTML = `<div class="ft-rev-block">
      <div class="ft-ann-top">
        <div>
          <h3 class="mvw-block-title">한 해를 돌아보며</h3>
          <p class="mvw-letter-lede">기록한 날들과 배움의 흔적을 한눈에 모아 봐요.</p>
        </div>
        ${years.length > 1 ? `<div class="ft-yr-row" role="group" aria-label="연도 선택">${yearOpts}</div>` : ''}
      </div>
      <div class="ft-tally">${tallyRows}</div>
      ${chipsHTML}
      ${proseHTML}
      ${photosHTML}
    </div>`;
  },

  /* ══════════════════════════════════════════
     통계 대시보드 (레거시 DOM 보호)
  ══════════════════════════════════════════ */
  _renderManageView(items) {
    if (!el('statTotal')) return;
    const today = new Date(); today.setHours(0,0,0,0);

    el('statTotal').textContent = items.length;

    const todayCount = items.filter(i => {
      const d = new Date(i.createdAt); d.setHours(0,0,0,0);
      return d.getTime() === today.getTime();
    }).length;
    el('statTodayCount').textContent = todayCount;
    el('statStreak').textContent     = this._computeStreak(items);

    this._renderHeatmap(items);
    this._renderReviewQueue(items);
    this._renderWeeklyBars(items);
    this._renderCatBars(items);
    this._renderRecentItems(items);
  },

  /* ── Feature 6: 학습 히트맵 ── */
  _renderHeatmap(items) {
    const container = el('statHeatmap');
    if (!container) return;

    const WEEKS = 26;
    const today = new Date(); today.setHours(0,0,0,0);
    const dailyMap = {};
    items.forEach(i => {
      const d = new Date(i.createdAt); d.setHours(0,0,0,0);
      const key = d.toISOString().slice(0,10);
      dailyMap[key] = (dailyMap[key] || 0) + 1;
    });

    const COLORS = ['var(--border)', '#c6e48b', '#40c463', '#216e39'];
    const W = 14, GAP = 2, LABEL_H = 18;
    const totalW = WEEKS * (W + GAP);
    const totalH = 7 * (W + GAP) + LABEL_H;

    let svgCells = '';
    const monthLabels = {};
    for (let w = 0; w < WEEKS; w++) {
      for (let d = 6; d >= 0; d--) {
        const offset = (WEEKS - 1 - w) * 7 + d;
        const date   = new Date(today.getTime() - offset * 86400000);
        const key    = date.toISOString().slice(0,10);
        const cnt    = dailyMap[key] || 0;
        const color  = cnt === 0 ? COLORS[0] : cnt === 1 ? COLORS[1] : cnt <= 3 ? COLORS[2] : COLORS[3];
        const x      = w * (W + GAP);
        const y      = (6 - d) * (W + GAP) + LABEL_H;
        if (d === 0 && date.getDate() <= 7) {
          monthLabels[w] = date.toLocaleDateString('ko-KR', { month: 'short' });
        }
        svgCells += `<rect x="${x}" y="${y}" width="${W}" height="${W}" rx="2" fill="${color}"
          data-date="${key}" data-count="${cnt}" style="cursor:${cnt>0?'pointer':'default'}"
          onclick="${cnt>0?`Mob._heatmapClick('${key}','${cnt}')`:''}"
          title="${key}: ${cnt}개"/>`;
      }
    }
    let svgLabels = '';
    Object.entries(monthLabels).forEach(([w, label]) => {
      svgLabels += `<text x="${w * (W + GAP)}" y="${LABEL_H - 4}" font-size="9" fill="var(--text-3)">${label}</text>`;
    });

    container.innerHTML = `<svg viewBox="0 0 ${totalW} ${totalH}" xmlns="http://www.w3.org/2000/svg"
      style="width:100%;min-width:${Math.min(totalW,360)}px;display:block">
      ${svgLabels}${svgCells}
    </svg>`;
  },

  _heatmapClick(date, count) {
    toast(`${date}: ${count}개 저장`, 'ok');
  },

  /* ── Feature 3: 복습 큐 렌더링 ── */
  async _renderReviewQueue(items) {
    const block   = el('reviewQueueBlock');
    const listEl  = el('reviewQueueList');
    if (!block || !listEl) return;

    const today = new Date(); today.setHours(23,59,59,999);
    const due   = items.filter(i => i.reviewAt && new Date(i.reviewAt) <= today);

    if (!due.length) { block.hidden = true; return; }
    block.hidden = false;

    listEl.innerHTML = due.slice(0,10).map(item => {
      const m     = item.analysis || {};
      const title = m.title || item.title || (item.text || '').slice(0,40) || '제목 없음';
      const id    = item._id || item.id;
      return `<div class="mvw-review-item" data-id="${id}" onclick="Mob._toggleDetail(this,'${id}')">
        <div class="mvw-review-item-title">${title}</div>
        <span class="mvw-review-item-cat">${this._catLabel(item.category)}</span>
        <i class="ti ti-chevron-down mvw-review-item-chev"></i>
      </div>`;
    }).join('');
  },

  _computeStreak(items) {
    if (!items.length) return 0;
    const today = new Date(); today.setHours(0,0,0,0);
    const stamps = new Set(items.map(i => {
      const d = new Date(i.createdAt); d.setHours(0,0,0,0); return d.getTime();
    }));
    let streak = 0, cursor = today.getTime();
    while (stamps.has(cursor)) { streak++; cursor -= 86400000; }
    return streak;
  },

  _renderWeeklyBars(items) {
    const container = el('statWeekly');
    if (!container) return;
    const today = new Date(); today.setHours(0,0,0,0);
    const days  = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(today.getTime() - (6 - i) * 86400000), count: 0
    }));
    items.forEach(item => {
      const d = new Date(item.createdAt); d.setHours(0,0,0,0);
      const idx = days.findIndex(day => day.date.getTime() === d.getTime());
      if (idx !== -1) days[idx].count++;
    });
    const maxCount = Math.max(...days.map(d => d.count), 1);
    container.innerHTML = days.map((day, i) => {
      const isToday = i === 6;
      const barH    = Math.max(4, Math.round((day.count / maxCount) * 56));
      return `
      <div class="mvw-wk-col">
        <div class="mvw-wk-bar-wrap">
          <div class="mvw-wk-bar${isToday?' today':''}" style="height:${barH}px"></div>
        </div>
        <div class="mvw-wk-day${isToday?' today':''}">${dayLabel(day.date)}</div>
        <div class="mvw-wk-num">${day.count || ''}</div>
      </div>`;
    }).join('');
  },

  _renderCatBars(items) {
    const container = el('statCatBars');
    if (!container) return;
    const CAT_LABELS = { en:'English', history:'History', economy:'Economy', youtube:'YouTube', inbox:'서랍' };
    const counts = {};
    items.forEach(i => {
      const cat = i.category || i.shelf || '기타';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxVal = sorted[0]?.[1] || 1;
    if (!sorted.length) {
      container.innerHTML = `<div class="mob-loading" style="padding:12px 0;font-size:13px">데이터 없음</div>`;
      return;
    }
    container.innerHTML = sorted.map(([cat, cnt]) => `
      <div class="mvw-cat-row">
        <div class="mvw-cat-name">${CAT_LABELS[cat] || cat}</div>
        <div class="mvw-cat-bar-wrap">
          <div class="mvw-cat-bar-fill" style="width:${Math.round((cnt/maxVal)*100)}%"></div>
        </div>
        <div class="mvw-cat-count">${cnt}</div>
      </div>`).join('');
  },

  _renderRecentItems(items) {
    const container = el('statRecentList');
    if (!container) return;
    const TYPE_ICON = { youtube:'ti-brand-youtube', image_analysis:'ti-photo-ai', text:'ti-file-text' };
    const recent = [...items]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
    if (!recent.length) {
      container.innerHTML = `<div class="mob-loading" style="padding:12px 0;font-size:13px">최근 항목 없음</div>`;
      return;
    }
    container.innerHTML = recent.map(item => {
      const m     = item.analysis || {};
      const title = m.title || item.title
                 || (item.text || item.summary || '').split('\n').map(l => l.trim()).filter(Boolean)[0]?.slice(0, 40)
                 || '제목 없음';
      const icon  = TYPE_ICON[item.type || 'text'] || 'ti-file-text';
      const id    = item._id || item.id;
      return `
      <div class="mvw-recent-item" data-id="${id}" onclick="Mob._toggleDetail(this,'${id}')">
        <div class="mvw-recent-icon"><i class="ti ${icon}"></i></div>
        <div class="mvw-recent-body">
          <div class="mvw-recent-title">${title}</div>
          <div class="mvw-recent-sub">${fmt(item.createdAt)}</div>
        </div>
        <i class="ti ti-chevron-down mvw-recent-arrow"></i>
      </div>`;
    }).join('');
  },

  /* ═══════════════════════════════════════
     Feature 8: AI 퀴즈 모드
  ═══════════════════════════════════════ */
  _selectQuizCat(cat, btn) {
    state.quiz.cat = cat;
    document.querySelectorAll('.mvw-quiz-cat-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  },

  async _startQuiz() {
    const startBtn = document.querySelector('.mvw-quiz-start-btn');
    if (startBtn) { startBtn.disabled = true; startBtn.textContent = '생성 중…'; }
    try {
      const seen = JSON.parse(localStorage.getItem('quiz-seen') || '[]');
      const data = await fetchJSON('/api/quiz/generate', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ category: state.quiz.cat, count: 5, excludeIds: seen })
      }, 60000);
      if (!data.quiz?.length) throw new Error('퀴즈 없음');
      if (data.newRound) toast('🔄 모든 문제를 풀었어요! 처음부터 다시 시작합니다', '', 3000);
      state.quiz.items    = data.quiz;
      state.quiz.current  = 0;
      state.quiz.score    = 0;
      state.quiz.answered = [];
      el('quizStart').hidden  = true;
      el('quizResult').hidden = true;
      el('quizPlay').hidden   = false;
      this._renderQuizQuestion();
    } catch (e) {
      toast('퀴즈 생성 실패: ' + e.message, 'err');
    } finally {
      if (startBtn) { startBtn.disabled = false; startBtn.innerHTML = '<i class="ti ti-rocket"></i> 퀴즈 시작 (5문제)'; }
    }
  },

  _renderQuizQuestion() {
    const q   = state.quiz;
    const cur = q.items[q.current];
    if (!cur) return;
    const pct = Math.round((q.current / q.items.length) * 100);
    el('quizProgressBar').style.width = `${pct}%`;
    el('quizCount').textContent       = `${q.current + 1} / ${q.items.length}`;
    el('quizQuestion').textContent    = cur.question;
    el('quizNextBtn').hidden          = true;

    const labels = ['A', 'B', 'C', 'D'];
    el('quizOptions').innerHTML = cur.options.map((opt, i) =>
      `<button class="mvw-quiz-btn" data-idx="${i}" onclick="Mob._answerQuiz('${labels[i]}')">${opt}</button>`
    ).join('');
  },

  _answerQuiz(selected) {
    const q   = state.quiz;
    const cur = q.items[q.current];
    if (!cur) return;
    const correct = selected === cur.answer;
    if (correct) q.score++;
    q.answered.push({ question: cur.question, selected, correct, explanation: cur.explanation });

    const labels = ['A', 'B', 'C', 'D'];
    el('quizOptions').querySelectorAll('.mvw-quiz-btn').forEach((btn, i) => {
      btn.disabled = true;
      if (labels[i] === cur.answer) btn.classList.add('correct');
      else if (labels[i] === selected && !correct) btn.classList.add('wrong');
    });
    el('quizNextBtn').hidden = false;
    if (cur.explanation) {
      const exp = document.createElement('div');
      exp.className   = 'mvw-quiz-explanation';
      exp.textContent = '💡 ' + cur.explanation;
      el('quizOptions').after(exp);
    }
  },

  _quizNext() {
    const q = state.quiz;
    const expEl = el('quizOptions')?.nextElementSibling;
    if (expEl?.classList.contains('mvw-quiz-explanation')) expEl.remove();
    q.current++;
    if (q.current >= q.items.length) { this._showQuizResult(); return; }
    this._renderQuizQuestion();
  },

  _showQuizResult() {
    const q   = state.quiz;
    const pct = Math.round((q.score / q.items.length) * 100);

    // 완료한 문제 ID를 seen에 추가 (최대 500개 보관)
    const newIds = q.items.map(i => i.id).filter(Boolean);
    if (newIds.length) {
      const prev = JSON.parse(localStorage.getItem('quiz-seen') || '[]');
      const merged = [...new Set([...prev, ...newIds])];
      localStorage.setItem('quiz-seen', JSON.stringify(merged.slice(-500)));
    }
    el('quizPlay').hidden   = true;
    el('quizResult').hidden = false;
    el('quizProgressBar').style.width = '100%';
    el('quizScoreCircle').innerHTML = `
      <div class="mvw-quiz-score-num">${q.score}<span style="font-size:20px">/${q.items.length}</span></div>
      <div style="font-size:14px;color:var(--text-2);margin-top:4px">${pct}% 정답</div>`;
    const msgs = ['💪 다시 도전해보세요!', '🙂 조금 더 노력해봐요', '👍 꽤 잘했어요!', '🎉 훌륭합니다!', '🏆 완벽!'];
    el('quizResultMsg').textContent = msgs[Math.min(4, Math.floor(pct / 25))];
    const wrong = q.answered.filter(a => !a.correct);
    el('quizWrongList').innerHTML = wrong.length
      ? `<div style="font-size:13px;font-weight:700;color:var(--text-2);margin-bottom:8px">틀린 문제</div>` +
        wrong.map(a => `<div class="mvw-quiz-wrong-item">
          <div style="font-size:13px;color:var(--text-1);margin-bottom:3px">${a.question}</div>
          <div style="font-size:12px;color:var(--text-3)">정답: ${a.selected} → ${a.explanation || ''}</div>
        </div>`).join('')
      : '';
  },

  _resetQuiz() {
    el('quizStart').hidden  = false;
    el('quizPlay').hidden   = true;
    el('quizResult').hidden = true;
    el('quizProgressBar').style.width = '0%';
  },

  /* ══════════════════════════════════════════
     카테고리 관리
  ══════════════════════════════════════════ */
  async _renderCategoryChips() {
    const wrap = el('categoryChipList');
    if (!wrap) return;
    try {
      const cats = await fetchJSON('/api/categories', {}, 10000);
      state.userCategories = cats;
      const visible = cats.filter(c => !c.is_default || (c.modes !== 'exam' && c.modes !== 'work'));
      if (!visible.length) { wrap.innerHTML = '<div style="font-size:13px;color:var(--text-2)">아직 만든 카테고리가 없어요. 관리에서 추가해 보세요.</div>'; return; }
      wrap.innerHTML = visible.map(c =>
        `<span class="mvw-cat-chip-sm">${c.name}</span>`
      ).join('');
    } catch { wrap.innerHTML = '<div style="font-size:12px;color:var(--text-2)">불러오기 실패</div>'; }
  },

  async openCategoryManager() {
    el('categoryManagerModal').hidden = false;
    const body = el('categoryManagerBody');
    body.innerHTML = '<div class="mob-loading"><span class="mob-spin"></span></div>';
    try {
      const cats = await fetchJSON('/api/categories', {}, 10000);
      state.userCategories = cats;
      this._renderCategoryManager(cats);
    } catch { body.innerHTML = '<div style="padding:16px;color:var(--text-2)">불러오기 실패</div>'; }
  },

  _closeCategoryManager() {
    el('categoryManagerModal').hidden = true;
    this._renderCategoryChips();
  },

  _renderCategoryManager(cats) {
    const body = el('categoryManagerBody');
    /* 결정 3-A: 옛 수험생·직장인 분류는 화면에서만 숨기고 데이터·기능은 유지 */
    const defaultCats = cats.filter(c => c.is_default && c.modes !== 'exam' && c.modes !== 'work');
    const customCats  = cats.filter(c => !c.is_default);
    body.innerHTML = `
      ${defaultCats.length ? `<div class="mvw-catmgr-section-title">기본 카테고리</div>
      <div class="mvw-catmgr-list">
        ${defaultCats.map(c => `
          <div class="mvw-catmgr-item">
            <span class="mvw-catmgr-name">${c.name}</span>
            <span class="mvw-catmgr-modes"><span class="mvw-catmgr-badge both">기본</span></span>
          </div>`).join('')}
      </div>` : ''}

      <div class="mvw-catmgr-section-title" style="margin-top:${defaultCats.length ? 20 : 4}px">내 카테고리</div>
      <div class="mvw-catmgr-list" id="customCatList">
        ${customCats.length ? customCats.map(c => `
          <div class="mvw-catmgr-item">
            <span class="mvw-catmgr-name">${c.name}</span>
            <button type="button" class="mvw-catmgr-del-btn" aria-label="${c.name} 삭제" onclick="Mob._deleteCategory(${c.id},'${c.name}')">
              <i class="ti ti-trash"></i>
            </button>
          </div>`).join('')
        : '<div style="font-size:13px;color:var(--text-2);padding:8px 0">아직 만든 카테고리가 없어요. 아래에서 추가해 보세요.</div>'}
      </div>

      <div class="mvw-catmgr-add-row">
        <input type="text" id="newCatName"    class="mvw-catmgr-input" placeholder="카테고리 이름"/>
        <button type="button" class="mvw-catmgr-add-btn" onclick="Mob._saveNewCategory()">
          <i class="ti ti-plus"></i> 추가
        </button>
      </div>`;
  },

  async _saveNewCategory() {
    const name  = el('newCatName')?.value.trim();
    const emoji = el('newCatEmoji')?.value.trim() || '📁';
    if (!name) { toast('이름을 입력해주세요', 'err'); return; }
    try {
      await fetchJSON('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, emoji })
      });
      toast(`'${name}' 카테고리 추가됐어요`, 'ok');
      this.openCategoryManager();
    } catch { toast('추가 실패', 'err'); }
  },

  async _deleteCategory(id, name) {
    if (!confirm(`'${name}' 카테고리를 삭제할까요?\n포함 아이템은 '기타'로 이동합니다.`)) return;
    try {
      await fetchJSON(`/api/categories/${id}`, { method: 'DELETE' });
      toast(`'${name}' 삭제됐어요`, 'ok');
      this.openCategoryManager();
    } catch { toast('삭제 실패', 'err'); }
  },

  /* ══════════════════════════════════════════
     결산
  ══════════════════════════════════════════ */
  /* ── 나의 역사 · 월간 편지(11-28) ── 이번 달과 지난 5달. 누르면 "이번 달의 당신" 잡지 한 편이 화면 가득.
     편지는 서버(GET /api/letter/monthly/:ym)가 내 기록으로만 쓴다. 설계: docs/superpowers/specs/2026-11-28-monthly-letter-design.md */
  _renderLetterMonths() {
    /* 분기 편지(11-28 사용자: 매달보다 분기로) — 이번 분기와 지난 3분기 */
    const box = el('letterMonths'); if (!box) return;
    const now = new Date(); let y = now.getFullYear(), q = Math.floor(now.getMonth() / 3) + 1;
    const list = [];
    for (let k = 0; k < 4; k++) { list.push([y, q]); if (--q < 1) { q = 4; y--; } }
    /* 12-02 → 12-06 모아 보기 정리(결정 2-A): 기록이 없는 지난 분기 편지 버튼은 숨김 */
    const [[y0, q0], ...past] = list;
    const allItems = [...(state.items || []), ...(state.libraryItems || []), ...(state.lifeItems || [])];
    const hasQ = new Set();
    for (const it of allItems) {
      const m = String(it.date || it.createdAt || '').match(/^(\d{4})-(\d{2})/);
      if (m) hasQ.add(`${m[1]}-Q${Math.floor((Number(m[2]) - 1) / 3) + 1}`);
    }
    const pastOpen = past.filter(([yy, qq]) => hasQ.has(`${yy}-Q${qq}`));
    box.innerHTML = `<button type="button" class="ml-now" onclick="Mob.openLetter('${y0}-Q${q0}')">
        <b>${y0}년 ${q0}분기 편지</b><small>이번 분기</small></button>
      ${pastOpen.length ? `<div class="ml-past"><span>지난 편지</span>${pastOpen.map(([yy, qq]) =>
        `<button type="button" onclick="Mob.openLetter('${yy}-Q${qq}')">${yy !== y0 ? `${yy}년 ` : ''}${qq}분기</button>`).join('')}</div>` : ''}`;
  },
  async openLetter(ym) {
    const view = el('letterView'), body = el('letterBody'); if (!view || !body) return;
    const close = `<div class="mob-letter__bar"><button type="button" class="mob-letter__close" onclick="Mob.closeLetter()" aria-label="편지 닫기"><i class="ti ti-x"></i></button></div>`;
    view.hidden = false; view.scrollTop = 0; document.body.style.overflow = 'hidden';
    body.innerHTML = `${close}<div class="mob-letter__wait"><span class="mob-spin"></span><p>편지를 쓰고 있어요</p></div>`;
    try {
      const d = await fetchJSON(`/api/letter/${ym}?mode=${this._modeEnum()}`, {}, 90000);
      if (!d?.success) throw new Error(d?.error || '');
      body.innerHTML = close + this._letterHTML(d);
    } catch (e) {
      body.innerHTML = `${close}<div class="mob-letter__wait"><p>편지를 열지 못했어요${e.message ? ` — ${e.message}` : ''}</p></div>`;
    }
  },
  closeLetter() {
    const view = el('letterView'); if (view) view.hidden = true;
    document.body.style.overflow = '';
  },
  _letterHTML(d) {
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const md = s => String(s || '').slice(5).replace('-', '.');
    const nums = [['기록한 날', `${d.days}`], ['받은 지식', `${d.received}`], ['담은 것', `${d.saved}`], ['남긴 생각', `${d.thoughts}`], ['영어 표현', `${d.english}`]];
    return `<article class="mob-letter__paper">
      <header class="mob-letter__cover">
        ${d.cover ? `<img class="mob-letter__photo" src="${esc(d.cover)}" alt="">` : ''}
        <p class="mob-letter__kicker">나의 역사 · ${String(d.period || '').includes('Q') ? '분기' : '월간'} 편지</p>
        <h2 class="mob-letter__month">${esc(d.label)}의 당신</h2>
        ${d.title && d.title.trim() !== `${d.label}의 당신` ? `<p class="mob-letter__title">${esc(d.title)}</p>` : ''}
      </header>
      ${d.quotes.length ? `<h3>내가 남긴 문장</h3>${d.quotes.map(q => `<blockquote class="mob-letter__quote"><p>${esc(q.text)}</p><cite>${md(q.date)}${q.title ? ` · ${esc(q.title)}` : ''}</cite></blockquote>`).join('')}` : ''}
      <section class="mob-letter__letter"><p>${esc(d.letter)}</p></section>
      ${d.thin ? '' : `<dl class="mob-letter__nums">${nums.map(([k, v]) => `<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>`}
      ${d.path.length ? `<h3>걸어온 길</h3><ol class="mob-letter__path">${d.path.map(p => `<li><b>${esc(p.stage)}</b><small>${esc(p.cat)} · ${esc(p.theme)}</small><span>${p.count}편</span></li>`).join('')}</ol>` : ''}
      ${d.scenes.length ? `<h3>장면</h3><div class="mob-letter__scenes">${d.scenes.map(s => `<figure>${s.photo ? `<img src="${esc(s.photo)}" alt="" loading="lazy">` : ''}
          <figcaption><time>${md(s.date)}</time>${s.location ? ` · ${esc(s.location)}` : ''}${s.text ? `<span>${esc(s.text)}</span>` : ''}</figcaption></figure>`).join('')}</div>` : ''}
      <p class="mob-letter__foot">이 시간도 당신의 역사로 쌓였어요.</p>
    </article>`;
  },

  async loadSummary(type, btn) {
    document.querySelectorAll('.mvw-summary-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    state.summaryType = type;

    const now   = new Date();
    const y     = now.getFullYear();
    const m     = String(now.getMonth() + 1).padStart(2, '0');
    const half  = now.getMonth() < 6 ? 'H1' : 'H2';
    const period = type === 'monthly'   ? `${y}-${m}`
                 : type === 'half-year' ? `${y}-${half}`
                 :                        `${y}`;

    const wrap = el('summaryContent');
    wrap.innerHTML = '<div class="mob-loading" style="padding:24px 0"><span class="mob-spin"></span></div>';
    try {
      const data = await fetchJSON(`/api/summary/${type}/${period}?mode=${this._modeEnum()}`, {}, 60000);
      this._renderSummary(data, type);
    } catch { wrap.innerHTML = '<div style="padding:16px;color:var(--text-2);font-size:13px">결산 불러오기 실패</div>'; }
  },

  _renderSummary(data, type) {
    const s = data.stats || {};
    const isYearly = (type === 'yearly');
    const wrap = el('summaryContent');
    if (!wrap) return;

    const topCats = (s.topCategories || []).slice(0, 5);
    const topKws  = (s.topKeywords  || []).slice(0, 10);
    const total   = s.totalItems || 0;

    wrap.innerHTML = `
      <!-- 숫자 요약 -->
      <div class="mvw-summary-stats">
        <div class="mvw-summary-stat">
          <div class="mvw-summary-num">${s.totalItems || 0}</div>
          <div class="mvw-summary-label">지식</div>
        </div>
        <div class="mvw-summary-stat">
          <div class="mvw-summary-num">${s.totalLife || 0}</div>
          <div class="mvw-summary-label">라이프</div>
        </div>
      </div>

      <!-- AI 총평 -->
      ${data.aiReview ? `
      <div class="mvw-summary-ai-review">
        <i class="ti ti-sparkles"></i>
        <p>${data.aiReview}</p>
      </div>` : total === 0 ? `
      <div class="mvw-summary-empty">
        <i class="ti ti-books"></i>
        <p>이 기간에 저장된 지식이 없어요</p>
      </div>` : ''}

      <!-- 많이 배운 분야 -->
      ${topCats.length ? `
      <div class="mvw-summary-section-title">많이 배운 분야</div>
      <div class="mvw-summary-categories">
        ${topCats.map(c => `
          <div class="mvw-summary-cat-bar">
            <span class="mvw-summary-cat-name">${c.name}</span>
            <div class="mvw-summary-bar-wrap">
              <div class="mvw-summary-bar-fill"
                   style="width:${total ? Math.round(c.count / total * 100) : 0}%"></div>
            </div>
            <span class="mvw-summary-cat-count">${c.count}개</span>
          </div>`).join('')}
      </div>` : ''}

      <!-- 주요 키워드 -->
      ${topKws.length ? `
      <div class="mvw-summary-section-title">주요 키워드</div>
      <div class="mvw-summary-keywords">
        ${topKws.map(k => `
          <span class="mvw-summary-kw-chip"
                style="font-size:${Math.min(11 + k.count, 18)}px">
            ${k.word}
          </span>`).join('')}
      </div>` : ''}

      ${isYearly ? `
      <button class="mvw-summary-refresh-btn"
              onclick="Mob._refreshSummary('${type}')">
        <i class="ti ti-refresh"></i> 결산 새로 생성
      </button>` : `
      <button class="mvw-summary-refresh-btn"
              onclick="Mob._refreshSummary('${type}')">
        <i class="ti ti-refresh"></i> 새로 생성
      </button>`}`;
  },

  async _refreshSummary(type) {
    const now   = new Date();
    const y     = now.getFullYear();
    const m     = String(now.getMonth() + 1).padStart(2, '0');
    const half  = now.getMonth() < 6 ? 'H1' : 'H2';
    const period = type === 'monthly'   ? `${y}-${m}`
                 : type === 'half-year' ? `${y}-${half}`
                 :                        `${y}`;
    try {
      await fetchJSON(`/api/summary/${type}/${period}?force=1&mode=${this._modeEnum()}`, {}, 60000);
      toast('결산 새로 생성됐어요', 'ok');
      this.loadSummary(type, null);
    } catch { toast('결산 생성 실패', 'err'); }
  },

  /* ══════════════════════════════════════════
     라이프 홈 표시 토글
  ══════════════════════════════════════════ */
  _initLifeOnHomeToggle() {
    const btn = el('lifeOnHomeToggle');
    if (!btn) return;
    const enabled = localStorage.getItem('showLifeOnHome') === 'true';
    btn.classList.toggle('active', enabled);
  },

  _toggleLifeOnHome(btn) {
    const next = !(localStorage.getItem('showLifeOnHome') === 'true');
    localStorage.setItem('showLifeOnHome', String(next));
    btn.classList.toggle('active', next);
    this.renderFeed(state.items);
    toast(next ? '홈에 일상 기록을 보여 줄게요' : '홈에서 일상 기록을 숨겼어요', 'ok');
  },

});
