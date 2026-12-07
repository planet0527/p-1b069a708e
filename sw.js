/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v100";
const FILES = ["./","index.html","data.js?v=100","visuals.js?v=100","glossary.js?v=100","terms.js?v=100","terms2.js?v=100","terms3.js?v=100","dbterms.js?v=100","easy.js?v=100","usage.js?v=100","lessons2.js?v=100","guide.js?v=100","questions.js?v=100","distinguish.js?v=100","qtypes.js?v=100","qtypes2.js?v=100","qtypes3.js?v=100","whynotes.js?v=100","balance.js?v=100","app.js?v=100","extras.js?v=100","learn.js?v=100","layout.js?v=100","reference.js?v=100","polish.js?v=100","learn2.js?v=100","polish2.js?v=100","motivation.js?v=100","beginner.js?v=100","firststeps.js?v=100","simplify.js?v=100","custom.js?v=100","features.js?v=100","features2.js?v=100","game2.js?v=100","body.js?v=100","gamerank.js?v=100","motion.js?v=100","motion2.js?v=100","motion3.js?v=100","motion4.js?v=100","motion5.js?v=100","motion6.js?v=100","motion7.js?v=100","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

