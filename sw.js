/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v85";
const FILES = ["./","index.html","data.js?v=85","visuals.js?v=85","glossary.js?v=85","terms.js?v=85","terms2.js?v=85","terms3.js?v=85","dbterms.js?v=85","easy.js?v=85","usage.js?v=85","lessons2.js?v=85","guide.js?v=85","questions.js?v=85","distinguish.js?v=85","qtypes.js?v=85","qtypes2.js?v=85","qtypes3.js?v=85","whynotes.js?v=85","balance.js?v=85","app.js?v=85","extras.js?v=85","learn.js?v=85","layout.js?v=85","reference.js?v=85","polish.js?v=85","learn2.js?v=85","polish2.js?v=85","motivation.js?v=85","beginner.js?v=85","firststeps.js?v=85","simplify.js?v=85","custom.js?v=85","features.js?v=85","features2.js?v=85","game2.js?v=85","body.js?v=85","gamerank.js?v=85","motion.js?v=85","motion2.js?v=85","motion3.js?v=85","motion4.js?v=85","motion5.js?v=85","motion6.js?v=85","motion7.js?v=85","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

