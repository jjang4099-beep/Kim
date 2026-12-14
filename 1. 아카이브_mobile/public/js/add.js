/**
 * add.js — 지식 추가 모달 (텍스트 입력 · 이미지 분석)
 * ────────────────────────────────────────────
 * 담당: 추가 모달 열기/닫기, 텍스트/이미지 탭 전환, AI 분석 저장(직장인/수험생 모드)
 * 의존: core.js(Mob·state·el·toast·fetchJSON)
 */

'use strict';

Object.assign(Mob, {

  openAdd(initialTab = 'diary', presetDate = '') {
    const modal = el('mobAddModal');
    if (!modal) return;
    const tab = (initialTab === 'book' || initialTab === 'work') ? 'book' : 'diary';
    if (presetDate && /^\d{4}-\d{2}-\d{2}$/.test(presetDate) && el('lifeDateInput')) {
      el('lifeDateInput').value = presetDate;
      this._updateLifeOptSummary();
    } else {
      this._hydrateDiaryPage();
    }
    this._selectWorkKind(state.workKind || 'book');
    this.setAddType(tab, tab === 'book' ? el('mobAddTabBook') : el('mobAddTabLife'));
    modal.hidden = false;
    setTimeout(() => (tab === 'book' ? el('bookTitleInput') : el('lifeTextInput'))?.focus(), 60);
  },

  /* 오늘의 일기 머리말(날짜 + 오늘 만난 지식과 이어지는 조용한 물음) */
  _hydrateDiaryPage() {
    const dtEl = el('diaryPageDate'), prEl = el('diaryPrompt');
    const rawDate = el('lifeDateInput')?.value;
    const isPast = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && rawDate !== toLocalDateStr(new Date());
    const d = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? new Date(rawDate + 'T12:00:00') : new Date();
    if (dtEl) dtEl.textContent = `${isPast ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일 ${dayLabel(d)}요일`;
    if (!prEl) return;
    if (isPast) {
      prEl.textContent = '그날의 사진이나 짧은 기억을 지금이라도 천천히 채워 둘 수 있어요.';
      return;
    }
    const feeds = state.feedItems || [];
    const wis = feeds.find(f => f.subId === 'daily_wisdom');
    const his = feeds.find(f => f.subId === 'daily_knowledge');
    const rawTopic = wis?.topic || wis?.idiom || his?.title || '';
    const topic = String(rawTopic).split(' — ')[0].replace(/\s*\([^()]*\)\s*$/, '').trim();
    const e = s => (this._hmEsc ? this._hmEsc(s) : String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])));
    if (topic) {
      prEl.innerHTML = `오늘 만난 <span class="hl-mark">${e(topic)}</span>처럼, 하루 중 문득 걸음을 멈춘 순간이 있었나요?`;
    } else {
      const defaults = [
        '오늘 하루 중 가장 오래 기억하고 싶은 장면은 무엇이었나요?',
        '오늘 스쳐 지나간 말이나 풍경 중에 마음에 남은 것이 있나요?',
        '하루를 접기 전, 나에게 남기고 싶은 한 줄은 무엇인가요?',
      ];
      prEl.textContent = defaults[d.getDate() % defaults.length];
    }
  },

  closeAdd() {
    el('mobAddModal').hidden    = true;
    if (el('mobAddInput')) el('mobAddInput').value = '';
    if (el('mobAddStatus')) el('mobAddStatus').hidden = true;
    this.setAddType('diary', el('mobAddTabLife'));
    this.resetImageInput();
    this._resetLifeForm();
    this._resetBookForm();
  },

  /* 탭 전환 (오늘의 일기 | 작품 · 감상 — 레거시 knowledge/image 호환) */
  setAddType(type, btn) {
    const norm = type === 'life' ? 'diary' : (type === 'work' ? 'book' : type);
    state.addType = norm;
    document.querySelectorAll('.mob-add-mode-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    const activeBtn = btn || (norm === 'diary' ? el('mobAddTabLife') : norm === 'book' ? el('mobAddTabBook') : null);
    if (activeBtn) { activeBtn.classList.add('active'); activeBtn.setAttribute('aria-selected', 'true'); }
    if (el('mobAddTextPane'))  el('mobAddTextPane').hidden  = (norm !== 'knowledge');
    if (el('mobAddImagePane')) el('mobAddImagePane').hidden = (norm !== 'image');
    if (el('mobAddLifePane'))  el('mobAddLifePane').hidden  = (norm !== 'diary');
    if (el('mobAddBookPane'))  el('mobAddBookPane').hidden  = (norm !== 'book');
  },

  /* 하위 호환: 기존 인라인 onclick="Mob.switchAddTab(...)" → setAddType 로 위임 */
  switchAddTab(tab, btn) {
    const typeMap = { text: 'knowledge', image: 'image' };
    this.setAddType(typeMap[tab] || tab, btn);
  },

  async submitAdd() {
    const input  = el('mobAddInput');
    const status = el('mobAddStatus');
    const btn    = document.querySelector('#mobAddTextPane .mob-add-submit');
    const text   = input?.value.trim();
    if (!text) { toast('내용을 적어 주세요'); return; }

    btn.disabled = true;
    btn.innerHTML = `<span class="mob-spin"></span> 저장하는 중…`;
    status.textContent = '저장하고 있어요…'; status.hidden = false;

    try {
      const data = await fetchJSON('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, createdAt: new Date().toISOString(), mode: this._modeEnum() })
      }, 60000);
      if (!data.success) throw new Error(data.error || '처리 실패');
      this.closeAdd();
      this._loadHomeItems();
      if (data.item) this._showCategoryConfirm(data.item);
    } catch (e) {
      status.textContent = '실패: ' + (e.message || '다시 시도해주세요');
      toast('저장 실패', 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = '기록 저장';
    }
  },

  /* ── 이미지 분석 (다중 첨부) ── */
  handleImageSelect(input) {
    const files = Array.from(input.files || []);
    if (!files.length) return;
    state.selectedImageFiles = (state.selectedImageFiles || []).concat(files);
    input.value = '';   // 누적 선택 + 같은 파일 재선택 허용
    this._renderImageThumbs();
  },

  _renderImageThumbs() {
    const files  = state.selectedImageFiles || [];
    if (!files.length) { this.resetImageInput(); return; }
    const grid   = el('mobImgThumbGrid');
    el('mobImgPickArea').hidden   = true;
    el('mobImgPreviewRow').hidden = false;
    el('mobImgSubmitBtn').hidden  = false;
    if (grid) {
      grid.innerHTML = files.map((f, i) => `
        <div class="mob-img-thumb">
          <img src="${URL.createObjectURL(f)}" alt=""/>
          <button class="mob-img-thumb-x" onclick="Mob._removeImageAt(${i})" title="제거"><i class="ti ti-x"></i></button>
        </div>`).join('') +
        `<button class="mob-img-thumb-add" onclick="el('mobImageInput').click()" title="더 추가"><i class="ti ti-plus"></i></button>`;
    }
  },

  _removeImageAt(idx) {
    state.selectedImageFiles = (state.selectedImageFiles || []).filter((_, i) => i !== idx);
    this._renderImageThumbs();
  },

  resetImageInput() {
    state.selectedImageFiles = [];
    state.selectedImageFile  = null;
    const input = el('mobImageInput');
    if (input) input.value = '';
    const grid = el('mobImgThumbGrid');
    if (grid) grid.innerHTML = '';
    el('mobImgPickArea').hidden   = false;
    el('mobImgPreviewRow').hidden = true;
    el('mobImgSubmitBtn').hidden  = true;
    el('mobImgStatus').hidden     = true;
    el('mobImgMemo').value        = '';
  },

  /* 이미지 압축 헬퍼 — canvas 리사이즈 max 1200px, JPEG quality 0.82 */
  async _compressImage(file, maxPx = 1200, quality = 0.82) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const { naturalWidth: w, naturalHeight: h } = img;
        const scale = Math.min(1, maxPx / Math.max(w, h));
        const cw = Math.round(w * scale);
        const ch = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width  = cw;
        canvas.height = ch;
        canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
        canvas.toBlob(blob => {
          resolve(new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }));
        }, 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  },

  /* action: 'analyze'(지금 분석) | 'store'(보관 후 백그라운드 분석) */
  async submitImageAnalysis(action = 'analyze') {
    const files = state.selectedImageFiles || [];
    if (!files.length) { toast('사진을 선택하세요'); return; }
    const store  = false;   /* '보관 후 분석'은 수험생 전용이었다(12-06 걷어냄) */
    const status = el('mobImgStatus');
    const memo   = el('mobImgMemo')?.value.trim() || '';

    /* 눌린 버튼 스피너 + 전체 비활성화 */
    const allBtns = [el('mobImgSubmitBtn')];
    const activeBtn = store ? allBtns[0] : allBtns[allBtns.length - 1];
    const activeOrig = activeBtn ? activeBtn.innerHTML : '';
    allBtns.forEach(b => { if (b) b.disabled = true; });
    if (activeBtn) activeBtn.innerHTML = `<span class="mob-spin"></span> ${store ? '보관 중…' : '분석 중…'}`;
    status.textContent = store ? '사진 압축 후 보관해요…' : '사진을 분석하고 있어요…';
    status.hidden = false;

    try {
      /* 업로드 전 사진 압축 (max 1200px, JPEG 0.82) — 전송량 대폭 감소 */
      const compressed = await Promise.all(files.map(f => this._compressImage(f)));
      const formData = new FormData();
      compressed.forEach(f => formData.append('image', f));   // 다중 첨부
      if (memo) formData.append('memo', memo);
      formData.append('mode', 'work');

      const ctrl  = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), store ? 120000 : 90000);
      const res   = await fetch('/api/analyze-image', { method:'POST', body:formData, signal:ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || '처리 실패');

      const n = data.count || 1;
      toast(store
        ? `${n}건 보관했어요 · 분석은 백그라운드에서 진행돼요`
        : `${n}건 분석 완료!`, 'ok');
      this.closeAdd();
      this._loadHomeItems();
    } catch (e) {
      status.textContent = '실패: ' + (e.message || '다시 시도해주세요');
      toast(store ? '보관 실패' : '분석 실패', 'err');
    } finally {
      allBtns.forEach(b => { if (b) b.disabled = false; });
      if (activeBtn) activeBtn.innerHTML = activeOrig;
    }
  },

  /* ── 라이프 폼 ── */
  async _submitLife() {
    const text     = el('lifeTextInput')?.value?.trim() || '';
    const location = el('lifeLocationInput')?.value?.trim() || '';
    const date     = el('lifeDateInput')?.value || '';
    const time     = el('lifeTimeInput')?.value || '';
    const privacy  = el('lifePrivacySelect')?.value || 'private';

    if (!text && (!state.lifePhotos || !state.lifePhotos.length)) {
      toast('사진이나 글 중 하나는 적어 주세요', 'err'); return;
    }

    const btn = el('mobAddLifePane')?.querySelector('.mob-add-submit');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 저장 중…'; }

    try {
      const formData = new FormData();
      formData.append('text', text);
      formData.append('mood', '');
      formData.append('location', location);
      formData.append('privacy', privacy);
      if (date) formData.append('date', date);
      if (time) formData.append('time', time);
      (state.lifePhotos || []).forEach(f => formData.append('photos', f));

      const res = await fetch('/api/items/life', { method: 'POST', body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || '저장 실패');
      const lifeGain = (state.lifePhotos && state.lifePhotos.length) ? 10 : 7;
      if (this._growthGainToast) this._growthGainToast([{ facetId: 'life', delta: lifeGain }], '오늘 페이지를 남겼어요');
      else toast('오늘 페이지를 남겼어요', 'ok');
      this.closeAdd();
      this._hmLoadRecord?.();
      this._loadHomeItems?.(state.currentCat, true);
      if (state.currentView === 'summary' && this._encyOn?.()) this.loadEncy?.();
      if (state.currentView === 'summary' && el('viewSummary')?.classList.contains('is-days')) this.renderDays?.();
      if (!el('lifeLibrary')?.hidden) this._loadLifeLibrary();
    } catch (e) {
      toast('저장하지 못했어요 — ' + (e.message || '잠시 뒤 다시 시도해 주세요'), 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '오늘 페이지 남기기'; }
    }
  },

  _toggleLifeOpts(forceOpen) {
    const dr = el('lifeOptDrawer'), btn = el('lifeOptToggle');
    if (!dr || !btn) return;
    const open = (typeof forceOpen === 'boolean') ? forceOpen : dr.hidden;
    dr.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.classList.toggle('is-open', open);
  },

  _onLifeMetaEdit(input) {
    if (input) input.dataset.autoFilled = '';
    this._updateLifeOptSummary();
  },

  _updateLifeOptSummary() {
    const out = el('lifeOptSummary'); if (!out) return;
    const d   = el('lifeDateInput')?.value || '';
    const t   = el('lifeTimeInput')?.value || '';
    const loc = el('lifeLocationInput')?.value?.trim() || '';
    const dt  = [d, t].filter(Boolean).join(' ');
    const parts = [loc, dt].filter(Boolean);
    out.textContent = parts.length ? parts.join(' · ') : '장소 · 날짜 · 시간 더하기';
    this._hydrateDiaryPage();
  },

  _resetLifeForm() {
    ['lifeLocationInput', 'lifeDateInput', 'lifeTimeInput'].forEach(id => {
      const inp = el(id);
      if (inp) { inp.value = ''; inp.dataset.autoFilled = ''; }
    });
    if (el('lifeTextInput'))    el('lifeTextInput').value = '';
    if (el('lifePhotoPreview')) el('lifePhotoPreview').innerHTML = '';
    if (el('lifeExifHint'))   { el('lifeExifHint').textContent = ''; el('lifeExifHint').hidden = true; }
    if (el('lifeOptDrawer'))    el('lifeOptDrawer').hidden = true;
    if (el('lifeOptToggle')) {
      el('lifeOptToggle').setAttribute('aria-expanded', 'false');
      el('lifeOptToggle').classList.remove('is-open');
    }
    state.lifePhotos   = [];
    state.selectedMood = '';
    this._updateLifeOptSummary();
  },

  _selectMood() {},

  /* ── 작품 · 감상 폼 (12-06: 책 · 영화 · 전시·공연 · 글·영상) — POST /api/items/book(kind 확장 지원) ── */
  _WORK_META: {
    book:    { label: '읽은 책',   titlePh: '책 제목',           creatorPh: '저자 (선택)',        thoughtPh: '밑줄 친 문장이나 읽고 난 여운을 남겨 보세요',    photoLbl: '책 표지 · 밑줄 페이지 남기기' },
    movie:   { label: '본 영화',   titlePh: '영화 · 드라마 제목', creatorPh: '감독 (선택)',        thoughtPh: '오래 남을 장면이나 대사를 적어 보세요',          photoLbl: '포스터 · 기억에 남은 장면 남기기' },
    exhibit: { label: '전시·공연', titlePh: '전시 · 공연 이름',   creatorPh: '작가 · 장소 (선택)', thoughtPh: '가장 오래 발길이 머문 순간은 언제였나요?',       photoLbl: '티켓 · 전시 사진 남기기' },
    media:   { label: '글 · 영상', titlePh: '글 · 영상 제목',     creatorPh: '출처 · 채널 (선택)', thoughtPh: '내 생각에 닿은 한 문장을 남겨 보세요',           photoLbl: '관련 사진 남기기' },
  },

  _selectWorkKind(kind) {
    const k = this._WORK_META[kind] ? kind : 'book';
    state.workKind = k;
    const m = this._WORK_META[k];
    document.querySelectorAll('.work-kind').forEach(b => {
      const on = b.dataset.kind === k;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (el('bookTitleInput'))   el('bookTitleInput').placeholder   = m.titlePh;
    if (el('bookAuthorInput'))  el('bookAuthorInput').placeholder  = m.creatorPh;
    if (el('bookThoughtInput')) el('bookThoughtInput').placeholder = m.thoughtPh;
    if (el('bookPhotoLabel'))   el('bookPhotoLabel').textContent   = m.photoLbl;
  },

  _previewBookPhotos(input) {
    const files = Array.from(input.files || []).slice(0, 3);
    state.bookPhotos = files;
    const preview = el('bookPhotoPreview');
    if (!preview) return;
    preview.innerHTML = files.map((f, i) => `
      <div class="mob-life-preview-thumb">
        <img src="${URL.createObjectURL(f)}" alt=""/>
        <button type="button" onclick="Mob._removeBookPhoto(${i})" class="mob-life-thumb-remove" aria-label="사진 지우기">✕</button>
      </div>`).join('');
  },

  _removeBookPhoto(idx) {
    state.bookPhotos = (state.bookPhotos || []).filter((_, i) => i !== idx);
    const input = el('bookPhotoInput'); if (input) input.value = '';
    const preview = el('bookPhotoPreview'); if (!preview) return;
    preview.innerHTML = state.bookPhotos.map((f, i) => `
      <div class="mob-life-preview-thumb">
        <img src="${URL.createObjectURL(f)}" alt=""/>
        <button type="button" onclick="Mob._removeBookPhoto(${i})" class="mob-life-thumb-remove" aria-label="사진 지우기">✕</button>
      </div>`).join('');
  },

  _resetBookForm() {
    if (el('bookTitleInput'))   el('bookTitleInput').value   = '';
    if (el('bookAuthorInput'))  el('bookAuthorInput').value  = '';
    if (el('bookThoughtInput')) el('bookThoughtInput').value = '';
    if (el('bookPhotoPreview')) el('bookPhotoPreview').innerHTML = '';
    if (el('bookPhotoInput'))   el('bookPhotoInput').value   = '';
    state.bookPhotos = [];
    this._selectWorkKind('book');
  },

  async _submitBook() {
    const kind    = state.workKind || 'book';
    const meta    = this._WORK_META[kind] || this._WORK_META.book;
    const title   = el('bookTitleInput')?.value?.trim() || '';
    const author  = el('bookAuthorInput')?.value?.trim() || '';
    const thought = el('bookThoughtInput')?.value?.trim() || '';
    if (!title) { toast(`${meta.titlePh}을 적어 주세요`, 'err'); el('bookTitleInput')?.focus(); return; }
    if (!thought) { toast('기억해 두고 싶은 문장이나 감상을 한 줄 적어 주세요', 'err'); el('bookThoughtInput')?.focus(); return; }

    const btn = el('bookSubmitBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 남기는 중…'; }

    try {
      const formData = new FormData();
      formData.append('kind', kind);
      formData.append('title', title);
      formData.append('author', author);
      formData.append('thought', thought);
      formData.append('mode', this._modeEnum());
      (state.bookPhotos || []).forEach(f => formData.append('photos', f));

      const d = await fetchJSON('/api/items/book', { method: 'POST', body: formData }, 30000);
      if (!d?.success) throw new Error(d?.error || '저장 실패');

      if (this._growthGainToast) this._growthGainToast([{ facetId: 'aesthetic', delta: 14 }], '내 서재에 남겼어요');
      else toast('내 서재에 남겼어요', 'ok');
      this.closeAdd();
      this._hmLoadRecord?.();
      this._loadHomeItems?.(state.currentCat, true);
      if (state.currentView === 'summary' && this._encyOn?.()) this.loadEncy?.();
    } catch (e) {
      toast('남기지 못했어요 — ' + (e.message || '잠시 뒤 다시 시도해 주세요'), 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '내 서재에 남기기'; }
    }
  },

  /* ── 순수 JS JPEG EXIF 파서 (촬영 날짜·시간 + GPS 위도·경도 추출, 외부 라이브러리 없음) ── */
  async _readPhotoExif(file) {
    const out = { date: '', time: '', lat: null, lon: null, fromExifDate: false };
    try {
      const buf = await file.slice(0, 262144).arrayBuffer();
      const view = new DataView(buf);
      if (view.byteLength >= 12 && view.getUint16(0, false) === 0xFFD8) {
        let offset = 2;
        while (offset + 4 < view.byteLength) {
          const marker = view.getUint16(offset, false);
          offset += 2;
          if (marker === 0xFFE1) {
            const len = view.getUint16(offset, false);
            const start = offset + 2;
            if (start + 14 <= view.byteLength &&
                view.getUint32(start, false) === 0x45786966 && view.getUint16(start + 4, false) === 0x0000) {
              const tiff = start + 6;
              const le = view.getUint16(tiff, false) === 0x4949;
              const readStr = (pos, cnt) => {
                let s = '';
                for (let i = 0; i < cnt && pos + i < view.byteLength; i++) {
                  const c = view.getUint8(pos + i);
                  if (c === 0) break;
                  s += String.fromCharCode(c);
                }
                return s.trim();
              };
              const readRat = (pos) => {
                if (pos + 8 > view.byteLength) return 0;
                const num = view.getUint32(pos, le);
                const den = view.getUint32(pos + 4, le);
                return den ? num / den : 0;
              };
              const parseIfd = (ifdOff) => {
                const map = {};
                if (ifdOff + 2 > view.byteLength) return map;
                const n = view.getUint16(ifdOff, le);
                for (let i = 0; i < n; i++) {
                  const eOff = ifdOff + 2 + i * 12;
                  if (eOff + 12 > view.byteLength) break;
                  const tag  = view.getUint16(eOff, le);
                  const type = view.getUint16(eOff + 2, le);
                  const cnt  = view.getUint32(eOff + 4, le);
                  const valPos = eOff + 8;
                  const byteLen = (type === 2 || type === 1) ? cnt : (type === 3 ? cnt * 2 : (type === 4 ? cnt * 4 : (type === 5 ? cnt * 8 : cnt)));
                  const dataOff = byteLen > 4 ? tiff + view.getUint32(valPos, le) : valPos;
                  map[tag] = { type, cnt, valPos, dataOff };
                }
                return map;
              };
              const parseDateStr = (raw) => {
                const m = String(raw || '').match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})\s+(\d{2}):(\d{2})/);
                return m ? { date: `${m[1]}-${m[2]}-${m[3]}`, time: `${m[4]}:${m[5]}` } : null;
              };

              const ifd0Off = tiff + view.getUint32(tiff + 4, le);
              const ifd0 = parseIfd(ifd0Off);
              let dt = null;
              if (ifd0[0x8769]) {
                const exifIfd = parseIfd(tiff + view.getUint32(ifd0[0x8769].valPos, le));
                const dTag = exifIfd[0x9003] || exifIfd[0x9004];
                if (dTag) dt = parseDateStr(readStr(dTag.dataOff, dTag.cnt));
              }
              if (!dt && ifd0[0x0132]) {
                dt = parseDateStr(readStr(ifd0[0x0132].dataOff, ifd0[0x0132].cnt));
              }
              if (dt) { out.date = dt.date; out.time = dt.time; out.fromExifDate = true; }

              if (ifd0[0x8825]) {
                const gps = parseIfd(tiff + view.getUint32(ifd0[0x8825].valPos, le));
                if (gps[0x0002] && gps[0x0004]) {
                  const latRef = gps[0x0001] ? readStr(gps[0x0001].dataOff, gps[0x0001].cnt) : 'N';
                  const lonRef = gps[0x0003] ? readStr(gps[0x0003].dataOff, gps[0x0003].cnt) : 'E';
                  const latPos = gps[0x0002].dataOff, lonPos = gps[0x0004].dataOff;
                  const lat = readRat(latPos) + readRat(latPos + 8) / 60 + readRat(latPos + 16) / 3600;
                  const lon = readRat(lonPos) + readRat(lonPos + 8) / 60 + readRat(lonPos + 16) / 3600;
                  if (Number.isFinite(lat) && Number.isFinite(lon) && (lat !== 0 || lon !== 0)) {
                    out.lat = latRef === 'S' ? -lat : lat;
                    out.lon = lonRef === 'W' ? -lon : lon;
                  }
                }
              }
            }
            break;
          } else if ((marker & 0xFF00) !== 0xFF00 || marker === 0xFFDA || marker === 0xFFD9) {
            break;
          } else {
            const segLen = view.getUint16(offset, false);
            if (segLen < 2) break;
            offset += segLen;
          }
        }
      }
    } catch { /* EXIF 없는 사진(PNG/WebP 등)은 조용히 파일 시간으로 폴백 */ }

    if (!out.date && file.lastModified) {
      const d = new Date(file.lastModified);
      if (!Number.isNaN(d.getTime())) {
        const pad = n => String(n).padStart(2, '0');
        out.date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        out.time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      }
    }
    return out;
  },

  async _autoFillLifeFromPhotos(files) {
    if (!files || !files.length) return;
    let bestDate = '', bestTime = '', bestLat = null, bestLon = null, fromExifDate = false;
    for (const f of files) {
      const info = await this._readPhotoExif(f);
      if (!bestDate && info.date) { bestDate = info.date; bestTime = info.time; fromExifDate = info.fromExifDate; }
      else if (!fromExifDate && info.fromExifDate && info.date) { bestDate = info.date; bestTime = info.time; fromExifDate = true; }
      if (bestLat === null && info.lat !== null && info.lon !== null) { bestLat = info.lat; bestLon = info.lon; }
      if (fromExifDate && bestLat !== null) break;
    }

    const filledParts = [];
    const dateInp = el('lifeDateInput');
    const timeInp = el('lifeTimeInput');
    const locInp  = el('lifeLocationInput');
    const hintEl  = el('lifeExifHint');

    if (bestDate && dateInp && (!dateInp.value || dateInp.dataset.autoFilled === '1')) {
      dateInp.value = bestDate;
      dateInp.dataset.autoFilled = '1';
      filledParts.push('날짜');
    }
    if (bestTime && timeInp && (!timeInp.value || timeInp.dataset.autoFilled === '1')) {
      timeInp.value = bestTime;
      timeInp.dataset.autoFilled = '1';
      filledParts.push('시간');
    }

    if (filledParts.length) {
      this._toggleLifeOpts(true);
      this._updateLifeOptSummary();
      if (hintEl) {
        hintEl.textContent = bestLat !== null
          ? '사진에서 촬영 날짜·시간을 불러왔고, 위치도 찾는 중이에요…'
          : '사진에서 촬영 날짜·시간을 자동으로 채웠어요. 아래에서 바로 수정할 수 있어요.';
        hintEl.hidden = false;
      }
    }

    if (bestLat !== null && bestLon !== null && locInp && (!locInp.value.trim() || locInp.dataset.autoFilled === '1')) {
      try {
        const g = await fetchJSON(`/api/geo/reverse?lat=${encodeURIComponent(bestLat)}&lon=${encodeURIComponent(bestLon)}`, {}, 8000);
        if (g?.success && g.location && (!locInp.value.trim() || locInp.dataset.autoFilled === '1')) {
          locInp.value = g.location;
          locInp.dataset.autoFilled = '1';
          if (!filledParts.includes('장소')) filledParts.push('장소');
          this._toggleLifeOpts(true);
          this._updateLifeOptSummary();
        }
      } catch { /* 위치 역지오코딩 실패 시 사용자가 직접 입력 가능 */ }
    }

    if (hintEl && filledParts.length) {
      hintEl.textContent = `사진에서 ${filledParts.join(' · ')} 정보를 자동으로 채웠어요. 아래에서 언제든 수정할 수 있어요.`;
      hintEl.hidden = false;
    }
  },

  _previewLifePhotos(input) {
    const files = Array.from(input.files || []).slice(0, 10);
    state.lifePhotos = files;
    const preview = el('lifePhotoPreview');
    if (!preview) return;
    preview.innerHTML = files.map((f, i) => `
      <div class="mob-life-preview-thumb">
        <img src="${URL.createObjectURL(f)}" alt=""/>
        <button onclick="Mob._removeLifePhoto(${i})" class="mob-life-thumb-remove">✕</button>
      </div>`).join('');
    this._autoFillLifeFromPhotos(files);
  },

  _removeLifePhoto(idx) {
    state.lifePhotos = state.lifePhotos.filter((_, i) => i !== idx);
    const input = el('lifePhotoInput');
    if (input) input.value = '';
    const preview = el('lifePhotoPreview');
    if (!preview) return;
    preview.innerHTML = state.lifePhotos.map((f, i) => `
      <div class="mob-life-preview-thumb">
        <img src="${URL.createObjectURL(f)}" alt=""/>
        <button onclick="Mob._removeLifePhoto(${i})" class="mob-life-thumb-remove">✕</button>
      </div>`).join('');
  },

  /* ══════════════════════════════════════════
     공유 시트로 들어온 사진에 '한 줄' 붙이기
     사진은 이미 저장된 뒤에 뜬다 — 여기서 닫거나 건너뛰어도 기록은 남는다.
     이 앱에서 사용자가 직접 쓴 글이 생기는 거의 유일한 지점이라 마찰을 최소로 둔다.
  ══════════════════════════════════════════ */
  _openLifeNoteSheet(itemId, photoCount) {
    if (!itemId) return;
    state.lifeNoteId = itemId;
    let modal = el('mobLifeNote');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'mobLifeNote';
      modal.className = 'mob-modal';
      document.body.appendChild(modal);
    }
    const n = Number(photoCount) || 0;
    modal.innerHTML = `
      <div class="mob-modal-sheet">
        <div class="mob-modal-handle"></div>
        <div class="mob-modal-header">
          <div>
            <div class="mob-modal-badge">사진 ${n}장 저장됨</div>
            <div class="mob-modal-title" style="margin-top:6px">오늘 한 줄 남길래요?</div>
          </div>
          <button class="mob-modal-close" onclick="Mob._closeLifeNote()" aria-label="닫기">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="mob-modal-body">
          <p class="mob-life-note-hint">나중에 이 사진을 다시 볼 때, 그때 무슨 생각이었는지가 제일 궁금해져요.</p>
          <textarea id="lifeNoteInput" class="mob-life-note-input" rows="4"
                    placeholder="오늘 어땠어요? (안 써도 사진은 이미 저장됐어요)"></textarea>
          <div class="mob-life-note-actions">
            <button class="mob-life-note-skip" onclick="Mob._closeLifeNote()">나중에</button>
            <button class="mob-life-note-save" onclick="Mob._saveLifeNote(this)">
              <i class="ti ti-check"></i> 남기기
            </button>
          </div>
        </div>
      </div>`;
    modal.hidden = false;
    setTimeout(() => el('lifeNoteInput')?.focus(), 250);
  },

  _closeLifeNote() {
    const modal = el('mobLifeNote');
    if (modal) modal.hidden = true;
    state.lifeNoteId = null;
  },

  async _saveLifeNote(btn) {
    const text = el('lifeNoteInput')?.value?.trim() || '';
    const id   = state.lifeNoteId;
    if (!id)   { this._closeLifeNote(); return; }
    if (!text) { this._closeLifeNote(); return; }   /* 빈 글은 저장하지 않고 조용히 닫는다 */

    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 저장 중…'; }
    try {
      await fetchJSON(`/api/items/${id}`, {
        method : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ text }),
      }, 15000);
      toast('오늘의 한 줄이 남았어요', 'ok');
      this._closeLifeNote();
      if (typeof this._loadItems === 'function') this._loadItems();
    } catch (e) {
      toast('저장 실패: ' + (e.message || '다시 시도해주세요'), 'err');
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ti ti-check"></i> 남기기'; }
    }
  },

});
