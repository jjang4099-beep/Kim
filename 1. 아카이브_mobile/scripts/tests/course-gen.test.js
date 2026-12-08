'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../../public/lib/courseGen');

const S = n => Array.from({ length: n }, (_, i) => `문장 ${i + 1}번은 그림 이야기를 이어 간다.`).join(' ');
const T = n => Array.from({ length: n }, (_, i) => `배경 ${i + 1}에서는 다른 화가의 작업실을 살핀다.`).join(' ');
function good() {
  return {
    lesson: { concept: '소실점과 원근법', title: '원근법 — 평평한 벽은 어떻게 깊어졌을까?', period: '1420년대 피렌체', region: '피렌체 세례당 앞',
      summary: S(6), behind_story: '1425년 무렵 브루넬레스키는 거울과 구멍 뚫린 판으로 세례당을 비춰 보였다. 사람들은 판 속 건물이 진짜와 겹치는 것을 보고 놀랐다고 전한다. ' + S(2) },
    deep: { lesson: '먼 것은 작게, 평행선은 한 점으로 모인다.', background: '알베르티는 1435년 회화론에서 이 방법을 글로 정리했다. 화가들은 바닥 타일을 격자로 그려 공간을 재었다. ' + T(3),
      terms: [{ t: '소실점', d: '평행선이 모이는 점' }, { t: '수평선', d: '눈높이 선' }, { t: '단축법', d: '앞으로 뻗은 것을 짧게 그리는 법' }],
      after: S(4), talk: '오늘 복도 끝을 바라보며 바닥 줄눈이 한 점으로 모이는지 보세요.' },
    facts: [{ claim: '브루넬레스키 실험 1425년 무렵', sure: true }],
  };
}

test('validateLesson: 갖춘 한 편은 ok', () => {
  const r = G.validateLesson(good());
  assert.ok(r.ok, r.errors.join(' / '));
});

test('validateLesson: 제목은 "표제어 — 질문?" 모양', () => {
  const d = good(); d.lesson.title = '원근법의 발명';
  assert.ok(G.validateLesson(d).errors.some(e => e.includes('제목')));
});

test('validateLesson: terms는 3개, talk는 해요체', () => {
  const d = good(); d.deep.terms.pop(); d.deep.talk = '오늘 복도 끝을 바라본다.';
  const errs = G.validateLesson(d).errors;
  assert.ok(errs.some(e => e.includes('terms')));
  assert.ok(errs.some(e => e.includes('talk')));
});

test('validateLesson: 읽기 화면에서 "…때문이다"가 문단 첫 문장이 되면 걸린다(summary는 2문장씩)', () => {
  const d = good();
  d.lesson.summary = '첫 문장이다. 둘째 문장이다. 그것은 빛이 곧게 나아가기 때문이다. 넷째 문장이다.';
  assert.ok(G.validateLesson(d).errors.some(e => e.includes('때문이다')));
});

test('validateLesson: background가 behind_story와 같은 이야기면(긴 구절 겹침) 걸린다', () => {
  const d = good(); d.deep.background = d.lesson.behind_story;
  assert.ok(G.validateLesson(d).errors.some(e => e.includes('겹')));
});

test('validateLesson: 불확실한 사실(sure:false)의 구절이 본문에 남아 있으면 걸린다', () => {
  const d = good(); d.facts.push({ claim: '첫 2주 동안 7만 5천 명', sure: false });
  d.lesson.summary += ' 첫 2주 동안 7만 5천 명이 몰렸다.';
  assert.ok(G.validateLesson(d).errors.some(e => e.includes('불확실')));
});

test('assemble: course_db·deep_layers 모양과 id 차례', () => {
  const spec = { id: 'art_paintings', idPrefix: 'AR', fieldLabel: '미술', lane: '미술', title: '그림 한 점의 이야기', deepLabel: 'x', note: 'y' };
  const out = G.assemble(spec, [good(), good()], '2026-12-08');
  assert.deepStrictEqual(out.course.lessons.map(l => l.id), ['AR_001', 'AR_002']);
  assert.strictEqual(out.course.lessons[0].field, '미술');
  assert.deepStrictEqual(out.deep.series[0], { id: 'art_paintings', lane: '미술', title: '그림 한 점의 이야기', items: ['AR_001', 'AR_002'] });
  assert.ok(out.deep.deep.AR_002.terms.length === 3);
});

test('lessonSchema·outlineSchema·checkSchema: 모든 object에 additionalProperties:false', () => {
  const walk = (n, fn) => { if (!n || typeof n !== 'object') return; fn(n); Object.values(n.properties || {}).forEach(x => walk(x, fn)); if (n.items) walk(n.items, fn); };
  for (const s of [G.lessonSchema(), G.outlineSchema(), G.checkSchema()]) walk(s, n => { if (n.type === 'object') assert.strictEqual(n.additionalProperties, false); });
});
