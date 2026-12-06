/**
 * auth.js — 이메일 로그인/회원가입 + 세션 상태 관리
 * ────────────────────────────────────────────
 * 담당: 인증 확인(checkAuth)·로그인/회원가입 폼 제출·로그아웃 (Mob 확장)
 * 의존: core.js(전역·유틸·state·Mob). 구글/카카오 소셜 로그인은 앱스토어 출시 시점에 별도 구현.
 * 로드 순서: core.js → auth.js → home.js → …
 */

'use strict';

Object.assign(Mob, {

  /** 서버 세션 확인 — 성공 시 state.currentUser 세팅 + 유저의 currentMode를 로컬 캐시에 동기화 */
  async checkAuth() {
    try {
      const data = await fetchJSON('/api/auth/me', {}, 8000);
      if (data?.success) {
        state.currentUser = data.user;
        if (data.user.currentMode) {
          localStorage.setItem('userMode', data.user.currentMode === 'EXAM_PREP' ? 'exam' : 'work');
        }
        return true;
      }
    } catch {}
    return false;
  },

  async _loginWithEmail(email, password) {
    const data = await fetchJSON('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }, 10000);
    state.currentUser = data.user;
    return data.user;
  },

  async _registerWithEmail(email, password, name) {
    const data = await fetchJSON('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    }, 10000);
    state.currentUser = data.user;
    return data.user;
  },

  async logout() {
    try { await fetchJSON('/api/auth/logout', { method: 'POST' }, 5000); } catch {}
    state.currentUser = null;
    location.reload();
  },

  _showLoginForm() {
    document.querySelectorAll('.mob-login-tab').forEach(t => {
      const on = t.dataset.tab === 'login';
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    el('authName').hidden = true;
    const pw = el('authPassword');
    pw.value = '';
    pw.setAttribute('autocomplete', 'current-password');
    pw.setAttribute('placeholder', '비밀번호');
    el('authSubmitBtn').textContent = '로그인';
    el('authError').textContent = '';
    el('authError').hidden = true;
  },

  _showRegisterForm() {
    document.querySelectorAll('.mob-login-tab').forEach(t => {
      const on = t.dataset.tab === 'register';
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    el('authName').hidden = false;
    const pw = el('authPassword');
    pw.value = '';
    pw.setAttribute('autocomplete', 'new-password');
    pw.setAttribute('placeholder', '비밀번호 (8자 이상)');
    el('authSubmitBtn').textContent = '회원가입';
    el('authError').textContent = '';
    el('authError').hidden = true;
  },

  async _handleAuthSubmit(evt) {
    evt.preventDefault();
    const email    = el('authEmail').value.trim();
    const password = el('authPassword').value;
    const isRegister = document.querySelector('.mob-login-tab.active')?.dataset.tab === 'register';
    const errEl = el('authError');
    errEl.textContent = '';
    errEl.hidden = true;

    if (!email && !password) {
      errEl.textContent = '이메일과 비밀번호를 입력해 주세요.';
      errEl.hidden = false;
      el('authEmail').focus();
      return false;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = '이메일 주소를 올바르게 입력해 주세요.';
      errEl.hidden = false;
      el('authEmail').focus();
      return false;
    }
    if (!password) {
      errEl.textContent = '비밀번호를 입력해 주세요.';
      errEl.hidden = false;
      el('authPassword').focus();
      return false;
    }
    if (isRegister && password.length < 8) {
      errEl.textContent = '비밀번호는 8자 이상으로 정해 주세요.';
      errEl.hidden = false;
      el('authPassword').focus();
      return false;
    }

    try {
      if (isRegister) {
        await this._registerWithEmail(email, password, el('authName').value.trim());
      } else {
        await this._loginWithEmail(email, password);
      }
      el('loginScreen').hidden = true;
      location.reload(); // 부트 스크립트가 처음부터 다시 checkAuth()→앱 진입 흐름을 타도록
    } catch (e) {
      const msg = e.message || '';
      if (!isRegister && /올바르지 않|일치|401|틀렸/.test(msg)) {
        errEl.textContent = '이메일이나 비밀번호가 맞지 않아요. 다시 확인하거나 처음이라면 회원가입을 눌러 주세요.';
      } else {
        errEl.textContent = msg || '로그인을 마치지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      }
      errEl.hidden = false;
    }
    return false;
  },

});
