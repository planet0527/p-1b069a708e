/* 仕分けゲームの「まぎらわしい用語の組」に出てくる用語を、用語ずかん・単語カード・略語ずかんにも入れる。
   ・略語ずかん：まだない略語に、正式名称と意味を足す（下の表）
   ・用語ずかん（単語カードも同じデータ）：まだない用語を、組の説明をもとに自動で足す。
     「問題」「課題」のように短くて一般的な名前は、組の名前を（ ）で添えて区別する。 */
(() => {
const GL_ADD = {
"IaC":["Infrastructure as Code","インフラの構成をコードで管理すること"],
"TCO":["Total Cost of Ownership","導入から廃棄までの総費用"],
"OEM":["Original Equipment Manufacturing","相手先のブランドで製品を作ること"],
"ODM":["Original Design Manufacturing","相手先ブランドの製品を設計から製造まで請け負うこと"],
"EMS":["Electronics Manufacturing Service","電子機器の製造を請け負うサービス"],
"RFM":["Recency, Frequency, Monetary","最終購買日・購買頻度・購買金額で顧客を分析する方法"],
"CISC":["Complex Instruction Set Computer","複雑な命令を多く持つCPUの設計"],
"RISC":["Reduced Instruction Set Computer","単純な命令に絞ったCPUの設計"],
"PROM":["Programmable ROM","一度だけ書き込めるROM"],
"EPROM":["Erasable Programmable ROM","紫外線で消して書き直せるROM"],
"EEPROM":["Electrically Erasable Programmable ROM","電気で消して書き直せるROM"],
"CA":["Certification Authority","認証局（電子証明書を発行する）"],
"RA":["Registration Authority","登録局（申込者の本人確認をする）"],
"VA":["Validation Authority","検証局（証明書の有効性に答える）"],
"BtoB":["Business to Business","企業間の取引"],
"BtoC":["Business to Consumer","企業と消費者の取引"],
"CtoC":["Consumer to Consumer","消費者どうしの取引"],
"BtoG":["Business to Government","企業と行政の取引"],
"SATA":["Serial ATA","HDDやSSDをつなぐ一般的な規格"],
"NVMe":["Non-Volatile Memory Express","SSDを高速につなぐ規格"],
"SAS":["Serial Attached SCSI","サーバ向けの記憶装置の接続規格"],
"VDI":["Virtual Desktop Infrastructure","デスクトップ仮想化"],
"MIMO":["Multiple-Input Multiple-Output","複数のアンテナで同時に送受信する技術"],
"SSO":["Single Sign-On","一度のログインで複数のシステムを使えること"],
"SAML":["Security Assertion Markup Language","認証の結果をやり取りするXMLの規格"],
"OSINT":["Open Source Intelligence","公開情報を集めて分析すること"],
"3PL":["Third-Party Logistics","物流業務をまとめて外部に任せること"],
"HSV":["Hue, Saturation, Value","色合い・あざやかさ・明るさで色を表す方式"],
"CMYK":["Cyan, Magenta, Yellow, Key plate (Black)","印刷で使う、インク4色で色を表す方式"],
"TPM":["Trusted Platform Module","暗号の鍵などを安全に保管する、基板上のセキュリティチップ"],
"HSM":["Hardware Security Module","暗号の鍵の生成・保管を専門に行う装置"],
"SLO":["Service Level Objective","サービスの品質の目標値"],
"SLI":["Service Level Indicator","サービスの品質を測る指標"],
"PoC":["Proof of Concept","概念実証（実現できるかを小さく試す）"],
"MVP":["Minimum Viable Product","価値を届けられる最小限の製品"],
"IRR":["Internal Rate of Return","内部収益率"],
"NPV":["Net Present Value","正味現在価値"],
"BSC":["Balanced Scorecard","バランススコアカード（4つの視点で評価する手法）"],
"CPA":["Cost Per Acquisition","成果（購入・申込み）1件あたりの広告費"],
"NPS":["Net Promoter Score","顧客が人に勧めたいかを数値化した指標"],
"LTV":["Life Time Value","顧客生涯価値（1人の客が取引の間にもたらす価値）"],
"CRC": [
"Cyclic Redundancy Check",
"巡回冗長検査（割り算の余りで誤りを見つける）"
],
"NAND": [
"Not AND",
"否定論理積（ANDの結果を反転）"
],
"NOR": [
"Not OR",
"否定論理和（ORの結果を反転）"
],
"LRU": [
"Least Recently Used",
"最も長く使われていないものを追い出す方式"
],
"LFU": [
"Least Frequently Used",
"使われた回数が最も少ないものを追い出す方式"
],
"FLOPS": [
"Floating-point Operations Per Second",
"1秒間に実行できる浮動小数点演算の回数"
],
"HDMI": [
"High-Definition Multimedia Interface",
"映像と音声を1本でつなぐ規格"
],
"RAID6": [
"Redundant Arrays of Independent Disks level 6",
"2つのパリティで2台同時の故障に耐える方式"
],
"CISO": [
"Chief Information Security Officer",
"最高情報セキュリティ責任者"
],
"COCOMO": [
"Constructive Cost Model",
"開発規模から工数を見積もるモデル"
],
"RTO": [
"Recovery Time Objective",
"目標復旧時間（どれだけの時間で戻すか）"
],
"RPO": [
"Recovery Point Objective",
"目標復旧時点（どの時点のデータまで戻すか）"
],
"O2O": [
"Online to Offline",
"ネットから実店舗へ客を呼ぶ仕組み"
],
"BPO": [
"Business Process Outsourcing",
"業務の一部をまとめて外部に委託すること"
],
"CSF": [
"Critical Success Factor",
"重要成功要因"
],
"EUC-JP": [
"Extended UNIX Code - Japanese",
"UNIXで使われた日本語の文字コード"
],
"JPEG": [
"Joint Photographic Experts Group",
"写真向けの非可逆圧縮の画像形式"
],
"PNG": [
"Portable Network Graphics",
"可逆圧縮の画像形式（透過も使える）"
],
"GIF": [
"Graphics Interchange Format",
"256色までの画像形式（アニメーションも可）"
],
"MP3": [
"MPEG-1 Audio Layer-3",
"音声の非可逆圧縮形式"
],
"MPEG": [
"Moving Picture Experts Group",
"動画の圧縮形式の規格"
],
"WPA2": [
"Wi-Fi Protected Access 2",
"無線LANの暗号化規格（AESを使う）"
],
"WPA3": [
"Wi-Fi Protected Access 3",
"WPA2の後継の無線LANの暗号化規格"
],
"5G": [
"5th Generation",
"第5世代移動通信システム（高速・大容量・低遅延・多数接続）"
],
"OP25B": [
"Outbound Port 25 Blocking",
"迷惑メール対策で、外部の25番ポートへの送信を止める"
],
"PV": [
"Planned Value",
"計画価値（予定していた作業の予算）"
],
"EV": [
"Earned Value",
"出来高（終わった作業の予算上の価値）"
],
"AC": [
"Actual Cost",
"実コスト（実際にかかった費用）"
],
"DtoC": [
"Direct to Consumer",
"メーカーが自社サイトなどで消費者に直接売る"
],
"OMO": [
"Online Merges with Offline",
"ネットと店を区別せず一体の体験にする考え方"
],
"DMA": [
"Direct Memory Access",
"CPUを通さず、装置と主記憶の間で直接データを転送する"
],
"DCL": [
"Data Control Language",
"データ制御言語（権限の付与など）"
],
"CRL": [
"Certificate Revocation List",
"証明書失効リスト"
],
"OCSP": [
"Online Certificate Status Protocol",
"証明書が失効していないかをその場で問い合わせる手順"
],
"OLA": [
"Operational Level Agreement",
"サービス提供者の社内部門どうしの合意"
],
"UC": [
"Underpinning Contract",
"サービスを支える外部の業者との契約"
],
"DAS": [
"Direct Attached Storage",
"サーバに直接つないだ記憶装置"
],
"IP-VPN": [
"Internet Protocol Virtual Private Network",
"通信事業者の閉じた網を使うVPN"
],
"SSL-VPN": [
"Secure Sockets Layer VPN",
"ブラウザで使えるSSL/TLSを使ったVPN"
],
"CVE": [
"Common Vulnerabilities and Exposures",
"脆弱性に付ける世界共通の識別番号"
],
"ISMAP": [
"Information system Security Management and Assessment Program",
"政府が使うクラウドサービスの安全性評価制度"
],
"OJT": [
"On the Job Training",
"職場で実際の仕事をしながら教える育成方法"
],
"Off-JT": [
"Off the Job Training",
"職場を離れた研修で教える育成方法"
],
"SISD": [
"Single Instruction Single Data",
"1つの命令で1つのデータを処理する方式"
],
"SIMD": [
"Single Instruction Multiple Data",
"1つの命令で複数のデータを同時に処理する方式"
],
"MIMD": [
"Multiple Instruction Multiple Data",
"複数の命令で複数のデータを同時に処理する方式"
],
"MISD": [
"Multiple Instruction Single Data",
"複数の命令で1つのデータを処理する方式"
],
"CSS": [
"Cascading Style Sheets",
"Webページの見た目（色・配置）を指定する言語"
],
"AES": [
"Advanced Encryption Standard",
"現在の標準の共通鍵暗号"
],
"RSA": [
"Rivest–Shamir–Adleman",
"素因数分解の難しさを使う公開鍵暗号"
],
"SHA-256": [
"Secure Hash Algorithm 256-bit",
"256ビットのハッシュ値を作るハッシュ関数"
],
"dpi": [
"dots per inch",
"1インチあたりの点の数（印刷・読取りの細かさ）"
],
"ppi": [
"pixels per inch",
"1インチあたりの画素の数（画面の細かさ）"
],
"fps": [
"frames per second",
"1秒あたりのコマ数（動画のなめらかさ）"
],
"bps": [
"bits per second",
"1秒あたりに送れるビット数（通信速度）"
],
"BCM": [
"Business Continuity Management",
"事業継続マネジメント"
],
"BIA": [
"Business Impact Analysis",
"事業影響度分析"
],
"FPGA": [
"Field-Programmable Gate Array",
"買った後で回路を書き換えられる集積回路"
],
"ASIC": [
"Application Specific Integrated Circuit",
"特定用途向けの専用集積回路"
],
"SoC": [
"System on a Chip",
"CPUなど多くの機能を1つのチップにまとめたもの"
],
"IPv4": [
"Internet Protocol version 4",
"32ビットのアドレスを使うIP"
],
"IPv6": [
"Internet Protocol version 6",
"128ビットのアドレスを使うIP"
],
"MVNO": [
"Mobile Virtual Network Operator",
"回線を借りてサービスを提供する仮想移動体通信事業者"
],
"BIOS": [
"Basic Input/Output System",
"電源投入後に機器を点検しOSを起動させるソフト"
],
"UEFI": [
"Unified Extensible Firmware Interface",
"BIOSの後継の起動用ソフトの規格"
],
"OMR": [
"Optical Mark Reader",
"マークシートを読み取る装置"
],
"CAE": [
"Computer Aided Engineering",
"コンピュータで強度などを計算し設計を検証すること"
],
"EOS": [
"Electronic Ordering System",
"電子発注システム"
],
"EDI": [
"Electronic Data Interchange",
"企業間で取引データを決まった形式でやり取りすること"
],
"RAG": [
"Retrieval-Augmented Generation",
"検索した資料をもとに生成AIに答えさせる方法"
],
"NFV": [
"Network Functions Virtualization",
"ネットワーク機器の機能をソフトウェアで実現すること"
],
"VoIP": [
"Voice over Internet Protocol",
"IPネットワークで音声を送る技術"
],
"SIP": [
"Session Initiation Protocol",
"通話の開始・終了などを制御するプロトコル"
],
"RTP": [
"Real-time Transport Protocol",
"音声・映像をリアルタイムに運ぶプロトコル"
],
"PMO": [
"Project Management Office",
"複数のプロジェクトを支援・統括する部門"
],
"CPC": [
"Cost Per Click",
"1クリックあたりの広告費"
],
"LGPL": [
"GNU Lesser General Public License",
"ライブラリとして使うだけならソース公開を求めないGPL系ライセンス"
],
"MUA": [
"Mail User Agent",
"メールソフト（利用者がメールを読み書きする）"
],
"MTA": [
"Mail Transfer Agent",
"メールを転送・中継するサーバのソフト"
],
"MDA": [
"Mail Delivery Agent",
"受け取ったメールをメールボックスに配る"
],
"VRRP": [
"Virtual Router Redundancy Protocol",
"複数のルータを1台に見せて冗長化するプロトコル"
],
"DLP": [
"Data Loss Prevention",
"重要データの持ち出しを検知して止める仕組み"
],
"CASB": [
"Cloud Access Security Broker",
"社員のクラウド利用を可視化・制御する仕組み"
],
"CD": [
"Compact Disc",
"約700MBの光ディスク"
],
"DVD": [
"Digital Versatile Disc",
"片面1層で約4.7GBの光ディスク"
],
"BD": [
"Blu-ray Disc",
"片面1層で約25GBの光ディスク"
],
"CSV": [
"Comma-Separated Values",
"値をカンマで区切ったテキスト形式"
],
"YAML": [
"YAML Ain't Markup Language",
"字下げで階層を表すデータ形式"
],
"JSON": [
"JavaScript Object Notation",
"名前と値の組を入れ子で書くデータ形式"
],
"RIP": [
"Routing Information Protocol",
"ホップ数で経路を決めるルーティングプロトコル"
],
"OSPF": [
"Open Shortest Path First",
"コストで経路を決めるルーティングプロトコル"
],
"BGP": [
"Border Gateway Protocol",
"組織（AS）をまたいで経路を交換するプロトコル"
],
"IPA": [
"Information-technology Promotion Agency",
"情報処理推進機構"
],
"JPCERT/CC": [
"Japan Computer Emergency Response Team Coordination Center",
"JPCERTコーディネーションセンター（事故対応の調整）"
],
"NISC": [
"National center of Incident readiness and Strategy for Cybersecurity",
"内閣サイバーセキュリティセンター（2025年7月に国家サイバー統括室（NCO）へ改組）"
],
"NCO": [
"National Cybersecurity Office",
"国家サイバー統括室（国のサイバー対策の司令塔。2025年7月にNISCから改組）"
],
"TQM": [
"Total Quality Management",
"総合的品質管理"
],
"SDN": [
"Software-Defined Networking",
"ソフトウェアでネットワークを一括制御する考え方"
],
"GPU": [
"Graphics Processing Unit",
"画像処理やAIの大量計算が得意な装置"
],
"CTR": [
"Click Through Rate",
"広告が表示された回数のうちクリックされた割合"
],
"CVR": [
"Conversion Rate",
"訪問者のうち成果（購入など）に至った割合"
],
"CAD": [
"Computer Aided Design",
"コンピュータで図面を設計すること"
],
"CAM": [
"Computer Aided Manufacturing",
"設計データから工作機械を動かして加工すること"
],
"POS": [
"Point of Sale",
"販売時点情報管理"
],
"PSK": [
"Pre-Shared Key",
"事前共有鍵"
],
"GAN": [
"Generative Adversarial Network",
"敵対的生成ネットワーク"
],
"CDN": [
"Content Delivery Network",
"利用者の近くのサーバから内容を届ける仕組み"
]
};
if(typeof GLOSS !== "undefined") Object.entries(GL_ADD).forEach(([k, v]) => { if(!GLOSS[k]) GLOSS[k] = v; });
if(typeof TERMS === "undefined" || typeof DIFF_GROUPS === "undefined") return;
const SEC2C = {basic:"basic", hw:"hw", sys:"hw", db:"db", nw:"nw", sec:"sec", dev:"dev", mgmt:"mgmt", sysst:"st", st:"st"};
const catOf = g => /AI|機械学習|生成AI|ニューラル|データの形|データの活用|データ活用|文章をコンピュータ/.test(g.label) ? "ai"
  : /法律|法$|著作権|知的財産|個人情報|ライセンス|営業秘密|特許|標準|規格|働き方|労働|働く人/.test(g.label) ? "law" : (SEC2C[g.sec] || "basic");
const parts = s => String(s).split(/（|）|\(|\)|・|、|\//).map(x => x.trim()).filter(x => x.length >= 2);
const have = new Set();
TERMS.forEach(t => { have.add(t.t); parts(t.t).forEach(x => have.add(x)); });
const GENERIC = new Set(["リーダ","フォロワ","ニッチャ","チャレンジャ","スコープ","コスト","スケジュール","インスタンス","バイアス"]);
const short = n => { if(/（/.test(n)) return false; return (/^[^A-Za-z0-9]+$/.test(n) && n.length <= 2) || GENERIC.has(n) || (/^[A-Za-z0-9]+$/.test(n) && n.length <= 3 && !(typeof GLOSS !== "undefined" && GLOSS[n])); };
const seen = new Map();
DIFF_GROUPS.forEach(g => g.items.forEach(([n, d]) => { if(!seen.has(n)) seen.set(n, {g, d, also:[]}); else seen.get(n).also.push(g.label); }));
const n0 = TERMS.length;
seen.forEach(({g, d, also}, n) => {
  if(have.has(n) || parts(n).some(x => have.has(x) && x.length >= 3)) return;
  const t = short(n) ? `${n}（${g.label}）` : n;
  if(have.has(t)) return;
  const mates = g.items.map(([x]) => x).filter(x => x !== n);
  const gl = typeof GLOSS !== "undefined" ? GLOSS[n.replace(/（.*?）/g, "")] : null;
  TERMS.push({t, y: gl ? gl[0] : g.label, c: catOf(g), f: 1, d: String(d).replace(/^(.)/, "$1"),
    k: `「${g.label}」の1つ。${mates.length ? "まぎらわしい仲間：" + mates.join("／") : ""}${also.length ? "（「" + also.join("」「") + "」にも出る）" : ""}`, add: 1, game: 1});
  have.add(t); have.add(n);
});
window.TERMS_FROM_GAME = TERMS.length - n0;
})();
