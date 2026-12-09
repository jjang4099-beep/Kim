/* 지식의 대륙 항해 계산 — public/lib/voyage.js 순수 함수 검증 (node --test) */
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../../public/lib/voyage');

const CONTS = [
  { id: 'humanities', label: '인문의 대륙', fields: ['history'] },
  { id: 'society', label: '사회의 대륙', fields: ['economy'] },
  { id: 'tech', label: '과학기술의 대륙', fields: ['mech'] },
  { id: 'etc', label: '더 넓은 세계', fields: [] },
];
const item = (title, got) => ({ id: title, title, got });
const D = () => ({
  current: 'rome',
  fields: [
    { id: 'history', label: '역사', guardian: { kind: 'sphinx', name: '스핑크스', song: '우리는 어디서 왔는가?' },
      groups: [{ id: 'west', label: '유럽사', courses: [
        { id: 'greece', title: '그리스', total: 3, done: 3, relic: { name: '올리브관', glyph: 'laurel' },
          items: [item('g1', '2026-11-01'), item('g2', '2026-11-02'), item('g3', '2026-11-03')] },
        { id: 'rome', title: '로마', total: 2, done: 1, relic: { name: '월계관', glyph: 'laurel' },
          items: [item('r1', '2026-11-04'), item('r2', null)] },
      ] }] },
    { id: 'economy', label: '경제', guardian: { kind: 'kraken', name: '크라켄', song: '처음 동전을 찍어 낸 나라는?' },
      groups: [{ id: 'eb', label: '경제 기초', courses: [
        { id: 'econ_money', title: '돈은 어떻게 굴러가나', total: 2, done: 0, items: [item('리디아의 금화', null), item('e2', null)] },
      ] }] },
    { id: 'mech', label: '기계공학', soon: true, groups: [] },
  ],
});
const EMPTY = () => {
  const d = D(); d.current = '';
  d.fields.forEach(f => f.groups.forEach(g => g.courses.forEach(c => { c.done = 0; c.items.forEach(i => { i.got = null; }); })));
  return d;
};

test('josa: 받침이 있으면 을/이, 없으면 를/가', () => {
  assert.equal(V.josa('월계관', '을', '를'), '을');
  assert.equal(V.josa('두루마리', '을', '를'), '를');
  assert.equal(V.josa('크라켄', '이', '가'), '이');
  assert.equal(V.josa('스핑크스', '이', '가'), '가');
});

test('fieldFound / courseEnd / fieldRetreat: 받은 날짜로 계산', () => {
  const [hist] = D().fields;
  assert.equal(V.fieldFound(hist), '2026-11-01');
  assert.equal(V.courseStart(hist.groups[0].courses[1]), '2026-11-04');
  assert.equal(V.courseEnd(hist.groups[0].courses[0]), '2026-11-03');
  assert.equal(V.courseEnd(hist.groups[0].courses[1]), null);
  assert.equal(V.fieldRetreat(hist), '2026-11-03');
});

test('guardianOf / relicOf: 없으면 기본값', () => {
  const d = D();
  assert.deepEqual(V.guardianOf(d.fields[2]), { kind: 'serpent', name: '바다뱀', song: '곧 항로가 열려요' });
  const noG = { ...d.fields[1], guardian: null };
  assert.equal(V.guardianOf(noG).song, '첫 편: 리디아의 금화');
  assert.deepEqual(V.relicOf(d.fields[1].groups[0].courses[0]), { name: '돈은 어떻게 굴러가나 해도 조각', glyph: 'compass' });
});

test('voyage: 항로·배·다음 항로·보물', () => {
  const v = V.voyage(D(), CONTS);
  assert.deepEqual(v.route, ['history']);
  assert.equal(v.shipField, 'history');
  assert.deepEqual(v.next, { fieldId: 'economy', courseId: 'econ_money' });
  assert.equal(v.relics.length, 1);
  assert.equal(v.relics[0].name, '올리브관');
  const hum = v.conts.find(c => c.id === 'humanities');
  assert.equal(hum.foundCount, 1); assert.equal(hum.found, '2026-11-01');
  const tech = v.conts.find(c => c.id === 'tech');
  assert.equal(tech.foundCount, 0); assert.equal(tech.openCount, 0);
  assert.equal(v.fields.find(f => f.id === 'mech').soon, true);
});

test('voyage: 항해 일지 — 최신순, 같은 날 발견과 첫 출항은 하나로, 첫 완주는 괴수와 함께', () => {
  const texts = V.voyage(D(), CONTS).journal.map(j => `${j.date} ${j.text}`);
  assert.deepEqual(texts, [
    '2026-11-04 로마 항로에 오름',
    '2026-11-03 그리스 끝, 스핑크스가 물러나고 올리브관을 얻음',
    '2026-11-01 인문의 대륙 발견',
  ]);
});

test('voyage: 아무것도 안 읽었으면 항로·배·일지 없음, 다음 항로는 첫 분야', () => {
  const v = V.voyage(EMPTY(), CONTS);
  assert.deepEqual(v.route, []);
  assert.equal(v.shipField, null);
  assert.deepEqual(v.journal, []);
  assert.deepEqual(v.next, { fieldId: 'history', courseId: 'greece' });
});

test('voyage: 모르는 분야는 마지막 대륙(더 넓은 세계)으로', () => {
  const d = D(); d.fields.push({ id: 'cooking', label: '요리', groups: [] });
  assert.equal(V.voyage(d, CONTS).fields.find(f => f.id === 'cooking').cont, 'etc');
});

/* ── 콘텐츠: catalog의 괴수·보물이 그림 세트 안에 있고 빠짐없이 채워졌는가 ── */
const CATALOG = require('../../public/data/course_db/catalog.json');
const GUARDIANS = ['serpent', 'siren', 'kraken', 'golem', 'eel', 'griffin', 'sphinx', 'hydra'];
const GLYPHS = ['laurel', 'crown', 'lily', 'scroll', 'coin', 'compass', 'seal', 'lamp', 'key', 'anchor', 'vase', 'bell', 'flag', 'rose', 'gear', 'bulb', 'flask', 'antenna', 'stethoscope', 'prism', 'bearing', 'palette', 'frame', 'scale', 'receipt'];

test('catalog: 모든 분야에 괴수(종류는 8종 안, 이름·노래 있음)', () => {
  for (const f of CATALOG.fields) {
    assert.ok(f.guardian, `${f.id} 괴수 없음`);
    assert.ok(GUARDIANS.includes(f.guardian.kind), `${f.id} kind=${f.guardian.kind}`);
    assert.ok(f.guardian.name && f.guardian.song, `${f.id} 이름·노래`);
  }
});
test('catalog: 카탈로그에 놓인 모든 길에 보물(그림은 21종 안)', () => {
  const ids = CATALOG.fields.flatMap(f => (f.groups || []).flatMap(g => g.courses));
  for (const id of ids) {
    const r = CATALOG.courses[id]?.relic;
    assert.ok(r && r.name, `${id} 보물 없음`);
    assert.ok(GLYPHS.includes(r.glyph), `${id} glyph=${r.glyph}`);
  }
});
