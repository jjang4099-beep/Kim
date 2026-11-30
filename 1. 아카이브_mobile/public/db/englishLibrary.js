'use strict';
/* 매일 영어 라이브러리(공용, userId 없음) — 시드 public/data/english_db/{topic}-{level}.json + 서버 보충분 DATA_DIR/english_extra/.
   정적 서빙은 server.js에서 막고 API로만 준다. */
const path = require('path');
const { readJSON } = require('../lib/jsonStore');

const SEED_DIR = process.env.ENGLISH_DB_DIR || path.join(__dirname, '..', 'data', 'english_db');
const _DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const EXTRA_DIR = path.join(_DATA_DIR, 'english_extra');
const cache = {};

const fileOf = (dir, topic, level) => path.join(dir, `${topic}-${String(level).toLowerCase()}.json`);

function listCombo(topic, level) {
  const k = `${topic}-${level}`;
  if (!cache[k]) {
    const seed = readJSON(fileOf(SEED_DIR, topic, level), { items: [] }).items || [];
    const extra = readJSON(fileOf(EXTRA_DIR, topic, level), { items: [] }).items || [];
    cache[k] = [...seed, ...extra];
  }
  return cache[k];
}

function getItem(id) {
  const m = /^en-([a-z]+)-(b1|b2|c1)-\d+$/.exec(String(id || ''));
  return m ? listCombo(m[1], m[2].toUpperCase()).find(x => x.id === id) || null : null;
}

module.exports = { listCombo, getItem };
