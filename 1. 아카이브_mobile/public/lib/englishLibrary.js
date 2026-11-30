/**
 * 매일 영어 — 라이브러리 순수 모듈: 주제·수준표, 생성 스키마·프롬프트, 검증.
 * 설계: docs/superpowers/specs/2026-11-28-english-daily-design.md · 계획: docs/superpowers/plans/2026-11-28-english-daily-step1.md
 * 테스트: scripts/tests/english-library.test.js
 * 한 편 = 읽기 1(프로토타입 EnglishReading 필드) + 듣기 1(같은 하위 상황의 다른 장면).
 */
'use strict';

/* 주제 — open:false는 아직 닫힌 주제(뉴스는 ②에서 웹 검색 파이프와 함께 연다) */
const TOPICS = {
  daily: { ko: '일상', open: true, subtopics: ['날씨·계절 스몰토크', '감정과 기분 말하기', '마트·쇼핑', '병원에서 증상 설명', '약국', '이웃·지인과 스몰토크', '집 문제(수리·이사·관리)', '음식·요리·식당', '취미·운동', '주말 계획·약속 잡기', '가족·친구 사이', '은행·돈 관리', '택배·배달·고객센터', '미용실·세탁소 같은 생활 서비스', '건강·수면·습관'] },
  travel: { ko: '여행', open: true, subtopics: ['공항 체크인·수하물', '보안 검색·출입국 심사', '기내에서', '호텔 체크인', '호텔 방 문제 해결', '식당 예약·주문', '길 찾기', '대중교통·택시', '렌터카·운전', '투어·관광지 예약', '쇼핑·교환·환불', '분실·도난', '여행 중 아플 때', '항공편 지연·취소', '현지인과 스몰토크'] },
  business: { ko: '비즈니스', open: true, subtopics: ['회의 시작·진행', '의견 말하기·반대하기', '일정 조율', '업무 이메일', '진행 상황 보고', '수치·그래프 설명', '발표', '협상', '협력사 품질 문제', '고객 불만 응대', '면접·자기소개', '피드백 주고받기', '화상 회의', '네트워킹 스몰토크', '마감·일정 지연 알리기'] },
  news: { ko: '뉴스', open: false, subtopics: [] },
  culture: { ko: '교양', open: true, subtopics: ['소설', '에세이', '과학', '문화'] },
};

/* 수준 — 프로필 값(beginner·intermediate·advanced)과 1:1. words·paras = 읽기 글 길이 범위 */
const LEVELS = {
  B1: { ko: '초급', key: 'beginner', words: [250, 320], paras: [5, 7], sentences: '3~5문장',
        guide: '짧고 분명한 문장, 일상에서 자주 쓰는 어휘. 표현은 구동사·덩어리 표현 위주로 고르고 관용구는 아주 쉬운 것만.' },
  B2: { ko: '중급', key: 'intermediate', words: [350, 420], paras: [6, 8], sentences: '5~7문장',
        guide: '자연스러운 구어·업무 표현, 콜로케이션과 구동사, 흔한 관용구. 문장 길이를 섞는다.' },
  C1: { ko: '고급', key: 'advanced', words: [400, 480], paras: [7, 9], sentences: '6~8문장',
        guide: '뉘앙스가 있는 표현, 완곡하게 말하기, 세련된 콜로케이션과 관용구. 문장 구조를 다양하게.' },
};
const KEY_TO_LEVEL = { beginner: 'B1', intermediate: 'B2', advanced: 'C1' };
function levelOf(profileLevel) { return KEY_TO_LEVEL[profileLevel] || 'B2'; }

/* ── 구조화 출력 스키마 — 모든 object는 additionalProperties:false, 개수는 검증에서 본다 ── */
const str = { type: 'string' };
function obj(props) { return { type: 'object', properties: props, required: Object.keys(props), additionalProperties: false }; }
const pair = (a, b) => obj({ [a]: str, [b]: str });

function curriculumSchema() {
  return obj({ entries: { type: 'array', items: obj({ subtopic: str, title: str, titleKo: str, angle: str }) } });
}

function itemSchema() {
  return obj({
    title: str, titleKo: str, intro: str,
    paragraphs: { type: 'array', items: pair('en', 'ko') },
    expressions: { type: 'array', items: obj({
      phrase: str, match: str, meaning: str, quote: str, quoteKo: str,
      work: str, workKo: str, life: str, lifeKo: str, tip: str,
      speak: { type: 'array', items: pair('en', 'ko') },
    }) },
    questions: { type: 'array', items: pair('q', 'a') },
    challenge: { type: 'array', items: pair('ko', 'en') },
    writingPrompt: pair('en', 'ko'),
    takeaway: pair('en', 'ko'),
    listening: obj({
      scenario: str, scenarioKo: str, intro: str,
      speakers: { type: 'array', items: obj({ name: str, role: str, gender: { type: 'string', enum: ['female', 'male'] } }) },
      lines: { type: 'array', items: obj({ speaker: str, en: str, ko: str }) },
      gaps: { type: 'array', items: obj({ line: { type: 'integer' }, answer: str }) },
      questions: { type: 'array', items: pair('q', 'a') },
      expressions: { type: 'array', items: obj({ phrase: str, meaning: str, example: str }) },
    }),
  });
}

/* ── 프롬프트 ── */
const PRINCIPLES = [
  '자연스러움이 최우선이다. 원어민이 실제로 쓰는 표현만 쓰고 가르친다. 시간 끌기용 filler("Well, let me think…" 같은 것)는 표현으로 고르지 않는다.',
  '학습자가 실제 상황에서 원하는 걸 정확히 말할 수 있게 하는 표현(덩어리 표현·구동사·콜로케이션)을 고른다. 아주 쉬운 단어 하나짜리나 드문 고급 단어 하나짜리는 고르지 않는다.',
  '설명(intro·meaning·tip·쓰기 과제 안내)은 한국어 친근한 반말로 쓴다. 학습 내용(본문·예문·대사)은 영어.',
  '번역(paragraphs.ko·quoteKo·workKo·lifeKo·대사 ko)은 직역이 아닌 자연스러운 한국어로. 서술은 "-다"체, 대사와 말해 보기는 말투를 살린다.',
  '반복이 실력이다. 고른 표현은 본문 안에서 자연스럽게 쓰이고, 예문·말해 보기·듣기에서 다시 만나게 한다.',
  '회사 예문(work)은 특정 업종에 묶지 않은 일반 직장 맥락(회의·보고·협력사·일정·고객)으로, 일상 예문(life)은 생활 장면으로 쓴다.',
  'work·life·speak 예문은 반드시 meaning과 같은 뜻으로 쓴다(예: check in이 "탑승 수속"이면 "연락하다" 뜻의 check in with를 예문에 쓰지 않는다).',
  '표현은 그 주제의 하위 상황에서 실제로 쓰는 것을 고른다(여행 편이면 여행 중에 바로 쓸 표현). 주제와 동떨어진 일반 관용구로 채우지 않는다.',
  '읽는 재미가 있게 쓴다. 구체적인 인물·장소·숫자·작은 갈등과 해결이 있는 글. 교과서 같은 나열 금지.',
];

function curriculumPrompt({ topic, level, count = 30, avoid = [] }) {
  const t = TOPICS[topic], L = LEVELS[level];
  const system = '너는 한국인 성인을 위한 영어 학습 콘텐츠 편집장이다. 한 주제·한 수준의 연재 목록(커리큘럼)을 짠다. ' +
    '각 항목은 하루치 읽기 글 한 편이 된다. 같은 하위 상황이 몰리지 않게 고르게 섞고, 제목과 이야기 각도가 서로 겹치지 않게 한다. ' +
    'angle에는 그 편의 이야기·장면을 한국어 한 문장으로 구체적으로(누가·어디서·무슨 일) 적는다.';
  const user = [
    `주제: ${t.ko}`,
    `수준: ${level} (${L.ko}) — ${L.guide}`,
    `하위 상황 후보: ${t.subtopics.join(' · ')}`,
    topic === 'culture' ? '교양은 소설·에세이·과학·문화가 차례로 번갈아 오게 한다(subtopic에 그중 하나).' : 'subtopic에는 위 후보 중 하나를 그대로 쓴다.',
    `항목 수: ${count}`,
    avoid.length ? `이미 쓴 제목(겹치지 않게): ${avoid.join(' / ')}` : '',
    'title은 영어 제목(짧고 끌리게), titleKo는 한국어 제목.',
  ].filter(Boolean).join('\n');
  return { system, user };
}

function itemPrompt({ topic, level, entry, avoidPhrases = [] }) {
  const t = TOPICS[topic], L = LEVELS[level];
  const genreKo = topic === 'culture' ? entry.subtopic : t.ko;
  const system = '너는 한국인 성인을 위한 영어 코치이자 작가다. 하루치 영어 학습 한 편(읽기 글 + 같은 상황의 듣기 대화)을 만든다.\n' +
    '원칙:\n' + PRINCIPLES.map((p, i) => `${i + 1}. ${p}`).join('\n') + '\n' +
    '형식 규칙:\n' +
    `- paragraphs: 영어 본문 ${L.words[0]}~${L.words[1]}단어(넘기지 말 것), ${L.paras[0]}~${L.paras[1]}문단, 문단당 약 ${Math.round((L.words[0] + L.words[1]) / (L.paras[0] + L.paras[1]))}단어. 문단마다 한국어 번역.\n` +
    '- expressions: 정확히 10개, 10개 모두 본문에 실제로 쓰여 있어야 한다. phrase는 사전형(예: be on the same page), match는 본문에 나온 그대로의 글자(활용형 포함, 본문에서 한 글자도 바꾸지 말고 복사). ' +
    'quote는 match가 들어 있는 본문 문장 그대로, quoteKo는 그 번역. work·life 예문과 번역, tip(언제 쓰는지·비슷한 표현과 차이·한국인이 자주 틀리는 점 중 하나, 반말 한두 문장), speak는 그 표현으로 바로 말해 볼 짧은 문장 3개(서로 다른 장면).\n' +
    '- intro: 반말 2~3문장. "오늘은 ○○ 편이야."로 시작해서 무슨 이야기인지, 어떤 표현 2~3개를 왜 챙기면 좋은지.\n' +
    '- questions: 본문 내용 확인 영어 질문 3개와 짧은 영어 답.\n' +
    '- challenge: 오늘 표현을 써서 말해 볼 한국어 문장 5개(ko)와 모범 영어 답(en).\n' +
    `- writingPrompt: en은 영어 과제, ko는 반말 안내(오늘 표현 몇 개 이상 쓰기, ${L.sentences}).\n` +
    '- takeaway: 오늘 글의 한 줄 메시지(영어+한국어).\n' +
    '- listening: 같은 하위 상황의 다른 장면을 담은 대화. speakers 2~3명(name·role·gender), lines 12~20줄(speaker는 speakers의 name과 똑같이), ' +
    '대사는 실제 말투로 자연스럽게(짧은 반응·되묻기 포함). gaps 5개: line은 lines 배열에서 0부터 센 번호(첫 줄이 0), answer는 그 줄의 en에서 그대로 복사한 핵심 표현(2~5단어), 서로 다른 줄.' +
    'questions 3개(영어 질문·짧은 영어 답), expressions 3~5개(phrase·meaning 한국어·example 영어). intro는 반말 한두 문장으로 어떤 장면인지.';
  const user = [
    `주제: ${t.ko} (장르 표시: ${genreKo})`,
    `수준: ${level} (${L.ko}) — ${L.guide}`,
    `하위 상황: ${entry.subtopic}`,
    `제목: ${entry.title} / ${entry.titleKo}`,
    `이야기 각도: ${entry.angle}`,
    avoidPhrases.length ? `최근에 이미 가르친 표현(다시 고르지 말 것): ${avoidPhrases.join(', ')}` : '',
  ].filter(Boolean).join('\n');
  return { system, user };
}

/* ── 검증 ── */
function normQuote(s) {
  return String(s || '').replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').toLowerCase().trim();
}
function findMatch(paragraphs, match) {
  const m = normQuote(match);
  if (!m) return false;
  return (paragraphs || []).some(p => normQuote(p.en).includes(m));
}
/* 형광 후보 — match가 본문 글자와 조금 달라도 phrase(앞의 be·to 뗀 것 포함)로 다시 찾는다. 찾은 글자를 돌려준다 */
/* 형광 글자가 표현과 같은 단어를 하나 이상 품어야 한다(앞 4글자 비교 — checked/check). 'set aside'에 'save'가 걸리는 일 막기 */
const STOP = new Set(['the', 'and', 'someone', 'something', "one's", 'sb', 'sth', 'be', 'to', 'a', 'an', 'of', 'on', 'in', 'up', 'out', 'for', 'with', 'about']);
const stems = s => normQuote(s).split(/[^a-z']+/).filter(w => w.length >= 3 && !STOP.has(w)).map(w => w.slice(0, 4));
function sharesWord(match, phrase) {
  const p = new Set(stems(phrase));
  return !p.size || stems(match).some(w => p.has(w));
}
function resolveMatch(paragraphs, x) {
  const ph = String(x.phrase || '');
  const cands = [x.match, ph, ph.replace(/^(be|to)\s+/i, ''), ph.replace(/\s+(sb|sth|someone|something|one's)\b.*$/i, '')];
  for (const c of cands) if (String(c || '').trim().length >= 3 && sharesWord(c, ph) && findMatch(paragraphs, c)) return String(c).trim();
  return '';
}
function slugify(phrase) {
  return normQuote(phrase).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const wordCount = paras => paras.reduce((n, p) => n + String(p.en || '').split(/\s+/).filter(Boolean).length, 0);
const filled = (o, keys) => o && keys.every(k => String(o[k] ?? '').trim());

/**
 * 모델 출력 → 라이브러리 한 편. raw는 문자열(JSON) 또는 객체.
 * @returns {{ok:boolean, item?:object, errors:string[]}}
 */
function validateItem(raw, { id, topic, level, entry = {} }) {
  const errors = [];
  let d = raw;
  if (typeof raw === 'string') { try { d = JSON.parse(raw); } catch { return { ok: false, errors: ['JSON 형식이 아니에요'] }; } }
  if (!d || typeof d !== 'object') return { ok: false, errors: ['빈 결과'] };
  const L = LEVELS[level];
  const paragraphs = (d.paragraphs || []).filter(p => filled(p, ['en', 'ko']));
  if (paragraphs.length < L.paras[0] - 1 || paragraphs.length > L.paras[1] + 2) errors.push(`문단 수 ${paragraphs.length}(범위 ${L.paras.join('~')})`);
  const words = wordCount(paragraphs);
  if (words < L.words[0] * 0.85 || words > L.words[1] * 1.3) errors.push(`단어 수 ${words}(범위 ${L.words.join('~')})`);

  const exprs = (d.expressions || []).filter(x => filled(x, ['phrase', 'meaning', 'work', 'life', 'tip'])).slice(0, 10);
  if (exprs.length < 10) errors.push(`표현 ${exprs.length}개(10개 필요)`);
  let found = 0;
  const expressions = exprs.map(x => {
    const m = resolveMatch(paragraphs, x);
    if (m) found++;
    return { phrase: x.phrase, match: m, meaning: x.meaning, quote: x.quote || '', quoteKo: x.quoteKo || '',
      work: x.work, workKo: x.workKo || '', life: x.life, lifeKo: x.lifeKo || '', tip: x.tip,
      speak: (x.speak || []).filter(s => filled(s, ['en', 'ko'])).slice(0, 3) };
  });
  if (found < 8) errors.push(`형광 표현이 본문에서 ${found}개만 찾아짐(8개 이상 필요)`);

  const questions = (d.questions || []).filter(q => filled(q, ['q', 'a'])).slice(0, 3);
  const challenge = (d.challenge || []).filter(c => filled(c, ['ko', 'en'])).slice(0, 5);
  if (questions.length < 3) errors.push('내용 확인 질문 부족');
  if (challenge.length < 5) errors.push('스피킹 챌린지 부족');
  if (!filled(d.writingPrompt, ['en', 'ko'])) errors.push('쓰기 주제 없음');
  if (!filled(d.takeaway, ['en', 'ko'])) errors.push('오늘의 한 줄 없음');

  const ls = d.listening || {};
  const speakers = (ls.speakers || []).filter(s => filled(s, ['name', 'role']));
  const names = new Set(speakers.map(s => s.name));
  const lines = (ls.lines || []).filter(l => filled(l, ['speaker', 'en', 'ko']) && names.has(l.speaker));
  if (speakers.length < 2 || speakers.length > 3) errors.push(`듣기 화자 ${speakers.length}명`);
  if (lines.length < 12 || lines.length > 24) errors.push(`듣기 대사 ${lines.length}줄(12~20)`);
  /* 빈칸 — 번호가 한 칸 어긋나도 answer가 든 줄을 찾아 다시 맞춘다(한 줄에 빈칸 하나) */
  const used = new Set();
  const gaps = (ls.gaps || []).map(g => {
    const a = normQuote(g.answer);
    if (!a) return null;
    const hit = i => lines[i] && !used.has(i) && normQuote(lines[i].en).includes(a);
    const at = Number.isInteger(g.line) && hit(g.line) ? g.line : lines.findIndex((_, i) => hit(i));
    if (at < 0) return null;
    used.add(at);
    return { line: at, answer: g.answer };
  }).filter(Boolean).slice(0, 5);
  if (gaps.length < 4) errors.push(`듣기 빈칸 ${gaps.length}개`);
  const lq = (ls.questions || []).filter(q => filled(q, ['q', 'a'])).slice(0, 3);
  const lx = (ls.expressions || []).filter(x => filled(x, ['phrase', 'meaning', 'example'])).slice(0, 5);
  if (lq.length < 3) errors.push('듣기 질문 부족');
  if (lx.length < 3) errors.push('듣기 표현 부족');
  if (!String(d.title || '').trim()) errors.push('제목 없음');

  if (errors.length) return { ok: false, errors };
  const item = {
    id, topic, level, subtopic: entry.subtopic || '', title: d.title.trim(), titleKo: String(d.titleKo || '').trim(),
    reading: { genreKo: topic === 'culture' ? (entry.subtopic || TOPICS.culture.ko) : TOPICS[topic].ko, intro: String(d.intro || '').trim(),
      paragraphs, expressions, questions, challenge, writingPrompt: d.writingPrompt, takeaway: d.takeaway, words, audio: null },
    listening: { scenario: ls.scenario || '', scenarioKo: ls.scenarioKo || '', intro: ls.intro || '',
      speakers: speakers.map(s => ({ name: s.name, role: s.role, gender: s.gender === 'male' ? 'male' : 'female' })),
      lines: lines.map(l => ({ speaker: l.speaker, en: l.en, ko: l.ko })), gaps, questions: lq, expressions: lx, audio: null },
    createdAt: new Date().toISOString(),
  };
  return { ok: true, item, errors: [] };
}

module.exports = { TOPICS, LEVELS, levelOf, curriculumSchema, itemSchema, curriculumPrompt, itemPrompt, validateItem, findMatch, normQuote, slugify };
