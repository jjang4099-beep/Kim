/* pack_mech.js — 기계 · 자동차 · 선박 · 항공 · 철도 · 출근길 공학 원리 도식 (28종) */
'use strict';
if (typeof Mob !== 'undefined' && Mob._DIAGRAMS) {
  Object.assign(Mob._DIAGRAMS, {
  "ME_001": {
    "id": "ME_001",
    "course": "mech_machines",
    "kicker": "움직이는 원리 도식 · 기계는 어떻게 움직이나",
    "title": "아르키메데스의 지렛대 — 힘과 거리의 균형",
    "modes": [
      {
        "id": "a",
        "label": "긴 팔 (작은 힘)",
        "caption": "받침점에서 3배 먼 곳을 누르면 3분의 1 힘(100N)만으로도 300N 돌을 거뜬히 들어 올릴 수 있어요."
      },
      {
        "id": "b",
        "label": "같은 팔 (큰 힘)",
        "caption": "받침점이 정중앙에 있으면 양쪽 거리가 같아져, 300N 돌을 들려면 똑같이 300N의 큰 힘으로 눌러야 해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-me_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"받침점 위치에 따라 지렛대에 필요한 힘의 크기가 달라지는 토크 균형 도식\"><defs><pattern id=\"dgG_ME_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_ME_001)\"/><line x1=\"24\" y1=\"154\" x2=\"316\" y2=\"154\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><polygon points=\"112,118 96,154 128,154\" class=\"dg-hl-fill\"/><line x1=\"52\" y1=\"114\" x2=\"292\" y2=\"114\" class=\"dg-ink\"/><rect x=\"48\" y=\"76\" width=\"42\" height=\"36\" rx=\"6\" class=\"dg-box\"/><text x=\"69\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">300N</text><path d=\"M69,68 L69,36 M62,45 L69,34 L76,45\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M280,58 L280,104 M273,95 L280,106 L287,95\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"280\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">100N 누름</text><line x1=\"69\" y1=\"128\" x2=\"110\" y2=\"128\" class=\"dg-ink-thin\"/><text x=\"90\" y=\"142\" text-anchor=\"middle\" class=\"dg-sub\">1L</text><line x1=\"114\" y1=\"128\" x2=\"280\" y2=\"128\" class=\"dg-ink-thin\"/><text x=\"197\" y=\"142\" text-anchor=\"middle\" class=\"dg-tag-blue\">3L (거리 3배)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">300N × 1L = 100N × 3L</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">팔이 3배 길면 힘은 1/3로 줄어요</text></g><g class=\"dg-mode-only-b\"><polygon points=\"170,118 154,154 186,154\" class=\"dg-hl-fill\"/><line x1=\"64\" y1=\"114\" x2=\"276\" y2=\"114\" class=\"dg-ink\"/><rect x=\"68\" y=\"76\" width=\"42\" height=\"36\" rx=\"6\" class=\"dg-box\"/><text x=\"89\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">300N</text><path d=\"M89,68 L89,36 M82,45 L89,34 L96,45\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M251,46 L251,104 M242,93 L251,106 L260,93\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M251,46 L251,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"251\" y=\"38\" text-anchor=\"middle\" class=\"dg-tag-warm\">300N 큰 힘!</text><line x1=\"89\" y1=\"128\" x2=\"168\" y2=\"128\" class=\"dg-ink-thin\"/><text x=\"128\" y=\"142\" text-anchor=\"middle\" class=\"dg-sub\">2L</text><line x1=\"172\" y1=\"128\" x2=\"251\" y2=\"128\" class=\"dg-ink-thin\"/><text x=\"212\" y=\"142\" text-anchor=\"middle\" class=\"dg-sub\">2L</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-lbl\">300N × 2L = 300N × 2L</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">거리가 같으면 힘의 이득이 없어요</text></g></svg>"
  },
  "ME_003": {
    "id": "ME_003",
    "course": "mech_machines",
    "kicker": "움직이는 원리 도식 · 기계는 어떻게 움직이나",
    "title": "다빈치의 볼 베어링 — 미끄럼 vs 구름 마찰",
    "modes": [
      {
        "id": "a",
        "label": "베어링 없음 (미끄럼)",
        "caption": "회전축이 바깥 틀에 넓게 맞닿아 끌리며 돌아가면 큰 미끄럼 마찰과 뜨거운 열이 생겨 빨리 닳아요."
      },
      {
        "id": "b",
        "label": "볼 베어링 (구름)",
        "caption": "축과 바깥 틀 사이에 작은 강철 구슬을 넣으면 점으로 닿아 굴러가므로 마찰과 발열이 획기적으로 줄어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-me_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"축이 직접 닿는 미끄럼 마찰과 구슬이 굴러가는 볼 베어링의 마찰 감소 비교 도식\"><defs><pattern id=\"dgG_ME_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_ME_003)\"/><g class=\"dg-mode-only-a\"><circle cx=\"124\" cy=\"96\" r=\"52\" class=\"dg-box\"/><circle cx=\"124\" cy=\"96\" r=\"36\" class=\"dg-heat-ring\"/><g class=\"dg-spin-slow\"><circle cx=\"124\" cy=\"96\" r=\"34\" class=\"dg-gear-out\"/><line x1=\"104\" y1=\"96\" x2=\"144\" y2=\"96\" class=\"dg-ink\"/><line x1=\"124\" y1=\"76\" x2=\"124\" y2=\"116\" class=\"dg-ink\"/><circle cx=\"124\" cy=\"96\" r=\"7\" class=\"dg-box\"/></g><path d=\"M114,54 Q110,44 116,36\" class=\"dg-steam dg-steam--1\"/><path d=\"M134,54 Q130,44 136,36\" class=\"dg-steam dg-steam--2\"/><path d=\"M184,82 L222,82\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"226\" y=\"52\" width=\"94\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"273\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">미끄럼 마찰</text><text x=\"273\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">면 전체가 긁힘</text><text x=\"273\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">열·마모 큼</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">축과 틀이 직접 비벼 에너지가 열로 새요</text></g><g class=\"dg-mode-only-b\"><circle cx=\"124\" cy=\"96\" r=\"54\" class=\"dg-box\"/><circle cx=\"124\" cy=\"96\" r=\"42\" fill=\"none\" class=\"dg-ink-thin\"/><g class=\"dg-spin-fast\"><circle cx=\"124\" cy=\"61\" r=\"7\" class=\"dg-hl-fill\"/><circle cx=\"154\" cy=\"78\" r=\"7\" class=\"dg-hl-fill\"/><circle cx=\"154\" cy=\"114\" r=\"7\" class=\"dg-hl-fill\"/><circle cx=\"124\" cy=\"131\" r=\"7\" class=\"dg-hl-fill\"/><circle cx=\"94\" cy=\"114\" r=\"7\" class=\"dg-hl-fill\"/><circle cx=\"94\" cy=\"78\" r=\"7\" class=\"dg-hl-fill\"/></g><g class=\"dg-spin-fast-rev\"><circle cx=\"124\" cy=\"96\" r=\"26\" class=\"dg-gear-drv\"/><line x1=\"110\" y1=\"96\" x2=\"138\" y2=\"96\" class=\"dg-ink\"/><line x1=\"124\" y1=\"82\" x2=\"124\" y2=\"110\" class=\"dg-ink\"/><circle cx=\"124\" cy=\"96\" r=\"6\" class=\"dg-box\"/></g><path d=\"M184,82 L222,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"226\" y=\"52\" width=\"94\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"273\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-blue\">구름 마찰</text><text x=\"273\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">구슬 점 접촉</text><text x=\"273\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">부드러운 고속</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">구슬이 굴러 마찰을 수십 분의 1로 줄여요</text></g></svg>"
  },
  "ME_004": {
    "id": "ME_004",
    "course": "mech_machines",
    "kicker": "움직이는 원리 도식 · 기계는 어떻게 움직이나",
    "title": "와트의 증기기관 — 실린더와 분리 응축기",
    "modes": [
      {
        "id": "a",
        "label": "뉴커먼 (실린더 냉각)",
        "caption": "증기를 넣은 실린더에 찬물을 직접 뿌려 식혔기 때문에, 매 행정마다 실린더를 다시 데우느라 석탄이 엄청나게 들었어요."
      },
      {
        "id": "b",
        "label": "와트 (분리 응축기)",
        "caption": "증기를 식히는 응축기를 바깥에 따로 떼어 놓아 실린더가 늘 뜨겁게 유지되면서 연료 소모가 4분의 1로 줄었어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-me_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"뉴커먼의 단일 실린더 냉각 방식과 와트의 분리 응축기 열효율 비교 도식\"><defs><pattern id=\"dgG_ME_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_ME_004)\"/><g class=\"dg-mode-only-a\"><rect x=\"26\" y=\"96\" width=\"68\" height=\"52\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"60\" y=\"120\" text-anchor=\"middle\" class=\"dg-lbl\">보일러</text><text x=\"60\" y=\"135\" text-anchor=\"middle\" class=\"dg-sub\">석탄 과다</text><path d=\"M94,116 L138,116\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M94,116 L138,116\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"138\" y=\"44\" width=\"76\" height=\"104\" rx=\"6\" class=\"dg-cold-zone\"/><rect x=\"144\" y=\"62\" width=\"64\" height=\"14\" rx=\"2\" class=\"dg-box\"/><line x1=\"176\" y1=\"28\" x2=\"176\" y2=\"62\" class=\"dg-ink\"/><path d=\"M254,104 L214,104\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M254,104 L214,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"162\" cy=\"112\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"186\" cy=\"118\" r=\"3\" class=\"dg-bub dg-bub--2\"/><text x=\"176\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">실린더</text><text x=\"176\" y=\"134\" text-anchor=\"middle\" class=\"dg-tag-blue\">매번 식힘!</text><text x=\"278\" y=\"98\" text-anchor=\"middle\" class=\"dg-tag-blue\">찬물</text><text x=\"278\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">직접 분사</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">뜨겁다 차갑다 반복 → 열 대부분 낭비</text></g><g class=\"dg-mode-only-b\"><rect x=\"20\" y=\"96\" width=\"64\" height=\"52\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"52\" y=\"120\" text-anchor=\"middle\" class=\"dg-lbl\">보일러</text><text x=\"52\" y=\"135\" text-anchor=\"middle\" class=\"dg-sub\">연료 절감</text><path d=\"M84,116 L116,116\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M84,116 L116,116\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"116\" y=\"44\" width=\"68\" height=\"104\" rx=\"6\" class=\"dg-eng-pipe-ex\"/><rect x=\"122\" y=\"62\" width=\"56\" height=\"14\" rx=\"2\" class=\"dg-box\"/><line x1=\"150\" y1=\"28\" x2=\"150\" y2=\"62\" class=\"dg-ink\"/><path d=\"M140,122 Q136,112 142,102\" class=\"dg-steam dg-steam--1\"/><path d=\"M160,122 Q156,112 162,102\" class=\"dg-steam dg-steam--2\"/><text x=\"150\" y=\"95\" text-anchor=\"middle\" class=\"dg-tag-warm\">항상 고온</text><path d=\"M184,114 L232,114\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M184,114 L232,114\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"232\" y=\"76\" width=\"82\" height=\"72\" rx=\"8\" class=\"dg-pot-water\"/><rect x=\"232\" y=\"76\" width=\"82\" height=\"72\" rx=\"8\" fill=\"none\" class=\"dg-ink\"/><circle cx=\"258\" cy=\"126\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"284\" cy=\"130\" r=\"3\" class=\"dg-bub dg-bub--3\"/><text x=\"273\" y=\"100\" text-anchor=\"middle\" class=\"dg-tag-blue\">분리 응축기</text><text x=\"273\" y=\"116\" text-anchor=\"middle\" class=\"dg-sub\">증기만 냉각</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">실린더 보온 + 별도 응축 → 석탄 75%↓</text></g></svg>"
  },
  "ME_006": {
    "id": "ME_006",
    "course": "mech_machines",
    "kicker": "움직이는 원리 도식 · 기계는 어떻게 움직이나",
    "title": "카르노 열기관 — 온도 차가 정하는 최대 효율",
    "modes": [
      {
        "id": "a",
        "label": "작은 온도 차 (저효율)",
        "caption": "뜨거운 쪽과 차가운 쪽의 온도 차이가 작으면 들어온 열의 대부분이 그냥 버려지고 일로 바뀌는 몫은 적어요."
      },
      {
        "id": "b",
        "label": "큰 온도 차 (고효율)",
        "caption": "온도 차이를 크게 벌릴수록 일로 전환되는 비율이 커져요. 단, 절대영도가 아닌 한 효율 100%는 불가능해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-me_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"고열원과 저열원의 온도 차이에 따라 열기관의 일 전환 효율이 달라지는 카르노 원리 도식\"><defs><pattern id=\"dgG_ME_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_ME_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"48\" y=\"20\" width=\"136\" height=\"30\" rx=\"6\" class=\"dg-eng-pipe-ex\"/><text x=\"116\" y=\"39\" text-anchor=\"middle\" class=\"dg-lbl\">고열원 (120°C)</text><path d=\"M116,50 L116,74\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M116,50 L116,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><g class=\"dg-spin-slow\"><circle cx=\"116\" cy=\"96\" r=\"22\" class=\"dg-box\"/><line x1=\"104\" y1=\"96\" x2=\"128\" y2=\"96\" class=\"dg-ink\"/><line x1=\"116\" y1=\"84\" x2=\"116\" y2=\"108\" class=\"dg-ink\"/></g><path d=\"M138,96 L216,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"220\" y=\"78\" width=\"94\" height=\"36\" rx=\"6\" class=\"dg-box\"/><text x=\"267\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">작은 일 (W)</text><text x=\"267\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">최대 효율 ~20%</text><path d=\"M116,118 L116,144\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M116,118 L116,144\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"48\" y=\"144\" width=\"136\" height=\"28\" rx=\"6\" class=\"dg-pot-water\"/><rect x=\"48\" y=\"144\" width=\"136\" height=\"28\" rx=\"6\" fill=\"none\" class=\"dg-ink\"/><text x=\"116\" y=\"162\" text-anchor=\"middle\" class=\"dg-tag-blue\">저열원 (40°C · 폐열 큼)</text><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-sub\">온도 차가 작으면 열 대부분 버려짐</text></g><g class=\"dg-mode-only-b\"><rect x=\"48\" y=\"20\" width=\"136\" height=\"30\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"116\" y=\"39\" text-anchor=\"middle\" class=\"dg-tag-warm\">고열원 (600°C)</text><path d=\"M116,50 L116,74\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M116,50 L116,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><g class=\"dg-spin-fast\"><circle cx=\"116\" cy=\"96\" r=\"22\" class=\"dg-hl-fill\"/><line x1=\"104\" y1=\"96\" x2=\"128\" y2=\"96\" class=\"dg-ink\"/><line x1=\"116\" y1=\"84\" x2=\"116\" y2=\"108\" class=\"dg-ink\"/></g><path d=\"M138,96 L216,96\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M138,96 L216,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"220\" y=\"74\" width=\"94\" height=\"44\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"267\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 일 (W)</text><text x=\"267\" y=\"109\" text-anchor=\"middle\" class=\"dg-lbl\">최대 효율 ~66%</text><path d=\"M116,118 L116,144\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"48\" y=\"144\" width=\"136\" height=\"28\" rx=\"6\" class=\"dg-pot-water\"/><rect x=\"48\" y=\"144\" width=\"136\" height=\"28\" rx=\"6\" fill=\"none\" class=\"dg-ink\"/><text x=\"116\" y=\"162\" text-anchor=\"middle\" class=\"dg-tag-blue\">저열원 (20°C · 폐열 필수)</text><text x=\"170\" y=\"190\" text-anchor=\"middle\" class=\"dg-tag-blue\">온도 차 클수록 효율↑ (100% 불가)</text></g></svg>"
  },
  "MC_001": {
    "id": "MC_001",
    "course": "mech_commute",
    "kicker": "움직이는 원리 도식 · 출근길의 공학",
    "title": "교통카드 — 배터리 없는 유도전류 통신",
    "modes": [
      {
        "id": "a",
        "label": "단말기 밖 (대기)",
        "caption": "교통카드 안에는 배터리가 없고 얇은 구리 코일과 칩만 있어요. 단말기에서 멀리 있을 땐 전류가 흐르지 않아요."
      },
      {
        "id": "b",
        "label": "태그 순간 (유도전류)",
        "caption": "단말기가 1초에 1,356만 번 흔드는 자기장이 카드 코일에 전류를 일으켜 칩을 깨우고, 잔액 정보를 돌려보내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mc_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"배터리 없는 교통카드가 단말기 자기장으로부터 코일 유도전류를 받아 통신하는 원리 도식\"><defs><pattern id=\"dgG_MC_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MC_001)\"/><rect x=\"22\" y=\"48\" width=\"76\" height=\"94\" rx=\"8\" class=\"dg-box\"/><rect x=\"34\" y=\"62\" width=\"52\" height=\"44\" rx=\"6\" class=\"dg-coil-box\"/><circle cx=\"60\" cy=\"84\" r=\"14\" class=\"dg-coil-ring\"/><circle cx=\"60\" cy=\"84\" r=\"8\" class=\"dg-coil-ring\"/><text x=\"60\" y=\"124\" text-anchor=\"middle\" class=\"dg-lbl\">개찰구 단말기</text><text x=\"60\" y=\"136\" text-anchor=\"middle\" class=\"dg-sub\">13.56MHz</text><g class=\"dg-mode-only-a\"><path d=\"M106,66 Q124,84 106,102\" class=\"dg-mag\"/><path d=\"M118,58 Q140,84 118,110\" class=\"dg-mag dg-mag--2\"/><rect x=\"212\" y=\"52\" width=\"104\" height=\"66\" rx=\"7\" class=\"dg-box\"/><rect x=\"220\" y=\"60\" width=\"88\" height=\"50\" rx=\"4\" class=\"dg-coil-ring\"/><rect x=\"250\" y=\"76\" width=\"26\" height=\"18\" rx=\"3\" class=\"dg-box\"/><text x=\"263\" y=\"88\" text-anchor=\"middle\" class=\"dg-sub\">칩 OFF</text><text x=\"264\" y=\"134\" text-anchor=\"middle\" class=\"dg-lbl\">교통카드 (배터리 0)</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">자기장 밖 — 카드 코일 전류 0</text></g><g class=\"dg-mode-only-b\"><path d=\"M102,64 Q122,84 102,104\" class=\"dg-mag\"/><path d=\"M114,56 Q138,84 114,112\" class=\"dg-mag dg-mag--2\"/><rect x=\"136\" y=\"52\" width=\"118\" height=\"74\" rx=\"7\" class=\"dg-box\"/><rect x=\"144\" y=\"60\" width=\"102\" height=\"58\" rx=\"4\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"178\" y=\"78\" width=\"34\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"195\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-warm\">칩 ON</text><path d=\"M136,42 Q118,30 98,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-blue\">카드 번호·잔액 응답 (삑!)</text><text x=\"288\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-warm\">유도전류</text><text x=\"288\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">코일 순환</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">자기장 → 유도전류 → 칩 깨어남!</text></g></svg>"
  },
  "MC_002": {
    "id": "MC_002",
    "course": "mech_commute",
    "kicker": "움직이는 원리 도식 · 출근길의 공학",
    "title": "지하철 회생 제동 — 멈추는 힘으로 옆 열차 밀기",
    "modes": [
      {
        "id": "a",
        "label": "가속 주행 (전력 소비)",
        "caption": "열차가 출발할 때는 머리 위 전차선에서 전기를 끌어와 모터를 돌려 바퀴를 힘차게 가속해요."
      },
      {
        "id": "b",
        "label": "감속 제동 (가선 회생)",
        "caption": "역에 들어오며 감속할 땐 모터가 발전기로 바뀌어 전기를 만들고, 전차선으로 되돌려 출발하는 옆 열차에 보내요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mc_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"지하철이 회생 제동으로 만든 전기를 전차선으로 되돌려 옆 열차에 공급하는 도식\"><defs><pattern id=\"dgG_MC_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MC_002)\"/><line x1=\"20\" y1=\"146\" x2=\"320\" y2=\"146\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><path d=\"M24,36 L170,36 L170,76\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M24,36 L170,36 L170,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"96\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">변전소 전력 공급 →</text><rect x=\"104\" y=\"76\" width=\"132\" height=\"52\" rx=\"8\" class=\"dg-box\"/><rect x=\"144\" y=\"88\" width=\"52\" height=\"26\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"105\" text-anchor=\"middle\" class=\"dg-lbl\">모터 구동</text><g class=\"dg-spin-fast\"><circle cx=\"130\" cy=\"136\" r=\"10\" class=\"dg-ev-wheel\"/><line x1=\"124\" y1=\"136\" x2=\"136\" y2=\"136\" class=\"dg-ink-thin\"/></g><g class=\"dg-spin-fast\"><circle cx=\"210\" cy=\"136\" r=\"10\" class=\"dg-ev-wheel\"/><line x1=\"204\" y1=\"136\" x2=\"216\" y2=\"136\" class=\"dg-ink-thin\"/></g><path d=\"M246,102 L296,102 M288,96 L298,102 L288,108\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">전기 에너지 → 바퀴 회전 운동으로 가속</text></g><g class=\"dg-mode-only-b\"><path d=\"M86,78 L86,36 L254,36 L254,78\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M86,78 L86,36 L254,36 L254,78\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">전차선으로 회생 전력 전송 →</text><rect x=\"28\" y=\"78\" width=\"116\" height=\"50\" rx=\"8\" class=\"dg-box\"/><rect x=\"50\" y=\"90\" width=\"72\" height=\"24\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"86\" y=\"106\" text-anchor=\"middle\" class=\"dg-tag-blue\">발전기(감속)</text><g class=\"dg-spin-slow\"><circle cx=\"54\" cy=\"136\" r=\"9\" class=\"dg-ev-wheel\"/><line x1=\"48\" y1=\"136\" x2=\"60\" y2=\"136\" class=\"dg-ink-thin\"/></g><g class=\"dg-spin-slow\"><circle cx=\"118\" cy=\"136\" r=\"9\" class=\"dg-ev-wheel\"/><line x1=\"112\" y1=\"136\" x2=\"124\" y2=\"136\" class=\"dg-ink-thin\"/></g><rect x=\"196\" y=\"78\" width=\"116\" height=\"50\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"254\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">출발 열차</text><text x=\"254\" y=\"115\" text-anchor=\"middle\" class=\"dg-sub\">되돌린 전기 재사용</text><g class=\"dg-spin-fast\"><circle cx=\"222\" cy=\"136\" r=\"9\" class=\"dg-ev-wheel\"/><line x1=\"216\" y1=\"136\" x2=\"228\" y2=\"136\" class=\"dg-ink-thin\"/></g><g class=\"dg-spin-fast\"><circle cx=\"286\" cy=\"136\" r=\"9\" class=\"dg-ev-wheel\"/><line x1=\"280\" y1=\"136\" x2=\"292\" y2=\"136\" class=\"dg-ink-thin\"/></g><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">제동 전력으로 출발 열차를 밀어요</text></g></svg>"
  },
  "MC_003": {
    "id": "MC_003",
    "course": "mech_commute",
    "kicker": "움직이는 원리 도식 · 출근길의 공학",
    "title": "에스컬레이터 — 앞·뒷바퀴 두 궤도의 순환",
    "modes": [
      {
        "id": "a",
        "label": "경사 구간 (계단 형성)",
        "caption": "발판마다 앞바퀴와 뒷바퀴가 서로 다른 높이의 두 궤도를 타기 때문에 경사면에서 발판이 수평 계단처럼 계단식으로 서요."
      },
      {
        "id": "b",
        "label": "끝단 평탄화 & 하부 귀환",
        "caption": "승하차 끝에서 두 궤도가 나란해지면 계단이 평평한 바닥처럼 눕고, 톱니바퀴를 돌아 아래쪽 고리로 출발점에 돌아가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mc_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"에스컬레이터 발판의 앞뒤 바퀴가 이중 궤도를 타고 계단을 이루었다가 끝단에서 평평해져 순환하는 도식\"><defs><pattern id=\"dgG_MC_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MC_003)\"/><g class=\"dg-mode-only-a\"><path d=\"M42,146 L254,54\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M42,146 L254,54\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M62,158 L274,66\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M62,158 L274,66\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"68,128 112,128 112,144\" class=\"dg-box\"/><circle cx=\"74\" cy=\"132\" r=\"4\" class=\"dg-pol-m\"/><circle cx=\"106\" cy=\"140\" r=\"4\" class=\"dg-pol-p\"/><polygon points=\"128,102 172,102 172,118\" class=\"dg-hl-fill\"/><circle cx=\"134\" cy=\"106\" r=\"4\" class=\"dg-pol-m\"/><circle cx=\"166\" cy=\"114\" r=\"4\" class=\"dg-pol-p\"/><polygon points=\"188,76 232,76 232,92\" class=\"dg-box\"/><circle cx=\"194\" cy=\"80\" r=\"4\" class=\"dg-pol-m\"/><circle cx=\"226\" cy=\"88\" r=\"4\" class=\"dg-pol-p\"/><text x=\"96\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">앞바퀴 궤도 (위)</text><text x=\"258\" y=\"118\" text-anchor=\"middle\" class=\"dg-tag-warm\">뒷바퀴 궤도 (아래)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">두 궤도 높이 차 → 수평 계단 형성</text></g><g class=\"dg-mode-only-b\"><path d=\"M36,68 L266,68 Q296,68 296,98 Q296,128 266,128 L36,128\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M36,68 L266,68\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M266,128 L36,128\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"48\" y=\"56\" width=\"46\" height=\"12\" rx=\"2\" class=\"dg-box\"/><rect x=\"104\" y=\"56\" width=\"46\" height=\"12\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"160\" y=\"56\" width=\"46\" height=\"12\" rx=\"2\" class=\"dg-box\"/><rect x=\"156\" y=\"128\" width=\"46\" height=\"12\" rx=\"2\" class=\"dg-pot-water\"/><rect x=\"94\" y=\"128\" width=\"46\" height=\"12\" rx=\"2\" class=\"dg-pot-water\"/><g class=\"dg-spin-slow\"><circle cx=\"276\" cy=\"98\" r=\"20\" class=\"dg-gear-drv\"/><line x1=\"264\" y1=\"98\" x2=\"288\" y2=\"98\" class=\"dg-ink\"/><line x1=\"276\" y1=\"86\" x2=\"276\" y2=\"110\" class=\"dg-ink\"/></g><text x=\"130\" y=\"40\" text-anchor=\"middle\" class=\"dg-tag-blue\">두 궤도가 나란해져 납작한 바닥으로 변신</text><text x=\"130\" y=\"158\" text-anchor=\"middle\" class=\"dg-tag-warm\">← 기계 아래로 뒤집혀 출발점으로 순환</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">발판은 아래 고리로 끝없이 순환해요</text></g></svg>"
  },
  "MC_005": {
    "id": "MC_005",
    "course": "mech_commute",
    "kicker": "움직이는 원리 도식 · 출근길의 공학",
    "title": "엘리베이터 — 균형추와 비상 정지 장치",
    "modes": [
      {
        "id": "a",
        "label": "정상 운행 (균형추)",
        "caption": "로프 반대편에 칸 무게와 정원 절반을 합친 균형추가 매달려 있어, 모터는 양쪽의 무게 차이만큼만 가볍게 일해요."
      },
      {
        "id": "b",
        "label": "과속 비상 (조속기 잠금)",
        "caption": "줄이 끊어져 칸이 정해진 속도보다 빨라지면 꼭대기 조속기가 감지해, 칸 아래 비상 쐐기가 양쪽 레일을 꽉 물어 멈춰요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-mc_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"엘리베이터의 균형추 절전 구조와 과속 시 조속기 비상 쐐기 정지 장치 도식\"><defs><pattern id=\"dgG_MC_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_MC_005)\"/><g class=\"dg-mode-only-a\"><g class=\"dg-spin-slow\"><circle cx=\"170\" cy=\"42\" r=\"20\" class=\"dg-gear-drv\"/><line x1=\"158\" y1=\"42\" x2=\"182\" y2=\"42\" class=\"dg-ink\"/><line x1=\"170\" y1=\"30\" x2=\"170\" y2=\"54\" class=\"dg-ink\"/></g><path d=\"M150,42 L110,42 L110,84\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M190,42 L230,42 L230,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"78\" y=\"84\" width=\"64\" height=\"64\" rx=\"6\" class=\"dg-box\"/><text x=\"110\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">승강기 칸</text><text x=\"110\" y=\"128\" text-anchor=\"middle\" class=\"dg-sub\">칸 + 승객</text><rect x=\"210\" y=\"96\" width=\"40\" height=\"52\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"230\" y=\"120\" text-anchor=\"middle\" class=\"dg-lbl\">균형추</text><text x=\"230\" y=\"134\" text-anchor=\"middle\" class=\"dg-sub\">정원 50%</text><text x=\"170\" y=\"18\" text-anchor=\"middle\" class=\"dg-tag-blue\">모터 (무게 차이만 구동)</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">균형추로 무게를 상쇄해 절전 운행</text></g><g class=\"dg-mode-only-b\"><line x1=\"104\" y1=\"24\" x2=\"104\" y2=\"164\" class=\"dg-ink\"/><line x1=\"216\" y1=\"24\" x2=\"216\" y2=\"164\" class=\"dg-ink\"/><g class=\"dg-spin-fast\"><circle cx=\"268\" cy=\"46\" r=\"16\" class=\"dg-gear-out\"/><line x1=\"258\" y1=\"46\" x2=\"278\" y2=\"46\" class=\"dg-ink\"/><line x1=\"268\" y1=\"36\" x2=\"268\" y2=\"56\" class=\"dg-ink\"/></g><text x=\"268\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">조속기</text><text x=\"268\" y=\"89\" text-anchor=\"middle\" class=\"dg-sub\">과속 감지!</text><path d=\"M252,46 L160,46 L160,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"116\" y=\"72\" width=\"88\" height=\"64\" rx=\"6\" class=\"dg-box\"/><text x=\"160\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">비상 정지!</text><text x=\"160\" y=\"116\" text-anchor=\"middle\" class=\"dg-sub\">레일 양쪽 밀착</text><polygon points=\"104,132 120,124 120,144\" class=\"dg-hl-fill\"/><polygon points=\"216,132 200,124 200,144\" class=\"dg-hl-fill\"/><path d=\"M126,136 L108,136 M194,136 L212,136\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"58\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">가이드</text><text x=\"58\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">강철 레일</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">과속 시 비상 쐐기가 레일을 잠가요</text></g></svg>"
  },
  "CAR_002": {
    "id": "CAR_002",
    "course": "car_science",
    "kicker": "움직이는 원리 도식 · 자동차의 과학",
    "title": "아커만 조향 — 안쪽 바퀴가 더 꺾이는 이유",
    "modes": [
      {
        "id": "a",
        "label": "평행 조향 (타이어 끌림)",
        "caption": "양 앞바퀴가 똑같은 각도로 꺾이면 두 바퀴의 회전 중심이 서로 어긋나 타이어가 아스팔트를 옆으로 밀며 닳아요."
      },
      {
        "id": "b",
        "label": "아커만 조향 (단일 중심)",
        "caption": "안쪽 앞바퀴를 바깥쪽보다 더 크게 꺾어 주면 네 바퀴의 연장선이 단 하나의 회전 중심 O에서 만나 매끄럽게 돌아요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-car_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"평행 조향의 회전 중심 어긋남과 아커만 조향의 단일 회전 중심 일치 비교 도식\"><defs><pattern id=\"dgG_CAR_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_CAR_002)\"/><g class=\"dg-mode-only-a\"><rect x=\"184\" y=\"46\" width=\"82\" height=\"104\" rx=\"10\" class=\"dg-box\"/><rect x=\"180\" y=\"122\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"260\" y=\"122\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/><g transform=\"translate(185,68) rotate(-25)\"><rect x=\"-5\" y=\"-12\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/></g><g transform=\"translate(265,68) rotate(-25)\"><rect x=\"-5\" y=\"-12\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/></g><line x1=\"34\" y1=\"134\" x2=\"268\" y2=\"134\" class=\"dg-ink-thin\"/><path d=\"M185,68 L44,134\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M265,68 L124,134\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"44\" cy=\"134\" r=\"5\" class=\"dg-pol-p\"/><circle cx=\"124\" cy=\"134\" r=\"5\" class=\"dg-pol-p\"/><text x=\"84\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-warm\">중심 2개로 어긋남!</text><text x=\"185\" y=\"36\" text-anchor=\"middle\" class=\"dg-sub\">25°</text><text x=\"265\" y=\"36\" text-anchor=\"middle\" class=\"dg-sub\">25° (동일)</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-warm\">회전 반경 불일치 → 타이어 끌림</text></g><g class=\"dg-mode-only-b\"><rect x=\"184\" y=\"46\" width=\"82\" height=\"104\" rx=\"10\" class=\"dg-box\"/><rect x=\"180\" y=\"122\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/><rect x=\"260\" y=\"122\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/><g transform=\"translate(185,68) rotate(-36)\"><rect x=\"-5\" y=\"-12\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/></g><g transform=\"translate(265,68) rotate(-22)\"><rect x=\"-5\" y=\"-12\" width=\"10\" height=\"24\" rx=\"2\" class=\"dg-hl-fill\"/></g><line x1=\"60\" y1=\"134\" x2=\"268\" y2=\"134\" class=\"dg-ink-thin\"/><path d=\"M185,68 L94,134\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M265,68 L94,134\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><g class=\"dg-spin-slow\"><circle cx=\"94\" cy=\"134\" r=\"10\" class=\"dg-gear-drv\"/><circle cx=\"94\" cy=\"134\" r=\"3.5\" class=\"dg-pol-m\"/></g><text x=\"94\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-blue\">단일 회전 중심 O</text><text x=\"185\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">36° (안쪽)</text><text x=\"265\" y=\"36\" text-anchor=\"middle\" class=\"dg-sub\">22° (바깥)</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">한 중심 O 일치 → 끌림 없이 회전</text></g></svg>"
  },
  "CAR_005": {
    "id": "CAR_005",
    "course": "car_science",
    "kicker": "움직이는 원리 도식 · 자동차의 과학",
    "title": "서스펜션 — 스프링 충격 흡수와 댐퍼 감쇠",
    "modes": [
      {
        "id": "a",
        "label": "스프링만 있을 때",
        "caption": "강철 스프링이 방지턱 충격은 흡수하지만, 에너지를 빼낼 곳이 없어 차체가 오랫동안 통통 튀며 출렁여요."
      },
      {
        "id": "b",
        "label": "스프링 + 댐퍼 (완성)",
        "caption": "쇼크업소버(댐퍼) 안의 오일이 좁은 구멍을 지나며 진동 에너지를 열로 바꾸어 한 번 만에 차체를 안정시켜요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-car_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"스프링 단독일 때의 지속 출렁임과 쇼크업소버 댐퍼가 결합된 빠른 진동 감쇠 비교 도식\"><defs><pattern id=\"dgG_CAR_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_CAR_005)\"/><rect x=\"22\" y=\"30\" width=\"96\" height=\"20\" rx=\"4\" class=\"dg-box\"/><text x=\"70\" y=\"44\" text-anchor=\"middle\" class=\"dg-lbl\">차체</text><rect x=\"22\" y=\"138\" width=\"96\" height=\"16\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"70\" y=\"150\" text-anchor=\"middle\" class=\"dg-sub\">바퀴 · 노면 충격</text><line x1=\"138\" y1=\"96\" x2=\"318\" y2=\"96\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><path d=\"M70,50 L70,62 L56,70 L84,82 L56,94 L84,106 L56,118 L70,126 L70,138\" fill=\"none\" class=\"dg-ink\"/><text x=\"70\" y=\"168\" text-anchor=\"middle\" class=\"dg-tag-warm\">스프링 단독</text><path d=\"M144,96 Q160,36 176,96 T208,96 T240,96 T272,96 T304,96\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M144,96 Q160,36 176,96 T208,96 T240,96 T272,96 T304,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"228\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-warm\">차체 흔들림 파형 (안 멈춤)</text><text x=\"228\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">방지턱 이후에도 계속 출렁여요</text></g><g class=\"dg-mode-only-b\"><path d=\"M48,50 L48,62 L38,70 L58,82 L38,94 L58,106 L38,118 L48,126 L48,138\" fill=\"none\" class=\"dg-ink\"/><rect x=\"76\" y=\"76\" width=\"24\" height=\"62\" rx=\"3\" class=\"dg-pot-water\"/><rect x=\"76\" y=\"76\" width=\"24\" height=\"62\" rx=\"3\" fill=\"none\" class=\"dg-ink\"/><line x1=\"88\" y1=\"50\" x2=\"88\" y2=\"98\" class=\"dg-ink\"/><rect x=\"79\" y=\"96\" width=\"18\" height=\"7\" rx=\"1\" class=\"dg-hl-fill\"/><text x=\"70\" y=\"168\" text-anchor=\"middle\" class=\"dg-tag-blue\">스프링 + 오일 댐퍼</text><path d=\"M144,96 Q162,40 180,96 Q196,120 212,96 Q226,88 242,96 L312,96\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M144,96 Q162,40 180,96 Q196,120 212,96 Q226,88 242,96 L312,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"228\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">감쇠 파형 (1회 만에 안정!)</text><text x=\"228\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">오일 저항이 진동을 빠르게 감쇠!</text></g></svg>"
  },
  "CAR_007": {
    "id": "CAR_007",
    "course": "car_science",
    "kicker": "움직이는 원리 도식 · 자동차의 과학",
    "title": "차동장치(디퍼렌셜) — 양쪽 바퀴 속도 분배",
    "modes": [
      {
        "id": "a",
        "label": "직진 (좌우 같은 속도)",
        "caption": "똑바로 달릴 때는 가운데 피니언 기어가 자전하지 않고 잠긴 채 돌면서 양쪽 바퀴에 똑같은 회전수를 보내요."
      },
      {
        "id": "b",
        "label": "커브 (속도 차 자동 분배)",
        "caption": "코너에 들어서면 가운데 피니언 기어가 스스로 자전해 안쪽 바퀴는 느리게, 바깥쪽 바퀴는 빠르게 돌려 줘요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-car_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"차동장치 디퍼렌셜이 직진 시 양 바퀴를 같은 속도로 돌리고 커브 시 피니언 자전으로 속도를 다르게 분배하는 도식\"><defs><pattern id=\"dgG_CAR_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_CAR_007)\"/><rect x=\"122\" y=\"52\" width=\"96\" height=\"84\" rx=\"10\" class=\"dg-box\"/><line x1=\"74\" y1=\"94\" x2=\"136\" y2=\"94\" class=\"dg-ink\"/><line x1=\"204\" y1=\"94\" x2=\"266\" y2=\"94\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><g class=\"dg-spin-slow\"><circle cx=\"54\" cy=\"94\" r=\"22\" class=\"dg-ev-wheel\"/><line x1=\"40\" y1=\"94\" x2=\"68\" y2=\"94\" class=\"dg-ink\"/><line x1=\"54\" y1=\"80\" x2=\"54\" y2=\"108\" class=\"dg-ink\"/></g><g class=\"dg-spin-slow\"><circle cx=\"286\" cy=\"94\" r=\"22\" class=\"dg-ev-wheel\"/><line x1=\"272\" y1=\"94\" x2=\"300\" y2=\"94\" class=\"dg-ink\"/><line x1=\"286\" y1=\"80\" x2=\"286\" y2=\"108\" class=\"dg-ink\"/></g><rect x=\"136\" y=\"76\" width=\"14\" height=\"36\" rx=\"3\" class=\"dg-gear-drv\"/><rect x=\"190\" y=\"76\" width=\"14\" height=\"36\" rx=\"3\" class=\"dg-gear-drv\"/><rect x=\"154\" y=\"64\" width=\"32\" height=\"14\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"154\" y=\"110\" width=\"32\" height=\"14\" rx=\"3\" class=\"dg-hl-fill\"/><path d=\"M136,94 L76,94 M204,94 L264,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"54\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">100rpm</text><text x=\"286\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">100rpm</text><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-lbl\">피니언 자전 없음 (함께 회전)</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">직진: 양쪽 바퀴에 동일 회전 전달</text></g><g class=\"dg-mode-only-b\"><g class=\"dg-spin-slow\"><circle cx=\"54\" cy=\"94\" r=\"22\" class=\"dg-ev-wheel\"/><line x1=\"40\" y1=\"94\" x2=\"68\" y2=\"94\" class=\"dg-ink\"/><line x1=\"54\" y1=\"80\" x2=\"54\" y2=\"108\" class=\"dg-ink\"/></g><g class=\"dg-spin-fast\"><circle cx=\"286\" cy=\"94\" r=\"22\" class=\"dg-gear-out\"/><line x1=\"272\" y1=\"94\" x2=\"300\" y2=\"94\" class=\"dg-ink\"/><line x1=\"286\" y1=\"80\" x2=\"286\" y2=\"108\" class=\"dg-ink\"/></g><rect x=\"136\" y=\"76\" width=\"14\" height=\"36\" rx=\"3\" class=\"dg-gear-drv\"/><rect x=\"190\" y=\"76\" width=\"14\" height=\"36\" rx=\"3\" class=\"dg-gear-out\"/><g class=\"dg-spin-fast\"><circle cx=\"170\" cy=\"94\" r=\"16\" class=\"dg-hl-fill\"/><line x1=\"160\" y1=\"94\" x2=\"180\" y2=\"94\" class=\"dg-ink\"/><line x1=\"170\" y1=\"84\" x2=\"170\" y2=\"104\" class=\"dg-ink\"/></g><path d=\"M136,94 L76,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M204,94 L264,94\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"54\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">안쪽 70rpm</text><text x=\"286\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-warm\">바깥 130rpm</text><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-warm\">피니언 자전 → 속도 차 분배!</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">커브: 여유 회전수를 바깥쪽에 분배</text></g></svg>"
  },
  "CAR_009": {
    "id": "CAR_009",
    "course": "car_science",
    "kicker": "움직이는 원리 도식 · 자동차의 과학",
    "title": "전기차 800V 시스템 — 전류 절반, 발열 4분의 1",
    "modes": [
      {
        "id": "a",
        "label": "400V 충전 (고전류·고발열)",
        "caption": "200kW 출력을 400V로 보내려면 500A의 큰 전류가 흘러 전선 발열(I²R)이 커지고 케이블도 두껍고 무거워져요."
      },
      {
        "id": "b",
        "label": "800V 충전 (저전류·초급속)",
        "caption": "전압을 2배인 800V로 높이면 같은 200kW에 전류는 절반(250A)만 흘러 발열이 4분의 1로 줄고 초급속 충전이 가능해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-car_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"같은 200kW 충전 시 400V 고전류 고발열과 800V 저전류 저발열 비교 도식\"><defs><pattern id=\"dgG_CAR_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_CAR_009)\"/><rect x=\"22\" y=\"58\" width=\"72\" height=\"76\" rx=\"8\" class=\"dg-box\"/><text x=\"58\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">급속충전기</text><text x=\"58\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">200kW 동일</text><rect x=\"236\" y=\"58\" width=\"82\" height=\"76\" rx=\"8\" class=\"dg-ev-batt\"/><text x=\"277\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">EV 배터리</text><g class=\"dg-mode-only-a\"><path d=\"M94,96 L236,96\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M94,96 L236,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"144\" cy=\"96\" r=\"16\" class=\"dg-heat-ring\"/><circle cx=\"186\" cy=\"96\" r=\"16\" class=\"dg-heat-ring\"/><path d=\"M144,78 Q139,66 146,56\" class=\"dg-steam dg-steam--1\"/><path d=\"M186,78 Q181,66 188,56\" class=\"dg-steam dg-steam--2\"/><text x=\"165\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">400V × 500A (발열 4배)</text><text x=\"277\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">발열 제한</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-warm\">전류가 크면 발열(I²R)이 급증해요</text></g><g class=\"dg-mode-only-b\"><path d=\"M94,96 L236,96\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M94,96 L236,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"165\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">800V × 250A (발열 1/4)</text><text x=\"165\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-blue\">전류 절반 → 열 손실 75% 감소</text><text x=\"277\" y=\"110\" text-anchor=\"middle\" class=\"dg-tag-blue\">18분 초급속!</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">전압 2배 → 발열 1/4 초급속 충전</text></g></svg>"
  },
  "CAR_010": {
    "id": "CAR_010",
    "course": "car_science",
    "kicker": "움직이는 원리 도식 · 자동차의 과학",
    "title": "자율주행 센서 퓨전 — 카메라·라이다·레이더",
    "modes": [
      {
        "id": "a",
        "label": "맑은 날 (3중 정밀 인식)",
        "caption": "카메라는 신호등 색과 차선을 읽고, 라이다는 3D 입체 모양을 그리며, 레이더는 앞차 속도와 거리를 동시에 재요."
      },
      {
        "id": "b",
        "label": "안개·폭우 (레이더 보완)",
        "caption": "짙은 안개나 폭우에 카메라와 라이다 시야가 짧아져도, 전파를 쓰는 레이더가 구름을 뚫고 앞차 거리를 끝까지 지켜요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-car_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"자율주행차의 카메라, 라이다, 레이더 센서 퓨전이 맑은 날과 안개 속에서 협업하는 도식\"><defs><pattern id=\"dgG_CAR_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_CAR_010)\"/><rect x=\"22\" y=\"76\" width=\"62\" height=\"44\" rx=\"8\" class=\"dg-box\"/><text x=\"53\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">자율차</text><text x=\"53\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">퓨전 AI</text><rect x=\"264\" y=\"78\" width=\"50\" height=\"40\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"289\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">앞차</text><g class=\"dg-mode-only-a\"><polygon points=\"84,88 258,42 258,76\" class=\"dg-cold-zone\"/><path d=\"M84,98 L260,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M84,110 Q172,144 260,112\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"176\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">카메라 (색·표지판·차선)</text><text x=\"176\" y=\"90\" text-anchor=\"middle\" class=\"dg-lbl\">라이다 (3D 정밀 지도)</text><text x=\"176\" y=\"146\" text-anchor=\"middle\" class=\"dg-tag-warm\">레이더 (거리·상대속도)</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">세 센서 장점을 합쳐 도로를 읽어요</text></g><g class=\"dg-mode-only-b\"><rect x=\"144\" y=\"38\" width=\"82\" height=\"118\" rx=\"12\" class=\"dg-pot-water\"/><text x=\"185\" y=\"58\" text-anchor=\"middle\" class=\"dg-sub\">짙은 안개·폭우</text><line x1=\"84\" y1=\"84\" x2=\"148\" y2=\"74\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><text x=\"116\" y=\"70\" text-anchor=\"middle\" class=\"dg-sub\">카메라 흐림</text><line x1=\"84\" y1=\"96\" x2=\"156\" y2=\"96\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><text x=\"118\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">라이다 감쇠</text><path d=\"M84,112 L262,112\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M84,112 L262,112\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"185\" y=\"138\" text-anchor=\"middle\" class=\"dg-tag-warm\">레이더 전파 관통 감지!</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-warm\">안개에 약한 빛 센서를 레이더가 보완</text></g></svg>"
  },
  "SHP_001": {
    "id": "SHP_001",
    "course": "ship_science",
    "kicker": "움직이는 원리 도식 · 선박의 과학",
    "title": "선박의 복원력 — 파도에도 안 뒤집히는 오뚝이",
    "modes": [
      {
        "id": "a",
        "label": "수평 균형 상태",
        "caption": "배가 똑바로 떠 있을 때는 배의 무게중심(G)과 물에 잠긴 부분의 중심인 부심(B)이 한 수직선 위에 놓여 균형을 이뤄요."
      },
      {
        "id": "b",
        "label": "기울어짐 (복원 토크)",
        "caption": "파도로 배가 기울면 부심(B)이 기운 쪽으로 재빨리 옮겨가 위로 밀어 올리고, 중력(G)과 짝힘을 이루어 배를 다시 세워요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-shp_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"배가 기울었을 때 부심 이동과 메타센터 원리로 복원력이 생기는 도식\"><defs><pattern id=\"dgG_SHP_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SHP_001)\"/><rect x=\"16\" y=\"104\" width=\"308\" height=\"58\" rx=\"4\" class=\"dg-pot-water\"/><line x1=\"16\" y1=\"104\" x2=\"324\" y2=\"104\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><path d=\"M106,66 L234,66 L216,134 L124,134 Z\" class=\"dg-box\"/><line x1=\"170\" y1=\"28\" x2=\"170\" y2=\"156\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><circle cx=\"170\" cy=\"92\" r=\"6\" class=\"dg-pol-p\"/><text x=\"186\" y=\"96\" class=\"dg-tag-warm\">G (무게중심)</text><circle cx=\"170\" cy=\"122\" r=\"6\" class=\"dg-pol-m\"/><text x=\"186\" y=\"126\" class=\"dg-tag-blue\">B (부심)</text><path d=\"M170,98 L170,148\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,116 L170,48\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">부력 = 중력, G·B 수직 일직선 균형</text></g><g class=\"dg-mode-only-b\"><g transform=\"rotate(18 170 104)\"><path d=\"M106,66 L234,66 L216,134 L124,134 Z\" class=\"dg-box\"/><line x1=\"170\" y1=\"30\" x2=\"170\" y2=\"148\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><circle cx=\"170\" cy=\"92\" r=\"6\" class=\"dg-pol-p\"/></g><circle cx=\"174\" cy=\"92\" r=\"5\" class=\"dg-pol-p\"/><path d=\"M174,96 L174,154\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"148\" y=\"94\" text-anchor=\"end\" class=\"dg-tag-warm\">G 중력 ↓</text><circle cx=\"200\" cy=\"124\" r=\"6\" class=\"dg-pol-m\"/><path d=\"M200,120 L200,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"212\" y=\"132\" class=\"dg-tag-blue\">B 이동</text><circle cx=\"200\" cy=\"58\" r=\"4.5\" class=\"dg-hl-fill\"/><text x=\"212\" y=\"62\" class=\"dg-lbl\">M (메타센터)</text><path d=\"M122,52 Q96,62 96,86\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"80\" y=\"46\" text-anchor=\"middle\" class=\"dg-tag-blue\">복원 회전 ↺</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">M &gt; G 복원 토크로 바로 서요!</text></g></svg>"
  },
  "SHP_002": {
    "id": "SHP_002",
    "course": "ship_science",
    "kicker": "움직이는 원리 도식 · 선박의 과학",
    "title": "프로펠러 공동현상 — 찬 바닷물이 끓는 순간",
    "modes": [
      {
        "id": "a",
        "label": "적정 회전 (안정 추진)",
        "caption": "알맞은 속도로 돌면 프로펠러 날개 뒷면의 수압이 물의 증기압보다 높게 유지되어 기포 없이 매끄럽게 물을 밀어내요."
      },
      {
        "id": "b",
        "label": "과속 회전 (공동현상 침식)",
        "caption": "너무 빨리 돌면 날개 뒤 압력이 뚝 떨어져 차가운 바닷물이 끓어 기포가 생기고, 터지는 충격파가 강철 날개를 깎아먹어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-shp_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"프로펠러 적정 회전과 과속 시 저압 비등으로 기포가 터지며 날개를 침식하는 공동현상 도식\"><defs><pattern id=\"dgG_SHP_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SHP_002)\"/><rect x=\"18\" y=\"26\" width=\"304\" height=\"132\" rx=\"8\" class=\"dg-pot-water\"/><g class=\"dg-mode-only-a\"><g class=\"dg-spin-slow\"><ellipse cx=\"104\" cy=\"68\" rx=\"12\" ry=\"24\" class=\"dg-box\"/><ellipse cx=\"104\" cy=\"116\" rx=\"12\" ry=\"24\" class=\"dg-box\"/><circle cx=\"104\" cy=\"92\" r=\"9\" class=\"dg-hl-fill\"/></g><path d=\"M44,68 L174,68 Q232,68 298,68\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M44,92 L174,92 Q232,92 298,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M44,116 L174,116 Q232,116 298,116\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"226\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-blue\">압력 &gt; 증기압 (기포 없음)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">조용하고 효율적인 정상 스크루 추진</text></g><g class=\"dg-mode-only-b\"><g class=\"dg-spin-fast\"><ellipse cx=\"104\" cy=\"68\" rx=\"12\" ry=\"24\" class=\"dg-hl-fill\"/><ellipse cx=\"104\" cy=\"116\" rx=\"12\" ry=\"24\" class=\"dg-hl-fill\"/><circle cx=\"104\" cy=\"92\" r=\"9\" class=\"dg-pol-p\"/></g><path d=\"M126,68 L286,68\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M126,116 L286,116\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"146\" cy=\"72\" r=\"5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"166\" cy=\"84\" r=\"4\" class=\"dg-bub dg-bub--2\"/><circle cx=\"152\" cy=\"110\" r=\"5\" class=\"dg-bub dg-bub--3\"/><circle cx=\"178\" cy=\"104\" r=\"4\" class=\"dg-bub dg-bub--4\"/><circle cx=\"222\" cy=\"88\" r=\"16\" class=\"dg-eddy-ring\"/><path d=\"M214,82 L222,90 L230,82 M214,94 L222,86 L230,94\" fill=\"none\" class=\"dg-crack\"/><text x=\"164\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">저압 비등 기포</text><text x=\"256\" y=\"132\" text-anchor=\"middle\" class=\"dg-tag-warm\">기포 붕괴 충격파!</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">기포 붕괴 충격파가 날개를 깎아요</text></g></svg>"
  },
  "SHP_004": {
    "id": "SHP_004",
    "course": "ship_science",
    "kicker": "움직이는 원리 도식 · 선박의 과학",
    "title": "구상선수(Bulbous Bow) — 파도로 파도를 지우다",
    "modes": [
      {
        "id": "a",
        "label": "일반 뱃머리 (큰 파도)",
        "caption": "일반 뱃머리는 물을 밀며 큰 마루 파도를 일으키고, 이 파도를 만드느라 엔진 에너지의 상당 부분을 빼앗겨요."
      },
      {
        "id": "b",
        "label": "구상선수 (파도 상쇄)",
        "caption": "물속 둥근 혹이 먼저 만든 파도의 골이 뱃머리 파도의 마루와 겹쳐 서로 상쇄되면서 수면이 잔잔해지고 연료가 절약돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-shp_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일반 뱃머리의 큰 조파저항과 구상선수가 만드는 반대 위상 파도의 상쇄 간섭 비교 도식\"><defs><pattern id=\"dgG_SHP_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SHP_004)\"/><rect x=\"16\" y=\"100\" width=\"308\" height=\"58\" rx=\"4\" class=\"dg-pot-water\"/><g class=\"dg-mode-only-a\"><path d=\"M142,46 L312,46 L312,138 L174,138 L142,46 Z\" class=\"dg-box\"/><text x=\"246\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">일반 뱃머리</text><path d=\"M24,100 Q54,66 84,100 T144,100 Q174,56 204,100 T264,100\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M24,100 Q54,66 84,100 T144,100 Q174,56 204,100 T264,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"96\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 선수 파도 (마루 ↑)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 선수 파도 → 조파저항·연료 낭비</text></g><g class=\"dg-mode-only-b\"><path d=\"M152,46 L312,46 L312,138 L168,138 C144,138 118,134 118,118 C118,104 138,102 156,102 L152,46 Z\" class=\"dg-box\"/><ellipse cx=\"136\" cy=\"120\" rx=\"20\" ry=\"14\" class=\"dg-hl-fill\"/><text x=\"136\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-blue\">구상선수</text><text x=\"250\" y=\"76\" text-anchor=\"middle\" class=\"dg-lbl\">대형 선박</text><path d=\"M124,100 Q152,126 180,100\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 2\"/><path d=\"M146,100 Q174,74 202,100\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 2\"/><path d=\"M24,100 L308,100\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,100 L308,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"88\" y=\"62\" text-anchor=\"middle\" class=\"dg-tag-blue\">마루 + 골 = 상쇄!</text><text x=\"88\" y=\"76\" text-anchor=\"middle\" class=\"dg-sub\">잔잔한 수면</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">파도 상쇄 간섭 → 연료 10~15%↓</text></g></svg>"
  },
  "SHP_007": {
    "id": "SHP_007",
    "course": "ship_science",
    "kicker": "움직이는 원리 도식 · 선박의 과학",
    "title": "동적 위치 유지(DP) — 360도 추력 제자리 고정",
    "modes": [
      {
        "id": "a",
        "label": "일반 고정 프로펠러",
        "caption": "앞뒤로만 미는 일반 프로펠러는 옆에서 거센 바람과 파도가 밀어붙이면 배가 작업 지점 밖으로 밀려나요."
      },
      {
        "id": "b",
        "label": "아지무스 스러스터 + DP",
        "caption": "컴퓨터가 GPS와 센서를 읽어 360도 회전 스러스터로 바람·파도 반대 방향 추력을 실시간 분배해 닻 없이 고정해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-shp_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"옆바람과 파도에 밀리는 일반 선박과 360도 아지무스 스러스터로 위치를 유지하는 DP 선박 비교 도식\"><defs><pattern id=\"dgG_SHP_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SHP_007)\"/><circle cx=\"170\" cy=\"96\" r=\"26\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"4 3\"/><text x=\"170\" y=\"136\" text-anchor=\"middle\" class=\"dg-sub\">목표 작업 지점</text><path d=\"M24,62 L86,62 M24,96 L86,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"54\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-warm\">강풍·파도 →</text><g class=\"dg-mode-only-a\"><path d=\"M212,72 L274,72 Q294,96 274,120 L212,120 Z\" class=\"dg-box\"/><text x=\"246\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">이탈!</text><path d=\"M174,96 L208,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-warm\">옆 외력을 못 막아 목표 지점 이탈</text></g><g class=\"dg-mode-only-b\"><path d=\"M134,74 L204,74 Q224,96 204,118 L134,118 Z\" class=\"dg-hl-fill\"/><text x=\"174\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">DP 고정</text><g class=\"dg-spin-fast\"><circle cx=\"146\" cy=\"84\" r=\"7\" class=\"dg-gear-drv\"/><line x1=\"141\" y1=\"84\" x2=\"151\" y2=\"84\" class=\"dg-ink-thin\"/></g><g class=\"dg-spin-fast\"><circle cx=\"146\" cy=\"108\" r=\"7\" class=\"dg-gear-drv\"/><line x1=\"141\" y1=\"108\" x2=\"151\" y2=\"108\" class=\"dg-ink-thin\"/></g><g class=\"dg-spin-fast\"><circle cx=\"200\" cy=\"96\" r=\"7\" class=\"dg-gear-drv\"/><line x1=\"195\" y1=\"96\" x2=\"205\" y2=\"96\" class=\"dg-ink-thin\"/></g><path d=\"M234,84 L296,84 M234,108 L296,108\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"272\" y=\"68\" text-anchor=\"middle\" class=\"dg-tag-blue\">반대 추력 분사</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">360° 추력 분배로 닻 없이 고정!</text></g></svg>"
  },
  "SHP_008": {
    "id": "SHP_008",
    "course": "ship_science",
    "kicker": "움직이는 원리 도식 · 선박의 과학",
    "title": "잠수함 밸러스트 탱크 — 물과 공기 바꾸기",
    "modes": [
      {
        "id": "a",
        "label": "잠항 (바닷물 유입)",
        "caption": "밸러스트 탱크 윗밸브를 열어 공기를 빼고 바닷물을 채우면 배가 물보다 무거워져(무게 > 부력) 물속으로 가라앉아요."
      },
      {
        "id": "b",
        "label": "부상 (압축공기 배출)",
        "caption": "고압 공기통에서 압축공기를 탱크에 강하게 불어넣어 바닷물을 밖으로 밀어내면 가벼워져(부력 > 무게) 수면으로 떠올라요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-shp_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"잠수함 밸러스트 탱크에 해수를 채워 잠항하고 압축공기로 물을 밀어내 부상하는 원리 도식\"><defs><pattern id=\"dgG_SHP_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_SHP_008)\"/><g class=\"dg-mode-only-a\"><ellipse cx=\"156\" cy=\"98\" rx=\"86\" ry=\"42\" class=\"dg-pot-water\"/><ellipse cx=\"156\" cy=\"98\" rx=\"86\" ry=\"42\" fill=\"none\" class=\"dg-ink\"/><rect x=\"108\" y=\"76\" width=\"96\" height=\"44\" rx=\"18\" class=\"dg-box\"/><text x=\"156\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">내압 선체</text><text x=\"156\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">승무원 공간</text><path d=\"M156,54 L156,28\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"144\" cy=\"42\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"168\" cy=\"36\" r=\"3\" class=\"dg-bub dg-bub--2\"/><text x=\"208\" y=\"38\" class=\"dg-sub\">공기 배출 ↑</text><path d=\"M156,162 L156,134\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"156\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">바닷물 유입 (탱크 가득)</text><path d=\"M278,66 L278,132 M270,122 L278,134 L286,122\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M278,66 L278,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"278\" y=\"54\" text-anchor=\"middle\" class=\"dg-tag-blue\">잠항 ↓</text><text x=\"278\" y=\"148\" text-anchor=\"middle\" class=\"dg-sub\">무게 &gt; 부력</text></g><g class=\"dg-mode-only-b\"><ellipse cx=\"156\" cy=\"98\" rx=\"86\" ry=\"42\" class=\"dg-hl-fill\"/><rect x=\"108\" y=\"76\" width=\"96\" height=\"44\" rx=\"18\" class=\"dg-box\"/><text x=\"156\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">내압 선체</text><text x=\"156\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">고압 공기 주입</text><path d=\"M118,68 L90,82 M194,68 L222,82\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M156,134 L156,164\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"142\" cy=\"150\" r=\"3.5\" class=\"dg-bub dg-bub--1\"/><circle cx=\"170\" cy=\"154\" r=\"3\" class=\"dg-bub dg-bub--3\"/><text x=\"156\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">압축공기로 바닷물 밀어냄 ↓</text><path d=\"M278,132 L278,66 M270,76 L278,64 L286,76\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M278,132 L278,66\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"278\" y=\"54\" text-anchor=\"middle\" class=\"dg-tag-warm\">부상 ↑</text><text x=\"278\" y=\"148\" text-anchor=\"middle\" class=\"dg-sub\">부력 &gt; 무게</text></g></svg>"
  },
  "AVI_002": {
    "id": "AVI_002",
    "course": "aviation_science",
    "kicker": "움직이는 원리 도식 · 항공의 과학",
    "title": "고바이패스 터보팬 — 뚱뚱한 엔진이 조용한 이유",
    "modes": [
      {
        "id": "a",
        "label": "초기 터보제트 (전량 연소)",
        "caption": "빨아들인 공기를 모두 코어에서 태워 아주 빠르고 뜨거운 불꽃으로 뿜어내므로 소음이 엄청나고 연비가 떨어져요."
      },
      {
        "id": "b",
        "label": "고바이패스 터보팬 (80%+ 우회)",
        "caption": "앞쪽 대형 팬이 공기의 80% 이상을 바깥 차가운 통로로 부드럽게 밀어내어 소음은 줄이고 연비는 훨씬 높여요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-avi_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"초기 터보제트 엔진과 현대 고바이패스 터보팬 엔진의 공기 흐름 비교 도식\"><defs><pattern id=\"dgG_AVI_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AVI_002)\"/><g class=\"dg-mode-only-a\"><path d=\"M76,72 L248,76 L264,84 L264,112 L248,120 L76,124 Z\" class=\"dg-box\"/><rect x=\"148\" y=\"82\" width=\"58\" height=\"32\" rx=\"4\" class=\"dg-eng-pipe-ex\"/><text x=\"177\" y=\"102\" text-anchor=\"middle\" class=\"dg-tag-warm\">연소실</text><path d=\"M24,98 L146,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M206,98 L316,98\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M206,98 L316,98\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"288\" y=\"68\" text-anchor=\"middle\" class=\"dg-tag-warm\">초고속 배기</text><text x=\"288\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">큰 소음·저연비</text><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-lbl\">공기 100%가 코어 연소실 통과</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-warm\">소량 공기를 과속 분사 → 저효율</text></g><g class=\"dg-mode-only-b\"><path d=\"M72,38 L242,46 L252,66 L252,130 L242,150 L72,158 Z\" class=\"dg-box\"/><rect x=\"122\" y=\"76\" width=\"112\" height=\"44\" rx=\"6\" class=\"dg-eng-pipe-ex\"/><text x=\"178\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">코어 (20%)</text><g class=\"dg-spin-fast\"><rect x=\"84\" y=\"48\" width=\"10\" height=\"100\" rx=\"4\" class=\"dg-hl-fill\"/></g><path d=\"M24,58 L314,58\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,58 L314,58\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M24,138 L314,138\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,138 L314,138\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M234,98 L312,98\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"176\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">바깥 우회 공기 80%+ (주 추력)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">많은 공기를 부드럽게 → 저소음·고연비</text></g></svg>"
  },
  "AVI_003": {
    "id": "AVI_003",
    "course": "aviation_science",
    "kicker": "움직이는 원리 도식 · 항공의 과학",
    "title": "여압 객실과 창문 — 모서리 응력 집중의 비극",
    "modes": [
      {
        "id": "a",
        "label": "사각형 창문 (응력 집중)",
        "caption": "고도 10km에서 객실에 공기를 채워 여압할 때마다 90도 뾰족한 모서리에 당기는 힘이 몰려 금속 피로 균열이 생겨요."
      },
      {
        "id": "b",
        "label": "둥근 창문 (응력 분산)",
        "caption": "모서리를 둥글게 깎은 타원형 창문은 힘의 흐름선이 곡면을 따라 매끄럽게 흘러가 응력이 한곳에 모이지 않아요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-avi_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"여압 비행기 동체에서 사각형 창문 모서리에 응력이 집중되어 균열이 생기는 현상과 둥근 창문의 응력 분산 도식\"><defs><pattern id=\"dgG_AVI_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AVI_003)\"/><rect x=\"48\" y=\"32\" width=\"244\" height=\"126\" rx=\"10\" class=\"dg-box\"/><g class=\"dg-mode-only-a\"><rect x=\"134\" y=\"62\" width=\"72\" height=\"66\" class=\"dg-pot-water\"/><rect x=\"134\" y=\"62\" width=\"72\" height=\"66\" fill=\"none\" class=\"dg-ink\"/><path d=\"M58,64 L132,64 M58,76 Q104,74 132,64 M208,64 L282,64 M208,64 Q236,74 282,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M58,126 L132,126 M208,126 L282,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"134\" cy=\"62\" r=\"11\" class=\"dg-heat-ring\"/><circle cx=\"206\" cy=\"62\" r=\"11\" class=\"dg-heat-ring\"/><path d=\"M134,62 L120,48 L126,44 L112,38\" fill=\"none\" class=\"dg-crack\"/><path d=\"M206,62 L220,48 L214,44 L228,38\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"98\" text-anchor=\"middle\" class=\"dg-tag-warm\">모서리 균열!</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">각진 모서리에 여압 응력이 집중돼 찢어져요</text></g><g class=\"dg-mode-only-b\"><rect x=\"134\" y=\"58\" width=\"72\" height=\"74\" rx=\"32\" class=\"dg-pot-water\"/><rect x=\"134\" y=\"58\" width=\"72\" height=\"74\" rx=\"32\" fill=\"none\" class=\"dg-ink\"/><path d=\"M58,62 Q112,62 140,46 Q170,38 200,46 Q228,62 282,62\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M58,95 Q110,95 130,66 Q170,46 210,66 Q230,95 282,95\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M58,128 Q112,128 140,144 Q170,152 200,144 Q228,128 282,128\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"99\" text-anchor=\"middle\" class=\"dg-tag-blue\">부드러운 분산</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">둥근 곡면으로 응력이 고르게 분산</text></g></svg>"
  },
  "AVI_004": {
    "id": "AVI_004",
    "course": "aviation_science",
    "kicker": "움직이는 원리 도식 · 항공의 과학",
    "title": "피토관과 정압공 — 압력 차이로 속도 재기",
    "modes": [
      {
        "id": "a",
        "label": "저속 비행 (작은 압력 차)",
        "caption": "천천히 날 때는 앞쪽 피토관에 부딪히는 바람 압력(동압)이 작아, 총압과 옆면 정압의 차이가 크지 않아요."
      },
      {
        "id": "b",
        "label": "고속 비행 (큰 동압)",
        "caption": "빠르게 날수록 피토관 구멍을 세게 미는 동압이 커져요. 속도계는 총압에서 정압을 뺀 값으로 대기 속도를 계산해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-avi_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"비행기 앞쪽 피토관 총압과 옆면 정압공의 차이로 동압과 비행 속도를 계산하는 도식\"><defs><pattern id=\"dgG_AVI_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AVI_004)\"/><path d=\"M86,62 L196,62 L196,82 L86,82 Z\" class=\"dg-box\"/><text x=\"142\" y=\"52\" text-anchor=\"middle\" class=\"dg-lbl\">피토관 (총압 = 정압+동압)</text><rect x=\"126\" y=\"118\" width=\"70\" height=\"24\" rx=\"4\" class=\"dg-pot-water\"/><rect x=\"126\" y=\"118\" width=\"70\" height=\"24\" rx=\"4\" fill=\"none\" class=\"dg-ink\"/><text x=\"146\" y=\"158\" text-anchor=\"middle\" class=\"dg-sub\">정압공 (주변 대기압만)</text><circle cx=\"270\" cy=\"98\" r=\"36\" class=\"dg-box\"/><circle cx=\"270\" cy=\"98\" r=\"4\" class=\"dg-ink\"/><text x=\"270\" y=\"148\" text-anchor=\"middle\" class=\"dg-lbl\">속도계</text><g class=\"dg-mode-only-a\"><path d=\"M24,72 L86,72\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M196,72 L234,88\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M196,130 L234,110\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"270\" y1=\"98\" x2=\"254\" y2=\"78\" class=\"dg-ink\"/><text x=\"270\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-blue\">150 kt</text><text x=\"54\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-blue\">약한 바람</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">총압 − 정압 = 작은 동압 (저속)</text></g><g class=\"dg-mode-only-b\"><path d=\"M24,66 L86,66 M24,78 L86,78\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M24,72 L86,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M196,72 L234,88\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M196,72 L234,88\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M196,130 L234,110\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"270\" y1=\"98\" x2=\"294\" y2=\"82\" class=\"dg-crack\"/><text x=\"270\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-warm\">450 kt</text><text x=\"54\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">강한 맞바람!</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">총압 − 정압 = 큰 동압 (고속 측정!)</text></g></svg>"
  },
  "AVI_005": {
    "id": "AVI_005",
    "course": "aviation_science",
    "kicker": "움직이는 원리 도식 · 항공의 과학",
    "title": "착륙 3중 제동 — 스포일러·역추진·브레이크",
    "modes": [
      {
        "id": "a",
        "label": "착륙 직전 (접근 중)",
        "caption": "활주로에 닿기 전에는 스포일러가 접혀 양력을 유지하고, 엔진 배기가 뒤로 흘러 안정적으로 하강해요."
      },
      {
        "id": "b",
        "label": "접지 직후 (3중 제동)",
        "caption": "바퀴가 닿자마자 스포일러가 양력을 없애 바퀴를 누르고, 엔진 역추진이 바람을 앞으로 뿜으며 브레이크와 함께 세워요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-avi_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"착륙 직전 상태와 접지 직후 스포일러, 엔진 역추진, 바퀴 브레이크가 함께 작동하는 3중 제동 도식\"><defs><pattern id=\"dgG_AVI_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AVI_005)\"/><line x1=\"18\" y1=\"154\" x2=\"322\" y2=\"154\" class=\"dg-ink\"/><g class=\"dg-mode-only-a\"><path d=\"M68,94 Q102,78 242,84 L268,54 L282,54 L268,94 L256,104 L88,104 Q68,104 68,94 Z\" class=\"dg-box\"/><rect x=\"148\" y=\"104\" width=\"42\" height=\"16\" rx=\"6\" class=\"dg-hl-fill\"/><circle cx=\"116\" cy=\"126\" r=\"7\" class=\"dg-ev-wheel\"/><circle cx=\"206\" cy=\"126\" r=\"7\" class=\"dg-ev-wheel\"/><path d=\"M192,112 L278,112\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"246\" y=\"130\" text-anchor=\"middle\" class=\"dg-tag-blue\">정상 후방 배기 →</text><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-lbl\">스포일러 닫힘 · 양력 유지 중</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-sub\">시속 250km로 활주로에 접근하는 순간</text></g><g class=\"dg-mode-only-b\"><path d=\"M68,120 Q102,104 242,110 L268,80 L282,80 L268,120 L256,130 L88,130 Q68,130 68,120 Z\" class=\"dg-box\"/><path d=\"M164,108 L186,86 L194,92 L176,108 Z\" class=\"dg-hl-fill\"/><path d=\"M184,56 L184,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"184\" y=\"46\" text-anchor=\"middle\" class=\"dg-tag-blue\">1. 스포일러 (하향 눌러줌)</text><rect x=\"148\" y=\"130\" width=\"42\" height=\"16\" rx=\"6\" class=\"dg-eng-pipe-ex\"/><path d=\"M154,134 Q114,114 78,104 M154,142 Q114,154 78,148\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"68\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-warm\">2. 역추진 (앞 분사!)</text><circle cx=\"116\" cy=\"147\" r=\"7\" class=\"dg-pol-p\"/><circle cx=\"206\" cy=\"147\" r=\"7\" class=\"dg-pol-p\"/><text x=\"258\" y=\"148\" text-anchor=\"middle\" class=\"dg-tag-warm\">3. 브레이크</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">날개·엔진·바퀴 3중 합동 급제동!</text></g></svg>"
  },
  "AVI_007": {
    "id": "AVI_007",
    "course": "aviation_science",
    "kicker": "움직이는 원리 도식 · 항공의 과학",
    "title": "제트기류 — 동쪽과 서쪽 비행시간이 다른 이유",
    "modes": [
      {
        "id": "a",
        "label": "서울 → 뉴욕 (순풍 탑승)",
        "caption": "상공 10km에 서에서 동으로 부는 시속 300km 제트기류를 등에 업고 날아, 비행 속도가 크게 빨라져요."
      },
      {
        "id": "b",
        "label": "뉴욕 → 서울 (역풍 맞섬)",
        "caption": "서쪽으로 돌아올 땐 제트기류를 정면으로 맞서야 해서 대지 속도가 줄어, 우회하거나 2시간 가까이 더 걸려요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-avi_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"상공 10km 제트기류를 순풍으로 타는 동행 비행과 역풍으로 맞서는 서행 비행 속도 비교 도식\"><defs><pattern id=\"dgG_AVI_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AVI_007)\"/><path d=\"M24,84 Q102,52 176,78 T316,74\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M24,84 Q102,52 176,78 T316,74\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M24,110 Q102,78 176,104 T316,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"46\" cy=\"106\" r=\"7\" class=\"dg-hl-fill\"/><text x=\"46\" y=\"128\" text-anchor=\"middle\" class=\"dg-lbl\">서울</text><circle cx=\"294\" cy=\"96\" r=\"7\" class=\"dg-hl-fill\"/><text x=\"294\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">뉴욕</text><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">편서 제트기류 (서→동, 300km/h)</text><g class=\"dg-mode-only-a\"><path d=\"M64,96 Q170,66 276,88\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M64,96 Q170,66 276,88\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"182,76 164,68 168,84\" class=\"dg-hl-fill\"/><rect x=\"94\" y=\"128\" width=\"152\" height=\"28\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"146\" text-anchor=\"middle\" class=\"dg-tag-blue\">900 + 200 = 1,100 km/h</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">순풍 탑승 → 약 13.5시간 빠른 도착</text></g><g class=\"dg-mode-only-b\"><path d=\"M276,118 Q170,136 64,116\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"158,128 176,120 172,136\" class=\"dg-pol-p\"/><rect x=\"94\" y=\"138\" width=\"152\" height=\"26\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"155\" text-anchor=\"middle\" class=\"dg-tag-warm\">900 − 150 = 750 km/h</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-tag-warm\">역풍 맞섬 → 약 15.5시간 더 걸림</text></g></svg>"
  },
  "TRN_001": {
    "id": "TRN_001",
    "course": "train_science",
    "kicker": "움직이는 원리 도식 · 철도·기차의 과학",
    "title": "원뿔형 기차 바퀴 — 운전대 없이 커브 도는 법",
    "modes": [
      {
        "id": "a",
        "label": "직진 (좌우 반지름 동일)",
        "caption": "양쪽 원뿔형 바퀴가 하나의 쇠축에 묶여 레일 중앙에 닿으면, 양쪽 접촉 반지름(R)이 똑같아 똑바로 달려요."
      },
      {
        "id": "b",
        "label": "곡선 (바깥 반지름 확대)",
        "caption": "커브에서 원심력으로 축이 바깥으로 밀리면 바깥 바퀴는 굵은 면(큰 R), 안쪽은 가는 면(작은 R)이 닿아 스스로 회전해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-trn_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"하나의 축에 묶인 원뿔형 기차 바퀴가 직진과 곡선에서 접촉 반지름 차이로 자동 조향하는 도식\"><defs><pattern id=\"dgG_TRN_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_TRN_001)\"/><rect x=\"76\" y=\"130\" width=\"24\" height=\"24\" rx=\"3\" class=\"dg-box\"/><rect x=\"240\" y=\"130\" width=\"24\" height=\"24\" rx=\"3\" class=\"dg-box\"/><text x=\"88\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">안쪽 레일</text><text x=\"252\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">바깥 레일</text><g class=\"dg-mode-only-a\"><line x1=\"64\" y1=\"90\" x2=\"276\" y2=\"90\" class=\"dg-pipe-cold\"/><polygon points=\"68,58 112,48 112,132 68,122\" class=\"dg-box\"/><polygon points=\"272,58 228,48 228,132 272,122\" class=\"dg-box\"/><circle cx=\"88\" cy=\"127\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"252\" cy=\"127\" r=\"5\" class=\"dg-pol-m\"/><path d=\"M88,90 L88,124 M252,90 L252,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"88\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">반지름 R</text><text x=\"252\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">반지름 R (동일)</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-tag-blue\">좌우 반지름 동일 → 중앙 자동 직진</text></g><g class=\"dg-mode-only-b\"><line x1=\"84\" y1=\"90\" x2=\"296\" y2=\"90\" class=\"dg-pipe-hot\"/><polygon points=\"88,58 132,48 132,132 88,122\" class=\"dg-box\"/><polygon points=\"292,58 248,48 248,132 292,122\" class=\"dg-hl-fill\"/><circle cx=\"92\" cy=\"123\" r=\"5\" class=\"dg-pol-m\"/><circle cx=\"252\" cy=\"131\" r=\"5\" class=\"dg-pol-p\"/><path d=\"M92,90 L92,120\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M252,90 L252,128\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M144,74 L206,74 M198,68 L208,74 L198,80\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"175\" y=\"64\" text-anchor=\"middle\" class=\"dg-tag-warm\">원심력 밀림 →</text><text x=\"92\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-blue\">작은 반지름 (짧게)</text><text x=\"258\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 반지름 (멀리!)</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-tag-warm\">바깥쪽 반지름 확대 → 자연 조향!</text></g></svg>"
  },
  "TRN_003": {
    "id": "TRN_003",
    "course": "train_science",
    "kicker": "움직이는 원리 도식 · 철도·기차의 과학",
    "title": "지그재그 전차선 — 집전판 편마모 방지",
    "modes": [
      {
        "id": "a",
        "label": "일직선 전차선 (편마모)",
        "caption": "전차선을 똑바로 깔면 시속 300km로 달리는 내내 팬터그래프 집전판 정중앙 한 곳만 긁혀 깊은 홈이 파여 부러져요."
      },
      {
        "id": "b",
        "label": "지그재그 전차선 (고른 마모)",
        "caption": "전차선을 좌우 20~30cm씩 지그재그로 설치하면 접촉점이 집전판 전체를 골고루 쓸며 지나가 수명이 크게 늘어나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-trn_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일직선 전차선의 집전판 한 곳 집중 마모와 지그재그 전차선의 고른 마모 분산 비교 도식\"><defs><pattern id=\"dgG_TRN_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_TRN_003)\"/><rect x=\"74\" y=\"114\" width=\"192\" height=\"22\" rx=\"5\" class=\"dg-box\"/><text x=\"170\" y=\"152\" text-anchor=\"middle\" class=\"dg-lbl\">팬터그래프 탄소 집전판 (위에서 본 모습)</text><g class=\"dg-mode-only-a\"><path d=\"M170,22 L170,126\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M170,22 L170,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"170\" cy=\"125\" r=\"11\" class=\"dg-heat-ring\"/><path d=\"M164,114 L170,128 L176,114\" fill=\"none\" class=\"dg-crack\"/><text x=\"246\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-warm\">직선 전차선</text><text x=\"246\" y=\"74\" text-anchor=\"middle\" class=\"dg-sub\">항상 한 점 마찰</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-warm\">중앙 한 곳만 닳아 깊은 홈과 파손 위험!</text></g><g class=\"dg-mode-only-b\"><path d=\"M126,22 L214,54 L126,86 L214,118\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M126,22 L214,54 L126,86 L214,118\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"114\" y=\"118\" width=\"112\" height=\"14\" rx=\"3\" class=\"dg-hl-fill\"/><path d=\"M124,125 L216,125\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"270\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-blue\">좌우 ±25cm</text><text x=\"270\" y=\"66\" text-anchor=\"middle\" class=\"dg-sub\">지그재그 편위</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">좌우 왕복 접촉 → 집전판 고른 마모</text></g></svg>"
  },
  "TRN_005": {
    "id": "TRN_005",
    "course": "train_science",
    "kicker": "움직이는 원리 도식 · 철도·기차의 과학",
    "title": "틸팅 열차와 캔트 — 커브에서 안쪽 기울기",
    "modes": [
      {
        "id": "a",
        "label": "일반 열차 (바깥 쏠림)",
        "caption": "곡선 선로를 빠르게 돌면 바깥쪽으로 미는 원심력이 커져 승객이 옆으로 쏠리고, 결국 속도를 줄여야 해요."
      },
      {
        "id": "b",
        "label": "틸팅 열차 (안쪽 8° 기울기)",
        "caption": "오토바이처럼 차체를 커브 안쪽으로 기울이면 중력과 원심력의 합력이 바닥 수직 방향에 가까워져 고속 통과가 가능해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-trn_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"커브 주행 시 원심력에 의해 바깥으로 쏠리는 일반 열차와 안쪽으로 기울어 합력을 바닥 수직으로 맞추는 틸팅 열차 도식\"><defs><pattern id=\"dgG_TRN_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_TRN_005)\"/><text x=\"58\" y=\"34\" text-anchor=\"middle\" class=\"dg-sub\">← 커브 안쪽</text><text x=\"282\" y=\"34\" text-anchor=\"middle\" class=\"dg-sub\">커브 바깥쪽 →</text><g class=\"dg-mode-only-a\"><line x1=\"74\" y1=\"152\" x2=\"266\" y2=\"152\" class=\"dg-ink\"/><rect x=\"122\" y=\"52\" width=\"96\" height=\"86\" rx=\"10\" class=\"dg-box\"/><circle cx=\"144\" cy=\"144\" r=\"7\" class=\"dg-ev-wheel\"/><circle cx=\"196\" cy=\"144\" r=\"7\" class=\"dg-ev-wheel\"/><path d=\"M170,96 L256,96 M246,90 L258,96 L246,102\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M170,96 L256,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,96 L170,138\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M170,96 L236,136\" fill=\"none\" class=\"dg-crack\" stroke-dasharray=\"4 3\"/><text x=\"266\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-warm\">원심력 →</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">합력이 비스듬해 승객이 바깥쪽으로 쏠려요</text></g><g class=\"dg-mode-only-b\"><line x1=\"74\" y1=\"156\" x2=\"266\" y2=\"140\" class=\"dg-ink\"/><g transform=\"rotate(-14 170 112)\"><rect x=\"122\" y=\"52\" width=\"96\" height=\"86\" rx=\"10\" class=\"dg-hl-fill\"/><circle cx=\"144\" cy=\"144\" r=\"7\" class=\"dg-ev-wheel\"/><circle cx=\"196\" cy=\"144\" r=\"7\" class=\"dg-ev-wheel\"/><path d=\"M170,84 L170,136\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M170,84 L170,136\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/></g><text x=\"82\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-blue\">안쪽 기울기</text><text x=\"82\" y=\"102\" text-anchor=\"middle\" class=\"dg-sub\">캔트 + 틸팅 8°</text><text x=\"266\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-blue\">바닥 수직 합력!</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">옆 쏠림 상쇄 → 곡선 고속 통과!</text></g></svg>"
  },
  "TRN_006": {
    "id": "TRN_006",
    "course": "train_science",
    "kicker": "움직이는 원리 도식 · 철도·기차의 과학",
    "title": "자기부상열차 — 흡인식(EMS) vs 반발식(EDS)",
    "modes": [
      {
        "id": "a",
        "label": "상전도 흡인식 (EMS · 1cm)",
        "caption": "차체 아래 감싼 전자석이 선로 레일을 위로 끌어당겨(인력) 약 1cm 띄워요. 정지 상태에서도 부상할 수 있어요."
      },
      {
        "id": "b",
        "label": "초전도 반발식 (EDS · 10cm)",
        "caption": "초전도 자석이 고속으로 지나갈 때 측벽 코일에 전류를 유도해 서로 밀어내며(반발력) 약 10cm 높이로 초고속 부상해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-trn_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"상전도 흡인식 EMS와 초전도 반발식 EDS 자기부상열차의 부상 원리 비교 도식\"><defs><pattern id=\"dgG_TRN_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_TRN_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"102\" y=\"102\" width=\"136\" height=\"22\" rx=\"3\" class=\"dg-box\"/><rect x=\"152\" y=\"124\" width=\"36\" height=\"34\" class=\"dg-box\"/><path d=\"M94,42 L246,42 L246,144 L208,144 L208,132 L232,132 L232,90 L108,90 L108,132 L132,132 L132,144 L94,144 Z\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"70\" text-anchor=\"middle\" class=\"dg-lbl\">차체 (EMS)</text><path d=\"M118,134 L118,122 M222,134 L222,122\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"54\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-blue\">↑ 끌어당김</text><text x=\"288\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-blue\">부상 ~1cm</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-blue\">레일을 위로 당겨 정지 시에도 부상</text></g><g class=\"dg-mode-only-b\"><path d=\"M68,54 L88,54 L88,144 L252,144 L252,54 L272,54 L272,160 L68,160 Z\" class=\"dg-box\"/><rect x=\"88\" y=\"78\" width=\"10\" height=\"36\" rx=\"2\" class=\"dg-coil-box\"/><rect x=\"242\" y=\"78\" width=\"10\" height=\"36\" rx=\"2\" class=\"dg-coil-box\"/><rect x=\"114\" y=\"48\" width=\"112\" height=\"66\" rx=\"10\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">초전도 자석</text><path d=\"M98,108 L116,92 M242,108 L224,92\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,142 L170,118 M164,126 L170,116 L176,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">부상 ~10cm</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-tag-warm\">고속 시 측벽 코일 반발로 10cm 부상</text></g></svg>"
  },
  "TRN_008": {
    "id": "TRN_008",
    "course": "train_science",
    "kicker": "움직이는 원리 도식 · 철도·기차의 과학",
    "title": "철도 분기기 — 텅 레일이 길을 바꾸는 원리",
    "modes": [
      {
        "id": "a",
        "label": "직진 개통",
        "caption": "전환 모터가 오른쪽 뾰족한 텅 레일을 기본 레일에 밀착시키면, 바퀴 안쪽 플랜지가 직선 궤도를 따라 그대로 달려요."
      },
      {
        "id": "b",
        "label": "분기 개통 (선로 변경)",
        "caption": "텅 레일을 반대쪽으로 밀어 왼쪽을 밀착시키면, 바퀴 안쪽 플랜지가 곡선 분기 레일에 이끌려 새 선로로 옮겨가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-trn_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"철도 분기기의 가동 텅 레일 밀착 방향에 따라 열차가 직진 또는 분기 선로로 유도되는 도식\"><defs><pattern id=\"dgG_TRN_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_TRN_008)\"/><line x1=\"24\" y1=\"104\" x2=\"316\" y2=\"104\" class=\"dg-ink\"/><line x1=\"24\" y1=\"140\" x2=\"316\" y2=\"140\" class=\"dg-ink\"/><path d=\"M114,104 Q212,96 312,42\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M114,140 Q216,132 316,78\" fill=\"none\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><path d=\"M112,108 L184,104\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M112,140 L184,132\" fill=\"none\" class=\"dg-rebar\"/><path d=\"M28,122 L310,122\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M28,122 L310,122\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"38\" y=\"108\" width=\"46\" height=\"28\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"61\" y=\"126\" text-anchor=\"middle\" class=\"dg-lbl\">열차</text><text x=\"164\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">위쪽 틈 열림 · 아래 밀착</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-blue\">열린 틈을 지나 직진 선로 그대로 주행</text></g><g class=\"dg-mode-only-b\"><path d=\"M112,104 L184,96\" fill=\"none\" class=\"dg-rebar\"/><path d=\"M112,136 L184,132\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M28,122 L120,122 Q212,116 312,60\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M28,122 L120,122 Q212,116 312,60\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"38\" y=\"108\" width=\"46\" height=\"28\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"61\" y=\"126\" text-anchor=\"middle\" class=\"dg-lbl\">열차</text><text x=\"154\" y=\"46\" text-anchor=\"middle\" class=\"dg-tag-warm\">위쪽 텅 레일 밀착!</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-tag-warm\">밀착된 텅 레일이 곡선 선로로 안내</text></g></svg>"
  }
});
}
