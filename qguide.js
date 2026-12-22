/* すべての4択問題に「3段の解説」と「重要度・難易度」を付ける
   ・問題の上：重要度（基本情報での頻出度 ★1〜3）と難易度（やさしい／ふつう／むずかしい）
   ・答えたあと：
       ① 一言でいうと（全体像）  ② 具体例を1つ  ③ なぜ重要か
       ＋ 図解のイメージ（文章）・よくある誤解・試験で問われやすいポイント
       ＋ この問題に出てきた単語の解説表（英語・略語には読みと、単語ごとの意味）
   データは用語ずかん（TERMS）・使う場面（TERM_USAGE）・なぜ生まれた？（ORIGINS）・
   区別グループ（DIFF_GROUPS）・略語ずかん（GLOSS）・数学ずかん（MATH_MZ）から組み立てる。 */
(() => {
if(typeof quiz !== "function") return;
const H = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plain = h => String(h ?? "").replace(/<span class="abbr">.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const G = n => { try{ return eval(n); }catch(e){ return undefined; } };
const strip = s => String(s).replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
const first = s => { const m = /^[\s\S]*?[。！？]/.exec(String(s || "").trim()); return (m ? m[0] : String(s || "")).trim(); };
const SECNAME = {basic:"基礎理論", hw:"コンピュータ・ソフトウェア", sys:"システム構成", db:"データベース", nw:"ネットワーク", sec:"セキュリティ", dev:"システム開発", mgmt:"マネジメント", sysst:"システム戦略", st:"経営戦略・法務"};
/* 分野ごとの「なぜ重要？」（用語のデータがないときに使う） */
const SECWHY = {
  basic:"コンピュータはすべて2進数と論理で動くため、ほかの分野の計算や考え方の土台になります。",
  hw:"CPU・メモリ・OSの動き方が分かると、なぜ遅いのか・どこを速くすればよいのかを考えられます。",
  sys:"システムが止まると業務も止まるため、止まりにくくする設計（信頼性）が実務でも重視されます。",
  db:"会社のデータはほとんどがデータベースに入っており、正しく速く取り出せることが仕事の基本になります。",
  nw:"ほぼすべてのシステムはネットワークでつながっているため、通信のしくみが分からないと不具合の原因を追えません。",
  sec:"情報漏えいや攻撃の被害は会社の信用を一気に失わせるため、IT担当者全員に求められる知識です。",
  dev:"作り方とテストのやり方で、品質・費用・納期が大きく変わります。開発現場で毎日使う考え方です。",
  mgmt:"プロジェクトを予定どおり終わらせ、システムを安定して動かし続けるための考え方です。",
  sysst:"ITを使って業務をどう良くするかを決める段階の知識で、システムを作る前の判断に使います。",
  st:"会社がどこで稼ぎ、どんなルールを守るべきかを知ると、ITの提案が経営の目線で通りやすくなります。"
};
/* 数学ずかんの項目：重要度と、よくある誤解 */
const MZIMP = {pow:3, log:3, info:3, seq:1, func:1, recur:2, mod:2, ratio:3, comb:2, graphth:2, matrix:1, prob:3, rel:3, parity:2, expect:2, invest:2, queue:2, venn:2, stat:2, normal:2, corr:1, forecast:1, eq:1, lp:2, logic:3, rpn:3, unit:3, order:2, base:2, float:2, comp:3, radix:3};
const MZMISS = {
  pow:"2³×2⁴ を 2¹² としてしまう（かけ算は指数の足し算なので 2⁷）。",
  log:"log₂8 を 8÷2＝4 と計算してしまう（「2を何乗すると8か」なので 3）。",
  info:"必要なビット数を切り捨ててしまう（100種類なら log₂100≒6.6 → 切り上げて7ビット）。",
  seq:"等差数列の項数を数え間違える（1〜10は10項、間の数は9）。",
  func:"f(g(x)) を「f を先に計算」と逆にしてしまう（内側の g から計算する）。",
  recur:"再帰の終わり（f(0) や f(1)）を確かめずに計算を進め、1回ずれる。",
  mod:"切り上げと切り捨てを逆にする（「何台必要か」は切り上げ、「何個入るか」は切り捨て）。",
  ratio:"「20%増えたあと20%減る」と元に戻ると考える（1.2×0.8＝0.96で4%減る）。",
  comb:"順番を区別するか（順列）しないか（組合せ）を取り違える。",
  graphth:"辺の数と頂点の数を混同する（木は頂点がn個なら辺はn−1本）。",
  matrix:"行列のかけ算を、同じ位置どうしのかけ算だと思ってしまう（行×列の和）。",
  prob:"「少なくとも1回」を足し算で求めてしまう（1 −「1回も起きない確率」で求める）。",
  rel:"直列と並列の式を逆にする（直列はかけ算、並列は 1 −（1−a）×（1−b））。",
  parity:"パリティで誤りを「直せる」と思う（見つけるだけ。直せるのはハミング符号など）。",
  expect:"確率をかけずに金額をそのまま平均してしまう（期待値は「値×確率」の合計）。",
  invest:"将来のお金をそのまま足してしまう（現在価値は割引率で割り戻す）。",
  queue:"利用率が上がると待ち時間が比例して増えると思う（ρ/(1−ρ) なので1に近づくと急に増える）。",
  venn:"A∪B を A＋B と数えてしまう（重なり A∩B を1回引く）。",
  stat:"平均と中央値を同じものと考える（外れ値があると平均だけが大きく動く）。",
  normal:"偏差値50が「50点」だと思う（平均と同じ位置という意味）。",
  corr:"相関があれば原因と結果の関係があると思い込む（相関は因果ではない）。",
  forecast:"指数平滑法で、前回の実績と予測を入れ替えて計算してしまう。",
  eq:"不等式で負の数をかけたときに、向きを逆にし忘れる。",
  lp:"条件の交点を調べずに、端の値だけで最大を決めてしまう。",
  logic:"「AでないかつBでない」を「AかつBでない」と読み違える（ド・モルガンで NOT(A OR B)）。",
  rpn:"逆ポーランド記法で、引き算・割り算の左右（先に取り出した方が右）を逆にする。",
  unit:"ビットとバイトを混同する（1バイト＝8ビット。通信速度は bps＝ビット）。",
  order:"O(n²) と O(n log n) の差を小さく見る（データが増えるほど差は急に広がる）。",
  base:"0.1 が2進数でぴったり表せると思う（無限に続くので誤差が出る）。",
  float:"指数部と仮数部の役割を逆にする（仮数部が数字の並び、指数部が桁の位置）。",
  comp:"2の補数を「反転しただけ」で止める（反転して＋1まで）。",
  radix:"16進数の A〜F を10〜15ではなく1〜6と数える。"
};
/* 数学・計算の言葉（用語ずかんにない言葉を単語表に出す） */
const MATHW = {
"指数":["しすう","同じ数を何回かけるかを表す右上の小さな数（2³の3）"],
"累乗":["るいじょう","同じ数を何回もかけ合わせること"],
"底":["てい","累乗や対数で、くり返しかける元の数（log₂8の2）"],
"対数":["たいすう","「底を何乗するとその数になるか」を表す数（log）"],
"初項":["しょこう","数列の最初の数"],
"公差":["こうさ","等差数列で、となりの数との差（いつも同じ）"],
"公比":["こうひ","等比数列で、となりの数との比（いつも同じ倍率）"],
"等差数列":["とうさすうれつ","同じ数ずつ増える（減る）数の並び"],
"等比数列":["とうひすうれつ","同じ倍率で増える（減る）数の並び"],
"数列":["すうれつ","決まりにしたがって並んだ数"],
"総和":["そうわ","全部を足した合計（Σ：シグマ）"],
"合成関数":["ごうせいかんすう","関数の結果を、別の関数に入れること（f(g(x))）"],
"関数":["かんすう","入れた値に対して、決まった値を1つ返すしくみ"],
"漸化式":["ぜんかしき","前の項から次の項を求める式"],
"階乗":["かいじょう","n から1までをすべてかけた数（n!）"],
"順列":["じゅんれつ","並べる順番を区別した選び方（nPr）"],
"組合せ":["くみあわせ","順番を区別しない選び方（nCr）"],
"余り":["あまり","割り算で割り切れずに残った数（mod）"],
"切り上げ":["きりあげ","端数があれば1つ上の整数にする"],
"切り捨て":["きりすて","端数を捨てて下の整数にする"],
"四捨五入":["ししゃごにゅう","4以下は捨て、5以上は切り上げる"],
"百分率":["ひゃくぶんりつ","全体を100としたときの割合（%）"],
"増加率":["ぞうかりつ","元の値に比べて何%増えたか（増えた分÷元の値）"],
"値上げ":["ねあげ","値段を高くすること（元の値×（1＋上げる率））"],
"割合":["わりあい","全体に対する部分の大きさ"],
"加重平均":["かじゅうへいきん","値ごとに重み（大事さ）をかけて求める平均"],
"重み":["おもみ","加重平均で、その値をどれだけ重く扱うかを表す数"],
"頂点":["ちょうてん","グラフや木の点（ノード）"],
"辺":["へん","グラフで頂点どうしを結ぶ線"],
"2分木":["にぶんぎ","どの節点も子が2つまでの木構造"],
"根":["ね","木構造のいちばん上の節点（ルート）"],
"葉":["は","子を持たない、木構造の末端の節点"],
"節点":["せってん","木構造の点（ノード）"],
"ノード":["ノード","グラフや木の点（節点）"],
"行列":["ぎょうれつ","数を縦横の表の形に並べたもの"],
"確率":["かくりつ","あることが起きる割合（0〜1）"],
"余事象":["よじしょう","「その事が起きない」こと。確率は 1−P"],
"期待値":["きたいち","（値×その確率）をすべて足した、平均的に見込める値"],
"稼働率":["かどうりつ","全体の時間のうち、システムが動いている割合"],
"直列":["ちょくれつ","1つでも止まると全体が止まるつなぎ方"],
"並列":["へいれつ","全部止まらなければ全体は動くつなぎ方"],
"ハミング距離":["ハミングきょり","2つのビット列で、違っているけたの数"],
"パリティ":["パリティ","1の個数をそろえる検査用のビット"],
"現在価値":["げんざいかち","将来のお金を、今の価値に割り戻した金額"],
"割引率":["わりびきりつ","将来のお金を今の価値に直すときに使う率"],
"回収期間":["かいしゅうきかん","投資したお金を利益で取り戻すまでの期間"],
"利用率":["りようりつ","窓口が使われている割合（ρ＝到着率÷サービス率）"],
"到着率":["とうちゃくりつ","単位時間あたりに来る人やデータの数（λ）"],
"平均":["へいきん","全部を足して個数で割った値"],
"中央値":["ちゅうおうち","順に並べたときの真ん中の値"],
"最頻値":["さいひんち","最も多く出てくる値"],
"分散":["ぶんさん","平均との差の2乗の平均（ばらつき）"],
"標準偏差":["ひょうじゅんへんさ","分散の平方根。ばらつきを元の単位で表す"],
"正規分布":["せいきぶんぷ","平均を中心に左右対称な山の形の分布"],
"偏差値":["へんさち","平均を50、標準偏差を10にそろえた値"],
"相関":["そうかん","一方が増えると他方も増える（減る）関係"],
"散布図":["さんぷず","2つの値を点で打って関係を見る図"],
"移動平均":["いどうへいきん","直近いくつかの期間の平均を、ずらしながら求める"],
"指数平滑法":["しすうへいかつほう","前回の予測を、実績との差の一定割合だけ直す予測方法"],
"方程式":["ほうていしき","わからない数（x）を含む等しい関係の式"],
"連立方程式":["れんりつほうていしき","複数の方程式を同時に満たす値を求める"],
"不等式":["ふとうしき","大小関係（＜、＞）を表す式"],
"線形計画法":["せんけいけいかくほう","条件（不等式）の中で利益などを最大にする方法"],
"真理値表":["しんりちひょう","入力のすべての組合せと結果を並べた表"],
"論理積":["ろんりせき","AND。両方が1のときだけ1"],
"論理和":["ろんりわ","OR。どちらかが1なら1"],
"否定":["ひてい","NOT。0と1を逆にする"],
"排他的論理和":["はいたてきろんりわ","XOR。2つが違うときだけ1"],
"逆ポーランド記法":["ぎゃくポーランドきほう","演算子を後ろに書く式の書き方（後置記法）"],
"計算量":["けいさんりょう","データ量が増えたとき、手間がどう増えるか（O記法）"],
"補数":["ほすう","足すとけたが1つ上がる数。負の数の表し方に使う"],
"2の補数":["にのほすう","ビットを反転して1を足した数。負の数を表す"],
"シフト":["シフト","ビットを左右にずらす演算（左は×2、右は÷2）"],
"基数":["きすう","何進数かを表す数（2進数なら2）"],
"2進数":["にしんすう","0と1だけで表す数"],
"8進数":["はっしんすう","0〜7で表す数"],
"16進数":["じゅうろくしんすう","0〜9とA〜Fで表す数"],
"浮動小数点数":["ふどうしょうすうてんすう","仮数部と指数部で表す小数"],
"仮数部":["かすうぶ","浮動小数点数で、数字の並びを表す部分"],
"指数部":["しすうぶ","浮動小数点数で、けたの位置（何乗か）を表す部分"],
"集合":["しゅうごう","条件に合うものの集まり"],
"和集合":["わしゅうごう","AかBの少なくとも一方に入るもの（A∪B）"],
"積集合":["せきしゅうごう","AとBの両方に入るもの（A∩B）"],
"補集合":["ほしゅうごう","全体のうち、その集合に入らないもの"],
"ベン図":["ベンず","集合の重なりを円で表した図"],
"待ち行列":["まちぎょうれつ","窓口に並んで待つ様子を計算するモデル"],
"平方根":["へいほうこん","2乗するとその数になる数（√）"],
"誤差":["ごさ","本当の値と計算した値のずれ"],
"伝送効率":["でんそうこうりつ","回線の速さのうち、実際にデータを運べる割合"],
"伝送時間":["でんそうじかん","データを送り終えるまでの時間（データ量÷実際の速さ）"],
"回線":["かいせん","データを送る通信の道"],
"ビット":["ビット","0か1の1けた。通信速度（bps）はビットで数える"],
"バイト":["バイト","8ビットのまとまり。ファイルの大きさはバイトで数える"],
"人日":["にんにち","1人が1日でできる仕事の量"],
"工数":["こうすう","仕事の量（人×日、人×月）"],
"投資額":["とうしがく","最初に出すお金"],
"利益":["りえき","もうけ（売上−費用）"],
"けた":["けた","数字の位の数"],
"通り":["とおり","場合の数（何パターンあるか）"],
"材料":["ざいりょう","作るのに使うもの。線形計画法では条件になる"]
};
const SEC_OF_C = {ai:"basic", basic:"basic", hw:"hw", db:"db", nw:"nw", sec:"sec", dev:"dev", mgmt:"mgmt", st:"st", sysst:"sysst"};
const IMPTXT = ["", "出ることがある", "ときどき出る", "よく出る"];
const DIFTXT = ["", "やさしい", "ふつう", "むずかしい"];

/* ---------- 索引 ---------- */
let IX = null;
const index = () => {
  if(IX) return IX;
  const TT = G("TERMS") || [], GL = G("GLOSS") || {};
  const name = new Map(), acr = new Map();
  TT.forEach(t => {
    [t.t, strip(t.t)].forEach(k => { if(k && !name.has(k)) name.set(k, t); });
    const inner = /（([^）]+)）/.exec(t.t); if(inner && /^[A-Za-z][A-Za-z0-9\-\/&]*$/.test(inner[1]) && !name.has(inner[1])) name.set(inner[1], t);
    const m = /^([A-Za-z][A-Za-z0-9\-\/&+]*)\s*[：:]/.exec(t.y || ""); if(m && !acr.has(m[1])) acr.set(m[1], t);
    if(/^[A-Z][A-Za-z0-9\-\/&]+$/.test(strip(t.t)) && !acr.has(strip(t.t))) acr.set(strip(t.t), t);
  });
  /* 本文の中から用語を探す正規表現（長い名前から順に） */
  const full = new Set(TT.map(t => t.t));
  /* 「選択（関係演算）」→「選択」のように短くした名前は、「選択肢」などに誤って当たるので3文字以上だけ使う */
  const jp = [...name.keys()].filter(k => k.length >= 2 && /[^\x00-\x7f]/.test(k) && (full.has(k) || k.length >= 3) && !/^(選択|分散|結合|射影|木|表|列|行)$/.test(k));
  const en = [...new Set([...name.keys(), ...acr.keys(), ...Object.keys(GL)])].filter(k => k.length >= 2 && !/[^\x00-\x7f]/.test(k));
  const rx = a => a.sort((x, y) => y.length - x.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const byQ = new Map();
  (G("QBANK") || []).forEach(x => { byQ.set(x.q, x); });
  (G("CARDS") || []).forEach((c, i) => { if(c.quiz && !byQ.has(c.quiz.q)) byQ.set(c.quiz.q, {...c.quiz, id:"c:" + i}); });
  const grp = new Map();
  (G("DIFF_GROUPS") || []).forEach(g => g.items.forEach(([n, d]) => { [n, strip(n)].forEach(k => { if(!grp.has(k)) grp.set(k, {g, d}); }); }));
  /* 用語ずかんにない区別グループの用語も、本文から拾えるようにする */
  const gx = [...grp.keys()].filter(k => !name.has(k) && k.length >= 3 && !/^[A-Za-z]{1,2}$/.test(k));
  gx.filter(k => /[^\x00-\x7f]/.test(k)).forEach(k => jp.push(k));
  gx.filter(k => !/[^\x00-\x7f]/.test(k)).forEach(k => en.push(k));
  Object.keys(MATHW).forEach(k => { if(!name.has(k)) jp.push(k); });
  const RX = new RegExp(`(${rx([...new Set(jp)])})|(?<![A-Za-z0-9])(${rx([...new Set(en)])})(?![A-Za-z0-9])`, "g");
  const glab = new Map((G("DIFF_GROUPS") || []).map(g => [g.label, g]));
  const mz = new Map((window.MATH_MZ || []).map(m => [m[0], m]));
  return IX = {name, acr, RX, byQ, grp, glab, mz, GL, exq:null};
};
const PSEUDO = new Map();
const termOf = n => { const I = index(); n = String(n || "").trim(); const t = I.name.get(n) || I.name.get(strip(n)) || I.acr.get(n) || I.acr.get(strip(n)); if(t) return t;
  const gi = I.grp.get(n) || I.grp.get(strip(n)); if(!gi) return null;
  const key = gi.g.label + "|" + n; if(!PSEUDO.has(key)){ const nm = gi.g.items.find(([x]) => x === n || strip(x) === strip(n))?.[0] || n; PSEUDO.set(key, {t:nm, d:gi.d.replace(/[^。]$/, "$&。"), f:1, pseudo:1, g:gi.g, y:/^[A-Za-z][A-Za-z ]+$/.test(nm) ? "" : ""}); }
  return PSEUDO.get(key); };
/* 用語 → その用語が答えになる本試験形式の問題（具体例として使う） */
const exQ = t => { const I = index(); if(!I.exq){ I.exq = new Map(); (G("QBANK") || []).forEach(q => { if(q.kind) return; const r = I.name.get(plain(q.opts[q.a])) || I.name.get(strip(plain(q.opts[q.a]))); if(r && !I.exq.has(r.t)) I.exq.set(r.t, q); }); } return I.exq.get(t.t) || null; };
const qmoreOf = q => { const M = window.QMORE; if(!M || !/^b:\d+$/.test(q.id || "")) return null; return M[+q.id.slice(2)] || null; };
const isAcr = s => /^[A-Za-z][A-Za-z0-9\-\/&+]*$/.test(s) && /[A-Z].*[A-Z]|^[A-Z]{2,}/.test(s);
const acrOfTerm = t => { if(!t) return null; const m = /^([A-Za-z][A-Za-z0-9\-\/&+]*)\s*[：:]\s*(.+)$/.exec(t.y || ""); if(m) return [m[1], m[2]]; const s = strip(t.t); const GL = index().GL; if(GL[s]) return [s, GL[s][0]]; return null; };
const glossOf = a => index().GL[a] || null;

/* ---------- この問題の中心になる用語 ---------- */
const subject = q => {
  const I = index();
  if(q.kind === "math" && q.mz && I.mz.has(q.mz)) return {mz:I.mz.get(q.mz)};
  const quoted = [...String(q.idq || q.q).matchAll(/「([^」]{1,40})」/g)].map(m => m[1]);
  if(q.kind === "odd" || q.kind === "mate"){ const g = quoted.map(x => I.glab.get(x)).find(Boolean); const t = termOf(plain(q.opts[q.a])); return {grp:g, t: q.kind === "mate" ? t : null}; }
  for(const x of quoted){
    const t = termOf(x); if(t) return {t};
    if(I.GL[x]) return {acr:x};
    if(I.glab.has(x)) return {grp:I.glab.get(x)};
    const o = G("ORIGINS"); if(o && o[x]) return {org:x};
  }
  const r = plain(q.opts[q.a]); const t = termOf(r); if(t) return {t};
  if(I.GL[r]) return {acr:r};
  const hits = scan(q.q).filter(h => h.t || h.a); if(hits.length) return hits[0].t ? {t:hits[0].t} : {acr:hits[0].a};
  return {};
};
/* 本文に出てくる用語・略語を拾う */
const scan = text => {
  const I = index(), out = [], seen = new Set();
  String(text || "").replace(I.RX, (m, j, e) => {
    const k = j || e; const t = termOf(k);
    const key = t ? t.t : k; if(seen.has(key)) return m; seen.add(key);
    if(t) out.push({k, t}); else if(I.GL[k]) out.push({k, a:k}); else if(MATHW[k]) out.push({k, mw:k});
    return m;
  });
  return out;
};

/* ---------- 重要度・難易度 ---------- */
const NEG = /(適切でない|誤っている|含まれない|仲間でない|入らない|使われない|当てはまらない|正しくない|該当しない)/;
const IMPC = new WeakMap(), DIFC = new WeakMap();
const importance = q => { if(IMPC.has(q)) return IMPC.get(q); const v = importance0(q); IMPC.set(q, v); return v; };
const importance0 = q => {
  const s = subject(q);
  if(s.mz) return MZIMP[s.mz[0]] || 2;
  if(s.t) return s.t.f || 1;
  if(s.grp){ const fs = s.grp.items.map(([n]) => termOf(n)?.f || 1); return Math.max(...fs); }
  if(s.acr){ const t = termOf(s.acr); return t ? t.f : 2; }
  return 2;
};
const difficulty = q => { if(DIFC.has(q)) return DIFC.get(q); const v = difficulty0(q); DIFC.set(q, v); return v; };
const difficulty0 = q => {
  const base = {tf:1, abbr:1, abbr2:1, full:1, cat:1, scene:2, point:2, rev:2, odd:2, mate:1, purpose:2, idea:2, weak:3, order:2}[q.kind];
  let d = base ?? 2;
  if(q.kind === "math") d = (q.steps || []).length >= 3 ? 3 : (q.steps || []).length <= 1 ? 1 : 2;
  if(NEG.test(q.q)) d++;
  const avg = q.opts.reduce((t, o) => t + plain(o).length, 0) / q.opts.length;
  if(avg > 45 && d < 3) d++;
  if(!q.kind && /計算|求め|何台|何秒|何ビット|何日/.test(q.q)) d = Math.max(d, 3);
  return Math.max(1, Math.min(3, d));
};
const stars = n => `<span class="qg-st" aria-label="重要度${n}">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
window.QG_IMP = importance; window.QG_DIF = difficulty;

/* ---------- 図解のイメージ（文章） ---------- */
const figText = f => {
  if(!f) return "";
  const c = s => String(s).replace(/\n/g, "：");
  switch(f.type){
    case "flow": return (f.items || []).map(c).join(" → ");
    case "cycle": return (f.items || []).map(c).join(" → ") + " → （最初に戻ってくり返す）";
    case "layers": return "上から順に重なっている：" + (f.items || []).map((x, i) => i === f.hl ? `［${c(x)}］← ここ` : `［${c(x)}］`).join(" ／ ");
    case "rows": return (f.items || []).map(r => Array.isArray(r) ? `${c(r[0])}＝${c(r[1])}` : c(r)).join("、");
    case "vs": return `左：${(f.a || []).map(c).join(" → ")}　｜　右：${(f.b || []).map(c).join(" → ")}`;
    case "formula": return `${f.main}${f.sub ? `（${f.sub}）` : ""}`;
    case "tree": return `${c(f.root)} から枝分かれ：` + (f.items || []).map(c).join(" ／ ");
    case "grid": return "4つのマス：" + (f.items || []).map(c).join(" ／ ");
    default: return Array.isArray(f.items) ? f.items.map(x => Array.isArray(x) ? x.map(c).join("＝") : c(x)).join(" → ") : "";
  }
};

/* ---------- 英語・略語の読み ---------- */
const acrLine = (a, full) => {
  if(!window.ACR_EXPLAIN) return H(full || "");
  const x = window.ACR_EXPLAIN(a, full);
  const parts = x.words.filter(w => !w[3] || w[2]).map(([w, r, m, stop]) => stop ? `<span class="qg-w qg-stop">${H(w)}${m ? `<small>${H(m)}</small>` : ""}</span>` : `<span class="qg-w"><span class="qg-en"><b>${H(w[0])}</b>${H(w.slice(1))}</span>${r ? `<i>${H(r)}</i>` : ""}${m ? `<small>${H(m)}</small>` : ""}</span>`);
  return `<span class="qg-words">${parts.join('<span class="qg-plus">＋</span>')}</span>`;
};
const enRead = s => {
  const L = window.ACR_LOOK || (() => null);
  const ws = String(s).match(/[A-Za-z][A-Za-z'-]*/g) || [];
  const r = ws.map(w => (L(w) || [""])[0]);
  return r.every(Boolean) ? r.join("・") : "";
};
const say = a => window.ACR_SAY ? window.ACR_SAY(a) : "";
const yomiOf = n => {
  const Y = window.YOMI_Y || {};
  const ks = Object.keys(Y).filter(k => n.includes(k)).sort((a, b) => b.length - a.length);
  const used = []; ks.forEach(k => { if(!used.some(u => u.includes(k))) used.push(k); });
  return used.map(k => `${k}＝${Y[k]}`).join("、");
};

/* ---------- 単語の解説表 ---------- */
const table = (q, main) => {
  const text = [q.q, ...q.opts].map(plain).join(" 　 ");
  let rows = scan(text);
  if(main && !rows.some(r => r.t === main)) rows.unshift({k:main.t, t:main});
  rows = rows.slice(0, 10);
  if(!rows.length){
    const s = subject(q);
    if(s.mz) rows.push({k:s.mz[1], mw2:[s.mz[1], s.mz[2][0][0]]});
    else rows.push({k:plain(q.opts[q.a]), mw2:[plain(q.opts[q.a]).slice(0, 30), first(plain(q.exp || "")) || "この問題の答え"]});
  }
  const tr = rows.map(r => {
    if(r.mw2) return `<tr><th scope="row">${H(r.mw2[0])}</th><td>${H(r.mw2[1])}</td></tr>`;
    if(r.mw) return `<tr><th scope="row">${H(r.k)}<div class="qg-read">${H(MATHW[r.k][0])}</div></th><td>${H(MATHW[r.k][1])}</td></tr>`;
    const t = r.t, a = t ? acrOfTerm(t) : [r.a, glossOf(r.a)?.[0] || ""];
    const nm = t ? t.t : r.a;
    let read = "", mean = "";
    if(a && a[0]){ read = `${H(a[0])}＝${H(say(a[0]))}`; mean = `${H(t ? first(t.d) : glossOf(a[0])?.[1] || "")}<div class="qg-small">${acrLine(a[0], a[1])}</div>`; }
    else {
      const y = yomiOf(nm), en = t && t.y && /^[A-Za-z]/.test(t.y) ? t.y : "";
      read = [y && H(y), en && `${H(en)}${enRead(en) ? `（${H(enRead(en))}）` : ""}`].filter(Boolean).join("<br>");
      mean = H(t ? first(t.d) : "");
    }
    return `<tr><th scope="row">${H(nm)}${read ? `<div class="qg-read">${read}</div>` : ""}</th><td>${mean}</td></tr>`;
  }).join("");
  return `<div class="qg-tblwrap" data-noyomi><table class="qg-tbl"><caption>この問題に出てきた単語</caption><thead><tr><th>単語・読み</th><th>意味（英語は単語ごとの意味）</th></tr></thead><tbody>${tr}</tbody></table></div>`;
};

/* ---------- 解説カードの中身 ---------- */
const build = (q, ok, chosen) => {
  const s = subject(q), O = G("ORIGINS") || {}, U = G("TERM_USAGE") || {};
  const I = index();
  let one = "", ex = "", why = "", fig = "", miss = [], point = [], head = "";
  const wrong = chosen != null && chosen !== q.a ? plain(q.opts[chosen]) : "";
  if(s.mz){
    const [id, title, rules, where, sample] = s.mz;
    head = title;
    one = `${title}：${rules[0][0]}${rules[0][1] ? `（例：${rules[0][1]}）` : ""}`;
    ex = sample ? `例題「${sample.q}」→ ${sample.steps.map((x, i) => `${"①②③④⑤"[i] || ""}${x}`).join(" → ")} → 答え：${sample.a}` : rules[1] ? `${rules[1][0]}（${rules[1][1]}）` : "";
    why = `基本情報では、${String(where).replace(/。$/, "")} などで使います。計算問題は毎回出るので、確実に取りたい得点源です。`;
    if(q.steps && q.steps.length) fig = q.steps.map((x, i) => `${"①②③④⑤⑥⑦⑧"[i] || (i + 1) + "."} ${x}`).join(" → ");
    if(MZMISS[id]) miss.push(MZMISS[id]);
    rules.slice(1, 3).forEach(r => point.push(`${r[0]}（${r[1]}）`));
  } else {
    const t = s.t || (s.acr ? termOf(s.acr) : null);
    const g = s.grp || (t ? I.grp.get(t.t)?.g || I.grp.get(strip(t.t))?.g : null);
    const okey = t && O[t.t] ? t.t : s.org && O[s.org] ? s.org : g && O[g.label] ? g.label : t && window.WHY_GROUP_OF ? window.WHY_GROUP_OF(t.t)?.key : null;
    const o = okey ? O[okey] : null;
    if(t){
      head = t.t;
      const a = acrOfTerm(t);
      one = `${t.t}${a ? `（${a[0]}＝${say(a[0])}）` : ""}：${first(t.d)}`;
      const u = U[t.t] || U[strip(t.t)];
      if(u) ex = `（${u.scene}）${u.example}`;
      fig = figText(t.fig);
      if(t.k && !/まぎらわしい仲間/.test(t.k)) point.push(t.k);
    } else if(s.acr){
      head = s.acr; const gl = I.GL[s.acr];
      one = `${s.acr}（${say(s.acr)}）＝${gl[0]}：${gl[1]}`;
    } else if(s.grp){
      head = s.grp.label;
      one = `「${s.grp.label}」の仲間：${s.grp.items.map(([n]) => n).join("・")}`;
      fig = s.grp.items.slice(0, 5).map(([n, d]) => `${n}＝${d}`).join(" ／ ");
    }
    if(s.grp && q.kind === "mate" && t){ one = `${t.t}は「${s.grp.label}」の仲間：${first(t.d)}`; }
    if(!one && s.org && O[s.org]){ head = s.org; one = `${s.org}：${O[s.org].s}`; }
    if(o){
      why = `困りごと：${o.p}　→ 解決：${o.s}　「何を解決するための技術か」が分かると、名前を忘れても選択肢から選べます。`;
      if(!ex && o.r && o.r.length && g) ex = "";
      if(o.w) point.push(`注意点（弱点）：${o.w}`);
    }
    if(!ex && g){ const it = g.items.find(([n]) => t && (n === t.t || strip(n) === strip(t.t))); const sib = g.items.find(([n]) => !t || (n !== t.t && strip(n) !== strip(t.t))); if(it && sib) ex = `「${g.label}」の仲間と比べると分かりやすい。問題文で「${it[1]}」と説明されていたら${it[0]}、「${sib[1]}」なら${sib[0]}です。`; }
    if(!ex && !q.kind && q.q.length > 40) ex = `この問題文の場面そのものが具体例です：${plain(q.q).replace(/【[^】]*】/, "").slice(0, 90)}${plain(q.q).length > 90 ? "…" : ""}`;
    if(!ex && q.kind === "order"){ const r = plain(q.opts[q.a]); ex = `正しい流れ：${r}`; fig ||= r.split(/\s*→\s*/).map((x, i) => `${"①②③④⑤⑥⑦⑧⑨"[i] || ""}${x}`).join(" → "); }
    if(!ex && q.kind === "odd" && s.grp){ const r = plain(q.opts[q.a]), rt = termOf(r), rg = I.grp.get(r)?.g || I.grp.get(strip(r))?.g; ex = `${r}${rt ? `（${first(rt.d).replace(/。$/, "")}）` : ""}は${rg ? `「${rg.label}」` : "別のグループ"}の用語。「${s.grp.label}」の${s.grp.items.slice(0, 2).map(([n, d]) => `${n}（${d}）`).join("や")}とは役割が違います。`; }
    if(!ex && t){ const d2 = String(t.d || "").trim().slice(first(t.d).length).trim(); if(d2) ex = `具体的には：${first(d2)}`; }
    const qm = qmoreOf(q);
    if(!ex && t && !q.kind && q.q.length <= 40){ ex = `この問題では「${plain(q.q)}」と問われ、答えは「${t.t}」です。`; }
    if(!ex && t){ const bq = exQ(t); if(bq && bq.q !== q.q) ex = `本番ではこんな形で出ます：「${plain(bq.q).slice(0, 80)}${plain(bq.q).length > 80 ? "…" : ""}」→ 答え：${t.t}`; }
    if(!ex && qm){ const l = qm.find(x => /例|たとえば|なら|とき/.test(x) && !/^[💡⚠]/.test(x)) || qm[1] || qm[0]; if(l) ex = l.replace(/^[①-⑳]\s*/, ""); }
    if(!ex && t && t.fig) ex = `図にすると：${figText(t.fig)}`;
    if(!ex && t) ex = `問題文に「${first(t.d).replace(/。$/, "")}」のような説明が出たら、答えは「${t.t}」です。${t.k && !/まぎらわしい仲間/.test(t.k) ? `覚え方は「${t.k.replace(/。$/, "")}」。` : ""}`;
    if(!ex && s.acr){ ex = `${s.acr} は ${I.GL[s.acr][0]} の頭文字。単語の意味をつなげると「${I.GL[s.acr][1]}」になります。`; }
    if(!why) why = SECWHY[q.sec] || SECWHY[t && SEC_OF_C[t.c]] || "基本情報の科目Aで出題される知識です。用語の意味と使う場面をセットで覚えると、文章が長い問題でも答えを選べます。";
    if(!fig && o) fig = `困りごと（${o.p.replace(/。$/, "").slice(0, 40)}${o.p.length > 41 ? "…" : ""}）→ 解決のアイデア（${(t ? t.t : okey)}）→ 残る弱点（${String(o.w || "").replace(/。$/, "").slice(0, 30)}${String(o.w || "").length > 31 ? "…" : ""}）`;
    if(!fig && g){ const tN = t ? t.t : ""; fig = `［${g.label}］の仲間：` + g.items.slice(0, 6).map(([n]) => n === tN || strip(n) === strip(tN) ? `【${n}】← これ` : n).join(" ／ "); }
    if(!fig && qm){ const st = qm.filter(x => /^[①-⑳]/.test(x)); if(st.length >= 2) fig = st.slice(0, 4).join(" → "); }
    if(!fig){ const a = t ? acrOfTerm(t) : s.acr ? [s.acr, I.GL[s.acr][0]] : null; if(a && window.ACR_EXPLAIN){ const w = window.ACR_EXPLAIN(a[0], a[1]).words.filter(x => !x[3]); if(w.length) fig = w.map(([x, , m]) => `${x[0]}＝${x}${m ? `（${m}）` : ""}`).join(" ＋ ") + ` → ${a[0]}`; } }
    if(!fig && qm && qm.length >= 2) fig = qm.filter(x => !/^[💡⚠]/.test(x)).slice(0, 3).map((x, i) => `${"①②③"[i]}${x.replace(/^[①-⑳]\s*/, "").slice(0, 45)}`).join(" → ");
    if(!fig && t) fig = `［${t.t}］→ どんなもの？：${first(t.d).replace(/。$/, "").slice(0, 50)}${t.k && !/まぎらわしい仲間/.test(t.k) ? ` → 覚え方：${t.k.replace(/。$/, "").slice(0, 40)}` : ""}`;
    if(!fig && !q.kind) fig = `問題文の条件 → ${String(first(plain(q.exp || ""))).replace(/。$/, "").slice(0, 60)} → 答え「${plain(q.opts[q.a])}」`;
    if(!fig && s.acr) fig = `${s.acr}（${say(s.acr)}）→ ${I.GL[s.acr][0]} → 意味：${I.GL[s.acr][1]}`;
    if(!fig || !ex){ const r = plain(q.opts[q.a]); fig ||= `4つの選択肢 → 仲間に入るもの3つ ／ 入らないもの1つ（${r}）`; ex ||= `「${r}」だけが、ほかの3つと違う分野の言葉です。${first(plain(q.exp || ""))}`; }
    if(!ex && !q.kind) ex = `この問題では、${plain(q.q).replace(/[？?]$/, "").slice(0, 70)}…という場面で「${plain(q.opts[q.a])}」が答えになります。`;
    if(g){
      const tN = t ? t.t : "";
      const sibs = g.items.filter(([n]) => n !== tN && strip(n) !== strip(tN)).slice(0, 2);
      if(t && sibs.length) miss.push(`「${tN}」を「${sibs.map(x => x[0]).join("」や「")}」と取り違える。${sibs.map(([n, d]) => `${n}は${d}`).join("。")}。`);
    }
    if(wrong){
      const wt = termOf(wrong), wd = q.why?.[wrong] || (wt ? first(wt.d) : "") || I.grp.get(wrong)?.d || "";
      if(wd) miss.unshift(wt || I.grp.get(wrong) ? `選んだ「${wrong}」は別物：${wd.replace(/。$/, "")}。` : `選んだ「${wrong.length > 30 ? wrong.slice(0, 30) + "…" : wrong}」が違う理由：${wd.replace(/。$/, "")}。`);
    }
  }
  if(!miss.length && !s.mz){
    const t = s.t || (s.acr ? termOf(s.acr) : null);
    const sim = t && !t.pseudo ? (G("TERMS") || []).find(x => x !== t && x.c === t.c && [...strip(t.t)].some((ch, i, a) => { if(i > a.length - 3) return false; const w = a[i] + a[i + 1] + a[i + 2]; return !/システ|ステム|ネット|ワーク|データ|管理|分析|マネジ|ネジメ|ジメン|メント/.test(w) && strip(x.t).includes(w); })) : null;
    if(sim) miss.push(`名前が似ている「${sim.t}」と混同しやすい。${sim.t}は${first(sim.d).replace(/。$/, "")}。`);
    else if(t) miss.push(`名前だけで覚えて、何のためのものかを説明できない。「${t.t}＝${first(t.d).replace(/。$/, "").slice(0, 40)}」と一言で言えるようにする。`);
    else if(!q.kind){
      const dt = q.opts.map((o, i) => i === q.a ? null : termOf(plain(o))).find(Boolean);
      if(dt) miss.push(`選択肢の「${dt.t}」と取り違えやすい。${dt.t}は${first(dt.d).replace(/。$/, "")}。`);
      else if(/\d/.test(q.q)) miss.push("問題文の数字や単位（ビットとバイト、%など）を1つ読み落として、別の選択肢を選んでしまう。条件に線を引くつもりで読む。");
      else miss.push("選択肢の言葉だけを見て選び、問題文の条件（だれが・何を・いつ）と合っているかを確かめない。");
    }
  }
  if(NEG.test(q.q)) miss.push(`「${NEG.exec(q.q)[1]}もの」を聞かれているのに、当てはまる方を選んでしまう。問題文の最後の聞き方を先に確かめる。`);
  const imp = importance(q), dif = difficulty(q);
  point.unshift(`重要度${"★".repeat(imp)}（${IMPTXT[imp]}）・難易度「${DIFTXT[dif]}」${SECNAME[q.sec] ? `・分野：${SECNAME[q.sec]}` : ""}`);
  if(/^abbr|^full/.test(q.kind || "")) point.push("略語は「正式名称の単語」から意味を組み立てると、初めて見る略語でも推測できます。");
  if(q.kind === "tf") point.push("○×問題では、用語の名前と説明の組合せを入れ替えたひっかけがよく出ます。");
  if(q.kind === "rev" || q.kind === "cat" || q.kind === "odd") point.push("同じグループの用語は、違いを1つずつ言えるようにしておくと本番の4択で迷いません。");
  if(!one) one = first(plain(q.exp || ""));
  if(!one && !ex && !why) return "";
  const sec = (cls, lab, body) => body ? `<div class="qg-sec ${cls}"><b>${lab}</b><div>${body}</div></div>` : "";
  return `<details class="qg"${ok ? "" : " open"}><summary><span>3ステップ解説</span>${head ? `<small>${H(head)}</small>` : ""}</summary>
    ${sec("qg-1", "① 一言でいうと", H(one))}
    ${sec("qg-2", "② 具体例", H(ex))}
    ${sec("qg-3", "③ なぜ重要？", H(why))}
    ${sec("qg-fig", "図解のイメージ", H(fig))}
    ${sec("qg-miss", "よくある誤解", miss.length ? `<ul>${[...new Set(miss)].slice(0, 3).map(x => `<li>${H(x)}</li>`).join("")}</ul>` : "")}
    ${sec("qg-pt", "試験で問われやすいポイント", `<ul>${[...new Set(point)].slice(0, 4).map(x => `<li>${H(x)}</li>`).join("")}</ul>`)}
    ${table(q, s.t || (s.acr ? termOf(s.acr) : null))}
  </details>`;
};
window.QG_BUILD = build;
window.QG_MATH = {MZIMP, MZMISS, MATHW};
/* 用語ずかん・用語の説明窓：英語名に読みと単語ごとの意味を付ける */
window.QG_YREAD = y => {
  try{
    y = String(y || ""); if(!/[A-Za-z]/.test(y)) return "";
    const m = /^([A-Za-z][A-Za-z0-9\-\/&+]*)\s*[：:]\s*(.+)$/.exec(y);
    if(m) return `<span class="qg-yread">読み：${H(m[1])}＝${H(say(m[1]))}<br>${acrLine(m[1], m[2])}</span>`;
    if(isAcr(y.trim())) return `<span class="qg-yread">読み：${H(say(y.trim()))}</span>`;
    const r = enRead(y); if(!r) return "";
    return `<span class="qg-yread">読み：${H(r)}</span>`;
  }catch(e){ return ""; }
};
window.QG_SUBJECT = subject;

/* ---------- quiz() に組み込む ---------- */
const findQ = qHTML => index().byQ.get(plain(qHTML)) || null;
const baseQuiz = quiz;
quiz = function(qHTML, opts, ans, onAnswer, expHTML, prev){
  const q0 = findQ(qHTML);
  const q = q0 || {q:plain(qHTML), opts:opts.map(plain), a:ans, exp:plain(expHTML || ""), sec:""};
  const box = baseQuiz(qHTML, opts, ans, (ok, i) => {
    const extra = onAnswer ? onAnswer(ok, i) || "" : "";
    let g = ""; try{ g = build(q, ok, i); }catch(e){ console.warn("qguide", e); }
    return extra + g;
  }, expHTML, prev);
  try{
    const imp = importance(q), dif = difficulty(q);
    const p = box && box.querySelector && box.querySelector(".q");
    if(p && !box.querySelector(".qg-badges")){
      const d = document.createElement("div");
      d.className = "qg-badges"; d.dataset.noyomi = "";
      d.innerHTML = `<span class="qg-b">重要度 ${stars(imp)}<small>${IMPTXT[imp]}</small></span><span class="qg-b qg-d${dif}">難易度 <b>${DIFTXT[dif]}</b></span>`;
      p.before(d);
    }
  }catch(e){}
  return box;
};

/* ---------- 問題演習：重要度・難易度でしぼる ---------- */
if(typeof practicePool === "function"){
  const basePool = practicePool;
  practicePool = function(...a){
    const pool = basePool.apply(this, a);
    try{
      const f = (S.ui ||= {}).qgf || "";
      if(!f || !Array.isArray(pool)) return pool;
      const out = pool.filter(x => { const q = typeof x === "number" ? QBANK[x] : x; if(!q || !q.opts) return true; return f === "imp3" ? importance(q) === 3 : f === "d1" ? difficulty(q) === 1 : f === "d3" ? difficulty(q) === 3 : true; });
      return out.length ? out : pool;
    }catch(e){ return pool; }
  };
}
if(typeof ROUTES !== "undefined" && ROUTES.practice){
  const base = ROUTES.practice;
  ROUTES.practice = function(...a){
    const r = base.apply(this, a);
    try{
      const app = document.getElementById("app");
      if(app && !app.querySelector(".qg-filter")){
        const cur = (S.ui ||= {}).qgf || "";
        const box = document.createElement("div");
        box.className = "qg-filter";
        const L = [["", "すべて"], ["imp3", "重要度★★★だけ"], ["d1", "やさしい問題だけ"], ["d3", "むずかしい問題だけ"]];
        box.innerHTML = `<span class="small muted">重要度・難易度でしぼる</span><div class="ex-chips">${L.map(([k, l]) => `<button type="button" class="chipbtn" data-qgf="${k}" aria-pressed="${cur === k}">${l}</button>`).join("")}</div>`;
        const anchor = app.querySelector(".pagehead");
        if(anchor) anchor.after(box); else app.prepend(box);
        box.addEventListener("click", ev => {
          const b = ev.target.closest("[data-qgf]"); if(!b) return;
          S.ui.qgf = b.dataset.qgf; if(typeof save === "function") save();
          ROUTES.practice(...a);
        });
      }
    }catch(e){}
    return r;
  };
}

/* 最初に開いた画面にも英語名の読みを付ける（この部品より先に描かれた分） */
const fillY = () => { try{ document.querySelectorAll(".ty").forEach(p => { if(p.querySelector(".qg-yread")) return; p.insertAdjacentHTML("beforeend", window.QG_YREAD(p.textContent)); }); }catch(e){} };
setTimeout(fillY, 0); window.addEventListener("load", () => setTimeout(fillY, 50));

/* ---------- 見た目 ---------- */
const css = document.createElement("style");
css.textContent = `
.qg-badges{display:flex;flex-wrap:wrap;gap:6px;font-size:12px;margin-bottom:-4px}
.qg-b{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:var(--soft,#f1f3f7);color:var(--ink,#222)}
.qg-b small{opacity:.7}
.qg-st{color:#e0a100;letter-spacing:1px}.qg-st .off{color:#ccc}
.qg-d1 b{color:#1a8a4a}.qg-d2 b{color:#a06a00}.qg-d3 b{color:#c0392b}
details.qg{margin-top:10px;border:1px solid var(--line,#dde2ea);border-radius:12px;padding:6px 10px;background:var(--card,#fff);text-align:left}
details.qg summary{cursor:pointer;font-weight:700;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;padding:4px 0}
details.qg summary small{font-weight:400;opacity:.7}
.qg-sec{display:grid;gap:2px;margin:8px 0;padding-left:8px;border-left:4px solid #c9d3e6}
.qg-sec>b{font-size:13px}
.qg-1{border-color:#3b82f6}.qg-2{border-color:#10b981}.qg-3{border-color:#f59e0b}.qg-fig{border-color:#8b5cf6}.qg-miss{border-color:#ef4444}.qg-pt{border-color:#64748b}
.qg-sec ul{margin:2px 0 0;padding-left:1.2em}
.qg-tblwrap{overflow-x:auto;margin-top:8px}
.qg-tbl{border-collapse:collapse;width:100%;font-size:12.5px}
.qg-tbl caption{text-align:left;font-weight:700;padding:4px 0}
.qg-tbl th,.qg-tbl td{border:1px solid var(--line,#dde2ea);padding:4px 6px;vertical-align:top}
.qg-tbl thead th{background:var(--soft,#f1f3f7)}
.qg-tbl th[scope=row]{width:34%;text-align:left;word-break:break-word}
.qg-read{font-weight:400;font-size:11px;opacity:.8;margin-top:2px}
.qg-small{margin-top:3px}
.qg-words{display:inline-flex;flex-wrap:wrap;gap:2px 2px;align-items:center}
.qg-en{white-space:nowrap}
.qg-w{display:inline-flex;flex-direction:column;padding:1px 5px;border-radius:6px;background:var(--soft,#f1f3f7);line-height:1.25}
.qg-w b{color:#2563eb}.qg-w i{font-style:normal;font-size:10.5px;opacity:.75}.qg-w small{font-size:10.5px}
.qg-stop{opacity:.6}
.qg-plus{opacity:.5;font-size:11px}
.qg-filter{margin:8px 0}
.qg-yread{display:block;font-size:11.5px;margin-top:4px;color:var(--ink,#333);opacity:.9}
`;
document.head.appendChild(css);
})();
