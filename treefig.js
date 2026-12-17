/* 2分木のテキスト表現
   ・問題文に「節1の左の子は節2」のような説明があれば、その下に木の図を描く（答えは書かない）
   ・公式ずかん／計算の総まとめに「2分木のテキスト表現」を追加（数字が毎回変わる練習つき） */
(() => {
const plain = h => String(h ?? "").replace(/<[^>]+>/g, "");

/* ---------- 説明文から木を作って図にする ---------- */
function parseDesc(t){
  const kids = {}; let n = 0;
  const re = /(?:節(\d+)の)?(左|右)の子は節(\d+)/g; let m, cur = null;
  while((m = re.exec(t))){ if(m[1]) cur = m[1]; if(!cur) continue; (kids[cur] ||= {})[m[2] === "左" ? "L" : "R"] = m[3]; n++; }
  if(n < 2) return null;
  const childs = new Set(Object.values(kids).flatMap(k => [k.L, k.R]).filter(Boolean));
  const root = Object.keys(kids).find(k => !childs.has(k));
  return root ? {kids, root} : null;
}
function svgTree(T){
  const pos = {}; let col = 0, maxD = 0;
  const walk = (id, d) => { if(!id) return; const k = T.kids[id] || {}; walk(k.L, d + 1); pos[id] = {x:col++, d}; maxD = Math.max(maxD, d); walk(k.R, d + 1); };
  walk(T.root, 0);
  const W = 44, H = 52, w = Math.max(col * W, 120), h = (maxD + 1) * H;
  const X = id => pos[id].x * W + W / 2, Y = id => pos[id].d * H + 24;
  let lines = "", nodes = "";
  Object.keys(pos).forEach(id => {
    const k = T.kids[id] || {};
    ["L", "R"].forEach(s => { if(k[s] && pos[k[s]]) lines += `<line x1="${X(id)}" y1="${Y(id)}" x2="${X(k[s])}" y2="${Y(k[s])}" stroke="currentColor" stroke-width="1.6"/>`; });
    nodes += `<circle cx="${X(id)}" cy="${Y(id)}" r="15" fill="var(--card)" stroke="var(--accent)" stroke-width="2"/><text x="${X(id)}" y="${Y(id) + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${id}</text>`;
  });
  return `<figure class="tree-fig" data-noyomi><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="問題の2分木の図">${lines}${nodes}</svg><figcaption>問題文の説明を図にしたもの</figcaption></figure>`;
}
window.TREE_FIG = t => { const T = parseDesc(plain(t)); return T ? svgTree(T) : ""; };
if(typeof quiz === "function"){
  const base = quiz;
  quiz = function(qHTML, ...rest){
    const box = base(qHTML, ...rest);
    try{ const f = window.TREE_FIG(qHTML); const q = box.querySelector(".q"); if(f && q) q.insertAdjacentHTML("afterend", f); }catch(e){}
    return box;
  };
}

/* ---------- 公式ずかん＋数字が変わる練習 ---------- */
if(typeof FORMULAS_REF !== "undefined" && !FORMULAS_REF.some(f => f.id === "treetext")){
  FORMULAS_REF.push({id:"treetext", cat:"basic", lv:"make", name:"2分木のテキスト表現とたどり方",
    expr:"(左の部分木, 節, 右の部分木)　／　前順：節→左→右　中間順：左→節→右　後順：左→右→節",
    when:"「2分木を入力するためのテキスト表現」「この木を前順・中間順・後順でたどると」「根・葉・親はどれか」。",
    why:"(左, 節, 右) の形で書くと、数字を左から読むだけで中間順になる。一番外側のかっこの真ん中が根。かっこに入っていない番号が葉。",
    ex:{q:"((4,2,5),1,(-,3,6)) を後順でたどると？", steps:["左の部分木 (4,2,5) → 4,5,2","右の部分木 (-,3,6) → 6,3","最後に根の1"], a:"4,5,2,6,3,1"},
    trap:"子が片方だけのとき「-」を書き忘れる。前順と後順を逆にする（根が最初か最後か）。", kw:["テキスト表現","前順","中間順","後順","行きがけ","通りがけ","帰りがけ"]});
}
if(typeof FORMULA_GEN !== "undefined" && !FORMULA_GEN.treetext){
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  FORMULA_GEN.treetext = () => {
    /* 5〜7個の節のランダムな2分木を作る */
    const N = ri(5, 7), kids = {1:{}}; let next = 2;
    while(next <= N){ const ids = Object.keys(kids); const p = pick(ids), s = pick(["L", "R"]); if(!kids[p][s]){ kids[p][s] = String(next); kids[next] = {}; next++; } }
    const txt = id => { const k = kids[id]; if(!k.L && !k.R) return id; return `(${k.L ? txt(k.L) : "-"},${id},${k.R ? txt(k.R) : "-"})`; };
    const pre = id => id ? [id, ...pre(kids[id].L), ...pre(kids[id].R)] : [];
    const ino = id => id ? [...ino(kids[id].L), id, ...ino(kids[id].R)] : [];
    const post = id => id ? [...post(kids[id].L), ...post(kids[id].R), id] : [];
    const T = txt("1"), P = pre("1").join(","), I = ino("1").join(","), O = post("1").join(","), Rv = [...P.split(",")].reverse().join(",");
    const kind = pick(["pre", "in", "post"]);
    const name = {pre:"前順（節 → 左 → 右）", in:"中間順（左 → 節 → 右）", post:"後順（左 → 右 → 節）"}[kind];
    const ans = {pre:P, in:I, post:O}[kind];
    const ws = [...new Set([P, I, O, Rv, I.split(",").reverse().join(",")].filter(x => x !== ans))].slice(0, 3);
    let guard = 0;
    while(ws.length < 3 && guard++ < 100){ const a = ans.split(","); const i = ri(0, a.length - 2); [a[i], a[i + 1]] = [a[i + 1], a[i]]; const c = a.join(","); if(c !== ans && !ws.includes(c)) ws.push(c); }
    const steps = kind === "in" ? ["(左, 節, 右) の順に書いてあるので、数字を左から読むだけ", `→ ${I}`]
      : kind === "pre" ? ["各かっこの真ん中（節）を、その左右より先に書く", "根1から始める", `→ ${P}`]
      : ["各かっこの真ん中（節）を、その左右より後に書く", "根1が最後になる", `→ ${O}`];
    return {q:`テキスト表現 ${T} の2分木を${name}でたどった順は？（子をもたない節は番号だけ、子がない側は「-」）`, ans, wrongs:ws, steps};
  };
}
})();
