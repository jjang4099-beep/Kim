/**
 * shareCard.js — 인스타 홍보 엽서 스튜디오 순수 데이터·캡션·에셋 매핑 모듈 (12-15)
 * ───────────────────────────────────────────────────────────────────────────
 *  - 모드 1: [문장 책갈피] (메인 · 미술관 티켓 & 수첩 형광펜 감성)
 *  - 모드 2: [동반자 폴라로이드] (선택 · 10인 캐릭터 화보 또는 서재 방 배경 + 프메 감성 소양 바)
 *  - 비율: 스토리 9:16 (1080×1920) · 피드 4:5 (1080×1350)
 *  - 테마: 낮의 종이 수첩(light) · 밤의 서재(dark)
 *
 * 브라우저에서는 새 전역을 만들지 않고 Mob._shareCard 에 붙으며, Node 테스트에서는 module.exports 로 내보낸다.
 */
(function () {
  'use strict';

  const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  const HERO_CG_MAP = {
    sera:    'assets/cg/sera_study_cg.jpg',
    lina:    'img/study/cg/lina_longhair_night.jpg',
    hayoon:  'assets/cg/hayoon_study_cg.jpg',
    claire:  'assets/cg/claire_study_cg.jpg',
    moa:     'assets/cg/moa_study_cg.jpg',
    hajun:   'assets/cg/kyle_study_cg.jpg',
    seowoo:  'assets/cg/noah_study_cg.jpg',
    eunsung: 'assets/cg/theo_study_cg.jpg',
    taeo:    'assets/cg/leon_study_cg.jpg',
    juwon:   'assets/cg/yujin_study_cg.jpg',
  };

  const RATIOS = {
    story: { id: 'story', w: 1080, h: 1920, label: '스토리 (9:16)' },
    feed:  { id: 'feed',  w: 1080, h: 1350, label: '피드 (4:5)' },
  };

  function getDimensions(ratio) {
    return RATIOS[ratio] || RATIOS.story;
  }

  function heroCardArtwork(heroId) {
    return HERO_CG_MAP[heroId] || HERO_CG_MAP.sera;
  }

  function formatDateBadge(ymd) {
    let dt;
    if (DATE_RE.test(String(ymd || ''))) {
      const [y, m, d] = ymd.split('-').map(Number);
      dt = new Date(y, m - 1, d);
    } else {
      dt = new Date();
    }
    const mon = MONTHS_EN[dt.getMonth()] || 'DEC';
    const dow = DOW_EN[dt.getDay()] || 'TUE';
    const day = String(dt.getDate()).padStart(2, '0');
    return `${mon} ${day} · ${dow}`;
  }

  function firstSentence(text, maxLen = 110) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    const m = s.match(/^[\s\S]*?(?:다\.|요\.|[.!?](?=\s|$))/);
    const one = (m ? m[0] : s).trim();
    return one.length > maxLen ? `${one.slice(0, maxLen - 1)}…` : one;
  }

  function cleanHeadword(title) {
    let t = String(title || '').split(/\s*[—–]\s*/)[0];
    t = t.replace(/\s*\([^()]*\)\s*$/, '');
    t = t.replace(/\s*\([A-Za-z][^()가-힣]*\)/g, '');
    return t.trim();
  }

  function cleanThought(raw) {
    const s = String(raw || '').trim();
    if (!s || s.startsWith('[')) return '';
    return s.length > 120 ? `${s.slice(0, 119)}…` : s;
  }

  /**
   * 읽기 화면 항목(f) 또는 백과사전 항목({ en, field })을 문장 책갈피 엽서 데이터로 정규화
   */
  function extractBookmarkData(source, opts = {}) {
    const today = opts.today || '';
    const serialNum = Math.max(1, Number(opts.serialNum) || 1);
    const serialNo = `NO. ${String(serialNum).padStart(3, '0')}`;
    const dateStr = formatDateBadge(source?.date || source?.en?.first || today);
    const visual = opts.visual || null;
    const facetLabel = opts.facetLabel || '통찰력';
    const facetGain = Number(opts.facetGain) || 5;

    // 1) 백과사전 항목({ en, field })
    if (source && source.en) {
      const en = source.en;
      const fLabel = source.field?.label || '';
      const brLabel = en.branch || source.branch?.label || '';
      const kicker = [fLabel, brLabel].filter(Boolean).join(' · ') || '나의 백과사전';
      const title = String(en.word || '오늘의 기록').trim();
      const highlight = String(en.core || '').trim() || '매일 쌓인 작은 문장이 나만의 백과사전이 됩니다.';
      const thought = cleanThought(en.mine?.text || '');
      return {
        id: en.id || '',
        kicker,
        title,
        headword: cleanHeadword(title) || title,
        highlight,
        thought,
        visual: visual ? {
          img: visual.img,
          title: visual.title || '',
          caption: visual.caption || '',
          credit: visual.credit || '',
        } : null,
        facetLabel,
        facetGain,
        dateStr,
        serialNo,
      };
    }

    // 2) 읽기 화면 배달/원문 카드(f)
    if (source && typeof source === 'object' && (source.title || source.idiom || source.topic || source.quote)) {
      const dp = source.deep || {};
      const sr = source.series;
      let kicker = '';
      if (sr && sr.title) kicker = `${sr.title}${sr.no ? ` · ${sr.no}편` : ''}`;
      else if (source.subType === 'idiom') kicker = '오늘의 지혜 · 고사성어';
      else if (source.subType === 'insight') kicker = '오늘의 지혜 · 인사이트';
      else if (source.subType === 'liber' || source.quote) kicker = `오늘의 지혜${source.theme ? ` · ${source.theme}` : ''}`;
      else kicker = source.label || source.category || '오늘의 지식';

      const rawTitle = source.idiom || source.topic || source.title || source.quote || '오늘의 한 편';
      const title = String(rawTitle).trim();
      const highlight = String(
        dp.lesson || source.lesson || source.quote || source.headline || firstSentence(source.meaning || source.summary || source.body)
      ).trim() || '하루 5분, 천천히 읽은 문장이 오래 남아요.';
      const thought = cleanThought(opts.thought || source.myInsight || '');

      return {
        id: source.item_id || source.id || '',
        kicker,
        title,
        headword: cleanHeadword(title) || title,
        highlight,
        thought,
        visual: visual ? {
          img: visual.img,
          title: visual.title || '',
          caption: visual.caption || '',
          credit: visual.credit || '',
        } : null,
        facetLabel,
        facetGain,
        dateStr,
        serialNo,
      };
    }

    // 3) 기본 폴백(아직 읽은 글이 없을 때)
    return {
      id: '',
      kicker: '아카이브 서재 노트',
      title: '하루 5분, 나만의 백과사전을 여는 시간',
      headword: '나의 백과사전',
      highlight: '매일 스쳐 지나가는 이야기 하나에 밑줄을 긋고 내 언어로 남기면, 일 년 뒤 한 권의 책이 됩니다.',
      thought: '',
      visual: null,
      facetLabel,
      facetGain,
      dateStr,
      serialNo,
    };
  }

  /**
   * 인스타 피드/스토리 복붙용 감성 캡션 생성 (이모지·광고 티 배제)
   */
  function buildCaption(mode, data = {}) {
    if (mode === 'companion') {
      const heroName = data.heroName || '세라';
      const stageLabel = data.stageLabel || '출항';
      const quote = String(data.quote || '매일 조금씩 쌓인 문장이 나를 만들어요.').trim();
      const topLine = data.topSummary ? `${data.topSummary}\n` : '';
      return [
        `${heroName}와 함께 쌓아 가는 나의 작은 서재 · ${stageLabel} 단계`,
        `“${quote}”`,
        '',
        `${topLine}하루 5분, 1년이면 나만의 백과사전 한 권`,
        '#아카이브 #나의작은서재 #하루5분백과사전 #기록스타그램 #오공완',
      ].join('\n');
    }

    const kicker = data.kicker || '오늘의 지식';
    const hw = data.headword || data.title || '오늘의 한 편';
    const hl = String(data.highlight || '').trim();
    const thought = data.includeThought && data.thought ? `\n내 생각: “${data.thought}”\n` : '';
    return [
      `“${hl}”`,
      `— ${kicker} 〈${hw}〉 중에서`,
      thought ? thought.trimEnd() : null,
      '',
      '하루 5분, 1년이면 나만의 백과사전 한 권',
      '#아카이브 #하루5분백과사전 #오늘의지식 #문장수집 #기록스타그램',
    ].filter(x => x !== null).join('\n');
  }

  const SC = {
    RATIOS,
    HERO_CG_MAP,
    getDimensions,
    heroCardArtwork,
    formatDateBadge,
    cleanHeadword,
    extractBookmarkData,
    buildCaption,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SC;
  else if (typeof Mob !== 'undefined') Mob._shareCard = SC;
})();
