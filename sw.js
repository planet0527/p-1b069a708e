/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v132";
const FILES = ["./","index.html","data.js?v=132","visuals.js?v=132","glossary.js?v=132","terms.js?v=132","terms2.js?v=132","terms3.js?v=132","dbterms.js?v=132","easy.js?v=132","usage.js?v=132","lessons2.js?v=132","guide.js?v=132","questions.js?v=132","distinguish.js?v=132","qtypes.js?v=132","qtypes2.js?v=132","qtypes3.js?v=132","whynotes.js?v=132","balance.js?v=132","app.js?v=132","extras.js?v=132","learn.js?v=132","layout.js?v=132","reference.js?v=132","polish.js?v=132","learn2.js?v=132","polish2.js?v=132","motivation.js?v=132","beginner.js?v=132","firststeps.js?v=132","simplify.js?v=132","custom.js?v=132","features.js?v=132","features2.js?v=132","game2.js?v=132","body.js?v=132","summary.js?v=132","understand.js?v=132","origin.js?v=132","qtypes4.js?v=132","play.js?v=132","formula.js?v=132","roadmap.js?v=132","gamerank.js?v=132","juice.js?v=132","jump.js?v=132","motion.js?v=132","motion2.js?v=132","motion3.js?v=132","motion4.js?v=132","motion5.js?v=132","motion6.js?v=132","motion7.js?v=132","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

