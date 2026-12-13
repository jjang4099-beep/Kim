'use strict';
/* ──────────────────────────────────────────────────────────────────────────
   지식 초안 v2.1 규격 — 검사 규칙 + 연재(과정) 찾기  (2026-12-13, Claude)
   kb-check.js(--drafts)와 promote.js가 같이 쓴다. 규칙 설명: docs/knowledge/README.md 3·4번.

   초안 한 파일 = { meta: {...}, lessons: [...] }   (예전 { course_meta, items }도 받음)
   meta 상태 필드(승격 스크립트가 채움): status · field_id · group_id · id_prefix · target_db_file · merged_version
   ────────────────────────────────────────────────────────────────────────── */
const { normalizeTerms } = require('../../public/lib/deepLayer');

const STATUSES = ['draft', 'reviewed', 'approved', 'merged', 'rejected'];

/** 분야 ID → 본문(lessons)의 field 값 — server.js COURSE_FIELD_CATEGORY가 이 한국어 이름으로 분류한다 */
const FIELD_LABEL = { history: '역사', leadership: '인문·리더십', economy: '경제', science: '과학', mech: '기계공학', elec: '전기공학', art: '미술' };

/** 중고급 초안(meta 'lv2_lv3_advanced', 항목 'lv2_history_vs'·'lv3_war_room' 등)은 앱에서 세 연재로 나뉜다 —
    Lv.3 → deep_lv3_dilemma(시대의 딜레마), Lv.2 → 글 번호 갈래(LV2_WTH_…)가 공학·과학이면 deep_lv2_tech, 아니면 deep_lv2_society */
const LV_ALIASES = new Set(['lv2_lv3_advanced', 'lv2_lv3', 'deep_lv2_lv3']);
const LV2_TECH_DOMAINS = new Set(['ENG', 'TRN', 'MAT', 'BRN', 'MED', 'INF', 'WTH', 'SPC', 'CAR', 'SHP', 'AVI', 'ELE', 'ELC', 'MEC', 'BIO', 'SCI']);

/* 앱에 남기지 않는 초안 필드(연재·분류표가 대신 들고 있음) */
const DROP_KEYS = new Set(['category', 'order', 'series_id', 'series_title', 'schema_version', 'status']);
/* 본문(course_db lessons)에 들어가는 필드 — 나머지는 전부 깊이 읽기(deep_layers)로 간다(visual_aid·fact_check 등 보존) */
const BASE_KEYS = ['id', 'field', 'title', 'summary', 'behind_story', 'concept', 'period', 'region', 'era'];

/* ── 문장 도구 (lib/courseGen.js와 같은 자르기) ── */
const paragraphs = t => String(t || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
const sentences = t => String(t || '').split(/\n+/).flatMap(b => b.trim() ? b.trim().split(/(?<=[.!?。])\s+(?=\S)/) : []);
const ENDS_BECAUSE = /(때문이다|덕분이다)[.!?]?["”'’)]*$/;

/** 표제어 — 제목의 " — " 앞 (괄호 뗌) */
const headword = title => String(title || '').split(/\s+—\s+/)[0].trim();

/** SVG 검사 — viewBox 0 0 360 200, 위험한 요소 없음 */
function checkSvg(svg) {
  const s = String(svg || '');
  const out = [];
  if (!s.trim()) return ['visual_aid.svg_code 없음'];
  if (!/^\s*<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) out.push('svg_code가 <svg …>…</svg> 한 덩어리가 아님');
  if (!/<svg[^>]*\bviewBox=["']\s*0\s+0\s+360\s+(?:180|190|200)\s*["']/i.test(s)) out.push('svg_code의 viewBox가 "0 0 360 190/200"이 아님');
  if (/<script|<foreignObject|\son[a-z]+\s*=|javascript:|<iframe|<image[^>]+href=["']https?:/i.test(s)) out.push('svg_code에 스크립트·이벤트·외부 링크가 들어 있음');
  return out;
}

/**
 * 초안 meta + 항목 → 앱의 연재 ID와 분류표 자리.
 * @returns {{seriesId, fieldId, groupId, lane, placed:boolean}}
 */
function resolveSeries(meta, item, catalog) {
  let sid = String(item.series_id || meta.series_id || '');
  if (LV_ALIASES.has(sid) || /^lv[23]_/i.test(sid)) {   // 초안의 lv2_history_vs·lv3_war_room 같은 하위 이름도 같은 세 연재로
    const lv = String(item.level || meta.level || '');
    if (/3/.test(lv) || /^LV3_/.test(item.id)) sid = 'deep_lv3_dilemma';
    else {
      const dom = (/^LV2_([A-Z]+)_/.exec(item.id) || [])[1] || '';
      sid = LV2_TECH_DOMAINS.has(dom) ? 'deep_lv2_tech' : 'deep_lv2_society';
    }
  }
  for (const f of (catalog && catalog.fields) || []) for (const g of f.groups || []) {
    if ((g.courses || []).includes(sid)) return { seriesId: sid, fieldId: f.id, groupId: g.id, lane: g.lane, placed: true };
  }
  return { seriesId: sid, fieldId: '', groupId: '', lane: '', placed: false };
}

/**
 * 초안 항목 하나 검사.
 * blocking = 승격을 막는 것, warnings = 반영은 되지만 손볼 것.
 * ctx: { catalog, knownIds:Set(앱+이번 초안 전체 ID) }
 */
function validateItem(item, meta, ctx) {
  const blocking = [], warnings = [];
  const B = m => blocking.push(m), W = m => warnings.push(m);
  const id = String(item.id || '');
  const lv = String(item.level || meta.level || '');
  const isLv1 = /1/.test(lv) && !/[23]/.test(lv);

  for (const k of ['id', 'title', 'summary', 'behind_story', 'background', 'talk', 'feed_short_title']) {
    if (!String(item[k] || '').trim()) B(`${k} 비어 있음`);
  }
  const terms = normalizeTerms(item.terms);
  if (terms.length !== 3) B(`terms ${terms.length}개(정확히 3개, {term,easy} 또는 {t,d})`);
  const fc = Array.isArray(item.fact_check) ? item.fact_check : [];
  if (fc.length < 2) B(`fact_check ${fc.length}건(2건 이상)`);
  if (fc.some(f => !f || !String(f.claim || '').trim())) B('fact_check에 claim 없는 항목');
  if (fc.some(f => f && f.sure === false)) W('fact_check에 sure:false — 본문에서 빠졌는지 확인');
  const va = item.visual_aid;
  if (!va || typeof va !== 'object') B('visual_aid 없음');
  else if (va.type === 'svg_diagram' || va.svg_code) checkSvg(va.svg_code).forEach(B);

  const r = resolveSeries(meta, item, ctx.catalog);
  if (!r.seriesId) B('series_id 없음');
  else if (!r.placed) B(`연재 '${r.seriesId}'가 catalog.json에 없음 — 분류표에 먼저 등록(승격 차단)`);

  const hasPlace = ['era', 'period', 'region'].filter(k => String(item[k] || '').trim());
  if (!isLv1 && hasPlace.length < 3) B(`Lv.2·3는 era·period·region 셋 다 필요 (있는 것: ${hasPlace.join(',') || '없음'})`);
  if (isLv1 && hasPlace.length === 0) W('era·period·region 없음(과학·공학 원리형이면 괜찮음)');

  if (!/^[^—]{1,40} — .+\?$/.test(String(item.title || '').trim())) W('제목이 "표제어 — 질문?" 모양이 아님');
  const fst = String(item.feed_short_title || '');
  if ([...fst].length > 45) W(`feed_short_title ${[...fst].length}자(45자 이내)`);
  if (isLv1) {
    const ps = paragraphs(item.summary), ss = sentences(item.summary);
    if (ps.length !== 3 || ss.length !== 6) W(`Lv.1 summary ${ps.length}문단 ${ss.length}문장(3문단 6문장)`);
  }
  const odd = sentences(item.summary).filter((s, i) => i % 2 === 0 && ENDS_BECAUSE.test(s.trim()));
  if (odd.length) W(`홀수 번째 문장이 "…때문이다."로 끝남: ${odd[0].slice(0, 28)}…`);

  for (const k of ['prereq_ids', 'related_ids']) {
    const arr = item[k];
    if (arr === undefined) continue;
    if (!Array.isArray(arr)) { B(`${k}가 배열이 아님`); continue; }
    arr.filter(x => !ctx.knownIds.has(x)).forEach(x => W(`${k} → ${x} 없는 ID`));
  }
  if (meta.status && !STATUSES.includes(meta.status)) B(`meta.status '${meta.status}'는 ${STATUSES.join('/')} 중 하나여야 함`);
  return { id, blocking, warnings, series: r };
}

/** 초안 JSON 한 덩어리 → { meta, items } */
function readDraft(json) {
  const meta = json.meta || json.course_meta || {};
  const items = Array.isArray(json.lessons) ? json.lessons : Array.isArray(json.items) ? json.items : [];
  return { meta, items };
}

/** 초안 항목 → 앱 본문(lessons) 한 편 */
function toBase(item, fieldId) {
  const base = {
    id: item.id,
    field: FIELD_LABEL[fieldId] || item.field || '',
    title: item.title,
    summary: item.summary,
    behind_story: item.behind_story,
    concept: item.concept || headword(item.title),
  };
  for (const k of ['period', 'region', 'era']) if (String(item[k] || '').trim()) base[k] = item[k];
  return base;
}

/** 초안 항목 → 앱 깊이 읽기 한 편 — 본문 필드와 연재 정보만 빼고 전부 보존, terms는 {t,d}로 */
function toDeep(item) {
  const deep = { lesson: item.lesson || item.feed_short_title };
  for (const [k, v] of Object.entries(item)) {
    if (BASE_KEYS.includes(k) || DROP_KEYS.has(k) || k === 'lesson' || k === 'concept') continue;
    deep[k] = k === 'terms' ? normalizeTerms(v) : v;
  }
  return deep;
}

module.exports = { STATUSES, FIELD_LABEL, BASE_KEYS, DROP_KEYS, checkSvg, resolveSeries, validateItem, readDraft, toBase, toDeep, headword, paragraphs, sentences };
