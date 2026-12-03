/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v94";
const FILES = ["./","index.html","data.js?v=94","visuals.js?v=94","glossary.js?v=94","terms.js?v=94","terms2.js?v=94","terms3.js?v=94","dbterms.js?v=94","easy.js?v=94","usage.js?v=94","lessons2.js?v=94","guide.js?v=94","questions.js?v=94","distinguish.js?v=94","qtypes.js?v=94","qtypes2.js?v=94","qtypes3.js?v=94","whynotes.js?v=94","balance.js?v=94","app.js?v=94","extras.js?v=94","learn.js?v=94","layout.js?v=94","reference.js?v=94","polish.js?v=94","learn2.js?v=94","polish2.js?v=94","motivation.js?v=94","beginner.js?v=94","firststeps.js?v=94","simplify.js?v=94","custom.js?v=94","features.js?v=94","features2.js?v=94","game2.js?v=94","body.js?v=94","gamerank.js?v=94","motion.js?v=94","motion2.js?v=94","motion3.js?v=94","motion4.js?v=94","motion5.js?v=94","motion6.js?v=94","motion7.js?v=94","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

