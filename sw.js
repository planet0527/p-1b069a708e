/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v92";
const FILES = ["./","index.html","data.js?v=92","visuals.js?v=92","glossary.js?v=92","terms.js?v=92","terms2.js?v=92","terms3.js?v=92","dbterms.js?v=92","easy.js?v=92","usage.js?v=92","lessons2.js?v=92","guide.js?v=92","questions.js?v=92","distinguish.js?v=92","qtypes.js?v=92","qtypes2.js?v=92","qtypes3.js?v=92","whynotes.js?v=92","balance.js?v=92","app.js?v=92","extras.js?v=92","learn.js?v=92","layout.js?v=92","reference.js?v=92","polish.js?v=92","learn2.js?v=92","polish2.js?v=92","motivation.js?v=92","beginner.js?v=92","firststeps.js?v=92","simplify.js?v=92","custom.js?v=92","features.js?v=92","features2.js?v=92","game2.js?v=92","body.js?v=92","gamerank.js?v=92","motion.js?v=92","motion2.js?v=92","motion3.js?v=92","motion4.js?v=92","motion5.js?v=92","motion6.js?v=92","motion7.js?v=92","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

