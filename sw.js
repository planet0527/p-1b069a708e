/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v152";
const FILES = ["./","index.html","data.js?v=152","visuals.js?v=152","glossary.js?v=152","terms.js?v=152","terms2.js?v=152","terms3.js?v=152","terms4.js?v=152","terms5.js?v=152","dbterms.js?v=152","easy.js?v=152","usage.js?v=152","lessons2.js?v=152","guide.js?v=152","questions.js?v=152","distinguish.js?v=152","qtypes.js?v=152","qtypes2.js?v=152","qtypes3.js?v=152","whynotes.js?v=152","balance.js?v=152","app.js?v=152","extras.js?v=152","learn.js?v=152","layout.js?v=152","reference.js?v=152","polish.js?v=152","learn2.js?v=152","polish2.js?v=152","motivation.js?v=152","beginner.js?v=152","firststeps.js?v=152","simplify.js?v=152","custom.js?v=152","features.js?v=152","features2.js?v=152","game2.js?v=152","body.js?v=152","summary.js?v=152","understand.js?v=152","origin.js?v=152","qtypes4.js?v=152","play.js?v=152","formula.js?v=152","roadmap.js?v=152","patterns.js?v=152","calcbook.js?v=152","gamerank.js?v=152","juice.js?v=152","jump.js?v=152","motion.js?v=152","motion2.js?v=152","motion3.js?v=152","motion4.js?v=152","motion5.js?v=152","motion6.js?v=152","motion7.js?v=152","qpolish.js?v=152","rank.js?v=152","explain.js?v=152","menugroups.js?v=152","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

