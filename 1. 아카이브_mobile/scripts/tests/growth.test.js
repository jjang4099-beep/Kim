/* 6대 지성 소양 & 캐릭터 동반 성장 엔진 검증 (node --test) */
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../../public/lib/growth');

test('computeGrowth: 기록이 전혀 없을 때 첫 등불 단계와 0점 소양을 반환한다', () => {
  const g = G.computeGrowth({ today: '2026-12-13' });
  assert.equal(g.totalScore, 0);
  assert.equal(g.stage.id, 'lamp');
  assert.equal(g.stage.label, '첫 등불');
  assert.equal(g.facets.length, 6);
  assert.ok(g.facets.every(f => f.score === 0 && f.pct === 0 && f.trend === 0));
  assert.equal(g.datePlaque.monthEng, 'DEC');
  assert.equal(g.datePlaque.dayNum, '13');
  assert.equal(g.doneMilestones, 0);
});

test('computeGrowth: 백과사전 깊이(발견·되새김·내 언어)·보물·일상 기록이 6대 소양과 추세(|▶/||▶)로 정확히 집계된다', () => {
  const courses = {
    delivery_slots: [
      { field: 'history', courseId: 'hist_gutenberg' },
      { field: 'mech', courseId: 'car_sci' },
    ],
    fields: [
      {
        id: 'history',
        label: '역사',
        groups: [{
          id: 'g1',
          courses: [{
            id: 'hist_gutenberg',
            title: '구텐베르크 인쇄술',
            total: 2,
            done: 2,
            relic: { name: '금속 활자 인장', glyph: 'seal' },
            items: [
              { id: 'H1', title: '활자의 탄생', got: '2026-12-10' },
              { id: 'H2', title: '지식의 확산', got: '2026-12-12' },
            ],
          }],
        }],
      },
      {
        id: 'mech',
        label: '기계공학',
        groups: [{
          id: 'g2',
          courses: [{
            id: 'car_sci',
            title: '자동차의 과학',
            total: 4,
            done: 1,
            items: [
              { id: 'M1', title: '4행정 엔진 — 흡입부터 배기까지', got: '2026-12-13' },
            ],
          }],
        }],
      },
    ],
  };

  const ency = {
    knowledge: [
      {
        id: 'history',
        label: '역사',
        branches: [{
          id: '유럽사',
          label: '유럽사',
          entries: [
            { id: 'H1', word: '활자의 탄생', field: 'history', first: '2026-12-10', recalls: 1, depth: 3, mine: { text: '기록 기술이 시대를 바꿨다' } },
            { id: 'H2', word: '지식의 확산', field: 'history', first: '2026-12-12', recalls: 0, depth: 1, mine: null },
          ],
        }],
      },
      {
        id: 'art',
        label: '미술·디자인',
        branches: [{
          id: '명화',
          label: '명화',
          entries: [
            { id: 'ART_003', word: '가우디 현수선', field: 'art', first: '2026-11-01', recalls: 1, depth: 2, mine: null },
          ],
        }],
      },
      {
        id: 'library',
        label: '내 서재',
        branches: [{
          id: '읽은 책',
          label: '읽은 책',
          entries: [
            { id: 'B1', word: '사피엔스', field: 'library', kind: 'book', first: '2026-12-09', recalls: 0, depth: 3, mine: { text: '거시적 시각이 인상적' } },
          ],
        }],
      },
    ],
    travel: {
      countries: [{ code: 'TR', name: '튀르키예', trips: [] }],
    },
  };

  const lifeItems = [
    { id: 'L1', contentType: 'life', date: '2026-12-13', text: '주말 특근 후 서재 가꾸기', life: { photos: ['/img/1.jpg'] } },
  ];

  const g = G.computeGrowth({
    courses,
    ency,
    lifeItems,
    record: { streak: 4, totalDays: 6 },
    today: '2026-12-13',
  });

  // H1이 courses와 ency 양쪽에 있어도 중복 합산되지 않아야 함:
  // H1(발견5 + 되새김4 + 내언어8 = 17) + H2(발견5) + 완주 보물(22) = 44
  assert.equal(g.byId.history.score, 44);
  assert.equal(g.byId.history.discovered, 2);
  assert.equal(g.byId.history.relics, 1);
  assert.equal(g.byId.history.trend, 2); // 최근 학습 + 활성 슬롯 → ||▶
  assert.equal(g.byId.history.trendMark, '||▶');

  // 탐구력: M1(5점) + 활성 슬롯 → ||▶
  assert.equal(g.byId.inquiry.score, 5);
  assert.equal(g.byId.inquiry.trend, 2);

  // 심미안: ART_003(5+4=9) + 책 B1(8+6=14) = 23, 11월 기록 + B1 최근 기록(12-09) → |▶
  assert.equal(g.byId.aesthetic.score, 23);
  assert.equal(g.byId.aesthetic.works, 1);
  assert.equal(g.byId.aesthetic.trend, 1);

  // 삶의 결: 사진 일기(10) + 여행 1개국(15) + 기록일 6일(12) + 연속 4일(8) = 45
  assert.equal(g.byId.life.score, 45);
  assert.equal(g.counts.relics, 1);
  assert.equal(g.counts.mine, 2);
  assert.ok(g.totalScore >= 115);
  assert.equal(g.stage.id, 'inquire');
});

test('companionGrowth & radarSVG: 캐릭터 말투별 동반 칭호·과정 언급 대사와 투명 수첩 나침반 SVG를 생성한다', () => {
  const g = G.computeGrowth({
    courses: {
      delivery_slots: [
        { field: 'science', courseId: 'wth_course' },
        { field: 'english', courseId: '' },
      ],
      fields: [{
        id: 'science',
        label: '과학',
        groups: [{
          id: 'g',
          courses: [{
            id: 'wth_course',
            title: '날씨의 과학',
            total: 5,
            done: 2,
            items: [
              { id: 'WTH_001', title: '구름의 무게 (Cloud Weight) — 왜 떨어지지 않을까?', got: '2026-12-12' },
              { id: 'WTH_002', title: '태풍의 눈 — 고요한 중심', got: '2026-12-13' },
            ],
          }],
        }],
      }],
    },
    today: '2026-12-13',
  });

  // 0점 소양(세계감각)은 슬롯이 편성되어 있어도 첫 학습 전에는 성장 화살표(trend)가 뜨지 않아야 함
  assert.equal(g.byId.world.score, 0);
  assert.equal(g.byId.world.trend, 0);
  assert.equal(g.byId.world.trendMark, '');
  assert.deepEqual(g.byId.inquiry.recentTitles, ['구름의 무게', '태풍의 눈']);

  const lina = G.companionGrowth(g, { id: 'lina', name: '리나' });
  assert.ok(lina.partnerTitle.includes('리나'));
  assert.ok(lina.partnerTitle.includes('탐구 동반자'));
  assert.ok(lina.quote.includes('날씨의 과학'));
  assert.ok(lina.quote.endsWith('요!'));
  const worldNote = lina.facetNotes.find(f => f.id === 'world');
  assert.ok(worldNote.detail.includes('배달 편성됨'));

  const eunsung = G.companionGrowth(g, { id: 'eunsung', name: '은성' });
  assert.ok(eunsung.quote.includes('날씨의 과학'));
  assert.ok(eunsung.quote.endsWith('습니다.'));

  const svg = G.radarSVG(g);
  assert.ok(svg.startsWith('<svg class="gr-compass-svg"'));
  assert.ok(svg.includes('탐구력 ▶'));
  assert.ok(!svg.includes('feDropShadow'));
  assert.ok(!svg.includes('#ffffff') && !svg.includes('#fff'));
});

test('evaluateUnlocks & formatGainToast: 소양별 해금 로드맵(12종)과 상승 토스트 문구를 정확히 생성한다', () => {
  const g = G.computeGrowth({
    courses: {
      fields: [{
        id: 'history',
        label: '역사',
        groups: [{
          id: 'g',
          courses: [{
            id: 'c1',
            title: '그리스',
            total: 2,
            done: 2,
            items: [
              { id: 'H10', title: '아테네', got: '2026-12-12' },
              { id: 'H11', title: '스파르타', got: '2026-12-13' },
            ],
          }],
        }],
      }],
    },
    today: '2026-12-13',
  });
  // history score = 5 + 5 + 22 = 32 (>= 30 → 역사관 1단계 정식 달성)
  const u = G.evaluateUnlocks(g);
  assert.equal(u.totalCount, 12);
  assert.equal(u.achievedCount, 1);
  assert.equal(u.items.find(x => x.id === 'u_hist_1').achieved, true);
  assert.equal(u.items.find(x => x.id === 'u_hist_1').statusLabel, '정식 달성');
  assert.ok(u.nextReward && !u.nextReward.achieved);

  assert.equal(G.facetForField('history'), 'history');
  assert.equal(G.facetForField('mech'), 'inquiry');
  assert.equal(G.facetForField('book'), 'aesthetic');
  assert.equal(G.formatGainToast([{ facetId: 'life', delta: 10 }], '오늘 페이지를 남겼어요'), '오늘 페이지를 남겼어요 · 삶의 결 +10');
});
