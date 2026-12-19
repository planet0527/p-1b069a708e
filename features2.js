/* 追加の機能（第2弾）
   1. まとめて検索：用語・略語・攻略ガイド・問題をひとつの検索窓から探す
   2. 苦手まとめシート：間違えた問題の答えと説明を1枚にまとめて見直す（印刷も可）
   3. 自分用メモ：問題ごとに、自分の言葉でメモを残せる
   4. 読み上げ：問題文と選択肢を声で読む */
(() => {
if(typeof ROUTES === "undefined" || typeof S === "undefined") return;
const app = document.getElementById("app");
const plain = s => String(s ?? "").replace(/<[^>]+>/g, "");
const norm = s => plain(s).toLowerCase().normalize("NFKC").replace(/\s+/g, "");

/* 問題文 → 問題ID */
let T2ID = null;
const idOf = html => {
  if(!T2ID){ T2ID = new Map(); QBANK.forEach(x => T2ID.set(x.q, x.id)); CARDS.forEach((c, i) => c.quiz && T2ID.set(c.quiz.q, "c:" + i)); }
  return T2ID.get(String(html).replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')) || null;
};

/* ---------- 3・4. 自分用メモと読み上げ（4択の画面すべて） ---------- */
const canSpeak = "speechSynthesis" in window;
const speak = text => { try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "ja-JP"; u.rate = 1; speechSynthesis.speak(u); }catch(e){} };
const baseQuiz = quiz;
quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
  const id = idOf(qHTML);
  const box = baseQuiz(qHTML, opts, ans, (ok, i) => {
    const extra = onAnswer ? onAnswer(ok, i) || "" : "";
    setTimeout(() => { addMemo(box, id); if(ok) addUnsure(box, id); addRelated(box, qHTML, opts, ans, expHTML); }, 0);
    return extra;
  }, expHTML, prev);
  if(canSpeak && !["#mock"].includes(location.hash)){
    const q = box.querySelector(".q");
    const b = document.createElement("button");
    b.type = "button"; b.className = "say-btn"; b.textContent = "🔊 読み上げ"; b.setAttribute("aria-label", "問題文と選択肢を読み上げる");
    b.onclick = () => speak(`${plain(q.textContent)}。${opts.map((o, k) => `${"アイウエオカ"[k] || k + 1}、${plain(o)}`).join("。")}`);
    q.before(b);
  }
  if(Number.isInteger(prev) && prev >= 0) setTimeout(() => addMemo(box, id), 0);
  return box;
};
/* 正解でも自信がなかった問題は、「悩んだ」で間違いノートに入れて復習できるようにする */
function addUnsure(box, id){
  if(!id || id.startsWith("c:") || box.querySelector(".unsure, [data-guess]") || location.hash === "#mock") return;   // 問題演習には「勘で当たった」ボタンがあるので出さない
  const fb = box.querySelector(".fb"); if(!fb) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "btn lvb l1 unsure"; b.textContent = "悩んだ → 間違いノートで復習する";
  b.onclick = () => {
    const r = (S.log ||= {})[id]; if(!r) return;
    const on = r.last !== 0;
    r.last = on ? 0 : 1; r.unsure = on ? 1 : 0; save();
    b.textContent = on ? "✓ 間違いノートに入れました（もう一度押すと取り消し）" : "悩んだ → 間違いノートで復習する";
    b.setAttribute("aria-pressed", on);
  };
  fb.after(b);
}
/* 答えたあとに「つながる知識」を出す：問題に出てきた技術の「なぜ生まれた？」と、計算に使う公式。
   1問を解くたびに、知識を点ではなく線でつなげられるようにする */
let REL_INDEX = null;
function addRelated(box, qHTML, opts, ans, expHTML){
  if(box.querySelector(".qrel") || /^#(mock|why|formula)/.test(location.hash)) return;
  const fb = box.querySelector(".fb"); if(!fb) return;
  const plain = s => String(s || "").replace(/<[^>]+>/g, "");
  const text = plain(qHTML) + " " + plain(opts?.[ans]) + " " + plain(expHTML);   // 選んだ選択肢の説明は含めない（まちがいの選択肢の用語が混ざるため）
  if(!REL_INDEX){
    REL_INDEX = typeof ORIGINS === "undefined" ? [] : Object.keys(ORIGINS).map(n => [n, (typeof nameParts === "function" ? nameParts(n) : [n]).filter((w, i) => i === 0 || w.length >= 3)]);   // 2文字の部分（CAなど）は誤って一致しやすいので使わない
  }
  const why = REL_INDEX.filter(([n, ws]) => ws.some(w => text.includes(w))).sort((a, b) => Math.max(...b[1].map(w => text.includes(w) ? w.length : 0)) - Math.max(...a[1].map(w => text.includes(w) ? w.length : 0))).slice(0, 3).map(x => x[0]);
  const fm = typeof FORMULAS_REF === "undefined" ? [] : FORMULAS_REF.filter(x => (x.kw || []).some(w => text.includes(w))).slice(0, 2);
  /* まぎらわしい用語の比較表：正解の用語を含むグループか、問題文に2つ以上の仲間が出てくるグループ */
  const ansText = plain(opts?.[ans]).trim();
  const groups = typeof DIFF_GROUPS === "undefined" ? [] : DIFF_GROUPS.filter(g => g.items.some(([n]) => n === ansText) || g.items.filter(([n]) => n.length >= 2 && text.includes(n)).length >= 2).slice(0, 1);
  /* 覚え方のコツ：正解が用語ずかんの用語なら、その覚え方を出す */
  const term = typeof TERMS === "undefined" ? null : TERMS.find(t => t.t === ansText);
  const cbt = window.CB_MATCH ? CB_MATCH(text) : [];   // 表・図の読み取りの練習
  if(!why.length && !fm.length && !groups.length && !term?.k && !cbt.length) return;
  const d = document.createElement("div");
  d.className = "qrel";
  const kShown = term?.k && (/まぎらわしい仲間/.test(term.k) || [...box.querySelectorAll(".ex-point")].some(x => x.textContent.includes(term.k)));   /* 仲間の一覧だけの文は「覚え方」として出さない */   /* 「見分けるポイント」と同じ文なら2回出さない */
  d.innerHTML = `${term?.k && !kShown ? `<p class="qrel-k"><b>覚え方</b>${esc(term.k)}</p>` : ""}<span class="small muted">つながる知識</span>${groups.map((g, i) => `<button type="button" class="chipbtn qrel-d" data-g="${i}">比べる ${esc(g.label)}</button>`).join("")}${fm.map(x => `<button type="button" class="chipbtn qrel-f" data-f="${x.id}">式 ${esc(x.name)}</button><button type="button" class="chipbtn qrel-c" data-cb="${x.id}">例題と練習：${esc(x.name)}</button>`).join("")}${cbt.map(x => `<button type="button" class="chipbtn qrel-c" data-cb="${x.id}">表で練習 ${esc(x.name)}</button>`).join("")}${why.map(n => `<button type="button" class="chipbtn qrel-w" data-w="${esc(n)}">なぜ？ ${esc(n)}</button>`).join("")}`;
  d.querySelectorAll("[data-f]").forEach(b => b.onclick = () => window.FORMULA_PEEK ? FORMULA_PEEK(b.dataset.f) : go("#formula"));
  d.querySelectorAll("[data-cb]").forEach(b => b.onclick = () => go("#calcbook-" + b.dataset.cb));
  d.querySelectorAll("[data-w]").forEach(b => b.onclick = () => window.WHY_PEEK ? WHY_PEEK(b.dataset.w) : go("#why"));
  d.querySelectorAll("[data-g]").forEach(b => b.onclick = () => diffPeek(groups[+b.dataset.g], ansText));
  (box.querySelector(".qmemo") || fb).after(d);
}
/* まぎらわしい用語を表で比べる（画面を離れずにのぞく） */
function diffPeek(g, hit){
  let dl = document.getElementById("diff-peek");
  if(!dl){ dl = document.createElement("dialog"); dl.id = "diff-peek"; dl.className = "formula-dialog"; document.body.appendChild(dl); dl.addEventListener("click", ev => { if(ev.target === dl) dl.close(); }); }
  dl.innerHTML = `<div class="fd-head"><h2>比べて覚える：${esc(g.label)}</h2><button type="button" class="btn" data-x>閉じる</button></div>
    <p class="small muted">名前が似ていたり、同じ場面で出てきたりする用語です。違いの部分に注目しよう。</p>
    <div class="dp-table">${g.items.map(([n, d]) => `<div class="dp-row${n === hit ? " hit" : ""}"><b>${esc(n)}</b><span>${esc(d)}</span></div>`).join("")}</div>`;
  dl.querySelector("[data-x]").onclick = () => dl.close();
  try{ dl.showModal(); }catch(x){ dl.setAttribute("open", ""); }
}
function addMemo(box, id){
  if(!id || box.querySelector(".qmemo")) return;
  const fb = box.querySelector(".fb"); if(!fb) return;
  const cur = S.qnotes?.[id] || "";
  const d = document.createElement("details");
  d.className = "qmemo";
  if(cur) d.open = true;
  d.innerHTML = `<summary>✏ 自分用メモ${cur ? "（あり）" : ""}</summary><textarea rows="3" placeholder="自分の言葉で書くと覚えやすくなります（例：ARPは「IP→MAC」。DNSは「名前→IP」）">${cur.replace(/</g, "&lt;")}</textarea><p class="small muted" aria-live="polite"></p>`;
  const ta = d.querySelector("textarea"), st = d.querySelector("p");
  let t = null;
  ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { S.qnotes ||= {}; if(ta.value.trim()) S.qnotes[id] = ta.value; else delete S.qnotes[id]; save(); st.textContent = "保存しました"; }, 500); });
  fb.after(d);
}

/* ---------- 1. まとめて検索 ---------- */
let SQ = "", GUIDE_IDX = null;
function searchAll(qs){
  const w = norm(qs); if(!w) return null;
  const hit = s => norm(s).includes(w);
  const terms = TERMS.filter(t => hit(t.t) || hit(t.y) || hit(t.d)).sort((a, b) => (hit(b.t) - hit(a.t)) || (b.f - a.f)).slice(0, 12);
  const abbr = typeof GLOSS !== "undefined" ? Object.entries(GLOSS).filter(([k, [f, m]]) => hit(k) || hit(f) || hit(m)).slice(0, 12) : [];
  if(!GUIDE_IDX){ GUIDE_IDX = []; try{ const tmp = document.createElement("div"); renderGuide(tmp); tmp.querySelectorAll("section.guide").forEach(s => GUIDE_IDX.push([s.querySelector("h2")?.textContent || "", s.textContent])); }catch(e){} }
  const guide = GUIDE_IDX.filter(([h, body]) => hit(h) || hit(body)).map(([h]) => h);
  const qs2 = QBANK.filter(q => !q.kind && !q.diff && (hit(q.q) || q.opts.some(hit))).slice(0, 15);
  const why = typeof ORIGINS !== "undefined" ? Object.keys(ORIGINS).filter(k => hit(k) || hit(ORIGINS[k].p) || hit(ORIGINS[k].s)).sort((a, b) => hit(b) - hit(a)).slice(0, 8) : [];
  const notes = [];
  (window.NOTE_DATA || []).forEach((n, k) => n.pts.forEach(([h, t], j) => { if(hit(h) || hit(t)) notes.push([k, j, h, t, n.title || ""]); }));
  return {terms, abbr, guide:guide.slice(0, 8), qs:qs2, why, notes:notes.slice(0, 8)};
}
ROUTES.search = function(){
  app.innerHTML = pageHead("まとめて検索", "用語・略語・なぜ生まれた？・要点ノート・攻略ガイド・問題を、まとめて探せます。");
  const p = document.createElement("section");
  p.className = "panel";
  p.innerHTML = `<input type="search" class="search" placeholder="例：公開鍵、DNS、稼働率、正規化" aria-label="検索する言葉" value="${SQ.replace(/"/g, "&quot;")}"><div class="sr" aria-live="polite"></div>`;
  app.appendChild(p);
  const inp = p.querySelector("input"), out = p.querySelector(".sr");
  const draw = () => {
    SQ = inp.value;
    const r = searchAll(SQ);
    if(!r){ out.innerHTML = `<p class="small muted">言葉を入れると、ここに結果が出ます。</p>`; return; }
    const n = r.terms.length + r.abbr.length + r.guide.length + r.qs.length + r.why.length + r.notes.length;
    out.innerHTML = !n ? `<p class="small">「${plain(SQ)}」は見つかりませんでした。言葉を短くするか、ひらがな・カタカナを変えて試してください。</p>` : `
      ${r.terms.length ? `<h3>用語ずかん（${r.terms.length}）</h3>${r.terms.map(t => `<button type="button" class="sr-item" data-term="${t.t}"><b>${t.t}</b><span>${(t.d.match(/^.*?。/) || [t.d])[0]}</span></button>`).join("")}` : ""}
      ${r.abbr.length ? `<h3>略語（${r.abbr.length}）</h3>${r.abbr.map(([k, [f, m]]) => `<div class="sr-item static"><b>${k}</b><span>${f}：${m}</span></div>`).join("")}` : ""}
      ${r.why.length ? `<h3>なぜ生まれた？（${r.why.length}）</h3>${r.why.map(k => `<button type="button" class="sr-item" data-why="${esc(k)}"><b>${esc(k)}</b><span>${esc(ORIGINS[k].p)}</span></button>`).join("")}` : ""}
      ${r.notes.length ? `<h3>要点まとめノート（${r.notes.length}）</h3>${r.notes.map(([k, j, h, t]) => `<button type="button" class="sr-item" data-note="${k}.${j}"><b>${esc(h)}</b><span>${esc(t)}</span></button>`).join("")}` : ""}
      ${r.guide.length ? `<h3>攻略ガイド（${r.guide.length}）</h3>${r.guide.map(h => `<button type="button" class="sr-item" data-guide="${h.replace(/"/g, "&quot;")}"><b>${h}</b><span>攻略ガイドのこの項目を開く</span></button>`).join("")}` : ""}
      ${r.qs.length ? `<h3>問題（${r.qs.length}）</h3>${r.qs.map(q => `<button type="button" class="sr-item" data-q="${q.id}"><b>${plain(q.q).slice(0, 60)}${plain(q.q).length > 60 ? "…" : ""}</b><span>タップでこの問題を解く</span></button>`).join("")}
        <button type="button" class="btn wide" data-allq>見つかった${r.qs.length}問をまとめて解く</button>` : ""}`;
    out.querySelectorAll("[data-term]").forEach(b => b.onclick = () => {
      if(typeof TM !== "undefined"){ TM.q = b.dataset.term; }
      go("#terms");
      setTimeout(() => { const s = app.querySelector('input[type="search"], input.search'); if(s){ s.value = b.dataset.term; s.dispatchEvent(new Event("input")); } }, 50);
    });
    out.querySelectorAll("[data-why]").forEach(b => b.onclick = () => { if(window.WHY_OPEN) WHY_OPEN(b.dataset.why); else go("#why"); });
    out.querySelectorAll("[data-note]").forEach(b => b.onclick = () => { if(window.LV_OPEN) LV_OPEN("n:" + b.dataset.note); else go("#notes"); });
    out.querySelectorAll("[data-guide]").forEach(b => b.onclick = () => {
      if(window.guideGo){ guideGo(b.dataset.guide); return; }
      go("#guide");
      setTimeout(() => { const h = [...app.querySelectorAll("section.guide h2")].find(x => x.textContent === b.dataset.guide); h?.scrollIntoView({block:"start"}); }, 80);
    });
    out.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const q = QBANK.find(x => x.id === b.dataset.q); if(q) startSet([q]); });
    out.querySelector("[data-allq]")?.addEventListener("click", () => startSet(r.qs));
  };
  let t = null;
  inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(draw, 200); });
  draw();
  setTimeout(() => inp.focus(), 50);
};

/* ---------- 2. 苦手まとめシート ---------- */
ROUTES.weaksheet = function(){
  app.innerHTML = pageHead("苦手まとめシート", "間違えた問題の答えと説明を1枚にまとめました。試験の前に見直そう。");
  const ids = typeof wrongIds === "function" ? wrongIds() : [];
  const qs = ids.map(id => (typeof questionById === "function" ? questionById(id) : null)).filter(Boolean);
  const p = document.createElement("section");
  p.className = "panel sheet";
  if(!qs.length){ p.innerHTML = `<p>間違えた問題はまだありません。問題演習で解いていくと、ここにたまります。</p>`; app.appendChild(p); return; }
  const by = {};
  qs.forEach(q => (by[q.sec || "other"] ||= []).push(q));
  const secName = id => (SECTIONS.find(s => s.id === id) || {title:"その他"}).title;
  p.innerHTML = `<div class="row between no-print"><span class="small muted">${qs.length}問</span><button type="button" class="btn" data-print>印刷・PDFにする</button></div>
    ${Object.entries(by).map(([sec, list]) => `<h3>${secName(sec)}（${list.length}）</h3><ol class="sheet-list">${list.map(q => {
      const right = plain(q.opts[q.a]), why = (typeof WHY !== "undefined" && WHY[q.id] && WHY[q.id][q.opts[q.a]]) || (q.why && q.why[q.opts[q.a]]) || "";
      const memo = S.qnotes?.[q.id];
      return `<li><p class="sq">${plain(q.q)}</p><p class="sa">→ <b>${right}</b>${why ? `　<span class="small">${plain(why)}</span>` : ""}</p>${q.exp && !why ? `<p class="small muted">${plain(q.exp)}</p>` : ""}${memo ? `<p class="small sm">✏ ${plain(memo)}</p>` : ""}</li>`;
    }).join("")}</ol>`).join("")}`;
  p.querySelector("[data-print]").onclick = () => print();
  app.appendChild(p);
};

/* ---------- 入口 ---------- */
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const chips = app.querySelector(".ht-chips");
  if(chips && !chips.querySelector(".search-chip")){
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip-lg search-chip"; b.textContent = "🔍 検索"; b.setAttribute("aria-label", "まとめて検索");
    b.onclick = () => go("#search");
    chips.prepend(b);
  }
};
const baseNote = ROUTES.notebook;
ROUTES.notebook = function(){
  baseNote.apply(this, arguments);
  if(app.querySelector(".sheet-link")) return;
  const ids = typeof wrongIds === "function" ? wrongIds() : [];
  if(!ids.length) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "btn wide sheet-link"; b.textContent = "📄 苦手まとめシートで見直す（印刷もできる）";
  b.onclick = () => go("#weaksheet");
  const panel = app.querySelector(".panel");
  panel ? panel.after(b) : app.appendChild(b);
};
})();
