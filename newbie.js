/* はじめての人のホーム
   記録が少ないうち（firststeps.js と同じ基準）は、ホームを
   「このアプリの使い方（3ステップ）」＋「ほかの機能をすべて見る（折りたたみ）」＋設定 だけにする。
   ・3ステップは、終わったものに✓がつき、次にやることが1つだけ目立つ
   ・アプリの言葉（XP・理解度・合格力・称号など）の意味を、ホーム上部の「？」からいつでも見られる
   ・「最初から全部表示する」を選べば、いつでも元のホームに戻せる */
(() => {
if(typeof ROUTES === "undefined" || typeof S === "undefined" || !ROUTES.home) return;
const app = document.getElementById("app");
const ui = () => (S.ui ||= {});
const okCards = () => Object.values(S.cards || {}).filter(c => c && c.ok).length;
const answered = () => Object.keys(S.log || {}).length;
const isNew = () => answered() < 15 && okCards() < 5;

/* 3つ目のステップ「用語の説明を見る」は、用語ずかんを開くか、問題から用語の説明を開いたら完了 */
const markTerm = () => { if(!ui().nbTerm){ ui().nbTerm = 1; save(); } };
if(typeof ROUTES.terms === "function"){
  const bt = ROUTES.terms;
  ROUTES.terms = function(){ bt.apply(this, arguments); markTerm(); };
}
document.addEventListener("click", e => { if(e.target.closest && e.target.closest("[data-tj]")) markTerm(); }, true);

const WORDS = [
 ["科目A", "基本情報技術者試験の前半。60問・90分・4択で、1000点満点中600点以上で合格。このアプリはここを練習します。"],
 ["レッスン／ステージ", "教科書の代わり。ステージ（単元）ごとに、図つきのカードを読んで1問ずつ確かめます。"],
 ["カード", "レッスンの1回分。「予想 → 図で確認 → 1問」で1枚。1枚2〜3分。"],
 ["理解したカード", "レッスンで正解できたカードの数。ホームの「0/83」は「全部のカードのうち何枚か」を表します。"],
 ["問題演習", "試験と同じ4択問題。5問から気軽に解けます。"],
 ["復習ボックス", "レッスンで間違えたカードが、日をあけて自動で戻ってくる場所。空なら何もしなくてOK。"],
 ["間違いノート", "問題演習などで間違えた問題が自動でたまる場所。"],
 ["XP（経験値）", "解いたり読んだりするとたまるポイント。たまるとレベルが上がります（がんばった量の記録で、試験の点とは別です）。"],
 ["称号（IT見習い など）", "合格力に合わせて変わる呼び名。合格に近づくほど上がります。"],
 ["合格力", "分野ごとの正解率を、本番での出やすさで重みづけして出した、合格にどれだけ近いかの目安（0〜1000）。600が合格ラインの目安です。"],
 ["連続学習", "1日に少しでも勉強した日が何日続いているか。"],
 ["IRT", "本番の採点方式。問題ごとに配点の重みが違うので、正解数だけでは点が決まりません。アプリの点は目安です。"],
 ["下線つきの言葉", "問題文の下線の言葉をタップすると、その用語の説明が開きます。閉じれば問題にもどれます。"]
];
function wordsDialog(){
  const d = document.createElement("dialog");
  d.className = "tj-dlg nb-words";
  d.innerHTML = `<div class="tj-in"><h3>アプリで使う言葉</h3>
    <dl>${WORDS.map(([w, m]) => `<div><dt>${w}</dt><dd>${m}</dd></div>`).join("")}</dl>
    <button type="button" class="btn primary" data-close>閉じる</button></div>`;
  d.querySelector("[data-close]").onclick = () => d.close();
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", e => { if(e.target === d) d.close(); });
  document.body.appendChild(d);
  d.showModal ? d.showModal() : d.setAttribute("open", "");
}
window.NB_WORDS = wordsDialog;

function startFive(){
  if(typeof PR === "undefined" || typeof practiceSet !== "function" || typeof startSet !== "function") return go("#practice");
  Object.assign(PR, {sec:"all", src:"mix", filter:"all", count:5});
  const list = practiceSet(); if(list.length) startSet(list); else go("#practice");
}

function stepsCard(){
  const steps = [
    {done: Object.keys(S.cards || {}).length > 0, t:"レッスンを1枚読む", d:"図を見て、1問答えるだけ。2〜3分。", b:"読む", f:() => go("#lessons")},
    {done: answered() >= 5, t:"本番と同じ形の問題を5問解く", d:"まちがえてOK。答えたあとに解説が出ます。", b:"解く", f:startFive},
    {done: !!ui().nbTerm, t:"わからない言葉を調べる", d:"問題文の下線の言葉をタップするか、用語ずかんで。", b:"調べる", f:() => go("#terms")}
  ];
  const next = steps.findIndex(s => !s.done);
  const el = document.createElement("section");
  el.className = "panel nb-card";
  el.innerHTML = `<div class="row between"><b class="nb-title">はじめての3ステップ</b><button type="button" class="link-btn" data-words>言葉の意味？</button></div>
    <p class="small">このアプリは、基本情報技術者試験の<b>科目A</b>（4択60問）を、図と問題で少しずつ覚えるためのものです。記録はこのスマホの中だけに保存されます。</p>
    <ol class="nb-steps">${steps.map((s, i) => `<li class="${s.done ? "done" : i === next ? "now" : ""}">
      <span class="nb-mark" aria-hidden="true">${s.done ? "✓" : i + 1}</span>
      <span class="nb-txt"><b>${s.t}</b><small>${s.done ? "できました" : s.d}</small></span>
      <button type="button" class="btn${i === next ? " primary" : ""}" data-i="${i}">${s.done ? "もう一度" : s.b}</button></li>`).join("")}</ol>
    <p class="small muted">${next < 0 ? "3つともできました！ あとは毎日「今日やること」を進めればOKです。下の「ほかの機能」も開いてみましょう。" : "迷ったら、<b>色のついたボタン</b>だけ押せば大丈夫です。"}</p>`;
  el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => steps[+b.dataset.i].f());
  el.querySelector("[data-words]").onclick = wordsDialog;
  return el;
}

const base = ROUTES.home;
ROUTES.home = function(){
  base.apply(this, arguments);
  /* ホーム上部に「？ 言葉の意味」を常に出す（初心者でなくても使える） */
  const top = app.querySelector(".home-top");
  if(top && !top.querySelector(".nb-q")){
    const q = document.createElement("button");
    q.type = "button"; q.className = "nb-q"; q.textContent = "？ 言葉の意味";
    q.setAttribute("aria-label", "このアプリで使う言葉の意味を見る");
    q.onclick = wordsDialog;
    top.appendChild(q);
  }
  if(!isNew() || ui().fullHome || app.querySelector(".nb-card")) return;
  /* 古い「まずはこれだけ」は、この3ステップと同じ内容なので外す */
  app.querySelectorAll(".start-here, .tour-card").forEach(el => el.remove());
  const card = stepsCard();
  if(!top) return;
  top.after(card);
  const notice = app.querySelector(":scope > aside.callout");
  /* 残りを「ほかの機能」にたたむ（見た目・設定は外に残す） */
  const keep = el => el === card || el === notice || el.querySelector?.("#settingsBox") || el.id === "settingsBox" || /見た目|設定/.test(el.querySelector?.(":scope > summary")?.textContent || "");
  const rest = [];
  for(let el = card.nextElementSibling; el; el = el.nextElementSibling) if(!keep(el)) rest.push(el);
  if(!rest.length) return;
  const tail = notice || card;
  const det = document.createElement("details");
  det.className = "nb-more";
  if(ui().nbMoreOpen) det.open = true;
  det.innerHTML = `<summary><b>ほかの機能をすべて見る</b><small>今日やること・練習メニュー・学習の記録など。慣れてきたら開いてください</small></summary>`;
  const inner = document.createElement("div");
  inner.className = "nb-more-in";
  rest.forEach(el => inner.appendChild(el));
  const foot = document.createElement("p");
  foot.className = "small muted nb-foot";
  foot.innerHTML = `15問ほど解くと、ホームは自動でいつもの表示になります。<button type="button" class="link-btn" data-full>今すぐいつもの表示にする</button>`;
  foot.querySelector("[data-full]").onclick = () => { ui().fullHome = 1; save(); render(); };
  inner.appendChild(foot);
  det.appendChild(inner);
  det.addEventListener("toggle", () => { ui().nbMoreOpen = det.open; save(); });
  tail.after(det);
};

/* 設定：はじめての表示に戻す */
const base2 = ROUTES.home;
ROUTES.home = function(){
  base2.apply(this, arguments);
  const box = document.getElementById("settingsBox");
  if(!box || box.querySelector(".nb-set")) return;
  const row = document.createElement("div");
  row.className = "nb-set sub-sec";
  row.innerHTML = `<label class="row between"><span><b>はじめての人向けホーム</b><br><small class="muted">記録が少ないあいだ、ホームを「3ステップ」だけのすっきり表示にします。</small></span><input type="checkbox" ${ui().fullHome ? "" : "checked"}></label>`;
  row.querySelector("input").onchange = e => { ui().fullHome = e.target.checked ? 0 : 1; save(); render(); };
  box.appendChild(row);
};
})();
