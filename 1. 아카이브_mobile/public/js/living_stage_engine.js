/**
 * SJ 아카이브 (나의 서재 동반자) — 살아있는 공간 2D 스테이지 엔진 모듈 (Track C)
 * ==============================================================================
 * 특징:
 *  - 프레임워크 비종속 순수 ES 모듈 (기존 public/js/study.js 또는 React useEffect 어디든 바로 연동)
 *  - sj_archive_track_c_master_datapack.json 100% 호환
 *  - 7개 살아있는 공간(코워킹 + 파리·도쿄·서울·뉴욕·아테네·로마) 주간/황혼·야간 1:1 전환
 *  - Walkable Zone 폴리곤 Ray-Casting 판정 + Y좌표 기반 원근 스케일링 & Z-Index 자동 정렬
 *  - 여캐(sit_floor) / 남캐(sit_chair + pivot_x_offset) 자동 매칭 착석
 *  - 375px 모바일 세로 뷰포트 좌우 스와이프 패닝 & 캐릭터 자동 추적 카메라
 *  - 맞춤형 NPC 4종 2프레임 루프 + 랜덤 이벤트(황혼/야간 희귀 2배) + 뽀모도로 휴식 3지선다 톡 헬퍼
 */

export class LivingStageEngine {
  /**
   * @param {Object} options
   * @param {HTMLCanvasElement} options.canvas - 스테이지를 그릴 캔버스 엘리먼트
   * @param {Object} options.datapack - sj_archive_track_c_master_datapack.json 파싱 객체
   * @param {string} [options.assetBaseUrl='/assets'] - 배경/슬라이스 이미지 기본 경로
   * @param {string} [options.spriteFormat='webp'] - 슬라이스 포맷 ('webp' | 'png')
   * @param {Function} [options.onEventTrigger] - 랜덤 이벤트 발생 시 콜백(eventObj)
   * @param {Function} [options.onSpotInteract] - 인터랙션 스팟 도착 시 콜백(spotObj)
   */
  constructor({
    canvas,
    datapack,
    assetBaseUrl = '/assets',
    spriteFormat = 'webp',
    onEventTrigger = null,
    onSpotInteract = null,
  }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.datapack = datapack;
    this.assetBaseUrl = assetBaseUrl.replace(/\/$/, '');
    this.spriteFormat = spriteFormat;
    this.onEventTrigger = onEventTrigger;
    this.onSpotInteract = onSpotInteract;

    this.imageCache = new Map();
    this.currentScene = null;
    this.timeMode = 'day'; // 'day' | 'night' | 'sunset'
    this.cameraX = 0.5; // 375px 모바일 패닝 중심 (0.0 ~ 1.0)
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartCamX = 0.5;
    this.userPannedUntil = 0;

    // 활성 동반자 캐릭터 상태
    this.actor = {
      charMeta: null,
      themeId: 'office',
      x: 0.5,
      y: 0.78,
      targetX: 0.5,
      targetY: 0.78,
      state: 'idle', // 'idle' | 'walk' | 'sit' | 'blush'
      frameKey: 'idle_front',
      facing: 'front',
      speed: 0.14, // 초당 정규화 이동 거리
      nextDecisionAt: 0,
      activeSpot: null,
    };

    this.rafId = null;
    this.lastTs = 0;
    this._bindInteractions();
  }

  /** 이미지 비동기 로드 + 캐싱 */
  async loadImage(url) {
    if (this.imageCache.has(url)) return this.imageCache.get(url);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        this.imageCache.set(url, img);
        resolve(img);
      };
      img.onerror = (err) => reject(new Error(`이미지 로드 실패: ${url}`));
      img.src = url;
    });
  }

  /** 공간(Scene)과 동반자 캐릭터·테마 로드 */
  async loadScene(sceneId, characterId = 'sera', themeId = 'office', timeMode = 'day') {
    const scene = this.datapack.scenes.find((s) => s.scene_id === sceneId);
    const charMeta = this.datapack.characters.find((c) => c.id === characterId);
    if (!scene || !charMeta) {
      throw new Error(`유효하지 않은 sceneId(${sceneId}) 또는 characterId(${characterId})`);
    }

    this.currentScene = scene;
    this.timeMode = scene.backgrounds[timeMode] ? timeMode : Object.keys(scene.backgrounds)[0];
    this.cameraX = scene.camera_mobile_375px?.default_focus_x ?? 0.5;

    // 캐릭터를 Walkable Polygon 중심 부근에 스폰
    const spawn = this._getPolygonCenter(scene.walkable_polygon);
    this.actor.charMeta = charMeta;
    this.actor.themeId = themeId;
    this.actor.x = spawn[0];
    this.actor.y = spawn[1];
    this.actor.targetX = spawn[0];
    this.actor.targetY = spawn[1];
    this.actor.state = 'idle';
    this.actor.frameKey = 'idle_front';
    this.actor.activeSpot = null;
    this.actor.nextDecisionAt = performance.now() + 2500;

    // 배경, 캐릭터 미니어처 6프레임, NPC 4종 2프레임 사전 로드
    const urls = [];
    Object.values(scene.backgrounds).forEach((bg) => {
      urls.push(`${this.assetBaseUrl}/backgrounds/${bg}`);
    });

    const miniFrames = [
      'walk_front_diag',
      'walk_back_right_diag',
      'walk_back_left_diag',
      charMeta.gender === 'female' ? 'sit_floor' : 'sit_chair',
      'blush_reaction',
      'idle_front',
    ];
    miniFrames.forEach((fk) => {
      urls.push(this._getMiniFrameUrl(charMeta.id, themeId, fk));
    });

    scene.npc_anchors.forEach((npc) => {
      urls.push(this._getNpcFrameUrl(scene.scene_id, npc.id, 0));
      urls.push(this._getNpcFrameUrl(scene.scene_id, npc.id, 1));
    });

    await Promise.allSettled(urls.map((u) => this.loadImage(u)));
    this.start();
  }

  /** 캐릭터·테마 스킨만 1:1 현재 위치·시간대 유지 상태로 즉시 교체 */
  async setCharacter(characterId, themeId = 'office') {
    const charMeta = this.datapack.characters.find((c) => c.id === characterId);
    if (!charMeta) throw new Error(`유효하지 않은 characterId(${characterId})`);
    const safeTheme = charMeta.themes[themeId] ? themeId : Object.keys(charMeta.themes)[0];

    const miniFrames = [
      'walk_front_diag',
      'walk_back_right_diag',
      'walk_back_left_diag',
      charMeta.gender === 'female' ? 'sit_floor' : 'sit_chair',
      'blush_reaction',
      'idle_front',
    ];
    await Promise.allSettled(
      miniFrames.map((fk) => this.loadImage(this._getMiniFrameUrl(charMeta.id, safeTheme, fk)))
    );

    this.actor.charMeta = charMeta;
    this.actor.themeId = safeTheme;
    if (this.actor.state === 'sit') {
      this.actor.frameKey = charMeta.gender === 'female' ? 'sit_floor' : 'sit_chair';
    } else if (this.actor.state !== 'blush' && this.actor.state !== 'walk') {
      this.actor.frameKey = 'idle_front';
    }
  }

  /** 5등신 스탠딩 투명 WebP URL 헬퍼 ('idle_prop' | 'greet_wave' | 'blush_reaction') */
  getStandingUrl(charId = this.actor.charMeta?.id, themeId = this.actor.themeId, frameKey = 'idle_prop') {
    return `${this.assetBaseUrl}/sliced/characters/${charId}/${themeId}/standing/${frameKey}.${this.spriteFormat}`;
  }

  /** 다크모드/라이트모드 또는 시간대 전환 (1:1 좌표 유지, 즉시 스왑) */
  setTimeMode(mode) {
    if (!this.currentScene) return;
    if (mode === 'dark' || mode === 'night' || mode === 'sunset') {
      this.timeMode = this.currentScene.backgrounds.night ? 'night' : 'sunset';
    } else {
      this.timeMode = 'day';
    }
  }

  /** 3지선다 3번 선택지(은근한 붙잡기) 시 홍조 반응 재생 */
  triggerBlushReaction(durationMs = 4000) {
    this.actor.state = 'blush';
    this.actor.frameKey = 'blush_reaction';
    this.actor.nextDecisionAt = performance.now() + durationMs;
  }

  /** 현재 공간의 랜덤 이벤트 추첨 (황혼/야간 배경 시 희귀 이벤트 가중치 자동 적용) */
  rollRandomEvent() {
    if (!this.currentScene) return null;
    const isEvening = this.timeMode === 'night' || this.timeMode === 'sunset';
    const weighted = this.currentScene.random_events.map((ev) => {
      const mult = isEvening && ev.time_bonus ? (ev.time_bonus[this.timeMode] || 1.0) : 1.0;
      return { ev, w: ev.weight * mult };
    });

    const roll = Math.random();
    let acc = 0;
    for (const item of weighted) {
      acc += item.w;
      if (roll <= acc) {
        if (this.onEventTrigger) this.onEventTrigger(item.ev);
        return item.ev;
      }
    }
    return null; // 이벤트 미발생(일반 산책 유지)
  }

  /** 뽀모도로 휴식 시간 3지선다 일상 톡 1종 추출 (현재 캐릭터 성격 풀 우선 매칭) */
  getBreakTalk(characterId = this.actor.charMeta?.id) {
    if (!this.currentScene?.break_talks?.length) return null;
    const matched = this.currentScene.break_talks.filter((t) =>
      t.cast_pool.includes(characterId)
    );
    const pool = matched.length ? matched : this.currentScene.break_talks;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /** 엔진 루프 시작/정지 */
  start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTs = performance.now();
    const tick = (ts) => {
      const dt = Math.min((ts - this.lastTs) / 1000, 0.1);
      this.lastTs = ts;
      this._update(dt, ts);
      this._render(ts);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  destroy() {
    this.stop();
    if (this._onPointerDown) this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    if (this._onPointerMove) window.removeEventListener('pointermove', this._onPointerMove);
    if (this._onPointerUp) window.removeEventListener('pointerup', this._onPointerUp);
    if (this._onPointerCancel) window.removeEventListener('pointercancel', this._onPointerCancel);
  }

  // ============================================================================
  // 내부 로직: AI 자율 산책, 폴리곤 판정, 375px 카메라 패닝, 레이어 렌더링
  // ============================================================================

  _update(dt, now) {
    const a = this.actor;
    if (!this.currentScene || !a.charMeta) return;

    if (a.state === 'walk') {
      const dx = a.targetX - a.x;
      const dy = a.targetY - a.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 0.008) {
        a.x = a.targetX;
        a.y = a.targetY;
        if (a.activeSpot) {
          if (a.activeSpot.type === 'sit_floor' || a.activeSpot.type === 'sit_chair') {
            a.state = 'sit';
            a.frameKey = a.charMeta.gender === 'female' ? 'sit_floor' : 'sit_chair';
          } else {
            a.state = 'idle';
            a.frameKey = 'idle_front';
          }
          if (this.onSpotInteract) this.onSpotInteract(a.activeSpot);
          a.nextDecisionAt = now + 5000 + Math.random() * 4000;
        } else {
          a.state = 'idle';
          a.frameKey = 'idle_front';
          a.nextDecisionAt = now + 2500 + Math.random() * 3000;
        }
      } else {
        a.x += (dx / dist) * a.speed * dt;
        a.y += (dy / dist) * a.speed * dt;
        // 이동 벡터에 맞춰 3방향 보행 프레임 자동 전환
        if (dy < -0.01) {
          a.frameKey = dx >= 0 ? 'walk_back_right_diag' : 'walk_back_left_diag';
        } else {
          a.frameKey = 'walk_front_diag';
        }
      }
    } else if (now >= a.nextDecisionAt) {
      this._pickNextAutonomousAction(now);
    }

    // 375px 모바일 모드에서 사용자가 방금 패닝하지 않았다면 캐릭터 위치를 부드럽게 추적
    if (!this.isDragging && now >= this.userPannedUntil && this.canvas.clientWidth <= 500) {
      const bounds = this.currentScene.camera_mobile_375px?.pan_bounds_x || [0.18, 0.82];
      const desired = Math.max(bounds[0], Math.min(bounds[1], a.x));
      this.cameraX += (desired - this.cameraX) * Math.min(1, dt * 2.5);
    }
  }

  _pickNextAutonomousAction(now) {
    const sc = this.currentScene;
    const presetTag = this.actor.charMeta.gender === 'female' ? 'female_2x3' : 'male_1x6';

    // 35% 확률로 현재 성별/규격에 맞는 인터랙션 스팟(착석·구경) 방문
    if (Math.random() < 0.35) {
      const validSpots = sc.interaction_spots.filter(
        (sp) => sp.allowed.includes('all_10') || sp.allowed.includes(presetTag)
      );
      if (validSpots.length > 0) {
        const spot = validSpots[Math.floor(Math.random() * validSpots.length)];
        this.actor.activeSpot = spot;
        this.actor.targetX = spot.pos[0];
        this.actor.targetY = spot.pos[1];
        this.actor.state = 'walk';
        return;
      }
    }

    // 65% 확률로 Walkable Polygon 내부의 랜덤 산책 지점으로 이동
    const pt = this._samplePointInPolygon(sc.walkable_polygon);
    this.actor.activeSpot = null;
    this.actor.targetX = pt[0];
    this.actor.targetY = pt[1];
    this.actor.state = 'walk';
  }

  _render(now) {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (!this.currentScene) return;

    // 16:9 배경을 캔버스에 cover + cameraX 기반 수평 패닝으로 투영
    const bgFile = this.currentScene.backgrounds[this.timeMode];
    const bgImg = this.imageCache.get(`${this.assetBaseUrl}/backgrounds/${bgFile}`);
    const stageRect = this._computeStageProjection(cw, ch, bgImg);

    if (bgImg) {
      ctx.drawImage(bgImg, stageRect.x, stageRect.y, stageRect.w, stageRect.h);
    }

    // Y좌표(발끝 기준) 정렬용 렌더 큐 구성 (NPC + 메인 동반자)
    const drawQueue = [];

    // 맞춤형 NPC 4종 (2프레임 교차 루프)
    this.currentScene.npc_anchors.forEach((npc) => {
      const frameIdx = Math.floor((now / 1000) * (npc.fps || 1.0)) % 2;
      const url = this._getNpcFrameUrl(this.currentScene.scene_id, npc.id, frameIdx);
      const img = this.imageCache.get(url);
      if (!img) return;
      drawQueue.push({
        y: npc.pos[1],
        draw: () => this._drawEntity(img, npc.pos[0], npc.pos[1], stageRect, 0.92, 0),
      });
    });

    // 메인 동반자 캐릭터 (예외 scaleY 및 의자 착석 pivotX 보정 자동 반영)
    const a = this.actor;
    if (a.charMeta) {
      const charUrl = this._getMiniFrameUrl(a.charMeta.id, a.themeId, a.frameKey);
      const charImg = this.imageCache.get(charUrl);
      if (charImg) {
        const scaleYOverride =
          a.themeId === 'study' && a.charMeta.scale_overrides?.study_mini_scaleY
            ? a.charMeta.scale_overrides.study_mini_scaleY
            : 1.0;
        const pivotXOffset =
          a.frameKey === 'sit_chair' ? 0.025 : 0.0;

        drawQueue.push({
          y: a.y,
          draw: () =>
            this._drawEntity(charImg, a.x, a.y, stageRect, 1.0, pivotXOffset, scaleYOverride),
        });
      }
    }

    drawQueue.sort((p, q) => p.y - q.y);
    drawQueue.forEach((item) => item.draw());
  }

  _drawEntity(img, nx, ny, stageRect, baseScale = 1.0, pivotXOffset = 0, scaleYOverride = 1.0) {
    const ds = this.currentScene.depth_scale;
    const t = Math.max(0, Math.min(1, (ny - ds.min_y) / (ds.max_y - ds.min_y || 1)));
    const depthScale = ds.scale_min + (ds.scale_max - ds.scale_min) * t;

    // 2.5등신 미니어처 기준 높이: 스테이지 높이의 약 22% * depthScale
    const drawH = stageRect.h * 0.22 * depthScale * baseScale * scaleYOverride;
    const aspect = img.width / (img.height || 1);
    const drawW = drawH * aspect;

    const px = stageRect.x + (nx + pivotXOffset) * stageRect.w;
    const py = stageRect.y + ny * stageRect.h;

    this.ctx.drawImage(img, px - drawW * 0.5, py - drawH * 0.94, drawW, drawH);
  }

  _computeStageProjection(cw, ch, bgImg) {
    const imgAspect = bgImg ? bgImg.width / bgImg.height : 16 / 9;
    const canvasAspect = cw / (ch || 1);

    if (canvasAspect < imgAspect) {
      // 모바일 세로(375px) 등: 높이에 맞추고 좌우를 cameraX 중심으로 패닝
      const h = ch;
      const w = h * imgAspect;
      const overflow = w - cw;
      const offsetRatio = Math.max(0, Math.min(1, this.cameraX));
      return { x: -overflow * offsetRatio, y: 0, w, h };
    } else {
      // 와이드 화면: 너비에 맞추고 세로는 하단 55% 중심(object-position: center 55%)
      const w = cw;
      const h = w / imgAspect;
      const overflow = h - ch;
      return { x: 0, y: -overflow * 0.55, w, h };
    }
  }

  _bindInteractions() {
    // 터치/클릭으로 Walkable Zone 바닥 지정 이동 + 모바일 좌우 패닝 드래그
    const onDown = (clientX, clientY) => {
      this.isDragging = true;
      this.dragStartX = clientX;
      this.dragStartCamX = this.cameraX;
      this._pointerDownTime = performance.now();
    };

    const onMove = (clientX) => {
      if (!this.isDragging || !this.currentScene) return;
      const dx = (clientX - this.dragStartX) / Math.max(200, this.canvas.clientWidth);
      const bounds = this.currentScene.camera_mobile_375px?.pan_bounds_x || [0.16, 0.84];
      this.cameraX = Math.max(bounds[0], Math.min(bounds[1], this.dragStartCamX - dx));
      if (Math.abs(clientX - this.dragStartX) >= 8) {
        this.userPannedUntil = performance.now() + 4500;
      }
    };

    const onUp = (clientX, clientY) => {
      if (!this.isDragging) return;
      const moved = Math.abs(clientX - this.dragStartX);
      this.isDragging = false;
      if (moved >= 8) {
        this.userPannedUntil = performance.now() + 4500;
        return;
      }
      if (this.currentScene) {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const cx = (clientX - rect.left) * scaleX;
        const cy = (clientY - rect.top) * scaleY;
        const bgFile = this.currentScene.backgrounds[this.timeMode];
        const bgImg = this.imageCache.get(`${this.assetBaseUrl}/backgrounds/${bgFile}`);
        const proj = this._computeStageProjection(this.canvas.width, this.canvas.height, bgImg);
        const nx = (cx - proj.x) / proj.w;
        const ny = (cy - proj.y) / proj.h;

        if (this._isPointInPolygon([nx, ny], this.currentScene.walkable_polygon)) {
          this.actor.activeSpot = null;
          this.actor.targetX = nx;
          this.actor.targetY = ny;
          this.actor.state = 'walk';
        }
      }
    };

    this._onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      onDown(e.clientX, e.clientY);
    };
    this._onPointerMove = (e) => onMove(e.clientX);
    this._onPointerUp = (e) => onUp(e.clientX, e.clientY);
    this._onPointerCancel = () => { this.isDragging = false; };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerCancel);
  }

  _getMiniFrameUrl(charId, themeId, frameKey) {
    return `${this.assetBaseUrl}/sliced/characters/${charId}/${themeId}/mini/${frameKey}.${this.spriteFormat}`;
  }

  _getNpcFrameUrl(sceneId, npcId, frameIdx) {
    return `${this.assetBaseUrl}/sliced/npcs/${sceneId}/${npcId}_f${frameIdx}.${this.spriteFormat}`;
  }

  /** Ray-Casting 알고리즘으로 폴리곤 내부 여부 판정 */
  _isPointInPolygon(point, polygon) {
    const [x, y] = point;
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];
      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  _getPolygonCenter(polygon) {
    const sx = polygon.reduce((acc, p) => acc + p[0], 0);
    const sy = polygon.reduce((acc, p) => acc + p[1], 0);
    return [sx / polygon.length, sy / polygon.length];
  }

  _samplePointInPolygon(polygon) {
    const xs = polygon.map((p) => p[0]);
    const ys = polygon.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    for (let tries = 0; tries < 30; tries++) {
      const pt = [minX + Math.random() * (maxX - minX), minY + Math.random() * (maxY - minY)];
      if (this._isPointInPolygon(pt, polygon)) return pt;
    }
    return this._getPolygonCenter(polygon);
  }
}
