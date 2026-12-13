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
/* 並び順：見直しどきの項目 → まだ見ていない項目 → また見たい → ちょっとわかった → 完全に覚えた
   タグを付けると下へ下がり、日数がたって「見直しどき」になるとまた一番上に戻る */
const LV_GAP = {1: 1, 2: 3, 3: 14};          // 何日後に見直しどきになるか
function lvDueCount(){ return Object.keys(lvStore()).filter(lvDue).length; }
function lvDue(key){ const r = lvStore()[key]; return !!r && Date.now() - r.t >= LV_GAP[r.v] * 864e5; }
function lvRank(key){
  const r = lvStore()[key];
  if(!r) return 1;
  if(lvDue(key)) return r.v * 0.1;                 // 見直しどき（また見たいが先）
  return 1 + r.v + Math.min(0.99, (Date.now() - r.t) / (LV_GAP[r.v] * 864e5)) * -0.5 + 0.5;   // 見直しが近いものほど上
}
/* 配列を理解度の優先順で並べ替える（同じ順位なら元の順番のまま） */
function lvSort(arr, keyOf){
  return arr.map((x, i) => [x, lvRank(keyOf(x)), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
}
/* 3つのボタン。compact は狭い一覧用 */
function lvHTML(key, compact){
  const v = lvGet(key);
  return (v && lvDue(key) ? `<span class="lv-due">見直しどき</span>` : "") + `<div class="lv${compact ? " cmp" : ""}" role="group" aria-label="理解度" data-lvk="${esc(key)}">${[1,2,3].map(n =>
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
  const KIND = {t:"用語", g:"略語", w:"なぜ生まれた？", n:"要点ノート", f:"公式", c:"計算・読み取り"};
  let tab = 1;
  function open(key){
    const k = key[0], name = key.slice(2);
    if(k === "t"){ if(typeof TM !== "undefined"){ TM.q = name; TM.cat = "all"; TM.mode = "all"; } go("#terms"); }
    else if(k === "w"){ if(window.WHY_OPEN) WHY_OPEN(name); else go("#why"); }
    else if(k === "g"){ go("#glossary"); setTimeout(() => { const i = document.getElementById("glq"); if(i){ i.value = name; i.dispatchEvent(new Event("input")); } }, 120); }
    else if(k === "f"){ if(window.FORMULA_OPEN) FORMULA_OPEN(name); else go("#formula"); }
    else if(k === "c"){ go("#calcbook-" + name); }
    else if(k === "n"){ const [ni] = name.split("."); go("#notes"); setTimeout(() => { const d = app.querySelector(`details.nt[data-k="${ni}"]`); if(d){ d.open = true; const g = d.querySelector(`.lv[data-lvk="${key}"]`), dd = g?.closest("dd"), dt = dd?.previousElementSibling; const el = dt || d; el.scrollIntoView({block:"center"}); if(dd){ dd.classList.add("jflash"); setTimeout(() => dd.classList.remove("jflash"), 2200); } } }, 150); }
  }
  function label(key){
    const k = key[0], name = key.slice(2);
    if(k === "f" && typeof FORMULAS_REF !== "undefined"){ const f = FORMULAS_REF.find(x => x.id === name); return f ? f.name : name; }
    if(k === "c" && window.CB_TABLE){ const t = CB_TABLE.find(x => x.id === name); return t ? t.name : name; }
    if(k === "n" && window.NOTE_DATA){ const [a, b] = name.split(".").map(Number); const p = NOTE_DATA[a]?.pts?.[b]; return p ? p[0] : name; }
    return name;
  }
  function renderMarks(){
    const st = lvStore(), keys = Object.keys(st).filter(k => makeQ(k, true));
    const cnt = n => keys.filter(k => st[k].v === n).length;
    const items = lvSort(keys.filter(k => st[k].v === tab).sort((a, b) => st[a].t - st[b].t), k => k);
    app.innerHTML = pageHead("理解度リスト", "「また見たい」「ちょっとわかった」「完全に覚えた」で分けた項目を、まとめて見直せます。", "happy");
    const p = document.createElement("section");
    p.className = "panel";
    p.innerHTML = `<div class="lv-tabs" role="tablist">${[1,2,3].map(n => `<button type="button" role="tab" class="${LV[n].cls}" data-tab="${n}" aria-selected="${tab === n}">${LV[n].label}<b class="num">${cnt(n)}</b>${keys.filter(k => st[k].v === n && lvDue(k)).length ? `<span class="small">見直し ${keys.filter(k => st[k].v === n && lvDue(k)).length}</span>` : ""}</button>`).join("")}</div>
      <p class="small muted lv-help">${tab === 1 ? "まだ自信のない項目です。ここを優先して見直そう。" : tab === 2 ? "なんとなく分かった項目です。もう一度見て「完全に覚えた」にしよう。" : "覚えた項目です。試験前にさっと確認しよう。"}</p>
      ${tab !== 3 && items.length ? `<button type="button" class="btn primary wide" data-lvquiz>${LV[tab].label}をクイズで確かめる（${Math.min(10, items.length)}問）</button><p class="small muted">まちがえた・悩んだ → また見たい、自信をもって正解 → 1段上がります。</p>` : ""}
      <div class="lv-list"></div>`;
    app.appendChild(p);
    const list = p.querySelector(".lv-list");
    list.innerHTML = items.length ? items.map(k => `<div class="lv-item"><button type="button" class="lv-open" data-open="${esc(k)}"><span class="small muted">${KIND[k[0]] || ""}</span><b>${esc(label(k))}</b></button>${lvHTML(k, true)}</div>`).join("")
      : `<p class="small muted">まだありません。用語ずかん・略語ずかん・なぜ生まれた？辞典・要点ノート・公式ずかんで、理解度のボタンを押すとここに集まります。</p>`;
    p.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = +b.dataset.tab; renderMarks(); });
    list.querySelectorAll("[data-open]").forEach(b => b.onclick = () => open(b.dataset.open));
    list.addEventListener("lvchange", () => setTimeout(renderMarks, 250));
    p.querySelector("[data-lvquiz]")?.addEventListener("click", () => lvQuiz(items, p));
  }
  /* ---------- 理解度リストからのクイズ ---------- */
  const T = () => (typeof TERMS !== "undefined" ? TERMS : []);
  const G = () => (typeof GLOSS !== "undefined" ? GLOSS : {});
  const O = () => (typeof ORIGINS !== "undefined" ? ORIGINS : {});
  function makeQ(key, check){
    const k = key[0], name = key.slice(2);
    if(k === "t"){
      const t = T().find(x => x.t === name); if(!t) return null; if(check) return true;
      const pool = T().filter(x => x.c === t.c && x.t !== name).map(x => x.t);
      return {q:"次の説明に当てはまる用語は？<br><small>" + esc(typeof maskName === "function" ? maskName(t.d, t.t) : t.d.split(t.t).join("この用語")) + "</small>", a:name, pool, exp:t.k};
    }
    if(k === "g"){
      const g = G()[name]; if(!g) return null; if(check) return true;
      return {q:"「" + esc(g[1]) + "」を表す略語は？", a:name, pool:Object.keys(G()).filter(x => x !== name), exp:g[0]};
    }
    if(k === "w"){
      const o = O()[name]; if(!o) return null; if(check) return true;
      return {q:"この困りごとを解決するために生まれた技術は？<br><small>" + esc(typeof maskName === "function" ? maskName(o.p, name) : o.p) + "</small>", a:name, pool:Object.keys(O()).filter(x => x !== name), exp:o.s};
    }
    if(k === "f"){
      const L = typeof FORMULAS_REF !== "undefined" ? FORMULAS_REF : [], f = L.find(x => x.id === name); if(!f) return null; if(check) return true;
      return {q:"次の式・決まりは何を求めるものか？<br><small>" + esc(typeof maskName === "function" ? maskName(f.expr, f.name.replace(/（.*?）/g, "")) : f.expr) + "</small>", a:f.name, pool:L.filter(x => x !== f).map(x => x.name), exp:f.when};
    }
    if(k === "c"){
      const L = window.CB_TABLE || [], t = L.find(x => x.id === name); if(!t) return null; if(check) return true;
      return {q:"次の解き方・式は、どの問題で使うものか？<br><small>" + esc(t.expr) + "</small>", a:t.name, pool:L.filter(x => x !== t).map(x => x.name), exp:t.why};
    }
    if(k === "n"){
      const [a, b] = name.split(".").map(Number), nt = window.NOTE_DATA?.[a], pt = nt?.pts?.[b]; if(!pt) return null; if(check) return true;
      return {q:"次の説明に当てはまるのは？<br><small>" + esc(pt[1]) + "</small>", a:pt[0], pool:nt.pts.filter((x, j) => j !== b).map(x => x[0]), exp:""};
    }
    return null;
  }
  function lvQuiz(items, panel){
    const list = shuffle(items.slice()).slice(0, 10);
    let i = 0, right = 0;
    const box = document.createElement("section");
    box.className = "panel lv-quiz";
    const step = () => {
      if(i >= list.length){
        box.innerHTML = `<h3>結果：${right} / ${list.length}問</h3><div class="row"><button type="button" class="btn primary" data-back>理解度リストに戻る</button></div>`;
        box.querySelector("[data-back]").onclick = () => renderMarks();
        return;
      }
      const key = list[i], q = makeQ(key);
      const opts = shuffle([q.a, ...shuffle(q.pool.filter(x => x !== q.a)).slice(0, 3)]);
      box.innerHTML = `<p class="small muted">${i + 1} / ${list.length}・${KIND[key[0]]}</p>`;
      let wasOk = false;
      const qz = quiz(q.q, opts.map(esc), opts.indexOf(q.a), ok => { wasOk = ok; if(ok) right++; else lvSet(key, 1); return ok ? "" : `<p class="small"><b>また見たいに回しました</b></p>`; }, q.exp ? `<p class="small">${esc(q.exp)}</p>` : "");
      box.appendChild(qz);
      const row = document.createElement("div"); row.className = "row why-next"; row.hidden = true; box.appendChild(row);
      const next = () => { i++; step(); box.scrollIntoView({block:"start"}); };
      qz.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
        row.hidden = false;
        if(wasOk){
          row.innerHTML = `<button type="button" class="btn lvb l1" data-u>悩んだ → また見たい</button><button type="button" class="btn primary" data-s>自信あり・次へ</button>`;
          row.querySelector("[data-u]").onclick = () => { lvSet(key, 1); next(); };
          row.querySelector("[data-s]").onclick = () => { lvSet(key, Math.min(3, lvGet(key) + 1)); next(); };
        } else { row.innerHTML = `<button type="button" class="btn primary wide" data-n>次へ</button>`; row.querySelector("[data-n]").onclick = next; }
      }));
    };
    app.querySelector(".lv-quiz")?.remove();
    panel.after(box); step(); box.scrollIntoView({behavior:"smooth", block:"start"});
  }
  /* 開いたときは、見直しどきがあるタブ → 項目があるタブ の順に自動で選ぶ */
  ROUTES.marks = function(){
    const st = lvStore(), ks = Object.keys(st);
    const due = [1,2,3].find(n => ks.some(k => st[k].v === n && lvDue(k)));
    const any = [1,2,3].find(n => ks.some(k => st[k].v === n));
    tab = due || any || 1;
    renderMarks();
  };
  window.LV_OPEN = open;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#marks")){
    const k = MENU.findIndex(m => m.go === "#why");
    MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#marks", icon:"段", title:"理解度リスト", color:"#0f766e", sub:() => { const st = lvStore(), a = Object.values(st); const n1 = a.filter(x => x.v === 1).length, n2 = a.filter(x => x.v === 2).length; const d = lvDueCount(); return a.length ? `${d ? `見直しどき ${d}・` : ""}また見たい ${n1}・ちょっと ${n2}` : "また見たい・ちょっと・完ぺきで分ける"; }});
  }
})();
