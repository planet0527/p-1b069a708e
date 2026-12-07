/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v101";
const FILES = ["./","index.html","data.js?v=101","visuals.js?v=101","glossary.js?v=101","terms.js?v=101","terms2.js?v=101","terms3.js?v=101","dbterms.js?v=101","easy.js?v=101","usage.js?v=101","lessons2.js?v=101","guide.js?v=101","questions.js?v=101","distinguish.js?v=101","qtypes.js?v=101","qtypes2.js?v=101","qtypes3.js?v=101","whynotes.js?v=101","balance.js?v=101","app.js?v=101","extras.js?v=101","learn.js?v=101","layout.js?v=101","reference.js?v=101","polish.js?v=101","learn2.js?v=101","polish2.js?v=101","motivation.js?v=101","beginner.js?v=101","firststeps.js?v=101","simplify.js?v=101","custom.js?v=101","features.js?v=101","features2.js?v=101","game2.js?v=101","body.js?v=101","gamerank.js?v=101","motion.js?v=101","motion2.js?v=101","motion3.js?v=101","motion4.js?v=101","motion5.js?v=101","motion6.js?v=101","motion7.js?v=101","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

