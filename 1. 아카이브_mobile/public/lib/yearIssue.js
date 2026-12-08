/**
 * 연말 특별호 "나의 2026" — 장별 데이터·엔딩 카드 글줄(브라우저·노드 공용, 순수 함수).
 * 설계: docs/superpowers/specs/2026-12-08-year-issue-design.md · 테스트: scripts/tests/year-issue.test.js
 * 화면·캔버스는 public/js/yearissue.js(Mob._yearIssue로 이 모듈을 쓴다).
 */
(function () {
  'use strict';

  const FOOTER = '아카이브 · 하루 5분, 나만의 백과사전';
  const INVITE = {
    learned: '내년엔 여기에 읽은 지식이 한 칸씩 쌓여요.',
    places: '내년엔 여기에 다녀온 곳과 남긴 날이 쌓여요.',
    words: '마음에 남은 지식에 내 생각을 한 줄 적으면 여기에 모여요.',
    letter: '기록이 조금 더 쌓이면 한 해를 돌아보는 편지가 여기에 도착해요.',
  };

  const entriesOf = ency => (ency?.knowledge || []).flatMap(f => (f.branches || []).flatMap(b => b.entries || []));
  const hasBatchim = word => {
    const c = String(word || '').trim().slice(-1).charCodeAt(0);
    return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0;
  };

  /** 장별 데이터 — ency: /api/encyclopedia?year=, review: /api/chronicle/review/:year, relics: 완주한 과정의 보물 */
  function issueFacts({ ency = {}, review = {}, relics = [], year } = {}) {
    const counts = ency.counts || {};
    const list = entriesOf(ency);
    const depth = { 1: 0, 2: 0, 3: 0 };
    list.forEach(e => { if (depth[e.depth] !== undefined) depth[e.depth]++; });
    const fields = (ency.knowledge || []).filter(f => f.count > 0)
      .slice().sort((a, b) => b.count - a.count).slice(0, 3).map(f => ({ label: f.label, count: f.count }));
    const learned = { entries: counts.entries || 0, recalled: counts.recalled || 0, mine: counts.mine || 0, depth, fields, relics: relics.slice() };
    learned.invite = learned.entries || relics.length ? '' : INVITE.learned;

    const travel = ency.travel || {};
    const countries = (travel.countries || []).map(c => c.name);
    const briefs = [...(travel.countries || []).flatMap(c => (c.trips || []).flatMap(t => t.items || [])), ...(travel.otherDays || [])];
    const scenes = briefs.filter(b => String(b.text || '').trim())
      .sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3)
      .map(b => ({ date: b.date, text: String(b.text).trim() }));
    const places = { countries, diaries: review.lifeCount || 0, photos: review.photos || 0, scenes };
    places.invite = countries.length || places.diaries || scenes.length ? '' : INVITE.places;

    const withMine = list.filter(e => e.mine && String(e.mine.text || '').trim());
    const quotes = [...withMine.filter(e => e.featured), ...withMine.filter(e => !e.featured)].slice(0, 3)
      .map(e => ({ word: e.word, text: String(e.mine.text).trim() }));
    const words = { quotes, invite: quotes.length ? '' : INVITE.words };

    /* 기록한 날 — 연대기 회고는 배달 저장분을 빼고 세므로, 지식(처음 담은 날)·일기 날짜 모음과 견줘 큰 쪽 */
    const dates = new Set([...list.map(e => e.first || e.date), ...briefs.map(b => b.date)].filter(d => /^\d{4}-\d{2}-\d{2}/.test(String(d || ''))).map(d => String(d).slice(0, 10)));
    const text = String(review.aiReview || '').trim();
    return { year, cover: { days: Math.max(review.days || 0, dates.size) }, learned, places, words, letter: { text, invite: text ? '' : INVITE.letter } };
  }

  /** 엔딩 카드 글줄 — 비공개 문장은 넣지 않는다(칭호·숫자만) */
  function endingLines({ persona = {}, facts, year } = {}) {
    const f = facts || issueFacts({ year });
    const pool = [
      [f.cover.days, '기록한 날'], [f.learned.entries, '표제어'], [f.learned.mine, '내 언어'],
      [f.places.countries.length, '다녀온 나라'], [f.places.diaries, '남긴 일기'], [f.learned.recalled, '되새김'], [f.learned.relics.length, '보물'],
    ];
    const stats = pool.filter(([n]) => n > 0).slice(0, 3).map(([n, label]) => ({ n, label }));
    const title = String(persona.title || '').trim();
    return { lead: `${year}년의 당신은`, title, tail: hasBatchim(title) ? '이었습니다' : '였습니다', stats, sub: String(persona.sub || ''), footer: FOOTER };
  }

  /** 줄 나누기 — 낱말 경계 우선, 한 줄보다 긴 낱말은 자른다 */
  function wrapText(text, maxChars) {
    const lines = [];
    let cur = '';
    for (const w of String(text || '').split(/\s+/).filter(Boolean)) {
      let word = w;
      while (word.length > maxChars) {
        if (cur) { lines.push(cur); cur = ''; }
        lines.push(word.slice(0, maxChars)); word = word.slice(maxChars);
      }
      if (!word) continue;
      if (!cur) cur = word;
      else if ((cur + ' ' + word).length <= maxChars) cur += ' ' + word;
      else { lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  const Y = { issueFacts, endingLines, wrapText, FOOTER };
  if (typeof module !== 'undefined' && module.exports) module.exports = Y;
  else if (typeof Mob !== 'undefined') Mob._yearIssue = Y;   // eslint-disable-line no-undef
})();
