/* 仕分けゲームのランク評価
   - 点数と正答率でランク（C〜SS）を付け、次のランクまでの目安を出す
   - 直近の結果を記録し、高ランクを続けて取れたら「科目Bにも挑戦しよう」と声をかける */
(function(){
  const RANKS = [
    {r:"SS", pts:650, acc:95, color:"#d4a017", msg:"文句なしのトップクラス。用語の区別は完全に身についています。"},
    {r:"S",  pts:500, acc:90, color:"#e0662b", msg:"速くて正確。本番でも迷わず選べるレベルです。"},
    {r:"A",  pts:330, acc:85, color:"#7a55e0", msg:"かなり区別できています。コンボをつなげばSに届きます。"},
    {r:"B",  pts:160, acc:75, color:"#2b7de0", msg:"基礎はできています。間違えた説明を覚え直してAを狙おう。"},
    {r:"C",  pts:0,   acc:0,  color:"#7b8794", msg:"まずは慣れるところから。何回か遊ぶと点数はぐんと伸びます。"}
  ];
  const STREAK = 3;          // 何回続けたら科目Bをすすめるか
  const B_RANK = "S";        // その目安となるランク
  const B_URL = "https://planet0527.github.io/p-7792622002/?v=3";   // 科目B対策アプリ
  const order = r => RANKS.findIndex(x => x.r === r);   // 小さいほど上
  const accOf = (ok, n) => n ? Math.round(ok / n * 100) : 0;
  function rankOf(pts, acc){ return RANKS.find(x => pts >= x.pts && acc >= x.acc) || RANKS[RANKS.length-1]; }

  function store(){
    S.ui ||= {};
    S.ui.gr ||= {hist:[], count:{}, best:"", bShown:0, plays:0};
    return S.ui.gr;
  }
  /* 直近から数えて、指定ランク以上が何回続いているか */
  function streakAt(hist, r){
    let n = 0;
    for(let i = hist.length-1; i >= 0 && order(hist[i].r) <= order(r); i--) n++;
    return n;
  }
  /* 次のランクまでの不足分 */
  function nextGoal(pts, acc, cur){
    const i = order(cur.r);
    if(i <= 0) return "最高ランクです！ この調子をキープしよう。";
    const nx = RANKS[i-1], need = [];
    if(pts < nx.pts) need.push(`あと<b class="num">${nx.pts - pts}</b>点`);
    if(acc < nx.acc) need.push(`正答率を<b class="num">${nx.acc}%</b>以上に`);
    return `${nx.r}ランクまで：${need.join("、")}`;
  }
  const badge = (r, big) => { const x = RANKS[order(r)]; return `<span class="grank${big?" big":""}" style="--rc:${x.color}">${x.r}</span>`; };

  function tableHTML(){
    return `<details class="grank-table"><summary>ランクの基準を見る</summary><table>
      <tr><th>ランク</th><th>点数</th><th>正答率</th></tr>
      ${RANKS.map(x => `<tr><td>${badge(x.r)}</td><td class="num">${x.pts ? x.pts+"点以上" : "—"}</td><td class="num">${x.acc ? x.acc+"%以上" : "—"}</td></tr>`).join("")}
    </table><p class="small muted">2択・4択とも同じ基準です。点数と正答率の両方を満たすとそのランク。ミスは −5点なので、当てずっぽうの連打より、正確さ・コンボ・すばやさが大事です（2026年12月に、スピードボーナスとミス減点を入れたのに合わせて基準を少し上げました）。</p></details>`;
  }

  function bCardHTML(){
    return `<div class="grank-b">
      <b>🎯 科目Bにも挑戦してみよう</b>
      <p>${B_RANK}ランク以上を${STREAK}回続けて取れました。科目Aの用語の区別はかなり身についています。</p>
      <p>科目Bは、短いプログラム（擬似言語）を読んで動きを追う問題と、情報セキュリティの事例問題です。専用の学習アプリ「科目B、ゼロから。」で、図を見ながら1行ずつ追う練習からはじめられます。</p>
      <a class="btn primary wide" href="${B_URL}" target="_blank" rel="noopener">科目B対策アプリを開く ↗</a>
      <button type="button" class="btn wide" data-gotrace>先にこのアプリで「処理を1行ずつ追う練習」を見る</button>
      <p class="small muted">このアプリの記録はそのまま残ります。科目Aの復習はいつでもここに戻ってこられます。</p>
    </div>`;
  }
  function goTrace(){
    if(window.guideGo){ guideGo("処理を1行ずつ追う練習"); return; }
    go("#guide");
    setTimeout(() => {
      const h = [...document.querySelectorAll(".guide h2")].find(x => x.textContent.includes("処理を1行ずつ追う"));
      if(h) h.scrollIntoView({behavior:"smooth", block:"start"});
    }, 120);
  }

  /* 結果画面：ランクを記録して表示 */
  const origEnd = gameEnd;
  gameEnd = function(p){
    origEnd(p);
    if(GM.mode && GM.mode !== "time") return;
    if(!GM.n) return;
    const g = store();
    const acc = accOf(GM.ok, GM.n), cur = rankOf(GM.pts, acc);
    let firstRank = false, showB = false;
    if(!GM.ranked && GM.n > 0){
      GM.ranked = true;
      g.plays = (g.plays || 0) + 1;
      g.hist.push({r:cur.r, pts:GM.pts, acc, t:Date.now(), ch:GM.ch || 2});
      if(g.hist.length > 20) g.hist = g.hist.slice(-20);
      g.count[cur.r] = (g.count[cur.r] || 0) + 1;
      if(!g.best || order(cur.r) < order(g.best)){ firstRank = !!g.best || cur.r !== "C"; g.best = cur.r; }
      /* 「たまに」出す：条件を満たしたら、前回の表示から5回以上あけて出す */
      const st = streakAt(g.hist, B_RANK);
      if(st >= STREAK && (!g.bShown || g.plays - g.bShown >= 5)){ showB = true; g.bShown = g.plays; }
      GM.showB = showB; GM.firstRank = firstRank;
      save();
    }
    showB = GM.showB; firstRank = GM.firstRank;
    const st = streakAt(g.hist, cur.r);
    const recent = g.hist.slice(-5);
    const box = document.createElement("div");
    box.className = "grank-res";
    box.innerHTML = `
      <div class="grank-top">${badge(cur.r, true)}<div>
        <b>${firstRank ? `はじめての${cur.r}ランク！` : `${cur.r}ランク`}</b>
        <p class="small">${cur.msg}</p>
        <p class="small num">正答率 ${acc}%${st >= 2 ? `　${cur.r}以上 ${st}回連続` : ""}</p>
      </div></div>
      <p class="grank-next">${nextGoal(GM.pts, acc, cur)}</p>
      ${recent.length > 1 ? `<div class="grank-hist"><span class="small muted">最近の結果</span>${recent.map(h => badge(h.r)).join("")}</div>` : ""}
      ${!showB && order(cur.r) <= order(B_RANK) && streakAt(g.hist, B_RANK) < STREAK ? `<p class="small muted">${B_RANK}ランク以上を${STREAK}回続けると、次のステップを案内します（いま${streakAt(g.hist, B_RANK)}回）。</p>` : ""}
      ${showB ? bCardHTML() : ""}`;
    const head = p.firstElementChild;
    head ? head.after(box) : p.prepend(box);
    const tb = box.querySelector("[data-gotrace]"); if(tb) tb.onclick = goTrace;
    if(firstRank && order(cur.r) <= order("A") && typeof confetti === "function" && !GM.newBest) setTimeout(confetti, 150);
  };

  /* スタート画面：自己ベストのランクと基準表 */
  const origRender = renderGame;
  renderGame = function(){
    origRender();
    if(GM.state === "end") return;
    const p = document.querySelector("#app .panel:last-of-type") || document.querySelector(".panel");
    const g = store();
    if(!p) return;
    const info = document.createElement("div");
    info.className = "grank-start";
    const cnt = RANKS.filter(x => g.count[x.r]).map(x => `${badge(x.r)}<span class="num small">×${g.count[x.r]}</span>`).join(" ");
    info.innerHTML = `${g.best ? `<p>これまでの最高ランク ${badge(g.best)}</p>` : `<p class="small">点数と正答率で <b>C〜SS</b> のランクが付きます。まずはBランクを目指そう。</p>`}
      ${cnt ? `<p class="small">取ったランク：${cnt}</p>` : ""}${g.bShown ? `<p class="small">🎯 科目Bの準備OK：<a href="${B_URL}" target="_blank" rel="noopener">科目B対策アプリを開く ↗</a></p>` : ""}${tableHTML()}`;
    const btn = [...p.children].find(b => b.tagName === "BUTTON" && /スタート/.test(b.textContent));
    btn ? p.insertBefore(info, btn) : p.appendChild(info);
    info.hidden = (S.ui.gm?.mode || "time") !== "time";
  };
  ROUTES.game = renderGame;
  window.KAMOKU_B_URL = B_URL;
})();
