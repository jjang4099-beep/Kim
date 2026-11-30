'use strict';
/* 소중한 날(11-30) — 생일·기념일·기일. userId는 항상 첫 인자(유저 격리). 연락처는 그 사람만 본다(바깥으로 보내지 않음). */
const path = require('path');
const crypto = require('crypto');
const { readJSON, writeJSON } = require('../lib/jsonStore');

const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(_DATA_DIR, 'special_days.json');
const MAX = 200;

function list(userId) { return readJSON(FILE, {})[userId] || []; }

function save(userId, entry, id) {
  const all = readJSON(FILE, {}), arr = all[userId] || (all[userId] = []);
  if (id) {
    const i = arr.findIndex(x => x.id === id);
    if (i < 0) return null;
    arr[i] = { ...arr[i], ...entry, id, updatedAt: new Date().toISOString() };
    writeJSON(FILE, all);
    return arr[i];
  }
  if (arr.length >= MAX) return null;
  const e = { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  arr.push(e);
  writeJSON(FILE, all);
  return e;
}

function remove(userId, id) {
  const all = readJSON(FILE, {}), arr = all[userId] || [];
  const n = arr.length;
  all[userId] = arr.filter(x => x.id !== id);
  writeJSON(FILE, all);
  return all[userId].length < n;
}

module.exports = { list, save, remove };
