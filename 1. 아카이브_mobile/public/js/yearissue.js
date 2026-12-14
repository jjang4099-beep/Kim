/**
 * yearissue.js — 연말 특별호 "나의 2026" (Mob 확장, 새 전역 없음)
 * 설계: docs/superpowers/specs/2026-12-08-year-issue-design.md
 *  - 들어가는 곳: 홈 [나의 기록] 맨 위 띠(12-20 ~ 1-31) · 설정의 분기 편지 칸(언제든, 그 전에는 미리 보기)
 *  - 겹창은 분기 편지와 같은 #letterView를 빌려 쓴다(뒤로 가기는 back.js 'yearIssue')
 *  - 장별 데이터·카드 글줄은 lib/yearIssue.js(Mob._yearIssue), 엔딩 카드는 1080×1920 캔버스(늘 종이색)
 */
Object.assign(Mob, {
  _YI_YEAR: 2026,
  /* 캔버스는 CSS 변수를 못 읽는다 — 라이트 토큰 값과 같은 색(style_mobile.css :root) */
  _YI_INK: { paper: '#F3F5F2', ink: '#1E2B3A', sub: '#5E6B78', faint: '#8A96A1', accent: '#2F5D8A', tag: '#FAFBF9' },

  _yiArrived() {
    const d = toLocalDateStr(new Date()), y = this._YI_YEAR;
    return d >= `${y}-12-20` && d <= `${y + 1}-01-31`;
  },
  _yiEsc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },

  /* 홈 [나의 기록] 맨 위 띠 */
  _yiBannerHTML() {
    if (!this._yiArrived()) return '';
    return `<button type="button" class="yi-banner" onclick="Mob.openYearIssue()">
      <span class="yi-banner__year">${this._YI_YEAR}</span>
      <span class="yi-banner__text"><b>나의 ${this._YI_YEAR} 특별호가 도착했어요</b><small>한 해의 기록을 한 권으로 펼쳐 보기</small></span>
    </button>`;
  },
  /* 설정 › 분기 편지 칸 옆 */
  _yiSettingsHTML() {
    const y = this._YI_YEAR;
    return `<button type="button" class="ml-yi" onclick="Mob.openYearIssue()"><b>${y} 특별호</b><small>${this._yiArrived() ? '한 해 돌아보기' : '미리 보기 · 12월 20일에 도착해요'}</small></button>`;
  },

  async openYearIssue() {
    const view = el('letterView'), body = el('letterBody'); if (!view || !body || !this._yearIssue) return;
    const y = this._YI_YEAR;
    const close = `<div class="mob-letter__bar"><button type="button" class="mob-letter__close" onclick="Mob.closeYearIssue()" aria-label="특별호 닫기"><i class="ti ti-x"></i></button></div>`;
    state.yiOpen = true;
    view.hidden = false; view.scrollTop = 0; document.body.style.overflow = 'hidden';
    body.innerHTML = `${close}<div class="mob-letter__wait"><span class="mob-spin"></span><p>한 해의 기록을 엮고 있어요</p></div>`;
    const [ency, review] = await Promise.all([
      fetchJSON(`/api/encyclopedia?year=${y}&mode=${this._modeEnum()}`, {}, 20000).catch(() => null),
      fetchJSON(`/api/chronicle/review/${y}?mode=ALL&stable=1`, {}, 90000).catch(() => null),
    ]);
    if (!state.courses) { try { const d = await fetchJSON('/api/courses', {}, 15000); if (d?.success) state.courses = d; } catch {} }
    if (!state.yiOpen) return;   // 기다리는 사이 닫았으면 그리지 않는다
    const st = this._studyStats();
    state.yiFacts = this._yearIssue.issueFacts({ ency: ency?.success ? ency : {}, review: review?.success ? review : {}, relics: st.relics, year: y });
    body.innerHTML = close + this._yiHTML(state.yiFacts);
    this._yiMakeCard().catch(() => { const w = el('yiCardWrap'); if (w) w.innerHTML = '<p class="yi-invite">카드를 그리지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; });
  },
  closeYearIssue() {
    state.yiOpen = false;
    const view = el('letterView'); if (view) view.hidden = true;
    document.body.style.overflow = '';
    if (state.yiCardUrl) { URL.revokeObjectURL(state.yiCardUrl); state.yiCardUrl = ''; }
  },

  _yiHTML(f) {
    const e = s => this._yiEsc(s), y = f.year;
    const md = d => d ? `${+String(d).slice(5, 7)}.${String(d).slice(8, 10)}` : '';
    const inv = t => t ? `<p class="yi-invite">${e(t)}</p>` : '';
    const L = f.learned, P = f.places;
    const dsum = L.depth[1] + L.depth[2] + L.depth[3];
    const bar = dsum ? `<div class="yi-depth" role="img" aria-label="발견 ${L.depth[1]} · 되새김 ${L.depth[2]} · 내 언어 ${L.depth[3]}">
        ${[1, 2, 3].map(k => L.depth[k] ? `<span class="yi-depth__seg yi-depth__seg--${k}" style="flex:${L.depth[k]}"></span>` : '').join('')}</div>
        <p class="yi-depth__legend"><span>발견 ${L.depth[1]}</span><span>되새김 ${L.depth[2]}</span><span>내 언어 ${L.depth[3]}</span></p>` : '';
    const nums = (list) => `<div class="yi-nums">${list.map(([n, label]) => `<div><b>${n}</b><span>${label}</span></div>`).join('')}</div>`;
    const ch = (n, title, inner) => `<section class="yi-ch"><h3 class="yi-ch__head"><span class="yi-ch__n">${n}</span>${title}</h3>${inner}</section>`;

    const hero = typeof this._studyHeroMeta === 'function' ? this._studyHeroMeta() : { id: 'sera', name: '세라' };
    const gr = this._growth ? this._growth.computeGrowth({
      courses: state.courses,
      ency: state.ency,
      items: state.items,
      lifeItems: state.lifeItems,
      english: state.english,
      record: state.record,
      days: state.days,
      today: toLocalDateStr(new Date()),
    }) : null;
    const cg = (gr && this._growth) ? this._growth.companionGrowth(gr, hero) : null;
    const growthBlock = (gr && gr.totalScore > 0)
      ? `<div class="yi-growth">
          <div class="yi-growth__hd">
            <span class="yi-label" style="margin:0">올해의 6대 지성 소양</span>
            <b class="yi-growth__stage">${e(gr.stage.label)} · 총 ${gr.totalScore}</b>
          </div>
          <div class="gr-compass-wrap">${this._growth.radarSVG(gr)}</div>
          ${cg ? `<p class="yi-growth__say"><b>${e(hero.name)}</b> · “${e(cg.quote)}”</p>` : ''}
        </div>`
      : '';

    return `<article class="yi">
      <header class="yi-cover">
        <p class="yi-cover__kicker">연말 특별호</p>
        <h2 class="yi-cover__title">나의 ${y}</h2>
        <p class="yi-cover__days">${f.cover.days ? `올해 기록한 날 <b>${f.cover.days}</b>일` : '첫 기록을 기다리는 한 해'}</p>
        <figure class="yi-cover__sera"><img src="${this._seraPoseImg('idle')}" alt="서재의 ${e(hero.name)}" decoding="async">
          <figcaption>올해도 서재에 와 줘서 고마워요.</figcaption></figure>
      </header>
      ${ch(1, '배운 것', L.invite ? inv(L.invite) : `
        ${nums([[L.entries, '표제어'], [L.mine, '내 언어'], [L.recalled, '되새김']])}
        ${bar}
        ${L.fields.length ? `<p class="yi-label">많이 읽은 분야</p><ol class="yi-fields">${L.fields.map(x => `<li><span>${e(x.label)}</span><b>${x.count}</b></li>`).join('')}</ol>` : ''}
        ${L.relics.length ? `<p class="yi-label">완주한 길의 보물</p><div class="yi-relics">${L.relics.map(r => `<figure>${this._kmArtSVG ? this._kmArtSVG('relic', r.glyph, 'yi-relic') : ''}<figcaption>${e(r.name)}</figcaption></figure>`).join('')}</div>` : ''}
        ${growthBlock}`)}
      ${ch(2, '다녀온 곳 · 남긴 날', P.invite ? inv(P.invite) : `
        ${nums([[P.countries.length, '나라'], [P.diaries, '일기'], [P.photos, '사진']])}
        ${P.countries.length ? `<p class="yi-places">${P.countries.map(e).join(' · ')}</p>` : ''}
        ${P.scenes.length ? `<p class="yi-label">올해의 장면</p><ul class="yi-scenes">${P.scenes.map(s => `<li><time>${md(s.date)}</time><span>${e(s.text)}</span></li>`).join('')}</ul>` : ''}`)}
      ${ch(3, '내 문장', f.words.invite ? inv(f.words.invite) : f.words.quotes.map(q => `<blockquote class="yi-quote"><p><mark>${e(q.text)}</mark></p><cite>${e(q.word)}</cite></blockquote>`).join(''))}
      ${ch(4, '한 해를 돌아보는 편지', f.letter.invite ? inv(f.letter.invite) : `<div class="yi-letter">${this._rdParas ? this._rdParas(f.letter.text, 3) : `<p>${e(f.letter.text)}</p>`}</div>`)}
      ${ch(5, '엔딩 카드', `<p class="yi-note">숫자와 칭호, 수호 펫만 담겨요. 내 문장은 카드에 들어가지 않아요.</p>
        <div class="yi-card" id="yiCardWrap"><div class="mob-letter__wait"><span class="mob-spin"></span><p>카드를 그리고 있어요</p></div></div>
        <div class="yi-actions"><button type="button" class="yi-btn yi-btn--main" onclick="Mob.yiShareCard()">이미지로 공유</button>
          <button type="button" class="yi-btn" onclick="Mob.yiSaveCard()">이미지 저장</button></div>`)}
      <p class="mob-letter__foot">${y}년도 당신의 역사로 쌓였어요.</p>
    </article>`;
  },

  /* ── 엔딩 카드(1080×1920) ── */
  _yiLoadImg(src) {
    return new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => no(new Error(src)); im.src = src; });
  },
  async _yiMakeCard() {
    const Y = this._yearIssue, C = this._YI_INK, W = 1080, H = 1920;
    const st = this._studyStats();
    const lines = Y.endingLines({ persona: this._studyPersona(st), facts: state.yiFacts, year: this._YI_YEAR });
    const theme = this._ROOM_THEMES.find(t => t.id === this._studyRoomThemeActual()) || this._ROOM_THEMES[1];
    const pets = this._studyRoomPets().map(id => ({ img: this._studyPetMeta(id).img, name: this._studyPetDisplayName(id) }));
    try { await Promise.all(['700 92px Hahmlet', '400 36px Pretendard', '600 34px Pretendard'].map(f => document.fonts.load(f))); } catch {}
    const [room, sera, ...petImgs] = await Promise.all([theme.img, this._seraPoseImg('idle'), ...pets.map(p => p.img)].map(s => this._yiLoadImg(s)));

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const serif = (w, px) => `${w} ${px}px Hahmlet, 'Noto Serif KR', serif`;
    const sans = (w, px) => `${w} ${px}px Pretendard, 'Apple SD Gothic Neo', sans-serif`;
    const text = (t, x, y, font, color, align = 'center') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);

    /* 위: 2026년의 당신은 / 칭호 / 였습니다 */
    text(lines.lead, W / 2, 210, sans(400, 44), C.sub);
    const tl = Y.wrapText(lines.title, 9).slice(0, 3);
    let yy = 330;
    tl.forEach(t => { text(t, W / 2, yy, serif(700, 92), C.ink); yy += 116; });
    text(lines.tail, W / 2, yy - 10, serif(400, 56), C.ink);

    /* 가운데: 방(가로 꽉 차게, 위아래 잘라 맞춤) + 세라 + 수호 펫과 이름 */
    const top = yy + 50, bottom = 1470, rh = bottom - top;
    const sw = room.naturalWidth, sh = Math.min(room.naturalHeight, sw * rh / W);
    g.drawImage(room, 0, (room.naturalHeight - sh) / 2, sw, sh, 0, top, W, rh);
    const sprite = (im, cx, footY, h) => { const w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, cx - w / 2, footY - h, w, h); return w; };
    sprite(sera, W * 0.62, top + rh * 0.95, rh * 0.68);
    petImgs.forEach((im, i) => {
      const cx = W * (i ? 0.37 : 0.2), foot = top + rh * 0.84;
      sprite(im, cx, foot, rh * 0.25);
      g.font = sans(600, 32);
      const name = String(pets[i].name), tw = g.measureText(name).width + 36;
      g.fillStyle = C.tag; g.globalAlpha = 0.92;
      g.beginPath(); g.roundRect ? g.roundRect(cx - tw / 2, foot + 12, tw, 52, 26) : g.rect(cx - tw / 2, foot + 12, tw, 52); g.fill();
      g.globalAlpha = 1;
      text(name, cx, foot + 49, sans(600, 32), C.ink);
    });

    /* 아래: 숫자 셋 · 한 줄 · 맨 아래 작은 글씨 */
    const n = lines.stats.length;
    lines.stats.forEach((s, i) => {
      const cx = W * (i + 1) / (n + 1);
      text(s.n.toLocaleString('ko-KR'), cx, 1590, serif(700, 80), C.accent);
      text(s.label, cx, 1640, sans(400, 32), C.sub);
    });
    Y.wrapText(lines.sub, 26).slice(0, 2).forEach((t, i) => text(t, W / 2, 1730 + i * 50, sans(400, 34), C.sub));
    text(lines.footer, W / 2, 1860, sans(400, 28), C.faint);

    const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
    if (!blob) throw new Error('blob');
    if (state.yiCardUrl) URL.revokeObjectURL(state.yiCardUrl);
    state.yiCardBlob = blob; state.yiCardUrl = URL.createObjectURL(blob);
    const wrap = el('yiCardWrap');
    if (wrap) wrap.innerHTML = `<img src="${state.yiCardUrl}" alt="${this._yiEsc(`${lines.lead} ${lines.title}${lines.tail}`)}" width="1080" height="1920">`;
  },
  _yiFile() { return state.yiCardBlob ? new File([state.yiCardBlob], `나의${this._YI_YEAR}.png`, { type: 'image/png' }) : null; },
  async yiShareCard() {
    const file = this._yiFile(); if (!file) { toast('카드를 그리는 중이에요…', ''); return; }
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: `나의 ${this._YI_YEAR}` }); } catch (e) { if (e?.name !== 'AbortError') this.yiSaveCard(); }
    } else this.yiSaveCard();
  },
  yiSaveCard() {
    if (!state.yiCardUrl) { toast('카드를 그리는 중이에요…', ''); return; }
    const a = document.createElement('a');
    a.href = state.yiCardUrl; a.download = `나의${this._YI_YEAR}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    toast('이미지를 저장했어요', 'ok');
  },
});
