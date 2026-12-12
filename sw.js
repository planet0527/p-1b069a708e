/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v125";
const FILES = ["./","index.html","data.js?v=125","visuals.js?v=125","glossary.js?v=125","terms.js?v=125","terms2.js?v=125","terms3.js?v=125","dbterms.js?v=125","easy.js?v=125","usage.js?v=125","lessons2.js?v=125","guide.js?v=125","questions.js?v=125","distinguish.js?v=125","qtypes.js?v=125","qtypes2.js?v=125","qtypes3.js?v=125","whynotes.js?v=125","balance.js?v=125","app.js?v=125","extras.js?v=125","learn.js?v=125","layout.js?v=125","reference.js?v=125","polish.js?v=125","learn2.js?v=125","polish2.js?v=125","motivation.js?v=125","beginner.js?v=125","firststeps.js?v=125","simplify.js?v=125","custom.js?v=125","features.js?v=125","features2.js?v=125","game2.js?v=125","body.js?v=125","summary.js?v=125","understand.js?v=125","origin.js?v=125","qtypes4.js?v=125","play.js?v=125","gamerank.js?v=125","juice.js?v=125","jump.js?v=125","motion.js?v=125","motion2.js?v=125","motion3.js?v=125","motion4.js?v=125","motion5.js?v=125","motion6.js?v=125","motion7.js?v=125","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

