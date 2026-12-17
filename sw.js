/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v169";
const FILES = ["./","index.html","data.js?v=169","visuals.js?v=169","glossary.js?v=169","terms.js?v=169","terms2.js?v=169","terms3.js?v=169","terms4.js?v=169","terms5.js?v=169","terms6.js?v=169","dbterms.js?v=169","easy.js?v=169","usage.js?v=169","lessons2.js?v=169","guide.js?v=169","questions.js?v=169","distinguish.js?v=169","qtypes.js?v=169","qtypes2.js?v=169","qtypes3.js?v=169","whynotes.js?v=169","balance.js?v=169","app.js?v=169","extras.js?v=169","learn.js?v=169","layout.js?v=169","reference.js?v=169","polish.js?v=169","learn2.js?v=169","polish2.js?v=169","motivation.js?v=169","beginner.js?v=169","firststeps.js?v=169","simplify.js?v=169","custom.js?v=169","features.js?v=169","features2.js?v=169","game2.js?v=169","body.js?v=169","summary.js?v=169","understand.js?v=169","origin.js?v=169","qtypes4.js?v=169","play.js?v=169","formula.js?v=169","roadmap.js?v=169","patterns.js?v=169","calcbook.js?v=169","gamerank.js?v=169","juice.js?v=169","jump.js?v=169","motion.js?v=169","motion2.js?v=169","motion3.js?v=169","motion4.js?v=169","motion5.js?v=169","motion6.js?v=169","motion7.js?v=169","qpolish.js?v=169","rank.js?v=169","explain.js?v=169","termjump.js?v=169","menugroups.js?v=169", "newbie.js?v=169", "ipguide.js?v=169", "qmore.js?v=169", "sync.js?v=169", "misses.js?v=169", "altsol.js?v=169", "treefig.js?v=169", "yomi.js?v=169", "qrcode.js?v=169","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

