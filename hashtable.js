/* ハッシュ表の解説ページ（#hashtable）
   ・しくみ → ハッシュ関数 → 衝突と2つの解決方法 → 探す回数 → 削除の注意 → 試験での出方
   ・キーを1つずつ入れて動きを確かめられるシミュレータ付き
   ・総まとめのハッシュのテーマ、用語ずかん、検索（すぐ飛ぶ）からも開ける */
(() => {
if(typeof ROUTES === "undefined") return;
const e = s => (typeof esc === "function" ? esc(String(s ?? "")) : String(s ?? ""));
const sec = (title, tag, body) => `<section class="panel guide ht-sec"><div class="row" style="gap:8px"><span class="gtag">${tag}</span><h2>${title}</h2></div>${body}</section>`;

/* ---------- 図 ---------- */
const C = {b:"#2b62cf", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
const box = (x, y, w, h, c, s, op = .85, tc = "#fff") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" fill-opacity="${op}"/>` + T(x + w / 2, y + h / 2 + 4, s, {fs:11, c:tc});
const arrow = (x1, y1, x2, y2, c = "currentColor") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2" marker-end="url(#htA)"/>`;
const defs = `<defs><marker id="htA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>`;
const slots = (x0, y, vals, hi = -1) => vals.map((v, i) => `<rect x="${x0 + i * 38}" y="${y}" width="34" height="30" rx="4" fill="${i === hi ? C.r : v === "" ? "none" : C.b}" fill-opacity="${v === "" ? 0 : .85}" stroke="${C.gray}"/>` + T(x0 + i * 38 + 17, y + 20, v, {fs:11, c:"#fff"}) + T(x0 + i * 38 + 17, y + 44, i, {fs:10, c:C.gray})).join("");
const FIG1 = `<svg class="fm-fig" viewBox="0 0 320 150" role="img" aria-label="ハッシュ関数で格納場所を決める">${defs}${box(6, 10, 64, 28, C.o, "キー 23")}${arrow(72, 24, 98, 24)}${box(100, 10, 112, 28, C.g, "23 mod 7 ＝ 2")}${arrow(214, 24, 250, 24)}${T(282, 28, "2番へ", {fs:12, c:C.r})}${slots(28, 70, ["", "", "23", "", "", "", ""], 2)}${T(160, 140, "計算1回で場所がわかる → 端から探さなくてよい", {fs:11})}</svg>`;
const FIG2 = `<svg class="fm-fig" viewBox="0 0 320 170" role="img" aria-label="衝突の解決：オープンアドレス法とチェイン法">${defs}${T(80, 16, "オープンアドレス法（線形探査）", {fs:11})}${slots(6, 24, ["14", "", "23", "9", "", "", ""].slice(0, 4), -1)}${T(80, 92, "9 mod 7 ＝ 2 → 使用中", {fs:10})}${T(80, 106, "→ となりの3番へ", {fs:10, c:C.r})}${T(240, 16, "チェイン法", {fs:11})}${box(178, 24, 34, 26, C.b, "2番")}${arrow(214, 37, 232, 37)}${box(234, 24, 34, 26, C.g, "23")}${arrow(270, 37, 284, 37)}${box(286, 24, 30, 26, C.g, "9")}${T(244, 70, "同じ場所の要素を", {fs:10})}${T(244, 84, "リストでつなぐ", {fs:10, c:C.r})}${T(160, 150, "どちらも「同じ場所を取り合ったときにどうするか」の決め方", {fs:10})}</svg>`;
const FIG3 = `<svg class="fm-fig" viewBox="0 0 320 130" role="img" aria-label="探す回数の比べ方">${box(10, 14, 92, 30, C.gray, "線形探索", .9)}${T(56, 62, "平均 n/2 回", {fs:11})}${box(114, 14, 92, 30, C.b, "2分探索")}${T(160, 62, "約 log₂n 回", {fs:11})}${box(218, 14, 92, 30, C.r, "ハッシュ表")}${T(264, 62, "ほぼ 1 回", {fs:11, c:C.r})}${T(160, 98, "n ＝ 1,000,000 なら：約50万回 ／ 約20回 ／ 1回ほど", {fs:10})}${T(160, 118, "ただし表が埋まって衝突が増えると遅くなる", {fs:10, c:C.r})}</svg>`;

/* ---------- 本文 ---------- */
function bodyHTML(){
  const cb = id => `<button type="button" class="btn ht-cb" data-cb="${id}">${e(({hash:"格納位置を求める（計算）", hashpos:"衝突したら次へ（読み取り）", hashpair:"衝突するキーの組（読み取り）"})[id])}</button>`;
  return sec("ハッシュ表とは", "しくみ", `
      <p>ハッシュ表は、<b>キー（探す手がかり）から計算で格納場所を決める</b>データ構造です。たとえば社員番号 23 の人を「23 を 7 で割った余り ＝ 2」番の場所に入れておけば、探すときも同じ計算をして 2 番を見るだけで見つかります。</p>
      <div class="fm-figbox">${FIG1}</div>
      <p class="small muted">たとえると：ロッカーの番号を「名前の文字数で決める」と決めておけば、名簿を端から見なくても、その人のロッカーへ直行できる。</p>`) +
    sec("ハッシュ関数：場所を計算する式", "しくみ", `
      <p>キーから場所を求める式を<b>ハッシュ関数</b>、出てきた値を<b>ハッシュ値</b>といいます。試験でいちばん多いのは<b>除算法</b>です。</p>
      <div class="fm-expr">ハッシュ値 ＝ キー mod 表の大きさ（割った余り。0 〜 大きさ−1 のどれかになる）</div>
      <ul class="ht-ul"><li>表の大きさを <b>素数</b>（7、11、13など）にすると、余りがかたよりにくく、衝突が減りやすい。</li>
      <li>よいハッシュ関数は、キーを場所に<b>まんべんなく散らす</b>。かたよると、同じ場所の取り合いが増える。</li>
      <li>暗号で使うハッシュ関数（SHA-256など）は目的が別（改ざんの検出など）。同じ「ハッシュ」でも、ハッシュ表のものは「場所を決める計算」。</li></ul>`) +
    sec("衝突（シノニム）と、2つの解決方法", "しくみ", `
      <p>ちがうキーが同じハッシュ値になることを<b>衝突</b>といい、そのキーどうしを<b>シノニム</b>（同義語）と呼びます。例：表の大きさ7で、23 も 9 も余りは 2。</p>
      <div class="fm-figbox">${FIG2}</div>
      <table class="tj-fig ht-tbl"><tr><th></th><th>オープンアドレス法</th><th>チェイン法</th></tr>
        <tr><th>衝突したら</th><td>決まった順に<b>別の空き</b>を探す（線形探査なら1つ後ろ、最後の次は0番）</td><td>同じ場所に<b>リストでつないで</b>入れる</td></tr>
        <tr><th>表があふれる？</th><td>表の大きさまでしか入らない</td><td>リストが伸びるので入る</td></tr>
        <tr><th>弱点</th><td>入れた順で場所が変わる。かたまり（クラスタ）ができると遅い</td><td>リストが長いと、たどる回数が増える</td></tr></table>`) +
    sec("探す回数と、遅くなる原因", "しくみ", `
      <div class="fm-figbox">${FIG3}</div>
      <ul class="ht-ul"><li>衝突がなければ、キーの数が増えても<b>ほぼ1回</b>で見つかる（計算量はおよそ O(1)）。</li>
      <li>表の埋まり具合（<b>負荷率 ＝ 入っている数 ÷ 表の大きさ</b>）が高いほど衝突が増え、探す回数が増える。</li>
      <li>オープンアドレス法で探すときは、ハッシュ値の場所から始めて、<b>見つかるか、空きの場所に当たるまで</b>線形探査と同じ順で見ていく。空きに当たったら「ない」とわかる。</li>
      <li>範囲検索（「100〜200の社員」など）や、大きさの順に並べることは苦手。それが必要なら2分探索木などを使う。</li></ul>`) +
    sec("削除するときの注意（オープンアドレス法）", "しくみ", `
      <p>オープンアドレス法で要素を消して<b>ただの空き</b>にすると、そのあとに続いていた要素を探すときに「空きに当たった → ない」と判断してしまい、見つからなくなります。そこで、消した場所には<b>「削除済み」の印</b>を付けて、探すときは通り過ぎ、入れるときは使えるようにします。</p>`) +
    sec("動かして確かめる", "シミュレータ", `<div class="ht-sim">
      <div class="row ht-ctl"><label>表の大きさ <select data-m>${[7, 10, 11, 13].map(v => `<option${v === 7 ? " selected" : ""}>${v}</option>`).join("")}</select></label>
        <label>衝突したら <select data-way><option value="open">次の空きへ（線形探査）</option><option value="chain">リストでつなぐ（チェイン法）</option></select></label></div>
      <div class="row ht-ctl"><label class="ht-keys">入れるキー <input type="text" inputmode="numeric" data-keys value="23, 9, 16, 30, 5, 12"></label></div>
      <div class="row ht-ctl"><button type="button" class="btn" data-step>1つ入れる</button><button type="button" class="btn" data-all>全部入れる</button><button type="button" class="btn" data-reset>はじめから</button></div>
      <div class="ht-table" data-table></div>
      <p class="small ht-log" data-log>キーを入れると、ここに計算が出ます。</p>
      <div class="row ht-ctl"><label>探すキー <input type="text" inputmode="numeric" data-find value="30" style="width:5em"></label><button type="button" class="btn" data-search>探す</button></div>
      <p class="small ht-log" data-flog></p></div>`) +
    sec("試験での出方と解き方", "試験対策", `
      <ol class="ht-ul"><li><b>格納位置を答える</b>：キー mod 大きさ を計算 → 使われていたら決まった順で次へ。<b>入れた順番どおりに</b>1つずつ表に書きこむ。</li>
      <li><b>衝突するキーの組を答える</b>：全部の余りを先に書き出して、同じ余りのものを探す。</li>
      <li><b>探す回数を答える</b>：その要素が入った場所までに、何か所を見たかを数える（最初の場所も1回に数える）。</li>
      <li><b>説明を選ぶ</b>：「キーから計算で格納場所を決める」がハッシュ表。「シノニム」＝衝突したキーどうし。</li></ol>
      <p class="small muted">よくあるミス：余りではなく商（割った答え）を使う／最後の場所の次を0番に戻し忘れる／入れる順番を変えてしまう。</p>
      <div class="row ht-links">${cb("hash")}${cb("hashpos")}${cb("hashpair")}<button type="button" class="btn" data-term>用語ずかん「ハッシュ表」</button></div>`);
}

/* ---------- シミュレータ ---------- */
function sim(root){
  const $ = s => root.querySelector(s);
  let st = null;
  const keys = () => $("[data-keys]").value.split(/[,、\s]+/).map(x => x.trim()).filter(x => /^\d{1,6}$/.test(x)).map(Number).slice(0, 15);
  const reset = () => { const m = Number($("[data-m]").value); st = {m, way:$("[data-way]").value, t:Array(m).fill(null), ch:[...Array(m)].map(() => []), i:0, last:-1, path:[]}; draw(); $("[data-log]").textContent = "キーを入れると、ここに計算が出ます。"; $("[data-flog]").textContent = ""; };
  const draw = () => {
    const H = st.way === "open"
      ? `<div class="ht-row">${st.t.map((v, i) => `<div class="ht-cell ${i === st.last ? "now" : ""} ${st.path.includes(i) && i !== st.last ? "seen" : ""}"><b>${v ?? ""}</b><small>${i}</small></div>`).join("")}</div>`
      : `<div class="ht-chain">${st.ch.map((L, i) => `<div class="ht-crow ${i === st.last ? "now" : ""}"><span class="ht-ci">${i}</span>${L.map(v => `<span class="ht-node">${v}</span>`).join('<span class="ht-arr">→</span>')}</div>`).join("")}</div>`;
    $("[data-table]").innerHTML = H;
  };
  const insert = k => {
    const h = k % st.m; st.path = [];
    if(st.way === "chain"){ st.ch[h].push(k); st.last = h; return `${k} mod ${st.m} ＝ ${h} → ${h}番のリスト${st.ch[h].length > 1 ? `の後ろにつなぐ（衝突。${st.ch[h].length}個目）` : "に入れる"}`; }
    for(let j = 0; j < st.m; j++){ const p = (h + j) % st.m; st.path.push(p); if(st.t[p] === null){ st.t[p] = k; st.last = p; return `${k} mod ${st.m} ＝ ${h}${j ? ` → 使用中なので ${st.path.slice(1).join(" → ")} 番へ（${j}回ずらした）` : ` → ${h}番に入れる`}`; } }
    st.last = -1; return `${k}：表がいっぱいで入らない（オープンアドレス法は表の大きさまで）`;
  };
  const step = () => { const K = keys(); if(st.i >= K.length){ $("[data-log]").textContent = "全部入れました。「はじめから」で入れ直せます。"; return; } $("[data-log]").textContent = insert(K[st.i++]); draw(); };
  $("[data-step]").onclick = step;
  $("[data-all]").onclick = () => { const K = keys(), msg = []; while(st.i < K.length) msg.push(insert(K[st.i++])); st.path = []; draw(); $("[data-log]").innerHTML = msg.map(e).join("<br>") || "全部入れました。"; };
  $("[data-reset]").onclick = reset;
  $("[data-m]").onchange = reset; $("[data-way]").onchange = reset; $("[data-keys]").onchange = reset;
  $("[data-search]").onclick = () => {
    const k = Number($("[data-find]").value); if(!Number.isFinite(k)) return; const h = k % st.m;
    if(st.way === "chain"){ const L = st.ch[h], j = L.indexOf(k); st.last = h; st.path = []; draw(); $("[data-flog]").textContent = `${k} mod ${st.m} ＝ ${h} → ${h}番のリストを先頭から見る：${j >= 0 ? `${j + 1}個目で見つかった` : `${L.length}個見たがない（見つからない）`}`; return; }
    st.path = []; for(let j = 0; j < st.m; j++){ const p = (h + j) % st.m; st.path.push(p);
      if(st.t[p] === k){ st.last = p; draw(); $("[data-flog]").textContent = `${k} mod ${st.m} ＝ ${h} → ${st.path.join(" → ")} 番と見て、${st.path.length}回目で見つかった`; return; }
      if(st.t[p] === null){ st.last = p; draw(); $("[data-flog]").textContent = `${k} mod ${st.m} ＝ ${h} → ${st.path.join(" → ")} 番と見て、空きに当たったので「ない」（${st.path.length}回見た）`; return; } }
    draw(); $("[data-flog]").textContent = "表を一周したがない";
  };
  reset();
}

function render(){
  const app = document.getElementById("app");
  app.innerHTML = (typeof pageHead === "function" ? pageHead("ハッシュ表のしくみ", "キーから計算で場所を決める。衝突・探す回数・削除まで、動かして理解する。", "think") : "<h1>ハッシュ表のしくみ</h1>") + `<div class="ht-page">${bodyHTML()}</div>`;
  const root = app.querySelector(".ht-page");
  sim(root);
  root.querySelectorAll("[data-cb]").forEach(b => b.onclick = () => go("#calcbook-" + b.dataset.cb));
  root.querySelector("[data-term]")?.addEventListener("click", () => { if(window.TERM_PEEK) TERM_PEEK("ハッシュ表"); });
  if(typeof glossLinks === "function") try{ glossLinks(root); }catch(x){}
}
ROUTES.hashtable = render;
window.HASH_OPEN = () => go("#hashtable");

/* 総まとめのハッシュのテーマに「くわしい解説」を付ける */
const baseTopic = ROUTES["calcbook-topic"];
if(typeof baseTopic === "function"){
  ROUTES["calcbook-topic"] = function(...a){
    const r = baseTopic.apply(this, a);
    try{
      const id = location.hash.slice(10);
      if(["hash","hashpos","hashpair"].includes(id)){
        const p = document.querySelector("#app .cb-topic"), first = p && p.querySelector(".cb-h");
        if(first && !p.querySelector(".ht-jump")){
          const d = document.createElement("div"); d.className = "ht-jump";
          d.innerHTML = `<button type="button" class="btn wide">📘 ハッシュ表のしくみを図と動きで読む</button>`;
          d.querySelector("button").onclick = () => go("#hashtable");
          first.before(d);
        }
      }
    }catch(x){}
    return r;
  };
}
/* 「もっと深く理解する」のページの先頭に、個別の解説ページへの入口を出す */
const baseDeep = ROUTES.guidedeep;
if(typeof baseDeep === "function"){
  ROUTES.guidedeep = function(...a){
    const r = baseDeep.apply(this, a);
    try{
      const app = document.getElementById("app"), first = app.querySelector("section.panel");
      if(first && !app.querySelector(".ht-entry")){
        const d = document.createElement("section"); d.className = "panel ht-entry";
        d.innerHTML = `<h3 style="margin:0 0 6px">テーマ別のくわしい解説</h3><button type="button" class="mg-step" data-ht><span class="mg-sn">#</span><span><b>ハッシュ表のしくみ</b><span class="small muted">ハッシュ関数・衝突・探す回数・削除。キーを入れて動きを確かめられる</span></span><span class="mg-go">→</span></button>`;
        d.querySelector("[data-ht]").onclick = () => go("#hashtable");
        first.before(d);
      }
    }catch(x){}
    return r;
  };
}
/* 用語ずかんの解説カード（問題から開く用語の解説）にも、ページへのボタンを付ける */
document.addEventListener("click", () => setTimeout(() => {
  const d = document.querySelector("dialog.tj-dlg[open]"); if(!d || d.querySelector(".ht-dlgbtn")) return;
  const h = d.querySelector("h3"); if(!h || !/^(ハッシュ表|ハッシュ関数|シノニム)/.test(h.textContent.trim())) return;
  const acts = d.querySelector(".tj-acts"); if(!acts) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "btn ht-dlgbtn"; b.textContent = "しくみを図と動きで読む";
  b.onclick = () => { d.close(); d.remove(); go("#hashtable"); };
  acts.prepend(b);
}, 0), true);
})();
