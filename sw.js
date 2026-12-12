/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v128";
const FILES = ["./","index.html","data.js?v=128","visuals.js?v=128","glossary.js?v=128","terms.js?v=128","terms2.js?v=128","terms3.js?v=128","dbterms.js?v=128","easy.js?v=128","usage.js?v=128","lessons2.js?v=128","guide.js?v=128","questions.js?v=128","distinguish.js?v=128","qtypes.js?v=128","qtypes2.js?v=128","qtypes3.js?v=128","whynotes.js?v=128","balance.js?v=128","app.js?v=128","extras.js?v=128","learn.js?v=128","layout.js?v=128","reference.js?v=128","polish.js?v=128","learn2.js?v=128","polish2.js?v=128","motivation.js?v=128","beginner.js?v=128","firststeps.js?v=128","simplify.js?v=128","custom.js?v=128","features.js?v=128","features2.js?v=128","game2.js?v=128","body.js?v=128","summary.js?v=128","understand.js?v=128","origin.js?v=128","qtypes4.js?v=128","play.js?v=128","formula.js?v=128","gamerank.js?v=128","juice.js?v=128","jump.js?v=128","motion.js?v=128","motion2.js?v=128","motion3.js?v=128","motion4.js?v=128","motion5.js?v=128","motion6.js?v=128","motion7.js?v=128","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

