'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const VALIDATOR = path.join(ROOT, 'scripts', 'sj_v21_validator.py');

function makeValidDoc(overrides = {}) {
  const base = {
    meta: {
      batch_date: '2026-12-13',
      schema_version: '2.1',
      series_id: 'weather_climate_science',
      status: 'approved',
      field_id: 'science',
      group_id: 'science_frontier',
      id_prefix: 'TST',
      target_db_file: 'science_09_weather.json',
    },
    lessons: [
      {
        id: 'TST_001',
        level: 'Lv.1',
        era: '현대',
        period: '21세기',
        region: '전 세계',
        series_id: 'weather_climate_science',
        title: '테스트 표제어 — 검증기는 정상 문서를 통과시키는가?',
        feed_short_title: '검증기 정상 통과 확인 테스트',
        summary: '첫째 문단 첫 문장이다. 첫째 문단 둘째 문장이다.\n\n둘째 문단 첫 문장이다. 둘째 문단 둘째 문장이다.\n\n셋째 문단 첫 문장이다. 셋째 문단 둘째 문장이다.',
        background: '배경 설명이다.',
        behind_story: '뒷이야기다.',
        terms: [
          { term: '용어1', easy: '쉬운 설명1' },
          { term: '용어2', easy: '쉬운 설명2' },
          { term: '용어3', easy: '쉬운 설명3' },
        ],
        fact_check: [
          { claim: '사실1', sure: true, source_note: '출처1' },
          { claim: '사실2', sure: true, source_note: '출처2' },
        ],
        prereq_ids: [],
        related_ids: [],
        visual_aid: {
          type: 'svg_diagram',
          title: '수첩 도식',
          svg_code: '<svg viewBox="0 0 360 180"><line x1="20" y1="90" x2="340" y2="90" stroke="currentColor"/><text x="180" y="120" text-anchor="middle" font-size="12" fill="currentColor">흐름</text></svg>',
        },
      },
    ],
  };
  return Object.assign({}, base, overrides);
}

function runValidator(doc) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sj-v21-test-'));
  const file = path.join(tmpDir, 'sample.json');
  fs.writeFileSync(file, JSON.stringify(doc, null, 2), 'utf8');
  const res = spawnSync('python', [VALIDATOR, file], { encoding: 'utf8' });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  return res;
}

test('v2.1 검증기: 정상 v2.1 문서는 0 errors로 통과한다', () => {
  const r = runValidator(makeValidDoc());
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('v2.1 검증기: schema_version != 2.1 또는 필수 meta 누락 차단', () => {
  const doc = makeValidDoc();
  doc.meta.schema_version = '2.0';
  delete doc.meta.target_db_file;
  const r = runValidator(doc);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /schema_version/);
  assert.match(r.stdout, /target_db_file/);
});

test('v2.1 검증기: catalog.json 미등록 series_id 차단', () => {
  const doc = makeValidDoc();
  doc.meta.series_id = 'unregistered_fake_series';
  doc.lessons[0].series_id = 'unregistered_fake_series';
  const r = runValidator(doc);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /unregistered/);
});

test('v2.1 검증기: SVG 금지 패턴(그라데이션·feDropShadow·밝은 배경 rect·11px 미만·라벨 7개·내부 제목) 차단', () => {
  const doc = makeValidDoc();
  doc.lessons[0].visual_aid.svg_code = `<svg viewBox="0 0 360 180">
    <defs><linearGradient id="g"/><filter id="f"><feDropShadow/></filter></defs>
    <rect x="0" y="0" width="360" height="180" fill="#FFFFFF"/>
    <text x="180" y="20" text-anchor="middle" font-size="10" fill="currentColor">내부제목</text>
    <text x="20" y="50" font-size="12">1</text><text x="20" y="65" font-size="12">2</text>
    <text x="20" y="80" font-size="12">3</text><text x="20" y="95" font-size="12">4</text>
    <text x="20" y="110" font-size="12">5</text><text x="20" y="125" font-size="12">6</text>
  </svg>`;
  const r = runValidator(doc);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /linearGradient/);
  assert.match(r.stdout, /feDropShadow/);
  assert.match(r.stdout, /opaque light background rect/);
  assert.match(r.stdout, /< 11px/);
  assert.match(r.stdout, /max 6/);
  assert.match(r.stdout, /internal title/);
});

test('v2.1 검증기: Lv.3 워룸의 visual_aid 존재 시 자동 차단', () => {
  const doc = makeValidDoc();
  doc.lessons[0].level = 'Lv.3';
  doc.lessons[0].summary = Array(5).fill('첫 문장이다. 둘째 문장이다.').join('\n\n');
  const r = runValidator(doc);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /Lv\.3 War Room must have visual_aid=null/);
});
