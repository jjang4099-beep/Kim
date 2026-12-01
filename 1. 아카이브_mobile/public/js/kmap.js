/**
 * kmap.js — 배우기 [지식 지도] '지식의 대륙'(12-01, 탐험 지도 + 별자리)
 * 분야가 몇 개가 되든 땅이 저절로 생긴다: 대륙(인문·사회·과학기술·더 넓은 세계) → 땅(분야, 갈래가 여럿이면 갈래마다) → 연재 = 별을 이은 줄.
 * 읽은 편 = 형광 빛이 번진 별, 아직 안 간 땅 = 안개(점무늬), 과정이 아직 없는 분야 = '곧 열려요' 안개 땅.
 * 언어(영어·중국어)는 맨 아래 '언어의 바다' — 만난 표현만큼 반짝인다.
 * 데이터: GET /api/courses + 오늘의 영어 뱅크. 땅을 누르면 그 안의 길이 아래에서 올라온다(이 길 걷기).
 */
Object.assign(Mob, {

  /* 분야 → 대륙. 새 분야는 여기 한 줄만 더하면 되고, 모르는 분야는 '더 넓은 세계'로 */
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
    if (!d) { box.innerHTML = '<p class="hm-quiet" style="padding:20px">지도를 불러오지 못했어요.</p>'; return; }
    box.innerHTML = this._kmHTML(d);
  },

  /* 문자열 → 0~1 사이 고정 난수(같은 땅은 늘 같은 모양) */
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

  /* 땅 목록 만들기 — 분야에 갈래가 여럿이면 갈래마다 땅 하나 */
  _kmLands(d) {
    const lands = [];
    for (const f of d.fields) {
      if (this._kmLanguage.includes(f.id)) continue;
      const cont = (this._kmContinents.find(c => c.fields.includes(f.id)) || this._kmContinents.at(-1)).id;
      const groups = (f.groups || []).filter(g => g.courses.length);
      if (!groups.length) { lands.push({ key: f.id, label: f.label, field: f, cont, courses: [], soon: true }); continue; }
      if (groups.length === 1) lands.push({ key: f.id, label: f.label, field: f, cont, courses: groups[0].courses });
      else groups.forEach(g => lands.push({ key: `${f.id}:${g.id}`, label: g.label, sub: f.label, field: f, cont, courses: g.courses }));
    }
    return lands;
  },

  /* 배치 — 대륙마다 땅을 줄 단위로 채우고, 대륙은 위에서 아래로 쌓는다. 지도 높이는 내용만큼 */
  _kmLayout(d) {
    const W = 360, PAD = 16, inner = W - PAD * 2, GAP = 10;
    const lands = this._kmLands(d);
    let y = 18;
    const conts = [];
    for (const c of this._kmContinents) {
      const ls = lands.filter(l => l.cont === c.id);
      if (!ls.length) continue;
      for (const l of ls) {
        const maxItems = Math.max(0, ...l.courses.map(x => x.total));
        l.w = l.soon ? (inner - 16 - GAP) / 2 : inner - 16;   /* 땅 하나 = 한 줄 전체(읽기 쉽게), 곧 열릴 땅은 반 칸 */
        l.h = l.soon ? 66 : 50 + Math.max(1, l.courses.length) * 30;
      }
      const top = y + 26;   // 대륙 이름 자리
      let rowX = PAD + 8, rowY = top + 6, rowH = 0;
      for (const l of ls) {
        if (rowX + l.w > W - PAD - 8 && rowX > PAD + 8) { rowX = PAD + 8; rowY += rowH + GAP; rowH = 0; }
        l.box = [rowX, rowY, l.w, l.h];
        rowX += l.w + GAP; rowH = Math.max(rowH, l.h);
      }
      const bottom = rowY + rowH + 10;
      conts.push({ ...c, box: [PAD, top - 4, inner, bottom - top + 8], titleY: y + 16, lands: ls });
      y = bottom + 22;
    }
    return { conts, lands, seaY: y, height: y + 92 };
  },

  _kmHTML(d) {
    const e = s => this._hmEsc(s);
    const L = this._kmLayout(d);
    state.kmLands = Object.fromEntries(L.lands.map(l => [l.key, l]));
    let lit = 0, total = 0, explored = 0, open = 0;
    const landSVG = l => {
      const got = l.courses.reduce((n, c) => n + c.done, 0), all = l.courses.reduce((n, c) => n + c.total, 0);
      lit += got; total += all; if (!l.soon) open++; if (got) explored++;
      const [x, y, w, h] = l.box;
      const chains = l.courses.map((c, i) => {
        const cy = y + 54 + i * 30, x0 = x + 128, gap = Math.max(5, Math.min(11, (w - 146) / Math.max(1, c.total - 1)));
        const pts = c.items.map((it, j) => [x0 + j * gap, cy + Math.sin(j * 0.9 + i) * 2.4, !!it.got]);
        const cur = c.id === d.current;
        const line = pts.length > 1 ? `<polyline class="km-link${cur ? ' is-cur' : ''}" points="${pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}"/>` : '';
        const stars = pts.map(p => p[2]
          ? `<circle class="km-glow" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.4"/><circle class="km-star on" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.9"/>`
          : `<circle class="km-star" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.5"/>`).join('');
        const name = c.title.length > 8 ? c.title.slice(0, 7) + '…' : c.title;
        return `<g>${line}${stars}<text class="km-course${c.done ? ' on' : ''}${cur ? ' is-cur' : ''}" x="${x + 16}" y="${(cy + 4).toFixed(1)}">${e(name)}</text>${cur ? `<text class="km-here" x="${x + 16}" y="${(cy + 15).toFixed(1)}">지금 걷는 길</text>` : ''}</g>`;
      }).join('');
      return `<g class="km-land${got ? ' is-explored' : ''}${l.soon ? ' is-soon' : ''}" role="button" tabindex="0" aria-label="${e(l.label)}${l.soon ? ', 곧 열려요' : `, ${all}편 중 ${got}편`}" onclick="Mob.kmOpenLand('${l.key}')" onkeydown="if(event.key==='Enter')Mob.kmOpenLand('${l.key}')">
          <path class="km-shape" d="${this._kmBlob(l.box, l.key)}"/>
          <text class="km-name" x="${x + 16}" y="${y + 26}">${e(l.label)}</text>
          ${l.soon ? `<text class="km-course" x="${x + 16}" y="${y + 46}">곧 열려요</text>` : `<text class="km-count" x="${x + w - 16}" y="${y + 26}" text-anchor="end">${got} / ${all}편</text>${chains}`}</g>`;
    };
    const contSVG = L.conts.map(c => `<path class="km-cont" d="${this._kmBlob(c.box, c.id, 0.05)}"/>
        <text class="km-title" x="${c.box[0] + 10}" y="${c.titleY}">${e(c.label)}</text>
        ${c.lands.map(landSVG).join('')}`).join('');
    /* 언어의 바다 — 만난 표현만큼 반짝임, 익힌 표현은 별 */
    const bank = Object.values(state.english?.bank || {});
    const sy = L.seaY;
    const sparks = bank.slice(0, 90).map((b, i) => {
      const sx = 26 + ((i * 37) % 308), yy = sy + 34 + ((i * 53) % 46);
      return b.status === 'mastered' ? `<circle class="km-glow" cx="${sx}" cy="${yy}" r="3.8"/><circle class="km-star on" cx="${sx}" cy="${yy}" r="1.5"/>` : `<circle class="km-spark" cx="${sx}" cy="${yy}" r="1.3"/>`;
    }).join('');
    return `<div class="km">
      <div class="km-head">
        <p class="km-sum">밝힌 별 <b>${lit}</b>개, 전체 ${total}개</p>
        <p class="km-sub">밝혀낸 땅 ${explored}/${open}곳. 땅을 누르면 그 안의 길이 보여요.</p>
      </div>
      <svg class="km-svg" viewBox="0 0 360 ${L.height}" role="img" aria-label="지식의 대륙">
        <defs>
          <pattern id="kmFog" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" class="km-fog-bg"/><circle cx="2" cy="2" r=".8" class="km-fog-dot"/></pattern>
          <pattern id="kmGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" class="km-grid"/></pattern>
        </defs>
        <rect width="360" height="${L.height}" class="km-sea"/><rect width="360" height="${L.height}" fill="url(#kmGrid)"/>
        ${contSVG}
        <text class="km-title sea" x="26" y="${sy + 16}">언어의 바다</text>
        <path class="km-wave" d="M150 ${sy + 12} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0"/>
        ${sparks || `<text class="km-course" x="26" y="${sy + 40}">오늘의 영어를 열면 바다에 표현이 반짝여요</text>`}
      </svg>
      <button type="button" class="hm-link km-tl" onclick="Mob.kmTimeline()">역사를 연표로 자세히 보기</button>
    </div>`;
  },

  /** 땅을 누르면 — 그 안의 과정(진행·눈금·이 길 걷기) */
  kmOpenLand(key) {
    const d = state.courses, l = state.kmLands?.[key]; if (!d || !l) return;
    const e = s => this._hmEsc(s);
    const rows = l.courses.map(c => `<li class="km-row">
        <div class="km-row-top"><b>${e(c.title)}</b><span>${c.done} / ${c.total}편</span></div>
        <ol class="ms-ticks">${c.items.map((x, i) => `<li class="${x.got ? 'is-got' : ''}${!x.got && i === c.done ? ' is-next' : ''}"></li>`).join('')}</ol>
        ${c.desc ? `<p class="ms-sub">${e(c.desc)}</p>` : ''}
        ${c.id === d.current ? '<p class="km-now">지금 걷는 길이에요</p>' : c.total && c.done === c.total ? '<p class="km-now">다 읽은 길이에요</p>'
          : `<button type="button" class="rd-save" onclick="Mob.kmWalk('${c.id}', this)">이 길 걷기</button>`}
      </li>`).join('');
    this._dySheet(`<p class="rd-kicker">${e(l.sub || l.field?.label || '')}</p><h3 class="dy-title">${e(l.label)}</h3>
      ${l.soon ? `<p class="hm-quiet">${e(l.field?.desc || '')} 이 땅은 곧 열려요. 차근차근 길을 내고 있어요.</p>`
        : rows ? `<ul class="km-list">${rows}</ul>` : '<p class="hm-quiet">아직 이 땅에 난 길이 없어요.</p>'}
      ${l.field?.id === 'history' ? '<button type="button" class="hm-link" onclick="Mob.dyClose();Mob.kmTimeline()">이 시대를 연표로 보기</button>' : ''}`);
  },

  async kmWalk(id, btn) {
    btn.disabled = true;
    try {
      const r = await fetchJSON('/api/courses/select', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course: id }) }, 15000);
      if (!r?.success) throw new Error(r?.error || '');
      toast('내일 아침부터 이 길로 한 편씩 와요', 'ok');
      state.courses = null;
      this.dyClose();
      await this.renderKMap();
    } catch (e) { btn.disabled = false; toast(e.message || '고르지 못했어요', 'err'); }
  },

  /** 옛 역사 연표(앱 속 보기)로 바꿔 보기 */
  kmTimeline(show = true) {
    const tl = el('kmapTimeline'), nat = el('kmapNative'); if (!tl || !nat) return;
    tl.hidden = !show; nat.hidden = show;
    if (show) this._embedLoad('kmapTimeline');
  },
});
