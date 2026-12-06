/**
 * kmap.js — 배우기 [지식 지도] '지식의 대륙'
 * 12-01 탐험 지도 + 별 → 12-02 B안 '항해와 미지의 땅'(설계 docs/superpowers/specs/2026-12-02-knowledge-voyage-design.md)
 *  - 첫 화면 = 세계 해도: 대륙과 언어의 바다만 간략히. 밟은 대륙은 잉크 해안선, 안 간 대륙은 안개와 괴수.
 *    내가 땅을 처음 밟은 순서대로 이은 항로와 배, 다음 항로 카드, 항해 일지.
 *  - 대륙을 누르면 대륙 화면: 그 대륙의 땅(분야·갈래)들 — 길 = 별 줄, 읽은 편 = 빛나는 별. 미지의 땅엔 괴수.
 *  - 괴수를 누르면 노래 한 줄과 "이 항로로 가기"(문제 없음 — 그 땅의 길 하나를 끝까지 읽으면 물러난다). 길 끝 = 보물.
 *  - 계산은 lib/voyage.js(Mob._voyage), 그림은 kmap_art.js(Mob._kmArt). 데이터: GET /api/courses + 오늘의 영어 뱅크.
 */
Object.assign(Mob, {

  /* 분야 → 대륙. 새 분야는 여기 한 줄만 더하면 되고, 모르는 분야는 마지막 '더 넓은 세계'로 */
  _kmContinents: [
    { id: 'humanities', label: '인문의 대륙', fields: ['history', 'classics', 'philosophy', 'literature', 'art', 'religion'] },
    { id: 'society', label: '사회의 대륙', fields: ['economy', 'business', 'psychology', 'law', 'politics', 'society'] },
    { id: 'tech', label: '과학기술의 대륙', fields: ['science', 'mech', 'elec', 'electronics', 'data', 'it', 'chemistry', 'biology', 'physics', 'medicine'] },
    { id: 'etc', label: '더 넓은 세계', fields: [] },
  ],
  _kmLanguage: ['english', 'chinese'],

  async renderKMap() {
    const box = el('kmapNative'); if (!box) return;
    if (!state.courses) {
      box.innerHTML = '<p class="hm-quiet" style="padding:20px">지도를 펼치는 중이에요</p>';
      try { const d = await fetchJSON('/api/courses', {}, 15000); if (d?.success) state.courses = d; } catch {}
    }
    if (!state.english) await this._enLoadToday?.();
    const d = state.courses;
    if (!d || !this._voyage) { box.innerHTML = '<p class="hm-quiet" style="padding:20px">지도를 불러오지 못했어요.</p>'; return; }
    const v = this._kmVoyage();
    if (state.kmCont) { box.innerHTML = this._kmContHTML(v, state.kmCont); return; }
    /* 탭을 열 때 지도가 두 번 그려질 수 있다 — 순간은 10초 동안 붙잡아 두 번째 그리기에서도 보이게 */
    const held = state.kmMoment && Date.now() < state.kmMoment.until ? state.kmMoment.m : null;
    const m = held || this._kmMoment(v);
    box.innerHTML = this._kmWorldHTML(v, m);
    if (m && !held) { state.kmMoment = { m, until: Date.now() + 10000 }; this._kmSeenSave(v); }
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
  _kmBlob([x, y, w, h], seed, wobble = 0.07) {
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

  /* ══ 세계 해도 ══ */
  _kmWorldLayout(v) {
    const W = 360, GAP = 10, CW = (W - 28 - GAP) / 2, CH = 150;
    const conts = v.conts.map((c, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const box = [14 + col * (CW + GAP), 16 + row * (CH + 14), CW, CH];
      /* 항구 — 분야마다 하나, 대륙 아래쪽에 고르게 */
      const n = Math.max(1, c.fieldIds.length);
      const harbors = Object.fromEntries(c.fieldIds.map((id, k) => [id,
        [box[0] + 22 + (k + 0.5) * (box[2] - 44) / n, box[1] + box[3] * 0.72 + Math.sin(k * 1.7) * 6]]));
      return { ...c, box, harbors };
    });
    const rows = Math.ceil(conts.length / 2);
    const seaY = 16 + rows * (CH + 14) + 4;
    return { W, conts, seaY, height: seaY + 86 };
  },

  _kmWorldHTML(v, m) {
    const e = s => this._hmEsc(s), J = this._voyage.josa;
    const L = this._kmWorldLayout(v);
    const byField = Object.fromEntries(v.fields.map(f => [f.id, f]));
    const harborOf = id => L.conts.map(c => c.harbors[id]).find(Boolean);
    const shipCont = v.shipField ? byField[v.shipField]?.cont : null;

    const contSVG = L.conts.map(c => {
      const [x, y, w, h] = c.box, found = c.foundCount > 0;
      const shape = this._kmBlob(c.box, c.id, 0.06);
      const ended = v.relics.filter(r => r.cont === c.id).length;
      const status = found ? `${this._kmMD(c.found)} 발견${ended ? `, 길 ${ended}개 끝` : ''}` : '';
      /* 안 간 대륙의 괴수 — 길이 있는 첫 분야(없으면 첫 분야, 그것도 없으면 바다뱀) */
      const gf = c.fieldIds.map(id => byField[id]).find(f => !f.soon) || byField[c.fieldIds[0]];
      const guard = found ? '' : this._kmArtSVG('guardian', gf?.guardian.kind || 'serpent', 'km-guard', [x + w - 66, y + h - 62, 58]);
      const reveal = m?.reveal?.has(c.id);
      return `<g class="km-wc${found ? ' is-found' : ''}" role="button" tabindex="0" aria-label="${e(c.label)}${found ? `, ${status}` : ', 미지의 땅'}"
          onclick="Mob.kmOpenCont('${c.id}')" onkeydown="if(event.key==='Enter')Mob.kmOpenCont('${c.id}')">
        <path class="km-wc-shape" d="${shape}"/>
        ${reveal ? `<path class="km-wc-fogcover" d="${shape}"/>` : ''}
        ${found
          ? `<text class="km-wc-name" x="${x + 16}" y="${y + 30}">${e(c.label)}</text><text class="km-wc-sub" x="${x + 16}" y="${y + 46}">${e(status)}</text>`
          : `<text class="km-wc-fog" x="${x + 16}" y="${y + 30}">미지의 땅</text><text class="km-wc-sub" x="${x + 16}" y="${y + 46}">${e(c.label)}</text>`}
        ${guard}
      </g>`;
    }).join('');

    /* 항로 — 왼쪽 가장자리(언어의 바다 위) 출항지에서 발견한 분야의 항구를 처음 밟은 순서대로 */
    const pts = [[6, L.seaY - 4], ...v.route.map(harborOf).filter(Boolean)];
    let route = '';
    if (pts.length > 1) {
      let dStr = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        dStr += ` Q${((ax + bx) / 2 - (by - ay) * 0.18).toFixed(1)} ${((ay + by) / 2 + (bx - ax) * 0.18).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      }
      route = `<path class="km-route" d="${dStr}"/>${pts.slice(1).map(p => `<circle class="km-harbor" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6"/>`).join('')}`;
    }
    /* 발견한 분야는 항구에 이름을 적는다(대륙 안이 비어 보이지 않게) */
    const harborNames = v.route.map(id => { const p = harborOf(id); return p ? `<text class="km-harbor-name" x="${(p[0] - 4).toFixed(1)}" y="${(p[1] + 14).toFixed(1)}">${e(byField[id].label)}</text>` : ''; }).join('');
    const sp = v.shipField ? harborOf(v.shipField) : null;
    const ship = sp ? `<g class="km-ship" transform="translate(${(sp[0] + 8).toFixed(1)},${(sp[1] - 14).toFixed(1)})"><path d="M-9,8 H9 L6,13 H-6 Z"/><path class="km-ship-sail" d="M0,-9 V8 M0,-9 L8,5 H0"/></g>` : '';

    /* 언어의 바다 — 만난 표현만큼 반짝임, 익힌 표현은 별 */
    const bank = Object.values(state.english?.bank || {});
    const sy = L.seaY;
    const sparks = bank.slice(0, 90).map((b, i) => {
      const sx = 26 + ((i * 37) % 308), yy = sy + 34 + ((i * 53) % 40);
      return b.status === 'mastered' ? `<circle class="km-glow" cx="${sx}" cy="${yy}" r="3.8"/><circle class="km-star on" cx="${sx}" cy="${yy}" r="1.5"/>` : `<circle class="km-spark" cx="${sx}" cy="${yy}" r="1.3"/>`;
    }).join('');

    const shipField = v.shipField ? byField[v.shipField] : null;
    const shipContLabel = shipField ? v.conts.find(c => c.id === shipField.cont)?.label : '';
    const sum = shipField
      ? `${e(shipContLabel)}에서 항해 중이에요.${v.relics.length ? ` 보물 ${v.relics.length}개.` : ''}`
      : '아직 출항 전이에요. 첫 항로를 골라 보세요.';

    /* 다음 항로 */
    let next = '';
    if (v.next) {
      const nf = byField[v.next.fieldId], nc = this._kmCourse(v.next.courseId);
      const ncont = v.conts.find(c => c.id === nf.cont);
      next = `<div class="km-next">
          <p class="km-next-t">가장 가까운 미지의 땅, ${e(ncont.label)}</p>
          <p class="km-next-s">${e(nf.label)} '${e(nc?.title || '')}' 첫 편이면 닿아요.</p>
          <div class="km-next-row"><button type="button" class="km-next-btn" onclick="Mob.kmWalk('${v.next.courseId}', this)">이 항로로 가기</button>
          <button type="button" class="hm-link" onclick="Mob.kmOpenGuardian('${nf.id}')">${e(nf.guardian.name)}${J(nf.guardian.name, '이', '가')} 지키고 있어요</button></div>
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
        <p class="km-sub">${sum} 대륙을 누르면 그 안의 땅이 보여요.</p>
      </div>
      <svg class="km-svg" viewBox="0 0 ${L.W} ${L.height}" role="img" aria-label="지식의 바다 해도">
        <defs>
          <pattern id="kmFog" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="km-fog-bg"/><circle cx="2" cy="2" r=".8" class="km-fog-dot"/></pattern>
          <pattern id="kmGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" class="km-grid"/></pattern>
        </defs>
        <rect width="${L.W}" height="${L.height}" class="km-sea"/><rect width="${L.W}" height="${L.height}" fill="url(#kmGrid)"/>
        ${contSVG}${route}${harborNames}${ship}
        <text class="km-title sea" x="26" y="${sy + 16}">언어의 바다</text>
        <path class="km-wave" d="M150 ${sy + 12} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0"/>
        ${sparks || `<text class="km-course" x="26" y="${sy + 40}">오늘의 영어를 열면 바다에 표현이 반짝여요</text>`}
        <g class="km-compass" transform="translate(${L.W - 22},${L.height - 20})"><circle r="10"/><path d="M0,-14 L3,0 L0,14 L-3,0 Z"/></g>
      </svg>
      ${next}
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

  /* ══ 대륙 화면 ══ */
  kmOpenCont(id) {
    state.kmCont = id;
    this.renderKMap();
    el('kmapNative')?.scrollIntoView?.({ block: 'start' });
  },
  kmCloseCont() {
    state.kmCont = null;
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

  _kmContHTML(v, contId) {
    const e = s => this._hmEsc(s), J = this._voyage.josa, d = state.courses;
    const c = v.conts.find(x => x.id === contId); if (!c) { state.kmCont = null; return this._kmWorldHTML(v, null); }
    const byField = Object.fromEntries(v.fields.map(f => [f.id, f]));
    const lands = this._kmLands(d, contId);
    state.kmLands = Object.fromEntries(lands.map(l => [l.key, l]));

    /* 배치 — 땅 하나 = 한 줄(곧 열릴 땅·미지의 땅은 낮게) */
    const W = 360, PAD = 14;
    let y = 12;
    for (const l of lands) {
      const vf = byField[l.field.id], hidden = l.soon || !vf.found;
      l.h = hidden ? 86 : 52 + Math.max(1, l.courses.length) * 30;
      l.box = [PAD, y, W - PAD * 2, l.h];
      y += l.h + 12;
    }
    const height = Math.max(y, 120);

    const landSVG = l => {
      const vf = byField[l.field.id], [x, y0, w] = l.box;
      const got = l.courses.reduce((n, c2) => n + c2.done, 0), all = l.courses.reduce((n, c2) => n + c2.total, 0);
      const hidden = l.soon || !vf.found;
      const guardOn = l.first && !vf.retreat;   /* 괴수는 분야에 하나 — 첫 땅에만, 물러나기 전까지 */
      const guard = guardOn
        ? `<g class="km-guard-hit" role="button" tabindex="0" aria-label="${e(vf.guardian.name)}" onclick="event.stopPropagation();Mob.kmOpenGuardian('${vf.id}')" onkeydown="if(event.key==='Enter'){event.stopPropagation();Mob.kmOpenGuardian('${vf.id}')}">
             <rect x="${x + w - 92}" y="${y0 + (hidden ? 10 : 4)}" width="84" height="${hidden ? 66 : 50}" fill="transparent"/>
             ${this._kmArtSVG('guardian', vf.guardian.kind, 'km-guard', [x + w - (hidden ? 86 : 70), y0 + (hidden ? 14 : 8), hidden ? 74 : 56])}</g>` : '';
      let body;
      if (hidden) {
        const line = l.soon ? '곧 열려요' : `${vf.guardian.name}${J(vf.guardian.name, '이', '가')} 지키는 미지의 땅`;
        body = `<text class="km-name" x="${x + 16}" y="${y0 + 28}">${e(l.label)}</text>
          <text class="km-course" x="${x + 16}" y="${y0 + 48}">${e(line)}</text>
          ${l.first ? `<text class="km-course" x="${x + 16}" y="${y0 + 64}">괴수를 눌러 보세요</text>` : ''}`;
      } else {
        const chains = l.courses.map((cs, i) => {
          const cy = y0 + 54 + i * 30, x0 = x + 128, gap = Math.max(5, Math.min(11, (w - 146 - (guardOn ? 40 : 0)) / Math.max(1, cs.total - 1)));
          const pts = cs.items.map((it, j) => [x0 + j * gap, cy + Math.sin(j * 0.9 + i) * 2.4, !!it.got]);
          const cur = cs.id === d.current;
          const line = pts.length > 1 ? `<polyline class="km-link${cur ? ' is-cur' : ''}" points="${pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}"/>` : '';
          const stars = pts.map(p => p[2]
            ? `<circle class="km-glow" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.4"/><circle class="km-star on" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.9"/>`
            : `<circle class="km-star" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.5"/>`).join('');
          const name = cs.title.length > 8 ? cs.title.slice(0, 7) + '…' : cs.title;
          return `<g>${line}${stars}<text class="km-course${cs.done ? ' on' : ''}${cur ? ' is-cur' : ''}" x="${x + 16}" y="${(cy + 4).toFixed(1)}">${e(name)}</text>${cur ? `<text class="km-here" x="${x + 16}" y="${(cy + 15).toFixed(1)}">지금 걷는 길</text>` : ''}</g>`;
        }).join('');
        body = `<text class="km-name" x="${x + 16}" y="${y0 + 26}">${e(l.label)}</text>
          <text class="km-count" x="${x + w - 16 - (guardOn ? 84 : 0)}" y="${y0 + 26}" text-anchor="end">${got} / ${all}편</text>${chains}`;
      }
      return `<g class="km-land${!hidden && got ? ' is-explored' : ''}${l.soon ? ' is-soon' : ''}" role="button" tabindex="0" aria-label="${e(l.label)}${l.soon ? ', 곧 열려요' : hidden ? ', 미지의 땅' : `, ${all}편 중 ${got}편`}" onclick="Mob.kmOpenLand('${l.key}')" onkeydown="if(event.key==='Enter')Mob.kmOpenLand('${l.key}')">
          <path class="km-shape" d="${this._kmBlob(l.box, l.key)}"/>${body}${guard}</g>`;
    };

    const allCourses = c.fieldIds.flatMap(id => (this._kmField(id)?.groups || []).flatMap(g => g.courses)).filter(x => x.total > 0);
    const ended = allCourses.filter(x => x.done === x.total).length;
    const relics = v.relics.filter(r => r.cont === contId);
    let relicHTML;
    if (relics.length) {
      relicHTML = `<ul class="km-relics">${relics.map(r => `<li>${this._kmArtSVG('relic', r.glyph, 'km-relic')}<b>${e(r.name)}</b><small>${e(r.title)}</small></li>`).join('')}</ul>`;
    } else {
      const oc = c.fieldIds.map(id => this._kmOpenCourse(id)).find(Boolean);
      const rr = oc ? this._voyage.relicOf(oc) : null;
      relicHTML = `<p class="km-log-empty">아직 없어요.${oc ? ` ${e(oc.title)}${J(oc.title, '을', '를')} 끝까지 읽으면 ${e(rr.name)}${J(rr.name, '을', '를')} 얻어요.` : ''}</p>`;
    }
    const sub = c.fieldIds.length
      ? `땅 ${c.fieldIds.length}곳 중 ${c.foundCount}곳 발견${allCourses.length ? `, 길 ${allCourses.length}개 중 ${ended}개를 끝까지 걸었어요` : ''}`
      : '아직 이 바다엔 땅이 없어요. 곧 새 땅이 떠오를 거예요.';

    return `<div class="km">
      <button type="button" class="hm-link km-back-world" onclick="Mob.kmCloseCont()">세계 해도로</button>
      <div class="km-head">
        <p class="km-sum">${e(c.label)}</p>
        <p class="km-sub">${sub}</p>
      </div>
      ${lands.length ? `<svg class="km-svg" viewBox="0 0 ${W} ${height}" role="img" aria-label="${e(c.label)}">
        <defs><pattern id="kmFog" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="km-fog-bg"/><circle cx="2" cy="2" r=".8" class="km-fog-dot"/></pattern></defs>
        <rect width="${W}" height="${height}" class="km-sea"/>
        ${lands.map(landSVG).join('')}
      </svg>` : ''}
      <p class="km-sec">이 대륙에서 모은 보물</p>
      ${relicHTML}
      ${c.fieldIds.includes('history') ? '<button type="button" class="hm-link km-tl" onclick="Mob.kmTimeline()">역사를 연표로 자세히 보기</button>' : ''}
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
      ${foot}`);
  },

  /** 항해 일지 모두 보기 */
  kmJournal() {
    const e = s => this._hmEsc(s), v = this._kmVoyage();
    this._dySheet(`<h3 class="dy-title">항해 일지</h3>
      <ol class="km-log">${v.journal.map(j => `<li><b>${this._kmMD(j.date)}</b><span>${e(j.text)}</span></li>`).join('')}</ol>`);
  },

  /** 땅을 누르면 — 그 안의 과정(진행·눈금·이 길 걷기) */
  kmOpenLand(key) {
    const d = state.courses, l = state.kmLands?.[key]; if (!d || !l) return;
    const e = s => this._hmEsc(s);
    /* 12-06: 다시 읽는 중이면 눈금·편수는 다시 읽은 만큼, 다 읽은 길은 '다시 읽기' */
    const rows = l.courses.map(c => {
      const ag = c.again, n = ag ? ag.done : c.done, mark = x => (ag ? x.re : x.got);
      const foot = ag ? `<p class="km-now">다시 읽는 중이에요${ag.next ? `, 다음 편 ${e(ag.next)}` : ''}</p>`
        : c.id === d.current ? '<p class="km-now">지금 걷는 길이에요</p>'
        : c.total && c.done === c.total ? `<p class="km-now">다 읽은 길이에요</p><button type="button" class="rd-save" onclick="Mob.kmWalk('${c.id}', this, true)">처음부터 다시 읽기</button>`
        : `<button type="button" class="rd-save" onclick="Mob.kmWalk('${c.id}', this)">이 길 걷기</button>`;
      return `<li class="km-row">
        <div class="km-row-top"><b>${e(c.title)}</b><span>${n} / ${c.total}편</span></div>
        <ol class="ms-ticks">${c.items.map((x, i) => `<li class="${mark(x) ? 'is-got' : ''}${!mark(x) && i === n ? ' is-next' : ''}"></li>`).join('')}</ol>
        ${c.desc ? `<p class="ms-sub">${e(c.desc)}</p>` : ''}
        ${foot}
      </li>`;
    }).join('');
    this._dySheet(`<p class="rd-kicker">${e(l.sub || l.field?.label || '')}</p><h3 class="dy-title">${e(l.label)}</h3>
      ${l.soon ? `<p class="hm-quiet">${e(l.field?.desc || '')} 이 땅은 곧 열려요. 차근차근 길을 내고 있어요.</p>`
        : rows ? `<ul class="km-list">${rows}</ul>` : '<p class="hm-quiet">아직 이 땅에 난 길이 없어요.</p>'}
      ${l.field?.id === 'history' ? '<button type="button" class="hm-link" onclick="Mob.dyClose();Mob.kmTimeline()">이 시대를 연표로 보기</button>' : ''}`);
  },

  /** 이 길 걷기 / 처음부터 다시 읽기 — 내 공부와 같은 _selectCourse를 쓴다.
      12-06: 전에는 여기서만 { course } 로 보내 서버(courseId를 읽음)가 '고르기 풀기'로 알아듣고 아무것도 저장하지 않았다 */
  async kmWalk(id, btn, reread = false) {
    const ok = await this._selectCourse(id, btn, { reread });
    if (!ok) return;
    if (!el('dySheet')?.hidden) this.dyClose();
    await this.renderKMap();
  },

  /** 옛 역사 연표(앱 속 보기)로 바꿔 보기 */
  kmTimeline(show = true) {
    const tl = el('kmapTimeline'), nat = el('kmapNative'); if (!tl || !nat) return;
    tl.hidden = !show; nat.hidden = show;
    if (show) this._embedLoad('kmapTimeline');
  },
});
