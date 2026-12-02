/**
 * voyage.js — 지식의 대륙 '항해' 계산(12-02, B안: 항해와 미지의 땅)
 * GET /api/courses 응답(분야 > 갈래 > 길 > 편.got = 받은 날)만으로 발견·완주·괴수·보물·항로·항해 일지를 만든다.
 * 서버(node 테스트)와 브라우저 둘 다 쓴다 — 브라우저에선 전역을 만들지 않고 Mob._voyage 에 붙는다.
 * 설계: docs/superpowers/specs/2026-12-02-knowledge-voyage-design.md
 */
(function () {
  'use strict';

  /* 받침이 있으면 a(을·이), 없으면 b(를·가). 한글이 아니면 b */
  const josa = (word, a, b) => {
    const ch = String(word || '').trim().slice(-1);
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return b;
    return code % 28 ? a : b;
  };

  const courses = f => (f.groups || []).flatMap(g => g.courses || []);
  const gots = list => list.map(i => i.got).filter(Boolean).sort();
  const courseStart = c => gots(c.items || [])[0] || null;
  const courseEnd = c => (c.total > 0 && c.done === c.total ? gots(c.items || []).at(-1) || null : null);
  const fieldFound = f => gots(courses(f).flatMap(c => c.items || []))[0] || null;
  const fieldRetreat = f => courses(f).map(courseEnd).filter(Boolean).sort()[0] || null;
  const firstCourse = f => courses(f).find(c => c.total > 0) || null;

  const guardianOf = f => {
    if (f.guardian && f.guardian.kind) return { kind: f.guardian.kind, name: f.guardian.name || '바다뱀', song: f.guardian.song || '' };
    const fc = firstCourse(f), first = fc && (fc.items || [])[0];
    return { kind: 'serpent', name: '바다뱀', song: first ? `첫 편: ${first.title}` : '곧 항로가 열려요' };
  };
  const relicOf = c => (c.relic && c.relic.name ? { name: c.relic.name, glyph: c.relic.glyph || 'compass' }
    : { name: `${c.title} 해도 조각`, glyph: 'compass' });

  /* 일지 같은 날 순서: 완주 → 출항 → 발견 */
  const KIND_ORDER = { end: 0, start: 1, found: 2 };

  function voyage(d, conts) {
    const contOf = id => (conts.find(c => c.fields.includes(id)) || conts.at(-1)).id;
    const fields = (d.fields || []).map(f => ({
      id: f.id, label: f.label, cont: contOf(f.id),
      found: fieldFound(f), retreat: fieldRetreat(f), guardian: guardianOf(f),
      firstCourse: (firstCourse(f) || {}).id || null,
      soon: !!f.soon || !firstCourse(f),
      raw: f,
    }));
    const byId = Object.fromEntries(fields.map(f => [f.id, f]));

    const contList = conts.map(c => {
      const fs = fields.filter(f => f.cont === c.id);
      const found = fs.map(f => f.found).filter(Boolean).sort()[0] || null;
      return { id: c.id, label: c.label, fieldIds: fs.map(f => f.id), found,
               foundCount: fs.filter(f => f.found).length, openCount: fs.filter(f => !f.soon).length };
    });

    const route = fields.filter(f => f.found).sort((a, b) => a.found.localeCompare(b.found)).map(f => f.id);
    const curField = fields.find(f => courses(f.raw).some(c => c.id === d.current));
    const shipField = curField ? curField.id : (route.at(-1) || null);

    /* 다음 항로 — 대륙 순서, 그 안에서 catalog 순서로 첫 미발견·길 있는 분야 */
    let next = null;
    for (const c of contList) {
      const f = c.fieldIds.map(id => byId[id]).find(x => !x.found && !x.soon);
      if (f) { next = { fieldId: f.id, courseId: f.firstCourse }; break; }
    }

    const relics = [];
    const journal = [];
    for (const f of fields) {
      if (!f.found) continue;
      const cont = contList.find(c => c.id === f.cont);
      const firstInCont = cont.found === f.found && fields.filter(x => x.cont === f.cont && x.found === f.found)[0] === f;
      journal.push({ date: f.found, kind: 'found', text: firstInCont ? `${cont.label} 발견` : `${f.label} 땅 발견` });
      const cs = courses(f.raw);
      cs.forEach(c => {
        const s = courseStart(c), e = courseEnd(c);
        if (s && !(s === f.found && c === cs.find(x => courseStart(x) === f.found))) journal.push({ date: s, kind: 'start', text: `${c.title} 항로에 오름` });
        if (e) {
          const r = relicOf(c);
          relics.push({ courseId: c.id, title: c.title, fieldId: f.id, cont: f.cont, name: r.name, glyph: r.glyph, date: e });
          const g = f.guardian;
          const firstEnd = e === f.retreat && c === cs.find(x => courseEnd(x) === f.retreat);
          journal.push({ date: e, kind: 'end', text: firstEnd
            ? `${c.title} 끝, ${g.name}${josa(g.name, '이', '가')} 물러나고 ${r.name}${josa(r.name, '을', '를')} 얻음`
            : `${c.title} 끝, ${r.name}${josa(r.name, '을', '를')} 얻음` });
        }
      });
    }
    journal.sort((a, b) => b.date.localeCompare(a.date) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
    relics.sort((a, b) => b.date.localeCompare(a.date));

    return {
      fields: fields.map(({ raw, ...f }) => f),
      conts: contList, route, shipField, next, relics,
      journal: journal.map(({ date, text }) => ({ date, text })),
    };
  }

  const V = { josa, fieldFound, courseStart, courseEnd, fieldRetreat, guardianOf, relicOf, voyage };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
  else if (typeof Mob !== 'undefined') Mob._voyage = V;   // eslint-disable-line no-undef
})();
