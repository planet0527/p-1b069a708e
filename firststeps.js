/* はじめての人向けの案内
   1. 各画面を初めて開いたとき、「この画面でできること」を1回だけ表示
   2. ホーム：まだ記録が少ない人には「まずはこれだけ」を出し、記録のグラフなどは折りたたむ
   3. アプリ内の言葉（XP・ステージ・復習ボックスなど）の説明 */
(() => {
if(typeof ROUTES === "undefined" || typeof S === "undefined") return;
const app = document.getElementById("app");
const TIPS = {
 lessons:["レッスン一覧", "上から順にステージを進めます。1つのステージは5〜9枚のカード。カードごとに「予想 → 図で確認 → 1問」の流れです。▾で中身を見て、好きなカードから始めることもできます。"],
 practice:["問題演習", "分野と問題数を選んで「スタート」を押すだけ。問題の種類などは「くわしい設定」で変えられます。わからない問題は「🤷 わからない」で答えを見てOK。"],
 drill:["計算ドリル", "試験によく出る計算（稼働率・伝送時間・損益分岐点など）を、数字を変えてくり返し練習します。「ヒント」で解き方を1段階ずつ見られます。"],
 game:["仕分けゲーム", "出てくる言葉を、正しいグループに分けるゲームです。似た用語の区別が自然に身につきます。"],
 review:["復習ボックス", "レッスンで間違えたカードが、日をあけて自動で戻ってくる場所です。出題がない日は空っぽでOK。"],
 test:["ボス戦", "10問の腕試し。3回間違えると終わりです。ヒントは使えません。レッスンをいくつか終えてから挑戦しましょう。"],
 terms:["用語ずかん", "試験に出る用語を図つきでまとめた辞書です。★の数は出やすさ。「かくして覚える」で自分テストもできます。"],
 glossary:["略語ずかん", "VPN・DNSのような英字の略語を、正式名称と意味で調べられます。"],
 guide:["攻略ガイド", "試験の形・時間配分・解き方のコツをまとめた読みものです。「動かして理解する」では図を動かして確かめられます。"],
 notebook:["間違いノート", "間違えた問題が自動でたまる場所です。ここから解き直すと、苦手がどんどん減っていきます。"],
 cards:["単語カード", "表に用語、裏に意味。めくって「覚えた／まだ」で仕分けます。すきま時間向きです。"],
 listen:["聞き流し", "用語と意味を読み上げます。移動中や家事をしながら耳で覚えたいときに。"],
 mock:["模擬試験", "本番と同じ60問・90分の練習です。途中でやめても続きから再開できます。最初は点数を気にせず、形に慣れるのが目的です。"]
};
const seen = () => ((S.ui ||= {}).seenTips ||= {});
function tipFor(route){
  const key = route.startsWith("lesson-") ? null : route;
  const t = key && TIPS[key];
  if(!t || seen()[key]) return null;
  const el = document.createElement("section");
  el.className = "panel first-tip";
  el.setAttribute("role", "note");
  el.innerHTML = `<div class="row between"><b>はじめての「${t[0]}」</b><button type="button" class="btn small-btn">わかった</button></div><p class="small">${t[1]}</p>`;
  el.querySelector("button").onclick = () => { seen()[key] = true; save(); el.remove(); };
  return el;
}
Object.keys(TIPS).forEach(k => {
  const base = ROUTES[k];
  if(typeof base !== "function") return;
  ROUTES[k] = function(){
    base.apply(this, arguments);
    if(k === "practice" && typeof PR !== "undefined" && PR.set) return;       // 解いている最中は出さない
    if(k === "mock" && app.querySelector(".opt")) return;
    const tip = tipFor(k);
    if(!tip) return;
    const anchor = app.querySelector(":scope > .page-head, :scope > .pagehead, :scope > header") || app.querySelector(".page-tools");
    if(anchor) anchor.after(tip); else app.prepend(tip);
  };
});

/* ---------- ホーム：はじめの数日は「まずはこれだけ」 ---------- */
const isNew = () => Object.keys(S.log || {}).length < 15 && Object.values(S.cards || {}).filter(c => c && c.ok).length < 5;
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  if(!isNew()) return;
  /* はじめのうちは情報を絞る：使い方ガイドは「まずはこれだけ」と重なるので出さず、記録が必要なおすすめも隠す */
  app.querySelectorAll(".tour-card, .rec-card").forEach(el => el.remove());
  const blocks = [...app.querySelectorAll(".block")];
  const byTitle = t => blocks.find(b => b.querySelector(".block-h h2")?.textContent === t);
  /* 記録のブロックは、記録がたまるまで折りたたむ */
  const recBlock = byTitle("学習の記録");
  if(recBlock && !recBlock.querySelector(".fold-note")){
    const body = [...recBlock.children].filter(c => !c.classList.contains("block-h"));
    const det = document.createElement("details");
    det.className = "panel fold-note";
    det.innerHTML = `<summary>カレンダーや苦手分析を見る <span class="small muted">（解くほど増えていきます）</span></summary>`;
    body.forEach(c => det.appendChild(c));
    recBlock.appendChild(det);
  }
  /* 「まずはこれだけ」 */
  const todayB = byTitle("今日やること");
  if(todayB && !app.querySelector(".start-here")){
    const el = document.createElement("section");
    el.className = "panel start-here";
    el.innerHTML = `<b>まずはこれだけ</b>
      <ol class="start-steps">
        <li><span>レッスンのステージ1を1枚やってみる</span><button type="button" class="btn primary" data-go="#lessons">開く</button></li>
        <li><span>問題演習を5問だけ解いてみる</span><button type="button" class="btn" data-pr>5問</button></li>
        <li><span>わからない言葉は用語ずかんで調べる</span><button type="button" class="btn" data-go="#terms">開く</button></li>
      </ol>
      <p class="small muted">これ以外のメニューは、慣れてきてからで大丈夫です。</p>`;
    el.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
    el.querySelector("[data-pr]").onclick = () => {
      if(typeof PR === "undefined" || typeof practiceSet !== "function") return go("#practice");
      Object.assign(PR, {sec:"all", src:"mix", filter:"all", count:5});
      const list = practiceSet(); if(list.length) startSet(list); else go("#practice");
    };
    todayB.querySelector(".block-h").after(el);
  }
};

/* ---------- アプリ内の言葉 ---------- */
const WORDS = [
 ["XP", "経験値。問題を解いたりレッスンを進めたりするとたまり、レベルが上がります。"],
 ["ステージ", "レッスンの単元。試験の10分野に1つずつあります。"],
 ["カード", "レッスンの1回分。図と説明と確認問題がセットになっています。"],
 ["復習ボックス", "レッスンで間違えたカードが、日をあけて戻ってくる場所。"],
 ["間違いノート", "問題演習などで間違えた問題がたまる場所。"],
 ["今日の解き直し", "間違えた問題が、1日後・3日後・7日後にもう一度出るしくみ。"],
 ["ボス戦", "10問の腕試し。3回間違えると終了。"],
 ["連続学習", "毎日少しでも勉強した日が何日続いているか。"],
 ["おやすみチケット", "1日休んでも連続学習が途切れないようにするチケット。"],
 ["★（星）", "用語ずかんでの出やすさ。★3つが最も出やすい。"]
];
const base2 = ROUTES.home;
ROUTES.home = function(){
  base2.apply(this, arguments);
  const box = document.getElementById("settingsBox");
  if(box && !box.querySelector(".app-words")){
    const d = document.createElement("details");
    d.className = "app-words sub-sec";
    d.innerHTML = `<summary><b>アプリで使う言葉の意味</b></summary><dl>${WORDS.map(([w, m]) => `<div><dt>${w}</dt><dd>${m}</dd></div>`).join("")}</dl>`;
    box.appendChild(d);
  }
};
})();
