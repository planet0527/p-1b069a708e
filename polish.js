/* 学びやすさの仕上げ
   1. 画面上部の道具バー：浮いたボタンが選択肢や本文に重ならないよう、「戻る」の横にまとめる
   2. ホームの「今日のおすすめ」：記録から苦手な分野・手をつけていない分野を選び、すぐ10問解ける */
(() => {
const app = document.getElementById("app");
if(!app) return;
const MEMO_ON = ["drill","practice","mock","test","lesson-","review"];

/* ---------- 1. 道具バー ---------- */
function addTools(){
  const back = app.querySelector(":scope > .back-nav");
  if(!back || back.parentElement.classList.contains("page-tools")) { syncBody(); return; }
  const bar = document.createElement("div");
  bar.className = "page-tools";
  back.before(bar);
  bar.appendChild(back);
  const right = document.createElement("div");
  right.className = "page-tools-r";
  const v = (location.hash || "#home").slice(1);
  if(document.querySelector(".reference-fab")){
    const r = document.createElement("button");
    r.type = "button"; r.className = "tool-btn"; r.textContent = "📖 学習メモ";
    r.setAttribute("aria-label", "学習メモ（攻略ガイドの要点）を開く");
    r.onclick = () => document.querySelector(".reference-fab")?.click();
    right.appendChild(r);
  }
  if(document.getElementById("memoFab") && MEMO_ON.some(x => v === x || (x.endsWith("-") && v.startsWith(x)))){
    const m = document.createElement("button");
    m.type = "button"; m.className = "tool-btn"; m.textContent = "✎ 計算メモ";
    m.setAttribute("aria-label", "手書きの計算メモを開く");
    m.onclick = () => document.getElementById("memoFab")?.click();
    right.appendChild(m);
  }
  bar.appendChild(right);
  syncBody();
}
function syncBody(){ document.body.classList.toggle("tools-on", !!app.querySelector(".page-tools, .home-memo")); }
new MutationObserver(addTools).observe(app, {childList:true});
addTools();

/* ---------- 2. 今日のおすすめ ---------- */
function recommend(){
  if(typeof secRates !== "function" || typeof SECTIONS === "undefined") return null;
  const rates = secRates();
  const rows = SECTIONS.map(s => { const r = rates[s.id] || {ids:0, right:0}; return {s, n:r.ids, rate:r.ids ? r.right / r.ids : null}; });
  const tried = rows.filter(r => r.n >= 3).sort((a, b) => a.rate - b.rate);
  const weak = tried.find(r => r.rate < .7);
  if(weak) return {...weak, why:`正答率 ${Math.round(weak.rate * 100)}%（${weak.n}問）。いちばん伸びしろがある分野です。`, filter:"all"};
  const fresh = rows.filter(r => r.n < 3).sort((a, b) => a.n - b.n)[0];
  if(fresh) return {...fresh, why: fresh.n ? `まだ${fresh.n}問しか解いていない分野です。` : "まだ解いていない分野です。まずは10問で様子を見ましょう。", filter:"unseen"};
  const low = tried[0];
  return low ? {...low, why:`正答率 ${Math.round(low.rate * 100)}%。全体の中では低めの分野です。`, filter:"all"} : null;
}
function recCard(){
  const r = recommend();
  if(!r) return null;
  const el = document.createElement("section");
  el.className = "panel rec-card";
  el.style.setProperty("--c", (typeof COLORS !== "undefined" && COLORS[r.s.id]) || "var(--accent)");
  el.innerHTML = `<div class="row between"><b>今日のおすすめ</b><span class="pill">苦手から10問</span></div>
    <p class="rec-sec">${r.s.title}</p><p class="small">${r.why}</p>
    <button type="button" class="btn primary wide">この分野を10問解く</button>
    <p class="small muted">記録をもとに毎回選び直します。苦手な分野を優先して解くと、点数が伸びやすくなります。</p>`;
  el.querySelector("button").onclick = () => {
    if(typeof PR === "undefined" || typeof practiceSet !== "function") return go("#practice");
    PR.sec = r.s.id; PR.src = "mix"; PR.filter = r.filter; PR.count = 10;
    let list = practiceSet();
    if(!list.length){ PR.filter = "all"; list = practiceSet(); }
    startSet(list);
  };
  return el;
}
if(typeof ROUTES !== "undefined" && ROUTES.home){
  const baseHome = ROUTES.home;
  ROUTES.home = function(){
    baseHome.apply(this, arguments);
    const card = recCard();
    const today = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "今日やること");
    if(card && today) today.querySelector(".block-h").after(card);
    /* ホームでは「学習メモ」を上部のチップに置き、本文に重ならないようにする */
    const chips = app.querySelector(".ht-chips");
    if(chips && document.querySelector(".reference-fab") && !chips.querySelector(".home-memo")){
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip-lg home-memo"; b.textContent = "📖 メモ";
      b.setAttribute("aria-label", "学習メモを開く");
      b.onclick = () => document.querySelector(".reference-fab")?.click();
      chips.prepend(b);
    }
    syncBody();
  };
}
})();
