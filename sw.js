/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v67";
const FILES = ["./","index.html","data.js?v=67","visuals.js?v=67","glossary.js?v=67","terms.js?v=67","terms2.js?v=67","terms3.js?v=67","dbterms.js?v=67","usage.js?v=67","lessons2.js?v=67","guide.js?v=67","questions.js?v=67","distinguish.js?v=67","qtypes.js?v=67","qtypes2.js?v=67","whynotes.js?v=67","balance.js?v=67","app.js?v=67","extras.js?v=67","learn.js?v=67","layout.js?v=67","reference.js?v=67","polish.js?v=67","learn2.js?v=67","polish2.js?v=67","motivation.js?v=67","beginner.js?v=67","firststeps.js?v=67","motion.js?v=67","motion2.js?v=67","motion3.js?v=67","motion4.js?v=67","motion5.js?v=67","motion6.js?v=67","motion7.js?v=67","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

