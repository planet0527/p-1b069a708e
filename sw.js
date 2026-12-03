/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v78";
const FILES = ["./","index.html","data.js?v=78","visuals.js?v=78","glossary.js?v=78","terms.js?v=78","terms2.js?v=78","terms3.js?v=78","dbterms.js?v=78","easy.js?v=78","usage.js?v=78","lessons2.js?v=78","guide.js?v=78","questions.js?v=78","distinguish.js?v=78","qtypes.js?v=78","qtypes2.js?v=78","whynotes.js?v=78","balance.js?v=78","app.js?v=78","extras.js?v=78","learn.js?v=78","layout.js?v=78","reference.js?v=78","polish.js?v=78","learn2.js?v=78","polish2.js?v=78","motivation.js?v=78","beginner.js?v=78","firststeps.js?v=78","simplify.js?v=78","custom.js?v=78","features.js?v=78","features2.js?v=78","gamerank.js?v=78","motion.js?v=78","motion2.js?v=78","motion3.js?v=78","motion4.js?v=78","motion5.js?v=78","motion6.js?v=78","motion7.js?v=78","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

