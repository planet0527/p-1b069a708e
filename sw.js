/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v124";
const FILES = ["./","index.html","data.js?v=124","visuals.js?v=124","glossary.js?v=124","terms.js?v=124","terms2.js?v=124","terms3.js?v=124","dbterms.js?v=124","easy.js?v=124","usage.js?v=124","lessons2.js?v=124","guide.js?v=124","questions.js?v=124","distinguish.js?v=124","qtypes.js?v=124","qtypes2.js?v=124","qtypes3.js?v=124","whynotes.js?v=124","balance.js?v=124","app.js?v=124","extras.js?v=124","learn.js?v=124","layout.js?v=124","reference.js?v=124","polish.js?v=124","learn2.js?v=124","polish2.js?v=124","motivation.js?v=124","beginner.js?v=124","firststeps.js?v=124","simplify.js?v=124","custom.js?v=124","features.js?v=124","features2.js?v=124","game2.js?v=124","body.js?v=124","summary.js?v=124","understand.js?v=124","origin.js?v=124","qtypes4.js?v=124","play.js?v=124","gamerank.js?v=124","juice.js?v=124","jump.js?v=124","motion.js?v=124","motion2.js?v=124","motion3.js?v=124","motion4.js?v=124","motion5.js?v=124","motion6.js?v=124","motion7.js?v=124","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

