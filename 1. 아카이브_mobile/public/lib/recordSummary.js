/**
 * 홈 [나의 기록] 요약 — 순수 함수(연속일·이번 주 7칸·이번 달 수·이번 주 내 문장).
 * 설계: docs/superpowers/specs/2026-11-29-app-restructure-design.md §6.1 · 테스트: scripts/tests/record-summary.test.js
 * doneMap = { 'YYYY-MM-DD': { knowledge:true, english:true, … } } (db/dailyDone.js)
 */
'use strict';

const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return keyOf(d); };
const filled = (map, k) => !!map && !!map[k] && Object.values(map[k]).some(Boolean);

/** 하나라도 끝낸 날이 이어진 수. 오늘 아직이면 어제부터 센다 */
function streak(doneMap, today) {
  let k = filled(doneMap, today) ? today : addDays(today, -1), n = 0;
  while (filled(doneMap, k)) { n++; k = addDays(k, -1); }
  return n;
}

/** 이번 주(월~일) 7칸 */
function week(doneMap, today) {
  const t = parse(today), dow = (t.getDay() + 6) % 7;   // 월=0
  const mon = addDays(today, -dow);
  return ['월', '화', '수', '목', '금', '토', '일'].map((label, i) => {
    const date = addDays(mon, i);
    return { date, label, done: filled(doneMap, date), today: date === today, future: date > today };
  });
}

const dateOfItem = it => String(it.date || it.createdAt || '').slice(0, 10);

/** 이번 달 담은 지식·남긴 메모 수 + 이번 주(최근 7일) 가장 최근에 남긴 내 문장 */
function summarize(items, today) {
  const ym = today.slice(0, 7), weekAgo = addDays(today, -6);
  const mine = (items || []).filter(it => it && it.type !== 'daily_delivery');
  const month = mine.filter(it => dateOfItem(it).startsWith(ym));
  const memos = month.filter(it => String(it.myInsight || '').trim());
  const recent = mine
    .filter(it => String(it.myInsight || '').trim() && dateOfItem(it) >= weekAgo && dateOfItem(it) <= today)
    .sort((a, b) => String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date)))[0];
  const text = recent ? String(recent.myInsight).trim().replace(/\s+/g, ' ') : '';
  /* 이정표 — 가장 최근의 라이프·여행 기록 하나(11-29: "경험한 기록이 이정표처럼 나를 이끌어 주기를") */
  const life = mine.filter(it => (it.category === 'life' || it.contentType === 'life') && dateOfItem(it) <= today)
    .sort((a, b) => String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date)))[0];
  const lifeText = life ? String(life.title || life.life?.place || life.summary || life.text || '').replace(/\s+/g, ' ').trim() : '';
  return {
    milestone: lifeText ? { text: lifeText.length > 60 ? lifeText.slice(0, 58) + '…' : lifeText, date: dateOfItem(life) } : null,
    month: { saved: month.length, memos: memos.length },
    sentence: recent ? { text: text.length > 140 ? text.slice(0, 138) + '…' : text, date: dateOfItem(recent), title: String(recent.title || recent.analysis?.title || recent.summary || recent.text || '').replace(/\s+/g, ' ').trim().slice(0, 30) } : null,
  };
}

module.exports = { streak, week, summarize, addDays };
