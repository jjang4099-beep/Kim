/**
 * study.js — 나의 작은 서재(12-06 프로토타입)
 * ────────────────────────────────────────────
 * 홈 > 나의 기록 맨 위에 놓이는 모노라인 SVG 서재 선반과 '지금의 나' 한 줄.
 * 내가 실제로 읽고, 남기고, 걸어온 기록에 따라 책장의 책·벽의 엽서·선반의 보물·램프 불빛이 조용히 채워진다.
 * 수치(Lv/XP) 없이 수첩과 형광펜 톤을 유지하며, 기존 API(/api/encyclopedia, /api/courses, state.items)만 사용한다.
 */
'use strict';

Object.assign(Mob, {

  /* 현재 쌓인 기록을 서재 오브제 수치와 분야 비중으로 요약 */
  _studyStats() {
    const items = state.items || [];
    const diaries = items.filter(i => i && i.contentType === 'life');
    const books   = items.filter(i => i && (i.contentType === 'book' || i.category === 'book'));
    const ency    = state.ency;
    const fields  = {};
    (ency?.knowledge || []).forEach(f => { fields[f.id] = f.count || 0; });

    const entries  = ency?.counts?.entries ?? items.filter(i => i && i.type !== 'daily_delivery' && i.contentType !== 'life').length;
    const mine     = ency?.counts?.mine ?? items.filter(i => i && i.myInsight && !String(i.myInsight).startsWith('[')).length;
    const recalled = ency?.counts?.recalled ?? 0;
    const countries = ency?.travel?.countries?.length ?? new Set(diaries.map(d => d.life?.place?.code).filter(Boolean)).size;

    const relics = [];
    for (const f of state.courses?.fields || []) {
      for (const g of f.groups || []) {
        for (const c of g.courses || []) {
          if (c.total > 0 && c.done === c.total) {
            relics.push({ id: c.id, title: c.title, name: c.relic?.name || c.title, glyph: c.relic?.glyph || 'star' });
          }
        }
      }
    }

    const streak = state.record?.streak || 0;
    const lampOn = mine > 0 || streak > 0 || diaries.length > 0;
    const bookCount = Math.min(8, books.length + Math.floor(entries / 2));
    const postcardCount = Math.min(3, diaries.length + (countries > 0 ? 1 : 0));

    return {
      entries, mine, recalled, books: books.length, diaries: diaries.length,
      countries, relics, streak, lampOn, bookCount, postcardCount, fields,
    };
  },

  /* 프린세스 메이커식 '지금의 나' 한 줄 — 내가 걸어온 분야와 습관의 조합 */
  _studyPersona(st) {
    const total = st.entries + st.diaries + st.books;
    if (!total && !st.relics.length) {
      return {
        title: '첫 페이지를 펼친 항해사',
        sub: '오늘 한 편을 읽거나 작은 일기를 남기면 서재에 첫 불이 켜져요.',
      };
    }
    const f = st.fields || {};
    const hist = f.history || 0;
    const sci  = (f.science || 0) + (f.mech || 0) + (f.elec || 0);
    const econ = f.economy || 0;
    const wis  = f.wisdom || 0;
    const eng  = f.english || 0;
    const activeFields = [hist, sci, econ, wis, eng, st.books].filter(n => n > 0).length;

    if (st.relics.length >= 2) {
      return { title: '미지의 해도를 넓혀 가는 항해가', sub: `보물 ${st.relics.length}점을 선반에 올려 둔 서재예요.` };
    }
    if (st.countries >= 1 && st.diaries >= 2) {
      return { title: '바람과 장면을 모으는 여행 기록가', sub: `${st.countries}개 나라의 기억과 일기가 벽에 걸려 있어요.` };
    }
    if (st.books >= 2 && st.mine >= 2) {
      return { title: '밑줄과 여운을 쌓는 밤의 독서가', sub: `작품 감상 ${st.books}편과 내 문장 ${st.mine}줄이 서재를 채우고 있어요.` };
    }
    if (activeFields >= 3 && st.mine >= 2) {
      return { title: '경계 없이 탐구하는 백과사전 편집자', sub: `${activeFields}개 분야의 지식과 내 언어가 한 권으로 묶이고 있어요.` };
    }
    if (sci > hist && sci >= econ && sci > 0) {
      return { title: '세상의 원리를 캐내는 서재 공학자', sub: '일상 속 원리들을 하나씩 꿰어 보고 있어요.' };
    }
    if (hist >= sci && hist >= econ && hist > 0 && st.mine > 0) {
      return { title: '시간의 결을 기록하는 사관', sub: '지나온 시대의 이야기를 내 언어로 정리하고 있어요.' };
    }
    if (econ > 0 && eng > 0) {
      return { title: '세계를 읽는 조용한 관찰자', sub: '경제와 언어의 감각을 매일 조금씩 벼리고 있어요.' };
    }
    if (st.diaries >= 2 && st.entries <= 2) {
      return { title: '하루의 온도를 접어 두는 기록가', sub: `소중한 하루 ${st.diaries}장이 벽면 엽서로 남아 있어요.` };
    }
    if (wis > 0 && st.recalled > 0) {
      return { title: '생각을 되새기는 조용한 사색가', sub: `되새김 ${st.recalled}번으로 문장을 천천히 자기 것으로 만들고 있어요.` };
    }
    return {
      title: st.mine > 0 ? '나만의 언어를 쌓는 서재 주인' : '조용히 등불을 켠 초보 항해사',
      sub: st.mine > 0 ? `내 문장 ${st.mine}줄이 책상 위 수첩에 새겨져 있어요.` : '읽은 기록과 하루가 쌓일수록 서재가 조금씩 달라져요.',
    };
  },

  _COMPANIONS: [
    { id: 'cat',   label: '고양이', note: '책상 끝에서 조용히 몸을 말고 함께 밤을 지켜요.' },
    { id: 'owl',   label: '올빼미', note: '지혜의 상징처럼 고요히 서재를 내려다봐요.' },
    { id: 'fox',   label: '여우',   note: '호기심 어린 눈으로 새로운 기록을 기다려요.' },
    { id: 'plant', label: '화분',   note: '기록이 쌓일수록 작은 잎과 꽃이 천천히 피어나요.' },
  ],

  _studyCompanion() {
    try {
      const v = localStorage.getItem('study-companion');
      return this._COMPANIONS.some(c => c.id === v) ? v : 'cat';
    } catch { return 'cat'; }
  },

  studySetCompanion(id) {
    if (!this._COMPANIONS.some(c => c.id === id)) return;
    try { localStorage.setItem('study-companion', id); } catch {}
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();
    if (!el('dySheet')?.hidden) this.studyInspect();
  },

  _studyCompanionSVG(kind, st) {
    /* 책상 왼쪽(x=28..54, y=120..146)에 조용히 자리 잡는 모노라인 동반자 */
    if (kind === 'owl') {
      return `<g class="st-comp" aria-label="올빼미">
        <path class="st-fill st-ink" d="M33 145 Q31 132 35 125 L34 121 L38 124 Q41 123 44 124 L48 121 L47 125 Q51 132 49 145 Z"/>
        <circle class="st-brass" cx="38.5" cy="129.5" r="2.2"/>
        <circle class="st-brass" cx="43.5" cy="129.5" r="2.2"/>
        <path class="st-brass" d="M41 131.5 l-1 1.6 l1 .8 l1-.8 z"/>
        <path class="st-muted" d="M35 137 Q41 135 47 137 M37 141 Q41 140 45 141"/>
      </g>`;
    }
    if (kind === 'fox') {
      return `<g class="st-comp" aria-label="여우">
        <path class="st-fill st-ink" d="M34 146 L35 132 L33 123 L38 127 L42 127 L46 123 L45 132 Q48 138 46 146 Z"/>
        <path class="st-brass" d="M46 144 Q55 142 54 134 Q53 130 49 132 Q51 137 46 140"/>
        <circle class="st-ink-fill" cx="38" cy="131" r="1"/>
        <circle class="st-ink-fill" cx="42.5" cy="131" r="1"/>
        <circle class="st-brass-fill" cx="40.2" cy="133.6" r="1"/>
      </g>`;
    }
    if (kind === 'plant') {
      const bloom = (st.entries + st.mine + st.diaries) >= 3;
      return `<g class="st-comp" aria-label="작은 화분">
        <path class="st-fill st-ink" d="M35 135 h12 l-1.5 11 h-9 z"/>
        <line class="st-ink" x1="34" y1="135" x2="48" y2="135"/>
        <path class="st-ink" d="M41 135 Q41 128 41 124"/>
        <path class="st-ink" d="M41 131 Q35 129 35 125 Q39 126 41 130"/>
        <path class="st-ink" d="M41 129 Q47 127 47 123 Q43 124 41 128"/>
        ${bloom ? '<circle class="st-brass-fill" cx="41" cy="122" r="2.2"/>' : ''}
      </g>`;
    }
    /* 기본: 서재 고양이 */
    return `<g class="st-comp" aria-label="고양이">
      <path class="st-fill st-ink" d="M33 146 Q32 136 36 131 L36 125 L39.5 128 Q42 127.5 44.5 128 L48 125 L48 131 Q51 137 49 146 Z"/>
      <path class="st-brass" d="M49 145 Q55 144 54 138 Q53.5 135 50.5 136"/>
      <path class="st-brass" d="M38.5 132.2 Q39.5 131.2 40.5 132.2 M43.5 132.2 Q44.5 131.2 45.5 132.2"/>
    </g>`;
  },

  /* 모노라인 SVG — 나의 작은 서재 (라이트: 낮의 창가 서재 / 다크: 밤의 램프 서재) */
  _studySVG(st) {
    /* 책장 위의 책 (최대 8권 — 비어 있으면 점선 실루엣 2권) */
    const bookSpecs = [
      { x: 112, w: 9,  h: 32, brass: false },
      { x: 123, w: 11, h: 36, brass: true  },
      { x: 136, w: 8,  h: 29, brass: false },
      { x: 146, w: 10, h: 34, brass: false },
      { x: 158, w: 9,  h: 31, brass: true  },
      { x: 169, w: 11, h: 35, brass: false },
      { x: 182, w: 8,  h: 28, brass: false },
      { x: 192, w: 10, h: 33, brass: true  },
    ];
    const booksSVG = st.bookCount > 0
      ? bookSpecs.slice(0, st.bookCount).map((b, i) => {
          const y = 76 - b.h;
          const cls = b.brass ? 'st-brass' : 'st-ink';
          const tilt = i === st.bookCount - 1 && st.bookCount < 7 ? ` transform="rotate(-8 ${b.x + b.w / 2} 76)"` : '';
          return `<g${tilt}>
            <rect class="st-fill ${cls}" x="${b.x}" y="${y}" width="${b.w}" height="${b.h}" rx="1.5"/>
            <line class="${cls}" x1="${b.x + 2}" y1="${y + 5}" x2="${b.x + b.w - 2}" y2="${y + 5}"/>
            <line class="${cls}" x1="${b.x + 2}" y1="${y + b.h - 5}" x2="${b.x + b.w - 2}" y2="${y + b.h - 5}"/>
          </g>`;
        }).join('')
      : `<rect class="st-ghost" x="114" y="46" width="10" height="30" rx="1.5"/>
         <rect class="st-ghost" x="127" y="42" width="11" height="34" rx="1.5"/>`;

    /* 선반 오른쪽 — 완주 보물(황동 미니 오브제) 또는 대기 중 나침반 */
    const relicMini = (glyph, cx) => {
      if (glyph === 'laurel' || glyph === 'crown') {
        return `<g class="st-brass"><path d="M${cx - 8} 72 Q${cx - 9} 60 ${cx - 2} 57 M${cx + 8} 72 Q${cx + 9} 60 ${cx + 2} 57"/><circle cx="${cx}" cy="60" r="2.2" class="st-brass-fill"/></g>`;
      }
      if (glyph === 'coin' || glyph === 'compass') {
        return `<g class="st-brass"><circle cx="${cx}" cy="66" r="8"/><path d="M${cx} 60 L${cx + 2.5} 66 L${cx} 72 L${cx - 2.5} 66 Z" class="st-brass-fill"/></g>`;
      }
      if (glyph === 'bulb' || glyph === 'flask') {
        return `<g class="st-brass"><circle cx="${cx}" cy="63" r="6"/><path d="M${cx - 3} 69 h6 M${cx - 2} 73 h4"/></g>`;
      }
      return `<g class="st-brass"><path d="M${cx} 57 L${cx + 2.4} 63.5 L${cx + 9} 64 L${cx + 3.8} 68 L${cx + 5.5} 74 L${cx} 70.5 L${cx - 5.5} 74 L${cx - 3.8} 68 L${cx - 9} 64 L${cx - 2.4} 63.5 Z"/></g>`;
    };
    const relicsSVG = st.relics.length
      ? st.relics.slice(0, 3).map((r, i) => relicMini(r.glyph, 224 + i * 24)).join('')
      : `<g class="st-ghost"><circle cx="232" cy="67" r="7"/><path d="M232 62 v10 M227 67 h10"/></g>`;

    /* 오른쪽 벽 — 일기·여행 폴라로이드 엽서(최대 3장) */
    const cards = [
      { x: 274, y: 26, rot: -4 },
      { x: 298, y: 40, rot: 5  },
      { x: 278, y: 60, rot: -2 },
    ];
    const cardsSVG = st.postcardCount > 0
      ? cards.slice(0, st.postcardCount).map((c, idx) => `
        <g transform="rotate(${c.rot} ${c.x + 12} ${c.y + 14})">
          <rect class="st-fill st-ink" x="${c.x}" y="${c.y}" width="24" height="28" rx="2"/>
          <rect class="st-pic" x="${c.x + 3}" y="${c.y + 3}" width="18" height="16" rx="1"/>
          <path class="st-muted" d="M${c.x + 5} ${c.y + 16} l4-5 l4 3 l3-2 l3 4"/>
          <circle cx="${c.x + 12}" cy="${c.y + 1.5}" r="1.5" class="${idx === 0 ? 'st-brass-fill' : 'st-ink-fill'}"/>
        </g>`).join('')
      : `<rect class="st-ghost" x="280" y="34" width="24" height="28" rx="2"/>`;

    /* 책상 위 백과사전 두께(1~3겹) + 램프 불빛 */
    const stackLayers = st.entries >= 10 ? 2 : st.entries >= 3 ? 1 : 0;
    const bookDesk = `
      ${stackLayers >= 2 ? '<rect class="st-fill st-ink" x="118" y="138" width="64" height="7" rx="1.5"/>' : ''}
      ${stackLayers >= 1 ? '<rect class="st-fill st-ink" x="122" y="132" width="58" height="6" rx="1.5"/>' : ''}
      <path class="st-fill st-ink" d="M114 145 Q134 141 150 144 Q166 141 186 145 L182 126 Q165 123 150 127 Q135 123 118 126 Z"/>
      <line class="st-muted" x1="150" y1="127" x2="150" y2="144"/>
      <line class="st-muted" x1="124" y1="132" x2="144" y2="132"/>
      <line class="st-muted" x1="124" y1="137" x2="142" y2="137"/>
      <line class="st-muted" x1="156" y1="132" x2="175" y2="132"/>
      ${st.mine > 0 ? '<path class="st-brass" d="M150 144 v9 l3-2.5 l3 2.5 v-9"/>' : ''}`;

    const lampGlow = st.lampOn
      ? `<polygon class="st-glow" points="236,105 262,105 282,146 190,146"/>
         <circle class="st-bulb" cx="249" cy="107" r="4"/>`
      : '';

    return `<svg class="st-svg" viewBox="0 0 340 164" role="img" aria-label="나의 작은 서재 선반과 책상">
      <!-- 왼쪽 창문 (라이트: 햇살 / 다크: 초승달과 별) -->
      <g class="st-win">
        <path class="st-fill st-muted" d="M26 98 V40 A26 26 0 0 1 78 40 V98 Z"/>
        <line class="st-muted" x1="52" y1="14" x2="52" y2="98"/>
        <line class="st-muted" x1="26" y1="58" x2="78" y2="58"/>
        <g class="st-win-day">
          <line class="st-brass" x1="36" y1="32" x2="46" y2="44" opacity=".55"/>
          <line class="st-brass" x1="44" y1="26" x2="50" y2="34" opacity=".45"/>
        </g>
        <g class="st-win-night">
          <path class="st-brass" d="M44 33 A7 7 0 1 0 49 44 A5.5 5.5 0 1 1 44 33 Z"/>
          <circle class="st-brass-fill" cx="64" cy="34" r="1.2"/>
          <circle class="st-brass-fill" cx="68" cy="46" r="1"/>
        </g>
      </g>

      <!-- 가운데 벽 선반 -->
      <line class="st-ink" x1="104" y1="76" x2="262" y2="76"/>
      <path class="st-muted" d="M116 76 v9 M250 76 v9"/>
      ${booksSVG}
      ${relicsSVG}

      <!-- 오른쪽 엽서 걸이 -->
      <line class="st-muted" x1="272" y1="22" x2="322" y2="22" stroke-dasharray="2 3"/>
      ${cardsSVG}

      <!-- 램프 불빛 (내 언어/일기가 있으면 켜짐) -->
      ${lampGlow}

      <!-- 책상 위: 동반자 · 찻잔 · 수첩(백과사전) · 황동 스탠드 -->
      ${this._studyCompanionSVG(this._studyCompanion(), st)}
      <g class="st-cup">
        <path class="st-fill st-ink" d="M62 132 h14 v11 a4 4 0 0 1 -4 4 h-6 a4 4 0 0 1 -4 -4 z"/>
        <path class="st-ink" d="M76 135 h3 a3 3 0 0 1 0 6 h-3"/>
        ${st.lampOn ? '<path class="st-muted" d="M67 127 q-2 -3 0 -6 M72 127 q2 -3 0 -6"/>' : ''}
      </g>
      ${bookDesk}
      <g class="st-lamp">
        <path class="st-ink" d="M242 146 h28 M256 146 v-28 l-7 -13"/>
        <path class="st-fill ${st.lampOn ? 'st-brass' : 'st-ink'}" d="M236 105 L244 93 H255 L262 105 Z"/>
      </g>

      <!-- 책상 상판 괘선 -->
      <line class="st-ink" x1="18" y1="146" x2="322" y2="146"/>
      <line class="st-muted" x1="34" y1="146" x2="34" y2="160"/>
      <line class="st-muted" x1="306" y1="146" x2="306" y2="160"/>
    </svg>`;
  },

  /* 홈 > 나의 기록 맨 위 카드 HTML */
  _studyCardHTML() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const chips = [
      st.entries ? `표제어 ${st.entries}` : '',
      st.mine ? `내 언어 ${st.mine}` : '',
      st.books ? `작품 ${st.books}` : '',
      st.diaries ? `일기 ${st.diaries}` : '',
      st.relics.length ? `보물 ${st.relics.length}` : '',
    ].filter(Boolean);
    return `<section class="hm-study" id="hmStudySlot">
      <button type="button" class="hm-study__card" onclick="Mob.studyInspect()">
        <div class="hm-study__head">
          <span class="ency-cover__kicker">MY STUDY</span>
          <span class="hm-study__hint">서재 들여다보기 ›</span>
        </div>
        <div class="hm-study__art">${this._studySVG(st)}</div>
        <p class="hm-study__title">${e(p.title)}</p>
        <p class="hm-study__sub">${e(p.sub)}</p>
        ${chips.length ? `<p class="hm-study__chips">${e(chips.join(' · '))}</p>` : ''}
      </button>
    </section>`;
  },

  /* 백과사전·과정 데이터를 가볍게 불러 서재 선반을 정확한 수치로 갱신 */
  async _studyHydrate() {
    const tasks = [];
    if (!state.ency) {
      tasks.push(fetchJSON(`/api/encyclopedia?year=all&mode=${this._modeEnum()}`, {}, 15000)
        .then(d => { if (d?.success) state.ency = d; }).catch(() => {}));
    }
    if (!state.courses) {
      tasks.push(fetchJSON('/api/courses', {}, 15000)
        .then(d => { if (d?.fields) state.courses = d; }).catch(() => {}));
    }
    if (!tasks.length) return;
    await Promise.all(tasks);
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();
  },

  /* 서재 들여다보기 시트 — 동반자 고르기 + 각 오브제가 무엇으로 채워졌는지 조용히 안내 */
  studyInspect() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const cur = this._studyCompanion();
    const curMeta = this._COMPANIONS.find(c => c.id === cur) || this._COMPANIONS[0];
    const picks = this._COMPANIONS.map(c =>
      `<button type="button" class="work-kind${c.id === cur ? ' is-on' : ''}" aria-pressed="${c.id === cur}" onclick="Mob.studySetCompanion('${c.id}')">${e(c.label)}</button>`
    ).join('');
    const rows = [
      { name: '선반의 책', desc: st.bookCount ? `읽은 작품 ${st.books}편과 백과사전 ${st.entries}개 항목으로 ${st.bookCount}권이 꽂혀 있어요.` : '지식을 읽거나 작품 감상을 남기면 책이 한 권씩 꽂혀요.' },
      { name: '책상 위 램프', desc: st.lampOn ? `내 문장 ${st.mine}줄과 기록 덕분에 서재에 따뜻한 불이 켜져 있어요.` : '오늘의 일기나 내 생각을 한 줄 남기면 램프에 불이 켜져요.' },
      { name: '벽면 엽서', desc: st.diaries ? `일기 ${st.diaries}장${st.countries ? ` · 다녀온 나라 ${st.countries}곳` : ''}이 벽에 걸려 있어요.` : '오늘의 한 페이지를 남기면 벽에 엽서가 하나씩 걸려요.' },
      { name: '선반의 보물', desc: st.relics.length ? st.relics.map(r => r.name).join(', ') + '이 놓여 있어요.' : '지식 지도에서 길 하나를 끝까지 걸으면 첫 보물이 올라와요.' },
    ];
    this._dySheet(`
      <p class="ency-cover__kicker">MY STUDY</p>
      <h3 class="dy-title">${e(p.title)}</h3>
      <p class="dy-next">${e(p.sub)}</p>
      <div class="hm-study__art is-sheet">${this._studySVG(st)}</div>
      <div class="st-pick">
        <p class="en-card-lbl">서재의 동반자</p>
        <div class="work-kinds" role="radiogroup" aria-label="서재 동반자">${picks}</div>
        <p class="st-pick__note">${e(curMeta.note)}</p>
      </div>
      <ul class="st-list">${rows.map(r => `<li><b>${e(r.name)}</b><span>${e(r.desc)}</span></li>`).join('')}</ul>
      <div class="en-card-actions">
        <button type="button" class="rd-save" onclick="Mob.dyClose();Mob.switchView('summary', el('bnSummary'));Mob.footTab('all')">백과사전 펼치기</button>
        <button type="button" class="hm-link" onclick="Mob.dyClose()">닫기</button>
      </div>`, '나의 작은 서재');
  },

});
