'use strict';
const test = require('node:test');
const assert = require('node:assert');
const R = require('../../public/lib/recordSummary');

const map = { '2026-11-26': { knowledge: true }, '2026-11-27': { english: true }, '2026-11-28': { knowledge: true, english: false } };

test('streak: 오늘 했으면 오늘까지, 사흘 연속 = 3', () => {
  assert.strictEqual(R.streak(map, '2026-11-28'), 3);
});
test('streak: 오늘 아직이면 어제부터 센다', () => {
  assert.strictEqual(R.streak(map, '2026-11-29'), 3);
});
test('streak: 하루 비면 끊긴다', () => {
  assert.strictEqual(R.streak(map, '2026-11-30'), 0);
  assert.strictEqual(R.streak({ '2026-11-28': { knowledge: true } }, '2026-11-28'), 1);
});
test('streak: false만 있는 날은 안 한 날', () => {
  assert.strictEqual(R.streak({ '2026-11-28': { english: false } }, '2026-11-28'), 0);
});

test('week: 2026-11-28(토)이 든 주는 11-23(월)~11-29(일), 오늘·미래 표시', () => {
  const w = R.week(map, '2026-11-28');
  assert.deepStrictEqual(w.map(x => x.date), ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']);
  assert.deepStrictEqual(w.map(x => x.done), [false, false, false, true, true, true, false]);
  assert.strictEqual(w[5].today, true);
  assert.strictEqual(w[6].future, true);
  assert.strictEqual(w[0].label, '월');
});

test('summarize: 이번 달 담은 것·메모 수, 이번 주 가장 최근 내 문장', () => {
  const items = [
    { title: 'A', date: '2026-11-03', createdAt: '2026-11-03T01:00:00Z' },
    { title: 'B', date: '2026-11-25', createdAt: '2026-11-25T01:00:00Z', myInsight: '말로 얻는 것이 협상이다' },
    { title: 'C', date: '2026-11-27', createdAt: '2026-11-27T01:00:00Z', myInsight: '  일찍 공유한   나쁜 소식은 문제일 뿐 ' },
    { title: 'D', date: '2026-10-30', createdAt: '2026-10-30T01:00:00Z', myInsight: '지난달' },
    { title: '배달', type: 'daily_delivery', date: '2026-11-28', createdAt: '2026-11-28T01:00:00Z' },
  ];
  const s = R.summarize(items, '2026-11-28');
  assert.deepStrictEqual(s.month, { saved: 3, memos: 2 });
  assert.strictEqual(s.sentence.text, '일찍 공유한 나쁜 소식은 문제일 뿐');
  assert.strictEqual(s.sentence.title, 'C');
});

test('summarize: 이정표는 가장 최근 라이프 기록, 없으면 null', () => {
  const items = [
    { category: 'life', text: '제주 첫 올레길', date: '2026-10-02', createdAt: '2026-10-02T01:00:00Z' },
    { category: 'life', text: '오사카   여행 첫날', date: '2026-11-20', createdAt: '2026-11-20T01:00:00Z' },
    { category: 'history', text: '지식', date: '2026-11-27', createdAt: '2026-11-27T01:00:00Z' },
  ];
  assert.deepStrictEqual(R.summarize(items, '2026-11-28').milestone, { text: '오사카 여행 첫날', date: '2026-11-20' });
  assert.strictEqual(R.summarize([{ category: 'history', text: 'x', date: '2026-11-27' }], '2026-11-28').milestone, null);
});

test('summarize: 최근 7일에 남긴 문장이 없으면 sentence는 null', () => {
  const s = R.summarize([{ title: 'D', date: '2026-11-01', myInsight: '오래전' }], '2026-11-28');
  assert.strictEqual(s.sentence, null);
});
