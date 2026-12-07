/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v105";
const FILES = ["./","index.html","data.js?v=105","visuals.js?v=105","glossary.js?v=105","terms.js?v=105","terms2.js?v=105","terms3.js?v=105","dbterms.js?v=105","easy.js?v=105","usage.js?v=105","lessons2.js?v=105","guide.js?v=105","questions.js?v=105","distinguish.js?v=105","qtypes.js?v=105","qtypes2.js?v=105","qtypes3.js?v=105","whynotes.js?v=105","balance.js?v=105","app.js?v=105","extras.js?v=105","learn.js?v=105","layout.js?v=105","reference.js?v=105","polish.js?v=105","learn2.js?v=105","polish2.js?v=105","motivation.js?v=105","beginner.js?v=105","firststeps.js?v=105","simplify.js?v=105","custom.js?v=105","features.js?v=105","features2.js?v=105","game2.js?v=105","body.js?v=105","summary.js?v=105","gamerank.js?v=105","motion.js?v=105","motion2.js?v=105","motion3.js?v=105","motion4.js?v=105","motion5.js?v=105","motion6.js?v=105","motion7.js?v=105","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

