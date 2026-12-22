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

const EXAMKW = {"pow": "2の\\d+乗|\\d+ビットで表せる|何種類|色を区別|IPアドレス.*(台|個)|ホスト(部|数)|台のホスト|接続できる(台|ホスト)", "log": "2分探索|二分探索|比較回数|log", "info": "何ビット|ビット数|ビットで表|ビット必要|情報量", "seq": "毎月 ?[0-9]+倍|毎日 ?[0-9]+Mバイトずつ|1件ずつ多く|等差|等比|総和|数列|第[0-9]+項", "func": "f\\(|関数.*(値|戻り値|返す)", "recur": "再帰|漸化|階乗|f\\(n", "mod": "余り|mod|切り上げ|切り捨て|セクタ|ブロック単位|何台必要|チェックディジット|割り切れ|ハッシュ値.*(番地|位置|格納)", "ratio": "[0-9]+ ?[%％]|割合|増加率|利益率|値上げ|割引|何割|比率", "comb": "何通り|順列|並べ方|選び方", "graphth": "2分木|二分木|頂点|節点|節の|深さ優先|幅優先|木の高さ|葉の数|部分木", "matrix": "(?<!待ち)行列", "prob": "確率|サイコロ|くじ|コイン", "rel": "稼働率|MTBF|MTTR|故障率|可用性 ?[0-9]", "parity": "パリティ|ハミング|誤り検出|誤り訂正|チェックディジット|CRC", "expect": "期待値|実効アクセス時間|ヒット率|平均アクセス時間", "invest": "回収期間|ROI|現在価値|割引率|減価償却|NPV|投資利益", "queue": "待ち行列|待ち時間|利用率|M/M/1|平均応答", "venn": "集合|ベン図|和集合|積集合|両方とも|両方を持つ|両方から", "stat": "平均値|中央値|の分散|分散は|標準偏差|最頻値|平均点", "normal": "正規分布|偏差値|標準偏差", "corr": "相関|散布図|回帰直線|回帰分析", "forecast": "平滑化係数|移動平均|指数平滑|需要予測|予測値|加重平均", "eq": "損益分岐|方程式|変動費|固定費|連立|不等式", "lp": "線形計画|利益を最大|最大にする|材料A", "logic": "論理積|論理和|否定|(?<![A-Za-z])(AND|OR|NOT|XOR|NAND|NOR)(?![A-Za-z])|真理値|ド・モルガン|論理式|論理回路|排他的", "rpn": "逆ポーランド|後置|前置記法|スタックに", "unit": "ビット/秒|bps|伝送|転送時間|ミリ秒|マイクロ秒|ナノ秒|MIPS|クロック|[KMGT]バイト|バイト/秒", "order": "計算量|オーダ|O\\(", "base": "無限小数|有限小数|2進数の小数|小数を|誤差|丸め|けた落ち|情報落ち|0\\.[0-9]+ を", "float": "IEEE 754|浮動小数点|仮数|指数部", "comp": "補数|負の数|シフト|オーバフロー|符号ビット", "radix": "2進|16進|8進|基数|10進数"};
/* 数学ずかんの項目に、本番形式の問題が少ないものを補う（学習用に作成したオリジナル問題） */
const ADDQ = [
 ["basic","あるサービスの利用者数は毎月 2倍になっている。1か月目が50人のとき、5か月目の利用者数は何人か。",["800人","1,600人","400人","250人"],"毎月2倍＝等比数列（公比2）。5か月目は 50 × 2⁴ ＝ 800人。2⁵をかけると1か月多く数えてしまう。"],
 ["basic","ログファイルの大きさは、1日目が10Mバイトで、その後は毎日 5Mバイトずつ増える。10日目の大きさは何Mバイトか。",["55Mバイト","60Mバイト","50Mバイト","65Mバイト"],"毎日同じだけ増える＝等差数列（公差5）。10日目は 10 ＋ (10 − 1) × 5 ＝ 55Mバイト。増えるのは9回分。"],
 ["basic","1日目に1件、2日目に2件と、毎日1件ずつ多く処理する。10日間で処理する件数の合計は何件か。",["55件","50件","100件","45件"],"1＋2＋…＋10 ＝ 10 × (1 ＋ 10) ÷ 2 ＝ 55件（等差数列の和）。"],
 ["basic","社員200人のうち、資格Aを持つ人が80人、資格Bを持つ人が60人、両方を持つ人が30人いる。どちらの資格も持たない人は何人か。",["90人","60人","120人","30人"],"少なくとも一方を持つ人＝80 ＋ 60 − 30 ＝ 110人（重なりを1回引く）。持たない人は 200 − 110 ＝ 90人。"],
 ["basic","アンケートに、PCから回答した人が120人、スマートフォンから回答した人が150人、両方から回答した人が40人いた。回答した人は全部で何人か。",["230人","270人","190人","310人"],"和集合の人数＝120 ＋ 150 − 40 ＝ 230人。両方の人を2回数えないように重なりを引く。"],
 ["basic","集合 A ＝ {1, 2, 3, 4}、B ＝ {3, 4, 5} のとき、A ∩ B（積集合）はどれか。",["{3, 4}","{1, 2, 3, 4, 5}","{1, 2}","{5}"],"∩（積集合）は両方に入っているもの。3と4だけが両方にある。{1,2,3,4,5}は ∪（和集合）。"],
 ["st","ある商品の販売数は、1月120個、2月150個、3月180個だった。直近3か月の移動平均で4月の販売数を予測すると何個か。",["150個","180個","210個","120個"],"移動平均＝直近3か月の平均：(120 ＋ 150 ＋ 180) ÷ 3 ＝ 150個。増えている傾向をそのまま伸ばした210個とは違う。"],
 ["st","指数平滑法で、前回の予測値が100、前回の実績値が120、平滑化係数が0.3のとき、今回の予測値はいくつか。",["106","114","120","94"],"今回の予測＝前回の予測 ＋ 係数 ×（実績 − 予測）＝ 100 ＋ 0.3 × 20 ＝ 106。係数を予測側にかけると114になる。"],
 ["st","3か月前100個（重み1）、2か月前100個（重み2）、先月130個（重み3）の販売実績から、加重平均で次の月を予測すると何個か。",["115個","110個","130個","105個"],"(100×1 ＋ 100×2 ＋ 130×3) ÷ (1＋2＋3) ＝ 690 ÷ 6 ＝ 115個。重みの合計で割るのを忘れないこと。"],
 ["basic","行列 A ＝ (1 2 / 3 4)、B ＝ (2 0 / 1 3) の積 AB の1行1列目の値はいくつか（( ) の中は「1行目 / 2行目」）。",["4","2","7","6"],"AB の1行1列目＝Aの1行目 (1, 2) と Bの1列目 (2, 1) をかけて足す：1×2 ＋ 2×1 ＝ 4。同じ位置どうしのかけ算（1×2＝2）ではない。"],
 ["basic","頂点A・B・Cの有向グラフに、A→B、B→C、C→A の3本の辺だけがある。辺があれば1、なければ0とする3行3列の隣接行列で、1の個数はいくつか。",["3","6","9","2"],"隣接行列は「行の頂点から列の頂点へ辺があるか」を表す。辺は3本なので1も3個。向きのない辺なら両方向で6個になる。"],
 ["basic","32ビットの浮動小数点数（IEEE 754の単精度）の各部分のビット数として、正しいものはどれか。",["符号1・指数部8・仮数部23","符号1・指数部11・仮数部52","符号1・指数部23・仮数部8","符号8・指数部1・仮数部23"],"単精度（32ビット）は符号1＋指数部8＋仮数部23。11と52は倍精度（64ビット）の内訳。"],
 ["basic","10進数の 0.1 を2進数で表すとどうなるか。",["無限に続く小数になり、決まったけた数では誤差が出る","0.1 とそのまま表せる","0.01 とちょうど表せる","有限小数になり、誤差は出ない"],"0.1×2をくり返すと 0.0001100110011… と終わらない。決まったビット数で打ち切るため誤差が出る。0.5、0.25のような2の累乗分の1はぴったり表せる。"]
];
if(typeof QBANK !== "undefined"){
  const have = new Set(QBANK.map(q => q.q));
  ADDQ.forEach(([sec, q, opts, exp]) => { if(!have.has(q)) QBANK.push({sec, q, opts, a:0, exp, mathx:1}); });
  if(typeof assignGenIds === "function") assignGenIds();
}
/* この数学を使って解く、本番形式の問題（オリジナル問題のうち、計算や数の考え方を使うもの） */
const plainT = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
let EXC = null;
const examQs = id => {
  if(!EXC){
    EXC = {};
    const pool = (typeof QBANK !== "undefined" ? QBANK : []).filter(q => !q.kind && !q.diff && q.opts);
    const num = q => /[0-9０-９]/.test(q.q) || /[0-9]|O\(/.test(plainT(q.opts[q.a]));
    Object.entries(EXAMKW).forEach(([k, re]) => {
      const R = new RegExp(re);
      EXC[k] = pool.filter(q => num(q) && R.test(plainT(q.q) + " " + plainT(q.opts[q.a])) && !(k === "logic" && /SQL/.test(q.q)));
    });
  }
  return EXC[id] || [];
};
window.MATHBOOK_EXAM = examQs;
const solvedOf = qs => { const L = (typeof S !== "undefined" && S.log) || {}; return qs.filter(q => L[q.id] && L[q.id].last).length; };
const startExam = (id, one) => { const qs = one ? [one] : examQs(id); if(!qs.length || typeof startSet !== "function") return; const sh = typeof shuffle === "function" ? shuffle(qs.slice()) : qs.slice(); startSet(sh.slice(0, 20)); };
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-mbexam]"); if(!b) return;
  ev.preventDefault(); const d = b.closest("dialog"); if(d) d.close();
  const one = b.dataset.mbq ? QBANK.find(q => q.id === b.dataset.mbq) : null;
  startExam(b.dataset.mbexam, one);
});
const examHTML = id => {
  const qs = examQs(id); if(!qs.length) return "";
  const L = (typeof S !== "undefined" && S.log) || {};
  return `<section class="panel mb-exam"><h2 class="h3">🎯 この数学で解ける基本情報の問題（${qs.length}問）</h2>
    <p class="small muted">このページの内容を使って解く、本番と同じ形のオリジナル問題です。正解 ${solvedOf(qs)} / ${qs.length}問。</p>
    <button type="button" class="btn primary wide" data-mbexam="${id}">まとめて解く（${Math.min(20, qs.length)}問）</button>
    <ol class="mb-exl">${qs.slice(0, 8).map(q => { const r = L[q.id]; const mark = r && r.n ? (r.last ? '<span class="mb-ok">✓</span>' : '<span class="mb-ng">✗</span>') : ""; return `<li><button type="button" class="mb-exq" data-mbexam="${id}" data-mbq="${H(q.id)}">${mark}<span>${H(plainT(q.q).slice(0, 70))}${plainT(q.q).length > 70 ? "…" : ""}</span><small>解く ›</small></button></li>`; }).join("")}</ol>
    ${qs.length > 8 ? `<p class="small muted">ほか${qs.length - 8}問は「まとめて解く」で出ます。</p>` : ""}</section>`;
};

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
      return `<li data-imp="${imp}" data-todo="${s.tried ? 0 : 1}"><button type="button" class="mb-item" data-mb="${m[0]}"><span class="mz-no">${no}</span><span class="mb-t"><b>${H(short(m[1]))}</b><small>${H(m[2][0][0])}</small></span><span class="mb-meta">${stars(imp)}<small>練習 ${s.ok}/${s.n}問</small>${examQs(m[0]).length ? `<small>本番形式 ${examQs(m[0]).length}問</small>` : ""}</span></button></li>`;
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
  `<section class="panel mb-top"><div class="qg-badges"><span class="qg-b">重要度 ${stars(imp)}<small>${IMPTXT[imp]}</small></span><span class="qg-b">練習問題 <b>${s.n}</b>問</span><span class="qg-b">正解 <b>${s.ok}</b>問</span>${examQs(id).length ? `<span class="qg-b">本番形式 <b>${examQs(id).length}</b>問</span>` : ""}</div>${examQs(id).length ? `<button type="button" class="btn wide mb-tojump" data-scroll=".mb-exam">🎯 この数学で解ける基本情報の問題へ</button>` : ""}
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
  ${examHTML(id)}
  <section class="panel"><h2 class="h3">✏️ 練習問題</h2><p class="small muted">この項目の${s.n}問から10問ずつ出します。答えると、問題ごとに3ステップ解説が出ます。</p>${window.MATH_DRILL_BTN ? window.MATH_DRILL_BTN(id) : ""}</section>
  <section class="panel"><div class="row mb-nav">${prev ? `<button type="button" class="btn" data-mb="${prev[0]}">‹ 前：${H(short(prev[1]))}</button>` : ""}${next ? `<button type="button" class="btn primary" data-mb="${next[0]}">次：${H(short(next[1]))} ›</button>` : `<button type="button" class="btn primary" data-go="#mathbook">一覧へ戻る</button>`}</div></section>`;
  app.querySelectorAll("[data-mb]").forEach(b => b.onclick = () => go("#mathbook-" + b.dataset.mb));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  app.querySelectorAll("[data-scroll]").forEach(b => b.onclick = () => app.querySelector(b.dataset.scroll)?.scrollIntoView({behavior:"smooth", block:"start"}));
  window.scrollTo(0, 0);
};
window.MATHBOOK_OPEN = id => go(id ? "#mathbook-" + id : "#mathbook");

/* まとめ表示の数学ずかんの各項目に「この項目のページ」ボタン、ページの上に一覧への入口 */
if(window.MATH_DRILL_BTN){
  const baseBtn = window.MATH_DRILL_BTN;
  window.MATH_DRILL_BTN = id => baseBtn(id) + (location.hash.startsWith("#mathbook-") ? "" : `${examQs(id).length ? `<button type="button" class="btn wide mb-open" data-mbexam="${id}">🎯 この数学で解ける基本情報の問題（${examQs(id).length}問）</button>` : ""}<button type="button" class="btn wide mb-open" data-mbopen="${id}">📄 この項目だけのページで見る</button>`);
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
.mb-exl{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}
.mb-exq{width:100%;display:flex;gap:8px;align-items:center;text-align:left;padding:8px 10px;border:1px solid var(--line,#dde2ea);border-radius:10px;background:var(--card,#fff);color:inherit;font:inherit;font-size:13.5px;cursor:pointer}
.mb-exq span:not(.mb-ok):not(.mb-ng){flex:1}
.mb-exq small{color:#2563eb;white-space:nowrap}
.mb-ok{color:#16a34a;font-weight:700}.mb-ng{color:#dc2626;font-weight:700}
.mb-tojump{margin-top:8px}
.linkbtn{background:none;border:0;color:#2563eb;text-decoration:underline;padding:0;font:inherit;cursor:pointer}
`;
document.head.appendChild(css);
})();
