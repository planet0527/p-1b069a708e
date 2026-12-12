/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v129";
const FILES = ["./","index.html","data.js?v=129","visuals.js?v=129","glossary.js?v=129","terms.js?v=129","terms2.js?v=129","terms3.js?v=129","dbterms.js?v=129","easy.js?v=129","usage.js?v=129","lessons2.js?v=129","guide.js?v=129","questions.js?v=129","distinguish.js?v=129","qtypes.js?v=129","qtypes2.js?v=129","qtypes3.js?v=129","whynotes.js?v=129","balance.js?v=129","app.js?v=129","extras.js?v=129","learn.js?v=129","layout.js?v=129","reference.js?v=129","polish.js?v=129","learn2.js?v=129","polish2.js?v=129","motivation.js?v=129","beginner.js?v=129","firststeps.js?v=129","simplify.js?v=129","custom.js?v=129","features.js?v=129","features2.js?v=129","game2.js?v=129","body.js?v=129","summary.js?v=129","understand.js?v=129","origin.js?v=129","qtypes4.js?v=129","play.js?v=129","formula.js?v=129","roadmap.js?v=129","gamerank.js?v=129","juice.js?v=129","jump.js?v=129","motion.js?v=129","motion2.js?v=129","motion3.js?v=129","motion4.js?v=129","motion5.js?v=129","motion6.js?v=129","motion7.js?v=129","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

