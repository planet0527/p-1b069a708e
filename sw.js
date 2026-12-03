/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v79";
const FILES = ["./","index.html","data.js?v=79","visuals.js?v=79","glossary.js?v=79","terms.js?v=79","terms2.js?v=79","terms3.js?v=79","dbterms.js?v=79","easy.js?v=79","usage.js?v=79","lessons2.js?v=79","guide.js?v=79","questions.js?v=79","distinguish.js?v=79","qtypes.js?v=79","qtypes2.js?v=79","whynotes.js?v=79","balance.js?v=79","app.js?v=79","extras.js?v=79","learn.js?v=79","layout.js?v=79","reference.js?v=79","polish.js?v=79","learn2.js?v=79","polish2.js?v=79","motivation.js?v=79","beginner.js?v=79","firststeps.js?v=79","simplify.js?v=79","custom.js?v=79","features.js?v=79","features2.js?v=79","game2.js?v=79","gamerank.js?v=79","motion.js?v=79","motion2.js?v=79","motion3.js?v=79","motion4.js?v=79","motion5.js?v=79","motion6.js?v=79","motion7.js?v=79","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

