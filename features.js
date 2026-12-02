/* 追加の機能
   1. 合格までのペース：試験日から、1日に何枚・何問やればよいかを自動で計算
   2. この1週間のふりかえり：学習した日数・解いた問題・克服した問題
   3. ホーム画面に追加（アプリとしてインストール）ボタン
   4. キーボード操作：1〜4で選択肢、Enterで次へ（パソコンやタブレット向け） */
(() => {
if(typeof ROUTES === "undefined" || typeof S === "undefined") return;
const app = document.getElementById("app");
const blockOf = t => [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === t);
const dayKey = n => { const d = new Date(); d.setDate(d.getDate() - n); return dstr(d); };

/* ---------- 1. 合格までのペース ---------- */
function paceCard(){
  const el = document.createElement("section");
  el.className = "panel pace-card";
  const D = typeof examDays === "function" ? examDays() : null;
  const learnedN = CARDS.filter((c, i) => typeof learned === "function" && learned(i)).length;
  const remCards = CARDS.length - learnedN;
  const orig = QBANK.filter(q => !q.kind && !q.diff);
  const seenOrig = orig.filter(q => S.log?.[q.id]).length;
  const remQ = orig.length - seenOrig;
  if(D === null || D < 0){
    el.innerHTML = `<b>合格までのペース</b><p class="small">試験日を入れると、1日に何枚・何問やればよいかを自動で計算します。</p>
      <label class="setrow"><span>試験日</span><input type="date" class="search" style="width:auto" data-exam></label>
      <p class="small muted">まだ決まっていなければ、目標の日でもOK。あとから設定で変えられます。</p>`;
    el.querySelector("[data-exam]").onchange = e => { S.examDate = e.target.value || null; save(); render(); };
    return el;
  }
  const study = Math.max(1, D - 7);          // 最後の7日は模擬試験と総復習にあてる
  const perCard = Math.ceil(remCards / study), perQ = Math.ceil(remQ / study);
  const done = Math.round((learnedN + seenOrig) / (CARDS.length + orig.length) * 100);
  el.innerHTML = `<div class="row between"><b>合格までのペース</b><span class="pill">試験まで${D}日</span></div>
    <div class="pace-bar"><i style="width:${done}%"></i></div>
    <p class="small muted">レッスン ${learnedN}/${CARDS.length}枚・オリジナル問題 ${seenOrig}/${orig.length}問（${done}%）</p>
    ${D > 7 ? `<p class="pace-goal">1日の目安：<b>レッスン${perCard}枚</b>＋<b>問題${perQ}問</b></p>
    <p class="small">このペースなら、試験の7日前までに全部ひと通り終わります。最後の7日は模擬試験と間違いノートの解き直しにあてましょう。</p>`
    : `<p class="pace-goal">ラストスパート：<b>模擬試験</b>と<b>間違いノート</b>を中心に</p><p class="small">新しいことを広げるより、間違えた問題を確実に解けるようにするのが得点への近道です。</p>`}`;
  return el;
}

/* ---------- 2. この1週間のふりかえり ---------- */
function weekCard(){
  let days = 0, qs = 0, grow = 0;
  for(let n = 0; n < 7; n++){ const k = dayKey(n); if(typeof activeOn === "function" && activeOn(k)) days++; qs += S.qday?.[k] || 0; grow += S.grow?.[k] || 0; }
  let prevQ = 0; for(let n = 7; n < 14; n++) prevQ += S.qday?.[dayKey(n)] || 0;
  if(!days && !qs) return null;
  const el = document.createElement("section");
  el.className = "panel week-card";
  const dots = Array.from({length:7}, (_, i) => { const k = dayKey(6 - i); const on = typeof activeOn === "function" && activeOn(k); const wd = "日月火水木金土"[new Date(k + "T00:00").getDay()]; return `<span class="${on ? "on" : ""}" title="${k}"><i></i>${wd}</span>`; }).join("");
  const msg = days >= 5 ? "すばらしい！ほぼ毎日続いています。" : days >= 3 ? "いいペースです。あと1日増やせると記憶がさらに定着します。" : "少しずつでOK。まずは週3日を目指しましょう。";
  el.innerHTML = `<div class="row between"><b>この1週間のふりかえり</b><span class="small muted">直近7日</span></div>
    <div class="week-dots">${dots}</div>
    <div class="week-nums"><div><b class="num">${days}</b><small>学習した日</small></div><div><b class="num">${qs}</b><small>解いた問題${prevQ ? `<br>（前の週 ${prevQ}）` : ""}</small></div><div><b class="num">${grow}</b><small>克服した問題</small></div></div>
    <p class="small">${msg}</p>`;
  return el;
}

/* ---------- 3. ホーム画面に追加 ---------- */
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function installRow(){
  if(standalone()) return null;
  const row = document.createElement("div");
  row.className = "install-set sub-sec";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  row.innerHTML = `<b>ホーム画面に追加</b><p class="small">アプリのように1タップで開けて、記録も消えにくくなります。</p>
    ${installEvt ? `<button type="button" class="btn primary wide" data-inst>ホーム画面に追加する</button>`
      : ios ? `<ol class="small"><li>Safariで開く</li><li>画面下の共有ボタン（□に↑）を押す</li><li>「ホーム画面に追加」を選ぶ</li></ol>`
      : `<p class="small">ブラウザのメニュー（︙）から「ホーム画面に追加」または「アプリをインストール」を選んでください。</p>`}`;
  row.querySelector("[data-inst]")?.addEventListener("click", async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; render(); });
  return row;
}

/* ---------- ホームに配置 ---------- */
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const rec = blockOf("学習の記録");
  if(rec){
    const head = rec.querySelector(".block-h");
    const w = weekCard(), p = paceCard();
    if(p) head.after(p);
    if(w) head.after(w);
  }
  const box = document.getElementById("settingsBox");
  if(box && !box.querySelector(".install-set")){ const r = installRow(); if(r) box.appendChild(r); }
};

/* ---------- 4. キーボード操作 ---------- */
document.addEventListener("keydown", e => {
  if(e.altKey || e.ctrlKey || e.metaKey || /input|textarea|select/i.test(document.activeElement?.tagName || "")) return;
  const opts = [...app.querySelectorAll(".opts")].pop();
  if(/^[1-9]$/.test(e.key) && opts){
    const b = opts.querySelectorAll(".opt")[+e.key - 1];
    if(b && !b.disabled){ b.click(); e.preventDefault(); }
  } else if(e.key === "Enter" && document.activeElement === document.body){
    const nx = [...app.querySelectorAll("button")].find(b => b.offsetParent && !b.disabled && /^(次の問題|次へ|結果を見る|次のカード)/.test(b.textContent.trim()));
    if(nx){ nx.click(); e.preventDefault(); }
  }
});
})();
