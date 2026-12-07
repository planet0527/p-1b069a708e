/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v102";
const FILES = ["./","index.html","data.js?v=102","visuals.js?v=102","glossary.js?v=102","terms.js?v=102","terms2.js?v=102","terms3.js?v=102","dbterms.js?v=102","easy.js?v=102","usage.js?v=102","lessons2.js?v=102","guide.js?v=102","questions.js?v=102","distinguish.js?v=102","qtypes.js?v=102","qtypes2.js?v=102","qtypes3.js?v=102","whynotes.js?v=102","balance.js?v=102","app.js?v=102","extras.js?v=102","learn.js?v=102","layout.js?v=102","reference.js?v=102","polish.js?v=102","learn2.js?v=102","polish2.js?v=102","motivation.js?v=102","beginner.js?v=102","firststeps.js?v=102","simplify.js?v=102","custom.js?v=102","features.js?v=102","features2.js?v=102","game2.js?v=102","body.js?v=102","summary.js?v=102","gamerank.js?v=102","motion.js?v=102","motion2.js?v=102","motion3.js?v=102","motion4.js?v=102","motion5.js?v=102","motion6.js?v=102","motion7.js?v=102","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

