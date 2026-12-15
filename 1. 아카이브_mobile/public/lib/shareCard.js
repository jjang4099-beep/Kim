/**
 * shareCard.js — 인스타 홍보 엽서 스튜디오 순수 데이터·도식 정규화·캡션 모듈 (12-15 v2)
 * ─────────────────────────────────────────────────────────────────────────────────
 *  - 모드 1: [문장 책갈피] (메인 · 콘텐츠 맞춤 플로팅 미술관 티켓 & 만년필 수첩 감성)
 *      · 원화(_VISUALS) · 수첩 원리 도식(SVG) · 내 사진 1장 · 순수 활판 에디토리얼 4종 자동 대응
 *      · 제목/부제 분리, 밑줄 문장 후보(최대 4종), 본문 발췌(이야기 한 대목), 핵심 개념/여운 각주 추출
 *  - 모드 2: [동반자 폴라로이드] (선택 · 10인 캐릭터 화보 또는 서재 방 배경 + 프메 감성 소양 바)
 *  - 비율: 스토리 9:16 (1080×1920) · 피드 4:5 (1080×1350)
 *  - 테마: 낮의 수첩(light) · 밤의 서재(dark)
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

  function normText(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function trimLen(s, maxLen) {
    const t = normText(s);
    if (!t || t.length <= maxLen) return t;
    return `${t.slice(0, maxLen - 1).replace(/[,.\s]+$/, '')}…`;
  }

  function splitSentences(text) {
    const raw = String(text || '')
      .split(/\n+/)
      .map(p => p.trim())
      .filter(Boolean);
    const out = [];
    for (const block of raw) {
      const parts = block.split(/(?<=[.!?。])\s+(?=\S)/);
      for (const p of parts) {
        const clean = normText(p);
        if (clean) out.push(clean);
      }
    }
    return out;
  }

  function firstSentence(text, maxLen = 115) {
    const sents = splitSentences(text);
    if (!sents.length) return '';
    return trimLen(sents[0], maxLen);
  }

  function isSimilarSentence(a, b) {
    const na = normText(a).replace(/["'“”‘’.,!?…\s]/g, '');
    const nb = normText(b).replace(/["'“”‘’.,!?…\s]/g, '');
    if (!na || !nb) return false;
    if (na === nb) return true;
    const shorter = na.length < nb.length ? na : nb;
    const longer = na.length < nb.length ? nb : na;
    return shorter.length >= 12 && longer.includes(shorter.slice(0, Math.min(24, shorter.length)));
  }

  function splitTitle(rawTitle) {
    const full = normText(rawTitle);
    if (!full) return { mainTitle: '오늘의 한 편', subTitle: '' };
    const parts = full.split(/\s*[—–]\s*/);
    if (parts.length >= 2 && parts[0].trim()) {
      return {
        mainTitle: parts[0].trim(),
        subTitle: parts.slice(1).join(' — ').trim(),
      };
    }
    return { mainTitle: full, subTitle: '' };
  }

  function cleanHeadword(title) {
    let t = splitTitle(title).mainTitle;
    t = t.replace(/\s*\([^()]*\)\s*$/, '');
    t = t.replace(/\s*\([A-Za-z][^()가-힣]*\)/g, '');
    return t.trim();
  }

  function cleanThought(raw) {
    const s = normText(raw);
    if (!s || s.startsWith('[')) return '';
    return trimLen(s, 120);
  }

  /**
   * 글에서 사용자가 골라 밑줄 칠 수 있는 문장 후보(최대 4개) 추출
   * (v2.1 초안 승격분처럼 lesson이 feed_short_title 질문형 티저('…비밀은?')인 경우 실제 핵심 통찰 문장을 1순위로 승격)
   */
  function buildQuoteCandidates(src) {
    if (!src || typeof src !== 'object') return [];
    const dp = src.deep || {};
    const list = [];
    const push = (id, label, raw, maxLen = 136) => {
      const txt = trimLen(raw, maxLen);
      if (!txt || txt.length < 8) return;
      if (list.some(x => isSimilarSentence(x.text, txt))) return;
      list.push({ id, label, text: txt });
    };

    const rawLesson = normText(dp.lesson || src.lesson || src.quote || src.headline || '');
    const shortTitle = normText(dp.feed_short_title || src.feed_short_title || '');
    const isTeaserQuestion = !!rawLesson && (
      (shortTitle && isSimilarSentence(rawLesson, shortTitle))
      || /\?\s*$/.test(rawLesson)
    );

    // 1) 핵심 한 줄 (질문형 티저가 아닐 때만 1순위)
    if (rawLesson && !isTeaserQuestion) {
      push('core', '핵심 한 줄', firstSentence(rawLesson, 134) || rawLesson);
    }

    // 2) 본문(summary/body/meaning)에서 완결감 있는 명문장 (질문형 티저 글일 때는 결론 통찰 문장이 1순위 핵심 한 줄로 승격)
    const mainProse = src.summary || src.body || src.meaning || src.backstory || '';
    const mainSents = splitSentences(mainProse).filter(s => s.length >= 20 && s.length <= 148 && !/\?\s*$/.test(s));
    if (mainSents.length && isTeaserQuestion) {
      push('core', '핵심 한 줄', mainSents[mainSents.length - 1]);
    }

    // 3) 써먹는 한마디 / 질문 (2문장 이상이면 첫 완결 문장 우선 추출)
    if (dp.talk) {
      const talkOne = firstSentence(dp.talk, 132) || dp.talk;
      push(list.length ? 'talk' : 'core', list.length ? '써먹는 한마디' : '핵심 한 줄', talkOne);
    } else if (src.question) {
      push('question', '오늘의 물음', firstSentence(src.question, 132) || src.question);
    } else if (dp.dilemma_brief?.core_question) {
      push('dilemma', '핵심 딜레마', firstSentence(dp.dilemma_brief.core_question, 132) || dp.dilemma_brief.core_question);
    } else if (src.story) {
      push('story', '오늘에 쓰기', firstSentence(src.story, 132) || src.story);
    }

    // 4) 본문 명문장 후보 보강
    if (mainSents.length) {
      const concluding = mainSents[mainSents.length - 1];
      push('body1', list.length ? '본문 구절 1' : '핵심 한 줄', concluding);
      if (mainSents.length >= 3) {
        const mid = mainSents[Math.floor(mainSents.length / 2)];
        push('body2', '본문 구절 2', mid);
      } else if (mainSents.length >= 2) {
        push('body2', '본문 구절 2', mainSents[0]);
      }
    }

    // 5) 그 뒤 이야기 / 일상 적용 구절
    if (list.length < 4) {
      const subProse = src.behindStory || src.behind_story || src.application || src.realLife || src.context || dp.after || '';
      const subSents = splitSentences(subProse).filter(s => s.length >= 20 && s.length <= 145);
      if (subSents.length) {
        push('behind', '여운 한 줄', subSents[subSents.length - 1]);
      }
    }

    // 티저 질문이라도 다른 문장이 하나도 없을 때는 폴백으로 유지, 여유 슬롯이 남으면 마지막 물음 후보로 추가
    if (rawLesson && isTeaserQuestion && list.length < 4) {
      push(list.length ? 'teaser' : 'core', list.length ? '오늘의 질문' : '핵심 한 줄', rawLesson);
    }

    if (!list.length) {
      const fallback = firstSentence(mainProse || src.origin || dp.background, 130)
        || '하루 5분, 천천히 읽은 문장이 오래 남아요.';
      list.push({ id: 'core', label: '핵심 한 줄', text: fallback });
    }

    return list.slice(0, 4);
  }

  /**
   * 밑줄 문장과 겹치지 않는 본문 스토리 발췌(2~3문장, 150~220자 내외) 생성
   */
  function extractStoryExcerpt(src, activeHighlight, maxLen = 215) {
    if (!src || typeof src !== 'object') return '';
    const dp = src.deep || {};
    const blocks = [
      src.summary,
      src.body,
      src.meaning,
      src.backstory,
      src.origin,
      dp.background,
      dp.dilemma_brief?.situation,
    ].filter(Boolean);

    for (const blk of blocks) {
      const sents = splitSentences(blk).filter(s => !isSimilarSentence(s, activeHighlight));
      if (!sents.length) continue;
      let acc = '';
      for (const s of sents) {
        const next = acc ? `${acc} ${s}` : s;
        if (next.length > maxLen) {
          if (!acc) acc = trimLen(s, maxLen);
          break;
        }
        acc = next;
        if (acc.length >= 125) break;
      }
      if (acc) return acc;
    }
    return '';
  }

  /**
   * 하단 에디토리얼 각주(핵심 용어 1~2개 + 그 뒤 이야기/여운 + 시대·지역·개념 칩) 추출
   */
  function extractEditorialNotes(src, activeHighlight, activeExcerpt) {
    if (!src || typeof src !== 'object') return { metaChips: [], terms: [], behind: '', behindLabel: '' };
    const dp = src.deep || {};

    // 시대 · 지역 · 개념 메타 칩
    const rawChips = [
      src.concept || '',
      src.period || src.era || '',
      src.region && !String(src.period || '').includes(src.region) ? src.region : '',
      src.book || '',
      src.author && src.author !== src.book ? src.author : '',
    ].map(normText).filter(Boolean);
    const metaChips = [];
    for (const c of rawChips) {
      if (!metaChips.includes(c) && c.length <= 26) metaChips.push(c);
      if (metaChips.length >= 3) break;
    }

    // 알아 두면 좋은 핵심 용어 (구형 {t,d} + v2.1 {term,easy})
    const rawTerms = Array.isArray(dp.terms) && dp.terms.length ? dp.terms
      : Array.isArray(src.terms) ? src.terms : [];
    const terms = rawTerms
      .filter(x => x && typeof x === 'object')
      .map(x => ({
        t: normText(x.term ?? x.t ?? '').replace(/\s*\([A-Za-z\s-]{14,}\)/g, ''),
        d: trimLen(x.easy ?? x.d ?? '', 84),
      }))
      .filter(x => x.t && x.d)
      .slice(0, 2);

    // 그 뒤 이야기 / 일상 비추기 / 써먹는 한마디
    const candidates = [
      { label: '그 뒤 이야기', text: src.behindStory || src.behind_story || dp.after || '' },
      { label: '오늘에 비추면', text: src.application || src.realLife || src.context || '' },
      { label: '써먹는 한마디', text: dp.talk || src.question || '' },
    ];
    let behind = '';
    let behindLabel = '';
    for (const c of candidates) {
      const sents = splitSentences(c.text).filter(
        s => !isSimilarSentence(s, activeHighlight) && !isSimilarSentence(s, activeExcerpt)
      );
      if (sents.length) {
        behindLabel = c.label;
        behind = trimLen(sents.slice(0, 2).join(' '), 148);
        break;
      }
    }

    return { metaChips, terms, behind, behindLabel };
  }

  /**
   * 수첩 원리 도식 SVG(v2.1 투명 currentColor 도식 + 기존 _DIAGRAMS CSS 변수 도식)를
   * 독립 <img> -> <canvas> 렌더링이 가능하도록 테마 색상과 정적 스타일을 내장한 SVG 문자열로 정규화
   */
  function prepareSvgForCanvas(rawSvg, isDark = false) {
    let svg = String(rawSvg || '').trim();
    if (!svg || !/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) return '';
    // 보안: 스크립트나 외부 foreignObject 제거
    svg = svg.replace(/<script[\s\S]*?<\/script>/gi, '');

    const vbMatch = svg.match(/viewBox\s*=\s*["']\s*([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    const vbW = vbMatch ? Math.max(120, Number(vbMatch[3]) || 360) : 360;
    const vbH = vbMatch ? Math.max(80, Number(vbMatch[4]) || 200) : 200;
    const outW = Math.round(vbW * 2.2);
    const outH = Math.round(vbH * 2.2);

    // 루트 <svg> 태그 정규화 (xmlns 및 고해상도 래스터라이즈용 width/height 보장)
    svg = svg.replace(/^<svg\b([^>]*)>/i, (_, attrs) => {
      let clean = attrs
        .replace(/\s+(?:width|height)\s*=\s*["'][^"']*["']/gi, '');
      if (!/\sxmlns\s*=/i.test(clean)) {
        clean += ' xmlns="http://www.w3.org/2000/svg"';
      }
      if (!/\sviewBox\s*=/i.test(clean)) {
        clean += ` viewBox="0 0 ${vbW} ${vbH}"`;
      }
      return `<svg${clean} width="${outW}" height="${outH}">`;
    });

    const c = isDark ? {
      ink: '#F5EFE4',
      sub: '#C8BFB2',
      faint: '#968D80',
      stage: '#1B1C22',
      box: '#252730',
      grid: 'rgba(228, 190, 126, 0.16)',
      accent: '#7CC4E8',
      warm: '#F2A36B',
      brass: '#E4BE7E',
      hl: 'rgba(228, 190, 126, 0.24)',
    } : {
      ink: '#1E1A16',
      sub: '#544C42',
      faint: '#847866',
      stage: '#F6F0E4',
      box: '#FFFDF8',
      grid: 'rgba(155, 113, 51, 0.18)',
      accent: '#2B5B84',
      warm: '#C2592B',
      brass: '#9B7133',
      hl: 'rgba(237, 197, 104, 0.42)',
    };

    const styleTag = `<style>
      :root, svg {
        color: ${c.ink};
        --text-1: ${c.ink}; --text-2: ${c.sub}; --text-3: ${c.faint};
        --bg: ${c.stage}; --bg-2: ${c.stage}; --surface: ${c.box};
        --border: ${c.grid}; --accent: ${c.accent}; --brass: ${c.brass}; --hl: ${c.hl};
        --font-ui: 'Pretendard', -apple-system, 'Malgun Gothic', sans-serif;
        font-family: 'Pretendard', -apple-system, 'Malgun Gothic', sans-serif;
      }
      * { animation: none !important; transition: none !important; }
      .dg-mode-only-b, .dg-lbl-b, .dg-lbl-c, .dg-lbl-d, .dg-gear-set-b,
      .dg-ice-grid, .dg-door-open, .dg-open-loop, .dg-avi-flap, .dg-eng-spark { display: none !important; }
      .dg-grid { stroke: ${c.grid}; stroke-width: 0.75; }
      .dg-box, .dg-fridge-body, .dg-pot-body, .dg-glass-top, .dg-comp, .dg-bowl,
      .dg-eng-wall, .dg-eng-crank { fill: ${c.box}; stroke: ${c.ink}; stroke-width: 1.5; }
      .dg-bowl-rim, .dg-eng-pist-body { fill: ${c.stage}; stroke: ${c.ink}; stroke-width: 1.4; }
      .dg-ink, .dg-door-closed, .dg-eng-vhead, .dg-eng-rod { stroke: ${c.ink}; stroke-width: 1.7; stroke-linecap: round; }
      .dg-ink-thin { stroke: ${c.sub}; stroke-width: 1.15; stroke-linecap: round; }
      .dg-hl-fill { fill: ${c.hl}; stroke: ${c.ink}; stroke-width: 1.25; }
      .dg-lbl { font-weight: 700; font-size: 10.5px; fill: ${c.ink}; }
      .dg-sub { font-weight: 500; font-size: 9.5px; fill: ${c.sub}; }
      .dg-tag-blue { font-weight: 700; font-size: 10px; fill: ${c.accent}; }
      .dg-tag-warm { font-weight: 700; font-size: 10px; fill: ${c.warm}; }
      .dg-wave, .dg-flow--cold, .dg-arrow-cold, .dg-mag, .dg-bub, .dg-eng-flow-in {
        fill: none; stroke: ${c.accent}; stroke-width: 1.8; stroke-dasharray: 6 5; opacity: 0.9;
      }
      .dg-flow--hot, .dg-heat-out, .dg-steam, .dg-eddy-ring, .dg-ev-flow-fwd {
        fill: none; stroke: ${c.warm}; stroke-width: 1.8; stroke-dasharray: 6 5; opacity: 0.88;
      }
      .dg-ev-flow-rev, .dg-eng-flow-ex { opacity: 0; }
      .dg-pipe-cold, .dg-eng-pipe-in { stroke: rgba(47, 93, 138, 0.25); stroke-width: 4.5; fill: none; }
      .dg-pipe-hot, .dg-eng-pipe-ex { stroke: rgba(200, 90, 50, 0.25); stroke-width: 4.5; fill: none; }
      .dg-pol-p { fill: #C85A32; stroke: ${c.ink}; stroke-width: 0.9; }
      .dg-pol-m { fill: ${c.accent}; stroke: ${c.ink}; stroke-width: 0.9; }
      .dg-pol-t { font-weight: 700; font-size: 7.5px; fill: #FFFFFF; }
      .dg-heat-ring { fill: rgba(232, 122, 62, 0.20); stroke: ${c.warm}; stroke-width: 1; stroke-dasharray: 2 2; }
      .dg-cold-zone, .dg-pot-water, .dg-eng-chamber { fill: rgba(47, 93, 138, 0.16); stroke: ${c.accent}; stroke-width: 1; }
      .dg-soup { fill: rgba(237, 227, 106, 0.32); }
      .dg-pot-heat { fill: rgba(232, 122, 62, 0.36); }
      .dg-coil-box { fill: rgba(196, 138, 66, 0.18); stroke: ${c.brass}; stroke-width: 1.4; }
      .dg-coil-ring { fill: none; stroke: ${c.brass}; stroke-width: 1.3; }
      .dg-eddy-dot { fill: ${c.warm}; }
      .dg-gear-drv { fill: rgba(47, 93, 138, 0.16); stroke: ${c.accent}; stroke-width: 2.2; stroke-dasharray: 6 4; }
      .dg-gear-out { fill: rgba(200, 90, 50, 0.16); stroke: ${c.warm}; stroke-width: 2.2; stroke-dasharray: 7 4; }
      .dg-brk-piston-sm, .dg-brk-piston-lg { fill: ${c.brass}; stroke: ${c.ink}; stroke-width: 1.2; }
      .dg-brk-disc, .dg-ev-wheel { fill: rgba(130, 140, 150, 0.20); stroke: ${c.ink}; stroke-width: 2; }
      .dg-ev-batt { fill: rgba(47, 138, 92, 0.28); stroke: #2F8A5C; stroke-width: 1.4; }
      .dg-rebar { stroke: ${c.accent}; stroke-width: 3.2; stroke-dasharray: 8 3; }
      .dg-crack { stroke: #C0392B; stroke-width: 2.2; }
      .dg-arch-rib { stroke: ${c.ink}; stroke-width: 6.5; opacity: 0.26; }
      .dg-eng-crank-case { fill: none; stroke: ${c.grid}; stroke-width: 1.4; stroke-dasharray: 4 3; }
    </style>`;

    return svg.replace(/^<svg\b[^>]*>/i, m => `${m}${styleTag}`);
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
    const diagram = opts.diagram || null;
    const facetLabel = opts.facetLabel || '통찰력';
    const facetGain = Number(opts.facetGain) || 5;
    const quoteIndex = Math.max(0, Number(opts.quoteIndex) || 0);

    const visualPayload = visual ? {
      img: visual.img,
      title: normText(visual.title || ''),
      caption: trimLen(visual.caption || '', 130),
      credit: normText(visual.credit || ''),
    } : null;

    const diagramPayload = diagram && diagram.svg ? {
      svg: diagram.svg,
      title: normText(diagram.title || ''),
      caption: trimLen(diagram.caption || '', 120),
    } : null;

    // 1) 백과사전 항목({ en, field }) — origItem(원문 캐시)이 있으면 본문·용어까지 함께 풍부하게 흡수
    if (source && source.en) {
      const en = source.en;
      const orig = opts.origItem || null;
      const fLabel = source.field?.label || '';
      const brLabel = en.branch || source.branch?.label || '';
      const kicker = [fLabel, brLabel].filter(Boolean).join(' · ') || '나의 백과사전';
      const rawTitle = String(en.word || orig?.title || '오늘의 기록').trim();
      const { mainTitle, subTitle } = splitTitle(rawTitle);

      let quoteCandidates = orig ? buildQuoteCandidates(orig) : [];
      const enCore = normText(en.core || '');
      if (enCore && !quoteCandidates.some(q => isSimilarSentence(q.text, enCore))) {
        quoteCandidates = [{ id: 'core', label: '핵심 한 줄', text: trimLen(enCore, 136) }, ...quoteCandidates].slice(0, 4);
      }
      if (!quoteCandidates.length) {
        quoteCandidates = [{ id: 'core', label: '핵심 한 줄', text: '매일 쌓인 작은 문장이 나만의 백과사전이 됩니다.' }];
      }
      const picked = quoteCandidates[Math.min(quoteIndex, quoteCandidates.length - 1)] || quoteCandidates[0];
      const highlight = picked.text;

      let excerpt = orig ? extractStoryExcerpt(orig, highlight) : '';
      const notes = orig
        ? extractEditorialNotes(orig, highlight, excerpt)
        : { metaChips: [fLabel, brLabel].filter(Boolean), terms: [], behind: '', behindLabel: '' };

      if (!excerpt && Array.isArray(en.links) && en.links.length) {
        const linkedNames = en.links.slice(0, 3).map(l => l.word).filter(Boolean);
        if (linkedNames.length) {
          notes.behindLabel = '함께 이어진 백과사전 항목';
          notes.behind = linkedNames.map(w => `〈${w}〉`).join('  ·  ');
        }
      }
      const depthStage = ['', '발견', '되새김', '내 언어'][Number(en.depth) || 1] || '발견';
      if (!notes.metaChips.includes(`${depthStage} 단계`)) {
        notes.metaChips = [...notes.metaChips.slice(0, 2), `${depthStage} 단계`];
      }

      const thought = cleanThought(opts.thought !== undefined ? opts.thought : (en.mine?.text || ''));
      return {
        id: en.id || '',
        kicker,
        title: rawTitle,
        mainTitle,
        subTitle,
        headword: cleanHeadword(rawTitle) || mainTitle,
        highlight,
        highlightLabel: picked.label || '오늘 밑줄 친 핵심 한 줄',
        quoteCandidates,
        quoteIndex: Math.min(quoteIndex, quoteCandidates.length - 1),
        excerpt,
        metaChips: notes.metaChips,
        terms: notes.terms,
        behind: notes.behind,
        behindLabel: notes.behindLabel,
        thought,
        visual: visualPayload,
        diagram: diagramPayload,
        facetLabel,
        facetGain,
        dateStr,
        serialNo,
      };
    }

    // 2) 읽기 화면 배달/원문 카드(f)
    if (source && typeof source === 'object' && (source.title || source.idiom || source.topic || source.quote)) {
      const sr = source.series;
      let kicker = '';
      if (sr && sr.title) kicker = `${sr.title}${sr.no ? ` · ${sr.no}편` : ''}`;
      else if (source.subType === 'idiom') kicker = '오늘의 지혜 · 고사성어';
      else if (source.subType === 'insight') kicker = '오늘의 지혜 · 인사이트';
      else if (source.subType === 'liber' || source.quote) kicker = `오늘의 지혜${source.theme ? ` · ${source.theme}` : ''}`;
      else kicker = source.label || source.field || source.category || '오늘의 지식';

      const rawTitle = normText(source.idiom || source.topic || source.title || source.quote || '오늘의 한 편');
      let { mainTitle, subTitle } = splitTitle(rawTitle);
      if (!subTitle) {
        if (source.hanja) subTitle = normText(source.hanja);
        else if (source.subType === 'insight' && source.headline && !isSimilarSentence(source.headline, mainTitle)) {
          subTitle = trimLen(source.headline, 68);
        } else if (source.book || source.author) {
          subTitle = [source.book, source.author && source.author !== source.book ? source.author : '', source.era]
            .filter(Boolean).join(' · ');
        }
      }

      const quoteCandidates = buildQuoteCandidates(source);
      const safeIdx = Math.min(quoteIndex, quoteCandidates.length - 1);
      const picked = quoteCandidates[safeIdx] || quoteCandidates[0];
      const highlight = picked.text;

      const excerpt = extractStoryExcerpt(source, highlight);
      const notes = extractEditorialNotes(source, highlight, excerpt);
      const thought = cleanThought(opts.thought !== undefined ? opts.thought : (source.myInsight || ''));

      return {
        id: source.item_id || source.id || '',
        kicker,
        title: rawTitle,
        mainTitle,
        subTitle,
        headword: cleanHeadword(rawTitle) || mainTitle,
        highlight,
        highlightLabel: picked.id === 'core' ? '오늘 밑줄 친 핵심 한 줄' : `내가 밑줄 친 ${picked.label}`,
        quoteCandidates,
        quoteIndex: safeIdx,
        excerpt,
        metaChips: notes.metaChips,
        terms: notes.terms,
        behind: notes.behind,
        behindLabel: notes.behindLabel,
        thought,
        visual: visualPayload,
        diagram: diagramPayload,
        facetLabel,
        facetGain,
        dateStr,
        serialNo,
      };
    }

    // 3) 기본 폴백(아직 읽은 글이 없을 때)
    const fallbackQuotes = [
      {
        id: 'core',
        label: '핵심 한 줄',
        text: '매일 스쳐 지나가는 이야기 하나에 밑줄을 긋고 내 언어로 남기면, 일 년 뒤 한 권의 책이 됩니다.',
      },
    ];
    return {
      id: '',
      kicker: '아카이브 서재 노트',
      title: '하루 5분, 나만의 백과사전을 여는 시간',
      mainTitle: '하루 5분, 나만의 백과사전을 여는 시간',
      subTitle: '읽고 되새기고 내 언어로 쌓아 가는 작은 서재',
      headword: '나의 백과사전',
      highlight: fallbackQuotes[0].text,
      highlightLabel: '오늘 밑줄 친 핵심 한 줄',
      quoteCandidates: fallbackQuotes,
      quoteIndex: 0,
      excerpt: '오늘 건넨 한 편의 지식과 지혜는 읽는 순간엔 작은 메모 한 장이지만, 계절이 바뀌며 차곡차곡 묶이면 누구도 대신 써 줄 수 없는 나만의 교양 연대기가 됩니다.',
      metaChips: ['매일 5분', '지식 · 기록'],
      terms: [],
      behind: '',
      behindLabel: '',
      thought: cleanThought(opts.thought || ''),
      visual: null,
      diagram: null,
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
    const hw = data.headword || data.mainTitle || data.title || '오늘의 한 편';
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
    splitTitle,
    cleanHeadword,
    buildQuoteCandidates,
    extractStoryExcerpt,
    extractEditorialNotes,
    prepareSvgForCanvas,
    extractBookmarkData,
    buildCaption,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SC;
  else if (typeof Mob !== 'undefined') Mob._shareCard = SC;
})();
