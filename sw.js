/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v126";
const FILES = ["./","index.html","data.js?v=126","visuals.js?v=126","glossary.js?v=126","terms.js?v=126","terms2.js?v=126","terms3.js?v=126","dbterms.js?v=126","easy.js?v=126","usage.js?v=126","lessons2.js?v=126","guide.js?v=126","questions.js?v=126","distinguish.js?v=126","qtypes.js?v=126","qtypes2.js?v=126","qtypes3.js?v=126","whynotes.js?v=126","balance.js?v=126","app.js?v=126","extras.js?v=126","learn.js?v=126","layout.js?v=126","reference.js?v=126","polish.js?v=126","learn2.js?v=126","polish2.js?v=126","motivation.js?v=126","beginner.js?v=126","firststeps.js?v=126","simplify.js?v=126","custom.js?v=126","features.js?v=126","features2.js?v=126","game2.js?v=126","body.js?v=126","summary.js?v=126","understand.js?v=126","origin.js?v=126","qtypes4.js?v=126","play.js?v=126","formula.js?v=126","gamerank.js?v=126","juice.js?v=126","jump.js?v=126","motion.js?v=126","motion2.js?v=126","motion3.js?v=126","motion4.js?v=126","motion5.js?v=126","motion6.js?v=126","motion7.js?v=126","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

