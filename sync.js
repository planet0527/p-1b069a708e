/* パソコンとスマホで記録をそろえる
   サーバは使わない（記録はそれぞれの端末の中だけ）。
   ・引き継ぎリンク：記録を圧縮して URL の # の後ろに入れる。# の後ろはサーバに送られないので外に出ない。
     もう一方の端末でリンクを開くと「記録を合わせる／置き換える」を選べる。
   ・短いリンクなら QRコードも出す（パソコンの画面をスマホのカメラで読むだけ）
   ・ファイルやコードで戻すときも「合わせる」を選べる
   合わせ方：両方の端末で進めた分が消えないように、回数は大きいほう、チェックはどちらかで付いていれば付ける。
   画面の設定（テーマ・文字の大きさ）は、その端末のものを残す。 */
(() => {
if(typeof S === "undefined" || typeof normalizeRecord !== "function") return;
const PREFIX = "KA2:";
const LOCAL_ONLY = ["lessonSession", "timer"];   /* 端末ごとに違ってよいもの */
/* S.ui の中には「画面の設定」と「学習の記録」が混ざっている。設定だけを端末ごとに残し、記録は送って合わせる。 */
const UI_LOCAL = new Set(["cfg", "pr", "prAdv", "bias", "gm", "easy", "tourDone", "noYomi", "fcDirection", "listenVolume", "listenContent",
  "mgClosed", "mgStrip", "mgSeen", "moreToday", "guardHide", "lastBackup", "whyHide", "fullHome", "nbMoreOpen", "nbTerm", "jmSeen",
  "seenTips", "referenceRecent", "recent", "rec", "lvMig", "devId", "font", "theme"]);
const uiLocalKey = k => UI_LOCAL.has(k) || /^tab/.test(k) || /^lt[A-Z_]/.test(k);
const uiShared = ui => { const o = {}; if(ui && typeof ui === "object") Object.keys(ui).forEach(k => { if(!uiLocalKey(k)) o[k] = ui[k]; }); return o; };
const uiLocal = ui => { const o = {}; if(ui && typeof ui === "object") Object.keys(ui).forEach(k => { if(uiLocalKey(k)) o[k] = ui[k]; }); return o; };
window.SYNC_UI_SHARED = uiShared;

/* ---------- 回数の記録（XP・解いた数・日ごとの回数）は「端末ごとの分」を持って足し合わせる ----------
   どちらの端末でも進めた分が、大きいほうだけでなく両方とも数えられるようにする。 */
const COUNTER_ROOTS = ["xp", "drillOk", "reviewOk", "practice.done", "practice.ok", "days", "minutes", "qday", "grow", "ui.gr.plays", "ui.miss", "ui.body.link"];
function devId(){ const u = (S.ui ||= {}); if(!u.devId) u.devId = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return u.devId; }
function getPath(o, p){ return p.split(".").reduce((x, k) => (x && typeof x === "object") ? x[k] : undefined, o); }
function setPath(o, p, v){ const ks = p.split("."), last = ks.pop(); let x = o; ks.forEach(k => { if(!x[k] || typeof x[k] !== "object") x[k] = {}; x = x[k]; }); x[last] = v; }
function flatCounters(rec){
  const out = {};
  const walk = (v, p) => { if(typeof v === "number" && Number.isFinite(v)) out[p] = v; else if(v && typeof v === "object" && !Array.isArray(v)) Object.keys(v).forEach(k => walk(v[k], p + "." + k)); };
  COUNTER_ROOTS.forEach(r => walk(getPath(rec, r), r));
  return out;
}
/* この端末の分 ＝ いまの合計 − ほかの端末の分 */
function claimOwn(rec, me){
  const tot = flatCounters(rec), cnt = (rec.cnt && typeof rec.cnt === "object") ? rec.cnt : {}, own = {};
  let broken = false;
  Object.keys(tot).forEach(p => {
    let other = 0; Object.keys(cnt).forEach(d => { if(d !== me) other += +(cnt[d]?.[p] || 0); });
    if(tot[p] < other) broken = true; own[p] = tot[p] - other;
  });
  rec.cnt = broken ? {[me]: tot} : {...cnt, [me]: own};
  return rec;
}
function mergeCounters(local, remote, out, me){
  const lt = flatCounters(local), rt = flatCounters(remote), lc = local.cnt || {}, rc = isMapC(remote.cnt) ? remote.cnt : null;
  const common = rc ? Object.keys(rc).filter(d => Object.hasOwn(lc, d)) : [];
  if(!rc || !common.length){
    /* はじめて合わせる相手・古い記録：重なっている分が分からないので、大きいほうに合わせる（同じ分を二重に数えない） */
    const m = {}, rsum = {};
    new Set([...Object.keys(lt), ...Object.keys(rt)]).forEach(p => { m[p] = Math.max(lt[p] || 0, rt[p] || 0); setPath(out, p, m[p]); });
    if(!rc){ out.cnt = {[me]: m}; return; }
    Object.values(rc).forEach(c => Object.keys(c || {}).forEach(p => { rsum[p] = (rsum[p] || 0) + (+c[p] || 0); }));
    const mine = {}; Object.keys(m).forEach(p => { mine[p] = Math.max(0, m[p] - (rsum[p] || 0)); });
    out.cnt = {...rc, [me]: mine}; return;
  }
  /* 前に合わせたことがある相手：端末ごとの分を大きいほうでそろえてから足す */
  const cnt = {};
  new Set([...Object.keys(lc), ...Object.keys(rc)]).forEach(d => {
    const a = lc[d] || {}, b = rc[d] || {}, c = {};
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(p => { c[p] = Math.max(+a[p] || 0, +b[p] || 0); });
    cnt[d] = c;
  });
  const sum = {};
  Object.values(cnt).forEach(c => Object.keys(c).forEach(p => { sum[p] = (sum[p] || 0) + c[p]; }));
  Object.keys(sum).forEach(p => setPath(out, p, Math.max(sum[p], lt[p] || 0, rt[p] || 0)));
  out.cnt = cnt;
}
const isMapC = x => x !== null && typeof x === "object" && !Array.isArray(x);

const b64u = bytes => { let s = ""; const n = bytes.length; for(let i = 0; i < n; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = t => { const s = atob(t.replace(/-/g, "+").replace(/_/g, "/")); const b = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
async function pipe(bytes, stream){ const out = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await out.arrayBuffer()); }
const canZip = typeof CompressionStream === "function" && typeof DecompressionStream === "function";
function payload(){ claimOwn(S, devId()); const d = {...S}; LOCAL_ONLY.forEach(k => delete d[k]); d.ui = uiShared(S.ui); return d; }
async function pack(){
  const json = new TextEncoder().encode(JSON.stringify(payload()));
  if(canZip){ try{ return PREFIX + "z" + b64u(await pipe(json, new CompressionStream("deflate-raw"))); }catch(e){} }
  return PREFIX + "j" + b64u(json);
}
async function unpack(code){
  code = String(code || "").trim();
  if(!code.startsWith(PREFIX)) return decodeRecord(code);   /* 以前のコード・ファイル（KA1: や JSON） */
  const kind = code[PREFIX.length], body = unb64u(code.slice(PREFIX.length + 1));
  const bytes = kind === "z" ? await pipe(body, new DecompressionStream("deflate-raw")) : body;
  return normalizeRecord(JSON.parse(new TextDecoder().decode(bytes)), true);
}
window.SYNC_PACK = pack; window.SYNC_UNPACK = unpack;

/* ---------- 2つの記録を合わせる ---------- */
const isMap = x => x !== null && typeof x === "object" && !Array.isArray(x);
const NEWER_NUM = new Set(["last", "lv", "box", "start", "streak", "st", "rv", "tickets", "earnedAt", "bShown"]);   /* 回数ではなく「状態」を表す数 */
const ATOMIC = new Set(["mockCur", "mockLast"]);   /* 中身がそろっていないと壊れるもの：新しいほうをそのまま使う（mergeMock で別に決める） */
const STATE_MAP = new Set(["gmiss"]);   /* 中の数が「回数」ではなく「残り」を表す：新しいほうの値を使う */
const stampOf = x => isMap(x) ? (typeof x.t === "number" ? x.t : typeof x.at === "number" ? x.at : null) : null;
function mergeVal(a, b, key, bNewer){
  if(a === undefined || a === null) return b === undefined ? a : b;
  if(b === undefined || b === null) return a;
  if(ATOMIC.has(key)) return bNewer ? b : a;
  if(isMap(a) && isMap(b)){
    const ta = stampOf(a), tb = stampOf(b);
    if(ta !== null || tb !== null){   /* 片方だけ時刻つきなら、時刻つき（＝この更新のあとで変えたほう）が新しい */   /* 時刻つきの記録（理解度・計算の見直しなど）：新しいほうを土台に、回数だけ大きいほう */
      const out = {...((tb ?? -1) > (ta ?? -1) ? b : a)};
      ["n", "ok"].forEach(k => { if(typeof a[k] === "number" && typeof b[k] === "number") out[k] = Math.max(a[k], b[k]); });
      return out;
    }
    const out = {};
    if(STATE_MAP.has(key)){ new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { out[k] = a[k] === undefined ? b[k] : b[k] === undefined ? a[k] : (bNewer ? b[k] : a[k]); }); return out; }
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { out[k] = mergeVal(a[k], b[k], k, bNewer); });
    return out;
  }
  if(Array.isArray(a) && Array.isArray(b)){
    const seen = new Set(a.map(x => JSON.stringify(x))), out = a.slice();
    b.forEach(x => { const s = JSON.stringify(x); if(!seen.has(s)){ seen.add(s); out.push(x); } });
    if(key === "mocks"){ out.sort((x, y) => (y?.t || 0) - (x?.t || 0)); return out.slice(0, 20); }   /* 新しい順に20回分 */
    if(out.length && out.every(x => isMap(x) && typeof x.t === "number")){ out.sort((x, y) => x.t - y.t); if(key === "hist") return out.slice(-20); }
    else if(out.length && out.every(x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x))) out.sort();
    return out;
  }
  if(typeof a === "number" && typeof b === "number") return NEWER_NUM.has(key) ? (bNewer ? b : a) : Math.max(a, b);
  if(typeof a === "boolean" && typeof b === "boolean") return a || b;
  return bNewer ? b : a;
}
/* ---------- 消した記録を、合わせたときに戻さない ----------
   ブックマークを外す・「覚えた」を外す・復習カードの卒業などは、記録から項目が消える。
   消した時刻（gone）と、新しく付けた時刻（born）を覚えておき、合わせるときに
   「消したあとで付け直していない項目」は消したままにする。 */
const WATCH = ["review", "terms", "bm", "qnotes", "ui.lv", "ui.whyRead", "ui.noteRead", "ui.referenceNotes", "ui.gmiss", "ui.pins", "ui.referencePins"];
const KEEP_DAYS = 180;
const keysAt = (rec, p) => { const v = getPath(rec, p); if(Array.isArray(v)) return new Set(v.filter(x => typeof x === "string")); if(isMap(v)) return new Set(Object.keys(v)); return new Set(); };
let SNAP = null, SNAP_OF = null;
function snap(){ SNAP = {}; SNAP_OF = S; WATCH.forEach(p => { SNAP[p] = keysAt(S, p); }); }
function prune(m, now){ Object.keys(m).forEach(p => { if(!isMap(m[p])) { delete m[p]; return; } Object.keys(m[p]).forEach(k => { if(!(now - m[p][k] < KEEP_DAYS * 864e5)) delete m[p][k]; }); if(!Object.keys(m[p]).length) delete m[p]; }); }
function track(){
  if(!S) return;
  if(!SNAP || SNAP_OF !== S){ snap(); return; }   /* 記録ごと入れ替わった（初期化・読み込み）ときは差分を取らない */
  const now = Date.now(), g = isMap(S.gone) ? S.gone : (S.gone = {}), b = isMap(S.born) ? S.born : (S.born = {});
  WATCH.forEach(p => {
    const cur = keysAt(S, p), old = SNAP[p];
    old.forEach(k => { if(!cur.has(k)) (g[p] ||= {})[k] = now; });
    cur.forEach(k => { if(!old.has(k)){ (b[p] ||= {})[k] = now; if(g[p]) delete g[p][k]; } });
    SNAP[p] = cur;
  });
  prune(g, now); prune(b, now);
}
const baseSave = save;
save = function(){ if(storageReady) try { track(); } catch(e){} return baseSave.apply(this, arguments); };
const maxMaps = (a, b) => { const o = {}; [a, b].forEach(m => { if(!isMap(m)) return; Object.keys(m).forEach(p => { if(!isMap(m[p])) return; const t = (o[p] ||= {}); Object.keys(m[p]).forEach(k => { const v = +m[p][k] || 0; if(v > (t[k] || 0)) t[k] = v; }); }); }); return o; };
function applyGone(out, gone, born){
  WATCH.forEach(p => {
    const g = gone[p]; if(!g) return;
    const v = getPath(out, p);
    const dead = (k, e) => g[k] && g[k] >= Math.max(born[p]?.[k] || 0, stampOf(e) || 0);
    if(Array.isArray(v)) setPath(out, p, v.filter(k => !(typeof k === "string" && dead(k))));
    else if(isMap(v)) Object.keys(v).forEach(k => { if(dead(k, v[k])) delete v[k]; });
  });
}
/* 模擬試験：途中のもの（mockCur）と最後の結果（mockLast）は、いちばん新しい出来事にそろえる */
function mergeMock(local, remote, out, bNewer){
  const L = local.mockLast, R = remote.mockLast;
  const lt = L?.t, rt = R?.t;
  out.mockLast = (lt || rt) ? ((rt || 0) > (lt || 0) ? R : L) : (bNewer ? (R ?? L) : (L ?? R));
  const a = local.mockCur, c = remote.mockCur;
  if(a?.started || c?.started){
    const cur = (c?.started || 0) > (a?.started || 0) ? c : a;
    const finished = out.mockLast?.t || 0;
    out.mockCur = cur && (cur.started || 0) > finished ? cur : (cur && !finished && !cur.started ? cur : null);
    if(cur && !cur.started && finished) out.mockCur = null;
  } else out.mockCur = bNewer ? (c ?? null) : (a ?? null);
  if(out.mockLast === undefined) delete out.mockLast;
}
function mergeRecords(local, remote){
  const me = devId();
  local = claimOwn(JSON.parse(JSON.stringify(local)), me);
  const bNewer = (remote.savedAt || 0) > (local.savedAt || 0);
  const out = {};
  new Set([...Object.keys(local), ...Object.keys(remote)]).forEach(k => {
    if(k === "cnt" || k === "gone" || k === "born" || ATOMIC.has(k)) return;
    if(LOCAL_ONLY.includes(k)) out[k] = local[k] !== undefined ? local[k] : remote[k];
    else if(k === "ui") out.ui = {...mergeVal(uiShared(local.ui), uiShared(remote.ui), "ui", bNewer), ...uiLocal(local.ui)};
    else out[k] = mergeVal(local[k], remote[k], k, bNewer);
  });
  mergeCounters(local, remote, out, me);
  mergeMock(local, remote, out, bNewer);
  const gone = maxMaps(local.gone, remote.gone), born = maxMaps(local.born, remote.born);
  applyGone(out, gone, born);
  out.gone = gone; out.born = born;
  out.savedAt = Date.now();
  return normalizeRecord(out, true);
}
window.SYNC_MERGE = mergeRecords;

/* ---------- 合わせる／置き換える を選ぶ ---------- */
function choose(info){
  return new Promise(res => {
    const back = document.createElement("div");
    back.className = "cf-back";
    back.innerHTML = `<div class="cf sync-cf" role="alertdialog" aria-modal="true" aria-label="記録の読み込み">
      <p><b>もう一方の端末の記録を読み込みます</b></p>
      <p class="small">${info}</p>
      <button type="button" class="btn primary" data-m>合わせる（おすすめ）<small>両方の端末で進めた分を、どちらも残します</small></button>
      <button type="button" class="btn" data-r>置き換える<small>この端末の記録を消して、読み込む記録だけにします</small></button>
      <button type="button" class="btn" data-n>やめる</button></div>`;
    const done = v => { back.remove(); res(v); };
    back.querySelector("[data-m]").onclick = () => done("merge");
    back.querySelector("[data-r]").onclick = () => done("replace");
    back.querySelector("[data-n]").onclick = () => done(null);
    back.onclick = e => { if(e.target === back) done(null); };
    document.body.appendChild(back);
    back.querySelector("[data-m]").focus();
  });
}
const fmt = t => { if(!t) return "不明"; const d = new Date(t); return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
const answered = r => Object.keys(r.log || {}).length;
async function importRecord(rec){
  const info = `読み込む記録：答えた問題 ${answered(rec)}問・XP ${rec.xp || 0}（${fmt(rec.savedAt)} 保存）<br>この端末の記録：答えた問題 ${answered(S)}問・XP ${S.xp || 0}`;
  const how = await choose(info);
  if(!how) return false;
  const next = how === "merge" ? mergeRecords(S, rec) : normalizeRecord({...rec, ui:{...uiShared(rec.ui), ...uiLocal(S.ui)}}, true);
  resetLearningSessions();
  S = next; save();
  LP = restoreLessonSession(S.lessonSession);
  toast(how === "merge" ? "記録を合わせました" : "記録を置き換えました");
  render();
  if(how === "merge") setTimeout(() => offerSendBack(), 400);
  return true;
}
/* ファイルやコードで戻すときも、合わせる／置き換える を選べるように */
applyRecord = async d => importRecord(normalizeRecord(d, true));

/* 合わせたあと：元の端末も同じにするには、こちらからもう一度送る */
function offerSendBack(){
  const back = document.createElement("div");
  back.className = "cf-back";
  back.innerHTML = `<div class="cf sync-cf" role="dialog" aria-modal="true" aria-label="もう一方の端末もそろえる">
    <p><b>この端末は最新になりました</b></p>
    <p class="small">もう一方の端末も同じ記録にしたいときは、ここからリンクを送り返して、向こうで開いてください。</p>
    <button type="button" class="btn primary" data-s>リンクを送り返す</button><button type="button" class="btn" data-n>あとで</button></div>`;
  back.querySelector("[data-s]").onclick = () => { back.remove(); go("#sync"); };
  back.querySelector("[data-n]").onclick = () => back.remove();
  document.body.appendChild(back);
}

/* ---------- 引き継ぎリンクで開かれたとき ---------- */
function openSyncHash(){
  const m = location.hash.match(/^#sync=(.+)$/);
  if(!m) return false;
  let code = m[1]; try { code = decodeURIComponent(code); } catch(e){}
  history.replaceState(null, "", location.pathname + location.search + "#home");
  const wait = () => {
    if(typeof storageReady === "undefined" || !storageReady) return setTimeout(wait, 150);
    unpack(code).then(importRecord).catch(() => toast("リンクが途中で切れているか、壊れています。もう一度送ってください。"));
  };
  wait();
  return true;
}
openSyncHash();
/* アプリを開いたままリンクを開いたとき（同じページでURLの # だけ変わる）にも読み込む */
window.addEventListener("hashchange", e => { if(openSyncHash()){ e.stopImmediatePropagation(); if(typeof render === "function") render(); } }, true);

/* ---------- QRコード（短いときだけ） ---------- */
const QR_MAX = 2300;
function loadQR(){
  if(typeof qrcode === "function") return Promise.resolve();
  return new Promise((ok, ng) => { const s = document.createElement("script"); s.src = "qrcode.js"; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
}
async function qrSVG(text){
  await loadQR();
  const q = qrcode(0, "L"); q.addData(text, "Byte"); q.make();
  return q.createSvgTag({cellSize:4, margin:4, scalable:true});
}

/* ---------- 画面 #sync ---------- */
const linkFor = code => location.origin + location.pathname + "#sync=" + code;
ROUTES.sync = function(){
  const app = document.getElementById("app");
  app.innerHTML = (typeof pageHead === "function" ? pageHead("パソコンとスマホで記録をそろえる", "アカウントは使いません。記録を「引き継ぎリンク」にして、もう一方の端末で開くだけです。", "happy") : "<h2>記録をそろえる</h2>") + `
  <section class="panel sync-steps"><h2>やり方（2ステップ）</h2>
    <ol>
      <li><b>今、記録が進んでいる端末で</b>「引き継ぎリンクを作る」を押す</li>
      <li>リンクを<b>自分あて</b>にメールやメモで送り、<b>もう一方の端末で開く</b> →「合わせる」を選ぶ</li>
    </ol>
    <p class="small muted">「合わせる」なら、両方の端末で進めた分がどちらも残ります。パソコンの画面にQRコードが出たときは、スマホのカメラで読み取るだけでOKです。</p>
  </section>
  <section class="panel"><h2>① 引き継ぎリンクを作る</h2>
    <button type="button" class="btn primary wide" id="syMake">引き継ぎリンクを作る</button>
    <div id="syOut" class="sync-out" hidden></div>
  </section>
  <section class="panel"><h2>② リンクやコードを受け取った側</h2>
    <p class="small">ふつうはリンクを開くだけで読み込みが始まります。うまく開けないときは、リンク（またはコード）をここに貼り付けてください。</p>
    <textarea id="syIn" class="search" rows="3" placeholder="引き継ぎリンク、またはコードを貼り付け" aria-label="引き継ぎリンクまたはコード"></textarea>
    <button type="button" class="btn wide" id="syRead">貼り付けた記録を読み込む</button>
  </section>
  <section class="panel"><h2>うまくいかないとき</h2>
    <ul class="small" style="margin:0;padding-left:1.2em;line-height:1.8">
      <li>リンクが長すぎて送れないとき（LINEは約5,000文字まで）：メールで送るか、下の「ファイルで送る」を使ってください</li>
      <li>リンクは開いた時点の記録です。新しく勉強したら、もう一度作り直してください</li>
      <li>リンクには学習の記録だけが入ります。名前やメールアドレスなどは入りません。ただし他の人に送ると、その人も読み込めるので、自分あてにだけ送ってください</li>
    </ul>
    <button type="button" class="btn wide" id="syFile">ファイルで送る（バックアップを保存）</button>
  </section>`;
  const out = app.querySelector("#syOut");
  app.querySelector("#syMake").onclick = async () => {
    save();
    const code = await pack(), url = linkFor(code), len = url.length;
    out.hidden = false;
    out.innerHTML = `<p class="small">リンクができました（${len.toLocaleString()}文字）。${len > 4800 ? "<b>長いので、LINEでは送れないことがあります。メールで送るのがおすすめです。</b>" : ""}</p>
      <div class="row wrap sync-btns">${navigator.share ? `<button type="button" class="btn primary" data-share>送る（共有）</button>` : ""}<button type="button" class="btn" data-copy>リンクをコピー</button><a class="btn" href="mailto:?subject=${encodeURIComponent("科目Aの引き継ぎリンク")}&body=${encodeURIComponent(url)}" data-mail>メールで送る</a></div>
      <div class="sync-qr" aria-live="polite"></div>
      <textarea class="search" rows="2" readonly aria-label="引き継ぎリンク">${url}</textarea>`;
    const sh = out.querySelector("[data-share]");
    if(sh) sh.onclick = () => navigator.share({title:"科目Aの引き継ぎリンク", text:"もう一方の端末でこのリンクを開いてください", url}).catch(() => {});
    out.querySelector("[data-copy]").onclick = () => {
      const ta = out.querySelector("textarea");
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("リンクをコピーしました")).catch(() => { ta.select(); toast("下の欄を長押ししてコピーしてください"); });
    };
    if(len > 1800) out.querySelector("[data-mail]").remove();   /* メールアプリによっては長いと切れる */
    const qrBox = out.querySelector(".sync-qr");
    if(len <= QR_MAX){
      try{ qrBox.innerHTML = `<p class="small"><b>スマホのカメラで読み取れます</b></p>${await qrSVG(url)}`; }catch(e){ qrBox.innerHTML = ""; }
    }else qrBox.innerHTML = `<p class="small muted">記録が多いので、QRコードには入りません。リンクを送ってください。</p>`;
  };
  app.querySelector("#syRead").onclick = () => {
    const t = app.querySelector("#syIn").value.trim();
    const mm = t.match(/#sync=([^\s]+)/);
    unpack(mm ? decodeURIComponent(mm[1]) : t).then(importRecord).catch(() => toast("読み込めませんでした。リンクやコードを全部貼り付けてください。"));
  };
  app.querySelector("#syFile").onclick = () => { go("#home"); setTimeout(() => { const b = document.getElementById("bkSave"); if(b){ b.scrollIntoView({block:"center"}); b.click(); } }, 300); };
};

/* ---------- 入口：設定の「記録の保存」とメニュー ---------- */
const baseHome = ROUTES.home;
ROUTES.home = function(){
  baseHome.apply(this, arguments);
  const bk = document.querySelector(".bkbtns");
  if(bk && !document.querySelector(".sync-entry")){
    const d = document.createElement("div");
    d.className = "sync-entry";
    d.innerHTML = `<button type="button" class="btn primary wide">パソコンとスマホで記録をそろえる</button><p class="small muted">引き継ぎリンクやQRコードで、別の端末・別のブラウザに記録を移したり合わせたりできます。</p>`;
    d.querySelector("button").onclick = () => go("#sync");
    bk.before(d);
  }
  const box = document.getElementById("settingsBox");
  if(box && !box.querySelector(".sync-set")){
    const r = document.createElement("div");
    r.className = "sync-set sub-sec";
    r.innerHTML = `<b>別の端末でも続ける</b><p class="small muted" style="margin:2px 0 6px">パソコンとスマホ、別のブラウザで記録をそろえられます（アカウント不要）。</p><button type="button" class="btn wide">パソコンとスマホで記録をそろえる</button>`;
    r.querySelector("button").onclick = () => go("#sync");
    box.appendChild(r);
  }
};
})();
