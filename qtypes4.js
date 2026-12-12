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
names.forEach((n, i) => {
  const c = catOf(n), same = byCat[c], k = same.indexOf(n);
  const pick = [];
  for(const s of steps){
    const m = same[(k + s) % same.length];
    if(m !== n && !pick.includes(m)) pick.push(m);
    if(pick.length === 3) break;
  }
  if(pick.length < 3) names.forEach((m, j) => { if(pick.length < 3 && m !== n && !pick.includes(m) && (j + i) % 7 === 0) pick.push(m); });
  if(pick.length < 3) return;
  KINDS.forEach(([kind, f, qf, lab]) => {
    const right = ORIGINS[n][f], opts = [right, ...pick.map(m => ORIGINS[m][f])];
    if(new Set(opts).size !== 4) return;
    const why = Object.fromEntries([[right, `正しい。「${n}」の${lab}。`], ...pick.map(m => [ORIGINS[m][f], `これは「${m}」の${lab}。`])]);
    QBANK.push({sec:T2SEC[c] || "basic", kind, q:qf(n), opts, a:0,
      exp:`困っていたこと：${ORIGINS[n].p}　そこで生まれた：${ORIGINS[n].s}　残る弱点：${ORIGINS[n].w}`, why});
  });
});
if(typeof assignGenIds === "function") assignGenIds();
})();
