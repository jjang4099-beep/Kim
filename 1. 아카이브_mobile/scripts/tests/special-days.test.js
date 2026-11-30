'use strict';
const test = require('node:test');
const assert = require('node:assert');
const D = require('../../public/lib/specialDays');

test('lunarOf: 2026 설날·추석, 2025 윤6월', () => {
  assert.deepStrictEqual(D.lunarOf('2026-02-17'), { month: 1, day: 1, leap: false });
  assert.deepStrictEqual(D.lunarOf('2026-09-25'), { month: 8, day: 15, leap: false });
  assert.strictEqual(D.lunarOf('2025-07-25').leap, true);
});

test('solarOfLunar: 음력 1월 1일은 2026-02-17, 8월 15일은 2026-09-25', () => {
  assert.strictEqual(D.solarOfLunar(2026, 1, 1), '2026-02-17');
  assert.strictEqual(D.solarOfLunar(2026, 8, 15), '2026-09-25');
});

test('nextOccurrence: 양력 — 지났으면 내년, 남은 날·몇 주년', () => {
  const e = { month: 12, day: 27, lunar: false, year: 2014 };
  assert.deepStrictEqual(D.nextOccurrence(e, '2026-11-30'), { date: '2026-12-27', daysLeft: 27, nth: 12 });
  assert.deepStrictEqual(D.nextOccurrence({ month: 3, day: 1, lunar: false }, '2026-11-30'), { date: '2027-03-01', daysLeft: 91, nth: null });
  assert.strictEqual(D.nextOccurrence({ month: 11, day: 30, lunar: false }, '2026-11-30').daysLeft, 0);
});

test('nextOccurrence: 음력 추석은 2026-11-30 기준 2027년으로', () => {
  const n = D.nextOccurrence({ month: 8, day: 15, lunar: true }, '2026-11-30');
  assert.strictEqual(n.date.slice(0, 4), '2027');
  assert.deepStrictEqual(D.lunarOf(n.date), { month: 8, day: 15, leap: false });
});

test('occurrenceIn: 2월 29일은 평년에 28일', () => {
  assert.strictEqual(D.occurrenceIn({ month: 2, day: 29, lunar: false }, 2027), '2027-02-28');
});

test('upcoming: 남은 날 순, 지난 날 5개', () => {
  const list = D.upcoming([{ title: 'b', month: 12, day: 27 }, { title: 'a', month: 12, day: 1 }], '2026-11-30');
  assert.deepStrictEqual(list.map(x => x.title), ['a', 'b']);
  assert.strictEqual(list[0].past.length, 5);
  assert.strictEqual(list[0].past[0], '2025-12-01');
});

test('validateDay: 빈 이름·없는 날짜·이상한 연락처는 막는다', () => {
  assert.strictEqual(D.validateDay({ title: '', month: 1, day: 1 }).ok, false);
  assert.strictEqual(D.validateDay({ title: 'x', month: 2, day: 31 }).ok, false);
  assert.strictEqual(D.validateDay({ title: 'x', month: 1, day: 1, phone: 'abc' }).ok, false);
  const ok = D.validateDay({ title: ' 어머니  생신 ', month: '3', day: '12', lunar: true, phone: '010-1234-5678', kind: 'birthday', remind: ['d1', 'x'] });
  assert.ok(ok.ok);
  assert.deepStrictEqual([ok.entry.title, ok.entry.month, ok.entry.lunar, ok.entry.remind], ['어머니 생신', 3, true, ['d1']]);
});
