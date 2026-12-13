'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const PUBLIC = path.join(ROOT, 'public');
const DATAPACK_PATH = path.join(PUBLIC, 'data', 'sj_archive_track_c_master_datapack.json');
const MANIFEST_PATH = path.join(PUBLIC, 'assets', 'sliced', 'slices_manifest.json');

test('Track C datapack: 7개 공간·10인 캐릭터·배경·CG 파일 정합성', () => {
  const dp = JSON.parse(fs.readFileSync(DATAPACK_PATH, 'utf8'));
  assert.equal(dp.scenes.length, 7, '공간은 7개여야 함');
  assert.equal(dp.characters.length, 10, '캐릭터는 10명이어야 함');

  for (const sc of dp.scenes) {
    assert.ok(sc.backgrounds?.day, `${sc.scene_id}: day 배경 필수`);
    assert.ok(sc.backgrounds?.night || sc.backgrounds?.sunset, `${sc.scene_id}: night 또는 sunset 배경 필수`);
    for (const bg of Object.values(sc.backgrounds)) {
      const p = path.join(PUBLIC, 'assets', 'backgrounds', bg);
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1000, `배경 누락/손상: ${bg}`);
    }
    if (sc.event_cg) {
      const p = path.join(PUBLIC, 'assets', 'cg', sc.event_cg);
      assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1000, `이벤트 CG 누락: ${sc.event_cg}`);
    }
    assert.ok(Array.isArray(sc.break_talks) && sc.break_talks.length >= 1, `${sc.scene_id}: break_talks 필수`);
    for (const bt of sc.break_talks) {
      assert.equal(bt.choices.length, 3, `${bt.id}: 3지선다 필수`);
      const hold = bt.choices.find((c) => c.slot === 3);
      assert.ok(hold && hold.blush_reply, `${bt.id}: 3번 선택지 blush_reply 필수`);
    }
  }

  for (const ch of dp.characters) {
    for (const [tid, th] of Object.entries(ch.themes)) {
      if (th.cg) {
        const p = path.join(PUBLIC, 'assets', 'cg', th.cg);
        assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1000, `캐릭터 CG 누락: ${ch.id}/${tid}/${th.cg}`);
      }
    }
  }
});

test('Track C slices_manifest: 누락 0건, 모든 슬라이스 투명 WebP 실존 및 비어있지 않음', () => {
  const mf = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  assert.equal(mf.format, 'webp');
  assert.equal(mf.missing_files.length, 0, `누락 시트 존재: ${mf.missing_files.join(', ')}`);

  let count = 0;
  for (const [cid, themes] of Object.entries(mf.characters)) {
    for (const [tid, kinds] of Object.entries(themes)) {
      assert.equal(kinds.standing.length, 3, `${cid}/${tid} standing 3프레임`);
      assert.equal(kinds.mini.length, 6, `${cid}/${tid} mini 6프레임`);
      for (const rel of [...kinds.standing, ...kinds.mini]) {
        const full = path.join(ROOT, rel);
        assert.ok(fs.existsSync(full) && fs.statSync(full).size > 100, `슬라이스 누락/0바이트: ${rel}`);
        count += 1;
      }
    }
  }
  for (const [sid, files] of Object.entries(mf.npcs)) {
    assert.equal(files.length, 8, `${sid} NPC 8프레임`);
    for (const rel of files) {
      const full = path.join(ROOT, rel);
      assert.ok(fs.existsSync(full) && fs.statSync(full).size > 100, `NPC 슬라이스 누락/0바이트: ${rel}`);
      count += 1;
    }
  }
  assert.equal(count, 461, '총 슬라이스 프레임 461개 일치');
});
