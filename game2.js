/* 仕分けゲームの改良
   - 出題を大幅に増やす（まぎらわしい用語グループ DIFF_GROUPS からも2択を作る）
   - 分野をしぼれる
   - モード：タイムアタック（60秒・ランク対象）／サドンデス（1ミスで終了）／じっくり（時間なし・間違えたら解説）
   - 間違えた説明は覚えておき、次から多めに出す。終わったら「間違えたものだけ」でやり直せる
   - キーボード：← / → または 1 / 2
   2026-12 改良：
   - 用語ずかん（約640語）と略語ずかんの説明からも出題（同じ分野の別の用語を相手にした2択）
   - 60秒勝負：すばやく答えるとスピードボーナス、ミスは −5点（当てずっぽうの連打で点が伸びないように）。結果に点数の内訳
   - 出てきた用語をすぐ調べられる（じっくり・今日の20問はプレイ中も、全モードで結果画面から）
   - 問題演習の「〜はどれか」で選択肢が短い用語の問題からも出題（相手は本物の選択肢）
   - 問題演習の「選択肢ごとの説明」、用語ずかんの「覚え方」「具体例」からも出題
   - 逆引き（用語を見て説明を選ぶ）も出題。長い選択肢は小さめの文字で表示
   - 2択と4択を選べる（4択は同じ分野の用語から、ほかに2つまぎらわしい選択肢を足す。ベストは別々に記録） */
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
  /* 説明の中に同じグループの用語が出てくるものは、その用語を相手にしないで使う（答えそのものが出るものは除く） */
  const GROUP_ITEMS2 = (typeof DIFF_GROUPS !== "undefined" ? DIFF_GROUPS : []).flatMap(g =>
    g.items.filter(([t, d]) => g.items.some(([u]) => d.includes(u)) && !d.includes(t.replace(/（[^）]*）/g, "")))
      .map(([t, d]) => ({d, t, sec:g.sec, label:g.label, others:g.items.map(x => x[0]).filter(u => u !== t && !d.includes(u.replace(/（[^）]*）/g, ""))), src:"group"})).filter(x => x.others.length >= 1));
  function rngOf(str){
    let h = 1779033703;
    for(const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19;
    return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  function makeItem(x, rnd = Math.random){
    if(x.src !== "group") return x;
    const o = x.others[Math.floor(rnd() * x.others.length)];
    return rnd() < .5 ? {d:x.d, a:x.t, b:o, c:0, sec:x.sec, label:x.label, term:x.term} : {d:x.d, a:o, b:x.t, c:1, sec:x.sec, label:x.label, term:x.term};
  }
  /* 用語ずかん・略語ずかんの説明からも出題する（同じ分野のほかの用語が相手） */
  const SEC_OF = {ai:"sysst", law:"st"};
  /* 仕分けゲームの組から自動で用語ずかんに入れた用語（game:1）は、ゲームの出題には重ねて使わない */
  const TNG = () => (typeof TERMS === "undefined" ? [] : TERMS.filter(t => !t.game));
  const TERM_ITEMS = (() => {
    if(typeof TERMS === "undefined") return [];
    const byC = {};
    TNG().forEach(t => { if(t && t.t && t.d) (byC[t.c] ||= []).push(t.t); });
    const seen = new Set([...BASE, ...GROUP_ITEMS].map(x => x.d));
    return TNG().filter(t => t && t.t && t.d && t.d.length >= 12 && t.d.length <= 95 && !t.d.includes(t.t) && (byC[t.c] || []).length >= 4)
      .filter(t => !seen.has(t.d) && (seen.add(t.d), true))
      .map(t => ({d:t.d, t:t.t, sec:SEC_OF[t.c] || t.c, label:"用語ずかん", others:byC[t.c].filter(u => u !== t.t && !t.d.includes(u)), src:"group"}))
      .filter(x => x.others.length >= 3);
  })();
  const GLOSS_ITEMS = (() => {
    if(typeof GLOSS === "undefined") return [];
    const keys = Object.keys(GLOSS).filter(k => /^[A-Za-z0-9\-\/.&]{2,10}$/.test(k));
    return keys.filter(k => { const m = GLOSS[k][1] || ""; return m.length >= 8 && m.length <= 70 && !m.includes(k); })
      .map(k => ({d:GLOSS[k][1], t:k, sec:null, label:"略語", others:keys.filter(u => u !== k && !(GLOSS[k][1] || "").includes(u)), src:"group"}));
  })();
  /* 用語ずかんの長い説明は最初の1文だけ、説明に用語名が入っているものは「○○」に置きかえて使う */
  const TERM_ITEMS2 = (() => {
    if(typeof TERMS === "undefined") return [];
    const byC = {}; TNG().forEach(t => { if(t && t.t && t.d) (byC[t.c] ||= []).push(t.t); });
    const seen = new Set([...BASE, ...GROUP_ITEMS, ...TERM_ITEMS].map(x => x.d));
    return TNG().filter(t => t && t.t && t.d && (t.d.length > 95 || t.d.includes(t.t)) && (byC[t.c] || []).length >= 4).map(t => {
      let d = t.d.length > 95 ? t.d.split("。")[0] + "。" : t.d;
      if(t.t.length >= 2) d = d.split(t.t).join("○○");
      return {d, t:t.t, sec:SEC_OF[t.c] || t.c, label:"用語ずかん", others:byC[t.c].filter(u => u !== t.t && !d.includes(u)), src:"group"};
    }).filter(x => x.d.length >= 12 && x.d.length <= 110 && !seen.has(x.d) && x.others.length >= 3);
  })();
  /* 問題演習の「〜はどれか」で、選択肢が短い用語の問題から（相手は本物の選択肢） */
  const Q_ITEMS = (() => {
    if(typeof QBANK === "undefined") return [];
    const seen = new Set([...BASE, ...GROUP_ITEMS, ...TERM_ITEMS, ...TERM_ITEMS2, ...GLOSS_ITEMS].map(x => x.d)), out = [];
    QBANK.forEach(q => {
      if(!q || !q.opts || q.opts.length < 3 || typeof q.a !== "number" || !q.q) return;
      if(q.q.length < 14 || q.q.length > 130 || /^【/.test(q.q) || /[0-9０-９]{2,}|計算|いくら|何[個回台%％人日件秒]|どれだけ|値は|正しい組合せ|適切でない|誤っている|でないもの|図|表の|次の/.test(q.q)) return;
      const ans = q.opts[q.a];
      if(!q.opts.every(o => typeof o === "string" && o.length >= 1 && o.length <= 14 && !/^[0-9.,\s%％]+$/.test(o))) return;
      if(q.q.includes(ans) || new Set(q.opts).size !== q.opts.length || seen.has(q.q)) return;
      seen.add(q.q);
      out.push({d:q.q, t:ans, sec:q.sec || null, label:"問題演習", others:q.opts.filter(o => o !== ans && !q.q.includes(o)), src:"group"});
    });
    return out.filter(x => x.others.length >= 1);
  })();
  /* 問題演習の「選択肢ごとの説明」から：その説明 → 選択肢の用語（相手は同じ問題のほかの選択肢） */
  const leaks = (d, t) => t.split(/[と・（）()、,，\s]+/).some(x => x.length >= 2 && d.includes(x));
  const SEEN0 = new Set([...BASE, ...GROUP_ITEMS, ...TERM_ITEMS, ...TERM_ITEMS2, ...GLOSS_ITEMS, ...Q_ITEMS].map(x => x.d));
  const OPT_ITEMS = (() => {
    if(typeof WHY === "undefined") return [];
    const out = [], secOfQ = {}; (typeof QBANK !== "undefined" ? QBANK : []).forEach(q => { if(q && q.id) secOfQ[q.id] = q.sec; });
    Object.entries(WHY).forEach(([qid, o]) => {
      const ks = Object.keys(o || {}).filter(k => k.length <= 14 && !/[0-9０-９]/.test(k)); if(ks.length < 2) return;
      ks.forEach(k => { let d = o[k];
        if(typeof d !== "string" || d.length < 10 || d.length > 100 || /考えたとき|と混同|と取り違|ではない|でない|正しい|誤り|まちが|間違|逆に|この選択肢|ひっかけ|設問/.test(d)) return;
        if(k.length >= 2) d = d.split(k).join("○○");
        if(SEEN0.has(d) || leaks(d, k)) return; SEEN0.add(d);
        out.push({d, t:k, sec:secOfQ[qid] || null, label:"選択肢の説明", others:ks.filter(x => x !== k && !d.includes(x)), src:"group"});
      });
    });
    return out.filter(x => x.others.length >= 1);
  })();
  /* 用語ずかんの「覚え方」と「具体例」から */
  const MEMO_ITEMS = (() => {
    if(typeof TERMS === "undefined") return [];
    const byC = {}; TNG().forEach(t => { if(t && t.t) (byC[t.c] ||= []).push(t.t); });
    const out = [];
    TNG().forEach(t => {
      if(!t || !t.t) return;
      [["覚え方", t.k], ["具体例", t.ex]].forEach(([lab, v]) => {
        if(typeof v !== "string" || v.length < 8) return;
        let d = v.length > 100 ? v.split("。")[0] + "。" : v; if(t.t.length >= 2) d = d.split(t.t).join("○○");
        d = `【${lab}】${d}`;
        if(d.length > 112 || d.length < 16 || SEEN0.has(d) || leaks(d, t.t)) return; SEEN0.add(d);
        const others = (byC[t.c] || []).filter(u => u !== t.t && !d.includes(u)); if(others.length < 3) return;
        out.push({d, t:t.t, sec:SEC_OF[t.c] || t.c, label:lab, others, src:"group"});
      });
    });
    return out;
  })();
  /* 逆引き：用語を見て、正しい説明を選ぶ（説明は1文目だけ、同じ分野のほかの用語の説明が相手） */
  const REV_ITEMS = (() => {
    if(typeof TERMS === "undefined") return [];
    const short = t => { if(!t || !t.d) return ""; let d = t.d.split("。")[0]; if(t.t.length >= 2) d = d.split(t.t).join("○○"); return d.length >= 10 && d.length <= 44 ? d : ""; };
    const byC = {}; TNG().forEach(t => { const d = short(t); if(d) (byC[t.c] ||= []).push(d); });
    return TNG().filter(t => short(t) && (byC[t.c] || []).length >= 5).map(t => ({d:`「${t.t}」の説明はどれ？`, t:short(t), term:t.t, sec:SEC_OF[t.c] || t.c, label:"逆引き（用語 → 説明）", others:byC[t.c].filter(x => x !== short(t)), src:"group"}));
  })();
  /* 間違えたときに、正解の用語のひとこと説明を出すための辞書 */
  const SHORT = {}; (typeof TERMS !== "undefined" ? TERMS : []).forEach(t => { if(t && t.t && t.d) SHORT[t.t] ||= t.d.split("。")[0]; });
  Object.entries(DEF).forEach(([k, v]) => { SHORT[k] ||= v; });
  const POOL = [...BASE, ...GROUP_ITEMS, ...GROUP_ITEMS2, ...TERM_ITEMS, ...TERM_ITEMS2, ...GLOSS_ITEMS, ...Q_ITEMS, ...OPT_ITEMS, ...MEMO_ITEMS, ...REV_ITEMS];
  window.SORT_POOL_SIZE = () => POOL.length;
  window.SORT_POOL_DUMP = () => { ensureLate(); return POOL.slice(); };
  /* あとから読み込まれる教材（要点まとめノート・公式ずかん）からも出題し、全部の問題を点検してから使う。
     教材の数が変わったら作り直す（読み込みの途中で呼ばれても、あとで正しくそろう） */
  const ORIG = POOL.slice();
  let LATE = null, LSIG = "";
  const core = t => String(t || "").replace(/（[^）]*）|\([^)]*\)/g, "").trim();
  const toks = t => [...new Set([core(t), ...String(t || "").split(/[と・（）()、,，／/\s]+/)].map(x => x.trim()).filter(x => x.length >= 2))];
  const GEN = new Set(["用語ずかん","略語","問題演習","選択肢の説明","覚え方","具体例","要点まとめノート","公式（場面 → 公式）"]);
  const isTerm = t => { try{ return typeof window.TERM_FIND === "function" && window.TERM_FIND("", [t]).length > 0; }catch(e){ return false; } };
  const refOf = t => { try{ const r = typeof window.TERM_FIND === "function" ? window.TERM_FIND("", [t]) : []; return r.length ? JSON.stringify([r[0].r.kind, r[0].r.t ? r[0].r.t.t : (r[0].r.n || r[0].r.k)]) : ""; }catch(e){ return ""; } };
  /* 相手の用語として妥当か：答えと同じものを指す・名前が重なる・説明文に出てくる、ものは使わない */
  const bg = t => { t = String(t).replace(/[\s「」『』（）()、。・,，.:：／/○]/g, ""); const S = new Set(); for(let i = 0; i < t.length - 1; i++) S.add(t.slice(i, i + 2)); return S; };
  const sim = (a, b) => { const A = bg(a), B = bg(b); if(!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if(B.has(x)) n++; }); return n / Math.min(A.size, B.size); };
  const STOPB = new Set(["する","した","して","ます","こと","もの","ない","ため","よう","れる","られ","てい","いる","ある","など","の値","的な"]);
  const bg2 = t => { t = String(t).replace(/[\s「」『』（）()、。・,，.:：／/○【】=＝\-−→]/g, ""); const S = new Set(); for(let i = 0; i < t.length - 1; i++){ const k = t.slice(i, i + 2); if(!STOPB.has(k)) S.add(k); } return S; };
  /* 選択肢どうしを「似たもの」にそろえる：選択肢を見ただけで仲間外れが分かる（分野違い・形が違う）問題にしないため。
     ・名前の終わり方が同じ（〜法、〜方式、〜攻撃、〜管理、〜図など）ほど高い
     ・その用語の説明が、問題の説明と話題が近いほど高い
     ・名前の長さが近いほど高い */
  const DESC = o => SHORT[o] || (typeof GLOSS !== "undefined" && GLOSS[o] ? GLOSS[o][1] : "") || "";
  /* 名前の終わり方が同じか（漢字なら最後の2文字「〜方式」「〜攻撃」、カタカナなら最後の3文字「〜ソート」。英字は見ない） */
  const sameTail = (a, b) => { a = core(a); b = core(b); const ch = a.slice(-1);
    if(/[A-Za-z0-9）)]/.test(ch)) return false;
    if(/[\u30A0-\u30FF]/.test(ch)) return a.length >= 4 && b.length >= 4 && a.slice(-3) === b.slice(-3);
    return a.length >= 3 && b.length >= 3 && a.slice(-2) === b.slice(-2); };
  const simMax = (a, b) => { const A = bg(a), B = bg(b); if(!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if(B.has(x)) n++; }); return n / Math.max(A.size, B.size); };
  function likeScore(o, t, d){
    const a = core(t), b = core(o); let s = 0;
    if(sameTail(a, b)) s += 1.5;
    const isAcr = x => /^[A-Za-z0-9\-\/&.]+$/.test(x); if(isAcr(a) === isAcr(b)) s += 0.6;
    const od = DESC(o); s += od ? 3 * sim(od, d) : -0.3;
    s -= Math.abs(a.length - b.length) / 25;
    return s + Math.random() * 0.15;
  }
  const topBy = (L, t, d, n) => L.map(o => [likeScore(o, t, d), o]).sort((p, q) => q[0] - p[0]).slice(0, n).map(z => z[1]);
  function okOther(x, o){
    if(!o || o === x.t) return false;
    const co = core(o); if(co.length >= 2 && x.d.includes(co)) return false;
    if(x.term) return true;   // 逆引き（相手は説明文）
    const ct = core(x.t);
    if(co === ct) return false;
    if(GEN.has(x.label)){
      if((co.length >= 2 && ct.includes(co)) || (ct.length >= 2 && co.includes(ct))) return false;
      const A = toks(x.t), B = toks(o); if(A.some(a => B.includes(a))) return false;
      /* 相手の用語の説明が、問題の説明とよく似ている（どちらも正解に見える）ときは使わない */
      const od = DESC(o); if(od && sim(od, x.d) >= 0.5) return false;
      /* 相手の用語の説明に答えの用語が出てくる（答えを含む大きなくくり）ものは、相手も正解に見えるので使わない */
      if(od && ct.length >= 2 && od.includes(ct)) return false;
      /* 「AとB」をまとめた項目名は、形が違って目立つので相手にしない */
      if(twoIn1(o) && !twoIn1(x.t)) return false;
    }
    return true;
  }
  /* 問題そのものが妥当か（答えが文中に出ていないか、文脈がないと分からない文でないか） */
  /* 「AとB」のように2つの用語をまとめた項目名か */
  const twoIn1 = t => /^[^（(]+と[^（(]+$/.test(core(t)) && core(t).split("と").every(x => x.length >= 2);
  function fixItem(x){
    if(x.src !== "group") return x;
    let d = String(x.d || "");
    /* 2つの用語をまとめた項目で、片方を「○○」にした説明は、どちらの説明か分かりにくいので使わない */
    if((x.term && twoIn1(x.term) && /○○/.test(x.t)) || (!x.term && GEN.has(x.label) && twoIn1(x.t) && (/○○/.test(d) || toks(x.t).some(k => d.includes(k))))) return null;
    if(x.term){   // 逆引き：正解の説明に用語名が入っていたら「○○」にする
      let t = x.t; toks(x.term).sort((a, b) => b.length - a.length).forEach(k => { t = t.split(k).join("○○"); });
      if(/○○/.test(t)) return null;   // 正解の説明だけに「○○」が入ると、それだけで正解と分かってしまうので使わない
      /* 相手の説明：「◯◯は…」とほかの用語名で始まるもの（名前が見えて消去できてしまう）は使わない。
         正解の説明と終わり方（〜攻撃、〜仕組み、〜方法など）や話題が近いものを優先する */
      const named = o => /^[^、。\s]{1,24}は[、]?/.test(o) && !/^(これ|それ|データ|情報|利用者|処理|ネットワーク)は/.test(o);
      if(named(t)) return null;
      const tail = o => o.replace(/[。．]$/, "").slice(-2);
      const os = (x.others || []).filter(o => o !== t && sim(o, t) < 0.5 && !named(o) && !/○○/.test(o));
      const ranked = os.map(o => [sim(o, t) * 2 + (tail(o) === tail(t) ? 1 : 0) - Math.abs(o.length - t.length) / 40 + Math.random() * 0.1, o]).sort((p, q) => q[0] - p[0]).slice(0, 6).map(z => z[1]);
      return ranked.length >= 3 ? {...x, t, others:ranked} : null;
    }
    if(GEN.has(x.label) && !x.term){
      const T = toks(x.t).sort((a, b) => b.length - a.length);
      if(T.some(k => d.includes(k))){
        if(x.label === "問題演習") return null;          // 問題文に答えが入っている → 使わない
        T.forEach(k => { d = d.split(k).join("○○"); });
      }
      if((d.match(/○○/g) || []).length > 1) return null;   // 「○○は…、○○は…」のように、どれを指すか分からないものは使わない
      if(d.replace(/○○|【[^】]*】|[「」。、\s]/g, "").length < (/○○/.test(d) ? 16 : 10)) return null;
    }
    if(core(x.t).length < 2 && !/^[A-Za-z]{1}$/.test("")) return null;   // 「D」「A」のように1文字の答えは、元の問題がないと意味が分からない
    if(x.label === "選択肢の説明"){
      if(!isTerm(x.t) || /どちら|両方|この|その|それ|ここ|設問|問題文|原則として|だけ$|ない。$/.test(d)) return null;
    }
    if(x.label === "要点まとめノート" && !isTerm(x.t)) return null;
    if(x.label === "問題演習" && /^[0-9０-９]/.test(x.t)) return null;   // 答えが数（20年など）の問題は、用語の仕分けに合わないので使わない
    const others0 = (x.others || []).filter(o => okOther({...x, d}, o));
    /* 答えの用語と同じ言葉（2文字以上）が説明に入っていて、ほかの選択肢には入っていない → 見ただけで分かるので、
       そういう相手は外し、残らなければ問題ごと使わない（教材から作った問題のみ。手書きの組は文を直してある） */
    let others = others0;
    if(GEN.has(x.label)){
      /* 答えと説明に共通する言葉（ひらがなを含まない2文字）。相手にも同じ言葉があれば手がかりにならないので残す */
      const strong = k => !/[\u3040-\u309F]/.test(k);
      const dd = bg2(d), hit = [...bg2(core(x.t))].filter(k => strong(k) && dd.has(k));
      if(hit.length){ others = others0.filter(o => { const ob = bg2(core(o)); return hit.some(k => ob.has(k)); }); if(!others.length) return null; }
    }
    if(others.length < (!GEN.has(x.label) || x.label === "問題演習" || x.label === "選択肢の説明" ? 1 : 3)) return null;
    /* 相手の候補を、答えに似たもの上位6つにしぼる（分野の中の無関係な用語は使わない） */
    if(GEN.has(x.label) && x.label !== "問題演習" && x.label !== "選択肢の説明" && others.length > 6) others = topBy(others, x.t, d, 6);
    return {...x, d, others};
  }
  function ensureLate(){
    const sig = [(window.NOTE_DATA || []).reduce((a, n) => a + n.pts.length, 0), typeof FORMULAS_REF !== "undefined" ? FORMULAS_REF.length : 0, typeof window.TERM_FIND === "function" ? 1 : 0].join(":");
    if(LATE && sig === LSIG) return LATE;
    LSIG = sig; LATE = {note:0, cb:0, when:0, dropped:0};
    const late = [];
    try{
      (window.NOTE_DATA || []).forEach(n => { const hs = n.pts.map(p => p[0]); n.pts.forEach(([h, t]) => late.push({d:t, t:h, sec:n.sec, label:"要点まとめノート", others:hs.filter(x => x !== h), src:"group", _k:"note"})); });
    }catch(e){}
    try{
      const F = typeof FORMULAS_REF !== "undefined" ? FORMULAS_REF : [], byC2 = {};
      F.forEach(f => (byC2[f.cat] ||= []).push(f.name));
      F.forEach(f => { const w = String(f.when || "").replace(/<[^>]+>/g, ""); if(w.length < 12 || w.length > 120 || f.name.length > 26) return;
        late.push({d:"【使う場面】" + w, t:f.name, sec:f.cat, label:"公式（場面 → 公式）", others:(byC2[f.cat] || []).filter(x => x !== f.name && x.length <= 26), src:"group", _k:"when"}); });
    }catch(e){}
    POOL.length = 0;
    const seen = new Set();
    [...ORIG, ...late].forEach(x => {
      const y = fixItem(x);
      if(!y || !y.d || seen.has(y.d)){ LATE.dropped++; return; }
      seen.add(y.d); POOL.push(y); if(y._k) LATE[y._k]++;
    });
    NAMES_BY_RESET();
    return LATE;
  }
  /* 4択用：分野ごとの用語の名前（ほかの選択肢の候補。逆引きの説明文は入れない） */
  const NAMES_BY = {}, ALL_NAMES = new Set();
  function NAMES_BY_RESET(){
    Object.keys(NAMES_BY).forEach(k => delete NAMES_BY[k]); ALL_NAMES.clear();
    POOL.forEach(x => { if(x.term || x.label === "公式（場面 → 公式）" || x.label === "要点まとめノート") return; [x.a, x.b, x.t, ...(x.others || [])].forEach(t => { if(!t || t.length > 26 || /^[A-ZＡ-Ｚ]の/.test(t)) return; ALL_NAMES.add(t); (NAMES_BY[x.sec || "_"] ||= new Set()).add(t); }); });
  }
  NAMES_BY_RESET();
  function extraOpts(raw, it, k){
    const right = it.c ? it.b : it.a, wrong = it.c ? it.a : it.b, used = new Set([right, wrong]);
    const xx = {d:it.d, t:right, label:raw.label, term:raw.term};
    const cr = core(right);
    const ok = t => t && !used.has(t) && !it.d.includes(t) && (raw.term ? true : t.length <= 26 && !(twoIn1(t) && !twoIn1(right)) && !(cr.length >= 2 && DESC(t).includes(cr)) && !(core(t).length >= 2 && (cr.includes(core(t)) || core(t).includes(cr)))) && (raw.src !== "group" || okOther(xx, t));
    const pickFrom = L => { L = L.filter(ok); for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
    const out = [];
    /* 補う選択肢は「名前の終わり方が同じ」か「話題がかなり近い」ものだけ。見つからなければ3択にする（目立つ仲間外れを出さない） */
    const close = o => { if(sameTail(right, o)) return true; const od = DESC(o); return !!od && simMax(od, it.d) >= 0.2; };
    const near = L => L.filter(o => ok(o) && close(o)).map(o => [likeScore(o, right, it.d), o]).sort((p, q) => q[0] - p[0]).slice(0, 6).map(z => z[1]);
    /* 手書きの「まぎらわしい用語の組」は、同じ組の用語だけで出す（組の外から足すと、そちらも正解に見えることがあるため。足りなければ3択・2択）。
       2択用の組は、名前の終わり方が同じ用語だけを足す */
    const curated = raw.src === "group" && !GEN.has(raw.label) && !raw.term;
    const strictNear = L => L.filter(o => ok(o) && sameTail(right, o)).map(o => [likeScore(o, right, it.d), o]).sort((p, q) => q[0] - p[0]).slice(0, 6).map(z => z[1]);
    const lists = raw.term || curated ? [() => raw.others || []] : raw.src !== "group" ? [() => strictNear([...(NAMES_BY[it.sec || "_"] || [])])] : [() => raw.others || [], () => near([...(NAMES_BY[it.sec || "_"] || [])]), () => near([...ALL_NAMES])];
    for(const F of lists){
      if(out.length >= k) break;
      const L = F();
      for(const t of pickFrom(L)){ if(out.length >= k) break; if(!used.has(t)){ out.push(t); used.add(t); } }
      if(out.length >= k) break;
    }
    return out;
  }

  const MODES = {
    time:   {name:"60秒勝負", sub:"何点取れるか。ランクが付きます", icon:"⏱", ng:"まちがえると −5点。正解がちらっと出る"},
    sudden: {name:"サドンデス",     sub:"1回でも間違えたら終了。何問続くか", icon:"🔥", ng:"まちがえたらその場で終了"},
    slow:   {name:"じっくり",       sub:"時間なし・20問。正解の理由も読める", icon:"🐢", ng:"まちがえたら、2つの用語の違いを読める"},
    daily:  {name:"今日の20問",     sub:"毎日かわる、みんな同じ20問", icon:"📅", ng:"時間なし。まちがえたら違いを読める"}
  };
  const MASTER = 3;   // 3回続けて正解でマスター
  /* 出どころの見出しを、学習者に分かることばで */
  const FROM = {"選択肢の説明":"問題演習の選択肢から", "問題演習":"問題演習から", "用語ずかん":"用語ずかんから", "略語":"略語ずかんから", "覚え方":"覚え方から", "具体例":"具体例から", "要点まとめノート":"要点ノートから", "公式（場面 → 公式）":"公式ずかんから", "逆引き（用語 → 説明）":"逆引き（用語 → 説明）"};
  /* 2つの用語を比べる表を開く（似た用語を比べる） */
  const cmpBtn = (a, b) => { const G = window.COMPARE_GROUPS || []; const g = G.find(g => g.items.some(x => x[0] === a) && g.items.some(x => x[0] === b)) || G.find(g => g.items.some(x => x[0] === a)); return g && window.COMPARE_OPEN ? `<button type="button" class="chipbtn" data-cmpq="${esc(g.label)}">⇄ 表で比べる：${esc(g.label)}</button>` : ""; };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-cmpq]"); if(b && window.COMPARE_OPEN){ e.preventDefault(); COMPARE_OPEN(b.dataset.cmpq); } });
  const mas = () => { S.ui ||= {}; return (S.ui.gmas ||= {}); };
  const isMastered = d => (mas()[d] || 0) >= MASTER;
  const dailyRec = () => { S.ui ||= {}; return (S.ui.gdaily ||= {}); };
  function dailyDeck(){
    ensureLate();
    const rnd = rngOf("daily-" + today());
    const a = POOL.slice();
    for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, 20).map(x => ({...makeItem(x, rnd), src:"pair"}));
  }
  function dailyStreak(){
    const r = dailyRec(); let n = 0; const d = new Date();
    if(!r[today()]) d.setDate(d.getDate() - 1);
    while(r[dstr(d)] != null){ n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const cfg = () => { S.ui ||= {}; const c = (S.ui.gm ||= {mode:(S.best?.game || S.ui.gbest?.slow || Object.keys(S.ui.gmas || {}).length) ? "time" : "slow", sec:"all"}); if(c.ch !== 4) c.ch = 2; return c; };
  const miss = () => { S.ui ||= {}; return (S.ui.gmiss ||= {}); };
  const bests = () => { S.ui ||= {}; return (S.ui.gbest ||= {sudden:0, slow:0}); };
  /* ベストの記録は2択と4択で別々（4択は「…4」のキー） */
  const bestKey = (mode, ch) => ch === 4 ? mode + "4" : mode;
  const timeBest = ch => ch === 4 ? (bests().time4 || 0) : S.best.game;

  function poolFor(sec){ return sec === "all" ? POOL : POOL.filter(x => x.sec === sec); }
  /* 苦手（前に間違えた説明）ほど出やすくする */
  function buildDeck(sec, only){
    /* 4択では、説明がとても短い2択用の組（「ネットワーク層 → ルータ」など）は出さない。選択肢を足すと、ほかの選択肢も正解になりうるため */
    const src = (only || poolFor(sec)).filter(x => !(cfg().ch === 4 && x.src !== "group" && String(x.d).length < 14)), m = miss();
    const keyed = src.map(x => ({x, k: Math.pow(Math.random(), (isMastered(x.d) ? 2.5 : 1) / (1 + Math.min(m[x.d] || 0, 4) * 1.5))}));
    return keyed.sort((p, q) => q.k - p.k).map(o => o.x);
  }

  /* ---------- スタート画面：モードと分野を選ぶ ---------- */
  const origRender = renderGame;
  renderGame = function(){
    ensureLate();
    origRender();
    const sub = app.querySelector(".pagehead p");
    if(sub && /1分間/.test(sub.textContent)) sub.textContent = "用語の説明を見て、当てはまる用語を選ぶゲーム。似た用語を見分ける力がつきます。";
    if(GM.state === "end") return;
    const p = [...app.querySelectorAll(".panel")].pop();
    if(!p) return;
    const c = cfg(), bs = bests(), weak = Object.keys(miss()).length, mc = POOL.filter(x => isMastered(x.d)).length;
    const first = !(S.best?.game || bs.slow || bs.sudden || Object.keys(mas()).length);
    const ex = p.querySelector("p"); if(ex) ex.remove();
    const best = p.querySelector(".muted"); if(best && /自己ベスト/.test(best.textContent)) best.remove();
    const secs = SECTIONS.filter(s => poolFor(s.id).length >= 6);
    const box = document.createElement("div");
    box.className = "g2-setup";
    box.innerHTML = `
      <div class="g2-how"><b>遊び方</b>
        <ol class="g2-steps"><li><span>1</span><div>用語の<b>説明</b>が出る</div></li><li><span>2</span><div>当てはまる<b>用語</b>のボタンを押す</div></li><li><span>3</span><div>まちがえたら<b>正解と違い</b>が出る</div></li></ol>
        <p class="small">同じ説明に<b>3回続けて正解</b>すると「<b>マスター ★</b>」。マスターした説明はあまり出なくなり、まちがえた説明は多めに出ます。</p>
        ${first ? `<p class="g2-tip">はじめてなら <b>🐢 じっくり</b> がおすすめ。時間を気にせず、まちがえたら違いを読めます。慣れたら ⏱ 60秒勝負へ。</p>` : ""}</div>
      <div class="g2-modes">${Object.entries(MODES).map(([k, m]) => `<button type="button" class="g2-mode${c.mode === k ? " on" : ""}" data-mode="${k}">
        <span class="g2-ic">${m.icon}</span><b>${m.name}${first && k === "slow" ? `<span class="g2-rec">おすすめ</span>` : ""}</b><small>${m.sub}</small><small class="g2-ngr">${m.ng}</small>
        <small class="g2-best num">${k === "time" ? `ベスト ${timeBest(c.ch)}点` : k === "sudden" ? `ベスト ${bs[bestKey("sudden", c.ch)] || 0}問連続` : k === "daily" ? (dailyRec()[today()] != null ? `今日 ${dailyRec()[today()]}/20 済` : (dailyStreak() ? `${dailyStreak()}日連続中` : "まだ挑戦していない")) : bs[bestKey("slow", c.ch)] ? `ベスト ${bs[bestKey("slow", c.ch)]}/20` : ""}</small></button>`).join("")}</div>
      <div class="g2-ch" role="group" aria-label="選択肢の数"><span class="small">選択肢</span>${[2, 4].map(v => `<button type="button" class="g2-chb${c.ch === v ? " on" : ""}" data-ch="${v}">${v}択</button>`).join("")}<span class="small muted">${c.ch === 4 ? "同じ分野の用語から4つの中で選ぶ（むずかしめ）" : "2つの用語のどちらか（すばやく判断）"}</span></div>
      <label class="g2-sec">分野 <select id="g2sec"><option value="all">すべての分野（${POOL.length}問）</option>
        ${secs.map(s => `<option value="${s.id}"${c.sec === s.id ? " selected" : ""}>${esc(s.title)}（${poolFor(s.id).length}問・マスター${poolFor(s.id).filter(x => isMastered(x.d)).length}）</option>`).join("")}</select></label>
      <div class="g2-mas"><div class="small">マスターした説明 ★ <b class="num">${mc}</b> / ${POOL.length}　<span class="muted">（3回続けて正解でマスター）</span></div><div class="bar"><i style="width:${mc / POOL.length * 100}%"></i></div></div>
      <details class="g2-rules"><summary>くわしいルール（点数・問題の出どころ）</summary>
        <p class="small">60秒勝負の点数：正解 10点 ＋ コンボボーナス（連続正解で最大 +20）＋ スピードボーナス（1.5秒以内 +5、3秒以内 +2）。ミスは −5点（当てずっぽうの連打で点が伸びないように）。</p>
        <p class="small">全${POOL.length}問の出どころ：${(() => { const c = {}; POOL.forEach(x => { const k = x.src !== "group" || !GEN.has(x.label) && !x.term ? "まぎらわしい用語の組" : x.term ? "逆引き" : x.label === "選択肢の説明" ? "問題演習" : x.label === "具体例" ? "覚え方と具体例" : x.label === "覚え方" ? "覚え方と具体例" : x.label === "公式（場面 → 公式）" ? "公式" : x.label === "要点まとめノート" ? "要点ノート" : x.label; c[k] = (c[k] || 0) + 1; }); return Object.entries(c).map(([k, v]) => `${k} ${v}`).join("・"); })()}。答えが説明の中に出ている問題や、ほかの選択肢も正解になりうる問題は除いています。</p></details>
      ${weak ? `<p class="small muted">前に間違えた説明（${weak}個）は、多めに出ます。</p>` : ""}
      ${matchMedia("(hover:hover)").matches ? `<p class="small muted">${c.ch === 4 ? "1〜4 のキーでも答えられます。" : "← → キー（または 1・2）でも答えられます。"}</p>` : ""}`;
    p.style.textAlign = "";
    p.prepend(box);
    const start = [...p.querySelectorAll("button")].find(b => /スタート/.test(b.textContent));
    const sel = box.querySelector(".g2-sec");
    const label = () => {
      if(start) start.textContent = c.mode === "time" ? "スタート（60秒）" : c.mode === "sudden" ? "スタート（1ミスで終了）" : c.mode === "daily" ? (dailyRec()[today()] != null ? "もう一度やる（記録は1回目だけ）" : "今日の20問に挑戦") : "スタート（20問）";
      if(sel) sel.hidden = c.mode === "daily";
    };
    label();
    box.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      c.mode = b.dataset.mode; save();
      box.querySelectorAll("[data-mode]").forEach(x => x.classList.toggle("on", x === b)); label();
      const info = p.querySelector(".grank-start"); if(info) info.hidden = c.mode !== "time";
    });
    box.querySelector("#g2sec").onchange = e => { c.sec = e.target.value; save(); };
    box.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => { c.ch = Number(b.dataset.ch); save(); render(); });
    const info = p.querySelector(".grank-start"); if(info) info.hidden = c.mode !== "time";
  };

  /* ---------- 本体 ---------- */
  let keyH = null;
  gameStart = function(p, only){
    ensureLate();
    const c = cfg(), mode = only ? "slow" : c.mode;
    if(mode === "daily") only = dailyDeck();
    const timed = mode === "time";
    const limit = mode === "slow" || mode === "daily" ? Math.min(20, (only || poolFor(c.sec)).length) : Infinity;
    GM = {state:"play", mode, sec:c.sec, retry:!!only && mode !== "daily", newMas:0, firstDaily: mode === "daily" && dailyRec()[today()] == null, pts:0, ok:0, n:0, combo:0, max:0, missed:[], deck: mode === "daily" ? only : buildDeck(c.sec, only), k:0,
          end: timed ? Date.now() + GAME_SEC*1000 : 0, t0:Date.now(), limit, lock:false, cur:null, bd:{base:0, combo:0, speed:0, minus:0}, seen:[], shownAt:0, ch:c.ch, opts:null, ri:0};
    const ch4 = GM.ch === 4;
    p.style.textAlign = "";
    p.innerHTML = `
      <div class="row between"><span class="num">${timed ? `<b id="gTime">${GAME_SEC}</b>秒` : mode === "sudden" ? `<b id="gTime">0</b>問連続` : `<b id="gTime">1</b> / ${limit}`}</span>
        <span class="combo num" id="gCombo">コンボ 0</span><span class="num">${mode === "time" ? `<b id="gPts">0</b>点` : `正解 <b id="gPts">0</b>`}</span></div>
      <div class="bar"><i id="gBar" style="width:${timed ? 100 : 0}%"></i></div>
      <div class="g2-tag small muted" id="gTag"></div>
      <p class="g2-ask" id="gAsk"></p>
      <div class="game-q" id="gQ"></div>
      <div class="game-btns${ch4 ? " g4" : ""}"><button type="button" id="gA"></button><button type="button" id="gB"></button>${ch4 ? `<button type="button" id="gC"></button><button type="button" id="gD"></button>` : ""}</div>
      ${timed || mode === "sudden" ? "" : `<div class="g2-look small" id="gLook"></div>`}
      <div id="gExp"></div>
      ${timed ? "" : `<button type="button" class="btn wide" id="gQuit">やめて結果を見る</button>`}`;
    const lab = t => { if(typeof GLOSS !== "undefined" && GLOSS[t]) return `${esc(t)}<small class="gfull">${esc(GLOSS[t][0])}</small>`;
      const m = String(t).match(/^(.+?)（(.+)）$/); return m && t.length > 14 ? `${esc(m[1])}<small class="gfull">（${esc(m[2])}）</small>` : esc(t); };
    const show = () => {
      if(GM.k >= GM.deck.length){ GM.deck = buildDeck(GM.sec, only); GM.k = 0; }
      const raw = GM.deck[GM.k], it = GM.cur = makeItem(raw);
      const q = $("#gQ"); q.textContent = it.d; q.className = "game-q";
      if(ch4){
        const right = it.c ? it.b : it.a, L = [it.a, it.b, ...extraOpts(raw, it, 2)];
        for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
        GM.opts = L; GM.ri = L.indexOf(right);
      } else { GM.opts = [it.a, it.b]; GM.ri = it.c; }
      const BT = ["#gA","#gB","#gC","#gD"].slice(0, GM.opts.length);
      $("#gA").parentElement.classList.toggle("glong", GM.opts.some(t => String(t).length > 16));
      BT.forEach((id, i) => { const b = $(id); if(b){ b.innerHTML = lab(GM.opts[i]); b.disabled = false; b.classList.remove("g4-ok","g4-ng"); } });
      ["#gC","#gD"].forEach((id, i) => { const b = $(id); if(b) b.hidden = GM.opts.length <= 2 + i; });
      GM.shownAt = Date.now();
      const look = it.term ? [it.term] : GM.opts;
      look.forEach(t => { if(!GM.seen.includes(t)) GM.seen.push(t); });
      const lk = $("#gLook"); if(lk){ const cs = look.map(t => chipT(t)).join(""); lk.innerHTML = cs ? `📖 調べる：${cs}` : ""; }
      const s = it.sec && secOf(it.sec), mv = Math.min(mas()[it.d] || 0, MASTER);
      $("#gAsk").textContent = it.term ? "この用語の説明として正しいのは？" : "この説明に当てはまる用語は？";
      $("#gTag").innerHTML = `${esc([s && s.title, FROM[it.label] || it.label].filter(Boolean).join("・"))}<span class="g2-stars" title="同じ説明に3回続けて正解でマスター">${mv >= MASTER ? "★マスター済み" : "★".repeat(mv) + "☆".repeat(MASTER - mv) + `（マスターまであと${MASTER - mv}回）`}</span>`;
      $("#gExp").innerHTML = "";
      if(!timed) $("#gTime").textContent = mode === "sudden" ? GM.ok : GM.n + 1;
    };
    const finish = () => {
      if(GM.state !== "play") return;
      clearTick(); detachKeys();
      GM.state = "end";
      GM.sec2 = Math.round((Date.now() - GM.t0) / 1000);
      S.maxCombo = Math.max(S.maxCombo, GM.max);
      if(mode === "time"){ GM.newBest = GM.pts > timeBest(GM.ch); if(GM.newBest){ if(GM.ch === 4) bests().time4 = GM.pts; else S.best.game = GM.pts; } }
      else if(mode === "daily"){
        if(GM.firstDaily){ dailyRec()[today()] = GM.ok; GM.newBest = true; }
      }
      else if(!only){
        const b = bests(), v = GM.ok, key = bestKey(mode, GM.ch);
        GM.newBest = v > (b[key] || 0); if(GM.newBest) b[key] = v;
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
      if(choice >= GM.opts.length) return;
      const it = GM.cur; GM.n++;
      const ok = choice === GM.ri, m = miss();
      const right = GM.opts[GM.ri], wrong = ok ? (it.c ? it.a : it.b) : GM.opts[choice];
      if(ch4){ ["#gA","#gB","#gC","#gD"].forEach((id, i) => { const b = $(id); if(!b) return; if(i === GM.ri) b.classList.add("g4-ok"); else if(i === choice) b.classList.add("g4-ng"); }); }
      if(ok){
        GM.ok++; GM.combo++; GM.max = Math.max(GM.max, GM.combo);
        const cbn = Math.min(GM.combo-1, 10)*2, dt = Date.now() - GM.shownAt, spd = dt <= 1500 ? 5 : dt <= 3000 ? 2 : 0;
        if(mode === "time"){ GM.pts += 10 + cbn + spd; GM.bd.base += 10; GM.bd.combo += cbn; GM.bd.speed += spd; } else GM.pts += 1;
        GM.lastGain = 10 + cbn + spd;
        if(m[it.d]){ m[it.d]--; if(m[it.d] <= 0) delete m[it.d]; }
        const ms = mas(), was = isMastered(it.d);
        ms[it.d] = Math.min((ms[it.d] || 0) + 1, 9);
        if(!was && isMastered(it.d)) GM.newMas++;
        popPts(mode === "time" ? `+${GM.lastGain}` : "+1", !was && isMastered(it.d));
      } else {
        GM.combo = 0; GM.missed.push(it); m[it.d] = (m[it.d] || 0) + 1;
        if(mode === "time"){ const mi = Math.min(5, GM.pts); GM.pts -= mi; GM.bd.minus += mi; popPts(mi ? `−${mi}` : "±0", false, true); }
        mas()[it.d] = 0;
        try{ if(S.ui?.cfg?.motion !== "off" && navigator.vibrate) navigator.vibrate(120); }catch(e){}
      }
      const q = $("#gQ");
      q.className = "game-q " + (ok ? "ok" : "ng");
      if(!ok){ const sd = !it.term && SHORT[right] && SHORT[right] !== it.d ? SHORT[right] : ""; q.innerHTML = `${esc(it.d)}<span class="g2-right">正解は「${esc(right)}」</span>${sd && (timed || mode === "sudden") ? `<span class="g2-def">${esc(sd.length > 60 ? sd.slice(0, 60) + "…" : sd)}</span>` : ""}`; }
      $("#gPts").textContent = mode === "time" ? GM.pts : GM.ok;
      const cb = $("#gCombo"); cb.textContent = `コンボ ${GM.combo}`; cb.classList.toggle("hot", GM.combo >= 5);
      if(ok && GM.combo % 5 === 0) burst(cb, 10);
      if(!timed) $("#gBar").style.width = (mode === "slow" ? GM.n / GM.limit * 100 : Math.min(100, GM.ok * 2)) + "%";
      GM.lock = true;
      ["#gA","#gB","#gC","#gD"].forEach(id => { const b = $(id); if(b) b.disabled = true; });
      if(!ok && mode === "sudden"){ setTimeout(finish, 1400); return; }
      if(mode === "slow" || mode === "daily"){
        const quote = t => it.term ? (String(t).length > 40 ? String(t).slice(0, 40) + "…" : t) : t;
        let html;
        if(ok){
          const od = !it.term && DEF[wrong] && DEF[wrong] !== it.d ? DEF[wrong] : "";
          html = `<div class="g2-exp ok"><p class="g2-exh">○ 正解！${mas()[it.d] >= MASTER ? "　★マスター" : ""}</p>${od ? `<p class="small"><b>もう一方の「${esc(wrong)}」</b>は：${esc(od)}</p>` : ""}<button type="button" class="btn primary wide" id="gNext">次へ</button></div>`;
        } else {
          html = `<div class="g2-exp ng"><p class="g2-exh">✕ 正解は「${esc(quote(right))}」</p>
            ${!it.term && DEF[right] && DEF[right] !== it.d ? `<p><b>正解の「${esc(right)}」</b>：${esc(DEF[right])}</p>` : ""}
            ${!it.term && DEF[wrong] ? `<p><b>選んだ「${esc(wrong)}」</b>：${esc(DEF[wrong])}</p>` : it.term ? `<p class="small">選んだのは、ほかの用語の説明です。</p>` : ""}
            <p class="small muted">2つの説明の<b>違うところ</b>に注目して覚えよう。この説明はあとで多めに出ます。</p>
            ${(() => { const cs = (it.term ? [it.term] : [right, wrong]).map(t => chipT(t)).join("") + (it.term ? "" : cmpBtn(right, wrong)); return cs ? `<p class="small g2-more">📖 くわしく：${cs}</p>` : ""; })()}
            <button type="button" class="btn primary wide" id="gNext">次へ</button></div>`;
        }
        $("#gExp").innerHTML = html;
        let moved = false; const go2 = () => { if(moved) return; moved = true; next(); };
        $("#gNext").onclick = go2; $("#gNext").focus({preventScroll:true});
        if(!ok || $("#gExp p.small")) $("#gExp").scrollIntoView({block:"nearest", behavior:"smooth"});
        if(ok && !$("#gExp p.small")) setTimeout(() => { if($("#gNext")) go2(); }, 900);   /* 読むものがないときは自動で次へ */
        return;
      }
      setTimeout(next, ok ? (ch4 ? 260 : 180) : (ch4 ? 1500 : 1200));
    };
    $("#gA").onclick = () => answer(0);
    $("#gB").onclick = () => answer(1);
    if(ch4){ $("#gC").onclick = () => answer(2); $("#gD").onclick = () => answer(3); }
    const quit = $("#gQuit"); if(quit) quit.onclick = () => { if(GM.n) finish(); else { GM = {state:"ready"}; detachKeys(); render(); } };
    detachKeys();
    keyH = e => {
      if(GM.state !== "play" || !$("#gQ")){ detachKeys(); return; }
      if(e.key === "ArrowLeft" || e.key === "1"){ answer(0); e.preventDefault(); e.stopImmediatePropagation(); }
      else if(e.key === "ArrowRight" || e.key === "2"){ answer(1); e.preventDefault(); e.stopImmediatePropagation(); }
      else if(ch4 && (e.key === "3" || e.key === "4")){ answer(Number(e.key) - 1); e.preventDefault(); e.stopImmediatePropagation(); }
    };
    document.addEventListener("keydown", keyH, true);
    show();
    clearTick();
    if(timed){
      tick = setInterval(() => {
        const left = Math.max(0, GM.end - Date.now());
        const t = $("#gTime"); if(!t){ clearTick(); detachKeys(); return; }
        t.textContent = Math.ceil(left/1000);
        t.parentElement.classList.toggle("g2-hurry", left <= 10000);
        $("#gBar").style.width = (left / (GAME_SEC*1000) * 100) + "%";
        if(left <= 0) finish();
      }, 100);
    }
  };
  /* 調べるボタン：解説が開ける言葉だけ出す */
  const canLook = t => !t ? false : (typeof window.TERM_HAS === "function" ? window.TERM_HAS(t) : true);
  const chipT = (t, cls = "") => canLook(t) ? `<button type="button" class="chipbtn${cls}" data-tj="${esc(t)}">${esc(t)}</button>` : "";
  window.SORT_CHIP = chipT;
  function popPts(txt, master, minus){
    const q = $("#gQ"); if(!q) return;
    const el = document.createElement("span");
    el.className = "g2-pop" + (master ? " mas" : "") + (minus ? " minus" : "");
    el.textContent = master ? `${txt} マスター！` : txt;
    q.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }
  function detachKeys(){ if(keyH){ document.removeEventListener("keydown", keyH, true); keyH = null; } }

  /* ---------- 結果画面 ---------- */
  const origEnd = gameEnd;
  gameEnd = function(p){
    if(GM.mode === "time" || !GM.mode){
      origEnd(p);
    } else {
      if(GM.newBest) setTimeout(confetti, 150);
      const total = GM.mode === "sudden" ? GM.ok : GM.n;
      const head = GM.mode === "daily" ? (GM.firstDaily ? `今日の20問 クリア！（${dailyStreak()}日連続）` : "今日の20問（2回目以降は記録しません）") : GM.retry ? "やり直しおわり" : GM.newBest ? "自己ベスト更新！" : GM.mode === "sudden" ? "ゲームオーバー" : "おつかれさま";
      const big = GM.mode === "sudden" ? `${GM.ok}<span style="font-size:18px">問連続</span>` : `${GM.ok}<span style="font-size:18px"> / ${total}</span>`;
      const uniq = [];
      GM.missed.forEach(m => { if(!uniq.some(u => u.d === m.d)) uniq.push(m); });
      p.innerHTML = `<div style="text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center">
        ${mascot(GM.newBest ? "happy" : "normal","bob")}<span class="phase">${head}</span>
        <span class="big">${big}</span>
        <p class="num small">${MODES[GM.mode].name}（${GM.ch === 4 ? "4択" : "2択"}）　最大コンボ ${GM.max}</p>
        <p class="xp-pop">+${GM.ok*2} XP</p></div>
        ${uniq.length ? `<div><b>間違えた説明（ここだけ覚え直そう）</b><div class="missed g2-missed">${uniq.map(m=>`<div>${esc(m.d)} → ${m.term ? `<b>${esc(m.c ? m.b : m.a)}</b> <button type="button" class="chipbtn" data-tj="${esc(m.term)}">📖 ${esc(m.term)}</button>` : (typeof window.TERM_HAS !== "function" || window.TERM_HAS(m.c ? m.b : m.a) ? `<button type="button" class="chipbtn" data-tj="${esc(m.c ? m.b : m.a)}">${esc(m.c ? m.b : m.a)}</button>` : `<b>${esc(m.c ? m.b : m.a)}</b>`)}</div>`).join("")}</div></div>` : (GM.n ? "<p>ノーミス！ 完ぺきです。</p>" : "")}`;
      const b = document.createElement("button");
      b.type = "button"; b.className = uniq.length ? "btn wide" : "btn primary wide"; b.textContent = "もう1回";
      b.onclick = () => { GM = {state:"ready"}; gameStart(p); };
      p.appendChild(b);
    }
    /* 共通：速さと、間違えたものだけやり直す */
    const missedSrc = [];
    GM.missed.forEach(m => { if(!missedSrc.some(u => u.d === m.d)) missedSrc.push({...m, src:"pair"}); });
    const extra = document.createElement("div");
    extra.className = "g2-after";
    const per = GM.n ? (GM.sec2 / GM.n).toFixed(1) : 0;
    const bd = GM.bd, sb = GM.mode === "time" && bd && GM.n ? `<div class="g2-bd num"><b>点数の内訳</b><span>正解 ${bd.base}</span><span>コンボ +${bd.combo}</span><span>スピード +${bd.speed}</span><span>ミス −${bd.minus}</span><span>＝ ${GM.pts}点</span></div>` : "";
    const missT = new Set(GM.missed.flatMap(m => [m.a, m.b, m.term])), seen = (GM.seen || []).filter(canLook).sort((x, y) => (missT.has(y) ? 1 : 0) - (missT.has(x) ? 1 : 0));
    const look = seen.length ? `<details class="g2-seen"${GM.missed.length ? " open" : ""}><summary>このゲームで出た用語を調べる（${seen.length}語）</summary><p class="small muted">タップすると解説が開きます。${missT.size ? "赤い枠は、間違えた問題の用語です。" : ""}</p><div class="tj-chips">${seen.map(t => `<button type="button" class="chipbtn${missT.has(t) ? " g2-miss" : ""}" data-tj="${esc(t)}">${esc(t)}</button>`).join("")}</div></details>` : "";
    if(sb){ const d = document.createElement("div"); d.innerHTML = sb; const h = p.firstElementChild; h ? h.after(d.firstElementChild) : p.prepend(d.firstElementChild); }
    if(GM.mode === "time" && GM.ch === 4){ const ph = p.querySelector(".phase"); if(ph) ph.textContent += "（4択）"; }
    extra.innerHTML = look + `${GM.newMas ? `<p class="g2-newmas">⭐ 新しく<b>${GM.newMas}</b>個マスターしました（合計 ${POOL.filter(x => isMastered(x.d)).length} / ${POOL.length}）</p>` : ""}${GM.n ? `<p class="small muted num">1問あたり 約${per}秒${GM.mode === "time" ? "（2秒を切るとSランクが見えてきます）" : ""}</p>` : ""}`;
    if(missedSrc.length){
      const r = document.createElement("button");
      r.type = "button"; r.className = "btn primary wide"; r.textContent = `まちがえた${missedSrc.length}問だけ、じっくりやり直す（おすすめ）`;
      r.onclick = () => { const keep = missedSrc; GM = {state:"ready"}; gameStart(p, keep); };
      const ml = p.querySelector(".g2-missed, .missed"); (ml ? ml.parentElement : null) ? ml.parentElement.after(r) : extra.appendChild(r);
    }
    const back = document.createElement("button");
    back.type = "button"; back.className = "btn wide"; back.textContent = "モード・分野を選び直す";
    back.onclick = () => { GM = {state:"ready"}; render(); };
    extra.appendChild(back);
    p.appendChild(extra);
  };
  ROUTES.game = renderGame;
  /* ホームの練習メニューに仕分けゲームを追加（今日の20問の状況つき） */
  if(typeof MENU !== "undefined" && !MENU.some(m => m.go === "#game")){
    const i = MENU.findIndex(m => m.go === "#test");
    MENU.splice(i < 0 ? MENU.length : i, 0, {go:"#game", icon:"仕", title:"仕分けゲーム", color:"#d0405a",
      sub:() => { const r = S.ui?.gdaily?.[today()]; return r != null ? `今日の20問 ${r}/20 済` : "今日の20問 まだ"; }});
  }
})();
