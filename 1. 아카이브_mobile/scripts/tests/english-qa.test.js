'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Q = require('../../public/lib/englishQA');

const item = {
  id: 'en-travel-b1-001', topic: 'travel', level: 'B1', subtopic: '공항', title: 'T',
  reading: {
    intro: '오늘은 여행 편이야.', paragraphs: [{ en: 'He checked in.', ko: '그는 체크인했다.' }],
    expressions: [{ phrase: 'check in', match: 'checked in', meaning: '탑승 수속을 하다', work: 'Our team checked in with the client.', workKo: 'x', life: 'l', lifeKo: 'l', tip: 't', quoteKo: 'q', speak: [{ en: 'a', ko: '가' }] }],
    questions: [{ q: 'q', a: 'a' }], challenge: [{ ko: 'k', en: 'e' }],
  },
  listening: { intro: 'i', lines: [{ speaker: 'A', en: 'Hi', ko: '안녕' }], expressions: [{ phrase: 'p', meaning: 'm', example: 'e' }] },
};

test('qaSchema: 모든 object에 additionalProperties:false, verdict는 pass·fix·regen', () => {
  const s = Q.qaSchema();
  assert.strictEqual(s.additionalProperties, false);
  assert.strictEqual(s.properties.fixes.items.additionalProperties, false);
  assert.deepStrictEqual(s.properties.verdict.enum, ['pass', 'fix', 'regen']);
});

test('applyFixes: 허용된 자리만 바꾸고 원본은 그대로', () => {
  const r = Q.applyFixes(item, [
    { path: 'reading.expressions[0].work', value: 'Please check in two hours before your flight.', why: '뜻 어긋남' },
    { path: 'reading.expressions[0].speak[0].ko', value: '고침', why: '' },
    { path: 'reading.paragraphs[0].en', value: 'Changed body', why: '본문은 금지' },
    { path: 'reading.expressions[0].match', value: 'x', why: '금지' },
    { path: 'reading.expressions[5].work', value: 'x', why: '없는 자리' },
    { path: 'reading.intro', value: '오늘은 공항 편이야.', why: '' },
  ]);
  assert.strictEqual(r.item.reading.expressions[0].work, 'Please check in two hours before your flight.');
  assert.strictEqual(r.item.reading.expressions[0].speak[0].ko, '고침');
  assert.strictEqual(r.item.reading.paragraphs[0].en, 'He checked in.');
  assert.strictEqual(r.item.reading.expressions[0].match, 'checked in');
  assert.strictEqual(r.item.reading.intro, '오늘은 공항 편이야.');
  assert.deepStrictEqual(r.skipped.sort(), ['reading.expressions[0].match', 'reading.expressions[5].work', 'reading.paragraphs[0].en'].sort());
  assert.strictEqual(item.reading.expressions[0].work, 'Our team checked in with the client.');
});

test('parseVerdict: 형식이 틀리면 null', () => {
  assert.strictEqual(Q.parseVerdict('nope'), null);
  assert.strictEqual(Q.parseVerdict('{"verdict":"maybe"}'), null);
  assert.deepStrictEqual(Q.parseVerdict('{"verdict":"pass","issues":[],"fixes":[]}'), { verdict: 'pass', issues: [], fixes: [] });
});

test('qaPrompt: 수준·고칠 수 있는 자리·본문을 담는다', () => {
  const { system, user } = Q.qaPrompt(item);
  assert.ok(system.includes('B1') && system.includes('reading.expressions[i]'));
  assert.ok(JSON.parse(user).paragraphs[0].en === 'He checked in.');
});
