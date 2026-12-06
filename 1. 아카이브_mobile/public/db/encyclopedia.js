'use strict';
/* 나의 백과사전 저장(12-06) — 되새김 기록·수문장 답·공개 문장·공유 링크. userId는 항상 첫 인자(유저 격리).
   { [userId]: { recalls:{[entryId]:{first,last,count}}, answers:{}, public:{}, featured:[], share:null } }
   1단계는 되새김만 쓴다. 나중에 관리형 DB로 옮길 때 이 파일만 바꾸면 되도록 라우트는 여기 함수만 부른다. */
const path = require('path');
const { readJSON, writeJSON } = require('../lib/jsonStore');

const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(_DATA_DIR, 'encyclopedia.json');
const ID_RE = /^[\w:.-]{1,80}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const blank = () => ({ recalls: {}, answers: {}, public: {}, featured: [], share: null });

function getState(userId) {
  const u = readJSON(FILE, {})[userId];
  return { ...blank(), ...(u || {}) };
}

function markRecall(userId, entryId, date) {
  if (!userId || !ID_RE.test(String(entryId || '')) || !DATE_RE.test(String(date || ''))) return null;
  const all = readJSON(FILE, {});
  const u = all[userId] || (all[userId] = blank());
  u.recalls = u.recalls || {};
  const prev = u.recalls[entryId];
  u.recalls[entryId] = prev
    ? { first: prev.first, last: date > prev.last ? date : prev.last, count: (prev.count || 0) + 1 }
    : { first: date, last: date, count: 1 };
  writeJSON(FILE, all);
  return u.recalls[entryId];
}

/* 수문장 답(2단계) — 과정마다 하나, 고쳐 쓰면 덮어쓰고 처음 답한 날은 지킨다 */
const COURSE_RE = /^[\w-]{1,40}$/;
function setAnswer(userId, courseId, text, date) {
  const t = String(text ?? '').trim();
  if (!userId || !COURSE_RE.test(String(courseId || '')) || !DATE_RE.test(String(date || '')) || !t || t.length > 200) return null;
  const all = readJSON(FILE, {});
  const u = all[userId] || (all[userId] = blank());
  u.answers = u.answers || {};
  const prev = u.answers[courseId];
  u.answers[courseId] = { text: t, date: prev?.date || date, updatedAt: new Date().toISOString() };
  writeJSON(FILE, all);
  return u.answers[courseId];
}

module.exports = { getState, markRecall, setAnswer };
