/* 第5弾：読み取り系（表・図を読む）15テーマ ＋ 計算7テーマ
   ・読み取り系は 計算・読み取り総まとめ（CB_TABLE）に追加し、計算ドリルの「表・図の読み取り」でも出る
   ・計算は 公式ずかん（FORMULAS_REF・FORMULA_GEN・FIG）に追加 */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");

/* ===== 読み取り系 ===== */
const READ = [
{id:"venntbl", cat:"basic", name:"アンケート集計表から人数を求める（ベン図）", fig:"表",
 expr:"AまたはB ＝ A ＋ B − 両方　／　どちらでもない ＝ 全体 −（AまたはB）",
 why:"「はい」と答えた人を足すと、両方の人を2回数えてしまう。重なりを1回引いてから、全体から引く。",
 trap:"両方の人数を引き忘れて、少なく答えてしまう。",
 gen({ri}){ const tot = ri(8, 20) * 10, a = ri(3, 7) * 10, b = ri(2, 6) * 10, both = ri(1, Math.min(a, b) / 10 - 1) * 10; if(a + b - both > tot) return READ[0].gen({ri});
  const ans = tot - (a + b - both);
  return {q:"社員アンケートの集計表である。AとBのどちらも利用していない社員は何人か。", table:{head:["項目","人数"], rows:[["回答者全体", tot], ["サービスAを利用", a], ["サービスBを利用", b], ["AとBの両方を利用", both]]},
   ans:`${ans}人`, wrongs:[`${tot - a - b}人`, `${a + b - both}人`, `${tot - a - b + 2 * both}人`],
   steps:[`AまたはB：${a} ＋ ${b} − ${both} ＝ ${a + b - both}人`, `どちらでもない：${tot} − ${a + b - both} ＝ ${ans}人`]}; }},
{id:"flowtrace", cat:"basic", name:"処理の手順を1行ずつ追って結果を求める", fig:"表",
 expr:"変数の値を表に書き、1回の繰返しごとに1行ずつ更新する",
 why:"頭の中だけで追うと必ずずれる。i と s の値を表にして、条件に合う行だけ足す。",
 trap:"繰返しの終わり（n を含むか）を間違える。条件に合わない回も足してしまう。",
 gen({ri, pick}){ const nn = ri(10, 20), m = pick([2, 3, 4, 5]); const hits = [...Array(nn)].map((_, i) => i + 1).filter(i => i % m === 0), s = hits.reduce((a, b) => a + b, 0);
  return {q:"次の手順を実行したとき、最後の s の値はいくつか。", table:{head:["行","処理"], rows:[["1", "s ← 0"], ["2", `i を 1 から ${nn} まで 1 ずつ増やしながら、3〜4行目を繰り返す`], ["3", `　もし i mod ${m} ＝ 0 なら`], ["4", "　　s ← s ＋ i"]]},
   ans:String(s), wrongs:[String(nn * (nn + 1) / 2), String(hits.length), String(s - hits[hits.length - 1])],
   steps:[`i mod ${m} ＝ 0 になる i：${hits.join("、")}`, `足す：${hits.join(" ＋ ")} ＝ ${s}`]}; }},
{id:"bubblepass", cat:"basic", name:"バブルソートの1回目の走査の結果", fig:"表",
 expr:"左から隣どうしを比べ、左が大きければ入れ替える。1回目が終わると最大値が右端に来る",
 why:"1回の走査で、いちばん大きい値が泡のように右端まで運ばれる。",
 trap:"全部並べ替えた結果を答えてしまう。1回目は右端だけが確定する。",
 gen({shuf}){ const a = shuf([12, 27, 35, 41, 56, 63, 78, 84]).slice(0, 5), b = a.slice(), steps = [];
  for(let i = 0; i < 4; i++){ if(b[i] > b[i + 1]){ [b[i], b[i + 1]] = [b[i + 1], b[i]]; steps.push(`${i + 1}番目と${i + 2}番目を比べて入れ替え → ${b.join(", ")}`); } else steps.push(`${i + 1}番目と${i + 2}番目はそのまま`); }
  const ans = b.join(", "), sorted = a.slice().sort((x, y) => x - y).join(", ");
  if(ans === sorted || ans === a.join(", ")) return READ[2].gen({shuf});
  const c = a.slice(); for(let i = 3; i >= 0; i--) if(c[i] > c[i + 1]) [c[i], c[i + 1]] = [c[i + 1], c[i]];
  return {q:"次の配列を昇順にバブルソートする。左から隣どうしを比べる走査を1回だけ行ったあとの並びはどれか。", table:{head:["位置","1","2","3","4","5"], rows:[["値", ...a]]},
   ans, wrongs:(() => { const d = b.slice(); for(let i = 0; i < 3; i++) if(d[i] > d[i + 1]) [d[i], d[i + 1]] = [d[i + 1], d[i]];
     const e1 = a.slice(); if(e1[0] > e1[1]) [e1[0], e1[1]] = [e1[1], e1[0]];
     const out = []; [sorted, a.join(", "), c.join(", "), d.join(", "), e1.join(", "), a.slice().sort((x, y) => y - x).join(", ")].forEach(x => { if(x !== ans && !out.includes(x)) out.push(x); }); return out.slice(0, 4); })(), steps:[...steps, `1回目の結果：${ans}（最大値 ${Math.max(...a)} が右端）`]}; }},
{id:"cachetbl", cat:"hw", name:"装置の表から実効アクセス時間", fig:"表",
 expr:"実効アクセス時間 ＝ キャッシュの時間 × ヒット率 ＋ 主記憶の時間 ×（1 − ヒット率）",
 why:"ヒットしたときはキャッシュの時間、外れたときは主記憶の時間がかかる。起きる割合で重みを付けて足す。",
 trap:"2つの時間を単純に平均する。ヒット率と1−ヒット率を逆にかける。",
 gen({pick}){ const c = pick([5, 10, 20]), m = pick([50, 60, 80, 100]), h = pick([0.8, 0.9, 0.95]), ans = rr(c * h + m * (1 - h), 1);
  return {q:"表の装置からなる記憶装置の、実効アクセス時間は何ナノ秒か。", table:{head:["装置","アクセス時間（ナノ秒）","ヒット率"], rows:[["キャッシュメモリ", c, h], ["主記憶", m, "−"]]},
   ans:`${ans}ナノ秒`, wrongs:[`${rr((c + m) / 2, 1)}ナノ秒`, `${rr(c * (1 - h) + m * h, 1)}ナノ秒`, `${rr(c + m * (1 - h), 1)}ナノ秒`],
   steps:[`ヒット：${c} × ${h} ＝ ${rr(c * h, 2)}`, `ミス：${m} × ${rr(1 - h, 2)} ＝ ${rr(m * (1 - h), 2)}`, `合計 ${ans}ナノ秒`]}; }},
{id:"disktbl", cat:"hw", name:"磁気ディスクの仕様表からアクセス時間", fig:"表",
 expr:"アクセス時間 ＝ 平均シーク時間 ＋ 平均回転待ち時間（1回転の半分）＋ データ転送時間",
 why:"ヘッドを動かす → 目的の場所が回ってくるのを待つ → 読む、の3つの時間を足す。",
 trap:"回転待ちを1回転分そのまま足す（平均は半分）。回転数（毎分）を秒に直し忘れる。",
 gen({pick}){ const rpm = pick([3000, 6000, 7500, 12000]), seek = pick([4, 5, 8, 10]), trk = pick([50, 100, 200]), kb = pick([10, 20, 25, 50]);
  const rot = 60000 / rpm, wait = rot / 2, tr = rot * kb / trk, ans = rr(seek + wait + tr, 2);
  return {q:`次の仕様の磁気ディスクで、${kb}kバイトのデータを読むときの平均アクセス時間は何ミリ秒か。`, table:{head:["項目","値"], rows:[["回転数", `${n(rpm)}回転/分`], ["平均シーク時間", `${seek}ミリ秒`], ["1トラックの容量", `${trk}kバイト`]]},
   ans:`${ans}ミリ秒`, wrongs:[`${rr(seek + rot + tr, 2)}ミリ秒`, `${rr(seek + wait, 2)}ミリ秒`, `${rr(seek + tr, 2)}ミリ秒`],
   steps:[`1回転 ＝ 60,000 ÷ ${n(rpm)} ＝ ${rr(rot, 2)}ミリ秒、回転待ちはその半分 ${rr(wait, 2)}`, `転送：${rr(rot, 2)} × ${kb} ÷ ${trk} ＝ ${rr(tr, 2)}`, `${seek} ＋ ${rr(wait, 2)} ＋ ${rr(tr, 2)} ＝ ${ans}ミリ秒`]}; }},
{id:"availnet", cat:"sys", name:"直列と並列が混ざった構成の稼働率", fig:"表",
 expr:"並列の部分を先に1つにまとめる：1 −（1 − B）(1 − C) → それを直列の装置と掛ける",
 why:"複雑な構成も、並列のかたまりを1台とみなせば、ただの直列になる。",
 trap:"並列部分も掛け算してしまう。計算の順番（まとめる → 掛ける）を逆にする。",
 gen({pick}){ const a = pick([0.9, 0.95, 0.98]), bb = pick([0.8, 0.9]), cc = pick([0.8, 0.9]), par = rr(1 - (1 - bb) * (1 - cc), 4), ans = rr(a * par, 4);
  return {q:"装置Aのあとに、装置Bと装置Cを並列につないだ部分が直列につながっている。システム全体の稼働率はいくらか（小数第4位まで）。", table:{head:["装置","稼働率","つなぎ方"], rows:[["A", a, "直列"], ["B", bb, "Cと並列"], ["C", cc, "Bと並列"]]},
   ans:String(ans), wrongs:[String(rr(a * bb * cc, 4)), String(rr(1 - (1 - a) * (1 - bb) * (1 - cc), 4)), String(par)],
   steps:[`BとCの並列：1 − ${rr(1 - bb, 2)} × ${rr(1 - cc, 2)} ＝ ${par}`, `Aと直列：${a} × ${par} ＝ ${ans}`]}; }},
{id:"projsel", cat:"db", name:"SELECTの結果の行数（WHERE と DISTINCT）", fig:"表",
 expr:"WHERE で条件に合う行だけ残す → DISTINCT があれば重複を1行にまとめる",
 why:"SQLは「行を選ぶ（選択）」→「列を取り出す（射影）」→「重複を消す」の順に考えると数えやすい。",
 trap:"DISTINCT の有無を見落とす。条件の「以上」「より大きい」を取り違える。",
 gen({ri, pick, shuf}){ const deps = ["営業","開発","総務"], rows = shuf(["佐藤","鈴木","高橋","田中","伊藤","渡辺"]).map(nm => [nm, pick(deps), ri(22, 50)]);
  const k = pick([25, 30, 35, 40]), dist = Math.random() < .5, hit = rows.filter(r => r[2] >= k), ans = dist ? new Set(hit.map(r => r[1])).size : hit.length;
  if(!hit.length) return READ[6].gen({ri, pick, shuf});
  return {q:`社員表に「SELECT ${dist ? "DISTINCT " : ""}部署 FROM 社員 WHERE 年齢 >= ${k}」を実行したとき、結果は何行か。`, table:{head:["氏名","部署","年齢"], rows},
   ans:`${ans}行`, wrongs:[`${dist ? hit.length : new Set(hit.map(r => r[1])).size}行`, `${rows.filter(r => r[2] > k).length}行`, `${rows.length - hit.length}行`, `${ans + 1}行`],
   steps:[`年齢 ${k} 以上：${hit.map(r => `${r[0]}（${r[1]}）`).join("、")} → ${hit.length}行`, dist ? `DISTINCT で部署の重複を消す → ${[...new Set(hit.map(r => r[1]))].join("、")} の ${ans}行` : `DISTINCT がないので ${ans}行のまま`]}; }},
{id:"groupcount", cat:"db", name:"GROUP BY と HAVING の結果", fig:"表",
 expr:"GROUP BY で同じ値ごとにまとめる → HAVING でグループに条件を付ける",
 why:"WHERE は行の条件、HAVING はまとめたグループの条件。COUNT(*) はグループの行数。",
 trap:"HAVING の条件を行ごとに当てはめてしまう。",
 gen({ri, pick}){ const sh = ["東京","大阪","名古屋","福岡"], rows = [...Array(7)].map((_, i) => [`T${i + 1}`, pick(sh), ri(1, 9) * 10]);
  const cnt = {}; rows.forEach(r => cnt[r[1]] = (cnt[r[1]] || 0) + 1); const k = pick([2, 3]), ans = Object.keys(cnt).filter(s => cnt[s] >= k).sort();
  if(!ans.length || ans.length === Object.keys(cnt).length) return READ[7].gen({ri, pick});
  const A = ans.join("、"), all = Object.keys(cnt).sort();
  return {q:`受注表に「SELECT 支店 FROM 受注 GROUP BY 支店 HAVING COUNT(*) >= ${k}」を実行したとき、結果に出る支店はどれか。`, table:{head:["受注番号","支店","金額"], rows},
   ans:A, wrongs:(() => { const subs = [all, all.filter(s => !ans.includes(s)), ...all.map(x => ans.includes(x) ? ans.filter(y => y !== x) : [...ans, x].sort()), Object.keys(cnt).filter(s => cnt[s] >= k + 1).sort()];
     const out = []; subs.forEach(x => { const j = x.length ? x.join("、") : "どの支店も出ない"; if(j !== A && !out.includes(j)) out.push(j); }); return out.slice(0, 4); })(),
   steps:[`支店ごとの件数：${all.map(s => `${s} ${cnt[s]}件`).join("、")}`, `${k}件以上の支店 → ${A}`]}; }},
{id:"mactable", cat:"nw", name:"スイッチのMACアドレステーブルで転送先を決める", fig:"表",
 expr:"宛先MACアドレスが表にあれば、そのポートだけに送る／なければ、受け取ったポート以外の全ポートに送る（フラッディング）",
 why:"スイッチは学習した表を見て、必要なポートにだけフレームを送る。知らない宛先は全員に聞く。",
 trap:"表にない宛先を「捨てる」と答える。受け取ったポートにも送ると考える。",
 gen({ri, pick, shuf}){ const macs = shuf(["AA","BB","CC","DD","EE"]).map(x => `00-11-22-33-44-${x}`), ports = shuf([1, 2, 3, 4]);
  const tbl = macs.slice(0, 3).map((m, i) => [m, ports[i]]), inP = ports[3], known = Math.random() < .6, dst = known ? pick(tbl)[0] : macs[4];
  const ans = known ? `ポート${tbl.find(r => r[0] === dst)[1]}だけ` : `ポート${inP}以外の全ポート`;
  return {q:`4ポートのスイッチが次のMACアドレステーブルを持つ。ポート${inP}から、宛先 ${dst} のフレームを受け取ったとき、どこへ送るか。`, table:{head:["MACアドレス","ポート"], rows:tbl},
   ans, wrongs:[known ? `ポート${inP}以外の全ポート` : `ポート${tbl[0][1]}だけ`, "捨てる（どこにも送らない）", "全ポート（受け取ったポートを含む）", `ポート${inP}だけ`].filter(x => x !== ans),
   steps:[known ? `宛先 ${dst} は表にある → ポート${tbl.find(r => r[0] === dst)[1]}` : `宛先 ${dst} は表にない`, known ? "そのポートだけに送る" : `受け取ったポート${inP}以外の全ポートに送る（フラッディング）`]}; }},
{id:"packets", cat:"nw", name:"データをパケットに分けたときの個数と量", fig:"表",
 expr:"パケット数 ＝ データ量 ÷ 1パケットのデータ部（切り上げ）　／　送る量 ＝ データ量 ＋ ヘッダ × パケット数",
 why:"1パケットに入るデータには上限があるので分けて送る。パケットごとにヘッダが付く。",
 trap:"ヘッダの分を含めた大きさでデータを割ってしまう。切り上げを忘れる。",
 gen({pick}){ const D = pick([3000, 5000, 10000, 12000]), mtu = pick([1000, 1500]), h = pick([20, 40, 50]), pay = mtu - h, k = Math.ceil(D / pay), both = Math.random() < .5;
  const ans = both ? `${n(D + h * k)}バイト` : `${k}個`;
  return {q:`${n(D)}バイトのデータを、次の条件でパケットに分けて送る。${both ? "ヘッダを含めた送信量の合計は何バイトか" : "パケットはいくつ必要か"}。`, table:{head:["項目","値"], rows:[["1パケットの最大の大きさ（ヘッダ込み）", `${n(mtu)}バイト`], ["1パケットのヘッダ", `${h}バイト`]]},
   ans, wrongs:both ? [`${n(D)}バイト`, `${n(D + h * Math.ceil(D / mtu))}バイト`, `${n(mtu * k)}バイト`] : [`${Math.ceil(D / mtu)}個`, `${Math.floor(D / pay)}個`, `${k + 1}個`],
   steps:[`1パケットのデータ部：${n(mtu)} − ${h} ＝ ${n(pay)}バイト`, `${n(D)} ÷ ${n(pay)} → 切り上げ ${k}個`, both ? `${n(D)} ＋ ${h} × ${k} ＝ ${n(D + h * k)}バイト` : `${k}個`]}; }},
{id:"boundary", cat:"dev", name:"限界値分析でテストデータを選ぶ", fig:"表",
 expr:"有効な範囲の両端と、そのすぐ外側の値（下限−1、下限、上限、上限＋1）をテストする",
 why:"誤りは範囲の境目（以上・未満の書き間違い）に集まりやすいので、境目の両側を試す。",
 trap:"範囲の真ん中の値を選ぶ（それは同値分割の代表値）。",
 gen({ri, pick}){ const lo = pick([6, 12, 18, 20]), hi = lo + pick([10, 20, 30, 40]), nm = pick(["年齢","点数","個数"]), s = v => v.join("、");
  const ans = s([lo - 1, lo, hi, hi + 1]);
  return {q:`次の仕様をテストする。限界値分析で選ぶテストデータの組合せとして、適切なものはどれか。`, table:{head:["入力","仕様"], rows:[[nm, `${lo}以上${hi}以下なら受け付け、それ以外はエラー`]]},
   ans, wrongs:[s([lo, Math.round((lo + hi) / 2), hi]), s([lo + 1, lo, hi, hi - 1]), s([lo - 10, Math.round((lo + hi) / 2), hi + 10])],
   steps:[`下の境目：${lo - 1}（エラー）と ${lo}（受付）`, `上の境目：${hi}（受付）と ${hi + 1}（エラー）`]}; }},
{id:"slatbl", cat:"mgmt", name:"月別の稼働表からSLAを守れたか判断", fig:"表",
 expr:"稼働率 ＝（サービス時間 − 停止時間）÷ サービス時間 → 目標と比べる",
 why:"SLAは「稼働率○%以上」のように約束した品質。月ごとに計算して、目標を下回った月を探す。",
 trap:"停止時間そのものを稼働率と比べる。サービス時間（分母）を間違える。",
 gen({ri, pick}){ const H = 720, tgt = pick([99, 99.5]), months = ["4月","5月","6月","7月"], bad = ri(0, 3);
  const rows = months.map((m, i) => { const lim = H * (100 - tgt) / 100; const d = i === bad ? rr(lim + pick([0.6, 1, 1.5, 2]), 1) : rr(lim * pick([0.2, 0.4, 0.6, 0.8]), 1); return [m, `${H}時間`, `${d}時間`]; });
  const av = rows.map(r => rr((H - parseFloat(r[2])) / H * 100, 2)), ans = months[bad];
  return {q:`稼働率${tgt}%以上を目標とするSLAで、目標を守れなかった月はどれか。`, table:{head:["月","サービス時間","停止時間"], rows},
   ans, wrongs:months.filter(m => m !== ans).concat(["どの月も守れた"]).slice(0, 4),
   steps:[...months.map((m, i) => `${m}：(${H} − ${parseFloat(rows[i][2])}) ÷ ${H} ＝ ${av[i]}%`), `${tgt}%を下回ったのは ${ans}`]}; }},
{id:"resource", cat:"mgmt", name:"要員の生産性の表から作業日数", fig:"表",
 expr:"全員が同時に作業 → 1日の合計量 ＝ 各人の1日の量の合計 → 日数 ＝ 全体量 ÷ 1日の合計量（切り上げ）",
 why:"人によって1日にこなせる量が違う。合計してから割る。",
 trap:"人数で割るだけにして、1人ずつの能力の違いを無視する。",
 gen({ri, pick}){ const ps = [ri(2, 6), ri(2, 6), ri(2, 6)], sum = ps.reduce((a, b) => a + b, 0), N = sum * ri(4, 10) - ri(0, 3), ans = Math.ceil(N / sum);
  return {q:`3人が同時に作業して、プログラム${N}本を作る。全部作り終えるのは何日目か。`, table:{head:["担当者","1日に作れる本数"], rows:ps.map((p, i) => [`${"ABC"[i]}さん`, `${p}本`])},
   ans:`${ans}日`, wrongs:[`${Math.ceil(N / 3)}日`, `${Math.floor(N / sum)}日`, `${Math.ceil(N / Math.max(...ps))}日`].filter((x, i, a) => x !== `${ans}日` && a.indexOf(x) === i).concat([`${ans + 1}日`]),
   steps:[`1日の合計：${ps.join(" ＋ ")} ＝ ${sum}本`, `${N} ÷ ${sum} ＝ ${rr(N / sum, 2)} → 切り上げ ${ans}日`]}; }},
{id:"ppm", cat:"st", name:"PPM（市場成長率と相対シェア）で事業を分類", fig:"表",
 expr:"成長率 高・シェア 高 → 花形／低・高 → 金のなる木／高・低 → 問題児／低・低 → 負け犬",
 why:"市場が伸びているか（成長率）と、自社が強いか（相対シェア）の2つの軸で、事業にお金をどう配るかを考える。",
 trap:"「金のなる木」と「花形」を逆にする。金のなる木は市場の成長が止まり、シェアが高い事業。",
 gen({pick}){ const P = ["X","Y","Z"].map(l => ({l, g:pick([2, 4, 6, 12, 15, 20]), s:pick([0.4, 0.6, 1.5, 2.0, 3.0])}));
  const cls = p => p.g >= 10 ? (p.s >= 1 ? "花形" : "問題児") : (p.s >= 1 ? "金のなる木" : "負け犬"), t = pick(P), ans = cls(t);
  return {q:`市場成長率10%以上を「高」、相対的市場シェア1.0以上を「高」とする。事業${t.l}はPPMでどれに当たるか。`, table:{head:["事業","市場成長率","相対的市場シェア"], rows:P.map(p => [p.l, `${p.g}%`, p.s])},
   ans, wrongs:["花形","金のなる木","問題児","負け犬"].filter(x => x !== ans),
   steps:[`事業${t.l}：成長率 ${t.g}% → ${t.g >= 10 ? "高" : "低"}、シェア ${t.s} → ${t.s >= 1 ? "高" : "低"}`, `→ ${ans}`]}; }},
{id:"highlow", cat:"st", name:"高低点法で固定費と変動費を分ける", fig:"表",
 expr:"変動費率（単価）＝（最大の費用 − 最小の費用）÷（最大の量 − 最小の量）／ 固定費 ＝ 費用 − 単価 × 量",
 why:"量がいちばん多い月と少ない月を比べると、増えた費用はすべて変動費の分。そこから1個あたりの変動費がわかる。",
 trap:"費用の最大・最小ではなく、量の最大・最小の月を選ぶことに注意。",
 gen({ri, pick, shuf}){ const v = pick([2, 3, 4, 5]), F = pick([100, 150, 200, 300]), qs = shuf([ri(20, 40), ri(50, 70), ri(80, 100), ri(110, 140)]);
  const rows = qs.map((q, i) => [`${i + 1}月`, `${q}個`, `${n(F + v * q)}万円`]), qmax = Math.max(...qs), qmin = Math.min(...qs);
  return {q:"月ごとの生産量と総費用の表から、高低点法で固定費を求めると何万円か。", table:{head:["月","生産量","総費用"], rows},
   ans:`${F}万円`, wrongs:[`${v}万円`, `${n(F + v * qmin)}万円`, `${F + v * 10}万円`],
   steps:[`最大 ${qmax}個・${n(F + v * qmax)}万円、最小 ${qmin}個・${n(F + v * qmin)}万円`, `単価：(${F + v * qmax} − ${F + v * qmin}) ÷ (${qmax} − ${qmin}) ＝ ${v}万円/個`, `固定費：${F + v * qmin} − ${v} × ${qmin} ＝ ${F}万円`]}; }},
];
if(typeof CB_TABLE !== "undefined") READ.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算7テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"mtbfser", cat:"sys", lv:"make", name:"直列システムのMTBF", expr:"故障率 ＝ 1 ÷ MTBF → 直列は故障率を足す → 全体のMTBF ＝ 1 ÷（故障率の合計）",
   when:"「MTBF 200時間と300時間の装置を直列につないだシステムのMTBFは」。", why:"どれか1台でも壊れたら止まるので、壊れやすさ（故障率）が足し算になる。",
   ex:{q:"MTBF 200時間と300時間を直列", steps:["1/200 ＋ 1/300 ＝ 5/600 ＝ 1/120","全体 ＝ 120時間"], a:"120時間"}, trap:"MTBFをそのまま足す・平均する。", kw:["直列","MTBF"]},
  {id:"staff", cat:"mgmt", lv:"make", name:"必要な要員数", expr:"必要な人数 ＝ 規模 ÷（1人1か月の生産性 × 期間）　（切り上げ）",
   when:"「60kステップのプログラムを3か月で作る。生産性は1人月あたり5kステップ。何人必要か」。", why:"全体の量を、1人が期間内にできる量で割れば人数になる。",
   ex:{q:"60kステップ、3か月、5kステップ/人月", steps:["1人が3か月で 15k","60 ÷ 15"], a:"4人"}, trap:"期間を掛け忘れる。端数を切り捨てる。", kw:["何人","要員","生産性"]},
  {id:"discount", cat:"st", lv:"make", name:"値引きしたときの利益", expr:"売価 ＝ 定価 ×（1 − 値引率）　／　利益 ＝（売価 − 原価）× 個数",
   when:"「定価1,000円・原価700円の商品を2割引で売ると、1個の利益は」。", why:"値引きは売価だけが下がり、原価は変わらないので、利益は大きく減る。",
   ex:{q:"定価1,000円、原価700円、2割引", steps:["売価 1,000 × 0.8 ＝ 800","800 − 700"], a:"100円"}, trap:"原価にも値引率を掛けてしまう。", kw:["値引","割引","定価"]},
  {id:"roe", cat:"st", lv:"make", name:"ROE・ROA", expr:"ROE ＝ 当期純利益 ÷ 自己資本　／　ROA ＝ 利益 ÷ 総資産（総資本）",
   when:"「当期純利益50億円、自己資本500億円のときのROEは」。", why:"ROEは株主のお金でどれだけ稼いだか、ROAは会社の全財産でどれだけ稼いだか。",
   ex:{q:"純利益50、自己資本500、総資産1,000", steps:["ROE 50 ÷ 500 ＝ 10%","ROA 50 ÷ 1,000 ＝ 5%"], a:"ROE 10%、ROA 5%"}, trap:"分母を取り違える（自己資本と総資産）。", kw:["ROE","ROA","自己資本利益率"]},
  {id:"addedvalue", cat:"st", lv:"make", name:"付加価値と労働生産性", expr:"付加価値 ＝ 売上高 − 外部から買った費用（材料費など）／ 労働生産性 ＝ 付加価値 ÷ 従業員数",
   when:"「売上高5億円、材料費などの外部購入費3億円、従業員20人。労働生産性は」。", why:"会社が自分で生み出した価値（付加価値）を、働く人1人あたりにしたもの。",
   ex:{q:"売上5億、外部購入3億、20人", steps:["付加価値 5 − 3 ＝ 2億円","2億 ÷ 20"], a:"1,000万円"}, trap:"売上高をそのまま人数で割る。", kw:["付加価値","労働生産性"]},
  {id:"invdays", cat:"st", lv:"make", name:"在庫日数（在庫回転期間）", expr:"在庫日数 ＝ 在庫 ÷ 1日あたりの売上原価（年間売上原価 ÷ 365）",
   when:"「年間売上原価3,650万円、在庫300万円。在庫は何日分か」。", why:"今ある在庫が、売れるペースで何日でなくなるかを表す。短いほど効率がよい。",
   ex:{q:"年間売上原価3,650万円、在庫300万円", steps:["1日 3,650 ÷ 365 ＝ 10万円","300 ÷ 10"], a:"30日"}, trap:"売上原価を365で割り忘れる。", kw:["在庫日数","回転期間","何日分"]},
  {id:"overhead", cat:"nw", lv:"make", name:"ヘッダを含めた伝送時間", expr:"送る量 ＝ データ量 ×（1 ＋ ヘッダの割合）　／　時間 ＝ 送る量 ÷ 回線速度",
   when:"「100Mバイトのデータを、制御情報が20%付く形で1Gビット/秒の回線で送る。何秒か」。", why:"実際に流れるのはデータに制御情報（ヘッダ）を足したもの。その分だけ時間が長くなる。",
   ex:{q:"100Mバイト、ヘッダ20%、1Gビット/秒", steps:["100 × 1.2 ＝ 120Mバイト ＝ 960Mビット","960 ÷ 1,000"], a:"0.96秒"}, trap:"ヘッダの分を引いてしまう。×8を忘れる。", kw:["制御情報","ヘッダ","オーバヘッド"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  mtbfser(){ const P = pick([[200, 300, 120], [100, 400, 80], [300, 600, 200], [150, 300, 100], [600, 300, 200], [120, 120, 60]]);
    return {q:`MTBF ${P[0]}時間の装置と${P[1]}時間の装置を直列につないだ。システム全体のMTBFは何時間か。`, ans:`${P[2]}時間`, wrongs:[`${P[0] + P[1]}時間`, `${(P[0] + P[1]) / 2}時間`, `${Math.min(P[0], P[1])}時間`],
      steps:[`故障率：1/${P[0]} ＋ 1/${P[1]} ＝ 1/${P[2]}`, `全体のMTBF ＝ ${P[2]}時間`]}; },
  staff(){ const p = pick([2, 3, 4, 5]), m = pick([2, 3, 4, 6]), size = p * m * ri(3, 8) - pick([0, 0, 1]), ans = Math.ceil(size / (p * m));
    return {q:`${size}kステップのプログラムを${m}か月で作る。生産性は1人1か月あたり${p}kステップ。最低何人必要か。`, ans:`${ans}人`, wrongs:[`${Math.ceil(size / p)}人`, `${Math.floor(size / (p * m))}人`, `${Math.ceil(size / m)}人`],
      steps:[`1人が${m}か月で作れる量：${p} × ${m} ＝ ${p * m}kステップ`, `${size} ÷ ${p * m} ＝ ${rr(size / (p * m), 2)} → 切り上げ ${ans}人`]}; },
  discount(){ const L = pick([1000, 2000, 5000]), c = L * pick([0.5, 0.6, 0.7]), d = pick([0.1, 0.2, 0.25]), q = pick([100, 200, 500]), sp = L * (1 - d), ans = (sp - c) * q;
    return {q:`定価${n(L)}円・原価${n(c)}円の商品を、定価の${d * 100}%引きで${q}個売った。利益の合計は何円か。`, ans:`${n(ans)}円`, wrongs:[`${n((L - c) * q)}円`, `${n((sp - c * (1 - d)) * q)}円`, `${n(sp * q)}円`],
      steps:[`売価：${n(L)} × ${rr(1 - d, 2)} ＝ ${n(sp)}円`, `1個の利益：${n(sp)} − ${n(c)} ＝ ${n(sp - c)}円`, `× ${q}個 ＝ ${n(ans)}円`]}; },
  roe(){ const ni = pick([20, 30, 50, 80]), eq = pick([200, 400, 500, 1000]), ta = eq * pick([2, 2.5, 4]), roa = Math.random() < .4;
    const ans = roa ? rr(ni / ta * 100, 1) : rr(ni / eq * 100, 1);
    return {q:`当期純利益${ni}億円、自己資本${eq}億円、総資産${ta}億円。${roa ? "ROA（総資産利益率）" : "ROE（自己資本利益率）"}は何%か。`, ans:`${ans}%`, wrongs:[`${roa ? rr(ni / eq * 100, 1) : rr(ni / ta * 100, 1)}%`, `${rr(eq / ni, 1)}%`, `${rr(ni / (ta - eq) * 100, 1)}%`],
      steps:[roa ? "ROA ＝ 利益 ÷ 総資産" : "ROE ＝ 当期純利益 ÷ 自己資本", roa ? `${ni} ÷ ${ta} ＝ ${ans}%` : `${ni} ÷ ${eq} ＝ ${ans}%`]}; },
  addedvalue(){ const s = pick([5, 8, 10, 12]), ext = s * pick([0.4, 0.5, 0.6]), emp = pick([10, 20, 25, 40]), av = s - ext, ans = rr(av * 10000 / emp, 0);
    return {q:`売上高${s}億円、材料費などの外部購入費${rr(ext, 1)}億円、従業員${emp}人。労働生産性（1人あたり付加価値）は何万円か。`, ans:`${n(ans)}万円`, wrongs:[`${n(rr(s * 10000 / emp, 0))}万円`, `${n(rr(ext * 10000 / emp, 0))}万円`, `${n(rr(av * 1000 / emp, 0))}万円`],
      steps:[`付加価値：${s} − ${rr(ext, 1)} ＝ ${rr(av, 1)}億円 ＝ ${n(rr(av * 10000, 0))}万円`, `÷ ${emp}人 ＝ ${n(ans)}万円`]}; },
  invdays(){ const daily = pick([5, 10, 20, 30]), cogs = daily * 365, days = pick([15, 20, 30, 45]), inv = daily * days;
    return {q:`年間の売上原価${n(cogs)}万円、在庫${n(inv)}万円。在庫は何日分か（1年＝365日）。`, ans:`${days}日`, wrongs:[`${rr(inv / cogs * 100, 1)}日`, `${rr(cogs / inv, 1)}日`, `${days * 2}日`],
      steps:[`1日の売上原価：${n(cogs)} ÷ 365 ＝ ${daily}万円`, `${n(inv)} ÷ ${daily} ＝ ${days}日`]}; },
  overhead(){ const D = pick([50, 100, 200, 250]), h = pick([10, 20, 25]), sp = pick([100, 500, 1000]), bits = D * (1 + h / 100) * 8, ans = rr(bits / sp, 2);
    return {q:`${D}Mバイトのデータに、データ量の${h}%の制御情報を付けて、${sp}Mビット/秒の回線で送る。何秒かかるか。`, ans:`${ans}秒`, wrongs:[`${rr(D * 8 / sp, 2)}秒`, `${rr(D * (1 - h / 100) * 8 / sp, 2)}秒`, `${rr(D * (1 + h / 100) / sp, 2)}秒`],
      steps:[`送る量：${D} × ${rr(1 + h / 100, 2)} ＝ ${rr(D * (1 + h / 100), 1)}Mバイト ＝ ${rr(bits, 1)}Mビット`, `${rr(bits, 1)} ÷ ${sp} ＝ ${ans}秒`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });

/* 図 */
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const L = (x1, y1, x2, y2, c = "currentColor") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    mtbfser: svg(100, L(10, 36, 310, 36) + B(40, 20, 100, 32, C.b, "MTBF 200") + B(180, 20, 100, 32, C.t, "MTBF 300") + T(160, 74, "故障率 1/200 ＋ 1/300 ＝ 1/120", {fs:12}) + T(160, 92, "→ 全体のMTBF 120時間（どちらより短い）", {fs:11, c:C.r}), "直列のMTBF"),
    staff: svg(100, B(14, 12, 292, 26, C.gray, "全体 60kステップ", 11) + [0, 1, 2, 3].map(i => B(14 + i * 73, 46, 70, 26, C.b, "1人 15k", 10)).join("") + T(160, 92, "1人 ＝ 5k × 3か月 ＝ 15k → 60 ÷ 15 ＝ 4人", {fs:11, c:C.r}), "要員数"),
    discount: svg(100, B(14, 12, 292, 24, C.b, "定価 1,000", 11) + B(14, 42, 233, 24, C.o, "売価 800（2割引）", 11) + B(14, 72, 204, 22, C.gray, "原価 700", 10) + R(218, 72, 29, 22, C.g) + T(275, 88, "利益100", {fs:11, c:C.g}), "値引き"),
    roe: svg(100, B(14, 12, 140, 30, C.g, "純利益 50") + T(160, 32, "÷", {fs:16}) + B(176, 12, 130, 30, C.b, "自己資本 500") + T(160, 66, "ROE ＝ 10%（株主のお金で稼いだ割合）", {fs:11}) + T(160, 86, "ROA は 総資産 で割る", {fs:11, c:C.r}), "ROE"),
    addedvalue: svg(100, R(14, 14, 292, 28, C.gray, .3) + B(14, 14, 175, 28, C.gray, "外部購入 3億", 11) + B(189, 14, 117, 28, C.g, "付加価値 2億", 11) + T(160, 66, "付加価値 ÷ 従業員数 ＝ 労働生産性", {fs:11}) + T(160, 86, "2億 ÷ 20人 ＝ 1,000万円", {fs:12, c:C.r}), "付加価値"),
    invdays: svg(100, B(14, 14, 120, 30, C.b, "在庫 300万") + T(160, 34, "÷", {fs:16}) + B(186, 14, 120, 30, C.t, "1日 10万", 11) + T(160, 70, "＝ 30日分（売れるペースで何日もつか）", {fs:11, c:C.r}), "在庫日数"),
    overhead: svg(100, B(14, 14, 240, 28, C.b, "データ 100M", 11) + B(254, 14, 52, 28, C.o, "＋20%", 10) + T(160, 66, "実際に流れる量 ＝ 120Mバイト ＝ 960Mビット", {fs:11}) + T(160, 86, "960 ÷ 1,000Mビット/秒 ＝ 0.96秒", {fs:12, c:C.r}), "ヘッダ込み"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}

/* 計算ドリル：「表・図の読み取り」ボタン（総まとめの表の問題を出す） */
if(typeof GENS !== "undefined" && typeof CB_TABLE !== "undefined" && !GENS.some(g => g.key === "fx-read")){
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"})[c]);
  const tbl = tb => `<div class="cb-tablewrap"><table class="cb-table"><thead><tr>${tb.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${tb.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const T = {ri, pick, shuf:a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, rnd:Math.random};
  GENS.splice(Math.max(0, GENS.findIndex(g => g.key === "fx-new")), 0, {key:"fx-read", label:"表・図の読み取り", make(){
    let t, g;
    for(let k = 0; k < 10; k++){ t = pick(CB_TABLE); try{ g = t.gen(T); }catch(e){ g = null; } if(g && g.table) break; }
    const ans = String(g.ans), ws = [];
    (g.wrongs || []).forEach(w => { w = String(w); if(w !== ans && !ws.includes(w)) ws.push(w); });
    let k = 1; while(ws.length < 3 && k < 40){ const v = ans.replace(/-?[\d.]+/, m => String(Number.isInteger(+m) ? +m + (k % 2 ? 1 : -1) * Math.ceil(k / 2) : rr(+m * (1 + k / 10)))); if(v !== ans && !ws.includes(v)) ws.push(v); k++; }
    return {q:`［${t.name}］${g.q}${g.table ? tbl(g.table) : ""}${g.cap ? `<p class="small muted">${esc(g.cap)}</p>` : ""}`, ans, show:x => String(x), wrongs:ws.slice(0, 3), steps:g.steps || [], trap:t.trap || "表の見出しを先に確認しよう。"};
  }});
}
})();
