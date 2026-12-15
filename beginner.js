/* 初心者向けの機能
   1. やさしいモード：問題に「ヒント（1つ消す）」と「わからない」ボタン
   2. 問題文の用語をタップすると、その場で意味が出る
   3. はじめての人向けの使い方ガイド（3ステップ）
   ※ ボス戦・模擬試験では、本番の練習のためにヒントを出さない */
(() => {
if(typeof quiz !== "function" || typeof S === "undefined") return;
const app = document.getElementById("app");
const easy = () => !(S.ui && S.ui.easy === false);        // 初期設定はオン
const noHelp = () => ["#test", "#mock"].includes(location.hash);

/* ---------- 用語のタップ辞書 ---------- */
let TERM_RE = null, TERM_MAP = null;
const first = s => { const m = String(s).match(/^.*?。/); return m ? m[0] : String(s); };
function buildTerms(){
  if(TERM_MAP || typeof TERMS === "undefined") return;
  TERM_MAP = new Map();
  TERMS.forEach(t => {
    const names = [t.t, ...t.t.split(/[・（）()／/]/)].map(s => s.trim()).filter(n => n.length >= 3 && !/^[0-9]+$/.test(n));
    names.forEach(n => { if(!TERM_MAP.has(n)) TERM_MAP.set(n, t); });
  });
  const keys = [...TERM_MAP.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  TERM_RE = new RegExp(keys.join("|"), "g");
}
function linkTerms(qEl, opts){
  buildTerms();
  if(!TERM_RE) return;
  const plainOpts = opts.map(o => String(o).replace(/<[^>]+>/g, ""));
  const used = new Set();
  const walker = document.createTreeWalker(qEl, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest(".abbr, .tlink") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const text = node.nodeValue; TERM_RE.lastIndex = 0;
    let m, last = 0; const frag = document.createDocumentFragment(); let changed = false;
    while((m = TERM_RE.exec(text))){
      const name = m[0], t = TERM_MAP.get(name);
      /* 答えになる用語や、選択肢に含まれる用語はリンクにしない（答えが分かってしまうため） */
      /* 意味の説明の中に選択肢の言葉が入っている用語もリンクにしない（例：「オブジェクト指向」の説明に答えの「継承」が出てくる） */
      const shown = first(t.d) + (t.y || "");
      if(used.has(t.t) || used.size >= 4 || plainOpts.some(o => o.includes(name) || name.includes(o) || o === t.t || (o.length >= 2 && shown.includes(o)))) continue;
      used.add(t.t); changed = true;
      frag.append(text.slice(last, m.index));
      const b = document.createElement("button");
      b.type = "button"; b.className = "tlink"; b.textContent = name; b.dataset.term = t.t;
      frag.append(b); last = m.index + name.length;
    }
    if(changed){ frag.append(text.slice(last)); node.replaceWith(frag); }
  });
  qEl.addEventListener("click", e => {
    const b = e.target.closest(".tlink"); if(!b) return;
    const t = TERMS.find(x => x.t === b.dataset.term); if(!t) return;
    let pop = qEl.nextElementSibling?.classList.contains("tdef") ? qEl.nextElementSibling : null;
    if(pop && pop.dataset.term === t.t){ pop.remove(); return; }
    pop?.remove();
    pop = document.createElement("div"); pop.className = "tdef"; pop.dataset.term = t.t; pop.setAttribute("role", "note");
    pop.innerHTML = `<b>${t.t}</b>${t.y ? `<small>${t.y}</small>` : ""}<p>${first(t.d)}</p>${t.easy ? `<p class="tdef-easy">💡 たとえると：${t.easy}</p>` : ""}<div class="row"><button type="button" class="link-btn" data-tj="${t.t}">くわしく見る</button><button type="button" class="link-btn" data-closepop>閉じる</button></div>`;
    pop.querySelector("[data-closepop]").onclick = () => pop.remove();
    qEl.after(pop);
  });
}

/* ---------- ヒント・わからない ---------- */
const baseQuiz = quiz;
quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
  let dontKnow = false;
  const wrapped = (ok, i) => {
    const extra = onAnswer ? onAnswer(ok, i) || "" : "";
    if(dontKnow && typeof PR !== "undefined" && PR.set && Array.isArray(PR.set.answers) && location.hash === "#practice") PR.set.answers[PR.set.i] = -1;
    return (dontKnow ? `<p class="dk-note">「わからない」と言えるのは大事な一歩。答えと解説を読んで、次に出たときに解けるようにしましょう。この問題は復習に回ります。</p>` : "") + extra;
  };
  const box = baseQuiz(qHTML, opts, ans, wrapped, expHTML, prev);
  const isGen = /^【/.test(String(qHTML).replace(/<[^>]+>/g, "").trim());
  const qEl = box.querySelector(".q");
  if(qEl && !isGen && !noHelp() && !(S.ui && S.ui.cfg && S.ui.cfg.tap === "off")) linkTerms(qEl, opts);
  if(!easy() || noHelp() || (Number.isInteger(prev) && prev >= 0)) return box;
  const btns = [...box.querySelectorAll(".opt")];
  const tools = document.createElement("div");
  tools.className = "easy-tools";
  tools.innerHTML = `${opts.length >= 3 ? `<button type="button" class="easy-btn" data-hint>💡 ヒント：1つ消す</button>` : ""}<button type="button" class="easy-btn" data-dk>🤷 わからない</button>`;
  box.querySelector(".opts").after(tools);
  const done = () => tools.remove();
  btns.forEach(b => b.addEventListener("click", done));
  const hint = tools.querySelector("[data-hint]");
  if(hint) hint.onclick = () => {
    const wrong = btns.map((b, k) => k).filter(k => k !== ans && !btns[k].disabled);
    const k = wrong[Math.floor(Math.random() * wrong.length)];
    btns[k].disabled = true; btns[k].classList.add("elim");
    hint.disabled = true; hint.textContent = "💡 1つ消しました";
  };
  tools.querySelector("[data-dk]").onclick = () => {
    dontKnow = true;
    const k = btns.findIndex((b, j) => j !== ans);
    btns[k].disabled = false; btns[k].click();
    btns[k].classList.remove("ng");
    const strong = box.querySelector(".fb strong");
    if(strong) strong.textContent = `わからなくてOK！ 正解は「${String(opts[ans]).replace(/<[^>]+>/g, "")}」`;
  };
  return box;
};

/* ---------- 使い方ガイド ---------- */
const STEPS = [
  ["① まずはレッスン", "「レッスン」タブのステージ1から。図を見て、予想して、確認問題を1問解く流れです。最初は勘で答えてOK。", "#lessons", "レッスンを開く"],
  ["② 問題演習で慣れる", "ホームの「問題演習」で5〜10問ずつ。わからない問題は「わからない」ボタンで答えを見て大丈夫。問題文の下線の用語をタップすると意味が出ます。", "#practice", "問題演習を開く"],
  ["③ 間違いは自動で復習", "間違えた問題は1日後・3日後・7日後にもう一度出ます。ホームの「今日のひと押し」の3問だけでも毎日続けるのがコツです。", null, "はじめる"]
];
function tourCard(){
  /* もう済ませたステップは飛ばす（レッスンをやった人に「まずはレッスン」を出さない） */
  const didLesson = Object.keys(S.cards || {}).length > 0, didPractice = (S.practice?.done || 0) > 0;
  let i = didLesson ? (didPractice ? 2 : 1) : 0;
  const el = document.createElement("section");
  el.className = "panel tour-card";
  const draw = () => {
    const [t, d, link, lab] = STEPS[i];
    el.innerHTML = `<div class="row between"><b>はじめての使い方 ${i + 1}/${STEPS.length}</b><button type="button" class="link-btn" data-skip>とじる</button></div>
      <p class="tour-t">${t}</p><p class="small">${d}</p>
      <div class="tour-dots">${STEPS.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
      <div class="row between">${i ? `<button type="button" class="btn" data-prev>もどる</button>` : "<span></span>"}
      ${i < STEPS.length - 1 ? `<button type="button" class="btn primary" data-next>次へ</button>` : `<button type="button" class="btn primary" data-end>${lab}</button>`}</div>
      ${link ? `<button type="button" class="link-btn" data-go="${link}">${lab} →</button>` : ""}`;
    el.querySelector("[data-skip]").onclick = finish;
    el.querySelector("[data-next]")?.addEventListener("click", () => { i++; draw(); });
    el.querySelector("[data-prev]")?.addEventListener("click", () => { i--; draw(); });
    el.querySelector("[data-end]")?.addEventListener("click", finish);
    el.querySelector("[data-go]")?.addEventListener("click", e => { finish(); go(e.target.dataset.go); });
  };
  const finish = () => { S.ui ||= {}; S.ui.tourDone = true; save(); el.remove(); };
  draw();
  return el;
}
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  if(!(S.ui && S.ui.tourDone)){
    const head = app.querySelector(".home-top");
    if(head) head.after(tourCard());
  }
  /* 設定に「やさしいモード」と「使い方をもう一度見る」を追加 */
  const box = document.getElementById("settingsBox");
  if(box && !box.querySelector(".easy-set")){
    const row = document.createElement("div");
    row.className = "easy-set sub-sec";
    row.innerHTML = `<label class="row between"><span><b>やさしいモード</b><br><small class="muted">問題に「ヒント（1つ消す）」と「わからない」ボタンを出します（ボス戦・模擬試験では出ません）</small></span><input type="checkbox" ${easy() ? "checked" : ""} aria-label="やさしいモード"></label>
      <button type="button" class="btn" data-tour>使い方ガイドをもう一度見る</button>`;
    row.querySelector("input").onchange = e => { S.ui ||= {}; S.ui.easy = e.target.checked; save(); };
    row.querySelector("[data-tour]").onclick = () => { S.ui ||= {}; S.ui.tourDone = false; save(); render(); scrollTo(0, 0); };
    (box.querySelector(".sub-sec") || box.lastElementChild).before(row);
  }
};
})();
