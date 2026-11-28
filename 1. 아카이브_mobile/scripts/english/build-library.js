#!/usr/bin/env node
/**
 * 매일 영어 라이브러리 만들기(로컬, Haiku 5.5). 계획: docs/superpowers/plans/2026-11-28-english-daily-step1.md Task 3
 *   node scripts/english/build-library.js curriculum [--count 30]   조합별 커리큘럼(직접 호출)
 *   node scripts/english/build-library.js sample                   조합마다 1편(직접 호출) → out/sample/
 *   node scripts/english/build-library.js batch                    커리큘럼 전체를 배치 제출
 *   node scripts/english/build-library.js collect                  배치 결과 → public/data/english_db/
 * 키는 프로젝트 루트 .env에서 읽고 출력하지 않는다. 비용은 매 단계 끝에 원화로 찍는다.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
require('dotenv').config({ path: path.join(ROOT, '.env'), quiet: true });
const Lib = require(path.join(ROOT, 'public/lib/englishLibrary'));
const C = require(path.join(ROOT, 'public/lib/claudeBatch'));

const OUT = path.join(__dirname, 'out');
const DB_DIR = path.join(ROOT, 'public/data/english_db');
const OPEN = Object.keys(Lib.TOPICS).filter(t => Lib.TOPICS[t].open);
const COMBOS = OPEN.flatMap(topic => Object.keys(Lib.LEVELS).map(level => ({ topic, level })));
const key = c => `${c.topic}-${c.level.toLowerCase()}`;
const idOf = (c, n) => `en-${key(c)}-${String(n).padStart(3, '0')}`;
const mk = d => fs.mkdirSync(d, { recursive: true });
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const wr = (f, o) => { mk(path.dirname(f)); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
let spent = 0;

async function pool(tasks, n = 3) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < tasks.length) { const k = i++; out[k] = await tasks[k](); } }));
  return out;
}

async function curriculum(count) {
  await pool(COMBOS.map(c => async () => {
    const { system, user } = Lib.curriculumPrompt({ ...c, count });
    const r = await C.sendMessage(C.buildParams({ system, user, schema: Lib.curriculumSchema(), maxTokens: 8000 }));
    spent += C.costWon(r.usage || {});
    if (!r.ok) { console.log(`✗ ${key(c)} ${r.error}`); return; }
    const entries = (JSON.parse(r.text).entries || []).slice(0, count);
    const dup = entries.length - new Set(entries.map(e => e.title.toLowerCase())).size;
    wr(path.join(OUT, 'curriculum', `${key(c)}.json`), { ...c, entries });
    console.log(`✓ ${key(c)} ${entries.length}항목${dup ? ` (제목 중복 ${dup})` : ''}`);
  }));
}

function itemParams(c, entry) {
  const { system, user } = Lib.itemPrompt({ ...c, entry });
  return C.buildParams({ system, user, schema: Lib.itemSchema(), maxTokens: 16000 });
}

async function generateOne(c, entry, id, tries = 2) {
  let last = [];
  for (let t = 0; t < tries; t++) {
    const r = await C.sendMessage(itemParams(c, entry));
    spent += C.costWon(r.usage || {});
    if (!r.ok) { last = [r.error]; continue; }
    const v = Lib.validateItem(r.text, { id, ...c, entry });
    if (v.ok) return { item: v.item, usage: r.usage };
    last = v.errors;
    wr(path.join(OUT, 'failed', `${id}-${t}.json`), { errors: v.errors, raw: r.text });
  }
  return { error: last.join(', ') };
}

async function sample() {
  await pool(COMBOS.map(c => async () => {
    const cur = rd(path.join(OUT, 'curriculum', `${key(c)}.json`));
    const id = idOf(c, 1);
    if (fs.existsSync(path.join(OUT, 'sample', `${id}.json`))) { console.log(`- ${id} 이미 있음`); return; }
    const r = await generateOne(c, cur.entries[0], id);
    if (r.error) { console.log(`✗ ${id} ${r.error}`); return; }
    wr(path.join(OUT, 'sample', `${id}.json`), r.item);
    console.log(`✓ ${id} ${r.item.reading.words}단어 · 출력 ${r.usage?.output_tokens}토큰 · "${r.item.title}"`);
  }));
}

async function batch() {
  const requests = [];
  for (const c of COMBOS) {
    const cur = rd(path.join(OUT, 'curriculum', `${key(c)}.json`));
    cur.entries.forEach((e, i) => requests.push({ custom_id: idOf(c, i + 1), params: itemParams(c, e) }));
  }
  const b = await C.createBatch(requests);
  wr(path.join(OUT, 'batch.json'), { id: b.id, count: requests.length, createdAt: new Date().toISOString() });
  console.log(`배치 제출 ${b.id} — ${requests.length}편, 상태 ${b.processing_status}`);
}

async function collect() {
  const { id } = rd(path.join(OUT, 'batch.json'));
  const b = await C.getBatch(id);
  if (b.processing_status !== 'ended') { console.log(`아직 진행 중: ${JSON.stringify(b.request_counts)}`); return; }
  const results = await C.fetchResults(b.results_url);
  const byId = new Map(results.map(r => [r.custom_id, r]));
  for (const c of COMBOS) {
    const cur = rd(path.join(OUT, 'curriculum', `${key(c)}.json`));
    const items = [];
    for (let i = 0; i < cur.entries.length; i++) {
      const cid = idOf(c, i + 1), r = byId.get(cid), entry = cur.entries[i];
      let item = null;
      if (r) { spent += C.costWon(r.usage || {}, { batch: true }); if (r.ok) { const v = Lib.validateItem(r.text, { id: cid, ...c, entry }); if (v.ok) item = v.item; } }
      if (!item) { const g = await generateOne(c, entry, cid); if (g.item) item = g.item; else console.log(`✗ ${cid} ${g.error}`); }
      if (item) items.push(item);
    }
    wr(path.join(DB_DIR, `${key(c)}.json`), { topic: c.topic, level: c.level, items });
    console.log(`✓ ${key(c)} ${items.length}/${cur.entries.length}편`);
  }
}

(async () => {
  const [cmd] = process.argv.slice(2);
  const countArg = process.argv.indexOf('--count');
  const count = countArg > 0 ? Number(process.argv[countArg + 1]) : 30;
  if (!process.env.ANTHROPIC_API_KEY) { console.error('ANTHROPIC_API_KEY가 .env에 없어요'); process.exit(1); }
  if (cmd === 'curriculum') await curriculum(count);
  else if (cmd === 'sample') await sample();
  else if (cmd === 'batch') await batch();
  else if (cmd === 'collect') await collect();
  else { console.log('사용법: curriculum | sample | batch | collect'); process.exit(1); }
  console.log(`비용(추정): 약 ${Math.round(spent * 10) / 10}원`);
})().catch(e => { console.error(e.message); process.exit(1); });
