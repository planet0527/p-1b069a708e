/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v62";
const FILES = ["./","index.html","data.js?v=62","visuals.js?v=62","glossary.js?v=62","terms.js?v=62","terms2.js?v=62","terms3.js?v=62","dbterms.js?v=62","usage.js?v=62","lessons2.js?v=62","guide.js?v=62","questions.js?v=62","distinguish.js?v=62","qtypes.js?v=62","qtypes2.js?v=62","whynotes.js?v=62","balance.js?v=62","app.js?v=62","extras.js?v=62","learn.js?v=62","layout.js?v=62","reference.js?v=62","polish.js?v=62","learn2.js?v=62","motion.js?v=62","motion2.js?v=62","motion3.js?v=62","motion4.js?v=62","motion5.js?v=62","motion6.js?v=62","motion7.js?v=62","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

