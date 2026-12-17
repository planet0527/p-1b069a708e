/* 第10弾：読み取り系15テーマ ＋ 計算5テーマ */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
let R6;
const again = (id, T) => R6.find(x => x.id === id).gen(T);

R6 = [
{id:"rpn", cat:"basic", name:"逆ポーランド記法の式をスタックで計算する", fig:"表",
 expr:"左から読み、数ならスタックに積む。演算子なら上の2つを取り出し「下 演算子 上」を計算して積み直す",
 why:"逆ポーランド記法は括弧がいらず、スタック1本で機械的に計算できる。コンパイラの中でも使われる。",
 trap:"引き算・割り算で、取り出す順番（下 − 上）を逆にする。",
 gen({ri, pick}){ const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), op1 = pick(["+","−"]), op2 = pick(["×","−"]);
  const f = (x, o, y) => o === "+" ? x + y : o === "−" ? x - y : x * y;
  const ab = f(a, op1, b), ans = f(ab, op2, c), bad = f(c, op2, ab), alt = f(a, op1, f(b, op2, c));
  return {q:`逆ポーランド記法の式「${a} ${b} ${op1} ${c} ${op2}」の値はどれか。`, table:{head:["読む順","1","2","3","4","5"], rows:[["記号", a, b, op1, c, op2]]},
   ans:String(ans), wrongs:uniq(ans, [bad, alt, ab, f(a, op2, c), ans + c, ans - 1]).slice(0, 4),
   steps:[`${a}、${b} を積む → ${op1} で ${a} ${op1} ${b} ＝ ${ab}`, `${c} を積む → ${op2} で ${ab} ${op2} ${c} ＝ ${ans}`]}; }},
{id:"fsm", cat:"basic", name:"状態遷移表で、入力の列を最後までたどる", fig:"表",
 expr:"今の状態の行と、入力の列が交わるマスが次の状態。入力を1つずつ順に当てはめる",
 why:"自動販売機や通信の手順など、「今の状態」と「入力」で動きが決まるしくみを表にしたもの。",
 trap:"行と列を逆に読む。途中の状態を飛ばす。",
 gen({pick}){ const S = ["S0","S1","S2","S3"], T = {S0:{a:pick(S), b:pick(S)}, S1:{a:pick(S), b:pick(S)}, S2:{a:pick(S), b:pick(S)}, S3:{a:pick(S), b:pick(S)}};
  const inp = [...Array(5)].map(() => pick(["a","b"])); let s = "S0"; const path = [s]; inp.forEach(c => { s = T[s][c]; path.push(s); });
  return {q:`次の状態遷移表で、状態S0から入力「${inp.join("")}」を順に与えたとき、最後の状態はどれか。`, table:{head:["今の状態","入力 a","入力 b"], rows:S.map(x => [x, T[x].a, T[x].b])},
   ans:s, wrongs:S.filter(x => x !== s), steps:[path.map((p, i) => i ? `—${inp[i - 1]}→ ${p}` : p).join(" "), `最後は ${s}`]}; }},
{id:"bitmask", cat:"basic", name:"マスクでビットを取り出す・立てる・反転する", fig:"表",
 expr:"AND：マスクが1の位置だけ残す（取り出す）／OR：マスクが1の位置を1にする／XOR：マスクが1の位置を反転する",
 why:"フラグを1ビットずつ管理するときの基本操作。どの演算を使うかで、ビットへの効き方が決まる。",
 trap:"AND と OR の効き方を逆に覚える。",
 gen({ri, pick}){ const b8 = v => v.toString(2).padStart(8, "0"), x = ri(1, 255), m = ri(1, 255), op = pick(["AND","OR","XOR"]);
  const R = {AND:x & m, OR:x | m, XOR:x ^ m}, ans = b8(R[op]);
  return {q:`8ビットのデータとマスクで ${op} 演算をした結果はどれか。`, table:{head:["","ビット列"], rows:[["データ", b8(x)], ["マスク", b8(m)]]},
   ans, wrongs:uniq(ans, [b8(R.AND), b8(R.OR), b8(R.XOR), b8(~R[op] & 255), b8(x), b8(m), b8(~x & 255), b8((x << 1) & 255), b8(x >> 1)]).slice(0, 4),
   steps:[{AND:"両方1のときだけ1", OR:"どちらかが1なら1", XOR:"違うときだけ1"}[op], `→ ${ans}`]}; }},
{id:"sjf", cat:"hw", name:"処理時間順（SJF）と到着順（FCFS）の平均待ち時間", fig:"表",
 expr:"待ち時間 ＝ 自分より前に実行されるジョブの処理時間の合計。SJF は短いジョブから実行する",
 why:"短いジョブを先にすると、待たされる人数×時間が減るので平均待ち時間は最小になる。",
 trap:"自分の処理時間まで待ち時間に入れる。",
 gen({ri, pick, shuf}){ const J = shuf(["A","B","C","D"]).sort().map(j => [j, ri(1, 9)]), sjf = pick([true, false]);
  const ord = sjf ? J.slice().sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1)) : J.slice();
  let t = 0; const w = ord.map(j => { const v = t; t += j[1]; return v; }), avg = rr(w.reduce((a, b) => a + b, 0) / 4, 2);
  let u = 0; const wf = J.map(j => { const v = u; u += j[1]; return v; }), avgF = rr(wf.reduce((a, b) => a + b, 0) / 4, 2);
  let v2 = 0; const tat = rr(ord.reduce((a, j) => a + (v2 += j[1]), 0) / 4, 2);
  return {q:`4つのジョブが同時に到着した（到着順はA、B、C、D）。${sjf ? "処理時間の短い順（SJF）" : "到着順（FCFS）"}で1つずつ実行したときの平均待ち時間（秒）はどれか。`, table:{head:["ジョブ","処理時間（秒）"], rows:J},
   ans:String(avg), wrongs:uniq(avg, [avgF, tat, rr(w.reduce((a, b) => a + b, 0) / 3, 2), rr(avg + 1, 2), rr(avg + 0.5, 2)]).slice(0, 4),
   steps:[`実行順：${ord.map(j => j[0]).join(" → ")}`, `待ち時間：${ord.map((j, i) => `${j[0]} ${w[i]}`).join("、")}`, `平均 ＝ ${w.join(" ＋ ")} ÷ 4 ＝ ${avg}`]}; }},
{id:"outerjoin", cat:"db", name:"左外部結合（LEFT JOIN）の結果の行数", fig:"表",
 expr:"内部結合：両方の表で一致する行だけ／左外部結合：左の表の行はすべて残し、相手がなければ NULL で埋める",
 why:"「注文のない顧客も一覧に出したい」ときに外部結合を使う。一致が複数あれば、その分だけ行が増える。",
 trap:"左外部結合で、一致しない左の行を落としてしまう（内部結合と同じにする）。",
 gen({ri, pick}){ const C = ["C1","C2","C3","C4","C5"], O = []; let no = 101; C.forEach(c => { const k = pick([0, 0, 1, 2]); for(let i = 0; i < k; i++) O.push([no++, c]); });
  if(O.length < 2) return again("outerjoin", {ri, pick}); const inner = O.length, none = C.filter(c => !O.some(o => o[1] === c)).length, left = inner + none, kind = pick(["左外部結合","内部結合"]), ans = kind === "内部結合" ? inner : left;
  return {q:`顧客表（C1〜C5の5行）を左に、注文表を右にして、顧客番号で${kind}をした。結果は何行か。`, table:{head:["注文番号","顧客番号"], rows:O},
   ans:`${ans}行`, wrongs:uniq(`${ans}行`, [`${inner}行`, `${left}行`, "5行", `${inner + 5}行`, `${none}行`, `${left + 1}行`, `${inner + 1}行`, `${left + 2}行`]).slice(0, 4),
   steps:[`一致する組：${inner}行`, `注文のない顧客：${none}人`, kind === "内部結合" ? `内部結合は一致する行だけ → ${inner}行` : `左外部結合は ${inner} ＋ ${none} ＝ ${left}行`]}; }},
{id:"portnum", cat:"nw", name:"ポート番号の表から、通信の種類を読み取る", fig:"表",
 expr:"よく使うポート番号：HTTP 80／HTTPS 443／SMTP 25／POP3 110／IMAP 143／DNS 53／SSH 22／FTP 20・21／NTP 123",
 why:"同じIPアドレスのサーバでも、ポート番号でどのサービスにつなぐかを区別する。ファイアウォールのルールにも出てくる。",
 trap:"POP3（110）と IMAP（143）、HTTP と HTTPS を取り違える。",
 gen({pick, shuf}){ const P = [["HTTP",80,"Webページの閲覧（暗号化なし）"],["HTTPS",443,"Webページの閲覧（暗号化あり）"],["SMTP",25,"メールの送信"],["POP3",110,"メールの受信（端末に取り込む）"],["IMAP",143,"メールの受信（サーバに残す）"],["DNS",53,"名前からIPアドレスを調べる"],["SSH",22,"暗号化した遠隔操作"],["NTP",123,"時刻の合わせ"]];
  const L = shuf(P).slice(0, 6), t = pick(L), others = L.filter(x => x !== t);
  return {q:`ファイアウォールのログに、あて先ポート ${t[1]} の通信が記録されていた。この通信の目的として適切なものはどれか。`, table:{head:["プロトコル","ポート番号"], rows:L.map(x => [x[0], x[1]])},
   ans:t[2], wrongs:others.slice(0, 3).map(x => x[2]), steps:[`ポート ${t[1]} → ${t[0]}`, `→ ${t[2]}`]}; }},
{id:"mailproto", cat:"nw", name:"メールの流れの中で、使われるプロトコル", fig:"表",
 expr:"送る：端末 →（SMTP）→ 送信サーバ →（SMTP）→ 受信サーバ／受け取る：受信サーバ →（POP3 または IMAP）→ 端末",
 why:"送るときと、サーバどうしで中継するときは SMTP。自分のメールボックスから読むときだけ POP3・IMAP を使う。",
 trap:"サーバどうしの転送にも POP3 を使うと考える。",
 gen({pick}){ const steps = [["①","端末 → 自社の送信サーバ","SMTP"],["②","送信サーバ → 相手の受信サーバ","SMTP"],["③","相手の受信サーバ → 相手の端末（メールを端末に取り込む）","POP3"],["④","相手の受信サーバ → 相手の端末（メールをサーバに残して読む）","IMAP"]];
  const k = pick([0, 1, 2, 3]), ans = steps[k][2];
  return {q:`メールが送られて読まれるまでの流れである。${steps[k][0]}の区間で使われるプロトコルはどれか。`, table:{head:["区間","やりとり"], rows:steps.map(s => [s[0], s[1]])},
   ans, wrongs:["SMTP","POP3","IMAP","HTTP","SNMP"].filter(x => x !== ans).slice(0, 3), steps:[...steps.map(s => `${s[0]}：${s[2]}`), `${steps[k][0]} → ${ans}`]}; }},
{id:"accessmatrix", cat:"nw", name:"アクセス権の表から、できる操作を読み取る", fig:"表",
 expr:"利用者（またはグループ）とファイルの交わるマスに書かれた権限（R：読む／W：書く／X：実行）だけができる",
 why:"必要な人に必要な権限だけを与える（最小権限）ことで、ミスや不正の被害を小さくする。",
 trap:"グループの権限と個人の権限を混同する。W があれば R もあると思い込む。",
 gen({pick, shuf}){ const users = ["佐藤","鈴木","高橋"], files = ["売上.xlsx","給与.csv","手順書.pdf"], perms = ["R","RW","-","RWX","R"];
  for(let t = 0; t < 40; t++){ const M = users.map(() => files.map(() => pick(perms))), ops = [];
   users.forEach((u, i) => files.forEach((f, j) => { const p = M[i][j]; ops.push([`${u}が${f}を読む`, p.includes("R")], [`${u}が${f}を書き換える`, p.includes("W")]); }));
   const ok = ops.filter(o => o[1]), ng = ops.filter(o => !o[1]); if(ok.length < 1 || ng.length < 3) continue; const a = pick(ok)[0];
   return {q:"次のアクセス権の表（R：読む、W：書く、X：実行、－：なし）で、許可されている操作はどれか。", table:{head:["利用者", ...files], rows:users.map((u, i) => [u, ...M[i]])},
    ans:a, wrongs:shuf(ng).slice(0, 3).map(o => o[0]), steps:["表のマスに R があれば読める、W があれば書き換えられる", `${a}：許可されている`]}; }
  return again("portnum", {pick, shuf}); }},
{id:"keyuse", cat:"nw", name:"暗号化・デジタル署名で使う鍵（誰の鍵か）", fig:"表",
 expr:"暗号化：受信者の公開鍵で暗号化 → 受信者の秘密鍵で復号／署名：送信者の秘密鍵で署名 → 送信者の公開鍵で検証",
 why:"秘密鍵は本人しか持たない。読めるのを受信者だけにしたいなら受信者の鍵、本人が作ったと示したいなら送信者の鍵を使う。",
 trap:"署名を「受信者の公開鍵」で作ると考える。",
 gen({pick}){ const rows = [["メールを暗号化する","受信者の公開鍵"],["暗号化されたメールを復号する","受信者の秘密鍵"],["デジタル署名を作る","送信者の秘密鍵"],["デジタル署名を検証する","送信者の公開鍵"]];
  const k = pick([0, 1, 2, 3]), ans = rows[k][1];
  return {q:`AさんがBさんに公開鍵暗号でメールを送る（送信者A、受信者B）。「${rows[k][0]}」ときに使う鍵はどれか。`, table:{head:["","Aさん（送信者）","Bさん（受信者）"], rows:[["持っている鍵","Aの公開鍵・Aの秘密鍵","Bの公開鍵・Bの秘密鍵"], ["相手に渡す鍵","Aの公開鍵","Bの公開鍵"]]},
   ans:ans.replace("受信者","B（受信者）").replace("送信者","A（送信者）"), wrongs:rows.map(r => r[1]).filter(x => x !== ans).map(x => x.replace("受信者","B（受信者）").replace("送信者","A（送信者）")),
   steps:[k < 2 ? "暗号化は、Bだけが読めるように「Bの鍵」を使う" : "署名は、Aが作ったと示すために「Aの鍵」を使う", `${rows[k][0]} → ${ans}`]}; }},
{id:"coverage", cat:"dev", name:"命令網羅と分岐網羅に必要なテストケースの数", fig:"表",
 expr:"命令網羅：すべての命令を1回以上通す／分岐網羅（判定条件網羅）：すべての分岐の真と偽を1回以上通す",
 why:"分岐網羅は「偽の道（何もしない道）」も通る必要があるので、命令網羅より多くのケースが必要になることが多い。",
 trap:"命令網羅でも偽の道を通る必要があると考える。",
 gen({ri, pick}){ const k = ri(2, 4), kind = pick(["命令網羅","分岐網羅"]), rows = [...Array(k)].map((_, i) => [`${i + 1}`, `if (x${i + 1} > 0) then 処理${i + 1}（else なし）`]), ans = kind === "命令網羅" ? 1 : 2;
  return {q:`次の${k}つの if 文が順に並んだプログラムがある（各条件は独立に決められる）。${kind}を満たすのに必要な最少のテストケース数はどれか。`, table:{head:["順","命令"], rows},
   ans:`${ans}`, wrongs:uniq(ans, [ans === 1 ? 2 : 1, k, 2 * k, 2 ** k, k + 1, 3]).slice(0, 3),
   steps:kind === "命令網羅" ? ["すべての条件を真にした1ケースで、すべての処理を通る", "→ 1"] : ["すべて真のケースと、すべて偽のケースの2つで、どの分岐も真と偽を通る", "→ 2"]}; }},
{id:"burndown", cat:"mgmt", name:"バーンダウンチャートの表から、終わる日を予測する", fig:"表",
 expr:"1日に減る量（平均）＝（最初の残り − 今の残り）÷ 経過日数 → あと何日 ＝ 今の残り ÷ 1日に減る量",
 why:"残りの作業量の減り方から、今のペースで計画どおり終わるかを早めに確かめる。",
 trap:"最初の日を経過日数に入れて数える。",
 gen({pick}){ const rate = pick([4, 5, 6, 8]), d = pick([3, 4, 5]), rest = pick([3, 4, 5, 6]), total = rate * (d + rest), rows = [...Array(d + 1)].map((_, i) => [`${i}日目`, total - rate * i]);
  const ans = d + rest;
  return {q:`スプリントの残りストーリーポイントを毎日記録した。このペースが続くと、残りが0になるのは何日目か。`, table:{head:["日","残り"], rows},
   ans:`${ans}日目`, wrongs:uniq(`${ans}日目`, [`${rest}日目`, `${ans + 1}日目`, `${ans - 1}日目`, `${d + rest + 2}日目`]).slice(0, 3),
   steps:[`1日に減る量 ＝ (${total} − ${total - rate * d}) ÷ ${d} ＝ ${rate}`, `あと ${total - rate * d} ÷ ${rate} ＝ ${rest}日`, `${d} ＋ ${rest} ＝ ${ans}日目`]}; }},
{id:"priority", cat:"mgmt", name:"影響度と緊急度から、インシデントの優先度を決める", fig:"表",
 expr:"優先度 ＝ 影響度（どれだけ広く業務が止まるか）× 緊急度（どれだけ早く直す必要があるか）を表で引く",
 why:"サービスデスクは、先に連絡が来た順ではなく、業務への影響が大きいものから対応する。",
 trap:"受け付けた順番で優先度を決める。",
 gen({pick, shuf}){ const lv = ["高","中","低"], M = {高:{高:"1",中:"2",低:"3"}, 中:{高:"2",中:"3",低:"4"}, 低:{高:"3",中:"4",低:"5"}};
  const I = shuf([["全社のメールが送れない","高","高"],["1人のPCでプリンタが使えない","低","中"],["部署の共有フォルダが遅い","中","低"],["給与計算が今日中にできない","中","高"],["社内ポータルの表示崩れ","低","低"]]).slice(0, 4);
  const pr = I.map(x => M[x[1]][x[2]]), best = Math.min(...pr.map(Number)); if(pr.filter(p => +p === best).length > 1) return again("priority", {pick, shuf});
  const a = I[pr.indexOf(String(best))][0];
  return {q:"影響度と緊急度の表（数字が小さいほど優先）を使うと、最も先に対応すべきインシデントはどれか。", table:{head:["インシデント","影響度","緊急度"], rows:I.map(x => [x[0], x[1], x[2]])},
   ans:a, wrongs:I.map(x => x[0]).filter(x => x !== a),
   steps:["優先度表：影響度 高×緊急度 高 ＝1、高×中・中×高 ＝2、…", ...I.map((x, i) => `${x[0]}：${x[1]}×${x[2]} → ${pr[i]}`), `最も小さいのは ${a}`]}; }},
{id:"swot", cat:"st", name:"SWOT分析：4つのマスに振り分ける", fig:"表",
 expr:"内部 × よい ＝ 強み（S）／内部 × 悪い ＝ 弱み（W）／外部 × よい ＝ 機会（O）／外部 × 悪い ＝ 脅威（T）",
 why:"自社で変えられること（内部）と、変えられない環境（外部）を分けて考えると、打つ手が整理できる。",
 trap:"市場の成長（外部）を強みに入れる。自社の技術力（内部）を機会に入れる。",
 gen({pick}){ const E = [["自社に優秀な開発者が多い","強み"],["独自の特許技術を持っている","強み"],["営業の人数が少ない","弱み"],["製品の知名度が低い","弱み"],["市場が毎年大きくなっている","機会"],["規制緩和で新しい販売方法が認められた","機会"],["大手企業が同じ市場に参入する","脅威"],["原材料の価格が上がっている","脅威"]];
  const e = pick(E);
  return {q:`SWOT分析で「${e[0]}」はどこに入るか。`, table:{head:["","よい影響","悪い影響"], rows:[["内部（自社）","強み（S）","弱み（W）"], ["外部（環境）","機会（O）","脅威（T）"]]},
   ans:e[1], wrongs:["強み","弱み","機会","脅威"].filter(x => x !== e[1]), steps:[`${["強み","弱み"].includes(e[1]) ? "自社の中のこと → 内部" : "自社の外のこと → 外部"}`, `${["強み","機会"].includes(e[1]) ? "よい影響" : "悪い影響"} → ${e[1]}`]}; }},
{id:"bsc", cat:"st", name:"バランススコアカード：指標を4つの視点に分ける", fig:"表",
 expr:"財務の視点（売上・利益）／顧客の視点（満足度・シェア）／業務プロセスの視点（品質・時間）／学習と成長の視点（人材・スキル）",
 why:"お金の結果だけでなく、その結果を生む顧客・業務・人材まで目標を立てて、バランスよく管理する。",
 trap:"顧客満足度を財務の視点に入れる。社員の資格取得数を業務プロセスに入れる。",
 gen({pick}){ const K = [["営業利益率","財務"],["売上高の伸び","財務"],["顧客満足度","顧客"],["リピート率","顧客"],["不良品の割合","業務プロセス"],["受注から納品までの日数","業務プロセス"],["資格を取った社員の数","学習と成長"],["研修を受けた時間","学習と成長"]];
  const k = pick(K);
  return {q:`バランススコアカードで、指標「${k[0]}」はどの視点に入るか。`, table:{head:["視点","見るもの"], rows:[["財務","売上・利益・コスト"], ["顧客","満足度・シェア・評判"], ["業務プロセス","品質・時間・効率"], ["学習と成長","人材・スキル・仕組み"]]},
   ans:k[1], wrongs:["財務","顧客","業務プロセス","学習と成長"].filter(x => x !== k[1]), steps:[`${k[0]} → ${k[1]}の視点`]}; }},
{id:"utf8", cat:"basic", name:"UTF-8 で文字列が何バイトになるか", fig:"表",
 expr:"UTF-8：半角英数字は1バイト、ひらがな・漢字などはふつう3バイト。文字ごとに足す",
 why:"UTF-8 は文字によってバイト数が変わる（可変長）。データの大きさや、欄の長さを決めるときに使う。",
 trap:"すべての文字を2バイトとして数える。",
 gen({pick}){ const W = pick([["ID","番号"],["IT","試験"],["PC","設定"],["Web","画面"],["DB","設計"],["OK","です"]]), s = W[0] + W[1], a = W[0].length, j = W[1].length, ans = a + 3 * j;
  return {q:`文字列「${s}」を UTF-8 で表すと何バイトか（表の目安で考える）。`, table:{head:["文字の種類","1文字のバイト数"], rows:[["半角英数字","1"], ["ひらがな・カタカナ・漢字","3"]]},
   ans:`${ans}バイト`, wrongs:uniq(`${ans}バイト`, [`${2 * (a + j)}バイト`, `${a + 2 * j}バイト`, `${3 * (a + j)}バイト`, `${a + j}バイト`]).slice(0, 4),
   steps:[`半角 ${a}文字 × 1 ＝ ${a}`, `全角 ${j}文字 × 3 ＝ ${3 * j}`, `合計 ${ans}バイト`]}; }},
];
if(typeof CB_TABLE !== "undefined") R6.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算5テーマ ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"deprec", cat:"st", lv:"make", name:"定額法の減価償却", expr:"1年の減価償却費 ＝（取得価額 − 残存価額）÷ 耐用年数　／　帳簿価額 ＝ 取得価額 − 償却費 × 経過年数",
   when:"「600万円のサーバを耐用年数5年、残存価額0で定額法償却。3年後の帳簿価額は」。", why:"高い設備の費用を、使う年数に分けて毎年同じ額ずつ計上する。",
   ex:{q:"600万円、5年、残存0、3年後", steps:["600 ÷ 5 ＝ 120万円／年","600 − 120 × 3"], a:"240万円"}, trap:"帳簿価額と、償却した合計額を取り違える。", kw:["減価償却","定額法","耐用年数"]},
  {id:"bdp", cat:"nw", lv:"make", name:"帯域幅遅延積（一度に送りっぱなしにできる量）", expr:"帯域幅遅延積 ＝ 回線速度（ビット/秒）× 往復遅延（秒）÷ 8 →（バイト）",
   when:"「100Mビット/秒、往復遅延20ミリ秒の回線で、確認応答を待たずに送れる量は」。", why:"確認応答が戻るまでの間に送れる量。ウィンドウサイズがこれより小さいと、回線を使い切れない。",
   ex:{q:"100Mビット/秒、20ミリ秒", steps:["100M × 0.02 ＝ 2Mビット","÷ 8"], a:"250kバイト"}, trap:"ミリ秒を秒に直し忘れる。÷8 を忘れる。", kw:["帯域幅遅延積","往復遅延","ウィンドウサイズ"]},
  {id:"churn", cat:"st", lv:"make", name:"解約率と残る会員数", expr:"解約率 ＝ その月にやめた人数 ÷ 月初の会員数　／　n か月後の会員 ＝ 今の会員 ×（1 − 解約率）ⁿ（新規なし）",
   when:"「会員1,000人、毎月の解約率5%。新規がなければ2か月後は」。", why:"サブスクリプションでは、新しく増やすより、やめる人を減らすほうが効くことが多い。",
   ex:{q:"1,000人、5%、2か月", steps:["1,000 × 0.95 × 0.95"], a:"902.5人 → 約903人"}, trap:"5% × 2 ＝ 10%減として、900人と計算する。", kw:["解約率","チャーン"]},
  {id:"cpa", cat:"st", lv:"make", name:"広告の効果：CTR・CVR・CPA", expr:"CTR ＝ クリック ÷ 表示回数／CVR ＝ 成約 ÷ クリック／CPA ＝ 広告費 ÷ 成約数（1件の成約にかかった費用）",
   when:"「広告費30万円、クリック2,000回、成約率3%。CPAは」。", why:"広告にかけたお金が、成約1件あたりいくらだったかで、広告どうしを比べる。",
   ex:{q:"30万円、2,000クリック、CVR 3%", steps:["成約 ＝ 2,000 × 0.03 ＝ 60件","300,000 ÷ 60"], a:"5,000円"}, trap:"成約数ではなくクリック数で割る。", kw:["CPA","CVR","CTR","コンバージョン"]},
  {id:"prodstep", cat:"mgmt", lv:"make", name:"生産性（ステップ/人月）から必要な工数と期間", expr:"工数（人月）＝ 規模（ステップ）÷ 生産性（ステップ/人月）　／　期間 ＝ 工数 ÷ 人数",
   when:"「30,000ステップ、生産性1,500ステップ/人月、4人で開発すると何か月か」。", why:"作る量と、1人が1か月で作れる量から、必要な人と月を見積もる。",
   ex:{q:"30,000ステップ、1,500、4人", steps:["30,000 ÷ 1,500 ＝ 20人月","20 ÷ 4"], a:"5か月"}, trap:"人数で割るのを忘れて、工数をそのまま期間にする。", kw:["生産性","ステップ","人月"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const pick = a => a[Math.floor(Math.random() * a.length)];
const G = {
  deprec(){ const c = pick([300, 500, 600, 800, 1000]), y = 5, s = pick([0, 0, 50]), k = pick([1, 2, 3, 4]), dep = (c - s) / y, bv = c - dep * k, askBV = Math.random() < .6;
    const ans = askBV ? bv : dep;
    return {q:`取得価額${c}万円、残存価額${s}万円、耐用年数${y}年の設備を定額法で償却する。${askBV ? `${k}年後の帳簿価額` : "1年の減価償却費"}は何万円か。`, ans:`${rr(ans, 1)}万円`, wrongs:uniq(`${rr(ans, 1)}万円`, askBV ? [`${rr(dep * k, 1)}万円`, `${rr(c - c / y * k, 1) === rr(bv, 1) ? rr(bv + dep, 1) : rr(c - c / y * k, 1)}万円`, `${rr(c - dep * (k + 1), 1)}万円`, `${rr(bv + 10, 1)}万円`] : [`${rr(c / y, 1) === rr(dep, 1) ? rr(dep * 2, 1) : rr(c / y, 1)}万円`, `${rr((c + s) / y, 1)}万円`, `${rr(dep / 2, 1)}万円`, `${rr(c - dep, 1)}万円`]).slice(0, 3),
      steps:[`1年の償却費 ＝ (${c} − ${s}) ÷ ${y} ＝ ${rr(dep, 1)}万円`, askBV ? `${k}年後 ＝ ${c} − ${rr(dep, 1)} × ${k} ＝ ${rr(bv, 1)}万円` : "（帳簿価額は毎年この額ずつ減る）"]}; },
  bdp(){ const m = pick([10, 50, 100, 200]), ms = pick([10, 20, 40, 80]), bits = m * 1e6 * ms / 1000, kb = bits / 8 / 1000;
    return {q:`回線速度${m}Mビット/秒、往復遅延${ms}ミリ秒の回線の帯域幅遅延積は何kバイトか（1k＝1,000）。`, ans:`${n(rr(kb, 1))}kバイト`, wrongs:uniq(`${n(rr(kb, 1))}kバイト`, [`${n(rr(bits / 1000, 1))}kバイト`, `${n(rr(kb * 1000, 1))}kバイト`, `${n(rr(kb / 2, 1))}kバイト`, `${n(rr(kb * 2, 1))}kバイト`]).slice(0, 3),
      steps:[`${m}M × ${ms / 1000}秒 ＝ ${n(bits)}ビット`, `÷ 8 ＝ ${n(bits / 8)}バイト ＝ ${n(rr(kb, 1))}kバイト`]}; },
  churn(){ const N = pick([1000, 2000, 5000]), r = pick([2, 4, 5, 10]), m = pick([2, 3]), ans = Math.round(N * (1 - r / 100) ** m);
    return {q:`会員${n(N)}人、毎月の解約率${r}%。新しい会員がいないとき、${m}か月後の会員はおよそ何人か。`, ans:`${n(ans)}人`, wrongs:uniq(`${n(ans)}人`, [`${n(Math.round(N * (1 - r * m / 100)))}人`, `${n(Math.round(N * (1 - r / 100)))}人`, `${n(Math.round(N * (r / 100) ** m))}人`, `${n(ans - 10)}人`]).slice(0, 3),
      steps:[`${n(N)} × (1 − ${r / 100})^${m}`, `＝ ${n(rr(N * (1 - r / 100) ** m, 1))} → 約${n(ans)}人`]}; },
  cpa(){ const cost = pick([20, 30, 50, 60]) * 10000, clk = pick([1000, 2000, 4000]), cvr = pick([1, 2, 3, 5]), cv = clk * cvr / 100, ans = Math.round(cost / cv);
    return {q:`広告費${n(cost)}円、クリック${n(clk)}回、成約率（CVR）${cvr}%のとき、CPA（成約1件あたりの広告費）は何円か。`, ans:`${n(ans)}円`, wrongs:uniq(`${n(ans)}円`, [`${n(Math.round(cost / clk))}円`, `${n(Math.round(cost / clk * cvr))}円`, `${n(ans * 10)}円`, `${n(Math.round(ans / 2))}円`]).slice(0, 3),
      steps:[`成約 ＝ ${n(clk)} × ${cvr / 100} ＝ ${n(cv)}件`, `CPA ＝ ${n(cost)} ÷ ${n(cv)} ＝ ${n(ans)}円`]}; },
  prodstep(){ const p = pick([1000, 1500, 2000]), mm = pick([12, 18, 20, 24, 30]), st = p * mm, ppl = pick([2, 3, 4, 6]), dur = rr(mm / ppl, 1);
    return {q:`規模${n(st)}ステップのシステムを、生産性${n(p)}ステップ/人月の要員${ppl}人で開発する。期間は何か月か。`, ans:`${dur}か月`, wrongs:uniq(`${dur}か月`, [`${mm}か月`, `${rr(mm * ppl, 1)}か月`, `${rr(st / p / 2, 1)}か月`, `${rr(dur + 1, 1)}か月`]).slice(0, 3),
      steps:[`工数 ＝ ${n(st)} ÷ ${n(p)} ＝ ${mm}人月`, `期間 ＝ ${mm} ÷ ${ppl} ＝ ${dur}か月`]}; },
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
    deprec: svg(110, [600, 480, 360, 240, 120, 0].map((v, i) => R(30 + i * 40, 90 - v / 8, 28, Math.max(v / 8, 1), i === 3 ? C.r : C.b) + T(44 + i * 40, 104, `${i}年`, {fs:10})).join("") + T(270, 30, "毎年120万円ずつ", {fs:11}) + T(270, 50, "3年後 240万円", {fs:12, c:C.r}), "定額法の減価償却"),
    bdp: svg(100, B(14, 30, 60, 30, C.b, "送信側", 11) + B(246, 30, 60, 30, C.t, "受信側", 11) + `<line x1="80" y1="38" x2="240" y2="38" stroke="${C.b}" stroke-width="2" marker-end="url(#a6)"/><line x1="240" y1="54" x2="80" y2="54" stroke="${C.g}" stroke-width="2" stroke-dasharray="4 3"/><defs><marker id="a6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${C.b}"/></marker></defs>` + T(160, 22, "往復 20ミリ秒の間に送れる量", {fs:11}) + T(160, 86, "100Mビット/秒 × 0.02秒 ÷ 8 ＝ 250kバイト", {fs:11, c:C.r}), "帯域幅遅延積"),
    churn: svg(100, [1000, 950, 902.5].map((v, i) => R(40 + i * 70, 80 - v * .06, 44, v * .06, C.b) + T(62 + i * 70, 74 - v * .06, ["1,000","950","903"][i], {fs:11}) + T(62 + i * 70, 94, `${i}か月後`, {fs:10})).join("") + T(270, 44, "×0.95 を", {fs:11}) + T(270, 62, "毎月かける", {fs:11, c:C.r}), "解約率"),
    cpa: svg(100, B(10, 30, 86, 30, C.gray, "クリック 2,000", 10) + T(106, 50, "×3%", {fs:11}) + B(120, 30, 70, 30, C.b, "成約 60", 10) + T(208, 50, "→", {fs:13}) + B(222, 30, 92, 30, C.r, "1件 5,000円", 10) + T(160, 84, "CPA ＝ 広告費 30万円 ÷ 成約数", {fs:11}), "CPA"),
    prodstep: svg(100, B(10, 30, 96, 30, C.gray, "30,000ステップ", 10) + T(120, 50, "÷1,500", {fs:10}) + B(140, 30, 70, 30, C.b, "20人月", 11) + T(226, 50, "÷4人", {fs:10}) + B(248, 30, 64, 30, C.r, "5か月", 11) + T(160, 84, "規模 ÷ 生産性 ＝ 工数、工数 ÷ 人数 ＝ 期間", {fs:10}), "生産性と工数"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
