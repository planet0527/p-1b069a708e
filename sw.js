/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v158";
const FILES = ["./","index.html","data.js?v=158","visuals.js?v=158","glossary.js?v=158","terms.js?v=158","terms2.js?v=158","terms3.js?v=158","terms4.js?v=158","terms5.js?v=158","terms6.js?v=158","dbterms.js?v=158","easy.js?v=158","usage.js?v=158","lessons2.js?v=158","guide.js?v=158","questions.js?v=158","distinguish.js?v=158","qtypes.js?v=158","qtypes2.js?v=158","qtypes3.js?v=158","whynotes.js?v=158","balance.js?v=158","app.js?v=158","extras.js?v=158","learn.js?v=158","layout.js?v=158","reference.js?v=158","polish.js?v=158","learn2.js?v=158","polish2.js?v=158","motivation.js?v=158","beginner.js?v=158","firststeps.js?v=158","simplify.js?v=158","custom.js?v=158","features.js?v=158","features2.js?v=158","game2.js?v=158","body.js?v=158","summary.js?v=158","understand.js?v=158","origin.js?v=158","qtypes4.js?v=158","play.js?v=158","formula.js?v=158","roadmap.js?v=158","patterns.js?v=158","calcbook.js?v=158","gamerank.js?v=158","juice.js?v=158","jump.js?v=158","motion.js?v=158","motion2.js?v=158","motion3.js?v=158","motion4.js?v=158","motion5.js?v=158","motion6.js?v=158","motion7.js?v=158","qpolish.js?v=158","rank.js?v=158","explain.js?v=158","termjump.js?v=158","menugroups.js?v=158", "newbie.js?v=158", "ipguide.js?v=158", "qmore.js?v=158","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

