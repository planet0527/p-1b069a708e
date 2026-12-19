/* よく出る問題形式：科目Aで繰り返し出る「問い方の型」ごとに、解き方のコツと、その形式だけの練習をまとめる
   形式を知っていると、初めて見る問題でも「何を聞かれているか」がすぐわかり、選択肢の消し方も決まる。 */
(function(){
  if(typeof S === "undefined" || typeof ROUTES === "undefined" || typeof QBANK === "undefined") return;
  const app = document.getElementById("app");
  const e = s => esc(String(s));
  const K = q => q.diff ? "diff" : (q.kind || "bank");
  const bank = q => K(q) === "bank" && !q.calcQ;
  const PATTERNS = [
    {id:"desc", name:"説明として適切なものを選ぶ", freq:3, ask:["〇〇の説明として、適切なものはどれか。","〇〇の特徴として、最も適切なものはどれか。"],
      tips:["問題文の用語を見たら、選択肢を読む前に「ひとことで言うと何か」を頭に浮かべる","選択肢の主語・動作を確かめる（「暗号化する」のか「認証する」のか）","ほかの用語の説明になっている選択肢を、1つずつ消していく"],
      trap:"選択肢には、よく似た別の用語の説明がまぎれている（例：DNSの問題にDHCPの説明）。",
      pick:q => K(q) === "rev" || (bank(q) && /説明として|特徴として|説明したもの|記述として/.test(q.q))},
    {id:"term", name:"説明から用語を選ぶ", freq:3, ask:["〜する仕組みはどれか。","〜を何というか。"],
      tips:["問題文の中の「目的」と「やり方」のキーワードに線を引くつもりで読む","キーワードから用語を思い浮かべてから選択肢を見る","迷ったら、選択肢の用語それぞれの「ひとこと説明」を思い出して比べる"],
      trap:"名前が似ている用語（IDSとIPS、フェールセーフとフェールソフトなど）で迷わせる。",
      pick:q => ["term","scene","abbr2"].includes(K(q)) || (bank(q) && /何というか|はどれか。$/.test(q.q) && !/適切でない|誤って|組合せ/.test(q.q))},
    {id:"not", name:"適切でないもの・誤っているものを選ぶ", freq:3, ask:["〜として、適切でないものはどれか。","〜に含まれないものはどれか。"],
      tips:["「でない」「含まれない」に印をつけて、聞かれている向きを確かめる","選択肢を1つずつ「正しい・正しくない」で判定する（○×問題が4つあると考える）","正しいものが3つ見つかれば、残りが答え"],
      trap:"いつもの癖で「適切なもの」を選んでしまう。最後にもう一度、問題文の向きを確かめる。",
      pick:q => K(q) === "tf" || (bank(q) && /適切でない|誤って|含まれない|該当しない|当てはまらない|でないもの/.test(q.q))},
    {id:"purpose", name:"目的・効果を選ぶ", freq:2, ask:["〇〇を導入する目的はどれか。","〇〇によって得られる効果はどれか。"],
      tips:["その技術が「何に困って生まれたか」を思い出す（なぜ生まれた？辞典が役立つ）","手段（どうやるか）ではなく、目的（何のためか）を述べた選択肢を探す","ほかの技術の目的になっている選択肢を消す"],
      trap:"正しいことが書いてあっても、それが「手段」や「別の技術の目的」なら不正解。",
      pick:q => K(q) === "purpose" || (bank(q) && /目的|効果|ねらい|狙い/.test(q.q))},
    {id:"combo", name:"組合せを選ぶ（a・b の表）", freq:2, ask:["a、b に入れる字句の適切な組合せはどれか。","〇〇と△△の組合せとして正しいものはどれか。"],
      tips:["自信のある空欄を1つ決めて、それに合わない選択肢をまとめて消す","残った選択肢だけで、もう1つの空欄を考える","全部を一度に考えないのがコツ"],
      trap:"片方だけ合っている選択肢が必ずある。両方そろっているかを最後に確認する。",
      pick:q => bank(q) && /組合せ|組み合わせ/.test(q.q)},
    {id:"calc", name:"計算する", freq:3, ask:["稼働率はいくらか。","転送にかかる時間は何秒か。","損益分岐点の売上高は何万円か。"],
      tips:["まず「何を求めるか」と「使う公式」を決める（右下の「公式」ボタンで確認できる）","数字に単位を付けたまま式に入れて、単位をそろえる（ビットとバイト、秒とミリ秒）","答えが選択肢にないときは、単位の換算と（1 − 〇〇）の使い忘れを疑う"],
      trap:"バイトとビット、k（10³）と M（10⁶）の取り違えが一番多い。",
      pick:q => !!q.calcQ},
    {id:"order", name:"順番・手順を選ぶ", freq:1, ask:["〜の手順として、適切な順番はどれか。","〜の工程を、実施する順に並べたものはどれか。"],
      tips:["最初と最後に来るものを先に決める","「〜しないと次ができない」という前後関係を探す","選択肢の並びの中で、明らかにおかしい前後があるものを消す"],
      trap:"一部だけ順番が入れ替わった選択肢が並ぶ。最初と最後だけで決めず、真ん中も確かめる。",
      pick:q => K(q) === "order" || (bank(q) && /順番|順序|手順|順に/.test(q.q))},
    {id:"action", name:"状況から最も適切な対応を選ぶ", freq:2, ask:["〜の対策として、最も適切なものはどれか。","〜のとき、最初に行うべきことはどれか。"],
      tips:["問題文の「状況」（何が起きたか・何が困っているか）を1行にまとめる","その状況に直接効く対策を選ぶ（関係のない一般的な対策は外す）","「最初に」なら、被害の拡大を防ぐ行動が優先されることが多い"],
      trap:"どれも正しそうに見える。「この状況に一番効くか」「順番として最初か」で選ぶ。",
      pick:q => bank(q) && /対策として|最も適切な(もの|対応|行動|方法)|行うべき|とるべき|最初に/.test(q.q)},
    {id:"diff", name:"似た用語を区別する", freq:2, ask:["次のうち、〇〇に該当するものはどれか。","〇〇と△△の違いを説明したものはどれか。"],
      tips:["似た用語は「何が違うか」の1点だけを覚える（例：IDSは見つける、IPSは止める）","答え合わせのとき出る「比べる」の表で、違いをまとめて覚える","仲間はずれを探す問題では、ほかの3つに共通する性質を先に見つける"],
      trap:"名前の一部が同じ用語（RAID1とRAID5、共通鍵と公開鍵）を取り違える。",
      pick:q => ["diff","odd","cat","mate"].includes(K(q))},
    {id:"weak", name:"しくみ・弱点を選ぶ", freq:1, ask:["〇〇の仕組みとして適切なものはどれか。","〇〇の問題点（弱点）はどれか。"],
      tips:["仕組みは「何を使って・どうする」の形で思い出す","弱点は「その技術が苦手なこと」。だから次の技術が生まれた、とつなげて覚える","なぜ生まれた？辞典の「残る弱点」がそのまま問われることがある"],
      trap:"別の技術の仕組みや弱点が選択肢に混ざる。",
      pick:q => ["idea","weak"].includes(K(q)) || (bank(q) && /仕組み|しくみ|問題点|欠点|弱点/.test(q.q))}
  ];
  const poolOf = p => QBANK.filter(q => q.id && q.opts && p.pick(q));
  const stars = n => "★".repeat(n) + "☆".repeat(3 - n);

  function render(){
    app.innerHTML = pageHead("よく出る問題形式", "科目Aは、問い方の「型」がほぼ決まっています。型ごとの解き方を知ってから練習すると、初めて見る問題でも落ち着いて解けます。（問題演習の「種類」は答え方で分けたもの、ここは本番の問い方で分けたものです）", "happy");
    const done = (S.ui.pat ||= {});
    const list = document.createElement("div");
    list.className = "pt-list";
    list.innerHTML = PATTERNS.map((p, i) => {
      const n = poolOf(p).length, r = done[p.id];
      return `<article class="pt-card">
        <div class="pt-head"><span class="pt-no">${i + 1}</span><div><h3>${e(p.name)}</h3><span class="pt-freq" aria-label="よく出る度 ${p.freq}">よく出る度 ${stars(p.freq)}</span></div></div>
        <div class="pt-ask">${p.ask.map(a => `<p>「${e(a)}」</p>`).join("")}</div>
        <details class="pt-more"><summary>解き方のコツ</summary>
          <ol class="pt-tips">${p.tips.map(t => `<li>${e(t)}</li>`).join("")}</ol>
          <p class="pt-trap"><b>ひっかけ</b>${e(p.trap)}</p>
        </details>
        <div class="row pt-act"><button type="button" class="btn" data-try="${i}">1問ためす</button><button type="button" class="btn primary" data-go="${i}"${n ? "" : " disabled"}>この形式で10問</button></div>
        <p class="small muted">この形式の問題 ${n}問${r ? `・前回 ${r.ok}/${r.n}問正解` : ""}</p>
        <div class="pt-try"></div>
      </article>`;
    }).join("");
    app.appendChild(list);
    list.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
      const p = PATTERNS[+b.dataset.go];
      (S.ui.pat ||= {}).last = p.id; save();
      startSet(shuffle(poolOf(p)).slice(0, 10));
    });
    list.querySelectorAll("[data-try]").forEach(b => b.onclick = () => {
      const p = PATTERNS[+b.dataset.try], pool = poolOf(p), box = b.closest(".pt-card").querySelector(".pt-try");
      if(!pool.length) return;
      const q = pool[Math.floor(Math.random() * pool.length)];
      const gl = s => { try{ return typeof glosser === "function" ? glosser()(s) : e(s); }catch(x){ return e(s); } };
      box.innerHTML = "";
      box.appendChild(quiz(gl(q.q), q.opts, q.a, ok => { if(typeof rec === "function") rec(q, ok); return ""; }, `<p>${gl(q.exp || "")}</p>`));
      b.textContent = "別の1問";
      box.scrollIntoView({behavior:"smooth", block:"nearest"});
    });
  }
  /* 問題演習の結果を形式ごとに記録（この画面から始めたとき） */
  if(typeof checkMissions === "function"){
    const cm = checkMissions;
    checkMissions = function(){
      try{
        const st = PR?.set, last = S.ui?.pat?.last;
        if(st && last && st.i + 1 >= st.list.length){ S.ui.pat[last] = {ok:st.ok, n:st.list.length}; S.ui.pat.last = null; }
      }catch(x){}
      return cm.apply(this, arguments);
    };
  }
  ROUTES.patterns = render;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#patterns")){
    const k = MENU.findIndex(m => m.go === "#practice");
    MENU.splice(k < 0 ? 1 : k + 1, 0, {go:"#patterns", icon:"型", title:"よく出る問題形式", color:"#b45309", sub:() => `問い方の型${PATTERNS.length}種類・解き方のコツつき`});
  }
})();
