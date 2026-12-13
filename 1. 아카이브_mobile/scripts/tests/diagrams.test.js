'use strict';
/* 움직이는 원리 도식(public/js/diagrams.js) — 도식이 엉뚱한 글에 붙지 않게 지키는 테스트.
   규칙: 도식은 글 번호(lesson id)로만 붙는다. 제목 낱말로 짐작해 붙이지 않는다. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const ctx = { Mob: {}, state: {}, el: () => null };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'public/js/diagrams.js'), 'utf8'), ctx);
const packDir = path.join(ROOT, 'public/js/diagrams');
if (fs.existsSync(packDir)) {
  for (const fn of fs.readdirSync(packDir).sort()) {
    if (fn.endsWith('.js')) vm.runInContext(fs.readFileSync(path.join(packDir, fn), 'utf8'), ctx);
  }
}
const M = ctx.Mob;

/* 과정 본문(course_db)의 모든 편 → 그 편이 속한 연재(deep_layers series) id */
function lessonIndex() {
  const ids = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, 'public/data/course_db'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/course_db', f), 'utf8'));
    for (const l of j.lessons || []) ids.add(l.id);
  }
  const seriesOf = {};
  for (const f of fs.readdirSync(path.join(ROOT, 'public/data/deep_layers'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/deep_layers', f), 'utf8'));
    for (const s of j.series || []) for (const id of s.items || []) seriesOf[id] = s.id;
  }
  return { ids, seriesOf };
}

test('도식 목록: 키 = 글 번호, 그 글이 실제로 있고, course는 그 글이 속한 과정', () => {
  const { ids, seriesOf } = lessonIndex();
  const keys = Object.keys(M._DIAGRAMS);
  assert.ok(keys.length > 0);
  for (const k of keys) {
    const d = M._DIAGRAMS[k];
    assert.strictEqual(d.id, k, `${k}: id와 키가 다름`);
    assert.ok(ids.has(k), `${k}: course_db에 없는 글 번호`);
    assert.strictEqual(d.course, seriesOf[k], `${k}: course(${d.course})가 실제 과정(${seriesOf[k]})과 다름`);
    assert.ok(Array.isArray(d.modes) && d.modes.length >= 1 && d.modes.every(m => m.id && m.label && m.caption), `${k}: modes`);
  }
});

test('찾기: 배달 카드(item_id)·저장한 글(feedData.item_id)·백과사전(id)으로 찾는다', () => {
  assert.strictEqual(M._diagramFind({ id: '2026-12-08::daily_knowledge', item_id: 'HM_002' })?.id, 'HM_002');
  assert.strictEqual(M._diagramFind({ id: 'x1', feedData: { item_id: 'HM_003' } })?.id, 'HM_003');
  assert.strictEqual(M._diagramFind({ id: 'HM_001', title: '전자레인지' })?.id, 'HM_001');
  assert.strictEqual(M._diagramFind('HM_001')?.id, 'HM_001');
});

test('찾기: 제목 낱말만 같은 다른 글에는 붙지 않는다', () => {
  assert.strictEqual(M._diagramFind({ id: 'q', item_id: 'XX_009', title: '냉장고 — 김치냉장고는 왜 따로 있을까?' }), null);
  assert.strictEqual(M._diagramFind({ title: '인덕션 레인지의 역사' }), null);
});

test('원화·시각 자료 목록(_VISUALS): 키 = 글 번호, course 일치, 실제 이미지 파일 존재', () => {
  const { ids, seriesOf } = lessonIndex();
  const keys = Object.keys(M._VISUALS || {});
  assert.ok(keys.length >= 35, '퍼블릭 도메인 명화·역사 자료 35점 이상 등록');
  for (const k of keys) {
    const v = M._VISUALS[k];
    assert.strictEqual(v.id, k, `${k}: visual id 불일치`);
    assert.ok(ids.has(k), `${k}: course_db에 없는 글 번호`);
    assert.strictEqual(v.course, seriesOf[k], `${k}: visual course(${v.course}) != ${seriesOf[k]}`);
    const full = path.join(ROOT, 'public', v.img);
    assert.ok(fs.existsSync(full), `${k}: 이미지 파일 누락 (${v.img})`);
  }
});

/* ── 데이터 도식(12-13): 깊이 읽기 visual_aid.svg_code — 팩 도식이 없는 글에만 ── */
M._hmEsc = M._hmEsc || (s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
const SVG_OK = '<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="200" fill="#FAFAF8"/></svg>';

test('데이터 도식: 팩 도식이 없는 글이면 visual_aid.svg_code를 이미지로 보여 준다', () => {
  const html = M.diagramHTML({ id: 'ZZ_999', deep: { visual_aid: { title: '제목', labels: ['풀이 하나'], svg_code: SVG_OK } } });
  assert.ok(html.includes('dg-data-card'));
  assert.ok(html.includes('src="data:image/svg+xml;charset=utf-8,'));
  assert.ok(!html.includes('<svg'), 'SVG를 그대로 끼워 넣지 않고 data URL 이미지로');
  assert.ok(html.includes('그림 풀이 1가지'));
  const saved = M.diagramHTML({ feedData: { item_id: 'ZZ_999', deep: { visual_aid: { svg_code: SVG_OK } } } });
  assert.ok(saved.includes('dg-data-card'), '저장한 글(feedData.deep)도');
});

test('데이터 도식: 팩 도식이 있는 글은 팩이 우선 — 데이터 도식은 붙지 않는다', () => {
  const id = Object.keys(M._DIAGRAMS)[0];
  const html = M.diagramHTML({ id, deep: { visual_aid: { svg_code: SVG_OK } } });
  assert.ok(html.includes(`data-dg-id="${id}"`));
  assert.ok(!html.includes('dg-data-card'));
});

test('데이터 도식: svg가 아닌 것·끝이 잘린 것은 그리지 않는다', () => {
  for (const bad of ['<div>x</div>', '<svg viewBox="0 0 360 200">', 'javascript:alert(1)', '']) {
    assert.strictEqual(M.diagramHTML({ id: 'ZZ_998', deep: { visual_aid: { svg_code: bad } } }), '', bad);
  }
});

test('데이터 도식: 앱 데이터의 svg_code는 모두 그릴 수 있다', () => {
  let n = 0;
  for (const f of fs.readdirSync(path.join(ROOT, 'public/data/deep_layers'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/deep_layers', f), 'utf8'));
    for (const [id, d] of Object.entries(j.deep || {})) {
      if (!d.visual_aid?.svg_code) continue;
      n++;
      assert.ok(M.dataVisualHTML({ id, deep: d }).includes('dg-data-card'), id);
    }
  }
  assert.ok(n > 0);
});
