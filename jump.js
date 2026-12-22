/* すぐ飛ぶ：奥のほうに埋もれた大事な画面・説明へ、どこからでも1タップで移動する
   ・下のメニューの「すぐ飛ぶ」から開く（PCは / キーでも）
   ・「いま必要」：復習・間違い・続きなど、今の状態から優先度の高いもの
   ・「★よく使う」：自分で星を付けたもの（ホームの上にも出る）
   ・「最近」：最近開いた画面
   ・ぜんぶの画面と、ガイド・ノートの中の大事な項目を、言葉で絞り込める */
(function(){
  if(typeof S === "undefined" || typeof ROUTES === "undefined") return;
  const app = document.getElementById("app");
  const U = () => (S.ui ||= {});
  const pins = () => (U().pins ||= []);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const e = s => (typeof esc === "function" ? esc(s) : String(s));

  /* 画面を開いたあと、目的の場所までスクロールして光らせる */
  async function reach(find, tries = 12){
    for(let i = 0; i < tries; i++){
      await wait(80);
      const el = typeof find === "function" ? find() : document.querySelector(find);
      if(el){
        for(let p = el; p; p = p.parentElement) if(p.tagName === "DETAILS") p.open = true;
        if(el.tagName === "DETAILS") el.open = true;
        el.scrollIntoView({behavior: (S.ui?.cfg?.motion === "off" ? "auto" : "smooth"), block:"start"});
        el.classList.remove("jflash"); void el.offsetWidth; el.classList.add("jflash");
        setTimeout(() => el.classList.remove("jflash"), 2200);
        return el;
      }
    }
  }
  const byText = (sel, re) => () => [...app.querySelectorAll(sel)].find(x => re.test(x.textContent));
  const homeBlock = t => byText(".block", new RegExp("^\\s*" + t));

  /* ---------- 行き先の一覧 ---------- */
  const T = (id, label, grp, act, sub = "", kw = "") => ({id, label, grp, act, sub, kw});
  const goH = h => () => go(h);
  function list(){
    const L = [
      ...(typeof MISSED_OPEN === "function" ? [T("missed", `間違えた問題（${MISSED_LIST().length}問）`, "練習する", () => MISSED_OPEN(), "新しく間違えた順。タップでその問題をすぐ解ける", "間違い ミス 解き直し 復習 ノート")] : []),
      /* 練習 */
      T("road", "学習ロードマップ", "練習する", goH("#road"), "分野ごとの段階と、次にやること", "ロードマップ 進み具合 次"),
      T("patterns", "よく出る問題形式", "練習する", goH("#patterns"), "問い方の型ごとに、解き方のコツと練習", "形式 型 適切でない 組合せ 目的"),
      T("practice", "問題演習", "練習する", goH("#practice"), "分野・種類を選んで5〜20問", "メイン 演習"),
      T("play", "いろいろな解き方", "練習する", goH("#play"), "ヒント・ペア・すべて選べ・誤り探し・サバイバル・60秒", "ゲーム 飽きない モード"),
      T("mock", "模擬試験", "練習する", goH("#mock"), "60問・90分の本番形式", "模試 本番"),
      T("formula", "公式ずかん", "練習する", goH("#formula"), "計算の公式を、覚え方の区分・使う場面・例題つきで", "公式 計算 式"),
      T("sync", "パソコンとスマホで記録をそろえる", "記録・設定", goH("#sync"), "引き継ぎリンク・QRコードで別の端末に記録を移す・合わせる", "同期 引き継ぎ 機種変更 パソコン スマホ バックアップ 移す QR"),
      T("math", "数学ずかん（指数・対数・数列・関数・確率）", "練習する", goH("#math"), "基本情報で使う数学を式・図・例題で。上の「∑ 数学」ボタンからいつでも開ける", "数学 対数 log 指数 累乗 数列 等差 等比 シグマ 関数 合成関数 漸化式 再帰 mod 余り 切り上げ 確率 集合 ベン図 分散 標準偏差 方程式 論理 計算量"),
      T("mathbook", "数学ずかん（項目別のページ）", "練習する", goH("#mathbook"), "数学の項目を1つずつのページで。分類別の一覧・重要度・練習問題つき", "数学 項目 一覧 対数 指数 確率 統計 2進数 稼働率"),
      T("calcbasics", "計算のきほん（小数・％・単位）", "練習する", goH("#calcbasics"), "ミスしやすい計算を小中学校の算数から。別の解き方もまとめて", "計算 小数 パーセント 単位 ビット バイト 2の累乗 分数 移項 別解 ミス"),
      T("ipguide", "IPアドレスの数え方（基礎から）", "練習する", goH("#ipguide"), "/24・サブネットマスク・つなげる台数を0から", "IP IPアドレス サブネット サブネットマスク ホスト 台数 CIDR ネットワーク"),
      T("calcbook", "計算・読み取り 総まとめ", "練習する", goH("#calcbook"), "表・図の読み取りと計算を、公式→例題→自分で解くの順で", "計算 表 読み取り 例題 まとめ"),
      T("drill", "計算ドリル", "練習する", goH("#drill"), "数字が毎回かわる計算練習", "計算"),
      T("test", "ボス戦", "練習する", goH("#test"), "ランダム10問・ライフ3"),
      T("game", "仕分けゲーム", "練習する", goH("#game"), "2択でテンポよく仕分ける", "ゲーム"),
      T("daily", "今日の20問（仕分けゲーム）", "練習する", () => { const g = (U().gm ||= {}); g.mode = "daily"; save(); go("#game"); }, "毎日かわる20問", "デイリー"),
      T("review", "復習ボックス", "練習する", goH("#review"), "忘れかけた問題を復習"),
      T("notebook", "間違いノート", "練習する", goH("#notebook"), "間違えた問題がたまる場所", "ミス"),
      T("bm", "ブックマーク（あとで見る）", "練習する", () => { go("#notebook"); reach(byText("section.panel", /^\s*ブックマーク/)); }, "☆で保存した問題・用語", "保存 星"),
      /* 覚える */
      T("cards", "単語カード", "覚える", goH("#cards"), "めくって覚える", "フラッシュカード"),
      T("listen", "聞き流し", "覚える", goH("#listen"), "音声で用語を聞く", "音声"),
      T("terms", "用語ずかん", "覚える", goH("#terms"), "図つきで用語を覚える", "辞書"),
      T("glossary", "略語ずかん", "覚える", goH("#glossary"), "略語の正式名称と意味", "アルファベット"),
      T("weaksheet", "苦手まとめシート", "覚える", goH("#weaksheet"), "苦手な用語だけを一覧に", "苦手"),
      T("body", "つくって覚える（パズル）", "覚える", goH("#body"), "積む・つなぐ・表・式・SQL・2進数・回路", "パズル")
    ];
    [["tower","積み上げパズル（手順・層の順番）"],["link","つなぐパズル（用語と説明）"],["table","表パズル（比較表）"],["formula","式パズル（計算式）"],["sql","SQLパズル"],["bin","2進数パズル"],["gate","回路パズル（真理値表）"]].forEach(([k, n]) =>
      L.push(T("body:" + k, n, "覚える", async () => { go("#body"); const b = await reach(`.body-tabs [data-t="${k}"]`); b?.click(); }, "つくって覚える", "パズル")));
    /* 読む */
    L.push(T("lessons", "レッスン一覧", "読む・調べる", goH("#lessons"), "分野ごとのレッスン"));
    (typeof SECTIONS !== "undefined" ? SECTIONS : []).forEach(s => L.push(T("lesson:" + s.id, "レッスン：" + s.title, "読む・調べる", goH("#lesson-" + s.id), "", "レッスン")));
    L.push(T("notes", "要点まとめノート", "読む・調べる", goH("#notes"), "分野ごとの「これだけは」", "まとめ 要点"));
    ["基礎理論","コンピュータ","システム構成","データベース","ネットワーク","セキュリティ","開発","マネジメント","システム戦略","経営"].forEach((w, k) =>
      L.push(T("note:" + k, "要点ノート：" + w, "読む・調べる", () => { go("#notes"); reach(`details.nt[data-k="${k}"]`); }, "", "要点 まとめ")));
    L.push(T("why", "なぜ生まれた？辞典", "読む・調べる", goH("#why"), "技術が生まれた理由を困りごとから理解", "理由 目的 背景 なぜ"));
    L.push(T("whyquiz", "困りごとから技術を当てるクイズ", "練習する", async () => { go("#why"); const b = await reach("[data-quiz]"); b?.click(); }, "なぜ生まれた？辞典の10問", "なぜ クイズ"));
    L.push(T("marks", "理解度リスト", "覚える", goH("#marks"), "また見たい・ちょっとわかった・完全に覚えた", "理解度 また見たい 復習"));
    L.push(T("guide", "攻略ガイド", "読む・調べる", goH("#guide"), "時間配分・解き方のコツ", "コツ"));
    L.push(T("hashtable", "ハッシュ表のしくみ（解説）", "読む・調べる", goH("#hashtable"), "ハッシュ関数・衝突・探す回数を図と動きで", "ハッシュ表 ハッシュ関数 衝突 シノニム オープンアドレス チェイン 線形探査"));
    L.push(T("guidedeep", "もっと深く理解する（図・動く図）", "読む・調べる", goH("#guidedeep"), "図を動かして、アルゴリズム・SQL・暗号・ネットワークなどを理解", "動く図 図解 深く 理解 アルゴリズム SQL 暗号 正規化 RAID"));
    const GUIDE = ["まず試験の形を知る","90分の使い方：3周作戦","選択肢の消し方","計算問題が苦手な人のための6つのコツ","計算問題の前に：中学数学の道具箱","計算問題は「型」で解く","覚えておくと一瞬で解ける数字","まぎらわしい用語の見分け表","問題文のキーワード → 答え","略語は分解すれば読める","点を取りやすい分野から固める","「誰の鍵？」は1行で覚える","処理を1行ずつ追う練習","前日と当日のチェックリスト","迷ったら、今の状態から選ぼう","間違いを4種類に分けて、次の練習を決める","計算前の単位チェック"];
    GUIDE.forEach(t => L.push(T("guide:" + t, t, "読む・調べる", () => { if(window.guideGo){ guideGo(t); return; } go("#guide"); reach(() => [...app.querySelectorAll("section.guide h2")].find(h => h.textContent.trim() === t)?.closest("section")); }, "攻略ガイド", "ガイド")));
    L.push(T("search", "アプリ内検索", "読む・調べる", goH("#search"), "用語・問題・ガイドをまとめて検索", "さがす"));
    /* 記録・設定 */
    [["cal","学習カレンダー",'[aria-label="学習カレンダー"]'],["weak","苦手分析","#weakPanel"],["badge","バッジ",'[aria-label="バッジ"]'],["timer","勉強タイマー",'[aria-label="勉強タイマー"]']].forEach(([k, n, sel]) =>
      L.push(T("rec:" + k, n, "記録・設定", () => { U().rec = k; save(); go("#home"); reach(() => app.querySelector(sel) || homeBlock("学習の記録")()); }, "ホームの「学習の記録」", "記録")));
    const openSet = find => () => { go("#home"); setTimeout(() => { const d = document.getElementById("settingsBox"); if(d) d.open = true; reach(find || "#settingsBox"); }, 150); };
    L.push(T("settings", "設定とバックアップ", "記録・設定", openSet(), "試験日・文字・テーマなど", "設定"));
    L.push(T("set:fx", "演出と効果音の設定", "記録・設定", openSet(byText(".cset-g", /^\s*演出と効果音/)), "効果音・パーティクル・コンボのオンオフ", "音 サウンド 振動"));
    L.push(T("set:look", "見た目の設定（テーマ・色）", "記録・設定", openSet(byText(".cset-g", /^\s*見た目/)), "ダークモード・テーマカラー", "ダーク"));
    L.push(T("set:backup", "記録のバックアップ・引き継ぎ", "記録・設定", openSet('[aria-label="記録の保存"]'), "機種変更の前に", "保存 引き継ぎ"));
    L.push(T("subjB", "科目Bの練習アプリ（別サイト）", "記録・設定", () => { const a = document.createElement("a"); a.href = "https://planet0527.github.io/p-7792622002/?v=3"; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }, "科目Aに慣れたら", "科目B"));
    return L;
  }

  /* いまの状態から「いま必要」を作る */
  function now(){
    const out = [];
    try{ if(typeof nextLesson === "function"){ const l = nextLesson(); out.push({label:l.label, sub:"続きから", act:() => resumeLesson(l), hot:1}); } }catch(x){}
    try{ const n = dueList().length; if(n) out.push({label:`復習ボックス ${n}問`, sub:"忘れかけ＝今が覚えどき", act:goH("#review"), hot:1}); }catch(x){}
    try{ const n = wrongIds().length; if(n) out.push({label:`間違いノート ${n}問`, sub:"間違えた問題をもう一度", act:goH("#notebook")}); }catch(x){}
    if(S.mockCur) out.push({label:"模擬試験を再開", sub:`${S.mockCur.ans.filter(x => x !== null).length}/60問 回答済み`, act:goH("#mock"), hot:1});
    try{
      if(typeof secRates === "function"){
        const rates = secRates();
        const w = SECTIONS.filter(s => rates[s.id] && rates[s.id].ids >= 5).map(s => [s, rates[s.id].right / rates[s.id].ids]).sort((a, b) => a[1] - b[1])[0];
        if(w && w[1] < .7) out.push({label:`苦手な「${w[0].title}」を10問`, sub:`正答率 ${Math.round(w[1] * 100)}%`, act:() => { PR.sec = w[0].id; PR.src = "mix"; if(typeof startPractice === "function") startPractice(); go("#practice"); }});
      }
    }catch(x){}
    try{
      const ds = d => d ? Math.floor((new Date(today()) - new Date(d)) / 864e5) : 999;
      if(Object.keys(S.log || {}).length >= 30 && ds(S.ui?.lastBackup) >= 14) out.push({label:"記録のバックアップ", sub:S.ui?.lastBackup ? `前回から${ds(S.ui.lastBackup)}日` : "まだ一度も取っていません", act:() => { go("#home"); setTimeout(() => { const d = document.getElementById("settingsBox"); if(d) d.open = true; reach('[aria-label="記録の保存"]'); }, 150); }});
    }catch(x){}
    try{ const d = typeof lvDueCount === "function" ? lvDueCount() : 0; const a = Object.values(S.ui?.lv || {}); const n1 = a.filter(x => x.v === 1).length; if(d) out.push({label:`見直しどき ${d}件`, sub:"日にちがたって忘れかけた項目", act:goH("#marks"), hot:1}); else if(n1) out.push({label:`また見たい ${n1}件`, sub:"理解度リストで見直す", act:goH("#marks")}); }catch(x){}
    try{ const n = typeof ORIGINS !== "undefined" ? Object.keys(ORIGINS).filter(k => S.ui?.lv?.["w:" + k]?.v === 1).length : 0; if(n) out.push({label:`なぜ？クイズの復習 ${n}問`, sub:"まちがえた・悩んだ問題", act:async () => { go("#why"); const b = await reach("[data-rev]"); b?.click(); }}); }catch(x){}
    const bm = Object.keys(S.bm || {}).length;
    if(bm) out.push({label:`ブックマーク ${bm}件`, sub:"あとで見るに保存したもの", act:() => { go("#notebook"); reach(byText("section.panel", /^\s*ブックマーク/)); }});
    try{ if(typeof examDays === "function"){ const d = examDays(); if(d !== null && d >= 0 && d <= 3) out.push({label:"前日と当日のチェックリスト", sub:`試験まであと${d}日`, act:() => { go("#guide"); reach(() => [...app.querySelectorAll("section.guide h2")].find(h => /前日と当日/.test(h.textContent))?.closest("section")); }, hot:1}); } }catch(x){}
    return out.slice(0, 6);
  }

  /* 最近開いた画面 */
  const NAMES = {hashtable:"ハッシュ表のしくみ",calcbasics:"計算のきほん",guidedeep:"もっと深く理解する",math:"数学ずかん",mathbook:"数学ずかん（項目別）",sync:"記録をそろえる",ipguide:"IPアドレスの数え方",lessons:"レッスン一覧",drill:"計算ドリル",game:"仕分けゲーム",review:"復習ボックス",test:"ボス戦",terms:"用語ずかん",glossary:"略語ずかん",guide:"攻略ガイド",practice:"問題演習",notebook:"間違いノート",cards:"単語カード",listen:"聞き流し",mock:"模擬試験",search:"検索",weaksheet:"苦手まとめシート",body:"つくって覚える",notes:"要点まとめノート",why:"なぜ生まれた？辞典",marks:"理解度リスト",play:"いろいろな解き方",formula:"公式ずかん",road:"学習ロードマップ",patterns:"よく出る問題形式",calcbook:"計算・読み取り 総まとめ",badges:"称号とバッジ"};
  function track(){
    const h = (location.hash || "#home").slice(1);
    let name = NAMES[h];
    if(!name && h.startsWith("lesson-")){ const s = (typeof SECTIONS !== "undefined" ? SECTIONS : []).find(x => "lesson-" + x.id === h); if(s) name = "レッスン：" + s.title; }
    if(!name) return;
    const r = (U().recent ||= []).filter(x => x.h !== h);
    r.unshift({h, name}); U().recent = r.slice(0, 6); save();
  }
  addEventListener("hashchange", track);

  /* ---------- シート ---------- */
  let sheet = null, opener = null, pending = null, pushed = false;
  function open(){
    if(sheet) return close();
    opener = document.activeElement;
    try{ history.pushState({jm:1}, ""); pushed = true; }catch(x){ pushed = false; }
    U().jmSeen = 1; save(); document.querySelector(".tabs [data-jump]")?.classList.remove("new");
    sheet = document.createElement("div");
    sheet.className = "jm-back";
    sheet.innerHTML = `<div class="jm" role="dialog" aria-modal="true" aria-label="すぐ飛ぶ">
      <div class="jm-h"><b>すぐ飛ぶ</b><button type="button" class="jm-x" aria-label="閉じる">✕</button></div>
      <input type="search" class="search jm-q" placeholder="例：チェックリスト、SQL、設定" aria-label="行き先をさがす">
      <div class="jm-body"></div></div>`;
    document.body.appendChild(sheet);
    document.documentElement.classList.add("jm-open");
    const body = sheet.querySelector(".jm-body"), q = sheet.querySelector(".jm-q");
    sheet.querySelector(".jm-x").onclick = () => close();
    sheet.onclick = ev => { if(ev.target === sheet) close(); };
    const L = list(), byId = Object.fromEntries(L.map(x => [x.id, x]));
    const row = (x, star = true) => `<div class="jm-row"><button type="button" class="jm-go" data-id="${e(x.id)}"><b>${e(x.label)}</b>${x.sub ? `<small>${e(x.sub)}</small>` : ""}</button>${star ? `<button type="button" class="jm-star" data-pin="${e(x.id)}" aria-pressed="${pins().includes(x.id)}" aria-label="よく使うに${pins().includes(x.id) ? "入っています" : "追加"}">${pins().includes(x.id) ? "★" : "☆"}</button>` : ""}</div>`;
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      if(s){
        const rank = x => { const l = x.label.toLowerCase(); return l.startsWith(s) ? 0 : l.includes(s) ? 1 : 2; };
        const hit = L.filter(x => (x.label + " " + x.sub + " " + x.kw + " " + x.grp).toLowerCase().includes(s)).map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(a => a[0]);
        body.innerHTML = (hit.length ? `<div class="jm-g"><h3>見つかった行き先 ${hit.length}件</h3>${hit.slice(0, 40).map(x => row(x)).join("")}</div>` : `<p class="small muted">行き先が見つかりません。</p>`)
          + `<button type="button" class="btn wide" data-full>「${e(q.value.trim())}」を用語・問題・ガイドから検索</button>`;
      } else {
        const N = now(), P = pins().map(id => byId[id]).filter(Boolean), R = (U().recent || []).filter(r => r.h !== (location.hash || "#home").slice(1)).slice(0, 4);
        const groups = [...new Set(L.map(x => x.grp))];
        body.innerHTML = `${N.length ? `<div class="jm-g"><h3>いま必要</h3><div class="jm-now">${N.map((x, i) => `<button type="button" class="jm-card${x.hot ? " hot" : ""}" data-now="${i}"><b>${e(x.label)}</b><small>${e(x.sub)}</small></button>`).join("")}</div></div>` : ""}
          <div class="jm-g"><h3>★ よく使う</h3>${P.length ? P.map(x => row(x)).join("") : `<p class="small muted">下の一覧の ☆ を押すと、ここと<b>ホームの上</b>に並びます。</p>`}</div>
          ${R.length ? `<div class="jm-g"><h3>最近ひらいた</h3><div class="chips">${R.map(r => `<button type="button" class="chipbtn" data-h="${e(r.h)}">${e(r.name)}</button>`).join("")}</div></div>` : ""}
          ${groups.map(g => { const items = L.filter(x => x.grp === g && !/^(lesson|note|guide):/.test(x.id) || (x.grp === g && /^guide:/.test(x.id) && IMPORTANT.has(x.id))); return `<details class="jm-g jm-d"${g === "練習する" ? " open" : ""}><summary><h3>${g}</h3><span class="small muted">${items.length}</span></summary>${items.map(x => row(x)).join("")}</details>`; }).join("")}
          <p class="small muted">レッスンやノートの各分野、ガイドのすべての項目は、上の欄で言葉をいれると出てきます。</p>`;
        body.querySelectorAll("[data-now]").forEach(b => b.onclick = () => close(() => N[+b.dataset.now].act()));
        body.querySelectorAll("[data-h]").forEach(b => b.onclick = () => close(() => go("#" + b.dataset.h)));
      }
      body.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { const x = byId[b.dataset.id]; close(() => x.act()); });
      body.querySelectorAll("[data-pin]").forEach(b => b.onclick = () => { const id = b.dataset.pin, p = pins(), i = p.indexOf(id); if(i < 0) p.push(id); else p.splice(i, 1); save(); draw(); if((location.hash || "#home") === "#home") pinStrip(); });
      const f = body.querySelector("[data-full]");
      if(f) f.onclick = () => { const v = q.value.trim(); close(() => { if(typeof SQ !== "undefined") SQ = v; go("#search"); setTimeout(() => { const i = app.querySelector("input.search"); if(i){ i.value = v; i.dispatchEvent(new Event("input")); } }, 150); }); };
    };
    q.oninput = draw;
    q.onkeydown = ev => { if(ev.key === "Enter"){ const b = body.querySelector("[data-id]"); if(b) b.click(); } };
    draw();
    if(matchMedia("(hover: hover)").matches) q.focus();
  }
  const IMPORTANT = new Set(["guide:まず試験の形を知る","guide:90分の使い方：3周作戦","guide:選択肢の消し方","guide:計算問題が苦手な人のための6つのコツ","guide:覚えておくと一瞬で解ける数字","guide:まぎらわしい用語の見分け表","guide:前日と当日のチェックリスト"]);
  function remove(){ if(sheet){ sheet.remove(); sheet = null; document.documentElement.classList.remove("jm-open"); } }
  /* 閉じるときは、開いたときに足した履歴を戻す（スマホの「戻る」でも閉じられるように） */
  function close(then){
    if(!sheet) return;
    pending = typeof then === "function" ? then : null;
    if(pushed){ pushed = false; history.back(); }
    else { remove(); runPending(); }
  }
  function runPending(){ const f = pending; pending = null; if(f) setTimeout(f, 0); else opener?.focus?.({preventScroll:true}); }
  addEventListener("popstate", () => { if(sheet){ pushed = false; remove(); runPending(); } });
  addEventListener("keydown", ev => {
    if(ev.key === "Escape" && sheet) close();
    if(ev.key === "Tab" && sheet){ const f = [...sheet.querySelectorAll("button, input, summary")].filter(x => x.offsetParent); if(f.length){ const a = f[0], z = f[f.length - 1]; if(ev.shiftKey && document.activeElement === a){ ev.preventDefault(); z.focus(); } else if(!ev.shiftKey && document.activeElement === z){ ev.preventDefault(); a.focus(); } } }
    if(ev.key === "/" && !sheet && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")){ ev.preventDefault(); open(); }
  });
  addEventListener("hashchange", () => { if(sheet){ pushed = false; remove(); } });

  /* ---------- 下のメニューに「すぐ飛ぶ」 ---------- */
  const nav = document.querySelector(".tabs .in");
  if(nav && !nav.querySelector("[data-jump]")){
    const b = document.createElement("button");
    b.type = "button"; b.dataset.jump = "1";
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>すぐ飛ぶ`;
    b.onclick = open;
    if(!U().jmSeen) b.classList.add("new");   // 一度開くまで「NEW」の印
    nav.appendChild(b);
    /* 6つ並ぶので、長い名前は短くする */
    [["drill","計算ドリル","計算"],["game","仕分けゲーム","仕分け"]].forEach(([k, a, z]) => { const t = nav.querySelector(`[data-tab="${k}"]`); if(t) [...t.childNodes].forEach(n => { if(n.nodeType === 3 && n.textContent.trim() === a) n.textContent = z; }); });
  }

  /* ---------- ホームの上に「よく使う」 ---------- */
  function pinStrip(){
    app.querySelector(".jm-pins")?.remove();
    const L = list(), P = pins().map(id => L.find(x => x.id === id)).filter(Boolean);
    const top = app.querySelector(".home-top");
    if(!top) return;
    const d = document.createElement("div");
    d.className = "jm-pins";
    d.innerHTML = P.length
      ? `<span class="small muted">★ よく使う</span>${P.map(x => `<button type="button" class="chipbtn" data-id="${e(x.id)}">${e(x.label)}</button>`).join("")}`
      : `<button type="button" class="chipbtn" data-open>⚡ すぐ飛ぶ：大事な場所へ1タップで</button>`;
    top.after(d);
    d.querySelectorAll("[data-id]").forEach(b => b.onclick = () => L.find(x => x.id === b.dataset.id).act());
    d.querySelector("[data-open]")?.addEventListener("click", open);
  }
  const homeJ = ROUTES.home;
  ROUTES.home = function(){ const r = homeJ.apply(this, arguments); pinStrip(); return r; };

  window.JUMP = {open, close, list};
})();
