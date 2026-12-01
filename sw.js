/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v64";
const FILES = ["./","index.html","data.js?v=64","visuals.js?v=64","glossary.js?v=64","terms.js?v=64","terms2.js?v=64","terms3.js?v=64","dbterms.js?v=64","usage.js?v=64","lessons2.js?v=64","guide.js?v=64","questions.js?v=64","distinguish.js?v=64","qtypes.js?v=64","qtypes2.js?v=64","whynotes.js?v=64","balance.js?v=64","app.js?v=64","extras.js?v=64","learn.js?v=64","layout.js?v=64","reference.js?v=64","polish.js?v=64","learn2.js?v=64","polish2.js?v=64","motion.js?v=64","motion2.js?v=64","motion3.js?v=64","motion4.js?v=64","motion5.js?v=64","motion6.js?v=64","motion7.js?v=64","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

