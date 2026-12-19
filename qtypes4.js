/* 問題の種類（第4弾）：なぜ生まれた？辞典から作る「目的・しくみ・弱点」の問題
   ・目的：その技術は、どんな困りごとを解決するために生まれたか
   ・しくみ：どんなアイデアで解決したか
   ・弱点：どんな弱点・注意点が残るか
   科目Aで多い「〜の目的はどれか」「〜の説明として適切なものはどれか」の形の練習になる。
   選択肢は同じ分類の別の技術から選ぶ（並び方を固定して、毎回同じ問題・同じIDにする）。 */
(() => {
if(typeof QBANK === "undefined" || typeof ORIGINS === "undefined" || typeof TERMS === "undefined") return;
const T2SEC = {ai:"basic", sec:"sec", nw:"nw", db:"db", hw:"hw", sys:"sys", basic:"basic", dev:"dev", mgmt:"mgmt", st:"st", law:"st"};
const catOf = n => TERMS.find(t => t.t === n)?.c;
const names = Object.keys(ORIGINS).filter(n => catOf(n));
const byCat = {};
names.forEach(n => (byCat[catOf(n)] ||= []).push(n));
const steps = [1, 4, 9, 2, 7, 12, 5, 16, 3, 11];
const KINDS = [
  ["purpose", "p", n => `【目的】「${n}」が生まれた理由（解決したかった困りごと）として、最も適切なものはどれか。`, "困っていたこと"],
  ["idea", "s", n => `【しくみ】「${n}」の考え方（どのように解決したか）として、最も適切なものはどれか。`, "そこで生まれた"],
  ["weak", "w", n => `【弱点】「${n}」の弱点・注意点として、最も適切なものはどれか。`, "残る弱点"]
];
/* 攻撃や問題そのものの項目は「目的」ではなく「なぜ起きる・対策・残る課題」で聞く */
const KINDS_T = [
  ["purpose", "p", n => `【なぜ起きる】「${n}」が起きる理由・狙われる弱点として、最も適切なものはどれか。`, "なぜ起きるか"],
  ["idea", "s", n => `【対策】「${n}」への対策として、最も適切なものはどれか。`, "対策"],
  ["weak", "w", n => `【残る課題】「${n}」の対策をしても残る課題として、最も適切なものはどれか。`, "残る課題"]
];
/* 選択肢の文の中の用語名は〇〇で隠す（名前で答えが分かってしまわないように）。
   ほかの技術の文に、この技術の名前が出てくるものは紛らわしいので、選択肢に使わない。 */
const hasName = (text, n) => nameParts(n).some(w => String(text).includes(w));
/* 正解とほとんど同じ文（例：IPv6 と NAT の「アドレス不足」）は、どちらも正解に見えるので選択肢に使わない */
const BGC = new Map();
const bg = s => { let r = BGC.get(s); if(r) return r; r = new Set(); for(let i = 0; i < s.length - 1; i++) r.add(s.slice(i, i + 2)); BGC.set(s, r); return r; };   // 同じ文の計算を使い回して起動を速く
const alike = (a, b) => { const A = bg(a), B = bg(b); let c = 0; A.forEach(x => B.has(x) && c++); return c / Math.max(1, Math.min(A.size, B.size)) > .55; };
names.forEach((n, i) => {
  const c = catOf(n), same = byCat[c], k = same.indexOf(n);
  const threat = typeof ORIGIN_THREAT !== "undefined" && ORIGIN_THREAT.has(n);
  (threat ? KINDS_T : KINDS).forEach(([kind, f, qf, lab]) => {
    const pick = [];
    for(const s of steps.concat([6, 8, 10, 13, 14, 15, 17, 18])){
      const m = same[(k + s) % same.length];
      if(m !== n && !pick.includes(m) && !hasName(ORIGINS[m][f], n) && !alike(ORIGINS[m][f], ORIGINS[n][f])) pick.push(m);
      if(pick.length === 3) break;
    }
    if(pick.length < 3) names.forEach((m, j) => { if(pick.length < 3 && m !== n && !pick.includes(m) && !hasName(ORIGINS[m][f], n) && !alike(ORIGINS[m][f], ORIGINS[n][f]) && (j + i) % 5 === 0) pick.push(m); });
    if(pick.length < 3) return;
    const right = maskName(ORIGINS[n][f], n), opts = [right, ...pick.map(m => maskName(ORIGINS[m][f], m))];
    if(new Set(opts).size !== 4) return;
    const why = Object.fromEntries([[right, `正しい。「${n}」の${lab}。`], ...pick.map((m, j) => [opts[j + 1], `これは「${m}」についての説明。`])]);
    /* 選択肢に〇〇があるときは、何を隠したのかを問題文で伝える */
    const note = opts.some(o => o.includes("〇〇")) ? "（選択肢の〇〇は、その技術の名前を隠したもの）" : "";
    QBANK.push({sec:T2SEC[c] || "basic", kind, q:qf(n) + note, idq:qf(n), opts, a:0,
      exp:(threat ? ["なぜ起きる", "対策", "残る課題"] : ["困っていたこと", "そこで生まれた", "残る弱点"]).map((h, j) => `${h}：${String(ORIGINS[n]["psw"[j]]).replace(new RegExp("^" + h + "として、"), "")}`).join("　"), why});
  });
});
if(typeof assignGenIds === "function") assignGenIds();
})();
