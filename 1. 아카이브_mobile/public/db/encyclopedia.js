'use strict';
/* 나의 백과사전 저장(12-06) — 되새김 기록·수문장 답·공개 문장·공유 링크. userId는 항상 첫 인자(유저 격리).
   { [userId]: { recalls:{[entryId]:{first,last,count}}, answers:{}, public:{}, featured:[], share:null } }
   1단계는 되새김만 쓴다. 나중에 관리형 DB로 옮길 때 이 파일만 바꾸면 되도록 라우트는 여기 함수만 부른다. */
const path = require('path');
const { readJSON, writeJSON } = require('../lib/jsonStore');

const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(_DATA_DIR, 'encyclopedia.json');
/* 항목 id — 원본 id(HI_…)·과정(course:…)·영어(en:<표현>). 영어 표현은 여러 단어라 공백·따옴표가 든다(Gemini 12-06 검수:
   'en:miss the last train' 되새김이 400이었다). 줄바꿈 같은 제어 문자만 막고, 앞뒤가 공백이면 거절. JSON 키로만 쓰인다 */
const ID_RE = /^(?=\S)(?=.*\S$)[^\u0000-\u001f\u007f]{1,120}$/;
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

/* ── 3단계 공유 — 공개로 켠 내 문장·대표 문장(최대 5)·공유 링크(유저당 하나) ── */
const crypto = require('crypto');
const MAX_FEATURED = 5;
function _mut(userId, fn) {
  const all = readJSON(FILE, {});
  const u = all[userId] || (all[userId] = blank());
  u.public = u.public || {}; u.featured = u.featured || [];
  const r = fn(u);
  writeJSON(FILE, all);
  return r;
}
function setPublic(userId, entryId, on) {
  if (!userId || !ID_RE.test(String(entryId || ''))) return false;
  return _mut(userId, u => {
    if (on) u.public[entryId] = true;
    else { delete u.public[entryId]; u.featured = u.featured.filter(x => x !== entryId); }
    return true;
  });
}
function setFeatured(userId, entryId, on) {
  if (!userId || !ID_RE.test(String(entryId || ''))) return { ok: false, reason: 'bad' };
  return _mut(userId, u => {
    if (!on) { u.featured = u.featured.filter(x => x !== entryId); return { ok: true }; }
    if (!u.public[entryId]) return { ok: false, reason: 'not-public' };
    if (u.featured.includes(entryId)) return { ok: true };
    if (u.featured.length >= MAX_FEATURED) return { ok: false, reason: 'max' };
    u.featured.push(entryId);
    return { ok: true };
  });
}
function createShare(userId, year) {
  if (!userId) return null;
  return _mut(userId, u => (u.share = { token: crypto.randomBytes(16).toString('base64url'), year: String(year || 'all'), createdAt: new Date().toISOString() }));
}
function deleteShare(userId) {
  if (!userId) return;
  _mut(userId, u => { u.share = null; });
}
/** 공유 조회 전용 — 토큰으로 소유자를 찾는다(나중 DB에선 토큰 인덱스) */
function findShareOwner(token) {
  const t = String(token || '');
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(t)) return null;
  for (const [userId, u] of Object.entries(readJSON(FILE, {}))) {
    if (u?.share?.token && u.share.token === t) return { userId, year: u.share.year };
  }
  return null;
}

module.exports = { getState, markRecall, setAnswer, setPublic, setFeatured, createShare, deleteShare, findShareOwner };
