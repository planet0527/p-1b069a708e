/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v167";
const FILES = ["./","index.html","data.js?v=167","visuals.js?v=167","glossary.js?v=167","terms.js?v=167","terms2.js?v=167","terms3.js?v=167","terms4.js?v=167","terms5.js?v=167","terms6.js?v=167","dbterms.js?v=167","easy.js?v=167","usage.js?v=167","lessons2.js?v=167","guide.js?v=167","questions.js?v=167","distinguish.js?v=167","qtypes.js?v=167","qtypes2.js?v=167","qtypes3.js?v=167","whynotes.js?v=167","balance.js?v=167","app.js?v=167","extras.js?v=167","learn.js?v=167","layout.js?v=167","reference.js?v=167","polish.js?v=167","learn2.js?v=167","polish2.js?v=167","motivation.js?v=167","beginner.js?v=167","firststeps.js?v=167","simplify.js?v=167","custom.js?v=167","features.js?v=167","features2.js?v=167","game2.js?v=167","body.js?v=167","summary.js?v=167","understand.js?v=167","origin.js?v=167","qtypes4.js?v=167","play.js?v=167","formula.js?v=167","roadmap.js?v=167","patterns.js?v=167","calcbook.js?v=167","gamerank.js?v=167","juice.js?v=167","jump.js?v=167","motion.js?v=167","motion2.js?v=167","motion3.js?v=167","motion4.js?v=167","motion5.js?v=167","motion6.js?v=167","motion7.js?v=167","qpolish.js?v=167","rank.js?v=167","explain.js?v=167","termjump.js?v=167","menugroups.js?v=167", "newbie.js?v=167", "ipguide.js?v=167", "qmore.js?v=167", "sync.js?v=167", "misses.js?v=167", "altsol.js?v=167", "yomi.js?v=167", "qrcode.js?v=167","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

