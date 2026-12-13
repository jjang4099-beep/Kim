/* pack_elec.js — 전기 · 스마트폰 · 디지털·AI 공학 원리 도식 (21종) */
'use strict';
if (typeof Mob !== 'undefined' && Mob._DIAGRAMS) {
  Object.assign(Mob._DIAGRAMS, {
  "EL_001": {
    "id": "EL_001",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "정전기 — 전자 이동과 인력·척력",
    "modes": [
      {
        "id": "a",
        "label": "다른 전하 (끌어당김)",
        "caption": "호박을 털가죽에 문지르면 전자가 호박 쪽으로 옮겨 가 음(−)전하를 띠고, 양(+)전하를 띤 가벼운 지푸라기를 끌어당겨요."
      },
      {
        "id": "b",
        "label": "같은 전하 (밀어냄)",
        "caption": "둘 다 전자를 얻어 같은 음(−)전하를 띠면 서로 밀어내는 척력이 작용해 가까이 다가가려 해도 멀어져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"호박 마찰로 전자가 이동해 다른 전하는 끌어당기고 같은 전하는 밀어내는 정전기 원리 도식\"><defs><pattern id=\"dgG_EL_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_001)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"54\" width=\"88\" height=\"58\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"68\" y=\"76\" text-anchor=\"middle\" class=\"dg-lbl\">호박 돌</text><text x=\"68\" y=\"92\" text-anchor=\"middle\" class=\"dg-sub\">전자 얻음</text><circle cx=\"46\" cy=\"104\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"46\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><circle cx=\"68\" cy=\"104\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"68\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><circle cx=\"90\" cy=\"104\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"90\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><rect x=\"228\" y=\"54\" width=\"88\" height=\"58\" rx=\"12\" class=\"dg-box\"/><text x=\"272\" y=\"76\" text-anchor=\"middle\" class=\"dg-lbl\">지푸라기</text><text x=\"272\" y=\"92\" text-anchor=\"middle\" class=\"dg-sub\">양(+) 전하 유도</text><circle cx=\"250\" cy=\"104\" r=\"6.5\" class=\"dg-pol-p\"/><text x=\"250\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">+</text><circle cx=\"272\" cy=\"104\" r=\"6.5\" class=\"dg-pol-p\"/><text x=\"272\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">+</text><circle cx=\"294\" cy=\"104\" r=\"6.5\" class=\"dg-pol-p\"/><text x=\"294\" y=\"106.5\" text-anchor=\"middle\" class=\"dg-pol-t\">+</text><path d=\"M220,76 L122,76\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M128,70 L120,76 L128,82\" fill=\"none\" class=\"dg-ink\"/><path d=\"M120,94 L218,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M212,88 L220,94 L212,100\" fill=\"none\" class=\"dg-ink\"/><circle cx=\"170\" cy=\"85\" r=\"15\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">다른 전하 (+ / −) → 인력</text><text x=\"170\" y=\"148\" text-anchor=\"middle\" class=\"dg-lbl\">마찰로 전자가 옮겨 가 전기력 발생</text><text x=\"170\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">가벼운 지푸라기가 호박 쪽으로 끌림</text></g><g class=\"dg-mode-only-b\"><rect x=\"64\" y=\"56\" width=\"78\" height=\"56\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"103\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">호박 A</text><circle cx=\"88\" cy=\"98\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"88\" y=\"100.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><circle cx=\"118\" cy=\"98\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"118\" y=\"100.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><rect x=\"198\" y=\"56\" width=\"78\" height=\"56\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"237\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">호박 B</text><circle cx=\"222\" cy=\"98\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"222\" y=\"100.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><circle cx=\"252\" cy=\"98\" r=\"6.5\" class=\"dg-pol-m\"/><text x=\"252\" y=\"100.5\" text-anchor=\"middle\" class=\"dg-pol-t\">−</text><path d=\"M154,84 L26,84\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M34,78 L24,84 L34,90\" fill=\"none\" class=\"dg-ink\"/><path d=\"M186,84 L314,84\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M306,78 L316,84 L306,90\" fill=\"none\" class=\"dg-ink\"/><path d=\"M170,60 L170,108\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">같은 전하 (− / −) → 척력</text><text x=\"170\" y=\"148\" text-anchor=\"middle\" class=\"dg-lbl\">같은 전하끼리는 서로 밀어내요</text><text x=\"170\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">겨울 머리카락이 붕 뜨는 원리</text></g></svg>"
  },
  "EL_005": {
    "id": "EL_005",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "볼타 전지 — 두 금속판이 만드는 지속 전류",
    "modes": [
      {
        "id": "a",
        "label": "단일 셀 (구리·아연)",
        "caption": "아연판과 구리판 사이에 소금물에 적신 천을 끼우면 화학 반응으로 전자가 밀려 나오며 바깥 회로에 꾸준히 전류가 흘러요."
      },
      {
        "id": "b",
        "label": "볼타 더미 (직렬 적층)",
        "caption": "같은 금속판 쌍을 여러 층으로 쌓아 올리면 층수만큼 전압이 합쳐져 훨씬 세고 밝은 전류를 얻을 수 있어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"아연판과 구리판, 소금물 천으로 전류를 만드는 볼타 전지와 직렬 적층 비교 도식\"><defs><pattern id=\"dgG_EL_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_005)\"/><g class=\"dg-mode-only-a\"><rect x=\"58\" y=\"64\" width=\"86\" height=\"18\" rx=\"4\" class=\"dg-coil-box\"/><text x=\"101\" y=\"76\" text-anchor=\"middle\" class=\"dg-lbl\">구리판 (+)</text><rect x=\"64\" y=\"84\" width=\"74\" height=\"20\" rx=\"3\" class=\"dg-cold-zone\"/><text x=\"101\" y=\"97\" text-anchor=\"middle\" class=\"dg-sub\">소금물 천</text><rect x=\"58\" y=\"106\" width=\"86\" height=\"18\" rx=\"4\" class=\"dg-box\"/><text x=\"101\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">아연판 (−)</text><circle cx=\"76\" cy=\"94\" r=\"2.5\" fill=\"none\" class=\"dg-bub dg-bub--1\"/><circle cx=\"124\" cy=\"94\" r=\"2.5\" fill=\"none\" class=\"dg-bub dg-bub--2\"/><path d=\"M144,73 L248,73 L248,115 L144,115\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M144,73 L248,73 L248,115 L144,115\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"248\" cy=\"94\" r=\"16\" class=\"dg-hl-fill\"/><circle cx=\"248\" cy=\"94\" r=\"21\" class=\"dg-heat-ring\"/><text x=\"248\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">1.1V</text><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">두 금속의 화학 반응 → 지속 전류</text><text x=\"170\" y=\"156\" text-anchor=\"middle\" class=\"dg-lbl\">서로 다른 두 금속과 전해질이 원동력</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">1800년 최초의 지속 전류 장치</text></g><g class=\"dg-mode-only-b\"><rect x=\"58\" y=\"46\" width=\"86\" height=\"13\" rx=\"3\" class=\"dg-coil-box\"/><rect x=\"64\" y=\"60\" width=\"74\" height=\"10\" rx=\"2\" class=\"dg-pot-water\"/><rect x=\"58\" y=\"71\" width=\"86\" height=\"13\" rx=\"3\" class=\"dg-box\"/><rect x=\"58\" y=\"88\" width=\"86\" height=\"13\" rx=\"3\" class=\"dg-coil-box\"/><rect x=\"64\" y=\"102\" width=\"74\" height=\"10\" rx=\"2\" class=\"dg-pot-water\"/><rect x=\"58\" y=\"113\" width=\"86\" height=\"13\" rx=\"3\" class=\"dg-box\"/><text x=\"101\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">직렬 적층 (볼타 더미)</text><path d=\"M144,52 L254,52 L254,120 L144,120\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M144,52 L254,52 L254,120 L144,120\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M144,56 L250,56 L250,116 L144,116\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"254\" cy=\"86\" r=\"20\" class=\"dg-hl-fill\"/><text x=\"254\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">고전압</text><text x=\"254\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">N배!</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">층을 쌓을수록 전압 합산 (V = N·V1)</text><text x=\"170\" y=\"170\" text-anchor=\"middle\" class=\"dg-sub\">건전지 직렬 연결로 전압 높이는 원리</text></g></svg>"
  },
  "EL_006": {
    "id": "EL_006",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "옴의 법칙 — 전압(V), 저항(R), 전류(I)의 관계",
    "modes": [
      {
        "id": "a",
        "label": "낮은 저항 (큰 전류)",
        "caption": "같은 전압(V)이라도 도선의 저항(R)이 작으면 통로가 넓어져 전류(I)가 콸콸 많이 흘러요."
      },
      {
        "id": "b",
        "label": "높은 저항 (작은 전류)",
        "caption": "저항(R)이 커지면 전류가 지나가는 길이 좁아져 흐름(I)이 크게 줄어들고, 막힌 자리에서 열이 발생해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"옴의 법칙에서 저항이 작을 때와 클 때 전류 흐름을 비교하는 도식\"><defs><pattern id=\"dgG_EL_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"22\" y=\"64\" width=\"54\" height=\"62\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"49\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">전압 V</text><text x=\"49\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">밀어주는 힘</text><rect x=\"122\" y=\"68\" width=\"88\" height=\"54\" rx=\"8\" class=\"dg-cold-zone\"/><text x=\"166\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">저항 R 작음 (넓은 길)</text><path d=\"M76,84 L256,84\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M76,106 L256,106\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M76,84 L256,84\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M76,106 L256,106\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"258\" y=\"64\" width=\"60\" height=\"62\" rx=\"8\" class=\"dg-box\"/><text x=\"288\" y=\"90\" text-anchor=\"middle\" class=\"dg-tag-blue\">전류 I 큼</text><text x=\"288\" y=\"107\" text-anchor=\"middle\" class=\"dg-lbl\">I = V / R</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-lbl\">저항이 작으면 전류가 크게 흘러요</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-sub\">굵은 수도관으로 물이 많이 흐르는 원리</text></g><g class=\"dg-mode-only-b\"><rect x=\"22\" y=\"64\" width=\"54\" height=\"62\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"49\" y=\"92\" text-anchor=\"middle\" class=\"dg-lbl\">전압 V</text><text x=\"49\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">동일 전압</text><rect x=\"122\" y=\"76\" width=\"88\" height=\"38\" rx=\"6\" class=\"dg-coil-box\"/><path d=\"M130,95 L140,83 L150,107 L160,83 L170,107 L180,83 L190,107 L202,95\" fill=\"none\" class=\"dg-ink\"/><path d=\"M152,70 Q148,60 154,52\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M178,70 Q174,60 180,52\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><text x=\"166\" y=\"44\" text-anchor=\"middle\" class=\"dg-tag-warm\">저항 R 큼 (좁은 길·발열)</text><path d=\"M76,95 L122,95 M210,95 L256,95\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"258\" y=\"64\" width=\"60\" height=\"62\" rx=\"8\" class=\"dg-box\"/><text x=\"288\" y=\"90\" text-anchor=\"middle\" class=\"dg-tag-warm\">전류 I 작음</text><text x=\"288\" y=\"107\" text-anchor=\"middle\" class=\"dg-lbl\">V = I × R</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">저항이 크면 전류 흐름이 줄어요</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-sub\">토스터·전기장판은 저항열을 활용해요</text></g></svg>"
  },
  "EL_007": {
    "id": "EL_007",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "패러데이 전자기 유도 — 자기장의 변화가 전기를 만든다",
    "modes": [
      {
        "id": "a",
        "label": "자석이 움직일 때",
        "caption": "자석을 코일 안으로 넣거나 빼면 코일 속 자기장이 변하면서 유도 전류가 생겨 검류계 바늘이 크게 움직여요."
      },
      {
        "id": "b",
        "label": "자석이 멈춰 있을 때",
        "caption": "아무리 강한 자석이라도 코일 안에 가만히 멈춰 있으면 자기장 변화가 없어 전류는 0이 돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"자석을 움직일 때만 코일에 유도 전류가 흐르는 패러데이 전자기 유도 도식\"><defs><pattern id=\"dgG_EL_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_007)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"76\" width=\"38\" height=\"26\" rx=\"4\" class=\"dg-coil-box\"/><text x=\"43\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-warm\">N</text><rect x=\"62\" y=\"76\" width=\"38\" height=\"26\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"81\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-blue\">S</text><path d=\"M30,58 L108,58\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M102,53 L110,58 L102,63\" fill=\"none\" class=\"dg-ink\"/><text x=\"68\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-warm\">이동 중 →</text><ellipse cx=\"138\" cy=\"89\" rx=\"26\" ry=\"34\" fill=\"none\" class=\"dg-mag dg-mag--1\"/><ellipse cx=\"156\" cy=\"89\" rx=\"20\" ry=\"26\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><rect x=\"128\" y=\"64\" width=\"76\" height=\"50\" rx=\"8\" class=\"dg-box\"/><path d=\"M142,64 C136,89 136,89 142,114 M158,64 C152,89 152,89 158,114 M174,64 C168,89 168,89 174,114 M190,64 C184,89 184,89 190,114\" fill=\"none\" class=\"dg-coil-ring\"/><path d=\"M142,114 L142,140 L276,140 L276,114\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M142,114 L142,140 L276,140 L276,114\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"276\" cy=\"88\" r=\"26\" class=\"dg-hl-fill\"/><line x1=\"276\" y1=\"96\" x2=\"292\" y2=\"74\" class=\"dg-ink\"/><circle cx=\"276\" cy=\"96\" r=\"3\" class=\"dg-pol-p\"/><text x=\"276\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-warm\">전류 ON!</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">자기장이 변할 때 유도 전류 발생</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">발전기 터빈이 계속 돌아야 하는 이유</text></g><g class=\"dg-mode-only-b\"><rect x=\"114\" y=\"76\" width=\"38\" height=\"26\" rx=\"4\" class=\"dg-coil-box\"/><text x=\"133\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-warm\">N</text><rect x=\"152\" y=\"76\" width=\"38\" height=\"26\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"171\" y=\"93\" text-anchor=\"middle\" class=\"dg-tag-blue\">S</text><ellipse cx=\"152\" cy=\"89\" rx=\"48\" ry=\"34\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><rect x=\"110\" y=\"62\" width=\"84\" height=\"54\" rx=\"8\" fill=\"none\" class=\"dg-ink\"/><path d=\"M124,62 C118,89 118,89 124,116 M142,62 C136,89 136,89 142,116 M160,62 C154,89 154,89 160,116 M178,62 C172,89 172,89 178,116\" fill=\"none\" class=\"dg-coil-ring\"/><path d=\"M124,116 L124,140 L276,140 L276,114\" fill=\"none\" class=\"dg-ink-thin\"/><circle cx=\"276\" cy=\"88\" r=\"26\" class=\"dg-box\"/><line x1=\"276\" y1=\"96\" x2=\"276\" y2=\"70\" class=\"dg-ink\"/><circle cx=\"276\" cy=\"96\" r=\"3\" class=\"dg-pol-m\"/><text x=\"276\" y=\"128\" text-anchor=\"middle\" class=\"dg-sub\">전류 0</text><text x=\"152\" y=\"48\" text-anchor=\"middle\" class=\"dg-sub\">자석 정지 상태</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">자기장 변화 없음 → 전류 0</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">자석이나 코일이 계속 움직여야 발전</text></g></svg>"
  },
  "EL_008": {
    "id": "EL_008",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "맥스웰 전자기파 — 전기와 자기가 엮여 빛의 속도로",
    "modes": [
      {
        "id": "a",
        "label": "라디오파 (긴 파장)",
        "caption": "전기장(파랑)과 자기장(주황)이 서로를 만들어 내며 초속 30만 km로 퍼져요. 파장이 길면 건물도 돌아가는 라디오파가 돼요."
      },
      {
        "id": "b",
        "label": "가시광선 (짧은 파장)",
        "caption": "같은 전자기파라도 파장이 나노미터 수준으로 아주 촘촘해지면 우리 눈이 색깔로 느끼는 빛(가시광선)이 돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"전기장과 자기장이 엮여 퍼지는 전자기파의 긴 파장과 짧은 파장 비교 도식\"><defs><pattern id=\"dgG_EL_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_008)\"/><g class=\"dg-mode-only-a\"><line x1=\"24\" y1=\"100\" x2=\"318\" y2=\"100\" class=\"dg-ink-thin\"/><path d=\"M30,100 Q65,42 100,100 T170,100 T240,100 T310,100\" fill=\"none\" class=\"dg-wave dg-wave--1\"/><path d=\"M30,100 Q65,130 100,100 T170,100 T240,100 T310,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"65\" y1=\"56\" x2=\"205\" y2=\"56\" class=\"dg-ink\"/><text x=\"135\" y=\"48\" text-anchor=\"middle\" class=\"dg-tag-blue\">긴 파장 (라디오 전파)</text><text x=\"68\" y=\"138\" text-anchor=\"middle\" class=\"dg-tag-warm\">자기장 (B)</text><text x=\"256\" y=\"62\" text-anchor=\"middle\" class=\"dg-tag-blue\">전기장 (E)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">전기장 ↔ 자기장 연쇄 진동</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">1887년 헤르츠가 전파 실험으로 증명</text></g><g class=\"dg-mode-only-b\"><line x1=\"24\" y1=\"100\" x2=\"254\" y2=\"100\" class=\"dg-ink-thin\"/><path d=\"M28,100 Q38,56 48,100 T68,100 T88,100 T108,100 T128,100 T148,100 T168,100 T188,100 T208,100 T228,100 T248,100\" fill=\"none\" class=\"dg-wave dg-wave--1\"/><path d=\"M28,100 Q38,124 48,100 T68,100 T88,100 T108,100 T128,100 T148,100 T168,100 T188,100 T208,100 T228,100 T248,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M262,100 Q288,72 314,100 Q288,128 262,100 Z\" class=\"dg-hl-fill\"/><circle cx=\"288\" cy=\"100\" r=\"8\" class=\"dg-box\"/><text x=\"288\" y=\"136\" text-anchor=\"middle\" class=\"dg-lbl\">사람 눈</text><text x=\"138\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-warm\">짧은 파장 (400~700nm)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">빛도 초속 30만 km 전자기파!</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">전파·빛·X선은 파장만 다른 한 가족</text></g></svg>"
  },
  "EL_009": {
    "id": "EL_009",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "전류 전쟁 — 에디슨 직류(DC) 대 테슬라 교류(AC)",
    "modes": [
      {
        "id": "a",
        "label": "직류 (DC) 송전 한계",
        "caption": "직류는 변압기로 전압을 쉽게 높이기 어려워 큰 전류로 보내야 해요. 그래서 긴 전선에서 열로 새는 손실이 컸어요."
      },
      {
        "id": "b",
        "label": "교류 (AC) + 변압기",
        "caption": "교류는 변압기로 전압을 확 높여 작은 전류로 멀리 보낸 뒤, 집 앞에서 다시 낮춰 써요. 손실이 크게 줄어 표준이 되었어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"직류 송전의 열손실과 교류 변압기 고전압 송전을 비교하는 도식\"><defs><pattern id=\"dgG_EL_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_009)\"/><g class=\"dg-mode-only-a\"><rect x=\"20\" y=\"72\" width=\"54\" height=\"52\" rx=\"6\" class=\"dg-box\"/><text x=\"47\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">발전소</text><text x=\"47\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">110V DC</text><path d=\"M74,98 L266,98\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M74,98 L266,98\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M126,90 Q120,76 128,64\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M170,90 Q164,76 172,64\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M214,90 Q208,76 216,64\" fill=\"none\" class=\"dg-steam dg-steam--3\"/><text x=\"170\" y=\"52\" text-anchor=\"middle\" class=\"dg-tag-warm\">큰 전류 → 열손실 (I²R)</text><rect x=\"266\" y=\"72\" width=\"54\" height=\"52\" rx=\"6\" class=\"dg-box\"/><text x=\"293\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">가정</text><text x=\"293\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">전압 약화</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">직류(DC): 멀어질수록 전기가 약해짐</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-sub\">동네마다 발전소를 세워야 하는 한계</text></g><g class=\"dg-mode-only-b\"><rect x=\"18\" y=\"76\" width=\"46\" height=\"44\" rx=\"6\" class=\"dg-box\"/><text x=\"41\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">발전소</text><rect x=\"78\" y=\"70\" width=\"44\" height=\"56\" rx=\"6\" class=\"dg-coil-box\"/><text x=\"100\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">승압</text><text x=\"100\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">변압기</text><path d=\"M64,98 L78,98\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M122,98 L218,98\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M122,98 L218,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-blue\">초고압 · 소전류</text><text x=\"170\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">열손실 대폭 감소</text><rect x=\"218\" y=\"70\" width=\"44\" height=\"56\" rx=\"6\" class=\"dg-coil-box\"/><text x=\"240\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">강압</text><text x=\"240\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">변압기</text><path d=\"M262,98 L276,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"276\" y=\"76\" width=\"46\" height=\"44\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"299\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">가정</text><text x=\"299\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">220V</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">교류(AC): 변압기로 장거리 효율 송전</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-sub\">전압 10배 상승 → 손실 1/100로 감소</text></g></svg>"
  },
  "EL_010": {
    "id": "EL_010",
    "course": "elec_story",
    "kicker": "움직이는 원리 도식 · 번개를 길들인 사람들",
    "title": "트랜지스터 — 진공관을 밀어낸 반도체 스위치",
    "modes": [
      {
        "id": "a",
        "label": "진공관 (1940년대)",
        "caption": "유리관 속 필라멘트를 뜨겁게 달궈 전자를 날려 보냈어요. 크기가 크고 열이 심해 에니악처럼 방 하나를 차지했어요."
      },
      {
        "id": "b",
        "label": "반도체 트랜지스터",
        "caption": "불순물을 섞은 고체 반도체 결정에 작은 제어 전류만 넣어도 큰 전류를 켜고 끄거나 키울 수 있어요. 작고 튼튼해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-el_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"진공관과 고체 반도체 트랜지스터의 크기, 발열, 작동 방식을 비교하는 도식\"><defs><pattern id=\"dgG_EL_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EL_010)\"/><g class=\"dg-mode-only-a\"><path d=\"M130,134 L130,72 C130,44 210,44 210,72 L210,134 Z\" class=\"dg-box\"/><rect x=\"122\" y=\"134\" width=\"96\" height=\"16\" rx=\"4\" class=\"dg-coil-box\"/><circle cx=\"170\" cy=\"110\" r=\"16\" class=\"dg-heat-ring\"/><path d=\"M154,114 L162,100 L170,114 L178,100 L186,114\" fill=\"none\" class=\"dg-ink\"/><path d=\"M170,104 L170,66\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"146\" y1=\"64\" x2=\"194\" y2=\"64\" class=\"dg-ink\"/><path d=\"M144,44 Q138,32 146,24\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M196,44 Q190,32 198,24\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><text x=\"68\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-warm\">유리 진공관</text><text x=\"68\" y=\"100\" text-anchor=\"middle\" class=\"dg-sub\">고열 · 파손 잦음</text><text x=\"272\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">에니악 17,000개</text><text x=\"272\" y=\"100\" text-anchor=\"middle\" class=\"dg-sub\">방 한 칸 크기</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">필라멘트 가열로 전력 소모·발열 큼</text></g><g class=\"dg-mode-only-b\"><rect x=\"120\" y=\"52\" width=\"100\" height=\"78\" rx=\"8\" class=\"dg-box\"/><rect x=\"128\" y=\"60\" width=\"26\" height=\"62\" rx=\"3\" class=\"dg-pot-water\"/><text x=\"141\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">N</text><rect x=\"157\" y=\"60\" width=\"26\" height=\"62\" rx=\"3\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">P</text><rect x=\"186\" y=\"60\" width=\"26\" height=\"62\" rx=\"3\" class=\"dg-pot-water\"/><text x=\"199\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">N</text><path d=\"M30,90 L118,90\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M222,90 L312,90\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M30,90 L312,90\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,158 L170,126\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-tag-blue\">작은 제어 신호 (베이스)</text><text x=\"72\" y=\"76\" text-anchor=\"middle\" class=\"dg-sub\">큰 전류 입력</text><text x=\"270\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">증폭·스위치</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-lbl\">고체 반도체: 작은 신호로 큰 전류 제어</text></g></svg>"
  },
  "PH_002": {
    "id": "PH_002",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "정전식 터치 — 맨손과 장갑의 전기장 차이",
    "modes": [
      {
        "id": "a",
        "label": "맨손 터치 (도체)",
        "caption": "전기가 통하는 손가락이 유리에 닿으면 투명 전극의 전기장이 손가락으로 끌려가 정전용량이 변해요. 칩이 이 칸의 좌표를 즉시 찾아요."
      },
      {
        "id": "b",
        "label": "일반 장갑 (부도체)",
        "caption": "털장갑은 전기가 통하지 않는 부도체라 손가락과 전극 사이를 막아요. 전기장이 바뀌지 않아 화면이 누른 줄 몰라요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"정전식 터치스크린에서 맨손은 전기장을 변화시켜 인식되고 장갑은 무반응인 원리 도식\"><defs><pattern id=\"dgG_PH_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_002)\"/><g class=\"dg-mode-only-a\"><path d=\"M148,22 L192,22 L192,82 C192,98 148,98 148,82 Z\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"60\" text-anchor=\"middle\" class=\"dg-lbl\">맨손</text><text x=\"170\" y=\"74\" text-anchor=\"middle\" class=\"dg-sub\">(도체)</text><rect x=\"36\" y=\"96\" width=\"268\" height=\"18\" rx=\"4\" class=\"dg-box\"/><text x=\"74\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">강화유리</text><rect x=\"36\" y=\"116\" width=\"268\" height=\"20\" rx=\"4\" class=\"dg-cold-zone\"/><rect x=\"148\" y=\"116\" width=\"44\" height=\"20\" rx=\"3\" class=\"dg-pot-heat\"/><circle cx=\"170\" cy=\"126\" r=\"16\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"130\" text-anchor=\"middle\" class=\"dg-lbl\">감지!</text><path d=\"M124,116 Q136,84 156,88\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M216,116 Q204,84 184,88\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,116 L170,92\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"158\" text-anchor=\"middle\" class=\"dg-tag-blue\">정전용량 변화 → (x, y) 좌표 계산</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">투명 전극 바둑판을 초당 수십 번 스캔</text></g><g class=\"dg-mode-only-b\"><path d=\"M142,20 L198,20 L198,84 C198,100 142,100 142,84 Z\" class=\"dg-box\"/><path d=\"M152,26 L188,26 L188,74 C188,84 152,84 152,74 Z\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"56\" text-anchor=\"middle\" class=\"dg-lbl\">손가락</text><text x=\"170\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-warm\">장갑(부도체)</text><rect x=\"36\" y=\"100\" width=\"268\" height=\"18\" rx=\"4\" class=\"dg-box\"/><rect x=\"36\" y=\"120\" width=\"268\" height=\"20\" rx=\"4\" class=\"dg-pot-water\"/><path d=\"M52,130 Q100,118 148,130 T244,130 T296,130\" fill=\"none\" class=\"dg-wave dg-wave--1\"/><text x=\"170\" y=\"160\" text-anchor=\"middle\" class=\"dg-tag-warm\">전기장 변화 없음 → 무반응</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-sub\">터치 장갑은 손끝에 전도성 실을 섞어요</text></g></svg>"
  },
  "PH_003": {
    "id": "PH_003",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "리튬이온 배터리 — 이온 왕복과 노화 피막",
    "modes": [
      {
        "id": "a",
        "label": "새 배터리 (용량 100%)",
        "caption": "충전과 방전 때마다 리튬 이온이 분리막을 지나 양극과 흑연 음극 사이를 자유롭게 오가며 바깥 회로에 전기를 공급해요."
      },
      {
        "id": "b",
        "label": "2년 사용 (피막 노화)",
        "caption": "수백 번 충·방전을 거듭하면 음극 표면에 얇은 피막이 두꺼워지고 일부 리튬이 갇혀 오갈 이온이 줄어들어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"새 리튬이온 배터리의 활발한 이온 이동과 노화 시 피막에 리튬이 갇히는 현상 비교 도식\"><defs><pattern id=\"dgG_PH_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_003)\"/><g class=\"dg-mode-only-a\"><path d=\"M72,56 L72,30 L268,30 L268,56\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"23\" text-anchor=\"middle\" class=\"dg-tag-warm\">외부 회로: 전자(e−) 흐름 → 폰 작동</text><rect x=\"36\" y=\"56\" width=\"72\" height=\"92\" rx=\"8\" class=\"dg-coil-box\"/><text x=\"72\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">양극 (+)</text><text x=\"72\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">금속산화물</text><line x1=\"170\" y1=\"56\" x2=\"170\" y2=\"148\" class=\"dg-rebar\"/><text x=\"170\" y=\"160\" text-anchor=\"middle\" class=\"dg-sub\">분리막</text><rect x=\"232\" y=\"56\" width=\"72\" height=\"92\" rx=\"8\" class=\"dg-box\"/><line x1=\"244\" y1=\"76\" x2=\"292\" y2=\"76\" class=\"dg-ink-thin\"/><line x1=\"244\" y1=\"96\" x2=\"292\" y2=\"96\" class=\"dg-ink-thin\"/><line x1=\"244\" y1=\"116\" x2=\"292\" y2=\"116\" class=\"dg-ink-thin\"/><text x=\"268\" y=\"138\" text-anchor=\"middle\" class=\"dg-lbl\">음극(흑연)</text><path d=\"M112,78 L228,78 M112,102 L228,102 M112,126 L228,126\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-tag-blue\">리튬 이온(Li+) 자유 왕복 → 용량 넉넉</text></g><g class=\"dg-mode-only-b\"><rect x=\"36\" y=\"52\" width=\"72\" height=\"92\" rx=\"8\" class=\"dg-coil-box\"/><text x=\"72\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">양극 (+)</text><line x1=\"164\" y1=\"52\" x2=\"164\" y2=\"144\" class=\"dg-ink-thin\"/><rect x=\"212\" y=\"52\" width=\"24\" height=\"92\" rx=\"4\" class=\"dg-coil-box\"/><circle cx=\"224\" cy=\"72\" r=\"5\" class=\"dg-pol-p\"/><circle cx=\"224\" cy=\"98\" r=\"5\" class=\"dg-pol-p\"/><circle cx=\"224\" cy=\"124\" r=\"5\" class=\"dg-pol-p\"/><text x=\"224\" y=\"44\" text-anchor=\"middle\" class=\"dg-tag-warm\">두꺼운 피막</text><rect x=\"238\" y=\"52\" width=\"66\" height=\"92\" rx=\"8\" class=\"dg-box\"/><text x=\"271\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">음극</text><path d=\"M112,98 L206,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M198,66 L210,78 M198,118 L210,130\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">리튬 이온이 피막에 갇혀 이동 불가!</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-lbl\">오갈 리튬 감소 → 배터리 용량 축소</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-sub\">고온·완전 방전이 피막 성장을 앞당겨요</text></g></svg>"
  },
  "PH_004": {
    "id": "PH_004",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "GPS 삼변측량 — 위성 4대로 찾는 내 위치",
    "modes": [
      {
        "id": "a",
        "label": "위성 3대 (거리 교점)",
        "caption": "위성이 보낸 전파가 도착한 시간에 빛의 속도를 곱해 거리를 구해요. 세 위성에서 그린 세 원이 만나는 한 점이 내 위치예요."
      },
      {
        "id": "b",
        "label": "위성 4대 (시계 보정)",
        "caption": "폰 시계가 1억분의 1초만 틀려도 3m씩 어긋나요. 4번째 위성 신호로 시계 오차를 맞춰 세 원이 한 점에 딱 포개지게 해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"GPS 위성 3대의 거리 원 교차와 4번째 위성의 시계 오차 보정 원리 도식\"><defs><pattern id=\"dgG_PH_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_004)\"/><g class=\"dg-mode-only-a\"><circle cx=\"92\" cy=\"54\" r=\"82\" fill=\"none\" class=\"dg-mag dg-mag--1\"/><circle cx=\"248\" cy=\"54\" r=\"82\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><circle cx=\"170\" cy=\"166\" r=\"70\" fill=\"none\" class=\"dg-mag dg-mag--3\"/><rect x=\"74\" y=\"42\" width=\"36\" height=\"22\" rx=\"4\" class=\"dg-box\"/><text x=\"92\" y=\"57\" text-anchor=\"middle\" class=\"dg-lbl\">위성1</text><rect x=\"230\" y=\"42\" width=\"36\" height=\"22\" rx=\"4\" class=\"dg-box\"/><text x=\"248\" y=\"57\" text-anchor=\"middle\" class=\"dg-lbl\">위성2</text><rect x=\"152\" y=\"154\" width=\"36\" height=\"22\" rx=\"4\" class=\"dg-box\"/><text x=\"170\" y=\"169\" text-anchor=\"middle\" class=\"dg-lbl\">위성3</text><path d=\"M106,62 L162,92 M234,62 L178,92 M170,152 L170,106\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"170\" cy=\"96\" r=\"12\" class=\"dg-heat-ring\"/><circle cx=\"170\" cy=\"96\" r=\"6\" class=\"dg-pol-p\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">세 거리 원의 교점 = 내 위치</text><text x=\"266\" y=\"146\" text-anchor=\"middle\" class=\"dg-sub\">거리 = c × Δt</text></g><g class=\"dg-mode-only-b\"><circle cx=\"156\" cy=\"98\" r=\"42\" fill=\"none\" class=\"dg-ink-thin\"/><circle cx=\"184\" cy=\"98\" r=\"42\" fill=\"none\" class=\"dg-ink-thin\"/><circle cx=\"170\" cy=\"112\" r=\"42\" fill=\"none\" class=\"dg-ink-thin\"/><rect x=\"258\" y=\"36\" width=\"54\" height=\"26\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"285\" y=\"53\" text-anchor=\"middle\" class=\"dg-lbl\">위성 4</text><path d=\"M258,56 L178,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M70,100 L162,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"170\" cy=\"100\" r=\"10\" class=\"dg-ev-batt\"/><circle cx=\"170\" cy=\"100\" r=\"4\" class=\"dg-pol-m\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">4번째 위성으로 시계 오차 보정!</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">어긋나던 원이 한 점에 모여 정밀 측위</text></g></svg>"
  },
  "PH_005": {
    "id": "PH_005",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "와이파이 대 블루투스 — 거리·속도·전력의 선택",
    "modes": [
      {
        "id": "a",
        "label": "와이파이 (고속·넓음)",
        "caption": "전력을 넉넉히 써서 수십 m 안의 거실 전체로 대용량 영상 데이터를 빠르게 쏟아부어요."
      },
      {
        "id": "b",
        "label": "블루투스 (근거리·저전력)",
        "caption": "출력을 확 낮춰 10m 안팎의 가까운 거리에서만 적은 데이터를 주고받아요. 그래서 손톱만 한 이어폰 배터리가 오래가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"와이파이의 고출력 광대역 전송과 블루투스의 근거리 저전력 전송 비교 도식\"><defs><pattern id=\"dgG_PH_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_005)\"/><g class=\"dg-mode-only-a\"><rect x=\"24\" y=\"72\" width=\"54\" height=\"52\" rx=\"8\" class=\"dg-box\"/><line x1=\"38\" y1=\"72\" x2=\"38\" y2=\"52\" class=\"dg-ink\"/><line x1=\"64\" y1=\"72\" x2=\"64\" y2=\"52\" class=\"dg-ink\"/><text x=\"51\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">공유기</text><path d=\"M94,64 Q126,98 94,132\" fill=\"none\" class=\"dg-mag dg-mag--1\"/><path d=\"M126,48 Q170,98 126,148\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><path d=\"M162,36 Q216,98 162,160\" fill=\"none\" class=\"dg-mag dg-mag--3\"/><path d=\"M82,90 L254,90 M82,106 L254,106\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"258\" y=\"68\" width=\"60\" height=\"60\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"288\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">노트북·TV</text><text x=\"288\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">HD 영상</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">Wi-Fi: 고출력 · 수십 m · 고속 전송</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-sub\">전력 소비가 커서 전원 꽂은 공유기 필수</text></g><g class=\"dg-mode-only-b\"><rect x=\"74\" y=\"66\" width=\"48\" height=\"68\" rx=\"8\" class=\"dg-box\"/><text x=\"98\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">스마트폰</text><path d=\"M134,82 Q152,100 134,118\" fill=\"none\" class=\"dg-mag dg-mag--1\"/><path d=\"M150,74 Q172,100 150,126\" fill=\"none\" class=\"dg-mag dg-mag--2\"/><path d=\"M126,100 L196,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"200\" y=\"76\" width=\"54\" height=\"48\" rx=\"12\" class=\"dg-hl-fill\"/><text x=\"227\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">이어폰</text><rect x=\"268\" y=\"84\" width=\"42\" height=\"32\" rx=\"5\" class=\"dg-ev-batt\"/><text x=\"289\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">초절전</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">Bluetooth: 저출력 · 10m · 소리 전송</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-lbl\">전력을 아껴 작은 기기를 오래 구동</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-sub\">같은 2.4GHz 전파라도 목적별 설계 차이</text></g></svg>"
  },
  "PH_006": {
    "id": "PH_006",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "가속도·자이로 센서 — 칩 속 초소형 무게추",
    "modes": [
      {
        "id": "a",
        "label": "세로 상태 (중력 감지)",
        "caption": "칩 안의 머리카락보다 가는 실리콘 무게추가 중력에 아래로 살짝 처지면, 센서가 아래 방향을 알아채 세로 화면을 유지해요."
      },
      {
        "id": "b",
        "label": "가로 회전 (관성·회전)",
        "caption": "폰을 옆으로 돌리면 떨리던 무게추가 관성 때문에 옆으로 밀려요. 이 미세한 전기 변화로 회전 속도와 방향을 읽어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"스마트폰 세로 상태와 가로 회전 시 MEMS 칩 속 미세 무게추 이동 원리 도식\"><defs><pattern id=\"dgG_PH_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_006)\"/><g class=\"dg-mode-only-a\"><rect x=\"36\" y=\"48\" width=\"62\" height=\"104\" rx=\"10\" class=\"dg-box\"/><rect x=\"44\" y=\"60\" width=\"46\" height=\"78\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"67\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">세로</text><rect x=\"152\" y=\"48\" width=\"150\" height=\"104\" rx=\"10\" class=\"dg-cold-zone\"/><line x1=\"188\" y1=\"60\" x2=\"188\" y2=\"100\" class=\"dg-ink-thin\"/><line x1=\"266\" y1=\"60\" x2=\"266\" y2=\"100\" class=\"dg-ink-thin\"/><rect x=\"196\" y=\"96\" width=\"62\" height=\"34\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"227\" y=\"117\" text-anchor=\"middle\" class=\"dg-lbl\">무게추</text><path d=\"M227,132 L227,148\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M104,100 L146,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">가속도 센서: 중력이 당기는 방향 감지</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">실리콘 용수철에 매달린 초소형 무게추</text></g><g class=\"dg-mode-only-b\"><rect x=\"22\" y=\"70\" width=\"104\" height=\"60\" rx=\"10\" class=\"dg-box\"/><rect x=\"34\" y=\"78\" width=\"78\" height=\"44\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"73\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">가로 전환!</text><g transform=\"translate(73,46)\"><g class=\"dg-spin-slow\"><circle cx=\"0\" cy=\"0\" r=\"11\" fill=\"none\" class=\"dg-mag\"/><line x1=\"-7\" y1=\"0\" x2=\"7\" y2=\"0\" class=\"dg-ink\"/></g></g><rect x=\"158\" y=\"48\" width=\"150\" height=\"104\" rx=\"10\" class=\"dg-box\"/><line x1=\"168\" y1=\"82\" x2=\"220\" y2=\"82\" class=\"dg-ink-thin\"/><line x1=\"168\" y1=\"118\" x2=\"220\" y2=\"118\" class=\"dg-ink-thin\"/><rect x=\"222\" y=\"76\" width=\"62\" height=\"48\" rx=\"6\" class=\"dg-coil-box\"/><text x=\"253\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">옆으로 밀림</text><path d=\"M184,100 L218,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">자이로 센서: 회전 시 관성 밀림 측정</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">화면 회전과 카메라 손떨림 보정에 활용</text></g></svg>"
  },
  "PH_007": {
    "id": "PH_007",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "스마트폰 야간 카메라 — 다중 프레임 합성",
    "modes": [
      {
        "id": "a",
        "label": "야간 단컷 (노이즈 많음)",
        "caption": "작은 폰 센서는 어두운 곳에서 받는 빛이 적어 신호를 억지로 키우다 보면 무작위 잡음(노이즈)이 자글자글 끼어요."
      },
      {
        "id": "b",
        "label": "다중 합성 (야간 모드)",
        "caption": "셔터를 누르면 짧은 사진을 여러 장 연달아 찍어 흔들림을 맞춰 겹쳐요. 무작위 노이즈는 평균으로 사라지고 장면만 또렷해져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"어두운 곳 단컷의 노이즈와 여러 프레임을 합성해 노이즈를 줄이는 스마트폰 야간 카메라 원리 도식\"><defs><pattern id=\"dgG_PH_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_007)\"/><g class=\"dg-mode-only-a\"><path d=\"M24,84 L82,96 M24,112 L82,102\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"50\" y=\"72\" text-anchor=\"middle\" class=\"dg-sub\">약한 빛</text><ellipse cx=\"96\" cy=\"98\" rx=\"12\" ry=\"32\" class=\"dg-box\"/><text x=\"96\" y=\"144\" text-anchor=\"middle\" class=\"dg-sub\">작은 렌즈</text><rect x=\"156\" y=\"52\" width=\"142\" height=\"92\" rx=\"8\" class=\"dg-box\"/><path d=\"M172,126 L204,88 L234,114 L258,94 L282,126 Z\" class=\"dg-pot-water\"/><circle cx=\"178\" cy=\"72\" r=\"3.5\" class=\"dg-pol-p\"/><circle cx=\"218\" cy=\"68\" r=\"3.5\" class=\"dg-pol-p\"/><circle cx=\"252\" cy=\"76\" r=\"3.5\" class=\"dg-pol-p\"/><circle cx=\"196\" cy=\"106\" r=\"3.5\" class=\"dg-pol-p\"/><circle cx=\"274\" cy=\"98\" r=\"3.5\" class=\"dg-pol-p\"/><circle cx=\"238\" cy=\"84\" r=\"11\" class=\"dg-heat-ring\"/><text x=\"227\" y=\"160\" text-anchor=\"middle\" class=\"dg-tag-warm\">무작위 잡음(노이즈) 발생</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">야간 단컷: 적은 빛에 잡음이 도드라짐</text></g><g class=\"dg-mode-only-b\"><rect x=\"24\" y=\"48\" width=\"68\" height=\"46\" rx=\"6\" class=\"dg-box\"/><text x=\"58\" y=\"75\" text-anchor=\"middle\" class=\"dg-sub\">1컷</text><rect x=\"34\" y=\"68\" width=\"68\" height=\"46\" rx=\"6\" class=\"dg-box\"/><text x=\"68\" y=\"95\" text-anchor=\"middle\" class=\"dg-sub\">2컷</text><rect x=\"44\" y=\"88\" width=\"68\" height=\"46\" rx=\"6\" class=\"dg-box\"/><text x=\"78\" y=\"115\" text-anchor=\"middle\" class=\"dg-sub\">3~8컷</text><path d=\"M114,96 L154,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"156\" y=\"74\" width=\"54\" height=\"46\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"183\" y=\"95\" text-anchor=\"middle\" class=\"dg-lbl\">정렬·</text><text x=\"183\" y=\"109\" text-anchor=\"middle\" class=\"dg-lbl\">평균</text><path d=\"M210,96 L236,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"238\" y=\"56\" width=\"82\" height=\"82\" rx=\"8\" class=\"dg-ev-batt\"/><path d=\"M248,124 L268,90 L286,112 L298,96 L310,124 Z\" class=\"dg-hl-fill\"/><text x=\"279\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-blue\">선명한 야경!</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">다중 평균: 노이즈 상쇄 · 장면만 누적</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">작은 렌즈의 한계를 소프트웨어로 극복</text></g></svg>"
  },
  "PH_008": {
    "id": "PH_008",
    "course": "elec_phone",
    "kicker": "움직이는 원리 도식 · 손 안의 스마트폰",
    "title": "고속 충전 곡선 — 80% 정전류와 정전압",
    "modes": [
      {
        "id": "a",
        "label": "0~80% 정전류 (급속)",
        "caption": "초반에는 배터리 여유가 커서 정해진 큰 전류를 계속 밀어 넣어요(정전류·CC). 덕분에 30분 만에 절반 이상 빠르게 차요."
      },
      {
        "id": "b",
        "label": "80~100% 정전압 (보호)",
        "caption": "전압이 상한에 닿으면 전압을 고정하고 전류를 서서히 줄여요(정전압·CV). 발열과 리튬 손상을 막기 위한 안전 장치예요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ph_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"0에서 80퍼센트 정전류 급속 충전과 80에서 100퍼센트 정전압 완속 보호 구간 충전 곡선 도식\"><defs><pattern id=\"dgG_PH_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PH_008)\"/><g class=\"dg-mode-only-a\"><rect x=\"48\" y=\"42\" width=\"132\" height=\"106\" rx=\"4\" class=\"dg-hl-fill\"/><line x1=\"48\" y1=\"148\" x2=\"308\" y2=\"148\" class=\"dg-ink\"/><line x1=\"48\" y1=\"36\" x2=\"48\" y2=\"148\" class=\"dg-ink\"/><line x1=\"180\" y1=\"42\" x2=\"180\" y2=\"148\" class=\"dg-ink-thin\"/><path d=\"M48,148 L180,66\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M48,148 L180,66\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M180,66 Q230,48 302,44\" fill=\"none\" class=\"dg-ink-thin\"/><circle cx=\"180\" cy=\"66\" r=\"5\" class=\"dg-pol-p\"/><text x=\"42\" y=\"68\" text-anchor=\"end\" class=\"dg-sub\">80%</text><text x=\"42\" y=\"46\" text-anchor=\"end\" class=\"dg-sub\">100%</text><text x=\"114\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-warm\">정전류 (CC) 급속!</text><text x=\"244\" y=\"92\" text-anchor=\"middle\" class=\"dg-sub\">정전압 구간</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-lbl\">큰 전류를 일정하게 밀어 급속 충전</text><text x=\"178\" y=\"168\" text-anchor=\"middle\" class=\"dg-sub\">충전 시간 → (80% 지점 속도 전환)</text></g><g class=\"dg-mode-only-b\"><rect x=\"180\" y=\"42\" width=\"126\" height=\"106\" rx=\"4\" class=\"dg-cold-zone\"/><line x1=\"48\" y1=\"148\" x2=\"308\" y2=\"148\" class=\"dg-ink\"/><line x1=\"48\" y1=\"36\" x2=\"48\" y2=\"148\" class=\"dg-ink\"/><line x1=\"180\" y1=\"42\" x2=\"180\" y2=\"148\" class=\"dg-ink-thin\"/><path d=\"M48,148 L180,66\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M180,66 Q230,48 302,44\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M180,66 Q230,48 302,44\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"180\" cy=\"66\" r=\"5\" class=\"dg-pol-m\"/><text x=\"42\" y=\"68\" text-anchor=\"end\" class=\"dg-sub\">80%</text><text x=\"42\" y=\"46\" text-anchor=\"end\" class=\"dg-sub\">100%</text><text x=\"244\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-blue\">정전압 (CV) 완속</text><rect x=\"206\" y=\"92\" width=\"78\" height=\"32\" rx=\"6\" class=\"dg-ev-batt\"/><text x=\"245\" y=\"112\" text-anchor=\"middle\" class=\"dg-lbl\">발열·수명 보호</text><text x=\"170\" y=\"24\" text-anchor=\"middle\" class=\"dg-lbl\">전압 고정 · 전류 서서히 줄여 안전 완충</text><text x=\"178\" y=\"168\" text-anchor=\"middle\" class=\"dg-sub\">물병 끝에서 수도를 줄이는 것과 같아요</text></g></svg>"
  },
  "AI_002": {
    "id": "AI_002",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "MOSFET 트랜지스터 — 전압으로 여닫는 나노 스위치",
    "modes": [
      {
        "id": "a",
        "label": "게이트 ON (전류 1)",
        "caption": "위쪽 게이트(G)에 미세한 전압을 걸면 아래 실리콘에 전자가 모여 다리(채널)가 생기고, 소스에서 드레인으로 전류(1)가 흘러요."
      },
      {
        "id": "b",
        "label": "게이트 OFF (전류 0)",
        "caption": "게이트 전압을 끄면 채널이 사라져 전류가 딱 멈춰요(0). 움직이는 부품 없이 초당 수십억 번 켜고 끌 수 있어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"MOSFET 게이트 전압 ON과 OFF에 따라 채널이 열리고 닫히는 반도체 스위치 원리 도식\"><defs><pattern id=\"dgG_AI_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_002)\"/><g class=\"dg-mode-only-a\"><rect x=\"36\" y=\"78\" width=\"268\" height=\"74\" rx=\"8\" class=\"dg-box\"/><rect x=\"48\" y=\"78\" width=\"64\" height=\"38\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"80\" y=\"101\" text-anchor=\"middle\" class=\"dg-lbl\">소스(S)</text><rect x=\"228\" y=\"78\" width=\"64\" height=\"38\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"260\" y=\"101\" text-anchor=\"middle\" class=\"dg-lbl\">드레인(D)</text><rect x=\"122\" y=\"44\" width=\"96\" height=\"24\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"60\" text-anchor=\"middle\" class=\"dg-lbl\">게이트 +V (ON)</text><rect x=\"112\" y=\"84\" width=\"116\" height=\"18\" rx=\"3\" class=\"dg-pot-water\"/><path d=\"M60,93 L280,93\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M60,93 L280,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-blue\">전도 채널 열림 → 전류 통전 (1)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">손톱만 한 칩에 수백억 개가 집적돼요</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">기계 접점 없이 초당 수십억 번 스위칭</text></g><g class=\"dg-mode-only-b\"><rect x=\"36\" y=\"78\" width=\"268\" height=\"74\" rx=\"8\" class=\"dg-box\"/><rect x=\"48\" y=\"78\" width=\"64\" height=\"38\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"80\" y=\"101\" text-anchor=\"middle\" class=\"dg-lbl\">소스(S)</text><rect x=\"228\" y=\"78\" width=\"64\" height=\"38\" rx=\"4\" class=\"dg-pot-water\"/><text x=\"260\" y=\"101\" text-anchor=\"middle\" class=\"dg-lbl\">드레인(D)</text><rect x=\"122\" y=\"44\" width=\"96\" height=\"24\" rx=\"5\" class=\"dg-box\"/><text x=\"170\" y=\"60\" text-anchor=\"middle\" class=\"dg-sub\">게이트 0V (OFF)</text><path d=\"M56,93 L106,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M164,82 L176,104 M176,82 L164,104\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-warm\">채널 끊김 → 전류 차단 (0)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">게이트 전압을 끄면 즉시 차단 (0)</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">무어의 법칙: 나노 공정으로 초미세 집적</text></g></svg>"
  },
  "AI_003": {
    "id": "AI_003",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "압축 알고리즘 — 무손실(ZIP) 대 손실(JPEG)",
    "modes": [
      {
        "id": "a",
        "label": "무손실 (ZIP · 문서)",
        "caption": "반복되는 글자나 패턴을 짧은 규칙으로 바꿔 적어요. 풀면 단 1비트도 빠짐없이 원본 그대로 100% 되살아나요."
      },
      {
        "id": "b",
        "label": "손실 (JPEG · 사진)",
        "caption": "사람 눈이 잘 구별 못 하는 미세한 색 변화 정보를 과감히 버려요. 원본과 똑같지는 않지만 용량이 확 줄어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"반복 패턴을 줄여 100퍼센트 복원하는 ZIP 무손실 압축과 미세 성분을 버리는 JPEG 손실 압축 비교 도식\"><defs><pattern id=\"dgG_AI_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_003)\"/><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"64\" width=\"90\" height=\"58\" rx=\"8\" class=\"dg-box\"/><text x=\"63\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">AAAAABBB</text><text x=\"63\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">원본 8글자</text><path d=\"M108,93 L134,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"136\" y=\"68\" width=\"68\" height=\"50\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"90\" text-anchor=\"middle\" class=\"dg-tag-blue\">5A3B</text><text x=\"170\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">ZIP 4글자</text><path d=\"M204,93 L230,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"232\" y=\"64\" width=\"90\" height=\"58\" rx=\"8\" class=\"dg-ev-batt\"/><text x=\"277\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">AAAAABBB</text><text x=\"277\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">100% 원복!</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-tag-blue\">무손실: 반복 패턴을 짧은 규칙으로 치환</text><text x=\"170\" y=\"162\" text-anchor=\"middle\" class=\"dg-sub\">문서·코드는 1비트 오차도 없어야 해요</text></g><g class=\"dg-mode-only-b\"><rect x=\"18\" y=\"64\" width=\"82\" height=\"58\" rx=\"8\" class=\"dg-box\"/><text x=\"59\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">원본 사진</text><text x=\"59\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">10MB (RAW)</text><path d=\"M100,93 L128,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"130\" y=\"64\" width=\"80\" height=\"58\" rx=\"8\" class=\"dg-coil-box\"/><text x=\"170\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">미세 정보</text><text x=\"170\" y=\"106\" text-anchor=\"middle\" class=\"dg-tag-warm\">과감히 제거</text><path d=\"M156,60 Q150,48 158,40\" fill=\"none\" class=\"dg-steam dg-steam--1\"/><path d=\"M184,60 Q178,48 186,40\" fill=\"none\" class=\"dg-steam dg-steam--2\"/><path d=\"M210,93 L238,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"240\" y=\"64\" width=\"82\" height=\"58\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"281\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">JPEG 파일</text><text x=\"281\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">1MB (비슷!)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">손실: 눈이 못 느끼는 고주파 성분 삭제</text><text x=\"170\" y=\"162\" text-anchor=\"middle\" class=\"dg-sub\">사진·MP3·영상은 감각의 빈틈을 활용</text></g></svg>"
  },
  "AI_004": {
    "id": "AI_004",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "TCP/IP 패킷 교환 — 쪼개서 우회하고 재조립",
    "modes": [
      {
        "id": "a",
        "label": "분할·우회 전송 (IP)",
        "caption": "사진을 번호 붙인 작은 조각(패킷)으로 쪼개 보내요. 막힌 길은 알아서 피하고 비어 있는 여러 길로 나눠 날아가요."
      },
      {
        "id": "b",
        "label": "재조립·재요청 (TCP)",
        "caption": "도착지에 순서가 뒤바뀌어 들어와도 번호대로 다시 맞춰요. 빠진 패킷이 있으면 송신자에게 다시 보내 달라고 요청해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"데이터를 패킷으로 쪼개 여러 경로로 우회 전송하고 도착지에서 순서대로 재조립하는 TCP/IP 도식\"><defs><pattern id=\"dgG_AI_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_004)\"/><g class=\"dg-mode-only-a\"><rect x=\"20\" y=\"74\" width=\"52\" height=\"52\" rx=\"8\" class=\"dg-box\"/><text x=\"46\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">사진</text><text x=\"46\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">1·2·3</text><path d=\"M72,92 L134,56 L206,56 L268,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M72,108 L134,142 L206,142 L268,108\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"72\" y1=\"100\" x2=\"156\" y2=\"100\" class=\"dg-ink-thin\"/><circle cx=\"170\" cy=\"100\" r=\"13\" class=\"dg-coil-box\"/><path d=\"M164,94 L176,106 M176,94 L164,106\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"124\" text-anchor=\"middle\" class=\"dg-sub\">혼잡 우회</text><rect x=\"154\" y=\"44\" width=\"32\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"59\" text-anchor=\"middle\" class=\"dg-lbl\">#1</text><rect x=\"154\" y=\"131\" width=\"32\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"146\" text-anchor=\"middle\" class=\"dg-lbl\">#2</text><rect x=\"268\" y=\"74\" width=\"52\" height=\"52\" rx=\"8\" class=\"dg-box\"/><text x=\"294\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">상대폰</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">IP 라우팅: 패킷마다 빈 길로 분산 이동</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">선로를 독점하지 않아 동시 접속 가능</text></g><g class=\"dg-mode-only-b\"><rect x=\"22\" y=\"72\" width=\"56\" height=\"56\" rx=\"8\" class=\"dg-box\"/><text x=\"50\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">보낸 곳</text><text x=\"50\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">#2 대기</text><path d=\"M216,80 L84,80\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"150\" y=\"70\" text-anchor=\"middle\" class=\"dg-tag-warm\">TCP: #2 재전송 요청</text><path d=\"M84,114 L216,114\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"134\" y=\"103\" width=\"32\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"150\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">#2</text><rect x=\"222\" y=\"58\" width=\"96\" height=\"82\" rx=\"8\" class=\"dg-ev-batt\"/><rect x=\"232\" y=\"70\" width=\"22\" height=\"22\" rx=\"3\" class=\"dg-box\"/><text x=\"243\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">1</text><rect x=\"259\" y=\"70\" width=\"22\" height=\"22\" rx=\"3\" class=\"dg-hl-fill\"/><text x=\"270\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">2</text><rect x=\"286\" y=\"70\" width=\"22\" height=\"22\" rx=\"3\" class=\"dg-box\"/><text x=\"297\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">3</text><text x=\"270\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">순서대로 완성!</text><text x=\"270\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">원본 사진 복구</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-lbl\">TCP 검증: 순서 조립 및 누락 복구</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">주소와 번호표 덕분에 다른 파일과 안 섞임</text></g></svg>"
  },
  "AI_005": {
    "id": "AI_005",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "공개키 암호화와 HTTPS — 잠그는 키와 여는 키",
    "modes": [
      {
        "id": "a",
        "label": "공개키로 잠그기",
        "caption": "서버가 나눠 준 공개 자물쇠(공개키)로 카드 번호를 잠가 보내요. 카페 와이파이에서 누가 엿들어도 암호문이라 못 읽어요."
      },
      {
        "id": "b",
        "label": "개인키로 열기",
        "caption": "잠긴 상자는 오직 서버 금고 안에만 보관된 개인키로만 열 수 있어요. 열쇠를 따로 배송할 필요가 없어 안전해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"공개키로 암호화해 도청을 막고 서버의 개인키로만 복호화하는 HTTPS 원리 도식\"><defs><pattern id=\"dgG_AI_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_005)\"/><g class=\"dg-mode-only-a\"><rect x=\"20\" y=\"68\" width=\"68\" height=\"60\" rx=\"8\" class=\"dg-box\"/><text x=\"54\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">내 폰</text><text x=\"54\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">공개키 잠금</text><path d=\"M88,98 L252,98\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M88,98 L252,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"134\" y=\"76\" width=\"72\" height=\"44\" rx=\"8\" class=\"dg-hl-fill\"/><path d=\"M160,76 L160,64 C160,56 180,56 180,64 L180,76\" fill=\"none\" class=\"dg-ink\"/><text x=\"170\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">#9fK2@</text><text x=\"170\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">암호문</text><rect x=\"126\" y=\"136\" width=\"88\" height=\"32\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"156\" text-anchor=\"middle\" class=\"dg-tag-warm\">도청자: 해독 불가</text><path d=\"M170,120 L170,134\" fill=\"none\" class=\"dg-crack\"/><rect x=\"252\" y=\"68\" width=\"68\" height=\"60\" rx=\"8\" class=\"dg-box\"/><text x=\"286\" y=\"102\" text-anchor=\"middle\" class=\"dg-lbl\">결제 서버</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">공개키는 잠그기 전용! 엿들어도 해독 불가</text></g><g class=\"dg-mode-only-b\"><rect x=\"20\" y=\"68\" width=\"72\" height=\"60\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"56\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">#9fK2@</text><text x=\"56\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">도착 암호문</text><path d=\"M92,98 L142,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"144\" y=\"64\" width=\"76\" height=\"68\" rx=\"10\" class=\"dg-ev-batt\"/><circle cx=\"172\" cy=\"90\" r=\"8\" fill=\"none\" class=\"dg-ink\"/><line x1=\"180\" y1=\"90\" x2=\"202\" y2=\"90\" class=\"dg-ink\"/><line x1=\"194\" y1=\"90\" x2=\"194\" y2=\"98\" class=\"dg-ink\"/><text x=\"182\" y=\"116\" text-anchor=\"middle\" class=\"dg-lbl\">서버 개인키</text><path d=\"M220,98 L250,98\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"252\" y=\"68\" width=\"68\" height=\"60\" rx=\"8\" class=\"dg-box\"/><text x=\"286\" y=\"94\" text-anchor=\"middle\" class=\"dg-tag-blue\">결제 승인</text><text x=\"286\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">안전 복호화</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-warm\">개인키는 서버 금고에만 보관돼 안전해요</text><text x=\"170\" y=\"166\" text-anchor=\"middle\" class=\"dg-sub\">주소창 자물쇠(HTTPS)가 암호화 표시!</text></g></svg>"
  },
  "AI_006": {
    "id": "AI_006",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "인공신경망 가중치 — 오차를 줄이며 스스로 학습",
    "modes": [
      {
        "id": "a",
        "label": "학습 전 (무작위 가중치)",
        "caption": "처음에는 신경망 속 숫자 다이얼(가중치)이 뒤죽박죽이라 고양이 사진을 보고도 엉뚱한 답을 내고 오차가 크게 나요."
      },
      {
        "id": "b",
        "label": "학습 후 (가중치 최적화)",
        "caption": "수만 장의 사진으로 오차를 되짚어 다이얼을 조금씩 고치면, 뾰족한 귀·수염 신호가 강해지며 고양이를 정확히 맞혀요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"인공신경망이 학습 전 무작위 가중치에서 오차를 줄이며 최적 가중치를 찾는 원리 도식\"><defs><pattern id=\"dgG_AI_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_006)\"/><g class=\"dg-mode-only-a\"><circle cx=\"56\" cy=\"62\" r=\"16\" class=\"dg-box\"/><text x=\"56\" y=\"66\" text-anchor=\"middle\" class=\"dg-sub\">귀</text><circle cx=\"56\" cy=\"104\" r=\"16\" class=\"dg-box\"/><text x=\"56\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">수염</text><circle cx=\"56\" cy=\"146\" r=\"16\" class=\"dg-box\"/><text x=\"56\" y=\"150\" text-anchor=\"middle\" class=\"dg-sub\">배경</text><path d=\"M72,62 L152,82 M72,104 L152,82 M72,104 L152,126 M72,146 L152,126\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M184,82 L254,104 M184,126 L254,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><g transform=\"translate(168,82)\"><g class=\"dg-spin-slow\"><circle cx=\"0\" cy=\"0\" r=\"14\" class=\"dg-box\"/><line x1=\"0\" y1=\"-8\" x2=\"0\" y2=\"8\" class=\"dg-ink\"/></g></g><g transform=\"translate(168,126)\"><g class=\"dg-spin-slow-rev\"><circle cx=\"0\" cy=\"0\" r=\"14\" class=\"dg-box\"/><line x1=\"-8\" y1=\"0\" x2=\"8\" y2=\"0\" class=\"dg-ink\"/></g></g><rect x=\"254\" y=\"76\" width=\"68\" height=\"54\" rx=\"8\" class=\"dg-coil-box\"/><text x=\"288\" y=\"99\" text-anchor=\"middle\" class=\"dg-tag-warm\">강아지?</text><text x=\"288\" y=\"115\" text-anchor=\"middle\" class=\"dg-sub\">오차 큼!</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-warm\">초기 상태: 무작위 가중치 → 오답</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">정답과의 오차를 줄이며 다이얼 수정</text></g><g class=\"dg-mode-only-b\"><circle cx=\"56\" cy=\"62\" r=\"16\" class=\"dg-hl-fill\"/><text x=\"56\" y=\"66\" text-anchor=\"middle\" class=\"dg-lbl\">귀</text><circle cx=\"56\" cy=\"104\" r=\"16\" class=\"dg-hl-fill\"/><text x=\"56\" y=\"108\" text-anchor=\"middle\" class=\"dg-lbl\">수염</text><circle cx=\"56\" cy=\"146\" r=\"16\" class=\"dg-box\"/><text x=\"56\" y=\"150\" text-anchor=\"middle\" class=\"dg-sub\">배경</text><path d=\"M72,62 L152,82 M72,104 L152,82\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M72,62 L152,82 M72,104 L152,82\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M72,146 L152,126\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M184,82 L254,100\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M184,82 L254,100\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"168\" cy=\"82\" r=\"15\" class=\"dg-hl-fill\"/><text x=\"168\" y=\"86\" text-anchor=\"middle\" class=\"dg-lbl\">0.9</text><circle cx=\"168\" cy=\"126\" r=\"15\" class=\"dg-box\"/><text x=\"168\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">0.1</text><rect x=\"254\" y=\"74\" width=\"68\" height=\"54\" rx=\"8\" class=\"dg-ev-batt\"/><text x=\"288\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">고양이!</text><text x=\"288\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-blue\">확률 97%</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-tag-blue\">학습 완료: 귀·수염 연결이 굵어짐</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">규칙 없이 데이터로 판단 기준을 학습</text></g></svg>"
  },
  "AI_007": {
    "id": "AI_007",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "트랜스포머 어텐션 — 긴 문장 맥락을 한눈에",
    "modes": [
      {
        "id": "a",
        "label": "기존 순차 읽기",
        "caption": "예전 AI는 앞에서 뒤로 한 단어씩 차례로 넘겨 읽었어요. 문장이 길어지면 맨 앞 주어가 누구였는지 점점 희미해졌어요."
      },
      {
        "id": "b",
        "label": "셀프 어텐션 (트랜스포머)",
        "caption": "트랜스포머는 문장의 모든 토큰을 한꺼번에 펼치고 서로 관련도를 계산해요. 멀리 떨어진 '그것'과 '고양이'를 바로 연결해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"순차 읽기 모델과 모든 토큰을 직접 연결하는 트랜스포머 셀프 어텐션 비교 도식\"><defs><pattern id=\"dgG_AI_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_007)\"/><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"88\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"50\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">고양이가</text><rect x=\"98\" y=\"88\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"130\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">지붕에서</text><rect x=\"178\" y=\"88\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"210\" y=\"109\" text-anchor=\"middle\" class=\"dg-lbl\">뛰었는데</text><rect x=\"258\" y=\"88\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"290\" y=\"109\" text-anchor=\"middle\" class=\"dg-lbl\">그것은</text><path d=\"M82,105 L98,105\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M162,105 L178,105\" fill=\"none\" class=\"dg-ink\"/><path d=\"M242,105 L258,105\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"50\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">기억 희미...</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-lbl\">순차 처리: 길어지면 앞 맥락을 잊음</text><text x=\"170\" y=\"164\" text-anchor=\"middle\" class=\"dg-sub\">'그것은'이 가리키는 주어를 놓치기 쉬움</text></g><g class=\"dg-mode-only-b\"><rect x=\"18\" y=\"112\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"50\" y=\"133\" text-anchor=\"middle\" class=\"dg-lbl\">고양이가</text><rect x=\"98\" y=\"112\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"130\" y=\"133\" text-anchor=\"middle\" class=\"dg-sub\">지붕에서</text><rect x=\"178\" y=\"112\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"210\" y=\"133\" text-anchor=\"middle\" class=\"dg-sub\">뛰었는데</text><rect x=\"258\" y=\"112\" width=\"64\" height=\"34\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"290\" y=\"133\" text-anchor=\"middle\" class=\"dg-lbl\">그것은</text><path d=\"M290,112 Q170,28 50,112\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M290,112 Q170,28 50,112\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M290,112 Q210,76 130,112\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M290,112 Q250,90 210,112\" fill=\"none\" class=\"dg-ink-thin\"/><text x=\"170\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">어텐션 점수 0.86 (직접 연결!)</text><text x=\"170\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">셀프 어텐션: 멀어도 핵심 단어 연결</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">모든 토큰을 동시에 보며 문맥을 파악</text></g></svg>"
  },
  "AI_010": {
    "id": "AI_010",
    "course": "digital_ai",
    "kicker": "움직이는 원리 도식 · 손 안의 AI와 디지털 원리",
    "title": "CPU 직렬 대 GPU 병렬 — AI 엔진의 비밀",
    "modes": [
      {
        "id": "a",
        "label": "CPU (소수 정예 직렬)",
        "caption": "CPU는 똑똑한 소수 코어가 복잡한 판단을 순서대로 척척 처리해요. 하지만 수백만 번의 단순 행렬 곱셈은 줄 서서 기다려야 해요."
      },
      {
        "id": "b",
        "label": "GPU (수천 코어 병렬)",
        "caption": "GPU는 작은 단순 코어 수천 개를 나란히 깔아 두었어요. 그래픽 픽셀과 AI 행렬 연산을 한꺼번에 쏟아내듯 해치워요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ai_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"소수 고성능 코어가 직렬 처리하는 CPU와 다수 단순 코어가 동시 병렬 연산하는 GPU 비교 도식\"><defs><pattern id=\"dgG_AI_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_AI_010)\"/><g class=\"dg-mode-only-a\"><rect x=\"22\" y=\"76\" width=\"72\" height=\"48\" rx=\"8\" class=\"dg-box\"/><text x=\"58\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">행렬 작업</text><text x=\"58\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">한 줄 대기</text><path d=\"M94,100 L146,100\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M94,100 L146,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"148\" y=\"58\" width=\"82\" height=\"84\" rx=\"10\" class=\"dg-hl-fill\"/><g transform=\"translate(189,90)\"><g class=\"dg-spin-fast\"><circle cx=\"0\" cy=\"0\" r=\"16\" fill=\"none\" class=\"dg-ink\"/><line x1=\"-10\" y1=\"0\" x2=\"10\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-10\" x2=\"0\" y2=\"10\" class=\"dg-ink\"/></g></g><text x=\"189\" y=\"128\" text-anchor=\"middle\" class=\"dg-lbl\">CPU 코어</text><path d=\"M230,100 L264,100\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"266\" y=\"76\" width=\"54\" height=\"48\" rx=\"8\" class=\"dg-box\"/><text x=\"293\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">순차 완료</text><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">CPU: 복잡 판단 초고속 · 대량 행렬은 대기</text><text x=\"170\" y=\"172\" text-anchor=\"middle\" class=\"dg-sub\">천재 몇 명이 순서대로 푸는 직렬 방식</text></g><g class=\"dg-mode-only-b\"><rect x=\"20\" y=\"52\" width=\"54\" height=\"96\" rx=\"8\" class=\"dg-box\"/><text x=\"47\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">AI 행렬</text><text x=\"47\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">분할 투입</text><path d=\"M74,66 L122,66 M74,88 L122,88 M74,110 L122,110 M74,132 L122,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"124\" y=\"50\" width=\"104\" height=\"100\" rx=\"8\" class=\"dg-cold-zone\"/><rect x=\"132\" y=\"58\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"58\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"180\" y=\"58\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"204\" y=\"58\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"132\" y=\"80\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"80\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"180\" y=\"80\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"204\" y=\"80\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"132\" y=\"102\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"102\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"180\" y=\"102\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"204\" y=\"102\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"132\" y=\"124\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"156\" y=\"124\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"180\" y=\"124\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><rect x=\"204\" y=\"124\" width=\"18\" height=\"16\" rx=\"3\" class=\"dg-hl-fill\"/><path d=\"M228,66 L264,66 M228,88 L264,88 M228,110 L264,110 M228,132 L264,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"266\" y=\"52\" width=\"54\" height=\"96\" rx=\"8\" class=\"dg-ev-batt\"/><text x=\"293\" y=\"98\" text-anchor=\"middle\" class=\"dg-lbl\">동시</text><text x=\"293\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">완료!</text><text x=\"170\" y=\"28\" text-anchor=\"middle\" class=\"dg-tag-blue\">GPU: 수천 코어가 단순 연산 동시 처리</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-sub\">그래픽용 병렬 칩이 AI 핵심 엔진이 됨</text></g></svg>"
  }
});
}
