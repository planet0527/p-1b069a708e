/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v77";
const FILES = ["./","index.html","data.js?v=77","visuals.js?v=77","glossary.js?v=77","terms.js?v=77","terms2.js?v=77","terms3.js?v=77","dbterms.js?v=77","easy.js?v=77","usage.js?v=77","lessons2.js?v=77","guide.js?v=77","questions.js?v=77","distinguish.js?v=77","qtypes.js?v=77","qtypes2.js?v=77","whynotes.js?v=77","balance.js?v=77","app.js?v=77","extras.js?v=77","learn.js?v=77","layout.js?v=77","reference.js?v=77","polish.js?v=77","learn2.js?v=77","polish2.js?v=77","motivation.js?v=77","beginner.js?v=77","firststeps.js?v=77","simplify.js?v=77","custom.js?v=77","features.js?v=77","features2.js?v=77","gamerank.js?v=77","motion.js?v=77","motion2.js?v=77","motion3.js?v=77","motion4.js?v=77","motion5.js?v=77","motion6.js?v=77","motion7.js?v=77","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

