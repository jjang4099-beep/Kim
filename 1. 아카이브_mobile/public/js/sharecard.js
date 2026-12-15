/**
 * sharecard.js — 아카이브 인스타 홍보 엽서 스튜디오 (12-15 v2)
 * ────────────────────────────────────────────────────────────────────────────
 *  - ① 문장 책갈피 (메인 · 콘텐츠 맞춤 플로팅 미술관 티켓 & 만년필 수첩 감성)
 *      · 원화(_VISUALS) · 수첩 원리 도식(SVG) · 내 사진 1장 · 순수 활판 에디토리얼 4종 자동/선택 대응
 *      · 밑줄 문장 고르기(최대 4후보) + 본문 이야기 한 대목 + 핵심 개념/여운 각주로 빈 여백 제로화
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
    visualMode: 'auto',     // 'auto' (원화·도식 우선, 없으면 글 책갈피) | 'photo' (내 사진) | 'text' (글만)
    quoteIndex: 0,          // 밑줄 문장 후보 인덱스 (0~3)
    userPhotoUrl: '',       // 사용자가 고른 내 사진 ObjectURL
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

  /** 백과사전 항목({ en, field })일 때 오늘 배달/저장된 원문 캐시가 있으면 찾아 본문·용어를 보강 */
  _scResolveOrigArticle(src) {
    if (!src || !src.en) return null;
    const eid = src.en.id;
    const savedId = src.en.savedItemId;
    if (eid) {
      const fromFeed = (state.feedItems || []).find(f => f && (f.item_id === eid || f.id === eid));
      if (fromFeed) return fromFeed;
    }
    for (const it of state.items || []) {
      if (!it) continue;
      if (savedId && String(it._id || it.id) === String(savedId)) return it.feedData || it;
      const fd = it.feedData;
      if (eid && ((fd && (fd.item_id === eid || fd.id === eid)) || it.item_id === eid)) return fd || it;
    }
    return null;
  },

  /** 항목에서 퍼블릭 도메인 원화·사료 이미지 메타 찾기 (_VISUALS + v2.1 public_domain_image) */
  _scResolveArtwork(src, orig = null) {
    const target = src?.en ? (orig || src.en.id) : src;
    const vPack = src?.en
      ? (this._visualFind?.(src.en.id) || (orig ? this._visualFind?.(orig) : null))
      : this._visualFind?.(target);
    if (vPack && vPack.img) return vPack;

    const item = src?.en ? orig : src;
    if (!item || typeof item !== 'object') return null;
    const va = item.deep?.visual_aid || item.feedData?.deep?.visual_aid || item.visual_aid || null;
    if (va && va.type === 'public_domain_image' && va._exists === true) {
      const itemId = item.item_id || item.feedData?.item_id || item.id || '';
      const img = va.img || String(va.target_path || `img/know/${itemId}.jpg`).replace(/^\/?public\//, '');
      return {
        img,
        title: va.title || '',
        caption: va.caption || '',
        credit: va.source_note || '',
      };
    }
    return null;
  },

  /** 항목에서 수첩 원리 도식 SVG 찾기 (v2.1 svg_diagram -> _DIAGRAMS 팩 -> 구형 dataVisual) */
  _scResolveDiagram(src, orig = null) {
    const item = src?.en ? orig : src;
    const lvl = item?.deep?.level || item?.level || '';
    if (lvl === 'Lv.3') return null;

    if (item && typeof item === 'object') {
      const va = item.deep?.visual_aid || item.feedData?.deep?.visual_aid || item.visual_aid;
      if (va === null) return null;
      if (va && va.type === 'svg_diagram' && typeof va.svg_code === 'string' && va.svg_code.trim()) {
        return {
          svg: va.svg_code.trim(),
          title: va.title || '',
          caption: va.description || (Array.isArray(va.labels) ? va.labels[0] : '') || '',
        };
      }
    }

    const dPack = src?.en
      ? (this._diagramFind?.(src.en.id) || (orig ? this._diagramFind?.(orig) : null))
      : this._diagramFind?.(src);
    if (dPack && dPack.svg) {
      return {
        svg: dPack.svg,
        title: dPack.title || '',
        caption: dPack.modes?.[0]?.caption || '',
      };
    }

    if (item && this._dataVisualFind) {
      const dv = this._dataVisualFind(item);
      if (dv && dv.svg) {
        return {
          svg: dv.svg,
          title: dv.title || '',
          caption: dv.labels?.[0] || '',
        };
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
    st.quoteIndex = 0;
    st.visualMode = st.userPhotoUrl ? 'photo' : 'auto';
    st.includeThought = true;
    st.customThought = '';
    const initialData = this._scCurrentBookmarkData({ ignoreCustomThought: true });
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
    const keepLock = (el('readerView') && !el('readerView').hidden)
      || (el('letterView') && !el('letterView').hidden)
      || (el('engView') && !el('engView').hidden);
    if (!keepLock) document.body.style.overflow = '';
    if (this._scState.url) {
      URL.revokeObjectURL(this._scState.url);
      this._scState.url = '';
    }
    if (this._scState.userPhotoUrl) {
      URL.revokeObjectURL(this._scState.userPhotoUrl);
      this._scState.userPhotoUrl = '';
      this._scState.visualMode = 'auto';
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

  scSetVisualMode(vmode) {
    if (!['auto', 'photo', 'text'].includes(vmode)) return;
    if (vmode === 'photo' && !this._scState.userPhotoUrl) {
      this.scOpenPhotoPicker();
      return;
    }
    this._scState.visualMode = vmode;
    this._scRenderShell();
    this._scRedraw();
  },

  scOpenPhotoPicker() {
    const inp = el('scPhotoInput');
    if (inp) inp.click();
  },

  scPickPhoto(input) {
    const file = input?.files?.[0];
    if (!file) return;
    if (!/^image\//i.test(file.type)) {
      toast('이미지 파일을 골라 주세요', 'err');
      return;
    }
    if (this._scState.userPhotoUrl) {
      URL.revokeObjectURL(this._scState.userPhotoUrl);
    }
    this._scState.userPhotoUrl = URL.createObjectURL(file);
    this._scState.visualMode = 'photo';
    input.value = '';
    this._scRenderShell();
    this._scRedraw();
  },

  scSetQuoteIndex(idx) {
    const n = Math.max(0, Number(idx) || 0);
    this._scState.quoteIndex = n;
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

  _scCurrentBookmarkData(extra = {}) {
    const SC = this._shareCard;
    const src = this._scState.source || this._scResolveFallbackSource();
    const orig = src?.en ? this._scResolveOrigArticle(src) : null;
    const visualObj = this._scResolveArtwork(src, orig);
    const diagramObj = visualObj ? null : this._scResolveDiagram(src, orig);
    const rawField = src?.field?.id || src?.en?.field || orig?.field || src?.slotField || src?.field || src?.category || '';
    const facetId = this._growth?.facetForField?.(rawField) || 'insight';
    const facetLabel = this._growth?.facetLabelOf?.(facetId) || '통찰력';
    const entriesCnt = state.ency?.counts?.entries || (state.items || []).length || 1;
    const thoughtVal = extra.ignoreCustomThought ? undefined : this._scState.customThought;
    const hasThought = !!String(this._scState.customThought || src?.en?.mine?.text || '').trim();
    return SC.extractBookmarkData(src, {
      today: typeof toLocalDateStr === 'function' ? toLocalDateStr(new Date()) : '',
      serialNum: Math.max(1, entriesCnt),
      origItem: orig,
      visual: visualObj,
      diagram: diagramObj,
      quoteIndex: this._scState.quoteIndex,
      facetLabel,
      facetGain: hasThought ? 13 : 5,
      thought: thoughtVal,
    });
  },

  _scRenderShell() {
    const body = el('shareCardBody');
    if (!body) return;
    const e = s => this._hmEsc(s);
    const st = this._scState;
    const isBk = st.mode === 'bookmark';
    const bkData = isBk ? this._scCurrentBookmarkData() : null;

    let modeOptsHtml = '';
    if (isBk && bkData) {
      const hasArtwork = !!bkData.visual;
      const hasDiagram = !hasArtwork && !!bkData.diagram;
      const hasAutoMedia = hasArtwork || hasDiagram;
      const autoLabel = hasArtwork ? '원화 액자' : '수첩 도식';
      const hasPhoto = !!st.userPhotoUrl;
      const effVisual = st.visualMode === 'photo' && hasPhoto
        ? 'photo'
        : (st.visualMode === 'text' || !hasAutoMedia ? 'text' : 'auto');

      const visualChipsHtml = hasAutoMedia
        ? `<button type="button" class="sc-chip${effVisual === 'auto' ? ' is-on' : ''}" aria-pressed="${effVisual === 'auto'}" onclick="Mob.scSetVisualMode('auto')">${autoLabel}</button>
           <button type="button" class="sc-chip${effVisual === 'photo' ? ' is-on' : ''}" aria-pressed="${effVisual === 'photo'}" onclick="${hasPhoto ? "Mob.scSetVisualMode('photo')" : 'Mob.scOpenPhotoPicker()'}">${hasPhoto ? '내 사진' : '내 사진 넣기'}</button>
           ${hasPhoto ? `<button type="button" class="sc-chip sc-chip--ghost" onclick="Mob.scOpenPhotoPicker()">사진 변경</button>` : ''}
           <button type="button" class="sc-chip${effVisual === 'text' ? ' is-on' : ''}" aria-pressed="${effVisual === 'text'}" onclick="Mob.scSetVisualMode('text')">글 책갈피</button>`
        : `<button type="button" class="sc-chip${effVisual === 'text' ? ' is-on' : ''}" aria-pressed="${effVisual === 'text'}" onclick="Mob.scSetVisualMode('text')">글 책갈피</button>
           <button type="button" class="sc-chip${effVisual === 'photo' ? ' is-on' : ''}" aria-pressed="${effVisual === 'photo'}" onclick="${hasPhoto ? "Mob.scSetVisualMode('photo')" : 'Mob.scOpenPhotoPicker()'}">${hasPhoto ? '내 사진 액자' : '내 사진 넣기'}</button>
           ${hasPhoto ? `<button type="button" class="sc-chip sc-chip--ghost" onclick="Mob.scOpenPhotoPicker()">사진 변경</button>` : ''}`;

      const quotes = bkData.quoteCandidates || [];
      const quoteRowHtml = quotes.length > 1
        ? `<div class="sc-opt-row sc-opt-row--stack">
            <span class="sc-opt-lbl">밑줄 문장</span>
            <div class="sc-quote-rail" role="radiogroup" aria-label="엽서에 밑줄 칠 문장 고르기">
              ${quotes.map((q, qi) => `<button type="button" class="sc-chip${qi === bkData.quoteIndex ? ' is-on' : ''}" aria-pressed="${qi === bkData.quoteIndex}" onclick="Mob.scSetQuoteIndex(${qi})">${e(q.label)}</button>`).join('')}
            </div>
          </div>`
        : '';

      modeOptsHtml = `
        <div class="sc-opt-row sc-opt-row--wrap">
          <span class="sc-opt-lbl">구성</span>
          <div class="sc-chips">${visualChipsHtml}</div>
        </div>
        <input type="file" id="scPhotoInput" accept="image/*" hidden onchange="Mob.scPickPhoto(this)"/>
        ${quoteRowHtml}
        <div class="sc-opt-row">
          <span class="sc-opt-lbl">내 생각</span>
          <button type="button" class="sc-chip${st.includeThought ? ' is-on' : ''}" aria-pressed="${st.includeThought}" onclick="Mob.scToggleThought()">${st.includeThought ? '카드에 담기 켜짐' : '카드에서 숨김'}</button>
        </div>
        ${st.includeThought ? `<label class="sc-note-box">
          <span class="sr-only">카드에 담을 내 한 줄 생각</span>
          <input type="text" class="sc-note-input" maxlength="100" value="${e(st.customThought)}" placeholder="카드에 덧붙일 짧은 내 생각을 적어 보세요 (비우면 깔끔히 생략)" oninput="Mob.scInputThought(this.value)"/>
        </label>` : ''}`;
    } else {
      modeOptsHtml = `<div class="sc-opt-row">
          <span class="sc-opt-lbl">장면</span>
          <div class="sc-chips">
            <button type="button" class="sc-chip${st.compScene === 'cg' ? ' is-on' : ''}" aria-pressed="${st.compScene === 'cg'}" onclick="Mob.scSetCompScene('cg')">1인칭 서재 화보</button>
            <button type="button" class="sc-chip${st.compScene === 'room' ? ' is-on' : ''}" aria-pressed="${st.compScene === 'room'}" onclick="Mob.scSetCompScene('room')">내 서재 방 풍경</button>
          </div>
        </div>`;
    }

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

  _scLoadSvgImg(rawSvg, isDark) {
    const cleanSvg = this._shareCard?.prepareSvgForCanvas?.(rawSvg, isDark) || '';
    if (!cleanSvg) return Promise.resolve(null);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleanSvg)}`;
    return this._scLoadImg(dataUrl);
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

  _scDrawContain(ctx, img, x, y, w, h) {
    const iw = Math.max(1, img.naturalWidth || img.width || 360);
    const ih = Math.max(1, img.naturalHeight || img.height || 200);
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  },

  _scWrap(ctx, text, maxW, maxLines = 4) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return [];
    const rawWords = s.split(' ');
    const words = [];
    for (const rw of rawWords) {
      if (ctx.measureText(rw).width <= maxW) {
        words.push(rw);
      } else {
        let chunk = '';
        for (const ch of rw) {
          if (ctx.measureText(chunk + ch).width > maxW && chunk) {
            words.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        if (chunk) words.push(chunk);
      }
    }

    const lines = [];
    let cur = '';
    let idx = 0;
    for (; idx < words.length; idx++) {
      const w = words[idx];
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    const truncated = idx < words.length && lines.length >= maxLines;
    if (!truncated && cur && lines.length < maxLines) lines.push(cur);
    if (truncated && lines.length) {
      let last = lines[maxLines - 1].replace(/[.,…\s]+$/, '');
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last}…`;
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

  _scDrawStudioBackdropMarks(ctx, W, H, cardY, cardH, pal) {
    ctx.save();
    ctx.strokeStyle = pal.innerBorder;
    ctx.lineWidth = 1.4;
    const m = 34, arm = 22;
    const corners = [
      [m, m, 1, 1],
      [W - m, m, -1, 1],
      [m, H - m, 1, -1],
      [W - m, H - m, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * arm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * arm, cy);
      ctx.stroke();
    }

    // 위아래 여유 배경이 넉넉할 때(플로팅 책갈피) 섬세한 에디토리얼 레터프레스 각인 표시
    if (cardY >= 132) {
      const topMidY = Math.round(cardY / 2) + 6;
      ctx.font = "600 17px 'Cinzel', 'Hahmlet', serif";
      ctx.fillStyle = pal.faint;
      ctx.textAlign = 'center';
      ctx.fillText('DAILY  INTELLECTUAL  ARCHIVE', W / 2, topMidY);
      ctx.beginPath();
      ctx.moveTo(W / 2 - 250, topMidY - 6); ctx.lineTo(W / 2 - 190, topMidY - 6);
      ctx.moveTo(W / 2 + 190, topMidY - 6); ctx.lineTo(W / 2 + 250, topMidY - 6);
      ctx.strokeStyle = pal.innerBorder;
      ctx.stroke();
    }

    const botSpace = H - (cardY + cardH);
    if (botSpace >= 132) {
      const botMidY = cardY + cardH + Math.round(botSpace / 2) + 4;
      ctx.font = "500 19px 'Hahmlet', 'Noto Serif KR', serif";
      ctx.fillStyle = pal.faint;
      ctx.textAlign = 'center';
      ctx.fillText('나의 역사, 나의 기록  ·  아카이브 서재', W / 2, botMidY);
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
        "500 24px 'Hahmlet'",
        "700 22px 'Cinzel'",
        "700 24px 'Pretendard'",
        "500 22px 'Pretendard'",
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

  /* ── ① 문장 책갈피 캔버스 (콘텐츠 맞춤 플로팅 티켓 · 원화/수첩 도식/내 사진/에디토리얼 본문 자동 구성) ── */
  async _scDrawBookmark(cv) {
    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const isFeed = H < 1500;
    const isDark = this._scState.theme === 'dark';
    const st = this._scState;
    const data = this._scCurrentBookmarkData();
    const thought = st.includeThought ? String(st.customThought || '').trim() : '';

    const serif = (w, px) => `${w} ${px}px 'Hahmlet', 'Noto Serif KR', serif`;
    const sans  = (w, px) => `${w} ${px}px 'Pretendard', -apple-system, sans-serif`;
    const cinz  = (w, px) => `${w} ${px}px 'Cinzel', 'Hahmlet', serif`;

    const pal = isDark ? {
      outerTop: '#14151A', outerBot: '#1F1B17', dot: 'rgba(224, 188, 122, 0.08)',
      paper: '#22232B', border: '#BC975C', innerBorder: 'rgba(188, 151, 92, 0.34)',
      ink: '#F5EFE4', sub: '#C7BFB2', faint: '#968D80', brass: '#E4BE7E',
      pillBg: 'rgba(228, 190, 126, 0.14)', pillLine: 'rgba(228, 190, 126, 0.42)',
      artBg: '#1A1B21', artLine: '#38332C', hlBg: '#1A1B21', hlStroke: 'rgba(228, 190, 126, 0.28)',
      hlBrush: 'rgba(228, 190, 126, 0.25)', proseBg: 'rgba(255, 255, 255, 0.025)',
      noteBg: 'rgba(228, 190, 126, 0.06)', noteLine: 'rgba(228, 190, 126, 0.24)',
      mineBg: 'rgba(255, 255, 255, 0.04)', mineLine: 'rgba(228, 190, 126, 0.38)',
      rule: 'rgba(245, 239, 228, 0.14)',
    } : {
      outerTop: '#EFE7D6', outerBot: '#E1D5BE', dot: 'rgba(145, 110, 56, 0.11)',
      paper: '#FCF9F2', border: '#C3A067', innerBorder: 'rgba(195, 160, 103, 0.42)',
      ink: '#1E1A16', sub: '#4E463D', faint: '#847866', brass: '#9A7032',
      pillBg: 'rgba(154, 112, 50, 0.10)', pillLine: 'rgba(154, 112, 50, 0.36)',
      artBg: '#F4EEE2', artLine: '#DCD0B8', hlBg: '#FFFDF9', hlStroke: 'rgba(182, 136, 66, 0.28)',
      hlBrush: 'rgba(237, 197, 104, 0.46)', proseBg: 'rgba(243, 236, 223, 0.45)',
      noteBg: 'rgba(242, 235, 221, 0.66)', noteLine: 'rgba(182, 146, 92, 0.36)',
      mineBg: 'rgba(242, 236, 224, 0.68)', mineLine: '#C5B395',
      rule: 'rgba(35, 30, 24, 0.13)',
    };

    // 1) 스튜디오 배경 그라데이션 + 도트 패턴
    const bgGrad = g.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, pal.outerTop);
    bgGrad.addColorStop(1, pal.outerBot);
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);
    this._scDrawDots(g, W, H, pal.dot);

    // 2) 활성 시각 자료(내 사진 / 원화 / 수첩 도식 / 글 책갈피) 비동기 로드
    let userImg = null, artImg = null, diagImg = null;
    if (st.visualMode === 'photo' && st.userPhotoUrl) {
      userImg = await this._scLoadImg(st.userPhotoUrl);
    }
    if (!userImg && st.visualMode !== 'text') {
      if (data.visual?.img) artImg = await this._scLoadImg(data.visual.img);
      if (!artImg && data.diagram?.svg) diagImg = await this._scLoadSvgImg(data.diagram.svg, isDark);
    }
    const mediaKind = userImg ? 'photo' : artImg ? 'artwork' : diagImg ? 'diagram' : 'none';

    // 3) 카드 가로 규격 및 블록별 정밀 높이 선계산 (빈 여백 제로화)
    const padX = isFeed ? 54 : 64;
    const minMarginY = isFeed ? 46 : 74;
    const maxCardH = H - minMarginY * 2;
    const cardW = W - padX * 2;
    const inX = padX + 54;
    const inW = cardW - 108;

    // 3-A. 상단 헤더 + 카테고리 필 + 제목 + 부제 측정
    const titleSize = mediaKind === 'none' ? (isFeed ? 40 : 46) : (isFeed ? 36 : 42);
    const titleLineH = titleSize + 15;
    g.font = serif(800, titleSize);
    const titleLines = this._scWrap(g, data.mainTitle || data.title, inW, isFeed ? 2 : 3);

    const subSize = isFeed ? 21 : 24;
    const subLineH = subSize + 11;
    g.font = serif(500, subSize);
    const subLines = data.subTitle ? this._scWrap(g, data.subTitle, inW, 2) : [];

    const topPad = isFeed ? 66 : 76;
    const headColophonH = 48; // ARCHIVE BOOKMARK 줄 + 구분선
    const kickerRowH = 66;    // Kicker 알약 + 시대·개념 메타
    const titleBlockH = titleLines.length * titleLineH + (subLines.length ? 10 + subLines.length * subLineH : 0) + (isFeed ? 20 : 26);

    // 3-B. 시각 액자(원화 / 수첩 도식 / 내 사진) 또는 활판 장식 구분선 높이
    let mediaBlockH = 0;
    let diagTitleLines = [], diagCapLines = [];
    if (mediaKind === 'photo') {
      mediaBlockH = (isFeed ? 336 : 454) + (isFeed ? 20 : 26);
    } else if (mediaKind === 'artwork') {
      mediaBlockH = (isFeed ? 308 : 444) + (isFeed ? 20 : 26);
    } else if (mediaKind === 'diagram') {
      g.font = serif(700, isFeed ? 21 : 24);
      diagTitleLines = data.diagram?.title ? this._scWrap(g, data.diagram.title, inW - 56, 1) : [];
      g.font = sans(500, isFeed ? 18 : 20);
      diagCapLines = data.diagram?.caption ? this._scWrap(g, data.diagram.caption, inW - 56, 2) : [];
      const stageH = isFeed ? 204 : 284;
      const boxH = 54 + (diagTitleLines.length ? 30 : 0) + stageH + (diagCapLines.length ? 14 + diagCapLines.length * 27 : 0) + 20;
      mediaBlockH = boxH + (isFeed ? 20 : 26);
    } else {
      mediaBlockH = isFeed ? 34 : 46; // 클래식 마름모 디바이더
    }

    // 3-C. 밑줄 핵심 문장 박스 측정 (항상 포함)
    const hlSize = mediaKind === 'none' ? (isFeed ? 29 : 34) : (isFeed ? 25 : 29);
    const hlLineH = hlSize + 19;
    g.font = serif(600, hlSize);
    const hlMaxLines = mediaKind === 'none' ? (isFeed ? 4 : 5) : (isFeed ? 3 : 4);
    const hlLines = this._scWrap(g, data.highlight, inW - 68, hlMaxLines);
    const hlBoxH = 84 + hlLines.length * hlLineH + 24;
    const hlGap = isFeed ? 18 : 24;

    // 3-D. 사용자 내 생각 박스 측정 (적었을 때는 최우선 보존)
    const mySize = isFeed ? 21 : 24;
    const myLineH = mySize + 14;
    let myLines = [];
    let thoughtBoxH = 0;
    const thoughtGap = isFeed ? 18 : 24;
    if (thought) {
      g.font = serif(500, mySize);
      myLines = this._scWrap(g, `“${thought}”`, inW - 64, isFeed ? 2 : 3);
      thoughtBoxH = 68 + myLines.length * myLineH + 18;
    }

    // 3-E. 하단 파르테논 브랜드 서명 높이
    const footerH = isFeed ? 98 : 110;

    let usedH = topPad + headColophonH + kickerRowH + titleBlockH + mediaBlockH + hlBoxH + hlGap
      + (thoughtBoxH ? thoughtBoxH + thoughtGap : 0) + footerH;
    let remBudget = maxCardH - usedH;

    // 3-F. 에디토리얼 본문 발췌('이야기 한 대목') 스마트 편성
    let excerptLines = [];
    let excerptBoxH = 0;
    const excerptGap = isFeed ? 18 : 24;
    const exSize = isFeed ? 21 : 24;
    const exLineH = exSize + 16;
    const wantExcerpt = data.excerpt && (mediaKind === 'none' || !isFeed);
    if (wantExcerpt && remBudget >= 175) {
      g.font = serif(500, exSize);
      const maxAllowLines = Math.min(
        mediaKind === 'none' ? (isFeed ? 4 : 5) : 3,
        Math.max(2, Math.floor((remBudget - excerptGap - 78) / exLineH))
      );
      if (maxAllowLines >= 2) {
        excerptLines = this._scWrap(g, data.excerpt, inW - 64, maxAllowLines);
        if (excerptLines.length >= 2) {
          excerptBoxH = 66 + excerptLines.length * exLineH + 20;
          if (excerptBoxH + excerptGap <= remBudget) {
            usedH += excerptBoxH + excerptGap;
            remBudget -= (excerptBoxH + excerptGap);
          } else {
            excerptLines = [];
            excerptBoxH = 0;
          }
        } else {
          excerptLines = [];
        }
      }
    }

    // 3-G. 하단 지적 각주('알아 두면 좋은 말' 핵심 용어 또는 '그 뒤 이야기') 스마트 편성
    let termItems = [];
    let behindLines = [];
    let noteBoxH = 0;
    const noteGap = isFeed ? 18 : 24;
    const canShowNotes = mediaKind === 'none' || (!isFeed && !thoughtBoxH);
    if (canShowNotes && data.terms?.length && remBudget >= 158) {
      const candidateTerms = data.terms.slice(0, isFeed ? 1 : 2);
      g.font = sans(500, isFeed ? 18 : 20);
      const measured = [];
      let innerH = 58;
      for (const tm of candidateTerms) {
        const dlns = this._scWrap(g, tm.d, inW - 68, isFeed ? 1 : 2);
        const itemH = 30 + dlns.length * (isFeed ? 26 : 29) + 12;
        if (innerH + itemH + 14 + noteGap <= remBudget) {
          measured.push({ t: tm.t, dLines: dlns, itemH });
          innerH += itemH;
        }
      }
      if (measured.length) {
        termItems = measured;
        noteBoxH = innerH + 12;
        usedH += noteBoxH + noteGap;
        remBudget -= (noteBoxH + noteGap);
      }
    } else if (canShowNotes && data.behind && remBudget >= 152) {
      g.font = sans(500, isFeed ? 19 : 21);
      const maxBLines = Math.min(isFeed ? 2 : 3, Math.max(2, Math.floor((remBudget - noteGap - 74) / 31)));
      const blns = this._scWrap(g, data.behind, inW - 64, maxBLines);
      if (blns.length) {
        behindLines = blns;
        noteBoxH = 62 + blns.length * (isFeed ? 28 : 31) + 18;
        if (noteBoxH + noteGap <= remBudget) {
          usedH += noteBoxH + noteGap;
          remBudget -= (noteBoxH + noteGap);
        } else {
          behindLines = [];
          noteBoxH = 0;
        }
      }
    }

    // 4) 최종 플로팅 카드 높이 & 수직 정중앙 배치 좌표 확정
    const cardH = Math.min(maxCardH, Math.round(usedH));
    const cardY = Math.round((H - cardH) / 2);

    this._scDrawStudioBackdropMarks(g, W, H, cardY, cardH, pal);

    // 5) 미술관 책갈피 티켓 본체 프레임 + 상단 황동 클립 탭
    g.save();
    g.shadowColor = isDark ? 'rgba(0, 0, 0, 0.56)' : 'rgba(38, 28, 12, 0.16)';
    g.shadowBlur = 54;
    g.shadowOffsetY = 22;
    this._scRRect(g, padX, cardY, cardW, cardH, 28);
    g.fillStyle = pal.paper;
    g.fill();
    g.restore();

    this._scRRect(g, padX, cardY, cardW, cardH, 28);
    g.strokeStyle = pal.border;
    g.lineWidth = 2.5;
    g.stroke();

    this._scRRect(g, padX + 16, cardY + 16, cardW - 32, cardH - 32, 18);
    g.strokeStyle = pal.innerBorder;
    g.lineWidth = 1.2;
    g.stroke();

    // 책갈피 상단 중앙 황동 리본 클립 장식
    this._scRRect(g, W / 2 - 36, cardY - 5, 72, 11, 5.5);
    g.fillStyle = pal.border;
    g.fill();

    // 6) 상단 콜로폰 바
    let y = cardY + topPad;
    g.font = cinz(700, 19);
    g.fillStyle = pal.brass;
    g.textAlign = 'left';
    g.fillText(`ARCHIVE BOOKMARK  ·  ${data.serialNo}`, inX, y);
    g.font = cinz(600, 18);
    g.fillStyle = pal.faint;
    g.textAlign = 'right';
    g.fillText(data.dateStr, padX + cardW - 54, y);

    y += 22;
    g.beginPath();
    g.moveTo(inX, y);
    g.lineTo(inX + inW, y);
    g.strokeStyle = pal.rule;
    g.lineWidth = 1.5;
    g.stroke();

    // 7) 카테고리 알약 + 우측 시대·개념 메타
    y += 24;
    g.font = sans(700, 18.5);
    const pillTxt = data.kicker.length > 26 ? `${data.kicker.slice(0, 25)}…` : data.kicker;
    const pillW = Math.min(inW * 0.64, g.measureText(pillTxt).width + 40);
    this._scRRect(g, inX, y, pillW, 42, 21);
    g.fillStyle = pal.pillBg;
    g.fill();
    g.strokeStyle = pal.pillLine;
    g.lineWidth = 1.4;
    g.stroke();
    g.fillStyle = pal.brass;
    g.textAlign = 'center';
    g.fillText(pillTxt, inX + pillW / 2, y + 27);

    if (data.metaChips?.length) {
      g.font = sans(600, 17);
      const maxMetaW = inW - pillW - 20;
      let metaStr = data.metaChips.slice(0, 2).join('  ·  ');
      if (g.measureText(metaStr).width > maxMetaW) metaStr = data.metaChips[0] || '';
      if (metaStr && g.measureText(metaStr).width <= maxMetaW) {
        g.textAlign = 'right';
        g.fillStyle = pal.faint;
        g.fillText(metaStr, inX + inW, y + 27);
      }
    }

    // 8) 메인 헤드라인 + 에디토리얼 부제
    y += 42 + Math.round(titleSize * 0.92);
    g.textAlign = 'left';
    g.font = serif(800, titleSize);
    g.fillStyle = pal.ink;
    titleLines.forEach((ln, idx) => {
      g.fillText(ln, inX, y + idx * titleLineH);
    });
    y += (titleLines.length - 1) * titleLineH;

    if (subLines.length) {
      y += 14 + subSize;
      g.font = serif(500, subSize);
      g.fillStyle = pal.sub;
      subLines.forEach((ln, idx) => {
        g.fillText(ln, inX, y + idx * subLineH);
      });
      y += (subLines.length - 1) * subLineH;
    }
    y += isFeed ? 22 : 28;

    // 9) 시각 블록 렌더링 (내 사진 / 퍼블릭 도메인 원화 / 수첩 원리 도식 / 활판 마름모 구분선)
    if (mediaKind === 'photo' && userImg) {
      const boxH = isFeed ? 336 : 454;
      this._scRRect(g, inX, y, inW, boxH, 18);
      g.fillStyle = pal.artBg;
      g.fill();
      g.strokeStyle = pal.artLine;
      g.lineWidth = 1.6;
      g.stroke();

      const phPad = 18;
      const phW = inW - phPad * 2;
      const phH = boxH - phPad * 2;
      g.save();
      this._scRRect(g, inX + phPad, y + phPad, phW, phH, 12);
      g.clip();
      this._scDrawCover(g, userImg, inX + phPad, y + phPad, phW, phH, 0.42);
      const vig = g.createLinearGradient(0, y + phPad + phH - 96, 0, y + phPad + phH);
      vig.addColorStop(0, 'rgba(16, 15, 13, 0)');
      vig.addColorStop(1, 'rgba(16, 15, 13, 0.62)');
      g.fillStyle = vig;
      g.fillRect(inX + phPad, y + phPad + phH - 96, phW, 96);
      g.restore();

      g.font = sans(600, 17);
      g.fillStyle = '#FAF6EE';
      g.textAlign = 'left';
      g.fillText(`오늘의 서재 기록  ·  ${data.headword}`, inX + phPad + 20, y + phPad + phH - 22);
      y += boxH + (isFeed ? 20 : 26);
    } else if (mediaKind === 'artwork' && artImg) {
      const boxH = isFeed ? 308 : 444;
      this._scRRect(g, inX, y, inW, boxH, 18);
      g.fillStyle = pal.artBg;
      g.fill();
      g.strokeStyle = pal.artLine;
      g.lineWidth = 1.6;
      g.stroke();

      const imgW = isFeed ? 222 : 316;
      const imgH = boxH - 40;
      g.save();
      this._scRRect(g, inX + 20, y + 20, imgW, imgH, 12);
      g.clip();
      this._scDrawCover(g, artImg, inX + 20, y + 20, imgW, imgH, 0.22);
      g.restore();
      this._scRRect(g, inX + 20, y + 20, imgW, imgH, 12);
      g.strokeStyle = pal.border;
      g.lineWidth = 2;
      g.stroke();

      const metaX = inX + imgW + 44;
      const metaW = inW - imgW - 64;
      g.textAlign = 'left';
      g.font = sans(700, 16);
      g.fillStyle = pal.brass;
      g.fillText('원화 · 사료 컬렉션', metaX, y + 48);

      g.font = serif(700, isFeed ? 23 : 26);
      g.fillStyle = pal.ink;
      const atLines = this._scWrap(g, data.visual.title || data.headword, metaW, 2);
      atLines.forEach((ln, i) => g.fillText(ln, metaX, y + 84 + i * 35));

      g.font = sans(500, isFeed ? 18.5 : 21);
      g.fillStyle = pal.sub;
      const acLines = this._scWrap(g, data.visual.caption || '', metaW, isFeed ? 3 : 5);
      acLines.forEach((ln, i) => g.fillText(ln, metaX, y + 84 + atLines.length * 35 + 16 + i * (isFeed ? 28 : 33)));

      if (data.visual.credit) {
        g.font = sans(500, 14);
        g.fillStyle = pal.faint;
        const crLines = this._scWrap(g, data.visual.credit, metaW, 1);
        crLines.forEach((ln, i) => g.fillText(ln, metaX, y + boxH - 26 + i * 20));
      }
      y += boxH + (isFeed ? 20 : 26);
    } else if (mediaKind === 'diagram' && diagImg) {
      const stageH = isFeed ? 204 : 284;
      const boxH = mediaBlockH - (isFeed ? 20 : 26);
      g.save();
      this._scRRect(g, inX, y, inW, boxH, 18);
      g.fillStyle = pal.artBg;
      g.fill();
      g.setLineDash([7, 5]);
      g.strokeStyle = pal.border;
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();

      let dy = y + 36;
      g.textAlign = 'left';
      g.font = sans(800, 16.5);
      g.fillStyle = pal.brass;
      g.fillText('한눈에 보는 수첩 원리 도식', inX + 28, dy);

      if (diagTitleLines.length) {
        dy += 30;
        g.font = serif(700, isFeed ? 21 : 24);
        g.fillStyle = pal.ink;
        g.fillText(diagTitleLines[0], inX + 28, dy);
      }

      const stgY = dy + 16;
      this._scDrawContain(g, diagImg, inX + 24, stgY, inW - 48, stageH);

      if (diagCapLines.length) {
        let cy = stgY + stageH + 24;
        g.beginPath();
        g.moveTo(inX + 28, stgY + stageH + 4);
        g.lineTo(inX + inW - 28, stgY + stageH + 4);
        g.strokeStyle = pal.rule;
        g.lineWidth = 1;
        g.stroke();

        g.font = sans(500, isFeed ? 18 : 20);
        g.fillStyle = pal.sub;
        diagCapLines.forEach((ln, i) => g.fillText(ln, inX + 28, cy + i * 27));
      }
      y += boxH + (isFeed ? 20 : 26);
    } else {
      const midY = y + (isFeed ? 10 : 16);
      g.strokeStyle = pal.innerBorder;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(inX, midY);
      g.lineTo(inX + inW / 2 - 24, midY);
      g.moveTo(inX + inW / 2 + 24, midY);
      g.lineTo(inX + inW, midY);
      g.stroke();

      g.save();
      g.translate(inX + inW / 2, midY);
      g.rotate(Math.PI / 4);
      g.fillStyle = pal.brass;
      g.fillRect(-5, -5, 10, 10);
      g.restore();
      y += mediaBlockH;
    }

    // 10) 밑줄 친 핵심 문장 박스 (형광펜 브러시 스트로크)
    this._scRRect(g, inX, y, inW, hlBoxH, 16);
    g.fillStyle = pal.hlBg;
    g.fill();
    g.strokeStyle = pal.hlStroke;
    g.lineWidth = 1.5;
    g.stroke();

    g.save();
    this._scRRect(g, inX, y, inW, hlBoxH, 16);
    g.clip();
    g.fillStyle = pal.brass;
    g.fillRect(inX, y, 7, hlBoxH);
    g.restore();

    g.textAlign = 'left';
    g.font = sans(800, 18.5);
    g.fillStyle = pal.brass;
    g.fillText(data.highlightLabel || '오늘 밑줄 친 핵심 한 줄', inX + 34, y + 44);

    // 은은한 워터마크 큰따옴표
    g.font = serif(800, 86);
    g.fillStyle = isDark ? 'rgba(228, 190, 126, 0.11)' : 'rgba(154, 112, 50, 0.11)';
    g.fillText('“', inX + inW - 78, y + 76);

    g.font = serif(600, hlSize);
    hlLines.forEach((ln, idx) => {
      const ly = y + 96 + idx * hlLineH;
      if (idx >= Math.max(0, hlLines.length - 2)) {
        const lw = Math.min(inW - 72, g.measureText(ln).width + 8);
        g.fillStyle = pal.hlBrush;
        g.fillRect(inX + 32, ly - hlSize * 0.38, lw, hlSize * 0.56);
      }
      g.fillStyle = pal.ink;
      g.fillText(ln, inX + 34, ly);
    });
    y += hlBoxH + hlGap;

    // 11) 에디토리얼 본문 발췌 ('이야기 한 대목')
    if (excerptLines.length && excerptBoxH > 0) {
      this._scRRect(g, inX, y, inW, excerptBoxH, 16);
      g.fillStyle = pal.proseBg;
      g.fill();
      g.strokeStyle = pal.rule;
      g.lineWidth = 1.2;
      g.stroke();

      g.font = sans(800, 17.5);
      g.fillStyle = pal.faint;
      g.textAlign = 'left';
      g.fillText('이야기 한 대목', inX + 32, y + 40);

      g.font = serif(500, exSize);
      g.fillStyle = pal.sub;
      excerptLines.forEach((ln, idx) => {
        g.fillText(ln, inX + 32, y + 84 + idx * exLineH);
      });
      y += excerptBoxH + excerptGap;
    }

    // 12) 지적 각주 ('알아 두면 좋은 말' 핵심 용어 또는 '그 뒤 이야기')
    if (noteBoxH > 0 && (termItems.length || behindLines.length)) {
      this._scRRect(g, inX, y, inW, noteBoxH, 16);
      g.fillStyle = pal.noteBg;
      g.fill();
      g.strokeStyle = pal.noteLine;
      g.lineWidth = 1.3;
      g.stroke();

      if (termItems.length) {
        g.font = sans(800, 17.5);
        g.fillStyle = pal.brass;
        g.textAlign = 'left';
        g.fillText('알아 두면 좋은 말', inX + 32, y + 40);

        let ty = y + 76;
        for (const tm of termItems) {
          g.font = serif(700, isFeed ? 20 : 21.5);
          g.fillStyle = pal.ink;
          g.fillText(`· ${tm.t}`, inX + 32, ty);
          ty += 28;
          g.font = sans(500, isFeed ? 18 : 20);
          g.fillStyle = pal.sub;
          tm.dLines.forEach((dl, di) => {
            g.fillText(dl, inX + 46, ty + di * (isFeed ? 26 : 29));
          });
          ty += tm.dLines.length * (isFeed ? 26 : 29) + 14;
        }
      } else if (behindLines.length) {
        g.font = sans(800, 17.5);
        g.fillStyle = pal.brass;
        g.textAlign = 'left';
        g.fillText(data.behindLabel || '그 뒤 이야기', inX + 32, y + 40);

        g.font = sans(500, isFeed ? 19 : 21);
        g.fillStyle = pal.sub;
        behindLines.forEach((ln, idx) => {
          g.fillText(ln, inX + 32, y + 80 + idx * (isFeed ? 28 : 31));
        });
      }
      y += noteBoxH + noteGap;
    }

    // 13) 내가 남긴 한 줄 생각 (켜져 있고 입력값이 있을 때)
    if (thoughtBoxH > 0 && myLines.length) {
      g.save();
      this._scRRect(g, inX, y, inW, thoughtBoxH, 16);
      g.fillStyle = pal.mineBg;
      g.fill();
      g.setLineDash([7, 6]);
      g.strokeStyle = pal.mineLine;
      g.lineWidth = 1.8;
      g.stroke();
      g.restore();

      g.font = sans(700, 17.5);
      g.fillStyle = pal.brass;
      g.textAlign = 'left';
      g.fillText('내가 남긴 한 줄 생각', inX + 32, y + 40);

      g.font = serif(500, mySize);
      g.fillStyle = pal.ink;
      myLines.forEach((ln, idx) => {
        g.fillText(ln, inX + 32, y + 82 + idx * myLineH);
      });
    }

    // 14) 카드 하단 브랜드 시그니처 + 성장 소양 배지
    const footY = cardY + cardH - (isFeed ? 94 : 104);
    g.beginPath();
    g.moveTo(inX, footY);
    g.lineTo(inX + inW, footY);
    g.strokeStyle = pal.rule;
    g.lineWidth = 1.5;
    g.stroke();

    this._scDrawParthenon(g, inX, footY + 22, 0.80, pal.brass);
    g.textAlign = 'left';
    g.font = serif(800, 24);
    g.fillStyle = pal.ink;
    g.fillText('아카이브', inX + 54, footY + 50);
    g.font = sans(500, 19.5);
    g.fillStyle = pal.faint;
    g.fillText('·  하루 5분, 나만의 백과사전', inX + 156, footY + 49);

    const badgeTxt = `${data.facetLabel} +${data.facetGain}`;
    g.font = sans(700, 18.5);
    const bw = g.measureText(badgeTxt).width + 38;
    this._scRRect(g, inX + inW - bw, footY + 20, bw, 44, 22);
    g.fillStyle = pal.pillBg;
    g.fill();
    g.strokeStyle = pal.pillLine;
    g.lineWidth = 1.4;
    g.stroke();
    g.fillStyle = pal.brass;
    g.textAlign = 'center';
    g.fillText(badgeTxt, inX + inW - bw / 2, footY + 49);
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
