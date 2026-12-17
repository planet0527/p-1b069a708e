/* 第7弾：読み取り系15テーマ ＋ 計算5テーマ */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
let R3;
const again = (id, T) => R3.find(x => x.id === id).gen(T);

R3 = [
{id:"sortselect", cat:"basic", name:"選択ソートの途中の並び", fig:"表",
 expr:"未整列の部分から最小値を探し、未整列の先頭と入れ替える。1回ごとに左から1つずつ確定する",
 why:"「いちばん小さいものを選んで前に置く」を繰り返す。入れ替えは1回につき1度だけ。",
 trap:"隣どうしを入れ替えるバブルソートと混同する。",
 gen({shuf, pick}){ const a = shuf([15, 22, 37, 41, 58, 63, 79]).slice(0, 5), k = pick([1, 2]), b = a.slice();
  const steps = []; for(let i = 0; i < k; i++){ let m = i; for(let j = i + 1; j < 5; j++) if(b[j] < b[m]) m = j; [b[i], b[m]] = [b[m], b[i]]; steps.push(`${i + 1}回目：最小値 ${b[i]} を${i + 1}番目と入れ替え → ${b.join(", ")}`); }
  const ans = b.join(", "), sorted = a.slice().sort((x, y) => x - y).join(", ");
  if(ans === a.join(", ") || ans === sorted) return again("sortselect", {shuf, pick});
  const bub = a.slice(); for(let i = 0; i < 4; i++) if(bub[i] > bub[i + 1]) [bub[i], bub[i + 1]] = [bub[i + 1], bub[i]];
  const one = a.slice(); { let m = 0; for(let j = 1; j < 5; j++) if(one[j] < one[m]) m = j; [one[0], one[m]] = [one[m], one[0]]; }
  return {q:`次の配列を昇順に選択ソートする。${k}回目の入れ替えが終わったあとの並びはどれか。`, table:{head:["位置","1","2","3","4","5"], rows:[["値", ...a]]},
   ans, wrongs:uniq(ans, [sorted, bub.join(", "), a.join(", "), one.join(", "), a.slice().reverse().join(", ")]).slice(0, 4), steps}; }},
{id:"shortest", cat:"basic", name:"距離の表から最短経路", fig:"表",
 expr:"出発点から近い順に、各地点までの最短距離を確定していく（ダイクストラ法）。遠回りでも合計が短い経路を探す",
 why:"直接つながっている道が、いちばん短いとは限らない。経由地を通った合計と比べる。",
 trap:"直接の道や、通る区間が少ない経路をそのまま答える。",
 gen({ri}){ const N = ["A","B","C","D","E"], E = [];
  const add = (x, y, d) => E.push([x, y, d]);
  add("A","B",ri(2, 6)); add("A","C",ri(3, 8)); add("B","C",ri(1, 4)); add("B","D",ri(4, 9)); add("C","D",ri(2, 6)); add("C","E",ri(6, 12)); add("D","E",ri(1, 4)); add("A","E",ri(12, 18));
  const D = {}; N.forEach(x => D[x] = Infinity); D.A = 0; const done = new Set();
  while(done.size < 5){ const u = N.filter(x => !done.has(x)).sort((p, q) => D[p] - D[q])[0]; done.add(u); E.forEach(([x, y, d]) => { if(x === u && D[u] + d < D[y]) D[y] = D[u] + d; if(y === u && D[u] + d < D[x]) D[x] = D[u] + d; }); }
  const direct = E.find(e => e[0] === "A" && e[1] === "E")[2], ce = E.find(e => e[0] === "C" && e[1] === "E")[2], ac = E.find(e => e[0] === "A" && e[1] === "C")[2];
  if(D.E === direct) return again("shortest", {ri});
  return {q:"地点の間の距離（km）の表である。AからEまでの最短距離は何kmか。", table:{head:["区間","距離"], rows:E.map(([x, y, d]) => [`${x}－${y}`, `${d}km`])},
   ans:`${D.E}km`, wrongs:uniq(`${D.E}km`, [`${direct}km`, `${ac + ce}km`, `${D.E + 1}km`, `${D.E + 2}km`]).slice(0, 4),
   steps:[`Aからの最短：B ${D.B}、C ${D.C}、D ${D.D}`, `E は D 経由などを比べて ${D.E}km（直通は ${direct}km）`]}; }},
{id:"circuit", cat:"basic", name:"論理式の真理値表で、出力が1になる組合せ", fig:"表",
 expr:"入力の8通り（A・B・Cの0と1）を1行ずつ式に入れて、出力を計算する",
 why:"3入力なら組合せは 2³ ＝ 8 通り。全部書き出せば必ず解ける。",
 trap:"NOT を付ける場所（C だけか、全体か）を読み違える。",
 gen({pick}){ const ops = {"AND":(x, y) => x & y, "OR":(x, y) => x | y, "XOR":(x, y) => x ^ y}, o1 = pick(Object.keys(ops)), o2 = pick(["AND", "OR"]);
  const rows = []; let c = 0; for(let i = 0; i < 8; i++){ const A = i >> 2 & 1, B = i >> 1 & 1, Cc = i & 1, X = ops[o2](ops[o1](A, B), 1 - Cc); if(X) c++; rows.push([A, B, Cc, "?"]); }
  return {q:`X ＝ (A ${o1} B) ${o2} (NOT C) とする。下の8通りの入力のうち、X が 1 になるのは何通りか。`, table:{head:["A","B","C","X"], rows},
   ans:`${c}通り`, wrongs:uniq(`${c}通り`, [`${8 - c}通り`, `${c + 1}通り`, `${Math.max(0, c - 1)}通り`, "4通り"]).slice(0, 4),
   steps:[`A ${o1} B を出す → NOT C を出す → 2つを ${o2}`, `X＝1 の行は ${c}通り`]}; }},
{id:"rrsched", cat:"hw", name:"ラウンドロビン方式で処理が終わる時刻", fig:"表",
 expr:"決められた時間（タイムクウォンタム）ずつ順番にCPUを使い、終わらなければ列の最後に並び直す",
 why:"どの処理も少しずつ進むので、短い処理が長い処理を待ち続けることがない。",
 trap:"到着順に1つずつ最後まで処理する方式（到着順）で計算してしまう。",
 gen({ri, pick}){ const L = ["A","B","C"], bt = L.map(() => ri(2, 6)), q = pick([1, 2, 3]), rem = bt.slice(), fin = {}, Q = [0, 1, 2], log = []; let t = 0;
  while(Q.length){ const i = Q.shift(), use = Math.min(q, rem[i]); log.push(`${L[i]}：${t}〜${t + use}`); t += use; rem[i] -= use; if(rem[i]) Q.push(i); else fin[L[i]] = t; }
  const x = pick(L), fcfs = bt.slice(0, L.indexOf(x) + 1).reduce((a, b) => a + b, 0), ans = `${fin[x]}`;
  return {q:`処理A・B・Cが時刻0にこの順で到着した。タイムクウォンタム${q}のラウンドロビン方式で処理すると、${x}が終わる時刻はいくつか。`, table:{head:["処理","必要なCPU時間"], rows:L.map((l, i) => [l, bt[i]])},
   ans, wrongs:uniq(ans, [fcfs, bt.reduce((a, b) => a + b, 0), fin[x] - 1, fin[x] + q, bt[L.indexOf(x)]]).slice(0, 4), steps:[...log, `${x} の終了は ${fin[x]}`]}; }},
{id:"cachemap", cat:"hw", name:"ダイレクトマッピングでキャッシュのどのラインに入るか", fig:"表",
 expr:"ブロック番号 ＝ アドレス ÷ ブロックの大きさ（切り捨て）→ ライン番号 ＝ ブロック番号 mod ライン数",
 why:"ダイレクトマッピングでは、ブロックが入れる場所（ライン）が1つに決まる。割った余りで決めるので計算が速い。",
 trap:"アドレスをそのままライン数で割ってしまう（ブロックの大きさで割るのを忘れる）。",
 gen({ri, pick}){ const lines = pick([4, 8, 16]), bs = pick([16, 32, 64]), addr = ri(10, 200) * bs + ri(0, bs - 1), blk = Math.floor(addr / bs), ans = blk % lines;
  return {q:`ダイレクトマッピング方式のキャッシュで、主記憶のアドレス${addr}のデータが入るライン番号（0から数える）はどれか。`, table:{head:["項目","値"], rows:[["キャッシュのライン数", lines], ["1ブロック（1ライン）の大きさ", `${bs}バイト`]]},
   ans:`ライン${ans}`, wrongs:uniq(`ライン${ans}`, [`ライン${addr % lines}`, `ライン${(ans + 1) % lines}`, `ライン${blk % (lines * 2) % lines === ans ? (ans + 2) % lines : blk % (lines * 2)}`, `ライン${Math.floor(blk / lines) % lines}`]).slice(0, 4),
   steps:[`ブロック番号：${addr} ÷ ${bs} ＝ ${blk}（切り捨て）`, `ライン：${blk} mod ${lines} ＝ ${ans}`]}; }},
{id:"growth", cat:"sys", name:"容量の推移表から、足りなくなる月", fig:"表",
 expr:"毎月の増え方 ＝ 前月との差 → 残り容量 ÷ 毎月の増加 で、あと何か月もつかを求める",
 why:"表の数か月分から増え方（一定）を読み取り、その先を延ばして考える。",
 trap:"「ちょうど満杯」になる月と「超える」月を取り違える。",
 gen({ri, pick}){ const C = pick([1000, 2000, 5000]), d = pick([30, 40, 50, 80, 120]), u0 = C - d * ri(5, 12) - ri(1, d - 1), rows = [0, 1, 2].map(i => [`${i + 1}月`, `${n(u0 + d * i)}GB`]);
  const k = Math.floor((C - (u0 + 2 * d)) / d) + 1, ans = `${3 + k}月`;
  return {q:`ストレージの容量は${n(C)}GB。使用量の推移が表のとおりで、この先も同じペースで増える。使用量が容量を初めて超えるのは何月か。`, table:{head:["月","月末の使用量"], rows},
   ans, wrongs:uniq(ans, [`${2 + k}月`, `${4 + k}月`, `${3 + Math.ceil((C - u0) / d)}月`, `${3 + k + 2}月`]).slice(0, 4),
   steps:[`毎月 ${d}GB ずつ増えている`, `3月末 ${n(u0 + 2 * d)}GB、残り ${n(C - u0 - 2 * d)}GB`, `${n(C - u0 - 2 * d)} ÷ ${d} ＝ ${rr((C - u0 - 2 * d) / d, 2)} → ${k}か月後に超える → ${ans}`]}; }},
{id:"lockcompat", cat:"db", name:"共有ロック・専有ロックで待ちが起きるか", fig:"表",
 expr:"共有ロック（読む）どうしは同時に持てる。専有ロック（書く）は、ほかのどのロックとも同時に持てない",
 why:"読むだけなら何人でも同時にできるが、書いている最中は他の人に読ませも書かせもしない。",
 trap:"共有ロックどうしでも待つと考える。",
 gen({pick}){ const d = pick(["在庫表","口座表","受注表"]), S = "共有ロック", X = "専有ロック";
  const opts = [[S, S], [S, X], [X, S], [X, X]].map(([h, r]) => `T1が${d}に${h}をかけている間に、T2が${r}を要求する`);
  return {q:`トランザクションT1とT2が同じ${d}にロックをかける。T2が待たずにすぐロックを取得できるのはどれか。`, table:{head:["T1が持つ＼T2が要求","共有ロック","専有ロック"], rows:[["共有ロック","○ すぐ取れる","× 待つ"], ["専有ロック","× 待つ","× 待つ"]]},
   ans:opts[0], wrongs:opts.slice(1), steps:["表の○は「共有 × 共有」だけ", "読むどうしは同時にできるが、書き込みが関わると待つ"]}; }},
{id:"sqlupdate", cat:"db", name:"UPDATE文を実行したあとの表", fig:"表",
 expr:"WHERE に合う行だけ、SET の式で値を書き換える。合わない行はそのまま",
 why:"UPDATE は条件に合う行だけを変える。実行前の値を使って新しい値を計算する。",
 trap:"WHERE を見落として、全行を書き換えてしまう。",
 gen({pick, shuf}){ const nm = shuf(["ノート","ペン","定規","はさみ","のり"]).slice(0, 4), cat = nm.map(() => pick(["A","B"])); if(!cat.includes("A") || !cat.includes("B")) return again("sqlupdate", {pick, shuf});
  const pr = nm.map(() => pick([100, 200, 300, 500])), m = pick([1.1, 1.2, 0.9]), up = pr.map((p, i) => cat[i] === "A" ? rr(p * m, 0) : p), sum = up.reduce((a, b) => a + b, 0);
  return {q:`次の表に「UPDATE 商品 SET 価格 = 価格 * ${m} WHERE 分類 = 'A'」を実行した。そのあとの価格の合計はいくらか。`, table:{head:["商品名","分類","価格"], rows:nm.map((x, i) => [x, cat[i], pr[i]])},
   ans:n(sum), wrongs:uniq(n(sum), [n(pr.reduce((a, b) => a + b, 0)), n(rr(pr.reduce((a, b) => a + b, 0) * m, 0)), n(up.filter((_, i) => cat[i] === "A").reduce((a, b) => a + b, 0)), n(sum + 10)]).slice(0, 4),
   steps:[...nm.map((x, i) => `${x}：分類${cat[i]} → ${cat[i] === "A" ? `${pr[i]} × ${m} ＝ ${up[i]}` : `${pr[i]}（そのまま）`}`), `合計 ${n(sum)}`]}; }},
{id:"fwrule", cat:"nw", name:"ファイアウォールのルール表で通すか決める", fig:"表",
 expr:"ルールを上から順に調べ、最初に条件が合ったルールの動作（許可・拒否）を使う。それより下は見ない",
 why:"同じパケットに当てはまるルールが複数あっても、使うのは最初の1つだけ。だから順番が大事。",
 trap:"下にある、より合っていそうなルールを使ってしまう。",
 gen({ri, pick}){ const R = [["1","203.0.113.0/24","すべて","拒否"], ["2","すべて","80","許可"], ["3","すべて","443","許可"], ["4","すべて","すべて","拒否"]];
  const bad = Math.random() < .4, src = bad ? `203.0.113.${ri(2, 250)}` : `198.51.100.${ri(2, 250)}`, port = pick([80, 443, 22, 25]);
  const hit = bad ? 0 : port === 80 ? 1 : port === 443 ? 2 : 3, lab = i => `ルール${R[i][0]}で${R[i][3]}`;
  return {q:`次のルールを上から順に適用するファイアウォールに、送信元 ${src}・宛先ポート ${port} のパケットが届いた。どうなるか。`, table:{head:["番号","送信元","宛先ポート","動作"], rows:R},
   ans:lab(hit), wrongs:[0, 1, 2, 3].filter(i => i !== hit).map(lab),
   steps:[...R.slice(0, hit + 1).map((r, i) => i === hit ? `ルール${r[0]}：当てはまる → ${r[3]}` : `ルール${r[0]}：当てはまらない`), "最初に当てはまったルールで決まる"]}; }},
{id:"wanplan", cat:"nw", name:"拠点の通信量の表から回線を選ぶ", fig:"表",
 expr:"必要な回線速度 ＝ 通信量の合計 ÷ 利用率の上限 → それ以上の、いちばん遅い（安い）回線を選ぶ",
 why:"回線を100%使い切ると遅延が急に増えるので、利用率の上限を決めて余裕を持たせる。",
 trap:"通信量の合計だけで選び、利用率の上限を考えない。",
 gen({ri, pick}){ const L = ["50Mビット/秒","100Mビット/秒","200Mビット/秒","500Mビット/秒"], sp = [50, 100, 200, 500];
  for(let t = 0; t < 40; t++){ const tr = [ri(4, 30), ri(4, 30), ri(4, 30)].map(x => x * 2), lim = pick([0.5, 0.6, 0.7, 0.8]), sum = tr.reduce((a, b) => a + b, 0), need = sum / lim, i = sp.findIndex(s => s >= need), j = sp.findIndex(s => s >= sum);
   if(i < 0 || i === j) continue;
   return {q:`本社の回線に、3拠点の通信が集まる。回線の利用率を${lim * 100}%以下にしたい。条件を満たす最も遅い回線はどれか。`, table:{head:["拠点","平均通信量"], rows:tr.map((x, k) => [`拠点${k + 1}`, `${x}Mビット/秒`])},
    ans:L[i], wrongs:L.filter((_, k) => k !== i), steps:[`合計 ${tr.join(" ＋ ")} ＝ ${sum}Mビット/秒`, `${sum} ÷ ${lim} ＝ ${rr(need, 1)}Mビット/秒 以上が必要`, `→ ${L[i]}`]}; }
  return again("fwrule", {ri, pick}); }},
{id:"reviewdens", cat:"dev", name:"レビュー指摘の密度から、品質の気になる成果物", fig:"表",
 expr:"指摘密度 ＝ 指摘件数 ÷ ページ数 → 基準の範囲より少なすぎても多すぎても、原因を調べる",
 why:"多すぎれば品質が悪い、少なすぎればレビューが不十分（見落とし）の疑いがある。",
 trap:"指摘が少ない＝品質がよい、と決めつける。",
 gen({ri, pick, shuf}){ const docs = shuf(["基本設計書","画面設計書","帳票設計書","DB設計書"]), out = ri(0, 3), low = Math.random() < .5;
  const rows = docs.map((d, i) => { const p = pick([20, 30, 40, 50]); const dens = i === out ? (low ? pick([0.1, 0.2, 0.3]) : pick([2, 2.5, 3])) : pick([0.6, 0.8, 1, 1.2, 1.4]); return [d, `${p}ページ`, `${rr(p * dens, 0)}件`]; });
  const dn = rows.map(r => rr(parseInt(r[2]) / parseInt(r[1]), 2));
  return {q:"指摘密度（1ページあたりの指摘件数）の基準を0.5〜1.5件とする。基準から外れていて、原因を調べるべき成果物はどれか。", table:{head:["成果物","ページ数","指摘件数"], rows},
   ans:docs[out], wrongs:docs.filter((_, i) => i !== out), steps:[...docs.map((d, i) => `${d}：${dn[i]}件/ページ`), `基準外は ${docs[out]}（${low ? "少なすぎる → レビュー不足の疑い" : "多すぎる → 品質が悪い疑い"}）`]}; }},
{id:"crash", cat:"mgmt", name:"工期を1日縮めるとき、どの作業を短縮するか", fig:"表",
 expr:"全体の日数を決めているのはクリティカルパス。その上の作業のうち、1日短縮する費用がいちばん安いものを選ぶ",
 why:"クリティカルパス以外の作業を縮めても、全体の日数は変わらない。",
 trap:"短縮費用がいちばん安い作業を、経路に関係なく選ぶ。",
 gen({ri, shuf}){ const a = ri(2, 4), b = ri(2, 4), c = a + b - ri(0, 1) + ri(2, 4), d = ri(2, 4); const crit = c + d > a + b ? ["C","D"] : ["A","B"]; if(Math.abs((c + d) - (a + b)) < 2) return again("crash", {ri, shuf});
  const cost = shuf([10, 20, 30, 40]), names = ["A","B","C","D"], cheapest = names[cost.indexOf(Math.min(...cost))];
  const cand = crit.slice().sort((x, y) => cost[names.indexOf(x)] - cost[names.indexOf(y)])[0]; if(crit.includes(cheapest)) return again("crash", {ri, shuf});
  return {q:"作業A→Bの経路と、作業C→Dの経路が並行し、両方終わるとプロジェクト完了。全体を1日短縮したい。最も安く済む方法はどれか。", table:{head:["作業","日数","1日短縮する費用"], rows:names.map((x, i) => [x, [a, b, c, d][i] + "日", cost[i] + "万円"])},
   ans:`作業${cand}を1日短縮`, wrongs:names.filter(x => x !== cand).map(x => `作業${x}を1日短縮`),
   steps:[`A→B ＝ ${a + b}日、C→D ＝ ${c + d}日 → クリティカルパスは ${crit.join("→")}`, `その上で安いのは 作業${cand}（${cost[names.indexOf(cand)]}万円）`, `作業${cheapest}は安いが、クリティカルパスにないので全体は縮まない`]}; }},
{id:"priceopt", cat:"st", name:"価格ごとの販売予測から、利益が最大の価格", fig:"表",
 expr:"利益 ＝（価格 − 1個の変動費）× 販売数 − 固定費 → 価格ごとに計算して比べる",
 why:"値下げすると売れる数は増えるが、1個のもうけは減る。両方を掛けて比べないとわからない。",
 trap:"いちばん多く売れる価格や、いちばん高い価格を選んでしまう。",
 gen({pick}){ for(let t = 0; t < 50; t++){ const v = pick([300, 400, 500]), F = pick([100000, 200000]), P = [800, 900, 1000, 1200], Q = [pick([1500, 1400, 1300]), pick([1200, 1100, 1000]), pick([900, 800]), pick([500, 600])];
   const pf = P.map((p, i) => (p - v) * Q[i] - F), mx = Math.max(...pf), bi = pf.indexOf(mx); if(pf.filter(x => x === mx).length > 1 || bi === 0 || bi === 3) continue;
   return {q:`1個の変動費${v}円、固定費${n(F)}円の商品。価格ごとの販売数の予測が表のとおりのとき、利益が最大になる価格はどれか。`, table:{head:["価格","販売数の予測"], rows:P.map((p, i) => [`${n(p)}円`, `${n(Q[i])}個`])},
    ans:`${n(P[bi])}円`, wrongs:P.filter((_, i) => i !== bi).map(p => `${n(p)}円`), steps:[...P.map((p, i) => `${n(p)}円：(${p} − ${v}) × ${Q[i]} − ${n(F)} ＝ ${n(pf[i])}円`), `最大は ${n(P[bi])}円`]}; }
  return again("qtydiscount", {pick}); }},
{id:"makebuy", cat:"st", name:"内製と外注の費用表から、有利になる数量", fig:"表",
 expr:"内製の費用 ＝ 固定費 ＋ 1個の変動費 × 数量　／　外注 ＝ 1個の価格 × 数量 → 等しくなる数量 ＝ 固定費 ÷（外注単価 − 内製の変動費）",
 why:"内製は最初に設備などの固定費がかかるが、1個あたりは安い。たくさん作るほど内製が有利になる。",
 trap:"固定費を外注単価で割ってしまう。",
 gen({pick}){ const v = pick([200, 300, 400]), u = v + pick([100, 200, 250]), q0 = pick([500, 800, 1000, 2000]), F = (u - v) * q0;
  return {q:"部品を内製するか外注するかを比べる。何個より多く作るなら、内製のほうが安くなるか。", table:{head:["方法","固定費","1個あたりの費用"], rows:[["内製", `${n(F)}円`, `${v}円`], ["外注", "0円", `${u}円`]]},
   ans:`${n(q0)}個`, wrongs:[`${n(rr(F / u, 0))}個`, `${n(rr(F / v, 0))}個`, `${n(q0 * 2)}個`],
   steps:[`内製 ＝ 外注 になる数量 x：${n(F)} ＋ ${v}x ＝ ${u}x`, `${u - v}x ＝ ${n(F)} → x ＝ ${n(q0)}個`, `それより多く作るなら内製が安い`]}; }},
{id:"qtydiscount", cat:"st", name:"数量割引の表から、いちばん安い買い方", fig:"表",
 expr:"必要な数で買った金額と、割引が増える境目まで多めに買った金額を比べる",
 why:"少し多めに買うと単価が下がり、合計がかえって安くなることがある。",
 trap:"必要な数ちょうどで計算して、境目の比較をしない。",
 gen({pick}){ const t = [[1, 99, 100], [100, 199, 90], [200, Infinity, 80]], need = pick([180, 185, 190, 195, 90, 95]), unit = need >= 200 ? 80 : need >= 100 ? 90 : 100;
  const exact = need * unit, nextQ = need >= 100 ? 200 : 100, nextU = need >= 100 ? 80 : 90, up = nextQ * nextU, best = Math.min(exact, up);
  return {q:`部品が${need}個必要。単価が次の数量割引の表のとき、支払いを最も安くすると合計は何円か（余った部品は使わない）。`, table:{head:["購入数","単価"], rows:[["1〜99個","100円"], ["100〜199個","90円"], ["200個以上","80円"]]},
   ans:`${n(best)}円`, wrongs:uniq(`${n(best)}円`, [`${n(exact)}円`, `${n(up)}円`, `${n(need * nextU)}円`, `${n(need * 100)}円`]).slice(0, 4),
   steps:[`${need}個ちょうど：${need} × ${unit} ＝ ${n(exact)}円`, `${nextQ}個買う：${nextQ} × ${nextU} ＝ ${n(up)}円`, `安いのは ${n(best)}円`]}; }},
];
if(typeof CB_TABLE !== "undefined") R3.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算5テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"compound", cat:"st", lv:"make", name:"複利の元利合計", expr:"n年後の元利合計 ＝ 元本 ×（1 ＋ 利率）ⁿ",
   when:"「100万円を年利5%の複利で2年預けると」。現在価値（割り引く）の逆。", why:"毎年、前の年の利息にも利息がつくので、掛け算を年数分くり返す。",
   ex:{q:"100万円、年5%、2年", steps:["1年後 105万円","2年後 105 × 1.05 ＝ 110.25"], a:"110.25万円"}, trap:"単利（100 ＋ 5 × 2 ＝ 110）で計算してしまう。", kw:["複利","元利合計"]},
  {id:"mttrcalc", cat:"sys", lv:"make", name:"稼働率からMTTRを求める", expr:"稼働率 ＝ MTBF ÷（MTBF ＋ MTTR）→ MTTR ＝ MTBF ×（1 − 稼働率）÷ 稼働率",
   when:"「MTBF 190時間で稼働率0.95を達成するには、MTTRを何時間以内にすればよいか」。", why:"いつもの式を、MTTRについて解き直すだけ。",
   ex:{q:"MTBF 190、稼働率 0.95", steps:["0.95 ＝ 190 ÷ (190 ＋ MTTR)","190 ＋ MTTR ＝ 200"], a:"10時間"}, trap:"MTBF × (1 − 稼働率) としてしまう。", kw:["MTTRを","何時間以内"]},
  {id:"backupwin", cat:"sys", lv:"make", name:"バックアップに必要な転送速度", expr:"必要な速度 ＝ データ量 ÷ 使える時間",
   when:"「720Gバイトを夜間の2時間でバックアップするには、何Mバイト/秒必要か」。", why:"決められた時間内に全部を運ぶには、1秒あたりどれだけ運べばよいか。",
   ex:{q:"720Gバイト、2時間", steps:["720,000Mバイト","÷ 7,200秒"], a:"100Mバイト/秒"}, trap:"時間を秒に直し忘れる。GをMに直し忘れる。", kw:["バックアップ","時間以内","転送速度"]},
  {id:"nyquist", cat:"basic", lv:"make", name:"標本化定理", expr:"元の音を再現するのに必要な標本化周波数 ≥ 音の最高周波数 × 2",
   when:"「最高20kHzの音をデジタル化するには、標本化周波数は何kHz以上必要か」。", why:"1つの波を表すには、山と谷の少なくとも2点を取る必要がある。",
   ex:{q:"最高20kHz", steps:["20 × 2"], a:"40kHz以上"}, trap:"2倍にし忘れる。", kw:["標本化周波数","サンプリング周波数","最高周波数"]},
  {id:"ppmrate", cat:"mgmt", lv:"make", name:"不良率（ppm）", expr:"ppm ＝ 不良数 ÷ 全体の数 × 1,000,000（100万個あたりの不良の数）",
   when:"「5万個のうち3個が不良。不良率は何ppmか」。", why:"とても小さい割合は、%ではなく100万分のいくつ（ppm）で表すとわかりやすい。",
   ex:{q:"50,000個中3個", steps:["3 ÷ 50,000 ＝ 0.00006","× 1,000,000"], a:"60ppm"}, trap:"100を掛けて%にしてしまう。", kw:["ppm","不良率"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  compound(){ const P = pick([100, 200, 500]), r = pick([0.02, 0.03, 0.05, 0.1]), y = pick([2, 3]), ans = rr(P * (1 + r) ** y, 2);
    return {q:`${P}万円を年利${r * 100}%の複利で${y}年預ける。${y}年後の元利合計は何万円か（小数第3位を四捨五入）。`, ans:`${ans}万円`, wrongs:[`${rr(P * (1 + r * y), 2)}万円`, `${rr(P * r * y, 2)}万円`, `${rr(P * (1 + r) ** (y - 1), 2)}万円`],
      steps:[...[...Array(y)].map((_, i) => `${i + 1}年後：${rr(P * (1 + r) ** i, 2)} × ${1 + r} ＝ ${rr(P * (1 + r) ** (i + 1), 2)}`)]}; },
  mttrcalc(){ const [m, a, ans] = pick([[190, 0.95, 10], [90, 0.9, 10], [490, 0.98, 10], [400, 0.8, 100], [380, 0.95, 20], [180, 0.9, 20]]);
    return {q:`MTBFが${m}時間の装置で、稼働率${a}を達成するには、MTTRを何時間以内にすればよいか。`, ans:`${ans}時間`, wrongs:[`${rr(m * (1 - a), 1)}時間`, `${rr(m / a, 1)}時間`, `${rr(m * a, 1)}時間`],
      steps:[`${a} ＝ ${m} ÷ (${m} ＋ MTTR)`, `${m} ＋ MTTR ＝ ${m} ÷ ${a} ＝ ${rr(m / a, 1)}`, `MTTR ＝ ${ans}時間`]}; },
  backupwin(){ const [g, h] = pick([[720, 2], [360, 1], [1440, 4], [540, 3], [180, 1], [900, 5]]), ans = rr(g * 1000 / (h * 3600), 2);
    return {q:`${n(g)}Gバイトのデータを${h}時間でバックアップする。必要な転送速度は何Mバイト/秒か（1G＝1,000M）。`, ans:`${ans}Mバイト/秒`, wrongs:[`${rr(g * 1000 / (h * 60), 2)}Mバイト/秒`, `${rr(g / (h * 3600), 4)}Mバイト/秒`, `${rr(ans * 8, 2)}Mバイト/秒`],
      steps:[`${n(g)}Gバイト ＝ ${n(g * 1000)}Mバイト`, `${h}時間 ＝ ${n(h * 3600)}秒`, `${n(g * 1000)} ÷ ${n(h * 3600)} ＝ ${ans}`]}; },
  nyquist(){ const f = pick([4, 8, 15, 20, 22]), b = pick([8, 16]), ask = Math.random() < .5;
    if(ask) return {q:`最高${f}kHzの音を再現できるようにデジタル化したい。標本化周波数は最低何kHz必要か。`, ans:`${f * 2}kHz`, wrongs:[`${f}kHz`, `${f / 2}kHz`, `${f * 4}kHz`], steps:[`最高周波数の2倍：${f} × 2 ＝ ${f * 2}kHz`]};
    const kb = f * 2 * 1000 * b / 8 / 1000;
    return {q:`最高${f}kHzの音を、標本化定理を満たす最低の周波数・${b}ビットで1秒間記録する。データ量は何kバイトか（1k＝1,000）。`, ans:`${n(kb)}kバイト`, wrongs:[`${n(kb / 2)}kバイト`, `${n(kb * 8)}kバイト`, `${n(kb * 2)}kバイト`],
      steps:[`標本化周波数 ${f * 2}kHz ＝ 1秒に ${n(f * 2000)}回`, `× ${b}ビット ÷ 8 ＝ ${n(kb * 1000)}バイト ＝ ${n(kb)}kバイト`]}; },
  ppmrate(){ const N = pick([10000, 20000, 50000, 100000, 200000]), k = pick([1, 2, 3, 5, 8]), ans = rr(k / N * 1e6, 1);
    return {q:`${n(N)}個のうち${k}個が不良だった。不良率は何ppmか。`, ans:`${ans}ppm`, wrongs:[`${rr(k / N * 100, 4)}ppm`, `${rr(k / N * 1e3, 2)}ppm`, `${rr(ans * 10, 1)}ppm`],
      steps:[`${k} ÷ ${n(N)} ＝ ${k / N}`, `× 1,000,000 ＝ ${ans}ppm`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    compound: svg(110, [100, 105, 110.25].map((v, i) => R(40 + i * 90, 96 - (v - 80) * 2.4, 60, (v - 80) * 2.4, i ? C.g : C.b) + T(70 + i * 90, 90 - (v - 80) * 2.4, v, {fs:11}) + T(70 + i * 90, 108, `${i}年後`, {fs:10})).join(""), "複利"),
    mttrcalc: svg(90, R(14, 14, 292, 28, C.gray, .3) + B(14, 14, 277, 28, C.b, "MTBF 190（95%）", 11) + B(291, 14, 15, 28, C.r, "", 9) + T(160, 64, "全体 ＝ 190 ÷ 0.95 ＝ 200 → MTTR ＝ 10", {fs:12, c:C.r}), "MTTR"),
    backupwin: svg(90, B(14, 14, 120, 30, C.b, "720Gバイト") + T(150, 34, "÷", {fs:16}) + B(166, 14, 140, 30, C.t, "2時間 ＝ 7,200秒", 10) + T(160, 70, "＝ 100Mバイト/秒", {fs:13, c:C.r}), "バックアップ"),
    nyquist: (() => { const Y = x => 55 - 35 * Math.sin(2 * Math.PI * (x - 20) / 100); const pts = [...Array(57)].map((_, k) => [20 + k * 5, Y(20 + k * 5)]);
      return svg(112, `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${C.b}" stroke-width="2"/>` + [...Array(12)].map((_, k) => `<circle cx="${20 + k * 25}" cy="${Y(20 + k * 25)}" r="4" fill="${C.r}"/>`).join("") + T(160, 106, "1つの波に2点以上 → 最高周波数の2倍以上で標本化", {fs:10}), "標本化定理"); })(),
    ppmrate: svg(90, B(14, 14, 110, 30, C.r, "不良 3個") + T(140, 34, "÷", {fs:16}) + B(156, 14, 150, 30, C.b, "全体 50,000個", 11) + T(160, 70, "× 1,000,000 ＝ 60ppm", {fs:13, c:C.r}), "ppm"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
