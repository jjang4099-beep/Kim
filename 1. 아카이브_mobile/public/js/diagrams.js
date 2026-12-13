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

    /* ══ 자동차의 과학 (car_science) — 5종 인터랙티브 원리 도식 ══ */
    CAR_001: {
      id: 'CAR_001',
      course: 'car_science',
      kicker: '움직이는 원리 도식 · 자동차의 과학 1',
      title: '4행정 엔진 — 흡입 · 압축 · 폭발 · 배기',
      modes: [
        { id: 'a', label: '1. 흡입', caption: '왼쪽 흡기 밸브가 열리고 피스톤이 내려가며 공기와 연료 혼합기를 실린더 안으로 빨아들여요.' },
        { id: 'b', label: '2. 압축', caption: '양쪽 밸브가 모두 닫힌 채 피스톤이 위로 올라가 혼합기를 1/10 부피로 꽉 압축해요.' },
        { id: 'c', label: '3. 폭발', caption: '점화플러그의 불꽃이 터지며 강한 폭발 압력이 피스톤을 힘껏 밀어 크랭크축을 돌려요!' },
        { id: 'd', label: '4. 배기', caption: '오른쪽 배기 밸브가 열리고 피스톤이 다시 올라가며 타 버린 배기가스를 밖으로 밀어내요.' },
      ],
      svg: `<svg class="dg-svg dg-car001" viewBox="0 0 340 220" role="img" aria-label="자동차 4행정 엔진의 흡입, 압축, 폭발, 배기 과정 원리 도식">
        <defs>
          <pattern id="dgGridCar1" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" class="dg-grid"/>
          </pattern>
        </defs>
        <rect width="340" height="220" rx="8" fill="url(#dgGridCar1)"/>

        <!-- 왼쪽 흡기관 / 오른쪽 배기관 -->
        <path d="M54,44 L126,44 L126,60 L54,60" class="dg-eng-pipe-in"/>
        <path d="M214,44 L286,44 L286,60 L214,60" class="dg-eng-pipe-ex"/>
        <text x="84" y="37" text-anchor="middle" class="dg-tag-blue">흡기 (공기+연료)</text>
        <text x="256" y="37" text-anchor="middle" class="dg-tag-warm">배기 (연소가스)</text>

        <!-- 흡기 흐름 (mode-a) / 배기 흐름 (mode-d) -->
        <path d="M62,52 L134,52 Q144,52 144,72" fill="none" class="dg-eng-flow-in"/>
        <path d="M196,72 Q196,52 206,52 L280,52" fill="none" class="dg-eng-flow-ex"/>

        <!-- 실린더 외벽 -->
        <path d="M118,40 L222,40 L222,158 L208,158 L208,58 L132,58 L132,158 L118,158 Z" class="dg-eng-wall"/>

        <!-- 연소실 내부 채움 (모드별 색 변화: 파랑 흡입 / 진파랑 압축 / 주황 폭발 / 회색 배기) -->
        <rect x="133" y="59" width="74" height="66" class="dg-eng-chamber"/>

        <!-- 점화플러그 (상단 중앙) -->
        <rect x="164" y="18" width="12" height="40" rx="3" class="dg-box"/>
        <line x1="170" y1="58" x2="170" y2="66" class="dg-ink"/>
        <!-- 폭발 불꽃 (mode-c) -->
        <g class="dg-eng-spark" transform="translate(170,74)">
          <polygon points="0,-12 5,-3 15,-5 8,4 13,13 0,8 -13,13 -8,4 -15,-5 -5,-3" class="dg-eng-flame"/>
          <circle cx="0" cy="0" r="4" fill="#FFF7D6"/>
        </g>

        <!-- 흡기 밸브(좌) & 배기 밸브(우) -->
        <g class="dg-eng-vin">
          <line x1="146" y1="30" x2="146" y2="59" class="dg-ink"/>
          <line x1="137" y1="59" x2="155" y2="59" class="dg-eng-vhead"/>
        </g>
        <g class="dg-eng-vex">
          <line x1="194" y1="30" x2="194" y2="59" class="dg-ink"/>
          <line x1="185" y1="59" x2="203" y2="59" class="dg-eng-vhead"/>
        </g>

        <!-- 움직이는 피스톤 + 커넥팅로드 -->
        <g class="dg-eng-piston">
          <rect x="134" y="92" width="72" height="32" rx="4" class="dg-eng-pist-body"/>
          <line x1="136" y1="99" x2="204" y2="99" class="dg-ink-thin"/>
          <line x1="136" y1="105" x2="204" y2="105" class="dg-ink-thin"/>
          <circle cx="170" cy="113" r="4" class="dg-hl-fill"/>
          <line x1="170" y1="117" x2="170" y2="176" class="dg-eng-rod"/>
        </g>

        <!-- 하단 크랭크축 (회전) -->
        <g transform="translate(170,182)">
          <circle cx="0" cy="0" r="24" class="dg-eng-crank-case"/>
          <g class="dg-eng-crank-spin">
            <circle cx="0" cy="0" r="15" class="dg-eng-crank"/>
            <line x1="0" y1="-15" x2="0" y2="15" class="dg-ink-thin"/>
            <circle cx="0" cy="-10" r="4" class="dg-pol-p"/>
          </g>
        </g>

        <!-- 오른쪽 단계 요약 라벨 -->
        <g transform="translate(242,102)">
          <rect x="0" y="0" width="84" height="62" rx="8" class="dg-box"/>
          <text x="42" y="20" text-anchor="middle" class="dg-lbl dg-lbl-a">1. 흡입</text>
          <text x="42" y="38" text-anchor="middle" class="dg-sub dg-lbl-a">피스톤 ↓</text>
          <text x="42" y="52" text-anchor="middle" class="dg-sub dg-lbl-a">흡기 밸브 열림</text>

          <text x="42" y="20" text-anchor="middle" class="dg-lbl dg-lbl-b">2. 압축</text>
          <text x="42" y="38" text-anchor="middle" class="dg-sub dg-lbl-b">피스톤 ↑</text>
          <text x="42" y="52" text-anchor="middle" class="dg-sub dg-lbl-b">양 밸브 닫힘</text>

          <text x="42" y="20" text-anchor="middle" class="dg-tag-warm dg-lbl-c">3. 폭발!</text>
          <text x="42" y="38" text-anchor="middle" class="dg-sub dg-lbl-c">피스톤 ↓↓</text>
          <text x="42" y="52" text-anchor="middle" class="dg-sub dg-lbl-c">유일한 동력!</text>

          <text x="42" y="20" text-anchor="middle" class="dg-lbl dg-lbl-d">4. 배기</text>
          <text x="42" y="38" text-anchor="middle" class="dg-sub dg-lbl-d">피스톤 ↑</text>
          <text x="42" y="52" text-anchor="middle" class="dg-sub dg-lbl-d">배기 밸브 열림</text>
        </g>
        <text x="64" y="198" text-anchor="middle" class="dg-sub">크랭크축 2바퀴 = 1번 폭발</text>
      </svg>`,
    },

    CAR_003: {
      id: 'CAR_003',
      course: 'car_science',
      kicker: '움직이는 원리 도식 · 자동차의 과학 3',
      title: '변속기 기어비 — 1단(큰 힘) vs 5단(고속)',
      modes: [
        { id: 'a', label: '1단 기어 (오르막 큰 힘)', caption: '작은 엔진 기어가 여러 바퀴 돌아야 큰 바퀴 기어가 한 바퀴 돌아요. 속도는 느리지만 미는 힘(토크)이 몇 배 커져요.' },
        { id: 'b', label: '5단 기어 (고속도로 주행)', caption: '큰 엔진 기어가 작은 바퀴 기어를 돌려요. 힘은 줄지만 엔진이 천천히 돌아도 바퀴가 빠르게 구르며 연비가 좋아져요.' },
      ],
      svg: `<svg class="dg-svg dg-car003" viewBox="0 0 340 200" role="img" aria-label="1단 기어와 5단 기어의 회전 속도와 토크 차이 도식">
        <defs><pattern id="dgGridCar3" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridCar3)"/>
        <g class="dg-gear-set-a">
          <g transform="translate(114,96)">
            <g class="dg-spin-fast">
              <circle cx="0" cy="0" r="24" class="dg-gear-drv"/>
              <line x1="-24" y1="0" x2="24" y2="0" class="dg-ink-thin"/><line x1="0" y1="-24" x2="0" y2="24" class="dg-ink-thin"/>
              <circle cx="0" cy="0" r="7" class="dg-hl-fill"/>
            </g>
          </g>
          <g transform="translate(194,96)">
            <g class="dg-spin-slow-rev">
              <circle cx="0" cy="0" r="52" class="dg-gear-out"/>
              <line x1="-52" y1="0" x2="52" y2="0" class="dg-ink-thin"/><line x1="0" y1="-52" x2="0" y2="52" class="dg-ink-thin"/>
              <line x1="-36" y1="-36" x2="36" y2="36" class="dg-ink-thin"/><line x1="-36" y1="36" x2="36" y2="-36" class="dg-ink-thin"/>
              <circle cx="0" cy="0" r="10" class="dg-box"/>
            </g>
          </g>
          <text x="114" y="162" text-anchor="middle" class="dg-tag-blue">엔진(작음 · 빠름)</text>
          <text x="194" y="168" text-anchor="middle" class="dg-tag-warm">바퀴(큼 · 강한 힘!)</text>
          <text x="170" y="24" text-anchor="middle" class="dg-lbl">기어비 3.5 : 1 — 오르막 출발용 큰 토크</text>
        </g>
        <g class="dg-gear-set-b">
          <g transform="translate(132,96)">
            <g class="dg-spin-slow">
              <circle cx="0" cy="0" r="46" class="dg-gear-drv"/>
              <line x1="-46" y1="0" x2="46" y2="0" class="dg-ink-thin"/><line x1="0" y1="-46" x2="0" y2="46" class="dg-ink-thin"/>
              <line x1="-32" y1="-32" x2="32" y2="32" class="dg-ink-thin"/><line x1="-32" y1="32" x2="32" y2="-32" class="dg-ink-thin"/>
              <circle cx="0" cy="0" r="9" class="dg-hl-fill"/>
            </g>
          </g>
          <g transform="translate(210,96)">
            <g class="dg-spin-fast-rev">
              <circle cx="0" cy="0" r="28" class="dg-gear-out"/>
              <line x1="-28" y1="0" x2="28" y2="0" class="dg-ink-thin"/><line x1="0" y1="-28" x2="0" y2="28" class="dg-ink-thin"/>
              <circle cx="0" cy="0" r="7" class="dg-box"/>
            </g>
          </g>
          <text x="132" y="166" text-anchor="middle" class="dg-tag-blue">엔진(큼 · 여유 회전)</text>
          <text x="216" y="162" text-anchor="middle" class="dg-tag-warm">바퀴(작음 · 고속!)</text>
          <text x="170" y="24" text-anchor="middle" class="dg-lbl">기어비 0.8 : 1 — 고속 순항 · 연비 절약</text>
        </g>
      </svg>`,
    },

    CAR_004: {
      id: 'CAR_004',
      course: 'car_science',
      kicker: '움직이는 원리 도식 · 자동차의 과학 4',
      title: '유압 브레이크 — 파스칼의 원리로 힘 증폭',
      modes: [
        { id: 'a', label: '브레이크 밟기 (제동)', caption: '좁은 페달 실린더를 누른 압력이 브레이크 오일을 타고 넓은 캘리퍼로 똑같이 전달돼 수십 배 큰 힘으로 디스크를 꽉 잡아요.' },
        { id: 'b', label: '발 떼기 (주행 중)', caption: '유압이 빠지면 캘리퍼 패드가 살짝 물러나 바퀴 디스크가 마찰 없이 부드럽게 회전해요.' },
      ],
      svg: `<svg class="dg-svg dg-car004" viewBox="0 0 340 200" role="img" aria-label="파스칼의 원리로 브레이크 페달 힘이 디스크 캘리퍼에서 증폭되는 도식">
        <defs><pattern id="dgGridCar4" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridCar4)"/>
        <!-- 페달 & 좁은 마스터 실린더 -->
        <rect x="26" y="76" width="54" height="24" rx="4" class="dg-box"/>
        <rect x="30" y="80" width="22" height="16" rx="2" class="dg-brk-piston-sm"/>
        <text x="53" y="64" text-anchor="middle" class="dg-tag-blue">페달 (좁은 면적)</text>
        <text x="53" y="116" text-anchor="middle" class="dg-sub">작은 힘 F₁</text>
        <!-- 유압 파이프 -->
        <path d="M80,88 L196,88" class="dg-pipe-hot"/>
        <path d="M80,88 L196,88" class="dg-flow dg-flow--hot dg-brk-flow"/>
        <text x="138" y="76" text-anchor="middle" class="dg-sub">압력 P = 동일 전달</text>
        <!-- 넓은 캘리퍼 실린더 -->
        <rect x="196" y="56" width="56" height="64" rx="6" class="dg-box"/>
        <rect x="218" y="62" width="28" height="52" rx="3" class="dg-brk-piston-lg"/>
        <!-- 브레이크 디스크 -->
        <g transform="translate(274,88)">
          <ellipse cx="0" cy="0" rx="18" ry="52" class="dg-brk-disc"/>
          <ellipse cx="0" cy="0" rx="7" ry="18" class="dg-box"/>
        </g>
        <text x="236" y="142" text-anchor="middle" class="dg-tag-warm">캘리퍼 (넓은 면적)</text>
        <text x="236" y="158" text-anchor="middle" class="dg-lbl dg-lbl-a">큰 제동력 F₂ = P × 넓이!</text>
        <text x="236" y="158" text-anchor="middle" class="dg-sub dg-lbl-b">패드 이격 — 바퀴 자유 회전</text>
      </svg>`,
    },

    CAR_006: {
      id: 'CAR_006',
      course: 'car_science',
      kicker: '움직이는 원리 도식 · 자동차의 과학 6',
      title: '전기차 모터와 회생제동 — 주행 ↔ 발전',
      modes: [
        { id: 'a', label: '가속 주행 (방전)', caption: '배터리의 전기가 인버터를 거쳐 모터로 흘러가 바퀴를 힘차게 굴려요.' },
        { id: 'b', label: '감속 · 회생제동 (충전)', caption: '발을 떼면 굴러가던 바퀴가 거꾸로 모터를 발전기로 돌려 전기를 배터리에 다시 채워요!' },
      ],
      svg: `<svg class="dg-svg dg-car006" viewBox="0 0 340 200" role="img" aria-label="전기차 가속 시 배터리에서 모터로, 회생제동 시 바퀴에서 배터리로 에너지가 흐르는 도식">
        <defs><pattern id="dgGridCar6" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridCar6)"/>
        <!-- 배터리 -->
        <rect x="24" y="64" width="76" height="62" rx="8" class="dg-box"/>
        <rect x="100" y="84" width="6" height="22" rx="2" class="dg-ink"/>
        <rect x="32" y="74" width="52" height="42" rx="4" class="dg-ev-batt"/>
        <text x="62" y="146" text-anchor="middle" class="dg-lbl">배터리</text>
        <text x="62" y="160" text-anchor="middle" class="dg-sub dg-lbl-a">전기 공급 →</text>
        <text x="62" y="160" text-anchor="middle" class="dg-tag-blue dg-lbl-b">← 다시 충전!</text>
        <!-- 전력선 -->
        <path d="M108,95 L220,95" class="dg-pipe-cold"/>
        <path d="M108,95 L220,95" class="dg-flow dg-ev-flow-fwd"/>
        <path d="M220,95 L108,95" class="dg-flow dg-ev-flow-rev"/>
        <text x="164" y="78" text-anchor="middle" class="dg-tag-warm dg-lbl-a">전류 → 모터 구동</text>
        <text x="164" y="78" text-anchor="middle" class="dg-tag-blue dg-lbl-b">← 발전 전류 회수</text>
        <!-- 모터 & 바퀴 -->
        <g transform="translate(264,95)">
          <circle cx="0" cy="0" r="42" class="dg-ev-wheel"/>
          <g class="dg-spin-slow">
            <circle cx="0" cy="0" r="24" class="dg-box"/>
            <line x1="-24" y1="0" x2="24" y2="0" class="dg-ink"/><line x1="0" y1="-24" x2="0" y2="24" class="dg-ink"/>
          </g>
        </g>
        <text x="264" y="156" text-anchor="middle" class="dg-lbl">모터 / 발전기</text>
      </svg>`,
    },

    CAR_008: {
      id: 'CAR_008',
      course: 'car_science',
      kicker: '움직이는 원리 도식 · 자동차의 과학 8',
      title: '터보차저와 다운포스 — 버려지는 공기의 힘',
      modes: [
        { id: 'a', label: '터보차저 (배기가스 과급)', caption: '버려지던 뜨거운 배기가스가 터빈을 돌리고, 연결된 압축기가 더 많은 공기를 엔진에 밀어 넣어 출력을 키워요.' },
        { id: 'b', label: '리어윙 (다운포스)', caption: '비행기 날개를 뒤집어 단 리어윙이 빠른 바람을 위로 꺾어 차체를 도로 바닥으로 꾹 눌러 접지력을 높여요.' },
      ],
      svg: `<svg class="dg-svg dg-car008" viewBox="0 0 340 200" role="img" aria-label="터보차저 배기가스 재활용과 리어윙 다운포스 원리 도식">
        <defs><pattern id="dgGridCar8" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridCar8)"/>
        <g class="dg-mode-only-a">
          <g transform="translate(104,96)">
            <circle cx="0" cy="0" r="32" class="dg-box"/>
            <g class="dg-spin-fast"><line x1="-20" y1="0" x2="20" y2="0" class="dg-ink"/><line x1="0" y1="-20" x2="0" y2="20" class="dg-ink"/></g>
          </g>
          <line x1="136" y1="96" x2="204" y2="96" class="dg-ink"/>
          <g transform="translate(236,96)">
            <circle cx="0" cy="0" r="32" class="dg-box"/>
            <g class="dg-spin-fast"><line x1="-20" y1="0" x2="20" y2="0" class="dg-ink"/><line x1="0" y1="-20" x2="0" y2="20" class="dg-ink"/></g>
          </g>
          <path d="M22,96 L70,96" class="dg-flow dg-flow--hot"/>
          <path d="M268,96 L322,96" class="dg-flow dg-flow--cold"/>
          <text x="104" y="148" text-anchor="middle" class="dg-tag-warm">터빈 (배기가스 회전)</text>
          <text x="236" y="148" text-anchor="middle" class="dg-tag-blue">압축기 (고밀도 흡기)</text>
          <text x="170" y="34" text-anchor="middle" class="dg-lbl">하나의 축으로 연결 → 버린 에너지 재활용</text>
        </g>
        <g class="dg-mode-only-b">
          <!-- 뒤집힌 날개 (리어윙) -->
          <path d="M108,82 Q178,74 232,64 Q190,104 108,82 Z" class="dg-hl-fill"/>
          <path d="M40,68 Q140,64 250,48" fill="none" class="dg-flow dg-flow--cold"/>
          <path d="M40,98 Q150,114 250,82" fill="none" class="dg-flow dg-flow--hot"/>
          <path d="M170,106 L170,152 M162,142 L170,154 L178,142" fill="none" class="dg-ink"/>
          <text x="170" y="174" text-anchor="middle" class="dg-tag-warm">아래로 누르는 힘 (다운포스 ↓)</text>
          <text x="170" y="30" text-anchor="middle" class="dg-lbl">비행기 날개를 거꾸로 → 고속 코너링 밀착!</text>
        </g>
      </svg>`,
    },

    /* ══ 집과 도시의 건축 (arch_city) — 3종 원리 도식 ══ */
    AC_003: {
      id: 'AC_003',
      course: 'arch_city',
      kicker: '움직이는 원리 도식 · 건축과 도시 3',
      title: '철근 콘크리트 — 압축과 인장의 완벽한 분업',
      modes: [
        { id: 'a', label: '철근 콘크리트 (강함)', caption: '위쪽의 누르는 힘(압축)은 콘크리트가, 아래쪽의 당기는 힘(인장)은 속에 묻힌 철근이 나눠 맡아 튼튼하게 버텨요.' },
        { id: 'b', label: '콘크리트만 (균열)', caption: '콘크리트는 누르는 힘엔 강하지만 잡아당기는 힘엔 약해요. 철근이 없으면 아래쪽부터 금이 쩍 갈라져요.' },
      ],
      svg: `<svg class="dg-svg dg-ac003" viewBox="0 0 340 200" role="img" aria-label="철근 콘크리트 보에서 위쪽 압축과 아래쪽 인장을 나눠 버티는 도식">
        <defs><pattern id="dgGridAc3" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAc3)"/>
        <!-- 위쪽 하중 화살표 -->
        <path d="M170,22 L170,58 M162,48 L170,60 L178,48" fill="none" class="dg-ink"/>
        <text x="170" y="16" text-anchor="middle" class="dg-tag-warm">위에서 누르는 무게 (하중 ↓)</text>
        <!-- 양쪽 기둥 -->
        <rect x="34" y="114" width="28" height="58" rx="3" class="dg-box"/>
        <rect x="278" y="114" width="28" height="58" rx="3" class="dg-box"/>
        <!-- 콘크리트 보 -->
        <rect x="30" y="64" width="280" height="50" rx="5" class="dg-box"/>
        <text x="170" y="82" text-anchor="middle" class="dg-sub">위쪽: 꽉 눌림 (압축 → ←) — 콘크리트 담당</text>
        <!-- 철근 (mode-a) -->
        <g class="dg-mode-only-a">
          <line x1="42" y1="101" x2="298" y2="101" class="dg-rebar"/>
          <line x1="42" y1="107" x2="298" y2="107" class="dg-rebar"/>
          <text x="170" y="144" text-anchor="middle" class="dg-tag-blue">아래쪽: 당겨짐 (← 인장 →) — 철근이 단단히 버팀!</text>
        </g>
        <!-- 균열 (mode-b) -->
        <g class="dg-mode-only-b">
          <path d="M166,114 L172,96 L165,86" fill="none" class="dg-crack"/>
          <path d="M182,114 L178,100" fill="none" class="dg-crack"/>
          <text x="170" y="144" text-anchor="middle" class="dg-tag-warm">철근 없음 → 아래 인장력에 금이 갈라짐!</text>
        </g>
      </svg>`,
    },

    AC_004: {
      id: 'AC_004',
      course: 'arch_city',
      kicker: '움직이는 원리 도식 · 건축과 도시 4',
      title: '초고층 빌딩의 진자 (TMD) — 바람을 상쇄하는 추',
      modes: [
        { id: 'a', label: '진자(TMD) 작동', caption: '강풍에 건물이 오른쪽으로 기울면 꼭대기의 거대한 쇠공이 반대쪽(왼쪽)으로 흔들리며 흔들림을 뚝 줄여요.' },
        { id: 'b', label: '진자 없음 (큰 흔들림)', caption: '감쇠 장치가 없으면 강풍이 불 때 꼭대기 층이 좌우로 크게 출렁여 어지럽고 피로가 쌓여요.' },
      ],
      svg: `<svg class="dg-svg dg-ac004" viewBox="0 0 340 210" role="img" aria-label="초고층 빌딩 상단 동조질량감쇠기 진자가 강풍 흔들림을 상쇄하는 도식">
        <defs><pattern id="dgGridAc4" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="210" rx="8" fill="url(#dgGridAc4)"/>
        <!-- 바람 화살표 -->
        <path d="M24,62 L92,62" class="dg-flow dg-flow--cold"/>
        <path d="M24,86 L92,86" class="dg-flow dg-flow--cold"/>
        <text x="58" y="48" text-anchor="middle" class="dg-tag-blue">강풍 →</text>
        <!-- 건물 본체 -->
        <g class="dg-tmd-tower">
          <rect x="132" y="28" width="76" height="156" rx="6" class="dg-box"/>
          <rect x="142" y="40" width="56" height="46" rx="4" class="dg-cold-zone"/>
          <!-- 진자 (mode-a에서만 표시, 반대 위상으로 흔들림!) -->
          <g class="dg-tmd-pend">
            <line x1="170" y1="42" x2="170" y2="70" class="dg-ink"/>
            <circle cx="170" cy="72" r="11" class="dg-hl-fill"/>
          </g>
        </g>
        <line x1="88" y1="184" x2="252" y2="184" class="dg-ink"/>
        <text x="274" y="72" text-anchor="middle" class="dg-lbl dg-lbl-a">반대 방향 진자</text>
        <text x="274" y="88" text-anchor="middle" class="dg-sub dg-lbl-a">흔들림 40%↓</text>
        <text x="274" y="72" text-anchor="middle" class="dg-tag-warm dg-lbl-b">좌우 큰 흔들림</text>
        <text x="274" y="88" text-anchor="middle" class="dg-sub dg-lbl-b">감쇠 장치 없음</text>
      </svg>`,
    },

    AC_006: {
      id: 'AC_006',
      course: 'arch_city',
      kicker: '움직이는 원리 도식 · 건축과 도시 6',
      title: '아치교와 현수교 — 기둥 없이 무게를 보내는 길',
      modes: [
        { id: 'a', label: '아치교 (압축 전달)', caption: '다리 위 무게가 둥근 아치를 따라 양쪽 강둑(교대)으로 밀려 내려가며 튼튼하게 받쳐 줘요.' },
        { id: 'b', label: '현수교 (케이블 장력)', caption: '다리 상판을 수직 줄로 끌어올려 굵은 주케이블에 매달고, 주탑을 거쳐 양 끝 땅속 앵커로 힘껏 당겨 버텨요.' },
      ],
      svg: `<svg class="dg-svg dg-ac006" viewBox="0 0 340 200" role="img" aria-label="아치교의 압축력 전달과 현수교의 케이블 장력 전달 비교 도식">
        <defs><pattern id="dgGridAc6" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAc6)"/>
        <g class="dg-mode-only-a">
          <line x1="34" y1="84" x2="306" y2="84" class="dg-ink"/>
          <path d="M52,158 Q170,42 288,158" fill="none" class="dg-arch-rib"/>
          <path d="M170,84 Q108,96 58,150" fill="none" class="dg-flow dg-flow--hot"/>
          <path d="M170,84 Q232,96 282,150" fill="none" class="dg-flow dg-flow--hot"/>
          <rect x="26" y="148" width="36" height="26" rx="3" class="dg-box"/>
          <rect x="278" y="148" width="36" height="26" rx="3" class="dg-box"/>
          <text x="170" y="34" text-anchor="middle" class="dg-lbl">무게가 둥근 곡선을 타고 양옆 땅으로 밀림</text>
          <text x="170" y="176" text-anchor="middle" class="dg-tag-warm">압축력으로 버티는 아치교</text>
        </g>
        <g class="dg-mode-only-b">
          <!-- 주탑 2개 -->
          <rect x="92" y="42" width="14" height="122" rx="2" class="dg-box"/>
          <rect x="234" y="42" width="14" height="122" rx="2" class="dg-box"/>
          <!-- 포물선 주케이블 -->
          <path d="M26,144 L99,48 Q170,126 241,48 L314,144" fill="none" class="dg-flow dg-flow--cold"/>
          <!-- 상판 & 수직 행거 -->
          <line x1="36" y1="126" x2="304" y2="126" class="dg-ink"/>
          <line x1="130" y1="80" x2="130" y2="126" class="dg-ink-thin"/>
          <line x1="170" y1="88" x2="170" y2="126" class="dg-ink-thin"/>
          <line x1="210" y1="80" x2="210" y2="126" class="dg-ink-thin"/>
          <text x="170" y="28" text-anchor="middle" class="dg-lbl">케이블 장력 → 주탑 → 양 끝 땅속 앵커 고정</text>
          <text x="170" y="178" text-anchor="middle" class="dg-tag-blue">매달아 버티는 현수교 (장대교량)</text>
        </g>
      </svg>`,
    },

    /* ══ 항공의 과학 (aviation_science) ══ */
    AVI_001: {
      id: 'AVI_001',
      course: 'aviation_science',
      kicker: '움직이는 원리 도식 · 항공의 과학 1',
      title: '비행기 날개 양력과 플랩 — 순항 vs 이착륙',
      modes: [
        { id: 'a', label: '순항 (낮은 저항)', caption: '날개 윗면의 빠른 공기(저압)와 아랫면(고압) 차이로 양력이 생겨요. 날개를 날씬하게 접어 연비를 높여요.' },
        { id: 'b', label: '이착륙 (플랩 전개)', caption: '속도가 느린 이착륙 땐 뒤쪽 플랩을 아래로 펼쳐 날개 면적과 곡률을 키워 더 큰 양력을 만들어요.' },
      ],
      svg: `<svg class="dg-svg dg-avi001" viewBox="0 0 340 200" role="img" aria-label="비행기 날개 단면의 공기 흐름과 플랩 전개 시 양력 증가 도식">
        <defs><pattern id="dgGridAvi1" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAvi1)"/>
        <!-- 공기 흐름 -->
        <path d="M24,78 Q155,44 314,76" fill="none" class="dg-flow dg-flow--cold"/>
        <path d="M24,118 Q165,122 314,116" fill="none" class="dg-flow dg-flow--hot"/>
        <!-- 날개 본체 -->
        <path d="M84,96 Q142,66 238,94 Q162,106 84,96 Z" class="dg-box"/>
        <!-- 전개되는 플랩 (mode-b) -->
        <path d="M234,94 L274,116 L264,124 L228,100 Z" class="dg-avi-flap"/>
        <!-- 위로 뜨는 양력 화살표 -->
        <path d="M166,74 L166,28 M158,38 L166,26 L174,38" fill="none" class="dg-ink"/>
        <text x="218" y="38" class="dg-tag-blue">양력 ↑ (Lift)</text>
        <text x="170" y="156" text-anchor="middle" class="dg-lbl dg-lbl-a">빠른 순항 — 날씬한 날개로 공기저항 최소화</text>
        <text x="170" y="156" text-anchor="middle" class="dg-tag-warm dg-lbl-b">플랩 전개 — 느린 속도에서도 넉넉한 양력!</text>
      </svg>`,
    },

    /* ══ 디지털·AI 공학 (digital_ai) ══ */
    AI_001: {
      id: 'AI_001',
      course: 'digital_ai',
      kicker: '움직이는 원리 도식 · 디지털과 AI 1',
      title: '논리 게이트 — 스위치 두 개로 하는 판단',
      modes: [
        { id: 'a', label: 'AND 게이트 (직렬)', caption: '스위치 A와 B를 한 줄(직렬)로 이으면 둘 다 켜져야(1, 1) 전구에 불이 들어와요. 조건을 모두 만족할 때만 참!' },
        { id: 'b', label: 'OR 게이트 (병렬)', caption: '스위치 A와 B를 두 갈래(병렬)로 놓으면 둘 중 하나만 켜져도(1, 0) 전기가 흘러 불이 켜져요.' },
      ],
      svg: `<svg class="dg-svg dg-ai001" viewBox="0 0 340 200" role="img" aria-label="직렬 AND 게이트와 병렬 OR 게이트 전기 회로 비교 도식">
        <defs><pattern id="dgGridAi1" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAi1)"/>
        <g class="dg-mode-only-a">
          <path d="M40,100 L102,100 M138,100 L182,100 M218,100 L274,100" fill="none" class="dg-flow dg-flow--hot"/>
          <rect x="102" y="88" width="36" height="24" rx="4" class="dg-box"/><text x="120" y="104" text-anchor="middle" class="dg-lbl">A=1</text>
          <rect x="182" y="88" width="36" height="24" rx="4" class="dg-box"/><text x="200" y="104" text-anchor="middle" class="dg-lbl">B=1</text>
          <circle cx="292" cy="100" r="16" class="dg-hl-fill"/><text x="292" y="104" text-anchor="middle" class="dg-lbl">ON</text>
          <text x="170" y="42" text-anchor="middle" class="dg-lbl">직렬 연결: A=1 이고 B=1 일 때만 출력 1</text>
          <text x="170" y="160" text-anchor="middle" class="dg-tag-warm">AND 게이트 — 두 조건 모두 참!</text>
        </g>
        <g class="dg-mode-only-b">
          <path d="M40,100 L90,100 L90,66 L236,66 L236,100 L274,100" fill="none" class="dg-flow dg-flow--cold"/>
          <path d="M90,100 L90,134 L236,134 L236,100" fill="none" class="dg-ink-thin"/>
          <rect x="142" y="54" width="44" height="24" rx="4" class="dg-box"/><text x="164" y="70" text-anchor="middle" class="dg-lbl">A=1</text>
          <rect x="142" y="122" width="44" height="24" rx="4" class="dg-box"/><text x="164" y="138" text-anchor="middle" class="dg-sub">B=0</text>
          <circle cx="292" cy="100" r="16" class="dg-hl-fill"/><text x="292" y="104" text-anchor="middle" class="dg-lbl">ON</text>
          <text x="170" y="28" text-anchor="middle" class="dg-lbl">병렬 연결: A나 B 중 하나만 1이어도 출력 1</text>
          <text x="170" y="172" text-anchor="middle" class="dg-tag-blue">OR 게이트 — 하나만 켜져도 통전!</text>
        </g>
      </svg>`,
    },

    /* ══ 저작권 보호 현대미술 — 교육용 원리 도식으로 시각화 ══ */
    AR_010: {
      id: 'AR_010',
      course: 'art_paintings',
      kicker: '움직이는 원리 도식 · 그림 한 점의 이야기 10',
      title: '입체주의(큐비즘) — 한 얼굴에 여러 시점 담기',
      modes: [
        { id: 'a', label: '르네상스 단일 시점', caption: '500년 동안 화가들은 한 자리에 멈춰 선 눈으로 본 정면 모습 하나만 그렸어요.' },
        { id: 'b', label: '입체주의 다중 시점', caption: '피카소는 정면 눈과 옆모습 코를 한 평면에 나란히 펼쳐, 시간과 시선을 동시에 보여 줬어요.' },
      ],
      svg: `<svg class="dg-svg dg-ar010" viewBox="0 0 340 200" role="img" aria-label="단일 시점 초상화와 다중 시점 입체주의 구도 비교 도식">
        <defs><pattern id="dgGridAr10" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAr10)"/>
        <g class="dg-mode-only-a">
          <ellipse cx="170" cy="94" rx="38" ry="48" class="dg-box"/>
          <circle cx="156" cy="84" r="4" class="dg-ink"/><circle cx="184" cy="84" r="4" class="dg-ink"/>
          <path d="M170,86 L170,104 M160,118 Q170,124 180,118" fill="none" class="dg-ink"/>
          <text x="170" y="168" text-anchor="middle" class="dg-lbl">고정된 1개의 카메라 시점 (정면만)</text>
        </g>
        <g class="dg-mode-only-b">
          <!-- 기하학 분할 면: 정면 + 측면 동시 배치 -->
          <polygon points="122,46 174,40 168,144 128,136" class="dg-cold-zone"/>
          <polygon points="174,40 218,54 208,142 168,144" class="dg-hl-fill"/>
          <circle cx="150" cy="82" r="5" class="dg-ink"/>
          <path d="M174,70 L194,96 L172,102" fill="none" class="dg-ink"/>
          <ellipse cx="192" cy="82" rx="6" ry="3.5" class="dg-box"/>
          <path d="M154,120 L188,116" class="dg-ink"/>
          <text x="86" y="86" text-anchor="middle" class="dg-tag-blue">정면 시점 →</text>
          <text x="258" y="86" text-anchor="middle" class="dg-tag-warm">← 측면 시점</text>
          <text x="170" y="170" text-anchor="middle" class="dg-lbl">여러 각도에서 본 면을 한 캔버스에 재조립!</text>
        </g>
      </svg>`,
    },

    AM_005: {
      id: 'AM_005',
      course: 'art_modern',
      kicker: '움직이는 원리 도식 · 현대미술 5',
      title: '이미지의 배반 — 실물 · 그림 · 단어의 차이',
      modes: [
        { id: 'a', label: '우리가 흔히 하는 착각', caption: '파이프 그림을 보면 습관처럼 "이건 파이프다"라고 부르며 그림과 실물을 하나로 겹쳐 봐요.' },
        { id: 'b', label: '마그리트의 질문', caption: '그림 속 파이프에는 담배를 채울 수 없어요. 실물·이미지·언어는 서로 다른 층위라는 걸 깨닫게 해 줘요.' },
      ],
      svg: `<svg class="dg-svg dg-am005" viewBox="0 0 340 200" role="img" aria-label="실물, 그림, 언어 기호가 서로 다름을 보여주는 개념 도식">
        <defs><pattern id="dgGridAm5" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" class="dg-grid"/></pattern></defs>
        <rect width="340" height="200" rx="8" fill="url(#dgGridAm5)"/>
        <rect x="26" y="64" width="84" height="62" rx="10" class="dg-box"/>
        <text x="68" y="92" text-anchor="middle" class="dg-lbl">실물</text>
        <text x="68" y="110" text-anchor="middle" class="dg-sub">만질 수 있음</text>
        <rect x="128" y="64" width="84" height="62" rx="10" class="dg-hl-fill"/>
        <text x="170" y="92" text-anchor="middle" class="dg-lbl">그림(이미지)</text>
        <text x="170" y="110" text-anchor="middle" class="dg-sub">물감과 선</text>
        <rect x="230" y="64" width="84" height="62" rx="10" class="dg-cold-zone"/>
        <text x="272" y="92" text-anchor="middle" class="dg-lbl">단어(언어)</text>
        <text x="272" y="110" text-anchor="middle" class="dg-sub">"파이프"</text>
        <text x="119" y="99" text-anchor="middle" class="dg-lbl dg-lbl-a">=</text>
        <text x="221" y="99" text-anchor="middle" class="dg-lbl dg-lbl-a">=</text>
        <text x="119" y="99" text-anchor="middle" class="dg-tag-warm dg-lbl-b">≠</text>
        <text x="221" y="99" text-anchor="middle" class="dg-tag-warm dg-lbl-b">≠</text>
        <text x="170" y="162" text-anchor="middle" class="dg-lbl dg-lbl-a">일상에서는 셋을 무심코 같은 것으로 여겨요</text>
        <text x="170" y="162" text-anchor="middle" class="dg-tag-warm dg-lbl-b">“이것은 파이프가 아니다” — 재현과 실물의 틈!</text>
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
  _VISUALS: {
    AR_001: {
      id: 'AR_001', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 1',
      title: '마사초, 「성 삼위일체」 (선원근법의 탄생)',
      img: 'img/know/AR_001.jpg', alt: '마사초의 성 삼위일체 프레스코화 (1427)',
      caption: '브루넬레스키의 선원근법을 평면 벽화에 처음 구현해, 벽 너머로 진짜 성당 천장이 뚫린 듯한 깊이를 만들어 냈어요.',
      credit: '마사초(Masaccio), 약 1427 · 피렌체 산타 마리아 노벨라 성당 · Public Domain',
    },
    AR_002: {
      id: 'AR_002', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 2',
      title: '얀 반 에이크, 「아르놀피니 부부의 초상」',
      img: 'img/know/AR_002.jpg', alt: '얀 반 에이크의 아르놀피니 부부의 초상 (1434)',
      caption: '유화 물감을 얇게 여러 겹 겹쳐 칠해, 500년이 지난 지금도 샹들리에 금속 광택과 뒤편 볼록거울 속 인물까지 선명해요.',
      credit: '얀 반 에이크(Jan van Eyck), 1434 · 런던 내셔널 갤러리 · Public Domain',
    },
    AR_003: {
      id: 'AR_003', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 3',
      title: '레오나르도 다 빈치, 「모나리자」',
      img: 'img/know/AR_003.jpg', alt: '레오나르도 다 빈치의 모나리자',
      caption: '입꼬리와 눈가의 윤곽선을 연기처럼 흐리는 스푸마토(sfumato) 기법 덕분에 보는 각도에 따라 표정이 달라 보여요.',
      credit: '레오나르도 다 빈치, 약 1503~1519 · 파리 루브르 박물관 · Public Domain',
    },
    AR_004: {
      id: 'AR_004', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 4',
      title: '카라바조, 「성 마태오의 소명」',
      img: 'img/know/AR_004.jpg', alt: '카라바조의 성 마태오의 소명 (1599~1600)',
      caption: '오른쪽 위에서 대각선으로 꽂히는 강렬한 한 줄기 빛(테네브리즘)이 어둠 속 인물들의 시선과 손끝을 한곳으로 모아요.',
      credit: '카라바조(Caravaggio), 1599~1600 · 로마 산 루이지 데이 프란체시 성당 · Public Domain',
    },
    AR_005: {
      id: 'AR_005', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 5',
      title: '디에고 벨라스케스, 「시녀들 (Las Meninas)」',
      img: 'img/know/AR_005.jpg', alt: '벨라스케스의 시녀들 (1656)',
      caption: '화가 자신이 캔버스 뒤에서 정면을 바라보고, 뒤편 거울에 국왕 부부가 비치며 “그림 밖의 나”까지 작품 안으로 끌어들여요.',
      credit: '디에고 벨라스케스, 1656 · 마드리드 프라도 미술관 · Public Domain',
    },
    AR_006: {
      id: 'AR_006', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 6',
      title: '에두아르 마네, 「풀밭 위의 점심」',
      img: 'img/know/AR_006.jpg', alt: '에두아르 마네의 풀밭 위의 점심 (1863)',
      caption: '신화 속 여신이 아니라 당대 파리 시민과 나란히 앉아 정면을 똑바로 응시하는 구도로, 아카데미 미술의 관습을 깨뜨렸어요.',
      credit: '에두아르 마네(Édouard Manet), 1863 · 파리 오르세 미술관 · Public Domain',
    },
    AR_007: {
      id: 'AR_007', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 7',
      title: '클로드 모네, 「수련」',
      img: 'img/know/AR_007.jpg', alt: '클로드 모네의 수련 (1906)',
      caption: '수평선마저 지워 버린 연못 물결 위에 시간·구름·빛에 따라 매 순간 변하는 색채의 인상만을 붓질로 포착했어요.',
      credit: '클로드 모네(Claude Monet), 1906 · 시카고 미술관 · Public Domain',
    },
    AR_008: {
      id: 'AR_008', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 8',
      title: '빈센트 반 고흐, 「해바라기」',
      img: 'img/know/AR_008.jpg', alt: '빈센트 반 고흐의 해바라기 (1888)',
      caption: '당시 새로 발명된 크롬 옐로 물감을 두껍게 쌓아 올려, 꽃의 형태보다 강렬한 빛과 감정의 온도를 화면에 담아냈어요.',
      credit: '빈센트 반 고흐(Vincent van Gogh), 1888 · 런던 내셔널 갤러리 · Public Domain',
    },
    AR_009: {
      id: 'AR_009', course: 'art_paintings', kicker: '원화 보기 · 그림 한 점의 이야기 9',
      title: '폴 세잔, 「사과와 오렌지가 있는 정물」',
      img: 'img/know/AR_009.jpg', alt: '폴 세잔의 사과와 오렌지가 있는 정물 (1899)',
      caption: '탁자는 위에서 내려다보고 찻잔은 옆에서 바라본 시점을 한 화폭에 섞어, 이후 입체주의로 가는 문을 열었어요.',
      credit: '폴 세잔(Paul Cézanne), 약 1899 · 파리 오르세 미술관 · Public Domain',
    },
    AM_001: {
      id: 'AM_001', course: 'art_modern', kicker: '원화 보기 · 현대미술 1',
      title: '에드바르 뭉크, 「절규」',
      img: 'img/know/AM_001.jpg', alt: '에드바르 뭉크의 절규 (1893)',
      caption: '직선 다리와 소용돌이치는 핏빛 하늘의 대비로 눈에 보이는 풍경이 아니라 내면의 극심한 불안 자체를 그려 냈어요.',
      credit: '에드바르 뭉크(Edvard Munch), 1893 · 노르웨이 국립미술관 · Public Domain',
    },
    AM_002: {
      id: 'AM_002', course: 'art_modern', kicker: '원화 보기 · 현대미술 2',
      title: '바실리 칸딘스키, 「구성 VIII」',
      img: 'img/know/AM_002.jpg', alt: '바실리 칸딘스키의 구성 VIII (1923)',
      caption: '특정 사물을 닮게 그리지 않아도 원·선·색채의 리듬만으로 음악처럼 감정을 울릴 수 있다는 추상미술을 선언했어요.',
      credit: '바실리 칸딘스키(Wassily Kandinsky), 1923 · 구겐하임 미술관 · Public Domain',
    },
    AM_003: {
      id: 'AM_003', course: 'art_modern', kicker: '원화 보기 · 현대미술 3',
      title: '피트 몬드리안, 「빨강, 파랑, 노랑의 구성 II」',
      img: 'img/know/AM_003.jpg', alt: '피트 몬드리안의 빨강, 파랑, 노랑의 구성 II (1930)',
      caption: '수직·수평 검은 선과 삼원색·무채색만으로 군더더기를 모두 덜어낸 순수 조형 균형(신조형주의)을 완성했어요.',
      credit: '피트 몬드리안(Piet Mondrian), 1930 · Public Domain',
    },
    AM_004: {
      id: 'AM_004', course: 'art_modern', kicker: '원화 보기 · 현대미술 4',
      title: '마르셀 뒤샹, 「샘 (Fountain)」 (1917 사진)',
      img: 'img/know/AM_004.jpg', alt: '알프레드 스티글리츠가 촬영한 마르셀 뒤샹의 샘 (1917)',
      caption: '기성품 소변기에 서명해 전시장에 놓음으로써 “손재주가 아니라 작가의 선택과 개념이 예술을 만든다”는 질문을 던졌어요.',
      credit: 'Alfred Stieglitz 사진(1917, The Blind Man 수록) · Public Domain',
    },
  },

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

  /* ── 데이터 도식(12-13): 깊이 읽기의 visual_aid.svg_code ──────────────────────
     도식 팩(_DIAGRAMS)에 없는 글만 보여 준다(팩이 있으면 팩 우선). 초안 v2.1 규격대로 viewBox 0 0 360 200.
     <img src="data:image/svg+xml…">로 그린다 — 그림 안의 스크립트가 돌지 않고, 여러 편이 한 화면에 있어도
     SVG 안의 id(gradient·marker)가 서로 섞이지 않는다. 승격 때 scripts/knowledge/v21.js checkSvg가 한 번 더 걸렀다. */
  _dataVisualFind(item) {
    if (!item || typeof item !== 'object') return null;
    const va = item.deep?.visual_aid || item.feedData?.deep?.visual_aid || item.visual_aid || null;
    const svg = va && typeof va.svg_code === 'string' ? va.svg_code.trim() : '';
    if (!svg || svg.length > 80000 || !/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) return null;
    return { title: va.title || '', labels: Array.isArray(va.labels) ? va.labels.filter(x => typeof x === 'string' && x.trim()) : [], svg };
  },

  dataVisualHTML(item) {
    const v = this._dataVisualFind(item);
    if (!v) return '';
    const e = s => this._hmEsc(s);
    let svg = v.svg;
    if (!/^<svg[^>]*\sxmlns=/i.test(svg)) svg = svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');   // data URL 이미지는 xmlns가 있어야 그려짐
    const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const alt = [v.title, ...v.labels].filter(Boolean).join(' / ');
    return `<figure class="dg-card dg-data-card">
      <div class="dg-head"><span class="dg-kicker">한눈에 보는 원리</span></div>
      <div class="dg-stage dg-data-stage"><img class="dg-data-img" src="${e(src)}" alt="${e(alt || '원리 도식')}" width="360" height="200" loading="lazy" decoding="async"/></div>
      ${v.labels.length ? `<details class="dg-data-notes"><summary>그림 풀이 ${v.labels.length}가지</summary><ul>${v.labels.map(l => `<li>${e(l)}</li>`).join('')}</ul></details>` : ''}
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
    const ids = new Set();
    Object.values(this._DIAGRAMS).forEach(d => { if (d.course === courseId) ids.add(d.id); });
    Object.values(this._VISUALS).forEach(v => { if (v.course === courseId) ids.add(v.id); });
    return ids.size;
  },

  /* v2.1 인라인 visual_aid(수첩 SVG / 퍼블릭 도메인 이미지 / Lv.3 도식 생략) 렌더러 */
  _v21VisualAidHTML(item) {
    if (!item || typeof item !== 'object') return undefined;
    const dp = item.deep || null;
    const lvl = dp?.level || item.level || '';
    // Lv.3 워룸은 도식 영역 자체를 렌더링하지 않는다
    if (lvl === 'Lv.3') return '';
    const hasDeepVa = !!(dp && Object.prototype.hasOwnProperty.call(dp, 'visual_aid'));
    const hasItemVa = Object.prototype.hasOwnProperty.call(item, 'visual_aid');
    if (!hasDeepVa && !hasItemVa) return undefined;

    const va = hasDeepVa ? dp.visual_aid : item.visual_aid;
    // visual_aid === null 이면 도식 영역 비노출
    if (va === null) return '';
    if (typeof va !== 'object') return undefined;
    // 구형/무타입 visual_aid(type 미지정)는 dataVisualHTML 경로로 넘긴다 (팩 우선 규칙 호환)
    if (!va.type) return undefined;

    const e = s => this._hmEsc(s);
    const itemId = item.item_id || item.feedData?.item_id || item.id || '';

    if (va.type === 'public_domain_image') {
      // 실제 public/img/know/{ID}.jpg 파일이 존재할 때만 표시, 없으면 깔끔히 숨김
      if (va._exists !== true) return '';
      const imgSrc = va.img || String(va.target_path || `img/know/${itemId}.jpg`).replace(/^\/?public\//, '');
      return `<figure class="dg-card dg-photo-card is-v21-photo" data-dg-visual="${e(itemId)}">
        ${va.title ? `<div class="dg-head">
          <span class="dg-kicker">원화 · 사료 보기</span>
          <strong class="dg-title">${e(va.title)}</strong>
        </div>` : ''}
        <div class="dg-photo-frame">
          <img class="dg-photo-img" src="${e(imgSrc)}" alt="${e(va.title || itemId)}" loading="lazy" decoding="async" onerror="this.closest('figure')?.remove()"/>
        </div>
        ${va.caption ? `<figcaption class="dg-cap">${e(va.caption)}</figcaption>` : ''}
        ${va.source_note ? `<p class="dg-credit">${e(va.source_note)}</p>` : ''}
      </figure>`;
    }

    if (va.type === 'svg_diagram' && typeof va.svg_code === 'string') {
      const svg = va.svg_code.trim();
      if (!svg || svg.length > 80000 || !/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) return '';
      return `<figure class="dg-card dg-data-card is-v21-notebook" data-dg-v21="${e(itemId)}">
        ${va.title ? `<div class="dg-head">
          <span class="dg-kicker">수첩 원리 도식</span>
          <strong class="dg-title">${e(va.title)}</strong>
        </div>` : ''}
        <div class="dg-stage is-v21-svg">${svg}</div>
        ${va.description ? `<figcaption class="dg-cap">${e(va.description)}</figcaption>` : ''}
      </figure>`;
    }

    return '';
  },

  /* 본문/카드 안에 바로 삽입되는 수첩 시각 자료(v2.1 인라인 visual_aid 우선 + 구형 도식·원화 폴백) HTML */
  diagramHTML(item, opts = {}) {
    const v21 = this._v21VisualAidHTML(item);
    if (v21 !== undefined) return v21;
    const photoHtml = opts.noVisual ? '' : this.visualHTML(item);
    const d = this._diagramFind(item);
    if (!d) return photoHtml + (opts.noData ? '' : this.dataVisualHTML(item));   // 팩 도식이 없을 때만 데이터 도식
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
    card.classList.remove('is-mode-a', 'is-mode-b', 'is-mode-c', 'is-mode-d');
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

  /* 배우기 > 지식 지도 과정 줄의 '원리 도식 · 원화 보기' — 그 과정의 도식·원화 미리 보기 시트 */
  diagramPreview(courseId, activeId) {
    const map = new Map();
    Object.values(this._VISUALS).forEach(v => { if (!courseId || v.course === courseId) map.set(v.id, v); });
    Object.values(this._DIAGRAMS).forEach(d => { if (!courseId || d.course === courseId) map.set(d.id, d); });
    const list = Array.from(map.values());
    if (!list.length) return;
    const cur = list.find(d => d.id === activeId) || list[0];
    const e = s => this._hmEsc(s);
    const tabs = list.map(d => {
      const short = (d.title || d.id).split('—')[0].trim();
      const on = d.id === cur.id;
      return `<button type="button" class="dg-tab${on ? ' is-on' : ''}" data-dg-tab="${d.id}" aria-pressed="${on}" onclick="Mob.diagramPreviewSwitch('${d.id}')">${e(short)}</button>`;
    }).join('');
    this._dySheet(`
      <p class="ency-cover__kicker">수첩 시각 자료</p>
      <h3 class="dy-title">${e(this._diagramCourseTitle(courseId))}</h3>
      <p class="dy-next">글을 읽을 때 함께 펼쳐지는 원리 도식과 원화예요. 아래 항목을 눌러 살펴보세요.</p>
      <div class="dg-tabs" role="tablist" aria-label="시각 자료 고르기">${tabs}</div>
      <div id="dgPreviewSlot">${this.diagramHTML(cur.id)}</div>
    `, '원리 도식 · 원화');
  },

  diagramPreviewSwitch(diagId) {
    const slot = el('dgPreviewSlot');
    if (!slot || (!this._DIAGRAMS[diagId] && !this._VISUALS[diagId])) return;
    slot.innerHTML = this.diagramHTML(diagId);
    document.querySelectorAll('[data-dg-tab]').forEach(b => {
      const on = b.getAttribute('data-dg-tab') === diagId;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  },
});
