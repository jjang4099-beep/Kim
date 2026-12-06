/* 나의 백과사전 — public/lib/encyclopedia.js 순수 함수 검증 (node --test)
   설계: docs/superpowers/specs/2026-12-06-encyclopedia-design.md */
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../public/lib/encyclopedia');

test('headword: — 앞부분, 끝 괄호 연도·영어 뗌', () => {
  assert.equal(E.headword('솔론 — 빚 때문에 노예가 된 시민을 풀어 준 개혁 (기원전 594년)'), '솔론');
  assert.equal(E.headword('확증 편향 (Confirmation Bias)'), '확증 편향');
  assert.equal(E.headword('로마 공화정의 탄생 (기원전 509년)'), '로마 공화정의 탄생');
});
test('coreLine: 깊이 읽기 lesson 우선, 본문은 첫 문장', () => {
  assert.equal(E.coreLine({ deepLesson: '한 줄', meaning: '뜻' }), '한 줄');
  assert.equal(E.coreLine({ summary: '첫 문장이다. 둘째 문장.' }), '첫 문장이다.');
  assert.equal(E.coreLine({ meaning: '바람 앞의 등불' }), '바람 앞의 등불');
  assert.equal(E.coreLine({}), '');
});
test('depthOf: 내 언어 > 되새김 > 발견', () => {
  assert.equal(E.depthOf({ recalls: 0, mine: null }), 1);
  assert.equal(E.depthOf({ recalls: 2, mine: null }), 2);
  assert.equal(E.depthOf({ recalls: 0, mine: { text: '내 말' } }), 3);
});

const sources = {
  HI_1: { word: '솔론', field: 'history', branch: '고대 그리스', branchOrder: 0, order: 0, core: '빚을 덜어 준 개혁', kind: 'history' },
  IDC_1: { word: '풍전등화', field: 'wisdom', branch: '고사성어', branchOrder: 0, order: 0, core: '바람 앞의 등불', kind: 'idiom' },
};
const base = { sources, got: {}, since: '2026-10-01', today: '2026-12-06', items: [], recalls: {}, bank: [] };

test('빈 입력 → 빈 목록', () => {
  assert.deepEqual(E.collectEntries(base), []);
  assert.deepEqual(E.groupKnowledge([]), []);
  assert.deepEqual(E.countsOf([]), { entries: 0, recalled: 0, mine: 0 });
});
test('가입일 전·오늘 이후 받은 편은 빼고, 담은 편은 받은 이력 없이도 항목', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-09-01', IDC_1: '2026-12-07' },
    items: [{ id: 'x', date: '2026-11-02', feedData: { item_id: 'IDC_1' } }] });
  assert.deepEqual(r.map(e => [e.id, e.first]), [['IDC_1', '2026-11-02']]);
});
test('중복은 한 항목, 발견일은 가장 이른 날', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-11-05' },
    items: [{ id: 'x', date: '2026-11-03', feedData: { item_id: 'HI_1' } }, { id: 'y', date: '2026-11-09', feedData: { item_id: 'HI_1' } }] });
  assert.equal(r.length, 1); assert.equal(r[0].first, '2026-11-03');
});
test('내 언어: [자동 문구]는 빼고 진짜 생각만, 깊이 3 / 되새김만 있으면 2', () => {
  const r = E.collectEntries({ ...base, got: { HI_1: '2026-11-05', IDC_1: '2026-11-06' }, recalls: { IDC_1: { first: '2026-11-07', last: '2026-11-07', count: 1 } },
    items: [{ id: 'a', date: '2026-11-05', feedData: { item_id: 'HI_1' }, myInsight: '[AI 요약] 자동' }] });
  const by = Object.fromEntries(r.map(e => [e.id, e]));
  assert.equal(by.HI_1.mine, null); assert.equal(by.HI_1.depth, 1); assert.equal(by.IDC_1.depth, 2);
  const r2 = E.collectEntries({ ...base, got: { HI_1: '2026-11-05' }, items: [{ id: 'a', date: '2026-11-05', feedData: { item_id: 'HI_1' }, myInsight: '빚이 사람을 묶는다' }] });
  assert.equal(r2[0].mine.text, '빚이 사람을 묶는다'); assert.equal(r2[0].depth, 3);
});
test('원천 없는 id를 담은 기록은 내 서재로, 일상 기록·자동 배달 저장은 빠짐', () => {
  const r = E.collectEntries({ ...base, got: { EN_9: '2026-11-01' }, items: [
    { id: 'p', date: '2026-11-01', title: '회의 영어', feedData: { pack_id: 'EN_9' } },
    { id: 'n', date: '2026-11-02', title: '읽은 기사', summary: '기사 요약. 둘째.' },
    { id: 'l', date: '2026-11-03', contentType: 'life', text: '산책' },
    { id: 'd', date: '2026-11-04', type: 'daily_delivery', title: '자동' } ] });
  assert.deepEqual(r.map(e => [e.id, e.field, e.branch]).sort(), [['n', 'library', '담은 글'], ['p', 'library', '담은 글']]);
});
test('영어: 익힌 표현만', () => {
  const r = E.collectEntries({ ...base, bank: [{ slug: 'get-ahead', phrase: 'get ahead of', meaning: '앞서 대처하다', status: 'mastered', date: '2026-11-20' }, { slug: 'x', phrase: 'x', meaning: '', status: 'new', date: '2026-11-21' }] });
  assert.deepEqual(r.map(e => [e.id, e.field, e.word, e.core]), [['en:get-ahead', 'english', 'get ahead of', '앞서 대처하다']]);
});
test('groupKnowledge: 분야 순서, 갈래 branchOrder, 항목 order', () => {
  const g = E.groupKnowledge(E.collectEntries({ ...base, got: { IDC_1: '2026-11-01', HI_1: '2026-11-02' } }));
  assert.deepEqual(g.map(f => [f.id, f.label, f.count]), [['history', '역사', 1], ['wisdom', '지혜', 1]]);
});
test('연도 거르기', () => {
  const es = [{ id: 'a', first: '2025-12-31' }, { id: 'b', first: '2026-01-01' }];
  assert.deepEqual(E.filterYear(es, '2025').map(e => e.id), ['a']);
  assert.deepEqual(E.filterYear(es, 'all').map(e => e.id), ['a', 'b']);
  assert.deepEqual(E.yearsOf(es), ['2026', '2025']);
});
test('groupTravel: 같은 나라 이틀 이내 = 한 여행, 장소 없으면 그 밖의 하루', () => {
  const life = (id, date, place, extra = {}) => ({ id, date, contentType: 'life', text: id, life: { place, photos: [] }, ...extra });
  const t = E.groupTravel([
    life('a', '2026-10-16', { code: 'JP', name: '일본', city: '오사카' }),
    life('b', '2026-10-18', { code: 'JP', name: '일본', city: '교토' }),
    life('c', '2026-10-25', { code: 'JP', name: '일본' }),
    life('d', '2026-11-01', null),
  ]);
  assert.equal(t.countries.length, 1); assert.equal(t.countries[0].trips.length, 2);
  assert.deepEqual(t.countries[0].trips[0].cities, ['오사카', '교토']);
  assert.deepEqual(t.otherDays.map(x => x.id), ['d']);
});
test('countsOf: 되새김은 실제로 떠올린 항목만(내 언어만 있는 항목은 되새김 0)', () => {
  const es = [{ id: 'a', depth: 3, recalls: 0 }, { id: 'b', depth: 2, recalls: 1 }, { id: 'c', depth: 1, recalls: 0 }];
  assert.deepEqual(E.countsOf(es), { entries: 3, recalled: 1, mine: 1 });
});
test('headword: 가운데 끼인 영어 괄호도 뗀다', () => {
  assert.equal(E.headword('피드백 샌드위치 (Feedback Sandwich)와 그 한계'), '피드백 샌드위치와 그 한계');
});
test('수문장 답이 있는 과정은 과정 항목(내 언어), 답 없는 과정은 없음', () => {
  const courses = { greece: { title: '고대 그리스', field: 'history', branchOrder: 3, ask: '아테네의 습관 하나는?' }, rome: { title: '로마 공화정', field: 'history', branchOrder: 4, ask: '로마는?' } };
  const r = E.collectEntries({ ...base, courses, answers: { greece: { text: '추첨으로 뽑는 습관', date: '2026-12-05' } } });
  assert.equal(r.length, 1);
  const c = r[0];
  assert.deepEqual([c.id, c.word, c.field, c.branch, c.branchOrder, c.order, c.kind, c.first, c.core, c.mine.text, c.depth],
    ['course:greece', '고대 그리스', 'history', '고대 그리스', 3, -1, 'course', '2026-12-05', '아테네의 습관 하나는?', '추첨으로 뽑는 습관', 3]);
});
test('과정 항목은 같은 갈래의 맨 위', () => {
  const courses = { greece: { title: '고대 그리스', field: 'history', branchOrder: 0, ask: '물음?' } };
  const g = E.groupKnowledge(E.collectEntries({ ...base, got: { HI_1: '2026-11-02' }, courses, answers: { greece: { text: '답', date: '2026-12-05' } } }));
  assert.deepEqual(g[0].branches[0].entries.map(e => e.id), ['course:greece', 'HI_1']);
});
