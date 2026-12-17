/* 第15弾：IPAの科目Aサンプル問題（60問）と過去の頻出テーマのうち、総まとめになかったもの（問題はすべてオリジナル） */
(() => {
const rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d, n = x => Number(x).toLocaleString("ja-JP");
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cls = (ans, all) => all.filter(x => x !== ans).slice(0, 3);
let R11;
const again = id => R11.find(x => x.id === id).gen({});

R11 = [
{id:"arrtrans", cat:"basic", name:"2次元配列の転置・回転のあと、ある位置に来る値", fig:"表",
 expr:"転置：A[i][j] と A[j][i] を入れ替える（行と列が入れ替わる）／右に90度回転：新しい B[i][j] ＝ A[n−1−j][i]（n×n、0から数える）",
 why:"画像の回転や行列の計算で使う操作。どの位置の値がどこへ動くかを、1つずつ確かめる。",
 trap:"転置と回転を同じものと考える。行と列の番号を取り違える。",
 gen(){ const N = 3, A = [...Array(N)].map((_, i) => [...Array(N)].map((_, j) => String.fromCharCode(65 + i * N + j))), op = pick(["転置","右に90度回転"]);
  const B = op === "転置" ? A.map((r, i) => r.map((_, j) => A[j][i])) : A.map((r, i) => r.map((_, j) => A[N - 1 - j][i]));
  const i = ri(0, 2), j = ri(0, 2); if(B[i][j] === A[i][j]) return again("arrtrans");
  const T = A.map((r, a) => r.map((_, b) => A[b][a])), Rr = A.map((r, a) => r.map((_, b) => A[N - 1 - b][a])), L = A.map((r, a) => r.map((_, b) => A[b][N - 1 - a]));
  return {q:`3×3の配列を${op}した。操作のあと、${i + 1}行${j + 1}列目にある値はどれか。`, table:{head:["", "1列", "2列", "3列"], rows:A.map((r, a) => [`${a + 1}行`, ...r])},
   ans:B[i][j], wrongs:uniq(B[i][j], [A[i][j], T[i][j], Rr[i][j], L[i][j], A[N - 1 - i][N - 1 - j], A[j][N - 1 - i]]).slice(0, 3),
   steps:op === "転置" ? [`転置後の ${i + 1}行${j + 1}列 ＝ 元の ${j + 1}行${i + 1}列`, `→ ${B[i][j]}`] : [`右回転後の ${i + 1}行${j + 1}列 ＝ 元の ${N - j}行${i + 1}列`, `→ ${B[i][j]}`]}; }},
{id:"degrade", cat:"sys", name:"物理サーバが1台止まったとき、仮想マシンを移して動かし続けられるか（縮退運転）", fig:"表",
 expr:"止まったサーバの仮想マシンを、残りのサーバの空き（上限 − 今の使用率）に収められるかを確かめる",
 why:"1台が止まっても、性能を落としながら全体のサービスを続ける（縮退運転）には、ほかのサーバに余裕を残しておく必要がある。",
 trap:"空きの合計だけを見て、仮想マシンが1台のサーバに収まるかを確かめない。",
 gen(){ for(let t = 0; t < 80; t++){ const S = ["サーバ1","サーバ2","サーバ3"], cap = 80;
   const vms = S.map(() => [...Array(2)].map(() => pick([10, 15, 20, 25, 30])));
   const use = vms.map(v => v.reduce((a, b) => a + b, 0)); if(use.some(u => u > cap)) continue;
   const ok = S.map((_, k) => { const free = use.map(u => cap - u).filter((_, x) => x !== k); const L = vms[k].slice().sort((a, b) => b - a);
     const f = free.slice(); return L.every(v => { const x = f.findIndex(y => y >= v); if(x < 0) return false; f[x] -= v; return true; }); });
   const good = S.filter((_, k) => ok[k]), bad = S.filter((_, k) => !ok[k]); if(good.length !== 1) continue;
   return {q:`3台の物理サーバで仮想マシンを2つずつ動かしている。各サーバのCPU使用率は${cap}%までとする。どのサーバが止まったときに、その仮想マシンを残りのサーバに移して全部動かし続けられるか（仮想マシンは分割できない）。`, table:{head:["サーバ","仮想マシンのCPU使用率","合計"], rows:S.map((s, k) => [s, vms[k].map(v => `${v}%`).join("・"), `${use[k]}%`])},
    ans:good[0], wrongs:[...bad, "どのサーバが止まっても動かし続けられない"].slice(0, 3),
    steps:[...S.map((s, k) => `${s}が止まる：残りの空き ${use.map(u => cap - u).filter((_, x) => x !== k).join("%・")}% に ${vms[k].join("%・")}% を入れる → ${ok[k] ? "入る" : "入らない"}`)]}; }
  return again("arrtrans"); }},
{id:"pathname", cat:"sys", name:"絶対パスと相対パスでファイルを指す", fig:"表",
 expr:"絶対パス：ルート（/）からたどる／相対パス：今いるディレクトリ（カレント）からたどる。「..」は1つ上、「.」は今の場所",
 why:"同じファイルでも、どこから見るかで書き方が変わる。相対パスなら、フォルダごと移動しても書き換えずに済む。",
 trap:"「..」を2つ上と考える。相対パスの先頭に / を付けてしまう。",
 gen(){ const cur = pick(["/home/user/doc","/home/user/img"]), tgt = pick(["/home/user/doc/memo.txt","/home/user/img/a.png","/home/user/data/list.csv","/home/share/rule.pdf"]);
  const rel = (from, to) => { const f = from.split("/").filter(Boolean), t = to.split("/").filter(Boolean); let k = 0; while(k < f.length && f[k] === t[k]) k++; return [...Array(f.length - k).fill(".."), ...t.slice(k)].join("/") || "."; };
  const ans = rel(cur, tgt); if(ans === tgt) return again("pathname");
  const wr = uniq(ans, [tgt.replace(/^\/home\/user\//, ""), "../" + ans, ans.replace(/^\.\.\//, ""), "/" + ans, "./../" + ans.replace(/^\.\.\//, "../../")]);
  return {q:`カレントディレクトリが ${cur} のとき、ファイル ${tgt} を相対パスで指したものはどれか。`, table:{head:["ディレクトリの構成"], rows:[["/home/user/doc/memo.txt"], ["/home/user/img/a.png"], ["/home/user/data/list.csv"], ["/home/share/rule.pdf"]]},
   ans, wrongs:wr.slice(0, 3), steps:[`${cur} から、共通の場所まで「..」で上がる`, `そこから下へたどる → ${ans}`]}; }},
{id:"inputcheck", cat:"dev", name:"入力データのチェックの種類を見分ける", fig:"表",
 expr:"ニューメリックチェック：数字か／リミット（範囲）チェック：決まった範囲か／フォーマットチェック：形式（桁数・日付の形）が合うか／照合チェック：マスタに登録があるか／チェックディジット：番号の検査用の数字が合うか／順序チェック：並び順が正しいか",
 why:"まちがったデータを入口で止めると、あとで直す手間が減る。何を確かめるかでチェックの名前が違う。",
 trap:"範囲を確かめるリミットチェックと、形を確かめるフォーマットチェックを取り違える。",
 gen(){ const E = [["数量の欄に、数字以外の文字が入っていないかを確かめる","ニューメリックチェック"],["月の欄の値が 1〜12 に入っているかを確かめる","リミットチェック"],["日付が「YYYY-MM-DD」の形で入力されているかを確かめる","フォーマットチェック"],["入力された商品コードが、商品マスタに登録されているかを確かめる","照合チェック"],["会員番号の最後の1桁を、ほかの桁から計算した値と比べる","チェックディジットチェック"],["伝票番号が小さい順に並んでいるかを確かめる","順序チェック"]];
  const e = pick(E);
  return {q:`「${e[0]}」チェックはどれか。`, table:{head:["チェック","確かめること"], rows:E.map(x => [x[1], x[0].replace(/を確かめる$/, "").replace(/^.*?、/, "")])},
   ans:e[1], wrongs:cls(e[1], shuf(E.map(x => x[1]))), steps:[`→ ${e[1]}`]}; }},
{id:"coupling", cat:"dev", name:"モジュールの結合度・強度（よい設計の順番）", fig:"表",
 expr:"結合度は弱いほどよい：データ結合（よい）＜ スタンプ結合 ＜ 制御結合 ＜ 外部結合 ＜ 共通結合 ＜ 内容結合（悪い）／強度は強いほどよい：機能的強度（よい）が最も強い",
 why:"モジュールどうしのつながりが弱く、1つのモジュールの中のまとまりが強いほど、直すときの影響が小さく、使い回しやすい。",
 trap:"結合度も「強いほうがよい」と考える。",
 gen(){ const E = [["引数として、必要な単純なデータ項目だけを受け渡す","データ結合"],["引数として、構造体（レコード）をまるごと受け渡し、その一部だけを使う","スタンプ結合"],["引数として、相手の処理の流れを切り替えるためのフラグを渡す","制御結合"],["複数のモジュールが、共通の大域データ構造を参照する","共通結合"],["あるモジュールが、ほかのモジュールの内部のデータや命令を直接参照する","内容結合"]];
  const e = pick(E), k = Math.random() < .5;
  if(k) return {q:`「${e[0]}」モジュール結合度はどれか。`, table:{head:["よい（弱い）","→","悪い（強い）"], rows:[["データ・スタンプ","制御・外部","共通・内容"]]},
    ans:e[1], wrongs:cls(e[1], E.map(x => x[1])), steps:[`→ ${e[1]}`]};
  const [a, b] = shuf(E).slice(0, 2), better = E.indexOf(a) < E.indexOf(b) ? a : b;
  return {q:`モジュールAとBの受け渡しの方法を2案考えた。案1「${a[0]}」、案2「${b[0]}」。モジュール結合度の点で、よい（独立性が高い）のはどちらか。`, table:{head:["結合度","よさ"], rows:E.map((x, i) => [x[1], i === 0 ? "最もよい" : i === E.length - 1 ? "最も悪い" : ""])},
   ans:better === a ? `案1（${a[1]}）` : `案2（${b[1]}）`, wrongs:[better === a ? `案2（${b[1]}）` : `案1（${a[1]}）`, "どちらも同じ", "結合度は強いほどよいので、強いほう"], steps:[`案1：${a[1]}、案2：${b[1]}`, `弱いほうがよい → ${better[1]}`]}; }},
];
if(typeof CB_TABLE !== "undefined") R11.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算 ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"bufsize", cat:"sys", lv:"make", name:"あふれないために必要なバッファの大きさ", expr:"必要なバッファ ＝（入ってくる速さ − 取り出す速さ）× 入ってくる時間（入ってくる間にたまる量）",
   when:"「毎秒100kバイトで10秒間データが届き、毎秒60kバイトで処理するとき、バッファは最低何kバイト必要か」。", why:"届く速さが処理より速いと、その差の分だけ一時的にためておく場所が必要になる。",
   ex:{q:"受信100、処理60（kバイト/秒）、10秒", steps:["(100 − 60) × 10"], a:"400kバイト"}, trap:"届く量の合計（1,000）をそのまま答える。", kw:["バッファ","バッファサイズ"]},
  {id:"assetsale", cat:"st", lv:"make", name:"固定資産を売ったときの売却損益", expr:"売却損益 ＝ 売却額 − 帳簿価額（帳簿価額 ＝ 取得価額 − それまでの減価償却費の合計）。マイナスなら売却損",
   when:"「500万円で買い、毎年100万円ずつ3年償却した設備を150万円で売った。売却損益は」。", why:"帳簿の上の価値（帳簿価額）より安く売れば損、高く売れば益になる。",
   ex:{q:"取得500、償却100×3年、売却150", steps:["帳簿価額 ＝ 500 − 300 ＝ 200","150 − 200"], a:"50万円の売却損"}, trap:"取得価額と比べてしまう。", kw:["売却損","売却益","固定資産売却"]},
  {id:"kofn", cat:"sys", lv:"make", name:"3台のうち2台以上動けばよいシステムの稼働率", expr:"稼働率 ＝ 3台とも動く（a³）＋ ちょうど2台動く（3 × a² ×（1 − a））＝ 3a² − 2a³",
   when:"「稼働率0.9の装置3台のうち、2台以上動けばよいシステムの稼働率は」。", why:"多数決の仕組み（3台で2台以上の一致）などで使う。1台が止まってもよいので、1台だけより稼働率が上がる。",
   ex:{q:"a ＝ 0.9", steps:["0.9³ ＝ 0.729","3 × 0.81 × 0.1 ＝ 0.243","合計"], a:"0.972"}, trap:"ちょうど2台の組合せ（3通り）を1通りだけにしてしまう。", kw:["3台のうち2台","2台以上","多数決"]},
  {id:"periodorder", cat:"st", lv:"make", name:"定期発注方式の発注量", expr:"発注量 ＝（発注の間隔 ＋ 調達期間）× 1日の使用量 ＋ 安全在庫 − 今の在庫 − 発注済みでまだ届いていない量",
   when:"「発注間隔10日、調達期間5日、1日20個使う、安全在庫50、在庫200、発注残0のとき、今回の発注量は」。", why:"次に届くまでに使う量と、念のための安全在庫をそろえるのに足りない分だけ注文する。",
   ex:{q:"(10 ＋ 5) × 20 ＋ 50 − 200", steps:["300 ＋ 50 − 200"], a:"150個"}, trap:"調達期間を足し忘れる。発注残を引き忘れる。", kw:["定期発注","発注量","安全在庫"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const G = {
  bufsize(){ const a = pick([80, 100, 120, 150]), b = pick([40, 50, 60]), t = pick([5, 10, 20]), ans = (a - b) * t;
    return {q:`毎秒 ${a}kバイトのデータが ${t}秒間続けて届き、毎秒 ${b}kバイトずつ処理する。データをあふれさせないためのバッファは最低何kバイトか。`, ans:`${n(ans)}kバイト`, wrongs:uniq(`${n(ans)}kバイト`, [`${n(a * t)}kバイト`, `${n(b * t)}kバイト`, `${n((a + b) * t)}kバイト`, `${n(a - b)}kバイト`]).slice(0, 3),
      steps:[`1秒にたまる量 ＝ ${a} − ${b} ＝ ${a - b}`, `× ${t}秒 ＝ ${n(ans)}kバイト`]}; },
  assetsale(){ const c = pick([300, 500, 600, 800]), y = 5, k = pick([1, 2, 3, 4]), dep = c / y, bv = c - dep * k, s = bv + pick([-80, -50, -30, 20, 40, 60]), d = s - bv;
    const ans = d < 0 ? `${-d}万円の売却損` : `${d}万円の売却益`;
    return {q:`取得価額 ${c}万円、耐用年数 ${y}年（残存価額0、定額法）の設備を、${k}年使ったあと ${s}万円で売った。売却損益はどれか。`, ans, wrongs:uniq(ans, [d < 0 ? `${-d}万円の売却益` : `${d}万円の売却損`, `${c - s}万円の売却損`, `${Math.abs(s - dep * k)}万円の売却${s - dep * k < 0 ? "損" : "益"}`, `${Math.abs(d) + dep}万円の売却${d < 0 ? "損" : "益"}`, `${s}万円の売却益`, `${Math.abs(d) + 10}万円の売却${d < 0 ? "損" : "益"}`, "売却損益は0円"]).slice(0, 3),
      steps:[`1年の償却費 ＝ ${c} ÷ ${y} ＝ ${dep}`, `帳簿価額 ＝ ${c} − ${dep} × ${k} ＝ ${bv}`, `${s} − ${bv} ＝ ${d} → ${ans}`]}; },
  kofn(){ const a = pick([0.8, 0.9, 0.95, 0.7]), v = rr(3 * a * a - 2 * a ** 3, 4);
    return {q:`稼働率 ${a} の装置3台のうち、2台以上が動いていればよいシステムの稼働率は？`, ans:String(v), wrongs:uniq(v, [rr(a ** 3, 4), rr(a * a, 4), rr(1 - (1 - a) ** 3, 4), rr(a ** 3 + a * a * (1 - a), 4)]).slice(0, 3),
      steps:[`3台とも：${a}³ ＝ ${rr(a ** 3, 4)}`, `ちょうど2台：3 × ${a}² × ${rr(1 - a, 2)} ＝ ${rr(3 * a * a * (1 - a), 4)}`, `合計 ${v}`]}; },
  periodorder(){ const iv = pick([7, 10, 14]), lt = pick([3, 5, 7]), u = pick([10, 20, 30]), ss = pick([30, 50, 100]), inv = pick([150, 200, 250]), bo = pick([0, 0, 50]), ans = (iv + lt) * u + ss - inv - bo;
    if(ans <= 0) return G.periodorder();
    return {q:`定期発注方式で、発注間隔 ${iv}日、調達期間 ${lt}日、1日の使用量 ${u}個、安全在庫 ${ss}個、今の在庫 ${inv}個、発注残 ${bo}個のとき、今回の発注量は何個か。`, ans:`${ans}個`, wrongs:uniq(`${ans}個`, [`${iv * u + ss - inv - bo}個`, `${(iv + lt) * u - inv - bo}個`, `${(iv + lt) * u + ss - inv}個`, `${(iv + lt) * u + ss}個`, `${ans + u}個`, `${ans + ss}個`].filter(x => parseInt(x) > 0)).slice(0, 3),
      steps:[`(${iv} ＋ ${lt}) × ${u} ＝ ${(iv + lt) * u}`, `＋ 安全在庫 ${ss} − 在庫 ${inv} − 発注残 ${bo}`, `＝ ${ans}個`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined"){
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const R = (x, y, w, h, c, op = .85) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity="${op}"/>`;
  const B = (x, y, w, h, c, s, fs = 11) => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + fs / 3, s, {fs, c:"#fff"});
  const F = {
    bufsize: svg(110, B(10, 34, 80, 30, C.b, "100k/秒 届く", 10) + R(110, 24, 100, 50, C.gray, .25) + R(110, 44, 100, 30, C.o) + T(160, 63, "たまる 40k/秒", {fs:10, c:"#fff"}) + B(230, 34, 80, 30, C.g, "60k/秒 処理", 10) + T(160, 98, "(100 − 60) × 10秒 ＝ 400kバイト", {fs:12, c:C.r}), "バッファの大きさ"),
    assetsale: svg(110, R(20, 14, 250, 22, C.gray, .4) + T(145, 30, "取得価額 500", {fs:11}) + R(20, 44, 100, 22, C.b) + T(70, 60, "帳簿価額 200", {fs:10, c:"#fff"}) + R(20, 74, 75, 22, C.r) + T(57, 90, "売却 150", {fs:10, c:"#fff"}) + T(220, 70, "150 − 200", {fs:12}) + T(220, 90, "＝ 50の売却損", {fs:12, c:C.r}), "固定資産の売却損益"),
    kofn: svg(110, ["○○○","○○×","○×○","×○○"].map((s, i) => B(14 + i * 76, 16, 66, 26, i ? C.t : C.b, s, 12)).join("") + T(48, 60, "a³", {fs:12}) + T(200, 60, "3 × a² × (1 − a)", {fs:12}) + T(160, 92, "0.9 のとき 0.729 ＋ 0.243 ＝ 0.972", {fs:12, c:C.r}), "3台中2台以上の稼働率"),
    periodorder: svg(110, B(10, 20, 150, 26, C.b, "(間隔＋調達期間)×使用量", 10) + T(170, 38, "＋", {fs:13}) + B(180, 20, 70, 26, C.g, "安全在庫", 10) + B(40, 62, 90, 26, C.gray, "− 今の在庫", 10) + B(140, 62, 90, 26, C.gray, "− 発注残", 10) + T(280, 80, "＝ 発注量", {fs:12, c:C.r}), "定期発注量"),
  };
  Object.entries(F).forEach(([k, v]) => { if(!FIG[k]) FIG[k] = v; });
}
})();
