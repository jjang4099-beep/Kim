'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../../public/lib/englishLibrary');

function walk(node, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node);
  Object.values(node.properties || {}).forEach(n => walk(n, fn));
  if (node.items) walk(node.items, fn);
}

/* 검증용 가짜 한 편 — B1 기준(5문단, 문단당 55단어 ≈ 275단어) */
function fakeItem({ paras = 5, wordsPer = 55, matches = 10, lines = 14 } = {}) {
  const phrases = Array.from({ length: 10 }, (_, i) => `phrase number ${i}`);
  const paragraphs = Array.from({ length: paras }, (_, p) => {
    const filler = Array.from({ length: wordsPer - 6 }, () => 'word').join(' ');
    const inject = phrases.filter((_, i) => i % paras === p && i < matches).join(' and ');
    return { en: `${filler} ${inject}.`, ko: '번역' };
  });
  const speakers = [{ name: 'Mina', role: 'guest', gender: 'female' }, { name: 'Tom', role: 'clerk', gender: 'male' }];
  const ls = Array.from({ length: lines }, (_, i) => ({ speaker: i % 2 ? 'Tom' : 'Mina', en: `line ${i} with key bit ${i}`, ko: '대사' }));
  return {
    title: 'T', titleKo: '제목', intro: '오늘은 여행 편이야.',
    paragraphs,
    expressions: phrases.map(p => ({ phrase: p, match: p, meaning: '뜻', quote: 'q', quoteKo: 'q', work: 'w', workKo: 'w', life: 'l', lifeKo: 'l', tip: '팁', speak: [{ en: 'a', ko: '가' }, { en: 'b', ko: '나' }, { en: 'c', ko: '다' }] })),
    questions: [1, 2, 3].map(i => ({ q: `q${i}`, a: `a${i}` })),
    challenge: [1, 2, 3, 4, 5].map(i => ({ ko: `한${i}`, en: `en${i}` })),
    writingPrompt: { en: 'Write', ko: '써 봐' }, takeaway: { en: 'one', ko: '하나' },
    listening: { scenario: 's', scenarioKo: '장면', intro: '듣기', speakers, lines: ls,
      gaps: [0, 1, 2, 3, 4].map(i => ({ line: i, answer: `key bit ${i}` })),
      questions: [1, 2, 3].map(i => ({ q: `q${i}`, a: `a${i}` })),
      expressions: [1, 2, 3].map(i => ({ phrase: `p${i}`, meaning: '뜻', example: 'ex' })) },
  };
}
const META = { id: 'en-travel-b1-001', topic: 'travel', level: 'B1', entry: { subtopic: '호텔 체크인' } };

test('itemSchema·curriculumSchema는 모든 object에 additionalProperties:false', () => {
  for (const s of [L.itemSchema(), L.curriculumSchema()]) {
    walk(s, n => { if (n.type === 'object') assert.strictEqual(n.additionalProperties, false); });
  }
});

test('levelOf: beginner→B1, intermediate→B2, advanced→C1, 모르는 값→B2', () => {
  assert.strictEqual(L.levelOf('beginner'), 'B1');
  assert.strictEqual(L.levelOf('intermediate'), 'B2');
  assert.strictEqual(L.levelOf('advanced'), 'C1');
  assert.strictEqual(L.levelOf('x'), 'B2');
});

test('findMatch: 대소문자·곱은따옴표 무시', () => {
  assert.ok(L.findMatch([{ en: 'Let’s Get On The Same Page.' }], "let's get on the same page"));
  assert.ok(!L.findMatch([{ en: 'nothing here' }], 'same page'));
});

test('validateItem: 표현 10개 모두 찾으면 ok, 모양을 갖춘 한 편이 된다', () => {
  const r = L.validateItem(JSON.stringify(fakeItem()), META);
  assert.ok(r.ok, r.errors.join(', '));
  assert.strictEqual(r.item.id, 'en-travel-b1-001');
  assert.strictEqual(r.item.reading.expressions.length, 10);
  assert.strictEqual(r.item.reading.genreKo, '여행');
  assert.strictEqual(r.item.listening.gaps.length, 5);
  assert.strictEqual(r.item.reading.audio, null);
});

test('validateItem: match 9개 찾으면 ok, 못 찾은 1개는 카드에서 뺀다(12-08 — 모든 카드가 본문 형광)', () => {
  const r = L.validateItem(fakeItem({ matches: 9 }), META);
  assert.ok(r.ok, r.errors.join(', '));
  assert.strictEqual(r.item.reading.expressions.length, 9);
  assert.ok(r.item.reading.expressions.every(x => x.match));
});

test('validateItem: match 6개만 찾으면 ok:false, errors에 형광(7개부터 통과)', () => {
  assert.ok(L.validateItem(fakeItem({ matches: 7 }), META).ok);
  const r = L.validateItem(fakeItem({ matches: 6 }), META);
  assert.ok(!r.ok);
  assert.ok(r.errors.some(e => e.includes('형광')));
});

test('validateItem: 빈칸 번호가 한 칸 어긋나도 answer가 든 줄로 맞춘다', () => {
  const raw = fakeItem();
  raw.listening.gaps = raw.listening.gaps.map(g => ({ ...g, line: g.line + 1 }));
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors.join(', '));
  assert.deepStrictEqual(r.item.listening.gaps.map(g => g.line), [0, 1, 2, 3, 4]);
});

test('validateItem: match가 틀려도 phrase가 본문에 있으면 형광으로 쓴다', () => {
  const raw = fakeItem();
  raw.expressions[0].match = 'not in text';
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors.join(', '));
  assert.strictEqual(r.item.reading.expressions[0].match, 'phrase number 0');
});

test('validateItem: B1인데 문단 10개면 ok:false', () => {
  const r = L.validateItem(fakeItem({ paras: 10, wordsPer: 28 }), META);
  assert.ok(!r.ok);
  assert.ok(r.errors.some(e => e.includes('문단')));
});

test('validateItem: 듣기 대사 12줄 미만이면 ok:false', () => {
  const r = L.validateItem(fakeItem({ lines: 8 }), META);
  assert.ok(!r.ok);
  assert.ok(r.errors.some(e => e.includes('대사')));
});

test('slugify: "Be on the same page!" → "be on the same page"', () => {
  assert.strictEqual(L.slugify('Be on the same page!'), 'be on the same page');
  assert.strictEqual(L.slugify('Let’s  go'), "let's go");
});

test('itemPrompt: 주제·수준 단어 범위·피할 표현이 들어간다', () => {
  const { system, user } = L.itemPrompt({ topic: 'travel', level: 'B1', entry: { subtopic: '호텔 체크인', title: 'A Late Arrival', titleKo: '늦은 도착', angle: '밤늦게 도착한 민아' }, avoidPhrases: ['check in'] });
  assert.ok(system.includes('250~320'));
  assert.ok(user.includes('여행') && user.includes('check in') && user.includes('호텔 체크인'));
});

test('열린 주제는 news를 뺀 4개', () => {
  assert.deepStrictEqual(Object.keys(L.TOPICS).filter(k => L.TOPICS[k].open), ['daily', 'travel', 'business', 'culture']);
});

test('validateItem: 형광 글자가 표현과 상관없는 단어면 형광을 빼고 센다(set aside ↔ save)', () => {
  const raw = fakeItem();
  raw.expressions[0].phrase = 'set aside'; raw.expressions[0].match = 'word';   // 본문에 있지만 표현과 무관한 단어
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors.join(', '));
  assert.ok(!r.item.reading.expressions.some(x => x.phrase === 'set aside'));   // 12-08: 형광 못 찾은 카드는 빠진다
});

/* 12-08 영어 1단계 확장 — 표현을 먼저 정하고 본문에 넣게(순서), 본문 인용은 본문 문장으로 */
test('itemSchema: targetPhrases(표현 10개 계획)가 paragraphs보다 먼저 온다', () => {
  const keys = Object.keys(L.itemSchema().properties);
  assert.ok(keys.includes('targetPhrases'));
  assert.ok(keys.indexOf('targetPhrases') < keys.indexOf('paragraphs'));
});

test('validateItem: quote가 본문 문장이 아니면 match가 든 본문 문장으로 바꾸고 quoteKo는 비운다', () => {
  const raw = fakeItem();
  raw.expressions[0].quote = 'Something that is not in the text.';
  raw.expressions[0].quoteKo = '본문에 없는 문장';
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors && r.errors.join());
  const x = r.item.reading.expressions[0];
  assert.ok(x.quote.toLowerCase().includes('phrase number 0'));
  assert.ok(raw.paragraphs.some(p => p.en.includes(x.quote)));
  assert.strictEqual(x.quoteKo, '');
});

test('validateItem: quote가 match를 품은 본문 문장이면 quoteKo를 그대로 둔다', () => {
  const raw = fakeItem();
  const sentence = raw.paragraphs[0].en;
  raw.expressions[0].quote = sentence;
  raw.expressions[0].quoteKo = '맞는 번역';
  const x = L.validateItem(raw, META).item.reading.expressions[0];
  assert.strictEqual(x.quoteKo, '맞는 번역');
});

test('itemPrompt: 이미 가르친 표현을 피하라는 줄과 기초 동사구 금지가 들어간다', () => {
  const { system, user } = L.itemPrompt({ topic: 'travel', level: 'B1', entry: { subtopic: '호텔', title: 't', titleKo: '제', angle: 'a' }, avoidPhrases: ['check in'] });
  assert.ok(user.includes('check in'));
  assert.ok(system.includes('targetPhrases'));
});

test('validateItem: 활용형(came across)·끼어든 말(kept careful track of)도 형광으로 찾고 본문 글자를 돌려준다', () => {
  const raw = fakeItem();
  raw.paragraphs[0].en = raw.paragraphs[0].en.replace('phrase number 0', 'She came across an old map');
  raw.expressions[0].phrase = 'come across'; raw.expressions[0].match = 'come across';
  raw.paragraphs[1].en = raw.paragraphs[1].en.replace('phrase number 1', 'He kept careful track of every coin');
  raw.expressions[1].phrase = 'keep track of'; raw.expressions[1].match = 'keep track of';
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.strictEqual(r.item.reading.expressions[0].match, 'came across');
  assert.strictEqual(r.item.reading.expressions[1].match, 'kept careful track of');
});

test('validateItem: 두 낱말 표현은 사이에 3낱말 이상 끼면 찾지 않는다(go on ≠ went to the store on)', () => {
  const raw = fakeItem();
  raw.paragraphs[0].en = raw.paragraphs[0].en.replace('phrase number 0', 'We went to the old store on foot');
  raw.expressions[0].phrase = 'go on'; raw.expressions[0].match = 'go on';
  const r = L.validateItem(raw, META);
  assert.ok(!r.item.reading.expressions.some(x => x.phrase === 'go on'));
});

test('validateItem: 본문의 [[ ]] 표시로 형광 자리를 찾고, 본문에서는 괄호를 지운다', () => {
  const raw = fakeItem({ matches: 0 });
  raw.paragraphs[0].en += ' She [[came across]] a map and [[kept track of]] it.';
  raw.expressions.forEach((x, i) => { x.match = ''; });
  raw.expressions[0].phrase = 'come across';
  raw.expressions[1].phrase = 'keep track of';
  for (let i = 2; i < 10; i++) { raw.paragraphs[1 + (i % 4)].en += ` Then [[word${i} thing]] happened.`; raw.expressions[i].phrase = `word${i} thing`; }
  const r = L.validateItem(raw, META);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.strictEqual(r.item.reading.expressions[0].match, 'came across');
  assert.strictEqual(r.item.reading.expressions[1].match, 'kept track of');
  assert.ok(r.item.reading.paragraphs.every(p => !p.en.includes('[[') && !p.en.includes(']]')));
});
