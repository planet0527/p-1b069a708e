/* 数学ずかん（項目別）：数学ずかんの各項目を、1項目＝1ページにして置く
   ・#mathbook：分類ごとの項目一覧（重要度・問題数・正解した数つき）
   ・#mathbook-◯◯：その項目だけのページ（一言 → 具体例 → なぜ重要 → 図 → きまり → 例題 → よくある誤解 → 試験のポイント → 言葉の表 → 練習問題）
   これまでの「数学ずかん」（全項目を1ページで開閉するもの）もそのまま残す。 */
(() => {
if(typeof ROUTES === "undefined") return;
const MZ = () => window.MATH_MZ || [];
const FIGS = () => window.MATH_FIGS || {};
const QM = () => window.QG_MATH || {MZIMP:{}, MZMISS:{}, MATHW:{}};
const H = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const GROUPS = [
  ["num", "数と式", "指数・対数・数列・関数・割合・方程式など、計算の土台", ["pow", "log", "seq", "func", "recur", "mod", "ratio", "unit", "eq", "lp", "matrix"]],
  ["bits", "コンピュータの中の数", "2進数・16進数・負の数・小数の表し方と誤りの見つけ方", ["radix", "comp", "base", "float", "info", "parity"]],
  ["stat", "場合の数・確率・統計", "何通りあるか、どれくらい起きるか、データのばらつき", ["comb", "prob", "expect", "venn", "stat", "normal", "corr"]],
  ["algo", "論理・アルゴリズム", "真理値表・逆ポーランド記法・計算量・グラフと木", ["logic", "rpn", "order", "graphth"]],
  ["biz", "仕事で使う計算", "稼働率・待ち行列・投資の判断・需要予測", ["rel", "queue", "invest", "forecast"]]
];
const groupOf = id => GROUPS.find(g => g[3].includes(id)) || ["etc", "そのほか", "", []];
const ordered = () => { const all = MZ(), out = []; GROUPS.forEach(g => g[3].forEach(id => { const m = all.find(x => x[0] === id); if(m) out.push(m); })); all.forEach(m => { if(!out.includes(m)) out.push(m); }); return out; };
const drills = id => (window.MATH_DRILL || []).filter(q => q.mz === id);
const stat = id => { const L = (typeof S !== "undefined" && S.log) || {}; const qs = drills(id); let tried = 0, ok = 0; qs.forEach(q => { const r = L[q.id]; if(r && r.n){ tried++; if(r.last) ok++; } }); return {n:qs.length, tried, ok}; };
const stars = n => `<span class="qg-st">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
const impOf = id => QM().MZIMP[id] || 2;
const IMPTXT = ["", "出ることがある", "ときどき出る", "よく出る"];
const short = t => String(t).replace(/（.*）/, "");

/* ---------- 一覧 ---------- */
ROUTES.mathbook = function(){
  const app = document.getElementById("app");
  const list = ordered();
  const tot = list.reduce((a, m) => { const s = stat(m[0]); a.n += s.n; a.ok += s.ok; return a; }, {n:0, ok:0});
  const head = typeof pageHead === "function" ? pageHead("数学ずかん（項目別）", `基本情報で使う数学${list.length}項目を、1項目ずつのページにしました。それぞれ「一言 → 具体例 → なぜ重要 → 図 → きまり → 例題 → よくある誤解」の順に読めて、最後にその項目の練習問題を解けます。`) : "<h1>数学ずかん（項目別）</h1>";
  app.innerHTML = head + `<section class="panel mb-sum"><div class="row between"><b>正解した練習問題</b><span class="num">${tot.ok} / ${tot.n}問</span></div><div class="cb-cbar"><i style="width:${tot.n ? Math.round(tot.ok / tot.n * 100) : 0}%"></i></div>
    <div class="ex-chips mb-filter"><button type="button" class="chipbtn" data-mbf="" aria-pressed="true">すべて</button><button type="button" class="chipbtn" data-mbf="3" aria-pressed="false">重要度★★★だけ</button><button type="button" class="chipbtn" data-mbf="todo" aria-pressed="false">まだ解いていない項目</button></div>
    <p class="small muted">全部を1ページで開け閉めしたいときは <button type="button" class="linkbtn" data-go="#math">数学ずかん（まとめて表示）</button></p></section>` +
    GROUPS.concat([["etc", "そのほか", "", list.filter(m => !GROUPS.some(g => g[3].includes(m[0]))).map(m => m[0])]]).filter(g => g[3].some(id => list.some(m => m[0] === id))).map(g => `<section class="panel mb-group" data-g="${g[0]}"><h2 class="h3">${H(g[1])}</h2>${g[2] ? `<p class="small muted">${H(g[2])}</p>` : ""}<ol class="mb-list">${g[3].map(id => list.find(m => m[0] === id)).filter(Boolean).map(m => {
      const s = stat(m[0]), imp = impOf(m[0]), no = list.indexOf(m) + 1;
      return `<li data-imp="${imp}" data-todo="${s.tried ? 0 : 1}"><button type="button" class="mb-item" data-mb="${m[0]}"><span class="mz-no">${no}</span><span class="mb-t"><b>${H(short(m[1]))}</b><small>${H(m[2][0][0])}</small></span><span class="mb-meta">${stars(imp)}<small>${s.ok}/${s.n}問</small></span></button></li>`;
    }).join("")}</ol></section>`).join("");
  app.querySelectorAll("[data-mb]").forEach(b => b.onclick = () => go("#mathbook-" + b.dataset.mb));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  app.querySelectorAll("[data-mbf]").forEach(b => b.onclick = () => {
    const f = b.dataset.mbf;
    app.querySelectorAll("[data-mbf]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    app.querySelectorAll(".mb-list li").forEach(li => { li.hidden = f === "3" ? li.dataset.imp !== "3" : f === "todo" ? li.dataset.todo !== "1" : false; });
    app.querySelectorAll(".mb-group").forEach(g => { g.hidden = ![...g.querySelectorAll("li")].some(li => !li.hidden); });
  });
};

/* ---------- 1項目のページ ---------- */
const wordsOf = text => { const W = QM().MATHW, out = []; Object.keys(W).sort((a, b) => b.length - a.length).forEach(k => { if(text.includes(k) && !out.some(o => o.includes(k))) out.push(k); }); return out.slice(0, 12).map(k => [k, W[k][0], W[k][1]]); };
ROUTES["mathbook-topic"] = function(){
  const app = document.getElementById("app");
  const id = location.hash.slice("#mathbook-".length);
  const list = ordered(), k = list.findIndex(m => m[0] === id);
  if(k < 0){ go("#mathbook"); return; }
  const [, title, rules, where, ex, fig] = list[k];
  const g = groupOf(id), s = stat(id), imp = impOf(id), miss = QM().MZMISS[id];
  const prev = list[k - 1], next = list[k + 1];
  const figs = [].concat(fig || []).filter(f => FIGS()[f]).map(f => `<div class="mz-figbox">${FIGS()[f]}</div>`).join("");
  const words = wordsOf([title, ...rules.flat(), where, ex.q, ...ex.steps].join(" "));
  const sec = (cls, lab, body) => `<div class="qg-sec ${cls}"><b>${lab}</b><div>${body}</div></div>`;
  app.innerHTML = (typeof pageHead === "function" ? pageHead(title, `数学ずかん ${k + 1} / ${list.length}　｜　${g[1]}`) : `<h1>${H(title)}</h1>`) +
  `<section class="panel mb-top"><div class="qg-badges"><span class="qg-b">重要度 ${stars(imp)}<small>${IMPTXT[imp]}</small></span><span class="qg-b">練習問題 <b>${s.n}</b>問</span><span class="qg-b">正解 <b>${s.ok}</b>問</span></div>
    <div class="row mb-nav"><button type="button" class="btn" data-go="#mathbook">← 項目の一覧</button>${prev ? `<button type="button" class="btn" data-mb="${prev[0]}">‹ ${H(short(prev[1]))}</button>` : ""}${next ? `<button type="button" class="btn" data-mb="${next[0]}">${H(short(next[1]))} ›</button>` : ""}</div></section>
  <section class="panel">
    ${sec("qg-1", "① 一言でいうと", H(rules[0][0]))}
    ${sec("qg-2", "② 具体例", H(rules[0][1] || ex.q))}
    ${sec("qg-3", "③ なぜ重要？", `基本情報では、${H(String(where).replace(/。$/, ""))} などで使います。`)}
  </section>
  ${figs ? `<section class="panel"><h2 class="h3">図で見る</h2>${figs}</section>` : ""}
  <section class="panel"><h2 class="h3">きまり・公式（${rules.length}）</h2><ol class="mb-rules">${rules.map(([a, b]) => `<li><b>${H(a)}</b>${b ? `<span>${H(b)}</span>` : ""}</li>`).join("")}</ol></section>
  <section class="panel mz-ex"><h2 class="h3">例題</h2><p>${H(ex.q)}</p><ol>${ex.steps.map(x => `<li>${H(x)}</li>`).join("")}</ol><p>答え：<b>${H(ex.a)}</b></p></section>
  <section class="panel">
    ${miss ? sec("qg-miss", "よくある誤解", H(miss)) : ""}
    ${sec("qg-pt", "試験で問われやすいポイント", `<ul><li>重要度${"★".repeat(imp)}（${IMPTXT[imp]}）・分類：${H(g[1])}</li><li>${H(where)}</li>${rules[1] ? `<li>${H(rules[1][0])}${rules[1][1] ? `（${H(rules[1][1])}）` : ""}</li>` : ""}</ul>`)}
  </section>
  ${words.length ? `<section class="panel"><div class="qg-tblwrap" data-noyomi><table class="qg-tbl"><caption>この項目に出てくる言葉</caption><thead><tr><th>言葉・読み</th><th>意味</th></tr></thead><tbody>${words.map(([w, r, m]) => `<tr><th scope="row">${H(w)}<div class="qg-read">${H(r)}</div></th><td>${H(m)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  <section class="panel"><h2 class="h3">✏️ 練習問題</h2><p class="small muted">この項目の${s.n}問から10問ずつ出します。答えると、問題ごとに3ステップ解説が出ます。</p>${window.MATH_DRILL_BTN ? window.MATH_DRILL_BTN(id) : ""}</section>
  <section class="panel"><div class="row mb-nav">${prev ? `<button type="button" class="btn" data-mb="${prev[0]}">‹ 前：${H(short(prev[1]))}</button>` : ""}${next ? `<button type="button" class="btn primary" data-mb="${next[0]}">次：${H(short(next[1]))} ›</button>` : `<button type="button" class="btn primary" data-go="#mathbook">一覧へ戻る</button>`}</div></section>`;
  app.querySelectorAll("[data-mb]").forEach(b => b.onclick = () => go("#mathbook-" + b.dataset.mb));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  window.scrollTo(0, 0);
};
window.MATHBOOK_OPEN = id => go(id ? "#mathbook-" + id : "#mathbook");

/* まとめ表示の数学ずかんの各項目に「この項目のページ」ボタン、ページの上に一覧への入口 */
if(window.MATH_DRILL_BTN){
  const baseBtn = window.MATH_DRILL_BTN;
  window.MATH_DRILL_BTN = id => baseBtn(id) + (location.hash.startsWith("#mathbook-") ? "" : `<button type="button" class="btn wide mb-open" data-mbopen="${id}">📄 この項目だけのページで見る</button>`);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-mbopen]"); if(!b) return; ev.preventDefault(); const d = b.closest("dialog"); if(d) d.close(); go("#mathbook-" + b.dataset.mbopen); });
if(typeof ROUTES.math === "function"){
  const base = ROUTES.math;
  ROUTES.math = function(...a){
    const r = base.apply(this, a);
    const app = document.getElementById("app"), toc = app && app.querySelector(".mz-toc");
    if(toc && !app.querySelector(".mb-link")){
      const p = document.createElement("div"); p.className = "mb-link";
      p.innerHTML = `<button type="button" class="btn primary wide" data-go2="#mathbook">📚 項目別のページ（分類ごとの一覧）で見る</button>`;
      p.querySelector("button").onclick = () => go("#mathbook");
      toc.before(p);
    }
    return r;
  };
}
/* ホームのメニュー */
if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#mathbook")){
  const k = MENU.findIndex(m => m.go === "#math");
  MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#mathbook", icon:"📚", title:"数学ずかん（項目別）", color:"#1e40af", sub:() => `${MZ().length}項目を1つずつのページで・分類別の一覧`});
  const m = MENU.find(x => x.go === "#math"); if(m) m.sub = () => `${MZ().length}項目を1ページで開け閉め・練習${(window.MATH_DRILL || []).length}問`;
}

const css = document.createElement("style");
css.textContent = `
.mb-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}
.mb-item{width:100%;display:flex;gap:10px;align-items:center;text-align:left;padding:10px;border:1px solid var(--line,#dde2ea);border-radius:12px;background:var(--card,#fff);color:inherit;font:inherit;cursor:pointer}
.mb-item:hover{border-color:#3b82f6}
.mb-t{flex:1;display:flex;flex-direction:column;min-width:0}
.mb-t small{opacity:.7;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mb-meta{display:flex;flex-direction:column;align-items:flex-end;font-size:12px;white-space:nowrap}
.mb-nav{flex-wrap:wrap;gap:6px;margin-top:8px}
.mb-rules{padding-left:1.4em;display:grid;gap:6px}
.mb-rules li span{display:block;font-size:13px;opacity:.8}
.mb-link{margin:8px 0}
.mb-open{margin-top:6px}
.linkbtn{background:none;border:0;color:#2563eb;text-decoration:underline;padding:0;font:inherit;cursor:pointer}
`;
document.head.appendChild(css);
})();
