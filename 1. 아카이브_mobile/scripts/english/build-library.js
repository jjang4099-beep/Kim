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
/* 범위 — 12-08 확장(조합당 120편): batch·collect·qa에 --from 31 --to 120. 기본은 처음 쌓기의 1~30 */
const argNum = (name, d) => { const i = process.argv.indexOf(name); return i > 0 ? Number(process.argv[i + 1]) : d; };
const FROM = argNum('--from', 1), TO = argNum('--to', 30);
const numOf = id => Number(String(id).slice(-3));
/* 그 조합에서 이미 가르친 표현(새 편이 겹치지 않게) — 최근 것부터 최대 150개 */
const usedPhrases = c => { const f = path.join(DB_DIR, `${key(c)}.json`); return fs.existsSync(f) ? [...new Set(rd(f).items.flatMap(it => it.reading.expressions.map(x => x.phrase)))].slice(-150) : []; };

/* 커리큘럼 늘리기 — 있는 목록 뒤에 30개씩 이어 붙인다(이미 쓴 제목을 보여 줘서 겹치지 않게) */
async function curriculumExtend(to) {
  await pool(COMBOS.map(c => async () => {
    const f = path.join(OUT, 'curriculum', `${key(c)}.json`), cur = rd(f);
    let tries = 0;
    while (cur.entries.length < to && tries++ < 8) {
      const count = Math.min(30, to - cur.entries.length);
      const { system, user } = Lib.curriculumPrompt({ ...c, count, avoid: cur.entries.map(e => e.title) });
      const r = await C.sendMessage(C.buildParams({ system, user, schema: Lib.curriculumSchema(), maxTokens: 8000 }));
      spent += C.costWon(r.usage || {});
      if (!r.ok) { console.log(`✗ ${key(c)} ${r.error}`); continue; }
      const seen = new Set(cur.entries.map(e => e.title.toLowerCase()));
      const fresh = (JSON.parse(r.text).entries || []).filter(e => e.title && !seen.has(e.title.toLowerCase())).slice(0, count);
      cur.entries.push(...fresh);
      wr(f, cur);
    }
    console.log(`✓ ${key(c)} ${cur.entries.length}항목`);
  }), 4);
}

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

function itemParams(c, entry, avoidPhrases = []) {
  const { system, user } = Lib.itemPrompt({ ...c, entry, avoidPhrases });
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
    const avoid = FROM > 1 ? usedPhrases(c) : [];
    cur.entries.slice(FROM - 1, TO).forEach((e, i) => requests.push({ custom_id: idOf(c, FROM + i), params: itemParams(c, e, avoid) }));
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
  const resume = process.argv.includes('resume');
  for (const c of COMBOS) {
    const cur = rd(path.join(OUT, 'curriculum', `${key(c)}.json`));
    const dbFile = path.join(DB_DIR, `${key(c)}.json`);
    const kept = FROM > 1 && fs.existsSync(dbFile) ? rd(dbFile).items.filter(it => numOf(it.id) < FROM) : [];
    if (resume && fs.existsSync(dbFile) && rd(dbFile).items.some(it => numOf(it.id) >= FROM) && (FROM > 1 || rd(dbFile).items.length >= 20)) { console.log(`- ${key(c)} 이미 모음(${rd(dbFile).items.length}편)`); continue; }
    const n = Math.max(0, Math.min(TO, cur.entries.length) - FROM + 1), slots = new Array(n).fill(null), redo = [];
    for (let k = 0; k < n; k++) {
      const i = FROM - 1 + k;   /* i = 커리큘럼 자리, k = 이번 범위 안 자리 */
      const cid = idOf(c, i + 1), r = byId.get(cid);
      if (r) { spent += C.costWon(r.usage || {}, { batch: true }); if (r.ok) { const v = Lib.validateItem(r.text, { id: cid, ...c, entry: cur.entries[i] }); if (v.ok) slots[i] = v.item; } }
      if (!slots[i]) redo.push(i);
    }
    /* 떨어진 편은 4편씩 동시에 다시 만든다(한 편씩이면 조합당 10분이 넘게 걸렸다) */
    await pool(redo.map(i => async () => {
      const cid = idOf(c, i + 1), g = await generateOne(c, cur.entries[i], cid);
      if (g.item) slots[i] = g.item; else console.log(`✗ ${cid} ${g.error}`);
    }), 4);
    const fresh = slots.filter(Boolean);   /* slots는 커리큘럼 자리(i)로 채워져 순서가 유지된다 */
    const items = [...kept, ...fresh];
    wr(path.join(DB_DIR, `${key(c)}.json`), { topic: c.topic, level: c.level, items });
    console.log(`✓ ${key(c)} 새 ${fresh.length}/${n}편 · 모두 ${items.length}편`);
  }
}

/* ── 품질 검사 에이전트(설계 §14): 생성 Haiku → 검사 Sonnet 5.5, pass·fix·regen ── */
const QA = require(path.join(ROOT, 'public/lib/englishQA'));
const QA_MODEL = 'claude-sonnet-5-5';
const qaParams = item => { const { system, user } = QA.qaPrompt(item); return C.buildParams({ model: QA_MODEL, system, user, schema: QA.qaSchema(), maxTokens: 6000 }); };
const allItems = () => COMBOS.flatMap(c => (fs.existsSync(path.join(DB_DIR, `${key(c)}.json`)) ? rd(path.join(DB_DIR, `${key(c)}.json`)).items : []));
const stillWhole = it => it.reading.expressions.length >= 7 && it.reading.expressions.every(x => x.meaning && x.work && x.life && x.tip) && it.reading.paragraphs.every(p => p.ko);

async function qa() {
  const items = allItems().filter(it => numOf(it.id) >= FROM && numOf(it.id) <= Math.max(TO, FROM) && !it.qa);
  const b = await C.createBatch(items.map(it => ({ custom_id: it.id, params: qaParams(it) })));
  wr(path.join(OUT, 'qa-batch.json'), { id: b.id, count: items.length, createdAt: new Date().toISOString() });
  console.log(`검사 배치 제출 ${b.id} — ${items.length}편, 상태 ${b.processing_status}`);
}

async function qaCollect() {
  const { id } = rd(path.join(OUT, 'qa-batch.json'));
  const b = await C.getBatch(id);
  if (b.processing_status !== 'ended') { console.log(`아직 검사 중: ${JSON.stringify(b.request_counts)}`); return false; }
  const byId = new Map((await C.fetchResults(b.results_url)).map(r => [r.custom_id, r]));
  const report = { at: new Date().toISOString(), combos: {}, issues: {}, fixed: [], regen: [], failed: [] };
  for (const c of COMBOS) {
    const f = path.join(DB_DIR, `${key(c)}.json`); if (!fs.existsSync(f)) continue;
    const cur = rd(path.join(OUT, 'curriculum', `${key(c)}.json`));
    const db = rd(f), stat = report.combos[key(c)] = { pass: 0, fix: 0, regen: 0, kept: 0 };
    const out = [];
    for (const it of db.items) {
      const r = byId.get(it.id);
      if (!r) { out.push(it); continue; }   /* 이번 검사 배치에 없던 편(앞서 검사한 것)은 그대로 */
      spent += C.costWon(r.usage || {}, { batch: true, model: QA_MODEL });
      const v = r?.ok ? QA.parseVerdict(r.text) : null;
      if (!v) { stat.kept++; report.failed.push(it.id); out.push(it); continue; }
      v.issues.forEach(s => { const k = String(s).slice(0, 40); report.issues[k] = (report.issues[k] || 0) + 1; });
      if (v.verdict === 'pass') { stat.pass++; out.push(it); continue; }
      if (v.verdict === 'fix') {
        const fx = QA.applyFixes(it, v.fixes);
        if (stillWhole(fx.item)) { stat.fix++; report.fixed.push({ id: it.id, applied: fx.applied, skipped: fx.skipped }); out.push({ ...fx.item, qa: 'fixed' }); }
        else { stat.kept++; out.push(it); }
        continue;
      }
      /* regen — 그 편만 다시 만들고(최대 1회) 한 번 더 검사해 fix까지 반영 */
      const n = Number(it.id.slice(-3)), entry = cur.entries[n - 1];
      const g = entry ? await generateOne(c, entry, it.id) : { error: '커리큘럼 없음' };
      if (!g.item) { stat.kept++; report.regen.push({ id: it.id, ok: false, why: g.error }); out.push(it); continue; }
      const r2 = await C.sendMessage(qaParams(g.item)); spent += C.costWon(r2.usage || {}, { model: QA_MODEL });
      const v2 = r2.ok ? QA.parseVerdict(r2.text) : null;
      let fresh = g.item;
      if (v2?.verdict === 'fix') { const fx2 = QA.applyFixes(fresh, v2.fixes); if (stillWhole(fx2.item)) fresh = fx2.item; }
      stat.regen++; report.regen.push({ id: it.id, ok: true, second: v2?.verdict || 'unknown' });
      out.push({ ...fresh, qa: 'regenerated' });
    }
    wr(f, { ...db, items: out });
    console.log(`✓ ${key(c)} 통과 ${stat.pass} · 고침 ${stat.fix} · 다시 만듦 ${stat.regen} · 그대로 ${stat.kept}`);
  }
  report.topIssues = Object.entries(report.issues).sort((a, b) => b[1] - a[1]).slice(0, 15);
  wr(path.join(OUT, 'qa-report.json'), report);
  console.log('자주 걸린 문제:', report.topIssues.slice(0, 8).map(([k, n]) => `${k}(${n})`).join(' / '));
  return true;
}

/* 배치가 끝날 때까지 1분마다 확인 후 이어서 실행 — kind: gen(생성→collect) | qa(검사→qa-collect) */
async function waitFor(kind) {
  const file = path.join(OUT, kind === 'qa' ? 'qa-batch.json' : 'batch.json');
  for (let i = 0; i < 24 * 60; i++) {
    const b = await C.getBatch(rd(file).id);
    if (b.processing_status === 'ended') { console.log(`배치 끝: ${JSON.stringify(b.request_counts)}`); return kind === 'qa' ? qaCollect() : collect(); }
    if (i % 5 === 0) console.log(`진행 중 ${new Date().toLocaleTimeString()} ${JSON.stringify(b.request_counts)}`);
    await new Promise(r => setTimeout(r, 60000));
  }
}

(async () => {
  const [cmd, arg] = process.argv.slice(2);
  const countArg = process.argv.indexOf('--count');
  const count = countArg > 0 ? Number(process.argv[countArg + 1]) : 30;
  if (!process.env.ANTHROPIC_API_KEY) { console.error('ANTHROPIC_API_KEY가 .env에 없어요'); process.exit(1); }
  if (cmd === 'curriculum') await curriculum(count);
  else if (cmd === 'curriculum-extend') await curriculumExtend(TO);
  else if (cmd === 'sample') await sample();
  else if (cmd === 'batch') await batch();
  else if (cmd === 'collect') await collect();
  else if (cmd === 'qa') await qa();
  else if (cmd === 'qa-collect') await qaCollect();
  else if (cmd === 'wait') await waitFor(arg);
  else { console.log('사용법: curriculum | sample | batch | collect | qa | qa-collect | wait gen|qa'); process.exit(1); }
  console.log(`비용(추정): 약 ${Math.round(spent * 10) / 10}원`);
})().catch(e => { console.error(e.message); process.exit(1); });
