/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v107";
const FILES = ["./","index.html","data.js?v=107","visuals.js?v=107","glossary.js?v=107","terms.js?v=107","terms2.js?v=107","terms3.js?v=107","dbterms.js?v=107","easy.js?v=107","usage.js?v=107","lessons2.js?v=107","guide.js?v=107","questions.js?v=107","distinguish.js?v=107","qtypes.js?v=107","qtypes2.js?v=107","qtypes3.js?v=107","whynotes.js?v=107","balance.js?v=107","app.js?v=107","extras.js?v=107","learn.js?v=107","layout.js?v=107","reference.js?v=107","polish.js?v=107","learn2.js?v=107","polish2.js?v=107","motivation.js?v=107","beginner.js?v=107","firststeps.js?v=107","simplify.js?v=107","custom.js?v=107","features.js?v=107","features2.js?v=107","game2.js?v=107","body.js?v=107","summary.js?v=107","gamerank.js?v=107","juice.js?v=107","jump.js?v=107","motion.js?v=107","motion2.js?v=107","motion3.js?v=107","motion4.js?v=107","motion5.js?v=107","motion6.js?v=107","motion7.js?v=107","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

