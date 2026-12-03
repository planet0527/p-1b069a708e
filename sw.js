/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v87";
const FILES = ["./","index.html","data.js?v=87","visuals.js?v=87","glossary.js?v=87","terms.js?v=87","terms2.js?v=87","terms3.js?v=87","dbterms.js?v=87","easy.js?v=87","usage.js?v=87","lessons2.js?v=87","guide.js?v=87","questions.js?v=87","distinguish.js?v=87","qtypes.js?v=87","qtypes2.js?v=87","qtypes3.js?v=87","whynotes.js?v=87","balance.js?v=87","app.js?v=87","extras.js?v=87","learn.js?v=87","layout.js?v=87","reference.js?v=87","polish.js?v=87","learn2.js?v=87","polish2.js?v=87","motivation.js?v=87","beginner.js?v=87","firststeps.js?v=87","simplify.js?v=87","custom.js?v=87","features.js?v=87","features2.js?v=87","game2.js?v=87","body.js?v=87","gamerank.js?v=87","motion.js?v=87","motion2.js?v=87","motion3.js?v=87","motion4.js?v=87","motion5.js?v=87","motion6.js?v=87","motion7.js?v=87","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

