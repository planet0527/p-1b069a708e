/* 公式ずかん・計算ドリル・計算の総まとめに、追加の計算テーマを入れる（互除法、計算量、セクタ割当て、残り工数、最大利益、在庫補充量、VE、データ変換と標準偏差） */
(function(){
if(typeof FORMULAS_REF === "undefined") return;
const ADD = [
  {id:"euclid", cat:"basic", lv:"make", name:"ユークリッドの互除法（最大公約数）",
    expr:"x を y で割った余りを t として、x ← y、y ← t を y が0になるまで繰り返す → 最後の x が最大公約数",
    when:"流れ図やプログラムで「mod(x, y)」を使って繰り返す手順の結果を問う問題。",
    why:"x と y の公約数は、y と（x を y で割った余り）の公約数と同じ。数を小さくしながら同じ答えにたどり着ける。",
    ex:{q:"x＝84、y＝36 で互除法を行う。終了時の x は？", steps:["84÷36 余り12 → x＝36、y＝12","36÷12 余り0 → x＝12、y＝0","y が0なので終了"], a:"12"},
    trap:"最小公倍数と取り違える。最小公倍数は a×b÷最大公約数。", kw:["mod(","最大公約数","互除法","割った余り"]},
  {id:"order", cat:"basic", lv:"make", name:"計算量の比較（n が大きいとき）",
    expr:"増え方の小さい順：log n ＜ n ＜ n log n ＜ n² ＜ n³ ＜ 2ⁿ　（係数や足し算の定数は無視）",
    when:"「非常に大きな n に対して、処理時間の短い順に並べたもの」。",
    why:"n が大きくなると、係数（50倍や300倍）より増え方の形のほうが効いてくる。2ⁿ は n が1増えるだけで2倍になる。",
    ex:{q:"X：100n²、Y：2ⁿ÷10、Z：50n log₂n。速い順は？", steps:["係数を無視して形だけ見る","n log n ＜ n² ＜ 2ⁿ"], a:"Z, X, Y"},
    trap:"係数の大小で比べてしまう。n が小さいときだけの比較になる。", kw:["計算量","非常に大きな","オーダ"]},
  {id:"sector", cat:"hw", lv:"make", name:"セクタ・ブロック単位の領域割当て",
    expr:"1ブロック ＝ セクタ長 × セクタ数　／　ファイルごとに ファイル長 ÷ 1ブロック（切上げ）→ ブロック数 × セクタ数",
    when:"「○バイトのセクタ△個を1ブロックとして割り当てる。ファイルに割り当てられるセクタ数は」。",
    why:"領域はブロック単位でしか渡せない。少しでもはみ出たら、もう1ブロックまるごと必要になる。",
    ex:{q:"512バイト×4セクタ＝1ブロック。1,500バイトと5,000バイトのファイル。", steps:["1ブロック 2,048バイト","1,500 → 1ブロック、5,000 → 3ブロック","4ブロック × 4 ＝ 16セクタ"], a:"16セクタ"},
    trap:"セクタ単位で切り上げてしまう。ファイルごとに別々に切り上げるのも忘れない。", kw:["セクタ","1ブロック","割り当て"]},
  {id:"remain", cat:"mgmt", lv:"make", name:"残りの工数",
    expr:"残りの工数 ＝ Σ（全体の量 − 済んだ量）× 1単位あたりの工数",
    when:"「作成状況が表のとおりのとき、完了させるために必要な今後の工数は」。",
    why:"済んだ分はもう工数がかからない。残りの量に1枚（1本）あたりの工数をかけて足す。",
    ex:{q:"内部設計書 全200枚・1枚3人時・済み120枚、詳細設計書 全400枚・1枚1人時・済み100枚。", steps:["(200−120)×3 ＝ 240","(400−100)×1 ＝ 300","240 ＋ 300"], a:"540人時"},
    trap:"残りの枚数だけを足して、工数をかけ忘れる。全体の工数から済んだ分を引き忘れる。", kw:["作成済み","今後の工数","人時"]},
  {id:"lpmax", cat:"st", lv:"make", name:"時間に限りがあるときの最大利益",
    expr:"1分あたりの利益 ＝ 1個の利益 ÷ 1個の製造時間 → 大きい順に、需要の上限まで作る",
    when:"「工場の時間は月○時間まで。各製品に需要の上限がある。実現可能な最大利益は」。",
    why:"足りないのは時間なので、時間あたりでいちばんもうかるものから時間を使うのが得。",
    ex:{q:"9,600分。P 1,200円・4分・上限1,500個、Q 2,000円・10分・上限600個、R 2,800円・8分・上限800個。", steps:["1分あたり P300、Q200、R350円","R 800個＝6,400分 → 2,240,000円","残り3,200分で P 800個 → 960,000円"], a:"3,200,000円"},
    trap:"1個あたりの利益が大きい順に作ってしまう。時間が限られているときは「1分あたり」で比べる。", kw:["最大利益","需要量","製造所要時間"]},
  {id:"replenish", cat:"st", lv:"make", name:"在庫補充量の式",
    expr:"補充量 ＝ 販売予測量 ＋ 安全在庫量 − 現在の在庫量　（安全在庫が予測の a% なら 予測量 ×（1＋a/100）− 在庫）",
    when:"「第 n 週の週末に発注する在庫補充量の算出式はどれか」。B[n] や C[n] を使う式を選ぶ問題。",
    why:"来週売れる見込みの分と、予想より売れたときの備え（安全在庫）を用意する。すでにある在庫の分は注文しなくてよい。",
    ex:{q:"予測＝先週と今週の販売量の平均、安全在庫＝予測の10%、在庫＝B[n]。", steps:["予測 (C[n−1]＋C[n])÷2","予測＋予測×0.1 ＝ 予測×1.1","今の在庫 B[n] を引く"], a:"(C[n−1]＋C[n])÷2×1.1 − B[n]"},
    trap:"先週の在庫 B[n−1] を引く。安全在庫だけ（×0.1）にして予測量を足し忘れる。", kw:["在庫補充量","安全在庫","販売予測量"]},
  {id:"ve", cat:"st", lv:"make", name:"バリューエンジニアリングの価値",
    expr:"価値（V）＝ 機能（F）÷ コスト（C）",
    when:"「VEで価値を高める方法」「機能とコストの組合せで価値が最も高いもの」。",
    why:"同じ機能ならコストが安いほど、同じコストなら機能が高いほど、価値が高い。",
    ex:{q:"機能を20%上げ、コストを変えない。価値は何倍？", steps:["V ＝ 1.2 ÷ 1"], a:"1.2倍"},
    trap:"コスト÷機能と逆にする。機能×コストにする。", kw:["バリューエンジニアリング","VE"]},
  {id:"statscale", cat:"basic", lv:"make", name:"データを変換したときの平均と標準偏差",
    expr:"全データを a倍して b を足す → 平均：a×平均＋b、標準偏差：a×標準偏差（bは関係ない）、分散：a²×分散",
    when:"「すべてのデータに定数を加えた」「すべてのデータを2倍した」ときの標準偏差の変化。",
    why:"全員に同じ数を足しても、全体がずれるだけで、平均からの離れ方（ばらつき）は変わらない。全員を a倍すると離れ方も a倍になる。",
    ex:{q:"すべてを3倍して5を足す。標準偏差は？", steps:["＋5 → 変わらない","×3 → 3倍"], a:"3倍"},
    trap:"足した数を標準偏差にも足す。分散（a²倍）と混同する。", kw:["標準偏差","すべてのデータ"]},
];
ADD.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
if(typeof FORMULA_GEN === "undefined") return;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list, more) => { const ws = []; for(const w of [...list, ...more]) if(w !== ans && !ws.includes(w)) ws.push(w); return ws.slice(0, 3); };
const G = {
  euclid(){
    const g = pick([4, 6, 7, 8, 9, 12, 14, 15, 18]); let p, q;
    do{ p = ri(2, 9); q = ri(2, 9); }while(p <= q || gcd(p, q) !== 1);
    const a = g * p, b = g * q, steps = []; let x = a, y = b;
    while(y){ const t = x % y; steps.push(`${x} ÷ ${y} の余り ${t} → x＝${y}、y＝${t}`); x = y; y = t; }
    steps.push(`y が0になったので x ＝ ${x}（最大公約数）`);
    return {q:`x ← ${a}、y ← ${b} から始め、y が0でない間「t ← mod(x, y)、x ← y、y ← t」を繰り返す。終了時の x は？`, ans:String(g),
      wrongs:uniq(String(g), [String(a * b / g), String(b), String(a % b || b * 2)], ["1", String(g * 2), String(g + 1)]), steps};
  },
  order(){
    const F = [["log₂n", 0], ["n", 1], ["n log₂n", 2], ["n²", 3], ["n³", 4], ["2ⁿ", 5]];
    const s = []; while(s.length < 3){ const f = pick(F); if(!s.includes(f)) s.push(f); }
    const co = s.map(() => pick([2, 5, 10, 50, 100, 300]));
    const L = ["X", "Y", "Z"], items = s.map((f, i) => ({l:L[i], r:f[1], t:`${co[i]}${f[0] === "2ⁿ" ? "×" : ""}${f[0]}`}));
    const ord = arr => arr.map(x => x.l).join(", ");
    const ans = ord([...items].sort((a, b) => a.r - b.r));
    const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p => p.map(i => L[i]).join(", "));
    const byCo = ord([...items].map((x, i) => ({...x, c:co[i]})).sort((a, b) => a.c - b.c));
    return {q:`計算量が X：${items[0].t}、Y：${items[1].t}、Z：${items[2].t} のとき、n が非常に大きいとき処理時間の短い順は？`, ans,
      wrongs:uniq(ans, [ord([...items].sort((a, b) => b.r - a.r)), byCo], perms),
      steps:["係数は無視して、増え方の形だけを見る", "log n ＜ n ＜ n log n ＜ n² ＜ n³ ＜ 2ⁿ", `→ ${ans}`]};
  },
  sector(){
    const sl = pick([256, 512, 1000]), k = pick([2, 4, 8]), blk = sl * k;
    const f1 = ri(1, 3) * blk - pick([1, 100, Math.floor(blk / 3)]), f2 = ri(2, 5) * blk + pick([1, 200, Math.floor(blk / 2)]);
    const b1 = Math.ceil(f1 / blk), b2 = Math.ceil(f2 / blk), ans = (b1 + b2) * k;
    return {q:`${n(sl)}バイトのセクタ${k}個を1ブロックとして割り当てる。${n(f1)}バイトと${n(f2)}バイトのファイルに割り当てられるセクタ数の合計は？`, ans:String(ans),
      wrongs:uniq(String(ans), [String(Math.ceil(f1 / sl) + Math.ceil(f2 / sl)), String(b1 + b2), String(Math.ceil((f1 + f2) / blk) * k)], [String(ans + k), String(ans - k)]),
      steps:[`1ブロック ＝ ${n(sl)} × ${k} ＝ ${n(blk)}バイト`, `${n(f1)} → ${b1}ブロック、${n(f2)} → ${b2}ブロック（切上げ）`, `(${b1}＋${b2}) × ${k} ＝ ${ans}セクタ`]};
  },
  remain(){
    const rows = [["基本設計書", pick([40, 60, 80]), pick([4, 5])], ["内部設計書", pick([150, 200, 300]), pick([2, 3])], ["詳細設計書", pick([400, 500]), pick([1, 2])]]
      .map(([nm, all, h]) => ({nm, all, h, done:pick([all, Math.floor(all * pick([.4, .5, .6]) / 10) * 10, Math.floor(all / 5 / 10) * 10])}));
    const left = rows.map(r => (r.all - r.done) * r.h), ans = left.reduce((a, b) => a + b, 0);
    const sheets = rows.reduce((a, r) => a + r.all - r.done, 0), total = rows.reduce((a, r) => a + r.all * r.h, 0);
    if(!ans) return G.remain();
    return {q:rows.map(r => `${r.nm}：全${r.all}枚・1枚${r.h}人時・済み${r.done}枚`).join("　") + "。今後必要な工数（人時）は？", ans:n(ans),
      wrongs:uniq(n(ans), [n(sheets), n(total), n(total - ans)], [n(ans + 100), n(ans * 2)]),
      steps:[...rows.map((r, i) => `${r.nm}：(${r.all}−${r.done})×${r.h} ＝ ${left[i]}`), `合計 ${n(ans)}人時`]};
  },
  lpmax(){
    for(let t = 0; t < 50; t++){
      const P = ["P", "Q", "R"].map(l => { const m = pick([4, 5, 6, 8, 10, 12, 15]), per = pick([150, 200, 250, 300, 350]); return {l, m, pr:m * per, per, cap:pick([300, 500, 600, 800, 1000])}; });
      if(new Set(P.map(p => p.per)).size < 3 || new Set(P.map(p => p.pr)).size < 3) continue;
      const T = pick([100, 120, 160, 200]) * 60;
      const run = order => { let left = T, s = 0; for(const p of order){ const k = Math.min(p.cap, Math.floor(left / p.m)); s += k * p.pr; left -= k * p.m; } return s; };
      const best = [...P].sort((a, b) => b.per - a.per), byUnit = [...P].sort((a, b) => b.pr - a.pr);
      const need = P.reduce((a, p) => a + p.cap * p.m, 0); if(need <= T) continue;
      const ans = run(best), wu = run(byUnit); if(wu === ans) continue;
      const k1 = Math.min(best[0].cap, Math.floor(T / best[0].m)), left1 = T - k1 * best[0].m, k2 = Math.min(best[1].cap, Math.floor(left1 / best[1].m));
      return {q:`使える時間は月${n(T / 60)}時間（${n(T)}分）、同時に2種類は作れない。` + P.map(p => `製品${p.l}：利益${n(p.pr)}円・${p.m}分・上限${n(p.cap)}個`).join("、") + "。最大利益は何円？", ans:n(ans),
        wrongs:uniq(n(ans), [n(wu), n(run([...P].sort((a, b) => a.per - b.per))), n(best[0].pr * k1)], [n(ans + 100000), n(ans - 100000)]),
        steps:["1分あたりの利益：" + P.map(p => `${p.l} ${p.per}円`).join("、"), `${best[0].l}を${n(k1)}個（${n(k1 * best[0].m)}分）`, `残り${n(left1)}分で${best[1].l}を${n(k2)}個`, `合計 ${n(ans)}円（足りなければ3番目も作る）`]};
    }
    return G.order();
  },
  replenish(){
    const w = pick([2, 3]), a = pick([10, 20, 30]), m = (1 + a / 100).toFixed(1);
    const cs = w === 2 ? "C[n−1]＋C[n]" : "C[n−2]＋C[n−1]＋C[n]", csOld = w === 2 ? "C[n−2]＋C[n−1]" : "C[n−3]＋C[n−2]＋C[n−1]";
    const ans = `(${cs})÷${w}×${m}−B[n]`;
    return {q:`B[n]＝第n週末の在庫、C[n]＝第n週の販売量。翌週の販売予測量は直近${w}週（今週を含む）の平均、安全在庫は予測量の${a}%。補充量 ＝ 予測量＋安全在庫−現在の在庫。第n週末の補充量の式は？`, ans,
      wrongs:[`(${cs})÷${w}×${(a / 100).toFixed(1)}−B[n]`, `(${cs})÷${w}×${m}−B[n−1]`, `(${csOld})÷${w}×${m}−B[n]`],
      steps:[`予測量 ＝ (${cs})÷${w}`, `予測量＋予測量×${(a / 100).toFixed(1)} ＝ 予測量×${m}`, "今の在庫 B[n] を引く"]};
  },
  ve(){
    const f = pick([0.8, 0.9, 1, 1.1, 1.2, 1.5]), c = pick([0.8, 0.9, 1, 1.2, 1.5]); if(f === c) return G.ve();
    const pctw = x => x === 1 ? "変えず" : `${Math.round(Math.abs(x - 1) * 100)}%${x > 1 ? "上げ" : "下げ"}`;
    const v = Math.round(f / c * 100) / 100, ans = `${v}倍`;
    return {q:`VEで、機能を${pctw(f)}、コストを${pctw(c)}た。価値は元の何倍か（小数第3位を四捨五入）。`, ans,
      wrongs:uniq(ans, [`${Math.round(c / f * 100) / 100}倍`, `${Math.round(f * c * 100) / 100}倍`], ["1倍", `${Math.round((f - c + 1) * 100) / 100}倍`, `${Math.round((v + 0.1) * 100) / 100}倍`]),
      steps:["価値 V ＝ 機能 F ÷ コスト C", `${f} ÷ ${c} ＝ ${v}`]};
  },
  statscale(){
    const a = pick([2, 3, 4, 5]), b = pick([3, 5, 10, 20]), sd = pick([2, 3, 4, 5]), useVar = Math.random() < .3;
    const ans = useVar ? String(a * a * sd * sd) : String(a * sd);
    const what = useVar ? `分散が${sd * sd}` : `標準偏差が${sd}`;
    return {q:`${what}のデータがある。すべてのデータを${a}倍して${b}を足した。新しい${useVar ? "分散" : "標準偏差"}は？`, ans,
      wrongs:uniq(ans, useVar ? [String(a * sd * sd), String(a * a * sd * sd + b), String(sd * sd)] : [String(a * sd + b), String(a * a * sd), String(sd)], [String(a * sd + 1)]),
      steps:[`＋${b} はばらつきを変えない`, useVar ? `×${a} で分散は ${a}² ＝ ${a * a}倍 → ${sd * sd}×${a * a} ＝ ${ans}` : `×${a} で標準偏差は ${a}倍 → ${sd}×${a} ＝ ${ans}`]};
  },
};
function gcd(a, b){ return b ? gcd(b, a % b) : a; }
Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
})();
/* 追加の計算・読み取りテーマ（第2弾） */
(function(){
if(typeof FORMULAS_REF === "undefined") return;
const ADD = [
  {id:"pagerep", cat:"hw", lv:"make", name:"ページ置換え（FIFO・LRU）のページフォールト回数",
    expr:"FIFO：いちばん先に入ったページを追い出す　／　LRU：いちばん長く使われていないページを追い出す　／　枠にないページを参照したら1回",
    when:"「ページ枠が3のとき、参照列 1,2,3,1,4… でページフォールトは何回」。",
    why:"実記憶の枠は限られているので、足りなくなったら誰かを追い出す。追い出し方のルールで回数が変わる。",
    ex:{q:"枠3、FIFO、参照 1,2,3,4,1,2", steps:["1,2,3 → 3回（空き枠に入る）","4 → 1を追い出す（4回目）","1 → 2を追い出す、2 → 3を追い出す"], a:"6回"},
    trap:"最初に空き枠へ入れる分を数え忘れる（問題文で「含む」か確認）。LRUで「入った順」で追い出してしまう。", kw:["ページフォールト","FIFO","LRU","ページ置換"]},
  {id:"stackq", cat:"basic", lv:"make", name:"スタックとキューの操作",
    expr:"スタック：後から入れたものを先に出す（LIFO）push/pop　／　キュー：先に入れたものを先に出す（FIFO）enq/deq",
    when:"「push 1、push 2、pop、push 3、pop… の後に取り出されるデータは」。",
    why:"スタックは積み重ねた皿、キューはレジの行列。出す場所が上か先頭かだけの違い。",
    ex:{q:"スタックに push A、push B、pop、push C、pop。2回目のpopで出るのは？", steps:["A,B → pop で B","A,C → pop で C"], a:"C"},
    trap:"スタックとキューを逆にする。", kw:["スタック","キュー","push","pop","LIFO","FIFO"]},
  {id:"arrayaddr", cat:"basic", lv:"make", name:"2次元配列の要素のアドレス",
    expr:"行優先：先頭アドレス ＋ {(行−開始)× 列数 ＋（列−開始）}× 1要素の大きさ",
    when:"「2次元配列 A[i][j] が行の順に格納されている。A[3][4] のアドレスは」。",
    why:"メモリは1列に並ぶ。前にある要素の個数がわかれば、その分だけ先にずらせばよい。",
    ex:{q:"A[0..4][0..9]、1要素4バイト、先頭100番地。A[2][3] は？", steps:["前にある要素 2×10＋3 ＝ 23個","23 × 4 ＝ 92","100 ＋ 92"], a:"192番地"},
    trap:"添字が1から始まるときに −1 を忘れる。列優先と行優先を取り違える。", kw:["配列","番地","アドレス","要素"]},
  {id:"hash", cat:"basic", lv:"make", name:"ハッシュ表の格納位置",
    expr:"格納位置 ＝ キー mod 表の大きさ　／　衝突したら次の位置（最後の次は0番）へ",
    when:"「キーを表の大きさで割った余りの位置に格納する。衝突したら次の位置へ。キー○の格納位置は」。",
    why:"割った余りなら、どんなキーでも表の中の番号に変えられる。同じ番号になったら空いている次の番号を使う。",
    ex:{q:"大きさ7、キー 15, 22, 8 の順に格納", steps:["15 mod 7 ＝ 1 → 1番","22 mod 7 ＝ 1 → 衝突 → 2番","8 mod 7 ＝ 1 → 1,2が使用中 → 3番"], a:"8は3番"},
    trap:"余りでなく商を使う。表の最後の次は先頭（0番）に戻る。", kw:["ハッシュ","mod","衝突","格納位置"]},
  {id:"slack", cat:"mgmt", lv:"make", name:"余裕日数（フロート）",
    expr:"余裕日数 ＝ 長いほうの経路の日数 − その作業を含む短いほうの経路の日数",
    when:"「アローダイアグラムで、作業Cは最大何日遅れても全体の日数に影響しないか」。",
    why:"並んで進む作業は、長いほうが終わるまで次へ進めない。短いほうはその差の分だけ遅れても大丈夫。",
    ex:{q:"A(3日)→B(4日)と、C(5日)が並行。両方終わったらD。Cの余裕は？", steps:["A→B ＝ 7日、C ＝ 5日","7 − 5"], a:"2日"},
    trap:"クリティカルパス上の作業にも余裕があると考える（余裕は0）。", kw:["余裕日数","遅れても","アローダイアグラム"]},
  {id:"weighted", cat:"st", lv:"make", name:"重みづけ評価（評価点 × 重み）",
    expr:"総合評価 ＝ Σ（評価点 × 重み）",
    when:"「評価項目ごとの重みと各案の評価点が表のとおりのとき、総合評価が最も高い案は」。",
    why:"大事な項目ほど点数の影響を大きくするために、重みをかけてから足す。",
    ex:{q:"重み 価格3・機能2。案X 価格4・機能5、案Y 価格5・機能3。", steps:["X：4×3＋5×2＝22","Y：5×3＋3×2＝21"], a:"案X（22点）"},
    trap:"重みをかけずに点数を足す。", kw:["重み","評価点","総合評価"]},
  {id:"tco", cat:"st", lv:"make", name:"総保有コスト（初期費用＋運用費）",
    expr:"N年間の総費用 ＝ 初期費用 ＋ 年間運用費 × N",
    when:"「A案とB案の5年間の総費用を比べると」「何年目から安くなるか」。",
    why:"買う値段だけでなく、使い続ける間の費用まで入れないと本当の安さはわからない（TCO）。",
    ex:{q:"A：初期300万・年50万、B：初期100万・年100万。5年間では？", steps:["A：300＋50×5＝550","B：100＋100×5＝600"], a:"Aが50万円安い"},
    trap:"運用費の年数をかけ忘れる。初期費用を毎年足してしまう。", kw:["初期費用","運用費","総費用","TCO"]},
];
ADD.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
if(typeof FORMULA_GEN === "undefined") return;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const n = x => Number(x).toLocaleString("ja-JP");
const fill = (ans, list, extra) => { const ws = []; for(const w of [...list, ...extra]) if(String(w) !== String(ans) && !ws.includes(String(w))) ws.push(String(w)); let k = 1; while(ws.length < 3){ const c = String(Number(ans) + k * (k % 2 ? 1 : -1)); k++; if(c !== String(ans) && !ws.includes(c) && Number(c) >= 0) ws.push(c); } return ws.slice(0, 3); };
const faults = (ref, fr, lru) => { const mem = []; let c = 0; ref.forEach(p => { const i = mem.indexOf(p); if(i >= 0){ if(lru){ mem.splice(i, 1); mem.push(p); } return; } c++; if(mem.length >= fr) mem.shift(); mem.push(p); }); return c; };
const G = {
  pagerep(){
    const fr = 3, ref = Array.from({length:pick([8, 9, 10])}, () => ri(1, 5)), lru = Math.random() < .5;
    for(let i = 1; i < ref.length; i++) if(ref[i] === ref[i - 1]) ref[i] = ref[i] % 5 + 1;
    const a = faults(ref, fr, lru), o = faults(ref, fr, !lru), first = new Set(ref.slice(0, 3)).size;
    return {q:`ページ枠${fr}、${lru ? "LRU" : "FIFO"}方式。参照列 ${ref.join(", ")}。ページフォールトは何回か（最初に空き枠へ入れる分も数える）。`, ans:String(a),
      wrongs:fill(a, [o, a - first, faults(ref, 4, lru)], [a + 1, a - 1]),
      steps:[`${lru ? "LRU：いちばん長く使われていないページ" : "FIFO：いちばん先に入ったページ"}を追い出す`, "枠にないページを参照するたびに1回数える", `→ ${a}回`]};
  },
  stackq(){
    const stack = Math.random() < .5, ops = [], box = []; let v = 1, outs = [];
    for(let i = 0; i < 7; i++){ if(box.length && (Math.random() < .4 || box.length > 2)){ const x = stack ? box.pop() : box.shift(); outs.push(x); ops.push(stack ? "pop" : "deq"); } else { box.push(v); ops.push(`${stack ? "push" : "enq"} ${v}`); v++; } }
    if(!outs.length || !box.length) return G.stackq();
    const ans = box.join(", ");
    const alt = []; { const b = []; let w = 1; ops.forEach(o => { if(/\d/.test(o)) b.push(w++); else stack ? b.shift() : b.pop(); }); alt.push(b.join(", ")); }
    return {q:`空の${stack ? "スタック" : "キュー"}に次の操作をした：${ops.join("、")}。最後に残っているデータを、入れた順に並べると？`, ans,
      wrongs:(() => { const ws = [...new Set([alt[0], [...box].reverse().join(", "), outs.join(", "), box.map(x => x + 1).join(", "), String(v - 1)])].filter(w => w && w !== ans); return ws.slice(0, 3); })(),
      steps:[stack ? "スタックは最後に入れたものから出る（LIFO）" : "キューは先に入れたものから出る（FIFO）", `取り出された順：${outs.join(", ")}`, `残り：${ans}`]};
  },
  arrayaddr(){
    const o = pick([0, 1]), R = pick([5, 8, 10]), C = pick([6, 10, 20]), s = pick([2, 4, 8]), base = pick([100, 1000, 2000]);
    const i = ri(o + 1, o + R - 1), j = ri(o, o + C - 1), ans = base + ((i - o) * C + (j - o)) * s;
    const colMaj = base + ((j - o) * R + (i - o)) * s, noOff = base + (i * C + j) * s, noSize = base + (i - o) * C + (j - o);
    return {q:`2次元配列 A[${o}..${o + R - 1}][${o}..${o + C - 1}]（行${R}・列${C}）が行の順に、${n(base)}番地から格納されている。1要素は${s}バイト。A[${i}][${j}] の先頭アドレスは？`, ans:String(ans),
      wrongs:fill(ans, o ? [colMaj, noOff, noSize] : [colMaj, noSize, ans + C * s], [ans + s, ans - s]),
      steps:[`前にある要素：(${i}−${o})×${C} ＋ (${j}−${o}) ＝ ${(i - o) * C + (j - o)}個`, `× ${s}バイト ＝ ${((i - o) * C + (j - o)) * s}`, `${n(base)} ＋ ${((i - o) * C + (j - o)) * s} ＝ ${ans}`]};
  },
  hash(){
    const m = pick([7, 11, 13]), r = ri(0, m - 1), keys = []; while(keys.length < 3){ const k = r + m * ri(1, 8); if(!keys.includes(k)) keys.push(k); }
    if(Math.random() < .5) keys[1] = ((r + 1) % m) + m * ri(1, 8);
    const t = new Array(m).fill(null), pos = keys.map(k => { let p = k % m; while(t[p] !== null) p = (p + 1) % m; t[p] = k; return p; });
    const last = keys[2], ans = pos[2];
    return {q:`大きさ${m}（0〜${m - 1}番）のハッシュ表に、キー mod ${m} の位置へ格納する。衝突したら次の位置へ（最後の次は0番）。キー ${keys.join(", ")} の順に入れたとき、${last} の格納位置は？`, ans:`${ans}番`,
      wrongs:fill(ans, [last % m, Math.floor(last / m) % m, (ans + 1) % m], [(ans + 2) % m]).map(x => `${x}番`),
      steps:keys.map((k, i) => `${k} mod ${m} ＝ ${k % m}${pos[i] !== k % m ? ` → 衝突 → ${pos[i]}番` : ` → ${pos[i]}番`}`)};
  },
  slack(){
    const a = ri(2, 6), b = ri(2, 6), c = ri(2, a + b - 1), d = ri(1, 4), ans = a + b - c;
    return {q:`作業A（${a}日）の後に作業B（${b}日）を行う。これと並行して作業C（${c}日）を行う。BとCが両方終わったら作業D（${d}日）を始める。作業Cの余裕日数は？`, ans:`${ans}日`,
      wrongs:fill(ans, [0, a + b + d - c, Math.abs(c - a)], [ans + 1]).map(x => `${x}日`),
      steps:[`A→B ＝ ${a}＋${b} ＝ ${a + b}日（長いほう）`, `C ＝ ${c}日`, `余裕 ${a + b} − ${c} ＝ ${ans}日（Dは両方の後なので関係ない）`]};
  },
  weighted(){
    for(let t = 0; t < 40; t++){
      const W = [ri(1, 4), ri(1, 4), ri(1, 4)], names = ["価格", "機能", "サポート"], P = ["X", "Y", "Z"].map(l => ({l, s:[ri(1, 5), ri(1, 5), ri(1, 5)]}));
      P.forEach(p => { p.tot = p.s.reduce((a, x, i) => a + x * W[i], 0); p.raw = p.s.reduce((a, x) => a + x, 0); });
      const sorted = [...P].sort((a, b) => b.tot - a.tot), rawBest = [...P].sort((a, b) => b.raw - a.raw);
      if(sorted[0].tot === sorted[1].tot || rawBest[0].raw === rawBest[1].raw || rawBest[0].l === sorted[0].l) continue;
      const ans = `案${sorted[0].l}（${sorted[0].tot}点）`;
      return {q:`重み：${names.map((x, i) => `${x}${W[i]}`).join("・")}。評価点（5点満点）：` + P.map(p => `案${p.l} ${names.map((x, i) => `${x}${p.s[i]}`).join("・")}`).join("、") + "。総合評価が最も高い案は？", ans,
        wrongs:[`案${rawBest[0].l}（${rawBest[0].raw}点）`, `案${sorted[1].l}（${sorted[1].tot}点）`, `案${sorted[2].l}（${sorted[2].tot}点）`],
        steps:[...P.map(p => `案${p.l}：${p.s.map((x, i) => `${x}×${W[i]}`).join("＋")} ＝ ${p.tot}`), `→ ${ans}（重みなしで足すと案${rawBest[0].l}になってしまう）`]};
    }
    return G.slack();
  },
  tco(){
    const N = pick([3, 4, 5, 6]), Ai = pick([200, 300, 400, 500]), Aa = pick([20, 30, 40, 50]), Bi = pick([50, 100, 150]), Ba = Aa + pick([30, 40, 50, 60]);
    const A = Ai + Aa * N, B = Bi + Ba * N; if(A === B) return G.tco();
    const word = (x, y) => x < y ? `A案が${y - x}万円安い` : `B案が${x - y}万円安い`;
    const ans = word(A, B), A1 = Ai + Aa, B1 = Bi + Ba;
    return {q:`A案：初期費用${Ai}万円・年間運用費${Aa}万円、B案：初期費用${Bi}万円・年間運用費${Ba}万円。${N}年間の総費用で比べると？`, ans,
      wrongs:[...new Set([word(A1, B1), word(B, A), word(Ai + Aa * (N - 1), Bi + Ba * (N - 1)), "どちらも同じ"])].filter(w => w !== ans).slice(0, 3),
      steps:[`A案：${Ai} ＋ ${Aa}×${N} ＝ ${A}万円`, `B案：${Bi} ＋ ${Ba}×${N} ＝ ${B}万円`, `→ ${ans}`]};
  },
};
Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
})();
/* 図がなかった公式カードに図を追加（公式ずかん・計算の総まとめ・計算ドリルで使う） */
(function(){
if(typeof FIG === "undefined") return;
const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="${o.w || 600}">${s}</text>`;
const R = (x, y, w, h, c, op = .85, rx = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" fill-opacity="${op}"/>`;
const L = (x1, y1, x2, y2, c = "currentColor", w = 2, d = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${d ? `stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
const A = (x1, y1, x2, y2, c = "currentColor") => { const an = Math.atan2(y2 - y1, x2 - x1), ex = x2 - 7 * Math.cos(an), ey = y2 - 7 * Math.sin(an); return L(x1, y1, ex, ey, c) + `<path d="M${x2} ${y2} L${ex - 5 * Math.sin(an)} ${ey + 5 * Math.cos(an)} L${ex + 5 * Math.sin(an)} ${ey - 5 * Math.cos(an)}Z" fill="${c}"/>`; };
const B = (x, y, w, h, c, s, fs = 12, tc = "#fff") => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:tc});
const bits = (x, y, s, hi = [], w = 18, col = C.b) => [...s].map((d, i) => B(x + i * w, y, w - 2, 22, hi.includes(i) ? C.r : (d === "1" ? col : C.gray), d, 12)).join("");
const bar = (x, y, w, h, c, s) => R(x, y, w, h, c) + (s ? T(x + w / 2, y + h / 2 + 4, s, {fs:11, c:"#fff"}) : "");
const F = {
  shift: svg(110, bits(40, 10, "00000110") + T(20, 26, "6", {fs:13}) + A(60, 38, 60, 60, C.r) + T(74, 54, "左に2ビット（×2²＝×4）", {fs:11, c:C.r, a:"start"}) + bits(40, 64, "00011000", [3, 4]) + T(20, 80, "24", {fs:13}) + T(160, 104, "右へずらすと ÷2ⁿ（あふれたビットは消える）", {fs:11}), "シフト"),
  prob: svg(110, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<circle cx="${30 + i * 28}" cy="26" r="10" fill="${i < 9 ? C.g : C.r}" fill-opacity=".85"/>`).join("") + T(160, 56, "良品 9/10 ＝ 0.9", {fs:12, c:C.g}) + T(160, 80, "2個とも良品 ＝ 0.9 × 0.9 ＝ 0.81（かつ → 掛ける）", {fs:11}) + T(160, 100, "少なくとも1つ ＝ 1 − 1つもない", {fs:11, c:C.r}), "確率"),
  bsearch: svg(124, Array.from({length:16}, (_, i) => R(16 + i * 18, 10, 16, 18, i < 8 ? C.gray : C.b, i < 8 ? .3 : .85, 3)).join("") + T(160, 44, "1回比べるごとに半分 → 16 → 8 → 4 → 2 → 1", {fs:11}) + Array.from({length:4}, (_, k) => R(16 + 8 * 18, 54 + k * 12, 16 * 18 / 2 ** (k + 1), 9, C.b, .7, 2)).join("") + T(160, 118, "最大 log₂16 ＋ 1 ＝ 5回", {fs:12, c:C.r}), "2分探索"),
  mips: svg(100, B(14, 14, 120, 34, C.b, "1命令 0.02μ秒", 12) + A(140, 31, 180, 31) + B(186, 14, 120, 34, C.t, "1秒に 5,000万命令", 11) + T(160, 72, "MIPS ＝ 1 ÷ 1命令の時間（μ秒）", {fs:12}) + T(160, 92, "1 ÷ 0.02 ＝ 50 MIPS", {fs:12, c:C.r}), "MIPS"),
  cputime: svg(100, bar(14, 14, 200, 26, C.b, "命令数 × CPI") + bar(214, 14, 92, 26, C.t, "× 周期") + T(160, 64, "実行時間 ＝ 命令数 × CPI ÷ クロック周波数", {fs:12}) + T(160, 86, "クロック周期 ＝ 1 ÷ 周波数", {fs:11, c:C.r}), "CPUの実行時間"),
  lineuse: svg(100, R(14, 16, 292, 26, C.gray, .3) + bar(14, 16, 117, 26, C.b, "使っている 40%") + T(160, 64, "回線利用率 ＝ 流れるデータ量（ビット/秒） ÷ 回線速度", {fs:11}) + T(160, 86, "バイトは ×8 してから割る", {fs:11, c:C.r}), "回線利用率"),
  pert: svg(110, B(14, 14, 80, 30, C.g, "楽観 4日") + B(112, 14, 96, 30, C.b, "最可能7日 ×4", 11) + B(226, 14, 80, 30, C.r, "悲観 16日") + T(160, 68, "(4 ＋ 4×7 ＋ 16) ÷ 6 ＝ 8日", {fs:13}) + T(160, 92, "真ん中（最可能値）だけ4倍して、6で割る", {fs:11}), "三点見積り"),
  manmonth: svg(110, Array.from({length:3}, (_, r) => Array.from({length:4}, (_, c) => R(30 + c * 34, 10 + r * 26, 30, 22, C.b, .8, 3)).join("")).join("") + T(98, 100, "3人 × 4か月 ＝ 12人月", {fs:12}) + T(250, 40, "期間 ＝", {fs:12}) + T(250, 60, "工数 ÷ 人数", {fs:12, c:C.r}) + T(250, 80, "12 ÷ 3 ＝ 4", {fs:12}), "工数と期間"),
  fp: svg(110, ["外部入力","外部出力","外部照会","内部論理","外部IF"].map((s, i) => B(8 + i * 62, 10, 58, 28, [C.b, C.t, C.g, C.o, C.r][i], s, 10)).join("") + T(160, 62, "機能の数 × 重み を合計", {fs:12}) + T(160, 84, "× 補正係数 ＝ ファンクションポイント", {fs:12, c:C.r}) + T(160, 104, "プログラムの行数ではなく「機能の量」で規模を測る", {fs:10}), "ファンクションポイント"),
  profit: svg(110, bar(14, 14, 292, 26, C.b, "売上高 ＝ 単価 × 数量") + bar(14, 46, 120, 26, C.gray, "固定費") + bar(134, 46, 110, 26, C.o, "変動費") + bar(244, 46, 62, 26, C.g, "利益") + T(160, 98, "利益 ＝ 売上高 − 固定費 − 変動費", {fs:12}), "利益の基本"),
  cogs: svg(110, bar(14, 14, 90, 30, C.b, "期首在庫") + T(114, 34, "＋", {fs:16}) + bar(124, 14, 90, 30, C.t, "当期仕入") + T(224, 34, "−", {fs:16}) + bar(234, 14, 72, 30, C.o, "期末在庫") + T(160, 72, "＝ 売上原価（売れた分の仕入値）", {fs:13, c:C.r}) + T(160, 96, "残った在庫は、まだ原価にならない", {fs:11}), "売上原価"),
  ratio: svg(110, B(14, 12, 140, 30, C.b, "自己資本 ÷ 総資本", 11) + T(234, 32, "自己資本比率", {fs:12}) + B(14, 46, 140, 30, C.g, "流動資産 ÷ 流動負債", 11) + T(234, 66, "流動比率", {fs:12}) + B(14, 80, 140, 26, C.o, "利益 ÷ 売上高", 11) + T(234, 98, "売上高利益率", {fs:12}), "財務の比率"),
  dep: svg(110, [0, 1, 2, 3, 4].map(i => R(30 + i * 56, 90 - (100 - i * 20) * .7, 40, (100 - i * 20) * .7, C.b, .8) + T(50 + i * 56, 104, `${i}年`, {fs:10})).join("") + T(220, 18, "毎年同じ額ずつ減る", {fs:11, c:C.r}) + T(220, 34, "(取得価額−残存価額)÷耐用年数", {fs:10}), "定額法"),
  roi: svg(100, B(14, 14, 130, 34, C.g, "利益 30万円") + T(160, 36, "÷", {fs:18}) + B(176, 14, 130, 34, C.b, "投資額 150万円") + T(160, 74, "ROI ＝ 30 ÷ 150 ＝ 20%", {fs:13, c:C.r}) + T(160, 94, "投資したお金がどれだけ利益を生んだか", {fs:11}), "ROI"),
  demorgan: svg(110, `<defs><clipPath id="cp-dm"><circle cx="70" cy="50" r="32"/></clipPath></defs><rect x="20" y="8" width="140" height="84" fill="${C.b}" fill-opacity=".3" stroke="currentColor"/><circle cx="110" cy="50" r="32" fill="${C.gray}" fill-opacity=".9" clip-path="url(#cp-dm)"/><circle cx="70" cy="50" r="32" fill="none" stroke="currentColor"/><circle cx="110" cy="50" r="32" fill="none" stroke="currentColor"/>` + T(90, 54, "×", {fs:14, c:C.r}) + T(90, 104, "塗った所 ＝ NOT(A AND B)", {fs:10}) + T(240, 40, "NOT(A AND B)", {fs:12}) + T(240, 58, "＝ (NOT A) OR (NOT B)", {fs:12, c:C.r}) + T(240, 84, "ANDとORを入れかえ、", {fs:11}) + T(240, 100, "それぞれにNOTをつける", {fs:11}), "ド・モルガン"),
  comb: svg(110, T(80, 22, "順列 ₅P₂", {fs:13, c:C.b}) + T(80, 44, "5 × 4 ＝ 20", {fs:13}) + T(80, 64, "（並べ方。順番が違えば別）", {fs:10}) + T(240, 22, "組合せ ₅C₂", {fs:13, c:C.r}) + T(240, 44, "20 ÷ 2! ＝ 10", {fs:13}) + T(240, 64, "（選び方。順番は関係ない）", {fs:10}) + L(160, 10, 160, 72, C.gray) + T(160, 98, "AB と BA を区別する？ → 順列、しない → 組合せ", {fs:11}), "順列と組合せ"),
  variance: svg(120, L(20, 50, 300, 50) + [2, 4, 6, 8].map(v => `<circle cx="${20 + v * 30}" cy="50" r="7" fill="${C.b}"/>` + T(20 + v * 30, 72, v, {fs:11})).join("") + L(170, 24, 170, 60, C.r, 2, "4 3") + T(170, 18, "平均 5", {fs:11, c:C.r}) + T(160, 94, "分散 ＝（平均との差）² の平均 ＝ (9＋1＋1＋9) ÷ 4 ＝ 5", {fs:11}) + T(160, 112, "標準偏差 ＝ √分散 ＝ √5", {fs:11, c:C.r}), "分散と標準偏差"),
  parity: svg(100, bits(30, 14, "1011001") + B(162, 14, 30, 22, C.r, "0", 12) + T(250, 30, "1の数を偶数に", {fs:11, c:C.r}) + T(160, 62, "データの1は4個 → パリティ0で偶数のまま", {fs:11}) + T(160, 84, "1ビットの誤りは見つかる。2ビットだと見逃す", {fs:11}), "パリティ"),
  bitaddr: svg(100, B(14, 14, 110, 30, C.b, "アドレス 16ビット", 11) + A(130, 29, 170, 29) + B(176, 14, 130, 30, C.t, "2¹⁶ ＝ 65,536番地", 11) + T(160, 70, "容量 ＝ 2^(アドレスのビット数) × 1番地の大きさ", {fs:11}) + T(160, 90, "65,536 × 1バイト ＝ 64Kバイト", {fs:12, c:C.r}), "アドレスと容量"),
  failrate: svg(100, B(14, 14, 130, 32, C.b, "MTBF 500時間") + A(150, 30, 176, 30) + B(182, 14, 124, 32, C.r, "故障率 1/500") + T(160, 70, "故障率 ＝ 1 ÷ MTBF", {fs:13}) + T(160, 90, "直列なら故障率は足し算", {fs:11, c:C.r}), "故障率"),
  resp: svg(100, bar(14, 20, 80, 28, C.b, "送る") + bar(94, 20, 120, 28, C.t, "処理・待ち") + bar(214, 20, 92, 28, C.o, "返る") + A(14, 64, 306, 64, C.r) + T(160, 84, "応答時間 ＝ 入力し終えてから最初の応答まで", {fs:11}), "応答時間"),
  brute: svg(100, [0, 1, 2, 3].map(i => B(30 + i * 50, 14, 42, 34, C.b, "36", 14)).join("") + T(160, 72, "英数字36種類 × 4けた ＝ 36⁴ 通り", {fs:12}) + T(160, 92, "けたが1つ増えると36倍", {fs:11, c:C.r}), "パスワードの組合せ"),
  defect: svg(100, B(14, 14, 130, 34, C.r, "バグ 30件") + T(160, 36, "÷", {fs:18}) + B(176, 14, 130, 34, C.b, "規模 10kステップ", 11) + T(160, 72, "バグ密度 ＝ 3件 / kステップ", {fs:13}) + T(160, 92, "生産性 ＝ 規模 ÷ 工数", {fs:11}), "バグ密度"),
  progress: svg(110, [["設計", 30, 1], ["製造", 50, .5], ["テスト", 20, 0]].map(([s, w, d], i) => { const x = 14 + [0, 30, 80].reduce((a, v, k) => k < i ? a + [30, 50, 20][k] * 2.92 : a, 0); return R(x, 14, w * 2.92, 30, C.gray, .3) + R(x, 14, w * 2.92 * d, 30, C.b) + T(x + w * 1.46, 62, `${s} ${w}%`, {fs:11}); }).join("") + T(160, 90, "30×1 ＋ 50×0.5 ＋ 20×0 ＝ 55%", {fs:13, c:C.r}), "進捗率"),
  bepgoal: svg(110, bar(14, 14, 292, 26, C.b, "売上高 × (1 − 変動費率)") + bar(14, 46, 160, 26, C.gray, "固定費") + bar(174, 46, 132, 26, C.g, "目標利益") + T(160, 98, "売上高 ＝（固定費 ＋ 目標利益）÷（1 − 変動費率）", {fs:11}), "目標利益の売上高"),
  margin: svg(100, R(14, 16, 292, 30, C.gray, .25) + bar(14, 16, 204, 30, C.o, "原価 70%") + bar(218, 16, 88, 30, C.g, "利益 30%") + T(160, 72, "利益率 ＋ 原価率 ＝ 100%", {fs:13}) + T(160, 92, "原価 700円で利益率30% → 売価 700÷0.7＝1,000円", {fs:10}), "利益率と原価率"),
  inventory: svg(110, B(14, 12, 90, 28, C.gray, "古い 100円") + B(14, 44, 90, 28, C.b, "新しい 120円") + T(200, 30, "先入先出：古いものから出す", {fs:11}) + T(200, 62, "移動平均：仕入のたびに平均", {fs:11}) + T(160, 98, "どちらで出すかで、売上原価と在庫の金額が変わる", {fs:11, c:C.r}), "在庫の評価"),
  payback: svg(110, B(14, 12, 90, 30, C.r, "投資 300") + [1, 2, 3].map(i => B(110 + (i - 1) * 66, 12, 60, 30, C.g, `${i}年 100`, 11)).join("") + A(14, 58, 306, 58, C.b) + T(160, 82, "回収期間 ＝ 投資額 ÷ 毎年の回収額 ＝ 3年", {fs:12}) + T(160, 100, "短いほど早く元が取れる", {fs:11}), "回収期間"),
  npv: svg(100, B(14, 14, 90, 30, C.b, "今 100万") + A(110, 29, 210, 29) + T(160, 22, "×1.1（1年）", {fs:10}) + B(216, 14, 90, 30, C.t, "1年後 110万") + T(160, 68, "現在価値 ＝ 将来の額 ÷ (1＋利率)^年数", {fs:11}) + T(160, 88, "110 ÷ 1.1 ＝ 100万円", {fs:12, c:C.r}), "現在価値"),
  abc: svg(110, [50, 22, 10, 7, 5, 3, 2, 1].map((v, i) => R(20 + i * 30, 90 - v * 1.4, 24, v * 1.4, i < 2 ? C.r : i < 4 ? C.o : C.gray)).join("") + `<polyline points="32,70 62,39 92,25 122,15 152,8 182,4 212,2 242,1" fill="none" stroke="${C.b}" stroke-width="2"/>` + T(270, 30, "A：上位70%", {fs:10, c:C.r}) + T(270, 50, "B：〜90%", {fs:10, c:C.o}) + T(270, 70, "C：残り", {fs:10}) + T(140, 106, "多い順に並べ累積の割合で分ける", {fs:10}), "ABC分析"),
  float: svg(100, B(14, 14, 40, 30, C.r, "符号", 11) + B(58, 14, 90, 30, C.o, "指数部", 12) + B(152, 14, 154, 30, C.b, "仮数部", 12) + T(160, 70, "値 ＝ (−1)^符号 × 仮数 × 2^指数", {fs:12}) + T(160, 90, "1.01₂ × 2³ ＝ 1010₂ ＝ 10", {fs:11, c:C.r}), "浮動小数点数"),
  ashift: svg(110, T(40, 18, "算術", {fs:11, c:C.r}) + bits(70, 6, "11110000", [0]) + T(240, 22, "符号を残す", {fs:10}) + A(140, 32, 140, 44) + bits(70, 48, "11111100", [0, 1]) + T(40, 102, "論理", {fs:11, c:C.b}) + T(180, 102, "右シフトで左に0を入れる（符号は消える）", {fs:10}), "算術シフト"),
  rotate: svg(110, bits(60, 10, "10110001") + `<path d="M210 21 C 240 21, 240 60, 160 60 C 60 60, 40 40, 58 22" fill="none" stroke="${C.r}" stroke-width="2"/>` + T(250, 50, "はみ出た分が", {fs:10, c:C.r}) + T(250, 64, "反対側へ戻る", {fs:10, c:C.r}) + bits(60, 74, "01101100", [0, 1]) + T(30, 90, "右2", {fs:11}), "循環シフト"),
  bitop: svg(110, T(30, 24, "値", {fs:11}) + bits(60, 10, "10110101") + T(30, 50, "マスク", {fs:11}) + bits(60, 36, "00001111", [], 18, C.t) + T(30, 76, "AND", {fs:11, c:C.r}) + bits(60, 62, "00000101", [4, 5, 6, 7]) + T(250, 30, "取り出す：AND", {fs:10}) + T(250, 48, "1にする：OR", {fs:10}) + T(250, 66, "反転：XOR", {fs:10}) + T(160, 104, "マスクの1の位置だけが残る", {fs:11}), "ビット操作"),
  compress: svg(100, bar(14, 16, 260, 26, C.b, "元 10Mバイト") + bar(14, 50, 78, 26, C.g, "3Mバイト") + T(200, 66, "圧縮率 ＝ 3 ÷ 10 ＝ 30%", {fs:12, c:C.r}) + T(160, 94, "圧縮率は「小さいほどよく縮んだ」", {fs:11}), "圧縮率"),
  video: svg(110, [0, 1, 2, 3].map(i => R(20 + i * 22, 14 + i * 8, 90, 56, C.b, .35)).join("") + T(250, 30, "1枚のデータ量", {fs:11}) + T(250, 50, "× 1秒のフレーム数", {fs:11}) + T(250, 70, "× 秒数", {fs:11}) + T(160, 102, "画素数 × 色のビット数 ÷ 8 が1枚のバイト数", {fs:11, c:C.r}), "動画のデータ量"),
  clock: svg(100, `<polyline points="14,50 14,20 54,20 54,50 94,50 94,20 134,20 134,50 174,50 174,20 214,20 214,50 254,50 254,20 294,20" fill="none" stroke="${C.b}" stroke-width="2"/>` + L(14, 60, 94, 60, C.r) + T(54, 76, "1周期", {fs:11, c:C.r}) + T(220, 76, "周期 ＝ 1 ÷ 周波数", {fs:12}) + T(160, 96, "2GHz → 1 ÷ (2×10⁹) ＝ 0.5ナノ秒", {fs:11}), "クロック周期"),
  diskcap: svg(110, `<circle cx="70" cy="56" r="46" fill="none" stroke="${C.b}" stroke-width="2"/><circle cx="70" cy="56" r="30" fill="none" stroke="${C.b}" stroke-width="2"/><circle cx="70" cy="56" r="8" fill="${C.gray}"/>` + `<path d="M70 56 L116 56 A46 46 0 0 0 102 23 Z" fill="${C.r}" fill-opacity=".4"/>` + T(220, 26, "容量 ＝ セクタ長", {fs:11}) + T(220, 46, "× トラックのセクタ数", {fs:11}) + T(220, 66, "× 1面のトラック数", {fs:11}) + T(220, 86, "× 記録面の数", {fs:11}), "ディスクの容量"),
  cpuuse: svg(100, R(14, 16, 292, 28, C.gray, .3) + bar(14, 16, 175, 28, C.b, "CPUを使った時間 60%") + T(160, 68, "CPU使用率 ＝ 1件の処理時間 × 1秒の件数", {fs:11}) + T(160, 88, "0.02秒 × 30件 ＝ 0.6 → 60%", {fs:12, c:C.r}), "CPU使用率"),
  subnets: svg(110, T(70, 20, "/24", {fs:12}) + bits(110, 8, "00000000") + T(70, 52, "/27", {fs:12}) + bits(110, 40, "11100000", [0, 1, 2]) + T(160, 84, "借りたビット3つ → サブネット 2³ ＝ 8個", {fs:12, c:C.r}) + T(160, 102, "残り5ビット → ホスト 2⁵ − 2 ＝ 30台", {fs:11}), "サブネットの数"),
  delay: svg(100, B(14, 20, 60, 30, C.b, "送信") + A(80, 35, 236, 35, C.r) + T(158, 26, "距離 ÷ 伝わる速さ", {fs:11, c:C.r}) + B(246, 20, 60, 30, C.t, "受信") + T(160, 76, "伝送遅延（データ量÷回線速度）とは別物", {fs:11}), "伝搬遅延"),
  dbsize: svg(100, B(14, 14, 110, 30, C.b, "1行 200バイト", 11) + T(140, 34, "×", {fs:16}) + B(156, 14, 70, 30, C.t, "件数", 12) + T(270, 34, "÷ 格納効率", {fs:11}) + T(160, 72, "必要な容量 ＝ 1行の長さ × 行数 ÷ 使える割合", {fs:11}) + T(160, 92, "増える見込みの分も足しておく", {fs:11, c:C.r}), "DBの容量"),
  catchup: svg(110, bar(14, 14, 292, 24, C.gray, "残りの作業 120人日") + bar(14, 44, 150, 24, C.b, "今の人数だと 30日") + bar(14, 74, 100, 24, C.r, "20日で終える") + T(230, 92, "120 ÷ 20 ＝ 6人", {fs:12, c:C.r}), "遅れを取り戻す人数"),
  eac: svg(110, bar(14, 14, 120, 28, C.b, "実績 AC") + bar(134, 14, 172, 28, C.o, "残りの見積り") + T(160, 64, "EAC ＝ AC ＋ (BAC − EV) ÷ CPI", {fs:12}) + T(160, 86, "今のペース（CPI）が続くとして予測", {fs:11, c:C.r}), "EAC"),
  cost: svg(100, B(14, 14, 110, 32, C.b, "規模・工数") + T(140, 36, "×", {fs:16}) + B(156, 14, 150, 32, C.t, "1人月の単価") + T(160, 74, "開発費 ＝ 工数（人月） × 単価", {fs:12}) + T(160, 92, "工数 ＝ 規模 ÷ 生産性", {fs:11, c:C.r}), "開発費の見積り"),
  bepqty: svg(110, L(30, 96, 300, 96) + L(30, 96, 30, 10) + L(30, 60, 300, 60, C.gray, 2, "5 4") + L(30, 60, 300, 20, C.o) + L(30, 96, 300, 10, C.b) + `<circle cx="241" cy="29" r="5" fill="${C.r}"/>` + T(230, 20, "損益分岐点", {fs:11, c:C.r, a:"end"}) + T(60, 52, "費用", {fs:10, c:C.o}) + T(70, 86, "売上", {fs:10, c:C.b}) + T(240, 108, "固定費 ÷ (単価 − 単位変動費)", {fs:10}), "損益分岐点の数量"),
  contrib: svg(100, bar(14, 14, 292, 26, C.b, "売上高") + bar(14, 46, 120, 26, C.o, "変動費") + bar(134, 46, 172, 26, C.g, "限界利益") + T(160, 94, "限界利益 ＝ 売上高 − 変動費（固定費を払う元手）", {fs:11}), "限界利益"),
  eoq: svg(110, L(30, 96, 300, 96) + L(30, 96, 30, 10) + `<path d="M40 14 Q 90 80 290 90" fill="none" stroke="${C.b}" stroke-width="2"/>` + L(30, 94, 300, 20, C.o) + `<path d="M40 30 Q 130 60 290 34" fill="none" stroke="${C.r}" stroke-width="2"/>` + T(70, 24, "発注費", {fs:10, c:C.b}) + T(270, 16, "保管費", {fs:10, c:C.o}) + T(170, 46, "合計が最小", {fs:10, c:C.r}), "経済的発注量"),
  treetext: svg(110, [[160, 16, "3"], [100, 50, "2"], [220, 50, "5"], [70, 84, "1"], [190, 84, "4"], [250, 84, "6"]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="12" fill="${C.b}"/>` + T(x, y + 4, s, {c:"#fff"})).join("") + L(150, 24, 110, 42) + L(170, 24, 210, 42) + L(92, 60, 76, 74) + L(212, 60, 196, 74) + L(228, 60, 244, 74) + T(160, 108, "((1,2,x),3,(4,5,6))", {fs:12, c:C.r}), "2分木のテキスト表現"),
  euclid: svg(110, B(14, 10, 140, 26, C.b, "84 ÷ 36 余り 12", 11) + B(14, 42, 140, 26, C.t, "36 ÷ 12 余り 0", 11) + A(160, 23, 190, 23) + T(240, 27, "(x,y)＝(36,12)", {fs:11}) + A(160, 55, 190, 55) + T(240, 59, "(12,0) → 終了", {fs:11, c:C.r}) + T(160, 96, "余りが0になったときの割る数が最大公約数", {fs:11}), "互除法"),
  order: svg(120, L(30, 104, 306, 104) + L(30, 104, 30, 8) + `<path d="M30 100 Q 150 96 300 94" fill="none" stroke="${C.g}" stroke-width="2"/>` + `<path d="M30 102 L300 70" fill="none" stroke="${C.t}" stroke-width="2"/>` + `<path d="M30 103 Q 220 96 300 30" fill="none" stroke="${C.o}" stroke-width="2"/>` + `<path d="M30 104 Q 220 104 250 8" fill="none" stroke="${C.r}" stroke-width="2"/>` + T(298, 88, "log n", {fs:10, c:C.g, a:"end"}) + T(298, 64, "n", {fs:10, c:C.t, a:"end"}) + T(296, 26, "n²", {fs:10, c:C.o, a:"end"}) + T(244, 16, "2ⁿ", {fs:11, c:C.r, a:"end"}) + T(170, 118, "n が大きくなるほど差が広がる", {fs:10}), "計算量"),
  sector: svg(110, T(30, 20, "1ブロック", {fs:10}) + [0, 1, 2, 3].map(i => R(70 + i * 28, 8, 26, 18, C.b, .85, 3)).join("") + T(250, 20, "512×4＝2,048", {fs:10}) + T(40, 52, "1,500B", {fs:10}) + [0, 1, 2, 3].map(i => R(70 + i * 28, 40, 26, 18, C.g, .85, 3)).join("") + T(40, 84, "5,000B", {fs:10}) + Array.from({length:12}, (_, i) => R(70 + i * 19, 72, 17, 18, i < 10 ? C.g : C.o, .85, 3)).join("") + T(160, 106, "端数があっても1ブロック（4セクタ）まるごと → 4＋12＝16", {fs:10, c:C.r}), "セクタ割当て"),
  remain: svg(110, [["内部", 200, 120, 3], ["詳細", 400, 100, 1]].map(([s, all, done, h], i) => T(30, 26 + i * 36, s, {fs:11}) + R(60, 12 + i * 36, 240, 22, C.gray, .3) + R(60, 12 + i * 36, 240 * done / all, 22, C.b, .8) + T(60 + 240 * done / all + (240 - 240 * done / all) / 2, 27 + i * 36, `残り${all - done}枚 ×${h}`, {fs:11, c:C.r})).join("") + T(160, 98, "済んだ分（青）は数えない：80×3 ＋ 300×1 ＝ 540", {fs:11}), "残りの工数"),
  lpmax: svg(110, B(14, 10, 92, 28, C.r, "R 350円/分", 11) + B(114, 10, 92, 28, C.b, "P 300円/分", 11) + B(214, 10, 92, 28, C.gray, "Q 200円/分", 11) + R(14, 52, 292, 26, C.gray, .3) + bar(14, 52, 195, 26, C.r, "R 6,400分") + bar(209, 52, 97, 26, C.b, "P 3,200分") + T(160, 100, "1分あたりの利益が高い順に、時間を使い切る", {fs:11}), "最大利益"),
  replenish: svg(110, bar(14, 14, 200, 28, C.b, "販売予測量") + bar(214, 14, 92, 28, C.o, "安全在庫") + bar(14, 50, 110, 28, C.gray, "今の在庫 B[n]") + bar(124, 50, 182, 28, C.g, "補充量") + T(160, 100, "補充量 ＝ 予測 × 1.1 − B[n]（安全在庫10%のとき）", {fs:11}), "在庫補充量"),
  ve: svg(100, B(110, 8, 100, 30, C.g, "機能 F") + L(90, 46, 230, 46, "currentColor", 3) + B(110, 52, 100, 30, C.r, "コスト C") + T(50, 50, "価値 V ＝", {fs:13}) + T(270, 30, "↑ 上げる", {fs:11, c:C.g}) + T(270, 72, "↓ 下げる", {fs:11, c:C.r}) + T(160, 96, "どちらでも価値が上がる", {fs:10}), "VEの価値"),
  statscale: svg(110, L(20, 30, 300, 30) + [1, 2, 3].map(v => `<circle cx="${20 + v * 30}" cy="30" r="6" fill="${C.b}"/>`).join("") + T(40, 16, "元", {fs:10}) + L(20, 70, 300, 70) + [1, 2, 3].map(v => `<circle cx="${20 + (v * 3 + 1) * 24}" cy="70" r="6" fill="${C.r}"/>`).join("") + T(40, 56, "×3＋1", {fs:10, c:C.r}) + T(160, 98, "間隔（ばらつき）は3倍、＋1は全体がずれるだけ", {fs:11}), "データの変換"),
  pagerep: svg(110, ["1", "2", "3", "4", "1", "2"].map((p, i) => T(40 + i * 46, 16, p, {fs:12, c:C.r})).join("") + [["1"], ["1", "2"], ["1", "2", "3"], ["4", "2", "3"], ["4", "1", "3"], ["4", "1", "2"]].map((col, i) => [0, 1, 2].map(k => R(26 + i * 46, 24 + k * 22, 28, 20, col[k] ? C.b : C.gray, col[k] ? .8 : .2, 3) + (col[k] ? T(40 + i * 46, 38 + k * 22, col[k], {fs:11, c:"#fff"}) : "")).join("")).join("") + T(160, 104, "FIFO・枠3：全部で6回フォールト（毎回入れかえ）", {fs:10}), "ページ置換え"),
  stackq: svg(122, T(70, 14, "スタック（LIFO）", {fs:11, c:C.b}) + [0, 1, 2].map(i => B(40, 76 - i * 22, 60, 20, C.b, ["A", "B", "C"][i], 11)).join("") + A(120, 30, 120, 10, C.r) + T(140, 24, "出口・入口", {fs:9, a:"start"}) + T(240, 14, "キュー（FIFO）", {fs:11, c:C.t}) + [0, 1, 2].map(i => B(190 + i * 34, 40, 30, 24, C.t, ["A", "B", "C"][i], 11)).join("") + A(186, 52, 160, 52, C.r) + T(170, 80, "出口", {fs:9}) + A(320, 52, 296, 52) + T(160, 116, "スタックは C から、キューは A から出る", {fs:10}), "スタックとキュー"),
  arrayaddr: svg(110, Array.from({length:3}, (_, r) => Array.from({length:5}, (_, c) => R(20 + c * 30, 10 + r * 24, 28, 22, r * 5 + c < 7 ? C.b : r * 5 + c === 7 ? C.r : C.gray, r * 5 + c < 7 ? .7 : r * 5 + c === 7 ? .9 : .25, 3)).join("")).join("") + T(240, 28, "A[1][2] の前に", {fs:11}) + T(240, 46, "1×5 ＋ 2 ＝ 7個", {fs:12, c:C.r}) + T(240, 64, "先頭 ＋ 7×要素の大きさ", {fs:11}) + T(160, 102, "行の順に1列に並んでいると考える", {fs:11}), "配列のアドレス"),
  hash: svg(110, Array.from({length:7}, (_, i) => R(20 + i * 40, 50, 36, 26, i === 1 || i === 2 || i === 3 ? C.b : C.gray, i >= 1 && i <= 3 ? .8 : .25, 3) + T(38 + i * 40, 92, i, {fs:10})).join("") + T(78, 68, "15", {fs:11, c:"#fff"}) + T(118, 68, "22", {fs:11, c:"#fff"}) + T(158, 68, "8", {fs:11, c:"#fff"}) + T(160, 20, "15, 22, 8 は どれも mod 7 ＝ 1", {fs:11}) + T(160, 38, "衝突 → 次の空きへ", {fs:11, c:C.r}), "ハッシュ"),
  slack: svg(110, B(14, 14, 80, 26, C.r, "A 3日") + B(100, 14, 100, 26, C.r, "B 4日") + B(14, 52, 140, 26, C.b, "C 5日") + R(154, 52, 46, 26, C.o, .35) + T(177, 70, "余裕2", {fs:11}) + B(220, 30, 86, 30, C.gray, "D") + T(160, 102, "長い経路 7日 − C 5日 ＝ 余裕 2日", {fs:11, c:C.r}), "余裕日数"),
  weighted: svg(110, T(70, 18, "", {}) + T(120, 18, "価格×3", {fs:11}) + T(190, 18, "機能×2", {fs:11}) + T(270, 18, "合計", {fs:11, c:C.r}) + T(40, 44, "案X", {fs:12}) + T(120, 44, "4→12", {fs:12}) + T(190, 44, "5→10", {fs:12}) + T(270, 44, "22", {fs:13, c:C.r}) + T(40, 70, "案Y", {fs:12}) + T(120, 70, "5→15", {fs:12}) + T(190, 70, "3→6", {fs:12}) + T(270, 70, "21", {fs:13}) + T(160, 100, "点数に重みをかけてから足す", {fs:11}), "重みづけ評価"),
  tco: svg(110, L(30, 96, 300, 96) + L(30, 96, 30, 10) + L(30, 60, 290, 24, C.b) + L(30, 80, 290, 10, C.r) + T(296, 26, "A", {fs:11, c:C.b, a:"start"}) + T(296, 12, "B", {fs:11, c:C.r, a:"start"}) + T(36, 56, "A初期", {fs:10, c:C.b, a:"start"}) + T(36, 92, "B初期", {fs:10, c:C.r, a:"start"}) + T(160, 108, "初期費用 ＋ 年間運用費 × 年数で比べる", {fs:10}), "総保有コスト"),
};
Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
})();
/* 計算ドリル：公式ずかんの数字が変わる問題を、分野ごとのボタンで出す（図つき） */
(function(){
if(typeof GENS === "undefined" || typeof FORMULA_GEN === "undefined" || typeof FORMULAS_REF === "undefined") return;
const NEW = ["euclid","order","sector","remain","lpmax","replenish","ve","statscale","pagerep","stackq","arrayaddr","hash","slack","weighted","tco"];
const groups = [["fx-new","新しく追加した計算", f => NEW.includes(f.id)], ["fx-basic","基数・データ・アルゴリズム", f => f.cat === "basic"], ["fx-hw","CPU・メモリ・ディスク", f => f.cat === "hw"],
  ["fx-sys","稼働率・性能", f => f.cat === "sys"], ["fx-nw","ネットワーク・セキュリティ", f => f.cat === "nw"], ["fx-mgmt","プロジェクト管理", f => f.cat === "mgmt"], ["fx-st","経営・会計", f => f.cat === "st"]];
const fill = (ans, ws) => {
  const out = []; ws.forEach(w => { w = String(w); if(w !== ans && !out.includes(w) && !/NaN|Infinity|undefined/.test(w)) out.push(w); });
  let k = 1;
  while(out.length < 3 && k < 40){ const v = ans.replace(/-?[\d.]+/, m => { const x = parseFloat(m); return Number.isInteger(x) ? String(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2)) : String(Math.round(x * (k % 2 ? 1 + k / 10 : 1 - k / 20) * 100) / 100); }); if(v !== ans && !out.includes(v) && !/^-/.test(v)) out.push(v); k++; }
  return out.slice(0, 3);
};
groups.forEach(([key, label, test]) => {
  if(GENS.some(g => g.key === key)) return;
  GENS.push({key, label, make(){
    const list = FORMULAS_REF.filter(f => test(f) && FORMULA_GEN[f.id]); const f = list[Math.floor(Math.random() * list.length)];
    const g = FORMULA_GEN[f.id](), ans = String(g.ans);
    return {q:`［${f.name}］${g.q}`, ans, show:x => String(x), wrongs:fill(ans, g.wrongs || []), steps:g.steps || [], trap:f.trap || "式の意味を思い出してから数字を入れよう。", fid:f.id};
  }});
});
if(typeof ROUTES !== "undefined" && ROUTES.drill){
  const base = ROUTES.drill;
  ROUTES.drill = function(){
    base.apply(this, arguments);
    const p = typeof DR !== "undefined" ? DR.cur : null;
    if(p && p.fid && typeof FIG !== "undefined" && FIG[p.fid]){
      const sol = document.querySelector("#app .drill-trap")?.parentElement;
      if(sol && !sol.querySelector(".fm-figbox")) sol.insertAdjacentHTML("beforeend", `<details class="fx-box"><summary>📊 図で見る</summary><div class="fm-figbox">${FIG[p.fid]}</div></details>`);
    }
  };
}
})();
/* 数字が変わる練習がなかった公式カードにも練習を追加 */
(function(){
if(typeof FORMULA_GEN === "undefined") return;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const n = x => Number(x).toLocaleString("ja-JP"), b8 = v => (v & 255).toString(2).padStart(8, "0");
const G = {
  comp2(){ const k = ri(2, 60), ans = b8(256 - k);
    return {q:`−${k} を8ビットの2の補数で表すと？`, ans, wrongs:[b8(255 - k), b8(k), b8(256 - k + 1)],
      steps:[`${k} ＝ ${b8(k)}`, `全ビット反転 → ${b8(255 - k)}`, `＋1 → ${ans}`]}; },
  bsearch(){ const k = ri(5, 12), N = pick([2 ** k, 2 ** k - 1, Math.round(2 ** k * 0.8 / 10) * 10]), ans = Math.floor(Math.log2(N)) + 1;
    return {q:`${n(N)}件の整列済みデータを2分探索する。最大の比較回数は？`, ans:`${ans}回`, wrongs:[`${n(N)}回`, `${n(Math.ceil(N / 2))}回`, `${ans + 2}回`],
      steps:[`2のべき乗で ${n(N)} を超えない最大は 2^${ans - 1} ＝ ${n(2 ** (ans - 1))}`, `最大比較回数 ≒ log₂N ＋ 1 → ${ans - 1} ＋ 1 ＝ ${ans}回`]}; },
  cputime(){ const I = pick([2, 4, 5, 8, 10]) * 10 ** 6, cpi = pick([2, 4, 5]), f = pick([1, 2, 4]), ans = I * cpi / (f * 10 ** 9) * 1000;
    return {q:`命令数 ${n(I / 10 ** 6)}百万、1命令あたり平均 ${cpi}クロック（CPI）、クロック周波数 ${f}GHz。実行時間は何ミリ秒？`, ans:`${ans}ミリ秒`,
      wrongs:[`${I / (f * 10 ** 9) * 1000}ミリ秒`, `${I * cpi * f / 10 ** 9 * 1000}ミリ秒`, `${ans * 1000}ミリ秒`],
      steps:[`総クロック数 ＝ ${n(I)} × ${cpi} ＝ ${n(I * cpi)}`, `÷ ${f}×10⁹（1秒のクロック数）＝ ${ans / 1000}秒`, `＝ ${ans}ミリ秒`]}; },
  cp(){ const P = [[ri(2, 6), ri(2, 6)], [ri(2, 6), ri(2, 6), ri(1, 4)], [ri(3, 9)]]; const s = P.map(p => p.reduce((a, b) => a + b, 0)); if(new Set(s).size < 3) return G.cp();
    const ans = Math.max(...s), names = ["A→B", "C→D→E", "F"], all = P.flat().reduce((a, b) => a + b, 0);
    return {q:`3つの経路が同時に進み、全部終わると完了する。経路1：${P[0].join("日→")}日、経路2：${P[1].join("日→")}日、経路3：${P[2][0]}日。全体の最短日数は？`, ans:`${ans}日`,
      wrongs:[`${Math.min(...s)}日`, `${all}日`, `${s.sort((a, b) => b - a)[1]}日`], steps:[...s.map((v, i) => `経路${i + 1}（${names[i]}）：${v}日`), `いちばん長い経路（クリティカルパス）＝ ${ans}日`]}; },
  fp(){ const a = ri(3, 10), b = ri(2, 8), c = ri(1, 5), adj = pick([0.8, 0.9, 1.1, 1.2]), raw = a * 4 + b * 5 + c * 10, ans = Math.round(raw * adj * 10) / 10;
    return {q:`外部入力${a}個（重み4）、外部出力${b}個（重み5）、内部論理ファイル${c}個（重み10）。補正係数 ${adj}。ファンクションポイントは？`, ans:String(ans),
      wrongs:[String(raw), String(a + b + c), String(Math.round((a + b + c) * adj * 10) / 10)], steps:[`${a}×4 ＋ ${b}×5 ＋ ${c}×10 ＝ ${raw}`, `× 補正係数 ${adj} ＝ ${ans}`]}; },
  pl(){ const sales = pick([1000, 1200, 1500, 2000]), cogs = Math.round(sales * pick([.5, .6, .7])), sga = pick([100, 150, 200]), nonop = pick([-30, -20, 20, 40]), keijo = Math.random() < .5;
    const gross = sales - cogs, op = gross - sga, ans = keijo ? op + nonop : op;
    return {q:`売上高${n(sales)}万円、売上原価${n(cogs)}万円、販売費及び一般管理費${sga}万円、営業外損益${nonop > 0 ? "＋" : "−"}${Math.abs(nonop)}万円。${keijo ? "経常利益" : "営業利益"}は？`, ans:`${n(ans)}万円`,
      wrongs:[`${n(gross)}万円`, `${n(keijo ? op : op + nonop)}万円`, `${n(sales - sga)}万円`],
      steps:[`売上総利益 ＝ ${sales} − ${cogs} ＝ ${gross}`, `営業利益 ＝ ${gross} − ${sga} ＝ ${op}`, keijo ? `経常利益 ＝ ${op} ${nonop > 0 ? "＋" : "−"} ${Math.abs(nonop)} ＝ ${ans}` : "営業外損益はまだ入れない"]}; },
  logic(){ const a = ri(1, 255), b = ri(1, 255), op = pick(["AND", "OR", "XOR"]), f = {AND:(x, y) => x & y, OR:(x, y) => x | y, XOR:(x, y) => x ^ y}, ans = b8(f[op](a, b));
    return {q:`8ビットの ${b8(a)} と ${b8(b)} の ${op} は？`, ans, wrongs:["AND", "OR", "XOR"].filter(o => o !== op).map(o => b8(f[o](a, b))).concat([b8(~f[op](a, b))]),
      steps:[`${op}：${op === "AND" ? "両方1なら1" : op === "OR" ? "どちらか1なら1" : "違えば1"}`, "1けたずつ縦に比べる", `→ ${ans}`]}; },
  variance(){ const m = ri(3, 8), d = pick([[1, 1, 3, 3], [2, 2, 2, 2], [1, 3, 3, 1], [0, 2, 2, 4].map(x => x - 2), [4, 0, 0, 4]]); const sg = [1, -1, 1, -1];
    const xs = d.map((v, i) => m + sg[i] * v); const mean = xs.reduce((a, b) => a + b, 0) / 4; const vv = xs.reduce((a, x) => a + (x - mean) ** 2, 0) / 4;
    if(!Number.isInteger(mean) || !Number.isInteger(vv) || xs.some(x => x < 0)) return G.variance();
    return {q:`データ ${xs.join("、")} の分散は？`, ans:String(vv), wrongs:[String(Math.round(Math.sqrt(vv) * 100) / 100), String(xs.reduce((a, x) => a + Math.abs(x - mean), 0) / 4), String(vv * 4)],
      steps:[`平均 ＝ ${xs.join("＋")} ÷ 4 ＝ ${mean}`, `差の2乗：${xs.map(x => (x - mean) ** 2).join("、")}`, `平均すると ${vv}（標準偏差は √${vv}）`]}; },
  bitaddr(){ const k = ri(10, 20), w = pick([1, 2, 4]), bytes = 2 ** k * w, kb = bytes / 1024;
    return {q:`アドレスが${k}ビット、1番地に${w}バイトを記憶する。記憶できる容量は何Kバイト？（1Kバイト＝1,024バイト）`, ans:`${n(kb)}Kバイト`,
      wrongs:[`${n(kb / w)}Kバイト`, `${n(k * w)}Kバイト`, `${n(kb * 8)}Kバイト`], steps:[`番地の数 ＝ 2^${k} ＝ ${n(2 ** k)}`, `× ${w}バイト ＝ ${n(bytes)}バイト`, `÷ 1,024 ＝ ${n(kb)}Kバイト`]}; },
  netaddr(){ const p = ri(25, 29), sz = 2 ** (32 - p), x = ri(1, 254), net = Math.floor(x / sz) * sz, third = ri(0, 255);
    return {q:`IPアドレス 192.168.${third}.${x}、プレフィックス /${p} のネットワークアドレスは？`, ans:`192.168.${third}.${net}`,
      wrongs:[`192.168.${third}.0`, `192.168.${third}.${net + sz - 1}`, `192.168.${third}.${(net + sz) % 256}`, `192.168.${third}.${x}`, `192.168.${third}.${net + 1}`, `192.168.${third}.${(net + 2 * sz) % 256}`],
      steps:[`/${p} → 最後の数の下位${32 - p}ビットがホスト部 → ブロックの大きさ 2^${32 - p} ＝ ${sz}`, `${x} を ${sz} の倍数に切り捨て → ${net}`, `ホスト部を0にしたアドレス ＝ 192.168.${third}.${net}`]}; },
  dbsize(){ const len = pick([100, 200, 250, 500]), rows = pick([10, 20, 40, 50]) * 10000, eff = pick([0.5, 0.8]), mb = len * rows / eff / 10 ** 6;
    return {q:`1行${len}バイトの表に${n(rows)}行を格納する。格納効率は${eff * 100}%。必要な容量は何Mバイト？（1M＝10⁶）`, ans:`${mb}Mバイト`,
      wrongs:[`${len * rows / 10 ** 6}Mバイト`, `${Math.round(len * rows * eff / 10 ** 4) / 100}Mバイト`, `${mb * 8}Mバイト`],
      steps:[`${len} × ${n(rows)} ＝ ${n(len * rows)}バイト`, `÷ ${eff}（使えるのは${eff * 100}%だけ）＝ ${n(len * rows / eff)}バイト`, `＝ ${mb}Mバイト`]}; },
};
Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
})();
/* 問題演習の計算問題で使うのに、総まとめになかった公式（第3弾）＋キーワードの補い */
(function(){
if(typeof FORMULAS_REF === "undefined") return;
const ADD = [
  {id:"median", cat:"basic", lv:"make", name:"代表値（平均・中央値・最頻値）",
    expr:"平均 ＝ 合計 ÷ 個数　／　中央値 ＝ 小さい順に並べた真ん中（偶数個なら真ん中2つの平均）　／　最頻値 ＝ いちばん多く出る値",
    when:"「データ 3, 5, 5, 7, 20 の中央値は」のように、どの代表値かを選んで求める問題。",
    why:"平均は飛び抜けた値（20など）に引っぱられる。中央値は順番だけで決まるので、外れ値に強い。",
    ex:{q:"3, 5, 5, 7, 20 の平均・中央値・最頻値は？", steps:["平均 40÷5＝8","並べて真ん中（3番目）＝5","いちばん多い 5"], a:"平均8、中央値5、最頻値5"},
    trap:"並べ替えずに真ん中を取る。偶数個のときは真ん中2つの平均にする。", kw:["中央値","最頻値","平均値"]},
  {id:"recur", cat:"basic", lv:"make", name:"再帰関数の値",
    expr:"f(n) を、f(n−1) → f(n−2) → … と止まる所（f(1) など）まで下りてから、上に戻りながら計算する",
    when:"「f(n) ＝ n × f(n − 1)、f(1) ＝ 1 のとき f(4) は」。",
    why:"再帰は自分を呼び出すので、まず一番下の決まった値まで下り、そこから順に組み立てる。",
    ex:{q:"f(n)＝n×f(n−1)、f(1)＝1。f(4) は？", steps:["f(1)＝1","f(2)＝2×1＝2","f(3)＝3×2＝6","f(4)＝4×6＝24"], a:"24"},
    trap:"止まる条件（f(1)＝1）を使わずに計算しようとする。下から順に書き出すと間違えにくい。", kw:["f(n","f(n −","再帰"]},
  {id:"lpmat", cat:"st", lv:"make", name:"材料に限りがあるときの最大利益（線形計画）",
    expr:"材料ごとに「使う量 ≦ ある量」の式を作る → 式の交わる点（角）を全部試し、利益が最大のものを選ぶ",
    when:"「製品XとYを作る。材料Aは8kg、Bは7kgまで。利益が最大になるのは」。",
    why:"利益が最大になる組合せは、材料を使い切る境目の角のどこかにある。角は数個なので全部計算すればよい。",
    ex:{q:"X（利益3）はA2・B1、Y（利益2）はA1・B2。A≦8、B≦7。", steps:["角：(0,0)、(4,0)、(0,3.5)、2x＋y＝8 と x＋2y＝7 の交点 (3,2)","利益：0、12、7、3×3＋2×2＝13"], a:"X3個・Y2個で13"},
    trap:"利益が大きいXだけを作ってしまう。交点を求め忘れる。", kw:["材料","kg"]},
  {id:"mrp", cat:"st", lv:"make", name:"部品展開（必要な部品の数）",
    expr:"製品の数 × 1個あたりの使用数 を、部品の部品まで下へかけていき、同じ部品は足す → 在庫を引く",
    when:"「製品Aは部品B2個とC2個、Bは部品C1個とD1個でできる。Aを5個作るとき、Cは何個必要か」。",
    why:"部品が別の部品の中にも入っていることがある。木の形に書き出して、通り道ごとにかけ算して足す。",
    ex:{q:"A＝B×2＋C×2、B＝C×1＋D×1。Aを5個、Cの在庫4個。", steps:["直接のC：5×2＝10","Bの中のC：5×2×1＝10","合計20 − 在庫4"], a:"16個"},
    trap:"部品の中に入っている分（Bの中のC）を数え忘れる。", kw:["部品"]},
  {id:"sqlagg", cat:"basic", lv:"make", name:"SQLの集計関数とNULL",
    expr:"COUNT(*) ＝ 行の数　／　COUNT(列) ＝ その列がNULLでない行の数　／　SUM・AVG・MAX・MIN は NULL を無視する",
    when:"「列XがNULLの行がある表で、SELECT COUNT(X) の結果は」「平均より大きい行を選ぶ」。",
    why:"NULL は「値がない」なので、数える対象にも平均の材料にもならない。",
    ex:{q:"5行の表で、XがNULLの行が2行。COUNT(*) と COUNT(X) は？", steps:["COUNT(*)：全部の行 5","COUNT(X)：NULLでない行 5 − 2"], a:"5 と 3"},
    trap:"COUNT(X) も行数と同じだと思う。AVG は NULL の行を分母に入れない。", kw:["COUNT(","AVG(","平均より","NULL"]},
  {id:"fixedpt", cat:"basic", lv:"make", name:"くり返しても変わらない値（不動点）",
    expr:"x ← f(x) をくり返して値が変わらなくなった → そのとき f(y) ＝ y が成り立つ",
    when:"「②〜⑤を十分にくり返した後、表示される y の値に変化がなくなった。成り立つ式は」。",
    why:"変わらないということは、f に入れた値と出てきた値が同じ。だから f(y) ＝ y。",
    ex:{q:"x←a、y←f(x)、x←y をくり返して y が変わらなくなった。", steps:["次の回も y ＝ f(y) が出る","変わらない → f(y) ＝ y"], a:"f(y) ＝ y"},
    trap:"最初の値 a を使った f(a) ＝ y を選んでしまう（1回目だけの関係）。", kw:["十分に","変化がなく","変わらなくな"]},
];
ADD.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const MORE = {cp:["所要日数","最早開始","全体の最短"], pert:["楽観値","悲観値"], nbit:["少なくとも何ビット"], comb:["ちょうど"], setcount:["の倍数"], subnets:["まとめた"], lpmax:["最大の利益"]};
FORMULAS_REF.forEach(f => { if(MORE[f.id]){ f.kw = [...new Set([...(f.kw || []), ...MORE[f.id]])]; if(typeof FORMULA_KW !== "undefined") FORMULA_KW[f.id] = f.kw; } });
if(typeof FORMULA_GEN === "undefined") return;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  median(){ const xs = Array.from({length:pick([5, 7])}, () => ri(1, 15)); xs[ri(0, xs.length - 1)] = ri(30, 60); const s = [...xs].sort((a, b) => a - b), med = s[(s.length - 1) / 2];
    const mean = Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 10) / 10;
    return {q:`データ ${xs.join(", ")} の中央値は？`, ans:String(med), wrongs:[String(xs[(xs.length - 1) / 2]), String(mean), String(s[(s.length - 1) / 2 + 1])],
      steps:[`小さい順に並べる：${s.join(", ")}`, `${s.length}個の真ん中は ${(s.length + 1) / 2}番目 → ${med}`, `平均は ${mean}（大きな値に引っぱられる）`]}; },
  recur(){ const t = pick(["fact", "sum", "fib"]), k = ri(4, 6); let v = [], steps = [];
    if(t === "fact"){ v[1] = 1; for(let i = 2; i <= k; i++) v[i] = i * v[i - 1]; steps = [`f(1)＝1`, ...[...Array(k - 1)].map((_, j) => `f(${j + 2})＝${j + 2}×${v[j + 1]}＝${v[j + 2]}`)];
      return {q:`f(n) ＝ n × f(n − 1)、f(1) ＝ 1 のとき、f(${k}) は？`, ans:String(v[k]), wrongs:[String(v[k - 1]), String(k * (k + 1) / 2), String(k * k)], steps}; }
    if(t === "sum"){ v[1] = 1; for(let i = 2; i <= k; i++) v[i] = i + v[i - 1]; steps = [`f(1)＝1`, ...[...Array(k - 1)].map((_, j) => `f(${j + 2})＝${j + 2}＋${v[j + 1]}＝${v[j + 2]}`)];
      return {q:`f(n) ＝ n ＋ f(n − 1)、f(1) ＝ 1 のとき、f(${k}) は？`, ans:String(v[k]), wrongs:[String(v[k - 1]), String([...Array(k)].reduce((a, _, i) => a * (i + 1), 1)), String(k * 2)], steps}; }
    v[1] = 1; v[2] = 1; for(let i = 3; i <= k + 1; i++) v[i] = v[i - 1] + v[i - 2]; const kk = k + 1;
    return {q:`f(n) ＝ f(n − 1) ＋ f(n − 2)、f(1) ＝ f(2) ＝ 1 のとき、f(${kk}) は？`, ans:String(v[kk]), wrongs:[String(v[kk - 1]), String(v[kk] + 1), String(kk * 2)],
      steps:["f(1)＝1、f(2)＝1", ...[...Array(kk - 2)].map((_, j) => `f(${j + 3})＝${v[j + 2]}＋${v[j + 1]}＝${v[j + 3]}`)]}; },
  lpmat(){ for(let t = 0; t < 60; t++){ const px = ri(2, 5), py = ri(1, 4), a1 = ri(1, 3), b1 = ri(1, 3), a2 = ri(1, 3), b2 = ri(1, 3), A = ri(6, 14), B = ri(6, 14);
      const det = a1 * b2 - b1 * a2; if(!det || px === py) continue; const x = (A * b2 - b1 * B) / det, y = (a1 * B - A * a2) / det; if(!(x > 0 && y > 0 && Number.isInteger(x) && Number.isInteger(y))) continue;
      const xo = Math.min(Math.floor(A / a1), Math.floor(B / a2)), yo = Math.min(Math.floor(A / b1), Math.floor(B / b2));
      const best = Math.max(px * x + py * y, px * xo, py * yo); if(best !== px * x + py * y || px * xo === best || py * yo === best) continue;
      return {q:`製品X（利益${px}万円）は材料Aを${a1}kg・Bを${a2}kg、製品Y（利益${py}万円）はAを${b1}kg・Bを${b2}kg使う。材料Aは${A}kg、Bは${B}kgまで。利益の最大は何万円？`, ans:`${best}万円`,
        wrongs:[`${px * xo}万円`, `${py * yo}万円`, `${px * x + py * y - Math.min(px, py)}万円`],
        steps:[`Xだけ：${xo}個 → ${px * xo}万円`, `Yだけ：${yo}個 → ${py * yo}万円`, `交点：${a1}x＋${b1}y＝${A} と ${a2}x＋${b2}y＝${B} → x＝${x}、y＝${y}`, `${px}×${x}＋${py}×${y}＝${best}万円が最大`]}; }
    return G.median(); },
  mrp(){ const nA = ri(2, 6), bInA = ri(1, 3), cInA = ri(1, 3), cInB = ri(1, 3), st = ri(0, 8), need = nA * cInA + nA * bInA * cInB, ans = Math.max(0, need - st);
    return {q:`製品Aは部品B ${bInA}個と部品C ${cInA}個、部品Bは部品C ${cInB}個と部品D 1個でできる。Aを${nA}個作る。部品Cの在庫が${st}個なら、追加で必要なCは何個？`, ans:`${ans}個`,
      wrongs:[`${Math.max(0, nA * cInA - st)}個`, `${need}個`, `${Math.max(0, nA * (cInA + cInB) - st)}個`],
      steps:[`Aに直接使うC：${nA}×${cInA}＝${nA * cInA}`, `Bの中のC：${nA}×${bInA}×${cInB}＝${nA * bInA * cInB}`, `合計${need} − 在庫${st} ＝ ${ans}個`]}; },
  sqlagg(){ const rows = ri(5, 9), nul = ri(1, 3), f = pick(["COUNT(*)", "COUNT(X)"]), ans = f === "COUNT(*)" ? rows : rows - nul;
    return {q:`${rows}行ある表で、列Xが NULL の行が${nul}行ある。SELECT ${f} FROM 表 の結果は？`, ans:String(ans), wrongs:[String(f === "COUNT(*)" ? rows - nul : rows), String(nul), String(rows + nul)],
      steps:["COUNT(*) は行の数をそのまま数える", "COUNT(列) は、その列が NULL でない行だけを数える", `→ ${ans}`]}; },
  fixedpt(){ const fs = [["x ÷ 2 ＋ 3", 6], ["x ÷ 3 ＋ 4", 6], ["x ÷ 2 ＋ 5", 10], ["x ÷ 4 ＋ 6", 8]]; const [e, fp] = pick(fs), a = pick([0, 2, 20, 30]);
    return {q:`x ← ${a} から始め、「y ← ${e.replace(/x/g, "x")}、y を表示、x ← y」を十分にくり返すと、表示される y はある値に近づいて変わらなくなる。その値は？`, ans:String(fp),
      wrongs:[String(a), String(fp * 2), String(fp / 2 + 1)], steps:["変わらなくなった値 y は、入れても同じ値が出る：y ＝ f(y)", `y ＝ ${e.replace(/x/g, "y")} を解く`, `→ y ＝ ${fp}`]}; },
};
Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG === "undefined") return;
const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" fill-opacity="${op}"/>`;
const L = (x1, y1, x2, y2, c = "currentColor") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/>`;
const B = (x, y, w, h, c, s, fs = 12) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
const F = {
  median: svg(100, [3, 5, 5, 7, 20].map((v, i) => B(30 + i * 54, 14, 44, 30, i === 2 ? C.r : C.b, v, 14)).join("") + T(138, 62, "↑ 真ん中（3番目）＝ 中央値 5", {fs:11, c:C.r, a:"start"}) + T(160, 88, "平均は 40÷5 ＝ 8（20に引っぱられる）", {fs:11}), "中央値"),
  recur: svg(112, ["f(4)＝4×f(3)", "f(3)＝3×f(2)", "f(2)＝2×f(1)", "f(1)＝1"].map((s, i) => B(20 + i * 18, 6 + i * 24, 140, 20, i === 3 ? C.r : C.b, s, 11)).join("") + ["24", "6", "2", "1"].map((s, i) => T(250, 21 + i * 24, "→ " + s, {fs:12, c:C.g})).join("") + T(290, 106, "下りてから上に戻る", {fs:10, a:"end"}), "再帰"),
  lpmat: svg(120, L(30, 106, 300, 106) + L(30, 106, 30, 6) + L(30, 30, 190, 106, C.b) + L(30, 64, 300, 106, C.o) + `<polygon points="30,106 30,64 130,78 190,106" fill="${C.g}" fill-opacity=".25"/>` + `<circle cx="130" cy="78" r="5" fill="${C.r}"/>` + T(140, 72, "交点が最大のことが多い", {fs:10, c:C.r, a:"start"}) + T(196, 26, "材料Aの線", {fs:10, c:C.b}) + T(260, 92, "材料Bの線", {fs:10, c:C.o}), "線形計画"),
  mrp: svg(110, B(130, 6, 60, 24, C.b, "A ×5") + L(160, 30, 90, 46) + L(160, 30, 230, 46) + B(60, 46, 60, 24, C.t, "B ×2") + B(200, 46, 60, 24, C.r, "C ×2") + L(90, 70, 60, 84) + L(90, 70, 120, 84) + B(30, 84, 60, 22, C.r, "C ×1", 11) + B(100, 84, 50, 22, C.gray, "D", 11) + T(250, 98, "C ＝ 5×2 ＋ 5×2×1", {fs:11, c:C.r}), "部品展開"),
  sqlagg: svg(110, ["10", "NULL", "30", "NULL", "50"].map((v, i) => B(30, 6 + i * 19, 80, 17, v === "NULL" ? C.gray : C.b, v, 11)).join("") + T(220, 30, "COUNT(*) ＝ 5", {fs:12}) + T(220, 54, "COUNT(X) ＝ 3", {fs:12, c:C.r}) + T(220, 78, "AVG(X) ＝ 90÷3 ＝ 30", {fs:12}) + T(220, 100, "NULLは数えない", {fs:10}), "集計関数とNULL"),
  fixedpt: svg(110, L(30, 100, 300, 100) + L(30, 100, 30, 6) + L(30, 100, 130, 0, C.gray) + L(30, 70, 300, 30, C.b) + `<circle cx="65" cy="65" r="5" fill="${C.r}"/>` + T(150, 30, "y＝x と y＝f(x) の交点", {fs:10, c:C.r, a:"start"}) + T(160, 92, "くり返すと交点（f(y)＝y）に近づく", {fs:10}), "不動点"),
};
Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
})();
/* 第4弾：さらに追加した計算テーマ（16種） */
(function(){
if(typeof FORMULAS_REF === "undefined") return;
const ADD = [
  {id:"pipeline", cat:"hw", lv:"make", name:"パイプラインの処理時間", expr:"全体の時間 ＝（段数 ＋ 命令数 − 1）× 1段の時間",
    when:"「5段のパイプラインで10命令を実行する。1段2ナノ秒のとき、全体の時間は」。", why:"1つ目の命令が全段を通るのに段数ぶん、その後は1段の時間ごとに1命令ずつ完了していく。",
    ex:{q:"5段、10命令、1段2ナノ秒", steps:["1つ目が終わるまで 5段","残り9命令は1段ずつ → 5＋9＝14段分","14 × 2"], a:"28ナノ秒"}, trap:"段数×命令数（パイプラインなし）で計算してしまう。", kw:["パイプライン","ステージ"]},
  {id:"cachehit", cat:"hw", lv:"make", name:"実効アクセス時間からヒット率を求める", expr:"実効 ＝ h × キャッシュ ＋ (1−h) × 主記憶 → h ＝ (主記憶 − 実効) ÷ (主記憶 − キャッシュ)",
    when:"「実効アクセス時間を○ナノ秒以下にするには、ヒット率をいくら以上にすればよいか」。", why:"いつもの式に h を残したまま数字を入れ、h について解くだけ。",
    ex:{q:"キャッシュ10、主記憶60、実効15ナノ秒", steps:["15 ＝ 10h ＋ 60(1−h)","15 ＝ 60 − 50h","h ＝ 45 ÷ 50"], a:"0.9"}, trap:"移項の符号を間違える。答えが0〜1に入っているか確かめる。", kw:["ヒット率をいくら","以上にする","実効アクセス時間を"]},
  {id:"amdahl", cat:"sys", lv:"make", name:"並列化の効果（アムダールの法則）", expr:"速度向上比 ＝ 1 ÷ {(1 − p) ＋ p ÷ n}　（p：並列にできる割合、n：プロセッサ数）",
    when:"「処理の80%を並列化できる。プロセッサを4台にすると何倍速くなるか」。", why:"並列にできない部分は台数を増やしても速くならないので、そこが足を引っぱる。",
    ex:{q:"p＝0.8、n＝4", steps:["並列にできない分 0.2","並列分 0.8 ÷ 4 ＝ 0.2","1 ÷ (0.2 ＋ 0.2)"], a:"2.5倍"}, trap:"単純に台数倍（4倍）と考える。", kw:["並列化","プロセッサ数","速度向上"]},
  {id:"vaddr", cat:"hw", lv:"make", name:"仮想アドレス → ページ番号と位置", expr:"ページ番号 ＝ アドレス ÷ ページサイズ（切り捨て）　／　ページ内の位置 ＝ アドレス mod ページサイズ",
    when:"「ページサイズ1,024バイト。仮想アドレス3,000はどのページの何番目か」。", why:"アドレスをページの大きさで区切ると、何番目の箱の、箱の中のどこかがわかる（番号は0から）。",
    ex:{q:"ページ1,024バイト、アドレス3,000", steps:["3000 ÷ 1024 ＝ 2 余り 952"], a:"ページ2、位置952"}, trap:"ページ番号を1から数えてしまう。", kw:["ページサイズ","仮想アドレス","ページ番号"]},
  {id:"treenodes", cat:"basic", lv:"make", name:"完全2分木の節の数", expr:"高さ（段数）h の完全2分木：節の数 ＝ 2ʰ − 1、いちばん下の葉の数 ＝ 2ʰ⁻¹",
    when:"「4段の完全2分木の節の数は」「節が N 個の2分木の高さは最低いくつ」。", why:"1段下がるごとに節は2倍になる。1＋2＋4＋…＋2ʰ⁻¹ ＝ 2ʰ − 1（等比数列の和）。",
    ex:{q:"4段の完全2分木", steps:["1＋2＋4＋8"], a:"15個（葉は8個）"}, trap:"2ʰ と 2ʰ − 1 を間違える。段を0から数えるか1から数えるか確認。", kw:["完全2分木","2分木の節","葉の数"]},
  {id:"sortcmp", cat:"basic", lv:"make", name:"整列（ソート）の比較回数", expr:"バブルソート・選択ソート：n(n−1) ÷ 2 回　／　計算量 O(n²)",
    when:"「n個のデータを選択ソートで並べるときの比較回数」。", why:"1周目 n−1回、2周目 n−2回、…と1回ずつ減るので、等差数列の和になる。",
    ex:{q:"10個を選択ソート", steps:["9＋8＋…＋1","10 × 9 ÷ 2"], a:"45回"}, trap:"n² や n(n＋1)÷2 にしてしまう。", kw:["比較回数","バブルソート","選択ソート"]},
  {id:"hamdist", cat:"basic", lv:"make", name:"ハミング距離", expr:"2つのビット列で、値が違う桁の数（XOR して 1 の数を数える）",
    when:"「10110 と 11100 のハミング距離は」「誤り訂正符号の最小距離」。", why:"何ビット書き換えれば同じになるかの数。誤りの検出・訂正の強さを表す。",
    ex:{q:"10110 と 11100", steps:["XOR → 01010","1の数を数える"], a:"2"}, trap:"1の数そのもの（片方だけ）を数える。", kw:["ハミング距離","ハミング符号"]},
  {id:"checkdigit", cat:"basic", lv:"make", name:"チェックディジット", expr:"各桁 × 重み を合計 → 決められた数で割った余り（など）を最後の桁に付ける",
    when:"「重み 4,3,2,1 を掛けて合計し、10で割った余りをチェックディジットとする。1234 のチェックディジットは」。", why:"入力ミス（1桁の打ち間違い・隣どうしの入れ替え）を、計算し直すだけで見つけられる。",
    ex:{q:"1234、重み 4,3,2,1、10で割った余り", steps:["1×4＋2×3＋3×2＋4×1 ＝ 20","20 mod 10"], a:"0"}, trap:"重みを掛ける順番（左から・右から）を問題文どおりにしない。", kw:["チェックディジット","チェック数字","重み"]},
  {id:"textsize", cat:"basic", lv:"make", name:"文字データの容量", expr:"容量 ＝ 1文字のバイト数 × 文字数 ×（ページ数など）",
    when:"「1文字2バイトで、1ページ40字×30行の文書100ページの容量は」。", why:"文字コードで1文字の大きさが決まる（英数字1バイト、全角2バイト、UTF-8の日本語は3バイトが多い）。",
    ex:{q:"2バイト、40字×30行、100ページ", steps:["1ページ 1,200字 × 2 ＝ 2,400バイト","× 100"], a:"240,000バイト（240kバイト）"}, trap:"1文字のバイト数を掛け忘れる。kは1,000か1,024か問題文で確認。", kw:["1文字","文字コード","全角"]},
  {id:"dpi", cat:"basic", lv:"make", name:"スキャン画像の容量（解像度 dpi）", expr:"画素数 ＝（横インチ × dpi）×（縦インチ × dpi）　／　容量 ＝ 画素数 × 1画素のバイト数",
    when:"「4×6インチの写真を300dpi・24ビットカラーで読み取ったときの容量」。", why:"dpi は1インチあたりの点の数。縦と横の両方に効くので、解像度を2倍にすると容量は4倍。",
    ex:{q:"4×6インチ、300dpi、24ビット（3バイト）", steps:["1,200 × 1,800 ＝ 216万画素","× 3バイト"], a:"648万バイト（約6.5Mバイト）"}, trap:"dpi を片方の辺にしか掛けない。24ビット＝3バイトの変換を忘れる。", kw:["dpi","解像度","インチ"]},
  {id:"streams", cat:"nw", lv:"make", name:"動画配信に必要な回線速度", expr:"必要な回線速度 ＝ 1本のビットレート × 同時に見る人数 ÷ 伝送効率",
    when:"「4Mビット/秒の動画を同時に50人が見る。伝送効率80%のとき必要な回線速度は」。", why:"同時に流れる分は足し算。効率が悪いぶん、回線には余裕を持たせる。",
    ex:{q:"4Mビット/秒 × 50人、効率80%", steps:["4 × 50 ＝ 200Mビット/秒","÷ 0.8"], a:"250Mビット/秒"}, trap:"効率を掛けてしまう（必要量が減る向きになる）。", kw:["同時に","ビットレート","配信"]},
  {id:"bcast", cat:"nw", lv:"make", name:"ブロードキャストアドレス", expr:"ブロードキャストアドレス ＝ ネットワークアドレス ＋ ブロックの大きさ − 1（ホスト部を全部1にする）",
    when:"「192.168.1.70/26 のブロードキャストアドレスは」。", why:"ホスト部が全部0ならネットワーク、全部1ならブロードキャスト。その間がホストに使える。",
    ex:{q:"192.168.1.70/26", steps:["ブロックは 2⁶ ＝ 64","70 → 64〜127 の区画","最後 127"], a:"192.168.1.127"}, trap:"いつも .255 と答える。ネットワークアドレス（64）と取り違える。", kw:["ブロードキャストアドレス"]},
  {id:"supernet", cat:"nw", lv:"make", name:"経路の集約（スーパネット）", expr:"/24 を 2ᵏ 個まとめる → /(24 − k)　／　/p は /24 を 2^(24−p) 個まとめたもの",
    when:"「192.168.0.0/24〜192.168.3.0/24 の4つをまとめたアドレスは」「/22 は /24 いくつ分か」。", why:"プレフィックスを1短くするごとに、まとめられる数が2倍になる。",
    ex:{q:"/24 を4つまとめる", steps:["4 ＝ 2²","24 − 2"], a:"/22"}, trap:"24 ＋ 2 と足してしまう（まとめると短くなる）。", kw:["集約","まとめた","スーパネット"]},
  {id:"maximin", cat:"st", lv:"make", name:"マクシミン原理・マクシマックス原理", expr:"マクシミン：各案の「最悪の結果」を比べ、いちばん良い案　／　マクシマックス：各案の「最良の結果」を比べ、いちばん良い案",
    when:"「需要の予測ができないとき、マクシミン原理で選ぶ案は」。", why:"マクシミンは慎重派（最悪でもましな案）、マクシマックスは楽観派（うまくいけば最大の案）。",
    ex:{q:"案A 最悪10・最良50、案B 最悪30・最良40", steps:["最悪どうし：10 と 30 → B","最良どうし：50 と 40 → A"], a:"マクシミンならB、マクシマックスならA"}, trap:"マクシミンで「最良の中の最小」を選んでしまう。", kw:["マクシミン","マクシマックス","ミニマックス"]},
  {id:"turnover", cat:"st", lv:"make", name:"回転率（総資本回転率・在庫回転率）", expr:"総資本回転率 ＝ 売上高 ÷ 総資本（回）　／　在庫回転率 ＝ 売上原価 ÷ 平均在庫（回）",
    when:"「売上高1,200万円、総資本400万円のとき総資本回転率は」。", why:"1年で、元手（在庫）を何回分使い回して売り上げたか。大きいほど効率がよい。",
    ex:{q:"売上高1,200万円、総資本400万円", steps:["1,200 ÷ 400"], a:"3回"}, trap:"分子と分母を逆にする。", kw:["回転率","回転期間"]},
  {id:"expsmooth", cat:"st", lv:"make", name:"指数平滑法（需要予測）", expr:"次の予測 ＝ 今の予測 ＋ α ×（実績 − 今の予測）　（α：平滑化係数 0〜1）",
    when:"「前期の予測100、実績120、α＝0.4 のとき今期の予測は」。", why:"予測が外れた分の一部（α）だけを次の予測に反映して、少しずつ実績に近づける。",
    ex:{q:"予測100、実績120、α＝0.4", steps:["外れ 120 − 100 ＝ 20","20 × 0.4 ＝ 8","100 ＋ 8"], a:"108"}, trap:"実績 × α だけにしてしまう。", kw:["指数平滑","平滑化係数","需要予測"]},
];
ADD.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
if(typeof FORMULA_GEN === "undefined") return;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const n = x => Number(x).toLocaleString("ja-JP"), r2 = x => Math.round(x * 100) / 100, b = (v, k) => v.toString(2).padStart(k, "0");
const G = {
  pipeline(){ const k = ri(3, 6), m = ri(5, 20), t = pick([1, 2, 5, 10]), ans = (k + m - 1) * t;
    return {q:`${k}段のパイプラインで${m}個の命令を実行する。1段の処理時間は${t}ナノ秒。全体の処理時間は？（乱れはないものとする）`, ans:`${ans}ナノ秒`, wrongs:[`${k * m * t}ナノ秒`, `${m * t}ナノ秒`, `${(k + m) * t}ナノ秒`],
      steps:[`1つ目の命令が終わるまで：${k}段`, `残り${m - 1}命令は1段ごとに1つ完了：${k}＋${m - 1}＝${k + m - 1}段分`, `${k + m - 1} × ${t} ＝ ${ans}ナノ秒`]}; },
  cachehit(){ const c = pick([5, 10, 20]), m = pick([50, 60, 100, 110]), h = pick([0.8, 0.9, 0.95]), e = r2(h * c + (1 - h) * m);
    return {q:`キャッシュのアクセス時間${c}ナノ秒、主記憶${m}ナノ秒。実効アクセス時間を${e}ナノ秒にするには、ヒット率をいくらにすればよいか。`, ans:String(h), wrongs:[String(r2(1 - h)), String(r2(e / m)), String(r2((e - c) / (m - c)))],
      steps:[`${e} ＝ ${c}h ＋ ${m}(1 − h)`, `${e} ＝ ${m} − ${m - c}h`, `h ＝ (${m} − ${e}) ÷ ${m - c} ＝ ${h}`]}; },
  amdahl(){ const p = pick([0.5, 0.6, 0.75, 0.8, 0.9]), nn = pick([2, 4, 5, 10]), s = r2(1 / ((1 - p) + p / nn));
    return {q:`処理の${p * 100}%を並列化できる。プロセッサを${nn}台にすると、1台のときの何倍速くなるか（小数第3位を四捨五入）。`, ans:`${s}倍`, wrongs:[`${nn}倍`, `${r2(nn * p)}倍`, `${r2(1 / (1 - p))}倍`],
      steps:[`並列にできない分：1 − ${p} ＝ ${r2(1 - p)}`, `並列にできる分：${p} ÷ ${nn} ＝ ${r2(p / nn)}`, `1 ÷ (${r2(1 - p)} ＋ ${r2(p / nn)}) ＝ ${s}倍`]}; },
  vaddr(){ const P = pick([512, 1024, 2048, 4096]), pg = ri(1, 7), off = ri(1, P - 1), A = pg * P + off, w = (x, y) => `ページ${x}、位置${y}`;
    return {q:`ページサイズ${n(P)}バイトの仮想記憶で、仮想アドレス${n(A)}は、何番目のページの何バイト目か（どちらも0から数える）。`, ans:w(pg, off), wrongs:[w(pg + 1, off), w(off % 10, pg), w(pg, P - off)],
      steps:[`${n(A)} ÷ ${n(P)} ＝ ${pg} 余り ${off}`, `商がページ番号、余りがページ内の位置`]}; },
  treenodes(){ const h = ri(3, 7), leaf = Math.random() < .4, ans = leaf ? 2 ** (h - 1) : 2 ** h - 1;
    return {q:`${h}段（根を1段目とする）の完全2分木の${leaf ? "葉（いちばん下の節）" : "節"}の数は？`, ans:`${ans}個`, wrongs:[`${2 ** h}個`, `${leaf ? 2 ** h - 1 : 2 ** (h - 1)}個`, `${h * 2}個`],
      steps:[`段ごとの節：${[...Array(h)].map((_, i) => 2 ** i).join("、")}`, leaf ? `いちばん下は 2^${h - 1} ＝ ${ans}` : `合計 ＝ 2^${h} − 1 ＝ ${ans}`]}; },
  sortcmp(){ const k = ri(5, 30), ans = k * (k - 1) / 2;
    return {q:`${k}個のデータを選択ソートで並べ替えるとき、比較の回数は？`, ans:`${ans}回`, wrongs:[`${k * k}回`, `${k * (k + 1) / 2}回`, `${k - 1}回`],
      steps:[`1周目 ${k - 1}回、2周目 ${k - 2}回、…、最後 1回`, `${k} × ${k - 1} ÷ 2 ＝ ${ans}回`]}; },
  hamdist(){ const L = 8, a = ri(1, 255), x = ri(1, 255), c = b(a ^ x, L).split("").filter(d => d === "1").length; if(!c) return G.hamdist();
    return {q:`ビット列 ${b(a, L)} と ${b(x, L)} のハミング距離は？`, ans:String(c), wrongs:[String(L - c), String(b(a, L).split("").filter(d => d === "1").length), String(c + 1)],
      steps:[`XOR：${b(a ^ x, L)}`, `1の数を数える → ${c}`]}; },
  checkdigit(){ const d = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9)], w = pick([[4, 3, 2, 1], [1, 2, 3, 4], [3, 1, 3, 1]]), m = pick([10, 11]);
    const s = d.reduce((a, v, i) => a + v * w[i], 0), ans = s % m; if(ans === 10) return G.checkdigit();
    return {q:`4桁の数 ${d.join("")} の各桁に、左から重み ${w.join(", ")} を掛けて合計し、${m}で割った余りをチェックディジットとする。チェックディジットは？`, ans:String(ans),
      wrongs:[String(d.reduce((a, v) => a + v, 0) % m), String(s % (m === 10 ? 11 : 10) % 10), String(d.reduce((a, v, i) => a + v * w[3 - i], 0) % m)],
      steps:[`${d.map((v, i) => `${v}×${w[i]}`).join(" ＋ ")} ＝ ${s}`, `${s} ÷ ${m} の余り ＝ ${ans}`]}; },
  textsize(){ const bpc = pick([1, 2, 3]), c = pick([30, 40, 50]), r = pick([20, 25, 30, 40]), p = pick([10, 50, 100, 200]), ans = bpc * c * r * p;
    return {q:`1文字${bpc}バイトの文字コードで、1ページ${c}字×${r}行の文書を${p}ページ保存する。容量は何kバイトか（1k＝1,000）。`, ans:`${n(ans / 1000)}kバイト`, wrongs:[`${n(c * r * p / 1000)}kバイト`, `${n(ans * 8 / 1000)}kバイト`, `${n(bpc * c * r / 1000)}kバイト`].filter((x, i, a) => a.indexOf(x) === i),
      steps:[`1ページ：${c} × ${r} ＝ ${n(c * r)}字`, `× ${bpc}バイト × ${p}ページ ＝ ${n(ans)}バイト`, `÷ 1,000 ＝ ${n(ans / 1000)}kバイト`]}; },
  dpi(){ const W = pick([2, 3, 4, 5]), H = pick([4, 6, 8, 10]), d = pick([100, 200, 300, 600]), byte = pick([1, 3]), px = W * d * H * d, ans = px * byte / 1e6;
    return {q:`${W}×${H}インチの画像を${d}dpi、1画素${byte * 8}ビット${byte === 3 ? "（フルカラー）" : "（256階調）"}で読み取る。容量は何Mバイトか（1M＝10⁶）。`, ans:`${r2(ans)}Mバイト`,
      wrongs:[`${r2(W * H * d * byte / 1e6)}Mバイト`, `${r2(px * byte * 8 / 1e6)}Mバイト`, `${r2(px / 1e6)}Mバイト`],
      steps:[`横 ${W}×${d} ＝ ${n(W * d)}画素、縦 ${H}×${d} ＝ ${n(H * d)}画素`, `画素数 ${n(px)}`, `× ${byte}バイト ＝ ${n(px * byte)}バイト ＝ ${r2(ans)}Mバイト`]}; },
  streams(){ const br = pick([2, 4, 5, 8]), u = pick([10, 20, 40, 50]), ef = pick([0.5, 0.8]), ans = r2(br * u / ef);
    return {q:`${br}Mビット/秒の動画を、同時に${u}人が視聴する。回線の伝送効率が${ef * 100}%のとき、必要な回線速度は何Mビット/秒か。`, ans:`${ans}Mビット/秒`, wrongs:[`${br * u}Mビット/秒`, `${r2(br * u * ef)}Mビット/秒`, `${r2(br / ef)}Mビット/秒`],
      steps:[`同時に流れる量：${br} × ${u} ＝ ${br * u}Mビット/秒`, `効率で割る：${br * u} ÷ ${ef} ＝ ${ans}`]}; },
  bcast(){ const p = ri(25, 29), sz = 2 ** (32 - p), x = ri(1, 254), net = Math.floor(x / sz) * sz, bc = net + sz - 1, t = ri(0, 255), A = v => `192.168.${t}.${v}`;
    return {q:`${A(x)}/${p} のブロードキャストアドレスは？`, ans:A(bc), wrongs:[A(net), A(255), A((bc + 1) % 256), A(bc - 1)],
      steps:[`/${p} → ブロックの大きさ 2^${32 - p} ＝ ${sz}`, `${x} が入る区画：${net}〜${bc}`, `最後（ホスト部が全部1）＝ ${A(bc)}`]}; },
  supernet(){ const k = ri(1, 4), cnt = 2 ** k, dir = Math.random() < .5;
    if(dir) return {q:`/24 のネットワークを${cnt}個まとめて1つの経路にする。プレフィックス長は？`, ans:`/${24 - k}`, wrongs:[`/${24 + k}`, `/${24 - cnt}`, `/${24 - k - 1}`],
      steps:[`${cnt} ＝ 2^${k}`, `まとめるとプレフィックスは ${k} 短くなる：24 − ${k} ＝ ${24 - k}`]};
    return {q:`/${24 - k} は、/24 のネットワークをいくつまとめたものか。`, ans:`${cnt}個`, wrongs:[`${k}個`, `${cnt * 2}個`, `${24 - k}個`],
      steps:[`24 − ${24 - k} ＝ ${k}ビット分`, `2^${k} ＝ ${cnt}個`]}; },
  maximin(){ for(let t = 0; t < 50; t++){
      const P = ["A", "B", "C"].map(l => ({l, v:[ri(-4, 10) * 10, ri(-4, 10) * 10, ri(-4, 10) * 10]}));
      P.forEach(p => { p.min = Math.min(...p.v); p.max = Math.max(...p.v); });
      const mm = [...P].sort((a, b) => b.min - a.min), mx = [...P].sort((a, b) => b.max - a.max);
      if(mm[0].min === mm[1].min || mx[0].max === mx[1].max || mm[0].l === mx[0].l) continue;
      const which = Math.random() < .6 ? "マクシミン" : "マクシマックス", ans = which === "マクシミン" ? mm[0].l : mx[0].l;
      return {q:`需要が多い・普通・少ないときの利益（万円）が、案A：${P[0].v.join("・")}、案B：${P[1].v.join("・")}、案C：${P[2].v.join("・")}。${which}原理で選ぶ案は？`, ans:`案${ans}`,
        wrongs:["A", "B", "C"].filter(x => x !== ans).map(x => `案${x}`).concat(["どの案も同じ"]),
        steps:[`各案の最悪：${P.map(p => `${p.l} ${p.min}`).join("、")}`, `各案の最良：${P.map(p => `${p.l} ${p.max}`).join("、")}`, which === "マクシミン" ? `最悪どうしで最大 → 案${mm[0].l}` : `最良どうしで最大 → 案${mx[0].l}`]}; }
    return G.sortcmp(); },
  turnover(){ const inv = Math.random() < .5;
    if(inv){ const cogs = pick([600, 800, 1200, 1500]), avg = pick([100, 150, 200, 300]), ans = r2(cogs / avg);
      return {q:`売上原価${n(cogs)}万円、平均在庫${avg}万円。在庫回転率は何回か。`, ans:`${ans}回`, wrongs:[`${r2(avg / cogs)}回`, `${r2(cogs / avg / 12)}回`, `${r2(cogs / avg * 2)}回`], steps:["在庫回転率 ＝ 売上原価 ÷ 平均在庫", `${n(cogs)} ÷ ${avg} ＝ ${ans}回`]}; }
    const s = pick([1000, 1200, 2000, 3000]), cap = pick([400, 500, 800, 1000]), ans = r2(s / cap);
    return {q:`売上高${n(s)}万円、総資本${n(cap)}万円。総資本回転率は何回か。`, ans:`${ans}回`, wrongs:[`${r2(cap / s)}回`, `${r2(s / cap * 100)}回`, `${r2(s - cap)}回`], steps:["総資本回転率 ＝ 売上高 ÷ 総資本", `${n(s)} ÷ ${n(cap)} ＝ ${ans}回`]}; },
  expsmooth(){ const F = pick([100, 200, 500]), A = F + pick([-50, -30, -20, 20, 40, 60]), a = pick([0.2, 0.3, 0.4, 0.5]), ans = r2(F + a * (A - F));
    return {q:`前期の予測値${F}、前期の実績値${A}、平滑化係数α＝${a}。指数平滑法による今期の予測値は？`, ans:String(ans), wrongs:[String(r2(a * A)), String(r2(A - a * (A - F))), String(r2(F + (A - F)))],
      steps:[`予測の外れ：${A} − ${F} ＝ ${A - F}`, `α倍：${A - F} × ${a} ＝ ${r2(a * (A - F))}`, `${F} ＋ ${r2(a * (A - F))} ＝ ${ans}`]}; },
};
Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
/* 計算ドリルに「さらに追加した計算」ボタン */
if(typeof GENS !== "undefined" && !GENS.some(g => g.key === "fx-more")){
  const ids = Object.keys(G);
  GENS.splice(GENS.findIndex(g => g.key === "fx-new") + 1 || GENS.length, 0, {key:"fx-more", label:"さらに追加した計算", make(){
    const f = FORMULAS_REF.find(x => x.id === pick(ids)), g = FORMULA_GEN[f.id](), ans = String(g.ans);
    const ws = []; (g.wrongs || []).forEach(w => { w = String(w); if(w !== ans && !ws.includes(w) && !/NaN|Infinity|undefined/.test(w)) ws.push(w); });
    let k = 1; while(ws.length < 3 && k < 40){ const v = ans.replace(/-?[\d.]+/, m => String(Number.isInteger(+m) ? +m + (k % 2 ? 1 : -1) * Math.ceil(k / 2) : r2(+m * (1 + k / 10)))); if(v !== ans && !ws.includes(v)) ws.push(v); k++; }
    return {q:`［${f.name}］${g.q}`, ans, show:x => String(x), wrongs:ws.slice(0, 3), steps:g.steps || [], trap:f.trap, fid:f.id};
  }});
}
/* 図 */
if(typeof FIG === "undefined") return;
const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
const L = (x1, y1, x2, y2, c = "currentColor", w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
const bits = (x, y, s, hi = []) => [...s].map((d, i) => B(x + i * 20, y, 18, 20, hi.includes(i) ? C.r : d === "1" ? C.b : C.gray, d)).join("");
const F = {
  pipeline: svg(120, [0, 1, 2].map(r => [0, 1, 2].map(c => B(40 + (r + c) * 44, 8 + r * 26, 42, 22, [C.b, C.t, C.o][c], ["取出","解読","実行"][c], 10)).join("") + T(20, 24 + r * 26, `命令${r + 1}`, {fs:10, a:"start"})).join("") + T(160, 102, "3段×3命令：(3 ＋ 3 − 1) ＝ 5段分の時間", {fs:11, c:C.r}) + T(160, 116, "1段ずつずらして重ねる", {fs:10}), "パイプライン"),
  cachehit: svg(110, R(14, 14, 292, 26, C.gray, .3) + B(14, 14, 263, 26, C.b, "キャッシュ 10ns × h", 11) + B(277, 14, 29, 26, C.r, "60", 10) + T(160, 64, "15 ＝ 10h ＋ 60(1 − h)", {fs:12}) + T(160, 84, "h について解く → 0.9", {fs:12, c:C.r}) + T(160, 102, "いつもの式に h を残して、逆に解く", {fs:10}), "ヒット率の逆算"),
  amdahl: svg(110, B(14, 10, 60, 26, C.r, "直列 0.2") + B(74, 10, 232, 26, C.b, "並列にできる 0.8") + B(14, 50, 60, 26, C.r, "0.2") + [0, 1, 2, 3].map(i => B(78 + i * 30, 50, 28, 26, C.b, "0.2", 9)).join("") + T(200, 66, "← 4台で分担", {fs:10, a:"start"}) + T(160, 100, "1 ÷ (0.2 ＋ 0.2) ＝ 2.5倍（4倍にはならない）", {fs:11, c:C.r}), "アムダールの法則"),
  vaddr: svg(100, [0, 1, 2, 3].map(i => R(14 + i * 74, 14, 70, 30, i === 2 ? C.r : C.b, i === 2 ? .9 : .45) + T(49 + i * 74, 34, `ページ${i}`, {fs:11, c:"#fff"})).join("") + L(14 + 2 * 74 + 64, 10, 14 + 2 * 74 + 64, 48, C.o, 3) + T(160, 66, "3,000 ÷ 1,024 ＝ 2 余り 952", {fs:12}) + T(160, 86, "商 ＝ ページ番号、余り ＝ ページ内の位置", {fs:11, c:C.r}), "仮想アドレス"),
  treenodes: svg(116, [[160, 12]].concat([100, 220].map(x => [x, 40]), [70, 130, 190, 250].map(x => [x, 68]), [55, 85, 115, 145, 175, 205, 235, 265].map(x => [x, 94])).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${i >= 7 ? C.o : C.b}"/>`).join("") + T(300, 16, "1", {fs:10}) + T(300, 44, "2", {fs:10}) + T(300, 72, "4", {fs:10}) + T(300, 98, "8", {fs:10, c:C.o}) + T(160, 114, "4段：1＋2＋4＋8 ＝ 15 ＝ 2⁴ − 1", {fs:11, c:C.r}), "完全2分木"),
  sortcmp: svg(110, [9, 8, 7, 6, 5, 4, 3, 2, 1].map((v, i) => R(20 + i * 30, 80 - v * 7, 24, v * 7, C.b)).join("") + T(160, 98, "1周目9回、2周目8回、…、1回", {fs:11}) + T(250, 22, "合計 10×9÷2 ＝ 45", {fs:11, c:C.r}), "比較回数"),
  hamdist: svg(100, bits(60, 8, "10110100") + bits(60, 34, "11100110", [1, 3, 6]) + T(30, 22, "A", {fs:12}) + T(30, 48, "B", {fs:12}) + T(160, 76, "違う桁（赤）を数える → 3", {fs:12, c:C.r}) + T(160, 94, "A XOR B の 1 の数と同じ", {fs:10}), "ハミング距離"),
  checkdigit: svg(100, ["1", "2", "3", "4"].map((d, i) => B(20 + i * 52, 10, 40, 28, C.b, d, 14) + T(40 + i * 52, 54, `×${4 - i}`, {fs:11, c:C.t})).join("") + B(232, 10, 40, 28, C.r, "?", 14) + T(160, 78, "4＋6＋6＋4 ＝ 20 → 20 mod 10 ＝ 0", {fs:12}) + T(160, 96, "打ち間違えると計算が合わなくなる", {fs:10}), "チェックディジット"),
  textsize: svg(100, R(20, 8, 120, 70, C.gray, .25) + [...Array(5)].map((_, i) => L(30, 20 + i * 12, 130, 20 + i * 12, C.b, 2)).join("") + T(80, 92, "40字 × 30行", {fs:10}) + T(230, 30, "1文字 2バイト", {fs:11}) + T(230, 50, "× 文字数 × ページ数", {fs:11}) + T(230, 74, "＝ 容量", {fs:12, c:C.r}), "文字データの容量"),
  dpi: svg(110, R(20, 10, 90, 66, C.b, .25) + [...Array(6)].map((_, i) => L(20 + i * 15, 10, 20 + i * 15, 76, C.b, 1)).join("") + [...Array(5)].map((_, i) => L(20, 10 + i * 15, 110, 10 + i * 15, C.b, 1)).join("") + T(65, 92, "横×dpi と 縦×dpi", {fs:10}) + T(220, 30, "画素数 ＝ 横の点 × 縦の点", {fs:11}) + T(220, 52, "× 1画素のバイト数", {fs:11}) + T(220, 76, "dpi 2倍 → 容量 4倍", {fs:12, c:C.r}), "解像度"),
  streams: svg(100, B(14, 30, 70, 30, C.b, "配信サーバ") + [0, 1, 2, 3].map(i => L(84, 45, 220, 14 + i * 22, C.t) + B(222, 6 + i * 22, 50, 18, C.t, "4M", 10)).join("") + T(160, 98, "4M × 人数 ÷ 効率 ＝ 必要な回線速度", {fs:11, c:C.r}), "動画配信"),
  bcast: svg(100, R(14, 14, 292, 30, C.gray, .25) + B(14, 14, 36, 30, C.t, "64", 11) + R(50, 14, 220, 30, C.b, .55) + T(160, 34, "ホストに使える 65〜126", {fs:11, c:"#fff"}) + B(270, 14, 36, 30, C.r, "127", 11) + T(32, 62, "ネットワーク", {fs:10}) + T(288, 62, "ブロード", {fs:10, c:C.r}) + T(160, 88, "/26 → 64ずつの区画。最後がブロードキャスト", {fs:11}), "ブロードキャスト"),
  supernet: svg(100, [0, 1, 2, 3].map(i => B(14 + i * 52, 14, 48, 26, C.b, `.${i}.0/24`, 10)).join("") + `<path d="M14 48 Q 114 78 214 48" fill="none" stroke="${C.r}" stroke-width="2"/>` + B(226, 14, 80, 26, C.r, "/22", 12) + T(160, 92, "4 ＝ 2² 個 → 24 − 2 ＝ 22", {fs:12}), "経路の集約"),
  maximin: svg(110, T(70, 16, "多い", {fs:10}) + T(120, 16, "普通", {fs:10}) + T(170, 16, "少ない", {fs:10}) + T(230, 16, "最悪", {fs:10, c:C.b}) + T(285, 16, "最良", {fs:10, c:C.r}) + [["A", 50, 20, 10], ["B", 40, 30, 30]].map(([l, ...v], i) => T(24, 38 + i * 24, "案" + l, {fs:11}) + v.map((x, k) => T(70 + k * 50, 38 + i * 24, x, {fs:12})).join("") + T(230, 38 + i * 24, Math.min(...v), {fs:12, c:C.b}) + T(285, 38 + i * 24, Math.max(...v), {fs:12, c:C.r})).join("") + T(160, 92, "マクシミン：最悪が大きいB　マクシマックス：最良が大きいA", {fs:10}), "マクシミン"),
  turnover: svg(100, B(14, 14, 100, 30, C.b, "総資本 400") + [0, 1, 2].map(i => `<path d="M${140 + i * 50} 29 a18 18 0 1 1 0.1 0" fill="none" stroke="${C.g}" stroke-width="2"/>` + T(140 + i * 50, 33, `${i + 1}`, {fs:11})).join("") + T(160, 76, "売上 1,200 ÷ 総資本 400 ＝ 3回転", {fs:12, c:C.r}) + T(160, 94, "元手を1年で何回使い回したか", {fs:10}), "回転率"),
  expsmooth: svg(110, L(30, 96, 300, 96) + L(30, 96, 30, 8) + `<circle cx="100" cy="70" r="6" fill="${C.b}"/>` + T(100, 88, "予測100", {fs:10, c:C.b}) + `<circle cx="100" cy="22" r="6" fill="${C.r}"/>` + T(130, 20, "実績120", {fs:10, c:C.r, a:"start"}) + L(100, 64, 100, 28, C.gray, 1.5) + `<circle cx="220" cy="58" r="6" fill="${C.g}"/>` + T(226, 50, "次の予測 108", {fs:11, c:C.g, a:"start"}) + T(160, 108, "外れ20 のうち α＝0.4 の分（8）だけ近づける", {fs:10}), "指数平滑法"),
};
Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
})();
