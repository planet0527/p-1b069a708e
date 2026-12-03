/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v98";
const FILES = ["./","index.html","data.js?v=98","visuals.js?v=98","glossary.js?v=98","terms.js?v=98","terms2.js?v=98","terms3.js?v=98","dbterms.js?v=98","easy.js?v=98","usage.js?v=98","lessons2.js?v=98","guide.js?v=98","questions.js?v=98","distinguish.js?v=98","qtypes.js?v=98","qtypes2.js?v=98","qtypes3.js?v=98","whynotes.js?v=98","balance.js?v=98","app.js?v=98","extras.js?v=98","learn.js?v=98","layout.js?v=98","reference.js?v=98","polish.js?v=98","learn2.js?v=98","polish2.js?v=98","motivation.js?v=98","beginner.js?v=98","firststeps.js?v=98","simplify.js?v=98","custom.js?v=98","features.js?v=98","features2.js?v=98","game2.js?v=98","body.js?v=98","gamerank.js?v=98","motion.js?v=98","motion2.js?v=98","motion3.js?v=98","motion4.js?v=98","motion5.js?v=98","motion6.js?v=98","motion7.js?v=98","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

