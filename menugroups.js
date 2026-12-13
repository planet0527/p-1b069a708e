/* 似ている機能を、学習の段階と役割で区別してまとめる
   ・ホームの練習メニューを「学習の段階」ごとに分け、段階ごとに「いつ使うか」を書く
   ・各タイルに「この機能の役割」を1行で書く（似た機能との違いがわかるように）
   ・「似ている機能、どれを使う？」の比較表
   ・各画面の上に「この画面の役割」と「似た機能」へのリンクを出す */
(() => {
if(typeof MENU === "undefined" || typeof ROUTES === "undefined") return;

/* 学習の段階：理解する → 覚える → 計算を身につける → 解く力をつける → 本番形式で確かめる → 見直す */
const STAGES = [
  {key:"plan", no:"0", title:"進め方を決める", when:"最初と、迷ったとき", items:["#road","#guide"]},
  {key:"understand", no:"1", title:"読んで理解する", when:"初めて学ぶ分野。まず意味と理由をつかむ", items:["#notes","#why"]},
  {key:"remember", no:"2", title:"用語を覚える", when:"理解したあと、くり返して定着させる", items:["#terms","#glossary","#cards","#game","#body"]},
  {key:"calc", no:"3", title:"計算を身につける", when:"計算・表の読み取りは、覚えるより「解ける」ことが大事", items:["#calcbook","#formula","#drill"]},
  {key:"solve", no:"4", title:"問題を解く力をつける", when:"覚えた知識を、本番の問い方で使えるようにする", items:["#practice","#patterns","#play"]},
  {key:"check", no:"5", title:"本番形式で確かめる", when:"ひととおり終えたら、時間を計って実力を確かめる", items:["#test","#mock"]},
  {key:"review", no:"6", title:"見直す", when:"毎日。間違えた・自信のないところだけをくり返す", items:["#notebook","#marks"]}
];
/* 役割：似た機能との違いがわかる1行 */
const ROLE = {
  "#road":"今の進み具合と、次にやることを示す",
  "#guide":"時間配分や解き方のコツを読む",
  "#notes":"分野ごとの要点を、短くまとめて読む",
  "#why":"技術が生まれた「理由」から理解する",
  "#terms":"用語を調べる・覚えた印をつける（辞書）",
  "#glossary":"英字の略語だけを調べる（辞書）",
  "#cards":"めくって・聞き流して暗記する",
  "#game":"どの分類かを、速く仕分けて覚える",
  "#body":"積む・つなぐ・表を作るなど、手を動かして覚える",
  "#calcbook":"まずここ。公式→例題→自分で解くを1つずつ",
  "#formula":"式を忘れたときに引く（公式の辞書）",
  "#drill":"身につけた計算を、速く・たくさん解く",
  "#practice":"分野と答え方を選んで、数をこなす",
  "#patterns":"本番の「問い方の型」ごとのコツを知る",
  "#play":"同じ問題を別の遊び方で（飽きたとき）",
  "#test":"10問の小テスト（ライフ制）",
  "#mock":"本番と同じ60問・90分の通し練習",
  "#notebook":"間違えた問題を解き直す",
  "#marks":"自分で付けた「また見たい」から見直す"
};
/* 似ている機能のまとまり（比較表と、各画面の「似た機能」リンクに使う） */
const SIMILAR = [
  {title:"計算", rows:[["#calcbook","初めて学ぶ計算・表の読み取り","公式→例題→4択を順に。3問連続正解でクリア"],["#formula","式を忘れたとき・確認したいとき","80の公式を調べる辞書。図と例題つき"],["#drill","解き方は分かった。速く解けるようにしたい","数字が毎回変わる計算をたくさん解く"]]},
  {title:"問題を解く", rows:[["#practice","毎日の演習","分野と答え方（説明→用語など）を選んで5〜20問"],["#patterns","本番の問い方に慣れたい","「〜はどれか」「誤っているもの」など型ごとのコツ"],["#play","いつもの演習に飽きた","ヒント・誤り探し・サバイバルなど別の形式"],["#test","さっと力試し","10問・ライフ3の小テスト"],["#mock","本番の練習","60問・90分。時間配分も練習する"]]},
  {title:"用語", rows:[["#terms","用語の意味を調べる","説明・図・覚え方つきの辞書"],["#glossary","英字の略語を調べる","正式名称と意味。意味からも探せる"],["#cards","すきま時間に暗記","めくる・聞き流す"],["#game","分類で覚えたい","用語をグループに仕分ける"],["#body","手を動かして覚えたい","積む・つなぐ・表・SQL・回路などのパズル"]]},
  {title:"読んで理解する", rows:[["#notes","分野の要点をつかむ","分野ごとの要点を短く"],["#why","なぜその技術があるのか知りたい","困りごと→解決→弱点の流れで理解"]]},
  {title:"見直す", rows:[["#review","毎日の復習","間違えた問題が、間をあけて自動で出る"],["#notebook","間違えた問題をまとめて見る","間違えた問題の一覧と解き直し"],["#marks","自信のないものを見直す","自分で付けた理解度（また見たい など）から"]]}
];
/* 目的から選ぶ：やりたいこと → おすすめの順番 */
const PURPOSE = [
  {k:"first", label:"初めて勉強する", note:"全体の流れをつかんでから、分野ごとに順番に読む。", route:[["#road","今の位置と次にやることを確認"],["#lessons","ステージ1から順にカードを読む"],["#notes","読んだ分野の要点を見直す"]]},
  {k:"words", label:"用語を覚えたい", note:"意味を理解 → くり返し → 仕分けで確認、の順が定着しやすい。", route:[["#why","なぜその技術があるかを読む"],["#cards","単語カードでくり返す"],["#game","仕分けゲームで分類を確かめる"]]},
  {k:"calc", label:"計算が苦手", note:"式を覚えるより、例題で解き方を見てから自分で解くのが近道。", route:[["#calcbook","公式→例題→自分で解くを1つずつ"],["#drill","クリアした計算を速く解く"],["#formula","忘れた式はここで引く"]]},
  {k:"solve", label:"問題を解きたい", note:"まず問い方の型を知ってから、数をこなす。", route:[["#patterns","よく出る問い方の型とコツ"],["#practice","分野と答え方を選んで10問"],["#notebook","間違えた問題を解き直す"]]},
  {k:"exam", label:"試験が近い", note:"本番形式で時間配分を確かめ、間違えたところだけを詰める。", route:[["#mock","60問・90分の模擬試験"],["#notebook","間違えた問題を解き直す"],["#marks","「また見たい」を見直す"]]},
  {k:"short", label:"5分だけ", note:"短い時間なら、1つだけ選んでサッと。", route:[["#review","今日の復習（自動で出る）"],["#cards","単語カードを数枚"],["#test","10問の小テスト"]]}
];
const byGo = go => MENU.find(m => m.go === go);
const titleOf = go => byGo(go)?.title || ({"#review":"復習ボックス","#lessons":"レッスン"})[go] || go;

/* ---------- ホームの練習メニュー：段階ごとに ---------- */
const baseTileGrid = tileGrid;
tileGrid = function(items){
  if(items !== MENU) return baseTileGrid(items);
  const wrap = document.createElement("div");
  wrap.className = "mg-wrap";
  const used = new Set();
  STAGES.forEach(st => {
    const L = st.items.map(byGo).filter(Boolean);
    if(!L.length) return;
    L.forEach(m => used.add(m.go));
    const sec = document.createElement("section");
    sec.className = "mg-stage";
    sec.innerHTML = `<div class="mg-head"><span class="mg-no">${st.no}</span><div><b>${st.title}</b><span class="small muted">${st.when}</span></div></div>`;
    const g = baseTileGrid(L);
    g.querySelectorAll(".tile").forEach((t, i) => { const r = ROLE[L[i].go]; if(r){ const s = document.createElement("span"); s.className = "tile-role"; s.textContent = r; t.querySelector("b").after(s); } });
    sec.appendChild(g);
    wrap.appendChild(sec);
  });
  const rest = MENU.filter(m => !used.has(m.go));
  if(rest.length){ const sec = document.createElement("section"); sec.className = "mg-stage"; sec.innerHTML = `<div class="mg-head"><span class="mg-no">＋</span><div><b>そのほか</b></div></div>`; sec.appendChild(baseTileGrid(rest)); wrap.appendChild(sec); }
  /* 段階ごとに折りたためるように（状態は覚えておく） */
  const closed = (S.ui ||= {}).mgClosed ||= {};
  wrap.querySelectorAll(".mg-stage").forEach((sec, i) => {
    const key = (STAGES[i] || {}).key || "rest", head = sec.querySelector(".mg-head"), grid = sec.querySelector(".tiles");
    head.setAttribute("role", "button"); head.tabIndex = 0;
    const sync = () => { const c = !!closed[key]; grid.hidden = c; head.setAttribute("aria-expanded", String(!c)); head.dataset.open = c ? "▸" : "▾"; };
    const tog = () => { closed[key] = !closed[key]; save(); sync(); };
    head.onclick = tog; head.onkeydown = ev => { if(ev.key === "Enter" || ev.key === " "){ ev.preventDefault(); tog(); } };
    sync();
  });
  /* 目的から選ぶ */
  const pick = document.createElement("div");
  pick.className = "mg-purpose";
  pick.innerHTML = `<p class="mg-ph"><b>今日は何をする？</b><span class="small muted">目的を選ぶと、おすすめの順番が出ます</span></p><div class="mg-pchips">${PURPOSE.map(x => `<button type="button" class="chip" data-p="${x.k}" aria-pressed="false">${x.label}</button>`).join("")}</div><div class="mg-route" hidden></div>`;
  const box = pick.querySelector(".mg-route");
  pick.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
    const on = b.getAttribute("aria-pressed") === "true";
    pick.querySelectorAll("[data-p]").forEach(x => x.setAttribute("aria-pressed", "false"));
    if(on){ box.hidden = true; return; }
    b.setAttribute("aria-pressed", "true");
    const x = PURPOSE.find(y => y.k === b.dataset.p);
    box.hidden = false;
    box.innerHTML = `<p class="small">${esc(x.note)}</p><ol>${x.route.map(([g, what], i) => `<li><button type="button" class="mg-step" data-go="${g}"><span class="mg-sn">${i + 1}</span><span><b>${esc(titleOf(g))}</b><span class="small muted">${esc(what)}</span></span><span class="mg-go">→</span></button></li>`).join("")}</ol>`;
    box.querySelectorAll("[data-go]").forEach(y => y.onclick = () => go(y.dataset.go));
  });
  const cmp = document.createElement("details");
  cmp.className = "mg-cmp";
  cmp.innerHTML = `<summary>似ている機能、どれを使う？</summary>${SIMILAR.map(s => `<h4>${s.title}</h4><div class="mg-rows">${s.rows.map(([go, when, what]) => `<button type="button" class="mg-row" data-go="${go}"><b>${esc(titleOf(go))}</b><span class="mg-when">${esc(when)}</span><span class="small muted">${esc(what)}</span></button>`).join("")}</div>`).join("")}`;
  cmp.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  wrap.prepend(cmp);
  wrap.prepend(pick);
  return wrap;
};

/* ---------- 各画面の上に「この画面の役割」と「似た機能」 ---------- */
function strip(goKey){
  const grp = SIMILAR.find(s => s.rows.some(r => r[0] === goKey));
  const me = grp?.rows.find(r => r[0] === goKey);
  const role = ROLE[goKey] || me?.[2];
  if(!role) return null;
  const d = document.createElement("div");
  d.className = "mg-strip";
  const others = grp ? grp.rows.filter(r => r[0] !== goKey) : [];
  d.innerHTML = `<p><b>この画面の役割</b>${esc(role)}</p>${others.length ? `<p class="mg-sib"><span class="small muted">似た機能：</span>${others.map(([go, when]) => `<button type="button" class="mg-chip" data-go="${go}" title="${esc(when)}">${esc(titleOf(go))}<small>${esc(when)}</small></button>`).join("")}</p>` : ""}`;
  d.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  return d;
}
const keys = new Set([...Object.keys(ROLE), "#review"]);
keys.forEach(go => {
  const k = go.slice(1), fn = ROUTES[k];
  if(typeof fn !== "function" || k === "home") return;
  ROUTES[k] = function(...a){
    const r = fn.apply(this, a);
    try{
      if(S.ui?.mgStrip === "off") return r;
      const app = document.getElementById("app"), head = app.querySelector(".pagehead");
      const s = strip(go);
      if(s && !app.querySelector(".mg-strip")){ if(head) head.after(s); else app.prepend(s); }
    }catch(e){}
    return r;
  };
});
window.MG_STAGES = STAGES; window.MG_ROLE = ROLE;
})();
