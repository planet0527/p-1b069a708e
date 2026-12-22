/* はじめての人向けの読みやすさ
   ① 難しい漢字の読み方（ふりがな）：問題・選択肢・解説などで、IT用語の難しい漢字に、小さく（よみ）を付ける。
      各ブロックで最初に出たときだけ付けるので、うるさくならない。設定でオフにできる。
      読みは CSS の ::after で出すので、文字そのもの（コピーや答え合わせ）は変わらない。
   ② 答えたあとの並び順：解説 → くわしい解説 → 用語 の後に「なぜ間違えた？」が来るようにする（読む順に並べる）。 */
(() => {
const Y = {
 "脆弱性":"ぜいじゃくせい","冗長":"じょうちょう","冗長化":"じょうちょうか","稼働率":"かどうりつ","稼働":"かどう","排他":"はいた","排他制御":"はいたせいぎょ",
 "復号":"ふくごう","輻輳":"ふくそう","閾値":"しきいち","冪等":"べきとう","遡及":"そきゅう","瑕疵":"かし","稟議":"りんぎ","貸借対照表":"たいしゃくたいしょうひょう",
 "損益分岐点":"そんえきぶんきてん","減価償却":"げんかしょうきゃく","償却":"しょうきゃく","凝集度":"ぎょうしゅうど","汎化":"はんか","汎用":"はんよう","集約":"しゅうやく",
 "要件":"ようけん","非機能要件":"ひきのうようけん","網羅":"もうら","改ざん":"かいざん","改竄":"かいざん","否認防止":"ひにんぼうし","真正性":"しんせいせい","責任追跡性":"せきにんついせきせい",
 "可用性":"かようせい","完全性":"かんぜんせい","機密性":"きみつせい","漏えい":"ろうえい","漏洩":"ろうえい","詐称":"さしょう","盗聴":"とうちょう","傍受":"ぼうじゅ","踏み台":"ふみだい",
 "標的型":"ひょうてきがた","水飲み場型":"みずのみばがた","偽装請負":"ぎそううけおい","請負":"うけおい","準委任":"じゅんいにん","指揮命令":"しきめいれい",
 "職務分掌":"しょくむぶんしょう","分掌":"ぶんしょう","内部統制":"ないぶとうせい","被監査":"ひかんさ","勧告":"かんこく","是正":"ぜせい","逸脱":"いつだつ",
 "意匠権":"いしょうけん","商標権":"しょうひょうけん","実用新案":"じつようしんあん","著作者人格権":"ちょさくしゃじんかくけん","頒布":"はんぷ","翻案":"ほんあん",
 "揮発性":"きはつせい","不揮発性":"ふきはつせい","主記憶":"しゅきおく","補助記憶":"ほじょきおく","仮想記憶":"かそうきおく","割込み":"わりこみ","割り込み":"わりこみ",
"演算装置":"えんざんそうち","制御装置":"せいぎょそうち","命令語":"めいれいご","実効":"じっこう","実効アクセス時間":"じっこうあくせすじかん",
 "標本化":"ひょうほんか","量子化":"りょうしか","符号化":"ふごうか","補数":"ほすう","桁落ち":"けたおち","情報落ち":"じょうほうおち","丸め誤差":"まるめごさ",
 "基数":"きすう","論理積":"ろんりせき","論理和":"ろんりわ","排他的論理和":"はいたてきろんりわ","真理値":"しんりち","命題":"めいだい",
 "順列":"じゅんれつ","組合せ":"くみあわせ","期待値":"きたいち","標準偏差":"ひょうじゅんへんさ","偏差":"へんさ","最頻値":"さいひんち","中央値":"ちゅうおうち",
"疑似相関":"ぎじそうかん","擬似相関":"ぎじそうかん","有意水準":"ゆういすいじゅん","帰無仮説":"きむかせつ","棄却":"ききゃく","尺度":"しゃくど",
 "線形探索":"せんけいたんさく","二分探索":"にぶんたんさく","2分探索":"にぶんたんさく","再帰":"さいき","走査":"そうさ",
 "射影":"しゃえい","正規化":"せいきか","推移的関数従属":"すいいてきかんすうじゅうぞく","部分関数従属":"ぶぶんかんすうじゅうぞく","従属":"じゅうぞく",
 "参照制約":"さんしょうせいやく","一意性制約":"いちいせいせいやく","一意":"いちい","副問合せ":"ふくといあわせ","問合せ":"といあわせ","多重度":"たじゅうど",
 "原子性":"げんしせい","一貫性":"いっかんせい","独立性":"どくりつせい","耐久性":"たいきゅうせい","縮退":"しゅくたい",
 "待ち行列":"まちぎょうれつ","伝送効率":"でんそうこうりつ",
"同報":"どうほう","多重化":"たじゅうか","帯域":"たいいき",
 "共通鍵":"きょうつうかぎ","公開鍵":"こうかいかぎ","秘密鍵":"ひみつかぎ","電子署名":"でんししょめい","失効":"しっこう","認証局":"にんしょうきょく",
 "生体認証":"せいたいにんしょう","虹彩":"こうさい","静脈":"じょうみゃく","多要素認証":"たようそにんしょう","検疫":"けんえき","隔離":"かくり","痕跡":"こんせき",
"受容":"じゅよう","残留リスク":"ざんりゅうりすく","脅威":"きょうい",
"進捗":"しんちょく","楽観値":"らっかんち","悲観値":"ひかんち","最可能値":"さいかのうち","最早開始日":"さいそうかいしび",
 "出来高":"できだか","類推":"るいすい","利害関係者":"りがいかんけいしゃ",
"限界利益":"げんかいりえき","粗利":"あらり","流動資産":"りゅうどうしさん","流動負債":"りゅうどうふさい","当座資産":"とうざしさん",
 "純資産":"じゅんしさん","負債":"ふさい","損益計算書":"そんえきけいさんしょ","販売費及び一般管理費":"はんばいひおよびいっぱんかんりひ","売上原価":"うりあげげんか",
 "定額法":"ていがくほう","先入先出法":"さきいれさきだしほう","発注点":"はっちゅうてん","寡占":"かせん",
 "希少性":"きしょうせい","代替品":"だいたいひん","施策":"しさく","趨勢":"すうせい",
 "遵守":"じゅんしゅ","順守":"じゅんしゅ","匿名":"とくめい","要配慮個人情報":"ようはいりょこじんじょうほう","秘密保持":"ひみつほじ","公益通報":"こうえきつうほう",
 "景品表示法":"けいひんひょうじほう","下請法":"したうけほう","製造物責任":"せいぞうぶつせきにん","瑕疵担保":"かしたんぽ","契約不適合":"けいやくふてきごう",
 "凡例":"はんれい","保守性":"ほしゅせい","移植性":"いしょくせい",
 "結合度":"けつごうど","継承":"けいしょう","多態性":"たたいせい","隠蔽":"いんぺい","情報隠蔽":"じょうほういんぺい","委譲":"いじょう","汎用機":"はんようき",
 "遷移":"せんい","状態遷移":"じょうたいせんい","粒度":"りゅうど","昇順":"しょうじゅん","降順":"こうじゅん","網羅性":"もうらせい",
 "疎結合":"そけつごう","密結合":"みつけつごう","逐次":"ちくじ","閉塞":"へいそく","断片化":"だんぺんか",
 "常駐":"じょうちゅう","帰還":"きかん","半導体":"はんどうたい","集積回路":"しゅうせきかいろ",
 "解像度":"かいぞうど","画素":"がそ","階調":"かいちょう","可逆":"かぎゃく","非可逆":"ひかぎゃく","伸張":"しんちょう",
 "企図":"きと","惹起":"じゃっき","毀損":"きそん","棄損":"きそん","踏襲":"とうしゅう","齟齬":"そご","乖離":"かいり","逼迫":"ひっぱく","枯渇":"こかつ"
};
const KEYS = Object.keys(Y).sort((a, b) => b.length - a.length);
const escR = k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/* 英語の略語（CPU、LAN など）にも読みを付ける（acrwords.js の読み方）。英字の途中では付けない */
const ACRS = (() => { try{ const g = typeof GLOSS !== "undefined" ? Object.keys(GLOSS) : []; return [...new Set(g)].filter(k => /^[A-Za-z][A-Za-z0-9&\-]*$/.test(k) && (k.match(/[A-Z]/g) || []).length >= 2 && !Y[k]); }catch(e){ return []; } })().sort((a, b) => b.length - a.length);
const RE = new RegExp(KEYS.map(escR).join("|") + (ACRS.length && window.ACR_SAY ? "|(?<![A-Za-z0-9])(?:" + ACRS.map(escR).join("|") + ")(?![A-Za-z0-9])" : ""), "g");
const readOf = w => Y[w] || (window.ACR_SAY ? window.ACR_SAY(w) : "");
window.YOMI_Y = Y;
const on = () => !((typeof S !== "undefined" && S.ui && S.ui.noYomi));
const SKIP = "script,style,textarea,input,select,code,pre,svg,.yomi,.num,.tj-fig,.ht-logo";
const BLOCK = ".q,.opt,.fb,.qm,.ex-box,.ex-point,.tj-dlg,.panel,.card,.lesson,.block,section,dialog,li";

function annotate(root){
  if(!on() || !root || root.nodeType !== 1) return;
  const seen = new WeakMap();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => {
    if(!n.nodeValue || !/[一-鿿]|[A-Z][A-Za-z]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    const p = n.parentElement; if(!p || p.closest(SKIP) || p.closest("[data-noyomi]")) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  }});
  const nodes = []; let n; while((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(t => {
    const blk = t.parentElement.closest(BLOCK) || root;
    let used = seen.get(blk); if(!used){ used = blk.__yomiUsed || new Set(); blk.__yomiUsed = used; seen.set(blk, used); }
    const s = t.nodeValue; RE.lastIndex = 0;
    let m, last = 0, frag = null;
    while((m = RE.exec(s))){
      const w = m[0];
      if(used.has(w)) continue;
      used.add(w);
      frag ||= document.createDocumentFragment();
      if(m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const sp = document.createElement("span");
      sp.className = "yomi"; sp.dataset.r = readOf(w); if(!sp.dataset.r){ frag.appendChild(document.createTextNode(w)); last = m.index + w.length; continue; } sp.textContent = w;
      frag.appendChild(sp);
      last = m.index + w.length;
    }
    if(frag){ if(last < s.length) frag.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(frag, t); }
  });
}
window.YOMI_ANNOTATE = annotate;

/* 答えたあとの並び順：「なぜ間違えた？」を最後へ */
function reorder(root){
  root.querySelectorAll(".alt-box:not([data-moved])").forEach(a => {
    const qm = a.parentElement && [...a.parentElement.children].find(x => x.classList.contains("qm"));
    if(!qm) return;
    a.dataset.moved = "1";
    if(a.compareDocumentPosition(qm) & Node.DOCUMENT_POSITION_FOLLOWING) qm.after(a);
  });
  root.querySelectorAll(".ex-why:not([data-moved])").forEach(w => {
    const p = w.parentElement; if(!p) return;
    if(!p.querySelector(".qm, .tj-row, .ipg-after")) return;   /* まだ解説が出そろっていない */
    w.dataset.moved = "1";
    p.appendChild(w);
  });
}

const queue = new Set(); let pending = false;
const run = () => {
  pending = false;
  try{ reorder(document); }catch(e){}
  queue.forEach(el => { try{ if(el.isConnected && (el.closest("#app") || el.closest("dialog"))) annotate(el); }catch(e){} });
  queue.clear();
};
new MutationObserver(muts => {
  muts.forEach(m => m.addedNodes.forEach(x => {
    const el = x.nodeType === 1 ? x : x.parentElement;
    if(!el || el.classList?.contains("yomi") || el.closest?.(".yomi,.clock,#clock,.num")) return;
    queue.add(el);
  }));
  if(queue.size && !pending){ pending = true; requestAnimationFrame(run); }
}).observe(document.body, {childList:true, subtree:true});
setTimeout(() => { const app = document.getElementById("app"); if(app) annotate(app); }, 0);

/* 設定：ふりがなのオン・オフ */
if(typeof ROUTES !== "undefined" && ROUTES.home){
  const base = ROUTES.home;
  ROUTES.home = function(){
    base.apply(this, arguments);
    const box = document.getElementById("settingsBox");
    if(!box || box.querySelector(".yomi-set")) return;
    const r = document.createElement("div");
    r.className = "yomi-set sub-sec"; r.dataset.noyomi = "1";
    r.innerHTML = `<label class="row between"><span><b>難しい漢字によみがなを付ける</b><br><small class="muted">例：脆弱性（ぜいじゃくせい）。各まとまりの最初の1回だけ付きます。</small></span><input type="checkbox" ${on() ? "checked" : ""}></label>`;
    r.querySelector("input").onchange = e => { (S.ui ||= {}).noYomi = e.target.checked ? 0 : 1; save(); location.reload(); };
    box.appendChild(r);
  };
}
})();
