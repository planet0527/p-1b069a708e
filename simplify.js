/* ホームをすっきりさせる
   「今日やること」には、いちばん大事なもの（今日のひと押し・今日の解き直し・まずはこれだけ）だけを出し、
   おすすめ・ミッション・今日の1問は「ほかにできること」にまとめる。 */
(() => {
if(typeof ROUTES === "undefined" || !ROUTES.home) return;
const app = document.getElementById("app");
const base = ROUTES.home;
ROUTES.home = function(){
  base.apply(this, arguments);
  const today1 = [...app.querySelectorAll(".block")].find(b => b.querySelector(".block-h h2")?.textContent === "今日やること");
  if(!today1 || today1.querySelector(".more-today")) return;
  const extras = [...today1.children].filter(c => c.matches(".rec-card") || c.classList.contains("daily") || /今日のミッション/.test(c.querySelector("h2")?.textContent || ""));
  if(!extras.length) return;
  const ms = extras.find(c => /今日のミッション/.test(c.querySelector("h2")?.textContent || ""));
  const msPill = ms?.querySelector(".pill")?.textContent || "";
  const parts = [ms ? `ミッション ${msPill}` : "", extras.some(c => c.classList.contains("daily")) ? "今日の1問" : "", extras.some(c => c.matches(".rec-card")) ? "おすすめ" : ""].filter(Boolean);
  const det = document.createElement("details");
  det.className = "more-today";
  if(S.ui?.moreToday) det.open = true;
  det.innerHTML = `<summary><b>ほかにできること</b><span class="small muted">${parts.join("・")}</span></summary>`;
  const inner = document.createElement("div");
  inner.className = "more-today-in";
  extras.forEach(c => inner.appendChild(c));
  det.appendChild(inner);
  det.addEventListener("toggle", () => { S.ui ||= {}; S.ui.moreToday = det.open; save(); });
  today1.appendChild(det);
};
})();
