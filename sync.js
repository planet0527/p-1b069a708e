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
const LOCAL_ONLY = ["ui", "lessonSession", "timer"];   /* 端末ごとに違ってよいもの */

/* ---------- 圧縮して文字列に ---------- */
const b64u = bytes => { let s = ""; const n = bytes.length; for(let i = 0; i < n; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = t => { const s = atob(t.replace(/-/g, "+").replace(/_/g, "/")); const b = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
async function pipe(bytes, stream){ const out = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await out.arrayBuffer()); }
const canZip = typeof CompressionStream === "function" && typeof DecompressionStream === "function";
function payload(){ const d = {...S}; LOCAL_ONLY.forEach(k => delete d[k]); return d; }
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
const NEWER_NUM = new Set(["last", "lv", "box", "start", "streak"]);   /* 回数ではなく「状態」を表す数 */
function mergeVal(a, b, key, bNewer){
  if(a === undefined) return b;
  if(b === undefined) return a;
  if(isMap(a) && isMap(b)){
    const out = {};
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { out[k] = mergeVal(a[k], b[k], k, bNewer); });
    return out;
  }
  if(Array.isArray(a) && Array.isArray(b)){
    const seen = new Set(a.map(x => JSON.stringify(x))), out = a.slice();
    b.forEach(x => { const s = JSON.stringify(x); if(!seen.has(s)){ seen.add(s); out.push(x); } });
    return out;
  }
  if(typeof a === "number" && typeof b === "number") return NEWER_NUM.has(key) ? (bNewer ? b : a) : Math.max(a, b);
  if(typeof a === "boolean" && typeof b === "boolean") return a || b;
  return bNewer ? b : a;
}
function mergeRecords(local, remote){
  const bNewer = (remote.savedAt || 0) > (local.savedAt || 0);
  const out = {};
  new Set([...Object.keys(local), ...Object.keys(remote)]).forEach(k => {
    if(LOCAL_ONLY.includes(k)) out[k] = isMap(local[k]) && isMap(remote[k]) ? {...remote[k], ...local[k]} : (local[k] !== undefined ? local[k] : remote[k]);
    else out[k] = mergeVal(local[k], remote[k], k, bNewer);
  });
  /* 復習ボックスで「もう覚えた」状態のカードが、もう一方では復習待ちになっていたら、新しいほうに合わせる（上の bNewer で処理済み） */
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
  const next = how === "merge" ? mergeRecords(S, rec) : normalizeRecord({...rec, ui:S.ui}, true);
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
const m = location.hash.match(/^#sync=(.+)$/);
if(m){
  const code = decodeURIComponent(m[1]);
  history.replaceState(null, "", location.pathname + location.search + "#home");
  const wait = () => {
    if(typeof storageReady === "undefined" || !storageReady) return setTimeout(wait, 150);
    unpack(code).then(importRecord).catch(() => toast("リンクが途中で切れているか、壊れています。もう一度送ってください。"));
  };
  wait();
}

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
