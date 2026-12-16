/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v164";
const FILES = ["./","index.html","data.js?v=164","visuals.js?v=164","glossary.js?v=164","terms.js?v=164","terms2.js?v=164","terms3.js?v=164","terms4.js?v=164","terms5.js?v=164","terms6.js?v=164","dbterms.js?v=164","easy.js?v=164","usage.js?v=164","lessons2.js?v=164","guide.js?v=164","questions.js?v=164","distinguish.js?v=164","qtypes.js?v=164","qtypes2.js?v=164","qtypes3.js?v=164","whynotes.js?v=164","balance.js?v=164","app.js?v=164","extras.js?v=164","learn.js?v=164","layout.js?v=164","reference.js?v=164","polish.js?v=164","learn2.js?v=164","polish2.js?v=164","motivation.js?v=164","beginner.js?v=164","firststeps.js?v=164","simplify.js?v=164","custom.js?v=164","features.js?v=164","features2.js?v=164","game2.js?v=164","body.js?v=164","summary.js?v=164","understand.js?v=164","origin.js?v=164","qtypes4.js?v=164","play.js?v=164","formula.js?v=164","roadmap.js?v=164","patterns.js?v=164","calcbook.js?v=164","gamerank.js?v=164","juice.js?v=164","jump.js?v=164","motion.js?v=164","motion2.js?v=164","motion3.js?v=164","motion4.js?v=164","motion5.js?v=164","motion6.js?v=164","motion7.js?v=164","qpolish.js?v=164","rank.js?v=164","explain.js?v=164","termjump.js?v=164","menugroups.js?v=164", "newbie.js?v=164", "ipguide.js?v=164", "qmore.js?v=164", "sync.js?v=164", "misses.js?v=164", "yomi.js?v=164", "qrcode.js?v=164","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

