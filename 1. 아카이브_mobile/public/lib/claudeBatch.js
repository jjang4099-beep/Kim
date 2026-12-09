/**
 * Claude Messages·Batches API 클라이언트(raw https — server.js callClaude와 같은 방식).
 * 매일 영어 라이브러리 생성(스크립트)과 자동 보충(서버)이 같이 쓴다. 테스트: scripts/tests/claude-batch.test.js
 * 요청 모양: claude-api 스킬 batches.md / structured outputs = output_config.format(json_schema).
 */
'use strict';
const https = require('https');

const HAIKU = 'claude-haiku-5-5';
/* 1달러 = 1,400원. 가격은 백만 토큰당 달러(claude-api 스킬 models.md). 배치는 절반 */
const PRICE = { 'claude-haiku-5-5': { in: 0.10, out: 0.50 }, 'claude-sonnet-5-5': { in: 2, out: 10 }, 'claude-opus-5-5': { in: 4, out: 20 } };
const WON_PER_USD = 1400;

/** 생성 요청 파라미터 — 생각(thinking)은 끈다(출력 토큰 절약), 샘플링 파라미터·prefill 없음 */
function buildParams({ model = HAIKU, system, user, schema, maxTokens = 16000, adaptive = false }) {
  /* 생각 끄기: Haiku 5.5는 'disabled', Sonnet 5.5는 'disabled'가 400이라 'between_tools'(claude-api 스킬 models.md).
     adaptive=true(지식 과정 생성 — Opus 5.5)면 생각을 켠다 */
  const thinking = adaptive ? { type: 'adaptive' } : /sonnet-5-5/.test(model) ? { type: 'between_tools' } : { type: 'disabled' };
  const p = { model, max_tokens: maxTokens, messages: [{ role: 'user', content: user }], thinking };
  if (system) p.system = system;
  if (schema) p.output_config = { format: { type: 'json_schema', schema } };
  return p;
}

function costWon(usage, { batch = false, model = HAIKU } = {}) {
  usage = usage || {};
  const pr = PRICE[model] || PRICE[HAIKU];
  const usd = ((usage.input_tokens || 0) * pr.in + (usage.output_tokens || 0) * pr.out) / 1e6;
  return Math.round(usd * WON_PER_USD * (batch ? 0.5 : 1) * 100) / 100;
}

function _textOf(message) {
  return (message?.content || []).find(b => b.type === 'text')?.text || '';
}

/** 배치 결과 JSONL → [{custom_id, ok, text, usage, error}] */
function parseResultsJsonl(text) {
  return String(text || '').split('\n').filter(l => l.trim()).map(line => {
    let r; try { r = JSON.parse(line); } catch { return { custom_id: null, ok: false, text: '', usage: null, error: 'JSON 줄 해석 실패' }; }
    const res = r.result || {};
    if (res.type === 'succeeded') {
      const m = res.message || {};
      const ok = m.stop_reason !== 'refusal' && m.stop_reason !== 'max_tokens';
      return { custom_id: r.custom_id, ok, text: _textOf(m), usage: m.usage || null, error: ok ? null : `stop_reason ${m.stop_reason}` };
    }
    return { custom_id: r.custom_id, ok: false, text: '', usage: null, error: res.error?.type || res.type || 'unknown' };
  });
}

function _request({ method = 'GET', path, body, url }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Promise.reject(new Error('ANTHROPIC_API_KEY 없음'));
  const target = url ? new URL(url) : null;
  const opts = {
    hostname: target ? target.hostname : 'api.anthropic.com',
    path: target ? target.pathname + target.search : path,
    method,
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', ...(body ? { 'Content-Type': 'application/json' } : {}) },
  };
  return new Promise((resolve, reject) => {
    const req = https.request(opts, res => {
      let raw = '';
      res.setEncoding('utf8');   // 한글이 청크 경계에서 깨지지 않게
      res.on('data', c => raw += c);
      res.on('end', () => resolve({ status: res.statusCode, raw }));
    });
    req.on('error', reject);
    req.setTimeout(600000, () => req.destroy(new Error('시간 초과')));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function _json(r) {
  let j; try { j = JSON.parse(r.raw); } catch { throw new Error(`응답 해석 실패(${r.status})`); }
  if (j.error) throw new Error(`${j.error.type}: ${String(j.error.message || '').slice(0, 200)}`);
  return j;
}

/** 직접 호출 — {ok, text, usage, error} */
async function sendMessage(params) {
  try {
    const m = _json(await _request({ method: 'POST', path: '/v1/messages', body: params }));
    const ok = m.stop_reason !== 'refusal' && m.stop_reason !== 'max_tokens';
    return { ok, text: _textOf(m), usage: m.usage || null, error: ok ? null : `stop_reason ${m.stop_reason}` };
  } catch (e) { return { ok: false, text: '', usage: null, error: e.message }; }
}

async function createBatch(requests) {
  return _json(await _request({ method: 'POST', path: '/v1/messages/batches', body: { requests } }));
}
async function getBatch(id) {
  return _json(await _request({ path: `/v1/messages/batches/${encodeURIComponent(id)}` }));
}
async function fetchResults(resultsUrl) {
  const r = await _request({ url: resultsUrl });
  if (r.status >= 400) throw new Error(`결과 받기 실패(${r.status})`);
  return parseResultsJsonl(r.raw);
}

module.exports = { HAIKU, buildParams, costWon, parseResultsJsonl, sendMessage, createBatch, getBatch, fetchResults };
