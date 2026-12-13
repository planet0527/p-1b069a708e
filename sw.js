/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v151";
const FILES = ["./","index.html","data.js?v=151","visuals.js?v=151","glossary.js?v=151","terms.js?v=151","terms2.js?v=151","terms3.js?v=151","terms4.js?v=151","terms5.js?v=151","dbterms.js?v=151","easy.js?v=151","usage.js?v=151","lessons2.js?v=151","guide.js?v=151","questions.js?v=151","distinguish.js?v=151","qtypes.js?v=151","qtypes2.js?v=151","qtypes3.js?v=151","whynotes.js?v=151","balance.js?v=151","app.js?v=151","extras.js?v=151","learn.js?v=151","layout.js?v=151","reference.js?v=151","polish.js?v=151","learn2.js?v=151","polish2.js?v=151","motivation.js?v=151","beginner.js?v=151","firststeps.js?v=151","simplify.js?v=151","custom.js?v=151","features.js?v=151","features2.js?v=151","game2.js?v=151","body.js?v=151","summary.js?v=151","understand.js?v=151","origin.js?v=151","qtypes4.js?v=151","play.js?v=151","formula.js?v=151","roadmap.js?v=151","patterns.js?v=151","calcbook.js?v=151","gamerank.js?v=151","juice.js?v=151","jump.js?v=151","motion.js?v=151","motion2.js?v=151","motion3.js?v=151","motion4.js?v=151","motion5.js?v=151","motion6.js?v=151","motion7.js?v=151","qpolish.js?v=151","rank.js?v=151","explain.js?v=151","menugroups.js?v=151","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

