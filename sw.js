/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v172";
const FILES = ["./","index.html","data.js?v=172","visuals.js?v=172","glossary.js?v=172","terms.js?v=172","terms2.js?v=172","terms3.js?v=172","terms4.js?v=172","terms5.js?v=172","terms6.js?v=172","dbterms.js?v=172","easy.js?v=172","usage.js?v=172","lessons2.js?v=172","guide.js?v=172","questions.js?v=172","distinguish.js?v=172","qtypes.js?v=172","qtypes2.js?v=172","qtypes3.js?v=172","whynotes.js?v=172","balance.js?v=172","app.js?v=172","extras.js?v=172","learn.js?v=172","layout.js?v=172","reference.js?v=172","polish.js?v=172","learn2.js?v=172","polish2.js?v=172","motivation.js?v=172","beginner.js?v=172","firststeps.js?v=172","simplify.js?v=172","custom.js?v=172","features.js?v=172","features2.js?v=172","game2.js?v=172","body.js?v=172","summary.js?v=172","understand.js?v=172","origin.js?v=172","qtypes4.js?v=172","play.js?v=172","formula.js?v=172","roadmap.js?v=172","patterns.js?v=172","calcbook.js?v=172","gamerank.js?v=172","juice.js?v=172","jump.js?v=172","motion.js?v=172","motion2.js?v=172","motion3.js?v=172","motion4.js?v=172","motion5.js?v=172","motion6.js?v=172","motion7.js?v=172","qpolish.js?v=172","rank.js?v=172","explain.js?v=172","termjump.js?v=172","menugroups.js?v=172", "newbie.js?v=172", "ipguide.js?v=172", "qmore.js?v=172", "sync.js?v=172", "misses.js?v=172", "altsol.js?v=172", "treefig.js?v=172", "figexplain.js?v=172","calcplus.js?v=172","whyplus.js?v=172", "yomi.js?v=172", "qrcode.js?v=172","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

