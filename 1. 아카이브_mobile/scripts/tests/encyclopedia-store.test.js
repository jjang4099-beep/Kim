/* 나의 백과사전 저장소 — public/db/encyclopedia.js (userId 격리) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ency-'));
const S = require('../../public/db/encyclopedia');

test('두 번 기록 → count 2, first 그대로, last 갱신', () => {
  S.markRecall('u1', 'HI_1', '2026-12-01');
  const r = S.markRecall('u1', 'HI_1', '2026-12-03');
  assert.deepEqual(r, { first: '2026-12-01', last: '2026-12-03', count: 2 });
});
test('유저 격리', () => {
  S.markRecall('u2', 'HI_9', '2026-12-02');
  assert.equal(S.getState('u1').recalls.HI_9, undefined);
  assert.equal(S.getState('u2').recalls.HI_9.count, 1);
});
test('잘못된 값은 null', () => {
  assert.equal(S.markRecall('', 'HI_1', '2026-12-01'), null);
  assert.equal(S.markRecall('u1', '', '2026-12-01'), null);
  assert.equal(S.markRecall('u1', 'HI_1', '12/01'), null);
});
test('없는 유저 기본값', () => {
  assert.deepEqual(S.getState('nobody'), { recalls: {}, answers: {}, public: {}, featured: [], share: null });
});
test('수문장 답: 저장·덮어쓰기(처음 답한 날 유지)·앞뒤 공백 제거', () => {
  const a = S.setAnswer('u1', 'greece', '  토론하는 습관  ', '2026-12-01');
  assert.equal(a.text, '토론하는 습관'); assert.equal(a.date, '2026-12-01');
  const b = S.setAnswer('u1', 'greece', '추첨으로 뽑는 습관', '2026-12-05');
  assert.equal(b.text, '추첨으로 뽑는 습관'); assert.equal(b.date, '2026-12-01'); assert.ok(b.updatedAt);
  assert.equal(S.getState('u1').answers.greece.text, '추첨으로 뽑는 습관');
});
test('수문장 답: 빈 답·공백·201자·잘못된 과정 id는 null, 유저 격리', () => {
  assert.equal(S.setAnswer('u1', 'rome', '   ', '2026-12-01'), null);
  assert.equal(S.setAnswer('u1', 'rome', 'ㄱ'.repeat(201), '2026-12-01'), null);
  assert.equal(S.setAnswer('u1', 'bad id!', '답', '2026-12-01'), null);
  assert.ok(S.setAnswer('u1', 'rome', 'ㄱ'.repeat(200), '2026-12-01'));
  assert.equal(S.getState('u2').answers.greece, undefined);
});
