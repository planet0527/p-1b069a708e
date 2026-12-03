/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v90";
const FILES = ["./","index.html","data.js?v=90","visuals.js?v=90","glossary.js?v=90","terms.js?v=90","terms2.js?v=90","terms3.js?v=90","dbterms.js?v=90","easy.js?v=90","usage.js?v=90","lessons2.js?v=90","guide.js?v=90","questions.js?v=90","distinguish.js?v=90","qtypes.js?v=90","qtypes2.js?v=90","qtypes3.js?v=90","whynotes.js?v=90","balance.js?v=90","app.js?v=90","extras.js?v=90","learn.js?v=90","layout.js?v=90","reference.js?v=90","polish.js?v=90","learn2.js?v=90","polish2.js?v=90","motivation.js?v=90","beginner.js?v=90","firststeps.js?v=90","simplify.js?v=90","custom.js?v=90","features.js?v=90","features2.js?v=90","game2.js?v=90","body.js?v=90","gamerank.js?v=90","motion.js?v=90","motion2.js?v=90","motion3.js?v=90","motion4.js?v=90","motion5.js?v=90","motion6.js?v=90","motion7.js?v=90","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

