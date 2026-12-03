/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v97";
const FILES = ["./","index.html","data.js?v=97","visuals.js?v=97","glossary.js?v=97","terms.js?v=97","terms2.js?v=97","terms3.js?v=97","dbterms.js?v=97","easy.js?v=97","usage.js?v=97","lessons2.js?v=97","guide.js?v=97","questions.js?v=97","distinguish.js?v=97","qtypes.js?v=97","qtypes2.js?v=97","qtypes3.js?v=97","whynotes.js?v=97","balance.js?v=97","app.js?v=97","extras.js?v=97","learn.js?v=97","layout.js?v=97","reference.js?v=97","polish.js?v=97","learn2.js?v=97","polish2.js?v=97","motivation.js?v=97","beginner.js?v=97","firststeps.js?v=97","simplify.js?v=97","custom.js?v=97","features.js?v=97","features2.js?v=97","game2.js?v=97","body.js?v=97","gamerank.js?v=97","motion.js?v=97","motion2.js?v=97","motion3.js?v=97","motion4.js?v=97","motion5.js?v=97","motion6.js?v=97","motion7.js?v=97","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

