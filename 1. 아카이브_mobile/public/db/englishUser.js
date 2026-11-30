'use strict';
/* 매일 영어 — 유저 기록(프로필·오늘 배정·읽은 글·표현 뱅크). userId는 항상 첫 인자(유저 격리).
   { [userId]: { profile, assigned:{date:{itemId,topic,level,reused}}, read:{itemId:date}, bank:{slug:{…}} } } */
const path = require('path');
const { readJSON, writeJSON } = require('../lib/jsonStore');
const { slugify } = require('../lib/englishLibrary');

const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(_DATA_DIR, 'english_users.json');
const KEEP_DAYS = 400;

const DEFAULT_PROFILE = {
  level: 'intermediate', topics: ['daily', 'travel', 'business', 'culture'], mode: 'random',
  weekday: { mon: 'business', tue: 'daily', wed: 'travel', thu: 'business', fri: 'culture', sat: 'daily', sun: 'culture' },
  notifyTime: '18:00', goalText: '', tier: 'basic',
};

const _all = () => readJSON(FILE, {});
function _user(all, userId) { return all[userId] || (all[userId] = {}); }

function getProfile(userId) { return _all()[userId]?.profile || null; }
function setProfile(userId, patch) {
  const all = _all(), u = _user(all, userId);
  u.profile = { ...DEFAULT_PROFILE, ...(u.profile || {}), ...patch, updatedAt: new Date().toISOString() };
  writeJSON(FILE, all);
  return u.profile;
}

function getAssigned(userId, date) { return _all()[userId]?.assigned?.[date] || null; }
function setAssigned(userId, date, a) {
  const all = _all(), u = _user(all, userId);
  u.assigned = { ...(u.assigned || {}), [date]: a };
  Object.keys(u.assigned).sort().slice(0, -KEEP_DAYS).forEach(d => delete u.assigned[d]);
  writeJSON(FILE, all);
}
function lastTopic(userId, beforeDate) {
  const a = _all()[userId]?.assigned || {};
  const k = Object.keys(a).filter(d => d < beforeDate).sort().pop();
  return k ? a[k].topic : null;
}

function readMap(userId) { return _all()[userId]?.read || {}; }
function markRead(userId, itemId, date) {
  const all = _all(), u = _user(all, userId);
  u.read = { ...(u.read || {}), [itemId]: (u.read || {})[itemId] || date };
  writeJSON(FILE, all);
}

/** 표현 뱅크에 넣기 — 같은 표현은 slug로 합쳐 만난 날·출처만 더한다. 새로 들어간 수를 돌려준다 */
function addToBank(userId, expressions, source, date) {
  const all = _all(), u = _user(all, userId), bank = u.bank || (u.bank = {});
  let added = 0;
  for (const x of expressions || []) {
    const slug = slugify(x.phrase); if (!slug) continue;
    const b = bank[slug];
    if (!b) { bank[slug] = { slug, phrase: x.phrase, meaning: x.meaning || '', example: x.example || '', sources: [source], seenDates: [date], status: 'new', confused: false, updatedAt: new Date().toISOString() }; added++; }
    else {
      if (!b.sources.includes(source)) b.sources.push(source);
      if (!b.seenDates.includes(date)) b.seenDates.push(date);
    }
  }
  writeJSON(FILE, all);
  return added;
}
function listBank(userId) {
  return Object.values(_all()[userId]?.bank || {}).sort((a, b) => String(b.seenDates.at(-1)).localeCompare(String(a.seenDates.at(-1))));
}
function setBankState(userId, slug, { status, confused } = {}) {
  const all = _all(), b = all[userId]?.bank?.[slug];
  if (!b) return null;
  if (status === 'new' || status === 'mastered') { b.status = status; if (status === 'mastered') b.confused = false; }
  if (typeof confused === 'boolean') { b.confused = confused; if (confused) b.status = 'new'; }
  b.updatedAt = new Date().toISOString();
  writeJSON(FILE, all);
  return b;
}

module.exports = { DEFAULT_PROFILE, getProfile, setProfile, getAssigned, setAssigned, lastTopic, readMap, markRead, addToBank, listBank, setBankState };
