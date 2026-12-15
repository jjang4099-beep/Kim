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

test('extractBookmarkData: 읽기 화면 카드와 백과사전 항목을 깔끔하게 정규화한다', () => {
  const fromFeed = SC.extractBookmarkData({
    item_id: 'ART_006',
    title: '베르메르 《진주 귀걸이를 한 소녀》 — 가짜 진주 미스터리는?',
    series: { title: '명화와 건축에 숨은 시대의 암호', no: 6 },
    deep: { lesson: '어둠 위 흰 물감 두 점의 반사광이 완벽한 진주를 만든다.' },
    date: '2026-12-15',
  }, { serialNum: 41, facetLabel: '심미안', facetGain: 13, thought: '여백의 미가 오래 남는다.' });

  assert.equal(fromFeed.serialNo, 'NO. 041');
  assert.equal(fromFeed.dateStr, 'DEC 15 · TUE');
  assert.equal(fromFeed.headword, '베르메르 《진주 귀걸이를 한 소녀》');
  assert.equal(fromFeed.thought, '여백의 미가 오래 남는다.');

  const fromEncy = SC.extractBookmarkData({
    field: { id: 'history', label: '역사' },
    en: {
      id: 'HI_001',
      word: '구텐베르크 인쇄술',
      branch: '유럽사',
      first: '2026-12-14',
      core: '금속활자가 지식의 독점을 깨뜨렸다.',
      mine: { text: '[자동 저장된 문구는 숨겨야 함]' },
    },
  });
  assert.equal(fromEncy.kicker, '역사 · 유럽사');
  assert.equal(fromEncy.thought, ''); // 자동 문구 제외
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
