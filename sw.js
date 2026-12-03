/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v80";
const FILES = ["./","index.html","data.js?v=80","visuals.js?v=80","glossary.js?v=80","terms.js?v=80","terms2.js?v=80","terms3.js?v=80","dbterms.js?v=80","easy.js?v=80","usage.js?v=80","lessons2.js?v=80","guide.js?v=80","questions.js?v=80","distinguish.js?v=80","qtypes.js?v=80","qtypes2.js?v=80","whynotes.js?v=80","balance.js?v=80","app.js?v=80","extras.js?v=80","learn.js?v=80","layout.js?v=80","reference.js?v=80","polish.js?v=80","learn2.js?v=80","polish2.js?v=80","motivation.js?v=80","beginner.js?v=80","firststeps.js?v=80","simplify.js?v=80","custom.js?v=80","features.js?v=80","features2.js?v=80","game2.js?v=80","gamerank.js?v=80","motion.js?v=80","motion2.js?v=80","motion3.js?v=80","motion4.js?v=80","motion5.js?v=80","motion6.js?v=80","motion7.js?v=80","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

