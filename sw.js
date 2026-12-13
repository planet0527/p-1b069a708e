/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v141";
const FILES = ["./","index.html","data.js?v=141","visuals.js?v=141","glossary.js?v=141","terms.js?v=141","terms2.js?v=141","terms3.js?v=141","dbterms.js?v=141","easy.js?v=141","usage.js?v=141","lessons2.js?v=141","guide.js?v=141","questions.js?v=141","distinguish.js?v=141","qtypes.js?v=141","qtypes2.js?v=141","qtypes3.js?v=141","whynotes.js?v=141","balance.js?v=141","app.js?v=141","extras.js?v=141","learn.js?v=141","layout.js?v=141","reference.js?v=141","polish.js?v=141","learn2.js?v=141","polish2.js?v=141","motivation.js?v=141","beginner.js?v=141","firststeps.js?v=141","simplify.js?v=141","custom.js?v=141","features.js?v=141","features2.js?v=141","game2.js?v=141","body.js?v=141","summary.js?v=141","understand.js?v=141","origin.js?v=141","qtypes4.js?v=141","play.js?v=141","formula.js?v=141","roadmap.js?v=141","patterns.js?v=141","calcbook.js?v=141","gamerank.js?v=141","juice.js?v=141","jump.js?v=141","motion.js?v=141","motion2.js?v=141","motion3.js?v=141","motion4.js?v=141","motion5.js?v=141","motion6.js?v=141","motion7.js?v=141","menugroups.js?v=141","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

