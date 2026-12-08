'use strict';
const test = require('node:test');
const assert = require('node:assert');
const C = require('../../public/lib/claudeBatch');

test('buildParams: Haiku 5.5, 생각 끔, 구조화 출력, 샘플링 파라미터 없음', () => {
  const p = C.buildParams({ system: 's', user: 'u', schema: { type: 'object' } });
  assert.strictEqual(p.model, 'claude-haiku-5-5');
  assert.deepStrictEqual(p.thinking, { type: 'disabled' });
  assert.deepStrictEqual(p.output_config, { format: { type: 'json_schema', schema: { type: 'object' } } });
  assert.deepStrictEqual(p.messages, [{ role: 'user', content: 'u' }]);
  for (const k of ['temperature', 'top_p', 'top_k']) assert.ok(!(k in p));
});

test('parseResultsJsonl: 성공·실패·잘림을 나눈다', () => {
  const lines = [
    { custom_id: 'a', result: { type: 'succeeded', message: { stop_reason: 'end_turn', content: [{ type: 'text', text: '{"x":1}' }], usage: { input_tokens: 10, output_tokens: 20 } } } },
    { custom_id: 'b', result: { type: 'errored', error: { type: 'invalid_request' } } },
    { custom_id: 'c', result: { type: 'succeeded', message: { stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"x"' }], usage: {} } } },
  ].map(o => JSON.stringify(o)).join('\n');
  const r = C.parseResultsJsonl(lines);
  assert.deepStrictEqual(r.map(x => [x.custom_id, x.ok]), [['a', true], ['b', false], ['c', false]]);
  assert.strictEqual(r[0].text, '{"x":1}');
  assert.strictEqual(r[0].usage.output_tokens, 20);
  assert.strictEqual(r[1].error, 'invalid_request');
});

test('costWon: Haiku 배치 입력·출력 백만 토큰씩 = 420원', () => {
  assert.strictEqual(C.costWon({ input_tokens: 1e6, output_tokens: 1e6 }, { batch: true }), 420);
  assert.strictEqual(C.costWon({ input_tokens: 1e6, output_tokens: 1e6 }), 840);
});

test('buildParams: adaptive=true면 생각을 켠다(Opus 5.5 지식 과정 생성용)', () => {
  const p = C.buildParams({ model: 'claude-opus-5-5', user: 'u', adaptive: true });
  assert.deepStrictEqual(p.thinking, { type: 'adaptive' });
});
