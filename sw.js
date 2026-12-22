/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v235";
const FILES = ["./","index.html","data.js?v=235","visuals.js?v=235","glossary.js?v=235","terms.js?v=235","terms2.js?v=235","terms3.js?v=235","terms4.js?v=235","terms5.js?v=235","terms6.js?v=235","dbterms.js?v=235","easy.js?v=235","usage.js?v=235","lessons2.js?v=235","guide.js?v=235","questions.js?v=235","distinguish.js?v=235","distinguish2.js?v=235","distinguish3.js?v=235","distinguish4.js?v=235","distinguish5.js?v=235","distinguish6.js?v=235","distinguish7.js?v=235","distinguish8.js?v=235","distinguish9.js?v=235","distinguish10.js?v=235","distinguish11.js?v=235","distinguish12.js?v=235","distinguish13.js?v=235","distinguish14.js?v=235","distinguish15.js?v=235","distinguish16.js?v=235","termsgame.js?v=235","diffix.js?v=235","qtypes.js?v=235","qtypes2.js?v=235","qtypes3.js?v=235","whynotes.js?v=235","balance.js?v=235","app.js?v=235","extras.js?v=235","learn.js?v=235","layout.js?v=235","reference.js?v=235","polish.js?v=235","learn2.js?v=235","polish2.js?v=235","motivation.js?v=235","beginner.js?v=235","firststeps.js?v=235","simplify.js?v=235","custom.js?v=235","features.js?v=235","features2.js?v=235","game2.js?v=235","body.js?v=235","summary.js?v=235","understand.js?v=235","origin.js?v=235","whygame.js?v=235","qtypes4.js?v=235", "qtypes6.js?v=235","play.js?v=235","formula.js?v=235","roadmap.js?v=235","patterns.js?v=235","calcbook.js?v=235","gamerank.js?v=235","juice.js?v=235","jump.js?v=235","motion.js?v=235","motion2.js?v=235","motion3.js?v=235","motion4.js?v=235","motion5.js?v=235","motion6.js?v=235","motion7.js?v=235","qpolish.js?v=235","rank.js?v=235","explain.js?v=235","termextra.js?v=235","termjump.js?v=235","menugroups.js?v=235", "newbie.js?v=235", "ipguide.js?v=235", "qmore.js?v=235", "sync.js?v=235", "misses.js?v=235", "altsol.js?v=235", "treefig.js?v=235", "figexplain.js?v=235","calcplus.js?v=235","readplus.js?v=235","readplus2.js?v=235","readplus3.js?v=235","readplus4.js?v=235","readplus5.js?v=235","readplus6.js?v=235","readplus7.js?v=235","readplus8.js?v=235","readplus9.js?v=235","readplus10.js?v=235","readplus11.js?v=235","readplus12.js?v=235","readplus13.js?v=235","readplus14.js?v=235","cbgame.js?v=235","hashtable.js?v=235","whyplus.js?v=235","calctips.js?v=235","math.js?v=235", "mathplus.js?v=235", "mathplus2.js?v=235","guidesplit.js?v=235", "acrwords.js?v=235", "yomi.js?v=235", "compare.js?v=235", "qguide.js?v=235", "mathbook.js?v=235", "qrcode.js?v=235","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if(e.request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const navigation = e.request.mode === "navigate";
  const key = navigation ? scope.href : e.request;
  e.respondWith(fetch(e.request).then(response => {
    if(response.ok){
      const copy = response.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(key);
    return response || Response.error();
  }));
});

