/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v118";
const FILES = ["./","index.html","data.js?v=118","visuals.js?v=118","glossary.js?v=118","terms.js?v=118","terms2.js?v=118","terms3.js?v=118","dbterms.js?v=118","easy.js?v=118","usage.js?v=118","lessons2.js?v=118","guide.js?v=118","questions.js?v=118","distinguish.js?v=118","qtypes.js?v=118","qtypes2.js?v=118","qtypes3.js?v=118","whynotes.js?v=118","balance.js?v=118","app.js?v=118","extras.js?v=118","learn.js?v=118","layout.js?v=118","reference.js?v=118","polish.js?v=118","learn2.js?v=118","polish2.js?v=118","motivation.js?v=118","beginner.js?v=118","firststeps.js?v=118","simplify.js?v=118","custom.js?v=118","features.js?v=118","features2.js?v=118","game2.js?v=118","body.js?v=118","summary.js?v=118","understand.js?v=118","origin.js?v=118","gamerank.js?v=118","juice.js?v=118","jump.js?v=118","motion.js?v=118","motion2.js?v=118","motion3.js?v=118","motion4.js?v=118","motion5.js?v=118","motion6.js?v=118","motion7.js?v=118","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

