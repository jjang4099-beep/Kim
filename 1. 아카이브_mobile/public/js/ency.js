/* ══════════════════════════════════════════════════════════════
   나의 백과사전(12-06) — 발자취 > 백과사전. 지식권(분야 › 갈래 › 표제어, 깊이 3칸, 15초 되새김)과 여행권(나라별·그 밖의 하루).
   설계: docs/superpowers/specs/2026-12-06-encyclopedia-design.md · 계획: plans/2026-12-06-encyclopedia-stage1.md
   직장인 모드에서만 쓴다(수험생 모드는 옛 모아 보기 그대로).
══════════════════════════════════════════════════════════════ */
Object.assign(Mob, {
  _encyOn() { return true; },   /* 수험생 모드(옛 모아 보기)를 걷어내 백과사전이 언제나 켜짐(12-06) */

  async loadEncy() {
    const box = el('footEncy'); if (!box) return;
    if (!state.ency) box.innerHTML = '<div class="mob-loading"><span class="mob-spin"></span></div>';
    try {
      const y = state.encyYear ? `year=${encodeURIComponent(state.encyYear)}&` : '';
      const [data] = await Promise.all([
        fetchJSON(`/api/encyclopedia?${y}mode=${this._modeEnum()}`, {}, 20000),
        state.courses
          ? Promise.resolve(state.courses)
          : fetchJSON('/api/courses', {}, 15000).then(c => { if (c?.fields) state.courses = c; }).catch(() => null),
      ]);
      if (!data.success) throw new Error(data.error || '');
      state.ency = data;
      state.encyYear = data.year;
      this._encyRender();
    } catch {
      box.innerHTML = '<p class="ency-empty">백과사전을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>';
    }
  },

  /* ── 그리기 ── */
  _encyRender() {
    const box = el('footEncy'), d = state.ency; if (!box || !d) return;
    const e = s => this._hmEsc(s);
    const thisYear = toLocalDateStr(new Date()).slice(0, 4);
    const years = [...new Set([thisYear, ...(d.years || [])])].sort().reverse();
    const opt = (v, t) => `<option value="${e(v)}"${state.encyYear === v ? ' selected' : ''}>${e(t)}</option>`;
    const know = state.encyVol !== 'travel';
    /* 장서표 표지(Gemini 12-06) — 영문 대문자 꼬리표는 규칙(no-ai-look)대로 한국어로, 제목은 공유 페이지와 같은 말로 */
    const coverTitle = state.encyYear === 'all' ? '나의 백과사전' : `나의 ${e(state.encyYear)}년 백과사전`;
    const g = this._growth
      ? this._growth.computeGrowth({
          courses: state.courses,
          ency: state.ency,
          items: state.items,
          lifeItems: state.lifeItems,
          english: state.english,
          record: state.record,
          days: state.days,
          today: toLocalDateStr(new Date()),
        })
      : null;
    const growthPill = g
      ? `<button type="button" class="ency-growth-pill" onclick="Mob.footTab('review')">
          <span class="ency-growth-pill__stage">${e(g.stage.label)}</span>
          <span class="ency-growth-pill__txt">6대 지성 소양 <b>${g.totalScore}</b>${g.totalScore > 0 ? ` · ${e(g.topFacet.label)} ${g.topFacet.score}` : ''}</span>
          <span class="ency-growth-pill__go">성장 나침반 ›</span>
        </button>`
      : '';
    box.innerHTML = `
      <header class="ency-cover">
        <div class="ency-cover__top">
          <div>
            <p class="ency-cover__kicker">나의 장서</p>
            <h2 class="ency-cover__title">${coverTitle}</h2>
          </div>
          <label class="ency-year"><span class="sr-only">연도</span>
            <select onchange="Mob.encySetYear(this.value)">${years.map(y => opt(y, `${y}년`)).join('')}${opt('all', '모든 해')}</select>
          </label>
        </div>
        ${growthPill}
        <div class="ency-cover__bar">
          <div class="ency-vols" role="tablist" aria-label="권">
            <button type="button" role="tab" aria-selected="${know}" onclick="Mob.encyVol('know')">지식권</button>
            <button type="button" role="tab" aria-selected="${!know}" onclick="Mob.encyVol('travel')">여행권</button>
          </div>
          <button type="button" class="ency-share-btn" onclick="Mob.encyShareOpen()">공유</button>
        </div>
      </header>
      <div id="encyBody">${know ? this._encyKnowHTML() : this._encyTravelHTML()}</div>`;
  },

  _encyCountHTML(c) {
    return `항목 <b>${c.entries}</b>개 중 <b>${c.mine}</b>개에 내 말을 남겼어요 <small>되새김 ${c.recalled}개</small>`;
  },

  _encyDepthHTML(depth, pop = false) {
    const name = ['', '발견', '되새김', '내 언어'][depth] || '발견';
    return `<span class="ency-depth d${depth}${pop ? ' is-pop' : ''}" role="img" aria-label="깊이 ${name}까지"><i></i><i></i><i></i></span>`;
  },

  _encyMatch(en, q) {
    if (!q) return true;
    return String(en.word || '').toLowerCase().includes(q) || String(en.mine?.text || '').toLowerCase().includes(q);
  },

  _encyKnowHTML() {
    const d = state.ency, e = s => this._hmEsc(s);
    const c = d.counts || { entries: 0, recalled: 0, mine: 0 };
    if (!c.entries) return '<p class="ency-empty">아직 펼칠 항목이 없어요. 오늘 지식 한줌을 읽으면 첫 표제어가 생겨요.</p>';
    const q = String(state.encyQuery || '').trim().toLowerCase();
    const visible = [];
    const fields = (d.knowledge || []).map(f => {
      const branches = f.branches.map(b => ({ ...b, entries: b.entries.filter(en => (!state.encyMine || en.depth === 3) && this._encyMatch(en, q)) }))
        .filter(b => b.entries.length);
      if (!branches.length) return '';
      const total = branches.reduce((n, b) => n + b.entries.length, 0);
      visible.push({ id: f.id, label: f.label, count: total });
      const many = branches.length > 10 && !state.encyMore[f.id] && !q;
      const shown = many ? branches.slice(0, 5) : branches;
      return `<section class="ency-field" id="ency-f-${e(f.id)}">
          <h3 class="ency-field__t">${e(f.label)} <small>${total}</small></h3>
          ${shown.map(b => `<div class="ency-branch">
            <h4 class="ency-branch__t">${e(b.label)} <small>${b.entries.length}</small></h4>
            <ul class="ency-list">${b.entries.map(en => `<li><button type="button" class="ency-row${en.depth === 3 ? ' is-mine' : ''}" data-ency="${e(en.id)}" onclick="Mob.encyOpen(this.dataset.ency)">
              <span class="ency-row__w">${e(en.word)}</span>${this._encyDepthHTML(en.depth)}</button></li>`).join('')}</ul>
          </div>`).join('')}
          ${many ? `<button type="button" class="ency-more" onclick="Mob.encyMoreBranches('${e(f.id)}')">갈래 ${branches.length - 5}개 더 보기</button>` : ''}
        </section>`;
    }).join('');
    const idxBar = visible.length >= 2
      ? `<nav class="ency-idx" aria-label="분야 바로가기">${visible.map(f =>
          `<button type="button" onclick="Mob.encyJump('${e(f.id)}')">${e(f.label)}<small>${f.count}</small></button>`).join('')}</nav>`
      : '';
    return `
      <p class="ency-count" id="encyCount">${this._encyCountHTML(c)}</p>
      <div class="ency-legend" aria-hidden="true">
        <span><i></i>발견</span>
        <span><i></i><i></i>되새김</span>
        <span class="is-mine"><i></i><i></i><i class="is-brass"></i>내 언어</span>
      </div>
      <div class="ency-find">
        <label class="ency-search"><span class="sr-only">표제어 찾기</span>
          <input type="search" placeholder="표제어 찾기" value="${e(state.encyQuery || '')}" oninput="Mob.encySearch(this.value)" enterkeyhint="search"/>
        </label>
        <button type="button" class="ency-mine-btn" aria-pressed="${!!state.encyMine}" onclick="Mob.encyToggleMine()">내 언어만</button>
      </div>
      <div id="encyFields">${idxBar}${fields || '<p class="ency-empty">찾는 표제어가 없어요.</p>'}</div>`;
  },

  _encyCollectTravelSlides(code = '') {
    const t = state.ency?.travel || { countries: [], otherDays: [] };
    const slides = [];
    for (const c of t.countries || []) {
      if (code && c.code !== code) continue;
      for (const tr of c.trips || []) {
        for (const it of tr.items || []) {
          if (it.photo) {
            slides.push({
              id: it.id,
              photo: it.photo,
              date: it.date,
              place: [c.name, ...(tr.cities || []).slice(0, 2)].filter(Boolean).join(' · '),
              text: it.text || '',
            });
          }
        }
      }
    }
    if (!code) {
      for (const it of t.otherDays || []) {
        if (it.photo) {
          slides.push({
            id: it.id,
            photo: it.photo,
            date: it.date,
            place: '일상의 장면',
            text: it.text || '',
          });
        }
      }
    }
    return slides.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  },

  _encyTravelHTML() {
    const t = state.ency.travel || { countries: [], otherDays: [] }, e = s => this._hmEsc(s);
    const range = tr => tr.from === tr.to ? fmt(tr.from) : `${fmt(tr.from)} – ${fmt(tr.to)}`;
    const totalTrips = (t.countries || []).reduce((n, c) => n + (c.trips?.length || 0), 0);
    const slides = this._encyCollectTravelSlides('');
    const summaryBanner = (t.countries.length || slides.length)
      ? `<div class="ency-trv-hero">
          <div class="ency-trv-stats">
            <p class="rd-kicker">발자취 요약</p>
            <b>${t.countries.length ? `다녀온 나라 ${t.countries.length}곳 · 여행 ${totalTrips}번` : '남겨 둔 하루의 장면'}</b>
            <small>${slides.length ? `사진 기록 ${slides.length}장이 앨범에 담겨 있어요.` : '사진과 장소를 남기면 여행 앨범으로 엮여요.'}</small>
          </div>
          ${t.countries.length ? `<div class="ency-trv-badges">${t.countries.map(c => `<button type="button" class="ency-trv-pill" data-code="${e(c.code)}" onclick="Mob.encyOpenCountry(this.dataset.code)">${e(c.name)} <span>${c.trips.length}</span></button>`).join('')}</div>` : ''}
          ${slides.length ? `<button type="button" class="rd-save ency-trv-play" onclick="Mob.encyPlayTravelSlideshow('')">사진 앨범 슬라이드쇼 (${slides.length}장)</button>` : ''}
        </div>`
      : '';
    const countries = t.countries.length
      ? `<ul class="ency-list">${t.countries.map(c => `<li><button type="button" class="ency-row" data-code="${e(c.code)}" onclick="Mob.encyOpenCountry(this.dataset.code)">
          <span class="ency-row__w">${e(c.name)}</span><span class="ency-row__s">여행 ${c.trips.length}번, 마지막 ${e(range(c.trips[c.trips.length - 1]))}</span></button></li>`).join('')}</ul>`
      : '<p class="ency-empty">아직 다녀온 나라가 없어요. 여행 사진을 남기면 나라별로 쌓여요.</p>';
    const days = t.otherDays.length
      ? `<section class="ency-field"><h3 class="ency-field__t">그 밖의 하루 <small>${t.otherDays.length}</small></h3>
          <ul class="ency-list">${t.otherDays.map(x => `<li><button type="button" class="ency-row ency-day" data-life="${e(x.id)}" onclick="Mob.encyOpenLife(this.dataset.life)">
            ${x.photo ? `<img class="ency-day__ph" src="${e(x.photo)}" alt="" loading="lazy"/>` : ''}
            <span class="ency-day__t"><small>${e(fmt(x.date))}</small>${e(x.text || '사진 기록')}</span></button></li>`).join('')}</ul></section>`
      : '';
    return `${summaryBanner}<section class="ency-field"><h3 class="ency-field__t">나라별 여정 <small>${t.countries.length}</small></h3>${countries}</section>${days}`;
  },

  /* ── 조작 ── */
  encyVol(v) { state.encyVol = v === 'travel' ? 'travel' : 'know'; this._encyRender(); },
  encySetYear(y) { state.encyYear = y; this.loadEncy(); },
  encySearch(q) {
    state.encyQuery = q;
    const box = el('encyFields'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = this._encyKnowHTML();
    box.innerHTML = tmp.querySelector('#encyFields')?.innerHTML || '';
  },
  encyToggleMine() { state.encyMine = !state.encyMine; this._encyRender(); },
  encyMoreBranches(fid) { state.encyMore[fid] = true; this._encyRender(); },
  encyJump(fid) {
    const sec = document.getElementById(`ency-f-${fid}`);
    if (sec) sec.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  },

  _encyFind(id) {
    for (const f of state.ency?.knowledge || []) for (const b of f.branches) {
      const en = b.entries.find(x => x.id === id);
      if (en) return { en, field: f, branch: b };
    }
    /* 2단계 수문장 장면의 되새김 카드 */
    const card = (state.encyScene?.cards || []).find(x => x.id === id);
    if (card) return { en: card, field: { label: '' }, branch: {}, scene: true };
    return null;
  },

  /* ── 항목 시트 ── */
  encyOpen(id) {
    const hit = this._encyFind(id); if (!hit || hit.scene) return;
    this._encyStopTimer();
    const { en, field } = hit, e = s => this._hmEsc(s);
    const name = ['', '발견', '되새김', '내 언어'][en.depth];
    const isCourse = en.kind === 'course';   // 과정 항목(수문장 답): 핵심 한 줄 자리에 물음, 되새김 없음
    const isBook = en.kind === 'book';       // 읽은 책: 핵심 한 줄 자리에 저자, 되새김 없음
    this._dySheet(`
      <div class="ency-sheet" data-entry="${e(en.id)}">
        <p class="ency-sheet__path">${e(field.label)} › ${e(en.branch)}</p>
        <h3 class="ency-sheet__w">${e(en.word)}</h3>
        <p class="ency-sheet__date">${en.first ? `${e(fmt(en.first))}에 ${isCourse ? '수문장 앞에 섰어요' : isBook ? '읽고 남겼어요' : '처음 만났어요'}` : ''}</p>
        ${en.core ? `<div class="ency-core" id="encyCore"><p class="ency-lbl">${isCourse ? '수문장의 물음' : isBook ? (en.branch === '읽은 책' ? '저자' : '만든 이') : '핵심 한 줄'}</p><p class="ency-core__t">${isCourse || isBook ? e(en.core) : `<span class="hl-mark">${e(en.core)}</span>`}</p></div>` : ''}
        ${!isCourse && !isBook ? (this.diagramHTML?.({ id: en.id, title: en.word }) || '') : ''}
        ${en.mine ? `<div class="ency-mine"><p class="ency-lbl">${isCourse ? '내 답' : '내가 쓴 말'}</p><p>${e(en.mine.text)}</p>${en.mine.count > 1 ? `<small>외 ${en.mine.count - 1}개</small>` : ''}
          <div class="ency-pub" id="encyPub">${this._encyPubHTML(en)}</div></div>` : ''}
        <p class="ency-sheet__depth" id="encyDepth">${this._encyDepthHTML(en.depth)} <span>${name}까지 왔어요</span></p>
        ${en.core && !isCourse && !isBook ? `<button type="button" class="rd-save ency-recall" id="encyRecallBtn" data-ency="${e(en.id)}" onclick="Mob.encyRecall(this.dataset.ency)">되새김</button>` : ''}
        <button type="button" class="rd-save is-card-btn ency-card-btn" data-ency="${e(en.id)}" onclick="Mob.openShareCard('bookmark', Mob._encyFind(this.dataset.ency))">문장 책갈피 엽서</button>
        ${en.links?.length ? `<div class="ency-links"><p class="ency-lbl">이어진 항목</p>${en.links.map(l => `<button type="button" class="ency-link" data-ency="${e(l.id)}" onclick="Mob.encyOpen(this.dataset.ency)">${e(l.word)}</button>`).join('')}</div>` : ''}
        ${['history', 'idiom', 'insight', 'classic'].includes(en.kind) ? `<button type="button" class="hm-link ency-saved" data-ency="${e(en.id)}" onclick="Mob.encyReadOriginal(this.dataset.ency)">원문 다시 읽기</button>` : ''}
        ${en.savedItemId ? `<button type="button" class="hm-link ency-saved" data-item="${e(en.savedItemId)}" onclick="Mob.encyOpenSaved(this.dataset.item)">담은 기록 보기</button>` : ''}
        ${isCourse ? `<button type="button" class="hm-link ency-saved" data-course="${e(String(en.id).replace(/^course:/, ''))}" onclick="Mob.encyGuardOpen(this.dataset.course)">내 답 고치기</button>` : ''}
      </div>`, '백과사전 항목');
  },

  /* ── 15초 되새김 — 15초는 안내, 바로 확인하기로 언제든 연다. 맞았는지 묻지 않는다 ── */
  _encyStopTimer() {
    if (state.encyRecallTimer?.iv) clearInterval(state.encyRecallTimer.iv);
    state.encyRecallTimer = null;
  },
  encyRecall(id) {
    if (state.encyRecallTimer) return;   // 연달아 눌러도 타이머는 하나
    const hit = this._encyFind(id), core = el('encyCore'); if (!hit || !core) return;
    el('encyRecallBtn')?.setAttribute('hidden', '');
    core.innerHTML = `<p class="ency-lbl">핵심 한 줄</p>
      <p class="ency-core__q">떠올려 보세요</p>
      <div class="ency-timer" aria-hidden="true"><i></i></div>
      <p class="ency-sec"><span id="encySec">15</span>초</p>
      <button type="button" class="rd-save" data-ency="${this._hmEsc(id)}" onclick="Mob.encyReveal(this.dataset.ency)">바로 확인하기</button>`;
    let left = 15;
    const iv = setInterval(() => {
      if (el('dySheet')?.hidden) { this._encyStopTimer(); return; }   // 시트를 닫으면 기록 없이 멈춤
      left -= 1;
      const s = el('encySec'); if (s) s.textContent = String(Math.max(0, left));
      if (left <= 0) this.encyReveal(id);
    }, 1000);
    state.encyRecallTimer = { id, iv };
  },
  async encyReveal(id) {
    if (!state.encyRecallTimer || state.encyRecallTimer.id !== id) return;   // 이미 열었으면 한 번만
    this._encyStopTimer();
    const hit = this._encyFind(id), core = el('encyCore'); if (!hit || !core) return;
    core.innerHTML = `<p class="ency-lbl">핵심 한 줄</p><p class="ency-core__t"><span class="hl-mark">${this._hmEsc(hit.en.core)}</span></p><p class="ency-done">다시 떠올렸어요.</p>`;
    /* 수문장 장면 카드 중 내 백과사전에 아직 없는 편(가입 전에 받은 편)은 기록 없이 답만 연다 */
    const inGuard = !!el('encyNextBtn');
    const finishGuardBtns = () => {
      if (inGuard) {
        const nxt = el('encyNextBtn');
        if (nxt) { nxt.classList.remove('hm-link'); nxt.classList.add('rd-save'); }
      } else {
        el('encyRecallBtn')?.removeAttribute('hidden');
      }
    };
    if (hit.scene && !hit.en.mine) { finishGuardBtns(); return; }
    try {
      const r = await fetchJSON(`/api/encyclopedia/recall/${encodeURIComponent(id)}?mode=${this._modeEnum()}`, { method: 'POST' }, 15000);
      if (!r.success) throw new Error(r.error || '');
      const wasNew = !(hit.en.recalls > 0);   // 처음 떠올린 항목이면 되새김 수 +1
      hit.en.recalls = r.recall.count; hit.en.depth = r.depth;
      if (wasNew && state.ency?.counts) {
        state.ency.counts.recalled += 1;
        const cnt = el('encyCount'); if (cnt) cnt.innerHTML = this._encyCountHTML(state.ency.counts);
      }
      if (wasNew && this._growthGainToast) {
        const fid = this._growth?.facetForField?.(hit.field?.id || hit.en?.field || '') || 'insight';
        this._growthGainToast([{ facetId: fid, delta: 4 }], '15초 되새김을 마쳤어요');
      }
      const dp = el('encyDepth'); if (dp) dp.innerHTML = `${this._encyDepthHTML(r.depth, true)} <span>${['', '발견', '되새김', '내 언어'][r.depth]}까지 왔어요</span>`;
      document.querySelectorAll(`.ency-row[data-ency="${CSS.escape(id)}"] .ency-depth`).forEach(n => { n.outerHTML = this._encyDepthHTML(r.depth, true); });
    } catch {
      toast('기록하지 못했어요. 다시 해 볼게요', 'err');
    }
    finishGuardBtns();
  },

  /* ── 여행권 ── */
  encyOpenCountry(code) {
    const c = (state.ency?.travel?.countries || []).find(x => x.code === code); if (!c) return;
    const e = s => this._hmEsc(s);
    const range = tr => tr.from === tr.to ? fmt(tr.from) : `${fmt(tr.from)} – ${fmt(tr.to)}`;
    const countrySlides = this._encyCollectTravelSlides(code);
    this._dySheet(`
      <div class="ency-sheet">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-bottom:8px">
          <div>
            <p class="ency-sheet__path">여행권</p>
            <h3 class="ency-sheet__w" style="margin-bottom:0">${e(c.name)}</h3>
          </div>
          ${countrySlides.length ? `<button type="button" class="rd-save" onclick="Mob.dyClose();Mob.encyPlayTravelSlideshow('${e(code)}')">슬라이드쇼 (${countrySlides.length}장)</button>` : ''}
        </div>
        ${c.trips.slice().reverse().map(tr => `<section class="ency-trip">
          <p class="ency-trip__t">${e(range(tr))} <small>${tr.days}일${tr.cities.length ? `, ${e(tr.cities.join(', '))}` : ''}${tr.photos ? `, 사진 ${tr.photos}장` : ''}</small></p>
          <ul class="ency-list">${tr.items.map(x => `<li><button type="button" class="ency-row ency-day" data-life="${e(x.id)}" onclick="Mob.encyOpenLife(this.dataset.life)">
            ${x.photo ? `<img class="ency-day__ph" src="${e(x.photo)}" alt="" loading="lazy"/>` : ''}
            <span class="ency-day__t"><small>${e(fmt(x.date))}</small>${e(x.text || '사진 기록')}</span></button></li>`).join('')}</ul>
        </section>`).join('')}
      </div>`, `${c.name} 여행`);
  },

  encyPlayTravelSlideshow(code = '') {
    const slides = this._encyCollectTravelSlides(code);
    if (!slides.length) { toast('아직 슬라이드쇼로 펼칠 사진이 없어요'); return; }
    this.encyCloseTravelSlideshow();
    state.trvSlide = { slides, idx: 0, playing: true, timer: null };
    const ov = document.createElement('div');
    ov.id = 'travelSlideshowOverlay';
    ov.className = 'trv-ss';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', '여행 사진 앨범 슬라이드쇼');
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    this._encyRenderSlide();
    this._encyRestartSlideTimer();
  },

  _encyRenderSlide() {
    const ov = el('travelSlideshowOverlay'), st = state.trvSlide;
    if (!ov || !st || !st.slides.length) return;
    const e = s => this._hmEsc(s);
    const cur = st.slides[st.idx];
    ov.innerHTML = `
      <div class="trv-ss__top">
        <span class="trv-ss__cnt">${st.idx + 1} / ${st.slides.length}</span>
        <button type="button" class="trv-ss__close" onclick="Mob.encyCloseTravelSlideshow()" aria-label="슬라이드쇼 닫기">×</button>
      </div>
      <div class="trv-ss__stage">
        <img src="${e(cur.photo)}" alt="${e(cur.text || cur.place)}" class="trv-ss__img"/>
      </div>
      <div class="trv-ss__meta">
        <p class="trv-ss__place">${e(cur.place)} · ${e(fmt(cur.date))}</p>
        ${cur.text ? `<p class="trv-ss__cap">${e(cur.text)}</p>` : ''}
        <div class="trv-ss__ctrl">
          <button type="button" class="trv-ss__btn" onclick="Mob.encyStepTravelSlide(-1)">이전</button>
          <button type="button" class="trv-ss__btn is-play" onclick="Mob.encyToggleTravelSlidePlay()">${st.playing ? '일시정지' : '자동 재생'}</button>
          <button type="button" class="trv-ss__btn" onclick="Mob.encyStepTravelSlide(1)">다음</button>
        </div>
      </div>`;
  },

  _encyRestartSlideTimer() {
    const st = state.trvSlide;
    if (!st) return;
    if (st.timer) clearInterval(st.timer);
    st.timer = st.playing ? setInterval(() => this.encyStepTravelSlide(1), 4000) : null;
  },

  encyStepTravelSlide(delta) {
    const st = state.trvSlide;
    if (!st || !st.slides.length) return;
    st.idx = (st.idx + delta + st.slides.length) % st.slides.length;
    this._encyRenderSlide();
  },

  encyToggleTravelSlidePlay() {
    const st = state.trvSlide;
    if (!st) return;
    st.playing = !st.playing;
    this._encyRestartSlideTimer();
    this._encyRenderSlide();
  },

  encyCloseTravelSlideshow() {
    if (state.trvSlide?.timer) clearInterval(state.trvSlide.timer);
    state.trvSlide = null;
    const ov = el('travelSlideshowOverlay');
    if (ov) {
      ov.remove();
      document.body.style.overflow = '';
    }
  },

  /* 일상 기록 상세는 state.lifeItems를 본다 — 아직 안 불러왔으면 한 번 불러온다 */
  async encyOpenLife(id) {
    if (!(state.lifeItems || []).find(i => i.id === id)) {
      try { const d = await fetchJSON('/api/items/life', {}, 20000); state.lifeItems = d.items || []; }
      catch { toast('기록을 불러오지 못했어요', 'err'); return; }
    }
    this.dyClose?.();
    this.openLifeDetail(id);
  },
  /* 원문 다시 읽기 — 그 편이 배달됐던 카드를 받아 오늘 읽기 화면과 같은 화면으로 연다 */
  async encyReadOriginal(id) {
    try {
      const r = await fetchJSON(`/api/knowledge-map/item/${encodeURIComponent(id)}?mode=${this._modeEnum()}`, {}, 20000);
      if (!r.success || !r.feed) throw new Error('');
      const f = { ...r.feed, date: r.feed.date || r.date, subId: r.feed.subId || r.subId, saved: !!r.mine };
      this._encyStopTimer();
      this.dyClose?.();
      this.openReaderWith(f);
    } catch { toast('원문을 찾지 못했어요', 'err'); }
  },
  async encyOpenSaved(itemId) {
    if (!this._findItem(itemId)) {
      try {
        const d = await fetchJSON(`/api/items?limit=500&sort=desc&mode=${this._modeEnum()}`, {}, 20000);
        parseFeedsArray(d.items ?? d).forEach(it => { const k = it._id || it.id; if (!state.items.find(i => (i._id || i.id) === k)) state.items.push(it); });
      } catch { toast('기록을 불러오지 못했어요', 'err'); return; }
    }
    this.dyClose?.();
    this.openDetailModal(itemId);
  },

  /* ══ 2단계 — 수문장 앞에 서기: 되새김 카드(첫·가운데·끝) → 과정의 한 줄 물음 → 내 답 ══ */
  async encyGuardOpen(courseId) {
    try {
      const d = await fetchJSON(`/api/encyclopedia/course/${encodeURIComponent(courseId)}?mode=${this._modeEnum()}`, {}, 20000);
      if (!d.success) throw new Error(d.error || '');
      this._encyStopTimer();
      const cards = d.cards || [];
      /* 이미 답이 있으면('내 답 보기') 바로 물음·내 답 단계로, 처음이면 되새김 카드부터 */
      state.encyScene = { courseId, data: d, cards, step: d.answer?.text ? cards.length : 0, inscribed: false };
      this._encyGuardRender();
    } catch { toast('수문장을 불러오지 못했어요', 'err'); }
  },

  _encyGuardRender() {
    const sc = state.encyScene; if (!sc) return;
    const d = sc.data, e = s => this._hmEsc(s), g = d.guardian || { kind: 'serpent', name: '수문장' };
    /* 저장 직후 — 조용한 백과사전 각인 장면 */
    if (sc.inscribed) {
      const saved = d.answer?.text || '';
      this._dySheet(`<div class="ency-sheet ency-inscribed">
        <div class="ency-inscribed__seal">
          ${this._kmArtSVG?.('guardian', g.kind, 'ency-inscribed__art') || ''}
          <div>
            <p class="ency-inscribed__kicker">나의 백과사전에 새겨졌어요</p>
            <h3 class="ency-inscribed__title">${e(d.course.title)}</h3>
          </div>
        </div>
        <blockquote class="ency-inscribed__quote">${e(saved)}</blockquote>
        <p class="ency-inscribed__note">${e(d.course.title)} 갈래 맨 위에 깊이 3단계(내 언어)로 자리 잡았어요.</p>
        <div class="ency-guard__btns">
          <button type="button" class="rd-save" onclick="Mob.encyGotoBook()">백과사전에서 보기</button>
          <button type="button" class="hm-link" onclick="Mob.dyClose()">닫기</button>
        </div>
      </div>`, '백과사전에 새겨짐');
      return;
    }
    const head = `<div class="ency-guard__head">${this._kmArtSVG?.('guardian', g.kind, 'ency-guard__art') || ''}
        <div><p class="ency-sheet__path">${e(g.name)}</p><h3 class="ency-sheet__w">${e(d.course.title)}</h3>
        <p class="ency-sheet__date">${d.course.total}편을 다 지나왔어요</p></div></div>`;
    let body;
    if (sc.step < sc.cards.length) {
      const c = sc.cards[sc.step], last = sc.step === sc.cards.length - 1;
      body = `<p class="ency-lbl">되새김 ${sc.step + 1} / ${sc.cards.length}</p>
        <h4 class="ency-guard__word">${e(c.word)}</h4>
        <div class="ency-core" id="encyCore"><p class="ency-core__q">이 편의 핵심을 떠올려 보세요</p></div>
        <div class="ency-guard__btns">
          <button type="button" class="rd-save" id="encyRecallBtn" data-ency="${e(c.id)}" onclick="Mob.encyRecall(this.dataset.ency)">떠올리기</button>
          <button type="button" class="hm-link" id="encyNextBtn" onclick="Mob.encyGuardNext()">${last ? '물음으로 가기' : '다음 카드'}</button>
        </div>`;
    } else {
      const prev = d.answer?.text || '';
      body = `<p class="ency-lbl">${e(g.name)}의 물음</p>
        <p class="ency-core__t"><span class="hl-mark">${e(d.course.ask)}</span></p>
        <label class="ency-guard__ans"><span class="sr-only">내 답</span>
          <textarea id="encyGuardText" maxlength="200" rows="3" placeholder="한 줄로 적어 보세요" oninput="Mob._encyGuardCount()">${e(prev)}</textarea></label>
        <p class="ency-sec"><span id="encyGuardLeft">${200 - prev.length}</span>자 남았어요</p>
        <div class="ency-guard__btns">
          <button type="button" class="rd-save" onclick="Mob.encyGuardSave(this)">${prev ? '고쳐 남기기' : '남기기'}</button>
          ${prev && sc.cards.length ? '<button type="button" class="hm-link" onclick="Mob.encyGuardReview()">되새김 카드 다시 보기</button>' : ''}
        </div>`;
    }
    this._dySheet(`<div class="ency-sheet ency-guard">${head}${body}</div>`, '수문장 앞에서');
  },

  encyGuardNext() {
    if (!state.encyScene) return;
    this._encyStopTimer();
    state.encyScene.step += 1;
    this._encyGuardRender();
  },
  encyGuardReview() {
    if (!state.encyScene) return;
    this._encyStopTimer();
    state.encyScene.step = 0;
    state.encyScene.inscribed = false;
    this._encyGuardRender();
  },
  encyGotoBook() {
    this.dyClose?.();
    state.encyVol = 'know';
    this.switchView('summary', el('bnSummary'));
    this.footTab('all');
  },
  _encyGuardCount() {
    const t = el('encyGuardText'), n = el('encyGuardLeft');
    if (t && n) n.textContent = String(200 - t.value.length);
  },
  async encyGuardSave(btn) {
    const sc = state.encyScene, t = el('encyGuardText'); if (!sc || !t) return;
    const text = t.value.trim();
    if (!text) { toast('한 줄을 적어 주세요', ''); t.focus(); return; }
    if (btn) btn.disabled = true;
    try {
      const r = await fetchJSON(`/api/encyclopedia/answer/${encodeURIComponent(sc.courseId)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
      }, 15000);
      if (!r.success) throw new Error(r.error || '');
      /* 지도 과정 줄의 버튼('내 답 보기')과 백과사전에 반영 후 각인 장면 표시 */
      for (const f of state.courses?.fields || []) for (const g of f.groups) for (const c of g.courses) if (c.id === sc.courseId) c.answer = r.answer;
      sc.data.answer = r.answer;
      sc.inscribed = true;
      if (state.kmCont) this.renderKMap?.();
      if (state.currentView === 'summary' && this._encyOn?.()) this.loadEncy();
      if (this._growthGainToast) {
        const fid = this._growth?.facetForField?.(sc.data?.field || sc.courseId || '') || 'insight';
        this._growthGainToast([{ facetId: fid, delta: 10 }], '수문장 답을 남겼어요');
      }
      this._encyGuardRender();
    } catch {
      toast('남기지 못했어요. 다시 해 주세요', 'err');
      if (btn) btn.disabled = false;
    }
  },

  /* ══ 3단계 — 공유: 항목마다 공개·대표 토글, 백과사전 위 [공유] 시트 ══ */
  _encyPubHTML(en) {
    const e = s => this._hmEsc(s);
    return `<button type="button" class="ency-toggle" aria-pressed="${!!en.public}" data-ency="${e(en.id)}" onclick="Mob.encyTogglePublic(this.dataset.ency)">공유할 때 보이기</button>
      <button type="button" class="ency-toggle" aria-pressed="${!!en.featured}" data-ency="${e(en.id)}" onclick="Mob.encyToggleFeatured(this.dataset.ency)"${en.public ? '' : ' disabled'}>대표 문장으로</button>`;
  },
  async _encyPatch(id, body) {
    const hit = this._encyFind(id); if (!hit || hit.scene) return;
    try {
      const r = await fetchJSON(`/api/encyclopedia/entry/${encodeURIComponent(id)}?mode=${this._modeEnum()}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      }, 15000);
      hit.en.public = r.public; hit.en.featured = r.featured;
      const box = el('encyPub'); if (box) box.innerHTML = this._encyPubHTML(hit.en);
    } catch (err) { toast(err.message || '바꾸지 못했어요', 'err'); }
  },
  encyTogglePublic(id) { const h = this._encyFind(id); if (h) this._encyPatch(id, { public: !h.en.public }); },
  encyToggleFeatured(id) { const h = this._encyFind(id); if (h) this._encyPatch(id, { featured: !h.en.featured }); },

  _encyAll() { return (state.ency?.knowledge || []).flatMap(f => f.branches.flatMap(b => b.entries)); },
  encyShareOpen() {
    const d = state.ency; if (!d) return;
    const e = s => this._hmEsc(s), all = this._encyAll();
    const pub = all.filter(x => x.public).length, feat = all.filter(x => x.featured).length;
    const yearName = y => (y === 'all' ? '모든 해' : `${y}년`);
    const link = d.share ? `${location.origin}${d.share.url}` : '';
    this._dySheet(`
      <div class="ency-sheet">
        <h3 class="ency-sheet__w">백과사전 공유</h3>
        <p class="ency-share__lede">표제어 목록과 깊이, 내가 공개로 켠 문장 중 대표 문장만 보여요. 나머지 내 말은 보이지 않아요.</p>
        <p class="ency-share__n">공개로 켠 문장 ${pub}개, 대표 문장 ${feat}개</p>
        ${d.share ? `
          <p class="ency-lbl">${e(yearName(d.share.year))} 공유 링크</p>
          <input class="ency-share__url" id="encyShareUrl" type="text" readonly value="${e(link)}" onclick="this.select()"/>
          <div class="ency-share__btns">
            <button type="button" class="rd-save" onclick="Mob.encyShareCopy()">링크 복사</button>
            <button type="button" class="hm-link" onclick="Mob.encyShareCreate(true)">새 링크로 바꾸기</button>
            <button type="button" class="hm-link" onclick="Mob.encyShareOff()">공유 끄기</button>
          </div>`
        : `<button type="button" class="rd-save" onclick="Mob.encyShareCreate(false)">공유 링크 만들기</button>
          <p class="ency-sec">지금 고른 ${e(yearName(state.encyYear || d.year))} 백과사전으로 만들어요.</p>`}
      </div>`, '백과사전 공유');
  },
  async encyShareCreate(renew) {
    try {
      const r = await fetchJSON('/api/encyclopedia/share', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ year: state.encyYear || state.ency?.year }),
      }, 15000);
      state.ency.share = { url: r.url, year: r.year };
      toast(renew ? '새 링크를 만들었어요. 예전 링크는 이제 열리지 않아요' : '공유 링크를 만들었어요', 'ok', renew ? 4000 : 3000);
      this.encyShareOpen();
    } catch (err) { toast(err.message || '공유 링크를 만들지 못했어요', 'err'); }
  },
  async encyShareCopy() {
    const inp = el('encyShareUrl'); if (!inp) return;
    try { await navigator.clipboard.writeText(inp.value); toast('링크를 복사했어요', 'ok'); }
    catch { inp.select(); toast('주소를 길게 눌러 복사해 주세요', ''); }
  },
  async encyShareOff() {
    try {
      await fetchJSON('/api/encyclopedia/share', { method: 'DELETE' }, 15000);
      state.ency.share = null;
      toast('공유를 껐어요', 'ok');
      this.encyShareOpen();
    } catch (err) { toast(err.message || '공유를 끄지 못했어요', 'err'); }
  },
});
