/**
 * study_world.js — 배경별 이동 구역(Walkable Zone) · 경로 그래프(Waypoint BFS) ·
 * 고정 NPC 5인 2프레임 & 핑퐁 대화 · 배경별 맞춤 말풍선 데이터 (§7~§11 스펙 구현)
 */
'use strict';

Object.assign(Mob, {

  /* ── 배경별 고정 NPC 5인 (npc_background_cast_5_mini_action_2frame_sheet.jpg) ── */
  _NPC_CAST: {
    npc_boutique_unnie: {
      id: 'npc_boutique_unnie',
      name: '부티크 점원 언니',
      rooms: ['boutique'],
      x: 24, y: 75, face: 1, intervalMs: 520,
      idleLines: [
        { text: '어서 오세요~ 오늘 새로 들어온 코트 한번 걸쳐 보실래요?', fx: 'sparkle' },
        { text: '거울 앞에서 대 보시면 느낌이 확 달라질 거예요!', fx: 'music' },
        { text: '체형이랑 분위기에 딱 맞는 코디로 골라 드릴게요~', fx: 'heart' },
      ],
      banter: {
        lina:   [
          { who: 'npc',  text: '어머 리나 씨! 이 반짝이는 드레스 한 번만 입어 봐요~', fx: 'sparkle' },
          { who: 'hero', text: '어, 언니… 이건 저한테 너무 화려하지 않을까요?!', fx: 'sweat' },
          { who: 'npc',  text: '에이, 안경 벗고 입으면 완전 주인공이라니까요!', fx: 'music' },
        ],
        hajun:  [
          { who: 'hero', text: '이 코트 핏 괜찮은데. 단골이니까 조금만 깎아 주세요.', fx: 'exclamation' },
          { who: 'npc',  text: '어머, 원단 보시면 그런 말씀 못 하세요~ 대신 머플러 서비스!', fx: 'flame' },
          { who: 'hero', text: '좋아, 그 조건이면 바로 챙길게.', fx: 'sparkle' },
        ],
        taeo:   [
          { who: 'hero', text: '누나~ 단골인데 오늘 서비스 하나 딱 챙겨 주시죠!', fx: 'music' },
          { who: 'npc',  text: '태오 씨는 올 때마다 흥정이네! 자, 모자 하나 덤으로 줄게!', fx: 'exclamation' },
        ],
        claire: [
          { who: 'hero', text: '원단 마감이 꽤 훌륭하군요. 점원분 안목이 남다르세요.', fx: 'sparkle' },
          { who: 'npc',  text: '역시 클레어 씨! 좋은 옷은 딱 알아보시네요~', fx: 'heart' },
        ],
        _default: [
          { who: 'npc',  text: '이 색감 정말 잘 받으실 것 같아요! 거울 한번 보세요~', fx: 'sparkle' },
          { who: 'hero', text: '오, 생각보다 훨씬 잘 어울리는데요? 새 옷 기분 전환 최고예요!', fx: 'heart' },
          { who: 'npc',  text: '오늘 공부할 때 입으시면 집중력 두 배 보장해요!', fx: 'music' },
        ],
      },
    },
    npc_classroom_professor: {
      id: 'npc_classroom_professor',
      name: '아카데미 교수님',
      rooms: ['eu_class', 'classroom', 'campus'],
      x: 24, y: 69, face: 1, intervalMs: 560,
      roomPos: {
        eu_class:  { x: 76, y: 74, face: -1 },
        classroom: { x: 24, y: 69, face: 1 },
        campus:    { x: 74, y: 74, face: -1 },
      },
      idleLines: [
        { text: '자, 오늘 배울 핵심 원리를 칠판에 정리해 봅시다.', fx: 'idea' },
        { text: '질문이 있으면 언제든 손 들고 물어보게.', fx: 'question' },
        { text: '외우기보다 자기 언어로 한 줄 요약해 보는 게 중요하네.', fx: 'sparkle' },
      ],
      banter: {
        moa:    [
          { who: 'hero', text: '오후 햇살이 너무 따뜻해서… 눈이 자꾸 감겨요…', fx: 'zzz' },
          { who: 'npc',  text: '거기 모아 학생! 방금 고개가 푹 숙여진 것 같은데?!', fx: 'exclamation' },
          { who: 'hero', text: '헉!! 아, 아니에요 교수님! 속으로 깊이 사색 중이었어요!', fx: 'sweat' },
        ],
        hayoon: [
          { who: 'npc',  text: '하윤 학생, 방금 창밖 보면서 여행 계획 세우고 있었지?', fx: 'exclamation' },
          { who: 'hero', text: '앗, 들켰다! 방금 칠판 필기 다 적었어요 교수님!', fx: 'sweat' },
        ],
        lina:   [
          { who: 'hero', text: '교수님, 방금 설명해 주신 공식과 지난주 원리가 연결되나요?', fx: 'question' },
          { who: 'npc',  text: '오, 아주 날카로운 질문일세! 바로 그 지점이 핵심이지.', fx: 'idea' },
        ],
        eunsung:[
          { who: 'hero', text: '교수님, 이 가설의 예외 조건도 함께 검토해 봐야 하지 않을까요?', fx: 'idea' },
          { who: 'npc',  text: '은성 군은 늘 한 걸음 더 깊이 보는군. 훌륭해!', fx: 'sparkle' },
        ],
        _default: [
          { who: 'hero', text: '교수님, 오늘 배운 핵심 원리 한 번만 더 짚어 주실 수 있나요?', fx: 'question' },
          { who: 'npc',  text: '물론이지! 이 구조를 이해하면 다른 분야도 한눈에 보인다네.', fx: 'idea' },
          { who: 'hero', text: '아하! 이제 딱 이해됐어요. 바로 아카이브에 적어 둘게요!', fx: 'sparkle' },
        ],
      },
    },
    npc_cafe_barista: {
      id: 'npc_cafe_barista',
      name: '북카페 바리스타',
      rooms: ['rainy_cafe', 'cafe', 'bakery'],
      x: 23, y: 74, face: 1, intervalMs: 540,
      idleLines: [
        { text: '비 오는 날엔 따뜻한 핸드드립 향이 딱이죠.', fx: 'music' },
        { text: '갓 구운 크루아상과 라떼 준비되어 있습니다~', fx: 'sparkle' },
        { text: '책 읽기 좋은 창가 자리 비워 두었어요.', fx: 'heart' },
      ],
      banter: {
        seowoo: [
          { who: 'hero', text: '사장님, 오늘도 따뜻한 카페라떼 두 잔 부탁드려요!', fx: 'heart' },
          { who: 'npc',  text: '서우 씨 단골 메뉴죠~ 거품 넉넉하게 올려 드릴게요.', fx: 'music' },
        ],
        juwon:  [
          { who: 'hero', text: '오늘 원두 산미가 아주 깔끔하군요. 향이 훌륭합니다.', fx: 'sparkle' },
          { who: 'npc',  text: '알아봐 주시니 기쁘네요. 에티오피아 싱글 오리진입니다.', fx: 'heart' },
        ],
        moa:    [
          { who: 'hero', text: '사장님~ 크루아상 냄새가 너무 좋아서 못 지나치겠어요!', fx: 'heart' },
          { who: 'npc',  text: '하하, 방금 오븐에서 나왔어요. 따뜻한 코코아랑 같이 드세요~', fx: 'music' },
        ],
        _default: [
          { who: 'npc',  text: '따뜻한 드립 커피 나왔습니다. 오늘도 좋은 독서 시간 되세요!', fx: 'music' },
          { who: 'hero', text: '감사해요! 커피 향 맡으니까 글이 술술 읽힐 것 같아요.', fx: 'heart' },
        ],
      },
    },
    npc_gym_coach: {
      id: 'npc_gym_coach',
      name: '헬스장 코치',
      rooms: ['gym'],
      x: 78, y: 75, face: -1, intervalMs: 440,
      idleLines: [
        { text: '호흡 크게! 하나, 둘! 자세 아주 좋아요!', fx: 'flame' },
        { text: '운동 후 수분 보충 절대 잊지 마세요!', fx: 'sweat' },
        { text: '몸이 단단해져야 공부 집중력도 오래 갑니다!', fx: 'crown' },
      ],
      banter: {
        moa:    [
          { who: 'hero', text: '으으… 코치님, 이 덤벨 보기보다 너무 무거워요…', fx: 'sweat' },
          { who: 'npc',  text: '할 수 있습니다 모아 씨! 딱 세 번만 더! 파이팅!!', fx: 'flame' },
          { who: 'hero', text: '으아악… 완료!! 오늘 운동 대성공이에요!', fx: 'sparkle' },
        ],
        taeo:   [
          { who: 'hero', text: '코치님! 오늘 유산소 30분 기록 깨 볼게요!', fx: 'flame' },
          { who: 'npc',  text: '오, 태오 씨 페이스 최고입니다! 마지막까지 밀어붙여요!', fx: 'crown' },
        ],
        _default: [
          { who: 'npc',  text: '좋아요! 코어에 힘 딱 주고 마지막 한 세트만 더 갑시다!', fx: 'flame' },
          { who: 'hero', text: '후아~ 땀 좀 흘리고 나니 머리가 훨씬 맑아졌어요!', fx: 'sparkle' },
        ],
      },
    },
    npc_pool_coach: {
      id: 'npc_pool_coach',
      name: '수영장 코치',
      rooms: ['pool'],
      x: 82, y: 85, face: -1, intervalMs: 480,
      idleLines: [
        { text: '스톱워치 체크! 오늘 랩타임 아주 훌륭해요!', fx: 'sparkle' },
        { text: '어깨 힘 빼고 물살을 길게 타 보세요~', fx: 'splash' },
        { text: '휴식 시간엔 벤치에서 물 한 모금 꼭 마시세요!', fx: 'heart' },
      ],
      banter: {
        lina:   [
          { who: 'hero', text: '키, 킥판 잡고 천천히 연습해 볼게요…!', fx: 'sweat' },
          { who: 'npc',  text: '리나 씨 발차기 리듬 좋아요! 시선만 살짝 앞을 보세요!', fx: 'sparkle' },
        ],
        moa:    [
          { who: 'hero', text: '코치님~ 튜브 타고 둥둥 떠다니는 것도 운동 맞죠?', fx: 'sparkle' },
          { who: 'npc',  text: '하하, 물이랑 친해지는 게 반이죠! 발차기만 살짝 해 볼까요?', fx: 'splash' },
        ],
        _default: [
          { who: 'npc',  text: '나이스 턴! 지금 페이스 그대로 레인 한 바퀴 더 돌아 볼까요?', fx: 'splash' },
          { who: 'hero', text: '시원하게 물살을 가르니까 피로가 싹 풀려요!', fx: 'sparkle' },
        ],
      },
    },
  },

  /* ── 배경별 정밀 네비게이션 규격 (Walkable Zone / Blocked Rects / Waypoint Path Graph / Depth Scale) ── */
  _NAV_DEFAULTS: {
    indoor:  { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 68, maxY: 88 }, blockedRects: [], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 46, y: 78 }, { x: 58, y: 80 }, { x: 38, y: 82 }] },
    terrace: { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 48, y: 80 }, { x: 36, y: 82 }, { x: 62, y: 78 }] },
  },

  _NAV_CONFIG: {
    /* 1. 길·통로 추적(Path Graph) & 하이브리드 배경들 */
    airplane: {
      movementMode: 'path_graph',
      walkableBounds: { minX: 34, maxX: 66, minY: 58, maxY: 90 },
      blockedRects: [{ minX: 0, maxX: 33, minY: 0, maxY: 100 }, { minX: 67, maxX: 100, minY: 0, maxY: 100 }],
      depthScaleRange: [0.72, 1.12],
      spawnPoints: [{ x: 50, y: 78 }, { x: 50, y: 68 }],
      waypoints: [
        { id: 'aisle_front', x: 50, y: 59, neighbors: ['aisle_mid'] },
        { id: 'aisle_mid',   x: 50, y: 74, neighbors: ['aisle_front', 'aisle_back', 'seat_l', 'seat_r'] },
        { id: 'seat_l',      x: 37, y: 74, neighbors: ['aisle_mid'], actSlot: 'a' },
        { id: 'seat_r',      x: 63, y: 74, neighbors: ['aisle_mid'], actSlot: 'b' },
        { id: 'aisle_back',  x: 50, y: 89, neighbors: ['aisle_mid'] },
      ],
    },
    gyeongbok: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 18, maxX: 82, minY: 68, maxY: 91 },
      blockedRects: [{ minX: 0, maxX: 18, minY: 60, maxY: 84 }, { minX: 82, maxX: 100, minY: 60, maxY: 84 }],
      depthScaleRange: [0.82, 1.08],
      spawnPoints: [{ x: 42, y: 76 }, { x: 52, y: 84 }],
      waypoints: [
        { id: 'eodo_top',  x: 42, y: 69, neighbors: ['eodo_mid'], actSlot: 'a' },
        { id: 'eodo_mid',  x: 38, y: 79, neighbors: ['eodo_top', 'eodo_bot', 'yard_c'] },
        { id: 'eodo_bot',  x: 32, y: 88, neighbors: ['eodo_mid', 'yard_c'] },
        { id: 'yard_c',    x: 54, y: 84, neighbors: ['eodo_mid', 'eodo_bot', 'yard_r'], actSlot: 'b' },
        { id: 'yard_r',    x: 72, y: 80, neighbors: ['yard_c'] },
      ],
    },
    camping: {
      movementMode: 'path_graph',
      walkableBounds: { minX: 22, maxX: 76, minY: 74, maxY: 88 },
      blockedRects: [{ minX: 0, maxX: 22, minY: 50, maxY: 74 }, { minX: 76, maxX: 100, minY: 50, maxY: 84 }],
      depthScaleRange: [0.88, 1.04],
      spawnPoints: [{ x: 50, y: 82 }, { x: 28, y: 78 }],
      waypoints: [
        { id: 'tent_front', x: 26, y: 77, neighbors: ['trail_mid'], actSlot: 'b' },
        { id: 'trail_mid',  x: 50, y: 83, neighbors: ['tent_front', 'fire_front'] },
        { id: 'fire_front', x: 70, y: 80, neighbors: ['trail_mid'], actSlot: 'a' },
      ],
    },
    pool: {
      movementMode: 'path_graph',
      walkableBounds: { minX: 18, maxX: 78, minY: 65, maxY: 91 },
      blockedRects: [{ minX: 79, maxX: 100, minY: 78, maxY: 95 }],
      depthScaleRange: [0.90, 1.05],
      spawnPoints: [{ x: 46, y: 87 }, { x: 34, y: 88 }],
      waypoints: [
        { id: 'lane_l',   x: 24, y: 70, neighbors: ['lane_m'], swim: true, actSlot: 'a' },
        { id: 'lane_m',   x: 50, y: 71, neighbors: ['lane_l', 'lane_r', 'deck_c'], swim: true, actSlot: 'a' },
        { id: 'lane_r',   x: 72, y: 70, neighbors: ['lane_m'], swim: true, actSlot: 'a' },
        { id: 'deck_l',   x: 26, y: 87, neighbors: ['deck_c'], actSlot: 'b' },
        { id: 'deck_c',   x: 50, y: 88, neighbors: ['deck_l', 'deck_r', 'lane_m'] },
        { id: 'deck_r',   x: 71, y: 86, neighbors: ['deck_c'], npc: 'npc_pool_coach', actSlot: 'b' },
      ],
    },
    kyoto: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 28, maxX: 82, minY: 73, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 30, minY: 64, maxY: 82 }],
      depthScaleRange: [0.90, 1.04],
      spawnPoints: [{ x: 52, y: 81 }, { x: 66, y: 82 }],
      waypoints: [
        { id: 'engawa_l', x: 34, y: 82, neighbors: ['engawa_c'], actSlot: 'a' },
        { id: 'engawa_c', x: 56, y: 81, neighbors: ['engawa_l', 'engawa_r'] },
        { id: 'engawa_r', x: 76, y: 79, neighbors: ['engawa_c'], actSlot: 'b' },
      ],
    },
    xmas_market: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 20, maxX: 80, minY: 59, maxY: 90 },
      blockedRects: [
        { minX: 0, maxX: 26, minY: 50, maxY: 72 },
        { minX: 75, maxX: 100, minY: 52, maxY: 74 },
        { minX: 55, maxX: 72, minY: 48, maxY: 59 },
      ],
      depthScaleRange: [0.82, 1.08],
      spawnPoints: [{ x: 42, y: 80 }, { x: 54, y: 83 }, { x: 64, y: 76 }],
      waypoints: [
        { id: 'mkt_left_stall',  x: 29, y: 69, neighbors: ['mkt_center_plaza', 'mkt_tree_front'], actSlot: 'a' },
        { id: 'mkt_tree_front',  x: 60, y: 64, neighbors: ['mkt_left_stall', 'mkt_right_stall', 'mkt_center_plaza'], actSlot: 'b' },
        { id: 'mkt_right_stall', x: 72, y: 73, neighbors: ['mkt_tree_front', 'mkt_center_plaza'], actSlot: 'a' },
        { id: 'mkt_center_plaza',x: 50, y: 83, neighbors: ['mkt_left_stall', 'mkt_tree_front', 'mkt_right_stall'] },
      ],
    },
    snow_blvd: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 24, maxX: 72, minY: 59, maxY: 91 },
      blockedRects: [
        { minX: 0, maxX: 25, minY: 56, maxY: 86 },
        { minX: 71, maxX: 100, minY: 56, maxY: 95 },
      ],
      depthScaleRange: [0.76, 1.08],
      spawnPoints: [{ x: 44, y: 79 }, { x: 52, y: 84 }],
      waypoints: [
        { id: 'blvd_far_walk',     x: 44, y: 60, neighbors: ['blvd_cafe_bench', 'blvd_river_rail'] },
        { id: 'blvd_cafe_bench',   x: 33, y: 75, neighbors: ['blvd_far_walk', 'blvd_front_square', 'blvd_river_rail'], actSlot: 'a' },
        { id: 'blvd_river_rail',   x: 62, y: 75, neighbors: ['blvd_far_walk', 'blvd_cafe_bench', 'blvd_front_square'], actSlot: 'b' },
        { id: 'blvd_front_square', x: 48, y: 88, neighbors: ['blvd_cafe_bench', 'blvd_river_rail'] },
      ],
    },
    /* 2. NPC 연동 공간들 (상호작용 앵커 노드 포함) */
    boutique: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 30, maxX: 82, minY: 69, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 29, minY: 60, maxY: 82 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 52, y: 82 }, { x: 42, y: 80 }],
      waypoints: [
        { id: 'shop_counter', x: 35, y: 77, neighbors: ['shop_center', 'shop_mirror'], npc: 'npc_boutique_unnie', actSlot: 'b' },
        { id: 'shop_mirror',  x: 54, y: 73, neighbors: ['shop_counter', 'shop_rack', 'shop_center'], actSlot: 'a' },
        { id: 'shop_rack',    x: 74, y: 75, neighbors: ['shop_mirror', 'shop_center'], actSlot: 'a' },
        { id: 'shop_center',  x: 52, y: 85, neighbors: ['shop_counter', 'shop_mirror', 'shop_rack'] },
      ],
    },
    eu_class: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 28, maxX: 80, minY: 68, maxY: 89 },
      blockedRects: [{ minX: 70, maxX: 100, minY: 58, maxY: 75 }],
      depthScaleRange: [0.88, 1.06],
      spawnPoints: [{ x: 38, y: 78 }, { x: 50, y: 82 }],
      waypoints: [
        { id: 'cls_podium', x: 56, y: 76, neighbors: ['cls_mid', 'cls_back'], npc: 'npc_classroom_professor', actSlot: 'a' },
        { id: 'cls_mid',    x: 42, y: 78, neighbors: ['cls_podium', 'cls_window', 'cls_back'], actSlot: 'a' },
        { id: 'cls_window', x: 30, y: 80, neighbors: ['cls_mid', 'cls_back'], actSlot: 'b' },
        { id: 'cls_back',   x: 50, y: 87, neighbors: ['cls_podium', 'cls_mid', 'cls_window'] },
      ],
    },
    classroom: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 32, maxX: 82, minY: 68, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 29, minY: 58, maxY: 76 }],
      depthScaleRange: [0.86, 1.05],
      spawnPoints: [{ x: 52, y: 79 }, { x: 64, y: 82 }],
      waypoints: [
        { id: 'cls_podium', x: 36, y: 72, neighbors: ['cls_mid'], npc: 'npc_classroom_professor', actSlot: 'a' },
        { id: 'cls_mid',    x: 54, y: 77, neighbors: ['cls_podium', 'cls_window', 'cls_back'], actSlot: 'a' },
        { id: 'cls_window', x: 73, y: 78, neighbors: ['cls_mid', 'cls_back'], actSlot: 'b' },
        { id: 'cls_back',   x: 52, y: 87, neighbors: ['cls_mid', 'cls_window'] },
      ],
    },
    rainy_cafe: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 30, maxX: 82, minY: 70, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 28, minY: 62, maxY: 82 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 50, y: 81 }, { x: 64, y: 80 }],
      waypoints: [
        { id: 'cafe_bar',    x: 34, y: 76, neighbors: ['cafe_mid'], npc: 'npc_cafe_barista' },
        { id: 'cafe_mid',    x: 52, y: 82, neighbors: ['cafe_bar', 'cafe_window'] },
        { id: 'cafe_window', x: 72, y: 78, neighbors: ['cafe_mid'] },
      ],
    },
    cafe: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 30, maxX: 82, minY: 70, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 28, minY: 62, maxY: 82 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 50, y: 81 }],
      waypoints: [
        { id: 'cafe_bar',    x: 34, y: 76, neighbors: ['cafe_mid'], npc: 'npc_cafe_barista' },
        { id: 'cafe_mid',    x: 52, y: 82, neighbors: ['cafe_bar', 'cafe_window'] },
        { id: 'cafe_window', x: 72, y: 78, neighbors: ['cafe_mid'] },
      ],
    },
    bakery: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 30, maxX: 82, minY: 70, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 28, minY: 62, maxY: 82 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 52, y: 82 }],
      waypoints: [
        { id: 'bake_counter', x: 35, y: 76, neighbors: ['bake_mid'], npc: 'npc_cafe_barista' },
        { id: 'bake_mid',     x: 54, y: 83, neighbors: ['bake_counter', 'bake_display'] },
        { id: 'bake_display', x: 73, y: 78, neighbors: ['bake_mid'] },
      ],
    },
    gym: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 20, maxX: 72, minY: 69, maxY: 89 },
      blockedRects: [{ minX: 73, maxX: 100, minY: 66, maxY: 84 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 48, y: 81 }, { x: 36, y: 80 }],
      waypoints: [
        { id: 'gym_mat',    x: 32, y: 78, neighbors: ['gym_center'], actSlot: 'a' },
        { id: 'gym_center', x: 50, y: 82, neighbors: ['gym_mat', 'gym_coach', 'gym_bench'] },
        { id: 'gym_coach',  x: 66, y: 77, neighbors: ['gym_center'], npc: 'npc_gym_coach', actSlot: 'a' },
        { id: 'gym_bench',  x: 44, y: 88, neighbors: ['gym_center'], actSlot: 'b' },
      ],
    },
    campus: {
      movementMode: 'hybrid',
      walkableBounds: { minX: 30, maxX: 82, minY: 69, maxY: 89 },
      blockedRects: [{ minX: 0, maxX: 28, minY: 58, maxY: 76 }],
      depthScaleRange: [0.88, 1.05],
      spawnPoints: [{ x: 52, y: 80 }],
      waypoints: [
        { id: 'cmp_prof', x: 35, y: 72, neighbors: ['cmp_mid'], npc: 'npc_classroom_professor' },
        { id: 'cmp_mid',  x: 54, y: 80, neighbors: ['cmp_prof', 'cmp_win'] },
        { id: 'cmp_win',  x: 74, y: 78, neighbors: ['cmp_mid'] },
      ],
    },
    /* 3. 세계여행 테라스 & 상점가 & 기존 서재 (안전 바닥 폴리곤/박스 + 원근감) */
    paris:        { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 48, y: 80 }] },
    venice:       { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 81 }] },
    star_terrace: { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 48, y: 80 }] },
    observatory:  { movementMode: 'free_roam', walkableBounds: { minX: 22, maxX: 78, minY: 68, maxY: 88 }, blockedRects: [], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 48, y: 78 }] },
    blossom:      { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 81 }] },
    med_day:      { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 81 }] },
    med_sunset:   { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 81 }] },
    stationery:   { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 69, maxY: 89 }, blockedRects: [{ minX: 0, maxX: 24, minY: 60, maxY: 78 }], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 52, y: 80 }] },
    flower_shop:  { movementMode: 'free_roam', walkableBounds: { minX: 22, maxX: 78, minY: 69, maxY: 89 }, blockedRects: [], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 50, y: 80 }] },
    record_shop:  { movementMode: 'free_roam', walkableBounds: { minX: 22, maxX: 78, minY: 69, maxY: 89 }, blockedRects: [{ minX: 0, maxX: 24, minY: 60, maxY: 78 }], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 50, y: 80 }] },
    fireplace:    { movementMode: 'free_roam', walkableBounds: { minX: 22, maxX: 78, minY: 68, maxY: 88 }, blockedRects: [], depthScaleRange: [0.88, 1.05], spawnPoints: [{ x: 50, y: 79 }] },
    attic:        { movementMode: 'free_roam', walkableBounds: { minX: 22, maxX: 78, minY: 69, maxY: 88 }, blockedRects: [], depthScaleRange: [0.88, 1.04], spawnPoints: [{ x: 50, y: 79 }] },
    park:         { movementMode: 'path_graph', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.82, 1.06], spawnPoints: [{ x: 46, y: 81 }],
      waypoints: [
        { id: 'pk_l', x: 24, y: 76, neighbors: ['pk_c'] },
        { id: 'pk_c', x: 50, y: 82, neighbors: ['pk_l', 'pk_r'] },
        { id: 'pk_r', x: 76, y: 76, neighbors: ['pk_c'] },
      ],
    },
    street:       { movementMode: 'path_graph', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.82, 1.06], spawnPoints: [{ x: 50, y: 82 }],
      waypoints: [
        { id: 'st_l', x: 24, y: 78, neighbors: ['st_c'] },
        { id: 'st_c', x: 50, y: 84, neighbors: ['st_l', 'st_r'] },
        { id: 'st_r', x: 76, y: 78, neighbors: ['st_c'] },
      ],
    },
    beach:        { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 82 }] },
    terrace:      { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 70, maxY: 90 }, blockedRects: [], depthScaleRange: [0.86, 1.06], spawnPoints: [{ x: 50, y: 81 }] },
    /* 4. Track C 낮↔밤/노을 전환 7개 글로벌 공간 (안전 바닥 & 원근감 통합) */
    tc_coworking: { movementMode: 'free_roam', walkableBounds: { minX: 20, maxX: 80, minY: 70, maxY: 89 }, blockedRects: [], depthScaleRange: [0.86, 1.05], spawnPoints: [{ x: 48, y: 81 }, { x: 60, y: 80 }, { x: 36, y: 82 }] },
    tc_paris:     { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 48, y: 82 }, { x: 34, y: 83 }, { x: 64, y: 81 }] },
    tc_tokyo:     { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 50, y: 82 }, { x: 36, y: 81 }, { x: 64, y: 83 }] },
    tc_seoul:     { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 48, y: 82 }, { x: 36, y: 84 }, { x: 62, y: 81 }] },
    tc_newyork:   { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 50, y: 82 }, { x: 34, y: 82 }, { x: 65, y: 81 }] },
    tc_athens:    { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 48, y: 82 }, { x: 36, y: 81 }, { x: 62, y: 83 }] },
    tc_rome:      { movementMode: 'free_roam', walkableBounds: { minX: 18, maxX: 82, minY: 72, maxY: 90 }, blockedRects: [], depthScaleRange: [0.85, 1.06], spawnPoints: [{ x: 50, y: 82 }, { x: 36, y: 83 }, { x: 64, y: 81 }] },
  },

  /* ── §9 배경별 맞춤 말풍선 대사 풀 (characterId · trigger · effectIcon) ── */
  _BG_SPEECH_POOL: {
    fireplace: [
      { characterId: 'sera',   text: '벽난로 불빛이 참 따뜻하네요. 오늘 기록도 천천히 시작해 볼까요?', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'hajun',  text: '밖에 눈 많이 오네. 오늘은 여기서 같이 집중하자.', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'moa',    text: '따뜻한 코코아 마시니까 노곤노곤해져요…', fx: 'zzz', trigger: 'roam_idle' },
      { characterId: 'hayoon', text: '창밖 눈 내리는 거 봐! 완전 동화 속 같지 않아?', fx: 'sparkle', trigger: 'roam_idle' },
      { characterId: 'claire', text: '추운 밤엔 따뜻한 홍차와 좋은 책 한 권이면 충분하죠.', fx: 'music', trigger: 'action_slot' },
      { text: '벽난로 타닥거리는 소리 들으니까 마음이 편해져요.', fx: 'heart', trigger: 'on_tap' },
    ],
    campus: [
      { characterId: 'eunsung', text: '조용해서 집중하기 딱 좋은 오후군요. 계획을 정리해 봅시다.', fx: 'idea', trigger: 'on_enter' },
      { characterId: 'lina',    text: '창밖 단풍이 정말 예뻐요… 아, 얼른 공부해야죠!', fx: 'sweat', trigger: 'on_enter' },
      { characterId: 'seowoo',  text: '잠깐 쉬면서 스트레칭 한 번 할래? 내가 라떼 챙겨 왔어.', fx: 'heart', trigger: 'roam_idle' },
      { characterId: 'juwon',   text: '오늘 목표한 분량은 끝까지 마무리해 두는 게 좋겠어.', fx: 'flame', trigger: 'action_slot' },
      { text: '가을 햇살 아래에서 읽는 책은 유독 잘 들어오는 것 같아요.', fx: 'sparkle', trigger: 'on_tap' },
    ],
    rainy_cafe: [
      { characterId: 'sera',   text: '빗소리랑 커피 향이 어우러지니까 기분이 차분해져요.', fx: 'music', trigger: 'on_enter' },
      { characterId: 'seowoo', text: '비 오는 날엔 역시 따뜻한 카페라떼지! 창가 자리 잡았어.', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'moa',    text: '창문에 빗방울 맺히는 거 구경하는 거 너무 좋아요.', fx: 'ellipsis', trigger: 'roam_idle' },
      { characterId: 'juwon',  text: '바리스타가 내린 드립 커피, 향이 꽤 괜찮군.', fx: 'sparkle', trigger: 'action_slot' },
      { text: '우산 잘 챙겼죠? 비 그칠 때까지 여기서 조금 더 쉬어가요.', fx: 'heart', trigger: 'on_tap' },
    ],
    gym: [
      { characterId: 'taeo',   text: '오예! 오늘 유산소 30분 깔끔하게 가보자고!', fx: 'flame', trigger: 'on_enter' },
      { characterId: 'hayoon', text: '아침 햇살 받으면서 운동하니까 상쾌하다!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'moa',    text: '으으… 이 덤벨, 보기보다 너무 무거워요…', fx: 'sweat', trigger: 'action_slot' },
      { characterId: 'hajun',  text: '한 세트만 더 채우고 쉬자. 자세 흐트러지지 않게.', fx: 'flame', trigger: 'action_slot' },
      { characterId: 'seowoo', text: '물 마시면서 해! 무리하면 안 돼.', fx: 'heart', trigger: 'roam_idle' },
      { text: '운동하고 나면 공부도 훨씬 잘 되는 거 알죠?', fx: 'crown', trigger: 'on_tap' },
    ],
    eu_class: [
      { characterId: 'eunsung', text: '자, 오늘 다룰 핵심 개념부터 칠판에 정리해 드리겠습니다.', fx: 'idea', trigger: 'on_enter' },
      { characterId: 'lina',    text: '교수님, 방금 설명해 주신 부분 질문 있어요!', fx: 'question', trigger: 'action_slot' },
      { characterId: 'moa',     text: '오후 햇살이 너무 따뜻해서… 눈이 자꾸 감겨요…', fx: 'zzz', trigger: 'action_slot' },
      { characterId: 'hayoon',  text: '헉! 방금 나 살짝 졸았나? 교수님이랑 눈 마주친 것 같아!', fx: 'exclamation', trigger: 'roam_idle' },
      { characterId: 'taeo',    text: '필기 놓친 부분 있으면 내 노트 빌려줄까?', fx: 'music', trigger: 'roam_idle' },
      { text: '수업 집중! 오늘 배운 건 바로 아카이브에 정리해 둬요.', fx: 'idea', trigger: 'on_tap' },
    ],
    pool: [
      { characterId: 'seowoo', text: '물 온도 딱 좋다! 같이 가볍게 몸 풀어볼래?', fx: 'splash', trigger: 'on_enter' },
      { characterId: 'lina',   text: '키, 킥판 잡고 천천히 연습해 볼게요…!', fx: 'sweat', trigger: 'action_slot' },
      { characterId: 'moa',    text: '튜브 타고 둥둥 떠다니는 게 제일 행복해요~', fx: 'sparkle', trigger: 'action_slot' },
      { characterId: 'claire', text: '수영장 물결이 햇빛에 반짝여서 참 우아하네요.', fx: 'sparkle', trigger: 'roam_idle' },
      { characterId: 'taeo',   text: '누가 저쪽 끝까지 먼저 찍고 오나 내기할래?', fx: 'flame', trigger: 'action_slot' },
      { text: '시원하게 수영하고 나니까 머리가 맑아지는 기분이에요!', fx: 'splash', trigger: 'on_tap' },
    ],
    camping: [
      { characterId: 'taeo',   text: '모닥불 피웠다! 마시멜로 노릇노릇하게 구워줄게!', fx: 'flame', trigger: 'on_enter' },
      { characterId: 'seowoo', text: '호수 바람 맞으면서 기타 치니까 진짜 힐링된다.', fx: 'music', trigger: 'action_slot' },
      { characterId: 'juwon',  text: '야외에서 마시는 핸드드립 커피도 나쁘지 않군.', fx: 'sparkle', trigger: 'action_slot' },
      { characterId: 'sera',   text: '숲 향기가 가득해요. 잠깐 쉬어가기 정말 좋은 곳이네요.', fx: 'heart', trigger: 'roam_idle' },
      { text: '타닥타닥 모닥불 보면서 불멍 조금만 더 할까요?', fx: 'heart', trigger: 'on_tap' },
    ],
    star_terrace: [
      { characterId: 'lina',    text: '와… 오늘 밤하늘 은하수가 정말 선명해요! 망원경으로 보실래요?', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'eunsung', text: '관측 조건이 완벽합니다. 성도를 펼쳐두고 기록해 봅시다.', fx: 'idea', trigger: 'action_slot' },
      { characterId: 'hajun',   text: '방금 저기 유성 떨어졌어. 소원 빌었어?', fx: 'exclamation', trigger: 'roam_idle' },
      { characterId: 'moa',     text: '별빛이 쏟아질 것 같아요… 밤공기도 시원하고 좋아요.', fx: 'heart', trigger: 'roam_idle' },
      { text: '오늘 하루도 수고했어요. 별 보면서 잠깐 숨 고르고 가요.', fx: 'sparkle', trigger: 'on_tap' },
    ],
    boutique: [
      { characterId: 'hayoon', text: '우와, 여기 예쁜 옷 진짜 많다! 이것저것 다 입어보고 싶어!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'lina',   text: '어, 언니… 이건 저한테 너무 화려하지 않을까요?!', fx: 'sweat', trigger: 'action_slot' },
      { characterId: 'claire', text: '원단 마감이 꽤 훌륭하군요. 점원분 안목이 남다르세요.', fx: 'sparkle', trigger: 'action_slot' },
      { characterId: 'hajun',  text: '이 코트 핏 괜찮은데. 조금만 깎아주면 바로 살게요.', fx: 'exclamation', trigger: 'action_slot' },
      { characterId: 'taeo',   text: '에이~ 단골인데 서비스 하나 챙겨주세요!', fx: 'music', trigger: 'action_slot' },
      { text: '새 옷으로 갈아입으면 공부할 때 기분 전환도 확실히 될 거예요!', fx: 'heart', trigger: 'on_tap' },
    ],
    bakery: [
      { characterId: 'moa',    text: '갓 구운 크루아상 냄새가 여기까지 나요! 어떤 걸로 고를까요?', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'sera',   text: '달콤한 베리 타르트 하나 사서 서재에서 같이 나눠 먹어요.', fx: 'sparkle', trigger: 'roam_idle' },
      { characterId: 'seowoo', text: '당 충전 완료! 이제 다시 힘내서 공부해 볼까?', fx: 'music', trigger: 'action_slot' },
      { text: '빵 굽는 냄새는 언제 맡아도 기분이 좋아져요.', fx: 'heart', trigger: 'on_tap' },
    ],
    stationery: [
      { characterId: 'sera',    text: '오래된 종이 냄새랑 만년필 잉크 색감이 너무 예뻐요.', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'eunsung', text: '찾던 절판본이 여기 꽂혀 있었군요. 귀한 발견입니다.', fx: 'idea', trigger: 'action_slot' },
      { characterId: 'lina',    text: '새 노트랑 만년필을 사면 필기할 맛이 두 배가 되죠!', fx: 'heart', trigger: 'roam_idle' },
      { text: '오늘 아카이브에 새로 채울 만한 좋은 책이 있을까요?', fx: 'question', trigger: 'on_tap' },
    ],
    flower_shop: [
      { characterId: 'claire', text: '유리 온실 가득 꽃향기가 번지네요. 책상 위에 둘 꽃을 골라볼까요?', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'hayoon', text: '햇살이 유리 천장으로 쏟아져서 사진 찍기 최고야!', fx: 'heart', trigger: 'roam_idle' },
      { text: '싱그러운 초록빛을 보니까 눈의 피로가 싹 풀리는 것 같아요.', fx: 'sparkle', trigger: 'on_tap' },
    ],
    record_shop: [
      { characterId: 'hajun',  text: '이 바이닐 사운드 미쳤다. 작업할 때 틀어두면 딱이겠는데.', fx: 'music', trigger: 'on_enter' },
      { characterId: 'seowoo', text: '따뜻한 어쿠스틱 LP 한 장 골라봤어. 같이 들어볼래?', fx: 'music', trigger: 'action_slot' },
      { text: '좋아하는 음악을 틀어두면 집중 시간이 훨씬 빨리 지나가요.', fx: 'heart', trigger: 'on_tap' },
    ],
    med_day: [
      { characterId: 'hayoon', text: '지중해 바다가 반짝반짝해! 휴가 온 기분 제대로 난다!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'claire', text: '바닷바람이 선선하네요. 시원한 레몬티 한 잔 하시죠.', fx: 'music', trigger: 'roam_idle' },
      { characterId: 'lina',   text: '바, 바다가 예쁘긴 한데… 로브는 꼭 여미고 있을게요!', fx: 'sweat', trigger: 'on_tap' },
      { text: '탁 트인 바다를 보니까 답답했던 마음이 시원하게 풀려요.', fx: 'sparkle', trigger: 'roam_idle' },
    ],
    blossom: [
      { characterId: 'sera', text: '벚꽃잎이 바람에 흩날려요. 봄날 산책하기 딱 좋은 날씨네요.', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'moa',  text: '분수대 소리 들으면서 꽃구경하니까 너무 포근해요~', fx: 'music', trigger: 'roam_idle' },
      { text: '봄바람과 함께 기분 좋은 하루를 시작해 봐요!', fx: 'sparkle', trigger: 'on_tap' },
    ],
    airplane: [
      { characterId: 'juwon',  text: '이륙 준비 완료. 착륙할 때까지 이번 비행 시간 동안 깔끔하게 집중해 보자.', fx: 'flame', trigger: 'on_enter' },
      { characterId: 'hayoon', text: '창밖 구름 바다 좀 봐! 비행기 안에서 공부하니까 설렌다!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'sera',   text: '기내 테이블에 노트 펼쳤어요. 목적지 도착할 때까지 같이 힘내요.', fx: 'idea', trigger: 'action_slot' },
      { text: '조금만 더 집중하면 곧 목적지에 착륙해요!', fx: 'crown', trigger: 'on_tap' },
    ],
    gyeongbok: [
      { characterId: 'sera',    text: '경복궁 처마 선이 정말 고와요. 한복 입고 걸으니 기분이 남다르네요.', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'eunsung', text: '고궁의 단청과 북한산 능선이 참 단정하게 어우러지는군요.', fx: 'idea', trigger: 'roam_idle' },
      { characterId: 'taeo',    text: '어도 길 따라 걸어보자! 여기 포토존 완전 대박인데?', fx: 'music', trigger: 'roam_idle' },
      { text: '서울의 아름다운 고궁에서 잠깐 여유를 즐겨봐요!', fx: 'heart', trigger: 'on_tap' },
    ],
    kyoto: [
      { characterId: 'claire', text: '교토 툇마루에서 마시는 말차 한 잔, 참 고즈넉하고 좋네요.', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'moa',    text: '달콤한 화과자가 너무 예뻐서 먹기 아까워요!', fx: 'heart', trigger: 'action_slot' },
      { text: '저 멀리 오층탑이 보여요. 차분하게 쉬어가기 좋은 오후네요.', fx: 'music', trigger: 'on_tap' },
    ],
    paris: [
      { characterId: 'hayoon', text: '에펠탑이다!! 크루아상 먹으면서 파리 풍경 보니까 꿈만 같아!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'hajun',  text: '파리 노천 카페 분위기 괜찮네. 오늘 작업 영감 좀 떠오르겠어.', fx: 'music', trigger: 'roam_idle' },
      { text: '파리의 오후 햇살 아래에서 여유롭게 기록을 남겨봐요.', fx: 'heart', trigger: 'on_tap' },
    ],
    venice: [
      { characterId: 'seowoo', text: '운하 위로 곤돌라 지나가는 거 봐! 젤라또 하나씩 사 먹을래?', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'juwon',  text: '베네치아 수로 풍경이 꽤 인상적이군. 잠깐 에스프레소 한 잔 하고 가자.', fx: 'sparkle', trigger: 'roam_idle' },
      { text: '물빛이 반짝이는 베네치아 광장, 오래 기억에 남을 것 같아요!', fx: 'sparkle', trigger: 'on_tap' },
    ],
    xmas_market: [
      { characterId: 'hayoon', text: '와, 광장 트리 불빛 진짜 예쁘다! 눈송이 잡으면서 사진 찍자!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'moa',    text: '별 모양 진저브레드 쿠키 냄새가 너무 달콤해요~ 하나만 더 먹을래요!', fx: 'heart', trigger: 'action_slot' },
      { characterId: 'sera',   text: '손 시려울 땐 따뜻한 핫초코죠. 저기 유리 별 장식도 참 곱네요.', fx: 'sparkle', trigger: 'action_slot' },
      { characterId: 'seowoo', text: '이 스노우볼 봐, 흔들면 작은 마을에 눈이 내려! 진짜 귀엽지 않아?', fx: 'music', trigger: 'action_slot' },
      { characterId: 'taeo',   text: '산타 모자 장착 완료! 트리 불빛 배경으로 인생샷 한 장 남겨줄게!', fx: 'exclamation', trigger: 'action_slot' },
      { characterId: 'juwon',  text: '시나몬 향 나는 따뜻한 사이다 한 잔이면 겨울 밤공기도 꽤 근사하군.', fx: 'sparkle', trigger: 'roam_idle' },
      { text: '반짝이는 마켓 불빛 아래에서 연말 분위기 제대로 느껴져요!', fx: 'heart', trigger: 'on_tap' },
    ],
    snow_blvd: [
      { characterId: 'claire',  text: '강 위로 내리는 눈을 보며 마시는 따뜻한 뱅쇼, 더없이 우아한 겨울밤이네요.', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'lina',    text: '눈꽃 가로등 불빛에 스노우볼이 반짝여요… 손이 살짝 시렵지만 정말 예뻐요!', fx: 'heart', trigger: 'action_slot' },
      { characterId: 'hajun',   text: '목도리 단단히 여며. 눈 맞으면서 마시는 핫초코도 나름 분위기 있네.', fx: 'heart', trigger: 'action_slot' },
      { characterId: 'eunsung', text: '손바닥 위에 내려앉은 눈결정이 꽤 정교하군요. 작은 선물도 준비해 두었습니다.', fx: 'idea', trigger: 'action_slot' },
      { characterId: 'sera',    text: '가로등에 매달린 눈꽃 장식이 강물에 비쳐서 동화 속 거리 같아요.', fx: 'music', trigger: 'roam_idle' },
      { text: '소복이 쌓인 눈길 따라 조금만 더 산책하고 들어갈까요?', fx: 'sparkle', trigger: 'on_tap' },
    ],
    tc_coworking: [
      { characterId: 'sera',    text: '라운지 커피 향이 은은하게 퍼져요. 오늘 분량도 같이 집중해 봐요!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'lina',    text: '콘센트 있는 창가 자리 잡았어요! 다크 모드로 바꾸면 야경도 근사해요.', fx: 'idea', trigger: 'on_enter' },
      { characterId: 'hajun',   text: '조용한 코워킹 라운지네. 집중하다가 잠깐 일상 톡으로 숨 돌리자.', fx: 'heart', trigger: 'roam_idle' },
      { text: '낮에는 햇살, 밤에는 스탠드 불빛으로 바뀌는 코워킹 라운지예요!', fx: 'sparkle', trigger: 'on_tap' },
    ],
    tc_paris: [
      { characterId: 'hayoon',  text: '파리 센 강변 산책로야! 노을 질 때 강물 색이 진짜 예술이야!', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'claire',  text: '고서점 부키니스트 구경하며 걷는 센 강변, 참 우아한 오후네요.', fx: 'music', trigger: 'roam_idle' },
      { text: '에펠탑이 보이는 파리 센 강변에서 잠깐 쉬어 가요.', fx: 'heart', trigger: 'on_tap' },
    ],
    tc_tokyo: [
      { characterId: 'lina',    text: '도쿄 타워가 한눈에 들어오는 시바 공원이에요! 바람이 정말 선선하네요.', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'taeo',    text: '여기 잔디밭 뷰 최고다! 다크 모드로 바꾸면 타워 불빛이 바로 켜져!', fx: 'music', trigger: 'roam_idle' },
      { text: '도쿄 시바 공원에서 잠깐 산책하며 머리를 식혀 볼까요?', fx: 'heart', trigger: 'on_tap' },
    ],
    tc_seoul: [
      { characterId: 'seowoo',  text: '한강 바람 맞으면서 잠깐 쉬니까 머리가 맑아지네요! 라면 생각난다.', fx: 'heart', trigger: 'on_enter' },
      { characterId: 'moa',     text: '돗자리 깔고 한강 노을 구경하면 하루 피로가 사르르 녹아요~', fx: 'sparkle', trigger: 'roam_idle' },
      { text: '서울 한강 공원에서 노을빛을 바라보며 오늘 하루를 정리해 봐요.', fx: 'music', trigger: 'on_tap' },
    ],
    tc_newyork: [
      { characterId: 'eunsung', text: '센트럴파크 호수 산책로는 생각을 정리하기에 꽤 훌륭한 장소군요.', fx: 'idea', trigger: 'on_enter' },
      { characterId: 'hayoon',  text: '뉴욕 센트럴파크 단풍이랑 스카이라인이 영화 한 장면 같아!', fx: 'sparkle', trigger: 'roam_idle' },
      { text: '뉴욕 센트럴파크 벤치에서 따뜻한 커피 한 잔 마시며 쉬어 가요.', fx: 'heart', trigger: 'on_tap' },
    ],
    tc_athens: [
      { characterId: 'sera',    text: '아테네 플라카 골목 너머로 파르테논 신전이 보여요! 우리 아카이브 같죠?', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'juwon',   text: '지중해 햇살과 고대 유적이 어우러진 풍경, 오래 기억에 남을 곳입니다.', fx: 'music', trigger: 'roam_idle' },
      { text: '아테네 플라카의 따스한 돌계단에서 잠시 호흡을 고르고 가요.', fx: 'heart', trigger: 'on_tap' },
    ],
    tc_rome: [
      { characterId: 'claire',  text: '로마 광장의 분수 소리와 에스프레소 향, 이보다 완벽한 휴식이 있을까요?', fx: 'sparkle', trigger: 'on_enter' },
      { characterId: 'taeo',    text: '로마 광장에서 젤라또 하나 먹으면서 오늘 배운 역사 복습하자!', fx: 'heart', trigger: 'roam_idle' },
      { text: '황금빛 노을이 내려앉는 로마 광장에서 잠깐 여유를 즐겨 봐요.', fx: 'music', trigger: 'on_tap' },
    ],
  },

  /* ── 네비게이션 헬퍼: 안전 구역 클램핑 · 장애물 회피 · Waypoint BFS 최단 경로 · 원근감 스케일 ── */
  _roomNavOf(themeId) {
    const id = themeId || this._studyRoomThemeActual();
    if (this._NAV_CONFIG[id]) return this._NAV_CONFIG[id];
    const isTerrace = ['med_sunset', 'beach', 'terrace', 'blossom', 'paris', 'venice'].includes(id);
    return isTerrace ? this._NAV_DEFAULTS.terrace : this._NAV_DEFAULTS.indoor;
  },

  _roomNpcOf(themeId) {
    const id = themeId || this._studyRoomThemeActual();
    const npc = Object.values(this._NPC_CAST).find(n => n.rooms.includes(id)) || null;
    if (!npc) return null;
    const pos = npc.roomPos && npc.roomPos[id];
    return pos ? { ...npc, ...pos } : npc;
  },

  _roomDepthScale(y, themeId) {
    const nav = this._roomNavOf(themeId);
    const [sMin, sMax] = nav.depthScaleRange || [0.86, 1.06];
    const b = nav.walkableBounds;
    const t = Math.max(0, Math.min(1, (y - b.minY) / Math.max(1, b.maxY - b.minY)));
    return (sMin + (sMax - sMin) * t).toFixed(3);
  },

  _roomIsBlocked(x, y, nav) {
    return (nav.blockedRects || []).some(r => x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY);
  },

  _roomNearestWaypoint(x, y, nav) {
    const wps = nav?.waypoints || [];
    if (!wps.length) return null;
    let best = wps[0], bestD = 9999;
    for (const w of wps) {
      const d = Math.hypot(w.x - x, w.y - y);
      if (d < bestD) { bestD = d; best = w; }
    }
    return best;
  },

  /** Waypoint 그래프에서 startId → goalId 최단 노드 경로(BFS) */
  _roomFindPath(startId, goalId, nav) {
    const wps = nav?.waypoints || [];
    const byId = Object.fromEntries(wps.map(w => [w.id, w]));
    if (!byId[startId] || !byId[goalId]) return [];
    if (startId === goalId) return [byId[goalId]];
    const q = [[startId]];
    const vis = new Set([startId]);
    while (q.length) {
      const path = q.shift();
      const cur = path[path.length - 1];
      for (const nb of (byId[cur]?.neighbors || [])) {
        if (nb === goalId) return [...path, nb].map(id => byId[id]);
        if (!vis.has(nb) && byId[nb]) {
          vis.add(nb);
          q.push([...path, nb]);
        }
      }
    }
    return [byId[goalId]];
  },

  /** §9 맞춤 말풍선 피커 (배경·캐릭터·트리거 우선 매칭) */
  _roomPickBgSpeech(themeId, trigger) {
    const pool = this._BG_SPEECH_POOL[themeId];
    if (!pool || !pool.length) return null;
    const hId = this._studyHeroId();
    const seq = this._roomState.seq || 0;
    const exact = pool.filter(l => l.characterId === hId && (!trigger || l.trigger === trigger));
    if (exact.length) return exact[seq % exact.length];
    const byHero = pool.filter(l => l.characterId === hId);
    if (byHero.length) return byHero[seq % byHero.length];
    const byTrig = pool.filter(l => !l.characterId && (!trigger || l.trigger === trigger));
    if (byTrig.length) return byTrig[seq % byTrig.length];
    return pool[seq % pool.length];
  },

  /* ── 오늘 배운 지식·영어·지혜·내 메모 추출기 (서재 복습 · 친구 수다 · 교수님 강의 연동) ── */
  _studyClip(txt, maxLen = 42) {
    const s = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    return s.length > maxLen ? s.slice(0, maxLen - 1).trim() + '…' : s;
  },

  _studyHeadword(title) {
    const s = String(title || '').replace(/^\[[^\]]+\]\s*/, '').trim();
    const before = s.split(/\s*[—–\-:]\s*/)[0].trim() || s;
    return this._studyClip(before.replace(/\s*\([^)]*\)\s*$/, '').trim() || before, 20);
  },

  _studyLearnedPool() {
    const out = [];
    const seen = new Set();
    const pushItem = entry => {
      if (!entry || !entry.headword || seen.has(entry.headword)) return;
      seen.add(entry.headword);
      out.push(entry);
    };

    /* 1. 오늘 배달된 지식 한줌 & 오늘의 지혜 (state.feedItems) */
    for (const f of (state.feedItems || [])) {
      if (!f) continue;
      if (f.subId === 'daily_knowledge' || String(f.subId || '').startsWith('daily_knowledge_')) {
        const hw = this._studyHeadword(f.title);
        const firstSent = String(f.summary || '').split(/[.!?]\s/)[0];
        const core = this._studyClip(f.deep?.lesson || f.lesson || firstSent, 44);
        const t0 = Array.isArray(f.deep?.terms) && f.deep.terms[0] ? f.deep.terms[0] : null;
        pushItem({
          kind: 'knowledge',
          field: f.field || '역사',
          headword: hw,
          core: core || `${hw}의 핵심 원리를 정리해 두었어요`,
          term: t0?.t ? this._studyClip(t0.t, 14) : '',
          termDef: t0?.d ? this._studyClip(t0.d, 38) : '',
          myNote: '',
        });
      } else if (f.subId === 'daily_wisdom') {
        const hw = f.subType === 'idiom' ? this._studyClip(f.idiom || f.title, 18)
          : f.subType === 'insight' ? this._studyHeadword(f.topic || f.title)
          : this._studyHeadword(f.book || f.title || '오늘의 지혜');
        const core = this._studyClip(f.deep?.lesson || f.meaning || f.headline || f.quote, 44);
        pushItem({ kind: 'wisdom', field: '지혜', headword: hw, core, term: '', termDef: '', myNote: '' });
      }
    }

    /* 2. 오늘의 영어 (state.english) */
    const enItem = state.english?.item;
    if (enItem) {
      const ex0 = Array.isArray(enItem.reading?.expressions) && enItem.reading.expressions[0] ? enItem.reading.expressions[0] : null;
      pushItem({
        kind: 'english',
        field: '영어',
        headword: this._studyClip(enItem.titleKo || enItem.title || '오늘의 영어', 20),
        core: ex0 ? `'${this._studyClip(ex0.phrase, 24)}' — ${this._studyClip(ex0.meaning, 22)}` : '오늘의 영어 표현을 소리 내어 복습해요',
        term: ex0 ? this._studyClip(ex0.phrase, 22) : '',
        termDef: ex0 ? this._studyClip(ex0.meaning, 28) : '',
        myNote: '',
      });
    }

    /* 3. 최근 저장한 아카이브 기록 & 내 문장 (state.items) */
    const saved = (state.items || [])
      .filter(i => i && i.contentType !== 'life' && i.title)
      .slice(0, 12);
    for (const it of saved) {
      const hw = this._studyHeadword(it.title);
      const rawMine = it.myInsight && !String(it.myInsight).startsWith('[') ? this._studyClip(it.myInsight, 42) : '';
      const fd = it.feedData || {};
      const core = this._studyClip(rawMine || fd.deep?.lesson || it.lesson || it.summary, 44);
      const t0 = Array.isArray(fd.deep?.terms) && fd.deep.terms[0] ? fd.deep.terms[0] : null;
      pushItem({
        kind: 'archive',
        field: fd.field || it.category || '아카이브',
        headword: hw,
        core: core || `${hw} 이야기를 서재에 담아 두었어요`,
        term: t0?.t ? this._studyClip(t0.t, 14) : '',
        termDef: t0?.d ? this._studyClip(t0.d, 38) : '',
        myNote: rawMine,
      });
    }

    /* 4. 백과사전 항목 보강 (state.ency) */
    for (const f of (state.ency?.knowledge || [])) {
      for (const e of (f.entries || []).slice(0, 3)) {
        if (!e?.headword) continue;
        pushItem({
          kind: 'archive',
          field: f.label || '지식',
          headword: this._studyClip(e.headword, 20),
          core: this._studyClip(e.mine || e.core, 44),
          term: '',
          termDef: '',
          myNote: e.mine ? this._studyClip(e.mine, 40) : '',
        });
      }
    }

    if (!out.length) {
      out.push({
        kind: 'starter',
        field: '아카이브',
        headword: '오늘의 지식 한 편',
        core: '하루 5분씩 쌓은 한 줄이 나만의 백과사전이 돼요',
        term: '',
        termDef: '',
        myNote: '',
      });
    }
    return out;
  },

  /* ── 캐릭터별 단짝 친구 매핑 (방문 복습 수다용) ── */
  _FRIEND_PAIRS: {
    sera:    ['lina', 'seowoo', 'hayoon', 'claire'],
    lina:    ['eunsung', 'sera', 'moa', 'hajun'],
    hayoon:  ['taeo', 'moa', 'sera', 'seowoo'],
    claire:  ['juwon', 'sera', 'eunsung', 'hayoon'],
    moa:     ['hayoon', 'seowoo', 'lina', 'taeo'],
    hajun:   ['eunsung', 'sera', 'taeo', 'juwon'],
    seowoo:  ['taeo', 'moa', 'sera', 'hayoon'],
    eunsung: ['lina', 'hajun', 'juwon', 'claire'],
    taeo:    ['hayoon', 'seowoo', 'hajun', 'moa'],
    juwon:   ['claire', 'eunsung', 'hajun', 'sera'],
  },

  _studyPickFriend(heroId, seq) {
    const list = this._FRIEND_PAIRS[heroId] || ['sera', 'lina', 'seowoo', 'taeo'];
    const fid = list[(seq || 0) % list.length];
    return this._studyHeroMeta(fid);
  },

  /** 오늘 배운 주제로 3가지 복습 대본 생성: solo / friend / professor */
  _studyBuildReviewScript(mode, item, hero, friend) {
    const hw = item.headword;
    const core = item.core;
    const term = item.term;
    const note = item.myNote;
    const josa = (w, a, b) => this._studyJosa(w, a, b);

    if (mode === 'professor') {
      if (item.kind === 'english') {
        return [
          { who: 'npc',  text: `자, 오늘 칠판 영어 표현은 『${hw}』 편일세!`, fx: 'idea' },
          { who: 'npc',  text: `${hero.name} 학생, 오늘 익힌 핵심 표현을 한번 말해 보겠나?`, fx: 'question' },
          { who: 'hero', text: `네 교수님! ${core} — 입으로 소리 내어 외워 뒀어요!`, fx: 'sparkle' },
          { who: 'npc',  text: `허허, 발음과 뜻이 아주 정확하군! 오늘 복습은 만점이네!`, fx: 'crown' },
        ];
      }
      return [
        { who: 'npc',  text: `자, 오늘 칠판 주제는 방금 공부한 『${hw}』일세!`, fx: 'idea' },
        { who: 'npc',  text: `${hero.name} 학생, ${term ? `여기서 '${term}'의 핵심이 무엇인지` : '이 주제의 핵심 원리를'} 한 줄로 정리해 볼 수 있나?`, fx: 'question' },
        { who: 'hero', text: note ? `네 교수님! 제 언어로 정리하면 『${note}』입니다!` : `네 교수님! ${term && item.termDef ? `'${term}'은 ${item.termDef}` : core}`, fx: 'sparkle' },
        { who: 'npc',  text: `훌륭하군! 자기 말로 되새긴 지식은 절대 잊지 않는다네!`, fx: 'crown' },
      ];
    }

    if (mode === 'friend' && friend) {
      const callF = `${friend.name}${josa(friend.name, '아', '야')}`;
      if (item.kind === 'english') {
        return [
          { who: 'hero',   text: `${callF}, 오늘 영어 『${hw}』 편 같이 복습할래?`, fx: 'idea' },
          { who: 'friend', text: `좋아! 오늘 나온 핵심 표현이 뭐였더라? 나한테 퀴즈 내 줘!`, fx: 'question' },
          { who: 'hero',   text: `${core} — 이 표현 오늘 바로 써먹기 딱 좋더라!`, fx: 'sparkle' },
          { who: 'friend', text: `오, 진짜 자연스럽다! 나도 방금 입으로 따라 말해 봤어!`, fx: 'heart' },
        ];
      }
      return [
        { who: 'hero',   text: `${callF}, 오늘 배운 『${hw}』 이야기 진짜 신기하지 않았어?`, fx: 'idea' },
        { who: 'friend', text: `응! ${term ? `'${term}' 얘기 말이지?` : '나도 방금 읽었는데!'} 한 줄로 요약하면 뭐였더라?`, fx: 'question' },
        { who: 'hero',   text: note ? `내가 적은 메모는 이거야 — “${note}”` : `핵심은 이거야 — “${core}”`, fx: 'sparkle' },
        { who: 'friend', text: `와, 그렇게 정리하니까 머리에 쏙 들어온다! 내일도 같이 복습하자!`, fx: 'heart' },
      ];
    }

    /* solo 복습 */
    if (note) {
      return [
        { who: 'hero', text: `오늘 『${hw}』 읽고 남긴 내 문장을 다시 펼쳐 봤어요.`, fx: 'idea' },
        { who: 'hero', text: `“${note}” — 내 언어로 적어 두니 훨씬 오래 남네요!`, fx: 'sparkle' },
      ];
    }
    if (item.kind === 'english') {
      return [
        { who: 'hero', text: `오늘 배운 영어 『${hw}』 편, 소리 내어 한 번 더 복습 중이에요!`, fx: 'music' },
        { who: 'hero', text: `${core} — 오늘 대화에서 꼭 한 번 써먹어 봐야지!`, fx: 'sparkle' },
      ];
    }
    return [
      { who: 'hero', text: `오늘 공부한 『${hw}』 내용을 수첩에 다시 되새겨 보고 있어요.`, fx: 'idea' },
      { who: 'hero', text: `핵심 한 줄: “${core}” — 이제 완벽히 기억했어요!`, fx: 'crown' },
    ];
  },

});
