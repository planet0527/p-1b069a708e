/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v116";
const FILES = ["./","index.html","data.js?v=116","visuals.js?v=116","glossary.js?v=116","terms.js?v=116","terms2.js?v=116","terms3.js?v=116","dbterms.js?v=116","easy.js?v=116","usage.js?v=116","lessons2.js?v=116","guide.js?v=116","questions.js?v=116","distinguish.js?v=116","qtypes.js?v=116","qtypes2.js?v=116","qtypes3.js?v=116","whynotes.js?v=116","balance.js?v=116","app.js?v=116","extras.js?v=116","learn.js?v=116","layout.js?v=116","reference.js?v=116","polish.js?v=116","learn2.js?v=116","polish2.js?v=116","motivation.js?v=116","beginner.js?v=116","firststeps.js?v=116","simplify.js?v=116","custom.js?v=116","features.js?v=116","features2.js?v=116","game2.js?v=116","body.js?v=116","summary.js?v=116","understand.js?v=116","origin.js?v=116","gamerank.js?v=116","juice.js?v=116","jump.js?v=116","motion.js?v=116","motion2.js?v=116","motion3.js?v=116","motion4.js?v=116","motion5.js?v=116","motion6.js?v=116","motion7.js?v=116","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

