/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v171";
const FILES = ["./","index.html","data.js?v=171","visuals.js?v=171","glossary.js?v=171","terms.js?v=171","terms2.js?v=171","terms3.js?v=171","terms4.js?v=171","terms5.js?v=171","terms6.js?v=171","dbterms.js?v=171","easy.js?v=171","usage.js?v=171","lessons2.js?v=171","guide.js?v=171","questions.js?v=171","distinguish.js?v=171","qtypes.js?v=171","qtypes2.js?v=171","qtypes3.js?v=171","whynotes.js?v=171","balance.js?v=171","app.js?v=171","extras.js?v=171","learn.js?v=171","layout.js?v=171","reference.js?v=171","polish.js?v=171","learn2.js?v=171","polish2.js?v=171","motivation.js?v=171","beginner.js?v=171","firststeps.js?v=171","simplify.js?v=171","custom.js?v=171","features.js?v=171","features2.js?v=171","game2.js?v=171","body.js?v=171","summary.js?v=171","understand.js?v=171","origin.js?v=171","qtypes4.js?v=171","play.js?v=171","formula.js?v=171","roadmap.js?v=171","patterns.js?v=171","calcbook.js?v=171","gamerank.js?v=171","juice.js?v=171","jump.js?v=171","motion.js?v=171","motion2.js?v=171","motion3.js?v=171","motion4.js?v=171","motion5.js?v=171","motion6.js?v=171","motion7.js?v=171","qpolish.js?v=171","rank.js?v=171","explain.js?v=171","termjump.js?v=171","menugroups.js?v=171", "newbie.js?v=171", "ipguide.js?v=171", "qmore.js?v=171", "sync.js?v=171", "misses.js?v=171", "altsol.js?v=171", "treefig.js?v=171", "figexplain.js?v=171", "yomi.js?v=171", "qrcode.js?v=171","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

