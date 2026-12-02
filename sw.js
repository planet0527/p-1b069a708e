/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v70";
const FILES = ["./","index.html","data.js?v=70","visuals.js?v=70","glossary.js?v=70","terms.js?v=70","terms2.js?v=70","terms3.js?v=70","dbterms.js?v=70","easy.js?v=70","usage.js?v=70","lessons2.js?v=70","guide.js?v=70","questions.js?v=70","distinguish.js?v=70","qtypes.js?v=70","qtypes2.js?v=70","whynotes.js?v=70","balance.js?v=70","app.js?v=70","extras.js?v=70","learn.js?v=70","layout.js?v=70","reference.js?v=70","polish.js?v=70","learn2.js?v=70","polish2.js?v=70","motivation.js?v=70","beginner.js?v=70","firststeps.js?v=70","simplify.js?v=70","custom.js?v=70","motion.js?v=70","motion2.js?v=70","motion3.js?v=70","motion4.js?v=70","motion5.js?v=70","motion6.js?v=70","motion7.js?v=70","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

