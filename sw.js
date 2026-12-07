/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v99";
const FILES = ["./","index.html","data.js?v=99","visuals.js?v=99","glossary.js?v=99","terms.js?v=99","terms2.js?v=99","terms3.js?v=99","dbterms.js?v=99","easy.js?v=99","usage.js?v=99","lessons2.js?v=99","guide.js?v=99","questions.js?v=99","distinguish.js?v=99","qtypes.js?v=99","qtypes2.js?v=99","qtypes3.js?v=99","whynotes.js?v=99","balance.js?v=99","app.js?v=99","extras.js?v=99","learn.js?v=99","layout.js?v=99","reference.js?v=99","polish.js?v=99","learn2.js?v=99","polish2.js?v=99","motivation.js?v=99","beginner.js?v=99","firststeps.js?v=99","simplify.js?v=99","custom.js?v=99","features.js?v=99","features2.js?v=99","game2.js?v=99","body.js?v=99","gamerank.js?v=99","motion.js?v=99","motion2.js?v=99","motion3.js?v=99","motion4.js?v=99","motion5.js?v=99","motion6.js?v=99","motion7.js?v=99","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

