/**
 * 매일 영어 — 오늘 주제 정하기·한 편 고르기(순수). 설계: docs/superpowers/specs/2026-11-28-english-daily-design.md §6
 * 테스트: scripts/tests/english-plan.test.js
 */
'use strict';

const OPEN = ['daily', 'travel', 'business', 'culture'];   // 뉴스는 웹 검색 파이프와 함께 연다
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** 고른 주제 중 열린 것만. 하나도 없으면 교양 */
function openTopics(topics) {
  const t = (Array.isArray(topics) ? topics : []).filter(x => OPEN.includes(x));
  return t.length ? t : ['culture'];
}

/** 오늘 주제 — 요일 지정이면 그 요일 주제(빠졌으면 첫째), 랜덤이면 어제와 다른 주제 */
function todayTopic(profile = {}, date, lastTopic = null, rnd = Math.random) {
  const open = openTopics(profile.topics);
  if (profile.mode === 'weekday') {
    const [y, m, d] = String(date).split('-').map(Number);
    const t = profile.weekday?.[DAYS[new Date(y, m - 1, d).getDay()]];
    return open.includes(t) ? t : open[0];
  }
  const pool = open.length > 1 ? open.filter(t => t !== lastTopic) : open;
  return pool[Math.floor(rnd() * pool.length)] || open[0];
}

/** 그 조합에서 안 읽은 첫 편 → 다른 고른 주제의 안 읽은 편 → 가장 오래전에 읽은 편(reused) */
function pickItem(combo = [], others = [], read = {}) {
  const fresh = combo.find(i => !read[i.id]) || others.find(i => !read[i.id]);
  if (fresh) return { item: fresh, reused: false };
  const all = [...combo, ...others];
  if (!all.length) return null;
  const oldest = all.slice().sort((a, b) => String(read[a.id]).localeCompare(String(read[b.id])))[0];
  return { item: oldest, reused: true };
}

module.exports = { OPEN, DAYS, openTopics, todayTopic, pickItem };
