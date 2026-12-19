/* 学習効果を高める仕組み（学習科学にもとづく）
   1. 間隔をあけた解き直し：間違えた問題を 1日後 → 3日後 → 7日後 に再出題（分散学習・検索練習）
   2. 選択肢の用語をくらべる：答えた後に、選択肢それぞれの意味を並べて見せる（対比による精緻化）
   3. いまの実力（推定）：分野ごとの正答率と本番の出題数から、おおよその得点を出す（自己評価の手がかり） */
(() => {
if(typeof rec !== "function" || typeof S === "undefined") return;
const STEPS = [1, 3, 7];   // 正解を重ねるごとに間隔を広げる

/* ---------- 1. 間隔をあけた解き直し ---------- */
const baseRec = rec;
rec = function(q, ok){
  baseRec(q, ok);
  if(!q || !q.id || !S.log || !S.log[q.id]) return;
  const r = S.log[q.id];
  if(!ok){ r.box = 0; r.due = addDays(STEPS[0]); }
  else if(r.due){                       // 復習中の問題に正解したら、次の間隔へ
    r.box = (r.box || 0) + 1;
    if(r.box >= STEPS.length){ delete r.due; r.box = STEPS.length; }   // 3回正解で卒業
    else r.due = addDays(STEPS[r.box]);
  }
  save();
};
window.dueIds = () => Object.entries(S.log || {}).filter(([id, r]) => r.due && r.due <= today() && (typeof questionById !== "function" || questionById(id))).map(([id]) => id);
window.scheduleNote = q => {
  const r = S.log?.[q.id];
  if(!r) return "";
  if(r.due){ const d = Math.round((new Date(r.due) - new Date(today())) / 864e5); return `<p class="sched-note">🗓 この問題は ${d}日後 にもう一度出ます（${(r.box || 0) + 1}/3回目の復習）。時間をあけて思い出すと、記憶に残りやすくなります。</p>`; }
  if(r.box >= STEPS.length) return `<p class="sched-note good">🎓 間隔をあけて3回正解。この問題は卒業です。</p>`;
  return "";
};

/* ---------- 2. 選択肢の用語をくらべる ---------- */
const termByName = name => {
  if(typeof TERMS === "undefined") return null;
  const n = String(name).replace(/（.*?）|\(.*?\)/g, "").trim();
  return TERMS.find(t => t.t === n) || TERMS.find(t => t.t.split(/[・と]/).includes(n)) || null;
};
const firstSentence = s => { const m = String(s).match(/^.*?。/); return m ? m[0] : String(s); };
const sigOf = opts => opts.map(String).slice().sort().join("|");
let WHYSIG = null;
const whyFor = q => {
  if(typeof WHY === "undefined") return null;
  if(q.why) return q.why;
  if(!WHYSIG && typeof QBANK !== "undefined"){ WHYSIG = {}; QBANK.forEach(x => { if(x.why && !WHY[x.id]) WHY[x.id] = x.why; if(WHY[x.id]) WHYSIG[sigOf(x.opts)] = WHY[x.id]; });
    if(typeof CARDS !== "undefined") CARDS.forEach((c, i) => { if(c.quiz && WHY["c:" + i]) WHYSIG[sigOf(c.quiz.opts)] = WHY["c:" + i]; }); }
  if(q.id && WHY[q.id]) return WHY[q.id];
  return WHYSIG && WHYSIG[sigOf(q.opts)] || null;
};
window.optionNotes = q => {
  if(!q || !Array.isArray(q.opts)) return "";
  const why = whyFor(q);
  if(why){
    const rows = q.opts.map((o, k) => why[o] ? `<div class="${k === q.a ? "ok" : ""}"><dt>${k === q.a ? "✓ " : ""}${o}</dt><dd>${why[o]}</dd></div>` : "").filter(Boolean);
    if(rows.length >= 2) return `<details class="opt-notes"><summary>ほかの選択肢はどういう意味？（くらべて覚える）</summary><dl>${rows.join("")}</dl></details>`;
  }
  const rows = q.opts.map((o, k) => {
    const key = String(o).trim(), t = termByName(key);
    const g = typeof GLOSS !== "undefined" && GLOSS[key];
    const desc = t ? firstSentence(t.d) : g ? `${g[0]}：${g[1]}` : "";
    return desc ? `<div class="${k === q.a ? "ok" : ""}"><dt>${k === q.a ? "✓ " : ""}${o}</dt><dd>${desc}</dd></div>` : "";
  }).filter(Boolean);
  if(rows.length < 2) return "";
  return `<details class="opt-notes"><summary>ほかの選択肢はどういう意味？（くらべて覚える）</summary><dl>${rows.join("")}</dl></details>`;
};

/* 問題文から問題IDを探す（同じ選択肢の組をもつ別の問題と取り違えないため） */
let TEXT2ID = null;
const idOfText = html => {
  if(!TEXT2ID){ TEXT2ID = new Map();
    if(typeof QBANK !== "undefined") QBANK.forEach(x => TEXT2ID.set(x.q, x.id));
    if(typeof CARDS !== "undefined") CARDS.forEach((c, i) => { if(c.quiz) TEXT2ID.set(c.quiz.q, "c:" + i); }); }
  const plain = String(html).replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
  return TEXT2ID.get(plain) || null;
};
/* どの画面の4択でも、答えた後に表示する（レッスン・復習ボックス・ボス戦・問題演習） */
if(typeof quiz === "function"){
  const baseQuiz = quiz;
  quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
    const id = idOfText(qHTML);
    return baseQuiz(qHTML, opts, ans, (ok, i) => (onAnswer ? onAnswer(ok, i) || "" : "") + optionNotes({opts, a:ans, id}), expHTML, prev);
  };
}

/* ---------- 3. いまの実力（推定） ---------- */
const FIELD = {tech:{name:"テクノロジ系", n:41, secs:["basic","hw","sys","db","nw","sec","dev"]}, mgmt:{name:"マネジメント系", n:7, secs:["mgmt"]}, strat:{name:"ストラテジ系", n:12, secs:["sysst","st"]}};
function estimate(){
  /* ○×（2択）は勘でも半分当たるので、推定点には使わない */
  const rates = {};
  Object.entries(S.log || {}).forEach(([id, r]) => {
    if(!r.sec) return;
    if(/^[bg]:/.test(id)){ const q = questionById(id); if(q && ["tf","abbr","abbr2","full","odd","cat","mate"].includes(q.kind)) return; }
    const o = rates[r.sec] ||= {ids:0, right:0}; o.ids++; o.right += r.last ? 1 : 0;
  });
  let score = 0, measured = 0, total = 0;
  const rows = Object.values(FIELD).map(f => {
    const o = f.secs.reduce((a, s) => { const r = rates[s]; if(r){ a.ids += r.ids; a.right += r.right; } return a; }, {ids:0, right:0});
    total += o.ids;
    const rate = o.ids >= 5 ? o.right / o.ids : null;
    if(rate !== null){ score += rate * f.n; measured += f.n; }
    return {...f, ids:o.ids, rate};
  });
  return {rows, total, score: measured === 60 ? Math.round(score / 60 * 1000) : null};
}
function estimateCard(){
  const e = estimate();
  if(e.total < 10) return null;
  const el = document.createElement("section");
  el.className = "panel est-card";
  const pct = e.score === null ? 0 : Math.min(100, e.score / 10);
  el.innerHTML = `<div class="row between"><b>いまの実力（推定）</b><span class="small muted">これまで${e.total}問</span></div>
    ${e.score !== null ? `<p class="est-score"><span class="num">${e.score}</span>点 <span class="small ${e.score >= 600 ? "good" : "bad"}">${e.score >= 600 ? "合格ライン（600点）を超えています" : `合格ラインまであと${600 - e.score}点`}</span></p>
    <div class="est-bar"><i style="width:${pct}%"></i><s style="left:60%"></s></div>` : `<p class="small">3つの分野それぞれで5問以上解くと、推定点が出ます。</p>`}
    <div class="est-rows">${e.rows.map(r => `<div><span>${r.name}<small>本番${r.n}問</small></span><b>${r.rate === null ? `未測定（${r.ids}/5問）` : Math.round(r.rate * 100) + "%"}</b></div>`).join("")}</div>
    <p class="small muted">各問題の最新の正誤と、本番の出題数（テクノロジ41・マネジメント7・ストラテジ12）から計算した目安です。点数より「どこを伸ばすか」を見るのに使いましょう。</p>`;
  return el;
}
function dueCard(){
  const ids = dueIds(), qs = ids.map(id => typeof questionById === "function" ? questionById(id) : null).filter(Boolean);
  if(!qs.length) return null;
  const el = document.createElement("section");
  el.className = "panel due-card";
  el.innerHTML = `<div class="row between"><b>今日の解き直し</b><span class="pill bad">${qs.length}問</span></div>
    <p class="small">前に間違えた問題が、間隔をあけて戻ってきました。すぐに答えを見ずに、まず思い出してみましょう。</p>
    <button type="button" class="btn primary wide">${Math.min(qs.length, 10)}問を解き直す</button>`;
  el.querySelector("button").onclick = () => startSet(qs.slice(0, 10));
  return el;
}
if(typeof ROUTES !== "undefined" && ROUTES.home){
  const baseHome = ROUTES.home;
  ROUTES.home = function(){
    baseHome.apply(this, arguments);
    const today1 = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "今日やること");
    if(!today1) return;
    const head = today1.querySelector(".block-h");
    const due = dueCard(); if(due) head.after(due);
    const est = estimateCard();
    const recBlock = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "学習の記録");
    if(est) (recBlock ? recBlock.querySelector(".block-h") : (today1.querySelector(".rec-card") || due || head)).after(est);
  };
}
})();
