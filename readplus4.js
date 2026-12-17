/* 第8弾：読み取り系15テーマ ＋ 計算5テーマ */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
let R4;
const again = (id, T) => R4.find(x => x.id === id).gen(T);

R4 = [
{id:"insertsort", cat:"basic", name:"挿入ソートの途中の並び", fig:"表",
 expr:"左側を整列済みとみなし、次の1つを取り出して、整列済みの中の正しい位置に差し込む",
 why:"トランプの手札を並べるときと同じ。1回ごとに左側の整列済みの部分が1つ増える。",
 trap:"最小値を探して先頭と入れ替える選択ソートと混同する。",
 gen({shuf, pick}){ const a = shuf([13, 26, 34, 47, 52, 68, 75]).slice(0, 5), k = pick([2, 3]), b = a.slice(), steps = [];
  for(let i = 1; i <= k; i++){ const x = b[i]; let j = i - 1; while(j >= 0 && b[j] > x){ b[j + 1] = b[j]; j--; } b[j + 1] = x; steps.push(`${i}回目：${x} を差し込む → ${b.join(", ")}`); }
  const ans = b.join(", "), sorted = a.slice().sort((x, y) => x - y).join(", ");
  if(ans === sorted || ans === a.join(", ")) return again("insertsort", {shuf, pick});
  const sel = a.slice(); for(let i = 0; i < k; i++){ let m = i; for(let j = i + 1; j < 5; j++) if(sel[j] < sel[m]) m = j; [sel[i], sel[m]] = [sel[m], sel[i]]; }
  const one = a.slice(); { const x = one[1]; let j = 0; while(j >= 0 && one[j] > x){ one[j + 1] = one[j]; j--; } one[j + 1] = x; }
  return {q:`次の配列を昇順に挿入ソートする（1番目を整列済みとして、2番目から差し込む）。${k}回目の差し込みが終わったあとの並びはどれか。`, table:{head:["位置","1","2","3","4","5"], rows:[["値", ...a]]},
   ans, wrongs:(() => { const ins = m => { const c = a.slice(); for(let i = 1; i <= m; i++){ const x = c[i]; let j = i - 1; while(j >= 0 && c[j] > x){ c[j + 1] = c[j]; j--; } c[j + 1] = x; } return c.join(", "); };
     return uniq(ans, [sel.join(", "), sorted, ins(k - 1), ins(k + 1), a.join(", "), a.slice().sort((x, y) => y - x).join(", "), one.join(", ")]).slice(0, 4); })(), steps}; }},
{id:"quicksplit", cat:"basic", name:"クイックソートの1回目の分割", fig:"表",
 expr:"基準値（ピボット）を決め、それより小さいグループと大きいグループに分ける。それぞれをまた同じように分ける",
 why:"大きく2つに分けてから、それぞれを並べる。うまく半分ずつに分かれると速い（平均 O(n log n)）。",
 trap:"小さいグループと大きいグループを逆にする。基準値をどちらかのグループに入れてしまう。",
 gen({shuf}){ const a = shuf([12, 25, 31, 44, 57, 63, 78, 86]).slice(0, 6), p = a[0], L = a.slice(1).filter(x => x < p), G = a.slice(1).filter(x => x > p);
  if(!L.length || !G.length) return again("quicksplit", {shuf});
  const f = (l, g) => `小：${l.join(", ") || "なし"}　大：${g.join(", ") || "なし"}`, ans = f(L, G);
  return {q:`先頭の ${p} を基準値として、クイックソートの1回目の分割を行う（グループ内の順番は元の並びのまま）。正しい分け方はどれか。`, table:{head:["位置","1","2","3","4","5","6"], rows:[["値", ...a]]},
   ans, wrongs:uniq(ans, [f(G, L), f([...L, p], G), f(L, [p, ...G]), f(L.slice().reverse(), G.slice().reverse()), f(a.slice(1, 1 + L.length), a.slice(1 + L.length)), f(a.slice(1).filter(x => x <= p + 20 && x !== p), a.slice(1).filter(x => x > p + 20))]).slice(0, 4),
   steps:[`基準値 ${p} より小さい：${L.join(", ")}`, `基準値 ${p} より大きい：${G.join(", ")}`, "このあと、それぞれのグループをまた同じように分ける"]}; }},
{id:"linkedlist", cat:"basic", name:"連結リストのポインタをたどる", fig:"表",
 expr:"先頭の番地から始め、「次の番地」を順にたどる。表の並び順とリストの順番は関係ない",
 why:"連結リストは、データと次の場所（ポインタ）の組でつながる。途中の追加・削除はポインタを書き換えるだけでよい。",
 trap:"表の上から順番に読んでしまう。",
 gen({shuf, pick, ri}){ const addrs = shuf([10, 20, 30, 40, 50]), data = shuf(["東京","大阪","名古屋","福岡","札幌"]);
  const order = shuf([0, 1, 2, 3, 4]), next = {}; order.forEach((idx, i) => next[addrs[idx]] = i < 4 ? addrs[order[i + 1]] : "NULL");
  const k = ri(2, 4), ans = data[order[k - 1]], rows = addrs.map((ad, i) => [ad, data[i], next[ad]]).sort((x, y) => x[0] - y[0]);
  return {q:`先頭のポインタが ${addrs[order[0]]} の連結リストである。先頭から数えて${k}番目のデータはどれか。`, table:{head:["番地","データ","次の番地"], rows},
   ans, wrongs:uniq(ans, [rows[k - 1][1], data[order[k]] || data[order[0]], data[order[k - 2]], ...data]).slice(0, 4),
   steps:order.slice(0, k).map((idx, i) => `${i + 1}番目：番地${addrs[idx]}「${data[idx]}」→ 次は ${next[addrs[idx]]}`)}; }},
{id:"pagetable", cat:"hw", name:"ページテーブルで仮想アドレスを物理アドレスに変換", fig:"表",
 expr:"ページ番号 ＝ 仮想アドレス ÷ ページサイズ、位置 ＝ 余り → 表でページ番号からページ枠番号を引く → 物理アドレス ＝ 枠番号 × ページサイズ ＋ 位置",
 why:"ページの中の位置は変わらない。どのページ枠に置かれているかだけを表で置き換える。",
 trap:"ページ内の位置（余り）を足し忘れる。仮想アドレスをそのまま答える。",
 gen({ri, shuf}){ const P = 1000, fr = shuf([3, 5, 7, 8, 2]).slice(0, 4), pg = ri(0, 3), off = ri(10, 990), V = pg * P + off, ans = fr[pg] * P + off;
  return {q:`ページサイズ1,000バイトの仮想記憶で、仮想アドレス${n(V)}に対応する物理アドレスはいくつか。`, table:{head:["ページ番号","ページ枠番号"], rows:fr.map((f, i) => [i, f])},
   ans:n(ans), wrongs:uniq(n(ans), [n(V), n(fr[pg] * P), n(fr[(pg + 1) % 4] * P + off), n(fr[pg] + off)]).slice(0, 4),
   steps:[`${n(V)} ÷ 1,000 ＝ ページ${pg}、位置${off}`, `表：ページ${pg} → 枠${fr[pg]}`, `${fr[pg]} × 1,000 ＋ ${off} ＝ ${n(ans)}`]}; }},
{id:"taskstate", cat:"hw", name:"タスクの状態遷移をたどる", fig:"表",
 expr:"実行可能 →（ディスパッチ）→ 実行 →（入出力要求）→ 待ち →（入出力完了）→ 実行可能。実行中に時間切れ → 実行可能",
 why:"CPUを使えるのは実行状態の1つだけ。入出力を待つ間はCPUを手放し、終わったら順番待ちに戻る。",
 trap:"入出力が終わると、すぐ実行状態に戻ると考える（実行可能に戻って順番を待つ）。",
 gen({pick}){ const M = {"実行可能":{"ディスパッチ":"実行"}, "実行":{"入出力要求":"待ち", "時間切れ":"実行可能"}, "待ち":{"入出力完了":"実行可能"}};
  let s = "実行可能"; const ev = [], steps = [];
  for(let i = 0; i < pick([3, 4, 5]); i++){ const e = pick(Object.keys(M[s])); const t = M[s][e]; steps.push(`${s} →（${e}）→ ${t}`); ev.push(e); s = t; }
  return {q:`実行可能状態のタスクに、次のできごとが順に起きた：${ev.join(" → ")}。最後の状態はどれか。`, table:{head:["今の状態","できごと","次の状態"], rows:[["実行可能","ディスパッチ","実行"], ["実行","入出力要求","待ち"], ["実行","時間切れ","実行可能"], ["待ち","入出力完了","実行可能"]]},
   ans:s, wrongs:["実行","実行可能","待ち","終了"].filter(x => x !== s).slice(0, 3), steps}; }},
{id:"lbcap", cat:"sys", name:"負荷分散の構成で、1台止まったときの処理能力", fig:"表",
 expr:"全体の処理能力 ＝ 各サーバの処理能力の合計。1台止まれば、その分を引く",
 why:"負荷分散では、動いているサーバの能力を足し合わせた分だけ処理できる。最悪のケース（いちばん強い1台が止まる）で考える。",
 trap:"止まったサーバの能力を引き忘れる。弱いサーバが止まる場合で考える。",
 gen({pick, shuf}){ const S = shuf([100, 150, 200, 250, 300]).slice(0, pick([3, 4])), sum = S.reduce((a, b) => a + b, 0), mx = Math.max(...S), ans = sum - mx;
  return {q:"負荷分散装置の後ろにサーバを並べた構成である。処理能力が最も高いサーバが1台止まったとき、全体の処理能力は毎秒何件か。", table:{head:["サーバ","処理能力（件/秒）"], rows:S.map((s, i) => [`サーバ${i + 1}`, s])},
   ans:`${ans}件`, wrongs:uniq(`${ans}件`, [`${sum}件`, `${sum - Math.min(...S)}件`, `${mx}件`, `${rr(sum / S.length, 0)}件`]).slice(0, 4),
   steps:[`合計 ${S.join(" ＋ ")} ＝ ${sum}`, `最も高い ${mx} が止まる → ${sum} − ${mx} ＝ ${ans}件/秒`]}; }},
{id:"costperf", cat:"sys", name:"構成案の表から、性能あたりの費用が最も安い案", fig:"表",
 expr:"性能あたりの費用 ＝ 費用 ÷ 処理性能 → いちばん小さい案がコストパフォーマンスがよい",
 why:"安い案は遅く、速い案は高い。1件あたりにならすと公平に比べられる。",
 trap:"費用だけ、または性能だけで選ぶ。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){ const P = shuf(["案A","案B","案C","案D"]).map(nm => ({nm, c:pick([200, 300, 400, 600, 900]), p:pick([100, 150, 200, 300, 500])}));
   P.forEach(x => x.r = x.c / x.p); const s = P.slice().sort((a, b) => a.r - b.r); if(s[0].r === s[1].r) continue;
   const cheap = P.slice().sort((a, b) => a.c - b.c)[0], fast = P.slice().sort((a, b) => b.p - a.p)[0]; if(cheap === s[0] || fast === s[0]) continue;
   return {q:"サーバ構成の案である。処理性能1件/秒あたりの費用が最も安い案はどれか。", table:{head:["案","費用（万円）","処理性能（件/秒）"], rows:P.map(x => [x.nm, x.c, x.p])},
    ans:s[0].nm, wrongs:P.filter(x => x !== s[0]).map(x => x.nm), steps:[...P.map(x => `${x.nm}：${x.c} ÷ ${x.p} ＝ ${rr(x.r, 2)}万円`), `最も安いのは ${s[0].nm}`]}; }
  return again("lbcap", {pick, shuf}); }},
{id:"refint", cat:"db", name:"参照制約（外部キー）で拒否される操作", fig:"表",
 expr:"外部キーの値は、参照先の表の主キーに存在しなければならない。参照されている行は、そのままでは削除できない",
 why:"注文の相手先が存在しない、などの矛盾したデータが入らないようにする（参照整合性）。",
 trap:"参照する側の行を削除する操作も拒否されると考える（参照する側は消してよい）。",
 gen({pick, shuf}){ const C = shuf([101, 102, 103, 104]), used = C.slice(0, 2), unused = C[3], missing = 109;
  const ok1 = `受注表から、顧客${used[0]}の受注を1行削除する`, ok2 = `顧客表に、顧客${missing - 4}を追加する`, ok3 = `受注のない顧客${unused}を、顧客表から削除する`;
  const bad = pick([`受注表に、顧客${missing}の受注を追加する`, `受注のある顧客${used[1]}を、顧客表から削除する`]);
  return {q:"受注表の顧客番号は、顧客表の顧客番号を参照する外部キーである。参照制約によって拒否される操作はどれか。", table:{head:["表","中身"], rows:[["顧客表（顧客番号）", C.slice().sort().join("、")], ["受注表（受注番号：顧客番号）", `A1：${used[0]}、A2：${used[1]}、A3：${used[0]}`]]},
   ans:bad, wrongs:[ok1, ok2, ok3], steps:["参照する側（受注表）に、存在しない顧客は入れられない", "参照されている顧客（受注がある顧客）は、顧客表から消せない", `→ ${bad}`]}; }},
{id:"vlan", cat:"nw", name:"VLANの割当表から、直接通信できる組合せ", fig:"表",
 expr:"同じVLANどうしはスイッチだけで通信できる。違うVLANどうしは、ルータ（L3スイッチ）を通す必要がある",
 why:"VLANは、配線と関係なく、1台のスイッチを論理的に別のネットワークに分ける技術。",
 trap:"つながっているポートが近いだけで、同じネットワークだと考える。",
 gen({pick, shuf}){ const pcs = ["PC1","PC2","PC3","PC4","PC5"];
  for(let t = 0; t < 50; t++){ const v = pcs.map(() => pick([10, 20, 30])), pairs = []; for(let i = 0; i < 5; i++) for(let j = i + 1; j < 5; j++) pairs.push([i, j]);
   const same = pairs.filter(([i, j]) => v[i] === v[j]), diff = pairs.filter(([i, j]) => v[i] !== v[j]); if(!same.length || diff.length < 3) continue;
   const s = pick(same), lab = ([i, j]) => `${pcs[i]} と ${pcs[j]}`;
   return {q:"スイッチのポートに、次のようにVLANを割り当てた。ルータを通さずに直接通信できる組合せはどれか。", table:{head:["端末","ポート","VLAN番号"], rows:pcs.map((p, i) => [p, i + 1, v[i]])},
    ans:lab(s), wrongs:shuf(diff).slice(0, 3).map(lab), steps:[`${lab(s)} はどちらも VLAN${v[s[0]]}`, "ほかの組合せはVLANが違うので、ルータが必要"]}; }
  return again("fwrule2", {pick, shuf}); }},
{id:"pwpolicy", cat:"nw", name:"パスワードの決まりに合うものを選ぶ", fig:"表",
 expr:"決まりを1つずつ確かめる：文字数、文字の種類、利用者IDを含まない、など。1つでも外れたら使えない",
 why:"長く、種類を混ぜ、推測されやすい言葉を避けると、総当たりや推測で破られにくくなる。",
 trap:"一部の条件だけを確かめて選んでしまう。",
 gen({pick, shuf}){ const id = pick(["tanaka","suzuki","yamada"]), num = pick(["2027","4819","7350"]), w = pick(["Sora","Umi","Hoshi"]);
  const good = `${w}${num}k`, cands = [[`${w.toLowerCase()}${num}k`, "英大文字がない"], [`${w}${num.slice(0, 2)}`, "8文字未満"], [`${w.toUpperCase()}${num}K`, "英小文字がない"], [`${id[0].toUpperCase()}${id.slice(1)}${num}`, "利用者IDを含む"]];
  const wr = shuf(cands).slice(0, 3);
  return {q:`利用者ID「${id}」の人が、次の決まりに合うパスワードを選ぶ。決まりにすべて合うものはどれか。`, table:{head:["決まり"], rows:[["8文字以上"], ["英大文字・英小文字・数字をそれぞれ1文字以上含む"], ["利用者IDを含まない（大文字・小文字は区別しない）"]]},
   ans:good, wrongs:wr.map(x => x[0]), steps:[...wr.map(([p, why]) => `${p}：${why}`), `${good}：すべて満たす`]}; }},
{id:"gens", cat:"nw", name:"バックアップの世代管理で戻せる日", fig:"表",
 expr:"n世代管理：新しいバックアップを取るたびに、いちばん古いものを消し、常に最新n個を残す",
 why:"1つだけだと、壊れたデータをそのまま上書きしてしまうことがある。何世代か残せば、前の日に戻せる。",
 trap:"世代数より1つ多く（または少なく）数える。",
 gen({ri, pick}){ const g = pick([3, 4, 5]), d = ri(g + 2, 15), ans = d - g + 1;
  return {q:`毎日夜にバックアップを取り、${g}世代を残す。${d}日目の夜のバックアップが終わった時点で、戻せる最も古いデータは何日目のものか。`, table:{head:["項目","内容"], rows:[["取得", "毎日夜（1日目から）"], ["保存", `新しい順に${g}世代（${g + 1}個目を取ると、いちばん古いものを消す）`]]},
   ans:`${ans}日目`, wrongs:uniq(`${ans}日目`, [`${d - g}日目`, `${ans + 1}日目`, "1日目", `${d - 1}日目`]).slice(0, 4),
   steps:[`残っているのは ${[...Array(g)].map((_, i) => d - g + 1 + i).join("、")}日目の${g}個`, `最も古いのは ${ans}日目`]}; }},
{id:"testprog", cat:"dev", name:"テストの進捗表から消化率・合格率", fig:"表",
 expr:"消化率 ＝ 実施した項目 ÷ 全部の項目　／　合格率 ＝ 合格した項目 ÷ 実施した項目",
 why:"どこまで進んだか（消化率）と、品質はどうか（合格率）は別のものさし。分母が違う点に注意。",
 trap:"合格率の分母を全部の項目にしてしまう。",
 gen({pick, ri}){ const F = ["登録","検索","帳票"].map(f => { const t = pick([40, 50, 60, 80]), d = Math.round(t * pick([0.5, 0.6, 0.75, 1])), p = d - ri(0, Math.min(5, d)); return [f, t, d, p]; });
  const T = F.reduce((a, r) => a + r[1], 0), D = F.reduce((a, r) => a + r[2], 0), P = F.reduce((a, r) => a + r[3], 0), pass = Math.random() < .5, ans = rr((pass ? P / D : D / T) * 100, 1);
  return {q:`テストの進捗表である。全体の${pass ? "合格率（合格 ÷ 実施）" : "消化率（実施 ÷ 全項目）"}は何%か（小数第2位を四捨五入）。`, table:{head:["機能","テスト項目数","実施済み","合格"], rows:F},
   ans:`${ans}%`, wrongs:uniq(`${ans}%`, [`${rr((pass ? P / T : P / D) * 100, 1)}%`, `${rr((pass ? D / T : P / T) * 100, 1)}%`, `${rr(ans + 5, 1)}%`, `${rr(100 - ans, 1)}%`]).slice(0, 4),
   steps:[`合計：項目 ${T}、実施 ${D}、合格 ${P}`, pass ? `${P} ÷ ${D} ＝ ${ans}%` : `${D} ÷ ${T} ＝ ${ans}%`]}; }},
{id:"staffpeak", cat:"mgmt", name:"作業の日程表から、同時に必要な最大人数", fig:"表",
 expr:"日ごとに、その日に行っている作業の人数を足す（山積み）→ いちばん大きい日の人数",
 why:"同じ日に重なる作業の人数を足さないと、人が足りない日が出る。",
 trap:"全部の作業の人数を足してしまう。重ならない作業まで足す。",
 gen({ri, pick}){ const W = ["要件定義","設計","製造","テスト"].map((nm, i) => { const s = ri(1, 6), e = s + ri(2, 5); return [nm, s, e, pick([2, 3, 4, 5])]; });
  let mx = 0, dd = 0; for(let d = 1; d <= 12; d++){ const c = W.filter(w => w[1] <= d && d <= w[2]).reduce((a, w) => a + w[3], 0); if(c > mx){ mx = c; dd = d; } }
  const all = W.reduce((a, w) => a + w[3], 0); if(mx === all) return again("staffpeak", {ri, pick});
  return {q:"作業の日程と人数の表である。同時に必要になる人数は最大何人か（開始日と終了日を含む）。", table:{head:["作業","開始日","終了日","人数"], rows:W.map(w => [w[0], `${w[1]}日目`, `${w[2]}日目`, `${w[3]}人`])},
   ans:`${mx}人`, wrongs:uniq(`${mx}人`, [`${all}人`, `${Math.max(...W.map(w => w[3]))}人`, `${mx - 1}人`, `${mx + 1}人`]).slice(0, 4),
   steps:[`${dd}日目に行っている作業：${W.filter(w => w[1] <= dd && dd <= w[2]).map(w => `${w[0]}${w[3]}人`).join("、")}`, `合計 ${mx}人がいちばん多い`]}; }},
{id:"mttrtbl", cat:"mgmt", name:"障害記録の表から平均復旧時間", fig:"表",
 expr:"平均復旧時間（MTTR）＝ 復旧にかかった時間の合計 ÷ 障害の回数",
 why:"1回ごとの「発生から復旧まで」を出してから平均する。",
 trap:"発生時刻どうし、復旧時刻どうしを引いてしまう。",
 gen({ri}){ const R = [...Array(4)].map(() => { const h = ri(8, 17), m = ri(0, 5) * 10, dur = ri(1, 9) * 10; const t2 = h * 60 + m + dur; return [`${h}:${String(m).padStart(2, "0")}`, `${Math.floor(t2 / 60)}:${String(t2 % 60).padStart(2, "0")}`, dur]; });
  const sum = R.reduce((a, r) => a + r[2], 0), ans = rr(sum / 4, 1);
  return {q:"今月の障害の記録である。平均復旧時間は何分か。", table:{head:["障害","発生時刻","復旧時刻"], rows:R.map((r, i) => [`${i + 1}回目`, r[0], r[1]])},
   ans:`${ans}分`, wrongs:uniq(`${ans}分`, [`${sum}分`, `${Math.max(...R.map(r => r[2]))}分`, `${rr(sum / 3, 1)}分`, `${rr(ans + 10, 1)}分`]).slice(0, 4),
   steps:[...R.map((r, i) => `${i + 1}回目：${r[0]} → ${r[1]} ＝ ${r[2]}分`), `合計 ${sum}分 ÷ 4回 ＝ ${ans}分`]}; }},
{id:"oplev", cat:"st", name:"売上が増えたときの営業利益の増え方（営業レバレッジ）", fig:"表",
 expr:"新しい利益 ＝（売上 − 変動費）×（1 ＋ 増加率）− 固定費 → 利益の増加率 ＝（新 − 旧）÷ 旧",
 why:"固定費は売上が増えても変わらないので、利益は売上より大きな割合で増える。",
 trap:"利益も売上と同じ割合（10%）だけ増えると考える。",
 gen({pick}){ const S = pick([1000, 2000]), vr = pick([0.4, 0.5, 0.6]), F = S * pick([0.2, 0.25, 0.3]), g = pick([0.1, 0.2]), old = S * (1 - vr) - F, nw = S * (1 - vr) * (1 + g) - F, ans = rr((nw - old) / old * 100, 1);
  if(old <= 0) return again("oplev", {pick});
  return {q:`次の会社で、売上高が${g * 100}%増えると、営業利益は何%増えるか（変動費率は変わらない）。`, table:{head:["項目","金額"], rows:[["売上高", `${n(S)}万円`], ["変動費", `${n(S * vr)}万円`], ["固定費", `${n(F)}万円`]]},
   ans:`${ans}%`, wrongs:uniq(`${ans}%`, [`${g * 100}%`, `${rr(g * 100 * (1 - vr), 1)}%`, `${rr(ans / 2, 1)}%`, `${rr(ans + 10, 1)}%`]).slice(0, 4),
   steps:[`今の利益：${n(S)} − ${n(S * vr)} − ${n(F)} ＝ ${n(old)}`, `売上${g * 100}%増：${n(S * (1 - vr))} × ${1 + g} − ${n(F)} ＝ ${n(rr(nw, 1))}`, `(${n(rr(nw, 1))} − ${n(old)}) ÷ ${n(old)} ＝ ${ans}%`]}; }},
];
/* vlan の予備（ほぼ使われない） */
R4.push({id:"fwrule2", hidden:true, gen:T => R4.find(x => x.id === "gens").gen(T)});
if(typeof CB_TABLE !== "undefined") R4.filter(x => !x.hidden).forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算5テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"busrate", cat:"hw", lv:"make", name:"バスの転送速度", expr:"転送速度 ＝ バス幅（バイト）× クロック周波数 ×（1クロックに送る回数）",
   when:"「バス幅64ビット、クロック100MHzのバスの最大転送速度は」。", why:"1回に送れる量（幅）と、1秒に送る回数（周波数）を掛ける。",
   ex:{q:"64ビット、100MHz", steps:["64ビット ＝ 8バイト","8 × 100M"], a:"800Mバイト/秒"}, trap:"ビットをバイトに直し忘れる。", kw:["バス幅"]},
  {id:"colordepth", cat:"basic", lv:"make", name:"色数とビット数", expr:"nビットで表せる色 ＝ 2ⁿ 色　／　フルカラー ＝ 24ビット（RGB各8ビット）＝ 約1,677万色",
   when:"「1画素を8ビットで表すと何色か」「65,536色を表すには何ビット必要か」。", why:"1ビット増えるごとに、表せる色は2倍になる。",
   ex:{q:"1画素16ビット", steps:["2¹⁶"], a:"65,536色"}, trap:"ビット数 × 2 としてしまう。", kw:["色を表","何色","色数"]},
  {id:"disktrans", cat:"hw", lv:"make", name:"ディスクのデータ転送速度", expr:"データ転送速度 ＝ 1トラックの容量 × 1秒の回転数（回転数/分 ÷ 60）",
   when:"「1トラック50kバイト、6,000回転/分のディスクのデータ転送速度は」。", why:"1回転で1トラック分を読めるので、1秒に何回転するかを掛ける。",
   ex:{q:"50kバイト、6,000回転/分", steps:["6,000 ÷ 60 ＝ 100回転/秒","50 × 100"], a:"5,000kバイト/秒"}, trap:"60で割り忘れる。", kw:["データ転送速度","1トラック"]},
  {id:"logsize", cat:"sys", lv:"make", name:"ログの保存に必要な容量", expr:"容量 ＝ 1件の大きさ × 1日の件数 × 保存日数",
   when:"「1件200バイトのログが1日100万件。90日保存するのに必要な容量は」。", why:"毎日同じだけ増えるので、1日分を出してから日数を掛ける。",
   ex:{q:"200バイト、100万件/日、90日", steps:["1日 200 × 100万 ＝ 200Mバイト","× 90"], a:"18Gバイト"}, trap:"MとGの換算を間違える。", kw:["保存","ログ","1日に"]},
  {id:"yoy", cat:"st", lv:"make", name:"前年比・増加率", expr:"増加率 ＝（今年 − 前年）÷ 前年 × 100　／　前年比 ＝ 今年 ÷ 前年 × 100",
   when:"「売上が800万円から1,000万円になった。増加率は」。", why:"どれだけ増えたかを、もとの大きさ（前年）と比べる。",
   ex:{q:"800 → 1,000", steps:["(1,000 − 800) ÷ 800 ＝ 0.25"], a:"25%増（前年比125%）"}, trap:"今年の値で割ってしまう（20%になる）。", kw:["前年比","増加率","伸び率"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  busrate(){ const w = pick([16, 32, 64, 128]), f = pick([33, 66, 100, 133, 200]), x = pick([1, 1, 2]), ans = w / 8 * f * x;
    return {q:`バス幅${w}ビット、クロック周波数${f}MHz${x === 2 ? "、1クロックに2回転送する" : ""}バスの最大転送速度は何Mバイト/秒か。`, ans:`${n(ans)}Mバイト/秒`, wrongs:[`${n(w * f * x)}Mバイト/秒`, `${n(ans / x === ans ? ans * 2 : ans / x)}Mバイト/秒`, `${n(rr(f / w, 2))}Mバイト/秒`],
      steps:[`${w}ビット ＝ ${w / 8}バイト`, `${w / 8} × ${f}M${x === 2 ? " × 2" : ""} ＝ ${n(ans)}Mバイト/秒`]}; },
  colordepth(){ const b = pick([4, 8, 12, 16, 24]), rev = Math.random() < .4;
    if(rev){ const c = 2 ** b; return {q:`${n(c)}色を区別して表すには、1画素あたり最低何ビット必要か。`, ans:`${b}ビット`, wrongs:[`${b + 1}ビット`, `${b - 1}ビット`, `${b * 2}ビット`], steps:[`2^${b} ＝ ${n(c)}`, `→ ${b}ビット`]}; }
    return {q:`1画素を${b}ビットで表すと、何色を表せるか。`, ans:`${n(2 ** b)}色`, wrongs:[`${n(b * 2)}色`, `${n(2 ** (b - 1))}色`, `${n(b ** 2)}色`], steps:[`2^${b} ＝ ${n(2 ** b)}色`]}; },
  disktrans(){ const k = pick([20, 40, 50, 100]), rpm = pick([3000, 6000, 7200, 12000]), ans = rr(k * rpm / 60, 0);
    return {q:`1トラックの容量${k}kバイト、回転数${n(rpm)}回転/分の磁気ディスクのデータ転送速度は何kバイト/秒か。`, ans:`${n(ans)}kバイト/秒`, wrongs:[`${n(k * rpm)}kバイト/秒`, `${n(rr(k * rpm / 60 / 2, 0))}kバイト/秒`, `${n(rr(k * 60 / rpm, 2))}kバイト/秒`],
      steps:[`${n(rpm)} ÷ 60 ＝ ${rr(rpm / 60, 1)}回転/秒`, `${k} × ${rr(rpm / 60, 1)} ＝ ${n(ans)}kバイト/秒`]}; },
  logsize(){ const b = pick([100, 200, 500]), c = pick([10, 50, 100, 200]), d = pick([30, 90, 180, 365]), ans = rr(b * c * d / 1000, 2);
    return {q:`1件${b}バイトのログが1日${c}万件出る。${d}日分を保存するのに必要な容量は何Gバイトか（1G＝10⁹）。`, ans:`${n(ans)}Gバイト`, wrongs:[`${n(rr(b * c / 1000, 2))}Gバイト`, `${n(rr(b * c * d / 100000, 4))}Gバイト`, `${n(rr(b * c * d / 1000 * 8, 2))}Gバイト`],
      steps:[`1日：${b} × ${c}万 ＝ ${n(b * c * 10000)}バイト`, `× ${d}日 ＝ ${n(b * c * 10000 * d)}バイト`, `＝ ${n(ans)}Gバイト`]}; },
  yoy(){ const a = pick([400, 500, 800, 1000, 1200]), g = pick([0.1, 0.2, 0.25, -0.1, -0.2, 0.5]), b = rr(a * (1 + g), 0), ans = rr((b - a) / a * 100, 1);
    return {q:`売上高が前年の${n(a)}万円から、今年${n(b)}万円になった。増加率は何%か（減った場合はマイナス）。`, ans:`${ans}%`, wrongs:[`${rr((b - a) / b * 100, 1)}%`, `${rr(b / a * 100, 1)}%`, `${rr(-ans, 1)}%`],
      steps:[`(${n(b)} − ${n(a)}) ÷ ${n(a)} ＝ ${rr((b - a) / a, 3)}`, `＝ ${ans}%`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    busrate: svg(100, [...Array(8)].map((_, i) => R(20, 10 + i * 8, 100, 6, C.b)).join("") + T(70, 86, "幅 64ビット ＝ 8バイト", {fs:10}) + T(220, 34, "× 1秒に100M回", {fs:12}) + T(220, 58, "＝ 800Mバイト/秒", {fs:13, c:C.r}), "バスの転送速度"),
    colordepth: svg(100, [1, 2, 3].map((b, k) => [...Array(2 ** b)].map((_, i) => R(20 + k * 100 + (i % 4) * 20, 10 + Math.floor(i / 4) * 20, 16, 16, `hsl(${i * 360 / 2 ** b},65%,50%)`, 1)).join("") + T(55 + k * 100, 66, `${b}ビット`, {fs:11}) + T(55 + k * 100, 82, `${2 ** b}色`, {fs:12, c:C.r})).join(""), "色数"),
    disktrans: svg(100, `<circle cx="70" cy="50" r="38" fill="none" stroke="${C.b}" stroke-width="3"/><circle cx="70" cy="50" r="6" fill="${C.gray}"/>` + T(70, 96, "1回転で1トラック", {fs:10}) + T(220, 34, "50kバイト × 100回転/秒", {fs:11}) + T(220, 58, "＝ 5,000kバイト/秒", {fs:13, c:C.r}), "ディスクの転送速度"),
    logsize: svg(100, [...Array(6)].map((_, i) => B(14 + i * 50, 14, 44, 30, C.b, "1日", 10)).join("") + T(160, 66, "1件 × 件数/日 × 日数", {fs:12}) + T(160, 86, "200 × 100万 × 90 ＝ 18Gバイト", {fs:11, c:C.r}), "ログの容量"),
    yoy: svg(100, R(40, 30, 60, 50, C.gray) + T(70, 24, "前年 800", {fs:11}) + R(180, 18, 60, 62, C.b) + R(180, 18, 60, 12, C.r) + T(210, 12, "今年 1,000", {fs:11}) + T(270, 30, "＋200", {fs:11, c:C.r, a:"start"}) + T(160, 96, "200 ÷ 800（前年で割る）＝ 25%増", {fs:11, c:C.r}), "増加率"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
