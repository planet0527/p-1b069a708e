/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v143";
const FILES = ["./","index.html","data.js?v=143","visuals.js?v=143","glossary.js?v=143","terms.js?v=143","terms2.js?v=143","terms3.js?v=143","dbterms.js?v=143","easy.js?v=143","usage.js?v=143","lessons2.js?v=143","guide.js?v=143","questions.js?v=143","distinguish.js?v=143","qtypes.js?v=143","qtypes2.js?v=143","qtypes3.js?v=143","whynotes.js?v=143","balance.js?v=143","app.js?v=143","extras.js?v=143","learn.js?v=143","layout.js?v=143","reference.js?v=143","polish.js?v=143","learn2.js?v=143","polish2.js?v=143","motivation.js?v=143","beginner.js?v=143","firststeps.js?v=143","simplify.js?v=143","custom.js?v=143","features.js?v=143","features2.js?v=143","game2.js?v=143","body.js?v=143","summary.js?v=143","understand.js?v=143","origin.js?v=143","qtypes4.js?v=143","play.js?v=143","formula.js?v=143","roadmap.js?v=143","patterns.js?v=143","calcbook.js?v=143","gamerank.js?v=143","juice.js?v=143","jump.js?v=143","motion.js?v=143","motion2.js?v=143","motion3.js?v=143","motion4.js?v=143","motion5.js?v=143","motion6.js?v=143","motion7.js?v=143","menugroups.js?v=143","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

