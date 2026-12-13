'use strict';
/**
 * 나의 백과사전(12-06) — 내가 만난 지식을 분야 › 갈래 › 표제어로 엮고, 여행을 나라별로 묶는 순수 함수.
 * 서버가 원천(배달 이력·콘텐츠·내 기록·영어 bank·되새김)을 정규화해 넘기면 여기서 항목을 만든다.
 * 설계: docs/superpowers/specs/2026-12-06-encyclopedia-design.md
 */

const FIELDS = [
  { id: 'history', label: '역사' }, { id: 'leadership', label: '인문·리더십' }, { id: 'art', label: '미술·디자인' },
  { id: 'economy', label: '경제' }, { id: 'science', label: '과학' },
  { id: 'mech', label: '기계공학' }, { id: 'elec', label: '전기공학' }, { id: 'wisdom', label: '지혜' },
  { id: 'english', label: '영어' }, { id: 'library', label: '내 서재' },
];
const FIELD_RANK = Object.fromEntries(FIELDS.map((f, i) => [f.id, i]));
/* 작품 · 감상의 갈래와 만든 이 표기 — 서버 POST /api/items/book의 kind와 같은 목록 */
const WORK_KINDS = {
  book:    { branch: '읽은 책',     by: a => `${a} 지음` },
  movie:   { branch: '본 영화',     by: a => `${a} 감독` },
  exhibit: { branch: '전시 · 공연', by: a => a },
  media:   { branch: '글 · 영상',   by: a => a },
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 제목 → 표제어: ' — ' 앞부분, 끝의 '(…)' 하나를 뗀다 */
function headword(title) {
  let t = String(title || '').split(' — ')[0];
  t = t.replace(/\s*\([^()]*\)\s*$/, '');
  t = t.replace(/\s*\([A-Za-z][^()가-힣]*\)/g, '');   // 가운데 끼인 영어 괄호(예: 피드백 샌드위치 (Feedback Sandwich)와 그 한계)
  return t.trim();
}

/** 본문의 첫 문장(최대 140자) */
function firstSentence(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  const m = s.match(/^[\s\S]*?(?:다\.|요\.|\.\s|[.!?](?=\s|$))/);
  const one = (m ? m[0] : s).trim();
  return one.length > 140 ? one.slice(0, 139) + '…' : one;
}

/** 핵심 한 줄 — 깊이 읽기 lesson → 원본 lesson → 뜻 → 헤드라인 → 구절 → 본문 첫 문장 */
function coreLine(src = {}) {
  for (const k of ['deepLesson', 'lesson', 'meaning', 'headline', 'quote']) {
    const v = String(src[k] || '').trim();
    if (v) return v;
  }
  return firstSentence(src.summary);
}

function depthOf({ recalls = 0, mine = null } = {}) {
  if (mine && mine.text) return 3;
  return recalls > 0 ? 2 : 1;
}

/* 내가 쓴 생각 — '['로 시작하는 자동 문구는 뺀다(서버 _kmThoughtOf와 같은 규칙) */
const thoughtOf = it => { const t = String(it?.myInsight || '').trim(); return t && !t.startsWith('[') ? t : ''; };
const dateOfItem = it => {
  const d = String(it?.date || '').slice(0, 10);
  return DATE_RE.test(d) ? d : String(it?.createdAt || '').slice(0, 10);
};

/** 내 항목 목록 */
function collectEntries({ sources = {}, got = {}, since = '0000-00-00', today = '9999-12-31', items = [], recalls = {}, bank = [], courses = {}, answers = {}, aliases = {} } = {}) {
  /* 연재로 합쳐진 옛 편(aliases: 옛 id → 연재 편 id)은 연재 편 항목으로 모은다 — 같은 주제가 두 번 나오지 않게 */
  const main = id => (aliases[id] && sources[aliases[id]] ? aliases[id] : id);
  const map = new Map();
  const ensure = (id, base) => {
    let e = map.get(id);
    if (!e) { e = { id, ...base, mine: null, recalls: 0, depth: 1, _thoughts: [] }; map.set(id, e); }
    return e;
  };
  const fromSource = (id, first) => {
    const s = sources[id];
    const e = ensure(id, { word: s.word, field: s.field, branch: s.branch, branchOrder: s.branchOrder ?? 0, order: s.order ?? 0, kind: s.kind || '', first, core: s.core || '' });
    if (first && (!e.first || first < e.first)) e.first = first;
    return e;
  };

  // (1) 받은 편 — 가입일 이후·오늘까지, 원천에 있는 것만
  for (const [rawId, d] of Object.entries(got)) {
    const id = main(rawId);
    if (!sources[id] || !DATE_RE.test(d) || d < since || d > today) continue;
    fromSource(id, d);
  }
  // (2) 내 기록 — 원천 편에 붙거나, 아니면 내 서재
  for (const it of items) {
    if (!it || it.contentType === 'life' || it.type === 'daily_delivery') continue;
    const d = dateOfItem(it);
    const sid = it.feedData?.item_id ? main(it.feedData.item_id) : undefined;
    let e;
    if (sid && sources[sid]) e = fromSource(sid, d);
    else if (it.contentType === 'book') {
      /* 작품 · 감상(12-06) — 내 서재 › 읽은 책·본 영화·전시 · 공연·글 · 영상(담은 글보다 위), 핵심 한 줄 = 만든 이,
         내 생각은 아래 (4)에서 내 언어로. 모르는 kind는 책으로 */
      const w = WORK_KINDS[it.book?.kind] || WORK_KINDS.book;
      const au = String(it.book?.author || '').trim();
      e = ensure(it.id, { word: String(it.title || '').trim() || '제목 없는 작품', field: 'library', branch: w.branch, branchOrder: -1, order: 0, kind: 'book', first: d,
        core: au ? w.by(au) : '' });
    } else {
      const word = String(it.title || '').trim() || String(it.text || '').trim().slice(0, 30);
      e = ensure(it.id, { word, field: 'library', branch: '담은 글', branchOrder: 0, order: 0, kind: 'library', first: d,
        core: coreLine({ summary: it.summary || it.analysis?.summary || it.text }) });
    }
    const t = thoughtOf(it);
    if (t) e._thoughts.push({ text: t, date: d, itemId: it.id });
    e._items = (e._items || []).concat(it.id);
  }
  // (3) 영어 — 익힌 표현만
  for (const b of bank) {
    if (!b || b.status !== 'mastered' || !b.slug) continue;
    ensure(`en:${b.slug}`, { word: b.phrase || b.slug, field: 'english', branch: '익힌 표현', branchOrder: 0, order: 0, kind: 'english', first: b.date || '', core: b.meaning || '' });
  }
  // (3-1) 수문장 답(2단계) — 답이 있는 과정은 과정 항목(표제어 = 과정 이름, 갈래 맨 위, 핵심 한 줄 = 물음)
  for (const [cid, a] of Object.entries(answers || {})) {
    const c = courses[cid]; if (!c || !a || !String(a.text || '').trim()) continue;
    const e = ensure(`course:${cid}`, { word: c.title, field: c.field, branch: c.title, branchOrder: c.branchOrder ?? 0, order: -1, kind: 'course', first: a.date || '', core: c.ask || '' });
    e._thoughts.push({ text: String(a.text).trim(), date: a.date || '', itemId: null });
  }
  // (4) 내 언어·되새김·깊이
  return [...map.values()].map(e => {
    const th = e._thoughts.sort((a, b) => b.date.localeCompare(a.date));
    const mine = th.length ? { text: th[0].text, count: th.length, itemId: th[0].itemId } : null;
    const rc = recalls[e.id]?.count || 0;
    const { _thoughts, _items, ...rest } = e;
    return { ...rest, mine, recalls: rc, depth: depthOf({ recalls: rc, mine }), savedItemId: _items ? _items[0] : null };
  });
}

/** 분야 › 갈래 › 항목 */
function groupKnowledge(entries = []) {
  const byField = new Map();
  for (const e of entries) {
    if (!byField.has(e.field)) byField.set(e.field, new Map());
    const br = byField.get(e.field);
    if (!br.has(e.branch)) br.set(e.branch, { id: e.branch, label: e.branch, order: e.branchOrder ?? 0, entries: [] });
    br.get(e.branch).entries.push(e);
  }
  return [...byField.entries()]
    .sort((a, b) => (FIELD_RANK[a[0]] ?? 99) - (FIELD_RANK[b[0]] ?? 99))
    .map(([fid, br]) => {
      const branches = [...br.values()]
        .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, 'ko'))
        .map(b => ({ id: b.id, label: b.label, count: b.entries.length,
          entries: b.entries.sort((x, y) => (x.order ?? 0) - (y.order ?? 0) || String(x.first).localeCompare(String(y.first))) }));
      const label = (FIELDS.find(f => f.id === fid) || { label: fid }).label;
      return { id: fid, label, count: branches.reduce((n, b) => n + b.count, 0), branches };
    });
}

function filterYear(list = [], year = 'all', dateKey = 'first') {
  if (!year || year === 'all') return list.slice();
  return list.filter(x => String(x[dateKey] || '').startsWith(String(year)));
}

function yearsOf(entries = []) {
  return [...new Set(entries.map(e => String(e.first || '').slice(0, 4)).filter(y => /^\d{4}$/.test(y)))].sort().reverse();
}

function countsOf(entries = []) {
  return { entries: entries.length, recalled: entries.filter(e => (e.recalls || 0) > 0).length, mine: entries.filter(e => e.depth === 3).length };
}

/** 여행권 — 같은 나라·이틀 이내 = 한 여행(연대기 tripsOf와 같은 규칙), 장소 없는 기록은 그 밖의 하루 */
function groupTravel(lifeItems = []) {
  const brief = it => ({ id: it.id, date: dateOfItem(it), text: String(it.text || it.title || '').split('\n')[0].slice(0, 80), photo: (it.life?.photos || [])[0] || '' });
  const placed = lifeItems.filter(it => it?.life?.place?.code)
    .sort((a, b) => dateOfItem(a).localeCompare(dateOfItem(b)) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  const byCode = new Map();
  for (const it of placed) {
    const p = it.life.place, d = dateOfItem(it);
    if (!byCode.has(p.code)) byCode.set(p.code, { code: p.code, name: p.name || p.code, trips: [] });
    const c = byCode.get(p.code), last = c.trips[c.trips.length - 1];
    const gap = last ? (new Date(d) - new Date(last.to)) / 86400000 : Infinity;
    if (last && gap <= 2) { last.to = d; last.items.push(brief(it)); if (p.city && !last.cities.includes(p.city)) last.cities.push(p.city); last.photos += (it.life.photos || []).length; }
    else c.trips.push({ from: d, to: d, cities: p.city ? [p.city] : [], photos: (it.life.photos || []).length, items: [brief(it)] });
  }
  const countries = [...byCode.values()].map(c => {
    c.trips.forEach(t => { t.days = Math.round((new Date(t.to) - new Date(t.from)) / 86400000) + 1; });
    return { ...c, last: c.trips[c.trips.length - 1].to };
  }).sort((a, b) => b.last.localeCompare(a.last));
  const otherDays = lifeItems
    .filter(it => it && !it.life?.place?.code && (String(it.text || '').trim() || (it.life?.photos || []).length))
    .map(brief).sort((a, b) => b.date.localeCompare(a.date));
  return { countries, otherDays };
}

/**
 * 공유 보기(3단계) — 로그인 없이 보는 화면에 내보낼 것만 새로 만든다.
 * 내 문장은 public이면서 대표(featured)인 것만, 최대 5개. id·핵심 한 줄·날짜·여행권은 넣지 않는다.
 * 화면에서 가리는 게 아니라 여기서 아예 빼므로, 서버 응답에 비공개 문장이 실릴 길이 없다.
 */
function shareView(entries = [], { public: pub = {}, featured = [] } = {}, year = 'all') {
  const labelOf = fid => (FIELDS.find(f => f.id === fid) || { label: fid }).label;
  const byId = new Map(entries.map(e => [e.id, e]));
  const quotes = [];
  for (const id of featured) {
    const e = byId.get(id);
    if (!e || !pub[id] || !e.mine?.text) continue;
    quotes.push({ word: e.word, field: labelOf(e.field), text: e.mine.text });
    if (quotes.length >= 5) break;
  }
  const depth = { 1: 0, 2: 0, 3: 0 };
  entries.forEach(e => { depth[e.depth] = (depth[e.depth] || 0) + 1; });
  const fields = groupKnowledge(entries).map(f => ({ label: f.label, count: f.count }));
  const headwords = groupKnowledge(entries).flatMap(f => f.branches.flatMap(b => b.entries.map(e => ({ word: e.word, field: f.label, branch: b.label, depth: e.depth }))));
  return { year, counts: countsOf(entries), depth, fields, quotes, headwords };
}

module.exports = { FIELDS, WORK_KINDS, headword, coreLine, depthOf, collectEntries, groupKnowledge, filterYear, yearsOf, countsOf, groupTravel, shareView };
