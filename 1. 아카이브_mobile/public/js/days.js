/**
 * days.js — 소중한 날(11-30): 발자취 [소중한 날] 탭 · 날 더하기/고치기 · 홈 [오늘] 맨 위 한 줄.
 * 생일·기념일·기일을 적어 두면 다가올 때 알려 주고, 지난 그날의 기록을 다시 보여 준다(음력 포함).
 * API: GET/POST /api/days · DELETE /api/days/:id
 */
Object.assign(Mob, {

  async _dyLoad(force) {
    if (state.days && !force) return state.days;
    try {
      const d = await fetchJSON('/api/days', {}, 15000);
      if (!d?.success) throw new Error(d?.error || '');
      state.days = d;
    } catch { state.days = { error: true, days: [] }; }
    return state.days;
  },

  _dyWhen(n) { return n === 0 ? '오늘' : n === 1 ? '내일' : `D-${n}`; },
  _dyDate(s) { return `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일`; },
  _dySub(x) {
    const parts = [this._dyDate(x.next.date)];
    if (x.lunar) parts.push(`음력 ${x.month}월 ${x.day}일`);
    if (x.next.nth) parts.push(x.kind === 'anniversary' ? `${x.next.nth}주년` : x.kind === 'memorial' ? `${x.next.nth}주기` : `${x.next.nth}번째`);
    return parts.join(', ');
  },

  /* 한 소중한 날의 연도별 날짜 목록(오늘 당일이면 올해 포함, 최신 해부터)과 각 해의 기록 매칭 */
  _dyTimelineOf(x) {
    const today = toLocalDateStr(new Date());
    const rawDates = [...(x.past || [])];
    if (x.next?.date && x.next.daysLeft === 0 && !rawDates.includes(x.next.date)) rawDates.unshift(x.next.date);
    const dates = [...new Set(rawDates.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today))].sort().reverse();
    const pool = [...(state.items || [])];
    const seen = new Set(pool.map(i => i.id));
    (state.lifeItems || []).forEach(i => { if (i && !seen.has(i.id)) { pool.push(i); seen.add(i.id); } });
    const itemDate = i => {
      const ds = String(i?.date || '').slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(ds) ? ds : toLocalDateStr(new Date(i.createdAt));
    };
    return dates.map(date => {
      const items = pool
        .filter(i => i && i.type !== 'daily_delivery' && itemDate(i) === date)
        .sort((a, b) => (b.contentType === 'life' ? 1 : 0) - (a.contentType === 'life' ? 1 : 0));
      return { date, year: date.slice(0, 4), isToday: date === today, items };
    });
  },

  async _dyEnsurePool() {
    if (!(state.items || []).length) {
      try {
        const d = await fetchJSON(`/api/items?mode=${this._modeEnum()}&limit=500`, {}, 15000);
        state.items = parseFeedsArray(d?.items ?? d);
      } catch {}
    }
  },

  _dyGotoManage() {
    this.dyClose?.();
    this.switchView('manage', el('bnManage'));
    setTimeout(() => el('daysManageBlock')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180);
  },

  /* ── 발자취 > 소중한 날: 해마다의 추억 앨범 (등록·수정은 설정으로 분리) ── */
  async renderDays() {
    const box = el('footDays'); if (!box) return;
    box.innerHTML = '<p class="hm-quiet" style="padding:20px">불러오는 중이에요</p>';
    const [d] = await Promise.all([this._dyLoad(true), this._dyEnsurePool()]);
    const e = s => this._hmEsc(s);
    const list = d.days || [];
    const cards = list.map(x => {
      const tl = this._dyTimelineOf(x);
      const withMem = tl.filter(y => y.items.length);
      const latest = withMem[0];
      const topItem = latest?.items[0];
      const ph = topItem?.life?.photos?.[0] || '';
      const snippet = topItem ? (topItem.contentType === 'life' ? String(topItem.text || '').trim() || '사진 기록' : this._hmItemLabel(topItem)) : '';
      const preview = latest
        ? `<div class="dy-album__mem">
            ${ph ? `<span class="dy-album__frame"><img class="dy-album__ph" src="${e(ph)}" alt="" loading="lazy"/></span>` : ''}
            <span class="dy-album__txt"><b>${e(latest.year)}년</b> ${e(snippet)}</span>
          </div>`
        : `<p class="dy-album__quiet">아직 남긴 기록이 없어요 · 눌러서 해마다의 자리를 살펴보세요</p>`;
      return `<li class="dy-album">
        <button type="button" class="dy-album__btn" onclick="Mob.dyOpen('${x.id}')">
          <div class="dy-album__top">
            <span class="dy-when${x.next.daysLeft <= 3 ? ' is-near' : ''}">${this._dyWhen(x.next.daysLeft)}</span>
            <span class="dy-main"><b>${e(x.title)}</b><small>${e(this._dySub(x))}</small></span>
            ${withMem.length ? `<span class="dy-album__cnt">${withMem.length}해 기록</span>` : ''}
          </div>
          ${preview}
        </button>
      </li>`;
    }).join('');
    box.innerHTML = `<div class="dy">
      <header class="dy-album-head">
        <p class="ency-cover__kicker">SPECIAL DAYS</p>
        <p class="dy-lede">소중한 날마다 그해 무엇을 했는지 해마다 쌓아 두었어요.</p>
      </header>
      ${cards
        ? `<ul class="dy-albums">${cards}</ul>
           <p class="dy-album-foot"><button type="button" class="hm-link" onclick="Mob._dyGotoManage()">설정에서 소중한 날 관리하기</button></p>`
        : `<div class="dy-empty-box">
             <p class="dy-empty">아직 적어 둔 소중한 날이 없어요.<br>설정에서 생일이나 기념일을 적어 두면 해마다의 추억이 여기에 쌓여요.</p>
             <button type="button" class="rd-save" onclick="Mob._dyGotoManage()">설정에서 소중한 날 적기</button>
           </div>`}
    </div>`;
  },

  /* ── 설정 > 소중한 날 관리 (등록 · 수정 · 삭제 · 알림) ── */
  async renderDaysManage() {
    const box = el('manageDaysList'); if (!box) return;
    const d = await this._dyLoad(true), e = s => this._hmEsc(s);
    const list = d.days || [];
    if (!list.length) {
      box.innerHTML = '<p class="dy-set-empty">아직 적어 둔 날이 없어요. 부모님 생신부터 적어 볼까요?</p>';
      return;
    }
    box.innerHTML = `<ul class="dy-set-list">${list.map(x => `<li>
      <div class="dy-set-info">
        <b>${e(x.title)}</b>
        <small>${e(this._dyWhen(x.next.daysLeft))} · ${e(this._dySub(x))}</small>
      </div>
      <div class="dy-set-acts">
        <button type="button" class="hm-link" onclick="Mob.dyOpenForm('${x.id}')">고치기</button>
        <button type="button" class="hm-link dy-del" onclick="Mob.dyDelete('${x.id}')">지우기</button>
      </div>
    </li>`).join('')}</ul>`;
  },

  /* ── 시트(표현 카드와 같은 모양) ── */
  _dySheet(html, label = '소중한 날') {
    let sheet = el('dySheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'dySheet'; sheet.className = 'en-sheet'; sheet.hidden = true;
      sheet.innerHTML = '<div class="en-sheet__back" onclick="Mob.dyClose()"></div><div class="en-sheet__panel" role="dialog" aria-modal="true" aria-label="소중한 날" tabindex="-1"></div>';
      document.body.appendChild(sheet);
      this._sheetDrag?.(sheet, () => Mob.dyClose());   /* 12-06 끌어내려 닫기 */
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !el('dySheet')?.hidden) Mob.dyClose(); });
    }
    const panel = sheet.querySelector('.en-sheet__panel');
    panel.setAttribute('aria-label', label || '소중한 날');
    panel.innerHTML = `<div class="en-sheet__top"><div class="en-sheet__grip" aria-hidden="true"></div><button type="button" class="en-sheet__close" onclick="Mob.dyClose()" aria-label="닫기"><i class="ti ti-x"></i></button></div>${html}`;
    sheet.hidden = false;
    requestAnimationFrame(() => { sheet.classList.add('is-open'); panel.focus(); });
  },
  dyClose() {
    const sheet = el('dySheet'); if (!sheet || sheet.hidden) return;
    sheet.classList.remove('is-open');
    setTimeout(() => { sheet.hidden = true; }, 200);
  },

  /** 한 날 — 해마다의 기록(있었던 해는 사진+문장, 그냥 넘어간 해는 조용한 한 줄 + 채우기) */
  dyOpen(id) {
    const x = (state.days?.days || []).find(d => d.id === id); if (!x) return;
    const e = s => this._hmEsc(s);
    const tl = this._dyTimelineOf(x);
    const rows = tl.map(y => {
      const dateLbl = this._dyDate(y.date);
      if (y.items.length) {
        const cards = y.items.slice(0, 3).map(it => {
          const isLife = it.contentType === 'life';
          const ph = it.life?.photos?.[0] || '';
          const txt = isLife ? (String(it.text || '').trim() || '사진 기록') : this._hmItemLabel(it);
          const fn = isLife ? `Mob.dyClose();Mob.hmOpenDiary('${e(it.id)}')` : `Mob.dyClose();Mob.encyOpenSaved('${e(it.id)}')`;
          return `<button type="button" class="dy-mem" onclick="${fn}">
            ${ph ? `<img class="dy-mem__ph" src="${e(ph)}" alt="" loading="lazy"/>` : ''}
            <span class="dy-mem__t">${e(txt)}</span>
          </button>`;
        }).join('');
        return `<li class="dy-yr is-has">
          <div class="dy-yr__head"><b>${e(y.year)}년${y.isToday ? ' · 오늘' : ''}</b><small>${e(dateLbl)}</small></div>
          <div class="dy-yr__mems">${cards}</div>
        </li>`;
      }
      return `<li class="dy-yr is-quiet">
        <div class="dy-yr__head"><b>${e(y.year)}년${y.isToday ? ' · 오늘' : ''}</b><small>${e(dateLbl)}</small></div>
        <div class="dy-yr__pass">
          <span>${y.isToday ? '아직 오늘의 기록이 없어요' : '조용히 지나간 해'}</span>
          <button type="button" class="hm-link dy-yr__fill" onclick="Mob.dyClose();Mob.openAdd('diary','${e(y.date)}')">${y.isToday ? '오늘 남기기' : '기록 채우기'}</button>
        </div>
      </li>`;
    }).join('');
    const primaryDate = x.next.daysLeft === 0 ? toLocalDateStr(new Date()) : (tl[0]?.date || '');
    this._dySheet(`
      <p class="rd-kicker">${e(state.days.kinds?.[x.kind] || '')}</p>
      <h3 class="dy-title">${e(x.title)}</h3>
      <p class="dy-next">${e(this._dyWhen(x.next.daysLeft))}, ${e(this._dySub(x))}</p>
      <p class="en-card-lbl">해마다의 발자취</p>
      ${rows ? `<ol class="dy-tl">${rows}</ol>` : '<p class="hm-quiet">올해부터 이 날의 기록을 쌓아 보세요.</p>'}
      <div class="en-card-actions">
        ${x.phone ? `<a class="rd-save is-on dy-callbtn" href="tel:${e(x.phone.replace(/[^0-9+]/g, ''))}">전화하기</a>` : ''}
        <button type="button" class="rd-save" onclick="Mob.dyClose();Mob.openAdd('diary','${e(primaryDate)}')">이 날 남기기</button>
      </div>
      <div class="dy-edit">
        <button type="button" class="hm-link" onclick="Mob._dyGotoManage()">설정에서 관리하기</button>
      </div>`, x.title);
  },

  /** 날 더하기 / 고치기 */
  dyOpenForm(id) {
    const x = id ? (state.days?.days || []).find(d => d.id === id) : null;
    const e = s => this._hmEsc(s), v = x || { kind: 'birthday', month: new Date().getMonth() + 1, day: new Date().getDate(), lunar: false, remind: ['d1'] };
    const kinds = state.days?.kinds || { birthday: '생일', anniversary: '기념일', memorial: '기일', etc: '그 밖의 날' };
    const opts = (n, cur) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === Number(cur) ? ' selected' : ''}>${i + 1}</option>`).join('');
    this._dySheet(`
      <h3 class="dy-title">${x ? '날 고치기' : '날 더하기'}</h3>
      <label class="mvw-eng-label" for="dyTitle">무슨 날인가요</label>
      <input id="dyTitle" class="mvw-eng-text" maxlength="40" placeholder="예: 어머니 생신, 결혼기념일" value="${e(v.title || '')}">
      <p class="mvw-eng-label">어떤 날</p>
      <div class="en-topics">${Object.entries(kinds).map(([k, ko]) => `
        <label class="mvw-eng-opt"><input type="radio" name="dyKind" value="${k}"${k === v.kind ? ' checked' : ''}><span>${e(ko)}</span></label>`).join('')}</div>
      <p class="mvw-eng-label">날짜</p>
      <div class="dy-datebox">
        <label class="en-wd"><select id="dyMonth" aria-label="월">${opts(12, v.month)}</select><span>월</span></label>
        <label class="en-wd"><select id="dyDay" aria-label="일">${opts(31, v.day)}</select><span>일</span></label>
        <label class="mvw-eng-opt dy-lunar"><input type="checkbox" id="dyLunar"${v.lunar ? ' checked' : ''}><span>음력</span></label>
      </div>
      <label class="mvw-eng-label" for="dyYear">처음 해 <small>몇 번째인지 셀 때, 선택</small></label>
      <input id="dyYear" class="mvw-eng-text" inputmode="numeric" maxlength="4" placeholder="예: 2014" value="${e(v.year || '')}">
      <label class="mvw-eng-label" for="dyPhone">연락처 <small>전화 바로 걸기용, 선택 — 나만 봐요</small></label>
      <input id="dyPhone" class="mvw-eng-text" type="tel" maxlength="20" placeholder="010-0000-0000" value="${e(v.phone || '')}">
      <p class="mvw-eng-label">알림 <small>곧 열려요 — 미리 골라 두면 그때부터 와요</small></p>
      <div class="en-topics">${[['d7', '일주일 전'], ['d1', '하루 전'], ['d0', '당일']].map(([k, ko]) => `
        <label class="mvw-eng-opt"><input type="checkbox" name="dyRemind" value="${k}"${(v.remind || []).includes(k) ? ' checked' : ''}><span>${ko}</span></label>`).join('')}</div>
      <p class="mvw-eng-err" id="dyErr" role="alert"></p>
      <div class="mvw-eng-actions"><button type="button" class="mvw-eng-btn is-main" onclick="Mob.dySave('${x ? x.id : ''}')">저장</button></div>`);
  },

  async dySave(id) {
    const body = {
      id: id || undefined,
      title: el('dyTitle')?.value || '', kind: document.querySelector('input[name="dyKind"]:checked')?.value,
      month: el('dyMonth')?.value, day: el('dyDay')?.value, lunar: !!el('dyLunar')?.checked,
      year: (el('dyYear')?.value || '').trim() || null, phone: el('dyPhone')?.value || '',
      remind: [...document.querySelectorAll('input[name="dyRemind"]:checked')].map(i => i.value),
    };
    const err = el('dyErr'); if (err) err.textContent = '';
    try {
      const d = await fetchJSON('/api/days', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, 15000);
      if (!d?.success) throw new Error(d?.error || '');
      this.dyClose();
      toast(id ? '고쳤어요' : '소중한 날을 적어 두었어요', 'ok');
      state.days = null;
      this.renderDaysManage();
      this.renderDays();
    } catch (e) { if (err) err.textContent = e.message || '저장하지 못했어요'; }
  },

  async dyDelete(id) {
    if (!confirm('이 날을 지울까요? 지우면 되돌릴 수 없어요.')) return;
    try {
      const d = await fetchJSON(`/api/days/${encodeURIComponent(id)}`, { method: 'DELETE' }, 15000);
      if (!d?.success) throw new Error(d?.error || '');
      this.dyClose(); state.days = null;
      this.renderDaysManage();
      this.renderDays();
      toast('지웠어요', 'ok');
    } catch (e) { toast(e.message || '지우지 못했어요', 'err'); }
  },

  /* ── 홈 [오늘] 맨 위 — 사흘 안에 다가오는 날 ── */
  _dyHomeLine() {
    const near = (state.days?.days || []).filter(x => x.next.daysLeft <= 3);
    if (!near.length) return '';
    const e = s => this._hmEsc(s);
    return `<div class="dy-home">${near.slice(0, 2).map(x => `
      <div class="dy-home-row">
        <button type="button" class="dy-home-main" onclick="Mob.switchView('summary', el('bnSummary'));Mob.footTab('days');setTimeout(()=>Mob.dyOpen('${x.id}'),300)">
          <span class="dy-when is-near">${this._dyWhen(x.next.daysLeft)}</span>
          <span>${x.next.daysLeft === 0 ? `오늘, <b>${e(x.title)}</b>` : `<b>${e(x.title)}</b>까지 ${x.next.daysLeft}일 남았어요`}</span>
        </button>
        ${x.phone ? `<a class="dy-call" href="tel:${e(x.phone.replace(/[^0-9+]/g, ''))}">전화</a>` : ''}
      </div>`).join('')}</div>`;
  },
  async _dyHomeInsert() {
    await this._dyLoad();
    const box = el('hmToday'); if (!box || box.querySelector('.dy-home')) return;
    const line = this._dyHomeLine();
    if (line) box.insertAdjacentHTML('afterbegin', line);
  },
});
