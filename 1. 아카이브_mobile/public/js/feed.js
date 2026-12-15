/**
 * feed.js — 지식 배달 (배달 카드 · 배달 뷰 · 배달 설정)
 * ────────────────────────────────────────────
 * 담당: 언어/시황/인문학(역사·명언·고사성어)/데일리 배달 카드 렌더 + 아코디언 토글 + 서재 저장,
 *       배달 뷰 로드/필터, 배달 설정 패널(피드 on/off·시간·테마)
 * 의존: core.js(Mob·state·el·toast·fetchJSON·FEED_CHIP_MAP)
 *       _catLabel 등 공통 헬퍼는 app_mobile.js에 정의됨 — 같은 Mob 객체라 호출 가능
 * 메서드는 두 Object.assign 블록으로 구성: ① 배달 카드  ② 배달 뷰 + 설정
 */

'use strict';

/* ① 배달 카드 렌더러 + 저장/토글 ───────────────────────────── */
Object.assign(Mob, {

  /** 배달 피드 — 언어 표현 카드 v53 (per-entry 아코디언) */
  _cardFeedLanguage(item) {
    const entries      = item.vocabEntries   || [];
    const subId        = item.subId          || '';
    const date         = item.date           || '';
    const theme        = item.theme          || item.subCategory || '';
    const dayOfWeek    = item.dayOfWeek      || '';
    const themeTitle   = item.themeTitle     || '';
    const themeTitleEn = item.themeTitleEn   || '';
    const masterPara   = item.masterParagraph || null;
    const isThemePack  = !!themeTitle;

    /* ── 테마 타이틀 밴드 (팩 전용) ── */
    const themeBand = isThemePack ? `
    <div class="mob-fv-theme-band">
      <div class="mob-fv-theme-kicker">오늘의 테마 팩</div>
      <div class="mob-fv-theme-title">${themeTitle}</div>
      ${themeTitleEn ? `<div class="mob-fv-theme-title-en">${themeTitleEn}</div>` : ''}
    </div>` : '';

    /* ── 개별 어휘 항목 렌더링 ── */
    const vocabHTML = entries.map((e, i) => {
      /* 원어민 비밀 노트 / Dialogue / Example 섹션은 공유 헬퍼로 생성 (서재 상세와 동일 포맷) */
      const sects = this._fvEntrySections(e, isThemePack);

      return `
      <div class="mob-fv-item">
        <div class="mob-fv-front">
          <span class="mob-fv-num">${i + 1}</span>
          <div class="mob-fv-main">
            <div class="mob-fv-expr">${e.expression || ''}</div>
            <div class="mob-fv-meaning">${e.meaning || ''}</div>
          </div>
          <div class="mob-fv-actions">
            <button class="mob-fv-save"
                    data-sub="${subId}" data-idx="${i}"
                    onclick="event.stopPropagation();Mob._saveVocabEntry(this)"
                    title="서재에 저장"><i class="ti ti-bookmark"></i></button>
            ${sects ? `<button class="mob-fv-toggle" onclick="event.stopPropagation();Mob._toggleFvEntry(this)"><i class="ti ti-chevron-down"></i></button>` : ''}
          </div>
        </div>
        ${sects ? `<div class="mob-fv-body">${sects}</div>` : ''}
      </div>`;
    }).join('');

    /* ── 마스터 패러그래프 (팩 전용) ── */
    const masterHTML = masterPara ? this._renderMasterParagraph(masterPara) : '';

    const isSavedLang = !!(item.saved || item.savedItemId);
    return `
    <div class="mob-card mob-card-feed" data-id="">
      <div class="mob-feed-card-hd">
        <span class="mob-feed-badge mob-feed-badge-lang">${item.label || '표현'}</span>
        ${dayOfWeek && !isThemePack ? `<span class="mob-feed-day-theme">${dayOfWeek}요일 · ${theme}</span>` : ''}
        <div class="mob-feed-card-hd-r">
          <span class="mob-feed-card-date">${date}</span>
          ${subId ? `<button class="mob-feed-card-save-btn${isSavedLang ? ' saved' : ''}"
              data-sub="${subId}" data-date="${date}"
              onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
              title="${isSavedLang ? '이미 저장됨' : '전체 서재에 저장'}"
              ${isSavedLang ? 'disabled' : ''}>
              <i class="ti ti-${isSavedLang ? 'bookmark-filled' : 'bookmark'}"></i>
            </button>` : ''}
        </div>
      </div>
      ${!isThemePack ? `<div class="mob-card-title">${item.title || '오늘의 표현'}</div>` : ''}
      ${!isThemePack && item.summary ? `<div class="mob-card-summary">${item.summary}</div>` : ''}
      ${themeBand}
      <div class="mob-feed-vocab-list">${vocabHTML}</div>
      ${this._renderPatternCard(item.patternEntry)}
      ${this._renderWordTrack(item.wordEntries)}
      ${masterHTML}
      <div class="mob-feed-card-ft">
        <button class="mob-feed-save-btn${isSavedLang ? ' saved' : ''}"
            onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
            ${isSavedLang ? 'disabled' : ''}>
          <i class="ti ti-device-floppy"></i> ${isSavedLang ? '저장됨' : '전체 저장'}
        </button>
        <span class="mob-feed-ai-tag">${item.aiGenerated ? 'AI 생성' : (item.pack_id ? '테마팩' : 'DB')}</span>
      </div>
    </div>`;
  },

  /**
   * 오늘의 단어 (어휘 트랙) — 표현 트랙과 별개.
   * 단어는 뜻만 알면 못 쓰기 때문에 **연어(어떤 말과 붙는가)와 혼동어**가 핵심 칸이다.
   * 데이터가 없으면 아무것도 그리지 않는다(구버전 캐시 피드 호환).
   */
  _renderWordTrack(words) {
    if (!Array.isArray(words) || !words.length) return '';
    /* 시드의 핵심 대비는 **굵게**로 적혀 있다 — 별표가 그대로 보이지 않게 <b>로 바꾼다 */
    const bold = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const rows = words.map((w, i) => {
      const colloc = (w.collocations || []).length
        ? `<div class="mob-wd-colloc">${w.collocations.map(c => `<span>${c}</span>`).join('')}</div>` : '';
      const body = [
        w.nuance     ? `<div class="mob-wd-sect"><span class="mob-wd-lbl">쓰임</span>${bold(w.nuance)}</div>` : '',
        w.confusable ? `<div class="mob-wd-sect"><span class="mob-wd-lbl">헷갈리는 말</span>${bold(w.confusable)}</div>` : '',
        w.example    ? `<div class="mob-wd-ex">${w.example}${w.exampleKo ? `<span class="mob-wd-ex-ko">${w.exampleKo}</span>` : ''}</div>` : '',
      ].filter(Boolean).join('');
      return `
      <div class="mob-wd-item">
        <div class="mob-wd-front" onclick="Mob._toggleFvEntry(this.querySelector('.mob-wd-toggle'))">
          <div class="mob-wd-head">
            <span class="mob-wd-word">${w.word || ''}</span>
            ${w.pos ? `<span class="mob-wd-pos">${w.pos}</span>` : ''}
            ${WORD_DOMAIN_LABEL[w.domain] ? `<span class="mob-wd-tag">${WORD_DOMAIN_LABEL[w.domain]}</span>` : ''}
            ${LEVEL_LABEL[w.level] ? `<span class="mob-wd-tag lv">${LEVEL_LABEL[w.level]}</span>` : ''}
          </div>
          <div class="mob-wd-meaning">${w.meaning || ''}</div>
          ${colloc}
          ${body ? `<button class="mob-wd-toggle" onclick="event.stopPropagation();Mob._toggleFvEntry(this)"><i class="ti ti-chevron-down"></i></button>` : ''}
        </div>
        ${body ? `<div class="mob-fv-body">${body}</div>` : ''}
      </div>`;
    }).join('');
    return `
    <div class="mob-wd-block">
      <div class="mob-wd-kicker">오늘의 단어 <span>${words.length}</span></div>
      ${rows}
    </div>`;
  },

  /**
   * 오늘의 구문 — "I'm not sure I should ~" 같은 문장을 여는 틀.
   * 앞면: 틀·뜻·언제 쓰나·형태·예문 1개 / 펼치면: 나머지 예문·흔한 실수·비슷한 틀과 차이.
   */
  _renderPatternCard(p) {
    if (!p || !p.pattern) return '';
    const bold = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const ex   = (p.examples || []).map(e => `<li>${e.en || ''}${e.ko ? `<span>${e.ko}</span>` : ''}</li>`);
    const more = [
      ex.length > 1 ? `<ul class="mob-pt-ex">${ex.slice(1).join('')}</ul>` : '',
      p.mistake ? `<div class="mob-pt-sect"><span class="mob-wd-lbl">흔한 실수</span>${bold(p.mistake)}</div>` : '',
      p.similar ? `<div class="mob-pt-sect"><span class="mob-wd-lbl">비슷한 틀과 차이</span>${bold(p.similar)}</div>` : '',
    ].join('');
    return `
    <div class="mob-pt-block">
      <div class="mob-wd-kicker">오늘의 구문</div>
      <div class="mob-pt-card">
        <div class="mob-pt-head">
          ${PATTERN_REGISTER_LABEL[p.register] ? `<span class="mob-wd-tag">${PATTERN_REGISTER_LABEL[p.register]}</span>` : ''}
          ${LEVEL_LABEL[p.level] ? `<span class="mob-wd-tag lv">${LEVEL_LABEL[p.level]}</span>` : ''}
        </div>
        <div class="mob-pt-pattern">${p.pattern}</div>
        ${p.meaning ? `<div class="mob-pt-meaning">${p.meaning}</div>` : ''}
        ${p.when ? `<div class="mob-pt-sect"><span class="mob-wd-lbl">언제 쓰나</span>${bold(p.when)}</div>` : ''}
        ${p.structure ? `<div class="mob-pt-struct">${p.structure}</div>` : ''}
        ${ex.length ? `<ul class="mob-pt-ex">${ex[0]}</ul>` : ''}
        ${more ? `<div class="mob-pt-body">${more}</div>
        <button class="mob-pt-more" onclick="event.stopPropagation();const c=this.closest('.mob-pt-card');c.classList.toggle('fv-open');this.textContent=c.classList.contains('fv-open')?'접기':'예문 더 보기 · 흔한 실수';">예문 더 보기 · 흔한 실수</button>` : ''}
      </div>
    </div>`;
  },

  /** 마스터 패러그래프 렌더링 — 5개 표현 하이라이트 포함 */
  _renderMasterParagraph(para) {
    const highlights = para.highlights || [];
    let txt = (para.text || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    highlights.forEach((h, idx) => {
      const escaped = h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      txt = txt.replace(
        new RegExp(`(${escaped})`, 'gi'),
        `<mark class="mob-mpa-hl" data-n="${idx + 1}">$1</mark>`
      );
    });
    const trHTML = para.translation
      ? `<div class="mob-mpa-tr">${para.translation}</div>`
      : '';
    return `
    <div class="mob-master-para">
      <div class="mob-mpa-hd">
        <div class="mob-mpa-hd-text">
          <div class="mob-mpa-title">The Master Paragraph</div>
          <div class="mob-mpa-sub">오늘 배운 ${highlights.length}개 표현을 하나의 문맥으로 마스터하기</div>
        </div>
      </div>
      <div class="mob-mpa-collapse">
        <div class="mob-mpa-body">${txt}</div>
        ${trHTML}
      </div>
      <button class="mob-mpa-toggle" onclick="event.stopPropagation();Mob._toggleMasterPara(this)">
        <span>통합 지문 및 해석 보기</span><i class="ti ti-chevron-down"></i>
      </button>
    </div>`;
  },

  /** The Master Paragraph 접기/펼치기 토글 (max-height + opacity 트랜지션) */
  _toggleMasterPara(btn) {
    const wrap = btn.closest('.mob-master-para');
    const body = wrap?.querySelector('.mob-mpa-collapse');
    if (!body) return;
    const isOpen = wrap.classList.toggle('mpa-open');
    const lbl    = btn.querySelector('span');
    const icon   = btn.querySelector('i');
    if (isOpen) {
      body.style.maxHeight = body.scrollHeight + 'px';
      body.addEventListener('transitionend', function h() {
        body.removeEventListener('transitionend', h);
        if (wrap.classList.contains('mpa-open')) body.style.maxHeight = 'none';
      });
      if (lbl)  lbl.textContent = '지문 접기';
      if (icon) icon.className  = 'ti ti-chevron-up';
    } else {
      if (body.style.maxHeight === 'none') body.style.maxHeight = body.scrollHeight + 'px';
      requestAnimationFrame(() => { body.style.maxHeight = '0'; });
      if (lbl)  lbl.textContent = '통합 지문 및 해석 보기';
      if (icon) icon.className  = 'ti ti-chevron-down';
    }
  },

  /** 표현 항목 아코디언 토글 */
  _toggleFvEntry(btn) {
    /* 표현 항목(.mob-fv-item)과 단어 항목(.mob-wd-item)이 같은 아코디언을 쓴다 */
    const item = btn.closest('.mob-fv-item, .mob-wd-item');
    const body = item?.querySelector('.mob-fv-body');
    if (!body) return;
    const isOpen = item.classList.toggle('fv-open');
    const icon   = btn.querySelector('i');
    if (isOpen) {
      body.style.maxHeight = body.scrollHeight + 'px';
      body.addEventListener('transitionend', function h() {
        body.removeEventListener('transitionend', h);
        if (item.classList.contains('fv-open')) body.style.maxHeight = 'none';
      });
      if (icon) icon.className = 'ti ti-chevron-up';
    } else {
      if (body.style.maxHeight === 'none') body.style.maxHeight = body.scrollHeight + 'px';
      requestAnimationFrame(() => { body.style.maxHeight = '0'; });
      if (icon) icon.className = 'ti ti-chevron-down';
    }
  },

  /** 어휘 표현 항목 1개만 서재에 저장 */
  async _saveVocabEntry(btn) {
    const subId = btn.dataset.sub;
    const idx   = parseInt(btn.dataset.idx);
    const feedItem = (state.feedItems || []).find(f => f.subId === subId);
    const entry    = feedItem?.vocabEntries?.[idx];
    if (!entry) { toast('표현 데이터 없음', 'err'); return; }

    const cat   = feedItem.category  || 'en';
    const topic = feedItem.subCategory || feedItem.label || '표현';

    btn.disabled  = true;
    btn.innerHTML = '<span class="mob-spin"></span>';

    try {
      /* 검색·미리보기용 평탄 텍스트 — 렌더는 vocabEntries(구조화 데이터)로 하되
         text도 채워야 서버가 빈 텍스트로 거부하지 않고, 검색에도 걸림 */
      const text = [
        `[${topic}] ${entry.expression}`,
        `뜻: ${entry.meaning}`,
        entry.nuance          ? `뉘앙스: ${entry.nuance}`                : '',
        entry.sourceSentence  ? `예문: ${entry.sourceSentence}`          : '',
        entry.practiceSentence? `연습: ${entry.practiceSentence}`        : ''
      ].filter(Boolean).join('\n');

      await fetchJSON('/api/items', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({
          text, category: cat, source: 'daily-feed-entry', mode: this._modeEnum(),
          /* 대화문 등 배달 카드의 전체 구조를 그대로 넘겨 서재 상세도 동일하게 풍부히 렌더 */
          type: 'language', subCategory: topic, vocabEntries: [entry]
        })
      });

      btn.innerHTML = '<i class="ti ti-check"></i>';
      btn.style.color = '#16a34a';
      toast(`"${entry.expression}" 서재에 저장됐습니다!`, 'ok');
    } catch {
      btn.disabled  = false;
      btn.innerHTML = '<i class="ti ti-bookmark"></i>';
      toast('저장 실패', 'err');
    }
  },

  // ══════════════════════════════════════════════
  //  인문학 피드 카드 렌더러 — v27
  //  역사(history) / 명언(quote) / 고사성어(idiom)
  // ══════════════════════════════════════════════

  /** 인문학 피드 카드 — subType 기반 분기 */
  _cardFeedHumanities(item) {
    /* ⚠️ 서재에 저장된 배달 항목은 카드 본문이 feedData 안에 들어가고 최상위에는
       type:'humanities'만 남는다. 그대로 넘기면 subType이 없어 "인문학 지식"
       빈 카드가 떴다(2026-07 저장분에서 확인). feedData를 펼쳐서 렌더한다. */
    if (!item.subType && item.feedData?.subType) {
      item = { ...item.feedData, savedItemId: item._id || item.id, saved: true };
    }
    const subType = item.subType || '';
    if (subType === 'history') return this._cardHumHistory(item);
    if (subType === 'quote')   return this._cardHumQuote(item);
    if (subType === 'idiom')   return this._cardHumIdiom(item);
    if (subType === 'liber')   return this._cardHumLiber(item);
    if (subType === 'insight') return this._cardHumInsight(item);
    /* 알 수 없는 서브타입 폴백 */
    return `<div class="mob-card mob-hum-card"><div class="mob-hum-content"><div class="mob-hum-title">${item.title || '인문학 지식'}</div></div></div>`;
  },

  /** 깊이 읽기(deep layer) 섹션 — 10-05 "유식해진다는 느낌이 없다" 피드백으로 추가.
      그때 판(배경) → 오늘 알게 된 말 → 그 후, 그리고 지금 → 써먹는 한마디. 역사·고사성어·고전·인사이트 공용 */
  _humDeepHTML(deep, opt = {}) {
    if (!deep) return '';
    const sect = (lbl, body) => body ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">${lbl}</div>
        <div class="mob-hum-acc-body">${body}</div>
      </div>` : '';
    const terms = Array.isArray(deep.terms) && deep.terms.length ? `
      <div class="mob-hum-terms">${deep.terms.map(t => `
        <div class="mob-hum-term"><b>${t.t}</b><span>${t.d}</span></div>`).join('')}
      </div>` : '';
    const part = {
      background: sect(opt.bgLabel || '그때 판 — 왜 그런 일이', deep.background),
      terms:      terms ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">오늘 알게 된 말</div>${terms}
      </div>` : '',
      after:      sect(opt.afterLabel || '그 후, 그리고 지금', deep.after),
      talk:       deep.talk ? `
      <div class="mob-hum-acc-sect mob-hum-talk">
        <div class="mob-hum-acc-lbl">써먹는 한마디</div>
        <div class="mob-hum-talk-body">${deep.talk}</div>
      </div>` : '',
    };
    return (opt.only || ['background', 'terms', 'after', 'talk']).map(k => part[k]).join('');
  },

  /** 연재 다음 편 예고 — 역사를 하루 한 편씩 이어 읽게 한다 */
  _humSeriesNext(series) {
    if (!series || !series.next) return '';
    return `<div class="mob-hum-next"><span class="mob-hum-next-lbl">다음 편</span><span>${series.next}</span></div>`;
  },

  /** 역사 카드 v53 — Closed: 제목+교훈 / Expanded: Behind Story + Strategic Lesson */
  _cardHumHistory(item) {
    const s3Lines = (item.summary3 || '').replace(/\\n/g, '\n')
      .split('\n').map(l => l.trim().replace(/^[•\-·]\s*/, '')).filter(Boolean);

    const behindSect = item.behindStory ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">Behind Story</div>
        <div class="mob-hum-acc-body">${item.behindStory}</div>
      </div>` : '';

    const lessonBullets = s3Lines.map(l => `
      <div class="mob-hum-acc-bullet"><span class="mob-hum-acc-dot"></span><span>${l}</span></div>`).join('');

    const lessonSect = (lessonBullets || (item.lesson && s3Lines.length === 0)) ? `
      <div class="mob-hum-acc-sect mob-hum-acc-lesson">
        <div class="mob-hum-acc-lbl">Strategic Lesson</div>
        ${lessonBullets || `<div class="mob-hum-acc-body">${item.lesson}</div>`}
      </div>` : '';

    const deep = item.deep || null;
    const hasExpand = !!(behindSect || lessonSect || deep);
    /* ⚠️ item.summary(사건 본문 4~5문장)는 예전에 아예 렌더되지 않아 카드에 제목만 남았었다.
       DB 서빙 역사 항목은 summary3/lesson이 비어 있으므로 summary가 유일한 본문이다 — 지우지 말 것. */
    const frontLesson = item.lesson || s3Lines[0] || '';
    const bodyText    = item.summary || '';
    const subId = item.subId || '';
    const date  = item.date  || '';
    const isSaved = !!(item.saved || item.savedItemId);
    const saveBtn = subId ? `<button class="mob-hum-save-btn${isSaved ? ' saved' : ''}"
        data-sub="${subId}" data-date="${date}"
        onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
        title="${isSaved ? '이미 저장됨' : '서재에 저장'}"
        ${isSaved ? 'disabled' : ''}>
        <i class="ti ti-${isSaved ? 'bookmark-filled' : 'bookmark'}"></i>
      </button>` : '';

    return `
    <div class="mob-card mob-hum-card">
      <div class="mob-hum-badge-row">
        <span class="mob-hum-badge">${item.series
          ? `${item.field && item.field !== '역사' ? item.field : '연재'} · ${item.series.title} <b class="mob-hum-series-no">${item.series.no}/${item.series.total}</b>`
          : item.field && item.field !== '역사' ? `${item.field}${item.concept ? ` · ${item.concept}` : ''}` : `역사 · ${item.era || '세계사'}`}</span>
        <div class="mob-hum-badge-row-r">
          <span class="mob-hum-period">${[item.period, item.region].filter(Boolean).join(' · ')}</span>
          ${saveBtn}
        </div>
      </div>
      <div class="mob-hum-content">
        <div class="mob-hum-title">${item.title || '오늘의 역사'}</div>
        ${frontLesson ? `
        <div class="mob-hum-lesson">
          <span>${frontLesson}</span>
        </div>` : ''}
        ${this.diagramHTML?.(item) || ''}
        ${bodyText ? `<div class="mob-hum-behind-txt" style="padding:10px 0 0">${bodyText}</div>` : ''}
      </div>
      ${hasExpand ? `
      <button class="mob-hum-behind-btn" data-label="${deep ? '깊이 읽기 — 배경·용어·그 후' : '비하인드 스토리'}" onclick="event.stopPropagation();Mob._toggleBehindStory(this)">
        ${deep ? '깊이 읽기 — 배경·용어·그 후' : '비하인드 스토리'} 보기 <i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-hum-behind-panel">
        ${this._humDeepHTML(deep, { only: ['background'] })}${behindSect}${this._humDeepHTML(deep, { only: ['terms', 'after', 'talk'] })}${deep ? '' : lessonSect}
      </div>` : ''}
      ${this._humSeriesNext(item.series)}
    </div>`;
  },

  /** 오늘의 명언 카드 */
  _cardHumQuote(item) {
    const behindBlock = item.behindStory ? `
      <button class="mob-hum-behind-btn"
              onclick="event.stopPropagation();Mob._toggleBehindStory(this)">
        비하인드 스토리 보기 <i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-hum-behind-panel">
        <div class="mob-hum-behind-txt">${item.behindStory}</div>
        ${item.context ? `<div class="mob-hum-behind-context">맥락: ${item.context}</div>` : ''}
      </div>` : '';
    const subId = item.subId || '';
    const date  = item.date  || '';
    const isSaved = !!(item.saved || item.savedItemId);
    const saveBtn = subId ? `<button class="mob-hum-save-btn${isSaved ? ' saved' : ''}"
        data-sub="${subId}" data-date="${date}"
        onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
        title="${isSaved ? '이미 저장됨' : '서재에 저장'}"
        ${isSaved ? 'disabled' : ''}>
        <i class="ti ti-${isSaved ? 'bookmark-filled' : 'bookmark'}"></i>
      </button>` : '';

    return `
    <div class="mob-card mob-hum-card mob-hum-quote-card">
      <div class="mob-hum-badge-row">
        <span class="mob-hum-badge">오늘의 명언</span>
        <div class="mob-hum-badge-row-r">
          <span class="mob-hum-author-badge">${item.author || ''}</span>
          ${saveBtn}
        </div>
      </div>
      <div class="mob-hum-quote-wrap">
        <div class="mob-hum-quote-marks">"</div>
        <div class="mob-hum-quote-txt">${item.quoteKo || item.quote || ''}</div>
        ${item.quote && item.quoteKo ? `<div class="mob-hum-quote-orig">${item.quote}</div>` : ''}
        <div class="mob-hum-author-info">${item.authorInfo || item.author || ''}</div>
      </div>
      ${item.application ? `
      <div class="mob-hum-content">
        <div class="mob-hum-application">
          <span>${item.application}</span>
        </div>
      </div>` : ''}
      ${behindBlock}
    </div>`;
  },

  /** 오늘의 고전(LIBER) 카드 — 구절 + 책·저자 / Expanded: 직장인 관점 해설 */
  _cardHumLiber(item) {
    const subId = item.subId || '';
    const date  = item.date  || '';
    const isSaved = !!(item.saved || item.savedItemId);
    const saveBtn = subId ? `<button class="mob-hum-save-btn${isSaved ? ' saved' : ''}"
        data-sub="${subId}" data-date="${date}"
        onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
        title="${isSaved ? '이미 저장됨' : '서재에 저장'}" ${isSaved ? 'disabled' : ''}>
        <i class="ti ti-${isSaved ? 'bookmark-filled' : 'bookmark'}"></i>
      </button>` : '';
    /* 배경(그 사람이 누구였나·이 말이 나온 장면)이 먼저, 직장 적용은 그 다음.
       순서가 중요하다 — 조언부터 나오면 읽히지 않는다. */
    const backSect = item.backstory ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">그때 무슨 일이</div>
        <div class="mob-hum-acc-body">${item.backstory}</div>
      </div>` : '';
    const ctxSect = item.context ? `
      <div class="mob-hum-acc-sect mob-hum-acc-lesson">
        <div class="mob-hum-acc-lbl">오늘의 나에게</div>
        <div class="mob-hum-acc-body">${item.context}</div>
      </div>` : '';
    const deep = item.deep || null;
    const lbl = deep ? '깊이 읽기 — 그 사람·그 시대·그 후' : (item.backstory ? '이야기' : '해설');
    const ctxBlock = (backSect || ctxSect || deep) ? `
      <button class="mob-hum-behind-btn" data-label="${lbl}" onclick="event.stopPropagation();Mob._toggleBehindStory(this)">
        ${lbl} 보기 <i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-hum-behind-panel">
        ${this._humDeepHTML(deep, { only: ['background'], bgLabel: '그 사람, 그 시대' })}${backSect}${this._humDeepHTML(deep, { only: ['terms', 'after'], afterLabel: '이 말이 걸어온 길' })}${ctxSect}${this._humDeepHTML(deep, { only: ['talk'] })}
      </div>` : '';

    return `
    <div class="mob-card mob-hum-card mob-hum-quote-card">
      <div class="mob-hum-badge-row">
        <span class="mob-hum-badge">오늘의 고전</span>
        <div class="mob-hum-badge-row-r">
          <span class="mob-hum-author-badge">${item.book || ''}</span>
          ${saveBtn}
        </div>
      </div>
      <div class="mob-hum-quote-wrap">
        <div class="mob-hum-quote-marks">"</div>
        <div class="mob-hum-quote-txt">${item.quote || ''}</div>
        <div class="mob-hum-author-info">${item.author || ''}${item.source ? ` · ${item.source}` : ''}</div>
      </div>
      ${(item.deep?.lesson || item.theme) ? `
      <div class="mob-hum-content">
        ${item.deep?.lesson ? `<div class="mob-hum-lesson"><span>${item.deep.lesson}</span></div>`
          : `<div class="mob-hum-application"><span>주제 — ${item.theme}</span></div>`}
      </div>` : ''}
      ${ctxBlock}
    </div>`;
  },

  /** 오늘의 인사이트 카드 — 헤드라인+본문 / Expanded: 실전 사례 + 오늘의 질문 */
  _cardHumInsight(item) {
    const subId = item.subId || '';
    const date  = item.date  || '';
    const isSaved = !!(item.saved || item.savedItemId);
    const saveBtn = subId ? `<button class="mob-hum-save-btn${isSaved ? ' saved' : ''}"
        data-sub="${subId}" data-date="${date}"
        onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
        title="${isSaved ? '이미 저장됨' : '서재에 저장'}" ${isSaved ? 'disabled' : ''}>
        <i class="ti ti-${isSaved ? 'bookmark-filled' : 'bookmark'}"></i>
      </button>` : '';
    const deep = item.deep || null;
    const lbl = deep ? '깊이 읽기 — 어디서 나온 개념인가' : '더 알아보기';
    const expand = (item.realLife || item.question || deep) ? `
      <button class="mob-hum-behind-btn" data-label="${lbl}" onclick="event.stopPropagation();Mob._toggleBehindStory(this)">
        ${lbl} 보기 <i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-hum-behind-panel">
        ${this._humDeepHTML(deep, { only: ['background'], bgLabel: '이 개념이 나온 곳' })}
        ${item.realLife ? `<div class="mob-hum-acc-sect"><div class="mob-hum-acc-lbl">실전 사례</div><div class="mob-hum-acc-body">${item.realLife}</div></div>` : ''}
        ${this._humDeepHTML(deep, { only: ['terms', 'after', 'talk'], afterLabel: '더 넓게 보면' })}
        ${item.question ? `<div class="mob-hum-acc-sect mob-hum-acc-lesson"><div class="mob-hum-acc-lbl">오늘의 질문</div><div class="mob-hum-acc-body">${item.question}</div></div>` : ''}
      </div>` : '';

    return `
    <div class="mob-card mob-hum-card">
      <div class="mob-hum-badge-row">
        <span class="mob-hum-badge">${item.label || '인사이트'}</span>
        <div class="mob-hum-badge-row-r">${saveBtn}</div>
      </div>
      <div class="mob-hum-content">
        <div class="mob-hum-title">${item.topic || ''}</div>
        ${item.headline ? `<div class="mob-hum-lesson"><span>${item.headline}</span></div>` : ''}
        ${item.body ? `<div class="mob-hum-behind-txt" style="padding:10px 0 0">${item.body}</div>` : ''}
      </div>
      ${expand}
    </div>`;
  },

  /** 고사성어 카드 v53 — Closed: 성어+뜻+출처 / Expanded: 유래+Strategic Lesson */
  _cardHumIdiom(item) {
    /* ⚠️ origin이 진짜 '유래', story(=example)는 한 문장짜리 예문이다.
       예전엔 예문에 '유래 이야기' 라벨이 붙고 유래는 닫힌 카드에 작게만 나와서 내용이 없어 보였다. */
    const originSect = item.origin ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">유래</div>
        <div class="mob-hum-acc-body">${item.origin}</div>
      </div>` : '';

    const storySect = item.story ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">이렇게 쓴다</div>
        <div class="mob-hum-acc-body">${item.story}</div>
      </div>` : '';

    const behindSect = item.behindStory ? `
      <div class="mob-hum-acc-sect">
        <div class="mob-hum-acc-lbl">Behind Story</div>
        <div class="mob-hum-acc-body">${item.behindStory}</div>
      </div>` : '';

    const applSect = item.application ? `
      <div class="mob-hum-acc-sect mob-hum-acc-lesson">
        <div class="mob-hum-acc-lbl">Strategic Lesson</div>
        <div class="mob-hum-acc-body">${item.application}</div>
      </div>` : '';

    const deep = item.deep || null;
    const hasExpand = !!(originSect || storySect || behindSect || applSect || deep);
    const subId = item.subId || '';
    const date  = item.date  || '';
    const isSaved = !!(item.saved || item.savedItemId);
    const saveBtn = subId ? `<button class="mob-hum-save-btn${isSaved ? ' saved' : ''}"
        data-sub="${subId}" data-date="${date}"
        onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
        title="${isSaved ? '이미 저장됨' : '서재에 저장'}"
        ${isSaved ? 'disabled' : ''}>
        <i class="ti ti-${isSaved ? 'bookmark-filled' : 'bookmark'}"></i>
      </button>` : '';

    return `
    <div class="mob-card mob-hum-card mob-hum-idiom-card">
      <div class="mob-hum-badge-row">
        <span class="mob-hum-badge">고사성어</span>
        <div class="mob-hum-badge-row-r">
          <span class="mob-hum-hanja">${item.hanja || ''}</span>
          ${saveBtn}
        </div>
      </div>
      <div class="mob-hum-content">
        <div class="mob-hum-idiom-title">${item.idiom || item.title || ''}</div>
        ${item.meaning ? `<div class="mob-hum-meaning">${item.meaning}</div>` : ''}
        ${item.deep?.lesson ? `<div class="mob-hum-lesson" style="margin-top:10px"><span>${item.deep.lesson}</span></div>` : ''}
      </div>
      ${hasExpand ? `
      <button class="mob-hum-behind-btn" data-label="${deep ? '깊이 읽기 — 그 시대·한자·쓰임' : '자세히'}" onclick="event.stopPropagation();Mob._toggleBehindStory(this)">
        ${deep ? '깊이 읽기 — 그 시대·한자·쓰임' : '자세히'} 보기 <i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-hum-behind-panel">
        ${this._humDeepHTML(deep, { only: ['background'], bgLabel: '그 시대, 그 사람들' })}${originSect}${this._humDeepHTML(deep, { only: ['terms'] })}${storySect}${applSect}${behindSect}${this._humDeepHTML(deep, { only: ['after', 'talk'], afterLabel: '이 말이 걸어온 길' })}
      </div>` : ''}
    </div>`;
  },

  /** 비하인드 스토리 아코디언 토글 */
  _toggleBehindStory(btn) {
    const panel = btn.nextElementSibling;
    if (!panel) return;
    const isOpen = panel.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    /* 전에는 어느 카드든 '비하인드 스토리'로 라벨이 바뀌었다 — 카드별 라벨(data-label) 유지 */
    const lbl = btn.dataset.label || '비하인드 스토리';
    btn.innerHTML = isOpen
      ? `${lbl} 접기 <i class="ti ti-chevron-up"></i>`
      : `${lbl} 보기 <i class="ti ti-chevron-down"></i>`;
  },

  /** 오늘의 지식 배달 카드 (type: 'daily_delivery') — v26 프리미엄 아카이브 리포트 */
  _cardDailyDelivery(item) {
    const id       = item._id || item.id || '';
    const title    = item.title   || '오늘의 지식';
    const concepts = item.concepts || [];
    const summary3 = (item.summary3 || item.text || '').replace(/\\n/g, '\n');
    const reminder = item.reminder || item.summary || '';
    const cat      = item.category || 'inbox';
    const catLabel = this._catLabel(cat);
    const rawD     = item.createdAt || item.savedAt || '';

    const DOW     = ['일','월','화','수','목','금','토'];
    const dateStr = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? '오늘' : `${d.getMonth()+1}/${d.getDate()}`; })()
      : '오늘';
    const dayName = rawD
      ? (() => { const d = new Date(rawD); return isNaN(d) ? '' : DOW[d.getDay()] + '요일'; })()
      : '';

    /* 미니 키워드 칩 — concepts 첫 2개 term, 접혔을 때도 항상 노출 */
    const kwChips = concepts.slice(0, 2)
      .filter(c => c.term)
      .map(c => `<span class="mob-dlv-kw-chip">${c.term}</span>`)
      .join('');

    /* 3줄 요약 bullet 파싱 */
    const s3Lines = summary3
      .split('\n')
      .map(l => l.trim().replace(/^[•\-·]\s*/, ''))
      .filter(Boolean);
    const s3HTML = s3Lines.map(l => `
      <div class="mob-dlv-s3-line">
        <span class="mob-dlv-s3-dot"></span>
        <span>${l}</span>
      </div>`).join('');

    /* 핵심 개념 카드 */
    const conceptsHTML = concepts.slice(0, 3).map(c => `
      <div class="mob-dlv-concept">
        <span class="mob-dlv-concept-term">${c.term || ''}</span>
        <span class="mob-dlv-concept-desc">${c.desc || ''}</span>
      </div>`).join('');

    return `
    <div class="mob-card mob-dlv-card" data-id="${id}">
      <div class="mob-dlv-badge-row">
        <span class="mob-dlv-badge">${dayName ? dayName + ' · ' : ''}${catLabel}</span>
        <div class="mob-dlv-badge-right">
          <span class="mob-dlv-date">${dateStr}</span>
          <button class="mob-dlv-save-btn"
                  onclick="event.stopPropagation();Mob._saveDeliveryCard('${id}',this)"
                  title="서재에 저장">
            <i class="ti ti-bookmark"></i>
          </button>
        </div>
      </div>
      <div class="mob-dlv-title-row">
        <span class="mob-dlv-title-txt">${title}</span>
        <i class="ti ti-chevron-down mob-dlv-chevron"></i>
      </div>
      ${kwChips ? `<div class="mob-dlv-kw-row">${kwChips}</div>` : ''}
      <div class="mob-dlv-detail">
        ${s3HTML ? `<div class="mob-dlv-summary3">${s3HTML}</div>` : ''}
        ${conceptsHTML ? `<div class="mob-dlv-concepts">${conceptsHTML}</div>` : ''}
        ${reminder ? `
        <div class="mob-dlv-reminder">
          <span>${reminder}</span>
        </div>` : ''}
      </div>
    </div>`;
  },

  /** 데일리 배달 카드 → 서재에 복사 저장 */
  async _saveDeliveryCard(id, btn) {
    const item = state.items.find(i => (i._id || i.id) === id);
    if (!item) { toast('데이터를 찾을 수 없습니다', 'err'); return; }

    btn.disabled  = true;
    btn.innerHTML = '<span class="mob-spin"></span>';

    try {
      const text = [
        item.title || '오늘의 지식',
        item.summary3 || '',
        ...(item.concepts || []).map(c => `▸ ${c.term}: ${c.desc}`),
        item.reminder ? `${item.reminder}` : ''
      ].filter(Boolean).join('\n');

      await fetchJSON('/api/items', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ text, category: item.category || 'inbox', source: 'daily-delivery', mode: this._modeEnum() })
      });

      btn.innerHTML = '<i class="ti ti-check"></i>';
      btn.style.color = '#16a34a';
      toast(`"${item.title}" 서재에 저장됐습니다!`, 'ok');
    } catch {
      btn.disabled  = false;
      btn.innerHTML = '<i class="ti ti-bookmark"></i>';
      toast('저장 실패', 'err');
    }
  },

  /** 배달 피드 — 시황 카드 v53 (지표 미니배너 + 아코디언 상세) */
  _cardFeedMarket(item) {
    const terms      = (item.aiEconomicKnowledge || []).slice(0, 3);
    const indicators = item.indicators || [];
    const subId      = item.subId || '';
    const date       = item.date  || '';

    // 상단 지표 칩 (최대 3개)
    const topInds = indicators.slice(0, 3);
    const indMiniHTML = topInds.length ? `
    <div class="mob-mkt-ind-mini">
      ${topInds.map(ind => `
        <div class="mob-mkt-ind-chip ${ind.dir || ''}">
          <span class="mob-mkt-ind-name">${ind.name}</span>
          <span class="mob-mkt-ind-val">${ind.value}</span>
          <span class="mob-mkt-ind-chg">${ind.dir === 'up' ? '▲' : '▼'} ${ind.change}</span>
        </div>`).join('')}
    </div>` : '';

    // 전체 지표 배너 (펼침 내부)
    const indFullHTML = indicators.length ? `
    <div class="mob-feed-indicators">
      ${indicators.map(ind => `
        <div class="mob-feed-ind-item ${ind.dir || ''}">
          <div class="mob-feed-ind-name">${ind.name}</div>
          <div class="mob-feed-ind-value">${ind.value}</div>
          <div class="mob-feed-ind-change">${ind.dir === 'up' ? '▲' : '▼'} ${ind.change}</div>
        </div>`).join('')}
    </div>` : '';

    // 3줄 요약
    const s3Lines = (item.summary3 || '').replace(/\\n/g, '\n').split('\n').filter(l => l.trim());
    const summary3HTML = s3Lines.length ? `
    <div class="mob-feed-summary3">
      ${s3Lines.map(l => `<div class="mob-feed-s3-line">${l.trim()}</div>`).join('')}
    </div>` : '';

    // 체크포인트
    const checkpoints = item.checkpoints || [];
    const checkHTML = checkpoints.length ? `
    <div class="mob-feed-checkpoints">
      <div class="mob-feed-check-label"><i class="ti ti-checkbox"></i> 오늘 장 필수 체크</div>
      ${checkpoints.map((c, idx) => `
        <div class="mob-feed-check-item">
          <span class="mob-feed-check-num">${idx + 1}</span>
          <span>${c}</span>
        </div>`).join('')}
    </div>` : '';

    // 핵심 경제 용어
    const termsHTML = terms.map(t => `
      <div class="mob-feed-econ-item">
        <span class="mob-feed-econ-term">${t.term || ''}</span>
        <span class="mob-feed-econ-importance">${t.importance || ''}</span>
        ${t.connection ? `<span class="mob-feed-econ-connection">${t.connection}</span>` : ''}
      </div>`).join('');

    const hasDetail = !!(indFullHTML || summary3HTML || checkHTML || termsHTML);

    /* 실시간 지표 여부 배지 — 장중(현재가) / 마감(종가) / 미조회(추정치) 구분 */
    let liveBadgeHTML = '';
    if (item.isLive) {
      const asOfLabel = item.dataAsOf
        ? new Date(item.dataAsOf).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
        : '';
      const state = item.marketClosed === true ? '마감' : item.marketClosed === false ? '장중' : '실시간';
      liveBadgeHTML = `<span class="mob-mkt-live-badge ${item.marketClosed ? 'closed' : 'live'}">
        <i class="ti ti-broadcast"></i> ${state}${asOfLabel ? ` · ${asOfLabel} 기준` : ''}
      </span>`;
    }

    const isSavedMkt = !!(item.saved || item.savedItemId);
    return `
    <div class="mob-card mob-card-feed mob-card-feed-market" data-id="">
      <div class="mob-feed-card-hd">
        <span class="mob-feed-badge mob-feed-badge-market">${item.label || '시황'}</span>
        <div class="mob-feed-card-hd-r">
          ${liveBadgeHTML}
          <span class="mob-feed-card-date">${date}</span>
          ${subId ? `<button class="mob-feed-card-save-btn${isSavedMkt ? ' saved' : ''}"
              data-sub="${subId}" data-date="${date}"
              onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)"
              title="${isSavedMkt ? '이미 저장됨' : '서재에 저장'}"
              ${isSavedMkt ? 'disabled' : ''}>
              <i class="ti ti-${isSavedMkt ? 'bookmark-filled' : 'bookmark'}"></i>
            </button>` : ''}
        </div>
      </div>
      <div class="mob-card-title">${item.title || '오늘의 시황'}</div>
      ${item.summary ? `<div class="mob-card-summary">${item.summary}</div>` : ''}
      ${indMiniHTML}
      ${hasDetail ? `
      <button class="mob-mkt-expand-btn" onclick="event.stopPropagation();Mob._toggleMarketCard(this)">
        <span>상세 분석 보기</span><i class="ti ti-chevron-down"></i>
      </button>
      <div class="mob-mkt-expand-body">
        ${indFullHTML}
        ${summary3HTML}
        ${checkHTML}
        ${termsHTML ? `<div class="mob-feed-econ-list">
          <div class="mob-feed-econ-label"><i class="ti ti-bookmark"></i> 오늘의 핵심 용어</div>
          ${termsHTML}
        </div>` : ''}
      </div>` : ''}
      <div class="mob-feed-card-ft">
        <button class="mob-feed-save-btn" onclick="event.stopPropagation();Mob._saveFeedToArchive('${subId}','${date}',this)">
          <i class="ti ti-device-floppy"></i> 서재에 저장
        </button>
        <span class="mob-feed-ai-tag">${item.aiGenerated ? 'AI 생성' : '샘플'}</span>
      </div>
    </div>`;
  },

  _toggleMarketCard(btn) {
    const card = btn.closest('.mob-card-feed-market');
    const body = card?.querySelector('.mob-mkt-expand-body');
    if (!body) return;
    const isOpen = card.classList.toggle('mkt-open');
    const lbl    = btn.querySelector('span');
    const icon   = btn.querySelector('i');
    if (isOpen) {
      body.style.maxHeight = body.scrollHeight + 'px';
      body.addEventListener('transitionend', function h() {
        body.removeEventListener('transitionend', h);
        if (card.classList.contains('mkt-open')) body.style.maxHeight = 'none';
      });
      if (lbl)  lbl.textContent = '접기';
      if (icon) icon.className  = 'ti ti-chevron-up';
    } else {
      if (body.style.maxHeight === 'none') body.style.maxHeight = body.scrollHeight + 'px';
      requestAnimationFrame(() => { body.style.maxHeight = '0'; });
      if (lbl)  lbl.textContent = '상세 분석 보기';
      if (icon) icon.className  = 'ti ti-chevron-down';
    }
  },

  /** 배달 피드 아이템 → 서재 저장 (아이콘 버튼 / 텍스트 버튼 공용) */
  async _saveFeedToArchive(subId, date, btn) {
    if (!subId || !date) return;
    const isIconBtn = btn.classList.contains('mob-hum-save-btn') ||
                      btn.classList.contains('mob-feed-card-save-btn');
    try {
      btn.disabled  = true;
      btn.innerHTML = isIconBtn ? '<span class="mob-spin"></span>' : '<span class="mob-spin"></span> 저장 중…';
      const data = await fetchJSON(`/api/daily-feed/${date}/${subId}/save`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ mode: this._modeEnum() })
      });
      if (data.success) {
        btn.classList.add('saved');
        btn.innerHTML    = isIconBtn
          ? '<i class="ti ti-bookmark-filled"></i>'
          : '<i class="ti ti-check"></i> 저장됨';
        btn.style.cursor = 'default';
        btn.title        = '이미 저장됨';
        /* 같은 subId+date를 공유하는 모든 저장 버튼 동기화 */
        document.querySelectorAll(
          `[data-sub="${subId}"][data-date="${date}"]`
        ).forEach(b => {
          if (b === btn) return;
          b.disabled   = true;
          b.classList.add('saved');
          b.title      = '이미 저장됨';
          const isIco  = b.classList.contains('mob-hum-save-btn') ||
                         b.classList.contains('mob-feed-card-save-btn');
          b.innerHTML  = isIco
            ? '<i class="ti ti-bookmark-filled"></i>'
            : '<i class="ti ti-check"></i> 저장됨';
        });
        /* 서재 캐시 무효화 — 다음 서재 탭 진입 시 fresh fetch */
        state.libraryLoaded = false;
        toast('서재에 저장됐습니다!', 'ok');
      } else {
        throw new Error(data.error || '저장 실패');
      }
    } catch {
      btn.disabled  = false;
      btn.classList.remove('saved');
      btn.innerHTML = isIconBtn
        ? '<i class="ti ti-bookmark"></i>'
        : '<i class="ti ti-device-floppy"></i> 서재에 저장';
      toast('저장에 실패했습니다', 'error');
    }
  },

});


/* ② 배달 뷰 + 배달 설정 ───────────────────────────────────── */
Object.assign(Mob, {

  /* ══════════════════════════════════════════
     배달 뷰
  ══════════════════════════════════════════ */
  async _loadFeedView(forceRefresh = false) {
    const content = el('mobFeedViewContent');
    const dateEl  = el('feedViewDate');
    if (!content) return;

    if (state.feedLoaded && !forceRefresh) {
      if (state.pendingFeedFilter) {
        state.activeFeedFilter  = state.pendingFeedFilter;
        state.pendingFeedFilter = null;
        this._renderFeedView();
      }
      return;
    }

    const today = new Date();
    if (dateEl) dateEl.textContent = today.toLocaleDateString('ko-KR',
      { year:'numeric', month:'long', day:'numeric', weekday:'long' });

    content.innerHTML = `<div class="mob-loading"><span class="mob-spin"></span> 불러오는 중…</div>`;

    try {
      /* ── 1단계: 캐시 상태 빠른 확인 (8초 타임아웃) ── */
      let allReady = false;
      try {
        const status = await fetchJSON('/api/daily-feed/status', {}, 8000);
        allReady = !!status?.allReady;
      } catch { /* 상태 확인 실패해도 계속 진행 */ }

      /* ── 2단계: 캐시 있으면 빠른 경로, 없으면 생성 안내 후 대기 ── */
      if (!allReady) {
        content.innerHTML = `<div class="mob-loading">
          <span class="mob-spin"></span>
          <span style="display:block;margin-top:8px;font-size:13px;color:var(--text-2)">
            AI 피드 생성 중…<br>
            <small style="color:var(--text-3)">최초 생성은 30~60초 걸릴 수 있어요</small>
          </span>
        </div>`;
      }

      /* 캐시 히트면 20초, 생성 필요하면 120초 */
      const timeoutMs = allReady ? 20000 : 120000;
      const data = await fetchJSON(`/api/daily-feed?mode=${this._modeEnum()}`, {}, timeoutMs);
      state.feedItems = parseFeedsArray(data.items ?? data.feeds ?? data);

      if (state.pendingFeedFilter) {
        state.activeFeedFilter  = state.pendingFeedFilter;
        state.pendingFeedFilter = null;
      }

      this._renderFeedView();
      state.feedLoaded = true;
      const badge = el('mobFeedBadge');
      if (badge) badge.hidden = true;

    } catch (e) {
      const isTimeout = e?.name === 'AbortError' || (e?.message || '').includes('abort');
      content.innerHTML = `
        <div class="mob-loading" style="color:#ef4444;gap:12px">
          <i class="ti ti-alert-circle" style="font-size:28px"></i>
          <span style="font-size:13.5px;font-weight:600">
            ${isTimeout ? '피드 생성 시간 초과' : '피드 불러오기 실패'}
          </span>
          <span style="font-size:12px;color:var(--text-3)">
            ${isTimeout ? '서버가 바쁘거나 AI 응답이 지연됐어요.' : (e?.message || '')}
          </span>
          <button onclick="Mob._loadFeedView(true)"
            style="margin-top:4px;padding:8px 20px;border-radius:8px;border:none;
                   background:#6366f1;color:#fff;font-size:13px;font-weight:600;cursor:pointer">
            다시 시도
          </button>
          <button onclick="Mob.switchView('manage',el('bnManage'))"
            style="padding:6px 16px;border-radius:8px;border:1.5px solid var(--border);
                   background:transparent;color:var(--text-2);font-size:12px;cursor:pointer">
            관리탭에서 지금 생성
          </button>
        </div>`;
    }
  },

  _renderFeedView() {
    const content = el('mobFeedViewContent');
    if (!content) return;

    const items = state.feedItems;
    if (!items || items.length === 0) {
      el('feedFilterBar').innerHTML = '';
      content.innerHTML = `<div class="mob-loading">
        <i class="ti ti-mood-empty"></i> 오늘의 배달 피드가 없어요.<br>
        <small style="color:var(--text-3);margin-top:6px;display:block">관리탭 → 지금 생성을 눌러보세요!</small>
      </div>`;
      return;
    }

    /* ── 필터 칩 바 빌드 ── */
    el('feedFilterBar').innerHTML = this._buildFeedFilterBar(items);

    /* ── 현재 필터에 맞는 아이템 렌더 ── */
    this._renderFeedItems(state.activeFeedFilter);

    /* ── 컨텐츠 영역 onclick 위임 (아코디언·비하인드·저장 등 기존 기능 전부 유지) ── */
    content.onclick = e => {
      const card = e.target.closest('.mob-card');
      if (!card) return;

      /* mob-dlv-card: 데일리 배달 카드 아코디언 */
      if (card.classList.contains('mob-dlv-card')) {
        card.classList.toggle('expanded');
        return;
      }
      /* mob-card-v: 세로형 아카이브 카드 */
      if (card.classList.contains('mob-card-v')) {
        if (!card.classList.contains('no-detail')) card.classList.toggle('expanded');
        return;
      }
      /* 기타 archive 카드 → 인라인 아코디언 확장 */
      const id = card.dataset.id;
      if (id) this._toggleDetail(card, id);
    };
  },

  /* 지식 한줌(다중 지식 슬롯 포함)과 오늘의 지혜는 칩·필터에서 한 묶음으로 본다 */
  _feedGroupOf(item) {
    const subId = item.subId || '';
    if (subId === 'daily_wisdom' || subId.startsWith('daily_knowledge_')) return 'daily_knowledge';
    return subId;
  },

  /* 배달 카드 순서 — 지식 슬롯(1, 2, 3…)을 번호순으로 묶고 오늘의 지혜는 그 바로 뒤에 배치 */
  _orderFeeds(items) {
    const isKnow = i => i.subId === 'daily_knowledge' || String(i.subId || '').startsWith('daily_knowledge_');
    const slotNo = i => (i.subId === 'daily_knowledge' ? 1 : Number(String(i.subId || '').split('_').pop()) || 99);
    const knows  = items.filter(isKnow).sort((a, b) => slotNo(a) - slotNo(b));
    const wisdom = items.filter(i => i.subId === 'daily_wisdom');
    const others = items.filter(i => !isKnow(i) && i.subId !== 'daily_wisdom');
    return [...others, ...knows, ...wisdom];
  },

  /* 배달탭 필터 칩 HTML 빌드 */
  _buildFeedFilterBar(items) {
    const seen  = new Set();
    const chips = [];

    items.forEach(item => {
      const subId = this._feedGroupOf(item);
      if (subId && !seen.has(subId)) {
        seen.add(subId);
        const c = FEED_CHIP_MAP[subId] || { icon: '📚', label: item.label || subId };
        chips.push({ subId, ...c });
      }
    });

    if (chips.length === 0) return '';

    const activeFilter = state.activeFeedFilter;

    let html = `<button class="mob-feed-chip${activeFilter === 'all' ? ' active' : ''}"
                        onclick="Mob._onFeedChip('all', this)">전체</button>`;
    chips.forEach(c => {
      const isActive = activeFilter === c.subId;
      /* inline style 금지 — active 토글 시 CSS 충돌 방지. 색상은 data 속성으로만 보관 */
      html += `<button class="mob-feed-chip${isActive ? ' active' : ''}"
                       data-color="${c.color}"
                       onclick="Mob._onFeedChip('${c.subId}', this)">
                 ${c.icon} ${c.label}
               </button>`;
    });
    return html;
  },

  /* 필터 칩 클릭 핸들러 */
  _onFeedChip(cat, chipEl) {
    if (state.activeFeedFilter === cat) return;  /* 동일 칩 재클릭 시 불필요한 재렌더 방지 */
    state.activeFeedFilter = cat;
    el('feedFilterBar')?.querySelectorAll('.mob-feed-chip').forEach(c => {
      c.classList.toggle('active', c === chipEl);
    });
    this._renderFeedItems(cat);
  },

  /* 현재 필터로 배달 피드 아이템 렌더 */
  _renderFeedItems(filter) {
    const content = el('mobFeedViewContent');
    if (!content) return;

    const items  = this._orderFeeds(state.feedItems || []);
    /* 저장된 화면 상태 등에서 옛 'daily_wisdom' 필터가 들어와도 지식 한줌 묶음으로 본다 */
    if (filter && filter !== 'all') filter = this._feedGroupOf({ subId: filter });
    const filtered = filter === 'all'
      ? items
      : items.filter(item => this._feedGroupOf(item) === filter);

    if (filtered.length === 0) {
      content.innerHTML = `<div class="mob-loading">
        <i class="ti ti-mood-empty"></i> 해당 카테고리 피드가 없어요
      </div>`;
      return;
    }

    let html = '';
    filtered.forEach(item => { html += this.cardHTML(item); });
    content.innerHTML = html;
  },

  async checkFeedBadge() {
    try {
      const data  = await fetchJSON('/api/daily-feed/status', {}, 10000);
      const badge = el('mobFeedBadge');
      if (badge && data.hasNew) badge.hidden = false;
    } catch {}
  },

  openFeed() { this.switchView('feed', el('bnFeed')); },

  /* ══════════════════════════════════════════
     배달 설정 패널 렌더링 v25 — 영어·중국어·미국시황·한국시황 4종 아코디언
  ══════════════════════════════════════════ */
  _renderDeliverySettings(data) {
    const user    = data?.user  || {};
    const feeds   = data?.available_feeds || [];
    const enabled = new Set(user.enabled_feeds || []);
    const cfg     = user.feed_settings || {};   /* { en_expr:{}, zh_expr:{}, us_market:{}, kr_market:{} } */

    /* 배달 시간 */
    const timeInput = el('dpDeliveryTime');
    if (timeInput) timeInput.value = user.delivery_time || '07:30';

    /* 배달 알림 버튼 상태 동기화 */
    this._refreshPushStatus();

    /* 허용 피드: 언어 2 + 지식 한줌 1 — 역사/명언/고사성어/고전/인사이트는 daily_knowledge 하나로 합쳐졌다.
       시황(미국·한국)은 11-29 앱 재구성 때 없앴다 */
    const ALLOWED_IDS = ['en_expr', 'zh_expr', 'daily_knowledge'];
    const filtered         = feeds.filter(f => ALLOWED_IDS.includes(f.id));
    const langFeeds        = filtered.filter(f => f.type === 'language'   || f.id.includes('expr'));
    const marketFeeds      = filtered.filter(f => f.type === 'market'     || f.id.includes('market'));
    const humanitiesFeeds  = filtered.filter(f => f.type === 'humanities' || f.id === 'daily_knowledge');

    /* ── 공통: 아코디언 행 + 패널 래퍼 생성기 ── */
    const wrapPanel = (sub, badgeTxt, panelBody) => `
      <div class="mvw-dp-sub-item mvw-dp-sub-item--cfg" id="${sub.id}Row">
        <div class="mvw-dp-sub-info" style="cursor:pointer"
             onclick="Mob._toggleFeedDetail('${sub.id}')">
          <div class="mvw-dp-sub-text">
            <div class="mvw-dp-sub-name">${sub.label}
              <span class="mvw-en-cfg-badge" id="${sub.id}Badge">${badgeTxt}</span>
            </div>
            <div class="mvw-dp-sub-desc">${sub.desc || ''}</div>
          </div>
          <i class="ti ti-chevron-down mvw-en-detail-chevron" id="${sub.id}Chevron"></i>
        </div>
        <label class="mvw-dp-toggle" style="flex-shrink:0">
          <input type="checkbox" id="sub_${sub.id}" ${enabled.has(sub.id) ? 'checked' : ''}/>
          <span class="mvw-dp-toggle-track"><span class="mvw-dp-toggle-thumb"></span></span>
        </label>
      </div>
      <div class="mvw-en-panel" id="${sub.id}Panel">
        <div class="mvw-en-inner">
          ${panelBody}
          <button class="mvw-en-save-btn" id="${sub.id}SaveBtn"
                  onclick="Mob._saveFeedSettings('${sub.id}')">
            <i class="ti ti-device-floppy"></i> 상세 옵션 저장
          </button>
        </div>
      </div>`;

    /* ── 언어 피드(영어/중국어) 패널 본문 ── */
    const langPanelBody = (feedId, themeOpts, defCount) => {
      const c = cfg[feedId]?.count  || defCount;
      const l = cfg[feedId]?.level  || 'intermediate';
      const t = cfg[feedId]?.themes || [];
      return `
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">📦 배달 개수</div>
          <div class="mvw-chip-group" id="${feedId}CountChips">
            ${[5,7,10].map(n => `
            <button class="mvw-chip-btn${c===n?' active':''}" data-val="${n}"
                    onclick="Mob._selectChip(this,'${feedId}CountChips')">${n}개</button>`).join('')}
          </div>
        </div>
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">🎯 집중 테마
            <span class="mvw-en-note">중복 선택 가능</span></div>
          <div class="mvw-theme-list">
            ${themeOpts.map(o => `
            <label class="mvw-theme-item">
              <input type="checkbox" value="${o.val}" ${t.includes(o.val)?'checked':''}/>
              <span class="mvw-theme-item-txt">${o.label}</span>
            </label>`).join('')}
          </div>
        </div>
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">📊 난이도</div>
          <div class="mvw-level-group">
            <label class="mvw-level-item${l==='beginner'?' active':''}">
              <input type="radio" name="${feedId}Level" value="beginner"
                     ${l==='beginner'?'checked':''}
                     onchange="this.closest('.mvw-level-group').querySelectorAll('.mvw-level-item').forEach(x=>x.classList.remove('active'));this.closest('.mvw-level-item').classList.add('active')"/>
              <span>🌱 초급 <small>(Beginner)</small></span>
            </label>
            <label class="mvw-level-item${l==='intermediate'?' active':''}">
              <input type="radio" name="${feedId}Level" value="intermediate"
                     ${l==='intermediate'?'checked':''}
                     onchange="this.closest('.mvw-level-group').querySelectorAll('.mvw-level-item').forEach(x=>x.classList.remove('active'));this.closest('.mvw-level-item').classList.add('active')"/>
              <span>🌿 중급 <small>(Intermediate)</small></span>
            </label>
            <label class="mvw-level-item${l==='advanced'?' active':''}">
              <input type="radio" name="${feedId}Level" value="advanced"
                     ${l==='advanced'?'checked':''}
                     onchange="this.closest('.mvw-level-group').querySelectorAll('.mvw-level-item').forEach(x=>x.classList.remove('active'));this.closest('.mvw-level-item').classList.add('active')"/>
              <span>🔥 고급 <small>(Advanced)</small></span>
            </label>
          </div>
        </div>`;
    };

    /* ── 시황 피드(미국/한국) 패널 본문 ── */
    const marketPanelBody = (feedId) => {
      const mc = cfg[feedId]?.is_market_centric !== false;  /* 기본 true */
      const ma = cfg[feedId]?.is_macro_centric  !== false;  /* 기본 true */
      return `
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">🎯 분석 집중도
            <span class="mvw-en-note">중복 선택 가능</span></div>
          <div class="mvw-theme-list">
            <label class="mvw-theme-item">
              <input type="checkbox" value="market_centric" ${mc?'checked':''}/>
              <span class="mvw-theme-item-txt">📊 증시/데이터 중심</span>
            </label>
            <div class="mvw-theme-item-hint">주요 지수·등락률·주요 종목 움직임 위주 드라이한 데이터 요약</div>
            <label class="mvw-theme-item">
              <input type="checkbox" value="macro_centric" ${ma?'checked':''}/>
              <span class="mvw-theme-item-txt">🌐 거시경제(Macro) 중심</span>
            </label>
            <div class="mvw-theme-item-hint">연준 금리·환율·유가·채권·지정학적 리스크 등 경제 흐름 서사형 분석</div>
          </div>
        </div>`;
    };

    /* ── 배지 텍스트 계산 ── */
    const LEVEL_LABEL_KR = { beginner: '초급', intermediate: '중급', advanced: '고급' };
    const langBadge   = (id, def) => {
      const c = cfg[id]?.count || def;
      const l = cfg[id]?.level || 'intermediate';
      return `${c}개 · ${LEVEL_LABEL_KR[l] || '중급'}`;
    };
    const marketBadge = (id) => {
      const mc = cfg[id]?.is_market_centric !== false;
      const ma = cfg[id]?.is_macro_centric  !== false;
      if (mc && ma) return '증시+Macro';
      if (mc)       return '증시 중심';
      if (ma)       return 'Macro 중심';
      return '테마 없음';
    };
    const histBadge   = (fid) => cfg[fid]?.era || '상관없음';

    /* ── 테마 옵션 상수 ── */
    const EN_THEMES = [
      { val:'business_meeting', label:'💼 비즈니스 영어'   },
      { val:'daily_travel',     label:'✈️ 일상/여행 회화'  },
      { val:'drama_spoken',     label:'🎬 미드 구어체'     },
      { val:'everyday_situations', label:'🗓 상황별 표현 (날씨·쇼핑·은행·전화…)' }
    ];
    const ZH_THEMES = [
      { val:'biz_hsk',     label:'💼 비즈니스 HSK 실무'   },
      { val:'biz_trip',    label:'✈️ 출장/식사 접대'       },
      { val:'daily_shop',  label:'🛍️ 일상 회화 및 쇼핑'   },
      { val:'drama_slang', label:'🎬 중드/유행어'          }
    ];

    /* ── 역사 피드 패널 본문 ── */
    const histPanelBody = (fid) => {
      const era = cfg[fid]?.era || '상관없음';
      const opts = [
        { val: '한국사',  label: '한국사' },
        { val: '세계사',  label: '세계사' },
        { val: '상관없음', label: '상관없음' }
      ];
      return `
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">받을 과정</div>
          <button type="button" class="mvw-crs-open" onclick="Mob.switchView('courses', el('bnLearn'))">
            <span>역사·경제… 분야와 과정 고르기</span><i class="ti ti-chevron-right"></i></button>
        </div>
        <div class="mvw-en-section">
          <div class="mvw-en-section-title">역사 시대 선호 <small style="font-weight:500;color:var(--text-3)">(과정을 고르지 않았을 때)</small></div>
          <div class="mvw-level-group">
            ${opts.map(o => `
            <label class="mvw-level-item${era === o.val ? ' active' : ''}">
              <input type="radio" name="${fid}Era" value="${o.val}"
                     ${era === o.val ? 'checked' : ''}
                     onchange="this.closest('.mvw-level-group').querySelectorAll('.mvw-level-item').forEach(x=>x.classList.remove('active'));this.closest('.mvw-level-item').classList.add('active')"/>
              <span>${o.label}</span>
            </label>`).join('')}
          </div>
        </div>`;
    };

    /* ── 간단 구독 행 (설정 없는 피드용 — toggle 만) ── */
    const wrapSimpleSub = (sub) => `
      <div class="mvw-dp-sub-item" id="${sub.id}Row">
        <div class="mvw-dp-sub-info">
          <span class="mvw-dp-sub-icon">${sub.icon || '📌'}</span>
          <div class="mvw-dp-sub-text">
            <div class="mvw-dp-sub-name">${sub.label}</div>
            <div class="mvw-dp-sub-desc">${sub.desc || ''}</div>
          </div>
        </div>
        <label class="mvw-dp-toggle" style="flex-shrink:0">
          <input type="checkbox" id="sub_${sub.id}" ${enabled.has(sub.id) ? 'checked' : ''}/>
          <span class="mvw-dp-toggle-track"><span class="mvw-dp-toggle-thumb"></span></span>
        </label>
      </div>`;

    /* 상태 칩 */
    const chip = el('dpStatusChip');
    if (chip) chip.textContent = `매일 ${user.delivery_time || '07:30'}`;

    /* ── 렌더링 ── */
    const subsList = el('dpSubsList');
    if (!subsList) return;

    if (filtered.length) {
      const en   = langFeeds.find(f => f.id === 'en_expr');
      const zh   = langFeeds.find(f => f.id === 'zh_expr');
      const know = humanitiesFeeds.find(f => f.id === 'daily_knowledge');

      /* 결정 3-A: 중국어(zh_expr)는 화면에서만 숨기고 체크박스는 DOM에 유지해 저장 호환성 보존 */
      subsList.innerHTML = `
        <div hidden>
          ${en ? wrapPanel(en, langBadge('en_expr', 7), langPanelBody('en_expr', EN_THEMES, 7)) : ''}
          ${zh ? wrapPanel(zh, langBadge('zh_expr', 5), langPanelBody('zh_expr', ZH_THEMES, 5)) : ''}
        </div>
        <div class="mvw-dp-group-label">지식 한줌</div>
        ${know ? wrapPanel(know, histBadge('daily_knowledge'), histPanelBody('daily_knowledge')) : ''}`;
    } else {
      subsList.innerHTML = `<div style="padding:12px 0;font-size:13px;color:var(--text-3)">설정 로드 실패</div>`;
    }
  },

  /* ── 피드별 상세 패널 토글 (범용) ── */
  _toggleFeedDetail(feedId) {
    const panel   = el(`${feedId}Panel`);
    const chevron = el(`${feedId}Chevron`);
    if (!panel) return;
    const open = panel.classList.toggle('open');
    if (chevron) chevron.style.transform = open ? 'rotate(180deg)' : '';
  },

  /* ── 칩 단일 선택 (범용) ── */
  _selectChip(btn, groupId) {
    el(groupId)?.querySelectorAll('.mvw-chip-btn')
      .forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  },

  /* ── 피드 상세 설정 저장 (영어·중국어·미국시황·한국시황 통합) ── */
  async _saveFeedSettings(feedId) {
    let settings = {};

    if (feedId === 'en_expr' || feedId === 'zh_expr') {
      const countBtn = el(`${feedId}CountChips`)?.querySelector('.mvw-chip-btn.active');
      settings.count  = countBtn ? Number(countBtn.dataset.val) : (feedId === 'zh_expr' ? 5 : 7);
      settings.themes = [...document.querySelectorAll(
        `#${feedId}Panel .mvw-theme-list input[type="checkbox"]:checked`)].map(cb => cb.value);
      const lvl       = document.querySelector(`#${feedId}Panel input[name="${feedId}Level"]:checked`);
      settings.level  = lvl?.value || 'intermediate';
    } else if (feedId === 'us_market' || feedId === 'kr_market') {
      /* 시황 피드 */
      const checked = [...document.querySelectorAll(
        `#${feedId}Panel .mvw-theme-list input[type="checkbox"]:checked`)].map(cb => cb.value);
      settings.is_market_centric = checked.includes('market_centric');
      settings.is_macro_centric  = checked.includes('macro_centric');
    } else if (feedId === 'hist_daily' || feedId === 'daily_knowledge') {
      /* 지식 한줌 — 역사 갈래의 시대 선호 */
      const eraInput = document.querySelector(`#${feedId}Panel input[name="${feedId}Era"]:checked`);
      settings.era   = eraInput?.value || '상관없음';
    } else {
      /* 상세 설정이 없는 피드 */
      settings = {};
    }

    const btn = el(`${feedId}SaveBtn`);
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 저장 중…'; }

    try {
      await fetchJSON('/api/delivery-settings/all', {
        method : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ feedId, settings })
      });

      /* 배지 실시간 업데이트 */
      const badge = el(`${feedId}Badge`);
      if (badge) {
        if (feedId === 'en_expr' || feedId === 'zh_expr') {
          const lvlKr = { beginner: '초급', intermediate: '중급', advanced: '고급' }[settings.level] || '중급';
          badge.textContent = `${settings.count}개 · ${lvlKr}`;
        } else if (feedId === 'us_market' || feedId === 'kr_market') {
          const { is_market_centric: mc, is_macro_centric: ma } = settings;
          badge.textContent = (mc && ma) ? '증시+Macro' : mc ? '증시 중심' : ma ? 'Macro 중심' : '테마 없음';
        } else if (feedId === 'hist_daily' || feedId === 'daily_knowledge') {
          badge.textContent = settings.era || '상관없음';
        }
      }
      state.feedLoaded = false;  /* 다음 배달탭 진입 시 최신 설정으로 강제 재생성 */
      toast('상세 옵션을 저장했어요', 'ok', 4000);
    } catch {
      toast('설정 저장 실패', 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ti ti-device-floppy"></i> 상세 옵션 저장'; }
    }
  },

  /**
   * 배달 알림 켜기 — 반드시 이 함수처럼 버튼 클릭(유저 제스처) 안에서
   * Notification 권한을 요청해야 브라우저가 팝업을 실제로 띄운다.
   * (기존에는 앱 첫 로드 후 setTimeout으로 자동 요청했는데, 제스처가 아니라서
   *  모바일 브라우저가 조용히 무시 — 팝업 자체가 안 뜨는 원인이었음)
   */
  async _enablePushNotification(btn) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') {
      toast('이 브라우저는 알림을 지원하지 않아요', 'err');
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = '설정 중…'; }
    try {
      const reg = await navigator.serviceWorker.ready;
      await subscribePush(reg);   // pwa.js 전역 함수 재사용(권한요청→VAPID구독→서버동기화)
    } catch (e) {
      toast('알림 설정 실패 — 다시 시도해주세요', 'err');
    }
    this._refreshPushStatus();
  },

  /* 배달 알림 버튼 상태를 현재 Notification.permission에 맞춰 동기화 */
  _refreshPushStatus() {
    const btn = el('dpPushBtn');
    if (!btn) return;
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    if (perm === 'granted') {
      btn.textContent = '알림 켜짐';
      btn.disabled = true;
      btn.classList.add('on');
    } else if (perm === 'denied') {
      btn.textContent = '차단됨 — 폰 설정에서 허용';
      btn.disabled = true;
      btn.classList.remove('on');
    } else {
      btn.textContent = '알림 켜기';
      btn.disabled = false;
      btn.classList.remove('on');
    }
  },

  /* ── 배달 옵션 패널 슬라이드 토글 ── */
  _toggleDeliveryOptions() {
    const panel   = el('dpOptionsPanel');
    const chevron = el('dpOptionsChevron');
    if (!panel) return;
    const open = panel.classList.toggle('open');
    if (chevron) chevron.style.transform = open ? 'rotate(180deg)' : '';
  },

  /* 배달 설정 저장 */
  async _saveDeliverySettings() {
    const delivTime = el('dpDeliveryTime')?.value || '07:30';
    const cbs = document.querySelectorAll('#dpSubsList input[type="checkbox"][id^="sub_"]');
    const payload = { delivery_time: delivTime };
    if (cbs.length > 0) {
      payload.enabled_feeds = [...cbs].filter(c => c.checked).map(c => c.id.replace('sub_', ''));
    }

    const btn = el('dpSaveBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 저장 중…'; }

    try {
      await fetchJSON('/api/user/settings', {
        method : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify(payload)
      });
      const chip = el('dpStatusChip');
      if (chip) chip.textContent = `매일 ${delivTime}`;
      toast('배달 시간을 저장했어요', 'ok');
    } catch {
      toast('설정 저장 실패', 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '저장'; }
    }
  },

  /* 피드 지금 생성 (수동 트리거) */
  async _generateFeedNow() {
    const btn = el('dpGenBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> AI 생성 중…'; }

    try {
      const data = await fetchJSON('/api/daily-feed/generate', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ force: true })
      }, 180000); /* Gemini + Claude 백업 최대 3분 */

      state.feedLoaded = false; /* 배달탭 진입 시 서버에서 새 데이터 로드 */
      toast(`${data.count || 0}개 배달을 준비했어요`, 'ok', 3000);

      /* 1초 후 배달탭으로 자동 이동 */
      setTimeout(() => this.switchView('feed', el('bnFeed')), 1000);
    } catch {
      toast('피드 생성 실패 — API 키 또는 네트워크 확인', 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ti ti-refresh"></i> 지금 생성'; }
    }
  },

});

/* ══════════════════════════════════════════════════════════════
   지식 과정 — 분야 > 갈래 > 과정(단계). 과정을 고르면 지식 한줌의 이야기가 그 과정의 다음 편으로 온다.
   11-14 "역사뿐 아니라 경제·공학도 단계별로, 처음에 무엇을 받을지 골라 매일 채워 나가게."
══════════════════════════════════════════════════════════════ */
Object.assign(Mob, {

  /* ══════════════════════════════════════════
     배우기 [내 공부] — 나의 공부 수첩(12-01)
     지금 배우는 것(영어·연재) · 다 읽은 과정 · 더 배울 수 있는 것. 전체 과정 목록은 [지식 지도]에만 둔다(겹침 정리).
  ══════════════════════════════════════════ */
  async _loadCoursesView() {
    const wrap = el('coursesWrap');
    if (!wrap) return;
    if (!state.courses) wrap.innerHTML = `<div class="mob-loading"><span class="mob-spin"></span></div>`;
    try {
      const [data] = await Promise.all([fetchJSON('/api/courses', {}, 15000), this._enLoadToday?.(true)]);
      if (!data?.success) throw new Error(data?.error || '');
      state.courses = data;
      this._renderCourses();
    } catch {
      if (!state.courses) wrap.innerHTML = `<p class="ms-empty">공부 기록을 불러오지 못했어요. <button type="button" class="hm-link" onclick="Mob._loadCoursesView()">다시 불러오기</button></p>`;
    }
  },

  _courseFieldBadgeClass(fid) {
    if (fid === 'english') return 'is-en';
    if (fid === 'wisdom') return 'is-wisdom';
    if (fid === 'leadership') return 'is-lead';
    return 'is-hist';
  },

  _renderCourses() {
    const wrap = el('coursesWrap');
    const d = state.courses;
    if (!wrap || !d) return;
    const e = s => this._hmEsc(s);
    const all = d.fields.flatMap(f => f.groups.flatMap(g => g.courses.map(c => ({ ...c, field: f }))));
    const finished = all.filter(c => !c.isWisdomRoute && c.total && c.done === c.total)
      .map(c => ({ ...c, at: c.items.map(x => x.got).filter(Boolean).sort().pop() || '' }))
      .sort((a, b) => b.at.localeCompare(a.at));
    const dateKo = s => s ? `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일` : '';

    const slots = Array.isArray(d.delivery_slots) && d.delivery_slots.length
      ? d.delivery_slots
      : (Array.isArray(d.knowledge_prefs?.slots) ? d.knowledge_prefs.slots : [{ field: 'english', courseId: '' }, { field: 'history', courseId: '' }]);
    const hasEn = slots.some(s => s.field === 'english');
    const kSlots = slots.filter(s => s.field !== 'english');
    const slotStates = Array.isArray(d.slot_states) ? d.slot_states : [];

    /* 상단 편성 요약 바 */
    const fieldCounts = [];
    const seenSummary = new Map();
    slots.forEach(s => {
      const lbl = s.field === 'english' ? '영어' : (d.fields.find(f => f.id === s.field)?.label || s.field);
      seenSummary.set(lbl, (seenSummary.get(lbl) || 0) + 1);
    });
    seenSummary.forEach((cnt, lbl) => fieldCounts.push(cnt > 1 ? `${lbl} ${cnt}` : lbl));
    const summaryBar = `<div class="ms-summary-bar">
      <div class="ms-summary-txt">
        <span class="ms-summary-kicker">오늘 받는 편성 · <b>${slots.length} / 5편</b></span>
        <small>${e(fieldCounts.join(' · '))}</small>
      </div>
      <button type="button" class="ms-slot-cfg-btn" onclick="Mob.openHomePrefsFromLearn()">분야 · 편수 바꾸기</button>
    </div>`;

    /* 영어 슬롯 카드 (영어 슬롯이 켜져 있을 때만 노출) */
    const en = state.english || {};
    let enRow = '';
    if (hasEn && !en.disabledByPrefs) {
      if (en.needProfile || !en.profile) {
        enRow = `<div class="ms-row ms-slot-card"><div class="ms-slot-head"><span class="ms-field is-en">영어</span></div><div class="ms-main">
            <p class="ms-title">아직 수준과 주제를 정하지 않았어요</p>
            <details class="en-set ms-set" open><summary><span class="en-set-now">수준 · 주제 고르기</span></summary>${this._enSettingsHTML?.({}, en) || ''}</details></div></div>`;
      } else {
        const p = en.profile, ko = k => (en.topics.find(t => t.key === k) || {}).ko || k;
        const lv = (en.levels.find(l => l.key === p.level) || {}).ko || '';
        const topics = p.topics.filter(t => (en.topics.find(x => x.key === t) || {}).open).map(ko).join(' · ');
        const bank = Object.values(en.bank || {}), mastered = bank.filter(b => b.status === 'mastered').length;
        enRow = `<div class="ms-row ms-slot-card"><div class="ms-slot-head"><span class="ms-field is-en">영어</span><span class="ms-slot-mode">매일 1편</span></div><div class="ms-main">
            <details class="en-set ms-set"><summary><span class="ms-title">${e(`${topics}, ${lv}`)}</span><span class="en-set-btn">수준 · 주제 바꾸기</span></summary>${this._enSettingsHTML?.(p, en) || ''}</details>
            <p class="ms-sub">${p.mode === 'weekday' ? '요일마다 정한 주제로' : '하루하루 다른 주제로'} 와요. ${bank.length ? `표현 ${bank.length}개를 만났어요${mastered ? `, 그중 ${mastered}개를 익혔어요` : ''}.` : '첫 글을 열면 표현이 쌓이기 시작해요.'}</p></div></div>`;
      }
    }

    /* 지식·지혜 슬롯 카드 (delivery_slots 1:1 매칭) */
    const prog = c => (c.again ? { n: c.again.done, mark: x => x.re, next: c.again.next } : { n: c.done, mark: x => x.got, next: c.next });
    const progressMeter = c => {
      const p = prog(c);
      if (!c.items || c.items.length > 32) {
        const pct = c.total > 0 ? Math.min(100, Math.round((p.n / c.total) * 100)) : 0;
        return `<div class="ms-bar" role="progressbar" aria-valuenow="${p.n}" aria-valuemin="0" aria-valuemax="${c.total}"><i style="width:${pct}%"></i></div>`;
      }
      return `<ol class="ms-ticks" aria-label="${c.total}편 중 ${p.n}편 읽음">${c.items.map((x, i) => `<li class="${p.mark(x) ? 'is-got' : ''}${!p.mark(x) && i === p.n ? ' is-next' : ''}" title="${e(x.title)}"></li>`).join('')}</ol>`;
    };

    const kFieldTotal = {};
    kSlots.forEach(s => { kFieldTotal[s.field] = (kFieldTotal[s.field] || 0) + 1; });
    const kFieldSeen = {};
    const autoUsedCourses = new Set();
    kSlots.forEach(s => { if (s.courseId) autoUsedCourses.add(s.courseId); });

    const knowledgeRows = kSlots.map((slot, kIdx) => {
      kFieldSeen[slot.field] = (kFieldSeen[slot.field] || 0) + 1;
      const ordBadge = kFieldTotal[slot.field] > 1 ? ` ${kFieldSeen[slot.field] === 1 ? '①' : '②'}` : '';
      const fObj = d.fields.find(f => f.id === slot.field);
      const st = slotStates[kIdx] || {};
      const badgeCls = this._courseFieldBadgeClass(slot.field);
      const fieldLabel = `${fObj?.label || slot.field}${ordBadge}`;

      if (!fObj) {
        return `<div class="ms-row ms-slot-card"><div class="ms-slot-head"><span class="ms-field ${badgeCls}">${e(fieldLabel)}</span></div>
          <div class="ms-main"><p class="ms-title">${e(fieldLabel)}</p><p class="ms-sub">과정을 불러오는 중이에요.</p></div></div>`;
      }

      // 지혜·고전 '골고루 자동(w:mixed)' 모드
      if (slot.field === 'wisdom' && (!slot.courseId || slot.courseId === 'w:mixed')) {
        const pct = fObj.total > 0 ? Math.min(100, Math.round((fObj.done / fObj.total) * 100)) : 0;
        return `<div class="ms-row ms-slot-card">
          <div class="ms-slot-head">
            <span class="ms-field ${badgeCls}">${e(fieldLabel)}</span>
            <div class="ms-slot-actions">
              <span class="ms-slot-mode">자동 순환</span>
              <button type="button" class="ms-route-btn" onclick="Mob.openSlotRouteSheet(${kIdx})">길 바꾸기</button>
            </div>
          </div>
          <div class="ms-main">
            <p class="ms-title">고전 · 성어 · 인사이트 골고루<span class="ms-count">${fObj.done} / ${fObj.total}편</span></p>
            <div class="ms-bar" role="progressbar" aria-valuenow="${fObj.done}" aria-valuemin="0" aria-valuemax="${fObj.total}"><i style="width:${pct}%"></i></div>
            <p class="ms-sub">${st.todayTitle ? `오늘 편, ${e(st.todayTitle)}` : '동서양 고전, 옛이야기 고사성어, 인사이트를 하루씩 번갈아 받아요.'}</p>
          </div>
        </div>`;
      }

      // 역사 시대 테마(h:...) 직접 선택된 경우
      if (slot.courseId && slot.courseId.startsWith('h:')) {
        return `<div class="ms-row ms-slot-card">
          <div class="ms-slot-head">
            <span class="ms-field ${badgeCls}">${e(fieldLabel)}</span>
            <div class="ms-slot-actions">
              <span class="ms-slot-mode is-pinned">직접 고른 테마</span>
              <button type="button" class="ms-route-btn" onclick="Mob.openSlotRouteSheet(${kIdx})">길 바꾸기</button>
            </div>
          </div>
          <div class="ms-main">
            <p class="ms-title">역사 시대 테마 (${e(slot.courseId.slice(2))})</p>
            <p class="ms-sub">${st.todayTitle ? `오늘 편, ${e(st.todayTitle)}` : '선택한 시대 테마의 이야기를 차례로 받고 있어요.'}</p>
          </div>
        </div>`;
      }

      const fCourses = fObj.groups.flatMap(g => g.courses.map(c => ({ ...c, groupLabel: g.label, field: fObj })));
      let picked = null;
      if (slot.courseId) picked = fCourses.find(c => c.id === slot.courseId) || null;
      if (!picked && st.activeCourseId) picked = fCourses.find(c => c.id === st.activeCourseId) || null;
      if (!picked) picked = fCourses.find(c => !autoUsedCourses.has(c.id) && (c.again || (c.total && c.done < c.total))) || null;
      if (!picked) picked = fCourses.find(c => c.total && c.done < c.total) || fCourses[0] || null;
      if (picked) autoUsedCourses.add(picked.id);

      if (!picked) {
        return `<div class="ms-row ms-slot-card">
          <div class="ms-slot-head">
            <span class="ms-field ${badgeCls}">${e(fieldLabel)}</span>
            <button type="button" class="ms-route-btn" onclick="Mob.openSlotRouteSheet(${kIdx})">길 바꾸기</button>
          </div>
          <div class="ms-main"><p class="ms-title">${e(fObj.label)} 매일 받기</p><p class="ms-sub">이 분야의 이야기를 순서대로 받아요.</p></div>
        </div>`;
      }

      const p = prog(picked);
      const isPinned = !!slot.courseId && slot.courseId !== 'w:mixed';
      const previewItems = (picked.items || []).slice(0, 30);
      const epDetails = previewItems.length
        ? `<details class="km-ep-list ms-ep-list"><summary>수록 편 보기 (${picked.items.length}편)</summary><ul>${previewItems.map((x, i) => `<li><button type="button" class="km-ep-btn" onclick="Mob.encyReadOriginal('${e(x.id)}')"><span>${i + 1}</span><b>${e(x.title)}${x.got ? ' · 읽음' : ''}</b></button></li>`).join('')}${picked.items.length > 30 ? `<li class="ms-ep-more">외 ${picked.items.length - 30}편이 더 있어요</li>` : ''}</ul></details>`
        : '';

      return `<div class="ms-row ms-slot-card">
        <div class="ms-slot-head">
          <span class="ms-field ${badgeCls}">${e(fieldLabel)}</span>
          <div class="ms-slot-actions">
            <span class="ms-slot-mode${isPinned ? ' is-pinned' : ''}">${picked.again ? '다시 읽는 중' : (isPinned ? '직접 고른 길' : '자동 순서')}</span>
            <button type="button" class="ms-route-btn" onclick="Mob.openSlotRouteSheet(${kIdx})">길 바꾸기</button>
          </div>
        </div>
        <div class="ms-main">
          <p class="ms-title">${e(picked.title)}<span class="ms-count">${p.n} / ${picked.total}편</span></p>
          ${progressMeter(picked)}
          <p class="ms-sub">${st.todayTitle ? `오늘 편, ${e(st.todayTitle)}` : (p.next ? `다음 편, ${e(p.next)}` : '이 과정을 끝까지 읽었어요. 길 바꾸기로 새 과정을 골라 보세요.')}</p>
          ${epDetails}
        </div>
      </div>`;
    }).join('');

    const emptyActive = (!enRow && !knowledgeRows)
      ? `<p class="ms-empty">설정에서 매일 받을 분야를 1개 이상 골라 주세요.</p>`
      : '';

    /* 다 읽은 과정 */
    const doneHTML = finished.length
      ? `<ul class="ms-done">${finished.map(c => `<li><div class="ms-done-t"><span class="hl-mark">${e(c.title)}</span><small>${e(c.field.label)}, ${c.total}편${c.at ? `, ${dateKo(c.at)}에 마침` : ''}</small></div>
          ${c.again ? '<span class="ms-again-now">다시 읽는 중</span>' : `<button type="button" class="ms-again" onclick="Mob.kmWalk('${c.id}', this, true)">다시 읽기</button>`}</li>`).join('')}</ul>`
      : `<p class="ms-empty">첫 연재를 끝까지 읽으면 여기에 보물과 함께 쌓여요.</p>`;

    /* 지식 지도 탐색 안내 카드 (기존 20줄 평면 목록 중복 제거) */
    const exploreCard = `<div class="ms-explore-card">
      <div class="ms-explore-txt">
        <b>전체 커리큘럼과 항해 지도</b>
        <p>인문 · 리더십 · 지혜 · 미술 · 경제 · 과학기술 ${d.stats?.coursesTotal || 0}개 길(${d.stats?.partsTotal || 0}편)을 검색하고 새 항로를 열 수 있어요.</p>
      </div>
      <button type="button" class="rd-save ms-map" onclick="Mob.learnTab('map')">지식 지도에서 탐색하기</button>
    </div>`;

    wrap.innerHTML = `<div class="ms">
      ${summaryBar}
      <section class="ms-sec"><h3>지금 배우는 것</h3>${enRow}${knowledgeRows}${emptyActive}</section>
      <section class="ms-sec"><h3>완주한 과정</h3>${doneHTML}</section>
      <section class="ms-sec">${exploreCard}</section>
    </div>`;
  },

  /** [내 공부 > 길 바꾸기] 슬롯 전용 경로 선택 바텀시트 */
  openSlotRouteSheet(kIdx) {
    const d = state.courses;
    if (!d) return;
    const e = s => this._hmEsc(s);
    const kSlots = (d.delivery_slots || []).filter(s => s.field !== 'english');
    const slot = kSlots[kIdx];
    if (!slot) return;
    const fObj = d.fields.find(f => f.id === slot.field);
    if (!fObj) return;

    const sameFieldTotal = kSlots.filter(s => s.field === slot.field).length;
    const sameFieldOrd = kSlots.slice(0, kIdx + 1).filter(s => s.field === slot.field).length;
    const slotTitle = `${fObj.label}${sameFieldTotal > 1 ? ` ${sameFieldOrd === 1 ? '①' : '②'}` : ''}`;

    // 형제 슬롯에서 이미 지정한 과정(중복 선택 방지 표시)
    const siblingPinned = new Set(
      kSlots
        .filter((s, idx) => idx !== kIdx && s.field === slot.field && s.courseId && s.courseId !== 'w:mixed')
        .map(s => s.courseId)
    );

    const curCid = slot.courseId || (slot.field === 'wisdom' ? 'w:mixed' : '');
    const autoId = slot.field === 'wisdom' ? 'w:mixed' : '';
    const isAutoOn = curCid === autoId || (!curCid && slot.field === 'wisdom');
    const autoTitle = slot.field === 'wisdom' ? '고전 · 성어 · 인사이트 골고루 (자동)' : `${fObj.label} 자동 순서로 이어 받기`;
    const autoDesc = slot.field === 'wisdom'
      ? '동서양 고전, 옛이야기 고사성어, 오늘의 인사이트를 하루씩 번갈아 받아요.'
      : '안 읽은 과정을 갈래 순서대로 끊김 없이 이어서 받아요.';

    const autoBtn = `<button type="button" class="ms-rt-opt${isAutoOn ? ' is-on' : ''}" onclick="Mob.selectSlotRoute(${kIdx}, '${autoId}', false, this)">
      <div class="ms-rt-top"><b>${e(autoTitle)}</b>${isAutoOn ? '<span class="ms-rt-tag">선택됨</span>' : ''}</div>
      <small>${e(autoDesc)}</small>
    </button>`;

    const groupsHTML = (fObj.groups || []).map(g => {
      const itemsHTML = (g.courses || []).map(c => {
        const isOn = curCid === c.id;
        const isSibling = siblingPinned.has(c.id);
        const doneAll = !c.isWisdomRoute && c.total > 0 && c.done === c.total;
        const rereadFlag = doneAll && !isOn;
        const statusTag = isOn
          ? '<span class="ms-rt-tag">선택됨</span>'
          : isSibling
          ? '<span class="ms-rt-tag is-sub">다른 슬롯 진행 중</span>'
          : doneAll
          ? '<span class="ms-rt-tag is-done">완주 · 다시 읽기</span>'
          : `<span class="ms-rt-cnt">${c.done}/${c.total}편</span>`;
        return `<button type="button" class="ms-rt-opt${isOn ? ' is-on' : ''}" ${isSibling ? 'disabled' : ''} onclick="Mob.selectSlotRoute(${kIdx}, '${e(c.id)}', ${rereadFlag}, this)">
          <div class="ms-rt-top"><b>${e(c.title)}</b>${statusTag}</div>
          ${c.desc ? `<small>${e(c.desc)}</small>` : ''}
        </button>`;
      }).join('');
      return `<div class="ms-rt-group"><p class="ms-rt-glbl">${e(g.label)}</p><div class="ms-rt-list">${itemsHTML}</div></div>`;
    }).join('');

    this._dySheet(`
      <p class="rd-kicker">${e(slotTitle)} · 매일 받을 길 고르기</p>
      <h3 class="dy-title">${e(fObj.label)} 항로 선택</h3>
      <div class="ms-rt-wrap">
        <div class="ms-rt-list">${autoBtn}</div>
        ${groupsHTML}
      </div>
    `, `${slotTitle} 길 바꾸기`);
  },

  async selectSlotRoute(kIdx, courseId, reread = false, btn = null) {
    const d = state.courses;
    const kSlots = (d?.delivery_slots || []).filter(s => s.field !== 'english');
    const slot = kSlots[kIdx];
    const ok = await this._selectCourse(courseId, btn, {
      reread: !!reread,
      fieldId: slot?.field || '',
      knowledgeSlotIndex: kIdx,
    });
    if (ok && !el('dySheet')?.hidden) this.dyClose();
  },

  _toggleCourse(id) {
    state.courseOpen = state.courseOpen === id ? '' : id;
    this._renderCourses();
  },

  /** 과정 고르기 — 내 공부·지식 지도 공용(슬롯 지정·자동 추가·교체 지원). 성공하면 true */
  async _selectCourse(id, btn, opts = {}) {
    if (btn) btn.disabled = true;
    try {
      const payload = {
        courseId: id,
        reread: !!opts.reread,
      };
      if (opts.fieldId) payload.fieldId = opts.fieldId;
      if (Number.isInteger(opts.knowledgeSlotIndex)) payload.knowledgeSlotIndex = opts.knowledgeSlotIndex;
      if (opts.addSlotIfMissing) payload.addSlotIfMissing = true;
      if (Number.isInteger(opts.replaceKnowledgeSlotIndex)) payload.replaceKnowledgeSlotIndex = opts.replaceKnowledgeSlotIndex;

      const data = await fetchJSON('/api/courses/select', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 15000);
      if (!data?.success) throw new Error(data?.error || '');
      state.courses = data;
      if (id) state.courseOpen = id;
      /* 오늘 카드가 바뀌었거나 새 슬롯이 추가되었으면 바로 다시 받아 둔다 */
      if (data.switched || data.slotAddedOrReplaced) {
        state.feedLoaded = false;
        try {
          const feed = await fetchJSON(`/api/daily-feed?mode=${this._modeEnum()}`, {}, 60000);
          state.feedItems = parseFeedsArray(feed?.feeds ?? feed?.items ?? feed);
          const again = await fetchJSON('/api/courses', {}, 15000);
          if (again?.success) state.courses = again;
          const hmBox = el('hmToday');
          if (hmBox) {
            hmBox.innerHTML = this._hmTodayHTML(state.items || []);
            if (state.record) this._hmMarkToday(state.record);
          }
        } catch { state.feedItems = []; }
      }
      this._renderCourses();
      const isAuto = !id || id === 'w:mixed';
      toast(isAuto ? '자동 순서로 이어 받을게요'
        : data.slotAddedOrReplaced ? '오늘 편성에 반영하고 바로 이 길을 시작했어요'
        : opts.reread ? (data.switched ? '오늘 이야기부터 처음부터 다시 읽어요' : '내일 아침부터 처음부터 다시 와요')
        : data.switched ? '오늘 이야기부터 이 길로 바꿨어요' : '다음 편부터 이 길로 받아요', 'ok');
      return true;
    } catch (e) {
      toast(e?.message || '과정을 바꾸지 못했어요', 'err');
      if (btn) btn.disabled = false;
      return false;
    }
  },

  /* ══════════════════════════════════════════
     오늘의 한 편 — 지식 한줌 읽기 화면(11-30, 수첩과 형광펜)
     홈 [오늘]에서 누르면 옛 배달 카드 대신 이 화면이 열린다. 역사 한 편 + 오늘의 지혜.
  ══════════════════════════════════════════ */
  /** kind: 'knowledge'(지식 한 편) | 'wisdom'(오늘의 지혜) — subId 지정 시 해당 다중 지식 슬롯을 연다 */
  openReader(kind = 'knowledge', subId = '') {
    const feeds = state.feedItems || [];
    const targetSub = subId || (kind === 'wisdom' ? 'daily_wisdom' : 'daily_knowledge');
    const f = feeds.find(x => x.subId === targetSub)
      || feeds.find(x => x.subId === (kind === 'wisdom' ? 'daily_wisdom' : 'daily_knowledge'));
    if (!f) { this._goToFeedFiltered('daily_knowledge'); return; }
    const resolvedKind = (f.subId === 'daily_wisdom' || ['idiom', 'insight', 'liber'].includes(f.subType)) ? 'wisdom' : kind;
    this.openReaderWith(f, resolvedKind);
  },
  /* 12-06 백과사전 '원문 다시 읽기' — 오늘 카드가 아니라 예전에 받은 카드(f)도 같은 읽기 화면으로 */
  openReaderWith(f, kind) {
    if (!f) return;
    state.readerItem = f;
    kind = kind || (f.subId === 'daily_wisdom' || ['idiom', 'insight', 'liber'].includes(f.subType) ? 'wisdom' : 'knowledge');
    const view = el('readerView'), body = el('readerBody'); if (!view || !body) return;
    body.innerHTML = `<div class="rd-progress" aria-hidden="true"><i id="rdProg"></i></div>
      <div class="mob-letter__bar"><button type="button" class="mob-letter__close" onclick="Mob.closeReader()" aria-label="닫기"><i class="ti ti-x"></i></button></div>
      <article class="rd ${kind === 'wisdom' ? 'is-wisdom' : 'is-history'}">${kind === 'wisdom' ? this._rdWisdomHTML(f) : this._rdKnowledgeHTML(f)}
        <div class="rd-end"><button type="button" class="rd-btn is-main" onclick="Mob.closeReader()">다 읽었어요</button></div>
      </article>`;
    view.hidden = false; view.scrollTop = 0; document.body.style.overflow = 'hidden';
    /* 얼마나 읽었는지 — 맨 위 얇은 선 */
    if (!view._rdScroll) {
      view._rdScroll = () => { const p = el('rdProg'); if (p) p.style.width = `${Math.min(100, Math.round(view.scrollTop / Math.max(1, view.scrollHeight - view.clientHeight) * 100))}%`; };
      view.addEventListener('scroll', view._rdScroll, { passive: true });
    }
    view._rdScroll();
  },
  closeReader() {
    const view = el('readerView'); if (view) view.hidden = true;
    document.body.style.overflow = '';
    if (state.record) this._hmMarkToday?.(state.record);
  },
  _rdSaveBtn(f) {
    if (!f || f.preview || !f.date || !f.subId) return '';
    return f.saved
      ? `<button type="button" class="rd-save saved" disabled>담았어요</button>`
      : `<button type="button" class="rd-save" data-sub="${f.subId}" data-date="${f.date}" onclick="Mob.rdSave(this)">담기</button>`;
  },
  async rdSave(btn) {
    const subId = btn.dataset.sub, date = btn.dataset.date;
    btn.disabled = true; btn.textContent = '담는 중';
    try {
      const d = await fetchJSON(`/api/daily-feed/${date}/${subId}/save`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: this._modeEnum() }) });
      if (!d?.success) throw new Error(d?.error || '');
      btn.textContent = '담았어요'; btn.classList.add('saved');
      const f = (state.feedItems || []).find(x => x.subId === subId); if (f) f.saved = true;
      const fid = this._growth?.facetForField?.(f?.slotField || f?.field || f?.category || subId) || 'history';
      if (this._growthGainToast) this._growthGainToast([{ facetId: fid, delta: 5 }], '발자취에 담았어요');
      else toast('발자취에 담았어요', 'ok');
      this._hmLoadRecord?.();
      this._loadHomeItems?.(state.currentCat, true);
    } catch (e) { btn.disabled = false; btn.textContent = '담기'; toast(e.message || '담지 못했어요', 'err'); }
  },
  /* 긴 글을 2~3문장씩 끊는다(줄바꿈이 있으면 그대로) */
  _rdParas(t, per = 2) {
    const e = s => this._hmEsc(s);
    const blocks = String(t || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    for (const b of blocks) {
      const sents = b.split(/(?<=[.!?。])\s+(?=\S)/);
      for (let i = 0; i < sents.length; i += per) out.push(sents.slice(i, i + per).join(' '));
    }
    return out.map(x => `<p>${e(x)}</p>`).join('');
  },
  _rdMinutes(...texts) {
    const n = texts.join('').replace(/\s/g, '').length;
    return Math.max(1, Math.round(n / 500));
  },
  _rdSec(label, html, cls = '') {
    return html ? `<section class="rd-sec ${cls}"><h3>${label}</h3>${html}</section>` : '';
  },
  /* 깊이 읽기 접기 — 구형 {t, d} 및 v2.1 {term, easy} 단일 어댑터 흡수 */
  _rdDeepHTML(dp = {}) {
    const e = s => this._hmEsc(s);
    const terms = (dp.terms || [])
      .filter(t => t && typeof t === 'object')
      .map(t => ({ t: t.term ?? t.t ?? '', d: t.easy ?? t.d ?? '' }))
      .filter(t => t.t || t.d);
    if (!dp.background && !dp.after && !terms.length) return '';
    const what = [dp.background && '배경', terms.length && '알아 두면 좋은 말', dp.after && '그 후'].filter(Boolean).join(', ');
    return `<details class="rd-deep"><summary>더 깊이 읽기<small>${what}</small></summary>
        ${this._rdSec('배경', this._rdParas(dp.background, 3))}
        ${this._rdSec('알아 두면 좋은 말', terms.length ? `<dl class="rd-terms">${terms.map(t => `<div><dt>${e(t.t)}</dt><dd>${e(t.d)}</dd></div>`).join('')}</dl>` : '')}
        ${this._rdSec('그 후', this._rdParas(dp.after, 3))}
      </details>`;
  },
  _rdLeadHTML(lesson) {
    return lesson ? `<p class="rd-lead"><span class="rd-lead-lbl">오늘의 한 줄</span><span class="hl-mark">${this._hmEsc(lesson)}</span></p>` : '';
  },
  _rdTalkHTML(talk) {
    return talk ? `<blockquote class="rd-talk"><span>써먹는 한마디</span>${this._hmEsc(talk)}</blockquote>` : '';
  },
  _rdMatrixHTML(matrix) {
    if (!matrix || !Array.isArray(matrix.columns) || !Array.isArray(matrix.rows) || !matrix.rows.length) return '';
    const e = s => this._hmEsc(s);
    return `<div class="rd-matrix-wrap"><table class="rd-matrix"><thead><tr>${
      matrix.columns.map(c => `<th>${e(c)}</th>`).join('')
    }</tr></thead><tbody>${
      matrix.rows.map(r => `<tr>${r.map((cell, i) => i === 0 ? `<th>${e(cell)}</th>` : `<td>${e(cell)}</td>`).join('')}</tr>`).join('')
    }</tbody></table></div>`;
  },
  _rdQuizHTML(quizzes) {
    if (!Array.isArray(quizzes) || !quizzes.length) return '';
    const e = s => this._hmEsc(s);
    return `<div class="rd-quiz-list">${quizzes.map((q, qi) => `
      <div class="rd-quiz" data-ans="${Number(q.answer_index)}">
        <p class="rd-quiz-q"><b>Q${qi + 1}.</b> ${e(q.question)}</p>
        <div class="rd-quiz-opts">${(q.options || []).map((opt, oi) => `
          <button type="button" class="rd-quiz-opt" onclick="Mob._pickQuizOpt(this,${oi})">${e(opt)}</button>`).join('')}
        </div>
        <div class="rd-quiz-exp" hidden>${e(q.explanation || '')}</div>
      </div>`).join('')}</div>`;
  },
  _pickQuizOpt(btn, idx) {
    const box = btn.closest('.rd-quiz');
    if (!box) return;
    const ans = Number(box.dataset.ans);
    box.querySelectorAll('.rd-quiz-opt').forEach((b, i) => {
      b.classList.remove('is-right', 'is-wrong');
      if (i === ans) b.classList.add('is-right');
      else if (i === idx) b.classList.add('is-wrong');
    });
    const exp = box.querySelector('.rd-quiz-exp');
    if (exp) exp.hidden = false;
  },
  _rdDilemmaHTML(dp) {
    const e = s => this._hmEsc(s);
    const br = dp.dilemma_brief, opts = dp.tradeoff_options, vp = dp.vote_prompt;
    if (!br && (!Array.isArray(opts) || !opts.length)) return '';
    const briefHtml = br ? `<div class="rd-dilemma-brief">
      <div class="rd-dilemma-kicker">전략 워룸 딜레마</div>
      ${br.situation ? `<p class="rd-dilemma-sit">${e(br.situation)}</p>` : ''}
      ${Array.isArray(br.constraints) && br.constraints.length ? `<ul class="rd-dilemma-cons">${br.constraints.map(c => `<li>${e(c)}</li>`).join('')}</ul>` : ''}
      ${br.core_question ? `<p class="rd-dilemma-q">${e(br.core_question)}</p>` : ''}
    </div>` : '';
    const optHtml = Array.isArray(opts) && opts.length ? `<div class="rd-tradeoffs">${opts.map(o => `
      <button type="button" class="rd-tradeoff" onclick="Mob._pickDilemmaOpt(this)">
        <div class="rd-tradeoff-head"><span class="rd-tradeoff-id">${e(o.option_id || '')}</span><b>${e(o.label || '')}</b></div>
        ${o.pros ? `<p class="rd-tradeoff-pros"><b>얻는 것</b> ${e(o.pros)}</p>` : ''}
        ${o.cons ? `<p class="rd-tradeoff-cons"><b>치르는 값</b> ${e(o.cons)}</p>` : ''}
        ${o.historical_or_real_note ? `<div class="rd-tradeoff-note" hidden>${e(o.historical_or_real_note)}</div>` : ''}
      </button>`).join('')}</div>` : '';
    const noteHtml = vp?.reflection_note ? `<p class="rd-dilemma-ref" hidden>${e(vp.reflection_note)}</p>` : '';
    return `<section class="rd-dilemma">${briefHtml}${optHtml}${noteHtml}</section>`;
  },
  _pickDilemmaOpt(btn) {
    const wrap = btn.closest('.rd-dilemma');
    if (!wrap) return;
    wrap.querySelectorAll('.rd-tradeoff').forEach(b => {
      b.classList.toggle('is-picked', b === btn);
      const n = b.querySelector('.rd-tradeoff-note');
      if (n) n.hidden = false;
    });
    const ref = wrap.querySelector('.rd-dilemma-ref');
    if (ref) ref.hidden = false;
  },
  _rdLv2AddonHTML(addon) {
    if (!addon) return '';
    const e = s => this._hmEsc(s);
    const inner = `${this._rdMatrixHTML(addon.comparison_matrix)}${this._rdQuizHTML(addon.quiz)}${
      addon.deep_dive_note ? `<p class="rd-addon-note">${e(addon.deep_dive_note)}</p>` : ''
    }`;
    if (!inner) return '';
    return `<details class="rd-deep rd-addon"><summary>중급 심화 펼치기<small>${e(addon.addon_title || '비교표와 확인 퀴즈')}</small></summary>${inner}</details>`;
  },
  _rdKnowledgeHTML(k) {
    const e = s => this._hmEsc(s), dp = k.deep || {}, sr = k.series;
    const lesson = dp.lesson || k.lesson;
    const sec = (label, html, cls = '') => this._rdSec(label, html, cls);
    const lvTag = dp.level && dp.level !== 'Lv.1' ? (dp.level === 'Lv.3' ? 'Lv.3 고급 딜레마' : 'Lv.2 중급 심화') : '';
    const chips = [lvTag, k.period, k.region && !String(k.period || '').includes(k.region) ? k.region : '', `약 ${this._rdMinutes(k.summary, k.behindStory, dp.background, dp.after)}분`].filter(Boolean)
      .map(c => `<span class="rd-chip">${e(c)}</span>`).join('');
    const deep = this._rdDeepHTML(dp);
    const matrix = dp.comparison_matrix ? sec('한눈에 비교하기', this._rdMatrixHTML(dp.comparison_matrix)) : '';
    const quiz = Array.isArray(dp.quiz) && dp.quiz.length ? sec('원리 확인 퀴즈', this._rdQuizHTML(dp.quiz)) : '';
    const dilemma = this._rdDilemmaHTML(dp);
    const addon = this._rdLv2AddonHTML(dp.lv2_addon);
    return `<header class="rd-head">
        <p class="rd-kicker">${e(sr ? `${sr.title} 연재 ${sr.no}편째` : (k.label || '역사'))}</p>
        <h2 class="rd-title">${e(k.title)}</h2>
        <div class="rd-chips">${chips}</div>
      </header>
      ${lesson ? `<p class="rd-lead"><span class="rd-lead-lbl">오늘의 한 줄</span><span class="hl-mark">${e(lesson)}</span></p>` : ''}
      ${this.diagramHTML?.(k) || ''}
      <div class="rd-body">${this._rdParas(k.summary, 2)}</div>
      ${dilemma}
      ${matrix}
      ${sec('그 뒤 이야기', this._rdParas(k.behindStory, 2))}
      ${quiz}
      ${dp.talk ? `<blockquote class="rd-talk"><span>써먹는 한마디</span>${e(dp.talk)}</blockquote>` : ''}
      ${deep}
      ${addon}
      <div class="rd-actions">${this._rdSaveBtn(k)}<button type="button" class="rd-save is-card-btn" onclick="Mob.openShareCard('bookmark', state.readerItem)">엽서 만들기</button></div>
      ${sr?.next ? `<p class="rd-next"><span>다음 편</span>${e(sr.next)}</p>` : ''}`;
  },
  /* 오늘의 지혜 — 고전(liber)·고사성어(idiom)·인사이트(insight)가 하루씩 돌아가고, 칸 이름이 저마다 다르다.
     12-02: 고전 칸만 읽던 탓에 고사성어·인사이트 날은 제목만 남고 빈 화면이었다. 갈래별로 그린다. */
  _rdWisdomHTML(w) {
    const e = s => this._hmEsc(s), dp = w.deep || {};
    const sec = (label, html, cls = '') => this._rdSec(label, html, cls);
    const tail = `${this._rdTalkHTML(dp.talk)}${this._rdDeepHTML(dp)}
      <div class="rd-actions">${this._rdSaveBtn(w)}<button type="button" class="rd-save is-card-btn" onclick="Mob.openShareCard('bookmark', state.readerItem)">엽서 만들기</button></div>`;
    if (w.subType === 'idiom') {
      return `<header class="rd-head">
          <p class="rd-kicker">오늘의 지혜, 고사성어</p>
          <h2 class="rd-title">${e(w.idiom || w.title)}</h2>
          ${w.hanja ? `<p class="rd-hanja" lang="zh">${e(w.hanja)}</p>` : ''}
        </header>
        ${this._rdLeadHTML(dp.lesson)}
        <div class="rd-body">${this._rdParas(w.meaning, 2)}</div>
        ${sec('유래', this._rdParas(w.origin, 2))}
        ${sec('오늘에 비추면', this._rdParas(w.application, 2), 'rd-today')}
        ${w.story && !dp.talk ? `<blockquote class="rd-talk"><span>이렇게 써요</span>${e(w.story)}</blockquote>` : ''}
        ${tail}`;
    }
    if (w.subType === 'insight') {
      const field = String(w.title || '').split(' — ')[0];
      return `<header class="rd-head">
          <p class="rd-kicker">오늘의 지혜${field && field !== w.topic ? `, ${e(field)}` : ''}</p>
          <h2 class="rd-title">${e(w.topic || w.title)}</h2>
          ${w.headline ? `<p class="rd-meta rd-headline">${e(w.headline)}</p>` : ''}
        </header>
        ${this._rdLeadHTML(dp.lesson)}
        <div class="rd-body">${this._rdParas(w.body, 2)}</div>
        ${sec('일상에서 보면', this._rdParas(w.realLife, 2), 'rd-today')}
        ${w.question ? `<blockquote class="rd-talk"><span>오늘 생각해 볼 것</span>${e(w.question)}</blockquote>` : ''}
        ${tail}`;
    }
    const who = [w.book, w.author && w.author !== w.book ? w.author : '', w.era].filter(Boolean).join(', ');
    return `<header class="rd-head">
        <p class="rd-kicker">오늘의 지혜${w.theme ? `, ${e(w.theme)}` : ''}</p>
        ${w.quote ? `<blockquote class="rd-quote">${e(w.quote)}</blockquote>` : `<h2 class="rd-title">${e(w.title)}</h2>`}
        ${who ? `<p class="rd-meta">${e(who)}</p>` : ''}
      </header>
      ${this._rdLeadHTML(dp.lesson)}
      ${sec('이야기', this._rdParas(w.backstory, 2))}
      ${sec('오늘에 비추면', this._rdParas(w.context, 2), 'rd-today')}
      ${w.source ? `<p class="rd-source">${e(w.source)}</p>` : ''}
      ${tail}`;
  },

});
