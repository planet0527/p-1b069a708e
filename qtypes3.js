/* 問題の種類（第3弾）：用語の仲間分け
   ・仲間はずれ：あるグループの用語3つ＋別の分野の用語1つから、仲間でないものを選ぶ
   ・どの分類？：用語を見て、どのグループ（分類）の仲間かを選ぶ
   どちらも、ほかの分野から相手を選ぶので「どちらとも言える」問題にならないようにしている。
   並び順を固定して、毎回同じ問題・同じIDになるようにする。 */
(() => {
if(typeof QBANK === "undefined" || typeof DIFF_GROUPS === "undefined") return;
const G = DIFF_GROUPS;
const count = new Map();
G.forEach(g => g.items.forEach(([t]) => count.set(t, (count.get(t) || 0) + 1)));
const uniq = t => count.get(t) === 1;          // 2つ以上のグループに出てくる用語は使わない
const DEF = {};
G.forEach(g => g.items.forEach(([t, d]) => { DEF[t] ||= d; }));
const steps = [7, 19, 31, 43, 59, 71, 83, 97, 3, 11, 23, 37];
const fromOther = (gi, k, used) => {
  for(const s of steps){
    const h = G[(gi + s + k) % G.length];
    if(h.sec === G[gi].sec || h.label === G[gi].label || used.includes(h.label)) continue;
    return h;
  }
  return null;
};

/* ---------- 仲間はずれ ---------- */
G.forEach((g, gi) => {
  const mem = g.items.filter(([t]) => uniq(t));
  if(mem.length < 3) return;
  const rounds = mem.length >= 5 ? 2 : 1;
  for(let r = 0; r < rounds; r++){
    const three = [0, 1, 2].map(j => mem[(r * 2 + j) % mem.length]);
    const og = fromOther(gi, r, []);
    if(!og) continue;
    const outs = og.items.filter(([t]) => uniq(t));
    if(!outs.length) continue;
    const [ot, od] = outs[(gi + r) % outs.length];
    const opts = [ot, ...three.map(x => x[0])];
    const why = Object.fromEntries([[ot, `仲間はずれ。${od}（${og.label}の仲間）。`], ...three.map(([t, d]) => [t, `${g.label}の仲間：${d}。`])]);
    QBANK.push({sec:g.sec, kind:"odd", q:`【仲間はずれ】「${g.label}」の仲間でないものはどれ？`, opts, a:0,
      exp:`${ot}は「${og.label}」の用語。ほかの3つは「${g.label}」の仲間です。`, why});
  }
});

/* ---------- どの分類？ ---------- */
G.forEach((g, gi) => {
  g.items.forEach(([t, d], k) => {
    if(!uniq(t) || g.label.includes(t)) return;
    const used = [], others = [];
    for(let j = 0; j < 3; j++){
      const h = fromOther(gi, k + j * 5, used);
      if(!h) break;
      used.push(h.label); others.push(h);
    }
    if(others.length < 3) return;
    const opts = [g.label, ...others.map(h => h.label)];
    const why = Object.fromEntries([[g.label, `${t}は「${g.label}」の仲間。ほかに ${g.items.filter(x => x[0] !== t).map(x => x[0]).slice(0, 3).join("・")} など。`],
      ...others.map(h => [h.label, `${h.items.map(x => x[0]).slice(0, 3).join("・")} などの分類。`])]);
    QBANK.push({sec:g.sec, kind:"cat", q:`【どの分類？】「${t}」は、どの分類の用語？`, opts, a:0, exp:`${t}：${d}。「${g.label}」の仲間です。`, why});
  });
});
assignGenIds();
})();
