/* 学習者目線の解説
   ・間違えたとき：「あなたが選んだ答えは何だったのか」→「正解の理由」→「見分けるポイント」の順に、すぐ見える形で出す
   ・「なぜ間違えた？」をワンタップで記録し、間違え方に合ったアドバイスを出す（間違いノートに「間違え方のくせ」）
   どの画面の4択でも働くように quiz() を包む。 */
(() => {
if(typeof quiz !== "function") return;
const plain = h => String(h ?? "").replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
let BYQ = null;
const findQ = qHTML => {
  if(!BYQ){ BYQ = new Map(); if(typeof QBANK !== "undefined") QBANK.forEach(x => BYQ.set(x.q, x)); if(typeof CARDS !== "undefined") CARDS.forEach((c, i) => { if(c.quiz) BYQ.set(c.quiz.q, {...c.quiz, id:"c:" + i}); }); }
  return BYQ.get(plain(qHTML)) || null;
};
const whyOf = q => q?.why || (typeof WHY !== "undefined" && q?.id ? WHY[q.id] : null) || null;
/* 見分けるポイント：正解が用語なら、その覚え方。区別グループにあれば、選んだ用語との違い */
let DIFF_DESC = null;
const diffDesc = n => { if(!DIFF_DESC){ DIFF_DESC = {}; (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).forEach(g => g.items.forEach(([t, d]) => { DIFF_DESC[t] ||= d; DIFF_DESC[t.replace(/（[^）]*）/g, "").trim()] ||= d; })); } return DIFF_DESC[n]; };
/* 「〇〇の1つ。まぎらわしい仲間：…」の形は見分け方ではなく仲間の一覧なので、見出しを変えて分かりやすくする */
const pointHTML = k => /まぎらわしい仲間/.test(k)
  ? `<p class="ex-point"><b>同じグループの用語</b>${esc(k.replace(/^「([^」]+)」の1つ。まぎらわしい仲間：/, "「$1」の仲間：").replace(/／/g, "・"))}　← この中で、違いを1つ言えるようにしよう</p>`
  : `<p class="ex-point"><b>見分けるポイント</b>${esc(k)}</p>`;
const termK = n => (typeof TERMS !== "undefined" ? TERMS.find(t => t.t === n)?.k : null);

const REASONS = [
  ["know", "知らなかった", "用語ずかんで意味を読み、「また見たい」を付けておこう。次に見たときに思い出せれば十分です。", "#terms"],
  ["mix", "似た用語と混同", "「比べる」表で、2つの違いを1つだけ言えるようにしよう（例：IDSは見つける、IPSは止める）。", null],
  ["read", "問題文の読み違い", "「適切なもの／適切でないもの」「すべて」「最も」に線を引くつもりで読もう。よく出る問題形式で型に慣れると防げます。", "#patterns"],
  ["calc", "計算ミス", "途中の式を計算メモに書き、単位（ビット・バイト、%）をそろえてから計算しよう。", "#calcbook"]
];
const st = () => ((S.ui ||= {}).miss ||= {});

const baseQuiz = quiz;
/* 「適切でないもの」など、逆向きに聞く問題は、その言葉を目立たせて読み違いを防ぐ */
const NEG = /(適切でない|誤っている|含まれない|仲間でない|使われない|当てはまらない|正しくない|該当しない)(もの)?/g;
const markNeg = h => typeof h === "string" ? h.split(/(<[^>]*>)/).map(x => x.startsWith("<") ? x : x.replace(NEG, '<b class="q-neg">$&</b>')).join("") : h;
quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
  return baseQuiz(markNeg(qHTML), opts, ans, (ok, i) => {
    const extra = onAnswer ? onAnswer(ok, i) || "" : "";
    try{
      const q = findQ(qHTML), why = whyOf(q);
      const mine = plain(opts[i]), right = plain(opts[ans]);
      let h = "";
      if(!ok){
        const wm = why?.[mine] || diffDesc(mine);
        const wr = why?.[right] || diffDesc(right);
        if(wm || wr) h += `<div class="ex-box"><div class="ex-row ng"><b>あなたの答え</b><span>「${esc(mine)}」${wm ? `<br><small>→ ${esc(wm)}</small>` : ""}</span></div><div class="ex-row ok"><b>正解</b><span>「${esc(right)}」${wr ? `<br><small>→ ${esc(wr)}</small>` : ""}</span></div></div>`;
        const k = termK(right);
        if(k && q?.kind !== "mate") h += pointHTML(k);
        h += `<div class="ex-why" data-qid="${esc(q?.id || "")}"><span class="small muted">なぜ間違えた？（1つ選ぶと、次に防ぐコツが出ます）</span><div class="ex-chips">${REASONS.map(([key, lab]) => `<button type="button" class="chipbtn" data-miss="${key}">${lab}</button>`).join("")}</div><p class="ex-tip" hidden></p></div>`;
      } else {
        const k = termK(right);
        if(k && q?.kind !== "mate") h += pointHTML(k);
      }
      return h + extra;
    }catch(e){ return extra; }
  }, expHTML, prev);
};
document.addEventListener("click", ev => {
  const b = ev.target.closest?.("[data-miss]"); if(!b) return;
  const box = b.closest(".ex-why"), key = b.dataset.miss, R = REASONS.find(x => x[0] === key);
  box.querySelectorAll("[data-miss]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  const s = st(); s[key] = (s[key] || 0) + 1;
  const qid = box.dataset.qid; if(qid){ (s.q ||= {})[qid] = key; }
  if(typeof save === "function") save();
  const tip = box.querySelector(".ex-tip");
  tip.hidden = false;
  tip.innerHTML = `${esc(R[2])}${R[3] ? ` <button type="button" class="chipbtn" data-go="${R[3]}">開く</button>` : ""}`;
  tip.querySelector("[data-go]")?.addEventListener("click", () => go(R[3]));
});

/* 間違いノートの上に「間違え方のくせ」 */
if(typeof ROUTES !== "undefined" && ROUTES.notebook){
  const base = ROUTES.notebook;
  ROUTES.notebook = function(...a){
    const r = base.apply(this, a);
    try{
      const s = st(), tot = REASONS.reduce((t, [k]) => t + (s[k] || 0), 0);
      const app = document.getElementById("app");
      const p = document.createElement("section");
      p.className = "panel ex-habit";
      if(!tot) p.innerHTML = `<b>間違え方のくせ</b><p class="small muted">問題を間違えたときに「なぜ間違えた？」を選ぶと、ここに自分のくせと対策がまとまります。</p>`;
      else {
        const top = REASONS.slice().sort((x, y) => (s[y[0]] || 0) - (s[x[0]] || 0))[0];
        p.innerHTML = `<b>間違え方のくせ</b><div class="ex-bars">${REASONS.map(([k, lab]) => `<div class="ex-bar"><span>${lab}</span><span class="cb-cbar"><i style="width:${Math.round((s[k] || 0) / tot * 100)}%"></i></span><span class="num small">${s[k] || 0}</span></div>`).join("")}</div><p class="small"><b>いちばん多いのは「${top[1]}」。</b>${esc(top[2])}</p>`;
      }
      const head = app.querySelector(".mg-strip") || app.querySelector(".pagehead");
      if(head) head.after(p); else app.prepend(p);
    }catch(e){}
    return r;
  };
}
})();
