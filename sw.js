/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v131";
const FILES = ["./","index.html","data.js?v=131","visuals.js?v=131","glossary.js?v=131","terms.js?v=131","terms2.js?v=131","terms3.js?v=131","dbterms.js?v=131","easy.js?v=131","usage.js?v=131","lessons2.js?v=131","guide.js?v=131","questions.js?v=131","distinguish.js?v=131","qtypes.js?v=131","qtypes2.js?v=131","qtypes3.js?v=131","whynotes.js?v=131","balance.js?v=131","app.js?v=131","extras.js?v=131","learn.js?v=131","layout.js?v=131","reference.js?v=131","polish.js?v=131","learn2.js?v=131","polish2.js?v=131","motivation.js?v=131","beginner.js?v=131","firststeps.js?v=131","simplify.js?v=131","custom.js?v=131","features.js?v=131","features2.js?v=131","game2.js?v=131","body.js?v=131","summary.js?v=131","understand.js?v=131","origin.js?v=131","qtypes4.js?v=131","play.js?v=131","formula.js?v=131","roadmap.js?v=131","gamerank.js?v=131","juice.js?v=131","jump.js?v=131","motion.js?v=131","motion2.js?v=131","motion3.js?v=131","motion4.js?v=131","motion5.js?v=131","motion6.js?v=131","motion7.js?v=131","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

