/* pack_science.js — 인체 · 생물 · 부엌과학 · 우주 · 뇌 · 소재 · 의학 · 기상 원리 도식 (30종) */
'use strict';
if (typeof Mob !== 'undefined' && Mob._DIAGRAMS) {
  Object.assign(Mob._DIAGRAMS, {
  "BI_001": {
    "id": "BI_001",
    "course": "science_body",
    "kicker": "움직이는 원리 도식 · 몸을 이해한 사람들",
    "title": "하비의 혈액 순환 — 피는 한 번 쓰고 사라지지 않고 돈다",
    "modes": [
      {
        "id": "a",
        "label": "하비의 순환 (1628)",
        "caption": "심장이 동맥으로 밀어낸 피는 모세혈관을 거쳐 정맥으로 돌아와요. 정맥 속 판막이 역류를 막아 한 방향으로 계속 돌아요."
      },
      {
        "id": "b",
        "label": "갈레노스 학설 (과거)",
        "caption": "간이 음식으로 피를 새로 만들어 온몸에서 소모된다고 믿었어요. 하지만 심장 박출량을 계산하면 1시간에 몸무게보다 많아 모순이 드러나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bi_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"하비의 혈액 순환과 갈레노스 소모 학설 비교 도식\"><defs><pattern id=\"dgG_BI_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BI_001)\"/><g class=\"dg-mode-only-a\"><path d=\"M92,76 C126,38 228,38 258,76\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M92,76 C126,38 228,38 258,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M258,124 C228,162 126,162 92,124\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M258,124 C228,162 126,162 92,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"36\" y=\"68\" width=\"58\" height=\"64\" rx=\"12\" class=\"dg-box\"/><circle cx=\"65\" cy=\"100\" r=\"16\" class=\"dg-heat-ring\"/><text x=\"65\" y=\"97\" text-anchor=\"middle\" class=\"dg-lbl\">심장</text><text x=\"65\" y=\"111\" text-anchor=\"middle\" class=\"dg-sub\">펌프</text><rect x=\"246\" y=\"72\" width=\"62\" height=\"56\" rx=\"10\" class=\"dg-box\"/><line x1=\"256\" y1=\"88\" x2=\"298\" y2=\"88\" class=\"dg-ink-thin\"/><line x1=\"256\" y1=\"100\" x2=\"298\" y2=\"100\" class=\"dg-ink-thin\"/><line x1=\"256\" y1=\"112\" x2=\"298\" y2=\"112\" class=\"dg-ink-thin\"/><text x=\"277\" y=\"142\" text-anchor=\"middle\" class=\"dg-sub\">모세혈관</text><polyline points=\"204,148 194,155 204,162\" fill=\"none\" class=\"dg-ink\"/><polyline points=\"154,148 144,155 154,162\" fill=\"none\" class=\"dg-ink\"/><text x=\"175\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">동맥 (심장 → 온몸)</text><text x=\"175\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">정맥 판막 (역류 차단 · 귀환)</text></g><g class=\"dg-mode-only-b\"><rect x=\"32\" y=\"68\" width=\"68\" height=\"60\" rx=\"10\" class=\"dg-hl-fill\"/><text x=\"66\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">간(Liver)</text><text x=\"66\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">피 새로 생성?</text><path d=\"M104,84 L224,62\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M104,84 L224,62\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M104,100 L224,100\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M104,100 L224,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M104,116 L224,136\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M104,116 L224,136\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"228\" y=\"48\" width=\"82\" height=\"98\" rx=\"8\" class=\"dg-box\"/><line x1=\"254\" y1=\"76\" x2=\"284\" y2=\"106\" class=\"dg-crack\"/><line x1=\"284\" y1=\"76\" x2=\"254\" y2=\"106\" class=\"dg-crack\"/><text x=\"269\" y=\"128\" text-anchor=\"middle\" class=\"dg-lbl\">쓰여 소멸?</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">일방 소모 모델의 모순</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">1시간 박출량 &gt; 체중 (매일 생성 불가!)</text></g></svg>"
  },
  "BI_003": {
    "id": "BI_003",
    "course": "science_body",
    "kicker": "움직이는 원리 도식 · 몸을 이해한 사람들",
    "title": "제너의 우두 — 약한 훈련으로 진짜 병을 막는 면역 기억",
    "modes": [
      {
        "id": "a",
        "label": "1단계: 우두 접종",
        "caption": "위험이 적은 우두(약한 항원)를 먼저 만나면, 면역세포가 이를 익혀 맞춤형 항체와 '기억세포'를 미리 만들어 둬요."
      },
      {
        "id": "b",
        "label": "2단계: 천연두 방어",
        "caption": "나중에 무서운 천연두 바이러스가 들어와도 대기하던 기억세포가 즉각 항체를 쏟아내 병에 걸리기 전에 막아내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bi_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"제너의 우두 접종과 기억세포 기반 천연두 면역 방어 원리\"><defs><pattern id=\"dgG_BI_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BI_003)\"/><g class=\"dg-mode-only-a\"><circle cx=\"58\" cy=\"96\" r=\"20\" class=\"dg-cold-zone\"/><circle cx=\"58\" cy=\"96\" r=\"10\" class=\"dg-pol-m\"/><text x=\"58\" y=\"134\" text-anchor=\"middle\" class=\"dg-lbl\">우두 (약함)</text><text x=\"58\" y=\"147\" text-anchor=\"middle\" class=\"dg-sub\">모의 훈련</text><path d=\"M82,96 L136,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"140\" y=\"64\" width=\"68\" height=\"64\" rx=\"14\" class=\"dg-box\"/><circle cx=\"174\" cy=\"96\" r=\"22\" class=\"dg-heat-ring\"/><text x=\"174\" y=\"93\" text-anchor=\"middle\" class=\"dg-lbl\">면역세포</text><text x=\"174\" y=\"107\" text-anchor=\"middle\" class=\"dg-sub\">항원 학습</text><path d=\"M212,96 L252,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"254\" y=\"68\" width=\"62\" height=\"56\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"285\" y=\"93\" text-anchor=\"middle\" class=\"dg-lbl\">기억세포</text><text x=\"285\" y=\"107\" text-anchor=\"middle\" class=\"dg-sub\">설계 저장</text><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-blue\">1차 접종: 가볍게 앓고 방어법 학습</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">천연두와 닮은 우두로 안전한 면역 기억 완성</text></g><g class=\"dg-mode-only-b\"><circle cx=\"58\" cy=\"96\" r=\"18\" class=\"dg-pol-p\"/><line x1=\"58\" y1=\"72\" x2=\"58\" y2=\"78\" class=\"dg-ink\"/><line x1=\"58\" y1=\"114\" x2=\"58\" y2=\"120\" class=\"dg-ink\"/><line x1=\"34\" y1=\"96\" x2=\"40\" y2=\"96\" class=\"dg-ink\"/><line x1=\"76\" y1=\"96\" x2=\"82\" y2=\"96\" class=\"dg-ink\"/><text x=\"58\" y=\"136\" text-anchor=\"middle\" class=\"dg-lbl\">천연두 침입</text><path d=\"M246,74 L90,82\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M246,96 L90,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M246,118 L90,110\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M114,74 L106,82 L114,90 M106,82 L96,82\" fill=\"none\" class=\"dg-ink\"/><path d=\"M114,102 L106,110 L114,118 M106,110 L96,110\" fill=\"none\" class=\"dg-ink\"/><rect x=\"248\" y=\"64\" width=\"68\" height=\"64\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"282\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">기억세포</text><text x=\"282\" y=\"107\" text-anchor=\"middle\" class=\"dg-sub\">즉각 출동!</text><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">2차 침입: 항체 대량 발사로 즉시 무력화</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">발병 전 초고속 차단 (면역 방패)</text></g></svg>"
  },
  "BI_009": {
    "id": "BI_009",
    "course": "science_body",
    "kicker": "움직이는 원리 도식 · 몸을 이해한 사람들",
    "title": "DNA 이중나선 — 짝이 정해진 사다리와 복제 원리",
    "modes": [
      {
        "id": "a",
        "label": "이중나선 염기쌍",
        "caption": "두 가닥이 꼬인 사다리 모양에서 A는 T와, G는 C와만 짝을 이뤄요. 한쪽만 알아도 반대쪽 서열이 저절로 정해져요."
      },
      {
        "id": "b",
        "label": "두 가닥 분리·복제",
        "caption": "지퍼처럼 두 가닥이 갈라지면 각 가닥을 본떠 짝 맞는 새 염기가 달라붙어, 똑같은 DNA 두 벌이 만들어져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bi_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"DNA 이중나선 상보적 염기쌍 구조와 반보존적 복제 도식\"><defs><pattern id=\"dgG_BI_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BI_009)\"/><g class=\"dg-mode-only-a\"><path d=\"M36,70 Q80,38 124,70 T212,70 T300,70\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M36,70 Q80,38 124,70 T212,70 T300,70\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M36,120 Q80,152 124,120 T212,120 T300,120\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M36,120 Q80,152 124,120 T212,120 T300,120\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"78\" y1=\"55\" x2=\"78\" y2=\"135\" class=\"dg-ink\"/><line x1=\"168\" y1=\"86\" x2=\"168\" y2=\"104\" class=\"dg-ink\"/><line x1=\"256\" y1=\"55\" x2=\"256\" y2=\"135\" class=\"dg-ink\"/><circle cx=\"78\" cy=\"74\" r=\"10\" class=\"dg-pol-m\"/><text x=\"78\" y=\"77\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><circle cx=\"78\" cy=\"116\" r=\"10\" class=\"dg-pol-p\"/><text x=\"78\" y=\"119\" text-anchor=\"middle\" class=\"dg-pol-t\">T</text><circle cx=\"168\" cy=\"74\" r=\"10\" class=\"dg-pol-p\"/><text x=\"168\" y=\"77\" text-anchor=\"middle\" class=\"dg-pol-t\">G</text><circle cx=\"168\" cy=\"116\" r=\"10\" class=\"dg-pol-m\"/><text x=\"168\" y=\"119\" text-anchor=\"middle\" class=\"dg-pol-t\">C</text><circle cx=\"256\" cy=\"74\" r=\"10\" class=\"dg-pol-m\"/><text x=\"256\" y=\"77\" text-anchor=\"middle\" class=\"dg-pol-t\">T</text><circle cx=\"256\" cy=\"116\" r=\"10\" class=\"dg-pol-p\"/><text x=\"256\" y=\"119\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">상보적 염기쌍 (A↔T, G↔C)</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-lbl\">한 가닥이 반대 가닥의 정확한 설계도</text></g><g class=\"dg-mode-only-b\"><path d=\"M30,86 L124,86 C148,86 156,56 184,56 L306,56\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M30,104 L124,104 C148,104 156,134 184,134 L306,134\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M184,74 L306,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M184,116 L306,116\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"62\" y1=\"86\" x2=\"62\" y2=\"104\" class=\"dg-ink\"/><line x1=\"94\" y1=\"86\" x2=\"94\" y2=\"104\" class=\"dg-ink\"/><line x1=\"214\" y1=\"56\" x2=\"214\" y2=\"74\" class=\"dg-ink-thin\"/><line x1=\"248\" y1=\"56\" x2=\"248\" y2=\"74\" class=\"dg-ink-thin\"/><line x1=\"282\" y1=\"56\" x2=\"282\" y2=\"74\" class=\"dg-ink-thin\"/><line x1=\"214\" y1=\"116\" x2=\"214\" y2=\"134\" class=\"dg-ink-thin\"/><line x1=\"248\" y1=\"116\" x2=\"248\" y2=\"134\" class=\"dg-ink-thin\"/><line x1=\"282\" y1=\"116\" x2=\"282\" y2=\"134\" class=\"dg-ink-thin\"/><text x=\"78\" y=\"72\" text-anchor=\"middle\" class=\"dg-sub\">원본 이중나선</text><text x=\"248\" y=\"44\" text-anchor=\"middle\" class=\"dg-tag-blue\">원본1 + 새 가닥 → DNA #1</text><text x=\"248\" y=\"154\" text-anchor=\"middle\" class=\"dg-tag-warm\">원본2 + 새 가닥 → DNA #2</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">지퍼처럼 열려 동일한 유전정보 2벌 복제</text></g></svg>"
  },
  "BI_010": {
    "id": "BI_010",
    "course": "science_body",
    "kicker": "움직이는 원리 도식 · 몸을 이해한 사람들",
    "title": "mRNA 백신 — 염증 경보를 피하는 재료 치환의 비밀",
    "modes": [
      {
        "id": "a",
        "label": "일반 mRNA (염증)",
        "caption": "외부에서 합성한 일반 mRNA를 그대로 넣으면 세포의 감시 센서가 침입자로 오인해 거센 염증을 일으키며 파괴해요."
      },
      {
        "id": "b",
        "label": "변형 mRNA (2005)",
        "caption": "mRNA의 재료(염기) 하나를 살짝 바꾸자 감시 센서를 무사히 통과해, 리보솜이 안전하게 항원 단백질을 만들어 냈어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bi_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일반 mRNA의 염증 반응과 변형 mRNA의 단백질 합성 통과 원리\"><defs><pattern id=\"dgG_BI_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BI_010)\"/><rect x=\"102\" y=\"38\" width=\"214\" height=\"124\" rx=\"16\" class=\"dg-box\"/><text x=\"296\" y=\"54\" text-anchor=\"end\" class=\"dg-sub\">인체 세포</text><g class=\"dg-mode-only-a\"><path d=\"M24,100 Q48,88 72,100 T124,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"58\" y=\"82\" text-anchor=\"middle\" class=\"dg-lbl\">일반 mRNA</text><rect x=\"134\" y=\"74\" width=\"68\" height=\"52\" rx=\"8\" class=\"dg-hl-fill\"/><circle cx=\"168\" cy=\"100\" r=\"24\" class=\"dg-heat-ring\"/><text x=\"168\" y=\"97\" text-anchor=\"middle\" class=\"dg-lbl\">감시 센서</text><text x=\"168\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-warm\">염증 경보!</text><path d=\"M212,84 L232,114 M232,84 L212,114\" class=\"dg-crack\"/><text x=\"266\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">단백질 합성</text><text x=\"266\" y=\"111\" text-anchor=\"middle\" class=\"dg-sub\">중단·파괴</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">과거 한계: 세포가 외부 공격으로 오인</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">거센 염증 반응 때문에 약·백신 적용 실패</text></g><g class=\"dg-mode-only-b\"><circle cx=\"48\" cy=\"100\" r=\"18\" class=\"dg-cold-zone\"/><text x=\"48\" y=\"132\" text-anchor=\"middle\" class=\"dg-lbl\">변형 mRNA</text><text x=\"48\" y=\"145\" text-anchor=\"middle\" class=\"dg-sub\">지질막 보호</text><path d=\"M68,100 L190,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"122\" y=\"60\" width=\"54\" height=\"26\" rx=\"6\" class=\"dg-box\"/><text x=\"149\" y=\"76\" text-anchor=\"middle\" class=\"dg-sub\">센서 통과</text><g transform=\"translate(216,100)\"><circle cx=\"0\" cy=\"0\" r=\"20\" class=\"dg-hl-fill\"/><g class=\"dg-spin-slow\"><line x1=\"-11\" y1=\"0\" x2=\"11\" y2=\"0\" class=\"dg-ink-thin\"/><line x1=\"0\" y1=\"-11\" x2=\"0\" y2=\"11\" class=\"dg-ink-thin\"/></g></g><text x=\"216\" y=\"135\" text-anchor=\"middle\" class=\"dg-lbl\">리보솜</text><path d=\"M240,100 L294,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"294\" cy=\"86\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"298\" cy=\"104\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"284\" cy=\"114\" r=\"6\" class=\"dg-pol-p\"/><text x=\"286\" y=\"135\" text-anchor=\"middle\" class=\"dg-tag-blue\">항원 완성</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">재료 1개 치환: 염증 없이 설계도 전달</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">세포가 직접 항원 제조 → 항체 훈련</text></g></svg>"
  },
  "BD_002": {
    "id": "BD_002",
    "course": "bio_daily",
    "kicker": "움직이는 원리 도식 · 내 몸의 하루",
    "title": "카페인과 각성 — 잠을 없애는 게 아니라 미루는 열쇠",
    "modes": [
      {
        "id": "a",
        "label": "커피 마신 직후",
        "caption": "카페인이 아데노신 수용체 자리를 대신 막아 졸음 신호를 차단해요. 그동안에도 아데노신은 사라지지 않고 뒤에서 계속 쌓여요."
      },
      {
        "id": "b",
        "label": "카페인 분해 후",
        "caption": "시간이 지나 카페인이 빠져나가면 쌓여 있던 아데노신이 수용체에 한꺼번에 결합해 더 무거운 졸음이 몰려와요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bd_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"카페인의 아데노신 수용체 차단과 분해 후 졸음 반동 원리\"><defs><pattern id=\"dgG_BD_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BD_002)\"/><path d=\"M28,126 L88,126 L88,108 L112,108 L112,126 L158,126 L158,108 L182,108 L182,126 L228,126 L228,108 L252,108 L252,126 L312,126 L312,162 L28,162 Z\" class=\"dg-box\"/><text x=\"170\" y=\"148\" text-anchor=\"middle\" class=\"dg-lbl dg-lbl-a\">신경세포 (졸음 신호 OFF · 각성 유지)</text><text x=\"170\" y=\"148\" text-anchor=\"middle\" class=\"dg-tag-warm dg-lbl-b\">신경세포 (졸음 신호 폭주!)</text><g class=\"dg-mode-only-a\"><rect x=\"91\" y=\"96\" width=\"18\" height=\"26\" rx=\"4\" class=\"dg-hl-fill\"/><rect x=\"161\" y=\"96\" width=\"18\" height=\"26\" rx=\"4\" class=\"dg-hl-fill\"/><rect x=\"231\" y=\"96\" width=\"18\" height=\"26\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"113\" text-anchor=\"middle\" class=\"dg-sub\">카페인</text><circle cx=\"74\" cy=\"68\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"116\" cy=\"58\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"154\" cy=\"66\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"196\" cy=\"56\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"244\" cy=\"64\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"274\" cy=\"72\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"136\" cy=\"78\" r=\"4\" class=\"dg-bub dg-bub--1\"/><circle cx=\"214\" cy=\"78\" r=\"4\" class=\"dg-bub dg-bub--2\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">카페인이 수용체 점령 · 아데노신 대기 축적</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">가짜 열쇠로 수용체를 막아 둔 상태</text></g><g class=\"dg-mode-only-b\"><path d=\"M98,64 L100,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M168,64 L170,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M238,64 L240,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"100\" cy=\"112\" r=\"8\" class=\"dg-pol-p\"/><circle cx=\"170\" cy=\"112\" r=\"8\" class=\"dg-pol-p\"/><circle cx=\"240\" cy=\"112\" r=\"8\" class=\"dg-pol-p\"/><circle cx=\"100\" cy=\"72\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"170\" cy=\"72\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"240\" cy=\"72\" r=\"6\" class=\"dg-pol-p\"/><path d=\"M272,56 L312,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"292\" y=\"68\" text-anchor=\"middle\" class=\"dg-sub\">카페인 이탈</text><text x=\"170\" y=\"22\" text-anchor=\"middle\" class=\"dg-tag-warm\">쌓인 아데노신 일제 결합 → 졸음 몰려옴</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">미뤄 둔 피로가 한꺼번에 쏟아지는 오후 반동</text></g></svg>"
  },
  "BD_003": {
    "id": "BD_003",
    "course": "bio_daily",
    "kicker": "움직이는 원리 도식 · 내 몸의 하루",
    "title": "식곤증 — 오후 2시 각성 골짜기와 혈당 급등의 겹침",
    "modes": [
      {
        "id": "a",
        "label": "기본 하루 리듬",
        "caption": "아침부터 수면 압력이 쌓이는 사이, 생체시계의 각성 신호가 이른 오후에 잠시 처지면서 점심을 안 먹어도 살짝 졸린 골짜기가 생겨요."
      },
      {
        "id": "b",
        "label": "고탄수 점심 직후",
        "caption": "탄수화물 식사로 혈당이 급격히 오르면 깨어 있게 돕는 뇌의 오렉신 신경이 억제돼 오후 골짜기가 훨씬 깊어져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bd_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"오후 2시 각성 골짜기와 고탄수 점심 후 혈당·오렉신 억제 비교 그래프\"><defs><pattern id=\"dgG_BD_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BD_003)\"/><line x1=\"46\" y1=\"38\" x2=\"46\" y2=\"154\" class=\"dg-ink\"/><line x1=\"46\" y1=\"154\" x2=\"306\" y2=\"154\" class=\"dg-ink\"/><text x=\"68\" y=\"168\" text-anchor=\"middle\" class=\"dg-sub\">아침 8시</text><text x=\"176\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">오후 2시</text><text x=\"286\" y=\"168\" text-anchor=\"middle\" class=\"dg-sub\">저녁 8시</text><line x1=\"176\" y1=\"42\" x2=\"176\" y2=\"154\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><g class=\"dg-mode-only-a\"><path d=\"M52,136 L298,60\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M52,136 L298,60\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M52,82 C104,70 138,108 176,108 C216,108 246,56 298,52\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M52,82 C104,70 138,108 176,108 C216,108 246,56 298,52\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"176\" cy=\"108\" r=\"12\" class=\"dg-heat-ring\"/><text x=\"92\" y=\"64\" text-anchor=\"middle\" class=\"dg-tag-blue\">각성 리듬</text><text x=\"252\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">수면 압력↑</text><text x=\"176\" y=\"130\" text-anchor=\"middle\" class=\"dg-lbl\">작은 각성 골짜기</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">공복이어도 찾아오는 생체시계 틈새</text></g><g class=\"dg-mode-only-b\"><path d=\"M52,140 L122,138 C144,136 156,50 176,48 C196,48 214,132 298,136\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M52,140 L122,138 C144,136 156,50 176,48 C196,48 214,132 298,136\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M52,80 C104,74 138,138 176,144 C216,146 248,72 298,62\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M52,80 C104,74 138,138 176,144 C216,146 248,72 298,62\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"176\" y=\"42\" text-anchor=\"middle\" class=\"dg-tag-warm\">혈당 급등!</text><text x=\"246\" y=\"118\" text-anchor=\"middle\" class=\"dg-tag-blue\">오렉신 억제↓</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">고탄수 식사 → 깊은 식곤증 골짜기</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">혈당 스파이크가 각성 신경을 눌러 졸음 증폭</text></g></svg>"
  },
  "BD_008": {
    "id": "BD_008",
    "course": "bio_daily",
    "kicker": "움직이는 원리 도식 · 내 몸의 하루",
    "title": "귀 먹먹함 — 고막을 미는 기압 차이와 이관 열기",
    "modes": [
      {
        "id": "a",
        "label": "착륙 중 (먹먹함)",
        "caption": "비행기가 내려올수록 바깥 기압이 높아져요. 닫혀 있는 중이보다 바깥 공기가 세게 밀어 고막이 안으로 팽팽하게 휘어요."
      },
      {
        "id": "b",
        "label": "침 삼킴·하품 (해소)",
        "caption": "침을 삼키거나 하품하면 목과 귀를 잇는 이관이 잠깐 열려요. 공기가 중이로 들어가 안팎 기압이 같아지며 먹먹함이 풀려요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bd_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"비행기 착륙 시 고막 압력차와 이관 개방 압력 평형 원리\"><defs><pattern id=\"dgG_BD_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BD_008)\"/><rect x=\"30\" y=\"52\" width=\"126\" height=\"70\" rx=\"8\" class=\"dg-box\"/><rect x=\"172\" y=\"46\" width=\"136\" height=\"82\" rx=\"12\" class=\"dg-cold-zone\"/><text x=\"82\" y=\"44\" text-anchor=\"middle\" class=\"dg-lbl\">바깥 귓길</text><text x=\"242\" y=\"40\" text-anchor=\"middle\" class=\"dg-lbl\">중이 (귀 안 공기방)</text><g class=\"dg-mode-only-a\"><path d=\"M44,72 L144,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M44,88 L148,88\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M44,104 L144,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M162,52 Q186,87 162,122\" fill=\"none\" class=\"dg-crack\"/><text x=\"86\" y=\"140\" text-anchor=\"middle\" class=\"dg-tag-warm\">바깥 기압↑</text><text x=\"242\" y=\"92\" text-anchor=\"middle\" class=\"dg-tag-blue\">중이 기압↓</text><line x1=\"210\" y1=\"128\" x2=\"198\" y2=\"164\" class=\"dg-ink\"/><line x1=\"214\" y1=\"128\" x2=\"202\" y2=\"164\" class=\"dg-ink\"/><text x=\"258\" y=\"154\" text-anchor=\"middle\" class=\"dg-sub\">이관 닫힘</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">고막이 안으로 휘어져 먹먹함·통증</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">바깥 공기 압력 &gt; 중이 내부 압력</text></g><g class=\"dg-mode-only-b\"><line x1=\"164\" y1=\"52\" x2=\"164\" y2=\"122\" class=\"dg-ink\"/><path d=\"M196,172 L214,122\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M196,172 L214,122\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M224,108 L266,86\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"92\" y=\"90\" text-anchor=\"middle\" class=\"dg-lbl\">압력 같음</text><text x=\"246\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-blue\">공기 유입!</text><text x=\"166\" y=\"140\" text-anchor=\"middle\" class=\"dg-tag-blue\">고막 평평</text><text x=\"264\" y=\"156\" text-anchor=\"middle\" class=\"dg-lbl\">이관 열림</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">목 쪽 이관이 열리며 안팎 기압 평형</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-sub\">고막 긴장이 풀려 소리가 다시 또렷해짐</text></g></svg>"
  },
  "BD_010": {
    "id": "BD_010",
    "course": "bio_daily",
    "kicker": "움직이는 원리 도식 · 내 몸의 하루",
    "title": "멜라토닌과 밤빛 — 청색광이 밤 시계를 속이는 경로",
    "modes": [
      {
        "id": "a",
        "label": "어두운 밤 (정상)",
        "caption": "어두워지면 망막의 빛 감지 세포가 조용해지고, 뇌 속 큰 시계가 송과선에 지시해 수면 호르몬 멜라토닌이 넉넉히 나와요."
      },
      {
        "id": "b",
        "label": "밤 스마트폰 청색광",
        "caption": "스마트폰의 파란빛이 망막 멜라놉신을 강하게 자극하면 뇌가 지금을 낮으로 착각해 멜라토닌 분비를 멈춰 버려요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-bd_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"어두운 밤의 멜라토닌 분비와 스마트폰 청색광에 의한 분비 억제 경로\"><defs><pattern id=\"dgG_BD_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BD_010)\"/><circle cx=\"106\" cy=\"96\" r=\"20\" class=\"dg-box\"/><circle cx=\"112\" cy=\"96\" r=\"7\" class=\"dg-pol-m\"/><text x=\"106\" y=\"132\" text-anchor=\"middle\" class=\"dg-lbl\">망막</text><rect x=\"162\" y=\"68\" width=\"58\" height=\"56\" rx=\"10\" class=\"dg-box\"/><text x=\"191\" y=\"93\" text-anchor=\"middle\" class=\"dg-lbl\">뇌 시계</text><text x=\"191\" y=\"107\" text-anchor=\"middle\" class=\"dg-sub\">낮·밤 판단</text><circle cx=\"276\" cy=\"96\" r=\"22\" class=\"dg-hl-fill\"/><text x=\"276\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">송과선</text><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"72\" width=\"44\" height=\"48\" rx=\"8\" class=\"dg-cold-zone\"/><text x=\"46\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">어둠</text><path d=\"M128,96 L160,96\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M222,96 L252,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"266\" cy=\"62\" r=\"4\" class=\"dg-bub dg-bub--1\"/><circle cx=\"282\" cy=\"56\" r=\"5\" class=\"dg-bub dg-bub--2\"/><circle cx=\"296\" cy=\"66\" r=\"4\" class=\"dg-bub dg-bub--3\"/><text x=\"276\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-blue\">멜라토닌 분비↑</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">빛 없음 → 밤 신호 전달 → 숙면 준비</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">어두운 환경에서 자연스럽게 잠이 찾아옴</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"68\" width=\"34\" height=\"56\" rx=\"5\" class=\"dg-box\"/><rect x=\"29\" y=\"75\" width=\"24\" height=\"38\" rx=\"2\" class=\"dg-pot-water\"/><text x=\"41\" y=\"138\" text-anchor=\"middle\" class=\"dg-lbl\">스마트폰</text><path d=\"M60,86 Q72,78 84,86\" fill=\"none\" class=\"dg-wave\"/><path d=\"M60,104 Q72,96 84,104\" fill=\"none\" class=\"dg-wave dg-wave--2\"/><path d=\"M128,96 L160,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M222,96 L252,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"264\" y1=\"84\" x2=\"288\" y2=\"108\" class=\"dg-crack\"/><line x1=\"288\" y1=\"84\" x2=\"264\" y2=\"108\" class=\"dg-crack\"/><text x=\"276\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">분비 중단!</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">청색광 감지 → 뇌가 '낮'으로 착각</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">멜라토닌 억제되어 잠이 달아남</text></g></svg>"
  },
  "HM_004": {
    "id": "HM_004",
    "course": "sci_home",
    "kicker": "움직이는 원리 도식 · 부엌과 집 안의 과학",
    "title": "마이야르 반응 — 100도 삶기 vs 140도 굽기의 갈색 마법",
    "modes": [
      {
        "id": "a",
        "label": "100℃ 삶기 (수육)",
        "caption": "물이 끓는 동안 고기 겉면 온도가 100도에 묶여 있어요. 아미노산과 당이 본격 반응하지 못해 겉이 희끄무레해요."
      },
      {
        "id": "b",
        "label": "140℃+ 굽기 (바삭)",
        "caption": "겉면 물기가 날아가 140도를 넘기면 아미노산과 당이 빠르게 결합해 갈색 껍질과 수백 가지 고소한 향을 뿜어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-hm_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"100도 삶기와 140도 이상 굽기에서의 마이야르 반응 비교 도식\"><defs><pattern id=\"dgG_HM_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_HM_004)\"/><g class=\"dg-mode-only-a\"><rect x=\"58\" y=\"68\" width=\"224\" height=\"82\" rx=\"10\" class=\"dg-box\"/><rect x=\"64\" y=\"84\" width=\"212\" height=\"60\" rx=\"6\" class=\"dg-pot-water\"/><rect x=\"108\" y=\"96\" width=\"124\" height=\"36\" rx=\"10\" class=\"dg-box\"/><circle cx=\"138\" cy=\"114\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"202\" cy=\"114\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"92\" cy=\"126\" r=\"4\" class=\"dg-bub dg-bub--1\"/><circle cx=\"248\" cy=\"124\" r=\"4\" class=\"dg-bub dg-bub--2\"/><circle cx=\"170\" cy=\"82\" r=\"4\" class=\"dg-bub dg-bub--3\"/><text x=\"170\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">분리 상태</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">100℃ 물속: 아미노산 + 당 반응 정지</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">물기가 온도를 100℃에 고정 → 희끄무레</text></g><g class=\"dg-mode-only-b\"><path d=\"M48,144 L292,144 L282,156 L58,156 Z\" class=\"dg-box\"/><line x1=\"74\" y1=\"148\" x2=\"266\" y2=\"148\" class=\"dg-flow dg-flow--hot\"/><rect x=\"102\" y=\"92\" width=\"136\" height=\"46\" rx=\"12\" class=\"dg-hl-fill\"/><path d=\"M134,115 L206,115\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"138\" cy=\"115\" r=\"8\" class=\"dg-pol-m\"/><text x=\"138\" y=\"118\" text-anchor=\"middle\" class=\"dg-pol-t\">아</text><circle cx=\"202\" cy=\"115\" r=\"8\" class=\"dg-pol-p\"/><text x=\"202\" y=\"118\" text-anchor=\"middle\" class=\"dg-pol-t\">당</text><path d=\"M124,84 Q118,68 126,54\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M170,84 Q164,66 172,50\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M216,84 Q210,68 218,54\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">140~165℃ 굽기: 마이야르 반응 폭발!</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">갈색 색소 + 수백 가지 고소한 향 방출</text></g></svg>"
  },
  "HM_005": {
    "id": "HM_005",
    "course": "sci_home",
    "kicker": "움직이는 원리 도식 · 부엌과 집 안의 과학",
    "title": "비누와 계면활성제 — 기름을 감싸 씻어내는 미셀 공",
    "modes": [
      {
        "id": "a",
        "label": "물만 부을 때",
        "caption": "물 분자끼리 끌어당기는 힘이 강해 기름을 밀어내요. 그래서 물을 아무리 부어도 기름때가 그릇에 그대로 붙어 있어요."
      },
      {
        "id": "b",
        "label": "비누 투입 (미셀)",
        "caption": "비누 분자의 기름 좋아하는 꼬리가 기름에 꽂히고 물 좋아하는 머리가 겉을 감싸 '미셀' 공을 만들어 물과 함께 씻겨 나가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-hm_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"물과 기름의 반발과 비누 계면활성제의 미셀 형성 세정 원리\"><defs><pattern id=\"dgG_HM_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_HM_005)\"/><rect x=\"28\" y=\"152\" width=\"284\" height=\"14\" rx=\"4\" class=\"dg-box\"/><text x=\"296\" y=\"182\" text-anchor=\"end\" class=\"dg-sub\">프라이팬 표면</text><g class=\"dg-mode-only-a\"><path d=\"M114,152 C116,118 224,118 226,152 Z\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">기름때</text><path d=\"M36,74 C96,74 114,96 170,96 C226,96 244,74 304,74\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M36,74 C96,74 114,96 170,96 C226,96 244,74 304,74\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M36,52 L304,52\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">물과 기름 반발 → 기름 위를 그냥 통과</text><text x=\"122\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">물에 씻기지 않고 미끈거림</text></g><g class=\"dg-mode-only-b\"><path d=\"M36,92 L116,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M224,92 L306,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><g transform=\"translate(170,92)\"><g class=\"dg-spin-slow\"><circle cx=\"0\" cy=\"0\" r=\"20\" class=\"dg-hl-fill\"/><line x1=\"0\" y1=\"-20\" x2=\"0\" y2=\"-33\" class=\"dg-ink\"/><circle cx=\"0\" cy=\"-36\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"0\" y1=\"20\" x2=\"0\" y2=\"33\" class=\"dg-ink\"/><circle cx=\"0\" cy=\"36\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"-20\" y1=\"0\" x2=\"-33\" y2=\"0\" class=\"dg-ink\"/><circle cx=\"-36\" cy=\"0\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"20\" y1=\"0\" x2=\"33\" y2=\"0\" class=\"dg-ink\"/><circle cx=\"36\" cy=\"0\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"-14\" y1=\"-14\" x2=\"-24\" y2=\"-24\" class=\"dg-ink\"/><circle cx=\"-26\" cy=\"-26\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"14\" y1=\"-14\" x2=\"24\" y2=\"-24\" class=\"dg-ink\"/><circle cx=\"26\" cy=\"-26\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"-14\" y1=\"14\" x2=\"-24\" y2=\"24\" class=\"dg-ink\"/><circle cx=\"-26\" cy=\"26\" r=\"5.5\" class=\"dg-pol-m\"/><line x1=\"14\" y1=\"14\" x2=\"24\" y2=\"24\" class=\"dg-ink\"/><circle cx=\"26\" cy=\"26\" r=\"5.5\" class=\"dg-pol-m\"/></g><text x=\"0\" y=\"4\" text-anchor=\"middle\" class=\"dg-lbl\">기름</text></g><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">미셀 형성: 꼬리는 기름에 · 머리는 물에</text><text x=\"116\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">기름을 띄워 물과 함께 배출</text></g></svg>"
  },
  "HM_006": {
    "id": "HM_006",
    "course": "sci_home",
    "kicker": "움직이는 원리 도식 · 부엌과 집 안의 과학",
    "title": "얼음의 밀도 — 얼음이 물 위에 뜨는 육각형 빈틈",
    "modes": [
      {
        "id": "a",
        "label": "4℃ 액체 물 (조밀)",
        "caption": "액체 상태의 물 분자는 서로 바짝 뒤섞여 빈틈이 거의 없어요. 특히 4도일 때 밀도가 가장 커서 호수 바닥으로 가라앉아요."
      },
      {
        "id": "b",
        "label": "0℃ 얼음 (육각 격자)",
        "caption": "물이 얼면 수소 결합이 정해진 각도로 손을 맞잡아 빈 공간이 큰 육각형 틀을 짜요. 부피가 9% 커져 가벼워지므로 물 위에 떠요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-hm_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"4도 액체 물의 조밀한 분자 배열과 0도 얼음의 육각형 수소결합 격자 비교\"><defs><pattern id=\"dgG_HM_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_HM_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"48\" y=\"46\" width=\"132\" height=\"110\" rx=\"10\" class=\"dg-pot-water\"/><rect x=\"48\" y=\"46\" width=\"132\" height=\"110\" rx=\"10\" fill=\"none\" class=\"dg-ink\"/><circle cx=\"78\" cy=\"82\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"100\" cy=\"78\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"124\" cy=\"84\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"148\" cy=\"80\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"86\" cy=\"104\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"112\" cy=\"102\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"136\" cy=\"106\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"96\" cy=\"128\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"122\" cy=\"126\" r=\"9\" class=\"dg-pol-m\"/><circle cx=\"146\" cy=\"130\" r=\"9\" class=\"dg-pol-m\"/><path d=\"M70,144 L158,144\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"202\" y=\"58\" width=\"106\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"255\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-blue\">4℃ 물</text><text x=\"255\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">밀도 1.00 (최대)</text><text x=\"255\" y=\"124\" text-anchor=\"middle\" class=\"dg-sub\">무거워 아래로 가라앉음</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">분자들이 바짝 모여 빈틈이 적음</text></g><g class=\"dg-mode-only-b\"><rect x=\"44\" y=\"44\" width=\"146\" height=\"112\" rx=\"10\" class=\"dg-box\"/><polygon points=\"86,62 110,62 122,82 110,102 86,102 74,82\" class=\"dg-ice-hex\"/><polygon points=\"122,82 146,82 158,102 146,122 122,122 110,102\" class=\"dg-ice-hex\"/><polygon points=\"86,102 110,102 122,122 110,142 86,142 74,122\" class=\"dg-ice-hex\"/><circle cx=\"86\" cy=\"62\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"110\" cy=\"62\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"122\" cy=\"82\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"146\" cy=\"82\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"158\" cy=\"102\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"146\" cy=\"122\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"122\" cy=\"122\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"110\" cy=\"102\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"86\" cy=\"102\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"74\" cy=\"82\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"110\" cy=\"142\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"86\" cy=\"142\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"74\" cy=\"122\" r=\"5\" class=\"dg-pol-m\"/><path d=\"M86,62 L110,62 L122,82 L146,82\" fill=\"none\" class=\"dg-mag\"/><rect x=\"206\" y=\"58\" width=\"104\" height=\"86\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"258\" y=\"82\" text-anchor=\"middle\" class=\"dg-lbl\">부피 +9% 팽창</text><text x=\"258\" y=\"102\" text-anchor=\"middle\" class=\"dg-tag-warm\">밀도 0.92</text><text x=\"258\" y=\"122\" text-anchor=\"middle\" class=\"dg-sub\">가벼워 물 위에 뜸!</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">육각형 수소결합 틀 → 안쪽 빈 공간 증가</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">겨울 호수가 위부터 얼어 물고기가 살아남음</text></g></svg>"
  },
  "HM_008": {
    "id": "HM_008",
    "course": "sci_home",
    "kicker": "움직이는 원리 도식 · 부엌과 집 안의 과학",
    "title": "압력밥솥 — 수증기를 가둬 끓는점을 120도로 높이기",
    "modes": [
      {
        "id": "a",
        "label": "일반 냄비 (1기압)",
        "caption": "뚜껑이 열려 수증기가 밖으로 빠져나가면 대기압(1기압)이 유지돼요. 물은 100도에서 끓고 더 올라가지 못해요."
      },
      {
        "id": "b",
        "label": "압력밥솥 (2기압)",
        "caption": "뚜껑을 꽉 잠그면 쌓인 수증기가 물 표면을 강하게 눌러요. 물이 120도까지 뜨겁게 끓어 쌀알이 빠르게 찰지게 익어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-hm_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일반 냄비 1기압 100도와 압력밥솥 2기압 120도 끓는점 비교 도식\"><defs><pattern id=\"dgG_HM_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_HM_008)\"/><rect x=\"76\" y=\"78\" width=\"148\" height=\"78\" rx=\"10\" class=\"dg-box\"/><rect x=\"82\" y=\"114\" width=\"136\" height=\"36\" rx=\"6\" class=\"dg-pot-water\"/><line x1=\"96\" y1=\"164\" x2=\"204\" y2=\"164\" class=\"dg-flow dg-flow--hot\"/><g class=\"dg-mode-only-a\"><line x1=\"74\" y1=\"74\" x2=\"226\" y2=\"62\" class=\"dg-ink\"/><path d=\"M114,66 Q108,48 116,32\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M150,62 Q144,44 152,28\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M186,58 Q180,40 188,24\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><circle cx=\"116\" cy=\"138\" r=\"4\" class=\"dg-bub dg-bub--1\"/><circle cx=\"150\" cy=\"140\" r=\"5\" class=\"dg-bub dg-bub--2\"/><circle cx=\"184\" cy=\"136\" r=\"4\" class=\"dg-bub dg-bub--3\"/><rect x=\"238\" y=\"78\" width=\"78\" height=\"72\" rx=\"8\" class=\"dg-box\"/><text x=\"277\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-blue\">1기압</text><text x=\"277\" y=\"124\" text-anchor=\"middle\" class=\"dg-lbl\">100℃ 끓음</text><text x=\"277\" y=\"140\" text-anchor=\"middle\" class=\"dg-sub\">수증기 탈출</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-sub\">누르는 힘이 약해 100℃에서 바로 기화</text></g><g class=\"dg-mode-only-b\"><rect x=\"70\" y=\"68\" width=\"160\" height=\"12\" rx=\"4\" class=\"dg-hl-fill\"/><g transform=\"translate(150,52)\"><circle cx=\"0\" cy=\"0\" r=\"11\" class=\"dg-box\"/><g class=\"dg-spin-fast\"><line x1=\"-7\" y1=\"0\" x2=\"7\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-7\" x2=\"0\" y2=\"7\" class=\"dg-ink\"/></g></g><path d=\"M112,86 L112,110\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M150,86 L150,110\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M188,86 L188,110\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"150\" y=\"136\" text-anchor=\"middle\" class=\"dg-lbl\">고압 수증기 누름</text><rect x=\"238\" y=\"78\" width=\"78\" height=\"72\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"277\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-warm\">~2기압</text><text x=\"277\" y=\"124\" text-anchor=\"middle\" class=\"dg-lbl\">120℃ 끓음</text><text x=\"277\" y=\"140\" text-anchor=\"middle\" class=\"dg-sub\">찰진 빠른 밥</text><text x=\"150\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">밀폐 뚜껑 + 회전 압력추</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">높은 압력이 끓는점을 120℃까지 끌어올림</text></g></svg>"
  },
  "SPC_002": {
    "id": "SPC_002",
    "course": "space_astronomy",
    "kicker": "움직이는 원리 도식 · 우주와 천문의 원리",
    "title": "국제우주정거장(ISS) — 중력 90% 속에서 둥둥 뜨는 비밀",
    "modes": [
      {
        "id": "a",
        "label": "느린 발사 (추락)",
        "caption": "수평 속도가 부족하면 우주선은 지구 중력에 이끌려 포물선을 그리며 그대로 땅으로 떨어져요."
      },
      {
        "id": "b",
        "label": "초속 7.8km (궤도 낙하)",
        "caption": "초속 7.8km로 매우 빠르게 날면 지구가 둥글게 휘어지는 만큼 똑같이 떨어지며 끝없이 지구를 돌아요. 함께 자유낙하하니 둥둥 떠요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-spc_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"느린 발사의 추락과 초속 7.8km 국제우주정거장의 끝없는 자유낙하 궤도 도식\"><defs><pattern id=\"dgG_SPC_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SPC_002)\"/><g class=\"dg-mode-only-a\"><path d=\"M46,184 A155,155 0 0,1 294,184\" fill=\"none\" class=\"dg-ink\"/><path d=\"M46,184 A155,155 0 0,1 294,184 L294,192 L46,192 Z\" class=\"dg-pot-water\"/><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">둥근 지구 표면</text><rect x=\"156\" y=\"74\" width=\"28\" height=\"12\" rx=\"3\" class=\"dg-hl-fill\"/><path d=\"M186,80 Q242,84 258,154\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M186,80 Q242,84 258,154\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"170\" y1=\"92\" x2=\"170\" y2=\"134\" class=\"dg-flow dg-flow--cold\"/><text x=\"134\" y=\"116\" text-anchor=\"middle\" class=\"dg-tag-blue\">중력 90%</text><text x=\"266\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-warm\">땅에 추락</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">속도가 느리면 중력에 끌려 지표면 충돌</text></g><g class=\"dg-mode-only-b\"><circle cx=\"170\" cy=\"104\" r=\"40\" class=\"dg-pot-water\"/><circle cx=\"170\" cy=\"104\" r=\"40\" fill=\"none\" class=\"dg-ink\"/><text x=\"170\" y=\"108\" text-anchor=\"middle\" class=\"dg-lbl\">지구</text><circle cx=\"170\" cy=\"104\" r=\"68\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><g transform=\"translate(170,104)\"><g class=\"dg-spin-slow\"><rect x=\"-10\" y=\"-74\" width=\"20\" height=\"12\" rx=\"3\" class=\"dg-hl-fill\"/><line x1=\"-18\" y1=\"-68\" x2=\"-10\" y2=\"-68\" class=\"dg-ink\"/><line x1=\"10\" y1=\"-68\" x2=\"18\" y2=\"-68\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-60\" x2=\"0\" y2=\"-44\" class=\"dg-flow dg-flow--hot\"/></g></g><text x=\"60\" y=\"72\" text-anchor=\"middle\" class=\"dg-tag-blue\">초속 7.8km</text><text x=\"60\" y=\"86\" text-anchor=\"middle\" class=\"dg-sub\">수평 비행</text><text x=\"282\" y=\"72\" text-anchor=\"middle\" class=\"dg-tag-warm\">중력 90%</text><text x=\"282\" y=\"86\" text-anchor=\"middle\" class=\"dg-sub\">계속 낙하 중</text><text x=\"170\" y=\"22\" text-anchor=\"middle\" class=\"dg-tag-blue\">지구 곡률만큼 떨어지며 끝없이 공전</text><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-lbl\">우주인과 ISS가 함께 낙하 → 미세중력!</text></g></svg>"
  },
  "SPC_003": {
    "id": "SPC_003",
    "course": "space_astronomy",
    "kicker": "움직이는 원리 도식 · 우주와 천문의 원리",
    "title": "제임스 웹(JWST) — 적색편이와 먼지를 뚫는 적외선",
    "modes": [
      {
        "id": "a",
        "label": "가시광선 관측",
        "caption": "먼 초기 은하의 빛은 우주 팽창으로 파장이 길어지고, 두꺼운 우주 먼지 구름에 부딪혀 짧은 가시광선은 통과하지 못해요."
      },
      {
        "id": "b",
        "label": "적외선 관측 (JWST)",
        "caption": "우주 팽창으로 늘어난 긴 적외선 빛은 먼지 입자 사이를 뚫고 지나가 제임스 웹의 금빛 육각형 거울에 잡혀요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-spc_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"가시광선 차단과 제임스 웹 우주망원경의 적외선 성간먼지 투과 원리\"><defs><pattern id=\"dgG_SPC_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SPC_003)\"/><circle cx=\"46\" cy=\"100\" r=\"16\" class=\"dg-hl-fill\"/><text x=\"46\" y=\"132\" text-anchor=\"middle\" class=\"dg-lbl\">초기 은하</text><text x=\"46\" y=\"145\" text-anchor=\"middle\" class=\"dg-sub\">130억 년 전</text><rect x=\"148\" y=\"54\" width=\"54\" height=\"92\" rx=\"18\" class=\"dg-cold-zone\"/><circle cx=\"166\" cy=\"78\" r=\"4\" class=\"dg-pol-m\"/><circle cx=\"184\" cy=\"96\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"164\" cy=\"114\" r=\"4\" class=\"dg-pol-m\"/><circle cx=\"182\" cy=\"128\" r=\"4\" class=\"dg-pol-m\"/><text x=\"175\" y=\"160\" text-anchor=\"middle\" class=\"dg-sub\">성간 먼지</text><g class=\"dg-mode-only-a\"><path d=\"M66,100 Q74,84 82,100 T98,100 T114,100 T130,100 T144,100\" fill=\"none\" class=\"dg-wave\"/><line x1=\"142\" y1=\"86\" x2=\"158\" y2=\"114\" class=\"dg-crack\"/><line x1=\"158\" y1=\"86\" x2=\"142\" y2=\"114\" class=\"dg-crack\"/><rect x=\"256\" y=\"72\" width=\"52\" height=\"56\" rx=\"8\" class=\"dg-box\"/><text x=\"282\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">가시광</text><text x=\"282\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">포착 불가</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">짧은 파장(가시광선): 먼지에 산란·차단</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">먼지 너머 별 탄생과 초기 은하가 가려짐</text></g><g class=\"dg-mode-only-b\"><path d=\"M66,100 Q92,76 118,100 T170,100 T222,100 T268,100\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M66,100 Q92,76 118,100 T170,100 T222,100 T268,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"278,76 294,76 302,88 294,100 278,100 270,88\" class=\"dg-hl-fill\"/><polygon points=\"278,100 294,100 302,112 294,124 278,124 270,112\" class=\"dg-hl-fill\"/><text x=\"286\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">웹 거울</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">적색편이된 긴 적외선 → 먼지 구름 투과!</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">금빛 육각 거울이 초기 우주의 빛을 수집</text></g></svg>"
  },
  "SPC_004": {
    "id": "SPC_004",
    "course": "space_astronomy",
    "kicker": "움직이는 원리 도식 · 우주와 천문의 원리",
    "title": "블랙홀 — 빛의 고리와 사건의 지평선 그림자",
    "modes": [
      {
        "id": "a",
        "label": "강착원반 (불꽃 도넛)",
        "caption": "사진에 찍힌 밝은 고리는 블랙홀 본체가 아니라, 주변을 빛에 가까운 속도로 돌며 뜨겁게 빛나는 가스 원반이에요."
      },
      {
        "id": "b",
        "label": "사건의 지평선 안쪽",
        "caption": "바깥을 스치는 빛은 중력에 휘어 탈출하지만, 사건의 지평선 안으로 들어간 빛은 절대 빠져나오지 못해 가운데 검은 그림자가 생겨요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-spc_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"블랙홀 강착원반의 빛 고리와 사건의 지평선 빛 포획 원리\"><defs><pattern id=\"dgG_SPC_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SPC_004)\"/><g class=\"dg-mode-only-a\"><g transform=\"translate(170,100)\"><circle cx=\"0\" cy=\"0\" r=\"58\" class=\"dg-heat-ring\"/><g class=\"dg-spin-fast\"><ellipse cx=\"0\" cy=\"0\" rx=\"66\" ry=\"42\" fill=\"none\" class=\"dg-pipe-hot\"/><ellipse cx=\"0\" cy=\"0\" rx=\"54\" ry=\"34\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"0\" cy=\"0\" r=\"40\" fill=\"none\" class=\"dg-eddy-ring\"/></g><circle cx=\"0\" cy=\"0\" r=\"24\" class=\"dg-box\"/><circle cx=\"0\" cy=\"0\" r=\"24\" fill=\"none\" class=\"dg-ink\"/></g><text x=\"170\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">그림자</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">초고온 강착원반 가스가 회전하며 발광</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">EHT가 포착한 도넛 모양 빛의 고리</text></g><g class=\"dg-mode-only-b\"><circle cx=\"186\" cy=\"100\" r=\"32\" class=\"dg-box\"/><circle cx=\"186\" cy=\"100\" r=\"46\" fill=\"none\" class=\"dg-mag\"/><text x=\"186\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">지평선</text><path d=\"M30,52 C110,52 152,32 222,44 C264,52 296,74 314,88\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M30,118 C100,118 136,120 162,108\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M30,118 C100,118 136,120 162,108\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"82\" y=\"44\" text-anchor=\"middle\" class=\"dg-tag-blue\">휘어 탈출</text><text x=\"88\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">안쪽 진입 → 포획!</text><text x=\"170\" y=\"22\" text-anchor=\"middle\" class=\"dg-tag-warm\">탈출속도 &gt; 빛의 속도 (탈출 불가)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">빛조차 빠져나오지 못해 중심이 비어 보임</text></g></svg>"
  },
  "SPC_008": {
    "id": "SPC_008",
    "course": "space_astronomy",
    "kicker": "움직이는 원리 도식 · 우주와 천문의 원리",
    "title": "라그랑주 점(L1~L5) — 연료 없이 떠 있는 우주 주차장",
    "modes": [
      {
        "id": "a",
        "label": "5개 지점 (L1~L5)",
        "caption": "태양과 지구 사이에는 두 천체와 똑같은 박자로 함께 공전하며 자리를 지킬 수 있는 중력 균형점 다섯 곳(L1~L5)이 있어요."
      },
      {
        "id": "b",
        "label": "L2 힘의 균형 (웹)",
        "caption": "지구 바깥 L2 지점에서는 태양과 지구가 함께 당기는 중력이 공전 원심력과 정확히 맞물려, 제임스 웹이 연료를 아끼며 머물러요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-spc_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"태양과 지구 사이의 라그랑주 점 L1~L5 배치와 L2 힘의 균형 도식\"><defs><pattern id=\"dgG_SPC_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SPC_008)\"/><g class=\"dg-mode-only-a\"><circle cx=\"170\" cy=\"104\" r=\"62\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"170\" cy=\"104\" r=\"20\" class=\"dg-hl-fill\"/><circle cx=\"170\" cy=\"104\" r=\"26\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"108\" text-anchor=\"middle\" class=\"dg-lbl\">태양</text><circle cx=\"232\" cy=\"104\" r=\"10\" class=\"dg-pol-m\"/><text x=\"232\" y=\"126\" text-anchor=\"middle\" class=\"dg-lbl\">지구</text><circle cx=\"206\" cy=\"104\" r=\"4\" class=\"dg-pol-p\"/><text x=\"206\" y=\"94\" text-anchor=\"middle\" class=\"dg-sub\">L1</text><circle cx=\"264\" cy=\"104\" r=\"5\" class=\"dg-pol-p\"/><text x=\"280\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-warm\">L2</text><circle cx=\"108\" cy=\"104\" r=\"4\" class=\"dg-pol-p\"/><text x=\"92\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">L3</text><circle cx=\"201\" cy=\"50\" r=\"4\" class=\"dg-pol-p\"/><text x=\"216\" y=\"48\" text-anchor=\"middle\" class=\"dg-sub\">L4</text><circle cx=\"201\" cy=\"158\" r=\"4\" class=\"dg-pol-p\"/><text x=\"216\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">L5</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">태양·지구와 같은 주기로 함께 도는 5곳</text><text x=\"170\" y=\"188\" text-anchor=\"middle\" class=\"dg-sub\">L1(태양 관측) · L2(제임스 웹)</text></g><g class=\"dg-mode-only-b\"><circle cx=\"56\" cy=\"100\" r=\"24\" class=\"dg-hl-fill\"/><text x=\"56\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">태양</text><circle cx=\"156\" cy=\"100\" r=\"13\" class=\"dg-pol-m\"/><text x=\"156\" y=\"128\" text-anchor=\"middle\" class=\"dg-lbl\">지구</text><rect x=\"226\" y=\"88\" width=\"24\" height=\"24\" rx=\"5\" class=\"dg-box\"/><text x=\"238\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">L2</text><path d=\"M222,94 L176,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M222,106 L90,106\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M254,100 L314,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"148\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-blue\">태양+지구 중력 ←</text><text x=\"286\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-warm\">→ 원심력</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">L2: 안쪽 중력 합 = 바깥 공전 원심력</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">연료 최소화 + 지구 뒤에서 태양열 차단</text></g></svg>"
  },
  "BR_001": {
    "id": "BR_001",
    "course": "brain_daily",
    "kicker": "움직이는 원리 도식 · 내 머릿속의 일상 뇌과학",
    "title": "도파민 — 결과보다 '기대 신호'에 반응하는 보상 예측",
    "modes": [
      {
        "id": "a",
        "label": "기대 신호·초과 보상",
        "caption": "보상을 예고하는 신호(결제 직전·알림음)를 보는 순간 도파민 뉴런이 폭발적으로 발화해 우리를 행동하게 만들어요."
      },
      {
        "id": "b",
        "label": "기대 이하 실망",
        "caption": "신호를 보고 기대했는데 막상 보상이 오지 않거나 기대에 못 미치면 도파민이 기준선 아래로 뚝 떨어져 공허감을 느껴요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-br_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"도파민의 기대 신호 발화와 기대 이하 실망 시 보상 예측 오류 그래프\"><defs><pattern id=\"dgG_BR_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BR_001)\"/><line x1=\"40\" y1=\"116\" x2=\"312\" y2=\"116\" class=\"dg-ink-thin\" stroke-dasharray=\"4 3\"/><text x=\"58\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">평소 기준</text><line x1=\"116\" y1=\"42\" x2=\"116\" y2=\"156\" class=\"dg-ink-thin\" stroke-dasharray=\"2 3\"/><line x1=\"244\" y1=\"42\" x2=\"244\" y2=\"156\" class=\"dg-ink-thin\" stroke-dasharray=\"2 3\"/><text x=\"116\" y=\"170\" text-anchor=\"middle\" class=\"dg-lbl\">기대 신호</text><text x=\"244\" y=\"170\" text-anchor=\"middle\" class=\"dg-lbl\">실제 결과</text><g class=\"dg-mode-only-a\"><path d=\"M42,116 L96,116 L116,46 L136,116 L224,116 L244,76 L264,116 L308,116\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M42,116 L96,116 L116,46 L136,116 L224,116 L244,76 L264,116 L308,116\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"116\" cy=\"46\" r=\"12\" class=\"dg-heat-ring\"/><text x=\"116\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">도파민 폭발!</text><text x=\"244\" y=\"64\" text-anchor=\"middle\" class=\"dg-sub\">예상 초과 (+)</text><text x=\"170\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">결제 직전이 물건 받을 때보다 설레는 이유</text></g><g class=\"dg-mode-only-b\"><path d=\"M42,116 L96,116 L116,52 L136,116 L224,116 L244,154 L268,116 L308,116\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M42,116 L96,116 L116,52 L136,116 L224,116 L244,154 L268,116 L308,116\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"116\" y=\"40\" text-anchor=\"middle\" class=\"dg-tag-warm\">기대 상승</text><text x=\"244\" y=\"144\" text-anchor=\"middle\" class=\"dg-tag-blue\">급락 (−)</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">보상 예측 오류: 기대 &gt; 실제 결과</text><text x=\"170\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">도파민이 기준선 아래로 떨어지며 실망·허탈감</text></g></svg>"
  },
  "BR_004": {
    "id": "BR_004",
    "course": "brain_daily",
    "kicker": "움직이는 원리 도식 · 내 머릿속의 일상 뇌과학",
    "title": "편도체 납치 — 화가 이성보다 먼저 튀어나오는 두 경로",
    "modes": [
      {
        "id": "a",
        "label": "빠른 경로 (납치)",
        "caption": "위협 자극이 시상에서 이성(전전두엽)을 거치지 않고 지름길로 편도체에 먼저 꽂혀, 따져 보기도 전에 날 선 말이 튀어나와요."
      },
      {
        "id": "b",
        "label": "느린 경로 (진정)",
        "caption": "잠시 멈춰 숨을 고르면 신호가 전전두엽에 도착해 맥락을 파악하고, 편도체의 비상벨을 꺼서 차분하게 대응할 수 있어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-br_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"감각 위협 신호의 시상-편도체 빠른 경로와 전전두엽 경유 느린 경로 비교\"><defs><pattern id=\"dgG_BR_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BR_004)\"/><rect x=\"20\" y=\"84\" width=\"54\" height=\"44\" rx=\"8\" class=\"dg-box\"/><text x=\"47\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">위협</text><text x=\"47\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">자극</text><rect x=\"102\" y=\"84\" width=\"54\" height=\"44\" rx=\"8\" class=\"dg-box\"/><text x=\"129\" y=\"110\" text-anchor=\"middle\" class=\"dg-lbl\">시상</text><rect x=\"184\" y=\"36\" width=\"82\" height=\"40\" rx=\"8\" class=\"dg-box\"/><text x=\"225\" y=\"54\" text-anchor=\"middle\" class=\"dg-lbl\">전전두엽</text><text x=\"225\" y=\"67\" text-anchor=\"middle\" class=\"dg-sub\">이성 분석</text><circle cx=\"256\" cy=\"126\" r=\"26\" class=\"dg-hl-fill\"/><text x=\"256\" y=\"124\" text-anchor=\"middle\" class=\"dg-lbl\">편도체</text><text x=\"256\" y=\"137\" text-anchor=\"middle\" class=\"dg-sub\">비상벨</text><g class=\"dg-mode-only-a\"><path d=\"M76,106 L100,106\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M158,112 L228,124\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M158,112 L228,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"256\" cy=\"126\" r=\"32\" class=\"dg-heat-ring\"/><text x=\"190\" y=\"142\" text-anchor=\"middle\" class=\"dg-tag-warm\">지름길 직행!</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">빠른 경로: 0.01초 만에 충동 발동</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">전전두엽 판단 전 분노 반응 먼저 폭발</text></g><g class=\"dg-mode-only-b\"><path d=\"M76,106 L100,106\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M129,82 C129,56 154,56 182,56\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M129,82 C129,56 154,56 182,56\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M246,78 L254,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"296\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-blue\">진정 신호</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">느린 경로: 전전두엽 맥락 판단 후 제어</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">6초 멈춤이 이성 브레이크를 켤 시간을 줌</text></g></svg>"
  },
  "BR_008": {
    "id": "BR_008",
    "course": "brain_daily",
    "kicker": "움직이는 원리 도식 · 내 머릿속의 일상 뇌과학",
    "title": "수면과 글림프 시스템 — 깊은 잠에 켜지는 뇌 세척 배관",
    "modes": [
      {
        "id": "a",
        "label": "깨어 있을 때",
        "caption": "낮에는 뇌세포가 빽빽하게 맞닿아 있어 틈새가 좁아요. 활동하며 생긴 노폐물이 세포 사이에 차곡차곡 쌓여요."
      },
      {
        "id": "b",
        "label": "깊은 수면 (세척)",
        "caption": "깊은 잠에 들면 뇌세포가 살짝 줄어들어 빈틈(간질 공간)이 약 60% 넓어지고, 뇌척수액이 세차게 흘러 노폐물을 씻어내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-br_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"깨어 있을 때와 깊은 수면 중 글림프 시스템의 뇌 노폐물 세척 비교\"><defs><pattern id=\"dgG_BR_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_BR_008)\"/><g class=\"dg-mode-only-a\"><rect x=\"54\" y=\"46\" width=\"108\" height=\"50\" rx=\"10\" class=\"dg-box\"/><rect x=\"174\" y=\"46\" width=\"112\" height=\"50\" rx=\"10\" class=\"dg-box\"/><rect x=\"54\" y=\"108\" width=\"108\" height=\"50\" rx=\"10\" class=\"dg-box\"/><rect x=\"174\" y=\"108\" width=\"112\" height=\"50\" rx=\"10\" class=\"dg-box\"/><text x=\"108\" y=\"75\" text-anchor=\"middle\" class=\"dg-lbl\">뇌세포</text><text x=\"230\" y=\"75\" text-anchor=\"middle\" class=\"dg-lbl\">뇌세포</text><text x=\"108\" y=\"137\" text-anchor=\"middle\" class=\"dg-lbl\">뇌세포</text><text x=\"230\" y=\"137\" text-anchor=\"middle\" class=\"dg-lbl\">뇌세포</text><circle cx=\"168\" cy=\"72\" r=\"4.5\" class=\"dg-pol-p\"/><circle cx=\"168\" cy=\"102\" r=\"4.5\" class=\"dg-pol-p\"/><circle cx=\"116\" cy=\"102\" r=\"4.5\" class=\"dg-pol-p\"/><circle cx=\"220\" cy=\"102\" r=\"4.5\" class=\"dg-pol-p\"/><circle cx=\"168\" cy=\"132\" r=\"4.5\" class=\"dg-pol-p\"/><circle cx=\"168\" cy=\"102\" r=\"11\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">좁은 간질 틈새 → 노폐물(독소) 축적</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">잠을 줄이면 다음 날 머리가 멍해지는 이유</text></g><g class=\"dg-mode-only-b\"><rect x=\"62\" y=\"46\" width=\"82\" height=\"38\" rx=\"10\" class=\"dg-box\"/><rect x=\"196\" y=\"46\" width=\"82\" height=\"38\" rx=\"10\" class=\"dg-box\"/><rect x=\"62\" y=\"120\" width=\"82\" height=\"38\" rx=\"10\" class=\"dg-box\"/><rect x=\"196\" y=\"120\" width=\"82\" height=\"38\" rx=\"10\" class=\"dg-box\"/><text x=\"103\" y=\"69\" text-anchor=\"middle\" class=\"dg-sub\">세포 수축</text><text x=\"237\" y=\"69\" text-anchor=\"middle\" class=\"dg-sub\">세포 수축</text><text x=\"103\" y=\"143\" text-anchor=\"middle\" class=\"dg-sub\">세포 수축</text><text x=\"237\" y=\"143\" text-anchor=\"middle\" class=\"dg-sub\">세포 수축</text><path d=\"M28,102 L314,102\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M28,102 L314,102\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,42 L170,160\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"246\" cy=\"102\" r=\"4\" class=\"dg-pol-p\"/><circle cx=\"288\" cy=\"102\" r=\"4\" class=\"dg-pol-p\"/><circle cx=\"268\" cy=\"94\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"296\" cy=\"96\" r=\"3.5\" class=\"dg-bub dg-bub--2\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">틈새 60% 확장 → 뇌척수액 대청소 가동</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">쌓인 노폐물을 뇌 밖으로 시원하게 배출</text></g></svg>"
  },
  "MAT_001": {
    "id": "MAT_001",
    "course": "material_science",
    "kicker": "움직이는 원리 도식 · 세상을 바꾼 소재 과학",
    "title": "강화유리(이온교환) — 큰 이온으로 표면을 조이는 갑옷",
    "modes": [
      {
        "id": "a",
        "label": "일반 유리 (파손)",
        "caption": "일반 유리는 작은 흠집이 생길 때 표면을 양옆으로 당기는 힘(인장력)이 집중돼 균열이 순식간에 번지며 깨져요."
      },
      {
        "id": "b",
        "label": "이온교환 강화유리",
        "caption": "작은 나트륨 자리에 더 큰 칼륨 이온을 끼워 넣으면 표면이 양옆에서 꽉 조여져(압축응력) 흠집이 벌어지지 못해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mat_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일반 유리의 균열 전파와 이온교환 강화유리의 표면 압축응력 차단 비교\"><defs><pattern id=\"dgG_MAT_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MAT_001)\"/><g class=\"dg-mode-only-a\"><rect x=\"42\" y=\"64\" width=\"256\" height=\"86\" rx=\"6\" class=\"dg-box\"/><circle cx=\"78\" cy=\"84\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"118\" cy=\"84\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"222\" cy=\"84\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"262\" cy=\"84\" r=\"6\" class=\"dg-pol-m\"/><polyline points=\"170,64 162,90 176,114 164,150\" fill=\"none\" class=\"dg-crack\"/><path d=\"M144,82 L88,82\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M196,82 L252,82\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-warm\">미세 흠집 → 인장력 집중</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">일반 유리: 균열이 단번에 관통</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">작은 긁힘에도 틈이 벌어지며 산산조각</text></g><g class=\"dg-mode-only-b\"><rect x=\"42\" y=\"64\" width=\"256\" height=\"86\" rx=\"6\" class=\"dg-box\"/><rect x=\"42\" y=\"64\" width=\"256\" height=\"32\" rx=\"4\" class=\"dg-hl-fill\"/><circle cx=\"68\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"68\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"100\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"100\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"132\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"132\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"208\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"208\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"240\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"240\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"272\" cy=\"80\" r=\"10\" class=\"dg-pol-p\"/><text x=\"272\" y=\"83\" text-anchor=\"middle\" class=\"dg-pol-t\">K+</text><circle cx=\"96\" cy=\"124\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"170\" cy=\"124\" r=\"6\" class=\"dg-pol-m\"/><circle cx=\"244\" cy=\"124\" r=\"6\" class=\"dg-pol-m\"/><polyline points=\"170,64 168,78\" fill=\"none\" class=\"dg-crack\"/><path d=\"M124,52 L162,52\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M216,52 L178,52\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">Na+ 자리에 큰 K+ 치환 → 표면 압축층</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">양옆에서 꽉 조여 균열이 번지지 못함!</text></g></svg>"
  },
  "MAT_006": {
    "id": "MAT_006",
    "course": "material_science",
    "kicker": "움직이는 원리 도식 · 세상을 바꾼 소재 과학",
    "title": "형상기억합금(니티놀) — 온도에 따라 바뀌는 금속 격자",
    "modes": [
      {
        "id": "a",
        "label": "저온 변형 상태",
        "caption": "차가울 때 니티놀의 원자 격자는 지그재그(마르텐사이트)로 부드럽게 접혀 있어 결합이 끊어지지 않고 쉽게 구부러져요."
      },
      {
        "id": "b",
        "label": "가열·체온 복원",
        "caption": "뜨거운 물이나 체온이 닿으면 원자 격자가 반듯한 대칭 구조(오스테나이트)로 딱 정렬되며 기억해 둔 원래 모양으로 돌아와요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mat_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"니티놀 형상기억합금의 저온 지그재그 변형과 가열 시 대칭 격자 원형 복귀 도식\"><defs><pattern id=\"dgG_MAT_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MAT_006)\"/><g class=\"dg-mode-only-a\"><path d=\"M36,124 C56,74 88,144 120,86\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M36,124 C56,74 88,144 120,86\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"78\" y=\"152\" text-anchor=\"middle\" class=\"dg-lbl\">구부러진 와이어</text><rect x=\"152\" y=\"48\" width=\"158\" height=\"106\" rx=\"10\" class=\"dg-box\"/><polyline points=\"184,66 206,88 184,110 206,132\" fill=\"none\" class=\"dg-ink\"/><polyline points=\"224,66 246,88 224,110 246,132\" fill=\"none\" class=\"dg-ink\"/><polyline points=\"264,66 286,88 264,110 286,132\" fill=\"none\" class=\"dg-ink\"/><line x1=\"184\" y1=\"66\" x2=\"264\" y2=\"66\" class=\"dg-ink-thin\"/><line x1=\"206\" y1=\"88\" x2=\"286\" y2=\"88\" class=\"dg-ink-thin\"/><line x1=\"184\" y1=\"110\" x2=\"264\" y2=\"110\" class=\"dg-ink-thin\"/><line x1=\"206\" y1=\"132\" x2=\"286\" y2=\"132\" class=\"dg-ink-thin\"/><text x=\"231\" y=\"148\" text-anchor=\"middle\" class=\"dg-sub\">지그재그 격자 (저온)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">저온 마르텐사이트: 결합 유지·유연 변형</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">원자끼리 끊어지지 않고 각도만 접혀 있음</text></g><g class=\"dg-mode-only-b\"><line x1=\"34\" y1=\"102\" x2=\"126\" y2=\"102\" class=\"dg-pipe-hot\"/><line x1=\"34\" y1=\"102\" x2=\"126\" y2=\"102\" class=\"dg-flow dg-flow--hot\"/><path d=\"M58,144 Q52,130 60,116\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M98,144 Q92,130 100,116\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><text x=\"80\" y=\"160\" text-anchor=\"middle\" class=\"dg-tag-warm\">열·체온 → 원형 복귀</text><rect x=\"152\" y=\"48\" width=\"158\" height=\"106\" rx=\"10\" class=\"dg-hl-fill\"/><line x1=\"184\" y1=\"66\" x2=\"184\" y2=\"132\" class=\"dg-ink\"/><line x1=\"218\" y1=\"66\" x2=\"218\" y2=\"132\" class=\"dg-ink\"/><line x1=\"252\" y1=\"66\" x2=\"252\" y2=\"132\" class=\"dg-ink\"/><line x1=\"286\" y1=\"66\" x2=\"286\" y2=\"132\" class=\"dg-ink\"/><line x1=\"184\" y1=\"66\" x2=\"286\" y2=\"66\" class=\"dg-ink\"/><line x1=\"184\" y1=\"99\" x2=\"286\" y2=\"99\" class=\"dg-ink\"/><line x1=\"184\" y1=\"132\" x2=\"286\" y2=\"132\" class=\"dg-ink\"/><text x=\"235\" y=\"148\" text-anchor=\"middle\" class=\"dg-lbl\">대칭 격자 정렬!</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">고온 오스테나이트: 기억된 형태로 탄성 복원</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">혈관 스텐트·안경테가 스스로 펼쳐지는 원리</text></g></svg>"
  },
  "MAT_009": {
    "id": "MAT_009",
    "course": "material_science",
    "kicker": "움직이는 원리 도식 · 세상을 바꾼 소재 과학",
    "title": "그래핀 vs 실리콘 — 꿈의 신소재에 없는 '밴드갭' 스위치",
    "modes": [
      {
        "id": "a",
        "label": "그래핀 (밴드갭 0)",
        "caption": "탄소 한 겹 벌집 구조인 그래핀은 전자가 초고속으로 달리지만 에너지 문턱(밴드갭)이 없어 전류를 완전히 끄기(OFF) 어려워요."
      },
      {
        "id": "b",
        "label": "실리콘 (스위치 가능)",
        "caption": "실리콘은 적당한 밴드갭이 있어 전압을 내리면 전류가 깔끔하게 멈춰요. 0과 1을 정확히 가르는 반도체 스위치의 핵심이에요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mat_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"그래핀의 밴드갭 부재와 실리콘 반도체의 밴드갭 스위칭 원리 비교\"><defs><pattern id=\"dgG_MAT_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MAT_009)\"/><g class=\"dg-mode-only-a\"><polygon points=\"54,72 74,72 84,88 74,104 54,104 44,88\" class=\"dg-ice-hex\"/><polygon points=\"84,88 104,88 114,104 104,120 84,120 74,104\" class=\"dg-ice-hex\"/><polygon points=\"54,104 74,104 84,120 74,136 54,136 44,120\" class=\"dg-ice-hex\"/><text x=\"78\" y=\"154\" text-anchor=\"middle\" class=\"dg-lbl\">탄소 벌집 시트</text><rect x=\"152\" y=\"44\" width=\"158\" height=\"112\" rx=\"10\" class=\"dg-box\"/><polygon points=\"190,54 272,54 231,100\" class=\"dg-hl-fill\"/><polygon points=\"190,146 272,146 231,100\" class=\"dg-pot-water\"/><path d=\"M231,138 L231,62\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"231\" cy=\"100\" r=\"11\" class=\"dg-heat-ring\"/><text x=\"231\" y=\"103\" text-anchor=\"middle\" class=\"dg-tag-warm\">틈=0</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">그래핀: 밴드갭 0 → 전류 OFF 불가</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">초고속이지만 디지털 0/1 스위칭 한계</text></g><g class=\"dg-mode-only-b\"><rect x=\"36\" y=\"64\" width=\"92\" height=\"76\" rx=\"8\" class=\"dg-box\"/><text x=\"82\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">게이트 OFF</text><text x=\"82\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-blue\">전류 0 차단</text><rect x=\"152\" y=\"44\" width=\"158\" height=\"112\" rx=\"10\" class=\"dg-box\"/><rect x=\"172\" y=\"52\" width=\"118\" height=\"30\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"231\" y=\"71\" text-anchor=\"middle\" class=\"dg-sub\">전도 띠 (ON)</text><rect x=\"172\" y=\"86\" width=\"118\" height=\"28\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"231\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-blue\">밴드갭 (장벽)</text><rect x=\"172\" y=\"118\" width=\"118\" height=\"30\" rx=\"4\" class=\"dg-pot-water\"/><path d=\"M184,133 L278,133\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">실리콘: 밴드갭 장벽으로 0과 1 정밀 제어</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">스위치를 확실히 꺼 반도체 주력 유지</text></g></svg>"
  },
  "MAT_010": {
    "id": "MAT_010",
    "course": "material_science",
    "kicker": "움직이는 원리 도식 · 세상을 바꾼 소재 과학",
    "title": "초전도체 — 저항 0과 자기장을 밀어내는 마이스너 효과",
    "modes": [
      {
        "id": "a",
        "label": "상온 일반 상태",
        "caption": "보통 금속에서는 전자가 원자에 부딪혀 열이 나고(전기 저항), 자석의 자기력선도 물질 내부를 그대로 뚫고 지나가요."
      },
      {
        "id": "b",
        "label": "임계온도 이하 (초전도)",
        "caption": "극저온 임계점을 넘으면 전기 저항이 정확히 0이 되고, 내부로 들어오려는 자기장을 밖으로 밀어내(마이스너 효과) 자석이 공중에 떠요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mat_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"상온 일반 도체와 임계온도 이하 초전도체의 저항 0 및 마이스너 효과 부양 비교\"><defs><pattern id=\"dgG_MAT_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MAT_010)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"62\" width=\"126\" height=\"64\" rx=\"8\" class=\"dg-box\"/><polyline points=\"34,94 54,78 74,110 94,78 114,110 138,94\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"74\" cy=\"110\" r=\"10\" class=\"dg-heat-ring\"/><text x=\"87\" y=\"144\" text-anchor=\"middle\" class=\"dg-tag-warm\">저항 충돌 · 발열</text><rect x=\"196\" y=\"108\" width=\"108\" height=\"32\" rx=\"6\" class=\"dg-box\"/><rect x=\"224\" y=\"84\" width=\"52\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"250\" y=\"99\" text-anchor=\"middle\" class=\"dg-lbl\">자석</text><path d=\"M234,64 L234,154\" fill=\"none\" class=\"dg-wave\"/><path d=\"M250,64 L250,154\" fill=\"none\" class=\"dg-wave dg-wave--2\"/><path d=\"M266,64 L266,154\" fill=\"none\" class=\"dg-wave\"/><text x=\"250\" y=\"160\" text-anchor=\"middle\" class=\"dg-sub\">자기장 그대로 통과</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">상온: 에너지 손실 + 자석 가라앉음</text></g><g class=\"dg-mode-only-b\"><circle cx=\"86\" cy=\"98\" r=\"36\" fill=\"none\" class=\"dg-pipe-cold\"/><circle cx=\"86\" cy=\"98\" r=\"36\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"86\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-blue\">저항 = 0</text><text x=\"86\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">영구 전류</text><rect x=\"196\" y=\"122\" width=\"108\" height=\"26\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"250\" y=\"139\" text-anchor=\"middle\" class=\"dg-lbl\">초전도체</text><rect x=\"224\" y=\"64\" width=\"52\" height=\"22\" rx=\"4\" class=\"dg-box\"/><text x=\"250\" y=\"79\" text-anchor=\"middle\" class=\"dg-lbl\">자석 부양</text><path d=\"M228,88 C184,96 180,148 216,158\" fill=\"none\" class=\"dg-mag\"/><path d=\"M272,88 C316,96 320,148 284,158\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><text x=\"250\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-blue\">자기장 배척!</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">마이스너 효과: 자기장을 밖으로 밀어내 부양</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">손실 없는 초강력 전자석 → MRI·핵융합</text></g></svg>"
  },
  "MED_003": {
    "id": "MED_003",
    "course": "medical_breakthroughs",
    "kicker": "움직이는 원리 도식 · 의학의 결정적 발견",
    "title": "페니실린 — 사람 세포는 두고 세균 세포벽만 무너뜨리기",
    "modes": [
      {
        "id": "a",
        "label": "정상 세균 증식",
        "caption": "세균은 튼튼한 세포벽 그물을 짜서 안쪽의 높은 수분 압력(삼투압)을 버티며 빠르게 번식해요."
      },
      {
        "id": "b",
        "label": "페니실린 투여",
        "caption": "페니실린이 세균 세포벽의 연결 고리 제작을 막으면 벽이 약해져 내부 압력을 못 이기고 터져요. 세포벽이 없는 사람 세포는 안전해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-med_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"정상 세균의 세포벽 유지와 페니실린의 세포벽 합성 차단 파열 원리\"><defs><pattern id=\"dgG_MED_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MED_003)\"/><g class=\"dg-mode-only-a\"><rect x=\"76\" y=\"62\" width=\"188\" height=\"76\" rx=\"38\" class=\"dg-box\"/><rect x=\"84\" y=\"70\" width=\"172\" height=\"60\" rx=\"30\" fill=\"none\" class=\"dg-rebar\"/><path d=\"M170,100 L122,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,100 L218,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,100 L122,118\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,100 L218,118\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">내부 압력 버팀</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">튼튼한 세포벽이 세균 내부 압력을 지탱</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">항생제 없던 시절, 작은 상처 감염도 치명적</text></g><g class=\"dg-mode-only-b\"><path d=\"M104,64 C66,64 66,136 104,136 L142,136 M174,136 L196,136 C228,136 228,64 196,64 L172,64\" fill=\"none\" class=\"dg-ink\"/><polyline points=\"146,56 158,72 168,54\" fill=\"none\" class=\"dg-crack\"/><polyline points=\"148,144 160,126 170,144\" fill=\"none\" class=\"dg-crack\"/><circle cx=\"158\" cy=\"64\" r=\"6\" class=\"dg-pol-p\"/><circle cx=\"158\" cy=\"136\" r=\"6\" class=\"dg-pol-p\"/><path d=\"M158,98 L158,42\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M158,102 L158,158\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"114\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-warm\">세균 파열!</text><rect x=\"242\" y=\"64\" width=\"76\" height=\"72\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"280\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">인체 세포</text><text x=\"280\" y=\"112\" text-anchor=\"middle\" class=\"dg-tag-blue\">벽 없음·안전</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">페니실린이 세포벽 연결 차단 → 삼투 파열</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">세균만 겨냥하는 선택적 독성의 기적</text></g></svg>"
  },
  "MED_005": {
    "id": "MED_005",
    "course": "medical_breakthroughs",
    "kicker": "움직이는 원리 도식 · 의학의 결정적 발견",
    "title": "ABO 혈액형 — 안전한 수혈과 항원·항체 응집 반응",
    "modes": [
      {
        "id": "a",
        "label": "적합 수혈 (안전)",
        "caption": "들어온 적혈구의 항원과 내 혈청 속 항체가 서로 맞물리지 않으면 피가 뭉치지 않고 혈관을 매끄럽게 흘러요."
      },
      {
        "id": "b",
        "label": "부적합 수혈 (응집)",
        "caption": "A형 항원이 항-A 항체를 만나면 항체가 다리처럼 적혈구들을 얽어매 덩어리로 굳히며 혈관을 막아 위험해져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-med_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"ABO 혈액형 적합 수혈의 원활한 순환과 부적합 시 적혈구 응집 폐쇄 비교\"><defs><pattern id=\"dgG_MED_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MED_005)\"/><line x1=\"24\" y1=\"56\" x2=\"316\" y2=\"56\" class=\"dg-ink\"/><line x1=\"24\" y1=\"144\" x2=\"316\" y2=\"144\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><path d=\"M32,100 L308,100\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M32,100 L308,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"86\" cy=\"84\" r=\"15\" class=\"dg-pol-p\"/><text x=\"86\" y=\"88\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><circle cx=\"170\" cy=\"116\" r=\"15\" class=\"dg-pol-p\"/><text x=\"170\" y=\"120\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><circle cx=\"254\" cy=\"86\" r=\"15\" class=\"dg-pol-p\"/><text x=\"254\" y=\"90\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><path d=\"M126,114 L132,120 L138,114 M132,120 L132,130\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M212,72 L218,78 L224,72 M218,78 L218,88\" fill=\"none\" class=\"dg-ink-thin\"/><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-tag-blue\">A형 적혈구 + 항-B 항체 (결합 안 함)</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">응집 없이 혈관 속을 원활히 순환</text></g><g class=\"dg-mode-only-b\"><path d=\"M30,100 L114,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"156\" cy=\"88\" r=\"15\" class=\"dg-pol-p\"/><text x=\"156\" y=\"92\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><circle cx=\"194\" cy=\"88\" r=\"15\" class=\"dg-pol-p\"/><text x=\"194\" y=\"92\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><circle cx=\"175\" cy=\"118\" r=\"15\" class=\"dg-pol-p\"/><text x=\"175\" y=\"122\" text-anchor=\"middle\" class=\"dg-pol-t\">A</text><line x1=\"168\" y1=\"88\" x2=\"182\" y2=\"88\" class=\"dg-crack\"/><line x1=\"162\" y1=\"101\" x2=\"170\" y2=\"106\" class=\"dg-crack\"/><line x1=\"188\" y1=\"101\" x2=\"180\" y2=\"106\" class=\"dg-crack\"/><text x=\"264\" y=\"98\" text-anchor=\"middle\" class=\"dg-tag-warm\">혈류 막힘!</text><text x=\"264\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">적혈구 응집</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-tag-warm\">A형 항원 + 항-A 항체 (자물쇠 결합!)</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">덩어리로 굳어 혈관을 막는 치명적 부작용</text></g></svg>"
  },
  "MED_009": {
    "id": "MED_009",
    "course": "medical_breakthroughs",
    "kicker": "움직이는 원리 도식 · 의학의 결정적 발견",
    "title": "PCR 분자 복사기 — 온도를 오르내리며 DNA 폭증시키기",
    "modes": [
      {
        "id": "a",
        "label": "95℃ 변성 (분리)",
        "caption": "먼저 95도로 끓여 DNA 이중나선을 두 가닥으로 떼어 내요. 온천 세균에서 얻은 Taq 효소는 이 뜨거운 열에도 망가지지 않아요."
      },
      {
        "id": "b",
        "label": "55→72℃ 복제 (2배)",
        "caption": "온도를 낮추면 시작점(프라이머)이 붙고, 72도에서 Taq 효소가 새 가닥을 짜 맞춰요. 이 과정을 30번 반복하면 수십억 배로 불어나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-med_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"PCR 95도 DNA 변성 분리와 55도~72도 Taq 중합효소 복제 증폭 원리\"><defs><pattern id=\"dgG_MED_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MED_009)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"48\" width=\"58\" height=\"46\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"53\" y=\"69\" text-anchor=\"middle\" class=\"dg-tag-warm\">95℃</text><text x=\"53\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">가열 변성</text><path d=\"M114,72 L296,72\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M114,128 L296,128\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M164,96 L164,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M164,104 L164,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M244,96 L244,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M244,104 L244,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"53\" cy=\"130\" r=\"16\" class=\"dg-box\"/><text x=\"53\" y=\"134\" text-anchor=\"middle\" class=\"dg-lbl\">Taq</text><text x=\"53\" y=\"158\" text-anchor=\"middle\" class=\"dg-sub\">고온 생존!</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">1단계: 95℃ 열로 DNA 두 가닥 분리</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">내열 Taq 효소 덕분에 95℃에서도 생존</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"48\" width=\"62\" height=\"46\" rx=\"8\" class=\"dg-box\"/><text x=\"55\" y=\"69\" text-anchor=\"middle\" class=\"dg-tag-blue\">55→72℃</text><text x=\"55\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">결합·신장</text><path d=\"M110,64 L302,64\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M134,82 L302,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"110\" y=\"76\" width=\"24\" height=\"12\" rx=\"3\" class=\"dg-hl-fill\"/><circle cx=\"212\" cy=\"82\" r=\"10\" class=\"dg-pol-m\"/><text x=\"212\" y=\"85\" text-anchor=\"middle\" class=\"dg-pol-t\">T</text><path d=\"M110,136 L302,136\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M278,118 L110,118\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"278\" y=\"112\" width=\"24\" height=\"12\" rx=\"3\" class=\"dg-hl-fill\"/><circle cx=\"198\" cy=\"118\" r=\"10\" class=\"dg-pol-m\"/><text x=\"198\" y=\"121\" text-anchor=\"middle\" class=\"dg-pol-t\">T</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">2단계: Taq 효소로 새 가닥 2배 복제</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">1→2→4… 30회 반복 시 10억 배 증폭</text></g></svg>"
  },
  "MED_010": {
    "id": "MED_010",
    "course": "medical_breakthroughs",
    "kicker": "움직이는 원리 도식 · 의학의 결정적 발견",
    "title": "크리스퍼(CRISPR-Cas9) — 주소 찾는 안내 RNA와 분자 가위",
    "modes": [
      {
        "id": "a",
        "label": "1단계: 표적 탐색",
        "caption": "안내 RNA가 길고 긴 DNA 사슬을 훑고 지나가다가 자신이 가진 주소와 딱 맞는 표적 염기서열을 정확히 찾아 결합해요."
      },
      {
        "id": "b",
        "label": "2단계: 정밀 절단",
        "caption": "안내 RNA가 표적에 멈춰 서면 함께 온 Cas9 효소가 분자 가위처럼 그 지점만 싹둑 잘라 문제 유전자를 교정해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-med_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"크리스퍼 Cas9의 안내 RNA 표적 DNA 탐색과 정밀 절단 원리\"><defs><pattern id=\"dgG_MED_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MED_010)\"/><g class=\"dg-mode-only-a\"><line x1=\"24\" y1=\"114\" x2=\"316\" y2=\"114\" class=\"dg-pipe-cold\"/><line x1=\"24\" y1=\"132\" x2=\"316\" y2=\"132\" class=\"dg-pipe-cold\"/><rect x=\"186\" y=\"108\" width=\"64\" height=\"30\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"218\" y=\"127\" text-anchor=\"middle\" class=\"dg-lbl\">표적 구간</text><rect x=\"58\" y=\"48\" width=\"82\" height=\"44\" rx=\"12\" class=\"dg-box\"/><text x=\"99\" y=\"68\" text-anchor=\"middle\" class=\"dg-lbl\">Cas9 복합체</text><text x=\"99\" y=\"81\" text-anchor=\"middle\" class=\"dg-tag-blue\">안내 RNA</text><path d=\"M144,72 L218,72 L218,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">안내 RNA가 일치하는 유전자 주소 탐색</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">세균의 방어 체계를 유전자 교정에 활용</text></g><g class=\"dg-mode-only-b\"><line x1=\"24\" y1=\"116\" x2=\"156\" y2=\"116\" class=\"dg-pipe-cold\"/><line x1=\"24\" y1=\"134\" x2=\"156\" y2=\"134\" class=\"dg-pipe-cold\"/><line x1=\"188\" y1=\"116\" x2=\"316\" y2=\"116\" class=\"dg-pipe-cold\"/><line x1=\"188\" y1=\"134\" x2=\"316\" y2=\"134\" class=\"dg-pipe-cold\"/><rect x=\"124\" y=\"48\" width=\"96\" height=\"50\" rx=\"14\" class=\"dg-hl-fill\"/><text x=\"172\" y=\"71\" text-anchor=\"middle\" class=\"dg-lbl\">Cas9 분자 가위</text><text x=\"172\" y=\"86\" text-anchor=\"middle\" class=\"dg-sub\">표적 결합 완료</text><line x1=\"162\" y1=\"104\" x2=\"182\" y2=\"144\" class=\"dg-crack\"/><line x1=\"182\" y1=\"104\" x2=\"162\" y2=\"144\" class=\"dg-crack\"/><path d=\"M172,102 L172,150\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">표적 지점만 정확히 싹둑 절단!</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">잘린 틈에 정상 유전자를 끼워 넣어 교정</text></g></svg>"
  },
  "WTH_002": {
    "id": "WTH_002",
    "course": "weather_climate_science",
    "kicker": "움직이는 원리 도식 · 하늘을 읽는 기상·기후의 비밀",
    "title": "태풍의 눈 — 코리올리 회전과 중심부의 고요한 하강기류",
    "modes": [
      {
        "id": "a",
        "label": "위에서 본 회전",
        "caption": "북반구에서는 지구 자전에 의한 코리올리 힘이 바람을 오른쪽으로 휘게 해, 저기압 중심으로 빨려 드는 공기가 반시계 소용돌이를 만들어요."
      },
      {
        "id": "b",
        "label": "단면 (태풍의 눈)",
        "caption": "소용돌이 벽(눈벽)에서는 뜨거운 습한 공기가 강하게 치솟아 폭우를 쏟지만, 한가운데 '눈'에서는 건조한 공기가 내려와 파란 하늘이 보여요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-wth_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"코리올리 힘에 의한 태풍 반시계 회전과 단면 눈벽 상승기류 및 중심 하강기류 도식\"><defs><pattern id=\"dgG_WTH_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_WTH_002)\"/><g class=\"dg-mode-only-a\"><g transform=\"translate(170,102)\"><g class=\"dg-spin-slow-rev\"><path d=\"M0,-62 A62,62 0 0,0 -58,20\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M0,-62 A62,62 0 0,0 -58,20\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M0,62 A62,62 0 0,0 58,-20\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M0,62 A62,62 0 0,0 58,-20\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M-42,-12 A42,42 0 0,0 16,38\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M42,12 A42,42 0 0,0 -16,-38\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/></g><circle cx=\"0\" cy=\"0\" r=\"16\" class=\"dg-box\"/></g><text x=\"170\" y=\"106\" text-anchor=\"middle\" class=\"dg-lbl\">눈</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">북반구 코리올리 힘 → 반시계 소용돌이</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">바람이 중심으로 몰리며 회전 속도 급증</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"150\" width=\"292\" height=\"18\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"170\" y=\"163\" text-anchor=\"middle\" class=\"dg-sub\">따뜻한 열대 바다 (26.5℃+)</text><path d=\"M46,148 L124,148 L138,54 L54,66 Z\" class=\"dg-box\"/><path d=\"M294,148 L216,148 L202,54 L286,66 Z\" class=\"dg-box\"/><path d=\"M114,144 L124,62\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M226,144 L216,62\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,48 L170,136\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"88\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-warm\">눈벽 폭우</text><text x=\"252\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-warm\">눈벽 폭우</text><text x=\"170\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-blue\">하강기류</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">단면: 눈벽 상승 폭우 · 중심 고요 하강</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">원심력으로 공기가 못 뚫어 중심은 맑은 하늘</text></g></svg>"
  },
  "WTH_003": {
    "id": "WTH_003",
    "course": "weather_climate_science",
    "kicker": "움직이는 원리 도식 · 하늘을 읽는 기상·기후의 비밀",
    "title": "제트기류 사행 — 지구가 더워지는데 겨울 한파가 오는 이유",
    "modes": [
      {
        "id": "a",
        "label": "평소 겨울 (팽팽)",
        "caption": "북극과 중위도의 온도 차가 클 때는 상공 제트기류가 팽팽한 고무줄처럼 직선에 가깝게 돌며 북극 한기를 가둬 둬요."
      },
      {
        "id": "b",
        "label": "북극 온난화 (사행)",
        "caption": "북극이 빨리 데워져 온도 차가 줄면 제트기류가 느슨하게 뱀처럼 굽이치며(사행), 남쪽으로 북극 한파를 깊게 쏟아내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-wth_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"팽팽한 제트기류의 한기 차단과 북극 온난화로 느슨해진 제트기류 사행 한파 남하 비교\"><defs><pattern id=\"dgG_WTH_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_WTH_003)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"36\" width=\"292\" height=\"50\" rx=\"8\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"62\" text-anchor=\"middle\" class=\"dg-tag-blue\">북극 찬 공기 (영하 수십 도)</text><path d=\"M24,94 Q100,88 170,94 T316,94\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,94 Q100,88 170,94 T316,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"24\" y=\"108\" width=\"292\" height=\"48\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"136\" text-anchor=\"middle\" class=\"dg-lbl\">중위도 (온화한 겨울 유지)</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">온도차 큼 → 빠르고 팽팽한 제트기류</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">강한 공기 장벽이 북극 한기를 극지방에 가둠</text></g><g class=\"dg-mode-only-b\"><path d=\"M24,42 L316,42 L316,74 C264,74 246,150 184,150 C122,150 108,72 24,72 Z\" class=\"dg-pot-water\"/><path d=\"M24,72 C108,72 122,150 184,150 C246,150 264,74 316,74\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M24,72 C108,72 122,150 184,150 C246,150 264,74 316,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M184,64 L184,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"184\" y=\"56\" text-anchor=\"middle\" class=\"dg-tag-warm\">북극 온난화 (온도차↓)</text><text x=\"184\" y=\"122\" text-anchor=\"middle\" class=\"dg-lbl\">북극 한파 남하!</text><text x=\"64\" y=\"126\" text-anchor=\"middle\" class=\"dg-sub\">이상 고온</text><text x=\"290\" y=\"126\" text-anchor=\"middle\" class=\"dg-sub\">이상 고온</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">느슨해진 제트기류가 남쪽으로 깊게 사행</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">굽이친 기류가 정체(블로킹)되며 역대급 한파</text></g></svg>"
  },
  "WTH_007": {
    "id": "WTH_007",
    "course": "weather_climate_science",
    "kicker": "움직이는 원리 도식 · 하늘을 읽는 기상·기후의 비밀",
    "title": "기후 티핑포인트 — 해빙 감소가 가속하는 양의 되먹임",
    "modes": [
      {
        "id": "a",
        "label": "해빙 유지 (빛 반사)",
        "caption": "하얀 북극 해빙은 거울처럼 태양열의 80% 이상을 우주로 반사해 지구의 온도를 안정적으로 식혀 줘요."
      },
      {
        "id": "b",
        "label": "임계선 돌파 (폭주)",
        "caption": "얼음이 녹아 어두운 바다가 드러나면 태양열의 90%를 흡수해 수온이 오르고, 그 열이 얼음을 더 녹이는 자기증폭 고리가 돌아요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-wth_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"북극 해빙의 태양열 반사 안정 상태와 해빙 감소 후 어두운 바다 열 흡수 양의 되먹임 비교\"><defs><pattern id=\"dgG_WTH_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_WTH_007)\"/><g class=\"dg-mode-only-a\"><rect x=\"28\" y=\"136\" width=\"284\" height=\"26\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"48\" y=\"116\" width=\"244\" height=\"26\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"133\" text-anchor=\"middle\" class=\"dg-lbl\">넓은 하얀 북극 해빙</text><path d=\"M94,42 L152,112\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M152,112 L212,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M134,42 L192,112\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M192,112 L252,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"88\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">태양빛 입사</text><text x=\"256\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-blue\">80% 반사!</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-blue\">높은 반사율(알베도) → 지구 기온 완충</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-sub\">얼음 거울이 열을 튕겨 내 안정 상태 유지</text></g><g class=\"dg-mode-only-b\"><rect x=\"28\" y=\"128\" width=\"284\" height=\"34\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"42\" y=\"118\" width=\"62\" height=\"16\" rx=\"4\" class=\"dg-box\"/><text x=\"73\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">남은 빙하</text><text x=\"208\" y=\"150\" text-anchor=\"middle\" class=\"dg-lbl\">드러난 어두운 바다 (열 90% 흡수)</text><path d=\"M152,42 L196,124\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M152,42 L196,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M204,42 L248,124\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M204,42 L248,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M120,124 Q112,102 122,82\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M278,124 Q270,102 280,82\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">양의 되먹임: 해빙↓ → 열 흡수↑ → 가속</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">임계선을 넘으면 스스로 가속돼 복구 어려움</text></g></svg>"
  }
});
}
