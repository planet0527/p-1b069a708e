/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v120";
const FILES = ["./","index.html","data.js?v=120","visuals.js?v=120","glossary.js?v=120","terms.js?v=120","terms2.js?v=120","terms3.js?v=120","dbterms.js?v=120","easy.js?v=120","usage.js?v=120","lessons2.js?v=120","guide.js?v=120","questions.js?v=120","distinguish.js?v=120","qtypes.js?v=120","qtypes2.js?v=120","qtypes3.js?v=120","whynotes.js?v=120","balance.js?v=120","app.js?v=120","extras.js?v=120","learn.js?v=120","layout.js?v=120","reference.js?v=120","polish.js?v=120","learn2.js?v=120","polish2.js?v=120","motivation.js?v=120","beginner.js?v=120","firststeps.js?v=120","simplify.js?v=120","custom.js?v=120","features.js?v=120","features2.js?v=120","game2.js?v=120","body.js?v=120","summary.js?v=120","understand.js?v=120","origin.js?v=120","qtypes4.js?v=120","gamerank.js?v=120","juice.js?v=120","jump.js?v=120","motion.js?v=120","motion2.js?v=120","motion3.js?v=120","motion4.js?v=120","motion5.js?v=120","motion6.js?v=120","motion7.js?v=120","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

