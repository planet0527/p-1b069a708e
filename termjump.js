/* 問題から用語の解説へ、いつでも飛べるようにする
   ・答える前：問題文の用語に下線（答えにつながる用語は除く）→ タップで解説
   ・答えた後：「この問題の用語」に、問題文・4つの選択肢・解説に出てきた用語をすべて並べる
   ・解説は画面の上に重ねて開くので、閉じれば同じ問題に戻れる
   どの画面の4択でも（問題演習・模擬試験・ボス戦・レッスン・総まとめなど）働くように quiz() を包む。 */
(() => {
if(typeof quiz !== "function" || typeof TERMS === "undefined") return;
const e = s => (typeof esc === "function" ? esc(String(s ?? "")) : String(s ?? ""));
/* 総まとめの新しいテーマで出てくる略語（略語ずかんになければ足す） */
if(typeof GLOSS !== "undefined") Object.entries({
  "PUE":["Power Usage Effectiveness","データセンターの電力効率（全体の電力 ÷ IT機器の電力）"], "NPS":["Net Promoter Score","顧客推奨度（推奨者の割合 − 批判者の割合）"],
  "TBW":["TeraBytes Written","SSDに書き込める総量（書込み寿命）"], "Base64":["Base64","3バイトを英数字と記号の4文字に置き換える表現の変換（暗号ではない）"],
  "RFM":["Recency・Frequency・Monetary","最近いつ・何回・いくら買ったかで顧客を分ける分析"], "RACI":["Responsible・Accountable・Consulted・Informed","実行責任・説明責任・相談・報告先を表にしたもの"],
  "CPA":["Cost Per Acquisition","成約1件あたりの広告費"], "CVR":["ConVersion Rate","成約率（成約数 ÷ クリック数）"], "CTR":["Click Through Rate","クリック率（クリック数 ÷ 表示回数）"],
  "TTL":["Time To Live","パケットの生存時間。ルータを通るたびに1減り、0で捨てられる"], "SJF":["Shortest Job First","処理時間の短いジョブから実行する方式"], "FCFS":["First Come First Served","到着順に実行する方式"],
  "MX":["Mail eXchanger","そのドメインのメールを受け取るサーバを示すDNSレコード"], "CNAME":["Canonical NAME","別名から本当の名前を示すDNSレコード"],
  "VRIO":["Value・Rarity・Imitability・Organization","経営資源の強みを4つの観点で評価する分析"], "PEST":["Politics・Economy・Society・Technology","政治・経済・社会・技術の外部環境の分析"]
}).forEach(([k, v]) => { if(!GLOSS[k]) GLOSS[k] = v; });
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
  TERMS.forEach(t => (t.fig && Array.isArray(t.fig.items) ? t.fig.items : []).forEach(row => { const n = Array.isArray(row) ? row[0] : row; if(typeof n === "string" && n.length <= 24 && !/[.\/:@]/.test(n)) add(n, {kind:"t", t}); }));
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
    body = `<h3>${e(t.t)}</h3>${t.y ? `<p class="small muted">${e(t.y)}${window.QG_YREAD ? QG_YREAD(t.y) : ""}</p>` : ""}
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
/* ---------- 用語ずかんにない言葉の解説（仕分けゲームなどの「調べる」用） ----------
   用語ずかん・略語ずかん・まぎらわしい用語の組・なぜ生まれた？辞典 で見つからないときに、次の順で説明を探す：
   ① 問題演習の「選択肢ごとの説明」 ② 公式ずかん（式と、なぜそうなるか） ③ 要点まとめノート ④ その言葉が答えになる問題演習の問題文 */
let XTRA = null;
function buildExtra(){
  if(XTRA) return XTRA; XTRA = new Map();
  const put = (n, v) => { n = String(n || "").trim(); if(n && !XTRA.has(n)) XTRA.set(n, v); };
  try{ Object.entries(window.TERM_EXTRA_DEF || {}).forEach(([k, v]) => put(k, {h:"用語の解説", d:v})); }catch(e){}
  try{ if(typeof WHY !== "undefined") Object.values(WHY).forEach(o => Object.entries(o || {}).forEach(([k, v]) => { if(typeof v === "string" && k.length <= 30 && !/考えたとき|と混同|取り違|正しい式|誤り/.test(v)) put(k, {h:"選択肢の説明（問題演習より）", d:v}); })); }catch(e){}
  try{ (typeof FORMULAS_REF !== "undefined" ? FORMULAS_REF : []).forEach(f => put(f.name, {h:"公式ずかん", d:`${String(f.expr || "").replace(/<[^>]+>/g, "")}${f.why ? "\n" + f.why : ""}`, go:"#formula"})); }catch(e){}
  try{ (window.NOTE_DATA || []).forEach(n => n.pts.forEach(([h, t]) => put(h, {h:`要点まとめノート（${n.title}）`, d:t, go:"#notes"}))); }catch(e){}
  try{ if(typeof QBANK !== "undefined") QBANK.forEach(q => { if(q && q.opts && typeof q.a === "number" && q.q && q.q.length <= 140 && !/^【/.test(q.q)) put(q.opts[q.a], {h:"この言葉が答えになる問題（問題演習より）", d:q.q + (q.exp ? "\n" + plain(q.exp).slice(0, 160) : "")}); }); }catch(e){}
  return XTRA;
}
const resolve = name => { build(); return IDX.get(name) || EXACT.get(name) || NK.get(nk(name)) || null; };
window.TERM_HAS = name => !!resolve(name) || buildExtra().has(String(name || "").trim());
function openExtra(name){
  const x = buildExtra().get(String(name).trim()); if(!x) return false;
  const d = document.createElement("dialog"); d.className = "tj-dlg";
  d.innerHTML = `<div class="tj-in"><h3>${e(name)}</h3><p class="small muted">${e(x.h)}</p>${String(x.d).split("\n").map(t => `<p class="tj-d">${e(t)}</p>`).join("")}
    <div class="row tj-acts">${x.go ? `<button type="button" class="btn" data-xgo>${x.go === "#formula" ? "公式ずかんで開く" : "要点まとめノートで開く"}</button>` : ""}</div>
    <button type="button" class="btn primary wide" data-close>もどる</button></div>`;
  document.body.appendChild(d);
  const close = () => { d.close(); d.remove(); };
  d.querySelector("[data-close]").onclick = close;
  d.addEventListener("click", ev => { if(ev.target === d) close(); });
  d.addEventListener("cancel", ev => { ev.preventDefault(); close(); });
  d.querySelector("[data-xgo]")?.addEventListener("click", () => { close(); go(x.go); });
  try { d.showModal(); } catch(err){ d.setAttribute("open", ""); }
  return true;
}
window.TERM_PEEK = name => { build(); const r = IDX.get(name) || (TERMS.find(t => t.t === name) ? {kind:"t", t:TERMS.find(t => t.t === name)} : null); if(r) open(r); };

/* 「くわしく」から開く（beginner.js の小さな説明にも付ける） */
document.addEventListener("click", ev => {
  const b = ev.target.closest?.("[data-tj]"); if(!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const r = resolve(b.dataset.tj); if(r) open(r); else openExtra(b.dataset.tj);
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
/* ---------- 読む画面の文にも下線（レッスン・要点ノート・総まとめ・公式・ガイド・解説など、どの画面でも） ----------
   1つの段落で同じ用語は1回、多くても8個まで。まだ答えていない問題のまわりと、問題文・選択肢・表の問題には付けない。 */
const READ_SEL = "p, li, dd, td, th, .fm-expr, .fb, .exp, .g2-exp, .missed > div, .cb-step, .tj-k";
const READ_SKIP = ".q, .opts, .opt, button, a, input, select, textarea, label, .tj-row, .tj-bar, .tj-dlg, .pagehead, header, nav, .game-q, .game-btns, .g2-setup, .cb-tablewrap, .tlink, .abbr, .no-tj, .bottomnav, .tabbar, summary, h1, h2, h3, h4";
function linkRead(el, selfName){
  if(!el || el.dataset.tjr) return; el.dataset.tjr = "1";
  build();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode:n => !n.nodeValue.trim() || n.parentElement.closest(READ_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  const used = new Set([...el.querySelectorAll(".tlink")].map(b => { const r = IDX.get(b.dataset.tj || b.textContent); return r ? refKey(r) : ""; }));
  let cnt = used.size;
  for(const node of nodes){
    if(cnt >= 8) break;
    const text = node.nodeValue; RE.lastIndex = 0; let m, last = 0, changed = false; const frag = document.createDocumentFragment();
    while((m = RE.exec(text)) && cnt < 8){
      const r = IDX.get(m[0]); if(!r || used.has(refKey(r)) || (selfName && (refName(r) === selfName || m[0] === selfName))) continue;
      used.add(refKey(r)); changed = true; cnt++;
      frag.append(text.slice(last, m.index));
      const b = document.createElement("button"); b.type = "button"; b.className = "tlink"; b.textContent = m[0]; b.dataset.tj = m[0];
      frag.append(b); last = m.index + m[0].length;
    }
    if(changed){ frag.append(text.slice(last)); node.replaceWith(frag); }
  }
}
window.TERM_LINK = linkRead;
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
const optsIn = scope => [...scope.querySelectorAll(".opt")].map(b => b.textContent.replace(/^[アイウエ]/, ""));
/* 問題の上に「用語」ボタン：答える前は問題文・表の用語（答えのヒントになるものは除く）、答えたあとは全部 */
function termsIn(scope){
  const seen = new Set(), out = [];
  scope.querySelectorAll(".tlink, .tj-row .chipbtn").forEach(b => { const n = b.dataset.tj || b.textContent; if(n && !seen.has(n)){ seen.add(n); out.push(n); } });
  return out;
}
function barFor(qEl, scope){
  let bar = qEl.previousElementSibling;
  if(!bar || !bar.classList.contains("tj-bar")){
    bar = document.createElement("div"); bar.className = "tj-bar";
    bar.innerHTML = `<button type="button" class="tj-open"><span aria-hidden="true">📖</span> 用語 <b class="num"></b></button>`;
    qEl.before(bar);
    bar.querySelector(".tj-open").onclick = () => listDialog(termsIn(scope), !!scope.querySelector(".tj-row"));
  }
  const n = termsIn(scope).length, nb = bar.querySelector("b"); if(bar.hidden !== !n) bar.hidden = !n; if(nb.textContent !== String(n)) nb.textContent = n;
}
function listDialog(names, after){
  const d = document.createElement("dialog"); d.className = "tj-dlg";
  d.innerHTML = `<div class="tj-in"><h3>この問題の用語</h3><p class="small muted">${after ? "問題文・選択肢・解説に出てきた用語です。" : "問題文と表に出てくる用語です。答えのヒントになる用語は、答えたあとに増えます。"}タップすると解説が開き、閉じるとこの問題にもどります。</p>
    <div class="tj-chips tj-list">${names.map(n => `<button type="button" class="chipbtn" data-tj="${e(n)}">${e(n)}</button>`).join("")}</div>
    <button type="button" class="btn primary wide" data-close>問題にもどる</button></div>`;
  document.body.appendChild(d);
  const close = () => { d.close(); d.remove(); };
  d.querySelector("[data-close]").onclick = close;
  d.addEventListener("click", ev => { if(ev.target === d) close(); if(ev.target.closest?.("[data-tj]")) setTimeout(close, 0); });
  d.addEventListener("cancel", ev => { ev.preventDefault(); close(); });
  try { d.showModal(); } catch(x){ d.setAttribute("open", ""); }
}
if(app && typeof MutationObserver !== "undefined"){
  let busy = false;
  new MutationObserver(() => {
    if(busy) return; busy = true;
    try{
      app.querySelectorAll(".q:not([data-tj])").forEach(qEl => {
        const scope = qEl.closest(".panel, .quiz, section") || qEl.parentElement;
        try{ linkStem(qEl, optsIn(scope)); }catch(x){}
      });
      /* 読み取り問題の表の中の用語にも下線 */
      app.querySelectorAll(".cb-tablewrap:not([data-tj])").forEach(tb => {
        const scope = tb.closest(".panel, .quiz, section") || tb.parentElement;
        try{ linkStem(tb, optsIn(scope)); }catch(x){}
      });
      if(!(S.ui && S.ui.cfg && S.ui.cfg.tap === "off")) app.querySelectorAll(".q").forEach(qEl => { const scope = qEl.closest(".panel, .quiz, section") || qEl.parentElement; try{ barFor(qEl, scope); }catch(x){} });
    } finally { busy = false; }
    scheduleRead();
  }).observe(app, {childList:true, subtree:true});
  /* 読む画面の文：少しずつ（画面が固まらないように）処理する */
  let readT = null;
  let BOXES = [];
  const unanswered = el => BOXES.some(bx => bx.contains(el));
  function scheduleRead(){
    if(readT || (S.ui && S.ui.cfg && S.ui.cfg.tap === "off")) return;
    readT = setTimeout(function step(){
      readT = null;
      BOXES = [...new Set([...app.querySelectorAll(".opt:not(:disabled), .game-btns button:not(:disabled)")].map(o => (o.closest(".opts, .game-btns") || o).parentElement))];
      const hTitle = (app.querySelector(".pagehead h1, .pagehead h2")?.textContent || "").trim();
      const L = [...app.querySelectorAll(READ_SEL)].filter(el => !el.dataset.tjr && !el.closest(READ_SKIP) && !el.querySelector(READ_SEL) && !unanswered(el)).slice(0, 60);
      L.forEach(el => { try{ const self = (el.closest("[data-term], .tcard, .term-card, .mz-card, .cb-topic")?.querySelector("h3, b")?.textContent || hTitle).trim(); linkRead(el, self); }catch(x){} });
      if(L.length === 60) readT = setTimeout(step, 30);
    }, 60);
  }
  scheduleRead();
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
