/* 使い続けやすさの改善
   1. 問題演習の条件を覚えておき、次に開いたときも同じ条件から始められる
   2. 問題演習の「スタート」ボタンを画面下に固定し、長い設定画面でもすぐ押せる
   3. 記録を失わないための声かけ（ホーム画面への追加・バックアップ） */
(() => {
if(typeof ROUTES === "undefined") return;
const app = document.getElementById("app");

/* ---------- 1. 問題演習の条件を覚える ---------- */
if(typeof PR !== "undefined" && typeof startPractice === "function"){
  let restored = false;
  const KEYS = ["sec", "src", "filter", "count"];
  const baseStart = startPractice;
  startPractice = function(){
    S.ui ||= {}; S.ui.pr = Object.fromEntries(KEYS.map(k => [k, PR[k]])); save();
    return baseStart.apply(this, arguments);
  };
  const basePractice = ROUTES.practice;
  ROUTES.practice = function(){
    if(!restored && !PR.set && S.ui && S.ui.pr){ KEYS.forEach(k => { if(S.ui.pr[k] !== undefined) PR[k] = S.ui.pr[k]; }); }
    restored = true;
    basePractice.apply(this, arguments);
    /* ---------- 2. スタートボタンを下に固定 ---------- */
    if(!PR.set){
      const go = [...app.querySelectorAll(".panel > .btn.primary.wide")].pop();
      if(go) go.classList.add("practice-go");
    }
  };
}

/* ---------- 3. 記録を守る声かけ ---------- */
const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
if(typeof encodeRecord === "function"){
  const baseEnc = encodeRecord;
  encodeRecord = function(){ S.ui ||= {}; S.ui.lastBackup = today(); save(); return baseEnc.apply(this, arguments); };
}
const daysSince = d => d ? Math.floor((new Date(today()) - new Date(d)) / 864e5) : Infinity;
function guardCard(){
  const answered = Object.keys(S.log || {}).length;
  if(answered < 30) return null;                      // 記録が少ないうちは出さない
  if(S.ui?.guardHide && daysSince(S.ui.guardHide) < 7) return null;
  const needInstall = !standalone(), needBackup = daysSince(S.ui?.lastBackup) >= 14;
  if(!needInstall && !needBackup) return null;
  const el = document.createElement("section");
  el.className = "panel guard-card";
  el.innerHTML = `<div class="row between"><b>🔒 記録を守ろう</b><button type="button" class="link-btn" data-hide>7日間かくす</button></div>
    <p class="small">これまで${answered}問分の記録があります。記録はこのスマホの中だけに保存されています。</p>
    <ul class="small">${needInstall ? "<li>ブラウザで使い続けると、しばらく開かない間に記録が消えることがあります。<b>共有ボタン →「ホーム画面に追加」</b>から開くと消えにくくなります。</li>" : ""}
    ${needBackup ? `<li>${S.ui?.lastBackup ? `最後のバックアップから${daysSince(S.ui.lastBackup)}日たっています。` : "まだバックアップを取っていません。"}機種変更やデータ削除に備えて、保存しておきましょう。</li>` : ""}</ul>
    ${needBackup ? `<button type="button" class="btn wide" data-backup>バックアップを取る</button>` : ""}`;
  el.querySelector("[data-hide]").onclick = () => { S.ui ||= {}; S.ui.guardHide = today(); save(); el.remove(); };
  const bk = el.querySelector("[data-backup]");
  if(bk) bk.onclick = () => {
    const box = document.getElementById("settingsBox");
    if(box){ box.open = true; (document.getElementById("bkSave") || box).scrollIntoView({block:"center"}); }
  };
  return el;
}
if(ROUTES.home){
  const baseHome = ROUTES.home;
  ROUTES.home = function(){
    baseHome.apply(this, arguments);
    const card = guardCard();
    const rec = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "学習の記録");
    if(card) (rec ? rec.querySelector(".block-h") : app.lastElementChild)?.after(card);
  };
}
})();
