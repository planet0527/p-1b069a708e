/* つくって覚える：パズルのように組み立てながら覚える
   ① 積み上げ：手順や層をブロックで正しい順に積む。完成したら、文字を隠して思い出すモード
   ② つなぐ：用語と説明を、線でつなぐように組にしていく
   ③ 表パズル：比べる表のマスに、ピースをはめて完成させる
   ④ 式パズル：計算式をピースから組み立てる */
(function(){
  const vib = ms => { try{ if(S.ui?.cfg?.motion !== "off" && navigator.vibrate) navigator.vibrate(ms); }catch(e){} };
  const st = () => { S.ui ||= {}; const b = (S.ui.body ||= {}); b.tower ||= {}; b.table ||= {}; b.formula ||= {}; b.link ||= 0; return b; };
  const shakeEl = el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); vib([60, 40, 60]); };
  const btn = (txt, fn, cls = "btn wide") => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = txt; b.onclick = fn; return b; };
  /* ---------- ① 積み上げ ---------- */
  function towerGame(p, idx, blind){
    const L = window.ORDERS_LIST || [];
    if(idx == null){
      p.innerHTML = `<p class="small muted">手順や層を、<b>正しい順にタップしてブロックを積み上げ</b>ます。積み終わったら「目を閉じて思い出す」モードにも挑戦しよう。</p>
        <div class="tw-list">${L.map(([s, label, steps], k) => `<button type="button" class="tw-pick" data-k="${k}"><b>${esc(label)}</b><span class="small muted">${steps.length}段${st().tower[label] ? `　✓ ${st().tower[label] === 2 ? "思い出しクリア" : "積み上げクリア"}` : ""}</span></button>`).join("")}</div>`;
      p.querySelectorAll("[data-k]").forEach(b => b.onclick = () => towerGame(p, +b.dataset.k, false));
      return;
    }
    const [, label, steps] = L[idx];
    const bottomUp = /下の層から|下から/.test(label);
    let next = 0, miss = 0;
    p.innerHTML = `<div class="row between"><b>${esc(label)}</b><span class="small muted num" id="twM" style="white-space:nowrap"></span></div>
      <p class="small muted">${blind ? "ブロックの文字は、置くまで見えません。順番を思い出しながらタップ！" : bottomUp ? "いちばん下から順に積んでいこう。" : "最初の手順から順に積んでいこう。"}</p>
      <div class="tw-tower ${bottomUp ? "up" : "down"}" id="twT">${steps.map((_, k) => `<div class="tw-slot"><span class="num">${k+1}</span></div>`).join("")}</div>
      <div class="tw-blocks" id="twB">${shuffle(steps.map((t, k) => ({t, k}))).map(o => `<button type="button" class="tw-block${blind ? " blind" : ""}" data-k="${o.k}">${esc(o.t)}</button>`).join("")}</div>`;
    const slots = p.querySelectorAll(".tw-slot");
    p.querySelectorAll(".tw-block").forEach(b => b.onclick = () => {
      if(+b.dataset.k === next){
        const slot = slots[next];
        slot.innerHTML = `<span class="num">${next+1}</span>${esc(steps[next])}`;
        slot.classList.add("filled");
        b.remove(); vib(15); next++;
        if(next === steps.length) done();
      } else {
        miss++; shakeEl(b);
        if(blind){ b.classList.add("peek"); setTimeout(() => b.classList.remove("peek"), 700); }
        p.querySelector("#twM").textContent = `ミス ${miss}`;
      }
    });
    const done = () => {
      const t = st().tower; t[label] = Math.max(t[label] || 0, blind ? 2 : 1); gainXP(blind ? 8 : 4); save();
      if(!miss) setTimeout(confetti, 100);
      const box = document.createElement("div");
      box.className = "tw-done";
      box.innerHTML = `<p><b>${miss ? `完成！（ミス ${miss}回）` : "ノーミスで完成！"}</b></p>
        <p class="small">完成した順番を、声に出して読んでみよう。</p>`;
      const mk = (txt, fn, cls = "btn wide") => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = txt; b.onclick = fn; box.appendChild(b); };
      if(!blind) mk("目を閉じて思い出す（文字を隠して挑戦）", () => towerGame(p, idx, true), "btn primary wide");
      mk("もう一度", () => towerGame(p, idx, blind));
      mk("ほかの順番を選ぶ", () => towerGame(p));
      p.appendChild(box);
    };
  }


  /* ---------- ② つなぐ ---------- */
  const LINK_GROUPS = (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).filter(g => g.items.length >= 3);
  function linkGame(p){
    const g = LINK_GROUPS[Math.floor(Math.random() * LINK_GROUPS.length)];
    const items = shuffle(g.items).slice(0, 4);
    const defs = shuffle(items.map((x, k) => ({d:x[1], k})));
    const COL = ["#2b62cf","#d0405a","#16865a","#c75f12"];
    let pick = null, done = 0, miss = 0;
    p.innerHTML = `<div class="row between"><b>${esc(g.label)}</b><span class="small muted num" id="lkM" style="white-space:nowrap"></span></div>
      <p class="small muted">左の用語をタップしてから、右の合う説明をタップして<b>組にしていこう</b>。</p>
      <div class="lk-grid"><div class="lk-col">${items.map((x, k) => `<button type="button" class="lk-t" data-k="${k}">${esc(x[0])}</button>`).join("")}</div>
        <div class="lk-col">${defs.map(o => `<button type="button" class="lk-d" data-k="${o.k}">${esc(o.d)}</button>`).join("")}</div></div>`;
    const ts = p.querySelectorAll(".lk-t"), ds = p.querySelectorAll(".lk-d");
    ts.forEach(t => t.onclick = () => { if(t.disabled) return; ts.forEach(x => x.classList.remove("on")); t.classList.add("on"); pick = +t.dataset.k; });
    ds.forEach(d => d.onclick = () => {
      if(d.disabled) return;
      if(pick == null){ shakeEl(d); return; }
      if(+d.dataset.k === pick){
        const t = p.querySelector(`.lk-t[data-k="${pick}"]`), c = COL[done % COL.length];
        [t, d].forEach(x => { x.disabled = true; x.classList.remove("on"); x.classList.add("ok"); x.style.setProperty("--lc", c); });
        vib(15); pick = null; done++;
        if(done === items.length) finish();
      } else { miss++; shakeEl(d); p.querySelector("#lkM").textContent = `ミス ${miss}`; }
    });
    const finish = () => {
      st().link++; gainXP(miss ? 2 : 4); save();
      if(!miss) setTimeout(confetti, 100);
      const box = document.createElement("div"); box.className = "tw-done";
      box.innerHTML = `<p><b>${miss ? `完成！（ミス ${miss}回）` : "ノーミスで完成！"}</b>　これまで ${st().link} 組つないだよ</p>`;
      box.appendChild(btn("次のグループ", () => linkGame(p), "btn primary wide"));
      p.appendChild(box);
    };
  }

  /* ---------- ③ 表パズル ---------- */
  const TABLES = [
    {name:"層と中継装置", head:["層","装置","見るもの"], rows:[["物理層","リピータ","電気信号"],["データリンク層","L2スイッチ","MACアドレス"],["ネットワーク層","ルータ","IPアドレス"]]},
    {name:"暗号とディジタル署名の鍵", head:["目的","付ける・閉める鍵","確かめる・開ける鍵"], rows:[["暗号化","受信者の公開鍵","受信者の秘密鍵"],["ディジタル署名","送信者の秘密鍵","送信者の公開鍵"]]},
    {name:"クラウドの形態", head:["形態","提供されるもの","例"], rows:[["SaaS","アプリケーションまで","Webメール"],["PaaS","OSや開発環境まで","アプリの実行基盤"],["IaaS","サーバやネットワーク","仮想サーバ"]]},
    {name:"テストの代役", head:["代役","何の代わり","使うテスト"], rows:[["スタブ","呼ばれる下位","トップダウン"],["ドライバ","呼ぶ上位","ボトムアップ"]]},
    {name:"RAIDのしくみ", head:["種類","しくみ","1台壊れたら"], rows:[["RAID0","分けて書く（ストライピング）","データを失う"],["RAID1","同じ内容を2台に（ミラーリング）","もう1台で動く"],["RAID5","分散してパリティも書く","パリティから復元"]]},
    {name:"バックアップの方式", head:["方式","取る範囲","復元に必要"], rows:[["フルバックアップ","毎回すべて","最新のフルだけ"],["差分バックアップ","フルからの変更すべて","フル＋最新の差分"],["増分バックアップ","前回からの変更だけ","フル＋すべての増分"]]},
    {name:"PPM（製品の分類）", head:["分類","市場成長率","市場シェア"], rows:[["花形","高い","高い"],["金のなる木","低い","高い"],["問題児","高い","低い"],["負け犬","低い","低い"]]},
    {name:"障害からの回復", head:["方法","使うログ","やること"], rows:[["ロールバック","更新前ログ","途中の処理を取り消す"],["ロールフォワード","更新後ログ","完了した処理をやり直す"]]},
    {name:"情報セキュリティの3要素", head:["要素","意味","損なう例"], rows:[["機密性","許可された人だけが見られる","情報の漏えい"],["完全性","正確で改ざんされていない","データの改ざん"],["可用性","必要なときに使える","DoS攻撃"]]},
    {name:"SQLの句", head:["句","役割","使う場面"], rows:[["WHERE","行を絞り込む","グループ化の前"],["GROUP BY","グループにまとめる","集計の単位"],["HAVING","グループを絞り込む","集計の結果で"],["ORDER BY","並べ替える","最後の表示順"]]},
    {name:"メールのプロトコル", head:["プロトコル","役割","ポート番号"], rows:[["SMTP","送信・転送","25"],["POP3","受信（端末にダウンロード）","110"],["IMAP","受信（サーバで管理）","143"]]},
    {name:"稼働率の組み合わせ", head:["つなぎ方","動く条件","計算"], rows:[["直列","全部が動く","A × B"],["並列","どれか1つが動く","1 −（1−A）×（1−B）"]]},
    {name:"OSI参照モデルとプロトコル", head:["層","役割","代表例"], rows:[["アプリケーション層","アプリごとのやり取り","HTTP・SMTP"],["トランスポート層","確実に・順番に届ける","TCP・UDP"],["ネットワーク層","宛先まで経路を選ぶ","IP"],["データリンク層","隣の機器まで届ける","イーサネット"]]},
    {name:"TCPとUDP", head:["プロトコル","届け方","向いている用途"], rows:[["TCP","確認と再送で確実に","Web・メール"],["UDP","確認せず速く","動画配信・音声通話"]]},
    {name:"IPアドレスとMACアドレス", head:["アドレス","割り当て","調べる仕組み"], rows:[["IPアドレス","ネットワークごとに設定","ドメイン名からDNSで"],["MACアドレス","機器に製造時から","IPアドレスからARPで"]]},
    {name:"認証の3要素", head:["要素","中身","例"], rows:[["知識","本人だけが知っていること","パスワード"],["所持","本人だけが持っているもの","ICカード"],["生体","本人の体の特徴","指紋"]]},
    {name:"Webアプリへの攻撃と対策", head:["攻撃","狙われるもの","対策"], rows:[["SQLインジェクション","データベース","プレースホルダ"],["XSS","訪問者のブラウザ","出力時のエスケープ"],["CSRF","ログイン中の利用者の操作","トークンで確認"]]},
    {name:"リスク対応の4つ", head:["対応","やること","例"], rows:[["回避","原因の活動をやめる","危ないサービスを止める"],["低減","対策して小さくする","ウイルス対策ソフト"],["移転","他者に負わせる","保険に入る"],["保有","受け入れる","影響が小さいので何もしない"]]},
    {name:"マルウェアの種類", head:["種類","特徴","増え方"], rows:[["ウイルス","ほかのファイルに寄生する","寄生して広がる"],["ワーム","単独で動く","ネットワークで自分を複製"],["トロイの木馬","便利なソフトのふりをする","自分では増えない"]]},
    {name:"テスト技法", head:["技法","見るところ","代表例"], rows:[["ホワイトボックス","内部の構造","命令網羅"],["ブラックボックス","入力と出力","限界値分析"]]},
    {name:"開発モデル", head:["モデル","進め方","向いている場合"], rows:[["ウォーターフォール","工程を順に、後戻りしない","要件がはっきりしている"],["プロトタイピング","試作品を見せて確かめる","画面のイメージを固めたい"],["アジャイル","短い期間でくり返す","変化に柔軟に対応したい"]]},
    {name:"ITサービスマネジメントのプロセス", head:["プロセス","目的","キーワード"], rows:[["インシデント管理","早くサービスを戻す","応急処置"],["問題管理","根本原因をなくす","再発防止"],["変更管理","変更を安全に行う","承認"]]},
    {name:"知的財産権", head:["権利","守るもの","登録"], rows:[["著作権","プログラムや文章などの表現","不要"],["特許権","技術的な発明","必要"],["商標権","商品のマークや名前","必要"]]},
    {name:"働き方の契約", head:["契約","指揮命令する人","約束するもの"], rows:[["派遣","派遣先の会社","労働の提供"],["請負","受けた会社","仕事の完成"],["準委任","受けた会社","作業の遂行"]]},
    {name:"記憶装置の比較", head:["装置","速さ","容量あたりの値段"], rows:[["レジスタ","いちばん速い","いちばん高い"],["キャッシュメモリ","とても速い","高い"],["主記憶","速い","ふつう"],["SSD・HDD","遅い","安い"]]},
    {name:"排他制御のロック", head:["ロック","ほかの人の読み込み","ほかの人の書き込み"], rows:[["共有ロック","できる","できない"],["専有ロック","できない","できない"]]}
  ];
  function tableGame(p, idx){
    if(idx == null){
      p.innerHTML = `<p class="small muted">比べる表のマスに、下のピースをはめて<b>表を完成させよう</b>。ピースをタップ → マスをタップ。</p>
        <div class="tw-list">${TABLES.map((t, k) => `<button type="button" class="tw-pick" data-k="${k}"><b>${esc(t.name)}</b><span class="small muted">${t.rows.length}行 × ${t.head.length - 1}列${st().table[t.name] ? "　✓ 完成" : ""}</span></button>`).join("")}</div>`;
      p.querySelectorAll("[data-k]").forEach(b => b.onclick = () => tableGame(p, +b.dataset.k));
      return;
    }
    const T = TABLES[idx], cols = T.head.length;
    const pieces = shuffle(T.rows.flatMap((r, i) => r.slice(1).map((v, j) => ({v, i, j:j+1}))));
    let pick = null, left = pieces.length, miss = 0;
    p.innerHTML = `<div class="row between"><b>${esc(T.name)}</b><span class="small muted num" id="tbM" style="white-space:nowrap"></span></div>
      <div class="tb-wrap"><table class="tb"><tr>${T.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr>
        ${T.rows.map((r, i) => `<tr><th>${esc(r[0])}</th>${r.slice(1).map((_, j) => `<td><button type="button" class="tb-cell" data-i="${i}" data-j="${j+1}">？</button></td>`).join("")}</tr>`).join("")}</table></div>
      <div class="tb-tray">${pieces.map((o, k) => `<button type="button" class="tb-piece" data-p="${k}">${esc(o.v)}</button>`).join("")}</div>`;
    const ps = p.querySelectorAll(".tb-piece");
    ps.forEach(b => b.onclick = () => { ps.forEach(x => x.classList.remove("on")); b.classList.add("on"); pick = +b.dataset.p; });
    p.querySelectorAll(".tb-cell").forEach(c => c.onclick = () => {
      if(c.classList.contains("filled")) return;
      if(pick == null){ shakeEl(c); return; }
      const o = pieces[pick], want = T.rows[+c.dataset.i][+c.dataset.j];
      if(o.v === want){
        c.textContent = o.v; c.classList.add("filled");
        p.querySelector(`.tb-piece[data-p="${pick}"]`).remove();
        pick = null; vib(15); left--;
        if(!left) finish();
      } else { miss++; shakeEl(c); p.querySelector("#tbM").textContent = `ミス ${miss}`; }
    });
    const finish = () => {
      st().table[T.name] = 1; gainXP(miss ? 3 : 6); save();
      if(!miss) setTimeout(confetti, 100);
      const box = document.createElement("div"); box.className = "tw-done";
      box.innerHTML = `<p><b>${miss ? `完成！（ミス ${miss}回）` : "ノーミスで完成！"}</b></p><p class="small">完成した表を、行ごとに声に出して読んでみよう。</p>`;
      box.appendChild(btn("次の表へ", () => tableGame(p, (idx + 1) % TABLES.length), "btn primary wide"));
      box.appendChild(btn("もう一度", () => tableGame(p, idx)));
      box.appendChild(btn("ほかの表を選ぶ", () => tableGame(p)));
      p.appendChild(box);
    };
  }

  /* ---------- ④ 式パズル ---------- */
  const FORMULAS = [
    {name:"稼働率", parts:["MTBF","÷","（","MTBF","＋","MTTR","）"], dummy:["×","−"]},
    {name:"直列の稼働率", parts:["A","×","B"], dummy:["＋","1 −"]},
    {name:"並列の稼働率", parts:["1","−","（1 − A）","×","（1 − B）"], dummy:["A","＋"]},
    {name:"損益分岐点の売上高", parts:["固定費","÷","（","1","−","変動費率","）"], dummy:["変動費","×"]},
    {name:"売上総利益（粗利）", parts:["売上高","−","売上原価"], dummy:["販売費及び一般管理費","＋"]},
    {name:"営業利益", parts:["売上総利益","−","販売費及び一般管理費"], dummy:["売上原価","＋"]},
    {name:"ROE（自己資本利益率）", parts:["当期純利益","÷","自己資本"], dummy:["総資本","売上高"]},
    {name:"実行時間", parts:["命令数","×","CPI","÷","クロック周波数"], dummy:["＋","MIPS"]},
    {name:"平均アクセス時間（キャッシュあり）", parts:["ヒット率","×","キャッシュの時間","＋","（1 − ヒット率）","×","主記憶の時間"], dummy:["÷"]},
    {name:"データの転送時間", parts:["データ量","÷","（","回線速度","×","伝送効率","）"], dummy:["＋","−"]},
    {name:"回線利用率", parts:["1秒あたりの伝送量","÷","回線速度"], dummy:["×","伝送効率"]},
    {name:"ホストに割り当てられる数", parts:["2","^","ホスト部のビット数","−","2"], dummy:["＋","ネットワーク部のビット数"]},
    {name:"SPI（スケジュール効率）", parts:["EV","÷","PV"], dummy:["AC","×"]},
    {name:"CPI（コスト効率）", parts:["EV","÷","AC"], dummy:["PV","−"]},
    {name:"MIPS（1秒に実行できる命令数・百万単位）", parts:["クロック周波数","÷","CPI","÷","10⁶"], dummy:["×","命令数"]},
    {name:"画像のデータ量", parts:["横の画素数","×","縦の画素数","×","1画素のビット数"], dummy:["÷","＋"]},
    {name:"音声のデータ量", parts:["サンプリング周波数","×","量子化ビット数","×","秒数"], dummy:["÷","画素数"]},
    {name:"平均待ち時間（M/M/1）", parts:["ρ","÷","（","1","−","ρ","）","×","平均サービス時間"], dummy:["＋"]},
    {name:"期待値", parts:["起こる値","×","その確率","の合計"], dummy:["÷","＋"]},
    {name:"売上原価", parts:["期首の在庫","＋","当期の仕入","−","期末の在庫"], dummy:["売上高","×"]},
    {name:"自己資本比率", parts:["自己資本","÷","総資本"], dummy:["負債","当期純利益"]},
    {name:"流動比率", parts:["流動資産","÷","流動負債"], dummy:["固定資産","×"]},
    {name:"ファンクションポイント", parts:["（","個数","×","重み","）の合計","×","補正係数"], dummy:["÷","工数"]},
    {name:"進捗率（工数で重み付け）", parts:["終わった工程の割合の合計","＋","途中の工程の割合","×","その工程の進み具合"], dummy:["÷","−"]},
    {name:"伝送遅延（衛星経由など）", parts:["距離","÷","電波の速さ","＋","中継の遅延"], dummy:["×","−"]}
  ];
  function formulaGame(p, idx){
    if(idx == null){
      p.innerHTML = `<p class="small muted">ピースを左から順にタップして、<b>計算式を組み立てよう</b>。いらないピースもまざっています。</p>
        <div class="tw-list">${FORMULAS.map((f, k) => `<button type="button" class="tw-pick" data-k="${k}"><b>${esc(f.name)}</b><span class="small muted">${f.parts.length}ピース${st().formula[f.name] ? "　✓ 完成" : ""}</span></button>`).join("")}</div>`;
      p.querySelectorAll("[data-k]").forEach(b => b.onclick = () => formulaGame(p, +b.dataset.k));
      return;
    }
    const F = FORMULAS[idx];
    const pool = shuffle([...F.parts.map((v, k) => ({v, k})), ...F.dummy.map(v => ({v, k:-1}))]);
    let next = 0, miss = 0;
    p.innerHTML = `<div class="row between"><b>${esc(F.name)}</b><span class="small muted num" id="fmM" style="white-space:nowrap"></span></div>
      <div class="fm-line"><span class="fm-eq">${esc(F.name)} ＝</span>${F.parts.map((_, k) => `<span class="fm-slot" data-s="${k}"></span>`).join("")}</div>
      <div class="tb-tray">${pool.map((o, k) => `<button type="button" class="tb-piece fm-piece" data-p="${k}">${esc(o.v)}</button>`).join("")}</div>`;
    p.querySelectorAll(".fm-piece").forEach(b => b.onclick = () => {
      const o = pool[+b.dataset.p];
      if(o.v === F.parts[next]){
        const s = p.querySelector(`.fm-slot[data-s="${next}"]`);
        s.textContent = o.v; s.classList.add("filled");
        b.remove(); vib(15); next++;
        if(next === F.parts.length) finish();
      } else { miss++; shakeEl(b); p.querySelector("#fmM").textContent = `ミス ${miss}`; }
    });
    const finish = () => {
      st().formula[F.name] = 1; gainXP(miss ? 2 : 4); save();
      if(!miss) setTimeout(confetti, 100);
      p.querySelectorAll(".fm-piece").forEach(b => b.disabled = true);
      const box = document.createElement("div"); box.className = "tw-done";
      box.innerHTML = `<p><b>${miss ? `完成！（ミス ${miss}回）` : "ノーミスで完成！"}</b></p>`;
      box.appendChild(btn("次の式へ", () => formulaGame(p, (idx + 1) % FORMULAS.length), "btn primary wide"));
      box.appendChild(btn("ほかの式を選ぶ", () => formulaGame(p)));
      p.appendChild(box);
    };
  }

  /* ---------- 画面 ---------- */
  let TAB = "tower";
  function renderBody(){
    app.innerHTML = pageHead("つくって覚える", "ブロックを積む・組にする・表や式を組み立てる。自分の手で作ると、記憶に残りやすくなります。", "happy");
    const tabs = document.createElement("div");
    tabs.className = "body-tabs";
    const T = [["tower","🧱 積む"],["link","🔗 つなぐ"],["table","🧩 表"],["formula","🧮 式"]];
    tabs.innerHTML = T.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${TAB === k}">${n}</button>`).join("");
    app.appendChild(tabs);
    const p = document.createElement("section");
    p.className = "panel";
    app.appendChild(p);
    tabs.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { TAB = b.dataset.t; renderBody(); });
    ({tower:towerGame, link:linkGame, table:tableGame, formula:formulaGame}[TAB] || towerGame)(p);
  }
  ROUTES.body = renderBody;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#body")){
    const i = MENU.findIndex(m => m.go === "#test");
    MENU.splice(i < 0 ? MENU.length : i, 0, {go:"#body", icon:"作", title:"つくって覚える", color:"#0f8a8a", sub:() => "積む・つなぐ・表と式のパズル"});
  }
})();
