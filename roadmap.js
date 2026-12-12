/* 学習ロードマップ：分野ごとに「いまどの段階か」と「次にやること」を1画面で示す
   段階：① 用語を知る → ② 理由がわかる → ③ 問題が解ける → ④ 仕上げ（模擬試験）
   初心者が「次に何をすればいいか」で迷わないようにするための画面。 */
(function(){
  if(typeof S === "undefined" || typeof ROUTES === "undefined" || typeof SECTIONS === "undefined") return;
  const app = document.getElementById("app");
  const e = s => esc(String(s));
  /* 用語ずかんの分類 → 試験の分野 */
  const C2S = {ai:"basic", basic:"basic", hw:"hw", sys:"sys", db:"db", nw:"nw", sec:"sec", dev:"dev", mgmt:"mgmt", st:"st", law:"st"};
  const STAGES = [
    ["用語を知る", "用語ずかん・単語カードで、言葉の意味を知る"],
    ["理由がわかる", "なぜ生まれた？辞典で、その技術がある理由をつかむ"],
    ["問題が解ける", "問題演習で、正答率70%以上を目指す"],
    ["仕上げ", "模擬試験と、見直しどきの復習で定着させる"]
  ];
  const lv = k => (typeof lvGet === "function" ? lvGet(k) : 0);
  function stat(sec){
    const terms = (typeof TERMS !== "undefined" ? TERMS : []).filter(t => C2S[t.c] === sec || (sec === "sysst" && t.c === "st" && /システム|情報|業務|IT|AI|DX|EC|e-|電子/.test(t.t)));
    const tDone = terms.filter(t => lv("t:" + t.t) >= 2 || S.terms?.[t.t]).length;
    const whys = typeof ORIGINS === "undefined" ? [] : Object.keys(ORIGINS).filter(n => terms.some(t => t.t === n));
    const wDone = whys.filter(n => lv("w:" + n) >= 2).length;
    const r = (typeof secRates === "function" ? secRates() : {})[sec] || {ids:0, right:0};
    const acc = r.ids ? r.right / r.ids : 0;
    const pT = terms.length ? tDone / terms.length : 1, pW = whys.length ? wDone / whys.length : 1;
    /* 4つの目標を別々に判定し、問題が解けていれば用語・理由が少なくても先の段階として扱う */
    const ok = [pT >= .3, pW >= .3, r.ids >= 15 && acc >= .7, r.ids >= 40 && acc >= .8];
    const stage = ok[3] ? 4 : ok[2] ? 3 : (ok[0] && ok[1]) ? 2 : (ok[0] || ok[1] || r.ids > 0) ? 1 : 0;
    return {terms:terms.length, tDone, whys:whys.length, wDone, ids:r.ids, acc, stage, pT, pW, ok};
  }
  function next(sec, st){
    const cat = Object.keys(C2S).find(c => C2S[c] === sec && c !== "ai" && c !== "law") || "all";
    /* まだ達成していない、いちばん手前の目標をすすめる */
    if(!st.ok[0]) return ["用語ずかんで用語を覚える", () => { if(typeof TM !== "undefined"){ TM.q = ""; TM.cat = sec === "sysst" ? "st" : cat; TM.mode = "all"; } go("#terms"); }];
    if(!st.ok[1]) return ["なぜ生まれた？を読む", () => { if(window.WHY_CAT) WHY_CAT(sec === "sysst" ? "st" : cat); else go("#why"); }];
    if(!st.ok[2] || !st.ok[3]) return [st.ok[2] ? "もう少し解いて80%へ" : "この分野の問題を解く", () => { if(typeof PR !== "undefined"){ PR.sec = sec; PR.src = "mix"; (S.ui.pr ||= {}).sec = sec; S.ui.pr.src = "mix"; save(); } go("#practice"); }];
    return ["模擬試験で確かめる", () => go("#mock")];
  }
  function render(){
    const rows = SECTIONS.map(s => [s, stat(s.id)]);
    const total = rows.reduce((a, [, st]) => a + st.stage, 0), max = rows.length * 4;
    app.innerHTML = pageHead("学習ロードマップ", "分野ごとに、いまの段階と次にやることを示します。上から順でなくても、好きな分野から進めてOK。", "happy");
    const top = document.createElement("section");
    top.className = "panel";
    top.innerHTML = `<ol class="rm-steps">${STAGES.map(([n, d], i) => `<li><span class="rm-no">${i + 1}</span><div><b>${n}</b><small>${d}</small></div></li>`).join("")}</ol>
      <div class="bar rm-bar" aria-hidden="true"><i style="width:${total / max * 100}%"></i></div><p class="small muted">全体の進み具合 ${Math.round(total / max * 100)}%（10分野 × 4段階）</p>`;
    app.appendChild(top);
    const list = document.createElement("div");
    list.className = "rm-list";
    list.innerHTML = rows.map(([s, st], i) => `<article class="rm-card">
      <div class="rm-head"><b>${e(s.title)}</b><span class="rm-badge s${st.stage}">${st.stage ? `段階${st.stage}：${STAGES[st.stage - 1][0]}` : "まだ始めていない"}</span></div>
      <div class="rm-track" aria-hidden="true">${[0,1,2,3].map(k => `<i class="${k < st.stage ? "on" : ""}"></i>`).join("")}</div>
      <ul class="rm-nums">
        <li>用語 <b>${st.tDone}</b>/${st.terms}</li>
        <li>なぜ？ <b>${st.wDone}</b>/${st.whys}</li>
        <li>問題 <b>${st.ids}</b>問・正答率 <b>${st.ids ? Math.round(st.acc * 100) : "−"}${st.ids ? "%" : ""}</b></li>
      </ul>
      <button type="button" class="btn ${st.stage < 4 ? "primary" : ""} wide" data-i="${i}">次：${e(next(s.id, st)[0])}</button>
    </article>`).join("");
    app.appendChild(list);
    list.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const [s, st] = rows[+b.dataset.i]; next(s.id, st)[1](); });
  }
  ROUTES.road = render;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#road")){
    MENU.splice(0, 0, {go:"#road", icon:"道", title:"学習ロードマップ", color:"#15803d", sub:() => { try{ const n = SECTIONS.reduce((a, s) => a + stat(s.id).stage, 0); return `全体 ${Math.round(n / (SECTIONS.length * 4) * 100)}%・次にやることがわかる`; }catch(x){ return "次にやることがわかる"; } }});
  }
})();
