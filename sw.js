/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v146";
const FILES = ["./","index.html","data.js?v=146","visuals.js?v=146","glossary.js?v=146","terms.js?v=146","terms2.js?v=146","terms3.js?v=146","terms4.js?v=146","terms5.js?v=146","dbterms.js?v=146","easy.js?v=146","usage.js?v=146","lessons2.js?v=146","guide.js?v=146","questions.js?v=146","distinguish.js?v=146","qtypes.js?v=146","qtypes2.js?v=146","qtypes3.js?v=146","whynotes.js?v=146","balance.js?v=146","app.js?v=146","extras.js?v=146","learn.js?v=146","layout.js?v=146","reference.js?v=146","polish.js?v=146","learn2.js?v=146","polish2.js?v=146","motivation.js?v=146","beginner.js?v=146","firststeps.js?v=146","simplify.js?v=146","custom.js?v=146","features.js?v=146","features2.js?v=146","game2.js?v=146","body.js?v=146","summary.js?v=146","understand.js?v=146","origin.js?v=146","qtypes4.js?v=146","play.js?v=146","formula.js?v=146","roadmap.js?v=146","patterns.js?v=146","calcbook.js?v=146","gamerank.js?v=146","juice.js?v=146","jump.js?v=146","motion.js?v=146","motion2.js?v=146","motion3.js?v=146","motion4.js?v=146","motion5.js?v=146","motion6.js?v=146","motion7.js?v=146","rank.js?v=146","explain.js?v=146","menugroups.js?v=146","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

