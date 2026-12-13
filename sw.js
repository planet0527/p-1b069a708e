/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v142";
const FILES = ["./","index.html","data.js?v=142","visuals.js?v=142","glossary.js?v=142","terms.js?v=142","terms2.js?v=142","terms3.js?v=142","dbterms.js?v=142","easy.js?v=142","usage.js?v=142","lessons2.js?v=142","guide.js?v=142","questions.js?v=142","distinguish.js?v=142","qtypes.js?v=142","qtypes2.js?v=142","qtypes3.js?v=142","whynotes.js?v=142","balance.js?v=142","app.js?v=142","extras.js?v=142","learn.js?v=142","layout.js?v=142","reference.js?v=142","polish.js?v=142","learn2.js?v=142","polish2.js?v=142","motivation.js?v=142","beginner.js?v=142","firststeps.js?v=142","simplify.js?v=142","custom.js?v=142","features.js?v=142","features2.js?v=142","game2.js?v=142","body.js?v=142","summary.js?v=142","understand.js?v=142","origin.js?v=142","qtypes4.js?v=142","play.js?v=142","formula.js?v=142","roadmap.js?v=142","patterns.js?v=142","calcbook.js?v=142","gamerank.js?v=142","juice.js?v=142","jump.js?v=142","motion.js?v=142","motion2.js?v=142","motion3.js?v=142","motion4.js?v=142","motion5.js?v=142","motion6.js?v=142","motion7.js?v=142","menugroups.js?v=142","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

