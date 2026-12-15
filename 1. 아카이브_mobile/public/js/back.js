/**
 * back.js — 폰의 '뒤로 가기'(12-01)
 * 전에는 뒤로 가기 기록을 남기지 않아서, 읽기 화면에서 뒤로를 누르면 화면이 닫히는 대신 앱이 꺼졌다.
 * 열리는 창마다 기록을 하나 남기고, 뒤로를 누르면 가장 위에 열린 창부터 닫는다.
 * 다른 탭에서 뒤로 → 홈, 홈에서 뒤로 → 그때만 앱을 나간다.
 * 각 창의 열기/닫기 함수를 감싸기만 하므로 기존 코드는 그대로 둔다. 다른 Mob 파일들보다 뒤에 불러온다.
 */
Object.assign(Mob, {
  _backStack: [],
  _backSilent: 0,
  _backViewPushed: false,

  _backPush(key, close) {
    this._backStack.push({ key, close });
    history.pushState({ sj: key }, '');
  },
  /** 화면의 X·바깥 누르기로 닫았을 때 — 남겨 둔 기록 한 칸을 조용히 걷는다 */
  _backPopSilently(key) {
    const i = this._backStack.map(o => o.key).lastIndexOf(key);
    if (i < 0) return;
    this._backStack.splice(i, 1);
    this._backSilent++;
    history.back();
  },
  _backOnPop() {
    if (this._backSilent > 0) { this._backSilent--; return; }
    const top = this._backStack.pop();
    if (top) { top.close(); return; }
    if (this._backViewPushed) {
      this._backViewPushed = false;
      this.switchView('home', el('bnHome'), { fromBack: true });
    }
  },

  _backInit() {
    if (this._backReady) return;
    this._backReady = true;
    const BACK = { __back: true };
    /* [이름, 여는 함수, 닫는 함수, 열려 있는지] */
    const panes = [
      ['reader', 'openReader', 'closeReader', () => el('readerView') && !el('readerView').hidden],
      ['english', 'openEnglish', 'closeEnglishDaily', () => el('engView') && !el('engView').hidden],
      ['enSheet', 'enOpenCard', 'enCloseSheet', () => el('enSheet') && !el('enSheet').hidden],
      ['dySheet', '_dySheet', 'dyClose', () => el('dySheet') && !el('dySheet').hidden],
      ['kmCont', 'kmOpenCont', 'kmCloseCont', () => !!state.kmCont],   /* 지식의 대륙 — 대륙 화면에서 뒤로 = 세계 해도 */
      ['letter', 'openLetter', 'closeLetter', () => el('letterView') && !el('letterView').hidden && !state.yiOpen],
      ['yearIssue', 'openYearIssue', 'closeYearIssue', () => el('letterView') && !el('letterView').hidden && state.yiOpen],   /* 연말 특별호 — 편지 겹창을 빌려 쓴다 */
      ['shareCard', 'openShareCard', 'closeShareCard', () => el('shareCardView') && !el('shareCardView').hidden],
      ['add', 'openAdd', 'closeAdd', () => el('mobAddModal') && !el('mobAddModal').hidden],
      ['search', 'openSearch', 'closeSearch', () => el('mobSearchOverlay')?.getAttribute('aria-hidden') === 'false'],
    ];
    for (const [key, openName, closeName, isOpen] of panes) {
      const open = this[openName], close = this[closeName];
      if (typeof open !== 'function' || typeof close !== 'function') continue;
      this[openName] = function (...args) {
        const was = isOpen();
        const r = open.apply(this, args);
        /* 영어 화면은 비동기로 열린다 — 열린 뒤에 확인한다(화면 그리기와 무관하게) */
        Promise.resolve(r).then(() => {
          if (!was && isOpen()) Mob._backPush(key, () => Mob[closeName](BACK));
        });
        return r;
      };
      this[closeName] = function (...args) {
        const fromBack = args[0] === BACK;
        const wasOpen = isOpen();
        const r = close.apply(this, fromBack ? [] : args);
        if (wasOpen && !fromBack) Mob._backPopSilently(key);
        return r;
      };
    }
    /* 탭: 홈이 아닌 탭으로 가면 기록 한 칸(탭끼리 옮겨 다녀도 한 칸), 홈으로 오면 걷는다 */
    const switchView = this.switchView;
    this.switchView = function (viewName, navBtn, opts) {
      const r = switchView.call(this, viewName, navBtn);
      if (viewName !== 'home' && !Mob._backViewPushed) { Mob._backViewPushed = true; history.pushState({ sj: 'view' }, ''); }
      else if (viewName === 'home' && Mob._backViewPushed && !opts?.fromBack && !Mob._backStack.length) {
        Mob._backViewPushed = false; Mob._backSilent++; history.back();
      }
      return r;
    };
    window.addEventListener('popstate', () => Mob._backOnPop());
  },
});
Mob._backInit();
