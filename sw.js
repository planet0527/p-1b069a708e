/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v148";
const FILES = ["./","index.html","data.js?v=148","visuals.js?v=148","glossary.js?v=148","terms.js?v=148","terms2.js?v=148","terms3.js?v=148","terms4.js?v=148","terms5.js?v=148","dbterms.js?v=148","easy.js?v=148","usage.js?v=148","lessons2.js?v=148","guide.js?v=148","questions.js?v=148","distinguish.js?v=148","qtypes.js?v=148","qtypes2.js?v=148","qtypes3.js?v=148","whynotes.js?v=148","balance.js?v=148","app.js?v=148","extras.js?v=148","learn.js?v=148","layout.js?v=148","reference.js?v=148","polish.js?v=148","learn2.js?v=148","polish2.js?v=148","motivation.js?v=148","beginner.js?v=148","firststeps.js?v=148","simplify.js?v=148","custom.js?v=148","features.js?v=148","features2.js?v=148","game2.js?v=148","body.js?v=148","summary.js?v=148","understand.js?v=148","origin.js?v=148","qtypes4.js?v=148","play.js?v=148","formula.js?v=148","roadmap.js?v=148","patterns.js?v=148","calcbook.js?v=148","gamerank.js?v=148","juice.js?v=148","jump.js?v=148","motion.js?v=148","motion2.js?v=148","motion3.js?v=148","motion4.js?v=148","motion5.js?v=148","motion6.js?v=148","motion7.js?v=148","rank.js?v=148","explain.js?v=148","menugroups.js?v=148","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

