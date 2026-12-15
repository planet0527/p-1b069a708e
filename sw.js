/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v154";
const FILES = ["./","index.html","data.js?v=154","visuals.js?v=154","glossary.js?v=154","terms.js?v=154","terms2.js?v=154","terms3.js?v=154","terms4.js?v=154","terms5.js?v=154","dbterms.js?v=154","easy.js?v=154","usage.js?v=154","lessons2.js?v=154","guide.js?v=154","questions.js?v=154","distinguish.js?v=154","qtypes.js?v=154","qtypes2.js?v=154","qtypes3.js?v=154","whynotes.js?v=154","balance.js?v=154","app.js?v=154","extras.js?v=154","learn.js?v=154","layout.js?v=154","reference.js?v=154","polish.js?v=154","learn2.js?v=154","polish2.js?v=154","motivation.js?v=154","beginner.js?v=154","firststeps.js?v=154","simplify.js?v=154","custom.js?v=154","features.js?v=154","features2.js?v=154","game2.js?v=154","body.js?v=154","summary.js?v=154","understand.js?v=154","origin.js?v=154","qtypes4.js?v=154","play.js?v=154","formula.js?v=154","roadmap.js?v=154","patterns.js?v=154","calcbook.js?v=154","gamerank.js?v=154","juice.js?v=154","jump.js?v=154","motion.js?v=154","motion2.js?v=154","motion3.js?v=154","motion4.js?v=154","motion5.js?v=154","motion6.js?v=154","motion7.js?v=154","qpolish.js?v=154","rank.js?v=154","explain.js?v=154","menugroups.js?v=154","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

