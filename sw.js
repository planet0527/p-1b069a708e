/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v133";
const FILES = ["./","index.html","data.js?v=133","visuals.js?v=133","glossary.js?v=133","terms.js?v=133","terms2.js?v=133","terms3.js?v=133","dbterms.js?v=133","easy.js?v=133","usage.js?v=133","lessons2.js?v=133","guide.js?v=133","questions.js?v=133","distinguish.js?v=133","qtypes.js?v=133","qtypes2.js?v=133","qtypes3.js?v=133","whynotes.js?v=133","balance.js?v=133","app.js?v=133","extras.js?v=133","learn.js?v=133","layout.js?v=133","reference.js?v=133","polish.js?v=133","learn2.js?v=133","polish2.js?v=133","motivation.js?v=133","beginner.js?v=133","firststeps.js?v=133","simplify.js?v=133","custom.js?v=133","features.js?v=133","features2.js?v=133","game2.js?v=133","body.js?v=133","summary.js?v=133","understand.js?v=133","origin.js?v=133","qtypes4.js?v=133","play.js?v=133","formula.js?v=133","roadmap.js?v=133","gamerank.js?v=133","juice.js?v=133","jump.js?v=133","motion.js?v=133","motion2.js?v=133","motion3.js?v=133","motion4.js?v=133","motion5.js?v=133","motion6.js?v=133","motion7.js?v=133","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

