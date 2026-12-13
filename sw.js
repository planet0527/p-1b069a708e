/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v149";
const FILES = ["./","index.html","data.js?v=149","visuals.js?v=149","glossary.js?v=149","terms.js?v=149","terms2.js?v=149","terms3.js?v=149","terms4.js?v=149","terms5.js?v=149","dbterms.js?v=149","easy.js?v=149","usage.js?v=149","lessons2.js?v=149","guide.js?v=149","questions.js?v=149","distinguish.js?v=149","qtypes.js?v=149","qtypes2.js?v=149","qtypes3.js?v=149","whynotes.js?v=149","balance.js?v=149","app.js?v=149","extras.js?v=149","learn.js?v=149","layout.js?v=149","reference.js?v=149","polish.js?v=149","learn2.js?v=149","polish2.js?v=149","motivation.js?v=149","beginner.js?v=149","firststeps.js?v=149","simplify.js?v=149","custom.js?v=149","features.js?v=149","features2.js?v=149","game2.js?v=149","body.js?v=149","summary.js?v=149","understand.js?v=149","origin.js?v=149","qtypes4.js?v=149","play.js?v=149","formula.js?v=149","roadmap.js?v=149","patterns.js?v=149","calcbook.js?v=149","gamerank.js?v=149","juice.js?v=149","jump.js?v=149","motion.js?v=149","motion2.js?v=149","motion3.js?v=149","motion4.js?v=149","motion5.js?v=149","motion6.js?v=149","motion7.js?v=149","rank.js?v=149","explain.js?v=149","menugroups.js?v=149","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

