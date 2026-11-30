'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { activeFeeds, REMOVED_FEEDS } = require('../../public/lib/feedIds');

test('activeFeeds: 없앤 구독을 빼고 순서를 지킨다', () => {
  assert.deepStrictEqual(activeFeeds(['en_expr', 'us_market', 'daily_knowledge', 'kr_market']), ['daily_knowledge']);
});

test('activeFeeds: 빈 값·undefined는 빈 배열', () => {
  assert.deepStrictEqual(activeFeeds([]), []);
  assert.deepStrictEqual(activeFeeds(undefined), []);
});

test('없앤 구독은 미국·한국 시황, 영어 표현 7개', () => {
  assert.deepStrictEqual(REMOVED_FEEDS, ['us_market', 'kr_market', 'en_expr']);
});
