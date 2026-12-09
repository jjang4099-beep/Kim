'use strict';
/**
 * 지식 과정 생성 흐름 A안(설계 docs/superpowers/specs/2026-12-08-course-gen-design.md) — 순수 모듈.
 * 스키마·프롬프트·기계 검사·고치기·조립. API 호출은 scripts/knowledge/build-course.js가 lib/claudeBatch로 한다.
 * 테스트: scripts/tests/course-gen.test.js
 */
const str = { type: 'string' };
const obj = props => ({ type: 'object', properties: props, required: Object.keys(props), additionalProperties: false });
const arr = items => ({ type: 'array', items });

const LESSON_FIELDS = ['concept', 'title', 'period', 'region', 'summary', 'behind_story'];
const DEEP_FIELDS = ['lesson', 'background', 'after', 'talk'];

function outlineSchema() {
  return obj({ entries: arr(obj({ title: str, concept: str, angle: str, people: str })) });
}
function lessonSchema() {
  return obj({
    lesson: obj({ concept: str, title: str, period: str, region: str, summary: str, behind_story: str }),
    deep: obj({ lesson: str, background: str, terms: arr(obj({ t: str, d: str })), after: str, talk: str }),
    facts: arr(obj({ claim: str, sure: { type: 'boolean' } })),
  });
}
function checkSchema() {
  return obj({
    verdict: { type: 'string', enum: ['pass', 'fix'] },
    issues: arr(str),
    fixes: arr(obj({ field: { type: 'string', enum: [...LESSON_FIELDS.map(f => 'lesson.' + f), ...DEEP_FIELDS.map(f => 'deep.' + f)] }, value: str })),
    doubtful: arr(str),
  });
}

/* ── 글쓰기 규칙(지식배달_콘텐츠_가이드 + 생활의 문에서 굳힌 것) ── */
const RULES = [
  'title은 "표제어 — 질문?" 모양(예: "에스컬레이터 — 계단은 어디로 사라지고, 손잡이는 왜 살짝 빠를까?").',
  'summary(6~8문장): 첫 문장은 독자가 오늘 마주칠 수 있는 장면(미술관·화면·식탁·뉴스 등)에서 시작하고, 그 장면 속 원리·이야기를 차근차근 푼다. 서술은 "-다"체.',
  'behind_story(3~5문장): 그것이 처음 생겨난 순간 — 사람·연도·장소가 있는 이야기.',
  'deep.lesson: 다른 데도 통하는 핵심 한 줄. deep.background(4~6문장): behind_story와 다른 일화로 배경을 넓힌다(같은 이야기·같은 문장 반복 금지).',
  'deep.terms: 정확히 3개, t는 용어, d는 한두 문장 풀이. deep.after(4~6문장): 오늘 이 이야기가 이어지는 곳과 반론·주의·오해 바로잡기.',
  'deep.talk(2문장, 해요체 "-요"로 끝): 오늘 바로 해 볼 수 있는 작은 행동.',
  '사실만 쓴다. 전설·일화는 "전해진다", "이야기가 있다"로 사실과 나누고 반론이 있으면 적는다. 확인하기 어려운 숫자·인용은 쓰지 않는다.',
  'facts에는 본문에 쓴 연도·인물·숫자·인용을 하나씩 적고 sure(확실하면 true)를 단다. 확실하지 않은 것은 본문에서 빼고 facts에만 sure:false로 남긴다.',
  '읽기 화면은 summary·behind_story를 2문장씩, background·after를 3문장씩 끊어 문단으로 보여 준다. "…때문이다", "…덕분이다"처럼 앞 문장의 이유를 다는 문장이 새 문단의 첫 문장이 되지 않게 문장을 합치거나 순서를 바꾼다.',
  '말투: 담담하고 구체적으로. "놀랍게도", "흥미롭게도", "~의 세계로 떠나 보자", 느낌표, 과장된 찬사, 이모지 금지. 영어 대문자 표기 금지(고유명사 원어 병기는 괄호 안 소문자 위주).',
];

function outlinePrompt(spec, existing = []) {
  const system = '너는 한국 성인을 위한 교양 백과 앱의 편집장이다. 하루 한 편씩 읽는 10편짜리 과정의 목차를 짠다. 편마다 하나의 장면·작품·사건에서 원리 하나를 꺼내고, 10편이 흐름 있게 이어지게 한다.';
  const user = [
    `과정: ${spec.title} (${spec.fieldLabel} › ${spec.groupLabel})`,
    `소개: ${spec.desc}`,
    spec.seeds?.length ? `꼭 넣을 씨앗 주제(순서·표현은 다듬어도 됨): ${spec.seeds.join(' / ')}` : '',
    spec.avoid?.length ? `피할 것: ${spec.avoid.join(' / ')}` : '',
    spec.style ? `쓰는 방식(제목 질문도 이 결에 맞춰): ${spec.style}` : '',
    existing.length ? `앱에 이미 있는 편 제목(겹치는 원리·인물 피하기): ${existing.join(' / ')}` : '',
    '항목 10개. title은 "표제어 — 질문?" 모양, concept는 그 편의 원리를 짧게, angle은 한국어 한 문장(누가·어디서·무슨 일), people은 주로 등장할 인물(없으면 빈 문자열).',
  ].filter(Boolean).join('\n');
  return { system, user };
}

function lessonPrompt(spec, entry, { example = '', neighbors = [] } = {}) {
  const system = '너는 한국 성인을 위한 교양 백과 앱의 필자다. 하루치 지식 한 편(본문 + 깊이 읽기)을 쓴다.\n규칙:\n' +
    RULES.map((r, i) => `${i + 1}. ${r}`).join('\n') + (example ? `\n\n견본(형식·밀도·말투를 따를 것, 내용은 따라 하지 말 것):\n${example}` : '');
  const user = [
    `과정: ${spec.title} (${spec.fieldLabel})`,
    `이 편: ${entry.title}`,
    `원리: ${entry.concept}`,
    `각도: ${entry.angle}`,
    entry.people ? `등장 인물: ${entry.people}` : '',
    spec.style ? `이 과정의 쓰는 방식: ${spec.style}` : '',
    neighbors.length ? `같은 과정의 다른 편(내용이 겹치지 않게): ${neighbors.join(' / ')}` : '',
    'period는 시대·연도 칩 한 줄, region은 장소 칩 한 줄.',
  ].filter(Boolean).join('\n');
  return { system, user };
}

function checkPrompt(spec, gen, { existing = [] } = {}) {
  const system = '너는 교양 백과 앱의 검수자다. 다른 필자가 쓴 한 편을 사실·구분·문체·형식으로 엄격히 본다.\n' +
    '볼 것: ① 연도·인물·숫자·인용이 정확한가(틀리면 고친 문장을 fixes로) ② 전설을 사실처럼 쓰지 않았나 ③ background가 behind_story와 같은 이야기인가 ④ 말투가 상투적이거나 AI가 쓴 티가 나는가 ⑤ 규칙 위반.\n' +
    '규칙:\n' + RULES.map((r, i) => `${i + 1}. ${r}`).join('\n') + '\n' +
    'verdict: 고칠 것이 없으면 pass, 있으면 fix. fixes의 value는 그 필드 전체를 고쳐 쓴 글. 확신이 없어 사람이 확인해야 할 문장은 doubtful에 원문 그대로.';
  const user = `과정: ${spec.title}\n` + (existing.length ? `앱의 다른 편 제목: ${existing.slice(0, 120).join(' / ')}\n` : '') + `검수할 편(JSON):\n${JSON.stringify({ lesson: gen.lesson, deep: gen.deep, facts: gen.facts })}`;
  return { system, user };
}

/* ── 기계 검사 ── */
const sentences = t => String(t || '').split(/\n+/).flatMap(b => b.trim() ? b.trim().split(/(?<=[.!?。])\s+(?=\S)/) : []);
function reasonAtParaStart(t, per) {
  const out = [];
  for (const b of String(t || '').split(/\n+/).map(s => s.trim()).filter(Boolean)) {
    const ss = b.split(/(?<=[.!?。])\s+(?=\S)/);
    for (let i = per; i < ss.length; i += per) if (/(때문이다|덕분이다)[.!?]?["”']?$/.test(ss[i].trim())) out.push(ss[i].trim());
  }
  return out;
}
const squash = s => String(s || '').replace(/\s+/g, '');
function sharedRun(a, b, n = 18) {
  const A = squash(a), B = squash(b);
  for (let i = 0; i + n <= A.length; i += 3) if (B.includes(A.slice(i, i + n))) return A.slice(i, i + n);
  return '';
}

function validateLesson(d) {
  const errors = [];
  const L = d?.lesson || {}, D = d?.deep || {};
  for (const f of LESSON_FIELDS) if (!String(L[f] || '').trim()) errors.push(`lesson.${f} 비어 있음`);
  for (const f of DEEP_FIELDS) if (!String(D[f] || '').trim()) errors.push(`deep.${f} 비어 있음`);
  if (!/^[^—]{1,30} — .+\?$/.test(String(L.title || '').trim())) errors.push('제목이 "표제어 — 질문?" 모양이 아님');
  const range = (t, a, b, name) => { const n = sentences(t).length; if (n < a || n > b) errors.push(`${name} ${n}문장(${a}~${b})`); };
  range(L.summary, 4, 10, 'summary'); range(L.behind_story, 2, 7, 'behind_story'); range(D.background, 3, 8, 'background'); range(D.after, 3, 8, 'after');
  if (!Array.isArray(D.terms) || D.terms.length !== 3 || D.terms.some(x => !x?.t || !x?.d)) errors.push('terms는 3개(t·d)');
  if (!/요[.!?]?$/.test(String(D.talk || '').trim())) errors.push('talk는 해요체(-요)로 끝나야 함');
  for (const [t, per, name] of [[L.summary, 2, 'summary'], [L.behind_story, 2, 'behind_story'], [D.background, 3, 'background'], [D.after, 3, 'after']]) {
    const hit = reasonAtParaStart(t, per);
    if (hit.length) errors.push(`${name}: "…때문이다" 문장이 문단 첫 문장이 됨 — ${hit[0].slice(0, 30)}`);
  }
  const run = sharedRun(D.background, L.behind_story);
  if (run) errors.push(`background가 behind_story와 겹침: ${run}`);
  const all = sentences([L.summary, L.behind_story, D.background, D.after, D.talk].join('\n'));
  for (const f of (d?.facts || []).filter(x => x && x.sure === false)) {
    const words = String(f.claim || '').split(/\s+/).filter(w => w.length >= 2);
    const need = Math.max(2, Math.ceil(words.length * 0.6));
    const hit = words.length && all.find(s => words.filter(w => s.includes(w)).length >= need);
    if (hit) errors.push(`불확실한 사실이 본문에 남음: ${f.claim}`);
  }
  return { ok: errors.length === 0, errors };
}

/* 검사 결과 반영 — 정해진 필드만 바꾼다 */
function applyFixes(gen, fixes = []) {
  const out = { ...gen, lesson: { ...gen.lesson }, deep: { ...gen.deep } };
  const applied = [];
  for (const fx of fixes || []) {
    const [part, key] = String(fx.field || '').split('.');
    const ok = (part === 'lesson' && LESSON_FIELDS.includes(key)) || (part === 'deep' && DEEP_FIELDS.includes(key));
    if (ok && String(fx.value || '').trim()) { out[part][key] = String(fx.value).trim(); applied.push(fx.field); }
  }
  return { gen: out, applied };
}

/* 조립 — course_db 파일과 deep_layers 파일 */
function assemble(spec, gens, date) {
  const id = i => `${spec.idPrefix}_${String(i + 1).padStart(3, '0')}`;
  const lessons = gens.map((g, i) => ({ id: id(i), field: spec.fieldLabel, ...Object.fromEntries(LESSON_FIELDS.map(f => [f, g.lesson[f]])) }));
  const deep = Object.fromEntries(gens.map((g, i) => [id(i), { lesson: g.deep.lesson, background: g.deep.background, terms: g.deep.terms, after: g.deep.after, talk: g.deep.talk }]));
  return {
    course: { _comment: `${spec.title} — 생성 흐름 A안(Opus 생성 · Sonnet 검사 · Claude 검수), ${date}`, lessons },
    deep: { meta: { label: spec.deepLabel, updated: date, note: spec.note }, series: [{ id: spec.id, lane: spec.lane, title: spec.title, items: lessons.map(l => l.id) }], deep },
  };
}

module.exports = { outlineSchema, lessonSchema, checkSchema, outlinePrompt, lessonPrompt, checkPrompt, validateLesson, applyFixes, assemble, RULES };
