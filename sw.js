/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v71";
const FILES = ["./","index.html","data.js?v=71","visuals.js?v=71","glossary.js?v=71","terms.js?v=71","terms2.js?v=71","terms3.js?v=71","dbterms.js?v=71","easy.js?v=71","usage.js?v=71","lessons2.js?v=71","guide.js?v=71","questions.js?v=71","distinguish.js?v=71","qtypes.js?v=71","qtypes2.js?v=71","whynotes.js?v=71","balance.js?v=71","app.js?v=71","extras.js?v=71","learn.js?v=71","layout.js?v=71","reference.js?v=71","polish.js?v=71","learn2.js?v=71","polish2.js?v=71","motivation.js?v=71","beginner.js?v=71","firststeps.js?v=71","simplify.js?v=71","custom.js?v=71","features.js?v=71","motion.js?v=71","motion2.js?v=71","motion3.js?v=71","motion4.js?v=71","motion5.js?v=71","motion6.js?v=71","motion7.js?v=71","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

