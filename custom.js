/* 設定：自分好みにカスタマイズ
   見た目（テーマ・色・行間・動き・マスコット）、ホームに出すもの、問題のサポート、学習のペースを選べる。 */
(() => {
if(typeof S === "undefined" || typeof ROUTES === "undefined") return;
const app = document.getElementById("app");
const C = () => ((S.ui ||= {}).cfg ||= {});
const DEF = {theme:"auto", accent:"blue", spacing:"normal", motion:"on", mascot:"on", gloss:"on", tap:"on", notesOpen:"off",
  sfx:"on", vol:"mid", tapSfx:"off", vib:"on", streak:"on", lucky:"on", breakTip:"on",
  homeNudge:"on", homeMenu:"on", homeRoad:"on", homeRec:"on", homeNotice:"on"};
const get = k => C()[k] ?? DEF[k];

/* ---------- 反映 ---------- */
function apply(){
  const r = document.documentElement;
  const th = get("theme");
  if(th === "auto") delete r.dataset.theme; else r.dataset.theme = th;
  r.dataset.accent = get("accent");
  r.dataset.spacing = get("spacing");
  r.dataset.motion = get("motion");
  r.dataset.mascot = get("mascot");
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta){ const dark = th === "dark" || (th === "auto" && matchMedia("(prefers-color-scheme: dark)").matches); meta.content = dark ? "#11161f" : "#2b59c3"; }
}
apply();

/* 紙吹雪などの動き */
if(typeof burst === "function"){ const b0 = burst; burst = function(){ if(get("motion") === "off") return; return b0.apply(this, arguments); }; }
/* 略語の正式名称の自動表示 */
if(typeof glosser === "function"){ const g0 = glosser; glosser = function(){ if(get("gloss") === "off") return h => String(h); return g0.apply(this, arguments); }; }
/* 「ほかの選択肢はどういう意味？」を最初から開く */
if(typeof optionNotes === "function"){ const o0 = optionNotes; window.optionNotes = optionNotes = function(q){ const h = o0(q); return get("notesOpen") === "on" ? h.replace('<details class="opt-notes">', '<details class="opt-notes" open>') : h; }; }

/* ---------- ホームに出すもの ---------- */
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const blockOf = t => [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === t);
  if(get("homeNudge") === "off") app.querySelectorAll(".mot-card").forEach(e => e.remove());
  if(get("homeMenu") === "off") blockOf("練習メニュー")?.remove();
  if(get("homeRoad") === "off") blockOf("合格への道")?.remove();
  if(get("homeRec") === "off") blockOf("学習の記録")?.remove();
  if(get("homeNotice") === "off") app.querySelectorAll(":scope > .callout").forEach(e => e.remove());
  addPanel();
};

/* ---------- 設定画面 ---------- */
const OPTS = [
  ["見た目", [
    ["theme", "テーマ", [["auto","スマホに合わせる"],["light","ライト"],["dark","ダーク"]]],
    ["accent", "テーマカラー", [["blue","青"],["green","緑"],["orange","オレンジ"],["pink","ピンク"],["purple","紫"]]],
    ["spacing", "行間", [["normal","ふつう"],["wide","ゆったり"]]],
    ["mascot", "マスコット", [["on","表示"],["off","かくす"]]]
  ]],
  ["演出と効果音", [
    ["sfx", "効果音", [["on","あり"],["off","なし"]]],
    ["vol", "音量", [["low","小"],["mid","中"],["high","大"]]],
    ["tapSfx", "ボタンを押したときの音", [["off","なし"],["on","あり"]]],
    ["motion", "パーティクル・紙吹雪・動き", [["on","あり"],["off","なし"]]],
    ["vib", "振動（対応スマホのみ）", [["on","あり"],["off","なし"]]],
    ["streak", "連続正解のコンボ表示", [["on","あり"],["off","なし"]]],
    ["lucky", "ときどき出るラッキーボーナス", [["on","あり"],["off","なし"]]],
    ["breakTip", "長く続けたときの気分転換の提案", [["on","あり"],["off","なし"]]]
  ]],
  ["ホームに出すもの", [
    ["homeNudge", "今日のひと押し", [["on","出す"],["off","出さない"]]],
    ["homeMenu", "練習メニュー", [["on","出す"],["off","出さない"]]],
    ["homeRoad", "合格への道", [["on","出す"],["off","出さない"]]],
    ["homeRec", "学習の記録", [["on","出す"],["off","出さない"]]],
    ["homeNotice", "試験日程のお知らせ", [["on","出す"],["off","出さない"]]]
  ]],
  ["問題のサポート", [
    ["gloss", "略語の正式名称を自動で表示", [["on","する"],["off","しない"]]],
    ["tap", "問題文の用語をタップで意味表示", [["on","する"],["off","しない"]]],
    ["notesOpen", "「ほかの選択肢の意味」を最初から開く", [["off","閉じておく"],["on","開いておく"]]]
  ]]
];
function addPanel(){
  const box = document.getElementById("settingsBox");
  if(!box || box.querySelector(".custom-set")) return;
  const sec = document.createElement("div");
  sec.className = "custom-set sub-sec";
  const pace = () => {
    const m = (S.ui.mot ||= {}), pr = (S.ui.pr ||= {});
    return `<div class="cset-g"><b class="cset-h">学習のペース</b>
      <div class="setrow"><span>1日の最低ライン</span><div class="chips">${[3,5,10].map(n => `<button type="button" class="chipbtn" data-min="${n}" aria-pressed="${(m.min || 3) === n}">${n}問</button>`).join("")}</div></div>
      <div class="setrow"><span>問題演習の問題数（最初の選択）</span><div class="chips">${[5,10,20].map(n => `<button type="button" class="chipbtn" data-cnt="${n}" aria-pressed="${(pr.count || 10) === n}">${n}問</button>`).join("")}</div></div>
      <div class="setrow"><span>出題の傾向</span><div class="chips">${[["even","ランダム"],["weak","苦手を多めに"],["review","間違い・未回答を優先"]].map(([k, l]) => `<button type="button" class="chipbtn" data-bias="${k}" aria-pressed="${(S.ui.bias || "weak") === k}">${l}</button>`).join("")}</div></div></div>`;
  };
  const draw = () => {
    sec.innerHTML = `<h3 class="cset-title">カスタマイズ</h3><p class="small muted">選ぶとすぐに反映されます。</p>
      ${OPTS.map(([g, rows]) => `<div class="cset-g"><b class="cset-h">${g}</b>${rows.map(([k, lab, opts]) => `<div class="setrow"><span>${lab}</span><div class="chips">${opts.map(([v, l]) => `<button type="button" class="chipbtn${k === "accent" ? " swatch sw-" + v : ""}" data-k="${k}" data-v="${v}" aria-pressed="${get(k) === v}">${l}</button>`).join("")}</div></div>`).join("")}</div>`).join("")}
      ${pace()}
      <button type="button" class="btn" data-reset>見た目と表示を最初の設定に戻す</button>`;
    sec.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { C()[b.dataset.k] = b.dataset.v; save(); apply(); draw(); if(window.JUICE && /^(sfx|vol)$/.test(b.dataset.k)) JUICE.preview(); });
    sec.querySelectorAll("[data-min]").forEach(b => b.onclick = () => { (S.ui.mot ||= {}).min = +b.dataset.min; save(); draw(); });
    sec.querySelectorAll("[data-cnt]").forEach(b => b.onclick = () => { (S.ui.pr ||= {}).count = +b.dataset.cnt; if(typeof PR !== "undefined") PR.count = +b.dataset.cnt; save(); draw(); });
    sec.querySelectorAll("[data-bias]").forEach(b => b.onclick = () => { S.ui.bias = b.dataset.bias; save(); draw(); });
    sec.querySelector("[data-reset]").onclick = () => { S.ui.cfg = {}; save(); apply(); render(); };
  };
  draw();
  const first = box.querySelector(".sub-sec");
  first ? first.before(sec) : box.appendChild(sec);
}
})();
