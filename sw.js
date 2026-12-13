/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v139";
const FILES = ["./","index.html","data.js?v=139","visuals.js?v=139","glossary.js?v=139","terms.js?v=139","terms2.js?v=139","terms3.js?v=139","dbterms.js?v=139","easy.js?v=139","usage.js?v=139","lessons2.js?v=139","guide.js?v=139","questions.js?v=139","distinguish.js?v=139","qtypes.js?v=139","qtypes2.js?v=139","qtypes3.js?v=139","whynotes.js?v=139","balance.js?v=139","app.js?v=139","extras.js?v=139","learn.js?v=139","layout.js?v=139","reference.js?v=139","polish.js?v=139","learn2.js?v=139","polish2.js?v=139","motivation.js?v=139","beginner.js?v=139","firststeps.js?v=139","simplify.js?v=139","custom.js?v=139","features.js?v=139","features2.js?v=139","game2.js?v=139","body.js?v=139","summary.js?v=139","understand.js?v=139","origin.js?v=139","qtypes4.js?v=139","play.js?v=139","formula.js?v=139","roadmap.js?v=139","patterns.js?v=139","gamerank.js?v=139","juice.js?v=139","jump.js?v=139","motion.js?v=139","motion2.js?v=139","motion3.js?v=139","motion4.js?v=139","motion5.js?v=139","motion6.js?v=139","motion7.js?v=139","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

