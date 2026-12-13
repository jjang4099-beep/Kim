/* pack_arch.js — 건축 · 도시 토목 · 공학 심화 원리 도식 (20종) */
'use strict';
if (typeof Mob !== 'undefined' && Mob._DIAGRAMS) {
  Object.assign(Mob._DIAGRAMS, {
  "AC_001": {
    "id": "AC_001",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "변기 S자 트랩 — 냄새를 막는 물막이(봉수)",
    "modes": [
      {
        "id": "a",
        "label": "봉수 있음 (냄새 차단)",
        "caption": "S자 굽은 관에 고인 깨끗한 물(봉수)이 공기 통로를 꽉 막아, 하수관 악취와 벌레가 화장실로 올라오지 못해요."
      },
      {
        "id": "b",
        "label": "봉수 마름 (악취 역류)",
        "caption": "오래 쓰지 않아 트랩의 물이 증발하면 공기 벽이 사라져, 하수관 속 악취가 굽은 관을 타고 실내로 그대로 역류해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"변기 S자 트랩에 고인 물막이 봉수가 하수구 악취를 막는 원리와 물이 마르면 악취가 역류하는 비교 도식\"><defs><pattern id=\"dgG_AC_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_001)\"/><path d=\"M30,44 L106,44 C104,88 90,108 68,108 C46,108 32,88 30,44 Z\" class=\"dg-box\"/><text x=\"68\" y=\"34\" text-anchor=\"middle\" class=\"dg-lbl\">변기 (실내)</text><path d=\"M68,108 L68,136 C68,154 96,154 114,142 L156,100 C172,84 202,84 218,100 L248,130 L248,170\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M68,108 L68,136 C68,154 96,154 114,142 L156,100 C172,84 202,84 218,100 L248,130 L248,170\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"226\" y=\"158\" width=\"82\" height=\"26\" rx=\"4\" class=\"dg-box\"/><text x=\"267\" y=\"175\" text-anchor=\"middle\" class=\"dg-sub\">하수관 (악취)</text><g class=\"dg-mode-only-a\"><path d=\"M42,84 L94,84 C91,102 82,108 68,108 C54,108 45,102 42,84 Z\" class=\"dg-pot-water\"/><path d=\"M58,108 L78,108 L78,136 C78,144 96,144 108,136 L146,102 L160,114 L120,150 C96,164 58,162 58,136 Z\" class=\"dg-pot-water\"/><path d=\"M68,100 L68,136 C68,148 94,148 110,136 L142,108\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M248,154 L248,130 L218,100 C206,88 184,88 172,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"160\" y1=\"92\" x2=\"174\" y2=\"108\" class=\"dg-ink\"/><line x1=\"174\" y1=\"92\" x2=\"160\" y2=\"108\" class=\"dg-ink\"/><path d=\"M278,150 Q272,138 279,126\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M294,150 Q288,138 295,126\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><text x=\"122\" y=\"176\" text-anchor=\"middle\" class=\"dg-tag-blue\">봉수(물막이)가 공기 차단</text><text x=\"256\" y=\"74\" text-anchor=\"middle\" class=\"dg-tag-warm\">악취 통과 불가!</text></g><g class=\"dg-mode-only-b\"><path d=\"M248,156 L248,130 L218,100 C202,84 172,84 156,100 L114,142 C96,154 68,154 68,136 L68,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M54,66 Q48,54 55,42\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M68,64 Q62,52 69,40\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M82,66 Q76,54 83,42\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><text x=\"122\" y=\"176\" text-anchor=\"middle\" class=\"dg-tag-warm\">봉수 증발 → 빈 통로</text><text x=\"246\" y=\"64\" text-anchor=\"middle\" class=\"dg-tag-warm\">하수 냄새 실내 역류!</text></g></svg>"
  },
  "AC_002": {
    "id": "AC_002",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "타워크레인 — 스스로 키를 키우는 텔레스코핑",
    "modes": [
      {
        "id": "a",
        "label": "유압 상승 · 마스트 삽입",
        "caption": "기둥을 감싼 텔레스코핑 케이지가 유압 실린더로 상부 조종석을 밀어 올리고, 생긴 빈틈에 새 철골 마스트를 밀어 넣어요."
      },
      {
        "id": "b",
        "label": "조립 완료 · 한 칸 상승",
        "caption": "새 마스트를 볼트로 고정하고 케이지를 다시 올려 잠그면 크레인이 건물보다 한 뼘 더 높아져 작업을 이어가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"타워크레인이 텔레스코핑 케이지와 유압 실린더로 새 마스트를 끼워 넣어 스스로 높아지는 원리 도식\"><defs><pattern id=\"dgG_AC_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_002)\"/><line x1=\"24\" y1=\"174\" x2=\"316\" y2=\"174\" class=\"dg-ink\"/><rect x=\"126\" y=\"142\" width=\"34\" height=\"32\" class=\"dg-box\"/><line x1=\"126\" y1=\"142\" x2=\"160\" y2=\"174\" class=\"dg-ink-thin\"/><line x1=\"160\" y1=\"142\" x2=\"126\" y2=\"174\" class=\"dg-ink-thin\"/><rect x=\"126\" y=\"110\" width=\"34\" height=\"32\" class=\"dg-box\"/><line x1=\"126\" y1=\"110\" x2=\"160\" y2=\"142\" class=\"dg-ink-thin\"/><line x1=\"160\" y1=\"110\" x2=\"126\" y2=\"142\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><rect x=\"118\" y=\"70\" width=\"50\" height=\"46\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"126\" y=\"76\" width=\"34\" height=\"32\" rx=\"2\" class=\"dg-cold-zone\"/><line x1=\"110\" y1=\"116\" x2=\"110\" y2=\"68\" class=\"dg-flow dg-flow--hot\"/><rect x=\"128\" y=\"50\" width=\"30\" height=\"20\" rx=\"3\" class=\"dg-box\"/><line x1=\"56\" y1=\"54\" x2=\"294\" y2=\"54\" class=\"dg-ink\"/><path d=\"M143,32 L82,54 M143,32 L262,54\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"54\" y=\"46\" width=\"24\" height=\"14\" rx=\"2\" class=\"dg-box\"/><rect x=\"212\" y=\"78\" width=\"34\" height=\"30\" rx=\"2\" class=\"dg-box\"/><line x1=\"212\" y1=\"78\" x2=\"246\" y2=\"108\" class=\"dg-ink-thin\"/><line x1=\"246\" y1=\"78\" x2=\"212\" y2=\"108\" class=\"dg-ink-thin\"/><path d=\"M210,93 L168,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"72\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">유압 상승 ↑</text><text x=\"258\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-blue\">새 마스트 삽입</text><text x=\"170\" y=\"22\" text-anchor=\"middle\" class=\"dg-lbl\">1단계: 케이지로 밀어 올리고 빈틈에 철골 삽입</text></g><g class=\"dg-mode-only-b\"><rect x=\"126\" y=\"78\" width=\"34\" height=\"32\" class=\"dg-hl-fill\"/><line x1=\"126\" y1=\"78\" x2=\"160\" y2=\"110\" class=\"dg-ink-thin\"/><line x1=\"160\" y1=\"78\" x2=\"126\" y2=\"110\" class=\"dg-ink-thin\"/><rect x=\"128\" y=\"52\" width=\"30\" height=\"26\" rx=\"3\" class=\"dg-box\"/><line x1=\"56\" y1=\"46\" x2=\"298\" y2=\"46\" class=\"dg-ink\"/><path d=\"M143,22 L82,46 M143,22 L268,46\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"54\" y=\"38\" width=\"24\" height=\"14\" rx=\"2\" class=\"dg-box\"/><g transform=\"translate(254,54)\"><circle cx=\"0\" cy=\"0\" r=\"7\" class=\"dg-box\"/><g class=\"dg-spin-slow\"><line x1=\"-5\" y1=\"0\" x2=\"5\" y2=\"0\" class=\"dg-ink-thin\"/><line x1=\"0\" y1=\"-5\" x2=\"0\" y2=\"5\" class=\"dg-ink-thin\"/></g></g><path d=\"M254,62 L254,118\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"236\" y=\"118\" width=\"36\" height=\"22\" rx=\"3\" class=\"dg-box\"/><text x=\"254\" y=\"133\" text-anchor=\"middle\" class=\"dg-sub\">자재</text><text x=\"72\" y=\"98\" text-anchor=\"middle\" class=\"dg-tag-blue\">새 마스트 고정</text><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-lbl\">2단계: 한 칸 높아진 상태로 작업 계속!</text></g></svg>"
  },
  "AC_005": {
    "id": "AC_005",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "20층 아파트 수압 — 고층까지 물을 올리는 법",
    "modes": [
      {
        "id": "a",
        "label": "수도관 직결 (3~5층 한계)",
        "caption": "물기둥이 10m 올라갈 때마다 약 1기압씩 압력이 줄어들어, 일반 땅속 수도관 수압만으로는 3~5층까지만 닿아요."
      },
      {
        "id": "b",
        "label": "펌프 · 옥상탱크 + 감압밸브",
        "caption": "지하 저수조 물을 대형 펌프로 옥상 물탱크에 올린 뒤 중력으로 내려보내고, 아래층은 감압밸브로 수압을 낮춰 맞춰요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"20층 아파트에서 직결 수압 한계와 펌프 옥상 물탱크 감압밸브 급수 방식 비교 도식\"><defs><pattern id=\"dgG_AC_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_005)\"/><rect x=\"126\" y=\"44\" width=\"96\" height=\"138\" rx=\"4\" class=\"dg-box\"/><line x1=\"126\" y1=\"80\" x2=\"222\" y2=\"80\" class=\"dg-ink-thin\"/><line x1=\"126\" y1=\"116\" x2=\"222\" y2=\"116\" class=\"dg-ink-thin\"/><line x1=\"126\" y1=\"150\" x2=\"222\" y2=\"150\" class=\"dg-ink-thin\"/><text x=\"142\" y=\"66\" class=\"dg-sub\">20F</text><text x=\"142\" y=\"102\" class=\"dg-sub\">12F</text><text x=\"142\" y=\"138\" class=\"dg-sub\">5F</text><text x=\"142\" y=\"170\" class=\"dg-sub\">1F</text><line x1=\"18\" y1=\"182\" x2=\"322\" y2=\"182\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><path d=\"M24,174 L178,174 L178,132\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,174 L178,174 L178,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"170\" y=\"132\" width=\"16\" height=\"48\" class=\"dg-pot-water\"/><line x1=\"178\" y1=\"130\" x2=\"178\" y2=\"58\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><text x=\"66\" y=\"164\" text-anchor=\"middle\" class=\"dg-tag-blue\">상수도 3~4기압</text><text x=\"276\" y=\"72\" text-anchor=\"middle\" class=\"dg-tag-warm\">60m(약 6기압 필요)</text><text x=\"276\" y=\"92\" text-anchor=\"middle\" class=\"dg-sub\">고층 수압 부족 · 단수</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">10m당 1기압 감소 → 5층 위 단수</text></g><g class=\"dg-mode-only-b\"><rect x=\"26\" y=\"150\" width=\"50\" height=\"32\" rx=\"3\" class=\"dg-pot-water\"/><rect x=\"26\" y=\"150\" width=\"50\" height=\"32\" rx=\"3\" fill=\"none\" class=\"dg-ink-thin\"/><text x=\"51\" y=\"144\" text-anchor=\"middle\" class=\"dg-sub\">지하 저수조</text><g transform=\"translate(100,166)\"><circle cx=\"0\" cy=\"0\" r=\"13\" class=\"dg-box\"/><g class=\"dg-spin-fast\"><line x1=\"-8\" y1=\"0\" x2=\"8\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-8\" x2=\"0\" y2=\"8\" class=\"dg-ink\"/></g></g><text x=\"100\" y=\"146\" text-anchor=\"middle\" class=\"dg-tag-warm\">펌프</text><rect x=\"148\" y=\"20\" width=\"52\" height=\"24\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"148\" y=\"20\" width=\"52\" height=\"24\" rx=\"4\" fill=\"none\" class=\"dg-ink\"/><text x=\"174\" y=\"36\" text-anchor=\"middle\" class=\"dg-lbl\">옥상탱크</text><path d=\"M76,166 L87,166 M113,166 L168,166 L168,36\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M192,44 L192,168\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M192,44 L192,168\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"182\" y=\"136\" width=\"20\" height=\"12\" rx=\"3\" class=\"dg-hl-fill\"/><text x=\"276\" y=\"70\" text-anchor=\"middle\" class=\"dg-tag-blue\">중력으로 고르게 급수</text><text x=\"276\" y=\"144\" text-anchor=\"middle\" class=\"dg-tag-warm\">저층 감압밸브</text><text x=\"276\" y=\"160\" text-anchor=\"middle\" class=\"dg-sub\">과압 · 배관 파손 방지</text></g></svg>"
  },
  "AC_007": {
    "id": "AC_007",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "이중창 단열 — 유리 사이 갇힌 공기층의 비밀",
    "modes": [
      {
        "id": "a",
        "label": "복층유리 (공기층 차단)",
        "caption": "유리 두 장 사이에 12~16mm 너비로 밀봉된 공기·아르곤 기체층이 열전달을 크게 늦춰, 실내 온기를 지켜 줘요."
      },
      {
        "id": "b",
        "label": "단판유리 (빠른 열손실)",
        "caption": "유리 자체는 열을 잘 통과시켜서, 유리 한 장만 있으면 실내의 따뜻한 열기가 바깥 찬 공기로 빠르게 빠져나가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"이중창 복층유리의 밀폐 공기층 단열 효과와 단판유리의 빠른 열손실 비교 도식\"><defs><pattern id=\"dgG_AC_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_007)\"/><text x=\"66\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">실내 (22°C)</text><text x=\"274\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">실외 (-5°C)</text><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"48\" width=\"108\" height=\"106\" rx=\"6\" class=\"dg-pot-heat\"/><rect x=\"136\" y=\"46\" width=\"12\" height=\"110\" rx=\"2\" class=\"dg-glass-top\"/><rect x=\"150\" y=\"48\" width=\"40\" height=\"106\" rx=\"3\" class=\"dg-cold-zone\"/><rect x=\"192\" y=\"46\" width=\"12\" height=\"110\" rx=\"2\" class=\"dg-glass-top\"/><path d=\"M40,76 L132,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M40,104 L132,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M40,132 L132,132\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M126,76 Q112,86 98,76\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M208,104 L236,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">밀폐</text><text x=\"170\" y=\"110\" text-anchor=\"middle\" class=\"dg-lbl\">공기층</text><text x=\"170\" y=\"124\" text-anchor=\"middle\" class=\"dg-sub\">12~16mm</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">기체는 열전도율 낮음 → 방패 역할로 온기 보존</text></g><g class=\"dg-mode-only-b\"><rect x=\"164\" y=\"46\" width=\"12\" height=\"110\" rx=\"2\" class=\"dg-glass-top\"/><path d=\"M38,72 L302,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M38,102 L302,102\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M38,132 L302,132\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"154\" cy=\"86\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"154\" cy=\"116\" r=\"3.5\" class=\"dg-bub dg-bub--2\"/><circle cx=\"154\" cy=\"140\" r=\"3\" class=\"dg-bub dg-bub--3\"/><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">단판유리 → 열이 그대로 빠져나가고 결로 발생!</text></g></svg>"
  },
  "AC_008": {
    "id": "AC_008",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "다리 이음매와 열팽창 — 계절마다 숨 쉬는 틈",
    "modes": [
      {
        "id": "a",
        "label": "한여름 35°C (열팽창)",
        "caption": "뜨거운 여름엔 강철과 콘크리트 상판이 길어져 양쪽에서 밀고 들어오지만, 쇠빗살 이음매 틈이 좁아지며 힘을 흡수해요."
      },
      {
        "id": "b",
        "label": "한겨울 -15°C (열수축)",
        "caption": "추운 겨울엔 상판이 수 센티미터씩 오그라들어 이음매 틈이 넓어지지만, 맞물린 쇠빗살이 바퀴를 안전하게 받쳐 줘요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"여름 열팽창과 겨울 열수축에 따라 다리 상판과 쇠빗살 신축이음 틈이 조절되는 도식\"><defs><pattern id=\"dgG_AC_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_008)\"/><g class=\"dg-mode-only-a\"><circle cx=\"170\" cy=\"38\" r=\"12\" class=\"dg-heat-ring\"/><circle cx=\"170\" cy=\"38\" r=\"7\" class=\"dg-hl-fill\"/><text x=\"236\" y=\"42\" text-anchor=\"middle\" class=\"dg-tag-warm\">여름 35°C (팽창)</text><rect x=\"24\" y=\"72\" width=\"136\" height=\"64\" rx=\"4\" class=\"dg-box\"/><rect x=\"180\" y=\"72\" width=\"136\" height=\"64\" rx=\"4\" class=\"dg-box\"/><rect x=\"156\" y=\"78\" width=\"13\" height=\"10\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"98\" width=\"13\" height=\"10\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"118\" width=\"13\" height=\"10\" class=\"dg-hl-fill\"/><rect x=\"171\" y=\"88\" width=\"13\" height=\"10\" class=\"dg-hl-fill\"/><rect x=\"171\" y=\"108\" width=\"13\" height=\"10\" class=\"dg-hl-fill\"/><path d=\"M46,104 L132,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M294,104 L208,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"86\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">상판 늘어남 →</text><text x=\"254\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">← 상판 늘어남</text><text x=\"170\" y=\"166\" text-anchor=\"middle\" class=\"dg-tag-warm\">틈이 좁아지며 팽창 흡수 → 솟구침·파손 방지!</text></g><g class=\"dg-mode-only-b\"><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">겨울 -15°C (수축 · 길이 수 cm 감소)</text><rect x=\"24\" y=\"72\" width=\"118\" height=\"64\" rx=\"4\" class=\"dg-box\"/><rect x=\"198\" y=\"72\" width=\"118\" height=\"64\" rx=\"4\" class=\"dg-box\"/><rect x=\"142\" y=\"78\" width=\"24\" height=\"10\" class=\"dg-pot-water\"/><rect x=\"142\" y=\"78\" width=\"24\" height=\"10\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"142\" y=\"98\" width=\"24\" height=\"10\" class=\"dg-pot-water\"/><rect x=\"142\" y=\"98\" width=\"24\" height=\"10\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"142\" y=\"118\" width=\"24\" height=\"10\" class=\"dg-pot-water\"/><rect x=\"142\" y=\"118\" width=\"24\" height=\"10\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"174\" y=\"88\" width=\"24\" height=\"10\" class=\"dg-pot-water\"/><rect x=\"174\" y=\"88\" width=\"24\" height=\"10\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"174\" y=\"108\" width=\"24\" height=\"10\" class=\"dg-pot-water\"/><rect x=\"174\" y=\"108\" width=\"24\" height=\"10\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M124,104 L46,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M216,104 L294,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"82\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">← 수축</text><text x=\"258\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">수축 →</text><text x=\"170\" y=\"166\" text-anchor=\"middle\" class=\"dg-tag-blue\">틈이 넓어져도 쇠빗살이 맞물려 차 바퀴를 지지</text></g></svg>"
  },
  "AC_009": {
    "id": "AC_009",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "온돌과 복사난방 — 공기가 아니라 바닥부터 데우는 이유",
    "modes": [
      {
        "id": "a",
        "label": "온돌 (바닥 복사난방)",
        "caption": "바닥 아래 온수관이 바닥을 먼저 데우면, 복사열과 부드러운 상승 기류가 발부터 방 전체를 고르게 덥혀 줘요."
      },
      {
        "id": "b",
        "label": "히터 (공기 대류난방)",
        "caption": "뜨거운 바람을 쏘는 히터는 가벼운 더운 공기가 천장에만 몰려 얼굴은 건조하고 발바닥은 시린 온도 차가 생겨요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"한국 온돌 바닥 복사난방의 균일한 난방과 벽걸이 히터 대류난방의 천장 열기 정체 비교 도식\"><defs><pattern id=\"dgG_AC_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_009)\"/><rect x=\"46\" y=\"34\" width=\"248\" height=\"118\" rx=\"6\" class=\"dg-box\"/><g class=\"dg-mode-only-a\"><rect x=\"48\" y=\"138\" width=\"244\" height=\"12\" rx=\"2\" class=\"dg-pot-heat\"/><path d=\"M56,158 L284,158\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M56,158 L284,158\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M92,134 Q86,104 93,74\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M170,134 Q164,104 171,74\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M248,134 Q242,104 249,74\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><text x=\"170\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">머리쪽 쾌적 (~21°C)</text><text x=\"170\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-warm\">발바닥 따뜻 (~26°C · 복사열 상승)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">바닥 온수관 → 두한족열 · 방 전체 균일 난방</text></g><g class=\"dg-mode-only-b\"><rect x=\"48\" y=\"36\" width=\"244\" height=\"32\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"48\" y=\"124\" width=\"244\" height=\"26\" rx=\"3\" class=\"dg-pot-water\"/><rect x=\"54\" y=\"62\" width=\"34\" height=\"22\" rx=\"4\" class=\"dg-box\"/><text x=\"71\" y=\"76\" text-anchor=\"middle\" class=\"dg-sub\">히터</text><path d=\"M90,68 C146,52 214,48 272,56\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M268,138 C206,142 134,142 74,136\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"186\" y=\"56\" text-anchor=\"middle\" class=\"dg-tag-warm\">천장에 열기 정체 (~28°C)</text><text x=\"186\" y=\"141\" text-anchor=\"middle\" class=\"dg-tag-blue\">바닥 찬 공기 정체 (~16°C · 발 시림)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">더운 공기는 위로 → 상하 온도 차가 커짐</text></g></svg>"
  },
  "AC_010": {
    "id": "AC_010",
    "course": "arch_city",
    "kicker": "움직이는 원리 도식 · 집과 도시의 건축",
    "title": "내진과 면진 — 땅의 흔들림을 끊는 고무 받침",
    "modes": [
      {
        "id": "a",
        "label": "면진 설계 (적층고무 절연)",
        "caption": "건물과 땅 사이에 고무·철판 적층 받침을 끼워 지진 충격을 옆으로 흘려보내므로, 위층 건물은 거의 흔들리지 않아요."
      },
      {
        "id": "b",
        "label": "일반 고정 기초 (직접 흔들림)",
        "caption": "건물이 땅에 그대로 묶여 있으면 지반 진동이 기둥과 벽으로 직격해 크게 휘청이며, 큰 지진 땐 균열 위험이 커져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ac_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"적층고무 면진 받침으로 지진 흔들림을 절연하는 구조와 일반 고정 기초 건물의 큰 흔들림 비교 도식\"><defs><pattern id=\"dgG_AC_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AC_010)\"/><line x1=\"36\" y1=\"160\" x2=\"304\" y2=\"160\" class=\"dg-ink\"/><path d=\"M46,172 Q76,164 106,172 T166,172 T226,172 T286,172\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-tag-warm\">← 지진파로 좌우 격렬 진동 →</text><g class=\"dg-mode-only-a\"><rect x=\"122\" y=\"144\" width=\"24\" height=\"16\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"158\" y=\"144\" width=\"24\" height=\"16\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"194\" y=\"144\" width=\"24\" height=\"16\" rx=\"2\" class=\"dg-hl-fill\"/><line x1=\"122\" y1=\"152\" x2=\"146\" y2=\"152\" class=\"dg-ink-thin\"/><line x1=\"158\" y1=\"152\" x2=\"182\" y2=\"152\" class=\"dg-ink-thin\"/><line x1=\"194\" y1=\"152\" x2=\"218\" y2=\"152\" class=\"dg-ink-thin\"/><g class=\"dg-tmd-tower\"><rect x=\"114\" y=\"34\" width=\"112\" height=\"110\" rx=\"5\" class=\"dg-box\"/><line x1=\"114\" y1=\"70\" x2=\"226\" y2=\"70\" class=\"dg-ink-thin\"/><line x1=\"114\" y1=\"108\" x2=\"226\" y2=\"108\" class=\"dg-ink-thin\"/><text x=\"170\" y=\"56\" text-anchor=\"middle\" class=\"dg-tag-blue\">잔잔한 흔들림</text><text x=\"170\" y=\"94\" text-anchor=\"middle\" class=\"dg-sub\">충격 70~80% 감소</text></g><text x=\"64\" y=\"146\" text-anchor=\"middle\" class=\"dg-tag-blue\">적층고무</text><text x=\"64\" y=\"158\" text-anchor=\"middle\" class=\"dg-sub\">면진 받침</text><text x=\"170\" y=\"22\" text-anchor=\"middle\" class=\"dg-lbl\">땅과 건물을 분리 → 지진력을 바닥에서 흡수</text></g><g class=\"dg-mode-only-b\"><g class=\"dg-tmd-tower\"><rect x=\"114\" y=\"46\" width=\"112\" height=\"114\" rx=\"5\" class=\"dg-box\"/><line x1=\"114\" y1=\"84\" x2=\"226\" y2=\"84\" class=\"dg-ink-thin\"/><line x1=\"114\" y1=\"122\" x2=\"226\" y2=\"122\" class=\"dg-ink-thin\"/><path d=\"M122,122 L138,142 L130,156\" fill=\"none\" class=\"dg-crack\"/><path d=\"M218,84 L204,104\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"70\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 비틀림·흔들림!</text><text x=\"170\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">땅 진동 직격</text></g><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">고정 기초 → 지진 에너지가 건물 기둥으로 직행</text></g></svg>"
  },
  "INF_001": {
    "id": "INF_001",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "배수지와 상수도 수압 — 정전에도 물이 나오는 비밀",
    "modes": [
      {
        "id": "a",
        "label": "배수지 중력 급수 (정전 OK)",
        "caption": "평소 언덕 위 배수지에 저장해 둔 물이 전기 없이도 높이차(중력 수압)만으로 내려와 정전 중에도 수돗물이 나와요."
      },
      {
        "id": "b",
        "label": "펌프 직결 급수 (정전 시 단수)",
        "caption": "배수지 없이 정수장 펌프로만 직접 밀어 보내면, 정전으로 펌프가 멈추는 순간 도시 수압이 0으로 떨어져 단수돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"언덕 위 배수지가 중력 수압으로 정전 시에도 수돗물을 공급하는 원리와 펌프 직결 단수 비교 도식\"><defs><pattern id=\"dgG_INF_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_001)\"/><rect x=\"214\" y=\"92\" width=\"42\" height=\"82\" rx=\"3\" class=\"dg-box\"/><rect x=\"264\" y=\"112\" width=\"44\" height=\"62\" rx=\"3\" class=\"dg-box\"/><text x=\"260\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">도시 주거지</text><line x1=\"16\" y1=\"174\" x2=\"324\" y2=\"174\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><path d=\"M18,174 L18,92 Q66,52 132,96 L180,174 Z\" class=\"dg-box\"/><rect x=\"38\" y=\"48\" width=\"72\" height=\"34\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"38\" y=\"48\" width=\"72\" height=\"34\" rx=\"4\" fill=\"none\" class=\"dg-ink\"/><text x=\"74\" y=\"69\" text-anchor=\"middle\" class=\"dg-lbl\">언덕 배수지</text><path d=\"M110,72 L148,72 L176,162 L286,162\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M110,72 L148,72 L176,162 L286,162\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M235,162 L235,112\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M286,162 L286,130\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">정전 발생해도 높이차(중력)로 수압 유지!</text><text x=\"114\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">자연 유하 ↓</text></g><g class=\"dg-mode-only-b\"><rect x=\"28\" y=\"122\" width=\"56\" height=\"52\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"28\" y=\"122\" width=\"56\" height=\"52\" rx=\"4\" fill=\"none\" class=\"dg-ink\"/><text x=\"56\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">정수장</text><circle cx=\"116\" cy=\"156\" r=\"16\" class=\"dg-box\"/><line x1=\"106\" y1=\"146\" x2=\"126\" y2=\"166\" class=\"dg-crack\"/><line x1=\"126\" y1=\"146\" x2=\"106\" y2=\"166\" class=\"dg-crack\"/><text x=\"116\" y=\"132\" text-anchor=\"middle\" class=\"dg-tag-warm\">펌프 정지</text><path d=\"M134,158 L286,158\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"5 4\"/><path d=\"M144,148 L206,148\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">배수지 없음 → 정전 즉시 수압 0 · 도시 단수!</text><text x=\"260\" y=\"148\" text-anchor=\"middle\" class=\"dg-tag-warm\">물 안 나옴</text></g></svg>"
  },
  "INF_004": {
    "id": "INF_004",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "실드 TBM 터널 — 강철 두더지의 굴착과 조립",
    "modes": [
      {
        "id": "a",
        "label": "1. 커터헤드 굴착 · 토압 균형",
        "caption": "앞쪽 회전 커터헤드가 흙과 바위를 깎아 내는 동안, 챔버 내부 압력을 주변 토압·수압과 맞춰 지반 붕괴를 막아요."
      },
      {
        "id": "b",
        "label": "2. 세그먼트 조립 · 유압 추진",
        "caption": "강철 원통 방패 뒤쪽에서 콘크리트 조각(세그먼트)을 둥글게 조립하고, 그 벽을 유압 잭으로 밀어 앞으로 전진해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"실드 TBM 터널 굴착기의 커터헤드 굴착 토압 균형과 후방 콘크리트 세그먼트 조립 추진 도식\"><defs><pattern id=\"dgG_INF_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_004)\"/><rect x=\"18\" y=\"22\" width=\"304\" height=\"20\" rx=\"3\" class=\"dg-pot-water\"/><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">한강 · 바다 수압과 연약 지반 (지표 무진동)</text><line x1=\"18\" y1=\"56\" x2=\"322\" y2=\"56\" class=\"dg-ink-thin\" stroke-dasharray=\"4 3\"/><rect x=\"112\" y=\"74\" width=\"140\" height=\"82\" rx=\"6\" class=\"dg-box\"/><g class=\"dg-mode-only-a\"><rect x=\"214\" y=\"78\" width=\"34\" height=\"74\" rx=\"3\" class=\"dg-cold-zone\"/><g transform=\"translate(254,115)\"><circle cx=\"0\" cy=\"0\" r=\"36\" fill=\"none\" class=\"dg-ink\"/><g class=\"dg-spin-slow\"><line x1=\"-28\" y1=\"0\" x2=\"28\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-28\" x2=\"0\" y2=\"28\" class=\"dg-ink\"/><line x1=\"-20\" y1=\"-20\" x2=\"20\" y2=\"20\" class=\"dg-ink-thin\"/><line x1=\"-20\" y1=\"20\" x2=\"20\" y2=\"-20\" class=\"dg-ink-thin\"/></g></g><path d=\"M234,126 L124,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M308,92 L288,104 M308,138 L288,126\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">토사 반출 ←</text><text x=\"226\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">토압 균형실</text><text x=\"296\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-warm\">회전 굴착</text><text x=\"102\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">강철 실드 방패</text></g><g class=\"dg-mode-only-b\"><rect x=\"28\" y=\"74\" width=\"26\" height=\"82\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"56\" y=\"74\" width=\"26\" height=\"82\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"84\" y=\"74\" width=\"26\" height=\"82\" rx=\"2\" class=\"dg-hl-fill\"/><line x1=\"28\" y1=\"102\" x2=\"110\" y2=\"102\" class=\"dg-ink-thin\"/><line x1=\"28\" y1=\"128\" x2=\"110\" y2=\"128\" class=\"dg-ink-thin\"/><path d=\"M114,94 L168,94 M114,136 L168,136\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M184,115 L292,115\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"69\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-warm\">세그먼트 벽체</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">유압 잭 밀기 →</text><text x=\"276\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">전진 →</text><text x=\"180\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">완성 벽을 밀며 전진!</text></g></svg>"
  },
  "INF_006": {
    "id": "INF_006",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "중력댐 vs 아치댐 — 거대한 수압을 버티는 두 방식",
    "modes": [
      {
        "id": "a",
        "label": "중력댐 (자중 · 냉각관)",
        "caption": "넓은 계곡에선 삼각형 콘크리트 자체 무게로 수압을 눌러 버티며, 내부 냉각 파이프로 시멘트 경화 열을 식혀 균열을 막아요."
      },
      {
        "id": "b",
        "label": "아치댐 (암벽 분산 · 평면)",
        "caption": "좁고 단단한 협곡에선 상류로 볼록한 곡면이 수압을 양옆 바위 절벽으로 분산시켜 콘크리트 양을 크게 줄여요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"중력댐의 자중 저항과 냉각 파이프 단면 및 아치댐의 협곡 암벽 수압 분산 평면 비교 도식\"><defs><pattern id=\"dgG_INF_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"22\" y=\"58\" width=\"136\" height=\"106\" class=\"dg-pot-water\"/><polygon points=\"158,48 184,48 258,164 158,164\" class=\"dg-box\"/><path d=\"M168,78 L188,78 L188,96 L168,96 L168,114 L208,114 L208,132 L168,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M94,78 L152,78 M68,112 L152,112 M40,146 L152,146\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M204,54 L204,154\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"22\" y1=\"164\" x2=\"316\" y2=\"164\" class=\"dg-ink\"/><text x=\"82\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">깊을수록 커지는 수압 →</text><text x=\"276\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">자중으로 저항 ↓</text><text x=\"276\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">내부 냉각 파이프</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">단면도: 무거운 콘크리트 체중으로 수압을 눌러 버팀</text></g><g class=\"dg-mode-only-b\"><rect x=\"22\" y=\"36\" width=\"126\" height=\"126\" class=\"dg-pot-water\"/><rect x=\"122\" y=\"22\" width=\"192\" height=\"28\" rx=\"4\" class=\"dg-box\"/><rect x=\"122\" y=\"148\" width=\"192\" height=\"28\" rx=\"4\" class=\"dg-box\"/><text x=\"220\" y=\"40\" text-anchor=\"middle\" class=\"dg-lbl\">협곡 암벽 (바위 지지)</text><text x=\"220\" y=\"166\" text-anchor=\"middle\" class=\"dg-lbl\">협곡 암벽 (바위 지지)</text><path d=\"M190,50 Q124,99 190,148\" fill=\"none\" class=\"dg-arch-rib\"/><path d=\"M46,74 L144,74 M46,99 L136,99 M46,124 L144,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M156,99 Q162,70 192,50\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M156,99 Q162,128 192,148\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"80\" y=\"103\" text-anchor=\"middle\" class=\"dg-tag-blue\">수압 →</text><text x=\"258\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">힘을 양쪽 암벽으로</text><text x=\"258\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">분산하는 아치(평면)</text><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-lbl\">평면도: 얇은 곡면으로 수압을 양쪽 바위에 전달</text></g></svg>"
  },
  "INF_007": {
    "id": "INF_007",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "전력망의 심장박동 60Hz — 실시간 발전과 소비의 균형",
    "modes": [
      {
        "id": "a",
        "label": "수급 균형 (60.0Hz 정상)",
        "caption": "전국의 발전량과 소비량이 1대 1로 딱 맞으면 발전기 터빈이 일정하게 돌아 전력망 주파수가 60.0Hz로 안정돼요."
      },
      {
        "id": "b",
        "label": "수요 급증 (59.8Hz · 예비력 투입)",
        "caption": "에어컨 수요가 갑자기 치솟아 소비가 발전을 앞서면 터빈 회전이 느려지며 주파수가 떨어져, 예비 전력이 즉시 투입돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"전력망의 발전량과 소비량 균형 시 60Hz 유지와 수요 급증 시 주파수 하락 및 예비력 투입 도식\"><defs><pattern id=\"dgG_INF_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_007)\"/><g class=\"dg-mode-only-a\"><g transform=\"translate(62,92)\"><circle cx=\"0\" cy=\"0\" r=\"28\" class=\"dg-box\"/><g class=\"dg-spin-fast\"><line x1=\"-18\" y1=\"0\" x2=\"18\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-18\" x2=\"0\" y2=\"18\" class=\"dg-ink\"/><circle cx=\"0\" cy=\"0\" r=\"4\" class=\"dg-hl-fill\"/></g></g><text x=\"62\" y=\"138\" text-anchor=\"middle\" class=\"dg-lbl\">발전 터빈</text><text x=\"62\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-blue\">공급 100</text><path d=\"M94,92 Q110,66 126,92 T158,92 T190,92 T222,92 T246,92\" fill=\"none\" class=\"dg-wave\"/><rect x=\"250\" y=\"64\" width=\"64\" height=\"56\" rx=\"6\" class=\"dg-box\"/><text x=\"282\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">도시 전력</text><text x=\"282\" y=\"106\" text-anchor=\"middle\" class=\"dg-tag-blue\">소비 100</text><rect x=\"126\" y=\"22\" width=\"88\" height=\"26\" rx=\"13\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"39\" text-anchor=\"middle\" class=\"dg-tag-blue\">60.0 Hz 안정</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">공급 = 소비 → 터빈 정속 회전 안정</text></g><g class=\"dg-mode-only-b\"><g transform=\"translate(62,84)\"><circle cx=\"0\" cy=\"0\" r=\"26\" class=\"dg-box\"/><g class=\"dg-spin-slow\"><line x1=\"-16\" y1=\"0\" x2=\"16\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-16\" x2=\"0\" y2=\"16\" class=\"dg-ink\"/></g></g><text x=\"62\" y=\"124\" text-anchor=\"middle\" class=\"dg-sub\">회전 감속 ↓</text><path d=\"M92,84 Q118,64 144,84 T196,84 T246,84\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"248\" y=\"54\" width=\"68\" height=\"60\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"282\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">에어컨 급증</text><text x=\"282\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">소비 120!</text><rect x=\"122\" y=\"18\" width=\"96\" height=\"26\" rx=\"13\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"35\" text-anchor=\"middle\" class=\"dg-tag-warm\">59.8 Hz 저하!</text><rect x=\"118\" y=\"138\" width=\"104\" height=\"28\" rx=\"5\" class=\"dg-box\"/><text x=\"170\" y=\"156\" text-anchor=\"middle\" class=\"dg-tag-blue\">예비발전 · ESS 투입</text><path d=\"M170,136 L170,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-tag-warm\">부하 급증 시 예비력 즉시 투입으로 방어</text></g></svg>"
  },
  "INF_008": {
    "id": "INF_008",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "해저 광케이블 — 심해 유리섬유의 전반사 고속도로",
    "modes": [
      {
        "id": "a",
        "label": "해저 광케이블 (전반사 · 99%)",
        "caption": "심해 바닥 유리섬유 안에서 빛 신호가 벽면에 계속 튕겨 나가는 전반사로 대륙을 최단 거리로 이어, 빠르고 대용량이에요."
      },
      {
        "id": "b",
        "label": "인공위성 통신 (긴 경로 · 지연)",
        "caption": "수만 km 상공의 위성까지 전파가 올라갔다 내려와야 해서 응답 지연이 길고, 대륙 간 트래픽 용량도 훨씬 작아요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"심해 해저 광케이블의 전반사 빛 통신과 인공위성 경유 통신의 거리 지연 비교 도식\"><defs><pattern id=\"dgG_INF_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_008)\"/><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"118\" width=\"304\" height=\"58\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"22\" y=\"100\" width=\"42\" height=\"76\" rx=\"3\" class=\"dg-box\"/><text x=\"43\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">한국</text><rect x=\"276\" y=\"100\" width=\"42\" height=\"76\" rx=\"3\" class=\"dg-box\"/><text x=\"297\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">미국</text><path d=\"M64,164 L276,164\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M64,164 L276,164\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"76\" y=\"34\" width=\"188\" height=\"46\" rx=\"6\" class=\"dg-box\"/><line x1=\"76\" y1=\"46\" x2=\"264\" y2=\"46\" class=\"dg-ink-thin\"/><line x1=\"76\" y1=\"68\" x2=\"264\" y2=\"68\" class=\"dg-ink-thin\"/><path d=\"M82,57 L106,47 L130,67 L154,47 L178,67 L202,47 L226,67 L256,52\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">확대: 유리섬유 코어 내부 빛의 전반사</text><text x=\"170\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">국제 데이터 99% · 초저지연 · 초고속 대용량</text><text x=\"170\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-blue\">심해 바닥 광케이블</text></g><g class=\"dg-mode-only-b\"><rect x=\"18\" y=\"138\" width=\"304\" height=\"38\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"22\" y=\"122\" width=\"42\" height=\"54\" rx=\"3\" class=\"dg-box\"/><text x=\"43\" y=\"154\" text-anchor=\"middle\" class=\"dg-lbl\">한국</text><rect x=\"276\" y=\"122\" width=\"42\" height=\"54\" rx=\"3\" class=\"dg-box\"/><text x=\"297\" y=\"154\" text-anchor=\"middle\" class=\"dg-lbl\">미국</text><rect x=\"152\" y=\"28\" width=\"36\" height=\"18\" rx=\"4\" class=\"dg-hl-fill\"/><line x1=\"132\" y1=\"37\" x2=\"152\" y2=\"37\" class=\"dg-ink\"/><line x1=\"188\" y1=\"37\" x2=\"208\" y2=\"37\" class=\"dg-ink\"/><text x=\"170\" y=\"20\" text-anchor=\"middle\" class=\"dg-lbl\">정지궤도 위성 (36,000km)</text><path d=\"M48,122 L162,48\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M178,48 L292,122\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-warm\">긴 왕복 거리 → 지연 큼 · 대역폭 한계</text><text x=\"170\" y=\"160\" text-anchor=\"middle\" class=\"dg-sub\">해저 케이블이 불가능한 오지·해상 보완용</text></g></svg>"
  },
  "INF_009": {
    "id": "INF_009",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "아스팔트 vs 콘크리트 포장 — 하중을 분산하는 두 구조",
    "modes": [
      {
        "id": "a",
        "label": "아스팔트 (유연 포장)",
        "caption": "여러 겹의 층이 부드럽게 휘며 바퀴 하중을 단계별로 분산해요. 소음이 적고 야간에 깔아 몇 시간 만에 통행할 수 있어요."
      },
      {
        "id": "b",
        "label": "콘크리트 (강성 포장)",
        "caption": "단단한 콘크리트 판 자체가 다리처럼 힘을 넓게 퍼뜨려 무거운 화물차가 자주 지나도 변형이 적고 수명이 길어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"아스팔트 유연 포장의 층별 하중 분산과 콘크리트 강성 포장의 넓은 슬래브 하중 분산 비교 도식\"><defs><pattern id=\"dgG_INF_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_009)\"/><g transform=\"translate(170,48)\"><circle cx=\"0\" cy=\"0\" r=\"18\" class=\"dg-ev-wheel\"/><g class=\"dg-spin-slow\"><line x1=\"-12\" y1=\"0\" x2=\"12\" y2=\"0\" class=\"dg-ink-thin\"/><line x1=\"0\" y1=\"-12\" x2=\"0\" y2=\"12\" class=\"dg-ink-thin\"/></g></g><text x=\"236\" y=\"48\" class=\"dg-lbl\">차량 바퀴 하중 ↓</text><g class=\"dg-mode-only-a\"><rect x=\"34\" y=\"68\" width=\"272\" height=\"22\" rx=\"2\" class=\"dg-box\"/><rect x=\"34\" y=\"90\" width=\"272\" height=\"26\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"34\" y=\"116\" width=\"272\" height=\"34\" rx=\"2\" class=\"dg-cold-zone\"/><path d=\"M170,68 L142,146 M170,68 L170,148 M170,68 L198,146\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"72\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">아스팔트 표층</text><text x=\"72\" y=\"107\" text-anchor=\"middle\" class=\"dg-sub\">자갈 기층</text><text x=\"72\" y=\"137\" text-anchor=\"middle\" class=\"dg-sub\">지반 (노상)</text><text x=\"258\" y=\"137\" text-anchor=\"middle\" class=\"dg-tag-warm\">집중·단계 분산</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">유연 포장: 조용한 승차감 · 빠른 보수</text></g><g class=\"dg-mode-only-b\"><rect x=\"34\" y=\"68\" width=\"272\" height=\"34\" rx=\"2\" class=\"dg-hl-fill\"/><line x1=\"46\" y1=\"85\" x2=\"294\" y2=\"85\" class=\"dg-rebar\"/><rect x=\"34\" y=\"102\" width=\"272\" height=\"48\" rx=\"2\" class=\"dg-pot-water\"/><path d=\"M170,74 L74,102 L74,142\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,74 L266,102 L266,142\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,74 L170,142\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"76\" y=\"132\" text-anchor=\"middle\" class=\"dg-tag-blue\">넓고 고르게 분산</text><text x=\"264\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">지반 부담 감소</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">강성 포장: 중차량 강함 · 수명 20~30년</text></g></svg>"
  },
  "INF_010": {
    "id": "INF_010",
    "course": "urban_infrastructure",
    "kicker": "움직이는 원리 도식 · 보이지 않는 도시·토목의 과학",
    "title": "위생 매립지와 열병합 소각장 — 쓰레기의 안전한 순환",
    "modes": [
      {
        "id": "a",
        "label": "위생 매립지 (오염 차단)",
        "caption": "바닥에 점토와 HDPE 방수막을 겹겹이 깔아 오염수(침출수)를 관으로 빼내고, 메탄가스도 포집해 지하수를 지켜요."
      },
      {
        "id": "b",
        "label": "열병합 소각장 (전기 · 난방)",
        "caption": "고온 소각 열로 증기를 만들어 터빈을 돌려 전기를 생산하고, 남은 열기로 온수를 데워 도시 지역난방으로 보내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-inf_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"위생 매립지의 차수막 침출수 포집 구조와 열병합 소각장의 전기 및 지역난방 생산 도식\"><defs><pattern id=\"dgG_INF_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_INF_010)\"/><g class=\"dg-mode-only-a\"><polygon points=\"46,66 244,66 226,136 64,136\" class=\"dg-box\"/><text x=\"145\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">압축 매립 폐기물</text><path d=\"M58,138 L232,138 L232,148 L58,148 Z\" class=\"dg-hl-fill\"/><text x=\"145\" y=\"146\" text-anchor=\"middle\" class=\"dg-sub\">점토 + HDPE 방수 차수막</text><rect x=\"24\" y=\"158\" width=\"292\" height=\"24\" rx=\"3\" class=\"dg-pot-water\"/><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">깨끗한 지하수층 (오염 원천 차단)</text><path d=\"M145,84 L145,32\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M134,54 Q128,42 135,30\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><text x=\"145\" y=\"24\" text-anchor=\"middle\" class=\"dg-tag-warm\">메탄가스 포집·연료화</text><path d=\"M212,130 L282,130 L282,102\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"256\" y=\"64\" width=\"62\" height=\"38\" rx=\"4\" class=\"dg-box\"/><text x=\"287\" y=\"81\" text-anchor=\"middle\" class=\"dg-sub\">침출수</text><text x=\"287\" y=\"94\" text-anchor=\"middle\" class=\"dg-sub\">정화처리</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"66\" width=\"76\" height=\"82\" rx=\"6\" class=\"dg-box\"/><polygon points=\"50,136 62,108 74,136\" class=\"dg-eng-flame\"/><text x=\"62\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">고온 소각로</text><path d=\"M100,92 L152,92\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M114,82 Q122,72 130,82\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><g transform=\"translate(178,92)\"><circle cx=\"0\" cy=\"0\" r=\"24\" class=\"dg-box\"/><g class=\"dg-spin-fast\"><line x1=\"-15\" y1=\"0\" x2=\"15\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-15\" x2=\"0\" y2=\"15\" class=\"dg-ink\"/></g></g><text x=\"178\" y=\"132\" text-anchor=\"middle\" class=\"dg-lbl\">증기 터빈</text><path d=\"M204,80 L256,56\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M204,104 L256,134\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"258\" y=\"36\" width=\"62\" height=\"40\" rx=\"5\" class=\"dg-box\"/><text x=\"289\" y=\"54\" text-anchor=\"middle\" class=\"dg-tag-blue\">전기 생산</text><text x=\"289\" y=\"68\" text-anchor=\"middle\" class=\"dg-sub\">전력망</text><rect x=\"258\" y=\"114\" width=\"62\" height=\"40\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"289\" y=\"132\" text-anchor=\"middle\" class=\"dg-tag-warm\">지역난방</text><text x=\"289\" y=\"146\" text-anchor=\"middle\" class=\"dg-sub\">온수 공급</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">쓰레기 소각 열 → 전기와 난방으로 이중 회수!</text></g></svg>"
  },
  "LV2_ENG_001": {
    "id": "LV2_ENG_001",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "전기차(BEV) vs 수소차(FCEV) — 에너지 변환 효율 비교",
    "modes": [
      {
        "id": "a",
        "label": "순수 전기차 BEV (~75%)",
        "caption": "전기를 배터리에 곧장 저장해 모터를 돌리므로 변환 단계가 짧고, 처음 전기의 약 70~80%가 바퀴 추진에 쓰여요."
      },
      {
        "id": "b",
        "label": "수소전기차 FCEV (~30%)",
        "caption": "수소 생산·압축·연료전지 재발전 단계마다 열손실이 쌓여 효율은 낮지만, 5분 충전과 대형 상용차 장거리에 강해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_eng_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"순수 전기차와 수소전기차의 에너지 변환 단계와 최종 바퀴 전달 효율 비교 도식\"><defs><pattern id=\"dgG_LV2_ENG_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_ENG_001)\"/><g class=\"dg-mode-only-a\"><rect x=\"22\" y=\"72\" width=\"58\" height=\"46\" rx=\"6\" class=\"dg-box\"/><text x=\"51\" y=\"93\" text-anchor=\"middle\" class=\"dg-lbl\">전기</text><text x=\"51\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-blue\">100%</text><path d=\"M82,95 L128,95\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"130\" y=\"72\" width=\"72\" height=\"46\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"166\" y=\"93\" text-anchor=\"middle\" class=\"dg-lbl\">배터리</text><text x=\"166\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">직접 저장</text><path d=\"M204,95 L252,95\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><g transform=\"translate(284,95)\"><circle cx=\"0\" cy=\"0\" r=\"26\" class=\"dg-ev-wheel\"/><g class=\"dg-spin-fast\"><line x1=\"-16\" y1=\"0\" x2=\"16\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-16\" x2=\"0\" y2=\"16\" class=\"dg-ink\"/></g></g><text x=\"284\" y=\"138\" text-anchor=\"middle\" class=\"dg-tag-blue\">바퀴 ~75%</text><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-lbl\">변환 단계 최소 → 에너지 효율 최고</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">단점: 무거운 배터리 · 긴 급속 충전 시간</text></g><g class=\"dg-mode-only-b\"><rect x=\"16\" y=\"78\" width=\"46\" height=\"42\" rx=\"5\" class=\"dg-box\"/><text x=\"39\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">전기</text><text x=\"39\" y=\"111\" text-anchor=\"middle\" class=\"dg-sub\">100%</text><rect x=\"78\" y=\"78\" width=\"50\" height=\"42\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"103\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">수전해</text><text x=\"103\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-warm\">-30%</text><rect x=\"144\" y=\"78\" width=\"48\" height=\"42\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"168\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">압축</text><text x=\"168\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-warm\">-15%</text><rect x=\"208\" y=\"78\" width=\"54\" height=\"42\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"235\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">연료전지</text><text x=\"235\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-warm\">-25%</text><path d=\"M62,99 L78,99 M128,99 L144,99 M192,99 L208,99 M262,99 L280,99\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M103,74 Q98,62 104,52\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M168,74 Q163,62 169,52\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M235,74 Q230,62 236,52\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><g transform=\"translate(302,99)\"><circle cx=\"0\" cy=\"0\" r=\"20\" class=\"dg-ev-wheel\"/><g class=\"dg-spin-slow\"><line x1=\"-12\" y1=\"0\" x2=\"12\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-12\" x2=\"0\" y2=\"12\" class=\"dg-ink\"/></g></g><text x=\"298\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">~30%</text><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">단계마다 열손실 누적 → 종합 효율 하락</text><text x=\"170\" y=\"172\" text-anchor=\"middle\" class=\"dg-tag-blue\">강점: 5분 충전 · 대형 장거리 트럭 유리</text></g></svg>"
  },
  "LV2_ENG_002": {
    "id": "LV2_ENG_002",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "컨테이너선 vs 화물기 — 부력과 양력의 물리 대결",
    "modes": [
      {
        "id": "a",
        "label": "컨테이너선 (부력 · 저비용)",
        "caption": "바닷물 부력이 수십만 톤 무게를 공짜로 떠받쳐 주므로, 연료는 앞으로 미는 데만 쓰여 운임과 탄소 배출이 압도적으로 적어요."
      },
      {
        "id": "b",
        "label": "화물기 (양력 · 초고속)",
        "caption": "하늘에 떠 있는 매 순간 중력을 이기는 양력을 만들기 위해 강한 추력을 태워야 해서 비싸지만, 10배 넘게 빨라요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_eng_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"컨테이너선의 부력 지지와 화물기의 양력 연소 추진 물리 법칙 비교 도식\"><defs><pattern id=\"dgG_LV2_ENG_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_ENG_002)\"/><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"114\" width=\"304\" height=\"64\" rx=\"4\" class=\"dg-pot-water\"/><polygon points=\"76,94 264,94 246,128 94,128\" class=\"dg-box\"/><rect x=\"102\" y=\"64\" width=\"34\" height=\"30\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"140\" y=\"64\" width=\"34\" height=\"30\" rx=\"2\" class=\"dg-box\"/><rect x=\"178\" y=\"64\" width=\"34\" height=\"30\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"216\" y=\"52\" width=\"24\" height=\"42\" rx=\"2\" class=\"dg-box\"/><path d=\"M130,164 L130,132 M170,164 L170,132 M210,164 L210,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M38,108 L74,108\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">바닷물 부력 ↑ (무게 지지 연료 0)</text><text x=\"54\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">적은 추진 →</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">속도 40km/h · 운임 1/10 · 초대량 화물</text></g><g class=\"dg-mode-only-b\"><path d=\"M64,98 L254,98 L278,106 L252,114 L82,114 L64,98 Z\" class=\"dg-box\"/><polygon points=\"74,98 92,70 108,98\" class=\"dg-box\"/><polygon points=\"148,104 198,84 214,104\" class=\"dg-hl-fill\"/><path d=\"M176,82 L176,34\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M176,118 L176,154\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M142,116 L54,116 M142,124 L68,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"236\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-blue\">양력 ↑ (지속 유지)</text><text x=\"222\" y=\"148\" text-anchor=\"middle\" class=\"dg-sub\">중력 ↓</text><text x=\"92\" y=\"142\" text-anchor=\"middle\" class=\"dg-tag-warm\">강력한 제트 연소</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">속도 900km/h · 운임 10배 · 긴급 화물</text></g></svg>"
  },
  "LV2_ENG_003": {
    "id": "LV2_ENG_003",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "로켓 연료 RP-1 vs 액체수소 — 밀도와 비추력 대결",
    "modes": [
      {
        "id": "a",
        "label": "케로신 RP-1 (고밀도 · 1단)",
        "caption": "밀도가 높아 작은 탱크에 많은 연료를 담아 강력한 초기 추력을 내므로, 무거운 로켓을 띄우는 1단에 자주 쓰여요."
      },
      {
        "id": "b",
        "label": "액체수소 LH2 (고효율 · 상단)",
        "caption": "밀도가 극히 낮아 거대한 극저온 탱크가 필요하지만, 무게당 추력 효율(비추력)이 최고라 우주 궤도 상단에 유리해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_eng_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"케로신 RP-1 로켓 연료의 소형 탱크 고추력과 액체수소 LH2의 대형 극저온 탱크 고비추력 비교 도식\"><defs><pattern id=\"dgG_LV2_ENG_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_ENG_003)\"/><g class=\"dg-mode-only-a\"><path d=\"M86,28 L106,56 L106,142 L66,142 L66,56 Z\" class=\"dg-box\"/><rect x=\"70\" y=\"84\" width=\"32\" height=\"46\" rx=\"3\" class=\"dg-hl-fill\"/><text x=\"86\" y=\"111\" text-anchor=\"middle\" class=\"dg-sub\">RP-1</text><polygon points=\"74,142 98,142 92,166 80,166\" class=\"dg-eng-flame\"/><path d=\"M86,146 L86,184\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"144\" y=\"42\" width=\"172\" height=\"120\" rx=\"6\" class=\"dg-box\"/><text x=\"156\" y=\"66\" class=\"dg-lbl\">연료 밀도 (0.81 g/cm³)</text><rect x=\"156\" y=\"72\" width=\"144\" height=\"10\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"156\" y=\"102\" class=\"dg-lbl\">비추력 효율 (Isp ~310초)</text><rect x=\"156\" y=\"108\" width=\"96\" height=\"10\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"230\" y=\"144\" text-anchor=\"middle\" class=\"dg-tag-warm\">작은 탱크 · 상온 보관 · 1단 강자</text></g><g class=\"dg-mode-only-b\"><path d=\"M86,18 L114,44 L114,144 L58,144 L58,44 Z\" class=\"dg-box\"/><rect x=\"62\" y=\"48\" width=\"48\" height=\"86\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"86\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">LH2</text><text x=\"86\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">-253°C</text><path d=\"M76,146 L76,184 M86,146 L86,188 M96,146 L96,184\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"144\" y=\"42\" width=\"172\" height=\"120\" rx=\"6\" class=\"dg-box\"/><text x=\"156\" y=\"66\" class=\"dg-lbl\">연료 밀도 (0.07 g/cm³)</text><rect x=\"156\" y=\"72\" width=\"34\" height=\"10\" rx=\"5\" class=\"dg-pot-water\"/><text x=\"156\" y=\"102\" class=\"dg-lbl\">비추력 효율 (Isp ~450초)</text><rect x=\"156\" y=\"108\" width=\"148\" height=\"10\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"230\" y=\"144\" text-anchor=\"middle\" class=\"dg-tag-blue\">거대 탱크 · 최고 연비 · 상단 강자</text></g></svg>"
  },
  "LV2_TRN_001": {
    "id": "LV2_TRN_001",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "고속철도 vs 단거리 항공기 — 500km 문 앞까지 총 시간",
    "modes": [
      {
        "id": "a",
        "label": "고속철도 (도심 직결 · 2h40m)",
        "caption": "주행 속도는 시속 300km지만 도심역에서 곧장 타고 내려 대기 시간이 짧아, 500km 구간에선 총 시간이 더 빨라요."
      },
      {
        "id": "b",
        "label": "단거리 항공기 (부대시간 · 3h30m)",
        "caption": "하늘에선 시속 850km로 두 배 넘게 빠르지만, 외곽 공항 이동·보안검색·탑승 대기에 2시간 넘게 묶여 역전돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_trn_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"500km 거리에서 고속철도와 단거리 항공기의 도심 출발부터 도착까지 총 소요 시간 비교 도식\"><defs><pattern id=\"dgG_LV2_TRN_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_TRN_001)\"/><text x=\"24\" y=\"32\" class=\"dg-lbl\">출발 (0h)</text><text x=\"316\" y=\"32\" text-anchor=\"end\" class=\"dg-lbl\">총 소요 시간 (500km)</text><line x1=\"24\" y1=\"42\" x2=\"316\" y2=\"42\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"64\" width=\"34\" height=\"42\" rx=\"4\" class=\"dg-box\"/><text x=\"41\" y=\"88\" text-anchor=\"middle\" class=\"dg-sub\">역 이동</text><rect x=\"62\" y=\"64\" width=\"156\" height=\"42\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"140\" y=\"82\" text-anchor=\"middle\" class=\"dg-lbl\">고속철도 주행</text><text x=\"140\" y=\"97\" text-anchor=\"middle\" class=\"dg-tag-blue\">300km/h · 2시간 10분</text><rect x=\"222\" y=\"64\" width=\"34\" height=\"42\" rx=\"4\" class=\"dg-box\"/><text x=\"239\" y=\"88\" text-anchor=\"middle\" class=\"dg-sub\">도심</text><path d=\"M28,124 L254,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"256\" cy=\"124\" r=\"5\" class=\"dg-pol-m\"/><text x=\"140\" y=\"150\" text-anchor=\"middle\" class=\"dg-tag-blue\">총 약 2시간 40분 — 도심 직결 완승!</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-sub\">보안검색·수하물 대기 없이 출발 5분 전 탑승 가능</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"64\" width=\"58\" height=\"42\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"53\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">공항이동</text><text x=\"53\" y=\"97\" text-anchor=\"middle\" class=\"dg-tag-warm\">50분</text><rect x=\"86\" y=\"64\" width=\"72\" height=\"42\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"122\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">보안·탑승</text><text x=\"122\" y=\"97\" text-anchor=\"middle\" class=\"dg-tag-warm\">60분</text><rect x=\"162\" y=\"64\" width=\"62\" height=\"42\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"162\" y=\"64\" width=\"62\" height=\"42\" rx=\"4\" fill=\"none\" class=\"dg-ink-thin\"/><text x=\"193\" y=\"83\" text-anchor=\"middle\" class=\"dg-lbl\">비행</text><text x=\"193\" y=\"97\" text-anchor=\"middle\" class=\"dg-tag-blue\">50분</text><rect x=\"228\" y=\"64\" width=\"84\" height=\"42\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"270\" y=\"83\" text-anchor=\"middle\" class=\"dg-sub\">짐·시내이동</text><text x=\"270\" y=\"97\" text-anchor=\"middle\" class=\"dg-tag-warm\">50분</text><path d=\"M28,124 L158,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M162,124 L224,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M228,124 L310,124\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-warm\">총 약 3시간 30분 — 지상 대기가 절반!</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-sub\">500km 단거리에선 공항 대기가 병목</text></g></svg>"
  },
  "LV2_MAT_002": {
    "id": "LV2_MAT_002",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "NCM · LFP vs 전고체 배터리 — 전해질과 안전성의 차이",
    "modes": [
      {
        "id": "a",
        "label": "액체 전해질 (NCM · LFP)",
        "caption": "액체 전해질 속 분리막을 리튬 이온이 오가요. NCM은 주행거리, LFP는 안전·가성비가 강점이지만 충격·열폭주 관리가 필수예요."
      },
      {
        "id": "b",
        "label": "전고체 배터리 (고체 전해질)",
        "caption": "불에 타는 액체 대신 단단한 고체 전해질이 분리막 역할까지 겸해, 바늘 모양 덴드라이트와 화재 위험을 크게 줄여요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_mat_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"액체 전해질 NCM LFP 배터리와 전고체 배터리의 내부 구조 및 안전성 비교 도식\"><defs><pattern id=\"dgG_LV2_MAT_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_MAT_002)\"/><rect x=\"34\" y=\"42\" width=\"60\" height=\"114\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"64\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">양극 (+)</text><text x=\"64\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">NCM / LFP</text><rect x=\"246\" y=\"42\" width=\"60\" height=\"114\" rx=\"5\" class=\"dg-box\"/><text x=\"276\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">음극 (-)</text><text x=\"276\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">흑연·리튬</text><g class=\"dg-mode-only-a\"><rect x=\"98\" y=\"42\" width=\"144\" height=\"114\" rx=\"4\" class=\"dg-pot-water\"/><line x1=\"170\" y1=\"42\" x2=\"170\" y2=\"156\" class=\"dg-ink\" stroke-dasharray=\"5 3\"/><path d=\"M96,68 L244,68 M96,100 L244,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M244,132 L198,126 L176,136 L160,124\" fill=\"none\" class=\"dg-crack\"/><circle cx=\"170\" cy=\"130\" r=\"11\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-lbl\">액체 전해질 + 얇은 분리막</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">분리막 손상·덴드라이트 관통 시 열폭주 위험</text></g><g class=\"dg-mode-only-b\"><rect x=\"98\" y=\"42\" width=\"144\" height=\"114\" rx=\"4\" class=\"dg-box\"/><line x1=\"134\" y1=\"42\" x2=\"134\" y2=\"156\" class=\"dg-ink-thin\"/><line x1=\"170\" y1=\"42\" x2=\"170\" y2=\"156\" class=\"dg-ink-thin\"/><line x1=\"206\" y1=\"42\" x2=\"206\" y2=\"156\" class=\"dg-ink-thin\"/><path d=\"M96,72 L244,72 M96,102 L244,102 M96,132 L244,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-blue\">단단한 고체 전해질 (불연성 · 분리막 겸용)</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">덴드라이트 물리 차단 · 고밀도 + 화재 위험 급감</text></g></svg>"
  },
  "LV2_WTH_001": {
    "id": "LV2_WTH_001",
    "course": "deep_lv2_tech",
    "kicker": "움직이는 원리 도식 · 중급 심화: 공학과 과학의 비교",
    "title": "엘니뇨 vs 라니냐 — 적도 태평양 바람과 온수풀 이동",
    "modes": [
      {
        "id": "a",
        "label": "평상시 · 라니냐 (강한 무역풍)",
        "caption": "동에서 서로 부는 무역풍이 따뜻한 바닷물을 서태평양으로 밀어 올려, 인도네시아엔 비가 내리고 페루 앞바다엔 찬물이 올라와요."
      },
      {
        "id": "b",
        "label": "엘니뇨 (무역풍 약화 · 온수 동진)",
        "caption": "무역풍이 약해지면 서쪽에 갇혀 있던 따뜻한 물덩어리가 동쪽으로 밀려가, 남미에 폭우가 쏟아지고 서태평양엔 가뭄이 찾아와요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_wth_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"라니냐의 강한 무역풍 서태평양 온수풀과 엘니뇨의 무역풍 약화 동태평양 온수 이동 비교 도식\"><defs><pattern id=\"dgG_LV2_WTH_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_WTH_001)\"/><rect x=\"18\" y=\"114\" width=\"304\" height=\"58\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"64\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">서태평양 (호주·인니)</text><text x=\"276\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">동태평양 (페루)</text><g class=\"dg-mode-only-a\"><path d=\"M28,114 L188,114 Q146,144 28,150 Z\" class=\"dg-pot-heat\"/><path d=\"M282,92 L92,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M282,76 L112,76\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M278,166 L278,122\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M64,108 Q58,86 65,64\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M86,108 Q80,86 87,64\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><ellipse cx=\"76\" cy=\"48\" rx=\"32\" ry=\"12\" class=\"dg-box\"/><text x=\"76\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-blue\">상승·폭우</text><text x=\"196\" y=\"66\" text-anchor=\"middle\" class=\"dg-tag-blue\">← 강한 무역풍 ←</text><text x=\"92\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">따뜻한 온수풀</text><text x=\"264\" y=\"150\" text-anchor=\"middle\" class=\"dg-sub\">찬물 용승 ↑</text></g><g class=\"dg-mode-only-b\"><path d=\"M124,114 L312,114 L312,146 Q206,144 124,114 Z\" class=\"dg-hl-fill\"/><path d=\"M106,86 L254,86\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M126,128 L272,128\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M246,108 Q240,86 247,64\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M268,108 Q262,86 269,64\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><ellipse cx=\"256\" cy=\"48\" rx=\"34\" ry=\"12\" class=\"dg-box\"/><text x=\"256\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-warm\">동쪽 폭우!</text><text x=\"72\" y=\"56\" text-anchor=\"middle\" class=\"dg-tag-warm\">서쪽 가뭄·산불</text><text x=\"164\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">무역풍 약화 → 온수 동진</text><text x=\"226\" y=\"158\" text-anchor=\"middle\" class=\"dg-sub\">찬물 용승 억제 · 어획 급감</text></g></svg>"
  }
});
}
