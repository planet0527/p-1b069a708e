/* 攻略ガイドから移した「数学の知識」と「計算問題の解き方のコツ」
   ・中学数学の道具箱 → 数学ずかん（#math と ∑ 数学 ダイアログ）の先頭
   ・計算が苦手な人の6つのコツ／単位チェック／公式の条件／計算の「型」 → 計算のきほん（#calcbasics）の先頭 */
(() => {
const sec = (title, tag, body) => `<section class="panel guide"><div class="row" style="gap:8px"><span class="gtag">${tag}</span><h2>${title}</h2></div>${body}</section>`;
const G = () => typeof glosser === "function" ? glosser() : (x => x);
window.MOVED_GUIDE = {
  toolbox(){ const gl = G(); return sec("計算問題の前に：中学数学の道具箱", "数学", `
    <p>科目Aの計算問題で使う数学は、ほとんどが中学までの内容です。よく出る道具を、サイコロとくじの例で確かめておきましょう。</p>
    <details class="usage"><summary>確率・期待値・場合の数・方程式の使い方を見る</summary><div class="usage-body">
      <div class="ftable">
        <div><b>確率</b><span>（当てはまる場合の数）÷（全部の場合の数）。くじが10本で当たりが2本なら 2/10＝1/5。</span></div>
        <div><b>「または」は足す</b><span>同時に起きないことなら足し算。サイコロで1か2が出る確率は 1/6＋1/6＝1/3。</span></div>
        <div><b>「続けて」はかける</b><span>別々に起きることが両方起きる確率はかけ算。コインを2回投げて2回とも表は 1/2×1/2＝1/4。</span></div>
        <div><b>「少なくとも1回」は裏から</b><span>1−（1回も起きない確率）。2台のうち少なくとも1台が動く確率＝1−（両方止まる確率）。並列の稼働率と同じ考え方です。</span></div>
        <div><b>期待値</b><span>（値×その確率）をすべて足す。100円が1/4、0円が3/4で当たるくじの期待値は 100×1/4＋0×3/4＝25円。</span></div>
        <div><b>順列（並べる）</b><span>4人から2人を選んで1列に並べる：4×3＝12通り。順番を区別するときに使う。</span></div>
        <div><b>組合せ（選ぶだけ）</b><span>4人から2人を選ぶだけ：12÷（2×1）＝6通り。並べ方の重複を割って消す。</span></div>
        <div><b>方程式</b><span>移項すると符号が変わる。3x−4＝11 → 3x＝15 → x＝5。損益分岐点やヒット率の問題で使う。</span></div>
        <div><b>不等式</b><span>マイナスの数で両辺を割ると、不等号の向きが逆になる。−2x＞6 → x＜−3。</span></div>
      </div>
      <p><b>迷ったら「小さい数で試す」</b>式の意味が分からなくなったら、2個や3個の小さな例を手で数えて、式の答えと合うか確かめましょう。</p>
      <button type="button" class="btn calc wide" data-go="#drill">計算ドリルで試す</button>
    </div></details>
  `); },
  calc(){ const gl = G(); return sec("計算問題が苦手な人のための6つのコツ", "計算", `
    <p>計算問題は「センス」より「手順」で解けます。苦手意識がある人ほど、次の順番を毎回まねしてみてください。</p>
    <ol>
      <li><b>求めるものを先に書く</b>：「答えは◯◯秒」のように、単位まで決めてから計算を始める。</li>
      <li><b>数字を表に書き出す</b>：問題文の数字を、名前を付けて並べる（例：MTBF＝450、MTTR＝50）。</li>
      <li><b>公式は型で選ぶ</b>：稼働率・伝送時間・損益分岐点など、出る型は決まっている。「どの型か」を先に決める。</li>
      <li><b>単位をそろえる</b>：バイトとビット、ミリ秒とナノ秒、%と小数。ここでのミスがいちばん多い。</li>
      <li><b>選択肢を使う</b>：ざっくり計算して、桁が合う選択肢にしぼる。ぴったり計算するのはそのあと。</li>
      <li><b>飛ばして戻る</b>：3分考えて進まなければ印を付けて次へ。用語問題で時間を作ってから戻る。</li>
    </ol>
    <button type="button" class="btn calc wide" data-go="#drill">計算ドリルで型を練習</button>
  `) +
sec("計算前の単位チェック", "単位", `
    <p>式が合っていても、単位が違うと答えがずれます。計算の前に「何を求めるか」と「最後の単位」を書きましょう。</p>
    <details class="usage"><summary>単位のそろえ方と、伝送時間の例を見る</summary><div class="usage-body">
      <div class="ftable">
        <div><b>バイトとビット</b><span>1 B（バイト）＝8 bit。Bからbitへは×8、bitからBへは÷8。通信速度のbit/sと、ファイル容量のBをそのまま割りません。</span></div>
        <div><b>割合</b><span>80％＝0.8。式へ代入するときは100で割る。利用できる速度が80％なら、100 Mbit/s × 0.8＝80 Mbit/sです。</span></div>
        <div><b>時間</b><span>1秒＝1,000 ms＝1,000,000 μs＝1,000,000,000 ns。10 ns＝0.00000001秒。アクセス時間を足す前にも単位をそろえます。</span></div>
        <div><b>回転数</b><span>6,000回転/分なら、1秒に100回転。1回転は0.01秒＝10 ms、平均回転待ち時間はその半分の5 msです。</span></div>
        <div><b>k・MとKi・Mi</b><span>1 kB＝1,000 B、1 MB＝1,000,000 B。1 KiB＝1,024 B、1 MiB＝1,048,576 B。問題文に「1 M＝10の6乗」「1 K＝1,024」などの指定があれば、その指定で計算します。</span></div>
      </div>
      <p><b>例：10 MBを100 Mbit/s、伝送効率80％で送る</b>ここでは1 M＝1,000,000とします。容量をbitにすると10×8＝80 Mbit。実際に使える速度は100×0.8＝80 Mbit/s。時間＝80÷80＝1秒です。効率が下がれば時間は長くなる、という方向も確かめます。</p>
      <p class="small muted">参考：<a href="https://pml.nist.gov/cuu/Units/binary.html" target="_blank" rel="noopener noreferrer">NIST：ビット・バイトと接頭語</a></p>
      <button type="button" class="btn calc wide" data-go="#drill">単位を意識して計算ドリルへ</button>
    </div></details>`) +
sec("公式を使う前に、条件を確認する", "計算の条件", `
    <p>公式は、前提が合うときに使える道具です。数字を入れる前に、問題文のこの部分を確認しましょう。</p>
    <details class="usage"><summary>その式を使える条件と、よくある取り違えを見る</summary><div class="usage-body">
      <div class="gcards">
        <div><b>稼働率：直列か、並列か</b><span>両方が動いていないと使えないなら直列。どちらか一方が動けば使えるなら並列です。故障が独立という前提で、直列はA×B、並列は1−(1−A)(1−B)。共通の電源故障などを含むと、単純にこの式だけでは扱えません。</span></div>
        <div><b>キャッシュ：主記憶の時間は何を含む？</b><span>問題が示す「ヒット時の所要時間」と「ミス時の所要時間」を分け、ヒット時×ヒット率＋ミス時×ミス率で考えます。ミス時にキャッシュ確認時間も別途かかる設定なら、それも含めます。</span></div>
        <div><b>IPアドレス：ホスト部は何ビット？</b><span>通常のIPv4サブネットなら、/24はホスト部が32−24＝8ビット。アドレスは256個、ネットワークアドレスとブロードキャストを除くホスト用は254個。特殊な/31・/32などに「−2」を機械的に当てはめません。</span></div>
        <div><b>工数：人数を増やせば必ず短くなる？</b><span>12人日を3人で行うと4日になるのは、同じ能率で均等に分担できる設定のとき。前の作業が終わるまで始められない工程や、連絡・引継ぎの時間があれば別に考えます。</span></div>
        <div><b>日数：全部足すか、長い経路を選ぶか</b><span>順番に行う作業は足し、並行する経路は長いほうを待ちます。A→Bが3＋5＝8日、C→Dが4＋6＝10日なら、両方が終わるまで10日です。</span></div>
      </div>
      <button type="button" class="btn calc wide" data-go="#drill">条件を読みながら練習する</button>
    </div></details>`) +
sec("計算問題は「型」で解く", "計算", `
    <p>科目Aの計算は難しい数学ではなく、決まった型の当てはめです。出たら下の型を思い出すだけ。</p>
    <div class="ftable">
      ${[["実効アクセス時間","キャッシュ×ヒット率 ＋ 主記憶×(1−ヒット率)"],
         ["稼働率","MTBF ÷ (MTBF＋MTTR)"],["直列 / 並列","A×B ／ 1−(1−A)(1−B)"],
         ["平均回転待ち","1回転の時間 ÷ 2"],["伝送時間","ビット数 ÷ (速度×効率)"],
         ["つなげる台数","2の(ホスト部)乗 − 2"],["命令数/秒","クロック周波数 ÷ CPI"],
         ["損益分岐点","固定費 ÷ (1−変動費率)"],["期間","工数 ÷ 人数"],["全体の日数","いちばん長い経路"]]
        .map(([a,b])=>`<div><b>${gl(a)}</b><span>${gl(b)}</span></div>`).join("")}
    </div>
    <div class="callout"><b>ひっかけの選択肢は「よくあるミスの答え」</b><br>×8を忘れる、2で割り忘れる、−2を忘れる、1−を忘れる。自分の答えが選択肢にあっても、この4つをもう一度確認。</div>
    <button type="button" class="btn calc wide" data-go="#drill">計算ドリルで練習する</button>`); },
};
const wireGo = root => root.querySelectorAll("[data-go]").forEach(b => { if(!b.onclick) b.onclick = () => go(b.dataset.go); });
window.MOVED_WIRE = wireGo;
if(typeof ROUTES !== "undefined" && ROUTES.calcbasics){
  const base = ROUTES.calcbasics;
  ROUTES.calcbasics = function(){
    base.apply(this, arguments);
    const app = document.getElementById("app"), first = app.querySelector("section.cbx");
    const wrap = document.createElement("div");
    wrap.className = "moved-tips";
    wrap.innerHTML = `<h2 class="moved-h">計算問題の解き方のコツ</h2>` + window.MOVED_GUIDE.calc() + `<h2 class="moved-h">ミスしやすい計算のきほん</h2>`;
    if(first) first.before(wrap); else app.appendChild(wrap);
    wireGo(wrap);
  };
}
})();
