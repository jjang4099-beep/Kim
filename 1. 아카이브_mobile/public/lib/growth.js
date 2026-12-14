/**
 * growth.js — 6대 지성 소양 & 캐릭터 동반 성장 계산 엔진 (12-13)
 * ────────────────────────────────────────────────────────────────────────────
 * 대륙 항해(courses), 백과사전(ency — 발견·되새김·내 언어), 일상·작품 기록(items/lifeItems),
 * 영어 표현(english), 연속 기록(record), 소중한 날(days)을 하나로 묶어
 *  1) 6대 지성 소양 수치·막대 비율·최근 성장 추세(|▶ / ||▶)
 *  2) 전체 성장 단계(첫 등불 → 출항 → 탐구 → 심화 → 통섭 → 석학의 서재)와 이정표
 *  3) 서재 파트너 10인의 맞춤 동반 칭호·성장 대사·프린세스 메이커풍 날짜 명패
 *  4) 발자취 [돌아보기]용 투명 수첩 잉크 6각 나침반 SVG
 * 를 순수 함수로 생성한다.
 *
 * 브라우저에서는 새 전역을 만들지 않고 Mob._growth 에 붙으며, Node 테스트에서는 module.exports 로 내보낸다.
 */
(function () {
  'use strict';

  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  const FACET_DEFS = [
    {
      id: 'history',
      label: '역사관',
      pmLabel: '역 사 관',
      short: '역사',
      desc: '시간과 맥락을 읽는 시야',
      fields: ['history'],
    },
    {
      id: 'insight',
      label: '통찰력',
      pmLabel: '통 찰 력',
      short: '인문·지혜',
      desc: '인간과 결단을 꿰뚫는 사유',
      fields: ['leadership', 'wisdom'],
    },
    {
      id: 'aesthetic',
      label: '심미안',
      pmLabel: '심 미 안',
      short: '예술·작품',
      desc: '아름다움과 작품을 느끼는 감각',
      fields: ['art'],
    },
    {
      id: 'world',
      label: '세계감각',
      pmLabel: '세계감각',
      short: '경제·언어',
      desc: '세상의 흐름과 언어를 잇는 감각',
      fields: ['economy', 'english'],
    },
    {
      id: 'inquiry',
      label: '탐구력',
      pmLabel: '탐 구 력',
      short: '과학·공학',
      desc: '사물과 기술의 원리를 파헤치는 힘',
      fields: ['science', 'mech', 'elec'],
    },
    {
      id: 'life',
      label: '삶의 결',
      pmLabel: '삶 의 결',
      short: '하루·여정',
      desc: '하루와 여정을 기록으로 남기는 밀도',
      fields: [],
    },
  ];

  const FIELD_TO_FACET = {};
  FACET_DEFS.forEach(fd => {
    fd.fields.forEach(fid => { FIELD_TO_FACET[fid] = fd.id; });
  });

  const STAGES = [
    { id: 'lamp',    min: 0,   next: 20,  label: '첫 등불',     desc: '서재에 첫 등불을 켜고 항해를 준비하는 시간' },
    { id: 'sail',    min: 20,  next: 70,  label: '출항',        desc: '지식의 바다로 첫 돛을 올려 시야를 넓히는 시기' },
    { id: 'inquire', min: 70,  next: 170, label: '탐구',        desc: '여섯 소양의 결이 자라나며 배움의 재미가 붙는 시기' },
    { id: 'deepen',  min: 170, next: 340, label: '심화',        desc: '읽은 지식 위에 되새김과 내 언어가 스며드는 단계' },
    { id: 'unify',   min: 340, next: 600, label: '통섭',        desc: '서로 다른 대륙의 원리와 삶의 기록이 하나로 이어지는 경지' },
    { id: 'scholar', min: 600, next: null, label: '석학의 서재', desc: '깊은 사유와 하루의 발자취가 한 권의 책이 된 서재' },
  ];

  /* 소양 수치 도달 시 정식 해금되는 혜택 로드맵 (베타 기간에는 전체 무료 체험 + 달성 배지 표기) */
  const UNLOCK_ROADMAP = [
    { id: 'u_hist_1', facetId: 'history',   threshold: 30, kind: '공간·의상',   title: '경복궁 한옥 · 고운 한복',       desc: '역사관 30 도달 시 경복궁 한옥 공간과 한복이 정식 해금돼요' },
    { id: 'u_hist_2', facetId: 'history',   threshold: 80, kind: '캐릭터 심화', title: '사관의 연대기 특별 대화',       desc: '역사관 80 도달 시 시대의 맥락을 짚는 특별 대사가 열려요' },
    { id: 'u_ins_1',  facetId: 'insight',   threshold: 30, kind: '심화 초대',   title: 'Lv.2 비교 · Lv.3 딜레마 초대장', desc: '통찰력 30 도달 시 심화 사고 모델과 전략 워룸 도전을 응원해요' },
    { id: 'u_ins_2',  facetId: 'insight',   threshold: 80, kind: '특별 화보',   title: '사유의 서재 기념 일러스트',     desc: '통찰력 80 도달 시 깊은 사유를 기념하는 특별 화보가 열려요' },
    { id: 'u_aes_1',  facetId: 'aesthetic', threshold: 30, kind: '공간·의상',   title: '장미 살롱 · 무도회 정장',       desc: '심미안 30 도달 시 장미 살롱 공간과 무도회 정장이 정식 해금돼요' },
    { id: 'u_aes_2',  facetId: 'aesthetic', threshold: 80, kind: '캐릭터 심화', title: '뮤즈의 명화 감상 특별 대화',    desc: '심미안 80 도달 시 예술과 작품에 대한 심화 대사가 열려요' },
    { id: 'u_wld_1',  facetId: 'world',     threshold: 30, kind: '공간',        title: '파리 · 로마 · 뉴욕 · 도쿄 명소', desc: '세계감각 30 도달 시 세계 명소 6종 공간이 정식 해금돼요' },
    { id: 'u_wld_2',  facetId: 'world',     threshold: 80, kind: '특별 화보',   title: '세계 항해 기념 엽서',           desc: '세계감각 80 도달 시 세계 도시 엽서 컬렉션이 정식 각인돼요' },
    { id: 'u_inq_1',  facetId: 'inquiry',   threshold: 30, kind: '공간',        title: '별빛 천문대 · 유럽 강의실',     desc: '탐구력 30 도달 시 별빛 천문대와 유럽 강의실이 정식 해금돼요' },
    { id: 'u_inq_2',  facetId: 'inquiry',   threshold: 80, kind: '캐릭터 심화', title: '리나의 천문대 심화 대화',       desc: '탐구력 80 도달 시 과학·공학 원리 심화 코멘트가 열려요' },
    { id: 'u_lif_1',  facetId: 'life',      threshold: 30, kind: '공간·동반자', title: '호수 캠핑장 · 수호 펫 2마리 산책', desc: '삶의 결 30 도달 시 캠핑장과 펫 2마리 동시 산책이 정식 해금돼요' },
    { id: 'u_lif_2',  facetId: 'life',      threshold: 80, kind: '특별 편지',   title: '눈 벽난로 서재 기념 편지',       desc: '삶의 결 80 도달 시 한 해의 하루를 기리는 특별 편지가 열려요' },
  ];

  const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  function josa(word, a, b) {
    const ch = String(word || '').trim().slice(-1);
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return b;
    return code % 28 ? a : b;
  }

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanHeadword(raw) {
    let t = String(raw || '').split(/\s*[—–]\s*/)[0];
    t = t.replace(/\s*\([^()]*\)\s*$/, '');
    t = t.replace(/\s*\([A-Za-z][^()가-힣]*\)/g, '');
    return t.trim();
  }

  function localDateStr(d) {
    const dt = d instanceof Date ? d : new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftDays(ymd, deltaDays) {
    if (!DATE_RE.test(String(ymd || ''))) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return localDateStr(dt);
  }

  /** 프린세스 메이커 감성 막대 비율(0~100): 점수는 100을 넘어 계속 자라고, 막대는 완만히 차오른다 */
  function scoreToPct(score) {
    const s = Math.max(0, Number(score) || 0);
    if (s <= 0) return 0;
    return Math.min(100, Math.max(6, Math.round(100 * (1 - Math.exp(-s / 135)))));
  }

  function resolveStage(totalScore) {
    const s = Math.max(0, Number(totalScore) || 0);
    let cur = STAGES[0];
    for (const st of STAGES) {
      if (s >= st.min) cur = st;
    }
    const progressPct = cur.next
      ? Math.min(100, Math.max(0, Math.round(((s - cur.min) / (cur.next - cur.min)) * 100)))
      : 100;
    const remain = cur.next ? Math.max(0, cur.next - s) : 0;
    return { ...cur, progressPct, remain };
  }

  function buildDatePlaque(todayStr, recordedDays) {
    const ymd = DATE_RE.test(String(todayStr || '')) ? todayStr : localDateStr(new Date());
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return {
      ymd,
      topLabel: recordedDays > 0 ? `기록 ${recordedDays}일` : '첫 페이지',
      monthEng: MONTHS_EN[dt.getMonth()] || 'DEC',
      dowEng: DOW_EN[dt.getDay()] || 'SUN',
      dayNum: String(dt.getDate()).padStart(2, '0'),
    };
  }

  /**
   * 6대 지성 소양 통합 계산
   */
  function computeGrowth(input = {}) {
    const courses = input.courses || null;
    const ency = input.ency || null;
    const rawItems = Array.isArray(input.items) ? input.items : [];
    const rawLife = Array.isArray(input.lifeItems) ? input.lifeItems : [];
    const english = input.english || null;
    const record = input.record || null;
    const days = Array.isArray(input.days) ? input.days : [];
    const today = DATE_RE.test(String(input.today || '')) ? input.today : localDateStr(new Date());
    const recent14 = shiftDays(today, -14);
    const recent7 = shiftDays(today, -7);

    const bucket = {};
    FACET_DEFS.forEach(fd => {
      bucket[fd.id] = {
        ...fd,
        score: 0,
        discovered: 0,
        recalled: 0,
        mine: 0,
        relics: 0,
        works: 0,
        recentCount: 0,
        activeSlots: 0,
        recentTitles: [],
      };
    });

    const recordedDates = new Set();
    const seenEntryIds = new Set();
    const activeCourses = [];
    const earnedRelics = [];

    // 1. 현재 편성된 배달 슬롯에서 활성 소양 파악
    const slots = Array.isArray(courses?.delivery_slots) ? courses.delivery_slots : [];
    const courseById = new Map();
    for (const f of courses?.fields || []) {
      for (const g of f.groups || []) {
        for (const c of g.courses || []) {
          courseById.set(c.id, { ...c, fieldId: f.id, fieldLabel: f.label });
        }
      }
    }
    slots.forEach(sl => {
      const fid = sl?.field;
      const facetId = FIELD_TO_FACET[fid];
      if (facetId && bucket[facetId]) {
        bucket[facetId].activeSlots += 1;
      }
      if (sl?.courseId && courseById.has(sl.courseId)) {
        const cm = courseById.get(sl.courseId);
        if (!activeCourses.some(x => x.id === cm.id)) {
          activeCourses.push({ id: cm.id, title: cm.title, fieldId: cm.fieldId, facetId: FIELD_TO_FACET[cm.fieldId] || 'insight', done: cm.done || 0, total: cm.total || 0 });
        }
      }
    });

    // 2. 백과사전 항목 집계 (발견·되새김·내 언어 깊이가 가장 정확함)
    let totalEntries = 0;
    let totalRecalled = 0;
    let totalMine = 0;

    for (const f of ency?.knowledge || []) {
      for (const b of f.branches || []) {
        for (const en of b.entries || []) {
          if (!en || !en.id) continue;
          seenEntryIds.add(String(en.id));
          const dt = DATE_RE.test(String(en.first || '')) ? en.first : '';
          if (dt) recordedDates.add(dt);

          let facetId = FIELD_TO_FACET[f.id || en.field];
          if ((f.id === 'library' || en.field === 'library')) {
            facetId = en.kind === 'book' ? 'aesthetic' : 'insight';
          }
          if (!facetId || !bucket[facetId]) facetId = 'insight';

          const bk = bucket[facetId];
          const depth = Number(en.depth) || 1;
          const isRecalled = (Number(en.recalls) || 0) > 0 || depth >= 2;
          const isMine = depth === 3 || !!(en.mine && en.mine.text);

          if (en.kind === 'book') {
            bk.works += 1;
            bk.score += 8 + (isMine ? 6 : 0);
          } else if (en.kind === 'course') {
            // 수문장 답
            bk.score += 10;
          } else {
            bk.discovered += 1;
            bk.score += 5;
            if (isRecalled) { bk.recalled += 1; bk.score += 4; }
            if (isMine) { bk.mine += 1; bk.score += 8; }
          }

          if (isMine && en.kind === 'book') bk.mine += 1;
          if (isMine && en.kind === 'course') bk.mine += 1;

          totalEntries += 1;
          if (isRecalled) totalRecalled += 1;
          if (isMine) totalMine += 1;

          // 내 언어를 남긴 생각은 통찰력에도 작은 공명 보너스(+2)를 준다 (중복 과산 방지)
          if (isMine && facetId !== 'insight') {
            bucket.insight.score += 2;
          }

          if (dt && dt >= recent14) {
            bk.recentCount += 1;
            const hw = cleanHeadword(en.word);
            if (hw && bk.recentTitles.length < 3 && !bk.recentTitles.includes(hw)) {
              bk.recentTitles.push(hw);
            }
          }
        }
      }
    }

    // 3. 과정(courses) 데이터 보강 — 백과사전이 연도 필터 상태이거나 미로드일 때도 누락 없이 합산 + 완주 보물 반영
    for (const f of courses?.fields || []) {
      const facetId = FIELD_TO_FACET[f.id] || 'insight';
      const bk = bucket[facetId];
      for (const g of f.groups || []) {
        for (const c of g.courses || []) {
          if (c.total > 0 && c.done === c.total) {
            bk.relics += 1;
            bk.score += 22;
            const gotDates = (c.items || []).map(i => i.got).filter(d => DATE_RE.test(String(d || ''))).sort();
            const endDate = gotDates.at(-1) || '';
            earnedRelics.push({
              id: c.id,
              title: c.title,
              name: c.relic?.name || `${c.title} 보물`,
              glyph: c.relic?.glyph || 'compass',
              facetId,
              date: endDate,
            });
            if (endDate && endDate >= recent14) bk.recentCount += 1;
          }
          for (const it of c.items || []) {
            if (!it || !it.got) continue;
            const dt = String(it.got).slice(0, 10);
            if (DATE_RE.test(dt)) recordedDates.add(dt);
            if (seenEntryIds.has(String(it.id))) continue;
            seenEntryIds.add(String(it.id));
            bk.discovered += 1;
            bk.score += 5;
            totalEntries += 1;
            if (DATE_RE.test(dt) && dt >= recent14) {
              bk.recentCount += 1;
              const cleanTitle = cleanHeadword(it.title);
              if (cleanTitle && bk.recentTitles.length < 3 && !bk.recentTitles.includes(cleanTitle)) {
                bk.recentTitles.push(cleanTitle);
              }
            }
          }
        }
      }
    }

    // 4. 내 기록(items / lifeItems) — 일상 일기, 여행지, 작품 감상, 미로드 시 내 언어 보강
    const lifeMap = new Map();
    [...rawItems, ...rawLife].forEach(it => {
      if (!it) return;
      const dt = String(it.date || it.createdAt || '').slice(0, 10);
      if (DATE_RE.test(dt)) recordedDates.add(dt);
      if (it.contentType === 'life') {
        const key = it.id || `${dt}:${String(it.text || '').slice(0, 20)}`;
        if (!lifeMap.has(key)) lifeMap.set(key, { it, dt });
        return;
      }
      if (it.type === 'daily_delivery') return;
      const itemKey = String(it.feedData?.item_id || it.id || '');
      if (itemKey && seenEntryIds.has(itemKey)) return;
      if (itemKey) seenEntryIds.add(itemKey);

      const thought = String(it.myInsight || '').trim();
      const hasMine = !!(thought && !thought.startsWith('['));
      const titleHw = cleanHeadword(it.title);
      if (it.contentType === 'book' || it.category === 'book') {
        bucket.aesthetic.works += 1;
        bucket.aesthetic.score += 8 + (hasMine ? 6 : 0);
        if (hasMine) { bucket.aesthetic.mine += 1; totalMine += 1; }
        totalEntries += 1;
        if (DATE_RE.test(dt) && dt >= recent14) {
          bucket.aesthetic.recentCount += 1;
          if (titleHw && bucket.aesthetic.recentTitles.length < 3 && !bucket.aesthetic.recentTitles.includes(titleHw)) {
            bucket.aesthetic.recentTitles.push(titleHw);
          }
        }
      } else {
        bucket.insight.discovered += 1;
        bucket.insight.score += 5 + (hasMine ? 8 : 0);
        if (hasMine) { bucket.insight.mine += 1; totalMine += 1; }
        totalEntries += 1;
        if (DATE_RE.test(dt) && dt >= recent14) {
          bucket.insight.recentCount += 1;
          if (titleHw && bucket.insight.recentTitles.length < 3 && !bucket.insight.recentTitles.includes(titleHw)) {
            bucket.insight.recentTitles.push(titleHw);
          }
        }
      }
    });

    // 삶의 결(life) 점수 계산
    const diaries = [...lifeMap.values()];
    const countryCodes = new Set();
    (ency?.travel?.countries || []).forEach(c => { if (c?.code) countryCodes.add(c.code); });
    diaries.forEach(({ it, dt }) => {
      const hasPhoto = !!(it.life?.photos?.length || it.photo);
      bucket.life.discovered += 1;
      bucket.life.score += 7 + (hasPhoto ? 3 : 0);
      const code = it.life?.place?.code;
      if (code) countryCodes.add(code);
      if (DATE_RE.test(dt) && dt >= recent14) {
        bucket.life.recentCount += 1;
        if (dt >= recent7) bucket.life.activeSlots = Math.max(bucket.life.activeSlots, 1);
      }
    });
    const countriesCount = countryCodes.size;
    bucket.life.score += countriesCount * 15;
    bucket.life.score += Math.min(8, days.length) * 4;

    const streak = Math.max(0, Number(record?.streak) || 0);
    const recordedDays = Math.max(recordedDates.size, Number(record?.totalDays) || 0, streak);
    bucket.life.score += Math.min(30, recordedDays * 2) + Math.min(20, streak * 2);
    if (streak >= 2) bucket.life.activeSlots = Math.max(bucket.life.activeSlots, 1);

    // 5. 영어 표현 보강 (ency 미포함 학습 중 표현 등)
    const bankList = Array.isArray(english?.bank) ? english.bank : [];
    bankList.forEach(b => {
      if (!b || !b.slug) return;
      const key = `en:${b.slug}`;
      if (seenEntryIds.has(key)) return;
      seenEntryIds.add(key);
      if (b.status === 'mastered') {
        bucket.world.discovered += 1;
        bucket.world.score += 5;
        totalEntries += 1;
      } else {
        bucket.world.score += 2;
      }
      const dt = String(b.date || '').slice(0, 10);
      if (DATE_RE.test(dt) && dt >= recent14) bucket.world.recentCount += 1;
    });

    // 6. 소양 배열·추세·순위 확정 (0점 소양은 첫 기록이 쌓이기 전까지 성장 화살표를 띄우지 않음)
    const facets = FACET_DEFS.map(fd => {
      const bk = bucket[fd.id];
      const score = Math.min(999, Math.round(bk.score));
      const pct = scoreToPct(score);
      let trend = 0;
      if (score > 0) {
        if (bk.recentCount >= 3 || (bk.recentCount >= 1 && bk.activeSlots >= 1)) trend = 2;
        else if (bk.recentCount >= 1 || bk.activeSlots >= 1) trend = 1;
      }
      const trendMark = trend === 2 ? '||▶' : trend === 1 ? '|▶' : '';
      const trendLabel = trend === 2 ? '집중 성장 중' : trend === 1 ? '성장 중' : (bk.activeSlots > 0 ? '배달 편성됨' : '차분히 유지 중');
      return {
        id: bk.id,
        label: bk.label,
        pmLabel: bk.pmLabel,
        short: bk.short,
        desc: bk.desc,
        score,
        pct,
        trend,
        trendMark,
        trendLabel,
        discovered: bk.discovered,
        recalled: bk.recalled,
        mine: bk.mine,
        relics: bk.relics,
        works: bk.works,
        recentCount: bk.recentCount,
        activeSlots: bk.activeSlots,
        recentTitles: bk.recentTitles,
      };
    });

    const totalScore = facets.reduce((sum, f) => sum + f.score, 0);
    const stage = resolveStage(totalScore);
    const sorted = [...facets].sort((a, b) => b.score - a.score || b.trend - a.trend);
    const topFacet = sorted[0];
    const secondFacet = sorted[1];
    const activeFacetCount = facets.filter(f => f.score > 0).length;
    const bloomedFacetCount = facets.filter(f => f.score >= 20).length;

    // 7. 성장 이정표 8종
    const totalLifeWorks = diaries.length + bucket.aesthetic.works + countriesCount;
    const milestones = [
      {
        id: 'first_step',
        label: '첫 등불 점화',
        desc: '첫 지식을 만나거나 하루의 기록을 남김',
        done: totalScore > 0,
        progressText: totalScore > 0 ? '달성' : '0 / 1',
      },
      {
        id: 'three_facets',
        label: '세 갈래 호기심',
        desc: '서로 다른 3개 이상의 소양을 깨움',
        done: activeFacetCount >= 3,
        progressText: activeFacetCount >= 3 ? '달성' : `${activeFacetCount} / 3 소양`,
      },
      {
        id: 'recall_habit',
        label: '되새김의 습관',
        desc: '핵심 한 줄을 3번 이상 스스로 떠올려 봄',
        done: totalRecalled >= 3,
        progressText: totalRecalled >= 3 ? '달성' : `${totalRecalled} / 3회`,
      },
      {
        id: 'own_voice',
        label: '내 언어의 첫 문장',
        desc: '배운 지식과 작품에 내 생각을 3줄 이상 남김',
        done: totalMine >= 3,
        progressText: totalMine >= 3 ? '달성' : `${totalMine} / 3줄`,
      },
      {
        id: 'first_relic',
        label: '첫 완주 보물',
        desc: '지식 지도의 한 과정을 끝까지 항해해 보물을 얻음',
        done: earnedRelics.length >= 1,
        progressText: earnedRelics.length >= 1 ? `보물 ${earnedRelics.length}점` : '0 / 1점',
      },
      {
        id: 'life_texture',
        label: '삶과 배움의 기록',
        desc: '하루 일기·여행·작품 감상을 5편 이상 남김',
        done: totalLifeWorks >= 5,
        progressText: totalLifeWorks >= 5 ? '달성' : `${totalLifeWorks} / 5편`,
      },
      {
        id: 'six_bloom',
        label: '여섯 소양의 개화',
        desc: '6대 지성 소양이 모두 20점 이상 고르게 자라남',
        done: bloomedFacetCount >= 6,
        progressText: bloomedFacetCount >= 6 ? '달성' : `${bloomedFacetCount} / 6 소양`,
      },
      {
        id: 'unify_voyager',
        label: '통섭의 항해자',
        desc: '통합 지성 소양 340점에 도달해 통섭 단계에 오름',
        done: totalScore >= 340,
        progressText: totalScore >= 340 ? '달성' : `${totalScore} / 340`,
      },
    ];

    const summaryLine = totalScore === 0
      ? '오늘 첫 지식을 읽거나 하루를 남기면 여섯 방향의 나침반이 자라기 시작해요.'
      : (secondFacet && secondFacet.score >= 15
        ? `지금은 ‘${topFacet.label}’(${topFacet.score})과 ‘${secondFacet.label}’(${secondFacet.score})을 축으로 ${activeFacetCount}개 소양이 자라고 있어요.`
        : `‘${topFacet.label}’(${topFacet.score})이 가장 먼저 불을 밝혔어요. 다른 항로도 넓히면 나침반이 고르게 펼쳐져요.`);

    return {
      today,
      totalScore,
      stage,
      facets,
      byId: Object.fromEntries(facets.map(f => [f.id, f])),
      topFacet,
      secondFacet,
      activeFacetCount,
      bloomedFacetCount,
      counts: {
        entries: totalEntries,
        recalled: totalRecalled,
        mine: totalMine,
        relics: earnedRelics.length,
        diaries: diaries.length,
        works: bucket.aesthetic.works,
        countries: countriesCount,
        recordedDays,
        streak,
      },
      activeCourses,
      earnedRelics,
      milestones,
      doneMilestones: milestones.filter(m => m.done).length,
      datePlaque: buildDatePlaque(today, recordedDays),
      summaryLine,
    };
  }

  /**
   * 캐릭터별 말투(해요체 / 다정한 반말 / 정중한 격식체)에 맞춘 동반 성장 프로필 & 대사 생성
   */
  const HERO_TONE = {
    hajun: 'casual',
    taeo: 'casual',
    eunsung: 'formal',
    juwon: 'formal',
  };

  const FACET_PARTNER_ROLE = {
    history:   '시간의 맥락을 함께 짚는 연대기 동반자',
    insight:   '깊은 사유와 결단을 나누는 지혜 동반자',
    aesthetic: '아름다움의 결을 함께 음미하는 예술 동반자',
    world:     '넓은 세계와 언어를 잇는 항해 동반자',
    inquiry:   '사물의 원리를 끝까지 파헤치는 탐구 동반자',
    life:      '하루의 풍경을 다정히 간직하는 기록 동반자',
  };

  function companionGrowth(growth, heroMeta = {}) {
    const g = growth || computeGrowth({});
    const heroId = heroMeta.id || 'sera';
    const heroName = heroMeta.name || '세라';
    const tone = HERO_TONE[heroId] || 'polite';
    const top = g.topFacet || g.facets[0];
    const sec = g.secondFacet || g.facets[1];
    const curCourse = g.activeCourses[0] || null;
    const latestRelic = g.earnedRelics[0] || null;

    let partnerTitle = `${heroName} · 첫 항해를 기다리는 서재 동반자`;
    if (g.totalScore > 0) {
      if (g.bloomedFacetCount >= 5 && g.totalScore >= 240) {
        partnerTitle = `${heroName} · 여섯 소양을 두루 갖춘 통섭 파트너`;
      } else if (sec && sec.score >= 35 && sec.score >= top.score * 0.65) {
        partnerTitle = `${heroName} · ${top.label}${josa(top.label, '과', '와')} ${sec.label}이 함께 자란 파트너`;
      } else {
        partnerTitle = `${heroName} · ${FACET_PARTNER_ROLE[top.id] || '함께 성장하는 서재 동반자'}`;
      }
    }

    const risingNames = g.facets.filter(f => f.trend > 0).slice(0, 2).map(f => f.label);
    const headline = g.totalScore === 0
      ? `${heroName}${josa(heroName, '과', '와')} 함께 첫 소양을 깨울 준비가 되었어요`
      : (risingNames.length
        ? `함께 쌓은 소양 ${g.totalScore} · 요즘 ${risingNames.map(n => `‘${n}’`).join(' · ')} 흐름이 반짝여요`
        : `함께 쌓은 소양 ${g.totalScore} · ${g.stage.label} 단계의 서재를 가꾸고 있어요`);

    const lines = [];
    const topWord = top.recentTitles[0] || '';

    if (g.totalScore === 0) {
      if (tone === 'casual') {
        lines.push({ expr: 'smile', text: '오늘 첫 지식 한 편만 같이 읽어 보자. 우리 소양 수첩 첫 줄을 내가 적어 둘게!' });
      } else if (tone === 'formal') {
        lines.push({ expr: 'smile', text: '오늘 첫 한 편을 펼치시면 그 기록에 맞춰 저의 여섯 소양도 함께 자라납니다.' });
      } else {
        lines.push({ expr: 'smile', text: '오늘 첫 이야기를 읽거나 하루를 남겨 주시면 저도 옆에서 함께 배우며 자라날게요!' });
      }
    } else {
      if (curCourse) {
        const cTitle = curCourse.title;
        if (tone === 'casual') {
          lines.push({ expr: 'focus', text: `요즘 『${cTitle}』 항로를 같이 걷다 보니 내 ${top.label} 수치도 ${top.score}까지 훌쩍 올랐어!` });
        } else if (tone === 'formal') {
          lines.push({ expr: 'focus', text: `함께 항해 중인 『${cTitle}』 덕분에 저의 ${top.label}(${top.score}) 역시 한층 단단해졌습니다.` });
        } else {
          lines.push({ expr: 'focus', text: `요즘 『${cTitle}』 이야기를 함께 읽으면서 제 ${top.label}도 ${top.score}까지 부쩍 자랐어요!` });
        }
      }
      if (topWord) {
        if (tone === 'casual') {
          lines.push({ expr: 'sparkle', text: `얼마 전 같이 본 ‘${topWord}’ 이야기, 다시 떠올려 봐도 정말 흥미로웠어.` });
        } else if (tone === 'formal') {
          lines.push({ expr: 'sparkle', text: `최근 함께 살펴본 ‘${topWord}’ 편이 ${top.label}의 깊이를 더해 주었습니다.` });
        } else {
          lines.push({ expr: 'sparkle', text: `얼마 전 함께 읽은 ‘${topWord}’ 편을 수첩에 적어 두니 ${top.label}이 한결 또렷해졌어요!` });
        }
      }
      if (g.counts.mine > 0) {
        if (tone === 'casual') {
          lines.push({ expr: 'proud', text: `네가 직접 남긴 생각 ${g.counts.mine}줄을 읽으면서 나도 시야가 넓어지는 걸 느껴.` });
        } else if (tone === 'formal') {
          lines.push({ expr: 'proud', text: `직접 남겨 주신 ${g.counts.mine}줄의 사유가 우리 서재의 통찰력을 깊게 만들고 있습니다.` });
        } else {
          lines.push({ expr: 'proud', text: `남겨 주신 내 언어 ${g.counts.mine}줄을 따라 적다 보니 제 생각도 한 뼘 더 깊어졌어요.` });
        }
      }
      if (latestRelic) {
        if (tone === 'casual') {
          lines.push({ expr: 'sparkle', text: `완주 보물 ‘${latestRelic.name}’을 선반에 올려 두니까 볼 때마다 뿌듯하네!` });
        } else if (tone === 'formal') {
          lines.push({ expr: 'sparkle', text: `완주 보물 ‘${latestRelic.name}’이 서재의 품격을 한층 높여 주고 있습니다.` });
        } else {
          lines.push({ expr: 'sparkle', text: `함께 끝까지 걸어 얻은 ‘${latestRelic.name}’을 볼 때마다 마음이 든든해져요!` });
        }
      }
      // 기본 소양 성장 대사 1줄 보장
      if (tone === 'casual') {
        lines.push({ expr: 'smile', text: `지금 우리 서재는 ‘${g.stage.label}’ 단계야. ${top.label}(${top.score})이 제일 든든하게 자라고 있어.` });
      } else if (tone === 'formal') {
        lines.push({ expr: 'smile', text: `현재 서재는 ‘${g.stage.label}’ 단계이며, ${top.label}(${top.score}) 소양이 중심을 잡고 있습니다.` });
      } else {
        lines.push({ expr: 'smile', text: `차곡차곡 쌓인 배움 덕분에 우리 서재도 어느새 ‘${g.stage.label}’ 단계까지 자라났어요!` });
      }
    }

    const facetNotes = g.facets.map(f => {
      const parts = [];
      if (f.id === 'life') {
        if (g.counts.diaries) parts.push(`일기 ${g.counts.diaries}장`);
        if (g.counts.countries) parts.push(`여행 ${g.counts.countries}개국`);
        if (g.counts.recordedDays) parts.push(`기록 ${g.counts.recordedDays}일`);
      } else {
        if (f.discovered) parts.push(`발견 ${f.discovered}편`);
        if (f.recalled) parts.push(`되새김 ${f.recalled}`);
        if (f.mine) parts.push(`내 언어 ${f.mine}`);
        if (f.works) parts.push(`작품 ${f.works}`);
        if (f.relics) parts.push(`보물 ${f.relics}`);
      }
      return {
        ...f,
        detail: parts.length
          ? parts.join(' · ')
          : (f.activeSlots > 0 ? '배달 편성됨 · 첫 편을 읽으면 자라나요' : '아직 첫 기록을 기다리는 소양이에요'),
      };
    });

    return {
      heroId,
      heroName,
      partnerTitle,
      headline,
      quote: lines[0].text,
      roomLines: lines,
      facetNotes,
    };
  }

  /**
   * 수첩 만년필 & 황동 잉크 6각 나침반 SVG (투명 배경 · 라이트/다크 자동 대응 · 최소 11.5px 글씨)
   */
  function radarSVG(growth) {
    const g = growth || computeGrowth({});
    const facets = g.facets || [];
    const cx = 160;
    const cy = 118;
    const maxR = 68;

    const ptAt = (idx, ratio) => {
      const rad = ((-90 + idx * 60) * Math.PI) / 180;
      const r = maxR * ratio;
      return [
        Number((cx + r * Math.cos(rad)).toFixed(1)),
        Number((cy + r * Math.sin(rad)).toFixed(1)),
      ];
    };

    const ringPoly = ratio =>
      facets.map((_, i) => ptAt(i, ratio).join(',')).join(' ');

    const peak = Math.max(0, ...facets.map(f => f.score || 0));
    const scaleMax = peak <= 25 ? 25 : peak <= 60 ? 60 : peak <= 140 ? 140 : peak <= 280 ? 280 : Math.ceil(peak * 1.12);
    const dataRatios = facets.map(f => (f.score > 0 ? Math.min(0.96, Math.max(0.18, f.score / scaleMax)) : 0.06));
    const dataPoly = dataRatios.map((r, i) => ptAt(i, r).join(',')).join(' ');

    const axes = facets.map((_, i) => {
      const [x, y] = ptAt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>`;
    }).join('');

    const dots = facets.map((f, i) => {
      const [x, y] = ptAt(i, dataRatios[i]);
      const halo = f.trend > 0
        ? `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="var(--brass)" stroke-opacity="0.42" stroke-width="1.2"/>`
        : '';
      return `${halo}<circle cx="${x}" cy="${y}" r="3.4" fill="${f.score > 0 ? 'var(--brass)' : 'currentColor'}" fill-opacity="${f.score > 0 ? '1' : '0.28'}"/>`;
    }).join('');

    const labelAnchors = [
      { x: 160, y: 24,  anchor: 'middle' }, // 0: 역사관 (상)
      { x: 234, y: 74,  anchor: 'start'  }, // 1: 통찰력 (우상)
      { x: 234, y: 158, anchor: 'start'  }, // 2: 심미안 (우하)
      { x: 160, y: 210, anchor: 'middle' }, // 3: 세계감각 (하)
      { x: 86,  y: 158, anchor: 'end'    }, // 4: 탐구력 (좌하)
      { x: 86,  y: 74,  anchor: 'end'    }, // 5: 삶의 결 (좌상)
    ];

    const labels = facets.map((f, i) => {
      const pos = labelAnchors[i];
      const arrow = f.trend > 0 ? ' ▶' : '';
      return `<g class="gr-compass-lbl">
        <text x="${pos.x}" y="${pos.y}" text-anchor="${pos.anchor}" font-size="12" font-weight="700" fill="currentColor">${esc(f.label)}${arrow}</text>
        <text x="${pos.x}" y="${pos.y + 15}" text-anchor="${pos.anchor}" font-size="11.5" font-weight="600" fill="var(--brass)">${f.score}</text>
      </g>`;
    }).join('');

    const aria = `6대 지성 소양 나침반: ${facets.map(f => `${f.label} ${f.score}`).join(', ')}`;

    return `<svg class="gr-compass-svg" viewBox="0 0 320 236" role="img" aria-label="${esc(aria)}">
      <polygon points="${ringPoly(0.33)}" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="2 2"/>
      <polygon points="${ringPoly(0.66)}" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
      <polygon points="${ringPoly(1)}" fill="none" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.2"/>
      ${axes}
      <polygon points="${dataPoly}" fill="var(--brass)" fill-opacity="0.18" stroke="var(--brass)" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${cy}" r="2.2" fill="currentColor" fill-opacity="0.35"/>
      ${dots}
      ${labels}
    </svg>`;
  }

  function facetForField(fieldId) {
    const f = String(fieldId || '').trim().toLowerCase();
    if (f === 'life' || f === 'diary') return 'life';
    if (f === 'book' || f === 'artwork' || f === 'library_book') return 'aesthetic';
    if (FIELD_TO_FACET[f]) return FIELD_TO_FACET[f];
    if (f.includes('역사') || f.includes('hist')) return 'history';
    if (f.includes('리더') || f.includes('지혜') || f.includes('고전') || f.includes('인문') || f.includes('wisdom')) return 'insight';
    if (f.includes('미술') || f.includes('예술') || f.includes('디자인') || f.includes('작품') || f.includes('art')) return 'aesthetic';
    if (f.includes('경제') || f.includes('영어') || f.includes('econ') || f.includes('eng')) return 'world';
    if (f.includes('과학') || f.includes('기계') || f.includes('전기') || f.includes('건축') || f.includes('공학') || f.includes('sci') || f.includes('mech') || f.includes('elec')) return 'inquiry';
    return 'insight';
  }

  function facetLabelOf(facetId) {
    return (FACET_DEFS.find(x => x.id === facetId) || FACET_DEFS[1]).label;
  }

  function formatGainToast(gains = [], baseMsg = '') {
    const parts = (Array.isArray(gains) ? gains : [])
      .filter(g => g && Number(g.delta) > 0)
      .map(g => `${facetLabelOf(g.facetId)} +${Math.round(Number(g.delta))}`);
    if (!parts.length) return String(baseMsg || '');
    return baseMsg ? `${baseMsg} · ${parts.join(' · ')}` : parts.join(' · ');
  }

  function evaluateUnlocks(growth) {
    const g = growth || computeGrowth({});
    const items = UNLOCK_ROADMAP.map(u => {
      const f = g.byId?.[u.facetId] || { label: facetLabelOf(u.facetId), score: 0 };
      const score = Number(f.score) || 0;
      const achieved = score >= u.threshold;
      const remain = Math.max(0, u.threshold - score);
      const progressPct = Math.min(100, Math.round((score / u.threshold) * 100));
      return {
        ...u,
        facetLabel: f.label,
        currentScore: score,
        achieved,
        remain,
        progressPct,
        statusLabel: achieved ? '정식 달성' : `베타 체험 · ${score}/${u.threshold}`,
      };
    });
    const pending = items
      .filter(x => !x.achieved)
      .sort((a, b) => a.remain - b.remain || a.threshold - b.threshold);
    return {
      items,
      achievedCount: items.filter(x => x.achieved).length,
      totalCount: items.length,
      nextReward: pending[0] || null,
    };
  }

  const G = {
    FACET_DEFS,
    STAGES,
    UNLOCK_ROADMAP,
    FIELD_TO_FACET,
    josa,
    scoreToPct,
    resolveStage,
    buildDatePlaque,
    facetForField,
    facetLabelOf,
    formatGainToast,
    evaluateUnlocks,
    computeGrowth,
    companionGrowth,
    radarSVG,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = G;
  else if (typeof Mob !== 'undefined') Mob._growth = G;
})();
