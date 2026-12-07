/* 演出と効果音：解いている手ごたえを音と光で返し、脳が飽きないように変化をつける
   ・効果音は Web Audio でその場で合成（音声ファイルなし）。正解音は数種類をランダムに使い、連続正解で音程が上がる
   ・連続正解コンボ（3・5・10…で演出が大きくなる）、10連続でフィーバー
   ・ときどき出るラッキーボーナス（XP追加）
   ・長く続けたら気分転換の提案
   すべて「設定 → 演出と効果音」でオン・オフできる */
(function(){
  if(typeof S === "undefined") return;
  const DEF = {sfx:"on", vol:"mid", tapSfx:"off", vib:"on", streak:"on", lucky:"on", breakTip:"on", motion:"on"};
  const get = k => (S.ui?.cfg?.[k]) ?? DEF[k];
  const reduce = () => get("motion") === "off" || (typeof reduceMotion === "function" && reduceMotion());

  /* ---------- 振動の一括オン・オフ ---------- */
  try{
    const v0 = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
    if(v0) navigator.vibrate = function(p){ if(get("vib") === "off") return false; try{ return v0(p); }catch(e){ return false; } };
  }catch(e){}
  const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };

  /* ---------- 音 ---------- */
  let ctx = null, master = null, lastUser = 0;
  const VOL = {low:.18, mid:.38, high:.7};
  function ac(){
    if(get("sfx") === "off") return null;
    try{
      if(!ctx){ const A = window.AudioContext || window.webkitAudioContext; if(!A) return null; ctx = new A(); master = ctx.createGain(); master.connect(ctx.destination); }
      if(ctx.state === "suspended") ctx.resume();
      master.gain.value = VOL[get("vol")] ?? VOL.mid;
      return ctx;
    }catch(e){ return null; }
  }
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  function tone(n, t0, dur, type = "sine", g = .5, slide = 0){
    const c = ac(); if(!c) return;
    const o = c.createOscillator(), e = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(midi(n), t);
    if(slide) o.frequency.exponentialRampToValueAtTime(midi(n + slide), t + dur);
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(g, t + 0.012);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e); e.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t0, dur, g = .2, hp = 3000){
    const c = ac(); if(!c) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for(let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), e = c.createGain(), t = c.currentTime + t0;
    f.type = "highpass"; f.frequency.value = hp; e.gain.value = g;
    s.buffer = buf; s.connect(f); f.connect(e); e.connect(master); s.start(t);
  }
  const last = {};
  const once = (k, ms) => { const n = Date.now(); if(n - (last[k] || 0) < ms) return false; last[k] = n; return true; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const SFX = {
    ok(streak = 0){
      const up = Math.min(streak, 12), b = 79 + up;            // 連続正解で少しずつ音程が上がる
      pick([
        () => { tone(b, 0, .12, "triangle", .5); tone(b + 4, .07, .22, "triangle", .45); },
        () => { tone(b, 0, .1, "sine", .55); tone(b + 7, .06, .25, "sine", .45); },
        () => { tone(b + 4, 0, .09, "triangle", .45); tone(b + 7, .05, .09, "triangle", .4); tone(b + 12, .1, .22, "sine", .35); }
      ])();
    },
    quick(streak = 0){ tone(84 + Math.min(streak, 12), 0, .08, "triangle", .4); },
    ng(){ tone(52, 0, .16, "square", .16, -3); tone(47, .12, .22, "square", .14, -2); },
    soft(){ tone(55, 0, .12, "triangle", .3, -4); },
    place(i = 0){ tone(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i % 10], 0, .1, "sine", .45); noise(0, .03, .08, 5000); },
    sparkle(){ [0, 4, 7, 12].forEach((d, i) => tone(91 + d, i * .035, .12, "sine", .18)); },
    streak(level){ const ns = level >= 10 ? [0, 4, 7, 12, 16, 19] : level >= 5 ? [0, 4, 7, 12] : [0, 7, 12]; ns.forEach((d, i) => tone(76 + d, i * .06, .18, "triangle", .38)); },
    lucky(){ [0, 7, 12, 16, 19, 24].forEach((d, i) => tone(84 + d, i * .05, .2, "sine", .3)); noise(.05, .4, .05, 7000); },
    fanfare(){ [[72, 0], [76, .1], [79, .2], [84, .32]].forEach(([n, t]) => tone(n, t, .3, "triangle", .45)); tone(88, .32, .5, "sine", .25); },
    level(){ [0, 2, 4, 5, 7, 9, 11, 12].forEach((d, i) => tone(72 + d, i * .05, .16, "triangle", .32)); tone(84, .42, .6, "sine", .35); },
    tap(){ tone(96, 0, .03, "sine", .12); },
    done(){ tone(72, 0, .14, "triangle", .4); tone(79, .12, .3, "triangle", .4); }
  };
  const play = (k, ...a) => { if(get("sfx") === "off" || Date.now() - lastUser > 4000) return; try{ SFX[k](...a); }catch(e){} };

  /* ---------- パーティクル ---------- */
  const COLS = {ok:["#16865a","#2bb673","#7be0a8","#ffcf33"], gold:["#ffcf33","#ffb400","#fff1a8","#ff9f1c"], fever:["#ff5d73","#ffb400","#7a55e0","#2b62cf","#16b3a0"]};
  function particles(el, n = 12, pal = "ok", shape = ""){
    if(reduce() || !el) return;
    const r = el.getBoundingClientRect ? el.getBoundingClientRect() : el;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for(let i = 0; i < n; i++){
      const s = document.createElement("i");
      s.className = "jp " + (shape || pick(["", "rd", "st"]));
      const ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 80;
      s.style.cssText = `left:${cx}px;top:${cy}px;background:${pick(COLS[pal])};--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist - 20}px;--rot:${Math.random() * 540 - 270}deg;animation-duration:${.55 + Math.random() * .4}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }
  function pop(text, cls, el){
    const p = document.createElement("div");
    p.className = "jpop " + (cls || "");
    p.textContent = text;
    const r = el?.getBoundingClientRect?.();
    if(r){ p.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + "px"; p.style.top = Math.max(76, r.top - 56) + "px"; }
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
  function ring(el, good){
    if(reduce() || !el?.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), d = document.createElement("i");
    d.className = "jring " + (good ? "g" : "b");
    d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 600);
  }

  /* ---------- 連続正解・フィーバー・ラッキー ---------- */
  const sess = {streak:0, n:0, start:Date.now(), lastAns:0, tipAt:0, lastLucky:0};
  const STREAK_MSG = {3:["3連続！","いい流れ！","3コンボ！"], 5:["5連続！ 冴えてる！","5コンボ！","5連続！ 好調！"], 10:["10連続！ フィーバー！","10コンボ！ 完璧！"], 15:["15連続！ すごすぎ！"], 20:["20連続！ 伝説級！"]};
  function setFever(on){ document.documentElement.classList.toggle("jfever", !!on && get("streak") !== "off" && !reduce()); }
  function onOk(el, quick){
    sess.streak++; noteAnswer();
    const st = sess.streak;
    if(quick) play("quick", st); else play("ok", st);
    if(!quick){ ring(el, true); particles(el, Math.min(8 + st * 2, 26), st >= 10 ? "fever" : "ok"); }
    vib(12);
    if(get("streak") !== "off" && !quick){
      const ms = STREAK_MSG[st] || (st > 20 && st % 10 === 0 ? [`${st}連続！`] : null);
      if(ms){ setTimeout(() => { play("streak", st); pop(pick(ms), st >= 10 ? "fever" : "streak", el); particles(el, 24, st >= 10 ? "fever" : "gold", "st"); vib([20, 30, 20]); }, 160); }
      else if(st >= 2) pop(`${st}コンボ`, "mini", el);
      setFever(st >= 10);
    }
    /* ラッキーボーナス：だいたい12回に1回。続けて出すぎないように間を空ける */
    if(get("lucky") !== "off" && !quick && sess.n - sess.lastLucky >= 6 && Math.random() < 1 / 12){
      sess.lastLucky = sess.n;
      setTimeout(() => {
        const bonus = pick([5, 5, 10, 10, 20]);
        play("lucky"); particles(el, 30, "gold", "st");
        pop(`ラッキー！ +${bonus}XP`, "lucky", el);
        if(typeof gainXP === "function") gainXP(bonus);
      }, 520);
    }
  }
  function onNg(el, quick){
    const had = sess.streak;
    sess.streak = 0; noteAnswer(); setFever(false);
    play(quick ? "soft" : "ng");
    if(!quick) ring(el, false);
    vib([40, 30, 40]);
    if(had >= 5 && get("streak") !== "off") pop(`${had}連続で止まった…次また積もう`, "mini", el);
  }

  /* ---------- 気分転換の提案 ---------- */
  const BREAKS = [
    ["#game", "仕分けゲーム", "テンポよく2択で仕分けて、頭を切り替えよう"],
    ["#body", "つくって覚える", "パズルを組み立てて、手を動かして覚えよう"],
    ["#notes", "要点まとめノート", "読むだけの時間をはさんで、知識を整理しよう"]
  ];
  function noteAnswer(){
    const now = Date.now();
    if(now - sess.lastAns > 10 * 60 * 1000){ sess.start = now; sess.n = 0; sess.tipAt = 0; }
    sess.lastAns = now; sess.n++;
    if(get("breakTip") === "off") return;
    const mins = (now - sess.start) / 60000;
    if((sess.n >= 25 && sess.n - sess.tipAt >= 25) || (mins >= 15 && sess.n - sess.tipAt >= 10 && !sess.tipMin)){
      if(mins >= 15) sess.tipMin = true;
      sess.tipAt = sess.n;
      setTimeout(showBreak, 1400);
    }
  }
  const BUSY = /^#(mock|game|test)/;
  function showBreak(){
    if(document.querySelector(".jbreak")) return;
    if(BUSY.test(location.hash || "")){ sess.later = true; return; }   // 試験・ゲーム中は出さず、画面を移ってから
    if(document.querySelector(".jm-back")) return;
    const here = location.hash || "#home";
    const opts = BREAKS.filter(b => b[0] !== here);
    const [go, name, msg] = pick(opts);
    const mins = Math.round((Date.now() - sess.start) / 60000);
    const box = document.createElement("div");
    box.className = "jbreak"; box.setAttribute("role", "status");
    box.innerHTML = `<b>${sess.n}問がんばったね！${mins >= 5 ? `（${mins}分）` : ""}</b>
      <p>同じことを続けると脳が慣れて覚えにくくなります。<b>${name}</b>で気分を変えるのもおすすめ：${msg}</p>
      <div class="row"><button type="button" class="btn primary" data-go>${name.length > 7 ? "ひらく" : name + "へ"}</button><button type="button" class="btn" data-x>このまま続ける</button></div>`;
    document.body.appendChild(box);
    play("done");
    const close = () => box.remove();
    box.querySelector("[data-x]").onclick = close;
    box.querySelector("[data-go]").onclick = () => { close(); location.hash = go; };
    setTimeout(close, 15000);
  }

  /* ---------- いろいろな画面の変化を見張って、音と演出を返す ---------- */
  let placeN = 0, placeT = 0;
  const has = (el, c) => el.classList && el.classList.contains(c);
  const mo = new MutationObserver(list => {
    if(Date.now() - lastUser > 2500) return;    // 自分の操作で起きた変化だけ
    for(const m of list){
      if(m.type === "attributes"){
        const el = m.target, old = " " + (m.oldValue || "") + " ";
        const added = c => has(el, c) && !old.includes(" " + c + " ");
        if(has(el, "fb")){ if(added("ok")){ if(once("ans", 120)) onOk(el.parentElement?.querySelector(".opt.ok") || el, false); } else if(added("ng")){ if(once("ans", 120)) onNg(el.parentElement?.querySelector(".opt.ng") || el, false); } }
        else if(has(el, "game-q")){ if(added("ok")){ if(once("ans", 60)) onOk(el, true); } else if(added("ng")){ if(once("ans", 60)) onNg(el, true); } }
        else if(added("shake")){ if(once("ng", 150)){ play("soft"); ring(el, false); } }
        else if(added("filled") || (added("ok") && !has(el, "opt"))){
          if(once("place", 40)){ const n = Date.now(); placeN = n - placeT < 4000 ? placeN + 1 : 0; placeT = n; play("place", placeN); particles(el, 6, "ok", "rd"); }
        }
        else if(added("practice-result")){ if(once("done", 500)) play("done"); }
      }
    }
  });
  function startObs(){ mo.observe(document.body, {subtree:true, attributes:true, attributeFilter:["class"], attributeOldValue:true}); }
  document.body ? startObs() : addEventListener("DOMContentLoaded", startObs);

  /* 操作の検出（音を鳴らしてよいタイミングの確認と、タップ音） */
  const markUser = e => {
    lastUser = Date.now(); ac();
    if(e.type === "pointerdown" && get("tapSfx") === "on"){
      const b = e.target.closest?.("button, a.btn, .chipbtn, [role=tab]");
      if(b && !b.disabled && !b.classList.contains("opt") && once("tap", 60)) play("tap");
    }
  };
  addEventListener("pointerdown", markUser, true);
  addEventListener("keydown", markUser, true);
  addEventListener("touchend", () => { lastUser = Date.now(); ac(); }, true);   // iPhoneは touchend で音が使えるようになる
  /* しばらく操作がなければ音の部品を止めて電池を節約 */
  setInterval(() => { try{ if(ctx && ctx.state === "running" && Date.now() - lastUser > 30000) ctx.suspend(); }catch(e){} }, 10000);
  document.addEventListener("visibilitychange", () => { if(document.hidden){ try{ ctx && ctx.suspend(); }catch(e){} setFever(false); } });

  /* ---------- 既存の演出に音を足す ---------- */
  if(typeof confetti === "function"){ const c0 = confetti; confetti = function(){ if(once("fan", 600)) play("fanfare"); vib([30, 40, 30, 40, 60]); return c0.apply(this, arguments); }; }
  if(typeof burst === "function"){ const b0 = burst; burst = function(el){ if(once("spk", 250) && Date.now() - (last.ans || 0) > 300) play("sparkle"); return b0.apply(this, arguments); }; }
  if(typeof gainXP === "function"){
    const g0 = gainXP;
    gainXP = function(n){
      const before = typeof level === "function" ? level() : 0;
      const r = g0.apply(this, arguments);
      if(typeof level === "function" && level() > before){ setTimeout(() => { play("level"); particles({left:innerWidth / 2 - 1, top:90, width:2, height:2}, 36, "gold", "st"); }, 250); }
      return r;
    };
  }
  /* 画面を移ったら連続表示はリセット（記録上の連続はそのまま） */
  addEventListener("hashchange", () => { setFever(false); if(sess.later && get("breakTip") !== "off" && !BUSY.test(location.hash || "")){ sess.later = false; setTimeout(showBreak, 800); } });

  window.JUICE = {play, particles, preview(){ lastUser = Date.now(); play("ok", 0); setTimeout(() => play("streak", 5), 260); }, sess};
})();
