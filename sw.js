/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v114";
const FILES = ["./","index.html","data.js?v=114","visuals.js?v=114","glossary.js?v=114","terms.js?v=114","terms2.js?v=114","terms3.js?v=114","dbterms.js?v=114","easy.js?v=114","usage.js?v=114","lessons2.js?v=114","guide.js?v=114","questions.js?v=114","distinguish.js?v=114","qtypes.js?v=114","qtypes2.js?v=114","qtypes3.js?v=114","whynotes.js?v=114","balance.js?v=114","app.js?v=114","extras.js?v=114","learn.js?v=114","layout.js?v=114","reference.js?v=114","polish.js?v=114","learn2.js?v=114","polish2.js?v=114","motivation.js?v=114","beginner.js?v=114","firststeps.js?v=114","simplify.js?v=114","custom.js?v=114","features.js?v=114","features2.js?v=114","game2.js?v=114","body.js?v=114","summary.js?v=114","understand.js?v=114","origin.js?v=114","gamerank.js?v=114","juice.js?v=114","jump.js?v=114","motion.js?v=114","motion2.js?v=114","motion3.js?v=114","motion4.js?v=114","motion5.js?v=114","motion6.js?v=114","motion7.js?v=114","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

