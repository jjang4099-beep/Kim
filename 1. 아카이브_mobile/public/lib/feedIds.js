/**
 * 배달 구독 id 정리 — 앱 재구성(11-29)으로 없앤 구독을 걸러 낸다.
 * 시황(미국·한국)은 "너무 나갔다"는 사용자 결정으로 제거. 이미 구독 중인 유저도 만들지도 보여 주지도 않는다.
 * 테스트: scripts/tests/feed-ids.test.js
 */
'use strict';

const REMOVED_FEEDS = ['us_market', 'kr_market', 'en_expr'];   // 11-30: 영어 표현 7개 → 오늘의 영어 한 편

/** 없앤 구독을 뺀 id 목록(순서 유지) */
function activeFeeds(ids) {
  return (Array.isArray(ids) ? ids : []).filter(id => id && !REMOVED_FEEDS.includes(id));
}

module.exports = { REMOVED_FEEDS, activeFeeds };
