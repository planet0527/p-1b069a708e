/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v84";
const FILES = ["./","index.html","data.js?v=84","visuals.js?v=84","glossary.js?v=84","terms.js?v=84","terms2.js?v=84","terms3.js?v=84","dbterms.js?v=84","easy.js?v=84","usage.js?v=84","lessons2.js?v=84","guide.js?v=84","questions.js?v=84","distinguish.js?v=84","qtypes.js?v=84","qtypes2.js?v=84","qtypes3.js?v=84","whynotes.js?v=84","balance.js?v=84","app.js?v=84","extras.js?v=84","learn.js?v=84","layout.js?v=84","reference.js?v=84","polish.js?v=84","learn2.js?v=84","polish2.js?v=84","motivation.js?v=84","beginner.js?v=84","firststeps.js?v=84","simplify.js?v=84","custom.js?v=84","features.js?v=84","features2.js?v=84","game2.js?v=84","body.js?v=84","gamerank.js?v=84","motion.js?v=84","motion2.js?v=84","motion3.js?v=84","motion4.js?v=84","motion5.js?v=84","motion6.js?v=84","motion7.js?v=84","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

