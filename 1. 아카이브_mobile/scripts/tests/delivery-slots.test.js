'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const DeliverySlots = require('../../public/lib/deliverySlots');

const catalogPath = path.join(__dirname, '../../public/data/course_db/catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

function findFieldOfCourse(courseId) {
  if (!courseId) return '';
  if (courseId.startsWith('w:')) return 'wisdom';
  if (courseId.startsWith('h:')) return 'history';
  for (const f of catalog.fields || []) {
    if ((f.groups || []).some(g => (g.courses || []).includes(courseId))) return f.id;
  }
  return '';
}

test('catalog taxonomy: leadership 분야가 독립되어 history_leadership · mental_models_tools · deep_lv3_dilemma를 포함한다', () => {
  const lead = catalog.fields.find(f => f.id === 'leadership');
  assert.ok(lead, 'leadership 분야가 catalog.json에 존재해야 함');
  assert.equal(lead.label, '인문·리더십');
  const courses = lead.groups.flatMap(g => g.courses);
  assert.ok(courses.includes('history_leadership'));
  assert.ok(courses.includes('historical_figures_choices'));
  assert.ok(courses.includes('mental_models_tools'));
  assert.ok(courses.includes('deep_lv3_dilemma'));

  // 기존 history / economy 에서 중복 제거 확인
  const histCourses = catalog.fields.find(f => f.id === 'history').groups.flatMap(g => g.courses);
  const econCourses = catalog.fields.find(f => f.id === 'economy').groups.flatMap(g => g.courses);
  assert.ok(!histCourses.includes('history_leadership'));
  assert.ok(!histCourses.includes('deep_lv3_dilemma'));
  assert.ok(!econCourses.includes('mental_models_tools'));
});

test('normalizeDeliverySlots: 영어 0편 허용, 영어 최대 1편, 일반·지혜 분야 최대 2편, 전체 최대 5편 제한', () => {
  const noEnglish = DeliverySlots.normalizeDeliverySlots([
    { field: 'history', courseId: 'world_empires' },
    { field: 'history', courseId: 'joseon_kings' },
    { field: 'history', courseId: 'modern_korea' }, // 3번째 역사는 잘려야 함
    { field: 'wisdom', courseId: 'w:idiom' },
    { field: 'leadership', courseId: 'history_leadership' },
    { field: 'economy', courseId: '' },
    { field: 'art', courseId: '' }, // 6번째 슬롯은 전체 5편 상한으로 잘려야 함
  ], { findFieldOfCourse, today: '2026-12-13' });

  assert.equal(noEnglish.length, 5);
  assert.equal(noEnglish.filter(s => s.field === 'english').length, 0);
  assert.equal(noEnglish.filter(s => s.field === 'history').length, 2);
  assert.equal(noEnglish[0].courseId, 'world_empires');
  assert.equal(noEnglish[1].courseId, 'joseon_kings');
  assert.equal(noEnglish[2].field, 'wisdom');
  assert.equal(noEnglish[2].courseId, 'w:idiom');
  assert.equal(noEnglish[3].field, 'leadership');
  assert.equal(noEnglish[4].field, 'economy');

  const dupEnglish = DeliverySlots.normalizeDeliverySlots([
    { field: 'english', courseId: 'ignored' },
    { field: 'english', courseId: '' },
    { field: 'wisdom', courseId: 'invalid_route' },
  ], { findFieldOfCourse });
  assert.equal(dupEnglish.length, 2);
  assert.equal(dupEnglish[0].field, 'english');
  assert.equal(dupEnglish[0].courseId, '');
  assert.equal(dupEnglish[1].field, 'wisdom');
  assert.equal(dupEnglish[1].courseId, 'w:mixed');
});

test('normalizeDeliverySlots: 구형 daily_knowledge 설정(인문·리더십으로 이관된 과정 포함)을 안전하게 마이그레이션', () => {
  const migrated = DeliverySlots.normalizeDeliverySlots(null, {
    fallbackUser: {
      feed_settings: {
        daily_knowledge: {
          course: 'history_leadership',
        },
      },
    },
    findFieldOfCourse,
  });
  assert.equal(migrated[0].field, 'english');
  assert.equal(migrated[1].field, 'leadership');
  assert.equal(migrated[1].courseId, 'history_leadership');
  assert.equal(migrated[2].field, 'wisdom');
  assert.equal(migrated[2].courseId, 'w:mixed');
});

test('applyCourseToSlots: 특정 슬롯 지정(①/②), 미편성 분야 +1편 추가, 5/5 만석 시 교체 및 상한 방어', () => {
  const base = [
    { field: 'english', courseId: '' },
    { field: 'history', courseId: 'world_empires' },
    { field: 'history', courseId: '' },
    { field: 'wisdom', courseId: 'w:mixed' },
  ];

  // 1) 두 번째 지식 슬롯(history ②, knowledgeSlotIndex = 1)에 지정
  const r1 = DeliverySlots.applyCourseToSlots(base, {
    courseId: 'geopolitics',
    fieldId: 'history',
    knowledgeSlotIndex: 1,
    findFieldOfCourse,
    today: '2026-12-13',
  });
  assert.equal(r1.ok, true);
  const k1 = r1.slots.filter(s => s.field !== 'english');
  assert.equal(k1[0].courseId, 'world_empires');
  assert.equal(k1[1].courseId, 'geopolitics');

  // 2) 미편성 분야(leadership)를 addSlotIfMissing: true로 5번째 슬롯에 추가
  const r2 = DeliverySlots.applyCourseToSlots(r1.slots, {
    courseId: 'history_leadership',
    fieldId: 'leadership',
    addSlotIfMissing: true,
    findFieldOfCourse,
    today: '2026-12-13',
  });
  assert.equal(r2.ok, true);
  assert.equal(r2.slotAddedOrReplaced, true);
  assert.equal(r2.slots.length, 5);
  assert.equal(r2.slots[4].field, 'leadership');
  assert.equal(r2.slots[4].courseId, 'history_leadership');

  // 3) 5/5 만석일 때 다른 미편성 분야(art) 추가 시 SLOTS_FULL 반환
  const r3 = DeliverySlots.applyCourseToSlots(r2.slots, {
    courseId: 'masterpieces_hidden_codes',
    fieldId: 'art',
    addSlotIfMissing: true,
    findFieldOfCourse,
  });
  assert.equal(r3.ok, false);
  assert.equal(r3.code, 'SLOTS_FULL');

  // 4) replaceKnowledgeSlotIndex로 기존 슬롯(knowledgeSlotIndex = 2, wisdom)을 art로 교체
  const r4 = DeliverySlots.applyCourseToSlots(r2.slots, {
    courseId: 'masterpieces_hidden_codes',
    fieldId: 'art',
    replaceKnowledgeSlotIndex: 2,
    findFieldOfCourse,
  });
  assert.equal(r4.ok, true);
  assert.equal(r4.slotAddedOrReplaced, true);
  assert.equal(r4.slots[3].field, 'art');
  assert.equal(r4.slots[3].courseId, 'masterpieces_hidden_codes');
});
