/**
 * study.js — 나의 작은 서재 (프린세스 메이커 3 수채화 미니 방 · 일러스트 · 5종 수호 펫)
 * ──────────────────────────────────────────────────────────────────────────────
 * 홈 > 나의 기록 맨 위에 놓이는 '나의 작은 서재' 카드와 '서재 들여다보기' 3탭 시트.
 *  - 탭 1 [미니 방]: 4:3 쿼터뷰 3종 공간(밤 서재 · 낮 서재 · 북카페), 예쁜 5등신 세라 4포즈의
 *    2D 앞뒤좌우 이동(바닥 클릭 이동 포함) + 내가 고른 수호 펫 2마리의 독립 자율 산책 + 세라 6표정 60+ 대사.
 *  - 탭 2 [일러스트]: 세라와 녹스의 밤의 서재 수채화 디오라마(2단계 루프 영상 슬롯 포함) + 세라 6표정 앨범 + 서재 기록.
 *  - 탭 3 [동반자]: 공식 수채화 수호 펫 5종(녹스 · 보리 · 미네르바 · 루멘 · 솔) 쓰다듬기 · 이름 짓기 · 미니 방 함께 두기.
 */
'use strict';

Object.assign(Mob, {

  /* 현재 쌓인 기록을 서재 오브제 수치와 분야 비중으로 요약 */
  _studyStats() {
    const items = state.items || [];
    const lifeList = [...items.filter(i => i && i.contentType === 'life'), ...(state.lifeItems || [])];
    const seenLife = new Set();
    const diaries = lifeList.filter(i => {
      const k = i?.id || `${i?.date || ''}:${String(i?.text || '').slice(0, 16)}`;
      if (seenLife.has(k)) return false;
      seenLife.add(k);
      return true;
    });
    const books   = items.filter(i => i && (i.contentType === 'book' || i.category === 'book'));
    const ency    = state.ency;
    const fields  = {};
    (ency?.knowledge || []).forEach(f => {
      const cnt = typeof f.count === 'number'
        ? f.count
        : (f.branches || []).reduce((n, b) => n + (b.entries?.length || 0), 0);
      fields[f.id] = Math.max(fields[f.id] || 0, cnt);
    });
    (state.courses?.fields || []).forEach(f => {
      const doneCnt = (f.groups || []).reduce((n, g) => n + (g.courses || []).reduce((m, c) => m + (c.done || 0), 0), 0);
      if (doneCnt > (fields[f.id] || 0)) fields[f.id] = doneCnt;
    });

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

  /* 공부·기록 완료 시 어떤 소양이 얼마나 자랐는지 즉각 알려 주는 토스트 */
  _growthGainToast(gains, baseMsg) {
    const msg = this._growth ? this._growth.formatGainToast(gains, baseMsg) : String(baseMsg || '');
    if (msg && typeof toast === 'function') toast(msg, 'ok', 3400);
  },

  /* 6대 지성 소양 & 현재 선택된 파트너의 동반 성장 계산 */
  _studyGrowth() {
    if (!this._growth) return null;
    return this._growth.computeGrowth({
      courses: state.courses,
      ency: state.ency,
      items: state.items,
      lifeItems: state.lifeItems,
      english: state.english,
      record: state.record,
      days: state.days,
      today: typeof toLocalDateStr === 'function' ? toLocalDateStr(new Date()) : undefined,
    });
  },

  _studyPmHudOn() {
    try {
      const v = localStorage.getItem('study-pm-hud');
      return v === null ? true : v === '1';
    } catch { return true; }
  },

  studyTogglePmHud() {
    const next = !this._studyPmHudOn();
    try { localStorage.setItem('study-pm-hud', next ? '1' : '0'); } catch {}
    document.querySelectorAll('[data-rm-pm-hud]').forEach(hud => { hud.hidden = !next; });
    document.querySelectorAll('[data-study-room].is-interactive').forEach(rm => { rm.classList.toggle('is-hud-on', next); });
    document.querySelectorAll('[data-rm-hud-btn]').forEach(btn => {
      btn.classList.toggle('is-on', next);
      btn.setAttribute('aria-pressed', String(next));
      btn.textContent = next ? '소양 창 닫기' : '소양 창';
    });
  },

  _studyPmDatePlaqueHTML(dp, cls = '') {
    if (!dp) return '';
    const e = s => this._hmEsc(s);
    return `<div class="rm-pm-cal${cls ? ` ${cls}` : ''}" aria-label="${e(dp.topLabel)} · ${e(dp.monthEng)} ${e(dp.dayNum)}">
      <div class="rm-pm-cal__top">${e(dp.topLabel)}</div>
      <div class="rm-pm-cal__body">
        <span class="rm-pm-cal__md"><em>${e(dp.monthEng)}</em><small>${e(dp.dowEng)}</small></span>
        <strong class="rm-pm-cal__day">${e(dp.dayNum)}</strong>
      </div>
    </div>`;
  },

  _studyPmStatRowsHTML(facets, mode = 'card') {
    const e = s => this._hmEsc(s);
    return `<ul class="pm-stat-list is-${mode}" aria-label="6대 지성 소양 수치">
      ${(facets || []).map(f => {
        const chars = [...String(f.label || '').replace(/\s+/g, '')];
        const labelSpans = chars.map(ch => `<i>${e(ch)}</i>`).join('');
        const trendCls = f.trend === 2 ? ' is-fast' : f.trend === 1 ? ' is-up' : '';
        return `<li class="pm-stat-row${trendCls}">
          <span class="pm-stat-lbl" aria-hidden="true">${labelSpans}</span>
          <span class="sr-only">${e(f.label)}</span>
          <span class="pm-stat-colon" aria-hidden="true">:</span>
          <strong class="pm-stat-val">${f.score}</strong>
          <span class="pm-stat-track" aria-hidden="true"><i class="pm-stat-fill" style="width:${f.pct}%"></i></span>
          <span class="pm-stat-trend" aria-label="${e(f.trendLabel)}">${e(f.trendMark)}</span>
        </li>`;
      }).join('')}
    </ul>`;
  },

  _studyCompanionCardHTML(g, hero) {
    if (!g || !this._growth) return '';
    const e = s => this._hmEsc(s);
    const cg = this._growth.companionGrowth(g, hero);
    return `<div class="hm-growth-card" data-hm-growth>
      <div class="hm-growth__top">
        <div class="hm-growth__who">
          <img class="hm-growth__av" src="${e(hero.avatar)}" alt="${e(hero.name)}" decoding="async"/>
          <div class="hm-growth__meta">
            <span class="hm-growth__kicker">동반 성장 수첩 · ${e(g.stage.label)} 단계</span>
            <h4 class="hm-growth__title">${e(cg.partnerTitle)}</h4>
            <p class="hm-growth__sub">${e(cg.headline)}</p>
          </div>
        </div>
        ${this._studyPmDatePlaqueHTML(g.datePlaque, 'is-card')}
      </div>
      ${this._studyPmStatRowsHTML(g.facets, 'card')}
      <p class="hm-growth__quote">“${e(cg.quote)}”</p>
      <div class="hm-growth__acts">
        <button type="button" class="rd-save hm-growth__btn" onclick="Mob.studyOpenGrowthSheet(false)">함께 쌓은 성장 일지 (${g.doneMilestones}/${g.milestones.length})</button>
        <button type="button" class="hm-link hm-growth__compass-btn" onclick="Mob.openShareCard('companion')">엽서 만들기</button>
        <button type="button" class="hm-link hm-growth__compass-btn" onclick="Mob.switchView('summary', el('bnSummary'));Mob.footTab('review')">나침반 ›</button>
      </div>
    </div>`;
  },

  studyOpenGrowthSheet(fromInspect = false) {
    const g = this._studyGrowth();
    if (!g || !this._growth) return;
    const e = s => this._hmEsc(s);
    const hero = this._studyHeroMeta();
    const cg = this._growth.companionGrowth(g, hero);
    const nextHint = g.stage.next
      ? `다음 ‘${this._growth.STAGES.find(s => s.min === g.stage.next)?.label || '심화'}’ 단계까지 ${g.stage.remain}점 남았어요`
      : '가장 깊은 석학의 서재 단계에 도달했어요';

    const facetRows = cg.facetNotes.map(f => {
      const trendBadge = f.trend === 2 ? '집중 성장 ||▶' : f.trend === 1 ? '성장 중 |▶' : '';
      return `<li class="gr-sheet-facet">
        <div class="gr-sheet-facet__hd">
          <b>${e(f.label)} <small>${e(f.short)}</small></b>
          <span class="gr-sheet-facet__num">${f.score}${trendBadge ? ` <em>${e(trendBadge)}</em>` : ''}</span>
        </div>
        <div class="pm-stat-track is-sheet" aria-hidden="true"><i class="pm-stat-fill" style="width:${f.pct}%"></i></div>
        <p class="gr-sheet-facet__desc">${e(f.desc)} — <span>${e(f.detail)}</span></p>
      </li>`;
    }).join('');

    const msRows = g.milestones.map(m => `<li class="gr-ms-item${m.done ? ' is-done' : ''}">
      <span class="gr-ms-mark" aria-hidden="true">${m.done ? '◆' : '◇'}</span>
      <div class="gr-ms-txt">
        <b>${e(m.label)}</b>
        <small>${e(m.desc)}</small>
      </div>
      <span class="gr-ms-prog">${e(m.progressText)}</span>
    </li>`).join('');

    const unlocks = this._growth.evaluateUnlocks(g);
    const unlockRows = unlocks.items.map(u => `<li class="gr-unlock-item${u.achieved ? ' is-done' : ''}">
      <div class="gr-unlock-hd">
        <span class="gr-unlock-kind">${e(u.kind)}</span>
        <span class="gr-unlock-st">${e(u.statusLabel)}</span>
      </div>
      <b class="gr-unlock-title">${e(u.title)}</b>
      <small class="gr-unlock-desc">${e(u.desc)}</small>
    </li>`).join('');

    this._dySheet(`
      <p class="ency-cover__kicker">동반 성장 일지</p>
      <div class="gr-sheet-hero">
        <img class="gr-sheet-hero__av" src="${e(hero.avatar)}" alt="${e(hero.name)}" decoding="async"/>
        <div class="gr-sheet-hero__txt">
          <h3 class="dy-title">${e(cg.partnerTitle)}</h3>
          <p class="dy-next">${e(g.stage.label)} 단계 · 총 소양 ${g.totalScore}점</p>
        </div>
      </div>
      <div class="gr-stage-bar">
        <div class="gr-stage-bar__track" aria-hidden="true"><i style="width:${g.stage.progressPct}%"></i></div>
        <p class="gr-stage-bar__note">${e(g.stage.desc)} (${e(nextHint)})</p>
      </div>
      <blockquote class="gr-sheet-quote">“${e(cg.quote)}”</blockquote>

      <h4 class="gr-sec-hd">6대 지성 소양 상세</h4>
      <ul class="gr-sheet-facets">${facetRows}</ul>

      <h4 class="gr-sec-hd">함께 이룬 성장 이정표 <small>${g.doneMilestones} / ${g.milestones.length}</small></h4>
      <ul class="gr-ms-list">${msRows}</ul>

      <h4 class="gr-sec-hd">소양 성장 혜택 · 해금 현황 <small>정식 달성 ${unlocks.achievedCount} / ${unlocks.totalCount}</small></h4>
      <p class="gr-unlock-beta">지금은 베타 기간이라 모든 공간과 의상을 자유롭게 체험할 수 있어요. 정식 달성 시 전용 배지와 특별 대화가 함께 기록돼요.</p>
      <ul class="gr-unlock-list">${unlockRows}</ul>

      <div class="en-card-actions">
        ${fromInspect
          ? `<button type="button" class="rd-save" onclick="Mob.studyInspect()">‹ 서재 미니 방으로</button>`
          : `<button type="button" class="rd-save" onclick="Mob.openShareCard('companion')">동반자 엽서 만들기</button>`}
        <button type="button" class="hm-link" onclick="Mob.dyClose()">닫기</button>
      </div>`, '함께 쌓은 성장 일지');
  },

  /* 프린세스 메이커식 '지금의 나' 한 줄 칭호 */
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

  /* ── 아카이브 공식 오리지널 수채화 수호 펫 5종 ── */
  _COMPANIONS: [
    {
      id: 'bcat',
      defaultName: '녹스',
      label: '녹스',
      role: '밤의 사서 · 검은 고양이',
      charm: '귀 뒤 황동 깃펜 · 열린 책과 열쇠 메달 · 금빛 꼬리',
      img: 'img/study/nox_idle.png',
      walkImg: 'img/study/nox_idle.png',
      note: '살짝 도도하지만 누구보다 내 성장을 챙겨 주는 밤의 서재 지킴이에요.',
      dayLines: [
        '골골… 오늘 공부도 제법 진지하게 했군. 칭찬해 주지.',
        '귀 뒤 깃펜 만지지 마—뭐, 잠깐 정도는 괜찮지만.',
        '서재 문은 언제든 열려 있어. 내일도 같이 펼쳐 보자.',
      ],
      nightLines: [
        '어이, 오늘 한 편은 읽고 자야지. 램프 켜 두고 기다렸어.',
        '골골… 밤의 서재는 우리 둘만의 비밀 공간이야.',
      ],
    },
    {
      id: 'shiba',
      defaultName: '보리',
      label: '보리',
      role: '아침 배달부 · 시바 강아지',
      charm: '숲색 손수건 · 황동 밀랍 봉인 편지 가방',
      img: 'img/study/dog_idle.png',
      walkImg: 'img/study/dog_walk.png',
      note: '작은 가죽 우편가방에 매일의 이야기를 담아 달려와 주는 다정한 친구예요.',
      dayLines: [
        '멍! 오늘의 편지 두루마리를 가방에 꼭 챙겨 왔어요!',
        '꼬리 살랑살랑! 쓰다듬어 주니까 힘이 불끈 나요!',
        '산책처럼 가볍게 오늘 한 편 같이 보러 갈까요?',
      ],
      nightLines: [
        '오늘 하루도 정말 고생 많았어요! 내일 아침에도 달려올게요.',
        '가방 속에 내일 읽을 이야기도 살짝 담아 두었답니다!',
      ],
    },
    {
      id: 'owl',
      defaultName: '미네르바',
      label: '미네르바',
      role: '지혜의 안내자 · 흰 올빼미',
      charm: '둥근 황동 안경 · 세이지 목도리 · 올리브 잎 브로치',
      img: 'img/study/owl_idle.png',
      walkImg: 'img/study/owl_idle.png',
      note: '둥근 안경 너머로 내가 흘려보낸 문장까지 고요히 기억해 주는 사서 올빼미예요.',
      dayLines: [
        '호오… 차곡차곡 쌓인 지혜가 서재에 은은히 스며들고 있어요.',
        '서두르지 않아도 괜찮아요. 천천히 읽은 문장이 오래 남는 법이죠.',
        '안경을 고쳐 쓰고 오늘의 기록을 꼼꼼히 살펴보았답니다.',
      ],
      nightLines: [
        '밤의 서재는 올빼미가 제일 좋아하는 고요한 시간이에요.',
        '호오… 지난 기록과 오늘의 생각이 조용히 이어지고 있네요.',
      ],
    },
    {
      id: 'fox',
      defaultName: '루멘',
      label: '루멘',
      role: '호기심 길잡이 · 서재 여우',
      charm: '황동 나침반 목걸이 · 밤하늘 별가루 꼬리',
      img: 'img/study/fox_idle.png',
      walkImg: 'img/study/fox_idle.png',
      note: '꼬리 끝에 만년필 잉크와 별가루를 품고 새로운 항로를 찾아다니는 탐험가예요.',
      dayLines: [
        '나침반 바늘이 반짝였어! 오늘 진짜 흥미로운 이야기가 숨어 있나 봐!',
        '여행 다녀온 사진이나 메모, 서재 벽에 더 걸어 두자!',
        '별가루 꼬리를 흔들며 새 분야가 열리길 기다리고 있어!',
      ],
      nightLines: [
        '밤하늘이 깊어질수록 내 꼬리 끝 별가루도 더 밝게 빛나!',
        '오늘은 지식 지도에서 어떤 대륙을 탐험해 볼까?',
      ],
    },
    {
      id: 'cat',
      defaultName: '솔',
      label: '솔',
      role: '햇살 응원단장 · 치즈 고양이',
      charm: '숲색 별 목도리 · 버건디 리본 책갈피 · 따뜻한 찻잔',
      img: 'img/study/cat_idle.png',
      walkImg: 'img/study/cat_idle.png',
      note: '지친 날에도 따뜻한 차와 책갈피를 건네며 곁을 지켜 주는 포근한 치즈냥이에요.',
      dayLines: [
        '그르렁… 오늘은 바빴구나? 한 줄만 읽어도 충분히 잘한 거야.',
        '읽던 페이지 잃어버리지 않게 빨간 리본 책갈피 챙겨 뒀어!',
        '따뜻한 차 한 모금 마시고 천천히 쉬었다 가자.',
      ],
      nightLines: [
        '네 서재가 어제보다 조금 더 따뜻해진 것 같아. 수고 많았어!',
        '그르렁… 오늘 밤은 푹 쉬고 내일 또 햇살 창가에서 만나자.',
      ],
    },
  ],

  /* ── 세라 표정 6종 앨범 메타데이터 ── */
  _SERA_EXPRS: [
    { id: 'smile',   label: '온화한 미소', line: '오늘도 서재에 들러 주셨네요. 편안하게 둘러보세요.' },
    { id: 'focus',   label: '진지한 집중', line: '방금 읽은 문장의 행간을 천천히 곱씹어 보고 있어요.' },
    { id: 'sparkle', label: '별빛 감탄',   line: '우와, 이런 이야기는 처음 알았어요! 얼른 수첩에 적어 둬야지!' },
    { id: 'shy',     label: '수줍은 인사', line: '이렇게 자주 찾아와 주시니 조금 부끄럽지만 정말 기뻐요.' },
    { id: 'sleepy',  label: '새벽 졸림',   line: '하암… 밤이 많이 깊었네요. 무리하지 말고 곧 쉬어요.' },
    { id: 'proud',   label: '뿌듯한 웃음', line: '차곡차곡 쌓인 기록을 보면 정말 마음이 든든해져요!' },
  ],

  _petTapIdx: 0,
  _petTapTimer: null,
  _sceneTapIdx: 0,
  _sceneTapTimer: null,
  _studySheetTab: 'room',
  _tcDatapack: null,
  _tcDatapackPromise: null,
  _breakTalkIdx: 0,
  _activeBreakTalk: null,
  _focusState: {
    active: false,
    running: false,
    durationMin: 25,
    remainingSec: 25 * 60,
    timer: null,
    buffLabel: '',
  },

  /* study.js 주인공 ID ↔ Track C 슬라이스·데이터팩 ID 매핑 */
  _TC_HERO_MAP: {
    sera: 'sera', lina: 'lina', hayoon: 'hayoon', claire: 'claire', moa: 'moa',
    hajun: 'kyle', seowoo: 'noah', eunsung: 'theo', taeo: 'leon', juwon: 'yujin',
  },
  _TC_THEME_LABELS: {
    office: '오피스',
    study: '스터디',
    sporty: '스포티',
    spa: '실내 스파',
    homewear: '홈웨어',
  },

  /* ── 아카이브 공식 2.5등신 미니어처 주인공 10인 (여 5인 + 남 5인 · 프메3 수채화) ── */
  _HEROES: [
    {
      id: 'sera', name: '세라', gender: 'f', role: '고전 서재의 아가씨', avatar: 'img/study/av_sera.jpg', hasExpr: true,
      lines: [
        '사각사각… 오늘 읽은 이야기를 수첩에 정리하고 있어요.',
        '서두르지 않아도 돼요. 매일 쌓인 한 줄이 나를 만드니까요.',
        '바닥을 톡 누르면 제가 총총 걸어가 드릴게요!',
        '책장 사이에서 전에 밑줄 쳐 둔 구절을 다시 찾았어요!',
      ],
    },
    {
      id: 'lina', name: '리나', gender: 'f', role: '별빛 천문대의 탐구자', avatar: 'img/study/av_lina.jpg', hasExpr: false,
      lines: [
        '잠깐만요, 혼천의 각도를 재고 있었어요! 오늘 원리 진짜 흥미롭죠?',
        '안경 너머로 보니 어제 읽은 과학이랑 오늘 이야기가 딱 이어져요!',
        '별빛 천문대 배경으로 바꾸면 밤하늘이 훨씬 잘 보여요.',
        '메모는 꼼꼼할수록 좋죠! 오늘 핵심 한 줄도 얼른 적어 뒀어요.',
      ],
    },
    {
      id: 'hayoon', name: '하윤', gender: 'f', role: '비 오는 카페의 산책가', avatar: 'img/study/av_hayoon.jpg', hasExpr: false,
      lines: [
        '오늘 하루도 작은 여행처럼 수첩에 접어 두는 중이에요!',
        '유럽 거리나 파리, 교토 배경에 오면 당장이라도 떠나고 싶어져요.',
        '창밖 바람이 참 좋네요. 잠깐 차 한 잔 마시며 쉬었다 가요!',
        '사진이나 한 줄 일기가 쌓이면 그게 제일 멋진 여행 책이 되더라고요.',
      ],
    },
    {
      id: 'claire', name: '클레어', gender: 'f', role: '장미 살롱의 뮤즈', avatar: 'img/study/av_claire.jpg', hasExpr: false,
      lines: [
        '어머, 오늘도 빼먹지 않고 들러 주셨네요. 역시 멋지세요.',
        '장미 살롱이나 벽난로 서재는 역시 저랑 제일 잘 어울리지 않나요?',
        '우아하게 찻잔 하나 내려두고, 오늘의 예술과 교양을 음미해 봐요.',
        '하루 5분의 품격이 쌓이면 어느새 남다른 깊이가 생기는 법이죠.',
      ],
    },
    {
      id: 'moa', name: '모아', gender: 'f', role: '새벽 서재의 낭만 한량', avatar: 'img/study/av_moa.jpg', hasExpr: false,
      lines: [
        '음~ 인생 뭐 있나요, 따뜻한 차 한 잔 마시면서 천천히 읽어요!',
        '오늘은 바빴죠? 한 줄만 읽고 카펫에 앉아 멍 때려도 대성공이에요.',
        '겨울 눈 오는 밤 서재에서 이불 덮고 책 보는 게 세상 제일 행복해요.',
        '친구들이랑 나란히 앉아 있으니 공부할 맛도 살살 나네요~',
      ],
    },
    {
      id: 'hajun', name: '하준', gender: 'm', role: '겨울 벽난로의 건축가', avatar: 'img/study/av_hajun.jpg?v=2', hasExpr: false,
      lines: [
        '벽난로 불빛 아래서 오늘 읽은 구조를 천천히 복기하고 있었어.',
        '좋은 설계는 하루아침에 안 나와. 오늘 남긴 한 줄이 주춧돌이야.',
        '잠깐 쉬어 가도 괜찮아. 따뜻한 커피 한 잔 내려 뒀어.',
        '네 백과사전이 점점 두꺼워지는 걸 보니 제법 든든한데.',
      ],
    },
    {
      id: 'seowoo', name: '서우', gender: 'm', role: '햇살 서재의 다정한 기록가', avatar: 'img/study/av_seowoo.jpg?v=2', hasExpr: false,
      lines: [
        '어서 와요! 오늘도 서재 문 열어 주셔서 기분이 확 좋아졌어요.',
        '조금씩이라도 꾸준히 남기는 사람이 결국 제일 멀리 가더라고요.',
        '햇살 피트니스나 캠핑장 배경으로 바꿔서 기분 전환도 해 볼까요?',
        '오늘 읽은 이야기 중에 제일 기억에 남는 문장은 뭐였어요?',
      ],
    },
    {
      id: 'eunsung', name: '은성', gender: 'm', role: '새벽 천문대의 전략가', avatar: 'img/study/av_eunsung.jpg?v=2', hasExpr: false,
      lines: [
        '안경 너머로 보니 오늘 내용과 지난주 경제 편이 정확히 맞물리는군.',
        '표면적인 사건보다 그 이면의 원리를 짚어 두면 오래 남습니다.',
        '늦은 밤까지 고생이 많군요. 핵심 한 줄만 정리하고 쉬시죠.',
        '심화 비교표와 딜레마 편도 꼭 한번 열어 보길 권합니다.',
      ],
    },
    {
      id: 'taeo', name: '태오', gender: 'm', role: '자유로운 여행 탐험가', avatar: 'img/study/av_taeo.jpg?v=2', hasExpr: false,
      lines: [
        '오, 왔네! 오늘은 어느 나라 배경으로 떠나 볼까? 파리? 베네치아?',
        '운동 한 판 뛰고 와서 지식 한 편 딱 읽으면 머리가 엄청 맑아져!',
        '캠핑장 모닥불 앞에서 마시멜로 구우면서 책 읽는 게 최고지!',
        '지식 지도 새 항로가 엄청 늘었더라! 오늘 하나 뚫어 보자!',
      ],
    },
    {
      id: 'juwon', name: '주원', gender: 'm', role: '클래식 살롱의 큐레이터', avatar: 'img/study/av_juwon.jpg?v=2', hasExpr: false,
      lines: [
        '오늘도 정시에 서재에 오셨군요. 변함없는 루틴이 가장 큰 자산입니다.',
        '역사와 경제, 공학을 균형 있게 쌓아 가는 모습이 인상적입니다.',
        '잠시 차를 내어 두었습니다. 편안하게 오늘의 한 편을 음미하시죠.',
        '당신의 기록이 곧 한 권의 품격 있는 백과사전이 됩니다.',
      ],
    },
  ],

  _studyHeroId() {
    try {
      const v = localStorage.getItem('study-hero');
      return this._HEROES.some(h => h.id === v) ? v : 'sera';
    } catch { return 'sera'; }
  },

  _studyHeroMeta(id) {
    const k = id || this._studyHeroId();
    return this._HEROES.find(h => h.id === k) || this._HEROES[0];
  },

  _outfitsForHero(heroId) {
    const h = this._studyHeroMeta(heroId);
    /* 모아의 기본 office 스프라이트는 반신(다리 잘림)이므로 전신 완성본인 hc_office를 사용하도록 제외 */
    return this._OUTFITS.filter(o => (!o.gender || o.gender === h.gender) && !(h.id === 'moa' && o.id === 'office'));
  },

  studySetHero(id) {
    if (!this._HEROES.some(h => h.id === id)) return;
    try { localStorage.setItem('study-hero', id); } catch {}
    const hero = this._studyHeroMeta(id);
    // Ensure current outfit is valid for this hero
    const avail = this._outfitsForHero(id);
    if (!avail.some(o => o.id === this._studyOutfitId())) {
      try { localStorage.setItem('study-outfit', 'default'); } catch {}
    }
    this._roomState.seq += 1;
    const gHero = this._studyGrowth();
    const cgHero = gHero && this._growth ? this._growth.companionGrowth(gHero, hero) : null;
    this._roomState.bubble = (cgHero && gHero.totalScore > 0)
      ? cgHero.quote
      : hero.lines[this._roomState.seq % hero.lines.length];
    this._roomState.dialogWho = '';
    this._roomState.dialogTxt = '';
    this._roomState.expr = 'smile';
    this._roomPreloaded = false;
    this._studyRoomApplyDOM(0);
    document.querySelectorAll('[data-hero-pick]').forEach(b => {
      const on = b.getAttribute('data-hero-pick') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const banner = el('stRoomGrowthBanner');
    if (banner && cgHero) {
      const e = s => this._hmEsc(s);
      banner.innerHTML = `<div class="st-gr-bar__txt"><b>${e(cgHero.partnerTitle)}</b><small>${e(cgHero.headline)}</small></div><span class="st-gr-bar__cta">일지 ›</span>`;
    }
    const rail = el('rmOutfitsRail');
    if (rail) {
      const curO = this._studyOutfitId();
      const e = s => this._hmEsc(s);
      rail.innerHTML = `<span class="rm-rail-lbl">옷장</span>` + avail.map(o =>
        `<button type="button" class="rm-outfit-chip${curO === o.id ? ' is-on' : ''}" data-outfit-pick="${o.id}" aria-pressed="${curO === o.id}" onclick="Mob.studySetOutfit('${o.id}')">${e(o.label)}</button>`
      ).join('');
    }
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();
  },

  _OUTFITS: [
    { id: 'default',       label: '기본 서재복',      line: '익숙하고 단정한 기본 서재복으로 갈아입었어요!' },
    { id: 'christmas',     label: '크리스마스 산타',  line: '반짝이는 크리스마스 의상이에요! 마켓 트리 앞에서 사진 찍어요!' },
    { id: 'world_travel',  label: '세계여행 룩',      line: '여행 가방 챙겨서 세계여행 룩으로 갈아입었어요! 어디로 떠날까요?' },
    { id: 'shopping_hair', label: '상점가 헤어',      line: '헤어스타일을 살짝 바꿔 봤어요! 부티크 거리랑 잘 어울리죠?' },
    { id: 'winter',        label: '겨울 니트·코트',   line: '포근한 겨울 니트와 머플러예요! 벽난로 서재랑 딱이죠?' },
    { id: 'rainy',     label: '비 오는 카페',   line: '비 오는 날 유럽 카페에 어울리는 차분한 트렌치 코디예요!' },
    { id: 'hanbok',    label: '고운 한복',      line: '단아한 한복으로 갈아입었어요! 경복궁 한옥 서재와 정말 잘 어울려요.' },
    { id: 'ballroom',  label: '무도회 정장',    line: '달빛 아래 무도회 의상 어때요? 오늘만큼은 특별하게!' },
    { id: 'sports',    label: '스포츠웨어',     line: '가볍게 스트레칭하고 상쾌하게 하루를 시작해 봐요!' },
    { id: 'homewear',  label: '편한 홈웨어',    line: '편한 홈웨어로 갈아입으니까 서재가 한결 포근해졌어요.' },
    { id: 'beach',     label: '바캉스·수영복',  line: '지중해 해변과 수영장으로 떠날 준비 끝! 바람이 시원해요!' },
    { id: 'office',    gender: 'f', label: '오피스룩',       line: '단정한 오피스룩이에요! 오늘도 야무지게 기록해 볼까요?' },
    { id: 'qipao',     gender: 'f', label: '치파오',         line: '고운 비단 치파오로 갈아입었어요! 차 한 잔 하실래요?' },
    { id: 'croptee',   gender: 'f', label: '크롭티',         line: '산뜻하고 가벼운 크롭티 코디예요! 오늘 기분 최고네요!' },
    { id: 'shirt',     gender: 'f', label: '화이트 셔츠',    line: '아침 햇살에 넉넉한 화이트 셔츠와 커피 한 잔, 딱 좋아요!' },
    { id: 'slip',      gender: 'f', label: '실크 슬립',      line: '부드러운 실크 슬립이에요. 오늘 밤엔 차분하게 쉬어 갈까요?' },
    { id: 'hc_office', gender: 'f', label: '헤어 오피스',    line: '색다른 헤어스타일의 시크한 비서룩으로 변신해 봤어요!' },
    { id: 'hc_qipao',  gender: 'f', label: '벨벳 치파오',    line: '깊은 벨벳 빛깔의 치파오와 새 헤어스타일, 어때요?' },
    { id: 'hc_casual', gender: 'f', label: '헤어 캐주얼',    line: '머리 모양을 살짝 바꾸고 산뜻한 캐주얼로 갈아입었어요!' },
    { id: 'hc_bikini', gender: 'f', label: '비키니 바캉스',  line: '햇살 가득한 지중해 해변에 어울리는 바캉스 비키니예요!' },
    { id: 'hc_silk',   gender: 'f', label: '실크 비키니',    line: '하늘하늘한 실크 랩이 포인트인 해변 리조트 룩이에요!' },
  ],

  _studyOutfitId() {
    try {
      const v = localStorage.getItem('study-outfit');
      const avail = this._outfitsForHero(this._studyHeroId());
      return avail.some(o => o.id === v) ? v : 'default';
    } catch { return 'default'; }
  },

  studySetOutfit(id) {
    if (!this._OUTFITS.some(o => o.id === id)) return;
    try { localStorage.setItem('study-outfit', id); } catch {}
    const om = this._OUTFITS.find(o => o.id === id) || this._OUTFITS[0];
    clearInterval(this._roomState.actTimer);
    this._roomState.actTimer = null;
    this._roomState.actMode = null;
    if (this._roomState.action === 'special') this._roomState.action = 'idle';
    this._roomState.seq += 1;
    this._roomState.bubble = om.line;
    this._roomState.dialogWho = '';
    this._roomState.dialogTxt = '';
    this._roomState.expr = 'sparkle';
    this._roomPreloaded = false;
    this._studyRoomApplyDOM(0);
    this._studyRoomPreload();
    document.querySelectorAll('[data-outfit-pick]').forEach(b => {
      const on = b.getAttribute('data-outfit-pick') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();
  },

  /* ── 4:3 프메3 무광 수채화 미니 방 + 낮↔밤/노을 전환 7개 글로벌 공간 (총 44공간) ── */
  _ROOM_THEMES: [
    { id: 'auto',         label: '자동' },
    { id: 'tc_coworking', label: '코워킹 라운지', img: 'assets/backgrounds/bg_coworking_lounge_day.jpg', imgDay: 'assets/backgrounds/bg_coworking_lounge_day.jpg', imgDark: 'assets/backgrounds/bg_coworking_lounge_night.jpg', darkKind: '야간', tcSceneId: 'coworking_lounge', alt: '낮에는 햇살, 밤에는 스탠드 조명이 켜지는 따뜻한 코워킹 라운지' },
    { id: 'tc_paris',     label: '파리 센 강변',  img: 'assets/backgrounds/bg_travel_paris_seine_day.jpg', imgDay: 'assets/backgrounds/bg_travel_paris_seine_day.jpg', imgDark: 'assets/backgrounds/bg_travel_paris_seine_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_paris_seine', alt: '에펠탑과 고서점이 어우러진 파리 센 강변 산책로' },
    { id: 'tc_tokyo',     label: '도쿄 시바 공원', img: 'assets/backgrounds/bg_travel_tokyo_tower_day.jpg', imgDay: 'assets/backgrounds/bg_travel_tokyo_tower_day.jpg', imgDark: 'assets/backgrounds/bg_travel_tokyo_tower_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_tokyo_tower', alt: '도쿄 타워가 바라보이는 시바 공원 잔디 광장' },
    { id: 'tc_seoul',     label: '서울 한강 노을', img: 'assets/backgrounds/bg_travel_seoul_hangang_day.jpg', imgDay: 'assets/backgrounds/bg_travel_seoul_hangang_day.jpg', imgDark: 'assets/backgrounds/bg_travel_seoul_hangang_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_seoul_hangang', alt: '강바람과 노을빛이 아름다운 서울 한강 공원' },
    { id: 'tc_newyork',   label: '뉴욕 센트럴파크', img: 'assets/backgrounds/bg_travel_newyork_centralpark_day.jpg', imgDay: 'assets/backgrounds/bg_travel_newyork_centralpark_day.jpg', imgDark: 'assets/backgrounds/bg_travel_newyork_centralpark_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_newyork_centralpark', alt: '호수와 스카이라인이 펼쳐진 뉴욕 센트럴파크' },
    { id: 'tc_athens',    label: '아테네 플라카', img: 'assets/backgrounds/bg_travel_athens_plaka_day.jpg', imgDay: 'assets/backgrounds/bg_travel_athens_plaka_day.jpg', imgDark: 'assets/backgrounds/bg_travel_athens_plaka_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_athens_plaka', alt: '파르테논 신전이 올려다보이는 아테네 플라카 골목' },
    { id: 'tc_rome',      label: '로마 광장',     img: 'assets/backgrounds/bg_travel_rome_piazza_day.jpg', imgDay: 'assets/backgrounds/bg_travel_rome_piazza_day.jpg', imgDark: 'assets/backgrounds/bg_travel_rome_piazza_sunset.jpg', darkKind: '노을', tcSceneId: 'travel_rome_piazza', alt: '분수와 에스프레소 향이 어우러진 로마 광장' },
    { id: 'boutique',     label: '부티크 의상점', img: 'img/study/iso_boutique.jpg',    alt: '전신 거울과 행거, 점원 카운터가 있는 유럽 부티크 의상점', actScene: 'boutique' },
    { id: 'xmas_market',  label: '크리스마스 마켓', img: 'img/study/iso_xmas_market.jpg', alt: '대형 트리와 따뜻한 가판대 불빛이 반짝이는 유럽 크리스마스 마켓 광장', actScene: 'christmas' },
    { id: 'snow_blvd',    label: '눈꽃 가로수길', img: 'img/study/iso_snow_blvd.jpg',   alt: '눈꽃 가로등과 강변 산책로가 펼쳐진 겨울밤 거리', actScene: 'christmas' },
    { id: 'eu_class',     label: '유럽 강의실',   img: 'img/study/iso_eu_class.jpg',    alt: '햇살이 스며드는 복고풍 유럽 대학교 강의실', actScene: 'classroom' },
    { id: 'rainy_cafe',   label: '비 오는 카페',  img: 'img/study/iso_rainy_cafe.jpg',  alt: '비 내리는 유럽 골목의 따스한 카페 창가' },
    { id: 'gym',          label: '햇살 피트니스', img: 'img/study/iso_gym.jpg',         alt: '창밖 햇살이 가득한 나무 바닥 피트니스 짐', actScene: 'gym' },
    { id: 'pool',         label: '실내 수영장',   img: 'img/study/iso_pool.jpg',        alt: '채광 창이 반짝이는 따스한 실내 수영장', actScene: 'pool' },
    { id: 'bakery',       label: '유럽 베이커리', img: 'img/study/iso_bakery.jpg',      alt: '갓 구운 빵과 타르트가 진열된 따뜻한 유럽 베이커리' },
    { id: 'stationery',   label: '빈티지 문구점', img: 'img/study/iso_stationery.jpg',  alt: '만년필과 오래된 책이 가득한 빈티지 서점·문구점' },
    { id: 'flower_shop',  label: '햇살 꽃집',     img: 'img/study/iso_flower_shop.jpg', alt: '유리 천장으로 햇살이 쏟아지는 꽃집 온실' },
    { id: 'record_shop',  label: 'LP 레코드샵',   img: 'img/study/iso_record_shop.jpg', alt: '턴테이블과 바이닐 음반이 가득한 빈티지 레코드샵' },
    { id: 'camping',      label: '호수 캠핑장',   img: 'img/study/iso_camping.jpg',     alt: '숲속 호숫가 텐트와 모닥불이 따뜻한 캠핑장', actScene: 'camping' },
    { id: 'star_terrace', label: '별빛 천문대',   img: 'img/study/iso_star_terrace.jpg',alt: '별이 쏟아지는 밤하늘 아래 천문대 테라스', actScene: 'observatory' },
    { id: 'airplane',     label: '비행기 객실',   img: 'img/study/iso_airplane.jpg',    alt: '구름 위를 나는 창가 비행기 객실', actScene: 'world_travel' },
    { id: 'gyeongbok',    label: '경복궁 한옥',   img: 'img/study/iso_gyeongbok.jpg',   alt: '처마와 단청이 고운 경복궁 한옥 마루', actScene: 'world_travel' },
    { id: 'paris',        label: '파리 서재',     img: 'img/study/iso_paris.jpg',       alt: '에펠탑이 창밖으로 보이는 파리의 낭만 서재', actScene: 'world_travel' },
    { id: 'venice',       label: '베네치아',      img: 'img/study/iso_venice.jpg',      alt: '곤돌라가 지나가는 베네치아 운하 테라스', actScene: 'world_travel' },
    { id: 'kyoto',        label: '교토 정원',     img: 'img/study/iso_kyoto.jpg',       alt: '단풍과 이끼 정원이 고요한 교토 다실', actScene: 'world_travel' },
    { id: 'fireplace',    label: '눈 벽난로',     img: 'img/study/iso_fireplace.jpg',   alt: '창밖으로 눈이 내리고 벽난로가 타오르는 겨울 서재' },
    { id: 'campus',       label: '가을 도서관',   img: 'img/study/iso_campus.jpg',      alt: '단풍이 물든 가을 대학 캠퍼스 도서관' },
    { id: 'attic',        label: '새벽 다락방',   img: 'img/study/iso_attic.jpg',       alt: '새벽빛이 스며드는 아늑한 다락방 작업실' },
    { id: 'blossom',      label: '벚꽃 테라스',   img: 'img/study/iso_blossom.jpg',     alt: '벚꽃 잎이 흩날리는 봄날의 정원 테라스' },
    { id: 'med_day',      label: '지중해 낮',     img: 'img/study/iso_med_day.jpg',     alt: '푸른 지중해 바다가 내려다보이는 햇살 테라스' },
    { id: 'med_sunset',   label: '지중해 노을',   img: 'img/study/iso_med_sunset.jpg',  alt: '황금빛 노을이 지는 지중해 테라스' },
    { id: 'night',        label: '밤 서재',       img: 'img/study/iso_night.jpg',       alt: '달빛 아치 창문과 나무 대들보, 사다리 책장이 놓인 프메3 수채화 밤의 서재' },
    { id: 'day',          label: '봄 서재',       img: 'img/study/iso_day.jpg',         alt: '창밖으로 벚꽃이 피어난 따스한 봄날 낮의 서재' },
    { id: 'autumn',       label: '가을 서재',     img: 'img/study/iso_autumn.jpg',      alt: '저녁 노을빛이 창가로 길게 스며드는 가을 서재' },
    { id: 'winter',       label: '겨울 서재',     img: 'img/study/iso_winter.jpg',      alt: '창밖으로 하얀 눈이 내리는 포근한 겨울 밤 서재' },
    { id: 'cafe',         label: '북카페',        img: 'img/study/iso_cafe.jpg',        alt: '빗방울 흐르는 창가와 아늑한 테이블이 있는 유럽 북카페' },
    { id: 'observatory',  label: '고전 천문대',   img: 'img/study/iso_observatory.jpg', alt: '황동 망원경과 별자리 지도가 놓인 별빛 천문대 서재', actScene: 'observatory' },
    { id: 'bookstore',    label: '헌책방',        img: 'img/study/iso_bookstore.jpg',   alt: '나무 계단과 2층 서가가 어우러진 고풍스러운 헌책방' },
    { id: 'classroom',    label: '고전 강의실',   img: 'img/study/iso_classroom.jpg',   alt: '오후 햇살이 드는 복고풍 나무 대학교 강의실', actScene: 'classroom' },
    { id: 'cinema',       label: '영화관',        img: 'img/study/iso_cinema.jpg',      alt: '빨간 벨벳 좌석과 스크린 조명이 따뜻한 복고풍 소극장' },
    { id: 'park',         label: '호수 공원',     img: 'img/study/iso_park.jpg',        alt: '가을 노을과 호수가 어우러진 공원 산책로' },
    { id: 'street',       label: '유럽 거리',     img: 'img/study/iso_street.jpg',      alt: '시계탑과 빵집·서점이 늘어선 봄날 유럽 마을 거리' },
    { id: 'salon',        label: '장미 살롱',     img: 'img/study/iso_salon.jpg',       alt: '벽난로와 버건디 커튼이 우아한 장미 살롱 응접실' },
    { id: 'terrace',      label: '달빛 테라스',   img: 'img/study/iso_terrace.jpg',     alt: '초승달과 장미 난간이 어우러진 달빛 무도회 테라스' },
    { id: 'beach',        label: '지중해 해변',   img: 'img/study/iso_beach.jpg',       alt: '에메랄드빛 바다와 파라솔이 펼쳐진 여름 지중해 해변' },
  ],

  /* 공간별 2프레임 특수 액션 메타 (수채화 FX 아이콘 연동 · 8세트) */
  _SCENE_ACTIONS: {
    classroom: {
      a: { label: '수업 집중', fx: 'idea',    line: '선생님 설명을 놓치지 않으려고 필기하는 중이에요! 손 번쩍!' },
      b: { label: '꾸벅 졸기', fx: 'zzz',     line: '으음… 따뜻한 오후 햇살 때문에 책상에서 살짝 졸아 버렸어요…', triggerNpc: true },
    },
    gym: {
      a: { label: '열정 운동', fx: 'flame',   line: '하나, 둘! 몸을 가볍게 움직여야 공부할 체력도 단단해지죠!', triggerNpc: true },
      b: { label: '수분 보충', fx: 'sweat',   line: '후아~ 시원한 물 한 모금 마시니까 온몸이 개운해져요!' },
    },
    camping: {
      a: { label: '마시멜로',  fx: 'music',   line: '모닥불에 마시멜로가 노릇노릇 익어 가요! 하나 드실래요?' },
      b: { label: '캠핑 휴식', fx: 'heart',   line: '장작 타는 소리 들으면서 따뜻한 코코아 마시니 천국이에요.' },
    },
    observatory: {
      a: { label: '별빛 관측', fx: 'sparkle', line: '망원경 너머로 오늘 밤 별자리가 선명하게 반짝이고 있어요!' },
      b: { label: '성도 기록', fx: 'idea',    line: '관측한 별의 좌표를 수첩에 꼼꼼히 그려 두는 중이에요.' },
    },
    pool: {
      a: { label: '수영하기',  fx: 'splash',  line: '첨벙첨벙! 물살을 가르니까 하루 피로가 싹 씻겨 나가요!', swimGlide: true },
      b: { label: '물가 휴식', fx: 'music',   line: '수건 두르고 물가 벤치에서 잠깐 숨 돌리는 중이에요.', triggerNpc: true },
    },
    boutique: {
      a: { label: '코디 구경', fx: 'sparkle', line: '전신 거울 앞에서 새 옷을 대 보니까 분위기가 확 달라져요!' },
      b: { label: '점원 흥정', fx: 'exclamation', line: '점원 언니랑 코디 추천·가격 흥정으로 즐겁게 수다 떠는 중!', triggerNpc: true },
    },
    world_travel: {
      a: { label: '현지 체험', fx: 'sparkle', line: '현지 분위기에 푹 빠져서 잊지 못할 여행 장면을 즐기는 중이에요!' },
      b: { label: '여행 기록', fx: 'music',   line: '오늘 여행의 감동을 엽서와 수첩에 꾹꾹 담아 두고 있어요.' },
    },
    christmas: {
      a: { label: '겨울 간식', fx: 'heart',   line: '따뜻한 핫초코랑 달콤한 겨울 간식 향기가 광장에 가득해요!' },
      b: { label: '눈꽃 감상', fx: 'sparkle', line: '반짝이는 트리 불빛이랑 하얀 눈송이가 정말 동화 같아요!' },
    },
  },

  _ROOM_SPOTS: {
    desk:      { x: 67, y: 69, face: -1, action: 'study',  expr: 'focus',   label: '책상 공부' },
    bookshelf: { x: 56, y: 56, face:  1, action: 'read',   expr: 'sparkle', label: '책장 독서' },
    tea:       { x: 32, y: 67, face:  1, action: 'window', expr: 'smile',   label: '창가 휴식' },
    center:    { x: 48, y: 76, face:  1, action: 'pet',    expr: 'proud',   label: '펫과 놀기' },
  },

  _PET_WAYPOINTS_A: [
    { x: 37, y: 61 }, { x: 60, y: 59 }, { x: 65, y: 75 },
    { x: 44, y: 82 }, { x: 30, y: 73 }, { x: 52, y: 68 },
  ],
  _PET_WAYPOINTS_B: [
    { x: 54, y: 80 }, { x: 38, y: 76 }, { x: 63, y: 65 },
    { x: 47, y: 58 }, { x: 28, y: 70 }, { x: 58, y: 74 },
  ],

  _roomState: {
    spot: 'desk', x: 52, y: 79, face: -1, action: 'study', expr: 'focus',
    bubble: '사각사각… 오늘 읽은 이야기를 수첩에 정리하고 있어요.',
    p0: { x: 38, y: 78, face:  1, action: 'idle', idx: 0, timer: null, walkTimer: null },
    p1: { x: 60, y: 82, face: -1, action: 'idle', idx: 0, timer: null, walkTimer: null },
    npc: { frame: 1, slot: 'a', bubble: '', fx: '', timer: null, chatTimers: [] },
    friend: { id: '', name: '', x: 64, y: 79, face: -1, pose: 'idle', bubble: '', fx: '', visible: false, timers: [] },
    autoTimer: null, walkTimer: null, actTimer: null, actMode: null, actFrame: 1, fxIcon: '', dialogWho: '', dialogTxt: '', reviewIdx: 0, seq: 0,
  },

  /* ── 1인칭 & 일상/여행 CG 일러스트 앨범 (10인 전원 · 워터마크 제거 완료 · 지연 로드) ── */
  _CG_THEMES: [
    { id: 'world_travel',   label: '세계여행 엽서' },
    { id: 'christmas',      label: '크리스마스' },
    { id: 'snow_blvd',      label: '눈꽃 산책' },
    { id: 'boutique',       label: '부티크 일상' },
    { id: 'fireplace',      label: '겨울 벽난로' },
    { id: 'med_sunset',     label: '지중해 노을' },
    { id: 'med_day',        label: '지중해 낮' },
    { id: 'sheer_beach',    label: '실크 비키니' },
    { id: 'longhair_night', label: '긴머리 밤서재' },
    { id: 'night',          label: '밤의 서재' },
    { id: 'dolphin',        label: '돌핀팬츠' },
    { id: 'window',         label: '창가 오후' },
    { id: 'ballroom',       label: '무도회' },
    { id: 'qipao',          label: '치파오' },
    { id: 'office',         label: '오피스룩' },
    { id: 'shirt',          label: '화이트 셔츠' },
    { id: 'slip',           label: '실크 슬립' },
    { id: 'homewear',       label: '여름 홈웨어' },
    { id: 'beach',          label: '지중해 바캉스' },
    { id: 'sports',         label: '스포츠·피트니스' },
  ],
  _CG_LINES: {
    sera: {
      world_travel: '경복궁 처마 선 아래에서 한복 입고 걸으니 시간이 천천히 흐르는 기분이에요.',
      christmas:    '크리스마스 마켓 트리 불빛 아래서 핫초코 한 잔, 오늘 밤 정말 행복해요.',
      fireplace:    '창밖에 눈이 소복소복 내려요. 벽난로 앞 따뜻한 담요 안으로 이리 오세요.',
      sheer_beach: '햇살이 부서지는 지중해 해변이에요. 오늘만큼은 책 덮고 파도 소리만 들어요.',
      dolphin:     '정원 벤치에서 레모네이드 마시며 기다리고 있었어요. 여기 옆에 앉을래요?',
      window:      '오후 햇살이 딱 좋아요. 오늘 읽은 이야기, 여기서 천천히 나눠 볼까요?',
      ballroom:    '달빛 아래 테라스예요. 오늘 밤엔 기록 잠시 접어 두고 저랑 한 곡 추실래요?',
      qipao:       '고운 비단 치파오로 갈아입어 봤어요. 따뜻한 차 한 잔 준비해 두었어요.',
      office:      '단정하게 차려입고 책상 앞에 앉았어요. 오늘 계획, 저랑 같이 정리해 봐요!',
      shirt:       '아침 커피가 방금 내려졌어요. 빵 한 조각이랑 오늘의 지식 한 편 어때요?',
      slip:        '촛불 켜 두고 조용히 하루를 정리하고 있었어요. 오늘 하루도 정말 수고 많으셨어요.',
      homewear:    '달빛 드는 방에 쿠션 깔고 책 펼쳤어요. 편하게 옆에 기대셔도 돼요.',
      beach:       '지중해 바람이 정말 시원해요! 파라솔 아래서 책 한 권 읽으니 천국이 따로 없네요.',
      sports:      '가볍게 스트레칭하고 땀 식히는 중이에요. 몸이 가벼워지니까 머리도 맑아지죠?',
    },
    lina: {
      world_travel:   '노을 지는 비행기 창가 자리야. 구름 위에서 정리하니까 머리가 맑아지네.',
      snow_blvd:      '눈꽃 가로등 아래서 스노우볼을 흔들어 봤어… 손이 살짝 시렵지만 정말 예쁘지?',
      boutique:       '어, 언니… 이건 저한테 너무 화려하지 않을까요?! 잠깐만요!',
      fireplace:      '눈 오는 날 벽난로 앞에서 차 마시니까 계산이 더 잘 되네. 옆자리 비워 뒀어.',
      sheer_beach:    '바닷바람에 실크 스카프가 날리네… 잠깐만, 이쪽 보고 웃어 봐!',
      longhair_night: '안경 벗고 머리 풀었더니 좀 낯설지? 오늘 밤은 편하게 이야기만 나누자.',
      dolphin:        '산책하다가 잠깐 정자에 들렀어. 시원한 물 챙겨 뒀으니까 이리 와서 좀 쉬어!',
      window:         '망원경 옆에 앉아서 계산 좀 하고 있었어. 마침 잘 왔네, 이것 좀 같이 볼래?',
      ballroom:       '별빛이 수놓인 드레스라니 좀 어색한데… 그래도 오늘 밤 첫 춤은 네가 춰 줘야 해.',
      qipao:          '남색 비단에 별 문양이라 딱 내 취향이지? 차 마시면서 별자리 이야기 좀 할까.',
      office:         '오늘 기록할 자료를 미리 정리해 뒀어. 자, 펜 잡고 바로 시작해 볼까?',
      shirt:          '일찍 일어났네? 토스트랑 커피 준비해 뒀으니까 아침부터 같이 먹자.',
      slip:           '밤하늘이 유난히 맑아서 잠이 안 와. 촛불 아래서 조금만 더 이야기하다 잘래?',
      homewear:       '창밖에 초승달 떴어. 편하게 앉아서 오늘 배운 과학 원리 복습해 보자.',
      beach:          '바다에서도 나침반이랑 책은 필수지! 파도 소리 들으니까 집중이 더 잘 되네.',
    },
    hayoon: {
      world_travel: '파리 에펠탑 앞 노천 카페야! 크루아상 냄새랑 파리 바람이 꿈만 같아!',
      christmas:    '광장 크리스마스 트리 불빛 진짜 예쁘다! 눈송이 잡으면서 같이 사진 찍자!',
      fireplace:    '겨울 여행 끝에 벽난로 앞에 앉은 기분이야! 따뜻한 코코아 마시면서 사진 정리하자.',
      sheer_beach: '에메랄드 바다 앞이라 기분 최고야! 자, 여기 서 봐, 오늘 인생샷 찍어 줄게!',
      sports:      '햇살 드는 피트니스에서 땀 빼고 나니까 엄청 상쾌해! 너도 같이 스트레칭할래?',
      dolphin:     '바닷바람 맞으며 걷는데 기분 최고야! 손 잡아, 저쪽 언덕까지 같이 뛰어가자!',
      window:      '햇살 좋은 창가에서 여행 사진 고르고 있었어. 다음엔 우리 어디로 떠나 볼까?',
      ballroom:    '노을빛 드레스 어때? 오늘만큼은 여행자 말고 무도회 주인공 해 볼래!',
      qipao:       '붉은 비단 부채 펼치니까 기분이 색다르네! 오늘 밤엔 이국적인 여행 온 기분이야.',
      office:      '안경 쓰고 취재 노트 정리 중이야. 꽤 프로페셔널해 보이지 않아?',
      shirt:       '오렌지 주스랑 크루아상 챙겼어! 든든하게 먹고 오늘 하루 신나게 기록해 보자!',
      slip:        '밤 기차 여행 끝나고 방에 돌아온 기분이야. 오늘 제일 좋았던 장면 하나만 들려줘.',
      homewear:    '바닥에 지도 펼쳐 놓고 다음 여행지 고르는 중이야. 여기 앉아서 같이 골라 줘!',
      beach:       '돌담에 앉아서 바다 보고 있었어. 카메라 챙겨 왔으니까 오늘 추억 가득 남기자!',
    },
    claire: {
      world_travel: '교토 단풍 툇마루에서 마시는 말차 한 잔, 참 고즈넉하고 우아하네요.',
      snow_blvd:    '눈꽃이 흩날리는 강변 산책로에서 마시는 따뜻한 뱅쇼, 더없이 근사한 겨울밤이에요.',
      fireplace:    '눈 내리는 밤, 벽난로 불빛과 따뜻한 와인 한 잔이면 더 바랄 게 없죠.',
      sheer_beach: '지중해의 햇살 아래서 보내는 오후는 언제나 우아하네요. 이쪽으로 오세요.',
      dolphin:     '노을 지는 테라스에서 운동 마치고 바람 쐬는 중이에요. 자, 이쪽으로 와요.',
      window:      '오후의 빛이 꽤 근사하죠? 차가 식기 전에 오늘 읽은 경제 이야기 들려주세요.',
      ballroom:    '기다리고 있었어요. 달빛 아래서 제 손을 잡아 줄 사람은 당신뿐이니까요.',
      qipao:       '부채 너머로 바라보는 살롱의 밤도 나쁘지 않네요. 곁에 앉아 차 한 잔 하실래요?',
      office:      '안경 쓰고 서류를 훑어보는 중이었어요. 오늘의 인사이트, 핵심만 짚어 볼까요?',
      shirt:       '아침 햇살이 눈부시네요. 커피 한 잔 내려 두었으니 천천히 깨어나요.',
      slip:        '촛불이 흔들리는 고요한 밤이에요. 하루의 피로를 여기에 다 내려놓으세요.',
      homewear:    '창밖 야경이 아름답죠? 편한 차림으로 나누는 밤의 대화가 제일 깊은 법이에요.',
      beach:       '지중해의 햇살 아래 선베드라니 완벽하네요. 시원한 주스 한 잔 같이 하실래요?',
      sports:      '꾸준히 몸을 다듬는 것도 지성을 지키는 일이에요. 오늘도 멋지게 해내셨네요.',
    },
    moa: {
      world_travel: '베네치아 운하 앞에서 젤라또 먹으니까 천국이 따로 없어요~ 한 입 드실래요?',
      christmas:    '별 모양 진저브레드 쿠키 냄새가 너무 달콤해요! 산타 판초 귀엽죠?',
      fireplace:    '벽난로 앞에서 털담요 덮고 책 읽으면 세상 부러울 게 없어요~ 옆에 앉아요!',
      sheer_beach: '바다 바람이 간지러워요! 시원한 주스 챙겨 왔으니까 파라솔 아래서 같이 쉬어요!',
      dolphin:     '공원 정자에서 아이스크림 먹으려고 기다렸어요! 손 잡아요, 여기 그늘 진짜 시원해요!',
      window:      '포근한 소파에 앉아서 따뜻한 차 마시고 있었어요. 오늘 하루 어땠어요?',
      ballroom:    '꽃다발 들고 테라스에서 기다렸어요! 저랑 달빛 아래서 같이 춤춰 주실 거죠?',
      qipao:       '은은한 금빛 치파오 어때요? 차랑 다과도 정성껏 차려 두었어요!',
      office:      '안경 쓰고 꼼꼼하게 정리해 봤어요! 오늘도 차근차근 쌓아 가는 거 잊지 마요.',
      shirt:       '쿠키랑 홍차 준비했어요! 아침부터 달콤하게 시작하면 하루 종일 기분 좋을 거예요.',
      slip:        '촛불 켜 놓고 따뜻한 우유 한 잔 마시는 중이에요. 오늘 밤엔 좋은 꿈 꾸세요.',
      homewear:    '창가에 초승달이 예쁘게 떴어요. 포근한 쿠션에 기대서 천천히 쉬어 가요.',
      beach:       '바구니에 과일이랑 주스 가득 챙겨 왔어요! 파라솔 밑에서 같이 쉬어요!',
    },
    hajun: {
      world_travel: '파리 노천 카페 분위기 괜찮네. 오늘 작업 영감이 꽤 떠오를 것 같아.',
      snow_blvd:    '목도리 단단히 여며. 눈 맞으면서 마시는 핫초코도 나름 분위기 있네.',
      med_sunset:   '지중해 노을이 꽤 근사하네. 잠깐 기대서 바다 소리 좀 같이 듣자.',
      fireplace:    '눈이 꽤 내리네. 벽난로 옆에 앉아서 따뜻한 커피 한 잔 마시며 오늘 읽은 거 정리하자.',
    },
    seowoo: {
      world_travel: '베네치아 운하 위로 곤돌라 지나가는 거 봐! 젤라또 하나씩 사 먹을래요?',
      christmas:    '이 스노우볼 봐, 흔들면 작은 마을에 눈이 내려요! 진짜 귀엽지 않아요?',
      fireplace:    '창밖 눈 보면서 벽난로 앞에서 차 마시니까 마음까지 포근해지네요.',
      med_sunset:   '노을빛이 바다에 반사돼서 정말 예뻐요. 오늘 하루도 고생 많았어요!',
      window:       '오후 햇살이 서재에 딱 예쁘게 들어왔어요! 오늘 읽은 이야기 들려주실래요?',
      sports:       '가볍게 운동하고 나니까 기분이 정말 상쾌하네요! 물 한 잔 드세요.',
    },
    eunsung: {
      world_travel: '경복궁 처마와 북한산 능선이 참 단정하게 어우러지는군요. 스케치해 두었습니다.',
      snow_blvd:    '손바닥 위에 내려앉은 눈결정이 꽤 정교하군요. 작은 연말 선물도 준비했습니다.',
      fireplace:    '벽난로 온기 아래에서는 복잡한 문제도 차분히 풀리는 법이죠.',
      med_sunset:   '황금빛 지중해 노을 아래서 나누는 사색도 나쁘지 않군요.',
      night:        '밤이 깊어질수록 생각이 또렷해지는 법이죠. 오늘의 핵심만 차분히 짚어 봅시다.',
    },
    taeo: {
      world_travel: '교토 히가시야마 골목에서 필름 카메라로 인생샷 건졌어! 같이 볼래?',
      christmas:    '산타 모자 장착 완료! 트리 불빛 배경으로 오늘 최고의 사진 남겨 줄게!',
      boutique:     '에이~ 누나, 단골인데 서비스 하나 딱 챙겨 주시죠! 이 코트 완전 내 스타일인데!',
      fireplace:    '밖엔 눈 펑펑 오는데 벽난로 앞은 완전 천국이다! 코코아 한 잔 더 탈까?',
      med_day:      '지중해 햇살 진짜 눈부시다! 당장 바다로 뛰어들고 싶어지는 날씨야!',
      window:       '창가 햇살 진짜 좋다! 책 한 편 딱 끝내고 오늘은 어디든 산책 나가자!',
      sports:       '땀 쫙 빼고 나니까 컨디션 최상! 자, 너도 한 세트 더 가 볼까?',
    },
    juwon: {
      world_travel: '구름 위 창가석에서 바라보는 풍경이 인상적이군요. 착륙 전까지 오늘 기록을 마칩시다.',
      christmas:    '시나몬 향 나는 따뜻한 사이다 한 잔이면 겨울밤 마켓 공기도 꽤 근사하군.',
      fireplace:    '벽난로 앞에서 조용히 하루를 결산하는 시간, 가장 품격 있는 휴식이죠.',
      med_day:      '지중해 테라스의 맑은 오후입니다. 커피 한 잔 내려 두었으니 편히 앉으시죠.',
    },
  },
  _POSTCARD_CGS: [
    { themeId: 'pc_coworking', label: '코워킹 간식 타임',   src: 'assets/cg/event_coworking_snack_break_cg.jpg',    line: '라운지 테이블에 갓 내린 커피와 타르트가 놓였어요. 잠시 숨을 고르고 다음 한 편을 이어 가요.' },
    { themeId: 'pc_paris',     label: '파리 센 강변 엽서',  src: 'assets/cg/event_travel_paris_postcard_cg.jpg',    line: '노을빛이 강물에 번지는 파리 센 강변. 부키니스트 고서점에서 발견한 한 장의 기억이에요.' },
    { themeId: 'pc_tokyo',     label: '도쿄 시바 공원 엽서', src: 'assets/cg/event_travel_tokyo_postcard_cg.jpg',   line: '도쿄 타워 아래 선선한 저녁 바람. 수첩에 오늘의 산책 장면을 차분히 눌러 적었어요.' },
    { themeId: 'pc_seoul',     label: '서울 한강 노을 엽서', src: 'assets/cg/event_travel_seoul_postcard_cg.jpg',   line: '붉은 노을이 강물 위로 길게 늘어지는 서울 한강. 하루를 마무리하기에 더없이 좋은 풍경이에요.' },
    { themeId: 'pc_newyork',   label: '뉴욕 센트럴파크',     src: 'assets/cg/event_travel_newyork_postcard_cg.jpg', line: '호수 너머 맨해튼 스카이라인이 빛나는 오후. 벤치에 앉아 오늘의 기록을 펼쳐 보았어요.' },
    { themeId: 'pc_athens',    label: '아테네 플라카 엽서',  src: 'assets/cg/event_travel_athens_postcard_cg.jpg',  line: '언덕 위 파르테논 신전이 보이는 아테네의 따스한 돌계단. 아카이브의 첫 문장이 떠오르는 곳이에요.' },
    { themeId: 'pc_rome',      label: '로마 광장 엽서',      src: 'assets/cg/event_travel_rome_postcard_cg.jpg',    line: '오래된 분수 소리와 에스프레소 향이 감도는 로마 광장. 천 년의 이야기가 지금과 이어져요.' },
  ],
  _cgHero: '',
  _cgTheme: 'dolphin',

  _tcHeroCgsFor(heroId) {
    const tcId = this._TC_HERO_MAP[heroId];
    const h = this._studyHeroMeta(heroId);
    if (!tcId || !h) return [];
    const isFemale = h.gender === 'f';
    const spaFile = heroId === 'moa'
      ? 'moa_spa_swimsuit_cg_v2.jpg'
      : isFemale ? `${tcId}_spa_swimsuit_cg.jpg` : `${tcId}_spa_resort_cg.jpg`;
    const sportyFile = isFemale ? `${tcId}_sporty_dolphin_cg.jpg` : `${tcId}_sporty_casual_cg.jpg`;
    return [
      { heroId, themeId: 'tc_study',  label: '스터디 화보', src: `assets/cg/${tcId}_study_cg.jpg`,   line: '조용한 라운지에서 오늘 배운 핵심 한 줄을 차분하게 정리하는 중이에요.' },
      { heroId, themeId: 'tc_office', label: '오피스 화보', src: `assets/cg/${tcId}_office_cg.jpg`,  line: '단정한 오피스 코디로 오늘 목표를 차근차근 채워 가고 있어요.' },
      { heroId, themeId: 'tc_sporty', label: '스포티 화보', src: `assets/cg/${sportyFile}`,          line: '가볍게 몸을 풀고 상쾌한 기분으로 다음 기록을 준비하는 시간이에요.' },
      { heroId, themeId: 'tc_spa',    label: '스파 화보',   src: `assets/cg/${spaFile}`,             line: '하루의 피로를 내려놓고 온전히 쉬어 가는 나만의 휴식 장면이에요.' },
    ];
  },

  _cgListFor(heroId) {
    if (heroId === 'postcards') {
      return this._POSTCARD_CGS.map(p => ({ heroId: 'postcards', ...p }));
    }
    const lines = this._CG_LINES[heroId] || {};
    const base = this._CG_THEMES.filter(t => lines[t.id]).map(t => ({
      heroId,
      themeId: t.id,
      label: t.label,
      src: `img/study/cg/${heroId}_${t.id}.jpg`,
      line: lines[t.id],
    }));
    return [...base, ...this._tcHeroCgsFor(heroId)];
  },

  studyCgSelectHero(heroId) {
    this._cgHero = heroId;
    if (heroId !== 'events') {
      const list = this._cgListFor(heroId);
      if (!list.some(x => x.themeId === this._cgTheme)) this._cgTheme = list[0]?.themeId || 'dolphin';
    }
    this._studyRenderCgPane();
  },

  studyCgSelectTheme(themeId) {
    this._cgTheme = themeId;
    this._studyRenderCgPane();
  },

  studyCgStep(delta) {
    const heroId = this._cgHero || this._studyHeroId();
    const list = this._cgListFor(heroId);
    if (!list.length) return;
    const i = Math.max(0, list.findIndex(x => x.themeId === this._cgTheme));
    const next = list[(i + delta + list.length) % list.length];
    this._cgTheme = next.themeId;
    this._studyRenderCgPane();
    if (el('cgLightbox')) this.studyCgZoom();
  },

  studyCgZoom() {
    const heroId = this._cgHero || this._studyHeroId();
    const list = this._cgListFor(heroId);
    const cur = list.find(x => x.themeId === this._cgTheme) || list[0];
    if (!cur) return;
    const isPostcard = heroId === 'postcards';
    const whoName = isPostcard ? '세계 엽서' : this._studyHeroMeta(heroId).name;
    const e = s => this._hmEsc(s);
    const idx = list.findIndex(x => x.themeId === cur.themeId) + 1;
    let box = el('cgLightbox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'cgLightbox';
      box.className = 'cg-lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', '일러스트 크게 보기');
      document.body.appendChild(box);
    }
    box.innerHTML = `
      <div class="cg-lb__bg" onclick="Mob.studyCgCloseZoom()"></div>
      <div class="cg-lb__card">
        <div class="cg-lb__top">
          <span>${e(whoName)} · ${e(cur.label)} (${idx}/${list.length})</span>
          <button type="button" class="cg-lb__close" onclick="Mob.studyCgCloseZoom()" aria-label="닫기">×</button>
        </div>
        <div class="cg-lb__imgwrap">
          <img src="${e(cur.src)}" alt="${e(whoName)} ${e(cur.label)} 일러스트" decoding="async"/>
          <button type="button" class="cg-lb__nav is-prev" onclick="Mob.studyCgStep(-1)" aria-label="이전 일러스트">‹</button>
          <button type="button" class="cg-lb__nav is-next" onclick="Mob.studyCgStep(1)" aria-label="다음 일러스트">›</button>
        </div>
        <p class="cg-lb__line">“${e(cur.line)}”</p>
      </div>`;
    box.hidden = false;
  },

  studyCgCloseZoom() {
    const box = el('cgLightbox');
    if (box) box.remove();
  },

  _studyCgPaneHTML(st, sceneBtns, firstLine, exprCards, rows) {
    const e = s => this._hmEsc(s);
    const cgHeroes = this._HEROES.filter(h => this._cgListFor(h.id).length > 0);
    let heroId = this._cgHero || this._studyHeroId();
    if (heroId !== 'events' && heroId !== 'postcards' && !cgHeroes.some(h => h.id === heroId)) heroId = 'sera';
    const isEvents = heroId === 'events';
    const isPostcards = heroId === 'postcards';
    const heroChips = [
      ...cgHeroes.map(h =>
        `<button type="button" class="cg-hero-btn${heroId === h.id ? ' is-on' : ''}" aria-pressed="${heroId === h.id}" onclick="Mob.studyCgSelectHero('${h.id}')">
          <img src="${e(h.avatar)}" alt="" loading="lazy"/><span>${e(h.name)}</span>
        </button>`),
      `<button type="button" class="cg-hero-btn is-evt${isPostcards ? ' is-on' : ''}" aria-pressed="${isPostcards}" onclick="Mob.studyCgSelectHero('postcards')"><span>세계 엽서</span></button>`,
      `<button type="button" class="cg-hero-btn is-evt${isEvents ? ' is-on' : ''}" aria-pressed="${isEvents}" onclick="Mob.studyCgSelectHero('events')"><span>일상 장면</span></button>`,
    ].join('');

    if (isEvents) {
      return `<div class="cg-heroes" role="tablist" aria-label="일러스트 인물 선택">${heroChips}</div>
        <div class="st-scene-picks" role="radiogroup" aria-label="일러스트 장면 고르기">${sceneBtns}</div>
        <div id="stDioramaWrap">${this._studyDioramaHTML(st, true)}</div>
        <button type="button" class="st-dialogue" id="stSceneSay" onclick="Mob.studySceneTap(el('stDioramaBtn'))">
          <span class="st-dialogue__who" id="stSceneWho">${e(firstLine.who)}</span>
          <span class="st-dialogue__txt" id="stSceneTxt">${e(firstLine.text)}</span>
          <span class="st-dialogue__hint">톡 눌러 다음 이야기 듣기</span>
        </button>
        <div class="st-expr-album">
          <p class="en-card-lbl">세라의 표정 앨범</p>
          <div class="st-expr-grid">${exprCards}</div>
        </div>
        <ul class="st-list">${rows.map(r => `<li><b>${e(r.name)}</b><span>${e(r.desc)}</span></li>`).join('')}</ul>`;
    }

    const list = this._cgListFor(heroId);
    const cur = list.find(x => x.themeId === this._cgTheme) || list[0];
    const whoName = isPostcards ? '세계 엽서' : this._studyHeroMeta(heroId).name;
    const idx = list.findIndex(x => x.themeId === cur.themeId) + 1;
    const themeBtns = list.map(item =>
      `<button type="button" class="cg-theme-chip${item.themeId === cur.themeId ? ' is-on' : ''}" aria-pressed="${item.themeId === cur.themeId}" onclick="Mob.studyCgSelectTheme('${item.themeId}')">${e(item.label)}</button>`
    ).join('');
    const gridCards = list.map(item =>
      `<button type="button" class="cg-card${item.themeId === cur.themeId ? ' is-on' : ''}" onclick="Mob.studyCgSelectTheme('${item.themeId}')">
        <img src="${e(item.src)}" alt="${e(whoName)} ${e(item.label)}" loading="lazy" decoding="async"/>
        <span>${e(item.label)}</span>
      </button>`
    ).join('');

    return `<div class="cg-heroes" role="tablist" aria-label="일러스트 인물 선택">${heroChips}</div>
      <div class="cg-themes" role="tablist" aria-label="일러스트 테마 선택">${themeBtns}</div>
      <div class="cg-stage">
        <button type="button" class="cg-stage__btn" onclick="Mob.studyCgZoom()" aria-label="${e(whoName)} ${e(cur.label)} 크게 보기">
          <img src="${e(cur.src)}" alt="${e(whoName)} ${e(cur.label)} 일러스트" decoding="async"/>
          <span class="cg-stage__badge">${e(whoName)} · ${e(cur.label)} (${idx}/${list.length})</span>
          <span class="cg-stage__zoom">크게 보기</span>
        </button>
      </div>
      <div class="cg-quote">
        <div class="cg-quote__head">
          <b>${e(whoName)}</b>
          <div class="cg-quote__nav">
            <button type="button" onclick="Mob.studyCgStep(-1)" aria-label="이전 일러스트">‹</button>
            <button type="button" onclick="Mob.studyCgStep(1)" aria-label="다음 일러스트">›</button>
          </div>
        </div>
        <p>“${e(cur.line)}”</p>
      </div>
      <p class="en-card-lbl cg-grid-lbl">${e(whoName)} 일러스트 (${list.length}장)</p>
      <div class="cg-grid">${gridCards}</div>`;
  },

  _studyRenderCgPane() {
    const pane = el('stTabScene');
    if (!pane) return;
    const st = this._studyStats();
    const e = s => this._hmEsc(s);
    const scenePick = this._studyScenePick || 'night';
    const sceneBtns = this._SCENE_PICKS.map(sp =>
      `<button type="button" class="st-scene-chip${scenePick === sp.id ? ' is-on' : ''}" data-scene-pick="${sp.id}" aria-pressed="${scenePick === sp.id}" onclick="Mob.studySetScene('${sp.id}')">${e(sp.label)}</button>`
    ).join('');
    const sc = this._studyCurrentScene(st);
    const firstLine = sc.lines[0];
    const exprCards = this._SERA_EXPRS.map(ex => `
      <button type="button" class="st-expr-card" data-expr-card="${ex.id}" aria-pressed="false" onclick="Mob.studyExprTap('${ex.id}')">
        <img src="img/study/sera_expr_${ex.id}.jpg" alt="세라 ${e(ex.label)}" loading="lazy" decoding="async"/>
        <span>${e(ex.label)}</span>
      </button>`).join('');
    const rows = [
      { name: '선반의 책', desc: st.bookCount ? `읽은 작품 ${st.books}편과 백과사전 ${st.entries}개 항목으로 ${st.bookCount}권이 꽂혀 있어요.` : '지식을 읽거나 작품 감상을 남기면 책이 한 권씩 꽂혀요.' },
      { name: '책상 위 램프', desc: st.lampOn ? `내 문장 ${st.mine}줄과 기록 덕분에 서재에 따뜻한 불이 켜져 있어요.` : '오늘의 일기나 내 생각을 한 줄 남기면 램프에 불이 켜져요.' },
      { name: '벽면 엽서', desc: st.diaries ? `일기 ${st.diaries}장${st.countries ? ` · 다녀온 나라 ${st.countries}곳` : ''}이 벽에 걸려 있어요.` : '오늘의 한 페이지를 남기면 벽에 엽서가 하나씩 걸려요.' },
      { name: '선반의 보물', desc: st.relics.length ? st.relics.map(r => r.name).join(', ') + '이 놓여 있어요.' : '지식 지도에서 길 하나를 끝까지 걸으면 첫 보물이 올라와요.' },
    ];
    pane.innerHTML = this._studyCgPaneHTML(st, sceneBtns, firstLine, exprCards, rows);
  },

  /* ── 1단계 수채화 일러스트 + 2단계 루프 영상 슬롯 레지스트리 ── */
  _SCENE_PICKS: [
    { id: 'night',      label: '밤의 서재' },
    { id: 'classroom',  label: '세라 교실' },
    { id: 'cinema',     label: '세라 영화관' },
    { id: 'park_evt',   label: '공원 이벤트' },
    { id: 'lina_obs',   label: '리나 천문대' },
    { id: 'hayoon',     label: '하윤 기차' },
  ],

  _STUDY_SCENES: {
    night:     { id: 'night',     is43: false, who: '세라', poster: 'img/study/sera_night.jpg',           video: '', status: '밤의 서재에서 필기 중', alt: '달빛 창가 밤의 서재에서 만년필로 수첩을 쓰는 세라와 곁을 지키는 수호 고양이 녹스' },
    reading:   { id: 'night',     is43: false, who: '세라', poster: 'img/study/sera_night.jpg',           video: '', status: '작품의 여운을 정리하는 중', alt: '서재에서 읽은 책과 감상을 정리하는 세라와 녹스' },
    travel:    { id: 'night',     is43: false, who: '세라', poster: 'img/study/sera_night.jpg',           video: '', status: '여행과 하루를 접어 두는 중', alt: '서재에서 여행과 하루의 기억을 적는 세라와 녹스' },
    celebrate: { id: 'night',     is43: false, who: '세라', poster: 'img/study/sera_night.jpg',           video: '', status: '완주의 보물을 기록하는 중', alt: '완주 보물과 함께 서재에서 미소 짓는 세라와 녹스' },
    classroom: { id: 'classroom', is43: true,  who: '세라', poster: 'img/study/sera_classroom.jpg',       video: '', status: '햇살 드는 교실에서 공부 중', alt: '오후 햇살이 드는 나무 교실 창가에서 수첩을 정리하는 세라' },
    cinema:    { id: 'cinema',    is43: true,  who: '세라', poster: 'img/study/sera_cinema.jpg',          video: '', status: '녹스와 영화 감상 중', alt: '복고풍 빨간 벨벳 영화관에서 팝콘을 안고 웃는 세라와 옆자리 검은 고양이 녹스' },
    park_evt:  { id: 'park_evt',  is43: true,  who: '세라', poster: 'img/study/evt_sera_park_number.jpg', video: '', status: '희귀 이벤트 · 공원 산책 중', alt: '노을 지는 공원 산책로에서 수줍게 번호를 묻는 남자 앞에서 책 안고 당황한 세라와 경계하는 시바 강아지 보리' },
    lina_obs:  { id: 'lina_obs',  is43: true,  who: '리나', poster: 'img/study/lina_observatory.jpg',     video: '', status: '별빛 천문대에서 탐구 중', alt: '별빛이 쏟아지는 천문대 서재에서 혼천의를 들고 연구하는 리나와 흰 올빼미 미네르바' },
    hayoon:    { id: 'hayoon',    is43: true,  who: '하윤', poster: 'img/study/hayoon_train.jpg',         video: '', status: '비 오는 해안 기차 여행 중', alt: '테라코타 베레모를 쓴 하윤이 비 오는 기차 창가에서 여행 수첩을 적고 여우 루멘이 곁을 지키는 수채화 일러스트' },
  },

  _studyScenePick: 'night',

  _studyJosa(word, withB, withoutB) {
    const s = String(word || '').trim();
    if (!s) return withoutB;
    const code = s.charCodeAt(s.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) return ((code - 0xAC00) % 28) ? withB : withoutB;
    return withoutB;
  },

  /* ── 동반자 선택 · 이름 · 미니 방 동거 펫(최대 2마리) 저장/조회 ── */
  _studyCompanion() {
    try {
      const v = localStorage.getItem('study-companion');
      return this._COMPANIONS.some(c => c.id === v) ? v : 'bcat';
    } catch { return 'bcat'; }
  },

  _studyPetMeta(id) {
    return this._COMPANIONS.find(c => c.id === id) || this._COMPANIONS[0];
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

  _studyPetDisplayName(kind) {
    return this._studyPetName(kind) || this._studyPetMeta(kind).defaultName;
  },

  _studyRoomPets() {
    const def = ['bcat', 'shiba'];
    try {
      const raw = localStorage.getItem('study-room-pets');
      if (!raw) return def;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return def;
      const clean = arr.filter(id => this._COMPANIONS.some(c => c.id === id));
      const uniq = [...new Set(clean)].slice(0, 2);
      return uniq.length ? uniq : def;
    } catch { return def; }
  },

  studyToggleRoomPet(id) {
    if (!this._COMPANIONS.some(c => c.id === id)) return;
    let cur = this._studyRoomPets();
    if (cur.includes(id)) {
      if (cur.length <= 1) {
        if (typeof toast === 'function') toast('미니 방에는 최소 1마리의 수호 펫이 함께해요.');
        return;
      }
      cur = cur.filter(x => x !== id);
    } else {
      cur = cur.length >= 2 ? [cur[1], id] : [...cur, id];
    }
    try { localStorage.setItem('study-room-pets', JSON.stringify(cur)); } catch {}
    this._studySyncLive(true);
  },

  _studyIdleHint(kind) {
    const nm = this._studyPetDisplayName(kind);
    return `${nm}${this._studyJosa(nm, '을', '를')} 톡 눌러 쓰다듬어 보세요`;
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
    this._studySyncLive(true);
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

  _studySyncLive(refreshRooms) {
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();

    const kind = this._studyCompanion();
    const meta = this._studyPetMeta(kind);
    const dispName = this._studyPetDisplayName(kind);
    const customName = this._studyPetName(kind);
    const roomPets = this._studyRoomPets();
    const inRoom = roomPets.includes(kind);

    const petImg = el('stPetArtImg');
    if (petImg) { petImg.src = meta.img; petImg.alt = `${dispName} 수채화 일러스트`; }

    const roleEl = el('stPetRole');
    if (roleEl) roleEl.textContent = meta.role;
    const charmEl = el('stPetCharm');
    if (charmEl) charmEl.textContent = meta.charm;
    const noteEl = el('stPetNote');
    if (noteEl) noteEl.textContent = meta.note;

    const nameLbl = el('stPetNameLbl');
    if (nameLbl) nameLbl.textContent = dispName;
    const nameAct = el('stPetNameAct');
    if (nameAct) nameAct.textContent = customName ? '이름 바꾸기' : '이름 지어주기';
    const nameForm = el('stNameForm');
    if (nameForm && !nameForm.hidden) {
      const inp = el('stNameInput');
      if (inp) inp.value = customName;
    }

    const roomToggle = el('stRoomPetToggle');
    if (roomToggle) {
      roomToggle.classList.toggle('is-on', inRoom);
      roomToggle.setAttribute('aria-pressed', String(inRoom));
      roomToggle.textContent = inRoom ? '미니 방에서 함께 산책 중 ✓' : '미니 방에 함께 두기';
    }

    const sayEl = el('stPetSay');
    if (sayEl) {
      sayEl.textContent = this._studyIdleHint(kind);
      sayEl.classList.remove('is-warm');
    }

    document.querySelectorAll('[data-pet-kind]').forEach(btn => {
      const id = btn.getAttribute('data-pet-kind');
      const on = id === kind;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
      const badge = btn.querySelector('.st-pet-pick__in');
      if (badge) badge.hidden = !roomPets.includes(id);
    });

    if (refreshRooms) {
      const tabRoom = el('stTabRoom');
      const stageWrap = tabRoom ? tabRoom.querySelector('[data-study-room]') : null;
      if (stageWrap) {
        stageWrap.outerHTML = this._studyMiniRoomHTML(this._studyStats(), true);
      }
      setTimeout(() => this._studyRoomEnsure(), 40);
    }
  },

  studySetCompanion(id) {
    if (!this._COMPANIONS.some(c => c.id === id)) return;
    try { localStorage.setItem('study-companion', id); } catch {}
    this._studySyncLive(false);
  },

  /* 수채화 펫 톡 눌러 쓰다듬기 */
  studyPetTap(btn) {
    const stage = btn || el('stPetStageBtn');
    if (!stage) return;
    const kind = this._studyCompanion();
    const meta = this._studyPetMeta(kind);
    const dispName = this._studyPetDisplayName(kind);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const pool = isDark ? meta.nightLines.concat(meta.dayLines) : meta.dayLines;
    const line = pool[this._petTapIdx % pool.length];
    this._petTapIdx += 1;

    stage.classList.remove('is-petted');
    void stage.offsetWidth;
    stage.classList.add('is-petted');

    const sayEl = el('stPetSay');
    if (sayEl) {
      sayEl.textContent = `${dispName} · ${line}`;
      sayEl.classList.add('is-warm');
    }

    clearTimeout(this._petTapTimer);
    this._petTapTimer = setTimeout(() => stage.classList.remove('is-petted'), 1900);
  },

  /* ── 미니 방 배경 테마 · 대사 풀 · 2D 이동 엔진 ── */
  _studyRoomThemePref() {
    try {
      const v = localStorage.getItem('study-room-theme');
      return this._ROOM_THEMES.some(t => t.id === v) ? v : 'auto';
    } catch { return 'auto'; }
  },

  _studyRoomThemeActual() {
    const pref = this._studyRoomThemePref();
    if (pref !== 'auto') return pref;
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'night' : 'day';
  },

  _roomBgImg(meta) {
    if (!meta) return 'img/study/iso_day.jpg';
    if (meta.imgDay && meta.imgDark) {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      return isDark ? meta.imgDark : meta.imgDay;
    }
    return meta.img || 'img/study/iso_day.jpg';
  },

  /* 라이트/다크 전환 시 1:1 좌표를 그대로 유지한 채 낮↔밤/노을 배경만 즉시 교체 */
  _studySyncThemeBg() {
    const actual = this._studyRoomThemeActual();
    const meta = this._ROOM_THEMES.find(t => t.id === actual) || this._ROOM_THEMES[1];
    const nextSrc = this._roomBgImg(meta);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-study-room]').forEach(room => {
      const bg = room.querySelector('.rm-bg-img');
      if (bg && nextSrc && bg.getAttribute('src') !== nextSrc) {
        bg.setAttribute('src', nextSrc);
      }
      const pill = room.querySelector('[data-rm-time-pill]');
      if (pill && meta.imgDay && meta.imgDark) {
        const dk = meta.darkKind || '야간';
        pill.textContent = isDark ? `${dk} · 주간 보기` : `주간 · ${dk} 보기`;
      }
    });
  },

  studyToggleRoomLightDark() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    if (typeof this._setTheme === 'function') {
      this._setTheme(next);
    } else {
      document.documentElement.setAttribute('data-theme', next);
      this._studySyncThemeBg();
    }
  },

  _roomActSceneFor(themeId) {
    const meta = this._ROOM_THEMES.find(t => t.id === (themeId || this._studyRoomThemeActual()));
    return meta?.actScene || null;
  },

  studyRoomSpecialAct(slot) {
    const scene = this._roomActSceneFor();
    const cfg = scene && this._SCENE_ACTIONS[scene]?.[slot];
    if (!cfg) return;
    const rs = this._roomState;
    clearTimeout(rs.walkTimer);
    clearTimeout(rs.autoTimer);
    clearInterval(rs.actTimer);
    rs.autoTimer = null;

    const actual = this._studyRoomThemeActual();
    const nav = this._roomNavOf(actual);
    const matchingWp = (nav.waypoints || []).find(w => w.actSlot === slot);
    const destPt = matchingWp
      ? { x: matchingWp.x, y: matchingWp.y }
      : this._roomClampFloor(50, 78, actual);

    const startAct = () => {
      rs.spot = `act_${slot}`;
      rs.actMode = { scene, slot };
      rs.actFrame = 1;
      rs.action = 'special';
      rs.fxIcon = cfg.fx || '';
      const bgLine = this._roomPickBgSpeech(actual, 'action_slot');
      rs.bubble = bgLine ? bgLine.text : cfg.line;
      rs.dialogWho = ''; rs.dialogTxt = '';
      if (bgLine?.fx) rs.fxIcon = bgLine.fx;
      rs.expr = slot === 'b' && scene === 'classroom' ? 'sleepy' : 'sparkle';
      rs.face = 1;
      this._studyRoomApplyDOM(0);
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        const ivMs = cfg.swimGlide ? 380 : 540;
        let glideDir = 1;
        rs.actTimer = setInterval(() => {
          if (!document.querySelector('[data-study-room]') || !rs.actMode) {
            clearInterval(rs.actTimer); rs.actTimer = null; return;
          }
          rs.actFrame = rs.actFrame === 1 ? 2 : 1;
          if (cfg.swimGlide) {
            rs.x += glideDir * 4;
            if (rs.x >= 72) { rs.x = 72; glideDir = -1; }
            if (rs.x <= 24) { rs.x = 24; glideDir = 1; }
            rs.face = glideDir;
            this._studyRoomApplyDOM(360);
          } else {
            this._studyRoomApplyDOM(0);
          }
        }, ivMs);
      }
      if (cfg.triggerNpc && this._roomNpcOf(actual)) {
        setTimeout(() => this._studyNpcPlayBanter(), 700);
      }
      rs.autoTimer = setTimeout(() => {
        clearInterval(rs.actTimer); rs.actTimer = null; rs.actMode = null; rs.fxIcon = '';
        this._studyRoomAutoStep();
      }, 9500);
    };

    const dist = Math.hypot(destPt.x - rs.x, destPt.y - rs.y);
    if (dist > 4) {
      this._roomWalkToPoint(destPt, startAct, false);
    } else {
      rs.x = destPt.x; rs.y = destPt.y;
      startAct();
    }
  },

  _roomActionBtnsHTML() {
    const e = s => this._hmEsc(s);
    const actual = this._studyRoomThemeActual();
    const scene = this._roomActSceneFor(actual);
    const spec = scene ? this._SCENE_ACTIONS[scene] : null;
    const npc = this._roomNpcOf(actual);
    const isLectureRoom = npc?.id === 'npc_classroom_professor';
    const base = [
      { id: 'desk',      label: '산책하기', fn: "Mob.studyRoomGo('desk',true)" },
      { id: 'bookshelf', label: '둘러보기', fn: "Mob.studyRoomGo('bookshelf',true)" },
      { id: 'tea',       label: '쉬어가기', fn: "Mob.studyRoomGo('tea',true)" },
      { id: 'center',    label: '펫과 놀기', fn: "Mob.studyRoomGo('center',true)" },
    ];
    const extras = [
      { id: 'break_talk', label: '일상 톡 · 잠깐 쉬기', fn: 'Mob.studyOpenBreakTalk()', talkBtn: true },
      isLectureRoom
        ? { id: 'review', label: '교수님 복습 강의', fn: "Mob.studyRoomReview('professor')", reviewBtn: true }
        : { id: 'review', label: '오늘 배운 거 복습', fn: "Mob.studyRoomReview('auto')", reviewBtn: true },
      { id: 'friend_chat', label: '친구와 복습 수다', fn: "Mob.studyRoomReview('friend')", friendBtn: true },
    ];
    if (npc) extras.push({ id: 'npc_chat', label: `${npc.name.split(' ').pop()}와 대화`, fn: 'Mob.studyRoomNpcChat()', npcBtn: true });
    if (spec) {
      extras.push({ id: 'act_a', label: spec.a.label, fn: "Mob.studyRoomSpecialAct('a')", special: true });
      extras.push({ id: 'act_b', label: spec.b.label, fn: "Mob.studyRoomSpecialAct('b')", special: true });
    }
    return [...extras, ...base].map(b =>
      `<button type="button" class="rm-act-btn${b.talkBtn ? ' is-talk-btn' : ''}${b.special ? ' is-special' : ''}${b.npcBtn ? ' is-npc-btn' : ''}${b.reviewBtn ? ' is-review-btn' : ''}${b.friendBtn ? ' is-friend-btn' : ''}${this._roomState.spot === b.id ? ' is-on' : ''}" data-rm-go="${b.id}" aria-pressed="${this._roomState.spot === b.id}" onclick="${b.fn}">${e(b.label)}</button>`
    ).join('');
  },

  _studyFriendClear() {
    const fr = this._roomState.friend;
    if (!fr) return;
    (fr.timers || []).forEach(t => clearTimeout(t));
    fr.timers = [];
    fr.visible = false;
    fr.bubble = '';
    fr.fx = '';
    this._studyApplyFriendDOM();
  },

  _studyApplyFriendDOM() {
    const fr = this._roomState.friend;
    if (!fr) return;
    const actual = this._studyRoomThemeActual();
    const scale = this._roomDepthScale(fr.y, actual);
    const src = fr.id ? `img/study/mini_${fr.id}_${fr.pose || 'idle'}.png` : '';
    document.querySelectorAll('[data-study-room] [data-rm-friend]').forEach(elF => {
      elF.hidden = !fr.visible || !fr.id;
      if (elF.hidden) return;
      elF.style.left = `${fr.x}%`;
      elF.style.top = `${fr.y}%`;
      elF.style.zIndex = String(Math.round(fr.y * 10));
      elF.style.setProperty('--rm-scale', scale);
      const flip = elF.querySelector('.rm-flip');
      if (flip) flip.style.transform = `scaleX(${fr.face || -1})`;
      const img = elF.querySelector('.rm-friend-img');
      if (img && src && img.getAttribute('src') !== src) { img.setAttribute('src', src); img.alt = fr.name || '친구'; }
      const tag = elF.querySelector('.rm-friend-tag');
      if (tag) tag.textContent = fr.name || '';
      const bub = elF.querySelector('[data-rm-friend-bubble]');
      if (bub) {
        if (fr.bubble) {
          bub.textContent = fr.bubble;
          bub.classList.toggle('is-left', fr.x < 34);
          bub.classList.toggle('is-right', fr.x > 66);
          bub.hidden = false;
        } else {
          bub.hidden = true;
        }
      }
      const fx = elF.querySelector('[data-rm-friend-fx]');
      if (fx) {
        if (fr.fx) {
          const fsrc = `img/study/fx/${fr.fx}.png`;
          if (fx.getAttribute('src') !== fsrc) fx.setAttribute('src', fsrc);
          fx.hidden = false;
        } else {
          fx.hidden = true;
        }
      }
    });
  },

  /** 오늘 배운 지식·영어·지혜 복습 연출 (교수님 특별 강의 / 친구 방문 복습 수다 / 혼자 수첩 복습) */
  studyRoomReview(reqMode = 'auto') {
    const rs = this._roomState;
    const actual = this._studyRoomThemeActual();
    const nav = this._roomNavOf(actual);
    const hero = this._studyHeroMeta();
    const npc = this._roomNpcOf(actual);
    const pool = this._studyLearnedPool();
    const item = pool[rs.reviewIdx % pool.length];
    rs.reviewIdx += 1;
    rs.seq += 1;

    clearTimeout(rs.walkTimer);
    clearTimeout(rs.autoTimer);
    clearInterval(rs.actTimer);
    rs.actTimer = null; rs.actMode = null;
    this._studyFriendClear();
    if (rs.npc?.chatTimers) { rs.npc.chatTimers.forEach(t => clearTimeout(t)); rs.npc.chatTimers = []; }

    let mode = reqMode;
    if (mode === 'auto') {
      if (npc?.id === 'npc_classroom_professor') mode = 'professor';
      else mode = (rs.reviewIdx % 2 === 1) ? 'solo' : 'friend';
    }
    if (mode === 'professor' && npc?.id !== 'npc_classroom_professor') mode = 'solo';

    /* 1. 강의실 교수님의 오늘 배운 주제 특별 강의 (턴제 말풍선 · 의상/헤어 100% 유지 · 하단 대사바 동시 표시) */
    if (mode === 'professor') {
      rs.spot = 'review';
      const seatPt = actual === 'eu_class'
        ? this._roomClampFloor(38, 78, actual)
        : ((nav.waypoints || []).find(w => w.id === 'cls_mid') || this._roomClampFloor(46, 78, actual));
      const script = this._studyBuildReviewScript('professor', item, hero, null);
      this._roomWalkToPoint(seatPt, () => {
        rs.face = npc.x >= rs.x ? 1 : -1;
        rs.actMode = null;
        rs.action = 'study';
        rs.bubble = '';
        rs.fxIcon = '';
        this._studyRoomApplyDOM(0);
        const ns = rs.npc;
        ns.slot = 'a';
        ns.bubble = '';
        const stepMs = 3100;
        script.forEach((turn, idx) => {
          const t = setTimeout(() => {
            if (!document.querySelector('[data-rm-npc]')) return;
            if (turn.who === 'npc') {
              /* 교수님이 말할 때는 학생 말풍선을 비워 절대 겹치지 않게 한다 */
              rs.bubble = '';
              rs.action = 'study';
              rs.expr = 'focus';
              rs.fxIcon = '';
              rs.dialogWho = npc.name;
              rs.dialogTxt = turn.text;
              ns.slot = idx === 3 ? 'b' : 'a';
              ns.bubble = turn.text;
              ns.fx = turn.fx || 'idea';
              this._studyRoomApplyDOM(0);
              this._studyApplyNpcDOM();
            } else {
              /* 학생이 답할 때는 교수님 말풍선을 비워 또렷하게 읽히게 한다 */
              ns.bubble = '';
              ns.fx = '';
              this._studyApplyNpcDOM();
              rs.action = 'read';
              rs.bubble = turn.text;
              rs.fxIcon = turn.fx || 'sparkle';
              rs.expr = 'proud';
              rs.dialogWho = hero.name;
              rs.dialogTxt = turn.text;
              this._studyRoomApplyDOM(0);
            }
          }, idx * stepMs);
          ns.chatTimers.push(t);
        });
        const endT = setTimeout(() => {
          ns.slot = 'a'; ns.bubble = ''; ns.fx = '';
          this._studyApplyNpcDOM();
          rs.actMode = null; rs.action = 'idle';
          rs.dialogWho = ''; rs.dialogTxt = '';
          this._studyRoomApplyDOM(0);
          rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 5500);
        }, script.length * stepMs + 2800);
        ns.chatTimers.push(endT);
      }, true);
      return;
    }

    /* 2. 친구 방문 복습 수다 (단짝 미니어처가 옆에 등장해 턴제 핑퐁 · 겹침 없음!) */
    if (mode === 'friend') {
      rs.spot = 'friend_chat';
      const friend = this._studyPickFriend(hero.id, rs.reviewIdx);
      const script = this._studyBuildReviewScript('friend', item, hero, friend);
      const midPt = this._roomClampFloor(34, 80, actual);
      const frRawX = midPt.x + 28 <= nav.walkableBounds.maxX ? midPt.x + 28 : Math.max(nav.walkableBounds.minX, midPt.x - 24);
      const frPt = this._roomClampFloor(frRawX, midPt.y, actual);

      const fr = rs.friend;
      fr.id = friend.id;
      fr.name = friend.name;
      fr.x = frPt.x;
      fr.y = frPt.y;
      fr.face = midPt.x >= frPt.x ? 1 : -1;
      fr.pose = 'idle';
      fr.bubble = `${hero.name}${this._studyJosa(hero.name, '아', '야')}, 같이 복습하려고 왔어!`;
      fr.fx = 'sparkle';
      fr.visible = true;
      rs.bubble = '';
      rs.dialogWho = friend.name;
      rs.dialogTxt = fr.bubble;
      this._studyRoomApplyDOM(0);
      this._studyApplyFriendDOM();

      this._roomWalkToPoint(midPt, () => {
        rs.face = fr.x >= rs.x ? 1 : -1;
        rs.action = 'read';
        rs.bubble = '';
        this._studyRoomApplyDOM(0);
        const stepMs = 3100;
        script.forEach((turn, idx) => {
          const t = setTimeout(() => {
            if (!document.querySelector('[data-study-room]')) return;
            if (turn.who === 'friend') {
              rs.bubble = '';
              rs.fxIcon = '';
              rs.dialogWho = friend.name;
              rs.dialogTxt = turn.text;
              fr.pose = idx === 3 ? 'read' : 'idle';
              fr.bubble = turn.text;
              fr.fx = turn.fx || 'heart';
              this._studyRoomApplyDOM(0);
              this._studyApplyFriendDOM();
            } else {
              fr.bubble = '';
              fr.fx = '';
              this._studyApplyFriendDOM();
              rs.action = idx === 2 ? 'read' : 'study';
              rs.bubble = turn.text;
              rs.fxIcon = turn.fx || 'idea';
              rs.expr = idx === 2 ? 'proud' : 'sparkle';
              rs.dialogWho = hero.name;
              rs.dialogTxt = turn.text;
              this._studyRoomApplyDOM(0);
            }
          }, idx * stepMs);
          fr.timers.push(t);
        });
        const endT = setTimeout(() => {
          this._studyFriendClear();
          rs.action = 'idle'; rs.fxIcon = '';
          rs.dialogWho = ''; rs.dialogTxt = '';
          this._studyRoomApplyDOM(0);
          rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 5500);
        }, script.length * stepMs + 2800);
        fr.timers.push(endT);
      }, true);
      return;
    }

    /* 3. 혼자 수첩 복습 (오늘 배운 핵심 한 줄 / 내 문장 되새김) */
    rs.spot = 'review';
    const studyPt = this._roomClampFloor(50, 79, actual);
    const script = this._studyBuildReviewScript('solo', item, hero, null);
    this._roomWalkToPoint(studyPt, () => {
      rs.action = 'study';
      rs.expr = 'focus';
      script.forEach((turn, idx) => {
        const t = setTimeout(() => {
          if (!document.querySelector('[data-study-room]')) return;
          rs.action = idx === 0 ? 'study' : 'read';
          rs.bubble = turn.text;
          rs.dialogWho = hero.name;
          rs.dialogTxt = turn.text;
          rs.fxIcon = turn.fx || 'idea';
          rs.expr = idx === 0 ? 'focus' : 'proud';
          this._studyRoomApplyDOM(0);
        }, idx * 3000);
        rs.friend.timers.push(t);
      });
      const endT = setTimeout(() => {
        rs.dialogWho = ''; rs.dialogTxt = '';
        rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 5500);
      }, script.length * 3000 + 2200);
      rs.friend.timers.push(endT);
    }, true);
  },

  _studyNpcClearTimers() {
    const n = this._roomState.npc;
    if (!n) return;
    clearInterval(n.timer); n.timer = null;
    (n.chatTimers || []).forEach(t => clearTimeout(t));
    n.chatTimers = [];
  },

  _studyNpcStart() {
    this._studyNpcClearTimers();
    const actual = this._studyRoomThemeActual();
    const npc = this._roomNpcOf(actual);
    const ns = this._roomState.npc;
    if (!npc || !ns) return;
    ns.frame = 1; ns.slot = 'a'; ns.bubble = ''; ns.fx = '';
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      ns.timer = setInterval(() => {
        if (!document.querySelector('[data-rm-npc]')) {
          clearInterval(ns.timer); ns.timer = null; return;
        }
        ns.frame = ns.frame === 1 ? 2 : 1;
        this._studyApplyNpcDOM();
      }, npc.intervalMs || 520);
    }
    this._studyApplyNpcDOM();
  },

  _studyApplyNpcDOM() {
    const actual = this._studyRoomThemeActual();
    const npc = this._roomNpcOf(actual);
    const ns = this._roomState.npc;
    if (!npc || !ns) return;
    const src = `img/study/npc/${npc.id}_${ns.slot || 'a'}${ns.frame || 1}.png`;
    const scale = this._roomDepthScale(npc.y, actual);
    document.querySelectorAll('[data-study-room] [data-rm-npc]').forEach(elN => {
      elN.style.left = `${npc.x}%`;
      elN.style.top = `${npc.y}%`;
      elN.style.zIndex = String(Math.round(npc.y * 10));
      elN.style.setProperty('--rm-scale', scale);
      const flip = elN.querySelector('.rm-flip');
      if (flip) flip.style.transform = `scaleX(${npc.face || 1})`;
      const img = elN.querySelector('.rm-npc-img');
      if (img && img.getAttribute('src') !== src) img.setAttribute('src', src);
      const bub = elN.querySelector('[data-rm-npc-bubble]');
      if (bub) {
        if (ns.bubble) {
          bub.textContent = ns.bubble;
          bub.classList.toggle('is-left', npc.x < 34);
          bub.classList.toggle('is-right', npc.x > 66);
          bub.hidden = false;
        } else {
          bub.hidden = true;
        }
      }
      const fx = elN.querySelector('[data-rm-npc-fx]');
      if (fx) {
        if (ns.fx) {
          const fsrc = `img/study/fx/${ns.fx}.png`;
          if (fx.getAttribute('src') !== fsrc) fx.setAttribute('src', fsrc);
          fx.hidden = false;
        } else {
          fx.hidden = true;
        }
      }
    });
  },

  _studyNpcPlayBanter() {
    const actual = this._studyRoomThemeActual();
    const npc = this._roomNpcOf(actual);
    const rs = this._roomState;
    const ns = rs.npc;
    if (!npc || !ns) return;
    (ns.chatTimers || []).forEach(t => clearTimeout(t));
    ns.chatTimers = [];

    const heroId = this._studyHeroId();
    const pool = this._studyLearnedPool();
    const learned = pool.length && pool[0].kind !== 'starter' ? pool[rs.seq % pool.length] : null;
    /* 짝수 차례에는 오늘 배운 주제를 NPC 일상 대화에 자연스럽게 녹여낸다! */
    let script = npc.banter[heroId] || npc.banter._default || [];
    if (learned && rs.seq % 2 === 0) {
      if (npc.id === 'npc_classroom_professor') {
        script = this._studyBuildReviewScript('professor', learned, this._studyHeroMeta(), null);
      } else if (npc.id === 'npc_cafe_barista') {
        script = [
          { who: 'npc',  text: `방금 『${learned.headword}』 공부하고 오셨다면서요? 커피 향과 딱이네요!`, fx: 'music' },
          { who: 'hero', text: `네! “${learned.core}” — 마시면서 한 번 더 되새기는 중이에요.`, fx: 'sparkle' },
          { who: 'npc',  text: `매일 그렇게 한 편씩 쌓으시니 정말 멋지십니다~`, fx: 'heart' },
        ];
      }
    }
    if (!script.length) return;
    const hero = this._studyHeroMeta();
    ns.slot = 'b';
    const stepMs = 2800;
    script.forEach((turn, idx) => {
      const t = setTimeout(() => {
        if (!document.querySelector('[data-rm-npc]')) return;
        if (turn.who === 'npc') {
          rs.bubble = '';
          rs.fxIcon = '';
          rs.dialogWho = npc.name;
          rs.dialogTxt = turn.text;
          ns.bubble = turn.text;
          ns.fx = turn.fx || 'sparkle';
          this._studyRoomApplyDOM(0);
          this._studyApplyNpcDOM();
        } else {
          ns.bubble = '';
          ns.fx = '';
          this._studyApplyNpcDOM();
          rs.bubble = turn.text;
          rs.fxIcon = turn.fx || 'heart';
          rs.expr = turn.fx === 'sweat' ? 'shy' : turn.fx === 'zzz' ? 'sleepy' : 'sparkle';
          rs.dialogWho = hero.name;
          rs.dialogTxt = turn.text;
          this._studyRoomApplyDOM(0);
        }
      }, idx * stepMs);
      ns.chatTimers.push(t);
    });
    const endT = setTimeout(() => {
      ns.slot = 'a'; ns.bubble = ''; ns.fx = '';
      this._studyApplyNpcDOM();
      rs.dialogWho = ''; rs.dialogTxt = '';
      this._studyRoomApplyDOM(0);
    }, script.length * stepMs + 2600);
    ns.chatTimers.push(endT);
  },

  studyRoomNpcChat() {
    const actual = this._studyRoomThemeActual();
    const npc = this._roomNpcOf(actual);
    if (!npc) return;
    const nav = this._roomNavOf(actual);
    const rs = this._roomState;
    clearTimeout(rs.walkTimer);
    clearTimeout(rs.autoTimer);
    clearInterval(rs.actTimer);
    rs.actTimer = null; rs.actMode = null;
    rs.spot = 'npc_chat';

    const npcWp = (nav.waypoints || []).find(w => w.npc === npc.id);
    const pt = npcWp ? { x: npcWp.x, y: npcWp.y } : this._roomClampFloor(npc.x + (npc.x < 50 ? 12 : -12), npc.y + 2, actual);
    this._roomWalkToPoint(pt, () => {
      rs.face = npc.x >= rs.x ? 1 : -1;
      rs.action = 'idle';
      this._studyRoomApplyDOM(0);
      this._studyNpcPlayBanter();
      rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 9500);
    }, true);
  },

  studySetRoomTheme(id) {
    if (!this._ROOM_THEMES.some(t => t.id === id)) return;
    try { localStorage.setItem('study-room-theme', id); } catch {}
    const actual = this._studyRoomThemeActual();
    const meta = this._ROOM_THEMES.find(t => t.id === actual) || this._ROOM_THEMES[1];
    const nav = this._roomNavOf(actual);
    const rs = this._roomState;
    clearTimeout(rs.walkTimer);
    clearTimeout(rs.autoTimer);
    clearInterval(rs.actTimer);
    rs.actTimer = null; rs.actMode = null; rs.fxIcon = '';
    this._studyNpcClearTimers();
    this._studyFriendClear();

    /* §8-C: 배경 전환 시 안전한 스폰 좌표로 캐릭터·펫 즉시 재배치 (벽 끼임 방지) */
    const sp0 = (nav.spawnPoints && nav.spawnPoints[0]) || { x: 50, y: 80 };
    const safeH = this._roomClampFloor(sp0.x, sp0.y, actual);
    rs.x = safeH.x; rs.y = safeH.y; rs.action = 'idle'; rs.spot = 'desk';
    const safeP0 = this._roomClampFloor(safeH.x - 10, safeH.y + 3, actual);
    const safeP1 = this._roomClampFloor(safeH.x + 10, safeH.y + 4, actual);
    rs.p0.x = safeP0.x; rs.p0.y = safeP0.y; rs.p0.action = 'idle';
    rs.p1.x = safeP1.x; rs.p1.y = safeP1.y; rs.p1.action = 'idle';

    /* §9 on_enter 맞춤 말풍선 + 이펙트 아이콘 */
    rs.seq += 1;
    const enterLine = this._roomPickBgSpeech(actual, 'on_enter');
    if (enterLine) {
      rs.bubble = enterLine.text;
      rs.fxIcon = enterLine.fx || 'sparkle';
      rs.expr = 'sparkle';
    } else {
      const pick = this._roomPickLine(rs.spot, this._studyStats());
      rs.bubble = pick.text; rs.expr = pick.expr;
    }

    /* 스테이지 DOM 재생성 (고정 NPC 스폰/제거 즉시 반영) */
    const st = this._studyStats();
    document.querySelectorAll('[data-study-room]').forEach(room => {
      const inter = room.classList.contains('is-interactive');
      room.outerHTML = this._studyMiniRoomHTML(st, inter);
    });
    document.querySelectorAll('[data-rm-theme-btn]').forEach(b => {
      const on = b.getAttribute('data-rm-theme-btn') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const actRail = el('rmActsRail');
    if (actRail) actRail.innerHTML = this._roomActionBtnsHTML();
    this._studyRoomApplyDOM(0);
    this._studyNpcStart();
    rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 4200);
  },

  _roomPickLine(spot, st) {
    const hr = new Date().getHours();
    const isLate = hr >= 23 || hr < 5;
    const isMorning = hr >= 5 && hr < 11;
    const theme = this._studyRoomThemeActual();
    const rPets = this._studyRoomPets();
    const p0Name = this._studyPetDisplayName(rPets[0]);
    const p1Name = rPets[1] ? this._studyPetDisplayName(rPets[1]) : p0Name;
    const recentItem = (state.items || []).find(i => i && i.title && i.contentType !== 'life');
    const recentTitle = recentItem ? String(recentItem.title).split('—')[0].trim().slice(0, 18) : '';

    const cafeLines = [
      { expr: 'smile',   text: '빗소리 들으면서 읽는 책은 왜 이렇게 더 좋을까요?' },
      { expr: 'sparkle', text: '갓 구운 크루아상 냄새가 솔솔 나요! 잠깐 한 입만요.' },
      { expr: 'focus',   text: '에스프레소 향 덕분에 머리가 맑아지는 기분이에요.' },
      { expr: 'smile',   text: '창밖 가로등에 빗방울이 맺혔어요. 참 운치 있죠?' },
      { expr: 'shy',     text: '북카페 구석 자리는 우리만의 비밀 아지트 같아요.' },
      { expr: 'proud',   text: '비 오는 날에도 빼먹지 않고 들러 주셨네요!' },
      { expr: 'focus',   text: '카페 배경음처럼 조용히 문장을 음미해 볼까요?' },
      { expr: 'smile',   text: `${p1Name}${this._studyJosa(p1Name, '이', '가')} 빗소리를 신기한 듯 귀 기울이고 있어요.` },
      { expr: 'sparkle', text: '유럽 골목 작은 서점에 여행 온 것만 같아요!' },
      { expr: 'sleepy',  text: '따뜻한 라떼 한 잔 마시면 나른하게 행복해져요.' },
    ];

    const deskLines = [
      { expr: 'focus',   text: st.mine > 0 ? `내 문장 ${st.mine}줄을 정성껏 수첩에 옮겨 적고 있어요.` : '사각사각… 오늘 읽은 이야기를 수첩에 정리하고 있어요.' },
      { expr: 'sparkle', text: recentTitle ? `방금 본 '${recentTitle}' 이야기, 정말 인상 깊었어요!` : '오늘 새로 알게 된 사실에 형광펜을 꾹 그었어요!' },
      { expr: 'focus',   text: '만년필 촉이 종이 위를 스치는 소리가 참 좋아요.' },
      { expr: 'proud',   text: st.entries > 0 ? `벌써 백과사전에 ${st.entries}개 표제어가 쌓였네요!` : '첫 페이지를 채워 가는 순간이 제일 설레요.' },
      { expr: 'smile',   text: '짧은 한 줄이라도 내 말로 적어 두면 오래 기억에 남아요.' },
      { expr: 'focus',   text: '오늘의 문장 하나를 조용히 되새겨 보는 중이에요.' },
      { expr: 'shy',     text: '열심히 적다 보니 손끝에 잉크가 살짝 묻어 버렸네요.' },
      { expr: 'proud',   text: st.streak >= 2 ? `${st.streak}일째 이어진 기록! 정말 대단하세요.` : '오늘도 서재 책상에 앉아 주셔서 기뻐요.' },
      { expr: 'sparkle', text: '어제 읽은 내용과 오늘 이야기가 신기하게 이어지네요!' },
      { expr: 'smile',   text: `${p0Name}${this._studyJosa(p0Name, '이', '가')} 책상 옆에서 제 글씨를 지켜보고 있어요.` },
      { expr: 'focus',   text: '책상 램프 불빛 아래에선 생각이 더 또렷해져요.' },
      { expr: 'proud',   text: '서두르지 않아도 돼요. 매일 쌓인 한 줄이 나를 만드니까요.' },
      { expr: isLate ? 'sleepy' : 'smile', text: isLate ? '후암… 밤이 깊었네요. 오늘 한 줄만 마무리하고 쉴까요?' : '필기가 술술 잘 써지는 날이에요!' },
      { expr: 'sparkle', text: st.relics.length ? `선반에 보물 ${st.relics.length}점이 반짝여서 힘이 나요!` : '언젠가 이 책상 위가 나만의 백과사전으로 가득 차겠죠?' },
    ];

    const shelfLines = [
      { expr: 'sparkle', text: st.bookCount > 0 ? `책장에 벌써 ${st.bookCount}권의 이야기가 꽂혀 있어요!` : '오늘은 어떤 분야의 문을 열어 볼까요?' },
      { expr: 'focus',   text: '이 책등 색깔이 참 곱네요. 한 번 꺼내 읽어 볼까요?' },
      { expr: 'smile',   text: st.books > 0 ? `남겨 주신 작품 감상 ${st.books}편을 다시 펼쳐 봤어요.` : '좋아하는 책이나 영화 감상도 여기 꽂아 둘 수 있어요.' },
      { expr: 'sparkle', text: '오! 전에 밑줄 쳐 두었던 멋진 구절을 다시 찾았어요!' },
      { expr: 'focus',   text: '역사와 과학은 알고 보면 다 하나의 이야기로 이어져 있대요.' },
      { expr: 'shy',     text: '맨 윗칸 책은 까치발을 들어야 겨우 손이 닿아요…!' },
      { expr: 'smile',   text: '종이책 특유의 은은한 향기가 서재에 가득해요.' },
      { expr: 'proud',   text: '읽은 책이 한 권씩 늘어날 때마다 방이 더 풍성해져요.' },
      { expr: 'focus',   text: '지식 지도에서 아직 안 가 본 대륙이 손짓하고 있어요.' },
      { expr: 'sparkle', text: '우와, 이 두루마리엔 어떤 옛날 이야기가 적혀 있을까요?' },
      { expr: 'smile',   text: `${p0Name}${this._studyJosa(p0Name, '이', '가')} 책장 앞에서 고개를 갸웃거리고 있어요.` },
      { expr: 'focus',   text: '잠시 멈춰 서서 지난달의 내 기록을 훑어보는 중이에요.' },
      { expr: 'proud',   text: '하루 5분씩만 읽어도 일 년이면 거대한 서재가 된답니다!' },
      { expr: 'smile',   text: '책장을 정리해 두니 마음까지 차분하게 정돈돼요.' },
    ];

    const teaLines = [
      { expr: isLate ? 'sleepy' : 'smile', text: isLate ? '하암… 달빛이 너무 포근해서 살짝 졸음이 와요.' : '창가로 들어오는 바람이 참 기분 좋네요.' },
      { expr: 'smile',   text: isMorning ? '상쾌한 아침 햇살이에요! 따뜻한 차 한 잔 하실래요?' : '잠깐 눈을 쉬게 해 주세요. 차 향기가 참 좋네요.' },
      { expr: 'sparkle', text: st.diaries > 0 ? `벽에 걸린 하루 엽서 ${st.diaries}장을 보며 미소 짓고 있어요.` : '오늘 있었던 소소한 하루를 한 장 남겨 보실래요?' },
      { expr: 'smile',   text: st.countries > 0 ? `다녀온 나라 ${st.countries}곳의 추억이 창밖 풍경과 겹쳐요.` : '언젠가 가 보고 싶은 여행지를 떠올려 보고 있어요.' },
      { expr: 'shy',     text: '가끔은 공부 쉬어 가며 멍하니 창밖을 보는 것도 좋죠.' },
      { expr: 'sleepy',  text: '따뜻한 홍차 한 모금 마시니 어깨 힘이 스르르 풀려요.' },
      { expr: 'smile',   text: '잠깐 기지개 한 번 쭉 켜고 다시 힘내 볼까요?' },
      { expr: 'sparkle', text: '창밖 별빛이 오늘따라 유난히 반짝이는 것 같아요!' },
      { expr: 'proud',   text: '오늘 하루도 정말 고생 많으셨어요. 여기서 편히 쉬어요.' },
      { expr: 'smile',   text: '촛불이 살랑살랑 흔들리는 걸 보고 있으면 마음이 놓여요.' },
      { expr: 'shy',     text: '이렇게 나란히 서재에 머무는 시간이 제일 소중해요.' },
      { expr: 'sleepy',  text: '조금 피곤한 날엔 일기 한 줄만 적고 일찍 주무세요.' },
    ];

    const petLines = [
      { expr: 'proud',   text: `${p1Name}${this._studyJosa(p1Name, '이', '가')} 반갑게 달려와 오늘의 인사를 건네네요!` },
      { expr: 'smile',   text: rPets.length > 1 ? `${p0Name}${this._studyJosa(p0Name, '이랑', '랑')} ${p1Name}${this._studyJosa(p1Name, '이', '가')} 카펫 위에서 사이좋게 산책 중이에요.` : `${p0Name}${this._studyJosa(p0Name, '이', '가')} 카펫 위를 느긋하게 산책 중이에요.` },
      { expr: 'sparkle', text: '방이 넓어져서 친구들이 앞뒤로 신나게 돌아다니네요!' },
      { expr: 'shy',     text: `${p0Name}${this._studyJosa(p0Name, '을', '를')} 쓰다듬어 주니 기분이 아주 좋아 보여요.` },
      { expr: 'proud',   text: '동반자 탭에서 다른 수호 펫 친구들도 방에 초대할 수 있어요!' },
      { expr: 'smile',   text: `${p0Name}${this._studyJosa(p0Name, '은', '는')} 조용히 서재를 지켜 주는 든든한 친구예요.` },
      { expr: 'sparkle', text: '수호 펫 친구들과 함께 채워 가는 서재라 외롭지 않아요!' },
      { expr: 'proud',   text: '카펫 위를 톡 누르면 제가 그 자리로 걸어가 드릴게요!' },
      { expr: 'shy',     text: `${p1Name}${this._studyJosa(p1Name, '이', '가')} 너무 가까이 와서 치맛자락이 살랑거려요!` },
      { expr: 'smile',   text: '두 친구가 번갈아 눈을 맞추니까 공부할 맛이 절로 나요.' },
    ];

    const classroomLines = [
      { expr: 'focus',   text: '오후 햇살이 드는 교실 창가 자리예요. 오늘 배운 내용을 정리해 볼까요?' },
      { expr: 'sparkle', text: recentTitle ? `칠판에 '${recentTitle}' 핵심 원리를 적어 봤어요!` : '칠판 앞에서 복습하니까 머리에 쏙쏙 들어와요!' },
      { expr: 'smile',   text: '방과 후 빈 교실은 조용해서 혼자 사색하기 참 좋아요.' },
      { expr: 'shy',     text: `${p0Name}${this._studyJosa(p0Name, '이', '가')} 교실 바닥을 몰래 탐험하고 있어요. 조용히!` },
      { expr: 'proud',   text: st.entries > 0 ? `오늘 수업 끝! 벌써 ${st.entries}개 표제어가 쌓였어요.` : '오늘 첫 수업을 시작해 볼까요? 수첩은 준비 완료예요!' },
      { expr: 'sleepy',  text: '따뜻한 오후 햇살 때문에 창가에서 살짝 졸릴 뻔했어요.' },
    ];

    const marketLines = [
      { expr: 'sparkle', text: '오늘 부엌의 과학 생각나네요! 저녁에 데워 먹을 만두 고르는 중이에요.' },
      { expr: 'proud',   text: '오! 딸기 케이크 마감 세일 시간인가 봐요. 오늘 운이 좋은데요?' },
      { expr: 'smile',   text: '갓 구운 빵이랑 신선한 사과 향기가 가게 안에 가득해요.' },
      { expr: 'shy',     text: `${p1Name}${this._studyJosa(p1Name, '이', '가')} 간식 진열대 앞에서 발걸음을 못 떼고 있어요!` },
      { expr: 'focus',   text: '우유 하나, 딸기잼 하나… 장바구니 목록을 꼼꼼히 확인 중이에요.' },
      { expr: 'smile',   text: '공부 쉬어 가는 오후 장보기도 하루의 작은 즐거움이죠!' },
    ];

    const parkLines = [
      { expr: 'smile',   text: '노을빛 호수가 참 예쁘네요. 바람 쐬니까 머리가 맑아져요!' },
      { expr: 'sparkle', text: `${p1Name}${this._studyJosa(p1Name, '이', '가')} 산책로를 신나서 앞장서 걷고 있어요!` },
      { expr: 'shy',     text: '어, 저기… 방금 지나가던 분이 자꾸 이쪽을 보시는 것 같은데?!' },
      { expr: 'proud',   text: st.streak >= 2 ? `${st.streak}일째 이어진 기록 기념으로 노을 산책 나왔어요!` : '하루 5분 읽고 이렇게 산책하니 기분이 정말 좋아요.' },
      { expr: 'smile',   text: '벤치에 잠깐 앉아서 오늘 읽은 문장 하나를 떠올려 볼까요?' },
      { expr: 'shy',     text: '혹시 일러스트 탭의 공원 이벤트 보셨나요? 아, 부끄러워요…!' },
    ];

    const extraThemeLines = {
      autumn:      [{ expr: 'smile', text: '창밖으로 붉은 노을이 길게 들어와요. 가을 서재 분위기 참 포근하죠?' }, { expr: 'focus', text: '선선한 가을 저녁엔 두꺼운 책 한 권 펼치기 딱 좋아요.' }],
      winter:      [{ expr: 'sparkle', text: '창밖으로 하얀 눈이 소복소복 내려요! 따뜻한 차 한 잔 하실래요?' }, { expr: 'sleepy', text: '눈 오는 밤 서재는 유난히 고요해서 마음이 편안해져요.' }],
      observatory: [{ expr: 'sparkle', text: '망원경 너머 별자리가 오늘따라 유난히 또렷하게 보여요!' }, { expr: 'focus', text: '별빛 아래서 읽는 과학 이야기는 두 배로 신비로워요.' }],
      bookstore:   [{ expr: 'sparkle', text: '2층 사다리 위에서 오래된 보물 같은 책을 발견했어요!' }, { expr: 'smile', text: '헌책방 특유의 포근한 종이 냄새가 가득해요.' }],
      cinema:      [{ expr: 'sparkle', text: '영화 시작 전 팝콘 향기! 오늘 본 작품 감상도 꼭 남겨요.' }, { expr: 'smile', text: '빨간 벨벳 좌석에 앉으니 마음이 설레네요.' }],
      street:      [{ expr: 'smile', text: '시계탑 광장에 봄바람이 살랑 불어요. 잠깐 산책하고 들어갈까요?' }, { expr: 'sparkle', text: '골목 빵집에서 갓 구운 크루아상 냄새가 솔솔 나요!' }],
      salon:       [{ expr: 'proud', text: '벽난로 불빛이 은은한 장미 살롱이에요. 우아하게 독서해 볼까요?' }, { expr: 'smile', text: '홍차 한 잔과 함께 오늘의 이야기를 음미하는 중이에요.' }],
      terrace:     [{ expr: 'sparkle', text: '초승달이 뜬 무도회 테라스예요! 밤바람이 기분 좋게 불어오네요.' }, { expr: 'proud', text: '무도회 드레스랑 제일 잘 어울리는 공간이에요!' }],
      beach:        [{ expr: 'sparkle', text: '파도 소리가 시원하게 들리는 지중해 해변이에요! 잠깐 바캉스 기분 내 볼까요?' }, { expr: 'smile', text: '바닷바람 맞으며 가볍게 한 편 읽으니까 휴가 온 것 같아요.' }],
      fireplace:    [{ expr: 'smile', text: '눈 내리는 창밖과 타닥타닥 벽난로 소리가 참 포근해요.' }, { expr: 'sparkle', text: '겨울 밤 벽난로 서재에선 따뜻한 코코아가 필수죠!' }],
      campus:       [{ expr: 'focus', text: '단풍잎 물든 가을 캠퍼스 도서관이에요. 오늘 집중이 아주 잘 돼요!' }],
      attic:        [{ expr: 'smile', text: '새벽빛이 스며드는 비밀 다락방이에요. 조용히 오늘의 생각을 적어 볼까요?' }],
      rainy_cafe:   [{ expr: 'smile', text: '유럽 골목 비 오는 카페예요. 에스프레소 향과 빗소리가 최고예요.' }],
      blossom:      [{ expr: 'sparkle', text: '벚꽃 잎이 살랑살랑 흩날리는 테라스예요! 봄기운이 가득하네요.' }],
      med_day:      [{ expr: 'sparkle', text: '푸른 지중해가 한눈에 내려다보이는 햇살 테라스예요!' }],
      med_sunset:   [{ expr: 'smile', text: '황금빛 노을이 바다 위로 번지고 있어요. 오늘 하루도 수고했어요.' }],
      airplane:     [{ expr: 'sparkle', text: '구름 위 비행기 창가 자리예요! 기내에서 읽는 세계사는 더 생생해요.' }],
      gyeongbok:    [{ expr: 'proud', text: '처마 끝 하늘이 고운 경복궁 한옥 마루예요. 한복이랑 딱 어울리죠?' }],
      paris:        [{ expr: 'sparkle', text: '창밖으로 에펠탑이 보이는 파리 서재예요! 낭만이 넘쳐요.' }],
      venice:       [{ expr: 'smile', text: '잔잔한 베네치아 운하 물결 소리를 들으며 천천히 읽어 봐요.' }],
      kyoto:        [{ expr: 'smile', text: '단풍과 이끼 정원이 고요한 교토 다실이에요. 마음이 차분해져요.' }],
      eu_class:     [{ expr: 'focus', text: '햇살 드는 유럽 강의실이에요! 수업 집중이나 꾸벅 졸기 버튼을 눌러 보세요!' }],
      gym:          [{ expr: 'sparkle', text: '햇살 가득한 피트니스 짐이에요! 열정 운동 버튼으로 몸을 풀어 볼까요?' }],
      camping:      [{ expr: 'sparkle', text: '호숫가 숲속 캠핑장이에요! 모닥불에서 마시멜로 구워 먹을래요?' }],
      star_terrace: [{ expr: 'sparkle', text: '별빛이 쏟아지는 천문대 테라스예요! 망원경으로 별자리를 관측해 봐요.' }],
      pool:         [{ expr: 'sparkle', text: '채광 좋은 실내 수영장이에요! 수영하기 버튼으로 시원하게 물장구 쳐요!' }],
    };

    const hero = this._studyHeroMeta();
    const g = this._studyGrowth();
    if (g && g.totalScore > 0 && this._growth && this._roomState.seq % 3 === 0) {
      const cg = this._growth.companionGrowth(g, hero);
      if (cg.roomLines?.length) {
        return cg.roomLines[this._roomState.seq % cg.roomLines.length];
      }
    }
    let pool = spot === 'desk' ? deskLines
      : spot === 'bookshelf' ? shelfLines
      : spot === 'tea' ? teaLines
      : petLines;
    if (hero.id !== 'sera' && this._roomState.seq % 2 === 0) {
      pool = hero.lines.map(text => ({ expr: 'smile', text }));
    } else if (theme === 'cafe' && this._roomState.seq % 2 === 1) pool = cafeLines;
    else if (theme === 'classroom') pool = classroomLines;
    else if (theme === 'park') pool = parkLines;
    else if (extraThemeLines[theme]) pool = extraThemeLines[theme];

    const idx = (this._roomState.seq * 3 + hr) % pool.length;
    return pool[idx];
  },

  _roomClampFloor(rawX, rawY, themeId) {
    const nav = this._roomNavOf(themeId);
    const b = nav.walkableBounds;
    if (nav.movementMode === 'path_graph' && Array.isArray(nav.waypoints) && nav.waypoints.length) {
      const wp = this._roomNearestWaypoint(rawX, rawY, nav);
      return { x: wp.x, y: wp.y, wpId: wp.id };
    }
    let x = Math.max(b.minX, Math.min(b.maxX, Math.round(rawX)));
    let y = Math.max(b.minY, Math.min(b.maxY, Math.round(rawY)));
    if (this._roomIsBlocked(x, y, nav)) {
      const wp = this._roomNearestWaypoint(x, y, nav);
      if (wp) return { x: wp.x, y: wp.y, wpId: wp.id };
      const sp = (nav.spawnPoints && nav.spawnPoints[0]) || { x: 50, y: 80 };
      return { x: sp.x, y: sp.y };
    }
    return { x, y };
  },

  _seraPoseImg(action) {
    const h = this._studyHeroId();
    const rs = this._roomState;
    if (action === 'special' && rs.actMode) {
      return `img/study/actions/${rs.actMode.scene}/${h}_${rs.actMode.slot}${rs.actFrame || 1}.png`;
    }
    const o = this._studyOutfitId();
    const pose = (action === 'walk' || action === 'back' || action === 'read' || action === 'study') ? action : 'idle';
    if (o !== 'default') return `img/study/outfits/${o}/${h}_${pose}.png`;
    return `img/study/mini_${h}_${pose}.png`;
  },

  _miniPetImg(pid, action) {
    if (action === 'walk') return `img/study/mpet_${pid}_walk.png`;
    if (action === 'sleep') return `img/study/mpet_${pid}_sleep.png`;
    return `img/study/mpet_${pid}_idle.png`;
  },

  _studyRoomPreload() {
    if (this._roomPreloaded) return;
    this._roomPreloaded = true;
    const pets = this._studyRoomPets();
    const urls = [
      this._seraPoseImg('walk'),
      this._seraPoseImg('back'),
      this._seraPoseImg('read'),
      this._seraPoseImg('study'),
      this._seraPoseImg('idle'),
      ...pets.flatMap(pid => [
        `img/study/mpet_${pid}_walk.png`,
        `img/study/mpet_${pid}_idle.png`,
        `img/study/mpet_${pid}_sleep.png`,
      ]),
    ];
    const run = () => urls.forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; });
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 3000 });
    else setTimeout(run, 2600);
  },

  _studyMiniRoomHTML(st, interactive) {
    const e = s => this._hmEsc(s);
    const rs = this._roomState;
    const hero = this._studyHeroMeta();
    const actual = this._studyRoomThemeActual();
    const meta = this._ROOM_THEMES.find(t => t.id === actual) || this._ROOM_THEMES[1];
    const rPets = this._studyRoomPets();
    const tapAttr = interactive ? ' onclick="Mob.studyRoomFloorTap(event, this)"' : '';

    const petActors = rPets.map((pid, idx) => {
      const pName = this._studyPetDisplayName(pid);
      const slotKey = idx === 0 ? 'p0' : 'p1';
      const ps = rs[slotKey];
      const curSrc = this._miniPetImg(pid, ps.action);
      return `<div class="rm-actor rm-pet is-${ps.action}" data-rm-pet="${slotKey}" data-pet-id="${pid}" style="left:${ps.x}%;top:${ps.y}%;z-index:${Math.round(ps.y * 10)}">
        <span class="rm-floor-shadow rm-floor-shadow--pet" aria-hidden="true"></span>
        <div class="rm-flip" style="transform:scaleX(${ps.face})">
          <img class="rm-sprite-img rm-pet-img" src="${curSrc}" alt="${e(pName)}" decoding="async"/>
        </div>
        <span class="rm-heart-badge" aria-hidden="true">♥</span>
      </div>`;
    }).join('');

    const npc = this._roomNpcOf(actual);
    const ns = rs.npc || { frame: 1, slot: 'a', bubble: '', fx: '' };
    const npcHtml = npc ? `<div class="rm-actor rm-npc" data-rm-npc="${npc.id}" style="left:${npc.x}%;top:${npc.y}%;z-index:${Math.round(npc.y * 10)};--rm-scale:${this._roomDepthScale(npc.y, actual)}"${interactive ? ' onclick="event.stopPropagation();Mob.studyRoomNpcChat()"' : ''} title="${e(npc.name)}와 대화하기">
      <div class="rm-bubble is-npc" data-rm-npc-bubble${ns.bubble ? '' : ' hidden'}>${e(ns.bubble || '')}</div>
      <img class="rm-fx-icon" data-rm-npc-fx src="${ns.fx ? `img/study/fx/${ns.fx}.png` : ''}" alt=""${ns.fx ? '' : ' hidden'} decoding="async"/>
      <span class="rm-floor-shadow" aria-hidden="true"></span>
      <div class="rm-flip" style="transform:scaleX(${npc.face || 1})">
        <img class="rm-sprite-img rm-npc-img" src="img/study/npc/${npc.id}_${ns.slot || 'a'}${ns.frame || 1}.png" alt="${e(npc.name)}" decoding="async"/>
      </div>
      <span class="rm-npc-tag">${e(npc.name.split(' ').pop())}</span>
    </div>` : '';

    const fr = rs.friend || { visible: false };
    const friendHtml = `<div class="rm-actor rm-friend" data-rm-friend${fr.visible && fr.id ? '' : ' hidden'} style="left:${fr.x || 64}%;top:${fr.y || 79}%;z-index:${Math.round((fr.y || 79) * 10)};--rm-scale:${this._roomDepthScale(fr.y || 79, actual)}"${interactive ? " onclick=\"event.stopPropagation();Mob.studyRoomReview('friend')\"" : ''}>
      <div class="rm-bubble is-friend" data-rm-friend-bubble${fr.bubble ? '' : ' hidden'}>${e(fr.bubble || '')}</div>
      <img class="rm-fx-icon" data-rm-friend-fx src="${fr.fx ? `img/study/fx/${fr.fx}.png` : ''}" alt=""${fr.fx ? '' : ' hidden'} decoding="async"/>
      <span class="rm-floor-shadow" aria-hidden="true"></span>
      <div class="rm-flip" style="transform:scaleX(${fr.face || -1})">
        <img class="rm-sprite-img rm-friend-img" src="${fr.id ? `img/study/mini_${fr.id}_${fr.pose || 'idle'}.png` : ''}" alt="${e(fr.name || '친구')}" decoding="async"/>
      </div>
      <span class="rm-friend-tag">${e(fr.name || '')}</span>
    </div>`;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const hasDayDark = !!(meta.imgDay && meta.imgDark);
    const darkKind = meta.darkKind || '야간';
    const g = this._studyGrowth();
    const hudOn = this._studyPmHudOn();
    const topPillsHtml = interactive
      ? `<div class="rm-top-pills">
          <button type="button" class="rm-hud-pill${hudOn ? ' is-on' : ''}" data-rm-hud-btn aria-pressed="${hudOn}" onclick="event.stopPropagation();Mob.studyTogglePmHud()">${hudOn ? '소양 창 닫기' : '소양 창'}</button>
          ${hasDayDark ? `<button type="button" class="rm-time-pill" data-rm-time-pill onclick="event.stopPropagation();Mob.studyToggleRoomLightDark()" aria-label="주간과 ${e(darkKind)} 배경 전환">${isDark ? `${e(darkKind)} · 주간 보기` : `주간 · ${e(darkKind)} 보기`}</button>` : ''}
        </div>`
      : '';
    const pmOverlayHtml = (interactive && g)
      ? `${this._studyPmDatePlaqueHTML(g.datePlaque, 'is-room')}
         <div class="rm-pm-hud" data-rm-pm-hud${hudOn ? '' : ' hidden'}>
           ${this._studyPmStatRowsHTML(g.facets, 'hud')}
         </div>`
      : '';

    return `<div class="rm-stage is-iso is-mini${interactive ? ' is-interactive' : ''}${interactive && hudOn ? ' is-hud-on' : ''}" data-study-room="1" data-rm-theme="${actual}"${tapAttr}>
      <img class="rm-bg-img" src="${this._roomBgImg(meta)}" alt="${e(meta.alt)}" loading="eager" decoding="async"/>
      ${topPillsHtml}
      ${pmOverlayHtml}
      ${npcHtml}
      ${friendHtml}
      ${petActors}
      <div class="rm-actor rm-sera is-${rs.action}" data-rm-sera style="left:${rs.x}%;top:${rs.y}%;z-index:${Math.round(rs.y * 10)};--rm-scale:${this._roomDepthScale(rs.y, actual)}"${interactive ? ' onclick="event.stopPropagation();Mob.studyRoomTalk()"' : ''}>
        <div class="rm-bubble" data-rm-bubble>${e(rs.bubble)}</div>
        <img class="rm-fx-icon" data-rm-fx src="${rs.fxIcon ? `img/study/fx/${rs.fxIcon}.png` : ''}" alt=""${rs.fxIcon ? '' : ' hidden'} decoding="async"/>
        <span class="rm-floor-shadow" aria-hidden="true"></span>
        <div class="rm-flip" style="transform:scaleX(${rs.face})">
          <img class="rm-sprite-img rm-sera-img" src="${this._seraPoseImg(rs.action)}" alt="서재의 ${e(hero.name)}" decoding="async"/>
        </div>
        <span class="rm-heart-badge" aria-hidden="true">♥</span>
      </div>
    </div>`;
  },

  _studyPortraitBarHTML(compact) {
    const e = s => this._hmEsc(s);
    const rs = this._roomState;
    const hero = this._studyHeroMeta();
    const expr = rs.expr || 'smile';
    const avSrc = hero.hasExpr ? `img/study/sera_expr_${expr}.jpg` : hero.avatar;
    if (compact) {
      return `<div class="rm-dialog is-compact">
        <img class="rm-dialog__av" data-rm-expr-img src="${avSrc}" alt="${e(hero.name)} 표정" decoding="async"/>
        <div class="rm-dialog__body">
          <span class="rm-dialog__who" data-rm-who>${e(hero.name)}</span>
          <p class="rm-dialog__txt" data-rm-dialog-txt>${e(rs.bubble)}</p>
        </div>
      </div>`;
    }
    return `<button type="button" class="rm-dialog" id="stRoomDialog" onclick="Mob.studyRoomTalk()">
      <img class="rm-dialog__av" data-rm-expr-img src="${avSrc}" alt="${e(hero.name)} 표정" decoding="async"/>
      <div class="rm-dialog__body">
        <span class="rm-dialog__who"><span data-rm-who>${e(hero.name)}</span> <small>· 톡 눌러 다른 이야기 듣기</small></span>
        <p class="rm-dialog__txt" id="stRoomStatus" data-rm-dialog-txt>${e(rs.bubble)}</p>
      </div>
    </button>`;
  },

  studyRoomFloorTap(ev, elRoom) {
    if (!ev || !elRoom) return;
    const rect = elRoom.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rawX = ((ev.clientX - rect.left) / rect.width) * 100;
    const rawY = ((ev.clientY - rect.top) / rect.height) * 100;
    const pt = this._roomClampFloor(rawX, rawY);
    let nearest = 'center', bestD = 999;
    Object.entries(this._ROOM_SPOTS).forEach(([id, sp]) => {
      const d = Math.hypot(pt.x - sp.x, pt.y - sp.y);
      if (d < bestD) { bestD = d; nearest = id; }
    });
    this.studyRoomGo(nearest, true, pt);
  },

  studyRoomTalk() {
    const rs = this._roomState;
    rs.seq += 1;
    const actual = this._studyRoomThemeActual();
    rs.dialogWho = ''; rs.dialogTxt = '';
    const bgTap = this._roomPickBgSpeech(actual, 'on_tap');
    if (bgTap) {
      rs.bubble = bgTap.text;
      rs.fxIcon = bgTap.fx || 'heart';
      rs.expr = 'sparkle';
    } else {
      const pick = this._roomPickLine(rs.spot, this._studyStats());
      rs.bubble = pick.text;
      rs.expr = pick.expr;
      rs.fxIcon = 'heart';
    }
    this._studyRoomApplyDOM(0);
    const box = el('stRoomDialog');
    if (box) {
      box.classList.remove('is-pop');
      void box.offsetWidth;
      box.classList.add('is-pop');
    }
  },

  _studyRoomEnsure() {
    const rs = this._roomState;
    if (!document.querySelector('[data-study-room]')) {
      clearTimeout(rs.autoTimer); clearTimeout(rs.walkTimer);
      clearTimeout(rs.p0.timer); clearTimeout(rs.p0.walkTimer);
      clearTimeout(rs.p1.timer); clearTimeout(rs.p1.walkTimer);
      clearInterval(rs.actTimer);
      this._studyNpcClearTimers();
      this._studyFriendClear();
      rs.autoTimer = rs.p0.timer = rs.p1.timer = rs.actTimer = null;
      return;
    }
    /* 현재 좌표가 현재 배경 안전 구역 밖이면 안전 스폰으로 보정 */
    const actual = this._studyRoomThemeActual();
    const safeH = this._roomClampFloor(rs.x, rs.y, actual);
    rs.x = safeH.x; rs.y = safeH.y;
    const safeP0 = this._roomClampFloor(rs.p0.x, rs.p0.y, actual);
    rs.p0.x = safeP0.x; rs.p0.y = safeP0.y;
    const safeP1 = this._roomClampFloor(rs.p1.x, rs.p1.y, actual);
    rs.p1.x = safeP1.x; rs.p1.y = safeP1.y;

    this._studyRoomApplyDOM(0);
    this._studyRoomPreload();
    if (!rs.npc.timer && this._roomNpcOf(actual)) this._studyNpcStart();
    if (!rs.autoTimer) rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 4400);
    if (!rs.p0.timer)  rs.p0.timer  = setTimeout(() => this._studyPetRoam('p0'), 3100);
    if (!rs.p1.timer)  rs.p1.timer  = setTimeout(() => this._studyPetRoam('p1'), 2300);
  },

  _studyRoomAutoStep() {
    const rs = this._roomState;
    rs.autoTimer = null;
    if (!document.querySelector('[data-study-room]')) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.hidden || reduce) {
      rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 6000);
      return;
    }
    const actual = this._studyRoomThemeActual();
    const nav = this._roomNavOf(actual);
    rs.seq += 1;

    /* 0. 3번째 자율 사이클마다 오늘 배운 내용 복습 / 교수님 특별 강의 / 친구 방문 수다 자동 발동! */
    const learnedPool = this._studyLearnedPool();
    if (rs.seq % 3 === 0 && learnedPool.length && learnedPool[0].kind !== 'starter') {
      const npc = this._roomNpcOf(actual);
      if (npc?.id === 'npc_classroom_professor') {
        this.studyRoomReview('professor');
      } else if (rs.seq % 6 === 0) {
        this.studyRoomReview('friend');
      } else {
        this.studyRoomReview('solo');
      }
      return;
    }

    /* 1. 경로 그래프(Waypoint)가 있는 공간이면 길 위 노드를 따라 자율 이동 + 도착 시 액션/NPC 대화 */
    if (Array.isArray(nav.waypoints) && nav.waypoints.length) {
      const curWp = this._roomNearestWaypoint(rs.x, rs.y, nav);
      const others = nav.waypoints.filter(w => w.id !== curWp?.id);
      const nextWp = others[rs.seq % others.length] || nav.waypoints[0];
      this._roomWalkToPoint({ x: nextWp.x, y: nextWp.y, wpId: nextWp.id }, () => {
        if (nextWp.npc && this._roomNpcOf(actual) && rs.seq % 2 === 0) {
          rs.face = this._roomNpcOf(actual).x >= rs.x ? 1 : -1;
          rs.action = 'idle';
          this._studyRoomApplyDOM(0);
          this._studyNpcPlayBanter();
          rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 8800);
        } else if (nextWp.actSlot && this._roomActSceneFor(actual) && this._studyOutfitId() === 'default' && !['lina', 'moa', 'claire', 'hayoon'].includes(this._studyHeroId())) {
          this.studyRoomSpecialAct(nextWp.actSlot);
        } else {
          const line = this._roomPickBgSpeech(actual, 'roam_idle') || this._roomPickLine('desk', this._studyStats());
          const sc = this._roomActSceneFor(actual);
          rs.action = (sc === 'classroom' || sc === 'observatory') ? 'study' : 'idle';
          rs.bubble = line.text;
          rs.dialogWho = ''; rs.dialogTxt = '';
          rs.fxIcon = line.fx || '';
          rs.expr = line.expr || 'smile';
          this._studyRoomApplyDOM(0);
          rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), 6400);
        }
      }, false);
      return;
    }

    /* 2. Free Roam 공간이면 안전 바닥 범위 안에서 자연스럽게 산책 */
    const b = nav.walkableBounds;
    const rx = b.minX + Math.round(((rs.seq * 37) % 100) / 100 * (b.maxX - b.minX));
    const ry = b.minY + Math.round(((rs.seq * 53) % 100) / 100 * (b.maxY - b.minY));
    const pt = this._roomClampFloor(rx, ry, actual);
    const order = ['desk', 'bookshelf', 'center', 'tea'];
    this.studyRoomGo(order[rs.seq % order.length], false, pt);
  },

  _studyPetRoam(slotKey) {
    const rs = this._roomState;
    const pet = rs[slotKey];
    if (!pet) return;
    pet.timer = null;
    if (!document.querySelector('[data-study-room]')) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.hidden || reduce) {
      pet.timer = setTimeout(() => this._studyPetRoam(slotKey), 6000);
      return;
    }
    const actual = this._studyRoomThemeActual();
    const nav = this._roomNavOf(actual);
    const b = nav.walkableBounds;
    pet.idx = (pet.idx + 1) % 6;
    let wp;
    if (Array.isArray(nav.waypoints) && nav.waypoints.length) {
      const landWps = nav.waypoints.filter(w => !w.swim);
      const pickList = landWps.length ? landWps : nav.waypoints;
      const node = pickList[(pet.idx + (slotKey === 'p1' ? 2 : 0)) % pickList.length];
      wp = { x: Math.max(b.minX, Math.min(b.maxX, node.x + (slotKey === 'p1' ? 4 : -4))), y: Math.max(b.minY, Math.min(b.maxY, node.y + 2)) };
    } else {
      const rx = b.minX + Math.round(((pet.idx * 41 + (slotKey === 'p1' ? 29 : 11)) % 100) / 100 * (b.maxX - b.minX));
      const ry = b.minY + Math.round(((pet.idx * 59 + (slotKey === 'p1' ? 17 : 3)) % 100) / 100 * (b.maxY - b.minY));
      wp = this._roomClampFloor(rx, ry, actual);
    }
    const dist = Math.hypot(wp.x - pet.x, wp.y - pet.y);
    const durMs = Math.max(700, Math.min(2400, Math.round(dist * (slotKey === 'p1' ? 42 : 52))));
    pet.face = wp.x >= pet.x ? 1 : -1;
    pet.action = 'walk';
    pet.x = wp.x;
    pet.y = wp.y;
    this._studyApplyPetDOM(slotKey, durMs);

    clearTimeout(pet.walkTimer);
    pet.walkTimer = setTimeout(() => {
      const nearHero = Math.hypot(pet.x - rs.x, pet.y - rs.y) < 15 && rs.spot === 'center';
      pet.action = nearHero ? 'pet' : (pet.idx % 3 === 2 ? 'sleep' : 'idle');
      this._studyApplyPetDOM(slotKey, 0);
      const nextDelay = slotKey === 'p1' ? (3800 + (pet.idx % 3) * 900) : (5200 + (pet.idx % 3) * 1100);
      pet.timer = setTimeout(() => this._studyPetRoam(slotKey), nextDelay);
    }, durMs + 40);
  },

  _studyApplyPetDOM(slotKey, durMs) {
    const pet = this._roomState[slotKey];
    if (!pet) return;
    const dur = durMs > 0 ? `${durMs}ms` : '0ms';
    const scale = this._roomDepthScale(pet.y);
    document.querySelectorAll(`[data-study-room] [data-rm-pet="${slotKey}"]`).forEach(elP => {
      const pid = elP.getAttribute('data-pet-id');
      const wantSrc = this._miniPetImg(pid, pet.action);
      elP.style.transitionDuration = dur;
      elP.style.left = `${pet.x}%`;
      elP.style.top = `${pet.y}%`;
      elP.style.zIndex = String(Math.round(pet.y * 10));
      elP.style.setProperty('--rm-scale', scale);
      elP.className = `rm-actor rm-pet is-${pet.action}`;
      const f = elP.querySelector('.rm-flip');
      if (f) f.style.transform = `scaleX(${pet.face})`;
      const img = elP.querySelector('.rm-pet-img');
      if (img && img.getAttribute('src') !== wantSrc) img.setAttribute('src', wantSrc);
    });
  },

  _studyRoomApplyDOM(durMs) {
    const rs = this._roomState;
    const hero = this._studyHeroMeta();
    const dur = durMs > 0 ? `${durMs}ms` : '0ms';
    const scale = this._roomDepthScale(rs.y);
    const exprSrc = hero.hasExpr ? `img/study/sera_expr_${rs.expr || 'smile'}.jpg` : hero.avatar;
    const seraSrc = this._seraPoseImg(rs.action);
    document.querySelectorAll('[data-study-room]').forEach(room => {
      const sera = room.querySelector('[data-rm-sera]');
      const bub  = room.querySelector('[data-rm-bubble]');
      if (sera) {
        sera.style.transitionDuration = dur;
        sera.style.left = `${rs.x}%`;
        sera.style.top = `${rs.y}%`;
        sera.style.zIndex = String(Math.round(rs.y * 10));
        sera.style.setProperty('--rm-scale', scale);
        sera.className = `rm-actor rm-sera is-${rs.action}`;
        const f = sera.querySelector('.rm-flip');
        if (f) f.style.transform = `scaleX(${rs.face})`;
        const img = sera.querySelector('.rm-sera-img');
        if (img && img.getAttribute('src') !== seraSrc) img.setAttribute('src', seraSrc);
        const fx = sera.querySelector('[data-rm-fx]');
        if (fx) {
          if (rs.fxIcon) {
            const fxSrc = `img/study/fx/${rs.fxIcon}.png`;
            if (fx.getAttribute('src') !== fxSrc) fx.setAttribute('src', fxSrc);
            fx.hidden = false;
          } else {
            fx.hidden = true;
          }
        }
      }
      if (bub) {
        bub.textContent = rs.bubble || '';
        bub.hidden = !rs.bubble;
        bub.classList.toggle('is-left', rs.x < 34);
        bub.classList.toggle('is-right', rs.x > 66);
      }
    });
    this._studyApplyPetDOM('p0', 0);
    this._studyApplyPetDOM('p1', 0);
    document.querySelectorAll('[data-rm-expr-img]').forEach(img => { img.src = exprSrc; });
    document.querySelectorAll('[data-rm-who]').forEach(w => { w.textContent = rs.dialogWho || hero.name; });
    document.querySelectorAll('[data-rm-dialog-txt]').forEach(elT => { elT.textContent = rs.dialogTxt || rs.bubble || ''; });
    document.querySelectorAll('[data-rm-go]').forEach(b => {
      const on = b.getAttribute('data-rm-go') === rs.spot;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  },

  /** BFS Waypoint 다단계 경로 이동 (길이 있는 배경은 반드시 길을 따라 걷는다!) */
  _roomWalkToPoint(destPt, onArrive, manual) {
    const rs = this._roomState;
    const actual = this._studyRoomThemeActual();
    const nav = this._roomNavOf(actual);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    clearTimeout(rs.walkTimer);

    let steps = [{ x: destPt.x, y: destPt.y }];
    if (Array.isArray(nav.waypoints) && nav.waypoints.length) {
      const startWp = this._roomNearestWaypoint(rs.x, rs.y, nav);
      const goalWp = destPt.wpId
        ? nav.waypoints.find(w => w.id === destPt.wpId) || this._roomNearestWaypoint(destPt.x, destPt.y, nav)
        : this._roomNearestWaypoint(destPt.x, destPt.y, nav);
      if (startWp && goalWp) {
        const path = this._roomFindPath(startWp.id, goalWp.id, nav);
        if (path.length > 1) {
          steps = path.slice(1).map(n => ({ x: n.x, y: n.y, swim: !!n.swim }));
        }
        if (nav.movementMode === 'hybrid' && !destPt.wpId && Math.hypot(destPt.x - goalWp.x, destPt.y - goalWp.y) > 4) {
          steps.push({ x: destPt.x, y: destPt.y });
        }
      }
    }

    const walkNext = idx => {
      if (idx >= steps.length) { onArrive(); return; }
      const leg = steps[idx];
      const dist = Math.hypot(leg.x - rs.x, leg.y - rs.y);
      const durMs = (reduce || dist < 2) ? 0 : Math.max(460, Math.min(1800, Math.round(dist * 36)));
      rs.face = leg.x < rs.x ? -1 : 1;
      if (leg.swim && actual === 'pool') {
        rs.actMode = { scene: 'pool', slot: 'a' };
        rs.actFrame = (idx % 2) + 1;
        rs.action = 'special';
        rs.fxIcon = 'splash';
      } else {
        rs.actMode = null;
        rs.action = (leg.y < rs.y - 4) ? 'back' : 'walk';
      }
      rs.x = leg.x; rs.y = leg.y;
      if (idx === 0 && manual) rs.bubble = '길을 따라 총총 걸어가는 중…';
      this._studyRoomApplyDOM(durMs);
      if (durMs === 0) { walkNext(idx + 1); return; }
      rs.walkTimer = setTimeout(() => walkNext(idx + 1), durMs + 25);
    };
    walkNext(0);
  },

  studyRoomGo(spotId, manual, customPt) {
    const target = this._ROOM_SPOTS[spotId];
    if (!target) return;
    const rs = this._roomState;
    clearTimeout(rs.walkTimer);
    clearTimeout(rs.autoTimer);
    clearInterval(rs.actTimer);
    rs.autoTimer = null;
    rs.actTimer = null;
    rs.actMode = null;

    const actual = this._studyRoomThemeActual();
    const rawPt = customPt || target;
    const pt = this._roomClampFloor(rawPt.x, rawPt.y, actual);
    rs.spot = spotId;
    rs.seq += 1;

    const bgLine = this._roomPickBgSpeech(actual, 'roam_idle');
    const nextLine = bgLine
      ? { expr: 'smile', text: bgLine.text, fx: bgLine.fx || '' }
      : { ...this._roomPickLine(spotId, this._studyStats()), fx: spotId === 'desk' ? 'idea' : spotId === 'bookshelf' ? 'sparkle' : spotId === 'center' ? 'heart' : '' };

    this._roomWalkToPoint(pt, () => {
      rs.face = target.face;
      rs.action = target.action;
      rs.expr = nextLine.expr || 'smile';
      rs.bubble = nextLine.text;
      rs.dialogWho = '';
      rs.dialogTxt = '';
      rs.fxIcon = nextLine.fx || '';
      if (spotId === 'center') { rs.p0.action = 'pet'; rs.p1.action = 'pet'; }
      this._studyRoomApplyDOM(0);
      rs.autoTimer = setTimeout(() => this._studyRoomAutoStep(), manual ? 8500 : 6200);
    }, manual);
  },

  /* ── 탭 2 [일러스트] 3종 수채화 스냅샷(밤 서재 · 공원 희귀 이벤트 · 하윤과 루멘) & 세라 6표정 앨범 ── */
  _studyCurrentScene(st) {
    const pick = this._studyScenePick || 'night';
    const boriName = this._studyPetDisplayName('shiba');
    const noxName  = this._studyPetDisplayName('bcat');
    const lumenName = this._studyPetDisplayName('fox');

    if (pick === 'classroom') {
      const base = this._STUDY_SCENES.classroom;
      return {
        ...base, petName: noxName,
        lines: [
          { who: '세라', text: '오후 햇살이 드는 교실 창가 자리에서 오늘 배운 내용을 정리하고 있어요.' },
          { who: '세라', text: st.entries > 0 ? `지금까지 쌓인 ${st.entries}개 표제어가 차곡차곡 노트에 이어지고 있어요.` : '만년필로 첫 줄을 적을 때가 제일 설레요.' },
          { who: '세라', text: '방과 후 빈 교실은 조용해서 나만의 백과사전을 정리하기 딱 좋아요.' },
        ],
      };
    }

    if (pick === 'cinema') {
      const base = this._STUDY_SCENES.cinema;
      return {
        ...base, petName: noxName,
        lines: [
          { who: '세라', text: '공부 쉬어 가는 저녁, 녹스랑 소극장에 영화 보러 왔어요! 팝콘 냄새 좋죠?' },
          { who: noxName, text: '골골… 불 꺼지면 영화에 집중해. 팝콘은 한 알만 나눠 줘.' },
          { who: '세라', text: '재미있게 본 영화나 전시가 있으면 작품 감상에 한 줄 꼭 남겨 두세요!' },
        ],
      };
    }

    if (pick === 'lina_obs') {
      const base = this._STUDY_SCENES.lina_obs;
      const owlName = this._studyPetDisplayName('owl');
      return {
        ...base, petName: owlName,
        lines: [
          { who: '리나', text: '별빛 천문대 서재에 오신 걸 환영해요! 오늘 밤은 별자리가 유난히 선명해요.' },
          { who: owlName, text: '호오… 리나가 혼천의를 돌릴 때마다 새로운 호기심이 피어나네요.' },
          { who: '리나', text: '과학이랑 공학 이야기가 궁금할 땐 언제든 저랑 미네르바를 불러 주세요!' },
        ],
      };
    }

    if (pick === 'park_evt') {
      const base = this._STUDY_SCENES.park_evt;
      const lines = [
        { who: '낯선 대학생', text: '저, 저기요… 혹시 아까부터 너무 분위기 있으셔서… 연락처 여쭤봐도 될까요?' },
        { who: '세라', text: '어, 저기요!! 저는 오늘 아카이브 정리하러 가야 해서요!! (볼이 새빨개짐)' },
        { who: boriName, text: '킁! 누구냐 멍! 세라한테 함부로 다가오지 마라 멍!' },
        { who: '세라', text: `${boriName}${this._studyJosa(boriName, '야', '아')}, 진정해… 어휴, 산책 나왔다가 심장 떨어질 뻔했네!` },
      ];
      return { ...base, lines, petName: boriName };
    }

    if (pick === 'hayoon') {
      const base = this._STUDY_SCENES.hayoon;
      const lines = [
        { who: '하윤', text: '비 오는 해안 마을을 지나가는 기차 안이에요. 창밖 풍경이 꼭 수채화 같죠?' },
        { who: lumenName, text: '나침반 바늘이 바다 쪽을 가리켜! 다음 역에 내리면 분명 멋진 이야기가 있을 거야!' },
        { who: '하윤', text: st.countries > 0 ? `지금까지 모인 ${st.countries}개 나라의 기억처럼, 오늘 여행도 수첩에 꾹꾹 담아 둘게요.` : '오늘 떠난 작은 여행 한 장면을 만년필로 천천히 적어 두고 있어요.' },
        { who: '하윤', text: '세라의 서재도 좋지만, 가끔은 저랑 같이 기차 타고 바람 쐬러 나와요!' },
      ];
      return { ...base, lines, petName: lumenName };
    }

    const base = st.relics.length >= 1
      ? this._STUDY_SCENES.celebrate
      : (st.diaries >= 2 && st.entries <= 2)
        ? this._STUDY_SCENES.travel
        : (st.books >= 1)
          ? this._STUDY_SCENES.reading
          : this._STUDY_SCENES.night;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const lines = [
      { who: '세라', text: st.mine > 0 ? `남겨 주신 내 문장 ${st.mine}줄을 천천히 수첩에 옮겨 적고 있어요.` : '오늘 읽은 이야기를 만년필로 차분히 정리하고 있어요.' },
      { who: noxName, text: isDark ? '밤이 깊었네. 오늘 한 줄만 더 남기고 같이 쉴까?' : '램프 켜 두고 기다렸어. 오늘은 어떤 이야기를 펼쳐 볼까?' },
      { who: '세라', text: st.entries > 0 ? `벌써 백과사전에 ${st.entries}개의 이야기가 차곡차곡 모였네요.` : '첫 페이지를 열 때의 두근거림이 제일 좋아요.' },
      { who: noxName, text: st.diaries > 0 ? `벽에 걸어 둔 하루 기록이 ${st.diaries}장이야. 제법 근사한 서재가 됐네.` : '가끔은 공부 쉬어 가며 오늘 하루 일기만 살짝 남겨도 좋아.' },
      { who: '세라', text: '서두르지 않아도 괜찮아요. 매일 조금씩 쌓인 문장은 오래 남으니까요.' },
    ];
    return { ...base, lines, petName: noxName };
  },

  studySetScene(id) {
    if (!this._SCENE_PICKS.some(s => s.id === id)) return;
    this._studyScenePick = id;
    this._sceneTapIdx = 0;
    const st = this._studyStats();
    const sc = this._studyCurrentScene(st);
    const wrap = el('stDioramaWrap');
    if (wrap) wrap.innerHTML = this._studyDioramaHTML(st, true);
    const first = sc.lines[0];
    this._studySetSceneSay(first.who, first.text, el('stDioramaBtn'));
    document.querySelectorAll('[data-scene-pick]').forEach(b => {
      const on = b.getAttribute('data-scene-pick') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  },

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
    const fxHtml = sc.is43
      ? `<div class="st-diorama__fx is-soft" aria-hidden="true">${motes}</div>`
      : `<div class="st-diorama__fx" aria-hidden="true">
          <span class="st-fx-lamp"></span>
          <span class="st-fx-candle st-fx-candle--r"></span>
          <span class="st-fx-candle st-fx-candle--l"></span>
          ${motes}
        </div>`;
    const inner = `
      <div class="st-diorama__media">
        ${media}
        ${fxHtml}
        <span class="st-diorama__badge"><i class="st-diorama__dot" aria-hidden="true"></i>${e(sc.who || '세라')} · ${e(sc.status)}</span>
      </div>`;

    const cls = `st-diorama${sc.is43 ? ' is-scene-43' : ''}${interactive ? ' is-interactive' : ''}`;
    if (interactive) {
      return `<button type="button" class="${cls}" id="stDioramaBtn" onclick="Mob.studySceneTap(this)" aria-label="${e(sc.who || '세라')}와 ${e(sc.petName)}에게 말 걸기">${inner}</button>`;
    }
    return `<div class="${cls}">${inner}</div>`;
  },

  studySceneTap(btn) {
    const box = btn || el('stDioramaBtn');
    const sc = this._studyCurrentScene(this._studyStats());
    this._sceneTapIdx = (this._sceneTapIdx + 1) % sc.lines.length;
    const cur = sc.lines[this._sceneTapIdx];
    this._studySetSceneSay(cur.who, cur.text, box);
  },

  studyExprTap(exprId) {
    const ex = this._SERA_EXPRS.find(x => x.id === exprId);
    if (!ex) return;
    this._studySetSceneSay(`세라 · ${ex.label}`, ex.line, el('stDioramaBtn'));
    document.querySelectorAll('[data-expr-card]').forEach(b => {
      const on = b.getAttribute('data-expr-card') === exprId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  },

  _studySetSceneSay(who, text, box) {
    const whoEl = el('stSceneWho');
    const txtEl = el('stSceneTxt');
    const sayBox = el('stSceneSay');
    if (whoEl) whoEl.textContent = who;
    if (txtEl) txtEl.textContent = text;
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

  /* ── 미니 방 내장: 3지선다 일상 톡 · 5등신 홍조 스탠딩 · 컴팩트 집중 타이머 ── */
  async _tcLoadDatapack() {
    if (this._tcDatapack) return this._tcDatapack;
    if (!this._tcDatapackPromise) {
      this._tcDatapackPromise = fetch('/data/sj_archive_track_c_master_datapack.json', { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .then(dp => { this._tcDatapack = dp; return dp; })
        .catch(err => { this._tcDatapackPromise = null; throw err; });
    }
    return this._tcDatapackPromise;
  },

  _tcStandingTheme(heroId, outfitId, roomId) {
    const h = this._studyHeroMeta(heroId);
    const o = outfitId || this._studyOutfitId();
    const r = roomId || this._studyRoomThemeActual();
    if (['office', 'hc_office', 'shirt'].includes(o)) return 'office';
    if (['sports', 'croptee'].includes(o)) return 'sporty';
    if (['beach', 'hc_bikini', 'hc_silk'].includes(o)) return 'spa';
    if (['homewear', 'slip'].includes(o)) return h.gender === 'f' ? 'homewear' : 'study';
    return r === 'tc_coworking' ? 'office' : 'study';
  },

  _tcStandingUrl(heroId, frameKey) {
    const tcId = this._TC_HERO_MAP[heroId] || 'sera';
    const th = this._tcStandingTheme(heroId);
    const fk = ['idle_prop', 'greet_wave', 'blush_reaction'].includes(frameKey) ? frameKey : 'idle_prop';
    return `assets/sliced/characters/${tcId}/${th}/standing/${fk}.webp`;
  },

  _tcFormatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  },

  _studyFocusBarHTML() {
    const f = this._focusState;
    const e = s => this._hmEsc(s);
    if (!f.active) return '';
    return `<div class="rm-focus-bar__left">
        <span class="rm-focus-badge${f.running ? ' is-live' : ''}">${f.running ? '집중 중' : '일시정지'}</span>
        <strong class="rm-focus-clock">${this._tcFormatClock(f.remainingSec)}</strong>
        ${f.buffLabel ? `<span class="rm-focus-buff">${e(f.buffLabel)}</span>` : ''}
      </div>
      <div class="rm-focus-bar__acts">
        <button type="button" class="rm-focus-btn" onclick="Mob.studyFocusToggle()">${f.running ? '일시정지' : '계속'}</button>
        <button type="button" class="rm-focus-btn is-accent" onclick="Mob.studyOpenBreakTalk()">일상 톡</button>
        <button type="button" class="rm-focus-btn" onclick="Mob.studyFocusStop()">종료</button>
      </div>`;
  },

  _studySyncFocusBar() {
    const bar = el('stFocusBar');
    if (!bar) return;
    bar.hidden = !this._focusState.active;
    bar.innerHTML = this._studyFocusBarHTML();
  },

  studyStartFocus(min = 25) {
    const f = this._focusState;
    clearInterval(f.timer);
    f.durationMin = min === 50 ? 50 : 25;
    f.remainingSec = f.durationMin * 60;
    f.active = true;
    f.running = true;
    this._studySyncFocusBar();
    f.timer = setInterval(() => {
      if (!f.running) return;
      f.remainingSec -= 1;
      if (f.remainingSec <= 0) {
        f.remainingSec = 0;
        f.running = false;
        clearInterval(f.timer);
        f.timer = null;
        this._studySyncFocusBar();
        this.studyOpenBreakTalk();
        return;
      }
      this._studySyncFocusBar();
    }, 1000);
  },

  studyFocusToggle() {
    const f = this._focusState;
    if (!f.active) return;
    if (f.running) {
      f.running = false;
      clearInterval(f.timer);
      f.timer = null;
    } else {
      f.running = true;
      f.timer = setInterval(() => {
        if (!f.running) return;
        f.remainingSec -= 1;
        if (f.remainingSec <= 0) {
          f.remainingSec = 0;
          f.running = false;
          clearInterval(f.timer);
          f.timer = null;
          this._studySyncFocusBar();
          this.studyOpenBreakTalk();
          return;
        }
        this._studySyncFocusBar();
      }, 1000);
    }
    this._studySyncFocusBar();
  },

  studyFocusStop() {
    const f = this._focusState;
    clearInterval(f.timer);
    f.timer = null;
    f.running = false;
    f.active = false;
    f.remainingSec = f.durationMin * 60;
    this._studySyncFocusBar();
  },

  async studyOpenBreakTalk() {
    let dp;
    try {
      dp = await this._tcLoadDatapack();
    } catch {
      if (typeof toast === 'function') toast('일상 톡 데이터를 불러오지 못했어요.');
      return;
    }
    const heroId = this._studyHeroId();
    const hero = this._studyHeroMeta(heroId);
    const tcId = this._TC_HERO_MAP[heroId] || 'sera';
    const actual = this._studyRoomThemeActual();
    const roomMeta = this._ROOM_THEMES.find(t => t.id === actual);
    const fallbackSceneMap = {
      paris: 'travel_paris_seine',
      gyeongbok: 'travel_seoul_hangang',
      kyoto: 'travel_tokyo_tower',
      venice: 'travel_rome_piazza',
      cafe: 'coworking_lounge',
      rainy_cafe: 'coworking_lounge',
    };
    const sceneId = roomMeta?.tcSceneId || fallbackSceneMap[actual] || '';
    const scene = dp.scenes.find(s => s.scene_id === sceneId) || null;

    let pool = [];
    if (scene && Array.isArray(scene.break_talks)) {
      const matched = scene.break_talks.filter(bt => Array.isArray(bt.cast_pool) && bt.cast_pool.includes(tcId));
      pool = matched.length ? matched : scene.break_talks;
    } else {
      const all = dp.scenes.flatMap(s => (s.break_talks || []).map(bt => ({ ...bt, _sceneName: s.name_ko })));
      const matched = all.filter(bt => Array.isArray(bt.cast_pool) && bt.cast_pool.includes(tcId));
      pool = matched.length ? matched : all;
    }
    if (!pool.length) return;

    const talk = pool[this._breakTalkIdx % pool.length];
    this._breakTalkIdx += 1;
    this._activeBreakTalk = talk;

    const e = s => this._hmEsc(s);
    const tcTheme = this._tcStandingTheme(heroId);
    const themeLbl = this._TC_THEME_LABELS[tcTheme] || tcTheme;
    const standingUrl = this._tcStandingUrl(heroId, 'idle_prop');
    const placeLbl = roomMeta?.label || talk._sceneName || '나의 작은 서재';

    let modal = el('lsBreakModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lsBreakModal';
      modal.className = 'ls-modal';
      document.body.appendChild(modal);
    }

    const choiceBtns = (talk.choices || []).map(ch => `
      <button type="button" class="ls-choice-btn${ch.slot === 3 ? ' is-hold' : ''}" data-ls-slot="${ch.slot}" onclick="Mob.studyBreakPick(${ch.slot})">
        <span class="ls-choice-num">${ch.slot}</span>
        <span class="ls-choice-txt">${e(ch.label)}</span>
      </button>`).join('');

    modal.innerHTML = `
      <div class="ls-modal__back" onclick="Mob.studyBreakClose()"></div>
      <div class="ls-modal__panel" role="dialog" aria-modal="true" aria-label="일상 톡 잠깐 쉬기">
        <div class="ls-modal__head">
          <div class="ls-modal__meta">
            <span class="ls-modal__kicker">일상 톡 · ${e(placeLbl)}</span>
            <h4 class="ls-modal__title">${e(talk.title)}</h4>
          </div>
          <button type="button" class="ls-modal__close" onclick="Mob.studyBreakClose()" aria-label="닫기">닫기</button>
        </div>

        <div class="ls-talk-body">
          <div class="ls-standing-stage" id="lsStandingStage">
            <img id="lsStandingImg" class="ls-standing-img" src="${e(standingUrl)}" alt="${e(hero.name)} 5등신 스탠딩" decoding="async"/>
            <span class="ls-standing-tag">${e(hero.name)} · ${e(themeLbl)}</span>
          </div>

          <div class="ls-talk-content">
            <p class="ls-talk-msg" id="lsTalkMsg">${e(talk.message)}</p>
            <div class="ls-choices" id="lsChoiceList">${choiceBtns}</div>
            <div class="ls-reply-box" id="lsReplyBox" hidden>
              <p class="ls-reply-reward" id="lsReplyReward"></p>
              <p class="ls-reply-text" id="lsReplyText"></p>
              <div class="ls-reply-cta">
                <button type="button" class="ls-btn is-primary is-wide" id="lsStartNextFocusBtn" onclick="Mob.studyBreakStartFocus()">
                  다음 ${this._focusState.durationMin}분 집중 시작
                </button>
                <button type="button" class="ls-btn" onclick="Mob.studyBreakClose()">미니 방으로</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
  },

  studyBreakPick(slot) {
    const modal = el('lsBreakModal');
    const talk = this._activeBreakTalk;
    if (!modal || !talk) return;
    const choice = (talk.choices || []).find(c => c.slot === slot);
    if (!choice) return;

    const heroId = this._studyHeroId();
    const standingStage = el('lsStandingStage');
    const standingImg = el('lsStandingImg');
    const choiceList = el('lsChoiceList');
    const replyBox = el('lsReplyBox');
    const replyReward = el('lsReplyReward');
    const replyText = el('lsReplyText');

    if (choiceList) choiceList.hidden = true;
    if (replyBox) replyBox.hidden = false;

    const rs = this._roomState;
    if (slot === 3) {
      if (standingImg) {
        standingImg.src = this._tcStandingUrl(heroId, 'blush_reaction');
        standingImg.dataset.frame = 'blush_reaction';
      }
      standingStage?.classList.add('is-blush');
      const reply = choice.blush_reply || '알았어, 딱 한 세션만 더 같이 집중해 줄게!';
      if (replyReward) replyReward.textContent = '홍조 리액션 · 같이 집중 모드';
      if (replyText) replyText.textContent = reply;
      /* 미니 방 주인공의 말풍선과 표정도 즉시 연동 */
      rs.seq += 1;
      rs.bubble = reply;
      rs.dialogWho = '';
      rs.dialogTxt = '';
      rs.fxIcon = 'heart';
      rs.expr = 'shy';
      this._studyRoomApplyDOM(0);
    } else if (slot === 1) {
      if (standingImg) {
        standingImg.src = this._tcStandingUrl(heroId, 'greet_wave');
        standingImg.dataset.frame = 'greet_wave';
      }
      standingStage?.classList.remove('is-blush');
      const suv = choice.souvenir || '오늘의 작은 기념품';
      try {
        const list = JSON.parse(localStorage.getItem('ls-souvenirs') || '[]');
        if (Array.isArray(list) && !list.includes(suv)) {
          list.push(suv);
          localStorage.setItem('ls-souvenirs', JSON.stringify(list.slice(-20)));
        }
      } catch {}
      const reply = '고마워! 잠깐 바람 쐬고 올 테니 돌아오면 바로 다음 기록 이어 가자.';
      if (replyReward) replyReward.textContent = `기념품 획득 · ${suv}`;
      if (replyText) replyText.textContent = reply;
      rs.seq += 1;
      rs.bubble = reply;
      rs.fxIcon = 'sparkle';
      rs.expr = 'smile';
      this._studyRoomApplyDOM(0);
    } else {
      if (standingImg) {
        standingImg.src = this._tcStandingUrl(heroId, 'greet_wave');
        standingImg.dataset.frame = 'greet_wave';
      }
      standingStage?.classList.remove('is-blush');
      this._focusState.buffLabel = '집중 버프 +15%';
      this._studySyncFocusBar();
      const reply = '맞아, 지금 흐름 끊기기 전에 한 번 더 정리하는 게 낫겠어. 같이 가 보자!';
      if (replyReward) replyReward.textContent = '다음 세션 집중 버프 +15% 적용';
      if (replyText) replyText.textContent = reply;
      rs.seq += 1;
      rs.bubble = reply;
      rs.fxIcon = 'idea';
      rs.expr = 'focus';
      this._studyRoomApplyDOM(0);
    }
  },

  studyBreakStartFocus() {
    this.studyBreakClose();
    this.studyStartFocus(this._focusState.durationMin || 25);
    const rs = this._roomState;
    rs.seq += 1;
    rs.action = 'study';
    rs.fxIcon = 'idea';
    rs.expr = 'focus';
    this._studyRoomApplyDOM(0);
    if (typeof toast === 'function') toast(`${this._focusState.durationMin}분 집중 타이머를 시작했어요.`);
  },

  studyBreakClose() {
    const modal = el('lsBreakModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; }, 180);
  },

  studySwitchTab(tab) {
    const valid = ['room', 'scene', 'pet'];
    this._studySheetTab = valid.includes(tab) ? tab : 'room';
    const pRoom   = el('stTabRoom');
    const pScene  = el('stTabScene');
    const pPet    = el('stTabPet');
    if (pRoom)   pRoom.hidden   = this._studySheetTab !== 'room';
    if (pScene)  pScene.hidden  = this._studySheetTab !== 'scene';
    if (pPet)    pPet.hidden    = this._studySheetTab !== 'pet';
    document.querySelectorAll('[data-st-tab]').forEach(b => {
      const on = b.getAttribute('data-st-tab') === this._studySheetTab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (this._studySheetTab === 'room') {
      this._studyRoomEnsure();
      this._studySyncFocusBar();
    }
  },

  /* ── 홈 > 나의 기록 맨 위 카드 HTML ── */
  _studyCardHTML() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const roomPets = this._studyRoomPets();
    const petChip = roomPets.map(id => this._studyPetDisplayName(id)).join(' · ');
    const chips = [
      petChip ? `${petChip}${this._studyJosa(this._studyPetDisplayName(roomPets.at(-1)), '과', '와')} 함께` : '',
      st.entries ? `표제어 ${st.entries}` : '',
      st.mine ? `내 언어 ${st.mine}` : '',
      st.books ? `작품 ${st.books}` : '',
      st.diaries ? `일기 ${st.diaries}` : '',
      st.relics.length ? `보물 ${st.relics.length}` : '',
    ].filter(Boolean);
    const hero = this._studyHeroMeta();
    const g = this._studyGrowth();
    setTimeout(() => this._studyRoomEnsure(), 50);
    return `<section class="hm-study" id="hmStudySlot">
      <button type="button" class="hm-study__card" onclick="Mob.studyInspect()">
        <div class="hm-study__head">
          <span class="ency-cover__kicker">나의 작은 서재</span>
          <span class="hm-study__hint">서재 들여다보기 ›</span>
        </div>
        ${this._studyMiniRoomHTML(st, false)}
        ${this._studyPortraitBarHTML(true)}
        <p class="hm-study__title">${e(p.title)}</p>
        <p class="hm-study__sub">${e(p.sub)}</p>
        ${chips.length ? `<p class="hm-study__chips">${e(chips.join(' · '))}</p>` : ''}
      </button>
      ${this._studyCompanionCardHTML(g, hero)}
    </section>`;
  },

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
    if (!state.lifeItems || !state.lifeItems.length) {
      tasks.push(fetchJSON('/api/items/life', {}, 15000)
        .then(d => { if (Array.isArray(d?.items)) state.lifeItems = d.items; }).catch(() => {}));
    }
    if (!tasks.length) return;
    await Promise.all(tasks);
    const slot = el('hmStudySlot');
    if (slot) slot.outerHTML = this._studyCardHTML();
  },

  /* ── 서재 들여다보기 시트 (3탭 모두 수채화 화풍 100% 통일) ── */
  studyInspect() {
    const e = s => this._hmEsc(s);
    const st = this._studyStats();
    const p = this._studyPersona(st);
    const cur = this._studyCompanion();
    const curMeta = this._studyPetMeta(cur);
    const dispName = this._studyPetDisplayName(cur);
    const customName = this._studyPetName(cur);
    const roomPets = this._studyRoomPets();
    const inRoom = roomPets.includes(cur);

    const picks = this._COMPANIONS.map(c => {
      const on = c.id === cur;
      const nm = this._studyPetDisplayName(c.id);
      const isHere = roomPets.includes(c.id);
      return `<button type="button" class="st-pet-pick${on ? ' is-on' : ''}" data-pet-kind="${c.id}" aria-pressed="${on}" onclick="Mob.studySetCompanion('${c.id}')">
        <img class="st-pet-pick__img" src="${c.img}" alt="${e(nm)}" decoding="async"/>
        <span class="st-pet-pick__name">${e(nm)}</span>
        <span class="st-pet-pick__in"${isHere ? '' : ' hidden'}>방에 있음</span>
      </button>`;
    }).join('');

    const exprCards = this._SERA_EXPRS.map(ex => `
      <button type="button" class="st-expr-card" data-expr-card="${ex.id}" aria-pressed="false" onclick="Mob.studyExprTap('${ex.id}')">
        <img src="img/study/sera_expr_${ex.id}.jpg" alt="세라 ${e(ex.label)}" decoding="async"/>
        <span>${e(ex.label)}</span>
      </button>`).join('');

    const rows = [
      { name: '선반의 책', desc: st.bookCount ? `읽은 작품 ${st.books}편과 백과사전 ${st.entries}개 항목으로 ${st.bookCount}권이 꽂혀 있어요.` : '지식을 읽거나 작품 감상을 남기면 책이 한 권씩 꽂혀요.' },
      { name: '책상 위 램프', desc: st.lampOn ? `내 문장 ${st.mine}줄과 기록 덕분에 서재에 따뜻한 불이 켜져 있어요.` : '오늘의 일기나 내 생각을 한 줄 남기면 램프에 불이 켜져요.' },
      { name: '벽면 엽서', desc: st.diaries ? `일기 ${st.diaries}장${st.countries ? ` · 다녀온 나라 ${st.countries}곳` : ''}이 벽에 걸려 있어요.` : '오늘의 한 페이지를 남기면 벽에 엽서가 하나씩 걸려요.' },
      { name: '선반의 보물', desc: st.relics.length ? st.relics.map(r => r.name).join(', ') + '이 놓여 있어요.' : '지식 지도에서 길 하나를 끝까지 걸으면 첫 보물이 올라와요.' },
    ];

    const sc = this._studyCurrentScene(st);
    const firstLine = sc.lines[this._sceneTapIdx % sc.lines.length];
    const tab = ['room', 'scene', 'pet'].includes(this._studySheetTab) ? this._studySheetTab : 'room';
    this._studySheetTab = tab;
    const themePref = this._studyRoomThemePref();
    const themeBtns = this._ROOM_THEMES.map(t =>
      `<button type="button" class="rm-theme-chip${themePref === t.id ? ' is-on' : ''}" data-rm-theme-btn="${t.id}" aria-pressed="${themePref === t.id}" onclick="Mob.studySetRoomTheme('${t.id}')">${e(t.label)}</button>`
    ).join('');
    const curHero = this._studyHeroId();
    const heroBtns = this._HEROES.map(h =>
      `<button type="button" class="rm-hero-chip${curHero === h.id ? ' is-on' : ''}" data-hero-pick="${h.id}" aria-pressed="${curHero === h.id}" onclick="Mob.studySetHero('${h.id}')">
        <img src="${h.avatar}" alt="${e(h.name)}" decoding="async"/>
        <span>${e(h.name)}</span>
      </button>`
    ).join('');
    const curOutfit = this._studyOutfitId();
    const outfitBtns = this._outfitsForHero(curHero).map(o =>
      `<button type="button" class="rm-outfit-chip${curOutfit === o.id ? ' is-on' : ''}" data-outfit-pick="${o.id}" aria-pressed="${curOutfit === o.id}" onclick="Mob.studySetOutfit('${o.id}')">${e(o.label)}</button>`
    ).join('');
    const scenePick = this._studyScenePick || 'night';
    const sceneBtns = this._SCENE_PICKS.map(sp =>
      `<button type="button" class="st-scene-chip${scenePick === sp.id ? ' is-on' : ''}" data-scene-pick="${sp.id}" aria-pressed="${scenePick === sp.id}" onclick="Mob.studySetScene('${sp.id}')">${e(sp.label)}</button>`
    ).join('');
    const roomBtns = this._roomActionBtnsHTML();
    const gInspect = this._studyGrowth();
    const cgInspect = gInspect && this._growth ? this._growth.companionGrowth(gInspect, this._studyHeroMeta(curHero)) : null;
    const growthBannerHtml = cgInspect
      ? `<button type="button" class="st-gr-bar" id="stRoomGrowthBanner" onclick="Mob.studyOpenGrowthSheet(true)">
          <div class="st-gr-bar__txt">
            <b>${e(cgInspect.partnerTitle)}</b>
            <small>${e(cgInspect.headline)}</small>
          </div>
          <span class="st-gr-bar__cta">일지 ›</span>
        </button>`
      : '';

    this._dySheet(`
      <p class="ency-cover__kicker">나의 작은 서재</p>
      <h3 class="dy-title">${e(p.title)}</h3>
      <p class="dy-next">${e(p.sub)}</p>

      <div class="st-tabs" role="tablist" aria-label="서재 보기 전환">
        <button type="button" class="st-tab${tab === 'room' ? ' is-on' : ''}" role="tab" data-st-tab="room" aria-selected="${tab === 'room'}" onclick="Mob.studySwitchTab('room')">미니 방</button>
        <button type="button" class="st-tab${tab === 'scene' ? ' is-on' : ''}" role="tab" data-st-tab="scene" aria-selected="${tab === 'scene'}" onclick="Mob.studySwitchTab('scene')">일러스트</button>
        <button type="button" class="st-tab${tab === 'pet' ? ' is-on' : ''}" role="tab" data-st-tab="pet" aria-selected="${tab === 'pet'}" onclick="Mob.studySwitchTab('pet')">동반자</button>
      </div>

      <!-- 탭 1: 넓은 4:3 프메3 수채화 미니 방 + 낮↔밤/노을 7개 글로벌 공간 + 3지선다 일상 톡 + 컴팩트 집중 타이머 -->
      <div id="stTabRoom"${tab !== 'room' ? ' hidden' : ''}>
        <div class="rm-heroes" role="radiogroup" aria-label="서재 캐릭터 고르기">${heroBtns}</div>
        <div class="rm-outfits" id="rmOutfitsRail" role="radiogroup" aria-label="옷장 의상 갈아입기"><span class="rm-rail-lbl">옷장</span>${outfitBtns}</div>
        <div class="rm-themes" role="radiogroup" aria-label="서재 공간 바꾸기"><span class="rm-rail-lbl">공간</span>${themeBtns}</div>
        ${this._studyMiniRoomHTML(st, true)}
        ${growthBannerHtml}
        ${this._studyPortraitBarHTML(false)}
        <div class="rm-focus-bar" id="stFocusBar"${this._focusState.active ? '' : ' hidden'}>${this._studyFocusBarHTML()}</div>
        <div class="rm-acts" id="rmActsRail" role="group" aria-label="캐릭터 행동 고르기">${roomBtns}</div>
        <ul class="st-list">${rows.map(r => `<li><b>${e(r.name)}</b><span>${e(r.desc)}</span></li>`).join('')}</ul>
      </div>

      <!-- 탭 2: 1인칭 일러스트 앨범(5인 × 9~10테마 47장) + 일상 장면 -->
      <div id="stTabScene"${tab !== 'scene' ? ' hidden' : ''}>
        ${this._studyCgPaneHTML(st, sceneBtns, firstLine, exprCards, rows)}
      </div>

      <!-- 탭 3: 공식 수채화 수호 펫 5종 도감 · 쓰다듬기 · 이름 짓기 · 미니 방 초대 -->
      <div id="stTabPet"${tab !== 'pet' ? ' hidden' : ''}>
        <div class="st-stage">
          <button type="button" class="st-stage__pet is-art" id="stPetStageBtn" onclick="Mob.studyPetTap(this)" aria-label="수호 펫 쓰다듬기">
            <span class="st-stage__halo" aria-hidden="true"></span>
            <span class="st-stage__hearts" aria-hidden="true"><i>♥</i><i>✦</i><i>♥</i></span>
            <img class="st-stage__img" id="stPetArtImg" src="${curMeta.img}" alt="${e(dispName)} 수채화 일러스트" decoding="async"/>
            <span class="st-stage__shadow" aria-hidden="true"></span>
          </button>
          <div class="st-name-bar" id="stNameBar">
            <span class="st-name-tag" id="stPetNameLbl">${e(dispName)}</span>
            <button type="button" class="st-name-edit" onclick="Mob.studyToggleNameEdit(true)">
              <i class="ti ti-pencil" aria-hidden="true"></i>
              <span id="stPetNameAct">${customName ? '이름 바꾸기' : '이름 지어주기'}</span>
            </button>
          </div>
          <form class="st-name-form" id="stNameForm" onsubmit="Mob.studySaveName(event)" hidden>
            <input type="text" id="stNameInput" class="st-name-input" maxlength="12" value="${e(customName)}" placeholder="예: 녹스, 보리, 별이" aria-label="수호 펫 이름"/>
            <button type="submit" class="st-name-save">저장</button>
            <button type="button" class="st-name-cancel" onclick="Mob.studyToggleNameEdit(false)" aria-label="취소"><i class="ti ti-x"></i></button>
          </form>
          <p class="st-stage__say" id="stPetSay" aria-live="polite">${e(this._studyIdleHint(cur))}</p>
          <button type="button" class="st-room-toggle${inRoom ? ' is-on' : ''}" id="stRoomPetToggle" aria-pressed="${inRoom}" onclick="Mob.studyToggleRoomPet(Mob._studyCompanion())">
            ${inRoom ? '미니 방에서 함께 산책 중 ✓' : '미니 방에 함께 두기'}
          </button>
        </div>

        <div class="st-pet-bio">
          <p class="st-pet-bio__role" id="stPetRole">${e(curMeta.role)}</p>
          <p class="st-pet-bio__charm" id="stPetCharm">${e(curMeta.charm)}</p>
          <p class="st-pick__note" id="stPetNote">${e(curMeta.note)}</p>
        </div>

        <div class="st-pick">
          <p class="en-card-lbl">아카이브 수호 펫 도감 (미니 방 최대 2마리)</p>
          <div class="st-pet-grid" role="radiogroup" aria-label="수호 펫 고르기">${picks}</div>
        </div>
      </div>

      <div class="en-card-actions">
        <button type="button" class="rd-save" onclick="Mob.dyClose();Mob.switchView('summary', el('bnSummary'));Mob.footTab('all')">백과사전 펼치기</button>
        <button type="button" class="hm-link" onclick="Mob.dyClose()">닫기</button>
      </div>`, '나의 작은 서재');
    setTimeout(() => {
      this._studyRoomEnsure();
      this._studySyncFocusBar();
    }, 50);
  },

});
