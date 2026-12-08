/**
 * diagrams.js — 수첩과 형광펜 톤의 움직이는 원리 도식 (SVG 애니메이션)
 * ──────────────────────────────────────────────────────────────────────────────
 * 과학·공학·건축 글 본문 바로 아래에 붙어 핵심 원리를 3초 만에 보여 주는 초경량 도식.
 *  - HM_001 전자레인지 (유전 가열 · 마이크로파와 물 분자 / 얼음 해동 비교)
 *  - HM_002 냉장고     (열펌프와 기화열 / 문 닫힘 vs 문 열림 비교)
 *  - HM_003 인덕션     (맴돌이 전류 / 쇠냄비 vs 유리냄비 비교)
 *  - 라이트·다크 CSS 변수 자동 대응, prefers-reduced-motion 준수, 전역 변수 없음.
 */
'use strict';

Object.assign(Mob, {

  _DIAGRAMS: {
    HM_001: {
      id: 'HM_001',
      course: 'sci_home',
      kicker: '움직이는 원리 도식 · 부엌의 과학 1',
      title: '전자레인지 — 마이크로파와 물 분자',
      modes: [
        { id: 'a', label: '국물 데우기 (액체)', caption: '전파 방향이 바뀔 때마다 물 분자(+/−)가 빠르게 돌며 비벼 열을 내요. 사기그릇은 전파가 그냥 지나가요.' },
        { id: 'b', label: '얼음 상태 (해동 전)', caption: '얼음 속 물 분자는 서로 단단히 묶여 돌지 못해요. 그래서 해동 버튼과 중간 젓기가 필요해요.' },
      ],
      svg: `<svg class="dg-svg dg-hm001" viewBox="0 0 340 200" role="img" aria-label="전자레인지 마이크로파가 국물 속 물 분자만 회전시켜 열을 내는 원리 도식">
        <defs>
          <pattern id="dgGrid1" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" class="dg-grid"/>
          </pattern>
        </defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGrid1)"/>

        <!-- 왼쪽: 마그네트론 -->
        <g transform="translate(14,56)">
          <rect x="0" y="0" width="44" height="72" rx="6" class="dg-box"/>
          <rect x="7" y="10" width="30" height="14" rx="3" class="dg-hl-fill"/>
          <line x1="10" y1="36" x2="34" y2="36" class="dg-ink-thin"/>
          <line x1="10" y1="45" x2="34" y2="45" class="dg-ink-thin"/>
          <line x1="10" y1="54" x2="34" y2="54" class="dg-ink-thin"/>
          <text x="22" y="88" text-anchor="middle" class="dg-lbl">발진기</text>
          <text x="22" y="100" text-anchor="middle" class="dg-sub">2.45GHz</text>
        </g>

        <!-- 마이크로파 전파 물결 (왼쪽 → 오른쪽 흐름) -->
        <g class="dg-mw-waves">
          <path d="M62,74 Q74,60 86,74 T110,74 T134,74 T158,74 T182,74 T206,74 T230,74 T254,74 T278,74 T302,74 T324,74" class="dg-wave dg-wave--1"/>
          <path d="M62,108 Q74,94 86,108 T110,108 T134,108 T158,108 T182,108 T206,108 T230,108 T254,108 T278,108 T302,108 T324,108" class="dg-wave dg-wave--2"/>
          <text x="96" y="54" text-anchor="middle" class="dg-tag-blue">마이크로파</text>
          <text x="294" y="54" text-anchor="middle" class="dg-sub">그릇 통과 ›</text>
        </g>

        <!-- 오른쪽 사기그릇 + 국물 -->
        <g transform="translate(132,58)">
          <!-- 김 (액체 모드에서만 올라옴) -->
          <g class="dg-steam-grp">
            <path d="M36,-6 Q30,-18 37,-28 T36,-44" class="dg-steam dg-steam--1"/>
            <path d="M64,-8 Q58,-20 65,-31 T64,-47" class="dg-steam dg-steam--2"/>
            <path d="M92,-6 Q86,-18 93,-28 T92,-44" class="dg-steam dg-steam--3"/>
          </g>
          <!-- 국물 채움 -->
          <path d="M12,24 L116,24 C114,68 94,86 64,86 C34,86 14,68 12,24 Z" class="dg-soup"/>
          <!-- 얼음 격자 (mode-b 에서만 표시) -->
          <g class="dg-ice-grid">
            <polygon points="38,40 50,33 62,40 62,54 50,61 38,54" class="dg-ice-hex"/>
            <polygon points="62,40 74,33 86,40 86,54 74,61 62,54" class="dg-ice-hex"/>
            <polygon points="50,61 62,54 74,61 74,74 62,80 50,74" class="dg-ice-hex"/>
          </g>
          <!-- 사기그릇 외곽 -->
          <path d="M4,18 L124,18 C122,74 98,94 64,94 C30,94 6,74 4,18 Z" class="dg-bowl"/>
          <ellipse cx="64" cy="18" rx="60" ry="9" class="dg-bowl-rim"/>
          <path d="M42,93 L86,93 L82,102 L46,102 Z" class="dg-bowl"/>

          <!-- 물 분자 쌍극자 5개 -->
          <g class="dg-dipoles">
            <g transform="translate(36,44)"><g class="dg-dip dg-dip--1">
              <circle cx="0" cy="0" r="11" class="dg-heat-ring"/>
              <line x1="-6" y1="0" x2="6" y2="0" class="dg-ink"/>
              <circle cx="-7" cy="0" r="4.5" class="dg-pol-p"/><text x="-7" y="2.6" text-anchor="middle" class="dg-pol-t">+</text>
              <circle cx="7" cy="0" r="4.5" class="dg-pol-m"/><text x="7" y="2.6" text-anchor="middle" class="dg-pol-t">−</text>
            </g></g>
            <g transform="translate(64,38)"><g class="dg-dip dg-dip--2">
              <circle cx="0" cy="0" r="11" class="dg-heat-ring"/>
              <line x1="-6" y1="0" x2="6" y2="0" class="dg-ink"/>
              <circle cx="-7" cy="0" r="4.5" class="dg-pol-p"/><text x="-7" y="2.6" text-anchor="middle" class="dg-pol-t">+</text>
              <circle cx="7" cy="0" r="4.5" class="dg-pol-m"/><text x="7" y="2.6" text-anchor="middle" class="dg-pol-t">−</text>
            </g></g>
            <g transform="translate(92,44)"><g class="dg-dip dg-dip--3">
              <circle cx="0" cy="0" r="11" class="dg-heat-ring"/>
              <line x1="-6" y1="0" x2="6" y2="0" class="dg-ink"/>
              <circle cx="-7" cy="0" r="4.5" class="dg-pol-p"/><text x="-7" y="2.6" text-anchor="middle" class="dg-pol-t">+</text>
              <circle cx="7" cy="0" r="4.5" class="dg-pol-m"/><text x="7" y="2.6" text-anchor="middle" class="dg-pol-t">−</text>
            </g></g>
            <g transform="translate(50,67)"><g class="dg-dip dg-dip--4">
              <circle cx="0" cy="0" r="11" class="dg-heat-ring"/>
              <line x1="-6" y1="0" x2="6" y2="0" class="dg-ink"/>
              <circle cx="-7" cy="0" r="4.5" class="dg-pol-p"/><text x="-7" y="2.6" text-anchor="middle" class="dg-pol-t">+</text>
              <circle cx="7" cy="0" r="4.5" class="dg-pol-m"/><text x="7" y="2.6" text-anchor="middle" class="dg-pol-t">−</text>
            </g></g>
            <g transform="translate(79,67)"><g class="dg-dip dg-dip--5">
              <circle cx="0" cy="0" r="11" class="dg-heat-ring"/>
              <line x1="-6" y1="0" x2="6" y2="0" class="dg-ink"/>
              <circle cx="-7" cy="0" r="4.5" class="dg-pol-p"/><text x="-7" y="2.6" text-anchor="middle" class="dg-pol-t">+</text>
              <circle cx="7" cy="0" r="4.5" class="dg-pol-m"/><text x="7" y="2.6" text-anchor="middle" class="dg-pol-t">−</text>
            </g></g>
          </g>

          <text x="64" y="120" text-anchor="middle" class="dg-lbl dg-lbl-a">물 분자 회전 마찰 → 국만 뜨거움</text>
          <text x="64" y="120" text-anchor="middle" class="dg-lbl dg-lbl-b">단단히 묶인 얼음 → 잘 안 녹음</text>
          <text x="64" y="133" text-anchor="middle" class="dg-sub">사기그릇(비극성)은 덜 뜨거움</text>
        </g>
      </svg>`,
    },

    HM_002: {
      id: 'HM_002',
      course: 'sci_home',
      kicker: '움직이는 원리 도식 · 부엌의 과학 2',
      title: '냉장고 — 안의 열을 뒤로 퍼내는 펌프',
      modes: [
        { id: 'a', label: '문 닫힘 (정상 순환)', caption: '안쪽 냉매가 기체가 되며 열을 빼앗고, 압축기가 꽉 눌러 뒤쪽 관으로 열을 내보내요.' },
        { id: 'b', label: '문 열림 (방 식히기?)', caption: '뒤로 뿜은 열(안의 열 + 전기 일)이 다시 방으로 섞여서 방은 오히려 더 더워져요!' },
      ],
      svg: `<svg class="dg-svg dg-hm002" viewBox="0 0 340 205" role="img" aria-label="냉장고 냉매가 안쪽 열을 빼앗아 뒤쪽 방열관으로 내보내는 순환 도식">
        <defs>
          <pattern id="dgGrid2" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" class="dg-grid"/>
          </pattern>
        </defs>
        <rect width="340" height="205" rx="8" fill="url(#dgGrid2)"/>

        <!-- 냉장고 본체 박스 -->
        <rect x="44" y="24" width="150" height="138" rx="10" class="dg-fridge-body"/>
        <!-- 안쪽 찬 영역 -->
        <rect x="54" y="34" width="102" height="118" rx="6" class="dg-cold-zone"/>
        <!-- 문 (mode-b에서 열림) -->
        <line x1="44" y1="32" x2="44" y2="154" class="dg-door-closed"/>
        <path d="M44,32 L18,52 L18,144 L44,154" class="dg-door-open"/>

        <!-- 냉매 순환 파이프 루프 (안쪽 증발기 → 아래 압축기 → 뒤쪽 응축기 → 위 팽창밸브) -->
        <path d="M138,48 L120,48 L120,64 L138,64 L138,80 L120,80 L120,96 L138,96 L138,144 L172,144" fill="none" class="dg-pipe-cold"/>
        <path d="M196,144 L222,144 L222,126 L242,126 L242,108 L222,108 L222,90 L242,90 L242,72 L222,72 L222,48 L138,48" fill="none" class="dg-pipe-hot"/>

        <!-- 흐름 애니메이션 점선 -->
        <path d="M138,48 L120,48 L120,64 L138,64 L138,80 L120,80 L120,96 L138,96 L138,144 L172,144" fill="none" class="dg-flow dg-flow--cold"/>
        <path d="M196,144 L222,144 L222,126 L242,126 L242,108 L222,108 L222,90 L242,90 L242,72 L222,72 L222,48 L138,48" fill="none" class="dg-flow dg-flow--hot"/>

        <!-- 위: 팽창밸브 -->
        <rect x="167" y="42" width="24" height="12" rx="3" class="dg-box"/>
        <text x="179" y="36" text-anchor="middle" class="dg-sub">팽창밸브</text>

        <!-- 아래: 압축기 (회전) -->
        <g transform="translate(184,144)">
          <circle cx="0" cy="0" r="14" class="dg-comp"/>
          <g class="dg-comp-spin">
            <line x1="-8" y1="0" x2="8" y2="0" class="dg-ink"/>
            <line x1="0" y1="-8" x2="0" y2="8" class="dg-ink"/>
            <circle cx="0" cy="0" r="3" class="dg-hl-fill"/>
          </g>
        </g>
        <text x="184" y="174" text-anchor="middle" class="dg-lbl">압축기 (+전기 일)</text>

        <!-- 안쪽 흡열 표시 -->
        <g class="dg-absorb">
          <text x="84" y="64" text-anchor="middle" class="dg-tag-blue">냉장고 안</text>
          <text x="84" y="80" text-anchor="middle" class="dg-sub">액체 → 기체</text>
          <text x="84" y="94" text-anchor="middle" class="dg-sub">열 흡수(기화열)</text>
          <path d="M95,108 Q106,108 113,98" fill="none" class="dg-arrow-cold"/>
          <path d="M95,122 Q106,122 113,112" fill="none" class="dg-arrow-cold"/>
        </g>

        <!-- 뒤쪽 방열 물결 -->
        <g transform="translate(254,58)">
          <path d="M4,10 Q14,4 24,10 T44,10" class="dg-heat-out dg-heat-out--1"/>
          <path d="M4,34 Q14,28 24,34 T44,34" class="dg-heat-out dg-heat-out--2"/>
          <path d="M4,58 Q14,52 24,58 T44,58" class="dg-heat-out dg-heat-out--3"/>
          <text x="30" y="-4" text-anchor="middle" class="dg-tag-warm">뒤편 방열</text>
          <text x="30" y="82" text-anchor="middle" class="dg-sub">기체 → 액체</text>
          <text x="30" y="94" text-anchor="middle" class="dg-sub">부엌으로 열 방출</text>
        </g>

        <!-- 문 열림 시 열 역류 표시 (mode-b) -->
        <g class="dg-open-loop">
          <path d="M274,162 C250,192 40,192 28,120" fill="none" class="dg-loop-warn"/>
          <text x="112" y="193" text-anchor="middle" class="dg-tag-warm">방출 열 + 전기 열이 다시 실내로!</text>
        </g>
      </svg>`,
    },

    HM_003: {
      id: 'HM_003',
      course: 'sci_home',
      kicker: '움직이는 원리 도식 · 부엌의 과학 3',
      title: '인덕션 — 불 없이 쇠냄비만 데우는 맴돌이 전류',
      modes: [
        { id: 'a', label: '쇠냄비 (자석 붙음)', caption: '코일이 만든 변하는 자기장이 쇠냄비 바닥에 맴돌이 전류를 일으켜 냄비 자체가 뜨거워져요.' },
        { id: 'b', label: '유리·알루미늄 냄비', caption: '자기장이 그냥 지나가 맴돌이 전류·열이 잘 생기지 않아요. 상판엔 불이 없어 차분해요.' },
      ],
      svg: `<svg class="dg-svg dg-hm003" viewBox="0 0 340 205" role="img" aria-label="인덕션 구리 코일의 변하는 자기장이 쇠냄비 바닥에 맴돌이 전류를 만들어 물을 끓이는 도식">
        <defs>
          <pattern id="dgGrid3" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" class="dg-grid"/>
          </pattern>
        </defs>
        <rect width="340" height="205" rx="8" fill="url(#dgGrid3)"/>

        <!-- 상단 냄비 + 물 + 기포 -->
        <g transform="translate(86,26)">
          <!-- 김 (쇠냄비 모드) -->
          <g class="dg-ind-steam">
            <path d="M44,-2 Q38,-12 45,-21" class="dg-steam dg-steam--1"/>
            <path d="M84,-4 Q78,-14 85,-23" class="dg-steam dg-steam--2"/>
            <path d="M124,-2 Q118,-12 125,-21" class="dg-steam dg-steam--3"/>
          </g>
          <!-- 손잡이 -->
          <path d="M8,24 L-12,24 C-16,24 -16,36 -12,36 L8,36" fill="none" class="dg-ink"/>
          <path d="M160,24 L180,24 C184,24 184,36 180,36 L160,36" fill="none" class="dg-ink"/>
          <!-- 냄비 몸통 -->
          <path d="M10,12 L158,12 L154,78 C154,84 148,88 140,88 L28,88 C20,88 14,84 14,78 Z" class="dg-pot-body"/>
          <!-- 물 -->
          <path d="M14,34 Q48,29 84,34 T154,34 L152,77 C152,82 146,85 138,85 L30,85 C22,85 16,82 16,77 Z" class="dg-pot-water"/>
          <!-- 끓는 기포 (mode-a) -->
          <g class="dg-bubbles">
            <circle cx="48" cy="68" r="3.5" class="dg-bub dg-bub--1"/>
            <circle cx="84" cy="72" r="4.2" class="dg-bub dg-bub--2"/>
            <circle cx="116" cy="66" r="3.2" class="dg-bub dg-bub--3"/>
            <circle cx="68" cy="54" r="2.8" class="dg-bub dg-bub--4"/>
            <circle cx="102" cy="52" r="3.0" class="dg-bub dg-bub--5"/>
          </g>
          <!-- 냄비 바닥 발열 하이라이트 + 맴돌이 전류 소용돌이 (mode-a) -->
          <rect x="20" y="76" width="128" height="11" rx="5" class="dg-pot-heat"/>
          <g class="dg-eddies">
            <g transform="translate(52,81)"><g class="dg-eddy dg-eddy--1">
              <ellipse cx="0" cy="0" rx="14" ry="4.5" class="dg-eddy-ring"/>
              <circle cx="14" cy="0" r="2" class="dg-eddy-dot"/>
            </g></g>
            <g transform="translate(84,81)"><g class="dg-eddy dg-eddy--2">
              <ellipse cx="0" cy="0" rx="14" ry="4.5" class="dg-eddy-ring"/>
              <circle cx="-14" cy="0" r="2" class="dg-eddy-dot"/>
            </g></g>
            <g transform="translate(116,81)"><g class="dg-eddy dg-eddy--3">
              <ellipse cx="0" cy="0" rx="14" ry="4.5" class="dg-eddy-ring"/>
              <circle cx="14" cy="0" r="2" class="dg-eddy-dot"/>
            </g></g>
          </g>
          <text x="84" y="25" text-anchor="middle" class="dg-lbl dg-lbl-a">쇠냄비 바닥 자체 발열</text>
          <text x="84" y="25" text-anchor="middle" class="dg-lbl dg-lbl-b">유리냄비 — 전류 안 생김</text>
        </g>

        <!-- 유리 상판 -->
        <rect x="36" y="116" width="268" height="10" rx="4" class="dg-glass-top"/>
        <text x="42" y="111" class="dg-sub">상판 (불 없음)</text>

        <!-- 변하는 자기장 아치 (코일 ↔ 냄비 바닥) -->
        <g class="dg-mag-fields">
          <ellipse cx="132" cy="126" rx="28" ry="38" class="dg-mag dg-mag--1"/>
          <ellipse cx="170" cy="126" rx="42" ry="44" class="dg-mag dg-mag--2"/>
          <ellipse cx="208" cy="126" rx="28" ry="38" class="dg-mag dg-mag--3"/>
        </g>

        <!-- 하단 구리 코일 -->
        <g transform="translate(86,142)">
          <rect x="0" y="0" width="168" height="22" rx="11" class="dg-coil-box"/>
          <ellipse cx="84" cy="11" rx="74" ry="7" class="dg-coil-ring"/>
          <ellipse cx="84" cy="11" rx="54" ry="4.8" class="dg-coil-ring"/>
          <ellipse cx="84" cy="11" rx="34" ry="2.8" class="dg-coil-ring"/>
          <text x="84" y="38" text-anchor="middle" class="dg-lbl">구리 코일 (초당 수만 번 방향 바뀌는 교류)</text>
          <text x="84" y="51" text-anchor="middle" class="dg-sub dg-lbl-a">변하는 자기장 → 쇠 바닥에 소용돌이(맴돌이 전류)</text>
          <text x="84" y="51" text-anchor="middle" class="dg-sub dg-lbl-b">자기장은 통과하지만 비자성체라 열이 안 남</text>
        </g>
      </svg>`,
    },
  },

  /* ── 인물 초상화 · 미술 원화 · 실물 사진 레지스트리 (퍼블릭 도메인/CC0 · 글 번호 1:1 매칭) ──
   * 항목 모양:
   *   AR_003: {
   *     id: 'AR_003', course: 'art_paintings', kicker: '원화 보기 · 미술',
   *     title: '모나리자', img: 'img/know/AR_003.jpg', alt: '레오나르도 다 빈치의 모나리자',
   *     caption: '입꼬리와 눈가의 경계를 흐린 스푸마토 기법이 표정을 모호하게 만들어요.',
   *     credit: '레오나르도 다 빈치, 약 1503~1519 · Wikimedia Commons (Public Domain)',
   *   }
   */
  _VISUALS: {},

  _visualFind(item) {
    if (!item) return null;
    if (typeof item === 'string') return this._VISUALS[item] || null;
    const keys = [item.item_id, item.feedData?.item_id, item.id].filter(Boolean);
    for (const k of keys) {
      if (this._VISUALS[k]) return this._VISUALS[k];
    }
    return null;
  },

  visualHTML(item) {
    const v = this._visualFind(item);
    if (!v) return '';
    const e = s => this._hmEsc(s);
    return `<figure class="dg-card dg-photo-card" data-dg-visual="${e(v.id)}">
      ${(v.kicker || v.title) ? `<div class="dg-head">
        ${v.kicker ? `<span class="dg-kicker">${e(v.kicker)}</span>` : ''}
        ${v.title ? `<strong class="dg-title">${e(v.title)}</strong>` : ''}
      </div>` : ''}
      <div class="dg-photo-frame">
        <img class="dg-photo-img" src="${e(v.img)}" alt="${e(v.alt || v.title || '')}" loading="lazy" decoding="async"/>
      </div>
      ${v.caption ? `<figcaption class="dg-cap">${e(v.caption)}</figcaption>` : ''}
      ${v.credit ? `<p class="dg-credit">${e(v.credit)}</p>` : ''}
    </figure>`;
  },

  /* 항목(피드·아카이브·백과사전)에서 매칭되는 원리 도식 찾기 */
  _diagramFind(item) {
    if (!item) return null;
    if (typeof item === 'string') return this._DIAGRAMS[item] || null;
    /* 글 번호로만 찾는다(12-08: 제목 낱말 짐작은 다른 과정의 '냉장고' 글에도 붙을 수 있어 뺌).
       배달 카드 = item_id, 저장한 글 = feedData.item_id, 백과사전 = id(글 번호) */
    const keys = [item.item_id, item.feedData?.item_id, item.id].filter(Boolean);
    for (const k of keys) {
      if (this._DIAGRAMS[k]) return this._DIAGRAMS[k];
    }
    return null;
  },

  diagramCourseCount(courseId) {
    return Object.values(this._DIAGRAMS).filter(d => d.course === courseId).length;
  },

  /* 본문/카드 안에 바로 삽입되는 수첩 시각 자료(원화·초상화 사진 + 움직이는 원리 도식) HTML */
  diagramHTML(item, opts = {}) {
    const photoHtml = opts.noVisual ? '' : this.visualHTML(item);
    const d = this._diagramFind(item);
    if (!d) return photoHtml;
    const e = s => this._hmEsc(s);
    const mode = opts.mode || 'a';
    const curMode = d.modes.find(m => m.id === mode) || d.modes[0];
    const btns = d.modes.map(m =>
      `<button type="button" class="dg-mode-btn${m.id === curMode.id ? ' is-on' : ''}" data-dg-mode="${m.id}" aria-pressed="${m.id === curMode.id}" onclick="event.stopPropagation();Mob.diagramSetMode(this,'${d.id}','${m.id}')">${e(m.label)}</button>`
    ).join('');
    return `${photoHtml}<figure class="dg-card is-mode-${curMode.id}" data-dg-id="${d.id}">
      <div class="dg-head">
        <span class="dg-kicker">${e(d.kicker)}</span>
        <strong class="dg-title">${e(d.title)}</strong>
      </div>
      <div class="dg-stage">${d.svg}</div>
      <div class="dg-modes" role="radiogroup" aria-label="도식 상태 비교">${btns}</div>
      <figcaption class="dg-cap" data-dg-cap>${e(curMode.caption)}</figcaption>
    </figure>`;
  },

  diagramSetMode(btn, diagId, modeId) {
    const d = this._DIAGRAMS[diagId];
    if (!d || !btn) return;
    const card = btn.closest('.dg-card');
    if (!card) return;
    const m = d.modes.find(x => x.id === modeId) || d.modes[0];
    card.classList.remove('is-mode-a', 'is-mode-b');
    card.classList.add(`is-mode-${m.id}`);
    card.querySelectorAll('[data-dg-mode]').forEach(b => {
      const on = b.getAttribute('data-dg-mode') === m.id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const cap = card.querySelector('[data-dg-cap]');
    if (cap) cap.textContent = m.caption;
  },

  /* 미리 보기 시트 제목 — 지식 지도 데이터(state.courses)에서 과정 이름을 찾는다 */
  _diagramCourseTitle(courseId) {
    for (const f of state.courses?.fields || []) for (const g of f.groups || []) for (const c of g.courses || []) if (c.id === courseId) return c.title;
    return '움직이는 원리 도식';
  },

  /* 배우기 > 지식 지도 과정 줄의 '움직이는 원리 도식 보기' — 그 과정의 도식 미리 보기 시트 */
  diagramPreview(courseId, activeId) {
    const list = Object.values(this._DIAGRAMS).filter(d => !courseId || d.course === courseId);
    if (!list.length) return;
    const cur = list.find(d => d.id === activeId) || list[0];
    const e = s => this._hmEsc(s);
    const tabs = list.map(d => {
      const short = d.title.split('—')[0].trim();
      const on = d.id === cur.id;
      return `<button type="button" class="dg-tab${on ? ' is-on' : ''}" data-dg-tab="${d.id}" aria-pressed="${on}" onclick="Mob.diagramPreviewSwitch('${d.id}')">${e(short)}</button>`;
    }).join('');
    this._dySheet(`
      <p class="ency-cover__kicker">수첩 원리 도식</p>
      <h3 class="dy-title">${e(this._diagramCourseTitle(courseId))}</h3>
      <p class="dy-next">글을 읽을 때 함께 펼쳐지는 움직이는 원리 도식이에요. 아래 버튼을 눌러 상태를 비교해 보세요.</p>
      <div class="dg-tabs" role="tablist" aria-label="원리 도식 고르기">${tabs}</div>
      <div id="dgPreviewSlot">${this.diagramHTML(cur.id)}</div>
    `, '움직이는 원리 도식');
  },

  diagramPreviewSwitch(diagId) {
    const slot = el('dgPreviewSlot');
    if (!slot || !this._DIAGRAMS[diagId]) return;
    slot.innerHTML = this.diagramHTML(diagId);
    document.querySelectorAll('[data-dg-tab]').forEach(b => {
      const on = b.getAttribute('data-dg-tab') === diagId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  },
});
