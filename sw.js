/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v106";
const FILES = ["./","index.html","data.js?v=106","visuals.js?v=106","glossary.js?v=106","terms.js?v=106","terms2.js?v=106","terms3.js?v=106","dbterms.js?v=106","easy.js?v=106","usage.js?v=106","lessons2.js?v=106","guide.js?v=106","questions.js?v=106","distinguish.js?v=106","qtypes.js?v=106","qtypes2.js?v=106","qtypes3.js?v=106","whynotes.js?v=106","balance.js?v=106","app.js?v=106","extras.js?v=106","learn.js?v=106","layout.js?v=106","reference.js?v=106","polish.js?v=106","learn2.js?v=106","polish2.js?v=106","motivation.js?v=106","beginner.js?v=106","firststeps.js?v=106","simplify.js?v=106","custom.js?v=106","features.js?v=106","features2.js?v=106","game2.js?v=106","body.js?v=106","summary.js?v=106","gamerank.js?v=106","juice.js?v=106","motion.js?v=106","motion2.js?v=106","motion3.js?v=106","motion4.js?v=106","motion5.js?v=106","motion6.js?v=106","motion7.js?v=106","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

