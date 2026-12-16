/* 問題から用語の解説へ、いつでも飛べるようにする
   ・答える前：問題文の用語に下線（答えにつながる用語は除く）→ タップで解説
   ・答えた後：「この問題の用語」に、問題文・4つの選択肢・解説に出てきた用語をすべて並べる
   ・解説は画面の上に重ねて開くので、閉じれば同じ問題に戻れる
   どの画面の4択でも（問題演習・模擬試験・ボス戦・レッスン・総まとめなど）働くように quiz() を包む。 */
(() => {
if(typeof quiz !== "function" || typeof TERMS === "undefined") return;
const e = s => (typeof esc === "function" ? esc(String(s ?? "")) : String(s ?? ""));
const plain = h => String(h ?? "").replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/* ---------- 用語の索引（用語ずかん＋略語＋なぜ生まれた？辞典） ---------- */
let IDX = null, RE = null;
const EXACT = new Map();
/* 表記ゆれをそろえた鍵：全角半角・大小文字・長音・中黒・空白・「方式」「法」などの違いを無視する */
const nk = x => String(x).normalize("NFKC").toLowerCase().replace(/（[^）]*）|\([^)]*\)/g, "").replace(/ディジタル/g, "デジタル").replace(/ディバイド/g, "デバイド").replace(/セッション/g, "セション").replace(/[ー\-・\s　]/g, "").replace(/(方式|方法|法|型)$/, "").trim();
const NK = new Map();   // 2文字の用語（継承・射影など）は、選択肢がその用語そのもののときだけ使う
function build(){
  if(IDX) return;
  IDX = new Map();
  const add = (name, ref) => { name = String(name).trim(); if(/^[\d.,\s/%−\-+＋×÷]+$/.test(name)) return; if(name && !EXACT.has(name)) EXACT.set(name, ref); if(name && nk(name) && !NK.has(nk(name))) NK.set(nk(name), ref); if(!name || IDX.has(name)) return; if(/^[\x20-\x7E]+$/.test(name) ? name.length < 2 : name.length < 3) return; if(/^[0-9]+$/.test(name)) return; IDX.set(name, ref); };
  const parts = n => [n, ...n.split(/[・（）()／/、]|と(?=[^\s])/)];
  TERMS.forEach(t => parts(t.t).forEach(n => add(n, {kind:"t", t})));
  TERMS.forEach(t => (t.fig && Array.isArray(t.fig.items) ? t.fig.items : []).forEach(row => { const n = Array.isArray(row) ? row[0] : row; if(typeof n === "string" && n.length <= 24) add(n, {kind:"t", t}); }));
  /* 区別グループの用語（フールプルーフ、ホットスタンバイなど）：説明と、同じグループの比較表を出す */
  if(typeof DIFF_GROUPS !== "undefined") DIFF_GROUPS.forEach(g => g.items.forEach(([n, d]) => { const ref = {kind:"d", n, d, g}; add(n, ref); add(n.replace(/（[^）]*）/g, "").trim(), ref); (n.match(/（([^）]+)）/) || [])[1] && add(n.match(/（([^）]+)）/)[1], ref); }));
  if(typeof GLOSS !== "undefined") Object.keys(GLOSS).forEach(k => add(k, TERMS.find(t => t.t === k || t.t.startsWith(k + "（") || t.t.startsWith(k + "(")) ? {kind:"t", t:TERMS.find(t => t.t === k || t.t.startsWith(k + "（") || t.t.startsWith(k + "("))} : {kind:"g", k}));
  if(typeof ORIGINS !== "undefined") Object.keys(ORIGINS).forEach(n => parts(n).forEach(x => add(x, {kind:"w", n})));
  /* 別の名前の項目に入っている用語（解説はその項目で開く） */
  const ALIAS = {"rootkit":"バックドアとルートキット", "ルートキット":"バックドアとルートキット", "移植性":"品質特性（使用性・移植性など）", "使用性":"品質特性（使用性・移植性など）",
    "機会・動機・正当化":"不正のトライアングル", "調達マネジメント":"プロジェクトの知識エリア（スコープ・スケジュール・調達など）", "スコープマネジメント":"プロジェクトの知識エリア（スコープ・スケジュール・調達など）",
    "FAQ":"サービスデスクとエスカレーション", "エスカレーション":"サービスデスクとエスカレーション", "ホットアイル・コールドアイル":"ファシリティの対策（サージ防護・免震）", "スプリント":"スクラムの用語（スプリント・プロダクトバックログ・レトロスペクティブ）"};
  Object.entries(ALIAS).forEach(([a, n]) => { const t = TERMS.find(x => x.t === n); if(t) add(a, {kind:"t", t}); });
  const keys = [...IDX.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  RE = new RegExp(keys.map(k => /^[\x20-\x7E\\]+$/.test(k) ? `(?<![A-Za-z0-9])${k}(?![A-Za-z0-9])` : k).join("|"), "g");
}
const refKey = r => r.kind === "t" ? "t:" + r.t.t : r.kind === "g" ? "g:" + r.k : r.kind === "d" ? "d:" + r.n : "w:" + r.n;
const refName = r => r.kind === "t" ? r.t.t : r.kind === "g" ? r.k : r.n;
const whyOf = n => typeof ORIGINS !== "undefined" && window.WHY_PEEK ? Object.keys(ORIGINS).find(k => k === n || k.split(/[・（）()／/、]|と(?=[^\s])/).includes(n)) : null;
function findAll(text, exactList){
  build(); const out = new Map(); RE.lastIndex = 0; let m;
  (exactList || []).forEach(o => { const k = plain(o).trim(), c = k.replace(/（[^）]*）/g, "").trim(); const r = EXACT.get(k) || EXACT.get(c) || NK.get(nk(k)); if(r && !out.has(refKey(r))) out.set(refKey(r), {name:EXACT.get(k) ? k : c, r}); });
  const s = plain(text);
  while((m = RE.exec(s))){ const r = IDX.get(m[0]); if(r && !out.has(refKey(r))) out.set(refKey(r), {name:m[0], r}); }
  return [...out.values()];
}
window.TERM_FIND = findAll;

/* ---------- 解説のカード（画面の上に重ねる） ---------- */
function figHTML(t){
  const f = t.fig; if(!f || !Array.isArray(f.items)) return "";
  return `<table class="tj-fig">${f.items.map(row => `<tr>${(Array.isArray(row) ? row : [row]).map((c, i) => i ? `<td>${e(c)}</td>` : `<th>${e(c)}</th>`).join("")}</tr>`).join("")}</table>`;
}
function open(ref){
  if(ref.kind === "w" && window.WHY_PEEK){ WHY_PEEK(ref.n); return; }
  const d = document.createElement("dialog");
  d.className = "tj-dlg";
  let body = "";
  if(ref.kind === "t"){
    const t = ref.t, hasWhy = whyOf(t.t);
    body = `<h3>${e(t.t)}</h3>${t.y ? `<p class="small muted">${e(t.y)}</p>` : ""}
      <p class="tj-d">${e(t.d)}</p>${figHTML(t)}
      ${t.k ? `<p class="tj-k"><b>覚え方</b>${e(t.k)}</p>` : ""}${t.easy ? `<p class="tj-k"><b>たとえると</b>${e(t.easy)}</p>` : ""}${t.ex ? `<p class="small"><b>例</b> ${e(t.ex)}</p>` : ""}
      ${typeof lvHTML === "function" ? lvHTML("t:" + t.t, true) : ""}
      <div class="row tj-acts">${hasWhy ? `<button type="button" class="btn" data-whyn="${e(hasWhy)}">なぜ生まれた？</button>` : ""}<button type="button" class="btn" data-zukan>用語ずかんで開く</button></div>`;
  } else if(ref.kind === "d"){
    const w = whyOf(ref.n) || whyOf(ref.n.replace(/（[^）]*）/g, "").trim());
    body = `<h3>${e(ref.n)}</h3><p class="tj-d">${e(ref.d)}</p>
      <p class="small muted">「${e(ref.g.label)}」の仲間と比べると：</p>
      <table class="tj-fig">${ref.g.items.map(([n, d]) => `<tr class="${n === ref.n ? "me" : ""}"><th>${e(n)}</th><td>${e(d)}</td></tr>`).join("")}</table>
      <div class="row tj-acts">${w ? `<button type="button" class="btn" data-whyn="${e(w)}">なぜ生まれた？</button>` : ""}</div>`;
  } else {
    const [en, ja] = GLOSS[ref.k] || ["", ""];
    body = `<h3>${e(ref.k)}</h3><p class="small muted">${e(en)}</p><p class="tj-d">${e(ja)}</p><div class="row tj-acts"><button type="button" class="btn" data-gloss>略語ずかんで開く</button></div>`;
  }
  d.innerHTML = `<div class="tj-in">${body}<button type="button" class="btn primary wide" data-close>問題にもどる</button></div>`;
  document.body.appendChild(d);
  const close = () => { d.close(); d.remove(); };
  d.querySelector("[data-close]").onclick = close;
  d.addEventListener("click", ev => { if(ev.target === d) close(); });
  d.addEventListener("cancel", ev => { ev.preventDefault(); close(); });
  d.querySelector("[data-whyn]")?.addEventListener("click", ev => { const n = ev.currentTarget.dataset.whyn; close(); WHY_PEEK(n); });
  d.querySelector("[data-zukan]")?.addEventListener("click", () => { close(); if(typeof TM !== "undefined"){ TM.q = ref.t.t; TM.cat = "all"; TM.mode = "all"; } go("#terms"); });
  d.querySelector("[data-gloss]")?.addEventListener("click", () => { close(); go("#glossary"); });
  try { d.showModal(); } catch(x){ d.setAttribute("open", ""); }
}
window.TERM_PEEK = name => { build(); const r = IDX.get(name) || (TERMS.find(t => t.t === name) ? {kind:"t", t:TERMS.find(t => t.t === name)} : null); if(r) open(r); };

/* 「くわしく」から開く（beginner.js の小さな説明にも付ける） */
document.addEventListener("click", ev => {
  const b = ev.target.closest?.("[data-tj]"); if(!b) return;
  ev.preventDefault(); ev.stopPropagation();
  build(); const r = IDX.get(b.dataset.tj) || EXACT.get(b.dataset.tj) || NK.get(nk(b.dataset.tj)); if(r) open(r);
}, true);

/* ---------- 問題文の用語に下線を付ける（どの画面の問題にも使う） ----------
   答えにつながる用語（選択肢に入っている・説明の中に選択肢の言葉が出る）は付けない */
function linkStem(qEl, optsTexts){
  if(!qEl || qEl.dataset.tj === "1" || (S.ui && S.ui.cfg && S.ui.cfg.tap === "off")) return;
  qEl.dataset.tj = "1";
  build();
  const po = optsTexts.map(plain).map(x => x.trim()).filter(Boolean);
  const safe = r => { const n = refName(r), desc = r.kind === "t" ? r.t.d + (r.t.y || "") : r.kind === "d" ? r.d : ""; return !po.some(o => o.includes(n) || n.includes(o) || (o.length >= 2 && desc.includes(o))); };
  const walker = document.createTreeWalker(qEl, NodeFilter.SHOW_TEXT, {acceptNode:n => n.parentElement.closest(".abbr, .tlink, button") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  const used = new Set([...qEl.querySelectorAll(".tlink")].map(b => { const r = IDX.get(b.dataset.term || b.dataset.tj || b.textContent); return r ? refKey(r) : ""; }));
  nodes.forEach(node => {
    const text = node.nodeValue; RE.lastIndex = 0; let m, last = 0, changed = false; const frag = document.createDocumentFragment();
    while((m = RE.exec(text))){
      const r = IDX.get(m[0]); if(!r || used.has(refKey(r)) || !safe(r)) continue;
      used.add(refKey(r)); changed = true;
      frag.append(text.slice(last, m.index));
      const b = document.createElement("button"); b.type = "button"; b.className = "tlink"; b.textContent = m[0]; b.dataset.tj = m[0];
      frag.append(b); last = m.index + m[0].length;
    }
    if(changed){ frag.append(text.slice(last)); node.replaceWith(frag); }
  });
}
/* 答えた後に並べる「この問題の用語」 */
function chipsHTML(texts, right, opts){
  const found = findAll(texts.join("\n"), opts);
  if(!found.length) return "";
  right = plain(right);
  found.sort((a, b) => (refName(b.r) === right || b.name === right) - (refName(a.r) === right || a.name === right));
  return `<div class="tj-row"><span class="small muted">この問題の用語（タップで解説）</span><div class="tj-chips">${found.slice(0, 14).map(x => `<button type="button" class="chipbtn" data-tj="${e(x.name)}">${x.r.kind === "w" ? "なぜ？ " : ""}${e(x.name)}</button>`).join("")}</div></div>`;
}
window.TERM_CHIPS = chipsHTML;
let BYQ = null;
const qObj = qHTML => { if(!BYQ){ BYQ = new Map(); if(typeof QBANK !== "undefined") QBANK.forEach(x => BYQ.set(x.q, x)); } return BYQ.get(plain(qHTML).trim()) || null; };

/* ---------- 4択を包む ---------- */
const baseQuiz = quiz;
quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
  const wrapped = (ok, i) => {
    const extra = onAnswer ? onAnswer(ok, i) || "" : "";
    try{
      const q = qObj(qHTML);
      return extra + chipsHTML([qHTML, ...opts, expHTML || "", ...(q && q.why ? Object.values(q.why) : [])], opts[ans], opts);
    }catch(x){ return extra; }
  };
  const box = baseQuiz(qHTML, opts, ans, wrapped, expHTML, prev);
  try{ linkStem(box.querySelector(".q"), opts); }catch(x){}
  return box;
};

/* ---------- 4択以外で出る問題（模擬試験など）にも ---------- */
const app = document.getElementById("app");
if(app && typeof MutationObserver !== "undefined"){
  new MutationObserver(() => {
    app.querySelectorAll(".q:not([data-tj])").forEach(qEl => {
      const scope = qEl.closest(".panel, .quiz, section") || qEl.parentElement;
      try{ linkStem(qEl, [...scope.querySelectorAll(".opt")].map(b => b.textContent.replace(/^[アイウエ]/, ""))); }catch(x){}
    });
  }).observe(app, {childList:true, subtree:true});
}
/* 模擬試験の結果：間違えた問題ごとに用語を並べる */
if(typeof ROUTES !== "undefined"){
  ["mock", "mock-result"].forEach(k => {
    const base = ROUTES[k]; if(typeof base !== "function") return;
    ROUTES[k] = function(...a){
      const r = base.apply(this, a);
      try{
        const L = S.mockLast, box = app.querySelector(".missed");
        if(L && box){
          const wrong = L.list.map((q, i) => ({q, a:L.ans[i]})).filter(x => x.a !== x.q.a);
          [...box.children].forEach((el, i) => { const x = wrong[i]; if(!x || el.querySelector(".tj-row")) return; el.insertAdjacentHTML("beforeend", chipsHTML([x.q.q, ...x.q.opts, x.q.exp || "", ...(x.q.why ? Object.values(x.q.why) : [])], x.q.opts[x.q.a], x.q.opts)); });
        }
      }catch(x){}
      return r;
    };
  });
}
})();
