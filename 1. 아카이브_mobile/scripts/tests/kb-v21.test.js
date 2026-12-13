'use strict';
/* 깊이 읽기 변환 어댑터(public/lib/deepLayer.js) · v2.1 초안 규칙(scripts/knowledge/v21.js) · 승격 계획(promote.js) — 2026-12-13 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeTerms, normalizeDeep } = require('../../public/lib/deepLayer');
const V21 = require('../knowledge/v21');

const SVG = '<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>';
const catalog = {
  fields: [
    { id: 'art', groups: [{ id: 'art_design', lane: '미술', courses: ['space_design_secrets'] }] },
    { id: 'economy', groups: [{ id: 'economy_deep', lane: '경제', courses: ['deep_lv2_society'] }] },
    { id: 'mech', groups: [{ id: 'mech_mobility', lane: '기계', courses: ['deep_lv2_tech'] }] },
    { id: 'history', groups: [{ id: 'world', lane: '세계', courses: ['deep_lv3_dilemma'] }] },
  ],
};
const good = (over = {}) => ({
  id: 'DSN_001', level: 'Lv.1', series_id: 'space_design_secrets',
  title: '이케아 미로 — 왜 빙글빙글 돌까?',
  summary: '첫 문장이다. 둘째 문장이다.\n\n셋째 문장이다. 넷째 문장이다.\n\n다섯째 문장이다. 여섯째 문장이다.',
  behind_story: '뒷이야기.', background: '배경.', talk: '써 보세요.', feed_short_title: '이케아는 왜 미로일까?',
  period: '현재', region: '스웨덴', era: '현대',
  terms: [{ term: '가', easy: '나' }, { term: '다', easy: '라' }, { term: '마', easy: '바' }],
  fact_check: [{ claim: '사실 하나', sure: true }, { claim: '사실 둘', sure: true }],
  visual_aid: { type: 'svg_diagram', svg_code: SVG },
  related_ids: [], prereq_ids: [],
  ...over,
});
const ctx = { catalog, knownIds: new Set(['DSN_001']) };

test('normalizeTerms: {term,easy}·{t,d}·섞인 것 → {t,d}, 못 읽는 것은 뺌', () => {
  assert.deepEqual(normalizeTerms([{ term: 'A', easy: 'a' }, { t: 'B', d: 'b' }, { term: 'C', d: 'c' }, { term: 'X' }]),
    [{ t: 'A', d: 'a' }, { t: 'B', d: 'b' }, { t: 'C', d: 'c' }]);
  const d = { lesson: 'L', terms: [{ term: 'A', easy: 'a' }], visual_aid: { svg_code: SVG } };
  const n = normalizeDeep(d);
  assert.deepEqual(n.terms, [{ t: 'A', d: 'a' }]);
  assert.equal(n.visual_aid.svg_code, SVG, '다른 필드는 그대로');
  assert.equal(d.terms[0].term, 'A', '원본은 바꾸지 않음');
});

test('validateItem: 규격에 맞으면 차단 0', () => {
  const v = V21.validateItem(good(), {}, ctx);
  assert.deepEqual(v.blocking, []);
  assert.equal(v.series.fieldId, 'art');
});

test('validateItem: catalog 미등록·terms 2개·fact_check 1건·viewBox 틀림·스크립트는 승격 차단', () => {
  const b = V21.validateItem(good({
    series_id: 'nowhere', terms: [{ t: 'a', d: 'b' }, { t: 'c', d: 'd' }], fact_check: [{ claim: 'x' }],
    visual_aid: { type: 'svg_diagram', svg_code: '<svg viewBox="0 0 100 100"><script>x</script></svg>' },
  }), {}, ctx).blocking.join('\n');
  for (const k of ['catalog.json에 없음', 'terms 2개', 'fact_check 1건', 'viewBox', '스크립트']) assert.ok(b.includes(k), k);
});

test('validateItem: Lv.1 3문단 6문장·45자·홀수 문장 "때문이다."·없는 관련 ID는 경고', () => {
  const w = V21.validateItem(good({
    summary: '그것은 값이 싸기 때문이다. 둘째.\n\n셋째. 넷째.', feed_short_title: '가'.repeat(46), related_ids: ['NOPE_001'],
  }), {}, ctx).warnings.join('\n');
  for (const k of ['2문단 4문장', '46자', '때문이다', 'NOPE_001']) assert.ok(w.includes(k), k);
});

test('validateItem: Lv.2·3는 era·period·region 셋 다 있어야 함', () => {
  const v = V21.validateItem(good({ id: 'LV3_DSN_001', level: 'Lv.3', series_id: 'lv3_war_room', era: '' }), {}, ctx);
  assert.ok(v.blocking.some(m => m.includes('era·period·region')));
});

test('resolveSeries: 중고급 초안 이름 → 앱의 세 연재', () => {
  assert.equal(V21.resolveSeries({ series_id: 'lv2_lv3_advanced' }, { id: 'LV3_ART_001', level: 'Lv.3' }, catalog).seriesId, 'deep_lv3_dilemma');
  assert.equal(V21.resolveSeries({}, { id: 'LV2_WTH_001', level: 'Lv.2', series_id: 'lv2_engineering_vs' }, catalog).seriesId, 'deep_lv2_tech');
  const r = V21.resolveSeries({}, { id: 'LV2_DSN_001', level: 'Lv.2', series_id: 'lv2_design_vs' }, catalog);
  assert.equal(r.seriesId, 'deep_lv2_society');
  assert.equal(r.fieldId, 'economy');
});

test('toBase / toDeep: 본문 필드만 본문으로, 나머지(visual_aid·fact_check·quiz…)는 깊이 읽기에 보존, terms는 {t,d}', () => {
  const it = good({ quiz: [{ q: 'x' }], comparison_matrix: { rows: [] }, category: '디자인', order: 1, series_title: 'x' });
  const base = V21.toBase(it, 'art');
  assert.equal(base.field, '미술');
  assert.equal(base.concept, '이케아 미로');
  assert.ok(!('visual_aid' in base));
  const deep = V21.toDeep(it);
  assert.equal(deep.lesson, it.feed_short_title);
  for (const k of ['visual_aid', 'fact_check', 'quiz', 'comparison_matrix', 'quick_choice' in it ? 'quick_choice' : 'talk']) assert.ok(k in deep, k);
  for (const k of ['title', 'summary', 'category', 'order', 'series_title']) assert.ok(!(k in deep), k);
  assert.deepEqual(deep.terms[0], { t: '가', d: '나' });
});
