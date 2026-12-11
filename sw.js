/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v112";
const FILES = ["./","index.html","data.js?v=112","visuals.js?v=112","glossary.js?v=112","terms.js?v=112","terms2.js?v=112","terms3.js?v=112","dbterms.js?v=112","easy.js?v=112","usage.js?v=112","lessons2.js?v=112","guide.js?v=112","questions.js?v=112","distinguish.js?v=112","qtypes.js?v=112","qtypes2.js?v=112","qtypes3.js?v=112","whynotes.js?v=112","balance.js?v=112","app.js?v=112","extras.js?v=112","learn.js?v=112","layout.js?v=112","reference.js?v=112","polish.js?v=112","learn2.js?v=112","polish2.js?v=112","motivation.js?v=112","beginner.js?v=112","firststeps.js?v=112","simplify.js?v=112","custom.js?v=112","features.js?v=112","features2.js?v=112","game2.js?v=112","body.js?v=112","summary.js?v=112","origin.js?v=112","gamerank.js?v=112","juice.js?v=112","jump.js?v=112","motion.js?v=112","motion2.js?v=112","motion3.js?v=112","motion4.js?v=112","motion5.js?v=112","motion6.js?v=112","motion7.js?v=112","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

