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

/* ── 3단계 공유: 공개·대표·링크 ── */
test('공개를 끄면 대표에서도 빠지고, 공개 아닌 항목은 대표가 될 수 없다', () => {
  assert.deepEqual(S.setFeatured('p1', 'A', true), { ok: false, reason: 'not-public' });
  assert.equal(S.setPublic('p1', 'A', true), true);
  assert.deepEqual(S.setFeatured('p1', 'A', true), { ok: true });
  assert.deepEqual(S.getState('p1').featured, ['A']);
  S.setPublic('p1', 'A', false);
  assert.equal(S.getState('p1').public.A, undefined);
  assert.deepEqual(S.getState('p1').featured, []);
});
test('대표는 5개까지', () => {
  ['1', '2', '3', '4', '5', '6'].forEach(i => S.setPublic('p2', i, true));
  ['1', '2', '3', '4', '5'].forEach(i => assert.deepEqual(S.setFeatured('p2', i, true), { ok: true }));
  assert.deepEqual(S.setFeatured('p2', '6', true), { ok: false, reason: 'max' });
  assert.deepEqual(S.setFeatured('p2', '1', false), { ok: true });
  assert.deepEqual(S.setFeatured('p2', '6', true), { ok: true });
});
test('링크: 새로 만들면 옛 토큰은 끊기고, 끄면 없어진다', () => {
  const a = S.createShare('p3', '2026');
  assert.match(a.token, /^[A-Za-z0-9_-]{22}$/);
  assert.deepEqual(S.findShareOwner(a.token), { userId: 'p3', year: '2026' });
  const b = S.createShare('p3', 'all');
  assert.notEqual(a.token, b.token);
  assert.equal(S.findShareOwner(a.token), null);
  assert.deepEqual(S.findShareOwner(b.token), { userId: 'p3', year: 'all' });
  S.deleteShare('p3');
  assert.equal(S.findShareOwner(b.token), null);
  assert.equal(S.getState('p3').share, null);
  assert.equal(S.findShareOwner(''), null);
});

/* Gemini 12-06 검수: 여러 단어 영어 표현(en:miss the last train)은 slug에 공백·따옴표가 있어 되새김이 400이었다 */
test('공백·따옴표가 든 영어 표현 항목도 되새김·공개 기록', () => {
  assert.equal(S.markRecall('u9', 'en:miss the last train', '2026-12-06').count, 1);
  assert.equal(S.markRecall('u9', "en:it's on me", '2026-12-06').count, 1);
  assert.equal(S.setPublic('u9', 'en:miss the last train', true), true);
  assert.equal(S.markRecall('u9', ' ', '2026-12-06'), null);
  assert.equal(S.markRecall('u9', 'a\nb', '2026-12-06'), null);
});
