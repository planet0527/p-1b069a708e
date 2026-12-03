/* 仕分けゲームの改良
   - 出題を大幅に増やす（まぎらわしい用語グループ DIFF_GROUPS からも2択を作る）
   - 分野をしぼれる
   - モード：タイムアタック（60秒・ランク対象）／サドンデス（1ミスで終了）／じっくり（時間なし・間違えたら解説）
   - 間違えた説明は覚えておき、次から多めに出す。終わったら「間違えたものだけ」でやり直せる
   - キーボード：← / → または 1 / 2 */
(function(){
  const PAIR_SEC = ["db","db","sys","sys","dev","mgmt","sysst","sysst","sysst","basic","nw","nw","sec","db","hw","sys","st","dev","sec","st","sys","nw"];
  const BASE = PAIRS.flatMap(([a,b,list], i) => list.map(([d,c]) => ({d, a, b, c, sec:PAIR_SEC[i] || null, src:"pair"})));

  /* 用語ごとの説明（間違えたときに「選んだほうは何か」を見せる） */
  const DEF = {};
  (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).forEach(g => g.items.forEach(([t, d]) => { DEF[t] ||= d; }));

  /* DIFF_GROUPS の1項目から、同じグループのほかの用語を相手にした2択を作る */
  const GROUP_ITEMS = (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).flatMap(g =>
    g.items.filter(([t, d]) => !g.items.some(([u]) => d.includes(u)))
      .map(([t, d]) => ({d, t, sec:g.sec, label:g.label, others:g.items.map(x => x[0]).filter(u => u !== t), src:"group"})));
  function makeItem(x){
    if(x.src !== "group") return x;
    const o = x.others[Math.floor(Math.random() * x.others.length)];
    return Math.random() < .5 ? {d:x.d, a:x.t, b:o, c:0, sec:x.sec, label:x.label} : {d:x.d, a:o, b:x.t, c:1, sec:x.sec, label:x.label};
  }
  const POOL = [...BASE, ...GROUP_ITEMS];

  const MODES = {
    time:   {name:"60秒勝負", sub:"何点取れるか。ランクが付きます", icon:"⏱"},
    sudden: {name:"サドンデス",     sub:"1回でも間違えたら終了。何問続くか", icon:"🔥"},
    slow:   {name:"じっくり",       sub:"時間制限なし・20問。間違えたら解説を読める", icon:"🐢"}
  };
  const cfg = () => { S.ui ||= {}; return (S.ui.gm ||= {mode:"time", sec:"all"}); };
  const miss = () => { S.ui ||= {}; return (S.ui.gmiss ||= {}); };
  const bests = () => { S.ui ||= {}; return (S.ui.gbest ||= {sudden:0, slow:0}); };

  function poolFor(sec){ return sec === "all" ? POOL : POOL.filter(x => x.sec === sec); }
  /* 苦手（前に間違えた説明）ほど出やすくする */
  function buildDeck(sec, only){
    const src = only || poolFor(sec), m = miss();
    const keyed = src.map(x => ({x, k: Math.pow(Math.random(), 1 / (1 + Math.min(m[x.d] || 0, 4) * 1.5))}));
    return keyed.sort((p, q) => q.k - p.k).map(o => o.x);
  }

  /* ---------- スタート画面：モードと分野を選ぶ ---------- */
  const origRender = renderGame;
  renderGame = function(){
    origRender();
    if(GM.state === "end") return;
    const p = [...app.querySelectorAll(".panel")].pop();
    if(!p) return;
    const c = cfg(), bs = bests(), weak = Object.keys(miss()).length;
    const ex = p.querySelector("p"); if(ex) ex.remove();
    const best = p.querySelector(".muted"); if(best && /自己ベスト/.test(best.textContent)) best.remove();
    const secs = SECTIONS.filter(s => poolFor(s.id).length >= 6);
    const box = document.createElement("div");
    box.className = "g2-setup";
    box.innerHTML = `
      <p class="g2-ex">説明を見て、<b>左右どちらの用語か</b>を選ぶゲームです。全${POOL.length}問の中から出ます。</p>
      <div class="g2-modes">${Object.entries(MODES).map(([k, m]) => `<button type="button" class="g2-mode${c.mode === k ? " on" : ""}" data-mode="${k}">
        <span class="g2-ic">${m.icon}</span><b>${m.name}</b><small>${m.sub}</small>
        <small class="g2-best num">${k === "time" ? `ベスト ${S.best.game}点` : k === "sudden" ? `ベスト ${bs.sudden}問連続` : bs.slow ? `ベスト ${bs.slow}/20` : ""}</small></button>`).join("")}</div>
      <label class="g2-sec">分野 <select id="g2sec"><option value="all">すべての分野（${POOL.length}問）</option>
        ${secs.map(s => `<option value="${s.id}"${c.sec === s.id ? " selected" : ""}>${esc(s.title)}（${poolFor(s.id).length}問）</option>`).join("")}</select></label>
      ${weak ? `<p class="small muted">前に間違えた説明（${weak}個）は、多めに出ます。</p>` : ""}
      ${matchMedia("(hover:hover)").matches ? `<p class="small muted">← → キー（または 1・2）でも答えられます。</p>` : ""}`;
    p.style.textAlign = "";
    p.prepend(box);
    const start = [...p.querySelectorAll("button")].find(b => /スタート/.test(b.textContent));
    const label = () => { if(start) start.textContent = c.mode === "time" ? "スタート（60秒）" : c.mode === "sudden" ? "スタート（1ミスで終了）" : "スタート（20問）"; };
    label();
    box.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      c.mode = b.dataset.mode; save();
      box.querySelectorAll("[data-mode]").forEach(x => x.classList.toggle("on", x === b)); label();
      const info = p.querySelector(".grank-start"); if(info) info.hidden = c.mode !== "time";
    });
    box.querySelector("#g2sec").onchange = e => { c.sec = e.target.value; save(); };
    const info = p.querySelector(".grank-start"); if(info) info.hidden = c.mode !== "time";
  };

  /* ---------- 本体 ---------- */
  let keyH = null;
  gameStart = function(p, only){
    const c = cfg(), mode = only ? "slow" : c.mode;
    const timed = mode === "time";
    const limit = mode === "slow" ? Math.min(20, (only || poolFor(c.sec)).length) : Infinity;
    GM = {state:"play", mode, sec:c.sec, retry:!!only, pts:0, ok:0, n:0, combo:0, max:0, missed:[], deck:buildDeck(c.sec, only), k:0,
          end: timed ? Date.now() + GAME_SEC*1000 : 0, t0:Date.now(), limit, lock:false, cur:null};
    p.style.textAlign = "";
    p.innerHTML = `
      <div class="row between"><span class="num">${timed ? `<b id="gTime">${GAME_SEC}</b>秒` : mode === "sudden" ? `<b id="gTime">0</b>問連続` : `<b id="gTime">1</b> / ${limit}`}</span>
        <span class="combo num" id="gCombo">コンボ 0</span><span class="num">${mode === "time" ? `<b id="gPts">0</b>点` : `正解 <b id="gPts">0</b>`}</span></div>
      <div class="bar"><i id="gBar" style="width:${timed ? 100 : 0}%"></i></div>
      <div class="g2-tag small muted" id="gTag"></div>
      <div class="game-q" id="gQ"></div>
      <div class="game-btns"><button type="button" id="gA"></button><button type="button" id="gB"></button></div>
      <div id="gExp"></div>
      ${timed ? "" : `<button type="button" class="btn wide" id="gQuit">やめて結果を見る</button>`}`;
    const lab = t => (typeof GLOSS !== "undefined" && GLOSS[t]) ? `${esc(t)}<small class="gfull">${esc(GLOSS[t][0])}</small>` : esc(t);
    const show = () => {
      if(GM.k >= GM.deck.length){ GM.deck = buildDeck(GM.sec, only); GM.k = 0; }
      const it = GM.cur = makeItem(GM.deck[GM.k]);
      const q = $("#gQ"); q.textContent = it.d; q.className = "game-q";
      $("#gA").innerHTML = lab(it.a); $("#gB").innerHTML = lab(it.b);
      $("#gA").disabled = $("#gB").disabled = false;
      const s = it.sec && secOf(it.sec);
      $("#gTag").textContent = [s && s.title, it.label].filter(Boolean).join("・");
      $("#gExp").innerHTML = "";
      if(!timed) $("#gTime").textContent = mode === "sudden" ? GM.ok : GM.n + 1;
    };
    const finish = () => {
      if(GM.state !== "play") return;
      clearTick(); detachKeys();
      GM.state = "end";
      GM.sec2 = Math.round((Date.now() - GM.t0) / 1000);
      S.maxCombo = Math.max(S.maxCombo, GM.max);
      if(mode === "time"){ GM.newBest = GM.pts > S.best.game; if(GM.newBest) S.best.game = GM.pts; }
      else if(!only){
        const b = bests(), v = GM.ok;
        GM.newBest = v > (b[mode] || 0); if(GM.newBest) b[mode] = v;
      }
      day().game++; gainXP(GM.ok * 2); checkMissions(); save();
      render();
    };
    GM.finish = finish;
    const next = () => {
      GM.lock = false; GM.k++;
      if(GM.state !== "play" || !$("#gQ")) return;
      if(GM.n >= GM.limit) return finish();
      show();
    };
    const answer = choice => {
      if(GM.lock || GM.state !== "play") return;
      const it = GM.cur; GM.n++;
      const ok = choice === it.c, m = miss();
      const right = it.c ? it.b : it.a, wrong = it.c ? it.a : it.b;
      if(ok){
        GM.ok++; GM.combo++; GM.max = Math.max(GM.max, GM.combo);
        GM.pts += mode === "time" ? 10 + Math.min(GM.combo-1, 10)*2 : 1;
        if(m[it.d]){ m[it.d]--; if(m[it.d] <= 0) delete m[it.d]; }
      } else {
        GM.combo = 0; GM.missed.push(it); m[it.d] = (m[it.d] || 0) + 1;
      }
      const q = $("#gQ");
      q.className = "game-q " + (ok ? "ok" : "ng");
      if(!ok) q.innerHTML = `${esc(it.d)}<span class="g2-right">正解は「${esc(right)}」</span>`;
      $("#gPts").textContent = mode === "time" ? GM.pts : GM.ok;
      const cb = $("#gCombo"); cb.textContent = `コンボ ${GM.combo}`; cb.classList.toggle("hot", GM.combo >= 5);
      if(ok && GM.combo % 5 === 0) burst(cb, 10);
      if(!timed) $("#gBar").style.width = (mode === "slow" ? GM.n / GM.limit * 100 : Math.min(100, GM.ok * 2)) + "%";
      GM.lock = true;
      $("#gA").disabled = $("#gB").disabled = true;
      if(!ok && mode === "sudden"){ setTimeout(finish, 1400); return; }
      if(!ok && mode === "slow"){
        $("#gExp").innerHTML = `<div class="g2-exp">${DEF[wrong] ? `<p><b>${esc(wrong)}</b>：${esc(DEF[wrong])}</p>` : ""}${DEF[right] && DEF[right] !== it.d ? `<p><b>${esc(right)}</b>：${esc(DEF[right])}</p>` : ""}
          <button type="button" class="btn primary wide" id="gNext">次へ</button></div>`;
        $("#gNext").onclick = next; $("#gNext").focus();
        return;
      }
      setTimeout(next, ok ? 180 : 900);
    };
    $("#gA").onclick = () => answer(0);
    $("#gB").onclick = () => answer(1);
    const quit = $("#gQuit"); if(quit) quit.onclick = () => { if(GM.n) finish(); else { GM = {state:"ready"}; detachKeys(); render(); } };
    detachKeys();
    keyH = e => {
      if(GM.state !== "play" || !$("#gQ")){ detachKeys(); return; }
      if(e.key === "ArrowLeft" || e.key === "1"){ answer(0); e.preventDefault(); e.stopImmediatePropagation(); }
      else if(e.key === "ArrowRight" || e.key === "2"){ answer(1); e.preventDefault(); e.stopImmediatePropagation(); }
    };
    document.addEventListener("keydown", keyH, true);
    show();
    clearTick();
    if(timed){
      tick = setInterval(() => {
        const left = Math.max(0, GM.end - Date.now());
        const t = $("#gTime"); if(!t){ clearTick(); detachKeys(); return; }
        t.textContent = Math.ceil(left/1000);
        $("#gBar").style.width = (left / (GAME_SEC*1000) * 100) + "%";
        if(left <= 0) finish();
      }, 100);
    }
  };
  function detachKeys(){ if(keyH){ document.removeEventListener("keydown", keyH, true); keyH = null; } }

  /* ---------- 結果画面 ---------- */
  const origEnd = gameEnd;
  gameEnd = function(p){
    if(GM.mode === "time" || !GM.mode){
      origEnd(p);
    } else {
      if(GM.newBest) setTimeout(confetti, 150);
      const total = GM.mode === "slow" ? GM.n : GM.ok;
      const head = GM.retry ? "やり直しおわり" : GM.newBest ? "自己ベスト更新！" : GM.mode === "sudden" ? "ゲームオーバー" : "おつかれさま";
      const big = GM.mode === "sudden" ? `${GM.ok}<span style="font-size:18px">問連続</span>` : `${GM.ok}<span style="font-size:18px"> / ${total}</span>`;
      const uniq = [];
      GM.missed.forEach(m => { if(!uniq.some(u => u.d === m.d)) uniq.push(m); });
      p.innerHTML = `<div style="text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center">
        ${mascot(GM.newBest ? "happy" : "normal","bob")}<span class="phase">${head}</span>
        <span class="big">${big}</span>
        <p class="num small">${MODES[GM.mode].name}　最大コンボ ${GM.max}</p>
        <p class="xp-pop">+${GM.ok*2} XP</p></div>
        ${uniq.length ? `<div><b>間違えた説明（ここだけ覚え直そう）</b><div class="missed">${uniq.map(m=>`<div>${esc(m.d)} → <b>${esc(m.c ? m.b : m.a)}</b></div>`).join("")}</div></div>` : (GM.n ? "<p>ノーミス！ 完ぺきです。</p>" : "")}`;
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn primary wide"; b.textContent = "もう1回";
      b.onclick = () => { GM = {state:"ready"}; gameStart(p); };
      p.appendChild(b);
    }
    /* 共通：速さと、間違えたものだけやり直す */
    const missedSrc = [];
    GM.missed.forEach(m => { if(!missedSrc.some(u => u.d === m.d)) missedSrc.push({...m, src:"pair"}); });
    const extra = document.createElement("div");
    extra.className = "g2-after";
    const per = GM.n ? (GM.sec2 / GM.n).toFixed(1) : 0;
    extra.innerHTML = `${GM.n ? `<p class="small muted num">1問あたり 約${per}秒${GM.mode === "time" ? "（2秒を切るとSランクが見えてきます）" : ""}</p>` : ""}`;
    if(missedSrc.length){
      const r = document.createElement("button");
      r.type = "button"; r.className = "btn wide"; r.textContent = `間違えた${missedSrc.length}問だけ、じっくりやり直す`;
      r.onclick = () => { const keep = missedSrc; GM = {state:"ready"}; gameStart(p, keep); };
      extra.appendChild(r);
    }
    const back = document.createElement("button");
    back.type = "button"; back.className = "btn wide"; back.textContent = "モード・分野を選び直す";
    back.onclick = () => { GM = {state:"ready"}; render(); };
    extra.appendChild(back);
    p.appendChild(extra);
  };
  ROUTES.game = renderGame;
})();
