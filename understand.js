/* 理解度の3段階：用語・略語・なぜ生まれた？・要点ノートなど、すべての項目に付けられる
   1＝また見たい / 2＝ちょっとわかった / 3＝完全に覚えた
   S.ui.lv[キー] に保存。キーの頭：t:用語 g:略語 w:なぜ生まれた？ n:要点ノート
   「理解度リスト」（#marks）で、段階ごとに見直せる */
const LV = {
  1: {label:"また見たい", short:"また見たい", cls:"l1"},
  2: {label:"ちょっとわかった", short:"ちょっと", cls:"l2"},
  3: {label:"完全に覚えた", short:"完ぺき", cls:"l3"}
};
function lvStore(){ return ((S.ui ||= {}).lv ||= {}); }
function lvGet(key){ return lvStore()[key]?.v || 0; }
function lvSet(key, v){
  const st = lvStore();
  if(!v) delete st[key];
  else st[key] = {v, t: Date.now()};
  /* 以前の「覚えた」記録とそろえる */
  if(key.startsWith("t:")){ S.terms ||= {}; const n = key.slice(2); if(v === 3) S.terms[n] = true; else delete S.terms[n]; }
  if(key.startsWith("w:")){ const r = ((S.ui ||= {}).whyRead ||= {}), n = key.slice(2); if(v >= 2) r[n] = 1; else delete r[n]; }
  save();
}
/* 3つのボタン。compact は狭い一覧用 */
function lvHTML(key, compact){
  const v = lvGet(key);
  return `<div class="lv${compact ? " cmp" : ""}" role="group" aria-label="理解度" data-lvk="${esc(key)}">${[1,2,3].map(n =>
    `<button type="button" class="${LV[n].cls}" data-lv="${n}" aria-pressed="${v === n}">${compact ? LV[n].short : LV[n].label}</button>`).join("")}</div>`;
}
/* 初めて開いたときに、以前の「覚えた」記録を「完全に覚えた」に引き継ぐ */
(function migrate(){
  if(typeof S === "undefined") return;
  const st = lvStore();
  if(S.ui.lvMig) return;
  Object.keys(S.terms || {}).forEach(n => { if(S.terms[n] && !st["t:" + n]) st["t:" + n] = {v:3, t:Date.now()}; });
  Object.keys(S.ui.whyRead || {}).forEach(n => { if(!st["w:" + n]) st["w:" + n] = {v:2, t:Date.now()}; });
  S.ui.lvMig = 1; save();
})();

(function(){
  if(typeof S === "undefined") return;
  const app = document.getElementById("app");

  /* どの画面でも、理解度ボタンを押したら記録して見た目を更新 */
  document.addEventListener("click", ev => {
    const b = ev.target.closest?.(".lv [data-lv]");
    if(!b) return;
    const g = b.closest(".lv"), key = g.dataset.lvk, n = +b.dataset.lv;
    const next = lvGet(key) === n ? 0 : n;            // 同じボタンをもう一度押すと解除
    lvSet(key, next);
    document.querySelectorAll(`.lv[data-lvk="${CSS.escape(key)}"] [data-lv]`).forEach(x => x.setAttribute("aria-pressed", +x.dataset.lv === next));
    if(next === 3){ if(typeof burst === "function") burst(b, 10); if(typeof gainXP === "function") gainXP(2); }
    g.dispatchEvent(new CustomEvent("lvchange", {bubbles:true, detail:{key, v:next}}));
  });

  /* ---------- 理解度リスト ---------- */
  const KIND = {t:"用語", g:"略語", w:"なぜ生まれた？", n:"要点ノート"};
  let tab = 1;
  function open(key){
    const k = key[0], name = key.slice(2);
    if(k === "t"){ if(typeof TM !== "undefined"){ TM.q = name; TM.cat = "all"; TM.mode = "all"; } go("#terms"); }
    else if(k === "w"){ if(window.WHY_OPEN) WHY_OPEN(name); else go("#why"); }
    else if(k === "g"){ go("#glossary"); setTimeout(() => { const i = document.getElementById("glq"); if(i){ i.value = name; i.dispatchEvent(new Event("input")); } }, 120); }
    else if(k === "n"){ const [ni] = name.split("."); go("#notes"); setTimeout(() => { const d = app.querySelector(`details.nt[data-k="${ni}"]`); if(d){ d.open = true; d.scrollIntoView({block:"start"}); } }, 150); }
  }
  function label(key){
    const k = key[0], name = key.slice(2);
    if(k === "n" && typeof NOTE !== "undefined"){ const [a, b] = name.split(".").map(Number); const p = NOTE[a]?.pts?.[b]; return p ? p[0] : name; }
    return name;
  }
  function renderMarks(){
    const st = lvStore(), keys = Object.keys(st);
    const cnt = n => keys.filter(k => st[k].v === n).length;
    app.innerHTML = pageHead("理解度リスト", "「また見たい」「ちょっとわかった」「完全に覚えた」で分けた項目を、まとめて見直せます。", "happy");
    const p = document.createElement("section");
    p.className = "panel";
    p.innerHTML = `<div class="lv-tabs" role="tablist">${[1,2,3].map(n => `<button type="button" role="tab" class="${LV[n].cls}" data-tab="${n}" aria-selected="${tab === n}">${LV[n].label}<b class="num">${cnt(n)}</b></button>`).join("")}</div>
      <p class="small muted lv-help">${tab === 1 ? "まだ自信のない項目です。ここを優先して見直そう。" : tab === 2 ? "なんとなく分かった項目です。もう一度見て「完全に覚えた」にしよう。" : "覚えた項目です。試験前にさっと確認しよう。"}</p>
      <div class="lv-list"></div>`;
    app.appendChild(p);
    const list = p.querySelector(".lv-list");
    const items = keys.filter(k => st[k].v === tab).sort((a, b) => st[b].t - st[a].t);
    list.innerHTML = items.length ? items.map(k => `<div class="lv-item"><button type="button" class="lv-open" data-open="${esc(k)}"><span class="small muted">${KIND[k[0]] || ""}</span><b>${esc(label(k))}</b></button>${lvHTML(k, true)}</div>`).join("")
      : `<p class="small muted">まだありません。用語ずかん・略語ずかん・なぜ生まれた？辞典・要点ノートで、理解度のボタンを押すとここに集まります。</p>`;
    p.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = +b.dataset.tab; renderMarks(); });
    list.querySelectorAll("[data-open]").forEach(b => b.onclick = () => open(b.dataset.open));
    list.addEventListener("lvchange", () => setTimeout(renderMarks, 250));
  }
  ROUTES.marks = renderMarks;
  window.LV_OPEN = open;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#marks")){
    const k = MENU.findIndex(m => m.go === "#why");
    MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#marks", icon:"段", title:"理解度リスト", color:"#0f766e", sub:() => { const st = lvStore(), a = Object.values(st); const n1 = a.filter(x => x.v === 1).length, n2 = a.filter(x => x.v === 2).length; return a.length ? `また見たい ${n1}・ちょっと ${n2}` : "また見たい・ちょっと・完ぺきで分ける"; }});
  }
})();
