'use strict';
/* 지식DB 검사기(scripts/knowledge/kb-check.js) — 2026-12-13
   마지막 테스트는 실제 public/data 전체를 검사한다: 새 콘텐츠를 합쳤는데 ID가 겹치거나
   연재·관련 ID가 깨지면 npm test가 실패한다. */
const test = require('node:test');
const assert = require('node:assert/strict');
const KB = require('../knowledge/kb-check');

const fakeDB = (over = {}) => ({
  parseErrors: [],
  base: [
    { pool: 'course_db.lessons', file: 'a.json', id: 'AC_001', item: { id: 'AC_001', title: '수평기 — 왜?', summary: 's', behind_story: 'b', field: '건축' } },
    { pool: 'course_db.lessons', file: 'a.json', id: 'AC_002', item: { id: 'AC_002', title: '벽돌 — 왜?', summary: 's', behind_story: 'b', field: '건축' } },
  ],
  deep: [{ file: 'd.json', id: 'AC_001', item: { terms: [{ t: '가', d: '나' }, { t: '다', d: '라' }, { t: '마', d: '바' }], related_ids: ['AC_002'] } }],
  series: [{ file: 'd.json', id: 'arch', lane: '건축', title: '건축', items: ['AC_001', 'AC_002'] }],
  catalog: { file: 'catalog.json', fields: [{ id: 'arch', groups: [{ id: 'g', courses: ['arch'] }] }], courses: { arch: { desc: 'x' } } },
  ...over,
});

test('splitId: 접두어·번호·자릿수', () => {
  assert.deepEqual(KB.splitId('HI_499'), { prefix: 'HI', n: 499, width: 3, sep: '_' });
  assert.equal(KB.splitId('PACK_EN_012').prefix, 'PACK_EN');
  assert.equal(KB.splitId('en-business-b1-007').prefix, 'en-business-b1');
  assert.equal(KB.splitId('abc'), null);
});

test('checkDB: 깨끗한 DB는 오류 0', () => {
  const r = KB.checkDB(fakeDB());
  assert.deepEqual(r.errors, []);
});

test('checkDB: 본문 ID 중복·깊이 읽기 중복·깨진 관련 ID·연재 빈 편을 잡는다', () => {
  const db = fakeDB();
  db.base.push({ pool: 'work_db.x', file: 'w.json', id: 'AC_002', item: { id: 'AC_002' } });
  db.deep.push({ file: 'e.json', id: 'AC_001', item: { related_ids: ['NOPE_001'] } });
  db.series[0].items.push('AC_009');
  const codes = KB.checkDB(db).errors.map(e => e.code);
  for (const c of ['DUP_ID', 'DUP_DEEP', 'BROKEN_LINK', 'SERIES_MISSING']) assert.ok(codes.includes(c), c);
});

test('checkDB: terms는 {t,d}·{term,easy} 둘 다 받고, 읽을 수 없는 항목만 오류', () => {
  const db = fakeDB();
  db.deep[0].item.terms = [{ term: '가', easy: '나' }, { t: '다', d: '라' }, { term: '마', easy: '바' }];
  assert.ok(!KB.checkDB(db).errors.some(e => e.code === 'TERMS_SHAPE'));
  db.deep[0].item.terms = [{ term: '가' }, { t: '다', d: '라' }, { t: '마', d: '바' }];
  assert.ok(KB.checkDB(db).errors.some(e => e.code === 'TERMS_SHAPE'));
});

test('prefixStats: 다음 ID는 마지막 번호 + 1 (빈 번호는 다시 쓰지 않음)', () => {
  const db = fakeDB();
  db.base.push({ pool: 'course_db.lessons', file: 'a.json', id: 'AC_005', item: { id: 'AC_005' } });
  const row = KB.prefixStats(db).rows.find(r => r.prefix === 'AC');
  assert.equal(row.next, 'AC_006');
  assert.equal(row.gaps, 2);
});

test('checkDraft: 새 초안 / 이미 반영 / 번호 겹침 / 미등록 접두어', () => {
  const checked = KB.checkDB(fakeDB());
  const ctx = { baseById: checked.baseById, prefixes: new Set(['AC']), reservedPrefixes: new Set(['DSN']) };
  assert.equal(KB.checkDraft('n.json', JSON.stringify({ items: [{ id: 'DSN_001', title: '새 글' }] }), ctx).state, 'new');
  assert.equal(KB.checkDraft('m.md', '앞말\n```json\n{"items":[{"id":"AC_001","title":"수평기 — 왜?"}]}\n```', ctx).state, 'merged');
  assert.equal(KB.checkDraft('c.json', JSON.stringify({ items: [{ id: 'AC_002', title: '다른 글 — 뭘까?' }] }), ctx).state, 'collision');
  const u = KB.checkDraft('u.json', JSON.stringify({ items: [{ id: 'ZZ_001', title: 'x' }] }), ctx);
  assert.ok(u.issues.some(s => s.includes('등록 안 된 접두어')));
  assert.equal(KB.checkDraft('x.txt', '그냥 글', ctx).state, 'unreadable');
});

test('실제 앱 DB(public/data): 검사 오류 0건', () => {
  const r = KB.checkDB(KB.loadAll());
  assert.deepEqual(r.errors.map(e => `[${e.code}] ${e.msg}`), []);
});
