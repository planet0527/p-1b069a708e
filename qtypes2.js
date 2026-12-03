/* 問題の種類（第2弾）
   ・正式名称：略語 → 英語の正式名称
   ・意味→略語：意味 → 略語
   ・使われる場面：利用シーンの文章 → 用語（用語名は〇〇で隠す）
   ・覚え方：用語ずかんの「覚え方」→ 用語
   ・順番：手順や流れの正しい順番 */
(() => {
if(typeof QBANK === "undefined") return;
const TC2SECX = {ai:"basic", basic:"basic", hw:"hw", sys:"sys", db:"db", nw:"nw", sec:"sec", dev:"dev", mgmt:"mgmt", st:"st", law:"st"};
const pickOthers = (arr, i, ok, steps = [7, 23, 61, 97, 131, 17, 43, 89, 5, 11]) => {
  const out = [];
  for(const s of steps){ const c = arr[(i + s) % arr.length]; if(c !== arr[i] && ok(c, out)) out.push(c); if(out.length === 3) break; }
  return out;
};
const first = s => { const m = String(s).match(/^.*?。/); return m ? m[0] : String(s); };

/* ---------- 正式名称・意味→略語 ---------- */
if(typeof GLOSS !== "undefined"){
  const keys = Object.keys(GLOSS);
  const secOf = k => (QBANK.find(q => q.kind === "abbr" && q.q === `【略語】「${k}」の意味は？`) || {}).sec || null;
  keys.forEach((k, i) => {
    const [full, mean] = GLOSS[k];
    if(!full || full.toUpperCase() === k.toUpperCase()) return;
    const others = pickOthers(keys, i, (c, out) => GLOSS[c][0] && GLOSS[c][0] !== full && !out.some(o => GLOSS[o][0] === GLOSS[c][0]));
    if(others.length < 3) return;
    const opts = [full, ...others.map(o => GLOSS[o][0])];
    const why = Object.fromEntries([[full, `${k}：${mean}。`], ...others.map(o => [GLOSS[o][0], `${o}：${GLOSS[o][1]}。`])]);
    QBANK.push({sec:secOf(k), kind:"full", q:`【正式名称】「${k}」は何の略？`, opts, a:0, exp:`${k} ＝ ${full}（${mean}）。`, why});
  });
  keys.forEach((k, i) => {
    const [full, mean] = GLOSS[k];
    if(!mean || mean.toUpperCase().includes(k.toUpperCase())) return;
    const others = pickOthers(keys, i, (c, out) => GLOSS[c][1] && GLOSS[c][1] !== mean && !out.includes(c));
    if(others.length < 3) return;
    const opts = [k, ...others];
    const why = Object.fromEntries([[k, `${full}：${mean}。`], ...others.map(o => [o, `${GLOSS[o][0]}：${GLOSS[o][1]}。`])]);
    QBANK.push({sec:secOf(k), kind:"abbr2", q:`【意味→略語】「${mean}」を表す略語は？`, opts, a:0, exp:`${k}（${full}）。`, why});
  });
}

/* ---------- 使われる場面・覚え方 ---------- */
if(typeof TERMS !== "undefined"){
  const byCat = {};
  TERMS.forEach(t => (byCat[t.c] ||= []).push(t));
  const mask = (text, t) => {
    let s = String(text);
    const names = [t.t, ...t.t.split(/[・と（）()\s／/]/).filter(x => x.length >= 2)];
    names.sort((a, b) => b.length - a.length).forEach(n => { s = s.split(n).join("〇〇"); });
    return s;
  };
  const leaks = (text, t) => t.t.split(/[・と（）()\s／/]/).filter(x => x.length >= 2).some(n => String(text).includes(n)) || String(text).includes(t.t);
  const makeOpts = t => {
    const pool = byCat[t.c], i = pool.indexOf(t);
    const others = pickOthers(pool, i, (c, out) => c.t !== t.t && !out.some(o => o.t === c.t), [1, 3, 5, 7, 2, 4, 6, 9, 11, 13]);
    return others.length < 3 ? null : others;
  };
  const whyOf = (t, others) => Object.fromEntries([[t.t, first(t.d)], ...others.map(o => [o.t, first(o.d)])]);
  if(typeof TERM_USAGE !== "undefined"){
    TERMS.forEach(t => {
      const u = TERM_USAGE[t.t];
      if(!u) return;
      const [scene, body] = Array.isArray(u) ? u : [u.scene || "", u.example || u.text || ""];
      if(!body) return;
      const others = makeOpts(t); if(!others) return;
      const text = `${scene ? "（" + mask(scene, t) + "）" : ""}${mask(body, t)}`;
      QBANK.push({sec:TC2SECX[t.c] || null, kind:"scene", q:`【使われる場面】${text}　${text.includes("〇〇") ? "〇〇に当てはまる用語は？" : "この場面で使われている用語は？"}`,
        opts:[t.t, ...others.map(o => o.t)], a:0, exp:`${t.t}：${t.d}`, why:whyOf(t, others)});
    });
  }
  TERMS.forEach(t => {
    if(!t.k || leaks(t.k, t)) return;
    const others = makeOpts(t); if(!others) return;
    QBANK.push({sec:TC2SECX[t.c] || null, kind:"point", q:`【覚え方】「${t.k}」は、どの用語の覚え方？`,
      opts:[t.t, ...others.map(o => o.t)], a:0, exp:`${t.t}：${t.d} 覚え方：${t.k}`, why:whyOf(t, others)});
  });
}

/* ---------- 順番 ---------- */
const ORDERS = [
 ["mgmt","システム監査の流れ",["監査計画","予備調査","本調査","評価・結論","監査報告","フォローアップ"]],
 ["nw","DHCPでIPアドレスをもらう流れ",["DISCOVER（探す）","OFFER（提案）","REQUEST（申込み）","ACK（承認）"]],
 ["nw","TCPの接続確立（3ウェイハンドシェイク）",["SYN","SYN＋ACK","ACK","データ送信"]],
 ["nw","OSI参照モデルの層（下の層から）",["物理層","データリンク層","ネットワーク層","トランスポート層","セッション層","プレゼンテーション層","アプリケーション層"]],
 ["nw","Webサイトを開くときの流れ",["DNSで名前解決","TCPで接続","TLSで暗号化の準備","HTTPでページを要求"]],
 ["dev","システム開発の工程",["要件定義","外部設計","内部設計","プログラミング","単体テスト","結合テスト","システムテスト","運用テスト"]],
 ["dev","コンパイラの処理",["字句解析","構文解析","意味解析","最適化","コード生成"]],
 ["dev","スクラムのスプリントの流れ",["スプリント計画","開発とデイリースクラム","スプリントレビュー","スプリントレトロスペクティブ"]],
 ["basic","アナログ音声をデジタルにする手順",["標本化","量子化","符号化"]],
 ["basic","データの散らばりを求める手順",["平均を求める","平均との差を求める","差を2乗して平均する（分散）","平方根をとる（標準偏差）"]],
 ["hw","CPUが命令を実行する流れ",["命令の取出し（フェッチ）","命令の解読（デコード）","オペランドの読出し","実行","結果の書込み"]],
 ["hw","記憶装置（アクセスが速い順）",["レジスタ","キャッシュメモリ","主記憶","SSD","HDD"]],
 ["sec","リスクマネジメントの流れ",["リスクの特定","リスクの分析","リスクの評価","リスクへの対応"]],
 ["sec","デジタル署名の流れ",["送信者が本文のハッシュ値を作る","送信者の秘密鍵で署名を作る","受信者が送信者の公開鍵で署名を確かめる","受信者が求めたハッシュ値と比べる"]],
 ["sec","PDCAサイクル（ISMSなど）",["Plan（計画）","Do（実行）","Check（評価）","Act（改善）"]],
 ["db","正規化の段階",["非正規形","第1正規形","第2正規形","第3正規形"]],
 ["db","ディスク障害からの回復",["新しいディスクに交換する","バックアップから復元する","更新後ログでロールフォワードする","処理を再開する"]],
 ["mgmt","ITサービスの変更の流れ",["変更要求","影響の評価","変更の承認","リリース（本番への展開）"]],
 ["mgmt","プロジェクトマネジメントのプロセス群",["立上げ","計画","実行","監視・コントロール","終結"]],
 ["mgmt","インシデントが起きたときの流れ",["検知・記録","分類と優先度付け","調査と診断","解決・復旧","終了（クローズ）"]],
 ["st","購買行動モデルAIDMA",["Attention（注意）","Interest（関心）","Desire（欲求）","Memory（記憶）","Action（行動）"]],
 ["st","購買行動モデルAISAS",["Attention（注意）","Interest（関心）","Search（検索）","Action（行動）","Share（共有）"]],
 ["st","プロダクトライフサイクル",["導入期","成長期","成熟期","衰退期"]],
 ["st","損益計算書の利益（上から）",["売上総利益","営業利益","経常利益","税引前当期純利益","当期純利益"]],
 ["sysst","システム化の流れ",["経営戦略","情報システム戦略","システム化計画","要件定義"]],
 ["sysst","システムの調達の流れ",["RFI（情報提供依頼）","RFP（提案依頼）","提案書の評価・選定","契約"]],
 ["nw","TCP/IPの4階層（下の層から）",["ネットワークインタフェース層","インターネット層","トランスポート層","アプリケーション層"]],
 ["nw","メールが届くまで",["送信者のメールソフト","送信側のメールサーバ（SMTP）","受信側のメールサーバ","受信者がPOP3やIMAPで受け取る"]],
 ["sec","TLSで安全な通信を始める流れ",["サーバ証明書を受け取る","証明書を認証局の公開鍵で確かめる","共通鍵の素を公開鍵で暗号化して送る","共通鍵で暗号化して通信する"]],
 ["sec","標的型攻撃の進み方（サイバーキルチェーン）",["偵察","武器化","配送","攻撃","インストール","遠隔操作","目的の実行"]],
 ["sec","インシデント対応の流れ",["検知・報告","初動対応（被害の拡大を防ぐ）","原因の調査","復旧","再発防止策"]],
 ["db","SQLのSELECT文が処理される順番",["FROM","WHERE","GROUP BY","HAVING","SELECT","ORDER BY"]],
 ["hw","プログラムが実行できるまで",["ソースコード","コンパイル（目的プログラム）","リンク（ロードモジュール）","ロード（主記憶へ）","実行"]],
 ["hw","プロセスの状態の移り変わり（はじめから）",["生成","実行可能","実行","待ち","実行可能に戻る","終了"]],
 ["basic","2進数を10進数に直す手順",["右端の桁から重み1・2・4・8…を付ける","1が立っている桁の重みを選ぶ","選んだ重みをすべて足す"]],
 ["dev","テストの工程（V字モデル・小さい単位から）",["単体テスト","結合テスト","システムテスト","運用テスト（受入れテスト）"]],
 ["dev","オブジェクト指向での設計の流れ",["現実のものをクラスとして洗い出す","クラスの属性と操作を決める","クラス同士の関係（継承・集約）を決める","シーケンス図でやり取りを確かめる"]],
 ["mgmt","システム監査で報告まで（監査人の作業）",["監査証拠を集める","監査調書にまとめる","評価して結論を出す","監査報告書を経営者に出す"]],
 ["mgmt","事業継続計画（BCP）の進め方",["重要な業務を洗い出す","業務が止まったときの影響を分析する","目標の復旧時間を決める","代替手段を準備する","訓練と見直し"]],
 ["st","会社のお金の流れ（決算書の作り方）",["日々の取引を記録する","試算表をつくる","決算整理をする","貸借対照表・損益計算書をつくる"]],
 ["sysst","SWOT分析からの戦略づくり",["内部の強み・弱みを洗い出す","外部の機会・脅威を洗い出す","組み合わせて戦略を考える（クロスSWOT）"]]
];
window.ORDERS_LIST = ORDERS;
ORDERS.forEach(([sec, label, steps]) => {
  const n = steps.length, ok = steps.join(" → ");
  const swaps = [];
  for(let j = 0; j < n - 1 && swaps.length < 3; j += Math.max(1, Math.floor((n - 1) / 3))){
    const s = steps.slice(); [s[j], s[j + 1]] = [s[j + 1], s[j]];
    swaps.push([s.join(" → "), steps[j], steps[j + 1]]);
  }
  if(swaps.length < 3){ const s = steps.slice().reverse(); swaps.push([s.join(" → "), "", ""]); }
  const opts = [ok, ...swaps.slice(0, 3).map(x => x[0])];
  if(new Set(opts).size !== opts.length) return;
  const why = Object.fromEntries([[ok, "正しい順番。"], ...swaps.slice(0, 3).map(([o, a, b]) => [o, a ? `「${a}」と「${b}」の順番が逆。` : "全体が逆の順番。"])]);
  QBANK.push({sec, kind:"order", q:`【順番】${label}の正しい順番は？`, opts, a:0, exp:`正しい順番：${ok}`, why});
});

assignGenIds();
})();
