/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v117";
const FILES = ["./","index.html","data.js?v=117","visuals.js?v=117","glossary.js?v=117","terms.js?v=117","terms2.js?v=117","terms3.js?v=117","dbterms.js?v=117","easy.js?v=117","usage.js?v=117","lessons2.js?v=117","guide.js?v=117","questions.js?v=117","distinguish.js?v=117","qtypes.js?v=117","qtypes2.js?v=117","qtypes3.js?v=117","whynotes.js?v=117","balance.js?v=117","app.js?v=117","extras.js?v=117","learn.js?v=117","layout.js?v=117","reference.js?v=117","polish.js?v=117","learn2.js?v=117","polish2.js?v=117","motivation.js?v=117","beginner.js?v=117","firststeps.js?v=117","simplify.js?v=117","custom.js?v=117","features.js?v=117","features2.js?v=117","game2.js?v=117","body.js?v=117","summary.js?v=117","understand.js?v=117","origin.js?v=117","gamerank.js?v=117","juice.js?v=117","jump.js?v=117","motion.js?v=117","motion2.js?v=117","motion3.js?v=117","motion4.js?v=117","motion5.js?v=117","motion6.js?v=117","motion7.js?v=117","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

