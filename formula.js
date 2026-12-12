/* 公式ずかん：計算問題で使う公式を、すぐ開けて、初心者にもわかるように説明する
   それぞれの公式に
   ・覚え方の区分（◎丸暗記 ／ ○意味がわかれば作れる ／ △問題文に書かれることが多い）
   ・使う場面（どんな問題文が出たら使うか）
   ・なぜこの式になるか
   ・使う問題（例題と、ていねいな解き方）
   ・よくある間違い
   計算問題の画面では右下の「公式」ボタンから、問題を開いたままのぞける。 */
const FORMULA_LV = {
  must: {mark:"◎", label:"丸暗記", cls:"fm-must", desc:"本番で問題文に書かれないことが多い。式そのものを覚える"},
  make: {mark:"○", label:"意味がわかれば作れる", cls:"fm-make", desc:"丸暗記より、意味を理解しておけばその場で作れる"},
  given: {mark:"△", label:"問題文に出ることが多い", cls:"fm-given", desc:"式は問題文に書かれることが多い。使い方だけ慣れておく"}
};
const FORMULA_CATS = [["basic","基礎理論"],["hw","コンピュータ"],["sys","システム構成"],["nw","ネットワーク"],["mgmt","マネジメント"],["st","ストラテジ"]];
const FORMULAS_REF = [
  {id:"unit", cat:"basic", lv:"must", name:"単位の換算", expr:"1バイト ＝ 8ビット　／　k＝10³　M＝10⁶　G＝10⁹　T＝10¹²　／　m＝10⁻³　μ＝10⁻⁶　n＝10⁻⁹",
    when:"「Mビット/秒」「バイト」「ミリ秒」など、単位がまじった計算すべて。", why:"計算問題の多くは、単位をそろえれば足し算・掛け算・割り算だけで解ける。単位のずれが、いちばん多い失点の原因。",
    ex:{q:"8Mバイトのデータは何Mビットか。", steps:["1バイト＝8ビット","8Mバイト × 8 ＝ 64Mビット"], a:"64Mビット"}, trap:"バイト（B）とビット（b）を取り違える。回線速度はふつう「ビット/秒」。"},
  {id:"bin", cat:"basic", lv:"must", name:"2進数 → 10進数", expr:"各桁の数 × 2の（桁の位置）乗 を足す　（右端が2⁰＝1）",
    when:"「2進数 1011 を10進数で表すと」のような基数変換の問題。", why:"10進数で 345 が 3×100＋4×10＋5×1 なのと同じ考え方。2進数では桁が1つ左に行くごとに2倍になる。",
    ex:{q:"2進数 1011 を10進数にすると？", steps:["右から 1×1、1×2、0×4、1×8","1＋2＋0＋8 ＝ 11"], a:"11"}, trap:"右端を2¹から数えてしまう。右端は2⁰＝1。"},
  {id:"nbit", cat:"basic", lv:"must", name:"nビットで表せる種類の数", expr:"2ⁿ 通り　（0〜2ⁿ−1 まで）",
    when:"「何ビットあれば○種類を区別できるか」「8ビットで表せる値の数」など。", why:"1ビットは0と1の2通り。1ビット増えるごとに、それぞれに0と1がつくので2倍になる。",
    ex:{q:"100種類の商品を区別するには、最低何ビット必要か。", steps:["2⁶＝64 では足りない","2⁷＝128 なら100種類を区別できる"], a:"7ビット"}, trap:"2ⁿ−1 との混同。「種類の数」は 2ⁿ、「最大の値」は 2ⁿ−1。"},
  {id:"comp2", cat:"basic", lv:"must", name:"2の補数（負の数）", expr:"全ビットを反転して ＋1　（nビットの範囲：−2ⁿ⁻¹ 〜 2ⁿ⁻¹−1）",
    when:"「−5 を8ビットの2の補数で表すと」「2の補数で表せる範囲」など。", why:"こう表すと、引き算を足し算の回路だけで計算できる。先頭ビットが1なら負の数。",
    ex:{q:"−5 を8ビットの2の補数で表すと？", steps:["5 ＝ 00000101","反転 → 11111010","＋1 → 11111011"], a:"11111011"}, trap:"反転だけで＋1を忘れる（それは1の補数）。"},
  {id:"shift", cat:"basic", lv:"make", name:"シフトと掛け算・割り算", expr:"左に nビット ＝ ×2ⁿ　／　右に nビット ＝ ÷2ⁿ",
    when:"「左に2ビットシフトすると何倍か」「シフトと足し算で ×10 を作る」問題。", why:"10進数で桁を1つずらすと10倍になるのと同じ。2進数では2倍になる。",
    ex:{q:"x を10倍するには、どう組み合わせればよいか。", steps:["10倍 ＝ 8倍 ＋ 2倍","8倍＝左3ビット、2倍＝左1ビット","2つを足す"], a:"(x を左に3ビット)＋(x を左に1ビット)"}, trap:"あふれ（桁が外に出る）や負の数の算術シフトは別に注意。"},
  {id:"prob", cat:"basic", lv:"make", name:"確率", expr:"確率 ＝ その場合の数 ÷ 全部の場合の数　／　続けて起きる（かつ）＝ 掛ける",
    when:"「〜が起きる確率は」「不良品が2回続けて出る確率」など。", why:"全部のうち、どれだけの割合で起きるか、という意味。2つが続けて起きるのは「割合のさらに割合」なので掛け算。",
    ex:{q:"不良率10%の製品を2個取り出して、2個とも良品である確率は？", steps:["1個が良品の確率 0.9","2個とも → 0.9 × 0.9"], a:"0.81"}, trap:"「少なくとも1つ」は、1 −（1つも起きない確率）で計算すると速い。"},
  {id:"expect", cat:"basic", lv:"make", name:"期待値", expr:"期待値 ＝（値 × その確率）の合計",
    when:"「どちらの案が有利か」「平均でいくらになるか」を比べる問題。", why:"何度も繰り返したときの平均。起きやすい値ほど重く数える。",
    ex:{q:"利益100万円の確率0.6、損失50万円の確率0.4。期待値は？", steps:["100 × 0.6 ＝ 60","−50 × 0.4 ＝ −20","60 − 20"], a:"40万円"}, trap:"損失をマイナスにし忘れる。確率の合計が1になるか確認する。"},
  {id:"bsearch", cat:"basic", lv:"make", name:"2分探索の比較回数", expr:"最大 ≒ log₂N ＋ 1 回　（N個のデータ）　／　線形探索は最大 N 回、平均 N/2 回",
    when:"「1,000件を2分探索したときの最大比較回数」など。", why:"1回比べるごとに、探す範囲が半分になる。半分にし続けて1個になるまでの回数。",
    ex:{q:"1,000件の整列済みデータを2分探索する。最大何回でわかるか（概数）。", steps:["2¹⁰＝1024 なので、約10回で1件まで絞れる","最後の1回を足して"], a:"約10〜11回"}, trap:"2分探索はデータが整列していないと使えない。"},
  {id:"sound", cat:"basic", lv:"make", name:"音声のデータ量", expr:"サンプリング周波数 × 量子化ビット数 × 秒数（× チャンネル数）",
    when:"「〇kHz・〇ビットで〇秒録音したときのデータ量」。", why:"1秒間に何回測るか（周波数）× 1回を何ビットで記録するか × 何秒か。",
    ex:{q:"8kHz・8ビットで10秒録音。データ量は何kバイトか。", steps:["8,000回 × 8ビット ＝ 64,000ビット/秒","× 10秒 ＝ 640,000ビット","÷ 8 ＝ 80,000バイト"], a:"80kバイト"}, trap:"最後にビットをバイトに直し忘れる。"},
  {id:"image", cat:"basic", lv:"make", name:"画像のデータ量", expr:"横の画素数 × 縦の画素数 × 1画素あたりのビット数",
    when:"「解像度〇×〇、〇ビットカラーの画像のデータ量」。", why:"画素（点）の数 × 1つの点の色を表すビット数。",
    ex:{q:"1,000×800画素、24ビットカラーの画像は何Mバイトか。", steps:["1,000 × 800 ＝ 800,000画素","× 24ビット ＝ 19,200,000ビット","÷ 8 ＝ 2,400,000バイト"], a:"2.4Mバイト"}, trap:"「24ビット」を「24バイト」として計算する。"},
  {id:"mips", cat:"hw", lv:"make", name:"MIPS（1秒に何百万命令）", expr:"MIPS ＝ クロック周波数 ÷ CPI ÷ 10⁶",
    when:"「〇GHzで平均〇クロックの命令を、1秒に何命令実行できるか」。", why:"1秒間のクロック数を、1命令に必要なクロック数（CPI）で割れば、1秒の命令数になる。",
    ex:{q:"2GHz、CPIが4のCPUは何MIPSか。", steps:["2GHz ＝ 2,000,000,000クロック/秒","÷ 4 ＝ 500,000,000命令/秒","÷ 10⁶"], a:"500MIPS"}, trap:"CPIで割らずに掛ける。G＝10⁹ の換算ミス。"},
  {id:"cputime", cat:"hw", lv:"make", name:"CPUの実行時間", expr:"実行時間 ＝ 命令数 × CPI ÷ クロック周波数　（＝ 命令数 × CPI × 1クロックの時間）",
    when:"「〇万命令のプログラムの実行にかかる時間」。", why:"全部で何クロック必要か（命令数×CPI）を、1秒あたりのクロック数で割る。",
    ex:{q:"100万命令、CPI 2、クロック1GHz。実行時間は？", steps:["10⁶ × 2 ＝ 2×10⁶ クロック","÷ 10⁹ クロック/秒 ＝ 2×10⁻³ 秒"], a:"2ミリ秒"}, trap:"単位（秒・ミリ秒・マイクロ秒）の換算。"},
  {id:"cache", cat:"hw", lv:"must", name:"実効アクセス時間（キャッシュ）", expr:"ヒット率 × キャッシュの時間 ＋（1 − ヒット率）× 主記憶の時間",
    when:"「ヒット率〇%のとき、平均のアクセス時間は」。とてもよく出る。", why:"キャッシュに入っていれば速い時間、入っていなければ遅い時間。それぞれ起きる割合で重みをつけた平均（期待値と同じ考え方）。",
    ex:{q:"キャッシュ10ns、主記憶60ns、ヒット率0.9。実効アクセス時間は？", steps:["0.9 × 10 ＝ 9","0.1 × 60 ＝ 6","9 ＋ 6"], a:"15ns"}, trap:"（1 − ヒット率）を使わず、ヒット率をそのまま主記憶側に掛ける。"},
  {id:"disk", cat:"hw", lv:"make", name:"磁気ディスクのアクセス時間", expr:"平均シーク時間 ＋ 平均回転待ち時間（＝ 1回転の時間 ÷ 2）＋ データ転送時間",
    when:"「毎分〇回転、平均シーク〇msのディスクで1ブロック読む時間」。", why:"ヘッドを動かす時間＋目的の位置が回ってくるまで待つ時間（平均で半回転）＋読む時間。",
    ex:{q:"6,000回転/分、平均シーク10ms。平均回転待ち時間とその合計（転送は無視）は？", steps:["6,000回転/分 ＝ 100回転/秒 → 1回転 10ms","平均回転待ち ＝ 10 ÷ 2 ＝ 5ms","10 ＋ 5"], a:"15ms"}, trap:"回転待ちを1回転分そのまま足す（平均は半回転）。"},
  {id:"avail", cat:"sys", lv:"must", name:"稼働率", expr:"稼働率 ＝ MTBF ÷（MTBF ＋ MTTR）",
    when:"「平均故障間隔〇時間、平均修理時間〇時間のときの稼働率」。", why:"全体の時間（動いている時間＋直している時間）のうち、動いている時間の割合。",
    ex:{q:"MTBF 450時間、MTTR 50時間。稼働率は？", steps:["450 ÷（450 ＋ 50）","450 ÷ 500"], a:"0.9"}, trap:"MTBF ÷ MTTR にしてしまう。分母は合計。"},
  {id:"serial", cat:"sys", lv:"must", name:"直列の稼働率", expr:"A × B　（全部が動いていないと動かない）",
    when:"装置が一列につながっていて、どれか1つ止まると全体が止まる構成。", why:"全部が同時に動いている確率なので、確率の掛け算。台数が増えるほど下がる。",
    ex:{q:"稼働率0.9の装置2台を直列に接続。全体の稼働率は？", steps:["0.9 × 0.9"], a:"0.81"}, trap:"並列と取り違える。直列は必ず1台のときより下がる。"},
  {id:"parallel", cat:"sys", lv:"must", name:"並列の稼働率", expr:"1 −（1 − A）×（1 − B）　（どれか1台動けば動く）",
    when:"装置を二重化して、どちらか1台が動けばよい構成。", why:"「全部が同時に止まる確率」を1から引く。止まる確率は（1 − 稼働率）。",
    ex:{q:"稼働率0.9の装置2台を並列に接続。全体の稼働率は？", steps:["止まる確率 0.1 × 0.1 ＝ 0.01","1 − 0.01"], a:"0.99"}, trap:"1 − A × B と計算してしまう。（1 − A）同士を掛ける。"},
  {id:"mm1", cat:"sys", lv:"make", name:"待ち行列（M/M/1）", expr:"利用率 ρ ＝ 平均到着率 × 平均サービス時間　／　平均待ち時間 ＝ ρ ÷（1 − ρ）× 平均サービス時間",
    when:"「窓口に1分に〇人来て、1人〇分かかる。平均でどれだけ待つか」。", why:"窓口が混んでいる割合（ρ）が1に近づくと、待ち時間は急に増える。",
    ex:{q:"1件の処理に平均0.5秒、1秒に平均1.6件届く。平均待ち時間は？", steps:["ρ ＝ 1.6 × 0.5 ＝ 0.8","0.8 ÷ 0.2 ＝ 4","4 × 0.5秒"], a:"2秒"}, trap:"「待ち時間」と「応答時間（待ち＋処理）」の区別。応答時間は処理時間を足す。"},
  {id:"raid", cat:"sys", lv:"make", name:"RAIDで使える容量", expr:"RAID0：n台分　RAID1：半分　RAID5：（n − 1）台分　RAID6：（n − 2）台分",
    when:"「〇Gバイトのディスク〇台でRAID5を組んだときの容量」。", why:"RAID5は1台分を復元用のパリティに、RAID6は2台分を使う。RAID1は同じ内容を2台に書く。",
    ex:{q:"1Tバイトのディスク4台でRAID5を組んだ。使える容量は？", steps:["パリティに1台分","（4 − 1）× 1Tバイト"], a:"3Tバイト"}, trap:"RAID5とRAID6の引く台数の違い。"},
  {id:"trans", cat:"nw", lv:"must", name:"データの転送時間", expr:"転送時間 ＝ データ量（ビット）÷（回線速度 × 伝送効率）",
    when:"「〇Mバイトのファイルを、〇Mビット/秒の回線で送る時間」。とてもよく出る。", why:"実際に使える速さ（回線速度×伝送効率）で、送る量を割る。",
    ex:{q:"10Mバイトを、100Mビット/秒・伝送効率80%で送る時間は？", steps:["10Mバイト ＝ 80Mビット","実効速度 ＝ 100 × 0.8 ＝ 80Mビット/秒","80 ÷ 80"], a:"1秒"}, trap:"バイトをビットに直し忘れる（8倍）。伝送効率を掛けずに割る。"},
  {id:"hosts", cat:"nw", lv:"must", name:"サブネットのホスト数", expr:"2^（ホスト部のビット数）− 2　（ホスト部 ＝ 32 − プレフィックス長）",
    when:"「/26 のネットワークに割り当てられるホストの数」「サブネットマスク 255.255.255.224 で何台つなげるか」。", why:"全部0（ネットワークのアドレス）と全部1（ブロードキャスト）の2つは機器に使えないので引く。",
    ex:{q:"192.168.1.0/26 で、ホストに割り当てられるアドレスの数は？", steps:["ホスト部 ＝ 32 − 26 ＝ 6ビット","2⁶ ＝ 64","64 − 2"], a:"62"}, trap:"−2 を忘れる。マスクの「255.255.255.224」は /27（224 ＝ 11100000）。"},
  {id:"lineuse", cat:"nw", lv:"make", name:"回線利用率", expr:"回線利用率 ＝ 1秒あたりに送るデータ量（ビット）÷ 回線速度",
    when:"「1秒に〇件、1件〇バイトのデータを送るとき、回線の何%を使うか」。", why:"回線の能力のうち、どれだけを使っているかの割合。",
    ex:{q:"1秒に100件、1件1,000バイト。回線は8Mビット/秒。利用率は？", steps:["100 × 1,000バイト ＝ 100,000バイト ＝ 800,000ビット","800,000 ÷ 8,000,000"], a:"10%"}, trap:"バイト→ビットの換算漏れ。"},
  {id:"evm", cat:"mgmt", lv:"make", name:"EVM（出来高管理）", expr:"SV ＝ EV − PV（＋なら進んでいる）　CV ＝ EV − AC（＋なら予算内）　SPI ＝ EV ÷ PV　CPI ＝ EV ÷ AC",
    when:"「PV・EV・ACが与えられたとき、進み具合とコストの状況は」。", why:"EV（できた分の価値）を基準にして、予定（PV）や実際のコスト（AC）と比べる。EVが主役。",
    ex:{q:"PV 100、EV 80、AC 90。状況は？", steps:["SV ＝ 80 − 100 ＝ −20 → 遅れ","CV ＝ 80 − 90 ＝ −10 → コスト超過"], a:"遅れていて、コストも超過"}, trap:"引く順番を逆にする。必ず EV から引く。"},
  {id:"pert", cat:"mgmt", lv:"given", name:"三点見積り", expr:"（楽観値 ＋ 4 × 最可能値 ＋ 悲観値）÷ 6",
    when:"「楽観〇日、最可能〇日、悲観〇日のときの見積り期間」。式は問題文に書かれることが多い。", why:"いちばんありそうな値（最可能値）を4倍に重くした平均。",
    ex:{q:"楽観4日、最可能7日、悲観16日。見積りは？", steps:["4 ＋ 28 ＋ 16 ＝ 48","48 ÷ 6"], a:"8日"}, trap:"3つを足して3で割る（単純平均）にしてしまう。"},
  {id:"manmonth", cat:"mgmt", lv:"must", name:"工数（人月）と期間", expr:"工数（人月）＝ 人数 × 月数　→　期間 ＝ 工数 ÷ 人数",
    when:"「60人月の仕事を、5人でやると何か月か」「途中で人を増やすと」。", why:"1人が1か月でできる量を1人月とする。総量は人数を変えても同じ。",
    ex:{q:"60人月の開発を5人で行う。期間は？", steps:["60 ÷ 5"], a:"12か月"}, trap:"生産性が人によって違う問題では、「1人あたりの1か月の量」をそろえてから計算する。"},
  {id:"cp", cat:"mgmt", lv:"make", name:"クリティカルパス（最短の全体日数）", expr:"作業の矢印をたどった経路のうち、日数の合計が最も長い経路 ＝ 全体の最短日数",
    when:"アローダイアグラムで「全体は最短何日か」「〇〇が遅れると全体は何日遅れるか」。", why:"並行して進めても、いちばん長い経路が終わらないと全体は終わらない。",
    ex:{q:"A（5日）→B（3日）と、C（2日）→D（4日）が並行。全体は？", steps:["A→B ＝ 8日","C→D ＝ 6日","長いほう"], a:"8日（クリティカルパスは A→B）"}, trap:"合流点では、待ち合わせて遅いほうに合わせる。全部を足さない。"},
  {id:"fp", cat:"mgmt", lv:"given", name:"ファンクションポイント", expr:"（機能の個数 × 重み）の合計 × 補正係数",
    when:"「入力〇個・出力〇個…のときのファンクションポイント」。重みは表で与えられる。", why:"プログラムの行数ではなく、利用者から見た機能の多さで規模を測る。",
    ex:{q:"入力3個（重み4）、出力2個（重み5）、補正係数1.1。FPは？", steps:["3×4 ＋ 2×5 ＝ 22","22 × 1.1"], a:"24.2"}, trap:"補正係数を掛け忘れる。"},
  {id:"bep", cat:"st", lv:"must", name:"損益分岐点の売上高", expr:"損益分岐点売上高 ＝ 固定費 ÷（1 − 変動費率）　（変動費率 ＝ 変動費 ÷ 売上高）",
    when:"「利益がゼロになる売上高は」「利益を〇円出すための売上高は」。とてもよく出る。", why:"売上のうち（1 − 変動費率）が固定費をまかなう分。それでちょうど固定費を払える売上を求める。",
    ex:{q:"売上1,000万円、変動費600万円、固定費200万円。損益分岐点売上高は？", steps:["変動費率 ＝ 600 ÷ 1,000 ＝ 0.6","200 ÷（1 − 0.6）＝ 200 ÷ 0.4"], a:"500万円"}, trap:"目標利益があるときは（固定費 ＋ 目標利益）÷（1 − 変動費率）。"},
  {id:"profit", cat:"st", lv:"must", name:"利益の基本", expr:"利益 ＝ 売上高 − 変動費 − 固定費　（変動費 ＝ 1個あたりの変動費 × 個数）",
    when:"「〇個売ったときの利益」「価格を変えたときの利益」。", why:"作るほど増える費用（材料費など）と、作らなくてもかかる費用（家賃・人件費など）を分けて考える。",
    ex:{q:"1個1,000円で販売、1個の変動費600円、固定費20万円。800個売ったときの利益は？", steps:["売上 ＝ 80万円","変動費 ＝ 48万円","80 − 48 − 20"], a:"12万円"}, trap:"固定費を個数で掛けてしまう。"},
  {id:"pl", cat:"st", lv:"make", name:"利益の段階（損益計算書）", expr:"売上総利益 ＝ 売上高 − 売上原価 → 営業利益 ＝ 売上総利益 − 販管費 → 経常利益 ＝ 営業利益 ± 営業外損益 → 当期純利益（特別損益・税金を引く）",
    when:"「営業利益はいくらか」「経常利益はいくらか」。", why:"本業でのもうけ（営業利益）、本業以外も含めた普段のもうけ（経常利益）と、段階的に見る。",
    ex:{q:"売上1,000、売上原価600、販管費250、営業外収益30。経常利益は？", steps:["売上総利益 ＝ 400","営業利益 ＝ 400 − 250 ＝ 150","経常利益 ＝ 150 ＋ 30"], a:"180"}, trap:"販管費を売上総利益の前に引く。"},
  {id:"cogs", cat:"st", lv:"make", name:"売上原価", expr:"売上原価 ＝ 期首の在庫 ＋ 当期の仕入 − 期末の在庫",
    when:"「期首在庫・仕入・期末在庫から、売上原価や売上総利益を求める」。", why:"売れた分の仕入れ値。最初にあった分と仕入れた分から、売れ残った分を引く。",
    ex:{q:"期首在庫100、仕入500、期末在庫150。売上原価は？", steps:["100 ＋ 500 − 150"], a:"450"}, trap:"期末在庫を足してしまう。"},
  {id:"ratio", cat:"st", lv:"make", name:"財務の比率", expr:"流動比率 ＝ 流動資産 ÷ 流動負債　自己資本比率 ＝ 自己資本 ÷ 総資本　ROE ＝ 当期純利益 ÷ 自己資本　ROA ＝ 当期純利益 ÷ 総資産",
    when:"「この会社の流動比率は」「ROEはいくらか」。", why:"安全性（すぐ払えるか・借金に頼りすぎていないか）と、収益性（元手でどれだけ稼いだか）を割合で比べる。",
    ex:{q:"自己資本400、総資本1,000、当期純利益40。自己資本比率とROEは？", steps:["自己資本比率 ＝ 400 ÷ 1,000 ＝ 40%","ROE ＝ 40 ÷ 400 ＝ 10%"], a:"40%、10%"}, trap:"何で割るか（分母）を取り違える。"},
  {id:"dep", cat:"st", lv:"make", name:"減価償却（定額法）", expr:"1年の減価償却費 ＝（取得価額 − 残存価額）÷ 耐用年数",
    when:"「〇円で買った設備の1年あたりの減価償却費」。", why:"高い設備の費用を、使う年数に分けて毎年同じ額ずつ費用にする。",
    ex:{q:"取得価額100万円、残存0円、耐用年数5年。1年の償却費は？", steps:["（100 − 0）÷ 5"], a:"20万円"}, trap:"定率法（毎年、残りの額の一定割合）との区別。"},
  {id:"reorder", cat:"st", lv:"make", name:"発注点（定量発注）", expr:"発注点 ＝ 1日の平均使用量 × 調達期間（日）＋ 安全在庫",
    when:"「在庫がいくつになったら発注すべきか」。", why:"発注してから届くまでの間に使う分と、予想外に使ったときの余裕（安全在庫）を残しておく。",
    ex:{q:"1日20個使い、届くまで5日、安全在庫30個。発注点は？", steps:["20 × 5 ＝ 100","100 ＋ 30"], a:"130個"}, trap:"安全在庫を足し忘れる。"},
  {id:"roi", cat:"st", lv:"make", name:"ROI（投資利益率）", expr:"ROI ＝ 投資で得た利益 ÷ 投資額 × 100（%）",
    when:"「システム投資〇円で、利益が〇円増えた。ROIは」。", why:"投じたお金に対して、どれだけ利益が返ってきたかの割合。",
    ex:{q:"投資額500万円で、利益が年100万円増えた。ROIは？", steps:["100 ÷ 500 × 100"], a:"20%"}, trap:"売上の増加ではなく、利益の増加で計算する。"}
];

/* 公式の図：式の意味をひと目でつかめるように、主な公式に小さな図を付ける */
const FIG = (() => {
  const C = {b:"#2b62cf", t:"#0e7490", r:"#d0405a", g:"#16865a", o:"#c98a0b", gray:"#94a3b8"};
  const svg = (h, body, label) => `<svg class="fm-fig" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="${o.a || "middle"}" fill="${o.c || "currentColor"}" font-weight="${o.w || 600}">${s}</text>`;
  const R = (x, y, w, h, c, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${c}" ${o.op ? `fill-opacity="${o.op}"` : ""} ${o.st ? `stroke="${o.st}" stroke-width="2"` : ""}/>`;
  const L = (x1, y1, x2, y2, c = "currentColor", w = 2, d = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${d ? `stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
  const A = (x1, y, x2, c = "currentColor") => L(x1, y, x2 - 6, y, c) + `<path d="M${x2} ${y} l-8 -5 v10z" fill="${c}"/>`;
  return {
    unit: svg(92, ["n","μ","m","1","k","M","G"].map((u, i) => R(6 + i * 44, 14, 36, 30, i === 3 ? C.gray : i < 3 ? C.r : C.b, {op:.85}) + T(24 + i * 44, 34, u, {c:"#fff", fs:15})).join("") + [0,1,2,3,4,5].map(i => T(46 + i * 44, 62, "×1000", {fs:9})).join("") + T(160, 84, "1つ右へ行くごとに1000倍（小さい単位は左）", {fs:11}), "単位の換算のはしご"),
    bin: svg(100, [1,0,1,1].map((d, i) => R(40 + i * 60, 10, 48, 36, d ? C.b : C.gray, {op:d ? .9 : .4}) + T(64 + i * 60, 34, d, {c:"#fff", fs:18}) + T(64 + i * 60, 64, "×" + [8,4,2,1][i], {fs:12, c:C.t})).join("") + T(160, 90, "8 ＋ 0 ＋ 2 ＋ 1 ＝ 11", {fs:14}), "2進数の桁の重み"),
    nbit: svg(100, [1,2,3].map((n, k) => { const cnt = 2 ** n; let s = ""; for(let i = 0; i < cnt; i++) s += R(14 + k * 104 + (i % 4) * 20, 14 + Math.floor(i / 4) * 20, 16, 16, C.b, {op:.8, rx:3}); return s + T(50 + k * 104, 74, `${n}ビット`, {fs:12}) + T(50 + k * 104, 92, `${cnt}通り`, {fs:13, c:C.r}); }).join(""), "ビット数と表せる種類"),
    comp2: svg(110, [["00000101","5", C.gray], ["11111010","反転", C.o], ["11111011","＋1 → −5", C.r]].map(([b, l, c], i) => R(10, 6 + i * 34, 150, 26, c, {op:.85}) + T(85, 24 + i * 34, b, {c:"#fff", fs:14}) + T(240, 24 + i * 34, l, {fs:13})).join(""), "2の補数の作り方"),
    cache: svg(130, R(8, 48, 50, 34, C.gray) + T(33, 70, "CPU", {c:"#fff"}) + L(58, 65, 110, 30, C.g, 3) + L(58, 65, 110, 100, C.r, 3) + T(84, 34, "ヒット 0.9", {fs:11, c:C.g}) + T(84, 112, "ミス 0.1", {fs:11, c:C.r}) + R(112, 12, 110, 34, C.g, {op:.85}) + T(167, 34, "キャッシュ 10ns", {c:"#fff", fs:12}) + R(112, 82, 110, 34, C.r, {op:.85}) + T(167, 104, "主記憶 60ns", {c:"#fff", fs:12}) + T(270, 34, "0.9×10", {fs:12}) + T(270, 104, "0.1×60", {fs:12}) + T(270, 69, "＝15ns", {fs:14, c:C.b}), "キャッシュの実効アクセス時間"),
    avail: svg(90, [0,1,2].map(i => R(8 + i * 102, 18, 84, 26, C.g, {rx:3}) + R(92 + i * 102, 18, 16, 26, C.r, {rx:3})).join("") + T(50, 62, "動いている（MTBF）", {fs:11, c:C.g}) + T(100, 80, "修理中（MTTR）", {fs:11, c:C.r, a:"start"}) + T(160, 12, "", {}), "稼働時間と修理時間の帯"),
    serial: svg(80, L(10, 40, 310, 40) + R(70, 22, 60, 36, C.b) + T(100, 45, "A", {c:"#fff", fs:16}) + R(190, 22, 60, 36, C.b) + T(220, 45, "B", {c:"#fff", fs:16}) + T(160, 76, "どちらか止まると全体が止まる → A × B", {fs:11}), "直列"),
    parallel: svg(118, L(10, 52, 70, 52) + L(250, 52, 310, 52) + L(70, 22, 70, 82) + L(250, 22, 250, 82) + L(70, 22, 130, 22) + L(190, 22, 250, 22) + L(70, 82, 130, 82) + L(190, 82, 250, 82) + R(130, 6, 60, 32, C.b) + T(160, 27, "A", {c:"#fff", fs:16}) + R(130, 66, 60, 32, C.b) + T(160, 87, "B", {c:"#fff", fs:16}) + T(160, 114, "両方止まったときだけ止まる → 1 −（1−A）（1−B）", {fs:11}), "並列"),
    trans: svg(96, R(8, 26, 54, 40, C.o) + T(35, 50, "ファイル", {c:"#fff", fs:11}) + R(70, 34, 180, 24, C.t, {op:.25, st:C.t}) + A(80, 46, 240, C.t) + T(160, 24, "回線速度 × 伝送効率", {fs:11, c:C.t}) + R(258, 26, 54, 40, C.gray) + T(285, 50, "相手", {c:"#fff", fs:11}) + T(160, 86, "時間 ＝ データ量（ビット）÷ 実際の速さ", {fs:12}), "データ転送"),
    hosts: svg(96, R(8, 20, 236, 34, C.b, {rx:4}) + R(244, 20, 68, 34, C.o, {rx:4}) + T(126, 42, "ネットワーク部 26ビット", {c:"#fff", fs:12}) + T(278, 42, "ホスト 6", {c:"#fff", fs:12}) + T(160, 76, "2⁶ ＝ 64 から、全部0と全部1の2つを引く → 62", {fs:12}), "IPアドレスの内訳"),
    bep: svg(150, L(30, 130, 300, 130) + L(30, 130, 30, 10) + L(30, 130, 290, 20, C.b, 3) + L(30, 90, 290, 50, C.r, 3) + L(30, 90, 290, 90, C.gray, 1.5, "4 4") + `<circle cx="160" cy="70" r="6" fill="${C.o}"/>` + T(160, 58, "損益分岐点", {fs:12, c:C.o}) + T(286, 16, "売上高", {fs:11, c:C.b, a:"end"}) + T(296, 66, "総費用", {fs:11, c:C.r, a:"end"}) + T(296, 104, "固定費", {fs:11, c:C.gray, a:"end"}) + T(180, 146, "売上 →", {fs:11}) + T(80, 122, "赤字", {fs:11, c:C.r}) + T(240, 42, "黒字", {fs:11, c:C.g}), "損益分岐点のグラフ"),
    evm: svg(130, [["PV 予定", 100, C.gray], ["EV 出来高", 80, C.b], ["AC 実コスト", 90, C.r]].map(([l, v, c], i) => R(90, 10 + i * 36, v * 2, 26, c, {op:.85}) + T(84, 28 + i * 36, l, {fs:11, a:"end"}) + T(96 + v * 2, 28 + i * 36, v, {fs:12, a:"start"})).join("") + T(160, 124, "EV が PV より小さい→遅れ　EV が AC より小さい→コスト超過", {fs:10.5}), "EVMの比較"),
    mm1: svg(110, [0,1,2,3].map(i => `<circle cx="${30 + i * 30}" cy="40" r="10" fill="${C.o}"/>`).join("") + A(150, 40, 190) + R(196, 18, 70, 44, C.t) + T(231, 45, "窓口", {c:"#fff"}) + T(80, 74, "待っている人", {fs:11}) + T(160, 100, "混み具合 ρ が1に近いほど、待ち時間が急に長くなる", {fs:11}), "待ち行列"),
    disk: svg(130, `<circle cx="80" cy="64" r="54" fill="none" stroke="${C.gray}" stroke-width="2"/><circle cx="80" cy="64" r="30" fill="none" stroke="${C.gray}" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="80" cy="64" r="5" fill="currentColor"/>` + `<path d="M80 10 A54 54 0 0 1 80 118" fill="none" stroke="${C.r}" stroke-width="4"/>` + T(150, 40, "① シーク：ヘッドを動かす", {fs:12, a:"start"}) + T(150, 66, "② 回転待ち：平均半回転", {fs:12, a:"start", c:C.r}) + T(150, 92, "③ 転送：読み書き", {fs:12, a:"start"}), "磁気ディスク"),
    raid: svg(90, [0,1,2,3].map(i => R(20 + i * 74, 12, 56, 44, i === 3 ? C.o : C.b, {op:.85}) + T(48 + i * 74, 39, i === 3 ? "パリティ" : "データ", {c:"#fff", fs:12})).join("") + T(160, 80, "RAID5：1台分は復元用 →（台数 − 1）台分が使える", {fs:11}), "RAID5"),
    cp: svg(140, [[20,40,"S"],[120,20,""],[120,90,""],[230,40,"E"]].map(([x, y, l]) => `<circle cx="${x + 10}" cy="${y + 10}" r="12" fill="${C.gray}"/>` + T(x + 10, y + 15, l, {c:"#fff"})).join("") + L(42, 46, 118, 32, C.r, 4) + L(142, 32, 228, 46, C.r, 4) + L(42, 56, 118, 96, C.gray, 2) + L(142, 98, 230, 58, C.gray, 2) + T(80, 26, "A 5日", {fs:11, c:C.r}) + T(190, 26, "B 3日", {fs:11, c:C.r}) + T(70, 96, "C 2日", {fs:11}) + T(196, 96, "D 4日", {fs:11}) + T(160, 134, "長い道 A→B（8日）が全体の日数", {fs:12, c:C.r}), "クリティカルパス"),
    expect: svg(110, R(30, 20, 60 * 2, 28, C.g, {op:.85}) + T(36, 39, "＋100 × 0.6 ＝ 60", {fs:12, a:"start", c:"#fff"}) + R(30, 58, 20 * 2, 28, C.r, {op:.85}) + T(80, 77, "−50 × 0.4 ＝ −20", {fs:12, a:"start"}) + T(160, 104, "合計すると 期待値 40", {fs:13, c:C.b}), "期待値の重み"),
    pl: svg(150, [["売上高",1000,0,C.b],["原価",600,400,C.gray],["粗利",400,0,C.g],["販管費",250,150,C.gray],["営業利益",150,0,C.o]].map(([l, v, base, c], i) => R(14 + i * 60, 130 - (base + v) / 1000 * 110, 44, v / 1000 * 110, c, {op:.85, rx:3}) + T(36 + i * 60, 146, l, {fs:10})).join(""), "利益の段階"),
    reorder: svg(120, `<polyline points="20,20 90,90 90,20 160,90 160,20 230,90 230,20 300,90" fill="none" stroke="${C.b}" stroke-width="3"/>` + L(20, 62, 300, 62, C.r, 2, "6 4") + T(300, 56, "発注点", {fs:11, c:C.r, a:"end"}) + L(20, 90, 300, 90, C.gray, 1.5, "3 3") + T(300, 106, "安全在庫", {fs:11, c:C.gray, a:"end"}) + T(110, 112, "在庫が発注点まで減ったら注文", {fs:11}), "定量発注の在庫"),
    image: svg(100, Array.from({length:24}, (_, i) => R(20 + (i % 6) * 18, 10 + Math.floor(i / 6) * 18, 16, 16, ["#2b62cf","#0e7490","#c98a0b","#d0405a"][i % 4], {op:.8, rx:2})).join("") + T(220, 36, "横 × 縦 の点の数", {fs:12}) + T(220, 58, "× 1点の色のビット数", {fs:12}) + T(220, 82, "÷ 8 でバイト", {fs:12, c:C.r}), "画像のデータ量"),
    sound: svg(100, `<path d="M10 50 Q40 10 70 50 T130 50 T190 50" fill="none" stroke="${C.t}" stroke-width="2"/>` + [0,1,2,3,4,5,6,7,8].map(i => L(10 + i * 22.5, 50, 10 + i * 22.5, 50 - 30 * Math.sin(i * 22.5 / 60 * Math.PI), C.o, 3)).join("") + T(260, 36, "1秒に測る回数", {fs:11}) + T(260, 54, "× 1回のビット数", {fs:11}) + T(260, 72, "× 秒数", {fs:11}), "音声の標本化")
  };
})();

/* 問題文にこの言葉が出たら、この公式を「つながる知識」として出す */
const FORMULA_KW = {unit:["Mビット/秒","Mバイト"], bin:["2進数"], nbit:["ビットで表","種類を区別"], comp2:["補数"], shift:["シフト"], prob:["確率"], expect:["期待値"],
  bsearch:["2分探索","二分探索"], sound:["サンプリング","標本化","量子化"], image:["画素","ピクセル"], mips:["MIPS"], cputime:["CPI","クロック周波数"], cache:["キャッシュ","ヒット率"],
  disk:["シーク","回転待ち"], avail:["稼働率","MTBF","MTTR"], serial:["直列"], parallel:["並列に接続","並列接続","並列の"], mm1:["待ち行列","M/M/1","利用率"], raid:["RAID"],
  trans:["伝送効率","転送時間","伝送時間"], hosts:["サブネット","ホストアドレス","ホストに割り当て"], lineuse:["回線利用率"], evm:["EVM","アーンドバリュー","CPI（コスト"], pert:["三点見積"],
  manmonth:["人月","工数"], cp:["クリティカルパス","アローダイアグラム"], fp:["ファンクションポイント"], bep:["損益分岐"], profit:["変動費","固定費"], pl:["営業利益","経常利益","売上総利益"],
  cogs:["売上原価","期首","期末の在庫"], ratio:["流動比率","自己資本比率","ROE","ROA"], dep:["減価償却","定額法"], reorder:["発注点","定量発注"], roi:["ROI","投資利益率"]};
FORMULAS_REF.forEach(f => f.kw = FORMULA_KW[f.id] || []);

(function(){
  if(typeof S === "undefined" || typeof ROUTES === "undefined") return;
  const app = document.getElementById("app");
  const e = s => esc(String(s));
  const catName = id => (FORMULA_CATS.find(c => c[0] === id) || [, ""])[1];
  const F = {q:"", cat:"all", lv:"all"};

  /* 式を見やすく：「／」で区切った式を1行ずつ、記号（＝ × ÷ ＋ −）を色分け */
  function exprHTML(s){
    return String(s).split("／").map(x => `<span class="fx-line">${e(x.trim()).replace(/(＝|×|÷|＋|−)/g, '<b class="fx-op">$1</b>')}</span>`).join("");
  }
  function card(f, compact){
    const L = FORMULA_LV[f.lv];
    return `<article class="fm-card" id="fm-${f.id}">
      <div class="fm-top"><span class="tcat">${e(catName(f.cat))}</span><span class="fm-lv ${L.cls}" title="${e(L.desc)}">${L.mark} ${L.label}</span></div>
      <h3>${e(f.name)}</h3>
      <div class="fm-expr">${exprHTML(f.expr)}</div>
      ${FIG[f.id] ? `<div class="fm-figbox">${FIG[f.id]}</div>` : ""}
      <details class="fm-more"${compact ? "" : " open"}><summary>使う場面・解き方の例を見る</summary>
        <dl class="fm-dl"><dt>使う場面</dt><dd>${e(f.when)}</dd><dt>なぜこの式？</dt><dd>${e(f.why)}</dd></dl>
        <div class="fm-ex"><b>使う問題</b><p>${e(f.ex.q)}</p><ol>${f.ex.steps.map(s => `<li>${e(s)}</li>`).join("")}</ol><p class="fm-ans">答え：<b>${e(f.ex.a)}</b></p></div>
        <p class="fm-trap"><b>よくある間違い</b>${e(f.trap)}</p>
      </details>
      ${typeof lvHTML === "function" ? lvHTML("f:" + f.id, compact) : ""}
    </article>`;
  }
  function filtered(){
    const q = F.q.trim().toLowerCase();
    let L = FORMULAS_REF.filter(f => (F.cat === "all" || f.cat === F.cat) && (F.lv === "all" || f.lv === F.lv) && (!q || (f.name + f.expr + f.when + f.why).toLowerCase().includes(q)));
    if(typeof lvSort === "function") L = lvSort(L, f => "f:" + f.id);
    return L;
  }
  function controls(){
    return `<input type="search" class="search fm-q" placeholder="例：稼働率、転送、利益" aria-label="公式を検索" value="${e(F.q)}">
      <div class="chips fm-cats"><button type="button" class="chipbtn" data-cat="all" aria-pressed="${F.cat === "all"}">すべて</button>${FORMULA_CATS.map(([id, n]) => `<button type="button" class="chipbtn" data-cat="${id}" aria-pressed="${F.cat === id}">${n}</button>`).join("")}</div>
      <div class="chips fm-lvs"><button type="button" class="chipbtn" data-lv="all" aria-pressed="${F.lv === "all"}">覚え方：すべて</button>${Object.entries(FORMULA_LV).map(([k, L]) => `<button type="button" class="chipbtn ${L.cls}" data-lv="${k}" aria-pressed="${F.lv === k}">${L.mark} ${L.label}</button>`).join("")}</div>`;
  }
  function wire(root, draw){
    root.querySelector(".fm-q").oninput = ev => { F.q = ev.target.value; draw(); };
    root.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { F.cat = b.dataset.cat; root.querySelectorAll("[data-cat]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
    root.querySelectorAll(".fm-lvs [data-lv]").forEach(b => b.onclick = () => { F.lv = b.dataset.lv; root.querySelectorAll(".fm-lvs [data-lv]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
  }

  /* ---------- 公式ずかんの画面 ---------- */
  function render(){
    app.innerHTML = pageHead("公式ずかん", "計算問題で使う公式を、覚え方の区分・使う場面・例題つきでまとめました。", "happy");
    const top = document.createElement("section");
    top.className = "panel";
    top.innerHTML = `<div class="fm-legend">${Object.values(FORMULA_LV).map(L => `<p><span class="fm-lv ${L.cls}">${L.mark} ${L.label}</span>${e(L.desc)}</p>`).join("")}</div>
      <p class="small muted">計算問題を解いている途中でも、右下の「公式」ボタンからすぐ開けます。</p>${controls()}`;
    app.appendChild(top);
    const list = document.createElement("div");
    list.className = "fm-list";
    app.appendChild(list);
    const draw = () => { const L = filtered(); list.innerHTML = L.length ? L.map(f => card(f, true)).join("") : `<p class="panel small muted">見つかりませんでした。</p>`; };
    wire(top, draw);
    draw();
  }
  ROUTES.formula = render;

  /* ---------- どこでも開ける「公式」ボタン ---------- */
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "formula-fab"; fab.textContent = "公式";
  fab.setAttribute("aria-label", "公式ずかんをこの画面のまま開く");
  document.body.appendChild(fab);
  const dlg = document.createElement("dialog");
  dlg.className = "formula-dialog";
  dlg.setAttribute("aria-label", "公式ずかん");
  document.body.appendChild(dlg);
  const openDlg = () => {
    dlg.innerHTML = `<div class="fd-head"><h2>公式ずかん</h2><button type="button" class="btn" data-x>閉じる</button></div>${controls()}<div class="fm-list"></div><button type="button" class="btn wide" data-page>公式ずかんのページを開く</button>`;
    const list = dlg.querySelector(".fm-list");
    const draw = () => { const L = filtered(); list.innerHTML = L.length ? L.map(f => card(f, true)).join("") : `<p class="small muted">見つかりませんでした。</p>`; };
    wire(dlg, draw); draw();
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    dlg.querySelector("[data-page]").onclick = () => { dlg.close(); go("#formula"); };
    try{ dlg.showModal(); }catch(x){ dlg.setAttribute("open", ""); }
  };
  fab.onclick = () => openDlg();
  /* 問題の解説から、画面を離れずに1つの公式だけをのぞく */
  window.FORMULA_PEEK = id => {
    const f = FORMULAS_REF.find(x => x.id === id); if(!f) return;
    F.q = f.name; F.cat = "all"; F.lv = "all";
    openDlg();
    const c = dlg.querySelector("#fm-" + id); if(c){ c.querySelector("details").open = true; }
  };
  dlg.addEventListener("click", ev => { if(ev.target === dlg) dlg.close(); });
  /* 計算に関係する画面でだけ表示する */
  const upd = () => { const h = location.hash || "#home"; fab.hidden = h === "#formula" || !/^#(drill|practice|test|review|notebook|play|mock|lesson-)/.test(h); };
  addEventListener("hashchange", upd); upd();

  /* メニュー・すぐ飛ぶ・理解度リストとつなぐ */
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#formula")){
    const k = MENU.findIndex(m => m.go === "#drill");
    MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#formula", icon:"式", title:"公式ずかん", color:"#0e7490", sub:() => `${FORMULAS_REF.length}の公式・覚え方の区分と例題つき`});
  }
  window.FORMULA_OPEN = id => { F.q = ""; F.cat = "all"; F.lv = "all"; go("#formula"); setTimeout(() => { const el = document.getElementById("fm-" + id); if(el){ el.querySelector("details").open = true; el.scrollIntoView({block:"start"}); el.classList.add("jflash"); setTimeout(() => el.classList.remove("jflash"), 2200); } }, 150); };
})();
