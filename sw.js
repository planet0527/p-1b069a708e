/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v74";
const FILES = ["./","index.html","data.js?v=72","visuals.js?v=72","glossary.js?v=72","terms.js?v=72","terms2.js?v=72","terms3.js?v=72","dbterms.js?v=72","easy.js?v=72","usage.js?v=72","lessons2.js?v=72","guide.js?v=72","questions.js?v=72","distinguish.js?v=72","qtypes.js?v=72","qtypes2.js?v=72","whynotes.js?v=72","balance.js?v=72","app.js?v=72","extras.js?v=72","learn.js?v=72","layout.js?v=72","reference.js?v=72","polish.js?v=72","learn2.js?v=72","polish2.js?v=72","motivation.js?v=72","beginner.js?v=72","firststeps.js?v=72","simplify.js?v=72","custom.js?v=72","features.js?v=72","features2.js?v=72","motion.js?v=72","motion2.js?v=72","motion3.js?v=72","motion4.js?v=72","motion5.js?v=72","motion6.js?v=72","motion7.js?v=72","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

