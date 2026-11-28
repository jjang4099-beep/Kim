#!/usr/bin/env node
/**
 * 샘플 검토 페이지 — 읽기 화면 모양으로 한 장의 HTML을 만든다(사용자 검토용, 커밋 안 함).
 *   node scripts/english/review-page.js scripts/english/out/sample  → out/sample-review.html
 */
'use strict';
const fs = require('fs');
const path = require('path');
const Lib = require(path.join(__dirname, '..', '..', 'public/lib/englishLibrary'));

const dir = path.resolve(process.argv[2] || path.join(__dirname, 'out/sample'));
const order = ['daily', 'travel', 'business', 'culture'].flatMap(t => ['b1', 'b2', 'c1'].map(l => `en-${t}-${l}-001`));
const items = order.map(id => path.join(dir, `${id}.json`)).filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const e = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 형광 — 이스케이프한 문단에서 match를 대소문자·곱은따옴표 무시로 찾아 감싼다 */
function mark(text, exprs) {
  let html = e(text);
  exprs.forEach((x, i) => {
    if (!x.match) return;
    const pat = e(x.match).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019]");
    html = html.replace(new RegExp(pat, 'i'), m => `<mark><a href="#x-${x._id}">${m}</a></mark>`);
  });
  return html;
}

function itemHTML(it) {
  const r = it.reading, ls = it.listening, lv = Lib.LEVELS[it.level];
  r.expressions.forEach((x, i) => { x._id = `${it.id}-${i}`; });
  const gapLines = new Map(ls.gaps.map(g => [g.line, g.answer]));
  return `<section class="item" id="${it.id}" hidden>
  <p class="kicker">${e(r.genreKo)} · ${e(lv.ko)} (${it.level}) · ${r.words}단어</p>
  <h2>${e(it.title)}</h2><p class="ko-title">${e(it.titleKo)}</p>
  <p class="intro">${e(r.intro)}</p>
  <h3>읽기</h3>
  ${r.paragraphs.map(p => `<div class="para"><p class="en">${mark(p.en, r.expressions)}</p><details><summary>번역</summary><p class="ko">${e(p.ko)}</p></details></div>`).join('')}
  <h3>오늘의 표현 ${r.expressions.length}</h3>
  ${r.expressions.map((x, i) => `<div class="card" id="x-${x._id}">
    <p class="phrase"><b>${i + 1}. ${e(x.phrase)}</b>${x.match ? '' : ' <small>(본문 형광 없음)</small>'}</p>
    <p class="meaning">${e(x.meaning)}</p>
    ${x.quote ? `<p class="lbl">본문</p><p class="ex">${e(x.quote)}</p><p class="exko">${e(x.quoteKo)}</p>` : ''}
    <p class="lbl">회사</p><p class="ex">${e(x.work)}</p><p class="exko">${e(x.workKo)}</p>
    <p class="lbl">일상</p><p class="ex">${e(x.life)}</p><p class="exko">${e(x.lifeKo)}</p>
    <p class="tip">${e(x.tip)}</p>
    <details><summary>말해 보기 ${x.speak.length}</summary>${x.speak.map(s => `<p class="ex">${e(s.en)}</p><p class="exko">${e(s.ko)}</p>`).join('')}</details>
  </div>`).join('')}
  <h3>내용 확인</h3>
  ${r.questions.map(q => `<details class="qa"><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}
  <h3>스피킹 챌린지</h3>
  ${r.challenge.map(c => `<details class="qa"><summary>${e(c.ko)}</summary><p>${e(c.en)}</p></details>`).join('')}
  <h3>오늘의 쓰기</h3><p class="ex">${e(r.writingPrompt.en)}</p><p class="exko">${e(r.writingPrompt.ko)}</p>
  <h3>오늘의 한 줄</h3><p class="take">${e(r.takeaway.en)}</p><p class="exko">${e(r.takeaway.ko)}</p>
  <h3>듣기 · ${e(ls.scenarioKo)}</h3>
  <p class="intro">${e(ls.intro)}</p>
  <p class="lbl">화자: ${ls.speakers.map(s => `${e(s.name)}(${e(s.role)})`).join(', ')}</p>
  <ol class="script">${ls.lines.map((l, i) => {
    const a = gapLines.get(i);
    const en = a ? e(l.en).replace(new RegExp(e(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), m => `<span class="gap">${m}</span>`) : e(l.en);
    return `<li><b>${e(l.speaker)}</b> ${en}<br><span class="exko">${e(l.ko)}</span></li>`;
  }).join('')}</ol>
  <p class="lbl">빈칸 ${ls.gaps.length}개는 밑줄 친 부분(앱에서는 가려서 나와요)</p>
  ${ls.questions.map(q => `<details class="qa"><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}
  <p class="lbl">듣기 표현</p>${ls.expressions.map(x => `<p class="ex"><b>${e(x.phrase)}</b> — ${e(x.meaning)}<br>${e(x.example)}</p>`).join('')}
</section>`;
}

const tabs = items.map(it => `<button type="button" data-id="${it.id}">${e(Lib.TOPICS[it.topic].ko)} ${e(Lib.LEVELS[it.level].ko)}</button>`).join('');
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>영어 샘플 검토</title>
<style>
:root{--bg:#faf8f4;--surface:#fff;--text-1:#1d1b18;--text-2:#55504a;--text-3:#8a847c;--border:#e6e1d8;--accent:#3d5afe;--mark:#fff1a8}
@media (prefers-color-scheme:dark){:root{--bg:#141311;--surface:#1e1c19;--text-1:#f1ede6;--text-2:#c4beb5;--text-3:#8f897f;--border:#34312c;--accent:#8c9eff;--mark:#5c4f12}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text-1);font:15px/1.65 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--border);padding:10px 16px;z-index:2}
header h1{font-size:15px;margin:0 0 8px}.tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.tabs button{min-height:40px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-2);font:inherit;font-size:13px;font-weight:700}
.tabs button.on{border:2px solid var(--accent);color:var(--text-1)}
main{max-width:680px;margin:0 auto;padding:16px}
.kicker{margin:0;color:var(--text-3);font-size:13px}h2{font-family:Georgia,"Noto Serif KR",serif;font-size:26px;line-height:1.25;margin:4px 0 2px}
.ko-title{margin:0 0 12px;color:var(--text-2)}h3{margin:28px 0 8px;font-size:15px;border-top:1px solid var(--border);padding-top:16px}
.intro{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;color:var(--text-2)}
.para .en{font-family:Georgia,"Noto Serif KR",serif;font-size:17.5px;line-height:1.85;margin:14px 0 4px}
mark{background:var(--mark);color:inherit;border-radius:3px;padding:0 2px}mark a{color:inherit;text-decoration:none}
details summary{cursor:pointer;color:var(--text-3);font-size:13px;min-height:28px}.ko{color:var(--text-2);margin:4px 0 0}
.card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin:10px 0;scroll-margin-top:130px}
.phrase{margin:0;font-size:16px}.phrase small{color:var(--text-3);font-weight:400}.meaning{margin:2px 0 6px}
.lbl{margin:8px 0 0;font-size:12px;font-weight:700;color:var(--text-3)}.ex{margin:2px 0 0;font-style:italic}.exko{margin:0;color:var(--text-2);font-size:13.5px}
.tip{margin:8px 0;font-size:13.5px;color:var(--text-2);border-left:3px solid var(--accent);padding-left:8px}
.qa{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:8px 12px;margin:6px 0}.qa summary{color:var(--text-1);font-size:14.5px}.qa p{margin:6px 0 0;color:var(--accent)}
.take{font-family:Georgia,serif;font-size:18px;margin:0}.script{padding-left:20px}.script li{margin:8px 0}
.gap{text-decoration:underline 2px var(--accent);text-underline-offset:3px}
</style></head><body>
<header><h1>매일 영어 샘플 ${items.length}편 — 주제 × 수준</h1><nav class="tabs">${tabs}</nav></header>
<main>${items.map(itemHTML).join('')}</main>
<script>
const show=id=>{document.querySelectorAll('.item').forEach(s=>s.hidden=s.id!==id);document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.id===id));scrollTo(0,0)};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>show(b.dataset.id));
show(${JSON.stringify(items[0]?.id || '')});
</script></body></html>`;
const outFile = path.join(path.dirname(dir), 'sample-review.html');
fs.writeFileSync(outFile, html);
console.log(`검토 페이지 ${items.length}편 → ${outFile}`);
