/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v156";
const FILES = ["./","index.html","data.js?v=156","visuals.js?v=156","glossary.js?v=156","terms.js?v=156","terms2.js?v=156","terms3.js?v=156","terms4.js?v=156","terms5.js?v=156","terms6.js?v=156","dbterms.js?v=156","easy.js?v=156","usage.js?v=156","lessons2.js?v=156","guide.js?v=156","questions.js?v=156","distinguish.js?v=156","qtypes.js?v=156","qtypes2.js?v=156","qtypes3.js?v=156","whynotes.js?v=156","balance.js?v=156","app.js?v=156","extras.js?v=156","learn.js?v=156","layout.js?v=156","reference.js?v=156","polish.js?v=156","learn2.js?v=156","polish2.js?v=156","motivation.js?v=156","beginner.js?v=156","firststeps.js?v=156","simplify.js?v=156","custom.js?v=156","features.js?v=156","features2.js?v=156","game2.js?v=156","body.js?v=156","summary.js?v=156","understand.js?v=156","origin.js?v=156","qtypes4.js?v=156","play.js?v=156","formula.js?v=156","roadmap.js?v=156","patterns.js?v=156","calcbook.js?v=156","gamerank.js?v=156","juice.js?v=156","jump.js?v=156","motion.js?v=156","motion2.js?v=156","motion3.js?v=156","motion4.js?v=156","motion5.js?v=156","motion6.js?v=156","motion7.js?v=156","qpolish.js?v=156","rank.js?v=156","explain.js?v=156","termjump.js?v=156","menugroups.js?v=156","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

