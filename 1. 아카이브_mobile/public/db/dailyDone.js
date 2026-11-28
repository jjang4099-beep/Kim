'use strict';
/* 오늘 끝낸 것(11-29 앱 재구성) — 홈 [오늘]의 형광펜·연속일·이번 주 칸의 단일 출처. userId는 항상 첫 인자(유저 격리).
   { [userId]: { 'YYYY-MM-DD': { knowledge, wisdom, english, review } } } — 400일 보관 */
const path = require('path');
const { readJSON, writeJSON } = require('../lib/jsonStore');

const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(_DATA_DIR, 'daily_done.json');
const PARTS = ['knowledge', 'wisdom', 'english', 'review'];
const KEEP_DAYS = 400;

function markDone(userId, date, part) {
  if (!userId || !PARTS.includes(part) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const all = readJSON(FILE, {});
  const u = all[userId] || (all[userId] = {});
  u[date] = { ...(u[date] || {}), [part]: true };
  Object.keys(u).sort().slice(0, -KEEP_DAYS).forEach(d => delete u[d]);
  writeJSON(FILE, all);
  return u[date];
}

function doneMap(userId) {
  return readJSON(FILE, {})[userId] || {};
}

module.exports = { PARTS, markDone, doneMap };
