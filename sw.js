/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v155";
const FILES = ["./","index.html","data.js?v=155","visuals.js?v=155","glossary.js?v=155","terms.js?v=155","terms2.js?v=155","terms3.js?v=155","terms4.js?v=155","terms5.js?v=155","dbterms.js?v=155","easy.js?v=155","usage.js?v=155","lessons2.js?v=155","guide.js?v=155","questions.js?v=155","distinguish.js?v=155","qtypes.js?v=155","qtypes2.js?v=155","qtypes3.js?v=155","whynotes.js?v=155","balance.js?v=155","app.js?v=155","extras.js?v=155","learn.js?v=155","layout.js?v=155","reference.js?v=155","polish.js?v=155","learn2.js?v=155","polish2.js?v=155","motivation.js?v=155","beginner.js?v=155","firststeps.js?v=155","simplify.js?v=155","custom.js?v=155","features.js?v=155","features2.js?v=155","game2.js?v=155","body.js?v=155","summary.js?v=155","understand.js?v=155","origin.js?v=155","qtypes4.js?v=155","play.js?v=155","formula.js?v=155","roadmap.js?v=155","patterns.js?v=155","calcbook.js?v=155","gamerank.js?v=155","juice.js?v=155","jump.js?v=155","motion.js?v=155","motion2.js?v=155","motion3.js?v=155","motion4.js?v=155","motion5.js?v=155","motion6.js?v=155","motion7.js?v=155","qpolish.js?v=155","rank.js?v=155","explain.js?v=155","termjump.js?v=155","menugroups.js?v=155","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

