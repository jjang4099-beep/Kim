/* 수문장의 한 줄 물음(12-06) — 과정(시리즈)마다 '내 생각'을 묻는 물음이 있어야 한다 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', '..', 'public', 'data');
const catalog = JSON.parse(fs.readFileSync(path.join(DATA, 'course_db', 'catalog.json'), 'utf8'));
const seriesIds = fs.readdirSync(path.join(DATA, 'deep_layers')).filter(f => f.endsWith('.json'))
  .flatMap(f => (JSON.parse(fs.readFileSync(path.join(DATA, 'deep_layers', f), 'utf8')).series || []).map(s => s.id));

test('모든 과정에 물음이 있다(비어 있지 않음, 80자 이하, 물음표로 끝남)', () => {
  assert.ok(seriesIds.length >= 22);
  for (const id of seriesIds) {
    const ask = String(catalog.courses[id]?.ask || '');
    assert.ok(ask.length > 0, `${id}: 물음 없음`);
    assert.ok(ask.length <= 80, `${id}: ${ask.length}자`);
    assert.ok(ask.endsWith('?'), `${id}: 물음표로 끝나지 않음`);
  }
});
