/* 図で分かる解説
   ・稼働率：時間の帯（動く MTBF ／ 止まる MTTR）
   ・並列／直列：面積の図（全体の正方形を「動く・止まる」で縦横に分け、止まる角を見せる）
   ・NTP：片道の時間の出し方と、同じ瞬間の2つの時計の比べ方
   問題に答えたあと「📊 図で見る解説」として出す。公式ずかんのカードにも同じ図を入れる。
   数字は問題ごとに入れる（QBANK の fig 欄、または下の FIGQ） */
(() => {
const n = x => Number(x).toLocaleString("ja-JP");
const r4 = x => Math.round(x * 10000) / 10000;
const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${Math.round((o.fs || 13) * 1.18)}" font-weight="${o.b ? 700 : 400}" fill="${o.c || "var(--ink)"}">${s}</text>`;
const box = (x, y, w, h, kind) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${kind === "bad" ? "color-mix(in srgb,var(--bad) 22%,var(--card))" : kind === "good" ? "color-mix(in srgb,var(--good) 20%,var(--card))" : kind === "acc" ? "color-mix(in srgb,var(--accent) 12%,var(--card))" : "var(--card)"}" stroke="${kind === "bad" ? "var(--bad)" : kind === "good" ? "var(--good)" : "var(--line)"}" stroke-width="1.2"/>`;
const svg = (h, body, label) => `<svg class="fx-svg" viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;

/* 稼働率の時間の帯 */
function availBar(mtbf, mttr, name = ""){
  const tot = mtbf + mttr, a = r4(mtbf / tot);
  const W = 300, w1 = Math.max(Math.min(W * mtbf / tot, W - 46), 150), w2 = W - w1;
  return svg(130, `${name ? txt(30, 18, name, {a:"start", b:1}) : ""}
    ${box(30, 28, w1, 40, "good")}${txt(30 + w1 / 2, 53, `動く ${n(mtbf)}（MTBF）`, {b:1})}
    ${box(30 + w1, 28, w2, 40, "bad")}${txt(30 + w1 + w2 / 2, 53, `${n(mttr)}`, {fs:12})}
    ${txt(30 + w1 + w2 / 2, 84, "修理（MTTR）", {fs:11, c:"var(--muted)"})}
    ${txt(180, 104, `1サイクル ＝ ${n(mtbf)} ＋ ${n(mttr)} ＝ ${n(tot)}`, {fs:12, c:"var(--muted)"})}
    ${txt(180, 124, `動いている割合 ＝ ${n(mtbf)} ÷ ${n(tot)} ＝ ${a}`, {b:1})}`, "稼働率を時間の帯で表した図");
}
/* 並列（と直列）の面積の図 */
function areaModel(a, b, serial){
  const fa = r4(1 - a), fb = r4(1 - b), both = r4(fa * fb);
  const S = 200, x0 = 90, y0 = 40;
  const wa = Math.max(S * fa, 36), hb = Math.max(S * fb, 30);   /* 止まる部分は見やすく太めに */
  const xs = x0 + S - wa, ys = y0 + S - hb;
  const cells = serial
    ? `${box(x0, y0, S - wa, S - hb, "good")}${txt(x0 + (S - wa) / 2, y0 + (S - hb) / 2, "両方動く", {b:1})}${txt(x0 + (S - wa) / 2, y0 + (S - hb) / 2 + 18, "ここだけOK", {fs:12})}
       ${box(xs, y0, wa, S - hb, "bad")}${box(x0, ys, S - wa, hb, "bad")}${box(xs, ys, wa, hb, "bad")}`
    : `${box(x0, y0, S - wa, S - hb, "good")}${txt(x0 + (S - wa) / 2, y0 + (S - hb) / 2, "両方動く", {b:1})}
       ${box(xs, y0, wa, S - hb, "good")}${box(x0, ys, S - wa, hb, "good")}${txt(x0 + (S - wa) / 2, ys + hb / 2 + 5, "2だけ止まる→OK", {fs:11})}
       ${box(xs, ys, wa, hb, "bad")}`;
  const res = serial ? `直列：緑の四角だけ ＝ ${a} × ${b} ＝ ${r4(a * b)}` : `並列：赤い角以外ぜんぶ ＝ 1 − ${fa} × ${fb} ＝ ${r4(1 - both)}`;
  return svg(320, `${txt(x0 + (S - wa) / 2, 30, `1台目 動く ${a}`, {fs:12})}${txt(xs + wa / 2, 30, `止 ${fa}`, {fs:12})}
    ${txt(84, y0 + (S - hb) / 2, `2台目`, {a:"end", fs:12})}${txt(84, y0 + (S - hb) / 2 + 16, `動く ${b}`, {a:"end", fs:12})}${txt(84, ys + hb / 2 + 4, `止 ${fb}`, {a:"end", fs:12})}
    ${cells}
    ${serial ? "" : `${txt(180, y0 + S + 20, `右下の赤い角＝両方止まる ${fa}×${fb}＝${both}`, {fs:12, c:"var(--bad)", b:1})}${txt(xs - 34, y0 + 40, "1だけ止まる", {fs:11})}${txt(xs - 34, y0 + 55, "→OK", {fs:11})}`}
    ${txt(180, y0 + S + 46, res, {b:1})}
    ${txt(180, y0 + S + 66, "止まる部分は見やすいように太めに描いています", {fs:11, c:"var(--muted)"})}`, serial ? "直列の稼働率を面積で表した図" : "並列の稼働率を面積で表した図");
}
/* NTP */
function ntpFigs(t, ask){
  const [t1, t2, t3, t4] = t, rt = t4 - t1, inside = t3 - t2, trav = rt - inside, one = trav / 2;
  const pcAt = t1 + one, off = pcAt - t2;
  const seq = svg(250, `${txt(70, 18, "PCの時計", {b:1})}${txt(250, 18, "サーバの時計", {b:1})}
    <line x1="70" y1="26" x2="70" y2="200" stroke="var(--line)" stroke-width="2"/><line x1="250" y1="26" x2="250" y2="200" stroke="var(--line)" stroke-width="2"/>
    <line x1="70" y1="45" x2="248" y2="95" stroke="var(--accent)" stroke-width="1.8"/><polygon points="248,95 238,88 236,97" fill="var(--accent)"/>
    <line x1="250" y1="130" x2="72" y2="180" stroke="var(--accent)" stroke-width="1.8"/><polygon points="72,180 82,173 84,182" fill="var(--accent)"/>
    ${txt(64, 49, `送信 ${n(t1)}`, {a:"end", fs:12})}${txt(64, 184, `受信 ${n(t4)}`, {a:"end", fs:12})}
    ${txt(256, 99, `受信 ${n(t2)}`, {a:"start", fs:12})}${txt(256, 134, `送信 ${n(t3)}`, {a:"start", fs:12})}
    ${txt(256, 117, `中に ${n(inside)}`, {a:"start", fs:11, c:"var(--bad)"})}
    ${txt(180, 222, `往復 ${n(t4)}−${n(t1)}＝${n(rt)}（PCの時計どうし）`, {fs:12})}
    ${txt(180, 242, `通信 ${n(rt)}−${n(inside)}＝${n(trav)} → 片道 ${n(one)}`, {b:1})}`, "NTPで片道の時間を求める図");
  if(ask === "delay") return seq;
  const cmp = svg(190, `${txt(95, 18, "PCの時計", {b:1})}${txt(265, 18, "サーバの時計", {b:1})}
    ${txt(180, 40, "サーバが受け取った瞬間", {fs:12, c:"var(--muted)"})}
    ${box(20, 48, 150, 34, "acc")}${txt(95, 70, `${n(t1)}＋${n(one)}＝${n(pcAt)}`, {b:1})}
    ${box(190, 48, 150, 34, "acc")}${txt(265, 70, `${n(t2)}`, {b:1})}
    ${txt(180, 104, "サーバが送った瞬間（確かめ）", {fs:12, c:"var(--muted)"})}
    ${box(20, 112, 150, 34, "acc")}${txt(95, 134, `${n(t4)}`, {b:1})}
    ${box(190, 112, 150, 34, "acc")}${txt(265, 134, `${n(t3)}＋${n(one)}＝${n(t3 + one)}`, {b:1})}
    ${txt(180, 176, `PC − サーバ ＝ ${off > 0 ? "＋" : ""}${n(off)} → PCは${n(Math.abs(off))}${off >= 0 ? "進んでいる" : "遅れている"}`, {b:1, c:"var(--accent)"})}`, "同じ瞬間の2つの時計を比べる図");
  return seq + cmp;
}
function figFor(f){
  if(!f) return "";
  if(f.type === "parallelmt"){
    const a = r4(f.a[0] / (f.a[0] + f.a[1])), b = r4(f.b[0] / (f.b[0] + f.b[1]));
    return availBar(f.a[0], f.a[1], "1台目") + availBar(f.b[0], f.b[1], "2台目") + areaModel(a, b, f.serial);
  }
  if(f.type === "avail") return availBar(f.mtbf, f.mttr);
  if(f.type === "parallel") return areaModel(f.a, f.b, f.serial);
  if(f.type === "ntp") return ntpFigs(f.t, f.ask);
  return "";
}
window.FIG_EXPLAIN = figFor;

/* 既存の問題にも図を付ける（問題番号 → 図の数字） */
const FIGQ = {"b:24":{type:"avail", mtbf:450, mttr:50}, "b:403":{type:"avail", mtbf:950, mttr:50},
  "b:121":{type:"parallel", a:0.9, b:0.9}, "b:237":{type:"parallel", a:0.8, b:0.8}, "b:475":{type:"parallel", a:0.9, b:0.8, serial:1}};
const plain = h => String(h ?? "").replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").trim();
let IDX = null;
const lookup = qHTML => {
  if(typeof QBANK === "undefined") return null;
  if(!IDX){ IDX = new Map(); QBANK.forEach(q => IDX.set(q.q, q)); }
  const q = IDX.get(plain(qHTML)); if(!q) return null;
  return q.fig || FIGQ[q.id] || null;
};
const wrap = html => html ? `<details class="fx-box" open><summary>📊 図で見る解説</summary><div class="fx-body">${html}</div></details>` : "";
if(typeof quiz === "function"){
  const base = quiz;
  quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
    return base(qHTML, opts, ans, (ok, i) => {
      const extra = onAnswer ? onAnswer(ok, i) || "" : "";
      try{ return extra + wrap(figFor(lookup(qHTML))); }catch(e){ return extra; }
    }, expHTML, prev);
  };
}

/* 公式ずかん：図を入れる＋NTPのカードと練習 */
if(typeof FORMULAS_REF !== "undefined" && !FORMULAS_REF.some(f => f.id === "ntp")){
  FORMULAS_REF.push({id:"ntp", cat:"nw", lv:"make", name:"NTPの時刻のずれと伝送遅延",
    expr:"片道 ＝ {(PC受信−PC送信) − (サーバ送信−サーバ受信)} ÷ 2　／　ずれ ＝ (PC送信＋片道) − サーバ受信",
    when:"「PCの時計はNTPサーバと比べてどれだけずれているか」「伝送遅延は何マイクロ秒か」。",
    why:"同じ時計どうしの差（かかった時間）は、時計のずれに影響されない。往復時間からサーバ内の時間を引けば通信時間が出る。片道の時間を足して「同じ瞬間」の2つの時計を比べれば、ずれが分かる。",
    ex:{q:"PC送信100、サーバ受信200、サーバ送信400、PC受信900。PCのずれは？", steps:["往復 900−100＝800、サーバ内 400−200＝200","通信 600 → 片道 300","受信の瞬間 PCは 100＋300＝400、サーバは200 → PCが200進んでいる"], a:"200マイクロ秒進んでいる"},
    trap:"片道の時間を足さずに、サーバ受信 − PC送信 をそのまま「ずれ」にしてしまう。", kw:["NTP","時刻合わせ","伝送遅延","時刻のずれ"]});
}
if(typeof FORMULA_GEN !== "undefined"){
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  if(!FORMULA_GEN.ntp) FORMULA_GEN.ntp = () => {
    const t1 = ri(1, 9) * 100, one = pick([100, 200, 300, 400]), inside = pick([100, 200]), off = pick([-500, -300, -200, 200, 300, 500, 700]);
    const t2 = t1 + one - off, t3 = t2 + inside, t4 = t3 + one + off;
    if(t2 < 0) return FORMULA_GEN.ntp();
    const word = d => `${Math.abs(d)}マイクロ秒${d >= 0 ? "進んでいる" : "遅れている"}`;
    const ans = word(off), ws = [...new Set([word(-off), word(off + (off > 0 ? one : -one)), word(t2 - t1 > 0 ? -(t2 - t1) : t1 - t2), word(off * 2)].filter(w => w !== ans && !/^0マイクロ/.test(w)))].slice(0, 3);
    while(ws.length < 3){ const c = word(pick([100, 400, 600, 800]) * pick([1, -1])); if(c !== ans && !ws.includes(c)) ws.push(c); }
    return {q:`PC送信 ${t1}、サーバ受信 ${t2}、サーバ送信 ${t3}、PC受信 ${t4}（マイクロ秒、それぞれの時計）。行きと帰りの遅延は等しい。PCの時計はサーバと比べて？`, ans, wrongs:ws,
      steps:[`往復 ${t4}−${t1}＝${t4 - t1}、サーバ内 ${t3}−${t2}＝${inside}`, `通信 ${t4 - t1 - inside} → 片道 ${one}`, `受信の瞬間 PCは ${t1}＋${one}＝${t1 + one}、サーバは${t2}`, `→ ${ans}`]};
  };
  if(!FORMULA_GEN.parallelmt) FORMULA_GEN.parallelmt = () => {
    const A = pick([[570, 30], [380, 20], [450, 50], [460, 40], [950, 50], [180, 20]]), B = pick([[450, 50], [380, 20], [800, 200], [90, 10]]);
    const a = r4(A[0] / (A[0] + A[1])), b = r4(B[0] / (B[0] + B[1])), ser = Math.random() < .35;
    const pct = x => `${Math.round(x * 1000) / 10}%`;
    const par = r4(1 - (1 - a) * (1 - b)), sr = r4(a * b), ans = pct(ser ? sr : par);
    const ws = [...new Set([pct(ser ? par : sr), pct((a + b) / 2), pct(Math.min(a, b)), pct(1 - (1 - a) - (1 - b))].filter(w => w !== ans))].slice(0, 3);
    return {q:`装置1：MTBF ${A[0]}時間・MTTR ${A[1]}時間、装置2：MTBF ${B[0]}時間・MTTR ${B[1]}時間。${ser ? "2台とも動いている必要がある（直列）" : "どちらか1台が動けばよい（並列）"}システムの稼働率は？`, ans, wrongs:ws,
      steps:[`装置1：${A[0]}÷${A[0] + A[1]}＝${a}、装置2：${B[0]}÷${B[0] + B[1]}＝${b}`, ser ? `直列は掛け算：${a}×${b}＝${sr}` : `止まる確率 ${r4(1 - a)} と ${r4(1 - b)}、両方止まる ${r4((1 - a) * (1 - b))}`, ser ? `→ ${ans}` : `1 − ${r4((1 - a) * (1 - b))} ＝ ${par} → ${ans}`]};
  };
}
if(typeof FORMULAS_REF !== "undefined" && !FORMULAS_REF.some(f => f.id === "parallelmt")){
  FORMULAS_REF.push({id:"parallelmt", cat:"sys", lv:"must", name:"MTBF・MTTRの表から並列・直列の稼働率", expr:"① 1台ずつ MTBF÷(MTBF＋MTTR)　② 並列：1−(止まる確率×止まる確率)　直列：稼働率×稼働率",
    when:"「2台のコンピュータのMTBFとMTTRが表に示す値のとき、どちらか1台が稼働していればよいシステムの稼働率は」。",
    why:"MTBF÷(MTBF＋MTTR) は、全部の時間のうち動いている時間の割合。並列は2台とも止まった時だけ止まるので、止まる確率どうしを掛けて1から引く。",
    ex:{q:"装置1 MTBF380・MTTR20、装置2 MTBF460・MTTR40。どちらか1台が動けばよい。", steps:["0.95 と 0.92","止まる確率 0.05 と 0.08 → 両方止まる 0.004","1 − 0.004 ＝ 0.996"], a:"99.6%"},
    trap:"並列なのに掛け算（直列の計算）をしてしまう。0.05×0.08 の小数点の位置をまちがえる。", kw:["MTBF","MTTR","並列","どちらか1台"]});
}
const FM_FIG = {avail:{type:"avail", mtbf:380, mttr:20}, parallel:{type:"parallel", a:0.95, b:0.92}, serial:{type:"parallel", a:0.95, b:0.92, serial:1},
  parallelmt:{type:"parallelmt", a:[380, 20], b:[460, 40]}, ntp:{type:"ntp", t:[100, 200, 400, 900]}};
if(typeof FIG !== "undefined"){ ["ntp", "parallelmt"].forEach(k => { if(!FIG[k]){ try{ FIG[k] = figFor(FM_FIG[k]); delete FM_FIG[k]; }catch(e){} } }); }
if(typeof ROUTES !== "undefined" && ROUTES.formula){
  const bf = ROUTES.formula;
  ROUTES.formula = function(){
    bf.apply(this, arguments);
    Object.entries(FM_FIG).forEach(([id, f]) => {
      const c = document.getElementById("fm-" + id);
      if(c && !c.querySelector(".fx-box")) c.insertAdjacentHTML("beforeend", wrap(figFor(f)).replace(" open>", ">"));
    });
  };
}
})();
