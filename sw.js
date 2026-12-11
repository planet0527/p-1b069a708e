/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v113";
const FILES = ["./","index.html","data.js?v=113","visuals.js?v=113","glossary.js?v=113","terms.js?v=113","terms2.js?v=113","terms3.js?v=113","dbterms.js?v=113","easy.js?v=113","usage.js?v=113","lessons2.js?v=113","guide.js?v=113","questions.js?v=113","distinguish.js?v=113","qtypes.js?v=113","qtypes2.js?v=113","qtypes3.js?v=113","whynotes.js?v=113","balance.js?v=113","app.js?v=113","extras.js?v=113","learn.js?v=113","layout.js?v=113","reference.js?v=113","polish.js?v=113","learn2.js?v=113","polish2.js?v=113","motivation.js?v=113","beginner.js?v=113","firststeps.js?v=113","simplify.js?v=113","custom.js?v=113","features.js?v=113","features2.js?v=113","game2.js?v=113","body.js?v=113","summary.js?v=113","origin.js?v=113","gamerank.js?v=113","juice.js?v=113","jump.js?v=113","motion.js?v=113","motion2.js?v=113","motion3.js?v=113","motion4.js?v=113","motion5.js?v=113","motion6.js?v=113","motion7.js?v=113","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

