/* 攻略ガイドを2ページに分ける
   ・#guide      ：「1 まずはここから」「3 試験の直前に」だけ（読みやすく）
   ・#guidedeep  ：「2 もっと深く理解する」（図を動かす・例で確かめる）だけ
   ガイドの中身（renderGuide）はそのまま。表示するときに分ける。
   guideGo(見出し) で、その項目がある場所（ガイド／深く理解する／計算のきほん／数学ずかん）へ飛べる。 */
(() => {
if(typeof renderGuide !== "function" || typeof ROUTES === "undefined") return;
const MOVED = {"計算問題が苦手な人のための6つのコツ":"#calcbasics","計算前の単位チェック":"#calcbasics","公式を使う前に、条件を確認する":"#calcbasics","計算問題は「型」で解く":"#calcbasics","計算問題の前に：中学数学の道具箱":"#math"};
const DEEP_TITLE = "もっと深く理解する（図・動く図・例）";
/* host の子要素を、グループ番号（1,2,3）ごとに分ける */
const split = host => {
  const out = {1:[], 2:[], 3:[], heads:{}};
  let g = 0;
  [...host.children].forEach(el => {
    if(el.classList.contains("guide-group")){ g = Number(el.querySelector(".num")?.textContent) || g; out.heads[g] = el; return; }
    if(g && el.matches("section.guide")) out[g].push(el);
  });
  return out;
};
let DEEP = null;
const deepSet = () => {
  if(DEEP) return DEEP;
  DEEP = new Set();
  try{ const tmp = document.createElement("div"); renderGuide(tmp); split(tmp)[2].forEach(s => DEEP.add(s.querySelector("h2")?.textContent.trim())); }catch(e){}
  return DEEP;
};
const routeFor = t => MOVED[t] || (deepSet().has(t) ? "#guidedeep" : "#guide");
window.guideRouteFor = routeFor;
window.guideGo = (title, cb) => {
  const r = routeFor(title);
  go(r);
  let n = 0;
  const find = () => {
    const h = [...document.querySelectorAll("#app section h2, #app .mz-card summary")].find(x => x.textContent.trim().includes(title));
    if(!h){ if(n++ < 25) setTimeout(find, 60); return; }
    const sec = h.closest("section, details"); if(sec && sec.tagName === "DETAILS") sec.open = true;
    sec?.querySelectorAll("details.usage").forEach(d => { if(!d.open && sec.querySelectorAll("details.usage").length === 1) d.open = true; });
    (sec || h).scrollIntoView({block:"start"});
    if(cb) cb(sec);
  };
  setTimeout(find, 60);
};

/* 不要なグループの見出し・目次ボタンを取り除く */
const prune = (host, keep) => {
  const parts = split(host);
  [1, 2, 3].filter(g => !keep.includes(g)).forEach(g => { parts[g].forEach(s => s.remove()); parts.heads[g]?.remove(); });
  const titles = new Set([1, 2, 3].filter(g => keep.includes(g)).flatMap(g => parts[g].map(s => s.querySelector("h2")?.textContent.trim())));
  host.querySelectorAll("[data-guide-jump]").forEach(b => { if(!titles.has(b.textContent.trim())) b.remove(); });
  host.querySelectorAll(".guide-index-group").forEach(p => { const g = Number(p.textContent.trim()[0]); if(g && !keep.includes(g)) p.remove(); });
  return parts;
};

const base = ROUTES.guide;
ROUTES.guide = function(){
  base.apply(this, arguments);
  const app = document.getElementById("app");
  const parts = prune(app, [1, 3]);
  const n = parts[2].length;
  const card = document.createElement("section");
  card.className = "panel guide guide-deep-link";
  card.innerHTML = `<div class="row" style="gap:8px"><span class="gtag">別ページ</span><h2>${DEEP_TITLE}</h2></div>
    <p>図を動かしたり、小さな例で確かめたりする説明（${n}項目）は、別のページにまとめました。用語のつながり、アルゴリズム、SQL、暗号、ネットワーク、正規化・RAID などを、手を動かして理解できます。</p>
    <button type="button" class="btn primary wide" data-go="#guidedeep">${DEEP_TITLE}を開く</button>`;
  card.querySelector("[data-go]").onclick = () => go("#guidedeep");
  const head3 = parts.heads[3];
  if(head3) head3.before(card); else app.appendChild(card);
};

/* ホームのメニューに項目として置く */
if(typeof MENU !== "undefined"){
  const add = (after, item) => { if(MENU.some(m => m.go === item.go)) return; const k = MENU.findIndex(m => m.go === after); MENU.splice(k < 0 ? MENU.length : k + 1, 0, item); };
  add("#guide", {go:"#guidedeep", icon:"深", title:"もっと深く理解する", color:"#0f766e", sub:() => "図・動く図・例で仕組みを理解（23項目）"});
  add("#drill", {go:"#calcbasics", icon:"基", title:"計算のきほん", color:"#b45309", sub:() => "解き方のコツ・単位・ミスしやすい計算"});
  add("#calcbasics", {go:"#math", icon:"∑", title:"数学ずかん", color:"#1d4ed8", sub:() => `指数・対数・数列・関数・確率など${(window.MATH_MZ || []).length}項目`});
}
ROUTES.guidedeep = function(){
  base.apply(this, arguments);
  const app = document.getElementById("app");
  prune(app, [2]);
  const h = app.querySelector("h1, .page-head h2, h2");
  if(h) h.textContent = "もっと深く理解する";
  const sub = h?.parentElement?.querySelector("p");
  if(sub) sub.textContent = "図を動かしたり、小さな例で確かめたりして、仕組みを理解するページです。気になる項目を開いてください。";
  const head2 = app.querySelector(".guide-group");
  if(head2) head2.querySelector("b").textContent = "図・動く図・例で理解する";
  const back = document.createElement("p");
  back.className = "small";
  back.innerHTML = `<button type="button" class="btn" data-go="#guide">← 攻略ガイド（試験のコツ）へ</button>`;
  back.querySelector("button").onclick = () => go("#guide");
  app.querySelector(".guide-index")?.before(back);
};
})();
