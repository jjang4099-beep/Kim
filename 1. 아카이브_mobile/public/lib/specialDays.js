/**
 * 소중한 날(11-30) — 생일·기념일·기일의 다음 날짜·남은 날·몇 번째, 음력 포함(순수).
 * 음력은 ICU 한국 달력(Intl 'ko-KR-u-ca-dangi')으로 바꾼다 — 따로 표를 두지 않는다.
 * 테스트: scripts/tests/special-days.test.js
 */
'use strict';

const KINDS = { birthday: '생일', anniversary: '기념일', memorial: '기일', etc: '그 밖의 날' };
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

let _fmt = null;
function lunarOf(dateStr) {
  _fmt = _fmt || new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { year: 'numeric', month: 'numeric', day: 'numeric' });
  const parts = Object.fromEntries(_fmt.formatToParts(parse(dateStr)).map(p => [p.type, p.value]));
  const leap = /윤/.test(parts.month);
  return { month: Number(String(parts.month).replace(/\D/g, '')), day: Number(parts.day), leap };
}

/** 양력 year 안에서 음력 month/day(윤달 아님)가 되는 날. 그해 그 달이 29일까지면 29일로 */
function solarOfLunar(year, month, day) {
  let fallback = null;
  for (let d = new Date(year, 0, 1, 12); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    const k = keyOf(d), l = lunarOf(k);
    if (l.leap || l.month !== month) continue;
    if (l.day === day) return k;
    if (day === 30 && l.day === 29) fallback = k;
  }
  return fallback;
}

function occurrenceIn(entry, year) {
  if (entry.lunar) return solarOfLunar(year, entry.month, entry.day);
  const last = new Date(year, entry.month, 0).getDate();   // 2월 29일 → 평년엔 28일
  return `${year}-${pad(entry.month)}-${pad(Math.min(entry.day, last))}`;
}

/** 오늘 이후(오늘 포함) 가장 가까운 날 */
function nextOccurrence(entry, today) {
  const y = Number(String(today).slice(0, 4));
  for (const yy of [y, y + 1]) {
    const date = occurrenceIn(entry, yy);
    if (date && date >= today) {
      const nth = entry.year ? yy - entry.year : null;
      return { date, daysLeft: daysBetween(today, date), nth: nth && nth > 0 ? nth : null };
    }
  }
  return null;
}

/** 지난 n년 동안 그날이 양력으로 언제였는지 — 그날의 기록을 찾을 때 */
function pastOccurrences(entry, today, years = 5) {
  const y = Number(String(today).slice(0, 4)), out = [];
  for (let yy = y; yy > y - years - 1; yy--) {
    const date = occurrenceIn(entry, yy);
    if (date && date < today) out.push(date);
  }
  return out.slice(0, years);
}

function upcoming(entries, today) {
  return (entries || []).map(e => ({ ...e, next: nextOccurrence(e, today), past: pastOccurrences(e, today) }))
    .filter(e => e.next).sort((a, b) => a.next.daysLeft - b.next.daysLeft);
}

/** 입력 검사 — { ok, entry } 또는 { ok:false, error } */
function validateDay(b = {}) {
  const title = String(b.title || '').replace(/\s+/g, ' ').trim();
  if (!title) return { ok: false, error: '무슨 날인지 적어 주세요' };
  if (title.length > 40) return { ok: false, error: '이름은 40자 안으로 적어 주세요' };
  const month = Number(b.month), day = Number(b.day);
  if (!(month >= 1 && month <= 12) || !(day >= 1 && day <= 31)) return { ok: false, error: '날짜를 골라 주세요' };
  if (!b.lunar && day > new Date(2024, month, 0).getDate()) return { ok: false, error: '없는 날짜예요' };
  if (b.lunar && day > 30) return { ok: false, error: '음력은 30일까지예요' };
  const year = b.year ? Number(b.year) : null;
  if (year !== null && !(year >= 1900 && year <= 2100)) return { ok: false, error: '처음 해를 다시 확인해 주세요' };
  const phone = String(b.phone || '').trim();
  if (phone && !/^[0-9+\-\s()]{3,20}$/.test(phone)) return { ok: false, error: '연락처는 숫자로 적어 주세요' };
  const kind = KINDS[b.kind] ? b.kind : 'etc';
  const remind = (Array.isArray(b.remind) ? b.remind : []).filter(r => ['d0', 'd1', 'd7'].includes(r));
  return { ok: true, entry: { title, kind, month, day, lunar: !!b.lunar, year, phone, person: String(b.person || '').trim().slice(0, 20), remind } };
}

module.exports = { KINDS, lunarOf, solarOfLunar, occurrenceIn, nextOccurrence, pastOccurrences, upcoming, validateDay };
