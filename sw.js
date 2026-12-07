/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v109";
const FILES = ["./","index.html","data.js?v=109","visuals.js?v=109","glossary.js?v=109","terms.js?v=109","terms2.js?v=109","terms3.js?v=109","dbterms.js?v=109","easy.js?v=109","usage.js?v=109","lessons2.js?v=109","guide.js?v=109","questions.js?v=109","distinguish.js?v=109","qtypes.js?v=109","qtypes2.js?v=109","qtypes3.js?v=109","whynotes.js?v=109","balance.js?v=109","app.js?v=109","extras.js?v=109","learn.js?v=109","layout.js?v=109","reference.js?v=109","polish.js?v=109","learn2.js?v=109","polish2.js?v=109","motivation.js?v=109","beginner.js?v=109","firststeps.js?v=109","simplify.js?v=109","custom.js?v=109","features.js?v=109","features2.js?v=109","game2.js?v=109","body.js?v=109","summary.js?v=109","gamerank.js?v=109","juice.js?v=109","jump.js?v=109","motion.js?v=109","motion2.js?v=109","motion3.js?v=109","motion4.js?v=109","motion5.js?v=109","motion6.js?v=109","motion7.js?v=109","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

