#!/usr/bin/env node
'use strict';
/* ──────────────────────────────────────────────────────────────────────────
   지식DB 검사기 + 현황표 생성기  (2026-12-13, Claude)

   왜: 드라이브 대기실에 초안이 계속 쌓이는데 "이거 반영된 거야? 이 ID 써도 돼?"를
       사람이 눈으로 확인하고 있었다. 앱에 실제로 들어간 데이터(public/data)를 기준으로
       기계가 답하게 한다.

   쓰는 법 (1. 아카이브_mobile 폴더에서):
     npm run kb:check                    앱 DB 검사 — 오류가 있으면 종료 코드 1
     npm run kb:index                    검사 + 현황표 2개를 docs/knowledge/ 에 다시 씀
     node scripts/knowledge/kb-check.js --drafts <폴더>
                                         대기실 초안(JSON / ```json 블록이 든 .md·.txt) 검사:
                                         이미 반영됐는지, ID가 겹치는지, 접두어가 등록됐는지

   규칙의 원본: docs/knowledge/README.md
   ────────────────────────────────────────────────────────────────────────── */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const DATA = path.join(ROOT, 'public', 'data');
const DOCS = path.join(ROOT, 'docs', 'knowledge');
const REGISTRY = path.join(__dirname, 'id_registry.json');
const { normalizeTerm } = require('../../public/lib/deepLayer');
const V21 = require('./v21');
const LEDGER = path.join(__dirname, 'drafts_ledger.json');

const DRAFT_STATUSES = ['draft', 'reviewed', 'approved', 'merged', 'rejected'];

/* ── 읽기 ─────────────────────────────────────────────────────────────── */
function readJsonFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
    const file = path.join(dir, f);
    try { out.push({ file: path.relative(DATA, file), json: JSON.parse(fs.readFileSync(file, 'utf8')) }); }
    catch (e) { out.push({ file: path.relative(DATA, file), error: e.message }); }
  }
  return out;
}

/** ID 하나를 접두어·번호로 — HI_499 → {prefix:'HI', n:499, width:3}, en-business-b1-001 → {prefix:'en-business-b1', …} */
function splitId(id) {
  const m = /^(.*?)[_-]?(\d+)$/.exec(String(id || ''));
  if (!m || !m[1]) return null;
  return { prefix: m[1], n: Number(m[2]), width: m[2].length, sep: String(id).slice(m[1].length, String(id).length - m[2].length) };
}

/**
 * 앱 데이터 전체를 한 덩어리로 — server.js 로더(loadDeepLayers / loadCourseDB / KnowledgeDB / WorkDB)와 같은 자리를 본다.
 * base   = 본문 항목(역사 사실·과정 본문·고전·고사성어·인사이트·영어…) — 이 ID들이 '쓰인 ID'
 * deep   = 깊이 읽기(deep_layers) — base 항목에 같은 ID로 겹쳐 얹힌다
 * series = 연재(=과정) — items가 base ID를 순서대로 가리킨다
 */
function loadAll(dataDir = DATA) {
  const db = { parseErrors: [], base: [], deep: [], series: [], catalog: null, files: {} };
  const pushBase = (pool, file, it) => { if (it && typeof it === 'object' && it.id) db.base.push({ pool, file, id: String(it.id), item: it }); };

  for (const { file, json, error } of readJsonFiles(path.join(dataDir, 'knowledge_db'))) {
    if (error) { db.parseErrors.push({ file, error }); continue; }
    for (const [k, v] of Object.entries(json)) if (Array.isArray(v)) v.forEach(it => pushBase(`knowledge_db.${k}`, file, it));
  }
  for (const { file, json, error } of readJsonFiles(path.join(dataDir, 'course_db'))) {
    if (error) { db.parseErrors.push({ file, error }); continue; }
    if (Array.isArray(json.lessons)) json.lessons.forEach(it => pushBase('course_db.lessons', file, it));
    if (Array.isArray(json.fields)) db.catalog = { file, fields: json.fields, courses: json.courses || {} };
  }
  for (const { file, json, error } of readJsonFiles(path.join(dataDir, 'deep_layers'))) {
    if (error) { db.parseErrors.push({ file, error }); continue; }
    for (const [id, d] of Object.entries(json.deep || {})) db.deep.push({ file, id, item: d });
    (json.series || []).forEach(s => db.series.push({ file, ...s }));
  }
  for (const { file, json, error } of readJsonFiles(path.join(dataDir, 'work_db'))) {
    if (error) { db.parseErrors.push({ file, error }); continue; }
    for (const [k, v] of Object.entries(json)) if (Array.isArray(v)) v.forEach(it => pushBase(`work_db.${k}`, file, it));
  }
  for (const { file, json, error } of readJsonFiles(path.join(dataDir, 'english_db'))) {
    if (error) { db.parseErrors.push({ file, error }); continue; }
    (json.items || []).forEach(it => pushBase('english_db.items', file, it));
  }
  return db;
}

function loadRegistry(file = REGISTRY) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return { reserved: [] }; }
}

/* ── 검사 ─────────────────────────────────────────────────────────────── */
/** 앱 DB 검사 — { errors:[{code,msg}], warnings:[{code,msg}] } */
function checkDB(db) {
  const errors = [], warnings = [];
  const E = (code, msg) => errors.push({ code, msg });
  const W = (code, msg) => warnings.push({ code, msg });

  db.parseErrors.forEach(p => E('PARSE', `${p.file} — JSON을 읽지 못함: ${p.error}`));

  // 1) base ID 중복 — 서버는 ID로 찾으므로 겹치면 한쪽이 가려진다
  const baseById = new Map();
  for (const b of db.base) {
    if (baseById.has(b.id)) {
      const a = baseById.get(b.id);
      E('DUP_ID', `${b.id} — ${a.file}(${a.pool}) 와 ${b.file}(${b.pool}) 에 같은 ID`);
    } else baseById.set(b.id, b);
  }
  // 2) 깊이 읽기 ID 중복 — loadDeepLayers의 Object.assign은 뒤 파일이 앞 파일을 말없이 덮는다
  const deepById = new Map();
  for (const d of db.deep) {
    if (deepById.has(d.id)) E('DUP_DEEP', `${d.id} — 깊이 읽기가 ${deepById.get(d.id).file} 와 ${d.file} 에 둘 다 있음(뒤 파일이 덮음)`);
    deepById.set(d.id, d);
  }
  // 3) 깊이 읽기만 있고 본문이 없는 것
  for (const d of deepById.values()) if (!baseById.has(d.id)) W('ORPHAN_DEEP', `${d.id} — 깊이 읽기(${d.file})는 있는데 본문 항목이 없음`);

  // 4) 깊이 읽기 형식 — terms는 3개. {t,d}·{term,easy} 둘 다 받는다(server.js가 lib/deepLayer.js로 {t,d}로 바꿔 읽음)
  for (const d of deepById.values()) {
    const t = d.item.terms;
    if (t === undefined) continue;
    if (!Array.isArray(t)) { E('TERMS_SHAPE', `${d.id} — terms가 배열이 아님`); continue; }
    if (t.some(x => !normalizeTerm(x))) E('TERMS_SHAPE', `${d.id} — terms 항목은 {t, d} 또는 {term, easy}여야 함 (${d.file})`);
    else if (t.length !== 3) W('TERMS_COUNT', `${d.id} — terms ${t.length}개(표준 3개)`);
    const va = d.item.visual_aid;
    if (va && va.svg_code) V21.checkSvg(va.svg_code).forEach(m => E('SVG', `${d.id} — ${m} (${d.file})`));
  }
  // 5) 연재
  const seriesById = new Map();
  for (const s of db.series) {
    if (!s.id) { E('SERIES_ID', `${s.file} — id 없는 연재`); continue; }
    if (seriesById.has(s.id)) E('DUP_SERIES', `${s.id} — 연재가 ${seriesById.get(s.id).file} 와 ${s.file} 에 둘 다 있음`);
    seriesById.set(s.id, s);
    const items = Array.isArray(s.items) ? s.items : [];
    if (!items.length) W('EMPTY_SERIES', `${s.id} — 연재에 편이 없음 (${s.file})`);
    const missing = items.filter(id => !baseById.has(id));
    if (missing.length) E('SERIES_MISSING', `${s.id} — 본문이 없는 편 ${missing.length}개: ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ' …' : ''}`);
    const seen = new Set();
    items.forEach(id => { if (seen.has(id)) W('SERIES_REPEAT', `${s.id} — ${id}가 두 번 들어감`); seen.add(id); });
  }
  // 6) 선행·관련 ID
  const known = id => baseById.has(id) || deepById.has(id);
  const links = [...db.base.map(b => ({ id: b.id, it: b.item, file: b.file })), ...[...deepById.values()].map(d => ({ id: d.id, it: d.item, file: d.file }))];
  for (const { id, it, file } of links) {
    for (const key of ['prereq_ids', 'related_ids']) {
      const arr = it[key];
      if (arr === undefined) continue;
      if (!Array.isArray(arr)) { E('LINK_SHAPE', `${id}.${key}가 배열이 아님 (${file})`); continue; }
      arr.filter(x => !known(x)).forEach(x => E('BROKEN_LINK', `${id}.${key} → ${x} 없는 ID (${file})`));
    }
  }
  // 7) 분류표(catalog)
  if (!db.catalog) E('NO_CATALOG', 'course_db/catalog.json을 찾지 못함');
  else {
    const placed = new Map();
    for (const f of db.catalog.fields) for (const g of f.groups || []) for (const c of g.courses || []) {
      if (placed.has(c)) E('CATALOG_DUP', `${c} — 분류표 두 곳(${placed.get(c)}, ${f.id}/${g.id})에 있음`);
      placed.set(c, `${f.id}/${g.id}`);
      if (!seriesById.has(c)) W('CATALOG_NO_SERIES', `${c} — 분류표(${f.id}/${g.id})에는 있는데 연재(deep_layers series)가 없음 → 지도에 안 나옴`);
      if (!db.catalog.courses[c]) W('CATALOG_NO_META', `${c} — 분류표 courses에 설명(desc·ask·relic)이 없음`);
    }
    for (const s of seriesById.values()) if (!placed.has(s.id)) W('SERIES_UNPLACED', `${s.id} — 분류표에 없음(lane '${s.lane}' 갈래 끝에 자동으로 붙음)`);
  }
  // 8) 과정 본문 필수 필드
  for (const b of db.base.filter(x => x.pool === 'course_db.lessons')) {
    const miss = ['title', 'summary', 'behind_story', 'field'].filter(k => !String(b.item[k] || '').trim());
    if (miss.length) W('LESSON_FIELDS', `${b.id} — 비어 있는 필드: ${miss.join(', ')} (${b.file})`);
  }
  return { errors, warnings, baseById, deepById, seriesById };
}

/** 접두어별 사용 현황 + 다음 ID — 예약(id_registry.json)도 같이 */
function prefixStats(db, registry = { reserved: [] }) {
  const stats = new Map();
  for (const b of db.base) {
    const p = splitId(b.id);
    if (!p) continue;
    const s = stats.get(p.prefix) || { prefix: p.prefix, sep: p.sep, width: p.width, pools: new Set(), nums: [], files: new Set() };
    s.pools.add(b.pool); s.files.add(b.file); s.nums.push(p.n); s.width = Math.max(s.width, p.width);
    stats.set(p.prefix, s);
  }
  const rows = [...stats.values()].map(s => {
    const nums = [...new Set(s.nums)].sort((a, b) => a - b);
    const max = nums[nums.length - 1], min = nums[0];
    const gaps = max - min + 1 - nums.length;
    const fmt = n => `${s.prefix}${s.sep}${String(n).padStart(s.width, '0')}`;
    return { prefix: s.prefix, pools: [...s.pools].join(', '), count: s.nums.length, first: fmt(min), last: fmt(max), next: fmt(max + 1), gaps };
  }).sort((a, b) => a.prefix.localeCompare(b.prefix));
  const used = new Set(rows.map(r => r.prefix));
  const reserved = (registry.reserved || []).map(r => ({ ...r, clash: used.has(r.prefix) }));
  return { rows, reserved };
}

/* ── 연재별 인덱스 (중복방지표 대체 — docs/knowledge/index.json) ───────────── */
/** 화면 도식 팩(public/js/diagrams.js · diagrams/*.js)에 붙은 글 번호들 */
function diagramIds(rootDir = ROOT) {
  const ids = new Set();
  const js = path.join(rootDir, 'public', 'js');
  const files = [path.join(js, 'diagrams.js')];
  const packDir = path.join(js, 'diagrams');
  if (fs.existsSync(packDir)) fs.readdirSync(packDir).filter(f => f.endsWith('.js')).forEach(f => files.push(path.join(packDir, f)));
  for (const f of files) {
    if (!fs.existsSync(f)) continue;
    const re = /["']?([A-Z][A-Z0-9_]*_\d{3})["']?\s*:\s*\{/g;
    const txt = fs.readFileSync(f, 'utf8');
    let m;
    while ((m = re.exec(txt))) ids.add(m[1]);
  }
  return ids;
}

/**
 * 연재(과정)마다: series_id · 제목 · 분야/갈래 · 접두어 · 쓴 ID · 다음 ID · 편 수 · svg_code 있는 편 · 화면 도식 있는 편 · 파일.
 * 다음 ID는 그 연재가 마지막으로 쓴 접두어의 전체 최대 번호 + 1 (다른 연재와 접두어를 같이 써도 겹치지 않게).
 */
function seriesIndex(db, checked, stats, diagrams = new Set()) {
  const place = new Map();
  if (db.catalog) for (const f of db.catalog.fields) for (const g of f.groups || []) for (const c of g.courses || []) place.set(c, { field_id: f.id, group_id: g.id });
  const nextByPrefix = new Map(stats.rows.map(r => [r.prefix, r.next]));
  return [...checked.seriesById.values()].map(s => {
    const items = s.items || [];
    const prefixes = [...new Set(items.map(id => (splitId(id) || {}).prefix).filter(Boolean))];
    const last = (splitId(items[items.length - 1]) || {}).prefix;
    const baseFiles = [...new Set(items.map(id => checked.baseById.get(id)?.file).filter(Boolean))];
    return {
      series_id: s.id, title: s.title || '', lane: s.lane || '', ...(place.get(s.id) || { field_id: '', group_id: '' }),
      id_prefix: prefixes, used_ids: items, next_available_id: last ? nextByPrefix.get(last) || '' : '',
      episode_count: items.length,
      has_svg_count: items.filter(id => checked.deepById.get(id)?.item?.visual_aid?.svg_code).length,
      has_diagram_count: items.filter(id => diagrams.has(id)).length,
      base_files: baseFiles, deep_file: s.file,
    };
  });
}

/* ── 대기실 초안 검사 ──────────────────────────────────────────────────── */
/** 파일 내용에서 JSON 덩어리 꺼내기 — 순수 JSON, 또는 ```json … ``` 블록(구글 문서를 .md/.txt로 내보낸 경우) */
function extractJsonBlocks(text) {
  const t = String(text || '').replace(/^﻿/, '');
  try { return [JSON.parse(t)]; } catch { /* 블록에서 찾기 */ }
  const out = [];
  const re = /```(?:json)?\s*([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(t))) { try { out.push(JSON.parse(m[1])); } catch { /* 깨진 블록은 건너뜀 */ } }
  return out;
}

/** 초안 한 덩어리의 항목들 — {course_meta, items} 표준 + 예전 모양({lessons}, {deep}, 배열)도 받아 준다 */
function draftItems(block) {
  if (Array.isArray(block)) return block;
  if (Array.isArray(block.items)) return block.items;
  if (Array.isArray(block.lessons)) return block.lessons;
  for (const v of Object.values(block)) if (Array.isArray(v) && v.length && v[0] && v[0].id) return v;
  if (block.deep && typeof block.deep === 'object') return Object.entries(block.deep).map(([id, d]) => ({ id, ...d }));
  return [];
}

/**
 * 초안 파일 하나 판정.
 * 상태(state): new = 새 ID만 · merged = 모든 ID가 앱에 이미 있고 제목도 같음 · partial = 일부만 반영 ·
 *             collision = 앱에 같은 ID가 다른 제목으로 있음(번호 겹침) · empty = 항목 없음 · unreadable = JSON 없음
 */
function checkDraft(fileName, text, ctx) {
  const { baseById, prefixes, reservedPrefixes } = ctx;
  const blocks = extractJsonBlocks(text);
  const res = { file: fileName, state: 'new', ids: [], issues: [], schema: '', course: '' };
  if (!blocks.length) { res.state = 'unreadable'; res.issues.push('JSON을 찾지 못함'); return res; }
  const items = blocks.flatMap(draftItems);
  const meta = blocks.find(b => b && b.course_meta)?.course_meta || {};
  res.course = meta.id || meta.course_id || '';
  res.schema = String(meta.schema_version || blocks[0].schema_version || items[0]?.schema_version || '');
  if (!items.length) { res.state = 'empty'; res.issues.push('항목(items)이 없음'); return res; }
  let inApp = 0, same = 0;
  for (const it of items) {
    const id = String(it.id || '');
    if (!id) { res.issues.push('id 없는 항목이 있음'); continue; }
    res.ids.push(id);
    const p = splitId(id);
    if (p && !prefixes.has(p.prefix) && !reservedPrefixes.has(p.prefix)) res.issues.push(`${id} — 등록 안 된 접두어 '${p.prefix}' (id_registry.json에 먼저 예약)`);
    const hit = baseById.get(id);
    if (hit) {
      inApp++;
      const norm = s => String(s || '').replace(/\s+/g, '');
      if (norm(hit.item.title) && norm(it.title) && norm(hit.item.title) !== norm(it.title)) res.issues.push(`${id} — 앱의 「${String(hit.item.title).slice(0, 24)}」와 번호가 겹침`);
      else same++;
    }
  }
  if (res.issues.some(s => s.includes('번호가 겹침'))) res.state = 'collision';
  else if (inApp && inApp === res.ids.length && same === inApp) res.state = 'merged';
  else if (inApp) res.state = 'partial';
  return res;
}

function checkDrafts(dir, db, checked, registry, ledger) {
  const { rows, reserved } = prefixStats(db, registry);
  const ctx = { baseById: checked.baseById, prefixes: new Set(rows.map(r => r.prefix)), reservedPrefixes: new Set(reserved.map(r => r.prefix)) };
  const files = fs.readdirSync(dir).filter(f => /\.(json|md|txt)$/i.test(f)).sort();
  const byFile = new Map((ledger.entries || []).map(e => [e.file, e]));
  const texts = new Map(files.map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
  // v2.1 검사용 — 앱 ID + 이번 대기실 전체 ID (초안끼리 서로 가리키는 related_ids도 인정)
  const knownIds = new Set([...checked.baseById.keys(), ...checked.deepById.keys()]);
  const seen = new Map();
  for (const [f, t] of texts) for (const b of extractJsonBlocks(t)) for (const it of draftItems(b)) if (it && it.id) {
    knownIds.add(String(it.id));
    if (seen.has(it.id) && seen.get(it.id) !== f) ctx.dupInDrafts = [...(ctx.dupInDrafts || []), `${it.id} — ${seen.get(it.id)} 와 ${f}`];
    seen.set(it.id, f);
  }
  return files.map(f => {
    const r = checkDraft(f, texts.get(f), ctx);
    r.ledger = byFile.get(f)?.status || '';
    r.blocking = []; r.warnings = [];
    for (const b of extractJsonBlocks(texts.get(f))) {
      const { meta, items } = V21.readDraft(b);
      if (String(meta.schema_version || '') !== '2.1') continue;
      for (const it of items) {
        const v = V21.validateItem(it, meta, { catalog: db.catalog, knownIds });
        v.blocking.forEach(m => r.blocking.push(`${v.id} — ${m}`));
        v.warnings.forEach(m => r.warnings.push(`${v.id} — ${m}`));
      }
    }
    (ctx.dupInDrafts || []).filter(m => m.includes(f)).forEach(m => r.blocking.push(`대기실 안에서 ID 중복: ${m}`));
    if (r.state === 'collision') r.blocking.push(...r.issues.filter(s => s.includes('번호가 겹침')));
    return r;
  });
}

/* ── 현황표(마크다운) ──────────────────────────────────────────────────── */
const esc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function statusMarkdown(db, checked, stats, today) {
  const { errors, warnings, seriesById } = checked;
  const idx = new Map(seriesIndex(db, checked, stats, diagramIds()).map(r => [r.series_id, r]));
  const L = [];
  L.push('# 지식DB 현황 (자동 생성)', '');
  L.push(`> **손으로 고치지 마세요.** \`npm run kb:index\`가 \`public/data\`를 읽어 다시 씁니다. 생성: ${today}`);
  L.push('> 규칙은 `docs/knowledge/README.md`, 주제 중복 확인은 같은 폴더의 `중복방지_목록.md`.', '');
  const pools = {};
  db.base.forEach(b => { pools[b.pool] = (pools[b.pool] || 0) + 1; });
  L.push('## 1. 한눈에', '');
  L.push(`- 본문 항목 **${db.base.length}개** · 깊이 읽기 **${checked.deepById.size}개** · 연재(과정) **${seriesById.size}개** · 분류표 분야 **${db.catalog ? db.catalog.fields.length : 0}개**`);
  L.push(`- 검사: 오류 **${errors.length}건** · 확인 필요 **${warnings.length}건**`, '');
  L.push('| 저장 자리 | 항목 수 |', '|---|---|');
  Object.entries(pools).sort().forEach(([k, v]) => L.push(`| \`${k}\` | ${v} |`));
  L.push('');

  L.push('## 2. 분야 › 갈래 › 과정 (지식 지도 순서)', '');
  if (db.catalog) {
    for (const f of db.catalog.fields) {
      L.push(`### ${f.label} (\`${f.id}\`)`, '');
      L.push('| 갈래 | 과정 ID | 제목 | 편 | ID 범위 | 다음 ID | svg·도식 | 보물 |', '|---|---|---|---|---|---|---|---|');
      for (const g of f.groups || []) for (const c of g.courses || []) {
        const s = seriesById.get(c), meta = db.catalog.courses[c] || {}, ix = idx.get(c) || {};
        const items = s?.items || [];
        L.push(`| ${esc(g.label)} | \`${c}\` | ${esc(s?.title || '(연재 없음)')} | ${items.length} | ${items.length ? `${items[0]} ~ ${items[items.length - 1]}` : '-'} | ${ix.next_available_id || '-'} | ${ix.has_svg_count || 0}·${ix.has_diagram_count || 0} | ${esc(meta.relic?.name || '')} |`);
      }
      L.push('');
    }
  }
  const unplaced = [...seriesById.values()].filter(s => !db.catalog || !db.catalog.fields.some(f => (f.groups || []).some(g => (g.courses || []).includes(s.id))));
  if (unplaced.length) {
    L.push('### 분류표에 없는 연재 (갈래 끝에 자동으로 붙음)', '', '| 과정 ID | lane | 제목 | 편 | 파일 |', '|---|---|---|---|---|');
    unplaced.forEach(s => L.push(`| \`${s.id}\` | ${esc(s.lane)} | ${esc(s.title)} | ${(s.items || []).length} | ${s.file} |`));
    L.push('');
  }

  L.push('## 3. ID 접두어 — 새 글은 **다음 ID**부터', '');
  L.push('| 접두어 | 저장 자리 | 개수 | 첫 ID | 마지막 ID | **다음 ID** | 빈 번호 |', '|---|---|---|---|---|---|---|');
  stats.rows.forEach(r => L.push(`| \`${r.prefix}\` | ${esc(r.pools)} | ${r.count} | ${r.first} | ${r.last} | **${r.next}** | ${r.gaps || ''} |`));
  L.push('');
  L.push('### 예약된 접두어 (아직 앱에 없음 — `scripts/knowledge/id_registry.json`)', '');
  if (stats.reserved.length) {
    L.push('| 접두어 | 분야(예정) | 과정 ID(예정) | 상태 | 메모 |', '|---|---|---|---|---|');
    stats.reserved.forEach(r => L.push(`| \`${r.prefix}\`${r.clash ? ' ⚠ 이미 사용 중' : ''} | ${esc(r.field)} | \`${esc(r.course)}\` | ${esc(r.status)} | ${esc(r.note)} |`));
  } else L.push('(없음)');
  L.push('');

  L.push('## 4. 검사 결과', '');
  const group = list => {
    const by = {};
    list.forEach(x => (by[x.code] = by[x.code] || []).push(x.msg));
    return by;
  };
  L.push(`### 오류 ${errors.length}건`, '');
  if (!errors.length) L.push('없음.');
  Object.entries(group(errors)).forEach(([code, msgs]) => { L.push(`- **${code}** (${msgs.length})`); msgs.slice(0, 15).forEach(m => L.push(`  - ${esc(m)}`)); if (msgs.length > 15) L.push(`  - … 외 ${msgs.length - 15}건`); });
  L.push('', `### 확인 필요 ${warnings.length}건`, '');
  if (!warnings.length) L.push('없음.');
  Object.entries(group(warnings)).forEach(([code, msgs]) => { L.push(`- **${code}** (${msgs.length})`); msgs.slice(0, 10).forEach(m => L.push(`  - ${esc(m)}`)); if (msgs.length > 10) L.push(`  - … 외 ${msgs.length - 10}건`); });
  L.push('');
  return L.join('\n');
}

/** 주제 중복 방지용 — 연재별·저장 자리별 "ID 표제어" 목록 (Gem 지식 파일로 올리는 용도) */
function dedupMarkdown(db, checked, today) {
  const L = [];
  const head = t => String(t || '').split(/\s+—\s+/)[0].replace(/\s*\([^)]*\)\s*$/, '').trim();
  const label = it => head(it.title || it.idiom || it.quote || it.titleKo || it.expression || it.word || it.theme_title || it.book || '');
  L.push('# 중복방지 목록 (자동 생성)', '');
  L.push(`> **손으로 고치지 마세요.** \`npm run kb:index\`가 앱에 실제로 들어간 항목으로 다시 씁니다. 생성: ${today}`);
  L.push('> 여기 있는 인물·원리·작품·성어는 다시 쓰지 않습니다. 새 글 ID는 `지식DB_현황.md` 3번 표의 **다음 ID**부터.', '');
  const inSeries = new Set();
  L.push('## 연재(과정)별', '');
  for (const s of checked.seriesById.values()) {
    const rows = (s.items || []).map(id => { inSeries.add(id); const b = checked.baseById.get(id); return `${id} ${b ? label(b.item) : '(본문 없음)'}`; });
    L.push(`### ${s.title} \`${s.id}\``, '', rows.join(' · '), '');
  }
  L.push('## 연재 밖 항목 (저장 자리별)', '');
  const rest = {};
  db.base.filter(b => !inSeries.has(b.id)).forEach(b => (rest[b.pool] = rest[b.pool] || []).push(b));
  for (const [pool, list] of Object.entries(rest).sort()) {
    if (pool.startsWith('english_db') || pool === 'knowledge_db.english_expressions' || pool === 'knowledge_db.english_words' || pool === 'knowledge_db.english_patterns') {
      L.push(`### \`${pool}\` — ${list.length}개 (영어는 개수만 표시)`, '');
      continue;
    }
    L.push(`### \`${pool}\` — ${list.length}개`, '', list.map(b => `${b.id} ${label(b.item)}`).join(' · '), '');
  }
  return L.join('\n');
}

/* ── CLI ──────────────────────────────────────────────────────────────── */
function main(argv) {
  const args = argv.slice(2);
  const db = loadAll();
  const checked = checkDB(db);
  const registry = loadRegistry();
  const stats = prefixStats(db, registry);
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜(스크립트 로그용)

  const di = args.indexOf('--drafts');
  if (di >= 0) {
    const dir = args[di + 1];
    if (!dir || !fs.existsSync(dir)) { console.error('사용법: --drafts <대기실 폴더>'); return 2; }
    let ledger = { entries: [] };
    try { ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf8')); } catch { /* 없으면 빈 장부 */ }
    const res = checkDrafts(dir, db, checked, registry, ledger);
    const label = { new: '새 초안', merged: '이미 반영', partial: '일부 반영', collision: '번호 겹침', empty: '항목 없음', unreadable: 'JSON 없음' };
    console.log(`대기실 ${res.length}개 파일\n`);
    for (const r of res) {
      console.log(`[${label[r.state]}] ${r.file}  (${r.ids.length}편${r.schema ? ` · schema ${r.schema}` : ''}${r.ledger ? ` · 장부: ${r.ledger}` : ''})`);
      r.issues.filter(s => !s.includes('번호가 겹침')).slice(0, 5).forEach(s => console.log(`    - ${s}`));
      r.blocking.slice(0, 8).forEach(s => console.log(`    ✗ ${s}`));
      if (args.includes('--verbose')) r.warnings.forEach(s => console.log(`    · ${s}`));
      else if (r.warnings.length) console.log(`    · 확인 필요 ${r.warnings.length}건 (--verbose로 보기)`);
    }
    const count = s => res.filter(r => r.state === s).length;
    console.log(`\n요약: 새 초안 ${count('new')} · 이미 반영 ${count('merged')} · 일부 반영 ${count('partial')} · 번호 겹침 ${count('collision')} · 읽기 실패 ${count('unreadable') + count('empty')}`);
    const blocked = res.filter(r => r.blocking.length).length;
    console.log(`승격 차단 파일 ${blocked}개`);
    return blocked ? 1 : 0;
  }

  console.log(`본문 ${db.base.length} · 깊이 읽기 ${checked.deepById.size} · 연재 ${checked.seriesById.size} · 접두어 ${stats.rows.length}`);
  console.log(`오류 ${checked.errors.length}건 · 확인 필요 ${checked.warnings.length}건`);
  checked.errors.slice(0, 30).forEach(e => console.log(`  ✗ [${e.code}] ${e.msg}`));
  if (checked.errors.length > 30) console.log(`  … 외 ${checked.errors.length - 30}건`);
  if (args.includes('--verbose')) checked.warnings.forEach(w => console.log(`  · [${w.code}] ${w.msg}`));

  if (args.includes('--write')) {
    fs.mkdirSync(DOCS, { recursive: true });
    fs.writeFileSync(path.join(DOCS, '지식DB_현황.md'), statusMarkdown(db, checked, stats, today) + '\n');
    fs.writeFileSync(path.join(DOCS, '중복방지_목록.md'), dedupMarkdown(db, checked, today) + '\n');
    const index = { generated: today, note: 'npm run kb:index 가 public/data 를 읽어 만든다. 손으로 고치지 않는다.', series: seriesIndex(db, checked, stats, diagramIds()), prefixes: stats.rows, reserved: stats.reserved };
    fs.writeFileSync(path.join(DOCS, 'index.json'), JSON.stringify(index, null, 2) + '\n');
    console.log('→ docs/knowledge/지식DB_현황.md · 중복방지_목록.md · index.json 갱신');
  }
  return checked.errors.length ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv);

module.exports = { splitId, loadAll, checkDB, prefixStats, seriesIndex, diagramIds, extractJsonBlocks, draftItems, checkDraft, checkDrafts, statusMarkdown, dedupMarkdown, DRAFT_STATUSES };
