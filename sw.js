/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v144";
const FILES = ["./","index.html","data.js?v=144","visuals.js?v=144","glossary.js?v=144","terms.js?v=144","terms2.js?v=144","terms3.js?v=144","dbterms.js?v=144","easy.js?v=144","usage.js?v=144","lessons2.js?v=144","guide.js?v=144","questions.js?v=144","distinguish.js?v=144","qtypes.js?v=144","qtypes2.js?v=144","qtypes3.js?v=144","whynotes.js?v=144","balance.js?v=144","app.js?v=144","extras.js?v=144","learn.js?v=144","layout.js?v=144","reference.js?v=144","polish.js?v=144","learn2.js?v=144","polish2.js?v=144","motivation.js?v=144","beginner.js?v=144","firststeps.js?v=144","simplify.js?v=144","custom.js?v=144","features.js?v=144","features2.js?v=144","game2.js?v=144","body.js?v=144","summary.js?v=144","understand.js?v=144","origin.js?v=144","qtypes4.js?v=144","play.js?v=144","formula.js?v=144","roadmap.js?v=144","patterns.js?v=144","calcbook.js?v=144","gamerank.js?v=144","juice.js?v=144","jump.js?v=144","motion.js?v=144","motion2.js?v=144","motion3.js?v=144","motion4.js?v=144","motion5.js?v=144","motion6.js?v=144","motion7.js?v=144","explain.js?v=144","menugroups.js?v=144","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

