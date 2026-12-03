/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v86";
const FILES = ["./","index.html","data.js?v=86","visuals.js?v=86","glossary.js?v=86","terms.js?v=86","terms2.js?v=86","terms3.js?v=86","dbterms.js?v=86","easy.js?v=86","usage.js?v=86","lessons2.js?v=86","guide.js?v=86","questions.js?v=86","distinguish.js?v=86","qtypes.js?v=86","qtypes2.js?v=86","qtypes3.js?v=86","whynotes.js?v=86","balance.js?v=86","app.js?v=86","extras.js?v=86","learn.js?v=86","layout.js?v=86","reference.js?v=86","polish.js?v=86","learn2.js?v=86","polish2.js?v=86","motivation.js?v=86","beginner.js?v=86","firststeps.js?v=86","simplify.js?v=86","custom.js?v=86","features.js?v=86","features2.js?v=86","game2.js?v=86","body.js?v=86","gamerank.js?v=86","motion.js?v=86","motion2.js?v=86","motion3.js?v=86","motion4.js?v=86","motion5.js?v=86","motion6.js?v=86","motion7.js?v=86","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

