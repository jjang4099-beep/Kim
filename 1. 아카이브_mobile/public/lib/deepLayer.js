'use strict';
/* 깊이 읽기(deep_layers) 변환 어댑터 — 2026-12-13
   초안 형식이 세대마다 달라도 앱 안에서는 한 모양으로 쓰게 한다.
   - terms: 옛 {t, d} · v2.1 {term, easy} · 섞인 것({term, d} 등) → 늘 {t, d}
     (화면·퀴즈·검색은 모두 t·d를 읽는다: feed.js·home.js·chronicle.js·study_world.js·server.js)
   - 나머지 필드(visual_aid·fact_check·quick_choice·comparison_matrix·dilemma_brief·tradeoff_options·vote_prompt…)는 그대로 둔다.
   server.js loadDeepLayers와 scripts/knowledge(검사기·승격 스크립트)가 같이 쓴다. */

/** 용어 하나 → {t, d} (못 읽으면 null) */
function normalizeTerm(x) {
  if (!x || typeof x !== 'object') return null;
  const t = String(x.t ?? x.term ?? x.word ?? '').trim();
  const d = String(x.d ?? x.easy ?? x.desc ?? x.meaning ?? '').trim();
  return t && d ? { t, d } : null;
}

/** 용어 목록 → [{t, d}] (읽지 못한 항목은 뺀다) */
function normalizeTerms(terms) {
  return Array.isArray(terms) ? terms.map(normalizeTerm).filter(Boolean) : [];
}

/** 깊이 읽기 한 편 → 앱 표준 모양 (원본 객체는 바꾸지 않는다) */
function normalizeDeep(d) {
  if (!d || typeof d !== 'object') return d;
  if (d.terms === undefined) return d;
  return { ...d, terms: normalizeTerms(d.terms) };
}

module.exports = { normalizeTerm, normalizeTerms, normalizeDeep };
