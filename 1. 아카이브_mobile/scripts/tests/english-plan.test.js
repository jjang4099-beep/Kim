'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../../public/lib/englishPlan');

test('openTopics: 뉴스는 빼고, 하나도 없으면 교양', () => {
  assert.deepStrictEqual(P.openTopics(['news', 'travel']), ['travel']);
  assert.deepStrictEqual(P.openTopics(['news']), ['culture']);
  assert.deepStrictEqual(P.openTopics(undefined), ['culture']);
});

test('todayTopic: 요일 지정 — 2026-11-30(월)은 월요일 주제, 빠진 주제면 첫째', () => {
  const p = { mode: 'weekday', topics: ['daily', 'business'], weekday: { mon: 'business', tue: 'travel' } };
  assert.strictEqual(P.todayTopic(p, '2026-11-30'), 'business');
  assert.strictEqual(P.todayTopic(p, '2026-12-01'), 'daily');   // 화요일 travel은 선택에서 빠짐
});

test('todayTopic: 랜덤 — 둘 이상이면 어제 주제를 피한다', () => {
  const p = { mode: 'random', topics: ['daily', 'travel'] };
  for (const r of [0, 0.5, 0.99]) assert.strictEqual(P.todayTopic(p, '2026-11-30', 'daily', () => r), 'travel');
  assert.strictEqual(P.todayTopic({ mode: 'random', topics: ['travel'] }, '2026-11-30', 'travel', () => 0), 'travel');
});

test('pickItem: 안 읽은 첫 편 → 다른 주제 → 가장 오래전 읽은 편(reused)', () => {
  const a = [{ id: 'a1' }, { id: 'a2' }], b = [{ id: 'b1' }];
  assert.strictEqual(P.pickItem(a, b, { a1: '2026-11-01' }).item.id, 'a2');
  assert.strictEqual(P.pickItem(a, b, { a1: '1', a2: '2' }).item.id, 'b1');
  const r = P.pickItem(a, b, { a1: '2026-11-03', a2: '2026-11-01', b1: '2026-11-02' });
  assert.deepStrictEqual([r.item.id, r.reused], ['a2', true]);
  assert.strictEqual(P.pickItem([], [], {}), null);
});
