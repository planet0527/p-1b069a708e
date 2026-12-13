/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v135";
const FILES = ["./","index.html","data.js?v=135","visuals.js?v=135","glossary.js?v=135","terms.js?v=135","terms2.js?v=135","terms3.js?v=135","dbterms.js?v=135","easy.js?v=135","usage.js?v=135","lessons2.js?v=135","guide.js?v=135","questions.js?v=135","distinguish.js?v=135","qtypes.js?v=135","qtypes2.js?v=135","qtypes3.js?v=135","whynotes.js?v=135","balance.js?v=135","app.js?v=135","extras.js?v=135","learn.js?v=135","layout.js?v=135","reference.js?v=135","polish.js?v=135","learn2.js?v=135","polish2.js?v=135","motivation.js?v=135","beginner.js?v=135","firststeps.js?v=135","simplify.js?v=135","custom.js?v=135","features.js?v=135","features2.js?v=135","game2.js?v=135","body.js?v=135","summary.js?v=135","understand.js?v=135","origin.js?v=135","qtypes4.js?v=135","play.js?v=135","formula.js?v=135","roadmap.js?v=135","patterns.js?v=135","gamerank.js?v=135","juice.js?v=135","jump.js?v=135","motion.js?v=135","motion2.js?v=135","motion3.js?v=135","motion4.js?v=135","motion5.js?v=135","motion6.js?v=135","motion7.js?v=135","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

