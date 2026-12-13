/**
 * deliverySlots.js — 통합 최대 5슬롯 일일 배달 편성 규칙 & 순수 상태 변환
 *
 * 규칙:
 *  - 하루 전체 슬롯 합계: 최소 1개 ~ 최대 5개 (영어 포함)
 *  - 영어(english): 선택 사항 (0 또는 최대 1개, courseId 없음)
 *  - 지식·지혜 분야(history, leadership, wisdom, art, economy, science, mech, elec): 분야당 최대 2개
 *  - 각 지식·지혜 슬롯은 개별 courseId('': 자동 이어받기, 'w:*': 지혜 갈래, 'h:*': 역사 시대 테마, series_id)와
 *    다시 읽기 상태(reread: { id, since })를 독립적으로 가진다.
 */
'use strict';

const VALID_KNOWLEDGE_FIELDS = ['history', 'leadership', 'wisdom', 'art', 'economy', 'science', 'mech', 'elec'];
const VALID_SLOT_FIELDS = ['english', ...VALID_KNOWLEDGE_FIELDS];
const MAX_TOTAL_SLOTS = 5;

const WISDOM_ROUTE_META = {
  'w:mixed': {
    id: 'w:mixed',
    subType: 'mixed',
    title: '고전 · 성어 · 인사이트 골고루',
    desc: '동서양 고전, 고사성어, 인사이트를 하루씩 번갈아 받아요',
    relic: { name: '지혜의 등불', glyph: 'lamp' },
  },
  'w:liber': {
    id: 'w:liber',
    subType: 'liber',
    title: '동서양 고전 (LIBER)',
    desc: '논어·명상록·손자병법 등 수천 년을 살아남은 고전의 한 구절',
    relic: { name: '고전의 두루마리', glyph: 'scroll' },
  },
  'w:idiom': {
    id: 'w:idiom',
    subType: 'idiom',
    title: '옛이야기 고사성어',
    desc: '네 글자 성어 속에 담긴 역사적 장면과 오늘의 통찰',
    relic: { name: '현자의 인장', glyph: 'seal' },
  },
  'w:insight': {
    id: 'w:insight',
    subType: 'insight',
    title: '오늘의 인사이트',
    desc: '일과 삶의 시야를 넓혀 주는 생각의 프레임워크',
    relic: { name: '통찰의 열쇠', glyph: 'key' },
  },
};

function slotSubId(kIdx) {
  return kIdx === 0 ? 'daily_knowledge' : `daily_knowledge_${kIdx + 1}`;
}

function maxForField(field) {
  return field === 'english' ? 1 : 2;
}

function normalizeDeliverySlots(rawSlots, opts = {}) {
  const { fallbackUser = null, findFieldOfCourse = null, today = '' } = opts;
  let list = Array.isArray(rawSlots) ? rawSlots : null;

  if (!list || !list.length) {
    const dk = fallbackUser?.feed_settings?.daily_knowledge || {};
    const legacyFields = Array.isArray(dk.fields)
      ? dk.fields.filter(f => VALID_KNOWLEDGE_FIELDS.includes(f))
      : [];
    const legacyCourse = typeof dk.course === 'string' ? dk.course.trim() : '';
    const legacyReread = dk.reread && dk.reread.id ? dk.reread : null;

    let inferredCourseField = '';
    if (legacyCourse) {
      if (legacyCourse.startsWith('w:')) inferredCourseField = 'wisdom';
      else if (legacyCourse.startsWith('h:')) inferredCourseField = 'history';
      else if (typeof findFieldOfCourse === 'function') inferredCourseField = findFieldOfCourse(legacyCourse) || '';
    }

    if (legacyFields.length > 0) {
      const cnt = Math.max(1, Math.min(4, Number(dk.count) || legacyFields.length));
      const migrated = [{ field: 'english', courseId: '' }];
      let placedCourse = false;
      for (let i = 0; i < cnt; i++) {
        let f = legacyFields[i % legacyFields.length];
        // 구형에서 선택된 과정이 인문·리더십 등 새 분야로 이관된 경우 첫 슬롯 분야를 그에 맞춤
        if (i === 0 && inferredCourseField && !legacyFields.includes(inferredCourseField)) {
          f = inferredCourseField;
        }
        const attachCourse = !placedCourse && legacyCourse && (!inferredCourseField || inferredCourseField === f);
        if (attachCourse) placedCourse = true;
        migrated.push({
          field: f,
          courseId: attachCourse ? legacyCourse : (f === 'wisdom' ? 'w:mixed' : ''),
          ...(attachCourse && legacyReread && legacyReread.id === legacyCourse ? { reread: legacyReread } : {}),
        });
      }
      list = migrated;
    } else {
      const firstField = inferredCourseField || 'history';
      list = [
        { field: 'english', courseId: '' },
        {
          field: firstField,
          courseId: legacyCourse,
          ...(legacyReread && legacyReread.id === legacyCourse ? { reread: legacyReread } : {}),
        },
        ...(firstField === 'wisdom' ? [] : [{ field: 'wisdom', courseId: 'w:mixed' }]),
      ];
    }
  }

  const out = [];
  const counts = {};
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const field = String(item.field || '').trim();
    if (!VALID_SLOT_FIELDS.includes(field)) continue;
    if ((counts[field] || 0) >= maxForField(field)) continue;
    if (out.length >= MAX_TOTAL_SLOTS) break;
    counts[field] = (counts[field] || 0) + 1;

    let courseId = typeof item.courseId === 'string' ? item.courseId.trim() : '';
    if (field === 'english') {
      courseId = '';
    } else if (field === 'wisdom') {
      if (!courseId || !WISDOM_ROUTE_META[courseId]) courseId = 'w:mixed';
    } else if (courseId.startsWith('w:')) {
      courseId = '';
    } else if (courseId && !courseId.startsWith('h:') && typeof findFieldOfCourse === 'function') {
      const ownerField = findFieldOfCourse(courseId);
      if (ownerField && ownerField !== field) courseId = '';
    }

    const slotObj = { field, courseId };
    if (item.reread && item.reread.id && item.reread.id === courseId) {
      slotObj.reread = { id: item.reread.id, since: item.reread.since || today || '' };
    }
    out.push(slotObj);
  }

  if (!out.length) {
    out.push({ field: 'history', courseId: '' });
  }
  return out;
}

/**
 * 슬롯 배열에서 지식/지혜 슬롯의 과정(courseId)을 변경하거나 필요 시 슬롯을 추가/교체한다.
 */
function applyCourseToSlots(currentSlots, opts = {}) {
  const {
    courseId = '',
    fieldId = '',
    knowledgeSlotIndex = null,
    addSlotIfMissing = false,
    replaceKnowledgeSlotIndex = null,
    reread = false,
    today = '',
    findFieldOfCourse = null,
  } = opts;

  const slots = normalizeDeliverySlots(currentSlots, { findFieldOfCourse, today }).map(s => ({ ...s }));
  const kIndices = [];
  slots.forEach((s, idx) => { if (s.field !== 'english') kIndices.push(idx); });

  const makeSlot = (field, cid) => {
    const cleanCid = field === 'wisdom' ? (WISDOM_ROUTE_META[cid] ? cid : 'w:mixed') : (cid || '');
    const obj = { field, courseId: cleanCid };
    if (reread && cleanCid && !cleanCid.startsWith('w:') && !cleanCid.startsWith('h:')) {
      obj.reread = { id: cleanCid, since: today };
    }
    return obj;
  };

  // 1) 특정 지식 슬롯 번호가 지정된 경우 ([내 공부 > 길 바꾸기] 또는 [지식 지도 > 슬롯 ①/② 지정])
  if (Number.isInteger(knowledgeSlotIndex) && knowledgeSlotIndex >= 0 && knowledgeSlotIndex < kIndices.length) {
    const rawIdx = kIndices[knowledgeSlotIndex];
    const slotField = slots[rawIdx].field;
    if (fieldId && fieldId !== slotField) {
      return { ok: false, code: 'FIELD_MISMATCH', error: '선택한 슬롯의 분야와 과정 분야가 달라요' };
    }
    slots[rawIdx] = makeSlot(slotField, courseId);
    return {
      ok: true,
      slots: normalizeDeliverySlots(slots, { findFieldOfCourse, today }),
      changedKnowledgeSlotIndex: knowledgeSlotIndex,
      slotAddedOrReplaced: false,
    };
  }

  // 2) 기존 지식 슬롯을 새 분야+과정으로 교체하는 경우 (5/5 꽉 찼을 때)
  if (
    Number.isInteger(replaceKnowledgeSlotIndex) &&
    replaceKnowledgeSlotIndex >= 0 &&
    replaceKnowledgeSlotIndex < kIndices.length &&
    VALID_KNOWLEDGE_FIELDS.includes(fieldId)
  ) {
    const rawIdx = kIndices[replaceKnowledgeSlotIndex];
    const otherSameFieldCount = slots.filter((s, idx) => idx !== rawIdx && s.field === fieldId).length;
    if (otherSameFieldCount >= maxForField(fieldId)) {
      return { ok: false, code: 'FIELD_MAX_EXCEEDED', error: '같은 분야는 최대 2편까지만 받을 수 있어요' };
    }
    slots[rawIdx] = makeSlot(fieldId, courseId);
    return {
      ok: true,
      slots: normalizeDeliverySlots(slots, { findFieldOfCourse, today }),
      changedKnowledgeSlotIndex: replaceKnowledgeSlotIndex,
      slotAddedOrReplaced: true,
    };
  }

  // 3) 분야 기준으로 매칭 슬롯 탐색
  const targetField = VALID_KNOWLEDGE_FIELDS.includes(fieldId) ? fieldId : '';
  if (!targetField) {
    // 구형 호환: courseId === '' 이고 fieldId 미지정이면 첫 번째 지식 슬롯 자동화
    if (!courseId && kIndices.length > 0) {
      const rawIdx = kIndices[0];
      slots[rawIdx] = makeSlot(slots[rawIdx].field, '');
      return {
        ok: true,
        slots: normalizeDeliverySlots(slots, { findFieldOfCourse, today }),
        changedKnowledgeSlotIndex: 0,
        slotAddedOrReplaced: false,
      };
    }
    return { ok: false, code: 'INVALID_FIELD', error: '분야를 찾을 수 없어요' };
  }

  const matchingK = kIndices.filter(rawIdx => slots[rawIdx].field === targetField);
  if (matchingK.length >= 1) {
    const exactRaw = matchingK.find(rawIdx => courseId && slots[rawIdx].courseId === courseId);
    const autoRaw = matchingK.find(rawIdx => !slots[rawIdx].courseId || slots[rawIdx].courseId === 'w:mixed');
    const chosenRaw = exactRaw ?? autoRaw ?? matchingK[0];
    const chosenKIdx = kIndices.indexOf(chosenRaw);
    slots[chosenRaw] = makeSlot(targetField, courseId);
    return {
      ok: true,
      slots: normalizeDeliverySlots(slots, { findFieldOfCourse, today }),
      changedKnowledgeSlotIndex: chosenKIdx,
      slotAddedOrReplaced: false,
    };
  }

  // 4) 해당 분야 슬롯이 아직 없는 경우
  if (addSlotIfMissing) {
    if (slots.length >= MAX_TOTAL_SLOTS) {
      return { ok: false, code: 'SLOTS_FULL', fieldId: targetField, error: '하루 최대 5편이 모두 차 있어요. 교체할 슬롯을 골라 주세요.' };
    }
    slots.push(makeSlot(targetField, courseId));
    const normalized = normalizeDeliverySlots(slots, { findFieldOfCourse, today });
    const newKSlots = normalized.filter(s => s.field !== 'english');
    return {
      ok: true,
      slots: normalized,
      changedKnowledgeSlotIndex: Math.max(0, newKSlots.length - 1),
      slotAddedOrReplaced: true,
    };
  }

  return {
    ok: false,
    code: slots.length >= MAX_TOTAL_SLOTS ? 'SLOTS_FULL' : 'NO_FIELD_SLOT',
    fieldId: targetField,
    error: '현재 편성에 없는 분야예요',
  };
}

module.exports = {
  VALID_KNOWLEDGE_FIELDS,
  VALID_SLOT_FIELDS,
  MAX_TOTAL_SLOTS,
  WISDOM_ROUTE_META,
  slotSubId,
  maxForField,
  normalizeDeliverySlots,
  applyCourseToSlots,
};
