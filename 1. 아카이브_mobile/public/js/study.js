/**
 * study.js — 나의 작은 서재 + 서재 동반자 펫 & 꾸미기(12-06 프로토타입)
 * ────────────────────────────────────────────────────────────────────
 * 홈 > 나의 기록 맨 위에 놓이는 '나의 작은 서재' 카드와 '서재 들여다보기' 시트.
 *  - 내가 실제로 읽고, 남기고, 걸어온 기록에 따라 책·엽서·보물·램프 불빛이 조용히 채워진다.
 *  - 동화책 일러스트 톤의 살아 숨 쉬는 서재 동반자(치즈 고양이 · 까만 고양이 · 시바 강아지 · 올빼미)와
 *    종이 인형 레이어 꾸미기(머리 · 안경 · 목) + 톡 눌러 쓰다듬기 교감을 제공한다.
 *  - 수치(Lv/XP) 없이 수첩과 형광펜 톤을 유지하며, 기존 API(/api/encyclopedia, /api/courses, state.items)만 사용한다.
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

  /* ── 서재 동반자(펫) 목록 & 쓰다듬기 반응 대사 ── */
  _COMPANIONS: [
    {
      id: 'cat',
      label: '치즈 고양이',
      note: '따뜻한 창가와 책상 끝을 좋아하는 서재의 단골 치즈냥이에요.',
      dayLines: [
        '그르렁… 오늘도 잘 챙겨 읽었어요.',
        '따뜻한 손길이 제일 좋아요.',
        '책장 옆에 딱 붙어 함께 공부할게요.',
      ],
      nightLines: [
        '밤이 깊었네요. 오늘 하루도 수고 많았어요.',
        '그르렁… 램프 불빛 아래에서 나란히 쉬어요.',
      ],
    },
    {
      id: 'bcat',
      label: '까만 고양이',
      note: '하얀 양말을 신고 조용한 밤 서재를 지켜 주는 까만 고양이예요.',
      dayLines: [
        '골골… 조용한 서재 냄새가 참 좋아요.',
        '쓰다듬어 주니 까만 털이 반짝반짝해졌어요.',
        '내일도 한 페이지 같이 펼쳐 봐요.',
      ],
      nightLines: [
        '램프 불빛 아래에서 줄곧 기다리고 있었어요.',
        '골골… 밤의 서재는 우리 둘만의 비밀 공간이에요.',
      ],
    },
    {
      id: 'shiba',
      label: '시바 강아지',
      note: '꼬리를 살랑이며 매일의 기록을 반겨 주는 다정한 시바예요.',
      dayLines: [
        '살랑살랑! 오늘의 기록도 정말 멋져요.',
        '쓰다듬어 주니까 힘이 불끈 나요!',
        '오늘의 한 페이지, 같이 보러 갈까요?',
      ],
      nightLines: [
        '오늘 하루도 정말 고생 많았어요!',
        '꼬리 살랑살랑… 내일 아침에도 여기서 기다릴게요.',
      ],
    },
    {
      id: 'owl',
      label: '올빼미',
      note: '황금빛 눈으로 책장의 지혜를 고요히 지켜보는 서재 올빼미예요.',
      dayLines: [
        '호오… 지혜가 차곡차곡 쌓이고 있어요.',
        '반짝이는 눈으로 오늘의 기록을 지켜보고 있답니다.',
        '조용히 날개를 접고 곁에 앉아 있어요.',
      ],
      nightLines: [
        '밤의 서재는 올빼미가 제일 좋아하는 시간이에요.',
        '호오… 고요한 밤에 남긴 한 줄은 오래 빛난답니다.',
      ],
    },
  ],

  /* ── 꾸미기 소품 슬롯 (머리 · 안경 · 목) ── */
  _PET_GEAR_SLOTS: [
    {
      slot: 'head',
      label: '머리',
      items: [
        { id: 'none',   label: '없음' },
        { id: 'laurel', label: '올리브관' },
        { id: 'beret',  label: '베레모' },
      ],
    },
    {
      slot: 'eyes',
      label: '안경',
      items: [
        { id: 'none',    label: '없음' },
        { id: 'glasses', label: '둥근 안경' },
      ],
    },
    {
      slot: 'neck',
      label: '목',
      items: [
        { id: 'none',  label: '없음' },
        { id: 'scarf', label: '목도리' },
        { id: 'bow',   label: '나비넥타이' },
      ],
    },
  ],

  _petTapIdx: 0,
  _petTapTimer: null,
  _sceneTapIdx: 0,
  _sceneTapTimer: null,
  _studySheetTab: 'scene',

  /* ── 세라와 녹스의 살아있는 서재 장면 레지스트리 (1단계 일러스트 + 2단계 루프 영상 슬롯) ──
     2단계 루프 영상(.mp4/.webm)을 public/img/study/ 에 넣고 video 경로를 채우면 자동 루프 재생됩니다. */
  _STUDY_SCENES: {
    night:     { poster: 'img/study/sera_night.jpg', video: '', status: '밤의 서재에서 필기 중', alt: '달빛 창가 밤의 서재에서 만년필로 수첩을 쓰는 세라와 곁을 지키는 검은 고양이 녹스' },
    reading:   { poster: 'img/study/sera_night.jpg', video: '', status: '작품의 여운을 정리하는 중', alt: '서재에서 읽은 책과 감상을 정리하는 세라와 녹스' },
    travel:    { poster: 'img/study/sera_night.jpg', video: '', status: '여행과 하루를 접어 두는 중', alt: '서재에서 여행과 하루의 기억을 적는 세라와 녹스' },
    celebrate: { poster: 'img/study/sera_night.jpg', video: '', status: '완주의 보물을 기록하는 중', alt: '완주 보물과 함께 서재에서 미소 짓는 세라와 녹스' },
  },

  /* 현재 기록과 시간대에 맞춰 세라의 서재 장면·상태·대사 선택 */
  _studyCurrentScene(st) {
    const base = st.relics.length >= 1
      ? this._STUDY_SCENES.celebrate
      : (st.diaries >= 2 && st.entries <= 2)
        ? this._STUDY_SCENES.travel
        : (st.books >= 1)
          ? this._STUDY_SCENES.reading
          : this._STUDY_SCENES.night;

    const petName = this._studyPetName('bcat') || '녹스';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const lines = [
      { who: '세라', text: st.mine > 0
          ? `남겨 주신 내 문장 ${st.mine}줄을 천천히 수첩에 옮겨 적고 있어요.`
          : '오늘 읽은 이야기를 만년필로 차분히 정리하고 있어요.' },
      { who: petName, text: isDark
          ? '밤이 깊었네. 오늘 한 줄만 더 남기고 같이 쉴까?'
          : '램프 켜 두고 기다렸어. 오늘은 어떤 이야기를 펼쳐 볼까?' },
      { who: '세라', text: st.entries > 0
          ? `벌써 백과사전에 ${st.entries}개의 이야기가 차곡차곡 모였네요.`
          : '첫 페이지를 열 때의 두근거림이 제일 좋아요.' },
      { who: petName, text: st.diaries > 0
          ? `벽에 걸어 둔 하루 기록이 ${st.diaries}장이야. 제법 근사한 서재가 됐네.`
          : '가끔은 공부 쉬어 가며 오늘 하루 일기만 살짝 남겨도 좋아.' },
      { who: '세라', text: '서두르지 않아도 괜찮아요. 매일 조금씩 쌓인 문장은 오래 남으니까요.' },
    ];
    return { ...base, lines, petName };
  },

  /* 1단계(살아있는 수채화 + 촛불·램프 숨결 + 황금 먼지) + 2단계(<video> 루프) 디오라마 HTML */
  _studyDioramaHTML(st, interactive) {
    const e = s => this._hmEsc(s);
    const sc = this._studyCurrentScene(st);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const media = (sc.video && !reduce)
      ? `<video class="st-diorama__vid" autoplay loop muted playsinline preload="auto" poster="${e(sc.poster)}" onerror="this.hidden=true">
           <source src="${e(sc.video)}" type="${sc.video.endsWith('.webm') ? 'video/webm' : 'video/mp4'}"/>
         </video>
         <img class="st-diorama__img" src="${e(sc.poster)}" alt="${e(sc.alt)}" loading="eager" decoding="async"/>`
      : `<img class="st-diorama__img" src="${e(sc.poster)}" alt="${e(sc.alt)}" loading="eager" decoding="async"/>`;

    const motes = [1, 2, 3, 4, 5, 6, 7].map(n => `<span class="st-mote st-mote--${n}" aria-hidden="true"></span>`).join('');
    const inner = `
      <div class="st-diorama__media">
        ${media}
        <div class="st-diorama__fx" aria-hidden="true">
          <span class="st-fx-lamp"></span>
          <span class="st-fx-candle st-fx-candle--r"></span>
          <span class="st-fx-candle st-fx-candle--l"></span>
          ${motes}
        </div>
        <span class="st-diorama__badge"><i class="st-diorama__dot" aria-hidden="true"></i>세라 · ${e(sc.status)}</span>
      </div>`;

    if (interactive) {
      return `<button type="button" class="st-diorama is-interactive" id="stDioramaBtn" onclick="Mob.studySceneTap(this)" aria-label="세라와 ${e(sc.petName)}에게 말 걸기">${inner}</button>`;
    }
    return `<div class="st-diorama">${inner}</div>`;
  },

  studySceneTap(btn) {
    const box = btn || el('stDioramaBtn');
    const sc = this._studyCurrentScene(this._studyStats());
    this._sceneTapIdx = (this._sceneTapIdx + 1) % sc.lines.length;
    const cur = sc.lines[this._sceneTapIdx];
    const whoEl = el('stSceneWho');
    const txtEl = el('stSceneTxt');
    const sayBox = el('stSceneSay');
    if (whoEl) whoEl.textContent = cur.who;
    if (txtEl) txtEl.textContent = cur.text;
    if (sayBox) {
      sayBox.classList.remove('is-pop');
      void sayBox.offsetWidth;
      sayBox.classList.add('is-pop');
    }
    if (box) {
      box.classList.remove('is-spoken');
      void box.offsetWidth;
      box.classList.add('is-spoken');
      clearTimeout(this._sceneTapTimer);
      this._sceneTapTimer = setTimeout(() => box.classList.remove('is-spoken'), 1400);
    }
  },

  studySwitchTab(tab) {
    this._studySheetTab = tab === 'pet' ? 'pet' : 'scene';
    const pScene = el('stTabScene');
    const pPet = el('stTabPet');
    if (pScene) pScene.hidden = this._studySheetTab !== 'scene';
    if (pPet) pPet.hidden = this._studySheetTab !== 'pet';
    document.querySelectorAll('[data-st-tab]').forEach(b => {
      const on = b.getAttribute('data-st-tab') === this._studySheetTab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
  },

  _studyJosa(word, withB, withoutB) {
    const s = String(word || '').trim();
    if (!s) return withoutB;
    const code = s.charCodeAt(s.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) return ((code - 0xAC00) % 28) ? withB : withoutB;
    return withoutB;
  },

  _studyPetNames() {
    try {
      const raw = localStorage.getItem('study-pet-names');
      const obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch { return {}; }
  },

  _studyPetName(kind) {
    const id = kind || this._studyCompanion();
    const map = this._studyPetNames();
    const custom = typeof map[id] === 'string' ? map[id].trim() : '';
    return custom.slice(0, 12);
  },

  _studyIdleHint(kind) {
    const custom = this._studyPetName(kind);
    if (!custom) return '톡 눌러 쓰다듬어 보세요';
    return `${custom}${this._studyJosa(custom, '을', '를')} 톡 눌러 쓰다듬어 보세요`;
  },

  studyToggleNameEdit(open) {
    const form = el('stNameForm');
    const bar = el('stNameBar');
    if (!form || !bar) return;
    const show = typeof open === 'boolean' ? open : form.hidden;
    form.hidden = !show;
    bar.hidden = show;
    if (show) {
      const inp = el('stNameInput');
      if (inp) {
        inp.value = this._studyPetName();
        inp.focus();
        inp.select();
      }
    }
  },

  studySaveName(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    const inp = el('stNameInput');
    if (!inp) return;
    const kind = this._studyCompanion();
    const cleaned = String(inp.value || '').replace(/[\r\n\t]/g, '').trim().slice(0, 12);
    const map = this._studyPetNames();
    if (cleaned) map[kind] = cleaned;
    else delete map[kind];
    try { localStorage.setItem('study-pet-names', JSON.stringify(map)); } catch {}
    this.studyToggleNameEdit(false);
    this._studySyncLive();
    if (cleaned) {
      const stage = el('stPetStageBtn');
      const sayEl = el('stPetSay');
      if (stage) {
        stage.classList.remove('is-petted');
        void stage.offsetWidth;
        stage.classList.add('is-petted');
        clearTimeout(this._petTapTimer);
        this._petTapTimer = setTimeout(() => stage.classList.remove('is-petted'), 1900);
      }
      if (sayEl) {
        sayEl.textContent = `${cleaned}! 앞으로 서재에서 잘 부탁해요.`;
        sayEl.classList.add('is-warm');
      }
    }
  },

  _studyCompanion() {
    try {
      const v = localStorage.getItem('study-companion');
      return this._COMPANIONS.some(c => c.id === v) ? v : 'cat';
    } catch { return 'cat'; }
  },

  _studyGear() {
    const def = { head: 'none', eyes: 'none', neck: 'none' };
    try {
      const raw = localStorage.getItem('study-pet-gear');
      if (!raw) return def;
      const obj = JSON.parse(raw);
      const valid = (slot, val) => {
        const grp = this._PET_GEAR_SLOTS.find(s => s.slot === slot);
        return grp && grp.items.some(i => i.id === val) ? val : 'none';
      };
      return {
        head: valid('head', obj.head),
        eyes: valid('eyes', obj.eyes),
        neck: valid('neck', obj.neck),
      };
    } catch { return def; }
  },

  _studySaveGear(gear) {
    try { localStorage.setItem('study-pet-gear', JSON.stringify(gear)); } catch {}
  },

  /* 동반자/소품 변경 시 홈 카드 + 열린 시트의 펫 무대를 깜빡임 없이 즉시 갱신 */
  _studySyncLive() {
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();

    const kind = this._studyCompanion();
    const gear = this._studyGear();
    const meta = this._COMPANIONS.find(c => c.id === kind) || this._COMPANIONS[0];

    const stageSvg = el('stStageSvg');
    if (stageSvg) stageSvg.innerHTML = this._studyPetStageInner(kind, gear);

    const miniDesk = el('stSheetDesk');
    if (miniDesk) miniDesk.innerHTML = this._studySVG(this._studyStats());

    const noteEl = el('stPetNote');
    if (noteEl) noteEl.textContent = meta.note;

    const customName = this._studyPetName(kind);
    const nameLbl = el('stPetNameLbl');
    if (nameLbl) nameLbl.textContent = customName || meta.label;
    const nameAct = el('stPetNameAct');
    if (nameAct) nameAct.textContent = customName ? '이름 바꾸기' : '이름 지어주기';
    const nameForm = el('stNameForm');
    if (nameForm && !nameForm.hidden) {
      const inp = el('stNameInput');
      if (inp) inp.value = customName;
    }

    const sayEl = el('stPetSay');
    if (sayEl) {
      sayEl.textContent = this._studyIdleHint(kind);
      sayEl.classList.remove('is-warm');
    }

    document.querySelectorAll('[data-pet-kind]').forEach(btn => {
      const on = btn.getAttribute('data-pet-kind') === kind;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('[data-pet-slot]').forEach(btn => {
      const s = btn.getAttribute('data-pet-slot');
      const v = btn.getAttribute('data-pet-val');
      const on = gear[s] === v;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  },

  studySetCompanion(id) {
    if (!this._COMPANIONS.some(c => c.id === id)) return;
    try { localStorage.setItem('study-companion', id); } catch {}
    this._studySyncLive();
  },

  studySetGear(slot, val) {
    const grp = this._PET_GEAR_SLOTS.find(s => s.slot === slot);
    if (!grp || !grp.items.some(i => i.id === val)) return;
    const gear = this._studyGear();
    gear[slot] = val;
    this._studySaveGear(gear);
    this._studySyncLive();
  },

  /* 펫 톡 눌러 쓰다듬기 — 행복한 표정 + 떠오르는 하트 + 다정한 반응 한 줄 */
  studyPetTap(btn) {
    const stage = btn || el('stPetStageBtn');
    if (!stage) return;
    const kind = this._studyCompanion();
    const meta = this._COMPANIONS.find(c => c.id === kind) || this._COMPANIONS[0];
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const pool = isDark ? meta.nightLines.concat(meta.dayLines) : meta.dayLines;
    const line = pool[this._petTapIdx % pool.length];
    this._petTapIdx += 1;

    stage.classList.remove('is-petted');
    void stage.offsetWidth;
    stage.classList.add('is-petted');

    const sayEl = el('stPetSay');
    if (sayEl) {
      const custom = this._studyPetName(kind);
      sayEl.textContent = custom ? `${custom} · ${line}` : line;
      sayEl.classList.add('is-warm');
    }

    clearTimeout(this._petTapTimer);
    this._petTapTimer = setTimeout(() => {
      stage.classList.remove('is-petted');
    }, 1900);
  },

  /* ── 공통 100×100 동화책 펫 일러스트 레이어 (종이 인형 구조) ──
     접지선 y=88, 머리 중심 (50,42), 눈 (41,43)&(59,43), 목 y=59, 정수리 y=24 */
  _studyPetAccessoryNeckSVG(neck) {
    if (neck === 'scarf') {
      return `<g class="pt-acc pt-acc-neck" aria-label="겨울 목도리">
        <path class="pt-scarf pt-stroke" d="M35 58 Q50 64 65 58 Q66 64 63 66 Q50 71 37 66 Q34 64 35 58 Z"/>
        <path class="pt-scarf pt-stroke" d="M53 64 L61 63 L64 78 Q58 80 54 78 Z"/>
        <path class="pt-scarf-stripe" d="M55 72 L62.5 71.5 M55.2 75 L63.2 74.5"/>
        <path class="pt-scarf-stripe" d="M41 62.5 Q50 65.5 59 62.5"/>
      </g>`;
    }
    if (neck === 'bow') {
      return `<g class="pt-acc pt-acc-neck" aria-label="나비넥타이">
        <path class="pt-bow pt-stroke" d="M50 62 L39 57 Q37 62 39 67 Z"/>
        <path class="pt-bow pt-stroke" d="M50 62 L61 57 Q63 62 61 67 Z"/>
        <circle class="pt-brass-fill pt-stroke" cx="50" cy="62" r="3"/>
      </g>`;
    }
    return '';
  },

  _studyPetAccessoryEyesSVG(eyes) {
    if (eyes !== 'glasses') return '';
    return `<g class="pt-acc pt-acc-eyes" aria-label="둥근 황동 안경">
      <circle class="pt-glass-lens" cx="41" cy="43" r="6.6"/>
      <circle class="pt-glass-lens" cx="59" cy="43" r="6.6"/>
      <circle class="pt-glass-rim" cx="41" cy="43" r="6.6"/>
      <circle class="pt-glass-rim" cx="59" cy="43" r="6.6"/>
      <path class="pt-glass-rim" d="M47.6 43 Q50 41.2 52.4 43"/>
      <path class="pt-glass-rim" d="M34.4 42 L30.5 40.5 M65.6 42 L69.5 40.5"/>
      <path class="pt-glass-glint" d="M37.5 39.8 Q39 38.6 40.8 39.2 M55.5 39.8 Q57 38.6 58.8 39.2"/>
    </g>`;
  },

  _studyPetAccessoryHeadSVG(head) {
    if (head === 'laurel') {
      return `<g class="pt-acc pt-acc-head" aria-label="황동 올리브관">
        <path class="pt-laurel-stem" d="M32 28 Q50 20 68 28"/>
        <ellipse class="pt-laurel-leaf" cx="37" cy="24.5" rx="4.2" ry="2.1" transform="rotate(-24 37 24.5)"/>
        <ellipse class="pt-laurel-leaf" cx="43.5" cy="22.4" rx="4.2" ry="2.1" transform="rotate(-12 43.5 22.4)"/>
        <ellipse class="pt-laurel-leaf" cx="56.5" cy="22.4" rx="4.2" ry="2.1" transform="rotate(12 56.5 22.4)"/>
        <ellipse class="pt-laurel-leaf" cx="63" cy="24.5" rx="4.2" ry="2.1" transform="rotate(24 63 24.5)"/>
        <circle class="pt-brass-bright" cx="50" cy="22" r="2.7"/>
      </g>`;
    }
    if (head === 'beret') {
      return `<g class="pt-acc pt-acc-head" transform="rotate(-7 50 23)" aria-label="화가 베레모">
        <path class="pt-beret-stem" d="M50 13.5 Q51.5 10.5 53.5 11.2"/>
        <path class="pt-beret pt-stroke" d="M33 24.5 C31 16 40 12.5 50.5 13 C61 13.5 69.5 17 67 24.5 Q50 28 33 24.5 Z"/>
        <path class="pt-beret-rim" d="M35.5 24.2 Q50 27.2 64.5 24.2"/>
      </g>`;
    }
    return '';
  },

  _studyPetSVG(kind, gear, showHearts) {
    const g = gear || { head: 'none', eyes: 'none', neck: 'none' };
    const hearts = showHearts ? `
      <g class="pt-hearts" aria-hidden="true">
        <path class="pt-heart pt-heart-1" d="M25 22 C25 19.5 22 18.5 21 20.8 C20 18.5 17 19.5 17 22 C17 24.8 21 27.5 21 27.5 C21 27.5 25 24.8 25 22 Z"/>
        <path class="pt-heart pt-heart-2" d="M81 18 C81 16 78.6 15.2 77.8 17 C77 15.2 74.6 16 74.6 18 C74.6 20.2 77.8 22.4 77.8 22.4 C77.8 22.4 81 20.2 81 18 Z"/>
        <path class="pt-spark" d="M74 30 L75.2 27.2 L76.4 30 L79.2 31.2 L76.4 32.4 L75.2 35.2 L74 32.4 L71.2 31.2 Z"/>
      </g>` : '';

    let body = '';

    if (kind === 'bcat') {
      /* 까만 고양이 — 하얀 양말 + 호박색 눈 + 살랑이는 꼬리 */
      body = `
        <g class="pt-tail">
          <path class="pt-bcat-fur pt-stroke-dark" d="M68 82 C84 82 89 70 84 61 C81 56 75 59 77 64 C79 68 75 74 68 75 Z"/>
        </g>
        <g class="pt-body">
          <path class="pt-bcat-fur pt-stroke-dark" d="M31 85 C29 70 34 59 50 59 C66 59 71 70 69 85 Q68 88 62 88 H38 Q32 88 31 85 Z"/>
          <ellipse class="pt-bcat-belly" cx="50" cy="76" rx="9.5" ry="9.5"/>
          <ellipse class="pt-cream pt-stroke-dark" cx="41" cy="86.2" rx="5.5" ry="3.4"/>
          <ellipse class="pt-cream pt-stroke-dark" cx="59" cy="86.2" rx="5.5" ry="3.4"/>
          <!-- 귀 -->
          <path class="pt-bcat-fur pt-stroke-dark" d="M31 37 L28 21 L42 29 Z"/>
          <path class="pt-bcat-fur pt-stroke-dark" d="M69 37 L72 21 L58 29 Z"/>
          <path class="pt-ear-pink-soft" d="M32.8 34 L31.2 25 L39 29.5 Z"/>
          <path class="pt-ear-pink-soft" d="M67.2 34 L68.8 25 L61 29.5 Z"/>
          <!-- 머리 -->
          <ellipse class="pt-bcat-fur pt-stroke-dark" cx="50" cy="43" rx="22" ry="18.2"/>
          <!-- 볼터치 -->
          <ellipse class="pt-blush" cx="34.5" cy="48.5" rx="3.8" ry="2.2"/>
          <ellipse class="pt-blush" cx="65.5" cy="48.5" rx="3.8" ry="2.2"/>
          <!-- 수염 -->
          <path class="pt-whisker-light" d="M24 46 L31 47 M24 50 L31 50 M76 46 L69 47 M76 50 L69 50"/>
          <!-- 눈 (평소: 호박색 반짝임 / 쓰다듬기: 행복한 ◠ ◠) -->
          <g class="pt-eye-open">
            <circle class="pt-amber" cx="41" cy="43" r="3.6"/>
            <circle class="pt-amber" cx="59" cy="43" r="3.6"/>
            <circle class="pt-pupil" cx="41.2" cy="43" r="1.9"/>
            <circle class="pt-pupil" cx="59.2" cy="43" r="1.9"/>
            <circle class="pt-glint" cx="39.9" cy="41.6" r="1.15"/>
            <circle class="pt-glint" cx="57.9" cy="41.6" r="1.15"/>
          </g>
          <g class="pt-eye-happy">
            <path class="pt-happy-arc-gold" d="M37 44 Q41 39.2 45 44"/>
            <path class="pt-happy-arc-gold" d="M55 44 Q59 39.2 63 44"/>
          </g>
          <!-- 코와 입 -->
          <path class="pt-nose-pink" d="M48.2 46.5 L51.8 46.5 L50 48.6 Z"/>
          <path class="pt-mouth-light" d="M46.8 50 Q48.4 51.8 50 49.6 Q51.6 51.8 53.2 50"/>
          ${this._studyPetAccessoryNeckSVG(g.neck)}
          ${this._studyPetAccessoryEyesSVG(g.eyes)}
          ${this._studyPetAccessoryHeadSVG(g.head)}
        </g>`;
    } else if (kind === 'shiba') {
      /* 시바 강아지 — 비스킷 털 + 크림 눈썹·볼 + 동그랗게 말린 꼬리 */
      body = `
        <g class="pt-tail">
          <path class="pt-shiba-fur pt-stroke" d="M68 82 C82 82 88 71 84 62 C80 54 70 57 71 65 C72 70 77 69 78 65"/>
          <circle class="pt-cream" cx="76" cy="64" r="3.2"/>
        </g>
        <g class="pt-body">
          <path class="pt-shiba-fur pt-stroke" d="M31 85 C29 70 35 59 50 59 C65 59 71 70 69 85 Q68 88 62 88 H38 Q32 88 31 85 Z"/>
          <path class="pt-cream" d="M39 62 Q50 66 61 62 C63 72 62 84 58 87 H42 C38 84 37 72 39 62 Z"/>
          <ellipse class="pt-cream pt-stroke" cx="41" cy="86.2" rx="5.5" ry="3.4"/>
          <ellipse class="pt-cream pt-stroke" cx="59" cy="86.2" rx="5.5" ry="3.4"/>
          <!-- 쫑긋 시바 귀 -->
          <path class="pt-shiba-fur pt-stroke" d="M30 37 L29 21 L43 28.5 Z"/>
          <path class="pt-shiba-fur pt-stroke" d="M70 37 L71 21 L57 28.5 Z"/>
          <path class="pt-cream" d="M32.8 34 L32 25.2 L40 29.4 Z"/>
          <path class="pt-cream" d="M67.2 34 L68 25.2 L60 29.4 Z"/>
          <!-- 머리 + 시바 크림 하관(우라지로) -->
          <ellipse class="pt-shiba-fur pt-stroke" cx="50" cy="43" rx="22.5" ry="18.2"/>
          <path class="pt-cream" d="M30.5 47 C32 42 40 43 44 45.5 Q50 43.5 56 45.5 C60 43 68 42 69.5 47 C68 56.5 60 60.5 50 60.5 C40 60.5 32 56.5 30.5 47 Z"/>
          <!-- 시바 마로 눈썹 점 -->
          <ellipse class="pt-cream" cx="41" cy="35.6" rx="2.7" ry="1.8"/>
          <ellipse class="pt-cream" cx="59" cy="35.6" rx="2.7" ry="1.8"/>
          <!-- 볼터치 -->
          <ellipse class="pt-blush" cx="34.5" cy="49.2" rx="3.8" ry="2.2"/>
          <ellipse class="pt-blush" cx="65.5" cy="49.2" rx="3.8" ry="2.2"/>
          <!-- 눈 -->
          <g class="pt-eye-open">
            <circle class="pt-pupil" cx="41" cy="43" r="3.1"/>
            <circle class="pt-pupil" cx="59" cy="43" r="3.1"/>
            <circle class="pt-glint" cx="39.8" cy="41.7" r="1.15"/>
            <circle class="pt-glint" cx="57.8" cy="41.7" r="1.15"/>
          </g>
          <g class="pt-eye-happy">
            <path class="pt-happy-arc" d="M37 44 Q41 39.2 45 44"/>
            <path class="pt-happy-arc" d="M55 44 Q59 39.2 63 44"/>
          </g>
          <!-- 동그란 코 + 웃는 입 (+ 쓰다듬을 때 혀 빼꼼) -->
          <ellipse class="pt-pupil" cx="50" cy="47.2" rx="2.7" ry="2.1"/>
          <path class="pt-mouth" d="M46 50.8 Q48 53 50 50.2 Q52 53 54 50.8"/>
          <path class="pt-tongue" d="M48.2 51.6 Q50 55.8 51.8 51.6 Z"/>
          ${this._studyPetAccessoryNeckSVG(g.neck)}
          ${this._studyPetAccessoryEyesSVG(g.eyes)}
          ${this._studyPetAccessoryHeadSVG(g.head)}
        </g>`;
    } else if (kind === 'owl') {
      /* 서재 올빼미 — 동글동글 오트밀 깃털 + 큰 황금 눈 + 작은 날개 */
      body = `
        <g class="pt-body">
          <!-- 작은 발 -->
          <path class="pt-beak-stroke" d="M41 85 v3.2 M38.5 88 h5 M59 85 v3.2 M56.5 88 h5"/>
          <!-- 둥근 몸 + 접은 날개 -->
          <ellipse class="pt-owl-fur pt-stroke" cx="50" cy="65" rx="22" ry="22.5"/>
          <path class="pt-owl-wing pt-stroke pt-tail" d="M29 56 C23 64 25 78 33 81 C32 72 33 63 36 58 Z"/>
          <path class="pt-owl-wing pt-stroke" d="M71 56 C77 64 75 78 67 81 C68 72 67 63 64 58 Z"/>
          <!-- 크림빛 배와 깃털 무늬 -->
          <ellipse class="pt-cream" cx="50" cy="70" rx="14.5" ry="15"/>
          <path class="pt-owl-mark" d="M42 67 Q44 69.5 46 67 M50 67 Q52 69.5 54 67 M46 73 Q48 75.5 50 73 M54 73 Q56 75.5 58 73 M42 78 Q44 80.5 46 78 M50 78 Q52 80.5 54 78"/>
          <!-- 귀 깃털 + 머리 -->
          <path class="pt-owl-fur pt-stroke" d="M31 35 L29 22 L41 28 Z"/>
          <path class="pt-owl-fur pt-stroke" d="M69 35 L71 22 L59 28 Z"/>
          <ellipse class="pt-owl-fur pt-stroke" cx="50" cy="43" rx="22" ry="18.2"/>
          <!-- 하트 모양 얼굴 깃털 -->
          <path class="pt-cream" d="M50 34 C44 29 33 34 34 44 C35 52 44 56 50 54 C56 56 65 52 66 44 C67 34 56 29 50 34 Z"/>
          <!-- 볼터치 -->
          <ellipse class="pt-blush" cx="34.5" cy="48.5" rx="3.4" ry="2"/>
          <ellipse class="pt-blush" cx="65.5" cy="48.5" rx="3.4" ry="2"/>
          <!-- 큰 황금 눈 -->
          <g class="pt-eye-open">
            <circle class="pt-amber pt-stroke-thin" cx="41" cy="43" r="4.6"/>
            <circle class="pt-amber pt-stroke-thin" cx="59" cy="43" r="4.6"/>
            <circle class="pt-pupil" cx="41.2" cy="43" r="2.3"/>
            <circle class="pt-pupil" cx="59.2" cy="43" r="2.3"/>
            <circle class="pt-glint" cx="39.8" cy="41.5" r="1.2"/>
            <circle class="pt-glint" cx="57.8" cy="41.5" r="1.2"/>
          </g>
          <g class="pt-eye-happy">
            <path class="pt-happy-arc" d="M36.8 44 Q41 39 45.2 44"/>
            <path class="pt-happy-arc" d="M54.8 44 Q59 39 63.2 44"/>
          </g>
          <!-- 작은 황동 부리 -->
          <path class="pt-beak pt-stroke-thin" d="M47.5 46.5 L52.5 46.5 L50 51.2 Z"/>
          ${this._studyPetAccessoryNeckSVG(g.neck)}
          ${this._studyPetAccessoryEyesSVG(g.eyes)}
          ${this._studyPetAccessoryHeadSVG(g.head)}
        </g>`;
    } else {
      /* 기본: 치즈 고양이 — 따뜻한 크림·치즈 줄무늬 + 분홍 귀 + 살랑 꼬리 */
      body = `
        <g class="pt-tail">
          <path class="pt-cat-fur pt-stroke" d="M68 82 C84 82 89 70 84 61 C81 56 75 59 77 64 C79 68 75 74 68 75 Z"/>
          <circle class="pt-cream" cx="80.5" cy="60.5" r="2.6"/>
        </g>
        <g class="pt-body">
          <path class="pt-cat-fur pt-stroke" d="M31 85 C29 70 34 59 50 59 C66 59 71 70 69 85 Q68 88 62 88 H38 Q32 88 31 85 Z"/>
          <ellipse class="pt-cream" cx="50" cy="76.5" rx="10.5" ry="10"/>
          <ellipse class="pt-cream pt-stroke" cx="41" cy="86.2" rx="5.5" ry="3.4"/>
          <ellipse class="pt-cream pt-stroke" cx="59" cy="86.2" rx="5.5" ry="3.4"/>
          <!-- 귀 -->
          <path class="pt-cat-fur pt-stroke" d="M31 37 L28 21 L42 29 Z"/>
          <path class="pt-cat-fur pt-stroke" d="M69 37 L72 21 L58 29 Z"/>
          <path class="pt-ear-pink" d="M32.8 34 L31.2 25 L39 29.5 Z"/>
          <path class="pt-ear-pink" d="M67.2 34 L68.8 25 L61 29.5 Z"/>
          <!-- 머리 -->
          <ellipse class="pt-cat-fur pt-stroke" cx="50" cy="43" rx="22" ry="18.2"/>
          <!-- 크림 입 주변 -->
          <ellipse class="pt-cream" cx="50" cy="51.2" rx="10" ry="6.2"/>
          <!-- 이마·볼 치즈 줄무늬 -->
          <path class="pt-cat-stripe" d="M46 27 L46.6 31.5 M50 25.8 L50 31.2 M54 27 L53.4 31.5"/>
          <path class="pt-cat-stripe" d="M29.5 42.5 L34 43.2 M70.5 42.5 L66 43.2"/>
          <!-- 볼터치 -->
          <ellipse class="pt-blush" cx="34.5" cy="48.5" rx="3.8" ry="2.2"/>
          <ellipse class="pt-blush" cx="65.5" cy="48.5" rx="3.8" ry="2.2"/>
          <!-- 수염 -->
          <path class="pt-whisker" d="M24 46 L31 47 M24 50 L31 50 M76 46 L69 47 M76 50 L69 50"/>
          <!-- 눈 -->
          <g class="pt-eye-open">
            <circle class="pt-pupil" cx="41" cy="43" r="3.2"/>
            <circle class="pt-pupil" cx="59" cy="43" r="3.2"/>
            <circle class="pt-glint" cx="39.8" cy="41.7" r="1.2"/>
            <circle class="pt-glint" cx="57.8" cy="41.7" r="1.2"/>
          </g>
          <g class="pt-eye-happy">
            <path class="pt-happy-arc" d="M37 44 Q41 39.2 45 44"/>
            <path class="pt-happy-arc" d="M55 44 Q59 39.2 63 44"/>
          </g>
          <!-- 분홍 코 + 귀여운 ω 입 -->
          <path class="pt-nose-pink" d="M48.2 46.5 L51.8 46.5 L50 48.6 Z"/>
          <path class="pt-mouth" d="M46.6 50.2 Q48.3 52 50 49.8 Q51.7 52 53.4 50.2"/>
          ${this._studyPetAccessoryNeckSVG(g.neck)}
          ${this._studyPetAccessoryEyesSVG(g.eyes)}
          ${this._studyPetAccessoryHeadSVG(g.head)}
        </g>`;
    }

    return `<g class="st-pet">${body}${hearts}</g>`;
  },

  /* 시트 상단 클로즈업 펫 무대 내부 SVG (viewBox 0 0 180 138) */
  _studyPetStageInner(kind, gear) {
    return `
      <ellipse class="pt-stage-halo" cx="90" cy="76" rx="54" ry="44"/>
      <ellipse class="pt-cushion-shadow" cx="90" cy="119" rx="48" ry="8"/>
      <path class="pt-cushion pt-stroke" d="M44 114 Q90 105 136 114 Q140 122 130 125 Q90 131 50 125 Q40 122 44 114 Z"/>
      <path class="pt-cushion-seam" d="M52 117 Q90 111 128 117"/>
      <g transform="translate(30, 8) scale(1.2)">
        ${this._studyPetSVG(kind, gear, true)}
      </g>`;
  },

  /* 모노라인 서재 + 동화책 펫이 함께 있는 SVG (라이트: 낮 창가 / 다크: 밤 램프 서재) */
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
      ${stackLayers >= 2 ? '<rect class="st-fill st-ink" x="122" y="138" width="64" height="7" rx="1.5"/>' : ''}
      ${stackLayers >= 1 ? '<rect class="st-fill st-ink" x="126" y="132" width="58" height="6" rx="1.5"/>' : ''}
      <path class="st-fill st-ink" d="M118 145 Q138 141 154 144 Q170 141 190 145 L186 126 Q169 123 154 127 Q139 123 122 126 Z"/>
      <line class="st-muted" x1="154" y1="127" x2="154" y2="144"/>
      <line class="st-muted" x1="128" y1="132" x2="148" y2="132"/>
      <line class="st-muted" x1="128" y1="137" x2="146" y2="137"/>
      <line class="st-muted" x1="160" y1="132" x2="179" y2="132"/>
      ${st.mine > 0 ? '<path class="st-brass" d="M154 144 v9 l3-2.5 l3 2.5 v-9"/>' : ''}`;

    const lampGlow = st.lampOn
      ? `<polygon class="st-glow" points="236,105 262,105 282,146 194,146"/>
         <circle class="st-bulb" cx="249" cy="107" r="4"/>`
      : '';

    const kind = this._studyCompanion();
    const gear = this._studyGear();

    return `<svg class="st-svg" viewBox="0 0 340 164" role="img" aria-label="나의 작은 서재 선반과 동반자">
      <g class="st-scene">
        <!-- 왼쪽 창문 (라이트: 햇살 / 다크: 초승달과 별) -->
        <g class="st-win">
          <path class="st-fill st-muted" d="M26 88 V36 A26 26 0 0 1 78 36 V88 Z"/>
          <line class="st-muted" x1="52" y1="10" x2="52" y2="88"/>
          <line class="st-muted" x1="26" y1="52" x2="78" y2="52"/>
          <g class="st-win-day">
            <line class="st-brass" x1="36" y1="28" x2="46" y2="40" opacity=".55"/>
            <line class="st-brass" x1="44" y1="22" x2="50" y2="30" opacity=".45"/>
          </g>
          <g class="st-win-night">
            <path class="st-brass" d="M44 29 A7 7 0 1 0 49 40 A5.5 5.5 0 1 1 44 29 Z"/>
            <circle class="st-brass-fill" cx="64" cy="30" r="1.2"/>
            <circle class="st-brass-fill" cx="68" cy="42" r="1"/>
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

        <!-- 책상 위: 찻잔 · 수첩(백과사전) · 황동 스탠드 -->
        <g class="st-cup">
          <path class="st-fill st-ink" d="M88 133 h13 v10 a4 4 0 0 1 -4 4 h-5 a4 4 0 0 1 -4 -4 z"/>
          <path class="st-ink" d="M101 136 h3 a3 3 0 0 1 0 5.5 h-3"/>
          ${st.lampOn ? '<path class="st-muted" d="M93 128 q-2 -3 0 -6 M97 128 q2 -3 0 -6"/>' : ''}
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
      </g>

      <!-- 책상 왼쪽 방석 위의 살아 숨 쉬는 서재 동반자 펫 -->
      <ellipse class="pt-cushion-mini" cx="50" cy="145.5" rx="22" ry="3.2"/>
      <g transform="translate(21, 94) scale(0.58)">
        ${this._studyPetSVG(kind, gear, false)}
      </g>
    </svg>`;
  },

  /* 홈 > 나의 기록 맨 위 카드 HTML */
  _studyCardHTML() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const customName = this._studyPetName();
    const chips = [
      customName ? `${customName}${this._studyJosa(customName, '과', '와')} 함께` : '',
      st.entries ? `표제어 ${st.entries}` : '',
      st.mine ? `내 언어 ${st.mine}` : '',
      st.books ? `작품 ${st.books}` : '',
      st.diaries ? `일기 ${st.diaries}` : '',
      st.relics.length ? `보물 ${st.relics.length}` : '',
    ].filter(Boolean);
    const sc = this._studyCurrentScene(st);
    const quote = sc.lines[0];
    return `<section class="hm-study" id="hmStudySlot">
      <button type="button" class="hm-study__card" onclick="Mob.studyInspect()">
        <div class="hm-study__head">
          <span class="ency-cover__kicker">나의 작은 서재</span>
          <span class="hm-study__hint">서재 들여다보기 ›</span>
        </div>
        ${this._studyDioramaHTML(st, false)}
        <p class="hm-study__quote"><b>${e(quote.who)}</b>${e(quote.text)}</p>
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

  /* 서재 들여다보기 시트 — 인터랙티브 펫 무대 + 친구 고르기 + 꾸미기 + 서재 오브제 안내 */
  studyInspect() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const cur = this._studyCompanion();
    const gear = this._studyGear();
    const curMeta = this._COMPANIONS.find(c => c.id === cur) || this._COMPANIONS[0];
    const customName = this._studyPetName(cur);

    const picks = this._COMPANIONS.map(c =>
      `<button type="button" class="work-kind${c.id === cur ? ' is-on' : ''}" data-pet-kind="${c.id}" aria-pressed="${c.id === cur}" onclick="Mob.studySetCompanion('${c.id}')">${e(c.label)}</button>`
    ).join('');

    const gearRows = this._PET_GEAR_SLOTS.map(grp => {
      const btns = grp.items.map(it => {
        const on = gear[grp.slot] === it.id;
        return `<button type="button" class="st-gear-chip${on ? ' is-on' : ''}" data-pet-slot="${grp.slot}" data-pet-val="${it.id}" aria-pressed="${on}" onclick="Mob.studySetGear('${grp.slot}','${it.id}')">${e(it.label)}</button>`;
      }).join('');
      return `<div class="st-gear-row">
        <span class="st-gear-lbl">${e(grp.label)}</span>
        <div class="st-gear-chips" role="radiogroup" aria-label="${e(grp.label)} 꾸미기">${btns}</div>
      </div>`;
    }).join('');

    const rows = [
      { name: '선반의 책', desc: st.bookCount ? `읽은 작품 ${st.books}편과 백과사전 ${st.entries}개 항목으로 ${st.bookCount}권이 꽂혀 있어요.` : '지식을 읽거나 작품 감상을 남기면 책이 한 권씩 꽂혀요.' },
      { name: '책상 위 램프', desc: st.lampOn ? `내 문장 ${st.mine}줄과 기록 덕분에 서재에 따뜻한 불이 켜져 있어요.` : '오늘의 일기나 내 생각을 한 줄 남기면 램프에 불이 켜져요.' },
      { name: '벽면 엽서', desc: st.diaries ? `일기 ${st.diaries}장${st.countries ? ` · 다녀온 나라 ${st.countries}곳` : ''}이 벽에 걸려 있어요.` : '오늘의 한 페이지를 남기면 벽에 엽서가 하나씩 걸려요.' },
      { name: '선반의 보물', desc: st.relics.length ? st.relics.map(r => r.name).join(', ') + '이 놓여 있어요.' : '지식 지도에서 길 하나를 끝까지 걸으면 첫 보물이 올라와요.' },
    ];

    const sc = this._studyCurrentScene(st);
    const firstLine = sc.lines[this._sceneTapIdx % sc.lines.length];
    const isPet = this._studySheetTab === 'pet';

    this._dySheet(`
      <p class="ency-cover__kicker">나의 작은 서재</p>
      <h3 class="dy-title">${e(p.title)}</h3>
      <p class="dy-next">${e(p.sub)}</p>

      <div class="st-tabs" role="tablist" aria-label="서재 보기 전환">
        <button type="button" class="st-tab${!isPet ? ' is-on' : ''}" role="tab" data-st-tab="scene" aria-selected="${!isPet}" onclick="Mob.studySwitchTab('scene')">세라의 서재</button>
        <button type="button" class="st-tab${isPet ? ' is-on' : ''}" role="tab" data-st-tab="pet" aria-selected="${isPet}" onclick="Mob.studySwitchTab('pet')">동반자 꾸미기</button>
      </div>

      <!-- 탭 1: 세라와 녹스의 살아있는 서재 (1단계 수채화 연출 + 2단계 루프 영상 슬롯) -->
      <div id="stTabScene"${isPet ? ' hidden' : ''}>
        ${this._studyDioramaHTML(st, true)}
        <button type="button" class="st-dialogue" id="stSceneSay" onclick="Mob.studySceneTap(el('stDioramaBtn'))">
          <span class="st-dialogue__who" id="stSceneWho">${e(firstLine.who)}</span>
          <span class="st-dialogue__txt" id="stSceneTxt">${e(firstLine.text)}</span>
          <span class="st-dialogue__hint">톡 눌러 다음 이야기 듣기</span>
        </button>
        <div class="hm-study__art is-sheet" id="stSheetDesk">${this._studySVG(st)}</div>
        <ul class="st-list">${rows.map(r => `<li><b>${e(r.name)}</b><span>${e(r.desc)}</span></li>`).join('')}</ul>
      </div>

      <!-- 탭 2: 서재 동반자 쓰다듬기 · 이름 짓기 · 꾸미기 -->
      <div id="stTabPet"${!isPet ? ' hidden' : ''}>
        <div class="st-stage">
          <button type="button" class="st-stage__pet" id="stPetStageBtn" onclick="Mob.studyPetTap(this)" aria-label="서재 동반자 쓰다듬기">
            <svg class="st-stage__svg" id="stStageSvg" viewBox="0 0 180 138" role="img" aria-label="서재 동반자 일러스트">
              ${this._studyPetStageInner(cur, gear)}
            </svg>
          </button>
          <div class="st-name-bar" id="stNameBar">
            <span class="st-name-tag" id="stPetNameLbl">${e(customName || curMeta.label)}</span>
            <button type="button" class="st-name-edit" onclick="Mob.studyToggleNameEdit(true)">
              <i class="ti ti-pencil" aria-hidden="true"></i>
              <span id="stPetNameAct">${customName ? '이름 바꾸기' : '이름 지어주기'}</span>
            </button>
          </div>
          <form class="st-name-form" id="stNameForm" onsubmit="Mob.studySaveName(event)" hidden>
            <input type="text" id="stNameInput" class="st-name-input" maxlength="12" value="${e(customName)}" placeholder="예: 모찌, 녹스, 별이" aria-label="서재 동반자 이름"/>
            <button type="submit" class="st-name-save">저장</button>
            <button type="button" class="st-name-cancel" onclick="Mob.studyToggleNameEdit(false)" aria-label="취소"><i class="ti ti-x"></i></button>
          </form>
          <p class="st-stage__say" id="stPetSay" aria-live="polite">${e(this._studyIdleHint(cur))}</p>
        </div>

        <div class="st-pick">
          <p class="en-card-lbl">친구 고르기</p>
          <div class="work-kinds" role="radiogroup" aria-label="서재 동반자 고르기">${picks}</div>
          <p class="st-pick__note" id="stPetNote">${e(curMeta.note)}</p>
        </div>

        <div class="st-gear">
          <p class="en-card-lbl">작은 꾸미기</p>
          ${gearRows}
        </div>
      </div>

      <div class="en-card-actions">
        <button type="button" class="rd-save" onclick="Mob.dyClose();Mob.switchView('summary', el('bnSummary'));Mob.footTab('all')">백과사전 펼치기</button>
        <button type="button" class="hm-link" onclick="Mob.dyClose()">닫기</button>
      </div>`, '나의 작은 서재');
  },

});
