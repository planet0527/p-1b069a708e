/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v82";
const FILES = ["./","index.html","data.js?v=82","visuals.js?v=82","glossary.js?v=82","terms.js?v=82","terms2.js?v=82","terms3.js?v=82","dbterms.js?v=82","easy.js?v=82","usage.js?v=82","lessons2.js?v=82","guide.js?v=82","questions.js?v=82","distinguish.js?v=82","qtypes.js?v=82","qtypes2.js?v=82","qtypes3.js?v=82","whynotes.js?v=82","balance.js?v=82","app.js?v=82","extras.js?v=82","learn.js?v=82","layout.js?v=82","reference.js?v=82","polish.js?v=82","learn2.js?v=82","polish2.js?v=82","motivation.js?v=82","beginner.js?v=82","firststeps.js?v=82","simplify.js?v=82","custom.js?v=82","features.js?v=82","features2.js?v=82","game2.js?v=82","gamerank.js?v=82","motion.js?v=82","motion2.js?v=82","motion3.js?v=82","motion4.js?v=82","motion5.js?v=82","motion6.js?v=82","motion7.js?v=82","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

