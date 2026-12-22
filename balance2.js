/* 正解の位置のかたより直し（あとから作られる問題の分）
   balance.js より後に作られる問題（目的・しくみ・弱点・仲間さがし・数学など）は、正解がいつも1番目になっていた。
   ・数字が並ぶ選択肢：小さい順に並べる（並び順から答えが分からないように）
   ・それ以外：問題ごとに決まった位置へ正解を置く（毎回同じ並びなので記録とずれない） */
(() => {
  if(typeof QBANK === "undefined") return;
  const hash = s => { let h = 0; for(const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
  const SUP = {"⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9","⁻":"-"};
  const val = o => {
    let s = String(o).replace(/<[^>]+>/g, "").replace(/[,，]/g, "").replace(/−/g, "-").replace(/^約/, "").trim();
    const p = /^(-?\d+(?:\.\d+)?)\s*[×x]\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/.exec(s);
    if(p) return +p[1] * Math.pow(10, +p[2].replace(/./g, c => SUP[c] ?? ""));
    const pw = /^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/.exec(s); if(pw) return Math.pow(+pw[1], +pw[2].replace(/./g, c => SUP[c] ?? ""));
    const f = /^(-?\d+)\/(\d+)/.exec(s); if(f) return +f[1] / +f[2];
    const m = /^-?\d+(?:\.\d+)?/.exec(s); return m ? +m[0] : NaN;
  };
  const LATE = new Set(["purpose", "idea", "weak", "mate", "math"]);
  const fix = q => {
    if(!q || !Array.isArray(q.opts) || q.a == null || q.opts.length < 3) return;
    const right = q.opts[q.a];
    const vs = q.opts.map(val);
    if(vs.every(v => Number.isFinite(v)) && new Set(vs).size === vs.length){
      const o = q.opts.map((x, i) => [x, vs[i]]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      q.opts = o; q.a = o.indexOf(right); return;
    }
    const n = q.opts.length, to = hash(q.id || q.q) % n;
    if(to === q.a) return;
    const o = q.opts.slice(); [o[q.a], o[to]] = [o[to], o[q.a]]; q.opts = o; q.a = to;
  };
  QBANK.forEach(q => { if(LATE.has(q.kind) || q.mathx) fix(q); });
  window.BALANCE_LATE = fix;
})();
