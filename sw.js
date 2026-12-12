/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v121";
const FILES = ["./","index.html","data.js?v=121","visuals.js?v=121","glossary.js?v=121","terms.js?v=121","terms2.js?v=121","terms3.js?v=121","dbterms.js?v=121","easy.js?v=121","usage.js?v=121","lessons2.js?v=121","guide.js?v=121","questions.js?v=121","distinguish.js?v=121","qtypes.js?v=121","qtypes2.js?v=121","qtypes3.js?v=121","whynotes.js?v=121","balance.js?v=121","app.js?v=121","extras.js?v=121","learn.js?v=121","layout.js?v=121","reference.js?v=121","polish.js?v=121","learn2.js?v=121","polish2.js?v=121","motivation.js?v=121","beginner.js?v=121","firststeps.js?v=121","simplify.js?v=121","custom.js?v=121","features.js?v=121","features2.js?v=121","game2.js?v=121","body.js?v=121","summary.js?v=121","understand.js?v=121","origin.js?v=121","qtypes4.js?v=121","play.js?v=121","gamerank.js?v=121","juice.js?v=121","jump.js?v=121","motion.js?v=121","motion2.js?v=121","motion3.js?v=121","motion4.js?v=121","motion5.js?v=121","motion6.js?v=121","motion7.js?v=121","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

