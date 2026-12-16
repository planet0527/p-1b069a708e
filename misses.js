/* 間違えた問題にすぐ飛ぶ
   ・ホーム上部に「間違い ◯問」ボタン（0問なら出さない）→ 新しい順の一覧がその場で開き、1問タップでその問題を解ける
   ・「すぐ飛ぶ」の一番上にも「間違えた問題」
   ・間違いノート：一覧を最初から開いた形にし、1問ずつ「解く」で直接解ける
   ・模擬試験・演習の結果：間違えた問題ごとに「解き直す」 */
(() => {
if(typeof ROUTES === "undefined" || typeof wrongIds !== "function" || typeof questionById !== "function") return;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plain = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const cut = (s, n) => s.length > n ? s.slice(0, n) + "…" : s;
const fmtDay = d => { const m = String(d || "").match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? `${+m[1]}/${+m[2]}` : ""; };

/* 新しく間違えた順 */
function missed(){
  return wrongIds().map(id => ({id, q:questionById(id), r:(S.log || {})[id] || {}})).filter(x => x.q)
    .sort((a, b) => String(b.r.at || "").localeCompare(String(a.r.at || "")));
}
window.MISSED_LIST = missed;
const secName = sec => { try{ const s = secOf(sec); return s ? s.title : ""; }catch(e){ return ""; } };
function solve(list){ document.querySelectorAll(".ms-dlg").forEach(d => d.close()); startSet(list); }

function rowsHTML(L, max){
  return L.slice(0, max).map((x, i) => `<li><button type="button" class="ms-row" data-ms="${i}">
      <span class="ms-q">${esc(cut(plain(x.q.q), 70))}</span>
      <span class="ms-meta">${esc(secName(x.q.sec))}${x.r.at ? `・${fmtDay(x.r.at)}に間違えた` : ""}${x.r.n > 1 ? `・${x.r.n}回解いた` : ""}</span>
      <span class="ms-go">解く ›</span></button></li>`).join("");
}
function bindRows(root, L){
  root.querySelectorAll("[data-ms]").forEach(b => b.onclick = () => solve([L[+b.dataset.ms].q]));
}

/* ---------- その場で開く一覧 ---------- */
function openList(){
  const L = missed();
  const d = document.createElement("dialog");
  d.className = "tj-dlg ms-dlg";
  d.innerHTML = `<div class="tj-in"><h3>間違えた問題（${L.length}問）</h3>
    ${L.length ? `<p class="small muted">新しく間違えた順です。タップするとその問題をすぐ解けます。正解するとこの一覧から消えます。</p>
    <button type="button" class="btn primary wide" data-all>新しい順に${Math.min(10, L.length)}問まとめて解き直す</button>
    <ol class="ms-list">${rowsHTML(L, 60)}</ol>${L.length > 60 ? `<p class="small muted">ほかに${L.length - 60}問あります。間違いノートで分野ごとに解けます。</p>` : ""}
    <button type="button" class="btn wide" data-nb>間違いノートを開く（分野ごと）</button>`
    : `<p>今は間違えた問題はありません。問題を解いて間違えると、ここにたまります。</p>`}
    <button type="button" class="btn wide ms-close" data-close>閉じる</button></div>`;
  d.querySelector("[data-close]").onclick = () => d.close();
  d.querySelector("[data-all]")?.addEventListener("click", () => solve(L.slice(0, 10).map(x => x.q)));
  d.querySelector("[data-nb]")?.addEventListener("click", () => { d.close(); go("#notebook"); });
  bindRows(d, L);
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", e => { if(e.target === d) d.close(); });
  document.body.appendChild(d);
  d.showModal ? d.showModal() : d.setAttribute("open", "");
}
window.MISSED_OPEN = openList;

/* ---------- ホーム上部のボタン ---------- */
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const chips = document.querySelector(".home-top .ht-chips");
  const n = wrongIds().filter(id => questionById(id)).length;
  if(chips && n && !chips.querySelector(".ms-chip")){
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip-lg bad ms-chip";
    b.innerHTML = `✗ 間違い <b class="num">${n}</b>問`;
    b.setAttribute("aria-label", `間違えた問題 ${n}問をすぐ開く`);
    b.onclick = openList;
    chips.insertBefore(b, chips.firstChild);
  }
};

/* ---------- 間違いノート：1問ずつすぐ解ける一覧 ---------- */
if(ROUTES.notebook){
  const baseNb = ROUTES.notebook;
  ROUTES.notebook = function(){
    baseNb.apply(this, arguments);
    const L = missed(); if(!L.length) return;
    const panel = document.querySelector("#app .nb-list")?.closest(".panel"); if(!panel) return;
    const sec = document.createElement("div");
    sec.className = "ms-wrap";
    sec.innerHTML = `<h3 class="ms-h">1問ずつ解き直す（新しく間違えた順）</h3><ol class="ms-list">${rowsHTML(L, 200)}</ol>`;
    bindRows(sec, L);
    panel.querySelector(".nb-list").after(sec);
  };
}

/* ---------- 結果画面：間違えた問題ごとに「解き直す」 ---------- */
function addRedo(){
  const box = document.querySelector("#app .missed"); if(!box) return;
  const byText = new Map(missed().map(x => [plain(x.q.q), x.q]));
  [...box.children].forEach(el => {
    if(el.querySelector(".ms-redo")) return;
    const t = plain(el.childNodes[0]?.textContent || el.textContent);
    let q = null;
    for(const [k, v] of byText){ if(t.startsWith(k.slice(0, 30))){ q = v; break; } }
    if(!q) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn ms-redo"; b.textContent = "この問題を解き直す";
    b.onclick = () => solve([q]);
    el.appendChild(b);
  });
}
["mock", "mock-result", "practice", "notebook"].forEach(k => {
  const base = ROUTES[k]; if(typeof base !== "function") return;
  ROUTES[k] = function(...a){ const r = base.apply(this, a); try{ addRedo(); }catch(e){} return r; };
});
const app = document.getElementById("app");
if(app && typeof MutationObserver !== "undefined") new MutationObserver(() => { if(app.querySelector(".missed > *:not(:has(.ms-redo))")) try{ addRedo(); }catch(e){} }).observe(app, {childList:true, subtree:true});
})();
