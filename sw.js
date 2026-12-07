/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v104";
const FILES = ["./","index.html","data.js?v=104","visuals.js?v=104","glossary.js?v=104","terms.js?v=104","terms2.js?v=104","terms3.js?v=104","dbterms.js?v=104","easy.js?v=104","usage.js?v=104","lessons2.js?v=104","guide.js?v=104","questions.js?v=104","distinguish.js?v=104","qtypes.js?v=104","qtypes2.js?v=104","qtypes3.js?v=104","whynotes.js?v=104","balance.js?v=104","app.js?v=104","extras.js?v=104","learn.js?v=104","layout.js?v=104","reference.js?v=104","polish.js?v=104","learn2.js?v=104","polish2.js?v=104","motivation.js?v=104","beginner.js?v=104","firststeps.js?v=104","simplify.js?v=104","custom.js?v=104","features.js?v=104","features2.js?v=104","game2.js?v=104","body.js?v=104","summary.js?v=104","gamerank.js?v=104","motion.js?v=104","motion2.js?v=104","motion3.js?v=104","motion4.js?v=104","motion5.js?v=104","motion6.js?v=104","motion7.js?v=104","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

