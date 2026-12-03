/* 勉強が苦手でも毎日続けられるように（動機づけの工夫）
   1. 自分の「学ぶ理由」と「いつやるか」を決める（目的の意識化・実行意図）
   2. 1日の最低ラインは3問だけ（小さく始める）。達成したらやめてもOK
   3. 休んだ日をカバーする「おやすみチケット」（連続記録が途切れて心が折れるのを防ぐ）
   4. 解き終わった後に「今日の学びが役立つ場面」と「できるようになったこと」を見せる（価値づけ・有能感） */
(() => {
if(typeof ROUTES === "undefined" || typeof S === "undefined") return;
const app = document.getElementById("app");

const REASONS = [
 ["work", "仕事でITの話についていきたい", "今日の用語は、会議や資料で出てきたときにそのまま役立ちます。"],
 ["confidence", "資格を取って自信をつけたい", "1問ずつ積み上げた分だけ、合格に近づいています。"],
 ["career", "就職・転職で有利にしたい", "基本情報は「ITの基礎が分かる人」の証明になります。今日の分もその一部です。"],
 ["training", "会社の研修をクリアしたい", "研修の内容とそのまま重なる知識です。今日の分で一歩前進しました。"],
 ["daily", "スマホやネットのしくみを知りたい", "毎日使っているスマホやWi-Fiの裏側が、少しずつ見えてきます。"],
 ["safety", "ネットの危険から自分を守りたい", "詐欺メールや乗っ取りの手口を知っておくと、自分と家族を守れます。"]
];
const WHENS = ["朝の支度のあと", "通学・移動中", "昼休み", "夕食のあと", "お風呂のあと", "寝る前"];
const MINS = [3, 5, 10];

const U = () => (S.ui ||= {});
const M = () => (U().mot ||= {});
const todayN = () => {
  const d = S.days?.[today()] || {};
  /* レッスン・復習・問題演習の解答は rec() で qday に数えているので、ここで重ねて足さない（計算ドリルだけ別に数える） */
  return (S.qday?.[today()] || 0) + (d.drill || 0);
};
const yesterday = (n = 1) => { const d = new Date(); d.setDate(d.getDate() - n); return dstr(d); };

/* ---------- 今日解いた数を数える ---------- */
if(typeof rec === "function"){
  const baseRec = rec;
  rec = function(q, ok){
    baseRec(q, ok);
    S.qday ||= {}; S.qday[today()] = (S.qday[today()] || 0) + 1;
    /* 「前は間違えた問題」に正解したら、できるようになった問題として数える */
    const r = q && q.id && S.log?.[q.id];
    if(r && ok && r.wasWrong){ (S.grow ||= {})[today()] = (S.grow[today()] || 0) + 1; r.wasWrong = false; }
    if(r && !ok) r.wasWrong = true;
    save();
  };
}

/* ---------- おやすみチケット ---------- */
if(typeof activeOn === "function"){
  const baseActive = activeOn;
  activeOn = function(k){ return baseActive(k) || (M().restUsed || []).includes(k); };
  const m = M();
  m.tickets ??= 1;                                       // 最初に1枚
  // 昨日やっていなくて、おととい以前は続いていたら、チケットで昨日をカバーする
  const y = yesterday(1), y2 = yesterday(2);
  if(!baseActive(y) && !(m.restUsed || []).includes(y) && activeOn(y2) && m.tickets > 0){
    m.tickets--; (m.restUsed ||= []).push(y); m.restNotice = y; save();
  }
  // 7日続くごとに1枚もらえる（最大2枚）
  const st = typeof streak === "function" ? streak() : 0;
  if(st >= 7 && Math.floor(st / 7) > (m.earnedAt || 0)){ m.earnedAt = Math.floor(st / 7); m.tickets = Math.min(2, m.tickets + 1); save(); }
}

/* ---------- ホーム：理由を決める／今日のひと押し ---------- */
function setupCard(){
  const el = document.createElement("section");
  el.className = "panel mot-card";
  const sel = new Set(M().why || []);
  let when = M().when || "", min = M().min || 3;
  const draw = () => {
    el.innerHTML = `<b>はじめに：あなたが学ぶ理由は？</b>
      <p class="small">理由がはっきりしていると、やる気が出ない日でも続けやすくなります。当てはまるものを選んでください（いくつでも）。</p>
      <div class="chips">${REASONS.map(([k, l]) => `<button type="button" class="chipbtn" data-why="${k}" aria-pressed="${sel.has(k)}">${l}</button>`).join("")}</div>
      <p class="small"><b>いつやる？</b>毎日のこの時間に、と決めておくと忘れにくくなります。</p>
      <div class="chips">${WHENS.map(w => `<button type="button" class="chipbtn" data-when="${w}" aria-pressed="${w === when}">${w}</button>`).join("")}</div>
      <p class="small"><b>1日の最低ライン</b>疲れている日はこれだけでOK。</p>
      <div class="chips">${MINS.map(n => `<button type="button" class="chipbtn" data-min="${n}" aria-pressed="${n === min}">${n}問</button>`).join("")}</div>
      <button type="button" class="btn primary wide" data-ok ${sel.size ? "" : "disabled"}>${sel.size ? "これで始める" : "理由を1つ以上選んでください"}</button>`;
    el.querySelectorAll("[data-why]").forEach(b => b.onclick = () => { const k = b.dataset.why; sel.has(k) ? sel.delete(k) : sel.add(k); draw(); });
    el.querySelectorAll("[data-when]").forEach(b => b.onclick = () => { when = b.dataset.when; draw(); });
    el.querySelectorAll("[data-min]").forEach(b => b.onclick = () => { min = +b.dataset.min; draw(); });
    el.querySelector("[data-ok]").onclick = () => { Object.assign(M(), {why:[...sel], when, min}); save(); render(); };
  };
  draw();
  return el;
}
function tinySet(n){
  if(typeof practiceSet !== "function") return [];
  const keep = {sec:PR.sec, src:PR.src, filter:PR.filter, count:PR.count};
  Object.assign(PR, {sec:"all", src:"mix", filter:"all", count:5});
  const list = practiceSet().slice(0, n);
  Object.assign(PR, keep);
  return list;
}
function nudgeCard(){
  const m = M(), n = todayN(), min = m.min || 3, done = n >= min;
  const reasons = (m.why || []).map(k => REASONS.find(r => r[0] === k)).filter(Boolean);
  const reason = reasons.length ? reasons[new Date().getDate() % reasons.length] : null;
  const last = Object.keys(S.days || {}).filter(k => k < today() && activeOn(k)).sort().pop();
  const away = last ? Math.round((new Date(today()) - new Date(last)) / 864e5) : 0;
  const el = document.createElement("section");
  el.className = "panel mot-card" + (done ? " done" : "");
  const pct = Math.min(100, n / min * 100);
  const head = done ? "今日の分は達成！ここでやめても大丈夫。"
    : away >= 2 ? `おかえりなさい！${away}日ぶりですね。戻ってきたことがいちばん大事。今日は${min}問だけやってみましょう。`
    : n > 0 ? `あと${min - n}問で今日の分は達成です。`
    : `今日は${min}問だけ。${m.when ? `「${m.when}」の時間にどうぞ。` : "1分あれば終わります。"}`;
  el.innerHTML = `<div class="row between"><b>今日のひと押し</b><button type="button" class="link-btn" data-edit>理由を変える</button></div>
    ${reason ? `<p class="mot-why">🎯 ${reason[1]}</p>` : ""}
    <p class="small">${head}</p>
    <div class="mot-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${min}" aria-valuenow="${Math.min(n, min)}"><i style="width:${pct}%"></i></div>
    <p class="small muted">今日 ${n}問 ／ 最低ライン ${min}問${(m.tickets || 0) ? `　🎫 おやすみチケット ${m.tickets}枚` : ""}</p>
    ${m.restNotice === yesterday(1) ? `<p class="small mot-rest">昨日はおやすみチケットを使ったので、連続記録はつながっています。</p>` : ""}
    <button type="button" class="btn ${done ? "" : "primary"} wide" data-tiny>${done ? "もう少しだけやる（3問）" : `${Math.max(1, min - n)}問だけやる`}</button>`;
  el.querySelector("[data-edit]").onclick = () => { m.why = []; save(); render(); };
  el.querySelector("[data-tiny]").onclick = () => {
    const list = tinySet(done ? 3 : Math.max(1, min - n));
    if(list.length) startSet(list); else go("#practice");
  };
  return el;
}
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const today1 = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "今日やること");
  if(!today1) return;
  const card = (M().why || []).length ? nudgeCard() : setupCard();
  today1.querySelector(".block-h").after(card);
};

/* ---------- 解き終わった後：役立つ場面と、できるようになったこと ---------- */
const SEC_TERMCAT = {basic:["basic","ai"], hw:["hw"], sys:["sys"], db:["db"], nw:["nw"], sec:["sec"], dev:["dev"], mgmt:["mgmt"], sysst:["st"], st:["st","law"]};
function usageFor(list){
  if(typeof TERM_USAGE === "undefined" || typeof TERMS === "undefined") return null;
  const names = list.map(q => q.term ? q.opts[q.a] : (q.diff || q.kind) ? q.opts[q.a] : null).filter(Boolean);
  for(const nm of names){ if(TERM_USAGE[nm]) return [nm, TERM_USAGE[nm]]; }
  const secs = list.map(q => q.sec).filter(Boolean);
  for(const s of secs){
    const cand = TERMS.filter(t => (SEC_TERMCAT[s] || []).includes(t.c) && TERM_USAGE[t.t]);
    if(cand.length){ const t = cand[(new Date().getDate() + list.length) % cand.length]; return [t.t, TERM_USAGE[t.t]]; }
  }
  return null;
}
const basePractice = ROUTES.practice;
ROUTES.practice = function(){
  basePractice.apply(this, arguments);
  const st = typeof PR !== "undefined" && PR.set;
  const res = app.querySelector(".practice-result");
  if(!st || !res || st.i < st.list.length || res.querySelector(".value-card")) return;
  const u = usageFor(st.list), m = M();
  const reasons = (m.why || []).map(k => REASONS.find(r => r[0] === k)).filter(Boolean);
  const grow = S.grow?.[today()] || 0, n = todayN(), min = m.min || 3;
  const card = document.createElement("div");
  card.className = "value-card";
  card.innerHTML = `<b>今日の学びが役立つ場面</b>
    ${u ? `<p class="small"><b>${esc(u[0])}</b>　${esc(u[1].scene || "")}</p><p class="small">${esc(u[1].example || "")}</p>` : ""}
    ${reasons.length ? `<p class="small mot-why">🎯 ${reasons[new Date().getDate() % reasons.length][2]}</p>` : ""}
    <p class="small">${grow ? `💪 前に間違えた問題のうち、今日は <b>${grow}問</b> 解けるようになりました。` : `✍ 今日は <b>${n}問</b> に取り組みました。`}${n >= min ? " 今日の最低ラインは達成です。" : ` あと${min - n}問で今日の最低ライン達成です。`}</p>`;
  const tip = res.querySelector(".res-tip");
  (tip || res.lastElementChild).before(card);
};
})();
