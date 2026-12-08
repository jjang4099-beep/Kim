'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Y = require('../../public/lib/yearIssue');

const brief = (date, text) => ({ id: date, date, text, photo: '' });
function ency() {
  return {
    counts: { entries: 12, recalled: 4, mine: 3 },
    knowledge: [
      { id: 'history', label: '역사', count: 7, branches: [{ entries: [
        { id: 'a', word: '세종', depth: 3, featured: false, mine: { text: '듣는 왕' } },
        { id: 'b', word: '한글', depth: 3, featured: true, mine: { text: '백성의 글자' } },
        { id: 'c', word: '측우기', depth: 2 }, { id: 'd', word: '장영실', depth: 1 }] }] },
      { id: 'science', label: '과학', count: 3, branches: [{ entries: [{ id: 'e', word: '피', depth: 3, mine: { text: '<img src=x>' } }] }] },
      { id: 'economy', label: '경제', count: 1, branches: [] },
      { id: 'mech', label: '기계공학', count: 1, branches: [] },
    ],
    travel: {
      countries: [{ name: '일본', trips: [{ items: [brief('2026-04-02', '교토 아침')] }] }],
      otherDays: [brief('2026-11-30', '첫눈'), brief('2026-10-01', ''), brief('2026-06-01', '장마 시작')],
    },
  };
}
const review = { days: 140, photos: 30, lifeCount: 9, aiReview: '올해 당신은…' };

test('issueFacts: 장마다 숫자·목록을 모은다', () => {
  const f = Y.issueFacts({ ency: ency(), review, relics: [{ name: '베어링', glyph: 'bearing' }], year: 2026 });
  assert.strictEqual(f.cover.days, 140);
  assert.deepStrictEqual([f.learned.entries, f.learned.recalled, f.learned.mine], [12, 4, 3]);
  assert.deepStrictEqual(f.learned.depth, { 1: 1, 2: 1, 3: 3 });
  assert.deepStrictEqual(f.learned.fields.map(x => x.label), ['역사', '과학', '경제']);   // 많이 읽은 셋
  assert.deepStrictEqual(f.places.countries, ['일본']);
  assert.strictEqual(f.places.diaries, 9);
  assert.deepStrictEqual(f.places.scenes.map(s => s.date), ['2026-11-30', '2026-06-01', '2026-04-02']);   // 글 있는 최근 셋
  assert.strictEqual(f.words.quotes[0].word, '한글');   // 대표 문장 먼저
  assert.strictEqual(f.words.quotes.length, 3);
  assert.strictEqual(f.letter.text, '올해 당신은…');
  for (const k of ['learned', 'places', 'words', 'letter']) assert.strictEqual(f[k].invite, '');
});

test('issueFacts: 빈 기록이면 장마다 초대 한 줄(장은 숨기지 않는다)', () => {
  const f = Y.issueFacts({ ency: {}, review: {}, relics: [], year: 2026 });
  assert.strictEqual(f.cover.days, 0);
  for (const k of ['learned', 'places', 'words', 'letter']) assert.ok(f[k].invite.length > 5, k);
});

test('endingLines: 받침에 맞춰 이었습니다/였습니다, 0인 숫자는 다른 숫자로', () => {
  const f = Y.issueFacts({ ency: { counts: { entries: 5, recalled: 2, mine: 0 }, travel: { countries: [{ name: '일본', trips: [] }], otherDays: [] } }, review: { days: 20 }, relics: [], year: 2026 });
  const a = Y.endingLines({ persona: { title: '밤의 독서가', sub: 's' }, facts: f, year: 2026 });
  assert.strictEqual(a.lead, '2026년의 당신은');
  assert.strictEqual(a.tail, '였습니다');
  assert.deepStrictEqual(a.stats.map(s => s.label), ['기록한 날', '표제어', '다녀온 나라']);
  assert.strictEqual(a.footer, '아카이브 · 하루 5분, 나만의 백과사전');
  assert.strictEqual(Y.endingLines({ persona: { title: '여행 기록관', sub: '' }, facts: f, year: 2026 }).tail, '이었습니다');
});

test('wrapText: 낱말 경계에서 줄을 나누고, 긴 낱말은 자른다', () => {
  assert.deepStrictEqual(Y.wrapText('바람과 장면을 모으는 여행 기록가', 8), ['바람과 장면을', '모으는 여행', '기록가']);
  assert.deepStrictEqual(Y.wrapText('가나다라마바사아자', 4), ['가나다라', '마바사아', '자']);
  assert.deepStrictEqual(Y.wrapText('', 5), []);
});

test('issueFacts: 기록한 날 = 회고의 날 수와 (지식·일기 날짜 모음) 가운데 큰 쪽 — 저장한 지식도 기록한 날', () => {
  const e = { counts: { entries: 3 }, knowledge: [{ label: '역사', count: 3, branches: [{ entries: [{ date: '2026-03-01', depth: 1 }, { date: '2026-03-01', depth: 1 }, { date: '2026-05-02', depth: 1 }] }] }],
    travel: { countries: [], otherDays: [brief('2026-05-02', '비'), brief('2026-07-07', '여름')] } };
  assert.strictEqual(Y.issueFacts({ ency: e, review: { days: 1 }, year: 2026 }).cover.days, 3);
  assert.strictEqual(Y.issueFacts({ ency: e, review: { days: 9 }, year: 2026 }).cover.days, 9);
});
