/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v145";
const FILES = ["./","index.html","data.js?v=145","visuals.js?v=145","glossary.js?v=145","terms.js?v=145","terms2.js?v=145","terms3.js?v=145","dbterms.js?v=145","easy.js?v=145","usage.js?v=145","lessons2.js?v=145","guide.js?v=145","questions.js?v=145","distinguish.js?v=145","qtypes.js?v=145","qtypes2.js?v=145","qtypes3.js?v=145","whynotes.js?v=145","balance.js?v=145","app.js?v=145","extras.js?v=145","learn.js?v=145","layout.js?v=145","reference.js?v=145","polish.js?v=145","learn2.js?v=145","polish2.js?v=145","motivation.js?v=145","beginner.js?v=145","firststeps.js?v=145","simplify.js?v=145","custom.js?v=145","features.js?v=145","features2.js?v=145","game2.js?v=145","body.js?v=145","summary.js?v=145","understand.js?v=145","origin.js?v=145","qtypes4.js?v=145","play.js?v=145","formula.js?v=145","roadmap.js?v=145","patterns.js?v=145","calcbook.js?v=145","gamerank.js?v=145","juice.js?v=145","jump.js?v=145","motion.js?v=145","motion2.js?v=145","motion3.js?v=145","motion4.js?v=145","motion5.js?v=145","motion6.js?v=145","motion7.js?v=145","rank.js?v=145","explain.js?v=145","menugroups.js?v=145","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

