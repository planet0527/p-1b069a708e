/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v115";
const FILES = ["./","index.html","data.js?v=115","visuals.js?v=115","glossary.js?v=115","terms.js?v=115","terms2.js?v=115","terms3.js?v=115","dbterms.js?v=115","easy.js?v=115","usage.js?v=115","lessons2.js?v=115","guide.js?v=115","questions.js?v=115","distinguish.js?v=115","qtypes.js?v=115","qtypes2.js?v=115","qtypes3.js?v=115","whynotes.js?v=115","balance.js?v=115","app.js?v=115","extras.js?v=115","learn.js?v=115","layout.js?v=115","reference.js?v=115","polish.js?v=115","learn2.js?v=115","polish2.js?v=115","motivation.js?v=115","beginner.js?v=115","firststeps.js?v=115","simplify.js?v=115","custom.js?v=115","features.js?v=115","features2.js?v=115","game2.js?v=115","body.js?v=115","summary.js?v=115","understand.js?v=115","origin.js?v=115","gamerank.js?v=115","juice.js?v=115","jump.js?v=115","motion.js?v=115","motion2.js?v=115","motion3.js?v=115","motion4.js?v=115","motion5.js?v=115","motion6.js?v=115","motion7.js?v=115","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

