/* 第9弾：読み取り系15テーマ ＋ 計算5テーマ */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
const hex2 = v => v.toString(16).toUpperCase().padStart(2, "0");
let R5;
const again = (id, T) => R5.find(x => x.id === id).gen(T);

R5 = [
{id:"heapidx", cat:"basic", name:"配列で表したヒープの親と子", fig:"表",
 expr:"位置を1から数えると：位置 i の親 ＝ i ÷ 2（切り捨て）、左の子 ＝ 2i、右の子 ＝ 2i ＋ 1",
 why:"完全2分木は、上の段から左詰めで配列に入れると、ポインタなしで親子の位置を計算できる。",
 trap:"位置を0から数える場合と混同する（問題文の数え方を確認）。",
 gen({ri, pick}){ let v = ri(2, 8); const a = [...Array(7)].map(() => (v += ri(2, 9))); const kind = pick(["親","左の子","右の子"]), i = kind === "親" ? ri(2, 7) : ri(1, 3);
  const j = kind === "親" ? Math.floor(i / 2) : kind === "左の子" ? 2 * i : 2 * i + 1, ans = a[j - 1];
  return {q:`最小ヒープを配列に入れたもの（位置は1から）である。位置${i}の要素（${a[i - 1]}）の${kind}の値はどれか。`, table:{head:["位置", ...[1, 2, 3, 4, 5, 6, 7]], rows:[["値", ...a]]},
   ans:String(ans), wrongs:uniq(ans, [a[i] ?? a[0], a[i - 2] ?? a[2], kind === "親" ? a[i * 2 - 1] ?? a[1] : a[Math.floor(i / 2) - 1] ?? a[6], a[(j % 7)], a[6]]).slice(0, 4),
   steps:[kind === "親" ? `親の位置 ＝ ${i} ÷ 2 ＝ ${j}` : kind === "左の子" ? `左の子の位置 ＝ 2 × ${i} ＝ ${j}` : `右の子の位置 ＝ 2 × ${i} ＋ 1 ＝ ${j}`, `位置${j}の値 ＝ ${ans}`]}; }},
{id:"merge2", cat:"basic", name:"2つの整列済みの列を併合（マージ）する", fig:"表",
 expr:"2つの列の先頭どうしを比べ、小さいほうを取り出して並べる。どちらかが空になったら、残りをそのまま後ろにつける",
 why:"マージソートの中心の操作。両方とも並んでいるので、先頭だけを比べれば正しい順になる。",
 trap:"2つの列をそのままつなげる、または交互に並べてしまう。",
 gen({shuf}){ const v = shuf([11, 17, 23, 28, 34, 39, 45, 52]); const A = v.slice(0, 4).sort((x, y) => x - y), B = v.slice(4).sort((x, y) => x - y), M = [...A, ...B].sort((x, y) => x - y);
  const alt = []; for(let i = 0; i < 4; i++) alt.push(A[i], B[i]);
  return {q:"整列済みの列AとBを、昇順に併合（マージ）した結果はどれか。", table:{head:["列","値"], rows:[["A", A.join(", ")], ["B", B.join(", ")]]},
   ans:M.join(", "), wrongs:uniq(M.join(", "), [[...A, ...B].join(", "), alt.join(", "), M.slice().reverse().join(", "), [...B, ...A].join(", "), [B[0], A[0], B[1], A[1], B[2], A[2], B[3], A[3]].join(", ")]).slice(0, 4),
   steps:["先頭どうしを比べて小さいほうから取り出す", `→ ${M.join(", ")}`]}; }},
{id:"charcode", cat:"basic", name:"文字コード表から文字列を読む", fig:"表",
 expr:"16進数の値を1バイトずつ区切り、表で文字に置き換える",
 why:"コンピュータの中の文字は数値。決まった表（文字コード）で数値と文字を対応させている。",
 trap:"区切る位置を間違える。上位と下位の桁を入れ替えて読む。",
 gen({pick, shuf}){ const L = "ACDEORST".split(""), code = c => 0x41 + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(c);
  const W = pick(["CODE","DATA","STAR","ROSE","TREE","DOTS","CARD","ROAD"]), hex = W.split("").map(c => hex2(code(c))).join(" ");
  const swap = (s, i) => s.slice(0, i) + (L[(L.indexOf(s[i]) + 1) % L.length]) + s.slice(i + 1);
  return {q:`次の表の文字コードで、16進数「${hex}」が表す文字列はどれか。`, table:{head:["文字", ...L], rows:[["16進", ...L.map(c => hex2(code(c)))]]},
   ans:W, wrongs:uniq(W, [W.split("").reverse().join(""), swap(W, 1), swap(W, 3), swap(W, 0), swap(W, 2), swap(swap(W, 0), 3)]).slice(0, 4), steps:[...W.split("").map(c => `${hex2(code(c))} → ${c}`), `→ ${W}`]}; }},
{id:"asmtrace", cat:"hw", name:"レジスタと主記憶の命令を1行ずつたどる", fig:"表",
 expr:"LD：主記憶からレジスタへ読む／ADD・SUB：主記憶の値を足す・引く／ST：レジスタから主記憶へ書く",
 why:"CPUはレジスタに値を持ってきて計算し、結果を主記憶に戻す。1命令ずつレジスタの値を書きながら追う。",
 trap:"番地（100など）そのものを計算に使ってしまう。使うのはその番地の中身。",
 gen({ri, pick}){ const m = [ri(10, 60), ri(5, 40), ri(1, 30)], op2 = pick(["ADD","SUB"]), r1 = m[0], r2 = op2 === "ADD" ? r1 + m[1] : r1 - m[1], r3 = r2 + m[2];
  return {q:`次のプログラムを実行したあと、103番地に入っている値はいくつか。　①LD GR1, 100番地　②${op2} GR1, 101番地　③ADD GR1, 102番地　④ST GR1, 103番地`, table:{head:["番地","100","101","102","103"], rows:[["内容", ...m, 0]]},
   ans:String(r3), wrongs:uniq(r3, [r2, op2 === "ADD" ? r1 - m[1] + m[2] : r1 + m[1] + m[2], 100 + (op2 === "ADD" ? 101 : -101) + 102, m[2], r3 + 10]).slice(0, 4),
   steps:[`①GR1 ＝ ${r1}`, `②GR1 ＝ ${r1} ${op2 === "ADD" ? "＋" : "−"} ${m[1]} ＝ ${r2}`, `③GR1 ＝ ${r2} ＋ ${m[2]} ＝ ${r3}`, `④103番地 ← ${r3}`]}; }},
{id:"endian", cat:"hw", name:"エンディアン：4バイトの値をメモリに置く順番", fig:"表",
 expr:"ビッグエンディアン：上位のバイトから小さい番地へ／リトルエンディアン：下位のバイトから小さい番地へ",
 why:"同じ値でも、バイトを置く順番がCPUによって違う。違う機械どうしでデータを渡すときに問題になる。",
 trap:"ビッグとリトルを逆に覚える。",
 gen({ri, pick}){ const b = []; while(b.length < 4){ const x = ri(16, 255); if(!b.includes(x)) b.push(x); } const val = b.map(hex2).join(""), little = Math.random() < .5, k = ri(0, 3), order = little ? b.slice().reverse() : b, ans = hex2(order[k]);
  return {q:`4バイトの値 ${val}（16進）を、${little ? "リトル" : "ビッグ"}エンディアンで100番地から置く。${100 + k}番地に入る1バイトはどれか。`, table:{head:["番地","100","101","102","103"], rows:[["内容","?","?","?","?"]]},
   ans, wrongs:uniq(ans, [...b.map(hex2), hex2(order[3 - k])]).slice(0, 4),
   steps:[`${little ? "下位" : "上位"}のバイトから順に置く：${order.map(hex2).join(" ")}`, `${100 + k}番地 ＝ ${ans}`]}; }},
{id:"rporto", cat:"sys", name:"RPO・RTOの要件を満たす、最も安いバックアップ方式", fig:"表",
 expr:"RPO：どの時点まで戻せるか（失ってよいデータの時間）／RTO：何時間で復旧するか → 両方を満たす中で最も安いもの",
 why:"要件が厳しいほど費用は高くなる。過剰な方式を選ばず、満たす中で最も安いものを選ぶ。",
 trap:"RPO と RTO を取り違える。片方だけを満たす方式を選ぶ。",
 gen({pick}){ const M = [["テープへ毎日バックアップ", 24, 48, 100], ["ディスクへ毎日バックアップ", 24, 4, 200], ["遠隔地へ1時間ごとに複製", 1, 12, 300], ["遠隔地へ常時レプリケーション", 0, 1, 800]];
  const [rpo, rto, ai] = pick([[24, 48, 0], [24, 6, 1], [2, 24, 2], [0.5, 2, 3]]);
  return {q:`RPO ${rpo}時間以内、RTO ${rto}時間以内という要件を満たす方式のうち、最も費用が安いものはどれか。`, table:{head:["方式","RPO","RTO","費用（万円）"], rows:M.map(m => [m[0], `${m[1]}時間`, `${m[2]}時間`, m[3]])},
   ans:M[ai][0], wrongs:M.filter((_, i) => i !== ai).map(m => m[0]), steps:[...M.map(m => `${m[0]}：${m[1] <= rpo && m[2] <= rto ? "満たす" : "満たさない"}`), `満たす中で最も安いのは ${M[ai][0]}`]}; }},
{id:"vmhost", cat:"sys", name:"仮想マシンを載せるのに必要な物理サーバの台数", fig:"表",
 expr:"CPUの合計 ÷ 1台のCPU、メモリの合計 ÷ 1台のメモリ をそれぞれ切り上げ → 大きいほうの台数が必要",
 why:"CPUとメモリのどちらか一方でも足りなければ載らない。厳しいほうで台数が決まる。",
 trap:"CPUだけ（またはメモリだけ）で台数を決める。",
 gen({pick}){ const V = [...Array(5)].map((_, i) => [`VM${i + 1}`, pick([2, 4, 8]), pick([4, 8, 16, 32])]), hc = pick([16, 24]), hm = pick([32, 64]);
  const sc = V.reduce((a, v) => a + v[1], 0), sm = V.reduce((a, v) => a + v[2], 0), nc = Math.ceil(sc / hc), nm = Math.ceil(sm / hm), ans = Math.max(nc, nm);
  if(nc === nm) return again("vmhost", {pick});
  return {q:`物理サーバ1台のCPUは${hc}コア、メモリは${hm}Gバイト。次の仮想マシンをすべて載せるには、最低何台必要か（合計で考える）。`, table:{head:["仮想マシン","CPU（コア）","メモリ（Gバイト）"], rows:V},
   ans:`${ans}台`, wrongs:uniq(`${ans}台`, [`${Math.min(nc, nm)}台`, `${nc + nm}台`, `${ans + 1}台`, "5台"]).slice(0, 4),
   steps:[`CPU：${sc} ÷ ${hc} → ${nc}台`, `メモリ：${sm} ÷ ${hm} → ${nm}台`, `大きいほう → ${ans}台`]}; }},
{id:"setops", cat:"db", name:"和・積・差（UNION・INTERSECT・EXCEPT）の件数", fig:"表",
 expr:"UNION：どちらかにある（重複は1つ）／INTERSECT：両方にある／EXCEPT：左にあって右にない",
 why:"2つの表を集合として組み合わせる。ベン図を思い浮かべると数えやすい。",
 trap:"UNION で重複を2回数える。EXCEPT の左右を逆にする。",
 gen({pick, shuf}){ const all = shuf(["C01","C02","C03","C04","C05","C06","C07","C08"]), A = all.slice(0, 5).sort(), B = all.slice(2, 7).sort();
  const op = pick(["UNION","INTERSECT","EXCEPT"]), I = A.filter(x => B.includes(x)), U = [...new Set([...A, ...B])], E = A.filter(x => !B.includes(x)), ans = {UNION:U.length, INTERSECT:I.length, EXCEPT:E.length}[op];
  return {q:`A店の会員表とB店の会員表に「SELECT 会員番号 FROM A店 ${op} SELECT 会員番号 FROM B店」を実行した。結果は何行か。`, table:{head:["表","会員番号"], rows:[["A店", A.join("、")], ["B店", B.join("、")]]},
   ans:`${ans}行`, wrongs:uniq(`${ans}行`, [`${U.length}行`, `${I.length}行`, `${E.length}行`, `${A.length + B.length}行`, `${B.filter(x => !A.includes(x)).length + 1}行`]).slice(0, 4),
   steps:[`両方にある：${I.join("、")}（${I.length}）`, `Aだけ：${E.join("、")}（${E.length}）`, `${op} → ${ans}行`]}; }},
{id:"deadlock", cat:"db", name:"ロックの順番から、デッドロックが起きうる組合せ", fig:"表",
 expr:"2つのトランザクションが、同じ2つの資源を逆の順番でロックすると、互いに待ち合ってデッドロックになりうる",
 why:"どのトランザクションも同じ順番でロックするように決めておけば、デッドロックは起きない。",
 trap:"同じ資源を使うだけでデッドロックになると考える（順番が同じなら待つだけで済む）。",
 gen({shuf}){ const [X, Y, Z] = shuf(["在庫表","受注表","顧客表"]), T = shuf(["T1","T2","T3"]);
  const rows = [[T[0], `${X} → ${Y}`], [T[1], `${Y} → ${X}`], [T[2], `${X} → ${Z}`]].sort(), ans = [T[0], T[1]].sort().join(" と ");
  const others = [[T[0], T[2]], [T[1], T[2]]].map(p => p.sort().join(" と "));
  return {q:"3つのトランザクションが、それぞれ次の順番で2つの表をロックする。デッドロックが起きる可能性がある組合せはどれか。", table:{head:["トランザクション","ロックする順番"], rows},
   ans, wrongs:[...others, "どの組合せでも起きない"], steps:[`${T[0]}は ${X}→${Y}、${T[1]}は ${Y}→${X}：逆の順番 → 互いに待つ可能性`, `${T[2]}は ${X}→${Z}：ほかと逆の順番の組がない`]}; }},
{id:"dnsrec", cat:"nw", name:"DNSのレコード表から、つながる先のIPアドレス", fig:"表",
 expr:"A：名前 → IPアドレス／MX：そのドメインのメールを受け取るサーバ名／CNAME：別名 → 本当の名前",
 why:"MX や CNAME は名前を返すので、もう一度 A レコードを引いて IP アドレスにたどり着く。",
 trap:"MX や CNAME の先をたどらずに止まってしまう。",
 gen({pick, shuf}){ const ips = shuf(["192.0.2.10","192.0.2.20","192.0.2.30","192.0.2.40"]), mail = pick(["mail","mx1"]), web = pick(["web","srv"]);
  const rows = [["example.jp", "MX", `${mail}.example.jp`], [`${mail}.example.jp`, "A", ips[0]], ["www.example.jp", "CNAME", `${web}.example.jp`], [`${web}.example.jp`, "A", ips[1]], ["ns.example.jp", "A", ips[2]]];
  const askMail = Math.random() < .5, ans = askMail ? ips[0] : ips[1];
  return {q:askMail ? "「user@example.jp」あてのメールが届けられるサーバのIPアドレスはどれか。" : "「www.example.jp」にアクセスしたとき、つながるサーバのIPアドレスはどれか。", table:{head:["名前","種類","値"], rows},
   ans, wrongs:ips.filter(x => x !== ans).slice(0, 3),
   steps:askMail ? ["example.jp の MX → " + `${mail}.example.jp`, `${mail}.example.jp の A → ${ips[0]}`] : [`www.example.jp の CNAME → ${web}.example.jp`, `${web}.example.jp の A → ${ips[1]}`]}; }},
{id:"privip", cat:"nw", name:"プライベートIPアドレスを見分ける", fig:"表",
 expr:"プライベートアドレス：10.0.0.0〜10.255.255.255／172.16.0.0〜172.31.255.255／192.168.0.0〜192.168.255.255",
 why:"社内などで自由に使えるアドレス。インターネットで直接は使えないので、外に出るときはNATで変換する。",
 trap:"172.32.x.x や 192.169.x.x のような、範囲のすぐ外を選ぶ。",
 gen({ri, pick, shuf}){ const ok = pick([`10.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`, `172.${ri(16, 31)}.${ri(0, 255)}.${ri(1, 254)}`, `192.168.${ri(0, 255)}.${ri(1, 254)}`]);
  const ng = shuf([`172.${pick([15, 32, 33])}.${ri(0, 255)}.${ri(1, 254)}`, `192.${pick([167, 169])}.${ri(0, 255)}.${ri(1, 254)}`, `11.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`, `203.0.113.${ri(1, 254)}`]).slice(0, 3);
  return {q:"次のうち、プライベートIPアドレスはどれか。", table:{head:["クラスの目安","プライベートアドレスの範囲"], rows:[["A","10.0.0.0 〜 10.255.255.255"], ["B","172.16.0.0 〜 172.31.255.255"], ["C","192.168.0.0 〜 192.168.255.255"]]},
   ans:ok, wrongs:ng, steps:[`${ok}：範囲に入る`, ...ng.map(x => `${x}：範囲の外`)]}; }},
{id:"hashchk", cat:"nw", name:"ハッシュ値を比べて、改ざんされたファイルを見つける", fig:"表",
 expr:"配布元が公開したハッシュ値と、受け取ったファイルから計算したハッシュ値を比べる。1文字でも違えば改ざん（または破損）",
 why:"ファイルが少しでも変わると、ハッシュ値は大きく変わる。だから比べるだけで改ざんがわかる。",
 trap:"ファイルの大きさが同じなら改ざんされていないと考える。",
 gen({ri, pick, shuf}){ const files = shuf(["setup.exe","manual.pdf","driver.zip","update.msi"]), h = () => [...Array(8)].map(() => "0123456789abcdef"[ri(0, 15)]).join(""), bad = ri(0, 3);
  const rows = files.map((f, i) => { const a = h(); let b = a; if(i === bad){ const p = ri(2, 6); b = a.slice(0, p) + (a[p] === "7" ? "3" : "7") + a.slice(p + 1); } return [f, a, b]; });
  return {q:"配布元が公開しているハッシュ値と、ダウンロードしたファイルから計算したハッシュ値である。改ざんされた疑いがあるファイルはどれか。", table:{head:["ファイル","公開されたハッシュ値","計算したハッシュ値"], rows},
   ans:files[bad], wrongs:files.filter((_, i) => i !== bad), steps:[...rows.map(r => `${r[0]}：${r[1] === r[2] ? "一致" : "一致しない"}`), "一致しないファイルが改ざんの疑い"]}; }},
{id:"equiv", cat:"dev", name:"同値分割でテストデータを選ぶ", fig:"表",
 expr:"入力を、同じ動きをするグループ（同値クラス）に分け、各グループから代表の値を1つずつ選ぶ",
 why:"同じグループの値はどれを選んでも結果が同じになるはずなので、1つ試せば十分。テストの数を減らせる。",
 trap:"同じグループから2つ選び、別のグループを試さない。",
 gen({pick}){ const lo = pick([10, 20, 30]), hi = lo + pick([20, 30, 50]), mid = Math.round((lo + hi) / 2), s = v => v.join("、");
  const ans = s([lo - 5, mid, hi + 5]);
  return {q:"次の仕様をテストする。同値分割で、各グループから1つずつ選んだテストデータとして適切なものはどれか。", table:{head:["入力値","動作"], rows:[[`${lo}未満`, "エラー"], [`${lo}以上${hi}以下`, "受け付ける"], [`${hi}より大きい`, "エラー"]]},
   ans, wrongs:[s([lo, mid, hi]), s([lo - 5, lo - 1, mid]), s([mid, hi + 5, hi + 10])],
   steps:[`グループは3つ：${lo}未満／${lo}〜${hi}／${hi}より大きい`, `それぞれから1つ：${ans}`]}; }},
{id:"budgetvar", cat:"mgmt", name:"予算と実績の表から、超過額が最も大きい費目", fig:"表",
 expr:"差異 ＝ 実績 − 予算（プラスなら予算超過）。超過額と超過率（差異 ÷ 予算）は別のものさし",
 why:"金額で大きいものから手を打つのが基本。小さい費目は率が大きくても、金額への影響は小さい。",
 trap:"超過額ではなく、超過率がいちばん大きい費目を選ぶ。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){ const I = shuf(["人件費","外注費","機器費","交通費"]).map(nm => { const b = pick([50, 100, 300, 500, 800]); return [nm, b, b + pick([-20, 5, 10, 20, 30, 40, 60])]; });
   const d = I.map(x => x[2] - x[1]), mx = Math.max(...d), i = d.indexOf(mx), rate = I.map(x => (x[2] - x[1]) / x[1]), ri2 = rate.indexOf(Math.max(...rate)); if(d.filter(x => x === mx).length > 1 || ri2 === i) continue;
   return {q:"プロジェクトの予算と実績の表である。予算に対する超過額が最も大きい費目はどれか。", table:{head:["費目","予算（万円）","実績（万円）"], rows:I},
    ans:I[i][0], wrongs:I.filter((_, k) => k !== i).map(x => x[0]), steps:[...I.map((x, k) => `${x[0]}：${x[2]} − ${x[1]} ＝ ${d[k]}（${rr(rate[k] * 100, 1)}%）`), `超過額が最大は ${I[i][0]}（超過率が最大の ${I[ri2][0]} とは別）`]}; }
  return again("equiv", {pick}); }},
{id:"ltv", cat:"st", name:"顧客生涯価値（LTV）を比べる", fig:"表",
 expr:"LTV ＝ 1年の購入額 × 利益率 × 取引を続ける年数",
 why:"1回の売上だけでなく、取引が続く間にもたらす利益の合計で、大切な顧客を見分ける。",
 trap:"購入額だけ、または継続年数だけで選ぶ。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){ const C = shuf(["顧客A","顧客B","顧客C","顧客D"]).map(nm => ({nm, p:pick([50, 100, 200, 300]), r:pick([0.1, 0.2, 0.3]), y:pick([1, 2, 3, 5])}));
   C.forEach(c => c.v = rr(c.p * c.r * c.y, 1)); const s = C.slice().sort((a, b) => b.v - a.v), big = C.slice().sort((a, b) => b.p - a.p)[0]; if(s[0].v === s[1].v || big === s[0]) continue;
   return {q:"顧客ごとの取引の表である。顧客生涯価値（LTV）が最も大きい顧客はどれか。", table:{head:["顧客","1年の購入額（万円）","利益率","継続年数"], rows:C.map(c => [c.nm, c.p, `${c.r * 100}%`, `${c.y}年`])},
    ans:s[0].nm, wrongs:C.filter(c => c !== s[0]).map(c => c.nm), steps:[...C.map(c => `${c.nm}：${c.p} × ${c.r} × ${c.y} ＝ ${c.v}万円`), `最大は ${s[0].nm}`]}; }
  return again("budgetvar", {pick, shuf}); }},
];
if(typeof CB_TABLE !== "undefined") R5.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算5テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"cyclomatic", cat:"dev", lv:"make", name:"サイクロマティック複雑度", expr:"複雑度 ＝ 判断（分岐）の数 ＋ 1　／　流れ図なら 辺の数 − 節の数 ＋ 2",
   when:"「if文が3つあるプログラムのサイクロマティック複雑度は」。", why:"独立した通り道の数。大きいほどテストが大変で、間違いが入りやすい。",
   ex:{q:"判断が3つ", steps:["3 ＋ 1"], a:"4"}, trap:"＋1 を忘れる。辺と節を逆にする。", kw:["サイクロマティック","複雑度"]},
  {id:"masknum", cat:"nw", lv:"make", name:"プレフィックス長とサブネットマスク", expr:"/n は、先頭から n ビットを1にした値。最後の数 ＝ 256 − 2^(32 − n)（/24〜/30 のとき）",
   when:"「/26 のサブネットマスクを10進数で表すと」。", why:"1が並ぶ部分がネットワーク部、0の部分がホスト部。",
   ex:{q:"/26", steps:["32 − 26 ＝ 6ビットが0","256 − 2⁶ ＝ 192"], a:"255.255.255.192"}, trap:"2⁶ をそのまま書いてしまう（64）。", kw:["サブネットマスク","プレフィックス"]},
  {id:"velocity", cat:"mgmt", lv:"make", name:"ベロシティから必要なスプリント数", expr:"必要なスプリント数 ＝ 残りのストーリーポイント ÷ ベロシティ（1スプリントで終わる量の平均）→ 切り上げ",
   when:"「残り120ポイント、過去のベロシティが25・30・35のとき、あと何スプリント必要か」。", why:"チームの実績のペースで、残りの量が何回分かを見積もる。",
   ex:{q:"残り120、ベロシティ 25・30・35", steps:["平均 30","120 ÷ 30"], a:"4スプリント"}, trap:"切り上げを忘れる。最大のベロシティで計算する。", kw:["ベロシティ","ストーリーポイント","スプリント"]},
  {id:"pertsd", cat:"mgmt", lv:"make", name:"三点見積りのばらつき（標準偏差）", expr:"標準偏差 ＝（悲観値 − 楽観値）÷ 6　／　分散 ＝ 標準偏差²（経路全体の分散は足し算）",
   when:"「楽観値4日・悲観値16日の作業の標準偏差は」。", why:"楽観と悲観の幅が広いほど、見積りの不確かさが大きい。",
   ex:{q:"楽観4、悲観16", steps:["(16 − 4) ÷ 6"], a:"2日"}, trap:"÷6 を ÷2 にしてしまう。", kw:["標準偏差","悲観値","楽観値"]},
  {id:"gbcost", cat:"hw", lv:"make", name:"容量あたりの単価で記憶装置を比べる", expr:"容量単価 ＝ 価格 ÷ 容量（円/Gバイト）→ 小さいほど割安",
   when:"「2Tバイトで1万円のHDDと、1Tバイトで1.2万円のSSD。1Gバイトあたりの価格は」。", why:"容量が違う製品は、価格をそのまま比べられない。同じ容量あたりにそろえる。",
   ex:{q:"2Tバイト（2,000Gバイト）で10,000円", steps:["10,000 ÷ 2,000"], a:"5円/Gバイト"}, trap:"TとGの換算を間違える。", kw:["容量単価","1Gバイトあたり"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  cyclomatic(){ if(Math.random() < .5){ const d = pick([2, 3, 4, 5, 6]); return {q:`判断（if文やループの条件）が${d}個あるプログラムのサイクロマティック複雑度は？`, ans:String(d + 1), wrongs:[String(d), String(d * 2), String(d + 2)], steps:[`判断の数 ＋ 1 ＝ ${d} ＋ 1 ＝ ${d + 1}`]}; }
    const N = pick([6, 7, 8, 9]), E = N + pick([1, 2, 3]), ans = E - N + 2;
    return {q:`流れ図の節（ノード）が${N}個、辺（矢印）が${E}本のとき、サイクロマティック複雑度は？`, ans:String(ans), wrongs:[String(N - E + 2), String(E - N), String(E + N)], steps:[`辺 − 節 ＋ 2 ＝ ${E} − ${N} ＋ 2 ＝ ${ans}`]}; },
  masknum(){ const p = pick([20, 22, 24, 25, 26, 27, 28, 29, 30]), m = p >= 24 ? `255.255.255.${256 - 2 ** (32 - p)}` : `255.255.${256 - 2 ** (24 - p)}.0`;
    const mk = q => q >= 24 ? `255.255.255.${256 - 2 ** (32 - q)}` : `255.255.${256 - 2 ** (24 - q)}.0`;
    return {q:`プレフィックス長 /${p} のサブネットマスクを10進数で表すと？`, ans:m, wrongs:uniq(m, [mk(p + 1), mk(p - 1), p > 24 ? `255.255.255.${2 ** (32 - p)}` : p < 24 ? `255.255.${2 ** (24 - p)}.0` : "255.255.0.0", mk(p + 2), mk(p - 2), "255.255.255.0"]).slice(0, 4),
      steps:p >= 24 ? [`32 − ${p} ＝ ${32 - p}ビットが0`, `256 − 2^${32 - p} ＝ ${256 - 2 ** (32 - p)}`] : [`3つ目の数で ${24 - p}ビットが0`, `256 − 2^${24 - p} ＝ ${256 - 2 ** (24 - p)}、最後は0`]}; },
  velocity(){ const v = pick([[25, 30, 35], [18, 20, 22], [40, 45, 50], [12, 15, 18]]), avg = (v[0] + v[1] + v[2]) / 3, rem = Math.round(avg * pick([3.2, 4, 4.5, 5.3, 6])), ans = Math.ceil(rem / avg);
    return {q:`残りのストーリーポイントは${rem}。直近3回のスプリントのベロシティは ${v.join("・")}。平均のペースで進むと、あと何スプリント必要か。`, ans:`${ans}回`, wrongs:[`${Math.floor(rem / avg)}回`, `${Math.ceil(rem / v[2])}回`, `${Math.ceil(rem / v[0]) + (Math.ceil(rem / v[0]) === ans ? 1 : 0)}回`],
      steps:[`平均 ＝ ${v.join(" ＋ ")} ÷ 3 ＝ ${rr(avg, 1)}`, `${rem} ÷ ${rr(avg, 1)} ＝ ${rr(rem / avg, 2)} → 切り上げ ${ans}回`]}; },
  pertsd(){ const o = pick([2, 3, 4, 6]), p = o + pick([6, 12, 18, 24]), sd = (p - o) / 6, v = Math.random() < .3;
    return {q:`楽観値${o}日、悲観値${p}日の作業。三点見積りの${v ? "分散" : "標準偏差"}は？`, ans:v ? `${rr(sd * sd, 2)}` : `${rr(sd, 2)}日`, wrongs:v ? [`${rr(sd, 2)}`, `${rr((p - o) / 2, 2)}`, `${rr(sd * sd * 2, 2)}`] : [`${rr((p - o) / 2, 2)}日`, `${rr(sd * sd, 2)}日`, `${rr((p + o) / 6, 2)}日`],
      steps:[`標準偏差 ＝ (${p} − ${o}) ÷ 6 ＝ ${rr(sd, 2)}`, v ? `分散 ＝ ${rr(sd, 2)}² ＝ ${rr(sd * sd, 2)}` : "（分散はこの2乗）"]}; },
  gbcost(){ const tb = pick([0.5, 1, 2, 4]), yen = pick([6000, 8000, 10000, 12000, 20000]), ans = rr(yen / (tb * 1000), 2);
    return {q:`容量${tb}Tバイトで${n(yen)}円の記憶装置。1Gバイトあたりの価格は何円か（1T＝1,000G）。`, ans:`${ans}円`, wrongs:[`${rr(yen / tb, 0)}円`, `${rr(tb * 1000 / yen, 3)}円`, `${rr(yen / (tb * 1024), 2) === ans ? rr(ans * 2, 2) : rr(yen / (tb * 1024), 2)}円`],
      steps:[`${tb}Tバイト ＝ ${n(tb * 1000)}Gバイト`, `${n(yen)} ÷ ${n(tb * 1000)} ＝ ${ans}円/Gバイト`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const L = (x1, y1, x2, y2, c = "currentColor") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const D = (x, y, s) => `<polygon points="${x},${y - 13} ${x + 22},${y} ${x},${y + 13} ${x - 22},${y}" fill="${C.o}" fill-opacity=".85"/>` + T(x, y + 4, s, {fs:10, c:"#fff"});
  const F = {
    cyclomatic: svg(120, D(60, 24, "if") + D(60, 62, "if") + D(60, 100, "if") + L(60, 37, 60, 49) + L(60, 75, 60, 87) + L(82, 24, 110, 24, C.r) + L(82, 62, 110, 62, C.r) + L(82, 100, 110, 100, C.r) + T(124, 28, "1", {fs:11, c:C.r}) + T(124, 66, "2", {fs:11, c:C.r}) + T(124, 104, "3", {fs:11, c:C.r}) + T(230, 54, "判断 3 ＋ 1", {fs:13}) + T(230, 76, "＝ 複雑度 4", {fs:13, c:C.r}), "サイクロマティック複雑度"),
    masknum: svg(100, [...Array(8)].map((_, i) => B(30 + i * 32, 16, 28, 26, i < 2 ? C.b : C.gray, i < 2 ? "1" : "0", 12)).join("") + T(160, 62, "/26 → 最後の8ビットのうち先頭2ビットが1", {fs:11}) + T(160, 84, "128 ＋ 64 ＝ 192 ＝ 256 − 2⁶", {fs:12, c:C.r}), "サブネットマスク"),
    velocity: svg(100, [25, 30, 35].map((v, i) => R(30 + i * 50, 80 - v * 1.6, 36, v * 1.6, C.b) + T(48 + i * 50, 74 - v * 1.6, v, {fs:11})).join("") + T(220, 40, "平均 30／スプリント", {fs:11}) + T(220, 62, "120 ÷ 30 ＝ 4回", {fs:13, c:C.r}) + T(100, 94, "直近のベロシティ", {fs:10}), "ベロシティ"),
    pertsd: svg(100, L(30, 50, 290, 50) + `<circle cx="50" cy="50" r="6" fill="${C.g}"/><circle cx="270" cy="50" r="6" fill="${C.r}"/>` + T(50, 34, "楽観 4", {fs:11, c:C.g}) + T(270, 34, "悲観 16", {fs:11, c:C.r}) + T(160, 76, "幅 12 ÷ 6 ＝ 標準偏差 2", {fs:13, c:C.r}), "PERTの標準偏差"),
    gbcost: svg(100, B(14, 14, 140, 34, C.b, "HDD 2Tバイト 1万円", 10) + B(166, 14, 140, 34, C.t, "SSD 1Tバイト 1.2万円", 10) + T(84, 70, "5円/Gバイト", {fs:12, c:C.r}) + T(236, 70, "12円/Gバイト", {fs:12, c:C.r}) + T(160, 92, "価格 ÷ 容量で、同じものさしにそろえる", {fs:10}), "容量単価"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
