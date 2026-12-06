/**
 * add.js — 지식 추가 모달 (텍스트 입력 · 이미지 분석)
 * ────────────────────────────────────────────
 * 담당: 추가 모달 열기/닫기, 텍스트/이미지 탭 전환, AI 분석 저장(직장인/수험생 모드)
 * 의존: core.js(Mob·state·el·toast·fetchJSON), app_exam.js(ExamMob.selectedSubject)
 */

'use strict';

Object.assign(Mob, {

  openAdd(initialTab = 'diary') {
    const modal = el('mobAddModal');
    if (!modal) return;
    const tab = initialTab === 'book' ? 'book' : 'diary';
    this.setAddType(tab, tab === 'book' ? el('mobAddTabBook') : el('mobAddTabLife'));
    modal.hidden = false;
    setTimeout(() => (tab === 'book' ? el('bookTitleInput') : el('lifeTextInput'))?.focus(), 60);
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

  /* 탭 전환 (오늘의 일기 | 읽은 책 — 레거시 knowledge/image 호환) */
  setAddType(type, btn) {
    const norm = type === 'life' ? 'diary' : type;
    state.addType = norm;
    document.querySelectorAll('.mob-add-mode-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    else if (norm === 'diary') el('mobAddTabLife')?.classList.add('active');
    else if (norm === 'book') el('mobAddTabBook')?.classList.add('active');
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
    const isExam = localStorage.getItem('userMode') === 'exam';
    const grid   = el('mobImgThumbGrid');
    el('mobImgPickArea').hidden   = true;
    el('mobImgPreviewRow').hidden = false;
    el('mobImgSubmitBtn').hidden  = isExam;     // 직장인 = 단일 버튼
    el('examImgBtnRow').hidden    = !isExam;    // 수험생 = 보관/분석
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
    el('examImgBtnRow').hidden    = true;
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
    const isExam = localStorage.getItem('userMode') === 'exam';
    const store  = isExam && action === 'store';
    const status = el('mobImgStatus');
    const memo   = el('mobImgMemo')?.value.trim() || '';

    /* 눌린 버튼 스피너 + 전체 비활성화 */
    const allBtns = isExam
      ? [el('examImgBtnRow')?.querySelector('.mob-img-btn-store'),
         el('examImgBtnRow')?.querySelector('.mob-img-btn-analyze')]
      : [el('mobImgSubmitBtn')];
    const activeBtn = store ? allBtns[0] : allBtns[allBtns.length - 1];
    const activeOrig = activeBtn ? activeBtn.innerHTML : '';
    allBtns.forEach(b => { if (b) b.disabled = true; });
    if (activeBtn) activeBtn.innerHTML = `<span class="mob-spin"></span> ${store ? '보관 중…' : '분석 중…'}`;
    status.textContent = store ? '사진 압축 후 보관해요…' : '문제를 분석하고 있어요…';
    status.hidden = false;

    try {
      /* 업로드 전 사진 압축 (max 1200px, JPEG 0.82) — 전송량 대폭 감소 */
      const compressed = await Promise.all(files.map(f => this._compressImage(f)));
      const formData = new FormData();
      compressed.forEach(f => formData.append('image', f));   // 다중 첨부
      if (memo) formData.append('memo', memo);
      if (isExam) {
        formData.append('mode', 'exam');
        formData.append('subject', ExamMob.selectedSubject || 'math');
        formData.append('action', action);
      } else {
        formData.append('mode', 'work');
      }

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
    const privacy  = el('lifePrivacySelect')?.value || 'private';
    const mood     = state.selectedMood || '';

    if (!text && (!state.lifePhotos || !state.lifePhotos.length)) {
      toast('사진이나 글 중 하나는 적어 주세요', 'err'); return;
    }

    const btn = el('mobAddLifePane')?.querySelector('.mob-add-submit');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 저장 중…'; }

    try {
      const formData = new FormData();
      formData.append('text', text);
      formData.append('mood', mood);
      formData.append('location', location);
      formData.append('privacy', privacy);
      if (date) formData.append('date', date);
      (state.lifePhotos || []).forEach(f => formData.append('photos', f));

      const res = await fetch('/api/items/life', { method: 'POST', body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || '저장 실패');
      toast('오늘의 일기를 남겼어요', 'ok');
      this.closeAdd();
      this._hmLoadRecord?.();
      this._loadHomeItems?.(state.currentCat, true);
      if (state.currentView === 'summary' && this._encyOn?.()) this.loadEncy?.();
      if (!el('lifeLibrary')?.hidden) this._loadLifeLibrary();
    } catch (e) {
      toast('저장하지 못했어요 — ' + (e.message || '잠시 뒤 다시 시도해 주세요'), 'err');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '오늘의 일기 남기기'; }
    }
  },

  _toggleLifeOpts() {
    const dr = el('lifeOptDrawer'), btn = el('lifeOptToggle');
    if (!dr || !btn) return;
    const open = dr.hidden;
    dr.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.classList.toggle('is-open', open);
  },

  _updateLifeOptSummary() {
    const out = el('lifeOptSummary'); if (!out) return;
    const d = el('lifeDateInput')?.value || '';
    const loc = el('lifeLocationInput')?.value?.trim() || '';
    const mood = state.selectedMood || '';
    const parts = [d || '오늘', loc, mood].filter(Boolean);
    out.textContent = parts.length > 1 ? parts.join(' · ') : '오늘 · 장소 · 기분 더하기';
  },

  _resetLifeForm() {
    if (el('lifeTextInput'))     el('lifeTextInput').value     = '';
    if (el('lifeLocationInput')) el('lifeLocationInput').value = '';
    if (el('lifeDateInput'))     el('lifeDateInput').value     = '';
    if (el('lifePhotoPreview'))  el('lifePhotoPreview').innerHTML = '';
    if (el('lifeOptDrawer'))     el('lifeOptDrawer').hidden = true;
    if (el('lifeOptToggle')) {
      el('lifeOptToggle').setAttribute('aria-expanded', 'false');
      el('lifeOptToggle').classList.remove('is-open');
    }
    state.lifePhotos   = [];
    state.selectedMood = '';
    document.querySelectorAll('.mob-mood-opt').forEach(b => b.classList.remove('active'));
    this._updateLifeOptSummary();
  },

  _selectMood(mood, btn) {
    state.selectedMood = (state.selectedMood === mood) ? '' : mood;
    document.querySelectorAll('.mob-mood-opt').forEach(b => b.classList.remove('active'));
    if (state.selectedMood && btn) btn.classList.add('active');
    this._updateLifeOptSummary();
  },

  /* ── 읽은 책 폼 (12-06) ──
     서버에 POST /api/items/book 이 열리면 바로 쓰고, 그 전에는 POST /api/items + 제목 보정으로 매끄럽게 폴백 */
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
  },

  async _submitBook() {
    const title   = el('bookTitleInput')?.value?.trim() || '';
    const author  = el('bookAuthorInput')?.value?.trim() || '';
    const thought = el('bookThoughtInput')?.value?.trim() || '';
    if (!title) { toast('책 제목을 적어 주세요', 'err'); el('bookTitleInput')?.focus(); return; }
    if (!thought) { toast('인상 깊은 문장이나 내 생각을 한 줄 적어 주세요', 'err'); el('bookThoughtInput')?.focus(); return; }

    const btn = el('bookSubmitBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="mob-spin"></span> 남기는 중…'; }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('author', author);
      formData.append('thought', thought);
      formData.append('mode', this._modeEnum());
      (state.bookPhotos || []).forEach(f => formData.append('photos', f));

      let saved = false;
      const res = await fetch('/api/items/book', { method: 'POST', body: formData });
      if (res.ok) {
        const d = await res.json();
        if (!d.success) throw new Error(d.error || '저장 실패');
        saved = true;
      } else if (res.status !== 404) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      /* 서버 /api/items/book 미구현 단계 폴백 — 기존 /api/items로 저장해 백과사전 '내 서재'에 즉시 등재 */
      if (!saved) {
        const bodyText = [title, author ? `저자: ${author}` : '', thought].filter(Boolean).join('\n\n');
        const fallback = await fetchJSON('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: bodyText,
            myInsight: thought,
            category: 'book',
            tags: ['읽은 책', author].filter(Boolean),
            createdAt: new Date().toISOString(),
            mode: this._modeEnum(),
          }),
        }, 30000);
        if (!fallback?.success) throw new Error(fallback?.error || '저장 실패');
        if (fallback.item?.id && fallback.item.title !== title) {
          await fetchJSON(`/api/items/${fallback.item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, summary: author ? `${author} 지음` : thought.slice(0, 120) }),
          }, 10000).catch(() => {});
        }
      }

      toast('내 서재에 남겼어요', 'ok');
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
