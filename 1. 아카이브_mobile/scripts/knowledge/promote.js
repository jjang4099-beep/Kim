#!/usr/bin/env node
'use strict';
/* ──────────────────────────────────────────────────────────────────────────
   대기실 초안(v2.1) → 앱 public/data 승격  (2026-12-13, Claude)

   쓰는 법 (1. 아카이브_mobile 폴더에서):
     npm run kb:promote -- "<대기실 폴더>"                       계획만 보여 줌(파일 안 바꿈)
     npm run kb:promote -- "<대기실 폴더>" --apply [--version 2026-12-13] [--out <승격본 폴더>]

   하는 일:
     1) 초안 검사(scripts/knowledge/v21.js) — 차단 항목이 하나라도 있으면 아무것도 쓰지 않는다
        (catalog.json에 연재가 없음, terms 3개 아님, fact_check 2건 미만, svg viewBox 틀림, 앱의 다른 글과 번호 겹침 …)
     2) 새 글: 본문 → course_db/*.json lessons, 깊이 읽기 → deep_layers/*.json deep, 순서 → 같은 파일 series.items
        visual_aid(svg_code)·fact_check·quick_choice·comparison_matrix·dilemma_brief·tradeoff_options·vote_prompt·quiz 등
        본문 필드가 아닌 것은 전부 깊이 읽기에 그대로 보존. terms는 {t, d}로 맞춰 넣는다.
     3) 이미 앱에 있는 글(같은 ID·같은 제목): 글은 건드리지 않고, 앱에 **빠진 필드만** 채운다(복구).
     4) 승격본: 초안 meta에 status·field_id·group_id·id_prefix·target_db_file·merged_version을 적어 --out 폴더에 저장
        (드라이브 99_merged_archive에 올리는 용도), drafts_ledger.json 장부에 merged로 기록.
   끝나면: npm run kb:check → npm test → npm run kb:index.  규칙: docs/knowledge/README.md
   ────────────────────────────────────────────────────────────────────────── */
const fs = require('fs');
const path = require('path');
const KB = require('./kb-check');
const V21 = require('./v21');

const ROOT = path.join(__dirname, '..', '..');
const DATA = path.join(ROOT, 'public', 'data');
const LEDGER = path.join(__dirname, 'drafts_ledger.json');
const FIELD_FILE_PREFIX = { art: 'art', economy: 'economy', science: 'science', mech: 'mech', elec: 'elec', history: 'hist' };

const natural = (a, b) => String(a).localeCompare(String(b), 'ko', { numeric: true });
const norm = s => String(s || '').replace(/\s+/g, '');
const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const writeJSON = (f, j) => fs.writeFileSync(f, JSON.stringify(j, null, 2));   // 기존 파일과 같은 모양(2칸, 끝 줄바꿈 없음)
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

/** 폴더 안 NN_ 접두 번호의 다음 값 (두 자리) */
function nextNN(dir, prefix = '') {
  const re = new RegExp(`^${prefix}(\\d+)_`);
  const nums = fs.readdirSync(dir).map(f => (re.exec(f) || [])[1]).filter(Boolean).map(Number);
  return String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, '0');
}

/** 초안 폴더 → [{file, json, meta, items}] (v2.1 JSON만) */
function loadDrafts(dir) {
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort(natural).map(file => {
    const json = readJSON(path.join(dir, file));
    const { meta, items } = V21.readDraft(json);
    return { file, json, meta, items };
  }).filter(d => String(d.meta.schema_version || '') === '2.1' && d.items.length);
}

/**
 * 계획 세우기 — 파일은 읽기만.
 * @returns {{blocking:string[], warnings:string[], plan:[{file,item,meta,kind,series,addKeys?}], targets}}
 */
function plan(drafts, db, checked) {
  const blocking = [], warnings = [], out = [];
  const knownIds = new Set([...checked.baseById.keys(), ...checked.deepById.keys()]);
  const seenDraft = new Map();
  drafts.forEach(d => d.items.forEach(it => knownIds.add(String(it.id))));

  for (const d of drafts) for (const item of d.items) {
    const id = String(item.id);
    if (seenDraft.has(id)) blocking.push(`${id} — 초안 ${seenDraft.get(id)} 와 ${d.file}에 같은 ID`);
    seenDraft.set(id, d.file);
    const v = V21.validateItem(item, d.meta, { catalog: db.catalog, knownIds });
    v.blocking.forEach(m => blocking.push(`${id} — ${m} (${d.file})`));
    v.warnings.forEach(m => warnings.push(`${id} — ${m}`));
    if (/^HI_/.test(id)) blocking.push(`${id} — 역사 HI_ 글은 knowledge_db로 가야 해서 이 스크립트가 아직 다루지 않음`);
    const base = checked.baseById.get(id);
    let kind = 'new';
    if (base) {
      if (norm(base.item.title) !== norm(item.title)) blocking.push(`${id} — 앱의 「${String(base.item.title).slice(0, 30)}」와 번호가 겹침 (${d.file})`);
      kind = 'restore';
    }
    out.push({ file: d.file, meta: d.meta, item, kind, series: v.series });
  }

  // 연재별 대상 파일
  const targets = new Map();
  const seriesFile = new Map(db.series.map(s => [s.id, s.file]));
  for (const p of out) {
    const sid = p.series.seriesId;
    if (targets.has(sid)) continue;
    const sr = checked.seriesById.get(sid);
    const baseFiles = (sr?.items || []).map(x => checked.baseById.get(x)).filter(b => b && b.pool === 'course_db.lessons').map(b => b.file);
    const common = baseFiles.sort((a, b) => baseFiles.filter(x => x === b).length - baseFiles.filter(x => x === a).length)[0];
    targets.set(sid, {
      seriesId: sid, fieldId: p.series.fieldId, groupId: p.series.groupId, lane: p.series.lane,
      title: p.meta.series_title || sid,
      deepFile: seriesFile.get(sid) || null, baseFile: common || null, isNewSeries: !seriesFile.has(sid),
    });
  }
  // 새 연재의 새 파일 이름 (series_id 기반)
  let deepNN = Number(nextNN(path.join(DATA, 'deep_layers')));
  const baseNN = {};
  for (const t of targets.values()) {
    if (!t.deepFile) t.deepFile = `deep_layers/${String(deepNN++).padStart(2, '0')}_${t.seriesId}.json`;
    if (!t.baseFile) {
      const pre = FIELD_FILE_PREFIX[t.fieldId] || t.fieldId || 'misc';
      baseNN[pre] = baseNN[pre] || Number(nextNN(path.join(DATA, 'course_db'), `${pre}_`));
      t.baseFile = `course_db/${pre}_${String(baseNN[pre]++).padStart(2, '0')}_${t.seriesId}.json`;
    }
  }
  return { blocking, warnings, plan: out, targets };
}

/** 계획 실행 — 앱 파일 쓰기. 반환: 바꾼 내용 요약 */
function apply(p, checked, { version }) {
  const files = new Map();   // rel → json
  const load = (rel, init) => {
    if (!files.has(rel)) {
      const abs = path.join(DATA, rel);
      files.set(rel, fs.existsSync(abs) ? readJSON(abs) : init());
    }
    return files.get(rel);
  };
  const report = { added: [], restored: [], files: new Set() };

  // 새 글은 연재 안에서 (초안 파일 순서, order) 순서로
  const ordered = [...p.plan].sort((a, b) => natural(a.file, b.file) || (Number(a.item.order) || 0) - (Number(b.item.order) || 0));
  for (const x of ordered) {
    const t = p.targets.get(x.series.seriesId);
    const base = load(t.baseFile, () => ({ _comment: `${t.title} (${t.seriesId}) — ${version} 대기실 v2.1 승격`, lessons: [] }));
    const deepF = load(t.deepFile, () => ({ meta: { label: '', updated: version }, series: [], deep: {} }));
    let series = deepF.series.find(s => s.id === t.seriesId);
    if (!series) { series = { id: t.seriesId, lane: t.lane, title: t.title, items: [] }; deepF.series.push(series); }
    const id = x.item.id;

    if (x.kind === 'new') {
      base.lessons.push(V21.toBase(x.item, t.fieldId));
      deepF.deep[id] = V21.toDeep(x.item);
      if (!series.items.includes(id)) series.items.push(id);
      report.added.push(id);
    } else {
      // 복구: 글은 그대로, 빠진 필드만 — 본문은 기존 파일에서, 깊이 읽기는 기존 deep 파일에서 찾아 채운다
      const b0 = checked.baseById.get(id), d0 = checked.deepById.get(id);
      const addKeys = [];
      const bJson = load(b0.file.replace(/^course_db\//, 'course_db/'), () => null);
      const bItem = (bJson.lessons || []).find(l => l.id === id);
      const wantBase = V21.toBase(x.item, t.fieldId);
      for (const k of ['period', 'region', 'era']) if (wantBase[k] && !bItem[k]) { bItem[k] = wantBase[k]; addKeys.push(k); }
      if (addKeys.length) report.files.add(b0.file);
      const dRel = d0 ? d0.file : t.deepFile;
      const dJson = load(dRel, () => null);
      const dItem = dJson.deep[id] || (dJson.deep[id] = {});
      for (const [k, v] of Object.entries(V21.toDeep(x.item))) if (dItem[k] === undefined) { dItem[k] = v; addKeys.push(k); }
      if (addKeys.length) { report.files.add(dRel); report.restored.push({ id, keys: addKeys }); }
      x.addKeys = addKeys;
    }
    report.files.add(t.baseFile); report.files.add(t.deepFile);
  }
  // 깊이 읽기 파일 meta: 날짜·편 수
  for (const t of p.targets.values()) {
    const deepF = files.get(t.deepFile);
    if (!deepF) continue;
    deepF.meta = deepF.meta || {};
    deepF.meta.updated = version;
    const n = (deepF.series.find(s => s.id === t.seriesId)?.items || []).length;
    const fieldLabel = V21.FIELD_LABEL[t.fieldId] || '';
    if (!deepF.meta.label) deepF.meta.label = `깊이 읽기 + 연재 — ${fieldLabel} · ${t.title}(${n}편)`;
    else if (deepF.series.length === 1) deepF.meta.label = deepF.meta.label.replace(/\((\d+)편\)/, `(${n}편)`);
  }
  // 실제로 바뀐 파일만 쓰기
  for (const [rel, j] of files) {
    const abs = path.join(DATA, rel);
    const before = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
    const after = JSON.stringify(j, null, 2);
    if (before !== after) { writeJSON(abs, j); report.files.add(rel); } else report.files.delete(rel);
  }
  return report;
}

/** 승격본 — 초안 meta에 상태 필드를 적은 사본 */
function promotedCopies(drafts, p, { version }) {
  return drafts.map(d => {
    const rows = p.plan.filter(x => x.file === d.file);
    const uniq = arr => { const u = [...new Set(arr.filter(Boolean))]; return u.length === 1 ? u[0] : u; };
    const tg = rows.map(x => p.targets.get(x.series.seriesId));
    const meta = {
      ...d.meta,
      schema_version: '2.1',
      status: 'merged',
      field_id: uniq(rows.map(x => x.series.fieldId)),
      group_id: uniq(rows.map(x => x.series.groupId)),
      id_prefix: uniq(rows.map(x => (KB.splitId(x.item.id) || {}).prefix)),
      target_db_file: [...new Set(tg.flatMap(t => [t.baseFile, t.deepFile]))],
      merged_version: version,
    };
    const key = d.json.meta ? 'meta' : 'course_meta';
    const items = d.items.map(it => {
      const r = rows.find(x => x.item.id === it.id);
      return { ...it, merged_into: { series_id: r.series.seriesId, mode: r.kind === 'new' ? 'added' : 'restored', added_keys: r.addKeys || undefined } };
    });
    const listKey = Array.isArray(d.json.lessons) ? 'lessons' : 'items';
    return { file: d.file, json: { ...d.json, [key]: meta, [listKey]: items } };
  });
}

function main(argv) {
  const args = argv.slice(2);
  const dir = args.find(a => !a.startsWith('--') && !/^\d{4}-/.test(a) && args[args.indexOf(a) - 1] !== '--out' && args[args.indexOf(a) - 1] !== '--version');
  if (!dir || !fs.existsSync(dir)) { console.error('사용법: node scripts/knowledge/promote.js <대기실 폴더> [--apply] [--version 2026-12-13] [--out <폴더>]'); return 2; }
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : ''; };
  const version = opt('--version') || kstToday();
  const outDir = opt('--out') || path.join(dir, '_promoted');

  const db = KB.loadAll();
  const checked = KB.checkDB(db);
  if (checked.errors.length) { console.error(`앱 DB에 오류 ${checked.errors.length}건 — npm run kb:check 먼저`); return 1; }
  const drafts = loadDrafts(dir);
  const p = plan(drafts, db, checked);

  console.log(`초안 ${drafts.length}개 파일 · ${p.plan.length}편 — 새 글 ${p.plan.filter(x => x.kind === 'new').length} · 이미 있는 글(빠진 필드만 복구) ${p.plan.filter(x => x.kind === 'restore').length}`);
  for (const t of p.targets.values()) console.log(`  ${t.isNewSeries ? '[새 연재]' : '[연재]  '} ${t.seriesId} (${t.fieldId}/${t.groupId}) → ${t.baseFile} + ${t.deepFile}`);
  if (p.warnings.length) { console.log(`확인 필요 ${p.warnings.length}건`); p.warnings.slice(0, 20).forEach(w => console.log(`  · ${w}`)); }
  if (p.blocking.length) { console.log(`\n승격 차단 ${p.blocking.length}건 — 아무것도 쓰지 않음`); p.blocking.forEach(b => console.log(`  ✗ ${b}`)); return 1; }
  if (!args.includes('--apply')) { console.log('\n(계획만 — 실제로 넣으려면 --apply)'); return 0; }

  const r = apply(p, checked, { version });
  console.log(`\n반영: 새 글 ${r.added.length}편 · 복구 ${r.restored.length}편`);
  r.restored.forEach(x => console.log(`  복구 ${x.id}: ${x.keys.join(', ')}`));
  console.log(`바뀐 파일: ${[...r.files].sort().join(', ')}`);

  fs.mkdirSync(outDir, { recursive: true });
  for (const c of promotedCopies(drafts, p, { version })) fs.writeFileSync(path.join(outDir, c.file), JSON.stringify(c.json, null, 2) + '\n');
  console.log(`승격본(meta.status=merged) → ${outDir}`);

  let ledger = { entries: [] };
  try { ledger = readJSON(LEDGER); } catch { /* 새 장부 */ }
  ledger.entries = ledger.entries || [];
  for (const d of drafts) {
    const rows = p.plan.filter(x => x.file === d.file);
    const e = { file: d.file, ids: rows.map(x => x.item.id), status: 'merged', merged_in: version, date: version,
      note: `새 글 ${rows.filter(x => x.kind === 'new').length} · 복구 ${rows.filter(x => x.kind === 'restore').length}` };
    const i = ledger.entries.findIndex(x => x.file === d.file);
    if (i >= 0) ledger.entries[i] = { ...ledger.entries[i], ...e }; else ledger.entries.push(e);
  }
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n');
  console.log('장부 drafts_ledger.json 갱신 — 다음: npm run kb:check · npm test · npm run kb:index');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { plan, apply, promotedCopies, loadDrafts };
