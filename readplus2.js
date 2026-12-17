/* 第6弾：読み取り系15テーマ ＋ 計算7テーマ（総まとめ・公式ずかん・計算ドリル） */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
let R2;
const again = (id, T) => R2.find(x => x.id === id).gen(T);

R2 = [
{id:"binsearch", cat:"basic", name:"2分探索で見つかるまでの比較回数", fig:"表",
 expr:"真ん中 ＝（下端 ＋ 上端）÷ 2（切り捨て）と比べる → 小さければ左半分、大きければ右半分に絞る",
 why:"1回比べるごとに探す範囲が半分になる。表の番号を使って、下端と上端を毎回書き直す。",
 trap:"真ん中の位置を切り上げてしまう。前から順に数える線形探索と混同する。",
 gen({ri, pick}){ const st = pick([3, 4, 5]), a = [...Array(15)].map((_, i) => (i + 1) * st + i), tgtI = ri(0, 14), tgt = a[tgtI];
  let lo = 0, hi = 14, c = 0; const steps = [];
  while(lo <= hi){ const m = Math.floor((lo + hi) / 2); c++; steps.push(`${c}回目：${lo + 1}〜${hi + 1}番の真ん中 ${m + 1}番（${a[m]}）と比べる${a[m] === tgt ? " → 見つかった" : a[m] < tgt ? " → 右へ" : " → 左へ"}`); if(a[m] === tgt) break; if(a[m] < tgt) lo = m + 1; else hi = m - 1; }
  return {q:`昇順に並んだ次の15個のデータから、2分探索で ${tgt} を探す。見つかるまでに何回比較するか。`, table:{head:["番号", ...[...Array(8)].map((_, i) => i + 1)], rows:[["値", ...a.slice(0, 8)], ["番号", ...[9, 10, 11, 12, 13, 14, 15, "−"]], ["値", ...a.slice(8), "−"]]},
   ans:`${c}回`, wrongs:uniq(`${c}回`, [`${tgtI + 1}回`, `${c + 1}回`, "4回", `${Math.max(1, c - 1)}回`, "15回"]), steps}; }},
{id:"codelen", cat:"basic", name:"符号表から平均符号長", fig:"表",
 expr:"平均符号長 ＝ Σ（出現確率 × 符号の長さ）",
 why:"よく出る文字ほど短い符号にすると、平均の長さが短くなる（ハフマン符号の考え方）。",
 trap:"符号の長さを単純に平均する（確率で重みを付けない）。",
 gen({pick}){ const P = pick([[0.5, 0.25, 0.125, 0.125], [0.4, 0.3, 0.2, 0.1], [0.6, 0.2, 0.1, 0.1], [0.4, 0.4, 0.1, 0.1], [0.7, 0.1, 0.1, 0.1]]), code = ["0", "10", "110", "111"];
  const avg = rr(P.reduce((s, p, i) => s + p * code[i].length, 0), 3);
  return {q:"4種類の文字を、出現確率に応じて次の符号で表す。1文字あたりの平均符号長は何ビットか。", table:{head:["文字","出現確率","符号"], rows:["A","B","C","D"].map((c, i) => [c, P[i], code[i]])},
   ans:`${avg}ビット`, wrongs:uniq(`${avg}ビット`, ["2.25ビット", "2ビット", "9ビット", `${rr(avg + 0.25, 3)}ビット`]),
   steps:[P.map((p, i) => `${p}×${code[i].length}`).join(" ＋ ") + ` ＝ ${avg}`, "固定長なら4種類で2ビット必要。可変長にすると短くなる"]}; }},
{id:"adjmat", cat:"basic", name:"隣接行列から辺の数・次数を読む", fig:"表",
 expr:"無向グラフの隣接行列：1 ＝ 辺がある。辺の数 ＝ 1の数 ÷ 2（AB と BA を2回数えるため）。次数 ＝ その行の1の数",
 why:"行と列の両方に同じ辺が出てくるので、全体の1の数は辺の2倍になる。",
 trap:"1の数をそのまま辺の数にしてしまう。",
 gen({ri, pick}){ const N = ["A","B","C","D","E"], M = N.map(() => N.map(() => 0));
  for(let i = 0; i < 5; i++) for(let j = i + 1; j < 5; j++) if(ri(0, 1)){ M[i][j] = 1; M[j][i] = 1; }
  const ones = M.flat().reduce((a, b) => a + b, 0); if(ones < 6) return again("adjmat", {ri, pick});
  const deg = M.map(r => r.reduce((a, b) => a + b, 0)), askDeg = Math.random() < .5, k = ri(0, 4);
  const ans = askDeg ? `${deg[k]}` : `${ones / 2}`;
  return {q:askDeg ? `無向グラフの隣接行列である。頂点${N[k]}の次数（つながっている辺の数）はいくつか。` : "無向グラフの隣接行列である。辺は全部で何本あるか。", table:{head:["", ...N], rows:N.map((x, i) => [x, ...M[i]])},
   ans:`${ans}本`, wrongs:uniq(`${ans}本`, askDeg ? [`${ones / 2}本`, `${deg[(k + 1) % 5]}本`, `${deg[k] * 2}本`, `${deg[k] + 1}本`] : [`${ones}本`, `${ones / 2 + 1}本`, `${Math.max(...deg)}本`, `${ones / 2 - 1}本`]),
   steps:askDeg ? [`${N[k]}の行の1を数える：${M[k].join(" ")}`, `→ ${deg[k]}本`] : [`1の数 ${ones}個`, `辺は2回数えているので ÷2 → ${ones / 2}本`]}; }},
{id:"memalloc", cat:"hw", name:"空き領域の表から割り当てる場所（ファーストフィット・ベストフィット）", fig:"表",
 expr:"ファーストフィット：先頭から見て最初に入る空き　／　ベストフィット：入る空きの中でいちばん小さいもの",
 why:"ファーストフィットは探すのが速い。ベストフィットは大きな空きを残せる。",
 trap:"ベストフィットで「いちばん大きい空き」を選ぶ（それはワーストフィット）。",
 gen({ri, pick, shuf}){ for(let t = 0; t < 30; t++){
   const sizes = shuf([10, 30, 50, 80, 120, 200]).slice(0, 5), req = pick([25, 40, 60, 70, 100]), fits = sizes.map((s, i) => [s, i]).filter(([s]) => s >= req);
   if(fits.length < 2) continue; const first = fits[0][1], best = fits.slice().sort((a, b) => a[0] - b[0])[0][1]; if(first === best) continue;
   const ff = Math.random() < .5, ans = ff ? first : best, lab = i => `ブロック${i + 1}（${sizes[i]}kバイト）`;
   const worst = fits.slice().sort((a, b) => b[0] - a[0])[0][1];
   return {q:`次の空き領域に、${req}kバイトを${ff ? "ファーストフィット" : "ベストフィット"}方式で割り当てる。どのブロックが使われるか。`, table:{head:["ブロック","空きの大きさ"], rows:sizes.map((s, i) => [`ブロック${i + 1}`, `${s}kバイト`])},
    ans:lab(ans), wrongs:uniq(lab(ans), [lab(ff ? best : first), lab(worst), ...sizes.map((_, i) => lab(i))]).slice(0, 4),
    steps:[`${req}kバイト以上の空き：${fits.map(([s, i]) => lab(i)).join("、")}`, ff ? `先頭から見て最初に入るのは ${lab(first)}` : `入る中でいちばん小さいのは ${lab(best)}`]}; }
  return again("binsearch", {ri, pick, shuf}); }},
{id:"addrmode", cat:"hw", name:"アドレス指定方式で読み出される値", fig:"表",
 expr:"即値：書いてある数そのもの／直接：その番地の中身／間接：その番地の中身を番地として、もう一度読む／指標（インデックス）：番地＋指標レジスタの番地の中身",
 why:"命令に書いた数を「値」「番地」「番地の番地」のどれとして使うかの違い。",
 trap:"直接と間接を逆にする。即値は主記憶を読まない。",
 gen({ri, pick, shuf}){ const base = pick([100, 200, 300]), vals = shuf([...Array(8)].map((_, i) => base + 1 + i)).slice(0, 6), ops = 2, X = pick([1, 2, 3]);
  const mem = {}; [0, 1, 2, 3, 4, 5].forEach(i => mem[base + i] = i === ops ? base + pick([0, 1, 4, 5].filter(v => v !== ops)) : vals[i]);
  const a = base + ops, val = {"即値":a, "直接":mem[a], "間接":mem[mem[a]], "指標":mem[a + X]};
  if(new Set(Object.values(val)).size < 4 || mem[a + X] === undefined || mem[mem[a]] === undefined) return again("addrmode", {ri, pick, shuf});
  const mode = pick(Object.keys(val)), ans = String(val[mode]);
  return {q:`命令のアドレス部が ${a}、指標レジスタの値が ${X} である。${mode}${mode === "指標" ? "（インデックス）" : ""}アドレス指定方式で読み出される値はどれか。`, table:{head:["番地","内容"], rows:[0, 1, 2, 3, 4, 5].map(i => [base + i, mem[base + i]])},
   ans, wrongs:uniq(ans, Object.values(val)),
   steps:[`即値：${a}`, `直接：${a}番地の中身 ${mem[a]}`, `間接：${mem[a]}番地の中身 ${val["間接"]}`, `指標：${a}＋${X}＝${a + X}番地の中身 ${val["指標"]}`, `→ ${mode}は ${ans}`]}; }},
{id:"queuetbl", cat:"sys", name:"到着と処理の表から平均待ち時間（M/M/1）", fig:"表",
 expr:"利用率 ρ ＝ 平均処理時間 ÷ 平均到着間隔　／　平均待ち時間 ＝ ρ ÷（1 − ρ）× 平均処理時間　／　応答時間 ＝ 待ち時間 ＋ 処理時間",
 why:"窓口が混むほど（ρ が1に近いほど）待ち時間は急に長くなる。",
 trap:"待ち時間と応答時間（待ち＋処理）を取り違える。",
 gen({pick}){ const [s, a] = pick([[2, 4], [3, 4], [1, 5], [4, 5], [2, 10], [6, 8]]), rho = s / a, wq = rr(rho / (1 - rho) * s, 2), resp = rr(wq + s, 2), askR = Math.random() < .4, ans = askR ? resp : wq;
  return {q:`窓口が1つの処理で、表の値のとき、平均${askR ? "応答時間（待ち時間＋処理時間）" : "待ち時間"}は何秒か（M/M/1 とする）。`, table:{head:["項目","値"], rows:[["平均到着間隔", `${a}秒`], ["平均処理時間", `${s}秒`]]},
   ans:`${ans}秒`, wrongs:uniq(`${ans}秒`, [`${askR ? wq : resp}秒`, `${rr(rho, 2)}秒`, `${rr(rho * s, 2)}秒`, `${rr(a - s, 2)}秒`]),
   steps:[`ρ ＝ ${s} ÷ ${a} ＝ ${rr(rho, 2)}`, `待ち時間 ＝ ${rr(rho, 2)} ÷ ${rr(1 - rho, 2)} × ${s} ＝ ${wq}秒`, askR ? `応答時間 ＝ ${wq} ＋ ${s} ＝ ${resp}秒` : "（応答時間なら処理時間も足す）"]}; }},
{id:"keyfind", cat:"db", name:"表のデータから主キーにできる列を選ぶ", fig:"表",
 expr:"主キーにできる列：値が重複しない、かつ NULL（空）がない",
 why:"主キーは1行を必ず1つに決める名札。同じ値が2つあったり、空があったりすると決められない。",
 trap:"今は重複していないが NULL がある列を選ぶ。",
 gen({ri, pick, shuf}){ const cols = shuf(["会員ID","メール","氏名","電話番号"]), key = ri(0, 3);
  const rows = [...Array(5)].map((_, r) => cols.map((c, i) => i === key ? `${c[0]}${100 + r * 7}` : null));
  cols.forEach((c, i) => { if(i === key) return; const dup = ri(0, 1); for(let r = 0; r < 5; r++) rows[r][i] = `${c[0]}${200 + r}`; if(dup){ rows[4][i] = rows[1][i]; } else rows[ri(0, 4)][i] = "NULL"; });
  return {q:"次の表で、この列だけで主キーにできるものはどれか。", table:{head:cols, rows}, ans:cols[key], wrongs:cols.filter((_, i) => i !== key),
   steps:cols.map((c, i) => i === key ? `${c}：重複もNULLもない → 主キーにできる` : rows.some(r => r[i] === "NULL") ? `${c}：NULLがある` : `${c}：同じ値がある`)}; }},
{id:"recover", cat:"db", name:"障害回復：チェックポイントとトランザクションの表", fig:"表",
 expr:"障害の後：チェックポイント後にコミット済み → ロールフォワード（やり直す）／コミットしていない → ロールバック（取り消す）／チェックポイント前にコミット済み → 何もしない",
 why:"チェックポイントまでの更新はディスクに書かれている。その後にコミットした分は書き直し、終わっていない分は取り消す。",
 trap:"チェックポイントより前にコミットした処理までやり直してしまう。",
 gen({ri, pick, shuf}){ const cp = 5, fail = 10; const kinds = shuf(["none", "redo", "undo", pick(["redo", "undo"])]);
  const T = kinds.map((k, i) => { const st = k === "none" ? ri(1, 2) : ri(2, 8); const cm = k === "none" ? ri(st + 1, 4) : k === "redo" ? ri(Math.max(st + 1, 6), 9) : null; return {nm:`T${i + 1}`, k, st, cm}; });
  const ask = pick(["undo", "redo"]), sel = T.filter(t => t.k === ask).map(t => t.nm), A = sel.join("、") || "なし";
  const others = [T.filter(t => t.k === (ask === "undo" ? "redo" : "undo")).map(t => t.nm), T.filter(t => t.k !== "none").map(t => t.nm), T.filter(t => t.k === "none").map(t => t.nm), T.map(t => t.nm)];
  return {q:`時刻${cp}にチェックポイントを取り、時刻${fail}にシステム障害が起きた。再起動時に${ask === "undo" ? "ロールバック（取り消す）" : "ロールフォワード（やり直す）"}するトランザクションはどれか。`,
   table:{head:["トランザクション","開始","コミット"], rows:T.map(t => [t.nm, `時刻${t.st}`, t.cm ? `時刻${t.cm}` : "コミット前に障害"])},
   ans:A, wrongs:uniq(A, [...others.map(x => x.join("、") || "なし"), "なし", T[0].nm, T[3].nm]).slice(0, 4),
   steps:T.map(t => `${t.nm}：${t.k === "none" ? "チェックポイント前にコミット → 何もしない" : t.k === "redo" ? "チェックポイント後にコミット → ロールフォワード" : "コミットしていない → ロールバック"}`)}; }},
{id:"subnetplan", cat:"nw", name:"必要な台数から、部署ごとのプレフィックスを決める", fig:"表",
 expr:"必要なアドレス数 ＝ 台数 ＋ 2（ネットワーク・ブロードキャスト）→ それ以上になる最小の 2ᵏ → プレフィックス ＝ 32 − k",
 why:"ホスト部が k ビットなら 2ᵏ − 2 台つなげる。足りる中でいちばん小さい k を選ぶとアドレスを無駄にしない。",
 trap:"＋2 を忘れて小さすぎる区画を選ぶ。",
 gen({pick, shuf}){ const D = shuf([["営業", pick([25, 30, 50, 60])], ["開発", pick([100, 120, 126, 130])], ["総務", pick([6, 10, 14, 20])]]), t = pick(D);
  const k = Math.ceil(Math.log2(t[1] + 2)), ans = `/${32 - k}`;
  return {q:`次の部署ごとにサブネットを作る。${t[0]}部に割り当てる、最も小さいサブネットのプレフィックス長はどれか。`, table:{head:["部署","必要な台数"], rows:D.map(d => [d[0], `${d[1]}台`])},
   ans, wrongs:uniq(ans, [`/${33 - k}`, `/${31 - k}`, "/24", `/${32 - Math.ceil(Math.log2(t[1]))}`, "/28"]).slice(0, 4),
   steps:[`${t[1]} ＋ 2 ＝ ${t[1] + 2}個のアドレスが必要`, `2^${k} ＝ ${2 ** k} ≥ ${t[1] + 2}（2^${k - 1} ＝ ${2 ** (k - 1)} では足りない）`, `32 − ${k} ＝ ${32 - k}`]}; }},
{id:"napt", cat:"nw", name:"NAPTの変換表で、届いたパケットの転送先", fig:"表",
 expr:"外から届いたパケットの宛先ポート番号で変換表を引き、内部のIPアドレスとポートに書き換えて届ける",
 why:"NAPTは1つのグローバルアドレスを、ポート番号で見分けて複数の端末で共有する。",
 trap:"宛先IPアドレスだけで決めようとする（全員同じグローバルアドレスなので決まらない）。",
 gen({ri, pick, shuf}){ const ports = shuf([10001, 10002, 10003, 20001, 20002]).slice(0, 3), rows = ports.map((p, i) => [`192.168.1.${10 + i * 5}:${pick([5000, 5100, 6000])}`, `203.0.113.1:${p}`]);
  const known = Math.random() < .75, i = ri(0, 2), dstP = known ? ports[i] : 30000, ans = known ? rows[i][0] : "変換表にないので破棄する";
  return {q:`ルータが次のNAPT変換表を持つ。インターネットから宛先 203.0.113.1:${dstP} のパケットが届いた。どこへ転送するか。`, table:{head:["内部（IPアドレス:ポート）","外部（IPアドレス:ポート）"], rows},
   ans, wrongs:uniq(ans, [...rows.map(r => r[0]), "変換表にないので破棄する", "内部の全端末に送る"]).slice(0, 4),
   steps:known ? [`宛先ポート ${dstP} を外部の列から探す`, `→ 内部 ${rows[i][0]} に書き換えて届ける`] : [`ポート ${dstP} は変換表にない`, "内部から始めた通信ではないので破棄する"]}; }},
{id:"acl", cat:"nw", name:"アクセス権限の表から、操作できる組合せ", fig:"表",
 expr:"表の交点が許可を表す：R ＝ 読む、W ＝ 書く、− ＝ 権限なし（RWは読み書き両方）",
 why:"利用者ごと・ファイルごとに必要な権限だけを与える（最小権限）。表の行と列の交点を見るだけで判断できる。",
 trap:"R だけの利用者も書き込めると考える。",
 gen({ri, pick}){ const U = ["山田","佐藤","鈴木"], Fs = ["売上表","人事表","手順書"], P = U.map(() => Fs.map(() => pick(["RW","R","R","−"])));
  const op = pick(["書き込み", "読み出し"]), can = (u, f) => op === "書き込み" ? P[u][f] === "RW" : P[u][f] !== "−";
  const yes = [], no = []; U.forEach((_, u) => Fs.forEach((_, f) => (can(u, f) ? yes : no).push(`${U[u]}さんが${Fs[f]}を`)));
  if(!yes.length || no.length < 3) return again("acl", {ri, pick});
  const ans = pick(yes);
  return {q:`次のアクセス権限の表で、${op}ができるものはどれか。`, table:{head:["利用者＼ファイル", ...Fs], rows:U.map((u, i) => [u, ...P[i]])},
   ans:ans + op, wrongs:no.sort(() => Math.random() - .5).slice(0, 3).map(x => x + op),
   steps:[op === "書き込み" ? "書き込めるのは RW のマスだけ" : "読み出せるのは R か RW のマス", `${ans}：${P[U.indexOf(ans.split("さんが")[0])][Fs.indexOf(ans.split("さんが")[1].replace(/を$/, ""))]}`]}; }},
{id:"loginlog", cat:"nw", name:"ログイン記録から不正アクセスの疑いを見つける", fig:"表",
 expr:"同じ送信元から短い時間にログイン失敗が続く → パスワードを当てようとする攻撃（総当たり・辞書攻撃）の疑い",
 why:"記録（ログ）を送信元ごとに数えると、ふつうの打ち間違いと攻撃を見分けられる。",
 trap:"成功した回数で判断する。失敗の回数と時間の近さを見る。",
 gen({ri, pick, shuf}){ const ips = shuf(["198.51.100.7","198.51.100.23","203.0.113.5","192.0.2.44"]), bad = ips[0];
  const rows = []; let t = 0;
  for(let i = 0; i < 4; i++) rows.push([`10:${String(10 + i).padStart(2, "0")}`, bad, "失敗"]);
  ips.slice(1).forEach(ip => { const k = ri(1, 2); for(let i = 0; i < k; i++) rows.push([`10:${String(ri(0, 40)).padStart(2, "0")}`, ip, i === k - 1 ? "成功" : "失敗"]); });
  rows.sort((a, b) => a[0] < b[0] ? -1 : 1);
  return {q:"「同じ送信元から3回以上続けてログインに失敗したら、不正アクセスの疑いとして調べる」というルールがある。調べる送信元はどれか。", table:{head:["時刻","送信元IPアドレス","結果"], rows},
   ans:bad, wrongs:[...ips.slice(1), "該当なし"].slice(0, 3).concat(["該当なし"]).filter((x, i, a) => a.indexOf(x) === i),
   steps:ips.map(ip => `${ip}：失敗 ${rows.filter(r => r[1] === ip && r[2] === "失敗").length}回`).concat([`3回以上続けて失敗 → ${bad}`])}; }},
{id:"bugcurve", cat:"dev", name:"バグ発見数の推移表を読む", fig:"表",
 expr:"累積バグ数 ＝ その日までの発見数の合計　／　1日の発見数が減って累積が横ばい → 品質が安定してきた（収束）",
 why:"テストを進めると、見つかるバグは少しずつ減る。累積の線が寝てきたら、残りのバグが少ないと判断できる。",
 trap:"その日の発見数と累積を取り違える。",
 gen({ri}){ let v = ri(14, 20); const d = [...Array(6)].map((_, i) => { const x = Math.max(0, v); v = Math.round(v * (0.5 + Math.random() * 0.35)); return x; });
  const k = ri(3, 6), cum = d.slice(0, k).reduce((a, b) => a + b, 0);
  return {q:`テスト日ごとのバグ発見数の表である。${k}日目までの累積バグ数はいくつか。`, table:{head:["日目", ...d.map((_, i) => i + 1)], rows:[["発見数", ...d]]},
   ans:`${cum}件`, wrongs:uniq(`${cum}件`, [`${d[k - 1]}件`, `${d.reduce((a, b) => a + b, 0)}件`, `${cum - d[k - 1]}件`, `${cum + d[Math.min(k, 5)]}件`]),
   steps:[`${d.slice(0, k).join(" ＋ ")} ＝ ${cum}件`, `${k}日目の発見数は ${d[k - 1]}件で、はじめより減っている`]}; }},
{id:"riskexp", cat:"mgmt", name:"リスク表から期待損失（優先して対策するリスク）", fig:"表",
 expr:"期待損失 ＝ 発生確率 × 影響額 → 大きいものから優先して対策する",
 why:"めったに起きないが被害が大きいリスクと、よく起きるが被害が小さいリスクを、同じものさしで比べられる。",
 trap:"影響額だけ、または確率だけで選ぶ。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){
   const R = shuf(["サーバ故障","要員の離脱","仕様変更","外部委託先の遅延"]).map(nm => ({nm, p:pick([5, 10, 20, 30, 50]), m:pick([100, 200, 400, 800, 1000])}));
   R.forEach(r => r.e = r.p * r.m / 100); const s = R.slice().sort((a, b) => b.e - a.e);
   if(s[0].e === s[1].e) continue; const bigM = R.slice().sort((a, b) => b.m - a.m)[0], bigP = R.slice().sort((a, b) => b.p - a.p)[0]; if(bigM === s[0] || bigP === s[0]) continue;
   return {q:"次のリスクのうち、期待損失がいちばん大きく、優先して対策すべきものはどれか。", table:{head:["リスク","発生確率","影響額"], rows:R.map(r => [r.nm, `${r.p}%`, `${r.m}万円`])},
    ans:s[0].nm, wrongs:R.filter(r => r !== s[0]).map(r => r.nm), steps:[...R.map(r => `${r.nm}：${r.p}% × ${r.m} ＝ ${r.e}万円`), `いちばん大きいのは ${s[0].nm}`]}; }
  return again("bugcurve", {ri:(a, b) => a + Math.floor(Math.random() * (b - a + 1))}); }},
{id:"contribtbl", cat:"st", name:"製品別の表から、やめると利益が増える製品", fig:"表",
 expr:"限界利益 ＝ 売上高 − 変動費。限界利益がマイナスの製品をやめると全体の利益が増える（固定費はやめても残る）",
 why:"固定費は製品をやめても減らない。売るほど赤字が増えるのは、限界利益がマイナスの製品だけ。",
 trap:"固定費を配った後の営業利益がマイナスの製品をやめる（固定費が残るので、かえって利益が減る）。",
 gen({pick, shuf}){ const nm = shuf(["製品A","製品B","製品C"]);
  const good = {s:pick([500, 600, 800]), v:pick([200, 300])}, trapP = {s:pick([300, 400]), v:pick([200, 250])}, bad = {s:pick([200, 300]), v:0};
  bad.v = bad.s + pick([20, 50, 80]); const P = [good, trapP, bad].map((x, i) => ({...x, nm:nm[i], f:i === 1 ? x.s - x.v + pick([30, 60]) : pick([50, 80, 100])}));
  const ord = shuf(P);
  return {q:"製品別の損益の表である（固定費は製品をやめても減らない）。販売をやめると会社全体の利益が増える製品はどれか。", table:{head:["製品","売上高","変動費","配分した固定費","営業利益"], rows:ord.map(p => [p.nm, p.s, p.v, p.f, p.s - p.v - p.f])},
   ans:P[2].nm, wrongs:[P[1].nm, P[0].nm, "どれもやめないほうがよい"],
   steps:[...ord.map(p => `${p.nm}：限界利益 ${p.s} − ${p.v} ＝ ${p.s - p.v}`), `限界利益がマイナスの ${P[2].nm} だけが、売るほど利益を減らしている`, `${P[1].nm} は営業利益がマイナスでも限界利益はプラス。やめると固定費だけが残り、利益は減る`]}; }},
];
if(typeof CB_TABLE !== "undefined") R2.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算7テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"window", cat:"nw", lv:"make", name:"ウィンドウサイズとスループット", expr:"スループットの上限 ＝ ウィンドウサイズ ÷ 往復時間（RTT）",
   when:"「ウィンドウサイズ64kバイト、往復時間10ミリ秒のとき、最大のスループットは」。", why:"確認応答を待たずに送れるのはウィンドウ分だけ。1往復ごとにウィンドウ分しか進まない。",
   ex:{q:"64kバイト、RTT 10ミリ秒", steps:["64,000 × 8 ＝ 512,000ビット","÷ 0.01秒 ＝ 51,200,000"], a:"51.2Mビット/秒"}, trap:"バイトをビットに直し忘れる。ミリ秒を秒に直し忘れる。", kw:["ウィンドウサイズ","往復時間","RTT"]},
  {id:"takt", cat:"st", lv:"make", name:"タクトタイム", expr:"タクトタイム ＝ 1日の稼働時間 ÷ 1日の必要生産数",
   when:"「1日8時間稼働で960個作る。タクトタイムは何秒か」。", why:"注文に合わせて、1個を何秒ごとに作ればよいかのペース。",
   ex:{q:"8時間、960個", steps:["8時間 ＝ 28,800秒","28,800 ÷ 960"], a:"30秒"}, trap:"時間を秒に直し忘れる。", kw:["タクトタイム"]},
  {id:"safetystock", cat:"st", lv:"make", name:"安全在庫", expr:"安全在庫 ＝ 安全係数 × 需要の標準偏差 × √リードタイム",
   when:"「安全係数2、1日の需要の標準偏差10個、リードタイム4日のときの安全在庫は」。", why:"需要のばらつきが大きいほど、届くまでが長いほど、多めに持つ必要がある。",
   ex:{q:"安全係数2、σ＝10、リードタイム4日", steps:["√4 ＝ 2","2 × 10 × 2"], a:"40個"}, trap:"√を取らずにリードタイムをそのまま掛ける。", kw:["安全在庫","安全係数","リードタイム"]},
  {id:"hammingbits", cat:"basic", lv:"make", name:"ハミング符号のチェックビット数", expr:"データ m ビットに必要なチェックビット p：2ᵖ ≥ m ＋ p ＋ 1 を満たす最小の p",
   when:"「4ビットのデータに1ビットの誤り訂正をするハミング符号を付けると、全体は何ビットか」。", why:"p ビットで 2ᵖ 通りの位置を表せる。誤りの位置（m＋p 通り）と「誤りなし」の1通りを区別する必要がある。",
   ex:{q:"データ4ビット", steps:["p＝2：4 ≥ 7？ ×","p＝3：8 ≥ 8 ○"], a:"チェック3ビット、全体7ビット"}, trap:"＋1（誤りなし）を忘れる。", kw:["ハミング符号","誤り訂正","チェックビット"]},
  {id:"testdensity", cat:"mgmt", lv:"make", name:"テスト密度・バグ密度からの見積り", expr:"テスト項目数 ＝ 規模（kステップ）× テスト密度　／　予想バグ数 ＝ 規模 × バグ密度",
   when:"「規模40kステップ、テスト密度は1kステップあたり50件。必要なテスト項目数は」。", why:"過去の実績の密度を使って、規模に比例して見積もる。",
   ex:{q:"40kステップ、50件/kステップ", steps:["40 × 50"], a:"2,000件"}, trap:"kステップとステップを取り違える。", kw:["テスト密度","テスト項目数"]},
  {id:"spicpi", cat:"mgmt", lv:"make", name:"SPI・CPI（スケジュール・コストの効率）", expr:"SPI ＝ EV ÷ PV（1未満なら遅れ）　／　CPI ＝ EV ÷ AC（1未満なら予算超過）",
   when:"「PV 100、EV 80、AC 90 のとき、SPIとCPIは」。", why:"できた分（EV）を、予定（PV）や使ったお金（AC）と比べた割合。1を基準に良し悪しを判断する。",
   ex:{q:"PV 100、EV 80、AC 90", steps:["SPI 80 ÷ 100 ＝ 0.8（遅れ）","CPI 80 ÷ 90 ≒ 0.89（超過）"], a:"SPI 0.8、CPI 0.89"}, trap:"分子と分母を逆にする。1より大きい・小さいの意味を逆にする。", kw:["SPI","CPI","スケジュール効率"]},
  {id:"safetymargin", cat:"st", lv:"make", name:"安全余裕率", expr:"安全余裕率 ＝（売上高 − 損益分岐点売上高）÷ 売上高",
   when:"「売上高1,000万円、損益分岐点売上高800万円のときの安全余裕率は」。", why:"売上があと何%減っても赤字にならないかを表す。大きいほど安全。",
   ex:{q:"売上1,000、損益分岐点800", steps:["(1,000 − 800) ÷ 1,000"], a:"20%"}, trap:"損益分岐点売上高で割る。", kw:["安全余裕率"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  window(){ const w = pick([16, 32, 64, 128]), rtt = pick([5, 10, 20, 40]), ans = rr(w * 8 / rtt, 2);
    return {q:`ウィンドウサイズ${w}kバイト、往復時間${rtt}ミリ秒のとき、スループットの上限は何Mビット/秒か（1k＝1,000）。`, ans:`${ans}Mビット/秒`, wrongs:[`${rr(w / rtt, 2)}Mビット/秒`, `${rr(w * 8 / rtt / 1000, 4)}Mビット/秒`, `${rr(w * 8 * rtt / 1000, 2)}Mビット/秒`],
      steps:[`${w}kバイト ＝ ${w * 8}kビット`, `${rtt}ミリ秒 ＝ ${rtt / 1000}秒`, `${w * 8}k ÷ ${rtt / 1000} ＝ ${n(w * 8 * 1000 / rtt)}kビット/秒 ＝ ${ans}Mビット/秒`]}; },
  takt(){ const h = pick([7, 7.5, 8]), q = pick([360, 450, 480, 720, 900, 960]), sec = h * 3600, ans = rr(sec / q, 1);
    return {q:`1日の稼働時間${h}時間で、${q}個を作る必要がある。タクトタイムは何秒か。`, ans:`${ans}秒`, wrongs:[`${rr(h * 60 / q, 2)}秒`, `${rr(q / sec, 3)}秒`, `${rr(h / q * 100, 2)}秒`],
      steps:[`${h}時間 ＝ ${n(sec)}秒`, `${n(sec)} ÷ ${q} ＝ ${ans}秒`]}; },
  safetystock(){ const k = pick([1.65, 2, 2.33]), s = pick([5, 10, 20, 30]), L = pick([4, 9, 16]), ans = rr(k * s * Math.sqrt(L), 1);
    return {q:`安全係数${k}、1日の需要の標準偏差${s}個、リードタイム${L}日のとき、安全在庫は何個か。`, ans:`${ans}個`, wrongs:[`${rr(k * s * L, 1)}個`, `${rr(s * Math.sqrt(L), 1)}個`, `${rr(k * s, 1)}個`],
      steps:[`√${L} ＝ ${Math.sqrt(L)}`, `${k} × ${s} × ${Math.sqrt(L)} ＝ ${ans}個`]}; },
  hammingbits(){ const m = pick([4, 8, 11, 16, 26, 32]); let p = 1; while(2 ** p < m + p + 1) p++; const tot = Math.random() < .5;
    return {q:`${m}ビットのデータに、1ビットの誤りを訂正できるハミング符号のチェックビットを付ける。${tot ? "全体のビット数" : "必要なチェックビット数"}は？`, ans:`${tot ? m + p : p}ビット`, wrongs:tot ? [`${m + p - 1}ビット`, `${m + p + 1}ビット`, `${m * 2}ビット`] : [`${p - 1}ビット`, `${p + 1}ビット`, `${Math.ceil(Math.log2(m))}ビット`],
      steps:[`2^p ≥ ${m} ＋ p ＋ 1 を満たす最小の p を探す`, `p＝${p - 1}：${2 ** (p - 1)} ≥ ${m + p} ？ ×`, `p＝${p}：${2 ** p} ≥ ${m + p + 1} ？ ○`, tot ? `全体 ${m} ＋ ${p} ＝ ${m + p}ビット` : `→ ${p}ビット`]}; },
  testdensity(){ const sz = pick([20, 40, 50, 80]), d = pick([30, 40, 50, 60]), bug = Math.random() < .4, bd = pick([2, 3, 4, 5]), ans = bug ? sz * bd : sz * d;
    return {q:bug ? `規模${sz}kステップのプログラム。過去の実績ではバグ密度が1kステップあたり${bd}件。予想されるバグ数は？` : `規模${sz}kステップのプログラム。テスト密度を1kステップあたり${d}件とすると、必要なテスト項目数は？`,
      ans:`${n(ans)}件`, wrongs:bug ? [`${n(sz * 1000 * bd)}件`, `${rr(sz / bd, 1)}件`, `${sz + bd}件`] : [`${n(sz * 1000 * d)}件`, `${rr(sz / d, 2)}件`, `${sz + d}件`], steps:[bug ? `${sz} × ${bd} ＝ ${ans}件` : `${sz} × ${d} ＝ ${n(ans)}件`]}; },
  spicpi(){ const PV = pick([100, 200, 400]), EV = PV * pick([0.6, 0.8, 0.9, 1.1]), AC = EV * pick([0.8, 1.25, 1.5]), spi = Math.random() < .5;
    const v = rr(spi ? EV / PV : EV / AC, 2), judge = spi ? (v < 1 ? "遅れている" : "進んでいる") : (v < 1 ? "予算を超えている" : "予算内に収まっている"), ans = `${v}（${judge}）`;
    const opp = spi ? (v < 1 ? "進んでいる" : "遅れている") : (v < 1 ? "予算内に収まっている" : "予算を超えている"), inv = rr(spi ? PV / EV : AC / EV, 2);
    return {q:`PV（計画価値）${PV}、EV（出来高）${rr(EV, 0)}、AC（実コスト）${rr(AC, 0)}。${spi ? "SPI" : "CPI"}と、その判断として正しいものは？`, ans,
      wrongs:[`${v}（${opp}）`, `${inv}（${judge}）`, `${inv}（${opp}）`], steps:[spi ? `SPI ＝ EV ÷ PV ＝ ${rr(EV, 0)} ÷ ${PV} ＝ ${v}` : `CPI ＝ EV ÷ AC ＝ ${rr(EV, 0)} ÷ ${rr(AC, 0)} ＝ ${v}`, `1より${v < 1 ? "小さい" : "大きい"} → ${judge}`]}; },
  safetymargin(){ const S = pick([500, 800, 1000, 1200]), B = S * pick([0.6, 0.75, 0.8, 0.9]), ans = rr((S - B) / S * 100, 1);
    return {q:`売上高${n(S)}万円、損益分岐点売上高${n(B)}万円。安全余裕率は何%か。`, ans:`${ans}%`, wrongs:[`${rr((S - B) / B * 100, 1)}%`, `${rr(B / S * 100, 1)}%`, `${rr(S - B, 1)}%`],
      steps:[`(${n(S)} − ${n(B)}) ÷ ${n(S)} ＝ ${rr((S - B) / S, 3)}`, `＝ ${ans}%`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });

if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const L = (x1, y1, x2, y2, c = "currentColor") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    window: svg(110, B(14, 30, 60, 30, C.b, "送信") + B(246, 30, 60, 30, C.t, "受信") + [0, 1, 2].map(i => L(78, 22 + i * 10, 242, 34 + i * 10, C.o)).join("") + L(242, 70, 78, 80, C.r) + T(160, 98, "ウィンドウ分送って、確認が返るまで待つ（1往復）", {fs:10}) + T(160, 16, "64kバイト ÷ 10ミリ秒", {fs:11, c:C.r}), "ウィンドウ"),
    takt: svg(90, [0, 1, 2, 3, 4].map(i => B(20 + i * 58, 14, 50, 28, C.b, "30秒", 11)).join("") + T(160, 66, "8時間（28,800秒）÷ 960個 ＝ 30秒に1個", {fs:11, c:C.r}), "タクトタイム"),
    safetystock: svg(100, B(14, 14, 80, 30, C.o, "安全係数 2", 10) + T(104, 34, "×", {fs:14}) + B(114, 14, 90, 30, C.b, "ばらつき σ 10", 10) + T(214, 34, "×", {fs:14}) + B(224, 14, 82, 30, C.t, "√4日 ＝ 2", 10) + T(160, 72, "＝ 40個（√ を忘れない）", {fs:12, c:C.r}), "安全在庫"),
    hammingbits: svg(100, ["p1","p2","d1","p3","d2","d3","d4"].map((s, i) => B(30 + i * 38, 14, 34, 28, s[0] === "p" ? C.r : C.b, s, 11)).join("") + T(160, 64, "データ4ビット ＋ チェック3ビット ＝ 7ビット", {fs:11}) + T(160, 84, "2³ ＝ 8 ≥ 4 ＋ 3 ＋ 1", {fs:12, c:C.r}), "ハミング符号"),
    testdensity: svg(90, B(14, 14, 110, 30, C.b, "40kステップ") + T(140, 34, "×", {fs:14}) + B(156, 14, 150, 30, C.t, "50件 / kステップ", 10) + T(160, 70, "＝ テスト項目 2,000件", {fs:12, c:C.r}), "テスト密度"),
    spicpi: svg(110, B(14, 10, 100, 24, C.gray, "PV 予定 100", 10) + B(14, 40, 80, 24, C.b, "EV 出来 80", 10) + B(14, 70, 90, 24, C.r, "AC 実費 90", 10) + T(220, 36, "SPI ＝ 80÷100 ＝ 0.8 → 遅れ", {fs:11}) + T(220, 66, "CPI ＝ 80÷90 ≒ 0.89 → 超過", {fs:11}) + T(220, 92, "1 未満は悪い", {fs:11, c:C.r}), "SPI・CPI"),
    safetymargin: svg(100, R(14, 16, 292, 30, C.gray, .25) + B(14, 16, 234, 30, C.o, "損益分岐点 800", 11) + B(248, 16, 58, 30, C.g, "余裕", 10) + T(160, 70, "(1,000 − 800) ÷ 1,000 ＝ 20%", {fs:12, c:C.r}) + T(160, 90, "売上が20%減るまでは黒字", {fs:10}), "安全余裕率"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
