/* 自動で作った問題の仕上げ：見た目だけで答えが分かってしまう選択肢を直す
   ・正式名称：英語でない誤答（「論理積」など）は、ほかの正式名称に差し替える
   ・正解だけが目立って長い（1.5倍以上）とき：同じ種類の問題の答えから、長さの近いものを誤答に選び直す
   ・正解にだけ（　）の別名が付いて長いとき：全部の選択肢から（　）を外してそろえる
   問題のID（記録の鍵）は「問題文＋正解」から作られているので、誤答を変えても記録には影響しない。 */
(() => {
if(typeof QBANK === "undefined") return;
const core = s => String(s).replace(/（[^）]*）/g, "").trim();
const len = s => String(s).length;
const kindOf = q => q.diff ? "diff" : (q.kind || "bank");
const isLong = q => { const L = q.opts.map(len), a = L[q.a], mx = Math.max(...L.filter((_, j) => j !== q.a)); return a >= 12 && a > mx * 1.5; };
const ascii = s => /^[\x20-\x7E]+$/.test(s);
const termOf = q => (String(q.q).match(/「([^」]+)」/) || [])[1] || "";

/* 種類ごとの「答え」の集まり（誤答の候補）と、それを誤答にしたときの説明 */
const POOL = {};
const gen = QBANK.filter(q => !String(q.id || "").startsWith("b:") && q.opts && q.opts.length === 4);
gen.forEach(q => {
  const k = kindOf(q); if(!["abbr","full","scene","point"].includes(k)) return;
  const P = POOL[k] ||= new Map();
  const ans = q.opts[q.a];
  if(!P.has(ans)) P.set(ans, {text:ans, sec:q.sec, why:k === "full" ? `${termOf(q)} の正式名称。` : k === "abbr" ? `「${termOf(q)}」の意味。` : (q.exp || "").split("覚え方")[0].trim()});
});
/* 誤答として使ったときの説明は、ほかの問題にすでにあればそれを使う */
gen.forEach(q => { const P = POOL[kindOf(q)]; if(!P || !q.why) return; q.opts.forEach(o => { if(o !== q.opts[q.a] && q.why[o] && P.has(o)) P.get(o).why = q.why[o]; }); });

function repick(q, k, filter){
  const P = POOL[k]; if(!P) return false;
  const ans = q.opts[q.a], aL = len(ans);
  const cand = [...P.values()].filter(c => c.text !== ans && !q.opts.includes(c.text) && !String(q.q).includes(core(c.text)) && (!filter || filter(c)))
    .map(c => ({c, d:Math.abs(len(c.text) - aL) + (c.sec === q.sec ? 0 : 3)})).sort((x, y) => x.d - y.d).slice(0, 12);
  if(cand.length < 3) return false;
  /* 近いものの中から、問題ごとに決まった並びで3つ選ぶ（毎回同じ問題になるように） */
  let h = 0; for(const ch of String(q.q)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const pick = []; for(let i = 0; pick.length < 3 && i < cand.length * 3; i++){ const c = cand[(Math.abs(h) + i * 7) % cand.length].c; if(!pick.includes(c)) pick.push(c); }
  if(pick.length < 3) return false;
  const why = {[ans]:q.why?.[ans] || ""};
  let w = 0;
  q.opts = q.opts.map((o, j) => j === q.a ? o : pick[w++].text);
  q.opts.forEach((o, j) => { if(j !== q.a) why[o] = (pick.find(c => c.text === o) || {}).why || ""; });
  q.why = why;
  return true;
}
let fixed = 0;
/* 正式名称の問題で、答えが英語の略語の展開になっていないもの（「AND は何の略？ → 論理積」など）は出さない。
   「Plan・Do・Check・Act」のような答えは、ほかと同じく「, 」区切りの英語にそろえる */
for(let i = QBANK.length - 1; i >= 0; i--){
  const q = QBANK[i]; if(q.kind !== "full" || String(q.id || "").startsWith("b:")) continue;
  const ans = q.opts[q.a];
  if(/・/.test(ans) && ascii(ans.replace(/・/g, ", "))){
    const fix = o => o.replace(/・/g, ", ");
    if(q.why){ const w = {}; Object.entries(q.why).forEach(([o, t]) => w[fix(o)] = t); q.why = w; }
    q.opts = q.opts.map(fix); if(q.exp) q.exp = fix(q.exp);
  } else if(!ascii(ans)){ QBANK.splice(i, 1); fixed++; }
}
const gen2 = QBANK.filter(q => !String(q.id || "").startsWith("b:") && q.opts && q.opts.length === 4);
gen.length = 0; gen.push(...gen2);
gen.forEach(q => {
  const k = kindOf(q);
  if(k === "full" && q.opts.some((o, j) => j !== q.a && !ascii(o))){ if(repick(q, "full", c => ascii(c.text))) fixed++; return; }
  if(!isLong(q)) return;
  if(["abbr","full","scene","point"].includes(k)){ if(repick(q, k, k === "full" ? c => ascii(c.text) : null)) fixed++; return; }
  /* 区別・分類・仲間はずれ・意味：正解の（別名）だけが長い → 全部から（　）を外す */
  if(/（[^）]*）/.test(q.opts[q.a])){
    const map = {}; q.opts.forEach(o => map[o] = core(o));
    if(new Set(Object.values(map)).size === 4 && Object.values(map).every(Boolean)){
      if(q.why){ const w = {}; Object.entries(q.why).forEach(([o, t]) => w[map[o] ?? o] = t); q.why = w; }
      q.opts = q.opts.map(o => map[o]); fixed++;
    }
  }
});
/* 用語名を隠しすぎて文が読めなくなった問題（〇〇 〇〇 のように続く、5か所以上）は出さない */
for(let i = QBANK.length - 1; i >= 0; i--){
  const q = QBANK[i]; if(String(q.id || "").startsWith("b:")) continue;
  const body = String(q.q).replace(/^【[^】]*】/, ""), n = (body.match(/〇〇/g) || []).length;
  if(/〇〇[\s　・]*〇〇/.test(body) || n >= 5){ QBANK.splice(i, 1); fixed++; }
}
window.QPOLISH_FIXED = fixed;
})();
