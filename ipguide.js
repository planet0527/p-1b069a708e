/* IPアドレスの数え方 やさしいガイド
   ・#ipguide のページ（基礎①〜⑥＋自分で解く）
   ・問題を解いたあと：IPアドレスの問題なら「ステップ解説」と「基礎から読む」を出す
   ・[data-ipguide] を押すと、どこからでもガイドを開ける（閉じれば元の画面にもどる） */
(() => {
const SUP = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
const bin8 = n => n.toString(2).padStart(8, "0");

const GUIDE = `
<section class="ipg-sec"><h3>① IPアドレスは「32個の0と1」</h3>
<p>192.168.1.10 は人間が読みやすい書き方です。コンピュータの中では、<b>0と1が32個</b>並んでいます。</p>
<ul><li>点で区切られた1つの数は<b>8ビット</b>（0〜255）</li><li>それが4つで 8 × 4 ＝ <b>32ビット</b></li><li>例：192 ＝ 11000000、168 ＝ 10101000</li></ul></section>

<section class="ipg-sec"><h3>② 前半は「町名」、後半は「番地」</h3>
<p>IPアドレスは2つに分かれます。</p>
<ul><li><b>ネットワーク部</b>：どのネットワークか（町名）</li><li><b>ホスト部</b>：そのネットワークの中のどの機器か（番地）</li></ul>
<p class="ipg-key"><b>「/24」は「前から24ビットが町名」</b>という意味。残りの 32 − 24 ＝ <b>8ビットが番地</b>です。</p></section>

<section class="ipg-sec"><h3>③ 番地は何通り作れる？</h3>
<p>0と1を並べると、<b>1ビット増えるごとに2倍</b>になります（1ビットなら0と1の2通り、2ビットなら00・01・10・11の4通り）。</p>
<table class="ipg-tbl"><tr><th>ホスト部</th><th>何通り</th></tr>
${[[2,4],[3,8],[4,16],[5,32],[6,64],[7,128],[8,256],[9,512],[10,1024]].map(([b,n]) => `<tr><td>${b}ビット</td><td>2${SUP(b)} ＝ ${n.toLocaleString()}</td></tr>`).join("")}</table></section>

<section class="ipg-sec"><h3>④ なぜ最後に「−2」するの？</h3>
<p>番地のうち2つは、機器には使えない決まりです。</p>
<ul><li><b>全部0</b>：ネットワークそのものを表す番号（町名の看板）＝ネットワークアドレス</li><li><b>全部1</b>：全員あての一斉送信用 ＝ ブロードキャストアドレス</li></ul>
<p class="ipg-key">つなげる台数 ＝ 2<sup>（32 − /の数）</sup> − 2<br>例：/24 → 番地8ビット → 256通り → 256 − 2 ＝ <b>254台</b></p></section>

<section class="ipg-sec"><h3>⑤ 「255.255.255.〇」で出されたら</h3>
<p>サブネットマスクは、町名の部分が<b>1</b>、番地の部分が<b>0</b>。255 は 11111111（全部町名）なので、<b>最後の数だけ2進数にすれば</b>わかります。番地のビット数＝<b>後ろに並ぶ0の数</b>です。</p>
<table class="ipg-tbl"><tr><th>最後の数</th><th>2進数</th><th>番地</th><th>台数</th></tr>
${[0,128,192,224,240,248,252].map(m => { const h = 8 - bin8(m).replace(/0+$/,"").length; return `<tr><td>${m}</td><td><code>${bin8(m)}</code></td><td>${h}ビット</td><td>${2**h - 2}</td></tr>`; }).join("")}</table>
<p class="small muted">/の数に直すと：255.255.255.0 ＝ /24、.128 ＝ /25、.192 ＝ /26、.224 ＝ /27、.240 ＝ /28、.248 ＝ /29、.252 ＝ /30</p></section>

<section class="ipg-sec"><h3>⑥ ネットワークの「範囲」を出す</h3>
<p>1つのネットワークの大きさ（ブロック）は <b>256 − 最後の数</b> で出せます。</p>
<p class="ipg-key">例：192.168.1.32、マスク 255.255.255.240<br>① 256 − 240 ＝ 16個分<br>② 32から16個分 → 範囲は <b>32〜47</b><br>③ 先頭の32（全部0）と最後の47（全部1）は機器に使えない<br>→ 機器に使えるのは <b>33〜46</b>（14台）</p>
<p>「同じネットワークか」を聞かれたら、<b>町名（ネットワーク部）が同じか</b>を比べます。/24 なら最初の3つの数が同じなら同じネットワークです。</p></section>

<section class="ipg-sec"><h3>⑦ 「32 − /の数」と「256 − 最後の数」は何が違う？</h3>
<p>どちらも、途中で同じ「番号の個数」が出ます。違うのは、<b>何を数えているか</b>です。</p>
<ul><li><b>32 − /の数</b>：番地に使える<b>桁の数</b>を出す。例：32 − 29 ＝ <b>3桁</b>。個数にするには、もう1回 2³ ＝ 8 と計算する</li>
<li><b>256 − 最後の数</b>：番地の<b>個数</b>をいきなり出す。例：256 − 248 ＝ <b>8個</b></li></ul>
<p>なぜ256から引くと個数になるのか：</p>
<table class="ipg-tbl"><tr><th>最後の8桁</th><th>意味</th></tr>
<tr><td><code>11111000</code></td><td>248（町名の部分。1の桁の重み 128＋64＋32＋16＋8 の合計）</td></tr>
<tr><td><code>00000111</code></td><td>番地の部分。0〜7 の <b>8個</b>の番号が作れる</td></tr></table>
<p>8桁で作れる番号は全部で 256個。そのうち町名の分（248）を引くと、残りが番地の分（8）になります。8 は 2³ なので、「3桁」と「8個」は同じことを言っています。</p>
<p class="ipg-key">32 − 29 ＝ 3（桁）→ 2³ ＝ 8（個）<br>256 − 248 ＝ 8（個）<br>どちらも最後に 8 − 2 ＝ <b>6台</b></p>
<ul><li><b>/の数で出たとき</b>は「32 −」が速い</li><li><b>255.255.255.〇で出たとき</b>は「256 −」が速い（2進数に直さなくてよい）</li>
<li>「256 −」が使えるのは、最後の数だけが255でないとき（/24〜/30）。/23 のように3つ目の数も変わるときは「32 −」を使う</li></ul>
<p class="small muted">よくある間違い：「248 − 29」のように、マスクの数と /の数を引き算しても意味のある数にならない（大きさと桁の数は別のもの）。</p></section>

<section class="ipg-sec"><h3>よくある間違い</h3>
<ul><li><b>−2を忘れる</b>：64、16、512を選んでしまう（選択肢によく入っているひっかけ）</li>
<li><b>32から引き忘れる</b>：/26 を「26ビットが番地」と考えてしまう。/の数は町名のほう</li>
<li><b>範囲の端を使ってしまう</b>：最初の番号（全部0）と最後の番号（全部1）はどちらも機器に使えない</li></ul></section>`;

/* ---------- 問題ごとのステップ解説 ---------- */
const plain = h => String(h || "").replace(/<[^>]+>/g, "");
function isIP(t){
  return /サブネット|255\.255\.|CIDR|ホスト部|ブロードキャストアドレス|プレフィックス長/.test(t) ||
    (/\/(1[6-9]|2\d|3[0-2])(?!\d)/.test(t) && /ネットワーク|ホスト|IP/.test(t));
}
function steps(t){
  const out = [];
  if(/CIDR/.test(t)){
    const m = t.match(/255\.255\.255\.(\d+)/); if(!m) return null;
    const v = +m[1], ones = bin8(v).replace(/0+$/,"").length;
    return [`最後の数 ${v} を2進数にする：<code>${bin8(v)}</code>`, `前の3つ（255）は1が8個ずつで 8 × 3 ＝ 24個`, `最後の区切りの1は ${ones}個`, `24 ＋ ${ones} ＝ <b>/${24 + ones}</b>`];
  }
  if(/まとめ/.test(t)){
    const ps = [...t.matchAll(/\/(1[6-9]|2\d|3[0-2])(?!\d)/g)].map(m => +m[1]); if(ps.length < 2) return null;
    const a = Math.min(...ps), b = Math.max(...ps), d = b - a;
    return [`/${a} は /${b} より町名が ${d}ビット短い ＝ 番地が ${d}ビット多い`, `${d}ビット増えると 2${SUP(d)} ＝ ${2**d}倍の広さ`, `→ /${b} が <b>${2**d}つ分</b>`];
  }
  if(!/数|最大|上限|何台|いくつ/.test(t)) return null;
  let h = null, from = "";
  const m = t.match(/255\.255\.255\.(\d+)/);
  const ps = [...t.matchAll(/\/(1[6-9]|2\d|3[0-2])(?!\d)/g)].map(x => +x[1]);
  if(ps.length){ const p = Math.max(...ps); h = 32 - p; from = `機器に付ける番号（番地＝ホスト部）に使える桁の数を出す：32 − ${p} ＝ <b>${h}ビット</b><br><small>IPアドレスは全部で32桁の0と1。/${p} は前の${p}桁が町名（ネットワーク部）なので、残りが番地になる</small>`; }
  else if(m){ const v = +m[1]; h = 8 - bin8(v).replace(/0+$/,"").length; from = `機器に付ける番号（番地）に使える桁の数を出す：最後の数 ${v} を2進数にすると <code>${bin8(v)}</code>。後ろの0が <b>${h}個</b> ＝ 番地は${h}ビット<br><small>サブネットマスクの0の部分が番地。桁の数が分かると、作れる番号の数が分かる</small>`; }
  if(h == null || h < 2 || h > 16) return null;
  const alt = h <= 8 ? `<b>別の解き方（速い）</b>：マスクの最後の数は ${256 - 2**h}${m ? "" : `（/${32 - h} ＝ 255.255.255.${256 - 2**h}）`}。256 − ${256 - 2**h} ＝ ${2**h}個分 → ${2**h} − 2 ＝ <b>${2**h - 2}</b><br><small>違い：「32 −」は番地の<b>桁の数</b>（${h}桁）を出し、2${SUP(h)}で個数にする。「256 −」は番地の<b>個数</b>（${2**h}個）を直接出す。${h}桁で作れる番号がちょうど${2**h}個なので、同じ答えになる</small>` : null;
  out.push(from, `${h}桁の0と1で作れる番号の数：2${SUP(h)} ＝ ${(2**h).toLocaleString()}通り<br><small>1桁ふえるごとに2倍（1桁なら0と1の2通り、2桁なら4通り…）</small>`, `全部0（ネットワークアドレス）と全部1（ブロードキャスト）の2つを引く：${(2**h).toLocaleString()} − 2 ＝ <b>${(2**h - 2).toLocaleString()}</b>`);
  if(alt) out.push(alt);
  return out;
}
function afterHTML(qText){
  const t = plain(qText);
  if(!isIP(t)) return "";
  const hasMore = typeof window.QMORE_HTML === "function" && window.QMORE_HTML(qText, false);
  if(hasMore) return `<div class="ipg-after"><button type="button" class="btn" data-ipguide>IPアドレスを基礎から読む（表つき）</button></div>`;
  const st = steps(t);
  return `<div class="ipg-after">${st ? `<b>ステップで確認</b><ol>${st.map(s => `<li>${s}</li>`).join("")}</ol>` : `<b>IPアドレスの問題のコツ</b><p class="small">町名（ネットワーク部）と番地（ホスト部）に分けて考えると解けます。</p>`}
    <button type="button" class="btn" data-ipguide>基礎から読む（表つき）</button></div>`;
}
window.IP_AFTER = afterHTML;

/* ---------- ガイドを開く（ダイアログ） ---------- */
function openGuide(){
  const d = document.createElement("dialog");
  d.className = "tj-dlg ipg-dlg";
  d.innerHTML = `<div class="tj-in"><h3>IPアドレスの数え方（基礎から）</h3>${GUIDE}<button type="button" class="btn primary ipg-close" data-close>問題にもどる</button></div>`;
  d.querySelector("[data-close]").onclick = () => d.close();
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", e => { if(e.target === d) d.close(); });
  document.body.appendChild(d);
  d.showModal ? d.showModal() : d.setAttribute("open", "");
}
window.IP_GUIDE = openGuide;
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-ipguide]");
  if(!b) return;
  e.preventDefault(); e.stopPropagation();
  openGuide();
}, true);

/* ---------- 4択を包む：IPアドレスの問題ならステップ解説 ---------- */
if(typeof quiz === "function"){
  const baseQuiz = quiz;
  quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
    const wrapped = (ok, i) => {
      const extra = onAnswer ? onAnswer(ok, i) || "" : "";
      try{ return extra + afterHTML(qHTML); }catch(x){ return extra; }
    };
    return baseQuiz(qHTML, opts, ans, wrapped, expHTML, prev);
  };
}

/* ---------- ページ #ipguide：読む＋自分で解く ---------- */
function practice(box){
  const kind = Math.random() < .5 ? "p" : "m";
  const p = 23 + Math.floor(Math.random() * 8); // 23〜30
  const h = 32 - p, right = 2**h - 2;
  const mask = p >= 24 ? 256 - 2**(32 - p) : null;
  const q = kind === "m" && mask != null && p > 24
    ? `サブネットマスク 255.255.255.${mask} のネットワークで、ホストに割り当てられるアドレスは最大いくつか。`
    : `192.168.${Math.floor(Math.random()*200)}.0/${p} のネットワークで、ホストに割り当てられるアドレスは最大いくつか。`;
  const cands = [...new Set([right, 2**h, 2**(h+1) - 2, Math.max(2, 2**(h-1) - 2)])].filter(n => n > 0);
  while(cands.length < 4) cands.push(cands[cands.length - 1] * 2);
  const opts = cands.slice(0, 4).sort(() => Math.random() - .5);
  box.innerHTML = "";
  const el = quiz(q, opts.map(String), opts.indexOf(right), ok => {
    try{ if(typeof gainXP === "function" && ok) gainXP(2); }catch(x){}
    return `<p class="small">${ok ? "正解！" : `正解は <b>${right}</b>。`}${opts.includes(2**h) && !ok ? " 「−2」を忘れていないか確かめましょう。" : ""}</p><button type="button" class="btn primary" data-next>もう1問</button>`;
  }, "");
  box.appendChild(el);
}
ROUTES.ipguide = function(){
  const app = document.getElementById("app");
  app.innerHTML = (typeof pageHead === "function" ? pageHead("IPアドレスの数え方", "「/26 のネットワークにつなげる台数は？」のような問題を、0から解けるようにするページです。上から順に読めば大丈夫です。", "think") : "<h2>IPアドレスの数え方</h2>") + `
    <section class="panel ipg-page">${GUIDE}</section>
    <section class="panel"><h2>自分で解いてみよう</h2><p class="small">数字が毎回変わります。答えたあとにステップ解説が出ます。</p><div class="ipg-prac"></div></section>`;
  const pb = app.querySelector(".ipg-prac");
  pb.addEventListener("click", e => { if(e.target.closest("[data-next]")) practice(pb); });
  practice(pb);
};
})();
