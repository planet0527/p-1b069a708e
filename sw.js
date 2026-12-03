/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v81";
const FILES = ["./","index.html","data.js?v=81","visuals.js?v=81","glossary.js?v=81","terms.js?v=81","terms2.js?v=81","terms3.js?v=81","dbterms.js?v=81","easy.js?v=81","usage.js?v=81","lessons2.js?v=81","guide.js?v=81","questions.js?v=81","distinguish.js?v=81","qtypes.js?v=81","qtypes2.js?v=81","qtypes3.js?v=81","whynotes.js?v=81","balance.js?v=81","app.js?v=81","extras.js?v=81","learn.js?v=81","layout.js?v=81","reference.js?v=81","polish.js?v=81","learn2.js?v=81","polish2.js?v=81","motivation.js?v=81","beginner.js?v=81","firststeps.js?v=81","simplify.js?v=81","custom.js?v=81","features.js?v=81","features2.js?v=81","game2.js?v=81","gamerank.js?v=81","motion.js?v=81","motion2.js?v=81","motion3.js?v=81","motion4.js?v=81","motion5.js?v=81","motion6.js?v=81","motion7.js?v=81","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

