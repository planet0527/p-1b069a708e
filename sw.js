/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v239";
const FILES = ["./","index.html","data.js?v=239","visuals.js?v=239","glossary.js?v=239","terms.js?v=239","terms2.js?v=239","terms3.js?v=239","terms4.js?v=239","terms5.js?v=239","terms6.js?v=239","dbterms.js?v=239","easy.js?v=239","usage.js?v=239","lessons2.js?v=239","guide.js?v=239","questions.js?v=239","distinguish.js?v=239","distinguish2.js?v=239","distinguish3.js?v=239","distinguish4.js?v=239","distinguish5.js?v=239","distinguish6.js?v=239","distinguish7.js?v=239","distinguish8.js?v=239","distinguish9.js?v=239","distinguish10.js?v=239","distinguish11.js?v=239","distinguish12.js?v=239","distinguish13.js?v=239","distinguish14.js?v=239","distinguish15.js?v=239","distinguish16.js?v=239","termsgame.js?v=239","diffix.js?v=239","qtypes.js?v=239","qtypes2.js?v=239","qtypes3.js?v=239","whynotes.js?v=239","balance.js?v=239","app.js?v=239","extras.js?v=239","learn.js?v=239","layout.js?v=239","reference.js?v=239","polish.js?v=239","learn2.js?v=239","polish2.js?v=239","motivation.js?v=239","beginner.js?v=239","firststeps.js?v=239","simplify.js?v=239","custom.js?v=239","features.js?v=239","features2.js?v=239","game2.js?v=239","body.js?v=239","summary.js?v=239","understand.js?v=239","origin.js?v=239","whygame.js?v=239","qtypes4.js?v=239", "qtypes6.js?v=239","play.js?v=239","formula.js?v=239","roadmap.js?v=239","patterns.js?v=239","calcbook.js?v=239","gamerank.js?v=239","juice.js?v=239","jump.js?v=239","motion.js?v=239","motion2.js?v=239","motion3.js?v=239","motion4.js?v=239","motion5.js?v=239","motion6.js?v=239","motion7.js?v=239","qpolish.js?v=239","rank.js?v=239","explain.js?v=239","termextra.js?v=239","termjump.js?v=239","menugroups.js?v=239", "newbie.js?v=239", "ipguide.js?v=239", "qmore.js?v=239", "sync.js?v=239", "misses.js?v=239", "altsol.js?v=239", "treefig.js?v=239", "figexplain.js?v=239","calcplus.js?v=239","readplus.js?v=239","readplus2.js?v=239","readplus3.js?v=239","readplus4.js?v=239","readplus5.js?v=239","readplus6.js?v=239","readplus7.js?v=239","readplus8.js?v=239","readplus9.js?v=239","readplus10.js?v=239","readplus11.js?v=239","readplus12.js?v=239","readplus13.js?v=239","readplus14.js?v=239","cbgame.js?v=239","hashtable.js?v=239","whyplus.js?v=239","calctips.js?v=239","math.js?v=239", "mathplus.js?v=239", "mathplus2.js?v=239","guidesplit.js?v=239", "acrwords.js?v=239", "yomi.js?v=239", "compare.js?v=239", "qguide.js?v=239", "mathbook.js?v=239", "balance2.js?v=239", "qrcode.js?v=239","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

