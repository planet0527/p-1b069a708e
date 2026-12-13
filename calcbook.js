/* 計算・読み取り 総まとめ
   表や図から読み取る問題と、計算して答える問題を、ぜんぶ1か所にまとめる。
   1つの項目ごとに ①公式・考え方 → ②例題（解き方を1行ずつ） → ③自分で解く（数字が毎回変わる4択）。
   ・計算の項目は「公式ずかん」（FORMULAS_REF・FORMULA_GEN）をそのまま使う
   ・表や図を読む項目（CB_TABLE）はここで作る。例題は毎回同じ数字（シード固定）、練習は毎回変わる。
   記録は S.ui.cb[id] = {n:解いた数, ok:正解数, st:連続正解, clr:クリア済み} に保存する。 */
(() => {
/* ---------- 乱数（例題はシード固定） ---------- */
const seeded = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const tools = rnd => {
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuf = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  return {ri, pick, shuf, rnd};
};
const r = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const n = x => typeof x === "number" ? (Number.isInteger(x) ? x.toLocaleString("ja-JP") : String(r(x))) : String(x);

/* ---------- 表や図から読み取る問題 ---------- */
const CB_TABLE = [
/* ===== 基礎理論 ===== */
{id:"truth", cat:"basic", name:"真理値表から論理演算を当てる", fig:"表",
 expr:"出力が1になる行だけを見る／両方1のときだけ1 → AND　どちらか1なら1 → OR／違うときだけ1 → XOR　ANDの逆 → NAND　ORの逆 → NOR",
 why:"論理回路の問題は、入力のすべての組合せ（2入力なら4行）を表にして考える。出力が1の行に注目すると速い。",
 trap:"NAND と NOR を逆に覚える。NAND は「ANDの結果を反転」なので、両方1のときだけ0になる。",
 gen({pick}){
  const OPS = {"AND（論理積）":(a,b)=>a&b, "OR（論理和）":(a,b)=>a|b, "XOR（排他的論理和）":(a,b)=>a^b, "NAND（否定論理積）":(a,b)=>1-(a&b), "NOR（否定論理和）":(a,b)=>1-(a|b)};
  const name = pick(Object.keys(OPS)), f = OPS[name];
  const rows = [[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => [a, b, f(a,b)]);
  const ones = rows.filter(x => x[2]).map(x => `A=${x[0]}, B=${x[1]}`);
  return {q:"入力A・Bと出力Xの関係が、次の真理値表のようになる論理演算はどれか。", table:{head:["A","B","X"], rows},
   ans:name, wrongs:Object.keys(OPS).filter(k => k !== name),
   steps:[`Xが1になる行：${ones.join("、")}`, ones.length === 1 ? (rows[3][2] ? "両方が1のときだけ1 → AND" : "両方が0のときだけ1 → NOR（ORの反転）") : ones.length === 3 ? (rows[0][2] ? "両方が1のときだけ0 → NAND（ANDの反転）" : "どちらかが1なら1 → OR") : "AとBが違うときだけ1 → XOR"]};
 }},
{id:"stt", cat:"basic", name:"状態遷移表をたどる", fig:"表",
 expr:"今の状態（行）と入力（列）が交わるマスが、次の状態／入力を1つずつ順にたどる",
 why:"自動販売機や改札のように「今の状態」と「入力」で次が決まる仕組みを表にしたもの。1文字ずつ順番にたどれば必ず解ける。",
 trap:"行と列を取り違える。表の見出し（どちらが状態か入力か）を最初に確認する。",
 gen({ri, pick}){
  const S = ["S0","S1","S2","S3"], I = ["a","b"];
  const T = {}; S.forEach(s => T[s] = {a:pick(S), b:pick(S)});
  const seq = Array.from({length:4}, () => pick(I));
  let cur = "S0"; const steps = [];
  seq.forEach(x => { const nx = T[cur][x]; steps.push(`${cur} で入力 ${x} → ${nx}`); cur = nx; });
  return {q:`次の状態遷移表で、初めの状態を S0 とする。入力 ${seq.join(" → ")} を順に与えた後の状態はどれか。`,
   table:{head:["状態＼入力","a","b"], rows:S.map(s => [s, T[s].a, T[s].b])}, ans:cur, wrongs:S.filter(s => s !== cur), steps:[...steps, `最後の状態は ${cur}`]};
 }},
{id:"freq", cat:"basic", name:"度数分布表から平均値・中央値・最頻値", fig:"表",
 expr:"平均値 ＝（値 × 人数）の合計 ÷ 全体の人数／中央値 ＝ 小さい順に並べた真ん中（偶数なら真ん中2つの平均）／最頻値 ＝ 人数がいちばん多い値",
 why:"表の1行は「その値の人が何人いるか」。平均は値×人数で合計を出してから割る。中央値は人数を数えて真ん中の位置を探す。",
 trap:"平均を「値だけの平均」（人数を無視）で出してしまう。",
 gen({ri, pick, shuf}){
  const vals = [10,20,30,40,50];
  let cnt, tot, mode;
  do { cnt = vals.map(() => ri(1, 6)); tot = cnt.reduce((a,b)=>a+b,0); const mx = Math.max(...cnt); mode = cnt.filter(c => c === mx).length === 1 ? vals[cnt.indexOf(mx)] : null; } while(!mode || tot % 2 === 1);
  const sum = vals.reduce((s, v, i) => s + v * cnt[i], 0), mean = r(sum / tot, 1);
  const sorted = vals.flatMap((v, i) => Array(cnt[i]).fill(v)), med = (sorted[tot/2 - 1] + sorted[tot/2]) / 2;
  const kind = pick(["平均値","中央値","最頻値"]);
  const ans = kind === "平均値" ? mean : kind === "中央値" ? med : mode;
  const steps = kind === "平均値" ? [`値×人数の合計：${vals.map((v,i)=>`${v}×${cnt[i]}`).join("＋")} ＝ ${sum}`, `人数の合計：${tot}人`, `${sum} ÷ ${tot} ＝ ${mean}`]
   : kind === "中央値" ? [`人数の合計は${tot}人。真ん中は${tot/2}番目と${tot/2+1}番目`, `小さい順に数えると ${sorted[tot/2-1]} と ${sorted[tot/2]}`, `平均して ${med}`]
   : [`人数がいちばん多い行を探す：${Math.max(...cnt)}人`, `その値 ${mode}`];
  const others = [mean, med, mode, 30].filter(x => x !== ans);
  return {q:`ある小テスト（点数は10点刻み）の結果が次の表である。${kind}はいくつか。`, table:{head:["点数","人数"], rows:vals.map((v,i)=>[v+"点", cnt[i]+"人"])},
   ans:n(ans)+"点", wrongs:others.map(x => n(x)+"点"), steps};
 }},
/* ===== コンピュータ ===== */
{id:"pagerep", cat:"hw", name:"ページ置換え（FIFO・LRU）のページフォールト回数", fig:"表",
 expr:"FIFO：いちばん先に入ったページを追い出す／LRU：いちばん長く使われていないページを追い出す／ないページを参照したら1回（最初の読込みも数える）",
 why:"主記憶の枠（ページ枠）が足りないとき、どのページを追い出すかの決まり。参照列を1つずつ表に書いてたどる。",
 trap:"LRU で「入った順」で追い出してしまう。LRU は参照されるたびに「最近使った」に更新する。",
 gen({ri, pick}){
  const algo = pick(["FIFO","LRU"]), frames = 3;
  const seq = []; while(seq.length < 9){ const p = ri(1, 5); if(seq[seq.length-1] !== p) seq.push(p); }
  const sim = al => { let m = [], f = 0; const log = []; seq.forEach(p => { const i = m.indexOf(p); if(i >= 0){ if(al === "LRU"){ m.splice(i,1); m.push(p); } log.push(`${p}：あり → [${m.join(",")}]`); } else { f++; let out = ""; if(m.length >= frames) out = m.shift(); m.push(p); log.push(`${p}：なし（${f}回目）${out ? `${out}を追い出す ` : ""}→ [${m.join(",")}]`); } }); return {f, log}; };
  const a = sim(algo), b = sim(algo === "FIFO" ? "LRU" : "FIFO");
  const steps = [`ページ枠は${frames}つ。左が${algo === "FIFO" ? "先に入ったもの" : "使ってから時間がたったもの"}`, ...a.log, `ページフォールトは ${a.f}回`];
  return {q:`ページ枠が${frames}つの主記憶で、ページを ${seq.join(", ")} の順に参照する。${algo}方式で置き換えるとき、ページフォールトは何回起きるか（最初の読込みも数える）。`,
   ans:a.f+"回", wrongs:[b.f, a.f-3, a.f+1, a.f-1].filter(x => x !== a.f && x > 0).map(x => x+"回"), steps};
 }},
{id:"sched", cat:"hw", name:"CPUスケジューリング（到着順・処理時間順）", fig:"表",
 expr:"ターンアラウンドタイム ＝ 終了時刻 − 到着時刻／到着順：来た順に処理　処理時間順：待っている中で短いものから（途中で割り込まない）／平均 ＝ 合計 ÷ 個数",
 why:"CPUを1つしか使えないとき、どの順に処理するかで待ち時間が変わる。時刻の表（ガントチャート）を書けば確実。",
 trap:"終了時刻をそのまま答える。ターンアラウンドタイムは到着してから終わるまでの時間。",
 gen({ri, pick}){
  const P = ["A","B","C","D"].map((nm, i) => ({nm, at:i === 0 ? 0 : i * ri(1, 2), st:ri(1, 6)}));
  const run = mode => { let t = 0; const done = [], left = P.slice(), log = []; while(left.length){ const ready = left.filter(p => p.at <= t); if(!ready.length){ t = Math.min(...left.map(p => p.at)); continue; } const p = mode === "fifo" ? ready[0] : ready.slice().sort((x,y)=>x.st-y.st || x.at-y.at)[0]; const s = t; t += p.st; done.push({...p, end:t}); log.push(`${p.nm}：${s}〜${t}（ターンアラウンド ${t} − ${p.at} ＝ ${t - p.at}）`); left.splice(left.indexOf(p), 1); } const sum = done.reduce((a, p) => a + p.end - p.at, 0); return {avg:r(sum / P.length), sum, log, wait:r(done.reduce((a,p)=>a+p.end-p.at-p.st,0)/P.length)}; };
  const mode = pick(["fifo","sjf"]), a = run(mode), b = run(mode === "fifo" ? "sjf" : "fifo");
  return {q:`4つのプロセスが次の表のように到着する。${mode === "fifo" ? "到着順方式" : "処理時間順方式（実行中のプロセスは中断しない）"}で処理するとき、平均ターンアラウンドタイムは何ミリ秒か。`,
   table:{head:["プロセス","到着時刻(ミリ秒)","処理時間(ミリ秒)"], rows:P.map(p => [p.nm, p.at, p.st])},
   ans:n(a.avg)+"ミリ秒", wrongs:[b.avg, a.wait, r(a.avg + 1), r(P.reduce((s,p)=>s+p.st,0)/4)].filter(x => x !== a.avg).map(x => n(x)+"ミリ秒"),
   steps:[...a.log, `合計 ${a.sum} ÷ 4 ＝ ${n(a.avg)}`]};
 }},
{id:"mix3", cat:"hw", name:"命令ミックスの表からMIPSを求める", fig:"表",
 expr:"平均命令実行時間 ＝（実行時間 × 出現率）の合計／MIPS ＝ 1 ÷ 平均命令実行時間（秒）÷ 10⁶　＝ 1,000 ÷ 平均（ナノ秒）",
 why:"命令の種類ごとに時間が違うので、よく出る命令ほど重く数えた平均を出す。1秒÷1命令の時間 ＝ 1秒に実行できる命令数。",
 trap:"出現率を掛けずに単純な平均にする。ナノ秒とマイクロ秒の換算を間違える。",
 gen({pick}){
  const T = pick([[2,4,8],[4,8,10],[2,5,10],[5,10,20]]), Rr = pick([[50,30,20],[60,30,10],[40,40,20],[70,20,10]]);
  const avg = r(T.reduce((s, t, i) => s + t * Rr[i] / 100, 0), 3), mips = r(1000 / avg, 1);
  const ask = pick(["avg","mips"]);
  const simple = r((T[0]+T[1]+T[2])/3, 3);
  return {q:`あるCPUの命令の種類と実行時間、出現率は次の表のとおりである。このCPUの${ask === "avg" ? "平均命令実行時間は何ナノ秒" : "性能は約何MIPS"}か。`,
   table:{head:["命令の種類","実行時間(ナノ秒)","出現率(%)"], rows:[["転送",T[0],Rr[0]],["演算",T[1],Rr[1]],["分岐",T[2],Rr[2]]]},
   ans:ask === "avg" ? n(avg)+"ナノ秒" : n(mips)+"MIPS",
   wrongs:ask === "avg" ? [simple, r(avg*2,3), T[1]].filter(x => x !== avg).map(x => n(x)+"ナノ秒") : [r(1000/simple,1), r(avg*1000,0), r(mips*10,1)].filter(x => x !== mips).map(x => n(x)+"MIPS"),
   steps:[T.map((t,i)=>`${t}×${Rr[i]/100}`).join(" ＋ ") + ` ＝ ${n(avg)}ナノ秒`, ...(ask === "mips" ? [`1,000 ÷ ${n(avg)} ≒ ${n(mips)}MIPS`] : [])]};
 }},
{id:"pipeline", cat:"hw", name:"パイプラインの処理時間", fig:"図",
 expr:"全体の時間 ＝（ステージ数 ＋ 命令数 − 1）× 1ステージの時間",
 why:"最初の命令はステージ数ぶんの時間がかかるが、その後は1ステージごとに1命令ずつ終わる。だから「ステージ数＋(命令数−1)」。",
 trap:"命令数 × ステージ数 で計算してしまう（それはパイプラインを使わない場合）。",
 gen({ri, pick}){
  const k = pick([4,5,6]), m = ri(6, 20), t = pick([1,2,5,10]);
  const ans = (k + m - 1) * t;
  return {q:`${k}段のパイプラインで、1ステージの処理時間が${t}ナノ秒のCPUがある。${m}個の命令を実行するのにかかる時間は何ナノ秒か（分岐などによる乱れはない）。`,
   ans:n(ans)+"ナノ秒", wrongs:[k*m*t, (k+m)*t, m*t].map(x => n(x)+"ナノ秒"),
   steps:[`最初の命令：${k}ステージぶん ＝ ${k*t}ナノ秒`, `残り${m-1}命令は ${t}ナノ秒ごとに1つずつ終わる`, `（${k} ＋ ${m} − 1）× ${t} ＝ ${ans}ナノ秒`]};
 }},
/* ===== システム構成 ===== */
{id:"oplog", cat:"sys", name:"運用記録の表からMTBF・MTTR・稼働率", fig:"表",
 expr:"MTBF ＝ 稼働時間の合計 ÷ 故障の回数／MTTR ＝ 停止時間の合計 ÷ 故障の回数／稼働率 ＝ MTBF ÷（MTBF＋MTTR）＝ 稼働時間 ÷ 全体の時間",
 why:"表に「動いていた時間」と「止まっていた時間」が交互に並ぶ。それぞれ合計して、故障の回数で割ると平均になる。",
 trap:"MTBF を全体の時間 ÷ 回数で出してしまう（止まっている時間まで入ってしまう）。",
 gen({ri, pick}){
  const k = pick([2,3,4]), up = [], dn = [];
  for(let i = 0; i < k; i++){ up.push(ri(10, 40) * 10); dn.push(ri(1, 6) * 2); }
  const U = up.reduce((a,b)=>a+b,0), D = dn.reduce((a,b)=>a+b,0), mtbf = r(U / k, 1), mttr = r(D / k, 1), av = r(U / (U + D), 3);
  const ask = pick(["MTBF","MTTR","稼働率"]);
  const rows = []; up.forEach((u, i) => { rows.push([`稼働`, u + "時間"]); rows.push([`故障で停止`, dn[i] + "時間"]); });
  const ans = ask === "MTBF" ? mtbf : ask === "MTTR" ? mttr : av, unit = ask === "稼働率" ? "" : "時間";
  const wr = ask === "MTBF" ? [r((U + D) / k, 1), U, mttr] : ask === "MTTR" ? [D, r((U + D) / k, 1), mtbf] : [r(D / (U + D), 3), r(mttr / mtbf, 3), r(U / (U + D) - 0.01, 3)];
  return {q:`あるシステムの運用記録は次のとおりである（故障したら修理して再開した）。${ask}${ask === "稼働率" ? "（小数第3位まで）" : "は何時間"}か。`,
   table:{head:["状態","時間"], rows}, ans:n(ans)+unit, wrongs:wr.filter(x => x !== ans).map(x => n(x)+unit),
   steps:[`稼働の合計 ${up.join("＋")} ＝ ${U}時間`, `停止の合計 ${dn.join("＋")} ＝ ${D}時間、故障 ${k}回`,
    ask === "MTBF" ? `MTBF ＝ ${U} ÷ ${k} ＝ ${n(mtbf)}時間` : ask === "MTTR" ? `MTTR ＝ ${D} ÷ ${k} ＝ ${n(mttr)}時間` : `稼働率 ＝ ${U} ÷（${U}＋${D}）≒ ${n(av)}`]};
 }},
/* ===== データベース ===== */
{id:"sqlres", cat:"db", name:"SQLの結果を表から読み取る", fig:"表",
 expr:"WHERE：行を条件でしぼる（集計の前）／GROUP BY：同じ値ごとにまとめる　HAVING：まとめた後のグループをしぼる／COUNT(*)＝行数　AVG＝平均　DISTINCT＝重複を除く",
 why:"SQLは「FROM → WHERE → GROUP BY → HAVING → SELECT」の順に考えると、表のどの行が残るかを確実に追える。",
 trap:"WHERE と HAVING の違い。グループの件数や合計で絞るのは HAVING。",
 gen({ri, pick, shuf}){
  const names = shuf(["佐藤","鈴木","高橋","田中","伊藤","渡辺","山本"]).slice(0, 6), deps = ["営業","開発","総務"];
  const rows = names.map(nm => [nm, pick(deps), ri(20, 40) * 10]);
  const kind = pick(["where","having","avg","distinct"]);
  if(kind === "where"){
    const d = pick(deps), th = pick([250, 300, 350]);
    const hit = rows.filter(x => x[1] === d && x[2] >= th);
    return {q:`社員表が次のとおりのとき、SQL文 SELECT COUNT(*) FROM 社員 WHERE 部署 = '${d}' AND 給与 >= ${th} の結果はいくつか。`, table:{head:["氏名","部署","給与(千円)"], rows},
     ans:String(hit.length), wrongs:[rows.filter(x => x[1] === d).length, rows.filter(x => x[2] >= th).length, rows.filter(x => x[1] === d || x[2] >= th).length, hit.length + 1].map(String),
     steps:[`部署が${d}の行：${rows.filter(x => x[1] === d).map(x => x[0]).join("・") || "なし"}`, `そのうち給与が${th}以上：${hit.map(x => x[0]).join("・") || "なし"}`, `件数は ${hit.length}`]};
  }
  if(kind === "having"){
    const c = Object.fromEntries(deps.map(d => [d, rows.filter(x => x[1] === d).length])), k = pick([2, 3]);
    const res = deps.filter(d => c[d] >= k);
    return {q:`社員表が次のとおりのとき、SQL文 SELECT 部署 FROM 社員 GROUP BY 部署 HAVING COUNT(*) >= ${k} の結果は何行になるか。`, table:{head:["氏名","部署","給与(千円)"], rows},
     ans:res.length + "行", wrongs:[0,1,2,3,6].filter(x => x !== res.length).map(x => x + "行"),
     steps:[`部署ごとの人数：${deps.map(d => `${d} ${c[d]}人`).join("、")}`, `${k}人以上の部署：${res.join("・") || "なし"}`, `結果は ${res.length}行`]};
  }
  if(kind === "avg"){
    let d = pick(deps); if(!rows.some(x => x[1] === d)) d = rows[0][1];
    const L = rows.filter(x => x[1] === d), av = r(L.reduce((s, x) => s + x[2], 0) / L.length, 1), all = r(rows.reduce((s, x) => s + x[2], 0) / rows.length, 1);
    return {q:`社員表が次のとおりのとき、SQL文 SELECT AVG(給与) FROM 社員 WHERE 部署 = '${d}' の結果はいくつか（千円）。`, table:{head:["氏名","部署","給与(千円)"], rows},
     ans:n(av), wrongs:[all, L.reduce((s,x)=>s+x[2],0), Math.max(...L.map(x=>x[2]))].map(n),
     steps:[`部署が${d}の行：${L.map(x => `${x[0]} ${x[2]}`).join("、")}`, `合計 ${L.reduce((s,x)=>s+x[2],0)} ÷ ${L.length}人 ＝ ${n(av)}`]};
  }
  const ds = [...new Set(rows.map(x => x[1]))];
  return {q:"社員表が次のとおりのとき、SQL文 SELECT DISTINCT 部署 FROM 社員 の結果は何行になるか。", table:{head:["氏名","部署","給与(千円)"], rows},
   ans:ds.length + "行", wrongs:[6, 1, 2, 3, 4].filter(x => x !== ds.length).map(x => x + "行"),
   steps:["DISTINCT は同じ値の行を1つにまとめる", `部署の種類：${ds.join("・")}`, `結果は ${ds.length}行`]};
 }},
{id:"joinres", cat:"db", name:"表の結合（内部結合・外部結合）の行数", fig:"表",
 expr:"内部結合：両方の表に一致する行どうしだけを組み合わせる／左外部結合：左の表の行はすべて残し、相手がなければ空（NULL）で埋める",
 why:"結合は「キーの値が同じ行を横につなぐ」操作。相手が何行あるかを、キーの値ごとに数えると行数が分かる。",
 trap:"外部結合で、相手のない行を数え忘れる。",
 gen({ri, pick, shuf}){
  const cs = [["C1","青木"],["C2","石井"],["C3","上田"],["C4","江口"]];
  const ords = Array.from({length:ri(4, 6)}, (_, i) => [`R${i+1}`, pick(["C1","C2","C3","C4","C1","C2"])]);
  const per = cs.map(c => ords.filter(o => o[1] === c[0]).length);
  const kind = pick(["inner","left"]);
  const inner = ords.length, left = per.reduce((s, k) => s + Math.max(1, k), 0), none = cs.filter((c, i) => !per[i]).map(c => c[0]);
  const ans = kind === "inner" ? inner : left;
  return {q:`顧客表と受注表が次のとおりのとき、${kind === "inner" ? "顧客表と受注表を顧客番号で内部結合" : "顧客表を左にして受注表と顧客番号で左外部結合"}した結果は何行になるか。`,
   table:{head:["顧客番号","顧客名","｜","受注番号","顧客番号"], rows:Array.from({length:Math.max(cs.length, ords.length)}, (_, i) => [cs[i]?.[0] || "", cs[i]?.[1] || "", "｜", ords[i]?.[0] || "", ords[i]?.[1] || ""])},
   cap:"左が顧客表、右が受注表",
   ans:ans + "行", wrongs:[inner, left, cs.length, cs.length * ords.length, inner + 1].filter(x => x !== ans).map(x => x + "行"),
   steps:[`顧客ごとの受注の数：${cs.map((c, i) => `${c[0]} ${per[i]}件`).join("、")}`, kind === "inner" ? `一致する組合せだけ数える：${per.filter(Boolean).join("＋")} ＝ ${inner}行` : `受注のない顧客（${none.join("・") || "なし"}）も1行ずつ残す`, ...(kind === "left" ? [`${per.map(k => Math.max(1, k)).join("＋")} ＝ ${left}行`] : [])]};
 }},
/* ===== ネットワーク ===== */
{id:"route", cat:"nw", name:"ルーティングテーブルで転送先を決める", fig:"表",
 expr:"宛先IPアドレスに一致する行のうち、プレフィックス長（/の後ろの数）がいちばん長い行を使う（最長一致）／どれにも一致しなければ 0.0.0.0/0（デフォルトルート）",
 why:"大きなまとまり（/16）より細かい指定（/24、/25）のほうが、その宛先について詳しい情報なので優先する。",
 trap:"表の上から最初に一致した行を選んでしまう。表の順番ではなく、一致する範囲の細かさで決まる。",
 gen({ri, pick}){
  const a = ri(1, 120);
  const tbl = [["172.16.0.0/16","ルータA"],[`172.16.${a}.0/24`,"ルータB"],[`172.16.${a}.128/25`,"ルータC"],["0.0.0.0/0","ルータD"]];
  const cases = [[`172.16.${a}.${ri(129, 250)}`,"ルータC","/16・/24・/25 のすべてに一致。いちばん長い /25 を選ぶ"],[`172.16.${a}.${ri(1, 126)}`,"ルータB","/16 と /24 に一致（/25 は128〜255なので外れる）。長い /24 を選ぶ"],[`172.16.${a + 1}.${ri(1, 250)}`,"ルータA","第3オクテットが違うので /24・/25 は外れる。/16 だけ一致"],[`10.${ri(0, 200)}.${ri(0, 200)}.${ri(1, 250)}`,"ルータD","172.16 で始まらないので、デフォルトルートだけが一致"]];
  const [ip, ans, why] = pick(cases);
  return {q:`ルータのルーティングテーブルが次のとおりのとき、宛先 ${ip} のパケットはどこへ転送されるか。`, table:{head:["宛先ネットワーク","転送先"], rows:tbl},
   ans, wrongs:["ルータA","ルータB","ルータC","ルータD"].filter(x => x !== ans), steps:[`宛先 ${ip} と各行を比べる`, why, `転送先は ${ans}`]};
 }},
/* ===== 開発 ===== */
{id:"dectbl", cat:"dev", name:"決定表（デシジョンテーブル）を読む", fig:"表",
 expr:"上半分：条件（Y＝当てはまる／N＝当てはまらない）／下半分：動作（X＝行う）／条件がすべて合う列を探し、その列のXの動作を行う",
 why:"条件の組合せが多いときに、もれなく整理するための表。テストケースを作るときにも使う。",
 trap:"Y/N を1つだけ見て列を決めてしまう。すべての条件が合う列を選ぶ。",
 gen({ri, pick, shuf}){
  const cols = [["Y","Y"],["Y","N"],["N","Y"],["N","N"]];
  const act = cols.map(() => [pick(["X","−"]), pick(["X","−"])]);
  const isM = pick([true, false]), amt = pick([5000, 8000, 12000, 15000]), big = amt >= 10000;
  const ci = cols.findIndex(c => c[0] === (isM ? "Y" : "N") && c[1] === (big ? "Y" : "N"));
  const lab = ([a, b]) => a === "X" && b === "X" ? "送料無料と1割引きの両方" : a === "X" ? "送料無料だけ" : b === "X" ? "1割引きだけ" : "どちらも行わない";
  const ans = lab(act[ci]);
  return {q:`ある通信販売の決定表が次のとおりのとき、${isM ? "会員" : "会員ではない客"}が${amt.toLocaleString()}円の注文をした場合に行うことはどれか。`,
   table:{head:["","規則1","規則2","規則3","規則4"], rows:[["会員である",...cols.map(c=>c[0])],["注文が1万円以上",...cols.map(c=>c[1])],["― 送料無料にする",...act.map(a=>a[0])],["― 1割引きにする",...act.map(a=>a[1])]]},
   ans, wrongs:["送料無料と1割引きの両方","送料無料だけ","1割引きだけ","どちらも行わない"].filter(x => x !== ans),
   steps:[`条件を Y/N にする：会員 ${isM ? "Y" : "N"}、1万円以上 ${big ? "Y" : "N"}`, `両方が合うのは 規則${ci + 1}`, `規則${ci + 1} の X：${ans}`]};
 }},
/* ===== マネジメント ===== */
{id:"arrow", cat:"mgmt", name:"作業の表からクリティカルパス（最短の全体日数）", fig:"表",
 expr:"各作業の最早終了日 ＝ 先行作業の最早終了日の最大 ＋ 自分の日数／全体の最短日数 ＝ 最後の作業の最早終了日の最大／その道筋がクリティカルパス",
 why:"並行できる作業があっても、いちばん時間のかかる道筋が終わらないと全体は終わらない。表を上から順に「いつ終われるか」を書いていく。",
 trap:"全部の日数を足してしまう（並行作業を考えていない）。先行作業が2つあるときは、遅いほうを待つ。",
 gen({ri}){
  const W = {A:{p:[], d:ri(2, 6)}, B:{p:[], d:ri(2, 8)}, C:{p:["A"], d:ri(2, 6)}, D:{p:["A"], d:ri(2, 8)}, E:{p:["B","C"], d:ri(2, 6)}, F:{p:["D","E"], d:ri(1, 5)}};
  const ef = {}, steps = [];
  Object.entries(W).forEach(([k, w]) => { const s = w.p.length ? Math.max(...w.p.map(p => ef[p])) : 0; ef[k] = s + w.d; steps.push(`${k}：${w.p.length ? `${w.p.map(p => `${p}(${ef[p]})`).join("と")}の${w.p.length > 1 ? "遅いほう" : "後"} ${s}日目から` : "0日目から"} ${w.d}日 → ${ef[k]}日目に終了`); });
  const ans = ef.F, sum = Object.values(W).reduce((s, w) => s + w.d, 0);
  const alt = Math.min(W.B.d + W.E.d + W.F.d, W.A.d + W.D.d + W.F.d, W.A.d + W.C.d + W.E.d + W.F.d);
  return {q:"プロジェクトの作業と日数、先行作業が次の表のとおりのとき、全体を終えるのに最短で何日かかるか。",
   table:{head:["作業","先行作業","日数"], rows:Object.entries(W).map(([k, w]) => [k, w.p.join("・") || "なし", w.d])},
   ans:ans + "日", wrongs:[sum, alt, ans + 1, ans - 1].filter(x => x !== ans).map(x => x + "日"), steps:[...steps, `全体は F が終わる ${ans}日`]};
 }},
{id:"evmtbl", cat:"mgmt", name:"EVMの表から進み具合とコストを判断", fig:"表",
 expr:"SV（スケジュール差異）＝ EV − PV　マイナスなら遅れ／CV（コスト差異）＝ EV − AC　マイナスなら予算超過／SPI ＝ EV÷PV　CPI ＝ EV÷AC（1未満なら悪い）",
 why:"PV＝予定していた仕事の価値、EV＝実際に終わった仕事の価値、AC＝実際に使ったお金。EVを基準に、予定・実費と比べる。",
 trap:"PV と AC を直接比べてしまう。どちらも EV と比べる。",
 gen({ri}){
  let rows, P, E, A;
  do { rows = ["設計","製造","テスト"].map(k => [k, ri(10, 40) * 10, ri(8, 40) * 10, ri(8, 45) * 10]); P = rows.reduce((s, x) => s + x[1], 0); E = rows.reduce((s, x) => s + x[2], 0); A = rows.reduce((s, x) => s + x[3], 0); } while(E === P || E === A);
  const ans = `進捗は${E < P ? "遅れ" : "前倒し"}、コストは${E < A ? "予算超過" : "予算内"}`;
  return {q:"現時点のEVMの値が次の表のとおりのとき、プロジェクト全体の状況として適切なものはどれか（単位：万円）。",
   table:{head:["作業","PV","EV","AC"], rows:[...rows, ["合計", P, E, A]]},
   ans, wrongs:["進捗は遅れ、コストは予算超過","進捗は遅れ、コストは予算内","進捗は前倒し、コストは予算超過","進捗は前倒し、コストは予算内"].filter(x => x !== ans),
   steps:[`SV ＝ EV − PV ＝ ${E} − ${P} ＝ ${E - P} → ${E < P ? "遅れ" : "前倒し"}`, `CV ＝ EV − AC ＝ ${E} − ${A} ＝ ${E - A} → ${E < A ? "予算超過" : "予算内"}`]};
 }},
{id:"fptbl", cat:"mgmt", name:"ファンクションポイントの表を計算", fig:"表",
 expr:"ファンクションポイント ＝（機能の数 × 重み）の合計　（× 補正係数）",
 why:"画面・帳票・ファイルなど、利用者から見た機能の数で規模を測る。重みは問題の表に書いてあるので、掛けて足すだけ。",
 trap:"重みを掛け忘れて、機能の数だけを足す。補正係数がある問題では最後に掛ける。",
 gen({ri, pick}){
  const K = [["外部入力",4],["外部出力",5],["外部照会",4],["内部論理ファイル",10],["外部インタフェースファイル",7]].map(([k, w]) => [k, ri(1, 6), w]);
  const raw = K.reduce((s, x) => s + x[1] * x[2], 0), adj = pick([1, 1, 0.9, 1.1]), ans = r(raw * adj, 1);
  const cnt = K.reduce((s, x) => s + x[1], 0);
  return {q:`ある機能の数と重みが次の表のとおりで、補正係数が${adj}のとき、ファンクションポイントはいくつか。`, table:{head:["機能の種類","個数","重み"], rows:K},
   ans:n(ans), wrongs:[raw === ans ? r(raw * 1.1, 1) : raw, cnt, r(cnt * 6, 1)].map(n),
   steps:[K.map(x => `${x[1]}×${x[2]}`).join(" ＋ ") + ` ＝ ${raw}`, ...(adj !== 1 ? [`補正係数を掛ける：${raw} × ${adj} ＝ ${n(ans)}`] : ["補正係数は1なのでそのまま"])]};
 }},
/* ===== ストラテジ ===== */
{id:"pltbl", cat:"st", name:"損益計算書の表から利益を求める", fig:"表",
 expr:"売上総利益 ＝ 売上高 − 売上原価／営業利益 ＝ 売上総利益 − 販売費及び一般管理費／経常利益 ＝ 営業利益 ＋ 営業外収益 − 営業外費用／税引前当期純利益 ＝ 経常利益 ＋ 特別利益 − 特別損失",
 why:"本業の利益（営業）→ ふだんの活動全体の利益（経常）→ 一時的なものも含めた利益、の順に上から足し引きしていく。",
 trap:"営業外の項目（受取利息など）を営業利益に入れてしまう。特別損益は経常利益には入れない。",
 gen({ri, pick}){
  const S = ri(40, 90) * 10, C = ri(20, Math.floor(S / 10) - 5) * 10, G = ri(5, 15) * 10, OI = ri(1, 5) * 5, OE = ri(1, 5) * 5, XI = ri(0, 4) * 5, XL = ri(1, 6) * 5;
  const gp = S - C, op = gp - G, ord = op + OI - OE, pre = ord + XI - XL;
  const ask = pick(["営業利益","経常利益","税引前当期純利益"]);
  const ans = ask === "営業利益" ? op : ask === "経常利益" ? ord : pre;
  const steps = [`売上総利益 ＝ ${S} − ${C} ＝ ${gp}`, `営業利益 ＝ ${gp} − ${G} ＝ ${op}`];
  if(ask !== "営業利益") steps.push(`経常利益 ＝ ${op} ＋ ${OI} − ${OE} ＝ ${ord}`);
  if(ask === "税引前当期純利益") steps.push(`税引前当期純利益 ＝ ${ord} ＋ ${XI} − ${XL} ＝ ${pre}`);
  return {q:`ある会社の損益計算書の項目が次のとおりのとき、${ask}は何百万円か。`,
   table:{head:["項目","金額（百万円）"], rows:[["売上高",S],["売上原価",C],["販売費及び一般管理費",G],["営業外収益",OI],["営業外費用",OE],["特別利益",XI],["特別損失",XL]]},
   ans:n(ans), wrongs:[gp, op, ord, pre, op + OI].filter(x => x !== ans).map(n), steps};
 }},
{id:"bstbl", cat:"st", name:"貸借対照表の表から比率を求める", fig:"表",
 expr:"流動比率 ＝ 流動資産 ÷ 流動負債 × 100（%）／自己資本比率 ＝ 純資産（自己資本）÷ 総資産 × 100（%）／総資産 ＝ 負債 ＋ 純資産",
 why:"流動比率は「1年以内に払うお金を、1年以内に現金にできる資産でまかなえるか」。自己資本比率は「借金に頼っていない割合」。",
 trap:"分母と分子を逆にする。自己資本比率の分母は総資産（負債＋純資産）。",
 gen({ri, pick}){
  let CA, FA, CL, FL, total, EQ;
  do { CA = ri(10, 40) * 10; FA = ri(10, 40) * 10; CL = ri(5, 25) * 10; total = CA + FA; FL = ri(1, 30) * 10; EQ = total - CL - FL; } while(EQ < total * 0.15);
  const ask = pick(["流動比率","自己資本比率"]);
  const ans = ask === "流動比率" ? r(CA / CL * 100, 1) : r(EQ / total * 100, 1);
  const wr = ask === "流動比率" ? [r(CL / CA * 100, 1), r(CA / (CL + FL) * 100, 1), r(total / CL * 100, 1)] : [r(EQ / (CL + FL) * 100, 1), r((CL + FL) / total * 100, 1), r(EQ / CA * 100, 1)];
  return {q:`ある会社の貸借対照表が次のとおりのとき、${ask}は何%か（小数第1位まで）。`,
   table:{head:["資産の部","金額","負債・純資産の部","金額"], rows:[["流動資産",CA,"流動負債",CL],["固定資産",FA,"固定負債",FL],["","","純資産",EQ],["資産合計",total,"負債・純資産合計",total]]},
   ans:n(ans)+"%", wrongs:wr.filter(x => x !== ans).map(x => n(x)+"%"),
   steps:ask === "流動比率" ? [`流動資産 ${CA} ÷ 流動負債 ${CL} × 100`, `＝ ${n(ans)}%`] : [`純資産 ${EQ} ÷ 総資産 ${total} × 100`, `＝ ${n(ans)}%`]};
 }},
{id:"beptbl", cat:"st", name:"売上と費用の表から損益分岐点", fig:"表",
 expr:"変動費率 ＝ 変動費 ÷ 売上高／損益分岐点売上高 ＝ 固定費 ÷（1 − 変動費率）",
 why:"売上が1増えると、変動費率ぶんだけ費用も増える。残り（1−変動費率）で固定費をまかなえる売上が、利益ゼロの点。",
 trap:"固定費 ÷ 変動費率 で割ってしまう。分母は「1 − 変動費率」（限界利益率）。",
 gen({ri, pick}){
  const vr = pick([0.4, 0.5, 0.6, 0.75, 0.8]), S = pick([200, 400, 500, 800, 1000]), V = r(S * vr, 1), F = Math.round(ri(2, 8) * (1 - vr) * 100) / 1;
  const bep = r(F / (1 - vr), 1);
  return {q:"ある製品の今期の実績が次の表のとおりのとき、損益分岐点売上高は何百万円か。", table:{head:["項目","金額（百万円）"], rows:[["売上高",S],["変動費",V],["固定費",F]]},
   ans:n(bep), wrongs:[r(F / vr, 1), r(F + V, 1), r(S - V, 1), r(F / (1 - vr) + 10, 1)].filter(x => x !== bep).map(n),
   steps:[`変動費率 ＝ ${V} ÷ ${S} ＝ ${vr}`, `1 − ${vr} ＝ ${r(1 - vr)}`, `${F} ÷ ${r(1 - vr)} ＝ ${n(bep)}`]};
 }},
{id:"payoff", cat:"st", name:"利得表から戦略を選ぶ（マクシミン・マクシマックス・期待値）", fig:"表",
 expr:"マクシミン：各戦略の最悪の値を比べ、いちばん大きい戦略（慎重）／マクシマックス：各戦略の最良の値を比べ、いちばん大きい戦略（楽観）／期待値：（値×確率）の合計が最大の戦略",
 why:"将来の状況（景気など）が分からないときに、どの基準で選ぶかで答えが変わる。まず行ごとに最小・最大・期待値を横に書き出す。",
 trap:"マクシミンで「全体の最大値」の戦略を選んでしまう。各行の最小値どうしを比べる。",
 gen({ri, pick}){
  const pr = pick([[0.3,0.5,0.2],[0.2,0.5,0.3],[0.4,0.4,0.2],[0.25,0.5,0.25]]);
  let M, crit, best, mins, maxs, ev;
  for(let t = 0; t < 200; t++){
    M = ["A","B","C","D"].map(() => [ri(-4, 12) * 10, ri(0, 10) * 10, ri(-6, 8) * 10]);
    mins = M.map(x => Math.min(...x)); maxs = M.map(x => Math.max(...x)); ev = M.map(x => r(x.reduce((s, v, i) => s + v * pr[i], 0), 1));
    crit = pick(["マクシミン原理","マクシマックス原理","期待値原理"]);
    const v = crit === "マクシミン原理" ? mins : crit === "マクシマックス原理" ? maxs : ev, mx = Math.max(...v);
    const ok = v.filter(x => x === mx).length === 1 && new Set([mins.indexOf(Math.max(...mins)), maxs.indexOf(Math.max(...maxs)), ev.indexOf(Math.max(...ev))]).size >= 2;
    if(ok){ best = v.indexOf(mx); break; }
  }
  const nm = ["A","B","C","D"], v = crit === "マクシミン原理" ? mins : crit === "マクシマックス原理" ? maxs : ev;
  return {q:`ある会社の新商品の販売戦略と、景気ごとの利益（万円）が次の表のとおりである。${crit}${crit === "期待値原理" ? `（好況${pr[0]}、普通${pr[1]}、不況${pr[2]}の確率）` : ""}で選ぶと、どの戦略になるか。`,
   table:{head:["戦略","好況","普通","不況"], rows:M.map((x, i) => ["戦略" + nm[i], ...x])},
   ans:"戦略" + nm[best], wrongs:nm.filter((x, i) => i !== best).map(x => "戦略" + x),
   steps:[`${crit === "マクシミン原理" ? "各戦略の最小値" : crit === "マクシマックス原理" ? "各戦略の最大値" : "各戦略の期待値"}：${nm.map((x, i) => `${x} ${n(v[i])}`).join("、")}`, `いちばん大きいのは 戦略${nm[best]}`]};
 }},
{id:"stock", cat:"st", name:"在庫の推移表から発注日を決める", fig:"表",
 expr:"発注点 ＝ 1日の使用量 × 調達期間 ＋ 安全在庫／在庫が発注点以下になった日に発注する（定量発注方式）",
 why:"注文してから届くまでの間に使う分と、予想外に多く使ったときの予備（安全在庫）を残した時点で注文すれば、品切れしない。",
 trap:"発注点を「調達期間の使用量」だけで計算し、安全在庫を足し忘れる。",
 gen({ri, pick}){
  const use = pick([10, 20, 30]), lead = pick([2, 3, 4]), safe = pick([10, 20, 30]), point = use * lead + safe;
  let stock = point + use * ri(3, 6) + ri(1, use - 1); const rows = []; let day = 0, hit = 0;
  for(let d = 1; d <= 9; d++){ const u = use + pick([-5, 0, 0, 5]); stock -= u; rows.push([`${d}日目`, u, stock]); if(!hit && stock <= point) hit = d; }
  if(!hit) hit = 9;
  return {q:`1日の平均使用量${use}個、調達期間${lead}日、安全在庫${safe}個の部品を定量発注方式で管理する。各日の終わりの在庫が次の表のとき、最初に発注するのは何日目か。`,
   table:{head:["日","使用量","日の終わりの在庫"], rows},
   ans:hit + "日目", wrongs:[hit - 1, hit + 1, hit + 2, hit - 2].filter(x => x >= 1 && x <= 9 && x !== hit).slice(0, 3).map(x => x + "日目"),
   steps:[`発注点 ＝ ${use} × ${lead} ＋ ${safe} ＝ ${point}個`, `在庫が${point}個以下になる最初の日を探す`, `${hit}日目の在庫 ${rows[hit - 1][2]}個 ≦ ${point}個 → ${hit}日目に発注`]};
 }},
{id:"lp", cat:"st", name:"線形計画法（限られた資源で利益を最大に）", fig:"表",
 expr:"制約の式をすべて満たす範囲の「角」（頂点）の組合せを調べる／それぞれの利益を計算して、最大のものを選ぶ",
 why:"利益が最大になる生産量は、使える資源の境目どうしが交わる角のどれかになる。角は「片方だけ作る」と「両方の制約がぎりぎり」の点。",
 trap:"利益の高い製品だけを作ればよいと考える。資源の使い方しだいで、両方作るほうが利益が大きくなる。",
 gen({ri, pick}){
  for(let t = 0; t < 400; t++){
    const p = ri(2, 8), q = ri(2, 8), a1 = ri(1, 3), b1 = ri(1, 3), a2 = ri(1, 3), b2 = ri(1, 3);
    if(a1 * b2 === a2 * b1) continue;
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, uA = ri(2, 6), uB = ri(2, 6);
    const xA = Math.min(c1 / a1, c2 / a2), yB = Math.min(c1 / b1, c2 / b2);
    if(!Number.isInteger(xA) || !Number.isInteger(yB)) continue;
    const corners = [[xA, 0], [0, yB], [p, q]], val = corners.map(([x, y]) => uA * x + uB * y), best = Math.max(...val);
    if(val[2] !== best || val.filter(v => v === best).length > 1) continue;
    return {q:`製品AとBを作る。1個あたりの利益と、機械・材料の使用量、使える上限が次の表のとき、利益の最大値はいくらか（万円）。`,
     table:{head:["","製品A","製品B","上限"], rows:[["機械（時間/個）",a1,b1,c1],["材料（kg/個）",a2,b2,c2],["利益（万円/個）",uA,uB,"―"]]},
     ans:n(best), wrongs:[val[0], val[1], uA * xA + uB * yB].filter(x => x !== best).map(n),
     steps:[`Aだけ作る：A ＝ ${xA}個 → 利益 ${val[0]}`, `Bだけ作る：B ＝ ${yB}個 → 利益 ${val[1]}`, `2つの上限がぎりぎりの点：${a1}A＋${b1}B＝${c1}、${a2}A＋${b2}B＝${c2} を解いて A＝${p}、B＝${q} → 利益 ${val[2]}`, `いちばん大きいのは ${best}`]};
  }
  return CB_TABLE.find(x => x.id === "lp").gen({ri, pick});
 }},
{id:"movavg", cat:"st", name:"売上の表から需要を予測（移動平均・指数平滑）", fig:"表",
 expr:"移動平均：直近 n か月の平均を、次の月の予測にする／指数平滑：次の予測 ＝ 前回の予測 ＋ α ×（前回の実績 − 前回の予測）",
 why:"どちらも過去の実績から次を予測する方法。移動平均は古いデータを捨てていく、指数平滑は予測のずれを少しずつ直していく。",
 trap:"移動平均で全部の月を平均する。直近の n か月だけを使う。",
 gen({ri, pick}){
  const m = Array.from({length:6}, () => ri(10, 30) * 10);
  if(pick([true, false])){
    const ans = r((m[3] + m[4] + m[5]) / 3, 1);
    return {q:"ある商品の月ごとの販売数が次の表のとき、3か月移動平均法で7月の販売数を予測するといくつか。", table:{head:["月","1月","2月","3月","4月","5月","6月"], rows:[["販売数", ...m]]},
     ans:n(ans), wrongs:[r(m.reduce((s, x) => s + x, 0) / 6, 1), r((m[0] + m[1] + m[2]) / 3, 1), m[5], r((m[4] + m[5]) / 2, 1)].filter(x => x !== ans).map(n),
     steps:["直近の3か月（4〜6月）を使う", `（${m[3]} ＋ ${m[4]} ＋ ${m[5]}）÷ 3 ＝ ${n(ans)}`]};
  }
  const F = ri(10, 30) * 10, a = pick([0.2, 0.3, 0.4, 0.5]), A = m[5], ans = r(F + a * (A - F), 1);
  return {q:`6月の販売数の予測は${F}、実績は${A}だった。指数平滑法（平滑化係数 α ＝ ${a}）で7月の予測値を求めるといくつか。`,
   ans:n(ans), wrongs:[r(A + a * (F - A), 1), r(a * A, 1), r((F + A) / 2, 1) === ans ? r(F - a * (A - F), 1) : r((F + A) / 2, 1)].filter(x => x !== ans).map(n),
   steps:[`ずれ ＝ 実績 − 予測 ＝ ${A} − ${F} ＝ ${A - F}`, `${F} ＋ ${a} × ${A - F} ＝ ${n(ans)}`]};
 }},
{id:"abctbl", cat:"st", name:"売上の表からABC分析", fig:"表",
 expr:"売上の多い順に並べる → 累積構成比（上からの合計 ÷ 全体）を出す／累積が約70%までをA、約90%までをB、残りをC",
 why:"少ない品目が売上の大部分を占めることが多い。A群を重点的に管理すれば、効率よく在庫や売上を管理できる。",
 trap:"多い順に並べ替えずに、表の順番のまま累積してしまう。",
 gen({ri, shuf}){
  for(let t = 0; t < 200; t++){
    const items = shuf(["P","Q","R","S","T","U"]).map(k => [k, ri(1, 20) * 10]);
    const tot = items.reduce((s, x) => s + x[1], 0), sorted = items.slice().sort((a, b) => b[1] - a[1]);
    let cum = 0; const cums = sorted.map(x => (cum += x[1], r(cum / tot * 100, 1)));
    if(cums.some(c => Math.abs(c - 70) < 2) || new Set(items.map(x => x[1])).size < 6) continue;
    const A = cums.filter(c => c <= 70).length; if(A < 1 || A > 4) continue;
    return {q:"商品の売上が次の表のとき、売上の多い順に並べて累積構成比70%以下の商品をA群とする。A群の商品は何品目か。", table:{head:["商品", ...items.map(x => x[0])], rows:[["売上（万円）", ...items.map(x => x[1])]]},
     ans:A + "品目", wrongs:[1, 2, 3, 4, 5].filter(x => x !== A).slice(0, 3).map(x => x + "品目"),
     steps:[`合計 ${tot}`, `多い順：${sorted.map(x => `${x[0]} ${x[1]}`).join("、")}`, `累積構成比：${sorted.map((x, i) => `${x[0]} ${cums[i]}%`).join("、")}`, `70%以下は ${sorted.slice(0, A).map(x => x[0]).join("・")} の ${A}品目`]};
  }
  return {q:"（問題を作れませんでした）", ans:"―", wrongs:["1","2","3"], steps:[]};
 }}
];
window.CB_TABLE = CB_TABLE;

/* ---------- 全項目のリスト（公式ずかんの計算 ＋ 表の読み取り） ---------- */
const CATS = [["basic","基礎理論"],["hw","コンピュータ"],["sys","システム構成"],["db","データベース"],["nw","ネットワーク"],["dev","開発"],["mgmt","マネジメント"],["st","ストラテジ"]];
const CAT_FIX = {dbsize:"db"};
let _all = null;
function allTopics(){
  if(_all) return _all;
  const F = typeof FORMULAS_REF === "undefined" ? [] : FORMULAS_REF;
  const fromF = F.map(f => ({id:f.id, cat:CAT_FIX[f.id] || f.cat, name:f.name, fig:"計算", f}));
  _all = [];
  CATS.forEach(([c]) => { _all.push(...fromF.filter(x => x.cat === c), ...CB_TABLE.filter(x => x.cat === c)); });
  return _all;
}
window.CB_ALL = allTopics;

/* 1問つくる：{q, table, ans, opts, a, steps} */
function makeOne(t, rnd){
  const R = tools(rnd || Math.random);
  let g;
  if(t.f){
    if(typeof FORMULA_GEN !== "undefined" && FORMULA_GEN[t.id]){ g = FORMULA_GEN[t.id](); g = {q:g.q, ans:g.ans, wrongs:g.wrongs, steps:g.steps}; }
    else {
      const L = typeof QBANK === "undefined" ? [] : QBANK.filter(q => q.calcQ && (t.f.kw || (typeof FORMULA_KW !== "undefined" ? FORMULA_KW[t.id] : []) || []).some(w => q.q.includes(w)));
      if(!L.length) return null;
      const q = L[Math.floor(R.rnd() * L.length)];
      return {q:q.q, opts:q.opts.slice(), a:q.a, ans:q.opts[q.a], steps:(q.exp || "").split(/。(?=.)/).filter(Boolean).map(s => s.replace(/。?$/, "。")), bq:q};
    }
  } else g = t.gen(R);
  const opts = [g.ans];
  (g.wrongs || []).forEach(w => { if(!opts.includes(w) && !/NaN|Infinity|undefined/.test(w)) opts.push(w); });
  let k = 2;
  while(opts.length < 4 && k < 40){ const v = String(g.ans).replace(/-?[\d.]+/, m => { const x = parseFloat(m); return String(x === 0 || Number.isInteger(x) ? x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) : r(x * (k % 2 ? 1 + k / 10 : 1 - k / 20), 2)); }); if(!opts.includes(v) && !/^-/.test(v)) opts.push(v); k++; }
  const sh = R.shuf(opts.slice(0, 4));
  return {q:g.q, table:g.table, cap:g.cap, ans:g.ans, opts:sh, a:sh.indexOf(g.ans), steps:g.steps || []};
}
/* 例題：公式ずかんの項目は、その「使う問題」。表の項目はシード固定で毎回同じ問題 */
function example(t){
  if(t.f) return {q:t.f.ex.q, steps:t.f.ex.steps, ans:t.f.ex.a};
  const x = makeOne(t, seeded(hash(t.id) + 3));
  return {q:x.q, table:x.table, cap:x.cap, steps:x.steps, ans:x.ans};
}
window.CALCBOOK_Q = id => { const t = allTopics().find(x => x.id === id); return t ? makeOne(t) : null; };

if(typeof S === "undefined" || typeof ROUTES === "undefined") return;
const app = document.getElementById("app");
const e = s => esc(String(s));
const st = () => ((S.ui ||= {}).cb ||= {});
const catName = c => (CATS.find(x => x[0] === c) || [, ""])[1];
const exprHTML = s => String(s).split("／").map(x => `<span class="fx-line">${e(x.trim()).replace(/(＝|×|÷|＋|−)/g, '<b class="fx-op">$1</b>')}</span>`).join("");
const tableHTML = (tb, cap) => tb ? `<div class="cb-tablewrap"><table class="cb-table"><thead><tr>${tb.head.map(h => `<th>${e(h)}</th>`).join("")}</tr></thead><tbody>${tb.rows.map(rw => `<tr>${rw.map((c, i) => i === 0 ? `<th>${e(c)}</th>` : `<td>${e(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>${cap ? `<p class="small muted">${e(cap)}</p>` : ""}</div>` : "";
const status = t => { const s = st()[t.id]; return !s ? {cls:"", txt:"未"} : s.clr ? {cls:"ok", txt:"クリア"} : {cls:"go", txt:`${s.ok}/${s.n}`}; };
const V = {fig:"all", cat:"all"};

/* ---------- 一覧 ---------- */
function renderHub(){
  const L = allTopics(), cleared = L.filter(t => st()[t.id]?.clr).length;
  app.innerHTML = pageHead("計算・読み取り 総まとめ", "計算する問題と、表・図から読み取る問題を、ここにぜんぶ集めました。", "happy");
  const p = document.createElement("section");
  p.className = "panel cb-hub";
  const list = L.filter(t => (V.fig === "all" || (V.fig === "table" ? t.fig !== "計算" : V.fig === "calc" ? t.fig === "計算" : !st()[t.id]?.clr)) && (V.cat === "all" || t.cat === V.cat));
  p.innerHTML = `<ol class="cb-flow"><li><b>① 公式</b><span>式と、なぜその式になるか</span></li><li><b>② 例題</b><span>解き方を1行ずつ見る</span></li><li><b>③ 自分で解く</b><span>数字が毎回変わる4択。3問連続正解でクリア</span></li></ol>
    <div class="cb-prog"><div class="row between"><b>クリア ${cleared} / ${L.length}</b><span class="small muted">表・図の読み取り ${L.filter(t => t.fig !== "計算").length}種類・計算 ${L.filter(t => t.fig === "計算").length}種類</span></div><div class="bar rm-bar"><i style="width:${Math.round(cleared / L.length * 100)}%"></i></div></div>
    <div class="row cb-acts"><button type="button" class="btn primary" data-mix>ランダム10問で腕だめし</button>${(() => { const nx = L.find(t => !st()[t.id]?.clr); return nx ? `<button type="button" class="btn" data-open="${nx.id}">続きから：${e(nx.name)}</button>` : ""; })()}</div>
    <div class="chips cb-chips">${[["all","すべて"],["table","表・図を読む"],["calc","計算する"],["todo","まだクリアしていない"]].map(([k, l]) => `<button type="button" class="chip" data-fig="${k}" aria-pressed="${V.fig === k}">${l}</button>`).join("")}</div>
    <div class="chips cb-chips">${[["all","全分野"], ...CATS].map(([k, l]) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="${V.cat === k}">${l}</button>`).join("")}</div>
    ${CATS.map(([c, cn]) => { const g = list.filter(t => t.cat === c); return g.length ? `<h3 class="cb-cat">${cn}<span class="small muted">${g.length}</span></h3><div class="cb-list">${g.map(t => { const s = status(t); return `<button type="button" class="cb-item" data-open="${t.id}"><span class="cb-fig ${t.fig === "計算" ? "c" : "t"}">${t.fig}</span><span class="cb-name">${e(t.name)}</span><span class="cb-st ${s.cls}">${s.txt}</span></button>`; }).join("")}</div>` : ""; }).join("") || `<p class="small muted">この条件の項目はありません。</p>`}`;
  app.appendChild(p);
  p.querySelectorAll("[data-fig]").forEach(b => b.onclick = () => { V.fig = b.dataset.fig; renderHub(); });
  p.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { V.cat = b.dataset.cat; renderHub(); });
  p.querySelectorAll("[data-open]").forEach(b => b.onclick = () => go("#calcbook-" + b.dataset.open));
  p.querySelector("[data-mix]").onclick = () => mixRun(p);
}

/* ---------- 1つの項目：①公式 ②例題 ③自分で解く ---------- */
function renderTopic(id){
  const L = allTopics(), i = L.findIndex(x => x.id === id), t = L[i];
  if(!t){ renderHub(); return; }
  const ex = example(t), f = t.f;
  app.innerHTML = pageHead(t.name, `${catName(t.cat)}・${t.fig === "計算" ? "計算する問題" : "表・図から読み取る問題"}`, "think");
  const p = document.createElement("section");
  p.className = "panel cb-topic";
  const L0 = f && typeof FORMULA_LV !== "undefined" ? FORMULA_LV[f.lv] : null;
  p.innerHTML = `<div class="row cb-back"><button type="button" class="btn" data-hub>← 一覧へ</button><span class="small muted">${i + 1} / ${L.length}</span></div>
    <h3 class="cb-h"><span class="cb-no">1</span>公式・考え方${L0 ? `<span class="fm-lv ${L0.cls}">${L0.mark} ${L0.label}</span>` : ""}</h3>
    <div class="fm-expr">${exprHTML(f ? f.expr : t.expr)}</div>
    ${f && typeof FIG !== "undefined" && FIG[f.id] ? `<div class="fm-figbox">${FIG[f.id]}</div>` : ""}
    <dl class="fm-dl">${f ? `<dt>使う場面</dt><dd>${e(f.when)}</dd>` : ""}<dt>なぜこうなる？</dt><dd>${e(f ? f.why : t.why)}</dd></dl>
    <p class="fm-trap"><b>よくある間違い</b>${e(f ? f.trap : t.trap)}</p>
    <h3 class="cb-h"><span class="cb-no">2</span>例題</h3>
    <div class="cb-ex"><p class="cb-q">${e(ex.q)}</p>${tableHTML(ex.table, ex.cap)}<div class="cb-steps"></div></div>
    <h3 class="cb-h"><span class="cb-no">3</span>自分で解く<span class="small muted">（数字が毎回変わります・3問連続正解でクリア）</span></h3>
    <div class="cb-try"><button type="button" class="btn primary wide" data-try>問題を出す</button></div>
    ${typeof lvHTML === "function" ? lvHTML((f ? "f:" : "c:") + t.id, true) : ""}
    <div class="row between cb-nav">${i > 0 ? `<button type="button" class="btn" data-go2="${L[i - 1].id}">← ${e(L[i - 1].name)}</button>` : "<span></span>"}${i < L.length - 1 ? `<button type="button" class="btn" data-go2="${L[i + 1].id}">${e(L[i + 1].name)} →</button>` : ""}</div>`;
  app.appendChild(p);
  const sb = p.querySelector(".cb-steps");
  sb.appendChild(stepper({list:[...ex.steps, `答え：${ex.ans}`]}, "解き方を1行ずつ見る"));
  p.querySelector("[data-hub]").onclick = () => go("#calcbook");
  p.querySelectorAll("[data-go2]").forEach(b => b.onclick = () => go("#calcbook-" + b.dataset.go2));
  p.querySelector("[data-try]").onclick = () => tryRun(t, p.querySelector(".cb-try"));
}
function record(t, ok){
  const s = st()[t.id] ||= {n:0, ok:0, st:0};
  s.n++; if(ok){ s.ok++; s.st++; } else s.st = 0;
  let cleared = false;
  if(s.st >= 3 && !s.clr){ s.clr = 1; cleared = true; if(typeof gainXP === "function") gainXP(10); }
  if(!ok && typeof lvSet === "function") lvSet((t.f ? "f:" : "c:") + t.id, 1);
  if(typeof save === "function") save();
  return cleared;
}
function tryRun(t, area){
  const draw = () => {
    const x = makeOne(t);
    if(!x){ area.innerHTML = `<p class="small muted">この項目の練習問題は準備中です。</p>`; return; }
    const s = st()[t.id];
    area.innerHTML = `<p class="small muted">連続正解 ${s?.st || 0} / 3${s?.clr ? "・クリア済み" : ""}</p>`;
    const qh = `${e(x.q)}${tableHTML(x.table, x.cap)}`;
    area.appendChild(quiz(qh, x.opts.map(e), x.a, ok => {
      if(x.bq && typeof rec === "function") rec(x.bq, ok);
      const cl = record(t, ok);
      if(cl){ toast("クリア！ 3問連続正解"); if(typeof confetti === "function") confetti(); }
      nx.hidden = false;
      return ok ? (cl ? `<p class="small"><b>この項目をクリアしました。</b>次の項目へ進もう。</p>` : "") : `<p class="small">上の①公式と②例題をもう一度見てから、次の問題へ。この項目は「また見たい」に入れました。</p>`;
    }, `<ol class="fm-steps">${x.steps.map(s => `<li>${e(s)}</li>`).join("")}</ol><p>答え：<b>${e(x.ans)}</b></p>`));
    const nx = document.createElement("button");
    nx.type = "button"; nx.className = "btn wide"; nx.textContent = "次の問題（数字を変えて）"; nx.hidden = true; nx.onclick = draw;
    area.appendChild(nx);
  };
  draw();
}
/* ---------- ランダム10問 ---------- */
function mixRun(panel){
  const L = shuffle(allTopics().slice()).filter(t => !t.f || (typeof FORMULA_GEN !== "undefined" && FORMULA_GEN[t.id])).slice(0, 10);
  let i = 0, right = 0;
  const box = document.createElement("section");
  box.className = "panel cb-mix";
  panel.before(box);
  const step = () => {
    if(i >= L.length){
      box.innerHTML = `<h3>結果：${right} / ${L.length}問</h3><p class="small muted">間違えた項目は一覧から開いて、①公式と②例題を見直そう。</p><div class="row"><button type="button" class="btn primary" data-again>もう10問</button><button type="button" class="btn" data-close>閉じる</button></div>`;
      box.querySelector("[data-again]").onclick = () => { box.remove(); mixRun(panel); };
      box.querySelector("[data-close]").onclick = () => renderHub();
      return;
    }
    const t = L[i], x = makeOne(t);
    if(!x){ i++; step(); return; }
    box.innerHTML = `<div class="row between"><b>${i + 1} / ${L.length}</b><span class="small muted">${e(t.name)}</span></div>`;
    box.appendChild(quiz(`${e(x.q)}${tableHTML(x.table, x.cap)}`, x.opts.map(e), x.a, ok => { if(ok) right++; record(t, ok); nb.hidden = false; return `<button type="button" class="btn small" data-open-t="${t.id}">この項目の公式と例題を見る</button>`; },
      `<ol class="fm-steps">${x.steps.map(s => `<li>${e(s)}</li>`).join("")}</ol><p>答え：<b>${e(x.ans)}</b></p>`));
    const nb = document.createElement("button");
    nb.type = "button"; nb.className = "btn primary wide"; nb.textContent = i + 1 < L.length ? "次へ" : "結果を見る"; nb.hidden = true;
    nb.onclick = () => { i++; step(); box.scrollIntoView({block:"start"}); };
    box.appendChild(nb);
  };
  box.addEventListener("click", ev => { const b = ev.target.closest("[data-open-t]"); if(b) go("#calcbook-" + b.dataset.openT); });
  step();
  box.scrollIntoView({block:"start"});
}

ROUTES.calcbook = renderHub;
/* #calcbook-◯◯ は app.js の render() がここへ振り分ける */
ROUTES["calcbook-topic"] = () => renderTopic(location.hash.slice(10));
window.CALCBOOK_OPEN = id => go("#calcbook-" + id);

if(typeof MENU !== "undefined"){
  const k = MENU.findIndex(m => m.go === "#formula");
  MENU.splice(k < 0 ? MENU.length : k + 1, 0, {go:"#calcbook", icon:"算", title:"計算・読み取り 総まとめ", color:"#b45309", sub:() => { const L = allTopics(); return `${L.length}種類・公式→例題→自分で解く（クリア ${L.filter(t => st()[t.id]?.clr).length}）`; }});
}
})();
