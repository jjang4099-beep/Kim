/**
 * 매일 영어 — 품질 검사 에이전트(순수 모듈): 검사 프롬프트·출력 스키마·고치기 적용.
 * 생성은 Haiku 5.5, 검사는 한 단계 위 모델(Sonnet 5.5)이 맡는다 — 같은 모델이 자기 글을 채점하지 않게.
 * 설계: docs/superpowers/specs/2026-11-28-english-daily-design.md §14 · 테스트: scripts/tests/english-qa.test.js
 */
'use strict';
const { LEVELS, TOPICS } = require('./englishLibrary');

/* 고쳐도 되는 자리 — 영어 본문(paragraphs.en)·match는 바꾸지 않는다(형광이 깨짐). 본문이 나쁘면 regen */
const FIXABLE = {
  'reading.expressions': ['meaning', 'work', 'workKo', 'life', 'lifeKo', 'tip', 'quoteKo'],
  'reading.expressions.speak': ['en', 'ko'],
  'reading.paragraphs': ['ko'],
  'reading.questions': ['q', 'a'],
  'reading.challenge': ['ko', 'en'],
  'listening.lines': ['ko'],
  'listening.expressions': ['meaning', 'example'],
};
const FIXABLE_TOP = ['reading.intro', 'listening.intro'];

const str = { type: 'string' };
function qaSchema() {
  return {
    type: 'object', additionalProperties: false, required: ['verdict', 'issues', 'fixes'],
    properties: {
      verdict: { type: 'string', enum: ['pass', 'fix', 'regen'] },
      issues: { type: 'array', items: str },
      fixes: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['path', 'value', 'why'], properties: { path: str, value: str, why: str } } },
    },
  };
}

/** 검토에 필요한 부분만 넘긴다(토큰 절약) */
function compactView(item) {
  const r = item.reading, ls = item.listening;
  return {
    id: item.id, topic: TOPICS[item.topic]?.ko, level: item.level, subtopic: item.subtopic, title: item.title,
    intro: r.intro,
    paragraphs: r.paragraphs.map(p => ({ en: p.en, ko: p.ko })),
    expressions: r.expressions.map(x => ({ phrase: x.phrase, match: x.match, meaning: x.meaning, quoteKo: x.quoteKo, work: x.work, workKo: x.workKo, life: x.life, lifeKo: x.lifeKo, tip: x.tip, speak: x.speak })),
    questions: r.questions, challenge: r.challenge,
    listening: { intro: ls.intro, lines: ls.lines.map(l => ({ s: l.speaker, en: l.en })), expressions: ls.expressions },
  };
}

function qaPrompt(item) {
  const L = LEVELS[item.level];
  const system = '너는 깐깐한 원어민 영어 편집자이자 한국어 교육 편집자다. 한국인 성인 학습자용 하루치 영어 글(읽기+듣기) 한 편을 검사한다.\n' +
    '검사 항목:\n' +
    '1. 원어민이 실제로 쓰는 자연스러운 표현인가. 시간 끌기용 filler를 표현으로 가르치지 않는가.\n' +
    '2. 표현 카드의 work·life·speak 예문이 meaning과 같은 뜻으로 쓰였는가(같은 단어라도 다른 뜻이면 문제).\n' +
    `3. 수준(${item.level}, ${L?.ko})에 맞는가 — ${L?.guide}\n` +
    '4. 표현이 이 주제·하위 상황에서 실제로 쓰는 것인가.\n' +
    '5. 설명(intro·tip)이 친근한 반말이고 과장되거나 AI 같은 말투가 아닌가.\n' +
    '6. 한국어 번역이 직역투가 아니고 자연스러운가, 뜻이 맞는가.\n' +
    '판정: 문제가 없으면 pass. 아래 고칠 수 있는 자리만으로 해결되면 fix. 영어 본문 자체가 부자연스럽거나 수준·주제가 크게 어긋나거나 표현 절반 이상이 부적절하면 regen.\n' +
    '고칠 수 있는 자리(path 형식): reading.intro, listening.intro, reading.expressions[i].{meaning|work|workKo|life|lifeKo|tip|quoteKo}, reading.expressions[i].speak[j].{en|ko}, ' +
    'reading.paragraphs[i].ko, reading.questions[i].{q|a}, reading.challenge[i].{ko|en}, listening.lines[i].ko, listening.expressions[i].{meaning|example}. i·j는 0부터.\n' +
    '영어 본문(paragraphs.en)과 match는 고치지 않는다. fixes의 value는 그 자리를 통째로 바꿀 완성된 글. 사소한 취향 차이는 문제로 잡지 않는다. ' +
    '비용을 아끼기 위해 issues는 한국어 한 줄씩 최대 5개, fixes는 학습에 실제로 해가 되는 것만 최대 8개.';
  return { system, user: JSON.stringify(compactView(item)) };
}

/** path → [{key, idx}] (예: reading.expressions[3].speak[1].en) */
function parsePath(path) {
  const parts = String(path || '').split('.');
  const out = [];
  for (const p of parts) {
    const m = /^([a-zA-Z]+)(?:\[(\d+)\])?$/.exec(p);
    if (!m) return null;
    out.push({ key: m[1], idx: m[2] === undefined ? null : Number(m[2]) });
  }
  return out;
}
function _allowed(segs) {
  const names = segs.map(s => s.key);
  const leaf = names[names.length - 1], parent = names.slice(0, -1).join('.');
  if (FIXABLE_TOP.includes(names.join('.'))) return true;
  return !!FIXABLE[parent] && FIXABLE[parent].includes(leaf) && segs.slice(0, -1).every((s, i) => i === 0 || s.idx !== null);
}

/** 허용된 자리만, 원래 글자인 자리만 바꾼다. 원본은 그대로 두고 새 사본을 돌려준다 */
function applyFixes(item, fixes = []) {
  const copy = JSON.parse(JSON.stringify(item));
  const applied = [], skipped = [];
  for (const f of fixes) {
    const segs = parsePath(f.path);
    const val = String(f.value ?? '').trim();
    if (!segs || !val || !_allowed(segs)) { skipped.push(f.path); continue; }
    let node = copy, ok = true;
    for (let i = 0; i < segs.length - 1; i++) {
      node = node?.[segs[i].key];
      if (segs[i].idx !== null) node = Array.isArray(node) ? node[segs[i].idx] : undefined;
      if (node === undefined || node === null) { ok = false; break; }
    }
    const leaf = segs[segs.length - 1].key;
    if (!ok || typeof node[leaf] !== 'string') { skipped.push(f.path); continue; }
    node[leaf] = val;
    applied.push(f.path);
  }
  return { item: copy, applied, skipped };
}

function parseVerdict(raw) {
  let d; try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return null; }
  if (!d || !['pass', 'fix', 'regen'].includes(d.verdict)) return null;
  return { verdict: d.verdict, issues: Array.isArray(d.issues) ? d.issues : [], fixes: Array.isArray(d.fixes) ? d.fixes : [] };
}

module.exports = { FIXABLE, qaSchema, qaPrompt, compactView, parsePath, applyFixes, parseVerdict };
