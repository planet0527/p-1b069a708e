/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v168";
const FILES = ["./","index.html","data.js?v=168","visuals.js?v=168","glossary.js?v=168","terms.js?v=168","terms2.js?v=168","terms3.js?v=168","terms4.js?v=168","terms5.js?v=168","terms6.js?v=168","dbterms.js?v=168","easy.js?v=168","usage.js?v=168","lessons2.js?v=168","guide.js?v=168","questions.js?v=168","distinguish.js?v=168","qtypes.js?v=168","qtypes2.js?v=168","qtypes3.js?v=168","whynotes.js?v=168","balance.js?v=168","app.js?v=168","extras.js?v=168","learn.js?v=168","layout.js?v=168","reference.js?v=168","polish.js?v=168","learn2.js?v=168","polish2.js?v=168","motivation.js?v=168","beginner.js?v=168","firststeps.js?v=168","simplify.js?v=168","custom.js?v=168","features.js?v=168","features2.js?v=168","game2.js?v=168","body.js?v=168","summary.js?v=168","understand.js?v=168","origin.js?v=168","qtypes4.js?v=168","play.js?v=168","formula.js?v=168","roadmap.js?v=168","patterns.js?v=168","calcbook.js?v=168","gamerank.js?v=168","juice.js?v=168","jump.js?v=168","motion.js?v=168","motion2.js?v=168","motion3.js?v=168","motion4.js?v=168","motion5.js?v=168","motion6.js?v=168","motion7.js?v=168","qpolish.js?v=168","rank.js?v=168","explain.js?v=168","termjump.js?v=168","menugroups.js?v=168", "newbie.js?v=168", "ipguide.js?v=168", "qmore.js?v=168", "sync.js?v=168", "misses.js?v=168", "altsol.js?v=168", "yomi.js?v=168", "qrcode.js?v=168","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

