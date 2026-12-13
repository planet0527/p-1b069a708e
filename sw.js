/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v140";
const FILES = ["./","index.html","data.js?v=140","visuals.js?v=140","glossary.js?v=140","terms.js?v=140","terms2.js?v=140","terms3.js?v=140","dbterms.js?v=140","easy.js?v=140","usage.js?v=140","lessons2.js?v=140","guide.js?v=140","questions.js?v=140","distinguish.js?v=140","qtypes.js?v=140","qtypes2.js?v=140","qtypes3.js?v=140","whynotes.js?v=140","balance.js?v=140","app.js?v=140","extras.js?v=140","learn.js?v=140","layout.js?v=140","reference.js?v=140","polish.js?v=140","learn2.js?v=140","polish2.js?v=140","motivation.js?v=140","beginner.js?v=140","firststeps.js?v=140","simplify.js?v=140","custom.js?v=140","features.js?v=140","features2.js?v=140","game2.js?v=140","body.js?v=140","summary.js?v=140","understand.js?v=140","origin.js?v=140","qtypes4.js?v=140","play.js?v=140","formula.js?v=140","roadmap.js?v=140","patterns.js?v=140","calcbook.js?v=140","gamerank.js?v=140","juice.js?v=140","jump.js?v=140","motion.js?v=140","motion2.js?v=140","motion3.js?v=140","motion4.js?v=140","motion5.js?v=140","motion6.js?v=140","motion7.js?v=140","menugroups.js?v=140","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

