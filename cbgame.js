/* 仕分けゲームの「まぎらわしい用語の組」のうち、計算・読み取り総まとめにまだないものを、
   「説明 → 用語」「用語 → 説明」を選ぶ読み取りのテーマとして足す。
   あわせて、組の中で計算できるもの（F値、CPC・CPA、LTVなど）を公式ずかんに足す。問題はすべてオリジナル。 */
(() => {
const n = x => Number(x).toLocaleString("ja-JP"), rr = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const uniq = (ans, list) => { const out = []; list.forEach(x => { x = String(x); if(x !== String(ans) && !out.includes(x)) out.push(x); }); return out; };

/* ===== 読み取りのテーマ（まぎらわしい用語の組から） ===== */
if(typeof CB_TABLE !== "undefined" && typeof DIFF_GROUPS !== "undefined"){
  const CAT = {basic:"basic", hw:"hw", sys:"sys", db:"db", nw:"nw", sec:"nw", dev:"dev", mgmt:"mgmt", sysst:"st", st:"st"};
  const core = s => String(s).replace(/（.*?）/g, "").trim();
  const text = () => CB_TABLE.map(t => (t.name || "") + " " + (t.expr || "")).join(" ") + " " + (typeof FORMULAS_REF !== "undefined" ? FORMULAS_REF.map(f => f.name + " " + f.expr).join(" ") : "");
  const T = text();
  const bySec = {};
  DIFF_GROUPS.forEach(g => (bySec[CAT[g.sec] || "basic"] ||= []).push(...g.items.map(([x]) => x)));
  DIFF_GROUPS.forEach((g, gi) => {
    const items = g.items.filter(([x, d]) => x && d);
    if(items.length < 2) return;
    const hit = items.filter(([x]) => T.includes(core(x))).length;
    if(hit / items.length >= .5) return;   // すでに総まとめにある組は足さない
    const id = "dg" + gi, cat = CAT[g.sec] || "basic", names = items.map(([x]) => x);
    if(CB_TABLE.some(t => t.id === id)) return;
    CB_TABLE.push({id, cat, name:`${g.label}（${names.map(core).join("・")}）`, fig:"表", game:1,
      expr:items.map(([x, d]) => `${x}：${d}`).join("／"),
      why:`名前が似ていて取り違えやすい組。それぞれ「何をするものか」「何で区別するか」を説明の言葉で押さえておくと、選択肢を見ても迷わない。`,
      trap:`「${names[0]}」と「${names[1]}」を取り違える。`,
      gen(R){
        const rnd = R && R.rnd ? R.rnd : Math.random, pk = a => a[Math.floor(rnd() * a.length)];
        const sh = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const e = pk(items);
        let others = sh(names.filter(x => x !== e[0])).slice(0, 3);
        if(rnd() < .55 || items.length < 4){
          if(others.length < 3) others = others.concat(sh((bySec[cat] || []).filter(x => !names.includes(x) && core(x) !== core(e[0]))).slice(0, 3 - others.length));
          return {q:`次の説明に当てはまるものはどれか。「${e[1]}」`, ans:e[0], wrongs:others, steps:[`「${e[1]}」`, `→ ${e[0]}（${g.label}）`]};
        }
        const wr = sh(items.filter(x => x[0] !== e[0])).slice(0, 3).map(x => x[1]);
        return {q:`「${e[0]}」の説明として適切なものはどれか。`, ans:e[1], wrongs:wr, steps:[`${e[0]}は、${e[1]}`, ...items.filter(x => x[0] !== e[0]).slice(0, 3).map(x => `（${x[0]}は、${x[1]}）`)]};
      }});
  });
}

/* ===== 計算（公式ずかんにもなる） ===== */
if(typeof FORMULAS_REF === "undefined") return;
const CALC = [
  {id:"fscore", cat:"st", lv:"make", name:"F値（適合率と再現率をまとめた値）", expr:"F値 ＝ 2 × 適合率 × 再現率 ÷（適合率 ＋ 再現率）",
   when:"「適合率0.8、再現率0.6のモデルのF値はいくらか」。", why:"適合率と再現率は片方を上げるともう片方が下がりやすい。両方のつり合いを1つの数で見るために、調和平均をとる。",
   ex:{q:"適合率 0.8、再現率 0.6", steps:["2 × 0.8 × 0.6 ＝ 0.96","0.8 ＋ 0.6 ＝ 1.4","0.96 ÷ 1.4"], a:"約0.69"}, trap:"ふつうの平均（足して2で割る）にしてしまう。", kw:["F値","適合率","再現率"]},
  {id:"cpccpa", cat:"st", lv:"make", name:"ネット広告の費用の指標（CPC・CPA）", expr:"CPC ＝ 広告費 ÷ クリック数／CPA ＝ 広告費 ÷ 成果（購入・申込み）の数／CTR ＝ クリック数 ÷ 表示回数／CVR ＝ 成果の数 ÷ クリック数",
   when:"「広告費30万円で、クリック6,000回、購入120件。CPAはいくらか」。", why:"CPCは「1回来てもらうのにいくら」、CPAは「1件の成果にいくら」。同じ広告費でも、何で割るかで意味が変わる。",
   ex:{q:"広告費30万円、クリック6,000回、購入120件", steps:["CPC ＝ 300,000 ÷ 6,000 ＝ 50円","CPA ＝ 300,000 ÷ 120"], a:"CPC 50円、CPA 2,500円"}, trap:"CPAをクリック数で割ってしまう。", kw:["CPC","CPA","クリック単価","広告費"]},
  {id:"ltv", cat:"st", lv:"make", name:"LTV（顧客生涯価値）", expr:"LTV ＝ 1回の平均購入額 × 1年の購入回数 × 続けて買ってくれる年数（利益で考えるときは、購入額に利益率を掛ける）",
   when:"「平均購入額4,000円、年6回、平均3年続く顧客のLTVはいくらか」。", why:"新しい客を得る費用（CPAなど）がLTVより大きいと、客が増えるほど損をする。1人の客が長い目で見ていくら生むかを表す。",
   ex:{q:"平均購入額4,000円、年6回、3年", steps:["4,000 × 6 ＝ 24,000円（1年）","24,000 × 3"], a:"72,000円"}, trap:"続く年数を掛け忘れる。", kw:["LTV","顧客生涯価値"]},
  {id:"churn", cat:"st", lv:"make", name:"チャーンレート（解約率）", expr:"チャーンレート ＝ その期間に解約した数 ÷ 期間の初めの契約数",
   when:"「月初に2,000人の会員のうち、その月に60人が解約した。解約率は何%か」。", why:"サブスクリプションでは、新しい客を増やすことと同じくらい、やめる客を減らすことが大事。その割合を見る。",
   ex:{q:"月初2,000人、解約60人", steps:["60 ÷ 2,000 ＝ 0.03"], a:"3%"}, trap:"月末の人数や、新しく入った人数で割ってしまう。", kw:["チャーンレート","解約率"]},
  {id:"siprefix", cat:"basic", lv:"must", name:"大きさを表す接頭語の換算（k・M・G・T／m・μ・n・p）", expr:"1つ大きい接頭語に進むごとに1,000倍：k＝10³、M＝10⁶、G＝10⁹、T＝10¹²／小さいほうも1,000分の1ずつ：m＝10⁻³、μ＝10⁻⁶、n＝10⁻⁹、p＝10⁻¹²",
   when:"「1ナノ秒の命令を1ミリ秒で何回実行できるか」「2.5GHzのクロック1周期は何ナノ秒か」。", why:"コンピュータの速さや容量は、桁がとても大きい・小さい。接頭語を10の何乗かに直すと、割り算は指数の引き算で済む。",
   ex:{q:"1ミリ秒の間に、1回1ナノ秒の処理は何回できるか", steps:["1ミリ秒 ＝ 10⁻³秒、1ナノ秒 ＝ 10⁻⁹秒","10⁻³ ÷ 10⁻⁹ ＝ 10⁶"], a:"100万回"}, trap:"ミリとマイクロ、マイクロとナノの差を100倍と思う（どれも1,000倍）。", kw:["ナノ秒","マイクロ秒","ミリ秒","ギガ","メガ","テラ","接頭語"]},
  {id:"testcombo", cat:"dev", lv:"make", name:"テストの組合せの数（全数とペアワイズ）", expr:"全数テストの組合せ数 ＝ 各項目の値の数をすべて掛けたもの／ペアワイズ法：どの2項目の値の組も1回は出るように選び、数を大きく減らす",
   when:"「OS3種類、ブラウザ4種類、言語2種類の全組合せは何通りか」。", why:"項目が増えると組合せはかけ算で増えるので、全部試すのは現実的でなくなる。そこで、不具合の多くが2つの項目の組合せで起きることを利用して絞る。",
   ex:{q:"OS 3種類、ブラウザ 4種類、言語 2種類", steps:["3 × 4 × 2"], a:"24通り"}, trap:"掛けずに足してしまう（3＋4＋2）。", kw:["ペアワイズ","組合せテスト","全数テスト","直交表"]},
  {id:"oct", cat:"basic", lv:"make", name:"2進数と8進数の変換（3ビットずつ）", expr:"2進数を右から3けたずつ区切り、それぞれを0〜7の1けたに直すと8進数になる（逆も同じ）",
   when:"「2進数 101110 を8進数で表すとどうなるか」。", why:"8 ＝ 2³ なので、2進数の3けたが8進数のちょうど1けたにあたる（16進数は4けたずつ）。",
   ex:{q:"2進数 101110 を8進数に", steps:["右から3けたずつ：101 | 110","101 ＝ 5、110 ＝ 6"], a:"56"}, trap:"左から区切ってしまう／4けたずつ区切る（それは16進数）。", kw:["8進数","2進数","基数変換"]}
];
CALC.forEach(f => { if(!FORMULAS_REF.some(x => x.id === f.id)) FORMULAS_REF.push(f); });
const G = {
  fscore(){ const P = pick([.6, .7, .75, .8, .9]), Rc = pick([.4, .5, .6, .7, .8]), f = rr(2 * P * Rc / (P + Rc), 2);
    return {q:`適合率が ${P}、再現率が ${Rc} のとき、F値はいくらか（小数第3位を四捨五入）。`, ans:String(f), wrongs:uniq(f, [rr((P + Rc) / 2, 2), rr(P * Rc, 2), rr(2 * P * Rc, 2), rr(f + .05, 2)]).map(String),
      steps:[`2 × ${P} × ${Rc} ＝ ${rr(2 * P * Rc, 4)}`, `${P} ＋ ${Rc} ＝ ${rr(P + Rc, 2)}`, `${rr(2 * P * Rc, 4)} ÷ ${rr(P + Rc, 2)} ≒ ${f}`]}; },
  cpccpa(){ const cost = pick([20, 30, 40, 60]) * 10000, clicks = pick([4000, 5000, 8000, 10000]), conv = pick([50, 80, 100, 200]), kind = pick(["CPC","CPA"]);
    const v = kind === "CPC" ? cost / clicks : cost / conv, ans = `${n(rr(v, 0))}円`;
    return {q:`広告費 ${n(cost)}円で、クリック ${n(clicks)}回、購入 ${conv}件だった。${kind}はいくらか。`, ans,
      wrongs:uniq(ans, [`${n(rr(kind === "CPC" ? cost / conv : cost / clicks, 0))}円`, `${n(rr(v * 2, 0))}円`, `${n(rr(v / 2, 0))}円`, `${n(rr(clicks / conv, 0))}円`]),
      steps:[kind === "CPC" ? `CPC ＝ 広告費 ÷ クリック数` : `CPA ＝ 広告費 ÷ 成果の数`, `${n(cost)} ÷ ${n(kind === "CPC" ? clicks : conv)} ＝ ${ans}`]}; },
  ltv(){ const a = pick([2000, 3000, 4000, 5000]), t = pick([4, 6, 10, 12]), y = pick([2, 3, 5]), v = a * t * y, ans = `${n(v)}円`;
    return {q:`1回の平均購入額 ${n(a)}円、1年に ${t}回買い、平均 ${y}年続ける顧客のLTVはいくらか。`, ans, wrongs:uniq(ans, [`${n(a * t)}円`, `${n(a * y)}円`, `${n(a * (t + y))}円`]),
      steps:[`${n(a)} × ${t} ＝ ${n(a * t)}円（1年分）`, `${n(a * t)} × ${y} ＝ ${ans}`]}; },
  churn(){ const s = pick([1000, 2000, 4000, 5000]), c = pick([20, 40, 50, 100, 150]), add = pick([100, 200, 300]), ans = `${rr(c / s * 100, 1)}%`;
    return {q:`月初の会員 ${n(s)}人のうち、その月に ${c}人が解約し、新しく ${add}人が入会した。この月のチャーンレート（解約率）は何%か。`, ans,
      wrongs:uniq(ans, [`${rr(c / (s + add) * 100, 1)}%`, `${rr(c / add * 100, 1)}%`, `${rr((c - add) / s * 100, 1)}%`, `${rr(c / s * 1000, 1)}%`]), steps:[`解約数 ÷ 月初の数`, `${c} ÷ ${n(s)} ＝ ${ans}`]}; },
  siprefix(){ const P = [["ミリ", -3], ["マイクロ", -6], ["ナノ", -9], ["ピコ", -12]], i = ri(0, 2), j = ri(i + 1, 3), d = P[i][1] - P[j][1], ans = `${n(10 ** d)}回`;
    return {q:`1${P[i][0]}秒の間に、1回 1${P[j][0]}秒かかる処理は何回できるか。`, ans, wrongs:uniq(ans, [`${n(10 ** (d / 3 * 2))}回`, `${n(10 ** d * 10)}回`, `${n(10 ** Math.max(1, d - 3))}回`, `${n(100 * d / 3)}回`]),
      steps:[`1${P[i][0]}秒 ＝ 10^${P[i][1]}秒、1${P[j][0]}秒 ＝ 10^${P[j][1]}秒`, `10^${P[i][1]} ÷ 10^${P[j][1]} ＝ 10^${d}`, `＝ ${ans}`]}; },
  testcombo(){ const a = ri(2, 4), b = ri(2, 5), c = ri(2, 4), ans = `${a * b * c}通り`;
    return {q:`OSが ${a}種類、ブラウザが ${b}種類、表示言語が ${c}種類ある。全数テストをするときの組合せは何通りか。`, ans, wrongs:uniq(ans, [`${a + b + c}通り`, `${a * b + c}通り`, `${a * b}通り`, `${a * b * c * 2}通り`]),
      steps:[`値の数をすべて掛ける`, `${a} × ${b} × ${c} ＝ ${ans}`]}; },
  oct(){ const v = ri(9, 511), b = v.toString(2), o = v.toString(8), h = v.toString(16).toUpperCase();
    const pad = b.padStart(Math.ceil(b.length / 3) * 3, "0"), grp = pad.match(/.{3}/g);
    return {q:`2進数 ${b} を8進数で表したものはどれか。`, ans:o, wrongs:uniq(o, [h, (v + 1).toString(8), (v ^ 1).toString(8), String(parseInt(o) + 10)]),
      steps:[`右から3けたずつ区切る：${grp.join(" | ")}`, `それぞれ10進の1けたに：${grp.map(x => parseInt(x, 2)).join(" ")}`, `→ ${o}`]}; }
};
if(typeof FORMULA_GEN !== "undefined") Object.keys(G).forEach(k => { if(!FORMULA_GEN[k]) FORMULA_GEN[k] = G[k]; });
})();
