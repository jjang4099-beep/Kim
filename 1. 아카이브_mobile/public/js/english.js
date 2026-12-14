/**
 * english.js — 오늘의 영어(11-30, 수첩과 형광펜)
 * 홈 [오늘]의 영어 줄 · 영어 한 편 화면(읽기·듣기·쓰기) · 형광 표현 → 아래에서 올라오는 표현 카드 · 배우기의 영어 설정.
 * 설계: docs/superpowers/specs/2026-11-28-english-daily-design.md, 화면 배치는 2026-11-29-app-restructure-design.md §7
 * API: GET /api/english/today · POST /api/english/profile · POST /api/english/bank/:slug
 */
Object.assign(Mob, {

  /* ── 오늘 데이터 ── */
  async _enLoadToday(force) {
    if (state.english && !force) return state.english;
    try {
      const d = await fetchJSON('/api/english/today', {}, 15000);
      if (!d?.success) throw new Error(d?.error || '');
      state.english = d;
    } catch { state.english = { error: true }; }
    return state.english;
  },

  /** 홈 [오늘]에 들어갈 영어 한 줄 (설정에서 영어 슬롯을 0편으로 껐으면 표시하지 않음) */
  _enTask() {
    const d = state.english;
    if (!d || d.error || d.disabledByPrefs || d.englishEnabled === false) return null;
    if (d.needProfile) return { part: 'english', group: 'english-setup', kicker: '오늘의 영어', title: '수준과 주제를 고르면 매일 한 편씩 와요', sub: '배우기에서 1분이면 정할 수 있어요' };
    if (d.empty || !d.item) return { part: 'english', group: 'english-setup', kicker: '오늘의 영어', title: '오늘 글을 준비하고 있어요', sub: '주제를 더 고르면 바로 받을 수 있어요' };
    return { part: 'english', group: 'english', kicker: `영어, ${d.topicKo} ${d.levelKo}`, title: d.item.title, sub: d.item.titleKo || '' };
  },

  /* ── 영어 한 편 화면 ── */
  async openEnglish() {
    const d = await this._enLoadToday();
    if (!d?.item) { this.switchView('courses', el('bnLearn')); this.learnTab('list'); return; }
    const view = el('engView'), body = el('engBody'); if (!view || !body) return;
    body.innerHTML = `<div class="mob-letter__bar"><button type="button" class="mob-letter__close" onclick="Mob.closeEnglishDaily()" aria-label="닫기"><i class="ti ti-x"></i></button></div>${this._enPieceHTML(d)}`;
    view.hidden = false; view.scrollTop = 0; document.body.style.overflow = 'hidden';
    this.enTab('read');
  },
  closeEnglishDaily() {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch {}
    this.enCloseSheet();
    const view = el('engView'); if (view) view.hidden = true;
    document.body.style.overflow = '';
    if (state.record) this._hmMarkToday?.(state.record);
  },
  enTab(tab) {
    ['read', 'listen'].forEach(t => {
      const pane = el(`enPane-${t}`), b = el(`enTab-${t}`);
      if (pane) pane.hidden = t !== tab;
      b?.setAttribute('aria-selected', t === tab);
    });
  },

  /* 형광 — 이스케이프한 문단에서 match를 대소문자·곱은따옴표 무시로 한 번 찾아 버튼으로 */
  _enMark(text, exprs) {
    let html = this._hmEsc(text);
    exprs.forEach((x, i) => {
      if (!x.match) return;
      const pat = this._hmEsc(x.match).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019]");
      html = html.replace(new RegExp(`(^|[^\\w>])(${pat})`, 'i'), (m, pre, w) => `${pre}<button type="button" class="en-mark" onclick="Mob.enOpenCard(${i})">${w}</button>`);
    });
    return html;
  },

  _enPieceHTML(d) {
    const e = s => this._hmEsc(s), x = d.item, r = x.reading, ls = x.listening;
    const paras = r.paragraphs.map((p, i) => `<div class="en-para">
        <p class="en-en">${this._enMark(p.en, r.expressions)}</p>
        <details class="en-ko"><summary>번역</summary><p>${e(p.ko)}</p></details></div>`).join('');
    const qa = (list, a, b) => list.map(q => `<details class="en-qa"><summary>${e(q[a])}</summary><p>${e(q[b])}</p></details>`).join('');
    const gaps = new Map(ls.gaps.map(g => [g.line, g.answer]));
    const lines = ls.lines.map((l, i) => {
      const a = gaps.get(i);
      const en = a ? e(l.en).replace(new RegExp(e(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), m => `<span class="en-gap" data-a="${e(m)}">${'_'.repeat(Math.min(14, m.length))}</span>`) : e(l.en);
      return `<li><button type="button" class="en-line" onclick="Mob.enSpeakLine(${i})"><b>${e(l.speaker)}</b> <span>${en}</span></button><span class="en-line-ko">${e(l.ko)}</span></li>`;
    }).join('');
    return `<article class="rd en">
      <header class="rd-head">
        <p class="rd-kicker">영어, ${e(d.topicKo)} ${e(d.levelKo)}${r.genreKo && r.genreKo !== d.topicKo ? `, ${e(r.genreKo)}` : ''}</p>
        <h2 class="rd-title">${e(x.title)}</h2>
        ${x.titleKo ? `<p class="rd-meta">${e(x.titleKo)}</p>` : ''}
      </header>
      ${r.intro ? `<p class="en-intro">${e(r.intro)}</p>` : ''}
      <div class="sub-tabs en-tabs" role="tablist" aria-label="영어 보기">
        <button type="button" role="tab" id="enTab-read" onclick="Mob.enTab('read')">읽기</button>
        <button type="button" role="tab" id="enTab-listen" onclick="Mob.enTab('listen')">듣기</button>
      </div>
      <div id="enPane-read">
        <p class="en-hint">형광 표현을 누르면 바로 설명이 올라와요.</p>
        <div class="en-body">${paras}</div>
        <section class="rd-sec"><h3>오늘 표현 ${r.expressions.length}개</h3>
          <ul class="en-list">${r.expressions.map((p, i) => `<li><button type="button" onclick="Mob.enOpenCard(${i})"><b>${e(p.phrase)}</b><span>${e(p.meaning)}</span></button></li>`).join('')}</ul></section>
        <section class="rd-sec"><h3>내용 확인</h3>${qa(r.questions, 'q', 'a')}</section>
        <section class="rd-sec"><h3>말해 보기</h3><p class="en-hint">한국어를 보고 영어로 말해 본 다음 눌러서 맞춰 보세요.</p>${qa(r.challenge, 'ko', 'en')}</section>
        <section class="rd-sec"><h3>오늘의 쓰기</h3><p class="en-write-en">${e(r.writingPrompt.en)}</p><p class="en-write-ko">${e(r.writingPrompt.ko)}</p>
          <textarea class="en-write" rows="5" aria-label="쓰기 연습" placeholder="여기에 영어로 써 보세요"></textarea>
          <p class="en-hint">첨삭은 곧 열려요.</p></section>
        <p class="rd-lesson"><span class="hl-mark">${e(r.takeaway.en)}</span></p>
        <p class="rd-meta">${e(r.takeaway.ko)}</p>
        <div class="rd-end"><button type="button" class="rd-btn is-main" onclick="Mob.closeEnglishDaily()">다 읽었어요</button></div>
      </div>
      <div id="enPane-listen" hidden>
        <p class="rd-meta">${e(ls.scenarioKo)}</p>
        ${ls.intro ? `<p class="en-intro">${e(ls.intro)}</p>` : ''}
        <div class="en-listen-actions">
          <button type="button" class="rd-save" onclick="Mob.enSpeakAll()">처음부터 듣기</button>
          <button type="button" class="rd-save" onclick="Mob.enRevealGaps(this)">빈칸 보기</button>
        </div>
        <ol class="en-script">${lines}</ol>
        <section class="rd-sec"><h3>들은 내용 확인</h3>${qa(ls.questions, 'q', 'a')}</section>
        <section class="rd-sec"><h3>대화 속 표현</h3>${ls.expressions.map(p => `<p class="en-lx"><b>${e(p.phrase)}</b> ${e(p.meaning)}<br><span>${e(p.example)}</span></p>`).join('')}</section>
      </div>
    </article>`;
  },

  /* ── 표현 카드(아래에서 올라오는 시트) ── */
  enOpenCard(i) {
    const d = state.english, x = d?.item?.reading?.expressions?.[i]; if (!x) return;
    const e = s => this._hmEsc(s);
    let sheet = el('enSheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'enSheet'; sheet.className = 'en-sheet'; sheet.hidden = true;
      sheet.innerHTML = '<div class="en-sheet__back" onclick="Mob.enCloseSheet()"></div><div class="en-sheet__panel" role="dialog" aria-modal="true" aria-label="표현 설명" tabindex="-1"></div>';
      document.body.appendChild(sheet);
      this._sheetDrag?.(sheet, () => Mob.enCloseSheet());   /* 12-06 끌어내려 닫기 */
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !el('enSheet')?.hidden) Mob.enCloseSheet(); });
    }
    const slug = String(x.phrase).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const st = d.bank?.[slug] || {};
    const pair = (label, en, ko) => en ? `<p class="en-card-lbl">${label}</p><p class="en-card-en">${e(en)}</p>${ko ? `<p class="en-card-ko">${e(ko)}</p>` : ''}` : '';
    const panel = sheet.querySelector('.en-sheet__panel');
    panel.innerHTML = `<div class="en-sheet__top"><div class="en-sheet__grip" aria-hidden="true"></div><button type="button" class="en-sheet__close" onclick="Mob.enCloseSheet()" aria-label="닫기"><i class="ti ti-x"></i></button></div>
      <div class="en-card-head"><h3>${e(x.phrase)}</h3><button type="button" class="en-listen" onclick="Mob.enSpeak(${JSON.stringify(x.phrase).replace(/"/g, '&quot;')})">듣기</button></div>
      <p class="en-card-mean">${e(x.meaning)}</p>
      ${pair('본문에서', x.quote, x.quoteKo)}${pair('회사에서', x.work, x.workKo)}${pair('일상에서', x.life, x.lifeKo)}
      ${x.tip ? `<p class="en-card-tip">${e(x.tip)}</p>` : ''}
      ${(x.speak || []).length ? `<p class="en-card-lbl">바로 말해 보기</p>${x.speak.map(s => `<p class="en-card-en">${e(s.en)}</p><p class="en-card-ko">${e(s.ko)}</p>`).join('')}` : ''}
      <div class="en-card-actions">
        <button type="button" class="rd-save${st.status === 'mastered' ? ' is-on' : ''}" onclick="Mob.enBank('${slug}',{status:'${st.status === 'mastered' ? 'new' : 'mastered'}'},this)">익혔어요</button>
        <button type="button" class="rd-save${st.confused ? ' is-on' : ''}" onclick="Mob.enBank('${slug}',{confused:${!st.confused}},this)">헷갈려요</button>
      </div>`;
    sheet.hidden = false;
    requestAnimationFrame(() => { sheet.classList.add('is-open'); panel.focus(); });
  },
  enCloseSheet() {
    const sheet = el('enSheet'); if (!sheet || sheet.hidden) return;
    sheet.classList.remove('is-open');
    setTimeout(() => { sheet.hidden = true; }, 200);
  },
  async enBank(slug, patch, btn) {
    try {
      const d = await fetchJSON(`/api/english/bank/${encodeURIComponent(slug)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }, 10000);
      if (!d?.success) throw new Error(d?.error || '');
      state.english.bank = { ...(state.english.bank || {}), [slug]: { status: d.entry.status, confused: d.entry.confused } };
      const i = state.english.item.reading.expressions.findIndex(x => String(x.phrase).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() === slug);
      if (i >= 0) this.enOpenCard(i);
      if (patch.status === 'mastered' && this._growthGainToast) {
        this._growthGainToast([{ facetId: 'world', delta: 5 }], '익힌 표현으로 표시했어요');
      } else {
        toast(patch.status === 'mastered' ? '익힌 표현으로 표시했어요' : patch.confused ? '헷갈리는 표현으로 표시했어요' : '표시를 풀었어요', 'ok');
      }
    } catch (e) { toast(e.message || '바꾸지 못했어요', 'err'); }
  },

  /* ── 듣기 — 폰 기본 음성(고급 음성은 나중) ── */
  enSpeak(text, rate = 0.95, voiceIdx = 0) {
    if (!window.speechSynthesis) { toast('이 기기에서는 읽어 주기를 쓸 수 없어요', 'err'); return; }
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-US'; u.rate = rate;
    const voices = window.speechSynthesis.getVoices().filter(v => /^en(-|_)/i.test(v.lang));
    if (voices.length) u.voice = voices[voiceIdx % voices.length];
    if (!voices.length && voiceIdx % 2) u.pitch = 0.8;
    window.speechSynthesis.speak(u);
    return u;
  },
  enSpeakLine(i) {
    const ls = state.english?.item?.listening; if (!ls) return;
    const spk = ls.speakers.map(s => s.name);
    window.speechSynthesis?.cancel();
    this.enSpeak(ls.lines[i].en, 0.95, Math.max(0, spk.indexOf(ls.lines[i].speaker)));
  },
  enSpeakAll() {
    const ls = state.english?.item?.listening; if (!ls) return;
    const spk = ls.speakers.map(s => s.name);
    window.speechSynthesis?.cancel();
    ls.lines.forEach(l => this.enSpeak(l.en, 0.95, Math.max(0, spk.indexOf(l.speaker))));
  },
  enRevealGaps(btn) {
    document.querySelectorAll('#engBody .en-gap').forEach(g => { g.textContent = g.dataset.a; g.classList.add('is-shown'); });
    if (btn) btn.disabled = true;
  },

  /* ── 배우기의 영어 설정(옛 목표형 영어 자리) ── */
  async _loadEngGoal() {
    const box = el('engGoalBody'); if (!box) return;
    const title = el('engGoalBlock')?.querySelector('.mvw-block-title');
    if (title) title.textContent = '오늘의 영어';
    const d = await this._enLoadToday(true);
    if (d.error) { box.innerHTML = '<p class="mvw-letter-lede">설정을 불러오지 못했어요.</p>'; return; }
    if (!d.profile) { box.innerHTML = this._enSettingsHTML({}, d); return; }
    const p = d.profile, ko = k => (d.topics.find(t => t.key === k) || {}).ko || k;
    const lv = (d.levels.find(l => l.key === p.level) || {}).ko || '';
    const summary = `${p.topics.filter(t => (d.topics.find(x => x.key === t) || {}).open).map(ko).join('·')}, ${lv}, ${p.mode === 'weekday' ? '요일 지정' : '하루하루 랜덤'}`;
    box.innerHTML = `<details class="en-set"><summary><span class="en-set-now">${this._hmEsc(summary)}</span><span class="en-set-btn">바꾸기</span></summary>${this._enSettingsHTML(p, d)}</details>`;
  },
  _enSettingsHTML(p, meta) {
    const e = s => this._hmEsc(s);
    const lv = p.level || 'intermediate', topics = p.topics || ['daily', 'travel', 'business', 'culture'], mode = p.mode || 'random';
    const wd = p.weekday || {}, days = [['mon', '월'], ['tue', '화'], ['wed', '수'], ['thu', '목'], ['fri', '금'], ['sat', '토'], ['sun', '일']];
    const open = meta.topics.filter(t => t.open);
    return `<p class="mvw-letter-lede">수준과 받고 싶은 주제를 고르면 매일 한 편씩 홈에 와요.</p>
      <p class="mvw-eng-label">수준</p>
      <div class="mvw-eng-levels" role="radiogroup" aria-label="수준">${meta.levels.map(l => `
        <label class="mvw-eng-opt"><input type="radio" name="enLevel" value="${l.key}"${l.key === lv ? ' checked' : ''}><span>${e(l.ko)}</span></label>`).join('')}</div>
      <p class="mvw-eng-label">받고 싶은 주제</p>
      <div class="en-topics">${meta.topics.map(t => `
        <label class="mvw-eng-opt"><input type="checkbox" name="enTopic" value="${t.key}"${t.open && topics.includes(t.key) ? ' checked' : ''}${t.open ? '' : ' disabled'} onchange="Mob._enSyncWeekday()"><span>${e(t.ko)}${t.open ? '' : ' <small>곧 열려요</small>'}</span></label>`).join('')}</div>
      <p class="mvw-eng-label">받는 방식</p>
      <div class="mvw-eng-levels en-modes" role="radiogroup" aria-label="받는 방식">
        <label class="mvw-eng-opt"><input type="radio" name="enMode" value="random"${mode === 'random' ? ' checked' : ''} onchange="Mob._enSyncWeekday()"><span>하루하루 랜덤</span></label>
        <label class="mvw-eng-opt"><input type="radio" name="enMode" value="weekday"${mode === 'weekday' ? ' checked' : ''} onchange="Mob._enSyncWeekday()"><span>요일 지정</span></label>
      </div>
      <div class="en-weekdays" id="enWeekdays"${mode === 'weekday' ? '' : ' hidden'}>${days.map(([k, ko]) => `
        <label class="en-wd"><span>${ko}</span><select name="enWd" data-day="${k}">${open.map(t => `<option value="${t.key}"${wd[k] === t.key ? ' selected' : ''}>${e(t.ko)}</option>`).join('')}</select></label>`).join('')}</div>
      <p class="mvw-eng-err" id="enErr" role="alert"></p>
      <div class="mvw-eng-actions"><button type="button" class="mvw-eng-btn is-main" onclick="Mob.saveEnSettings()">저장</button></div>`;
  },
  _enSyncWeekday() {
    const weekday = document.querySelector('input[name="enMode"]:checked')?.value === 'weekday';
    const box = el('enWeekdays'); if (box) box.hidden = !weekday;
    const chosen = [...document.querySelectorAll('input[name="enTopic"]:checked')].map(i => i.value);
    document.querySelectorAll('select[name="enWd"]').forEach(s => [...s.options].forEach(o => { o.disabled = !chosen.includes(o.value); if (o.disabled && o.selected && chosen[0]) s.value = chosen[0]; }));
  },
  async saveEnSettings() {
    const level = document.querySelector('input[name="enLevel"]:checked')?.value;
    const topics = [...document.querySelectorAll('input[name="enTopic"]:checked')].map(i => i.value);
    const mode = document.querySelector('input[name="enMode"]:checked')?.value || 'random';
    const weekday = Object.fromEntries([...document.querySelectorAll('select[name="enWd"]')].map(s => [s.dataset.day, s.value]));
    const err = el('enErr'); if (err) err.textContent = '';
    try {
      const d = await fetchJSON('/api/english/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level, topics, mode, weekday }) }, 15000);
      if (!d?.success) throw new Error(d?.error || '');
      state.english = null;
      toast('오늘의 영어 설정을 저장했어요', 'ok');
      await this._loadCoursesView();
    } catch (e) { if (err) err.textContent = e.message || '저장하지 못했어요'; }
  },
});
