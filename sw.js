/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v110";
const FILES = ["./","index.html","data.js?v=110","visuals.js?v=110","glossary.js?v=110","terms.js?v=110","terms2.js?v=110","terms3.js?v=110","dbterms.js?v=110","easy.js?v=110","usage.js?v=110","lessons2.js?v=110","guide.js?v=110","questions.js?v=110","distinguish.js?v=110","qtypes.js?v=110","qtypes2.js?v=110","qtypes3.js?v=110","whynotes.js?v=110","balance.js?v=110","app.js?v=110","extras.js?v=110","learn.js?v=110","layout.js?v=110","reference.js?v=110","polish.js?v=110","learn2.js?v=110","polish2.js?v=110","motivation.js?v=110","beginner.js?v=110","firststeps.js?v=110","simplify.js?v=110","custom.js?v=110","features.js?v=110","features2.js?v=110","game2.js?v=110","body.js?v=110","summary.js?v=110","gamerank.js?v=110","juice.js?v=110","jump.js?v=110","motion.js?v=110","motion2.js?v=110","motion3.js?v=110","motion4.js?v=110","motion5.js?v=110","motion6.js?v=110","motion7.js?v=110","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

