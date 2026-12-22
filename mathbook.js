/* 数学ずかん（項目別）：数学ずかんの各項目を、1項目＝1ページにして置く
   ・#mathbook：分類ごとの項目一覧（重要度・問題数・正解した数つき）
   ・#mathbook-◯◯：その項目だけのページ（一言 → 具体例 → なぜ重要 → 図 → きまり → 例題 → よくある誤解 → 試験のポイント → 言葉の表 → 練習問題）
   これまでの「数学ずかん」（全項目を1ページで開閉するもの）もそのまま残す。 */
(() => {
if(typeof ROUTES === "undefined") return;
const MZ = () => window.MATH_MZ || [];
const FIGS = () => window.MATH_FIGS || {};
const QM = () => window.QG_MATH || {MZIMP:{}, MZMISS:{}, MATHW:{}};
const H = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const GROUPS = [
  ["num", "数と式", "指数・対数・数列・関数・割合・方程式など、計算の土台", ["pow", "log", "seq", "func", "recur", "mod", "ratio", "unit", "eq", "lp", "matrix"]],
  ["bits", "コンピュータの中の数", "2進数・16進数・負の数・小数の表し方と誤りの見つけ方", ["radix", "comp", "base", "float", "info", "parity"]],
  ["stat", "場合の数・確率・統計", "何通りあるか、どれくらい起きるか、データのばらつき", ["comb", "prob", "expect", "venn", "stat", "normal", "corr"]],
  ["algo", "論理・アルゴリズム", "真理値表・逆ポーランド記法・計算量・グラフと木", ["logic", "rpn", "order", "graphth"]],
  ["biz", "仕事で使う計算", "稼働率・待ち行列・投資の判断・需要予測", ["rel", "queue", "invest", "forecast"]]
];
const groupOf = id => GROUPS.find(g => g[3].includes(id)) || ["etc", "そのほか", "", []];
const ordered = () => { const all = MZ(), out = []; GROUPS.forEach(g => g[3].forEach(id => { const m = all.find(x => x[0] === id); if(m) out.push(m); })); all.forEach(m => { if(!out.includes(m)) out.push(m); }); return out; };
const drills = id => (window.MATH_DRILL || []).filter(q => q.mz === id);
const stat = id => { const L = (typeof S !== "undefined" && S.log) || {}; const qs = drills(id); let tried = 0, ok = 0; qs.forEach(q => { const r = L[q.id]; if(r && r.n){ tried++; if(r.last) ok++; } }); return {n:qs.length, tried, ok}; };
const stars = n => `<span class="qg-st">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
const impOf = id => QM().MZIMP[id] || 2;
const IMPTXT = ["", "出ることがある", "ときどき出る", "よく出る"];
const short = t => String(t).replace(/（.*）/, "");

const EXAMKW = {"pow": "2の\\d+乗|\\d+ビットで表せる|何種類|色を区別|IPアドレス.*(台|個)|ホスト(部|数)|台のホスト|接続できる(台|ホスト)", "log": "2分探索|二分探索|比較回数|log", "info": "何ビット|ビット数|ビットで表|ビット必要|情報量", "seq": "ずつ増え|毎月 ?[0-9]+倍|毎日 ?[0-9]+Mバイトずつ|1件ずつ多く|等差|等比|総和|数列|第[0-9]+項", "func": "f\\(|関数.*(値|戻り値|返す)", "recur": "再帰|漸化|階乗|f\\(n", "mod": "余り|mod|切り上げ|切り捨て|セクタ|ブロック単位|何台必要|チェックディジット|割り切れ|ハッシュ値.*(番地|位置|格納)", "ratio": "[0-9]+ ?[%％]|割合|増加率|利益率|値上げ|割引|何割|比率", "comb": "何通り|順列|並べ方|選び方", "graphth": "2分木|二分木|頂点|節点|節の|深さ優先|幅優先|木の高さ|葉の数|部分木", "matrix": "(?<!待ち)行列", "prob": "確率|サイコロ|くじ|コイン", "rel": "稼働率|MTBF|MTTR|故障率|可用性 ?[0-9]", "parity": "パリティ|ハミング|誤り検出|誤り訂正|チェックディジット|CRC", "expect": "期待値|実効アクセス時間|ヒット率|平均アクセス時間", "invest": "回収期間|ROI|現在価値|割引率|減価償却|NPV|投資利益", "queue": "待ち行列|待ち時間|利用率|M/M/1|平均応答", "venn": "集合|ベン図|和集合|積集合|両方とも|両方を持つ|両方から", "stat": "平均値|中央値|の分散|分散は|標準偏差|最頻値|平均点", "normal": "正規分布|偏差値|標準偏差", "corr": "相関|散布図|回帰直線|回帰分析", "forecast": "平滑化係数|移動平均|指数平滑|需要予測|予測値|加重平均", "eq": "損益分岐|方程式|変動費|固定費|連立|不等式", "lp": "線形計画|利益を最大|最大にする|材料A", "logic": "論理積|論理和|否定|(?<![A-Za-z])(AND|OR|NOT|XOR|NAND|NOR)(?![A-Za-z])|真理値|ド・モルガン|論理式|論理回路|排他的", "rpn": "逆ポーランド|後置|前置記法|スタックに", "unit": "ビット/秒|bps|伝送|転送時間|ミリ秒|マイクロ秒|ナノ秒|MIPS|クロック|[KMGT]バイト|バイト/秒", "order": "計算量|オーダ|O\\(", "base": "無限小数|有限小数|2進数の小数|小数を|誤差|丸め|けた落ち|情報落ち|0\\.[0-9]+ を", "float": "正規化|IEEE 754|浮動小数点|仮数|指数部", "comp": "補数|負の数|シフト|オーバフロー|符号ビット", "radix": "2進|16進|8進|基数|10進数"};
/* 数学ずかんの項目に、本番形式の問題が少ないものを補う（学習用に作成したオリジナル問題） */
const ADDQ = [
 ["basic","あるサービスの利用者数は毎月 2倍になっている。1か月目が50人のとき、5か月目の利用者数は何人か。",["800人","1,600人","400人","250人"],"毎月2倍＝等比数列（公比2）。5か月目は 50 × 2⁴ ＝ 800人。2⁵をかけると1か月多く数えてしまう。"],
 ["basic","ログファイルの大きさは、1日目が10Mバイトで、その後は毎日 5Mバイトずつ増える。10日目の大きさは何Mバイトか。",["55Mバイト","60Mバイト","50Mバイト","65Mバイト"],"毎日同じだけ増える＝等差数列（公差5）。10日目は 10 ＋ (10 − 1) × 5 ＝ 55Mバイト。増えるのは9回分。"],
 ["basic","1日目に1件、2日目に2件と、毎日1件ずつ多く処理する。10日間で処理する件数の合計は何件か。",["55件","50件","100件","45件"],"1＋2＋…＋10 ＝ 10 × (1 ＋ 10) ÷ 2 ＝ 55件（等差数列の和）。"],
 ["basic","社員200人のうち、資格Aを持つ人が80人、資格Bを持つ人が60人、両方を持つ人が30人いる。どちらの資格も持たない人は何人か。",["90人","60人","120人","30人"],"少なくとも一方を持つ人＝80 ＋ 60 − 30 ＝ 110人（重なりを1回引く）。持たない人は 200 − 110 ＝ 90人。"],
 ["basic","アンケートに、PCから回答した人が120人、スマートフォンから回答した人が150人、両方から回答した人が40人いた。回答した人は全部で何人か。",["230人","270人","190人","310人"],"和集合の人数＝120 ＋ 150 − 40 ＝ 230人。両方の人を2回数えないように重なりを引く。"],
 ["basic","集合 A ＝ {1, 2, 3, 4}、B ＝ {3, 4, 5} のとき、A ∩ B（積集合）はどれか。",["{3, 4}","{1, 2, 3, 4, 5}","{1, 2}","{5}"],"∩（積集合）は両方に入っているもの。3と4だけが両方にある。{1,2,3,4,5}は ∪（和集合）。"],
 ["st","ある商品の販売数は、1月120個、2月150個、3月180個だった。直近3か月の移動平均で4月の販売数を予測すると何個か。",["150個","180個","210個","120個"],"移動平均＝直近3か月の平均：(120 ＋ 150 ＋ 180) ÷ 3 ＝ 150個。増えている傾向をそのまま伸ばした210個とは違う。"],
 ["st","指数平滑法で、前回の予測値が100、前回の実績値が120、平滑化係数が0.3のとき、今回の予測値はいくつか。",["106","114","120","94"],"今回の予測＝前回の予測 ＋ 係数 ×（実績 − 予測）＝ 100 ＋ 0.3 × 20 ＝ 106。係数を予測側にかけると114になる。"],
 ["st","3か月前100個（重み1）、2か月前100個（重み2）、先月130個（重み3）の販売実績から、加重平均で次の月を予測すると何個か。",["115個","110個","130個","105個"],"(100×1 ＋ 100×2 ＋ 130×3) ÷ (1＋2＋3) ＝ 690 ÷ 6 ＝ 115個。重みの合計で割るのを忘れないこと。"],
 ["basic","行列 A ＝ (1 2 / 3 4)、B ＝ (2 0 / 1 3) の積 AB の1行1列目の値はいくつか（( ) の中は「1行目 / 2行目」）。",["4","2","7","6"],"AB の1行1列目＝Aの1行目 (1, 2) と Bの1列目 (2, 1) をかけて足す：1×2 ＋ 2×1 ＝ 4。同じ位置どうしのかけ算（1×2＝2）ではない。"],
 ["basic","頂点A・B・Cの有向グラフに、A→B、B→C、C→A の3本の辺だけがある。辺があれば1、なければ0とする3行3列の隣接行列で、1の個数はいくつか。",["3","6","9","2"],"隣接行列は「行の頂点から列の頂点へ辺があるか」を表す。辺は3本なので1も3個。向きのない辺なら両方向で6個になる。"],
 ["basic","32ビットの浮動小数点数（IEEE 754の単精度）の各部分のビット数として、正しいものはどれか。",["符号1・指数部8・仮数部23","符号1・指数部11・仮数部52","符号1・指数部23・仮数部8","符号8・指数部1・仮数部23"],"単精度（32ビット）は符号1＋指数部8＋仮数部23。11と52は倍精度（64ビット）の内訳。"],
 ["basic","8ビットで表せる値は何種類か。",["256種類","255種類","128種類","512種類"],"nビットで表せる種類は 2ⁿ。2⁸ ＝ 256種類（0〜255）。最大値の255と、種類の数256を取り違えないこと。"],
 ["nw","IPアドレス 192.168.1.0/28 のネットワークで、ホストに割り当てられるアドレスは最大何個か。",["14個","16個","30個","12個"],"ホスト部は 32 − 28 ＝ 4ビット → 2⁴ ＝ 16通り。全部0（ネットワーク自身）と全部1（ブロードキャスト）を除いて 16 − 2 ＝ 14個。"],
 ["basic","ある処理は、データが1件のとき5秒かかり、データが1件増えるごとに3秒ずつ増える。20件のときは何秒か。",["62秒","65秒","60秒","57秒"],"同じだけ増える＝等差数列。初項5、公差3の第20項＝ 5 ＋ (20 − 1) × 3 ＝ 62秒。増えるのは19回分で、20回分ではない。"],
 ["basic","初項3、公比2の等比数列の第6項はいくつか。",["96","192","48","13"],"第n項＝初項 × 公比ⁿ⁻¹。3 × 2⁵ ＝ 3 × 32 ＝ 96。2⁶をかけると1つ先の第7項（192）になる。"],
 ["basic","関数 f(x) ＝ x² − 3x のとき、f(5) − f(2) の値はいくつか。",["12","8","−12","2"],"f(5) ＝ 25 − 15 ＝ 10、f(2) ＝ 4 − 6 ＝ −2。10 −（−2）＝ 12。マイナスを引くと足し算になる。"],
 ["basic","f(n) ＝ f(n − 1) ＋ f(n − 2)、f(1) ＝ 1、f(2) ＝ 1 と定義するとき、f(6) はいくつか。",["8","13","5","6"],"前の2つを足していく漸化式：f(3)＝2、f(4)＝3、f(5)＝5、f(6)＝8。1つずつ順に書き出すと間違えにくい。"],
 ["basic","再帰関数 sum(n) は、n ＝ 0 なら 0 を返し、それ以外は n ＋ sum(n − 1) を返す。sum(4) の値はいくつか。",["10","4","24","9"],"sum(4) ＝ 4 ＋ sum(3) ＝ 4 ＋ 3 ＋ sum(2) … ＝ 4 ＋ 3 ＋ 2 ＋ 1 ＋ 0 ＝ 10。24 は 4 の階乗（かけ算）と取り違えた値。"],
 ["basic","再帰関数 fact(n) ＝ n × fact(n − 1)、fact(1) ＝ 1 で fact(5) を求める。fact は最初の呼出しも含めて全部で何回呼び出されるか。",["5回","4回","6回","120回"],"fact(5) → fact(4) → fact(3) → fact(2) → fact(1) の5回。fact(1) で止まる（再帰の終わり）。120 は計算結果の 5! の値。"],
 ["basic","漸化式 a(n) ＝ 2 × a(n − 1) ＋ 1、a(1) ＝ 1 のとき、a(4) はいくつか。",["15","7","31","8"],"a(2) ＝ 2×1＋1 ＝ 3、a(3) ＝ 2×3＋1 ＝ 7、a(4) ＝ 2×7＋1 ＝ 15。"],
 ["basic","4ビットのビット列のうち、1がちょうど2個含まれるものは何通りか。",["6通り","4通り","8通り","16通り"],"4か所から1を置く2か所を選ぶ組合せ：₄C₂ ＝ 4×3 ÷ (2×1) ＝ 6通り。16 は4ビットのすべての並び（2⁴）。"],
 ["st","8チームの総当たり戦（どの2チームも1回ずつ対戦）では、全部で何試合あるか（2チームの組合せは何通りか）。",["28試合","56試合","16試合","64試合"],"2チームの組合せ：₈C₂ ＝ 8×7 ÷ 2 ＝ 28。順番を区別すると56（順列）になるが、AとBの試合とBとAの試合は同じ。"],
 ["basic","行列 (2 1 / 0 3) と (1 0 / 4 2) の積の2行1列目の値はいくつか（( ) の中は「1行目 / 2行目」）。",["12","0","6","3"],"2行1列目＝左の行列の2行目 (0, 3) と右の行列の1列目 (1, 4) をかけて足す：0×1 ＋ 3×4 ＝ 12。"],
 ["basic","3行2列の行列と2行4列の行列の積は、何行何列の行列になるか。",["3行4列","2行2列","3行2列","4行3列"],"（a行b列）×（b行c列）＝ a行c列。間の数（2）がそろっているのでかけ算ができ、結果は 3行4列。"],
 ["basic","行列 (1 2 / 3 4) の各要素を2倍した行列について、すべての要素の合計はいくつか。",["20","10","40","24"],"数を行列にかけると、すべての要素がその数倍になる：(2 4 / 6 8)。合計は 2＋4＋6＋8 ＝ 20。"],
 ["basic","偶数パリティを使う。7ビットのデータ 1011001 に付けるパリティビットとして正しいものはどれか。",["0（1の個数が4で、すでに偶数）","1（1の個数を5にする）","0（1の個数が3なので）","1（0の個数が3なので）"],"1011001 の1は4個（偶数）。偶数パリティは全体の1の個数を偶数にするので、付け足すビットは0。"],
 ["basic","ビット列 10110 と 11100 のハミング距離はいくつか。",["2","3","1","5"],"同じ位置のビットを比べ、違う位置の数を数える：1/1 同じ、0/1 違う、1/1 同じ、1/0 違う、0/0 同じ → 2。"],
 ["basic","奇数パリティで送ったデータを受信すると、パリティビットを含めた1の個数が4個だった。正しい判断はどれか。",["誤りがある（1の個数が偶数になっている）","誤りはない","2ビットの誤りがあると分かる","誤りのある位置が分かる"],"奇数パリティなら1の個数は奇数のはず。4個（偶数）なので誤りがある。ただし何ビット目かは分からず、2ビット同時の誤りは見つけられない。"],
 ["basic","くじを1回引くと、確率0.1で1,000円、確率0.3で100円が当たり、それ以外は0円である。賞金の期待値は何円か。",["130円","1,100円","370円","110円"],"期待値＝（値×確率）の合計：1,000×0.1 ＋ 100×0.3 ＋ 0×0.6 ＝ 100 ＋ 30 ＝ 130円。"],
 ["st","1年後に110万円を受け取れる。割引率（年利）10%のとき、その現在価値はいくらか。",["100万円","99万円","121万円","110万円"],"現在価値＝将来の金額 ÷（1 ＋ 割引率）＝ 110 ÷ 1.1 ＝ 100万円。110×0.9 ＝ 99 とするのは誤り。"],
 ["st","投資額300万円のシステムで、毎年80万円の費用削減が見込める。回収期間は何年か（年の途中も小数で表す）。",["3.75年","4年","2.67年","3年"],"回収期間＝投資額 ÷ 毎年の効果 ＝ 300 ÷ 80 ＝ 3.75年。3年では240万円しか戻らない。"],
 ["mgmt","1分間に平均3人が到着し、窓口は1人を平均15秒で処理する。窓口の利用率はいくつか。",["0.75","0.25","0.5","1.33"],"利用率＝到着率 × 平均サービス時間。単位を分にそろえる：3人/分 × 0.25分 ＝ 0.75。"],
 ["mgmt","M/M/1の待ち行列で、利用率が0.8、平均サービス時間が2分のとき、平均待ち時間（サービスを受ける前に並ぶ時間）は何分か。",["8分","10分","1.6分","2.5分"],"平均待ち時間＝ ρ ÷ (1 − ρ) × 平均サービス時間（ρ＝利用率） ＝ 0.8 ÷ 0.2 × 2 ＝ 8分。サービス時間も含めた平均応答時間なら 8 ＋ 2 ＝ 10分。"],
 ["basic","全体集合 U ＝ {1, 2, …, 10}、A ＝ {2, 4, 6, 8, 10}、B ＝ {3, 6, 9} のとき、A ∪ B の要素の個数はいくつか。",["7","8","1","3"],"A∪B（AとBの少なくとも一方に入るもの＝和集合）＝ {2, 3, 4, 6, 8, 9, 10}。5 ＋ 3 − 1 ＝ 7（6は両方に入っているので1回だけ数える）。"],
 ["basic","100人のうち、英語ができる人が70人、中国語ができる人が40人、どちらもできない人が10人いる。両方ともできる人は何人か。",["20人","10人","30人","0人"],"少なくとも一方ができる人＝100 − 10 ＝ 90人。70 ＋ 40 − 両方 ＝ 90 なので、両方 ＝ 20人。"],
 ["basic","平均点60点、標準偏差10点のテストで、80点の人の偏差値はいくつか。",["70","80","60","65"],"偏差値＝ 50 ＋ 10 ×（点数 − 平均）÷ 標準偏差 ＝ 50 ＋ 10 × 20 ÷ 10 ＝ 70。"],
 ["basic","正規分布で、平均 ±2標準偏差（2σ）の範囲に入るデータの割合はおよそ何％か。",["約95％","約68％","約99.7％","約50％"],"σ（シグマ）は標準偏差。±1σ に約68％、±2σ に約95％、±3σ に約99.7％が入る（68・95・99.7 と覚える）。"],
 ["st","2つのデータの相関係数が −0.9 だった。正しい説明はどれか。",["一方が増えると他方は減る、強い関係がある","関係はほとんどない","一方が増えると他方も増える、強い関係がある","一方の増加が、他方の減少の原因である"],"相関係数は −1〜1。−1に近いほど「一方が増えると他方が減る」強い関係。ただし相関は原因と結果（因果）までは示さない。"],
 ["st","回帰直線 y ＝ 2x ＋ 10 で、x ＝ 15 のときの y の予測値はいくつか。",["40","30","25","35"],"x に15を入れる：2 × 15 ＋ 10 ＝ 40。回帰直線は、散布図の点の傾向を1本の直線で表したもの。"],
 ["st","相関係数として取りうる値の範囲はどれか（1は完全な正の相関）。",["−1 以上 1 以下","0 以上 1 以下","−100 以上 100 以下","0 以上 100 以下"],"相関係数は −1（完全な負の相関）〜 0（相関なし）〜 1（完全な正の相関）の範囲の値。"],
 ["st","4月120個、5月90個、6月150個の販売実績がある。直近2か月の移動平均で7月を予測すると何個か。",["120個","150個","135個","90個"],"直近2か月（5月と6月）の平均：(90 ＋ 150) ÷ 2 ＝ 120個。3か月分（120）で割る場合とは対象の月が違う。"],
 ["st","指数平滑法で、平滑化係数を0.2から0.8に大きくすると、予測値はどうなるか。",["直近の実績の変化に、すばやく反応するようになる","過去の予測値を、より重く見るようになる","予測値が変化しなくなる","実績とは関係なく一定の値になる"],"予測＝前回予測 ＋ 係数 ×（実績 − 前回予測）。係数が大きいほど、実績との差を大きく取り込むので、直近の変化にすばやく反応する。"],
 ["st","製品Pは1個あたり利益4万円、Qは3万円。Pは機械を2時間、Qは1時間使い、機械は週に10時間まで使える。Qは週に6個までしか売れない。利益を最大にする週の生産量はどれか。",["P 2個・Q 6個（26万円）","P 5個・Q 0個（20万円）","P 0個・Q 6個（18万円）","P 3個・Q 4個（24万円）"],"条件は 2P ＋ Q ≦ 10、Q ≦ 6。条件の境目の交点を調べる：(P, Q) ＝ (5, 0) → 20万円、(2, 6) → 8 ＋ 18 ＝ 26万円、(0, 6) → 18万円。最大は26万円。"],
 ["st","2つの製品の生産量を変数とする線形計画法で、条件を満たす範囲が多角形になるとき、利益が最大になる点は一般にどこにあるか。",["多角形の頂点（条件の直線どうしの交点など）","多角形の中心","原点（0, 0）","多角形の辺の真ん中"],"利益の式は直線なので、最大（最小）は必ず範囲の端＝頂点で起きる。だから交点の値を順に比べればよい。"],
 ["basic","x ＋ y ≦ 8、x ≦ 5、x ≧ 0、y ≧ 0 の条件で、2x ＋ y を最大にする。最大値はいくつか。",["13","10","16","8"],"頂点を調べる：(0, 0)→0、(5, 0)→10、(5, 3)→13、(0, 8)→8。最大は x＝5、y＝3 のときの13。"],
 ["st","材料Aを製品1個につきXは3kg、Yは1kg使い、材料Aは12kgまで使える。利益はXが5万円、Yが2万円で、Yは8個までしか売れない。生産量は整数とするとき、最大の利益はいくらか。",["22万円","20万円","21万円","24万円"],"3X ＋ Y ≦ 12、Y ≦ 8。候補：X＝4・Y＝0 → 20万円、X＝2・Y＝6 → 22万円、X＝1・Y＝8 → 21万円、X＝3・Y＝3 → 21万円。最大は22万円。"],
 ["basic","逆ポーランド記法の式「3 4 ＋ 5 ×」の値はいくつか。",["35","23","60","27"],"左から読み、演算子が来たら直前の2つで計算：3 4 ＋ → 7、7 5 × → 35。中置記法では (3 ＋ 4) × 5。"],
 ["basic","中置記法の式 2 ＋ 3 × 4 を逆ポーランド記法で表したものはどれか。",["2 3 4 × ＋","2 3 ＋ 4 ×","＋ 2 × 3 4","2 3 × 4 ＋"],"かけ算が先なので 3 × 4 を先に「3 4 ×」とし、それに2を足す：2 3 4 × ＋。「2 3 ＋ 4 ×」は (2＋3)×4 になる。"],
 ["basic","逆ポーランド記法の式「8 2 − 3 ÷」の値はいくつか。",["2","−2","6","3"],"8 2 − → 8 − 2 ＝ 6（先に積んだ8から引く）。6 3 ÷ → 2。引き算・割り算は左右を逆にしないこと。"],
 ["basic","計算量が O(n²) のアルゴリズムで、データ量が3倍になると、処理時間はおよそ何倍になるか。",["9倍","3倍","6倍","27倍"],"O(n²) は n の2乗に比例：(3n)² ＝ 9n² で約9倍。O(n) なら3倍、O(n³) なら27倍。"],
 ["basic","計算量が O(log n) の処理で、データ量 n が 1,024（2¹⁰）から 1,048,576（2²⁰）に増えると、手間はおよそ何倍になるか。",["2倍","1,024倍","10倍","20倍"],"log₂n は 10 から 20 になるだけなので約2倍。データが1,024倍になっても手間は2倍で済むのが O(log n) の強み。"],
 ["basic","データ n 件を先頭から順に調べる線形探索の、計算量（オーダ）はどれか。",["O(n)","O(log n)","O(1)","O(n²)"],"最悪で n 件すべてを調べるので O(n)。整列済みデータの2分探索なら O(log n)。"],
 ["basic","10進数の小数のうち、2進数で誤差なく（有限小数で）表せるものはどれか。",["0.375","0.1","0.2","0.3"],"0.375 ＝ 1/4 ＋ 1/8 ＝ 0.011₂ と、2の累乗分の1の和で表せる。0.1・0.2・0.3 は2進数では無限に続く。"],
 ["basic","値がほぼ等しい2つの数の引き算で、有効数字のけたが大きく減ってしまう誤差を何というか。",["けた落ち","情報落ち","丸め誤差","打切り誤差"],"けた落ち：近い値どうしの引き算で有効けたが減る。情報落ち：大きさが大きく違う数の足し算で、小さい方が無視される。"],
 ["basic","64ビットの浮動小数点数（IEEE 754の倍精度）の指数部は何ビットか。",["11ビット","8ビット","52ビット","23ビット"],"倍精度（64ビット）は 符号1・指数部11・仮数部52。単精度（32ビット）は 符号1・指数部8・仮数部23。"],
 ["basic","浮動小数点数で、仮数部のビット数を23から52に増やすと、主に何が向上するか。",["精度（表せる有効けた数）","表せる数の範囲（最大値・最小値）","計算の速さ","符号の種類"],"仮数部は「数字の並び」を表すので、増やすと細かく（精度よく）表せる。表せる範囲を広げるのは指数部。"],
 ["basic","2進数 0.000101 を 1.01 × 2ⁿ の形（正規化）で表すとき、n はいくつか。",["−4","4","−3","−6"],"小数点を右へ4けた動かすと 1.01 になる。右へ動かした分だけ 2⁻⁴ をかけて元に戻すので n ＝ −4。"],
 ["basic","10進数の 0.1 を2進数で表すとどうなるか。",["無限に続く小数になり、決まったけた数では誤差が出る","0.1 とそのまま表せる","0.01 とちょうど表せる","有限小数になり、誤差は出ない"],"0.1×2をくり返すと 0.0001100110011… と終わらない。決まったビット数で打ち切るため誤差が出る。0.5、0.25のような2の累乗分の1はぴったり表せる。"]
];
if(typeof QBANK !== "undefined"){
  const have = new Set(QBANK.map(q => q.q));
  ADDQ.forEach(([sec, q, opts, exp]) => { if(!have.has(q)) QBANK.push({sec, q, opts, a:0, exp, mathx:1}); });
  if(typeof assignGenIds === "function") assignGenIds();
}
/* この数学を使って解く、本番形式の問題（オリジナル問題のうち、計算や数の考え方を使うもの） */
const plainT = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
let EXC = null;
const examQs = id => {
  if(!EXC){
    EXC = {};
    const pool = (typeof QBANK !== "undefined" ? QBANK : []).filter(q => !q.kind && !q.diff && q.opts);
    const num = q => /[0-9０-９]/.test(q.q) || /[0-9]|O\(/.test(plainT(q.opts[q.a]));
    Object.entries(EXAMKW).forEach(([k, re]) => {
      const R = new RegExp(re);
      EXC[k] = pool.filter(q => num(q) && R.test(plainT(q.q) + " " + plainT(q.opts[q.a])) && !(k === "logic" && /SQL/.test(q.q)));
    });
  }
  return EXC[id] || [];
};
window.MATHBOOK_EXAM = examQs;
const solvedOf = qs => { const L = (typeof S !== "undefined" && S.log) || {}; return qs.filter(q => L[q.id] && L[q.id].last).length; };
const startExam = (id, one) => { const qs = one ? [one] : examQs(id); if(!qs.length || typeof startSet !== "function") return; const sh = typeof shuffle === "function" ? shuffle(qs.slice()) : qs.slice(); startSet(sh.slice(0, 20)); };
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-mbexam]"); if(!b) return;
  ev.preventDefault(); const d = b.closest("dialog"); if(d) d.close();
  const one = b.dataset.mbq ? QBANK.find(q => q.id === b.dataset.mbq) : null;
  startExam(b.dataset.mbexam, one);
});
const examHTML = id => {
  const qs = examQs(id); if(!qs.length) return "";
  const L = (typeof S !== "undefined" && S.log) || {};
  return `<section class="panel mb-exam"><h2 class="h3">🎯 この数学で解ける基本情報の問題（${qs.length}問）</h2>
    <p class="small muted">このページの内容を使って解く、本番と同じ形のオリジナル問題です。正解 ${solvedOf(qs)} / ${qs.length}問。</p>
    <button type="button" class="btn primary wide" data-mbexam="${id}">まとめて解く（${Math.min(20, qs.length)}問）</button>
    <ol class="mb-exl">${qs.slice(0, 8).map(q => { const r = L[q.id]; const mark = r && r.n ? (r.last ? '<span class="mb-ok">✓</span>' : '<span class="mb-ng">✗</span>') : ""; return `<li><button type="button" class="mb-exq" data-mbexam="${id}" data-mbq="${H(q.id)}">${mark}<span>${H(plainT(q.q).slice(0, 70))}${plainT(q.q).length > 70 ? "…" : ""}</span><small>解く ›</small></button></li>`; }).join("")}</ol>
    ${qs.length > 8 ? `<p class="small muted">ほか${qs.length - 8}問は「まとめて解く」で出ます。</p>` : ""}</section>`;
};

/* ---------- 一覧 ---------- */
ROUTES.mathbook = function(){
  const app = document.getElementById("app");
  const list = ordered();
  const tot = list.reduce((a, m) => { const s = stat(m[0]); a.n += s.n; a.ok += s.ok; return a; }, {n:0, ok:0});
  const head = typeof pageHead === "function" ? pageHead("数学ずかん（項目別）", `基本情報で使う数学${list.length}項目を、1項目ずつのページにしました。それぞれ「一言 → 具体例 → なぜ重要 → 図 → きまり → 例題 → よくある誤解」の順に読めて、最後にその項目の練習問題を解けます。`) : "<h1>数学ずかん（項目別）</h1>";
  app.innerHTML = head + `<section class="panel mb-sum"><div class="row between"><b>正解した練習問題</b><span class="num">${tot.ok} / ${tot.n}問</span></div><div class="cb-cbar"><i style="width:${tot.n ? Math.round(tot.ok / tot.n * 100) : 0}%"></i></div>
    <div class="ex-chips mb-filter"><button type="button" class="chipbtn" data-mbf="" aria-pressed="true">すべて</button><button type="button" class="chipbtn" data-mbf="3" aria-pressed="false">重要度★★★だけ</button><button type="button" class="chipbtn" data-mbf="todo" aria-pressed="false">まだ解いていない項目</button></div>
    <p class="small muted">全部を1ページで開け閉めしたいときは <button type="button" class="linkbtn" data-go="#math">数学ずかん（まとめて表示）</button></p></section>` +
    GROUPS.concat([["etc", "そのほか", "", list.filter(m => !GROUPS.some(g => g[3].includes(m[0]))).map(m => m[0])]]).filter(g => g[3].some(id => list.some(m => m[0] === id))).map(g => `<section class="panel mb-group" data-g="${g[0]}"><h2 class="h3">${H(g[1])}</h2>${g[2] ? `<p class="small muted">${H(g[2])}</p>` : ""}<ol class="mb-list">${g[3].map(id => list.find(m => m[0] === id)).filter(Boolean).map(m => {
      const s = stat(m[0]), imp = impOf(m[0]), no = list.indexOf(m) + 1;
      return `<li data-imp="${imp}" data-todo="${s.tried ? 0 : 1}"><button type="button" class="mb-item" data-mb="${m[0]}"><span class="mz-no">${no}</span><span class="mb-t"><b>${H(short(m[1]))}</b><small>${H(m[2][0][0])}</small></span><span class="mb-meta">${stars(imp)}<small>練習 ${s.ok}/${s.n}問</small>${examQs(m[0]).length ? `<small>本番形式 ${examQs(m[0]).length}問</small>` : ""}</span></button></li>`;
    }).join("")}</ol></section>`).join("");
  app.querySelectorAll("[data-mb]").forEach(b => b.onclick = () => go("#mathbook-" + b.dataset.mb));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  app.querySelectorAll("[data-mbf]").forEach(b => b.onclick = () => {
    const f = b.dataset.mbf;
    app.querySelectorAll("[data-mbf]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    app.querySelectorAll(".mb-list li").forEach(li => { li.hidden = f === "3" ? li.dataset.imp !== "3" : f === "todo" ? li.dataset.todo !== "1" : false; });
    app.querySelectorAll(".mb-group").forEach(g => { g.hidden = ![...g.querySelectorAll("li")].some(li => !li.hidden); });
  });
};

/* ---------- 1項目のページ ---------- */
const wordsOf = text => { const W = QM().MATHW, out = []; Object.keys(W).sort((a, b) => b.length - a.length).forEach(k => { if(text.includes(k) && !out.some(o => o.includes(k))) out.push(k); }); return out.slice(0, 12).map(k => [k, W[k][0], W[k][1]]); };
ROUTES["mathbook-topic"] = function(){
  const app = document.getElementById("app");
  const id = location.hash.slice("#mathbook-".length);
  const list = ordered(), k = list.findIndex(m => m[0] === id);
  if(k < 0){ go("#mathbook"); return; }
  const [, title, rules, where, ex, fig] = list[k];
  const g = groupOf(id), s = stat(id), imp = impOf(id), miss = QM().MZMISS[id];
  const prev = list[k - 1], next = list[k + 1];
  const figs = [].concat(fig || []).filter(f => FIGS()[f]).map(f => `<div class="mz-figbox">${FIGS()[f]}</div>`).join("");
  const words = wordsOf([title, ...rules.flat(), where, ex.q, ...ex.steps].join(" "));
  const sec = (cls, lab, body) => `<div class="qg-sec ${cls}"><b>${lab}</b><div>${body}</div></div>`;
  app.innerHTML = (typeof pageHead === "function" ? pageHead(title, `数学ずかん ${k + 1} / ${list.length}　｜　${g[1]}`) : `<h1>${H(title)}</h1>`) +
  `<section class="panel mb-top"><div class="qg-badges"><span class="qg-b">重要度 ${stars(imp)}<small>${IMPTXT[imp]}</small></span><span class="qg-b">練習問題 <b>${s.n}</b>問</span><span class="qg-b">正解 <b>${s.ok}</b>問</span>${examQs(id).length ? `<span class="qg-b">本番形式 <b>${examQs(id).length}</b>問</span>` : ""}</div>${examQs(id).length ? `<button type="button" class="btn wide mb-tojump" data-scroll=".mb-exam">🎯 この数学で解ける基本情報の問題へ</button>` : ""}
    <div class="row mb-nav"><button type="button" class="btn" data-go="#mathbook">← 項目の一覧</button>${prev ? `<button type="button" class="btn" data-mb="${prev[0]}">‹ ${H(short(prev[1]))}</button>` : ""}${next ? `<button type="button" class="btn" data-mb="${next[0]}">${H(short(next[1]))} ›</button>` : ""}</div></section>
  <section class="panel">
    ${sec("qg-1", "① 一言でいうと", H(rules[0][0]))}
    ${sec("qg-2", "② 具体例", H(rules[0][1] || ex.q))}
    ${sec("qg-3", "③ なぜ重要？", `基本情報では、${H(String(where).replace(/。$/, ""))} などで使います。`)}
  </section>
  ${figs ? `<section class="panel"><h2 class="h3">図で見る</h2>${figs}</section>` : ""}
  <section class="panel"><h2 class="h3">きまり・公式（${rules.length}）</h2><ol class="mb-rules">${rules.map(([a, b]) => `<li><b>${H(a)}</b>${b ? `<span>${H(b)}</span>` : ""}</li>`).join("")}</ol></section>
  <section class="panel mz-ex"><h2 class="h3">例題</h2><p>${H(ex.q)}</p><ol>${ex.steps.map(x => `<li>${H(x)}</li>`).join("")}</ol><p>答え：<b>${H(ex.a)}</b></p></section>
  <section class="panel">
    ${miss ? sec("qg-miss", "よくある誤解", H(miss)) : ""}
    ${sec("qg-pt", "試験で問われやすいポイント", `<ul><li>重要度${"★".repeat(imp)}（${IMPTXT[imp]}）・分類：${H(g[1])}</li><li>${H(where)}</li>${rules[1] ? `<li>${H(rules[1][0])}${rules[1][1] ? `（${H(rules[1][1])}）` : ""}</li>` : ""}</ul>`)}
  </section>
  ${words.length ? `<section class="panel"><div class="qg-tblwrap" data-noyomi><table class="qg-tbl"><caption>この項目に出てくる言葉</caption><thead><tr><th>言葉・読み</th><th>意味</th></tr></thead><tbody>${words.map(([w, r, m]) => `<tr><th scope="row">${H(w)}<div class="qg-read">${H(r)}</div></th><td>${H(m)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${examHTML(id)}
  <section class="panel"><h2 class="h3">✏️ 練習問題</h2><p class="small muted">この項目の${s.n}問から10問ずつ出します。答えると、問題ごとに3ステップ解説が出ます。</p>${window.MATH_DRILL_BTN ? window.MATH_DRILL_BTN(id) : ""}</section>
  <section class="panel"><div class="row mb-nav">${prev ? `<button type="button" class="btn" data-mb="${prev[0]}">‹ 前：${H(short(prev[1]))}</button>` : ""}${next ? `<button type="button" class="btn primary" data-mb="${next[0]}">次：${H(short(next[1]))} ›</button>` : `<button type="button" class="btn primary" data-go="#mathbook">一覧へ戻る</button>`}</div></section>`;
  app.querySelectorAll("[data-mb]").forEach(b => b.onclick = () => go("#mathbook-" + b.dataset.mb));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  app.querySelectorAll("[data-scroll]").forEach(b => b.onclick = () => app.querySelector(b.dataset.scroll)?.scrollIntoView({behavior:"smooth", block:"start"}));
  window.scrollTo(0, 0);
};
window.MATHBOOK_OPEN = id => go(id ? "#mathbook-" + id : "#mathbook");

/* まとめ表示の数学ずかんの各項目に「この項目のページ」ボタン、ページの上に一覧への入口 */
if(window.MATH_DRILL_BTN){
  const baseBtn = window.MATH_DRILL_BTN;
  window.MATH_DRILL_BTN = id => baseBtn(id) + (location.hash.startsWith("#mathbook-") ? "" : `${examQs(id).length ? `<button type="button" class="btn wide mb-open" data-mbexam="${id}">🎯 この数学で解ける基本情報の問題（${examQs(id).length}問）</button>` : ""}<button type="button" class="btn wide mb-open" data-mbopen="${id}">📄 この項目だけのページで見る</button>`);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-mbopen]"); if(!b) return; ev.preventDefault(); const d = b.closest("dialog"); if(d) d.close(); go("#mathbook-" + b.dataset.mbopen); });
if(typeof ROUTES.math === "function"){
  const base = ROUTES.math;
  ROUTES.math = function(...a){
    const r = base.apply(this, a);
    const app = document.getElementById("app"), toc = app && app.querySelector(".mz-toc");
    if(toc && !app.querySelector(".mb-link")){
      const p = document.createElement("div"); p.className = "mb-link";
      p.innerHTML = `<button type="button" class="btn primary wide" data-go2="#mathbook">📚 項目別のページ（分類ごとの一覧）で見る</button>`;
      p.querySelector("button").onclick = () => go("#mathbook");
      toc.before(p);
    }
    return r;
  };
}
/* ホームのメニュー */
if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#mathbook")){
  const k = MENU.findIndex(m => m.go === "#math");
  MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#mathbook", icon:"📚", title:"数学ずかん（項目別）", color:"#1e40af", sub:() => `${MZ().length}項目を1つずつのページで・分類別の一覧`});
  const m = MENU.find(x => x.go === "#math"); if(m) m.sub = () => `${MZ().length}項目を1ページで開け閉め・練習${(window.MATH_DRILL || []).length}問`;
}

const css = document.createElement("style");
css.textContent = `
.mb-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}
.mb-item{width:100%;display:flex;gap:10px;align-items:center;text-align:left;padding:10px;border:1px solid var(--line,#dde2ea);border-radius:12px;background:var(--card,#fff);color:inherit;font:inherit;cursor:pointer}
.mb-item:hover{border-color:#3b82f6}
.mb-t{flex:1;display:flex;flex-direction:column;min-width:0}
.mb-t small{opacity:.7;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mb-meta{display:flex;flex-direction:column;align-items:flex-end;font-size:12px;white-space:nowrap}
.mb-nav{flex-wrap:wrap;gap:6px;margin-top:8px}
.mb-rules{padding-left:1.4em;display:grid;gap:6px}
.mb-rules li span{display:block;font-size:13px;opacity:.8}
.mb-link{margin:8px 0}
.mb-open{margin-top:6px}
.mb-exl{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}
.mb-exq{width:100%;display:flex;gap:8px;align-items:center;text-align:left;padding:8px 10px;border:1px solid var(--line,#dde2ea);border-radius:10px;background:var(--card,#fff);color:inherit;font:inherit;font-size:13.5px;cursor:pointer}
.mb-exq span:not(.mb-ok):not(.mb-ng){flex:1}
.mb-exq small{color:#2563eb;white-space:nowrap}
.mb-ok{color:#16a34a;font-weight:700}.mb-ng{color:#dc2626;font-weight:700}
.mb-tojump{margin-top:8px}
.linkbtn{background:none;border:0;color:#2563eb;text-decoration:underline;padding:0;font:inherit;cursor:pointer}
`;
document.head.appendChild(css);
})();
