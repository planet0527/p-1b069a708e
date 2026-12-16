/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v160";
const FILES = ["./","index.html","data.js?v=160","visuals.js?v=160","glossary.js?v=160","terms.js?v=160","terms2.js?v=160","terms3.js?v=160","terms4.js?v=160","terms5.js?v=160","terms6.js?v=160","dbterms.js?v=160","easy.js?v=160","usage.js?v=160","lessons2.js?v=160","guide.js?v=160","questions.js?v=160","distinguish.js?v=160","qtypes.js?v=160","qtypes2.js?v=160","qtypes3.js?v=160","whynotes.js?v=160","balance.js?v=160","app.js?v=160","extras.js?v=160","learn.js?v=160","layout.js?v=160","reference.js?v=160","polish.js?v=160","learn2.js?v=160","polish2.js?v=160","motivation.js?v=160","beginner.js?v=160","firststeps.js?v=160","simplify.js?v=160","custom.js?v=160","features.js?v=160","features2.js?v=160","game2.js?v=160","body.js?v=160","summary.js?v=160","understand.js?v=160","origin.js?v=160","qtypes4.js?v=160","play.js?v=160","formula.js?v=160","roadmap.js?v=160","patterns.js?v=160","calcbook.js?v=160","gamerank.js?v=160","juice.js?v=160","jump.js?v=160","motion.js?v=160","motion2.js?v=160","motion3.js?v=160","motion4.js?v=160","motion5.js?v=160","motion6.js?v=160","motion7.js?v=160","qpolish.js?v=160","rank.js?v=160","explain.js?v=160","termjump.js?v=160","menugroups.js?v=160", "newbie.js?v=160", "ipguide.js?v=160", "qmore.js?v=160", "sync.js?v=160", "misses.js?v=160", "qrcode.js?v=160","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

