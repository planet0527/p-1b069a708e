/* 問題の種類を増やす（既存のデータから自動でつくる）
   ・説明を選ぶ：用語 → 正しい説明を選ぶ（「用語の区別」の逆向き）
   ・○×：説明が正しいかを判断する
   ・略語：略語 → 意味を選ぶ
   ・計算：オリジナル問題のうち、数値を答える問題だけ
   どれも並び順を固定して、IDが毎回同じになるようにしている。 */
(() => {
if(typeof QBANK === "undefined") return;
const TC2SECX = {ai:"basic", basic:"basic", hw:"hw", sys:"sys", db:"db", nw:"nw", sec:"sec", dev:"dev", mgmt:"mgmt", st:"st", law:"st"};

/* ---------- 説明を選ぶ・○× ---------- */
if(typeof DIFF_GROUPS !== "undefined"){
  DIFF_GROUPS.forEach(g => {
    const n = g.items.length;
    g.items.forEach(([name, def], k) => {
      const mates = [1, 2, 3].map(d => g.items[(k + d) % n]).slice(0, Math.min(3, n - 1));
      const opts = [def, ...mates.map(m => m[1])];
      const why = Object.fromEntries([[def, `「${name}」の説明。`], ...mates.map(([nm, df]) => [df, `「${nm}」の説明。`])]);
      QBANK.push({sec:g.sec, kind:"rev", q:`【${g.label}】「${name}」の説明として正しいものは？`, opts, a:0, exp:`${name}：${def}。`, why});
    });
  });
  DIFF_GROUPS.forEach(g => {
    const n = g.items.length;
    g.items.forEach(([name, def], k) => {
      const truth = k % 2 === 0;
      const other = g.items[(k + 1) % n];
      const shown = truth ? def : other[1];
      const T = "○ 正しい", F = "× 誤り";
      const why = truth
        ? {[T]:`正しい。「${name}」は${def}。`, [F]:`この説明は「${name}」のもので、誤りではない。`}
        : {[T]:`この説明は「${other[0]}」のもの。「${name}」の説明ではない。`, [F]:`正しくは、「${name}」は${def}。`};
      QBANK.push({sec:g.sec, kind:"tf", q:`【○×】「${name}」の説明として正しい？ ── 「${shown}」`, opts:[T, F], a: truth ? 0 : 1,
        exp: truth ? `正しい。${name}：${def}。` : `誤り。これは「${other[0]}」の説明。${name}：${def}。`, why});
    });
  });
}

/* ---------- 略語 ---------- */
if(typeof GLOSS !== "undefined"){
  const keys = Object.keys(GLOSS), N = keys.length;
  const ABBR_SEC = {"GHz": "basic", "LIFO": "basic", "FIFO": "basic", "AND": "basic", "OR": "basic", "XOR": "basic", "NOT": "basic", "ASCII": "basic", "UTF-8": "basic", "BCD": "basic", "PCM": "basic", "CPU": "hw", "OS": "hw", "RAM": "hw", "ROM": "hw", "DRAM": "hw", "SRAM": "hw", "USB": "hw", "BLE": "hw", "GPS": "hw", "MTBF": "sys", "MTTR": "sys", "RAID0": "sys", "RAID1": "sys", "RAID5": "sys", "SaaS": "sys", "PaaS": "sys", "IaaS": "sys", "DaaS": "sys", "SQL": "db", "DBMS": "db", "AVG": "db", "SUM": "db", "DDL": "db", "DML": "db", "OSI": "nw", "MAC": "nw", "L2": "nw", "LAN": "nw", "WAN": "nw", "HTTP": "nw", "HTTPS": "nw", "SMTP": "nw", "POP3": "nw", "IMAP": "nw", "NTP": "nw", "SSH": "nw", "FTP": "nw", "SNMP": "nw", "SSID": "nw", "MIME": "nw", "HTML": "nw", "XSS": "sec", "DDoS": "sec", "CA": "sec", "PKI": "sec", "SSL": "sec", "WPA3": "sec", "SPF": "sec", "DKIM": "sec", "DMARC": "sec", "SIEM": "sec", "OTP": "sec", "FIDO": "sec", "APT": "sec", "XP": "dev", "TDD": "dev", "UI": "dev", "GPL": "dev", "SPOC": "mgmt", "PERT": "mgmt", "PMBOK": "mgmt", "ITIL": "mgmt", "SLO": "mgmt", "SLI": "mgmt", "SPI": "mgmt", "IT": "sysst", "SOA": "sysst", "EA": "sysst", "ERP": "sysst", "CRM": "sysst", "SFA": "sysst", "SCM": "sysst", "RFQ": "sysst", "NDA": "sysst", "AR": "sysst", "VR": "sysst", "MR": "sysst", "QC": "st", "ABC": "st", "PDCA": "st", "KSF": "st", "ROE": "st", "ROA": "st", "LTV": "st", "4P": "st", "4C": "st", "AIDMA": "st", "AISAS": "st", "TOB": "st", "MBO": "st", "B2B": "st", "B2C": "st", "C2C": "st", "EC": "st", "EOQ": "st", "JIT": "st", "MRP": "st", "CAD": "st", "CAM": "st", "POS": "st", "SDGs": "st", "JIS": "st", "ISO": "st", "IEC": "st", "IEEE": "st", "IETF": "st", "W3C": "st"};
  const secOfAbbr = k => {
    if(ABBR_SEC[k]) return ABBR_SEC[k];
    if(typeof TERMS === "undefined") return null;
    const full = (GLOSS[k][0] || "").toLowerCase();
    const t = TERMS.find(t => t.t === k || t.t.split(/[・と（）()\s]/).includes(k)) || TERMS.find(t => full && String(t.y || "").toLowerCase().includes(full));
    return t ? TC2SECX[t.c] || null : null;
  };
  const near = (a, b) => a === b || (a.length >= 6 && b.length >= 6 && a.slice(0, 6) === b.slice(0, 6));
  keys.forEach((k, i) => {
    const [full, mean] = GLOSS[k];
    if(!mean) return;
    const picks = [];
    for(const step of [7, 23, 61, 97, 131, 17, 43, 89]){
      const c = keys[(i + step) % N];
      if(c !== k && GLOSS[c][1] && !near(GLOSS[c][1], mean) && !picks.some(p => near(GLOSS[p][1], GLOSS[c][1]))) picks.push(c);
      if(picks.length === 3) break;
    }
    if(picks.length < 3) return;
    const opts = [mean, ...picks.map(p => GLOSS[p][1])];
    const why = Object.fromEntries([[mean, `${k}（${full}）。`], ...picks.map(p => [GLOSS[p][1], `${p}（${GLOSS[p][0]}）。`])]);
    QBANK.push({sec:secOfAbbr(k), kind:"abbr", q:`【略語】「${k}」の意味は？`, opts, a:0, exp:`${k} ＝ ${full}。${mean}。`, why});
  });
}

QBANK.forEach((x, i) => { if(!x.id) x.id = "b:" + i; });

/* ---------- 計算問題の目印 ---------- */
const numeric = opts => opts.every(o => /^[−\-]?[\d０-９.,，]+\s*[^\s]{0,8}$/.test(String(o).trim()));
QBANK.forEach(q => { if(!q.diff && !q.kind && numeric(q.opts)) q.calcQ = true; });
})();
