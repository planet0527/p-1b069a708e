/* 第13弾：CIDRを求める問題（4テーマ＋計算1）と、問題演習にあって総まとめになかったテーマ */
(() => {
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
/* IPアドレスの計算 */
const toInt = s => s.split(".").reduce((a, x) => a * 256 + Number(x), 0);
const toIp = v => [24, 16, 8, 0].map(k => Math.floor(v / 2 ** k) % 256).join(".");
const maskInt = p => p === 0 ? 0 : (2 ** 32 - 2 ** (32 - p));
const netOf = (v, p) => Math.floor(v / 2 ** (32 - p)) * 2 ** (32 - p);
const b8 = v => v.toString(2).padStart(8, "0");
const octIdx = p => Math.min(3, Math.floor(p / 8));   // 境目があるオクテット（0〜3）
let R9;
const again = id => R9.find(x => x.id === id).gen({ri, pick});

R9 = [
{id:"cidrnet", cat:"nw", name:"IPアドレスとプレフィックス長から、ネットワークアドレスをCIDR表記で求める", fig:"表",
 expr:"ネットワークアドレス ＝ IPアドレス AND サブネットマスク。境目のあるオクテットだけ2進数にして、ホスト部を0にする → 「ネットワークアドレス/プレフィックス長」",
 why:"CIDR（クラスレスアドレッシング）は、8ビット単位にとらわれずにネットワーク部の長さを決める。/20 なら3つ目の数の途中に境目がある。",
 trap:"境目が8ビットの区切りにあると思い込み、3つ目の数をそのまま残す（/24 のように計算する）。",
 gen(){ const p = pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28]), base = pick(["172.16","10.20","192.168"]);
  const ip = `${base}.${ri(1, 254)}.${ri(1, 254)}`, v = toInt(ip), net = netOf(v, p), k = octIdx(p), oc = Math.floor(v / 2 ** (24 - 8 * k)) % 256, mo = Math.floor(maskInt(p) / 2 ** (24 - 8 * k)) % 256;
  const ans = `${toIp(net)}/${p}`;
  if(net === netOf(v, 24) && p < 24) return again("cidrnet");
  return {q:`IPアドレス ${ip}/${p} のホストが属するネットワークを、CIDR表記で表したものはどれか。`, table:{head:["", `${k + 1}つ目の数（10進）`, "2進数"], rows:[["IPアドレス", oc, b8(oc)], ["サブネットマスク", mo, b8(mo)], ["AND の結果", "?", "?"]]},
   ans, wrongs:uniq(ans, [`${toIp(netOf(v, p < 24 ? 24 : 32))}/${p}`, `${ip}/${p}`, `${toIp(netOf(v, p + 1))}/${p}`, `${toIp(netOf(v, p - 1))}/${p}`, `${toIp(netOf(v, 24))}/24`, `${toIp(net + 2 ** (32 - p))}/${p}`, `${toIp(Math.max(0, net - 2 ** (32 - p)))}/${p}`, `${toIp(netOf(v, p + 2))}/${p}`]).slice(0, 3),
   steps:[`/${p} → ${k + 1}つ目の数は先頭 ${p - 8 * k} ビットがネットワーク部（マスク ${mo}）`, `${b8(oc)} AND ${b8(mo)} ＝ ${b8(oc & mo)}（${oc & mo}）`, `後ろの数は0 → ${ans}`]}; }},
{id:"cidrrange", cat:"nw", name:"アドレスの範囲を、CIDR表記で表す", fig:"表",
 expr:"アドレスの個数 ＝ 2ⁿ のとき、プレフィックス長 ＝ 32 − n。先頭のアドレスがその個数の倍数（区切り）になっていることを確かめる",
 why:"「この範囲を1つの経路でまとめて書きたい」ときに使う。ルータの設定やファイアウォールのルールで出てくる。",
 trap:"アドレスの個数からホスト数（−2）を考えてしまう。終わりのアドレスを使って書く。",
 gen(){ const p = pick([20, 21, 22, 23, 25, 26, 27, 28]), size = 2 ** (32 - p), base = toInt(`192.168.${ri(0, 255)}.0`), start = netOf(base + ri(0, 2 ** 12), p), end = start + size - 1;
  const ans = `${toIp(start)}/${p}`;
  return {q:`次の範囲のアドレスをすべて含み、それ以外を含まないネットワークを、CIDR表記で表したものはどれか。`, table:{head:["","アドレス"], rows:[["先頭", toIp(start)], ["最後", toIp(end)], ["個数", size.toLocaleString("ja-JP")]]},
   ans, wrongs:uniq(ans, [`${toIp(start)}/${p + 1}`, `${toIp(start)}/${p - 1}`, `${toIp(end)}/${p}`, `${toIp(start)}/${32 - Math.log2(size - 2 > 0 ? size : 2) + 1}`, `${toIp(start)}/${p + 2}`]).slice(0, 3),
   steps:[`個数 ${size} ＝ 2^${32 - p}`, `プレフィックス長 ＝ 32 − ${32 - p} ＝ ${p}`, `先頭 ${toIp(start)} は ${size} の区切り → ${ans}`]}; }},
{id:"cidrsum", cat:"nw", name:"複数のネットワークを1つのCIDRに集約する", fig:"表",
 expr:"並んだネットワークの数 ＝ 2ᵏ で、先頭がその区切りなら、プレフィックス長を k だけ短くした1つの経路にまとめられる",
 why:"経路をまとめる（集約する）と、ルータの経路表が小さくなる。共通している先頭のビットの長さが、まとめた経路のプレフィックス長。",
 trap:"まとめる数が4つなのに /24 から 4 引いて /20 にしてしまう（2² ＝ 4 なので引くのは 2）。",
 gen(){ const k = pick([1, 2, 3]), cnt = 2 ** k, a = pick(["10.1","172.20","192.168"]), third = Math.floor(ri(0, 248) / cnt) * cnt;
  const L = [...Array(cnt)].map((_, i) => `${a}.${third + i}.0/24`), ans = `${a}.${third}.0/${24 - k}`;
  return {q:`次の${cnt}つのネットワークへの経路を、ちょうど1つの経路に集約したものはどれか。`, table:{head:["経路"], rows:L.map(x => [x])},
   ans, wrongs:uniq(ans, [`${a}.${third}.0/${24 - cnt}`, `${a}.${third}.0/${24 - k + 1}`, `${a}.${third}.0/${24 - k - 1}`, `${a}.0.0/16`, `${a}.${third + cnt - 1}.0/${24 - k}`]).slice(0, 3),
   steps:[`${cnt}つ ＝ 2^${k} → プレフィックス長を ${k} 短く：24 − ${k} ＝ ${24 - k}`, `3つ目の数 ${third} は ${cnt} の倍数 → 区切りになっている`, `→ ${ans}`]}; }},
{id:"cidrhosts", cat:"nw", name:"CIDR表記から、ホストに割り当てられるアドレスの範囲", fig:"表",
 expr:"ネットワークアドレス（ホスト部が全部0）と、ブロードキャストアドレス（ホスト部が全部1）は使えない → 使える範囲は その間",
 why:"ネットワーク自体を表すアドレスと、全員あてのアドレスは、機器に割り当てられない。",
 trap:"ネットワークアドレスやブロードキャストアドレスまで範囲に入れる。",
 gen(){ const p = pick([25, 26, 27, 28, 29]), size = 2 ** (32 - p), net = netOf(toInt(`192.168.${ri(0, 255)}.${ri(0, 255)}`), p), bc = net + size - 1, kind = pick(["範囲","ブロードキャスト"]);
  const rng = (x, y) => `${toIp(x)} 〜 ${toIp(y)}`, ans = kind === "範囲" ? rng(net + 1, bc - 1) : toIp(bc);
  const wr = kind === "範囲" ? [rng(net, bc), rng(net + 1, bc), rng(net, bc - 1), rng(net + 1, bc + 1)] : [toIp(net), toIp(bc - 1), toIp(net + size), toIp(netOf(net, 24) + 255)];
  return {q:kind === "範囲" ? `ネットワーク ${toIp(net)}/${p} で、ホストに割り当てられるアドレスの範囲はどれか。` : `ネットワーク ${toIp(net)}/${p} のブロードキャストアドレスはどれか。`, table:{head:["プレフィックス長","アドレスの個数"], rows:[[`/${p}`, size]]},
   ans, wrongs:uniq(ans, wr).slice(0, 3), steps:[`アドレスは ${size} 個：${toIp(net)}（ネットワークアドレス）〜 ${toIp(bc)}（ブロードキャスト）`, kind === "範囲" ? `両端を除いて ${ans}` : `ホスト部が全部1 → ${ans}`]}; }},
{id:"iprterm", cat:"st", name:"知的財産権の存続期間から、権利が切れる年", fig:"表",
 expr:"特許権：出願から20年／実用新案権：出願から10年／意匠権：出願から25年／商標権：登録から10年（更新できる）／著作権：作者の死後70年",
 why:"権利が切れると、だれでも自由に使えるようになる。商標は使い続ける限り守る必要があるので、更新ができる。",
 trap:"特許の期間を「登録から」数える。商標権に更新がないと考える。",
 gen(){ const R = [["特許権","出願", 20], ["実用新案権","出願", 10], ["意匠権","出願", 25], ["商標権","登録", 10]], r = pick(R), y = ri(2015, 2025), ans = y + r[2];
  return {q:`${y}年に${r[1]}した${r[0]}は、原則として何年まで続くか（延長・更新はしないものとする）。`, table:{head:["権利","数えはじめ","期間"], rows:R.map(x => [x[0], x[1], `${x[2]}年`])},
   ans:`${ans}年`, wrongs:uniq(`${ans}年`, R.map(x => `${y + x[2]}年`).concat([`${y + 70}年`, `${ans + 5}年`])).slice(0, 3), steps:[`${r[0]}は${r[1]}から${r[2]}年`, `${y} ＋ ${r[2]} ＝ ${ans}年`]}; }},
{id:"erclass", cat:"db", name:"E-R図の多重度（1対多・多対多）を読み取る", fig:"表",
 expr:"「Aの1件に、Bが何件対応するか」と「Bの1件に、Aが何件対応するか」の両方を考える。両方とも複数なら多対多（関係データベースでは間に表をはさむ）",
 why:"多重度でどの表に外部キーを置くかが決まる。多対多は、そのままでは表にできないので、連関エンティティ（明細の表など）を作る。",
 trap:"片方の向きだけで判断する。",
 gen(){ const E = [["社員と社員証","1人の社員は社員証を1枚持ち、1枚の社員証は1人の社員のもの","1対1"],["顧客と注文","1人の顧客は複数の注文をし、1件の注文は1人の顧客が行う","1対多"],["部署と社員","1つの部署に複数の社員が所属し、1人の社員は1つの部署に所属する","1対多"],["学生と講義","1人の学生は複数の講義をとり、1つの講義は複数の学生がとる","多対多"],["商品と注文","1件の注文に複数の商品が入り、1つの商品は複数の注文に入る","多対多"]];
  const e = pick(E);
  return {q:`「${e[1]}」という${e[0]}の関係の多重度はどれか。`, table:{head:["多重度","意味"], rows:[["1対1","どちらから見ても1件"], ["1対多","片方から見ると複数、もう片方から見ると1件"], ["多対多","どちらから見ても複数"]]},
   ans:e[2], wrongs:["1対1","1対多","多対多","多対1（向きを逆にしたもの）"].filter(x => x !== e[2]).slice(0, 3), steps:[`${e[0]}：${e[1]}`, `→ ${e[2]}`]}; }},
{id:"umldiag", cat:"dev", name:"UMLの図の種類を見分ける", fig:"表",
 expr:"クラス図：クラスと関係（構造）／ユースケース図：利用者とシステムの機能／シーケンス図：オブジェクト間のメッセージを時間の順に／アクティビティ図：処理の流れ（分岐・並行）／ステートマシン図：状態とその移り変わり",
 why:"同じシステムでも、何を伝えたいか（構造・機能・やり取りの順番・流れ・状態）で使う図が違う。",
 trap:"シーケンス図とアクティビティ図を取り違える。",
 gen(){ const E = [["システムを構成するクラスと、その属性・操作・クラス間の関係を表す","クラス図"],["利用者（アクター）がシステムで何ができるかを表す","ユースケース図"],["オブジェクトどうしのメッセージのやり取りを、時間の順に表す","シーケンス図"],["業務や処理の流れを、分岐や並行処理も含めて表す","アクティビティ図"],["1つのオブジェクトの状態と、イベントによる状態の移り変わりを表す","ステートマシン図"]];
  const e = pick(E);
  return {q:`「${e[0]}」UMLの図はどれか。`, table:{head:["図","表すもの"], rows:[["クラス図","構造"], ["ユースケース図","機能と利用者"], ["シーケンス図","やり取りの順番"], ["アクティビティ図","処理の流れ"], ["ステートマシン図","状態の移り変わり"]]},
   ans:e[1], wrongs:E.map(x => x[1]).filter(x => x !== e[1]).slice(0, 3), steps:[`→ ${e[1]}`]}; }},
];
if(typeof CB_TABLE !== "undefined") R9.forEach(x => { if(!CB_TABLE.some(y => y.id === x.id)) CB_TABLE.push(x); });

/* ===== 計算：サブネットマスクからプレフィックス長 ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"maskprefix", cat:"nw", lv:"make", name:"サブネットマスクからプレフィックス長（CIDR）へ", expr:"プレフィックス長 ＝ サブネットマスクの「1」のビットの数。255 は8個、254→7、252→6、248→5、240→4、224→3、192→2、128→1",
   when:"「サブネットマスク 255.255.240.0 をCIDRのプレフィックス長で表すと」。", why:"同じネットワークの大きさを、マスク（10進数4つ）でも /n（1の数）でも書ける。CIDR表記のほうが短い。",
   ex:{q:"255.255.240.0", steps:["255 → 8個、255 → 8個","240 ＝ 11110000 → 4個","8 ＋ 8 ＋ 4"], a:"/20"}, trap:"0 の数を数えてしまう。", kw:["CIDR","プレフィックス長","サブネットマスク"]},
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const G = {
  maskprefix(){ const p = pick([16, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30]), m = toIp(maskInt(p)), rev = Math.random() < .4;
    if(rev) return {q:`プレフィックス長 /${p} のサブネットマスクで、ホスト部は何ビットか。`, ans:`${32 - p}ビット`, wrongs:uniq(`${32 - p}ビット`, [`${p}ビット`, `${32 - p + 1}ビット`, `${32 - p - 1}ビット`, `${p - 8}ビット`]).slice(0, 3), steps:[`32 − ${p} ＝ ${32 - p}ビット`]};
    return {q:`サブネットマスク ${m} を、CIDRのプレフィックス長で表すと？`, ans:`/${p}`, wrongs:uniq(`/${p}`, [`/${32 - p}`, `/${p + 1}`, `/${p - 1}`, `/${Math.floor(p / 8) * 8}`, `/${p + 2}`, `/${p - 2}`]).slice(0, 3),
      steps:[m.split(".").map(x => `${x}（${b8(+x).replace(/0+$/, "") || "0"}…）`).join("、"), `1の数を足す → /${p}`]}; },
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
if(typeof FIG !== "undefined" && !FIG.maskprefix){
  const C = {b:"#2b62cf", r:"#d0405a", gray:"#94a3b8"};
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" text-anchor="middle" fill="${o.c || "currentColor"}" font-weight="600">${s}</text>`;
  const bits = [...Array(32)].map((_, i) => `<rect x="${16 + i * 9}" y="34" width="8" height="18" rx="2" fill="${i < 20 ? C.b : C.gray}" fill-opacity="${i < 20 ? .85 : .4}"/>`).join("");
  FIG.maskprefix = `<svg class="fm-fig" viewBox="0 0 320 100" role="img" aria-label="サブネットマスクとプレフィックス長">${T(160, 24, "255 . 255 . 240 . 0", {fs:13})}${bits}${T(106, 70, "1 が 20個 → /20", {fs:12, c:C.r})}${T(250, 70, "0 が12個（ホスト部）", {fs:10})}${T(160, 92, "11111111.11111111.11110000.00000000", {fs:9})}</svg>`;
}
})();
