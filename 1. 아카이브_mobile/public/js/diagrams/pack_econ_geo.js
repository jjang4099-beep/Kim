/* pack_econ_geo.js — 경제 · 행동경제학 · 사고의 도구 · 지정학 원리 도식 (28종) */
'use strict';
if (typeof Mob !== 'undefined' && Mob._DIAGRAMS) {
  Object.assign(Mob._DIAGRAMS, {
  "EC_006": {
    "id": "EC_006",
    "course": "econ_money",
    "kicker": "움직이는 원리 도식 · 돈은 어떻게 굴러가나",
    "title": "리카도 비교우위 — 특화하고 바꿀 때 커지는 몫",
    "modes": [
      {
        "id": "a",
        "label": "자급자족 (무역 전)",
        "caption": "각 나라가 포도주와 옷감을 모두 직접 만들면, 상대적으로 서툰 일에 시간을 쓰느라 전체 생산량이 작아져요."
      },
      {
        "id": "b",
        "label": "특화 후 교역",
        "caption": "포르투갈은 포도주에, 영국은 덜 뒤처지는 옷감에 집중해 서로 바꾸면 두 나라 모두 더 많은 몫을 얻어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"포르투갈과 영국의 자급자족과 비교우위 특화 교역을 비교하는 도식\"><defs><pattern id=\"dgG_EC_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_006)\"/><rect x=\"20\" y=\"26\" width=\"104\" height=\"114\" rx=\"8\" class=\"dg-box\"/><text x=\"72\" y=\"44\" text-anchor=\"middle\" class=\"dg-lbl\">포르투갈</text><text x=\"72\" y=\"57\" text-anchor=\"middle\" class=\"dg-sub\">포도주 압도적 강점</text><rect x=\"216\" y=\"26\" width=\"104\" height=\"114\" rx=\"8\" class=\"dg-box\"/><text x=\"268\" y=\"44\" text-anchor=\"middle\" class=\"dg-lbl\">영국</text><text x=\"268\" y=\"57\" text-anchor=\"middle\" class=\"dg-sub\">옷감 상대적 강점</text><g class=\"dg-mode-only-a\"><rect x=\"32\" y=\"68\" width=\"38\" height=\"56\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"51\" y=\"100\" text-anchor=\"middle\" class=\"dg-sub\">포도주</text><rect x=\"76\" y=\"84\" width=\"36\" height=\"40\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"94\" y=\"108\" text-anchor=\"middle\" class=\"dg-sub\">옷감</text><rect x=\"228\" y=\"88\" width=\"36\" height=\"36\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"246\" y=\"110\" text-anchor=\"middle\" class=\"dg-sub\">포도주</text><rect x=\"270\" y=\"72\" width=\"38\" height=\"52\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"289\" y=\"102\" text-anchor=\"middle\" class=\"dg-sub\">옷감</text><line x1=\"170\" y1=\"34\" x2=\"170\" y2=\"134\" class=\"dg-ink-thin\" stroke-dasharray=\"4 4\"/><path d=\"M48,132 Q72,138 96,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M244,132 Q268,138 292,132\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"82\" text-anchor=\"middle\" class=\"dg-sub\">교역 없음</text><rect x=\"64\" y=\"154\" width=\"212\" height=\"28\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"172\" text-anchor=\"middle\" class=\"dg-lbl\">각자 분산 생산 → 전체 파이 작음</text></g><g class=\"dg-mode-only-b\"><rect x=\"32\" y=\"66\" width=\"80\" height=\"62\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"72\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">포도주 집중</text><text x=\"72\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-warm\">생산량 대폭 ↑</text><rect x=\"228\" y=\"66\" width=\"80\" height=\"62\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"268\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">옷감 집중</text><text x=\"268\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-blue\">생산량 대폭 ↑</text><path d=\"M128,74 L210,74\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M128,74 L210,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"212,74 204,69 204,79\" class=\"dg-pol-p\"/><text x=\"170\" y=\"65\" text-anchor=\"middle\" class=\"dg-tag-warm\">포도주 수출</text><path d=\"M212,110 L130,110\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M212,110 L130,110\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><polygon points=\"128,110 136,105 136,115\" class=\"dg-pol-m\"/><text x=\"170\" y=\"126\" text-anchor=\"middle\" class=\"dg-tag-blue\">옷감 수출</text><rect x=\"54\" y=\"154\" width=\"232\" height=\"28\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"172\" text-anchor=\"middle\" class=\"dg-lbl\">특화·교환 → 두 나라 모두 소비 증가</text></g></svg>"
  },
  "EC_008": {
    "id": "EC_008",
    "course": "econ_money",
    "kicker": "움직이는 원리 도식 · 돈은 어떻게 굴러가나",
    "title": "대공황과 케인스 — 절약의 역설과 재정 마중물",
    "modes": [
      {
        "id": "a",
        "label": "모두 아낄 때 (악순환)",
        "caption": "불안감에 모두가 지갑을 닫으면 기업 매출이 줄고 해고가 늘어, 오히려 모두의 소득이 더 쪼그라들어요."
      },
      {
        "id": "b",
        "label": "정부 마중물 (케인스)",
        "caption": "아무도 쓰지 않을 때 정부가 빚을 내서라도 공공사업에 돈을 풀면, 일자리와 소비가 다시 돌기 시작해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"대공황의 소비 위축 악순환과 케인스 재정 마중물 순환을 비교하는 도식\"><defs><pattern id=\"dgG_EC_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_008)\"/><rect x=\"122\" y=\"16\" width=\"96\" height=\"32\" rx=\"6\" class=\"dg-box\"/><rect x=\"236\" y=\"82\" width=\"86\" height=\"34\" rx=\"6\" class=\"dg-box\"/><rect x=\"122\" y=\"150\" width=\"96\" height=\"32\" rx=\"6\" class=\"dg-box\"/><rect x=\"18\" y=\"82\" width=\"86\" height=\"34\" rx=\"6\" class=\"dg-box\"/><g class=\"dg-mode-only-a\"><path d=\"M218,32 Q279,32 279,80\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M218,32 Q279,32 279,80\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M279,116 Q279,166 220,166\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M279,116 Q279,166 220,166\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M122,166 Q61,166 61,118\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M122,166 Q61,166 61,118\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M61,82 Q61,32 120,32\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M61,82 Q61,32 120,32\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-lbl\">가계 소비 ↓</text><text x=\"279\" y=\"103\" text-anchor=\"middle\" class=\"dg-lbl\">기업 매출 ↓</text><text x=\"170\" y=\"170\" text-anchor=\"middle\" class=\"dg-lbl\">공장 해고 ↑</text><text x=\"61\" y=\"103\" text-anchor=\"middle\" class=\"dg-lbl\">가계 소득 ↓</text><rect x=\"118\" y=\"76\" width=\"104\" height=\"46\" rx=\"8\" class=\"dg-cold-zone\"/><path d=\"M144,90 L156,102 L148,110\" fill=\"none\" class=\"dg-crack\"/><text x=\"174\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">절약의 역설</text><text x=\"174\" y=\"111\" text-anchor=\"middle\" class=\"dg-sub\">불황 악순환 심화</text></g><g class=\"dg-mode-only-b\"><path d=\"M218,32 Q279,32 279,80\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M218,32 Q279,32 279,80\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M279,116 Q279,166 220,166\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M279,116 Q279,166 220,166\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M122,166 Q61,166 61,118\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M122,166 Q61,166 61,118\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M61,82 Q61,32 120,32\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M61,82 Q61,32 120,32\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-lbl\">가계 소비 ↑</text><text x=\"279\" y=\"103\" text-anchor=\"middle\" class=\"dg-lbl\">기업 매출 ↑</text><text x=\"170\" y=\"170\" text-anchor=\"middle\" class=\"dg-lbl\">일자리 회복 ↑</text><text x=\"61\" y=\"103\" text-anchor=\"middle\" class=\"dg-lbl\">가계 소득 ↑</text><rect x=\"118\" y=\"76\" width=\"104\" height=\"46\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">정부 재정 투입</text><text x=\"170\" y=\"111\" text-anchor=\"middle\" class=\"dg-tag-blue\">공공사업 마중물</text><path d=\"M170,122 L170,148\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M222,99 L234,99\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/></g></svg>"
  },
  "EC_009": {
    "id": "EC_009",
    "course": "econ_money",
    "kicker": "움직이는 원리 도식 · 돈은 어떻게 굴러가나",
    "title": "닉슨 쇼크 — 금본위제에서 법정화폐로",
    "modes": [
      {
        "id": "a",
        "label": "1944 브레턴우즈",
        "caption": "미국이 달러를 금 1온스당 35달러로 묶어 보증하던 시기에는 금 보유량이 달러 발행의 닻 역할을 했어요."
      },
      {
        "id": "b",
        "label": "1971 닉슨 쇼크",
        "caption": "달러가 금보다 훨씬 많아지자 미국이 금 교환을 끊었고, 이때부터 돈은 금이 아닌 국가 신용으로만 굴러가요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_009\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"브레턴우즈 금 태환 체제와 1971년 닉슨 쇼크 이후 법정화폐 체제를 비교하는 도식\"><defs><pattern id=\"dgG_EC_009\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_009)\"/><rect x=\"20\" y=\"42\" width=\"92\" height=\"102\" rx=\"8\" class=\"dg-box\"/><text x=\"66\" y=\"60\" text-anchor=\"middle\" class=\"dg-lbl\">미국 금고</text><polygon points=\"38,118 46,102 64,102 72,118\" class=\"dg-hl-fill\"/><polygon points=\"60,118 68,102 86,102 94,118\" class=\"dg-hl-fill\"/><polygon points=\"49,102 57,86 75,86 83,102\" class=\"dg-hl-fill\"/><text x=\"66\" y=\"135\" text-anchor=\"middle\" class=\"dg-sub\">유한한 금 보유량</text><g class=\"dg-mode-only-a\"><path d=\"M114,92 L222,92\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M114,92 L222,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"134\" y=\"68\" width=\"72\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"83\" text-anchor=\"middle\" class=\"dg-lbl\">1oz = 35$</text><rect x=\"226\" y=\"52\" width=\"94\" height=\"82\" rx=\"8\" class=\"dg-box\"/><text x=\"273\" y=\"76\" text-anchor=\"middle\" class=\"dg-lbl\">미국 달러</text><text x=\"273\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-blue\">금 교환 보증</text><text x=\"273\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">발행 한계 고정</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">금에 묶인 달러 → 안정적이지만 공급 제약</text></g><g class=\"dg-mode-only-b\"><path d=\"M114,92 L152,92\" fill=\"none\" class=\"dg-ink\"/><path d=\"M188,92 L222,92\" fill=\"none\" class=\"dg-ink\"/><path d=\"M156,76 L168,90 L160,96 L176,112\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"62\" text-anchor=\"middle\" class=\"dg-tag-warm\">1971.8.15 태환 정지</text><rect x=\"222\" y=\"34\" width=\"98\" height=\"118\" rx=\"8\" class=\"dg-box\"/><rect x=\"232\" y=\"48\" width=\"78\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"271\" y=\"63\" text-anchor=\"middle\" class=\"dg-lbl\">달러 (법정화폐)</text><path d=\"M234,86 L306,86\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M234,104 L306,104\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M234,122 L306,122\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"271\" y=\"142\" text-anchor=\"middle\" class=\"dg-tag-warm\">신용 기반 발행 ↑</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-lbl\">금과 결별 → 국가 신용으로 도는 현대 화폐</text></g></svg>"
  },
  "EC_013": {
    "id": "EC_013",
    "course": "econ_crisis",
    "kicker": "움직이는 원리 도식 · 위기의 시대",
    "title": "일본의 거품 경제 — 저금리 팽창과 급랭 붕괴",
    "modes": [
      {
        "id": "a",
        "label": "1985~89 버블 팽창",
        "caption": "플라자 합의 뒤 일본은행이 금리를 크게 낮추자 싼 돈이 주식과 땅으로 몰려 닛케이 지수가 3배 가까이 뛰었어요."
      },
      {
        "id": "b",
        "label": "1989~ 금리 인상·붕괴",
        "caption": "뒤늦게 금리를 올리고 부동산 대출을 조이자 거품이 한꺼번에 꺼지며 수십 년 장기 침체가 시작됐어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_013\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"일본 거품 경제의 저금리 자산 폭등과 금리 인상 후 붕괴 곡선을 비교하는 도식\"><defs><pattern id=\"dgG_EC_013\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_013)\"/><line x1=\"42\" y1=\"28\" x2=\"42\" y2=\"162\" class=\"dg-ink\"/><line x1=\"42\" y1=\"162\" x2=\"316\" y2=\"162\" class=\"dg-ink\"/><text x=\"36\" y=\"36\" text-anchor=\"end\" class=\"dg-sub\">가격</text><text x=\"62\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">1985</text><text x=\"186\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">1989 정점</text><text x=\"296\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">1995~</text><g class=\"dg-mode-only-a\"><path d=\"M52,146 Q128,136 186,42\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M52,146 Q128,136 186,42\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"186\" cy=\"42\" r=\"12\" class=\"dg-heat-ring\"/><circle cx=\"186\" cy=\"42\" r=\"5\" class=\"dg-hl-fill\"/><rect x=\"54\" y=\"40\" width=\"94\" height=\"42\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"101\" y=\"57\" text-anchor=\"middle\" class=\"dg-lbl\">저금리 유동성</text><text x=\"101\" y=\"72\" text-anchor=\"middle\" class=\"dg-sub\">주식·도쿄 땅 폭등</text><text x=\"250\" y=\"46\" text-anchor=\"middle\" class=\"dg-tag-warm\">닛케이 38,915</text><text x=\"250\" y=\"62\" text-anchor=\"middle\" class=\"dg-sub\">4년 만에 약 3배</text></g><g class=\"dg-mode-only-b\"><path d=\"M52,146 Q128,136 186,42\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M186,42 Q220,126 306,144\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M186,42 Q220,126 306,144\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M178,34 L188,46 L180,54 L194,64\" fill=\"none\" class=\"dg-crack\"/><rect x=\"196\" y=\"24\" width=\"118\" height=\"38\" rx=\"6\" class=\"dg-box\"/><text x=\"255\" y=\"40\" text-anchor=\"middle\" class=\"dg-tag-warm\">금리 급인상·대출 규제</text><text x=\"255\" y=\"54\" text-anchor=\"middle\" class=\"dg-sub\">거품 한꺼번에 붕괴</text><rect x=\"208\" y=\"118\" width=\"104\" height=\"32\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"260\" y=\"138\" text-anchor=\"middle\" class=\"dg-lbl\">잃어버린 수십 년</text></g></svg>"
  },
  "EC_017": {
    "id": "EC_017",
    "course": "econ_crisis",
    "kicker": "움직이는 원리 도식 · 위기의 시대",
    "title": "리먼 브라더스 — 서브프라임 증권화와 도미노",
    "modes": [
      {
        "id": "a",
        "label": "2006 부실 포장 (AAA)",
        "caption": "집값이 오를 때는 신용 낮은 대출도 쪼개 묶어 높은 등급 증권으로 포장해 전 세계 투자자에게 팔았어요."
      },
      {
        "id": "b",
        "label": "2008 집값 하락·도미노",
        "caption": "집값이 꺾이고 연체가 터지자 증권 값이 폭락했고, 이를 잔뜩 쥔 리먼 브라더스부터 연쇄 붕괴가 일어났어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_017\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"서브프라임 주택대출 증권화가 집값 하락과 함께 금융 도미노 붕괴로 이어지는 도식\"><defs><pattern id=\"dgG_EC_017\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_017)\"/><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"58\" width=\"64\" height=\"76\" rx=\"6\" class=\"dg-box\"/><text x=\"50\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">서브프라임</text><text x=\"50\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">부실 대출</text><rect x=\"102\" y=\"58\" width=\"64\" height=\"76\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"134\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">증권 묶음</text><text x=\"134\" y=\"104\" text-anchor=\"middle\" class=\"dg-tag-blue\">AAA 등급</text><rect x=\"186\" y=\"58\" width=\"62\" height=\"76\" rx=\"6\" class=\"dg-box\"/><text x=\"217\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">투자은행</text><text x=\"217\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">리먼 보유</text><rect x=\"268\" y=\"58\" width=\"56\" height=\"76\" rx=\"6\" class=\"dg-box\"/><text x=\"296\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">세계 시장</text><text x=\"296\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">분산 매입</text><path d=\"M82,96 L102,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M166,96 L186,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M248,96 L268,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-tag-blue\">집값 상승기: 쪼개고 묶어 위험을 숨김</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">겉보기엔 안전해 보이지만 부실이 연결됨</text></g><g class=\"dg-mode-only-b\"><g transform=\"rotate(14 50 134)\"><rect x=\"18\" y=\"58\" width=\"58\" height=\"76\" rx=\"6\" class=\"dg-box\"/><text x=\"47\" y=\"94\" text-anchor=\"middle\" class=\"dg-tag-warm\">집값 ↓</text><text x=\"47\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">연체 폭증</text></g><g transform=\"rotate(20 132 134)\"><rect x=\"100\" y=\"58\" width=\"58\" height=\"76\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"129\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">증권 폭락</text><text x=\"129\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">등급 붕괴</text></g><g transform=\"rotate(26 212 134)\"><rect x=\"180\" y=\"58\" width=\"58\" height=\"76\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"209\" y=\"94\" text-anchor=\"middle\" class=\"dg-tag-warm\">리먼 파산</text><text x=\"209\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">2008.9.15</text></g><g transform=\"rotate(16 290 134)\"><rect x=\"260\" y=\"58\" width=\"56\" height=\"76\" rx=\"6\" class=\"dg-box\"/><text x=\"288\" y=\"94\" text-anchor=\"middle\" class=\"dg-lbl\">금융 마비</text><text x=\"288\" y=\"109\" text-anchor=\"middle\" class=\"dg-sub\">세계 확산</text></g><path d=\"M40,42 L308,42\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M40,42 L308,42\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M48,54 L60,68 L52,76\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">충격 전이 → 신용 경색 연쇄 도미노</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">첫 블록이 무너지자 전 세계 금융이 흔들림</text></g></svg>"
  },
  "EC_018": {
    "id": "EC_018",
    "course": "econ_crisis",
    "kicker": "움직이는 원리 도식 · 위기의 시대",
    "title": "양적완화(QE) — 0% 금리 너머의 유동성 카드",
    "modes": [
      {
        "id": "a",
        "label": "금리 0% 한계선",
        "caption": "2008년 연준이 기준금리를 사실상 0%까지 내렸는데도 얼어붙은 시장에는 돈이 잘 돌지 않았어요."
      },
      {
        "id": "b",
        "label": "양적완화 (자산 매입)",
        "caption": "금리를 더 내릴 수 없자 중앙은행이 직접 돈을 만들어 국채와 주택담보증권을 대량 매입하며 시중에 돈을 풀었어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ec_018\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"기준금리 0퍼센트 하한과 중앙은행의 양적완화 자산 매입 유동성 공급을 비교하는 도식\"><defs><pattern id=\"dgG_EC_018\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EC_018)\"/><rect x=\"20\" y=\"48\" width=\"92\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"66\" y=\"72\" text-anchor=\"middle\" class=\"dg-lbl\">중앙은행</text><text x=\"66\" y=\"88\" text-anchor=\"middle\" class=\"dg-sub\">미국 연준(Fed)</text><rect x=\"226\" y=\"48\" width=\"94\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"273\" y=\"74\" text-anchor=\"middle\" class=\"dg-lbl\">금융시장·은행</text><text x=\"273\" y=\"90\" text-anchor=\"middle\" class=\"dg-sub\">국채·MBS 보유</text><g class=\"dg-mode-only-a\"><rect x=\"34\" y=\"100\" width=\"64\" height=\"22\" rx=\"4\" class=\"dg-cold-zone\"/><text x=\"66\" y=\"115\" text-anchor=\"middle\" class=\"dg-tag-blue\">금리 0% 바닥</text><path d=\"M114,90 L224,90\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 5\"/><path d=\"M156,78 L170,92 L162,102\" fill=\"none\" class=\"dg-crack\"/><circle cx=\"170\" cy=\"90\" r=\"16\" class=\"dg-heat-ring\"/><text x=\"170\" y=\"64\" text-anchor=\"middle\" class=\"dg-tag-warm\">더 내릴 금리 없음</text><text x=\"273\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">경기 침체 지속</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">전통적 금리 인하 카드가 바닥난 상태</text></g><g class=\"dg-mode-only-b\"><rect x=\"30\" y=\"98\" width=\"72\" height=\"26\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"66\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">자산 0.9→4.5조$</text><path d=\"M114,74 L222,74\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M114,74 L222,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><polygon points=\"224,74 216,69 216,79\" class=\"dg-pol-p\"/><text x=\"170\" y=\"64\" text-anchor=\"middle\" class=\"dg-tag-warm\">새 화폐 대량 공급</text><path d=\"M224,110 L116,110\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M224,110 L116,110\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><polygon points=\"114,110 122,105 122,115\" class=\"dg-pol-m\"/><text x=\"170\" y=\"126\" text-anchor=\"middle\" class=\"dg-tag-blue\">국채·MBS 직접 매입</text><text x=\"273\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-warm\">시중 유동성 ↑</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">금리 대신 돈의 양을 늘려 경기 부양</text></g></svg>"
  },
  "EQ_001": {
    "id": "EQ_001",
    "course": "econ_news",
    "kicker": "움직이는 원리 도식 · 뉴스가 읽히는 경제",
    "title": "기준금리 0.25%p — 통화정책 전달 경로",
    "modes": [
      {
        "id": "a",
        "label": "기준금리 인상 (+)",
        "caption": "한국은행이 기준금리를 올리면 단기 콜금리와 은행채 금리가 따라 올라, 내 대출 이자 부담이 커지고 시중 돈이 줄어요."
      },
      {
        "id": "b",
        "label": "기준금리 인하 (−)",
        "caption": "기준금리를 내리면 은행의 자금 조달 비용이 낮아져 대출 금리가 내려가고, 가계와 기업의 소비·투자가 늘어나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eq_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"한국은행 기준금리 결정이 시장 금리와 대출 예금 이자로 전달되는 경로 도식\"><defs><pattern id=\"dgG_EQ_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EQ_001)\"/><rect x=\"18\" y=\"52\" width=\"70\" height=\"82\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"53\" y=\"72\" text-anchor=\"middle\" class=\"dg-lbl\">한국은행</text><text x=\"53\" y=\"86\" text-anchor=\"middle\" class=\"dg-sub\">기준금리</text><rect x=\"114\" y=\"60\" width=\"62\" height=\"66\" rx=\"7\" class=\"dg-box\"/><text x=\"145\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">단기 시장</text><text x=\"145\" y=\"103\" text-anchor=\"middle\" class=\"dg-sub\">콜·은행채</text><rect x=\"198\" y=\"60\" width=\"58\" height=\"66\" rx=\"7\" class=\"dg-box\"/><text x=\"227\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">시중은행</text><text x=\"227\" y=\"103\" text-anchor=\"middle\" class=\"dg-sub\">대출·예금</text><rect x=\"276\" y=\"56\" width=\"48\" height=\"74\" rx=\"7\" class=\"dg-box\"/><text x=\"300\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">내 지갑</text><g class=\"dg-mode-only-a\"><g transform=\"translate(53,112)\"><circle cx=\"0\" cy=\"0\" r=\"11\" class=\"dg-box\"/><g class=\"dg-spin-slow\"><line x1=\"-6\" y1=\"0\" x2=\"6\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-6\" x2=\"0\" y2=\"6\" class=\"dg-ink\"/></g></g><path d=\"M88,93 L114,93\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M88,93 L114,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M176,93 L198,93\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M176,93 L198,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M256,93 L276,93\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M256,93 L276,93\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">금리 인상 (+0.25%p) → 유동성 조임</text><text x=\"300\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-warm\">이자 ↑</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">변동금리 이자 증가 · 소비·물가 진정</text></g><g class=\"dg-mode-only-b\"><g transform=\"translate(53,112)\"><circle cx=\"0\" cy=\"0\" r=\"11\" class=\"dg-box\"/><g class=\"dg-spin-fast-rev\"><line x1=\"-6\" y1=\"0\" x2=\"6\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-6\" x2=\"0\" y2=\"6\" class=\"dg-ink\"/></g></g><path d=\"M88,93 L114,93\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M88,93 L114,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M176,93 L198,93\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M176,93 L198,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M256,93 L276,93\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M256,93 L276,93\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-blue\">금리 인하 (−0.25%p) → 자금 공급</text><text x=\"300\" y=\"108\" text-anchor=\"middle\" class=\"dg-tag-blue\">이자 ↓</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">대출 부담 완화 · 소비와 투자 확대</text></g></svg>"
  },
  "EQ_003": {
    "id": "EQ_003",
    "course": "econ_news",
    "kicker": "움직이는 원리 도식 · 뉴스가 읽히는 경제",
    "title": "채권 가격과 금리 — 반대로 움직이는 시소",
    "modes": [
      {
        "id": "a",
        "label": "시장 금리 상승 (3→4%)",
        "caption": "연 4%를 주는 새 채권이 나오면 내가 가진 연 3% 채권은 인기가 떨어져 값을 깎아줘야 팔려요."
      },
      {
        "id": "b",
        "label": "시장 금리 하락 (3→2%)",
        "caption": "새 채권 이자가 연 2%로 내려가면 연 3% 이자를 주는 내 채권이 귀해져 웃돈을 받고 팔 수 있어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eq_003\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"시장 금리와 기존 채권 가격이 시소처럼 반대로 움직이는 원리 도식\"><defs><pattern id=\"dgG_EQ_003\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EQ_003)\"/><polygon points=\"170,118 152,150 188,150\" class=\"dg-box\"/><line x1=\"50\" y1=\"150\" x2=\"290\" y2=\"150\" class=\"dg-ink-thin\"/><g class=\"dg-mode-only-a\"><line x1=\"64\" y1=\"86\" x2=\"276\" y2=\"140\" class=\"dg-ink\" stroke-width=\"3\"/><rect x=\"34\" y=\"44\" width=\"94\" height=\"42\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"81\" y=\"62\" text-anchor=\"middle\" class=\"dg-lbl\">시장 금리 ↑</text><text x=\"81\" y=\"77\" text-anchor=\"middle\" class=\"dg-tag-warm\">새 채권 연 4%</text><rect x=\"212\" y=\"96\" width=\"104\" height=\"42\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"264\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">기존 3% 채권 ↓</text><text x=\"264\" y=\"129\" text-anchor=\"middle\" class=\"dg-sub\">중고 가격 할인</text><path d=\"M134,58 Q192,48 242,88\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">새 채권 이자가 높아져 기존 채권 값은 하락</text></g><g class=\"dg-mode-only-b\"><line x1=\"64\" y1=\"140\" x2=\"276\" y2=\"86\" class=\"dg-ink\" stroke-width=\"3\"/><rect x=\"34\" y=\"96\" width=\"94\" height=\"42\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"81\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">시장 금리 ↓</text><text x=\"81\" y=\"129\" text-anchor=\"middle\" class=\"dg-tag-blue\">새 채권 연 2%</text><rect x=\"212\" y=\"44\" width=\"104\" height=\"42\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"264\" y=\"62\" text-anchor=\"middle\" class=\"dg-lbl\">기존 3% 채권 ↑</text><text x=\"264\" y=\"77\" text-anchor=\"middle\" class=\"dg-tag-blue\">웃돈 붙어 상승</text><path d=\"M134,104 Q192,86 208,66\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">고정 3% 매력 상승 → 기존 채권 값 상승</text></g></svg>"
  },
  "EQ_004": {
    "id": "EQ_004",
    "course": "econ_news",
    "kicker": "움직이는 원리 도식 · 뉴스가 읽히는 경제",
    "title": "복리와 72의 법칙 — 시간이 굴리는 눈덩이",
    "modes": [
      {
        "id": "a",
        "label": "복리 (이자에 이자)",
        "caption": "1,000만 원을 연 6% 복리로 두면 12년(72÷6)마다 2배가 되어 30년 뒤 약 5,743만 원까지 가파르게 커져요."
      },
      {
        "id": "b",
        "label": "단리 (원금만 계산)",
        "caption": "원금에만 해마다 60만 원씩 붙는 단리는 일직선으로만 늘어나 30년 뒤 2,800만 원에 그쳐 격차가 크게 벌어져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eq_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"연 6퍼센트 30년 투자 시 단리 직선과 복리 지수 곡선의 격차를 보여주는 그래프\"><defs><pattern id=\"dgG_EQ_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EQ_004)\"/><line x1=\"46\" y1=\"24\" x2=\"46\" y2=\"162\" class=\"dg-ink\"/><line x1=\"46\" y1=\"162\" x2=\"312\" y2=\"162\" class=\"dg-ink\"/><text x=\"40\" y=\"32\" text-anchor=\"end\" class=\"dg-sub\">6천만</text><text x=\"40\" y=\"144\" text-anchor=\"end\" class=\"dg-sub\">1천만</text><text x=\"54\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">0년</text><text x=\"144\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">12년(2배)</text><text x=\"222\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">20년</text><text x=\"300\" y=\"178\" text-anchor=\"middle\" class=\"dg-sub\">30년</text><g class=\"dg-mode-only-a\"><path d=\"M54,142 L300,104\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M54,142 Q178,126 300,34\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M54,142 Q178,126 300,34\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"144\" cy=\"118\" r=\"4.5\" class=\"dg-hl-fill\"/><circle cx=\"300\" cy=\"34\" r=\"5.5\" class=\"dg-hl-fill\"/><rect x=\"62\" y=\"34\" width=\"122\" height=\"40\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"123\" y=\"50\" text-anchor=\"middle\" class=\"dg-lbl\">72 ÷ 6% = 12년</text><text x=\"123\" y=\"65\" text-anchor=\"middle\" class=\"dg-sub\">12년마다 원금 2배</text><text x=\"264\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">5,743만 원</text><text x=\"264\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">단리 2,800만</text></g><g class=\"dg-mode-only-b\"><path d=\"M54,142 Q178,126 300,34\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M54,142 L300,104\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M54,142 L300,104\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><circle cx=\"300\" cy=\"104\" r=\"5\" class=\"dg-pol-m\"/><line x1=\"290\" y1=\"42\" x2=\"290\" y2=\"98\" class=\"dg-crack\" stroke-dasharray=\"3 2\"/><rect x=\"62\" y=\"36\" width=\"130\" height=\"40\" rx=\"6\" class=\"dg-box\"/><text x=\"127\" y=\"52\" text-anchor=\"middle\" class=\"dg-lbl\">단리: 매년 +60만 고정</text><text x=\"127\" y=\"67\" text-anchor=\"middle\" class=\"dg-tag-blue\">30년 뒤 2,800만 원</text><text x=\"244\" y=\"76\" text-anchor=\"middle\" class=\"dg-tag-warm\">복리와 2,943만 차</text></g></svg>"
  },
  "EQ_008": {
    "id": "EQ_008",
    "course": "econ_news",
    "kicker": "움직이는 원리 도식 · 뉴스가 읽히는 경제",
    "title": "원·달러 환율 — 오를 때와 내릴 때의 명암",
    "modes": [
      {
        "id": "a",
        "label": "환율 상승 (1,200원)",
        "caption": "원화 값이 내려가면 수출 기업은 같은 달러를 받아도 원화 수입이 늘지만, 수입 물가와 해외 여행비는 비싸져요."
      },
      {
        "id": "b",
        "label": "환율 하락 (1,000원)",
        "caption": "원화 값이 오르면 수입 원자재와 해외 직구·유학비 부담은 줄지만, 수출 기업은 가격 경쟁력이 떨어져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eq_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"원달러 환율 상승과 하락에 따른 수출 기업과 수입 소비자의 유불리를 비교하는 도식\"><defs><pattern id=\"dgG_EQ_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EQ_008)\"/><g class=\"dg-mode-only-a\"><rect x=\"94\" y=\"18\" width=\"152\" height=\"32\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-lbl\">1$ = 1,200원 (원화 약세)</text><rect x=\"18\" y=\"74\" width=\"130\" height=\"82\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"83\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">수출 기업 웃음</text><text x=\"83\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-warm\">2만$ → 2,400만 원</text><text x=\"83\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">원화 매출 +400만 ↑</text><rect x=\"192\" y=\"74\" width=\"130\" height=\"82\" rx=\"8\" class=\"dg-box\"/><text x=\"257\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">수입·소비자 부담</text><text x=\"257\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-warm\">원유·밀·여행비 ↑</text><text x=\"257\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">장바구니 물가 압박</text><path d=\"M170,50 L83,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,50 L257,72\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">같은 달러를 팔아 더 많은 원화를 받음</text></g><g class=\"dg-mode-only-b\"><rect x=\"94\" y=\"18\" width=\"152\" height=\"32\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-lbl\">1$ = 1,000원 (원화 강세)</text><rect x=\"18\" y=\"74\" width=\"130\" height=\"82\" rx=\"8\" class=\"dg-box\"/><text x=\"83\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">수출 기업 압박</text><text x=\"83\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">2만$ → 2,000만 원</text><text x=\"83\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">가격 경쟁력 부담</text><rect x=\"192\" y=\"74\" width=\"130\" height=\"82\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"257\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">수입·소비자 유리</text><text x=\"257\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-blue\">원자재·유학비 ↓</text><text x=\"257\" y=\"132\" text-anchor=\"middle\" class=\"dg-sub\">수입 물가 안정</text><path d=\"M170,50 L83,72\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,50 L257,72\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">적은 원화로 달러 구매 · 수입 비용 절감</text></g></svg>"
  },
  "EW_002": {
    "id": "EW_002",
    "course": "econ_wallet",
    "kicker": "움직이는 원리 도식 · 지갑 속 경제의 수수께끼",
    "title": "미끼 효과 — 팝콘 중 사이즈의 심리 함정",
    "modes": [
      {
        "id": "a",
        "label": "미끼 없음 (소 vs 대)",
        "caption": "소 5,000원과 대 7,000원만 놓이면 2,000원 차이가 크게 느껴져 많은 손님이 소 사이즈를 고르게 돼요."
      },
      {
        "id": "b",
        "label": "미끼 추가 (중 6,500원)",
        "caption": "애매하게 비싼 중 6,500원이 끼어들면 '500원만 더 내면 대'라는 비교가 생겨 대 사이즈로 선택이 쏠려요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ew_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"팝콘 소 대 2개 구성과 애매한 중 사이즈 미끼가 추가된 3개 구성의 선택 쏠림 도식\"><defs><pattern id=\"dgG_EW_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EW_002)\"/><g class=\"dg-mode-only-a\"><rect x=\"54\" y=\"96\" width=\"62\" height=\"52\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"85\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">소 (S)</text><text x=\"85\" y=\"134\" text-anchor=\"middle\" class=\"dg-tag-blue\">5,000원</text><rect x=\"214\" y=\"62\" width=\"76\" height=\"86\" rx=\"6\" class=\"dg-box\"/><text x=\"252\" y=\"100\" text-anchor=\"middle\" class=\"dg-lbl\">대 (L)</text><text x=\"252\" y=\"116\" text-anchor=\"middle\" class=\"dg-sub\">7,000원</text><path d=\"M170,38 Q120,44 88,92\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M170,38 Q120,44 88,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-lbl\">손님의 선택 (2,000원 차이 고민)</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">비교가 단순해 저렴한 '소' 선택 비중 ↑</text></g><g class=\"dg-mode-only-b\"><rect x=\"26\" y=\"96\" width=\"58\" height=\"52\" rx=\"6\" class=\"dg-box\"/><text x=\"55\" y=\"118\" text-anchor=\"middle\" class=\"dg-lbl\">소 (S)</text><text x=\"55\" y=\"134\" text-anchor=\"middle\" class=\"dg-sub\">5,000원</text><rect x=\"122\" y=\"78\" width=\"68\" height=\"70\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"156\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">중 (미끼)</text><text x=\"156\" y=\"120\" text-anchor=\"middle\" class=\"dg-tag-warm\">6,500원</text><rect x=\"226\" y=\"58\" width=\"82\" height=\"90\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"267\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">대 (L) 추천</text><text x=\"267\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-warm\">7,000원</text><text x=\"267\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">단 +500원!</text><path d=\"M164,74 Q202,38 258,54\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M164,74 Q202,38 258,54\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"30\" text-anchor=\"middle\" class=\"dg-tag-warm\">미끼 '중'과 비교 → '대'가 압도적 이득</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">'중'은 '대'를 돋보이게 하는 심리적 닻</text></g></svg>"
  },
  "EW_005": {
    "id": "EW_005",
    "course": "econ_wallet",
    "kicker": "움직이는 원리 도식 · 지갑 속 경제의 수수께끼",
    "title": "가격 차별 — 같은 좌석, 다른 지불 의향",
    "modes": [
      {
        "id": "a",
        "label": "단일 가격 (6만 원)",
        "caption": "모든 좌석을 6만 원으로 통일하면 4만 원까지만 낼 관광객은 포기해 빈자리가 남고 매출도 줄어요."
      },
      {
        "id": "b",
        "label": "가격 차별 (3만·9만)",
        "caption": "조기예약·환불불가 조건으로 시장을 나누면 관광객과 출장객 모두 태워 만석과 최대 매출을 동시에 얻어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ew_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"항공권 단일 가격 정책과 조건별 가격 차별의 좌석 점유율과 매출을 비교하는 도식\"><defs><pattern id=\"dgG_EW_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EW_005)\"/><rect x=\"20\" y=\"34\" width=\"104\" height=\"52\" rx=\"7\" class=\"dg-box\"/><text x=\"72\" y=\"54\" text-anchor=\"middle\" class=\"dg-lbl\">관광객 (유연)</text><text x=\"72\" y=\"70\" text-anchor=\"middle\" class=\"dg-sub\">지불 의향 최대 4만</text><rect x=\"20\" y=\"104\" width=\"104\" height=\"52\" rx=\"7\" class=\"dg-box\"/><text x=\"72\" y=\"124\" text-anchor=\"middle\" class=\"dg-lbl\">출장객 (급함)</text><text x=\"72\" y=\"140\" text-anchor=\"middle\" class=\"dg-sub\">지불 의향 최대 10만</text><rect x=\"216\" y=\"34\" width=\"104\" height=\"122\" rx=\"10\" class=\"dg-box\"/><text x=\"268\" y=\"54\" text-anchor=\"middle\" class=\"dg-lbl\">기내 같은 줄 좌석</text><g class=\"dg-mode-only-a\"><line x1=\"168\" y1=\"28\" x2=\"168\" y2=\"160\" class=\"dg-ink\" stroke-dasharray=\"4 3\"/><text x=\"168\" y=\"22\" text-anchor=\"middle\" class=\"dg-tag-warm\">단일가 6만 원</text><path d=\"M124,60 L158,60\" fill=\"none\" class=\"dg-ink-thin\"/><path d=\"M154,50 L166,70 M166,50 L154,70\" fill=\"none\" class=\"dg-crack\"/><rect x=\"232\" y=\"64\" width=\"72\" height=\"34\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"268\" y=\"85\" text-anchor=\"middle\" class=\"dg-sub\">빈 좌석 (0원)</text><path d=\"M124,130 L228,130\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M124,130 L228,130\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"232\" y=\"110\" width=\"72\" height=\"34\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"268\" y=\"131\" text-anchor=\"middle\" class=\"dg-lbl\">탑승 6만 원</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">총 매출 6만 원 · 빈 좌석 손실 발생</text></g><g class=\"dg-mode-only-b\"><rect x=\"138\" y=\"84\" width=\"64\" height=\"20\" rx=\"4\" class=\"dg-box\"/><text x=\"170\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">조건 분리</text><path d=\"M124,60 L228,78\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M124,60 L228,78\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"232\" y=\"64\" width=\"72\" height=\"34\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"268\" y=\"85\" text-anchor=\"middle\" class=\"dg-tag-blue\">조기 3만 원</text><path d=\"M124,130 L228,126\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M124,130 L228,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"232\" y=\"110\" width=\"72\" height=\"34\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"268\" y=\"131\" text-anchor=\"middle\" class=\"dg-tag-warm\">임박 9만 원</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">총 매출 12만 원 · 가격 차별로 만석 달성</text></g></svg>"
  },
  "EW_006": {
    "id": "EW_006",
    "course": "econ_wallet",
    "kicker": "움직이는 원리 도식 · 지갑 속 경제의 수수께끼",
    "title": "매몰비용 — 이미 낸 6만 원에 묶인 선택",
    "modes": [
      {
        "id": "a",
        "label": "본전 심리 (오류)",
        "caption": "이미 빠져나간 뷔페 6만 원이 아까워 배가 부른데도 한 접시 더 먹으면 오히려 불쾌감이라는 손해만 커져요."
      },
      {
        "id": "b",
        "label": "합리적 분리 (멈춤)",
        "caption": "되돌릴 수 없는 6만 원은 과거에 두고, 지금부터의 만족만 따지면 기분 좋게 숟가락을 내려놓게 돼요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-ew_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"이미 지출한 매몰비용이 현재 결정에 영향을 미치는 오류와 합리적 분리를 비교하는 도식\"><defs><pattern id=\"dgG_EW_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EW_006)\"/><rect x=\"18\" y=\"52\" width=\"94\" height=\"76\" rx=\"8\" class=\"dg-cold-zone\"/><text x=\"65\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">이미 낸 6만 원</text><text x=\"65\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">매몰비용</text><text x=\"65\" y=\"112\" text-anchor=\"middle\" class=\"dg-sub\">(회수 불가)</text><line x1=\"146\" y1=\"24\" x2=\"146\" y2=\"156\" class=\"dg-ink\" stroke-dasharray=\"5 3\"/><text x=\"146\" y=\"18\" text-anchor=\"middle\" class=\"dg-sub\">현재 시점</text><g class=\"dg-mode-only-a\"><path d=\"M112,90 Q148,90 198,66\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M112,90 Q148,90 198,66\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"202\" y=\"36\" width=\"120\" height=\"52\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"262\" y=\"56\" text-anchor=\"middle\" class=\"dg-tag-warm\">억지로 한 접시 더</text><text x=\"262\" y=\"73\" text-anchor=\"middle\" class=\"dg-sub\">과식·불쾌감 (순손해)</text><rect x=\"202\" y=\"104\" width=\"120\" height=\"42\" rx=\"7\" class=\"dg-box\"/><text x=\"262\" y=\"129\" text-anchor=\"middle\" class=\"dg-sub\">여기서 멈춤 (무시)</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">과거 비용에 묶여 현재 손해를 더 키움</text></g><g class=\"dg-mode-only-b\"><line x1=\"138\" y1=\"50\" x2=\"138\" y2=\"130\" class=\"dg-rebar\"/><text x=\"122\" y=\"42\" text-anchor=\"middle\" class=\"dg-tag-blue\">과거 차단</text><path d=\"M152,96 Q174,116 198,124\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M152,96 Q174,116 198,124\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"202\" y=\"36\" width=\"120\" height=\"42\" rx=\"7\" class=\"dg-box\"/><text x=\"262\" y=\"61\" text-anchor=\"middle\" class=\"dg-sub\">한 접시 더 (포기)</text><rect x=\"202\" y=\"96\" width=\"120\" height=\"54\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"262\" y=\"118\" text-anchor=\"middle\" class=\"dg-tag-blue\">여기서 멈춤 선택</text><text x=\"262\" y=\"135\" text-anchor=\"middle\" class=\"dg-sub\">기분 좋은 포만감 유지</text><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">앞으로 생길 편익과 비용만 저울질하는 선택</text></g></svg>"
  },
  "EB_001": {
    "id": "EB_001",
    "course": "behavioral_econ",
    "kicker": "움직이는 원리 도식 · 일상의 행동경제학",
    "title": "레몬 시장 — 정보 비대칭이 좋은 차를 밀어낸다",
    "modes": [
      {
        "id": "a",
        "label": "정보 비대칭 (붕괴)",
        "caption": "구매자가 품질을 구별 못 해 평균가만 부르면, 제값을 못 받는 좋은 차(복숭아)는 떠나고 불량차(레몬)만 남아요."
      },
      {
        "id": "b",
        "label": "품질 보증 (회복)",
        "caption": "성능 점검과 무상 보증으로 품질 정보가 투명해지면 좋은 차도 제값을 받아 시장 거래가 살아나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eb_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"중고차 정보 비대칭으로 좋은 차가 퇴출되는 레몬 시장과 품질 보증 후 시장 회복을 비교하는 도식\"><defs><pattern id=\"dgG_EB_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EB_001)\"/><rect x=\"102\" y=\"34\" width=\"136\" height=\"118\" rx=\"10\" class=\"dg-box\"/><text x=\"170\" y=\"52\" text-anchor=\"middle\" class=\"dg-lbl\">중고차 시장</text><g class=\"dg-mode-only-a\"><rect x=\"118\" y=\"64\" width=\"104\" height=\"32\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"84\" text-anchor=\"middle\" class=\"dg-tag-warm\">불량차 (500만) 잔류</text><rect x=\"18\" y=\"64\" width=\"72\" height=\"50\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"54\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">좋은 차</text><text x=\"54\" y=\"101\" text-anchor=\"middle\" class=\"dg-sub\">시장 이탈</text><path d=\"M114,120 L92,102\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M114,120 L92,102\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"250\" y=\"64\" width=\"74\" height=\"52\" rx=\"6\" class=\"dg-box\"/><text x=\"287\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">구매자</text><text x=\"287\" y=\"102\" text-anchor=\"middle\" class=\"dg-sub\">평균 1천만 제시</text><text x=\"170\" y=\"134\" text-anchor=\"middle\" class=\"dg-sub\">좋은 차 1,500만 손해</text><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-lbl\">정보 불투명 → 불량품만 남는 악화 구축</text></g><g class=\"dg-mode-only-b\"><rect x=\"116\" y=\"60\" width=\"108\" height=\"34\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"81\" text-anchor=\"middle\" class=\"dg-tag-blue\">인증 좋은 차 1,500만</text><rect x=\"116\" y=\"104\" width=\"108\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"125\" text-anchor=\"middle\" class=\"dg-sub\">고지 불량차 500만</text><rect x=\"18\" y=\"62\" width=\"72\" height=\"44\" rx=\"6\" class=\"dg-cold-zone\"/><text x=\"54\" y=\"81\" text-anchor=\"middle\" class=\"dg-lbl\">성능점검</text><text x=\"54\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">품질 보증</text><path d=\"M90,82 L114,78\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"250\" y=\"64\" width=\"74\" height=\"52\" rx=\"6\" class=\"dg-box\"/><text x=\"287\" y=\"85\" text-anchor=\"middle\" class=\"dg-lbl\">구매자</text><text x=\"287\" y=\"102\" text-anchor=\"middle\" class=\"dg-tag-blue\">제값 지불</text><path d=\"M248,80 L226,78\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"176\" text-anchor=\"middle\" class=\"dg-lbl\">정보 투명화 → 좋은 차 복귀와 거래 활성화</text></g></svg>"
  },
  "EB_007": {
    "id": "EB_007",
    "course": "behavioral_econ",
    "kicker": "움직이는 원리 도식 · 일상의 행동경제학",
    "title": "전망이론 — 이득보다 2배 가파른 손실 곡선",
    "modes": [
      {
        "id": "a",
        "label": "+10만 원 이득 (완만)",
        "caption": "기준점에서 10만 원을 얻을 때의 기쁨은 완만하게 올라가며, 액수가 커질수록 추가 기쁨은 점점 줄어들어요."
      },
      {
        "id": "b",
        "label": "−10만 원 손실 (절벽)",
        "caption": "같은 10만 원이라도 잃을 때는 곡선이 약 2배 더 가파르게 떨어져 훨씬 큰 고통으로 다가와요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eb_007\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"카너먼과 트버스키의 전망이론 비대칭 S자 가치 곡선을 보여주는 그래프\"><defs><pattern id=\"dgG_EB_007\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EB_007)\"/><line x1=\"34\" y1=\"86\" x2=\"306\" y2=\"86\" class=\"dg-ink\"/><line x1=\"170\" y1=\"20\" x2=\"170\" y2=\"182\" class=\"dg-ink\"/><text x=\"308\" y=\"82\" text-anchor=\"end\" class=\"dg-sub\">이득 (+)</text><text x=\"34\" y=\"82\" text-anchor=\"start\" class=\"dg-sub\">손실 (−)</text><text x=\"178\" y=\"30\" text-anchor=\"start\" class=\"dg-sub\">기쁨 ↑</text><text x=\"178\" y=\"178\" text-anchor=\"start\" class=\"dg-sub\">고통 ↓</text><g class=\"dg-mode-only-a\"><path d=\"M170,86 Q128,154 62,170\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M170,86 Q210,50 282,42\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M170,86 Q210,50 282,42\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"256\" y1=\"86\" x2=\"256\" y2=\"46\" class=\"dg-ink-thin\" stroke-dasharray=\"2 2\"/><circle cx=\"256\" cy=\"46\" r=\"5\" class=\"dg-hl-fill\"/><rect x=\"28\" y=\"26\" width=\"126\" height=\"42\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"91\" y=\"43\" text-anchor=\"middle\" class=\"dg-lbl\">+10만 원 → 기쁨 +1</text><text x=\"91\" y=\"58\" text-anchor=\"middle\" class=\"dg-tag-blue\">완만한 상승 곡선</text></g><g class=\"dg-mode-only-b\"><path d=\"M170,86 Q210,50 282,42\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><path d=\"M170,86 Q128,154 62,170\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M170,86 Q128,154 62,170\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"84\" y1=\"86\" x2=\"84\" y2=\"164\" class=\"dg-crack\" stroke-dasharray=\"3 2\"/><circle cx=\"84\" cy=\"164\" r=\"5.5\" class=\"dg-pol-p\"/><rect x=\"186\" y=\"110\" width=\"134\" height=\"46\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"253\" y=\"128\" text-anchor=\"middle\" class=\"dg-tag-warm\">−10만 원 → 고통 −2</text><text x=\"253\" y=\"144\" text-anchor=\"middle\" class=\"dg-sub\">이득보다 2배 가파른 절벽</text></g></svg>"
  },
  "EB_010": {
    "id": "EB_010",
    "course": "behavioral_econ",
    "kicker": "움직이는 원리 도식 · 일상의 행동경제학",
    "title": "죄수의 딜레마 — 각자의 합리가 부른 공멸",
    "modes": [
      {
        "id": "a",
        "label": "상호 협력 (가격 유지)",
        "caption": "두 카페가 모두 4,000원을 지키면 각자 100만 원씩 넉넉히 벌지만, 상대가 배신할 유혹이 늘 남아 있어요."
      },
      {
        "id": "b",
        "label": "내시 균형 (동반 인하)",
        "caption": "각자 손님을 뺏으려 3,000원으로 내리는 합리적 선택을 하면 결국 둘 다 20만 원만 버는 함정에 빠져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eb_010\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"두 카페의 가격 유지와 인하 선택을 2대2 보수 행렬로 보여주는 죄수의 딜레마 도식\"><defs><pattern id=\"dgG_EB_010\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EB_010)\"/><text x=\"150\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">B: 4천 원 유지</text><text x=\"254\" y=\"26\" text-anchor=\"middle\" class=\"dg-lbl\">B: 3천 원 인하</text><text x=\"54\" y=\"68\" text-anchor=\"middle\" class=\"dg-lbl\">A: 4천 유지</text><text x=\"54\" y=\"128\" text-anchor=\"middle\" class=\"dg-lbl\">A: 3천 인하</text><g class=\"dg-mode-only-a\"><rect x=\"102\" y=\"36\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-hl-fill\"/><rect x=\"206\" y=\"36\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><rect x=\"102\" y=\"98\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><rect x=\"206\" y=\"98\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><text x=\"150\" y=\"60\" text-anchor=\"middle\" class=\"dg-tag-blue\">둘 다 +100만</text><text x=\"150\" y=\"76\" text-anchor=\"middle\" class=\"dg-sub\">최선의 협력</text><text x=\"254\" y=\"68\" text-anchor=\"middle\" class=\"dg-sub\">A 0 / B +150</text><text x=\"150\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">A +150 / B 0</text><text x=\"254\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">둘 다 +20만</text><rect x=\"106\" y=\"40\" width=\"88\" height=\"48\" rx=\"4\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">함께 지키면 최선이지만 배신 유인이 존재함</text></g><g class=\"dg-mode-only-b\"><rect x=\"102\" y=\"36\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><rect x=\"206\" y=\"36\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><rect x=\"102\" y=\"98\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-box\"/><rect x=\"206\" y=\"98\" width=\"96\" height=\"56\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"150\" y=\"68\" text-anchor=\"middle\" class=\"dg-sub\">둘 다 +100만</text><text x=\"254\" y=\"68\" text-anchor=\"middle\" class=\"dg-sub\">A 0 / B +150</text><text x=\"150\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">A +150 / B 0</text><text x=\"254\" y=\"122\" text-anchor=\"middle\" class=\"dg-tag-warm\">둘 다 +20만</text><text x=\"254\" y=\"138\" text-anchor=\"middle\" class=\"dg-sub\">내시 균형 함정</text><path d=\"M184,78 L218,112\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M184,78 L218,112\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"210\" y=\"102\" width=\"88\" height=\"48\" rx=\"4\" fill=\"none\" class=\"dg-crack\" stroke-dasharray=\"4 3\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">각자 유리한 인하를 택해 동반 수익 급감</text></g></svg>"
  },
  "EH_005": {
    "id": "EH_005",
    "course": "econ_history",
    "kicker": "움직이는 원리 도식 · 역사적 사건으로 읽는 경제학",
    "title": "1973 오일쇼크 — 공급 충격과 스태그플레이션",
    "modes": [
      {
        "id": "a",
        "label": "평상시 균형 (시소)",
        "caption": "평소에는 수요가 늘면 경기와 물가가 함께 오르고, 경기가 식으면 물가가 내려가는 균형이 작동해요."
      },
      {
        "id": "b",
        "label": "유가 4배 (공급 충격)",
        "caption": "석유값이 4배 뛰면 생산 비용이 폭발해 공급 곡선이 왼쪽으로 밀리며 물가 폭등과 경기 침체가 동시에 닥쳐요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eh_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"1973년 오일쇼크로 총공급 곡선이 좌측 이동하며 스태그플레이션이 발생하는 그래프\"><defs><pattern id=\"dgG_EH_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EH_005)\"/><line x1=\"50\" y1=\"24\" x2=\"50\" y2=\"160\" class=\"dg-ink\"/><line x1=\"50\" y1=\"160\" x2=\"308\" y2=\"160\" class=\"dg-ink\"/><text x=\"44\" y=\"34\" text-anchor=\"end\" class=\"dg-sub\">물가</text><text x=\"298\" y=\"176\" text-anchor=\"end\" class=\"dg-sub\">생산량(경기) →</text><line x1=\"84\" y1=\"36\" x2=\"272\" y2=\"146\" class=\"dg-ink\"/><text x=\"278\" y=\"148\" text-anchor=\"start\" class=\"dg-sub\">수요</text><g class=\"dg-mode-only-a\"><line x1=\"114\" y1=\"146\" x2=\"264\" y2=\"40\" class=\"dg-pipe-cold\"/><line x1=\"114\" y1=\"146\" x2=\"264\" y2=\"40\" class=\"dg-flow dg-flow--cold\"/><text x=\"268\" y=\"38\" text-anchor=\"start\" class=\"dg-tag-blue\">공급</text><circle cx=\"184\" cy=\"95\" r=\"5.5\" class=\"dg-hl-fill\"/><rect x=\"62\" y=\"124\" width=\"116\" height=\"28\" rx=\"5\" class=\"dg-box\"/><text x=\"120\" y=\"142\" text-anchor=\"middle\" class=\"dg-lbl\">안정 균형 (E0)</text><text x=\"184\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">평상시: 물가와 경기가 같은 방향으로 움직임</text></g><g class=\"dg-mode-only-b\"><line x1=\"114\" y1=\"146\" x2=\"264\" y2=\"40\" class=\"dg-ink-thin\" stroke-dasharray=\"3 3\"/><line x1=\"68\" y1=\"118\" x2=\"208\" y2=\"24\" class=\"dg-pipe-hot\"/><line x1=\"68\" y1=\"118\" x2=\"208\" y2=\"24\" class=\"dg-flow dg-flow--hot\"/><text x=\"214\" y=\"32\" text-anchor=\"start\" class=\"dg-tag-warm\">공급 축소</text><path d=\"M224,66 L176,46\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><circle cx=\"141\" cy=\"69\" r=\"5.5\" class=\"dg-pol-p\"/><line x1=\"50\" y1=\"69\" x2=\"141\" y2=\"69\" class=\"dg-crack\" stroke-dasharray=\"3 2\"/><line x1=\"141\" y1=\"69\" x2=\"141\" y2=\"160\" class=\"dg-crack\" stroke-dasharray=\"3 2\"/><rect x=\"196\" y=\"70\" width=\"122\" height=\"44\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"257\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-warm\">물가 폭등 ↑</text><text x=\"257\" y=\"104\" text-anchor=\"middle\" class=\"dg-lbl\">경기 침체·실업 ↑</text><text x=\"184\" y=\"188\" text-anchor=\"middle\" class=\"dg-lbl\">유가 충격 → 불황과 고물가 동시 발생</text></g></svg>"
  },
  "EH_008": {
    "id": "EH_008",
    "course": "econ_history",
    "kicker": "움직이는 원리 도식 · 역사적 사건으로 읽는 경제학",
    "title": "네덜란드 병 — 자원 외화가 제조업을 무너뜨린다",
    "modes": [
      {
        "id": "a",
        "label": "1단계: 가스 외화 급증",
        "caption": "초대형 천연가스전 발견으로 수출 외화가 쏟아져 들어오면서 네덜란드 화폐 가치가 급격히 치솟았어요."
      },
      {
        "id": "b",
        "label": "2단계: 제조업 공동화",
        "caption": "자국 화폐가 너무 비싸지자 기존 제조업 수출품 값이 뛰어 경쟁력을 잃고 공장과 일자리가 무너졌어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-eh_008\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"천연가스 외화 유입으로 통화 가치가 급등해 제조업이 위축되는 네덜란드 병 도식\"><defs><pattern id=\"dgG_EH_008\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_EH_008)\"/><rect x=\"18\" y=\"50\" width=\"88\" height=\"84\" rx=\"8\" class=\"dg-box\"/><text x=\"62\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">천연가스전</text><text x=\"62\" y=\"96\" text-anchor=\"middle\" class=\"dg-sub\">대규모 수출</text><text x=\"62\" y=\"114\" text-anchor=\"middle\" class=\"dg-tag-blue\">외화 급증</text><rect x=\"126\" y=\"50\" width=\"88\" height=\"84\" rx=\"8\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">자국 화폐</text><text x=\"170\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-warm\">가치 급등 ↑</text><text x=\"170\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">(환율 급락)</text><rect x=\"234\" y=\"50\" width=\"88\" height=\"84\" rx=\"8\" class=\"dg-box\"/><text x=\"278\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">전통 제조업</text><g class=\"dg-mode-only-a\"><path d=\"M106,92 L126,92\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M106,92 L126,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M62,48 Q116,20 170,48\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"278\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">압박 누적 중</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">자원 복권에 환호하며 외화가 쏟아져 들어옴</text></g><g class=\"dg-mode-only-b\"><path d=\"M214,92 L234,92\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M214,92 L234,92\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M250,104 L268,120 M268,104 L250,120\" fill=\"none\" class=\"dg-crack\"/><text x=\"278\" y=\"98\" text-anchor=\"middle\" class=\"dg-tag-warm\">수출 급감 ↓</text><text x=\"292\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">실업 ↑</text><text x=\"170\" y=\"32\" text-anchor=\"middle\" class=\"dg-tag-warm\">비싼 화폐 → 공산품 수출 가격 폭등</text><text x=\"170\" y=\"168\" text-anchor=\"middle\" class=\"dg-lbl\">자원 붐의 역설 → 제조업 기반 위축</text></g></svg>"
  },
  "PSY_002": {
    "id": "PSY_002",
    "course": "mental_models_tools",
    "kicker": "움직이는 원리 도식 · 흔들리지 않는 사고의 도구들",
    "title": "통제의 이분법 — 에너지를 어디에 쓸 것인가",
    "modes": [
      {
        "id": "a",
        "label": "통제 밖에 소모",
        "caption": "날씨나 타인의 기분, 이미 지나간 실수처럼 바꿀 수 없는 바깥 원에 화를 쏟으면 마음만 지쳐요."
      },
      {
        "id": "b",
        "label": "통제 안에 집중",
        "caption": "내 판단과 태도, 지금 할 행동이라는 안쪽 원에 에너지를 모으면 흔들리지 않는 평온을 지켜요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-psy_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"통제 밖 영역과 통제 안 영역을 동심원으로 나누어 보여주는 에픽테토스 통제의 이분법 도식\"><defs><pattern id=\"dgG_PSY_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PSY_002)\"/><circle cx=\"170\" cy=\"94\" r=\"72\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-sub\">통제 밖: 날씨 · 타인 반응 · 과거</text><g class=\"dg-mode-only-a\"><circle cx=\"170\" cy=\"94\" r=\"36\" class=\"dg-box\"/><text x=\"170\" y=\"91\" text-anchor=\"middle\" class=\"dg-lbl\">통제 안</text><text x=\"170\" y=\"105\" text-anchor=\"middle\" class=\"dg-sub\">방치됨</text><path d=\"M134,94 L96,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M206,94 L244,74\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,130 L170,162\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M86,68 L98,78\" fill=\"none\" class=\"dg-crack\"/><path d=\"M254,68 L242,78\" fill=\"none\" class=\"dg-crack\"/><text x=\"54\" y=\"100\" text-anchor=\"middle\" class=\"dg-tag-warm\">분노·불안</text><text x=\"286\" y=\"100\" text-anchor=\"middle\" class=\"dg-tag-warm\">에너지 소진</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">바꿀 수 없는 일에 매달려 무력감만 커짐</text></g><g class=\"dg-mode-only-b\"><circle cx=\"170\" cy=\"94\" r=\"40\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"90\" text-anchor=\"middle\" class=\"dg-lbl\">통제 안 집중</text><text x=\"170\" y=\"105\" text-anchor=\"middle\" class=\"dg-tag-blue\">판단·태도·행동</text><path d=\"M98,94 L128,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M242,94 L212,94\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M170,158 L170,136\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><text x=\"52\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">흘려보냄</text><text x=\"288\" y=\"98\" text-anchor=\"middle\" class=\"dg-sub\">흘려보냄</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">내 힘 안의 선택에 집중해 단단한 평온 유지</text></g></svg>"
  },
  "PSY_004": {
    "id": "PSY_004",
    "course": "mental_models_tools",
    "kicker": "움직이는 원리 도식 · 흔들리지 않는 사고의 도구들",
    "title": "확증편향과 에코챔버 — 알고리즘이 키우는 메아리",
    "modes": [
      {
        "id": "a",
        "label": "확증편향 (에코챔버)",
        "caption": "내 믿음에 맞는 정보만 통과시키고 반대 근거는 튕겨내면, 같은 말만 되울리며 편견이 더 단단해져요."
      },
      {
        "id": "b",
        "label": "반증 탐색 (열린 검증)",
        "caption": "일부러 반대 근거까지 필터 안으로 들여 검토하면 착각을 바로잡고 훨씬 정확한 판단에 다가서요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-psy_004\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"확증편향 필터와 에코챔버 증폭 구조 및 반증 탐색을 비교하는 도식\"><defs><pattern id=\"dgG_PSY_004\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PSY_004)\"/><rect x=\"18\" y=\"42\" width=\"74\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"55\" y=\"63\" text-anchor=\"middle\" class=\"dg-lbl\">찬성 정보</text><rect x=\"18\" y=\"108\" width=\"74\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"55\" y=\"129\" text-anchor=\"middle\" class=\"dg-lbl\">반대 근거</text><g class=\"dg-mode-only-a\"><line x1=\"122\" y1=\"36\" x2=\"122\" y2=\"150\" class=\"dg-ink\" stroke-dasharray=\"5 4\"/><rect x=\"148\" y=\"40\" width=\"166\" height=\"104\" rx=\"12\" class=\"dg-cold-zone\"/><circle cx=\"231\" cy=\"92\" r=\"34\" fill=\"none\" class=\"dg-pipe-hot\"/><circle cx=\"231\" cy=\"92\" r=\"34\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"231\" y=\"88\" text-anchor=\"middle\" class=\"dg-tag-warm\">에코챔버</text><text x=\"231\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">기존 믿음 증폭</text><path d=\"M92,59 L188,59\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M92,125 L118,125 L102,146\" fill=\"none\" class=\"dg-crack\"/><text x=\"120\" y=\"164\" text-anchor=\"middle\" class=\"dg-tag-warm\">반대 차단</text><text x=\"196\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">보고 싶은 증거만 편식 → 확신 과잉</text></g><g class=\"dg-mode-only-b\"><path d=\"M92,59 L164,76\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M92,59 L164,76\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M92,125 L164,108\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M92,125 L164,108\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"168\" y=\"48\" width=\"148\" height=\"88\" rx=\"10\" class=\"dg-hl-fill\"/><text x=\"242\" y=\"78\" text-anchor=\"middle\" class=\"dg-lbl\">균형 검증 테이블</text><text x=\"242\" y=\"96\" text-anchor=\"middle\" class=\"dg-tag-blue\">찬성 + 반대 교차 확인</text><text x=\"242\" y=\"114\" text-anchor=\"middle\" class=\"dg-sub\">가설 수정·업데이트</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">반대 증거를 검증할 때 비로소 현실이 보임</text></g></svg>"
  },
  "PSY_006": {
    "id": "PSY_006",
    "course": "mental_models_tools",
    "kicker": "움직이는 원리 도식 · 흔들리지 않는 사고의 도구들",
    "title": "프레이밍과 앵커링 — 같은 사실, 다른 액자",
    "modes": [
      {
        "id": "a",
        "label": "긍정 액자 (90% 무지방)",
        "caption": "수학적으로 완전히 같은 제품이라도 '90% 무지방'과 높은 정가 닻을 씌우면 마음이 압도적으로 끌려요."
      },
      {
        "id": "b",
        "label": "부정 액자 (지방 10%)",
        "caption": "똑같은 성분을 '지방 10% 함유'라고 손실·위험 액자에 담는 순간 경계심이 커지며 구매를 망설여요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-psy_006\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"동일한 요거트 성분이 긍정 프레임과 부정 프레임에 따라 판단을 반대로 이끄는 도식\"><defs><pattern id=\"dgG_PSY_006\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_PSY_006)\"/><rect x=\"108\" y=\"18\" width=\"124\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"39\" text-anchor=\"middle\" class=\"dg-lbl\">실체: 지방 10g / 100g</text><path d=\"M98,162 A72,72 0 0,1 242,162\" fill=\"none\" class=\"dg-ink-thin\"/><text x=\"82\" y=\"166\" text-anchor=\"end\" class=\"dg-sub\">회피</text><text x=\"258\" y=\"166\" text-anchor=\"start\" class=\"dg-sub\">선호</text><g class=\"dg-mode-only-a\"><rect x=\"84\" y=\"64\" width=\"172\" height=\"38\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"81\" text-anchor=\"middle\" class=\"dg-tag-blue\">액자: \"90% 무지방!\"</text><text x=\"170\" y=\"95\" text-anchor=\"middle\" class=\"dg-sub\">닻: 정가 10만 → 5만</text><path d=\"M170,102 L222,126\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"170\" y1=\"162\" x2=\"224\" y2=\"126\" class=\"dg-ink\" stroke-width=\"2.4\"/><circle cx=\"170\" cy=\"162\" r=\"4.5\" class=\"dg-pol-m\"/><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">긍정 프레임·높은 닻 → 구매 호감 급상승</text></g><g class=\"dg-mode-only-b\"><rect x=\"84\" y=\"64\" width=\"172\" height=\"38\" rx=\"7\" class=\"dg-cold-zone\"/><text x=\"170\" y=\"81\" text-anchor=\"middle\" class=\"dg-tag-warm\">액자: \"지방 10% 함유\"</text><text x=\"170\" y=\"95\" text-anchor=\"middle\" class=\"dg-sub\">닻 없음: 가격 5만 원</text><path d=\"M170,102 L118,126\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"170\" y1=\"162\" x2=\"116\" y2=\"126\" class=\"dg-crack\" stroke-width=\"2.4\"/><circle cx=\"170\" cy=\"162\" r=\"4.5\" class=\"dg-pol-p\"/><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">부정 프레임 → 같은 제품인데 경계·회피</text></g></svg>"
  },
  "GP_001": {
    "id": "GP_001",
    "course": "geopolitics",
    "kicker": "움직이는 원리 도식 · 지도로 읽는 지정학",
    "title": "호르무즈 해협 — 폭 33km의 세계 석유 동맥",
    "modes": [
      {
        "id": "a",
        "label": "정상 통항 (일일 20%)",
        "caption": "페르시아만 산유국 원유와 LNG의 약 20%가 이란과 오만 사이 폭 33km 좁은 항로를 매일 빠져나가요."
      },
      {
        "id": "b",
        "label": "봉쇄·긴장 시 충격",
        "caption": "왕복 3km 바늘구멍 항로가 막히면 대체 바닷길이 없어 유조선이 발이 묶이고 세계 기름값이 치솟아요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-gp_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"이란과 오만 사이 폭 33킬로미터 호르무즈 해협의 원유 항로와 봉쇄 충격을 보여주는 지도 도식\"><defs><pattern id=\"dgG_GP_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_GP_001)\"/><path d=\"M16,16 L324,16 L324,62 Q244,54 196,82 Q154,56 16,60 Z\" class=\"dg-box\"/><text x=\"186\" y=\"42\" text-anchor=\"middle\" class=\"dg-lbl\">이란 (북쪽 연안)</text><path d=\"M16,144 L148,144 Q182,114 216,136 L324,154 L324,186 L16,186 Z\" class=\"dg-box\"/><text x=\"184\" y=\"166\" text-anchor=\"middle\" class=\"dg-lbl\">오만 · 아라비아 반도</text><text x=\"66\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">페르시아만</text><text x=\"66\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">(산유국 출구)</text><text x=\"278\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">아라비아해</text><text x=\"278\" y=\"118\" text-anchor=\"middle\" class=\"dg-sub\">→ 세계 시장</text><g class=\"dg-mode-only-a\"><path d=\"M30,86 Q130,96 196,98 T316,96\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M30,86 Q130,96 196,98 T316,96\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"148\" y=\"64\" width=\"96\" height=\"20\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"196\" y=\"78\" text-anchor=\"middle\" class=\"dg-tag-blue\">폭 33km (항로 3km)</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">전 세계 석유·LNG 약 20% 매일 통과</text></g><g class=\"dg-mode-only-b\"><line x1=\"192\" y1=\"76\" x2=\"192\" y2=\"126\" class=\"dg-crack\" stroke-width=\"3\"/><path d=\"M46,96 L176,96\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M46,96 L176,96\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M212,92 Q226,84 240,92 T268,92\" class=\"dg-heat-out\"/><rect x=\"134\" y=\"62\" width=\"124\" height=\"22\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"196\" y=\"77\" text-anchor=\"middle\" class=\"dg-tag-warm\">봉쇄 경보 · 유가 폭등</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-sub\">우회 바닷길 없음 → 글로벌 에너지 마비</text></g></svg>"
  },
  "GP_002": {
    "id": "GP_002",
    "course": "geopolitics",
    "kicker": "움직이는 원리 도식 · 지도로 읽는 지정학",
    "title": "말라카 해협 — 동아시아 에너지의 바늘구멍",
    "modes": [
      {
        "id": "a",
        "label": "말라카 직항 (최단)",
        "caption": "중동 원유와 동아시아 수출품이 말레이반도와 수마트라섬 사이 싱가포르 앞 2.8km 물목으로 집중 통과해요."
      },
      {
        "id": "b",
        "label": "봉쇄 시 장거리 우회",
        "caption": "말라카 해협이 막히면 순다·롬복 해협으로 크게 돌아가야 해 연료비와 항해 기간이 급격히 늘어나요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-gp_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"말레이반도와 수마트라섬 사이 말라카 해협 직항과 봉쇄 시 남방 우회 항로를 비교하는 지도 도식\"><defs><pattern id=\"dgG_GP_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_GP_002)\"/><path d=\"M124,18 L188,18 L216,86 L186,98 L142,58 Z\" class=\"dg-box\"/><text x=\"168\" y=\"48\" text-anchor=\"middle\" class=\"dg-lbl\">말레이반도</text><path d=\"M52,72 L100,66 L186,126 L160,150 L62,102 Z\" class=\"dg-box\"/><text x=\"114\" y=\"108\" text-anchor=\"middle\" class=\"dg-lbl\">수마트라</text><text x=\"46\" y=\"44\" text-anchor=\"middle\" class=\"dg-sub\">인도양</text><text x=\"46\" y=\"57\" text-anchor=\"middle\" class=\"dg-sub\">(중동 원유)</text><text x=\"284\" y=\"52\" text-anchor=\"middle\" class=\"dg-sub\">남중국해</text><text x=\"284\" y=\"66\" text-anchor=\"middle\" class=\"dg-sub\">→ 한·중·일</text><g class=\"dg-mode-only-a\"><path d=\"M46,66 Q142,80 198,108 T308,76\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M46,66 Q142,80 198,108 T308,76\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"196\" y=\"114\" width=\"118\" height=\"24\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"255\" y=\"130\" text-anchor=\"middle\" class=\"dg-tag-blue\">싱가포르 폭 2.8km</text><text x=\"170\" y=\"182\" text-anchor=\"middle\" class=\"dg-lbl\">연 6만 척 통과 · 동아시아 핵심 생명선</text></g><g class=\"dg-mode-only-b\"><path d=\"M184,96 L204,116 M204,96 L184,116\" fill=\"none\" class=\"dg-crack\" stroke-width=\"2.6\"/><path d=\"M38,88 Q68,162 184,166 T310,94\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M38,88 Q68,162 184,166 T310,94\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"198\" y=\"122\" width=\"118\" height=\"24\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"257\" y=\"138\" text-anchor=\"middle\" class=\"dg-tag-warm\">순다·롬복 우회</text><text x=\"170\" y=\"186\" text-anchor=\"middle\" class=\"dg-lbl\">말라카 딜레마 → 항해 일수·운송비 급증</text></g></svg>"
  },
  "GP_005": {
    "id": "GP_005",
    "course": "geopolitics",
    "kicker": "움직이는 원리 도식 · 지도로 읽는 지정학",
    "title": "북극항로(NSR) — 얼음이 열며 짧아진 유라시아 길",
    "modes": [
      {
        "id": "a",
        "label": "기존 수에즈 항로",
        "caption": "부산에서 유럽 로테르담까지 유라시아 남쪽 인도양과 수에즈 운하를 돌아 약 2만 1,000km를 항해해요."
      },
      {
        "id": "b",
        "label": "북극항로 (NSR 지름길)",
        "caption": "온난화로 북극 얼음이 녹으며 시베리아 북쪽 항로가 열려 거리가 약 30% 줄고 열흘 가까이 아껴요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-gp_005\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"부산에서 로테르담까지 기존 수에즈 남방 항로와 북극항로 NSR의 거리를 비교하는 지도 도식\"><defs><pattern id=\"dgG_GP_005\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_GP_005)\"/><path d=\"M62,72 Q122,52 198,58 Q260,64 282,92 Q264,126 210,124 Q148,136 86,118 Q54,104 62,72 Z\" class=\"dg-box\"/><text x=\"172\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">유라시아 대륙</text><circle cx=\"54\" cy=\"92\" r=\"5\" class=\"dg-hl-fill\"/><text x=\"36\" y=\"84\" text-anchor=\"middle\" class=\"dg-lbl\">유럽</text><circle cx=\"292\" cy=\"104\" r=\"5\" class=\"dg-hl-fill\"/><text x=\"308\" y=\"96\" text-anchor=\"middle\" class=\"dg-lbl\">부산</text><g class=\"dg-mode-only-a\"><rect x=\"98\" y=\"22\" width=\"148\" height=\"22\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"172\" y=\"37\" text-anchor=\"middle\" class=\"dg-sub\">북극 해빙 (통항 불가)</text><path d=\"M290,110 Q246,166 170,162 T56,98\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M290,110 Q246,166 170,162 T56,98\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"106\" y=\"148\" width=\"132\" height=\"22\" rx=\"5\" class=\"dg-box\"/><text x=\"172\" y=\"163\" text-anchor=\"middle\" class=\"dg-tag-blue\">수에즈 항로 약 21,000km</text><text x=\"170\" y=\"188\" text-anchor=\"middle\" class=\"dg-sub\">남쪽 대륙 우회 · 항해 30일 이상</text></g><g class=\"dg-mode-only-b\"><path d=\"M290,110 Q246,166 170,162 T56,98\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"3 4\"/><path d=\"M290,96 Q244,30 172,32 T56,86\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M290,96 Q244,30 172,32 T56,86\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><rect x=\"94\" y=\"18\" width=\"156\" height=\"24\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"172\" y=\"34\" text-anchor=\"middle\" class=\"dg-tag-warm\">북극항로 NSR · 거리 30% ↓</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">열흘 절약 · 자원 개발과 패권 경쟁 가열</text></g></svg>"
  },
  "LV2_ECO_001": {
    "id": "LV2_ECO_001",
    "course": "deep_lv2_society",
    "kicker": "움직이는 원리 도식 · 중급 심화: 역사와 경제의 구조",
    "title": "불가능한 삼위일체 — 세 꼭짓점 중 둘만 선택",
    "modes": [
      {
        "id": "a",
        "label": "한국·미국형 (변동환율)",
        "caption": "독자적 금리 정책과 자유로운 자본 이동을 선택하면, 환율은 시장에 맡겨 오르내리는 변동환율제를 써야 해요."
      },
      {
        "id": "b",
        "label": "홍콩·유로형 (고정환율)",
        "caption": "자본 이동의 자유와 고정 환율을 함께 지키려면, 국내 경기와 무관하게 외부 금리를 따라가며 독자 금리를 포기해요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_eco_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"독자 금리 고정 환율 자본 이동 자유 세 목표 중 두 가지만 선택 가능한 먼델-플레밍 트릴레마 도식\"><defs><pattern id=\"dgG_LV2_ECO_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_ECO_001)\"/><polygon points=\"170,40 72,148 268,148\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"4 3\"/><g class=\"dg-mode-only-a\"><line x1=\"170\" y1=\"40\" x2=\"72\" y2=\"148\" class=\"dg-pipe-cold\"/><line x1=\"170\" y1=\"40\" x2=\"72\" y2=\"148\" class=\"dg-flow dg-flow--cold\"/><rect x=\"118\" y=\"20\" width=\"104\" height=\"28\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-tag-blue\">독자 금리 정책</text><rect x=\"18\" y=\"134\" width=\"108\" height=\"28\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"72\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-blue\">자본 이동 자유</text><rect x=\"214\" y=\"134\" width=\"108\" height=\"28\" rx=\"6\" class=\"dg-box\"/><text x=\"268\" y=\"152\" text-anchor=\"middle\" class=\"dg-sub\">고정 환율 (포기)</text><path d=\"M246,138 L290,158\" fill=\"none\" class=\"dg-crack\"/><text x=\"170\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">한국·미국 선택</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">두 축 선택 → 환율은 시장 변동에 맡김</text></g><g class=\"dg-mode-only-b\"><line x1=\"72\" y1=\"148\" x2=\"268\" y2=\"148\" class=\"dg-pipe-hot\"/><line x1=\"72\" y1=\"148\" x2=\"268\" y2=\"148\" class=\"dg-flow dg-flow--hot\"/><rect x=\"118\" y=\"20\" width=\"104\" height=\"28\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-sub\">독자 금리 (포기)</text><path d=\"M148,24 L192,44\" fill=\"none\" class=\"dg-crack\"/><rect x=\"18\" y=\"134\" width=\"108\" height=\"28\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"72\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-warm\">자본 이동 자유</text><rect x=\"214\" y=\"134\" width=\"108\" height=\"28\" rx=\"6\" class=\"dg-hl-fill\"/><text x=\"268\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-warm\">고정 환율 유지</text><text x=\"170\" y=\"114\" text-anchor=\"middle\" class=\"dg-lbl\">홍콩·유로 선택</text><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">두 축 선택 → 독자적 금리 조절권 포기</text></g></svg>"
  },
  "LV2_GEO_002": {
    "id": "LV2_GEO_002",
    "course": "deep_lv2_society",
    "kicker": "움직이는 원리 도식 · 중급 심화: 역사와 경제의 구조",
    "title": "육상 가스관(PNG) vs 해상 LNG 운반선",
    "modes": [
      {
        "id": "a",
        "label": "육상 파이프라인 (PNG)",
        "caption": "관을 한 번 묻으면 액화 공정이 필요 없어 단가가 가장 싸지만, 공급국이 밸브를 잠그면 대체할 길이 없어요."
      },
      {
        "id": "b",
        "label": "해상 LNG (−162°C)",
        "caption": "영하 162도로 얼려 배로 나르면 단가는 비싸지만, 미국·카타르 등 여러 나라로 공급선을 자유롭게 바꿀 수 있어요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv2_geo_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"고정 노선 저단가 육상 가스관과 다변화 가능한 해상 LNG 운반선을 비교하는 도식\"><defs><pattern id=\"dgG_LV2_GEO_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV2_GEO_002)\"/><rect x=\"236\" y=\"52\" width=\"86\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"279\" y=\"88\" text-anchor=\"middle\" class=\"dg-lbl\">유럽 소비국</text><text x=\"279\" y=\"104\" text-anchor=\"middle\" class=\"dg-sub\">발전·난방</text><g class=\"dg-mode-only-a\"><rect x=\"18\" y=\"62\" width=\"82\" height=\"66\" rx=\"8\" class=\"dg-cold-zone\"/><text x=\"59\" y=\"90\" text-anchor=\"middle\" class=\"dg-lbl\">단일 공급국</text><text x=\"59\" y=\"106\" text-anchor=\"middle\" class=\"dg-sub\">러시아 PNG</text><path d=\"M100,95 L234,95\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M100,95 L234,95\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><rect x=\"132\" y=\"56\" width=\"74\" height=\"24\" rx=\"4\" class=\"dg-hl-fill\"/><text x=\"169\" y=\"72\" text-anchor=\"middle\" class=\"dg-tag-blue\">저단가 직결</text><path d=\"M164,108 L174,122 M174,108 L164,122\" fill=\"none\" class=\"dg-crack\"/><text x=\"169\" y=\"136\" text-anchor=\"middle\" class=\"dg-tag-warm\">차단 시 종속 위기</text><text x=\"170\" y=\"178\" text-anchor=\"middle\" class=\"dg-lbl\">싸고 안정적이나 쇠파이프에 운명이 묶임</text></g><g class=\"dg-mode-only-b\"><rect x=\"18\" y=\"32\" width=\"68\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"52\" y=\"53\" text-anchor=\"middle\" class=\"dg-lbl\">미국 LNG</text><rect x=\"18\" y=\"78\" width=\"68\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"52\" y=\"99\" text-anchor=\"middle\" class=\"dg-lbl\">카타르</text><rect x=\"18\" y=\"124\" width=\"68\" height=\"34\" rx=\"6\" class=\"dg-box\"/><text x=\"52\" y=\"145\" text-anchor=\"middle\" class=\"dg-lbl\">호주 등</text><rect x=\"134\" y=\"70\" width=\"66\" height=\"50\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"167\" y=\"91\" text-anchor=\"middle\" class=\"dg-lbl\">LNG 선박</text><text x=\"167\" y=\"107\" text-anchor=\"middle\" class=\"dg-tag-warm\">−162°C</text><path d=\"M86,49 L134,84\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M86,95 L134,95\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M86,141 L134,106\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M200,95 L234,95\" fill=\"none\" class=\"dg-pipe-hot\"/><path d=\"M200,95 L234,95\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><text x=\"170\" y=\"180\" text-anchor=\"middle\" class=\"dg-lbl\">단가는 높지만 해상 다변화로 안보 확보</text></g></svg>"
  },
  "LV3_ENG_001": {
    "id": "LV3_ENG_001",
    "course": "deep_lv3_dilemma",
    "kicker": "움직이는 원리 도식 · 고급 심화: 시대의 딜레마",
    "title": "에너지 트릴레마 — 세 축의 팽팽한 줄다리기",
    "modes": [
      {
        "id": "a",
        "label": "급진적 탈탄소 우선",
        "caption": "화석·원전을 빠르게 줄이고 재생에너지로 당기면 탄소는 줄지만, 전력 수급 불안과 전기요금 부담이 커져요."
      },
      {
        "id": "b",
        "label": "안보·저비용 우선",
        "caption": "안정적 공급과 싼 공장 전기요금을 우선해 기존 발전을 유지하면 산업은 버티지만 탄소 감축이 뒤처져요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv3_eng_001\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"탈탄소 에너지 안보 전기요금 세 축의 에너지 트릴레마 균형 이동을 보여주는 도식\"><defs><pattern id=\"dgG_LV3_ENG_001\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV3_ENG_001)\"/><polygon points=\"170,40 66,148 274,148\" fill=\"none\" class=\"dg-ink-thin\" stroke-dasharray=\"4 3\"/><g class=\"dg-mode-only-a\"><rect x=\"112\" y=\"18\" width=\"116\" height=\"32\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"170\" y=\"38\" text-anchor=\"middle\" class=\"dg-tag-blue\">탈탄소 (최우선 ↑)</text><rect x=\"18\" y=\"132\" width=\"104\" height=\"30\" rx=\"6\" class=\"dg-box\"/><text x=\"70\" y=\"151\" text-anchor=\"middle\" class=\"dg-sub\">안보 (간헐성 압박)</text><rect x=\"218\" y=\"132\" width=\"104\" height=\"30\" rx=\"6\" class=\"dg-box\"/><text x=\"270\" y=\"151\" text-anchor=\"middle\" class=\"dg-sub\">요금 (비용 상승)</text><circle cx=\"170\" cy=\"74\" r=\"10\" class=\"dg-hl-fill\"/><path d=\"M170,96 L170,52\" fill=\"none\" class=\"dg-pipe-cold\"/><path d=\"M170,96 L170,52\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"162\" y1=\"82\" x2=\"86\" y2=\"130\" class=\"dg-crack\" stroke-dasharray=\"3 3\"/><line x1=\"178\" y1=\"82\" x2=\"254\" y2=\"130\" class=\"dg-crack\" stroke-dasharray=\"3 3\"/><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">친환경으로 당길수록 안보·요금 긴장 증가</text></g><g class=\"dg-mode-only-b\"><rect x=\"112\" y=\"18\" width=\"116\" height=\"30\" rx=\"6\" class=\"dg-box\"/><text x=\"170\" y=\"37\" text-anchor=\"middle\" class=\"dg-sub\">탈탄소 (감축 지연)</text><rect x=\"18\" y=\"132\" width=\"104\" height=\"32\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"70\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-warm\">에너지 안보 ↑</text><rect x=\"218\" y=\"132\" width=\"104\" height=\"32\" rx=\"7\" class=\"dg-hl-fill\"/><text x=\"270\" y=\"152\" text-anchor=\"middle\" class=\"dg-tag-warm\">저렴한 요금 ↑</text><circle cx=\"170\" cy=\"124\" r=\"10\" class=\"dg-hl-fill\"/><path d=\"M170,124 L122,144\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><path d=\"M170,124 L218,144\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"170\" y1=\"114\" x2=\"170\" y2=\"50\" class=\"dg-crack\" stroke-dasharray=\"3 3\"/><text x=\"170\" y=\"184\" text-anchor=\"middle\" class=\"dg-lbl\">공급·비용을 지키면 기후·탄소 부담 가중</text></g></svg>"
  },
  "LV3_INF_002": {
    "id": "LV3_INF_002",
    "course": "deep_lv3_dilemma",
    "kicker": "움직이는 원리 도식 · 고급 심화: 시대의 딜레마",
    "title": "60Hz 전력망 — 수급 균형과 광역 블랙아웃",
    "modes": [
      {
        "id": "a",
        "label": "순환 단전 (60Hz 사수)",
        "caption": "예비력이 바닥날 때 일부 구역 부하를 선제 차단하면 계통 주파수 60.0Hz를 지켜 전국 광역 정전을 막아요."
      },
      {
        "id": "b",
        "label": "방치 시 연쇄 블랙아웃",
        "caption": "공급 부족을 방치하면 주파수가 59Hz 아래로 추락하며 발전기 보호장치가 연쇄 탈락해 대도시 전체가 멈춰요."
      }
    ],
    "svg": "<svg class=\"dg-svg dg-lv3_inf_002\" viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"발전 공급과 냉방 수요 불균형 시 60헤르츠 주파수 방어와 광역 블랙아웃을 비교하는 도식\"><defs><pattern id=\"dgG_LV3_INF_002\" width=\"16\" height=\"16\" patternUnits=\"userSpaceOnUse\"><path d=\"M16 0H0V16\" fill=\"none\" class=\"dg-grid\"/></pattern></defs><rect width=\"340\" height=\"200\" rx=\"8\" fill=\"url(#dgG_LV3_INF_002)\"/><rect x=\"18\" y=\"48\" width=\"78\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"57\" y=\"70\" text-anchor=\"middle\" class=\"dg-lbl\">발전 공급</text><rect x=\"244\" y=\"48\" width=\"78\" height=\"86\" rx=\"8\" class=\"dg-box\"/><text x=\"283\" y=\"70\" text-anchor=\"middle\" class=\"dg-lbl\">냉방 수요</text><path d=\"M124,116 A46,46 0 0,1 216,116\" fill=\"none\" class=\"dg-ink\"/><text x=\"122\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">58Hz</text><text x=\"170\" y=\"64\" text-anchor=\"middle\" class=\"dg-lbl\">60.0Hz</text><text x=\"218\" y=\"130\" text-anchor=\"middle\" class=\"dg-sub\">62Hz</text><g class=\"dg-mode-only-a\"><g transform=\"translate(57,104)\"><circle cx=\"0\" cy=\"0\" r=\"13\" class=\"dg-cold-zone\"/><g class=\"dg-spin-slow\"><line x1=\"-8\" y1=\"0\" x2=\"8\" y2=\"0\" class=\"dg-ink\"/><line x1=\"0\" y1=\"-8\" x2=\"0\" y2=\"8\" class=\"dg-ink\"/></g></g><path d=\"M96,92 L120,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><path d=\"M220,92 L244,92\" fill=\"none\" class=\"dg-flow dg-flow--cold\"/><line x1=\"170\" y1=\"116\" x2=\"170\" y2=\"74\" class=\"dg-ink\" stroke-width=\"2.4\"/><circle cx=\"170\" cy=\"116\" r=\"4.5\" class=\"dg-hl-fill\"/><rect x=\"252\" y=\"84\" width=\"62\" height=\"36\" rx=\"5\" class=\"dg-hl-fill\"/><text x=\"283\" y=\"100\" text-anchor=\"middle\" class=\"dg-tag-blue\">일부 차단</text><text x=\"283\" y=\"113\" text-anchor=\"middle\" class=\"dg-sub\">수급 맞춤</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">선제 순환 단전 → 60Hz 유지 · 망 보호</text></g><g class=\"dg-mode-only-b\"><g transform=\"translate(57,104)\"><circle cx=\"0\" cy=\"0\" r=\"13\" class=\"dg-cold-zone\"/><path d=\"M-9,-9 L9,9 M9,-9 L-9,9\" fill=\"none\" class=\"dg-crack\"/></g><path d=\"M96,92 L120,92\" fill=\"none\" class=\"dg-crack\"/><path d=\"M220,92 L244,92\" fill=\"none\" class=\"dg-flow dg-flow--hot\"/><line x1=\"170\" y1=\"116\" x2=\"134\" y2=\"96\" class=\"dg-crack\" stroke-width=\"2.6\"/><circle cx=\"170\" cy=\"116\" r=\"4.5\" class=\"dg-pol-p\"/><rect x=\"252\" y=\"84\" width=\"62\" height=\"36\" rx=\"5\" class=\"dg-cold-zone\"/><text x=\"283\" y=\"100\" text-anchor=\"middle\" class=\"dg-tag-warm\">과부하 폭증</text><text x=\"283\" y=\"113\" text-anchor=\"middle\" class=\"dg-sub\">예비력 0</text><text x=\"170\" y=\"36\" text-anchor=\"middle\" class=\"dg-tag-warm\">주파수 급락 → 발전기 연쇄 탈락</text><text x=\"170\" y=\"174\" text-anchor=\"middle\" class=\"dg-lbl\">계통 붕괴 → 대도시 전체 광역 블랙아웃</text></g></svg>"
  }
});
}
