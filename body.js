/* からだで覚える：見る・動かす・声に出す
   ① スワイプ仕分け：カードを左右に投げる。用語ごとに「左」「右」の場所が決まっているので、位置と手の動きで覚える
   ② 積み上げ：手順や層をブロックで正しい順に積む。完成したら、目を閉じて思い出すモードに挑戦
   ③ 動作カード：用語ごとの「手の動き」と「となえる言葉」。体を動かしながら声に出すと記憶に残りやすい */
(function(){
  const vib = ms => { try{ if(S.ui?.cfg?.motion !== "off" && navigator.vibrate) navigator.vibrate(ms); }catch(e){} };
  const st = () => { S.ui ||= {}; return (S.ui.body ||= {swipe:0, tower:{}, act:{}}); };

  /* ---------- ① スワイプ仕分け ---------- */
  const SW_SETS = [
    ...PAIRS.map(([a, b, list]) => ({a, b, items:list.map(([d, c]) => ({d, c}))})),
    ...(typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).filter(g => g.items.length === 2)
      .map(g => ({a:g.items[0][0], b:g.items[1][0], items:[{d:g.items[0][1], c:0}, {d:g.items[1][1], c:1}]}))
  ].filter((s, i, arr) => arr.findIndex(x => x.a === s.a && x.b === s.b) === i);

  function swipeGame(p){
    const sets = shuffle(SW_SETS).slice(0, 4);
    const deck = shuffle(sets.flatMap(s => s.items.map(it => ({...it, a:s.a, b:s.b}))));
    let i = 0, ok = 0;
    const miss = [];
    p.innerHTML = `<div class="row between small"><span class="num" id="swN">1 / ${deck.length}</span><span class="num">正解 <b id="swOk">0</b></span></div>
      <p class="small muted">カードを、当てはまる用語のほうへ<b>指で投げて</b>ください。同じ用語はいつも同じ側に出ます。</p>
      <div class="sw-stage">
        <div class="sw-side l" id="swL"></div><div class="sw-side r" id="swR"></div>
        <div class="sw-card" id="swC"></div>
      </div>
      <div class="sw-btns"><button type="button" class="btn" id="swBL">← 左へ</button><button type="button" class="btn" id="swBR">右へ →</button></div>`;
    const card = p.querySelector("#swC");
    const show = () => {
      const it = deck[i];
      p.querySelector("#swL").textContent = it.a;
      p.querySelector("#swR").textContent = it.b;
      card.textContent = it.d;
      card.className = "sw-card in";
      card.style.transform = "";
      p.querySelector("#swN").textContent = `${i+1} / ${deck.length}`;
    };
    const decide = side => {
      const it = deck[i], good = side === it.c;
      if(good){ ok++; } else { miss.push(it); vib([60, 40, 60]); }
      p.querySelector("#swOk").textContent = ok;
      card.classList.remove("in");
      card.classList.add(good ? "fly" : "back");
      card.style.transform = good ? `translateX(${side ? 140 : -140}%) rotate(${side ? 18 : -18}deg)` : "";
      p.querySelector(side ? "#swR" : "#swL").classList.add(good ? "hit" : "ng");
      if(!good) card.innerHTML = `${esc(it.d)}<span class="sw-ans">→ ${esc(it.c ? it.b : it.a)}（${it.c ? "右" : "左"}）</span>`;
      setTimeout(() => {
        p.querySelectorAll(".sw-side").forEach(x => x.classList.remove("hit", "ng"));
        i++;
        if(i < deck.length) show(); else end();
      }, good ? 320 : 1300);
    };
    const end = () => {
      st().swipe += ok; gainXP(ok); save();
      p.innerHTML = `<div style="text-align:center"><span class="phase">スワイプ仕分け おわり</span><span class="big">${ok} / ${deck.length}</span></div>
        ${miss.length ? `<div><b>まちがえたもの（左右の位置ごと覚え直そう）</b><div class="missed">${miss.map(m => `<div>${esc(m.d)} → <b>${esc(m.c ? m.b : m.a)}</b>（${m.c ? "右" : "左"}）</div>`).join("")}</div></div>` : "<p>ノーミス！</p>"}`;
      const again = document.createElement("button");
      again.type = "button"; again.className = "btn primary wide"; again.textContent = "別の組み合わせでもう1回";
      again.onclick = () => swipeGame(p);
      p.appendChild(again);
    };
    /* 指で投げる */
    let x0 = null, dx = 0, busy = () => !card.classList.contains("in");
    card.addEventListener("pointerdown", e => { if(busy()) return; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.classList.add("drag"); });
    card.addEventListener("pointermove", e => { if(x0 == null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
      p.querySelector("#swL").classList.toggle("near", dx < -40); p.querySelector("#swR").classList.toggle("near", dx > 40); });
    const up = () => { if(x0 == null) return; x0 = null; card.classList.remove("drag");
      p.querySelectorAll(".sw-side").forEach(x => x.classList.remove("near"));
      if(Math.abs(dx) > 70) decide(dx > 0 ? 1 : 0); else card.style.transform = ""; };
    card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
    p.querySelector("#swBL").onclick = () => { if(!busy()) decide(0); };
    p.querySelector("#swBR").onclick = () => { if(!busy()) decide(1); };
    show();
  }

  /* ---------- ② 積み上げ ---------- */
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
        miss++; vib([60, 40, 60]);
        b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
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
        <p class="small">声に出して、上の順番を3回読んでみよう。体を動かす（指を1本ずつ折る）とさらに覚えやすくなります。</p>`;
      const mk = (txt, fn, cls = "btn wide") => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = txt; b.onclick = fn; box.appendChild(b); };
      if(!blind) mk("目を閉じて思い出す（文字を隠して挑戦）", () => towerGame(p, idx, true), "btn primary wide");
      mk("もう一度", () => towerGame(p, idx, blind));
      mk("ほかの順番を選ぶ", () => towerGame(p));
      p.appendChild(box);
    };
  }

  /* ---------- ③ 動作カード ---------- */
  const ACTS = [
    {t:"スタック", e:"🍽", m:"up",    act:"手のひらでお皿を上へ積み、いちばん上から1枚取る", say:"後から入れたのが先に出る（LIFO）"},
    {t:"キュー", e:"🚶", m:"right",   act:"右手で、並んだ人を前から順に送り出す", say:"先に並んだ人が先（FIFO）"},
    {t:"射影", e:"✂", m:"vcut",       act:"手刀で、表を縦にスパッと切る", say:"射影は列（縦）を取り出す"},
    {t:"選択", e:"✂", m:"hcut",       act:"手刀で、表を横にスパッと切る", say:"選択は行（横）を取り出す"},
    {t:"ロールバック", e:"⏪", m:"left", act:"手を後ろへ引いて、なかったことにする", say:"更新前に戻す（更新前ログ）"},
    {t:"ロールフォワード", e:"⏩", m:"right", act:"手を前へ押し出して、やり直して進める", say:"更新後をやり直す（更新後ログ）"},
    {t:"フェールセーフ", e:"🛑", m:"stop", act:"両手を前に出して「止まれ」のポーズ", say:"壊れたら安全に止める"},
    {t:"フェールソフト", e:"🛩", m:"wobble", act:"片手を広げて、ふらつきながらも飛び続ける", say:"壊れても機能を落として続ける"},
    {t:"共通鍵暗号", e:"🔑", m:"pulse", act:"同じ鍵を、両手で1本ずつ持つ", say:"同じ鍵で閉めて開ける。速いが配るのが大変"},
    {t:"公開鍵暗号", e:"🔒", m:"pulse", act:"右手で南京錠を配り、左手の鍵は胸にしまう", say:"受信者の公開鍵で閉め、受信者の秘密鍵で開ける"},
    {t:"TCP", e:"🤝", m:"shake",      act:"相手と握手してから話しはじめる", say:"確認しながら確実に届ける"},
    {t:"UDP", e:"📮", m:"throw",      act:"手紙をポストに投げ入れて、そのまま立ち去る", say:"確認しないので速い"},
    {t:"直列", e:"🔗", m:"right",     act:"両手をつないで一列に並べる", say:"稼働率はかけ算。1つ止まれば全部止まる"},
    {t:"並列", e:"🧍", m:"spread",    act:"両手を横に広げて、並んで立つ", say:"1−（両方止まる確率）。どれか動けばOK"},
    {t:"ホワイトボックステスト", e:"👀", m:"pulse", act:"両手で箱をあけて、中をのぞく", say:"中の分岐や命令を網羅する"},
    {t:"ブラックボックステスト", e:"📦", m:"wobble", act:"箱をふたで閉じ、入口と出口だけを指さす", say:"入力と出力だけを見る"},
    {t:"スタブ", e:"⬇", m:"down",     act:"手のひらを下に向け、下から支えるしぐさ", say:"下位モジュールの代わり（トップダウンで使う）"},
    {t:"ドライバ", e:"⬆", m:"up",      act:"上から指でボタンを押すしぐさ", say:"上位モジュールの代わり（ボトムアップで使う）"},
    {t:"結合度と強度", e:"✊", m:"grip", act:"両手は離し（結合度は弱く）、こぶしは強く握る（強度は強く）", say:"結合度は弱く、強度は強く"},
    {t:"機密性・完全性・可用性", e:"🤫", m:"pulse", act:"口に指（見せない）→ 手でバツ（書き換えさせない）→ 親指を立てる（いつでも使える）", say:"見せない・変えさせない・止めない"},
    {t:"DNS", e:"📖", m:"pulse",      act:"電話帳を開いて、名前から番号を探す", say:"ドメイン名 → IPアドレス"},
    {t:"ARP", e:"🏠", m:"right",      act:"住所（IP）を指さしてから、その家の表札（MAC）を見に行く", say:"IPアドレス → MACアドレス"}
  ];
  function actCards(p, i = 0){
    const a = ACTS[i], seen = st().act;
    p.innerHTML = `<div class="row between small"><span class="num">${i+1} / ${ACTS.length}</span><span class="muted">やってみた ${Object.keys(seen).length}/${ACTS.length}</span></div>
      <div class="act-card">
        <div class="act-fig m-${a.m}"><span>${a.e}</span></div>
        <h2>${esc(a.t)}</h2>
        <p class="act-do"><b>動作</b>${esc(a.act)}</p>
        <p class="act-say"><b>声に出して</b>「${esc(a.say)}」</p>
      </div>
      <p class="small muted">実際に手を動かしながら、声に出して言ってみよう。人前なら、小さな手の動きと心の中の声でもOK。</p>
      <div class="row" style="gap:8px"><button type="button" class="btn" id="acP"${i ? "" : " disabled"}>← 前</button>
        <button type="button" class="btn primary" id="acDo" style="flex:1">${seen[a.t] ? "✓ やった（次へ）" : "やってみた！（次へ）"}</button>
        <button type="button" class="btn" id="acN">次 →</button></div>`;
    p.querySelector("#acP").onclick = () => actCards(p, Math.max(0, i - 1));
    p.querySelector("#acN").onclick = () => actCards(p, (i + 1) % ACTS.length);
    p.querySelector("#acDo").onclick = () => { if(!seen[a.t]){ seen[a.t] = 1; gainXP(1); save(); } vib(15); actCards(p, (i + 1) % ACTS.length); };
  }

  /* ---------- 画面 ---------- */
  let TAB = "swipe";
  function renderBody(){
    app.innerHTML = pageHead("からだで覚える", "見て・指を動かして・声に出す。目と手と耳を一緒に使うと、記憶に残りやすくなります。", "happy");
    const tabs = document.createElement("div");
    tabs.className = "body-tabs";
    const T = [["swipe","👉 スワイプ"],["tower","🧱 積み上げ"],["act","🙌 動作"]];
    tabs.innerHTML = T.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${TAB === k}">${n}</button>`).join("");
    app.appendChild(tabs);
    const p = document.createElement("section");
    p.className = "panel";
    app.appendChild(p);
    tabs.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { TAB = b.dataset.t; renderBody(); });
    if(TAB === "swipe") swipeGame(p); else if(TAB === "tower") towerGame(p); else actCards(p);
  }
  ROUTES.body = renderBody;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#body")){
    const i = MENU.findIndex(m => m.go === "#test");
    MENU.splice(i < 0 ? MENU.length : i, 0, {go:"#body", icon:"体", title:"からだで覚える", color:"#0f8a8a", sub:() => "スワイプ・積み上げ・動作"});
  }
})();
