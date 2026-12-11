/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v111";
const FILES = ["./","index.html","data.js?v=111","visuals.js?v=111","glossary.js?v=111","terms.js?v=111","terms2.js?v=111","terms3.js?v=111","dbterms.js?v=111","easy.js?v=111","usage.js?v=111","lessons2.js?v=111","guide.js?v=111","questions.js?v=111","distinguish.js?v=111","qtypes.js?v=111","qtypes2.js?v=111","qtypes3.js?v=111","whynotes.js?v=111","balance.js?v=111","app.js?v=111","extras.js?v=111","learn.js?v=111","layout.js?v=111","reference.js?v=111","polish.js?v=111","learn2.js?v=111","polish2.js?v=111","motivation.js?v=111","beginner.js?v=111","firststeps.js?v=111","simplify.js?v=111","custom.js?v=111","features.js?v=111","features2.js?v=111","game2.js?v=111","body.js?v=111","summary.js?v=111","gamerank.js?v=111","juice.js?v=111","jump.js?v=111","motion.js?v=111","motion2.js?v=111","motion3.js?v=111","motion4.js?v=111","motion5.js?v=111","motion6.js?v=111","motion7.js?v=111","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

