#!/usr/bin/env node
/**
 * 지식 과정 생성 흐름 A안 — 설계: docs/superpowers/specs/2026-12-08-course-gen-design.md
 * 쓰기는 Opus 5.5(배치, 생각 adaptive), 검사는 다른 모델 Sonnet 5.5(배치). 규칙·검사·조립은 public/lib/courseGen.js.
 *
 *   node scripts/knowledge/build-course.js outline  <spec>   목차 10편(직접 호출) → out/<id>/outline.json
 *   node scripts/knowledge/build-course.js gen      <spec>   본문 배치 만들기
 *   node scripts/knowledge/build-course.js check    <spec>   검사 배치 만들기(gens.json 필요)
 *   node scripts/knowledge/build-course.js wait     <spec> gen|check   끝날 때까지 기다렸다가 거두기
 *   node scripts/knowledge/build-course.js collect  <spec> gen|check   거두기만
 *   node scripts/knowledge/build-course.js assemble <spec>   course_db·deep_layers 파일 쓰기(검사 끝난 것만)
 * <spec> = scripts/knowledge/specs/<id>.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
require('dotenv').config({ path: path.join(ROOT, '.env'), quiet: true });
const G = require(path.join(ROOT, 'public/lib/courseGen'));
const C = require(path.join(ROOT, 'public/lib/claudeBatch'));

const OPUS = 'claude-opus-5-5', SONNET = 'claude-sonnet-5-5';
const DATA = path.join(ROOT, 'public/data');
const [cmd, specArg, phase] = process.argv.slice(2);
const rd = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const wr = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const spec = rd(path.resolve(specArg || ''));
if (!spec) { console.error('spec 파일을 읽지 못했습니다:', specArg); process.exit(1); }
const OUT = path.join(__dirname, 'out', spec.id);
const F = { outline: path.join(OUT, 'outline.json'), gens: path.join(OUT, 'gens.json'), checked: path.join(OUT, 'checked.json'), cost: path.join(OUT, 'cost.json'), review: path.join(OUT, 'review.md') };
const batchFile = p => path.join(OUT, `${p}-batch.json`);

function addCost(label, won) {
  const c = rd(F.cost, {}); c[label] = Math.round(((c[label] || 0) + won) * 100) / 100; wr(F.cost, c);
}
const parse = t => { try { return JSON.parse(t); } catch { return null; } };

/* 이미 앱에 있는 편 제목 — 겹치는 원리·인물 피하기용 */
function existingTitles() {
  const dir = path.join(DATA, 'course_db'), out = [];
  for (const f of fs.readdirSync(dir)) {
    if (f === spec.courseFile) continue;
    for (const l of (rd(path.join(dir, f), {}).lessons || [])) if (l.title) out.push(l.title);
  }
  return out;
}
/* 견본 한 편 — 출근길의 공학 MC_003 */
function example() {
  const l = rd(path.join(DATA, 'course_db/mech_02_commute.json')).lessons.find(x => x.id === 'MC_003');
  const d = rd(path.join(DATA, 'deep_layers/30_life_commute.json')).deep.MC_003;
  const { id, field, ...lesson } = l;
  return JSON.stringify({ lesson, deep: d });
}
const outline = () => { const o = rd(F.outline); if (!o) throw new Error('outline.json 없음 — outline 먼저'); return o.entries; };

function genParams(entry, entries) {
  const neighbors = entries.filter(e => e !== entry).map(e => e.title);
  const { system, user } = G.lessonPrompt(spec, entry, { example: example(), neighbors });
  return C.buildParams({ model: OPUS, system, user, schema: G.lessonSchema(), maxTokens: 16000, adaptive: true });
}
function checkParams(gen, existing) {
  const { system, user } = G.checkPrompt(spec, gen, { existing });
  return C.buildParams({ model: SONNET, system, user, schema: G.checkSchema(), maxTokens: 12000 });
}

async function cmdOutline() {
  const { system, user } = G.outlinePrompt(spec, existingTitles());
  const r = await C.sendMessage(C.buildParams({ model: OPUS, system, user, schema: G.outlineSchema(), maxTokens: 12000, adaptive: true }));
  addCost('outline', C.costWon(r.usage, { model: OPUS }));
  const o = r.ok && parse(r.text);
  if (!o?.entries?.length) { console.error('목차 실패:', r.error || r.text.slice(0, 200)); process.exit(1); }
  wr(F.outline, o);
  o.entries.forEach((e, i) => console.log(`${i + 1}. ${e.title}  [${e.concept}] ${e.people || ''}`));
}

async function cmdBatch(p) {
  let requests;
  if (p === 'gen') {
    const entries = outline();
    requests = entries.map((e, i) => ({ custom_id: `g${i}`, params: genParams(e, entries) }));
  } else {
    const gens = rd(F.gens); if (!gens) throw new Error('gens.json 없음 — gen 먼저');
    const ex = existingTitles();
    requests = gens.map((g, i) => g && { custom_id: `c${i}`, params: checkParams(g, ex) }).filter(Boolean);
  }
  const b = await C.createBatch(requests);
  wr(batchFile(p), { id: b.id, count: requests.length, at: new Date().toISOString() });
  console.log(`${p} 배치 ${b.id} · ${requests.length}건`);
}

/* 본문 거두기 — 기계 검사에 걸린 편은 오류를 알려 주고 직접 다시 쓰게 한다(최대 2번) */
async function collectGen(results) {
  const entries = outline(), gens = new Array(entries.length).fill(null);
  const c0 = rd(F.cost, {}); delete c0.gen; delete c0["gen-retry"]; wr(F.cost, c0);   // 다시 거둘 때 두 번 더해지지 않게
  for (const r of results) {
    const i = Number(String(r.custom_id).slice(1));
    addCost('gen', C.costWon(r.usage, { model: OPUS, batch: true }));
    const g = r.ok && parse(r.text);
    if (g) gens[i] = g;
  }
  for (let i = 0; i < entries.length; i++) {
    let errs = gens[i] ? G.validateLesson(gens[i]).errors : ['결과 없음'];
    for (let t = 0; errs.length && t < 2; t++) {
      console.log(`↻ ${i + 1}편 다시 쓰기: ${errs.join(' / ')}`);
      const p = genParams(entries[i], entries);
      if (gens[i]) p.messages[0].content += `\n\n지난 원고(JSON)는 아래 문제로 반려됐다. 문제만 고쳐 다시 써라: ${errs.join(' / ')}\n${JSON.stringify(gens[i])}`;
      const r = await C.sendMessage(p);
      addCost('gen-retry', C.costWon(r.usage, { model: OPUS }));
      const g = r.ok && parse(r.text);
      if (g) { gens[i] = g; errs = G.validateLesson(g).errors; }
    }
    console.log(`${errs.length ? '✗' : '✓'} ${i + 1}. ${gens[i]?.lesson?.title || entries[i].title}${errs.length ? '  ' + errs.join(' / ') : ''}`);
  }
  wr(F.gens, gens);
}

/* 검사 거두기 — 고친 글을 얹고 다시 기계 검사, 의심 문장은 review.md로(Claude가 확인) */
function collectCheck(results) {
  const gens = rd(F.gens), checked = gens.map(g => g && JSON.parse(JSON.stringify(g)));
  const lines = [`# ${spec.title} 검사 결과`, ''];
  const c0 = rd(F.cost, {}); delete c0.check; wr(F.cost, c0);   // 다시 거둘 때 검사 비용이 두 번 더해지지 않게
  for (const r of results) {
    const i = Number(String(r.custom_id).slice(1));
    addCost('check', C.costWon(r.usage, { model: SONNET, batch: true }));
    const c = r.ok && parse(r.text);
    if (!c) { lines.push(`## ${i + 1}. 검사 실패: ${r.error}`, ''); continue; }
    const { gen: fixed } = G.applyFixes(checked[i], c.fixes);
    const errs = G.validateLesson(fixed).errors;
    checked[i] = errs.length ? checked[i] : fixed;   // 고친 글이 기계 검사에 걸리면 원래 글 유지(review에 남김)
    checked[i]._check = { verdict: c.verdict, issues: c.issues, doubtful: c.doubtful, fixedFields: c.fixes.map(f => f.field), fixRejected: errs };
    lines.push(`## ${i + 1}. ${checked[i].lesson.title} — ${c.verdict}`, ...c.issues.map(s => `- 문제: ${s}`), ...c.fixes.map(f => `- 고침: ${f.field}`), ...c.doubtful.map(s => `- 의심: ${s}`), ...errs.map(s => `- 고친 글 반려(원래 글 유지): ${s}`), '');
  }
  wr(F.checked, checked);
  fs.writeFileSync(F.review, lines.join('\n') + '\n');
  console.log(lines.filter(l => l.startsWith('## ') || l.startsWith('- 의심')).join('\n'));
}

async function cmdCollect(p, wait) {
  const b = rd(batchFile(p)); if (!b) throw new Error(`${p}-batch.json 없음`);
  let info = await C.getBatch(b.id);
  while (wait && info.processing_status !== 'ended') {
    const n = info.request_counts || {};
    console.log(`… ${p} ${n.processing || 0}건 처리 중 · 끝 ${n.succeeded || 0} · 오류 ${n.errored || 0}`);
    await sleep(60000); info = await C.getBatch(b.id);
  }
  if (info.processing_status !== 'ended') { console.log(`아직 처리 중(${info.processing_status})`); return; }
  const results = await C.fetchResults(info.results_url);
  if (p === 'gen') await collectGen(results); else collectCheck(results);
  console.log('비용(원):', JSON.stringify(rd(F.cost, {})));
}

function cmdAssemble() {
  const checked = rd(F.checked); if (!checked) throw new Error('checked.json 없음 — check 먼저');
  const bad = checked.map((g, i) => (!g || G.validateLesson(g).errors.length) ? i + 1 : 0).filter(Boolean);
  if (bad.length) throw new Error(`기계 검사에 걸린 편: ${bad.join(', ')} — 고친 뒤 조립`);
  const out = G.assemble(spec, checked.map(({ _check, ...g }) => g), new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }));
  wr(path.join(DATA, 'course_db', spec.courseFile), out.course);
  wr(path.join(DATA, 'deep_layers', spec.deepFile), out.deep);
  console.log(`✓ course_db/${spec.courseFile} · deep_layers/${spec.deepFile} (${out.course.lessons.length}편)`);
  console.log('catalog.json에 넣을 것:', JSON.stringify({ field: spec.field, group: spec.group, course: { [spec.id]: spec.catalog } }));
}

(async () => {
  try {
    if (cmd === 'outline') await cmdOutline();
    else if (cmd === 'gen' || cmd === 'check') await cmdBatch(cmd);
    else if (cmd === 'wait' || cmd === 'collect') await cmdCollect(phase, cmd === 'wait');
    else if (cmd === 'assemble') cmdAssemble();
    else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 12).join('\n'));
  } catch (e) { console.error('✗', e.message); process.exit(1); }
})();
