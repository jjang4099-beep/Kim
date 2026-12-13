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

  /* ══ 세계 해도 — 유기적 비대칭 대륙 + 중앙 바다 수로(항로 겹침 차단) ══ */
  _kmWorldLayout(v) {
    const W = 360, channelY = 152;
    const byId = Object.fromEntries(v.conts.map(c => [c.id, c]));
    const conts = [];
    if (byId.humanities) {
      conts.push({ ...byId.humanities, box: [14, 14, 332, 122], dock: [180, 134], wide: true });
    }
    if (byId.society) {
      conts.push({ ...byId.society, box: [14, 168, 158, 132], dock: [93, 170], wide: false });
    }
    if (byId.tech) {
      conts.push({ ...byId.tech, box: [188, 168, 158, 132], dock: [267, 170], wide: false });
    }
    let nextY = 314;
    if (byId.etc) {
      const hasAny = byId.etc.fieldIds.length > 0;
      const h = hasAny ? 88 : 42;
      conts.push({ ...byId.etc, box: [14, nextY, 332, h], dock: [180, nextY + 2], wide: true, horizon: !hasAny });
      nextY += h + 14;
    }
    return { W, channelY, conts, seaY: nextY, height: nextY + 76 };
  },

  /** 보물 도감(획득한 보물 먼저 + 아직 못 얻은 보물은 흐린 점선 윤곽) */
  _kmRelicGalleryHTML(lands, relics) {
    const e = s => this._hmEsc(s);
    const gotSet = new Set(relics.map(r => r.courseId));
    const entries = [];
    for (const l of lands) {
      for (const c of l.courses) {
        if (!c.total) continue;
        const r = this._voyage.relicOf(c);
        entries.push({ ...r, courseId: c.id, title: c.title, landKey: l.key, got: gotSet.has(c.id), done: c.done, total: c.total });
      }
    }
    entries.sort((a, b) => Number(b.got) - Number(a.got) || b.done - a.done);
    if (!entries.length) return '';
    return `<div class="km-relic-head"><p class="km-sec">보물 도감</p><span class="km-relic-cnt">${relics.length} / ${entries.length}개</span></div>
      <ul class="km-relic-strip">${entries.map(r => `<li>
        <button type="button" class="km-relic-card${r.got ? ' is-got' : ' is-locked'}" onclick="Mob.kmOpenLand('${r.landKey}')" aria-label="${e(r.name)}, ${e(r.title)} ${r.got ? '획득함' : `${r.done}/${r.total}편`}">
          ${this._kmArtSVG('relic', r.glyph, 'km-relic')}
          <b>${e(r.name)}</b>
          <small>${e(r.title)}</small>
        </button></li>`).join('')}</ul>`;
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
      const guard = found ? '' : this._kmArtSVG('guardian', gf?.guardian.kind || 'serpent', 'km-guard', [x + w - 64, y + h - 52, 54]);
      const reveal = m?.reveal?.has(c.id);

      /* 대륙 안의 땅 불빛 점 — 땅이 많을 때(6개 이상)는 분야 단위로 묶어 지명 글자 겹침을 원천 차단 */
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
        const usableW = found ? (w - 48) : (w - 108);
        const span = usableW / Math.max(1, beaconUnits.length);
        beacons = beaconUnits.map((u, idx) => {
          const bx = x + 24 + (idx + 0.5) * span;
          const by = y + 84 + (idx % 2 ? 4 : -4);
          if (u.isShip) {
            shipXY = [bx, by - 14];
            dockOfCont[c.id] = [bx, y + h - 2];
          }
          return `${u.got > 0
            ? `<circle class="km-glow" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="7"/><circle class="km-star on" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6"/>`
            : `<circle class="km-star" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.2"/>`}
            <text class="km-harbor-name${u.got > 0 ? ' is-lit' : ''}" x="${bx.toFixed(1)}" y="${(by + 16).toFixed(1)}" text-anchor="middle">${e(u.label)}</text>`;
        }).join('');
      } else if (found && cLands.length) {
        const bx = x + 28, by = y + h - 28;
        if (curLand && curLand.cont === c.id) shipXY = [bx + 18, by - 8];
        beacons = `<circle class="km-glow" cx="${bx}" cy="${by}" r="6"/><circle class="km-star on" cx="${bx}" cy="${by}" r="2.4"/>
          <text class="km-harbor-name is-lit" x="${bx + 10}" y="${by + 4}">${e(cLands.map(l => l.label.replace(' 기초', '')).slice(0, 2).join(' · '))}</text>`;
      }

      if (!dockOfCont[c.id]) dockOfCont[c.id] = c.dock;
      const rawHint = cLands
        .map(l => l.label.replace(' 기초', '').replace('과 비교', ''))
        .slice(0, c.wide ? 3 : 2)
        .join(' · ');
      const maxHintLen = c.wide ? 26 : 12;
      const hintNames = rawHint.length > maxHintLen ? `${rawHint.slice(0, maxHintLen - 1)}…` : rawHint;
      const status = found
        ? `${this._kmMD(c.found)} 발견 · ${cCourses.length}개 길${ended ? ` 중 ${ended}개 끝` : ''}`
        : `${cCourses.length ? `${cCourses.length}개 길 · ` : ''}미지의 땅`;

      return `<g class="km-wc${found ? ' is-found' : ''}" role="button" tabindex="0" aria-label="${e(c.label)}, ${e(hintNames || status)}"
          onclick="Mob.kmOpenCont('${c.id}')" onkeydown="if(event.key==='Enter')Mob.kmOpenCont('${c.id}')">
        <path class="km-wc-shape" d="${shape}"/>
        ${reveal ? `<path class="km-wc-fogcover" d="${shape}"/>` : ''}
        <text class="km-wc-name" x="${x + 22}" y="${y + 31}">${e(c.label)}</text>
        <text class="km-wc-hint" x="${x + 22}" y="${y + 48}">${e(found ? status : (hintNames || '곧 열려요'))}</text>
        ${!found ? `<text class="km-wc-fog" x="${x + 22}" y="${y + 64}">${e(status)}</text>` : ''}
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
        <div><dd>${v.relics.length}<small>/${allCourses.length}</small></dd><dt>보물</dt></div>
        <div><dd>${masteredEn || bank.length}</dd><dt>${masteredEn ? '익힌 영어' : '만난 영어'}</dt></div>
      </dl>
      <svg class="km-svg" viewBox="0 0 ${L.W} ${L.height}" role="img" aria-label="지식의 바다 해도">
        <defs>
          <pattern id="kmFog" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="km-fog-bg"/><circle cx="2" cy="2" r=".8" class="km-fog-dot"/></pattern>
          <pattern id="kmGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" class="km-grid"/></pattern>
        </defs>
        <rect width="${L.W}" height="${L.height}" class="km-sea"/><rect width="${L.W}" height="${L.height}" fill="url(#kmGrid)"/>
        ${contSVG}${route}${ship}
        <text class="km-title sea" x="20" y="${sy + 15}">언어의 바다</text>
        <path class="km-wave" d="M116 ${sy + 11} q14 -5 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"/>
        ${sparks}
        <text class="km-sea-stat" x="20" y="${sy + 66}">${e(seaStat)}</text>
        <g class="km-compass" transform="translate(${L.W - 22},${L.height - 20})"><circle r="10"/><path d="M0,-14 L3,0 L0,14 L-3,0 Z"/></g>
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

  /* ══ 대륙 화면 — 상단 컴팩트 섬 지도(SVG) + 하단 HTML 수첩 과정 목록 ══ */
  kmOpenCont(id) {
    state.kmCont = id;
    state.kmLand = null;
    state.kmChip = '';
    state.kmFilterFields = null;
    this.renderKMap();
    el('kmapNative')?.scrollIntoView?.({ block: 'start' });
  },
  kmCloseCont() {
    state.kmCont = null;
    state.kmLand = null;
    state.kmChip = 'all';
    state.kmFilterFields = null;
    this.renderKMap();
  },
  kmSelectLand(key) {
    state.kmLand = key;
    this.renderKMap();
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
      /* 12-06 백과사전 2단계: 다 읽은 길이면 수문장 앞에 서서 한 줄 물음에 답한다(답했으면 내 답 보기) */
      const guard = gotRelic ? `<button type="button" class="hm-link km-guard-btn" onclick="Mob.encyGuardOpen('${c.id}')">${c.answer ? '내 답 보기' : '수문장 앞에 서기'}</button>` : '';
      const diagCount = this.diagramCourseCount?.(c.id) || 0;
      const diagBtn = diagCount ? `<button type="button" class="hm-link km-diag-btn" onclick="Mob.diagramPreview('${c.id}')">도식 · 원화 보기 (${diagCount}편)</button>` : '';
      const previewItems = Array.isArray(c.items) ? c.items.slice(0, 30) : [];
      const epList = previewItems.length
        ? `<details class="km-ep-list"><summary>수록 편 보기 (${c.items.length}편)</summary><ul>${previewItems.map((x, i) => `<li><button type="button" class="km-ep-btn" data-ep-id="${e(x.id)}" onclick="Mob.encyReadOriginal('${e(x.id)}')"><span>${i + 1}</span><b>${e(x.title)}</b></button></li>`).join('')}${c.items.length > 30 ? `<li class="ms-ep-more">외 ${c.items.length - 30}편이 더 있어요</li>` : ''}</ul></details>`
        : '';
      const meter = (!c.items || c.items.length > 32)
        ? `<div class="ms-bar" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${c.total}"><i style="width:${c.total > 0 ? Math.min(100, Math.round((n / c.total) * 100)) : 0}%"></i></div>`
        : `<ol class="ms-ticks" aria-label="${c.total}편 중 ${n}편 읽음">${c.items.map((x, i) => `<li class="${mark(x) ? 'is-got' : ''}${!mark(x) && i === n ? ' is-next' : ''}"></li>`).join('')}</ol>`;
      return `<li class="km-row${isCur ? ' is-cur' : ''}">
        <div class="km-row-top"><b>${e(c.title)}</b><span>${n} / ${c.total}편</span></div>
        ${meter}
        ${c.desc ? `<p class="ms-sub">${e(c.desc)}</p>` : ''}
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
    let lands = this._kmLands(d, contId);
    const filterFields = Array.isArray(state.kmFilterFields) && state.kmFilterFields.length ? state.kmFilterFields : null;
    if (filterFields) {
      const filtered = lands.filter(l => filterFields.includes(l.field?.id));
      if (filtered.length) lands = filtered;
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

    const openLands = lands.filter(l => !l.soon);
    const foundLandCount = openLands.filter(l => l.courses.some(cs => cs.done > 0)).length;
    const allCourses = openLands.flatMap(l => l.courses).filter(cs => cs.total > 0);
    const ended = allCourses.filter(cs => !cs.isWisdomRoute && cs.done === cs.total).length;

    const headTitle = filterFields && filterFields.length === 1
      ? (d.fields.find(f => f.id === filterFields[0])?.label || c.label)
      : c.label;
    const sub = openLands.length
      ? `땅 ${openLands.length}곳 중 ${foundLandCount}곳 발견${allCourses.length ? ` · 길 ${allCourses.length}개${ended ? ` 중 ${ended}개 끝` : ''}` : ''}`
      : '아직 이 바다엔 땅이 없어요. 곧 새 땅이 떠오를 거예요.';

    /* 깔끔한 수첩형 땅 카드 격자 — 긴 한글 지명이 괴수·테두리와 겹치지 않게 HTML 카드로 정돈 */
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
        <span class="km-lc-meta">${e(l.sub && !filterFields ? `${l.sub} · ${meta}` : meta)}</span>
        <span class="km-lc-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </button>`;
    }).join('');

    let detailHTML = '';
    if (activeLand) {
      const vf = byField[activeLand.field.id];
      const got = activeLand.courses.reduce((n, cs) => n + cs.done, 0);
      const all = activeLand.courses.reduce((n, cs) => n + cs.total, 0);
      detailHTML = `<section class="km-land-detail" aria-label="${e(activeLand.label)} 과정 목록">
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
