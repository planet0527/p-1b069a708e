/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v163";
const FILES = ["./","index.html","data.js?v=163","visuals.js?v=163","glossary.js?v=163","terms.js?v=163","terms2.js?v=163","terms3.js?v=163","terms4.js?v=163","terms5.js?v=163","terms6.js?v=163","dbterms.js?v=163","easy.js?v=163","usage.js?v=163","lessons2.js?v=163","guide.js?v=163","questions.js?v=163","distinguish.js?v=163","qtypes.js?v=163","qtypes2.js?v=163","qtypes3.js?v=163","whynotes.js?v=163","balance.js?v=163","app.js?v=163","extras.js?v=163","learn.js?v=163","layout.js?v=163","reference.js?v=163","polish.js?v=163","learn2.js?v=163","polish2.js?v=163","motivation.js?v=163","beginner.js?v=163","firststeps.js?v=163","simplify.js?v=163","custom.js?v=163","features.js?v=163","features2.js?v=163","game2.js?v=163","body.js?v=163","summary.js?v=163","understand.js?v=163","origin.js?v=163","qtypes4.js?v=163","play.js?v=163","formula.js?v=163","roadmap.js?v=163","patterns.js?v=163","calcbook.js?v=163","gamerank.js?v=163","juice.js?v=163","jump.js?v=163","motion.js?v=163","motion2.js?v=163","motion3.js?v=163","motion4.js?v=163","motion5.js?v=163","motion6.js?v=163","motion7.js?v=163","qpolish.js?v=163","rank.js?v=163","explain.js?v=163","termjump.js?v=163","menugroups.js?v=163", "newbie.js?v=163", "ipguide.js?v=163", "qmore.js?v=163", "sync.js?v=163", "misses.js?v=163", "yomi.js?v=163", "qrcode.js?v=163","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

