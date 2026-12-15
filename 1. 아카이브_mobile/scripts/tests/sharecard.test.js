/* 인스타 홍보 엽서 스튜디오 순수 모듈 검증 (node --test) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SC = require('../../public/lib/shareCard');

test('heroCardArtwork: 10인 캐릭터 화보 경로가 모두 실제 파일로 존재한다', () => {
  const pubDir = path.resolve(__dirname, '../../public');
  const heroes = ['sera', 'lina', 'hayoon', 'claire', 'moa', 'hajun', 'seowoo', 'eunsung', 'taeo', 'juwon'];
  for (const h of heroes) {
    const rel = SC.heroCardArtwork(h);
    assert.ok(rel, `missing path for ${h}`);
    assert.ok(fs.existsSync(path.join(pubDir, rel)), `file not found: ${rel}`);
  }
  assert.equal(SC.heroCardArtwork('lina'), 'img/study/cg/lina_longhair_night.jpg');
});

test('getDimensions: 스토리(9:16) 1080x1920 · 피드(4:5) 1080x1350 규격을 반환한다', () => {
  assert.deepEqual(SC.getDimensions('story'), { id: 'story', w: 1080, h: 1920, label: '스토리 (9:16)' });
  assert.deepEqual(SC.getDimensions('feed'),  { id: 'feed',  w: 1080, h: 1350, label: '피드 (4:5)' });
});

test('extractBookmarkData: 일반 텍스트 글에서도 부제·밑줄 후보·본문 발췌·핵심 용어·여운을 풍성하게 추출한다', () => {
  const richArticle = {
    item_id: 'EC_001',
    field: '경제',
    concept: '화폐의 기능',
    period: '고대',
    region: '소아시아 리디아',
    title: '리디아의 금화 — 돈은 왜 생겼을까 (기원전 600년경)',
    series: { title: '돈은 어떻게 굴러가나', no: 1 },
    summary: '돈이 없던 시절에는 거래할 때마다 금과 은의 무게를 달고 순도를 의심해야 했다. 기원전 7세기 말 리디아 왕국은 금과 은이 섞인 덩어리에 사자 머리 도장을 찍어 내놓았다. 저울 없이 세기만 하면 되는 돈, 주화가 이렇게 태어났다.',
    behindStory: '리디아의 마지막 왕 크로이소스는 순금 주화와 순은 주화를 따로 만들어 지중해에서 손꼽히는 부자가 되었다.',
    deep: {
      lesson: '돈의 본질은 금덩어리가 아니라 무게와 품질을 보증하는 신뢰의 도장이다.',
      talk: '지폐 한 장이 가치를 갖는 것도 결국 그 도장을 믿기 때문이래.',
      terms: [
        { term: '일렉트럼(호박금)', easy: '자연 상태에서 금과 은이 섞인 합금으로 리디아 최초 주화의 재료' },
        { t: '주조차익', d: '화폐 액면가에서 제조 비용을 뺀 발행자의 이익' },
      ],
    },
    date: '2026-12-15',
  };

  const d0 = SC.extractBookmarkData(richArticle, { serialNum: 41, facetLabel: '통찰력', facetGain: 13, thought: '신뢰가 곧 화폐라는 말이 와닿는다.' });
  assert.equal(d0.serialNo, 'NO. 041');
  assert.equal(d0.dateStr, 'DEC 15 · TUE');
  assert.equal(d0.mainTitle, '리디아의 금화');
  assert.equal(d0.subTitle, '돈은 왜 생겼을까 (기원전 600년경)');
  assert.equal(d0.headword, '리디아의 금화');
  assert.ok(d0.quoteCandidates.length >= 3, '최소 3개 이상의 밑줄 문장 후보 추출');
  assert.ok(d0.excerpt.includes('사자 머리 도장'), '본문 스토리 발췌 추출');
  assert.equal(d0.terms.length, 2);
  assert.equal(d0.terms[0].t, '일렉트럼(호박금)');
  assert.ok(d0.behind.includes('크로이소스'));
  assert.ok(d0.metaChips.includes('화폐의 기능'));

  // 밑줄 문장을 2번(써먹는 한마디)으로 전환할 때 highlight와 라벨이 즉시 바뀌는지 검증
  const d1 = SC.extractBookmarkData(richArticle, { quoteIndex: 1 });
  assert.equal(d1.quoteIndex, 1);
  assert.ok(d1.highlight.includes('도장을 믿기 때문'));
  assert.ok(d1.highlightLabel.includes('써먹는 한마디'));

  // 백과사전 항목 정규화 및 자동 문구 필터링 검증
  const fromEncy = SC.extractBookmarkData({
    field: { id: 'history', label: '역사' },
    en: {
      id: 'HI_001',
      word: '구텐베르크 인쇄술',
      branch: '유럽사',
      first: '2026-12-14',
      depth: 2,
      core: '금속활자가 지식의 독점을 깨뜨렸다.',
      mine: { text: '[자동 저장된 문구는 숨겨야 함]' },
      links: [{ id: 'HI_002', word: '종교개혁' }],
    },
  });
  assert.equal(fromEncy.kicker, '역사 · 유럽사');
  assert.equal(fromEncy.thought, '');
  assert.ok(fromEncy.behind.includes('종교개혁'));

  // v2.1 질문형 티저 lesson(feed_short_title)일 때 본문 통찰 문장이 1순위 핵심 한 줄로 자동 승격되는지 검증
  const v21Teaser = SC.extractBookmarkData({
    item_id: 'ART_006',
    title: '베르메르 《진주 귀걸이를 한 소녀》 — 금보다 비싼 파란 물감과 가짜 진주 미스터리는?',
    summary: '이 그림의 진주는 사실 테두리가 그려지지 않았다. 베르메르는 어둠 위 흰 물감 두 점의 반사광만으로 완벽한 진주의 착시를 완성했다.',
    deep: {
      lesson: '《진주 귀걸이를 한 소녀》 파란 터번과 진주의 반전 비밀은?',
      feed_short_title: '《진주 귀걸이를 한 소녀》 파란 터번과 진주의 반전 비밀은?',
      talk: '가까이 확대해 보면 하얀 물감 두 점뿐인데 한 걸음 떨어져 보면 영롱한 진주로 살아나는 빛 마법이 놀라워요.',
    },
  });
  assert.ok(!v21Teaser.highlight.endsWith('?'), '1순위 핵심 한 줄은 질문형 티저 대신 완결된 통찰 문장이어야 함');
  assert.ok(v21Teaser.highlight.includes('진주의 착시를 완성했다'));
});

test('prepareSvgForCanvas: v2.1 수첩 도식과 기존 _DIAGRAMS SVG를 낮/밤 테마 캔버스용으로 안전하게 변환한다', () => {
  const v21Svg = '<svg viewBox="0 0 360 190"><script>alert(1)</script><path d="M10 10 L100 10" stroke="currentColor"/></svg>';
  const outLight = SC.prepareSvgForCanvas(v21Svg, false);
  assert.ok(outLight.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(outLight.includes('width="792" height="418"'));
  assert.ok(!outLight.includes('<script'), '스크립트 태그 제거');
  assert.ok(outLight.includes('color: #1E1A16;'));

  const packSvg = '<svg class="dg-svg" viewBox="0 0 340 200"><g class="dg-mode-only-a"><rect class="dg-box"/></g><g class="dg-mode-only-b"><rect class="dg-box"/></g></svg>';
  const outDark = SC.prepareSvgForCanvas(packSvg, true);
  assert.ok(outDark.includes('color: #F5EFE4;'));
  assert.ok(outDark.includes('.dg-mode-only-b'));
});

test('buildCaption: 문장 책갈피·동반자 폴라로이드 인스타 캡션에 이모지 없이 핵심 문장과 해시태그를 담는다', () => {
  const c1 = SC.buildCaption('bookmark', {
    kicker: '미술 · 명화의 암호',
    headword: '진주 귀걸이를 한 소녀',
    highlight: '흰 물감 두 점이 진주를 완성한다.',
    thought: '여백이 인상적이다.',
    includeThought: true,
  });
  assert.ok(c1.includes('흰 물감 두 점이 진주를 완성한다.'));
  assert.ok(c1.includes('여백이 인상적이다.'));
  assert.ok(c1.includes('#아카이브'));

  const c2 = SC.buildCaption('companion', {
    heroName: '리나',
    stageLabel: '심화',
    quote: '탐구력이 부쩍 자랐어요!',
  });
  assert.ok(c2.includes('리나와 함께 쌓아 가는 나의 작은 서재'));
  assert.ok(c2.includes('#나의작은서재'));
});
