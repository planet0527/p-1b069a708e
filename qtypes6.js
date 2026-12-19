/* 問題の種類（第6弾）：外した問題を、分かりやすい形で作り直したもの
   1) 仲間さがし（kind:"mate"）
      以前の「覚え方 → 用語」には、「〇〇の1つ。まぎらわしい仲間：A／B」というヒントの問題があった。
      ヒントが答えの用語そのものを説明しておらず、選択肢に「仲間」が入っていることもあって分かりにくかった。
      → 「このグループの仲間はどれ？」と、聞きたいことをそのまま聞く。
         ・グループの例として、同じ仲間の用語を2つ見せる（答えの用語は見せない）
         ・ほかの選択肢は、まったく別の分野のグループから選ぶ（どちらとも言える問題にしない）
         ・名前の一部が重なる用語、2つ以上のグループに出てくる用語は使わない
   2) 順番（kind:"order"）
      答えが1つに決まらなかった4問を、順番がはっきり決まる形に作り直す。
   並び順を固定して、毎回同じ問題・同じIDになるようにする。 */
(() => {
if(typeof QBANK === "undefined" || typeof DIFF_GROUPS === "undefined") return;
const G = DIFF_GROUPS.filter(g => g && Array.isArray(g.items) && g.items.length >= 3);
const count = new Map();
DIFF_GROUPS.forEach(g => (g.items || []).forEach(([t]) => count.set(t, (count.get(t) || 0) + 1)));
const uniq = t => count.get(t) === 1;
const FAMILY = {st:"st", sysst:"st"};
const fam = sec => FAMILY[sec] || sec;
const core = t => String(t).replace(/（[^）]*）|\([^)]*\)/g, "").replace(/方式$/, "").trim();
const clash = (t, g) => g.items.some(([u]) => { const a = core(t), b = core(u); return a.length >= 2 && b.length >= 2 && (a.includes(b) || b.includes(a)); });
const steps = [7, 19, 31, 43, 59, 71, 83, 97, 3, 11, 23, 37, 53, 67, 89];
const before = QBANK.length;

/* ---------- 1) 仲間さがし ---------- */
G.forEach((g, gi) => {
  const label = g.label, lab0 = core(label);
  g.items.forEach(([t, d], k) => {
    if(!uniq(t) || !d) return;
    if(label.includes(t) || (lab0.length >= 2 && t.includes(lab0))) return;     // 名前で答えが分かるものは作らない
    const mates = g.items.filter(([u]) => u !== t);
    if(mates.length < 2) return;
    const shown = [0, 1].map(j => mates[(k + j) % mates.length][0]);           // グループの例（答え以外の2つ）
    /* ほかの選択肢：別の分野のグループの用語。答えと長さが近いものを選ぶ（長さで答えが分からないように） */
    const cand = [];
    for(const s of steps){
      const h = G[(gi + s * (k + 1)) % G.length];
      if(!h || fam(h.sec) === fam(g.sec) || h.label === label) continue;
      h.items.forEach(([u, ud]) => {
        if(!uniq(u) || !ud || u === t || clash(u, g) || cand.some(c => c.t === u)) return;
        cand.push({t:u, d:ud, g:h, w:Math.abs(u.length - t.length) * 3 + cand.length});
      });
      if(cand.length >= 12) break;
    }
    const pickedG = new Set(), others = [];
    cand.sort((a, b) => a.w - b.w).forEach(c => { if(others.length < 3 && !pickedG.has(c.g.label)){ pickedG.add(c.g.label); others.push(c); } });
    if(others.length < 3) return;
    const opts = [t, ...others.map(o => o.t)];
    if(new Set(opts).size !== 4) return;
    const why = Object.fromEntries([[t, `正解。「${label}」の仲間：${d}`], ...others.map(o => [o.t, `「${o.g.label}」の用語：${o.d}`])]);
    QBANK.push({sec:g.sec, kind:"mate",
      q:`【仲間さがし】「${label}」のグループには、${shown.join("・")} などが入ります。次のうち、同じグループに入る用語はどれ？`,
      opts, a:0,
      exp:`${t}は「${label}」の仲間。${t}：${d}　同じグループには ${mates.map(m => m[0]).join("・")} があります。ほかの選択肢は別の分野の用語です。`,
      why});
  });
});

/* ---------- 2) 順番（答えが1つに決まる形に作り直したもの） ---------- */
const ORDERS2 = [
  ["dev", "オブジェクト指向での開発の流れ（分析から確かめるまで）",
    ["オブジェクト指向分析：業務の中から、登場するもの（オブジェクト）を見つける",
     "オブジェクト指向設計：クラスと、クラスどうしの関係を決める",
     "オブジェクト指向プログラミング：設計したクラスをプログラムにする",
     "テスト：クラスを組み合わせて、正しく動くかを確かめる"]],
  ["st", "SWOT分析を使った戦略づくり",
    ["自社の強み・弱み（内部）と、機会・脅威（外部）を書き出す",
     "「強み × 機会」のように4つを組み合わせて、戦略の案を出す（クロスSWOT）",
     "案の中から、取り組む戦略を選ぶ",
     "選んだ戦略を、具体的な実行計画にする"]],
  ["sec", "セキュリティインシデントへの対応の流れ",
    ["インシデントに気づく、または報告を受ける（検知）",
     "影響の範囲を確かめ、対応の優先度を決める（トリアージ）",
     "ネットワークから切り離すなどして、被害が広がるのを止める（封じ込め）",
     "システムを元に戻し、原因を分析して再発防止策を立てる（復旧と再発防止）"]],
  ["hw", "入出力を1回待つプロセスの状態の移り変わり",
    ["生成されて実行可能状態になる（CPUの順番待ち）",
     "CPUを割り当てられて実行状態になる",
     "入出力を始めて待ち状態になる",
     "入出力が終わって実行可能状態に戻る",
     "もう一度CPUを割り当てられて実行し、終了する"]]
];
ORDERS2.forEach(([sec, label, st]) => {
  const n = st.length, ok = st.join(" → ");
  const swaps = [];
  for(let j = 0; j < n - 1 && swaps.length < 3; j += Math.max(1, Math.floor((n - 1) / 3))){
    const s = st.slice(); [s[j], s[j + 1]] = [s[j + 1], s[j]];
    swaps.push([s.join(" → "), st[j], st[j + 1]]);
  }
  if(swaps.length < 3) swaps.push([st.slice().reverse().join(" → "), "", ""]);
  const opts = [ok, ...swaps.slice(0, 3).map(x => x[0])];
  if(new Set(opts).size !== opts.length) return;
  const why = Object.fromEntries([[ok, "正しい順番。"], ...swaps.slice(0, 3).map(([o, a, b]) => [o, a ? `「${a.split("：")[0]}」と「${b.split("：")[0]}」の順番が逆。` : "全体が逆の順番。"])]);
  QBANK.push({sec, kind:"order", q:`【順番】${label}の正しい順番は？`, opts, a:0, exp:`正しい順番：${ok}`, why});
});

if(typeof assignGenIds === "function") assignGenIds();
window.QTYPES6_COUNT = QBANK.length - before;

/* ---------- 問題演習の画面で、作り直したことを知らせる（閉じたら出さない） ---------- */
if(typeof ROUTES !== "undefined" && typeof ROUTES.practice === "function"){
  const base = ROUTES.practice;
  ROUTES.practice = function(...a){
    const r = base.apply(this, a);
    try{
      const app = document.getElementById("app");
      const src = app && app.querySelector("#psrc");
      if(src && !(S.ui && S.ui.qRemadeSeen) && !app.querySelector(".qremade")){
        const nm = QBANK.filter(q => q.kind === "mate").length;
        const box = document.createElement("div");
        box.className = "qremade";
        box.setAttribute("role", "note");
        box.innerHTML = `<p><b>🛠 問題を作り直しました</b></p>
          <p class="small">「覚え方 → 用語」のうち、ヒントが答えの手がかりになっていなかった問題を外し、聞きたいことをそのまま聞く<b>「🤝 仲間さがし」</b>（${nm}問）に作り直しました。あわせて、順番が1つに決まらなかった「順番」の4問も、答えがはっきり決まる形にしました。</p>
          <p class="small muted">外した問題の記録は、間違いノートや今日の解き直しには出てきません。</p>
          <div class="row"><button type="button" class="btn primary" data-try>仲間さがしをやってみる</button><button type="button" class="btn" data-ok>わかった</button></div>`;
        const close = () => { (S.ui ||= {}).qRemadeSeen = 1; save(); box.remove(); };
        box.querySelector("[data-ok]").onclick = close;
        box.querySelector("[data-try]").onclick = () => { (S.ui ||= {}).qRemadeSeen = 1; save(); PR.src = "mate"; render(); };
        (src.closest("section, .panel, details") || src).before(box);
      }
    }catch(e){}
    return r;
  };
}
})();
