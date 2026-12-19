/* 似た用語を比べる
   ・どの画面でも：上の道具ボタン「⇄ 比べる」で、いま見ている画面に出てくる用語の比べ表をすぐ開ける
   ・#compare：まぎらわしい用語のグループを「表で見る → 説明から用語を当てる」で、終わりなく続けられる
   ・苦手なグループ・しばらく見ていないグループから順に出す。記録は S.ui.cmp（端末をそろえるときも送られる） */
(() => {
if(typeof DIFF_GROUPS === "undefined" || typeof ROUTES === "undefined") return;
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const app = document.getElementById("app");
const SECNAME = Object.fromEntries((typeof SECTIONS !== "undefined" ? SECTIONS : []).map(s => [s.id, s.title]));

/* グループに重ならない鍵をつける（分野＋見出し） */
const G = [];
{
  const used = new Set();
  DIFF_GROUPS.forEach(g => {
    if(!g || !Array.isArray(g.items) || g.items.length < 2) return;
    let key = g.sec + ":" + g.label, k = 2;
    while(used.has(key)) key = g.sec + ":" + g.label + "#" + k++;
    used.add(key);
    G.push({key, sec:g.sec, label:g.label, items:g.items.filter(x => Array.isArray(x) && x[0] && x[1])});
  });
}
const byKey = Object.fromEntries(G.map(g => [g.key, g]));
const st = () => ((S.ui ||= {}).cmp ||= {});
const rateOf = r => r && r.n ? r.ok / r.n : null;
const DAY = 864e5;

/* 次に比べるグループ：苦手 → まだ見ていない → しばらく見ていない、の順。同じものが続かないように少しまぜる */
function nextGroups(n, sec, skip){
  const now = Date.now(), m = st();
  const pool = G.filter(g => (!sec || g.sec === sec) && g.key !== skip);
  const score = g => {
    const r = m[g.key];
    if(!r) return 50 + Math.random() * 20;                        /* まだ見ていない */
    const rate = rateOf(r) ?? 0, age = (now - (r.t || 0)) / DAY;
    if(rate < 0.8) return 80 + (1 - rate) * 20 + Math.min(age, 10);   /* 苦手 */
    return Math.min(age, 30) * 2 + Math.random() * 5;              /* できたもの：日がたつほど上がる */
  };
  return pool.map(g => [g, score(g)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
}

function table(g, hit){
  return `<div class="dp-table">${g.items.map(([n, d]) => `<div class="dp-row${n === hit ? " hit" : ""}"><b>${e(n)}</b><span>${e(d)}</span></div>`).join("")}</div>`;
}
function mark(g){
  const r = st()[g.key];
  if(!r) return `<span class="cmp-mk">未</span>`;
  const rate = rateOf(r);
  return r.clr && rate >= 0.8 ? `<span class="cmp-mk ok">✓</span>` : `<span class="cmp-mk weak">${Math.round((rate || 0) * 100)}%</span>`;
}

/* 1グループの確かめ：説明 → どの用語？ を全員分 */
function drill(box, g, onDone){
  const qs = (typeof shuffle === "function" ? shuffle(g.items) : g.items.slice());
  let i = 0, right = 0;
  const one = () => {
    box.innerHTML = "";
    if(i >= qs.length){
      const r = st()[g.key] ||= {n:0, ok:0};
      if(right === qs.length) r.clr = true;
      r.t = Date.now(); save();
      const res = document.createElement("div");
      res.className = "cmp-res";
      res.innerHTML = `<p><b>${right} / ${qs.length} 問 正解</b>${right === qs.length ? "　全部見分けられました！" : "　まちがえた用語は、表の違うところをもう一度見よう。"}</p>${right === qs.length ? "" : table(g)}`;
      box.appendChild(res);
      onDone && onDone(right, qs.length);
      return;
    }
    const [name, def] = qs[i];
    const others = (typeof shuffle === "function" ? shuffle(g.items.filter(x => x[0] !== name)) : g.items.filter(x => x[0] !== name)).slice(0, 3).map(x => x[0]);
    const opts = (typeof shuffle === "function" ? shuffle([name, ...others]) : [name, ...others]);
    const head = document.createElement("p");
    head.className = "small muted"; head.textContent = `${g.label}　${i + 1} / ${qs.length}`;
    box.appendChild(head);
    const q = quiz(`この説明に当てはまるのは？<br><b>「${e(def)}」</b>`, opts.map(e), opts.indexOf(name), ok => {
      const r = st()[g.key] ||= {n:0, ok:0};
      r.n++; if(ok){ r.ok++; right++; } r.t = Date.now();
      if(typeof day === "function"){ const d = day(); d.cmp = (d.cmp || 0) + 1; }
      if(ok && typeof gainXP === "function") gainXP(1); else save();
      const nx = document.createElement("button");
      nx.type = "button"; nx.className = "btn primary wide cmp-next";
      nx.textContent = i + 1 < qs.length ? "次へ" : "結果を見る";
      nx.onclick = () => { i++; one(); };
      setTimeout(() => { box.appendChild(nx); nx.focus({preventScroll:true}); }, 0);
      return "";
    }, table(g, name));
    box.appendChild(q);
  };
  one();
}

/* ---------- #compare ---------- */
let SEC = "", QUERY = "", SHOWN = 30;
function render(){
  const m = st(), done = G.filter(g => m[g.key]).length, clr = G.filter(g => m[g.key]?.clr).length;
  const weak = G.filter(g => { const r = m[g.key]; return r && rateOf(r) !== null && rateOf(r) < 0.8; }).length;
  app.innerHTML = (typeof pageHead === "function" ? pageHead("似た用語を比べる", `まぎらわしい用語${G.length}グループを、表で見比べてから「説明 → 用語」で確かめます。苦手なグループから順に、終わりなく続けられます。どの画面でも上の「⇄ 比べる」から開けます。`, "think") : "<h2>似た用語を比べる</h2>") +
    `<section class="panel cmp-top">
      <div class="cmp-stats"><span><b class="num">${done}</b>/${G.length} 見た</span><span><b class="num">${clr}</b> 全問正解</span><span><b class="num">${weak}</b> 苦手</span></div>
      <div class="cmp-secs" role="group" aria-label="分野で絞る"><button type="button" class="chipbtn" data-sec="" aria-pressed="${!SEC}">すべて</button>${Object.keys(SECNAME).filter(s => G.some(g => g.sec === s)).map(s => `<button type="button" class="chipbtn" data-sec="${s}" aria-pressed="${SEC === s}">${e(SECNAME[s])}</button>`).join("")}</div>
      <button type="button" class="btn primary wide" id="cmpGo">⇄ 続けて比べる${weak ? `（苦手${weak}から）` : ""}</button>
      <div id="cmpRun"></div>
    </section>
    <section class="panel">
      <h2 class="h3">グループを探す</h2>
      <input type="search" id="cmpQ" class="cmp-q" placeholder="用語や見出しで探す（例：IDS、ソート、バックアップ）" value="${e(QUERY)}" aria-label="比べるグループを探す">
      <div id="cmpList"></div>
    </section>`;
  app.querySelectorAll("[data-sec]").forEach(b => b.onclick = () => { SEC = b.dataset.sec; SHOWN = 30; render(); });
  const run = app.querySelector("#cmpRun");
  app.querySelector("#cmpGo").onclick = () => session(run, SEC);
  const q = app.querySelector("#cmpQ");
  q.oninput = () => { QUERY = q.value; SHOWN = 30; list(); };
  list();
}
function matches(g, w){
  if(!w) return true;
  w = w.toLowerCase();
  return g.label.toLowerCase().includes(w) || g.items.some(([n, d]) => n.toLowerCase().includes(w) || d.toLowerCase().includes(w));
}
function list(){
  const box = app.querySelector("#cmpList"); if(!box) return;
  const L = G.filter(g => (!SEC || g.sec === SEC) && matches(g, QUERY.trim()));
  box.innerHTML = L.length ? `<p class="small muted">${L.length}グループ</p>` + L.slice(0, SHOWN).map(g => `<details class="cmp-g" data-k="${e(g.key)}"><summary>${mark(g)}<b>${e(g.label)}</b><span class="small muted">${e(SECNAME[g.sec] || "")}・${g.items.length}語</span></summary><div class="cmp-body"></div></details>`).join("") + (L.length > SHOWN ? `<button type="button" class="btn wide" id="cmpMore">もっと見る（あと${L.length - SHOWN}）</button>` : "")
    : `<p class="small muted">見つかりません。短い言葉で探すか、分野を「すべて」にしてください。</p>`;
  box.querySelectorAll("details.cmp-g").forEach(d => d.addEventListener("toggle", () => {
    if(!d.open) return;
    const g = byKey[d.dataset.k], body = d.querySelector(".cmp-body");
    if(body.dataset.on) return; body.dataset.on = "1";
    body.innerHTML = table(g) + `<button type="button" class="btn wide cmp-try">このグループで確かめる</button><div class="cmp-drill"></div>`;
    body.querySelector(".cmp-try").onclick = ev => { ev.target.hidden = true; drill(body.querySelector(".cmp-drill"), g, () => { const s = d.querySelector("summary .cmp-mk"); if(s) s.outerHTML = mark(g); }); };
  }));
  const more = box.querySelector("#cmpMore"); if(more) more.onclick = () => { SHOWN += 30; list(); };
}
/* 終わりなく続ける：表を見る → 確かめる → 次のグループ */
function session(run, sec, prev){
  const g = nextGroups(1, sec, prev)[0];
  if(!g){ run.innerHTML = `<p class="small muted">この分野のグループはありません。</p>`; return; }
  const r = st()[g.key];
  run.innerHTML = `<div class="cmp-card"><p class="small muted">${e(SECNAME[g.sec] || "")}${r ? `・前回 ${r.ok}/${r.n}` : "・はじめて"}</p><h3>${e(g.label)}</h3><p class="small">違うところに注目して見比べよう。覚えたら確かめへ。</p>${table(g)}<button type="button" class="btn primary wide" data-t>確かめる（${g.items.length}問）</button><button type="button" class="btn wide" data-s>このグループは飛ばす</button><div class="cmp-drill"></div></div>`;
  run.scrollIntoView({behavior:"smooth", block:"start"});
  const box = run.querySelector(".cmp-drill");
  run.querySelector("[data-s]").onclick = () => session(run, sec, g.key);
  run.querySelector("[data-t]").onclick = () => {
    run.querySelector(".dp-table").hidden = true; run.querySelector("[data-t]").hidden = true; run.querySelector("[data-s]").hidden = true;
    drill(box, g, () => {
      const bar = document.createElement("div"); bar.className = "cmp-bar";
      bar.innerHTML = `<button type="button" class="btn primary wide" data-n>次のグループへ</button><button type="button" class="btn wide" data-x>ここでやめる</button>`;
      bar.querySelector("[data-n]").onclick = () => session(run, sec, g.key);
      bar.querySelector("[data-x]").onclick = () => render();
      box.appendChild(bar);
    });
  };
}
ROUTES.compare = render;
window.COMPARE_GROUPS = G;

/* ---------- どの画面でも：いま出ている用語の比べ表をのぞく ---------- */
const NAMES = [];
G.forEach(g => g.items.forEach(([n]) => { if(n.length >= 2) NAMES.push([n, g]); }));
function groupsInView(){
  const text = (app?.innerText || "");
  if(!text) return [];
  const hits = new Map();
  NAMES.forEach(([n, g]) => {
    if(n.length < 3 && !/^[A-Z0-9]{2}$/.test(n)) return;
    if(text.includes(n)) hits.set(g, (hits.get(g) || 0) + 1);
  });
  return [...hits.entries()].sort((a, b) => b[1] - a[1] || a[0].items.length - b[0].items.length).slice(0, 6).map(x => x[0]);
}
function openPeek(pre){
  const inView = groupsInView();
  const d = document.createElement("dialog");
  d.className = "tj-dlg cmp-dlg";
  d.setAttribute("aria-label", "似た用語を比べる");
  d.innerHTML = `<div class="tj-in"><div class="row between"><h3>⇄ 似た用語を比べる</h3><button type="button" class="btn" data-close>閉じる</button></div>
    <input type="search" class="cmp-q" placeholder="用語や見出しで探す" aria-label="比べるグループを探す">
    <div class="cmp-pl"></div>
    <button type="button" class="btn primary wide" data-go>比べる練習を続ける（${G.length}グループ）</button></div>`;
  const pl = d.querySelector(".cmp-pl"), q = d.querySelector("input");
  const show = () => {
    const w = q.value.trim();
    const L = w ? G.filter(g => matches(g, w)).slice(0, 8) : (inView.length ? inView : nextGroups(3));
    pl.innerHTML = (w ? "" : `<p class="small muted">${inView.length ? "この画面に出てくる用語の比べ表" : "おすすめの比べ表"}</p>`) +
      (L.length ? L.map((g, i) => `<details class="cmp-g"${i === 0 ? " open" : ""}><summary>${mark(g)}<b>${e(g.label)}</b><span class="small muted">${g.items.length}語</span></summary>${table(g)}</details>`).join("") : `<p class="small muted">見つかりません。</p>`);
  };
  if(typeof pre === "string" && pre) q.value = pre;
  q.oninput = show; show();
  d.querySelectorAll("[data-close]").forEach(b => b.onclick = () => d.close());
  d.querySelector("[data-go]").onclick = () => { d.close(); go("#compare"); };
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", ev => { if(ev.target === d) d.close(); });
  document.body.appendChild(d);
  d.showModal ? d.showModal() : d.setAttribute("open", "");
}
window.COMPARE_OPEN = openPeek;
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-cmp-open]"); if(!b) return;
  ev.preventDefault(); openPeek("");
});
const addBtn = () => {
  const r = app && app.querySelector(".page-tools-r");
  if(r && !r.querySelector(".cmp-btn")){
    const b = document.createElement("button");
    b.type = "button"; b.className = "tool-btn cmp-btn"; b.textContent = "⇄ 比べる"; b.dataset.cmpOpen = "";
    b.setAttribute("aria-label", "似た用語を表で比べる");
    r.prepend(b);   /* 画面がせまくても見えるように、いちばん左に置く */
  }
  const chips = app && app.querySelector(".ht-chips");
  if(chips && !chips.querySelector(".cmp-btn")){
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip-lg cmp-btn"; b.textContent = "⇄ 比べる"; b.dataset.cmpOpen = "";
    b.setAttribute("aria-label", "似た用語を表で比べる");
    chips.appendChild(b);
  }
};
if(app){ new MutationObserver(addBtn).observe(app, {childList:true, subtree:true}); addBtn(); }

/* ホームの練習メニューにも置く */
if(typeof MENU !== "undefined" && !MENU.some(x => x.go === "#compare")){
  const k = MENU.findIndex(x => x.go === "#game");
  const k2 = k >= 0 ? k : MENU.findIndex(x => x.go === "#terms");
  MENU.splice(k2 < 0 ? MENU.length : k2 + 1, 0, {go:"#compare", icon:"⇄", title:"似た用語を比べる", color:"#7c3aed",
    sub:() => { const m = st(), w = G.filter(g => { const r = m[g.key]; return r && rateOf(r) !== null && rateOf(r) < 0.8; }).length; return w ? `苦手 ${w}グループ・続けて練習` : `${G.length}グループ・表で見比べて確かめる`; }});
}
})();
