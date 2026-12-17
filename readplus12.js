/* 第16弾：過去の科目A（午前）でよく出るテーマのうち、総まとめになかったもの（問題はすべてオリジナル） */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cls = (ans, all) => all.filter(x => x !== ans).slice(0, 3);
let R12;
const again = id => R12.find(x => x.id === id).gen({});

R12 = [
{id:"subquery", cat:"db", name:"副問合せ（IN・EXISTS）の結果を読み取る", fig:"表",
 expr:"WHERE 列 IN (SELECT …)：内側のSELECTの結果に含まれる行だけ／EXISTS (SELECT …)：内側に1行でもあれば真。NOT を付けると逆",
 why:"「注文したことのある顧客」のように、別の表の内容を条件にして絞り込むときに使う。",
 trap:"内側の結果の行数（注文の数）をそのまま答える。同じ顧客の注文が2件あっても、顧客は1行。",
 gen(){ for(let t = 0; t < 40; t++){ const C = ["C1","C2","C3","C4","C5"], O = []; let no = 1; C.forEach(c => { const k = pick([0, 1, 1, 2]); for(let i = 0; i < k; i++) O.push([`O${no++}`, c, pick([3000, 8000, 12000, 20000])]); });
   const th = pick([5000, 10000]), not = Math.random() < .35, inner = new Set(O.filter(o => o[2] >= th).map(o => o[1])), hit = C.filter(c => not ? !inner.has(c) : inner.has(c)).length;
   if(!hit || hit === 5 || O.length < 3) continue; const innerRows = O.filter(o => o[2] >= th).length; if(innerRows === hit) continue;
   return {q:`顧客表（C1〜C5の5行）に「SELECT 顧客番号 FROM 顧客 WHERE 顧客番号 ${not ? "NOT " : ""}IN (SELECT 顧客番号 FROM 注文 WHERE 金額 >= ${th})」を実行した。結果は何行か。`, table:{head:["注文番号","顧客番号","金額"], rows:O},
    ans:`${hit}行`, wrongs:uniq(`${hit}行`, [`${innerRows}行`, `${5 - hit}行`, `${O.length}行`, `${hit + 1}行`, "0行", `${hit + 2}行`, "5行", `${Math.max(1, hit - 1)}行`]).slice(0, 3),
    steps:[`内側：金額 ${th} 以上の注文の顧客 → ${[...inner].join("、") || "なし"}`, not ? `その中にない顧客 → ${hit}行` : `顧客表でその顧客 → ${hit}行（同じ顧客は1行）`]}; }
  return again("iaas"); }},
{id:"logicsimp", cat:"basic", name:"真理値表から、同じ働きをする簡単な論理式を選ぶ", fig:"表",
 expr:"出力が1になる行に共通する条件を探す。例：A・B ＋ A・¬B ＝ A（Bに関係なく、A＝1なら1）",
 why:"論理式を簡単にすると、回路の部品が少なくて済む。表の1の行を見比べて、関係のない変数を消す。",
 trap:"1になる行の1つだけを見て式を作る。",
 gen(){ const F = [["A AND C", (a, b, c) => a & c], ["B OR C", (a, b, c) => b | c], ["A AND (NOT B)", (a, b, c) => a & (1 - b)], ["(NOT A) OR C", (a, b, c) => (1 - a) | c], ["A", (a, b, c) => a], ["B AND C", (a, b, c) => b & c], ["A OR B", (a, b, c) => a | b]];
  const f = pick(F), rows = [];
  for(let a = 0; a < 2; a++) for(let b = 0; b < 2; b++) for(let c = 0; c < 2; c++) rows.push([a, b, c, f[1](a, b, c)]);
  const same = g => rows.every(r => g[1](r[0], r[1], r[2]) === r[3]); const wr = shuf(F.filter(g => !same(g))).slice(0, 3).map(g => g[0]);
  return {q:"次の真理値表の出力 X と、同じ働きをする論理式はどれか。", table:{head:["A","B","C","X"], rows},
   ans:f[0], wrongs:wr, steps:[`X が1の行：${rows.filter(r => r[3]).map(r => `${r[0]}${r[1]}${r[2]}`).join("、")}`, `共通する条件 → ${f[0]}`]}; }},
{id:"iaas", cat:"sys", name:"IaaS・PaaS・SaaS：利用者が管理する範囲", fig:"表",
 expr:"IaaS：サーバやネットワークなどの基盤を借りる（OSから上は利用者）／PaaS：OSやミドルウェアまで借りる（アプリは利用者）／SaaS：アプリまで借りる（利用者は使うだけ）",
 why:"どこまでを事業者に任せるかで、自由度と手間が変わる。下の層を任せるほど手間は減るが、自由に変えられる範囲も狭くなる。",
 trap:"PaaSで、OSのパッチを利用者が当てると考える。",
 gen(){ const E = [["仮想サーバを借りて、OSの選択や更新も自分たちで行う","IaaS"],["プログラムの実行環境（OS・データベース）を借りて、自分たちのアプリを動かす","PaaS"],["事業者が用意したメールや表計算のサービスを、ブラウザから使うだけ","SaaS"],["自社の建物にサーバを置き、機器の購入から運用まですべて自分たちで行う","オンプレミス"]];
  const e = pick(E);
  return {q:`「${e[0]}」形態はどれか。`, table:{head:["層","IaaS","PaaS","SaaS"], rows:[["アプリ","利用者","利用者","事業者"], ["OS・ミドルウェア","利用者","事業者","事業者"], ["サーバ・ネットワーク","事業者","事業者","事業者"]]},
   ans:e[1], wrongs:cls(e[1], E.map(x => x[1])), steps:[`→ ${e[1]}`]}; }},
{id:"qc7", cat:"mgmt", name:"QC七つ道具を、目的から選ぶ", fig:"表",
 expr:"パレート図：多い順の棒＋累積の線（重点を決める）／特性要因図：原因を魚の骨の形で整理／ヒストグラム：ばらつきの分布／散布図：2つの量の関係／管理図：異常の発見／チェックシート：データを漏れなく集める／層別：グループに分ける",
 why:"品質の問題を、データにもとづいて見つけて直すための基本の道具。目的で使い分ける。",
 trap:"原因の整理（特性要因図）と、重点の決定（パレート図）を取り違える。",
 gen(){ const E = [["不良の件数を種類ごとに多い順に並べ、どれを優先して対策するかを決める","パレート図"],["品質の問題（結果）に影響する原因を、大きな分類から細かく枝分かれさせて整理する","特性要因図"],["製品の寸法を測り、どのくらいの範囲にどれだけ集まっているか（ばらつき）を見る","ヒストグラム"],["機械の温度と不良率の2つの量に関係があるかを見る","散布図"],["毎日の測定値が、いつもの範囲から外れていないかを見て異常を見つける","管理図"]];
  const e = pick(E);
  return {q:`「${e[0]}」ときに使う図はどれか。`, table:{head:["道具","目的"], rows:[["パレート図","重点を決める"], ["特性要因図","原因を整理する"], ["ヒストグラム","ばらつきを見る"], ["散布図","2つの関係を見る"], ["管理図","異常を見つける"]]},
   ans:e[1], wrongs:cls(e[1], shuf(E.map(x => x[1]))), steps:[`→ ${e[1]}`]}; }},
{id:"plc", cat:"st", name:"製品ライフサイクルの段階と、とるべき戦略", fig:"表",
 expr:"導入期：知ってもらう（売上少・赤字が多い）／成長期：売上が急に伸び、競合が増える／成熟期：売上が頭打ち、差別化やコスト削減／衰退期：売上が減る、撤退や絞り込み",
 why:"製品の売上は時間とともに山の形をえがく。今どの段階かで、広告・価格・投資の方針が変わる。",
 trap:"成長期と成熟期の特徴を取り違える。",
 gen(){ const E = [["製品の認知度が低く、広告で知ってもらうことが中心。売上はまだ少ない","導入期"],["売上が急に伸び、競合する企業が次々に参入してくる","成長期"],["売上の伸びが止まり、他社との差別化やコスト削減が大事になる","成熟期"],["売上と利益が減り続け、撤退や製品の絞り込みを考える","衰退期"]];
  const e = pick(E);
  return {q:`製品ライフサイクルで「${e[0]}」段階はどれか。`, table:{head:["段階","売上"], rows:[["導入期","少ない"], ["成長期","急に伸びる"], ["成熟期","頭打ち"], ["衰退期","減る"]]},
   ans:e[1], wrongs:cls(e[1], E.map(x => x[1])), steps:[`→ ${e[1]}`]}; }},
];
if(typeof CB_TABLE !== "undefined") R12.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算 ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"commpath", cat:"mgmt", lv:"make", name:"コミュニケーション経路の数", expr:"n 人のチームの経路の数 ＝ n(n − 1) ÷ 2（2人ずつの組の数）",
   when:"「5人のチームに3人加えると、コミュニケーション経路はいくつ増えるか」。", why:"人を増やすと、話し合いの組合せは人数の2乗に近い勢いで増える。遅れているプロジェクトに人を足すと、さらに遅れることがある。",
   ex:{q:"5人 → 8人", steps:["5 × 4 ÷ 2 ＝ 10","8 × 7 ÷ 2 ＝ 28","28 − 10"], a:"18増える"}, trap:"÷2 を忘れる。人数の差だけ増えると考える。", kw:["コミュニケーション経路","経路の数"]},
  {id:"seedbug", cat:"dev", lv:"make", name:"エラー埋込み法で、残っているバグの数を見積もる", expr:"もとからあるバグの総数 ≒ 見つかった固有のバグ × 埋め込んだバグの数 ÷ 見つかった埋め込みバグ → 残り ＝ 総数 − 見つかった固有のバグ",
   when:"「バグを20個わざと埋め込み、テストで埋め込みバグ16個と固有のバグ40個が見つかった。残っている固有のバグは」。", why:"埋め込んだバグを見つけた割合と同じ割合で、もとからのバグも見つかっているとみなして全体を推定する。",
   ex:{q:"埋込み20、発見 埋込み16・固有40", steps:["40 × 20 ÷ 16 ＝ 50","50 − 40"], a:"10個"}, trap:"総数（50）を残りとして答える。", kw:["エラー埋込み法","バグ埋込み","残存バグ"]},
  {id:"normaldist", cat:"basic", lv:"make", name:"正規分布：平均±σの範囲に入る割合", expr:"平均 ± 1σ に約68%、± 2σ に約95%、± 3σ に約99.7% が入る（σ：標準偏差）",
   when:"「平均60点、標準偏差10点の正規分布で、受験者1,000人のうち80点以上はおよそ何人か」。", why:"多くのデータ（身長、測定値の誤差など）は平均のまわりに左右対称に集まる。σの何倍かで、範囲に入る割合がわかる。",
   ex:{q:"平均60、σ10、80点以上、1,000人", steps:["80 ＝ 平均 ＋ 2σ","外側は 5%、上側だけで 2.5%","1,000 × 0.025"], a:"約25人"}, trap:"上側と下側の両方の5%を答える。", kw:["正規分布","標準偏差","σ"]},
  {id:"bigo", cat:"basic", lv:"make", name:"計算量（オーダ）とデータ量を増やしたときの時間", expr:"O(n)：n が k 倍で時間 k 倍／O(n²)：k² 倍／O(log n)：ほとんど増えない（+log₂k 回）／O(n log n)：k 倍より少し多い",
   when:"「O(n²) のアルゴリズムで、データが3倍になると処理時間は何倍か」。", why:"データが増えたときに時間がどれだけ増えるかで、アルゴリズムのよさを比べる。",
   ex:{q:"O(n²)、データ3倍", steps:["3²"], a:"9倍"}, trap:"O(n²) でも k 倍と考える。", kw:["計算量","オーダ","O(n"]},
  {id:"biterr", cat:"nw", lv:"make", name:"ビット誤り率から、誤りの数を見積もる", expr:"誤りの数（期待値）＝ 送ったビット数 × ビット誤り率（＝ 回線速度 × 時間 × 誤り率）",
   when:"「1Mビット/秒の回線、ビット誤り率 10⁻⁶ で、1分間に誤るビット数の期待値は」。", why:"どんな回線でも少しは誤りが起きる。誤りの量を見積もって、誤り検出や再送の仕組みを考える。",
   ex:{q:"1Mビット/秒、10⁻⁶、60秒", steps:["1,000,000 × 60 ＝ 6×10⁷ビット","× 10⁻⁶"], a:"60ビット"}, trap:"秒と分の換算を忘れる。", kw:["ビット誤り率","誤り率"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const G = {
  commpath(){ const a = pick([3, 4, 5, 6]), b = a + pick([1, 2, 3, 4]), pa = a * (a - 1) / 2, pb = b * (b - 1) / 2, inc = Math.random() < .5;
    const ans = inc ? pb - pa : pb;
    return {q:inc ? `${a}人のチームに${b - a}人加えた。コミュニケーション経路の数はいくつ増えるか。` : `${b}人のチームのコミュニケーション経路の数は？`, ans:String(ans), wrongs:uniq(ans, inc ? [b - a, b * (b - 1) - a * (a - 1), pb, (b - a) * a, ans + 1, ans * 2, b * b - a * a] : [b * (b - 1), b * b, b - 1, pb + b, pb - 1]).slice(0, 3),
      steps:inc ? [`${a}人：${pa}`, `${b}人：${pb}`, `${pb} − ${pa} ＝ ${ans}`] : [`${b} × ${b - 1} ÷ 2 ＝ ${pb}`]}; },
  seedbug(){ const s = pick([10, 20, 30, 40]), fs = Math.round(s * pick([0.5, 0.6, 0.75, 0.8])), tot = pick([20, 30, 40, 60]) * (s / fs), own = Math.round(tot * fs / s);
    if(!Number.isInteger(tot)) return G.seedbug();
    const rest = tot - own;
    return {q:`テストの前にバグを${s}個わざと埋め込んだ。テストで、埋め込んだバグが${fs}個、もとからあったバグが${own}個見つかった。まだ見つかっていない、もとからあるバグは何個と推定できるか。`, ans:`${rest}個`, wrongs:uniq(`${rest}個`, [`${tot}個`, `${s - fs}個`, `${own}個`, `${rest + s - fs}個`, `${rest + 5}個`, `${rest * 2}個`, `${rest + 10}個`]).slice(0, 3),
      steps:[`総数 ≒ ${own} × ${s} ÷ ${fs} ＝ ${tot}`, `残り ＝ ${tot} − ${own} ＝ ${rest}個`]}; },
  normaldist(){ const N = pick([1000, 2000, 400]), m = pick([50, 60, 70]), s = pick([5, 10]), k = pick([1, 2]), up = Math.random() < .6;
    const out = k === 1 ? 0.32 : 0.05, ans = up ? Math.round(N * out / 2) : Math.round(N * (1 - out));
    return {q:up ? `平均${m}点、標準偏差${s}点の正規分布で、受験者${n(N)}人のうち、${m + k * s}点以上の人はおよそ何人か。` : `平均${m}点、標準偏差${s}点の正規分布で、受験者${n(N)}人のうち、${m - k * s}点から${m + k * s}点の間の人はおよそ何人か。`,
      ans:`約${n(ans)}人`, wrongs:uniq(`約${n(ans)}人`, up ? [`約${n(Math.round(N * out))}人`, `約${n(Math.round(N * (k === 1 ? 0.025 : 0.16)))}人`, `約${n(Math.round(N * (1 - out) / 2))}人`, `約${n(ans * 3)}人`] : [`約${n(Math.round(N * (k === 1 ? 0.95 : 0.68)))}人`, `約${n(Math.round(N * (1 - out) / 2))}人`, `約${n(Math.round(N * 0.997))}人`, `約${n(N / 2)}人`]).slice(0, 3),
      steps:[`${m + k * s} ＝ 平均 ＋ ${k}σ`, `±${k}σ に約${k === 1 ? 68 : 95}% → 外側 ${Math.round(out * 100)}%`, up ? `上側だけ ${rr(out * 50, 1)}% → 約${n(ans)}人` : `→ 約${n(ans)}人`]}; },
  bigo(){ const O = pick([["O(n)", k => k], ["O(n²)", k => k * k], ["O(n³)", k => k ** 3]]), k = pick([2, 3, 4, 10]), ans = O[1](k);
    return {q:`計算量が ${O[0]} のアルゴリズムで、データの量を${k}倍にすると、処理時間はおよそ何倍になるか。`, ans:`${n(ans)}倍`, wrongs:uniq(`${n(ans)}倍`, [`${k}倍`, `${k * k}倍`, `${k ** 3}倍`, `${k * 2}倍`, `${k + 1}倍`]).slice(0, 3),
      steps:[`${O[0]} → 時間は ${O[0] === "O(n)" ? "k" : O[0] === "O(n²)" ? "k²" : "k³"} 倍`, `k ＝ ${k} → ${n(ans)}倍`]}; },
  biterr(){ const sp = pick([1, 10, 100]), e = pick([6, 7, 8]), sec = pick([1, 10, 60]), ans = rr(sp * 1e6 * sec * 10 ** -e, 3);
    return {q:`回線速度 ${sp}Mビット/秒、ビット誤り率 10の−${e}乗 の回線で、${sec === 60 ? "1分間" : `${sec}秒間`}に誤るビット数の期待値は？`, ans:`${n(ans)}ビット`, wrongs:uniq(`${n(ans)}ビット`, [`${n(rr(ans / sec, 3))}ビット`, `${n(rr(ans * 8, 3))}ビット`, `${n(rr(ans * 10, 3))}ビット`, `${n(rr(ans / 10, 4))}ビット`]).slice(0, 3),
      steps:[`送るビット数 ＝ ${sp}M × ${sec} ＝ ${n(sp * 1e6 * sec)}`, `× 10^−${e} ＝ ${n(ans)}ビット`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const pts = (cx, cy, r, k) => [...Array(k)].map((_, i) => [cx + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / k), cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / k)]);
  const net = (cx, cy, r, k, c) => { const P = pts(cx, cy, r, k); let s = ""; for(let i = 0; i < k; i++) for(let j = i + 1; j < k; j++) s += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" stroke="${c}" stroke-width="1.2" stroke-opacity=".7"/>`; return s + P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join(""); };
  const F = {
    commpath: svg(120, net(70, 54, 34, 4, C.b) + T(70, 112, "4人 → 6本", {fs:11}) + net(220, 54, 38, 6, C.r) + T(220, 112, "6人 → 15本", {fs:11, c:C.r}), "コミュニケーション経路"),
    seedbug: svg(110, B(14, 14, 140, 26, C.gray, "埋込み 20 → 発見 16（80%）", 10) + B(166, 14, 140, 26, C.b, "固有 発見 40", 10) + T(160, 62, "同じ80%が見つかったとみなす → 総数 50", {fs:11}) + T(160, 90, "残り ＝ 50 − 40 ＝ 10個", {fs:13, c:C.r}), "エラー埋込み法"),
    normaldist: svg(120, `<path d="M20,100 C80,100 110,18 160,18 C210,18 240,100 300,100" fill="none" stroke="${C.b}" stroke-width="2.5"/>` + `<rect x="120" y="18" width="80" height="82" fill="${C.b}" fill-opacity=".15"/><rect x="80" y="18" width="160" height="82" fill="${C.b}" fill-opacity=".08"/>` + T(160, 60, "68%", {fs:12, c:C.b}) + T(160, 112, "±1σ：68%　±2σ：95%　±3σ：99.7%", {fs:10}) + T(296, 82, "2.5%", {fs:10, c:C.r}), "正規分布"),
    bigo: svg(120, `<line x1="30" y1="100" x2="300" y2="100" stroke="currentColor" stroke-width="2"/><line x1="30" y1="100" x2="30" y2="8" stroke="currentColor" stroke-width="2"/>` + `<path d="M30,100 L290,40" fill="none" stroke="${C.b}" stroke-width="2.5"/><path d="M30,100 Q200,98 250,10" fill="none" stroke="${C.r}" stroke-width="2.5"/><path d="M30,100 C60,80 120,74 290,70" fill="none" stroke="${C.g}" stroke-width="2.5"/>` + T(286, 34, "O(n)", {fs:11, c:C.b}) + T(236, 24, "O(n²)", {fs:11, c:C.r, a:"end"}) + T(290, 86, "O(log n)", {fs:11, c:C.g, a:"end"}) + T(160, 116, "データ量 n →", {fs:10}), "計算量のオーダ"),
    biterr: svg(100, B(14, 24, 110, 28, C.b, "6×10⁷ビット送る", 10) + T(140, 42, "×", {fs:13}) + B(156, 24, 66, 28, C.gray, "10⁻⁶", 11) + T(236, 42, "＝", {fs:13}) + B(250, 24, 60, 28, C.r, "60ビット", 10) + T(160, 82, "1Mビット/秒 × 60秒 × 誤り率", {fs:11}), "ビット誤り率"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
