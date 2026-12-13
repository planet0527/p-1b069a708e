/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v137";
const FILES = ["./","index.html","data.js?v=137","visuals.js?v=137","glossary.js?v=137","terms.js?v=137","terms2.js?v=137","terms3.js?v=137","dbterms.js?v=137","easy.js?v=137","usage.js?v=137","lessons2.js?v=137","guide.js?v=137","questions.js?v=137","distinguish.js?v=137","qtypes.js?v=137","qtypes2.js?v=137","qtypes3.js?v=137","whynotes.js?v=137","balance.js?v=137","app.js?v=137","extras.js?v=137","learn.js?v=137","layout.js?v=137","reference.js?v=137","polish.js?v=137","learn2.js?v=137","polish2.js?v=137","motivation.js?v=137","beginner.js?v=137","firststeps.js?v=137","simplify.js?v=137","custom.js?v=137","features.js?v=137","features2.js?v=137","game2.js?v=137","body.js?v=137","summary.js?v=137","understand.js?v=137","origin.js?v=137","qtypes4.js?v=137","play.js?v=137","formula.js?v=137","roadmap.js?v=137","patterns.js?v=137","gamerank.js?v=137","juice.js?v=137","jump.js?v=137","motion.js?v=137","motion2.js?v=137","motion3.js?v=137","motion4.js?v=137","motion5.js?v=137","motion6.js?v=137","motion7.js?v=137","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

