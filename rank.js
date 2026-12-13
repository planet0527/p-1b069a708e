/* 称号・スコア・バッジの見直し
   ・合格力スコア（0〜1000、合格の目安600）：分野ごとの正答率を本番の出題の多さで重みづけして推定する。
     解いていない分野は「当てずっぽう（25%）」として数えるので、解いた量が少ないうちは高く出ない。
     模擬試験を受けていれば、その点数とも平均する。
   ・称号は合格力スコアで決まる（努力の量はレベル・XPで別に表す）。
   ・バッジはカテゴリごとに、銅→銀→金の段階と、次までの進み具合を出す。 */
(() => {
if(typeof S === "undefined" || typeof BADGES === "undefined") return;

/* ---------- 合格力スコア ---------- */
const W = {basic:.12, hw:.10, sys:.08, db:.08, nw:.10, sec:.16, dev:.08, mgmt:.12, sysst:.08, st:.08};
const PRIOR = 8, GUESS = 0.25;
const secName = id => (typeof SECTIONS !== "undefined" ? SECTIONS.find(s => s.id === id)?.title : id) || id;
function scoreInfo(){
  const R = typeof secRates === "function" ? secRates() : {};
  const rows = Object.keys(W).map(id => {
    const r = R[id] || {ids:0, right:0};
    const est = (r.right + GUESS * PRIOR) / (r.ids + PRIOR);
    return {id, name:secName(id), w:W[id], n:r.ids, acc:r.ids ? r.right / r.ids : null, est, gain:Math.round(W[id] * Math.max(0, 0.85 - est) * 1000)};
  });
  const calc = Math.round(rows.reduce((a, x) => a + x.w * x.est, 0) * 1000);
  const m = (S.mocks || [])[0];
  const score = m ? Math.round((calc + m.score) / 2) : calc;
  const solved = Object.keys(S.log || {}).length;
  const covered = rows.every(x => x.n >= 5);
  return {score, calc, mock:m ? m.score : null, rows, solved, covered, ready:solved >= 150 && covered};
}
const TITLE_LADDER = [
  {min:0,   name:"IT見習い",         msg:"まずはレッスンと問題演習で、いろいろな分野にふれよう。"},
  {min:300, name:"基礎固め中",       msg:"分野ごとの基本がそろってきました。苦手な分野を1つずつ減らそう。"},
  {min:400, name:"用語ハンター",     msg:"用語の区別がついてきました。計算と表の読み取りも進めよう。"},
  {min:500, name:"合格まであと一歩", msg:"合格の目安（600）まであと少し。伸びしろの大きい分野から。"},
  {min:600, name:"合格ライン到達",   msg:"合格の目安に届きました。模擬試験で本番の時間配分も確かめよう。", needReady:true},
  {min:700, name:"安定合格圏",       msg:"本番で多少ミスしても届く力です。苦手分野をなくして安定させよう。", needReady:true},
  {min:800, name:"得点源マスター",   msg:"ほとんどの分野で得点できています。科目Bの対策にも時間を回せます。", needReady:true},
  {min:900, name:"科目Aマスター",    msg:"科目Aは完成レベル。試験前は間違いノートと見直しで維持しよう。", needReady:true}
];
function titleNow(info = scoreInfo()){
  let t = TITLE_LADDER[0];
  for(const x of TITLE_LADDER) if(info.score >= x.min && (!x.needReady || info.ready)) t = x;
  return t;
}
window.SCORE_INFO = scoreInfo;
window.SCORE_TITLE = () => titleNow().name;

/* ---------- バッジ（カテゴリ・段階・進み具合） ---------- */
const cnt = {
  solved:() => Object.keys(S.log || {}).length,
  right:() => Object.values(S.log || {}).filter(r => r.last).length,
  days:() => Object.keys(S.days || {}).filter(k => typeof activeOn === "function" ? activeOn(k) : S.days[k]?.active).length,
  streak:() => typeof streak === "function" ? streak() : 0,
  cb:() => Object.values(S.ui?.cb || {}).filter(x => x.clr).length,
  terms:() => Object.keys(S.terms || {}).length,
  perfect:() => Object.values(S.ui?.lv || {}).filter(x => x && x.v === 3).length,
  mocks:() => (S.mocks || []).length,
  mockBest:() => Math.max(0, ...(S.mocks || []).map(m => m.score)),
  miss:() => ["know","mix","read","calc"].reduce((a, k) => a + (S.ui?.miss?.[k] || 0), 0),
  review:() => S.reviewOk || 0,
  drill:() => S.drillOk || 0
};
const TIER = {1:["銅","#8f5426"], 2:["銀","#5f6b7d"], 3:["金","#9a6b00"]};   // 白い文字が読める濃さにしている
const NEW = [
  /* 継続 */
  {id:"streak7", cat:"継続", tier:2, mark:"7日", name:"7日連続", need:7, cur:cnt.streak, how:"7日続けて勉強する"},
  {id:"streak30", cat:"継続", tier:3, mark:"30日", name:"30日連続", need:30, cur:cnt.streak, how:"30日続けて勉強する"},
  {id:"days10", cat:"継続", tier:1, mark:"10", name:"勉強した日 10日", need:10, cur:cnt.days, how:"勉強した日を合計10日に"},
  {id:"days50", cat:"継続", tier:3, mark:"50", name:"勉強した日 50日", need:50, cur:cnt.days, how:"勉強した日を合計50日に"},
  /* 問題 */
  {id:"solve50", cat:"問題", tier:1, mark:"50", name:"50問に挑戦", need:50, cur:cnt.solved, how:"ちがう問題を50問解く"},
  {id:"solve300", cat:"問題", tier:2, mark:"300", name:"300問に挑戦", need:300, cur:cnt.solved, how:"ちがう問題を300問解く"},
  {id:"solve1000", cat:"問題", tier:3, mark:"1000", name:"1000問に挑戦", need:1000, cur:cnt.solved, how:"ちがう問題を1000問解く"},
  {id:"right200", cat:"問題", tier:2, mark:"○200", name:"正解200問", need:200, cur:cnt.right, how:"最後に解いたとき正解の問題を200問に"},
  /* 計算・表 */
  {id:"cb10", cat:"計算・表", tier:1, mark:"算10", name:"計算・読み取り10種類クリア", need:10, cur:cnt.cb, how:"総まとめで10種類を3問連続正解"},
  {id:"cb40", cat:"計算・表", tier:2, mark:"算40", name:"計算・読み取り40種類クリア", need:40, cur:cnt.cb, how:"総まとめで40種類をクリア"},
  {id:"cb100", cat:"計算・表", tier:3, mark:"算100", name:"計算・読み取り100種類クリア", need:100, cur:cnt.cb, how:"総まとめで100種類をクリア"},
  {id:"calc50", cat:"計算・表", tier:2, mark:"50", name:"計算ドリル50問正解", need:50, cur:cnt.drill, how:"計算ドリルで50問正解"},
  /* 用語 */
  {id:"terms100", cat:"用語", tier:2, mark:"語100", name:"用語を100語覚えた", need:100, cur:cnt.terms, how:"用語ずかんで覚えた印を100語"},
  {id:"terms300", cat:"用語", tier:3, mark:"語300", name:"用語を300語覚えた", need:300, cur:cnt.terms, how:"用語ずかんで覚えた印を300語"},
  {id:"perfect30", cat:"用語", tier:2, mark:"完30", name:"「完全に覚えた」30個", need:30, cur:cnt.perfect, how:"理解度を「完全に覚えた」にした項目を30個"},
  /* 復習・振り返り */
  {id:"review50", cat:"復習", tier:2, mark:"復50", name:"復習50問正解", need:50, cur:cnt.review, how:"復習ボックスで50問正解"},
  {id:"review200", cat:"復習", tier:3, mark:"復200", name:"復習200問正解", need:200, cur:cnt.review, how:"復習ボックスで200問正解"},
  {id:"miss10", cat:"復習", tier:1, mark:"省", name:"自分のミスを10回ふり返った", need:10, cur:cnt.miss, how:"間違えたときに「なぜ間違えた？」を10回選ぶ"},
  /* 模擬試験 */
  {id:"mock1", cat:"模擬試験", tier:1, mark:"模", name:"模擬試験に挑戦", need:1, cur:cnt.mocks, how:"模擬試験を最後まで解く"},
  {id:"mock600", cat:"模擬試験", tier:2, mark:"600", name:"模擬試験で600点", need:600, cur:cnt.mockBest, how:"模擬試験で600点（合格の目安）以上"},
  {id:"mock800", cat:"模擬試験", tier:3, mark:"800", name:"模擬試験で800点", need:800, cur:cnt.mockBest, how:"模擬試験で800点以上"},
  /* 合格力 */
  {id:"score500", cat:"合格力", tier:1, mark:"500", name:"合格力500", need:500, cur:() => scoreInfo().score, how:"合格力スコア500以上"},
  {id:"score600", cat:"合格力", tier:2, mark:"600", name:"合格力600（合格ライン）", need:600, cur:() => { const i = scoreInfo(); return i.ready ? i.score : Math.min(i.score, 599); }, how:"合格力600以上（150問以上・全分野5問以上が条件）"},
  {id:"score750", cat:"合格力", tier:3, mark:"750", name:"合格力750", need:750, cur:() => { const i = scoreInfo(); return i.ready ? i.score : Math.min(i.score, 599); }, how:"合格力750以上"}
];
/* 分野マスター：その分野を10問以上解いて、正答率80%以上 */
Object.keys(W).forEach(id => NEW.push({id:"sec_" + id, cat:"分野マスター", tier:2, mark:secName(id).slice(0, 2), name:`${secName(id)}マスター`, need:100,
  cur:() => { const r = (typeof secRates === "function" ? secRates() : {})[id]; if(!r || !r.ids) return 0; return Math.round(Math.min(1, r.ids / 10) * Math.min(1, (r.right / r.ids) / 0.8) * 100); },
  how:`${secName(id)}を10問以上解いて、正答率80%以上`}));
/* 既存のバッジにもカテゴリと進み具合を付ける（獲得済みの記録はそのまま） */
const OLD = {first:["継続",1,1,() => Object.keys(S.cards || {}).length,"レッスンのカードを1枚読む"], streak3:["継続",1,3,cnt.streak,"3日続けて勉強する"], calc10:["計算・表",1,10,cnt.drill,"計算ドリルで10問正解"],
  half:["問題",2,5,() => SECTIONS.filter(s => { const t = secStats(s.id); return t.done === t.total; }).length,"レッスンを5ステージ全部読む"], combo10:["問題",1,10,() => S.maxCombo || 0,"10問続けて正解"],
  review10:["復習",1,10,cnt.review,"復習ボックスで10問正解"], pass:["模擬試験",1,8,() => S.best?.test || 0,"ボス戦で10問中8問正解"], all:["問題",3,1,() => CARDS.every((c, i) => learned(i)) ? 1 : 0,"レッスンのカードを全部理解"],
  terms30:["用語",1,30,cnt.terms,"用語ずかんで覚えた印を30語"]};
BADGES.forEach(b => { const o = OLD[b.id]; if(o){ b.cat = o[0]; b.tier = o[1]; b.need = o[2]; b.cur = o[3]; b.how = o[4]; } });
NEW.forEach(b => { b.m = TIER[b.tier][1]; b.test = () => b.cur() >= b.need; BADGES.push(b); });
BADGES.forEach(b => { b.m = TIER[b.tier || 1][1]; });
const CATS = ["合格力","分野マスター","問題","計算・表","用語","復習","模擬試験","継続"];
const prog = b => { try{ return Math.max(0, Math.min(1, b.cur() / b.need)); }catch(e){ return 0; } };

/* 称号が上がったら知らせる */
const baseCheck = checkBadges;
checkBadges = function(){
  baseCheck();
  try{
    const t = titleNow(), ui = (S.ui ||= {});
    if(ui.lastTitle && ui.lastTitle !== t.name && TITLE_LADDER.findIndex(x => x.name === t.name) > TITLE_LADDER.findIndex(x => x.name === ui.lastTitle)){
      toast(`称号アップ！「${t.name}」`); if(typeof confetti === "function") setTimeout(confetti, 200);
    }
    if(ui.lastTitle !== t.name){ ui.lastTitle = t.name; save(); }
  }catch(e){}
};

/* ---------- 画面：称号とバッジ ---------- */
function render(){
  const app = document.getElementById("app"), info = scoreInfo(), t = titleNow(info);
  const ti = TITLE_LADDER.indexOf(t), next = TITLE_LADDER[ti + 1];
  const xpIn = S.xp % 100;
  app.innerHTML = pageHead("称号とバッジ", "称号は「合格に近い力」、レベルは「がんばった量」を表します。", "happy");
  const p = document.createElement("section");
  p.className = "panel rk";
  const up = info.rows.slice().sort((a, b) => b.gain - a.gain).slice(0, 2).filter(x => x.gain > 0);
  const near = BADGES.filter(b => !S.badges[b.id] && b.cur).map(b => [b, prog(b)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const got = Object.keys(S.badges).filter(k => BADGES.some(b => b.id === k)).length;
  p.innerHTML = `
    <div class="rk-score">
      <div class="rk-big"><span class="small muted">合格力スコア</span><b class="num">${info.score}</b><span class="small muted">/ 1000</span></div>
      <div class="rk-title"><span class="small muted">いまの称号</span><b>${t.name}</b></div>
    </div>
    <div class="rk-bar"><i style="width:${info.score / 10}%"></i><span class="rk-line" style="left:60%"><small>合格の目安 600</small></span></div>
    <p class="small">${esc(t.msg)}${next ? `<br>次の称号「<b>${next.name}</b>」まで あと <b class="num">${Math.max(0, next.min - info.score)}</b>${next.needReady && !info.ready ? `（問題を150問以上・全分野5問以上解くことも条件。いま ${info.solved}問${info.covered ? "" : "・まだ5問に届かない分野あり"}）` : ""}` : ""}</p>
    ${up.length ? `<div class="rk-up"><b>スコアを上げる近道</b>${up.map(x => `<button type="button" class="mg-step" data-sec="${x.id}"><span class="mg-sn">↑</span><span><b>${esc(x.name)}</b><span class="small muted">${x.n ? `正答率 ${Math.round(x.acc * 100)}%（${x.n}問）` : "まだ解いていない"}・上げると最大 +${x.gain}</span></span><span class="mg-go">→</span></button>`).join("")}</div>` : ""}
    <details class="rk-how"><summary>スコアの内訳と計算のしかた</summary>
      <div class="ex-bars">${info.rows.map(x => `<div class="ex-bar"><span>${esc(x.name)}</span><span class="cb-cbar"><i style="width:${Math.round(x.est * 100)}%"></i></span><span class="num small">${Math.round(x.est * 100)}%</span></div>`).join("")}</div>
      <p class="small muted">分野ごとの正答率を、本番での出題の多さ（セキュリティ・基礎理論・マネジメントを重く）で重みづけしています。解いた問題が少ない分野や、まだ解いていない分野は「当てずっぽう（25%）」に近い値として数えます。${info.mock !== null ? `模擬試験の最新の点数（${info.mock}点）とも平均しています（問題からの推定 ${info.calc}）。` : "模擬試験を受けると、その点数とも平均してより正確になります。"}</p>
    </details>
    <h3 class="rk-h">称号の階段</h3>
    <ol class="rk-ladder">${TITLE_LADDER.map((x, i) => `<li class="${i === ti ? "now" : i < ti ? "done" : ""}"><span class="num">${x.min}</span><b>${x.name}</b>${i === ti ? `<span class="pill">いまここ</span>` : ""}</li>`).join("")}</ol>
    <h3 class="rk-h">レベル（がんばった量）</h3>
    <div class="rk-lv"><b>Lv.${level()}</b><span class="cb-cbar"><i style="width:${xpIn}%"></i></span><span class="small muted num">次まで ${100 - xpIn}XP</span></div>
    <p class="small muted">問題を解く・レッスンを読む・ミッションを達成するとXPが増えます。間違えてもXPは入るので、まずは続けることが大事です。</p>
    ${near.length ? `<h3 class="rk-h">もうすぐ取れるバッジ</h3><div class="rk-near">${near.map(([b, v]) => badgeHTML(b, v)).join("")}</div>` : ""}
    <h3 class="rk-h">バッジ <span class="small muted num">${got} / ${BADGES.length}</span></h3>
    ${CATS.map(c => { const L = BADGES.filter(b => b.cat === c); return L.length ? `<h4 class="rk-cat">${c}</h4><div class="rk-grid">${L.map(b => badgeHTML(b, prog(b))).join("")}</div>` : ""; }).join("")}`;
  app.appendChild(p);
  p.querySelectorAll("[data-sec]").forEach(b => b.onclick = () => { if(typeof PR !== "undefined"){ PR.sec = b.dataset.sec; PR.src = "mix"; } go("#practice"); });
}
function badgeHTML(b, v){
  const on = !!S.badges[b.id], T = TIER[b.tier || 1];
  let cur = ""; try{ cur = b.cur ? `${Math.min(b.cur(), b.need)} / ${b.need}` : ""; }catch(e){}
  if(b.id.startsWith("sec_")) cur = `${Math.round(v * 100)}%`;
  return `<div class="rk-b ${on ? "on" : ""}" style="--m:${T[1]}"><span class="rk-mark">${esc(b.mark)}</span><span class="rk-info"><b>${esc(b.name)}</b><span class="small muted">${on ? `${T[0]}・${S.badges[b.id]} 獲得` : esc(b.how || "")}</span>${on ? "" : `<span class="rk-pb"><i style="width:${Math.round(v * 100)}%"></i></span><span class="small num muted">${cur}</span>`}</span></div>`;
}
ROUTES.badges = render;
if(typeof MENU !== "undefined"){
  const k = MENU.findIndex(m => m.go === "#road");
  MENU.splice(k + 1, 0, {go:"#badges", icon:"章", title:"称号とバッジ", color:"#a16207", sub:() => { const i = scoreInfo(); return `合格力 ${i.score}・${titleNow(i).name}`; }});
}
})();
