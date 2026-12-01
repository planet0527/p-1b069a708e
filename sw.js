/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v61";
const FILES = ["./","index.html","data.js?v=61","visuals.js?v=61","glossary.js?v=61","terms.js?v=61","terms2.js?v=61","terms3.js?v=61","dbterms.js?v=61","usage.js?v=61","lessons2.js?v=61","guide.js?v=61","questions.js?v=61","distinguish.js?v=61","qtypes.js?v=61","whynotes.js?v=61","balance.js?v=61","app.js?v=61","extras.js?v=61","learn.js?v=61","layout.js?v=61","reference.js?v=61","polish.js?v=61","learn2.js?v=61","motion.js?v=61","motion2.js?v=61","motion3.js?v=61","motion4.js?v=61","motion5.js?v=61","motion6.js?v=61","motion7.js?v=61","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

