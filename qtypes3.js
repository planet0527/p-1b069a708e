/* 問題の種類（第3弾）：用語の仲間分け
   ・仲間はずれ：あるグループの用語3つ＋別の分野の用語1つから、仲間でないものを選ぶ
   ・どの分類？：用語を見て、どのグループ（分類）の仲間かを選ぶ
   どちらも、ほかの分野から相手を選ぶので「どちらとも言える」問題にならないようにしている。
   分野が違っても内容が近い分類（NEAR）や、名前が重なる用語どうしも並べない。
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
/* 分野が違っても内容が近い分類どうしは、同じ問題に並べない（「どちらとも言える」を防ぐ） */
const FAMILY = {st:"st", sysst:"st"};
const fam = sec => FAMILY[sec] || sec;
const NEAR = [
  ["RASIS","情報セキュリティの特性"], ["業務の改革と自動化","企業間の連携"], ["新しいビジネスとサービス","現実と仮想を重ねる技術"],
  ["新しいビジネスとサービス","IoTで使う通信"], ["バックアップの方式","RAID"], ["バックアップの方式","障害回復"],
  ["復旧・保守の指標","RASIS"], ["復旧・保守の指標","信頼性設計"], ["復旧・保守の指標","切替えと待機"], ["復旧・保守の指標","災害対策の拠点"],
  ["データ活用の基盤","データの活用"], ["AI・機械学習","データの活用"], ["CPUの性能指標","性能評価"],
  ["メールのプロトコル","迷惑メール・なりすましメールの対策"], ["弱点を見つける検査","レビューの手法"], ["弱点を見つける検査","テストの工程"],
  ["リスク対応","リスクマネジメントの段階"], ["セキュリティの組織と仕組み","統制とガバナンス"], ["統制とガバナンス","IT・情報に関する法律"],
  ["統計の値","QC七つ道具"], ["アクセスの制御","統制とガバナンス"], ["補助記憶装置","RAID"]
];
const near = (a, b) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
/* 名前の一部が重なる用語（例：ラウンドロビン と ラウンドロビン方式）も紛らわしいので並べない */
const core = t => t.replace(/（[^）]*）/g, "").replace(/方式$/, "").trim();
const clash = (t, h) => h.items.some(([u]) => { const a = core(t), b = core(u); return a.length >= 2 && b.length >= 2 && (a.includes(b) || b.includes(a)); });
const fromOther = (gi, k, used, t) => {
  for(const s of steps){
    const h = G[(gi + s + k) % G.length];
    if(fam(h.sec) === fam(G[gi].sec) || h.label === G[gi].label || used.includes(h.label) || near(h.label, G[gi].label)) continue;
    if(t && clash(t, h)) continue;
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
    const outs = og.items.filter(([t]) => uniq(t) && !clash(t, g));
    if(!outs.length) continue;
    /* 仲間はずれも、ほかの3つと長さが近いものを選ぶ */
    const avg = three.reduce((n, x) => n + x[0].length, 0) / 3;
    const [ot, od] = outs.map((x, i) => ({x, d:Math.abs(x[0].length - avg) * 3 + ((i - (gi + r)) % outs.length + outs.length) % outs.length})).sort((p, q) => p.d - q.d)[0].x;
    const opts = [ot, ...three.map(x => x[0])];
    const why = Object.fromEntries([[ot, `仲間はずれ。${od}（${og.label}の仲間）。`], ...three.map(([t, d]) => [t, `${g.label}の仲間：${d}。`])]);
    QBANK.push({sec:g.sec, kind:"odd", q: r === 0 ? `【仲間はずれ】「${g.label}」の仲間でないものはどれ？` : `【仲間はずれ】次のうち、「${g.label}」に入らないものはどれ？`, opts, a:0,
      exp:`${ot}は「${og.label}」の用語。ほかの3つは「${g.label}」の仲間です。`, why});
  }
});

/* ---------- どの分類？ ---------- */
G.forEach((g, gi) => {
  g.items.forEach(([t, d], k) => {
    if(!uniq(t) || g.label.includes(t) || t.includes(g.label.replace(/（.*?）/g, ""))) return;   // 「RAID5はどの分類？→RAID」のように名前で答えが分かるものは作らない
    /* 条件に合う分類を多めに集め、正解の分類名と長さが近いものから3つ選ぶ（長さで答えが分からないように） */
    const used = [], pool = [];
    for(let j = 0; j < 24; j++){
      const h = fromOther(gi, k + j * 5, used, t);
      if(!h) break;
      used.push(h.label); pool.push(h);
    }
    const others = pool.map((h, i) => ({h, d:Math.abs(h.label.length - g.label.length) * 4 + i})).sort((x, y) => x.d - y.d).slice(0, 3).map(x => x.h);
    if(others.length < 3) return;
    const opts = [g.label, ...others.map(h => h.label)];
    const why = Object.fromEntries([[g.label, `${t}は「${g.label}」の仲間。ほかに ${g.items.filter(x => x[0] !== t).map(x => x[0]).slice(0, 3).join("・")} など。`],
      ...others.map(h => [h.label, `${h.items.map(x => x[0]).slice(0, 3).join("・")} などの分類。`])]);
    QBANK.push({sec:g.sec, kind:"cat", q:`【どの分類？】「${t}」は、どの分類の用語？`, opts, a:0, exp:`${t}：${d}。「${g.label}」の仲間です。`, why});
  });
});
assignGenIds();
})();
