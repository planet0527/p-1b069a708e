/* いろいろな解き方：同じ知識を、毎回ちがう形で解けるようにして飽きにくくする
   1. ヒントで当てる   … ヒントを1つずつ開く。少ないヒントで当てるほど高得点
   2. ペアそろえ       … 用語4つと説明4つを、タップで組み合わせる
   3. すべて選べ       … 6つの中から、ある分類に入るものを全部選ぶ
   4. 誤りを探せ       … 4つの説明のうち、1つだけ間違っているものを見つける（本番の「適切でないもの」対策）
   5. サバイバル       … ライフ3つで、何問続けて解けるか
   6. 60秒アタック     … 60秒で何問正解できるか
   まちがえた用語は「また見たい」に入り、理解度リストや用語ずかんで上に出てくる。 */
(function(){
  if(typeof S === "undefined" || typeof ROUTES === "undefined" || typeof TERMS === "undefined") return;
  const app = document.getElementById("app");
  const e = s => esc(String(s));
  const gl = s => { try{ return typeof glosser === "function" ? glosser()(s) : esc(s); }catch(x){ return esc(s); } };
  const P = () => ((S.ui ||= {}).play ||= {});
  const snd = (k, ...a) => { try{ window.JUICE?.play(k, ...a); }catch(x){} };
  const miss = name => { if(typeof lvSet === "function" && TERMS.some(t => t.t === name)) lvSet("t:" + name, 1); };
  const pickN = (arr, n) => shuffle(arr.slice()).slice(0, n);
  /* 説明の中の用語名を〇〇で隠す。「EDRとUTM」のような複合の名前は、部分（EDR・UTM）も隠す */
  const mask = (text, name) => typeof maskName === "function" ? maskName(text, name) : String(text).split(name).join("〇〇");
  const short = d => (String(d).match(/^.*?。/) || [String(d)])[0];
  /* 説明が用語名をそのまま含むものは、答えが見えてしまうので除く */
  const usable = () => TERMS.filter(t => t.d && !t.d.includes(t.t) && t.t.length <= 24);
  const sameCat = (t, n) => pickN(usable().filter(x => x.c === t.c && x.t !== t.t), n);
  const others = (t, n) => { const a = sameCat(t, n); return a.length >= n ? a : a.concat(pickN(usable().filter(x => x.t !== t.t && !a.includes(x)), n - a.length)); };

  const MODES = [
    ["hint", "ヒントで当てる", "💡", "ヒントを1つずつ開いて当てる。少ないヒントで当てるほど高得点"],
    ["pair", "ペアそろえ", "🔗", "用語と説明を4組そろえる。速さを競う"],
    ["all", "すべて選べ", "☑", "6つの中から、その分類に入るものを全部選ぶ"],
    ["err", "誤りを探せ", "🔍", "4つの説明から、1つだけある誤りを見つける"],
    ["surv", "サバイバル", "❤", "ライフ3つ。何問続けて解けるか"],
    ["time", "60秒アタック", "⏱", "60秒で何問正解できるか"]
  ];
  function menu(){
    app.innerHTML = pageHead("いろいろな解き方", "同じ知識でも、解き方を変えると脳が新鮮に感じて覚えやすくなります。気分で選んでください。", "happy");
    const p = document.createElement("section");
    p.className = "panel";
    p.innerHTML = `<div class="pl-grid">${MODES.map(([k, n, ic, d]) => `<button type="button" class="pl-card" data-m="${k}"><span class="pl-ic" aria-hidden="true">${ic}</span><b>${n}</b><small>${d}</small>${P()[k] ? `<small class="pl-best num">自己ベスト ${P()[k]}</small>` : ""}</button>`).join("")}</div>
      <p class="small muted">まちがえた用語は「また見たい」に入ります。迷ったら <b>おまかせ</b> で、毎回ちがう解き方が出ます。</p>
      <button type="button" class="btn primary wide" data-m="rand">🎲 おまかせ（ランダムな解き方で10問）</button>`;
    app.appendChild(p);
    p.querySelectorAll("[data-m]").forEach(b => b.onclick = () => start(b.dataset.m));
  }
  /* 共通の枠 */
  function frame(title, sub){
    app.innerHTML = pageHead(title, sub);
    const box = document.createElement("section");
    box.className = "panel pl";
    app.appendChild(box);
    return box;
  }
  function finish(box, mode, score, unit, note){
    const best = P()[mode] || 0, isBest = score > best;
    if(isBest){ P()[mode] = score; save(); if(typeof confetti === "function" && score > 0) confetti(); }
    if(typeof gainXP === "function") gainXP(Math.min(30, Math.max(2, Math.round(score))));
    box.innerHTML = `<h2>${score}${unit}</h2><p>${isBest ? "🎉 自己ベスト更新！" : `自己ベスト ${best}${unit}`}</p>${note ? `<p class="small">${note}</p>` : ""}
      <div class="row pl-end"><button type="button" class="btn primary" data-again>もう一度</button><button type="button" class="btn" data-other>ほかの解き方</button></div>`;
    box.querySelector("[data-again]").onclick = () => start(mode);
    box.querySelector("[data-other]").onclick = () => go("#play");
  }
  function start(m){
    if(m === "rand") return randomRun();
    ({hint, pair, all, err, surv, time})[m]?.();
  }

  /* ---------- 1. ヒントで当てる ---------- */
  function hint(){
    const box = frame("ヒントで当てる", "ヒントは3つまで。1つ目で当てると3点、2つ目で2点、3つ目で1点。");
    const qs = pickN(usable(), 8);
    let i = 0, score = 0;
    const step = () => {
      if(i >= qs.length) return finish(box, "hint", score, "点", `満点は${qs.length * 3}点です。`);
      const t = qs[i], o = typeof ORIGINS !== "undefined" ? ORIGINS[t.t] : null;
      const hints = [o ? mask(o.p, t.t) : mask(t.k || short(t.d), t.t), mask(t.d, t.t), t.y ? `英語では「${t.y}」` : `最初の文字は「${t.t[0]}」`];
      const opts = shuffle([t, ...others(t, 3)]);
      let shown = 1, done = false;
      const draw = () => {
        box.innerHTML = `<p class="small muted">${i + 1} / ${qs.length}　いまの得点 ${score}</p>
          <ol class="pl-hints">${hints.slice(0, shown).map((h, k) => `<li><span class="small muted">ヒント${k + 1}</span>${e(h)}</li>`).join("")}</ol>
          ${shown < 3 && !done ? `<button type="button" class="btn" data-more>次のヒントを見る（得点が1点下がる）</button>` : ""}
          <div class="pl-opts">${opts.map((x, k) => `<button type="button" class="opt" data-k="${k}">${e(x.t)}</button>`).join("")}</div><div class="pl-fb"></div>`;
        box.querySelector("[data-more]")?.addEventListener("click", () => { shown++; draw(); });
        box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
          if(done) return; done = true;
          const ok = opts[+b.dataset.k] === t, pts = ok ? 4 - shown : 0;
          score += pts;
          box.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if(opts[+x.dataset.k] === t) x.classList.add("ok"); });
          if(!ok){ b.classList.add("ng"); miss(t.t); }
          snd(ok ? "ok" : "ng", ok ? 3 - shown : 0);
          box.querySelector("[data-more]")?.remove();
          box.querySelector(".pl-fb").innerHTML = `<p class="small"><b>${ok ? `正解！ +${pts}点` : "ざんねん"}</b>　${e(t.t)}：${e(short(t.d))}</p><button type="button" class="btn primary wide" data-next>${i + 1 < qs.length ? "次へ" : "結果を見る"}</button>`;
          box.querySelector("[data-next]").onclick = () => { i++; step(); window.scrollTo(0, 0); };
        box.querySelector(".pl-fb").scrollIntoView({behavior:"smooth", block:"nearest"});   // 答え合わせが画面の外にあっても見えるように
        });
      };
      draw();
    };
    step();
  }

  /* ---------- 2. ペアそろえ ---------- */
  function pair(){
    const box = frame("ペアそろえ", "左の用語をタップしてから、右の説明をタップ。3ラウンドのタイムを競います。");
    let round = 0, missN = 0;
    const t0 = Date.now();
    const next = () => {
      if(round >= 3){
        const sec = Math.round((Date.now() - t0) / 1000), score = Math.max(0, 100 - sec - missN * 5);
        return finish(box, "pair", score, "点", `かかった時間 ${sec}秒・ミス ${missN}回（100点から、1秒ごとに1点、ミス1回ごとに5点ひく）`);
      }
      const base = pickN(usable(), 1)[0], four = shuffle([base, ...sameCat(base, 3)]).slice(0, 4);
      if(four.length < 4) return next();
      const right = shuffle(four.slice());
      let sel = null, left = 4;
      box.innerHTML = `<p class="small muted">ラウンド ${round + 1} / 3　ミス ${missN}</p><div class="pl-pair"><div>${four.map((t, k) => `<button type="button" class="pl-l" data-l="${k}">${e(t.t)}</button>`).join("")}</div><div>${right.map((t, k) => `<button type="button" class="pl-r" data-r="${k}">${e(mask(short(t.d), t.t))}</button>`).join("")}</div></div>`;
      box.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { box.querySelectorAll("[data-l]").forEach(x => x.classList.toggle("sel", x === b)); sel = +b.dataset.l; });
      box.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
        if(sel === null || b.disabled) return;
        const L = box.querySelector(`[data-l="${sel}"]`);
        if(right[+b.dataset.r] === four[sel]){
          b.disabled = L.disabled = true; b.classList.add("done"); L.classList.add("done"); L.classList.remove("sel"); sel = null; left--;
          snd("place", 4 - left);
          if(!left){ round++; setTimeout(next, 450); }
        } else { missN++; miss(four[sel].t); snd("soft"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); box.querySelector(".small.muted").textContent = `ラウンド ${round + 1} / 3　ミス ${missN}`; }
      });
    };
    next();
  }

  /* ---------- 3. すべて選べ ---------- */
  function all(){
    const box = frame("すべて選べ", "6つの中から、その分類に入るものを全部選んで「決定」。全部合っていれば正解です。");
    const G = (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).filter(g => g.items.length >= 3);
    if(G.length < 5){ box.textContent = "問題を作れませんでした。"; return; }
    let i = 0, ok = 0;
    const N = 8;
    const step = () => {
      if(i >= N) return finish(box, "all", ok, "問", `${N}問中${ok}問を完全正解。`);
      const g = pickN(G, 1)[0], inN = 2 + Math.floor(Math.random() * 3);
      const ins = pickN(g.items, Math.min(inN, g.items.length)).map(x => x[0]);
      const outs = [];
      /* まちがいの候補は、まず同じ分野のほかの分類から選ぶ（簡単すぎないように）。足りなければ別の分野から */
      const inGroup = x => G.some(k => k.label === g.label && k.items.some(y => y[0] === x));
      /* 同じ分野から選ぶと「どちらとも言える」候補が混ざる（例：Webのしくみ と DNS）ので、まちがいの候補は別の分野から選ぶ */
      const from = {};
      for(const h of shuffle(G.filter(h => h.sec !== g.sec))){
        if(ins.length + outs.length >= 6) break;
        const c = h.items.map(x => x[0]).find(x => !ins.includes(x) && !outs.includes(x) && !inGroup(x) && !g.label.includes(x) && !x.includes(g.label));
        if(c){ outs.push(c); from[c] = h.label; }
      }
      for(const h of []){
        const c = h.items.map(x => x[0]).find(x => !ins.includes(x) && !outs.includes(x) && !G.some(k => k.label === g.label && k.items.some(y => y[0] === x)));
        if(c) outs.push(c);
        if(ins.length + outs.length >= 6) break;
      }
      const items = shuffle([...ins, ...outs]);
      const picked = new Set();
      box.innerHTML = `<p class="small muted">${i + 1} / ${N}　正解 ${ok}</p><p class="q">「${e(g.label)}」に入るものを<b>すべて</b>選べ。</p>
        <div class="pl-all">${items.map((x, k) => `<button type="button" class="pl-chk" data-k="${k}" aria-pressed="false">${e(x)}</button>`).join("")}</div>
        <button type="button" class="btn primary wide" data-go>決定</button><div class="pl-fb"></div>`;
      box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = +b.dataset.k; if(picked.has(k)) picked.delete(k); else picked.add(k); b.setAttribute("aria-pressed", picked.has(k)); });
      box.querySelector("[data-go]").onclick = ev => {
        ev.target.remove();
        const good = items.every((x, k) => ins.includes(x) === picked.has(k));
        if(good) ok++;
        snd(good ? "ok" : "ng", ok);
        box.querySelectorAll("[data-k]").forEach(b => { const x = items[+b.dataset.k], should = ins.includes(x); b.disabled = true; b.classList.add(should ? "in" : "out"); if(should !== picked.has(+b.dataset.k)){ b.classList.add("wrongpick"); miss(x); } });
        box.querySelector(".pl-fb").innerHTML = `<p class="small"><b>${good ? "完全正解！" : "おしい"}</b>　「${e(g.label)}」に入るのは ${ins.map(e).join("・")}。</p>${outs.length ? `<p class="small muted">ほかは別の分類：${outs.map(x => `${e(x)}（${e(from[x] || "")}）`).join("、")}</p>` : ""}<button type="button" class="btn primary wide" data-next>${i + 1 < N ? "次へ" : "結果を見る"}</button>`;
        box.querySelector("[data-next]").onclick = () => { i++; step(); window.scrollTo(0, 0); };
        box.querySelector(".pl-fb").scrollIntoView({behavior:"smooth", block:"nearest"});   // 答え合わせが画面の外にあっても見えるように
      };
    };
    step();
  }

  /* ---------- 4. 誤りを探せ ---------- */
  function errQ(){
    const four = pickN(usable(), 1);
    const base = four[0], rest = sameCat(base, 4);
    if(rest.length < 4) return null;
    const ts = [base, rest[0], rest[1], rest[2]];
    const wrongI = Math.floor(Math.random() * 4);
    const lines = ts.map((t, k) => k === wrongI ? {t, d: mask(short(rest[3].d), rest[3].t), real: rest[3]} : {t, d: mask(short(t.d), t.t)});
    return {lines, wrongI};
  }
  function err(){
    const box = frame("誤りを探せ", "本番でよく出る「適切でないものはどれか」の練習。4つのうち、用語と説明の組合せが間違っているものを1つ選びます。");
    let i = 0, ok = 0;
    const N = 8;
    const step = () => {
      if(i >= N) return finish(box, "err", ok, "問", `${N}問中${ok}問正解。`);
      const Q = errQ(); if(!Q) return step();
      box.innerHTML = `<p class="small muted">${i + 1} / ${N}　正解 ${ok}</p><p class="q">用語と説明の組合せとして、<b>誤っているもの</b>はどれか。</p>
        <div class="pl-opts">${Q.lines.map((l, k) => `<button type="button" class="opt pl-line" data-k="${k}"><b>${e(l.t.t)}</b><span>${e(l.d)}</span></button>`).join("")}</div><div class="pl-fb"></div>`;
      box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        const k = +b.dataset.k, good = k === Q.wrongI, W = Q.lines[Q.wrongI];
        if(good) ok++; else miss(W.t.t);
        snd(good ? "ok" : "ng", ok);
        box.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if(+x.dataset.k === Q.wrongI) x.classList.add("ok"); });
        if(!good) b.classList.add("ng");
        box.querySelector(".pl-fb").innerHTML = `<p class="small"><b>${good ? "正解！" : "ざんねん"}</b>　誤りは「${e(W.t.t)}」。その説明は「${e(W.real.t)}」のもの。正しくは：${e(short(W.t.d))}</p><button type="button" class="btn primary wide" data-next>${i + 1 < N ? "次へ" : "結果を見る"}</button>`;
        box.querySelector("[data-next]").onclick = () => { i++; step(); window.scrollTo(0, 0); };
        box.querySelector(".pl-fb").scrollIntoView({behavior:"smooth", block:"nearest"});   // 答え合わせが画面の外にあっても見えるように
      });
    };
    step();
  }

  /* 本番形式のオリジナル問題（計算以外） */
  const bankQs = () => QBANK.filter(q => !q.kind && !q.diff && !q.calcQ && q.id);

  /* ---------- 5. サバイバル ---------- */
  function surv(){
    const box = frame("サバイバル", "ライフは3つ。まちがえると1つ減ります。何問続けて正解できるか挑戦！");
    const pool = shuffle(bankQs().slice());
    let i = 0, life = 3, ok = 0;
    const step = () => {
      if(life <= 0 || i >= pool.length) return finish(box, "surv", ok, "問", "まちがえた問題は間違いノートに入っています。");
      const q = pool[i];
      box.innerHTML = `<p class="pl-life" aria-label="ライフ ${life}">${"❤".repeat(life)}${"♡".repeat(3 - life)}　<span class="small muted">正解 ${ok}</span></p>`;
      const nx = document.createElement("button");
      nx.type = "button"; nx.className = "btn primary wide"; nx.hidden = true;
      box.appendChild(quiz(gl(q.q), q.opts, q.a, good => {
        if(typeof rec === "function") rec(q, good);
        if(good) ok++; else life--;
        nx.textContent = life <= 0 ? "結果を見る" : "次へ"; nx.hidden = false;
        return `<p class="small">${good ? "" : `ライフ −1（残り ${life}）`}</p>`;
      }, `<p>${gl(q.exp || "")}</p>`));
      nx.onclick = () => { i++; step(); window.scrollTo(0, 0); };
      box.appendChild(nx);
    };
    step();
  }

  /* ---------- 6. 60秒アタック ---------- */
  function time(){
    const box = frame("60秒アタック", "説明を読んで用語を選ぶ。60秒で何問正解できるか！ まちがえると2秒減ります。");
    let ok = 0, left = 60, timer = null, done = false;
    const end = () => { if(done) return; done = true; clearInterval(timer); finish(box, "time", ok, "問"); };
    const bar = document.createElement("div"); bar.className = "pl-timer";
    const step = () => {
      if(done) return;
      const t = pickN(usable(), 1)[0], opts = shuffle([t, ...others(t, 3)]);
      box.innerHTML = "";
      box.appendChild(bar);
      const body = document.createElement("div");
      body.innerHTML = `<p class="small muted">正解 ${ok}</p><p class="q">${e(mask(short(t.d), t.t))}</p><div class="pl-opts pl-fast">${opts.map((x, k) => `<button type="button" class="opt" data-k="${k}">${e(x.t)}</button>`).join("")}</div>`;
      box.appendChild(body);
      body.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        if(body.dataset.done) return; body.dataset.done = 1;   // 連打で2回数えないように
        const good = opts[+b.dataset.k] === t;
        if(good){ ok++; snd("quick", ok); } else { left = Math.max(0, left - 2); miss(t.t); snd("soft"); }
        b.classList.add(good ? "ok" : "ng");
        setTimeout(step, good ? 150 : 450);
      });
    };
    const tick = () => { if(!document.body.contains(box)){ clearInterval(timer); return; } left--; bar.style.setProperty("--p", left / 60); bar.textContent = `残り ${left}秒`; if(left <= 0) end(); };
    bar.style.setProperty("--p", 1); bar.textContent = "残り 60秒";
    step();
    timer = setInterval(tick, 1000);
  }

  /* ---------- おまかせ：毎回ちがう解き方で10問 ---------- */
  function randomRun(){
    const box = frame("おまかせ10問", "1問ごとに解き方が変わります。");
    const kinds = ["hint", "err", "term", "bank", "rev"];
    let i = 0, ok = 0;
    const step = () => {
      if(i >= 10) return finish(box, "rand", ok, "問", "10問中の正解数です。");
      const k = kinds[Math.floor(Math.random() * kinds.length)];
      const nx = document.createElement("button");
      nx.type = "button"; nx.className = "btn primary wide"; nx.hidden = true; nx.textContent = i < 9 ? "次へ" : "結果を見る";
      nx.onclick = () => { i++; step(); window.scrollTo(0, 0); };
      box.innerHTML = `<p class="small muted">${i + 1} / 10　正解 ${ok}</p>`;
      let qz;
      if(k === "bank"){
        const q = pickN(bankQs(), 1)[0];
        box.insertAdjacentHTML("beforeend", `<p class="pl-tag">本番形式</p>`);
        qz = quiz(gl(q.q), q.opts, q.a, good => { if(typeof rec === "function") rec(q, good); if(good) ok++; nx.hidden = false; return ""; }, `<p>${gl(q.exp || "")}</p>`);
      } else if(k === "err"){
        const Q = errQ(); if(!Q) return step();
        box.insertAdjacentHTML("beforeend", `<p class="pl-tag">誤りを探せ</p>`);
        qz = quiz("用語と説明の組合せとして、<b>誤っているもの</b>はどれか。", Q.lines.map(l => `<b>${e(l.t.t)}</b>：${e(l.d)}`), Q.wrongI, good => { if(good) ok++; else miss(Q.lines[Q.wrongI].t.t); nx.hidden = false; return ""; }, `<p>誤りは「${e(Q.lines[Q.wrongI].t.t)}」。その説明は「${e(Q.lines[Q.wrongI].real.t)}」のもの。</p>`);
      } else {
        const t = pickN(usable(), 1)[0], opts = shuffle([t, ...others(t, 3)]);
        if(k === "rev"){
          box.insertAdjacentHTML("beforeend", `<p class="pl-tag">用語→説明</p>`);
          qz = quiz(`「${e(t.t)}」の説明として正しいものはどれか。`, opts.map(x => e(mask(short(x.d), x.t))), opts.indexOf(t), good => { if(good) ok++; else miss(t.t); nx.hidden = false; return ""; }, `<p>${e(t.d)}</p>`);
        } else if(k === "hint"){
          const o = typeof ORIGINS !== "undefined" ? ORIGINS[t.t] : null;
          box.insertAdjacentHTML("beforeend", `<p class="pl-tag">${o ? "困りごとから当てる" : "説明から当てる"}</p>`);
          qz = quiz(e(o ? mask(o.p, t.t) : mask(short(t.d), t.t)) + (o ? "<br><small>この困りごとを解決するために生まれたものは？</small>" : ""), opts.map(x => e(x.t)), opts.indexOf(t), good => { if(good) ok++; else miss(t.t); nx.hidden = false; return ""; }, `<p>${e(t.d)}</p>`);
        } else {
          box.insertAdjacentHTML("beforeend", `<p class="pl-tag">説明→用語</p>`);
          qz = quiz(e(mask(t.d, t.t)), opts.map(x => e(x.t)), opts.indexOf(t), good => { if(good) ok++; else miss(t.t); nx.hidden = false; return ""; }, `<p>${e(t.k || "")}</p>`);
        }
      }
      box.appendChild(qz); box.appendChild(nx);
    };
    step();
  }

  ROUTES.play = menu;
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#play")){
    const k = MENU.findIndex(m => m.go === "#practice");
    MENU.splice(k < 0 ? 1 : k + 1, 0, {go:"#play", icon:"解", title:"いろいろな解き方", color:"#7c3aed", sub:() => "ヒント・ペア・誤り探し・サバイバルなど6種類"});
  }
})();
