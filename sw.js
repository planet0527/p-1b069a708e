/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v138";
const FILES = ["./","index.html","data.js?v=138","visuals.js?v=138","glossary.js?v=138","terms.js?v=138","terms2.js?v=138","terms3.js?v=138","dbterms.js?v=138","easy.js?v=138","usage.js?v=138","lessons2.js?v=138","guide.js?v=138","questions.js?v=138","distinguish.js?v=138","qtypes.js?v=138","qtypes2.js?v=138","qtypes3.js?v=138","whynotes.js?v=138","balance.js?v=138","app.js?v=138","extras.js?v=138","learn.js?v=138","layout.js?v=138","reference.js?v=138","polish.js?v=138","learn2.js?v=138","polish2.js?v=138","motivation.js?v=138","beginner.js?v=138","firststeps.js?v=138","simplify.js?v=138","custom.js?v=138","features.js?v=138","features2.js?v=138","game2.js?v=138","body.js?v=138","summary.js?v=138","understand.js?v=138","origin.js?v=138","qtypes4.js?v=138","play.js?v=138","formula.js?v=138","roadmap.js?v=138","patterns.js?v=138","gamerank.js?v=138","juice.js?v=138","jump.js?v=138","motion.js?v=138","motion2.js?v=138","motion3.js?v=138","motion4.js?v=138","motion5.js?v=138","motion6.js?v=138","motion7.js?v=138","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

