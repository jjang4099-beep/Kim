/**
 * kmap.js — 배우기 [지식 지도] '지식의 대륙'
 * 12-01 탐험 지도 + 별 → 12-02 B안 '항해와 미지의 땅' → 12-06 UX 개선
 *  - 첫 화면 = 세계 해도: 상단 수첩식 항해 현황(밝힌 땅·읽은 편·보물·바다의 표현),
 *    유기적 대륙 배치(인문 상단 넓게 + 사회·과학기술 중단 + 바다 수로 항로로 글자 겹침 차단),
 *    안개 속 지명 힌트, 괴수의 호기심 질문 카드, 보물 실루엣 도감, 항해 일지.
 *  - 대륙 화면 = 상단 컴팩트 섬 지도(SVG) + 하단 HTML 수첩 과정 목록(땅 탭 시 즉시 전환, 풀네임·눈금·보물).
 *  - 계산은 lib/voyage.js(Mob._voyage), 그림은 kmap_art.js(Mob._kmArt). 데이터: GET /api/courses + 오늘의 영어 뱅크.
 */
Object.assign(Mob, {

  /* 분야 → 대륙. 새 분야는 여기 한 줄만 더하면 되고, 모르는 분야는 마지막 '더 넓은 세계'로 */
  _kmContinents: [
    { id: 'humanities', label: '인문의 대륙', fields: ['history', 'leadership', 'wisdom', 'classics', 'philosophy', 'literature', 'art', 'religion'] },
    { id: 'society', label: '사회의 대륙', fields: ['economy', 'business', 'psychology', 'law', 'politics', 'society'] },
    { id: 'tech', label: '과학기술의 대륙', fields: ['science', 'mech', 'elec', 'electronics', 'data', 'it', 'chemistry', 'biology', 'physics', 'medicine'] },
    { id: 'etc', label: '더 넓은 세계', fields: [] },
  ],
  _kmLanguage: ['english', 'chinese'],
  _kmQuickChips: [
    { id: 'all',        label: '전체 해도',   cont: null,         fields: null },
    { id: 'history',    label: '역사',        cont: 'humanities', fields: ['history'] },
    { id: 'leadership', label: '인문·리더십', cont: 'humanities', fields: ['leadership'] },
    { id: 'wisdom',     label: '지혜·고전',   cont: 'humanities', fields: ['wisdom'] },
    { id: 'art',        label: '미술·디자인', cont: 'humanities', fields: ['art'] },
    { id: 'economy',    label: '경제',        cont: 'society',    fields: ['economy'] },
    { id: 'sci_group',  label: '과학·공학',   cont: 'tech',       fields: ['science', 'mech', 'elec'] },
  ],

  _kmActiveCourseIds(d) {
    const set = new Set();
    if (d?.current) set.add(d.current);
    (d?.delivery_slots || []).forEach(s => { if (s?.courseId && s.courseId !== 'w:mixed') set.add(s.courseId); });
    (d?.slot_states || []).forEach(s => { if (s?.activeCourseId && s.activeCourseId !== 'w:mixed') set.add(s.activeCourseId); });
    return set;
  },

  _kmFieldOfCourse(courseId) {
    if (!courseId) return '';
    if (courseId.startsWith('w:')) return 'wisdom';
    if (courseId.startsWith('h:')) return 'history';
    for (const f of state.courses?.fields || []) {
      for (const g of f.groups || []) {
        if ((g.courses || []).some(c => c.id === courseId)) return f.id;
      }
    }
    return '';
  },

  _kmToolbarHTML() {
    const e = s => this._hmEsc(s);
    const q = String(state.kmQuery || '');
    const activeChip = q.trim()
      ? ''
      : (state.kmChip || (state.kmCont ? '' : 'all'));
    const chips = this._kmQuickChips.map(ch => {
      const on = activeChip === ch.id;
      return `<button type="button" class="km-qchip${on ? ' is-on' : ''}" aria-pressed="${on}" onclick="Mob.kmJumpField('${ch.id}')">${e(ch.label)}</button>`;
    }).join('');
    return `<div class="km-toolbar">
      <div class="km-search-box">
        <i class="ti ti-search km-search-ico" aria-hidden="true"></i>
        <input id="kmSearchInput" type="search" class="km-search-inp" value="${e(q)}" placeholder="주제 · 인물 · 과정 검색 (예: 반도체, 리더십, 고사성어)" oninput="Mob.kmOnSearch(this.value)" aria-label="지식 지도 커리큘럼 검색"/>
        <button type="button" id="kmSearchClear" class="km-search-clr" ${q ? '' : 'hidden'} onclick="Mob.kmClearSearch()" aria-label="검색어 지우기">×</button>
      </div>
      <div class="km-qchips" id="kmQuickChips" role="group" aria-label="분야 바로가기">${chips}</div>
    </div>`;
  },

  _kmSearchResultsHTML(d, rawQ) {
    const e = s => this._hmEsc(s);
    const q = String(rawQ || '').trim().toLowerCase();
    if (!q) return '';
    const activeSet = this._kmActiveCourseIds(d);
    const matchedCourses = [];
    const matchedEpisodes = [];

    for (const f of d.fields || []) {
      if (this._kmLanguage.includes(f.id)) continue;
      for (const g of f.groups || []) {
        for (const c of g.courses || []) {
          const hayC = `${f.label} ${g.label} ${c.title} ${c.desc || ''}`.toLowerCase();
          if (hayC.includes(q)) {
            matchedCourses.push({ f, g, c });
          }
          for (const it of c.items || []) {
            if (matchedEpisodes.length >= 24) break;
            const hayEp = `${it.title} ${it.id}`.toLowerCase();
            if (hayEp.includes(q)) {
              matchedEpisodes.push({ f, c, it });
            }
          }
        }
      }
    }

    if (!matchedCourses.length && !matchedEpisodes.length) {
      return `<div class="km km-search-res">
        <p class="hm-quiet" style="padding:18px 4px">‘${e(rawQ)}’에 해당하는 과정이나 수록 편을 찾지 못했어요.</p>
      </div>`;
    }

    const coursesHTML = matchedCourses.length
      ? `<p class="km-sec">일치하는 길 (${matchedCourses.length}개)</p>
         <ul class="km-list">${matchedCourses.slice(0, 16).map(({ f, g, c }) => {
           const isCur = activeSet.has(c.id);
           const gotRelic = !c.isWisdomRoute && c.total > 0 && c.done === c.total;
           const relic = this._voyage.relicOf(c);
           const cta = isCur
             ? '<p class="km-now">지금 걷는 길이에요</p>'
             : gotRelic
             ? `<button type="button" class="rd-save" onclick="Mob.kmWalk('${e(c.id)}', this, true)">처음부터 다시 읽기</button>`
             : `<button type="button" class="rd-save" onclick="Mob.kmWalk('${e(c.id)}', this)">이 길 걷기</button>`;
           return `<li class="km-row${isCur ? ' is-cur' : ''}">
             <p class="rd-kicker" style="margin:0 0 2px">${e(f.label)} · ${e(g.label)}</p>
             <div class="km-row-top"><b>${e(c.title)}</b><span>${c.done} / ${c.total}편</span></div>
             ${c.desc ? `<p class="ms-sub">${e(c.desc)}</p>` : ''}
             <div class="km-row-foot">
               <span class="km-relic-pill${gotRelic ? ' is-got' : ''}">${this._kmArtSVG('relic', relic.glyph, 'km-relic-sm')}${e(relic.name)}</span>
               <div class="km-row-cta">${cta}</div>
             </div>
           </li>`;
         }).join('')}</ul>`
      : '';

    const epsHTML = matchedEpisodes.length
      ? `<p class="km-sec" style="margin-top:16px">수록된 이야기 (${matchedEpisodes.length}편)</p>
         <ul class="km-ep-search-list">${matchedEpisodes.map(({ f, c, it }) => `<li>
           <button type="button" class="km-ep-search-btn" onclick="Mob.encyReadOriginal('${e(it.id)}')">
             <span class="km-ep-search-meta">${e(f.label)} · ${e(c.title)}${it.got ? ' · 읽음' : ''}</span>
             <b>${e(it.title)}</b>
           </button>
         </li>`).join('')}</ul>`
      : '';

    return `<div class="km km-search-res">${coursesHTML}${epsHTML}</div>`;
  },

  _kmStageInnerHTML() {
    const d = state.courses;
    const v = this._kmVoyage();
    const q = String(state.kmQuery || '').trim();
    if (q) return this._kmSearchResultsHTML(d, q);
    if (state.kmCont) return this._kmContHTML(v, state.kmCont);
    const held = state.kmMoment && Date.now() < state.kmMoment.until ? state.kmMoment.m : null;
    const m = held || this._kmMoment(v);
    const html = this._kmWorldHTML(v, m);
    if (m && !held) { state.kmMoment = { m, until: Date.now() + 10000 }; this._kmSeenSave(v); }
    return html;
  },

  kmOnSearch(val) {
    state.kmQuery = String(val || '');
    const clr = el('kmSearchClear');
    if (clr) clr.hidden = !state.kmQuery;
    const stage = el('kmStageBody');
    if (stage && state.courses && this._voyage) {
      stage.innerHTML = this._kmStageInnerHTML();
    } else {
      this.renderKMap();
    }
  },

  kmClearSearch() {
    state.kmQuery = '';
    const inp = el('kmSearchInput');
    if (inp) { inp.value = ''; inp.focus(); }
    const clr = el('kmSearchClear');
    if (clr) clr.hidden = true;
    const stage = el('kmStageBody');
    if (stage && state.courses && this._voyage) stage.innerHTML = this._kmStageInnerHTML();
    else this.renderKMap();
  },

  kmJumpField(chipId) {
    const chip = this._kmQuickChips.find(x => x.id === chipId) || this._kmQuickChips[0];
    state.kmQuery = '';
    state.kmChip = chip.id;
    state.kmContField = '';
    if (!chip.cont) {
      state.kmCont = null;
      state.kmLand = null;
      state.kmFilterFields = null;
    } else {
      state.kmCont = chip.cont;
      state.kmLand = null;
      state.kmFilterFields = chip.fields ? [...chip.fields] : null;
    }
    this.renderKMap();
  },

  async renderKMap() {
    const box = el('kmapNative'); if (!box) return;
    if (!state.courses) {
      box.innerHTML = '<p class="hm-quiet" style="padding:20px">지도를 펼치는 중이에요</p>';
      try { const d = await fetchJSON('/api/courses', {}, 15000); if (d?.success) state.courses = d; } catch {}
    }
    if (!state.english) await this._enLoadToday?.();
    const d = state.courses;
    if (!d || !this._voyage) { box.innerHTML = '<p class="hm-quiet" style="padding:20px">지도를 불러오지 못했어요.</p>'; return; }
    box.innerHTML = `${this._kmToolbarHTML()}<div id="kmStageBody">${this._kmStageInnerHTML()}</div>`;
  },

  /** 항해 계산 — 언어(영어·중국어)는 바다라서 땅 계산에서 뺀다 */
  _kmVoyage() {
    const d = state.courses;
    return this._voyage.voyage({ ...d, fields: d.fields.filter(f => !this._kmLanguage.includes(f.id)) }, this._kmContinents);
  },

  /* ── 공용 ── */
  _kmRand(seed) {
    let h = 2166136261;
    for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  },
  /* 사각형 → 손으로 그린 듯한 땅 모양(가장자리를 살짝 흔든 둥근 다각형) */
  _kmBlob([x, y, w, h], seed, wobble = 0.05) {
    const r = this._kmRand(seed), n = 14, cx = x + w / 2, cy = y + h / 2;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const k = 1 / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25);   // 둥근 사각형(초타원)
      const j = 1 + (r() - 0.5) * 2 * wobble;
      pts.push([cx + c * k * (w / 2) * j, cy + s * k * (h / 2) * j]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let dStr = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(' ')}`;
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); dStr += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
    return dStr + 'Z';
  },
  _kmMD(date) { return date ? `${+date.slice(5, 7)}.${date.slice(8, 10)}` : ''; },
  /** 펜 그림 — type 'guardian'(80×60) | 'relic'(40×40). 큰 SVG 안에 넣을 땐 x·y·w로 자리를 준다 */
  _kmArtSVG(type, kind, cls = '', pos = null) {
    const art = this._kmArt?.[type]?.[kind] || this._kmArt?.[type]?.[type === 'guardian' ? 'serpent' : 'compass'] || '';
    const vb = type === 'guardian' ? '0 0 80 60' : '0 0 40 40';
    const at = pos ? ` x="${pos[0]}" y="${pos[1]}" width="${pos[2]}" height="${pos[2] * (type === 'guardian' ? 0.75 : 1)}"` : '';
    return `<svg class="km-art ${cls}"${at} viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`;
  },
  _kmField(id) { return state.courses?.fields.find(f => f.id === id) || null; },
  _kmCourse(id) {
    for (const f of state.courses?.fields || []) for (const g of f.groups || []) { const c = g.courses.find(x => x.id === id); if (c) return c; }
    return null;
  },
  /** 그 분야에서 지금 이어 읽는 길 — 지금 걷는 길이 여기 있으면 그것, 아니면 처음 안 끝난 길 */
  _kmOpenCourse(fieldId) {
    const f = this._kmField(fieldId); if (!f) return null;
    const cs = (f.groups || []).flatMap(g => g.courses).filter(c => c.total > 0);
    return cs.find(c => c.id === state.courses.current) || cs.find(c => c.done < c.total) || null;
  },

  /* ══ 세계 해도 — 유기적 비대칭 대륙 + 중앙 바다 수로(빈 더 넓은 세계 칸 자동 생략) ══ */
  _kmWorldLayout(v) {
    const W = 360, channelY = 152;
    const byId = Object.fromEntries(v.conts.map(c => [c.id, c]));
    const conts = [];
    if (byId.humanities) {
      conts.push({ ...byId.humanities, box: [14, 14, 332, 126], dock: [180, 138], wide: true });
    }
    if (byId.society) {
      conts.push({ ...byId.society, box: [14, 156, 158, 134], dock: [93, 158], wide: false });
    }
    if (byId.tech) {
      conts.push({ ...byId.tech, box: [188, 156, 158, 134], dock: [267, 158], wide: false });
    }
    let nextY = 302;
    if (byId.etc && byId.etc.fieldIds.length > 0) {
      const h = 86;
      conts.push({ ...byId.etc, box: [14, nextY, 332, h], dock: [180, nextY + 2], wide: true, horizon: false });
      nextY += h + 12;
    }
    return { W, channelY, conts, seaY: nextY, height: nextY + 76 };
  },

  /** 현재 항해 중인 슬롯 항로 빠른 도크 — 누르면 해당 대륙·땅·과정으로 즉시 이동 */
  _kmActiveDockHTML(d) {
    const e = s => this._hmEsc(s);
    const kSlots = (d?.delivery_slots || []).filter(s => s.field !== 'english');
    const slotStates = Array.isArray(d?.slot_states) ? d.slot_states : [];
    if (!kSlots.length) return '';

    const kTotal = {};
    kSlots.forEach(s => { kTotal[s.field] = (kTotal[s.field] || 0) + 1; });
    const kSeen = {};

    const pills = kSlots.map((sl, idx) => {
      kSeen[sl.field] = (kSeen[sl.field] || 0) + 1;
      const ord = kTotal[sl.field] > 1 ? ` ${kSeen[sl.field] === 1 ? '①' : '②'}` : '';
      const fObj = (d.fields || []).find(f => f.id === sl.field);
      const st = slotStates[idx] || {};
      const cid = (sl.courseId && sl.courseId !== 'w:mixed')
        ? sl.courseId
        : (st.activeCourseId && st.activeCourseId !== 'w:mixed' ? st.activeCourseId : '');
      const course = cid ? this._kmCourse(cid) : null;
      const fLabel = `${fObj?.label || sl.field}${ord}`;
      if (course) {
        return `<button type="button" class="km-dock-pill" onclick="Mob.kmJumpToCourse('${e(course.id)}')">
          <span class="km-dock-f">${e(fLabel)}</span>
          <b>${e(course.title)}</b>
          <em>${course.done}/${course.total}</em>
        </button>`;
      }
      const fallbackTitle = sl.field === 'wisdom' ? '고전·성어·인사이트 골고루' : '자동 순서';
      return `<button type="button" class="km-dock-pill" onclick="Mob.kmJumpField('${e(sl.field === 'science' || sl.field === 'mech' || sl.field === 'elec' ? 'sci_group' : sl.field)}')">
        <span class="km-dock-f">${e(fLabel)}</span>
        <b>${e(fallbackTitle)}</b>
      </button>`;
    }).join('');

    return `<div class="km-dock" aria-label="현재 항해 중인 항로">
      <div class="km-dock-head">
        <span>현재 항해 중인 길</span>
        <button type="button" class="hm-link km-dock-edit" onclick="Mob.learnTab('list')">내 공부에서 관리</button>
      </div>
      <div class="km-dock-rail">${pills}</div>
    </div>`;
  },

  kmJumpToCourse(courseId) {
    const d = state.courses;
    if (!d || !courseId) return;
    const allLands = this._kmLands(d);
    const hitLand = allLands.find(l => (l.courses || []).some(c => c.id === courseId));
    if (!hitLand) return;
    state.kmQuery = '';
    state.kmCont = hitLand.cont;
    state.kmContField = hitLand.field?.id || '';
    state.kmFilterFields = null;
    state.kmChip = '';
    state.kmLand = hitLand.key;
    this.renderKMap().then(() => {
      const row = document.querySelector(`[data-km-course="${CSS.escape(courseId)}"]`) || el('kmLandDetail');
      row?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    });
  },

  kmOpenSea() {
    const en = state.english;
    if (en && !en.disabledByPrefs && en.item) {
      this.openEnglish?.();
      return;
    }
    this.learnTab('list');
  },

  /** 보물 도감(획득·진행 중인 보물 우선 12개 + 전체 도감 바텀시트) */
  _kmRelicEntries(lands, relics) {
    const gotSet = new Set((relics || []).map(r => r.courseId));
    const activeSet = this._kmActiveCourseIds(state.courses);
    const entries = [];
    for (const l of lands) {
      for (const c of l.courses) {
        if (!c.total || c.isWisdomRoute) continue;
        const r = this._voyage.relicOf(c);
        entries.push({
          ...r,
          courseId: c.id,
          title: c.title,
          landKey: l.key,
          cont: l.cont,
          fieldLabel: l.field?.label || '',
          got: gotSet.has(c.id),
          active: activeSet.has(c.id),
          done: c.done,
          total: c.total,
        });
      }
    }
    entries.sort((a, b) => Number(b.got) - Number(a.got) || Number(b.active) - Number(a.active) || b.done - a.done);
    return entries;
  },

  _kmRelicGalleryHTML(lands, relics) {
    const e = s => this._hmEsc(s);
    const entries = this._kmRelicEntries(lands, relics);
    if (!entries.length) return '';
    const gotCount = entries.filter(x => x.got).length;
    const preview = entries.slice(0, 12);
    return `<div class="km-relic-head">
        <p class="km-sec">보물 도감 <span class="km-relic-cnt">${gotCount} / ${entries.length}개</span></p>
        ${entries.length > 12 ? `<button type="button" class="hm-link km-relic-all" onclick="Mob.kmOpenRelicCodex()">전체 도감 보기</button>` : ''}
      </div>
      <ul class="km-relic-strip">${preview.map(r => `<li>
        <button type="button" class="km-relic-card${r.got ? ' is-got' : (r.active ? ' is-active' : ' is-locked')}" onclick="Mob.kmJumpToCourse('${e(r.courseId)}')" aria-label="${e(r.name)}, ${e(r.title)} ${r.got ? '획득함' : `${r.done}/${r.total}편`}">
          ${this._kmArtSVG('relic', r.glyph, 'km-relic')}
          <b>${e(r.name)}</b>
          <small>${e(r.got ? '획득 완료' : `${r.done}/${r.total}편`)}</small>
        </button></li>`).join('')}</ul>`;
  },

  kmOpenRelicCodex() {
    const d = state.courses;
    if (!d || !this._voyage) return;
    const e = s => this._hmEsc(s);
    const v = this._kmVoyage();
    const openLands = this._kmLands(d).filter(l => !l.soon && l.courses.length);
    const entries = this._kmRelicEntries(openLands, v.relics);
    const gotCount = entries.filter(x => x.got).length;

    const groups = this._kmContinents
      .filter(ct => entries.some(r => r.cont === ct.id))
      .map(ct => {
        const list = entries.filter(r => r.cont === ct.id);
        const cards = list.map(r => `<button type="button" class="km-codex-item${r.got ? ' is-got' : (r.active ? ' is-active' : '')}" onclick="Mob.dyClose();Mob.kmJumpToCourse('${e(r.courseId)}')">
          ${this._kmArtSVG('relic', r.glyph, 'km-relic')}
          <div class="km-codex-txt">
            <b>${e(r.name)}</b>
            <small>${e(r.fieldLabel)} · ${e(r.title)}</small>
          </div>
          <span class="km-codex-st">${r.got ? '획득' : `${r.done}/${r.total}`}</span>
        </button>`).join('');
        return `<section class="km-codex-sec"><h4>${e(ct.label)}</h4><div class="km-codex-list">${cards}</div></section>`;
      }).join('');

    this._dySheet(`
      <p class="rd-kicker">완주 보물 컬렉션</p>
      <h3 class="dy-title">보물 도감 <small style="font-size:14px;font-weight:700;color:var(--text-2)">${gotCount} / ${entries.length}개 획득</small></h3>
      <p class="ms-sub" style="margin-top:4px">각 항로를 끝까지 완주하면 그 길의 상징 보물이 도감에 새겨져요.</p>
      <div class="km-codex-wrap">${groups}</div>
    `, '보물 도감 전체 보기');
  },

  _kmWorldHTML(v, m) {
    const e = s => this._hmEsc(s), J = this._voyage.josa, d = state.courses;
    const L = this._kmWorldLayout(v);
    const byField = Object.fromEntries(v.fields.map(f => [f.id, f]));
    const allLands = this._kmLands(d);
    const openLands = allLands.filter(l => !l.soon && l.courses.length);
    const foundLands = openLands.filter(l => l.courses.some(c => c.done > 0));
    const allCourses = openLands.flatMap(l => l.courses).filter(c => c.total > 0);
    const totalDone = allCourses.reduce((n, c) => n + c.done, 0);
    const bank = Object.values(state.english?.bank || {});
    const masteredEn = bank.filter(b => b.status === 'mastered').length;

    /* 현재 항해 중인 땅(배 위치) */
    const curLand = openLands.find(l => l.courses.some(c => c.id === d.current))
      || foundLands.at(-1) || null;
    const dockOfCont = {};
    let shipXY = null;

    const contSVG = L.conts.map(c => {
      const [x, y, w, h] = c.box, found = c.foundCount > 0;
      const shape = this._kmBlob(c.box, c.id, c.horizon ? 0.025 : 0.045);
      const cLands = allLands.filter(l => l.cont === c.id && !l.soon);
      const cCourses = cLands.flatMap(l => l.courses).filter(cs => cs.total > 0);
      const ended = v.relics.filter(r => r.cont === c.id).length;

      if (c.horizon) {
        return `<g class="km-wc is-horizon" role="button" tabindex="0" aria-label="${e(c.label)}, 곧 새 땅이 떠올라요"
            onclick="Mob.kmOpenCont('${c.id}')" onkeydown="if(event.key==='Enter')Mob.kmOpenCont('${c.id}')">
          <path class="km-wc-shape" d="${shape}"/>
          <text class="km-wc-fog" x="${x + 16}" y="${y + 25}">${e(c.label)} · 곧 새 땅이 떠올라요</text>
        </g>`;
      }

      const gf = c.fieldIds.map(id => byField[id]).find(f => !f.soon) || byField[c.fieldIds[0]];
      const guard = found ? '' : this._kmArtSVG('guardian', gf?.guardian.kind || 'serpent', 'km-guard', [x + w - 62, y + h - 50, 50]);
      const reveal = m?.reveal?.has(c.id);

      /* 대륙 안의 항구 불빛 점 — 미발견 대륙에서도 어떤 분야가 있는지 또렷하게 미리 보여 준다 */
      let beacons = '';
      if (c.wide && cLands.length) {
        const beaconUnits = cLands.length <= 5
          ? cLands.map(l => ({
              label: l.label.replace('유럽사·미국사', '서양사'),
              got: l.courses.reduce((n, cs) => n + cs.done, 0),
              isShip: !!(curLand && curLand.key === l.key),
            }))
          : c.fieldIds.map(fid => {
              const fLands = cLands.filter(l => l.field?.id === fid);
              if (!fLands.length) return null;
              const fObj = d.fields.find(f => f.id === fid);
              return {
                label: (fObj?.label || fid).replace('·디자인', ''),
                got: fLands.reduce((n, l) => n + l.courses.reduce((m, cs) => m + cs.done, 0), 0),
                isShip: !!(curLand && curLand.field?.id === fid),
              };
            }).filter(Boolean);
        const usableW = found ? (w - 44) : (w - 104);
        const span = usableW / Math.max(1, beaconUnits.length);
        beacons = beaconUnits.map((u, idx) => {
          const bx = x + 22 + (idx + 0.5) * span;
          const by = y + 86 + (idx % 2 ? 4 : -4);
          if (u.isShip) {
            shipXY = [bx, by - 14];
            dockOfCont[c.id] = [bx, y + h - 2];
          }
          return `${u.got > 0
            ? `<circle class="km-glow" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="7.5"/><circle class="km-star on" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.8"/>`
            : `<circle class="km-star" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6"/>`}
            <text class="km-harbor-name${u.got > 0 ? ' is-lit' : ''}" x="${bx.toFixed(1)}" y="${(by + 16).toFixed(1)}" text-anchor="middle">${e(u.label)}</text>`;
        }).join('');
      } else if (cLands.length) {
        // 중단 2열 대륙(사회의 대륙 · 과학기술의 대륙)도 분야별 항구 점을 깔끔하게 표기
        const fUnits = c.fieldIds.map(fid => {
          const fLands = cLands.filter(l => l.field?.id === fid);
          if (!fLands.length) return null;
          const fObj = d.fields.find(f => f.id === fid);
          const shortLbl = (fObj?.label || fid).replace('·건축공학', '').replace('·디지털공학', '').replace('기초과학', '과학');
          return {
            label: shortLbl,
            got: fLands.reduce((n, l) => n + l.courses.reduce((m, cs) => m + cs.done, 0), 0),
            isShip: !!(curLand && curLand.field?.id === fid),
          };
        }).filter(Boolean);
        beacons = fUnits.slice(0, 3).map((u, idx) => {
          const bx = x + 24;
          const by = y + 72 + idx * 18;
          if (u.isShip) shipXY = [bx + 54, by - 6];
          return `${u.got > 0
            ? `<circle class="km-glow" cx="${bx}" cy="${by}" r="5.5"/><circle class="km-star on" cx="${bx}" cy="${by}" r="2.4"/>`
            : `<circle class="km-star" cx="${bx}" cy="${by}" r="2.2"/>`}
            <text class="km-harbor-name${u.got > 0 ? ' is-lit' : ''}" x="${bx + 9}" y="${by + 3.5}">${e(u.label)}</text>`;
        }).join('');
      }

      if (!dockOfCont[c.id]) dockOfCont[c.id] = c.dock;
      const status = found
        ? `${cCourses.length}개 항로${ended ? ` · ${ended}개 완주` : ' 탐험 중'}`
        : `${cCourses.length}개 항로 · 눌러서 입항`;
      const padX = c.wide ? 22 : 18;
      const actionTagX = x + w - (c.wide ? 22 : 16);
      const enterTxt = c.wide ? '입항 ›' : '›';

      return `<g class="km-wc${found ? ' is-found' : ''}" role="button" tabindex="0" aria-label="${e(c.label)}, ${e(status)}"
          onclick="Mob.kmOpenCont('${c.id}')" onkeydown="if(event.key==='Enter')Mob.kmOpenCont('${c.id}')">
        ${found ? `<path class="km-wc-coast" d="${shape}"/>` : ''}
        <path class="km-wc-shape" d="${shape}"/>
        ${reveal ? `<path class="km-wc-fogcover" d="${shape}"/>` : ''}
        <text class="km-wc-name" x="${x + padX}" y="${y + 30}">${e(c.label)}</text>
        <text class="km-wc-enter" x="${actionTagX}" y="${y + 29}" text-anchor="end">${enterTxt}</text>
        <text class="km-wc-hint" x="${x + padX}" y="${y + 47}">${e(status)}</text>
        ${beacons}${guard}
      </g>`;
    }).join('');

    /* 대륙 간 점선 항로는 시각적 복잡도를 줄이기 위해 생략(12-10 정리) */
    const route = '';

    const ship = shipXY ? `<g class="km-ship" transform="translate(${shipXY[0].toFixed(1)},${shipXY[1].toFixed(1)})"><path d="M-9,7 H9 L6,12 H-6 Z"/><path class="km-ship-sail" d="M0,-8 V7 M0,-8 L8,4 H0"/></g>` : '';

    /* 언어의 바다 — 만난 표현만큼 반짝임, 익힌 표현은 별 */
    const sy = L.seaY;
    const sparks = bank.slice(0, 90).map((b, i) => {
      const sx = 24 + ((i * 37) % 312), yy = sy + 32 + ((i * 53) % 34);
      return b.status === 'mastered' ? `<circle class="km-glow" cx="${sx}" cy="${yy}" r="3.8"/><circle class="km-star on" cx="${sx}" cy="${yy}" r="1.5"/>` : `<circle class="km-spark" cx="${sx}" cy="${yy}" r="1.3"/>`;
    }).join('');
    const seaStat = bank.length ? `만난 표현 ${bank.length}개${masteredEn ? ` · 익힌 별 ${masteredEn}개` : ''}` : '오늘의 영어를 열면 바다에 표현이 반짝여요';

    const shipField = v.shipField ? byField[v.shipField] : null;
    const shipContLabel = shipField ? v.conts.find(c => c.id === shipField.cont)?.label : '';
    const sum = shipField
      ? `${e(shipContLabel)}에서 항해 중이에요. 대륙을 누르면 안의 길을 고를 수 있어요.`
      : '아직 출항 전이에요. 첫 대륙이나 아래 항로를 골라 보세요.';

    /* 다음 항로 카드 — 괴수의 호기심 질문을 전면 노출 */
    let next = '';
    if (v.next) {
      const nf = byField[v.next.fieldId], nc = this._kmCourse(v.next.courseId);
      const ncont = v.conts.find(c => c.id === nf.cont);
      const song = nf.guardian?.song || `${nf.label} 첫 편이면 닿아요.`;
      next = `<div class="km-next">
          <p class="km-next-kicker">가장 가까운 미지의 땅 · ${e(ncont.label)}</p>
          <p class="km-next-q"><span class="hl-mark">“${e(song)}”</span></p>
          <p class="km-next-s">${e(nf.label)} · ${e(nc?.title || '')} (${nc?.total || 0}편) — 첫 편이면 이 바다에 닿아요.</p>
          <div class="km-next-row"><button type="button" class="km-next-btn" onclick="Mob.kmWalk('${v.next.courseId}', this)">이 항로로 가기</button>
          <button type="button" class="hm-link" onclick="Mob.kmOpenGuardian('${nf.id}')">${e(nf.guardian.name)} 만나 보기</button></div>
        </div>`;
    }

    const log = v.journal.length
      ? `<ol class="km-log">${v.journal.slice(0, 3).map(j => `<li><b>${this._kmMD(j.date)}</b><span>${e(j.text)}</span></li>`).join('')}</ol>
         ${v.journal.length > 3 ? '<button type="button" class="hm-link" onclick="Mob.kmJournal()">항해 일지 모두 보기</button>' : ''}`
      : '<p class="km-log-empty">첫 편을 읽는 날부터 항해 일지가 쌓여요.</p>';

    return `<div class="km">
      ${m?.banner ? `<div class="km-moment" role="status">${m.banner}</div>` : ''}
      <div class="km-head">
        <p class="km-sum">지식의 바다</p>
        <p class="km-sub">${sum}</p>
      </div>
      <dl class="km-stats" aria-label="항해 현황">
        <div><dd>${foundLands.length}<small>/${openLands.length}</small></dd><dt>밝힌 땅</dt></div>
        <div><dd>${totalDone}</dd><dt>읽은 편</dt></div>
        <div><dd>${v.relics.length}<small>/${allCourses.filter(c => !c.isWisdomRoute).length}</small></dd><dt>보물</dt></div>
        <div><dd>${masteredEn || bank.length}</dd><dt>${masteredEn ? '익힌 영어' : '만난 영어'}</dt></div>
      </dl>
      ${this._kmActiveDockHTML(d)}
      <svg class="km-svg" viewBox="0 0 ${L.W} ${L.height}" role="img" aria-label="지식의 바다 해도">
        <defs>
          <pattern id="kmFog" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="km-fog-bg"/><circle cx="2" cy="2" r=".8" class="km-fog-dot"/></pattern>
          <pattern id="kmGrid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" class="km-grid"/></pattern>
        </defs>
        <rect width="${L.W}" height="${L.height}" class="km-sea"/><rect width="${L.W}" height="${L.height}" fill="url(#kmGrid)"/>
        <rect x="6" y="6" width="${L.W - 12}" height="${L.height - 12}" rx="12" class="km-chart-frame"/>
        ${contSVG}${route}${ship}
        <g class="km-sea-zone" role="button" tabindex="0" aria-label="언어의 바다, ${e(seaStat)}" onclick="Mob.kmOpenSea()" onkeydown="if(event.key==='Enter')Mob.kmOpenSea()">
          <rect x="14" y="${sy - 2}" width="296" height="70" rx="10" fill="transparent"/>
          <text class="km-title sea" x="22" y="${sy + 16}">언어의 바다</text>
          <path class="km-wave" d="M112 ${sy + 12} q12 -4 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/>
          ${sparks}
          <text class="km-sea-stat" x="22" y="${sy + 60}">${e(seaStat)}</text>
        </g>
        <g class="km-compass" transform="translate(${L.W - 26},${L.height - 24})">
          <circle r="11"/>
          <path d="M0,-14 L3.2,0 L0,14 L-3.2,0 Z"/>
          <path d="M-11,0 H11" stroke-width=".8"/>
          <text x="0" y="-16" text-anchor="middle" class="km-compass-n">N</text>
        </g>
      </svg>
      ${next}
      ${this._kmRelicGalleryHTML(openLands, v.relics)}
      <p class="km-sec">항해 일지</p>
      ${log}
      <button type="button" class="hm-link km-tl" onclick="Mob.kmTimeline()">역사를 연표로 자세히 보기</button>
    </div>`;
  },

  /* ── 발견의 순간 — 이 기기에서 아직 못 본 발견·물러남이 있으면 한 번 ── */
  _kmSeenRead() { try { return JSON.parse(localStorage.getItem('km-seen') || 'null'); } catch { return null; } },
  _kmSeenSave(v) {
    try { localStorage.setItem('km-seen', JSON.stringify({ found: v.fields.filter(f => f.found).map(f => f.id), retreat: v.fields.filter(f => f.retreat).map(f => f.id) })); } catch {}
  },
  _kmMoment(v) {
    const seen = this._kmSeenRead();
    if (!seen) { this._kmSeenSave(v); return null; }   /* 처음 여는 기기 — 이미 있는 발견은 조용히 '봤음' */
    const e = s => this._hmEsc(s), J = this._voyage.josa;
    const newF = v.fields.filter(f => f.found && !(seen.found || []).includes(f.id));
    const newR = v.fields.filter(f => f.retreat && !(seen.retreat || []).includes(f.id));
    if (!newF.length && !newR.length) return null;
    const lines = [];
    newF.forEach(f => lines.push(`<b>새 땅을 발견했어요</b><small>${e(v.conts.find(c => c.id === f.cont)?.label || '')}, ${e(f.label)}</small>`));
    newR.forEach(f => {
      const r = v.relics.filter(x => x.fieldId === f.id).sort((a, b) => a.date.localeCompare(b.date))[0];
      lines.push(`<b>${e(f.guardian.name)}${J(f.guardian.name, '이', '가')} 물러났어요</b><small>${r ? `${e(r.name)}${J(r.name, '을', '를')} 얻었어요` : ''}</small>`);
    });
    return { reveal: new Set(newF.map(f => f.cont)), banner: lines.join('') };
  },

  /* ══ 대륙 화면 — 대륙 내 분야 탭 필터 + 땅 카드 격자 + 수첩 과정 카드 목록 ══ */
  kmOpenCont(id) {
    state.kmCont = id;
    state.kmLand = null;
    state.kmChip = '';
    state.kmFilterFields = null;
    state.kmContField = '';
    this.renderKMap();
    el('kmapNative')?.scrollIntoView?.({ block: 'start' });
  },
  kmCloseCont() {
    state.kmCont = null;
    state.kmLand = null;
    state.kmChip = 'all';
    state.kmFilterFields = null;
    state.kmContField = '';
    this.renderKMap();
  },
  kmSetContField(fid) {
    state.kmContField = fid;
    state.kmLand = null;
    this.renderKMap();
  },
  kmSelectLand(key) {
    state.kmLand = key;
    this.renderKMap().then(() => {
      const det = el('kmLandDetail');
      if (det) {
        const rect = det.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.72) {
          det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  },

  /* 땅 목록 — 분야에 갈래가 여럿이면 갈래마다 땅 하나 */
  _kmLands(d, contId) {
    const lands = [];
    for (const f of d.fields) {
      if (this._kmLanguage.includes(f.id)) continue;
      const cont = (this._kmContinents.find(c => c.fields.includes(f.id)) || this._kmContinents.at(-1)).id;
      if (contId && cont !== contId) continue;
      const groups = (f.groups || []).filter(g => g.courses.length);
      if (!groups.length) { lands.push({ key: f.id, label: f.label, field: f, cont, courses: [], soon: true, first: true }); continue; }
      if (groups.length === 1) lands.push({ key: f.id, label: f.label, field: f, cont, courses: groups[0].courses, first: true });
      else groups.forEach((g, i) => lands.push({ key: `${f.id}:${g.id}`, label: g.label, sub: f.label, field: f, cont, courses: g.courses, first: i === 0 }));
    }
    return lands;
  },

  /** 과정 리스트 HTML — 대륙 화면 하단 및 땅 시트 공용 */
  _kmCoursesHTML(l) {
    const d = state.courses, e = s => this._hmEsc(s);
    const activeSet = this._kmActiveCourseIds(d);
    if (l.soon) return `<p class="hm-quiet">${e(l.field?.desc || '')} 이 땅은 곧 열려요. 차근차근 길을 내고 있어요.</p>`;
    if (!l.courses.length) return '<p class="hm-quiet">아직 이 땅에 난 길이 없어요.</p>';
    return `<ul class="km-list">${l.courses.map(c => {
      const ag = c.again, n = ag ? ag.done : c.done, mark = x => (ag ? x.re : x.got);
      const relic = this._voyage.relicOf(c);
      const gotRelic = !c.isWisdomRoute && c.total > 0 && c.done === c.total;
      const isCur = activeSet.has(c.id);
      const foot = ag ? `<p class="km-now">다시 읽는 중이에요${ag.next ? `, 다음 편 ${e(ag.next)}` : ''}</p>`
        : isCur ? '<p class="km-now">지금 걷는 길이에요</p>'
        : gotRelic ? `<p class="km-now">다 읽은 길이에요</p><button type="button" class="rd-save" onclick="Mob.kmWalk('${c.id}', this, true)">처음부터 다시 읽기</button>`
        : `<button type="button" class="rd-save" onclick="Mob.kmWalk('${c.id}', this)">이 길 걷기</button>`;
      const guard = gotRelic ? `<button type="button" class="hm-link km-guard-btn" onclick="Mob.encyGuardOpen('${c.id}')">${c.answer ? '내 답 보기' : '수문장 앞에 서기'}</button>` : '';
      const diagCount = this.diagramCourseCount?.(c.id) || 0;
      const diagBtn = diagCount ? `<button type="button" class="hm-link km-diag-btn" onclick="Mob.diagramPreview('${c.id}')">도식 · 원화 보기 (${diagCount}편)</button>` : '';
      const previewItems = Array.isArray(c.items) ? c.items.slice(0, 30) : [];
      const epList = previewItems.length
        ? `<details class="km-ep-list"><summary>수록 편 보기 (${c.items.length}편)</summary><ul>${previewItems.map((x, i) => `<li><button type="button" class="km-ep-btn" data-ep-id="${e(x.id)}" onclick="Mob.encyReadOriginal('${e(x.id)}')"><span>${i + 1}</span><b>${e(x.title)}${x.got ? ' · 읽음' : ''}</b></button></li>`).join('')}${c.items.length > 30 ? `<li class="ms-ep-more">외 ${c.items.length - 30}편이 더 있어요</li>` : ''}</ul></details>`
        : '';
      const meter = (!c.items || c.items.length > 32)
        ? `<div class="ms-bar" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${c.total}"><i style="width:${c.total > 0 ? Math.min(100, Math.round((n / c.total) * 100)) : 0}%"></i></div>`
        : `<ol class="ms-ticks" aria-label="${c.total}편 중 ${n}편 읽음">${c.items.map((x, i) => `<li class="${mark(x) ? 'is-got' : ''}${!mark(x) && i === n ? ' is-next' : ''}"></li>`).join('')}</ol>`;
      const leadEp = (ag ? ag.next : (n > 0 ? c.next : c.items?.[0]?.title)) || '';
      const leadLine = leadEp && !gotRelic
        ? `<p class="km-ep-lead"><span>${n > 0 ? '다음 편' : '첫 편'}</span> ${e(leadEp)}</p>`
        : '';
      return `<li class="km-row km-course-card${isCur ? ' is-cur' : ''}" data-km-course="${e(c.id)}">
        <div class="km-row-top">
          <b>${e(c.title)}</b>
          <span class="km-row-cnt">${diagCount ? `<em class="km-diag-pill">도식 ${diagCount}</em>` : ''}${n} / ${c.total}편</span>
        </div>
        ${meter}
        ${c.desc ? `<p class="ms-sub">${e(c.desc)}</p>` : ''}
        ${leadLine}
        <div class="km-row-foot">
          <span class="km-relic-pill${gotRelic ? ' is-got' : ''}">${this._kmArtSVG('relic', relic.glyph, 'km-relic-sm')}${e(relic.name)}</span>
          <div class="km-row-cta">${foot}</div>
        </div>
        ${(guard || diagBtn) ? `<div class="km-row-guard">${guard}${diagBtn}</div>` : ''}
        ${epList}
      </li>`;
    }).join('')}</ul>`;
  },

  _kmContHTML(v, contId) {
    const e = s => this._hmEsc(s), d = state.courses;
    const c = v.conts.find(x => x.id === contId); if (!c) { state.kmCont = null; return this._kmWorldHTML(v, null); }
    const byField = Object.fromEntries(v.fields.map(f => [f.id, f]));
    const activeSet = this._kmActiveCourseIds(d);
    const allContLands = this._kmLands(d, contId);
    const filterFields = Array.isArray(state.kmFilterFields) && state.kmFilterFields.length ? state.kmFilterFields : null;

    let baseLands = allContLands;
    if (filterFields) {
      const filtered = allContLands.filter(l => filterFields.includes(l.field?.id));
      if (filtered.length) baseLands = filtered;
    }

    /* 대륙 안에 여러 분야가 있고 땅이 5개 이상이면 분야 서브탭을 제공해 화면 스크롤 밀림 방지 */
    const distinctFields = [];
    baseLands.forEach(l => {
      if (l.field && !distinctFields.some(f => f.id === l.field.id)) {
        distinctFields.push(l.field);
      }
    });

    let subFieldBar = '';
    let lands = baseLands;
    if (distinctFields.length >= 2 && baseLands.length > 4) {
      let curSubField = state.kmContField;
      if (!curSubField) {
        const activeField = baseLands.find(l => l.courses.some(cs => activeSet.has(cs.id)))?.field?.id;
        curSubField = activeField || distinctFields[0].id;
        state.kmContField = curSubField;
      }
      if (curSubField !== 'ALL' && distinctFields.some(f => f.id === curSubField)) {
        lands = baseLands.filter(l => l.field?.id === curSubField);
      }
      subFieldBar = `<div class="km-cfields" role="tablist" aria-label="대륙 내 분야 선택">
        ${distinctFields.map(f => {
          const cnt = baseLands.filter(l => l.field?.id === f.id).length;
          const on = curSubField === f.id;
          return `<button type="button" role="tab" class="km-cfield-btn${on ? ' is-on' : ''}" aria-selected="${on}" onclick="Mob.kmSetContField('${e(f.id)}')">${e(f.label)} <small>${cnt}</small></button>`;
        }).join('')}
        <button type="button" role="tab" class="km-cfield-btn${curSubField === 'ALL' ? ' is-on' : ''}" aria-selected="${curSubField === 'ALL'}" onclick="Mob.kmSetContField('ALL')">전체 <small>${baseLands.length}</small></button>
      </div>`;
    }

    state.kmLands = Object.fromEntries(lands.map(l => [l.key, l]));

    /* 기본 선택 땅: 현재 걷는 길이 있는 땅 → 읽은 기록이 있는 첫 땅 → 첫 땅 */
    let activeKey = state.kmLand && state.kmLands[state.kmLand] ? state.kmLand : null;
    if (!activeKey && lands.length) {
      const curL = lands.find(l => l.courses.some(cs => activeSet.has(cs.id)))
        || lands.find(l => l.courses.some(cs => cs.done > 0))
        || lands[0];
      activeKey = curL.key;
      state.kmLand = activeKey;
    }
    const activeLand = activeKey ? state.kmLands[activeKey] : null;

    const openLands = baseLands.filter(l => !l.soon);
    const foundLandCount = openLands.filter(l => l.courses.some(cs => cs.done > 0)).length;
    const allCourses = openLands.flatMap(l => l.courses).filter(cs => cs.total > 0);
    const ended = allCourses.filter(cs => !cs.isWisdomRoute && cs.done === cs.total).length;

    const headTitle = filterFields && filterFields.length === 1
      ? (d.fields.find(f => f.id === filterFields[0])?.label || c.label)
      : c.label;
    const sub = openLands.length
      ? `땅 ${openLands.length}곳 중 ${foundLandCount}곳 발견${allCourses.length ? ` · 길 ${allCourses.length}개${ended ? ` 중 ${ended}개 완주` : ''}` : ''}`
      : '아직 이 바다엔 땅이 없어요. 곧 새 땅이 떠오를 거예요.';

    /* 깔끔한 수첩형 땅 카드 격자 */
    const landCards = lands.map(l => {
      const got = l.courses.reduce((n, cs) => n + cs.done, 0);
      const all = l.courses.reduce((n, cs) => n + cs.total, 0);
      const explored = !l.soon && got > 0;
      const doneAll = !l.soon && !l.field?.isWisdomPool && all > 0 && got === all;
      const isCur = l.courses.some(cs => activeSet.has(cs.id));
      const isSel = l.key === activeKey;
      const pct = all > 0 ? Math.min(100, Math.round((got / all) * 100)) : 0;
      const tag = isCur ? '<span class="km-lc-tag is-cur">항해 중</span>'
        : doneAll ? '<span class="km-lc-tag is-done">완주</span>'
        : l.soon ? '<span class="km-lc-tag">준비 중</span>' : '';
      const meta = l.soon ? '곧 열려요'
        : explored ? `${got} / ${all}편`
        : `${l.courses.length}개 길`;

      return `<button type="button" class="km-land-card${explored ? ' is-explored' : ''}${l.soon ? ' is-soon' : ''}${isSel ? ' is-selected' : ''}${isCur ? ' is-cur' : ''}" aria-pressed="${isSel}" onclick="Mob.kmSelectLand('${l.key}')">
        <span class="km-lc-top"><b>${e(l.label)}</b>${tag}</span>
        <span class="km-lc-meta">${e(l.sub && state.kmContField === 'ALL' ? `${l.sub} · ${meta}` : meta)}</span>
        <span class="km-lc-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </button>`;
    }).join('');

    let detailHTML = '';
    if (activeLand) {
      const vf = byField[activeLand.field.id];
      const got = activeLand.courses.reduce((n, cs) => n + cs.done, 0);
      const all = activeLand.courses.reduce((n, cs) => n + cs.total, 0);
      detailHTML = `<section class="km-land-detail" id="kmLandDetail" aria-label="${e(activeLand.label)} 과정 목록">
        <div class="km-land-detail-head">
          <div>
            <p class="rd-kicker">${e(activeLand.sub || activeLand.field?.label || '')}</p>
            <h3 class="km-land-detail-title">${e(activeLand.label)} <span>${got} / ${all}편</span></h3>
          </div>
          ${vf && !vf.retreat ? `<button type="button" class="km-guard-chip" onclick="Mob.kmOpenGuardian('${vf.id}')">${e(vf.guardian.name)}</button>` : ''}
        </div>
        ${this._kmCoursesHTML(activeLand)}
      </section>`;
    }

    return `<div class="km km-cont-view">
      <div class="km-cont-bar">
        <button type="button" class="km-back-pill" onclick="Mob.kmCloseCont()">← 세계 해도로</button>
        <div style="display:flex;align-items:center;gap:10px">
          ${filterFields ? `<button type="button" class="hm-link km-tl-inline" onclick="Mob.kmOpenCont('${c.id}')">${e(c.label)} 전체</button>` : ''}
          ${(!filterFields || filterFields.includes('history')) && c.fieldIds.includes('history') ? '<button type="button" class="hm-link km-tl-inline" onclick="Mob.kmTimeline()">역사 연표</button>' : ''}
        </div>
      </div>
      <div class="km-head">
        <p class="km-sum">${e(headTitle)}</p>
        <p class="km-sub">${sub}</p>
      </div>
      ${subFieldBar}
      ${lands.length ? `<div class="km-land-grid${lands.length === 1 ? ' is-single' : ''}" role="group" aria-label="${e(headTitle)} 땅 선택">${landCards}</div>` : ''}
      ${detailHTML}
    </div>`;
  },

  /** 괴수를 누르면 — 노래 한 줄과 첫 길(문제 없음) */
  kmOpenGuardian(fieldId) {
    const d = state.courses; if (!d) return;
    const e = s => this._hmEsc(s), J = this._voyage.josa;
    const v = this._kmVoyage(), vf = v.fields.find(f => f.id === fieldId); if (!vf) return;
    const cont = v.conts.find(c => c.id === vf.cont), g = vf.guardian;
    let foot;
    if (vf.soon) foot = '<p class="hm-quiet">곧 항로가 열려요. 차근차근 길을 내고 있어요.</p>';
    else if (vf.found) {
      const oc = this._kmOpenCourse(fieldId), rr = oc ? this._voyage.relicOf(oc) : null;
      foot = oc ? `<p class="km-g-p">지금 '${e(oc.title)}' 길에서 ${oc.total - oc.done}편 남았어요. 끝까지 읽으면 ${e(g.name)}${J(g.name, '이', '가')} 물러나고 ${e(rr.name)}${J(rr.name, '을', '를')} 얻어요.</p>` : '';
    } else {
      const fc = this._kmCourse(vf.firstCourse), rr = fc ? this._voyage.relicOf(fc) : null;
      foot = fc ? `<p class="km-g-p">첫 길: ${e(fc.title)} (${fc.total}편)</p>
        <p class="km-g-p">이 길을 끝까지 읽으면 ${e(g.name)}${J(g.name, '이', '가')} 물러나고 ${e(rr.name)}${J(rr.name, '을', '를')} 얻어요.</p>
        <button type="button" class="km-next-btn" onclick="Mob.kmWalk('${fc.id}', this)">이 항로로 가기</button>` : '';
    }
    this._dySheet(`<p class="rd-kicker">${e(cont?.label || '')}, ${e(vf.label)}${J(vf.label, '을', '를')} 지키는</p>
      <h3 class="dy-title">${e(g.name)}</h3>
      ${this._kmArtSVG('guardian', g.kind, 'km-g-art')}
      ${g.song ? `<p class="km-g-song"><span class="hl-mark">${e(g.song)}</span></p>` : ''}
      ${foot}`, `${g.name} 안내`);
  },

  /** 항해 일지 모두 보기 */
  kmJournal() {
    const e = s => this._hmEsc(s), v = this._kmVoyage();
    this._dySheet(`<h3 class="dy-title">항해 일지</h3>
      <ol class="km-log">${v.journal.map(j => `<li><b>${this._kmMD(j.date)}</b><span>${e(j.text)}</span></li>`).join('')}</ol>`, '항해 일지');
  },

  /** 땅을 누르면 — 그 안의 과정(진행·눈금·이 길 걷기). 내 공부·보물 도감에서도 바로 호출 가능 */
  kmOpenLand(key) {
    const d = state.courses; if (!d) return;
    const l = state.kmLands?.[key] || this._kmLands(d).find(x => x.key === key);
    if (!l) return;
    const e = s => this._hmEsc(s);
    this._dySheet(`<p class="rd-kicker">${e(l.sub || l.field?.label || '')}</p><h3 class="dy-title">${e(l.label)}</h3>
      ${this._kmCoursesHTML(l)}
      ${l.field?.id === 'history' ? '<button type="button" class="hm-link" onclick="Mob.dyClose();Mob.learnTab(\'map\');Mob.kmTimeline()">이 시대를 연표로 보기</button>' : ''}`, l.label);
  },

  /** 이 길 걷기 / 처음부터 다시 읽기 — 다중 슬롯 지능형 배정(1슬롯 즉시 / 2슬롯 선택 / 미편성 시 추가·교체) */
  async kmWalk(id, btn, reread = false, extra = {}) {
    const d = state.courses;
    const fieldId = extra.fieldId || this._kmFieldOfCourse(id);
    const slots = Array.isArray(d?.delivery_slots) ? d.delivery_slots : [];
    const kSlots = slots.filter(s => s.field !== 'english');
    const slotStates = Array.isArray(d?.slot_states) ? d.slot_states : [];
    const hasExplicitAction = Number.isInteger(extra.knowledgeSlotIndex)
      || extra.addSlotIfMissing
      || Number.isInteger(extra.replaceKnowledgeSlotIndex);

    if (d && fieldId && !hasExplicitAction) {
      const matchingK = [];
      kSlots.forEach((s, idx) => { if (s.field === fieldId) matchingK.push(idx); });
      const e = s => this._hmEsc(s);
      const courseObj = this._kmCourse(id);
      const courseTitle = courseObj?.title || id;
      const fObj = d.fields.find(f => f.id === fieldId);
      const fieldLabel = fObj?.label || fieldId;

      const describeKSlot = kIdx => {
        const sl = kSlots[kIdx];
        const sfObj = d.fields.find(f => f.id === sl.field);
        const sameCnt = kSlots.filter(x => x.field === sl.field).length;
        const ord = kSlots.slice(0, kIdx + 1).filter(x => x.field === sl.field).length;
        const badge = `${sfObj?.label || sl.field}${sameCnt > 1 ? ` ${ord === 1 ? '①' : '②'}` : ''}`;
        const st = slotStates[kIdx] || {};
        const curC = sl.courseId ? this._kmCourse(sl.courseId) : (st.activeCourseId ? this._kmCourse(st.activeCourseId) : null);
        const curDesc = sl.field === 'wisdom' && (!sl.courseId || sl.courseId === 'w:mixed')
          ? '고전 · 성어 · 인사이트 골고루'
          : (curC?.title || (sl.courseId ? sl.courseId : '자동 순서'));
        return { badge, curDesc };
      };

      // 1) 같은 분야 슬롯이 2개일 때: ① / ② 어느 슬롯에 배정할지 1탭 선택
      if (matchingK.length >= 2) {
        const optsHTML = matchingK.map(kIdx => {
          const info = describeKSlot(kIdx);
          return `<button type="button" class="ms-rt-opt" onclick="Mob.kmWalk('${e(id)}', this, ${!!reread}, { fieldId: '${e(fieldId)}', knowledgeSlotIndex: ${kIdx} })">
            <div class="ms-rt-top"><b>${e(info.badge)}에 배정하기</b><span class="ms-rt-cnt">선택</span></div>
            <small>현재: ${e(info.curDesc)}</small>
          </button>`;
        }).join('');
        this._dySheet(`
          <p class="rd-kicker">${e(fieldLabel)} 슬롯이 2개 열려 있어요</p>
          <h3 class="dy-title">어느 슬롯에서 ‘${e(courseTitle)}’ 길을 걸을까요?</h3>
          <div class="ms-rt-list">${optsHTML}</div>
        `, '슬롯 선택');
        return;
      }

      // 2) 현재 편성에 없는 분야일 때: 5편 미만이면 +1편 추가 시작, 5/5 꽉 찼으면 기존 슬롯 교체 선택
      if (matchingK.length === 0) {
        const canAdd = slots.length < 5;
        const addBtn = canAdd
          ? `<button type="button" class="ms-rt-opt is-on" onclick="Mob.kmWalk('${e(id)}', this, ${!!reread}, { fieldId: '${e(fieldId)}', addSlotIfMissing: true })">
              <div class="ms-rt-top"><b>오늘 편성에 ‘${e(fieldLabel)}’ 1편 추가하고 시작</b><span class="ms-rt-tag">추천 · ${slots.length + 1}/5편</span></div>
              <small>기존 편성은 그대로 두고 하루 1편을 더해 바로 시작해요.</small>
            </button>`
          : '';
        const replaceList = kSlots.map((sl, kIdx) => {
          const info = describeKSlot(kIdx);
          return `<button type="button" class="ms-rt-opt" onclick="Mob.kmWalk('${e(id)}', this, ${!!reread}, { fieldId: '${e(fieldId)}', replaceKnowledgeSlotIndex: ${kIdx} })">
            <div class="ms-rt-top"><b>${e(info.badge)} 슬롯을 ‘${e(fieldLabel)}’로 바꾸기</b><span class="ms-rt-cnt">교체</span></div>
            <small>기존: ${e(info.curDesc)}</small>
          </button>`;
        }).join('');
        this._dySheet(`
          <p class="rd-kicker">${canAdd ? `현재 편성(${slots.length}/5편)에 없는 분야예요` : '하루 최대 5편이 모두 차 있어요'}</p>
          <h3 class="dy-title">‘${e(courseTitle)}’ 길을 어떻게 시작할까요?</h3>
          <div class="ms-rt-wrap">
            ${addBtn ? `<div class="ms-rt-list">${addBtn}</div>` : ''}
            ${replaceList ? `<div class="ms-rt-group"><p class="ms-rt-glbl">기존 지식 슬롯과 교체하기</p><div class="ms-rt-list">${replaceList}</div></div>` : ''}
          </div>
        `, '편성 추가 또는 교체');
        return;
      }

      // 3) 매칭 슬롯이 정확히 1개면 즉시 해당 슬롯에 배정
      extra = { ...extra, fieldId, knowledgeSlotIndex: matchingK[0] };
    }

    const ok = await this._selectCourse(id, btn, { reread, ...extra });
    if (!ok) return;
    if (!el('dySheet')?.hidden) this.dyClose();
    await this.renderKMap();
  },

  /** 옛 역사 연표(앱 속 보기)로 바꿔 보기 */
  kmTimeline(show = true) {
    const tl = el('kmapTimeline'), nat = el('kmapNative'); if (!tl || !nat) return;
    tl.hidden = !show; nat.hidden = show;
    el('viewCourses')?.classList.toggle('is-tl', show);
    if (show) this._embedLoad('kmapTimeline');
  },
});
