/* 第11弾：読み取り系15テーマ ＋ 計算5テーマ */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
let R7;
const again = (id, T) => R7.find(x => x.id === id).gen(T);

R7 = [
{id:"halfadder", cat:"basic", name:"半加算器の真理値表（和Sと桁上がりC）", fig:"表",
 expr:"S（和）＝ A XOR B／C（桁上がり）＝ A AND B。1 ＋ 1 ＝ 10（2進数）なので S＝0、C＝1",
 why:"1ビットどうしの足し算を論理回路で作ったもの。2つ組み合わせると下からの桁上がりも足せる全加算器になる。",
 trap:"S を OR で考えて、1 ＋ 1 の S を 1 にしてしまう。",
 gen({pick}){ const rows = [[0,0],[0,1],[1,0],[1,1]], k = pick([0, 1, 2, 3]), [a, b] = rows[k], out = pick(["S","C"]), ans = out === "S" ? (a ^ b) : (a & b);
  const pair = (s, c) => `S＝${s}、C＝${c}`, A = pair(a ^ b, a & b);
  return {q:`半加算器に A＝${a}、B＝${b} を入れたときの出力はどれか。`, table:{head:["A","B","S（和）","C（桁上がり）"], rows:rows.map((r, i) => i === k ? [r[0], r[1], "?", "?"] : [r[0], r[1], r[0] ^ r[1], r[0] & r[1]])},
   ans:A, wrongs:uniq(A, [pair(0, 0), pair(0, 1), pair(1, 0), pair(1, 1)]).slice(0, 3), steps:[`S ＝ ${a} XOR ${b} ＝ ${a ^ b}`, `C ＝ ${a} AND ${b} ＝ ${a & b}`]}; }},
{id:"bstsearch", cat:"basic", name:"2分探索木をたどって、値を探すときの比較回数", fig:"表",
 expr:"根から始め、探す値が小さければ左の子、大きければ右の子へ進む。比べた節の数が比較回数",
 why:"左の部分木はすべて小さく、右の部分木はすべて大きいので、比べるたびに探す範囲が半分ほどになる。",
 trap:"左右を逆に進む。最後に見つけた節を回数に入れ忘れる。",
 gen({shuf, pick}){ const vals = shuf([15, 25, 30, 40, 50, 60, 70, 80, 90]).slice(0, 7); const root = {v:vals[0]};
  const ins = v => { let p = root; for(;;){ const s = v < p.v ? "l" : "r"; if(!p[s]){ p[s] = {v}; return; } p = p[s]; } }; vals.slice(1).forEach(ins);
  const rows = []; const walk = (p, par, side) => { if(!p) return; rows.push([p.v, par ?? "（根）", side ?? "－", p.l?.v ?? "－", p.r?.v ?? "－"]); walk(p.l, p.v, "左"); walk(p.r, p.v, "右"); }; walk(root);
  const t = pick(vals.slice(1)); let p = root, c = 0; const path = []; while(p){ c++; path.push(p.v); if(p.v === t) break; p = t < p.v ? p.l : p.r; }
  return {q:`値を ${vals.join("、")} の順に入れて作った2分探索木がある。値 ${t} を根から探すとき、何回の比較で見つかるか。`, table:{head:["節","親","親から見て","左の子","右の子"], rows},
   ans:`${c}回`, wrongs:uniq(`${c}回`, [`${c - 1}回`, `${c + 1}回`, `${vals.indexOf(t) + 1}回`, `${c + 2}回`, "1回"]).slice(0, 3), steps:[`たどる道：${path.join(" → ")}`, `比べた節 ${c}個`]}; }},
{id:"runlength", cat:"basic", name:"ランレングス圧縮後の大きさ", fig:"表",
 expr:"同じ記号が続く部分を「記号 ＋ 続く回数」の組で表す。組の数 × 1組の大きさ が圧縮後の大きさ",
 why:"同じ色が続く画像（白い背景など）のように、繰り返しが多いデータで大きく縮む。",
 trap:"記号が変わる回数（組の数）を数え間違える。",
 gen({ri, pick}){ const sym = ["W","B"], runs = [...Array(ri(3, 6))].map(() => ri(1, 9)); let s = ""; runs.forEach((r, i) => s += sym[i % 2].repeat(r));
  const pairs = runs.length, ans = pairs * 2;
  return {q:`次の白（W）黒（B）の画素の列を、「記号1バイト ＋ 回数1バイト」の組でランレングス圧縮した。圧縮後は何バイトか。`, table:{head:["画素の列（${s.length}画素）"], rows:[[s]]},
   ans:`${ans}バイト`, wrongs:uniq(`${ans}バイト`, [`${pairs}バイト`, `${s.length}バイト`, `${(pairs + 1) * 2}バイト`, `${(pairs - 1) * 2}バイト`, `${s.length * 2}バイト`]).slice(0, 3),
   steps:[`続く部分：${runs.map((r, i) => sym[i % 2] + r).join(" ")}（${pairs}組）`, `${pairs}組 × 2バイト ＝ ${ans}バイト`]}; }},
{id:"semaphore", cat:"hw", name:"セマフォの値と、待たされるプロセス", fig:"表",
 expr:"P操作：値を1減らす（0なら待つ）／V操作：値を1増やす（待っているプロセスがあれば起こす）",
 why:"同時に使える数が決まった資源（プリンタなど）を、複数のプロセスが取り合うときの排他制御のしくみ。",
 trap:"値が0のときに P操作をしても、そのまま進めると考える。",
 gen({pick}){ const init = pick([1, 2]); let v = init; const ops = [], waits = []; const ps = ["A","B","C","D"];
  const seq = pick([["P:A","P:B","P:C","V:A","P:D"], ["P:A","P:B","V:A","P:C","P:D"], ["P:A","V:A","P:B","P:C","P:D"]]);
  seq.forEach(x => { const [o, p] = x.split(":"); if(o === "P"){ if(v > 0){ v--; ops.push([`${p} が P操作`, v, "使用開始"]); } else { waits.push(p); ops.push([`${p} が P操作`, v, "待ち"]); } } else { if(waits.length){ const w = waits.shift(); ops.push([`${p} が V操作`, v, `${w} が使用開始`]); } else { v++; ops.push([`${p} が V操作`, v, "－"]); } } });
  const ans = waits.length ? waits.join("、") : "なし", body = ops.map((o, i) => [`${i + 1}`, o[0]]);
  return {q:`セマフォの初期値が ${init} のとき、次の順で操作した。最後の時点で待たされているプロセスはどれか。`, table:{head:["順","操作"], rows:body},
   ans, wrongs:uniq(ans, ["なし", "A", "B", "C", "D", "C、D", "B、C"]).slice(0, 3), steps:[...ops.map(o => `${o[0]} → 値 ${o[1]}、${o[2]}`), `待ち：${ans}`]}; }},
{id:"firstfit", cat:"hw", name:"空き領域の割り当て：ファーストフィットとベストフィット", fig:"表",
 expr:"ファーストフィット：先頭から見て最初に入る空きに入れる／ベストフィット：入る空きのうち、いちばん小さいものに入れる",
 why:"ベストフィットは大きな空きを残せるが、使えない小さなすき間（断片化）が増えやすい。",
 trap:"ベストフィットで、ちょうど入らない（小さすぎる）空きを選ぶ。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){ const free = shuf([40, 90, 60, 120, 30, 75]).slice(0, 5), req = pick([35, 50, 55, 70]), kind = pick(["ファーストフィット","ベストフィット"]);
   const fits = free.map((f, i) => [f, i]).filter(x => x[0] >= req); if(fits.length < 2) continue;
   const ff = fits[0][1], bf = fits.slice().sort((a, b) => a[0] - b[0])[0][1]; if(ff === bf) continue; const a = kind === "ファーストフィット" ? ff : bf, lab = i => `空き${i + 1}（${free[i]}kバイト）`;
   return {q:`主記憶の空き領域が先頭から次のように並んでいる。${req}kバイトの領域を${kind}で割り当てると、どの空きが使われるか。`, table:{head:["空き領域", ...free.map((_, i) => `空き${i + 1}`)], rows:[["大きさ（kバイト）", ...free]]},
    ans:lab(a), wrongs:[a === ff ? bf : ff, ...free.map((_, i) => i).filter(i => i !== ff && i !== bf)].slice(0, 3).map(lab),
    steps:[`入る空き：${fits.map(x => `空き${x[1] + 1}`).join("、")}`, kind === "ファーストフィット" ? `先頭から最初に入るのは 空き${ff + 1}` : `入る中で最も小さいのは 空き${bf + 1}`]}; }
  return again("runlength", {ri:(a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick}); }},
{id:"arp", cat:"nw", name:"ARPテーブルとルーティング：次に送るMACアドレス", fig:"表",
 expr:"あて先が同じネットワーク → あて先のMACアドレスへ／別のネットワーク → デフォルトゲートウェイ（ルータ）のMACアドレスへ",
 why:"MACアドレスは同じネットワークの中でしか届かない。外へ出すときは、まずルータに渡す。",
 trap:"別のネットワークあてでも、最終的なあて先のMACアドレスに送ると考える。",
 gen({pick}){ const rows = [["192.168.1.1（ルータ）","00-AA-11"], ["192.168.1.20","00-BB-22"], ["192.168.1.30","00-CC-33"], ["192.168.2.40","00-DD-44"]];
  const dst = pick(["192.168.1.20","192.168.1.30","192.168.2.40","203.0.113.5"]), local = dst.startsWith("192.168.1."), ans = local ? rows.find(r => r[0] === dst)[1] : "00-AA-11";
  return {q:`IPアドレス 192.168.1.10/24、デフォルトゲートウェイ 192.168.1.1 のPCから、${dst} あてに送る。フレームのあて先MACアドレスはどれか（表はこのPCが知っている対応）。`, table:{head:["IPアドレス","MACアドレス"], rows},
   ans, wrongs:rows.map(r => r[1]).filter(x => x !== ans).slice(0, 3), steps:[local ? `${dst} は同じネットワーク（192.168.1.0/24）` : `${dst} は別のネットワーク → ルータへ渡す`, `→ ${ans}`]}; }},
{id:"dhcp", cat:"nw", name:"DHCPの貸し出し表から、次に貸すアドレス", fig:"表",
 expr:"DHCPサーバは、範囲の中で「使用中でも除外でもない」アドレスを小さい順に貸し出す（この問題の決まり）",
 why:"PCがネットワークにつながると、IPアドレスなどの設定を自動で受け取れる。サーバやプリンタは固定（除外）にしておく。",
 trap:"除外アドレス（固定で使う機器）を貸し出してしまう。",
 gen({ri, pick}){ const base = "192.168.10.", st = pick([100, 50]), used = new Set(), ex = new Set(); for(let i = 0; i < ri(2, 5); i++) used.add(st + i); ex.add(st + used.size); if(Math.random() < .5) ex.add(st + used.size + 1);
  let a = st; while(used.has(a) || ex.has(a)) a++;
  return {q:`DHCPサーバの貸し出し範囲は ${base}${st}〜${base}${st + 20}。次の表の状態で、新しく接続したPCに貸し出されるアドレスはどれか。`, table:{head:["アドレス","状態"], rows:[...[...used].map(x => [base + x, "貸し出し中"]), ...[...ex].map(x => [base + x, "除外（プリンタ用に固定）"])]},
   ans:base + a, wrongs:uniq(base + a, [base + st, base + [...ex][0], base + (a + 1), base + (st + 20), base + (a - 1)]).slice(0, 3), steps:[`${st}から順に見て、貸し出し中と除外を飛ばす`, `→ ${base}${a}`]}; }},
{id:"ttl", cat:"nw", name:"TTLとルータの数：パケットはどこで捨てられるか", fig:"表",
 expr:"ルータを1つ通るたびに TTL が1減る。0になったルータでパケットは捨てられ、送信元へ ICMP で知らせる",
 why:"経路がループしてもパケットが永遠に回らないようにする仕組み。traceroute はこれを利用して経路を調べる。",
 trap:"TTL の値の数だけルータを通過できると考える（0になったルータでは転送されない）。",
 gen({ri}){ const R = ["R1","R2","R3","R4","R5","R6"], ttl = ri(2, 5), drop = R[ttl - 1];
  return {q:`送信元から R1→R2→R3→R4→R5→R6 の順にルータを通る経路で、TTL＝${ttl} のパケットを送った。パケットを捨てるルータはどれか。`, table:{head:["通るルータ", ...R], rows:[["受け取ったあとの TTL", ...R.map((_, i) => "?")]]},
   ans:drop, wrongs:uniq(drop, [R[ttl] ?? R[0], R[ttl - 2] ?? R[2], R[ttl + 1] ?? R[1], "どこでも捨てられない"]).slice(0, 3),
   steps:[R.slice(0, ttl).map((r, i) => `${r}：${ttl - i - 1}`).join("、"), `0 になる ${drop} で捨てられる`]}; }},
{id:"attack", cat:"nw", name:"ログに残った入力から、攻撃の種類を見分ける", fig:"表",
 expr:"' OR 1=1 -- → SQLインジェクション／<script> → クロスサイトスクリプティング／../../ → ディレクトリトラバーサル／; rm → OSコマンドインジェクション",
 why:"入力された文字を、そのままSQLやHTML、ファイル名、コマンドに使うと攻撃される。入力のチェックや無害化で防ぐ。",
 trap:"<script> を SQLインジェクションと答える。",
 gen({pick}){ const A = [["' OR '1'='1' --","SQLインジェクション"],["<script>document.cookie<\/script>","クロスサイトスクリプティング"],["../../etc/passwd","ディレクトリトラバーサル"],["test.txt; rm -rf /","OSコマンドインジェクション"]];
  const a = pick(A);
  return {q:`Webサーバのログに、入力欄へ送られた次の文字列が記録されていた。この攻撃の種類はどれか。`, table:{head:["受け付けた入力"], rows:[[a[0]]]},
   ans:a[1], wrongs:A.filter(x => x !== a).map(x => x[1]), steps:[`特徴：${a[0]}`, `→ ${a[1]}`]}; }},
{id:"riskresp", cat:"nw", name:"リスク対応の4つの種類", fig:"表",
 expr:"回避：原因となる活動をやめる／低減：起きにくく・小さくする／移転（共有）：保険や外部委託で他に負わせる／受容：何もせず受け入れる",
 why:"すべてのリスクに対策すると費用がかかりすぎる。大きさと費用を比べて、4つのうちどれで対応するかを決める。",
 trap:"保険に入ることを「低減」と答える（被害そのものは減らない）。",
 gen({pick}){ const E = [["情報漏えいに備えて、サイバー保険に加入する","移転"],["システムの運用を専門業者に委託し、損害は業者が負う契約にする","移転"],["危険な国での事業をやめる","回避"],["個人情報を扱うサービスの提供をやめる","回避"],["ウイルス対策ソフトを導入する","低減"],["サーバを二重化する","低減"],["発生しても影響が小さいので、特に対策しない","受容"],["対策費が被害額を上回るので、そのまま運用する","受容"]];
  const e = pick(E);
  return {q:`「${e[0]}」は、リスク対応のどれにあたるか。`, table:{head:["種類","考え方"], rows:[["回避","原因をなくす（やめる）"], ["低減","起きる確率や被害を小さくする"], ["移転","被害を他者に負ってもらう"], ["受容","受け入れる"]]},
   ans:e[1], wrongs:["回避","低減","移転","受容"].filter(x => x !== e[1]), steps:[`${e[0]} → ${e[1]}`]}; }},
{id:"controlchart", cat:"mgmt", name:"管理図：管理限界の外に出た日を見つける", fig:"表",
 expr:"上方管理限界より上、または下方管理限界より下の点は「異常」。原因を調べる",
 why:"品質のばらつきが、いつもの範囲（偶然）なのか、何か原因がある異常なのかを見分ける。",
 trap:"中心線より上の点をすべて異常と考える。",
 gen({ri, pick}){ for(let t = 0; t < 40; t++){ const cl = 50, ucl = pick([58, 60]), lcl = 100 - ucl, d = [...Array(7)].map(() => ri(lcl + 1, ucl - 1)), k = ri(0, 6); d[k] = pick([ucl + ri(1, 4), lcl - ri(1, 4)]);
   const out = d.map((v, i) => [v, i]).filter(x => x[0] > ucl || x[0] < lcl); if(out.length !== 1) continue; const lab = i => `${i + 1}日目`;
   const near = d.map((v, i) => [Math.abs(v - cl), i]).filter(x => x[1] !== k).sort((a, b) => b[0] - a[0]).map(x => lab(x[1]));
   return {q:`ある製品の重さを毎日測った（中心線 ${cl}g、上方管理限界 ${ucl}g、下方管理限界 ${lcl}g）。管理状態でない（異常な）日はどれか。`, table:{head:["日", ...d.map((_, i) => lab(i))], rows:[["重さ（g）", ...d]]},
    ans:lab(k), wrongs:near.slice(0, 3), steps:[`範囲は ${lcl}〜${ucl}g`, `外に出たのは ${lab(k)}（${d[k]}g）`]}; }
  return again("ttl", {ri}); }},
{id:"raci", cat:"mgmt", name:"RACIチャート：最終責任者を読み取る", fig:"表",
 expr:"R：実行責任（作業する人）／A：説明責任（最終的に責任を負い、承認する人。1つの作業に1人）／C：相談を受ける人／I：結果を知らされる人",
 why:"誰が何をするかを表にして、責任の空白や重なりを防ぐ。",
 trap:"実際に作業する R の人を、最終責任者と答える。",
 gen({pick, shuf}){ const ppl = ["田中","山本","中村","小林"], tasks = ["要件定義","設計","テスト"], M = tasks.map(() => { const r = shuf(["R","A","C","I"]); return r; });
  const ti = pick([0, 1, 2]), role = pick(["A","R"]), who = ppl[M[ti].indexOf(role)];
  return {q:`次のRACIチャートで、「${tasks[ti]}」の${role === "A" ? "説明責任者（最終的に責任を負う人）" : "実行責任者（実際に作業する人）"}はだれか。`, table:{head:["作業", ...ppl], rows:tasks.map((t, i) => [t, ...M[i]])},
   ans:who, wrongs:ppl.filter(p => p !== who), steps:[`${role === "A" ? "説明責任は A" : "実行責任は R"}`, `${tasks[ti]}の行で ${role} は ${who}`]}; }},
{id:"fsclass", cat:"st", name:"財務諸表のどこに入るか（貸借対照表と損益計算書）", fig:"表",
 expr:"貸借対照表：ある時点の財産（資産・負債・純資産）／損益計算書：一定期間のもうけ（収益・費用・利益）",
 why:"貸借対照表は「今いくら持っているか」、損益計算書は「この1年でいくらもうけたか」を表す。",
 trap:"借入金（負債）を費用と答える。売上を資産と答える。",
 gen({pick}){ const E = [["現金","資産"],["売掛金","資産"],["建物","資産"],["買掛金","負債"],["借入金","負債"],["資本金","純資産"],["売上高","収益"],["給料","費用"],["支払利息","費用"],["受取利息","収益"]];
  const e = pick(E), all = ["資産","負債","純資産","収益","費用"];
  return {q:`「${e[0]}」は、財務諸表のどの区分に入るか。`, table:{head:["財務諸表","区分"], rows:[["貸借対照表（ある時点）","資産・負債・純資産"], ["損益計算書（一定期間）","収益・費用（→利益）"]]},
   ans:e[1], wrongs:all.filter(x => x !== e[1]).slice(0, 3), steps:[`${e[0]} → ${e[1]}（${["資産","負債","純資産"].includes(e[1]) ? "貸借対照表" : "損益計算書"}）`]}; }},
{id:"rfm", cat:"st", name:"RFM分析：優良顧客を選ぶ", fig:"表",
 expr:"R（最近いつ買ったか）・F（何回買ったか）・M（いくら使ったか）を点数にして合計し、高い顧客を優良とする",
 why:"たくさん使ったことがあっても、最近来ていない顧客は離れている可能性がある。3つの面から見る。",
 trap:"金額（M）だけで優良顧客を決める。",
 gen({pick, shuf}){ for(let t = 0; t < 40; t++){ const C = shuf(["顧客A","顧客B","顧客C","顧客D"]).map(nm => ({nm, r:pick([1, 2, 3]), f:pick([1, 2, 3]), m:pick([1, 2, 3])}));
   C.forEach(c => c.s = c.r + c.f + c.m); const s = C.slice().sort((a, b) => b.s - a.s), bigM = C.slice().sort((a, b) => b.m - a.m)[0]; if(s[0].s === s[1].s || bigM === s[0]) continue;
   return {q:"R・F・Mをそれぞれ3点満点で評価した表である。合計点が最も高い（優良な）顧客はどれか。", table:{head:["顧客","R（最近）","F（回数）","M（金額）"], rows:C.map(c => [c.nm, c.r, c.f, c.m])},
    ans:s[0].nm, wrongs:C.filter(c => c !== s[0]).map(c => c.nm), steps:[...C.map(c => `${c.nm}：${c.r} ＋ ${c.f} ＋ ${c.m} ＝ ${c.s}`), `最大は ${s[0].nm}（金額だけなら ${bigM.nm}）`]}; }
  return again("fsclass", {pick}); }},
{id:"normform", cat:"db", name:"表の状態から、正規化の段階を見分ける", fig:"表",
 expr:"非正規形：1つのマスに繰り返しがある／第1正規形：繰り返しなし／第2正規形：主キーの一部だけで決まる列がない／第3正規形：主キー以外の列で決まる列もない",
 why:"同じデータを何か所にも持たないように表を分けると、更新のときの食い違い（更新時異状）がなくなる。",
 trap:"第2正規形と第3正規形の違い（主キーの一部か、主キー以外の列か）を取り違える。",
 gen({pick}){ const E = [["受注（受注番号、顧客名、商品名1・商品名2・商品名3）","非正規形","1件の受注に商品名を繰り返して持っている"],
   ["受注明細（受注番号、商品番号、商品名、数量）　主キー：受注番号＋商品番号","第1正規形","商品名は主キーの一部（商品番号）だけで決まる"],
   ["受注（受注番号、顧客番号、顧客名）　主キー：受注番号","第2正規形","顧客名は主キーでない顧客番号で決まる"],
   ["受注（受注番号、顧客番号、受注日）と 顧客（顧客番号、顧客名）","第3正規形","主キー以外の列で決まる列がない"]];
  const e = pick(E);
  return {q:`次の表の設計は、どの段階まで正規化されているか（それより上の段階は満たさない）。　${e[0]}`, table:{head:["段階","条件"], rows:[["第1正規形","繰り返しがない"], ["第2正規形","主キーの一部だけで決まる列がない"], ["第3正規形","主キー以外の列で決まる列がない"]]},
   ans:e[1], wrongs:["非正規形","第1正規形","第2正規形","第3正規形"].filter(x => x !== e[1]), steps:[e[2], `→ ${e[1]}`]}; }},
];
if(typeof CB_TABLE !== "undefined") R7.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算5テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"expectplan", cat:"st", lv:"make", name:"期待値で案を比べる", expr:"期待値 ＝ Σ（起きる確率 × そのときの利益）→ 期待値の大きい案を選ぶ",
   when:"「好況の確率0.6で利益100、不況0.4で利益−20の案の期待値は」。", why:"どの状況になるかわからないとき、平均すればどれだけもうかるかで案を比べる。",
   ex:{q:"0.6×100、0.4×(−20)", steps:["60 ＋ (−8)"], a:"52"}, trap:"確率をかけずに利益を足す。マイナスを足し忘れる。", kw:["期待値","期待利益"]},
  {id:"stdscore", cat:"basic", lv:"make", name:"標準化と偏差値", expr:"z ＝（値 − 平均）÷ 標準偏差　／　偏差値 ＝ 50 ＋ 10 × z",
   when:"「平均60点、標準偏差10点のテストで80点の偏差値は」。", why:"平均やばらつきが違うテストどうしでも、同じものさしで比べられる。",
   ex:{q:"80点、平均60、標準偏差10", steps:["z ＝ (80 − 60) ÷ 10 ＝ 2","50 ＋ 10 × 2"], a:"70"}, trap:"標準偏差で割るのを忘れる。", kw:["偏差値","標準化","標準偏差"]},
  {id:"regress", cat:"st", lv:"make", name:"回帰直線で予測する", expr:"y ＝ a ＋ b × x（a：切片、b：傾き）に x を入れて y を求める",
   when:"「広告費 x と売上 y の回帰直線 y ＝ 20 ＋ 3x。広告費10のときの売上の予測は」。", why:"過去のデータの関係を直線で表して、まだない x のときの y を見積もる。",
   ex:{q:"y ＝ 20 ＋ 3x、x ＝ 10", steps:["20 ＋ 3 × 10"], a:"50"}, trap:"切片を足し忘れる。相関があっても因果関係とは限らない。", kw:["回帰","回帰直線","散布図","相関"]},
  {id:"videosize", cat:"hw", lv:"make", name:"ビットレートから動画・音声のデータ量", expr:"データ量（バイト）＝ ビットレート（ビット/秒）× 秒数 ÷ 8",
   when:"「8Mビット/秒の動画を10分間保存すると何Mバイトか」。", why:"動画や音声は、1秒あたりのビット数（ビットレート）で大きさが決まる。",
   ex:{q:"8Mビット/秒、10分", steps:["8M × 600秒 ＝ 4,800Mビット","÷ 8"], a:"600Mバイト"}, trap:"分を秒に直し忘れる。÷8 を忘れる。", kw:["ビットレート","動画","データ量"]},
  {id:"arith", cat:"basic", lv:"make", name:"等差数列の和とループの回数", expr:"1 ＋ 2 ＋ … ＋ n ＝ n(n ＋ 1) ÷ 2　／　初項 a・末項 l・項数 n の和 ＝ n(a ＋ l) ÷ 2",
   when:"「i を1からnまで、j を1からiまで回す二重ループで、内側は何回実行されるか」。", why:"内側の回数が1、2、3…と増える二重ループの合計は、等差数列の和になる。",
   ex:{q:"n ＝ 10", steps:["10 × 11 ÷ 2"], a:"55回"}, trap:"n × n と考える。", kw:["等差数列","数列の和","二重ループ"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  expectplan(){ const p = pick([0.3, 0.4, 0.5, 0.6, 0.7]), g = pick([80, 100, 150, 200]), b = pick([-20, -40, -60, 10]), q = rr(1 - p, 1), ans = rr(p * g + q * b, 1);
    return {q:`好況の確率 ${p} で利益 ${g}、不況の確率 ${q} で利益 ${b} になる案の期待値は？`, ans:String(ans), wrongs:uniq(ans, [g + b, rr(p * g, 1), rr(p * g - q * b, 1), rr((g + b) / 2, 1), rr(ans + 10, 1)]).slice(0, 3),
      steps:[`${p} × ${g} ＋ ${q} × (${b})`, `＝ ${rr(p * g, 1)} ＋ (${rr(q * b, 1)}) ＝ ${ans}`]}; },
  stdscore(){ const m = pick([50, 60, 65]), s = pick([5, 10, 20]), z = pick([-1.5, -1, 0.5, 1, 1.5, 2]), x = m + z * s, dv = 50 + 10 * z;
    return {q:`平均 ${m}点、標準偏差 ${s}点のテストで ${x}点だった人の偏差値は？`, ans:String(dv), wrongs:uniq(dv, [50 + (x - m), x - m + 50 + 10, 50 + z, rr(50 + 10 * (x - m) / m, 1), dv + 5]).slice(0, 3),
      steps:[`z ＝ (${x} − ${m}) ÷ ${s} ＝ ${z}`, `偏差値 ＝ 50 ＋ 10 × ${z} ＝ ${dv}`]}; },
  regress(){ const a = pick([10, 20, 50]), b = pick([2, 3, 5, 1.5]), x = pick([4, 8, 10, 12]), ans = rr(a + b * x, 1);
    return {q:`広告費 x（万円）と売上 y（万円）の回帰直線が y ＝ ${a} ＋ ${b}x のとき、広告費 ${x}万円での売上の予測は何万円か。`, ans:`${ans}万円`, wrongs:uniq(`${ans}万円`, [`${rr(b * x, 1)}万円`, `${rr((a + b) * x, 1)}万円`, `${rr(a * x + b, 1)}万円`, `${rr(ans + b, 1)}万円`]).slice(0, 3),
      steps:[`y ＝ ${a} ＋ ${b} × ${x}`, `＝ ${ans}万円`]}; },
  videosize(){ const br = pick([2, 4, 8, 16]), min = pick([1, 5, 10, 30]), mb = br * min * 60 / 8;
    return {q:`ビットレート ${br}Mビット/秒の動画を ${min}分間保存すると、データ量は何Mバイトか。`, ans:`${n(mb)}Mバイト`, wrongs:uniq(`${n(mb)}Mバイト`, [`${n(br * min * 60)}Mバイト`, `${n(br * min / 8)}Mバイト`, `${n(rr(br * min * 60 / 8 / 1000, 2))}Mバイト`, `${n(mb * 2)}Mバイト`]).slice(0, 3),
      steps:[`${min}分 ＝ ${min * 60}秒`, `${br}M × ${min * 60} ÷ 8 ＝ ${n(mb)}Mバイト`]}; },
  arith(){ const nn = pick([10, 20, 50, 100]), loop = Math.random() < .5, ans = nn * (nn + 1) / 2;
    return {q:loop ? `次の二重ループで、内側の処理は何回実行されるか。　i を 1 から ${nn} まで、j を 1 から i まで繰り返す` : `1 ＋ 2 ＋ 3 ＋ … ＋ ${nn} の値は？`, ans:loop ? `${n(ans)}回` : n(ans), wrongs:(loop ? [`${n(nn * nn)}回`, `${n(nn * (nn - 1) / 2)}回`, `${n(ans * 2)}回`] : [n(nn * nn), n(nn * (nn - 1) / 2), n(ans * 2)]),
      steps:[`${nn} × (${nn} ＋ 1) ÷ 2`, `＝ ${n(ans)}`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const L = (x1, y1, x2, y2, c = "currentColor", w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    expectplan: svg(110, B(10, 40, 60, 30, C.gray, "案", 12) + L(70, 55, 120, 28) + L(70, 55, 120, 82) + B(120, 14, 90, 28, C.g, "好況 0.6 → 100", 10) + B(120, 68, 90, 28, C.r, "不況 0.4 → −20", 10) + T(266, 46, "60 − 8", {fs:12}) + T(266, 68, "＝ 52", {fs:13, c:C.r}), "期待値"),
    stdscore: svg(110, `<path d="M20,90 C90,90 110,20 160,20 C210,20 230,90 300,90" fill="none" stroke="${C.b}" stroke-width="2.5"/>` + L(160, 20, 160, 94, C.gray, 1) + L(240, 72, 240, 94, C.r) + T(160, 106, "平均60（偏差値50）", {fs:10}) + T(262, 66, "80点", {fs:11, c:C.r}) + T(262, 106, "＋2σ → 70", {fs:10, c:C.r}), "偏差値"),
    regress: svg(120, L(30, 100, 300, 100) + L(30, 100, 30, 10) + [[60, 78], [90, 70], [120, 58], [150, 56], [180, 44], [210, 40], [240, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.b}"/>`).join("") + L(40, 88, 290, 16, C.r) + T(240, 112, "x（広告費）", {fs:10}) + T(116, 24, "y ＝ a ＋ b x", {fs:12, c:C.r}), "回帰直線"),
    videosize: svg(100, B(10, 30, 90, 30, C.b, "8Mビット/秒", 11) + T(112, 50, "×", {fs:13}) + B(122, 30, 70, 30, C.t, "600秒", 11) + T(204, 50, "÷8", {fs:12}) + B(222, 30, 92, 30, C.r, "600Mバイト", 11) + T(160, 84, "10分 ＝ 600秒 に直してから計算", {fs:10}), "動画のデータ量"),
    arith: svg(110, [...Array(5)].map((_, i) => [...Array(5)].map((_, j) => R(40 + j * 22, 12 + i * 18, 18, 14, j <= i ? C.b : C.gray, j <= i ? .85 : .3)).join("")).join("") + T(240, 44, "1＋2＋3＋4＋5", {fs:11}) + T(240, 66, "＝ 5×6÷2 ＝ 15", {fs:12, c:C.r}), "等差数列の和"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
