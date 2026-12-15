/**
 * sharecard.js — 아카이브 인스타 홍보 엽서 스튜디오 (12-15)
 * ────────────────────────────────────────────────────────────────────────────
 *  - ① 문장 책갈피 (메인 · 미술관 티켓 & 수첩 형광펜 감성 · 원화/텍스트 자동 대응)
 *  - ③ 동반자 폴라로이드 (선택 · 10인 캐릭터 화보 또는 수채화 서재 방 + 프메 감성 소양 바)
 *  - 스토리(9:16 · 1080×1920) / 피드(4:5 · 1080×1350) · 낮의 수첩 / 밤의 서재 테마 전환
 *  - 내 생각 바로 덧붙이기 · Web Share API 이미지 공유 · PNG 저장 · 인스타 캡션 원터치 복사
 *
 * 새 전역 없이 Mob 에만 붙는다.
 */
'use strict';

Object.assign(Mob, {

  _scState: {
    mode: 'bookmark',       // 'bookmark' | 'companion'
    ratio: 'story',         // 'story' (9:16) | 'feed' (4:5)
    theme: 'light',         // 'light' | 'dark'
    compScene: 'cg',        // 'cg' (1인칭 화보) | 'room' (내 미니 방 배경)
    includeThought: true,
    customThought: '',
    source: null,
    blob: null,
    url: '',
    renderSeq: 0,
  },

  _scResolveFallbackSource() {
    if (state.readerItem) return state.readerItem;
    const feeds = state.feedItems || [];
    const dk = feeds.find(x => x && (x.subId === 'daily_knowledge' || x.subId === 'daily_wisdom' || x.title));
    if (dk) return dk;
    for (const f of state.ency?.knowledge || []) {
      for (const b of f.branches || []) {
        if (b.entries?.length) return { field: f, branch: b, en: b.entries[0] };
      }
    }
    return null;
  },

  openShareCard(mode = 'bookmark', source = null) {
    const view = el('shareCardView'), body = el('shareCardBody');
    if (!view || !body || !this._shareCard) return;

    const st = this._scState;
    st.mode = mode === 'companion' ? 'companion' : 'bookmark';
    st.theme = st.mode === 'companion' ? 'dark' : 'light';
    st.source = source || this._scResolveFallbackSource();
    st.includeThought = true;
    const initialData = this._scCurrentBookmarkData();
    st.customThought = initialData.thought || '';

    this._scRenderShell();
    view.hidden = false;
    view.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    this._scRedraw();
  },

  closeShareCard() {
    const view = el('shareCardView');
    if (view) view.hidden = true;
    // 아래에 읽기 화면이나 편지 창이 열려 있지 않을 때만 body 스크롤 복구
    const keepLock = (el('readerView') && !el('readerView').hidden)
      || (el('letterView') && !el('letterView').hidden)
      || (el('engView') && !el('engView').hidden);
    if (!keepLock) document.body.style.overflow = '';
    if (this._scState.url) {
      URL.revokeObjectURL(this._scState.url);
      this._scState.url = '';
    }
  },

  scSetMode(mode) {
    if (!['bookmark', 'companion'].includes(mode)) return;
    this._scState.mode = mode;
    this._scState.theme = mode === 'companion' ? 'dark' : 'light';
    if (mode === 'bookmark' && !this._scState.source) {
      this._scState.source = this._scResolveFallbackSource();
    }
    this._scRenderShell();
    this._scRedraw();
  },

  scSetRatio(ratio) {
    if (!['story', 'feed'].includes(ratio)) return;
    this._scState.ratio = ratio;
    this._scRenderShell();
    this._scRedraw();
  },

  scSetTheme(theme) {
    if (!['light', 'dark'].includes(theme)) return;
    this._scState.theme = theme;
    this._scRenderShell();
    this._scRedraw();
  },

  scSetCompScene(scene) {
    if (!['cg', 'room'].includes(scene)) return;
    this._scState.compScene = scene;
    this._scRenderShell();
    this._scRedraw();
  },

  scToggleThought() {
    this._scState.includeThought = !this._scState.includeThought;
    this._scRenderShell();
    this._scRedraw();
  },

  scInputThought(val) {
    this._scState.customThought = String(val || '').slice(0, 120);
    clearTimeout(this._scInputTimer);
    this._scInputTimer = setTimeout(() => this._scRedraw(), 220);
  },

  _scCurrentBookmarkData() {
    const SC = this._shareCard;
    const src = this._scState.source || this._scResolveFallbackSource();
    const visualObj = src?.en
      ? this._visualFind?.(src.en.id)
      : this._visualFind?.(src);
    const rawField = src?.field?.id || src?.en?.field || src?.slotField || src?.field || src?.category || '';
    const facetId = this._growth?.facetForField?.(rawField) || 'insight';
    const facetLabel = this._growth?.facetLabelOf?.(facetId) || '통찰력';
    const entriesCnt = state.ency?.counts?.entries || (state.items || []).length || 1;
    const hasThought = !!String(this._scState.customThought || src?.en?.mine?.text || '').trim();
    return SC.extractBookmarkData(src, {
      today: typeof toLocalDateStr === 'function' ? toLocalDateStr(new Date()) : '',
      serialNum: Math.max(1, entriesCnt),
      visual: visualObj,
      facetLabel,
      facetGain: hasThought ? 13 : 5,
      thought: this._scState.customThought || undefined,
    });
  },

  _scRenderShell() {
    const body = el('shareCardBody');
    if (!body) return;
    const e = s => this._hmEsc(s);
    const st = this._scState;
    const isBk = st.mode === 'bookmark';

    const modeOptsHtml = isBk
      ? `<div class="sc-opt-row">
          <span class="sc-opt-lbl">내 생각</span>
          <button type="button" class="sc-chip${st.includeThought ? ' is-on' : ''}" aria-pressed="${st.includeThought}" onclick="Mob.scToggleThought()">${st.includeThought ? '카드에 담기 켜짐' : '카드에서 숨김'}</button>
        </div>
        ${st.includeThought ? `<label class="sc-note-box">
          <span class="sr-only">카드에 담을 내 한 줄 생각</span>
          <input type="text" class="sc-note-input" maxlength="100" value="${e(st.customThought)}" placeholder="카드에 덧붙일 짧은 내 생각을 적어 보세요 (비우면 깔끔히 생략)" oninput="Mob.scInputThought(this.value)"/>
        </label>` : ''}`
      : `<div class="sc-opt-row">
          <span class="sc-opt-lbl">장면</span>
          <div class="sc-chips">
            <button type="button" class="sc-chip${st.compScene === 'cg' ? ' is-on' : ''}" aria-pressed="${st.compScene === 'cg'}" onclick="Mob.scSetCompScene('cg')">1인칭 서재 화보</button>
            <button type="button" class="sc-chip${st.compScene === 'room' ? ' is-on' : ''}" aria-pressed="${st.compScene === 'room'}" onclick="Mob.scSetCompScene('room')">내 서재 방 풍경</button>
          </div>
        </div>`;

    body.innerHTML = `
      <div class="mob-letter__bar sc-bar">
        <span class="sc-bar__title">아카이브 엽서 스튜디오</span>
        <button type="button" class="mob-letter__close" onclick="Mob.closeShareCard()" aria-label="엽서 스튜디오 닫기"><i class="ti ti-x"></i></button>
      </div>
      <div class="sc-wrap">
        <div class="sc-tabs" role="tablist" aria-label="엽서 종류 고르기">
          <button type="button" role="tab" class="sc-tab${isBk ? ' is-on' : ''}" aria-selected="${isBk}" onclick="Mob.scSetMode('bookmark')">문장 책갈피</button>
          <button type="button" role="tab" class="sc-tab${!isBk ? ' is-on' : ''}" aria-selected="${!isBk}" onclick="Mob.scSetMode('companion')">동반자 폴라로이드</button>
        </div>

        <div class="sc-stage is-${st.ratio}">
          <canvas id="scCanvas" class="sc-canvas" aria-label="인스타 공유 엽서 미리보기"></canvas>
          <div class="sc-busy" id="scBusy" hidden><span class="mob-spin"></span></div>
        </div>

        <div class="sc-controls">
          <div class="sc-opt-row">
            <span class="sc-opt-lbl">비율</span>
            <div class="sc-chips">
              <button type="button" class="sc-chip${st.ratio === 'story' ? ' is-on' : ''}" aria-pressed="${st.ratio === 'story'}" onclick="Mob.scSetRatio('story')">스토리 9:16</button>
              <button type="button" class="sc-chip${st.ratio === 'feed' ? ' is-on' : ''}" aria-pressed="${st.ratio === 'feed'}" onclick="Mob.scSetRatio('feed')">피드 4:5</button>
            </div>
          </div>
          <div class="sc-opt-row">
            <span class="sc-opt-lbl">무드</span>
            <div class="sc-chips">
              <button type="button" class="sc-chip${st.theme === 'light' ? ' is-on' : ''}" aria-pressed="${st.theme === 'light'}" onclick="Mob.scSetTheme('light')">낮의 수첩</button>
              <button type="button" class="sc-chip${st.theme === 'dark' ? ' is-on' : ''}" aria-pressed="${st.theme === 'dark'}" onclick="Mob.scSetTheme('dark')">밤의 서재</button>
            </div>
          </div>
          ${modeOptsHtml}
        </div>

        <div class="sc-actions">
          <button type="button" class="yi-btn yi-btn--main sc-act-main" onclick="Mob.scShareImage()">인스타 · 이미지 공유</button>
          <div class="sc-actions-sub">
            <button type="button" class="yi-btn sc-act-btn" onclick="Mob.scSaveImage()">이미지 저장</button>
            <button type="button" class="yi-btn sc-act-btn" onclick="Mob.scCopyCaption()">인스타 캡션 복사</button>
          </div>
        </div>
      </div>`;
  },

  /* ── 캔버스 드로잉 유틸 ── */
  _scLoadImg(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  },

  _scRRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  },

  _scDrawCover(ctx, img, x, y, w, h, focusY = 0.35) {
    const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
    const tr = w / Math.max(1, h);
    let sw, sh, sx, sy;
    if (ir > tr) {
      sh = img.naturalHeight; sw = sh * tr;
      sx = (img.naturalWidth - sw) / 2; sy = 0;
    } else {
      sw = img.naturalWidth; sh = sw / tr;
      sx = 0; sy = (img.naturalHeight - sh) * focusY;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  },

  _scWrap(ctx, text, maxW, maxLines = 4) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return [];
    const words = s.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 2) {
      lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,…\s]+$/, '') + '…';
    }
    return lines;
  },

  _scDrawParthenon(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 16); ctx.lineTo(28, 3); ctx.lineTo(52, 16); ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, 19); ctx.lineTo(50, 19);
    for (const cx of [12, 20, 28, 36, 44]) { ctx.moveTo(cx, 19); ctx.lineTo(cx, 35); }
    ctx.moveTo(5, 35); ctx.lineTo(51, 35);
    ctx.moveTo(2, 39); ctx.lineTo(54, 39);
    ctx.stroke();
    ctx.restore();
  },

  _scDrawDots(ctx, w, h, color) {
    ctx.save();
    ctx.fillStyle = color;
    for (let y = 24; y < h; y += 34) {
      for (let x = 24; x < w; x += 34) ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.restore();
  },

  async _scRedraw() {
    const cv = el('scCanvas');
    if (!cv || !this._shareCard) return;
    const seq = ++this._scState.renderSeq;
    const busy = el('scBusy');
    if (busy) busy.hidden = false;

    const dim = this._shareCard.getDimensions(this._scState.ratio);
    cv.width = dim.w;
    cv.height = dim.h;

    try {
      await Promise.all([
        "800 44px 'Hahmlet'",
        "600 30px 'Hahmlet'",
        "700 22px 'Cinzel'",
        "700 24px 'Pretendard'",
        "500 24px 'Pretendard'",
      ].map(f => document.fonts?.load?.(f).catch(() => {})));
    } catch {}

    if (seq !== this._scState.renderSeq) return;

    if (this._scState.mode === 'bookmark') {
      await this._scDrawBookmark(cv);
    } else {
      await this._scDrawCompanion(cv);
    }

    if (seq !== this._scState.renderSeq) return;
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
    if (seq !== this._scState.renderSeq) return;
    if (this._scState.url) URL.revokeObjectURL(this._scState.url);
    this._scState.blob = blob;
    this._scState.url = blob ? URL.createObjectURL(blob) : '';
    if (busy) busy.hidden = true;
  },

  /* ── ① 문장 책갈피 캔버스 (스토리 9:16 & 피드 4:5 · 낮/밤 · 원화/텍스트 자동 적응) ── */
  async _scDrawBookmark(cv) {
    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const isFeed = H < 1500;
    const isDark = this._scState.theme === 'dark';
    const data = this._scCurrentBookmarkData();
    const thought = this._scState.includeThought ? String(this._scState.customThought || '').trim() : '';

    const serif = (w, px) => `${w} ${px}px 'Hahmlet', 'Noto Serif KR', serif`;
    const sans  = (w, px) => `${w} ${px}px 'Pretendard', -apple-system, sans-serif`;
    const cinz  = (w, px) => `${w} ${px}px 'Cinzel', 'Hahmlet', serif`;

    const pal = isDark ? {
      outerTop: '#16171C', outerBot: '#1E1B18', dot: 'rgba(224, 188, 122, 0.08)',
      paper: '#22232A', border: '#B9955B', innerBorder: 'rgba(185, 149, 91, 0.34)',
      ink: '#F5EFE4', sub: '#C4BCB0', faint: '#968D80', brass: '#E4BE7E',
      pillBg: 'rgba(228, 190, 126, 0.14)', pillLine: 'rgba(228, 190, 126, 0.42)',
      artBg: '#1B1C22', artLine: '#3A352E', hlBg: '#1B1C22', hlStroke: 'rgba(228, 190, 126, 0.25)',
      hlBrush: 'rgba(228, 190, 126, 0.26)', mineBg: 'rgba(255, 255, 255, 0.04)', mineLine: 'rgba(228, 190, 126, 0.36)',
      rule: 'rgba(245, 239, 228, 0.14)',
    } : {
      outerTop: '#F2EBDD', outerBot: '#E5DBC6', dot: 'rgba(145, 110, 56, 0.10)',
      paper: '#FBF8F1', border: '#C4A269', innerBorder: 'rgba(196, 162, 105, 0.42)',
      ink: '#1E1A16', sub: '#544C42', faint: '#847866', brass: '#9B7133',
      pillBg: 'rgba(155, 113, 51, 0.10)', pillLine: 'rgba(155, 113, 51, 0.36)',
      artBg: '#F2ECE0', artLine: '#DDD0B8', hlBg: '#FFFDF9', hlStroke: 'rgba(182, 136, 66, 0.26)',
      hlBrush: 'rgba(237, 197, 104, 0.46)', mineBg: 'rgba(242, 236, 224, 0.62)', mineLine: '#C6B598',
      rule: 'rgba(35, 30, 24, 0.14)',
    };

    const bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, pal.outerTop);
    bgGrad.addColorStop(1, pal.outerBot);
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);
    this._scDrawDots(g, W, H, pal.dot);

    const padX = isFeed ? 54 : 68;
    const padY = isFeed ? 52 : 76;
    const cardW = W - padX * 2;
    const cardH = H - padY * 2;
    const inX = padX + 58;
    const inW = cardW - 116;

    // Outer museum ticket card
    g.save();
    g.shadowColor = isDark ? 'rgba(0,0,0,0.52)' : 'rgba(38, 28, 12, 0.14)';
    g.shadowBlur = 50; g.shadowOffsetY = 20;
    this._scRRect(g, padX, padY, cardW, cardH, 28);
    g.fillStyle = pal.paper; g.fill();
    g.restore();

    this._scRRect(g, padX, padY, cardW, cardH, 28);
    g.strokeStyle = pal.border; g.lineWidth = 2.5; g.stroke();
    this._scRRect(g, padX + 16, padY + 16, cardW - 32, cardH - 32, 18);
    g.strokeStyle = pal.innerBorder; g.lineWidth = 1.2; g.stroke();

    // Top bar
    let y = padY + 80;
    g.font = cinz(700, 20); g.fillStyle = pal.brass; g.textAlign = 'left';
    g.fillText(`ARCHIVE BOOKMARK  ·  ${data.serialNo}`, inX, y);
    g.font = cinz(600, 19); g.fillStyle = pal.faint; g.textAlign = 'right';
    g.fillText(data.dateStr, padX + cardW - 58, y);

    y += 24;
    g.beginPath(); g.moveTo(inX, y); g.lineTo(inX + inW, y);
    g.strokeStyle = pal.rule; g.lineWidth = 1.5; g.stroke();

    // Kicker pill
    y += 30;
    g.font = sans(700, 19);
    const pillTxt = data.kicker.length > 28 ? `${data.kicker.slice(0, 27)}…` : data.kicker;
    const pillW = Math.min(inW, g.measureText(pillTxt).width + 44);
    this._scRRect(g, inX, y, pillW, 44, 22);
    g.fillStyle = pal.pillBg; g.fill();
    g.strokeStyle = pal.pillLine; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = pal.brass; g.textAlign = 'center';
    g.fillText(pillTxt, inX + pillW / 2, y + 29);

    // Title
    y += 98;
    g.textAlign = 'left';
    const titleSize = isFeed ? 38 : 44;
    g.font = serif(800, titleSize);
    g.fillStyle = pal.ink;
    const titleLines = this._scWrap(g, data.title, inW, isFeed ? 2 : 3);
    titleLines.forEach((ln, idx) => {
      g.fillText(ln, inX, y + idx * (titleSize + 15));
    });
    y += titleLines.length * (titleSize + 15) + 18;

    // Optional Museum Artwork Frame
    const artImg = data.visual?.img ? await this._scLoadImg(data.visual.img) : null;
    if (artImg) {
      const boxH = isFeed ? 320 : 470;
      this._scRRect(g, inX, y, inW, boxH, 18);
      g.fillStyle = pal.artBg; g.fill();
      g.strokeStyle = pal.artLine; g.lineWidth = 1.6; g.stroke();

      const imgW = isFeed ? 226 : 326;
      const imgH = boxH - 44;
      g.save();
      this._scRRect(g, inX + 22, y + 22, imgW, imgH, 12);
      g.clip();
      this._scDrawCover(g, artImg, inX + 22, y + 22, imgW, imgH, 0.22);
      g.restore();
      this._scRRect(g, inX + 22, y + 22, imgW, imgH, 12);
      g.strokeStyle = pal.border; g.lineWidth = 2.2; g.stroke();

      const metaX = inX + imgW + 48;
      const metaW = inW - imgW - 70;
      g.font = serif(700, isFeed ? 24 : 27); g.fillStyle = pal.ink;
      const atLines = this._scWrap(g, data.visual.title || data.headword, metaW, 2);
      atLines.forEach((ln, i) => g.fillText(ln, metaX, y + 66 + i * 36));

      g.font = sans(500, isFeed ? 19 : 22); g.fillStyle = pal.sub;
      const acLines = this._scWrap(g, data.visual.caption || '', metaW, isFeed ? 4 : 5);
      acLines.forEach((ln, i) => g.fillText(ln, metaX, y + 66 + atLines.length * 36 + 22 + i * (isFeed ? 30 : 35)));

      if (data.visual.credit) {
        g.font = cinz(600, 14); g.fillStyle = pal.faint;
        const crLines = this._scWrap(g, data.visual.credit, metaW, 2);
        crLines.forEach((ln, i) => g.fillText(ln, metaX, y + boxH - 46 + i * 22));
      }
      y += boxH + (isFeed ? 24 : 34);
    } else {
      // Ornamental editorial divider when text-only
      y += isFeed ? 16 : 34;
      g.strokeStyle = pal.innerBorder; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(inX, y); g.lineTo(inX + inW / 2 - 22, y);
      g.moveTo(inX + inW / 2 + 22, y); g.lineTo(inX + inW, y); g.stroke();
      g.textAlign = 'center'; g.font = serif(700, 18); g.fillStyle = pal.brass;
      g.fillText('◆', inX + inW / 2, y + 7);
      g.textAlign = 'left';
      y += isFeed ? 34 : 52;
    }

    // Highlighted Core Sentence Box
    const hlSize = artImg ? (isFeed ? 25 : 30) : (isFeed ? 30 : 36);
    const hlLineH = hlSize + 20;
    g.font = serif(600, hlSize);
    const hlLines = this._scWrap(g, data.highlight, inW - 68, artImg ? (isFeed ? 3 : 4) : (isFeed ? 5 : 6));
    const hlBoxH = Math.max(isFeed ? 186 : 240, 96 + hlLines.length * hlLineH + 26);

    this._scRRect(g, inX, y, inW, hlBoxH, 16);
    g.fillStyle = pal.hlBg; g.fill();
    g.strokeStyle = pal.hlStroke; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = pal.brass; g.fillRect(inX, y, 7, hlBoxH);

    g.font = sans(800, 19); g.fillStyle = pal.brass;
    g.fillText('오늘 밑줄 친 핵심 한 줄', inX + 34, y + 48);

    g.font = serif(600, hlSize);
    hlLines.forEach((ln, idx) => {
      const ly = y + 104 + idx * hlLineH;
      if (idx >= Math.max(0, hlLines.length - 2)) {
        const lw = Math.min(inW - 72, g.measureText(ln).width + 8);
        g.fillStyle = pal.hlBrush;
        g.fillRect(inX + 32, ly - hlSize * 0.36, lw, hlSize * 0.56);
      }
      g.fillStyle = pal.ink;
      g.fillText(ln, inX + 34, ly);
    });
    y += hlBoxH + (isFeed ? 20 : 30);

    // Optional User Thought Box (only when toggled ON and non-empty, and fits comfortably above footer)
    const footY = padY + cardH - 122;
    if (thought && y + 150 <= footY) {
      g.font = serif(500, isFeed ? 22 : 25);
      const myLines = this._scWrap(g, `“${thought}”`, inW - 64, isFeed ? 2 : 3);
      const mBoxH = Math.min(footY - y - 18, 76 + myLines.length * (isFeed ? 34 : 40) + 16);
      g.save();
      this._scRRect(g, inX, y, inW, mBoxH, 16);
      g.fillStyle = pal.mineBg; g.fill();
      g.setLineDash([7, 6]);
      g.strokeStyle = pal.mineLine; g.lineWidth = 1.8; g.stroke();
      g.restore();

      g.font = sans(700, 18); g.fillStyle = pal.faint;
      g.fillText('내가 남긴 한 줄 생각', inX + 32, y + 42);
      g.font = serif(500, isFeed ? 22 : 25); g.fillStyle = pal.sub;
      myLines.forEach((ln, idx) => g.fillText(ln, inX + 32, y + 88 + idx * (isFeed ? 34 : 40)));
    }

    // Footer Brand Signature
    g.beginPath(); g.moveTo(inX, footY); g.lineTo(inX + inW, footY);
    g.strokeStyle = pal.rule; g.lineWidth = 1.5; g.stroke();

    this._scDrawParthenon(g, inX, footY + 26, 0.82, pal.brass);
    g.textAlign = 'left'; g.font = serif(800, 25); g.fillStyle = pal.ink;
    g.fillText('아카이브', inX + 56, footY + 55);
    g.font = sans(500, 20); g.fillStyle = pal.faint;
    g.fillText('·  하루 5분, 나만의 백과사전', inX + 162, footY + 54);

    const badgeTxt = `${data.facetLabel} +${data.facetGain} ▲`;
    g.font = sans(700, 19);
    const bw = g.measureText(badgeTxt).width + 38;
    this._scRRect(g, inX + inW - bw, footY + 24, bw, 46, 23);
    g.strokeStyle = pal.pillLine; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = pal.brass; g.textAlign = 'center';
    g.fillText(badgeTxt, inX + inW - bw / 2, footY + 54);
  },

  /* ── ③ 동반자 폴라로이드 캔버스 (1인칭 서재 화보 or 내 미니 방 배경 + 프메 감성 소양 바) ── */
  async _scDrawCompanion(cv) {
    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const isFeed = H < 1500;
    const isDark = this._scState.theme === 'dark';

    const hero = typeof this._studyHeroMeta === 'function' ? this._studyHeroMeta() : { id: 'sera', name: '세라' };
    const growth = this._studyGrowth?.() || this._growth?.computeGrowth?.({});
    const cg = (growth && this._growth) ? this._growth.companionGrowth(growth, hero) : { partnerTitle: `${hero.name} · 서재 동반자`, quote: '오늘도 함께 성장하는 서재예요!' };
    const actualTheme = typeof this._studyRoomThemeActual === 'function' ? this._studyRoomThemeActual() : 'night';
    const roomMeta = (this._ROOM_THEMES || []).find(t => t.id === actualTheme) || { label: '밤 서재', img: 'img/study/iso_night.jpg' };

    const imgUrl = this._scState.compScene === 'room'
      ? (typeof this._roomBgImg === 'function' ? this._roomBgImg(roomMeta) : roomMeta.img)
      : this._shareCard.heroCardArtwork(hero.id);
    const mainImg = await this._scLoadImg(imgUrl);

    const serif = (w, px) => `${w} ${px}px 'Hahmlet', 'Noto Serif KR', serif`;
    const sans  = (w, px) => `${w} ${px}px 'Pretendard', -apple-system, sans-serif`;
    const cinz  = (w, px) => `${w} ${px}px 'Cinzel', 'Hahmlet', serif`;

    const pal = isDark ? {
      bgA: '#2D2823', bgB: '#16171C', text: '#F6F1E7', sub: '#C4B8A5', brass: '#E4BE7E',
      pillBg: 'rgba(228, 190, 126, 0.13)', pillLine: 'rgba(228, 190, 126, 0.52)',
      polBg: '#F7F2E7', polBorder: '#C9A972', polInk: '#1E1A16', polBrass: '#9A6F32',
      pmBg: 'rgba(28, 30, 37, 0.92)', pmLine: 'rgba(228, 190, 126, 0.38)', pmText: '#F6F1E7',
      track: 'rgba(255, 255, 255, 0.13)', fast: '#8AD8E6', steady: '#F2D59E',
    } : {
      bgA: '#F3ECE0', bgB: '#E5DAC5', text: '#211D18', sub: '#6A5F50', brass: '#9A6F32',
      pillBg: 'rgba(154, 111, 50, 0.10)', pillLine: 'rgba(154, 111, 50, 0.42)',
      polBg: '#FFFDF8', polBorder: '#C9A972', polInk: '#1E1A16', polBrass: '#9A6F32',
      pmBg: '#FBF8F1', pmLine: '#D6C4A3', pmText: '#211D18',
      track: 'rgba(33, 29, 24, 0.10)', fast: '#9A6F32', steady: '#786B59',
    };

    const bg = g.createRadialGradient(W / 2, 340, 60, W / 2, H / 2, H * 0.72);
    bg.addColorStop(0, pal.bgA);
    bg.addColorStop(1, pal.bgB);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const padX = isFeed ? 64 : 80;
    const innerW = W - padX * 2;
    let y = isFeed ? 86 : 124;

    // Header
    g.textAlign = 'left'; g.font = cinz(700, 20); g.fillStyle = pal.brass;
    g.fillText('COMPANION STUDY SNAP', padX, y);

    const recDays = growth?.counts?.recordedDays || 1;
    const stageTxt = `${growth?.stage?.label || '출항'} 단계 · 기록 ${recDays}일째`;
    g.font = sans(700, 19);
    const stW = g.measureText(stageTxt).width + 40;
    this._scRRect(g, W - padX - stW, y - 34, stW, 48, 24);
    g.fillStyle = pal.pillBg; g.fill();
    g.strokeStyle = pal.pillLine; g.lineWidth = 1.5; g.stroke();
    g.textAlign = 'center'; g.fillStyle = pal.brass;
    g.fillText(stageTxt, W - padX - stW / 2, y - 3);

    // Polaroid Frame
    y += isFeed ? 36 : 54;
    const polH = isFeed ? 684 : 1016;
    const photoH = isFeed ? 468 : 676;

    g.save();
    g.shadowColor = isDark ? 'rgba(0,0,0,0.52)' : 'rgba(42, 30, 12, 0.15)';
    g.shadowBlur = 58; g.shadowOffsetY = 22;
    this._scRRect(g, padX, y, innerW, polH, 24);
    g.fillStyle = pal.polBg; g.fill();
    g.restore();

    this._scRRect(g, padX, y, innerW, polH, 24);
    g.strokeStyle = pal.polBorder; g.lineWidth = 2.4; g.stroke();

    const phX = padX + 30, phY = y + 30, phW = innerW - 60;
    if (mainImg) {
      g.save();
      this._scRRect(g, phX, phY, phW, photoH, 14);
      g.clip();
      this._scDrawCover(g, mainImg, phX, phY, phW, photoH, 0.25);
      g.restore();
    }

    // Scene Pill inside Polaroid
    const scLabel = this._scState.compScene === 'room'
      ? `${roomMeta.label} · ${hero.name}의 서재`
      : `${roomMeta.label} · ${hero.name}와 함께 공부 중`;
    g.font = sans(700, 18);
    const scW = Math.min(phW - 36, g.measureText(scLabel).width + 38);
    this._scRRect(g, phX + 22, phY + photoH - 68, scW, 46, 23);
    g.fillStyle = 'rgba(18, 20, 26, 0.78)'; g.fill();
    g.strokeStyle = 'rgba(228, 190, 126, 0.52)'; g.lineWidth = 1.4; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#FAF6EE';
    g.fillText(scLabel, phX + 22 + scW / 2, phY + photoH - 38);

    // Polaroid Caption
    g.textAlign = 'left';
    const capY = phY + photoH + (isFeed ? 46 : 56);
    g.font = sans(800, isFeed ? 20 : 22); g.fillStyle = pal.polBrass;
    g.fillText(cg.partnerTitle, phX + 6, capY);

    g.font = serif(700, isFeed ? 26 : 31); g.fillStyle = pal.polInk;
    const qLines = this._scWrap(g, `“${cg.quote}”`, phW - 12, isFeed ? 2 : 3);
    qLines.forEach((ln, idx) => g.fillText(ln, phX + 6, capY + (isFeed ? 44 : 54) + idx * (isFeed ? 40 : 48)));

    // Princess Maker-Inspired Top Attribute Gauges
    y += polH + (isFeed ? 26 : 44);
    const topN = isFeed ? 3 : 4;
    const sortedFacets = [...(growth?.facets || [])]
      .sort((a, b) => b.score - a.score || b.trend - a.trend)
      .slice(0, topN);
    const pmH = isFeed ? 314 : 426;

    this._scRRect(g, padX, y, innerW, pmH, 22);
    g.fillStyle = pal.pmBg; g.fill();
    g.strokeStyle = pal.pmLine; g.lineWidth = 1.8; g.stroke();

    g.font = sans(700, 19); g.fillStyle = pal.brass; g.textAlign = 'left';
    g.fillText(`함께 자란 서재 소양 (TOP ${topN})`, padX + 38, y + 52);
    g.font = cinz(600, 18); g.textAlign = 'right';
    g.fillText(this._shareCard.formatDateBadge(growth?.today), padX + innerW - 38, y + 52);

    g.beginPath(); g.moveTo(padX + 38, y + 72); g.lineTo(padX + innerW - 38, y + 72);
    g.strokeStyle = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(33,29,24,0.10)';
    g.lineWidth = 1.2; g.stroke();

    const rowStep = isFeed ? 68 : 74;
    const barStart = padX + 294;
    const barW = innerW - 394;
    sortedFacets.forEach((f, idx) => {
      const ry = y + (isFeed ? 128 : 138) + idx * rowStep;
      const chars = [...String(f.label || '').replace(/\s+/g, '')];
      const lblW = 122;
      g.font = serif(700, 24); g.fillStyle = pal.pmText;
      if (chars.length === 4) {
        chars.forEach((c, ci) => {
          g.textAlign = 'center';
          g.fillText(c, padX + 46 + (lblW - 16) * (ci / 3), ry);
        });
      } else {
        g.textAlign = 'left';   g.fillText(chars[0] || '', padX + 38, ry);
        g.textAlign = 'center'; g.fillText(chars[1] || '', padX + 38 + lblW / 2, ry);
        g.textAlign = 'right';  g.fillText(chars[2] || '', padX + 38 + lblW, ry);
      }
      g.textAlign = 'center'; g.fillStyle = pal.sub;
      g.fillText(':', padX + 180, ry - 2);

      g.textAlign = 'right'; g.font = sans(800, 26);
      g.fillStyle = f.trend === 2 ? pal.fast : pal.steady;
      g.fillText(String(f.score), padX + 266, ry);

      this._scRRect(g, barStart, ry - 18, barW, 18, 6);
      g.fillStyle = pal.track; g.fill();
      if (f.pct > 0) {
        const fw = Math.max(16, barW * (f.pct / 100));
        const fg = g.createLinearGradient(barStart, 0, barStart + fw, 0);
        fg.addColorStop(0, '#C7673A'); fg.addColorStop(1, '#E5AC5B');
        this._scRRect(g, barStart, ry - 18, fw, 18, 6);
        g.fillStyle = fg; g.fill();
      }
      if (f.trendMark) {
        g.textAlign = 'left'; g.font = sans(800, 20);
        g.fillStyle = f.trend === 2 ? pal.fast : pal.brass;
        g.fillText(f.trendMark, barStart + barW + 16, ry - 1);
      }
    });

    // Footer
    const fy = H - (isFeed ? 76 : 114);
    this._scDrawParthenon(g, padX, fy - 24, 0.80, pal.brass);
    g.textAlign = 'left'; g.font = serif(700, 24); g.fillStyle = pal.text;
    g.fillText('아카이브', padX + 56, fy + 4);
    g.textAlign = 'right'; g.font = sans(500, 20); g.fillStyle = pal.sub;
    g.fillText('내가 배운 만큼 함께 성장하는 나의 작은 서재', W - padX, fy + 3);
  },

  /* ── 공유 / 저장 / 캡션 복사 ── */
  _scFileName() {
    const d = typeof toLocalDateStr === 'function' ? toLocalDateStr(new Date()).replace(/-/g, '') : 'today';
    return `archive_${this._scState.mode}_${d}.png`;
  },

  async scShareImage() {
    const blob = this._scState.blob;
    if (!blob) { toast('엽서를 그리는 중이에요…', ''); return; }
    const file = new File([blob], this._scFileName(), { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: '아카이브 엽서' });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }
    this.scSaveImage();
  },

  scSaveImage() {
    if (!this._scState.url) { toast('엽서를 그리는 중이에요…', ''); return; }
    const a = document.createElement('a');
    a.href = this._scState.url;
    a.download = this._scFileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('엽서 이미지를 저장했어요', 'ok');
  },

  async scCopyCaption() {
    if (!this._shareCard) return;
    let text = '';
    if (this._scState.mode === 'companion') {
      const hero = typeof this._studyHeroMeta === 'function' ? this._studyHeroMeta() : { name: '세라' };
      const g = this._studyGrowth?.() || this._growth?.computeGrowth?.({});
      const cg = g && this._growth ? this._growth.companionGrowth(g, hero) : null;
      text = this._shareCard.buildCaption('companion', {
        heroName: hero.name,
        stageLabel: g?.stage?.label || '출항',
        quote: cg?.quote || '',
      });
    } else {
      const d = this._scCurrentBookmarkData();
      text = this._shareCard.buildCaption('bookmark', {
        ...d,
        thought: this._scState.customThought,
        includeThought: this._scState.includeThought,
      });
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('인스타 캡션과 해시태그를 복사했어요', 'ok');
    } catch {
      toast('복사하지 못했어요. 잠시 뒤 다시 시도해 주세요', 'err');
    }
  },
});
