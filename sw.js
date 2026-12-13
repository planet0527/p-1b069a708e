/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v150";
const FILES = ["./","index.html","data.js?v=150","visuals.js?v=150","glossary.js?v=150","terms.js?v=150","terms2.js?v=150","terms3.js?v=150","terms4.js?v=150","terms5.js?v=150","dbterms.js?v=150","easy.js?v=150","usage.js?v=150","lessons2.js?v=150","guide.js?v=150","questions.js?v=150","distinguish.js?v=150","qtypes.js?v=150","qtypes2.js?v=150","qtypes3.js?v=150","whynotes.js?v=150","balance.js?v=150","app.js?v=150","extras.js?v=150","learn.js?v=150","layout.js?v=150","reference.js?v=150","polish.js?v=150","learn2.js?v=150","polish2.js?v=150","motivation.js?v=150","beginner.js?v=150","firststeps.js?v=150","simplify.js?v=150","custom.js?v=150","features.js?v=150","features2.js?v=150","game2.js?v=150","body.js?v=150","summary.js?v=150","understand.js?v=150","origin.js?v=150","qtypes4.js?v=150","play.js?v=150","formula.js?v=150","roadmap.js?v=150","patterns.js?v=150","calcbook.js?v=150","gamerank.js?v=150","juice.js?v=150","jump.js?v=150","motion.js?v=150","motion2.js?v=150","motion3.js?v=150","motion4.js?v=150","motion5.js?v=150","motion6.js?v=150","motion7.js?v=150","rank.js?v=150","explain.js?v=150","menugroups.js?v=150","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

