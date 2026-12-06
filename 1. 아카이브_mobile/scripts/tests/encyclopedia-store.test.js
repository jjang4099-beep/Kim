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
