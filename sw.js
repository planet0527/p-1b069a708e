/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v108";
const FILES = ["./","index.html","data.js?v=108","visuals.js?v=108","glossary.js?v=108","terms.js?v=108","terms2.js?v=108","terms3.js?v=108","dbterms.js?v=108","easy.js?v=108","usage.js?v=108","lessons2.js?v=108","guide.js?v=108","questions.js?v=108","distinguish.js?v=108","qtypes.js?v=108","qtypes2.js?v=108","qtypes3.js?v=108","whynotes.js?v=108","balance.js?v=108","app.js?v=108","extras.js?v=108","learn.js?v=108","layout.js?v=108","reference.js?v=108","polish.js?v=108","learn2.js?v=108","polish2.js?v=108","motivation.js?v=108","beginner.js?v=108","firststeps.js?v=108","simplify.js?v=108","custom.js?v=108","features.js?v=108","features2.js?v=108","game2.js?v=108","body.js?v=108","summary.js?v=108","gamerank.js?v=108","juice.js?v=108","jump.js?v=108","motion.js?v=108","motion2.js?v=108","motion3.js?v=108","motion4.js?v=108","motion5.js?v=108","motion6.js?v=108","motion7.js?v=108","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

