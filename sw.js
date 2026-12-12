/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v123";
const FILES = ["./","index.html","data.js?v=123","visuals.js?v=123","glossary.js?v=123","terms.js?v=123","terms2.js?v=123","terms3.js?v=123","dbterms.js?v=123","easy.js?v=123","usage.js?v=123","lessons2.js?v=123","guide.js?v=123","questions.js?v=123","distinguish.js?v=123","qtypes.js?v=123","qtypes2.js?v=123","qtypes3.js?v=123","whynotes.js?v=123","balance.js?v=123","app.js?v=123","extras.js?v=123","learn.js?v=123","layout.js?v=123","reference.js?v=123","polish.js?v=123","learn2.js?v=123","polish2.js?v=123","motivation.js?v=123","beginner.js?v=123","firststeps.js?v=123","simplify.js?v=123","custom.js?v=123","features.js?v=123","features2.js?v=123","game2.js?v=123","body.js?v=123","summary.js?v=123","understand.js?v=123","origin.js?v=123","qtypes4.js?v=123","play.js?v=123","gamerank.js?v=123","juice.js?v=123","jump.js?v=123","motion.js?v=123","motion2.js?v=123","motion3.js?v=123","motion4.js?v=123","motion5.js?v=123","motion6.js?v=123","motion7.js?v=123","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

