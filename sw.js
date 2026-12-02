/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v68";
const FILES = ["./","index.html","data.js?v=68","visuals.js?v=68","glossary.js?v=68","terms.js?v=68","terms2.js?v=68","terms3.js?v=68","dbterms.js?v=68","easy.js?v=68","usage.js?v=68","lessons2.js?v=68","guide.js?v=68","questions.js?v=68","distinguish.js?v=68","qtypes.js?v=68","qtypes2.js?v=68","whynotes.js?v=68","balance.js?v=68","app.js?v=68","extras.js?v=68","learn.js?v=68","layout.js?v=68","reference.js?v=68","polish.js?v=68","learn2.js?v=68","polish2.js?v=68","motivation.js?v=68","beginner.js?v=68","firststeps.js?v=68","simplify.js?v=68","motion.js?v=68","motion2.js?v=68","motion3.js?v=68","motion4.js?v=68","motion5.js?v=68","motion6.js?v=68","motion7.js?v=68","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

